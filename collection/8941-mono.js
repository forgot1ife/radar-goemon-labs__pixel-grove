window.pixelBatch("8941-mono",[
function(){
const veh_commuter_train_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0=clear, 1=black, 2=white
  const work = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  let cur = base;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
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
  function fillPoly(pts, toneFn, edge = 0, edgeCol = 1) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(3, Math.floor(x0) - 1);
    y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1);
    y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!pointInPoly(x + 0.15, y + 0.15, pts)) continue;
        const c = typeof toneFn === "function" ? toneFn(x, y) : toneFn;
        if (!c) continue;
        const i = y * N + x;
        list.push(i, c);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const r2 = edge * edge + 0.25;
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) {
              cur[ny * N + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      const i = list[k];
      cur[i] = list[k + 1];
      mask[i] = 0;
    }
  }
  function drawSeg(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    const r = (w - 1) * 0.5;
    const ri = Math.ceil(r);
    const r2 = r * r + 0.2;
    for (let s = 0; s <= steps; s++) {
      const cx = x0 + (x1 - x0) * s / steps;
      const cy = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) {
        dot(cx, cy, c);
      } else {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2) dot(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }
  function drawDisc(cx, cy, rx, ry, toneFn) {
    const x0 = Math.max(3, Math.floor(cx - rx - 1));
    const x1 = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1));
    const y1 = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
          if (c) cur[y * N + x] = c;
        }
      }
    }
  }
  function lerpPt(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  function bilerp(p00, p10, p11, p01, u, v) {
    return lerpPt(lerpPt(p00, p10, u), lerpPt(p01, p11, u), v);
  }
  function quad(a, b, c, d, toneFn, edge = 0) {
    fillPoly([a, b, c, d], toneFn, edge);
  }
  function hatchDiag(x, y, gap, w = 1, flip = false) {
    const p = flip ? x - y : x + y;
    return (((p % gap) + gap) % gap) < w;
  }

  // Isometric basis vectors for the commuter train facing down-left
  const F_TL = [24, 52], F_TR = [76, 68], F_BR = [76, 114], F_BL = [24, 98];
  const S_TR = [135, 42], S_BR = [135, 86];
  const R_FL = [30, 44], R_FR = [79, 58], R_BR = [132, 34], R_BL = [85, 22];

  // Track ballast bed (baked static)
  function buildTrack() {
    const bed = [
      [15, 112], [75, 137], [141, 102], [140, 92], [134, 88], [22, 102]
    ];
    fillPoly(bed, (x, y) => {
      const h = hash(x >> 1, y >> 1);
      if (y > 119 && x < 79) return hatchDiag(x, y, 4, 1) ? 1 : (bayer(x, y) < 0.35 ? 2 : 1);
      if (h > 0.72) return 2;
      if (h < 0.42) return 1;
      return bayer(x, y) < 0.48 ? 2 : 1;
    }, 2);
    // Sleepers
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      const p0 = lerpPt([21, 108], [116, 73], t);
      const p1 = lerpPt([73, 128], [139, 95], t);
      drawSeg(p0[0], p0[1], p1[0], p1[1], 1, 3);
      drawSeg(p0[0], p0[1] - 1, lerpPt(p0, p1, 0.35)[0], lerpPt(p0, p1, 0.35)[1] - 1, 2, 1);
    }
    // Outer twin steel rails
    drawSeg(19, 106, 76, 129, 1, 3);
    drawSeg(21, 105, 76, 127, 2, 1.4);
    drawSeg(74, 128, 138, 95, 1, 3);
    drawSeg(74, 126, 137, 94, 2, 1.4);
    drawSeg(77, 117, 135, 86, 1, 2.2);
  }

  function buildTrain() {
    // Undercarriage shadow apron + bogies + wheels
    quad([26, 98], [76, 114], [134, 86], [134, 96], 1, 1.5);
    const skirt = [[25, 98], [76, 114], [76, 122], [58, 118], [56, 113], [44, 109], [42, 113], [27, 106]];
    fillPoly(skirt, (x, y) => {
      const d = (y - 98) / 24;
      return inkTone(clamp(0.45 - d * 0.28 + (x < 46 ? 0.14 : 0), 0.1, 0.8), x, y);
    }, 2);
    // Coupler box
    quad([45, 106], [56, 110], [56, 120], [45, 116], (x, y) => (y % 3 === 0 ? 1 : 2), 2);
    drawDisc(50.5, 113, 3.2, 3.5, 1);

    // Side bogie wheels resting on steel rail
    const wheelPos = [[88, 113], [100, 107], [116, 98], [126, 92]];
    quad([82, 106], [131, 82], [131, 93], [82, 118], 1, 1);
    for (const [wx, wy] of wheelPos) {
      drawDisc(wx, wy, 5.2, 6.2, 1);
      drawDisc(wx - 0.5, wy - 0.5, 3.0, 3.7, (x, y) => ((x + y) & 1) ? 2 : 1);
      drawDisc(wx - 0.8, wy - 0.8, 1.2, 1.4, 2);
    }

    // Side equipment boxes beneath floor
    quad([86, 100], [102, 92], [102, 101], [86, 109], (x, y) => (x % 4 === 0 ? 1 : inkTone(0.5, x, y)), 1.5);
    quad([105, 91], [119, 84], [119, 92], [105, 99], (x, y) => inkTone(0.42, x, y), 1.5);

    // Main brushed-silver side wall (with rich subtle horizontal woodcut grain)
    quad(F_TR, S_TR, S_BR, F_BR, (x, y) => {
      const u = clamp((x - 76) / 59, 0, 1);
      const v = clamp((y - (68 - u * 26)) / 46, 0, 1);
      // Lower skirt shadow gradient
      if (v > 0.72) return inkTone(0.72 - (v - 0.72) * 1.1 - u * 0.16, x, y);
      // Horizontal brushed aluminum engraving
      if (y % 7 === 0 && hash(x >> 2, y) > 0.4) return 1;
      return inkTone(0.92 - u * 0.16 - v * 0.08, x, y);
    }, 2.2);

    // Iconic commuter green waist stripe on side (bold woodcut mid-dark band + white pinstripe)
    quad(
      bilerp(F_TR, S_TR, S_BR, F_BR, 0, 0.57),
      bilerp(F_TR, S_TR, S_BR, F_BR, 1, 0.57),
      bilerp(F_TR, S_TR, S_BR, F_BR, 1, 0.74),
      bilerp(F_TR, S_TR, S_BR, F_BR, 0, 0.74),
      (x, y) => {
        const u = clamp((x - 76) / 59, 0, 1);
        const topY = 68 - u * 26 + 46 * 0.57;
        const dy = y - topY;
        if (dy < 2.2) return 2;
        if (dy > 6.2) return 1;
        return hatchDiag(x, y, 3, 2) ? 1 : (bayer(x, y) < 0.35 ? 2 : 1);
      }, 1.2
    );

    // Upper cant-rail thin commuter stripe
    quad(
      bilerp(F_TR, S_TR, S_BR, F_BR, 0, 0.07),
      bilerp(F_TR, S_TR, S_BR, F_BR, 1, 0.07),
      bilerp(F_TR, S_TR, S_BR, F_BR, 1, 0.14),
      bilerp(F_TR, S_TR, S_BR, F_BR, 0, 0.14),
      (x, y) => hatchDiag(x, y, 2, 1) ? 1 : 2, 1
    );

    // Side recessed doors and side panoramic panes with crisp white diagonal glare
    const bays = [
      [0.06, 0.22, "door"],
      [0.27, 0.49, "win"],
      [0.54, 0.70, "door"],
      [0.75, 0.94, "win"]
    ];
    for (const [u0, u1, kind] of bays) {
      if (kind === "door") {
        // Door recessed outer frame
        quad(
          bilerp(F_TR, S_TR, S_BR, F_BR, u0, 0.17),
          bilerp(F_TR, S_TR, S_BR, F_BR, u1, 0.17),
          bilerp(F_TR, S_TR, S_BR, F_BR, u1, 0.93),
          bilerp(F_TR, S_TR, S_BR, F_BR, u0, 0.93),
          (x, y) => 2, 1.3
        );
        // Re-apply green stripe over lower door
        quad(
          bilerp(F_TR, S_TR, S_BR, F_BR, u0, 0.58),
          bilerp(F_TR, S_TR, S_BR, F_BR, u1, 0.58),
          bilerp(F_TR, S_TR, S_BR, F_BR, u1, 0.72),
          bilerp(F_TR, S_TR, S_BR, F_BR, u0, 0.72),
          (x, y) => hatchDiag(x, y, 3, 2) ? 1 : 2, 1
        );
        // Center door split seam
        const topM = bilerp(F_TR, S_TR, S_BR, F_BR, (u0 + u1) * 0.5, 0.17);
        const botM = bilerp(F_TR, S_TR, S_BR, F_BR, (u0 + u1) * 0.5, 0.93);
        drawSeg(topM[0], topM[1], botM[0], botM[1], 1, 1.3);
        // Twin door panes
        for (const [du0, du1] of [[0.02, 0.068], [0.092, 0.14]]) {
          quad(
            bilerp(F_TR, S_TR, S_BR, F_BR, u0 + du0, 0.23),
            bilerp(F_TR, S_TR, S_BR, F_BR, u0 + du1, 0.23),
            bilerp(F_TR, S_TR, S_BR, F_BR, u0 + du1, 0.50),
            bilerp(F_TR, S_TR, S_BR, F_BR, u0 + du0, 0.50),
            (x, y) => hatchDiag(x, y, 6, 2, true) ? 2 : 1, 1.2
          );
        }
      } else {
        // Large passenger side pane
        quad(
          bilerp(F_TR, S_TR, S_BR, F_BR, u0, 0.20),
          bilerp(F_TR, S_TR, S_BR, F_BR, u1, 0.20),
          bilerp(F_TR, S_TR, S_BR, F_BR, u1, 0.53),
          bilerp(F_TR, S_TR, S_BR, F_BR, u0, 0.53),
          (x, y) => {
            const p = bilerp(F_TR, S_TR, S_BR, F_BR, u0, 0.20);
            const t = (x - p[0]) + (y - p[1]) * 0.8;
            if ((t > 3 && t < 6) || (t > 10 && t < 11.6)) return 2;
            return bayer(x, y) < 0.14 ? 2 : 1;
          }, 1.5
        );
      }
    }

    // Main front cab face (crisp slightly curved aerodynamic face)
    quad(F_TL, F_TR, F_BR, F_BL, (x, y) => {
      const u = clamp((x - 24) / 52, 0, 1);
      const v = clamp((y - (52 + u * 16)) / 46, 0, 1);
      if (v > 0.82) return inkTone(0.75 - (v - 0.82) * 1.6, x, y);
      if (u < 0.10) return 2;
      return inkTone(0.95 - u * 0.08 - v * 0.05, x, y);
    }, 2.5);

    // Front dark panoramic cab surround frame
    quad(
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.07, 0.08),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.93, 0.08),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.93, 0.58),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.07, 0.58),
      1, 1.5
    );
    // Front bright destination header sign inside upper black bezel
    quad(
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.16, 0.13),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.54, 0.13),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.54, 0.22),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.16, 0.22),
      (x, y) => (bayer(x, y) < 0.72 ? 2 : 1), 1
    );
    // Left & right cab glass panes separated by crisp pillar
    quad(
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.11, 0.24),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.57, 0.24),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.57, 0.53),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.11, 0.53),
      (x, y) => {
        const s = (x - 28) + (y - 59) * 0.9;
        if ((s > 6 && s < 10) || (s > 13 && s < 15.2) || (s > 24 && s < 26)) return 2;
        return bayer(x, y) < 0.11 ? 2 : 1;
      }, 1
    );
    quad(
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.63, 0.24),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.89, 0.24),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.89, 0.53),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.63, 0.53),
      (x, y) => {
        const s = (x - 56) + (y - 68) * 0.9;
        if (s > 5 && s < 8.5) return 2;
        return bayer(x, y) < 0.14 ? 2 : 1;
      }, 1
    );
    // Front wiper blade
    drawSeg(42, 85, 50, 72, 2, 1.5);
    drawSeg(42, 85, 51, 71, 1, 0.8);

    // Front signature commuter green band wrapping nose
    quad(
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.04, 0.60),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.96, 0.60),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.96, 0.77),
      bilerp(F_TL, F_TR, F_BR, F_BL, 0.04, 0.77),
      (x, y) => {
        const u = clamp((x - 24) / 52, 0, 1);
        const topY = 52 + u * 16 + 46 * 0.60;
        if (y - topY < 2.2) return 2;
        return hatchDiag(x, y, 3, 2) ? 1 : (bayer(x, y) < 0.4 ? 2 : 1);
      }, 1.3
    );

    // Front vertical side pillar chamfer lines & lower step panel
    const cL = bilerp(F_TL, F_TR, F_BR, F_BL, 0.03, 0);
    const cR = bilerp(F_TL, F_TR, F_BR, F_BL, 0.97, 0);
    drawSeg(cL[0], cL[1], F_BL[0] + 1.5, F_BL[1], 1, 2.5);
    drawSeg(cR[0], cR[1], F_BR[0] - 1.5, F_BR[1], 1, 2.5);
    drawSeg(74, 69, 74, 113, 2, 1.5); // crisp reflected bevel edge along nose corner!

    // Headlight bezels (lamps themselves glow in animation pass)
    drawDisc(32, 93, 5.2, 4.5, 1);
    drawDisc(66, 104, 5.2, 4.5, 1);
    drawDisc(32, 93, 3.3, 2.8, 2);
    drawDisc(66, 104, 3.3, 2.8, 2);

    // Side-view cab mirror
    drawSeg(24, 64, 18, 66, 1, 1.8);
    quad([16, 62], [20, 62], [20, 72], [16, 72], (x, y) => (x === 17 ? 2 : 1), 1.2);

    // Rounded roof shell + subtle curved ribs
    quad(R_BL, R_BR, F_TR, F_TL, (x, y) => {
      const u = clamp((x - 24) / 108, 0, 1);
      const t = clamp((y - 24) / 40, 0, 1);
      return inkTone(clamp(0.95 - u * 0.25 + (1 - t) * 0.08, 0.3, 0.99), x, y);
    }, 2.4);
    quad([R_BL[0], R_BL[1]], [R_BR[0], R_BR[1]], S_TR, F_TR, (x, y) => {
      return inkTone(0.76 - clamp((x - 76) / 60, 0, 1) * 0.22, x, y);
    }, 2.2);
    // Front rounded brow forehead
    fillPoly([[24, 52], [30, 44], [79, 58], [76, 68]], (x, y) => {
      if (y < 52 && x < 54) return 2;
      return inkTone(0.86, x, y);
    }, 2);
    drawSeg(31, 46, 77, 60, 2, 1.5);

    // Rooftop AC pods (crisp isometric boxes with louver vents)
    const ac1 = [[74, 32], [100, 24], [116, 30], [90, 39]];
    fillPoly(ac1, (x, y) => inkTone(0.92, x, y), 2);
    quad([74, 32], [90, 39], [90, 46], [74, 39], (x, y) => (y % 2 === 0 ? 1 : 2), 1.6);
    quad([90, 39], [116, 30], [116, 37], [90, 46], (x, y) => inkTone(0.38, x, y), 1.6);
    // Intake grille circles on top of AC
    drawDisc(88, 33, 4.5, 2.2, (x, y) => ((x + y) & 1) ? 1 : 2);
    drawDisc(100, 29.5, 4.5, 2.2, (x, y) => ((x + y) & 1) ? 1 : 2);
    // Front brow cab radio box
    quad([41, 41], [59, 46], [56, 51], [38, 46], 2, 1.6);
    quad([59, 46], [62, 43], [44, 38], [41, 41], 2, 1.5);
  }

  // Bake static track and train layers separately so train gently rocks on rails
  const trackLayer = new Uint8Array(N * N);
  const trainLayer = new Uint8Array(N * N);
  cur = trackLayer;
  buildTrack();
  cur = trainLayer;
  buildTrain();
  cur = work;

  function drawPantograph(dy, sway) {
    // Mounting base plate on front roof section
    quad([50, 34 + dy], [70, 40 + dy], [65, 45 + dy], [45, 39 + dy], (x, y) => inkTone(0.55, x, y), 1.6);
    // Insulator ceramic cones
    for (const [ix, iy] of [[49, 38], [64, 42]]) {
      drawDisc(ix, iy + dy, 2.3, 2.8, 1);
      drawDisc(ix - 0.5, iy - 0.6 + dy, 1.1, 1.2, 2);
    }
    const baseL = [49, 37 + dy], baseR = [63, 41 + dy];
    const kneeL = [43 + sway * 0.6, 26 + dy], kneeR = [73 + sway * 0.6, 30 + dy];
    const topL = [46 + sway, 16 + dy], topR = [66 + sway, 21 + dy];
    // Lower diamond arms (ink-framed white strut lines)
    for (const [a, b] of [[baseL, kneeL], [baseR, kneeR], [kneeL, topL], [kneeR, topR]]) {
      drawSeg(a[0], a[1], b[0], b[1], 1, 3.4);
      drawSeg(a[0], a[1], b[0], b[1], 2, 1.1);
    }
    // Cross diagonal spring strut
    drawSeg(baseR[0], baseR[1], kneeL[0], kneeL[1], 1, 2.0);
    // Top collector bow shoe
    drawSeg(topL[0] - 8, topL[1] - 2, topR[0] + 7, topR[1] - 2, 1, 4.2);
    drawSeg(topL[0] - 6, topL[1] - 3, topR[0] + 5, topR[1] - 3, 2, 1.3);
    // Overhead contact wire glint ticks (implied wire only)
    drawSeg(topL[0] - 12, topL[1] - 4, topR[0] + 11, topR[1] - 4, 1, 1.2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    dot(cx - ri - 2, cy, 1); dot(cx + ri + 2, cy, 1);
    dot(cx, cy - ri - 2, 1); dot(cx, cy + ri + 2, 1);
    for (let i = -ri; i <= ri; i++) {
      dot(cx + i, cy, 2);
      dot(cx, cy + i, 2);
    }
    if (ri >= 4) {
      dot(cx - 1, cy - 1, 2); dot(cx + 1, cy - 1, 2);
      dot(cx - 1, cy + 1, 2); dot(cx + 1, cy + 1, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    const bob = Math.sin(ph * 2) > 0.55 ? -1 : 0;
    const sway = Math.sin(ph) * 2.4;

    work.set(trackLayer);
    // Composite train shifted vertically by gentle rail bounce
    for (let y = 3; y < N - 3; y++) {
      const sy = y - bob;
      if (sy < 3 || sy >= N - 3) continue;
      const rowOff = y * N, sOff = sy * N;
      for (let x = 3; x < N - 3; x++) {
        const v = trainLayer[sOff + x];
        if (v) work[rowOff + x] = v;
      }
    }

    drawPantograph(bob, sway);

    // Headlight starburst twinkles
    const p1 = Math.max(0, 1 - Math.abs(((f - 8 + 54) % 36) - 18) / 5);
    const p2 = Math.max(0, 1 - Math.abs(((f - 12 + 54) % 36) - 18) / 5);
    if (p1 > 0.15) star(32, 93 + bob, 3 + 6 * p1);
    if (p2 > 0.15) star(66, 104 + bob, 3 + 6 * p2);

    // Small spark flick at pantograph contact shoe
    if (f >= 4 && f <= 9) {
      star(56 + sway, 15 + bob, f <= 6 ? (f - 3) * 1.8 : (10 - f) * 1.5);
    }

    // Subtle speed sheen along lower ballast rails
    const rush = (f * 4) % 36;
    for (let k = 0; k < 2; k++) {
      const u = ((rush + k * 18) % 36) / 36;
      const rx = 86 + u * 44;
      const ry = 123 - u * 23;
      drawSeg(rx, ry, rx + 7, ry - 3.6, 1, 1.4);
      drawSeg(rx + 1, ry - 1, rx + 6, ry - 3.5, 2, 1);
    }

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_commuter_train_mono;
},
function(){
const veh_mountain_bike_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint8Array(N * N); // 0=clear, 1=black, 2=white
  const staticBuf = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  let cur = frameBuf;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function capsule(x0, y0, x1, y1, r, toneFn, edge = 0) {
    const xa = Math.max(3, Math.floor(Math.min(x0, x1) - r - edge - 1));
    const xb = Math.min(N - 4, Math.ceil(Math.max(x0, x1) + r + edge + 1));
    const ya = Math.max(3, Math.floor(Math.min(y0, y1) - r - edge - 1));
    const yb = Math.min(N - 4, Math.ceil(Math.max(y0, y1) + r + edge + 1));
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    const ro = r + edge;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        const d = Math.hypot(ex, ey);
        if (d <= ro) {
          if (d > r) cur[y * N + x] = 1;
          else {
            const nx = -ay / Math.sqrt(L2), ny = ax / Math.sqrt(L2);
            const lit = clamp((ex * nx + ey * ny) / (r || 1) * 0.5 + 0.5, 0, 1);
            cur[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, lit, d / (r || 1)) : toneFn;
          }
        }
      }
    }
  }
  function disc(cx, cy, r, c) {
    const xa = Math.max(3, Math.floor(cx - r - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + r + 1));
    const ya = Math.max(3, Math.floor(cy - r - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + r + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) cur[y * N + x] = typeof c === "function" ? c(x, y, d) : c;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    const r = (w - 1) * 0.5;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) dot(x, y, c);
      else disc(x, y, r, c);
    }
  }
  function poly(pts, toneFn, edge = 0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(3, Math.floor(x0) - 1); y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1); y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const i = y * N + x;
        list.push(i, typeof toneFn === "function" ? toneFn(x, y) : toneFn);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy <= edge * edge + 0.25) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) cur[ny * N + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      cur[list[k]] = list[k + 1];
      mask[list[k]] = 0;
    }
  }

  // Geometry coordinates (native 156x156, bold centered silhouette)
  const RW = [38, 95], FW = [118, 95];
  const BB = [71, 95];
  const SEAT_TOP = [60, 56], HEAD_TOP = [101, 47], HEAD_BOT = [106, 61];
  const STEM = [100, 39];

  // Painted red-frame halftone shader: bright specular top ridge, crisp cross/bayer mid-tone
  function frameShade(x, y, lit) {
    const shade = 0.22 + lit * 0.72;
    if (shade > 0.78) return 2;
    if (shade < 0.28) return 1;
    return shade > bayer(x, y) ? 2 : 1;
  }

  function drawWheel(cx, cy, ang) {
    const outerR = 25, tyreIn = 18.8, rimIn = 15.8;
    // Rotating chunky knobby tread lugs hugging tyre perimeter (rugged MTB rubber, not spikes!)
    const lugs = 22;
    for (let i = 0; i < lugs; i++) {
      const a = ang + i * Math.PI * 2 / lugs;
      const lx = cx + Math.cos(a) * (outerR + 0.9);
      const ly = cy + Math.sin(a) * (outerR + 0.9);
      disc(lx, ly, 2.35, 1);
      if (i % 2 === 0 && Math.sin(a) < -0.25 && Math.cos(a) < 0.35) {
        dot(cx + Math.cos(a) * (outerR - 0.5), cy + Math.sin(a) * (outerR - 0.5), 2);
      }
    }
    // Wire spokes (crossing tangential pairs for authentic MTB look!)
    const spokes = 12;
    for (let i = 0; i < spokes; i++) {
      const a = ang + i * Math.PI * 2 / spokes;
      const a2 = a + (i % 2 ? 0.34 : -0.34);
      line(cx + Math.cos(a) * 5.2, cy + Math.sin(a) * 5.2, cx + Math.cos(a2) * rimIn, cy + Math.sin(a2) * rimIn, 1, 1.3);
    }
    // Tyre ring (rich dark rubber with curved white sidewall sheen on sunlit arc)
    const xa = Math.max(3, Math.floor(cx - outerR - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + outerR + 1));
    const ya = Math.max(3, Math.floor(cy - outerR - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + outerR + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d <= outerR && d >= tyreIn) {
          const a = Math.atan2(dy, dx);
          // Crisp brushed tread shine on upper-left quadrant
          const rimArc = d > 20.5 && d < 22.8 && (dx < 0 && dy < 4);
          if (rimArc && Math.sin((a - ang) * 10) > 0) cur[y * N + x] = 2;
          else if (d > outerR - 2 || d < tyreIn + 1.5) cur[y * N + x] = 1;
          else cur[y * N + x] = bayer(x, y) < 0.16 ? 2 : 1;
        } else if (d < tyreIn && d >= rimIn) {
          // Metallic wheel rim with high contrast
          cur[y * N + x] = (d > tyreIn - 1.2 || d < rimIn + 1.1) ? 1 : (dx - dy < 10 ? 2 : (bayer(x, y) < 0.55 ? 2 : 1));
        }
      }
    }
    // Disc rotor & hub
    disc(cx, cy, 8.2, (x, y, d) => {
      if (d > 6.8 && d < 8.1) return 1;
      if (d >= 5.2 && d <= 6.8) return ((x + y) & 1) ? 2 : 1;
      return 0;
    });
    disc(cx, cy, 5.0, 1);
    disc(cx - 0.8, cy - 0.8, 2.2, 2);
  }

  function buildFrameLayer() {
    // Soft airy woodcut contact shadow ovals beneath each tyre (no solid rail bar!)
    for (const wx of [RW[0], FW[0]]) {
      for (let y = 123; y <= 127; y++) {
        for (let x = wx - 16; x <= wx + 16; x++) {
          const u = (x - wx) / 16, v = (y - 125) / 2.2;
          if (u * u + v * v <= 1 && ((x + y) & 1) === 0) cur[y * N + x] = 1;
        }
      }
    }
    // Rear cassette gear teeth & derailleur arm
    disc(RW[0], RW[1], 7.5, (x, y, d) => d > 6.1 ? 1 : (bayer(x, y) < 0.5 ? 2 : 1));
    capsule(RW[0], RW[1] + 5, RW[0] + 5, RW[1] + 15, 2.0, 1, 0.8);
    disc(RW[0] + 5, RW[1] + 15, 2.8, 1);
    disc(RW[0] + 5, RW[1] + 15, 1.1, 2);

    // Rear stays (chainstay + seatstay)
    capsule(RW[0], RW[1], BB[0], BB[1], 2.2, frameShade, 1.6);
    capsule(RW[0], RW[1], SEAT_TOP[0] + 2, SEAT_TOP[1] + 6, 2.1, frameShade, 1.6);
    // Main sturdy diamond frame tubes
    capsule(BB[0], BB[1], HEAD_BOT[0] - 2, HEAD_BOT[1] - 2, 3.6, frameShade, 2.0); // down tube
    capsule(SEAT_TOP[0] + 2, SEAT_TOP[1] + 6, HEAD_TOP[0] - 1, HEAD_TOP[1] + 3, 3.0, frameShade, 1.9); // top tube
    capsule(BB[0], BB[1], SEAT_TOP[0], SEAT_TOP[1], 3.1, frameShade, 1.9); // seat tube
    // Head tube
    capsule(HEAD_TOP[0], HEAD_TOP[1], HEAD_BOT[0], HEAD_BOT[1], 3.5, frameShade, 2.0);
    // Crisp specular white ridge along down tube & top tube
    line(BB[0] + 1, BB[1] - 3, HEAD_BOT[0] - 4, HEAD_BOT[1] - 5, 2, 1.5);
    line(SEAT_TOP[0] + 4, SEAT_TOP[1] + 4, HEAD_TOP[0] - 2, HEAD_TOP[1] + 1, 2, 1.4);

    // Front suspension fork (upper gold/white stanchion + bold dark lower slider)
    capsule(HEAD_BOT[0], HEAD_BOT[1], 111.5, 76, 2.5, (x, y, lit) => (lit > 0.35 ? 2 : 1), 1.6);
    capsule(111.5, 76, FW[0], FW[1], 3.2, (x, y, lit) => (lit > 0.7 ? 2 : 1), 1.8);
    // Front fender / fork arch brace
    line(106, 67, 117, 67, 1, 3.5);
    line(107, 66.5, 116, 66.5, 2, 1.1);

    // Seatpost & sporty contoured MTB saddle
    capsule(SEAT_TOP[0], SEAT_TOP[1], 56, 44, 2.2, (x, y, lit) => (lit > 0.45 ? 2 : 1), 1.4);
    const saddle = [[40, 41], [68, 41], [70, 44], [61, 47], [46, 46], [39, 44]];
    poly(saddle, (x, y) => (y <= 42 ? 2 : (bayer(x, y) < 0.22 ? 2 : 1)), 2);

    // Stem & riser handlebars with knurled grip & brake lever
    capsule(HEAD_TOP[0], HEAD_TOP[1], STEM[0], STEM[1], 2.5, 2, 1.6);
    capsule(STEM[0], STEM[1], 108, 37, 2.8, 2, 1.6);
    capsule(94, 38, 108, 37, 2.6, 1, 1.0);
    // Knurled handlebar end grip
    capsule(89, 39, 98, 38, 3.2, (x, y) => ((x % 3 === 0) ? 2 : 1), 1.2);
    // Small curved brake cable looping cleanly down
    line(102, 41, 108, 52, 1, 1.3);
    line(108, 52, 104, 62, 1, 1.3);

    // Small chainstay frame decal stripes
    line(76, 86, 88, 76, 1, 1.6);
    line(82, 81, 91, 74, 2, 1.1);
  }

  cur = staticBuf;
  buildFrameLayer();
  cur = frameBuf;

  function drawChain(phase) {
    // Upper and lower chain runs with animated link highlights
    const topPts = [[RW[0], RW[1] - 6.5], [BB[0], BB[1] - 9.5]];
    const botPts = [[RW[0], RW[1] + 7.5], [BB[0], BB[1] + 9.5]];
    for (const [p0, p1] of [topPts, botPts]) {
      line(p0[0], p0[1], p1[0], p1[1], 1, 2.4);
      const count = 8;
      for (let i = 0; i < count; i++) {
        const t = ((i / count) + phase) % 1;
        dot(p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, 2);
      }
    }
  }

  function drawCrank(ang, front) {
    const cx = BB[0], cy = BB[1];
    const px = cx + Math.cos(ang) * 14;
    const py = cy + Math.sin(ang) * 14;
    capsule(cx, cy, px, py, front ? 2.4 : 2.0, front ? (x, y, lit) => (lit > 0.45 ? 2 : 1) : 1, 1.4);
    // Horizontal flat platform pedal
    capsule(px - 5, py, px + 5, py, 2.0, 1, 1.0);
    line(px - 3.5, py - 0.8, px + 3.5, py - 0.8, 2, 1);
  }

  function drawChainring(ang) {
    const cx = BB[0], cy = BB[1];
    // Outer toothed chainring
    for (let i = 0; i < 16; i++) {
      const a = ang + i * Math.PI * 2 / 16;
      disc(cx + Math.cos(a) * 9.5, cy + Math.sin(a) * 9.5, 1.6, 1);
    }
    disc(cx, cy, 9.2, (x, y, d) => {
      if (d > 7.6) return 1;
      if (d < 3.4) return 1;
      // 4 machined spider cutouts
      const a = Math.atan2(y - cy, x - cx) - ang;
      if (Math.sin(a * 4) > 0.25 && d > 4.2 && d < 7.0) return 0;
      return d > 4.0 && d < 6.8 ? 2 : 1;
    });
    disc(cx - 0.6, cy - 0.6, 1.3, 2);
  }

  function puff(cx, cy, r) {
    if (r < 1.5) return;
    disc(cx, cy, r + 1.4, 1);
    disc(cx, cy, r, 2);
    if (r > 3) dot(cx + r * 0.35, cy + r * 0.4, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = f * Math.PI * 2 / 48;
    const bob = Math.sin(ang * 2) > 0.7 ? -1 : 0;

    frameBuf.fill(0);
    // Rear crank behind frame
    drawCrank(ang + Math.PI, false);
    // Wheels spin smoothly forward (clockwise in screen space)
    drawWheel(RW[0], RW[1], ang);
    drawWheel(FW[0], FW[1], ang);
    drawChain((f % 12) / 12);

    // Composite static frame slightly bouncing over wheel hubs
    for (let y = 3; y < N - 3; y++) {
      const sy = y - bob;
      if (sy < 3 || sy >= N - 3) continue;
      const ro = y * N, so = sy * N;
      for (let x = 3; x < N - 3; x++) {
        const v = staticBuf[so + x];
        if (v) frameBuf[ro + x] = v;
      }
    }

    // Re-center crisp front hubs after frame bounce
    disc(RW[0], RW[1], 3.8, 1);
    disc(RW[0] - 0.6, RW[1] - 0.6, 1.4, 2);
    disc(FW[0], FW[1], 3.8, 1);
    disc(FW[0] - 0.6, FW[1] - 0.6, 1.4, 2);

    // Front rotating chainring & crankset
    drawChainring(ang * 2);
    drawCrank(ang, true);

    // Trailing dust puffs behind rear knobby tyre
    for (let i = 0; i < 2; i++) {
      const p = (f + i * 24) % 48;
      if (p < 22) {
        const u = p / 22;
        const dx = 18 - u * 10;
        const dy = 118 - u * 10;
        const r = (1 - u) * 3.8 + 1.0;
        puff(dx, dy, r);
      }
    }

    // Subtle crisp forward speed streaks
    const s1 = (f * 3) % 48;
    if (s1 < 20) {
      const sx = 128 - s1 * 0.5;
      line(sx, 50, sx + 9, 50, 1, 1.2);
      line(sx + 2, 54, sx + 12, 54, 1, 1.2);
    }

    for (let i = 0; i < N * N; i++) {
      const v = frameBuf[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_mountain_bike_mono;
},
function(){
const veh_fishing_boat_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const boat = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, w = 1, flip = false) {
    const p = flip ? x - y : x + y;
    return (((p % gap) + gap) % gap) < w;
  }

  let cur = main;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          cur[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    const r = (w - 1) * 0.5;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) dot(x, y, c);
      else disc(x, y, r, r, c);
    }
  }
  function poly(pts, toneFn, edge = 0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(3, Math.floor(x0) - 1); y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1); y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const i = y * N + x;
        list.push(i, typeof toneFn === "function" ? toneFn(x, y) : toneFn);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy <= edge * edge + 0.25) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) cur[ny * N + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      cur[list[k]] = list[k + 1];
      mask[list[k]] = 0;
    }
  }

  // Bake static fishing boat body into `boat` buffer (facing right)
  function buildBoat() {
    // Tall mast & rigging lines behind cabin
    line(66, 62, 66, 19, 1, 3.6);
    line(65.3, 60, 65.3, 21, 2, 1.1);
    line(66, 23, 23, 78, 1, 1.3);
    line(66, 27, 132, 74, 1, 1.2);
    // Cross-arm radar bar
    line(56, 36, 76, 36, 1, 3.0);
    line(57, 35.5, 75, 35.5, 2, 1.0);
    // Small striped exhaust funnel behind bridge
    poly([[46, 51], [57, 51], [59, 69], [44, 69]], (x, y) => {
      if (y > 55 && y < 60) return hatch(x, y, 3, 2) ? 1 : 2;
      return x > 53 ? inkTone(0.32, x, y) : 2;
    }, 2.2);
    // Cabin box (crisp white wheelhouse with angled marine panes)
    poly([[55, 53], [88, 53], [96, 82], [46, 82]], (x, y) => {
      if (x < 61) return inkTone(0.68, x, y);
      if (y > 75) return inkTone(0.76, x, y);
      if (y % 9 === 0 && x > 62) return 1;
      return 2;
    }, 2.4);
    // Wheelhouse sloped side shaded face
    poly([[46, 82], [55, 53], [65, 53], [65, 82]], (x, y) => inkTone(0.62 - (y - 53) * 0.008, x, y), 1.8);
    // Roof overhang visor (blue-toned cap)
    poly([[51, 50], [92, 50], [94, 55], [49, 55]], (x, y) => (y <= 51.5 ? 2 : (hatch(x, y, 3, 1) ? 2 : 1)), 2.0);
    // Side/front cabin marine glass panes with bold diagonal white glare
    poly([[68, 59], [80, 59], [81, 70], [68, 70]], (x, y) => {
      const s = (x - 68) + (y - 59) * 0.9;
      return (s > 3 && s < 5.5) || (s > 9 && s < 10.6) ? 2 : 1;
    }, 1.4);
    poly([[83, 59], [90, 59], [93, 70], [83, 70]], (x, y) => {
      const s = (x - 83) + (y - 59) * 0.9;
      return (s > 2 && s < 4.5) ? 2 : 1;
    }, 1.4);
    // Side life-preserver ring hanging on cabin wall
    disc(57, 71, 6.2, 1);
    disc(57, 71, 4.7, (x, y) => {
      const a = Math.atan2(y - 71, x - 57);
      return Math.sin(a * 4) > 0.3 ? 1 : 2;
    });
    disc(57, 71, 2.3, 1);
    disc(57, 71, 1.3, 2);

    // Classic fishing trawler wooden/fiberglass hull (flared bow at right!)
    const upperHull = [
      [19, 77], [137, 72], [128, 96], [23, 98]
    ];
    poly(upperHull, (x, y) => {
      const u = clamp((x - 19) / 118, 0, 1);
      const topY = 77 - u * 5;
      const v = clamp((y - topY) / 22, 0, 1);
      // Clean white planking with delicate woodcut seams
      if (v > 0.85) return inkTone(0.65, x, y);
      if (Math.abs((y - topY) - 7) < 0.7 || Math.abs((y - topY) - 14) < 0.7) return inkTone(0.35, x, y);
      return 2;
    }, 2.6);
    // Bow flare highlight curve
    line(125, 76, 118, 94, 1, 1.2);
    // Dark painted lower hull band (evokes deep ocean blue accent!)
    poly([[23, 93], [130, 90], [125, 113], [27, 113]], (x, y) => {
      const d = (y - 90) / 23;
      if (y < 94.5) return 2; // crisp white waterline pinstripe
      return inkTone(clamp(0.42 - d * 0.22 + (x > 105 ? 0.14 : 0), 0.12, 0.65), x, y);
    }, 2.4);
    // Mid-hull bold stripe
    poly([[22, 89], [131, 86], [130, 91], [23, 94]], (x, y) => hatch(x, y, 2, 1) ? 1 : 2, 1.0);
    // Hull portholes
    for (const [px, py] of [[42, 83], [60, 82.5], [78, 82]]) {
      disc(px, py, 3.8, 1);
      disc(px, py, 2.2, (x, y) => (x < px && y < py ? 2 : 1));
    }
    // Hanging black rubber tire fender
    disc(104, 91, 5.2, 1);
    disc(104, 91, 2.4, 2);
    line(104, 74, 104, 86, 1, 1.6);
    // Stern cargo bumper & bow railing stanchions
    line(22, 76, 22, 68, 1, 2.0);
    line(31, 76, 31, 68, 1, 1.8);
    line(21, 69, 44, 69, 1, 1.8);
    line(126, 72, 134, 64, 1, 2.0);
    line(104, 73, 133, 66, 1, 1.6);
    line(113, 73, 113, 69, 1, 1.4);
    line(122, 72, 122, 68, 1, 1.4);
  }

  cur = boat;
  buildBoat();
  cur = main;

  function drawFlag(f) {
    const ph = f * Math.PI * 2 / 48;
    // Fluttering pennant waving left in breeze from mast top
    const topPts = [], botPts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const x = 66 - u * 30;
      const wave = Math.sin(u * 4.2 - ph * 2) * (u * 5.2);
      const half = (1 - u * 0.65) * 6.5;
      topPts.push([x, 25 - half + wave]);
      botPts.push([x, 25 + half + wave]);
    }
    poly(topPts.concat(botPts.reverse()), (x, y) => {
      const u = clamp((66 - x) / 30, 0, 1);
      // Striped pennant texture mimicking red/orange catch flag
      if (u > 0.3 && u < 0.52) return 2;
      return bayer(x, y) < 0.3 ? 2 : 1;
    }, 2.0);
  }

  function drawWaves(ph, yBase, layerShift, darkLevel) {
    for (let x = 8; x <= 148; x++) {
      const waveY = yBase
        + Math.sin(x * 0.085 + ph + layerShift) * 6.2
        + Math.sin(x * 0.17 - ph * 1.0 + layerShift * 1.7) * 2.4;
      const top = Math.round(waveY);
      const maxD = 136;
      const endX = 148;
      // Smooth curved oval-ish wave base contour
      const edgeFade = Math.abs(x - 78) / 70;
      const bot = Math.round(maxD - edgeFade * edgeFade * 16);
      if (top >= bot) continue;
      for (let y = top; y <= bot; y++) {
        if (x < 10 || x > endX - 2 || y > 138) continue;
        const dy = y - top;
        if (y === top || y === top + 1 || y === bot || y === bot - 1 || x <= 12 || x >= endX - 4) {
          cur[y * N + x] = 1;
        } else if (dy <= 5 + (Math.sin(x * 0.18 + ph) > 0.2 ? 2 : 0)) {
          // Crisp frothy white curling crest ribbon!
          cur[y * N + x] = 2;
        } else if (dy <= 9 && (x + y) % 5 === 0) {
          cur[y * N + x] = 1;
        } else {
          // Rich curling engraved ocean texture
          const flow = Math.sin(x * 0.11 + dy * 0.18 + ph);
          const d = clamp((dy - 5) / 28, 0, 1);
          if (dy % 6 === 0 && flow > 0.25) cur[y * N + x] = 2;
          else cur[y * N + x] = inkTone(clamp(darkLevel - d * 0.34 + flow * 0.12, 0.08, 0.72), x, y);
        }
      }
    }
  }

  function puff(cx, cy, r) {
    if (r < 1.2) return;
    disc(cx, cy, r + 1.4, 1);
    disc(cx, cy, r, (x, y, u, v) => (v > 0.38 && bayer(x, y) < 0.5 ? 1 : 2));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    main.fill(0);

    // Back wave trough behind boat
    drawWaves(ph, 102, 1.3, 0.32);

    // Gentle ocean bob + pitch rotation around boat center (76, 86)
    const bobY = Math.sin(ph) * 4.2;
    const tilt = Math.sin(ph - 0.6) * 0.055;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const ox = 76, oy = 86;

    // Nearest-neighbor integer inverse rotation (100% crisp 1-bit!)
    for (let y = 8; y < 126; y++) {
      for (let x = 8; x < 148; x++) {
        const dx = x - ox, dy = y - (oy + bobY);
        const sx = Math.round(ox + dx * ct + dy * st);
        const sy = Math.round(oy - dx * st + dy * ct);
        if (sx >= 3 && sx < N - 3 && sy >= 3 && sy < N - 3) {
          const v = boat[sy * N + sx];
          if (v) main[y * N + x] = v;
        }
      }
    }

    // Animated waving pennant attached to tilted mast top
    // Transform mast offset (-10, -61)
    const flY = Math.round(bobY);
    const tmp = new Uint8Array(N * N);
    cur = tmp;
    drawFlag(f);
    cur = main;
    for (let y = 6; y < 56; y++) {
      for (let x = 18; x < 80; x++) {
        const v = tmp[y * N + x];
        if (v) {
          const dx = x - ox, dy = y - oy;
          const tx = Math.round(ox + dx * ct - dy * st);
          const ty = Math.round(oy + flY + dx * st + dy * ct);
          if (tx >= 3 && tx < N - 3 && ty >= 3 && ty < N - 3) main[ty * N + tx] = v;
        }
      }
    }

    // Cute smoke puffs drifting up from exhaust funnel
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 16) % 48;
      const u = p / 48;
      const sx = 50 - u * 18 + Math.sin(u * 6 + ph) * 2;
      const sy = 48 + bobY - u * 26;
      const sr = u < 0.7 ? 2.0 + u * 3.8 : (1 - u) / 0.3 * 4.6;
      puff(sx, sy, sr);
    }

    // Foreground curling white-crested waves overlapping lower hull!
    drawWaves(-ph, 111, 0.2, 0.50);

    // Lively bow splash droplets sparkling right of prow
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 15) % 48;
      if (p < 20) {
        const u = p / 20;
        const dx = 132 + u * 10 - k * 3;
        const dy = 104 - Math.sin(u * Math.PI) * (9 + k * 3);
        disc(dx, dy, 2.2, 1);
        disc(dx, dy, 1.1, 2);
      }
    }

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_fishing_boat_mono;
},
function(){
const veh_sail_yacht_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, w = 1, flip = false) {
    const p = flip ? x - y : x + y;
    return (((p % gap) + gap) % gap) < w;
  }
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) main[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) main[y * N + x] = typeof toneFn === "function" ? toneFn(x, y) : toneFn;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    const r = (w - 1) * 0.5;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) dot(x, y, c);
      else disc(x, y, r, r, c);
    }
  }
  function poly(pts, toneFn, edge = 0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(3, Math.floor(x0) - 1); y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1); y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const i = y * N + x;
        list.push(i, typeof toneFn === "function" ? toneFn(x, y) : toneFn);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy <= edge * edge + 0.25) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) main[ny * N + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      main[list[k]] = list[k + 1];
      mask[list[k]] = 0;
    }
  }

  function star(cx, cy, r) {
    if (r < 1.5) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  function drawWaves(ph, yBase, offset, darkBase) {
    for (let x = 10; x <= 146; x++) {
      const wY = yBase + Math.sin(x * 0.08 + ph + offset) * 5.2 + Math.cos(x * 0.17 - ph + offset) * 2.0;
      const top = Math.round(wY);
      const ef = Math.abs(x - 78) / 68;
      const bot = Math.round(138 - ef * ef * 16);
      if (top >= bot) continue;
      for (let y = top; y <= bot; y++) {
        const dy = y - top;
        if (y <= top + 1 || y >= bot - 1 || x <= 11 || x >= 145) main[y * N + x] = 1;
        else if (dy <= 5 + (Math.sin(x * 0.2 + ph) > 0.35 ? 2 : 0)) main[y * N + x] = 2;
        else if (dy === 6 && (x % 4 === 0)) main[y * N + x] = 1;
        else {
          const d = clamp((dy - 5) / 26, 0, 1);
          const flow = Math.sin(x * 0.1 + dy * 0.2 + ph);
          if (dy % 5 === 0 && flow > 0.35) main[y * N + x] = 2;
          else main[y * N + x] = inkTone(clamp(darkBase - d * 0.3 + flow * 0.12, 0.08, 0.72), x, y);
        }
      }
    }
  }

  function drawYacht(bobY, puffAmt, ph) {
    const oy = bobY;
    // Tall slender mast + horizontal boom
    line(76, 102 + oy, 76, 22 + oy, 1, 3.6);
    line(75.3, 98 + oy, 75.3, 24 + oy, 2, 1.0);
    // Rigging forestay and backstay wires
    line(76, 26 + oy, 134, 94 + oy, 1, 1.2);
    line(76, 26 + oy, 22, 95 + oy, 1, 1.2);

    // Fluttering masthead pennant waving left
    const pTop = [], pBot = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const x = 75 - u * 26;
      const wy = Math.sin(u * 4.5 - ph * 2) * u * 4.4;
      const hh = (1 - u * 0.75) * 4.4;
      pTop.push([x, 24 + oy - hh + wy]);
      pBot.push([x, 24 + oy + hh + wy]);
    }
    poly(pTop.concat(pBot.reverse()), (x, y) => (hatch(x, y, 3, 2) ? 1 : 2), 1.6);

    // Rear billowing foresail / jib (on left side of mast, matching silhouette!)
    const jibPts = [];
    for (let i = 0; i <= 16; i++) {
      const v = i / 16;
      const lx = 73 - v * 47 - Math.sin(v * Math.PI) * (5 + puffAmt * 2.2);
      const ly = 32 + oy + v * 58;
      jibPts.push([lx, ly]);
    }
    for (let i = 16; i >= 0; i--) {
      const v = i / 16;
      const rx = 73 - Math.sin(v * Math.PI) * (2 + puffAmt * 0.8);
      const ry = 32 + oy + v * 58;
      jibPts.push([rx, ry]);
    }
    poly(jibPts, (x, y) => {
      const v = clamp((y - (32 + oy)) / 58, 0, 1);
      // Graceful accent stripe near upper third
      if (v > 0.50 && v < 0.58) return hatch(x, y, 3, 2) ? 1 : 2;
      // Airy crisp shade only tucked near mast crease and lower foot
      if (x > 64 && v > 0.25) return inkTone(0.76, x, y);
      if (v > 0.84) return inkTone(0.72, x, y);
      return 2;
    }, 2.2);
    // Horizontal sail seam batten ticks
    for (const v of [0.33, 0.67]) {
      const y = 32 + oy + v * 58;
      line(72 - v * 46, y, 72, y + 1, 1, 1.0);
    }

    // Hero large triangular mainsail billowing dynamically right!
    const mainPts = [];
    // Leech (curved trailing edge)
    for (let i = 0; i <= 18; i++) {
      const v = i / 18;
      const rx = 78 + v * 48 + Math.sin(v * Math.PI) * (9 + puffAmt * 3.5);
      const ry = 26 + oy + v * 67;
      mainPts.push([rx, ry]);
    }
    // Boom foot bottom curve
    for (let i = 1; i <= 8; i++) {
      const u = i / 8;
      const bx = 126 - u * 48;
      const by = 93 + oy - Math.sin(u * Math.PI) * 3.2;
      mainPts.push([bx, by]);
    }
    poly(mainPts, (x, y) => {
      const v = clamp((y - (26 + oy)) / 67, 0, 1);
      const edgeX = 78 + v * 48 + Math.sin(v * Math.PI) * (9 + puffAmt * 3.5);
      const u = clamp((x - 78) / Math.max(8, edgeX - 78), 0, 1);
      // Horizontal racing mid-tone stripe band
      if (v > 0.56 && v < 0.64) return inkTone(0.32, x, y);
      // Subtle 3D cloth belly shading near mast & curved trailing crease
      if (u < 0.16 && v > 0.15) return inkTone(0.75 + u * 1.4, x, y);
      if (u > 0.85 && v > 0.35) return inkTone(0.84, x, y);
      // Crisp bright white sun-filled canvas belly!
      return 2;
    }, 2.4);
    // Mainsail horizontal batten panel lines
    for (const v of [0.24, 0.44, 0.77]) {
      const y = 26 + oy + v * 67;
      const ex = 78 + v * 48 + Math.sin(v * Math.PI) * (8 + puffAmt * 3);
      line(79, y, ex - 2, y + 1.5, 1, 1.0);
    }
    // Horizontal aluminum boom spar
    line(74, 94 + oy, 128, 93 + oy, 1, 3.6);
    line(75, 93.4 + oy, 126, 92.4 + oy, 2, 1.0);

    // Streamlined cabin deckhouse
    poly([[47, 94 + oy], [98, 94 + oy], [107, 102 + oy], [39, 102 + oy]], 2, 2.2);
    // Cabin dark tinted wraparound glass windows
    poly([[55, 96.5 + oy], [71, 96.5 + oy], [70, 100.5 + oy], [50, 100.5 + oy]], (x, y) => (x > 61 && x < 64 ? 2 : 1), 1.0);
    poly([[74, 96.5 + oy], [95, 96.5 + oy], [100, 100.5 + oy], [74, 100.5 + oy]], (x, y) => (x > 82 && x < 85 ? 2 : 1), 1.0);

    // Sleek pointed yacht hull (crisp white upper topside + bold dark-blue waterline band!)
    poly([[18, 98 + oy], [139, 95 + oy], [126, 114 + oy], [26, 114 + oy]], (x, y) => {
      const u = clamp((x - 18) / 121, 0, 1);
      const topY = 98 + oy - u * 3;
      const dy = y - topY;
      // Sleek pinstripe accent
      if (dy > 6.5 && dy < 9.5) return inkTone(0.28, x, y);
      // Lower curved hull shadow
      if (dy > 11.5) return inkTone(0.50 - (dy - 11.5) * 0.05, x, y);
      return 2;
    }, 2.6);
    // Crisp bow glint crease
    line(119, 98 + oy, 113, 111 + oy, 1, 1.2);
    // Small oval cabin portholes
    for (const px of [44, 59, 74, 89]) {
      disc(px, 105 + oy, 2.6, 1.9, 1);
      disc(px - 0.5, 104.5 + oy, 1.0, 0.8, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    main.fill(0);

    // Back ocean wave trough
    drawWaves(ph, 109, 1.1, 0.34);

    // Yacht gently rises & sails breathe outward with the wind
    const bobY = Math.sin(ph) * 3.8;
    const puff = Math.sin(ph * 2 - 0.5) * 0.5 + 0.5;
    drawYacht(bobY, puff, ph);

    // Front curling wave crests lapping along lower hull
    drawWaves(-ph, 116, 0.1, 0.52);

    // Spray droplets & crisp wave sparkles
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 16) % 48;
      if (p < 18) {
        const u = p / 18;
        const sx = 132 + u * 10 - k * 4;
        const sy = 110 - Math.sin(u * Math.PI) * (10 + k * 3);
        disc(sx, sy, 2.1, 2.1, 1);
        disc(sx, sy, 1.0, 1.0, 2);
      }
    }
    const sp = Math.max(0, 1 - Math.abs(((f - 10 + 48) % 48) - 24) / 6);
    if (sp > 0.25) star(124, 104, 2 + 4 * sp);
    const sp2 = Math.max(0, 1 - Math.abs(((f + 14) % 48) - 24) / 6);
    if (sp2 > 0.25) star(30, 114, 2 + 3.5 * sp2);

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_sail_yacht_mono;
},
function(){
const veh_hot_air_balloon_star_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const work = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }

  let cur = base;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) cur[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    const r = (w - 1) * 0.5;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) dot(x, y, c);
      else disc(x, y, r, r, c);
    }
  }

  // Balloon envelope profile half-width as a function of y in [18..100]
  function envHalfW(y) {
    if (y < 18 || y > 100) return -1;
    const t = (y - 18) / 82; // 0=top apex, 1=skirt collar
    if (t < 0.44) {
      const u = (0.44 - t) / 0.44;
      return 44 * Math.sqrt(Math.max(0, 1 - u * u));
    }
    const v = (t - 0.44) / 0.56;
    // Smooth teardrop taper curving cleanly into narrow collar (half-width 14)
    return 44 * (1 - v * v * 0.68) - Math.sin(v * Math.PI) * 3.2;
  }

  // 5-point star distance test for golden stars printed across the sky-blue balloon
  function starInside(px, py, cx, cy, R, r, rot) {
    const dx = px - cx, dy = py - cy;
    const d = Math.hypot(dx, dy);
    if (d > R + 2) return -1; // outside
    const a = Math.atan2(dy, dx) - rot;
    const seg = Math.PI / 5;
    const t = ((a % (seg * 2)) + seg * 2) % (seg * 2);
    const local = Math.abs(t - seg) / seg; // 0 at valley, 1 at tip
    const rad = r + (R - r) * Math.pow(local, 1.35);
    return rad - d;
  }

  const stars = [
    [54, 48, 8.8, 3.8, -0.2],
    [80, 39, 9.6, 4.1, 0.12],
    [101, 56, 8.0, 3.4, 0.25],
    [76, 62, 11.4, 4.8, -0.05],
    [56, 73, 6.8, 2.9, 0.2],
    [93, 77, 7.2, 3.1, -0.22],
    [75, 86, 5.8, 2.5, 0.1]
  ];

  function buildBalloon() {
    // Tear-drop envelope with curved vertical gore ribs + crisp white star inlay!
    for (let y = 17; y <= 102; y++) {
      const hw = envHalfW(y);
      if (hw < 0) continue;
      const t = (y - 18) / 82;
      const x0 = Math.round(78 - hw - 3);
      const x1 = Math.round(78 + hw + 3);
      for (let x = x0; x <= x1; x++) {
        const dx = Math.abs(x - 78);
        const inside = dx <= hw;
        const rim = Math.abs(dx - hw) <= 2.5 || y <= 20 || y >= 99;
        if (!inside && dx > hw + 2.5) continue;
        if (rim) {
          cur[y * N + x] = 1;
          continue;
        }
        const u = (x - 78) / Math.max(1, hw); // -1..1
        // 3D sphere shading from upper-left sunlight
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
        const ny = (t - 0.38) * 1.45;
        const lum = clamp(-0.5 * u - 0.48 * ny + 0.68 * nz, 0, 1);

        // Decorative star checks first (crisp white stars with thin black contour)
        let starVal = -9;
        for (const [sx, sy, R, r, rot] of stars) {
          const sd = starInside(x, y, sx, sy, R, r, rot);
          if (sd > starVal) starVal = sd;
        }
        if (starVal >= 0) {
          cur[y * N + x] = starVal < 1.35 ? 1 : 2;
          continue;
        }

        // Crisp vertical gore seam ribs following sphere longitude
        const rib = Math.abs(Math.abs(u) - 0.38) < 0.032 || Math.abs(Math.abs(u) - 0.72) < 0.03;
        if (rib) {
          cur[y * N + x] = 1;
          continue;
        }
        // Subtle light double pinstripe equator band near lower neck
        if (y >= 88 && y <= 92) {
          cur[y * N + x] = (y === 88 || y === 92) ? 1 : (y === 90 ? 2 : inkTone(0.75, x, y));
          continue;
        }
        // Subtle mid-tone sky-blue woodcut balloon shade (bright left upper highlight!)
        const shade = 0.14 + lum * 0.78;
        if (shade > 0.78 && u < 0.1 && t < 0.55) {
          cur[y * N + x] = bayer(x, y) < 0.88 ? 2 : 1;
        } else {
          cur[y * N + x] = inkTone(clamp(shade, 0.10, 0.86), x, y);
        }
      }
    }

    // Dark ribbed skirt lip collar at base of envelope
    for (let y = 98; y <= 104; y++) {
      for (let x = 62; x <= 94; x++) {
        if (y === 98 || y === 104 || x === 62 || x === 94) cur[y * N + x] = 1;
        else cur[y * N + x] = ((x % 4 === 0) ? 2 : 1);
      }
    }

    // Four stout suspension ropes from collar down to woven wicker basket
    line(66, 104, 65, 118, 1, 2.0);
    line(73, 104, 71, 118, 1, 1.5);
    line(83, 104, 85, 118, 1, 1.5);
    line(90, 104, 91, 118, 1, 2.0);

    // Classic woven wicker gondola basket (crisp alternating cross-weave!)
    for (let y = 117; y <= 137; y++) {
      const shrink = (y - 117) * 0.14;
      const x0 = Math.round(62 + shrink);
      const x1 = Math.round(94 - shrink);
      for (let x = x0; x <= x1; x++) {
        if (y <= 119 || y >= 135 || x <= x0 + 1 || x >= x1 - 1) {
          cur[y * N + x] = 1;
        } else if (y <= 122) {
          // Braided thick rim lip catching upper light
          cur[y * N + x] = ((x >> 1) & 1) ? 2 : 1;
        } else {
          // Alternating horizontal/vertical wicker basket strips
          const cellX = (x - 62) >> 2;
          const cellY = (y - 122) >> 2;
          const shadeRight = x > 84 ? 0.3 : 1.0;
          const lx = (x - 62) & 3;
          const ly = (y - 122) & 3;
          let white = ((cellX + cellY) & 1) ? (ly === 1 || ly === 2) : (lx === 1 || lx === 2);
          if (shadeRight < 0.5 && bayer(x, y) < 0.52) white = false;
          cur[y * N + x] = white ? 2 : 1;
        }
      }
    }
    // Decorative sandbags tied to basket corners
    for (const bx of [62, 94]) {
      disc(bx, 124, 2.6, 3.6, 1);
      disc(bx - 0.6, 123.5, 1.3, 1.8, 2);
    }
  }

  cur = base;
  buildBalloon();
  cur = work;

  function drawBurnerFlame(ph) {
    const flick = Math.sin(ph * 4) * 1.8 + Math.cos(ph * 7) * 1.1;
    const h = 10 + flick;
    const cx = 78, by = 114;
    // Outer ink-framed flame teardrop shooting up toward collar mouth
    for (let y = Math.round(by - h - 2); y <= by + 2; y++) {
      const t = clamp((by - y) / Math.max(4, h), 0, 1);
      const hw = Math.sin(Math.pow(t, 0.72) * Math.PI) * 5.6 + (1 - t) * 1.8;
      for (let x = Math.round(cx - hw - 2); x <= Math.round(cx + hw + 2); x++) {
        const dx = Math.abs(x - cx + Math.sin(ph * 5 + t * 3) * t * 1.4);
        if (dx <= hw + 1.6 && dx > hw) cur[y * N + x] = 1;
        else if (dx <= hw) cur[y * N + x] = (t < 0.75 && dx < hw * 0.7) ? 2 : (bayer(x, y) < 0.55 ? 2 : 1);
      }
    }
    // Tiny warm illumination glow specks bouncing inside lower envelope mouth
    for (let i = -2; i <= 2; i++) {
      if (Math.sin(ph * 6 + i * 1.7) > 0.15) {
        dot(78 + i * 4, 96 + (i & 1), 2);
      }
    }
  }

  function starTwinkle(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const dy = Math.round(Math.sin(ph) * 6.0);
    const dx = Math.round(Math.sin(ph * 2 - 0.8) * 1.5);

    work.fill(0);
    for (let y = 3; y < N - 3; y++) {
      const sy = y - dy;
      if (sy < 3 || sy >= N - 3) continue;
      for (let x = 3; x < N - 3; x++) {
        const sx = x - dx;
        if (sx < 3 || sx >= N - 3) continue;
        const v = base[sy * N + sx];
        if (v) work[y * N + x] = v;
      }
    }

    // Draw flickering burner flame inside offset ropes
    cur = work;
    // Shift flame manually by dx/dy
    const tmpFlame = new Uint8Array(N * N);
    cur = tmpFlame;
    drawBurnerFlame(ph);
    cur = work;
    for (let y = 90; y < 120; y++) {
      for (let x = 60; x < 96; x++) {
        const v = tmpFlame[y * N + x];
        if (v) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4) work[ny * N + nx] = v;
        }
      }
    }

    // Crisp sparkle twinkles rotating sequentially across featured stars
    const tList = [[80, 39, 0], [54, 48, 16], [101, 56, 32]];
    for (const [sx, sy, lag] of tList) {
      const p = Math.max(0, 1 - Math.abs(((f - lag + 48) % 48) - 24) / 6);
      if (p > 0.2) starTwinkle(sx + dx, sy + dy, 2 + 5 * p);
    }

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_hot_air_balloon_star_mono;
},
function(){
const veh_retro_rocket_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const work = new Uint8Array(N * N);
  const mask = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, w = 1, flip = false) {
    const p = flip ? x - y : x + y;
    return (((p % gap) + gap) % gap) < w;
  }

  let cur = base;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function disc(cx, cy, r, toneFn) {
    const xa = Math.max(3, Math.floor(cx - r - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + r + 1));
    const ya = Math.max(3, Math.floor(cy - r - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + r + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) cur[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, d) : toneFn;
      }
    }
  }
  function poly(pts, toneFn, edge = 0) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(3, Math.floor(x0) - 1); y0 = Math.max(3, Math.floor(y0) - 1);
    x1 = Math.min(N - 4, Math.ceil(x1) + 1); y1 = Math.min(N - 4, Math.ceil(y1) + 1);
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const i = y * N + x;
        list.push(i, typeof toneFn === "function" ? toneFn(x, y) : toneFn);
        mask[i] = 1;
      }
    }
    if (edge > 0) {
      const re = Math.ceil(edge);
      for (let k = 0; k < list.length; k += 2) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (let dy = -re; dy <= re; dy++) {
          for (let dx = -re; dx <= re; dx++) {
            if (dx * dx + dy * dy <= edge * edge + 0.25) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 3 && nx <= N - 4 && ny >= 3 && ny <= N - 4 && !mask[ny * N + nx]) cur[ny * N + nx] = 1;
            }
          }
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      cur[list[k]] = list[k + 1];
      mask[list[k]] = 0;
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    const r = (w - 1) * 0.5;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) dot(x, y, c);
      else disc(x, y, r, c);
    }
  }

  function bodyHalfW(y) {
    if (y < 14 || y > 106) return -1;
    const t = (y - 14) / 92; // 0=nose tip, 1=tail nozzle rim
    if (t < 0.34) return Math.pow(t / 0.34, 0.72) * 21;
    const v = (t - 0.34) / 0.66;
    return 21 + Math.sin(v * Math.PI * 0.85) * 4.5 - v * 5.2;
  }

  function buildRocket() {
    // Swept retro red delta tail fins (left and right)
    const finL = [[59, 68], [41, 86], [39, 108], [52, 102], [62, 95]];
    const finR = [[97, 68], [115, 86], [117, 108], [104, 102], [94, 95]];
    poly(finL, (x, y) => {
      // Crisp sunlit leading edge highlight on left fin
      if (x - 41 < (108 - y) * 0.28 && y < 98) return 2;
      return hatch(x, y, 3, 2) ? 1 : (bayer(x, y) < 0.45 ? 2 : 1);
    }, 2.4);
    poly(finR, (x, y) => {
      // Shaded right wing in bold dark engraving
      if (y > 95) return 1;
      return inkTone(0.24, x, y);
    }, 2.4);

    // Exhaust bell nozzle tucked under hull
    poly([[66, 102], [90, 102], [94, 114], [62, 114]], (x, y) => {
      if (y === 106 || y === 110) return 1;
      const u = (x - 62) / 32;
      return inkTone(0.22 + (1 - u) * 0.38, x, y);
    }, 2.4);

    // Main rocket fuselage body (nosecone in rich red tone, brushed silver-white belly!)
    for (let y = 14; y <= 106; y++) {
      const hw = bodyHalfW(y);
      if (hw < 0) continue;
      for (let x = Math.round(78 - hw - 3); x <= Math.round(78 + hw + 3); x++) {
        const dx = Math.abs(x - 78);
        if (dx > hw + 2.4) continue;
        if (dx >= hw - 0.1 || y <= 16 || y >= 104) {
          cur[y * N + x] = 1;
          continue;
        }
        const u = (x - 78) / Math.max(1, hw); // -1..1
        const lit = clamp(0.84 - u * 0.56 - (u > 0.3 ? (u - 0.3) * 0.75 : 0), 0.12, 0.99);
        // Painted red nosecone cap
        if (y < 43) {
          if (y >= 40) cur[y * N + x] = 1;
          else if (u > -0.62 && u < -0.28 && y > 22) cur[y * N + x] = 2; // sharp glossy streak!
          else cur[y * N + x] = inkTone(clamp(lit * 0.52, 0.08, 0.65), x, y);
        } else if (y >= 88 && y <= 98) {
          // Bold red decorative tail band
          if (y === 88 || y === 98) cur[y * N + x] = 1;
          else if (u > -0.68 && u < -0.35) cur[y * N + x] = 2;
          else cur[y * N + x] = inkTone(clamp(lit * 0.48, 0.08, 0.62), x, y);
        } else {
          // Gleaming brushed silver fuselage
          if (y === 65) cur[y * N + x] = bayer(x, y) < 0.35 ? 1 : 2;
          else if (u < -0.18 && u > -0.58) cur[y * N + x] = 2;
          else cur[y * N + x] = inkTone(clamp(lit + 0.12, 0.25, 0.98), x, y);
        }
      }
    }

    // Rivets along horizontal collar seams
    for (const ry of [45, 86]) {
      const hw = bodyHalfW(ry) - 3;
      for (let i = -3; i <= 3; i++) {
        dot(78 + i * (hw / 3.4), ry, 1);
      }
    }

    // Centered front stabilizer fin
    poly([[75, 82], [81, 82], [82, 111], [78, 115], [74, 111]], (x, y) => {
      if (x <= 77) return 2;
      return inkTone(0.32, x, y);
    }, 2.2);

    // Classic circular riveted porthole cabin frame
    disc(78, 63, 12.6, 1);
    disc(78, 63, 10.6, (x, y) => {
      const d = Math.hypot(x - 78, y - 63);
      if (d > 8.6) return ((x + y) % 3 === 0) ? 1 : 2;
      return 1;
    });
    // Dark recessed porthole glass with crisp diagonal specular flash
    disc(78, 63, 7.6, (x, y) => {
      const s = (x - 72) + (y - 57) * 0.85;
      if ((s > 2 && s < 4.5) || (s > 6.5 && s < 8.0)) return 2;
      return bayer(x, y) < 0.14 ? 2 : 1;
    });
    // Rivet dots around bezel
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI * 2 / 8;
      dot(78 + Math.cos(a) * 9.6, 63 + Math.sin(a) * 9.6, 1);
    }
  }

  cur = base;
  buildRocket();
  cur = work;

  function puff(cx, cy, r) {
    if (r < 1.2) return;
    disc(cx, cy, r + 1.5, 1);
    disc(cx, cy, r, (x, y) => (y > cy + r * 0.35 && bayer(x, y) < 0.45 ? 1 : 2));
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const vibY = Math.round(Math.sin(ph * 4) * 2.0 + Math.cos(ph * 2) * 1.2);
    const vibX = Math.round(Math.sin(ph * 6) * 0.6);

    work.fill(0);
    cur = work;

    // Billowing smoke clouds expanding downwards & outwards from tail nozzle
    for (let k = 0; k < 6; k++) {
      const p = (f + k * 8) % 48;
      const u = p / 48;
      const side = (k % 2 === 0 ? -1 : 1);
      const sx = 78 + side * (5 + u * 22) + Math.sin(u * 5 + k) * 2.5;
      const sy = 114 + u * 24;
      const r = u < 0.45 ? 2.5 + u * 12 : (1 - u) / 0.55 * 7.8;
      if (r >= 1.5 && sy + r <= 145) puff(sx, sy, r);
    }

    // Roaring flickering multi-tongue blast flame shooting straight down!
    const fLen = 22 + Math.sin(ph * 8) * 5.0 + Math.cos(ph * 5) * 3.0;
    const by = 111 + vibY;
    for (let y = by; y <= Math.min(144, Math.round(by + fLen + 2)); y++) {
      const t = clamp((y - by) / fLen, 0, 1);
      const hw = (1 - t * 0.85) * 11.5 + Math.sin(t * 9 - ph * 8) * 2.2 * (1 - t);
      for (let x = Math.round(78 + vibX - hw - 2); x <= Math.round(78 + vibX + hw + 2); x++) {
        const dx = Math.abs(x - (78 + vibX));
        if (dx > hw + 1.8) continue;
        if (dx > hw) cur[y * N + x] = 1;
        else if (dx < hw * 0.58 && t < 0.72) cur[y * N + x] = 2;
        else cur[y * N + x] = inkTone(0.75 - t * 0.55, x, y);
      }
    }

    // Composite retro rocket body vibrating dynamically above flame!
    for (let y = 3; y < N - 3; y++) {
      const sy = y - vibY;
      if (sy < 3 || sy >= N - 3) continue;
      for (let x = 3; x < N - 3; x++) {
        const sx = x - vibX;
        if (sx < 3 || sx >= N - 3) continue;
        const v = base[sy * N + sx];
        if (v) work[y * N + x] = v;
      }
    }

    // Speed lines streaking downward past rocket flanks
    for (let i = 0; i < 4; i++) {
      const p = (f * 2 + i * 12) % 48;
      const ly = 24 + (p / 48) * 98;
      const lx = i % 2 === 0 ? 22 + (i * 5) : 124 + ((i - 1) * 4);
      line(lx, ly, lx, ly + 10, 1, 1.4);
    }

    // Crisp space stars twinkling on upper flanks
    const s1 = Math.max(0, 1 - Math.abs(((f - 6 + 48) % 48) - 24) / 6);
    if (s1 > 0.25) star(30, 36, 2 + 4 * s1);
    const s2 = Math.max(0, 1 - Math.abs(((f - 28 + 48) % 48) - 24) / 6);
    if (s2 > 0.25) star(125, 48, 2 + 3.5 * s2);

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_retro_rocket_mono;
},
function(){
const nat_oak_tree_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const trunkBuf = new Uint8Array(N * N);
  const crownBuf = new Uint8Array(N * N);
  const work = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }

  let cur = trunkBuf;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) cur[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    const r = (w - 1) * 0.5;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) dot(x, y, c);
      else disc(x, y, r, r, c);
    }
  }

  // Oak canopy puffy cloud lobes: [cx, cy, rx, ry, lightBias]
  const backLobes = [
    [43, 62, 22, 18, 0.25], [113, 64, 21, 18, 0.08],
    [52, 82, 20, 14, -0.08], [105, 81, 20, 14, -0.18],
    [78, 86, 26, 13, -0.22]
  ];
  const midLobes = [
    [56, 49, 25, 21, 0.55], [99, 50, 24, 20, 0.26],
    [78, 39, 27, 21, 0.72], [38, 70, 18, 15, 0.30],
    [117, 71, 18, 14, 0.02]
  ];
  const topLobes = [
    [60, 62, 24, 17, 0.42], [93, 62, 23, 17, 0.18],
    [77, 55, 26, 17, 0.58]
  ];

  function drawCanopyCluster(lobes, baseTone) {
    const tmp = new Uint8Array(N * N);
    // Compute signed distance field of overlapping sculpted leaf billows with inner crease ink!
    for (let y = 14; y <= 104; y++) {
      for (let x = 14; x <= 142; x++) {
        let best = 999, second = 999, bestIdx = -1;
        for (let i = 0; i < lobes.length; i++) {
          const [cx, cy, rx, ry] = lobes[i];
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const d = Math.hypot(u, v) - 1;
          if (d < best) { second = best; best = d; bestIdx = i; }
          else if (d < second) { second = d; }
        }
        const leafWav = Math.sin(x * 0.45 + y * 0.3) * 0.055;
        const dEff = best + leafWav;
        if (dEff > 0.12) continue;
        if (dEff > -0.025) {
          tmp[y * N + x] = 1; // crisp scalloped outer ink outline
        } else {
          const [cx, cy, rx, ry, bias] = lobes[bestIdx];
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
          // Internal scalloped tuft crease where two rounded mounds meet in lower half
          const seam = second - best;
          if (seam < 0.075 && v > 0.05 && Math.sin(x * 0.25 + y * 0.2) > -0.1) {
            tmp[y * N + x] = 1;
            continue;
          }
          let lum = baseTone + bias + (-0.42 * u - 0.58 * v + 0.44 * nz) * 0.56;
          const n = hash(Math.floor(x / 3), Math.floor(y / 3));
          if (n > 0.85 && v < 0.3) lum += 0.24;
          if (n < 0.16 && v > 0.02) lum -= 0.28;
          if (v > 0.44) lum -= 0.34;
          tmp[y * N + x] = inkTone(clamp(lum, 0.08, 0.96), x, y);
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmp[i]) cur[i] = tmp[i];
    }
  }

  function buildTrunk() {
    // Mossy tufted base ground oval shadow pad
    disc(78, 134, 34, 8, (x, y, u, v) => {
      const r = u * u + v * v;
      if (r > 0.86) return 1;
      if (v > 0.15) return inkTone(0.28, x, y);
      return inkTone(0.76 - r * 0.35, x, y);
    });
    // Small grass tufts anchoring roots
    for (const gx of [49, 58, 99, 107]) {
      line(gx, 132, gx - 2, 126, 1, 1.8);
      line(gx + 3, 132, gx + 5, 127, 1, 1.6);
    }

    // Thick gnarled oak trunk with flared exposed roots
    for (let y = 78; y <= 134; y++) {
      const t = (y - 78) / 56; // 0=crown underside, 1=ground base
      // Wide root flare at ground + strong upper fork
      const hw = 13.5 + Math.pow(t, 2.2) * 14.5 + (t < 0.18 ? (0.18 - t) * 26 : 0);
      const sway = Math.sin(t * 2.5) * 1.6;
      for (let x = Math.round(78 + sway - hw - 3); x <= Math.round(78 + sway + hw + 3); x++) {
        const dx = Math.abs(x - (78 + sway));
        if (dx > hw + 2.3) continue;
        if (dx >= hw - 0.2 || y >= 133) {
          cur[y * N + x] = 1;
          continue;
        }
        const u = (x - (78 + sway)) / Math.max(1, hw); // -1..1
        // Strong cast shadow under canopy overhang
        if (y < 91) {
          cur[y * N + x] = inkTone(clamp(0.12 + (y - 78) * 0.025, 0.08, 0.42), x, y);
          continue;
        }
        // Rich woodcut vertical bark fissures!
        const bark = Math.sin(x * 0.65 + Math.sin(y * 0.16) * 1.8);
        let lum = 0.46 - u * 0.36;
        if (bark < -0.58) lum -= 0.34;
        if (bark > 0.62 && u < 0.2) lum += 0.24;
        cur[y * N + x] = inkTone(clamp(lum, 0.08, 0.85), x, y);
      }
    }
    // Root ridge lines curving outward onto soil
    line(68, 118, 56, 134, 1, 2.4);
    line(87, 117, 100, 134, 1, 2.4);
    line(76, 121, 74, 134, 1, 2.0);
    // Cute hollow knot hole etched on left-center trunk
    disc(73, 110, 3.2, 4.5, 1);
    disc(72.5, 109.5, 1.4, 2.1, (x, y) => (y < 109 ? 2 : 1));
  }

  function buildCrown() {
    drawCanopyCluster(backLobes, 0.22);
    drawCanopyCluster(midLobes, 0.42);
    drawCanopyCluster(topLobes, 0.50);
    // Crisp scalloped woodcut leaf-cluster crescent arcs modeling depth inside the crown
    const arcs = [
      [62, 34], [86, 31], [48, 49], [98, 46], [74, 47],
      [56, 61], [82, 58], [104, 62], [38, 69], [112, 70],
      [67, 72], [90, 73]
    ];
    for (const [ax, ay] of arcs) {
      line(ax - 7, ay, ax - 3, ay + 3.5, 1, 1.8);
      line(ax - 3, ay + 3.5, ax + 3, ay + 3.5, 1, 1.8);
      line(ax + 3, ay + 3.5, ax + 7, ay, 1, 1.6);
      line(ax - 2, ay + 5.2, ax + 2, ay + 5.2, 1, 1.0);
    }
  }

  cur = trunkBuf;
  buildTrunk();
  cur = crownBuf;
  buildCrown();
  cur = work;

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 2.6;

    work.set(trunkBuf);
    // Sway upper crown softly in breeze (sheared slightly so base sits solid on trunk!)
    for (let y = 12; y <= 104; y++) {
      const k = clamp((98 - y) / 80, 0, 1);
      const sxShift = Math.round(sway * k);
      for (let x = 10; x < N - 10; x++) {
        const sx = x - sxShift;
        if (sx < 10 || sx >= N - 10) continue;
        const v = crownBuf[y * N + sx];
        if (v) work[y * N + x] = v;
      }
    }

    // Dappled sunlight sparkles shimmering lightly through foliage crown
    for (const [lx, ly, lag] of [[66, 36, 0], [92, 46, 16], [52, 58, 30]]) {
      const p = Math.max(0, 1 - Math.abs(((f - lag + 48) % 48) - 24) / 6);
      if (p > 0.25) star(lx + Math.round(sway * 0.6), ly, 2 + 3.5 * p);
    }

    // Couple of crisp falling oak leaves gliding gently down
    for (let i = 0; i < 2; i++) {
      const p = (f + i * 24) % 48;
      const u = p / 48;
      const lx = (i === 0 ? 44 : 112) + Math.sin(u * Math.PI * 3 + i) * 7;
      const ly = 84 + u * 44;
      if (ly <= 132) {
        disc(lx, ly, 2.6, 1.8, 1);
        dot(lx - 0.5, ly - 0.3, 2);
      }
    }

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_oak_tree_mono;
},
function(){
const nat_pine_tree_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const trunkBuf = new Uint8Array(N * N);
  const tierBufs = [new Uint8Array(N * N), new Uint8Array(N * N), new Uint8Array(N * N), new Uint8Array(N * N)];
  const work = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }

  let cur = trunkBuf;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) cur[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    const r = (w - 1) * 0.5;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) dot(x, y, c);
      else disc(x, y, r, r, c);
    }
  }

  function buildTrunk() {
    // Base mound ground shadow
    disc(78, 134, 29, 7, (x, y, u, v) => {
      const r = u * u + v * v;
      if (r > 0.85) return 1;
      return inkTone(v > 0.2 ? 0.25 : 0.65, x, y);
    });
    for (let y = 108; y <= 134; y++) {
      const t = (y - 108) / 26;
      const hw = 8.5 + t * 4.5;
      for (let x = Math.round(78 - hw - 2); x <= Math.round(78 + hw + 2); x++) {
        const dx = Math.abs(x - 78);
        if (dx > hw + 2.1) continue;
        if (dx >= hw - 0.2 || y === 134) cur[y * N + x] = 1;
        else {
          const u = (x - 78) / hw;
          const bark = Math.sin(x * 0.8 + y * 0.1) < -0.55 ? -0.3 : 0;
          const shadowUnder = y < 118 ? -0.26 : 0;
          cur[y * N + x] = inkTone(clamp(0.42 - u * 0.32 + bark + shadowUnder, 0.08, 0.78), x, y);
        }
      }
    }
  }

  // Draw one serrated drooping evergreen needle tier
  function buildTier(buf, yTop, yBot, maxW, teeth, lightBoost, cones) {
    cur = buf;
    const h = yBot - yTop;
    for (let y = Math.round(yTop - 2); y <= Math.round(yBot + 8); y++) {
      const t = (y - yTop) / h;
      if (t < 0 || t > 1.2) continue;
      // Gently flared concave cone silhouette
      const baseHW = Math.pow(clamp(t, 0, 1.15), 0.88) * maxW;
      // Jagged serrated drooping needles along outer side slopes!
      const sideTooth = Math.sin(t * Math.PI * teeth) * (t > 0.18 ? 3.5 : 1.0);
      const hw = baseHW + sideTooth;
      for (let x = Math.round(78 - hw - 3); x <= Math.round(78 + hw + 3); x++) {
        const dx = Math.abs(x - 78);
        if (dx > hw + 2.2) continue;
        const u = dx / Math.max(1, hw); // 0..1
        // Scalloped drooping fringe curve along bottom edge
        const drop = (1 - Math.abs(Math.sin(u * Math.PI * 2.5))) * 6.8 + (1 - u * u) * 3.0;
        const edgeBot = yBot + drop - 2.0;
        if (y > edgeBot + 2.2) continue;
        const isRim = dx >= hw - 0.1 || y >= edgeBot - 0.2 || y <= yTop + 1.5;
        if (isRim) {
          cur[y * N + x] = 1;
          continue;
        }
        const sideSign = x < 78 ? -1 : 1; // sunlit left side vs shaded right side!
        // Radial pine needle hatching lines fanning out from spine
        const ang = Math.atan2(y - yTop, x - 78);
        const needle = Math.sin(ang * 26) > 0.65;
        let lum = (sideSign < 0 ? 0.56 : 0.26) + lightBoost - u * 0.14;
        if (y < yTop + 6) lum += 0.20;
        if (y > edgeBot - 6) lum -= 0.24; // dark underside shadow rim
        if (needle) lum += sideSign < 0 ? 0.22 : 0.12;
        else if (sideSign > 0) lum -= 0.08;
        cur[y * N + x] = inkTone(clamp(lum, 0.08, 0.94), x, y);
      }
    }
    // Cute nestled textured pinecones hanging on branch undersides
    for (const [cx, cy] of cones) {
      disc(cx, cy, 3.6, 4.8, (x, y, u, v) => {
        if (u * u + v * v > 0.72) return 1;
        return ((x + y) & 1) ? 1 : 2;
      });
    }
  }

  cur = trunkBuf;
  buildTrunk();
  // Build 4 overlapping tiers from bottom to apex
  buildTier(tierBufs[0], 72, 114, 52, 5, -0.05, [[54, 111], [102, 112]]);
  buildTier(tierBufs[1], 52, 92, 43, 4.5, 0.02, [[94, 86]]);
  buildTier(tierBufs[2], 32, 68, 33, 4, 0.08, [[63, 62]]);
  buildTier(tierBufs[3], 15, 45, 22, 3, 0.16, []);

  cur = work;

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    work.set(trunkBuf);

    // Composite tiers with gentle progressive breeze sway (top sways most!)
    const swayAmt = [0.8, 1.5, 2.3, 3.2];
    for (let ti = 0; ti < 4; ti++) {
      const sh = Math.round(Math.sin(ph - ti * 0.45) * swayAmt[ti]);
      const buf = tierBufs[ti];
      for (let y = 10; y < 126; y++) {
        for (let x = 14; x < N - 14; x++) {
          const sx = x - sh;
          if (sx < 14 || sx >= N - 14) continue;
          const v = buf[y * N + sx];
          if (v) work[y * N + x] = v;
        }
      }
    }

    // Crisp winter-sunlight sparkles glinting off sunlit branch tips
    for (const [lx, ly, lag] of [[78, 16, 0], [56, 52, 16], [42, 84, 32]]) {
      const p = Math.max(0, 1 - Math.abs(((f - lag + 48) % 48) - 24) / 6);
      if (p > 0.25) star(lx + Math.round(Math.sin(ph) * 1.8), ly, 2 + 3.5 * p);
    }

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_pine_tree_mono;
},
function(){
const nat_cherry_blossom_tree_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const trunkBuf = new Uint8Array(N * N);
  const crownBuf = new Uint8Array(N * N);
  const work = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }

  let cur = trunkBuf;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) cur[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    const r = (w - 1) * 0.5;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) dot(x, y, c);
      else disc(x, y, r, r, c);
    }
  }

  // Luminous billowy sakura clouds (high-contrast bright white puffs vs dark bark!)
  const backPuffs = [
    [41, 61, 22, 18], [116, 63, 21, 17],
    [54, 80, 21, 14], [102, 79, 20, 14],
    [79, 82, 23, 13]
  ];
  const mainPuffs = [
    [55, 46, 25, 21], [100, 47, 24, 20],
    [78, 37, 28, 21], [38, 69, 19, 15],
    [118, 70, 19, 14], [61, 63, 22, 16],
    [96, 63, 22, 16]
  ];

  function paintBlossomCluster(puffs, shadeFloor) {
    const tmp = new Uint8Array(N * N);
    for (let y = 12; y <= 102; y++) {
      for (let x = 12; x <= 144; x++) {
        let best = 999, second = 999, bi = -1;
        for (let i = 0; i < puffs.length; i++) {
          const [cx, cy, rx, ry] = puffs[i];
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry) - 1;
          if (d < best) { second = best; best = d; bi = i; }
          else if (d < second) { second = d; }
        }
        const wav = Math.sin(x * 0.55) * 0.032 + Math.cos(y * 0.55) * 0.032;
        const dEff = best + wav;
        if (dEff > 0.1) continue;
        if (dEff > -0.03) {
          tmp[y * N + x] = 1;
        } else {
          const [cx, cy, rx, ry] = puffs[bi];
          const u = (x - cx) / rx, v = (y - cy) / ry;
          // Delicate scalloped inner puff crease so sakura reads as layered fluffy blossoms!
          if (second - best < 0.065 && v > 0.15) {
            tmp[y * N + x] = bayer(x, y) < 0.72 ? 1 : 2;
            continue;
          }
          let lum = 0.99;
          if (v > 0.30) lum = shadeFloor + (1 - v) * 0.38;
          else if (u > 0.42 && v > -0.05) lum = shadeFloor + 0.28;
          const h = hash(Math.floor(x / 3), Math.floor(y / 3));
          if (h > 0.93 && v < 0.25) lum = 0.65;
          tmp[y * N + x] = inkTone(clamp(lum, shadeFloor, 1.0), x, y);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (tmp[i]) cur[i] = tmp[i];
  }

  function drawMiniFlower(cx, cy) {
    // 5-dot crisp sakura icon etched lightly inside sunlit canopy
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 - 0.3;
      dot(cx + Math.cos(a) * 2.2, cy + Math.sin(a) * 2.2, 1);
    }
    dot(cx, cy, 2);
  }

  function buildTrunk() {
    // Curved grassy spring base patch dusted with fallen white petals
    disc(78, 134, 33, 7.5, (x, y, u, v) => {
      const r = u * u + v * v;
      if (r > 0.85) return 1;
      if (v > 0.1) return inkTone(0.32, x, y);
      return inkTone(0.76, x, y);
    });
    for (const [px, py] of [[56, 132], [65, 135], [90, 132], [99, 134], [73, 136]]) {
      dot(px, py, 2);
      dot(px + 1, py, 2);
      dot(px, py + 1, 1);
    }

    // Graceful slightly-curved dark sakura trunk with horizontal cherry-bark lenticel dashes
    for (let y = 78; y <= 134; y++) {
      const t = (y - 78) / 56;
      const hw = 10.5 + Math.pow(t, 2.1) * 13.0 + (t < 0.2 ? (0.2 - t) * 20 : 0);
      const sway = Math.sin(t * 2.6 - 0.4) * 3.8;
      for (let x = Math.round(78 + sway - hw - 3); x <= Math.round(78 + sway + hw + 3); x++) {
        const dx = Math.abs(x - (78 + sway));
        if (dx > hw + 2.2) continue;
        if (dx >= hw - 0.2 || y >= 133) {
          cur[y * N + x] = 1;
          continue;
        }
        const u = (x - (78 + sway)) / Math.max(1, hw);
        // Dark dramatic sakura bark so the bright white blossoms sing!
        let lum = 0.24 - u * 0.22;
        if (y < 91) lum -= 0.16;
        // Characteristic horizontal cherry-bark dash ridges
        if (y % 5 === 0 && u < 0.3 && Math.sin(x * 0.7 + y) > -0.2) lum += 0.38;
        cur[y * N + x] = inkTone(clamp(lum, 0.05, 0.65), x, y);
      }
    }
    // Forking limbs tucking underneath blossom clouds
    line(74, 86, 56, 76, 1, 6.0);
    line(82, 86, 102, 74, 1, 5.5);
  }

  function buildCrown() {
    paintBlossomCluster(backPuffs, 0.42);
    paintBlossomCluster(mainPuffs, 0.68);
    // Soft billowing blossom cloud crescents and 5-petal sakura florets!
    for (const [ax, ay] of [[52, 54], [78, 49], [100, 56], [64, 67], [92, 66]]) {
      line(ax - 7, ay, ax - 2, ay + 3, 1, 1.4);
      line(ax - 2, ay + 3, ax + 4, ay + 2, 1, 1.3);
      line(ax + 4, ay + 2, ax + 7, ay - 1, 1, 1.1);
    }
    for (const [ax, ay] of [[66, 32], [88, 34], [52, 43], [102, 44], [60, 59], [88, 58]]) {
      drawMiniFlower(ax, ay);
    }
  }

  cur = trunkBuf;
  buildTrunk();
  cur = crownBuf;
  buildCrown();
  cur = work;

  function petal(cx, cy, tilt) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const u = (dx * ct + dy * st) / 2.2;
        const v = (-dx * st + dy * ct) / 1.4;
        const r = u * u + v * v;
        if (r <= 2.1 && r > 0.95) dot(cx + dx, cy + dy, 1);
        else if (r <= 0.95) dot(cx + dx, cy + dy, 2);
      }
    }
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let i = -ri - 1; i <= ri + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -ri; i <= ri; i++) { dot(cx + i, cy, 2); dot(cx, cy + i, 2); }
  }

  const petals = [
    [32, 0.0, 0.0], [58, 0.25, 0.9], [95, 0.5, 1.8],
    [122, 0.72, 2.5], [46, 0.85, 3.8], [108, 0.12, 4.9]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 2.8;

    work.set(trunkBuf);
    for (let y = 10; y <= 102; y++) {
      const k = clamp((98 - y) / 80, 0, 1);
      const sh = Math.round(sway * k);
      for (let x = 10; x < N - 10; x++) {
        const sx = x - sh;
        if (sx < 10 || sx >= N - 10) continue;
        const v = crownBuf[y * N + sx];
        if (v) work[y * N + x] = v;
      }
    }

    // Center sakura glint sparkle
    const sp = Math.max(0, 1 - Math.abs(((f - 12 + 48) % 48) - 24) / 7);
    if (sp > 0.25) star(78 + Math.round(sway * 0.7), 50, 2 + 4 * sp);

    // Gracefully falling white ink-rimmed sakura petals looping seamlessly
    for (let i = 0; i < petals.length; i++) {
      const [bx, phaseOff, tiltOff] = petals[i];
      const u = ((f / 48) + phaseOff) % 1;
      const px = bx + Math.sin(u * Math.PI * 4 + tiltOff) * 9.5 + u * 8;
      const py = 74 + u * 60;
      if (py <= 134 && px >= 10 && px <= 145) {
        petal(px, py, ph * 2 + tiltOff);
      }
    }

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_cherry_blossom_tree_mono;
},
function(){
const nat_autumn_maple_tree_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const trunkBuf = new Uint8Array(N * N);
  const crownBuf = new Uint8Array(N * N);
  const work = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function inkTone(v, x, y) {
    if (v <= 0.03) return 1;
    if (v >= 0.97) return 2;
    return v > bayer(x, y) ? 2 : 1;
  }
  function hatch(x, y, gap, w = 1, flip = false) {
    const p = flip ? x - y : x + y;
    return (((p % gap) + gap) % gap) < w;
  }

  let cur = trunkBuf;
  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) cur[yi * N + xi] = c;
  }
  function disc(cx, cy, rx, ry, toneFn) {
    const xa = Math.max(3, Math.floor(cx - rx - 1));
    const xb = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const ya = Math.max(3, Math.floor(cy - ry - 1));
    const yb = Math.min(N - 4, Math.ceil(cy + ry + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) cur[y * N + x] = typeof toneFn === "function" ? toneFn(x, y, u, v) : toneFn;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    const r = (w - 1) * 0.5;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + (x1 - x0) * s / steps;
      const y = y0 + (y1 - y0) * s / steps;
      if (w <= 1.1) dot(x, y, c);
      else disc(x, y, r, r, c);
    }
  }

  // Fiery autumn maple foliage lobes (richer serrated contour & swirled cross-hatching!)
  const backLobes = [
    [40, 62, 23, 18, -0.05], [116, 62, 22, 17, -0.18],
    [54, 80, 21, 14, -0.25], [103, 79, 21, 14, -0.32],
    [78, 84, 24, 13, -0.35]
  ];
  const midLobes = [
    [55, 48, 25, 21, 0.36], [101, 49, 24, 20, 0.14],
    [78, 36, 27, 21, 0.62], [38, 69, 18, 15, 0.18],
    [118, 70, 18, 15, -0.04], [63, 63, 21, 16, 0.22],
    [94, 62, 22, 16, 0.04]
  ];

  function paintMapleCluster(lobes, baseShade) {
    const tmp = new Uint8Array(N * N);
    for (let y = 12; y <= 102; y++) {
      for (let x = 12; x <= 144; x++) {
        let best = 999, bi = -1;
        for (let i = 0; i < lobes.length; i++) {
          const [cx, cy, rx, ry] = lobes[i];
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry) - 1;
          if (d < best) { best = d; bi = i; }
        }
        // Crisper jagged star-leaf serration than oak or cherry!
        const jag = Math.sin(x * 0.72 + y * 0.25) * 0.055 + Math.cos(x * 0.38 - y * 0.68) * 0.04;
        const dEff = best + jag;
        if (dEff > 0.11) continue;
        if (dEff > -0.03) {
          tmp[y * N + x] = 1;
        } else {
          const [cx, cy, rx, ry, bias] = lobes[bi];
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const swirl = Math.sin((x + y) * 0.28 + Math.cos(x * 0.16) * 2) * 0.12;
          let lum = baseShade + bias - 0.35 * u - 0.50 * v + swirl;
          // High-contrast golden-yellow crown flecks vs crimson cross-hatch underside
          if (y < 42 && v < 0.0 && bayer(x, y) < 0.85) {
            tmp[y * N + x] = 2;
          } else if (v > 0.28 && hatch(x, y, 3, 2, u > 0)) {
            tmp[y * N + x] = 1;
          } else {
            const h = hash(Math.floor(x / 3), Math.floor(y / 3));
            if (h > 0.86) lum += 0.28;
            tmp[y * N + x] = inkTone(clamp(lum, 0.08, 0.96), x, y);
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (tmp[i]) cur[i] = tmp[i];
  }

  function buildTrunk() {
    // Fallen autumn leaf-strewn oval mound
    disc(78, 134, 34, 7.5, (x, y, u, v) => {
      const r = u * u + v * v;
      if (r > 0.85) return 1;
      return inkTone(v > 0.1 ? 0.28 : 0.68 - r * 0.25, x, y);
    });
    for (const [lx, ly] of [[52, 131], [63, 135], [88, 131], [98, 133], [106, 132], [72, 136]]) {
      dot(lx, ly, 2); dot(lx + 1, ly, 2); dot(lx - 1, ly + 1, 1);
    }
    for (let y = 78; y <= 134; y++) {
      const t = (y - 78) / 56;
      const hw = 11.5 + Math.pow(t, 2.2) * 14.0 + (t < 0.18 ? (0.18 - t) * 22 : 0);
      for (let x = Math.round(78 - hw - 3); x <= Math.round(78 + hw + 3); x++) {
        const dx = Math.abs(x - 78);
        if (dx > hw + 2.2) continue;
        if (dx >= hw - 0.2 || y >= 133) cur[y * N + x] = 1;
        else {
          const u = (x - 78) / hw;
          const bark = Math.sin(x * 0.65 + Math.sin(y * 0.18) * 1.5) < -0.52 ? -0.32 : 0;
          const sh = y < 91 ? -0.22 : 0;
          cur[y * N + x] = inkTone(clamp(0.42 - u * 0.34 + bark + sh, 0.08, 0.82), x, y);
        }
      }
    }
    line(68, 118, 57, 134, 1, 2.2);
    line(87, 118, 99, 134, 1, 2.2);
  }

  function buildCrown() {
    paintMapleCluster(backLobes, 0.22);
    paintMapleCluster(midLobes, 0.44);
    // Etched crisp jagged maple veins/clusters across mid-crown
    for (const [ax, ay] of [[65, 36], [90, 38], [50, 52], [102, 54], [74, 58]]) {
      line(ax, ay + 2, ax - 4, ay - 3, 1, 1.3);
      line(ax, ay + 2, ax, ay - 4, 1, 1.3);
      line(ax, ay + 2, ax + 4, ay - 3, 1, 1.3);
    }
  }

  cur = trunkBuf;
  buildTrunk();
  cur = crownBuf;
  buildCrown();
  cur = work;

  function fallingLeaf(cx, cy, rot) {
    const ct = Math.cos(rot), st = Math.sin(rot);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const u = dx * ct + dy * st, v = -dx * st + dy * ct;
        const d = Math.abs(u) + Math.abs(v);
        if (d <= 3.1 && d > 1.8) dot(cx + dx, cy + dy, 1);
        else if (d <= 1.8) dot(cx + dx, cy + dy, ((dx + dy) & 1) ? 2 : 1);
      }
    }
  }

  const leaves = [[38, 0.0], [56, 0.28], [98, 0.52], [116, 0.78]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 2.8;

    work.set(trunkBuf);
    for (let y = 10; y <= 102; y++) {
      const k = clamp((98 - y) / 80, 0, 1);
      const sh = Math.round(sway * k);
      for (let x = 10; x < N - 10; x++) {
        const sx = x - sh;
        if (sx < 10 || sx >= N - 10) continue;
        const v = crownBuf[y * N + sx];
        if (v) work[y * N + x] = v;
      }
    }

    for (let i = 0; i < leaves.length; i++) {
      const [bx, off] = leaves[i];
      const u = ((f / 48) + off) % 1;
      const lx = bx + Math.sin(u * Math.PI * 4 + i * 1.4) * 8.5;
      const ly = 78 + u * 56;
      if (ly <= 134 && lx >= 10 && lx <= 145) {
        fallingLeaf(lx, ly, ph * 2 + i * 1.2);
      }
    }

    for (let i = 0; i < N * N; i++) {
      const v = work[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_autumn_maple_tree_mono;
}
]);
