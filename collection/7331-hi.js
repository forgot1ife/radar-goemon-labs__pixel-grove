window.pixelBatch("7331-hi",[
function(){
const plush_mushroom_house_toy_hi = (() => {
  // 扉が開く布製キノコのおうち玩具　12fps・30コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.44) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const capRedR = R("#571422", "#821d2d", "#ad2b38", "#d43d45", "#ee5959", "#ff8278", "#ffb3a8");
  const spotR = R("#a39589", "#cfc2b4", "#e9dfd3", "#f7f1e8", "#fffcf7");
  const gillR = R("#7a5c50", "#9e7c6c", "#c4a18e", "#e3c5b2", "#f5e0cf");
  const stemR = R("#826955", "#a88d75", "#ccb399", "#e6d2bc", "#f5e8d8", "#fff8ed");
  const doorR = R("#3d2318", "#5e3824", "#825034", "#a86e48", "#c98e61");
  const glowR = R("#c46a18", "#e89223", "#ffbd38", "#ffe066", "#fff7b8");
  const mossR = R("#25452a", "#3a6939", "#558c49", "#7cb05f", "#a8cf7e");
  const outDark = hex("#2e181e");
  const outLit = hex("#6b3235");

  // Soft fibrous wool-felt plush texture
  function felt(x, y) {
    return (hash2(x, y) - 0.5) * 0.08 + Math.sin((x + y) * 0.9) * 0.015;
  }

  // Static body, gills, cap & moss tufts
  const baseOcc = new Uint8Array(N * N);
  const baseCol = new Uint32Array(N * N);

  // 1. Plump cream-linen plush stem house body
  for (let y = 80; y <= 141; y++) {
    const v = (y - 80) / 61;
    // Gently barrel-curved soft plush wall
    const hw = 37 + Math.sin(v * Math.PI) * 5.2 + v * 3.0;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      // Slightly curved soft pillow bottom base
      const u = (x - 82) / hw;
      const bot = 141 - Math.pow(Math.abs(u), 2.8) * 5.5;
      if (y > bot) continue;
      const i = y * N + x;
      occ[i] = 1;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      let lum = 0.34 + 0.48 * z - 0.18 * u + felt(x, y);
      // Soft overhang cast shadow under mushroom cap brim
      if (v < 0.24) lum -= (0.24 - v) * 1.45;
      // Subtle plush vertical fabric panel stitching seam
      if (Math.abs(u - 0.28) < 0.025 && (y % 4) < 2) lum -= 0.16;
      if (Math.abs(u + 0.48) < 0.025 && (y % 4) < 2) lum -= 0.16;
      col[i] = pick(stemR, clamp(lum, 0.06, 0.99), x, y, 0.42);
    }
  }

  // 2. Cute little round stitched lattice side pane (viewer's right)
  const wx = 104, wy = 112, wr = 8.2;
  for (let y = wy - 10; y <= wy + 10; y++) {
    for (let x = wx - 10; x <= wx + 10; x++) {
      const d = Math.hypot(x - wx, y - wy);
      if (d <= wr + 1.8) {
        const i = y * N + x;
        occ[i] = 1;
        if (d > wr - 1.2) {
          col[i] = pick(doorR, clamp(0.65 - (x - wx) * 0.06 - (y - wy) * 0.06, 0.1, 0.95), x, y, 0.35);
        } else if (Math.abs(x - wx) <= 0.8 || Math.abs(y - wy) <= 0.8) {
          col[i] = doorR[1];
        } else {
          col[i] = pick(glowR, clamp(0.88 - d * 0.06, 0.25, 0.99), x, y, 0.32);
        }
      }
    }
  }

  // 3. Cute soft moss-green stitched turf tufts flanking lower corners
  const mossTufts = [[44, 134, 12, 7], [54, 137, 8, 5.5], [120, 134, 12, 7], [110, 137, 8, 5.5]];
  for (const [mx, my, rx, ry] of mossTufts) {
    for (let y = Math.floor(my - ry); y <= Math.ceil(my + ry); y++) {
      for (let x = Math.floor(mx - rx); x <= Math.ceil(mx + rx); x++) {
        const u = (x - mx) / rx, v = (y - my) / ry;
        const d = Math.hypot(u, v) + 0.08 * Math.sin(x * 0.9);
        if (d <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const i = y * N + x;
          occ[i] = 1;
          col[i] = pick(mossR, clamp(0.28 + 0.56 * z - 0.25 * v - 0.18 * u + felt(x, y), 0.05, 0.98), x, y, 0.4);
        }
      }
    }
  }

  // 4. Scalloped underside cream gill rim peeking beneath red dome
  for (let y = 76; y <= 94; y++) {
    for (let x = 28; x <= 136; x++) {
      const u = (x - 82) / 53;
      const v = (y - 79) / 14;
      const wave = Math.sin(u * Math.PI * 1.0) * 1.0;
      if (Math.abs(u) <= 1.0 && Math.hypot(u, v * 1.1) <= 1.0 && y > 74 + Math.sin(u * Math.PI * 7) * 1.2) {
        const i = y * N + x;
        occ[i] = 1;
        const pleat = Math.sin(u * 28) * 0.16;
        const lum = 0.56 + pleat - Math.abs(u) * 0.22 - v * 0.14 + felt(x, y);
        col[i] = pick(gillR, clamp(lum, 0.08, 0.96), x, y, 0.42);
      }
    }
  }

  // 5. Wide plump scarlet felt mushroom dome cap with hand-stitched cream polka dots!
  const spots = [
    [82, 42, 12.5, 8.8], [52, 54, 11.2, 9.5], [113, 55, 11.0, 9.2],
    [40, 74, 7.5, 6.2], [72, 68, 8.5, 6.8], [100, 73, 7.8, 6.5], [126, 74, 6.2, 5.2]
  ];
  for (let y = 20; y <= 88; y++) {
    for (let x = 22; x <= 142; x++) {
      const u = (x - 82) / 59;
      const v = (y - 78) / 56;
      // Soft pillowy mushroom bell curve
      const maxTop = -Math.pow(Math.max(0, 1 - u * u), 0.68);
      const brimCurve = 0.05 + Math.sin(Math.abs(u) * Math.PI * 0.5) * 0.07;
      if (Math.abs(u) <= 1.0 && v >= maxTop && v <= brimCurve) {
        // Scalloped lower plush edge contour
        const brimY = 82 + Math.cos(u * 12) * 1.4 - (1 - u * u) * 3.8;
        if (y > brimY) continue;
        const i = y * N + x;
        occ[i] = 1;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + Math.pow(v + 0.15, 2) * 0.9)));
        let lum = 0.28 + 0.54 * z - 0.34 * v - 0.24 * u + felt(x, y);
        // Subtle stitched lip edge near cap brim
        if (y > brimY - 3.5 && ((x % 4) < 2)) lum -= 0.18;
        if (v < -0.58 && u < 0.18) lum += 0.16;

        // Check felt cream polka dots with tiny dark blanket-stitch rim
        let onSpot = false;
        for (const [sx, sy, srx, sry] of spots) {
          const sd = Math.hypot((x - sx) / srx, (y - sy) / sry);
          if (sd <= 1.0) {
            onSpot = true;
            if (sd > 0.84 && (Math.round(Math.atan2(y - sy, x - sx) * 6) & 1)) {
              col[i] = capRedR[1];
            } else {
              const sz = Math.sqrt(Math.max(0, 1 - sd * sd));
              col[i] = pick(spotR, clamp(0.46 + 0.45 * sz - (y - sy) * 0.025 - (x - sx) * 0.015 + felt(x, y) * 0.6, 0.12, 0.99), x, y, 0.38);
            }
            break;
          }
        }
        if (!onSpot) col[i] = pick(capRedR, clamp(lum, 0.05, 0.99), x, y, 0.44);
      }
    }
  }

  // Bake static house buffer with selective warm outline
  const staticFinal = new Uint32Array(N * N);
  for (let y = 14; y < 150; y++) {
    for (let x = 16; x < 148; x++) {
      const i = y * N + x;
      if (occ[i]) { staticFinal[i] = col[i]; baseOcc[i] = 1; baseCol[i] = col[i]; }
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticFinal[i] = y < 60 && x < 92 ? outLit : outDark;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 30) + 30) % 30;
    const ph = t / 30;
    // Soft plush door flap opens smoothly revealing cozy golden interior light!
    const openRaw = Math.sin(ph * Math.PI);
    const open = Math.pow(openRaw, 0.85); // 0 closed .. 1 open wide
    out.set(staticFinal);

    const dLeft = 65, dRight = 91, dTop = 104, dBot = 139;
    const dMid = (dLeft + dRight) * 0.5;
    const dHalf = (dRight - dLeft) * 0.5;

    // 1. Draw glowing warm cozy doorway interior arch
    for (let y = dTop; y <= dBot; y++) {
      for (let x = dLeft; x <= dRight; x++) {
        const dx = (x - dMid) / dHalf;
        const archY = y < dTop + 12 ? (dTop + 12 - y) / 12 : 0;
        if (dx * dx + archY * archY > 1.0) continue;
        const i = y * N + x;
        // Dark brown stitched arch doorway rim
        if (dx * dx + archY * archY > 0.78 || y === dBot || x === dLeft || x === dRight) {
          out[i] = doorR[0];
        } else {
          // Radiant warm amber lamp glow spilling across threshold
          const glow = 0.85 - Math.hypot((x - dMid) / 14, (y - 126) / 20) * 0.65 + open * 0.14;
          out[i] = pick(glowR, clamp(glow, 0.15, 0.99), x, y, 0.36);
        }
      }
    }

    // Soft light spill onto cream plush wall & ground right outside open door
    if (open > 0.2) {
      for (let y = 136; y <= 141; y++) {
        for (let x = dLeft - 2; x <= dRight + 2; x++) {
          if (baseOcc[y * N + x] && bayer(x, y) < open * 0.75) {
            out[y * N + x] = glowR[y < 139 ? 3 : 2];
          }
        }
      }
    }

    // 2. Hinged brown felt door flap swinging outward on LEFT hinge (x = dLeft)!
    const flapScale = 1.0 - open * 0.72;
    const flapW = dHalf * 2 * flapScale;
    const skew = open * 3.8;
    for (let y = dTop; y <= dBot; y++) {
      for (let x = dLeft - Math.round(open * 3); x <= Math.ceil(dLeft + flapW); x++) {
        const u = (x - dLeft) / Math.max(4, flapW); // 0 hinge .. 1 latch
        if (u < 0 || u > 1) continue;
        const archDrop = y - (dTop + skew * u * 0.3);
        const normArch = archDrop < 12 ? (12 - archDrop) / 12 : 0;
        const dx = (u - 0.5) * 2;
        if (dx * dx + normArch * normArch > 1.0) continue;
        const py = Math.round(y + skew * u * 0.25);
        if (py > 142 || x < 10) continue;
        const i = py * N + x;
        const border = (dx * dx + normArch * normArch > 0.78 || u < 0.08 || u > 0.92 || y >= dBot - 1);
        const stitchDot = (u > 0.14 && u < 0.86 && y > dTop + 5 && y < dBot - 3) &&
                          ((Math.abs(u - 0.16) < 0.04 || Math.abs(u - 0.84) < 0.04) && (y % 4 < 2));
        if (border) out[i] = doorR[0];
        else if (stitchDot) out[i] = hex("#f0d3b2");
        else {
          const lum = 0.52 - u * 0.22 + felt(x, y) * 0.7;
          out[i] = pick(doorR, clamp(lum, 0.12, 0.96), x, y, 0.38);
        }
        // Little round brass doorknob bead near right side of flap
        const knobX = dLeft + flapW * 0.76, knobY = 123;
        if (Math.hypot(x - knobX, py - knobY) <= 2.3) {
          out[i] = Math.hypot(x - knobX + 0.6, py - knobY + 0.6) < 1.1 ? hex("#fff4b8") : hex("#e8aa2e");
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_mushroom_house_toy_hi;
},
function(){
const capillary_rainbow_cups_hi = (() => {
  // 色水を繋ぐ虹のキッチン紙実験　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgbMix(c1, c2, t) {
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.40) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const glassR = R("#6485a8", "#8eb0cf", "#bcd4eb", "#e0edf7", "#f5fafe", "#ffffff");
  const redR = R("#7a152a", "#b82438", "#e83e48", "#ff6866", "#ffa69e");
  const yelR = R("#a3620f", "#d99214", "#f7be20", "#ffdd4a", "#fff49e");
  const bluR = R("#0e327a", "#1856b8", "#2b82e3", "#5eb2f7", "#aee0ff");
  const paperR = R("#9fb0c7", "#cad5e3", "#e6ecf5", "#f5f8fc", "#ffffff");
  const outDark = hex("#1b2640");
  const outLit = hex("#587599");

  // Rainbow gradient color helper along capillary arch bridge
  function bridgeColor(kind, u, x, y) {
    // Embossed paper-towel waffle grain
    const dimple = (((x & 3) === 0 && (y & 3) === 0) ? -0.10 : ((x & 1) ^ (y & 1)) ? 0.03 : 0);
    if (kind === 0) {
      // Left bridge: red -> orange -> golden yellow!
      if (u < 0.36) return rgbMix(hex("#e83d46"), hex("#ff8826"), u / 0.36);
      if (u < 0.64) return rgbMix(hex("#ff8826"), hex("#ffd42e"), (u - 0.36) / 0.28);
      return rgbMix(hex("#ffd42e"), hex("#ffe666"), (u - 0.64) / 0.36);
    } else {
      // Right bridge: golden yellow -> lime/emerald green -> cyan-blue!
      if (u < 0.34) return rgbMix(hex("#ffd42e"), hex("#6cd452"), u / 0.34);
      if (u < 0.66) return rgbMix(hex("#6cd452"), hex("#26b8c4"), (u - 0.34) / 0.32);
      return rgbMix(hex("#26b8c4"), hex("#2b82e3"), (u - 0.66) / 0.34);
    }
  }

  function drawCup(cx, topY, botY, topHW, botHW, liqLevel, liqRamp, ph, phaseOff) {
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const hw = topHW + (botHW - topHW) * v;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw; // -1..1
        const i = y * N + x;
        occ[i] = 1;

        // Thick rounded glass rim & bottom refraction base
        const wall = Math.abs(u);
        if (y < topY + 3) {
          col[i] = pick(glassR, clamp(0.86 - u * 0.2, 0.2, 0.99), x, y, 0.35);
          continue;
        }
        if (v > 0.90) {
          const ref = (v > 0.94 ? 0.35 : 0.72) - Math.abs(u) * 0.22;
          col[i] = pick(glassR, clamp(ref, 0.1, 0.98), x, y, 0.35);
          continue;
        }
        if (wall > 0.88) {
          const rimL = u < 0 ? 0.86 : 0.38;
          col[i] = pick(glassR, rimL, x, y, 0.35);
          continue;
        }

        // Liquid inside glass with subtle shimmering wave meniscus
        const wave = Math.sin(u * 3.0 + ph * Math.PI * 2 + phaseOff) * 1.1;
        const surfY = topY + (botY - topY) * (1 - liqLevel) + wave;
        if (y >= surfY) {
          const lv = clamp((y - surfY) / (botY - surfY), 0, 1);
          const isSurface = y < surfY + 3.2;
          let lum = isSurface ? 0.90 - Math.abs(u) * 0.16 : 0.72 - u * 0.22 - lv * 0.26;
          // Curved diagonal specular glass reflection stripe across front
          if (u > -0.68 && u < -0.44 && lv > 0.08 && lv < 0.82) lum += 0.30;
          if (u > 0.42 && u < 0.56 && lv > 0.2 && lv < 0.78) lum += 0.12;
          col[i] = pick(liqRamp, clamp(lum, 0.05, 0.99), x, y, 0.42);
        } else {
          // Clear upper empty glass wall showing soft sky-white glare
          let gl = 0.62 - u * 0.24 + (wall > 0.72 ? 0.16 : 0);
          if (u > -0.68 && u < -0.44) gl = 0.96;
          col[i] = pick(glassR, clamp(gl, 0.12, 0.99), x, y, 0.38);
        }
      }
    }
    // Crisp curved elliptical rear glass rim line
    for (let x = Math.floor(cx - topHW); x <= Math.ceil(cx + topHW); x++) {
      const u = (x - cx) / topHW;
      const ry = Math.round(topY + Math.sqrt(Math.max(0, 1 - u * u)) * 2.5);
      const bi = (topY - Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 3.8)) * N + x;
      if (topY > 10) { occ[bi] = 1; col[bi] = glassR[2]; }
      if (ry < N - 6) col[ry * N + x] = glassR[5];
    }
  }

  function drawArchBridge(x0, x1, topPeakY, sinkY, kind, ph) {
    const steps = 90;
    const thick = 8.5;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + (x1 - x0) * u;
      // Smooth upside-down U arch dipping neatly into both cups!
      const bell = Math.sin(u * Math.PI);
      const cy = sinkY - Math.pow(bell, 0.72) * (sinkY - topPeakY);
      const tX = (x1 - x0);
      const tY = -0.72 * Math.pow(Math.max(0.01, bell), -0.28) * Math.cos(u * Math.PI) * Math.PI * (sinkY - topPeakY);
      const len = Math.hypot(tX, tY) || 1;
      const nx = -tY / len, ny = tX / len;

      // Flowing capillary front wave pulsing gently toward center!
      const distCenter = Math.abs(u - 0.5) * 2;
      const pulse = 0.5 + 0.5 * Math.sin((ph * 2 - distCenter * 0.85) * Math.PI * 2);

      for (let k = -thick * 0.5; k <= thick * 0.5; k += 0.7) {
        const px = Math.round(cx + nx * k);
        const py = Math.round(cy + ny * k);
        if (px < 8 || py < 8 || px >= N - 8 || py >= N - 8) continue;
        const i = py * N + px;
        occ[i] = 1;
        // Thin dark edge rim of wet paper strip
        if (Math.abs(k) > thick * 0.40) {
          col[i] = outLit;
          continue;
        }
        // Wet paper capillary wicking texture
        const paperDimple = (((px & 3) === 0 || (py & 3) === 0) ? -14 : 8);
        const baseC = bridgeColor(kind, u, px, py);
        // Subtle bright wet shimmer sweeping over arch center
        const whiteMix = k < -1.8 ? 0.28 : pulse * 0.22 * (1 - distCenter);
        let c = rgbMix(baseC, hex("#ffffff"), clamp(whiteMix, 0, 0.65));
        // Slight paper fiber shading tweak
        const r = clamp((c & 255) + paperDimple, 0, 255);
        const g = clamp(((c >> 8) & 255) + paperDimple, 0, 255);
        const b = clamp(((c >> 16) & 255) + paperDimple, 0, 255);
        col[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48;
    occ.fill(0);

    // 1. Three clear cups standing cleanly in a row (Red | Yellow | Blue)
    drawCup(38, 68, 134, 21, 16, 0.76, redR, ph, 0.0);
    drawCup(82, 68, 134, 21, 16, 0.66, yelR, ph, 2.1);
    drawCup(126, 68, 134, 21, 16, 0.74, bluR, ph, 4.2);

    // 2. Two arched capillary kitchen-paper towel bridges linking cups seamlessly
    drawArchBridge(39, 81, 41, 86, 0, ph);
    drawArchBridge(83, 125, 41, 86, 1, ph);

    // Subtle tiny rainbow droplets & sparkle stars above arches!
    const sparkDefs = [
      { x: 60, y: 27, p: 0.1, c: hex("#ffaa44") },
      { x: 104, y: 26, p: 0.5, c: hex("#52e685") },
      { x: 118, y: 31, p: 0.78, c: hex("#70d6ff") }
    ];
    for (const s of sparkDefs) {
      const u = (ph + s.p) % 1;
      const sz = Math.sin(u * Math.PI);
      if (sz < 0.3) continue;
      const r = Math.round(1 + sz * 4);
      const sx = s.x, sy = Math.round(s.y - sz * 2);
      for (let d = -r; d <= r; d++) {
        occ[sy * N + (sx + d)] = 1; col[sy * N + (sx + d)] = d === 0 ? hex("#ffffff") : s.c;
        occ[(sy + d) * N + sx] = 1; col[(sy + d) * N + sx] = d === 0 ? hex("#ffffff") : s.c;
      }
    }

    // Output with selective crisp outline
    out.fill(0);
    for (let y = 12; y < 146; y++) {
      for (let x = 10; x < 154; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = col[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y < 74 ? outLit : outDark;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return capillary_rainbow_cups_hi;
},
function(){
const fencing_piste_reel_hi = (() => {
  // 剣線を巻き取るフェンシングリール　12fps・42コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.40) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const caseR = R("#64708a", "#8a97b0", "#b2bfd6", "#d2dceb", "#eaeff7", "#ffffff");
  const rimR = R("#384259", "#525f7a", "#72819e", "#9aa8c4");
  const redR = R("#571422", "#8a1e2e", "#be2d39", "#e3464b", "#ff7570");
  const baseR = R("#1a1e2e", "#2b3248", "#414a66", "#5e6a8c");
  const silverR = R("#4d566b", "#778299", "#a9b5cc", "#d9e1f0", "#ffffff");
  const outDark = hex("#181c2b");
  const outLit = hex("#586580");

  // Precompute static circular fencing reel body & foot cradle
  const rCx = 58, rCy = 82, rRad = 41.5;

  // Dark sturdy floor stand cradle base below drum
  for (let y = 114; y <= 136; y++) {
    const v = (y - 114) / 22;
    const hw = 28 + v * 10;
    for (let x = Math.floor(rCx - hw + 2); x <= Math.ceil(rCx + hw + 2); x++) {
      const u = (x - (rCx + 2)) / hw;
      const i = y * N + x;
      occ[i] = 1;
      const lum = v > 0.72 ? 0.25 - u * 0.14 : 0.46 - Math.abs(u) * 0.24 - v * 0.28;
      col[i] = pick(baseR, clamp(lum, 0.05, 0.92), x, y, 0.36);
    }
  }

  // Thick metallic cylindrical side depth drum behind front face (3/4 right view)
  for (let y = 39; y <= 125; y++) {
    const dy = (y - rCy) / rRad;
    if (Math.abs(dy) > 1.0) continue;
    const xSpan = Math.sqrt(1 - dy * dy) * rRad;
    for (let x = Math.ceil(rCx + xSpan - 4); x <= Math.floor(rCx + xSpan + 11); x++) {
      const i = y * N + x;
      occ[i] = 1;
      const lum = 0.65 - dy * 0.35 - ((x - (rCx + xSpan)) * 0.045);
      col[i] = pick(rimR, clamp(lum, 0.05, 0.95), x, y, 0.38);
    }
  }

  // Main glossy pearl-white circular reel housing face
  for (let y = 38; y <= 126; y++) {
    for (let x = 14; x <= 104; x++) {
      const dx = (x - rCx) / rRad;
      const dy = (y - rCy) / rRad;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      const i = y * N + x;
      occ[i] = 1;
      const gr = (hash2(x, y) - 0.5) * 0.025;
      const ang = Math.atan2(dy, dx);

      // Outer beveled silver rim
      if (d > 0.89) {
        col[i] = pick(caseR, clamp(0.76 - dx * 0.32 - dy * 0.34 + gr, 0.12, 0.99), x, y, 0.36);
      } else if (d > 0.78) {
        // Bold crimson recessed racing ring stripe around drum face
        const tick = Math.abs(Math.sin(ang * 4)) < 0.08 ? 0.25 : 0;
        if (tick > 0 && d > 0.80 && d < 0.87) col[i] = hex("#f7eef0");
        else col[i] = pick(redR, clamp(0.68 - dx * 0.24 - dy * 0.28 + gr, 0.10, 0.96), x, y, 0.38);
      } else if (d > 0.32) {
        // Clean pearl-white radial drum face with subtle radial brushed metal sheen
        const brushed = Math.sin(ang * 14) * 0.03;
        const innerStep = d > 0.74 ? -0.14 : 0;
        const lum = 0.76 - dx * 0.18 - dy * 0.22 + brushed + innerStep + gr;
        // 4 tiny recessed perimeter screw bolts
        let bolt = false;
        for (let b = 0; b < 4; b++) {
          const ba = b * Math.PI * 0.5 + Math.PI * 0.25;
          const bx = rCx + Math.cos(ba) * rRad * 0.56;
          const by = rCy + Math.sin(ba) * rRad * 0.56;
          if (Math.hypot(x - bx, y - by) <= 2.2) {
            col[i] = silverR[x < bx ? 3 : 0];
            bolt = true;
            break;
          }
        }
        if (!bolt) col[i] = pick(caseR, clamp(lum, 0.12, 0.99), x, y, 0.38);
      } else {
        // Inner brushed silver center bearing ring
        col[i] = pick(silverR, clamp(0.70 - dx * 0.55 - dy * 0.55 + (d > 0.27 ? -0.25 : 0), 0.1, 0.99), x, y, 0.36);
      }
    }
  }

  // Red armored cable exit guide nozzle mounted on right edge
  for (let y = 73; y <= 91; y++) {
    const v = (y - 73) / 18;
    const isBand = (y === 73 || y === 91);
    for (let x = 97; x <= 118; x++) {
      const i = y * N + x;
      const inCollar = (x >= 97 && x <= 103);
      if (inCollar && (y < 71 || y > 93)) continue;
      occ[i] = 1;
      if (inCollar) {
        col[i] = pick(baseR, clamp(0.66 - v * 0.48, 0.08, 0.92), x, y, 0.35);
      } else if (x <= 114) {
        const lum = 0.80 - Math.abs(v - 0.32) * 0.82 - (x - 103) * 0.015;
        col[i] = isBand ? redR[0] : pick(redR, clamp(lum, 0.08, 0.98), x, y, 0.36);
      } else {
        // Metallic strain-relief ferrule tip
        col[i] = pick(silverR, clamp(0.84 - v * 0.62, 0.1, 0.99), x, y, 0.32);
      }
    }
  }

  // Small brushed steel mounting handle notch on top rim
  for (let y = 34; y <= 41; y++) {
    for (let x = 48; x <= 68; x++) {
      if (y === 34 && (x < 50 || x > 66)) continue;
      occ[y * N + x] = 1;
      col[y * N + x] = pick(silverR, clamp(0.80 - (y - 34) * 0.08 - (x - 58) * 0.015, 0.1, 0.98), x, y, 0.32);
    }
  }

  // Bake static reel housing with selective outline
  const staticFinal = new Uint32Array(N * N);
  for (let y = 28; y < 142; y++) {
    for (let x = 8; x < 126; x++) {
      const i = y * N + x;
      if (occ[i]) staticFinal[i] = col[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticFinal[i] = y < 60 && x < 84 ? outLit : outDark;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 42) + 42) % 42;
    const ph = t / 42;
    // Smooth pull-out then zippy spring-retract motion!
    const pull = ph < 0.58
      ? Math.pow(ph / 0.58, 0.85)
      : Math.pow(1 - (ph - 0.58) / 0.42, 1.8);
    const ext = Math.round(pull * 14);
    const spinAng = -pull * Math.PI * 1.45;

    out.set(staticFinal);

    // 1. Rotating brushed steel center drum hub indicator screw
    const hcos = Math.cos(spinAng), hsin = Math.sin(spinAng);
    for (let s = -9; s <= 9; s++) {
      const px = Math.round(rCx + hcos * s);
      const py = Math.round(rCy + hsin * s);
      out[py * N + px] = outDark;
      const px2 = Math.round(rCx + hcos * s - hsin);
      const py2 = Math.round(rCy + hsin * s + hcos);
      out[py2 * N + px2] = silverR[4];
    }
    // Rotating red drum marker tick dots inside red ring
    for (let k = 0; k < 4; k++) {
      const a = spinAng + k * Math.PI * 0.5;
      const tx = Math.round(rCx + Math.cos(a) * rRad * 0.835);
      const ty = Math.round(rCy + Math.sin(a) * rRad * 0.835);
      out[ty * N + tx] = hex("#ffffff");
      out[ty * N + tx + 1] = hex("#ffffff");
    }

    // 2. Taut bright crimson fencing body-wire extending out from nozzle
    const cordStart = 118;
    const cordEnd = 123 + ext;
    for (let x = cordStart; x <= cordEnd; x++) {
      const sag = Math.round(Math.sin((x - cordStart) / Math.max(1, cordEnd - cordStart) * Math.PI) * (1.5 - pull));
      const cy = 82 + sag;
      out[(cy - 2) * N + x] = outDark;
      out[(cy - 1) * N + x] = redR[4];
      out[cy * N + x] = redR[2];
      out[(cy + 1) * N + x] = redR[0];
      out[(cy + 2) * N + x] = outDark;
    }

    // 3. Dark matte bayonet plug/connector at end of cord
    const px0 = cordEnd;
    for (let y = 76; y <= 88; y++) {
      const v = (y - 76) / 12;
      for (let x = px0; x <= px0 + 13; x++) {
        if (x >= N - 5) continue;
        const dx = x - px0;
        const edge = (y === 76 || y === 88 || dx === 0 || dx === 13);
        if (dx > 9) {
          // Twin metallic bayonet prongs
          if (y === 79 || y === 80 || y === 84 || y === 85) {
            out[y * N + x] = y === 79 || y === 84 ? silverR[4] : silverR[1];
          }
          continue;
        }
        out[y * N + x] = edge ? outDark : pick(baseR, clamp(0.75 - v * 0.55 - dx * 0.02, 0.08, 0.94), x, y, 0.3);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fencing_piste_reel_hi;
},
function(){
const brass_rivet_assortment_hi = (() => {
  // 真鍮の丸頭リベット小粒セット　12fps・39コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.38) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const brassR = R("#381d0c", "#613311", "#8f5115", "#ba7118", "#dc951e", "#f2b82e", "#ffd854", "#ffec8f", "#fffad1");
  const outDark = hex("#29140b");
  const outLit = hex("#6b3c14");

  // Scattered 5 polished dome rivets + 3 circular brass washers matching 16bit layout
  const rivets = [
    { x: 36, y: 60, rx: 14.5, ry: 11.5, baseH: 5.5, order: 0.08 }, // upper-left medium
    { x: 45, y: 105, rx: 17.5, ry: 13.5, baseH: 6.8, order: 0.22 }, // lower-left medium
    { x: 80, y: 59, rx: 25.5, ry: 20.5, baseH: 9.0, order: 0.44 }, // hero center-large dome!
    { x: 121, y: 60, rx: 15.5, ry: 12.0, baseH: 6.0, order: 0.68 }, // upper-right medium
    { x: 134, y: 86, rx: 12.0, ry: 9.5, baseH: 4.8, order: 0.84 }  // mid-right small
  ];

  const washers = [
    { x: 87, y: 121, rx: 20, ry: 13, hole: 0.42, thick: 4.8 }, // bottom-center foreground washer
    { x: 116, y: 89, rx: 11.5, ry: 7.8, hole: 0.38, thick: 3.5 },  // small mid-right washer
    { x: 119, y: 115, rx: 14.5, ry: 9.8, hole: 0.40, thick: 4.2 }  // lower-right washer
  ];

  function drawDome(r) {
    // Cylindrical base flange rim resting flat
    for (let y = Math.floor(r.y + 1); y <= Math.ceil(r.y + r.ry * 0.45 + r.baseH); y++) {
      for (let x = Math.floor(r.x - r.rx - 1); x <= Math.ceil(r.x + r.rx + 1); x++) {
        const u = (x - r.x) / (r.rx + 1.0);
        const v = (y - (r.y + r.baseH * 0.4)) / (r.ry * 0.42);
        if (Math.abs(u) <= 1.0 && (u * u + v * v <= 1.0 || (y >= r.y && y <= r.y + r.baseH * 0.6))) {
          const i = y * N + x;
          occ[i] = 1;
          const lum = 0.24 + 0.48 * Math.sqrt(Math.max(0, 1 - u * u)) - u * 0.24 - (y - r.y) * 0.04;
          col[i] = pick(brassR, clamp(lum, 0.04, 0.90), x, y, 0.36);
        }
      }
    }
    // Plump polished brass hemisphere dome head
    for (let y = Math.floor(r.y - r.ry); y <= Math.ceil(r.y + r.ry * 0.48); y++) {
      for (let x = Math.floor(r.x - r.rx); x <= Math.ceil(r.x + r.rx); x++) {
        const u = (x - r.x) / r.rx;
        const v = (y - r.y) / r.ry;
        if (v <= 0) {
          const r2 = u * u + v * v;
          if (r2 > 1.0) continue;
          const z = Math.sqrt(1 - r2);
          // Specular brass dome lighting with crisp warm underside bounce
          let lum = 0.22 + 0.62 * Math.max(0, -0.42 * u - 0.54 * v + 0.72 * z);
          if (v > -0.15 && u > 0.3) lum += 0.10;
          const spot = Math.hypot(u + 0.34, v + 0.40);
          if (spot < 0.26) lum += (1 - spot / 0.26) * 0.36;
          occ[y * N + x] = 1;
          col[y * N + x] = pick(brassR, clamp(lum, 0.05, 0.99), x, y, 0.36);
        } else {
          // Slight flattened bottom belly rounding into flange
          const bv = v / 0.48;
          if (u * u + bv * bv <= 1.0) {
            const z = Math.sqrt(Math.max(0, 1 - u * u - bv * bv * 0.7));
            let lum = 0.18 + 0.46 * z - 0.22 * u - 0.35 * bv;
            // Warm bounce reflection near lower curve rim
            if (bv > 0.55 && Math.abs(u) < 0.65) lum += 0.16;
            occ[y * N + x] = 1;
            col[y * N + x] = pick(brassR, clamp(lum, 0.04, 0.94), x, y, 0.38);
          }
        }
      }
    }
  }

  function drawWasher(w) {
    // Side thickness skirt below ring
    for (let y = Math.floor(w.y); y <= Math.ceil(w.y + w.ry + w.thick); y++) {
      for (let x = Math.floor(w.x - w.rx); x <= Math.ceil(w.x + w.rx); x++) {
        const u = (x - w.x) / w.rx;
        const v = (y - (w.y + w.thick)) / w.ry;
        const r2 = u * u + v * v;
        if (r2 <= 1.0 && r2 >= w.hole * w.hole * 0.5 && y >= w.y) {
          const i = y * N + x;
          occ[i] = 1;
          const lum = 0.24 + 0.42 * Math.sqrt(Math.max(0, 1 - u * u)) - 0.24 * u - 0.18;
          col[i] = pick(brassR, clamp(lum, 0.04, 0.85), x, y, 0.36);
        }
      }
    }
    // Flat brushed top brass washer face with circular inner bore bevel
    for (let y = Math.floor(w.y - w.ry); y <= Math.ceil(w.y + w.ry); y++) {
      for (let x = Math.floor(w.x - w.rx); x <= Math.ceil(w.x + w.rx); x++) {
        const u = (x - w.x) / w.rx;
        const v = (y - w.y) / w.ry;
        const d = Math.hypot(u, v);
        if (d <= 1.0 && d >= w.hole) {
          const i = y * N + x;
          occ[i] = 1;
          let lum = 0.64 - 0.26 * u - 0.20 * v;
          if (d < w.hole + 0.12) lum -= 0.24; // inner bore bevel shadow
          if (d > 0.88) lum += 0.14; // bright outer bevel rim
          col[i] = pick(brassR, clamp(lum, 0.08, 0.99), x, y, 0.38);
        } else if (d < w.hole && d > w.hole - 0.18 && v < 0.1) {
          // Dark visible inner bore vertical wall
          occ[y * N + x] = 1;
          col[y * N + x] = brassR[1];
        }
      }
    }
  }

  // Sort draw back-to-front by Y for crisp natural 3/4 overlaps
  drawDome(rivets[0]);
  drawDome(rivets[2]);
  drawDome(rivets[3]);
  drawWasher(washers[1]);
  drawDome(rivets[4]);
  drawDome(rivets[1]);
  drawWasher(washers[2]);
  drawWasher(washers[0]);

  // Bake static assortment with selective warm-bronze outline
  const staticFinal = new Uint32Array(N * N);
  for (let y = 26; y < 142; y++) {
    for (let x = 14; x < 152; x++) {
      const i = y * N + x;
      if (occ[i]) staticFinal[i] = col[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticFinal[i] = y < 60 && x < 92 ? outLit : outDark;
      }
    }
  }

  function star(buf, cx, cy, r, core, edge) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      if (cx + i > 4 && cx + i < N - 4) buf[cy * N + (cx + i)] = Math.abs(i) < 2 ? core : edge;
      if (cy + i > 4 && cy + i < N - 4) buf[(cy + i) * N + cx] = Math.abs(i) < 2 ? core : edge;
    }
    if (r >= 4) {
      buf[(cy - 1) * N + (cx - 1)] = core;
      buf[(cy - 1) * N + (cx + 1)] = core;
      buf[(cy + 1) * N + (cx - 1)] = core;
      buf[(cy + 1) * N + (cx + 1)] = core;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 39) + 39) % 39;
    const ph = t / 39;
    out.set(staticFinal);

    // Sharp bright white starlight glints sweeping sequentially left -> right across dome crowns!
    for (const r of rivets) {
      const dist = Math.min(Math.abs(ph - r.order), 1 - Math.abs(ph - r.order));
      if (dist < 0.14) {
        const amp = 1 - dist / 0.14;
        const size = Math.round(2 + amp * 5.2);
        const sx = r.x - r.rx * 0.28;
        const sy = r.y - r.ry * 0.44;
        star(out, sx, sy, size, hex("#ffffff"), hex("#fff2a6"));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_rivet_assortment_hi;
},
function(){
const wooden_bowling_mini_hi = (() => {
  // 卓上ミニ木製ボウリング盤　12fps・41コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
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
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.42) {
    return ramp[clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const oakR = R("#381f12", "#5c341a", "#824e25", "#a86d32", "#c98d44", "#e3af60", "#f5cf85", "#ffe8b0");
  const pinR = R("#8f7e6c", "#baab99", "#dcd2c4", "#f0e9df", "#faf6f0", "#ffffff");
  const ballR = R("#0e1f4d", "#18377a", "#265ab3", "#4080db", "#73aef5", "#b8dcff", "#eff7ff");
  const redStripe = R("#821d24", "#bd2d33", "#e84a48");
  const outDark = hex("#261510");
  const outLit = hex("#663f22");

  function fillPoly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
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
          const id = y * N + x;
          const v = fn(x, y);
          if (v) { occ[id] = 1; col[id] = v; }
        }
      }
    }
  }

  // Precompute glossy honey-oak isometric miniature bowling lane board
  const baseOcc = new Uint8Array(N * N);
  const baseCol = new Uint32Array(N * N);

  // Lane polygon corners: front-left wide -> back-right narrower (3/4 table perspective)
  const BL = [18, 121], BR = [78, 145], TR = [145, 92], TL = [91, 70];

  // Dark bevelled lower right side wood slab edge
  fillPoly([BR, [78, 151], [145, 100], TR], (x, y) => {
    const grain = snoise(x * 0.14, y * 0.5) * 0.15;
    return pick(oakR, clamp(0.28 + grain - (y - 95) * 0.002, 0.04, 0.62), x, y, 0.42);
  });
  // Front-left bevelled wood slab edge
  fillPoly([BL, BR, [78, 151], [18, 128]], (x, y) => {
    const grain = snoise(x * 0.16, y * 0.5) * 0.15;
    return pick(oakR, clamp(0.46 + grain - (x - 18) * 0.002, 0.08, 0.80), x, y, 0.42);
  });

  // Top varnished honey-oak lane surface with wood-plank seams & red guide stripe
  fillPoly([BL, BR, TR, TL], (x, y) => {
    // Project approximate (u across lane width, v along length front->back)
    const cx = 48 + (98 - 48) * ((133 - y) / 62);
    const dx = x - BL[0], dy = y - BL[1];
    // Simple 2D affine approximation matching lane axes
    const axX = 60, axY = 24;   // width vector BL -> BR
    const ayX = 73, ayY = -51;  // length vector BL -> TL
    const det = axX * ayY - ayX * axY;
    const u = (dx * ayY - ayX * dy) / det;
    const v = (axX * dy - dx * axY) / det;

    // Varnished maple-oak grain running lengthwise along lane
    const grain = snoise(u * 14.0, v * 3.8) * 0.16 + Math.sin(u * 42 + snoise(u * 4, v * 4) * 2) * 0.05;
    const plank = (Math.abs((u * 6) % 1 - 0.5) > 0.47) ? -0.10 : 0;
    let lum = 0.68 + grain + plank - u * 0.10 + (v > 0.62 ? 0.06 : 0);

    // Side beveled raised gutter lip borders
    if (u < 0.08 || u > 0.92) {
      lum += (u < 0.08 ? 0.12 : -0.22);
      if (u > 0.06 && u < 0.09) lum -= 0.16;
      if (u > 0.91 && u < 0.94) lum -= 0.18;
    }
    // Inlaid crimson center guide stripe & target chevrons
    if (Math.abs(u - 0.50) < 0.032 && v > 0.04 && v < 0.72) {
      return pick(redStripe, clamp(0.66 - (v - 0.3) * 0.25, 0.2, 0.98), x, y, 0.35);
    }
    // Faint satin diagonal reflection sheen across mid-lane
    if (Math.abs((u + v * 0.7) - 0.78) < 0.10) lum += 0.10;
    // Little dark wooden corner dowel accents
    if ((u < 0.15 || u > 0.85) && (v < 0.08 || v > 0.92)) lum -= 0.15;

    return pick(oakR, clamp(lum, 0.08, 0.98), x, y, 0.42);
  });

  // Save static lane board
  for (let i = 0; i < N * N; i++) {
    baseOcc[i] = occ[i];
    baseCol[i] = col[i];
  }

  // Helper to draw a glossy miniature turned bowling pin tilted by angle theta
  function drawPin(bx, by, tilt, dropY, scale = 1.0) {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const h = 34 * scale;
    // Ground contact shadow ellipse on oak lane
    for (let dy = -2; dy <= 3; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if ((dx * dx) / 36 + (dy * dy) / 7 <= 1.0) {
          const sx = Math.round(bx + dx + 2), sy = Math.round(by + dy);
          if (baseOcc[sy * N + sx]) col[sy * N + sx] = oakR[1];
        }
      }
    }
    // Turned wooden hourglass silhouette from bottom base (0) to rounded crown (1)
    for (let py = 0; py <= Math.ceil(h); py++) {
      const v = py / h;
      let r = 0;
      if (v < 0.12) r = 4.2 + v * 12;
      else if (v < 0.42) r = 5.6 - (v - 0.12) * 5.0;
      else if (v < 0.68) r = 4.1 - (v - 0.42) * 5.8;
      else if (v < 0.82) r = 2.6 + (v - 0.68) * 10.5;
      else r = Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.82) / 0.18, 2))) * 4.1;
      r *= scale;

      const isBand = (v > 0.66 && v < 0.72) || (v > 0.75 && v < 0.80);
      for (let px = -Math.ceil(r); px <= Math.ceil(r); px++) {
        const u = r > 0.2 ? px / r : 0;
        const wx = Math.round(bx + px * c + py * s);
        const wy = Math.round(by + dropY + px * s - py * c);
        if (wx < 6 || wy < 6 || wx >= N - 6 || wy >= N - 6) continue;
        const id = wy * N + wx;
        occ[id] = 1;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        if (isBand) {
          col[id] = pick(redStripe, clamp(0.45 + 0.55 * z - 0.25 * u, 0.1, 0.99), wx, wy, 0.34);
        } else {
          col[id] = pick(pinR, clamp(0.32 + 0.64 * z - 0.28 * u, 0.08, 0.99), wx, wy, 0.36);
        }
      }
    }
  }

  // 6 miniature bowling pins arranged in crisp back-right 3-2-1 triangle!
  const pins = [
    { x: 103, y: 74, delay: 0.08, dir: -1 },  // back-left
    { x: 116, y: 79, delay: 0.10, dir: 1 },   // back-mid
    { x: 129, y: 85, delay: 0.12, dir: 1 },   // back-right
    { x: 101, y: 86, delay: 0.05, dir: -1 },  // mid-left
    { x: 114, y: 92, delay: 0.07, dir: 1 },   // mid-right
    { x: 96, y: 98, delay: 0.00, dir: -0.75 } // lead head pin!
  ];

  return function(frame = 0) {
    const t = ((frame % 41) + 41) % 41;
    const ph = t / 41;

    occ.set(baseOcc);
    col.set(baseCol);

    // Ball roll forward (0..0.44), bounce impact wobble & scatter (0.36..0.72), cheerful reset (0.72..1.0)
    const roll = ph < 0.45
      ? ph / 0.45
      : ph < 0.72
      ? 1.0 - (ph - 0.45) * 0.25
      : Math.max(0, 1.0 - (ph - 0.72) / 0.28);
    const ballU = Math.sin(clamp(roll, 0, 1) * Math.PI * 0.5);

    const ballX = 41 + ballU * 43;
    const ballY = 123 - ballU * 27;
    const ballRpx = 10.5 - ballU * 1.4;

    // 1. Draw 6 miniature pins back-to-front with playful strike-wobble hop!
    for (const p of pins) {
      let tilt = 0, hop = 0;
      const imp = ph - (0.34 + p.delay);
      if (imp > 0 && imp < 0.46) {
        const w = imp / 0.46;
        tilt = Math.sin(w * Math.PI) * p.dir * 0.85 * (1 - w * 0.35);
        hop = -Math.sin(w * Math.PI) * 5.5;
      }
      drawPin(p.x, p.y, tilt, hop, 0.96);
    }

    // 2. Draw glossy royal-blue miniature wooden bowling ball with crisp specular dot & subtle rolling spin
    // Ground contact shadow on lane
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if ((dx * dx) / 81 + (dy * dy) / 10 <= 1.0) {
          const sx = Math.round(ballX + dx + 3), sy = Math.round(ballY + dy + 6);
          if (baseOcc[sy * N + sx]) col[sy * N + sx] = oakR[0];
        }
      }
    }
    const holeAng = ph * Math.PI * 6;
    for (let y = Math.floor(ballY - ballRpx); y <= Math.ceil(ballY + ballRpx); y++) {
      for (let x = Math.floor(ballX - ballRpx); x <= Math.ceil(ballX + ballRpx); x++) {
        const dx = (x - ballX) / ballRpx, dy = (y - ballY) / ballRpx;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(1 - r2);
        const id = y * N + x;
        occ[id] = 1;
        let lum = 0.14 + 0.68 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.70 * z);
        // Glossy sharp highlight oval on upper left dome
        if (Math.hypot(dx + 0.35, dy + 0.38) < 0.24) lum += 0.42;
        // Rolling subtle finger holes orbiting on blue ball
        const hx1 = Math.cos(holeAng) * 0.45, hy1 = Math.sin(holeAng) * 0.35;
        if (Math.hypot(dx - hx1, dy - hy1) < 0.14 && Math.sin(holeAng) > -0.2) {
          col[id] = ballR[0];
        } else {
          col[id] = pick(ballR, clamp(lum, 0.04, 0.99), x, y, 0.38);
        }
      }
    }

    // Crisp impact sparklines when ball pops head pin!
    if (ph > 0.36 && ph < 0.52) {
      const ix = 90, iy = 88;
      for (let k = 0; k < 4; k++) {
        const a = -2.5 + k * 0.9;
        const r0 = 5 + (ph - 0.36) * 28;
        const sx = Math.round(ix + Math.cos(a) * r0);
        const sy = Math.round(iy + Math.sin(a) * r0);
        occ[sy * N + sx] = 1; col[sy * N + sx] = hex("#fff5b8");
        occ[sy * N + sx + 1] = 1; col[sy * N + sx + 1] = hex("#ffd447");
      }
    }

    // Output with selective espresso-umber outline
    out.fill(0);
    for (let y = 26; y < 158; y++) {
      for (let x = 10; x < 156; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = col[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y < 86 && x < 106 ? outLit : outDark;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_bowling_mini_hi;
},
function(){
const rainbow_prism_spark_fx_hi = (() => {
  // 七色の菱形閃光が弾ける祝福光　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const edgeBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const PAL = {
    core: R("#8b74c9", "#b7a6f2", "#dbd4ff", "#f1eeff", "#fffdff"),
    ruby: R("#4a0e32", "#7c1545", "#b82358", "#e83f6f", "#ff7296", "#ffb8cc", "#fff2f6"),
    amber: R("#54210c", "#8f3b0d", "#c75d12", "#f08c1e", "#ffc23d", "#ffe587", "#fffbe0"),
    gold: R("#4a2d08", "#7d4f0a", "#bd8112", "#edb920", "#ffe04a", "#fff29e", "#fffff0"),
    emerald: R("#0c382e", "#126347", "#1e965b", "#37c76e", "#76eb8c", "#c0fad0", "#f2fff5"),
    teal: R("#0a2c47", "#0d5575", "#1487a6", "#27b8cf", "#6ce0f0", "#bef5fc", "#f0fdff"),
    cobalt: R("#131c4f", "#1e3485", "#2d5bc7", "#4c8ff0", "#82bfff", "#c7e2ff", "#f2f8ff"),
    violet: R("#2d114d", "#4f1e82", "#7b34bd", "#ab59eb", "#cf8cff", "#ebc9ff", "#faf2ff"),
    ink: hex("#26153e"),
    inkW: hex("#4e3470"),
    sparkW: hex("#fffef9"),
    sparkP: hex("#e9e0ff"),
    sparkB: hex("#c7e8ff"),
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    main[y * N + x] = c;
  }

  function addOutline(buf, ink, lim) {
    edgeBuf.fill(0);
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) {
          edgeBuf[i] = y < lim ? PAL.inkW : ink;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (edgeBuf[i]) buf[i] = edgeBuf[i];
  }

  function drawFacetGem(cx, cy, rx, ry, rot, ramp, flash, inkCol) {
    if (rx < 1.5 || ry < 1.5) return;
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.ceil(Math.max(rx, ry)) + 3;
    const x0 = Math.max(5, Math.floor(cx - pad));
    const x1 = Math.min(N - 6, Math.ceil(cx + pad));
    const y0 = Math.max(5, Math.floor(cy - pad));
    const y1 = Math.min(N - 6, Math.ceil(cy + pad));
    const tmp = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * cs + dy * sn) / rx;
        const v = (-dx * sn + dy * cs) / ry;
        const m = Math.abs(u) + Math.abs(v);
        if (m <= 1.0) {
          // 4 faceted bevel planes + specular crown
          let l = 0.5;
          if (m < 0.34) {
            l = 0.78 + (0.34 - m) * 0.55 - (u + v) * 0.25;
          } else if (u <= 0 && v <= 0) {
            l = 0.68 + (1 - m) * 0.28;
          } else if (u > 0 && v <= 0) {
            l = 0.48 + (1 - m) * 0.25;
          } else if (u <= 0 && v > 0) {
            l = 0.36 + (1 - m) * 0.22;
          } else {
            l = 0.14 + (1 - m) * 0.20;
          }
          // Subtle inner facet ridge gleam
          if (Math.abs(u) < 0.08 || Math.abs(v) < 0.08) l += 0.14;
          l = clamp(l + flash * 0.36 + (bayer(x, y) - 0.5) * 0.09, 0, 1);
          const idx = Math.min(ramp.length - 1, Math.floor(l * ramp.length));
          tmp.push(x, y, ramp[idx]);
        } else if (m <= 1.0 + 1.35 / Math.max(rx, ry)) {
          tmp.push(x, y, inkCol);
        }
      }
    }
    // Draw outline first, then faceted interior so bright gems stay crisp
    for (let i = 0; i < tmp.length; i += 3) {
      if (tmp[i + 2] === inkCol) put(tmp[i], tmp[i + 1], inkCol);
    }
    for (let i = 0; i < tmp.length; i += 3) {
      if (tmp[i + 2] !== inkCol) put(tmp[i], tmp[i + 1], tmp[i + 2]);
    }
    // Tiny top-left specular dot
    if (rx >= 5 && ry >= 5) {
      const gx = cx + (-0.28 * rx * cs + 0.24 * ry * sn);
      const gy = cy + (-0.28 * rx * sn - 0.24 * ry * cs);
      put(gx, gy, ramp[ramp.length - 1]);
      if (flash > 0.45) {
        put(gx - 1, gy, PAL.sparkW);
        put(gx + 1, gy, PAL.sparkW);
        put(gx, gy - 1, PAL.sparkW);
        put(gx, gy + 1, PAL.sparkW);
      }
    }
  }

  function drawStarCross(cx, cy, arm, thick, cEdge, cMid, cCore) {
    const r = Math.ceil(arm);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
        if (dx > arm || dy > arm) continue;
        // Concave 4-point astroid curve: (x/arm)^0.52 + (y/arm)^0.52 <= shape
        const ax = Math.pow(dx / arm, 0.56);
        const ay = Math.pow(dy / arm, 0.56);
        const d = ax + ay;
        const inner = (dx / thick) + (dy / thick);
        if (d <= 1.0 || inner <= 1.0) {
          if (d < 0.52 || inner < 0.55) put(x, y, cCore);
          else if (d < 0.78 || inner < 0.82) put(x, y, cMid);
          else put(x, y, cEdge);
        }
      }
    }
  }

  function drawMiniSpark(cx, cy, len, cCore, cRim) {
    if (len < 1) return;
    const n = Math.round(len);
    for (let i = -n; i <= n; i++) {
      const col = Math.abs(i) <= n * 0.45 ? cCore : cRim;
      put(cx + i, cy, col);
      put(cx, cy + i, col);
    }
    if (n >= 3) {
      put(cx - 1, cy - 1, cRim);
      put(cx + 1, cy - 1, cRim);
      put(cx - 1, cy + 1, cRim);
      put(cx + 1, cy + 1, cRim);
    }
  }

  function drawRayBurst(cx, cy, r0, r1, ang, colA, colB, phase) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    for (let r = r0; r <= r1; r += 1) {
      const t = (r - r0) / (r1 - r0 + 1);
      const x = Math.round(cx + cs * r);
      const y = Math.round(cy + sn * r);
      const d = bayer(x, y);
      const keep = (1 - t) * 0.85 + 0.15 * Math.sin(t * 9 - phase * 6.283);
      if (d < keep * 0.72) put(x, y, t < 0.45 ? colA : colB);
    }
  }

  // Primary outer rainbow gems positioned around (82, 82) matching the approved motif
  const GEMS = [
    { ang: -Math.PI / 2, dist: 45, rx: 10, ry: 13.5, rot: 0, ramp: PAL.ruby, ph: 0.0, group: 0 },
    { ang: -Math.PI / 4, dist: 43, rx: 8.5, ry: 11.5, rot: 0.78, ramp: PAL.amber, ph: 0.5, group: 1 },
    { ang: 0, dist: 46, rx: 13.5, ry: 10, rot: 0, ramp: PAL.gold, ph: 0.25, group: 0 },
    { ang: Math.PI / 4, dist: 42, rx: 8.5, ry: 11, rot: -0.78, ramp: PAL.emerald, ph: 0.75, group: 1 },
    { ang: Math.PI / 2, dist: 46, rx: 10, ry: 13.5, rot: 0, ramp: PAL.teal, ph: 0.5, group: 0 },
    { ang: (3 * Math.PI) / 4, dist: 42, rx: 8.5, ry: 11, rot: 0.78, ramp: PAL.cobalt, ph: 0.0, group: 1 },
    { ang: Math.PI, dist: 46, rx: 13.5, ry: 10, rot: 0, ramp: PAL.violet, ph: 0.75, group: 0 },
    { ang: (-3 * Math.PI) / 4, dist: 43, rx: 8.5, ry: 11.5, rot: -0.78, ramp: PAL.ruby, ph: 0.25, group: 1 },
  ];

  // Secondary smaller jewel chips nestled further out & between arms
  const CHIPS = [
    { ang: -1.16, dist: 56, rx: 5.2, ry: 6.8, rot: 0.4, ramp: PAL.amber, ph: 0.1 },
    { ang: -0.40, dist: 56, rx: 5.5, ry: 6.2, rot: -0.4, ramp: PAL.gold, ph: 0.3 },
    { ang: 0.42, dist: 55, rx: 5.2, ry: 6.5, rot: 0.4, ramp: PAL.emerald, ph: 0.55 },
    { ang: 1.18, dist: 56, rx: 5.0, ry: 6.5, rot: -0.3, ramp: PAL.teal, ph: 0.8 },
    { ang: 1.98, dist: 55, rx: 5.4, ry: 6.6, rot: 0.35, ramp: PAL.cobalt, ph: 0.2 },
    { ang: 2.74, dist: 56, rx: 5.2, ry: 6.4, rot: -0.4, ramp: PAL.violet, ph: 0.45 },
    { ang: -2.72, dist: 56, rx: 5.0, ry: 6.6, rot: 0.38, ramp: PAL.ruby, ph: 0.65 },
    { ang: -1.96, dist: 55, rx: 5.4, ry: 6.5, rot: -0.32, ramp: PAL.amber, ph: 0.9 },
  ];

  // Tiny inner chromatic droplets
  const INNER = [
    { ang: -0.78, dist: 27, ramp: PAL.amber, ph: 0.15 },
    { ang: 0.78, dist: 27, ramp: PAL.emerald, ph: 0.4 },
    { ang: 2.35, dist: 27, ramp: PAL.cobalt, ph: 0.65 },
    { ang: -2.35, dist: 27, ramp: PAL.violet, ph: 0.9 },
  ];

  // Crisp 8 tiny outer accent crosses
  const SPARKS = [
    { ang: -1.32, dist: 33, ph: 0.0 },
    { ang: -0.25, dist: 34, ph: 0.25 },
    { ang: 0.60, dist: 62, ph: 0.5 },
    { ang: 1.48, dist: 63, ph: 0.75 },
    { ang: 2.18, dist: 34, ph: 0.15 },
    { ang: 2.95, dist: 63, ph: 0.4 },
    { ang: -2.10, dist: 62, ph: 0.65 },
    { ang: -0.62, dist: 63, ph: 0.9 },
  ];

  return function(frame = 0) {
    main.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    const tau = Math.PI * 2;
    const cx = 82, cy = 82;

    // 1. Subtle radial shimmer rays behind gems
    for (let i = 0; i < 8; i++) {
      const a = i * (tau / 8);
      const pulse = 0.5 + 0.5 * Math.sin(p * tau * 2 + i * 1.1);
      drawRayBurst(cx, cy, 18, 42 + pulse * 10, a, PAL.sparkP, PAL.core[1], p + i * 0.12);
    }

    // 2. Central luminous 4-point star with chromatic border aura
    const breath = Math.sin(p * tau * 2);
    const armMain = 36 + breath * 3.5;
    const armSub = 22 - breath * 2.0;
    // Diagonal minor cross first
    drawStarCross(cx, cy, armSub * 0.9, 9, PAL.core[0], PAL.core[2], PAL.core[4]);
    // Primary upright 4-point star silhouette + soft lavender outer bevel
    drawStarCross(cx, cy, armMain + 2, 13, PAL.core[0], PAL.core[1], PAL.core[3]);
    drawStarCross(cx, cy, armMain, 11.5, PAL.core[1], PAL.core[3], PAL.core[4]);
    // Selective deep violet edge only on center star outer perimeter
    edgeBuf.fill(0);
    for (let y = 32; y < 132; y++) {
      const row = y * N;
      for (let x = 32; x < 132; x++) {
        const i = row + x;
        if (main[i]) continue;
        if (main[i - 1] === PAL.core[0] || main[i + 1] === PAL.core[0] || main[i - N] === PAL.core[0] || main[i + N] === PAL.core[0]) {
          edgeBuf[i] = y < 82 ? PAL.inkW : PAL.ink;
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (edgeBuf[i]) main[i] = edgeBuf[i];

    // Inner bright core diamond ring
    drawFacetGem(cx, cy, 10 + breath * 1.5, 10 + breath * 1.5, 0, PAL.core, 0.8 + 0.2 * breath, PAL.core[2]);

    // 3. Subtle chromatic diamond dots nestled near center
    for (const d of INNER) {
      const w = Math.sin((p + d.ph) * tau * 2);
      const r = d.dist + w * 2.5;
      const sx = cx + Math.cos(d.ang) * r;
      const sy = cy + Math.sin(d.ang) * r;
      const sz = 4.2 + w * 1.1;
      drawFacetGem(sx, sy, sz, sz, 0.78, d.ramp, Math.max(0, w), d.ramp[0]);
    }

    // 4. Outer rainbow diamond crystals
    for (const g of GEMS) {
      const w = Math.sin((p + g.ph) * tau * 2);
      const wave = 0.5 + 0.5 * w;
      const rad = g.dist + wave * 6.0;
      const gx = cx + Math.cos(g.ang) * rad;
      const gy = cy + Math.sin(g.ang) * rad;
      const sc = 0.86 + wave * 0.22;
      drawFacetGem(gx, gy, g.rx * sc, g.ry * sc, g.rot, g.ramp, Math.max(0, w), g.ramp[0]);
      // Crisp twinkling cross rays at crystal peak
      if (wave > 0.72) {
        const sl = 3 + Math.round((wave - 0.72) * 14);
        drawMiniSpark(gx, gy, sl, PAL.sparkW, g.ramp[5]);
      }
    }

    // 5. Secondary rainbow chips
    for (const ch of CHIPS) {
      const w = Math.sin((p + ch.ph) * tau * 2);
      const wave = 0.5 + 0.5 * w;
      const rad = ch.dist + wave * 5.0;
      const gx = cx + Math.cos(ch.ang) * rad;
      const gy = cy + Math.sin(ch.ang) * rad;
      const sc = 0.78 + wave * 0.28;
      drawFacetGem(gx, gy, ch.rx * sc, ch.ry * sc, ch.rot, ch.ramp, Math.max(0, w), ch.ramp[0]);
    }

    // 6. Floating micro-sparks
    for (const sp of SPARKS) {
      const w = 0.5 + 0.5 * Math.sin((p + sp.ph) * tau * 2);
      if (w < 0.28) continue;
      const rad = sp.dist + (w - 0.5) * 4;
      const sx = cx + Math.cos(sp.ang) * rad;
      const sy = cy + Math.sin(sp.ang) * rad;
      const len = 1 + Math.round(w * 3.8);
      drawMiniSpark(sx, sy, len, PAL.sparkW, PAL.sparkB);
    }

    // Crisp center glint
    drawMiniSpark(cx, cy, 8 + Math.round(breath * 2), PAL.sparkW, PAL.core[3]);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rainbow_prism_spark_fx_hi;
},
function(){
const smart_plant_soil_probe_hi = (() => {
  // 土に挿す二本針の水分センサー　12fps・34コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const work = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.35) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#1a2433"),
    inkM: hex("#324457"),
    inkL: hex("#576d82"),
    ceramic: R("#5a707c", "#748f99", "#93afb6", "#b6cdd0", "#d4e4e4", "#e7f1ee", "#f6faf6", "#ffffff"),
    collar: R("#26444a", "#32666b", "#468989", "#65ab9e", "#94cdb9", "#c8e8d6"),
    bezel: R("#172130", "#223146", "#314761", "#47627e", "#67849e", "#93b0c4"),
    glass: R("#081938", "#0d2a5c", "#14418a", "#1e5db3", "#317fd9", "#5ca8f5", "#9ad1ff"),
    drop: R("#0e4a9c", "#1972d1", "#2ba2f0", "#5ad0ff", "#9cebff", "#d6faff", "#ffffff"),
    metal: R("#2d3c4d", "#43566b", "#60758c", "#8298b0", "#a6bad0", "#c9d9e8", "#e8f1f8", "#ffffff"),
    signal: R("#1669b8", "#2d9ef0", "#6ed4ff", "#c9f4ff"),
  };

  const cx = 82, headY = 58;
  const rOuterX = 39, rOuterY = 36;
  const rBezelX = 29, rBezelY = 27;
  const rGlassX = 24, rGlassY = 22.5;

  function setBase(x, y, c) {
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const i = y * N + x;
    base[i] = c;
    occ[i] = 1;
  }

  // 1. Two tapered metallic silver probes extending straight down
  const prongCenters = [66, 98];
  for (const px of prongCenters) {
    for (let y = 89; y <= 148; y++) {
      const t = (y - 89) / (148 - 89);
      let halfW = 7.4;
      if (t < 0.08) halfW = 8.4 - t * 12;
      else if (t > 0.72) {
        const u = (t - 0.72) / 0.28;
        halfW = 7.4 * (1 - u * 0.88);
      }
      const x0 = Math.floor(px - halfW);
      const x1 = Math.ceil(px + halfW);
      for (let x = x0; x <= x1; x++) {
        const u = (x - px) / Math.max(1, halfW);
        // Cylindrical metallic normal with crisp specular streak left of center
        let l = 0.45 + Math.cos((u + 0.36) * 1.45) * 0.40;
        if (Math.abs(u + 0.35) < 0.19) l += 0.22; // bright brushed gleam
        if (u > 0.55) l -= 0.14;
        // Subtle vertical brushed streaks + tip darkening
        const streak = (hash(x, 11) - 0.5) * 0.10 + (hash(x, Math.floor(y * 0.5)) - 0.5) * 0.04;
        l += streak;
        // Recessed vertical measurement slot groove along middle
        if (t > 0.12 && t < 0.74 && Math.abs(u - 0.05) < 0.18) {
          l = 0.12 + (u + 0.13) * 0.9;
        }
        // Dark mounting shadow right below ceramic collar
        if (t < 0.10) l -= (0.10 - t) * 2.8;
        if (t > 0.78) l += 0.08 * (1 - Math.abs(u));
        setBase(x, y, pick(PAL.metal, l, x, y, 0.32));
      }
    }
    // Small inner bevel seam separating prong top sleeve
    for (let x = Math.round(px - 8); x <= Math.round(px + 8); x++) {
      if (occ[95 * N + x]) base[95 * N + x] = PAL.metal[1];
      if (occ[96 * N + x]) base[96 * N + x] = PAL.metal[5];
    }
    // Tiny horizontal measurement tick notches on metal prong
    for (const ty of [110, 122, 134]) {
      setBase(px - 4, ty, PAL.metal[0]);
      setBase(px - 3, ty, PAL.metal[1]);
      setBase(px + 3, ty, PAL.metal[1]);
      setBase(px + 4, ty, PAL.metal[0]);
    }
  }

  // 2. Round teal-mint rubber collar housing under the white head
  for (let y = 76; y <= 97; y++) {
    for (let x = 44; x <= 120; x++) {
      const u = (x - cx) / 36;
      const v = (y - 68) / 28;
      if (u * u + v * v <= 1.0 && y >= 78) {
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - (y - 84) * (y - 84) / 320));
        let l = 0.25 + z * 0.45 - u * 0.25 - ((y - 86) / 14) * 0.20;
        if (Math.abs(y - 89) <= 1) l -= 0.14;
        setBase(x, y, pick(PAL.collar, l, x, y, 0.3));
      }
    }
  }

  // 3. Matte white ceramic circular head body
  for (let y = 18; y <= 96; y++) {
    for (let x = 40; x <= 124; x++) {
      const u = (x - cx) / rOuterX;
      const v = (y - headY) / rOuterY;
      const d2 = u * u + v * v;
      if (d2 <= 1.0) {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        // Soft studio top-left key light + subtle bounce rim bottom-right
        let l = 0.26 + 0.72 * Math.max(0, -0.45 * u - 0.55 * v + 0.68 * z);
        if (d2 > 0.84 && u > 0.15 && v > 0.25) l += 0.10; // soft bounce rim
        // Fine matte ceramic micro-texture
        l += (hash(x, y) - 0.5) * 0.04;
        // Subtle collar cast shadow near lower curve
        if (v > 0.72) l -= (v - 0.72) * 0.65;
        setBase(x, y, pick(PAL.ceramic, l, x, y, 0.36));
      }
    }
  }

  // 4. Recessed dark anodized bezel ring
  for (let y = 26; y <= 88; y++) {
    for (let x = 50; x <= 114; x++) {
      const u = (x - cx) / rBezelX;
      const v = (y - headY) / rBezelY;
      const d = Math.hypot(u, v);
      if (d <= 1.0) {
        // Chamfered outer bezel catching bottom-right inner light & top-left shadow
        let l = 0.42 + u * 0.22 + v * 0.28;
        if (d > 0.90) l -= 0.20;
        if (d < 0.88 && d > 0.80) l = 0.65 - u * 0.25 - v * 0.25;
        setBase(x, y, pick(PAL.bezel, l, x, y, 0.3));
      }
    }
  }

  // 5. Selective outline around base silhouette (1px top/sides, firm 2px bottom & prongs)
  const outlined = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) {
        outlined[i] = base[i];
        continue;
      }
      const near = occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N];
      if (near) {
        outlined[i] = y < 40 ? PAL.inkL : y > 105 || x > 106 ? PAL.inkD : PAL.inkM;
      }
    }
  }
  // Extra bottom shadow pixel for weight
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!outlined[i] && y > 86 && occ[i - N] && !occ[i + N] && !occ[i - 2 * N]) continue;
      if (!outlined[i] && y > 90 && occ[i - N] && y < 149) outlined[i] = PAL.inkD;
    }
  }
  // Crisp thin divider outline between ceramic head and bezel/collar
  for (let y = 20; y <= 94; y++) {
    for (let x = 42; x <= 122; x++) {
      const u = (x - cx) / rOuterX;
      const v = (y - headY) / rOuterY;
      const d = Math.hypot(u, v);
      if (Math.abs(d - 0.745) < 0.025 && y < 86) {
        outlined[y * N + x] = y < 56 ? PAL.inkD : PAL.inkM;
      }
    }
  }
  // Crisp seam where ceramic body meets teal collar
  for (let x = 50; x <= 114; x++) {
    const u = (x - cx) / 36;
    if (Math.abs(u) <= 0.92) {
      const sy = Math.round(78 + Math.sqrt(Math.max(0, 1 - u * u)) * 12);
      if (sy >= 78 && sy <= 94 && occ[sy * N + x]) outlined[sy * N + x] = PAL.inkD;
    }
  }

  // Tiny sensor status dot at bottom rim of white ceramic
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) {
        outlined[(85 + dy) * N + (cx + dx)] = (dx <= 0 && dy <= 0) ? PAL.ceramic[7] : PAL.inkM;
      }
    }
  }

  // Helper to draw clean curved signal arcs at top right
  function drawArc(cx0, cy0, rad, a0, a1, thick, col) {
    const steps = Math.ceil((a1 - a0) * rad * 2.5);
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      const px = cx0 + Math.cos(a) * rad;
      const py = cy0 + Math.sin(a) * rad;
      for (let oy = -thick; oy <= thick; oy++) {
        for (let ox = -thick; ox <= thick; ox++) {
          if (ox * ox + oy * oy <= thick * thick + 0.2) {
            const x = Math.round(px + ox), y = Math.round(py + oy);
            if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5) work[y * N + x] = col;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    work.set(outlined);
    const t = ((frame % 34) + 34) % 34;
    const ph = t / 34;
    const glow = 0.5 - 0.5 * Math.cos((ph + 0.22) * Math.PI * 2); // starts gently lit on frame 0

    // Dynamic sapphire glass lens + luminous blue bounce light
    for (let y = 34; y <= 82; y++) {
      for (let x = 56; x <= 108; x++) {
        const u = (x - cx) / rGlassX;
        const v = (y - headY) / rGlassY;
        const d = Math.hypot(u, v);
        if (d > 1.0) continue;
        // Radial glow radiating from center droplet
        const g = Math.max(0, 1 - d * 1.15) * (0.28 + 0.62 * glow);
        const shade = clamp(0.18 + (1 - d) * 0.25 + g * 0.55 - v * 0.14 - u * 0.10, 0, 1);
        let col = pick(PAL.glass, shade, x, y, 0.35);

        // Glass concentric subtle scan ring
        if (Math.abs(d - 0.78) < 0.045 && glow > 0.35 && bayer(x, y) < glow * 0.65) {
          col = PAL.glass[5];
        }
        // Crisp curved glass specular arc on upper-left
        if (d > 0.58 && d < 0.77 && u < -0.10 && v < -0.10 && Math.abs(Math.atan2(v, u) + 2.32) < 0.58) {
          col = (d > 0.63 && d < 0.72) ? PAL.drop[6] : PAL.glass[6];
        }
        work[y * N + x] = col;
      }
    }

    // Center glowing water droplet icon (clean classic teardrop SDF)
    for (let y = 41; y <= 75; y++) {
      for (let x = 68; x <= 96; x++) {
        const dx = (x - cx) / 10.2;
        const dy = (y - 61) / 10.5;
        // Taper top smoothly into a crisp water droplet point
        const pinch = dy < 0 ? Math.max(0.12, 1 + dy * 0.58) : 1.0;
        const dist = Math.hypot(dx / pinch, dy);
        if (dist <= 1.0 && dy >= -1.55) {
          const inner = Math.max(0, 1 - dist);
          let l = 0.25 + inner * 0.42 + glow * 0.38 - dx * 0.20 - dy * 0.12;
          if (dy < -0.3 && dx < 0.1) l += 0.12;
          let col = pick(PAL.drop, l, x, y, 0.3);
          // Bright crisp wet highlight spot on droplet left flank
          if (Math.hypot(dx + 0.32, dy - 0.15) < 0.22) col = PAL.drop[6];
          if (Math.hypot(dx + 0.24, dy + 0.42) < 0.13) col = PAL.drop[6];
          // Outer soft cyan halo rim on peak
          if (dist > 0.84 && glow > 0.4) col = PAL.drop[glow > 0.72 ? 5 : 4];
          work[y * N + x] = col;
        } else if (dist <= 1.14 && dy >= -1.62 && glow > 0.32) {
          if (bayer(x, y) < (glow - 0.25) * 0.85) {
            work[y * N + x] = glow > 0.72 ? PAL.signal[2] : PAL.signal[1];
          }
        }
      }
    }

    // Subtle blue bounce light kissing the inner bezel bottom edge
    if (glow > 0.25) {
      for (let y = 27; y <= 87; y++) {
        for (let x = 51; x <= 113; x++) {
          const d = Math.hypot((x - cx) / rGlassX, (y - headY) / rGlassY);
          if (d > 1.02 && d < 1.13 && bayer(x, y) < glow * 0.55) {
            work[y * N + x] = glow > 0.65 ? PAL.signal[2] : PAL.signal[0];
          }
        }
      }
    }

    // Wireless/notification blue arc ripples pulsing cleanly off upper-right head corner
    if (glow > 0.14) {
      drawArc(109, 32, 11 + glow * 3, -1.35, -0.05, 1.1, PAL.inkM);
      drawArc(109, 32, 11 + glow * 3, -1.30, -0.10, 0.7, glow > 0.65 ? PAL.signal[3] : PAL.signal[2]);
    }
    if (glow > 0.45) {
      drawArc(111, 30, 19 + glow * 4, -1.25, -0.18, 0.9, PAL.signal[1]);
    }

    // Tiny status LED pulse on lower collar front
    const ledC = glow > 0.58 ? PAL.signal[3] : glow > 0.28 ? PAL.signal[2] : PAL.signal[0];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        work[(85 + dy) * N + (cx + dx)] = (dx === 0 && dy === 0 && glow > 0.45) ? PAL.drop[6] : ledC;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_plant_soil_probe_hi;
},
function(){
const desktop_paper_spike_hi = (() => {
  // 伝票を刺す真鍮の伝票差し　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const edge = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.35) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#2b1c12"),
    inkM: hex("#4d331d"),
    inkL: hex("#735133"),
    inkP: hex("#4a424d"),
    brass: R("#3d220b", "#613811", "#8c5416", "#b8781d", "#db9e2a", "#f2c144", "#ffe06b", "#fff3ad", "#fffff0"),
    steel: R("#38424d", "#5b6978", "#8897a6", "#bac6d1", "#e2ebf2", "#ffffff"),
    paper: R("#827a82", "#a89fa3", "#c9c0bd", "#e0d8d1", "#efe8df", "#f7f3eb", "#fffdfa"),
    print: hex("#6e656c"),
    stamp: hex("#cc4b4b"),
    hole: hex("#3b2e26"),
  };

  const cx = 82;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    buf[y * N + x] = c;
  }

  function drawBrassBase(yCenter) {
    // Stepped turned antique brass dome base with horizontal rim lip
    const xMin = 29, xMax = 135;
    for (let y = 113; y <= 148; y++) {
      const dy = (y - yCenter);
      for (let x = xMin; x <= xMax; x++) {
        const dx = x - cx;
        // Lower thick flange ellipse (122..148)
        const flange = (dx * dx) / (50 * 50) + ((y - 134) * (y - 134)) / (13 * 13);
        const rimTop = (dx * dx) / (48 * 48) + ((y - 130) * (y - 130)) / (11.5 * 11.5);
        // Upper dome pedestal (114..132)
        const dome = (dx * dx) / (37 * 37) + ((y - 127) * (y - 127)) / (13 * 13);
        const neck = (dx * dx) / (11 * 11) + ((y - 117) * (y - 117)) / (4.5 * 4.5);

        let hit = false;
        let l = 0.4;
        if (neck <= 1.0 && y <= 120) {
          hit = true;
          l = 0.35 + 0.48 * Math.cos(((dx / 11) + 0.32) * 1.4);
          if (Math.abs(y - 118) < 1.2) l -= 0.20;
        } else if (dome <= 1.0 && y >= 117 && y <= 130) {
          hit = true;
          const u = dx / 37, v = (y - 127) / 13;
          const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.75));
          l = 0.20 + 0.76 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
          // Lathe concentric spun bands + subtle hammered dimple grain
          l += Math.sin(z * 16) * 0.06 + (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.07;
          if (u < -0.15 && u > -0.58 && v < 0.0) l += 0.14;
        } else if (rimTop <= 1.0 && y >= 122 && y <= 141) {
          hit = true;
          const u = dx / 48, v = (y - 130) / 11.5;
          l = 0.28 + 0.56 * Math.max(0, -0.42 * u - 0.45 * v + 0.60);
          if (Math.abs(Math.hypot(u, v) - 0.88) < 0.06) l += 0.18; // bright bevel ring
        } else if (flange <= 1.0 && y >= 131) {
          hit = true;
          const u = dx / 50, v = (y - 134) / 13;
          l = 0.14 + 0.48 * Math.max(0, -0.35 * u + 0.45) - Math.max(0, v) * 0.34;
          if (v > 0.68 && u < 0.25 && u > -0.55) l += 0.15; // warm table bounce rim
          l += Math.sin(v * 20) * 0.05;
        }

        if (hit) {
          // Subtle cast shadow under spike center
          if (y < 126 && Math.hypot(dx / 15, (y - 120) / 5) < 1.0) l *= 0.68;
          put(x, y, pick(PAL.brass, l, x, y, 0.34));
        }
      }
    }
  }

  function drawSpike(yTop, yBot) {
    for (let y = yTop; y <= yBot; y++) {
      const tip = y - yTop;
      const hw = tip < 9 ? 0.6 + (tip / 9) * 2.2 : 2.8;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / Math.max(1, hw);
        let l = 0.42 + Math.cos((u + 0.35) * 1.45) * 0.48;
        if (tip < 5) l += 0.25;
        put(x, y, pick(PAL.steel, l, x, y, 0.25));
      }
    }
  }

  const localMask = new Uint8Array(N * N);

  function drawReceiptShifted(shiftX, cy, wHalf, hHalf, tilt, curl, hasRedHeader, shadowBelow) {
    const rcx = cx + shiftX;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const padX = Math.ceil(wHalf + Math.abs(hHalf * sn) + 8);
    const padY = Math.ceil(hHalf + Math.abs(wHalf * sn) + 12);
    const y0 = Math.max(6, Math.floor(cy - padY));
    const y1 = Math.min(N - 7, Math.ceil(cy + padY));
    const x0 = Math.max(6, Math.floor(rcx - padX));
    const x1 = Math.min(N - 7, Math.ceil(rcx + padX));

    const pts = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - rcx;
        const dy = y - cy;
        const lx = dx * cs + dy * sn;
        const bend = Math.sin(lx / wHalf * 1.7) * curl;
        const ly = (-dx * sn + dy * cs) - bend;
        if (Math.abs(lx) <= wHalf && Math.abs(ly) <= hHalf) {
          const u = lx / wHalf, v = ly / hHalf;
          let l = 0.84 - u * 0.12 - v * 0.16 + bend * 0.025;
          if (Math.abs(v) > 0.84 && v > 0) l -= 0.16;
          if (Math.abs(u) > 0.90) l -= 0.09;
          l += (hash(x, y) - 0.5) * 0.04;
          let col = pick(PAL.paper, l, x, y, 0.28);

          const lyRow = Math.round(ly);
          if (hasRedHeader && lyRow >= -hHalf + 4 && lyRow <= -hHalf + 6 && lx > -wHalf + 8 && lx < -wHalf + 26 && (Math.round(lx) & 3) !== 3) {
            col = PAL.stamp;
          } else if (lyRow === -Math.round(hHalf * 0.35) && lx > -wHalf + 7 && lx < wHalf - 12 && (Math.round(lx) % 5 !== 4)) {
            col = PAL.print;
          } else if (lyRow === 0 && lx > -wHalf + 7 && lx < wHalf - 18 && (Math.round(lx) % 4 !== 3)) {
            col = PAL.print;
          } else if (lyRow === Math.round(hHalf * 0.36) && lx > -wHalf + 7 && lx < wHalf - 25 && (Math.round(lx) % 6 !== 5)) {
            col = PAL.print;
          } else if (lyRow === Math.round(hHalf * 0.62) && lx > wHalf - 24 && lx < wHalf - 7 && (Math.round(lx) & 1) === 0) {
            col = PAL.stamp;
          }
          const hd = Math.hypot(lx * 0.85, ly * 1.15);
          if (hd < 2.2) col = PAL.hole;
          else if (hd < 4.4 && v > -0.2) col = PAL.paper[1];
          pts.push(x, y, col);
        }
      }
    }

    if (shadowBelow) {
      for (let i = 0; i < pts.length; i += 3) {
        const sx = pts[i], sy = pts[i + 1] + 4;
        if (sy < N - 5 && buf[sy * N + sx] && bayer(sx, sy) < 0.62) {
          buf[sy * N + sx] = PAL.paper[0];
        }
      }
    }

    for (let i = 0; i < pts.length; i += 3) localMask[pts[i + 1] * N + pts[i]] = 1;
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1], idx = y * N + x;
      if (!localMask[idx - 1] || !localMask[idx + 1] || !localMask[idx - N] || !localMask[idx + N]) {
        buf[idx] = PAL.inkP;
      } else {
        buf[idx] = pts[i + 2];
      }
    }
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1];
      if (!localMask[(y + 1) * N + x]) {
        put(x, y + 1, PAL.paper[1]);
        put(x, y + 2, PAL.inkM);
      }
    }
    for (let i = 0; i < pts.length; i += 3) localMask[pts[i + 1] * N + pts[i]] = 0;
  }

  // Render a slightly warped rectangular receipt sheet pierced at (cx, sy)
  function drawReceipt(cy, wHalf, hHalf, tilt, curl, hasRedHeader, shadowBelow, fade = 1) {
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const padX = Math.ceil(wHalf + Math.abs(hHalf * sn) + 8);
    const padY = Math.ceil(hHalf + Math.abs(wHalf * sn) + 12);
    const y0 = Math.max(6, Math.floor(cy - padY));
    const y1 = Math.min(N - 7, Math.ceil(cy + padY));
    const x0 = Math.max(6, Math.floor(cx - padX));
    const x1 = Math.min(N - 7, Math.ceil(cx + padX));

    // Track local sheet mask for crisp selective outline
    const pts = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (fade < 1 && bayer(x, y) > fade) continue;
        const dx = x - cx;
        const dy = y - cy;
        // Undo gentle tilt and add perspective foreshortening + paper curl wave
        const lx = dx * cs + dy * sn;
        const bend = Math.sin(lx / wHalf * 1.7) * curl;
        const ly = (-dx * sn + dy * cs) - bend;
        if (Math.abs(lx) <= wHalf && Math.abs(ly) <= hHalf) {
          // Thickness shadow edge along bottom lip
          const u = lx / wHalf, v = ly / hHalf;
          let l = 0.80 - u * 0.14 - v * 0.18 + bend * 0.025;
          if (Math.abs(v) > 0.84 && v > 0) l -= 0.18; // curled bottom crease
          if (Math.abs(u) > 0.90) l -= 0.10;
          // Soft cotton paper grain
          l += (hash(x, y) - 0.5) * 0.055;
          let col = pick(PAL.paper, l, x, y, 0.34);

          // Printed receipt typography bars & stamp
          const lyRow = Math.round(ly);
          if (hasRedHeader && lyRow >= -hHalf + 4 && lyRow <= -hHalf + 6 && lx > -wHalf + 8 && lx < -wHalf + 26 && (Math.round(lx) & 3) !== 3) {
            col = PAL.stamp;
          } else if (lyRow === -Math.round(hHalf * 0.35) && lx > -wHalf + 7 && lx < wHalf - 12 && (Math.round(lx) % 5 !== 4)) {
            col = PAL.print;
          } else if (lyRow === 0 && lx > -wHalf + 7 && lx < wHalf - 18 && (Math.round(lx) % 4 !== 3)) {
            col = PAL.print;
          } else if (lyRow === Math.round(hHalf * 0.36) && lx > -wHalf + 7 && lx < wHalf - 25 && (Math.round(lx) % 6 !== 5)) {
            col = PAL.print;
          } else if (lyRow === Math.round(hHalf * 0.62) && lx > wHalf - 24 && lx < wHalf - 7 && (Math.round(lx) & 1) === 0) {
            col = PAL.stamp;
          }

          // Pinhole shadow where needle pierces sheet
          const hd = Math.hypot(lx * 0.85, ly * 1.15);
          if (hd < 2.2) col = PAL.hole;
          else if (hd < 4.4 && v > -0.2) col = PAL.paper[1];

          pts.push(x, y, col);
        }
      }
    }

    // Cast dark contact shadow softly onto layer below
    if (shadowBelow) {
      for (let i = 0; i < pts.length; i += 3) {
        const sx = pts[i], sy = pts[i + 1] + 4;
        if (sy >= N - 5) continue;
        const idx = sy * N + sx;
        if (buf[idx] && bayer(sx, sy) < 0.62) {
          buf[idx] = PAL.paper[0];
        }
      }
    }

    for (let i = 0; i < pts.length; i += 3) localMask[pts[i + 1] * N + pts[i]] = 1;
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1];
      const idx = y * N + x;
      if (!localMask[idx - 1] || !localMask[idx + 1] || !localMask[idx - N] || !localMask[idx + N]) {
        buf[idx] = PAL.inkP;
      } else {
        buf[idx] = pts[i + 2];
      }
    }
    // Crisp side edge thickness (+2px shaded lip beneath each sheet)
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1];
      if (!localMask[(y + 1) * N + x] && fade > 0.6) {
        put(x, y + 1, PAL.paper[1]);
        put(x, y + 2, PAL.inkM);
      }
    }
    for (let i = 0; i < pts.length; i += 3) localMask[pts[i + 1] * N + pts[i]] = 0;
  }

  // Precompute static antique brass base once for blazing fast per-frame rendering
  const baseBrass = new Uint32Array(N * N);
  buf.fill(0);
  drawBrassBase(131);
  baseBrass.set(buf);

  // Precompute the 3 bounce states of (brass base + spike + 3 stacked receipts) once at init!
  const baseStacks = [];
  for (let b = 0; b <= 2; b++) {
    buf.set(baseBrass);
    drawSpike(22, 118);
    drawReceipt(108 + b, 38, 12, -0.09, 2.2, false, true, 1.0);
    drawSpike(22, 108 + b);
    drawReceipt(96 + b, 39, 12, 0.08, 2.6, true, true, 1.0);
    drawSpike(22, 96 + b);
    drawReceipt(84 + b, 38, 12, -0.04, 2.0, true, true, 1.0);
    drawSpike(19, 85 + b);
    const snap = new Uint32Array(N * N);
    snap.set(buf);
    baseStacks.push(snap);
  }

  function addGlobalOutline() {
    edge.fill(0);
    for (let y = 16; y <= 150; y++) {
      const row = y * N;
      const ink = y < 48 ? PAL.inkL : y > 120 ? PAL.inkD : PAL.inkM;
      for (let x = 24; x <= 140; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) {
          edge[i] = ink;
        }
      }
    }
    for (let y = 16; y <= 150; y++) {
      const row = y * N;
      for (let x = 24; x <= 140; x++) {
        const i = row + x;
        if (edge[i]) buf[i] = edge[i];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;

    // Receipt landing cycle: always crisp & solid (zero stipple mesh!)
    // Glides lightly down from upper tip (0..0.46), settles with gentle bounce (0.46..0.64),
    // rests snugly on stack (0.64..0.76), then gracefully arcs upward on a light breeze (0.76..1.0)
    let dropY = 34;
    let dropXShift = 0;
    let tilt = 0.09;
    let curl = 3.2;
    let bounceStack = 0;

    if (p < 0.46) {
      const u = p / 0.46;
      const ease = 1 - Math.pow(1 - u, 1.85);
      dropY = 34 + ease * 39;
      dropXShift = Math.sin(u * Math.PI * 2.0) * 3.5 * (1 - u);
      tilt = 0.13 * Math.cos(u * Math.PI * 1.6) * (1 - u * 0.65) - 0.04 * u;
      curl = 3.4 * (1 - u * 0.45);
    } else if (p < 0.64) {
      const u = (p - 0.46) / 0.18;
      dropY = 73 + Math.sin(u * Math.PI) * 3.0;
      bounceStack = Math.round(Math.sin(u * Math.PI) * 2.0);
      tilt = -0.04 + 0.02 * Math.sin(u * Math.PI);
      curl = 1.9;
    } else if (p < 0.76) {
      dropY = 73;
      tilt = -0.04;
      curl = 1.9;
    } else {
      const u = (p - 0.76) / 0.24;
      const ease = u * u * (3 - 2 * u);
      dropY = 73 - ease * 39;
      dropXShift = -Math.sin(u * Math.PI) * 5.0;
      tilt = -0.04 + ease * 0.13;
      curl = 1.9 + ease * 1.3;
    }

    // Blit precomputed base + spike + 3 stacked receipts for current bounce offset
    buf.set(baseStacks[bounceStack]);

    // 5. Crisp solid fourth receipt descending gracefully onto the needle!
    drawReceiptShifted(dropXShift, dropY, 37, 13, tilt, curl, true, dropY > 60);
    // Show needle tip poking cleanly through once the sheet skewers onto it
    if (dropY > 36 && Math.abs(dropXShift) < 4) drawSpike(19, Math.round(dropY));

    // Tiny breeze shimmer lines on impact
    if (p > 0.45 && p < 0.58) {
      const k = (p - 0.45) / 0.13;
      const dx = Math.round(42 + k * 7);
      put(cx - dx, 76, PAL.brass[7]);
      put(cx - dx - 2, 74, PAL.paper[6]);
      put(cx + dx, 75, PAL.brass[7]);
      put(cx + dx + 2, 73, PAL.paper[6]);
    }

    addGlobalOutline();

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desktop_paper_spike_hi;
},
function(){
const town_bell_fire_post_hi = (() => {
  // 軒下の小さな半鐘付き通報柱　12fps・45コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const work = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.34) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#221720"),
    inkM: hex("#3b2626"),
    inkL: hex("#63362b"),
    wood: R("#331a12", "#4d271a", "#6e3822", "#914d2e", "#b5693d", "#d48855"),
    roof: R("#4a1019", "#781722", "#a82128", "#d43330", "#ee5446", "#ff8469"),
    gold: R("#592f0b", "#8f5112", "#c7811c", "#ebb22d", "#ffd859", "#fff2a6"),
    stone: R("#2b3242", "#414b61", "#5d6a82", "#7e8ea8", "#a4b3c9"),
    boxR: R("#59121e", "#8f1b2b", "#c92b39", "#ed4e52", "#ff8780"),
    white: R("#9ea9b8", "#ccd4de", "#f0f3f7", "#ffffff"),
    iron: R("#171c29", "#252c3e", "#374259", "#4f5e78", "#6d7f9c", "#95a8c4", "#c5d4e8"),
    mallet: R("#3d2213", "#63381d", "#8e542a", "#bd763e", "#e3a163"),
    wave: R("#a85f10", "#e69f1f", "#ffd94a", "#fff7b8"),
  };

  function setP(buf, m, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    buf[i] = c;
    if (m) m[i] = 1;
  }

  function drawStatic() {
    // 1. Chiseled stone plinth base on left
    for (let y = 132; y <= 149; y++) {
      const half = y < 137 ? 17 : 21;
      for (let x = 51 - half; x <= 51 + half; x++) {
        const u = (x - 51) / half;
        const v = (y - 132) / 17;
        let l = 0.56 - u * 0.25 - v * 0.34;
        if (y === 132 || y === 137) l += 0.22;
        if (Math.abs(u) > 0.85) l -= 0.14;
        l += (hash(x, y) - 0.5) * 0.08;
        setP(base, occ, x, y, pick(PAL.stone, l, x, y, 0.35));
      }
    }

    // 2. Sturdy timber vertical post rising from stone base
    for (let y = 43; y <= 133; y++) {
      for (let x = 44; x <= 58; x++) {
        const u = (x - 51) / 7;
        let l = 0.48 - u * 0.28 + Math.sin(x * 0.85 + Math.sin(y * 0.08) * 1.4) * 0.10;
        if (y < 62) l -= 0.18; // roof eaves shadow
        if (y > 125) l -= 0.12;
        setP(base, occ, x, y, pick(PAL.wood, l, x, y, 0.3));
      }
    }

    // 3. Curved horizontal cross-arm beam holding bell
    for (let x = 44; x <= 119; x++) {
      for (let y = 44; y <= 55; y++) {
        const v = (y - 49.5) / 5.5;
        let l = 0.52 - v * 0.30 + Math.sin(y * 0.9 + x * 0.06) * 0.08;
        if (y < 48) l -= 0.16; // eaves shade
        setP(base, occ, x, y, pick(PAL.wood, l, x, y, 0.3));
      }
    }
    // Diagonal timber knee-brace
    for (let i = 0; i <= 26; i++) {
      const tx = 58 + i;
      const ty = 78 - i;
      for (let k = -3; k <= 3; k++) {
        const l = 0.45 - k * 0.10;
        setP(base, occ, tx, ty + k, pick(PAL.wood, l, tx, ty + k, 0.28));
      }
    }

    // 4. Red enameled fire alarm call-box mounted on the post
    for (let y = 97; y <= 125; y++) {
      for (let x = 35; x <= 62; x++) {
        const u = (x - 48.5) / 13.5, v = (y - 111) / 14;
        let l = 0.62 - u * 0.24 - v * 0.25;
        if (x <= 37 || y <= 99) l += 0.16;
        if (x >= 60 || y >= 123) l -= 0.20;
        setP(base, occ, x, y, pick(PAL.boxR, l, x, y, 0.3));
      }
    }
    // White call-box recessed frame + round button
    for (let y = 104; y <= 118; y++) {
      for (let x = 41; x <= 56; x++) {
        const border = x <= 42 || x >= 55 || y <= 105 || y >= 117;
        if (border) {
          setP(base, occ, x, y, pick(PAL.white, 0.85 - (y - 104) * 0.02, x, y, 0.15));
        } else {
          const d = Math.hypot(x - 48.5, y - 111);
          if (d < 4.3) {
            setP(base, occ, x, y, pick(PAL.boxR, 0.88 - d * 0.12 - (y - 111) * 0.04, x, y, 0.2));
          } else {
            setP(base, occ, x, y, PAL.boxR[1]);
          }
        }
      }
    }

    // 5. Curved Japanese clay-tiled roof (vermilion-red)
    for (let y = 26; y <= 49; y++) {
      const t = (y - 26) / 23;
      // Flared pagoda curve width
      const half = 24 + Math.pow(t, 0.72) * 34;
      for (let x = Math.round(82 - half); x <= Math.round(82 + half); x++) {
        const u = (x - 82) / half;
        // Scalloped vertical clay tile ribs
        const tilePhase = ((x - 82) / (6.8 + t * 1.4));
        const tileFrac = tilePhase - Math.floor(tilePhase);
        const rib = Math.sin(tileFrac * Math.PI);
        let l = 0.28 + rib * 0.36 + (1 - t) * 0.22 - u * 0.18;
        if (t > 0.88) l = 0.14 + rib * 0.25; // lower eaves tile caps
        if (Math.abs(u) > 0.90) l += 0.10; // bright curved edge lip
        setP(base, occ, x, y, pick(PAL.roof, l, x, y, 0.3));
      }
    }
    // Curved dark underside eaves trim
    for (let x = 25; x <= 139; x++) {
      const u = Math.abs(x - 82) / 57;
      const ey = Math.round(49 - Math.pow(u, 2.2) * 4);
      setP(base, occ, x, ey, PAL.wood[0]);
      setP(base, occ, x, ey + 1, PAL.wood[1]);
    }

    // 6. Cast golden ridge beam & decorative finial on peak
    for (let y = 17; y <= 28; y++) {
      const hw = y < 21 ? 16 : 19;
      for (let x = 82 - hw; x <= 82 + hw; x++) {
        const u = (x - 82) / hw;
        const v = (y - 17) / 11;
        let l = 0.65 - u * 0.25 - v * 0.30;
        if (Math.abs(u) > 0.84) l += 0.15;
        if (y === 20 || y === 21) l -= 0.22;
        setP(base, occ, x, y, pick(PAL.gold, l, x, y, 0.28));
      }
    }

    // Apply selective outline to static structure
    const temp = new Uint32Array(N * N);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (occ[i]) { temp[i] = base[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          temp[i] = y < 44 ? PAL.inkL : y > 125 ? PAL.inkD : PAL.inkM;
        }
      }
    }
    base.set(temp);
  }
  drawStatic();

  function drawBell(swayDeg, strikeGlow) {
    const rad = swayDeg * Math.PI / 180;
    const cs = Math.cos(rad), sn = Math.sin(rad);
    const pivX = 82, pivY = 53;
    const bPts = [];

    // Iron suspension bracket hook
    for (let y = 51; y <= 63; y++) {
      for (let x = 79; x <= 85; x++) {
        const l = Math.abs(x - 82) < 2 ? 0.52 : 0.22;
        bPts.push(x, y, pick(PAL.iron, l, x, y, 0.25));
      }
    }

    // Cast-iron temple bell (半鐘) body with flared skirt & cast bands
    for (let ly = 9; ly <= 53; ly++) {
      const t = (ly - 9) / 44; // 0 top crown -> 1 rim bottom
      let hw = 10;
      if (t < 0.20) hw = 7 + Math.sin((t / 0.20) * Math.PI / 2) * 10;
      else if (t < 0.72) hw = 17 + (t - 0.20) * 6;
      else hw = 20.1 + Math.pow((t - 0.72) / 0.28, 1.45) * 8.5;

      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        const u = lx / Math.max(1, hw);
        let l = 0.22 + 0.56 * Math.cos((u + 0.42) * 1.45);
        // Horizontal raised cast ribs (乳・帯)
        if (Math.abs(t - 0.34) < 0.032 || Math.abs(t - 0.66) < 0.032 || Math.abs(t - 0.90) < 0.035) {
          l += 0.18;
        }
        // Cast pitted iron noise texture
        l += (hash(Math.round(lx + 100), Math.round(ly)) - 0.5) * 0.10;
        // Subtle specular sheen along left flank & warm flash right on strike point
        if (u > -0.62 && u < -0.34 && t > 0.22 && t < 0.85) l += 0.20;
        if (strikeGlow > 0 && u > 0.52 && t > 0.58 && t < 0.86) l += strikeGlow * 0.60;
        if (t > 0.94) l -= 0.20; // crisp shadow underside lip

        const rx = pivX + lx * cs - ly * sn;
        const ry = pivY + lx * sn + ly * cs;
        let col = pick(PAL.iron, l, Math.round(rx), Math.round(ry), 0.3);
        if (strikeGlow > 0.35 && u > 0.72 && t > 0.62 && t < 0.84) col = PAL.wave[2];
        bPts.push(Math.round(rx), Math.round(ry), col);
      }
    }
    // Cast dark shadow under bell rim mouth
    for (let lx = -22; lx <= 22; lx++) {
      const rx = pivX + lx * cs - 53 * sn;
      const ry = pivY + lx * sn + 53 * cs;
      bPts.push(Math.round(rx), Math.round(ry), PAL.iron[0]);
    }
    // Draw brass boss studs around upper cast band
    for (const bx of [-10, 0, 10]) {
      const rx = Math.round(pivX + bx * cs - 25 * sn);
      const ry = Math.round(pivY + bx * sn + 25 * cs);
      bPts.push(rx, ry, PAL.iron[5]);
      bPts.push(rx - 1, ry, PAL.iron[4]);
    }

    // Write outline then pixels
    const m = new Uint8Array(N * N);
    for (let i = 0; i < bPts.length; i += 3) {
      const x = bPts[i], y = bPts[i + 1];
      if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) m[y * N + x] = 1;
    }
    for (let i = 0; i < bPts.length; i += 3) {
      const x = bPts[i], y = bPts[i + 1];
      const idx = y * N + x;
      if (x < 5 || y < 5 || x > N - 6 || y > N - 6) continue;
      if (!m[idx - 1] || !m[idx + 1] || !m[idx - N] || !m[idx + N]) {
        work[idx] = PAL.inkD;
      } else {
        work[idx] = bPts[i + 2];
      }
    }
  }

  function drawMallet(angleDeg) {
    // Rope hanging from right end of crossbeam at (114, 54)
    const pivX = 114, pivY = 54;
    const rad = angleDeg * Math.PI / 180;
    const cs = Math.cos(rad), sn = Math.sin(rad);

    // Twisted cord string
    for (let r = 0; r <= 34; r++) {
      const px = Math.round(pivX - r * sn);
      const py = Math.round(pivY + r * cs);
      setP(work, null, px, py, PAL.inkM);
      if ((r & 3) < 2) setP(work, null, px + 1, py, PAL.gold[2]);
    }

    // Wooden striker mallet head
    const hx = pivX - 36 * sn;
    const hy = pivY + 36 * cs;
    const mPts = [];
    for (let ly = -12; ly <= 12; ly++) {
      for (let lx = -7; lx <= 7; lx++) {
        // Tapered wooden cylinder shape
        const w = 6.2 + Math.sin(ly / 12 * 1.4) * 0.9;
        if (Math.abs(lx) > w) continue;
        const u = lx / w;
        let l = 0.56 - u * 0.34 + Math.sin(ly * 0.7) * 0.08;
        if (Math.abs(ly) > 9.5) l = 0.25 + (1 - Math.abs(u)) * 0.28;
        const px = Math.round(hx + lx * cs - ly * sn);
        const py = Math.round(hy + lx * sn + ly * cs);
        mPts.push(px, py, pick(PAL.mallet, l, px, py, 0.28));
      }
    }
    const mm = new Uint8Array(N * N);
    for (let i = 0; i < mPts.length; i += 3) {
      const x = mPts[i], y = mPts[i + 1];
      if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) mm[y * N + x] = 1;
    }
    for (let i = 0; i < mPts.length; i += 3) {
      const x = mPts[i], y = mPts[i + 1];
      const idx = y * N + x;
      if (x < 5 || y < 5 || x > N - 6 || y > N - 6) continue;
      if (!mm[idx - 1] || !mm[idx + 1] || !mm[idx - N] || !mm[idx + N]) {
        work[idx] = PAL.inkD;
      } else {
        work[idx] = mPts[i + 2];
      }
    }
  }

  function drawSoundWave(cx0, cy0, r, a0, a1, colOuter, colInner) {
    const steps = Math.ceil((a1 - a0) * r * 2.4);
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      const px = Math.round(cx0 + Math.cos(a) * r);
      const py = Math.round(cy0 + Math.sin(a) * r);
      setP(work, null, px, py, colOuter);
      setP(work, null, px + 1, py, colInner);
      setP(work, null, px, py + 1, colInner);
    }
  }

  return function(frame = 0) {
    work.set(base);
    const t = ((frame % 45) + 45) % 45;
    const p = t / 45;

    // Mallet pulls back (0..0.28), swings crisp into bell strike (0.28..0.38), recoils & settles (0.38..1.0)
    let malletAng = 22;
    let bellSway = 0;
    let strikeGlow = 0;
    let wavePhase = -1;

    if (p < 0.28) {
      const u = p / 0.28;
      malletAng = 18 + Math.sin(u * Math.PI / 2) * 28; // wind back to right
    } else if (p < 0.39) {
      const u = (p - 0.28) / 0.11;
      malletAng = 46 - u * 54; // strike left against bell!
    } else {
      const u = (p - 0.39) / 0.61;
      malletAng = -8 + (1 - Math.exp(-u * 5.2) * Math.cos(u * 10)) * 26;
      bellSway = -Math.exp(-u * 4.2) * Math.sin(u * 15) * 6.5;
      strikeGlow = Math.max(0, 1 - u * 4.5);
      wavePhase = u;
    }

    drawBell(bellSway, strikeGlow);
    drawMallet(malletAng);

    // Expanding golden soundwave rings radiating out from strike impact point
    if (wavePhase >= 0 && wavePhase < 0.72) {
      const k1 = wavePhase / 0.72;
      drawSoundWave(108, 92, 6 + k1 * 24, -0.95, 0.95, PAL.wave[0], k1 < 0.4 ? PAL.wave[3] : PAL.wave[2]);
      if (wavePhase > 0.14) {
        const k2 = (wavePhase - 0.14) / 0.58;
        drawSoundWave(108, 92, 6 + k2 * 22, -0.82, 0.82, PAL.wave[1], PAL.wave[2]);
      }
      // Subtle counter wave on left side of bell
      drawSoundWave(56, 94, 5 + k1 * 18, Math.PI - 0.75, Math.PI + 0.75, PAL.wave[0], PAL.wave[2]);
      // Crisp golden spark burst at impact moment
      if (wavePhase < 0.18) {
        for (const [ox, oy] of [[107, 86], [112, 91], [105, 96], [113, 98]]) {
          setP(work, null, ox, oy, PAL.wave[3]);
          setP(work, null, ox + 1, oy, PAL.wave[2]);
        }
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return town_bell_fire_post_hi;
},
function(){
const gecko_sticky_toepad_hi = (() => {
  // 細かな溝が並ぶヤモリの足裏　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const tm = new Uint8Array(N * N);
  const ptsX = new Int16Array(6000);
  const ptsY = new Int16Array(6000);
  const ptsC = new Uint32Array(6000);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...a) => a.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, l, x, y, d = 0.30) {
    const i = Math.floor(clamp(l, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const PAL = {
    inkD: hex("#173624"),
    inkM: hex("#265934"),
    inkL: hex("#428246"),
    skin: R("#1f5930", "#30803d", "#4ca848", "#74cb56", "#a1e368", "#ccf285", "#ebfab8"),
    palm: R("#5b995e", "#83bd7e", "#add6a1", "#d0e8c3", "#eaf5df", "#f9fcf5"),
    pad: R("#5f8278", "#83a89b", "#a9c9bc", "#cbe0d6", "#e4f0ea", "#f5faf7", "#ffffff"),
    shine: hex("#ffffff"),
  };

  // Precompute static organic ankle/wrist stalk blended softly up into the palm
  const wristBuf = new Uint32Array(N * N);
  const wristMask = new Uint8Array(N * N);
  const pivX = 82, pivY = 104;

  for (let y = 90; y <= 146; y++) {
    const vt = clamp((y - 90) / 56, 0, 1);
    const hw = vt < 0.42 ? 26 - vt * 20 : 17.6 - (vt - 0.42) * 1.5;
    for (let x = Math.floor(pivX - hw); x <= Math.ceil(pivX + hw); x++) {
      const u = (x - pivX) / hw;
      const palmMix = clamp(1 - (y - 94) / 28, 0, 1);
      const scaleDot = (hash(x >> 1, y >> 1) - 0.5) * 0.14;
      let l = 0.52 - u * 0.28 + Math.cos(u * 1.35) * 0.14 - vt * 0.18 + scaleDot;
      if (vt > 0.86) l -= 0.16;
      const col = (palmMix > 0.2 && Math.abs(u) < 0.72 && bayer(x, y) < palmMix * 0.92)
        ? pick(PAL.palm, 0.52 + (1 - Math.abs(u)) * 0.24 - vt * 0.25, x, y, 0.28)
        : pick(PAL.skin, l, x, y, 0.32);
      wristBuf[y * N + x] = col;
      wristMask[y * N + x] = 1;
    }
  }

  // 5 plump spatulate gecko toes fanning cleanly upward
  const TOES = [
    { ang: -1.14, len: 57, wPad: 16.5, ph: 0.00 },
    { ang: -0.57, len: 70, wPad: 18.8, ph: 0.16 },
    { ang: 0.00, len: 76, wPad: 19.6, ph: 0.32 },
    { ang: 0.57, len: 70, wPad: 18.8, ph: 0.48 },
    { ang: 1.14, len: 57, wPad: 16.5, ph: 0.64 },
  ];

  // Precomputed micro-scale grain lookup
  const GRAIN = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      GRAIN[y * N + x] = (hash(x, y) - 0.5) * 0.045;
    }
  }

  // Precompute sin/cos lookup for fast ridge shading (256 bins)
  const SIN_LUT = new Float32Array(256);
  for (let i = 0; i < 256; i++) SIN_LUT[i] = Math.sin((i / 256) * Math.PI * 2);
  // Precompute hw envelope for normalized t in [0..1] (128 bins)
  const HW_LUT = new Float32Array(129);
  for (let i = 0; i <= 128; i++) {
    const t = i / 128;
    let hw = 8.4 + t * 2.2;
    if (t > 0.30) {
      const pt = (t - 0.30) / 0.70;
      hw = 9.0 + Math.sin(Math.pow(pt, 0.65) * Math.PI * 0.88) * 1.0; // normalized weight stored below
    }
    HW_LUT[i] = t <= 0.30 ? hw : Math.sin(Math.pow((t - 0.30) / 0.70, 0.65) * Math.PI * 0.88) * (
      ((t - 0.30) / 0.70) > 0.80 ? Math.sqrt(Math.max(0, 1 - Math.pow((((t - 0.30) / 0.70) - 0.80) / 0.20, 2))) : 1
    );
  }
  const T_BASE = new Float32Array(129);
  for (let i = 0; i <= 128; i++) T_BASE[i] = 8.4 + (i / 128) * 2.2;

  function drawToe(toe, flare, shine) {
    const ang = toe.ang * (1.0 + flare * 0.08);
    const len = toe.len + flare * 4.5;
    const invLen = 1 / len;
    const cs = Math.cos(ang - Math.PI / 2);
    const sn = Math.sin(ang - Math.PI / 2);
    const padSpan = toe.wPad - 8.2 + flare * 1.2;
    const shineCenter = 0.44 + shine * 0.42;

    const padX = (toe.wPad + 4) | 0;
    const x0 = Math.max(8, Math.floor(pivX + Math.min(0, cs * len) - padX));
    const x1 = Math.min(N - 9, Math.ceil(pivX + Math.max(0, cs * len) + padX));
    const y0 = Math.max(8, Math.floor(pivY + Math.min(0, sn * len) - padX));
    const y1 = Math.min(N - 9, Math.ceil(pivY + Math.max(0, sn * len) + padX));

    let count = 0;
    const padArr = PAL.pad, skinArr = PAL.skin, palmArr = PAL.palm;
    const padLen = padArr.length - 1, skinLen = skinArr.length - 1, palmLen = palmArr.length - 1;
    for (let y = y0; y <= y1; y++) {
      const dy = y - pivY;
      const dySn = dy * sn, dyCs = dy * cs;
      const bRow = (y & 3) * 4;
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = x - pivX;
        const v = dx * cs + dySn;
        if (v < -6 || v > len + 3) continue;
        const u = -dx * sn + dyCs;
        const t = v < 0 ? 0 : v > len ? 1 : v * invLen;
        const tb = (t * 128) | 0;
        const hw = t <= 0.30 ? T_BASE[tb] : (9.0 + HW_LUT[tb] * padSpan);
        const absU = u < 0 ? -u : u;
        if (absU > hw) continue;

        const nu = u / (hw > 1 ? hw : 1);
        const absNu = nu < 0 ? -nu : nu;
        const idx = row + x;
        const d = (BAYER[bRow + (x & 3)] + 0.5) * 0.0625 - 0.5;

        let col;
        if (t > 0.36 && t < 0.92 && absNu < 0.74) {
          const chevron = (t - 0.36) * 14.5 - absNu * 1.45;
          const ridge = SIN_LUT[((chevron * 256) | 0) & 255];
          const groove = ridge < -0.35;
          let l = 0.62 + ridge * 0.28 + (1 - absNu) * 0.14 + GRAIN[idx];
          if (absNu < 0.08 && t > 0.42 && t < 0.86) l -= 0.28;
          if (groove) l -= 0.20;
          const sd = Math.abs(t - shineCenter);
          if (shine > 0 && sd < 0.12) l += 0.30;
          if (shine > 0.3 && sd < 0.045 && !groove) {
            col = PAL.shine;
          } else {
            const ii = (l * padLen + d * 0.26 + 0.5) | 0;
            col = padArr[ii < 0 ? 0 : ii > padLen ? padLen : ii];
          }
        } else {
          let l = 0.56 + (1 - absNu * absNu * 0.78) * 0.28 + t * 0.10 + GRAIN[idx];
          if (absNu > 0.66 && t > 0.40) l += 0.16;
          if (nu > 0.48 && t < 0.50) l -= 0.16;
          if (t < 0.34 && absNu < 0.62) {
            const blend = (1 - t * 2.94) * (1 - absNu * 1.61);
            if ((BAYER[bRow + (x & 3)] + 0.5) * 0.0625 < blend * 0.88) {
              const pl = 0.58 + blend * 0.20 - absNu * 0.14;
              const pi = (pl * palmLen + d * 0.25 + 0.5) | 0;
              col = palmArr[pi < 0 ? 0 : pi > palmLen ? palmLen : pi];
            } else {
              const si = (l * skinLen + d * 0.28 + 0.5) | 0;
              col = skinArr[si < 0 ? 0 : si > skinLen ? skinLen : si];
            }
          } else {
            const si = (l * skinLen + d * 0.28 + 0.5) | 0;
            col = skinArr[si < 0 ? 0 : si > skinLen ? skinLen : si];
          }
        }
        ptsX[count] = x;
        ptsY[count] = y;
        ptsC[count] = col;
        count++;
        tm[idx] = 1;
      }
    }

    for (let i = 0; i < count; i++) {
      const x = ptsX[i], y = ptsY[i];
      const idx = y * N + x;
      if (!tm[idx - 1] || !tm[idx + 1] || !tm[idx - N] || !tm[idx + N]) {
        work[idx] = y < 58 ? PAL.inkL : PAL.inkM;
      } else {
        work[idx] = ptsC[i];
      }
      mask[idx] = 1;
    }
    for (let i = 0; i < count; i++) {
      tm[ptsY[i] * N + ptsX[i]] = 0;
    }
  }

  return function(frame = 0) {
    work.set(wristBuf);
    mask.set(wristMask);
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;

    const order = [0, 4, 1, 3, 2];
    for (let k = 0; k < 5; k++) {
      const toe = TOES[order[k]];
      const wave = Math.sin((p - toe.ph) * Math.PI * 2);
      const flare = Math.max(0, wave);
      const shine = flare > 0.32 ? (flare - 0.32) / 0.68 : 0;
      drawToe(toe, flare, shine);
    }

    for (let y = 16; y <= 148; y++) {
      const row = y * N;
      const ink = y < 56 ? PAL.inkL : y > 118 ? PAL.inkD : PAL.inkM;
      for (let x = 14; x <= 150; x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          work[i] = ink;
        }
      }
    }

    for (let i = 0; i < 5; i++) {
      const toe = TOES[i];
      const wave = Math.sin((p - toe.ph) * Math.PI * 2);
      if (wave > 0.72) {
        const a = toe.ang - Math.PI / 2;
        const gx = Math.round(pivX + Math.cos(a) * (toe.len + 10));
        const gy = Math.round(pivY + Math.sin(a) * (toe.len + 10));
        if (gx > 6 && gy > 6 && gx < N - 7 && gy < N - 7) {
          work[gy * N + gx] = PAL.shine;
          work[gy * N + gx - 1] = PAL.pad[4];
          work[gy * N + gx + 1] = PAL.pad[4];
          work[(gy - 1) * N + gx] = PAL.pad[4];
          work[(gy + 1) * N + gx] = PAL.pad[4];
        }
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gecko_sticky_toepad_hi;
}
]);
