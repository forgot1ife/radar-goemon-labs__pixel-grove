window.pixelBatch("6981-mono",[
function(){
const marbles_shooting_ring_mono = (() => {
  // 地面の円陣ビー玉はじき　12fps・40コマ
  const N = 156;
  const PERIOD = 40;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Precompute sandy ground oval disc with chalk ring
  const gcx = 78, gcy = 81;
  for (let y = 20; y <= 140; y++) {
    for (let x = 14; x <= 142; x++) {
      // Lower dirt skirt lip for chunky tactile diorama base
      const uS = (x - gcx) / 60;
      const vS = (y - (gcy + 8)) / 44;
      const rS = uS * uS + vS * vS;
      const uT = (x - gcx) / 60;
      const vT = (y - gcy) / 42;
      const rT = uT * uT + vT * vT;

      if (rT <= 1.0) {
        const idx = y * N + x;
        if (rT > 0.91) { base[idx] = 2; continue; }
        // White chalk shooting circle inside sandy ground
        const rc = Math.hypot((x - gcx) / 36, (y - (gcy - 5)) / 24);
        if (Math.abs(rc - 1.0) < 0.095) {
          // Slight grainy chalk edge texture
          const grit = ((Math.imul(x, 73) ^ Math.imul(y, 131)) & 15) / 15;
          base[idx] = (Math.abs(rc - 1.0) > 0.072 && grit > 0.52) ? 2 : 1;
          continue;
        }
        // Subtle sand ripples + tiny gravel speckles
        let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        const rnd = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
        let density = 0.24 + uT * 0.08 + vT * 0.14;
        if (rc < 0.92) density -= 0.06;
        if (Math.abs(rc - 1.12) < 0.04) density += 0.18;
        if (rnd > 0.96) density += 0.45;
        else if (rnd < 0.04) density -= 0.18;
        base[idx] = bayer(x, y) < clamp(density, 0.06, 0.85) ? 2 : 1;
      } else if (rS <= 1.0 && y > gcy + 2) {
        const idx = y * N + x;
        if (rS > 0.88) { base[idx] = 2; continue; }
        let d = 0.60 + uS * 0.16 + vS * 0.18;
        if (((x + y) % 5 === 0) && bayer(x, y) < 0.45) d += 0.18;
        base[idx] = bayer(x, y) < clamp(d, 0.35, 0.96) ? 2 : 1;
      }
    }
  }

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) layer[yi * N + xi] = v;
  }

  function drawMarble(cx, cy, r, tone, stripeDir) {
    // Crisp dark cast ground shadow offset down-right
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const u = (dx - 2.5) / (r * 0.92);
        const v = (dy - r * 0.62) / (r * 0.42);
        if (u * u + v * v <= 1.0) {
          const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
          if (xi >= 4 && xi <= N - 5 && yi >= 4 && yi <= N - 5) {
            if (bayer(xi, yi) < 0.65) layer[yi * N + xi] = 2;
          }
        }
      }
    }

    const ir = Math.ceil(r + 2.2);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 1.9) continue;
        const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
        if (xi < 4 || xi > N - 5 || yi < 4 || yi > N - 5) continue;
        if (d > r) { layer[yi * N + xi] = 2; continue; }

        const u = dx / r, v = dy / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Upper-left key light dot product
        const lit = -0.52 * u - 0.60 * v + 0.60 * z;
        // Classic cat's-eye glass marble swirl ribbon
        const sw = Math.sin((u * Math.cos(stripeDir) + v * Math.sin(stripeDir)) * 3.6 + z * 2.2);
        let density = tone - lit * 0.44 + (sw > 0.35 ? 0.24 : sw < -0.55 ? -0.22 : 0);
        // Glossy caustic light pocket on lower-right inside glass ball
        if (Math.hypot(u - 0.28, v - 0.32) < 0.34) density -= 0.38;
        // Razor crisp specular dot on upper-left
        if (Math.hypot(u + 0.36, v + 0.38) < 0.27) {
          layer[yi * N + xi] = 1;
          continue;
        }
        // Dark rim silhouette inside glass contour
        if (d > r * 0.85) density = 0.94;
        layer[yi * N + xi] = bayer(xi, yi) < clamp(density, 0.0, 1.0) ? 2 : 1;
      }
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2);
      plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, 1);
      plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  // Target marbles resting inside chalk ring: [x, y, r, tone, swirlAngle, pushX, pushY]
  const targets = [
    [68, 63, 9.2, 0.72, 0.5, -10, -8],
    [87, 63, 9.2, 0.34, 2.0,   4, -11],
    [63, 79, 9.2, 0.52, 1.1, -13,  1],
    [81, 80, 9.2, 0.22, 2.7,   9, -5],
    [97, 77, 9.2, 0.80, 0.9,  15,  0]
  ];

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    layer.set(base);

    // Shooter marble rolls in (t=0..14), smacks cluster (t=14), scatter expands (t=14..26), settles & resets smoothly
    let roll = 0, scatter = 0;
    if (t < 14) {
      const u = t / 14;
      roll = u * u * (3 - 2 * u);
    } else if (t < 24) {
      roll = 1.0 - (t - 14) * 0.015;
      scatter = Math.sin(((t - 14) / 10) * Math.PI * 0.5);
    } else {
      const u = (t - 24) / 16;
      const ease = 0.5 + 0.5 * Math.cos(u * Math.PI);
      roll = 0.85 * ease;
      scatter = ease;
    }

    // Small target marbles (sorted top -> bottom so front overlaps back naturally)
    const sorted = targets.map(m => [
      m[0] + m[5] * scatter,
      m[1] + m[6] * scatter,
      m[2], m[3], m[4]
    ]).sort((a, b) => a[1] - b[1]);

    for (const [mx, my, mr, tone, sw] of sorted) {
      drawMarble(mx, my, mr, tone, sw + scatter * 1.4);
    }

    // Foreground big glossy blue shooter marble rolling up into the ring
    const sx = 54 + roll * 14;
    const sy = 114 - roll * 22;
    drawMarble(sx, sy, 11.4, 0.58, 0.4 + roll * 2.8);

    // Crisp comic impact starburst on collision frames
    const hitP = pulse(t, 13, 15, 17, 21);
    if (hitP > 0.15) {
      drawStar(73, 86, Math.round(8 * hitP));
      const d = 12 + Math.round((1 - hitP) * 5);
      plot(sx - d, sy - 6, 2); plot(sx - d - 2, sy - 8, 2);
      plot(sx + d, sy - 4, 2); plot(sx + d + 2, sy - 6, 2);
    }

    // Subtle sheen sparkle on resting big marble
    const sp = pulse(t, 30, 33, 35, 39);
    if (sp > 0.25) drawStar(Math.round(sx - 5), Math.round(sy - 5), Math.round(4 * sp));

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marbles_shooting_ring_mono;
},
function(){
const raindrop_water_mochi_mono = (() => {
  // 透き通る雫型の水信玄餅　12fps・45コマ
  const N = 156;
  const PERIOD = 45;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Broad angled bamboo leaf base (clear veins, crisp contour!)
  function leafBounds(x, y) {
    const dx = x - 78, dy = y - 104;
    const c = Math.cos(0.20), s = Math.sin(0.20);
    const rx = dx * c - dy * s;
    const ry = dx * s + dy * c;
    const halfLen = 64;
    if (Math.abs(rx) > halfLen) return null;
    const u = rx / halfLen;
    const w = 27 * Math.pow(1 - u * u, 0.68) * (1 - 0.12 * u);
    const spineY = -u * u * 3.5;
    const relY = ry - spineY;
    if (Math.abs(relY) > w) return null;
    return { u, v: relY / Math.max(1, w), distRim: w - Math.abs(relY), spine: Math.abs(relY) };
  }

  for (let y = 52; y <= 145; y++) {
    for (let x = 12; x <= 144; x++) {
      const idx = y * N + x;
      const lf = leafBounds(x, y);
      if (lf) {
        if (lf.distRim < 2.6 || Math.abs(lf.u) > 0.96) {
          base[idx] = 2;
        } else if (lf.spine < 1.5) {
          base[idx] = 1;
        } else {
          const vein = Math.sin(lf.u * 26 - Math.abs(lf.v) * 6.0);
          let d = 0.62 + lf.v * 0.16 + (vein < -0.55 ? 0.24 : vein > 0.65 ? -0.26 : 0);
          if (lf.v < -0.55) d -= 0.18;
          if (Math.hypot((x - 78) / 38, (y - 98) / 14) < 1.0) d += 0.20;
          base[idx] = bayer(x, y) < clamp(d, 0.10, 0.94) ? 2 : 1;
        }
      }

      // Prominent pale kinako powder pyramid on left with bold ink border
      const kx = x - 39, ky = y - 109;
      const kTop = -19 * Math.max(0, 1 - Math.pow(kx / 19, 2));
      const kBot = 7 - Math.pow(kx / 22, 2) * 3;
      if (Math.abs(kx) <= 19 && ky >= kTop && ky <= kBot) {
        const edge = Math.min(Math.abs(ky - kTop), 19 - Math.abs(kx), kBot - ky);
        if (edge < 2.4) base[idx] = 2;
        else {
          let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
          h = Math.imul(h ^ (h >>> 13), 1274126177);
          const grain = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
          let d = 0.10 + Math.max(0, (kx + 4) / 22) * 0.22 + (ky + 14) * 0.012 + (grain > 0.88 ? 0.22 : 0);
          base[idx] = bayer(x, y) < clamp(d, 0.02, 0.56) ? 2 : 1;
        }
      }

      // Glossy dark kuromitsu brown sugar syrup puddle on right with bright rim meniscus
      const sx = (x - 117) / 17, sy = (y - 102) / 9.5;
      const sr = sx * sx + sy * sy;
      if (sr <= 1.0) {
        if (sr > 0.78) base[idx] = 2;
        else if (sr > 0.65 && (sx < -0.1 || sy < -0.1)) base[idx] = 1;
        else if (Math.hypot(sx + 0.30, sy + 0.30) < 0.26) base[idx] = 1;
        else base[idx] = bayer(x, y) < 0.90 ? 2 : 1;
      }
    }
  }

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi <= N - 7 && yi >= 6 && yi <= N - 7) layer[yi * N + xi] = v;
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2);
      plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, 1);
      plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const phase = (t / PERIOD) * Math.PI * 2;
    const jiggle = Math.sin(phase * 2) * 0.055 + Math.sin(phase * 3) * 0.022;
    const lean = Math.sin(phase) * 3.0;
    const rx = 40 * (1 + jiggle);
    const ry = 35 * (1 - jiggle * 0.85);
    const dcx = 79;
    const dcy = 70 + (35 - ry) * 0.8;

    layer.set(base);

    // Crystal water dome resting cleanly over the center bamboo leaf
    for (let y = Math.floor(dcy - ry - 4); y <= Math.ceil(dcy + ry + 4); y++) {
      for (let x = Math.floor(dcx - rx - 6); x <= Math.ceil(dcx + rx + 6); x++) {
        const vRaw = (y - dcy) / ry;
        const shift = vRaw < 0 ? lean * (-vRaw) : 0;
        const u = (x - (dcx + shift)) / rx;
        const vShape = vRaw > 0 ? vRaw * 1.12 : vRaw;
        const r = Math.hypot(u, vShape);
        if (r > 1.07) continue;
        const idx = y * N + x;

        if (r > 0.94) { layer[idx] = 2; continue; }

        let col = 1;
        // Refracted bamboo leaf contour & faint curved veins seen inside lower crystal half!
        if (vShape > 0.02) {
          const refY = y + Math.round((0.55 - vShape) * 18);
          const lf = leafBounds(x + Math.round(u * 12), refY);
          const dBand = (vShape - 0.02) * 0.42;
          const vein = lf ? Math.sin(lf.u * 22 - Math.abs(lf.v) * 5) : 0;
          let dens = dBand + (lf && lf.spine < 2.2 ? -0.25 : 0) + (vein < -0.5 && lf ? 0.22 : 0);
          if (Math.hypot(u * 1.1, (vShape - 0.65) * 2.2) < 0.56) dens -= 0.34;
          col = bayer(x, y) < clamp(dens, 0.0, 0.64) ? 2 : 1;
        } else if (r > 0.78 && u > -0.05) {
          col = bayer(x, y) < 0.26 ? 2 : 1;
        }

        if (vShape > 0.74 && r > 0.72 && r < 0.90) col = bayer(x, y) < 0.78 ? 2 : 1;
        if (r > 0.80 && r < 0.86 && u < -0.1 && vShape < 0.15) col = 2;

        // Bold crisp specular highlights giving unmistakable wet glass/jelly feel
        const hl = Math.hypot((u + 0.36 + lean * 0.004) * 1.05, (vShape + 0.38) * 1.45);
        if (hl < 0.36 && r < 0.80) col = 1;
        if (u > 0.30 && vShape < -0.18 && r > 0.72 && r < 0.86) col = 1;
        if (Math.abs(vShape - 0.40) < 0.045 && Math.abs(u + 0.04) < 0.50) col = 1;

        layer[idx] = col;
      }
    }

    // Scattered tiny stray kinako specks
    plot(24, 111, 2); plot(29, 117, 2); plot(52, 117, 2);

    const s1 = pulse(t, 4, 9, 13, 20);
    const s2 = pulse(t, 20, 25, 29, 36);
    const s3 = pulse(t, 33, 37, 40, 44);
    if (s1 > 0.2) drawStar(60 + Math.round(lean * 0.5), 49, Math.round(7 * s1));
    if (s2 > 0.2) drawStar(105 + Math.round(lean * 0.4), 57, Math.round(6 * s2));
    if (s3 > 0.2) drawStar(79, 88, Math.round(5 * s3));

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raindrop_water_mochi_mono;
},
function(){
const caption_language_bubble_mono = (() => {
  // 多言語切替を示す二重吹き出しUI　12fps・44コマ
  const N = 156;
  const PERIOD = 44;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N * N);
  const outline = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function roundedRectSDF(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function pointInTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
    const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
    return !(hasNeg && hasPos);
  }

  function drawRoundedBubble(cx, cy, hw, hh, rad, tailPts, toneBase, isDarkFront) {
    const minX = Math.max(5, Math.floor(cx - hw - 10));
    const maxX = Math.min(N - 6, Math.ceil(cx + hw + 10));
    const minY = Math.max(5, Math.floor(cy - hh - 10));
    const maxY = Math.min(N - 6, Math.ceil(cy + hh + 24));

    // Pass 1: filled silhouette & halftone shade (distinct tonal separation between back & front bubbles!)
    const localMask = new Uint8Array(N * N);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dBox = roundedRectSDF(x, y, cx, cy, hw, hh, rad);
        const inTail = pointInTri(x, y, tailPts[0][0], tailPts[0][1], tailPts[1][0], tailPts[1][1], tailPts[2][0], tailPts[2][1]);
        if (dBox <= 0 || inTail) {
          localMask[y * N + x] = 1;
        }
      }
    }

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const idx = y * N + x;
        if (!localMask[idx]) continue;

        // Thick crisp ink border hugging bubble perimeter
        let rimDist = 0;
        for (let r = 1; r <= 3; r++) {
          if (!localMask[idx - r] || !localMask[idx + r] || !localMask[idx - r * N] || !localMask[idx + r * N]) {
            rimDist = r; break;
          }
        }
        if (rimDist > 0 && rimDist <= 2) { layer[idx] = 2; continue; }

        const u = (x - cx) / hw;
        const v = (y - cy) / hh;
        // Crisp 3D glossy bubble bevel: bright top-left highlight stripe, darker bottom lip
        let density = toneBase + v * 0.24 + u * 0.12;
        if (v < -0.62 && Math.abs(u) < 0.78) {
          layer[idx] = isDarkFront ? (bayer(x, y) < 0.18 ? 2 : 1) : 1;
          continue;
        }
        if (v > 0.62) density += 0.22;
        layer[idx] = bayer(x, y) < clamp(density, 0.0, 0.96) ? 2 : 1;
      }
    }

    // Abstract UI bars/dots ONLY — ZERO text or characters!
    if (!isDarkFront) {
      // Back light-toned green bubble: two sleek white horizontal placeholder bars with crisp ink outlines
      const bars = [
        [cx - 19, cy - 8, 38, 6],
        [cx - 19, cy + 6, 26, 6]
      ];
      for (const [bx, by, bw, bh] of bars) {
        for (let y = Math.round(by - 2); y <= Math.round(by + bh + 2); y++) {
          for (let x = Math.round(bx - 2); x <= Math.round(bx + bw + 2); x++) {
            const d = roundedRectSDF(x, y, bx + bw / 2, by + bh / 2, bw / 2, bh / 2, 2.5);
            if (d <= 0) layer[y * N + x] = 1;
            else if (d <= 1.6) layer[y * N + x] = 2;
          }
        }
      }
    } else {
      // Front dark-toned blue bubble: three crisp bold white indicator dots (abstract ellipsis)
      const dots = [-15, 0, 15];
      for (const ox of dots) {
        const dx0 = cx + ox, dy0 = cy - 1;
        for (let dy = -7; dy <= 7; dy++) {
          for (let dx = -7; dx <= 7; dx++) {
            const d = Math.hypot(dx, dy);
            const xi = Math.round(dx0 + dx), yi = Math.round(dy0 + dy);
            if (d <= 4.6) layer[yi * N + xi] = 1;
            else if (d <= 6.2) layer[yi * N + xi] = 2;
          }
        }
      }
    }
  }

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) layer[yi * N + xi] = v;
  }

  function drawLine(x0, y0, x1, y1, v, r) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r) plot(px + dx, py + dy, v);
        }
      }
    }
  }

  // Crisp glowing leap arrow traveling smoothly from left bubble toward right bubble
  function drawLeapArrow(x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const map = (lx, ly) => [x + lx * c - ly * s, y + lx * s + ly * c];
    const pTail = map(-10, 0);
    const pMid  = map(2, 0);
    const pTip  = map(11, 0);
    const pTop  = map(2, -7);
    const pBot  = map(2, 7);

    // Bold black halo outline
    drawLine(pTail[0], pTail[1], pMid[0], pMid[1], 2, 4.0);
    drawLine(pMid[0], pMid[1], pTip[0], pTip[1], 2, 3.6);
    drawLine(pTop[0], pTop[1], pTip[0], pTip[1], 2, 3.2);
    drawLine(pBot[0], pBot[1], pTip[0], pTip[1], 2, 3.2);
    // Crisp bright white interior
    drawLine(pTail[0], pTail[1], pMid[0], pMid[1], 1, 2.0);
    drawLine(pMid[0], pMid[1], pTip[0], pTip[1], 1, 1.8);
    drawLine(pTop[0], pTop[1], pTip[0], pTip[1], 1, 1.5);
    drawLine(pBot[0], pBot[1], pTip[0], pTip[1], 1, 1.5);
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2);
      plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, 1);
      plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  function reinforceOutline() {
    outline.fill(0);
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (layer[i] !== 0) continue;
        let hit = false;
        for (let dy = -1; dy <= 1 && !hit; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (layer[(y + dy) * N + (x + dx)] !== 0) { hit = true; break; }
          }
        }
        if (hit) outline[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (outline[i]) layer[i] = 2;
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const phase = (t / PERIOD) * Math.PI * 2;
    // Alternating gentle pop/bounce between left and right bubbles
    const bobLeft = Math.sin(phase) * 5.0;
    const bobRight = Math.sin(phase + Math.PI) * 5.0;

    layer.fill(0);

    // 1. Back-right lighter bubble (high-contrast airy halftone 0.24)
    const rx = 100, ry = 63 + bobRight;
    drawRoundedBubble(
      rx, ry, 34, 24, 10,
      [[rx + 12, ry + 20], [rx + 26, ry + 19], [rx + 28, ry + 36]],
      0.24, false
    );

    // 2. Front-left darker bubble (rich halftone 0.68 with crisp white highlight rim & 3 white dots)
    const lx = 57, ly = 89 + bobLeft;
    drawRoundedBubble(
      lx, ly, 36, 25, 10,
      [[lx - 24, ly + 20], [lx - 8, ly + 20], [lx - 28, ly + 38]],
      0.66, true
    );

    // 3. Smooth leaping light arrow arcing from left top toward right bubble
    const u = (t / PERIOD);
    const ax = 36 + u * 66;
    const ay = 47 - Math.sin(u * Math.PI) * 20;
    const ang = -0.35 + u * 0.72;
    // Dotted trailing arc sparks behind arrow
    for (let k = 1; k <= 3; k++) {
      const pu = u - k * 0.08;
      if (pu > 0.02 && pu < 0.96) {
        const tx = 36 + pu * 66;
        const ty = 47 - Math.sin(pu * Math.PI) * 20;
        drawLine(tx, ty, tx + 0.5, ty + 0.5, 2, 2.2 - k * 0.3);
        plot(tx, ty, 1);
      }
    }
    drawLeapArrow(ax, ay, ang);

    // Tiny accent sparkle popping near opposite corners
    const s1 = Math.max(0, Math.sin(phase));
    const s2 = Math.max(0, Math.sin(phase + Math.PI));
    if (s1 > 0.45) drawStar(26, Math.round(52 + bobLeft * 0.4), Math.round(6 * s1));
    if (s2 > 0.45) drawStar(132, Math.round(35 + bobRight * 0.4), Math.round(5 * s2));

    reinforceOutline();

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return caption_language_bubble_mono;
},
function(){
const curved_wooden_screen_mono = (() => {
  // 波打つ木格子の曲面板仕切り　12fps・43コマ
  const N = 156;
  const PERIOD = 43;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const slatU = new Float32Array(N * N);
  const slatMask = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Graceful S-wave top & bottom rails in 3/4 view matching 16bit
  function curveTopY(u) {
    // Left starts medium-high, dips gently near center-left, swells upward near right crest
    return 35 - Math.cos(u * Math.PI * 2.1 - 0.35) * 11 - u * 5;
  }
  function curveBotY(u) {
    return 121 - Math.cos(u * Math.PI * 2.1 - 0.35) * 11 - u * 2;
  }
  // Surface normal tangent slope controls light/dark shading across S-wave!
  function curveSlope(u) {
    return Math.sin(u * Math.PI * 2.1 - 0.35) * 1.15;
  }

  const xLeft = 22, xRight = 134;
  const numSlats = 19;

  // Precompute static wooden frame, sturdy corner feet, and 19 slatted vertical wood rods
  for (let y = 16; y <= 142; y++) {
    for (let x = 16; x <= 140; x++) {
      const idx = y * N + x;
      if (x < xLeft || x > xRight) continue;
      const u = (x - xLeft) / (xRight - xLeft);
      const yTop = curveTopY(u);
      const yBot = curveBotY(u);
      const slope = curveSlope(u);

      // Sturdy dark wooden feet underneath curved bottom rail
      const inFootL = (x >= 28 && x <= 42 && y >= yBot + 4 && y <= yBot + 14);
      const inFootR = (x >= 96 && x <= 112 && y >= yBot + 4 && y <= yBot + 13);
      if (inFootL || inFootR) {
        const edge = inFootL
          ? (x <= 30 || x >= 40 || y >= yBot + 12)
          : (x <= 98 || x >= 110 || y >= yBot + 11);
        base[idx] = edge ? 2 : (bayer(x, y) < 0.72 + (x > 96 ? 0.12 : 0) ? 2 : 1);
        continue;
      }

      // Outer curved left/right thick wooden side stiles
      if (x < xLeft + 5 || x > xRight - 5) {
        if (y >= yTop - 3 && y <= yBot + 7) {
          const isRim = x <= xLeft + 2 || x >= xRight - 2 || y <= yTop - 1 || y >= yBot + 5;
          base[idx] = isRim ? 2 : (bayer(x, y) < (x < 78 ? 0.34 : 0.72) ? 2 : 1);
        }
        continue;
      }

      // Curved thick top rail lip
      if (y >= yTop - 4 && y <= yTop + 6) {
        const isEdge = y <= yTop - 2 || y >= yTop + 4;
        if (isEdge) base[idx] = 2;
        else {
          let d = 0.24 - slope * 0.22 + ((y - yTop) > 1 ? 0.26 : -0.10);
          base[idx] = bayer(x, y) < clamp(d, 0.04, 0.85) ? 2 : 1;
          slatMask[idx] = 1;
          slatU[idx] = u;
        }
        continue;
      }

      // Curved thick bottom rail plinth
      if (y >= yBot - 4 && y <= yBot + 7) {
        const isEdge = y <= yBot - 2 || y >= yBot + 5;
        if (isEdge) base[idx] = 2;
        else {
          let d = 0.38 - slope * 0.22 + ((y - yBot) > 1 ? 0.24 : -0.05);
          base[idx] = bayer(x, y) < clamp(d, 0.10, 0.90) ? 2 : 1;
          slatMask[idx] = 1;
          slatU[idx] = u;
        }
        continue;
      }

      // Slender vertical curved wood slats between top & bottom rails
      if (y > yTop + 6 && y < yBot - 4) {
        const slatPos = u * numSlats;
        const frac = slatPos - Math.floor(slatPos);
        // Dark narrow air-gap seam between vertical slats
        if (frac < 0.20 || frac > 0.86) {
          base[idx] = 2;
          continue;
        }
        const grain = Math.sin(y * 0.28 + Math.floor(slatPos) * 2.1) * 0.10;
        const slatShade = (frac > 0.65 ? 0.18 : frac < 0.36 ? -0.14 : 0);
        // Light angle across the S-wave curve creates natural sculptural light/shadow folds!
        let d = 0.38 - slope * 0.28 + slatShade + grain;
        // Soft ambient shadow tuck right under top rail & above bottom rail
        if (y < yTop + 14) d += (yTop + 14 - y) * 0.035;
        if (y > yBot - 12) d += (y - (yBot - 12)) * 0.032;
        base[idx] = bayer(x, y) < clamp(d, 0.06, 0.92) ? 2 : 1;
        slatMask[idx] = 1;
        slatU[idx] = u;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    // Traveling diagonal sunlight highlight band sweeps smoothly left-to-right across the curved wood slats
    const sweep = -0.25 + (t / PERIOD) * 1.5;

    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      if (v === 0) { out[i] = 0; continue; }
      let col = v === 2 ? BLACK : WHITE;
      if (slatMask[i]) {
        const y = (i / N) | 0;
        const u = slatU[i];
        const band = Math.abs((u - sweep) - (y - 78) * 0.0022);
        if (band < 0.09) {
          // Crisp gleaming woodgrain sheen opening up bright white wood face
          const keepInk = bayer((i % N), y) < (band / 0.09) * 0.45;
          if (!keepInk) col = WHITE;
        }
      }
      out[i] = col;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curved_wooden_screen_mono;
},
function(){
const metal_book_daruma_pin_mono = (() => {
  // 厚みのある本を挟む大口クリップ　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N * N);
  const outline = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) layer[yi * N + xi] = v;
  }

  function roundedRectSDF(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2);
      plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, 1);
      plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  function reinforceOutline() {
    outline.fill(0);
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (layer[i] !== 0) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4.5 && layer[(y + dy) * N + (x + dx)] !== 0) {
              hit = true; break;
            }
          }
        }
        if (hit) outline[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (outline[i]) layer[i] = 2;
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    // Mouth chomp cycle: rests closed, opens smoothly t=10..20, snaps shut t=26..30 with tiny rebound
    let open = 0;
    if (t >= 10 && t < 18) open = Math.sin(((t - 10) / 8) * Math.PI * 0.5);
    else if (t >= 18 && t < 25) open = 1.0;
    else if (t >= 25 && t < 30) open = 1.0 - (t - 25) / 5;
    else if (t >= 30 && t < 34) open = Math.sin((t - 30) * 1.6) * 0.10;

    const jawDrop = open * 9.0;
    const handleDrop = open * 3.0;
    const sheenX = 24 + (t / PERIOD) * 112;

    layer.fill(0);
    const cx = 78;

    // 1. Rear painted fan handle tab (upper rounded bulldog tab with crisp round punched hanging hole)
    const tabCY = 47 + handleDrop;
    for (let y = Math.floor(tabCY - 30); y <= Math.ceil(tabCY + 24); y++) {
      for (let x = 44; x <= 112; x++) {
        // Fan dome wider at base, gracefully rounded crown at top
        const u = (x - cx) / 31;
        const v = (y - (tabCY + 14)) / 42;
        const rFan = Math.hypot(u * (v < -0.25 ? 1.08 : 0.92), v + 0.14);
        if (rFan > 0.94 || y > tabCY + 22) continue;
        // Punched circular hanging hole
        const hDist = Math.hypot(x - cx, y - (tabCY - 8));
        if (hDist < 7.2) continue;
        const idx = y * N + x;
        // Dark ink rim around punched hole & outer edge
        if (hDist < 9.6 || rFan > 0.86) { layer[idx] = 2; continue; }
        // Rich red enameled painted metal halftone (distinct dark-mid tone with crisp top sheen)
        let d = 0.62 + u * 0.18 + v * 0.20;
        if (y < tabCY - 12 && u < 0.2) d -= 0.34;
        if (Math.abs(x - sheenX) < 6) d -= 0.28;
        layer[idx] = bayer(x, y) < clamp(d, 0.08, 0.94) ? 2 : 1;
      }
    }

    // 2. Broad metallic lower/back jaw mouth visible when clip opens
    const mouthBotY = 121 + jawDrop;
    for (let y = 96; y <= Math.ceil(mouthBotY + 9); y++) {
      for (let x = 30; x <= 126; x++) {
        const taper = clamp((y - 96) / 30, 0, 1);
        const hw = 39 + taper * 9;
        if (Math.abs(x - cx) > hw) continue;
        if (y > mouthBotY + 7) continue;
        const idx = y * N + x;
        if (y >= mouthBotY + 5 || Math.abs(x - cx) > hw - 2.2) { layer[idx] = 2; continue; }
        if (y >= mouthBotY - 1) {
          // Gleaming rolled bottom metal lip
          layer[idx] = bayer(x, y) < (x > 90 ? 0.32 : 0.08) ? 2 : 1;
        } else {
          // Deep shaded mouth cavity inside open jaws
          layer[idx] = bayer(x, y) < 0.88 ? 2 : 1;
        }
      }
    }

    // 3. Central cylindrical brushed chrome spring barrel with coiled side loops
    const barrelY = 79 + handleDrop * 0.5;
    for (let y = Math.floor(barrelY - 11); y <= Math.ceil(barrelY + 11); y++) {
      for (let x = 33; x <= 123; x++) {
        const d = roundedRectSDF(x, y, cx, barrelY, 43, 9.5, 6);
        if (d > 0) continue;
        const idx = y * N + x;
        if (d > -2.0) { layer[idx] = 2; continue; }
        const v = (y - barrelY) / 9.5;
        // High-contrast cylindrical chrome reflection
        let dens = 0.24 + Math.abs(v + 0.32) * 0.58;
        if (v < -0.15 && v > -0.62) dens = 0.02;
        if (Math.abs(v - 0.16) < 0.18) dens = 0.82;
        // Side spring coil grooves
        if (Math.abs(x - cx) > 29 && ((x + (y >> 1)) % 4 === 0)) dens = 0.92;
        if (Math.abs(x - sheenX) < 7) dens -= 0.35;
        layer[idx] = bayer(x, y) < clamp(dens, 0.0, 0.98) ? 2 : 1;
      }
    }

    // 4. Front broad red enameled jaw face curving toward the viewer
    const frontTopY = 89 + handleDrop * 0.4;
    const frontBotY = 123 - jawDrop * 0.15;
    for (let y = Math.floor(frontTopY); y <= Math.ceil(frontBotY); y++) {
      const uY = (y - frontTopY) / Math.max(1, frontBotY - frontTopY);
      const hw = 39 + Math.sin(uY * Math.PI * 0.65) * 10;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const edgeX = hw - Math.abs(x - cx);
        const idx = y * N + x;
        if (edgeX < 2.2 || y <= frontTopY + 1.5 || y >= frontBotY - 1.5) {
          layer[idx] = 2;
          continue;
        }
        // Rich glossy red curved face with crisp white front bevel highlight ribbon
        const u = (x - cx) / hw;
        let dens = 0.50 + u * 0.18 + uY * 0.16;
        // Prominent horizontal glossy specular stripe near lower curved bend
        if (uY > 0.62 && uY < 0.78 && Math.abs(u) < 0.86) {
          layer[idx] = (Math.abs(u + 0.05) < 0.62) ? 1 : (bayer(x, y) < 0.25 ? 2 : 1);
          continue;
        }
        // Crisp pale rolled metal lip edge across front mouth
        if (uY > 0.85) {
          dens = 0.14 + Math.max(0, u) * 0.22;
        }
        // Subtle recessed grip rib ridges along middle face
        if (uY > 0.22 && uY < 0.42 && Math.abs(u) < 0.78 && (y % 4 === 0)) dens += 0.20;
        if (Math.abs(x - sheenX) < 7) dens -= 0.28;
        layer[idx] = bayer(x, y) < clamp(dens, 0.04, 0.94) ? 2 : 1;
      }
    }

    // Crisp outer ink outline
    reinforceOutline();

    // Gleaming star sparkle across chrome spring barrel & lower lip
    const p1 = pulse(t, 6, 10, 14, 20);
    const p2 = pulse(t, 28, 32, 36, 42);
    if (p1 > 0.2) drawStar(53, Math.round(barrelY - 4), Math.round(6 * p1));
    if (p2 > 0.2) drawStar(99, Math.round(frontBotY - 8), Math.round(6 * p2));

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return metal_book_daruma_pin_mono;
},
function(){
const cactus_blossom_golem_mono = (() => {
  // 頭の花が咲く丸いサボテン小人　12fps・38コマ
  const N = 156;
  const PERIOD = 38;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N * N);
  const outline = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) layer[yi * N + xi] = v;
  }

  function fillEllipse(cx, cy, rx, ry, shadeFn) {
    const x0 = Math.max(4, Math.floor(cx - rx) - 1);
    const x1 = Math.min(N - 5, Math.ceil(cx + rx) + 1);
    const y0 = Math.max(4, Math.floor(cy - ry) - 1);
    const y1 = Math.min(N - 5, Math.ceil(cy + ry) + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) layer[y * N + x] = shadeFn(x, y, u, v);
      }
    }
  }

  function drawLine(x0, y0, x1, y1, val) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, val);
    }
  }

  function reinforceOutline() {
    outline.fill(0);
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (layer[i] !== 0) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4.5 && layer[(y + dy) * N + (x + dx)] !== 0) {
              hit = true; break;
            }
          }
        }
        if (hit) outline[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (outline[i]) layer[i] = 2;
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const phase = (t / PERIOD) * Math.PI * 2;
    // Energetic bouncy hop with squash & stretch on landing
    const hopWave = Math.sin(phase);
    const hop = Math.max(0, hopWave) * 9.0;
    const squash = hopWave < 0 ? -hopWave * 0.085 : 0;
    const stretch = hopWave > 0 ? Math.sin(hopWave * Math.PI) * 0.06 : 0;
    const sx = 1.0 + squash - stretch * 0.4;
    const sy = 1.0 - squash + stretch;
    const swayFlower = Math.sin(phase * 1.0 - 0.5) * 3.8;
    const armBob = Math.sin(phase * 2) * 3.2;

    const cx = 78;
    const bodyCY = 89 - hop + squash * 16;

    layer.fill(0);

    // Subtle soft ground shadow ellipse beneath jumping cactus golem
    const shScale = 1.0 - hop * 0.025;
    for (let y = 128; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const u = (x - cx) / (28 * shScale);
        const v = (y - 135) / (5.5 * shScale);
        if (u * u + v * v <= 1.0 && bayer(x, y) < 0.45 * shScale) layer[y * N + x] = 2;
      }
    }

    // 1. Short chunky stubby feet
    const footLOff = hopWave > 0.2 ? -3 : 0;
    const footROff = hopWave > 0.2 ? 3 : 0;
    fillEllipse(cx - 16, 125 - hop * 0.65 + footLOff, 11.5, 8.2, (x, y, u, v) => {
      if (u * u + v * v > 0.72) return 2;
      return bayer(x, y) < clamp(0.72 + v * 0.22 + u * 0.14, 0.35, 0.96) ? 2 : 1;
    });
    fillEllipse(cx + 16, 125 - hop * 0.65 - footROff * 0.3, 11.5, 8.2, (x, y, u, v) => {
      if (u * u + v * v > 0.72) return 2;
      return bayer(x, y) < clamp(0.78 + v * 0.20 + u * 0.12, 0.45, 0.98) ? 2 : 1;
    });

    // 2. Cute stubby cactus side arms waving rhythmically
    const rxArm = 13.5, ryArm = 10.5;
    fillEllipse(cx - 42 * sx, bodyCY - 2 + armBob, rxArm, ryArm, (x, y, u, v) => {
      if (u * u + v * v > 0.76) return 2;
      const d = 0.56 + u * 0.18 + v * 0.24;
      if (u < -0.3 && v < -0.2) return bayer(x, y) < 0.18 ? 2 : 1;
      return bayer(x, y) < clamp(d, 0.15, 0.94) ? 2 : 1;
    });
    fillEllipse(cx + 42 * sx, bodyCY - 2 - armBob, rxArm, ryArm, (x, y, u, v) => {
      if (u * u + v * v > 0.76) return 2;
      const d = 0.68 + u * 0.18 + v * 0.22;
      return bayer(x, y) < clamp(d, 0.25, 0.96) ? 2 : 1;
    });

    // 3. Plump spherical vertically ribbed cactus body
    const rx = 37 * sx, ry = 35 * sy;
    fillEllipse(cx, bodyCY, rx, ry, (x, y, u, v) => {
      const r2 = u * u + v * v;
      if (r2 > 0.88) return 2;
      // Curved vertical cactus ribs converging toward poles
      const ribCoord = u / Math.max(0.45, Math.sqrt(Math.max(0.1, 1 - v * v * 0.72)));
      const ribSin = Math.sin(ribCoord * Math.PI * 2.5);
      // Dark engraved vertical grooves between ribs
      if (Math.abs(ribSin) > 0.94 && Math.abs(u) < 0.82 && Math.abs(v) < 0.84) return 2;
      const lit = -0.45 * u - 0.52 * v + 0.68 * Math.sqrt(Math.max(0, 1 - r2));
      let dens = 0.64 - lit * 0.34 + (ribSin > 0.45 ? 0.12 : ribSin < -0.45 ? -0.10 : 0);
      // Bright highlight on upper-left ribs
      if (u < -0.18 && v < -0.10 && ribSin < 0.1) dens -= 0.22;
      // Lower shadow under belly
      if (v > 0.52) dens += 0.24;
      return bayer(x, y) < clamp(dens, 0.12, 0.96) ? 2 : 1;
    });

    // Tiny crisp white cactus spine ticks sprouting along vertical ribs & silhouette
    const spineCoords = [
      [-26, -12], [-27, 6], [-13, -20], [-14, 15],
      [14, -20], [15, 16], [27, -10], [28, 7],
      [-49, -6 + armBob], [49, -6 - armBob]
    ];
    for (const [ox, oy] of spineCoords) {
      const px = cx + ox * sx, py = bodyCY + oy * sy;
      plot(px, py, 1);
      plot(px + (ox < 0 ? -2 : 2), py - 2, 1);
      plot(px + (ox < 0 ? -2 : 2), py - 1, 2);
    }

    // 4. Cute face: bright black glossy eyes with tiny white twinkle dots + smiling mouth + blush stipples
    const eyeY = bodyCY - 2;
    for (const side of [-1, 1]) {
      const ex = cx + side * 14, ey = eyeY;
      fillEllipse(ex, ey, 4.4, 5.2, () => 2);
      plot(ex - 1, ey - 2, 1);
      plot(ex - 1, ey - 1, 1);
      plot(ex + 1, ey + 2, 1);
      // Subtle cute cheek blush stipple
      const bx = cx + side * 21, by = eyeY + 6;
      plot(bx - 1, by, 1); plot(bx + 1, by, 1); plot(bx, by + 1, 1);
    }
    // Cheerful curved smile mouth
    for (let dx = -6; dx <= 6; dx++) {
      const my = eyeY + 8 + Math.round((1 - (dx * dx) / 36) * 3);
      plot(cx + dx, my, 2);
      plot(cx + dx, my + 1, 2);
    }

    // 5. Lush vibrant crown blossom flower on top of head (bright light-mid petals contrasting against dark green body!)
    const fcx = cx + swayFlower;
    const fcy = bodyCY - ry - 11;
    const petals = 5;
    for (let p = 0; p < petals; p++) {
      const ang = (p / petals) * Math.PI * 2 - Math.PI / 2 + swayFlower * 0.04;
      const pcx = fcx + Math.cos(ang) * 14.5;
      const pcy = fcy + Math.sin(ang) * 10.5;
      fillEllipse(pcx, pcy, 11.5, 9.8, (x, y, u, v) => {
        const d2 = u * u + v * v;
        if (d2 > 0.78) return 2;
        // Delicate radial petal woodcut hatching lines
        const pa = Math.atan2(y - fcy, x - fcx);
        const vein = Math.sin(pa * 26);
        let dens = 0.16 + (v > 0.15 ? 0.20 : 0) + (vein < -0.5 ? 0.22 : 0);
        if (p === 0 || p === 4) dens -= 0.06;
        return bayer(x, y) < clamp(dens, 0.04, 0.72) ? 2 : 1;
      });
    }
    // Crisp dark blossom inner rim + dotted white yellow stamen core
    fillEllipse(fcx, fcy, 8.2, 6.4, (x, y, u, v) => {
      const d2 = u * u + v * v;
      if (d2 > 0.72) return 2;
      return bayer(x, y) < 0.24 ? 2 : 1;
    });
    plot(fcx - 3, fcy - 1, 2); plot(fcx + 2, fcy - 2, 2); plot(fcx, fcy + 1, 2);

    // Bold crisp woodcut outer ink contour
    reinforceOutline();

    // Cheerful hop motion lines under feet when airborne
    if (hop > 4.5) {
      drawLine(cx - 28, 130, cx - 22, 133, 2);
      drawLine(cx + 28, 130, cx + 22, 133, 2);
    }

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cactus_blossom_golem_mono;
},
function(){
const melon_ball_fizz_glass_mono = (() => {
  // 丸メロン球が浮かぶメロンフィズ　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Highball glass tapered profile helper
  function glassHalfW(y) {
    const u = clamp((y - 38) / 100, 0, 1);
    return 35 - u * 7.5;
  }

  // Precompute clear glass silhouette walls & heavy thick crystal base
  for (let y = 36; y <= 142; y++) {
    const hw = glassHalfW(y);
    for (let x = Math.floor(78 - hw - 3); x <= Math.ceil(78 + hw + 3); x++) {
      const dx = Math.abs(x - 78);
      if (dx > hw + 2.2) continue;
      const idx = y * N + x;
      if (dx > hw - 0.5 || y >= 139) {
        base[idx] = 2;
      } else if (y >= 127) {
        // Thick clear heavy glass bottom block with refracted inner oval sheen
        const u = (x - 78) / hw;
        const v = (y - 127) / 12;
        if (y === 127) base[idx] = 2;
        else if (Math.abs(u) < 0.72 && v < 0.52) base[idx] = 1;
        else base[idx] = bayer(x, y) < (0.28 + Math.abs(u) * 0.42 + v * 0.25) ? 2 : 1;
      } else if (dx > hw - 3.6) {
        // Crisp thick clear glass side walls (left bright highlight, right cool shade)
        base[idx] = (x < 78) ? 1 : (bayer(x, y) < 0.24 ? 2 : 1);
      } else {
        // Green melon soda liquid fill inside glass
        const u = (x - 78) / (hw - 3.6);
        const v = (y - 44) / 83;
        let dens = 0.50 + v * 0.16 + u * 0.12;
        // Bright airy fizzy white foam layer right at top rim
        if (y < 51) dens = 0.10 + (y - 44) * 0.04;
        // Subtle vertical specular glass reflection band along left inner wall
        if (u > -0.82 && u < -0.58) dens -= 0.36;
        // Subtle shadow refraction on far right glass flank
        if (u > 0.72) dens += 0.24;
        base[idx] = bayer(x, y) < clamp(dens, 0.0, 0.94) ? 2 : 1;
      }
    }
  }

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) layer[yi * N + xi] = v;
  }

  function drawIceCube(cx, cy, size, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const ir = Math.ceil(size + 2);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const lx = dx * c + dy * s;
        const ly = -dx * s + dy * c;
        const ad = Math.max(Math.abs(lx), Math.abs(ly));
        if (ad > size + 1.5) continue;
        const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
        if (xi < 46 || xi > 110 || yi < 48 || yi > 125) continue;
        if (ad > size) { layer[yi * N + xi] = 2; continue; }
        // Translucent bright ice cube: crisp white top/left facets, light stippled lower-right bevel
        let d = (lx + ly) > size * 0.35 ? 0.30 : 0.04;
        if (lx < -size * 0.55 || ly < -size * 0.55) d = 0.0;
        layer[yi * N + xi] = bayer(xi, yi) < d ? 2 : 1;
      }
    }
  }

  function drawMelonBall(cx, cy, r) {
    const ir = Math.ceil(r + 2.5);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 2.2) continue;
        const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
        if (xi < 4 || xi > N - 5 || yi < 4 || yi > N - 5) continue;
        if (d > r) { layer[yi * N + xi] = 2; continue; }
        const u = dx / r, v = dy / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = -0.50 * u - 0.58 * v + 0.64 * z;
        // Succulent pale orange-gold scooped melon ball stipple grain
        let h = Math.imul(xi, 73856093) ^ Math.imul(yi, 19349663);
        const speck = ((h >>> 0) % 100) / 100;
        let dens = 0.24 - lit * 0.24 + (speck > 0.88 ? 0.16 : 0);
        if (Math.hypot(u + 0.36, v + 0.38) < 0.24) {
          layer[yi * N + xi] = 1;
          continue;
        }
        if (v > 0.55) dens += 0.24;
        layer[yi * N + xi] = bayer(xi, yi) < clamp(dens, 0.02, 0.85) ? 2 : 1;
      }
    }
  }

  function drawBubble(cx, cy, r) {
    const ir = Math.ceil(r + 1);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
        if (xi < 45 || xi > 111 || yi < 44 || yi > 125) continue;
        if (d <= r - 0.6) plot(xi, yi, 1);
        else if (d <= r + 0.7) plot(xi, yi, 2);
      }
    }
  }

  function drawStar(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2);
      plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, 1);
      plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  const bubbles = [
    { x: 60, y0: 120, speed: 1, r: 2.2, ph: 0 },
    { x: 75, y0: 122, speed: 1, r: 2.8, ph: 14 },
    { x: 92, y0: 118, speed: 1, r: 2.0, ph: 26 },
    { x: 67, y0: 116, speed: 2, r: 1.8, ph: 8 },
    { x: 86, y0: 121, speed: 2, r: 1.9, ph: 32 },
    { x: 54, y0: 114, speed: 1, r: 1.6, ph: 38 },
    { x: 98, y0: 122, speed: 1, r: 2.3, ph: 20 }
  ];

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const phase = (t / PERIOD) * Math.PI * 2;

    layer.set(base);

    // 1. Floating translucent ice cubes swaying subtly inside green melon soda
    drawIceCube(65, 72 + Math.sin(phase) * 2.5, 9.5, 0.22 + Math.sin(phase) * 0.08);
    drawIceCube(88, 86 + Math.sin(phase + 2.0) * 2.4, 9.8, -0.30 + Math.cos(phase) * 0.07);
    drawIceCube(72, 106 + Math.sin(phase + 4.1) * 2.0, 9.0, 0.14 - Math.sin(phase) * 0.06);

    // 2. Continuously rising sparkling soda bubbles
    for (const b of bubbles) {
      const u = (((t * b.speed) + b.ph) % PERIOD) / PERIOD;
      const by = 122 - u * 75;
      const bx = b.x + Math.sin(u * Math.PI * 4 + b.ph) * 2.6;
      drawBubble(bx, by, b.r);
    }

    // 3. Re-stamp bright crisp glass rim specular edge across liquid face
    for (let y = 44; y <= 125; y++) {
      const hw = glassHalfW(y);
      const lx = Math.round(78 - hw + 6);
      if (y % 3 !== 0) {
        plot(lx, y, 1);
        plot(lx + 1, y, 1);
      }
    }

    // 4. Three plump round scooped melon balls bobbing gently at top of fizzy glass
    const bob1 = Math.sin(phase) * 2.2;
    const bob2 = Math.sin(phase + 2.1) * 2.5;
    const bob3 = Math.sin(phase + 4.2) * 2.2;
    drawMelonBall(78, 28 + bob2, 13.0);
    drawMelonBall(61, 37 + bob1, 12.6);
    drawMelonBall(95, 37 + bob3, 12.6);

    // Crisp rim meniscus ellipse cutting across bottom of melon balls
    for (let x = 44; x <= 112; x++) {
      const u = (x - 78) / 35;
      const rimY = 44 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.0;
      plot(x, rimY, 2);
      plot(x, rimY + 1, 2);
      plot(x, rimY - 1, 1);
    }

    // Delicate fizz stars sparkling near top glass rim
    const s1 = pulse(t, 6, 11, 15, 22);
    const s2 = pulse(t, 28, 33, 37, 44);
    if (s1 > 0.2) drawStar(40, 32, Math.round(6 * s1));
    if (s2 > 0.2) drawStar(116, 46, Math.round(5 * s2));

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return melon_ball_fizz_glass_mono;
},
function(){
const orrery_gear_planetary_mono = (() => {
  // 歯車で回る真鍮の太陽月地球儀　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= N - 4 && yi >= 3 && yi <= N - 4) layer[yi * N + xi] = v;
  }

  function drawLine(x0, y0, x1, y1, val, r) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const ir = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r) plot(px + dx, py + dy, val);
        }
      }
    }
  }

  // Precompute wooden pedestal stand + central vertical brass column
  for (let y = 122; y <= 141; y++) {
    for (let x = 28; x <= 128; x++) {
      const u = (x - 78) / 47;
      const v = (y - 131) / 9;
      const idx = y * N + x;
      if (u * u + v * v <= 1.0) {
        if (u * u + v * v > 0.84) base[idx] = 2;
        else if (y < 129) base[idx] = bayer(x, y) < (0.48 + u * 0.24) ? 2 : 1;
        else base[idx] = bayer(x, y) < (0.80 + u * 0.14) ? 2 : 1;
      }
    }
  }
  // Vertical brass main spindle pillar supporting the Sun
  for (let y = 52; y <= 128; y++) {
    for (let x = 67; x <= 79; x++) {
      const u = (x - 73) / 6;
      const idx = y * N + x;
      if (Math.abs(u) >= 0.88) base[idx] = 2;
      else base[idx] = bayer(x, y) < clamp(0.18 + Math.max(0, u + 0.3) * 0.56, 0.04, 0.90) ? 2 : 1;
    }
  }

  function drawGear(cx, cy, rOuter, rInner, teeth, rot, tone) {
    const ir = Math.ceil(rOuter + 2);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOuter + 1.5) continue;
        const a = Math.atan2(dy, dx) + rot;
        const toothWave = Math.cos(a * teeth);
        const rad = toothWave > 0.18 ? rOuter : rInner;
        if (d > rad + 1.4) continue;
        const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
        if (xi < 4 || xi > N - 5 || yi < 4 || yi > N - 5) continue;
        // Hollow spoke holes inside gear
        const spokeWave = Math.abs(Math.sin(a * 3));
        const inHole = d > 6.5 && d < rInner - 4.2 && spokeWave > 0.38;
        if (inHole) continue;
        // Crisp outer & inner rim ink edges
        const nearHoleEdge = d > 5.2 && d < rInner - 3.0 && spokeWave > 0.30 && inHole === false;
        if (d > rad - 1.2 || d < 4.5 && d > 3.1 || nearHoleEdge) {
          layer[yi * N + xi] = 2;
          continue;
        }
        const lit = (-dx * 0.58 - dy * 0.65) / Math.max(1, rOuter);
        let dens = tone - lit * 0.32;
        if (d < 3.1) dens = 0.08;
        layer[yi * N + xi] = bayer(xi, yi) < clamp(dens, 0.04, 0.94) ? 2 : 1;
      }
    }
  }

  function drawSphere(cx, cy, r, shadeFn) {
    const ir = Math.ceil(r + 2.2);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 1.8) continue;
        const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
        if (xi < 4 || xi > N - 5 || yi < 4 || yi > N - 5) continue;
        if (d > r) { layer[yi * N + xi] = 2; continue; }
        const u = dx / r, v = dy / r;
        layer[yi * N + xi] = shadeFn(xi, yi, u, v, d / r);
      }
    }
  }

  function drawOrbitPath(frontHalf, sunX, sunY, rx, ry, tilt) {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    for (let i = 0; i < 64; i++) {
      if (i % 2 === 1) continue; // Crisp dotted antique brass orbit ring
      const a = (i / 64) * Math.PI * 2;
      const isFront = Math.sin(a) >= 0;
      if (isFront !== frontHalf) continue;
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      const px = sunX + lx * c - ly * s;
      const py = sunY + lx * s + ly * c;
      plot(px, py, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const phase = (t / PERIOD) * Math.PI * 2;

    layer.set(base);

    const sunX = 73, sunY = 44;
    // Back dotted elliptical orbit track
    drawOrbitPath(false, sunX, sunY, 44, 15, -0.18);

    // 1. Interlocking ornate brass gears rotating smoothly in meshing directions
    drawGear(52, 111, 18, 13.5, 10, phase, 0.42);
    drawGear(101, 112, 17, 12.8, 10, phase + 0.3, 0.50);
    drawGear(77, 108, 22, 17.0, 12, -phase * (10 / 12) + 0.25, 0.36);

    // Calculate orbital planet positions
    const earthAng = phase;
    const eX = sunX + Math.cos(earthAng) * 42;
    const eY = sunY + Math.sin(earthAng) * 14 - Math.cos(earthAng) * 7;
    const earthInFront = Math.sin(earthAng) >= 0;

    const moonAng = phase * 3.0;
    const mX = eX + Math.cos(moonAng) * 15;
    const mY = eY + Math.sin(moonAng) * 7 - Math.cos(moonAng) * 3;
    const moonInFront = Math.sin(moonAng) >= 0;

    // Brass support arm extending from central column to Earth
    function drawArm() {
      drawLine(73, 72, eX, 72, 2, 3.6);
      drawLine(73, 72, eX, 72, 1, 1.5);
      drawLine(eX, 72, eX, eY, 2, 3.0);
      drawLine(eX, 72, eX, eY, 1, 1.2);
    }

    function drawEarth() {
      drawSphere(eX, eY, 9.5, (x, y, u, v, r) => {
        if (r > 0.84) return 2;
        const cont = Math.sin(u * 4.5 + phase) + Math.cos(v * 3.8 - u * 2.0);
        const lit = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - r * r));
        let dens = (cont > 0.55 ? 0.22 : 0.72) - lit * 0.26;
        if (Math.hypot(u + 0.34, v + 0.36) < 0.22) return 1;
        return bayer(x, y) < clamp(dens, 0.04, 0.94) ? 2 : 1;
      });
    }

    function drawMoon() {
      drawSphere(mX, mY, 4.4, (x, y, u, v, r) => {
        if (r > 0.74) return 2;
        return bayer(x, y) < (u + v > 0.35 ? 0.38 : 0.05) ? 2 : 1;
      });
    }

    function drawSun() {
      // Subtle sparkling golden corona tick rays around the Sun
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + phase * 0.5;
        const r0 = 20, r1 = 24 + (i % 2 === 0 ? 2 : 0);
        drawLine(sunX + Math.cos(a) * r0, sunY + Math.sin(a) * r0,
          sunX + Math.cos(a) * r1, sunY + Math.sin(a) * r1, 2, 0.8);
      }
      drawSphere(sunX, sunY, 16.5, (x, y, u, v, r) => {
        if (r > 0.89) return 2;
        const lit = -0.48 * u - 0.56 * v + 0.68 * Math.sqrt(Math.max(0, 1 - r * r));
        // Radiant bright golden Sun face with warm engraved stipple lower-right crescent
        let dens = 0.22 - lit * 0.30;
        if (Math.hypot(u + 0.34, v + 0.36) < 0.30) return 1;
        if (r > 0.72 && lit < 0.2) dens += 0.32;
        return bayer(x, y) < clamp(dens, 0.0, 0.78) ? 2 : 1;
      });
    }

    // Proper depth-sorted rendering: back planet -> Sun -> front arm & planet!
    if (!earthInFront) {
      if (!moonInFront) drawMoon();
      drawArm();
      drawEarth();
      if (moonInFront) drawMoon();
    }
    drawSun();
    if (earthInFront) {
      drawArm();
      if (!moonInFront) drawMoon();
      drawEarth();
      if (moonInFront) drawMoon();
    }

    // Front dotted elliptical orbit ring
    drawOrbitPath(true, sunX, sunY, 44, 15, -0.18);

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orrery_gear_planetary_mono;
},
function(){
const emerald_vine_lash_fx_mono = (() => {
  // 鋭く走る翡翠の蔦ムチ軌跡　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 6 && xi <= N - 7 && yi >= 6 && yi <= N - 7) layer[yi * N + xi] = v;
  }

  // Sweeping S-curve cubic vine path (graceful natural whip lash matching 16bit!)
  function evalWhip(u, phase) {
    // Fluid S-curve from bottom-left (22, 92) -> crest (54, 48) -> trough (90, 108) -> upper-right tip (123, 38)
    const x = 22 + u * 101;
    const baseY = 92 - Math.sin(u * Math.PI * 2.15 - 0.1) * 34 - u * 18;
    const sway = Math.sin(phase - u * 4.5) * 5.0 * Math.sin(u * Math.PI);
    return [x, baseY + sway];
  }

  function drawLeaf(cx, cy, ang, len, wid) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const ir = Math.ceil(len + 3);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const lx = dx * c + dy * s;
        const ly = -dx * s + dy * c;
        if (Math.abs(lx) > len) continue;
        const u = lx / len;
        const w = wid * (1 - u * u);
        if (Math.abs(ly) > w + 1.4) continue;
        const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
        if (xi < 6 || xi > N - 7 || yi < 6 || yi > N - 7) continue;
        if (Math.abs(ly) > w - 1.2 || Math.abs(ly) < 0.7) {
          layer[yi * N + xi] = 2;
        } else if (ly < 0) {
          layer[yi * N + xi] = 1;
        } else {
          layer[yi * N + xi] = bayer(xi, yi) < 0.62 ? 2 : 1;
        }
      }
    }
  }

  // Razor-sharp dramatic 4-point starburst flash at whip tip
  function drawFlashStar(cx, cy, rLong, rShort) {
    for (let dy = -rLong - 2; dy <= rLong + 2; dy++) {
      for (let dx = -rLong - 2; dx <= rLong + 2; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        const ad = ax + ay;
        const starDist = Math.pow(ax / rLong, 0.55) + Math.pow(ay / rLong, 0.55);
        const diagDist = ad / (rShort * 1.45);
        const inside = starDist <= 1.0 || diagDist <= 0.72;
        const border = starDist <= 1.18 || diagDist <= 0.88;
        if (!border) continue;
        const xi = Math.round(cx + dx), yi = Math.round(cy + dy);
        if (xi < 6 || xi > N - 7 || yi < 6 || yi > N - 7) continue;
        layer[yi * N + xi] = inside ? 1 : 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const phase = (t / PERIOD) * Math.PI * 2;
    const pulseX = t / PERIOD;

    layer.fill(0);

    // Pass 1: Bold ink outer contour & rich shaded emerald vine body
    const samples = 110;
    const pts = [];
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const p = evalWhip(u, phase);
      const r = 1.8 + Math.pow(Math.sin(u * Math.PI * 0.90), 0.68) * 7.2;
      pts.push([p[0], p[1], r, u]);
    }
    const [tipX, tipY] = pts[samples];

    // Pass 1A: outer ink silhouette + shaded body
    for (let i = 0; i <= samples; i++) {
      const [sx, sy, r, u] = pts[i];
      const ir = Math.ceil(r + 2.4);
      const rOut2 = (r + 2.2) * (r + 2.2);
      const rIn2 = r * r;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rOut2) continue;
          const xi = Math.round(sx + dx), yi = Math.round(sy + dy);
          if (xi < 6 || xi > N - 7 || yi < 6 || yi > N - 7) continue;
          const idx = yi * N + xi;
          if (d2 > rIn2) {
            if (layer[idx] === 0) layer[idx] = 2;
          } else {
            const twist = Math.sin(u * 34 + dy * 0.45);
            let dens = 0.64 + (dy > 0 ? 0.20 : -0.14) + (twist > 0.45 ? 0.16 : 0);
            layer[idx] = bayer(xi, yi) < clamp(dens, 0.14, 0.94) ? 2 : 1;
          }
        }
      }
    }

    // Pass 1B: Unbroken razor-bright WHITE core speed slash running cleanly along spine!
    for (let i = 2; i <= samples; i++) {
      const [sx, sy, r, u] = pts[i];
      const surge = Math.abs(u - pulseX) < 0.18;
      const rc = r * (surge ? 0.50 : 0.34);
      const ir = Math.ceil(rc);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= rc * rc) plot(sx + dx, sy + dy, 1);
        }
      }
    }

    // Pass 2: Sharp angled emerald leaves bursting cleanly off the vine curve
    const leafSpots = [
      { u: 0.18, ox: -8, oy: -12, ang: -2.3, len: 13, wid: 5.5 },
      { u: 0.34, ox:  6, oy: -14, ang: -0.7, len: 12, wid: 5.0 },
      { u: 0.55, ox: -6, oy:  16, ang:  2.2, len: 12, wid: 5.2 },
      { u: 0.72, ox:  8, oy:  14, ang:  0.6, len: 13, wid: 5.4 },
      { u: 0.86, ox: -12, oy: -8, ang: -2.5, len: 11, wid: 4.8 }
    ];
    for (let k = 0; k < leafSpots.length; k++) {
      const ls = leafSpots[k];
      const [px, py] = evalWhip(ls.u, phase);
      const wob = Math.sin(phase + k * 1.4) * 3.5;
      drawLeaf(px + ls.ox + wob * 0.5, py + ls.oy - wob * 0.4, ls.ang + wob * 0.08, ls.len, ls.wid);
    }

    // Pass 3: Blazing crisp white 4-point energy flash star at upper-right whip tip
    const flashSize = 15 + Math.sin(phase * 2) * 3.6;
    drawFlashStar(tipX, tipY, Math.round(flashSize), Math.round(flashSize * 0.46));

    // Crisp motion speed arcs along whip trail
    for (let k = 0; k < 3; k++) {
      const shift = Math.round(((t + k * 14) % PERIOD) / PERIOD * 16);
      const sx = 32 + k * 26 + shift;
      const sy = 108 - k * 16;
      for (let i = 0; i < 8; i++) plot(sx + i, sy - i * 0.35, 2);
    }

    for (let i = 0; i < N * N; i++) {
      const v = layer[i];
      out[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emerald_vine_lash_fx_mono;
},
function(){
const stone_olive_grove_noon_mono = (() => {
  // 地中海のオリーブ畑と白い石塀　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const canopyMask = new Uint8Array(N * N);

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function roundedRectSDF(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Olive canopy multi-lobed cloud cluster definition
  const leftLobes = [
    [43, 52, 22, 15], [64, 48, 20, 14], [55, 62, 24, 13], [33, 62, 16, 12], [75, 59, 15, 11]
  ];
  const rightLobes = [
    [106, 56, 20, 14], [122, 60, 16, 12], [93, 63, 17, 12], [112, 68, 20, 11]
  ];
  function lobeInfo(x, y, lobes) {
    let best = 1e9, minV = 0;
    for (const [lx, ly, rx, ry] of lobes) {
      const u = (x - lx) / rx, v = (y - ly) / ry;
      const d = Math.hypot(u, v);
      if (d < best) { best = d; minV = v; }
    }
    return { d: best, v: minV };
  }

  // Vignette frame bounds: centered 130x124 => >=13px transparent margin!
  const cx = 78, cy = 78, hw = 65, hh = 62, rad = 18;

  // Precompute static Mediterranean olive grove woodcut illustration inside crisp rounded-rect frame
  for (let y = 12; y <= 144; y++) {
    for (let x = 10; x <= 146; x++) {
      const sdf = roundedRectSDF(x, y, cx, cy, hw, hh, rad);
      if (sdf > 0) continue;
      const idx = y * N + x;

      // Bold 3px woodcut vignette border
      if (sdf > -3.0) { base[idx] = 2; continue; }

      // 1. Bright sunny noon sky with delicate wispy engraved lines & fluffy cumulus clouds
      if (y < 76) {
        // Fluffy clouds upper-left and upper-right
        const c1 = Math.min(Math.hypot((x - 32) / 16, (y - 31) / 8), Math.hypot((x - 46) / 13, (y - 33) / 7));
        const c2 = Math.min(Math.hypot((x - 118) / 15, (y - 34) / 8), Math.hypot((x - 103) / 12, (y - 36) / 6));
        if (c1 < 1.0 || c2 < 1.0) {
          const cd = Math.min(c1, c2);
          if (cd > 0.86) base[idx] = 2;
          else base[idx] = (y > 35 && bayer(x, y) < 0.20) ? 2 : 1;
        } else {
          // Crisp sunny sky: ultra-airy engraved woodcut sky hatch near top horizon
          const skyBand = y < 44 ? 0.14 : y < 60 ? 0.08 : 0.03;
          base[idx] = ((y % 4 === 0) && bayer(x, y) < skyBand * 2.1) ? 2 : 1;
        }
      } else {
        // 2. Warm dry sunlit Mediterranean hillside meadow behind trunks
        const slopeH = 74 + Math.sin(x * 0.05) * 4;
        if (y < 97) {
          const grassStroke = (Math.sin(x * 0.4 + y * 0.2) > 0.72 && hash2(x >> 1, y) > 0.45);
          let d = 0.16 + ((y - slopeH) / 24) * 0.14 + (grassStroke ? 0.20 : 0);
          base[idx] = bayer(x, y) < clamp(d, 0.05, 0.48) ? 2 : 1;
        } else {
          base[idx] = 1;
        }
      }

      // 3. Gnarled olive tree trunks (left foreground & right midground)
      const tL = Math.abs(x - (56 + Math.sin((y - 68) * 0.14) * 2.5));
      const tR = Math.abs(x - (110 + Math.sin((y - 72) * 0.16) * 2.0));
      if (y >= 62 && y <= 98 && tL < 7.8) {
        if (tL > 5.8) base[idx] = 2;
        else {
          const bark = Math.sin(x * 1.4 + y * 0.28);
          base[idx] = bayer(x, y) < (0.74 + (x > 57 ? 0.14 : -0.18) + (bark > 0.5 ? 0.16 : 0)) ? 2 : 1;
        }
      }
      if (y >= 66 && y <= 98 && tR < 5.8) {
        if (tR > 4.2) base[idx] = 2;
        else base[idx] = bayer(x, y) < (0.72 + (x > 110 ? 0.14 : -0.16)) ? 2 : 1;
      }

      // 4. Multi-lobed silvery-green olive tree canopies (crisp light/mid/shadow leaf clusters!)
      const lInfo = lobeInfo(x, y, leftLobes);
      const rInfo = lobeInfo(x, y, rightLobes);
      const inL = lInfo.d <= 1.0 && y < 78;
      const inR = rInfo.d <= 1.0 && y < 81;
      if (inL || inR) {
        const info = inL ? lInfo : rInfo;
        if (info.d > 0.89) {
          base[idx] = 2;
        } else {
          // Dappled silver olive foliage: crisp white sunlit crest, airy mid-tone body, rich shadow underside!
          const tuft = Math.sin(x * 0.55) * Math.cos(y * 0.52) + hash2(x >> 1, y >> 1) * 0.7;
          let d = 0.44 + info.v * 0.28 + (tuft < 0.22 ? 0.22 : tuft > 0.82 ? -0.34 : 0);
          if (y < 48 && info.v < -0.1) d -= 0.26;
          if (y > 66 && info.v > 0.25) d += 0.26;
          base[idx] = bayer(x, y) < clamp(d, 0.02, 0.94) ? 2 : 1;
          canopyMask[idx] = inL ? 1 : 2;
        }
      }

      // 5. Foreground low white Mediterranean limestone stone wall (running-bond ashlar blocks!)
      if (y >= 95) {
        const rowH = 12;
        const row = Math.floor((y - 95) / rowH);
        const ry = (y - 95) % rowH;
        const stagger = (row & 1) * 14;
        const blockW = 26;
        const bx = (x + stagger) % blockW;
        // Bold top wall coping shadow lip
        if (y <= 97) { base[idx] = 2; continue; }
        // Crisp horizontal and vertical mortar joints
        if (ry === 0 || ry === rowH - 1 || bx === 0) {
          base[idx] = 2;
          continue;
        }
        // Subtle bright sunlit limestone face with fine engraved pit speckles
        const rnd = hash2(x, y);
        const blockTone = (hash2((x + stagger) / blockW | 0, row) - 0.5) * 0.14;
        let d = 0.14 + blockTone + (ry > rowH - 4 ? 0.24 : 0) + (rnd > 0.92 ? 0.34 : 0);
        if (y > 122) d += (y - 122) * 0.028;
        base[idx] = bayer(x, y) < clamp(d, 0.02, 0.82) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    // Dry Mediterranean breeze sweeping sunlit silver highlights continuously across olive canopies
    const breeze = (t / PERIOD) * 144;

    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      if (v === 0) { out[i] = 0; continue; }
      let col = v === 2 ? BLACK : WHITE;
      const cm = canopyMask[i];
      if (cm !== 0) {
        const x = i % N;
        const y = (i / N) | 0;
        const wavePos = ((x + y * 0.8 - breeze) % 144 + 144) % 144;
        if (wavePos < 16 && hash2(x >> 1, y >> 1) > 0.38) {
          col = WHITE;
        }
      }
      out[i] = col;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_olive_grove_noon_mono;
}
]);
