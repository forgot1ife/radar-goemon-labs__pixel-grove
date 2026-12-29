window.pixelBatch("6961-hi",[
function(){
const brush_pen_water_cup_hi = (() => {
  // 筆先を洗う二槽式ミニ筆洗　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const acrylic = R("#3c5678", "#587ba1", "#7ea4c9", "#a9cde8", "#d2e9fa", "#eef8ff", "#ffffff");
  const leftWater = R("#4078a8", "#5c9ed1", "#82c3ea", "#aeddf6", "#d8f2fc", "#f2fbff");
  const rightWater = R("#1a3269", "#244891", "#3566bd", "#528be0", "#7eb5f5", "#b8dcff", "#e8f5ff");
  const brushWood = R("#3b1e19", "#5c3120", "#82492b", "#a86439", "#cc834c", "#e8aa6e", "#f7d19c");
  const ferrule = R("#495368", "#6f7d96", "#98a6be", "#c2cee0", "#e6ecf5", "#ffffff");
  const bristle = R("#0f1933", "#1a2f5e", "#274a91", "#3e70c4", "#70a2eb");
  const outNavy = hex("#182442"), outWood = hex("#2c1614");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.36) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(buf, outC) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { buf[i] = tmpBuf[i]; continue; }
        if (!buf[i] && (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N])) {
          buf[i] = outC;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r), y - (y0 + r)) <= r;
        else if (x > x1 - r && y < y0 + r) ok = Math.hypot(x - (x1 - r), y - (y0 + r)) <= r;
        else if (x < x0 + r && y > y1 - r) ok = Math.hypot(x - (x0 + r), y - (y1 - r)) <= r;
        else if (x > x1 - r && y > y1 - r) ok = Math.hypot(x - (x1 - r), y - (y1 - r)) <= r;
        if (ok) setTmp(x, y, fn(x, y));
      }
    }
  }

  // 1. Open hinged translucent acrylic lid behind cup (two molded compartments)
  rrect(22, 48, 134, 80, 6, (x, y) => {
    const isDiv = Math.abs(x - 78) <= 2;
    const isEdge = x < 26 || x > 130 || y < 52 || y > 76;
    if (isEdge) return pick(acrylic, 0.72 - (y - 48) * 0.008, x, y, 0.25);
    if (isDiv) return pick(acrylic, 0.42 + (x === 78 ? 0.25 : 0), x, y, 0.25);
    // Molded lid recess tray reflections
    const gloss = Math.abs((x - 28) * 0.5 + (y - 50) * 0.8 - 14) < 5 ? 0.22 : 0;
    const l = (x < 78 ? 0.56 : 0.42) + gloss - (y - 50) * 0.006;
    return pick(acrylic, clamp(l, 0.14, 0.96), x, y, 0.34);
  });
  commit(baseBuf, outNavy);

  // 2. Main front dual-chamber acrylic body (x=18..140, y=75..143)
  rrect(18, 75, 140, 143, 8, (x, y) => {
    // Outer thick clear acrylic wall shell
    const edgeL = x < 25, edgeR = x > 133, edgeB = y > 135, edgeT = y < 81;
    const midWall = x >= 76 && x <= 82;
    if (edgeT) {
      return pick(acrylic, y < 78 ? 0.94 : 0.62, x, y, 0.2);
    }
    if (edgeB) {
      // Thick refracted bottom acrylic foot base
      const l = 0.26 + (x < 79 ? 0.18 : 0.04) + (y === 136 ? 0.42 : 0) - (y > 140 ? 0.16 : 0);
      return pick(acrylic, clamp(l, 0.08, 0.92), x, y, 0.28);
    }
    if (edgeL) return pick(acrylic, x < 21 ? 0.88 : 0.54, x, y, 0.22);
    if (edgeR) return pick(acrylic, x > 137 ? 0.30 : 0.48, x, y, 0.22);
    if (midWall) {
      const l = x === 78 || x === 79 ? 0.86 : 0.38;
      return pick(acrylic, l, x, y, 0.24);
    }

    // Left chamber: clear pale sky-aqua water
    if (x < 76) {
      const waterTop = 94;
      if (y < waterTop) {
        const l = 0.72 + (snoise(x * 0.1, y * 0.1) - 0.5) * 0.1;
        return pick(acrylic, clamp(l, 0.4, 0.96), x, y, 0.3);
      }
      const depth = (y - waterTop) / 41;
      let l = 0.78 - depth * 0.46 + (snoise(x * 0.12, y * 0.16) - 0.5) * 0.12;
      // Bright meniscus line right at water surface
      if (y <= waterTop + 2) l = y === waterTop ? 0.98 : 0.82;
      // Diagonal soft glass front reflection streak
      if (Math.abs((x - 36) + (y - 95) * 0.55) < 5) l += 0.22;
      return pick(leftWater, clamp(l, 0.08, 0.99), x, y, 0.36);
    }

    // Right chamber: richer cobalt-blue rinse water (front wall painted dynamically for brush & ripples)
    const waterTop = 93;
    if (y < waterTop) {
      return pick(acrylic, clamp(0.62 - (x - 82) * 0.004, 0.32, 0.88), x, y, 0.28);
    }
    const depth = (y - waterTop) / 42;
    let l = 0.72 - depth * 0.48 + (snoise(x * 0.14, y * 0.18) - 0.5) * 0.10;
    if (y <= waterTop + 2) l = y === waterTop ? 0.96 : 0.78;
    return pick(rightWater, clamp(l, 0.06, 0.98), x, y, 0.34);
  });
  commit(baseBuf, outNavy);

  // Subtle side acrylic grip ribs / hinge bumps
  for (const hy of [118, 126, 134]) {
    for (let x = 22; x <= 31; x++) baseBuf[hy * N + x] = acrylic[5];
    for (let x = 127; x <= 135; x++) baseBuf[hy * N + x] = acrylic[3];
  }
  // Curved acrylic lid hinge tabs between lid and back rim
  for (const hx of [48, 108]) {
    for (let y = 73; y <= 78; y++) {
      for (let x = hx - 4; x <= hx + 4; x++) {
        baseBuf[y * N + x] = y === 75 ? acrylic[6] : acrylic[2];
      }
    }
  }

  function drawLineSeg(x0, y0, x1, y1, r0, r1, ramp, mode) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const steps = Math.max(1, Math.ceil(len * 2.0));
    const nx = -dy / len, ny = dx / len;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      const r = r0 + (r1 - r0) * t;
      const rr = Math.ceil(r + 1);
      for (let oy = -rr; oy <= rr; oy++) {
        for (let ox = -rr; ox <= rr; ox++) {
          const d = Math.hypot(ox, oy);
          if (d > r + 0.3) continue;
          const side = (ox * nx + oy * ny) / (r + 0.01);
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d / (r + 0.3)) ** 2));
          let l = 0.25 + 0.62 * z - 0.34 * side;
          const px = Math.round(cx + ox), py = Math.round(cy + oy);
          if (mode === "ferrule") {
            l = 0.14 + 0.80 * clamp(0.65 - side * 0.55 + z * 0.30, 0, 1);
            if (Math.round(t * 9) % 4 === 0 && t > 0.12 && t < 0.88) l -= 0.18; // crimp band
          } else if (mode === "wood") {
            l += (snoise(px * 0.25, py * 0.12) - 0.5) * 0.14;
            // Painted sky-blue dip cap on end of brush handle
            if (t < 0.22) {
              setTmp(px, py, pick(rightWater, clamp(l + 0.08, 0.10, 0.96), px, py, 0.30));
              continue;
            }
          }
          setTmp(px, py, pick(ramp, clamp(l, 0.05, 0.98), px, py, 0.32));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const sway = Math.sin(phase * Math.PI * 2);
    const sway2 = Math.cos(phase * Math.PI * 2);
    frameBuf.set(baseBuf);

    // 1. Animated submerged brush bristles waving gently inside right water chamber
    const entryX = 109 + sway * 3.5;
    const entryY = 93;
    const tipX = 105 - sway * 6.5;
    const tipY = 123 + sway2 * 1.5;

    // Paint swirling blue pigment bloom & concentric rings inside right chamber
    for (let y = 93; y <= 134; y++) {
      const depth = (y - 93) / 42;
      for (let x = 83; x <= 132; x++) {
        const idx = y * N + x;
        const dSwirl = Math.hypot((x - tipX) * 0.85, (y - (tipY - 8)) * 1.25);
        const ripple = Math.sin(Math.hypot(x - entryX, (y - 94) * 3.8) * 0.65 - phase * Math.PI * 4);
        let l = 0.72 - depth * 0.46 + (snoise(x * 0.14 + sway * 0.6, y * 0.18) - 0.5) * 0.09;
        // Pigment ribbon trailing off bristles
        if (dSwirl < 18) l -= (1 - dSwirl / 18) * 0.24;
        // Crisp surface concentric blue-white ripples
        if (y <= 104 && ripple > 0.58) l += 0.30 * (1 - (y - 93) / 14);
        if (y === 93) l = ripple > 0.3 ? 0.98 : 0.82;
        frameBuf[idx] = pick(rightWater, clamp(l, 0.06, 0.99), x, y, 0.34);
      }
    }

    // Draw submerged soft splayed bristles first (tinted cool navy-blue under water)
    for (let s = 0; s <= 32; s++) {
      const u = s / 32;
      const cx = entryX + (tipX - entryX) * u + Math.sin(u * Math.PI) * sway * 2.2;
      const cy = entryY + (tipY - entryY) * u;
      const r = 4.2 * (1 - u * 0.76);
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          if (Math.hypot(ox, oy) <= r) {
            const px = Math.round(cx + ox), py = Math.round(cy + oy);
            if (px >= 84 && px <= 131 && py >= 94 && py <= 133) {
              const shade = clamp(0.18 + (1 - u) * 0.34 - (ox / (r + 1)) * 0.22, 0.05, 0.88);
              frameBuf[py * N + px] = pick(bristle, shade, px, py, 0.24);
            }
          }
        }
      }
    }

    // Bright concentric water-surface ripple ovals wrapping around brush shaft
    const rPhase = (phase * 2) % 1.0;
    for (const rp of [rPhase, (rPhase + 0.5) % 1.0]) {
      const rx = 5 + rp * 18, ry = 1.6 + rp * 4.2;
      for (let a = 0; a < 48; a++) {
        const ang = (a / 48) * Math.PI * 2;
        const px = Math.round(entryX + Math.cos(ang) * rx);
        const py = Math.round(entryY + 1 + Math.sin(ang) * ry);
        if (px >= 84 && px <= 131 && py >= 90 && py <= 105) {
          if (rp < 0.75 || bayer(px, py) > (rp - 0.75) * 3.0) {
            frameBuf[py * N + px] = rp < 0.35 ? rightWater[6] : rightWater[5];
          }
        }
      }
    }

    // Re-apply subtle diagonal specular sheen over front right acrylic wall
    for (let y = 96; y <= 132; y++) {
      const sx = Math.round(118 - (y - 96) * 0.32);
      if (sx >= 86 && sx <= 130) {
        if (bayer(sx, y) < 0.45) frameBuf[y * N + sx] = rightWater[6];
        if (bayer(sx + 1, y) < 0.25) frameBuf[y * N + sx + 1] = rightWater[5];
      }
    }

    // 2. Above-water wooden handle & brushed silver ferrule dipping gracefully into chamber
    const topX = 128 + sway * 7.0;
    const topY = 17 + Math.abs(sway) * 2.0;
    const ferTopX = topX + (entryX - topX) * 0.73;
    const ferTopY = topY + (entryY - topY) * 0.73;
    const ferBotX = topX + (entryX - topX) * 0.99;
    const ferBotY = topY + (entryY - topY) * 0.99;

    drawLineSeg(topX, topY, ferTopX, ferTopY, 2.3, 4.3, brushWood, "wood");
    drawLineSeg(ferTopX, ferTopY, ferBotX, ferBotY, 4.2, 3.8, ferrule, "ferrule");
    commit(frameBuf, outWood);

    // Subtle animated shimmer on left clean water meniscus
    const glX = 36 + Math.round(Math.sin(phase * Math.PI * 2) * 8);
    for (let dx = -4; dx <= 4; dx++) {
      if (glX + dx > 27 && glX + dx < 74) frameBuf[94 * N + glX + dx] = leftWater[5];
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brush_pen_water_cup_hi;
},
function(){
const brass_oil_wick_trimmer_hi = (() => {
  // 蝋燭の芯を切る皿付きハサミ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const brass = R("#2f1a18", "#4f2a17", "#734118", "#9a5f1d", "#c28427", "#e3ad36", "#f5cf58", "#ffe788", "#fff5be", "#fffef0");
  const steel = R("#24222c", "#3e3c4a", "#5f5d6b", "#8a8996", "#c0bfcc", "#edeef7");
  const soot = R("#141117", "#231e24", "#383033", "#524646", "#7a6d6b");
  const ember = R("#8f2414", "#d94f1c", "#ff962e", "#ffe06e");
  const outD = hex("#241212"), outL = hex("#613a18");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(buf, outDark = outD, outLit = outL) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { buf[i] = tmpBuf[i]; continue; }
        const nL = tmpBuf[i - 1], nR = tmpBuf[i + 1], nU = tmpBuf[i - N], nD = tmpBuf[i + N];
        if (!buf[i] && (nL || nR || nU || nD)) {
          buf[i] = nD && !nU && !nL && !nR ? outLit : outDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function rot(x, y, cx, cy, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, metallic = true) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const steps = Math.max(1, Math.ceil(len * 1.15));
    const nx = -dy / len, ny = dx / len;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      const r = r0 + (r1 - r0) * t;
      const rr = Math.ceil(r + 0.5);
      for (let oy = -rr; oy <= rr; oy++) {
        for (let ox = -rr; ox <= rr; ox++) {
          const d = Math.hypot(ox, oy);
          if (d > r + 0.25) continue;
          const px = Math.round(cx + ox), py = Math.round(cy + oy);
          const side = (ox * nx + oy * ny) / (r + 0.01);
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d / (r + 0.3)) ** 2));
          let l = 0.24 + 0.62 * z - 0.34 * side;
          if (metallic) {
            const brush = ((px + py * 3) & 3) * 0.02 - 0.03;
            l = 0.12 + 0.78 * Math.pow(clamp(0.62 - side * 0.52 + z * 0.36, 0, 1), 1.3) + brush;
            if (Math.abs(side + 0.38) < 0.20) l += 0.22;
          }
          setTmp(px, py, pick(ramp, clamp(l, 0.04, 0.99), px, py, 0.32));
        }
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) setTmp(x, y, fn(x, y));
      }
    }
  }

  function drawRing(cx, cy, rx, ry, thick, ang) {
    const segs = 28;
    let prev = null;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      const p = rot(cx + lx, cy + ly, cx, cy, ang);
      if (prev) tube(prev[0], prev[1], p[0], p[1], thick, thick, brass, true);
      prev = p;
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    const ri = Math.round(r);
    for (let i = -ri; i <= ri; i++) {
      if (cx + i >= 5 && cx + i < N - 5) frameBuf[cy * N + cx + i] = Math.abs(i) === ri ? brass[5] : brass[9];
      if (cy + i >= 5 && cy + i < N - 5) frameBuf[(cy + i) * N + cx] = Math.abs(i) === ri ? brass[5] : brass[9];
    }
    if (ri >= 3) {
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) frameBuf[(cy + oy) * N + cx + ox] = brass[9];
    }
  }

  const pivX = 80, pivY = 82;

  // Pre-bake stationary lower handle, finger ring, deep ash-catcher tray box, and pivot screw!
  const lowerBuf = new Uint32Array(N * N);
  const lShk = [46, 114], lRingC = [38, 118];
  tube(pivX, pivY, lShk[0], lShk[1], 5.2, 3.9, brass, true);
  drawRing(lRingC[0], lRingC[1], 15.0, 11.4, 3.9, 0.35);
  commit(lowerBuf);

  const b1 = [78, 76], b2 = [128, 44], b3 = [141, 66], b4 = [94, 108];
  poly([b1, b2, [b2[0] + 6, b2[1] + 10], [b1[0] + 9, b1[1] + 14]], (x, y) => {
    const dust = snoise(x * 0.35, y * 0.35);
    return pick(soot, clamp(0.24 + (dust - 0.5) * 0.28, 0.04, 0.65), x, y, 0.36);
  });
  poly([b1, [b1[0] + 9, b1[1] + 12], [b2[0] + 6, b2[1] + 10], b3, b4], (x, y) => {
    const dx = (x - b1[0]), dy = (y - b1[1]);
    const g = snoise(x * 0.22, y * 0.22);
    let l = 0.66 - dy * 0.011 - dx * 0.004 + (g - 0.5) * 0.14;
    if (dx > 18 && dx < 46 && dy > 10 && dy < 24) l -= 0.18;
    if (dx > 20 && dx < 44 && dy > 12 && dy < 22) l += 0.10;
    return pick(brass, clamp(l, 0.10, 0.96), x, y, 0.34);
  });
  tube(b1[0], b1[1], b2[0], b2[1], 2.2, 1.8, brass, true);
  tube(b2[0], b2[1], b3[0], b3[1], 2.0, 2.0, brass, true);
  commit(lowerBuf);

  for (let oy = -7; oy <= 7; oy++) {
    for (let ox = -7; ox <= 7; ox++) {
      const d = Math.hypot(ox, oy);
      if (d > 6.8) continue;
      const z = Math.sqrt(Math.max(0, 1 - (d / 6.8) ** 2));
      let l = 0.16 + 0.80 * clamp(0.65 * z - 0.35 * (ox / 6.8) - 0.35 * (oy / 6.8), 0, 1);
      if (Math.abs(ox - oy * 0.8) < 1.1 && d < 4.5) l = 0.08;
      lowerBuf[(pivY + oy) * N + (pivX + ox)] = pick(brass, clamp(l, 0.04, 0.99), pivX + ox, pivY + oy, 0.25);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    // Crisp antique snip cycle: open smoothly (0..18), hold slightly (18..24), SNAP shut (24..28), rest closed (28..40), re-open (40..48)
    let open = 0;
    if (t < 18) open = 0.5 - 0.5 * Math.cos((t / 18) * Math.PI);
    else if (t < 24) open = 1.0;
    else if (t < 28) open = 1.0 - Math.pow((t - 24) / 4, 2);
    else if (t < 40) open = 0.0;
    else open = (0.5 - 0.5 * Math.cos(((t - 40) / 8) * Math.PI)) * 0.05;

    const angUp = -open * 0.36;
    frameBuf.fill(0);

    // 1. Rear / upper movable shear handle & triangular cutting blade (rotates around pivot)
    const uTip = rot(129, 44, pivX, pivY, angUp);
    const uTop = rot(112, 34, pivX, pivY, angUp);
    const uMid = rot(78, 72, pivX, pivY, angUp);
    const uBot = rot(86, 86, pivX, pivY, angUp);
    const uShk = rot(40, 62, pivX, pivY, angUp);
    const uRingC = rot(34, 60, pivX, pivY, angUp);

    poly([uMid, uTop, uTip, uBot], (x, y) => {
      const distTip = Math.hypot(x - uTip[0], y - uTip[1]);
      if ((y - uMid[1]) > (x - uMid[0]) * -0.58 && distTip < 48) {
        return pick(steel, clamp(0.45 + (1 - distTip / 50) * 0.45, 0.15, 0.98), x, y, 0.28);
      }
      const l = 0.48 + (85 - y) * 0.008;
      return pick(brass, clamp(l, 0.12, 0.98), x, y, 0.32);
    });
    tube(pivX, pivY, uShk[0], uShk[1], 4.8, 3.8, brass, true);
    drawRing(uRingC[0], uRingC[1], 14.5, 11.2, 3.8, -0.55 + angUp);
    commit(frameBuf);

    // 2. Composite pre-baked stationary lower handle, tray box & pivot screw over blade base!
    for (let i = 0; i < N * N; i++) {
      if (lowerBuf[i]) frameBuf[i] = lowerBuf[i];
    }

    // 4. Snipped curled candle wick snippet & puff of fine ash!
    if (t >= 20 && t <= 42) {
      let wx = 122, wy = 48;
      if (t < 26) {
        // Hanging/entering jaw before snip
        wx = 122; wy = 46;
      } else {
        // Falling neatly into brass catcher tray with tiny bounce
        const dt = Math.min(1, (t - 26) / 6);
        wx = Math.round(122 - dt * 13);
        wy = Math.round(46 + dt * dt * 22);
      }
      if (t < 33) {
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (Math.hypot(ox, oy) <= 2.1) {
              const isTip = t < 29 && ox === 1 && oy === -1;
              frameBuf[(wy + oy) * N + (wx + ox)] = isTip ? ember[3 - Math.min(2, t - 26)] : soot[ox + oy < 0 ? 3 : 0];
            }
          }
        }
      }
    }
    // Quick crisp metallic snip sparkle + tiny curling ash motes on t=27..36
    if (t >= 27 && t <= 34) {
      const r = Math.round((1 - Math.abs(t - 30) / 4) * 7);
      drawSparkle(125, 47, r);
    }
    if (t >= 28 && t <= 40) {
      const dt = (t - 28) / 12;
      for (const [ox, oy, spd] of [[-4, -3, 1.0], [3, -6, 0.8], [8, -2, 1.2]]) {
        const ax = Math.round(124 + ox + dt * 6 * spd);
        const ay = Math.round(48 + oy - dt * 16 * spd);
        if (ax > 6 && ay > 6 && ax < N - 6 && ay < N - 6) {
          frameBuf[ay * N + ax] = soot[dt < 0.5 ? 3 : 2];
          if (dt < 0.5) frameBuf[ay * N + ax + 1] = soot[4];
        }
      }
    }

    // Subtle brass gleam riding along lower catcher bevel rim
    const gl = ((t / 48) * 1.4) % 1.0;
    const gx = Math.round(86 + gl * 40), gy = Math.round(82 - gl * 22);
    if (gl < 0.72) drawSparkle(gx, gy, Math.round(Math.sin(gl / 0.72 * Math.PI) * 3.5));

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_oil_wick_trimmer_hi;
},
function(){
const archimedes_screw_lab_hi = (() => {
  // 水を運ぶ透明なアルキメデスの螺旋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const wood = R("#29161b", "#45241e", "#663726", "#884d30", "#aa673d", "#c98450", "#e2a46d", "#f2c897");
  const brass = R("#382118", "#5c361a", "#85521f", "#b27628", "#dc9f37", "#f4ca52", "#ffea8f", "#fffbe0");
  const water = R("#132b5e", "#1d4591", "#2c68bd", "#4694e8", "#75beff", "#b5e2ff", "#eef9ff");
  const screw = R("#253a5e", "#3b5b8c", "#5983bd", "#80ade0", "#b2d3f2", "#e3f2fc");
  const glass = R("#5a82a8", "#88b2d4", "#bad9ed", "#e3f3fc", "#ffffff");
  const outDark = hex("#1e131e"), outGlass = hex("#264266");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(buf, outC) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { buf[i] = tmpBuf[i]; continue; }
        if (!buf[i] && (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N])) buf[i] = outC;
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }
  function rectFn(x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) setTmp(x, y, fn(x, y));
  }

  // 1. Oiled oak laboratory stand base & two vertical support brackets
  rectFn(18, 127, 146, 141, (x, y) => {
    const g = snoise(x * 0.08, y * 0.38);
    let l = 0.56 - (y - 127) * 0.032 + (g - 0.5) * 0.16;
    if (y === 127 || y === 128) l += 0.18;
    if (y > 138) l -= 0.18;
    return pick(wood, clamp(l, 0.05, 0.94), x, y, 0.36);
  });
  // Support pillars cradling the slanted screw tube
  rectFn(45, 108, 54, 127, (x, y) => pick(wood, clamp(0.46 + (49 - x) * 0.05 + (snoise(x * 0.25, y * 0.1) - 0.5) * 0.12, 0.1, 0.88), x, y, 0.32));
  rectFn(84, 73, 94, 127, (x, y) => pick(wood, clamp(0.50 + (89 - x) * 0.05 + (snoise(x * 0.25, y * 0.1) - 0.5) * 0.12, 0.1, 0.88), x, y, 0.32));
  // Curved cradle saddles at top of pillars + small brass bolts
  commit(baseBuf, outDark);
  for (const [bx, by] of [[49, 122], [89, 122], [26, 134], [138, 134]]) {
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
      if (ox * ox + oy * oy <= 4) baseBuf[(by + oy) * N + (bx + ox)] = pick(brass, 0.65 - ox * 0.12 - oy * 0.12, bx + ox, by + oy, 0.2);
    }
  }

  // 2. Lower-left glass water trough (x=20..58, y=97..127)
  rectFn(20, 97, 56, 127, (x, y) => {
    const rim = x < 23 || x > 53 || y > 124;
    if (rim) return pick(glass, x < 23 ? 0.85 : y > 124 ? 0.30 : 0.42, x, y, 0.24);
    if (y < 104) return pick(glass, 0.72, x, y, 0.24);
    const d = (y - 104) / 20;
    return pick(water, clamp(0.72 - d * 0.44 + (y === 104 ? 0.28 : 0), 0.10, 0.98), x, y, 0.34);
  });
  commit(baseBuf, outGlass);

  // 3. Taller right clear glass receiving beaker (x=108..143, y=73..127)
  rectFn(108, 73, 142, 127, (x, y) => {
    const rim = x < 111 || x > 139 || y > 124;
    if (y === 73 || y === 74) return pick(glass, 0.90 - (x - 108) * 0.01, x, y, 0.2);
    if (rim) return pick(glass, x < 111 ? 0.84 : y > 124 ? 0.34 : 0.44, x, y, 0.24);
    if (y < 93) return pick(glass, 0.68 + (Math.abs(x - 115) < 2 ? 0.26 : 0), x, y, 0.26);
    const d = (y - 93) / 31;
    return pick(water, clamp(0.70 - d * 0.46, 0.10, 0.96), x, y, 0.32);
  });
  // Slight flared pouring lip on beaker top edges
  for (let dx = -2; dx <= 0; dx++) { baseBuf[73 * N + 108 + dx] = glass[4]; baseBuf[74 * N + 108 + dx] = glass[2]; }
  for (let dx = 0; dx <= 2; dx++) { baseBuf[73 * N + 142 + dx] = glass[3]; baseBuf[74 * N + 142 + dx] = glass[1]; }
  commit(baseBuf, outGlass);

  // Cylinder geometry constants (slanted lower-left -> upper-right!)
  const ax = 36, ay = 109;
  const bx = 113, by = 37;
  const adx = bx - ax, ady = by - ay;
  const alen = Math.hypot(adx, ady); // ~105px
  const ux = adx / alen, uy = ady / alen;
  const nx = -uy, ny = ux; // normal perpendicular to cylinder axis (pointing upper-left)
  const rad = 17.5;

  // Precompute pixel list inside slanted glass tube cylinder for ultra-fast animation!
  const tubePx = [];
  for (let y = 18; y <= 128; y++) {
    for (let x = 18; x <= 132; x++) {
      const rx = x - ax, ry = y - ay;
      const along = rx * ux + ry * uy; // 0..alen
      const perp = rx * nx + ry * ny;  // -rad..+rad
      if (along >= 0 && along <= alen && Math.abs(perp) <= rad) {
        tubePx.push(x, y, along / alen, perp / rad);
      }
    }
  }

  function drawBrassCollar(cx, cy, halfW, thick) {
    for (let s = -thick; s <= thick; s++) {
      for (let p = -halfW; p <= halfW; p++) {
        const px = Math.round(cx + ux * s + nx * p);
        const py = Math.round(cy + uy * s + ny * p);
        const u = p / halfW;
        const l = 0.24 + 0.68 * Math.sqrt(Math.max(0, 1 - u * u)) + 0.22 * u;
        setTmp(px, py, pick(brass, clamp(l, 0.08, 0.99), px, py, 0.28));
      }
    }
  }

  // Draw rear tube collar outline hint in baseBuf? Draw collars per frame over cylinder ends cleanly!

  function drawCrank(phase) {
    const endX = bx + ux * 4, endY = by + uy * 4;
    const crankLen = 19;
    const ang = phase * Math.PI * 2;
    const elbowX = endX + nx * Math.sin(ang) * crankLen * 0.52 + ux * 5;
    const elbowY = endY + ny * Math.sin(ang) * crankLen * 0.52 + uy * 5 - Math.cos(ang) * crankLen * 0.85;
    const hX = elbowX + ux * 16;
    const hY = elbowY + uy * 16;

    const seg = (x0, y0, x1, y1, r, ramp) => {
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
        for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
          for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
            const d = Math.hypot(ox, oy);
            if (d <= r) {
              const l = 0.38 + 0.5 * (1 - d / (r + 0.2)) - (ox + oy) * 0.06;
              setTmp(Math.round(px + ox), Math.round(py + oy), pick(ramp, clamp(l, 0.1, 0.98), Math.round(px), Math.round(py), 0.26));
            }
          }
        }
      }
    };
    seg(endX, endY, elbowX, elbowY, 2.8, brass);
    seg(elbowX, elbowY, hX, hY, 4.2, wood);
    commit(frameBuf, outDark);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const rotPh = phase * Math.PI * 2;
    frameBuf.set(baseBuf);

    // 1. Inside slanted clear cylinder: back helix, rising blue water pockets, central steel shaft, front helix, glass reflection!
    const turns = 4.2;
    for (let k = 0; k < tubePx.length; k += 4) {
      const x = tubePx[k], y = tubePx[k + 1];
      const u = tubePx[k + 2]; // 0 bottom..1 top
      const v = tubePx[k + 3]; // -1 bottom-right wall..+1 upper-left wall
      const idx = y * N + x;

      // Glass wall borders
      if (Math.abs(v) > 0.92) {
        frameBuf[idx] = v > 0 ? glass[4] : outGlass;
        continue;
      }

      // Helical curve coordinate: waves march smoothly UPWARD (increasing u) as rotPh increases!
      const hAng = u * turns * Math.PI * 2 - rotPh;
      const frontY = Math.sin(hAng);     // -1..+1
      const depthZ = Math.cos(hAng);     // >0 front blade, <0 rear blade
      const backHelixDist = Math.abs(v - frontY * 0.80);
      const isBackBlade = depthZ < 0 && backHelixDist < 0.20;
      const isFrontBlade = depthZ >= 0 && backHelixDist < 0.22;

      // Water pockets sit cleanly trapped inside lower troughs marching upward!
      const pocketPhase = (((u * turns) - phase) % 1 + 1) % 1;
      const inWaterPocket = pocketPhase > 0.14 && pocketPhase < 0.64 && v < 0.18 + Math.sin(pocketPhase * Math.PI) * 0.45;

      // Soft refracted aqua interior background
      let col = pick(glass, clamp(0.66 + v * 0.18, 0.28, 0.92), x, y, 0.30);

      if (isBackBlade) {
        col = pick(screw, clamp(0.24 + v * 0.16, 0.08, 0.56), x, y, 0.28);
      }
      if (inWaterPocket) {
        const meniscus = v > 0.14 + Math.sin(pocketPhase * Math.PI) * 0.38;
        const wl = meniscus ? 0.95 : clamp(0.54 + v * 0.28 + Math.sin(hAng) * 0.10, 0.18, 0.96);
        col = pick(water, wl, x, y, 0.34);
      }
      // Central rotating metal auger shaft
      if (Math.abs(v) < 0.14) {
        const sl = clamp(0.42 + v * 2.2 + Math.sin(rotPh * 2 + u * 8) * 0.08, 0.14, 0.94);
        col = pick(screw, sl, x, y, 0.26);
      }
      if (isFrontBlade) {
        const bl = clamp(0.62 + v * 0.26 + depthZ * 0.18, 0.24, 0.98);
        col = pick(screw, bl, x, y, 0.30);
      }

      // Optical glass cylindrical highlight streaks sweeping across exterior!
      if (v > 0.58 && v < 0.72 && (bayer(x, y) < 0.85 || Math.abs(v - 0.65) < 0.035)) {
        col = glass[4];
      } else if (v > 0.72 && v < 0.80 && bayer(x, y) < 0.32) {
        col = glass[3];
      } else if (v < -0.74 && v > -0.84 && bayer(x, y) < 0.40) {
        col = glass[2];
      }
      frameBuf[idx] = col;
    }

    // 2. Brass end collars bracketing the transparent screw tube
    drawBrassCollar(ax, ay, 19, 3);
    drawBrassCollar(bx, by, 19, 3);
    commit(frameBuf, outDark);

    // 3. Arched sparkling blue water pouring out upper spout into right receiving beaker!
    const pourX0 = bx + 4, pourY0 = by + 17;
    for (let s = 0; s <= 42; s++) {
      const u = s / 42;
      const sx = pourX0 + u * 8.5 + Math.sin(u * 4.5 - rotPh * 2) * 0.8;
      const sy = pourY0 + u * 41;
      const w = 2.0 + Math.sin(u * Math.PI * 3 - rotPh * 3) * 0.6;
      for (let ox = -Math.ceil(w); ox <= Math.ceil(w); ox++) {
        const px = Math.round(sx + ox), py = Math.round(sy);
        if (py > 94) continue;
        const idx = py * N + px;
        frameBuf[idx] = Math.abs(ox) === 0 ? water[6] : ox < 0 ? water[4] : water[2];
      }
    }
    // Splash ripples & animated droplets on beaker water surface (y=93)
    const spX = 126;
    for (let dx = -12; dx <= 12; dx++) {
      const ripple = Math.sin(Math.abs(dx) * 0.7 - rotPh * 3) * 1.4;
      const py = Math.round(93 + (Math.abs(dx) < 5 ? -Math.abs(ripple) * 0.8 : ripple * 0.35));
      if (126 + dx > 111 && 126 + dx < 139) {
        frameBuf[py * N + spX + dx] = Math.abs(dx) < 6 ? water[6] : water[4];
      }
    }
    // Tiny splashing white-aqua droplets bouncing up inside beaker mouth
    for (const [dox, doy, off] of [[-5, -6, 0], [4, -8, 0.35], [1, -11, 0.68]]) {
      const dp = (phase * 2 + off) % 1.0;
      const x = Math.round(spX + dox * (0.4 + dp * 1.1));
      const y = Math.round(92 + doy * Math.sin(dp * Math.PI));
      frameBuf[y * N + x] = water[6];
      frameBuf[y * N + x + 1] = water[4];
    }

    // Gentle shimmering ripple in lower-left intake trough
    const lr = Math.sin(rotPh * 2);
    for (let dx = -10; dx <= 10; dx++) {
      const px = 38 + dx, py = 104 + Math.round(Math.sin(dx * 0.6 + lr * 2) * 0.6);
      frameBuf[py * N + px] = (dx + t) % 5 === 0 ? water[6] : water[4];
    }

    // 4. Rotating hand crank on upper-right axle end
    drawCrank(phase);

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archimedes_screw_lab_hi;
},
function(){
const kite_maker_artisan_hi = (() => {
  // 竹骨を組む笑顔の凧職人　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const kiteSprite = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const indigo = R("#141933", "#1e2954", "#2c3f7a", "#3f599e", "#5b7abf", "#85a3db");
  const skin = R("#995248", "#c47462", "#e3987f", "#f5b89d", "#ffd3bc", "#ffebe0");
  const hair = R("#14101c", "#211c2b", "#352f42", "#4d465e");
  const clothW = R("#9ca3b5", "#c8cedc", "#e6eaf2", "#f7f8fc", "#ffffff");
  const washi = R("#b59c86", "#d6c2a8", "#ebd9bd", "#f7ecda", "#fff9ed");
  const red = R("#5e1424", "#8c1f2e", "#bd3136", "#de4e43", "#f5765c", "#ffaa88");
  const gold = R("#8c4f14", "#c47d1d", "#e8b030", "#ffda62", "#fff4b0");
  const bamboo = R("#54381e", "#7d582c", "#a87b3c", "#cfb05d", "#edd78a");
  const sandal = R("#301e1c", "#543426", "#7d5236", "#a8764f");
  const outInk = hex("#171324"), outWarm = hex("#381d1c");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(buf, outC = outInk) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { buf[i] = tmpBuf[i]; continue; }
        if (!buf[i] && (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N])) buf[i] = outC;
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }
  function ovalFn(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = fn(x, y, u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v)));
          if (c) setTmp(x, y, c);
        }
      }
    }
  }
  function polyFn(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) setTmp(x, y, fn(x, y));
      }
    }
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, weave = false) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const steps = Math.max(1, Math.ceil(len * 1.4));
    const nx = -dy / len, ny = dx / len;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      const r = r0 + (r1 - r0) * t;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          const d = Math.hypot(ox, oy);
          if (d > r + 0.2) continue;
          const px = Math.round(cx + ox), py = Math.round(cy + oy);
          const side = (ox * nx + oy * ny) / (r + 0.1);
          const z = Math.sqrt(Math.max(0, 1 - (d / (r + 0.25)) ** 2));
          let l = 0.28 + 0.56 * z - 0.28 * side;
          if (weave) l += ((px + py) % 2 === 0 ? 0.04 : -0.04);
          setTmp(px, py, pick(ramp, clamp(l, 0.06, 0.96), px, py, 0.34));
        }
      }
    }
  }

  // Pre-bake artisan figure (feet, trousers, samue jacket, arms, clear smiling face + hachimaki!)
  const acx = 58, hcy = 48;
  for (const dx of [-13, 13]) {
    ovalFn(acx + dx, 136, 11, 5.5, (x, y, u, v, z) => {
      if (y < 134) return pick(clothW, clamp(0.65 - u * 0.2, 0.2, 0.95), x, y, 0.3);
      return pick(sandal, clamp(0.45 + z * 0.3 - u * 0.2, 0.08, 0.90), x, y, 0.34);
    });
  }
  commit(baseBuf, outWarm);

  polyFn([[acx - 24, 108], [acx + 24, 108], [acx + 22, 133], [acx + 4, 133], [acx, 121], [acx - 4, 133], [acx - 22, 133]], (x, y) => {
    const weave = ((x & 1) ^ (y & 1)) * 0.035;
    const u = (x - acx) / 24;
    const fold = Math.abs(x - acx) < 3 ? -0.20 : 0;
    const l = 0.46 + (1 - Math.abs(u)) * 0.26 - u * 0.16 + fold + weave + (snoise(x * 0.15, y * 0.18) - 0.5) * 0.10;
    return pick(indigo, clamp(l, 0.06, 0.94), x, y, 0.36);
  });
  commit(baseBuf);

  polyFn([[acx - 25, 68], [acx + 25, 68], [acx + 28, 111], [acx - 28, 111]], (x, y) => {
    const u = (x - acx) / 28;
    const ry = y - 68;
    const weave = ((x & 1) ^ (y & 1)) * 0.04;
    if (ry > 32 && ry < 39) return pick(indigo, clamp(0.24 + (1 - Math.abs(u)) * 0.28 - (ry === 35 ? 0.12 : 0), 0.04, 0.72), x, y, 0.30);
    if (ry < 22 && Math.abs(x - acx) < 12 - ry * 0.5) return pick(clothW, clamp(0.84 - Math.abs(x - acx) * 0.02, 0.45, 0.98), x, y, 0.24);
    if (ry < 26 && Math.abs(Math.abs(x - acx) - (13 - ry * 0.48)) < 2.2) return pick(indigo, 0.22, x, y, 0.2);
    const l = 0.50 + (1 - Math.abs(u)) * 0.28 - u * 0.16 + weave + (snoise(x * 0.16, y * 0.16) - 0.5) * 0.10;
    return pick(indigo, clamp(l, 0.06, 0.96), x, y, 0.36);
  });
  tube(acx + 20, 74, 92, 71, 8.2, 6.2, indigo, true);
  tube(acx - 20, 76, 33, 92, 8.5, 6.6, indigo, true);
  commit(baseBuf);

  // Hands + clear curved pale bamboo split rib arc
  ovalFn(92, 72, 5.5, 4.8, (x, y, u, v, z) => pick(skin, clamp(0.45 + z * 0.45 - u * 0.2, 0.12, 0.96), x, y, 0.28));
  ovalFn(33, 93, 5.6, 4.8, (x, y, u, v, z) => pick(skin, clamp(0.45 + z * 0.45 - u * 0.2, 0.12, 0.96), x, y, 0.28));
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const bx = 20 + u * 44;
    const by = 104 - Math.sin(u * Math.PI) * 16;
    setTmp(bx, by - 1, bamboo[4]);
    setTmp(bx, by, bamboo[3]);
    setTmp(bx, by + 1, bamboo[1]);
  }
  commit(baseBuf, outWarm);

  // Head: clear open warm peach face FIRST, then short hair crown HIGH on top, then white hachimaki headband across forehead!
  ovalFn(acx, hcy, 22, 20, (x, y, u, v, z) => {
    const cl = Math.hypot((x - (acx - 11.5)) / 5.8, (y - (hcy + 4.5)) / 4.0);
    const cr = Math.hypot((x - (acx + 11.5)) / 5.8, (y - (hcy + 4.5)) / 4.0);
    if (cl < 1.0 || cr < 1.0) {
      if (bayer(x, y) > Math.min(cl, cr) * 0.80) return red[4];
    }
    return pick(skin, clamp(0.34 + 0.62 * z - 0.22 * u - 0.24 * v, 0.14, 0.98), x, y, 0.34);
  });
  // Dark tidy cropped hair cap ABOVE forehead (y <= hcy - 10) + neat side locks
  ovalFn(acx, hcy - 9, 23.5, 14.5, (x, y, u, v, z) => {
    if (y > hcy - 6 && Math.abs(x - acx) < 18) return 0;
    const strand = Math.sin((x - acx) * 0.72) * 0.08;
    return pick(hair, clamp(0.26 + 0.56 * z - 0.24 * v + strand, 0.04, 0.94), x, y, 0.30);
  });
  // Folded cotton hachimaki headband neatly across upper brow (y=hcy-14..hcy-8)
  polyFn([[acx - 23, hcy - 14], [acx + 23, hcy - 14], [acx + 23, hcy - 8], [acx - 23, hcy - 8]], (x, y) => {
    const ly = y - (hcy - 14);
    return pick(clothW, clamp(0.86 - ly * 0.05 - Math.abs(x - acx) * 0.012, 0.24, 0.98), x, y, 0.26);
  });
  ovalFn(acx + 21, hcy - 12, 4.5, 3.8, (x, y, u, v, z) => pick(clothW, clamp(0.68 + z * 0.25, 0.3, 0.96), x, y, 0.25));
  commit(baseBuf);

  // Pre-bake traditional painted rectangular Japanese washi kite sprite (cx=117, cy=62)
  const kcx = 117, kcy = 62, khw = 24, khh = 33;
  polyFn([[kcx - khw, kcy - khh], [kcx + khw, kcy - khh], [kcx + khw, kcy + khh], [kcx - khw, kcy + khh]], (x, y) => {
    const lx = x - kcx, ly = y - kcy;
    const r = Math.hypot(lx, ly);
    const ang = Math.atan2(ly, lx);
    const fiber = (snoise(x * 0.45, y * 0.25) - 0.5) * 0.12;
    if (Math.abs(lx) > khw - 3.5 || Math.abs(ly) > khh - 3.5) {
      return pick(red, clamp(0.60 - lx * 0.008 - ly * 0.006, 0.20, 0.96), x, y, 0.26);
    }
    if (Math.abs(lx) > khw - 5.5 || Math.abs(ly) > khh - 5.5) return pick(gold, 0.72, x, y, 0.24);
    const onRib = Math.abs(lx) < 1.3 || Math.abs(ly + 10) < 1.2 || Math.abs(ly - 12) < 1.2 || Math.abs(Math.abs(lx) * 1.15 - Math.abs(ly)) < 1.1;
    let col;
    if (r < 11.5) col = pick(red, clamp(0.68 - lx * 0.02 - ly * 0.02 + fiber, 0.24, 0.98), x, y, 0.30);
    else if (Math.sin(ang * 4) > 0.35 && r < 25) col = pick(gold, clamp(0.76 - r * 0.01 + fiber, 0.30, 0.98), x, y, 0.30);
    else if (Math.cos(ang * 4) > 0.55 && r < 23) col = pick(red, clamp(0.64 + fiber, 0.22, 0.94), x, y, 0.28);
    else col = pick(washi, clamp(0.84 - lx * 0.005 - ly * 0.004 + fiber, 0.35, 0.99), x, y, 0.32);
    if (onRib && col !== red[0]) return bayer(x, y) < 0.45 ? bamboo[1] : col;
    return col;
  });
  commit(kiteSprite, outWarm);

  // Extract kite bounding box for super fast per-frame blit!
  const kx0 = 90, kx1 = 144, ky0 = 26, ky1 = 98;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const lift = Math.round(Math.sin(phase * Math.PI * 2) * 4.5);
    const sway = Math.cos(phase * Math.PI * 2);

    frameBuf.set(baseBuf);

    // 1. Billowing red-and-white twisted paper kite tails behind kite bottom edge!
    for (const [bx, dir, off] of [[104, -1, 0.0], [130, 1, 0.42]]) {
      const baseX = bx + sway * 1.5;
      const baseY = 94 - lift;
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const wx = Math.round(baseX + Math.sin(u * 5.2 - phase * Math.PI * 2 + off * 6.28) * (4 + u * 8) + dir * u * 3);
        const wy = Math.round(baseY + u * 44);
        const w = Math.round(3.2 - u * 1.0);
        const ramp = Math.floor(u * 7) % 2 === 0 ? red : clothW;
        for (let oy = 0; oy <= 1; oy++) {
          for (let ox = -w; ox <= w; ox++) {
            const px = wx + ox, py = wy + oy;
            if (px > 5 && py > 5 && px < N - 5 && py < N - 5) {
              const isE = ox === -w || ox === w;
              frameBuf[py * N + px] = isE ? outWarm : ramp[ox < 0 ? ramp.length - 1 : ramp.length - 3];
            }
          }
        }
      }
    }

    // 2. Fast blit of pre-baked washi kite shifted by gentle lift!
    for (let y = ky0; y <= ky1; y++) {
      const dy = y - lift;
      if (dy < 5 || dy >= N - 5) continue;
      const src = y * N, dst = dy * N;
      for (let x = kx0; x <= kx1; x++) {
        const c = kiteSprite[src + x];
        if (c) frameBuf[dst + x] = c;
      }
    }

    // 3. Cute smiling artisan eyes & warm happy mouth clearly on open peach face!
    const blinking = t >= 31 && t <= 35;
    for (const ex of [acx - 8, acx + 8]) {
      const ey = hcy + 1;
      if (blinking) {
        for (let dx = -3; dx <= 3; dx++) frameBuf[ey * N + ex + dx] = outInk;
      } else {
        // Expressive happy squinting crescent eyes
        for (let dx = -3; dx <= 3; dx++) {
          const dy = Math.round(-Math.cos((dx / 3) * 1.25) * 2.2);
          frameBuf[(ey + dy) * N + ex + dx] = outInk;
          frameBuf[(ey + dy + 1) * N + ex + dx] = outInk;
        }
      }
      // Subtle expressive brow above eye
      frameBuf[(ey - 6) * N + ex - 1] = hair[1];
      frameBuf[(ey - 6) * N + ex] = hair[1];
      frameBuf[(ey - 6) * N + ex + 1] = hair[1];
    }
    // Warm cheerful open smile!
    const my = hcy + 10;
    for (let dx = -5; dx <= 5; dx++) {
      const drop = Math.round((1 - (dx * dx) / 28) * 2.5);
      frameBuf[(my - 1) * N + acx + dx] = outInk;
      if (Math.abs(dx) < 4) {
        for (let k = 0; k < drop; k++) frameBuf[(my + k) * N + acx + dx] = red[2];
        frameBuf[(my + drop) * N + acx + dx] = red[0];
      }
    }

    // Tiny golden sparkle near lifted kite corner
    if (t >= 8 && t <= 22) {
      const r = Math.round(Math.sin(((t - 8) / 14) * Math.PI) * 5);
      const sx = 143, sy = Math.round(28 - lift);
      for (let i = -r; i <= r; i++) {
        if (sx + i >= 5 && sx + i < N - 5) frameBuf[sy * N + sx + i] = gold[4];
        if (sy + i >= 5 && sy + i < N - 5) frameBuf[(sy + i) * N + sx] = gold[4];
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kite_maker_artisan_hi;
},
function(){
const canola_train_embankment_hi = (() => {
  // 菜の花の土手を走る春の線路　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N); // 1 = inside rounded scene frame

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const sky = R("#387cd1", "#549de3", "#7cbef5", "#a9dcfb", "#d4f0fe", "#eef9ff");
  const cloud = R("#a7b9d6", "#d2def0", "#ecf2fa", "#f8fbff", "#ffffff");
  const hill = R("#2d595c", "#3f7568", "#59946b", "#78b373", "#9fd185");
  const grass = R("#274d26", "#3b6e2e", "#589135", "#7bb33b", "#a8cf4c");
  const canola = R("#7a5c14", "#ab8312", "#d6aa15", "#f2cb22", "#ffe347", "#fff380", "#fffac4");
  const ballast = R("#33313d", "#4f4d5c", "#6f6d7c", "#92909e", "#b8b5bf", "#dbd8df");
  const sleeper = R("#2b1c1f", "#472e28", "#664334", "#8a5f45", "#ab7e5e");
  const rail = R("#282c3d", "#4d5670", "#7c89a6", "#b2bfd6", "#e6eef9", "#ffffff");
  const sigRed = R("#8f242b", "#d94643", "#ff7869");
  const frameRim = R("#1a2033", "#2b3754", "#465980", "#708bb5");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.38) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Rounded-square medallion viewport (x=18..146, y=18..146, corner radius=20)
  const x0 = 18, y0 = 18, x1 = 146, y1 = 146, rad = 20;
  function insideMedallion(x, y) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return -1;
    let dx = 0, dy = 0;
    if (x < x0 + rad) dx = x0 + rad - x;
    else if (x > x1 - rad) dx = x - (x1 - rad);
    if (y < y0 + rad) dy = y0 + rad - y;
    else if (y > y1 - rad) dy = y - (y1 - rad);
    if (dx > 0 && dy > 0) return rad - Math.hypot(dx, dy);
    return Math.min(x - x0, x1 - x, y - y0, y1 - y);
  }

  // Precompute sky, distant hills, railway gravel embankment, sleepers, and rails!
  const horizonY = 71;
  const fieldPx = [];
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dist = insideMedallion(x, y);
      if (dist < 0) continue;
      const idx = y * N + x;
      if (dist < 2.2) {
        staticBuf[idx] = dist < 1.1 ? frameRim[0] : (y < 60 || x < 60 ? frameRim[3] : frameRim[1]);
        continue;
      }
      mask[idx] = 1;

      const hillTop = 58 - Math.sin((x - 18) * 0.038 + 0.6) * 7.5 - Math.cos(x * 0.09) * 3.5;
      const trackT = clamp((y - horizonY) / (y1 - horizonY), 0, 1);
      const ballastHalfW = 4.2 + trackT * 29;
      const railOffset = 2.0 + trackT * 14.5;
      const dxC = Math.abs(x - 82);

      if (y < hillTop) {
        const sv = clamp((y - y0) / (horizonY - y0), 0, 1);
        staticBuf[idx] = pick(sky, sv, x, y, 0.44);
      } else if (y < horizonY) {
        const hv = (y - hillTop) / Math.max(1, horizonY - hillTop);
        const trees = snoise(x * 0.25, y * 0.28);
        let l = 0.72 - hv * 0.48 + (trees - 0.5) * 0.28;
        if (y - hillTop < 3.5 && trees > 0.4) l += 0.16;
        staticBuf[idx] = pick(hill, clamp(l, 0.08, 0.96), x, y, 0.36);
      } else if (dxC <= ballastHalfW) {
        // Crushed ballast granite embankment with perspective sleepers & gleaming steel rails!
        const gravel = snoise(x * 0.65, y * 0.65);
        const speck = hash2(x * 3, y * 3);
        let l = 0.56 - (dxC / ballastHalfW) * 0.24 + (gravel - 0.5) * 0.34 + (speck > 0.85 ? 0.16 : speck < 0.15 ? -0.18 : 0);
        staticBuf[idx] = pick(ballast, clamp(l, 0.06, 0.96), x, y, 0.42);

        // Perspective-spaced wooden railroad ties/sleepers
        const zDepth = 1.0 / (0.14 + trackT * 0.92);
        const tiePhase = ((zDepth * 1.45) % 1 + 1) % 1;
        const sleeperHalfW = 2.8 + trackT * 21.5;
        if (dxC <= sleeperHalfW && tiePhase < 0.34) {
          const wood = snoise(x * 0.25, y * 0.5);
          const tl = 0.48 - tiePhase * 0.6 + (wood - 0.5) * 0.24 + (trackT > 0.5 ? 0.10 : -0.06);
          staticBuf[idx] = pick(sleeper, clamp(tl, 0.06, 0.94), x, y, 0.34);
        }

        // Twin gleaming steel rails
        const rThick = 1.0 + trackT * 1.5;
        if (Math.abs(dxC - railOffset) <= rThick) {
          const rel = (dxC - railOffset) / rThick;
          staticBuf[idx] = pick(rail, clamp(0.75 - Math.abs(rel) * 0.45 + (x < 82 ? 0.18 : 0.08), 0.18, 0.99), x, y, 0.22);
        }
      } else {
        // Record canola flower slope pixels for lush undulating spring wave animation!
        fieldPx.push(x, y, trackT, dxC - ballastHalfW);
      }
    }
  }

  // Tiny distant red-and-white crossing post standing beside right side of tracks
  for (let y = 52; y <= 73; y++) {
    for (let x = 97; x <= 100; x++) {
      const idx = y * N + x;
      if (y < 55) staticBuf[idx] = sigRed[2];
      else if (Math.floor((y - 55) / 4) % 2 === 0) staticBuf[idx] = sigRed[1];
      else staticBuf[idx] = cloud[4];
    }
  }

  // Precompute cloud shape helper
  function drawCloud(cx, cy, w, h) {
    const puffs = [
      [cx - w * 0.42, cy + h * 0.18, w * 0.34, h * 0.46],
      [cx - w * 0.08, cy - h * 0.12, w * 0.40, h * 0.62],
      [cx + w * 0.32, cy + h * 0.06, w * 0.32, h * 0.50],
      [cx + w * 0.56, cy + h * 0.24, w * 0.22, h * 0.34]
    ];
    for (let y = Math.floor(cy - h); y <= Math.ceil(cy + h); y++) {
      if (y < y0 + 2 || y >= 56) continue;
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        if (x < x0 + 2 || x > x1 - 2) continue;
        const idx = y * N + x;
        if (!mask[idx]) continue;
        let hit = -1;
        for (const [px, py, rx, ry] of puffs) {
          const d = Math.hypot((x - px) / rx, (y - py) / ry);
          if (d < 1.0) hit = Math.max(hit, 1 - d);
        }
        if (hit >= 0) {
          const shade = clamp(0.88 - (y - (cy - h * 0.5)) / (h * 1.4) + hit * 0.22, 0.12, 0.99);
          frameBuf[idx] = pick(cloud, shade, x, y, 0.36);
        }
      }
    }
  }

  // Subtle floating yellow canola petals in spring breeze
  const petals = [];
  for (let i = 0; i < 14; i++) {
    petals.push([26 + hash2(i, 11) * 110, 74 + hash2(i, 23) * 60, hash2(i, 37)]);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const waveAng = phase * Math.PI * 2;
    frameBuf.set(staticBuf);

    // 1. Gently drifting fluffy cumulus spring clouds
    const c1x = 46 + Math.sin(waveAng) * 8;
    const c2x = 114 - Math.cos(waveAng) * 6;
    drawCloud(c1x, 38, 28, 12);
    drawCloud(c2x, 34, 24, 11);

    // 2. Lush golden canola flower embankment rippling with broad sweeping breeze waves!
    for (let k = 0; k < fieldPx.length; k += 4) {
      const x = fieldPx[k], y = fieldPx[k + 1];
      const depth = fieldPx[k + 2];
      const edgeDist = fieldPx[k + 3];
      const idx = y * N + x;

      // Sweeping diagonal wind wave scrolling smoothly across yellow fields
      const breeze = Math.sin(x * 0.095 + y * 0.12 - waveAng) * 0.5 + 0.5;
      const tuft = snoise(x * 0.34 - Math.sin(waveAng) * 0.35 * depth, y * 0.42);
      const blossom = hash2(x + Math.round(breeze * 2 * depth), y);

      // Show grassy stems near track ballast edge and lower foreground pockets
      const stemZone = (edgeDist < 5 + depth * 6 && tuft < 0.52) || (depth > 0.65 && tuft < 0.32 && blossom < 0.6);
      if (stemZone) {
        const gl = 0.28 + depth * 0.32 + (tuft - 0.3) * 0.5 + breeze * 0.18;
        frameBuf[idx] = pick(grass, clamp(gl, 0.06, 0.96), x, y, 0.36);
      } else {
        // Golden canola flower clusters with sunlit wave crests!
        let yl = 0.38 + breeze * 0.36 + (tuft - 0.5) * 0.28 + (depth * 0.14);
        if (blossom > 0.86) yl += 0.24;
        else if (blossom < 0.14) yl -= 0.22;
        if (y < horizonY + 5) yl = clamp(yl, 0.42, 0.95);
        frameBuf[idx] = pick(canola, clamp(yl, 0.08, 0.99), x, y, 0.40);
      }
    }

    // 3. Soft sunlit spring glint drifting along steel rails
    const glintY = Math.round(horizonY + 4 + ((phase * 1.4) % 1.0) * 68);
    const gt = (glintY - horizonY) / (y1 - horizonY);
    const gr = Math.round(2 + gt * 14.5);
    for (const s of [-1, 1]) {
      const gx = 82 + s * gr;
      if (mask[glintY * N + gx]) frameBuf[glintY * N + gx] = rail[5];
      if (mask[(glintY + 1) * N + gx]) frameBuf[(glintY + 1) * N + gx] = rail[4];
    }

    // 4. Tiny golden canola petals drifting diagonally on breeze
    for (const [bx, by, off] of petals) {
      const p = (phase + off) % 1.0;
      const px = Math.round(bx + Math.sin(p * Math.PI * 2) * 14 + p * 12);
      const py = Math.round(by + Math.cos(p * Math.PI * 2) * 5 - Math.sin(p * Math.PI) * 8);
      if (px > x0 + 3 && px < x1 - 3 && py > y0 + 3 && py < y1 - 3 && mask[py * N + px]) {
        frameBuf[py * N + px] = canola[6];
        if (px + 1 < x1 - 3) frameBuf[py * N + px + 1] = canola[4];
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canola_train_embankment_hi;
},
function(){
const brass_pendulum_wall_sun_hi = (() => {
  // 太陽の振り子が揺れる壁掛け飾り　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const brass = R("#382018", "#5c3318", "#854f1c", "#b27424", "#d99e32", "#f2c84b", "#ffe375", "#fff4b3", "#fffce8");
  const dial = R("#948c8a", "#bfb7ad", "#ded6c8", "#f0eadc", "#faf6ec", "#fffdf7");
  const handInk = R("#1a1424", "#2f2438", "#4f3e52");
  const outD = hex("#2e1812"), outL = hex("#704919");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(buf, outC = outD) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { buf[i] = tmpBuf[i]; continue; }
        const nU = tmpBuf[i - N], nD = tmpBuf[i + N], nL = tmpBuf[i - 1], nR = tmpBuf[i + 1];
        if (!buf[i] && (nU || nD || nL || nR)) {
          buf[i] = nD && !nU && !nL && !nR ? outL : outC;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  const scx = 82, scy = 58;

  // 1. Repoussé radiant brass sunburst rays (12 alternating long sharp & medium wavy flame rays)
  const rayTips = [];
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 2 === 0;
    const len = isMajor ? 43.5 : 34.0;
    const halfBase = isMajor ? 0.16 : 0.13;
    rayTips.push([Math.round(scx + Math.cos(ang) * (len - 2)), Math.round(scy + Math.sin(ang) * (len - 2)), i / 16]);
    for (let r = 20; r <= len; r += 0.5) {
      const f = (r - 20) / (len - 20);
      const w = (1 - f) * halfBase;
      const aSteps = Math.max(1, Math.ceil(w * r * 2.2));
      for (let s = -aSteps; s <= aSteps; s++) {
        const da = (s / aSteps) * w;
        const px = scx + Math.cos(ang + da) * r;
        const py = scy + Math.sin(ang + da) * r;
        // Faceted repoussé bevel ridge down the spine of every sunray!
        const bevel = s / (aSteps + 0.1);
        const lit = 0.56 - Math.abs(bevel) * 0.34 + (bevel < 0 ? 0.16 : -0.14) - Math.sin(ang) * 0.18 - Math.cos(ang) * 0.14 + (1 - f) * 0.10;
        const pat = (snoise(px * 0.25, py * 0.25) - 0.5) * 0.10;
        setTmp(px, py, pick(brass, clamp(lit + pat, 0.08, 0.99), Math.round(px), Math.round(py), 0.30));
      }
    }
  }
  commit(baseBuf);

  // 2. Sculpted stepped outer brass clock bezel ring (r=28.5..20.5)
  for (let y = scy - 31; y <= scy + 31; y++) {
    for (let x = scx - 31; x <= scx + 31; x++) {
      const u = (x - scx) / 28.5, v = (y - scy) / 28.5;
      const r = Math.hypot(u, v);
      if (r > 1.0) continue;
      if (r < 0.72) continue;
      const ring = (r - 0.72) / 0.28;
      const bump = Math.sin(ring * Math.PI);
      const l = 0.30 + bump * 0.44 - u * 0.26 - v * 0.28 + (ring < 0.14 || ring > 0.88 ? -0.18 : 0);
      setTmp(x, y, pick(brass, clamp(l, 0.06, 0.98), x, y, 0.30));
    }
  }
  commit(baseBuf);

  // 3. Ivory enamel clock dial face with subtle concave vignette & crisp 12-hour brass/ink markers
  for (let y = scy - 21; y <= scy + 21; y++) {
    for (let x = scx - 21; x <= scx + 21; x++) {
      const u = (x - scx) / 20.5, v = (y - scy) / 20.5;
      const r = Math.hypot(u, v);
      if (r > 1.0) continue;
      let l = 0.88 - r * 0.20 - v * 0.12 - u * 0.08 + (snoise(x * 0.18, y * 0.18) - 0.5) * 0.06;
      if (r > 0.88) l -= 0.22; // inner bezel recessed cast shadow
      baseBuf[y * N + x] = pick(dial, clamp(l, 0.14, 0.98), x, y, 0.28);
    }
  }
  // Delicate inner decorative track circle & 12 hour baton ticks
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const isHour = i % 5 === 0;
    const r0 = isHour ? 13.5 : 16.5;
    for (let r = r0; r <= 17.5; r += 0.5) {
      const px = Math.round(scx + Math.cos(a) * r), py = Math.round(scy + Math.sin(a) * r);
      baseBuf[py * N + px] = isHour ? handInk[0] : dial[0];
    }
  }

  function drawLine(x0, y0, x1, y1, r, ramp, buf) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          if (Math.hypot(ox, oy) <= r) {
            setTmp(Math.round(px + ox), Math.round(py + oy), pick(ramp, clamp(0.68 - ox * 0.18 - oy * 0.14, 0.1, 0.96), Math.round(px + ox), Math.round(py + oy), 0.2));
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const swingAng = Math.sin(phase * Math.PI * 2) * 0.34; // graceful left-right pendulum swing!

    // 1. Draw swinging brass pendulum rod & plump bob FIRST behind bottom bezel!
    frameBuf.fill(0);
    const pivX = scx, pivY = 74;
    const rodLen = 58;
    const bobX = pivX + Math.sin(swingAng) * rodLen;
    const bobY = pivY + Math.cos(swingAng) * rodLen;

    // Slender brass pendulum rod
    drawLine(pivX, pivY, bobX, bobY, 1.8, brass, frameBuf);
    // Plump glossy brass pendulum bob (lenticular disc catching rotating specular highlight!)
    const br = 13.5;
    for (let y = Math.floor(bobY - br - 1); y <= Math.ceil(bobY + br + 1); y++) {
      for (let x = Math.floor(bobX - br - 1); x <= Math.ceil(bobX + br + 1); x++) {
        const u = (x - bobX) / br, v = (y - bobY) / br;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - rr));
        const shiftL = Math.sin(swingAng) * 0.38;
        let l = 0.14 + 0.78 * clamp((-0.44 - shiftL) * u - 0.52 * v + 0.72 * z, 0, 1);
        // Sculpted outer brass lip ring on bob
        if (rr > 0.76 && rr < 0.90) l -= 0.14;
        if (u < -0.15 && u > -0.58 && v < -0.15 && v > -0.58) l += 0.24;
        setTmp(x, y, pick(brass, clamp(l, 0.06, 0.99), x, y, 0.28));
      }
    }
    commit(frameBuf);

    // 2. Composite static sunburst clock face OVER top of pendulum rod!
    for (let i = 0; i < N * N; i++) {
      if (baseBuf[i]) frameBuf[i] = baseBuf[i];
    }

    // 3. Ornate clock hands on ivory face (gentle ticking beat matching pendulum)
    const hrAng = -Math.PI * 0.72 + phase * 0.08;
    const minAng = -Math.PI * 0.25 + phase * Math.PI * 2; // smooth decorative tick sweep
    drawLine(scx, scy, scx + Math.cos(hrAng) * 10.5, scy + Math.sin(hrAng) * 10.5, 1.3, handInk, frameBuf);
    drawLine(scx, scy, scx + Math.cos(minAng) * 15.0, scy + Math.sin(minAng) * 15.0, 0.9, handInk, frameBuf);
    commit(frameBuf, handInk[0]);
    // Center brass pin cap
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
      if (ox * ox + oy * oy <= 4) frameBuf[(scy + oy) * N + (scx + ox)] = brass[ox + oy < 0 ? 7 : 3];
    }

    // 4. Sparkling brass highlights chasing around major sunray tips & swinging bob
    for (const [rx, ry, off] of rayTips) {
      const p = (phase + off) % 1.0;
      if (p < 0.12 && rx > 6 && rx < N - 6 && ry > 6 && ry < N - 6) {
        const s = 1 - Math.abs(p - 0.06) / 0.06;
        const k = Math.round(s * 3.5);
        for (let i = -k; i <= k; i++) {
          if (rx + i >= 4 && rx + i < N - 4) frameBuf[ry * N + rx + i] = brass[8];
          if (ry + i >= 4 && ry + i < N - 4) frameBuf[(ry + i) * N + rx] = brass[8];
        }
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_pendulum_wall_sun_hi;
},
function(){
const persimmon_autumn_twig_hi = (() => {
  // 葉を落とした枝に実る熟れ柿二個　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const bark = R("#26181c", "#3d2524", "#57352c", "#754b38", "#966549", "#b88462", "#d4a882");
  const pers = R("#54141d", "#821f1c", "#b03219", "#d64e15", "#ef6c18", "#fc8c21", "#ffb038", "#ffd369", "#ffebb0");
  const calyx = R("#1e2618", "#303d20", "#4a5928", "#687834", "#8a9945", "#b0bd60");
  const leaf = R("#4d131a", "#781d1c", "#a82d1a", "#d1491b", "#ed6e24", "#ff9d3b", "#ffd06b");
  const outBark = hex("#1c1116"), outFruit = hex("#3d1318"), outLeaf = hex("#381116");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.36) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(buf, outC) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { buf[i] = tmpBuf[i]; continue; }
        if (!buf[i] && (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N])) buf[i] = outC;
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function branchSeg(x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const steps = Math.max(1, Math.ceil(len * 2.2));
    const nx = -dy / len, ny = dx / len;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      const r = r0 + (r1 - r0) * t + Math.sin(t * 9.0) * 0.6;
      for (let oy = -Math.ceil(r + 1); oy <= Math.ceil(r + 1); oy++) {
        for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox++) {
          const d = Math.hypot(ox, oy);
          if (d > r + 0.25) continue;
          const px = Math.round(cx + ox), py = Math.round(cy + oy);
          const side = (ox * nx + oy * ny) / (r + 0.1);
          const ridge = snoise(px * 0.26, py * 0.34);
          let l = 0.42 - side * 0.32 + (ridge - 0.5) * 0.28;
          // Pale dry lichen flecks on bark top side
          if (side > 0.3 && ridge > 0.78) l += 0.20;
          setTmp(px, py, pick(bark, clamp(l, 0.04, 0.94), px, py, 0.38));
        }
      }
    }
  }

  // 1. Bare gnarled autumn persimmon branch spanning upper diagonal + delicate side spurs
  branchSeg(20, 44, 46, 33, 4.4, 5.2);
  branchSeg(46, 33, 76, 36, 5.2, 5.0);
  branchSeg(76, 36, 108, 42, 5.0, 4.2);
  branchSeg(108, 42, 138, 60, 4.2, 2.8);
  // Upward bare twig forks
  branchSeg(36, 36, 26, 22, 2.8, 1.4);
  branchSeg(64, 34, 62, 18, 2.9, 1.4);
  branchSeg(100, 40, 114, 24, 2.7, 1.4);
  branchSeg(124, 50, 138, 42, 2.2, 1.2);
  // Hanging stem stubs attaching the two persimmons
  branchSeg(64, 36, 61, 67, 3.0, 2.2);
  branchSeg(100, 42, 104, 58, 2.9, 2.2);
  commit(baseBuf, outBark);

  function drawPersimmon(cx, cy, rx, ry, ang) {
    // 4-lobed plump autumn persimmon body with waxy sheen & warm translucent bounce
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy + ry + 4); y++) {
      for (let x = Math.floor(cx - rx - 4); x <= Math.ceil(cx + rx + 4); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        // Subtle squarish plump persimmon lobe contour
        const dSq = Math.pow(Math.pow(Math.abs(lx), 2.35) + Math.pow(Math.abs(ly), 2.25), 0.43);
        if (dSq > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - dSq * dSq));
        // Subtle vertical quadrant cleft grooves
        const cleft = Math.exp(-Math.pow((lx + 0.14) * 5.2, 2)) * 0.08 + Math.exp(-Math.pow((lx - 0.58) * 5.2, 2)) * 0.05;
        const waxNoise = (snoise(x * 0.22, y * 0.22) - 0.5) * 0.07;
        let l = 0.22 + 0.68 * clamp(-0.46 * lx - 0.54 * ly + 0.72 * z, 0, 1) - cleft * (1 - Math.abs(ly)) + waxNoise;
        // Waxy crisp upper-left specular highlight patch
        const sp = Math.hypot((lx + 0.36) * 1.15, (ly + 0.32) * 1.65);
        if (sp < 0.26) l += 0.28 * (1 - sp / 0.26);
        // Subtle warm bounce glow rim along bottom curve
        if (ly > 0.66 && dSq > 0.80) l += 0.14;
        setTmp(x, y, pick(pers, clamp(l, 0.04, 0.99), x, y, 0.38));
      }
    }
    commit(frameBuf, outFruit);

    // 4-lobed olive-brown calyx star cap (ヘタ) crowning fruit top!
    const topX = cx + Math.sin(ang) * (ry * 0.82);
    const topY = cy - Math.cos(ang) * (ry * 0.82);
    const lobes = [[-1, 0.28], [1, 0.28], [-0.45, -0.35], [0.45, -0.35]];
    for (const [ldx, ldy] of lobes) {
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        const px = topX + ldx * 15 * u;
        const py = topY + ldy * 8 * u + u * u * 3.5;
        const w = 4.2 * Math.sin(u * Math.PI) + 1.2 * (1 - u);
        for (let oy = -Math.ceil(w); oy <= Math.ceil(w); oy++) {
          for (let ox = -Math.ceil(w); ox <= Math.ceil(w); ox++) {
            if (Math.hypot(ox, oy) <= w) {
              const shade = clamp(0.55 - oy * 0.12 - ox * 0.06 + (1 - u) * 0.12, 0.08, 0.92);
              setTmp(Math.round(px + ox), Math.round(py + oy), pick(calyx, shade, Math.round(px + ox), Math.round(py + oy), 0.28));
            }
          }
        }
      }
    }
    commit(frameBuf, outBark);
  }

  function drawAutumnLeaf(px, py, ang) {
    // Pointed veined crimson-orange autumn leaf curling gently on right spur
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = 0; u <= 32; u++) {
      const f = u / 32;
      const hw = Math.sin(Math.pow(f, 0.72) * Math.PI) * 13.0;
      for (let v = -Math.ceil(hw); v <= Math.ceil(hw); v++) {
        const lx = u * 0.85, ly = v;
        const wx = px + lx * ca - ly * sa;
        const wy = py + lx * sa + ly * ca;
        const onVein = Math.abs(v) < 0.85 || (Math.abs((Math.abs(v) - (u % 7) * 1.45)) < 0.75 && u > 4 && u < 28);
        let l = 0.76 - f * 0.42 - (v / (hw + 2)) * 0.22 + (snoise(wx * 0.2, wy * 0.2) - 0.5) * 0.12;
        if (onVein) l -= 0.34;
        setTmp(wx, wy, pick(leaf, clamp(l, 0.04, 0.98), Math.round(wx), Math.round(wy), 0.30));
      }
    }
    commit(frameBuf, outLeaf);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const breeze = Math.sin(phase * Math.PI * 2);
    const gust = Math.sin(phase * Math.PI * 2 + 1.1);
    frameBuf.set(baseBuf);

    // 1. Rear-right ripe persimmon gently swinging from its twig stem
    const rAng = breeze * 0.065;
    const rCx = 104 + Math.sin(rAng) * 34;
    const rCy = 86 + (Math.cos(rAng) - 1) * 10;
    drawPersimmon(rCx, rCy, 27.5, 23.0, rAng);

    // 2. Single fiery crimson-orange autumn leaf fluttering on far-right twig!
    drawAutumnLeaf(125, 58, 0.78 + gust * 0.16);

    // 3. Front-left larger glowing persimmon gently swinging slightly out-of-phase
    const fAng = gust * 0.075;
    const fCx = 61 + Math.sin(fAng) * 38;
    const fCy = 104 + (Math.cos(fAng) - 1) * 12;
    drawPersimmon(fCx, fCy, 30.5, 26.5, fAng);

    // Tiny subtle warm crisp autumn breeze dust specks drifting gently across right side
    for (let i = 0; i < 3; i++) {
      const p = (phase + i * 0.33) % 1.0;
      const sx = Math.round(140 - p * 44);
      const sy = Math.round(32 + i * 28 + Math.sin(p * Math.PI * 2) * 5);
      if (sx > 8 && sy > 8 && sx < N - 8 && sy < N - 8 && !frameBuf[sy * N + sx]) {
        frameBuf[sy * N + sx] = pers[7];
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return persimmon_autumn_twig_hi;
},
function(){
const argyle_knit_vest_hi = (() => {
  // ダイヤ柄のトラッドニットベスト　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const navy = R("#10172e", "#1a2547", "#273869", "#374e8c", "#4d68ad", "#6b88cc");
  const burg = R("#38111f", "#59192b", "#7d263b", "#a3364b", "#c44b5e", "#e0707c");
  const cream = R("#7a7373", "#9e9691", "#bfb7ad", "#dbd3c5", "#ede6d8", "#faf5eb");
  const stitch = R("#8f8a88", "#d4cdc0", "#f5f0e6");
  const outNavy = hex("#101326");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Vest silhouette SDF geometry (y=20..144, x=28..136)
  function vestInfo(x, y) {
    if (y < 20 || y > 144 || x < 28 || x > 136) return null;
    const dx = Math.abs(x - 82);

    // Shoulder slope top edge
    const shoulderY = 20 + Math.max(0, dx - 18) * 0.28;
    if (y < shoulderY) return null;

    // Deep V-neck opening
    const vHalf = y < 62 ? 23 * (1 - (y - 20) / 44) : -1;
    if (y < 62 && dx < vHalf) return null;

    // Outer armhole curve vs torso side waist/hip
    let sideW = 51;
    if (y < 68) {
      const aT = (y - 25) / 43;
      sideW = 39 + Math.sin(clamp(aT, 0, 1) * Math.PI * 0.5) * 12;
      // Scooped curved armhole indent
      if (y > 26 && y < 65) {
        const holeCurve = 39 + Math.pow((y - 44) / 21, 2) * 13;
        sideW = Math.min(52, holeCurve);
      }
    } else if (y > 125) {
      // Taper slightly inward at ribbed waistband hem
      sideW = 51 - (y - 125) * 0.24;
    } else {
      // Slight gentle natural barrel curve of soft knit chest
      sideW = 51 + Math.sin(((y - 68) / 57) * Math.PI) * 2.2;
    }
    if (dx > sideW) return null;

    // Detect ribbed trim regions: V-neck, armholes, bottom waistband
    const onNeckTrim = y < 66 && dx >= vHalf && dx <= vHalf + 6.5;
    const onArmTrim = y < 70 && dx >= sideW - 5.8;
    const onHemTrim = y >= 129;

    return { dx, sideW, vHalf, onNeckTrim, onArmTrim, onHemTrim };
  }

  // Bake high-detail knitted argyle wool vest
  for (let y = 18; y <= 146; y++) {
    for (let x = 26; x <= 138; x++) {
      const info = vestInfo(x, y);
      if (!info) continue;
      const idx = y * N + x;
      mask[idx] = 1;

      const u = (x - 82) / info.sideW;
      const v = (y - 20) / 124;
      // 3D plump torso lighting convexity + subtle cozy fabric drape waves
      const z = Math.sqrt(Math.max(0.05, 1 - u * u * 0.85));
      const fold = Math.sin(x * 0.14 + y * 0.04) * 0.04 * (y > 95 ? 1.4 : 0.6);
      const fuzz = (snoise(x * 0.45, y * 0.45) - 0.5) * 0.08;
      let lit = 0.28 + 0.54 * z - 0.18 * u - 0.10 * v + fold + fuzz;

      // Authentic miniature V-loop stockinette knit texture!
      const col = x % 4;
      const rowPhase = ((y + (col === 1 || col === 2 ? 1 : 0)) % 4);
      const knitBump = (col === 1 || col === 2 ? 0.065 : -0.055) + (rowPhase === 0 ? -0.04 : 0.03);

      if (info.onNeckTrim || info.onArmTrim || info.onHemTrim) {
        // Chunky ribbed navy trim cuffing
        let rib = 0;
        if (info.onHemTrim) rib = Math.sin(x * 1.65) * 0.14;
        else if (info.onNeckTrim) rib = Math.sin((x + y) * 1.35) * 0.12;
        else rib = Math.sin(y * 1.6) * 0.12;
        lit = clamp(lit + rib + (info.onHemTrim ? -0.06 : 0.06), 0.05, 0.95);
        baseBuf[idx] = pick(navy, lit, x, y, 0.30);
        // Subtle twin cream pinstripe inside ribbed neckline & hem!
        if (info.onHemTrim && (y === 133 || y === 134)) baseBuf[idx] = pick(cream, clamp(lit + 0.06, 0.2, 0.95), x, y, 0.25);
        continue;
      }

      // Traditional interlocking argyle diamond tiles (cell size 26x34!)
      const dxTile = ((x - 82) + 260) % 26;
      const dyTile = ((y - 36) + 340) % 34;
      const dDist = Math.abs(dxTile - 13) / 13 + Math.abs(dyTile - 17) / 17;
      const cellX = Math.floor(((x - 82) + 260) / 26);
      const cellY = Math.floor(((y - 36) + 340) / 34);

      let ramp;
      if (dDist < 0.98) {
        // Alternate burgundy crimson & warm cream diamond centers!
        ramp = (cellX + cellY) % 2 === 0 ? burg : cream;
      } else {
        ramp = navy;
      }

      // Thin diagonal dashed over-check stitching lines (`raking` cross-threads!)
      const overA = Math.abs(((x - 82) / 13 + (y - 36) / 17) % 2 + 2) % 2;
      const overB = Math.abs(((x - 82) / 13 - (y - 36) / 17) % 2 + 2) % 2;
      const onDash = ((x + y) % 3 !== 0);
      if (onDash && (Math.abs(overA - 1.0) < 0.085 || Math.abs(overB - 1.0) < 0.085)) {
        baseBuf[idx] = pick(stitch, clamp(lit + 0.15, 0.18, 0.98), x, y, 0.22);
      } else {
        baseBuf[idx] = pick(ramp, clamp(lit + knitBump, 0.05, 0.98), x, y, 0.34);
      }
    }
  }

  // Selective crisp hue-shifted dark navy outline around vest outer silhouette & inner V-neck
  for (let y = 18; y <= 146; y++) {
    for (let x = 26; x <= 138; x++) {
      const i = y * N + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        baseBuf[i] = outNavy;
      }
    }
  }

  // Small subtle back-inside neck label peeking inside V-neck cavity!
  for (let y = 21; y <= 31; y++) {
    for (let x = 62; x <= 102; x++) {
      if (baseBuf[y * N + x]) continue;
      if (y >= 22 && y <= 29 && x > 62 + (y - 22) * 0.45 && x < 102 - (y - 22) * 0.45) {
        const idx = y * N + x;
        let col = pick(navy, 0.16 + (y - 22) * 0.02, x, y, 0.26);
        if (y >= 24 && y <= 27 && x >= 76 && x <= 88) col = pick(cream, 0.52, x, y, 0.2);
        baseBuf[idx] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    // Cozy warm breathing puff: subtle horizontal & vertical expansion across mid-chest!
    const breath = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2);
    frameBuf.fill(0);

    for (let y = 16; y <= 149; y++) {
      const vNorm = (y - 82) / 64;
      const chestFactor = Math.max(0, 1 - vNorm * vNorm);
      const scaleX = 1.0 + breath * 0.042 * chestFactor;
      const shiftY = -breath * 1.4 * Math.max(0, 1 - Math.abs(y - 76) / 68);
      const sy = Math.round(y - shiftY);
      if (sy < 0 || sy >= N) continue;
      for (let x = 24; x <= 140; x++) {
        const sx = Math.round(82 + (x - 82) / scaleX);
        if (sx < 0 || sx >= N) continue;
        const c = baseBuf[sy * N + sx];
        if (c) frameBuf[y * N + x] = c;
      }
    }

    // Subtle soft sunlit wool shimmer drifting diagonally across knit chest
    const sheenX = 48 + phase * 68;
    for (let y = 52; y <= 122; y += 2) {
      for (let x = Math.round(sheenX - 6); x <= Math.round(sheenX + 6); x++) {
        const d = Math.abs((x - sheenX) + (y - 86) * 0.45);
        const i = y * N + x;
        if (d < 3.5 && frameBuf[i] && frameBuf[i] !== outNavy && bayer(x, y) < 0.28) {
          if (frameBuf[i] === cream[3]) frameBuf[i] = cream[5];
          else if (frameBuf[i] === burg[2]) frameBuf[i] = burg[4];
          else if (frameBuf[i] === navy[2]) frameBuf[i] = navy[4];
        }
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return argyle_knit_vest_hi;
},
function(){
const smart_egg_incubator_hi = (() => {
  // 温める小型の卓上ふ化器　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const body = R("#5c5866", "#847e85", "#aba39f", "#ccc4b8", "#e3dbd0", "#f2ece1", "#fffdf7");
  const rim = R("#38394a", "#585c70", "#7e8599", "#abb2c2", "#d8dde8", "#f7f9fc");
  const tray = R("#543d2c", "#7a5b40", "#a67e56", "#cfa574", "#ebd0a0");
  const egg = R("#8c7369", "#b59d8d", "#d4c3b2", "#e8dcd0", "#f5eee6", "#fffcf7");
  const eggWarm = R("#9c5b4a", "#cc8260", "#ebaa7a", "#f7cf9c", "#ffebd0");
  const dome = R("#4d698c", "#7aa0c4", "#a8cae3", "#d4ebf7", "#f2faff", "#ffffff");
  const lamp = R("#6b1b22", "#a82a23", "#de4826", "#f77d36", "#ffbe59", "#fff2a8");
  const ledBg = hex("#181524"), ledAmber = hex("#ffb836"), ledGlow = hex("#ffdf7a");
  const statusG = hex("#4ce08a"), statusR = hex("#ff5a52");
  const outDark = hex("#262233"), outGlass = hex("#324966");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(buf, outC) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { buf[i] = tmpBuf[i]; continue; }
        if (!buf[i] && (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N])) buf[i] = outC;
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Rounded cream-polymer incubator tub base + rubber feet + LED panel!
  // Little side rubber feet
  for (const fx of [42, 122]) {
    for (let y = 136; y <= 143; y++) {
      for (let x = fx - 9; x <= fx + 9; x++) setTmp(x, y, pick(rim, 0.24 - (y - 136) * 0.03, x, y, 0.25));
    }
  }
  commit(baseBuf, outDark);

  // Main rounded cylindrical lower housing (x=24..140, y=80..140)
  for (let y = 78; y <= 141; y++) {
    for (let x = 24; x <= 140; x++) {
      const u = (x - 82) / 56;
      const v = (y - 109) / 31;
      const rSq = Math.pow(Math.abs(u), 2.8) + Math.pow(Math.abs(v), 2.6);
      if (rSq > 1.0 && y > 96) continue;
      if (Math.abs(u) > 1.0) continue;
      const z = Math.sqrt(Math.max(0, 1 - u * u * 0.88));
      const grain = (snoise(x * 0.25, y * 0.25) - 0.5) * 0.05;
      let l = 0.28 + 0.58 * z - 0.22 * u - 0.22 * Math.max(0, v) + grain;
      // Air vents on left & right shoulders
      if (y >= 106 && y <= 122 && ((x >= 35 && x <= 48) || (x >= 116 && x <= 129)) && (y % 4 === 0)) {
        l = 0.08;
      }
      if (y < 85) l += 0.12;
      setTmp(x, y, pick(body, clamp(l, 0.04, 0.99), x, y, 0.34));
    }
  }
  // Collar flange ring around equator (y=79..91)
  for (let y = 79; y <= 92; y++) {
    for (let x = 23; x <= 141; x++) {
      const u = (x - 82) / 59;
      if (Math.abs(u) > 1.0) continue;
      const sag = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 11);
      const drawY = y + sag - 4;
      if (drawY < 79 || drawY > 98) continue;
      const l = 0.36 + 0.42 * (1 - Math.abs(u)) - 0.18 * u + (y === 82 ? 0.20 : y === 89 ? -0.18 : 0);
      setTmp(x, drawY, pick(rim, clamp(l, 0.08, 0.96), x, drawY, 0.28));
    }
  }
  commit(baseBuf, outDark);

  // Recessed LED digital temperature screen (`37.8`) & tiny status buttons
  for (let y = 104; y <= 123; y++) {
    for (let x = 62; x <= 102; x++) {
      const border = x === 62 || x === 102 || y === 104 || y === 123;
      baseBuf[y * N + x] = border ? rim[1] : ledBg;
    }
  }
  // Tiny cute pixel digits `37.8` in warm glowing amber
  const seg = (x, y, w, h) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) baseBuf[(y + j) * N + (x + i)] = j === 0 ? ledGlow : ledAmber;
  };
  // '3'
  seg(67, 108, 6, 2); seg(71, 108, 2, 11); seg(68, 113, 5, 2); seg(67, 117, 6, 2);
  // '7'
  seg(76, 108, 6, 2); seg(80, 108, 2, 11);
  // '.'
  seg(84, 117, 2, 2);
  // '8'
  seg(88, 108, 6, 2); seg(88, 108, 2, 11); seg(92, 108, 2, 11); seg(88, 113, 6, 2); seg(88, 117, 6, 2);
  // Green power indicator dot & red tiny warmth cross
  for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
    if (ox * ox + oy * oy <= 4) baseBuf[(113 + oy) * N + (56 + ox)] = statusG;
  }
  for (let i = -3; i <= 3; i++) { baseBuf[113 * N + 108 + i] = statusR; baseBuf[(113 + i) * N + 108] = statusR; }

  // Clear acrylic dome pixel mask (dome arching y=24..88)
  const domeCx = 82, domeCy = 86, domeRx = 54, domeRy = 60;
  const domeInterior = [];
  for (let y = 23; y <= 92; y++) {
    for (let x = 26; x <= 138; x++) {
      const u = (x - domeCx) / domeRx;
      const v = (y - domeCy) / domeRy;
      if (v > 0.08) continue;
      const d = Math.hypot(u, v);
      if (d <= 1.0) domeInterior.push(x, y, u, v, d);
    }
  }

  function drawEgg(cx, cy, glowPulse, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rx = 13.5, ry = 18.2;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        // Authentic egg oval tapering gently toward top!
        const taper = 1.0 - Math.max(0, -ly) * 0.24;
        const u = lx / taper;
        const rr = u * u + ly * ly;
        if (rr > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - rr));
        const speck = hash2(x * 3, y * 5);
        let l = 0.24 + 0.68 * clamp(-0.32 * u - 0.54 * ly + 0.72 * z, 0, 1);
        if (speck > 0.96) l -= 0.16;
        // Warm overhead red lamp reflection tint onto egg crown!
        const warmAmt = clamp((-ly * 0.9 + 0.25) * glowPulse, 0, 1);
        const col = warmAmt > 0.42 + bayer(x, y) * 0.45 ? pick(eggWarm, clamp(l + 0.12, 0.12, 0.99), x, y, 0.3) : pick(egg, clamp(l, 0.08, 0.99), x, y, 0.3);
        setTmp(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const glowPulse = 0.55 + 0.45 * Math.sin(phase * Math.PI * 2);
    frameBuf.set(baseBuf);

    // 1. Interior warm chamber dome backdrop behind eggs
    for (let k = 0; k < domeInterior.length; k += 5) {
      const x = domeInterior[k], y = domeInterior[k + 1], u = domeInterior[k + 2], v = domeInterior[k + 3], d = domeInterior[k + 4];
      const idx = y * N + x;
      const distLamp = Math.hypot((x - 82) / 38, (y - 36) / 28);
      if (distLamp < 1.0 && glowPulse > 0.25) {
        const w = clamp((1 - distLamp) * glowPulse * 0.72, 0, 0.85);
        if (bayer(x, y) < w) {
          frameBuf[idx] = pick(lamp, clamp(w * 0.85, 0.06, 0.70), x, y, 0.32);
          continue;
        }
      }
      if (y < 85 && d < 0.96) {
        frameBuf[idx] = pick(dome, clamp(0.18 + (1 - d) * 0.28 - u * 0.12, 0.04, 0.65), x, y, 0.32);
      }
    }

    // 2. Three plump speckled white eggs gently wobbling inside dome nest!
    const w1 = Math.sin(phase * Math.PI * 2 * 2) * 0.09;
    const w2 = Math.sin(phase * Math.PI * 2 * 2 + 2.1) * 0.08;
    const w3 = Math.sin(phase * Math.PI * 2 * 2 + 4.2) * 0.09;
    drawEgg(56, 70, glowPulse, w1);
    drawEgg(82, 68, glowPulse, w2);
    drawEgg(108, 70, glowPulse, w3);
    commit(frameBuf, outDark);

    // Warm tan molded egg cradle rim hugging base of eggs
    for (let y = 76; y <= 88; y++) {
      for (let x = 35; x <= 129; x++) {
        const cupDip = Math.min(Math.abs(x - 56), Math.abs(x - 82), Math.abs(x - 108));
        if (y > 78 + (cupDip < 11 ? 3 : 0)) {
          const l = 0.56 - (y - 78) * 0.04 - Math.abs(x - 82) * 0.004;
          frameBuf[y * N + x] = pick(tray, clamp(l, 0.12, 0.92), x, y, 0.30);
        }
      }
    }

    // 3. Glowing red-amber overhead heat lamp housing at dome crown!
    for (let y = 26; y <= 41; y++) {
      for (let x = 70; x <= 94; x++) {
        const u = (x - 82) / 11, v = (y - 34) / 7;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - rr));
        const l = clamp(0.32 + z * 0.42 + glowPulse * 0.34, 0.16, 0.99);
        frameBuf[y * N + x] = pick(lamp, l, x, y, 0.25);
      }
    }
    // Small plastic vent top knob outside dome with crisp rounded dark outline
    for (let x = 75; x <= 89; x++) frameBuf[20 * N + x] = outDark;
    for (let y = 21; y <= 27; y++) {
      frameBuf[y * N + 74] = outDark;
      frameBuf[y * N + 90] = outDark;
      for (let x = 75; x <= 89; x++) frameBuf[y * N + x] = y === 21 ? rim[5] : y < 24 ? rim[3] : rim[2];
    }

    // 4. Transparent clear acrylic outer dome rim & optical curved reflection streaks!
    for (let k = 0; k < domeInterior.length; k += 5) {
      const x = domeInterior[k], y = domeInterior[k + 1], u = domeInterior[k + 2], v = domeInterior[k + 3], d = domeInterior[k + 4];
      const idx = y * N + x;
      if (d > 0.96) {
        frameBuf[idx] = outGlass;
      } else if (d > 0.91) {
        frameBuf[idx] = u < 0 ? dome[4] : dome[2];
      } else if (u < -0.52 && u > -0.68 && v < -0.18 && v > -0.78 && bayer(x, y) < 0.78) {
        frameBuf[idx] = dome[5];
      } else if (u > 0.56 && u < 0.66 && v < -0.25 && v > -0.68 && bayer(x, y) < 0.42) {
        frameBuf[idx] = dome[4];
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_egg_incubator_hi;
},
function(){
const analog_light_meter_hi = (() => {
  // 光を測る白い受光球の露出計　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const body = R("#14131c", "#211f2b", "#312f3d", "#454252", "#5d5a6b", "#7a7788");
  const chrome = R("#383d4f", "#596075", "#7f879c", "#aab2c4", "#d6dce8", "#f7f9fc");
  const dome = R("#878ea8", "#abb2c7", "#cbd1e0", "#e3e7f0", "#f3f5fa", "#ffffff");
  const dialW = R("#948f8f", "#bdb7b3", "#dcd6d0", "#ede9e1", "#f9f7f2", "#fffdf9");
  const needleR = R("#6e1824", "#b52a33", "#e64940", "#ff8270");
  const strap = R("#261516", "#42241f", "#63382b", "#87503a", "#ad6e4f", "#cf916c");
  const redBtn = R("#6b1b24", "#b02c32", "#e35045", "#ff8875");
  const grnBtn = R("#1a4734", "#29734f", "#3ea86c", "#74d996");
  const outDark = hex("#12101a");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(buf, outC = outDark) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { buf[i] = tmpBuf[i]; continue; }
        if (!buf[i] && (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N])) buf[i] = outC;
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Braided dark-leather wrist lanyard curving gracefully on lower-right side
  for (let s = 0; s <= 90; s++) {
    const u = s / 90;
    const ang = -0.3 + u * Math.PI * 1.15;
    const px = 112 + Math.sin(ang) * 24 - u * 4;
    const py = 122 + Math.cos(ang) * 21 - u * 18;
    for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
      const d = Math.hypot(ox, oy);
      if (d <= 2.9) {
        const braid = Math.sin(u * 26 + ox * 0.5) * 0.14;
        setTmp(Math.round(px + ox), Math.round(py + oy), pick(strap, clamp(0.54 - (ox + oy) * 0.08 + braid, 0.08, 0.94), Math.round(px + ox), Math.round(py + oy), 0.28));
      }
    }
  }
  commit(baseBuf);

  // 2. Side red shutter button & chrome collar bezel beneath white hemisphere
  for (let y = 74; y <= 88; y++) for (let x = 40; x <= 48; x++) {
    setTmp(x, y, pick(redBtn, clamp(0.68 - (y - 74) * 0.04, 0.12, 0.96), x, y, 0.26));
  }
  commit(baseBuf);

  // White opalescent Lumisphere hemisphere diffuser dome! (cx=82, cy=40, r=21)
  for (let y = 17; y <= 49; y++) {
    for (let x = 60; x <= 104; x++) {
      const u = (x - 82) / 21.5, v = (y - 42) / 23.5;
      if (y > 46) continue;
      const rr = u * u + v * v;
      if (rr > 1.0) continue;
      const z = Math.sqrt(Math.max(0, 1 - rr));
      let l = 0.24 + 0.72 * clamp(-0.42 * u - 0.55 * v + 0.74 * z, 0, 1);
      // Soft matte frosted dome sheen
      const sp = Math.hypot(u + 0.34, v + 0.38);
      if (sp < 0.28) l += 0.22 * (1 - sp / 0.28);
      setTmp(x, y, pick(dome, clamp(l, 0.08, 0.99), x, y, 0.38));
    }
  }
  commit(baseBuf, hex("#3c4459"));

  // Chrome collar ring cradling diffuser dome
  for (let y = 43; y <= 55; y++) {
    for (let x = 57; x <= 107; x++) {
      const u = (x - 82) / 25;
      const ridge = (y === 47 || y === 51) ? 0.18 : 0;
      const l = 0.22 + 0.64 * Math.sqrt(Math.max(0, 1 - u * u)) - 0.22 * u + ridge;
      setTmp(x, y, pick(chrome, clamp(l, 0.06, 0.98), x, y, 0.30));
    }
  }
  commit(baseBuf);

  // 3. Rounded rectangular matte black leatherette body casing (x=47..117, y=52..145)
  for (let y = 52; y <= 145; y++) {
    for (let x = 47; x <= 117; x++) {
      let ok = true;
      const r = 10;
      if (x < 47 + r && y < 52 + r) ok = Math.hypot(x - 57, y - 62) <= r;
      else if (x > 117 - r && y < 52 + r) ok = Math.hypot(x - 107, y - 62) <= r;
      else if (x < 47 + r && y > 145 - r) ok = Math.hypot(x - 57, y - 135) <= r;
      else if (x > 117 - r && y > 145 - r) ok = Math.hypot(x - 107, y - 135) <= r;
      if (!ok) continue;

      const u = (x - 82) / 35;
      // Fine pebbled leatherette stipple texture across casing!
      const peb = (hash2(x, y) - 0.5) * 0.16;
      const bevel = (x < 53 || y < 57) ? 0.22 : (x > 111 || y > 139) ? -0.18 : 0;
      let l = 0.42 - 0.16 * u - (y - 52) * 0.002 + bevel + peb;
      setTmp(x, y, pick(body, clamp(l, 0.04, 0.95), x, y, 0.36));
    }
  }
  commit(baseBuf);

  // Small green power/lock LED dot near top-right corner
  for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
    if (ox * ox + oy * oy <= 4) baseBuf[(59 + oy) * N + (101 + ox)] = pick(grnBtn, 0.85 - ox * 0.15 - oy * 0.15, 101 + ox, 59 + oy, 0.2);
  }

  // 4. Lower circular knurled brushed-aluminum exposure dial! (cx=82, cy=114, r=21)
  const dcx = 82, dcy = 114;
  for (let y = dcy - 22; y <= dcy + 22; y++) {
    for (let x = dcx - 22; x <= dcx + 22; x++) {
      const dx = x - dcx, dy = y - dcy;
      const r = Math.hypot(dx, dy);
      if (r > 21.5) continue;
      const ang = Math.atan2(dy, dx);
      if (r > 17.5) {
        // Knurled metal grip teeth around outer edge
        const knurl = Math.sin(ang * 28) * 0.24;
        setTmp(x, y, pick(chrome, clamp(0.46 - dx * 0.015 - dy * 0.015 + knurl, 0.08, 0.96), x, y, 0.3));
      } else if (r > 13.5) {
        // Crisp dark f-stop engraved ring
        const tick = Math.abs(Math.sin(ang * 12)) > 0.86;
        setTmp(x, y, tick ? dialW[4] : body[1]);
      } else if (r > 5.5) {
        // Brushed conical radial sheen inner dial
        const radBr = Math.sin(ang * 2.0 + 0.8) * 0.22;
        setTmp(x, y, pick(chrome, clamp(0.56 + radBr - r * 0.015, 0.14, 0.98), x, y, 0.3));
      } else {
        setTmp(x, y, pick(body, clamp(0.32 - dx * 0.04 - dy * 0.04, 0.06, 0.8), x, y, 0.2));
      }
    }
  }
  commit(baseBuf);

  // Small crisp recessed ivory meter dial backing & arc ticks
  const mx0 = 59, mx1 = 105, my0 = 63, my1 = 87;
  for (let y = my0; y <= my1; y++) {
    for (let x = mx0; x <= mx1; x++) {
      if (x === mx0 || x === mx1 || y === my0 || y === my1) {
        baseBuf[y * N + x] = chrome[x === mx0 || y === my0 ? 4 : 1];
      } else {
        const l = 0.84 - (y - my0) * 0.012 - Math.abs(x - 82) * 0.004;
        baseBuf[y * N + x] = pick(dialW, clamp(l, 0.3, 0.99), x, y, 0.26);
      }
    }
  }
  // Curved scale arc & tick marks inside meter dial frame
  const pvX = 82, pvY = 85;
  for (let i = -8; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * 0.82;
    const isMaj = i % 4 === 0;
    const r0 = isMaj ? 13 : 15;
    for (let r = r0; r <= 18; r += 0.5) {
      const px = Math.round(pvX + Math.cos(a) * r), py = Math.round(pvY + Math.sin(a) * r);
      if (px > mx0 && px < mx1 && py > my0 && py < my1) {
        baseBuf[py * N + px] = i >= 5 ? needleR[1] : body[1];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    frameBuf.set(baseBuf);

    // Smooth analog light meter needle sweeping naturally & briefly locking on center sweet-spot!
    const sweep = Math.sin(phase * Math.PI * 2) * 0.64 + Math.sin(phase * Math.PI * 4) * 0.14;
    const ang = -Math.PI / 2 + sweep;
    for (let r = 1; r <= 19; r += 0.5) {
      const px = Math.round(pvX + Math.cos(ang) * r);
      const py = Math.round(pvY + Math.sin(ang) * r);
      if (px > mx0 && px < mx1 && py > my0 && py < my1) {
        frameBuf[py * N + px] = needleR[r > 13 ? 2 : 1];
        if (px + 1 < mx1 && bayer(px, py) < 0.35) frameBuf[py * N + px + 1] = needleR[0];
      }
    }
    // Pivot needle cap
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
      if (Math.hypot(ox, oy) <= 2 && pvY + oy < my1) frameBuf[(pvY + oy) * N + (pvX + ox)] = body[1];
    }

    // Diagonal glass pane glare sweeping lightly across dial
    const glShift = Math.sin(phase * Math.PI * 2) * 6;
    for (let y = my0 + 1; y < my1; y++) {
      const gx = Math.round(68 + glShift + (y - my0) * 0.55);
      if (gx > mx0 + 1 && gx < mx1 - 1 && bayer(gx, y) < 0.55) {
        frameBuf[y * N + gx] = dome[5];
      }
    }

    // Tiny white glint sparkling subtly on upper-left opalescent white Lumisphere dome
    const spPulse = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2 * 2);
    if (spPulse > 0.55) {
      const r = spPulse > 0.85 ? 3 : 2;
      for (let i = -r; i <= r; i++) {
        frameBuf[28 * N + 73 + i] = dome[5];
        frameBuf[(28 + i) * N + 73] = dome[5];
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return analog_light_meter_hi;
}
]);
