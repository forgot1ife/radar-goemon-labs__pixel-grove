window.pixelBatch("9211-hi",[
function(){
const gui_ranking_podium_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_GOLD = hex("#45270b");
  const OL_SLV = hex("#262f42");
  const OL_BRZ = hex("#3d1f12");
  const OL_BASE = hex("#1b1a2b");
  const WHITE = hex("#ffffff");

  const GOLD = ["#6b3c0a", "#9c5c12", "#cf881c", "#f2b830", "#ffd966", "#fff1a8", "#fffbe0"].map(hex);
  const SILVER = ["#465066", "#687691", "#8d9db8", "#b6c5de", "#dce6f5", "#f5f9ff"].map(hex);
  const BRONZE = ["#4f2414", "#78381d", "#a65229", "#cc733e", "#e69c65", "#f7c799"].map(hex);
  const BASE = ["#1e1d30", "#2f2e47", "#454363", "#605e82"].map(hex);
  const VELVET = ["#5c0e22", "#8f1932", "#c42b44", "#ed5163"].map(hex);
  const RUBY = ["#6e0f24", "#c22139", "#ff5e73", "#ffd1d6"].map(hex);
  const SAPPH = ["#163c80", "#2974d6", "#73baff", "#e0f2ff"].map(hex);
  const EMER = ["#145e43", "#24a36e", "#6ee0a4", "#d9ffeb"].map(hex);

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // Precompute static 3-tier metallic podium with stone plinth
  const podBuf = new Uint32Array(N * N);
  const rawBuf = new Uint32Array(N * N);
  const rawTag = new Uint8Array(N * N);

  function drawBlock(x0, x1, yTop, yBot, ramp, tag, rankKind) {
    const depth = 9;
    // Top perspective face
    const topPts = [[x0 + 4, yTop - depth], [x1 - 4, yTop - depth], [x1, yTop], [x0, yTop]];
    for (let y = yTop - depth; y <= yTop; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(topPts, x, y)) continue;
        const v = (y - (yTop - depth)) / depth;
        const lum = 0.86 - v * 0.16 - ((x - x0) / (x1 - x0)) * 0.18;
        rawBuf[y * N + x] = pick(ramp, lum, x, y, 0.35);
        rawTag[y * N + x] = tag;
      }
    }
    // Front face with beveled frame panel
    for (let y = yTop; y <= yBot; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / (x1 - x0);
        const v = (y - yTop) / (yBot - yTop);
        const brush = Math.sin(x * 0.9) * 0.02 + (hash(x, y) - 0.5) * 0.03;
        let lum = 0.62 - u * 0.24 - v * 0.20 + brush;
        // Outer metallic bevel lip
        if (y <= yTop + 3) lum = 0.90 - u * 0.2;
        else if (x <= x0 + 3) lum += 0.18;
        else if (x >= x1 - 3 || y >= yBot - 3) lum -= 0.24;
        // Recessed ornamental center plaque
        if (x >= x0 + 6 && x <= x1 - 6 && y >= yTop + 7 && y <= yBot - 7) {
          const edge = (x === x0 + 6 || y === yTop + 7 || x === x1 - 6 || y === yBot - 7);
          if (edge) lum = (x === x0 + 6 || y === yTop + 7) ? 0.16 : 0.78;
          else lum = 0.48 - u * 0.18 - v * 0.14 + brush;
        }
        rawBuf[y * N + x] = pick(ramp, lum, x, y, 0.38);
        rawTag[y * N + x] = tag;
      }
    }
    // Symbolic emblem marks (no text/numbers!)
    const midX = (x0 + x1) >> 1;
    const midY = (yTop + yBot) >> 1;
    if (rankKind === 1) {
      // Raised golden star emblem on 1st place block
      const rOut = 12, rIn = 5.2;
      const pts = [];
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5 - Math.PI * 0.5;
        const r = k % 2 === 0 ? rOut : rIn;
        pts.push([midX + Math.cos(a) * r, midY + Math.sin(a) * r]);
      }
      for (let y = midY - 14; y <= midY + 14; y++) {
        for (let x = midX - 14; x <= midX + 14; x++) {
          if (inPoly(pts, x, y)) {
            const dx = x - midX, dy = y - midY;
            rawBuf[y * N + x] = pick(GOLD, 0.94 - dx * 0.02 - dy * 0.025, x, y, 0.25);
          } else if (inPoly(pts, x - 1, y) || inPoly(pts, x + 1, y) || inPoly(pts, x, y - 1) || inPoly(pts, x, y + 1)) {
            rawBuf[y * N + x] = OL_GOLD;
          }
        }
      }
    } else if (rankKind === 2) {
      // Twin upright silver pillar bars + bright bevel
      for (const ox of [-6, 6]) {
        for (let y = midY - 10; y <= midY + 10; y++) {
          for (let x = midX + ox - 2; x <= midX + ox + 2; x++) {
            rawBuf[y * N + x] = x === midX + ox - 2 ? WHITE : x === midX + ox + 2 ? OL_SLV : SILVER[4];
          }
        }
      }
    } else if (rankKind === 3) {
      // Triple copper chevrons / bars
      for (const ox of [-9, 0, 9]) {
        for (let y = midY - 7; y <= midY + 7; y++) {
          for (let x = midX + ox - 2; x <= midX + ox + 2; x++) {
            rawBuf[y * N + x] = x === midX + ox - 2 ? BRONZE[5] : x === midX + ox + 2 ? OL_BRZ : BRONZE[3];
          }
        }
      }
    }
  }

  // Draw back-to-front: 2nd (left), 3rd (right), 1st (center tall), dark plinth base
  drawBlock(20, 62, 92, 138, SILVER, 2, 2);
  drawBlock(102, 144, 106, 138, BRONZE, 3, 3);
  drawBlock(58, 106, 74, 138, GOLD, 1, 1);

  // Heavy dark stone foundation step base
  for (let y = 136; y <= 145; y++) {
    for (let x = 16; x <= 148; x++) {
      const i = y * N + x;
      const u = (x - 16) / 132;
      let lum = y === 136 ? 0.90 : y <= 138 ? 0.65 - u * 0.2 : y >= 143 ? 0.12 : 0.36 - u * 0.18;
      rawBuf[i] = pick(BASE, lum, x, y, 0.3);
      rawTag[i] = 4;
    }
  }

  // Selective colored outlines for podium
  const olMap = [0, OL_GOLD, OL_SLV, OL_BRZ, OL_BASE];
  for (let y = 60; y <= 148; y++) {
    const row = y * N;
    for (let x = 12; x <= 152; x++) {
      const i = row + x;
      if (rawTag[i]) { podBuf[i] = rawBuf[i]; continue; }
      let near = 0;
      for (let k = 1; k <= 2; k++) {
        const n = rawTag[i - k] || rawTag[i + k] || rawTag[i - k * N] || rawTag[i + k * N];
        if (n) { near = n; break; }
      }
      if (near) podBuf[i] = olMap[near];
    }
  }

  // Precompute floating royal golden crown sprite (centered ~82, 42)
  const crRaw = new Uint32Array(N * N);
  const crMask = new Uint8Array(N * N);
  const cMidX = 82, cBaseY = 58;
  // Inner crimson velvet dome cushion
  for (let y = 26; y <= 55; y++) {
    for (let x = 60; x <= 104; x++) {
      const u = (x - cMidX) / 21, v = (y - 50) / 22;
      if (u * u + v * v <= 1.0 && y <= 53) {
        const lum = 0.24 + 0.72 * Math.max(0, -0.4 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
        crRaw[y * N + x] = pick(VELVET, lum, x, y, 0.35);
        crMask[y * N + x] = 1;
      }
    }
  }
  // Crown gold jagged rim polygon
  const crPts = [
    [56, 56], [52, 29], [66, 40], [72, 26], [82, 34],
    [92, 26], [98, 40], [112, 29], [108, 56]
  ];
  for (let y = 22; y <= 58; y++) {
    for (let x = 50; x <= 114; x++) {
      if (!inPoly(crPts, x, y)) continue;
      const u = (x - cMidX) / 30;
      const nz = Math.sqrt(Math.max(0, 1 - clamp(u * u, 0, 1)));
      let lum = 0.34 + 0.62 * Math.max(0, -0.52 * u + 0.78 * nz);
      if (y > 49 && y <= 51) lum += 0.22; // rim band ridge
      if (y >= 54) lum -= 0.22;
      crRaw[y * N + x] = pick(GOLD, lum, x, y, 0.38);
      crMask[y * N + x] = 1;
    }
  }
  // Center front spire peak overlapping nicely
  const centerPeak = [[73, 44], [82, 20], [91, 44]];
  for (let y = 19; y <= 46; y++) {
    for (let x = 71; x <= 93; x++) {
      if (!inPoly(centerPeak, x, y)) continue;
      const side = x <= 82 ? 0.85 : 0.45;
      crRaw[y * N + x] = pick(GOLD, side - (y - 20) * 0.008, x, y, 0.25);
      crMask[y * N + x] = 1;
    }
  }
  // Pearl gold finial spheres on tips
  const orbs = [[52, 28, 3.8], [72, 25, 3.2], [82, 19, 4.4], [92, 25, 3.2], [112, 28, 3.8]];
  for (const [ox, oy, r] of orbs) {
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= r) {
        const u = dx / r, v = dy / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lum = 0.3 + 0.7 * Math.max(0, -0.5 * u - 0.55 * v + 0.65 * z);
        crRaw[Math.round(oy + dy) * N + Math.round(ox + dx)] = lum > 0.90 ? WHITE : pick(GOLD, lum, ox + dx, oy + dy, 0.2);
        crMask[Math.round(oy + dy) * N + Math.round(ox + dx)] = 1;
      }
    }
  }
  // Crown band jewels (Ruby center, Sapphire left, Emerald right)
  const gems = [[82, 50, 4.2, RUBY], [67, 51, 3.2, SAPPH], [97, 51, 3.2, EMER]];
  for (const [gx, gy, r, ramp] of gems) {
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > r + 1) continue;
      const i = (gy + dy) * N + (gx + dx);
      if (d > r) crRaw[i] = OL_GOLD;
      else if (dx <= -1 && dy <= -1) crRaw[i] = WHITE;
      else crRaw[i] = pick(ramp, 0.75 - dx * 0.14 - dy * 0.14, gx + dx, gy + dy, 0.2);
    }
  }

  const crBuf = new Uint32Array(N * N);
  for (let y = 12; y <= 62; y++) {
    const row = y * N;
    for (let x = 44; x <= 120; x++) {
      const i = row + x;
      if (crMask[i]) { crBuf[i] = crRaw[i]; continue; }
      if (crMask[i - 1] || crMask[i + 1] || crMask[i - N] || crMask[i + N] ||
          crMask[i - 2] || crMask[i + 2] || crMask[i - N * 2] || crMask[i + N * 2]) {
        crBuf[i] = OL_GOLD;
      }
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function spark(cx, cy, r, col) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.36) ? WHITE : col;
      putPx(cx + k, cy, c);
      putPx(cx, cy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const bob = Math.round(Math.sin(t * Math.PI * 2) * 3.8);
    out.set(podBuf);

    // Subtle soft shadow projected by the floating crown onto 1st-place top face
    const shRx = 20 - bob * 0.8;
    for (let y = 66; y <= 72; y++) {
      for (let x = 62; x <= 102; x++) {
        if (Math.hypot((x - 82) / shRx, (y - 69) / 3.0) <= 1.0 && out[y * N + x]) {
          out[y * N + x] = GOLD[1];
        }
      }
    }

    // Floating crown blit
    for (let y = 12; y <= 62; y++) {
      const ty = y + bob;
      if (ty < 6 || ty >= N - 6) continue;
      const srcRow = y * N, dstRow = ty * N;
      for (let x = 44; x <= 120; x++) {
        const c = crBuf[srcRow + x];
        if (c) out[dstRow + x] = c;
      }
    }

    // Gleaming traveling sheen across the golden 1st-place front block
    const sx = 54 + ((f * 3.4) % 72);
    for (let y = 75; y <= 135; y++) {
      for (let x = 60; x <= 104; x++) {
        if (Math.abs(x + (y - 75) * 0.4 - sx) < 2.2) {
          if (out[y * N + x] === GOLD[3] || out[y * N + x] === GOLD[4]) out[y * N + x] = WHITE;
        }
      }
    }

    // Twinkling stars around crown & podium corners
    if (f >= 2 && f <= 12) spark(114, 24 + bob, [0, 2, 4, 6, 7, 5, 4, 2, 1, 0, 0][f - 2], GOLD[6]);
    if (f >= 14 && f <= 24) spark(50, 30 + bob, [0, 2, 3, 5, 6, 5, 3, 2, 1, 0, 0][f - 14], GOLD[5]);
    if (f >= 24 && f <= 34) spark(34, 88, [0, 1, 3, 5, 5, 4, 3, 2, 1, 0, 0][f - 24], SILVER[5]);
    if (f >= 8 && f <= 16) spark(82, 110, [0, 2, 4, 5, 4, 3, 2, 1, 0][f - 8], WHITE);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_ranking_podium_hi;
},
function(){
const gui_gacha_ticket_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_GOLD = hex("#45250c");
  const WHITE = hex("#ffffff");
  const GOLD = ["#693a0b", "#995a13", "#cf881e", "#f2ba33", "#ffdc6b", "#fff2ad", "#fffce0"].map(hex);
  const VIOLET = ["#2b124a", "#451c75", "#662aa6", "#8c3ed4", "#b561f2", "#da9cff"].map(hex);
  const PINK_GLOW = hex("#ff9be5");

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // Local ticket coordinates helper (width=128, height=72)
  const hW = 64, hH = 36;
  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 - Math.PI * 0.5;
    const r = i % 2 === 0 ? 19 : 8.5;
    starPts.push([Math.cos(a) * r - 4, Math.sin(a) * r]);
  }

  // Build crisp ticket at base angle inside local space buffer (precomputed? Wait: gentle rock rotates!)
  // Better: compute 2D rotated sampling cleanly with precomputed lookup? No, bbox ~134x126 is tiny with integer scan!
  // Let's sample a precomputed unrotated ticket sprite onto a crisp rotated nearest-neighbor pass = ultra fast (<0.5ms)!
  const TW = 140, TH = 88;
  const tBuf = new Uint32Array(TW * TH);
  const tMask = new Uint8Array(TW * TH);
  const tRaw = new Uint32Array(TW * TH);
  const tRawMask = new Uint8Array(TW * TH);
  const tCx = 70, tCy = 44;

  for (let y = 0; y < TH; y++) {
    for (let x = 0; x < TW; x++) {
      const u = x - tCx, v = y - tCy;
      if (Math.abs(u) > hW || Math.abs(v) > hH) continue;
      // Classic semi-circular ticket stub notches on left and right edges
      if (Math.hypot(u + hW, v) < 12.5 || Math.hypot(u - hW, v) < 12.5) continue;
      // Small rounded corner notches
      if (Math.abs(u) > hW - 4 && Math.abs(v) > hH - 4) continue;

      const i = y * TW + x;
      const dEdgeX = hW - Math.abs(u);
      const dEdgeY = hH - Math.abs(v);
      const dNotch = Math.min(Math.hypot(u + hW, v), Math.hypot(u - hW, v)) - 12.5;
      const borderD = Math.min(dEdgeX, dEdgeY, dNotch);

      if (borderD < 7.5 || (borderD >= 9.5 && borderD < 11.5)) {
        // Ornate double gilded foil border
        const lum = 0.72 - u * 0.004 - v * 0.008 + (borderD < 2.2 ? 0.22 : borderD > 5.8 ? -0.22 : 0);
        tRaw[i] = pick(GOLD, lum, x, y, 0.35);
        tRawMask[i] = 1;
        continue;
      }

      // Rich woven royal-purple holographic ticket interior
      const weave = ((x + y) % 4 === 0 ? 0.04 : 0) + ((x - y + 400) % 5 === 0 ? -0.03 : 0);
      const rad = Math.hypot((u + 4) / 56, v / 34);
      const ang = Math.atan2(v, u + 4);
      const rays = Math.sin(ang * 10) * 0.14;
      const speckle = hash(x, y) > 0.965 ? 0.42 : 0;
      let lum = 0.78 - rad * 0.56 + rays + weave + speckle;
      let c = speckle > 0.3 ? (hash(y, x) > 0.5 ? GOLD[5] : PINK_GLOW) : pick(VIOLET, lum, x, y, 0.48);

      // Tear-off perforation dot line on right side stub (u = 36)
      if (Math.abs(u - 36) <= 1.2 && (Math.abs(v + 30) % 8 < 3.5)) {
        c = OL_GOLD;
      }
      // Subtle diamond ornament inside right stub
      if (Math.abs(u - 48) + Math.abs(v) < 6) {
        c = Math.abs(u - 48) + Math.abs(v) < 3 ? GOLD[5] : GOLD[2];
      }
      // Corner rivets / filigree gold gems
      for (const [cx, cy] of [[-48, -22], [-48, 22], [25, -22], [25, 22]]) {
        if (Math.hypot(u - cx, v - cy) < 2.8) c = GOLD[5];
      }

      // Glowing centerpiece golden five-point star
      if (inPoly(starPts, u, v)) {
        const dStar = Math.hypot(u + 4, v) / 19;
        if (dStar < 0.25) c = WHITE;
        else c = pick(GOLD, 0.94 - (u + 4) * 0.018 - v * 0.022 - dStar * 0.18, x, y, 0.28);
      } else if (inPoly(starPts, u - 1, v) || inPoly(starPts, u + 1, v) || inPoly(starPts, u, v - 1) || inPoly(starPts, u, v + 1)) {
        c = OL_GOLD;
      }

      tRaw[i] = c;
      tRawMask[i] = 1;
    }
  }

  // Selective outline around ticket (+ subtle lower-edge paper thickness)
  for (let y = 1; y < TH - 1; y++) {
    for (let x = 1; x < TW - 1; x++) {
      const i = y * TW + x;
      if (tRawMask[i]) { tBuf[i] = tRaw[i]; tMask[i] = 1; continue; }
      if (tRawMask[i - 1] || tRawMask[i + 1] || tRawMask[i - TW] || tRawMask[i + TW] ||
          (y > 1 && tRawMask[i - TW * 2])) {
        tBuf[i] = OL_GOLD;
        tMask[i] = 2;
      }
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function spark(cx, cy, r, col) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.36) ? WHITE : col;
      putPx(cx + k, cy, c);
      putPx(cx, cy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const ang = -0.50 + Math.sin(t * Math.PI * 2) * 0.085;
    const lift = Math.sin(t * Math.PI * 2 + 0.5) * 3.0;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ox = 82, oy = 82 + lift;
    const sweep = -110 + f * 6.4;
    out.fill(0);

    // Draw subtle dark gold thickness drop edge underneath ticket
    for (let y = 12; y < N - 10; y++) {
      const dy = y - (oy + 5);
      for (let x = 12; x < N - 12; x++) {
        const dx = x - (ox + 2);
        const sx = Math.round(dx * ca + dy * sa + tCx);
        const sy = Math.round(-dx * sa + dy * ca + tCy);
        if (sx >= 0 && sy >= 0 && sx < TW && sy < TH && tMask[sy * TW + sx]) {
          out[y * N + x] = OL_GOLD;
        }
      }
    }

    // Crisp rotated ticket surface + traveling golden foil sheen stripe
    for (let y = 10; y < N - 10; y++) {
      const dy = y - oy;
      for (let x = 10; x < N - 10; x++) {
        const dx = x - ox;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const sx = Math.round(lx + tCx);
        const sy = Math.round(ly + tCy);
        if (sx < 0 || sy < 0 || sx >= TW || sy >= TH) continue;
        const ti = sy * TW + sx;
        const c = tBuf[ti];
        if (!c) continue;
        if (tMask[ti] === 1 && c !== OL_GOLD) {
          const band = Math.abs((lx + ly * 0.55) - sweep);
          if (band < 6.0) out[y * N + x] = WHITE;
          else if (band < 12.5) out[y * N + x] = GOLD[5];
          else out[y * N + x] = c;
        } else {
          out[y * N + x] = c;
        }
      }
    }

    // Twinkling aura stars outside ticket corners
    if (f >= 4 && f <= 14) spark(40, 42 + lift, [0, 2, 4, 6, 7, 5, 4, 2, 1, 0, 0][f - 4], GOLD[5]);
    if (f >= 18 && f <= 28) spark(124, 118 + lift, [0, 2, 3, 5, 6, 5, 3, 2, 1, 0, 0][f - 18], PINK_GLOW);
    if (f >= 10 && f <= 19) spark(114, 34 + lift, [0, 1, 3, 5, 4, 3, 2, 1, 0, 0][f - 10], GOLD[6]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_gacha_ticket_hi;
},
function(){
const gui_stamina_bolt_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_RING = hex("#182138");
  const OL_BOLT = hex("#592c0a");
  const WHITE = hex("#ffffff");
  const STEEL = ["#2c374f", "#455573", "#64789c", "#8fa6c9", "#c2d6f0", "#ebf4ff"].map(hex);
  const CYAN_RING = ["#195f85", "#2892c2", "#47cbf0", "#9eeeff", "#e0fcff"].map(hex);
  const CORE_BG = ["#111c33", "#182c4d", "#1f3f6b", "#2a578a", "#3d78ad"].map(hex);
  const BOLT = ["#8a3808", "#c2580e", "#eb8217", "#ffae24", "#ffd94a", "#fff294", "#fffce0"].map(hex);
  const GOLD = ["#7d4a0c", "#bd7818", "#f0b429", "#ffe275", "#fff7c7"].map(hex);

  const cx = 82, cy = 82;
  const rOut = 61, rIn = 47;

  // Precompute metallic circular energy frame
  const ringBuf = new Uint32Array(N * N);
  const rawBuf = new Uint32Array(N * N);
  const rawMask = new Uint8Array(N * N);

  for (let y = 18; y <= 146; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > rOut) continue;
      const i = y * N + x;
      if (r < rIn) {
        const nr = r / rIn;
        const grain = (hash(x, y) - 0.5) * 0.04;
        const lum = 0.72 - nr * 0.65 + grain;
        rawBuf[i] = pick(CORE_BG, lum, x, y, 0.44);
        rawMask[i] = 1;
        continue;
      }
      const nx = dx / r, ny = dy / r;
      const t = (r - rIn) / (rOut - rIn);
      const bevel = Math.cos((t - 0.5) * Math.PI);
      const dir = -0.58 * nx - 0.68 * ny;
      let lum = 0.36 + dir * 0.38 + bevel * 0.24;
      if (t < 0.22) {
        // glowing energy inner track channel
        rawBuf[i] = CYAN_RING[t < 0.12 ? 3 : 1];
      } else {
        if (t > 0.85) lum -= 0.22;
        rawBuf[i] = pick(STEEL, lum, x, y, 0.38);
      }
      rawMask[i] = 1;
    }
  }

  // 4 cardinal glowing gold energy terminal nodes on frame
  for (const [rx, ry] of [[0, -55], [55, 0], [0, 55], [-55, 0]]) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) continue;
        if (Math.abs(dx) + Math.abs(dy) > 7) continue;
        const i = (cy + ry + dy) * N + (cx + rx + dx);
        const edge = Math.abs(dx) === 5 || Math.abs(dy) === 5 || Math.abs(dx) + Math.abs(dy) === 7;
        rawBuf[i] = edge ? OL_BOLT : pick(GOLD, 0.85 - (dx + dy) * 0.08, cx + rx + dx, cy + ry + dy, 0.2);
      }
    }
  }

  for (let y = 16; y <= 148; y++) {
    const row = y * N;
    for (let x = 16; x <= 148; x++) {
      const i = row + x;
      if (rawMask[i]) { ringBuf[i] = rawBuf[i]; continue; }
      if (rawMask[i - 1] || rawMask[i + 1] || rawMask[i - N] || rawMask[i + N] ||
          rawMask[i - 2] || rawMask[i + 2] || rawMask[i - N * 2] || rawMask[i + N * 2]) {
        ringBuf[i] = OL_RING;
      }
    }
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const baseBolt = [
    [12, -62], [-28, 8], [-2, 8], [-16, 63], [30, -8], [2, -8]
  ];

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function drawArc(x0, y0, x1, y1, jitter, col) {
    const steps = 10;
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const u = s / steps;
      const nx = x0 + (x1 - x0) * u + (s < steps ? Math.sin(s * 2.4 + jitter) * 5.2 : 0);
      const ny = y0 + (y1 - y0) * u + (s < steps ? Math.cos(s * 2.1 + jitter) * 4.5 : 0);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(nx - px), Math.abs(ny - py))));
      for (let i = 0; i <= n; i++) {
        putPx(px + (nx - px) * i / n, py + (ny - py) * i / n, col);
      }
      px = nx; py = ny;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
    const snap = Math.pow(pulse, 2);
    const bScale = 1.0 + snap * 0.065;
    out.set(ringBuf);

    // Expanding glowing cyan energy shock ring inside the frame
    const waveR = 16 + ((t * 2) % 1) * 32;
    const waveCol = waveR < 34 ? CYAN_RING[4] : CYAN_RING[2];
    for (let y = cy - 46; y <= cy + 46; y++) {
      for (let x = cx - 46; x <= cx + 46; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < 45 && Math.abs(d - waveR) < 1.8) out[y * N + x] = waveCol;
        if (d > 46.5 && d < 50.0) {
          out[y * N + x] = snap > 0.5 ? CYAN_RING[4] : CYAN_RING[2];
        }
      }
    }

    // Scaled bold yellow-orange faceted lightning bolt
    const pts = baseBolt.map(([px, py]) => [cx + px * bScale, cy + py * bScale]);
    // Crisp dark shadow behind bolt
    const shdPts = pts.map(([px, py]) => [px + 4, py + 4]);
    for (let y = 18; y <= 148; y++) {
      for (let x = 44; x <= 122; x++) {
        if (inPoly(shdPts, x, y) && out[y * N + x]) {
          out[y * N + x] = ((out[y * N + x] & 0x00fcfcfc) >>> 1) | 0xff000000;
        }
      }
    }

    // Vertical energy sweep running down the bolt face
    const bandY = 16 + ((f * 5.2) % 140);
    for (let y = 14; y <= 150; y++) {
      for (let x = 42; x <= 124; x++) {
        if (inPoly(pts, x, y)) {
          const rx = x - cx, ry = y - cy;
          // Faceted bevel brightness (bright upper-left ridge, rich fiery orange lower-right)
          let lum = 0.86 - rx * 0.011 - ry * 0.008;
          if (Math.abs(y - bandY) < 9) lum += 0.34;
          if (rx < -4 && ry < 10) lum += 0.14;
          if (snap > 0.7 && Math.abs(rx) < 6 && Math.abs(ry) < 28) {
            out[y * N + x] = WHITE;
          } else {
            out[y * N + x] = lum > 0.96 ? WHITE : pick(BOLT, lum, x, y, 0.32);
          }
        } else if (
          inPoly(pts, x - 2, y) || inPoly(pts, x + 2, y) || inPoly(pts, x, y - 2) || inPoly(pts, x, y + 2) ||
          inPoly(pts, x - 1, y - 1) || inPoly(pts, x + 1, y + 1)
        ) {
          putPx(x, y, OL_BOLT);
        }
      }
    }

    // Crackling outer mini lightning arcs popping on beat
    const arcSeed = Math.floor(f / 3);
    if (f % 6 < 4) {
      drawArc(cx - 28, cy - 18, cx - 50, cy - 36, arcSeed * 1.7, f % 2 ? WHITE : CYAN_RING[3]);
      drawArc(cx + 28, cy + 16, cx + 48, cy + 32, arcSeed * 2.3, f % 2 ? CYAN_RING[4] : GOLD[3]);
    }
    if ((f + 3) % 6 < 4) {
      drawArc(cx + 24, cy - 26, cx + 46, cy - 42, arcSeed * 3.1, GOLD[4]);
    }

    // Outer frame pulsing rim flash
    if (snap > 0.65) {
      for (const [rx, ry] of [[0, -55], [55, 0], [0, 55], [-55, 0]]) {
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          putPx(cx + rx + dx, cy + ry + dy, WHITE);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_stamina_bolt_hi;
},
function(){
const gui_friend_heart_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_GOLD = hex("#4d2a0a");
  const OL_HEART = hex("#421022");
  const WHITE = hex("#ffffff");
  const GOLD = ["#703f0a", "#a36112", "#d99420", "#ffc942", "#ffe680", "#fff7c7"].map(hex);
  const HEART_L = ["#6b1634", "#9e2348", "#d43b64", "#f56789", "#ff9cb3", "#ffd6e0"].map(hex);
  const HEART_R = ["#590d1f", "#8a152e", "#bd2039", "#e63549", "#ff6673", "#ffabb0"].map(hex);

  const cx = 82, cy = 82;

  // Precompute radiant golden halo ring surrounding the pair of hearts
  const haloBuf = new Uint32Array(N * N);
  const rawHalo = new Uint32Array(N * N);
  const rawMask = new Uint8Array(N * N);

  for (let y = 14; y <= 150; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r < 51.5 || r > 63.0) continue;
      const i = y * N + x;
      const nx = dx / r, ny = dy / r;
      const t = (r - 51.5) / 11.5;
      const bevel = Math.cos((t - 0.5) * Math.PI);
      const dir = -0.58 * nx - 0.68 * ny;
      let lum = 0.42 + dir * 0.34 + bevel * 0.28;
      if (t > 0.35 && t < 0.65 && dir > 0.6) lum += 0.24;
      rawHalo[i] = pick(GOLD, lum, x, y, 0.38);
      rawMask[i] = 1;
    }
  }
  for (let y = 12; y <= 152; y++) {
    const row = y * N;
    for (let x = 12; x <= 152; x++) {
      const i = row + x;
      if (rawMask[i]) { haloBuf[i] = rawHalo[i]; continue; }
      if (rawMask[i - 1] || rawMask[i + 1] || rawMask[i - N] || rawMask[i + N] ||
          rawMask[i - 2] || rawMask[i + 2] || rawMask[i - N * 2] || rawMask[i + N * 2]) {
        haloBuf[i] = OL_GOLD;
      }
    }
  }

  // Smooth implicit heart SDF for plump glossy shading
  function heartField(u, v) {
    // Classic smooth rounded heart centered at (0,0), slightly plump lobes
    const a = u * u + Math.pow(v - Math.pow(Math.abs(u), 0.66) * 0.62, 2);
    return a - 0.72;
  }

  const hBuf = new Uint32Array(N * N);
  const hMask = new Uint8Array(N * N);

  function stampHeart(hx, hy, sc, ramp, shadowOver) {
    hBuf.fill(0);
    hMask.fill(0);
    const R = Math.ceil(sc * 1.45);
    for (let y = Math.floor(hy - R); y <= Math.ceil(hy + R); y++) {
      if (y < 6 || y >= N - 6) continue;
      for (let x = Math.floor(hx - R); x <= Math.ceil(hx + R); x++) {
        if (x < 6 || x >= N - 6) continue;
        const u = (x - hx) / sc;
        const v = -(y - hy) / sc + 0.14;
        const d = heartField(u, v);
        if (d <= 0) {
          const i = y * N + x;
          const depth = clamp(-d / 0.72, 0, 1);
          const nz = Math.sqrt(depth);
          let lum = 0.24 + 0.66 * Math.max(0, -0.45 * u + 0.50 * v + 0.65 * nz);
          // Soft bottom rim light reflection
          if (v < -0.35 && depth < 0.28) lum += 0.18;
          // Glossy curved specular highlight on upper-left lobe
          const spD = Math.hypot((u + 0.42) / 0.26, (v - 0.36) / 0.18);
          if (spD < 0.85) hBuf[i] = WHITE;
          else if (Math.hypot((u + 0.16) / 0.11, (v - 0.50) / 0.11) < 0.9) hBuf[i] = WHITE;
          else hBuf[i] = pick(ramp, lum, x, y, 0.44);
          hMask[i] = 1;
        }
      }
    }
    if (shadowOver) {
      for (let y = 16; y < N - 16; y++) {
        for (let x = 16; x < N - 16; x++) {
          const i = y * N + x;
          if (hMask[i]) {
            const si = (y + 3) * N + (x - 3);
            if (out[si] && out[si] !== OL_HEART && out[si] !== OL_GOLD) {
              out[si] = ((out[si] & 0x00fcfcfc) >>> 1) | 0xff000000;
            }
          }
        }
      }
    }
    for (let y = 8; y < N - 8; y++) {
      const row = y * N;
      for (let x = 8; x < N - 8; x++) {
        const i = row + x;
        if (hMask[i]) { out[i] = hBuf[i]; continue; }
        if (hMask[i - 1] || hMask[i + 1] || hMask[i - N] || hMask[i + N] ||
            hMask[i - 2] || hMask[i + 2] || hMask[i - N * 2] || hMask[i + N * 2]) {
          out[i] = OL_HEART;
        }
      }
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function spark(sx, sy, r, col) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.36) ? WHITE : col;
      putPx(sx + k, sy, c);
      putPx(sx, sy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    out.set(haloBuf);

    // Orbiting bright gleam dots tracing along the golden halo ring
    for (let k = 0; k < 2; k++) {
      const a = t * Math.PI * 2 + k * Math.PI - 0.8;
      const gx = Math.round(cx + Math.cos(a) * 57.2);
      const gy = Math.round(cy + Math.sin(a) * 57.2);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) putPx(gx + dx, gy + dy, dx * dx + dy * dy <= 2 ? WHITE : GOLD[5]);
      }
    }

    // Two hearts bouncing alternately with friendly playful spring
    const pL = Math.max(0, Math.sin(t * Math.PI * 2));
    const pR = Math.max(0, Math.sin((t + 0.5) * Math.PI * 2));
    const sL = 29 + pL * 3.8;
    const yL = 90 - Math.round(pL * 5.0);
    const sR = 35 + pR * 4.4;
    const yR = 80 - Math.round(pR * 5.5);

    // Draw smaller pink-red heart nestled on left behind, then larger crimson heart right
    stampHeart(59, yL, sL, HEART_L, false);
    stampHeart(97, yR, sR, HEART_R, true);

    // Twinkling warm golden sparkles
    if (f >= 3 && f <= 13) spark(48, 58, [0, 2, 4, 6, 7, 5, 4, 2, 1, 0, 0][f - 3], GOLD[5]);
    if (f >= 18 && f <= 28) spark(120, 48, [0, 2, 4, 6, 7, 5, 4, 2, 1, 0, 0][f - 18], WHITE);
    if (f >= 11 && f <= 19) spark(86, 128, [0, 1, 3, 5, 4, 3, 2, 1, 0][f - 11], GOLD[4]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_friend_heart_hi;
},
function(){
const gui_craft_hammer_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_GEAR = hex("#38210f");
  const OL_STEEL = hex("#1f2638");
  const OL_WOOD = hex("#361a10");
  const WHITE = hex("#ffffff");
  const GEAR = ["#4f2f12", "#75481a", "#a36824", "#d18f32", "#f0ba4d", "#ffe085"].map(hex);
  const WOOD = ["#472210", "#6e3819", "#945022", "#ba6e34", "#d9924c", "#edb677"].map(hex);
  const STEEL = ["#364054", "#546380", "#7687a6", "#9eb0cf", "#c7d4eb", "#ebf2ff", "#ffffff"].map(hex);

  const cx = 82, cy = 82;

  // Build tools sprite once (crossed wrench behind/left-bottom to right-top, wood hammer front/left-top to right-bottom)
  const toolBuf = new Uint32Array(N * N);
  const toolTag = new Uint8Array(N * N); // 1=wood, 2=steel
  const tmpBuf = new Uint32Array(N * N);
  const tmpMask = new Uint8Array(N * N);

  function flushTool(olCol, tagVal) {
    for (let y = 10; y < N - 10; y++) {
      const row = y * N;
      for (let x = 10; x < N - 10; x++) {
        const i = row + x;
        if (tmpMask[i]) {
          toolBuf[i] = tmpBuf[i];
          toolTag[i] = tmpMask[i] === 2 ? 2 : tagVal;
          continue;
        }
        let hit = false;
        for (let k = 1; k <= 2; k++) {
          if (tmpMask[i - k] || tmpMask[i + k] || tmpMask[i - k * N] || tmpMask[i + k * N]) { hit = true; break; }
        }
        if (hit && !toolBuf[i]) { toolBuf[i] = olCol; toolTag[i] = 9; }
        else if (hit && (tmpMask[i - 1] || tmpMask[i + 1] || tmpMask[i - N] || tmpMask[i + N])) {
          toolBuf[i] = olCol; toolTag[i] = 9;
        }
      }
    }
    tmpBuf.fill(0);
    tmpMask.fill(0);
  }

  // 1) Forged steel open-end wrench (running from bottom-left to top-right, tilted +45deg)
  const wa = -Math.PI * 0.25;
  const wax = Math.cos(wa), way = Math.sin(wa);
  const wnx = -way, wny = wax;
  for (let y = 20; y <= 144; y++) {
    for (let x = 20; x <= 144; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * wax + dy * way; // -46..+46 along wrench
      const v = dx * wnx + dy * wny;
      const i = y * N + x;

      // Central handle shaft with recessed stamped channel
      if (Math.abs(u) <= 37 && Math.abs(v) <= 7.2) {
        const nv = v / 7.2;
        const channel = Math.abs(v) < 3.0 && Math.abs(u) < 28 ? -0.22 : 0;
        const lum = 0.62 - nv * 0.32 + channel + (hash(x, y) - 0.5) * 0.04;
        tmpBuf[i] = pick(STEEL, lum, x, y, 0.35);
        tmpMask[i] = 2;
      }
      // Upper-right C-shaped open jaw
      const dTop = Math.hypot(u - 39, v);
      if (dTop <= 17.5) {
        // Cut crisp diagonal wrench jaw slot
        const su = u - 46, sv = v + 2;
        if (Math.abs(sv) > 6.4 || su < -5.5) {
          const lum = 0.64 - (v / 17.5) * 0.38 + (dTop > 13.5 ? 0.14 : 0) + (hash(x, y) - 0.5) * 0.04;
          tmpBuf[i] = pick(STEEL, lum, x, y, 0.36);
          tmpMask[i] = 2;
        }
      }
      // Lower-left smaller box/open wrench tail jaw
      const dBot = Math.hypot(u + 39, v);
      if (dBot <= 14.0) {
        const su = u + 45, sv = v - 1.5;
        if (Math.abs(sv) > 5.0 || su > 4.5) {
          const lum = 0.58 - (v / 14.0) * 0.34 + (dBot > 10.5 ? 0.12 : 0);
          tmpBuf[i] = pick(STEEL, lum, x, y, 0.36);
          tmpMask[i] = 2;
        }
      }
    }
  }
  flushTool(OL_STEEL, 2);

  // 2) Wooden-handled blacksmith hammer (running from top-left to bottom-right)
  const ha = Math.PI * 0.25;
  const hax = Math.cos(ha), hay = Math.sin(ha);
  const hnx = -hay, hny = hax;
  for (let y = 20; y <= 144; y++) {
    for (let x = 20; x <= 144; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * hax + dy * hay; // along hammer (-42 head .. +50 tail)
      const v = dx * hnx + dy * hny;
      const i = y * N + x;

      // Turned oak wood handle with authentic longitudinal wood grain fibers
      if (u >= -42 && u <= 49) {
        const halfW = u > 24 ? 7.6 - (u - 24) * 0.02 : 6.4;
        if (Math.abs(v) <= halfW && !(u > 44 && Math.hypot(u - 44, v) > halfW)) {
          const nv = v / halfW;
          const grain = Math.sin(v * 2.2 + Math.sin(u * 0.15) * 1.4) * 0.12;
          const nz = Math.sqrt(Math.max(0, 1 - nv * nv));
          let lum = 0.28 + 0.58 * Math.max(0, -0.58 * nv + 0.78 * nz) + grain;
          // Leather grip wrap rings near bottom end
          if (u > 30 && u < 44 && Math.floor(u / 3.5) % 2 === 0) lum -= 0.14;
          tmpBuf[i] = pick(WOOD, lum, x, y, 0.42);
          tmpMask[i] = 1;
        }
      }
    }
  }
  // Heavy forged steel hammer head perpendicular at u = -34
  for (let y = 16; y <= 98; y++) {
    for (let x = 16; x <= 98; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * hax + dy * hay + 33; // centered at 0 on head
      const v = dx * hnx + dy * hny; // -26 (peen/claw side) .. +26 (flat strike face)
      const i = y * N + x;
      if (Math.abs(v) <= 24.5) {
        // Flared striking face (+v) & tapered wedge peen (-v)
        let hw = 10.6;
        if (v > 14) hw = 10.6 + (v - 14) * 0.16;
        else if (v < -8) hw = 10.6 - ((-8 - v) / 16.5) * 4.8;
        else hw = 11.4; // thick neck collar around shaft eye
        if (Math.abs(u) <= hw) {
          const nu = u / hw;
          const micro = (hash(x, y) - 0.5) * 0.06;
          let lum = 0.62 - nu * 0.34 - v * 0.008 + micro;
          if (Math.abs(v) > 21) lum += 0.18; // bright polished face chamfer
          if (nu < -0.55) lum += 0.20;
          if (nu > 0.55) lum -= 0.22;
          tmpBuf[i] = pick(STEEL, lum, x, y, 0.38);
          tmpMask[i] = 2;
        }
      }
    }
  }
  flushTool(OL_WOOD, 1);

  // Build crisp sheen lookup for metallic tool surfaces
  const sheenIdx = [];
  const sheenPos = [];
  for (let y = 14; y < N - 14; y++) {
    const row = y * N;
    for (let x = 14; x < N - 14; x++) {
      if (toolTag[row + x] === 2) {
        sheenIdx.push(row + x);
        sheenPos.push(x * 0.72 + y * 0.69);
      }
    }
  }

  // Dynamic gear renderer buffer
  const gearMask = new Uint8Array(N * N);
  const gearCol = new Uint32Array(N * N);

  function renderGear(theta) {
    gearMask.fill(0);
    const teeth = 10;
    const step = (Math.PI * 2) / teeth;
    for (let y = 12; y <= 152; y++) {
      for (let x = 12; x <= 152; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 66 || r < 34) continue;
        const a = Math.atan2(dy, dx) - theta;
        const ph = (((a % step) + step) % step) / step; // 0..1 per tooth
        // Crisp trapezoidal cog tooth silhouette
        let rEdge = 53.0;
        if (ph < 0.18) rEdge = 53.0;
        else if (ph < 0.28) rEdge = 53.0 + ((ph - 0.18) / 0.10) * 11.5;
        else if (ph < 0.60) rEdge = 64.5;
        else if (ph < 0.70) rEdge = 64.5 - ((ph - 0.60) / 0.10) * 11.5;
        else rEdge = 53.0;

        if (r <= rEdge) {
          const i = y * N + x;
          const nx = dx / r, ny = dy / r;
          const dir = -0.58 * nx - 0.68 * ny;
          const bevel = (r > rEdge - 3.0) ? (dir > -0.15 ? 0.22 : -0.24) : (r < 38.0 ? -0.18 : 0);
          const oil = (hash(x, y) - 0.5) * 0.05;
          let lum = 0.48 + dir * 0.32 + bevel + oil;
          // Recessed milled spoke groove track
          if (r > 40 && r < 49) lum -= 0.16;
          gearCol[i] = pick(GEAR, lum, x, y, 0.42);
          gearMask[i] = 1;
        }
      }
    }
    // Draw selective dark bronze gear outline + body
    for (let y = 10; y <= 154; y++) {
      const row = y * N;
      for (let x = 10; x <= 154; x++) {
        const i = row + x;
        if (gearMask[i]) { out[i] = gearCol[i]; continue; }
        if (gearMask[i - 1] || gearMask[i + 1] || gearMask[i - N] || gearMask[i + N] ||
            gearMask[i - 2] || gearMask[i + 2] || gearMask[i - N * 2] || gearMask[i + N * 2]) {
          out[i] = OL_GEAR;
        }
      }
    }
    // 5 rotating rivets on the cog rim
    for (let k = 0; k < 5; k++) {
      const a = theta + k * (Math.PI * 2 / 5);
      const rx = Math.round(cx + Math.cos(a) * 44.5);
      const ry = Math.round(cy + Math.sin(a) * 44.5);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.8) continue;
        out[(ry + dy) * N + (rx + dx)] = d > 2.0 ? OL_GEAR : dx + dy < 0 ? GEAR[5] : GEAR[1];
      }
    }
  }

  function spark(sx, sy, r) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.4) ? WHITE : GEAR[5];
      if (sx + k >= 4 && sx + k < N - 4) out[sy * N + sx + k] = c;
      if (sy + k >= 4 && sy + k < N - 4) out[(sy + k) * N + sx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    // Rotate exactly 1 tooth pitch (2*PI/10) across 36 frames = silky continuous seamless loop!
    const theta = t * (Math.PI * 2 / 10);
    out.fill(0);

    renderGear(theta);

    // Subtle tool drop shadow cast onto rotating gear
    for (let y = 14; y < N - 16; y++) {
      for (let x = 14; x < N - 16; x++) {
        if (toolTag[y * N + x]) {
          const si = (y + 3) * N + (x + 3);
          if (out[si] && out[si] !== OL_GEAR) {
            out[si] = ((out[si] & 0x00fcfcfc) >>> 1) | 0xff000000;
          }
        }
      }
    }

    // Blit crossed hammer & wrench
    for (let y = 10; y < N - 10; y++) {
      const row = y * N;
      for (let x = 10; x < N - 10; x++) {
        const i = row + x;
        if (toolBuf[i]) out[i] = toolBuf[i];
      }
    }

    // Metallic diagonal sheen passing across forged steel hammer head & wrench jaws
    const sweep = 24 + f * 6.6;
    for (let k = 0; k < sheenIdx.length; k++) {
      const d = Math.abs(sheenPos[k] - sweep);
      if (d < 4.5) out[sheenIdx[k]] = WHITE;
      else if (d < 9.0) out[sheenIdx[k]] = STEEL[5];
    }

    // Forge glint sparks on hammer & wrench
    if (f >= 6 && f <= 15) spark(44, 48, [0, 2, 4, 6, 7, 5, 4, 2, 1, 0][f - 6]);
    if (f >= 20 && f <= 29) spark(114, 48, [0, 2, 3, 5, 6, 4, 3, 2, 1, 0][f - 20]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_craft_hammer_hi;
},
function(){
const gui_sound_bgm_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_RING = hex("#141a33");
  const OL_NOTE = hex("#123052");
  const WHITE = hex("#ffffff");
  const BEZEL = ["#26304d", "#3d4d73", "#5c719e", "#88a0cc", "#bfd2f0", "#ebf3ff"].map(hex);
  const DISC = ["#121a38", "#18264f", "#1f356b", "#29478a", "#3a61ad"].map(hex);
  const AQUA = ["#1a6096", "#2388cc", "#3db8f2", "#75deff", "#bdf4ff", "#e8fbff"].map(hex);
  const WAVE = ["#2478b8", "#4ab8f5", "#9ce8ff", "#e6fbff"].map(hex);

  const cx = 82, cy = 82;
  const rOut = 63.0, rIn = 50.0;

  // Precompute glossy recessed round sound button
  const btnBuf = new Uint32Array(N * N);
  const rawBuf = new Uint32Array(N * N);
  const rawMask = new Uint8Array(N * N);

  for (let y = 16; y <= 148; y++) {
    for (let x = 16; x <= 148; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > rOut) continue;
      const i = y * N + x;
      if (r < rIn) {
        const nr = r / rIn;
        const grooves = Math.sin(r * 1.15) * 0.04;
        const grain = (hash(x, y) - 0.5) * 0.03;
        let lum = 0.62 - nr * 0.48 - dy * 0.004 + grooves + grain;
        // Soft glossy upper dome sheen on button face
        if (dy < -8 && nr < 0.88) lum += 0.14 * (1 - nr);
        if (nr > 0.90) lum -= 0.22; // recessed inner shadow ring
        rawBuf[i] = pick(DISC, lum, x, y, 0.42);
        rawMask[i] = 1;
        continue;
      }
      const nx = dx / r, ny = dy / r;
      const t = (r - rIn) / (rOut - rIn);
      const bevel = Math.cos((t - 0.5) * Math.PI);
      const dir = -0.58 * nx - 0.68 * ny;
      let lum = 0.36 + dir * 0.36 + bevel * 0.24;
      if (t < 0.14) lum = dir > -0.1 ? 0.92 : 0.12;
      else if (t > 0.85) lum -= 0.24;
      rawBuf[i] = pick(BEZEL, lum, x, y, 0.38);
      rawMask[i] = 1;
    }
  }
  // Curved specular glass button edge arc
  for (let a = 3.55; a <= 4.35; a += 0.03) {
    rawBuf[Math.round(cy + Math.sin(a) * 56.5) * N + Math.round(cx + Math.cos(a) * 56.5)] = WHITE;
  }

  for (let y = 14; y <= 150; y++) {
    const row = y * N;
    for (let x = 14; x <= 150; x++) {
      const i = row + x;
      if (rawMask[i]) { btnBuf[i] = rawBuf[i]; continue; }
      if (rawMask[i - 1] || rawMask[i + 1] || rawMask[i - N] || rawMask[i + N] ||
          rawMask[i - 2] || rawMask[i + 2] || rawMask[i - N * 2] || rawMask[i + N * 2]) {
        btnBuf[i] = OL_RING;
      }
    }
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // Build crisp beamed eighth notes sprite in local buffer for fast crisp bounce transform
  const NW = 96, NH = 100;
  const nRaw = new Uint32Array(NW * NH);
  const nMask = new Uint8Array(NW * NH);
  const nBuf = new Uint32Array(NW * NH);
  const nOx = 48, nOy = 50;

  // Note heads (tilted ovals): left lower-left, right slightly higher-right
  function drawHead(hx, hy) {
    const ca = Math.cos(-0.34), sa = Math.sin(-0.34);
    for (let y = Math.floor(hy - 16); y <= Math.ceil(hy + 16); y++) {
      for (let x = Math.floor(hx - 18); x <= Math.ceil(hx + 18); x++) {
        const dx = x - hx, dy = y - hy;
        const u = (dx * ca + dy * sa) / 14.5;
        const v = (-dx * sa + dy * ca) / 10.6;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let lum = 0.28 + 0.68 * Math.max(0, -0.45 * u - 0.55 * v + 0.68 * z);
          if (Math.hypot(u + 0.36, v + 0.30) < 0.32) nRaw[y * NW + x] = WHITE;
          else nRaw[y * NW + x] = pick(AQUA, lum, x, y, 0.35);
          nMask[y * NW + x] = 1;
        }
      }
    }
  }

  // Two vertical stems
  for (let y = 21; y <= 67; y++) {
    for (let x = 35; x <= 42; x++) {
      const u = (x - 35) / 7;
      nRaw[y * NW + x] = pick(AQUA, 0.85 - u * 0.48, x, y, 0.25);
      nMask[y * NW + x] = 1;
    }
  }
  for (let y = 13; y <= 59; y++) {
    for (let x = 72; x <= 79; x++) {
      const u = (x - 72) / 7;
      nRaw[y * NW + x] = pick(AQUA, 0.85 - u * 0.48, x, y, 0.25);
      nMask[y * NW + x] = 1;
    }
  }
  // Slanted upper thick connecting beam + parallel lower secondary highlight bar
  const beamPts = [[35, 20], [79, 10], [79, 24], [35, 34]];
  for (let y = 8; y <= 36; y++) {
    for (let x = 34; x <= 80; x++) {
      if (!inPoly(beamPts, x, y)) continue;
      const topY = 20 + (x - 35) / 44 * (-10);
      const v = (y - topY) / 14;
      let lum = 0.90 - v * 0.48 - ((x - 35) / 44) * 0.10;
      if (v < 0.22) nRaw[y * NW + x] = WHITE;
      else nRaw[y * NW + x] = pick(AQUA, lum, x, y, 0.25);
      nMask[y * NW + x] = 1;
    }
  }
  // Subtle lower accent double-stripe notch on beam
  const beam2 = [[35, 36], [79, 26], [79, 32], [35, 42]];
  for (let y = 24; y <= 44; y++) {
    for (let x = 34; x <= 80; x++) {
      if (!inPoly(beam2, x, y)) continue;
      nRaw[y * NW + x] = y < 38 ? AQUA[4] : AQUA[2];
      nMask[y * NW + x] = 1;
    }
  }

  drawHead(29, 71);
  drawHead(66, 63);

  for (let y = 2; y < NH - 2; y++) {
    for (let x = 2; x < NW - 2; x++) {
      const i = y * NW + x;
      if (nMask[i]) { nBuf[i] = nRaw[i]; continue; }
      if (nMask[i - 1] || nMask[i + 1] || nMask[i - NW] || nMask[i + NW] ||
          nMask[i - 2] || nMask[i + 2] || nMask[i - NW * 2] || nMask[i + NW * 2]) {
        nBuf[i] = OL_NOTE;
      }
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function drawSoundArc(side, rad, span, col) {
    for (let a = -span; a <= span; a += 0.04) {
      const ax = cx + side * Math.cos(a) * rad;
      const ay = cy + Math.sin(a) * rad;
      putPx(ax, ay, col);
      putPx(ax + side, ay, col);
      if (Math.abs(a) < span * 0.6) putPx(ax, ay - 1, WHITE);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    // Two bouncy musical beats per loop!
    const beat = Math.abs(Math.sin(t * Math.PI * 2));
    const lift = Math.round(beat * 5.0);
    const tilt = Math.sin(t * Math.PI * 2) * 0.095;
    const sx = 1.0 + (beat < 0.16 ? 0.05 : -0.02 * beat);
    const sy = 1.0 + (beat < 0.16 ? -0.05 : 0.04 * beat);
    out.set(btnBuf);

    // Pulsing rhythmic sound waves framing both sides inside the disc
    for (let w = 0; w < 2; w++) {
      const phase = (t * 2 + w * 0.5) % 1;
      const r = 34 + phase * 14;
      const col = phase < 0.45 ? WAVE[3] : phase < 0.78 ? WAVE[2] : WAVE[1];
      drawSoundArc(-1, r, 0.42, col);
      drawSoundArc(1, r, 0.42, col);
    }

    // Drop shadow beneath dancing note
    const ca = Math.cos(-tilt), sa = Math.sin(-tilt);
    const invX = 1 / sx, invY = 1 / sy;
    for (let y = 26; y <= 140; y++) {
      const dy = (y - (cy + 8)) * invY;
      for (let x = 26; x <= 140; x++) {
        const dx = (x - (cx + 4)) * invX;
        const nx = Math.round(dx * ca - dy * sa + nOx);
        const ny = Math.round(dx * sa + dy * ca + nOy);
        if (nx >= 0 && ny >= 0 && nx < NW && ny < NH && nBuf[ny * NW + nx]) {
          if (out[y * N + x] && out[y * N + x] !== OL_RING) {
            out[y * N + x] = ((out[y * N + x] & 0x00fcfcfc) >>> 1) | 0xff000000;
          }
        }
      }
    }

    // Crisp beamed eighth notes dancing up and down
    const nyCenter = cy - lift + 1;
    for (let y = 20; y <= 142; y++) {
      const dy = (y - nyCenter) * invY;
      for (let x = 22; x <= 142; x++) {
        const dx = (x - (cx - 2)) * invX;
        const nx = Math.round(dx * ca - dy * sa + nOx);
        const ny = Math.round(dx * sa + dy * ca + nOy);
        if (nx >= 0 && ny >= 0 && nx < NW && ny < NH) {
          const c = nBuf[ny * NW + nx];
          if (c) out[y * N + x] = c;
        }
      }
    }

    // Sparkling music beat dots rising on the rim
    if (f % 18 < 9) {
      const r = [0, 2, 3, 4, 3, 2, 1, 0, 0][f % 18];
      for (let k = -r; k <= r; k++) {
        putPx(120 + k, 44, WHITE);
        putPx(120, 44 + k, WAVE[2]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_sound_bgm_hi;
},
function(){
const fx_water_splash_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_WATER = hex("#14305c");
  const WHITE = hex("#ffffff");
  const WATER = ["#12417d", "#1b67ad", "#2891d6", "#4dbcf0", "#82ddff", "#bcf0ff", "#ebfbff"].map(hex);

  const layerBuf = new Uint32Array(N * N);
  const layerMask = new Uint8Array(N * N);

  function flushLayer(thick) {
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (layerMask[i]) { out[i] = layerBuf[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layerMask[i - k] || layerMask[i + k] || layerMask[i - k * N] || layerMask[i + k * N]) {
            hit = true; break;
          }
        }
        if (hit) out[i] = OL_WATER;
      }
    }
    layerBuf.fill(0);
    layerMask.fill(0);
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.max(6, Math.floor(cy - ry - 1)); y <= Math.min(N - 7, Math.ceil(cy + ry + 1)); y++) {
      for (let x = Math.max(6, Math.floor(cx - rx - 1)); x <= Math.min(N - 7, Math.ceil(cx + rx + 1)); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const c = fn(x, y, u, v, d2);
          if (c) { layerBuf[y * N + x] = c; layerMask[y * N + x] = 1; }
        }
      }
    }
  }

  // Draw a sweeping tapered curved wave plume (quadratic Bezier ribbon)
  function drawPlume(x0, y0, cx0, cy0, x1, y1, wBase, wTip, brightBias) {
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const mt = 1 - u;
      const px = mt * mt * x0 + 2 * mt * u * cx0 + u * u * x1;
      const py = mt * mt * y0 + 2 * mt * u * cy0 + u * u * y1;
      // Waist tapers gracefully, then flares into a curling crest bulb at the tip!
      const bulb = u > 0.72 ? Math.sin((u - 0.72) / 0.28 * Math.PI) * 3.8 : 0;
      const w = wBase * (1 - u * 0.62) + wTip * u + bulb;
      const r2 = w * w;
      for (let y = Math.max(8, Math.floor(py - w - 1)); y <= Math.min(N - 9, Math.ceil(py + w + 1)); y++) {
        for (let x = Math.max(8, Math.floor(px - w - 1)); x <= Math.min(N - 9, Math.ceil(px + w + 1)); x++) {
          const dx = x - px, dy = y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 <= r2) {
            const nd = Math.sqrt(d2) / Math.max(w, 0.5);
            const lit = clamp(0.24 + u * 0.68 + brightBias - (dx / Math.max(w, 0.5)) * 0.22 - (dy / Math.max(w, 0.5)) * 0.24 + (1 - nd) * 0.14, 0, 1);
            const c = u > 0.76 || lit > 0.90 ? WHITE : pick(WATER, lit, x, y, 0.34);
            const i = y * N + x;
            // Preserve crisp bright highlight crest when overlapping earlier plumes
            if (!layerMask[i] || u > 0.65 || layerBuf[i] !== WHITE) {
              layerBuf[i] = c;
              layerMask[i] = 1;
            }
          }
        }
      }
    }
  }

  function drop(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.max(7, Math.floor(cy - R)); y <= Math.min(N - 8, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(7, Math.floor(cx - R)); x <= Math.min(N - 8, Math.ceil(cx + R)); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const pinch = v < 0 ? 1 + v * 0.56 : 1;
        if (pinch > 0.08 && (u / pinch) * (u / pinch) + v * v <= 1.0) {
          let lum = 0.62 - u * 0.30 - v * 0.42;
          let c = lum > 0.86 ? WHITE : pick(WATER, lum, x, y, 0.28);
          if (Math.hypot(u + 0.24, v - 0.15) < 0.26) c = WHITE;
          layerBuf[y * N + x] = c;
          layerMask[y * N + x] = 1;
        }
      }
    }
  }

  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      if (cx + k >= 4 && cx + k < N - 4) out[cy * N + cx + k] = WHITE;
      if (cy + k >= 4 && cy + k < N - 4) out[(cy + k) * N + cx] = WHITE;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const cx = 82, by = 112;
    const wave = Math.sin(t * Math.PI * 2) * 5.0;
    const exp = 1.0 + Math.sin(t * Math.PI * 2) * 0.05;
    out.fill(0);

    // 1) Recessed wide oval splash basin
    ell(cx, by + 2, 46 * exp, 19 * exp, (x, y, u, v, d2) => {
      if (d2 > 0.72) return pick(WATER, 0.78 - v * 0.22, x, y, 0.3);
      if (d2 > 0.42) return v < 0 ? WATER[0] : WATER[1];
      return pick(WATER, 0.40 + (1 - d2) * 0.30, x, y, 0.35);
    });
    // Crisp concentric inner ripple ring
    ell(cx, by + 2, 31 * exp, 12 * exp, (x, y, u, v, d2) => (d2 > 0.65 && d2 < 0.90 ? WHITE : 0));

    // Continuous scalloped splash crown wall behind curling tongues
    for (let i = -36; i <= 36; i += 2) {
      const u = i / 36;
      const wallH = (26 - Math.abs(u) * 8) + Math.sin(u * 10 + t * Math.PI * 2) * 4.5;
      const wx = cx + i * exp;
      for (let y = Math.round(by - wallH); y <= by + 6; y++) {
        const ry = (by + 6 - y) / Math.max(1, wallH + 6);
        const lit = 0.20 + ry * 0.52 + Math.sin(u * 9) * 0.12;
        layerBuf[y * N + Math.round(wx)] = pick(WATER, lit, wx, y, 0.34);
        layerMask[y * N + Math.round(wx)] = 1;
        layerBuf[y * N + Math.round(wx + 1)] = pick(WATER, lit, wx + 1, y, 0.34);
        layerMask[y * N + Math.round(wx + 1)] = 1;
      }
    }

    // 5 sweeping outward-curling liquid crown plumes
    drawPlume(cx - 29 * exp, by + 2, cx - 40 * exp, by - 26 + wave * 0.6, cx - 51 * exp, by - 36 + wave, 14.0, 5.0, -0.04);
    drawPlume(cx - 17 * exp, by + 1, cx - 24 * exp, by - 36 - wave * 0.4, cx - 33 * exp, by - 54 - wave * 0.7, 13.0, 4.8, 0.02);
    drawPlume(cx,            by,     cx + Math.sin(t * Math.PI * 2) * 4, by - 34, cx + Math.sin(t * Math.PI * 2) * 6, by - 58 + wave * 0.6, 14.5, 5.2, 0.06);
    drawPlume(cx + 17 * exp, by + 1, cx + 24 * exp, by - 36 + wave * 0.4, cx + 33 * exp, by - 54 + wave * 0.7, 13.0, 4.8, 0.02);
    drawPlume(cx + 29 * exp, by + 2, cx + 40 * exp, by - 26 - wave * 0.6, cx + 51 * exp, by - 36 - wave, 14.0, 5.0, -0.04);

    // Front curling frothy splash crest skirt
    ell(cx, by + 9, 45 * exp, 16.5 * exp, (x, y, u, v, d2) => {
      if (v < -0.18) return 0;
      if (v > 0.66) return WATER[0];
      if (d2 > 0.70) return WATER[5];
      return pick(WATER, 0.50 - v * 0.24 + Math.sin(u * 11 + t * Math.PI * 2) * 0.14, x, y, 0.36);
    });
    // Clustered organic foam billows across the front splash edge
    for (let i = -5; i <= 5; i++) {
      const fx = cx + i * 7.8 * exp;
      const arcY = by + 10 + (1 - (i / 5) * (i / 5)) * 7.0 - Math.abs(Math.sin(t * Math.PI * 2 + i * 0.7)) * 4.5;
      const rad = 5.2 + (Math.abs(i) % 2) * 1.6;
      ell(fx, arcY, rad + 1.2, rad, (x, y, u, v) => (v < 0.28 ? WHITE : WATER[5]));
    }
    flushLayer(2);

    // 2) Radial airborne splash droplets
    const drops = [
      [-1.00, -0.74, 0.00, 5.8, 8.2],
      [-0.68, -1.04, 0.14, 5.2, 7.4],
      [-0.24, -1.12, 0.28, 4.8, 6.8],
      [0.22, -1.10, 0.42, 5.2, 7.4],
      [0.66, -0.98, 0.56, 5.6, 7.8],
      [0.98, -0.68, 0.70, 5.8, 8.0],
      [-1.02, -0.28, 0.84, 4.8, 6.6],
      [1.02, -0.22, 0.20, 5.0, 6.8]
    ];
    for (let i = 0; i < drops.length; i++) {
      const [vx, vy, ph, rx, ry] = drops[i];
      const u = (t + ph) % 1;
      const dx = cx + vx * (20 + u * 31);
      const dy = (by - 28) + vy * (10 + u * 42) + u * u * 24;
      const sc = u < 0.18 ? 0.55 + u * 2.5 : u > 0.76 ? (1 - u) / 0.24 : 1.0;
      if (sc < 0.35 || dx < 18 || dx > 146 || dy < 18 || dy > 144) continue;
      const ang = Math.atan2(vy + u * 1.1, vx) + Math.PI * 0.5;
      drop(dx, dy, rx * sc, ry * sc, ang);
    }
    flushLayer(1);

    // Crisp sparkles on crown crests
    if (f % 18 < 9) spark(34, 52, [0, 2, 4, 6, 5, 4, 2, 1, 0][f % 18]);
    if ((f + 9) % 18 < 9) spark(130, 54, [0, 2, 4, 6, 5, 4, 2, 1, 0][(f + 9) % 18]);
    if (f >= 6 && f <= 15) spark(82, 34, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][f - 6]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_water_splash_hi;
},
function(){
const fx_leaf_burst_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_LEAF = hex("#1b361f");
  const WHITE = hex("#ffffff");
  const LEAF_G = ["#1e4d29", "#2a7034", "#3d9640", "#61bf4d", "#91de5c", "#c5f285", "#ebffba"].map(hex);
  const LEAF_Y = ["#345920", "#4d8226", "#71ad2e", "#9ad143", "#c8eb6a", "#ecffa8"].map(hex);
  const WIND_G = hex("#9ef0a8");
  const WIND_W = hex("#eaffde");

  const cx = 82, cy = 82;
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function flushLeaf() {
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (mask[i]) { out[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          out[i] = OL_LEAF;
        }
      }
    }
    buf.fill(0);
    mask.fill(0);
  }

  function drawLeaf(lx, ly, len, wid, ang, ramp, flipScale) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const wEff = wid * Math.max(0.32, Math.abs(flipScale));
    const R = Math.ceil(Math.max(len, wEff) + 8);
    // Tiny curved petiole stem trailing behind base (-len)
    for (let s = 0; s <= 9; s++) {
      const u = -len - s * 0.85;
      const sx = Math.round(lx + u * ca);
      const sy = Math.round(ly + u * sa + Math.sin(s * 0.3) * 0.6);
      if (sx >= 6 && sy >= 6 && sx < N - 6 && sy < N - 6) {
        buf[sy * N + sx] = ramp[1];
        mask[sy * N + sx] = 1;
      }
    }

    for (let y = Math.max(6, Math.floor(ly - R)); y <= Math.min(N - 7, Math.ceil(ly + R)); y++) {
      for (let x = Math.max(6, Math.floor(lx - R)); x <= Math.min(N - 7, Math.ceil(lx + R)); x++) {
        const dx = x - lx, dy = y - ly;
        const u = (dx * ca + dy * sa) / len; // -1 stem .. +1 tip
        if (u < -1.0 || u > 1.0) continue;
        // Organic pointed leaf silhouette curve
        const profile = Math.sin((u + 1.0) * 0.5 * Math.PI) * (1.0 - 0.16 * u);
        const v = (-dx * sa + dy * ca) / Math.max(1, wEff);
        if (Math.abs(v) > profile) continue;

        const i = y * N + x;
        const av = Math.abs(v);
        // Subtle crisp side leaf veins radiating toward tip
        const veinWave = Math.sin((u - av * 0.65) * 14);
        const isMidrib = av < 0.095;
        const isSideVein = veinWave > 0.86 && u > -0.65 && u < 0.72;
        const topHalf = v < 0;
        let lum = (topHalf ? 0.68 : 0.44) + (u * 0.18) - (av / Math.max(profile, 0.15)) * 0.16;
        if (flipScale < 0) lum -= 0.14; // underside slightly cooler & deeper
        if (isMidrib) lum += 0.24;
        else if (isSideVein) lum += 0.12;
        if (topHalf && u > -0.1 && u < 0.4 && av > 0.18 && av < 0.48) lum += 0.12;
        buf[i] = pick(ramp, lum, x, y, 0.36);
        mask[i] = 1;
      }
    }
    flushLeaf();
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function spark(sx, sy, r) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.4) ? WHITE : WIND_W;
      putPx(sx + k, sy, c);
      putPx(sx, sy + k, c);
    }
  }

  // 9 rich plump leaves orbiting gracefully in a forest wind vortex
  const leaves = [
    { r: 42, a0: 0.2,  len: 25, wid: 14.0, speed: 1, spin: 1,  yr: false },
    { r: 45, a0: 1.4,  len: 23, wid: 13.0, speed: 1, spin: -1, yr: true  },
    { r: 40, a0: 2.5,  len: 24, wid: 13.5, speed: 1, spin: 1,  yr: false },
    { r: 44, a0: 3.7,  len: 22, wid: 12.5, speed: 1, spin: -1, yr: true  },
    { r: 42, a0: 4.9,  len: 26, wid: 14.5, speed: 1, spin: 1,  yr: false },
    { r: 23, a0: 0.8,  len: 20, wid: 11.5, speed: 1, spin: -1, yr: true  },
    { r: 21, a0: 2.9,  len: 21, wid: 12.0, speed: 1, spin: 1,  yr: false },
    { r: 24, a0: 4.8,  len: 19, wid: 11.0, speed: 1, spin: -1, yr: true  },
    { r: 8,  a0: 1.9,  len: 20, wid: 11.5, speed: 1, spin: 1,  yr: false }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const rot = t * Math.PI * 2;
    out.fill(0);

    // Lush swirling breeze spiral ribbons & floating pollen specks
    for (let s = 0; s < 3; s++) {
      const aBase = rot + s * (Math.PI * 2 / 3);
      for (let k = 0; k < 62; k++) {
        const u = k / 61;
        const rad = 8 + u * 54;
        const ang = aBase + u * 2.25;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (k % 3 !== 0) {
          const c = u > 0.30 && u < 0.78 ? WIND_W : WIND_G;
          putPx(px, py, c);
          putPx(px + 1, py, WIND_G);
          if (u > 0.25 && u < 0.72) putPx(px, py + 1, LEAF_G[4]);
        }
      }
    }

    // Drifting glowing forest spore particles
    for (let p = 0; p < 12; p++) {
      const ang = rot + p * 0.52;
      const rad = 18 + ((p * 17) % 44) + Math.sin(rot * 2 + p) * 4;
      const px = Math.round(cx + Math.cos(ang) * rad);
      const py = Math.round(cy + Math.sin(ang) * rad);
      putPx(px, py, p % 2 ? WHITE : WIND_W);
      if (p % 3 === 0) {
        putPx(px + 1, py, WIND_G);
        putPx(px, py + 1, WIND_G);
      }
    }

    // Swirling layered leaves with gentle flipping tumble
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      const orbitA = lf.a0 + rot * lf.speed;
      const breathe = 1.0 + Math.sin(rot * 2 + i) * 0.08;
      const lx = cx + Math.cos(orbitA) * lf.r * breathe;
      const ly = cy + Math.sin(orbitA) * lf.r * breathe;
      const leafAng = orbitA + Math.PI * 0.35 + Math.sin(rot + i * 1.1) * 0.65 * lf.spin;
      const flip = Math.cos(rot + i * 1.4);
      drawLeaf(lx, ly, lf.len, lf.wid, leafAng, lf.yr ? LEAF_Y : LEAF_G, flip);
    }

    // Gentle sunlit nature sparkles
    if (f % 18 < 9) spark(48, 42, [0, 2, 3, 4, 3, 2, 1, 0, 0][f % 18]);
    if ((f + 9) % 18 < 9) spark(116, 118, [0, 2, 3, 4, 3, 2, 1, 0, 0][(f + 9) % 18]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_leaf_burst_hi;
},
function(){
const fx_heart_pop_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_RED = hex("#450e20");
  const OL_PINK = hex("#591436");
  const WHITE = hex("#ffffff");
  const RED = ["#590c1e", "#8a152e", "#bf1f3a", "#e8354c", "#ff6878", "#ffabb3", "#ffdfe3"].map(hex);
  const PINK = ["#70173b", "#a82457", "#d93e77", "#f5679b", "#ff9ec2", "#ffd6e6"].map(hex);
  const SPARK = hex("#ffe685");

  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function heartSDF(u, v) {
    return u * u + Math.pow(v - Math.pow(Math.abs(u), 0.66) * 0.62, 2) - 0.72;
  }

  function drawHeart(hx, hy, sc, ang, ramp, olCol, thick) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(sc * 1.48);
    const x0 = Math.max(7, Math.floor(hx - R)), x1 = Math.min(N - 8, Math.ceil(hx + R));
    const y0 = Math.max(7, Math.floor(hy - R)), y1 = Math.min(N - 8, Math.ceil(hy + R));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - hx, dy = y - hy;
        const u = (dx * ca + dy * sa) / sc;
        const v = -(-dx * sa + dy * ca) / sc + 0.14;
        const d = heartSDF(u, v);
        if (d <= 0) {
          const i = y * N + x;
          const depth = clamp(-d / 0.72, 0, 1);
          const nz = Math.sqrt(depth);
          let lum = 0.24 + 0.66 * Math.max(0, -0.45 * u + 0.50 * v + 0.65 * nz);
          if (v < -0.35 && depth < 0.28) lum += 0.18;
          if (Math.hypot((u + 0.42) / 0.26, (v - 0.36) / 0.18) < 0.85) buf[i] = WHITE;
          else if (sc > 15 && Math.hypot((u + 0.16) / 0.10, (v - 0.50) / 0.10) < 0.9) buf[i] = WHITE;
          else buf[i] = pick(ramp, lum, x, y, 0.4);
          mask[i] = 1;
        }
      }
    }

    for (let y = Math.max(5, y0 - thick); y <= Math.min(N - 6, y1 + thick); y++) {
      const row = y * N;
      for (let x = Math.max(5, x0 - thick); x <= Math.min(N - 6, x1 + thick); x++) {
        const i = row + x;
        if (mask[i]) { out[i] = buf[i]; buf[i] = 0; mask[i] = 0; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) {
            hit = true; break;
          }
        }
        if (hit) out[i] = olCol;
      }
    }
    // Clear remainder edge mask safely
    for (let y = Math.max(5, y0 - 1); y <= Math.min(N - 6, y1 + 1); y++) {
      mask.fill(0, y * N + Math.max(5, x0 - 1), y * N + Math.min(N - 5, x1 + 2));
      buf.fill(0, y * N + Math.max(5, x0 - 1), y * N + Math.min(N - 5, x1 + 2));
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function spark(sx, sy, r, col) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) <= Math.ceil(r * 0.38) ? WHITE : col;
      putPx(sx + k, sy, c);
      putPx(sx, sy + k, c);
    }
  }

  const cx = 82, cy = 84;
  // 8 surrounding popping hearts evenly spaced radially around the hero heart
  const satellites = [
    { ang: -Math.PI * 0.50, r0: 44, r1: 54, sz: 13.0, ph: 0.00, pink: true  },
    { ang: -Math.PI * 0.25, r0: 46, r1: 55, sz: 11.0, ph: 0.12, pink: false },
    { ang:  0.00,           r0: 48, r1: 56, sz: 12.2, ph: 0.24, pink: true  },
    { ang:  Math.PI * 0.28, r0: 45, r1: 54, sz: 12.5, ph: 0.36, pink: false },
    { ang:  Math.PI * 0.54, r0: 44, r1: 53, sz: 11.0, ph: 0.48, pink: true  },
    { ang:  Math.PI * 0.78, r0: 46, r1: 55, sz: 12.5, ph: 0.60, pink: false },
    { ang:  Math.PI * 1.00, r0: 48, r1: 56, sz: 12.0, ph: 0.72, pink: true  },
    { ang: -Math.PI * 0.75, r0: 46, r1: 55, sz: 11.5, ph: 0.84, pink: false }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    out.fill(0);

    // Subtle crisp radial pop speed lines behind hearts
    for (let k = 0; k < 8; k++) {
      const a = k * (Math.PI / 4) + 0.35;
      const u = (t * 2 + k * 0.13) % 1;
      const rA = 26 + u * 28;
      const rB = rA + 10;
      if (u < 0.75) {
        const col = u < 0.35 ? WHITE : PINK[4];
        for (let s = 0; s <= 10; s++) {
          const r = rA + (rB - rA) * (s / 10);
          putPx(cx + Math.cos(a) * r, cy + Math.sin(a) * r, col);
        }
      }
    }

    // Satellite pink/red popping hearts blooming outward
    for (let i = 0; i < satellites.length; i++) {
      const sat = satellites[i];
      const u = 0.5 - 0.5 * Math.cos((t + sat.ph) * Math.PI * 2);
      const rad = sat.r0 + u * (sat.r1 - sat.r0);
      const hx = cx + Math.cos(sat.ang) * rad;
      const hy = cy + Math.sin(sat.ang) * rad;
      const sz = sat.sz * (0.82 + 0.28 * u);
      const tilt = Math.sin((t + sat.ph) * Math.PI * 2) * 0.22;
      drawHeart(hx, hy, sz, tilt, sat.pink ? PINK : RED, sat.pink ? OL_PINK : OL_RED, 1);
    }

    // Central hero crimson heart pumping with joyful bounce
    const beat = Math.pow(Math.abs(Math.sin(t * Math.PI * 2)), 1.6);
    const mainSz = 31.0 + beat * 6.0;
    drawHeart(cx, cy - Math.round(beat * 2.5), mainSz, 0, RED, OL_RED, 2);

    // Sparkling affection stars
    if (f % 18 < 9) spark(120, 42, [0, 2, 4, 6, 5, 4, 2, 1, 0][f % 18], SPARK);
    if ((f + 9) % 18 < 9) spark(44, 46, [0, 2, 4, 5, 4, 3, 2, 1, 0][(f + 9) % 18], PINK[5]);
    if (f >= 12 && f <= 21) spark(82, 134, [0, 2, 3, 4, 4, 3, 2, 1, 0, 0][f - 12], SPARK);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_heart_pop_hi;
},
function(){
const fx_anger_mark_hi = (() => {
  const N = 164;
  const TOTAL = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const hex = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => ((bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5);
  const pick = (ramp, v, x, y, amt) => {
    const p = clamp(v, 0, 1) * (ramp.length - 1) + dth(x, y) * amt;
    return ramp[clamp(Math.round(p), 0, ramp.length - 1)];
  };

  const OL_RED = hex("#420d1b");
  const WHITE = hex("#ffffff");
  const VEIN = ["#630e20", "#99172a", "#cf2334", "#f03d48", "#ff6d70", "#ffa8ab", "#ffdbdb"].map(hex);
  const TICK = ["#ff8a4d", "#ffcf52", "#fff6bd"].map(hex);

  const cx = 82, cy = 82;

  // Distance to a smooth rounded quadratic Bezier curve (for glossy comic vein arms)
  function distToQuad(px, py, ax, ay, bx, by, ex, ey) {
    let best = 1e9;
    let bestT = 0;
    const steps = 18;
    let ox = ax, oy = ay;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const mt = 1 - t;
      const qx = mt * mt * ax + 2 * mt * t * bx + t * t * ex;
      const qy = mt * mt * ay + 2 * mt * t * by + t * t * ey;
      const vx = qx - ox, vy = qy - oy;
      const l2 = vx * vx + vy * vy || 1;
      const u = clamp(((px - ox) * vx + (py - oy) * vy) / l2, 0, 1);
      const dx = px - (ox + vx * u), dy = py - (oy + vy * u);
      const d = Math.hypot(dx, dy);
      if (d < best) { best = d; bestT = (s - 1 + u) / steps; }
      ox = qx; oy = qy;
    }
    return [best, bestT];
  }

  // Precompute 1 quadrant glossy L-curved anger vein sprite? No, pulse scales whole mark crisply
  // Better: compute signed distance field on a 164x164 grid ONCE for ultra-fast smooth crisp pulsing!
  // Let's store distance field relative to a base quadrant so every frame is blazingly fast (<0.5ms)!
  const Q = 82;
  const qDist = new Float32Array(Q * Q);
  const qNX = new Float32Array(Q * Q);
  const qNY = new Float32Array(Q * Q);
  const qEnd = new Float32Array(Q * Q);

  // One quadrant arm: curves tightly around the center gap, facing outward
  // Bottom-right quadrant local coords (u >= 0, v >= 0):
  // goes from (13, 56) -> control (15, 16) -> (56, 13)
  const ax = 13.5, ay = 55.0, bx = 14.5, by = 14.5, ex = 55.0, ey = 13.5;
  const eps = 0.6;
  for (let y = 0; y < Q; y++) {
    for (let x = 0; x < Q; x++) {
      const i = y * Q + x;
      const [d, t] = distToQuad(x, y, ax, ay, bx, by, ex, ey);
      const [dx] = distToQuad(x + eps, y, ax, ay, bx, by, ex, ey);
      const [dy] = distToQuad(x, y + eps, ax, ay, bx, by, ex, ey);
      const gx = (dx - d) / eps, gy = (dy - d) / eps;
      const gl = Math.hypot(gx, gy) || 1;
      qDist[i] = d;
      qNX[i] = gx / gl;
      qNY[i] = gy / gl;
      qEnd[i] = t;
    }
  }

  // Build full 4-way crisp sprite at a target scale/gap via fast SDF lookup!
  const mask = new Uint8Array(N * N);
  const colBuf = new Uint32Array(N * N);

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    out[y * N + x] = c;
  }

  function drawTick(ang, r0, r1, w, col) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const steps = Math.ceil(r1 - r0);
    for (let s = 0; s <= steps; s++) {
      const r = r0 + (r1 - r0) * (s / steps);
      const tx = cx + ca * r, ty = cy + sa * r;
      for (let d = -w; d <= w; d++) {
        putPx(tx + nx * d, ty + ny * d, d === 0 ? WHITE : col);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;

    // Sharp expressive comic "twitch-twitch!" double-beat pulse
    const p1 = Math.max(0, Math.sin(clamp((t - 0.06) / 0.24, 0, 1) * Math.PI));
    const p2 = Math.max(0, Math.sin(clamp((t - 0.36) / 0.22, 0, 1) * Math.PI)) * 0.72;
    const beat = Math.max(p1, p2);
    const scale = 0.88 + beat * 0.11;
    const armR = 10.8 + beat * 1.8; // plumpness swells on twitch
    const gapOff = beat * 2.0;

    out.fill(0);
    mask.fill(0);
    colBuf.fill(0);

    const invS = 1 / scale;
    for (let y = 10; y < N - 10; y++) {
      const sy = y - cy;
      const qySign = sy < 0 ? -1 : 1;
      const qy = Math.round((Math.abs(sy) - gapOff) * invS);
      if (qy < 0 || qy >= Q) continue;
      const row = y * N;
      for (let x = 10; x < N - 10; x++) {
        const sx = x - cx;
        const qxSign = sx < 0 ? -1 : 1;
        const qx = Math.round((Math.abs(sx) - gapOff) * invS);
        if (qx < 0 || qx >= Q) continue;
        const qi = qy * Q + qx;
        const d = qDist[qi] * scale;
        if (d <= armR) {
          // Slightly pinch middle knuckle? No, classic bulging bend reads bolder!
          const u = d / armR;
          const nz = Math.sqrt(Math.max(0, 1 - u * u));
          // World normal mirrored correctly per quadrant
          const wnx = qNX[qi] * qxSign * u;
          const wny = qNY[qi] * qySign * u;
          let lum = 0.28 + 0.66 * Math.max(0, -0.52 * wnx - 0.56 * wny + 0.66 * nz) + beat * 0.12;

          // Bright glossy anime highlight ribbon along lit inner bend ridge
          if (nz > 0.72 && (wnx + wny) < 0.05) lum += 0.28;
          // Crisp warm reflected rim on shadowed bottom-right curve
          if (u > 0.68 && (wnx + wny) > 0.55) lum += 0.16;

          // Tiny glossy specular pop dots on the four arm ends
          const pt = qEnd[qi];
          const isSpec = (pt > 0.18 && pt < 0.34 && u < 0.45 && (wnx + wny) < -0.02);
          colBuf[row + x] = isSpec ? WHITE : lum >= 0.96 ? WHITE : pick(VEIN, lum, x, y, 0.38);
          mask[row + x] = 1;
        }
      }
    }

    // Crisp thick selective crimson outline (2px dark outer, subtle inner depth)
    for (let y = 8; y < N - 8; y++) {
      const row = y * N;
      for (let x = 8; x < N - 8; x++) {
        const i = row + x;
        if (mask[i]) {
          out[i] = colBuf[i];
          continue;
        }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] ||
            mask[i - 2] || mask[i + 2] || mask[i - N * 2] || mask[i + N * 2] ||
            mask[i - N - 1] || mask[i - N + 1] || mask[i + N - 1] || mask[i + N + 1]) {
          out[i] = OL_RED;
        }
      }
    }

    // Punchy comic twitch emphasis ticks popping along diagonals during swell beats
    if (beat > 0.25) {
      const r0 = 32 + beat * 16;
      const r1 = r0 + 10 + beat * 8;
      const col = beat > 0.65 ? TICK[2] : TICK[1];
      drawTick(Math.PI * 0.25, r0, r1, 1, col);
      drawTick(Math.PI * 0.75, r0, r1, 1, col);
      drawTick(-Math.PI * 0.25, r0, r1, 1, col);
      drawTick(-Math.PI * 0.75, r0, r1, 1, col);
    }
    if (beat > 0.55) {
      // Tiny hot center pulse diamond spark between the 4 veins
      const dr = Math.round(beat * 4);
      for (let dy = -dr; dy <= dr; dy++) {
        for (let dx = -dr; dx <= dr; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= dr) {
            putPx(cx + dx, cy + dy, Math.abs(dx) + Math.abs(dy) <= dr - 1 ? WHITE : TICK[0]);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_anger_mark_hi;
}
]);
