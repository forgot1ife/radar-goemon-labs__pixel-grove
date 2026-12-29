window.pixelBatch("7391-mono",[
function(){
const boss_phase_skull_crown_mono = (() => {
  // 第二形態の燃える王冠ドクロUI　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((x - ax) * dx + (y - ay) * dy) / len2, 0, 1) : 0;
    return Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
  }
  function inPoly(x, y, pts) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }
  function polyDist(x, y, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(x, y, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(x, y, pts) ? d : -d;
  }
  function sdCap(x, y, ax, ay, bx, by, rA, rB) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((x - ax) * dx + (y - ay) * dy) / len2, 0, 1) : 0;
    const cx = ax + dx * t, cy = ay + dy * t;
    return Math.hypot(x - cx, y - cy) - (rA + (rB - rA) * t);
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  const skullBuf = new Uint8Array(S * S);

  for (let y = 20; y < 140; y++) {
    for (let x = 30; x < 126; x++) {
      const cranium = Math.hypot(x - 78, (y - 78) * 1.06) - 31;
      const cheekL = Math.hypot((x - 54) * 1.05, (y - 96) * 1.25) - 14;
      const cheekR = Math.hypot((x - 102) * 1.05, (y - 96) * 1.25) - 14;
      const jaw = sdCap(x, y, 64, 108, 92, 108, 16, 16);
      let d = smin(cranium, cheekL, 4.5);
      d = smin(d, cheekR, 4.5);
      d = smin(d, jaw, 5.0);
      if (d > 0.5) continue;
      if (d > -2.8) { skullBuf[y * S + x] = 2; continue; }

      const eyeL = Math.hypot(x - 63, (y - 84) * 0.92) - 10.5;
      const eyeR = Math.hypot(x - 93, (y - 84) * 0.92) - 10.5;
      if (eyeL < 0 || eyeR < 0) { skullBuf[y * S + x] = 2; continue; }

      const nose = Math.hypot((x - 78) * 1.3, (y - 98) * 0.92) - 5.5;
      if (nose < 0 && y > 92) { skullBuf[y * S + x] = 2; continue; }

      if (y > 109 && y < 123 && x > 62 && x < 94) {
        if (Math.abs(((x - 62) % 8) - 4) < 0.9 || Math.abs(y - 116) < 0.8) {
          skullBuf[y * S + x] = 2; continue;
        }
      }
      if (y > 109 && y < 124 && (Math.abs(x - 61) < 2 || Math.abs(x - 95) < 2)) {
        skullBuf[y * S + x] = 2; continue;
      }
      let dens = 0.0;
      if (y > 102 && (x < 62 || x > 94)) dens = 4.5;
      if (y > 117) dens = 5.5;
      if (eyeL < 3.2 || eyeR < 3.2) dens = 3.0;
      if (y < 60) dens = 1.2;
      skullBuf[y * S + x] = BAYER[y & 3][x & 3] < dens ? 2 : 1;
    }
  }

  const crownPts = [
    [48, 61], [42, 30], [60, 44], [78, 22], [96, 44], [114, 30], [108, 61]
  ];
  for (let y = 16; y < 66; y++) {
    for (let x = 38; x < 118; x++) {
      const d = polyDist(x, y, crownPts);
      if (d < -0.1) continue;
      if (d < 2.6) skullBuf[y * S + x] = 2;
      else if (y > 51) {
        const gemD = Math.min(Math.hypot(x - 60, y - 56), Math.hypot(x - 78, y - 56), Math.hypot(x - 96, y - 56));
        if (gemD < 3.2) skullBuf[y * S + x] = 1;
        else if (gemD < 4.8) skullBuf[y * S + x] = 2;
        else skullBuf[y * S + x] = BAYER[y & 3][x & 3] < 8.5 ? 2 : 1;
      } else {
        const hatch = ((x + y) % 4 === 0) && x > 74;
        const lit = (x < 68 || (Math.abs(x - 78) < 4 && y > 26)) ? 2.5 : 8.5;
        skullBuf[y * S + x] = (hatch || BAYER[y & 3][x & 3] < lit) ? 2 : 1;
      }
    }
  }
  for (const [fx, fy] of [[42, 28], [78, 20], [114, 28]]) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const r = Math.hypot(dx, dy);
        if (r <= 4.6) skullBuf[(fy + dy) * S + (fx + dx)] = r > 2.6 ? 2 : (dx < 0 && dy < 0 ? 1 : 2);
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  const auraMask = new Uint8Array(S * S);
  const tongues = [
    [34, 120, 27, 56, 17, 0.0],
    [45, 125, 35, 42, 18, 1.3],
    [122, 120, 129, 56, 17, 2.4],
    [111, 125, 121, 42, 18, 3.8],
    [59, 126, 48, 30, 16, 0.7],
    [97, 126, 108, 30, 16, 4.9],
    [78, 131, 78, 24, 22, 1.9]
  ];

  function drawAura(phase) {
    auraMask.fill(0);
    for (let y = 84; y <= 136; y++) {
      const dy = (y - 108) / 28;
      if (dy * dy >= 1) continue;
      const hw = Math.round(Math.sqrt(1 - dy * dy) * 48);
      const row = y * S;
      for (let x = 78 - hw; x <= 78 + hw; x++) {
        auraMask[row + x] = (Math.abs(x - 78) > hw - 5 || y > 131) ? 2 : 1;
      }
    }
    for (let i = 0; i < tongues.length; i++) {
      const [bx, by, tx, ty, br, ph] = tongues[i];
      const tipY = Math.round(ty + Math.cos(phase * 3 + ph) * 4.5);
      const tipX = tx + Math.sin(phase * 2 + ph) * 5.0;
      const spanY = by - tipY;
      if (spanY <= 0) continue;
      for (let y = Math.max(16, tipY); y <= Math.min(138, by); y++) {
        const u = (y - tipY) / spanY;
        const sway = Math.sin(phase * 2 + ph + y * 0.085) * 4.6 * (1 - u * 0.5);
        const cx = tipX + (bx - tipX) * u + sway;
        const hw = Math.round(2.5 + Math.pow(u, 0.72) * br);
        const x0 = Math.max(14, (cx - hw) | 0);
        const x1 = Math.min(141, (cx + hw) | 0);
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const edge = (x < x0 + 4 || x > x1 - 4 || y < tipY + 5);
          if (edge) {
            if (auraMask[row + x] === 0) auraMask[row + x] = 2;
          } else {
            auraMask[row + x] = 1;
          }
        }
      }
    }
    for (let y = 16; y < 140; y++) {
      const row = y * S;
      for (let x = 14; x < 142; x++) {
        const m = auraMask[row + x];
        if (!m) continue;
        const border = (
          !auraMask[row + x - 1] || !auraMask[row + x + 1] ||
          !auraMask[row + x - S] || !auraMask[row + x + S] ||
          !auraMask[row + x - 2] || !auraMask[row + x + 2] ||
          !auraMask[row + x - S * 2] || !auraMask[row + x + S * 2]
        );
        if (border) px[row + x] = INK;
        else if (m === 2) px[row + x] = BAYER[y & 3][x & 3] < 8.5 ? INK : PAPER;
        else px[row + x] = PAPER;
      }
    }
  }

  function drawEyeSpark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
    plot(cx - 1, cy - 1, PAPER);
    plot(cx + 1, cy + 1, PAPER);
  }

  const TOTAL = 48;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const phase = t * Math.PI * 2;
    px.fill(0);

    drawAura(phase);

    const sx = (f % 6 === 0) ? 1 : ((f % 6 === 3) ? -1 : 0);
    const sy = Math.round(Math.sin(phase * 2) * 1.2);
    for (let y = 18; y < 138; y++) {
      const dy = y - sy;
      const row = y * S;
      const srow = dy * S;
      for (let x = 30; x < 126; x++) {
        const v = skullBuf[srow + (x - sx)];
        if (v !== 0) px[row + x] = v === 2 ? INK : PAPER;
      }
    }

    const pulse = Math.pow(Math.max(0, Math.sin(phase * 2)), 2);
    const er = Math.round(2 + pulse * 6.5);
    drawEyeSpark(63 + sx, 84 + sy, er);
    drawEyeSpark(93 + sx, 84 + sy, er);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return boss_phase_skull_crown_mono;
},
function(){
const dual_battery_charger_bay_mono = (() => {
  // 充電池が二本並ぶ急速充電器　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const base = new Uint8Array(S * S); // 0 empty, 1 paper, 2 ink

  function roundedRect(x0, y0, x1, y1, r, outlineW, shadeFn) {
    const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r, hh = (y1 - y0) * 0.5 - r;
    for (let y = Math.floor(y0) - 2; y <= Math.ceil(y1) + 2; y++) {
      for (let x = Math.floor(x0) - 2; x <= Math.ceil(x1) + 2; x++) {
        if (x < 0 || x >= S || y < 0 || y >= S) continue;
        const qx = Math.abs(x - mx) - hw, qy = Math.abs(y - my) - hh;
        const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
        if (d > 0.4) continue;
        if (d > -outlineW) base[y * S + x] = 2;
        else base[y * S + x] = shadeFn(x, y, x - x0, y - y0, x1 - x0, y1 - y0);
      }
    }
  }

  // Outer sleek rounded white charger cradle body (y: 16..140 -> 79.5% height!)
  roundedRect(28, 16, 128, 140, 14, 2.8, (x, y, lx, ly, w, h) => {
    // Crisp bright sunlit plastic shell with gentle side curvature shading
    if (lx < 7) return 1;
    if (lx > w - 8) return BAYER[y & 3][x & 3] < 7.0 ? 2 : 1;
    if (ly < 6) return 1;
    if (ly > h - 8) return BAYER[y & 3][x & 3] < 6.2 ? 2 : 1;
    return BAYER[y & 3][x & 3] < 1.8 ? 2 : 1;
  });

  // Top dark recessed status bezel housing LED charge bar & bolt icon
  roundedRect(36, 25, 120, 49, 6, 2.4, (x, y, lx, ly) => {
    const hatch = ((x + y) % 5 === 0);
    return (hatch || BAYER[y & 3][x & 3] < 12.2) ? 2 : 1;
  });

  // Crisp lightning bolt symbol etched in center of dark status panel
  const boltPts = [[78, 28], [72, 36], [77, 36], [74, 44], [83, 34], [78, 34]];
  for (let y = 26; y <= 46; y++) {
    for (let x = 70; x <= 86; x++) {
      // Point-in-polygon inline
      let c = false;
      for (let i = 0, j = boltPts.length - 1; i < boltPts.length; j = i++) {
        const xi = boltPts[i][0], yi = boltPts[i][1];
        const xj = boltPts[j][0], yj = boltPts[j][1];
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
      }
      if (c) base[y * S + x] = 1;
    }
  }

  // Deep dark recessed dual battery bay wells
  roundedRect(38, 56, 73, 128, 4, 2.2, (x, y) => {
    return BAYER[y & 3][x & 3] < 13.8 ? 2 : 1;
  });
  roundedRect(83, 56, 118, 128, 4, 2.2, (x, y) => {
    return BAYER[y & 3][x & 3] < 13.8 ? 2 : 1;
  });

  // Spring metal negative contact clips at bottom of bays
  for (const cx of [55.5, 100.5]) {
    roundedRect(cx - 8, 121, cx + 8, 126, 1, 1.8, (x, y) => 1);
  }

  // Draw two distinct rechargeable AA batteries side-by-side!
  // Left ("green"): deeper engraved hatched lower body + crisp white shine ribbon
  // Right ("yellow"): brighter airy Bayer + subtle diagonal stripe label contrast
  function drawBattery(x0, x1, darkTone) {
    // Positive terminal nub at top
    const mx = (x0 + x1) * 0.5;
    roundedRect(mx - 6, 58, mx + 6, 65, 2, 2.0, (x, y, lx) => lx < 4 ? 1 : 2);

    // Main cylindrical AA casing
    roundedRect(x0, 63, x1, 122, 3, 2.5, (x, y, lx, ly, w, h) => {
      // Crisp metallic top collar ring
      if (ly < 10) {
        if (lx > 4 && lx < 10) return 1;
        return BAYER[y & 3][x & 3] < 5.0 ? 2 : 1;
      }
      // Crisp bottom metallic rim ring
      if (ly > h - 8) {
        if (lx > 4 && lx < 10) return 1;
        return BAYER[y & 3][x & 3] < 7.5 ? 2 : 1;
      }
      // Bright glossy vertical specular highlight bar along cylinder!
      if (lx >= 5 && lx <= 10) return 1;
      // Dividing waist accent stripe
      if (ly > 34 && ly < 39) return darkTone ? 1 : 2;
      // Distinct tonal value: left green (dark engraved) vs right yellow (bright halftone)
      if (darkTone) {
        const cyl = Math.abs(lx - w * 0.4) / (w * 0.6);
        const hatch = ((x + y) % 4 === 0) && lx > 14;
        const dens = 9.0 + cyl * 4.5 + (hatch ? 3.5 : 0);
        return BAYER[y & 3][x & 3] < dens ? 2 : 1;
      } else {
        const cyl = Math.abs(lx - w * 0.4) / (w * 0.6);
        const dens = 2.6 + cyl * 4.2;
        return BAYER[y & 3][x & 3] < dens ? 2 : 1;
      }
    });

    // Crisp "+" polarity mark etched near top label
    const py = 78;
    const pCol = darkTone ? 1 : 2;
    for (let k = -3; k <= 3; k++) {
      base[py * S + Math.round(mx + k)] = pCol;
      base[(py + k) * S + Math.round(mx)] = pCol;
    }
    // Crisp "-" mark near bottom label
    for (let k = -3; k <= 3; k++) {
      base[109 * S + Math.round(mx + k)] = pCol;
    }
  }

  drawBattery(42, 69, true);   // Left green AA
  drawBattery(87, 114, false); // Right yellow AA

  // Decorative recessed ventilation slots on bottom bezel
  for (let i = 0; i < 5; i++) {
    const vx = 52 + i * 12;
    for (let x = vx; x < vx + 6; x++) {
      base[134 * S + x] = 2;
      base[135 * S + x] = 2;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  // Draw animated LED charge progress bar segments on upper panel!
  function drawLedStack(x0, yBot, countLit, pulseFull) {
    for (let i = 0; i < 4; i++) {
      const sy1 = yBot - i * 5;
      const sy0 = sy1 - 3;
      const isLit = i < countLit;
      for (let y = sy0; y <= sy1; y++) {
        for (let x = x0; x <= x0 + 18; x++) {
          if (isLit) {
            if (pulseFull && ((x + y) & 1) === 0 && i === 3) plot(x, y, INK);
            else plot(x, y, PAPER);
          } else {
            plot(x, y, (x === x0 || x === x0 + 18 || y === sy0 || y === sy1) ? INK : (BAYER[y & 3][x & 3] < 13 ? INK : PAPER));
          }
        }
      }
    }
  }

  const TOTAL = 48;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    // Sequential LED charge climb from 1 bar -> 4 bars (full charge!) + cheerful blink hold
    const stepL = Math.min(4, Math.floor((f % 36) / 7) + 1);
    const stepR = Math.min(4, Math.floor(((f + 4) % 36) / 7) + 1);
    const fullBlink = f >= 32 && (f % 4 < 2);

    drawLedStack(45, 44, f >= 32 ? 4 : stepL, fullBlink);
    drawLedStack(93, 44, f >= 32 ? 4 : stepR, fullBlink);

    // Subtle sparkle glint popping near top terminals at full charge
    if (f >= 32 && f < 44) {
      const r = Math.round(Math.sin(((f - 32) / 12) * Math.PI) * 6);
      if (r >= 2) {
        for (let k = -r; k <= r; k++) {
          plot(78 + k, 36, PAPER);
          plot(78, 36 + k, PAPER);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dual_battery_charger_bay_mono;
},
function(){
const porcelain_spoon_rest_mono = (() => {
  // 青い花柄の陶器お玉置き　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sdCap(x, y, ax, ay, bx, by, rA, rB) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((x - ax) * dx + (y - ay) * dy) / len2, 0, 1) : 0;
    return Math.hypot(x - (ax + dx * t), y - (ay + dy * t)) - (rA + (rB - rA) * t);
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  // Porcelain spoon rest oriented diagonally: rounded bowl lower-left (52, 100), slender handle upper-right (126, 30)
  const base = new Uint8Array(S * S);      // 0 empty, 1 paper, 2 ink
  const glossMask = new Uint8Array(S * S); // 1 inside glazed white porcelain face for sliding highlight

  // Subtle decorative engraved blue-style small flowers (5-petal daisy dots & tiny leaves!)
  function stampFlower(cx, cy, r) {
    for (let i = 0; i < 5; i++) {
      const a = i * (Math.PI * 2 / 5) - 0.3;
      const fx = cx + Math.cos(a) * r;
      const fy = cy + Math.sin(a) * r;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 3.6) {
            const xi = Math.round(fx + dx), yi = Math.round(fy + dy);
            if (xi >= 0 && xi < S && yi >= 0 && yi < S && base[yi * S + xi] === 1) {
              base[yi * S + xi] = 2;
            }
          }
        }
      }
    }
    // Tiny bright center dot surrounded by dark ring
    const cxI = Math.round(cx), cyI = Math.round(cy);
    base[cyI * S + cxI] = 1;
  }

  function stampLeaf(cx, cy, ang, len) {
    for (let t = -len; t <= len; t += 0.8) {
      const w = (1 - Math.abs(t) / len) * 2.2;
      for (let n = -w; n <= w; n += 0.8) {
        const xi = Math.round(cx + Math.cos(ang) * t - Math.sin(ang) * n);
        const yi = Math.round(cy + Math.sin(ang) * t + Math.cos(ang) * n);
        if (xi >= 0 && xi < S && yi >= 0 && yi < S && base[yi * S + xi] === 1) {
          if (BAYER[yi & 3][xi & 3] < 11) base[yi * S + xi] = 2;
        }
      }
    }
  }

  for (let y = 14; y < 146; y++) {
    for (let x = 14; x < 146; x++) {
      // Lower curved rim shadow base (shifted down-right slightly to show ceramic thickness!)
      const bowlBot = Math.hypot((x - 51) * 0.94, (y - 107) * 1.04) - 33.5;
      const stemBot = sdCap(x, y, 68, 90, 129, 30, 14.5, 12.0);
      const dRim = smin(bowlBot, stemBot, 16);

      // Upper main glossy bowl & handle surface
      const bowlTop = Math.hypot((x - 50) * 0.94, (y - 102) * 1.04) - 33.5;
      const stemTop = sdCap(x, y, 67, 85, 129, 25, 14.5, 12.0);
      const dTop = smin(bowlTop, stemTop, 16);

      // Hanging hole punched near upper handle tip
      const dHole = Math.hypot(x - 127, y - 27) - 4.2;
      if (dHole < 0) continue;

      const idx = y * S + x;
      if (dTop <= 0) {
        if (dTop > -2.6 || dHole < 2.1) {
          base[idx] = 2;
        } else {
          glossMask[idx] = 1;
          // Crisp porcelain shading: pure PAPER bright with delicate Bayer dish concavity inside bowl!
          let dens = 0.0;
          const bowlConcave = Math.hypot((x - 49) * 0.95, (y - 96) * 1.05);
          if (bowlTop < -5 && bowlConcave > 14) {
            // Soft curved glaze shadow lining the concave rim
            const shadowSide = (x - 53) * -0.45 + (y - 99) * -0.55;
            if (shadowSide > 0) dens = 2.4 + (bowlConcave - 14) * 0.14;
          }
          // Subtle inner lip rim highlight separating bowl depression from thick ceramic lip
          if (dTop > -7.5 && dTop < -5.2) dens = 2.0;
          // Delicate dashed border ring tracing edge of spoon rest like classic Sometsuke ware
          if (dTop > -6.0 && dTop < -3.6 && (((x + y) & 3) === 0)) dens = 9.0;
          base[idx] = BAYER[y & 3][x & 3] < dens ? 2 : 1;
        }
      } else if (dRim <= 0) {
        // Thick grounded ceramic underside edge (rich crosshatched shadow band!)
        if (dRim > -2.2) base[idx] = 2;
        else {
          const hatch = ((x + y) % 4 === 0);
          base[idx] = (hatch || BAYER[y & 3][x & 3] < 9.5) ? 2 : 1;
        }
      }
    }
  }

  // Paint delicate cobalt-ink small flower clusters inside bowl & along handle!
  stampLeaf(43, 102, -0.8, 7);
  stampLeaf(58, 108, 0.7, 7);
  stampLeaf(62, 92, -0.2, 6);
  stampFlower(48, 98, 5.2);
  stampFlower(62, 100, 3.6);
  stampFlower(39, 109, 3.0);

  // Tiny decorative stem floral vine running up the handle
  stampLeaf(92, 61, -0.7, 6);
  stampLeaf(103, 50, 0.4, 5.5);
  stampFlower(98, 55, 3.6);
  stampFlower(111, 43, 2.8);

  // Small blue polka-dot buds along rim curve
  for (const [bx, by] of [[54, 114], [40, 88], [72, 81], [86, 68], [104, 42]]) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1 && base[(by + dy) * S + (bx + dx)] === 1) {
          base[(by + dy) * S + (bx + dx)] = 2;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  const TOTAL = 48;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    // Smooth glossy porcelain highlight ribbon glides gracefully from handle tip into the bowl!
    const bandCenter = 200 - t * 185;

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = base[i];
        if (v === 0) {
          px[i] = 0;
          continue;
        }
        if (glossMask[i]) {
          // Crisp shiny white glaze ribbon sweeping diagonally across curved ceramics!
          const diag = (x * 0.72 - y * 0.72) + 88;
          const dist = Math.abs(diag - bandCenter);
          if (dist < 6.5) {
            px[i] = PAPER;
            continue;
          }
          if (dist < 10.5 && v === 2 && ((x + y) & 1) === 0) {
            px[i] = PAPER;
            continue;
          }
        }
        px[i] = v === 2 ? INK : PAPER;
      }
    }

    // Tiny gleaming porcelain glint star peaking at bowl curve & handle edge
    const sp1 = Math.sin(t * Math.PI * 2);
    if (sp1 > 0.45) {
      const r = Math.round((sp1 - 0.45) * 11);
      if (r >= 2) {
        const cx = 42, cy = 90;
        for (let i = -r; i <= r; i++) {
          plot(cx + i, cy, INK);
          plot(cx, cy + i, INK);
        }
        for (let i = -r + 1; i <= r - 1; i++) {
          plot(cx + i, cy, PAPER);
          plot(cx, cy + i, PAPER);
        }
      }
    }
    const sp2 = Math.sin(t * Math.PI * 2 + Math.PI);
    if (sp2 > 0.5) {
      const r = Math.round((sp2 - 0.5) * 10);
      if (r >= 2) {
        const cx = 109, cy = 36;
        for (let i = -r; i <= r; i++) {
          plot(cx + i, cy, INK);
          plot(cx, cy + i, INK);
        }
        for (let i = -r + 1; i <= r - 1; i++) {
          plot(cx + i, cy, PAPER);
          plot(cx, cy + i, PAPER);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_spoon_rest_mono;
},
function(){
const suburban_mail_news_post_mono = (() => {
  // 門柱に並ぶ赤い新聞と郵便受け　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((x - ax) * dx + (y - ay) * dy) / len2, 0, 1) : 0;
    return Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
  }
  function inPoly(x, y, pts) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }
  function polyDist(x, y, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(x, y, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(x, y, pts) ? d : -d;
  }

  const base = new Uint8Array(S * S);

  function roundedRect(x0, y0, x1, y1, r, outlineW, shadeFn) {
    const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r, hh = (y1 - y0) * 0.5 - r;
    for (let y = Math.floor(y0) - 2; y <= Math.ceil(y1) + 2; y++) {
      for (let x = Math.floor(x0) - 2; x <= Math.ceil(x1) + 2; x++) {
        if (x < 0 || x >= S || y < 0 || y >= S) continue;
        const qx = Math.abs(x - mx) - hw, qy = Math.abs(y - my) - hh;
        const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
        if (d > 0.4) continue;
        if (d > -outlineW) base[y * S + x] = 2;
        else base[y * S + x] = shadeFn(x, y, x - x0, y - y0, x1 - x0, y1 - y0);
      }
    }
  }

  // 1. Stepped concrete ground base collar (x: 56..100, y: 126..138 -> bottom anchor!)
  roundedRect(54, 129, 102, 138, 3, 2.6, (x, y, lx, ly) => {
    if (ly < 3) return 1;
    return ((x + y) % 4 === 0 || BAYER[y & 3][x & 3] < 8.5) ? 2 : 1;
  });
  roundedRect(62, 121, 94, 130, 2, 2.4, (x, y, lx, ly, w) => {
    if (lx < 6) return 1;
    return BAYER[y & 3][x & 3] < (3.0 + (lx / w) * 6.0) ? 2 : 1;
  });

  // 2. Slender bright white painted wooden support post (wider & crisp bright front face!)
  roundedRect(68, 56, 88, 122, 1, 2.2, (x, y, lx, ly, w) => {
    if (lx < 11) return 1; // crisp wide sunlit white painted wood!
    if (lx > w - 4.5) return BAYER[y & 3][x & 3] < 7.5 ? 2 : 1;
    return BAYER[y & 3][x & 3] < 2.2 ? 2 : 1;
  });

  // 3. Lower cylindrical red newspaper tube tucked neatly under mailbox! (x: 42..112, y: 74..98)
  roundedRect(43, 74, 112, 97, 10, 2.5, (x, y, lx, ly, w, h) => {
    if (ly >= 3.5 && ly <= 8.5) return 1;
    const cyl = ly / h;
    const hatch = ((x + y) % 5 === 0) && cyl > 0.6;
    let dens = 5.4 + cyl * 5.2 + (hatch ? 2.5 : 0);
    if (Math.abs(x - 78) < 4) dens = 11.0;
    return BAYER[y & 3][x & 3] < dens ? 2 : 1;
  });

  // Left circular dark open hollow mouth of newspaper tube (ellipse centered at 49, 85.5)
  for (let y = 74; y <= 98; y++) {
    for (let x = 38; x <= 60; x++) {
      const dx = (x - 49) / 8.5;
      const dy = (y - 85.5) / 10.5;
      const d = Math.hypot(dx, dy);
      if (d <= 1.0) {
        base[y * S + x] = d > 0.78 ? 2 : (BAYER[y & 3][x & 3] < 14 ? 2 : 1);
      }
    }
  }

  // 4. Upper classic arched-top suburban red mailbox (x: 42..118, y: 20..68)
  // Side body barrel
  const boxTopY = 21, boxBotY = 64;
  for (let y = boxTopY - 2; y <= boxBotY + 2; y++) {
    for (let x = 40; x <= 116; x++) {
      // Classic rounded tunnel arch silhouette
      let dOut = 99;
      if (y < 41) {
        const archD = Math.hypot((x - 58) / 16, (y - 41) / 19);
        if (x <= 58) dOut = (archD - 1.0) * 17;
        else if (x <= 99) dOut = (boxTopY + 1) - y;
        else {
          const rArch = Math.hypot((x - 99) / 15, (y - 41) / 19);
          dOut = (rArch - 1.0) * 16;
        }
      } else {
        dOut = Math.max(42 - x, x - 114, y - boxBotY);
      }
      if (dOut > 0.4) continue;
      if (dOut > -2.6) {
        base[y * S + x] = 2;
        continue;
      }
      // Front curved hinged door facing left (x < 68)
      if (x < 69) {
        const doorEdge = Math.abs(x - 67) < 2.2;
        if (doorEdge) base[y * S + x] = 2;
        else if (y > 25 && y < 34 && x < 64) base[y * S + x] = 1;
        else {
          const hatch = ((x - y + 200) % 5 === 0) && y > 46;
          base[y * S + x] = (hatch || BAYER[y & 3][x & 3] < 5.8 + (y - 22) * 0.1) ? 2 : 1;
        }
      } else {
        if (y >= 25 && y <= 32) base[y * S + x] = 1;
        else if (y > 46 && y < 53 && x > 76 && x < 100) {
          base[y * S + x] = (y === 47 || y === 52 || x === 77 || x === 99) ? 2 : 1;
        } else {
          const hatch = ((x + y) % 5 === 0) && y > 42;
          const dens = 5.6 + ((y - 22) / 42) * 4.8 + (hatch ? 2.5 : 0);
          base[y * S + x] = BAYER[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  // Front metal door latch knob on left curved lip
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7) base[(39 + dy) * S + (54 + dx)] = (dx < 0 && dy < 0) ? 1 : 2;
    }
  }
  // Support bracket collar beneath mailbox attaching to white post
  roundedRect(62, 62, 94, 70, 2, 2.3, (x, y) => BAYER[y & 3][x & 3] < 10 ? 2 : 1);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  // Draw fluttering rolled white newspaper peeking out of lower tube mouth!
  function drawPaper(flutter) {
    const tipX = 25, tipY = 82 + flutter * 3.5;
    const pts = [
      [48, 79], [tipX + 2, tipY], [tipX - 2, tipY + 12], [49, 92]
    ];
    for (let y = 74; y <= 104; y++) {
      for (let x = 18; x <= 54; x++) {
        const d = polyDist(x, y, pts);
        if (d < -0.1) continue;
        if (d < 2.2) plot(x, y, INK);
        else {
          // Tiny crisp printed news text lines!
          const line = ((y - Math.round(tipY)) % 3 === 0) && x > tipX + 3 && x < 44;
          plot(x, y, line ? INK : PAPER);
        }
      }
    }
    // Folded inner spiral crease on left edge of rolled newspaper
    plot(tipX + 3, tipY + 6, INK);
    plot(tipX + 4, tipY + 5, INK);
  }

  // Draw animated signal flag rotating cleanly around brass pivot on right side of mailbox (104, 48)
  function drawFlag(ang) {
    const px0 = 104, py0 = 49;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    function toW(lx, ly) {
      return [px0 + lx * cosA - ly * sinA, py0 + lx * sinA + ly * cosA];
    }
    const rodPts = [toW(-2, -2), toW(26, -2), toW(26, 2), toW(-2, 2)];
    const tabPts = [toW(19, -2), toW(30, -2), toW(30, -13), toW(19, -13)];
    const minX = 96, maxX = 140, minY = 14, maxY = 84;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dTab = polyDist(x, y, tabPts);
        const dRod = polyDist(x, y, rodPts);
        if (dTab >= 0) {
          plot(x, y, dTab < 2.0 ? INK : (BAYER[y & 3][x & 3] < 8.5 ? INK : PAPER));
        } else if (dRod >= 0) {
          plot(x, y, dRod < 1.3 ? INK : PAPER);
        }
      }
    }
    // Flag pivot bolt
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) plot(px0 + dx, py0 + dy, (dx === -1 && dy === -1) ? PAPER : INK);
      }
    }
  }

  const TOTAL = 48;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const phase = t * Math.PI * 2;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    // Newspaper tip gently flutters in the breeze
    const flutter = Math.sin(phase * 2) * 0.65;
    drawPaper(flutter);

    // Cute signal flag flips crisply upward (0 -> -PI/2), holds proudly, then lowers cleanly
    let lift = 0;
    if (f < 10) lift = f / 10;
    else if (f < 30) lift = 1.0 + Math.sin(((f - 10) / 20) * Math.PI * 2) * 0.05;
    else if (f < 40) lift = 1.0 - (f - 30) / 10;
    const flagAng = 0.25 - lift * 1.65;
    drawFlag(flagAng);

    // Tiny wind gust streaks drifting gently left of fluttering newspaper
    if (flutter > 0.25) {
      for (let k = 0; k < 5; k++) {
        plot(16 + k, 80 + (k > 2 ? 1 : 0), INK);
        if (k < 4) plot(18 + k, 90, INK);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return suburban_mail_news_post_mono;
},
function(){
const electric_churro_iron_mono = (() => {
  // 細長い溝の電気チュロス焼き機　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((x - ax) * dx + (y - ay) * dy) / len2, 0, 1) : 0;
    return Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
  }
  function inPoly(x, y, pts) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }
  function polyDist(x, y, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(x, y, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(x, y, pts) ? d : -d;
  }

  const base = new Uint8Array(S * S);

  function fillRounded(x0, y0, x1, y1, r, outlineW, shadeFn) {
    const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r, hh = (y1 - y0) * 0.5 - r;
    for (let y = Math.floor(y0) - 2; y <= Math.ceil(y1) + 2; y++) {
      for (let x = Math.floor(x0) - 2; x <= Math.ceil(x1) + 2; x++) {
        if (x < 0 || x >= S || y < 0 || y >= S) continue;
        const qx = Math.abs(x - mx) - hw, qy = Math.abs(y - my) - hh;
        const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
        if (d > 0.4) continue;
        if (d > -outlineW) base[y * S + x] = 2;
        else base[y * S + x] = shadeFn(x, y, x - x0, y - y0, x1 - x0, y1 - y0);
      }
    }
  }

  // Top handle latch bracket peeking above opened yellow lid
  fillRounded(60, 17, 96, 28, 4, 2.5, (x, y, lx, ly) => {
    if (ly < 3.5) return 1;
    return BAYER[y & 3][x & 3] < 8.5 ? 2 : 1;
  });

  // Opened upright upper clamshell housing ("yellow" bright engraved body!)
  fillRounded(26, 24, 130, 82, 8, 2.8, (x, y, lx, ly, w, h) => {
    if (ly < 5) return 1; // crisp sunlit bevel
    if (lx < 6) return 1;
    if (lx > w - 6) return BAYER[y & 3][x & 3] < 6.0 ? 2 : 1;
    return BAYER[y & 3][x & 3] < (2.0 + (ly / h) * 2.2) ? 2 : 1;
  });

  // Hinged dark mechanical seam linking upper lid and lower base plate
  fillRounded(30, 79, 126, 87, 3, 2.4, (x, y) => {
    return (Math.abs(x - 78) < 16 || x % 8 < 2) ? 2 : (BAYER[y & 3][x & 3] < 9.5 ? 2 : 1);
  });

  // Lower flared angled base console housing ("yellow" bright engraved body!)
  const basePts = [[24, 83], [132, 83], [138, 126], [128, 136], [28, 136], [18, 126]];
  for (let y = 80; y <= 140; y++) {
    for (let x = 14; x <= 142; x++) {
      const d = polyDist(x, y, basePts);
      if (d < 0) continue;
      if (d < 2.8) base[y * S + x] = 2;
      else if (y > 119) {
        // Lower front beveled console skirt (slightly darker engraved yellow)
        base[y * S + x] = BAYER[y & 3][x & 3] < (4.8 + (y - 119) * 0.3) ? 2 : 1;
      } else {
        base[y * S + x] = BAYER[y & 3][x & 3] < (2.0 + (x > 118 ? 3.5 : 0)) ? 2 : 1;
      }
    }
  }

  // Rubber feet anchors tucked beneath console
  for (const fx of [32, 110]) {
    fillRounded(fx, 133, fx + 14, 139, 2, 2.0, () => 2);
  }

  // Upper dark non-stick cast iron grill plate with 4 crisp vertical zigzag churro grooves!
  fillRounded(35, 34, 121, 78, 4, 2.4, (x, y) => {
    return BAYER[y & 3][x & 3] < 13.5 ? 2 : 1;
  });

  // Lower angled dark cast iron grill plate with matching 4 zigzag churro grooves!
  const platePts = [[34, 88], [122, 88], [128, 118], [28, 118]];
  for (let y = 86; y <= 120; y++) {
    for (let x = 26; x <= 130; x++) {
      const d = polyDist(x, y, platePts);
      if (d < 0) continue;
      base[y * S + x] = d < 2.4 ? 2 : (BAYER[y & 3][x & 3] < 13.6 ? 2 : 1);
    }
  }

  // Carve crisp 4 long zigzag-ribbed churro molds onto BOTH upper & lower iron plates!
  const grooveXs = [48, 68, 88, 108];
  for (let i = 0; i < grooveXs.length; i++) {
    const cxU = grooveXs[i];
    // Upper plate groove
    for (let y = 39; y <= 73; y++) {
      for (let dx = -5; dx <= 5; dx++) {
        const zig = Math.abs((y % 6) - 3) < 1.3;
        if (Math.abs(dx) === 5 || Math.abs(dx) === 4) base[y * S + (cxU + dx)] = 1; // crisp white metal rim!
        else if (zig && Math.abs(dx) < 3) base[y * S + (cxU + dx)] = 1; // serrated star-ridge teeth!
        else base[y * S + (cxU + dx)] = 2; // deep dark interior channel
      }
    }
    // Lower foreshortened plate groove
    for (let y = 92; y <= 114; y++) {
      const p = (y - 92) / 22;
      const spread = (cxU - 78) * (1 + p * 0.14);
      const cxL = Math.round(78 + spread);
      for (let dx = -5; dx <= 5; dx++) {
        const zig = Math.abs((y % 5) - 2.5) < 1.1;
        if (Math.abs(dx) === 5 || Math.abs(dx) === 4) base[y * S + (cxL + dx)] = 1;
        else if (zig && Math.abs(dx) < 3) base[y * S + (cxL + dx)] = 1;
        else base[y * S + (cxL + dx)] = 2;
      }
    }
  }

  // Front handle grip bar centered along lower lip
  fillRounded(66, 123, 90, 131, 3, 2.0, (x, y, lx, ly) => ly < 3 ? 1 : 2);

  // Left power indicator lamp (always lit bright!)
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= 4.3) base[(127 + dy) * S + (46 + dx)] = r > 2.4 ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  // Delicate rising sweet steam ribbons curling gracefully out of the 4 hot grooves!
  function drawSteam(cx, f, lag) {
    const life = ((f + lag) % 24) / 24;
    const baseY = 92 - life * 50;
    for (let s = 0; s < 16; s++) {
      const y = baseY - s * 1.4;
      if (y < 20 || y > 106) continue;
      const sway = Math.sin(s * 0.45 + life * Math.PI * 3 + lag) * 3.0;
      const x = cx + sway;
      // Crisp 1-bit steam curl: bright PAPER core framed neatly by thin dark ink shadow on right
      plot(x, y, PAPER);
      plot(x - 1, y, PAPER);
      plot(x + 1, y, INK);
      if (s > 3 && s < 13) plot(x, y - 1, PAPER);
    }
  }

  const TOTAL = 48;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    // Sweet curling white steam rising staggered from the 4 serrated churro grooves!
    drawSteam(48, f, 0);
    drawSteam(68, f, 10);
    drawSteam(88, f, 18);
    drawSteam(108, f, 6);

    // Right "ready / done" indicator lamp turns ON brightly in second half of cycle!
    const readyOn = (f >= 20 && f < 44);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const r = Math.hypot(dx, dy);
        if (r <= 4.3) {
          if (r > 2.4) plot(110 + dx, 127 + dy, INK);
          else plot(110 + dx, 127 + dy, readyOn ? PAPER : (BAYER[(127 + dy) & 3][(110 + dx) & 3] < 10 ? INK : PAPER));
        }
      }
    }
    // Crisp tiny ready twinkle burst radiating from right indicator lamp when lit!
    if (readyOn && f >= 24 && f < 40) {
      const p = (f - 24) / 16;
      const rr = 6 + Math.round(Math.sin(p * Math.PI) * 3);
      plot(110 + rr, 127, INK);
      plot(110 - rr, 127, INK);
      plot(110, 127 - rr, INK);
      plot(110, 127 + rr, INK);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_churro_iron_mono;
},
function(){
const bamboo_tea_drying_hut_mono = (() => {
  // 青竹で組んだ山の製茶小屋 12fps・48コマ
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

  // 0 transparent, 1 PAPER, 2 INK
  const base = new Uint8Array(size * size);

  function setBase(x, y, v) {
    if (x >= 0 && x < size && y >= 0 && y < size) base[y * size + x] = v;
  }

  function paintBambooPole(ax, ay, bx, by, r, segLen, nodePhase) {
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const minX = Math.max(0, Math.floor(Math.min(ax, bx) - r - 3));
    const maxX = Math.min(size - 1, Math.ceil(Math.max(ax, bx) + r + 3));
    const minY = Math.max(0, Math.floor(Math.min(ay, by) - r - 3));
    const maxY = Math.min(size - 1, Math.ceil(Math.max(ay, by) + r + 3));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const proj = ((x - ax) * dx + (y - ay) * dy) / len;
        if (proj < -1 || proj > len + 1) continue;
        const perp = (x - ax) * nx + (y - ay) * ny;
        const dist = Math.abs(perp);
        const mod = ((proj + nodePhase) % segLen + segLen) % segLen;
        const atNode = Math.min(mod, segLen - mod) < 1.3;
        const effR = r + (atNode ? 0.9 : 0);
        if (dist > effR + 2.0) continue;
        if (dist > effR || proj < 0.8 || proj > len - 0.8) {
          setBase(x, y, 2);
          continue;
        }
        if (atNode) {
          setBase(x, y, perp < -r * 0.25 ? 1 : 2);
          continue;
        }
        // Cylindrical bamboo shading: bright left-top highlight strip, midtone, darker right-bottom side
        const t = (perp + r) / (2 * r);
        let d = 1.2 + t * 8.5;
        if (t > 0.16 && t < 0.36) d = 0.0;
        else if (t > 0.72) d = 10.5;
        if (((x + y) & 3) === 0 && t > 0.45 && t < 0.72) d += 2.2;
        setBase(x, y, bayer[y & 3][x & 3] < d ? 2 : 1);
      }
    }
  }

  function paintLash(cx, cy, r) {
    for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
      for (let x = Math.floor(cx - r - 2); x <= Math.ceil(cx + r + 2); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 1.8) continue;
        if (d > r || Math.abs((x - cx) - (y - cy)) < 1.2 || Math.abs((x - cx) + (y - cy)) < 1.2) {
          setBase(x, y, 2);
        } else {
          setBase(x, y, bayer[y & 3][x & 3] < 6 ? 2 : 1);
        }
      }
    }
  }

  // 1) Dirt/stone plinth base
  const plinthPts = [
    [16, 125], [140, 125], [142, 134], [136, 138], [20, 138], [14, 134]
  ];
  for (let y = 121; y <= 141; y++) {
    for (let x = 12; x <= 144; x++) {
      const d = polyDist(x, y, plinthPts);
      if (d < 0) continue;
      if (d < 2.4) { setBase(x, y, 2); continue; }
      const v = clamp((y - 125) / 13, 0, 1);
      let dens = 2.5 + v * 9.0;
      if (y < 129) dens = 1.5 + (hash2(x >> 1, y >> 1) * 2.5);
      // subtle grass patches along corners
      if ((x < 34 || x > 122) && y < 132) dens = 5.5 + ((x + y) % 3 === 0 ? 4 : -1);
      setBase(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }

  // 2) Small moss/stone mounds on plinth corners
  for (const [cx, cy, rx, ry] of [[24, 124, 9, 5], [132, 124, 9, 5], [34, 126, 6, 3.5], [122, 126, 6, 3.5]]) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const nd = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (nd > 1.25 || y > 130) continue;
        if (nd > 0.92) { setBase(x, y, 2); continue; }
        const lit = (x - cx) / rx * 0.4 + (y - cy) / ry * 0.8;
        setBase(x, y, bayer[y & 3][x & 3] < (4.0 + lit * 6.0) ? 2 : 1);
      }
    }
  }

  // 3) Interior open hut backdrop shadow & back horizontal bamboo rails
  for (let y = 72; y <= 125; y++) {
    for (let x = 35; x <= 121; x++) {
      // Sparse deep back-interior shade below roof eave only along upper recess
      if (y < 86) {
        const shade = 13.5 - (y - 72) * 0.35;
        if (bayer[y & 3][x & 3] < shade) setBase(x, y, 2);
        else setBase(x, y, 1);
      }
    }
  }
  // Back bamboo support rails
  paintBambooPole(36, 94, 120, 94, 2.5, 22, 5);
  paintBambooPole(36, 114, 120, 114, 2.5, 22, 11);
  paintBambooPole(52, 74, 52, 126, 2.2, 18, 2);
  paintBambooPole(104, 74, 104, 126, 2.2, 18, 9);

  // 4) Side bamboo railings / cross-braces
  paintBambooPole(28, 104, 48, 104, 2.6, 14, 0);
  paintBambooPole(108, 104, 128, 104, 2.6, 14, 4);
  paintBambooPole(28, 116, 48, 116, 2.4, 14, 7);
  paintBambooPole(108, 116, 128, 116, 2.4, 14, 3);

  // 5) Stone roasting furnace (hoiro) centered inside hut
  const furnTop = 98, furnBot = 127, furnL = 56, furnR = 100;
  for (let y = furnTop - 2; y <= furnBot + 1; y++) {
    for (let x = furnL - 2; x <= furnR + 2; x++) {
      const rx = (x < furnL + 5) ? furnL + 5 : (x > furnR - 5 ? furnR - 5 : x);
      const ry = (y < furnTop + 5) ? furnTop + 5 : y;
      const inBox = (x >= furnL && x <= furnR && y >= furnTop && y <= furnBot && Math.hypot(x - rx, y - ry) <= 5.2);
      const onBorder = !inBox && (x >= furnL - 2 && x <= furnR + 2 && y >= furnTop - 2 && y <= furnBot && Math.hypot(x - rx, y - ry) <= 7.4);
      if (onBorder) { setBase(x, y, 2); continue; }
      if (!inBox) continue;
      // Masonry courses and top lip highlight
      const relX = (x - furnL) / (furnR - furnL);
      const relY = (y - furnTop) / (furnBot - furnTop);
      if (y <= furnTop + 4) {
        setBase(x, y, bayer[y & 3][x & 3] < (relX > 0.72 ? 5 : 1.5) ? 2 : 1);
        continue;
      }
      if (y === furnTop + 5) { setBase(x, y, 2); continue; }
      const brickRow = Math.floor((y - furnTop) / 6);
      const brickLine = ((y - furnTop) % 6 === 0) || ((x + (brickRow & 1) * 7) % 14 === 0);
      let d = 5.5 + relX * 3.8 + relY * 2.5;
      if (brickLine) d = 14.5;
      setBase(x, y, bayer[y & 3][x & 3] < d ? 2 : 1);
    }
  }
  // Curved arched hearth fire opening frame
  for (let y = 109; y <= 126; y++) {
    for (let x = 66; x <= 90; x++) {
      const dx = (x - 78) / 10.5;
      const dy = (y - 117) / 8.5;
      const inArch = (y >= 117 && Math.abs(x - 78) <= 9.5 && y <= 125) || (y < 117 && dx * dx + dy * dy <= 0.85);
      const inRim = (y >= 117 && Math.abs(x - 78) <= 12 && y <= 126) || (y < 117 && dx * dx + dy * dy <= 1.25);
      if (inRim && !inArch) setBase(x, y, 2);
      else if (inArch) setBase(x, y, 1); // filled dynamically by flickering hearth flame
    }
  }

  // 6) Woven round bamboo roasting tray (above furnace)
  for (let y = 91; y <= 102; y++) {
    for (let x = 49; x <= 107; x++) {
      const e = Math.hypot((x - 78) / 27, (y - 96.5) / 4.2);
      if (e > 1.15) continue;
      if (e > 0.94) { setBase(x, y, 2); continue; }
      const weave = ((x + y * 2) % 4 === 0) || ((x - y * 2 + 100) % 5 === 0);
      setBase(x, y, weave ? 2 : (y > 97 ? (bayer[y & 3][x & 3] < 9 ? 2 : 1) : 1));
    }
  }

  // 7) Mound of fresh green tea leaves on tray
  const leafMounds = [
    [63, 91, 9, 6], [74, 87, 11, 7], [85, 88, 10, 7], [93, 91, 8, 5.5], [79, 92, 13, 5]
  ];
  for (let y = 78; y <= 97; y++) {
    for (let x = 51; x <= 105; x++) {
      let minD = 9;
      let hit = null;
      for (const m of leafMounds) {
        const d = Math.hypot((x - m[0]) / m[2], (y - m[1]) / m[3]);
        if (d < minD) { minD = d; hit = m; }
      }
      if (minD > 1.24 || y > 96) continue;
      if (minD > 0.97) { setBase(x, y, 2); continue; }
      // Stippled tea leaf pile: airy bright tops, shaded bottom folds
      const ny = (y - hit[1]) / hit[3];
      const n = hash2(x >> 1, y >> 1);
      let d = 1.6 + (ny + 0.8) * 3.4 + (x > 84 ? 1.8 : 0);
      if (ny < -0.35 && n > 0.35) d = 0.0;
      else if (n < 0.16 && ny > -0.2) d += 5.0;
      setBase(x, y, bayer[y & 3][x & 3] < d ? 2 : 1);
    }
  }

  // 8) Front main vertical bamboo pillars (in front of rails/edges, below roof eave)
  paintBambooPole(34, 66, 34, 128, 4.4, 19, 4);
  paintBambooPole(122, 66, 122, 128, 4.4, 19, 10);
  // Subtle lower plinth bamboo curb
  paintBambooPole(20, 126, 56, 126, 2.3, 18, 2);
  paintBambooPole(100, 126, 136, 126, 2.3, 18, 8);

  // 9) Bamboo eaves cross-beams peeking out under thatch
  paintBambooPole(24, 71, 132, 71, 3.0, 22, 0);

  // 10) Steep wide thatched gable roof (classic woodcut straw strokes)
  const roofPoly = [
    [42, 32], [114, 32],
    [139, 64], [142, 71], [134, 74],
    [22, 74], [14, 71], [17, 64]
  ];
  for (let y = 29; y <= 77; y++) {
    for (let x = 11; x <= 145; x++) {
      const waveBot = y > 68 ? Math.sin(x * 0.62) * 1.4 : 0;
      const d = polyDist(x, y + waveBot, roofPoly);
      if (d < 0) continue;
      if (d < 2.6) { setBase(x, y, 2); continue; }
      const v = clamp((y - 32) / 42, 0, 1);
      const halfSpan = 36 + v * 28;
      const u = (x - 78) / halfSpan; // -1 left .. +1 right
      // Layered thatch tiers (4 horizontal bands of reed bundles)
      const tier = Math.floor(v * 4.2);
      const tierPos = (v * 4.2) % 1;
      // Diagonal reed engraving radiating from ridge center
      const ray = Math.sin((u * 38) + hash2(Math.round(u * 24), tier) * 2.5);
      const ridgeBright = u < 0.05 ? -2.2 : u * 2.6;
      let dens = 2.6 + v * 3.8 + ridgeBright;
      // Crisp reed groove lines
      if (ray > 0.62) dens += 6.2;
      else if (ray < -0.58 && u < 0.4) dens -= 3.2;
      // Dark overlap shadow below each thatch course
      if (tierPos > 0.88 && v < 0.90) dens += 6.5;
      else if (tierPos < 0.14 && tier > 0) dens -= 2.2;
      // Heavy underside eave shadow rim
      if (y >= 67) dens += (y - 66) * 1.4;
      setBase(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }

  // 11) Iconic green bamboo ridge pole & crossed top ears + X lashings
  paintBambooPole(34, 30, 122, 30, 3.6, 20, 6);
  paintBambooPole(38, 22, 52, 36, 2.7, 12, 3);
  paintBambooPole(118, 22, 104, 36, 2.7, 12, 3);
  paintBambooPole(52, 22, 38, 36, 2.7, 12, 9);
  paintBambooPole(104, 22, 118, 36, 2.7, 12, 9);
  paintLash(45, 29, 3.5);
  paintLash(111, 29, 3.5);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawCircle(cx, cy, r, col) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, col);
      }
    }
  }

  // Soft ink-rimmed steam wisps curling gently upward from tea leaves
  function drawSteam(t) {
    const wisps = [
      { ox: 69, phase: 0, h: 24, amp: 2.8 },
      { ox: 80, phase: 16, h: 28, amp: 3.4 },
      { ox: 91, phase: 32, h: 22, amp: 2.5 }
    ];
    for (const w of wisps) {
      const cyc = ((t + w.phase) % 48) / 48;
      const startY = 85 - cyc * 14;
      const pts = [];
      for (let s = 0; s <= 10; s++) {
        const p = s / 10;
        const py = startY - p * w.h * (0.65 + 0.35 * Math.sin(cyc * Math.PI));
        const px = w.ox + Math.sin(p * 4.4 + cyc * Math.PI * 2) * w.amp;
        const r = 1.0 + Math.sin(p * Math.PI) * 1.25 * (1 - p * 0.35) * Math.sin(cyc * Math.PI);
        if (r > 0.65 && py > 28 && py < 88) pts.push([px, py, r]);
      }
      // Crisp thin ink halo first, pure white center second
      for (const [px, py, r] of pts) drawCircle(px, py, r + 1.0, INK);
      for (const [px, py, r] of pts) drawCircle(px, py, r, PAPER);
    }
  }

  // Hearth flame flicker inside furnace arch
  function drawFlame(t) {
    const sway = Math.sin(t / 48 * Math.PI * 4) * 1.6;
    const h = 7.2 + Math.sin(t / 48 * Math.PI * 6) * 1.4;
    for (let y = 112; y <= 125; y++) {
      for (let x = 68; x <= 88; x++) {
        const dx = (x - 78) / 9.5;
        const dy = (y - 117) / 8.5;
        const inArch = (y >= 117 && Math.abs(x - 78) <= 9.5 && y <= 125) || (y < 117 && dx * dx + dy * dy <= 0.84);
        if (!inArch) continue;
        // Outer dark cavity, glowing layered hearth flame
        const ny = (125 - y) / h;
        const fx = 78 + sway * ny;
        const halfW = 6.2 * Math.pow(Math.max(0, 1 - ny * 0.78), 0.7);
        const dist = Math.abs(x - fx);
        if (ny <= 1.0 && dist < halfW) {
          plot(x, y, PAPER);
        } else if (ny <= 1.28 && dist < halfW + 2.2) {
          plot(x, y, bayer[y & 3][x & 3] < 8 ? PAPER : INK);
        } else {
          plot(x, y, INK);
        }
      }
    }
    // Small glowing ember floor bar
    for (let x = 70; x <= 86; x++) {
      if (x % 3 !== 0) plot(x, 124, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    drawFlame(t);
    drawSteam(t);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bamboo_tea_drying_hut_mono;
},
function(){
const dental_mouth_guard_mono = (() => {
  // 歯を守る透明なマウスピース 12fps・48コマ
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

  // Fast analytical U-shaped molded acrylic mouthguard matching approved 3/4 view!
  // Broad sculpted outer shield + unmistakably open recessed inner tooth channel!
  const base = new Uint8Array(size * size);
  const arcU = new Float32Array(size * size);

  // Outer shield curves across x in [20..136], front dipping down to y=126 at center
  function shieldTopY(u) {
    const s = Math.abs(u);
    return 90 - Math.pow(s, 1.9) * 44 - u * 5.0;
  }
  function shieldBotY(u) {
    const s = Math.abs(u);
    return 126 - Math.pow(s, 1.8) * 52 - u * 3.0;
  }
  // Inner rear tooth-tray wall curves gracefully higher/deeper inside the horseshoe!
  function innerRimY(u) {
    const s = Math.abs(u);
    return 72 - Math.pow(s, 1.9) * 35 - u * 5.0;
  }
  function floorBotY(u) {
    const s = Math.abs(u);
    return 82 - Math.pow(s, 1.9) * 38 - u * 5.0;
  }

  for (let y = 26; y <= 132; y++) {
    for (let x = 16; x <= 140; x++) {
      const idx = y * size + x;
      const u = (x - 76) / 56; // -1..1 across outer arc
      const au = Math.abs(u);
      if (au > 1.04) continue;

      const ySB = shieldBotY(clamp(u, -1, 1));
      const yST = shieldTopY(clamp(u, -1, 1));
      const yIR = innerRimY(clamp(u, -1, 1));
      const yFB = floorBotY(clamp(u, -1, 1));

      // Rounded rear molar wing tips curving smoothly from inner back wall to outer front shield
      const tipCapL = Math.hypot((x - 28) / 10.5, (y - 54) / 16.0);
      const tipCapR = Math.hypot((x - 124) / 10.5, (y - 45) / 16.0);

      // Inside broad outer shield OR inside recessed U-channel rear wall OR rounded molar caps
      const inOuter = (au <= 1.0 && y >= yST && y <= ySB);
      // Inner rear wall crescent visible inside the horseshoe opening
      const uIn = (x - 78) / 45;
      const auIn = Math.abs(uIn);
      const inBackWall = (auIn <= 1.0 && y >= yIR - 11 && y <= yST + 1 && au <= 0.96);
      // Exclude the open hollow center space above the rear back-wall!
      const rearTopCurve = 63 - Math.pow(auIn, 1.9) * 28 - uIn * 5.0;
      const inTrayInterior = (auIn <= 0.98 && y >= rearTopCurve && y <= yST + 1 && !(au > 0.72 && y < rearTopCurve - 6));

      const inLeftWing = (x < 39 && tipCapL <= 1.0);
      const inRightWing = (x > 113 && tipCapR <= 1.0);
      const hit = inOuter || inTrayInterior || inLeftWing || inRightWing;
      if (!hit) continue;

      // Also punch out upper horseshoe gap cleanly above the inner curved trough lip
      if (!inOuter && !inLeftWing && !inRightWing && y < rearTopCurve + 1) continue;
      if (!inOuter && inTrayInterior && au < 0.56 && y < rearTopCurve + 2) continue;

      // Compute clean contour border thickness by checking neighborhood
      const onOuterEdge = (au > 0.95)
        || (inOuter && (y > ySB - 2.6))
        || (inLeftWing && tipCapL > 0.79 && y < yST + 8)
        || (inRightWing && tipCapR > 0.79 && y < yST + 8)
        || (!inOuter && inTrayInterior && y < rearTopCurve + 2.6);

      if (onOuterEdge) {
        base[idx] = 2;
        continue;
      }

      arcU[idx] = clamp(u, -1, 1);

      if (y >= yST) {
        // FRONT OUTER ACRYLIC SHIELD (curved molded translucent surface!)
        const v = clamp((y - yST) / (ySB - yST || 1), 0, 1);
        // Crisp thin ridge line separating outer rim from open tooth channel
        if (v < 0.065) { base[idx] = 2; continue; }
        if (v < 0.16) { base[idx] = 1; continue; } // clean crisp white acrylic lip highlight!

        // Gentle vertical molding tooth flutes matching translucent mouthguard ridges
        const flute = Math.sin(u * 13.5 * Math.PI);
        let d = 1.4 + v * 3.8 + (u > 0.3 ? (u - 0.3) * 3.6 : 0);
        if (v > 0.18 && v < 0.38 && au < 0.88) d -= 2.0; // upper sculpted gloss band
        if (v > 0.76) d += (v - 0.76) * 18.0; // firm lower rounded flange shading
        if (flute > 0.72 && v > 0.16 && v < 0.86) d += 3.0;
        else if (flute < -0.58 && v > 0.16 && v < 0.82) d -= 1.2;
        // Fine diagonal engraving lines on shaded right flank
        if (u > 0.22 && ((x + y) % 5 === 0) && v > 0.22 && v < 0.88) d += 1.6;

        const isDark = bayer[y & 3][x & 3] < d;
        base[idx] = (v > 0.14 && v < 0.80) ? (isDark ? 6 : 5) : (isDark ? 2 : 1);
      } else {
        // RECESSED INNER TOOTH CHANNEL TROUGH (clearly visible pocket behind front rim!)
        const tv = clamp((y - rearTopCurve) / (yST - rearTopCurve || 1), 0, 1);
        // Crisp biting-floor divider line running inside the U-channel
        const midLine = (yFB - 2);
        if (Math.abs(y - midLine) < 1.1 && au < 0.86) { base[idx] = 2; continue; }

        let d = 4.2 + Math.sin(tv * Math.PI) * 3.6;
        if (tv < 0.18) d = 1.2; // crisp bright inner rear lip!
        // Tooth-impression pockets carved rhythmically along the inner channel
        if (Math.sin(u * 12.0 * Math.PI) > 0.78 && tv > 0.22 && tv < 0.86) d += 3.8;
        if (tv > 0.4 && tv < 0.9 && ((x - y + 200) % 5 === 0)) d += 2.2;

        const isDark = bayer[y & 3][x & 3] < d;
        base[idx] = (tv > 0.18 && tv < 0.86) ? (isDark ? 8 : 7) : (isDark ? 2 : 1);
      }
    }
  }

  // Second clean outline pass: ensure every pixel bordering transparent air is solid INK!
  const outOutline = new Uint8Array(size * size);
  for (let y = 25; y <= 133; y++) {
    for (let x = 15; x <= 141; x++) {
      const idx = y * size + x;
      if (base[idx] === 0) continue;
      if (base[idx - 1] === 0 || base[idx + 1] === 0 || base[idx - size] === 0 || base[idx + size] === 0
        || base[idx - 2] === 0 || base[idx + 2] === 0 || base[idx - size * 2] === 0 || base[idx + size * 2] === 0) {
        outOutline[idx] = 1;
      }
    }
  }
  for (let i = 0; i < base.length; i++) {
    if (outOutline[i]) base[i] = 2;
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawSparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, INK);
      plot(cx, cy + i, INK);
    }
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) plot(cx + i, cy + j, PAPER);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const shineCenter = -1.25 + phase * 2.5;
    const shineInner = 1.15 - phase * 2.3;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v === 0) { data[i] = 0; continue; }
      if (v === 2) { data[i] = INK; continue; }
      if (v === 1) { data[i] = PAPER; continue; }

      const x = i % size, y = (i / size) | 0;
      const u = arcU[i];
      if (v === 5 || v === 6) {
        const du = Math.abs(u - shineCenter + (y - 98) * 0.008);
        if (du < 0.14 || (du < 0.24 && bayer[y & 3][x & 3] < 11)) data[i] = PAPER;
        else data[i] = v === 6 ? INK : PAPER;
      } else {
        const du = Math.abs(u - shineInner);
        if (du < 0.12) data[i] = PAPER;
        else data[i] = v === 8 ? INK : PAPER;
      }
    }

    // Traveling diamond glint riding along the front sculpted acrylic shield
    const su = clamp(shineCenter, -0.82, 0.82);
    if (shineCenter > -0.92 && shineCenter < 0.92) {
      const s = Math.abs(su);
      const sx = 76 + su * 56;
      const sy = 104 - Math.pow(s, 1.85) * 44 - su * 4.0;
      const r = Math.round(3 + Math.sin(clamp((su + 0.9) / 1.8, 0, 1) * Math.PI) * 3.5);
      if (r >= 2) drawSparkle(sx, sy, r);
    }

    if (t >= 26 && t <= 40) {
      const p = Math.sin(((t - 26) / 14) * Math.PI);
      const r = Math.round(p * 4.2);
      if (r >= 2) drawSparkle(38, 52, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dental_mouth_guard_mono;
},
function(){
const botanical_bonsai_master_mono = (() => {
  // 小さな鋏で松を整える盆栽師 12fps・24コマ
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

  // Base static layer (table, pot, twisted pine trunk, bonsai master body & head)
  const base = new Uint8Array(size * size);
  function setB(x, y, v) {
    if (x >= 0 && x < size && y >= 0 && y < size) base[y * size + x] = v;
  }

  function fillPoly(pts, fn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    for (let y = Math.max(0, Math.floor(minY - 3)); y <= Math.min(size - 1, Math.ceil(maxY + 3)); y++) {
      for (let x = Math.max(0, Math.floor(minX - 3)); x <= Math.min(size - 1, Math.ceil(maxX + 3)); x++) {
        const d = polyDist(x, y, pts);
        if (d < 0) continue;
        setB(x, y, fn(x, y, d));
      }
    }
  }

  function drawTaperedBranch(pts, rStart, rEnd) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const pad = Math.max(rStart, rEnd) + 4;
    for (let y = Math.max(0, Math.floor(minY - pad)); y <= Math.min(size - 1, Math.ceil(maxY + pad)); y++) {
      for (let x = Math.max(0, Math.floor(minX - pad)); x <= Math.min(size - 1, Math.ceil(maxX + pad)); x++) {
        let best = 1e9, bestT = 0, bestSide = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1];
          const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
          const u = clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1);
          const cx = ax + dx * u, cy = ay + dy * u;
          const dist = Math.hypot(x - cx, y - cy);
          const segT = (i + u) / (pts.length - 1);
          const r = rStart + (rEnd - rStart) * segT;
          const norm = dist - r;
          if (norm < best) {
            best = norm;
            bestT = segT;
            bestSide = ((x - cx) * (-dy) + (y - cy) * dx) / Math.sqrt(l2);
          }
        }
        if (best > 2.2) continue;
        if (best > 0) { setB(x, y, 2); continue; }
        // Rough engraved pine bark lines
        const bark = Math.sin(bestSide * 1.4 + bestT * 9.0) > 0.45;
        let d = 5.5 + (bestSide > 0 ? 4.5 : -2.0);
        if (bark) d += 4.5;
        setB(x, y, bayer[y & 3][x & 3] < d ? 2 : 1);
      }
    }
  }

  // --- LEFT SIDE: Display Table ---
  // Left arched leg & right arched leg
  fillPoly([[25, 102], [33, 102], [33, 134], [25, 134]], (x, y, d) => {
    if (d < 2.2) return 2;
    return bayer[y & 3][x & 3] < (x > 29 ? 11.5 : 6.0) ? 2 : 1;
  });
  fillPoly([[63, 102], [71, 102], [71, 134], [63, 134]], (x, y, d) => {
    if (d < 2.2) return 2;
    return bayer[y & 3][x & 3] < (x > 67 ? 12.5 : 7.0) ? 2 : 1;
  });
  // Stretcher bar beneath tabletop
  fillPoly([[31, 102], [65, 102], [65, 109], [31, 109]], (x, y, d) => {
    if (d < 2.1) return 2;
    return bayer[y & 3][x & 3] < 10.5 ? 2 : 1;
  });
  // Table slab top
  fillPoly([[16, 94], [79, 94], [81, 103], [14, 103]], (x, y, d) => {
    if (d < 2.3) return 2;
    if (y < 97) return bayer[y & 3][x & 3] < 1.8 ? 2 : 1;
    const grain = (y % 3 === 0 && (x % 11) > 2);
    return bayer[y & 3][x & 3] < (grain ? 11.0 : 5.5 + (y - 96) * 0.9) ? 2 : 1;
  });

  // Shallow oval ceramic bonsai pot
  fillPoly([[25, 81], [69, 81], [66, 93], [28, 93]], (x, y, d) => {
    if (d < 2.3) return 2;
    const u = (x - 25) / 44;
    if (y < 85) return bayer[y & 3][x & 3] < (u > 0.72 ? 6 : 1.5) ? 2 : 1;
    if (y === 85) return 2;
    return bayer[y & 3][x & 3] < (7.0 + u * 5.0 + (y > 90 ? 2.5 : 0)) ? 2 : 1;
  });
  // Dark soil mound inside pot
  fillPoly([[29, 78], [65, 78], [67, 82], [27, 82]], (x, y, d) => {
    if (d < 1.8) return 2;
    return bayer[y & 3][x & 3] < 12.5 ? 2 : 1;
  });

  // Twisted pine trunk rising from pot into 4 lush cloud pads
  drawTaperedBranch([[47, 81], [52, 71], [43, 62], [35, 51], [37, 39], [46, 33]], 5.5, 2.2);
  drawTaperedBranch([[46, 65], [58, 60], [66, 52]], 3.6, 1.8);
  drawTaperedBranch([[39, 54], [29, 49]], 3.2, 1.7);
  drawTaperedBranch([[43, 41], [59, 36]], 2.8, 1.6);

  // --- RIGHT SIDE: Bonsai Master in Samue Robe ---
  // Dark trousers & wooden sandals / feet
  fillPoly([[99, 108], [134, 108], [136, 128], [97, 128]], (x, y, d) => {
    if (d < 2.4) return 2;
    const fold = Math.abs(x - 116) < 2.2;
    if (fold && y > 113) return 2;
    const hatch = ((x + y) % 4 === 0) || ((x - y + 200) % 6 === 0);
    return bayer[y & 3][x & 3] < (hatch ? 14.5 : 9.5 + (x > 122 ? 3 : 0)) ? 2 : 1;
  });
  // Sandals
  fillPoly([[96, 128], [114, 128], [115, 134], [95, 134]], (x, y, d) => d < 2.1 ? 2 : (bayer[y & 3][x & 3] < 12 ? 2 : 1));
  fillPoly([[118, 128], [136, 128], [137, 134], [117, 134]], (x, y, d) => d < 2.1 ? 2 : (bayer[y & 3][x & 3] < 13 ? 2 : 1));

  // Samue torso robe (classic diagonal woodcut hatching for deep green robe)
  fillPoly([[96, 62], [131, 61], [139, 76], [137, 109], [97, 109], [94, 78]], (x, y, d) => {
    if (d < 2.5) return 2;
    // White inner collar V-neck
    if (x > 103 && x < 122 && y < 74 && Math.abs(x - 112) < (74 - y) * 0.72) {
      return (Math.abs(x - 112) > (74 - y) * 0.56) ? 2 : 1;
    }
    // Folded overlap kimono lapel line
    if (Math.abs((y - 62) - (x - 101) * 1.45) < 1.3 && x >= 101 && x <= 119 && y < 89) return 2;
    // Horizontal obi sash
    if (y >= 91 && y <= 98) {
      if (y === 91 || y === 98) return 2;
      return bayer[y & 3][x & 3] < 13.5 ? 2 : 1;
    }
    // Deep textured samue cross-hatch
    const diag1 = (x + y) % 4 === 0;
    const diag2 = (x - y + 200) % 5 === 0 && x > 118;
    const crease = (Math.abs(x - 105) < 1.5 && y > 74 && y < 90) || (Math.abs(x - 127) < 1.5 && y > 75 && y < 91);
    if (crease) return 2;
    let dens = 5.6 + (x > 120 ? 3.5 : 0) + (y > 98 ? 2.2 : 0);
    if (diag1) dens += 4.2;
    if (diag2) dens += 3.5;
    return bayer[y & 3][x & 3] < dens ? 2 : 1;
  });

  // Master's head (calm wise expression, bald top + neat white side hair & beard!)
  for (let y = 32; y <= 67; y++) {
    for (let x = 97; x <= 128; x++) {
      const dx = (x - 112.5) / 13.2;
      const dy = (y - 49.5) / 15.2;
      const d = dx * dx + dy * dy;
      if (d > 1.24) continue;
      if (d > 0.90) { setB(x, y, 2); continue; }
      // White temple hair ring on sides/top-back
      if (y < 44 && (x < 103 || x > 122)) {
        setB(x, y, (x % 2 === 0 && y % 3 === 0) ? 2 : 1);
        continue;
      }
      // Crisp white rounded beard & mustache covering lower face
      if (y >= 54) {
        const bd = Math.hypot((x - 112.5) / 10.5, (y - 59) / 6.5);
        if (bd < 0.98) {
          const whisker = (x % 3 === 0 && y > 56 && bayer[y & 3][x & 3] < 4.5);
          setB(x, y, whisker ? 2 : 1);
          continue;
        }
        if (bd < 1.15 && y > 56) { setB(x, y, 2); continue; }
      }
      // Soft skin tone shading (light airy Bayer!)
      let dens = 0.8 + (x > 118 ? 2.6 : 0) + (y > 50 ? 1.5 : 0);
      setB(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }
  // Right side ear
  for (let y = 47; y <= 55; y++) {
    for (let x = 125; x <= 130; x++) {
      const d = Math.hypot((x - 126.5) / 2.8, (y - 51) / 3.8);
      if (d <= 1.2 && d > 0.72) setB(x, y, 2);
      else if (d <= 0.72) setB(x, y, 1);
    }
  }
  // Calm squinting eyes & eyebrows & gentle nose
  for (let x = 104; x <= 109; x++) setB(x, 45, 2);
  for (let x = 114; x <= 119; x++) setB(x, 45, 2);
  for (let x = 105; x <= 108; x++) setB(x, 48, 2);
  for (let x = 115; x <= 118; x++) setB(x, 48, 2);
  setB(106, 47, 2); setB(107, 47, 2);
  setB(116, 47, 2); setB(117, 47, 2);
  setB(111, 51, 2); setB(111, 52, 2); setB(110, 52, 2);

  // Extended left sleeve & hand holding the tiny bonsai shears toward pine pad
  fillPoly([[86, 61], [102, 63], [100, 77], [84, 72]], (x, y, d) => {
    if (d < 2.3) return 2;
    const diag = (x + y) % 4 === 0;
    return bayer[y & 3][x & 3] < (diag ? 11.5 : 5.5) ? 2 : 1;
  });
  // Master's left hand clasping shears
  for (let y = 59; y <= 69; y++) {
    for (let x = 77; x <= 88; x++) {
      const d = Math.hypot((x - 83) / 4.5, (y - 64) / 4.2);
      if (d <= 1.25 && d > 0.78) setB(x, y, 2);
      else if (d <= 0.78) setB(x, y, bayer[y & 3][x & 3] < 2.0 ? 2 : 1);
    }
  }
  // Right hand tucked calmly at side
  for (let y = 84; y <= 94; y++) {
    for (let x = 131; x <= 140; x++) {
      const d = Math.hypot((x - 135) / 4.0, (y - 89) / 4.2);
      if (d <= 1.25 && d > 0.78) setB(x, y, 2);
      else if (d <= 0.78) setB(x, y, bayer[y & 3][x & 3] < 2.4 ? 2 : 1);
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawLine(x0, y0, x1, y1, thick, col) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    const r = Math.floor(thick * 0.5);
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(x0 + dx * (i / steps));
      const py = Math.round(y0 + dy * (i / steps));
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) plot(px + ox, py + oy, col);
      }
    }
  }

  // Cloud-pruned pine foliage pads (dynamic layer for subtle sway!)
  const pads = [
    { cx: 47, cy: 31, rx: 19, ry: 9.5, phase: 0.0, right: false },
    { cx: 29, cy: 48, rx: 14, ry: 8.5, phase: 0.6, right: false },
    { cx: 61, cy: 36, rx: 12, ry: 7.5, phase: 1.1, right: false },
    { cx: 67, cy: 52, rx: 13, ry: 7.8, phase: 1.9, right: true }
  ];

  function drawCloudPad(p, swayX, swayY) {
    const cx = p.cx + swayX, cy = p.cy + swayY;
    const rx = p.rx, ry = p.ry;
    const y0 = Math.max(0, Math.floor(cy - ry - 5));
    const y1 = Math.min(size - 1, Math.ceil(cy + ry + 5));
    const x0 = Math.max(0, Math.floor(cx - rx - 5));
    const x1 = Math.min(size - 1, Math.ceil(cx + rx + 5));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const ang = Math.atan2((y - cy) / ry, (x - cx) / rx);
        // Classic scalloped Japanese cloud-bonsai lobes
        const lobe = 1.0 + 0.14 * Math.cos(ang * 5.0 + p.phase) + (y > cy + 1 ? -0.18 : 0.04);
        const nd = Math.hypot((x - cx) / (rx * lobe), (y - cy) / (ry * lobe));
        if (nd > 1.24) continue;
        if (nd > 0.96) { plot(x, y, INK); continue; }
        const ny = (y - cy) / ry;
        const n = hash2(x >> 1, y >> 1);
        let dens = 2.0 + (ny + 0.7) * 5.8;
        // Bright sunlit needle tufts along top crest
        if (ny < -0.25 && n > 0.25) dens = 0.2;
        else if (ny > 0.35) dens += 3.5;
        // Crisp pine needle dash texture
        if (((x * 3 + y) % 7 === 0) && ny > -0.45) dens += 3.2;
        plot(x, y, bayer[y & 3][x & 3] < dens ? INK : PAPER);
      }
    }
  }

  function drawShears(openAmt) {
    // Pivot at (80, 62), blades reaching neatly toward right pine pad (~73, 55)
    const px = 80, py = 62;
    const tip1x = 71 - openAmt * 1.6, tip1y = 53 + openAmt * 3.2;
    const tip2x = 74 + openAmt * 2.5, tip2y = 51 - openAmt * 1.8;
    // Ink outlines then crisp steel blades
    drawLine(px, py, tip1x, tip1y, 3.2, INK);
    drawLine(px, py, tip2x, tip2y, 3.2, INK);
    drawLine(px, py, tip1x, tip1y, 1.2, PAPER);
    drawLine(px, py, tip2x, tip2y, 1.2, PAPER);
    // Tiny ring handles behind hand
    plot(83, 64, INK); plot(84, 65, INK);
    plot(80, 62, PAPER);
  }

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    // Snip timing: open -> crisp snip at t=10 -> spring back
    let openAmt = 0.7;
    if (t >= 7 && t <= 10) openAmt = 0.7 + ((t - 7) / 3) * 0.8;
    else if (t === 11 || t === 12) openAmt = 0.0;
    else if (t > 12 && t <= 17) openAmt = ((t - 12) / 5) * 0.7;

    const bounce = (t >= 11 && t <= 19) ? Math.sin(((t - 11) / 8) * Math.PI * 2) * Math.exp(-(t - 11) * 0.35) * 2.0 : 0;
    const idle = Math.sin(t / 24 * Math.PI * 2) * 0.7;

    for (const p of pads) {
      drawCloudPad(p, p.right ? -bounce : idle * 0.6, (p.right ? Math.abs(bounce) * 0.4 : 0) + idle * 0.5);
    }
    drawShears(openAmt);

    // Crisp snip flash & falling tiny clipped pine needles after t=11
    if (t === 11 || t === 12) {
      const fx = 72, fy = 53;
      const r = t === 11 ? 5 : 3;
      for (let i = -r; i <= r; i++) {
        plot(fx + i, fy, INK);
        plot(fx, fy + i, INK);
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        plot(fx + i, fy, PAPER);
        plot(fx, fy + i, PAPER);
      }
    }
    for (let k = 0; k < 2; k++) {
      const h = t - 11 - k * 3;
      if (h >= 0 && h < 10) {
        const lx = 72 - h * 0.9 + Math.sin(h * 1.1 + k * 2) * 2.2;
        const ly = 56 + h * h * 0.25 + h * 1.2;
        if (ly < 90) {
          plot(lx - 1, ly, INK); plot(lx + 1, ly, INK);
          plot(lx, ly - 1, INK); plot(lx, ly + 1, INK);
          plot(lx, ly, PAPER);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return botanical_bonsai_master_mono;
},
function(){
const silver_olive_branch_duo_mono = (() => {
  // 緑と黒の実が付くオリーブの小枝 12fps・48コマ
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

  // Pre-bake base branch + leaves + 3 olives into fast Uint8Array sprites,
  // then compose with crisp subtle sway + animated glossy highlight pulse (avgFrame < 0.4ms!)
  const base = new Uint8Array(size * size);
  function setB(x, y, v) {
    if (x >= 0 && x < size && y >= 0 && y < size) base[y * size + x] = v;
  }

  function bakeBranchSeg(ax, ay, bx, by, rStart, rEnd) {
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = len * len;
    const pad = Math.max(rStart, rEnd) + 3;
    const minX = Math.max(0, Math.floor(Math.min(ax, bx) - pad));
    const maxX = Math.min(size - 1, Math.ceil(Math.max(ax, bx) + pad));
    const minY = Math.max(0, Math.floor(Math.min(ay, by) - pad));
    const maxY = Math.min(size - 1, Math.ceil(Math.max(ay, by) + pad));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1);
        const cx = ax + dx * u, cy = ay + dy * u;
        const r = rStart + (rEnd - rStart) * u;
        const dist = Math.hypot(x - cx, y - cy);
        if (dist > r + 1.8) continue;
        if (dist > r) { setB(x, y, 2); continue; }
        const side = ((x - cx) * (-dy) + (y - cy) * dx) / len;
        setB(x, y, (side > 0.3 || bayer[y & 3][x & 3] < 9) ? 2 : 1);
      }
    }
  }

  function bakeLeaf(bx, by, angle, length, width, flip) {
    const cosL = Math.cos(angle), sinL = Math.sin(angle);
    const pad = length + 6;
    const minX = Math.max(0, Math.floor(bx - pad));
    const maxX = Math.min(size - 1, Math.ceil(bx + pad));
    const minY = Math.max(0, Math.floor(by - pad));
    const maxY = Math.min(size - 1, Math.ceil(by + pad));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - bx, dy = y - by;
        const lx = dx * cosL + dy * sinL;
        const ly = -dx * sinL + dy * cosL;
        if (lx < -2.4 || lx > length + 2.4) continue;
        const t = clamp(lx / length, 0, 1);
        const halfW = width * Math.sin(Math.pow(t, 0.72) * Math.PI);
        const d = Math.abs(ly) - halfW;
        if (d > 2.3 || lx < -0.5 || lx > length + 0.5) {
          if (Math.hypot(Math.max(0, Math.max(-lx, lx - length)), Math.max(0, d)) < 2.2) {
            setB(x, y, 2);
          }
          continue;
        }
        if (d > 0) { setB(x, y, 2); continue; }
        if (Math.abs(ly) < 0.85 && t > 0.08 && t < 0.88) {
          setB(x, y, flip > 0 ? 1 : 2);
          continue;
        }
        const litSide = ly * flip;
        let dens = litSide < 0 ? 1.2 + t * 1.8 : 4.2 + (litSide / (halfW || 1)) * 4.2;
        if ((Math.round(lx) % 5 === 0) && litSide > 1.2) dens += 2.8;
        setB(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
  }

  function bakeOlive(cx, cy, rx, ry, angle, darkMode) {
    const cosO = Math.cos(angle), sinO = Math.sin(angle);
    const pad = Math.max(rx, ry) + 5;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const ox = (dx * cosO + dy * sinO) / rx;
        const oy = (-dx * sinO + dy * cosO) / ry;
        const r = Math.hypot(ox, oy);
        if (r > 1.22) continue;
        if (r > 0.96) { setB(x, y, 2); continue; }

        const specD = Math.hypot((ox + 0.34) / 0.24, (oy + 0.28) / 0.38);
        if (specD < 0.85) { setB(x, y, 1); continue; }

        if (darkMode) {
          let dens = 12.2 + ox * 3.8 + oy * 3.0;
          if (r > 0.78 && ox > 0.2 && oy > 0.2) dens = 4.5;
          if (((x + y) & 3) === 0) dens += 2.2;
          if (specD < 1.25) dens = 5.5;
          setB(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        } else {
          let dens = 2.6 + (ox * 0.6 + oy * 0.8 + 0.45) * 6.0;
          if (r > 0.76 && (ox > 0.25 || oy > 0.35)) dens += 2.5;
          if (ox < -0.15 && oy < 0.15) dens -= 1.8;
          if (specD < 1.25) dens = 0.0;
          setB(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }
  }

  const mainStem = [[18, 118], [41, 95], [64, 73], [90, 56], [116, 40]];
  for (let i = 0; i < mainStem.length - 1; i++) {
    bakeBranchSeg(mainStem[i][0], mainStem[i][1], mainStem[i + 1][0], mainStem[i + 1][1], 3.3 - i * 0.45, 2.85 - i * 0.45);
  }
  const leaves = [
    [43, 89, -2.25, 36, 9.5, -1],
    [61, 69, -1.78, 42, 10.5, 1],
    [82, 57, -1.92, 41, 10.5, -1],
    [99, 49, -0.45, 38, 10.0, 1],
    [104, 47, -1.32, 34, 9.0, -1],
    [92, 62, 0.25, 36, 9.2, 1],
    [49, 96, 2.75, 29, 8.2, 1]
  ];
  for (const i of [0, 1, 2, 4, 6]) bakeLeaf(...leaves[i]);
  bakeBranchSeg(63, 74, 61, 88, 2.0, 1.5);
  bakeBranchSeg(82, 62, 89, 89, 2.0, 1.5);
  bakeBranchSeg(104, 52, 110, 68, 1.8, 1.3);
  for (const i of [3, 5]) bakeLeaf(...leaves[i]);
  bakeOlive(110, 81, 11.5, 16.5, 0.14, false);
  bakeOlive(90, 108, 16.5, 22.5, 0.24, true);
  bakeOlive(58, 105, 16.5, 22.5, -0.18, false);

  // Extract compact active pixel list for blazing-fast integer sway blit!
  const pts = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = base[y * size + x];
      if (v) pts.push((y << 8) | x, v === 2 ? INK : PAPER);
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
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

  // Row-sheared graceful branch sway anchored at lower-left stem (y=118)
  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 2.6;
    const bob = Math.cos(ph) * 0.9;

    data.fill(0);
    for (let i = 0; i < pts.length; i += 2) {
      const p = pts[i];
      const x = p & 255;
      const y = p >> 8;
      // Anchor smoothly at bottom-left stem base (x=18, y=118)
      const w = clamp((x - 18) / 100, 0, 1);
      const nx = x + Math.round(sway * w * 0.75);
      const ny = y + Math.round(sway * w * 1.1 + bob * w);
      if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
        data[ny * size + nx] = pts[i + 1];
      }
    }

    // Crisp traveling twinkle highlight on olive glossy surfaces
    const wL = clamp((52 - 18) / 100, 0, 1);
    const wD = clamp((84 - 18) / 100, 0, 1);
    const wR = clamp((108 - 18) / 100, 0, 1);
    if (t >= 6 && t <= 16) {
      const r = Math.round(Math.sin(((t - 6) / 10) * Math.PI) * 4.5);
      if (r >= 2) drawSparkle(52 + Math.round(sway * wL * 0.75), 97 + Math.round(sway * wL * 1.1 + bob * wL), r);
    }
    if (t >= 22 && t <= 32) {
      const r = Math.round(Math.sin(((t - 22) / 10) * Math.PI) * 5.0);
      if (r >= 2) drawSparkle(84 + Math.round(sway * wD * 0.75), 99 + Math.round(sway * wD * 1.1 + bob * wD), r);
    }
    if (t >= 36 && t <= 46) {
      const r = Math.round(Math.sin(((t - 36) / 10) * Math.PI) * 4.0);
      if (r >= 2) drawSparkle(107 + Math.round(sway * wR * 0.75), 76 + Math.round(sway * wR * 1.1 + bob * wR), r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return silver_olive_branch_duo_mono;
},
function(){
const hot_peppermint_cocoa_mono = (() => {
  // 赤白杖飴を添えたミントココア 12fps・48コマ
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

  // Base static ceramic mug & handle & snowflake emblem
  const base = new Uint8Array(size * size);
  function setB(x, y, v) {
    if (x >= 0 && x < size && y >= 0 && y < size) base[y * size + x] = v;
  }

  // 1) Mug right handle (thick rounded loop)
  for (let y = 78; y <= 118; y++) {
    for (let x = 104; x <= 133; x++) {
      const dx = (x - 109) / 18.5;
      const dy = (y - 98) / 16.5;
      const r = Math.hypot(dx, dy);
      if (r > 1.18 || r < 0.44 || x < 106) continue;
      if (r > 1.0 || r < 0.59) { setB(x, y, 2); continue; }
      let dens = 8.0 + (dy > 0.2 ? 3.5 : -2.5) + (dx > 0.7 ? 2.5 : 0);
      if (dy < -0.25 && r < 0.85) dens = 1.2; // top rim specular
      setB(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }

  // 2) Stout ceramic mug body (rich dark woodcut engraving with crisp white highlight & pale stripe band)
  const mugL = 40, mugR = 109, mugTop = 68, mugBot = 134;
  for (let y = mugTop - 2; y <= mugBot + 2; y++) {
    for (let x = mugL - 2; x <= mugR + 2; x++) {
      const rx = clamp(x, mugL + 9, mugR - 9);
      const ry = clamp(y, mugTop + 4, mugBot - 9);
      const inRounded = (y <= mugBot - 9 && x >= mugL && x <= mugR && y >= mugTop) || Math.hypot(x - rx, y - ry) <= 9.0;
      const inBorder = (y <= mugBot - 9 && x >= mugL - 2.6 && x <= mugR + 2.6 && y >= mugTop - 2.2) || Math.hypot(x - rx, y - ry) <= 11.6;
      if (inBorder && !inRounded && y >= mugTop - 1) { setB(x, y, 2); continue; }
      if (!inRounded) continue;

      const u = (x - mugL) / (mugR - mugL); // 0 left .. 1 right
      const v = (y - mugTop) / (mugBot - mugTop);

      // Inside dark cocoa rim oval lip
      if (y < mugTop + 6) {
        const rimD = Math.hypot((x - 74.5) / 34, (y - (mugTop + 3)) / 4.2);
        if (rimD < 1.0 && y > mugTop + 1) { setB(x, y, 2); continue; }
      }
      // Crisp pale accent band near bottom of mug
      if (y >= 117 && y <= 122) {
        if (y === 117 || y === 122) { setB(x, y, 2); continue; }
        setB(x, y, bayer[y & 3][x & 3] < (u > 0.72 ? 5.5 : 1.0) ? 2 : 1);
        continue;
      }
      // Deep woodcut mug shading (rich green -> dark engraved mid-dark with bold left glossy bar)
      let dens = 8.6 + Math.pow(u, 1.35) * 6.0 + v * 1.4;
      if (u > 0.08 && u < 0.19 && y > 77 && y < 115) dens = 0.0; // crisp specular ribbon!
      else if (u >= 0.19 && u < 0.25 && y > 77 && y < 115) dens = 3.5;
      // Subtle engraved vertical ribs on shaded side
      if (u > 0.45 && (x % 4 === 0)) dens += 2.2;
      // Curved bottom lip shadow
      if (y > 123) dens += (y - 123) * 0.9;
      setB(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
    }
  }

  // 3) Crisp pure-white 8-point peppermint/snowflake emblem centered on mug front
  const sx = 74, sy = 97;
  for (let i = -8; i <= 8; i++) {
    setB(sx + i, sy, 1);
    setB(sx, sy + i, 1);
    if (Math.abs(i) <= 6) {
      setB(sx + i, sy + i, 1);
      setB(sx + i, sy - i, 1);
    }
  }
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) setB(sx + i, sy + j, 1);
  }
  setB(sx, sy, 2); // crisp tiny dark eye in center of snowflake

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  // Pre-bake peppermint candy cane into compact sprite for instant integer blit!
  const caneBuf = new Uint8Array(size * size);
  {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const p = i / 18;
      pts.push([93 + p * 18, 69 - p * 31]);
    }
    for (let i = 1; i <= 16; i++) {
      const a = Math.PI + (i / 16) * (Math.PI * 1.05);
      pts.push([119 + Math.cos(a) * 9.5, 38 + Math.sin(a) * 10.5]);
    }
    const r = 5.4;
    for (let y = 18; y <= 76; y++) {
      for (let x = 83; x <= 138; x++) {
        let best = 1e9, bestS = 0;
        for (let i = 0; i < pts.length; i++) {
          const d = Math.hypot(x - pts[i][0], y - pts[i][1]);
          if (d < best) { best = d; bestS = i; }
        }
        if (best > r + 2.2) continue;
        if (best > r) { caneBuf[y * size + x] = 2; continue; }
        const stripe = Math.floor((bestS * 0.72) + (x + y) * 0.08) % 2 === 0;
        if (stripe) {
          caneBuf[y * size + x] = (best > r - 1.2 && x > pts[bestS][0]) ? (bayer[y & 3][x & 3] < 7 ? 2 : 1) : 1;
        } else {
          caneBuf[y * size + x] = bayer[y & 3][x & 3] < 11.8 ? 2 : 1;
        }
      }
    }
  }
  function drawCandyCane(tilt) {
    const sx = Math.round(tilt * 1.2);
    for (let y = 18; y <= 76; y++) {
      const row = y * size;
      for (let x = 83; x <= 138; x++) {
        const v = caneBuf[row + x];
        if (v) {
          const tx = x + sx;
          if (tx >= 0 && tx < size) data[row + tx] = v === 2 ? INK : PAPER;
        }
      }
    }
  }

  function drawMintSprig(ox, oy) {
    // Two cute notched mint leaves peeking out on left mug rim
    const leaves = [
      [ox - 4, oy + 2, -2.1, 16, 7.5],
      [ox + 5, oy - 1, -0.75, 13, 6.2]
    ];
    for (const [bx, by, ang, len, wid] of leaves) {
      const c = Math.cos(ang), s = Math.sin(ang);
      for (let y = Math.floor(by - 20); y <= Math.ceil(by + 12); y++) {
        for (let x = Math.floor(bx - 20); x <= Math.ceil(bx + 18); x++) {
          const dx = x - bx, dy = y - by;
          const lx = dx * c + dy * s, ly = -dx * s + dy * c;
          if (lx < -1 || lx > len + 1) continue;
          const t = clamp(lx / len, 0, 1);
          const hw = wid * Math.sin(Math.pow(t, 0.7) * Math.PI);
          if (Math.abs(ly) > hw + 2.0) continue;
          if (Math.abs(ly) > hw) { plot(x, y, INK); continue; }
          if (Math.abs(ly) < 0.8 && t > 0.1 && t < 0.85) { plot(x, y, PAPER); continue; }
          plot(x, y, bayer[y & 3][x & 3] < (ly > 0 ? 11.5 : 8.5) ? INK : PAPER);
        }
      }
    }
  }

  // Sculpted swirled whipped cream mountain
  function drawWhippedCream(squish) {
    const tiers = [
      [74, 65 + squish * 0.4, 32, 9.5],
      [73, 56 + squish * 0.7, 25, 9.0],
      [74, 46 + squish * 1.0, 17, 8.2],
      [76, 37 + squish * 1.2, 9.5, 7.2]
    ];
    for (let y = 26; y <= 76; y++) {
      for (let x = 39; x <= 109; x++) {
        let minD = 9;
        let hit = null;
        for (const tr of tiers) {
          const d = Math.hypot((x - tr[0]) / tr[2], (y - tr[1]) / tr[3]);
          if (d < minD) { minD = d; hit = tr; }
        }
        if (minD > 1.25 || y > 71) continue;
        if (minD > 0.96) { plot(x, y, INK); continue; }
        const nx = (x - hit[0]) / hit[2];
        const ny = (y - hit[1]) / hit[3];
        // Clean snowy pure-white whipped cream with subtle curved crease shading on right/bottom!
        let dens = 0.0;
        if (ny > 0.42 || nx > 0.56) dens = (ny > 0.58 ? 5.2 : 2.6);
        // Tiny delicate festive cocoa/mint sugar specks
        if (((x * 13 + y * 7) % 97 === 0) && minD < 0.78) {
          plot(x, y, INK);
          continue;
        }
        plot(x, y, bayer[y & 3][x & 3] < dens ? INK : PAPER);
      }
    }
    // Crisp curved swirl fold lines separating whipped tiers
    for (let x = 52; x <= 95; x++) {
      const sy1 = 62 + Math.sin((x - 52) / 43 * Math.PI) * 2.2 + squish * 0.5;
      if (x > 55 && x < 91) plot(x, sy1, INK);
      const sy2 = 52 + Math.sin((x - 56) / 36 * Math.PI) * 2.0 + squish * 0.8;
      if (x > 59 && x < 86) plot(x, sy2, INK);
    }
  }

  function drawCircle(cx, cy, r, col) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, col);
      }
    }
  }

  function drawSteam(t) {
    const wisps = [
      { x: 54, ph: 0 },
      { x: 69, ph: 16 },
      { x: 89, ph: 30 }
    ];
    for (const w of wisps) {
      const cyc = ((t + w.ph) % 48) / 48;
      const baseY = 46 - cyc * 13;
      const pts = [];
      for (let s = 0; s <= 9; s++) {
        const p = s / 9;
        const py = baseY - p * 18;
        const px = w.x + Math.sin(p * 4.5 + cyc * Math.PI * 2) * 2.5;
        const r = 0.8 + Math.sin(p * Math.PI) * 1.0 * Math.sin(cyc * Math.PI);
        if (py > 17 && r > 0.5) pts.push([px, py, r]);
      }
      for (const [px, py, r] of pts) drawCircle(px, py, r + 0.9, INK);
      for (const [px, py, r] of pts) drawCircle(px, py, r, PAPER);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const squish = Math.sin(ph) * 1.4;
    const tilt = Math.sin(ph - 0.5) * 1.2;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    drawCandyCane(tilt);
    drawSteam(t);
    drawMintSprig(50, 66 + squish * 0.3);
    drawWhippedCream(squish);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hot_peppermint_cocoa_mono;
}
]);
