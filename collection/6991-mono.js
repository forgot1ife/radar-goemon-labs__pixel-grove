window.pixelBatch("6991-mono",[
function(){
const amber_lantern_staff_mono = (() => {
  // 琥珀の灯火が宿る旅人の長杖　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 transparent, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Quadratic spine sampling for the gnarled shepherd staff
  function staffPt(s) {
    if (s <= 0.62) {
      const u = s / 0.62;
      const cx = 42 + u * 22 + Math.sin(u * Math.PI * 2.5) * 1.6;
      const cy = 128 - u * 78;
      return [cx, cy, 6.2 - u * 1.1];
    }
    const u = (s - 0.62) / 0.38;
    const ang = Math.PI * 1.06 - u * Math.PI * 1.12;
    const cx = 86 + Math.cos(ang) * 23;
    const cy = 48 - Math.sin(ang) * 28;
    return [cx, cy, 5.1 - u * 1.8];
  }

  const spine = [];
  for (let i = 0; i <= 30; i++) {
    spine.push(staffPt(i / 30));
  }

  // Precompute staff static silhouette into base
  const knotPts = [
    [54, 89, 2.7], [51, 74, 2.5], [60, 62, 2.4],
    [40, 114, 2.3], [70, 33, 2.2]
  ];
  // Small moss leaves anchored directly to the upper shaft wrap (around x=59, y=58)
  const leafA = [[60, 58], [50, 48], [57, 50], [63, 56]];
  const leafB = [[58, 63], [47, 63], [52, 69], [61, 66]];

  function distSegInfo(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
    const nx = ax + dx * t, ny = ay + dy * t;
    const d = Math.hypot(px - nx, py - ny);
    const side = (px - nx) * (-dy) + (py - ny) * dx;
    return [d, t, side >= 0 ? 1 : -1];
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  // Fast per-segment distance buffer (only visits pixels inside tight segment boxes -> <4ms init!)
  const sdBuf = new Float32Array(N * N);
  const sBuf = new Float32Array(N * N);
  const sideBuf = new Int8Array(N * N);
  const rBuf = new Float32Array(N * N);
  sdBuf.fill(99);

  for (let i = 0; i < spine.length - 1; i++) {
    const a = spine[i], b = spine[i + 1];
    const pad = Math.ceil(Math.max(a[2], b[2]) + 3);
    const x0 = Math.max(14, Math.floor(Math.min(a[0], b[0]) - pad));
    const x1 = Math.min(120, Math.ceil(Math.max(a[0], b[0]) + pad));
    const y0 = Math.max(10, Math.floor(Math.min(a[1], b[1]) - pad));
    const y1 = Math.min(144, Math.ceil(Math.max(a[1], b[1]) + pad));
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len2 = dx * dx + dy * dy || 1;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / len2, 0, 1);
        const nx = a[0] + dx * t, ny = a[1] + dy * t;
        const d = Math.hypot(x - nx, y - ny);
        const r = a[2] + (b[2] - a[2]) * t;
        const sd = d - r;
        const idx = y * N + x;
        if (sd < sdBuf[idx]) {
          sdBuf[idx] = sd;
          sBuf[idx] = (i + t) / (spine.length - 1);
          sideBuf[idx] = ((x - nx) * (-dy) + (y - ny) * dx) >= 0 ? 1 : -1;
          rBuf[idx] = r;
        }
      }
    }
  }

  // Render static curved wooden staff with bark furrows, brass ferrule, twine wraps, and small moss leaves
  for (let y = 10; y < 145; y++) {
    for (let x = 22; x < 120; x++) {
      const idx = y * N + x;
      let best = sdBuf[idx];
      const bestS = sBuf[idx];
      const bestSide = sideBuf[idx];
      const bestR = rBuf[idx];

      // Ferrule bulb at bottom-left tip
      const dTip = Math.hypot(x - 36, y - 134) - 5.2;
      if (dTip < best && bestS < 0.1) best = dTip;
      // Slight bark knots
      for (let i = 0; i < knotPts.length; i++) {
        const kp = knotPts[i];
        const dk = Math.hypot(x - kp[0], y - kp[1]) - kp[2];
        if (dk < best) best = dk;
      }

      // Check hanging tip eyelet ring at hook end
      const ex = 109, ey = 47;
      if (Math.abs(x - ex) <= 6 && Math.abs(y - ey) <= 6) {
        const dEye = Math.abs(Math.hypot(x - ex, y - ey) - 3.6);
        if (dEye < 1.9) {
          base[idx] = dEye < 0.7 ? 1 : 2;
          continue;
        }
      }

      // Small decorative moss leaves near wrap
      if (x >= 46 && x <= 64 && y >= 47 && y <= 70 && best > 0.2) {
        const inLA = inPoly(x, y, leafA);
        const inLB = inPoly(x, y, leafB);
        if (inLA || inLB) {
          const poly = inLA ? leafA : leafB;
          const ridge = Math.abs((x - 56) * 0.6 + (y - 58) * 0.7);
          const onEdge = !inPoly(x - 1, y, poly) || !inPoly(x + 1, y, poly) ||
                         !inPoly(x, y - 1, poly) || !inPoly(x, y + 1, poly);
          if (onEdge) base[idx] = 2;
          else if (ridge < 1.1) base[idx] = 2;
          else base[idx] = bayer(x, y) < (inLA ? 0.25 : 0.45) ? 2 : 1;
          continue;
        }
      }

      if (best > 0.35) continue;
      // Bold 2.2px outer contour
      if (best > -2.1) {
        base[idx] = 2;
        continue;
      }

      // Brass/leather ferrule at bottom tip (s < 0.14)
      if (bestS < 0.14) {
        const u = clamp((best + bestR) / (2 * bestR), 0, 1);
        const ring = Math.abs((bestS * 55) % 1 - 0.5) < 0.12;
        if (ring) base[idx] = 2;
        else if (bestSide < 0 && u > 0.38) base[idx] = 1;
        else base[idx] = bayer(x, y) < (bestSide < 0 ? 0.24 : 0.68) ? 2 : 1;
        continue;
      }

      // Leather binding grip wraps around s = 0.28..0.46
      if (bestS > 0.26 && bestS < 0.46) {
        const band = ((bestS - 0.26) * 32 + bestSide * 0.35) % 1;
        const absBand = band < 0 ? band + 1 : band;
        if (absBand < 0.18 || absBand > 0.88) {
          base[idx] = 2;
        } else if (bestSide < 0) {
          base[idx] = absBand < 0.42 ? 1 : (bayer(x, y) < 0.28 ? 2 : 1);
        } else {
          base[idx] = bayer(x, y) < 0.72 ? 2 : 1;
        }
        continue;
      }

      // Carved dark wood bark with longitudinal grain furrows & crisp sunlit edge
      const grainPhase = (bestS * 26 + bestSide * 1.4 + hash2(x >> 2, y >> 2) * 0.7);
      const furrow = Math.abs(Math.sin(grainPhase * 3.1));
      if (bestSide < 0) {
        const dens = furrow > 0.88 ? 0.88 : 0.26 + (bestS > 0.62 ? 0.1 : 0);
        base[idx] = bayer(x, y) < dens ? 2 : 1;
      } else {
        const hatch = ((x + y) % 4 === 0);
        const dens = furrow > 0.76 ? 0.94 : (hatch ? 0.85 : 0.62);
        base[idx] = bayer(x, y) < dens ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  function drawLine(x0, y0, x1, y1, col, w) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(x0 + dx * i / steps);
      const py = Math.round(y0 + dy * i / steps);
      if (w <= 1) plot(px, py, col);
      else {
        for (let oy = -1; oy <= w - 2; oy++) {
          for (let ox = -1; ox <= w - 2; ox++) plot(px + ox, py + oy, col);
        }
      }
    }
  }

  // Sparkle 4-point woodcut star with black halo
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let i = -ri; i <= ri; i++) {
      plot(cx + i, cy, W);
      plot(cx, cy + i, W);
    }
    plot(cx - 1, cy, W); plot(cx + 1, cy, W);
    plot(cx, cy - 1, W); plot(cx, cy + 1, W);
  }

  // Precompute lantern local bitmap (w=46, h=70) centered at x=23, pivot at (23, 0)
  const LW = 46, LH = 72;
  const lant = new Uint8Array(LW * LH); // 0 none, 1 white, 2 black
  for (let ly = 0; ly < LH; ly++) {
    for (let lx = 0; lx < LW; lx++) {
      const dx = lx - 23;
      const adx = Math.abs(dx);
      // Hanging ring & bail chain (ly 0..10)
      if (ly >= 1 && ly <= 10) {
        if (adx <= 1.2 && ly >= 4) { lant[ly * LW + lx] = 2; continue; }
        const rd = Math.abs(Math.hypot(dx, ly - 3) - 2.6);
        if (rd < 1.2) { lant[ly * LW + lx] = 2; continue; }
      }
      // Top finial knob (ly 9..15)
      if (ly >= 9 && ly <= 16) {
        const kr = Math.hypot(dx, ly - 12.5);
        if (kr <= 3.8) {
          lant[ly * LW + lx] = kr >= 2.2 ? 2 : (dx < 0 && ly < 13 ? 1 : (bayer(lx, ly) < 0.55 ? 2 : 1));
          continue;
        }
      }
      // Flared domed lantern roof hood (ly 15..27)
      if (ly >= 15 && ly <= 27) {
        const u = (ly - 15) / 12;
        const hw = 4.5 + u * 13.5 + (u > 0.72 ? (u - 0.72) * 14 : 0);
        if (adx <= hw) {
          if (adx >= hw - 2.2 || ly <= 16.5 || ly >= 25.5) {
            lant[ly * LW + lx] = 2;
          } else {
            // Faceted metallic cap shading
            if (Math.abs(adx - hw * 0.42) < 1.0) lant[ly * LW + lx] = 2;
            else if (dx < -1 && adx < hw * 0.5) lant[ly * LW + lx] = bayer(lx, ly) < 0.16 ? 2 : 1;
            else if (dx >= 0) lant[ly * LW + lx] = bayer(lx, ly) < 0.68 ? 2 : 1;
            else lant[ly * LW + lx] = bayer(lx, ly) < 0.34 ? 2 : 1;
          }
          continue;
        }
      }
      // Glowing hexagonal amber glass chamber (ly 27..56)
      if (ly >= 27 && ly <= 56) {
        const u = (ly - 27) / 29;
        const hw = 14.5 - Math.abs(u - 0.38) * 3.8;
        if (adx <= hw) {
          const isSideCage = adx >= hw - 2.3;
          const isRib = Math.abs(adx - hw * 0.46) < 1.05;
          const isCrossBar = Math.abs(ly - 40) < 1.0;
          if (isSideCage || isRib || isCrossBar || ly === 27 || ly === 56) {
            lant[ly * LW + lx] = 2;
          } else {
            // Luminous amber glow centered around the inner candle flame
            const fd = Math.hypot(dx / 11, (ly - 42) / 14);
            if (fd < 0.45) lant[ly * LW + lx] = 1;
            else {
              const dens = clamp((fd - 0.35) * 0.58 + (dx > 3 ? 0.12 : 0), 0, 0.52);
              lant[ly * LW + lx] = bayer(lx, ly) < dens ? 2 : 1;
            }
          }
          continue;
        }
      }
      // Ornate flared base cup & bottom finial tip (ly 56..69)
      if (ly >= 56 && ly <= 69) {
        const u = (ly - 56) / 13;
        const hw = u < 0.42 ? 15 - u * 16 : Math.max(0, (1 - u) * 14);
        if (adx <= hw && hw > 0.4) {
          if (adx >= hw - 2.1 || ly <= 57.5 || ly >= 67.5) lant[ly * LW + lx] = 2;
          else if (dx < -1) lant[ly * LW + lx] = bayer(lx, ly) < 0.25 ? 2 : 1;
          else lant[ly * LW + lx] = bayer(lx, ly) < 0.72 ? 2 : 1;
        }
      }
    }
  }

  // Tiny drifting ember motes around lantern
  const motes = [
    [92, 74, 0, 4], [126, 86, 12, 3], [88, 102, 24, 3], [124, 108, 36, 4]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;

    // Copy static staff base
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Pendulum swing around hook eyelet (109, 49)
    const ang = Math.sin(phase) * 0.14;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px0 = 109, py0 = 49;
    // Rotate lantern by sampling back (no holes!)
    for (let sy = 45; sy < 130; sy++) {
      const dy = sy - py0;
      for (let sx = 72; sx < 145; sx++) {
        const dx = sx - px0;
        const lx = Math.round(dx * ca + dy * sa + 23);
        const ly = Math.round(-dx * sa + dy * ca);
        if (lx >= 0 && lx < LW && ly >= 0 && ly < LH) {
          const v = lant[ly * LW + lx];
          if (v) out[sy * N + sx] = v === 2 ? K : W;
        }
      }
    }

    // Animated flame core & flicker twinkle inside the lantern glass
    const flameShift = Math.round(Math.sin(phase * 3) * 1.2);
    const fcx = Math.round(px0 - 42 * sa + flameShift * 0.6);
    const fcy = Math.round(py0 + 42 * ca);
    const fH = 5 + ((t * 2) % 3 === 0 ? 1 : 0);
    for (let fy = -fH; fy <= 3; fy++) {
      const fw = Math.max(0, Math.round((1 - Math.abs(fy - 0.5) / (fH + 1.5)) * 3.4));
      for (let fx = -fw - 1; fx <= fw + 1; fx++) {
        const isEdge = Math.abs(fx) >= fw || fy === -fH || fy === 3;
        plot(fcx + fx, fcy + fy, isEdge ? K : W);
      }
    }
    // Small glowing center wick dot
    plot(fcx, fcy + 1, K);

    // Subtle chain link highlight
    drawLine(px0 - 1, py0 - 2, px0, py0 + 2, W, 1);

    // Drifting amber sparkles & motes (integer r ensures unique smooth frame progression)
    for (let i = 0; i < motes.length; i++) {
      const [mx, my, lag, mr] = motes[i];
      const u = ((t + lag) % 48) / 48;
      const ox = Math.round(Math.sin(u * Math.PI * 2 + i) * 3.8);
      const oy = Math.round(-u * 18);
      const r = u < 0.25 ? u / 0.25 : u < 0.72 ? 1 : (1 - u) / 0.28;
      if (r > 0.35) {
        sparkle(mx + ox, my + oy, Math.round(mr * r + 1));
      } else if (r > 0.1) {
        plot(mx + ox, my + oy, K);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_lantern_staff_mono;
},
function(){
const origami_lantern_string_mono = (() => {
  // 和紙の四角提灯が連なる吊り飾り　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) buf[yi * N + xi] = v;
  }

  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Precompute crisp isometric origami cube lantern bitmap (dim & glowing core states)
  function buildCubeBitmap(s, glowAmt) {
    const pad = Math.ceil(s * 1.4);
    const dim = pad * 2 + 1;
    const bmp = new Uint8Array(dim * dim);
    const T = [0, -s * 1.15];
    const L = [-s, -s * 0.52];
    const R = [s, -s * 0.52];
    const F = [0, s * 0.14];
    const LB = [-s * 0.94, s * 0.62];
    const RB = [s * 0.94, s * 0.62];
    const FB = [0, s * 1.24];
    const topP = [T, R, F, L];
    const leftP = [L, F, FB, LB];
    const rightP = [F, R, RB, FB];

    for (let oy = -pad; oy <= pad; oy++) {
      for (let ox = -pad; ox <= pad; ox++) {
        const onT = inPoly(ox, oy, topP);
        const onL = inPoly(ox, oy, leftP);
        const onR = inPoly(ox, oy, rightP);
        if (!onT && !onL && !onR) continue;
        const idx = (oy + pad) * dim + (ox + pad);
        const outerMin = Math.min(
          distSeg(ox, oy, T[0], T[1], L[0], L[1]),
          distSeg(ox, oy, T[0], T[1], R[0], R[1]),
          distSeg(ox, oy, L[0], L[1], LB[0], LB[1]),
          distSeg(ox, oy, R[0], R[1], RB[0], RB[1]),
          distSeg(ox, oy, LB[0], LB[1], FB[0], FB[1]),
          distSeg(ox, oy, RB[0], RB[1], FB[0], FB[1])
        );
        if (outerMin < 2.2) { bmp[idx] = 2; continue; }
        const seamMin = Math.min(
          distSeg(ox, oy, L[0], L[1], F[0], F[1]),
          distSeg(ox, oy, R[0], R[1], F[0], F[1]),
          distSeg(ox, oy, F[0], F[1], FB[0], FB[1])
        );
        if (seamMin < 1.15) { bmp[idx] = 2; continue; }
        if (onT) {
          const fold1 = distSeg(ox, oy, T[0], T[1], F[0], F[1]);
          const fold2 = distSeg(ox, oy, L[0], L[1], R[0], R[1]);
          const dHole = Math.hypot(ox, oy + s * 0.52);
          if (dHole < s * 0.22) bmp[idx] = dHole > s * 0.14 ? 2 : 1;
          else if (fold1 < 0.7 || fold2 < 0.7) bmp[idx] = bayer(ox + 40, oy + 40) < 0.65 ? 2 : 1;
          else bmp[idx] = bayer(ox + 40, oy + 40) < 0.08 ? 2 : 1;
        } else if (onL) {
          const fcx = (L[0] + F[0] + FB[0] + LB[0]) * 0.25;
          const fcy = (L[1] + F[1] + FB[1] + LB[1]) * 0.25;
          const dGlow = Math.hypot((ox - fcx) / (s * 0.75), (oy - fcy) / (s * 0.8));
          const fd = Math.min(distSeg(ox, oy, L[0], L[1], FB[0], FB[1]), distSeg(ox, oy, F[0], F[1], LB[0], LB[1]));
          if (dGlow < 0.34 + glowAmt * 0.18) bmp[idx] = 1;
          else if (fd < 0.85) bmp[idx] = bayer(ox + 40, oy + 40) < 0.58 ? 2 : 1;
          else bmp[idx] = bayer(ox + 40, oy + 40) < clamp(0.14 + dGlow * 0.22 - glowAmt * 0.12, 0.04, 0.42) ? 2 : 1;
        } else {
          const fcx = (F[0] + R[0] + RB[0] + FB[0]) * 0.25;
          const fcy = (F[1] + R[1] + RB[1] + FB[1]) * 0.25;
          const dGlow = Math.hypot((ox - fcx) / (s * 0.72), (oy - fcy) / (s * 0.8));
          const fd = Math.min(distSeg(ox, oy, F[0], F[1], RB[0], RB[1]), distSeg(ox, oy, R[0], R[1], FB[0], FB[1]));
          if (dGlow < 0.24 + glowAmt * 0.16) bmp[idx] = 1;
          else if (fd < 0.85) bmp[idx] = bayer(ox + 40, oy + 40) < 0.78 ? 2 : 1;
          else bmp[idx] = bayer(ox + 40, oy + 40) < clamp(0.32 + dGlow * 0.28 - glowAmt * 0.12, 0.16, 0.62) ? 2 : 1;
        }
      }
    }
    return { bmp, dim, pad };
  }

  // Two lantern sizes × 2 glow levels precomputed once (<3ms init, <0.4ms/frame!)
  const smallDim = buildCubeBitmap(15.5, 0.15);
  const smallLit = buildCubeBitmap(15.5, 0.90);
  const bigDim = buildCubeBitmap(18.5, 0.15);
  const bigLit = buildCubeBitmap(18.5, 0.90);

  function blitCube(cx, cy, rot, sprite) {
    const { bmp, dim, pad } = sprite;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rMax = pad + 2;
    for (let oy = -rMax; oy <= rMax; oy++) {
      const py = Math.round(cy + oy);
      if (py < 3 || py > N - 4) continue;
      for (let ox = -rMax; ox <= rMax; ox++) {
        const px = Math.round(cx + ox);
        if (px < 3 || px > N - 4) continue;
        const lx = Math.round(ox * ca + oy * sa + pad);
        const ly = Math.round(-ox * sa + oy * ca + pad);
        if (lx >= 0 && lx < dim && ly >= 0 && ly < dim) {
          const v = bmp[ly * dim + lx];
          if (v) buf[py * N + px] = v;
        }
      }
    }
  }

  function thickLine(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    for (let i = 0; i <= len; i++) {
      const cx = Math.round(x0 + dx * i / len);
      const cy = Math.round(y0 + dy * i / len);
      for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r) put(cx + ox, cy + oy, 2);
      }
    }
  }

  function drawCord(x0, y0, x1, y1, drop) {
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = Math.round(x0 + (x1 - x0) * u);
      const y = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * drop);
      for (let oy = -3; oy <= 3; oy++) for (let ox = -2; ox <= 2; ox++) {
        if (ox * ox + oy * oy <= 8) put(x + ox, y + oy, 2);
      }
      if ((i & 3) < 2) put(x, y - 1, 1);
    }
  }

  function drawTassel(tx, ty, sx, len, w) {
    const txi = Math.round(tx), tyi = Math.round(ty);
    for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
      const d = Math.hypot(ox, oy);
      if (d <= 3.6) put(txi + ox, tyi + oy, d >= 2.1 ? 2 : (oy < 0 && ox < 0 ? 1 : (bayer(txi + ox, tyi + oy) < 0.55 ? 2 : 1)));
    }
    for (let j = 3; j <= len; j++) {
      const u = j / len;
      const hw = 1.6 + u * w;
      const sway = u * u * sx;
      const ihw = Math.ceil(hw + 1);
      for (let ox = -ihw; ox <= ihw; ox++) {
        const px = Math.round(tx + ox + sway);
        const py = tyi + j;
        if (Math.abs(ox) > hw - 1.1 || j === len) put(px, py, 2);
        else put(px, py, ((Math.round(ox) & 1) === 0) ? (bayer(px, py) < 0.72 ? 2 : 1) : 1);
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 2); put(cx + i, cy + 1, 2);
      put(cx - 1, cy + i, 2); put(cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, 1);
      put(cx, cy + i, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    const swayA = Math.sin(ph) * 2.8;
    const swayB = Math.sin(ph - 0.55) * 3.2;
    const swayC = Math.sin(ph - 1.1) * 2.8;
    const litPulse = Math.sin(ph * 2) > 0;

    // Compact decorative red cord arch (x 25..131, y 32..56) so occ lands cleanly around ~81%
    drawCord(25, 32, 131, 32, 24 + Math.sin(ph) * 1.2);
    drawTassel(25, 32, swayA * 0.8, 18, 4.4);
    drawTassel(131, 32, swayC * 0.8, 18, 4.4);

    // Three hanging origami cube lanterns
    const specs = [
      { ax: 49, ay: 48, len: 28, sw: swayA, rot: swayA * 0.024, spr: litPulse ? smallLit : smallDim, tLen: 12, s: 15.5 },
      { ax: 78, ay: 56, len: 35, sw: swayB, rot: swayB * 0.022, spr: litPulse ? bigDim : bigLit, tLen: 13, s: 18.5 },
      { ax: 107, ay: 48, len: 28, sw: swayC, rot: swayC * 0.024, spr: litPulse ? smallLit : smallDim, tLen: 12, s: 15.5 }
    ];
    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      const lx = sp.ax + sp.sw;
      const ly = sp.ay + sp.len;
      thickLine(sp.ax, sp.ay, lx, ly - sp.s * 0.95, 1.3);
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) put(sp.ax + ox, sp.ay + oy, 2);
      put(sp.ax - 1, sp.ay - 1, 1);

      blitCube(lx, ly, sp.rot, sp.spr);

      const tx = lx + Math.sin(sp.rot) * sp.s * 1.22;
      const ty = ly + Math.cos(sp.rot) * sp.s * 1.22 + 1;
      drawTassel(tx, ty, sp.sw * 0.6, sp.tLen, 3.4);
    }

    // Subtle blinking sparkles tucked inside the frame span
    const r1 = Math.round(4 * Math.max(0, Math.sin(ph * 2)));
    const r2 = Math.round(4 * Math.max(0, Math.sin(ph * 2 + 2.1)));
    if (r1 >= 2) sparkle(34, 86, r1);
    if (r2 >= 2) sparkle(122, 84, r2);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return origami_lantern_string_mono;
},
function(){
const electric_noodle_boiler_mono = (() => {
  // 網かご付き電気ラーメン鍋　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Precompute static stainless steel electric ramen pot, left ear handle, dark base pedestal, dial & rim broth
  for (let y = 58; y < 144; y++) {
    for (let x = 10; x < 126; x++) {
      const cx = 68;
      // Left ear handle (y 73..97, x 14..30)
      if (x >= 14 && x <= 32 && y >= 73 && y <= 98) {
        const dTop = Math.hypot((x - 24) / 9, (y - 84) / 10);
        if (dTop <= 1.08 && dTop >= 0.55) {
          base[y * N + x] = (dTop > 0.9 || dTop < 0.66) ? 2 : (y < 82 ? 1 : (bayer(x, y) < 0.72 ? 2 : 1));
          continue;
        }
      }

      // Feet tabs under base (y 134..140)
      if (y >= 134 && y <= 140) {
        if ((x >= 38 && x <= 51) || (x >= 86 && x <= 99)) {
          base[y * N + x] = (y >= 138 || x <= 40 || x >= 97 || x === 49 || x === 88) ? 2 : (bayer(x, y) < 0.78 ? 2 : 1);
          continue;
        }
      }

      // Lower dark matte heating base (y 108..136)
      if (y >= 106 && y <= 136) {
        const u = (y - 106) / 30;
        const hw = u < 0.72 ? 38.5 : 38.5 - (u - 0.72) * 14;
        const bottomCurve = Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / 40, 2))) * 6;
        if (Math.abs(x - cx) <= hw && y <= 130 + bottomCurve) {
          // Outer outline
          if (Math.abs(x - cx) >= hw - 2.3 || y >= 127.8 + bottomCurve) {
            base[y * N + x] = 2;
            continue;
          }
          // Subtle top bevel groove separating steel tank from dark base
          if (y <= 111) {
            base[y * N + x] = y <= 109.5 ? 2 : 1;
            continue;
          }
          // Temperature rotary dial knob on right front (cx=84, cy=122)
          const dk = Math.hypot(x - 84, y - 122);
          if (dk <= 6.8) {
            if (dk >= 5.2) base[y * N + x] = 2;
            else if (Math.abs(x - 82) <= 1 && y < 122) base[y * N + x] = 1;
            else if (dk < 4 && x < 84 && y < 122) base[y * N + x] = bayer(x, y) < 0.35 ? 2 : 1;
            else base[y * N + x] = bayer(x, y) < 0.76 ? 2 : 1;
            continue;
          }
          // Left small power button bezel (cx=54, cy=123)
          const dp = Math.hypot(x - 54, y - 123);
          if (dp <= 5.2) {
            base[y * N + x] = dp >= 3.8 ? 2 : 1; // white inner overwritten dynamically when blinking
            continue;
          }
          // Matte black body with crisp vertical white specular rim on left
          const nx = (x - cx) / hw;
          if (nx > -0.78 && nx < -0.62) base[y * N + x] = bayer(x, y) < 0.32 ? 2 : 1;
          else if (nx > 0.78) base[y * N + x] = 2;
          else base[y * N + x] = bayer(x, y) < 0.80 ? 2 : 1;
          continue;
        }
      }

      // Stainless steel cylindrical pot wall (y 69..109)
      if (y >= 69 && y <= 109) {
        const hw = 40.5;
        const rimDrop = Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / hw, 2))) * 8;
        if (Math.abs(x - cx) <= hw && y >= 71 + rimDrop * 0.15) {
          if (Math.abs(x - cx) >= hw - 2.3 || y >= 107.2) {
            base[y * N + x] = 2;
            continue;
          }
          // Brushed chrome vertical reflection bands!
          const nx = (x - cx) / hw;
          let dens = 0.36;
          if (nx > -0.76 && nx < -0.44) dens = 0.0;        // razor-crisp sunlit chrome highlight
          else if (nx > -0.44 && nx < -0.28) dens = 0.56;  // contrasting mid-dark chrome strip
          else if (nx > -0.28 && nx < -0.10) dens = 0.16;  // soft secondary glint
          else if (nx > 0.18 && nx < 0.58) dens = 0.62;    // shadowed metal flank
          else if (nx >= 0.58 && nx < 0.82) dens = 0.78;   // deep right reflection
          else if (nx >= 0.82) dens = 0.34;                // subtle bounce highlight on right rim
          // Subtle horizontal brushed sheen
          if ((y % 6 === 0) && dens > 0.1) dens += 0.08;
          // Lower rim shadow lip right above black base
          if (y >= 103) dens += 0.24;
          base[y * N + x] = bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1;
          continue;
        }
      }
    }
  }

  // Upper flared lip ring & simmering dark broth opening inside pot
  function drawPotRim() {
    const cx = 68, cy = 71, rx = 42, ry = 10;
    for (let y = cy - ry - 3; y <= cy + ry + 3; y++) {
      for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d <= 1.06 && d >= 0.78) {
          if (d >= 0.99 || d <= 0.84) out[y * N + x] = K;
          else out[y * N + x] = (y < cy && x < cx + 10) ? W : (bayer(x, y) < 0.4 ? K : W);
        } else if (d < 0.78) {
          // Dark savory ramen broth
          const wave = Math.sin(x * 0.28 + y * 0.35);
          out[y * N + x] = (wave > 0.65 && y > cy - 3 && x < 72) ? W : (bayer(x, y) < 0.74 ? K : W);
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  // Draw bobbing perforated strainer basket + golden noodles + red angled handle
  function drawBasket(bobY) {
    const bx = 81, by = 62 + bobY;

    // Angled red grip handle extending from upper-right edge of basket to (137, 41)
    const hx0 = bx + 16, hy0 = by + 1;
    const hx1 = 138, hy1 = 39 + bobY * 0.75;
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = hx0 + (hx1 - hx0) * u;
      const sy = hy0 + (hy1 - hy0) * u;
      const thick = u < 0.36 ? 2.4 : 4.7;
      for (let oy = -Math.ceil(thick + 1); oy <= Math.ceil(thick + 1); oy++) {
        for (let ox = -Math.ceil(thick + 1); ox <= Math.ceil(thick + 1); ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= thick) {
            const px = Math.round(sx + ox), py = Math.round(sy + oy);
            if (d >= thick - 1.7 || i <= 1 || i >= steps - 1) plot(px, py, K);
            else if (u < 0.36) plot(px, py, W);
            else plot(px, py, oy < -1 ? W : (bayer(px, py) < 0.56 ? K : W));
          }
        }
      }
    }

    // Round metal strainer rim & wire-mesh perforated cup resting inside right half of pot
    for (let oy = -10; oy <= 20; oy++) {
      for (let ox = -24; ox <= 24; ox++) {
        const px = Math.round(bx + ox), py = Math.round(by + oy);
        const topD = Math.hypot(ox / 21, (oy + 1) / 7.5);
        // Back wall of rim
        if (topD <= 1.07 && topD >= 0.84) {
          plot(px, py, (topD >= 0.99 || topD <= 0.88) ? K : (oy < -1 ? W : (bayer(px, py) < 0.45 ? K : W)));
          continue;
        }
        // Bright wavy noodles piled inside the basket
        if (topD < 0.84) {
          const noodle = Math.sin(ox * 0.48 + Math.sin(oy * 0.7) * 1.4);
          if (noodle > 0.68) plot(px, py, K);
          else plot(px, py, bayer(px, py) < 0.14 ? K : W);
          continue;
        }
        // Lower perforated cup lip visible slightly above pot rim
        if (oy > 3 && oy <= 12 && Math.abs(ox) <= 21 - (oy - 3) * 0.4) {
          const edge = Math.abs(ox) >= 19.2 - (oy - 3) * 0.4;
          const hole = (Math.abs(ox) % 5 === 1) && (oy % 4 === 1);
          plot(px, py, edge ? K : (hole ? K : (bayer(px, py) < 0.32 ? K : W)));
        }
      }
    }
  }

  // Soft billowing woodcut steam puff with crisp ink contour and white interior crescent
  function drawSteamPuff(cx, cy, r, alphaScale) {
    if (r < 3.5 || alphaScale < 0.2) return;
    const ri = Math.ceil(r + 2);
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        const d = Math.hypot(ox, oy * 1.08);
        if (d <= r) {
          const px = Math.round(cx + ox), py = Math.round(cy + oy);
          if (d >= r - 1.8) {
            if (oy < r * 0.7 || Math.abs(ox) < r * 0.85) plot(px, py, K);
          } else if (oy > r * 0.32 && ox > -r * 0.2) {
            plot(px, py, bayer(px, py) < 0.24 ? K : W);
          } else {
            plot(px, py, W);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    drawPotRim();

    // Vertical front bob of the strainer basket
    const bob = Math.round(Math.sin(ph * 2) * 3.2);
    drawBasket(bob);

    // Rising billowing steam puffs (3 staggered loops)
    const puffs = [
      { lag: 0, x0: 49, amp: 5, r0: 6, r1: 14 },
      { lag: 16, x0: 66, amp: -6, r0: 7, r1: 16 },
      { lag: 32, x0: 56, amp: 4, r0: 5, r1: 12 }
    ];
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i];
      const u = ((t + p.lag) % 48) / 48;
      const sy = 64 - u * 44;
      const sx = p.x0 + Math.sin(u * Math.PI * 2.5) * p.amp;
      const r = u < 0.68 ? p.r0 + (p.r1 - p.r0) * (u / 0.68) : p.r1 * (1 - (u - 0.68) / 0.32);
      if (sy > 12 && r >= 4) drawSteamPuff(sx, sy, r, 1 - u * 0.5);
    }

    // Power LED indicator pulsing on front base
    const lit = Math.sin(ph * 2) > -0.15;
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= 3.1) plot(54 + ox, 123 + oy, lit ? (d > 2 ? K : W) : (bayer(54 + ox, 123 + oy) < 0.7 ? K : W));
      }
    }
    if (lit) {
      // Crisp tiny glint dot above LED
      plot(53, 122, W);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_noodle_boiler_mono;
},
function(){
const pleated_culotte_shorts_mono = (() => {
  // 広がりの綺麗なキュロットスカート　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function put(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) buf[yi * N + xi] = v;
  }

  function drawGust(cx, cy, dir, u) {
    // Crisp 1-bit breeze curl scrolling past the skirt hems
    const len = 12;
    for (let i = 0; i <= len; i++) {
      const f = i / len;
      const sx = cx + dir * (u * 10 - 5 + f * len);
      const sy = cy + Math.sin(f * Math.PI * 1.6) * 2.5;
      put(Math.round(sx), Math.round(sy), 2);
      if (f > 0.25 && f < 0.85) put(Math.round(sx), Math.round(sy - 1), 1);
    }
    if (u > 0.2 && u < 0.85) {
      const tx = cx + dir * (u * 10 - 5 + len);
      put(Math.round(tx), Math.round(cy - 2), 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    const swayTop = 0;
    const swayAmt = 6.2;

    for (let y = 21; y <= 139; y++) {
      const v = clamp((y - 22) / 114, 0, 1);
      // Graceful breeze shear growing toward the flaring bottom hem
      const breeze = Math.sin(ph - v * 2.1) * v * v * swayAmt + swayTop;
      const cx = 78 + breeze;

      // Outer width flares dramatically like pleated culottes
      const hw = y < 37
        ? 30 + (y - 22) * 0.2
        : 33 + Math.pow((y - 37) / 98, 1.08) * 24;

      // Scalloped hem curve across pleats
      const hemWave = (x) => Math.cos(((x - cx) / hw) * Math.PI * 5) * 2.4;

      for (let x = Math.floor(cx - hw - 2); x <= Math.ceil(cx + hw + 2); x++) {
        const dx = x - cx;
        const adx = Math.abs(dx);
        if (adx > hw) continue;

        // Center split gap between left and right wide legs (starts below crotch y=75)
        const inGap = y > 74 && adx < (y - 74) * 0.14 + 0.5;
        if (inGap) continue;

        const maxBottom = y > 130 ? 133 + hemWave(x) : 140;
        if (y > maxBottom) continue;

        // Waistband region (y 22..37)
        if (y <= 37) {
          const isEdge = adx >= hw - 2.3 || y <= 23.5 || y >= 35.8;
          if (isEdge) { put(x, y, 2); continue; }
          // Belt loops
          if (Math.abs(adx - 16) < 2.2) {
            put(x, y, Math.abs(adx - 16) > 1.2 ? 2 : (dx < 0 ? 1 : (bayer(x, y) < 0.3 ? 2 : 1)));
            continue;
          }
          // Round center waist button
          const db = Math.hypot(dx, y - 30);
          if (db <= 4.4) {
            if (db >= 3.0) put(x, y, 2);
            else if (Math.abs(dx) < 1 && Math.abs(y - 30) < 1) put(x, y, 2);
            else put(x, y, (dx < 0 && y < 30) ? 1 : (bayer(x, y) < 0.35 ? 2 : 1));
            continue;
          }
          // Horizontal stitch lines & warm airy fabric tone
          const stitch = (y === 26 || y === 33) && (x % 4 < 2);
          if (stitch) put(x, y, 2);
          else put(x, y, bayer(x, y) < (dx > 0 ? 0.32 : 0.14) ? 2 : 1);
          continue;
        }

        // Outer contour & split leg inner edge & scalloped hem edge
        const gapHalf = y > 74 ? (y - 74) * 0.14 + 0.5 : -10;
        const nearOuter = adx >= hw - 2.3;
        const nearInner = y > 74 && adx <= gapHalf + 2.3;
        const nearHem = y >= maxBottom - 2.4;
        if (nearOuter || nearInner || nearHem) {
          put(x, y, 2);
          continue;
        }

        // Pleated wide-leg fabric folds!
        // Compute normalized coordinate within the left or right leg
        const side = dx < 0 ? -1 : 1;
        const legX = (dx / hw); // -1..1
        const pleatPhase = legX * 5.0 * Math.PI + Math.sin(ph - v * 2.2) * 0.35;
        const pleatVal = Math.cos(pleatPhase); // +1 sunlit crest, -1 deep recessed fold valley
        const creaseLine = Math.abs(pleatVal + 1) < 0.16;

        // Crisp dark vertical engraved fold creases
        if (creaseLine) {
          put(x, y, 2);
          continue;
        }

        // Light shadow immediately under waistband and inside leg split
        let dens = 0.24 - pleatVal * 0.26;
        if (y < 44) dens += (44 - y) * 0.04;
        if (side > 0) dens += 0.12; // subtle light from top-left
        if (y > 70 && adx < gapHalf + 8) dens += 0.22;
        if (y > 125) dens += 0.08;

        // Subtle vertical woven twill engraving on mid-shadow valleys
        if (pleatVal < -0.25 && ((x + (y >> 1)) % 3 === 0)) {
          put(x, y, bayer(x, y) < dens + 0.25 ? 2 : 1);
        } else {
          put(x, y, bayer(x, y) < clamp(dens, 0.02, 0.85) ? 2 : 1);
        }
      }
    }

    // Subtle light breeze gust lines on left and right sides
    const g1 = ((t % 48) / 48);
    const g2 = (((t + 24) % 48) / 48);
    drawGust(17, 74, 1, g1);
    drawGust(137, 86, -1, g2);

    for (let i = 0; i < N * N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pleated_culotte_shorts_mono;
},
function(){
const dungeon_floor_depth_ui_mono = (() => {
  // 階層を示す地下階段メダルUI　12fps・40コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78, cy = 74;

  // Signed chamfered square distance (outer stone badge x 26..130, y 22..126)
  function chamferDist(px, py, hw, hh, ch) {
    const ax = Math.abs(px - cx);
    const ay = Math.abs(py - cy);
    const dBox = Math.max(ax - hw, ay - hh);
    const dDia = (ax + ay - (hw + hh - ch)) * 0.7071;
    return Math.max(dBox, dDia);
  }

  // Precompute architectural dungeon stone medallion frame + recessed spiral stairwell
  for (let y = 16; y < 145; y++) {
    for (let x = 20; x < 137; x++) {
      // Bottom pointing depth crest triangle (x 66..90, y 124..140)
      const inSpike = y >= 122 && y <= 140 && Math.abs(x - cx) <= (140 - y) * 0.65;
      const dOuter = chamferDist(x, y, 52, 52, 14);
      const dInner = chamferDist(x, y, 39, 39, 10);

      if (inSpike && dOuter >= -1.5) {
        const edge = Math.abs(x - cx) >= (140 - y) * 0.65 - 2.3 || y >= 137.5;
        if (edge) base[y * N + x] = 2;
        else if (x < cx) base[y * N + x] = bayer(x, y) < 0.25 ? 2 : 1;
        else base[y * N + x] = bayer(x, y) < 0.68 ? 2 : 1;
        continue;
      }

      if (dOuter > 0.3) continue;
      if (dOuter > -2.5) { base[y * N + x] = 2; continue; }

      // Inside beveled stone frame border
      if (dInner > 0) {
        if (dInner < 2.3) { base[y * N + x] = 2; continue; }
        const dx = x - cx, dy = y - cy;
        const ax = Math.abs(dx), ay = Math.abs(dy);

        // Corner circular rivets
        const rivets = [[40, 36], [116, 36], [40, 112], [116, 112]];
        let hitRivet = false;
        for (let i = 0; i < rivets.length; i++) {
          const dr = Math.hypot(x - rivets[i][0], y - rivets[i][1]);
          if (dr <= 4.3) {
            base[y * N + x] = dr >= 2.7 ? 2 : (x < rivets[i][0] && y < rivets[i][1] ? 1 : (bayer(x, y) < 0.48 ? 2 : 1));
            hitRivet = true;
            break;
          }
        }
        if (hitRivet) continue;

        // Masonry notch cracks along stone bevel edges
        const crack = (Math.abs(dx + 18) < 1 && dy < -39) || (Math.abs(dy - 4) < 1 && dx > 39) || (Math.abs(dx - 22) < 1 && dy > 39);
        if (crack && hash2(x, y) > 0.2) { base[y * N + x] = 2; continue; }

        // 4-plane carved bevel lighting
        let dens = 0.44;
        if (ay > ax && dy < 0) dens = 0.14;       // sunlit top stone bevel
        else if (ax >= ay && dx < 0) dens = 0.34; // soft mid-light left bevel
        else if (ax >= ay && dx >= 0) dens = 0.62;// darker hatched right bevel
        else dens = 0.72;                         // shaded underside bevel

        // Subtle stone speckle weathering
        if (hash2(x >> 1, y >> 1) > 0.86) dens += 0.18;
        if (dOuter > -5.5 && dy < 0) dens = 0.0; // crisp sunlit rim highlight
        base[y * N + x] = bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1;
        continue;
      }

      // Inside recessed spiral stairwell chamber!
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx); // -PI..PI

      // Outer circular stone pit wall corners (dark cross-hatched abyss)
      if (r > 36) {
        const hatch = ((x + y) % 4 === 0) || ((x - y) % 4 === 0);
        base[y * N + x] = hatch || bayer(x, y) < 0.76 ? 2 : 1;
        continue;
      }
      if (r > 33.8) { base[y * N + x] = 2; continue; }

      // Descending spiral steps (9 wedge treads spiraling inward & darker)
      // Normalize angle starting top-left going clockwise
      let na = (ang + Math.PI * 1.15) % (Math.PI * 2);
      if (na < 0) na += Math.PI * 2;
      const tProg = na / (Math.PI * 2); // 0 top-left brightest -> 1 deep shadow

      // Central abyss pit cylinder
      const pitR = 11.5 - tProg * 2.5;
      if (r < pitR) {
        base[y * N + x] = r < pitR - 2.0 ? 2 : (bayer(x, y) < 0.88 ? 2 : 1);
        continue;
      }

      // Stair tread steps radially spanning pitR..34
      const stepCount = 10;
      const stepF = tProg * stepCount;
      const stepIdx = Math.floor(stepF);
      const stepLocal = stepF - stepIdx;

      // Crisp black riser drop edge between consecutive treads
      if (stepLocal < 0.14 || Math.abs(r - pitR) < 1.8) {
        base[y * N + x] = 2;
        continue;
      }
      // Subtle crisp white step nosing highlight on front edge
      if (stepLocal < 0.25 && stepIdx < 7) {
        base[y * N + x] = 1;
        continue;
      }

      // Progressive depth shading as spiral stairs descend downward
      let dens = 0.08 + stepIdx * 0.082;
      if (stepLocal > 0.78) dens += 0.16; // drop shadow under next riser above
      if (r > 29) dens += 0.12;           // curved outer wall shadow
      // Carved stone texture line
      if (stepIdx < 8 && hash2(x >> 1, y >> 1) > 0.90) dens += 0.20;
      base[y * N + x] = bayer(x, y) < clamp(dens, 0, 0.94) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  // Radiant 1-bit diamond current-location beacon
  function drawBeacon(bx, by, pulse) {
    const ri = Math.round(5 + pulse * 2.5);
    // Bold black halo diamond so beacon pops cleanly over both bright & dark treads
    for (let oy = -ri - 2; oy <= ri + 2; oy++) {
      for (let ox = -ri - 2; ox <= ri + 2; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= ri + 1) plot(bx + ox, by + oy, K);
      }
    }
    // Crisp white inner diamond
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= ri - 1) plot(bx + ox, by + oy, W);
      }
    }
    // Tiny center bullseye dot for crisp jewel look
    plot(bx, by, K);
    // Cross sparkle rays at peak
    if (pulse > 0.35) {
      const ray = Math.round(ri + 3 + pulse * 2.5);
      for (let i = -ray; i <= ray; i++) {
        if (Math.abs(i) > ri + 1) {
          plot(bx + i, by, K); plot(bx, by + i, K);
          if (Math.abs(i) < ray) { plot(bx + i, by, W); plot(bx, by + i, W); }
        }
      }
    }
  }

  // Hop waypoints down the spiral stairs (NO text anywhere!)
  const stops = [
    [54, 64], [64, 52], [80, 48], [97, 56], [103, 72]
  ];

  return function(frame = 0) {
    const t = ((frame % 40) + 40) % 40;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Small status jewel LED pulsing on lower-left stone bevel
    const ledOn = (t < 24);
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= 3.1) plot(40 + ox, 100 + oy, d >= 2.0 ? K : (ledOn ? W : (bayer(40 + ox, 100 + oy) < 0.72 ? K : W)));
      }
    }

    // Hop smoothly from step 0 -> 1 -> 2 -> 3 -> 4 -> arc back to 0 (no text!)
    const segDur = 8;
    const seg = Math.floor(t / segDur);
    const u = (t % segDur) / segDur;
    const pA = stops[seg % stops.length];
    const pB = stops[(seg + 1) % stops.length];
    // Quick crisp hop easing
    const ease = u < 0.5 ? u * 2 : 1;
    const hop = u < 0.5 ? Math.sin(u * Math.PI * 2) * 7.5 : 0;
    const bx = Math.round(pA[0] + (pB[0] - pA[0]) * ease);
    const by = Math.round(pA[1] + (pB[1] - pA[1]) * ease - hop);
    const pulse = u >= 0.5 ? Math.sin((u - 0.5) * Math.PI * 2) : 0.15;

    drawBeacon(bx, by, pulse);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dungeon_floor_depth_ui_mono;
},
function(){
const film_developing_tank_mono = (() => {
  // 写真を現像する黒い現像タンク　12fps・44コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;

  // Precompute cylindrical black film developing tank, knurled lid, grip bands & graphic badge
  for (let y = 38; y < 144; y++) {
    for (let x = 28; x < 129; x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);

      // Central collar boss rising out of lid (y 40..48)
      if (y >= 40 && y <= 49 && adx <= 18) {
        const drop = Math.sqrt(Math.max(0, 1 - (dx / 18) * (dx / 18))) * 3.5;
        if (y >= 42 + drop * 0.4) {
          if (adx >= 16 || y <= 43.2 + drop * 0.4) base[y * N + x] = 2;
          else if (dx < -4 && dx > -12) base[y * N + x] = bayer(x, y) < 0.25 ? 2 : 1;
          else base[y * N + x] = bayer(x, y) < 0.72 ? 2 : 1;
          continue;
        }
      }

      // Flared knurled screw lid (y 47..67)
      if (y >= 47 && y <= 67) {
        const hw = y < 51 ? 39 + (y - 47) * 1.4 : 44.5;
        const rimDrop = Math.sqrt(Math.max(0, 1 - Math.min(1, (dx / hw) * (dx / hw)))) * 5.2;
        if (adx <= hw && y >= 47 + (y < 51 ? 0 : rimDrop * 0.25) && y <= 62 + rimDrop) {
          if (adx >= hw - 2.3 || y <= 49.0 || y >= 59.8 + rimDrop) {
            base[y * N + x] = 2;
            continue;
          }
          // Vertical grip knurling grooves around the black lid skirt
          const ang = Math.asin(clamp(dx / hw, -1, 1));
          const rib = Math.sin(ang * 16);
          if (y < 53) {
            base[y * N + x] = (dx < 0 && adx < hw * 0.78) ? (bayer(x, y) < 0.28 ? 2 : 1) : (bayer(x, y) < 0.65 ? 2 : 1);
          } else {
            if (rib < -0.55) base[y * N + x] = 2;
            else if (dx > -32 && dx < -18 && rib > 0.2) base[y * N + x] = 1; // crisp left specular on ribs
            else if (dx < -6) base[y * N + x] = bayer(x, y) < 0.56 ? 2 : 1;
            else base[y * N + x] = bayer(x, y) < 0.84 ? 2 : 1;
          }
          continue;
        }
      }

      // Main cylindrical black developing tank body (y 62..139)
      if (y >= 62 && y <= 139) {
        const hw = y > 130 ? 40 - (y - 130) * 0.65 : 40.5;
        const botDrop = Math.sqrt(Math.max(0, 1 - Math.min(1, (dx / hw) * (dx / hw)))) * 6.0;
        if (adx <= hw && y <= 133 + botDrop) {
          // Outer bold ink contour
          if (adx >= hw - 2.4 || y >= 130.8 + botDrop) {
            base[y * N + x] = 2;
            continue;
          }

          // Top lip overhang shadow directly below lid
          if (y < 71) {
            base[y * N + x] = bayer(x, y) < (y < 69 ? 0.92 : 0.78) ? 2 : 1;
            continue;
          }

          // Embossed graphic gauge plate on upper center front (NO readable text!)
          if (y >= 80 && y <= 98 && adx <= 13) {
            if (adx >= 11.4 || y <= 81.6 || y >= 96.4) {
              base[y * N + x] = 1;
            } else {
              // Graphic calibration meter ticks & small white bars (abstract symbols only)
              const barY = (y === 85 || y === 89 || y === 93);
              const barX = (x >= 70 && x <= 86);
              if (barY && barX && ((x - 70) % 4 !== 3)) {
                base[y * N + x] = (y === 89 && x > 78) ? 2 : 1;
              } else {
                base[y * N + x] = bayer(x, y) < 0.72 ? 2 : 1;
              }
            }
            continue;
          }

          // Horizontal embossed grip rings along lower tank skirt
          const isGroove = (y >= 112 && y <= 113) || (y >= 118 && y <= 119) || (y >= 124 && y <= 125);
          const isRimHi = (y === 111 || y === 117 || y === 123);
          const nx = dx / hw;
          if (isGroove) {
            base[y * N + x] = 2;
            continue;
          }
          if (isRimHi && nx < 0.35) {
            base[y * N + x] = bayer(x, y) < (nx > -0.68 && nx < -0.25 ? 0.08 : 0.44) ? 2 : 1;
            continue;
          }

          // Deep velvety plastic cylinder shading with crisp left chrome-like specular bar
          let dens = 0.76;
          if (nx > -0.78 && nx < -0.58) dens = 0.04;      // sharp bright white reflection streak
          else if (nx > -0.58 && nx < -0.44) dens = 0.48; // smooth falloff
          else if (nx > -0.44 && nx < -0.18) dens = 0.68; // dark satin sheen
          else if (nx > 0.32 && nx < 0.78) dens = 0.88;   // deep dark shadow flank
          else if (nx >= 0.78) dens = 0.46;               // faint cool rim bounce light

          // Subtle diagonal woodcut hatching across mid-shadow zone
          if (nx > 0.05 && nx < 0.62 && ((x + y) % 5 === 0)) dens += 0.14;
          base[y * N + x] = bayer(x, y) < clamp(dens, 0, 0.96) ? 2 : 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  function drawKnob(kx, ky, rx, ry, bright) {
    const rxi = Math.ceil(rx + 2), ryi = Math.ceil(ry + 2);
    for (let oy = -ryi; oy <= ryi; oy++) {
      for (let ox = -rxi; ox <= rxi; ox++) {
        const d = Math.hypot(ox / rx, oy / ry);
        if (d <= 1.0) {
          if (d >= 0.72) plot(kx + ox, ky + oy, K);
          else if (oy < -ry * 0.18) plot(kx + ox, ky + oy, W);
          else plot(kx + ox, ky + oy, bayer(kx + ox, ky + oy) < (bright ? 0.22 : 0.56) ? K : W);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const ph = (t / 44) * Math.PI * 2;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Alternating left/right agitation rotation angle (±70°)
    const rot = Math.sin(ph * 2) * 1.18;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const armLen = 30;

    // Vertical red agitator stem rising from lid center (y 24..44)
    for (let y = 24; y <= 44; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const dx = x - cx;
        if (Math.abs(dx) <= 6.2) {
          if (Math.abs(dx) >= 4.2 || y === 44) plot(x, y, K);
          else if (dx < -1 && dx > -3.5) plot(x, y, W);
          else plot(x, y, bayer(x, y) < (dx > 1 ? 0.56 : 0.24) ? K : W);
        }
      }
    }

    // Compute foreshortened crossbar endpoints in perspective
    const lx = cx - cosR * armLen;
    const ly = 24 - sinR * 5.2;
    const rx = cx + cosR * armLen;
    const ry = 24 + sinR * 5.2;

    // Back half draws first (smaller/slightly darker knob), front half draws last (brighter/larger)
    const drawOrder = sinR >= 0 ? [[-1, lx, ly, 5.2, 5.0, false], [1, rx, ry, 7.2, 6.6, true]]
                                : [[1, rx, ry, 5.2, 5.0, false], [-1, lx, ly, 7.2, 6.6, true]];

    // Draw T-bar crossbar shaft between endpoints
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = lx + (rx - lx) * u;
      const sy = ly + (ry - ly) * u;
      const halfH = 4.6 + (u - 0.5) * sinR * 1.8;
      for (let oy = -Math.ceil(halfH + 1); oy <= Math.ceil(halfH + 1); oy++) {
        const px = Math.round(sx), py = Math.round(sy + oy);
        if (Math.abs(oy) >= halfH - 1.7) plot(px, py, K);
        else if (oy < -halfH * 0.15) plot(px, py, W);
        else plot(px, py, bayer(px, py) < 0.44 ? K : W);
      }
    }

    // Draw end knobs in proper depth order
    for (let k = 0; k < 2; k++) {
      const [, kx, ky, krx, kry, front] = drawOrder[k];
      drawKnob(kx, ky, krx, kry, front);
    }

    // Dynamic motion flick arcs when twisting rapidly near mid-stroke
    const speed = Math.abs(Math.cos(ph * 2));
    if (speed > 0.58) {
      const arcSpan = Math.round(speed * 10);
      for (let i = 0; i < arcSpan; i++) {
        const a = -0.3 + i * 0.08;
        const ax = Math.round(cx + Math.cos(a) * 44);
        const ay = Math.round(25 + Math.sin(a) * 8);
        const bx = Math.round(cx - Math.cos(a) * 44);
        const by = Math.round(25 - Math.sin(a) * 8);
        if (i % 2 === 0) {
          plot(ax, ay, K);
          plot(bx, by, K);
        }
      }
      // Subtle crisp outer highlight flick
      plot(cx + 38, 17, K); plot(cx + 41, 19, K);
      plot(cx - 38, 17, K); plot(cx - 41, 19, K);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return film_developing_tank_mono;
},
function(){
const french_braid_crown_mono = (() => {
  // 編み込み冠ヘアスタイル　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;

  // Braid segment centers arcing symmetrically from left ear up over crown to right ear
  const segments = [];
  const segCount = 13;
  for (let i = 0; i < segCount; i++) {
    const u = i / (segCount - 1); // 0 left ear -> 0.5 crown peak -> 1 right ear
    const ang = Math.PI * 1.06 - u * Math.PI * 1.12;
    const bx = cx + Math.cos(ang) * 43;
    const by = 76 - Math.sin(ang) * 46;
    const r = 11.2 - Math.abs(u - 0.5) * 2.2;
    segments.push({ x: bx, y: by, ang, r, u, i });
  }

  // Paint neck, shoulders, ears, face, parted bangs, and rich back hair first
  for (let y = 18; y < 142; y++) {
    for (let x = 22; x < 135; x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);

      // Gentle neck & flared collar shoulders (y 106..138)
      if (y >= 106 && y <= 138) {
        const neckW = y < 121 ? 13.5 + (y - 106) * 0.14 : 15.6 + Math.pow((y - 121) / 16, 1.3) * 20;
        if (adx <= neckW) {
          const edge = adx >= neckW - 2.3 || y >= 135.8;
          if (edge) { base[y * N + x] = 2; continue; }
          // Soft curved chin cast shadow under jaw
          const shadowD = Math.hypot(dx / 15, (y - 106) / 10);
          let dens = shadowD < 1.0 ? 0.44 - shadowD * 0.25 : 0.0;
          if (dx > 5 && y < 125) dens += 0.18;
          if (y > 129) dens += 0.08;
          base[y * N + x] = bayer(x, y) < clamp(dens, 0, 0.7) ? 2 : 1;
          continue;
        }
      }

      // Small serene ears peeking out beside lower jaw (y 78..94)
      const dEarL = Math.hypot((x - 42) / 6.5, (y - 84) / 9.5);
      const dEarR = Math.hypot((x - 114) / 6.5, (y - 84) / 9.5);
      if (dEarL <= 1.0 || dEarR <= 1.0) {
        const de = Math.min(dEarL, dEarR);
        if (de >= 0.74) base[y * N + x] = 2;
        else if (de > 0.35 && de < 0.5 && y > 81 && y < 88) base[y * N + x] = 2; // inner ear curl
        else base[y * N + x] = bayer(x, y) < (x > cx ? 0.26 : 0.08) ? 2 : 1;
        continue;
      }

      // Main oval face (cx=78, cy=78, rx=34, ry=35)
      const dFace = Math.hypot(dx / 33.5, (y - 77) / 35.5);
      if (dFace <= 1.02) {
        if (dFace >= 0.93) { base[y * N + x] = 2; continue; }

        // Soft parted bangs framing forehead (y 42..64)
        const bangsWave = 57 + Math.sin(adx * 0.09) * 3 - Math.max(0, 10 - adx) * 0.45 + (adx > 20 ? (adx - 20) * 1.15 : 0);
        if (y < bangsWave) {
          // Fine engraved hair strands flowing outward from center part
          const strandAng = Math.atan2(y - 34, dx);
          const strand = Math.sin(strandAng * 26);
          if (y > bangsWave - 2.2) base[y * N + x] = 2;
          else if (y > 49 && y < 53 && Math.abs(strand) < 0.28) base[y * N + x] = 1; // crisp hair sheen arc
          else if (strand > 0.72) base[y * N + x] = 2;
          else base[y * N + x] = bayer(x, y) < (dx > 0 ? 0.54 : 0.38) ? 2 : 1;
          continue;
        }

        // Subtle serene rosy cheek blush dots
        const blL = Math.hypot((x - 56) / 7.5, (y - 84) / 4.2);
        const blR = Math.hypot((x - 100) / 7.5, (y - 84) / 4.2);
        let dens = 0.0;
        if (blL < 1.0) dens = (1 - blL) * 0.32;
        if (blR < 1.0) dens = Math.max(dens, (1 - blR) * 0.32);

        // Delicate shadow under bangs & along right jaw
        if (y < bangsWave + 4.5) dens += 0.14;
        if (dx > 20 && y > 74) dens += (dx - 20) * 0.015;
        if (y > 103) dens += (y - 103) * 0.02;

        // Closed peaceful eyes (gentle downward arcs with delicate lashes)
        const eyeCurve = (ex) => {
          const lx = x - ex;
          if (Math.abs(lx) > 8.5) return 0;
          const cyEye = 77 + Math.sin((lx / 8.5) * Math.PI * 0.5) * 0.0 + Math.cos((lx / 8.5) * Math.PI * 0.5) * 2.2;
          if (Math.abs(y - cyEye) <= 1.25) return 1;
          if (Math.abs(lx) > 5.5 && Math.abs(y - (cyEye + 1.2)) <= 0.9) return 1;
          return 0;
        };
        if (eyeCurve(61) || eyeCurve(95)) { base[y * N + x] = 2; continue; }

        // Delicate arched eyebrows
        const browL = Math.abs(y - (68 + Math.pow((x - 61) / 8, 2) * 2.2)) < 0.85 && Math.abs(x - 61) < 7.2;
        const browR = Math.abs(y - (68 + Math.pow((x - 95) / 8, 2) * 2.2)) < 0.85 && Math.abs(x - 95) < 7.2;
        if (browL || browR) { base[y * N + x] = 2; continue; }

        // Tiny nose tick & calm smiling mouth
        if (Math.abs(x - cx) < 1.1 && y >= 85 && y <= 88) { base[y * N + x] = 2; continue; }
        const mCurve = 96 - Math.pow(dx / 7.5, 2) * 2.0;
        if (adx <= 7.2 && Math.abs(y - mCurve) <= 1.0) { base[y * N + x] = 2; continue; }

        base[y * N + x] = bayer(x, y) < clamp(dens, 0, 0.55) ? 2 : 1;
        continue;
      }

      // Soft dark backing hair crown volume tucked behind ears
      const dHair = Math.hypot(dx / 48, (y - 68) / 48);
      if (dHair < 0.92 && y < 98 && y > 34) {
        base[y * N + x] = bayer(x, y) < (dx > 0 ? 0.72 : 0.54) ? 2 : 1;
      }
    }
  }

  // Helper to paint one rich interlocking teardrop braid plait segment into buffer
  function paintPlait(seg, buf, isGlow) {
    const { x: px, y: py, ang, r, i } = seg;
    // Slight herringbone tilt alternating left/right for woven French braid silhouette
    const twist = (i % 2 === 0 ? 0.45 : -0.45);
    const dir = ang + twist;
    const ca = Math.cos(dir), sa = Math.sin(dir);
    const rx = r * 1.28, ry = r * 0.88;
    const pad = Math.ceil(Math.max(rx, ry) + 3);
    for (let oy = -pad; oy <= pad; oy++) {
      for (let ox = -pad; ox <= pad; ox++) {
        const lx = ox * ca + oy * sa;
        const ly = -ox * sa + oy * ca;
        const d = Math.hypot(lx / rx, ly / ry);
        if (d > 1.0) continue;
        const gx = Math.round(px + ox), gy = Math.round(py + oy);
        if (gx < 3 || gx > N - 4 || gy < 3 || gy > N - 4) continue;

        // Bold crisp outer ink border around each woven braid cushion
        if (d >= 0.80) {
          buf[gy * N + gx] = 2;
          continue;
        }
        // Fine engraved hair strand grooves curving along plait length!
        const strandGroove = Math.sin(ly * 1.65 + (lx * lx) * 0.015);
        // Glossy top-crest highlight wave boosted during animation sweep
        const shineBand = Math.abs(ly + ry * 0.18) < (isGlow ? 3.2 : 1.7) && Math.abs(lx) < rx * 0.72;
        if (shineBand && strandGroove > -0.65) {
          buf[gy * N + gx] = 1;
        } else if (strandGroove > 0.72) {
          buf[gy * N + gx] = 2;
        } else {
          // Volumetric hair shading (darker inside tuck valleys & right side of crown)
          let dens = 0.28 + d * 0.36 + (gx > cx ? 0.12 : -0.04);
          if (isGlow) dens -= 0.22;
          buf[gy * N + gx] = bayer(gx, gy) < clamp(dens, 0.06, 0.88) ? 2 : 1;
        }
      }
    }
  }

  // Paint static interlocking braid crown in bottom-to-top weaving order
  for (let k = 0; k < 6; k++) {
    paintPlait(segments[k], base, false);
    paintPlait(segments[segCount - 1 - k], base, false);
  }
  paintPlait(segments[6], base, false);

  const work = new Uint8Array(N * N);

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  function sparkle(sx, sy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(sx + i, sy - 1, K); plot(sx + i, sy + 1, K);
      plot(sx - 1, sy + i, K); plot(sx + 1, sy + i, K);
    }
    for (let i = -r; i <= r; i++) {
      plot(sx + i, sy, W);
      plot(sx, sy + i, W);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    work.set(base);

    // Shimmering crown highlight wave sweeping sequentially across braid plaits!
    const waveIdx = ((t / 48) * (segCount + 4)) - 2;
    for (let i = 0; i < segCount; i++) {
      if (Math.abs(i - waveIdx) < 1.35) {
        paintPlait(segments[i], work, true);
      }
    }

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Subtle wispy flyaway hair curls tucked organically beside lower ears
    const sw = Math.sin(ph * 2) * 1.8;
    for (let j = 0; j < 11; j++) {
      const u = j / 10;
      const lx = Math.round(41 - Math.sin(u * Math.PI) * 3.0 - sw * u * 0.6);
      const ly = Math.round(89 + u * 13);
      plot(lx, ly, K);
      if (j < 7) plot(lx + 1, ly, K);

      const rx = Math.round(115 + Math.sin(u * Math.PI) * 3.0 + sw * u * 0.6);
      const ry = Math.round(89 + u * 13);
      plot(rx, ry, K);
      if (j < 7) plot(rx - 1, ry, K);
    }

    // Traveling 1-bit diamond sparkle riding over the active crown segment
    const hiIdx = Math.round(clamp(waveIdx, 0, segCount - 1));
    if (waveIdx >= 0 && waveIdx <= segCount - 1) {
      const seg = segments[hiIdx];
      const spR = Math.round(4 + 3 * Math.sin((waveIdx - Math.floor(waveIdx)) * Math.PI));
      sparkle(Math.round(seg.x), Math.round(seg.y - 5), spR);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return french_braid_crown_mono;
},
function(){
const domra_round_string_mono = (() => {
  // 丸胴の三弦楽器ロシアのドムラ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Diagonal instrument axis from lower-left body (57, 100) to headstock (127, 30)
  const bx = 57, by = 100;
  const ux = 0.7071, uy = -0.7071; // up-right along neck
  const vx = 0.7071, vy = 0.7071;  // perpendicular down-right

  function distSeg(px, py, ax, ay, ex, ey) {
    const dx = ex - ax, dy = ey - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Precompute traditional round-body Russian domra with dark tortoiseshell pickguard, soundhole, frets & headstock pegs
  for (let y = 14; y < 144; y++) {
    for (let x = 14; x < 144; x++) {
      // Transform pixel into instrument local coords: u along neck, v perpendicular
      const u = (x - bx) * ux + (y - by) * uy;
      const v = (x - bx) * vx + (y - by) * vy;

      // Tuning pegs jutting cleanly from headstock (u ~ 85..100)
      const pegPositions = [[89, -12], [99, -10], [95, 11]];
      let onPeg = false;
      for (let i = 0; i < pegPositions.length; i++) {
        const [pu, pv] = pegPositions[i];
        const stem = distSeg(u, v, pu, pv * 0.4, pu, pv);
        const knob = Math.hypot(u - pu, v - pv);
        if (knob <= 3.6 || stem <= 1.7) {
          base[y * N + x] = (knob >= 2.2 && knob <= 3.6) || stem >= 0.9 ? 2 : 1;
          onPeg = true;
          break;
        }
      }
      if (onPeg) continue;

      // Round curved tuning headstock (u ~ 76..106)
      const dHead = Math.hypot((u - 94) / 13.5, v / 9.5);
      if (dHead <= 1.0) {
        if (dHead >= 0.80) base[y * N + x] = 2;
        else if (v < -1 && u < 97) base[y * N + x] = bayer(x, y) < 0.36 ? 2 : 1;
        else base[y * N + x] = bayer(x, y) < 0.72 ? 2 : 1;
        continue;
      }

      // Slender fretted neck & nut (u 26..84)
      if (u >= 25 && u <= 84) {
        const hw = 5.4 - ((u - 25) / 59) * 1.1;
        if (Math.abs(v) <= hw + 1.8) {
          if (Math.abs(v) >= hw - 0.1) {
            base[y * N + x] = 2;
            continue;
          }
          // Crisp inlaid fret bars along fretboard
          const fret = ((u - 30) % 7.5);
          if (u > 30 && u < 79 && fret < 1.1) {
            base[y * N + x] = 1;
          } else {
            base[y * N + x] = bayer(x, y) < (v > 0 ? 0.84 : 0.68) ? 2 : 1;
          }
          continue;
        }
      }

      // Teardrop-rounded bowl body (slightly tapered toward neck joint)
      const rBody = u > 12 ? 36 - (u - 12) * 0.25 : 37;
      const dBody = Math.hypot((u + 2) / 37, v / rBody);
      if (dBody <= 1.0) {
        // Thick woodcut dark outer contour & purfling rim binding
        if (dBody >= 0.90) { base[y * N + x] = 2; continue; }
        if (dBody >= 0.82) {
          base[y * N + x] = (v > 10 || u < -12) ? (bayer(x, y) < 0.72 ? 2 : 1) : 1;
          continue;
        }

        // Tailpiece strap pin knob at bottom-left edge
        if (Math.hypot(u + 34, v) < 4.2) {
          base[y * N + x] = 2;
          continue;
        }

        // Dark carved wooden bridge bar near lower belly (u = -21)
        if (u >= -23 && u <= -18.5 && Math.abs(v) <= 13) {
          base[y * N + x] = (u >= -21.8 && u <= -19.8 && Math.abs(v) < 10) ? 1 : 2;
          continue;
        }

        // Circular dark soundhole (u = 9, v = 0) with decorative rosette ring
        const dHole = Math.hypot(u - 9, v);
        if (dHole <= 11.4) {
          if (dHole >= 9.3) base[y * N + x] = (Math.floor(Math.atan2(v, u - 9) * 6) & 1) ? 1 : 2;
          else if (dHole >= 7.8) base[y * N + x] = 2;
          else base[y * N + x] = dHole < 5.8 ? 2 : (bayer(x, y) < 0.88 ? 2 : 1);
          continue;
        }

        // Classic dark tortoiseshell teardrop pickguard flanking lower-right/left of soundhole
        const dGuard = Math.hypot((u + 1) / 14, (v - 13) / 12);
        if (dGuard <= 1.0 && dHole > 10.5) {
          if (dGuard >= 0.84) base[y * N + x] = 2;
          else if (Math.abs(u + 5) < 4 && Math.abs(v - 9) < 3) base[y * N + x] = 1; // crisp shell glint
          else base[y * N + x] = bayer(x, y) < 0.78 ? 2 : 1;
          continue;
        }

        // Warm amber spruce soundboard wood grain rings & subtle sunlit gradient
        const grain = Math.sin(v * 0.72 + Math.sin(u * 0.14) * 0.9);
        let dens = 0.24 + (v > 0 ? v * 0.008 : 0) + (u < -8 ? 0.14 : 0);
        if (grain > 0.78) dens += 0.28;
        if (u > 2 && v < -8 && dBody < 0.78) dens -= 0.14; // bright upper-left highlight face
        // Crisp wood bevel reflection along curved edge
        if (dBody > 0.75 && dBody < 0.82 && v < 8) dens = 0.0;
        base[y * N + x] = bayer(x, y) < clamp(dens, 0.04, 0.78) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  function drawString(vOff, vibAmp, vibPhase) {
    const u0 = -21, u1 = 87;
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const u = u0 + (u1 - u0) * f;
      // Standing wave vibration across open string length
      const wave = vibAmp > 0 ? Math.sin(f * Math.PI) * Math.sin(vibPhase) * vibAmp : 0;
      const v = vOff + wave;
      const px = Math.round(bx + u * ux + v * vx);
      const py = Math.round(by + u * uy + v * vy);
      // White halo beside black string so all 3 strings read crisply across dark soundhole AND light spruce
      plot(px, py, W);
      plot(px - 1, py - 1, K);
    }
  }

  function drawSoundWave(side, amp, radius) {
    if (amp <= 0.1) return;
    const cxH = bx + 9 * ux;
    const cyH = by + 9 * uy;
    const baseAng = side > 0 ? Math.PI * 0.25 : -Math.PI * 0.75;
    for (let a = -0.58; a <= 0.58; a += 0.06) {
      const ang = baseAng + a;
      const px = Math.round(cxH + Math.cos(ang) * radius);
      const py = Math.round(cyH + Math.sin(ang) * radius);
      plot(px, py, K);
      plot(px + 1, py, W);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Two crisp rhythmic plucks per 48-frame loop (at t=2 and t=26)
    const pt = t % 24;
    const decay = pt >= 2 && pt < 18 ? Math.exp(-(pt - 2) * 0.2) : 0;
    const vibAmp = decay * 4.2;
    const vibPh = (pt - 2) * 2.4;

    // 3 taut Russian domra strings (middle string plucked!)
    drawString(-3.2, 0, 0);
    drawString(0.0, vibAmp, vibPh);
    drawString(3.2, decay * 1.1, vibPh + 1.1);

    // Acoustic soundwave ripples radiating perpendicular from soundhole
    if (pt >= 3 && pt < 19) {
      const u = (pt - 3) / 16;
      const r1 = 15 + u * 22;
      const r2 = 12 + Math.max(0, u - 0.25) * 20;
      drawSoundWave(1, 1 - u, r1);
      drawSoundWave(-1, 1 - u, r1);
      if (u > 0.25 && u < 0.9) {
        drawSoundWave(1, 1 - u, r2);
        drawSoundWave(-1, 1 - u, r2);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return domra_round_string_mono;
},
function(){
const blue_tongued_skink_mono = (() => {
  // 青い舌を出すアオジタトカゲ　12fps・46コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Low-slung sturdy skink body spine facing right: curled tail (16, 98) -> plump horizontal belly (70, 86) -> raised head (120, 79)
  function spineY(x) {
    const u = clamp((x - 16) / 112, 0, 1);
    if (u < 0.25) return 99 - (u / 0.25) * 11;
    if (u < 0.72) return 88 - Math.sin(((u - 0.25) / 0.47) * Math.PI) * 3.5;
    return 86 - ((u - 0.72) / 0.28) * 6.5;
  }
  function spineHalfH(x) {
    if (x < 16 || x > 130) return 0;
    const u = (x - 16) / 114;
    if (u < 0.22) return 3.2 + Math.pow(u / 0.22, 0.72) * 13.5;          // tapered thick tail
    if (u < 0.73) return 16.7 + Math.sin(((u - 0.22) / 0.51) * Math.PI) * 3.8; // chunky torso
    if (u < 0.84) return 15.2 - ((u - 0.73) / 0.11) * 1.5;              // strong neck
    return Math.max(0, 13.8 * Math.cos(((u - 0.84) / 0.16) * Math.PI * 0.46)); // triangular lizard head
  }

  // Paint stubby clawed legs using strict integer pixel indices!
  function paintLeg(lx, ly, w, h, isBack) {
    const y0 = Math.round(ly), y1 = Math.round(ly + h);
    const x0 = Math.floor(lx - w - 5), x1 = Math.ceil(lx + w + 10);
    for (let y = y0; y <= y1; y++) {
      const dy = y - y0;
      const u = dy / Math.max(1, h);
      const cxLeg = lx + (u > 0.58 ? (u - 0.58) * 12 : 0);
      const hw = w * (1 - u * 0.14) + (u > 0.72 ? 2.6 : 0);
      for (let x = x0; x <= x1; x++) {
        if (x < 3 || x > N - 4 || y < 3 || y > N - 4) continue;
        if (Math.abs(x - cxLeg) <= hw) {
          const edge = Math.abs(x - cxLeg) >= hw - 2.1 || y >= y1 - 2;
          if (edge) { base[y * N + x] = 2; continue; }
          // Distinct cute clawed toes dividing foot tip
          if (u > 0.80 && (Math.abs(x - (cxLeg - 1.5)) < 0.75 || Math.abs(x - (cxLeg + 2.8)) < 0.75)) {
            base[y * N + x] = 2;
            continue;
          }
          const lit = !isBack && x < cxLeg && u < 0.85;
          base[y * N + x] = bayer(x, y) < (isBack ? 0.76 : (lit ? 0.18 : 0.48)) ? 2 : 1;
        }
      }
    }
  }

  // Far-side rear & front legs behind torso
  paintLeg(64, 98, 6.2, 16, true);
  paintLeg(104, 93, 5.8, 18, true);

  // Main horizontal plump banded torso, tail & head
  for (let y = 56; y < 126; y++) {
    for (let x = 14; x < 133; x++) {
      const sy = spineY(x);
      const hh = spineHalfH(x);
      if (hh <= 0.4) continue;
      const dy = y - sy;
      // Gently flat underside resting above stubby legs
      const effH = dy > 0 ? hh * 0.84 : hh * 1.05;
      if (Math.abs(dy) > effH) continue;

      const dEdge = effH - Math.abs(dy);
      const leftEdge = x <= 17;
      const rightEdge = x >= 128.5 || spineHalfH(x + 2) < 0.5;
      if (dEdge < 2.3 || leftEdge || rightEdge) {
        base[y * N + x] = 2;
        continue;
      }

      const ny = dy / effH; // -1 sunlit top back, +1 shaded belly
      const bandCoord = (x - 16) * 0.088 + ny * 0.25;
      const isDarkBand = (Math.floor(bandCoord) & 1) === 0 && x < 103;
      const isBandBorder = x < 103 && Math.abs(bandCoord - Math.round(bandCoord)) < 0.085;
      const scaleRow = y >> 2;
      const scaleDot = (((x + (scaleRow & 1) * 2) % 4) === 0) && ((y % 4) === 0);

      let dens = 0.0;
      if (x >= 103) {
        dens = ny < -0.15 ? 0.08 : ny < 0.35 ? 0.24 : 0.56;
        // Dark stripe behind eye across cheek
        if (x >= 103 && x <= 116 && ny > -0.45 && ny < -0.05) dens = 0.72;
        // Crisp smiling jaw line
        if (x >= 111 && Math.abs(dy - 2.8) < 1.0) { base[y * N + x] = 2; continue; }
      } else if (isDarkBand) {
        dens = 0.70 + ny * 0.20;
        if (ny < -0.58) dens = 0.32;
      } else {
        dens = 0.06 + Math.max(0, ny) * 0.36;
        if (ny > 0.55) dens += 0.18;
      }
      if (isBandBorder && ny < 0.45) dens += 0.28;
      if (scaleDot && ny > -0.5 && ny < 0.7) dens += 0.22;
      if (ny > 0.68) dens += 0.2;

      base[y * N + x] = bayer(x, y) < clamp(dens, 0, 0.94) ? 2 : 1;
    }
  }

  // Near-side foreground stubby clawed legs overlapping cleanly over belly rim!
  paintLeg(50, 96, 6.8, 20, false);
  paintLeg(92, 93, 6.4, 21, false);

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  function sparkle(sx, sy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(sx + i, sy - 1, K); plot(sx + i, sy + 1, K);
      plot(sx - 1, sy + i, K); plot(sx + 1, sy + i, K);
    }
    for (let i = -r; i <= r; i++) {
      plot(sx + i, sy, W); plot(sx, sy + i, W);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 46) + 46) % 46;
    const ph = (t / 46) * Math.PI * 2;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Nostril dot near snout tip
    plot(125, 75, K); plot(126, 75, K);

    // Expressive dark eye (blinks cleanly at t=26..30)
    if (t >= 26 && t <= 30) {
      for (let ox = -3; ox <= 3; ox++) plot(116 + ox, 74, K);
    } else {
      for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
        if (Math.hypot(ox, oy) <= 3.1) plot(116 + ox, 74 + oy, K);
      }
      plot(115, 73, W); plot(115, 74, W);
    }

    // Iconic cobalt-blue tongue sticks out brightly across t=0..18 (so thumbnails clearly read as blue-tongued skink!)
    let ext = 0;
    if (t < 11) ext = 1.0;
    else if (t < 18) ext = 1.0 - (t - 11) / 7;
    else if (t >= 39) ext = (t - 39) / 7;

    if (ext > 0.08) {
      const len = Math.round(ext * 13);
      const droop = Math.sin(ph * 4) * 1.2 * ext;
      for (let i = 0; i <= len; i++) {
        const u = i / Math.max(1, len);
        const tx = 128 + i;
        const ty = 83.2 + Math.sin(u * Math.PI) * 1.0 + u * 1.8 + droop * u;
        const hw = Math.max(1.0, 2.7 - u * 1.35);
        const ihw = Math.ceil(hw + 1.2);
        for (let oy = -ihw; oy <= ihw; oy++) {
          const py = Math.round(ty + oy);
          if (Math.abs(oy) >= hw - 0.1 || i === len) plot(tx, py, K);
          else if (oy < -0.2) plot(tx, py, W);
          else plot(tx, py, bayer(tx, py) < 0.42 ? K : W);
        }
      }
      if (ext > 0.85 && t >= 2 && t <= 9) sparkle(142, 81, 3);
    }

    // Subtle sunlit ridge sheen breathing along the striped back
    if (Math.sin(ph * 2) > 0.25) {
      for (let x = 66; x <= 82; x++) {
        plot(x, Math.round(spineY(x) - spineHalfH(x) + 3), W);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_tongued_skink_mono;
},
function(){
const mossy_fallen_log_bridge_mono = (() => {
  // 苔に覆われた倒木の一本橋　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) {
    return (BAYER[y & 3][x & 3] + 0.5) / 16;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Curved thick log axis from hollow left end (34, 98) to sawn right end (122, 92)
  function logCenterY(x) {
    const u = clamp((x - 34) / 88, 0, 1);
    return 98 - u * 6 - Math.sin(u * Math.PI) * 5;
  }
  const logR = 23.5;

  // Scalloped moss draping bottom edge curve
  function mossLipY(x) {
    const baseEdge = logCenterY(x) - 10;
    const lobe = Math.sin(x * 0.24) * 4.5 + Math.cos(x * 0.42 + 1) * 2.5;
    return baseEdge + lobe + (x > 110 ? (x - 110) * 0.35 : 0);
  }
  function mossTopY(x) {
    const cy = logCenterY(x);
    return cy - logR - 6 - Math.sin(x * 0.14) * 2.4;
  }

  // Paint hollow cylindrical fallen log with rugged bark furrows & right sawn growth rings
  for (let y = 52; y < 130; y++) {
    for (let x = 14; x < 144; x++) {
      // Left hollow opening face ellipse (cx=34, cy=98, rx=16, ry=23)
      const dLeft = Math.hypot((x - 34) / 16.5, (y - 98) / 23.2);
      // Right solid sawn cross-section ellipse (cx=122, cy=92, rx=16, ry=23)
      const dRight = Math.hypot((x - 122) / 16.5, (y - 92) / 23.2);

      // Right sawn log cut face with concentric wood growth rings!
      if (dRight <= 1.0 && x >= 112) {
        if (dRight >= 0.88) { base[y * N + x] = 2; continue; }
        const ring = Math.sin(dRight * 26);
        const crack = Math.abs(Math.atan2(y - 92, x - 122) - 0.8) < 0.08 && dRight > 0.2;
        if (crack) base[y * N + x] = 2;
        else if (ring > 0.65) base[y * N + x] = 2;
        else base[y * N + x] = bayer(x, y) < (0.14 + dRight * 0.16) ? 2 : 1;
        continue;
      }

      // Main cylindrical log bark span (x 34..122)
      if (x >= 34 && x <= 122) {
        const cy = logCenterY(x);
        const dy = y - cy;
        if (Math.abs(dy) <= logR) {
          // Outer dark contour along bottom edge
          if (Math.abs(dy) >= logR - 2.4) { base[y * N + x] = 2; continue; }

          // Rugged horizontal bark furrows & shadow beneath draping moss
          const ny = dy / logR;
          const barkWave = Math.sin(dy * 0.65 + hash2(x >> 2, y >> 1) * 1.4);
          let dens = 0.52 + ny * 0.24;
          if (barkWave > 0.72) dens += 0.34;
          else if (barkWave < -0.78 && ny < 0.35) dens -= 0.24; // sunlit bark ridge!
          if (y < mossLipY(x) + 5) dens += 0.32; // deep cast shadow under overhanging moss
          if (ny > 0.65) dens += 0.18;
          // Cross-hatch underside curve
          if (ny > 0.45 && ((x + y) % 5 === 0)) dens += 0.12;
          base[y * N + x] = bayer(x, y) < clamp(dens, 0.14, 0.94) ? 2 : 1;
        }
      }

      // Left hollow entrance rim & dark interior cavity
      if (dLeft <= 1.0) {
        if (dLeft >= 0.84) {
          base[y * N + x] = 2;
        } else if (dLeft >= 0.68) {
          // Thick pale wood cut rim ring
          base[y * N + x] = bayer(x, y) < (x < 32 ? 0.18 : 0.46) ? 2 : 1;
        } else {
          // Deep dark hollow log cavity
          const depth = Math.hypot((x - 36) / 10, (y - 98) / 14);
          base[y * N + x] = (depth < 0.65 || bayer(x, y) < 0.86) ? 2 : 1;
        }
      }
    }
  }

  // Paint lush scalloped moss carpet draping over top of log
  for (let y = 50; y < 96; y++) {
    for (let x = 22; x < 134; x++) {
      const top = mossTopY(x);
      const lip = mossLipY(x);
      if (x < 25 || x > 130) continue;
      const sideTaper = x < 34 ? (x - 25) / 9 : x > 121 ? (130 - x) / 9 : 1;
      if (sideTaper <= 0) continue;
      const effLip = top + (lip - top) * Math.sqrt(sideTaper);
      if (y < top || y > effLip) continue;
      if (y <= top + 2.2 || y >= effLip - 2.3 || x <= 27 || x >= 128) {
        base[y * N + x] = 2;
        continue;
      }
      const v = (y - top) / Math.max(1, effLip - top);
      // Bright airy moss top with soft stippled shade along hanging tuft lips
      let dens = 0.08 + v * v * 0.42;
      const tuft = Math.sin(x * 0.35 + v * 2);
      if (tuft < -0.55 && v < 0.6) dens = 0.0; // crisp sunlit moss tufts
      if (hash2(x >> 1, y >> 1) > 0.86) dens += 0.22;
      base[y * N + x] = bayer(x, y) < clamp(dens, 0, 0.72) ? 2 : 1;
    }
  }

  // Paint 3 charming spotted toadstool mushrooms on left moss patch
  function paintMushroom(mx, my, capR, capH, stemH, darkCap) {
    // Stem first
    for (let oy = 0; oy <= stemH; oy++) {
      const hw = 2.6 + (oy / stemH) * 1.4;
      for (let ox = -Math.ceil(hw + 1); ox <= Math.ceil(hw + 1); ox++) {
        if (Math.abs(ox) <= hw) {
          const px = Math.round(mx + ox), py = Math.round(my + oy);
          base[py * N + px] = Math.abs(ox) >= hw - 1.3 ? 2 : (ox < 0 ? 1 : (bayer(px, py) < 0.28 ? 2 : 1));
        }
      }
    }
    // Domed spotted cap
    for (let oy = -capH; oy <= 2; oy++) {
      const u = clamp(-oy / capH, 0, 1);
      const hw = capR * Math.sqrt(Math.max(0, 1 - u * u * 0.92));
      for (let ox = -Math.ceil(hw + 1); ox <= Math.ceil(hw + 1); ox++) {
        if (Math.abs(ox) <= hw) {
          const px = Math.round(mx + ox), py = Math.round(my + oy);
          if (Math.abs(ox) >= hw - 1.7 || oy === 2 || (oy === -capH + 1 && Math.abs(ox) < 2)) {
            base[py * N + px] = 2;
            continue;
          }
          // Cute crisp white polka dots on dark mushroom cap!
          const spotA = Math.hypot(ox + capR * 0.42, oy + capH * 0.36) < 2.2;
          const spotB = Math.hypot(ox - capR * 0.36, oy + capH * 0.48) < 2.0;
          const spotC = Math.hypot(ox, oy + capH * 0.72) < 1.8;
          if (spotA || spotB || spotC) {
            base[py * N + px] = 1;
          } else {
            base[py * N + px] = bayer(px, py) < (darkCap ? 0.78 : 0.46) ? 2 : 1;
          }
        }
      }
    }
  }
  paintMushroom(44, 54, 11.5, 11, 13, true);
  paintMushroom(62, 57, 8.5, 8.5, 10, true);
  paintMushroom(55, 62, 5.5, 5.5, 7, false);

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && xi < N - 3 && yi > 2 && yi < N - 3) out[yi * N + xi] = col;
  }

  function drawLeaf(lx, ly, dir, sway) {
    const tipX = lx + dir * 7 + sway;
    const tipY = ly - 10;
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const sx = lx + (tipX - lx) * u;
      const sy = ly + (tipY - ly) * u;
      const hw = Math.sin(u * Math.PI) * 3.8;
      for (let ox = -Math.ceil(hw + 1); ox <= Math.ceil(hw + 1); ox++) {
        const px = Math.round(sx + ox), py = Math.round(sy);
        plot(px, py, Math.abs(ox) >= hw - 1 ? K : (ox < 0 ? W : (bayer(px, py) < 0.28 ? K : W)));
      }
    }
  }

  function sparkle(sx, sy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      plot(sx + i, sy, K); plot(sx, sy + i, K);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(sx + i, sy, W); plot(sx, sy + i, W);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Tiny gently swaying clover / sprout leaves on right moss crest
    const sway = Math.sin(ph) * 2.4;
    drawLeaf(100, 62, 1, sway);
    drawLeaf(100, 62, -1, sway * 0.8);
    drawLeaf(112, 66, 1, sway * 1.1);

    // Sparkling morning dewdrop rolling along moss crest (t=0..34) & dripping off edge (t=34..47)
    let dx, dy;
    if (t < 34) {
      const u = t / 34;
      dx = 72 + u * 56;
      dy = mossTopY(dx) - 2.5;
    } else {
      const u = (t - 34) / 14;
      dx = 128 + u * 3;
      dy = mossTopY(128) - 2.5 + u * u * 52;
    }
    if (dy < 134) {
      const r = t < 34 ? 3.5 : 3.2;
      for (let oy = -4; oy <= 4; oy++) {
        for (let ox = -4; ox <= 4; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= r) plot(Math.round(dx + ox), Math.round(dy + oy), d >= r - 1.3 ? K : W);
        }
      }
      if (t % 12 >= 3 && t % 12 <= 7 && t < 34) {
        sparkle(Math.round(dx), Math.round(dy - 5), 4);
      }
    }

    // Subtle forest spore sparkle near mushrooms
    const sr = Math.round(3 * Math.max(0, Math.sin(ph * 2)));
    if (sr >= 2) sparkle(36, 42, sr);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mossy_fallen_log_bridge_mono;
}
]);
