window.pixelBatch("7381-mono",[
function(){
const resonance_twin_pendulum_mono = (() => {
  // 共鳴ブランコ実験　12fps・48コマ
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

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((x - ax) * dx + (y - ay) * dy) / len2, 0, 1) : 0;
    return Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
  }

  // Frame buffer helper: 0 empty, 1 paper, 2 ink
  const staticBuf = new Uint8Array(S * S);

  function setBuf(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) staticBuf[yi * S + xi] = v;
  }

  function drawRoundedRect(x0, y0, x1, y1, r, shadeFn) {
    const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r, hh = (y1 - y0) * 0.5 - r;
    for (let y = Math.floor(y0) - 3; y <= Math.ceil(y1) + 3; y++) {
      for (let x = Math.floor(x0) - 3; x <= Math.ceil(x1) + 3; x++) {
        const qx = Math.abs(x - mx) - hw, qy = Math.abs(y - my) - hh;
        const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
        if (d > 0.5) continue;
        if (d > -2.3) setBuf(x, y, 2);
        else setBuf(x, y, shadeFn(x, y, x - x0, y - y0, x1 - x0, y1 - y0));
      }
    }
  }

  // Corner braces (triangular wood gussets)
  function drawBrace(x0, y0, x1, y1, x2, y2) {
    const minX = Math.floor(Math.min(x0, x1, x2)) - 2;
    const maxX = Math.ceil(Math.max(x0, x1, x2)) + 2;
    const minY = Math.floor(Math.min(y0, y1, y2)) - 2;
    const maxY = Math.ceil(Math.max(y0, y1, y2)) + 2;
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const e0 = (x - x0) * (y1 - y0) - (y - y0) * (x1 - x0);
        const e1 = (x - x1) * (y2 - y1) - (y - y1) * (x2 - x1);
        const e2 = (x - x2) * (y0 - y2) - (y - y2) * (x0 - x2);
        const inside = area >= 0 ? (e0 >= 0 && e1 >= 0 && e2 >= 0) : (e0 <= 0 && e1 <= 0 && e2 <= 0);
        if (!inside) continue;
        const dMin = Math.min(
          distSeg(x, y, x0, y0, x1, y1),
          distSeg(x, y, x1, y1, x2, y2),
          distSeg(x, y, x2, y2, x0, y0)
        );
        if (dMin < 2.2) setBuf(x, y, 2);
        else {
          const hatch = ((x + y) % 5 === 0) || BAYER[y & 3][x & 3] < 7;
          setBuf(x, y, hatch ? 2 : 1);
        }
      }
    }
  }

  // Wood shade function with crisp horizontal/vertical grain engraving
  function woodShadeH(x, y, lx, ly, w, h) {
    const v = ly / h;
    if (v < 0.25) return BAYER[y & 3][x & 3] < 1.0 ? 2 : 1; // crisp top bevel
    if (v > 0.78) return BAYER[y & 3][x & 3] < 9.5 ? 2 : 1; // underside shadow
    const grain = Math.sin(ly * 0.85 + Math.sin(lx * 0.08) * 1.4);
    let d = 2.8 + v * 3.8 + (grain > 0.72 ? 4.5 : grain < -0.6 ? -1.8 : 0);
    if (lx < 4 || lx > w - 5) d += 2.5;
    return BAYER[y & 3][x & 3] < d ? 2 : 1;
  }

  function woodShadeV(x, y, lx, ly, w, h) {
    const u = lx / w;
    if (u < 0.30) return BAYER[y & 3][x & 3] < 1.0 ? 2 : 1; // sunlit left edge
    if (u > 0.78) return BAYER[y & 3][x & 3] < 9.5 ? 2 : 1; // right shadow
    const grain = Math.sin(lx * 0.9 + Math.sin(ly * 0.09) * 1.2);
    let d = 2.4 + u * 4.2 + (grain > 0.65 ? 4.0 : 0);
    if (ly < 10 || ly > h - 10) d += 2.0;
    return BAYER[y & 3][x & 3] < d ? 2 : 1;
  }

  // Base shadow plate & feet (x: 16..140, y: 120..136)
  drawRoundedRect(16, 127, 140, 136, 3, (x, y, lx, ly, w, h) => {
    const v = ly / h;
    if (v < 0.28) return BAYER[y & 3][x & 3] < 3 ? 2 : 1;
    const hatch = ((x - y) & 3) === 0 || BAYER[y & 3][x & 3] < 10;
    return hatch ? 2 : 1;
  });

  // Upper base plinth (x: 21..135, y: 118..128)
  drawRoundedRect(21, 118, 135, 129, 2, woodShadeH);

  // Brass nameplate on base center
  drawRoundedRect(64, 121, 92, 127, 1, (x, y, lx, ly) => {
    if (ly < 2.2) return 1;
    return (lx % 6 === 3 && ly > 2.5 && ly < 4.5) ? 2 : (BAYER[y & 3][x & 3] < 2.5 ? 2 : 1);
  });

  // Diagonal corner gussets
  drawBrace(36, 35, 51, 35, 36, 51);
  drawBrace(120, 35, 105, 35, 120, 51);

  // Vertical side pillars (slightly inset with subtle cap)
  drawRoundedRect(25, 29, 37, 119, 2, woodShadeV);
  drawRoundedRect(119, 29, 131, 119, 2, woodShadeV);

  // Pillar top finial caps
  drawRoundedRect(22, 20, 40, 30, 3, (x, y, lx, ly, w, h) => {
    if (ly < 3.5 && lx > 3 && lx < w - 3) return 1;
    const d = 4.5 + (lx / w) * 7.0 + (ly / h) * 3.0;
    return BAYER[y & 3][x & 3] < d ? 2 : 1;
  });
  drawRoundedRect(116, 20, 134, 30, 3, (x, y, lx, ly, w, h) => {
    if (ly < 3.5 && lx > 3 && lx < w - 3) return 1;
    const d = 4.5 + (lx / w) * 7.0 + (ly / h) * 3.0;
    return BAYER[y & 3][x & 3] < d ? 2 : 1;
  });

  // Main top horizontal resonance crossbar (y: 23..36)
  drawRoundedRect(18, 24, 138, 36, 3, woodShadeH);

  // Decorative wood dowels & rivets on joints
  function drawRivet(cx, cy, r) {
    for (let y = cy - r - 1; y <= cy + r + 1; y++) {
      for (let x = cx - r - 1; x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r + 0.4) setBuf(x, y, d > r - 1.1 ? 2 : (x < cx && y < cy ? 1 : 2));
      }
    }
  }
  drawRivet(31, 30, 2.6);
  drawRivet(125, 30, 2.6);
  drawRivet(31, 123, 2.1);
  drawRivet(125, 123, 2.1);

  // Pivot brass mounts at x=56 and x=100, y=35
  const PIVOT_L = 57;
  const PIVOT_R = 99;
  const PIVOT_Y = 35;
  const ROD_LEN = 58;
  const BOB_R = 14.5;

  for (const pivX of [PIVOT_L, PIVOT_R]) {
    drawRoundedRect(pivX - 5, 29, pivX + 5, 39, 2, (x, y, lx, ly) => {
      if (lx < 3.2) return 1;
      return BAYER[y & 3][x & 3] < 8 ? 2 : 1;
    });
    drawRivet(pivX, 34, 1.8);
  }

  // Subtle carved floor cast ticks along plinth top to show scale
  for (let x = 44; x <= 112; x += 6) {
    const h = (x === 57 || x === 99 || x === 78) ? 3 : 2;
    for (let y = 117; y > 117 - h; y--) {
      if (x >= 44 && x <= 112) setBuf(x, y, 2);
    }
  }

  function plotPx(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  function drawLineThick(x0, y0, x1, y1, r, col) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) plotPx(cx + dx, cy + dy, col);
        }
      }
    }
  }

  // Draw engraved pendulum sphere: darkTone=true (left "red" bob), false (right "blue" bob)
  function drawBob(cx, cy, r, darkTone) {
    const minX = Math.floor(cx - r - 2), maxX = Math.ceil(cx + r + 2);
    const minY = Math.floor(cy - r - 2), maxY = Math.ceil(cy + r + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r + 0.5) continue;
        // Crisp 2.6px outer engraving rim
        if (d > r - 2.4) {
          plotPx(x, y, INK);
          continue;
        }
        // Spherical lighting from top-left (-0.42, -0.45, 0.78)
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lit = clamp(nx * -0.48 + ny * -0.52 + nz * 0.70, 0, 1);

        // Specular crescent dot
        const specD = Math.hypot(nx + 0.34, ny + 0.36);
        if (specD < 0.25) {
          plotPx(x, y, PAPER);
          continue;
        }
        if (darkTone) {
          // Left bob ("red"): distinctly darker engraved crosshatch with crisp white specular dot!
          if (lit > 0.88) {
            plotPx(x, y, PAPER);
          } else {
            let density = (1 - lit) * 13.5 + 6.8;
            const hatchA = ((x + y) % 4 === 0);
            const hatchB = ((x - y + 200) % 4 === 0);
            if (lit < 0.50 && (hatchA || hatchB)) density += 4.2;
            else if (hatchA) density += 2.6;
            if (d > r - 3.6 && ny > 0.4 && nx > 0.2) density -= 4.5;
            plotPx(x, y, BAYER[y & 3][x & 3] < density ? INK : PAPER);
          }
        } else {
          // Right bob ("blue"): noticeably brighter airy halftone stipple + crisp white body
          if (lit > 0.56) {
            plotPx(x, y, PAPER);
          } else {
            let density = (1 - lit) * 9.0 - 1.2;
            if (lit < 0.34 && ((x - y + 200) % 5 === 0)) density += 2.8;
            if (d > r - 4.0 && ny > 0.35 && nx > 0.1) density -= 3.5;
            plotPx(x, y, BAYER[y & 3][x & 3] < density ? INK : PAPER);
          }
        }
      }
    }
    // Hanging loop ferrule on top of bob
    for (let y = Math.floor(cy - r - 4); y <= Math.floor(cy - r + 1); y++) {
      for (let x = Math.floor(cx - 4); x <= Math.floor(cx + 4); x++) {
        const edge = Math.abs(x - cx) >= 2.5 || y === Math.floor(cy - r - 4);
        plotPx(x, y, edge ? INK : PAPER);
      }
    }
  }

  // Subtle curved motion-arc trail lines showing resonance energy
  function drawMotionArc(pivX, pivY, len, ang, side, strength) {
    if (strength < 0.25) return;
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      if ((i & 1) === 1) continue;
      const a = ang + side * (0.14 + i * 0.032 * strength);
      const ax = pivX + Math.sin(a) * len;
      const ay = pivY + Math.cos(a) * len;
      plotPx(ax, ay, INK);
      if (i < 6 && strength > 0.55) plotPx(ax + side * 3, ay - 2, INK);
    }
  }

  // Ground shadow ovals underneath each bob
  function drawShadow(bx, by, r, dark) {
    const sy = 117;
    const w = r * (dark ? 0.92 : 0.85);
    for (let x = Math.floor(bx - w); x <= Math.ceil(bx + w); x++) {
      const t = Math.abs(x - bx) / w;
      if (t > 1) continue;
      if (t < 0.72 || ((x & 1) === 0)) {
        if (x >= 26 && x <= 130) plotPx(x, sy, INK);
      }
    }
  }

  // Recompute coupled resonance oscillations over 48 frames
  const TOTAL = 48;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    // Envelope transfers energy smoothly from left pendulum to right and back
    const beat = Math.PI * 2 * t;
    const envL = Math.cos(beat * 0.5);
    const envR = Math.sin(beat * 0.5);
    // High-frequency swing (4 full swings per loop)
    const carrier = Math.sin(beat * 4);
    const carrierR = Math.sin(beat * 4 - Math.PI * 0.5);
    // Ensure lively readable angle on frame 0
    const angL = envL * carrier * 0.34 - (f === 0 ? 0.24 : 0);
    const angR = envR * carrierR * 0.34;
    const aL = f === 0 ? -0.30 : angL;
    const aR = f === 0 ? 0.04 : angR;

    // Copy static frame
    for (let i = 0; i < S * S; i++) {
      const v = staticBuf[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    const bxL = PIVOT_L + Math.sin(aL) * ROD_LEN;
    const byL = PIVOT_Y + Math.cos(aL) * ROD_LEN;
    const bxR = PIVOT_R + Math.sin(aR) * ROD_LEN;
    const byR = PIVOT_Y + Math.cos(aR) * ROD_LEN;

    // Motion arc ticks outside swinging bobs
    drawMotionArc(PIVOT_L, PIVOT_Y, ROD_LEN, aL, aL < 0 ? -1 : 1, Math.abs(envL));
    drawMotionArc(PIVOT_R, PIVOT_Y, ROD_LEN, aR, aR < 0 ? -1 : 1, Math.abs(envR));

    // Rods (crisp double-line white-bordered dark wire so visible over frame)
    drawLineThick(PIVOT_L, PIVOT_Y + 4, bxL, byL - BOB_R - 2, 1.5, INK);
    drawLineThick(PIVOT_R, PIVOT_Y + 4, bxR, byR - BOB_R - 2, 1.5, INK);

    // Subtle cast ticks on base top
    drawShadow(bxL, byL, BOB_R, true);
    drawShadow(bxR, byR, BOB_R, false);

    // Bobs
    drawBob(bxL, byL, BOB_R, true);
    drawBob(bxR, byR, BOB_R, false);

    // Subtle energy wave dots leaping along the top crossbar between pivots
    const wavePos = PIVOT_L + (PIVOT_R - PIVOT_L) * (0.5 - 0.5 * Math.cos(beat));
    const waveY = 23 - Math.abs(Math.sin(beat * 2)) * 4;
    for (let k = -1; k <= 1; k++) {
      plotPx(wavePos + k * 4, waveY + (k === 0 ? -1 : 1), INK);
      plotPx(wavePos + k * 4, waveY + (k === 0 ? 0 : 2), PAPER);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return resonance_twin_pendulum_mono;
},
function(){
const lava_rope_pahoehoe_pad_mono = (() => {
  // 縄模様に固まった溶岩の岩床　12fps・48コマ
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

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((x - ax) * dx + (y - ay) * dy) / len2, 0, 1) : 0;
    const ex = x - (ax + dx * t), ey = y - (ay + dy * t);
    return Math.sqrt(ex * ex + ey * ey);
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

  const outerPoly = [
    [46, 28], [76, 24], [108, 28], [130, 46], [139, 70],
    [135, 96], [123, 114], [102, 125], [82, 132], [58, 130],
    [35, 118], [20, 99], [16, 76], [22, 51], [34, 35]
  ];
  const topPoly = [
    [46, 30], [76, 26], [106, 31], [127, 48], [133, 66],
    [121, 78], [103, 86], [85, 91], [63, 92], [43, 84],
    [25, 72], [22, 55], [32, 39]
  ];

  const cracks = [
    [[45, 50], [60, 56], [73, 62], [84, 65]],
    [[84, 65], [99, 58], [116, 52]],
    [[84, 65], [78, 79], [73, 94], [75, 114]],
    [[60, 56], [54, 70]],
    [[99, 58], [109, 68]]
  ];

  const base = new Uint8Array(S * S);
  const crackD = new Float32Array(S * S);
  const crackW = new Float32Array(S * S);
  crackD.fill(99);

  for (let y = 22; y <= 136; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * S + x;
      const dOut = polyDist(x, y, outerPoly) + (hash2(x >> 2, y >> 2) - 0.5) * 1.1;
      if (dOut < -0.2) continue;

      let best = 99, wHint = 1.0;
      for (let c = 0; c < cracks.length; c++) {
        const segs = cracks[c];
        const w = c < 3 ? 1.0 : 0.65;
        for (let i = 0; i < segs.length - 1; i++) {
          const d = distSeg(x, y, segs[i][0], segs[i][1], segs[i + 1][0], segs[i + 1][1]) / w;
          if (d < best) { best = d; wHint = w; }
        }
      }
      crackD[idx] = best;
      crackW[idx] = wHint;

      if (dOut < 2.8) {
        base[idx] = 2;
        continue;
      }

      const dTop = polyDist(x, y, topPoly) + Math.sin(x * 0.14) * 2.5;
      if (dTop >= 0) {
        const flow = (y - 26) * 0.48 + Math.sin(x * 0.085) * 2.4 + Math.cos((x - y) * 0.06) * 1.2;
        const rope = Math.sin(flow);
        const crest = Math.cos(flow);
        let dens = 12.2 - rope * 4.2;
        if (rope < -0.5) dens += 4.5;
        if (rope > 0.62 && crest > -0.35 && dTop > 3) dens -= 7.8;
        if (dTop < 4.5 && y > 68) dens -= 6.5;
        base[idx] = BAYER[y & 3][x & 3] < dens ? 2 : 1;
      } else {
        const cliffV = clamp(-dTop / 42, 0, 1);
        const lobe = Math.sin(x * 0.24 + Math.sin(y * 0.06) * 0.6);
        let dens = 11.4 + cliffV * 2.6 - lobe * 2.2;
        if (((x + Math.floor(Math.sin(y * 0.1) * 1.5)) % 6 === 0) && y < 126) dens += 3.6;
        if (lobe > 0.68 && cliffV < 0.72) dens -= 6.8;
        if (-dTop < 5.5) dens += 5.0;
        base[idx] = BAYER[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  const sparks = [[59, 53, 0], [83, 61, 12], [104, 53, 24], [75, 88, 36]];
  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  const TOTAL = 48;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const breath = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = base[i];
        if (v === 0) { px[i] = 0; continue; }
        const cd = crackD[i];
        const cw = crackW[i];
        const coreR = (2.6 + breath * 1.2) * cw;
        const rimR = (5.4 + breath * 2.0) * cw;
        if (cd < coreR) {
          px[i] = PAPER;
        } else if (cd < rimR) {
          const glow = (rimR - cd) / (rimR - coreR);
          const d = 14.5 - glow * (10.5 + breath * 2.5);
          px[i] = BAYER[y & 3][x & 3] < d ? INK : PAPER;
        } else {
          px[i] = v === 2 ? INK : PAPER;
        }
      }
    }

    for (const [sx, sy, phase] of sparks) {
      const life = ((f + phase) % 24) / 24;
      if (life > 0.78) continue;
      const ex = Math.round(sx + Math.sin(life * Math.PI * 3 + phase) * 3.5);
      const ey = Math.round(sy - life * 22);
      if (life < 0.42) {
        plot(ex, ey - 1, INK); plot(ex - 1, ey, INK);
        plot(ex + 1, ey, INK); plot(ex, ey + 1, INK);
        plot(ex, ey, PAPER);
      } else {
        plot(ex, ey, INK); plot(ex, ey - 1, PAPER);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lava_rope_pahoehoe_pad_mono;
},
function(){
const capsule_chute_drop_mono = (() => {
  // 出口に転がるガチャカプセル　12fps・48コマ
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

  // Static chute geometry: back tower, dark curved mouth, diagonal ramp, bottom tray
  const base = new Uint8Array(S * S);

  function fillPoly(pts, outlineW, shadeFn) {
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const [x, y] of pts) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    for (let y = Math.floor(minY) - 2; y <= Math.ceil(maxY) + 2; y++) {
      for (let x = Math.floor(minX) - 2; x <= Math.ceil(maxX) + 2; x++) {
        if (x < 0 || x >= S || y < 0 || y >= S) continue;
        const d = polyDist(x, y, pts);
        if (d < 0) continue;
        if (d < outlineW) base[y * S + x] = 2;
        else base[y * S + x] = shadeFn(x, y, d);
      }
    }
  }

  // Left vertical pillar / back tower (x: 20..58, y: 20..124)
  fillPoly([[20, 22], [58, 22], [58, 126], [20, 126]], 2.6, (x, y) => {
    if (y < 32) return 1;
    if (x < 28) return BAYER[y & 3][x & 3] < 4.5 ? 2 : 1;
    if (x > 51) return BAYER[y & 3][x & 3] < 7.5 ? 2 : 1;
    return BAYER[y & 3][x & 3] < 1.8 ? 2 : 1;
  });

  // Recessed dark gacha dispensing tunnel interior inside upper tower
  fillPoly([[23, 35], [54, 35], [54, 72], [23, 72]], 2.2, (x, y) => {
    const shade = 11.5 + (y - 35) * 0.08;
    const hatch = ((x + y) & 3) === 0;
    return (hatch || BAYER[y & 3][x & 3] < shade) ? 2 : 1;
  });

  // Curved cream/metal back side guard rail along ramp
  fillPoly([[53, 52], [116, 102], [134, 102], [134, 114], [112, 114], [52, 68]], 2.5, (x, y) => {
    // Bright crisp top rim highlight
    const dTop = distSeg(x, y, 53, 52, 116, 102);
    if (dTop < 4.5) return 1;
    return BAYER[y & 3][x & 3] < 5.0 ? 2 : 1;
  });

  // Main sloped chute deck surface (textured ribbed metal/plastic slide)
  fillPoly([[40, 62], [115, 111], [136, 111], [136, 126], [108, 126], [40, 77]], 2.6, (x, y) => {
    // Dark lower skirt edge
    if (y > 119) return ((x + y) % 4 === 0 || BAYER[y & 3][x & 3] < 11.5) ? 2 : 1;
    // Slide ribs along diagonal slope
    const u = (x - 40) * 0.6 + (y - 62) * 0.8;
    if (((Math.floor(u) % 7) === 0) && y < 117) return 2;
    const d = 2.8 + (y - 62) * 0.06;
    return BAYER[y & 3][x & 3] < d ? 2 : 1;
  });

  // Supporting angled arch strut under slide
  fillPoly([[28, 72], [58, 72], [58, 126], [28, 126]], 2.6, (x, y) => {
    // Inner cutout hollow leg arch
    if (x > 39 && x < 51 && y > 88) return 0;
    const d = 2.4 + (x > 46 ? 4.2 : 0) + (y > 114 ? 4.5 : 0);
    return BAYER[y & 3][x & 3] < d ? 2 : 1;
  });

  // Crisp inner trim around front arch opening
  for (let y = 85; y <= 126; y++) {
    for (let x = 36; x <= 55; x++) {
      if (x > 39 && x < 51 && y > 88) base[y * S + x] = 0;
      else if (x >= 37 && x <= 53 && y >= 86) {
        const edge = x <= 39 || x >= 51 || y <= 88;
        if (edge && base[y * S + x] !== 0) base[y * S + x] = 2;
      }
    }
  }

  // Front landing lip bumper rail at bottom right
  fillPoly([[106, 114], [137, 114], [137, 129], [106, 129]], 2.6, (x, y) => {
    if (y > 117 && y < 121) return 1; // crisp white stripe
    if (y >= 121 && y < 125) return 2; // solid dark accent stripe
    return BAYER[y & 3][x & 3] < 4.5 ? 2 : 1;
  });

  // Decorative front vertical seam & bolt on tower
  for (let y = 26; y < 35; y++) base[y * S + 50] = 2;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) base[(30 + dy) * S + (28 + dx)] = 2;
    }
  }

  // Clean foot anchors only (no stray dotted line across empty gap!)
  for (let x = 20; x <= 58; x++) {
    base[126 * S + x] = 2;
    base[127 * S + x] = 2;
  }
  for (let x = 106; x <= 137; x++) {
    base[126 * S + x] = 2;
    base[127 * S + x] = 2;
  }

  // Small directional speed grooves printed on upper ramp
  for (let i = 0; i < 4; i++) {
    const ox = 64 + i * 11, oy = 75 + i * 7;
    for (let k = 0; k < 5; k++) {
      base[(oy + k) * S + (ox + k)] = 2;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  // Rotating two-tone gachapon capsule sphere
  function drawCapsule(cx, cy, r, angle) {
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const minX = Math.floor(cx - r - 2), maxX = Math.ceil(cx + r + 2);
    const minY = Math.floor(cy - r - 2), maxY = Math.ceil(cy + r + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r + 0.5) continue;
        // Crisp 2.4px outer engraving outline
        if (d > r - 2.3) {
          plot(x, y, INK);
          continue;
        }
        // Rotated equatorial seam coordinate
        const seam = -dx * sinA + dy * cosA;
        if (Math.abs(seam) < 1.55) {
          plot(x, y, INK);
          continue;
        }
        // Specular highlight stays upper-left relative to light source!
        const spec = Math.hypot(dx + r * 0.36, dy + r * 0.38);
        if (spec < r * 0.25) {
          plot(x, y, PAPER);
          continue;
        }
        if (seam < 0) {
          // Dark "red" capsule dome: crisp crosshatch + white crescent shine
          const lit = clamp((-dx * 0.45 - dy * 0.55) / r, -0.5, 1);
          let dens = 11.2 - lit * 4.5;
          if (((x + y) % 4 === 0) && lit < 0.35) dens += 4.2;
          if (d > r - 4.2 && dy > 2) dens -= 4.5;
          plot(x, y, BAYER[y & 3][x & 3] < dens ? INK : PAPER);
        } else {
          // Translucent bright "white" capsule dome with subtle internal gift silhouette
          const giftD = Math.hypot(dx - sinA * 2.5, dy - cosA * 2.5);
          if (giftD < r * 0.38 && BAYER[y & 3][x & 3] < 4.8) plot(x, y, INK);
          else if (d > r - 4.5 && BAYER[y & 3][x & 3] < 5.2) plot(x, y, INK);
          else plot(x, y, PAPER);
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, INK);
      plot(cx + i, cy + 1, INK);
      plot(cx - 1, cy + i, INK);
      plot(cx + 1, cy + i, INK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
    plot(cx, cy, PAPER);
  }

  const TOTAL = 48;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    // Capsule rolls down ramp (0..30), hops slightly & settles (30..40), pauses with sparkle (40..47)
    let cx = 42, cy = 54, ang = -0.3;
    let sparkR = 0;
    if (f < 26) {
      const p = f / 25;
      const e = p * p * (1.85 - 0.85 * p); // accelerates slightly down ramp
      cx = 40 + e * 76;
      cy = 50 + e * 54;
      ang = -0.4 + e * Math.PI * 2.2;
    } else if (f < 36) {
      const p = (f - 26) / 10;
      cx = 116 + p * 8;
      cy = 104 - Math.sin(p * Math.PI) * 11;
      ang = -0.4 + Math.PI * 2.2 + p * 0.85;
      sparkR = Math.round(Math.sin(p * Math.PI) * 8);
    } else {
      const p = (f - 36) / 12;
      cx = 124 - p * 2;
      cy = 104 - Math.abs(Math.sin(p * Math.PI * 2)) * 2.5 * (1 - p);
      ang = -0.4 + Math.PI * 2.2 + 0.85 + Math.sin(p * Math.PI) * 0.1;
      if (f < 42) sparkR = Math.round((1 - (f - 36) / 6) * 6);
    }

    // Draw trailing speed lines behind rolling capsule
    if (f > 2 && f < 28) {
      for (let k = 1; k <= 3; k++) {
        const lx = cx - 14 - k * 4;
        const ly = cy - 9 - k * 3;
        plot(lx, ly, INK);
        plot(lx - 1, ly - 1, INK);
      }
    }

    // Soft cast shadow oval directly underneath capsule along deck
    const sy = Math.round(cy + 14);
    for (let x = Math.round(cx - 10); x <= Math.round(cx + 10); x++) {
      if ((x & 1) === 0 && sy < 124) plot(x, sy, INK);
    }

    drawCapsule(cx, cy, 14.5, ang);

    // Bursting starlight sparkles on bounce landing
    if (sparkR >= 2) {
      sparkle(cx + 11, cy - 13, sparkR);
      sparkle(cx - 13, cy - 9, Math.max(2, sparkR - 2));
      if (sparkR >= 5) sparkle(cx + 4, cy - 20, sparkR - 3);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return capsule_chute_drop_mono;
},
function(){
const wooden_sorting_bus_toy_mono = (() => {
  // 形ブロックが入る木製型はめバス　12fps・48コマ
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

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  function drawRoundedRect(x0, y0, x1, y1, r, outlineW, shadeFn) {
    const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r, hh = (y1 - y0) * 0.5 - r;
    for (let y = Math.floor(y0) - 2; y <= Math.ceil(y1) + 2; y++) {
      for (let x = Math.floor(x0) - 2; x <= Math.ceil(x1) + 2; x++) {
        const qx = Math.abs(x - mx) - hw, qy = Math.abs(y - my) - hh;
        const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
        if (d > 0.4) continue;
        if (d > -outlineW) plot(x, y, INK);
        else plot(x, y, shadeFn(x, y, x - x0, y - y0, x1 - x0, y1 - y0) ? INK : PAPER);
      }
    }
  }

  // Draw crisp 5-point star block peeking from bus roof slot
  function drawStar(cx, cy, rOuter, rInner, rot) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot - Math.PI * 0.5 + i * Math.PI / 5;
      const r = (i & 1) === 0 ? rOuter : rInner;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const minX = Math.floor(cx - rOuter - 2), maxX = Math.ceil(cx + rOuter + 2);
    const minY = Math.floor(cy - rOuter - 2), maxY = Math.ceil(cy + rOuter + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d = polyDist(x, y, pts);
        if (d < -0.1) continue;
        if (d < 2.2) plot(x, y, INK);
        else {
          // Rich dark-mid engraved wood star block with crisp highlight top-left
          const lit = clamp((-(x - cx) * 0.45 - (y - cy) * 0.55) / rOuter, -0.5, 1);
          const dens = 9.2 - lit * 4.5;
          plot(x, y, BAYER[y & 3][x & 3] < dens ? INK : PAPER);
        }
      }
    }
  }

  // Draw spinning wooden wheel with hub bolt & spoke ticks
  function drawWheel(cx, cy, r, rot) {
    const minX = Math.floor(cx - r - 2), maxX = Math.ceil(cx + r + 2);
    const minY = Math.floor(cy - r - 2), maxY = Math.ceil(cy + r + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r + 0.4) continue;
        // Thick ink outer tire
        if (d > r - 4.4) {
          // Crisp tire highlight arc upper-left
          const lit = (dx < 0 && dy < 0 && d > r - 2.6 && d < r - 1.3);
          plot(x, y, lit ? PAPER : INK);
          continue;
        }
        // Bright wooden wheel rim
        if (d > r * 0.34) {
          const ang = Math.atan2(dy, dx) + rot;
          const spoke = Math.abs(Math.sin(ang * 2)) < 0.22;
          const rimShade = d > r - 6.4 ? 10 : (spoke ? 9 : 2.2);
          plot(x, y, BAYER[y & 3][x & 3] < rimShade ? INK : PAPER);
          continue;
        }
        // Center axle nut
        plot(x, y, d > r * 0.16 ? INK : PAPER);
      }
    }
  }

  // Recessed cutout holes in bus side panel (dark wooden interior!)
  function drawShapeHoles(bobY) {
    // 1. Circle hole (left)
    const ccx = 41, ccy = 83 + bobY, cr = 9.0;
    for (let y = Math.floor(ccy - cr - 1); y <= Math.ceil(ccy + cr + 1); y++) {
      for (let x = Math.floor(ccx - cr - 1); x <= Math.ceil(ccx + cr + 1); x++) {
        const d = Math.hypot(x - ccx, y - ccy);
        if (d <= cr) {
          if (d > cr - 2.0) plot(x, y, INK);
          else if (x - ccx + y - ccy < -4) plot(x, y, INK); // inner depth shadow top-left
          else plot(x, y, BAYER[y & 3][x & 3] < 13.5 ? INK : PAPER);
        } else if (d < cr + 1.5 && (y > ccy)) {
          plot(x, y, PAPER); // lower bevel highlight rim
        }
      }
    }

    // 2. Triangle hole (center)
    const tri = [[67, 74 + bobY], [57, 92 + bobY], [77, 92 + bobY]];
    for (let y = Math.floor(72 + bobY); y <= Math.ceil(94 + bobY); y++) {
      for (let x = 55; x <= 79; x++) {
        const d = polyDist(x, y, tri);
        if (d >= 0) {
          if (d < 2.0) plot(x, y, INK);
          else plot(x, y, (y < 82 + bobY || BAYER[y & 3][x & 3] < 13.0) ? INK : PAPER);
        }
      }
    }

    // 3. Square hole (right-middle)
    const sqx0 = 84, sqy0 = 75 + bobY, sqx1 = 100, sqy1 = 91 + bobY;
    for (let y = Math.floor(sqy0); y <= Math.ceil(sqy1); y++) {
      for (let x = sqx0; x <= sqx1; x++) {
        const edge = x < sqx0 + 2 || x > sqx1 - 2 || y < sqy0 + 2 || y > sqy1 - 2;
        if (edge) plot(x, y, INK);
        else plot(x, y, (y < sqy0 + 5 || BAYER[y & 3][x & 3] < 13.5) ? INK : PAPER);
      }
    }
  }

  const TOTAL = 48;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const phase = t * Math.PI * 2;
    px.fill(0);

    // Subtle cheerful bounce of the toy bus on its axles
    const bobY = Math.round(Math.sin(phase * 2) * 1.4);
    const wheelRot = phase * 2;

    // 1. Star block peeking/bobbing up & down from the top roof slot!
    const starRise = Math.sin(phase) * 7.5 + 3.0; // rises nicely, peeks clearly
    const starY = 47 + bobY - starRise;
    const starRot = Math.sin(phase) * 0.22;
    drawStar(73, starY, 17, 7.6, starRot);

    // 2. Ground shadow beneath bus tires
    for (let x = 22; x <= 134; x++) {
      if ((x & 1) === 0 || (x > 36 && x < 120)) {
        plot(x, 128, INK);
        if (x > 28 && x < 128 && (x % 3 !== 0)) plot(x, 129, INK);
      }
    }

    // 3. Upper roof trim & cap (x: 20..126, y: 47..58)
    drawRoundedRect(20, 47 + bobY, 126, 59 + bobY, 6, 2.5, (x, y, lx, ly, w, h) => {
      if (ly < 3.6) return false; // crisp sunlit roof edge
      return BAYER[y & 3][x & 3] < (3.0 + (ly / h) * 3.0);
    });

    // Subtle roof block slot rim opening
    for (let x = 57; x <= 89; x++) {
      plot(x, 48 + bobY, INK);
      plot(x, 49 + bobY, INK);
      plot(x, 50 + bobY, x > 59 && x < 87 ? INK : PAPER);
    }

    // 4. Main upper pale wood bus body ("yellow" panel)
    drawRoundedRect(17, 56 + bobY, 134, 98 + bobY, 6, 2.7, (x, y, lx, ly, w, h) => {
      // Subtle horizontal wood grain streaks
      const grain = Math.sin(ly * 0.55 + Math.sin(lx * 0.06) * 1.4);
      let d = 1.6 + (ly / h) * 2.2 + (grain > 0.78 ? 2.5 : 0);
      if (lx < 5) d += 3.0;
      if (lx > w - 6) d += 3.5;
      return BAYER[y & 3][x & 3] < d;
    });

    // 5. Lower darker engraved body skirt ("blue" band)
    drawRoundedRect(17, 96 + bobY, 134, 114 + bobY, 5, 2.6, (x, y, lx, ly, w, h) => {
      // Diagonal woodcut hatch for unmistakable blue/yellow value contrast!
      const hatch = ((x + y) % 4 === 0);
      const d = 8.4 + (ly / h) * 3.5 + (hatch ? 4.2 : 0);
      if (ly < 3.4) return false; // bright crisp trim stripe separating yellow & blue
      return BAYER[y & 3][x & 3] < d;
    });

    // 6. Front cab windshield glass on right side
    drawRoundedRect(109, 64 + bobY, 128, 90 + bobY, 3, 2.2, (x, y, lx, ly) => {
      // Diagonal shiny white reflection streaks across cab glass
      const streak = Math.abs((lx - ly * 0.85) - 4) < 2.2 || Math.abs((lx - ly * 0.85) - 10) < 1.2;
      if (streak) return false;
      return BAYER[y & 3][x & 3] < 8.5;
    });

    // 7. Three wooden shape-sorter cutout holes on left/middle panel
    drawShapeHoles(bobY);

    // 8. Front bumper & round headlight at right nose
    drawRoundedRect(131, 102 + bobY, 139, 111 + bobY, 3, 2.1, (x, y, lx, ly) => ly > 4);
    for (let y = 94 + bobY; y <= 104 + bobY; y++) {
      for (let x = 128; x <= 137; x++) {
        const d = Math.hypot(x - 132.5, y - (99 + bobY));
        if (d <= 4.5) plot(x, y, d > 2.6 ? INK : PAPER);
      }
    }

    // 9. Rear small red tail-light nub on left edge
    drawRoundedRect(13, 100 + bobY, 20, 108 + bobY, 2, 2.0, (x, y) => BAYER[y & 3][x & 3] < 10);

    // 10. Two spinning wheels positioned solidly at lower chassis
    drawWheel(46, 113, 15.5, wheelRot);
    drawWheel(106, 113, 15.5, wheelRot);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_sorting_bus_toy_mono;
},
function(){
const mirror_prism_wand_mono = (() => {
  // 多面水晶が回るプリズム魔法杖　12fps・48コマ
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

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  // Static wand shaft + pommel + winged guard collar along diagonal from (26,130) to (86,70)
  const base = new Uint8Array(S * S);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      // Pommel orb at bottom-left (27, 129)
      const dp = Math.hypot(x - 27, y - 129);
      if (dp <= 9.0) {
        if (dp > 6.6) base[y * S + x] = 2;
        else {
          const lit = clamp((-(x - 27) * 0.5 - (y - 129) * 0.5) / 8, -0.5, 1);
          base[y * S + x] = (lit > 0.35 || BAYER[y & 3][x & 3] < 8.5 - lit * 4.5) ? (lit > 0.35 ? 1 : 2) : 1;
        }
        continue;
      }

      // Main cylindrical wand shaft from (32,124) to (84,72)
      const ax = 32, ay = 124, bx = 84, by = 72;
      const dx = bx - ax, dy = by - ay;
      const len = Math.hypot(dx, dy);
      const t = ((x - ax) * dx + (y - ay) * dy) / (len * len);
      const cross = ((x - ax) * (-dy) + (y - ay) * dx) / len; // perpendicular signed dist
      if (t >= 0 && t <= 1.02) {
        const halfW = 5.4 + t * 2.2;
        const ad = Math.abs(cross);
        if (ad <= halfW) {
          if (ad > halfW - 2.1 || t < 0.04 || t > 0.96) {
            base[y * S + x] = 2;
          } else {
            // Spiral silver engraving grip bands along handle
            const band = Math.sin(t * 28 + cross * 0.45);
            let dens = 2.0 + (cross > 0.8 ? 6.5 : 0);
            if (cross < -1.0 && cross > -3.4) dens = 0; // crisp specular streak down shaft
            if (band > 0.65 && t < 0.68) dens += 6.5;
            base[y * S + x] = BAYER[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }

      // Flared ornate collar / wing mount holding floating prism around (83, 73)
      const collarPts = [[70, 74], [81, 61], [96, 68], [89, 85], [72, 86]];
      const dc = polyDist(x, y, collarPts);
      if (dc >= 0) {
        if (dc < 2.2) base[y * S + x] = 2;
        else {
          const lit = (x - y < 12) ? 2.5 : 8.5;
          base[y * S + x] = BAYER[y & 3][x & 3] < lit ? 2 : 1;
        }
      }
    }
  }

  // Draw crisp rotating octahedral crystal centered at (104, 52) tilted along wand axis
  function drawRing(cx, cy, rx, ry, rot, frontPass) {
    const steps = 64;
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      const isFront = ly >= 0;
      if (isFront !== frontPass) continue;
      const px0 = cx + lx * cosR - ly * sinR;
      const py0 = cy + lx * sinR + ly * cosR;
      // 1-bit gold ring: inked edges with white glint core
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= 4 && d > 1) plot(px0 + dx, py0 + dy, INK);
        }
      }
      plot(px0, py0, (i & 3) === 0 ? INK : PAPER);
    }
  }

  function drawOctahedron(cx, cy, yaw) {
    // 6 vertices in local coords (tall diamond tip aligned with tilt)
    const tilt = 0.62;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const pitch = 0.25;
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);

    function proj(vx, vy, vz) {
      // Yaw around vertical axis
      const x1 = vx * Math.cos(yaw) + vz * Math.sin(yaw);
      const z1 = -vx * Math.sin(yaw) + vz * Math.cos(yaw);
      // Slight pitch forward
      const y2 = vy * cosP - z1 * sinP;
      const z2 = vy * sinP + z1 * cosP;
      // Tilt wand diagonal
      const rx = x1 * cosT - y2 * sinT;
      const ry = x1 * sinT + y2 * cosT;
      return [cx + rx, cy + ry, z2];
    }

    const rEq = 21;
    const hTop = 27;
    const top = proj(0, -hTop, 0);
    const bot = proj(0, hTop, 0);
    const eq = [
      proj(rEq, 0, 0),
      proj(0, 0, rEq),
      proj(-rEq, 0, 0),
      proj(0, 0, -rEq)
    ];

    const faces = [
      [top, eq[0], eq[1]],
      [top, eq[1], eq[2]],
      [top, eq[2], eq[3]],
      [top, eq[3], eq[0]],
      [bot, eq[1], eq[0]],
      [bot, eq[2], eq[1]],
      [bot, eq[3], eq[2]],
      [bot, eq[0], eq[3]]
    ];

    // Sort back-to-front by average Z and shade crisp flat facets!
    const drawn = [];
    for (let i = 0; i < faces.length; i++) {
      const [a, b, c] = faces[i];
      const abx = b[0] - a[0], aby = b[1] - a[1];
      const acx = c[0] - a[0], acy = c[1] - a[1];
      const crossZ = abx * acy - aby * acx;
      if (crossZ <= 0) continue; // front face only
      const nx = (a[0] + b[0] + c[0]) / 3 - cx;
      const ny = (a[1] + b[1] + c[1]) / 3 - cy;
      const lit = clamp((-nx * 0.45 - ny * 0.65) / 14 + 0.5, 0, 1);
      drawn.push({ tri: [a, b, c], z: (a[2] + b[2] + c[2]) / 3, lit, idx: i });
    }
    drawn.sort((p, q) => p.z - q.z);

    for (const f of drawn) {
      const pts = f.tri.map(v => [v[0], v[1]]);
      const minX = Math.floor(Math.min(pts[0][0], pts[1][0], pts[2][0])) - 1;
      const maxX = Math.ceil(Math.max(pts[0][0], pts[1][0], pts[2][0])) + 1;
      const minY = Math.floor(Math.min(pts[0][1], pts[1][1], pts[2][1])) - 1;
      const maxY = Math.ceil(Math.max(pts[0][1], pts[1][1], pts[2][1])) + 1;
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const d = polyDist(x, y, pts);
          if (d < -0.1) continue;
          if (d < 2.0) plot(x, y, INK);
          else {
            if (f.lit > 0.72) plot(x, y, PAPER);
            else if (f.lit > 0.44) plot(x, y, BAYER[y & 3][x & 3] < 3.6 ? INK : PAPER);
            else if (f.lit > 0.22) plot(x, y, (((x - y + 200) % 4 === 0) || BAYER[y & 3][x & 3] < 6.8) ? INK : PAPER);
            else plot(x, y, BAYER[y & 3][x & 3] < 11.2 ? INK : PAPER);
          }
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, INK);
      plot(cx + i, cy + 1, INK);
      plot(cx - 1, cy + i, INK);
      plot(cx + 1, cy + i, INK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, PAPER);
      plot(cx, cy + i, PAPER);
    }
    plot(cx, cy, PAPER);
  }

  const motes = [
    [72, 34, 0, 7],
    [131, 30, 8, 6],
    [136, 70, 16, 7],
    [98, 22, 24, 5],
    [122, 86, 32, 6],
    [60, 56, 40, 5]
  ];

  const TOTAL = 48;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const phase = t * Math.PI * 2;
    for (let i = 0; i < S * S; i++) {
      const v = base[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    const pcx = 104, pcy = 52 + Math.sin(phase) * 1.8;
    // Back half of orbiting golden prism rings
    drawRing(pcx, pcy, 29, 10, 0.45 + Math.sin(phase) * 0.14, false);
    drawRing(pcx, pcy, 26, 9, -0.78 - Math.cos(phase) * 0.14, false);

    // Spinning 3D octahedral crystal
    drawOctahedron(pcx, pcy, phase);

    // Front half of orbiting rings wrapping cleanly in front of prism
    drawRing(pcx, pcy, 29, 10, 0.45 + Math.sin(phase) * 0.14, true);
    drawRing(pcx, pcy, 26, 9, -0.78 - Math.cos(phase) * 0.14, true);

    // Twinkling prismatic diamond motes floating gracefully
    for (const [mx, my, lag, maxR] of motes) {
      const p = ((f + lag) % 24) / 24;
      const amp = Math.sin(p * Math.PI);
      const r = Math.round(amp * maxR);
      if (r >= 2) sparkle(mx, my - p * 4, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mirror_prism_wand_mono;
},
function(){
const wooden_mitre_box_guide_mono = (() => {
  // 斜め切りを助ける木製マイター箱　12fps・36コマ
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

  function writePoly(buf, pts, outlineW, shadeFn) {
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const [x, y] of pts) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    for (let y = Math.floor(minY) - 2; y <= Math.ceil(maxY) + 2; y++) {
      for (let x = Math.floor(minX) - 2; x <= Math.ceil(maxX) + 2; x++) {
        if (x < 0 || x >= S || y < 0 || y >= S) continue;
        const d = polyDist(x, y, pts);
        if (d < 0) continue;
        if (d < outlineW) buf[y * S + x] = 2;
        else buf[y * S + x] = shadeFn(x, y, d);
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  // Layer 1 (behind saw blade): back wall of U-shaped mitre box & inside floor
  const backBuf = new Uint8Array(S * S);
  // Layer 2 (in front of saw blade): front wall of mitre box + wood piece edge + slots
  const frontBuf = new Uint8Array(S * S);

  // Perspective coordinates (left-end facing slightly left-front, spanning x: 18..134, y: 70..130)
  // Back wall top edge
  writePoly(backBuf, [[27, 68], [134, 68], [134, 80], [27, 80]], 2.4, (x, y) => {
    const grain = Math.sin((x - 27) * 0.08 + y * 0.45);
    return BAYER[y & 3][x & 3] < (1.8 + (grain > 0.72 ? 2.8 : 0)) ? 2 : 1;
  });
  // Back wall vertical inner face (darker recessed shadow)
  writePoly(backBuf, [[27, 79], [134, 79], [134, 114], [27, 114]], 2.4, (x, y) => {
    const hatch = ((x + y) % 5 === 0);
    const d = 5.5 + (y - 79) * 0.14 + (hatch ? 2.6 : 0);
    return BAYER[y & 3][x & 3] < d ? 2 : 1;
  });
  // Inner wood block resting inside U-channel
  writePoly(backBuf, [[24, 92], [132, 92], [132, 116], [24, 116]], 2.3, (x, y) => {
    const grain = Math.sin(y * 0.65 + Math.sin(x * 0.09) * 1.4);
    const d = 3.2 + (grain > 0.65 ? 3.5 : 0);
    return BAYER[y & 3][x & 3] < d ? 2 : 1;
  });
  // Side wooden end cap (left U-end showing channel thickness)
  writePoly(backBuf, [[18, 86], [30, 68], [30, 118], [18, 128]], 2.5, (x, y) => {
    const ring = Math.sin(Math.hypot(x - 26, (y - 98) * 0.7) * 0.75);
    return BAYER[y & 3][x & 3] < (5.0 + (ring > 0.6 ? 4.2 : 0)) ? 2 : 1;
  });

  // Cut vertical & 45-degree guide kerf notches into the back wall!
  function carveSlot(buf, xTop, yTop, xBot, yBot, w) {
    const minX = Math.floor(Math.min(xTop, xBot) - w - 2);
    const maxX = Math.ceil(Math.max(xTop, xBot) + w + 2);
    const minY = Math.floor(Math.min(yTop, yBot) - 1);
    const maxY = Math.ceil(Math.max(yTop, yBot) + 1);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (x < 0 || x >= S || y < 0 || y >= S) continue;
        if (distSeg(x, y, xTop, yTop, xBot, yBot) <= w) {
          if (buf[y * S + x] !== 0) buf[y * S + x] = 2;
        }
      }
    }
  }
  carveSlot(backBuf, 54, 69, 54, 102, 2.0);
  carveSlot(backBuf, 84, 69, 71, 102, 2.1); // active 45-deg slot behind blade
  carveSlot(backBuf, 110, 69, 110, 102, 2.0);

  // Front wall top bevel (x: 18..126, y: 84..94)
  writePoly(frontBuf, [[18, 84], [126, 84], [134, 78], [26, 78]], 2.2, (x, y) => {
    const grain = Math.sin(x * 0.09 + y * 0.35);
    return BAYER[y & 3][x & 3] < (1.4 + (grain > 0.78 ? 2.5 : 0)) ? 2 : 1;
  });

  // Front main wall vertical white-wood face (x: 18..126, y: 86..122)
  writePoly(frontBuf, [[18, 86], [126, 86], [126, 122], [18, 122]], 2.6, (x, y) => {
    // Wood grain flowing horizontally with subtle oval knot on left
    const grain = Math.sin(y * 0.58 + Math.sin(x * 0.07) * 1.5);
    let d = 2.0 + (y - 86) * 0.09 + (grain > 0.68 ? 4.2 : 0);
    // Crisp bright edge along top bevel lip
    if (y < 90) d = 0.2;
    return BAYER[y & 3][x & 3] < d ? 2 : 1;
  });

  // Right vertical thickness face (darkest shadow side)
  writePoly(frontBuf, [[125, 86], [135, 76], [135, 114], [125, 122]], 2.5, (x, y) => {
    const hatch = ((x - y + 200) % 4 === 0);
    return (hatch || BAYER[y & 3][x & 3] < 9.5) ? 2 : 1;
  });

  // Base flange lip along very bottom (x: 15..128, y: 120..131)
  writePoly(frontBuf, [[15, 120], [128, 120], [135, 112], [135, 121], [127, 130], [15, 130]], 2.5, (x, y) => {
    if (y < 123) return BAYER[y & 3][x & 3] < 3.5 ? 2 : 1;
    const hatch = ((x + y) % 4 === 0);
    return (hatch || BAYER[y & 3][x & 3] < 9.5) ? 2 : 1;
  });

  // Cut matching crisp guide kerf slots straight down the front wall!
  // Wait: leave a narrow transparent gap inside the active slot so blade peeks cleanly
  function carveFrontSlot(x0, y0, x1, y1, halfW) {
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / (y1 - y0);
      const cx = x0 + (x1 - x0) * t;
      for (let x = Math.floor(cx - halfW - 1.5); x <= Math.ceil(cx + halfW + 1.5); x++) {
        if (x < 0 || x >= S) continue;
        const d = Math.abs(x - cx);
        if (d <= halfW) frontBuf[y * S + x] = 2;
      }
    }
  }
  carveFrontSlot(46, 84, 46, 116, 1.9);
  carveFrontSlot(75, 84, 67, 114, 2.2); // 45-degree active mitre guide slot
  carveFrontSlot(101, 84, 101, 116, 1.9);

  // Small brass corner dowel rivets on front wall
  for (const [rx, ry] of [[26, 113], [118, 113], [26, 95]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) frontBuf[(ry + dy) * S + (rx + dx)] = 2;
      }
    }
    frontBuf[(ry - 1) * S + (rx - 1)] = 1;
  }

  // Draw diagonal backsaw blade + wood handle sliding along the guide slot
  function drawSaw(slide) {
    // Slide moves smoothly along angled direction (right-up to left-down)
    const sx = slide * 11;
    const sy = -slide * 8;

    // Blade spine & rectangular steel sheet angled at ~18 degrees
    const bx0 = 36 + sx, by0 = 36 + sy;
    const bx1 = 109 + sx, by1 = 50 + sy;
    const bladeH = 40;
    const bladePts = [
      [bx0, by0],
      [bx1, by1],
      [bx1 - 2, by1 + bladeH],
      [bx0 - 2, by0 + bladeH]
    ];
    for (let y = Math.floor(by0) - 2; y <= Math.ceil(by1 + bladeH) + 2; y++) {
      for (let x = Math.floor(bx0) - 4; x <= Math.ceil(bx1) + 2; x++) {
        const d = polyDist(x, y, bladePts);
        if (d < -0.1) continue;
        // Spine bar across top of backsaw (dark steel reinforced back)
        const dTop = distSeg(x, y, bx0, by0, bx1, by1);
        if (dTop < 7.0) {
          if (dTop < 2.2 || dTop > 5.0 || d < 2.0) plot(x, y, INK);
          else plot(x, y, BAYER[y & 3][x & 3] < 4.5 ? INK : PAPER);
          continue;
        }
        if (d < 2.2) {
          plot(x, y, INK);
          continue;
        }
        // Polished silver steel blade with crisp diagonal white sheen ribbon
        const u = (x - bx0) * 0.7 + (y - by0) * 0.55;
        const sheen = (u > 14 && u < 26) || (u > 44 && u < 50);
        if (sheen) plot(x, y, PAPER);
        else plot(x, y, BAYER[y & 3][x & 3] < 3.8 ? INK : PAPER);
      }
    }

    // Wooden carved saw handle gripping right edge of blade
    const hx0 = bx1 - 6, hy0 = by1 - 8;
    const handlePts = [
      [hx0, hy0],
      [hx0 + 20, hy0 - 6],
      [hx0 + 29, hy0 + 4],
      [hx0 + 25, hy0 + 26],
      [hx0 + 13, hy0 + 30],
      [hx0 - 2, hy0 + 24]
    ];
    const holePts = [
      [hx0 + 8, hy0 + 6],
      [hx0 + 17, hy0 + 3],
      [hx0 + 19, hy0 + 17],
      [hx0 + 9, hy0 + 20]
    ];
    for (let y = Math.floor(hy0) - 8; y <= Math.ceil(hy0 + 34); y++) {
      for (let x = Math.floor(hx0) - 4; x <= Math.ceil(hx0 + 32); x++) {
        const dHole = polyDist(x, y, holePts);
        if (dHole > 0) {
          if (dHole < 2.0) plot(x, y, INK);
          continue; // transparent finger grip cutout
        }
        const d = polyDist(x, y, handlePts);
        if (d < -0.1) continue;
        if (d < 2.4) plot(x, y, INK);
        else {
          // Dark walnut wood handle crosshatch with crisp highlight ridge
          const lit = (y - hy0 < 6) ? 3.5 : 10.5;
          const hatch = ((x + y) % 4 === 0) && y - hy0 > 8;
          plot(x, y, (hatch || BAYER[y & 3][x & 3] < lit) ? INK : PAPER);
        }
      }
    }
    // Two brass rivets holding saw handle to blade
    for (const [rx, ry] of [[hx0 + 2, hy0 + 10], [hx0 + 2, hy0 + 21]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4) plot(rx + dx, ry + dy, dx === -1 && dy === -1 ? PAPER : INK);
        }
      }
    }
  }

  const TOTAL = 36;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    // Smooth saw push-pull stroke along the guide kerf
    const slide = Math.sin(t * Math.PI * 2) * 0.55;

    // 1. Copy back wall of mitre box
    for (let i = 0; i < S * S; i++) {
      const v = backBuf[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    // 2. Draw sliding steel saw sandwiched neatly inside the U-channel!
    drawSaw(slide);

    // 3. Draw front wall of mitre box over the lower teeth of the saw blade
    for (let i = 0; i < S * S; i++) {
      const v = frontBuf[i];
      if (v !== 0) px[i] = v === 2 ? INK : PAPER;
    }

    // 4. Tiny falling wood sawdust specks popping out of active guide kerf
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 9) % 18) / 18;
      const sx = Math.round(73 - k * 2 + Math.sin(p * 5 + k) * 4);
      const sy = Math.round(86 + p * 22);
      if (sy < 126 && p < 0.85) {
        plot(sx, sy, PAPER);
        plot(sx + 1, sy, INK);
        plot(sx, sy + 1, INK);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_mitre_box_guide_mono;
},
function(){
const hand_call_me_gesture_mono = (() => {
  // 受話器を真似るもしもしの手　12fps・28コマ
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

  // Signed distance to a rounded capsule segment (great for smooth organic fingers & palm!)
  function sdCap(x, y, ax, ay, bx, by, rA, rB) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((x - ax) * dx + (y - ay) * dy) / len2, 0, 1) : 0;
    const cx = ax + dx * t, cy = ay + dy * t;
    const r = rA + (rB - rA) * t;
    return Math.hypot(x - cx, y - cy) - r;
  }

  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  // Pre-render the sculpted "call me / shaka" hand onto an offscreen integer buffer
  // Pivot near wrist bottom-center (74, 126) so rocking rotation is super natural & fast!
  const handBuf = new Uint8Array(S * S);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      // Wrist & lower forearm extending gently downward
      const wrist = sdCap(x, y, 74, 102, 70, 127, 17, 14.5);
      // Main rounded palm meat (fleshy mound)
      const palm = sdCap(x, y, 60, 82, 86, 86, 22, 20);
      // Lower thumb heel pad (thenar eminence)
      const heel = sdCap(x, y, 80, 96, 94, 88, 16, 14);
      // Extended pinky finger raised sharply upper-left!
      const pinky = sdCap(x, y, 47, 74, 30, 34, 9.5, 7.6);
      // Extended thumb jutting out right-horizontal with cute slight upward curve tip
      const thumb = sdCap(x, y, 94, 80, 126, 73, 10.5, 8.2);

      // Fuse outer silhouette smoothly
      let dOut = smin(wrist, palm, 7.5);
      dOut = smin(dOut, heel, 7.0);
      dOut = smin(dOut, pinky, 5.5);
      dOut = smin(dOut, thumb, 6.5);

      // Three curled middle fingers resting snugly against the upper palm
      const fRing = sdCap(x, y, 56, 62, 57, 77, 8.2, 8.0);
      const fMid = sdCap(x, y, 72, 56, 72, 74, 9.0, 8.8);
      const fIdx = sdCap(x, y, 89, 59, 88, 76, 8.5, 8.4);
      dOut = smin(dOut, fRing, 2.5);
      dOut = smin(dOut, fMid, 2.5);
      dOut = smin(dOut, fIdx, 2.5);

      if (dOut > 0.6) continue;

      // Crisp hand-engraved outer ink outline (2.8px)
      if (dOut > -2.6) {
        handBuf[y * S + x] = 2;
        continue;
      }

      // Inner curled-finger divider creases for unmistakable hand readability!
      const dCrease1 = Math.min(
        distSeg(x, y, 48, 63, 49, 77),
        distSeg(x, y, 64, 57, 64, 77),
        distSeg(x, y, 81, 58, 80, 77),
        distSeg(x, y, 96, 62, 95, 76)
      );
      const dFold = Math.min(
        distSeg(x, y, 51, 79, 86, 80), // curled fingertip tuck fold
        distSeg(x, y, 60, 96, 84, 92)  // lower palm lifeline crease
      );
      if (dCrease1 < 1.35 || dFold < 1.25) {
        handBuf[y * S + x] = 2;
        continue;
      }

      // Cute engraved fingernails on extended pinky & thumb tips
      const nailPinky = sdCap(x, y, 29.5, 31.5, 31, 36.5, 4.4, 3.8);
      const nailThumb = sdCap(x, y, 125.5, 70.5, 128.5, 72.5, 4.2, 3.4);
      if (nailPinky < 0 && nailPinky > -1.2) {
        handBuf[y * S + x] = 2;
        continue;
      }
      if (nailThumb < 0 && nailThumb > -1.2) {
        handBuf[y * S + x] = 2;
        continue;
      }

      // Classic warm portrait engraving shading: top-left lit pure white, softer mid-tone shadow!
      let dens = 0.0;
      const shadowZone = (x - 58) * 0.07 + (y - 72) * 0.11;
      dens = clamp(shadowZone - 1.4, 0, 8.2);

      if (y < 50 || (x > 96 && y < 74) || (y > 53 && y < 65 && x > 50 && x < 92)) {
        dens -= 3.8;
      }
      if (y > 76 && y < 86 && x > 52 && x < 92) dens += 3.2;
      if (y > 106) {
        dens += 1.6;
        if (((x + y) % 5 === 0) && x > 72) dens += 3.2;
      }
      if (x > 94 && y > 79) dens += 2.6;

      const hatch = ((x - y + 200) % 5 === 0) && dens > 5.0;
      handBuf[y * S + x] = (hatch || BAYER[y & 3][x & 3] < dens) ? 2 : 1;
    }
  }

  // Draw crisp ringing "ring-ring!" curved sound arcs around pinky & thumb!
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  function drawArcWaves(cx, cy, baseR, a0, a1, showOuter) {
    for (let ring = 0; ring < (showOuter ? 2 : 1); ring++) {
      const r = baseR + ring * 7;
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const a = a0 + (a1 - a0) * (i / steps);
        const ax = cx + Math.cos(a) * r;
        const ay = cy + Math.sin(a) * r;
        plot(ax, ay, INK);
        plot(ax + 1, ay, INK);
      }
    }
  }

  const TOTAL = 28;
  const PIV_X = 72;
  const PIV_Y = 122;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const phase = t * Math.PI * 2;
    // Playful rocking tilt back-and-forth between pinky and thumb!
    const ang = Math.sin(phase) * 0.14;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    px.fill(0);

    // Rotate precomputed hand cleanly with slight scale (0.94) so occ sits comfortably around 82%!
    const invS = 1.06;
    for (let y = 14; y < 142; y++) {
      const dy = (y - PIV_Y) * invS;
      for (let x = 14; x < 142; x++) {
        const dx = (x - PIV_X) * invS;
        const sx = Math.round(PIV_X + dx * cosA + dy * sinA);
        const sy = Math.round(PIV_Y - dx * sinA + dy * cosA);
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const v = handBuf[sy * S + sx];
        if (v !== 0) px[y * S + x] = v === 2 ? INK : PAPER;
      }
    }

    // Alternating cute ringing wave arcs near pinky (left) and thumb (right)
    const swingLeft = Math.sin(phase) < -0.1;
    const swingRight = Math.sin(phase) > 0.1;
    if (swingLeft) {
      drawArcWaves(32, 39, 13 + Math.round(Math.abs(Math.sin(phase)) * 2), Math.PI * 0.78, Math.PI * 1.28, Math.sin(phase) < -0.55);
    }
    if (swingRight) {
      drawArcWaves(120, 74, 12 + Math.round(Math.abs(Math.sin(phase)) * 2), -Math.PI * 0.35, Math.PI * 0.15, Math.sin(phase) > 0.55);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hand_call_me_gesture_mono;
},
function(){
const skate_spinner_board_mono = (() => {
  // 回転を練習する青いスピンボード　12fps・48コマ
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

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  function drawSpinArcs(phase) {
    const cx = 78, cy = 92;
    const arcs = [
      [58, 26, 0.15, 1.45],
      [60, 27, 3.25, 4.45],
      [48, 21, 1.78, 2.75]
    ];
    for (let i = 0; i < arcs.length; i++) {
      const [rx, ry, a0, a1] = arcs[i];
      const off = phase + i * 0.55;
      for (let s = 0; s <= 24; s++) {
        if ((s & 3) === 3) continue;
        const a = off + a0 + (a1 - a0) * (s / 24);
        const ax = Math.round(cx + Math.cos(a) * rx);
        const ay = Math.round(cy + Math.sin(a) * ry);
        if (ay > 16 && ay < 142 && ax > 14 && ax < 142) {
          plot(ax, ay, INK);
          if (s > 18) plot(ax, ay + 1, INK);
        }
      }
    }
  }

  const HALF_L = 56;
  const HALF_W = 24;
  const THICK = 11;
  const topPts = [];
  const wallPts = [];

  for (let u = -HALF_L; u <= HALF_L; u += 1.0) {
    const un = u / HALF_L;
    const endT = Math.max(0, (Math.abs(un) - 0.66) / 0.34);
    const wMax = HALF_W * Math.sqrt(Math.max(0.02, 1 - endT * endT * 0.88));
    const curveY = 12 - un * un * 26;

    for (let v = -wMax; v <= wMax; v += 1.0) {
      const distRim = Math.min(wMax - Math.abs(v), (1 - Math.abs(un)) * HALF_L);
      const distC = Math.hypot(u, v);
      let tone = 1;
      if (distC < 11.0 && distC > 8.6) tone = 3;
      else if (distC <= 8.6 && distC > 3.6) tone = 0;
      else if (distC <= 3.6) tone = 3;
      else if (distRim < 4.5) tone = 0;
      else if (Math.abs(Math.abs(u) - 25) < 1.1 && Math.abs(v) < wMax - 5) tone = 3;
      else if (v < -wMax * 0.25 && Math.abs(un) < 0.78) tone = 0;
      else if (v > wMax * 0.35) tone = 2;
      topPts.push(u, curveY, v, tone, un);
    }

    for (let dy = 1.5; dy <= THICK; dy += 1.0) {
      const wTone = dy < 3.6 ? 0 : (dy > THICK - 2.2 ? 3 : 2);
      wallPts.push(u, curveY + dy, wMax, wTone);
      wallPts.push(u, curveY + dy, -wMax, wTone);
    }
  }
  for (const side of [-1, 1]) {
    const u = side * HALF_L;
    const curveY = 12 - 26;
    for (let v = -8.5; v <= 8.5; v += 1.0) {
      for (let dy = 1.5; dy <= THICK; dy += 1.0) {
        wallPts.push(u, curveY + dy, v, dy < 3.6 ? 0 : 2);
      }
    }
  }

  const TOTAL = 48;
  const zBuf = new Float32Array(S * S);
  const colBuf = new Uint8Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    const yaw = -0.32 + t * Math.PI * 2;
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const pitch = 0.60;
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);

    px.fill(0);
    zBuf.fill(-1e9);
    maskBuf.fill(0);

    for (let y = 98; y <= 119; y++) {
      for (let x = 44; x <= 112; x++) {
        const dx = (x - 78) / 28;
        const dy = (y - 109) / 8;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0 && BAYER[y & 3][x & 3] < (1 - d2) * 8.0) plot(x, y, INK);
      }
    }

    drawSpinArcs(t * Math.PI * 2);

    for (let i = 0; i < wallPts.length; i += 4) {
      const wx = wallPts[i], wy = wallPts[i + 1], wz = wallPts[i + 2], tone = wallPts[i + 3];
      const x1 = wx * cosY + wz * sinY;
      const z1 = -wx * sinY + wz * cosY;
      const y2 = wy * cosP - z1 * sinP;
      const z2 = wy * sinP + z1 * cosP - 0.8;
      const sx = (78 + x1 + 0.5) | 0;
      const sy = (78 + y2 + 0.5) | 0;
      if (sx < 10 || sx >= S - 10 || sy < 10 || sy >= S - 10) continue;
      const idx = sy * S + sx;
      if (z2 > zBuf[idx]) {
        zBuf[idx] = z2;
        maskBuf[idx] = 1;
        if (tone === 0) colBuf[idx] = 1;
        else if (tone === 3) colBuf[idx] = 2;
        else colBuf[idx] = (((sx + sy) % 3 === 0) || BAYER[sy & 3][sx & 3] < 9.5) ? 2 : 1;
      }
    }

    for (let i = 0; i < topPts.length; i += 5) {
      const wx = topPts[i], wy = topPts[i + 1], wz = topPts[i + 2], tone = topPts[i + 3], un = topPts[i + 4];
      const x1 = wx * cosY + wz * sinY;
      const z1 = -wx * sinY + wz * cosY;
      const y2 = wy * cosP - z1 * sinP;
      const z2 = wy * sinP + z1 * cosP + 1.2;
      const sx = (78 + x1 + 0.5) | 0;
      const sy = (78 + y2 + 0.5) | 0;
      if (sx < 10 || sx >= S - 10 || sy < 10 || sy >= S - 10) continue;
      const idx = sy * S + sx;
      if (z2 >= zBuf[idx]) {
        zBuf[idx] = z2;
        maskBuf[idx] = 1;
        if (tone === 0) colBuf[idx] = 1;
        else if (tone === 3) colBuf[idx] = 2;
        else if (tone === 1) {
          const shine = Math.sin(un * 2.4 + yaw * 1.3);
          const d = shine > 0.35 ? 0.5 : 3.2;
          colBuf[idx] = BAYER[sy & 3][sx & 3] < d ? 2 : 1;
        } else {
          const d = 5.4 + (((sx - sy + 200) % 6 === 0) ? 2.5 : 0);
          colBuf[idx] = BAYER[sy & 3][sx & 3] < d ? 2 : 1;
        }
      }
    }

    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const i = row + x;
        if (!maskBuf[i]) continue;
        const border = (
          !maskBuf[i - 1] || !maskBuf[i + 1] ||
          !maskBuf[i - S] || !maskBuf[i + S] ||
          !maskBuf[i - 2] || !maskBuf[i + 2] ||
          !maskBuf[i - S * 2] || !maskBuf[i + S * 2]
        );
        px[i] = border ? INK : (colBuf[i] === 2 ? INK : PAPER);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return skate_spinner_board_mono;
},
function(){
const eraser_dust_broom_mini_mono = (() => {
  // 消しカスを集める卓上ミニちりとり　12fps・36コマ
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

  const panBuf = new Uint8Array(S * S);

  function fillPanPoly(pts, outlineW, shadeFn) {
    for (let y = 18; y < 138; y++) {
      for (let x = 14; x < 110; x++) {
        const d = polyDist(x, y, pts);
        if (d < 0) continue;
        if (d < outlineW) panBuf[y * S + x] = 2;
        else panBuf[y * S + x] = shadeFn(x, y);
      }
    }
  }

  fillPanPoly([[19, 30], [31, 22], [54, 52], [41, 61]], 2.6, (x, y) => {
    const hole = Math.hypot(x - 28, y - 31);
    if (hole < 3.4) return 0;
    if (hole < 5.2) return 2;
    return BAYER[y & 3][x & 3] < (1.6 + (y - 24) * 0.05) ? 2 : 1;
  });

  fillPanPoly([[26, 62], [72, 54], [99, 107], [38, 128]], 2.7, (x, y) => {
    const dLip = distSeg(x, y, 38, 128, 99, 107);
    if (dLip < 8.5) {
      if (dLip > 6.6) return 2;
      return ((x + y) % 4 === 0 || BAYER[y & 3][x & 3] < 10.5) ? 2 : 1;
    }
    const dLeft = distSeg(x, y, 26, 62, 38, 128);
    if (dLeft < 6.5) return BAYER[y & 3][x & 3] < 6.5 ? 2 : 1;
    return BAYER[y & 3][x & 3] < (1.2 + (y - 58) * 0.045) ? 2 : 1;
  });

  for (let i = 0; i < 42; i++) {
    const lx = 33 + Math.round(i * 0.2);
    const ly = 66 + Math.round(i * 1.25);
    if (ly < 118) panBuf[ly * S + lx] = 1;
  }

  const crumbs = [[54, 104], [61, 109], [48, 110], [67, 102], [58, 96], [73, 106]];
  for (const [cx, cy] of crumbs) {
    panBuf[cy * S + cx] = 2;
    panBuf[cy * S + (cx + 1)] = 1;
    panBuf[(cy + 1) * S + cx] = 2;
  }

  const BW = 96, BC = 48;
  const brushBuf = new Uint8Array(BW * BW);
  const bPts = [[-18, 4], [18, 4], [25, 36], [-25, 36]];
  const hPts = [
    [-19, -5], [-8, -16], [10, -40], [23, -36],
    [10, -14], [19, -5], [19, 6], [-19, 6]
  ];

  for (let ly = -44; ly <= 40; ly++) {
    for (let lx = -30; lx <= 30; lx++) {
      const bx = lx + BC, by = ly + BC;
      if (Math.hypot(lx - 14, ly + 33) < 3.0) continue;
      const dH = polyDist(lx, ly, hPts);
      if (dH >= -0.1) {
        if (dH < 2.4) brushBuf[by * BW + bx] = 2;
        else if (ly > 0.5 && ly < 4.5) brushBuf[by * BW + bx] = 1;
        else {
          const hatch = (((bx + by) % 4) === 0) && ly < -6;
          const lit = ly > -12 && lx < -4 ? 2.0 : 8.8;
          brushBuf[by * BW + bx] = (hatch || BAYER[by & 3][bx & 3] < lit) ? 2 : 1;
        }
        continue;
      }
      const dB = polyDist(lx, ly, bPts);
      if (dB >= -0.1) {
        if (dB < 2.2) brushBuf[by * BW + bx] = 2;
        else {
          const strand = Math.abs(Math.sin(lx * 0.92)) > 0.72;
          const tip = ly > 28 ? 6.5 : 1.5;
          brushBuf[by * BW + bx] = (strand || BAYER[by & 3][bx & 3] < tip) ? 2 : 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && xi < S && yi >= 0 && yi < S) px[yi * S + xi] = col;
  }

  const TOTAL = 36;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    for (let i = 0; i < S * S; i++) {
      const v = panBuf[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }

    let sweep = 0;
    let liftY = 0;
    if (f < 14) {
      const p = f / 14;
      sweep = Math.sin(p * Math.PI) * 1.05;
      liftY = Math.sin(p * Math.PI * 2) * 1.5;
    } else if (f < 28) {
      const p = (f - 14) / 14;
      sweep = Math.sin(p * Math.PI) * 0.85;
      liftY = -Math.sin(p * Math.PI) * 3.5;
    } else {
      const p = (f - 28) / 8;
      sweep = -Math.sin(p * Math.PI) * 0.14;
    }

    const pivX = 108 - sweep * 19;
    const pivY = 66 + sweep * 8 + liftY;
    const ang = 0.56 + sweep * 0.24;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    const x0 = Math.max(10, (pivX - 50) | 0);
    const x1 = Math.min(S - 10, (pivX + 50) | 0);
    const y0 = Math.max(10, (pivY - 50) | 0);
    const y1 = Math.min(S - 10, (pivY + 50) | 0);
    for (let y = y0; y <= y1; y++) {
      const dy = y - pivY;
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - pivX;
        const lx = Math.round(dx * cosA + dy * sinA) + BC;
        const ly = Math.round(-dx * sinA + dy * cosA) + BC;
        if (lx < 0 || lx >= BW || ly < 0 || ly >= BW) continue;
        const v = brushBuf[ly * BW + lx];
        if (v !== 0) px[row + x] = v === 2 ? INK : PAPER;
      }
    }

    if (sweep > 0.2) {
      for (let k = 0; k < 4; k++) {
        const dx = Math.round(79 - sweep * 13 - k * 4.5);
        const dy = Math.round(105 - k * 2.8 - sweep * 5);
        plot(dx, dy, INK);
        plot(dx + 1, dy - 1, PAPER);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eraser_dust_broom_mini_mono;
},
function(){
const charred_cedar_plank_mono = (() => {
  // 木目が浮き立つ焼き杉の黒板材　12fps・42コマ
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

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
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

  // Tall upright yakisugi charred cedar plank in crisp 3/4 view (y: 16..140 -> 79.5% height!)
  const topPoly = [[52, 16], [108, 16], [116, 25], [46, 25]];
  const leftPoly = [[42, 24], [50, 24], [50, 136], [42, 130]];
  const frontPoly = [[50, 24], [114, 24], [114, 138], [50, 138]];

  const base = new Uint8Array(S * S);      // 0 empty, 1 paper, 2 ink
  const grainRidge = new Float32Array(S * S); // 0..1 raised silver woodgrain crest height

  for (let y = 12; y <= 144; y++) {
    for (let x = 36; x <= 122; x++) {
      const idx = y * S + x;

      // Top end-grain bevel cap
      const dTop = polyDist(x, y, topPoly);
      if (dTop >= 0) {
        if (dTop < 2.2) base[idx] = 2;
        else {
          // Concentric end-grain growth arcs lit brighter on top plane!
          const ring = Math.sin(Math.hypot(x - 79, (y - 26) * 2.2) * 0.85);
          base[idx] = BAYER[y & 3][x & 3] < (4.2 + (ring > 0.35 ? 6.5 : 0)) ? 2 : 1;
        }
        continue;
      }

      // Narrow left side edge (charred plank thickness)
      const dLeft = polyDist(x, y, leftPoly);
      if (dLeft >= 0) {
        if (dLeft < 2.1) base[idx] = 2;
        else {
          // Vertical fine alligator-char texture lines
          const crack = (y % 9 === 0 && hash2(x, y) > 0.4);
          base[idx] = (crack || BAYER[y & 3][x & 3] < 11.8) ? 2 : 1;
        }
        continue;
      }

      // Main front charred cedar face with dramatic flowing cathedral woodgrain!
      const dFront = polyDist(x, y, frontPoly);
      if (dFront >= 0) {
        if (dFront < 2.5) {
          base[idx] = 2;
          continue;
        }
        // Cathedral woodgrain ring pattern centered softly around (80, 96)
        const dx = (x - 80) * 1.45;
        const dy = (y - 96) * 0.42;
        const warp = Math.sin(y * 0.065) * 3.8 + Math.cos(x * 0.09) * 1.6;
        const ringPhase = (Math.hypot(dx, dy) + warp) * 0.62;
        const grain = Math.sin(ringPhase);

        // Save high ridge crest for animated gliding silver sheen!
        const crest = clamp((grain - 0.15) / 0.85, 0, 1);
        grainRidge[idx] = crest;

        // Subtle horizontal micro-char cracks across deep dark cedar surface
        const microChar = hash2(x >> 2, y >> 1) > 0.90 && (y & 7) === 0;

        // Rich Japanese woodblock contrast: deep inked valleys with gleaming silver-white annual rings!
        let dens = 13.6 - crest * 11.5;
        if (microChar) dens += 4.5;
        // Slight crisp white rim highlight along left vertical bevel corner
        if (x < 54 && crest > 0.15) dens -= 5.0;
        base[idx] = BAYER[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  const TOTAL = 42;

  return function(frame = 0) {
    const f = ((frame % TOTAL) + TOTAL) % TOTAL;
    const t = f / TOTAL;
    // Calm diagonal silver sheen ribbon gliding smoothly from top-left to bottom-right!
    const sweepPos = -20 + t * 210;

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const v = base[i];
        if (v === 0) {
          px[i] = 0;
          continue;
        }
        const crest = grainRidge[i];
        if (crest > 0.25) {
          const bandD = Math.abs((x * 0.45 + y) - sweepPos);
          if (bandD < 14 && crest > 0.35) {
            // Pure gleaming silver sheen illuminating the raised woodgrain ridges!
            px[i] = (bandD < 8 || crest > 0.55) ? PAPER : (v === 2 ? INK : PAPER);
            continue;
          }
        }
        px[i] = v === 2 ? INK : PAPER;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return charred_cedar_plank_mono;
}
]);
