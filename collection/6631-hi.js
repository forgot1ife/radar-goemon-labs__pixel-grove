window.pixelBatch("6631-hi",[
function(){
const blushing_dimple_cheek_hi = (() => {
  // 照れて赤らむえくぼほっぺ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const skinRamp = R("#9f4749", "#bc5f5d", "#d87d73", "#ea9a89", "#f5b5a0", "#fccbb6", "#ffe0cc", "#fff0e2", "#fff8f1");
  const blushRamp = R("#c94b6b", "#e36381", "#f47e99", "#ff9cb2", "#ffb8c8", "#ffd4df");
  const creaseRamp = R("#7a2d3a", "#9e434d", "#bd6061");
  const starGold = R("#c4751c", "#ee9e24", "#ffcf48", "#fff3a6", "#fffde0");
  const starPink = R("#d45d82", "#ff8eb0", "#ffd1e0", "#fff4f8");
  const outDark = hex("#451b2b");
  const outMid = hex("#72303c");
  const outLit = hex("#a4534e");

  function sampleRamp(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    const i = clamp(Math.floor(t + (d - 0.5) * 0.55), 0, ramp.length - 1);
    return ramp[i];
  }

  // Pre-bake base plump cheek texture (centered at 80, 86, rx=56, ry=53 -> ~114px + outline + stars)
  const cx0 = 78, cy0 = 88, rx0 = 56, ry0 = 53;
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      // Soft pillowy cheek contour slightly fuller on lower-left and slightly pinched near upper-right brow
      const nx = (x - cx0) / rx0;
      const ny = (y - cy0) / ry0;
      const bulge = 1 + 0.055 * Math.exp(-((nx + 0.25) * (nx + 0.25) + (ny - 0.22) * (ny - 0.22)) * 2.2)
                      - 0.03 * Math.max(0, nx * -ny);
      const r2 = (nx * nx + ny * ny) / (bulge * bulge);
      if (r2 > 1.0) continue;

      const idx = y * N + x;
      occ[idx] = 1;
      const nz = Math.sqrt(Math.max(0, 1 - r2));
      const d = bayer(x, y);

      // Velvety peach skin shading from upper-left warm key light + cool plum bounce bottom-right
      const ndotl = -0.44 * nx - 0.52 * ny + 0.72 * nz;
      const rim = Math.pow(Math.max(0, 1 - nz), 2.3) * Math.max(0, 0.5 * nx + 0.7 * ny + 0.2);
      const peachPore = (snoise(x * 0.28, y * 0.28) - 0.5) * 0.06 + (hash2(x, y) - 0.5) * 0.025;
      let val = 0.22 + 0.68 * clamp(ndotl, 0, 1) + rim * 0.14 + peachPore;

      // Soft warm specular sheen on upper-left plush cheek crown
      const specD = Math.hypot((nx + 0.36) * 1.15, (ny + 0.42) * 1.45);
      if (specD < 0.36) {
        val += Math.pow(1 - specD / 0.36, 1.8) * 0.26;
      }
      // Subtle translucent underside shadow for plump roundness
      if (ny > 0.55) val -= (ny - 0.55) * 0.38;

      let col = sampleRamp(skinRamp, val, d);

      // Tiny serene closed-smile eye curve tucked upper-middle (cute hint like reference)
      const ex = (x - (cx0 - 4)) / 14;
      const ey = (y - (cy0 - 30));
      const eCurve = -3.4 * (1 - ex * ex);
      if (Math.abs(ex) < 1.0) {
        const dy = Math.abs(ey - eCurve);
        if (dy < 1.55) {
          col = creaseRamp[dy < 0.9 ? 0 : 1];
        } else if (ey > eCurve && ey < eCurve + 3.2) {
          col = sampleRamp(skinRamp, val - 0.16, d);
        } else if (ey < eCurve && ey > eCurve - 2.6 && Math.abs(ex) < 0.75) {
          col = sampleRamp(skinRamp, val + 0.12, d);
        }
      }

      baseBuf[idx] = col;
    }
  }

  // Selective warm-to-plum tinted outline
  const sprite = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        sprite[i] = (y > cy0 + 22 || x > cx0 + 24) ? outDark : (y < cy0 - 20 && x < cx0 + 10) ? outLit : outMid;
      }
    }
  }
  // Firm 2px bottom shadow edge for volume
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > cy0 + 20 && occ[i - N] && !occ[i + N]) {
        sprite[i] = outDark;
      }
    }
  }

  function setPx(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  function drawSparkle(cx, cy, r, ramp, edge) {
    const ri = Math.round(r);
    if (ri < 2) return;
    const arm = Math.max(1, Math.floor(ri * 0.25));
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        const inside = (ax <= arm && ay <= arm) ||
          (ax === 0 && ay <= ri) || (ay === 0 && ax <= ri) ||
          (ax <= 1 && ay <= ri * 0.55) || (ay <= 1 && ax <= ri * 0.55);
        if (!inside) continue;
        const dist = Math.hypot(dx, dy) / ri;
        const col = dist < 0.28 ? ramp[ramp.length - 1] : dist < 0.58 ? ramp[ramp.length - 2] : ramp[1];
        setPx(cx + dx, cy + dy, col);
      }
    }
    // Soft tinted edge pixels at cardinal tips
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    for (let dy = -ri - 1; dy <= ri + 1; dy++) {
      for (let dx = -ri - 1; dx <= ri + 1; dx++) {
        const px = cx + dx, py = cy + dy;
        if (px < 3 || py < 3 || px > N - 4 || py > N - 4) continue;
        if (out[py * N + px]) continue;
        for (let k = 0; k < 4; k++) {
          const nx = px + dirs[k][0], ny = py + dirs[k][1];
          if (Math.abs(nx - cx) <= ri && Math.abs(ny - cy) <= ri && out[ny * N + nx] !== 0 && out[ny * N + nx] !== edge) {
            if (Math.abs(dx) + Math.abs(dy) <= ri + 1) {
              setPx(px, py, edge);
              break;
            }
          }
        }
      }
    }
  }

  function drawOverlayBlushAndDimple(ox, oy, squashY, blushGlow, dimpleDepth) {
    // Draw cheek pixels with gentle squash/stretch wobble
    const invSY = 1 / squashY;
    const invSX = squashY; // volume preserving slight counter-stretch
    for (let y = 16; y < N - 14; y++) {
      const sy = Math.round(cy0 + (y - (cy0 + oy)) * invSY);
      if (sy < 0 || sy >= N) continue;
      for (let x = 14; x < N - 14; x++) {
        const sx = Math.round(cx0 + (x - (cx0 + ox)) * invSX);
        if (sx < 0 || sx >= N) continue;
        const base = sprite[sy * N + sx];
        if (!base) continue;

        let col = base;
        if (occ[sy * N + sx]) {
          const d = bayer(x, y);
          // Warm rosy blush oval centered slightly left-lower of center
          const bx = (sx - (cx0 - 11)) / 24;
          const by = (sy - (cy0 + 8)) / 14;
          const bd = Math.hypot(bx, by);
          if (bd < 1.08) {
            const strength = (1 - bd / 1.08) * (0.72 + 0.28 * blushGlow);
            // Crisp diagonal shy blush strokes tucked inside the rosy patch
            const stripePos = ((sx - (cx0 - 11)) * 0.78 + (sy - (cy0 + 8)) * 0.92 + 40) % 7.5;
            const inStroke = bd < 0.80 && stripePos < 2.25;
            if (inStroke) {
              col = sampleRamp(blushRamp, 0.22 + (1 - bd) * 0.34 + (stripePos < 1.0 ? 0.14 : -0.05), d);
            } else if (strength > 0.18 && (d < strength * 1.15)) {
              const bVal = clamp(0.45 + 0.42 * (1 - bd) + 0.08 * blushGlow, 0, 1);
              col = sampleRamp(blushRamp, bVal, d);
            }
          }

          // Cute velvety glossy jelly highlight near upper-left of blush
          const hx = (sx - (cx0 - 20)) / 7.5;
          const hy = (sy - (cy0 + 1)) / 3.8;
          if (hx * hx + hy * hy < 1.0 && d < 0.88) {
            col = blushGlow > 0.45 ? skinRamp[8] : skinRamp[7];
          }
          // Secondary tiny sunlit dot
          if (Math.hypot(sx - (cx0 - 10), sy - (cy0 + 1)) < 2.1) {
            col = skinRamp[8];
          }

          // Cute plump smiling dimple indentation on right cheek side!
          const dxD = sx - (cx0 + 27);
          const dyD = sy - (cy0 + 5);
          // Smooth curved crescent dimple (parenthesis shape) bowing gently right
          const span = 12 + 2.5 * dimpleDepth;
          const onArc = Math.abs(dyD) <= span;
          if (onArc) {
            const uD = dyD / span;
            const arcX = -4.0 * (uD * uD);
            const dist = dxD - arcX;
            if (dist > -1.3 && dist < 1.3 + 0.35 * dimpleDepth) {
              col = Math.abs(uD) < 0.55 ? creaseRamp[0] : creaseRamp[1];
            } else if (dist >= 1.3 + 0.35 * dimpleDepth && dist < 4.2 + 1.0 * dimpleDepth) {
              // Warm lit puffy cheek lip flanking the dimple crescent
              if (d < 0.85) col = skinRamp[Math.min(8, 6 + (dimpleDepth > 0.5 ? 1 : 0))];
            } else if (dist < -1.3 && dist > -4.6 - 1.2 * dimpleDepth) {
              const shadeT = 1 - Math.abs(dist + 1.3) / (3.3 + 1.2 * dimpleDepth);
              if (d < shadeT * 0.85) col = sampleRamp(skinRamp, 0.36 - shadeT * 0.14, d);
            }
          }
          // Soft rosy tint warming right inside the cheek dimple curve
          const d2 = Math.hypot((sx - (cx0 + 18)) / 10, (sy - (cy0 + 10)) / 7);
          if (d2 < 1 && !onArc && d < (1 - d2) * 0.52) {
            col = blushRamp[4];
          }
          // Cute tiny warm rim glow along very bottom when excited
          if (blushGlow > 0.5 && sy > cy0 + 26 && sy < cy0 + 46 && d < 0.25) {
            col = sampleRamp(skinRamp, 0.38, d);
          }
        }
        setPx(x, y, col);
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Playful happy bounce & jelly squash-stretch
    const bounce = Math.sin(ph * 2);
    const oy = Math.round(-bounce * 3.5);
    const ox = Math.round(Math.sin(ph) * 1.6);
    const squashY = 1 + Math.sin(ph * 2 - 0.5) * 0.042;
    const blushGlow = 0.5 + 0.5 * Math.sin(ph * 2 - 0.4);
    const dimpleDepth = 0.5 + 0.5 * Math.sin(ph * 2 + 0.2);

    drawOverlayBlushAndDimple(ox, oy, squashY, blushGlow, dimpleDepth);

    // Twinkling stars around cheek matching sweet playful vibe (staying inside [8, 155])
    const s1 = pulse(t, 4, 12, 18, 28);
    const s2 = pulse(t, 20, 28, 34, 44);
    const s3 = pulse(t, 12, 18, 22, 30);
    const s4 = pulse(t, 30, 36, 40, 47);

    if (s1 > 0.15) drawSparkle(136, 36 + Math.round(-2 * s1), Math.round(13 * s1), starGold, hex("#8f4b18"));
    if (s2 > 0.15) drawSparkle(24, 46 + Math.round(-2 * s2), Math.round(10 * s2), starGold, hex("#8f4b18"));
    if (s3 > 0.15) drawSparkle(144, 66, Math.round(6 * s3), starPink, hex("#8f3255"));
    if (s4 > 0.15) drawSparkle(28, 126, Math.round(7 * s4), starPink, hex("#8f3255"));

    // Permanent tiny floating blush accent dots on peak frames so silhouette feels lively
    const dAmp = 0.5 + 0.5 * Math.cos(ph * 2);
    if (dAmp > 0.55) {
      drawSparkle(132, 118, Math.round(4 * dAmp), starGold, hex("#8f4b18"));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blushing_dimple_cheek_hi;
},
function(){
const cotton_gauze_roll_box_hi = (() => {
  // 救急用の白い包帯ロール　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const gauzeRamp = R("#6b7f9c", "#869bb8", "#a4b8d1", "#c2d2e5", "#dae6f3", "#ecf2f9", "#f7faff", "#ffffff");
  const coreRamp = R("#4d3326", "#6d4a35", "#8f6548", "#b2825e", "#cca07a", "#dfc09d");
  const clipRamp = R("#45546a", "#677992", "#8fa2ba", "#b8c8db", "#dde7f2", "#ffffff");
  const glintRamp = R("#8ac3eb", "#c7e7fc", "#ffffff");
  const outDark = hex("#26334a");
  const outMid = hex("#455873");
  const outLit = hex("#6c809c");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  // Roll geometry (positioned left-of-center so fluttering tail fills right side balanced!)
  const rx = 62, ryTop = 44, ryBot = 122, rOuterX = 36, rOuterY = 16;
  const rInnerX = 16, rInnerY = 7;

  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const mat = new Uint8Array(N * N); // 1=gauze, 2=core, 3=clip

  for (let y = 20; y < N - 14; y++) {
    for (let x = 14; x < N - 50; x++) {
      const dx = x - rx;
      // Top cap ellipse
      const dyTop = y - ryTop;
      const topOuter = (dx / rOuterX) ** 2 + (dyTop / rOuterY) ** 2;
      const topInner = (dx / rInnerX) ** 2 + (dyTop / rInnerY) ** 2;

      if (topOuter <= 1.0) {
        const idx = y * N + x;
        occ[idx] = 1;
        const d = bayer(x, y);
        if (topInner <= 1.0) {
          mat[idx] = 2;
          // Inside hollow cardboard cylinder (lit on right back wall, deep shadow lower-left inside)
          const backWall = dyTop + 2.5;
          const depthVal = 0.25 + 0.58 * clamp((dx / rInnerX) * 0.5 + 0.45 - (dyTop / rInnerY) * 0.25, 0, 1);
          const fiber = (snoise(x * 0.35, y * 0.65) - 0.5) * 0.14;
          const rimRing = Math.abs(Math.sqrt(topInner) - 0.90) < 0.14;
          if (rimRing && dyTop > -2) {
            baseBuf[idx] = sample(coreRamp, 0.78 - (dyTop / rInnerY) * 0.14 + fiber * 0.5, d);
          } else {
            // Deep hole gradient toward lower inside
            const holeShade = backWall < -1 ? depthVal : depthVal * 0.45;
            baseBuf[idx] = sample(coreRamp, holeShade + fiber, d);
          }
        } else {
          mat[idx] = 1;
          // Crisp spiral wound gauze layers on top rim!
          const dist = Math.sqrt(topOuter);
          const ang = Math.atan2(dyTop / rOuterY, dx / rOuterX);
          const spiral = (dist - 0.44) * 14.0 - (ang + Math.PI) / (Math.PI * 2);
          const frac = spiral - Math.floor(spiral);
          const groove = Math.min(frac, 1 - frac);
          const weave = ((x + y) & 1) * 0.03 + (snoise(x * 0.45, y * 0.45) - 0.5) * 0.06;
          let val = 0.80 - 0.12 * (dx / rOuterX) - 0.08 * (dyTop / rOuterY) + weave;
          if (groove < 0.14) val -= 0.26 * (1 - groove / 0.14);
          else val += 0.07 * Math.sin(frac * Math.PI);
          // Slight crisp cardboard lip seam right around hole
          if (dist < 0.48) val -= 0.16;
          baseBuf[idx] = sample(gauzeRamp, val, d);
        }
        continue;
      }

      // Cylindrical vertical body below top ellipse
      if (Math.abs(dx) <= rOuterX && y > ryTop) {
        const bottomCurve = ryBot + Math.sqrt(Math.max(0, 1 - (dx / rOuterX) ** 2)) * rOuterY;
        if (y <= bottomCurve) {
          const idx = y * N + x;
          occ[idx] = 1;
          mat[idx] = 1;
          const d = bayer(x, y);
          const u = dx / rOuterX; // -1 left .. +1 right
          const v = (y - ryTop) / (ryBot - ryTop + rOuterY);
          // Smooth cylindrical lighting from upper-left with crisp cool bounce on right
          const cylLight = Math.cos((u + 0.34) * 1.48);
          // Woven medical gauze crosshatch texture!
          const warp = Math.sin(x * 1.05) * 0.5 + 0.5;
          const weft = Math.sin(y * 1.05) * 0.5 + 0.5;
          const mesh = ((warp + weft) * 0.5 - 0.5) * 0.095;
          const softCrease = Math.sin(v * Math.PI * 3.0 + u * 1.8) * 0.035;
          const edgeAO = Math.max(0, v - 0.72) * 0.55;
          let val = 0.22 + 0.70 * clamp(cylLight, 0, 1) + mesh + softCrease - edgeAO;
          // Crisp bright specular band on left-front curve
          if (u > -0.62 && u < -0.22 && v < 0.78) val += 0.12;
          // Cool shadow fold on right side where the loose strip detaches
          if (u > 0.58) val -= (u - 0.58) * 0.38;
          // Subtle bottom hem seam
          if (bottomCurve - y < 4.5) val -= 0.18 * (1 - (bottomCurve - y) / 4.5);
          // Faint vertical overlap seam line of the outer gauze end
          if (Math.abs(u - 0.42 + Math.sin(v * 2) * 0.03) < 0.045) val -= 0.14;
          baseBuf[idx] = sample(gauzeRamp, val, d);
        }
      }
    }
  }

  // Selective outline around the static cylinder roll
  const staticOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { staticOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticOut[i] = (y > ryBot + 4 || x > rx + 26) ? outDark : (y < ryTop + 2 && x < rx + 10) ? outLit : outMid;
      }
    }
  }

  function putPx(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  // Draw the fluttering loose gauze ribbon & brushed silver fastener clip per frame!
  const tailMask = new Uint8Array(N * N);
  const tailCol = new Uint32Array(N * N);

  function drawTailAndClip(ph) {
    tailMask.fill(0);
    const wave1 = Math.sin(ph);
    const wave2 = Math.cos(ph);

    // Strip emerges from right-side body (x=94..148, y=72..118) curving gently rightward
    const startX = rx + 24;
    const len = 62;
    const baseWidth = 28;
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const flutter = Math.sin(ph - t * 2.5) * 6.0 * Math.pow(t, 1.35);
      const arch = Math.sin(t * Math.PI * 1.15) * -5.0 + t * 5.0;
      const centerX = startX + s * 0.96;
      const centerY = 92 + arch + flutter;
      const halfW = (baseWidth * (0.50 + 0.06 * Math.sin(t * 6))) * (1 - t * 0.06);
      const slope = Math.cos(ph - t * 2.5) * -15 * Math.pow(t, 1.35) / len;

      for (let v = -halfW; v <= halfW; v += 0.5) {
        const px = Math.round(centerX - v * slope * 0.25);
        const py = Math.round(centerY + v);
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        const i = py * N + px;
        if (tailMask[i]) continue;
        // Skip ragged frayed fringe tip teeth at very end
        const frayEdge = len - 3 - Math.floor(hash2(0, Math.round(v * 2) + 50) * 4);
        if (s > frayEdge && ((Math.round(v) + 100) % 3 === 0)) continue;

        tailMask[i] = 1;
        const d = bayer(px, py);
        // Subtle fold shading across ribbon wave + woven gauze texture
        const waveShade = 0.5 + 0.5 * Math.sin(t * Math.PI * 2.4 - ph * 0.6 + 0.7);
        const vn = v / halfW; // -1 top edge .. +1 bottom edge
        const warp = Math.sin(s * 1.05) * 0.5 + 0.5;
        const weft = Math.sin((v + 40) * 1.15) * 0.5 + 0.5;
        const weave = ((warp + weft) * 0.5 - 0.5) * 0.14;
        let val = 0.56 + 0.28 * waveShade - 0.18 * (vn > 0 ? vn : -vn * 0.3) + weave;
        // Subtle darker drop fold close to where ribbon detaches from cylinder
        if (t < 0.20) val -= 0.22 * (1 - t / 0.20);
        // Crisp bright selvedge edge on top edge of ribbon
        if (vn < -0.78) val += 0.14;
        if (vn > 0.78) val -= 0.10;
        // Semi-perforated gauze edge stitch feel
        tailCol[i] = sample(gauzeRamp, val, d);
      }
    }

    // Crisp gleaming brushed-silver medical bandage clip with edge gripping clasps
    const clipCX = startX + 20;
    const clipCY = 92 + Math.sin(0.32 * Math.PI * 1.15) * -5.0 + 0.32 * 5.0 + Math.sin(ph - 0.8) * 1.4;
    const cw = 12, ch = 19;
    for (let dy = -ch / 2; dy <= ch / 2; dy++) {
      for (let dx = -cw / 2; dx <= cw / 2; dx++) {
        const px = Math.round(clipCX + dx);
        const py = Math.round(clipCY + dy);
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        // Rounded dog-bone silver medical clip shape (slightly pinched waist)
        const pinch = Math.abs(dy) < 4 ? 0.82 : 1.0;
        if (Math.abs(dx) > (cw / 2) * pinch) continue;
        const i = py * N + px;
        tailMask[i] = 2;
        const d = bayer(px, py);
        // Clean shiny brushed silver gradient across clip surface
        const glint = Math.sin(ph * 2 + dy * 0.25) * 0.08;
        let val = 0.72 - (dx / (cw / 2)) * 0.20 - (dy / (ch / 2)) * 0.14 + glint;
        // Crisp bright white metallic highlight stripe on left half
        if (dx >= -3.5 && dx <= -1.2) val = 0.96;
        // Crisp single-row tiny metallic prongs gripping top & bottom edge
        if (Math.abs(dy) > ch / 2 - 1.6) {
          val = ((Math.round(dx + 20) % 3) === 0) ? 0.28 : 0.65;
        }
        // Subtle twin horizontal stamped stiffening ribs
        if (Math.abs(Math.abs(dy) - 4.8) < 0.7 && Math.abs(dx) < cw * 0.34) val = 0.42;
        tailCol[i] = sample(clipRamp, val, d);
      }
    }

    // Soft cast shadow on cylinder right edge behind tail detachment
    for (let y = 70; y < 126; y++) {
      for (let x = rx + 20; x < rx + 36; x++) {
        if (occ[y * N + x] && !tailMask[y * N + x]) {
          if (y > 90 && y < 114 && x > rx + 24 && bayer(x, y) < 0.55) {
            out[y * N + x] = gauzeRamp[1];
          }
        }
      }
    }

    // Composite tail & clip with crisp selective outlines
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tailMask[i]) {
          out[i] = tailCol[i];
          continue;
        }
        const n1 = tailMask[i - 1], n2 = tailMask[i + 1], n3 = tailMask[i - N], n4 = tailMask[i + N];
        if (n1 || n2 || n3 || n4) {
          const isClip = n1 === 2 || n2 === 2 || n3 === 2 || n4 === 2;
          out[i] = isClip ? hex("#283548") : (n3 ? outDark : outMid);
        }
      }
    }
    // Thin highlight glint along outer gauze top-left edge
    void wave1; void wave2;
  }

  function drawSparkle(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        if ((ax === 0 && ay <= ri) || (ay === 0 && ax <= ri) || (ax <= 1 && ay <= 1)) {
          const dist = Math.hypot(dx, dy) / ri;
          putPx(cx + dx, cy + dy, dist < 0.35 ? glintRamp[2] : dist < 0.7 ? glintRamp[1] : glintRamp[0]);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bobY = Math.round(Math.sin(ph) * 1.6);

    out.fill(0);
    // Copy pre-baked cylinder roll shifted gently by bobY
    for (let y = 4; y < N - 4; y++) {
      const sy = y - bobY;
      if (sy < 0 || sy >= N) continue;
      const dst = y * N, src = sy * N;
      for (let x = 4; x < N - 4; x++) {
        if (staticOut[src + x]) out[dst + x] = staticOut[src + x];
      }
    }
    drawTailAndClip(ph);

    // Clean clinical twinkle glints (upper-right & upper-left)
    const g1 = Math.max(0, Math.sin(ph * 2 - 0.5));
    const g2 = Math.max(0, Math.sin(ph * 2 + 1.8));
    if (g1 > 0.35) drawSparkle(116, 42 + bobY, 3 + g1 * 6);
    if (g2 > 0.40) drawSparkle(30, 56 + bobY, 2 + g2 * 4);

    // Slight bright traveling gleam on the front cylinder gauze
    const gleamX = Math.round(42 + Math.sin(ph) * 10);
    for (let y = 66 + bobY; y < 96 + bobY; y++) {
      const gx = gleamX + Math.round((y - 80) * 0.12);
      if (occ[(y - bobY) * N + gx] && mat[(y - bobY) * N + gx] === 1 && !tailMask[y * N + gx]) {
        if (bayer(gx, y) < 0.65) out[y * N + gx] = gauzeRamp[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cotton_gauze_roll_box_hi;
},
function(){
const mini_waffle_maker_hi = (() => {
  // 焼き目くっきり小型ワッフル器　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const redRamp = R("#4d0d22", "#781427", "#a51e2c", "#cd2d33", "#e8453e", "#f76d5c", "#ffa28f", "#ffd6cc");
  const ironRamp = R("#1a1826", "#2b293b", "#403d54", "#585570", "#76738e", "#9b99b2");
  const waffleRamp = R("#6a2c10", "#944214", "#ba5c18", "#dc7b1e", "#f29d2c", "#ffc148", "#ffdf78", "#fff3b5");
  const lightRamp = R("#8f4c12", "#c8761a", "#f7b52c", "#ffe36b", "#fffad1");
  const steamRamp = R("#b8c8e0", "#d8e3f2", "#eef4fc", "#ffffff");
  const outDark = hex("#260f1d");
  const outMid = hex("#421926");
  const outLit = hex("#7a272a");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  const cx = 82;

  // Bake static bottom base, cast-iron lower griddle & caramelized golden waffle!
  const baseBuf = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);

  for (let y = 78; y < 148; y++) {
    for (let x = 22; x < 142; x++) {
      const dx = x - cx;
      const d = bayer(x, y);
      const idx = y * N + x;

      // Rubber little feet poking cleanly under lower red rim
      const footL = Math.hypot((dx + 32) / 9, (y - 134) / 6);
      const footR = Math.hypot((dx - 32) / 9, (y - 134) / 6);
      if (footL <= 1.0 || footR <= 1.0) {
        baseOcc[idx] = 1;
        baseBuf[idx] = sample(ironRamp, footL <= 1.0 ? 0.35 - (y - 132) * 0.04 : 0.20, d);
        continue;
      }

      // Glossy red bottom enamel housing (wide plump bowl)
      const bowlBot = 114 + Math.sqrt(Math.max(0, 1 - (dx / 50) ** 2)) * 22;
      if (Math.abs(dx) <= 50 && y >= 104 && y <= bowlBot) {
        baseOcc[idx] = 1;
        const u = dx / 50;
        const v = (y - 104) / 32;
        const sheen = Math.cos((u + 0.32) * 1.45);
        let val = 0.22 + 0.56 * clamp(sheen, 0, 1) - 0.24 * Math.max(0, v - 0.55);
        if (Math.abs(u + 0.42) < 0.14 && v < 0.65) val += 0.22;
        // Front handle tab sticking cleanly in center
        if (Math.abs(dx) < 15 && y >= 118 && y <= 130) {
          const hu = dx / 15, hv = (y - 118) / 12;
          baseBuf[idx] = sample(ironRamp, 0.55 - 0.25 * hv - 0.18 * Math.abs(hu), d);
          continue;
        }
        // Subtle metallic bezel rim line at top of lower housing
        if (y - 104 < 2.8) val = 0.72 - Math.abs(u) * 0.3;
        baseBuf[idx] = sample(redRamp, val, d);
        continue;
      }

      // Lower dark iron cooking ring dish
      const dishOut = (dx / 52) ** 2 + ((y - 105) / 18) ** 2;
      if (dishOut <= 1.0 && y >= 94) {
        baseOcc[idx] = 1;
        const u = dx / 52;
        const edge = Math.sqrt(dishOut);
        let val = 0.36 + 0.26 * Math.cos((u + 0.28) * 1.5) + (edge > 0.88 ? -0.18 : 0.08);
        baseBuf[idx] = sample(ironRamp, val, d);
      }
    }
  }

  // Golden caramelized round grid waffle sitting richly on the lower plate!
  for (let y = 78; y < 120; y++) {
    for (let x = 34; x < 130; x++) {
      const dx = x - cx;
      const dy = y - 100;
      const e = (dx / 42) ** 2 + (dy / 14) ** 2;
      if (e > 1.0 && !(Math.abs(dx) <= 42 && y >= 100 && y <= 100 + Math.sqrt(Math.max(0, 1 - (dx / 42) ** 2)) * 14 + 7)) continue;
      const idx = y * N + x;
      baseOcc[idx] = 1;
      const d = bayer(x, y);
      const grain = (snoise(x * 0.38, y * 0.38) - 0.5) * 0.12;
      if (e <= 1.0) {
        // Deep waffle pockets (perspective-foreshortened grid)
        const gx = ((dx + 60) % 13) / 13;
        const gy = ((dy + 60) % 8.5) / 8.5;
        const inPocket = gx > 0.24 && gx < 0.80 && gy > 0.24 && gy < 0.78;
        let val;
        if (inPocket) {
          // Caramelized warm amber well shadow + butter glint on lower pocket wall
          const pxEdge = Math.min(gx - 0.24, 0.80 - gx, gy - 0.24, 0.78 - gy);
          val = gy > 0.62 ? 0.54 : 0.14 + pxEdge * 1.15;
          val += grain * 0.5;
        } else {
          // Crisp golden toasted ridges
          val = 0.76 - (dx / 42) * 0.14 - (dy / 14) * 0.10 + grain;
          if (gx < 0.28 || gy < 0.28) val += 0.12;
          if (e > 0.78) val -= 0.18 * ((e - 0.78) / 0.22);
        }
        baseBuf[idx] = sample(waffleRamp, val, d);
      } else {
        // Golden plump vertical waffle edge peeking out
        const u = dx / 42;
        const rib = Math.sin(dx * 0.50) * 0.12;
        let val = 0.44 + 0.26 * Math.cos((u + 0.25) * 1.4) + rib + grain;
        if (y > 108) val -= 0.18;
        baseBuf[idx] = sample(waffleRamp, val, d);
      }
    }
  }

  // Selective outline buffer for static bottom assembly
  const baseOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (baseOcc[i]) { baseOut[i] = baseBuf[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - N] || baseOcc[i + N]) {
        baseOut[i] = y > 118 ? outDark : outMid;
      }
    }
  }

  const lidBuf = new Uint32Array(N * N);
  const lidOcc = new Uint8Array(N * N);

  function renderLid(liftPx, tilt) {
    lidBuf.fill(0);
    lidOcc.fill(0);
    const domeY = Math.round(62 - liftPx);
    const plateY = Math.round(73 - liftPx * 0.55);

    // Side cast-iron clamshell hinge struts attaching upper lid cleanly without hiding the golden waffle!
    for (let y = plateY + 4; y <= 104; y++) {
      for (const side of [-1, 1]) {
        for (let w = 0; w <= 5; w++) {
          const x = cx + side * (41 + w);
          const idx = y * N + x;
          lidOcc[idx] = 1;
          const d = bayer(x, y);
          const val = w === 2 ? 0.44 : w < 2 ? 0.22 : 0.16;
          lidBuf[idx] = sample(ironRamp, val, d);
        }
      }
    }

    // Inner dark cast-iron waffle plate underside visible when lid lifts!
    for (let y = plateY - 12; y <= plateY + 18; y++) {
      for (let x = 28; x <= 136; x++) {
        const dx = x - cx;
        const dy = y - (plateY + 2);
        const e = (dx / 47) ** 2 + (dy / (14 + tilt * 3)) ** 2;
        if (e > 1.0) continue;
        const idx = y * N + x;
        lidOcc[idx] = 1;
        const d = bayer(x, y);
        const gx = ((dx + 60) % 12) / 12;
        const gy = ((dy + 60) % 7) / 7;
        const gridBump = (gx > 0.2 && gx < 0.8 && gy > 0.2 && gy < 0.8) ? 0.14 : -0.10;
        const val = 0.26 + 0.20 * (1 - Math.sqrt(e)) + gridBump - (dy > 4 ? 0.10 : 0);
        lidBuf[idx] = sample(ironRamp, val, d);
      }
    }

    // Thick black front latch/handle sticking forward under lid lip
    for (let y = domeY + 2; y <= domeY + 16; y++) {
      for (let x = cx - 18; x <= cx + 18; x++) {
        if (Math.hypot((x - cx) / 18, (y - (domeY + 10)) / 7) > 1.0) continue;
        const idx = y * N + x;
        lidOcc[idx] = 1;
        const d = bayer(x, y);
        const val = 0.56 - (y - (domeY + 2)) * 0.032 - Math.abs(x - cx) * 0.012;
        lidBuf[idx] = sample(ironRamp, val, d);
      }
    }

    // Glossy red rounded clamshell dome lid
    for (let y = domeY - 34; y <= domeY + 14; y++) {
      for (let x = 24; x <= 140; x++) {
        const dx = x - cx;
        const dy = y - (domeY - 1);
        const rx = 50;
        const ry = dy < 0 ? 31 : 12;
        const e = (dx / rx) ** 2 + (dy / ry) ** 2;
        if (e > 1.0) continue;
        const idx = y * N + x;
        lidOcc[idx] = 1;
        const d = bayer(x, y);
        const u = dx / rx;
        const v = dy / (dy < 0 ? 31 : 12);
        const z = Math.sqrt(Math.max(0, 1 - e));
        // Vivid glossy enamel dome lighting
        const ndotl = -0.44 * u - 0.54 * (dy < 0 ? v : v * 0.4) + 0.72 * z;
        let val = 0.14 + 0.74 * clamp(ndotl, 0, 1);
        // Glossy curved specular highlight band across upper-left red enamel
        const specA = Math.hypot((u + 0.34) * 1.4, (v + 0.46) * 2.1);
        if (dy < 0 && specA < 0.38) val += Math.pow(1 - specA / 0.38, 1.5) * 0.42;
        // Smaller crisp rim highlight along right edge
        if (dy < 0 && u > 0.58 && u < 0.78 && v > -0.55 && v < 0.25) val += 0.14;
        // Lower lid lip bezel shadow
        if (dy > 5) val -= 0.24;
        // Subtle twin raised decorative top rib seams
        if (dy < -12 && Math.abs(Math.abs(u) - 0.32) < 0.03) val -= 0.10;
        lidBuf[idx] = sample(redRamp, val, d);

        // Centered glowing amber/gold indicator jewel light on dome top!
        const ldx = (dx) / 7.5;
        const ldy = (dy + 13) / 4.8;
        const ld = ldx * ldx + ldy * ldy;
        if (ld <= 1.45) {
          if (ld > 1.0) {
            lidBuf[idx] = ironRamp[2];
          } else {
            const glow = 0.62 + 0.38 * (1 - Math.sqrt(ld)) + tilt * 0.14;
            lidBuf[idx] = sample(lightRamp, glow, d);
          }
        }
      }
    }

    // Small warm side hinge collar visible peeking left-back
    for (let y = plateY - 4; y <= plateY + 12; y++) {
      for (let x = 28; x <= 40; x++) {
        if (Math.hypot((x - 33) / 5, (y - (plateY + 4)) / 6) <= 1.0) {
          const i = y * N + x;
          lidOcc[i] = 1;
          lidBuf[i] = sample(ironRamp, 0.35 + (36 - x) * 0.04, bayer(x, y));
        }
      }
    }
    for (let y = plateY - 4; y <= plateY + 12; y++) {
      for (let x = 124; x <= 136; x++) {
        if (Math.hypot((x - 131) / 5, (y - (plateY + 4)) / 6) <= 1.0) {
          const i = y * N + x;
          lidOcc[i] = 1;
          lidBuf[i] = sample(ironRamp, 0.25 + (134 - x) * 0.04, bayer(x, y));
        }
      }
    }

    // Composite lid over output with crisp selective outline
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lidOcc[i]) { out[i] = lidBuf[i]; continue; }
        if (lidOcc[i - 1] || lidOcc[i + 1] || lidOcc[i - N] || lidOcc[i + N]) {
          out[i] = (y < domeY - 22 && x < cx + 10) ? outLit : (y > domeY + 6 ? outDark : outMid);
        }
      }
    }
  }

  function drawSteam(t) {
    // Soft curling white steam wisps drifting outward from both sides of the warm waffle!
    const wisps = [
      { bx: 36, dir: -1, phase: 0.0 },
      { bx: 128, dir: 1, phase: 0.5 }
    ];
    for (let w = 0; w < wisps.length; w++) {
      const wp = wisps[w];
      const life = ((t / 48) + wp.phase) % 1;
      const syBase = 92 - life * 50;
      const fade = 0.30 + 0.70 * Math.sin(life * Math.PI);
      for (let s = 0; s < 18; s++) {
        const k = s / 18;
        const y = Math.round(syBase + s * 1.1);
        if (y > 98) continue;
        const x = Math.round(wp.bx + wp.dir * (life * 8 + (1 - k) * 4) + Math.sin(life * Math.PI * 3 + k * 2.8 + w) * 4.5);
        const rad = Math.round((2.4 + (1 - k) * 2.6) * fade);
        if (rad < 1) continue;
        for (let dy = -rad; dy <= rad; dy++) {
          for (let dx = -rad; dx <= rad; dx++) {
            const dist = Math.hypot(dx, dy) / rad;
            if (dist > 1.0) continue;
            const px = x + dx, py = y + dy;
            if (px < 6 || py < 6 || px > N - 7 || py > N - 7) continue;
            if (dist > 0.72 && bayer(px, py) > fade) continue;
            const v = clamp(0.45 + 0.55 * (1 - dist) - (dx > 0 ? 0.16 : 0), 0, 1);
            out[py * N + px] = sample(steamRamp, v, bayer(px, py));
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Lid pops slightly open cheerfully, revealing crispy waffle & releasing steam!
    const open = 0.55 + 0.45 * Math.sin(ph - 0.5);
    const liftPx = 3 + open * 10;

    out.set(baseOut);
    // Crisp tiny warm amber rim light reflecting on waffle top when lid lifts
    renderLid(liftPx, open);
    drawSteam(t);

    // Subtle crisp bright sparkle near golden waffle edge on peak open frames
    if (open > 0.75) {
      const gx = 104, gy = 98;
      for (let k = -3; k <= 3; k++) {
        out[gy * N + (gx + k)] = lightRamp[4];
        out[(gy + k) * N + gx] = lightRamp[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_waffle_maker_hi;
},
function(){
const wooden_kendama_cup_hi = (() => {
  // 赤い玉が跳ねる木製けん玉　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const woodRamp = R("#5e361c", "#855029", "#a86d3b", "#c88d52", "#dfb072", "#efd09c", "#f9e8c3");
  const cupShadeRamp = R("#3e2112", "#62371e", "#824e2b");
  const tamaRamp = R("#4d0d22", "#781326", "#a81d2b", "#d12d33", "#eb4a3f", "#f97562", "#ffaca0", "#ffe4de");
  const twineRamp = R("#7a5d42", "#ab8967", "#d9c2a3", "#f2e5ce");
  const outWoodD = hex("#2e1810");
  const outWoodM = hex("#522f1d");
  const outTamaD = hex("#360b1c");
  const outTamaM = hex("#611722");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  // Bake static turned beechwood ken (handle + spike + sarado cross-cups)
  const kenX = 69;
  const kenBuf = new Uint32Array(N * N);
  const kenOcc = new Uint8Array(N * N);

  // Turned wooden handle (vertical column from y=30 spike tip to y=136 base cup -> crisp ~81% occ!)
  for (let y = 30; y <= 136; y++) {
    let hw;
    if (y < 46) hw = 2 + (y - 30) * 0.34; // slender spike tapering up
    else if (y < 54) hw = 8.2 + (y - 46) * 0.25; // collar under spike
    else if (y < 84) hw = 10.2 - Math.sin(((y - 54) / 30) * Math.PI) * 1.4; // upper stem
    else if (y < 93) hw = 13.2 - Math.abs(y - 88.5) * 0.7; // turned slip-stop ridge!
    else if (y < 122) hw = 9.8 + ((y - 93) / 29) * 3.8; // flaring lower grip
    else if (y < 129) hw = 14.2 - Math.abs(y - 125.5) * 0.4; // base rim flare
    else hw = 14.2 - (y - 129) * 0.35; // rounded bottom cup edge

    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const x = Math.round(kenX + dx);
      if (x < 4 || x > N - 5) continue;
      const idx = y * N + x;
      kenOcc[idx] = 1;
      const d = bayer(x, y);
      const u = dx / Math.max(1, hw);
      const cyl = Math.cos((u + 0.32) * 1.48);
      // Authentic vertical beechwood grain streaks!
      const grain = (Math.sin(x * 0.85 + snoise(x * 0.14, y * 0.08) * 6.5) * 0.5 + 0.5 - 0.5) * 0.16;
      const ridgeShade = (Math.abs(y - 89) < 3.5 || Math.abs(y - 125.5) < 3.0) ? 0.12 : 0;
      const ringCrease = (Math.abs(y - 84) < 1.5 || Math.abs(y - 94) < 1.5 || Math.abs(y - 47) < 1.3) ? -0.18 : 0;
      let val = 0.24 + 0.62 * clamp(cyl, 0, 1) + grain + ridgeShade + ringCrease;
      if (y > 130) val -= 0.18;
      if (y < 42) val += 0.08;
      kenBuf[idx] = sample(woodRamp, val, d);
    }
  }

  // Curved cross-bar (sarado) spanning left big cup (cx=40) to right small cup (cx=98)
  for (let y = 52; y <= 78; y++) {
    for (let x = 28; x <= 112; x++) {
      const dx = x - kenX;
      const cyAtX = 66 - (dx * dx) * 0.0018;
      const hWidth = 10.5 - Math.abs(dx) * 0.03;
      if (Math.abs(y - cyAtX) > hWidth) continue;
      if (x < 34 || x > 104) continue;
      const idx = y * N + x;
      kenOcc[idx] = 1;
      const d = bayer(x, y);
      const v = (y - cyAtX) / hWidth;
      const grain = (snoise(x * 0.18, y * 0.45) - 0.5) * 0.15;
      let val = 0.56 - v * 0.34 + grain - (Math.abs(dx) < 14 ? 0.06 : 0);
      // Little wooden peg ring seam where sarado meets handle
      if (Math.abs(Math.abs(dx) - 12) < 1.6) val -= 0.18;
      kenBuf[idx] = sample(woodRamp, val, d);
    }
  }

  // Left big cup (ozara) angled facing slightly up-left-front
  const lcx = 36, lcy = 58, lrx = 18, lry = 9;
  for (let y = 46; y <= 82; y++) {
    for (let x = 16; x <= 56; x++) {
      const dx = x - lcx;
      const topE = (dx / lrx) ** 2 + ((y - lcy) / lry) ** 2;
      const innerE = (dx / (lrx - 4)) ** 2 + ((y - (lcy + 0.5)) / (lry - 2.5)) ** 2;
      const d = bayer(x, y);
      const idx = y * N + x;
      if (topE <= 1.0) {
        kenOcc[idx] = 1;
        if (innerE <= 1.0) {
          // Concave wooden dish interior
          const shade = 0.18 + 0.52 * clamp((dx / lrx) * 0.5 + 0.45 + ((y - lcy) / lry) * 0.3, 0, 1);
          kenBuf[idx] = sample(cupShadeRamp, shade, d);
        } else {
          kenBuf[idx] = sample(woodRamp, 0.80 - (dx / lrx) * 0.14, d);
        }
        continue;
      }
      // Flared cup outer side wall
      const wallBot = lcy + 18 + Math.sqrt(Math.max(0, 1 - (dx / (lrx - 2)) ** 2)) * 4;
      const wallHalf = lrx - (y - lcy) * 0.22;
      if (y > lcy && y <= wallBot && Math.abs(dx) <= wallHalf) {
        kenOcc[idx] = 1;
        const u = dx / Math.max(1, wallHalf);
        const grain = (snoise(x * 0.45, y * 0.22) - 0.5) * 0.14;
        const val = 0.26 + 0.58 * clamp(Math.cos((u + 0.32) * 1.4), 0, 1) + grain - ((y - lcy) / 22) * 0.18;
        kenBuf[idx] = sample(woodRamp, val, d);
      }
    }
  }

  // Right small cup (kozara) angled up-right-front
  const rcx = 102, rcy = 60, rrx = 16, rry = 8;
  for (let y = 48; y <= 82; y++) {
    for (let x = 84; x <= 122; x++) {
      const dx = x - rcx;
      const topE = (dx / rrx) ** 2 + ((y - rcy) / rry) ** 2;
      const innerE = (dx / (rrx - 3.5)) ** 2 + ((y - (rcy + 0.5)) / (rry - 2.2)) ** 2;
      const d = bayer(x, y);
      const idx = y * N + x;
      if (topE <= 1.0) {
        kenOcc[idx] = 1;
        if (innerE <= 1.0) {
          kenBuf[idx] = sample(cupShadeRamp, 0.22 + 0.50 * clamp((dx / rrx) * 0.4 + 0.4 + ((y - rcy) / rry) * 0.25, 0, 1), d);
        } else {
          kenBuf[idx] = sample(woodRamp, 0.78 - (dx / rrx) * 0.14, d);
        }
        continue;
      }
      const wallBot = rcy + 16 + Math.sqrt(Math.max(0, 1 - (dx / (rrx - 2)) ** 2)) * 3.5;
      const wallHalf = rrx - (y - rcy) * 0.22;
      if (y > rcy && y <= wallBot && Math.abs(dx) <= wallHalf) {
        kenOcc[idx] = 1;
        const u = dx / Math.max(1, wallHalf);
        const grain = (snoise(x * 0.45, y * 0.22) - 0.5) * 0.14;
        const val = 0.22 + 0.54 * clamp(Math.cos((u + 0.30) * 1.4), 0, 1) + grain - ((y - rcy) / 20) * 0.2;
        kenBuf[idx] = sample(woodRamp, val, d);
      }
    }
  }

  // Selective warm-to-dark wood outline buffer
  const kenOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (kenOcc[i]) { kenOut[i] = kenBuf[i]; continue; }
      if (kenOcc[i - 1] || kenOcc[i + 1] || kenOcc[i - N] || kenOcc[i + N]) {
        kenOut[i] = (y > 100 || x > kenX + 18) ? outWoodD : outWoodM;
      }
    }
  }

  function putPx(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  function drawString(x0, y0, x1, y1, sag) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5 + sag;
      const inv = 1 - u;
      const x = Math.round(inv * inv * x0 + 2 * inv * u * mx + u * u * x1);
      const y = Math.round(inv * inv * y0 + 2 * inv * u * my + u * u * y1);
      const c = (i % 4 < 2) ? twineRamp[2] : twineRamp[1];
      putPx(x, y, c);
      putPx(x, y + 1, twineRamp[0]);
    }
  }

  const tamaMask = new Uint8Array(N * N);
  const tamaCol = new Uint32Array(N * N);

  function drawTama(cx, cy, r) {
    tamaMask.fill(0);
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = (dx * dx + dy * dy) / (r * r);
        if (d2 > 1.0) continue;
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        const idx = py * N + px;
        tamaMask[idx] = 1;
        const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - d2));
        const d = bayer(px, py);
        // Glossy crimson lacquered wooden ball lighting
        const ndotl = -0.45 * nx - 0.54 * ny + 0.72 * nz;
        let val = 0.14 + 0.74 * clamp(ndotl, 0, 1);
        // Crisp bright specular highlight arc on upper-left lacquer
        const specD = Math.hypot((nx + 0.36) * 1.45, (ny + 0.42) * 1.65);
        if (specD < 0.36) val += Math.pow(1 - specD / 0.36, 1.5) * 0.42;
        // Cool plum bounce reflection on lower-right curve
        if (ny > 0.50 && nx > 0.1) val += 0.08 * (1 - nz);
        // Small turned bevel hole visible at lower-left bottom facing the spike
        const holeD = Math.hypot((nx + 0.32) * 1.0, (ny - 0.62) * 1.35);
        if (holeD < 0.24) {
          tamaCol[idx] = holeD < 0.14 ? hex("#2b0816") : woodRamp[1];
          continue;
        }
        tamaCol[idx] = sample(tamaRamp, val, d);
      }
    }
    for (let y = Math.max(3, Math.floor(cy - r - 2)); y <= Math.min(N - 4, Math.ceil(cy + r + 2)); y++) {
      for (let x = Math.max(3, Math.floor(cx - r - 2)); x <= Math.min(N - 4, Math.ceil(cx + r + 2)); x++) {
        const i = y * N + x;
        if (tamaMask[i]) { out[i] = tamaCol[i]; continue; }
        if (tamaMask[i - 1] || tamaMask[i + 1] || tamaMask[i - N] || tamaMask[i + N]) {
          out[i] = (y > cy + 4 || x > cx + 6) ? outTamaD : outTamaM;
        }
      }
    }
  }

  // Smooth playful hop trajectory: red ball arcs cleanly above the wooden kendama and catches back on right cup!
  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    let jump = 0, bx = 112, by = 51, dip = 0;
    if (t >= 4 && t <= 40) {
      const u = (t - 4) / 36;
      jump = Math.sin(u * Math.PI);
      bx = 112 - Math.sin(u * Math.PI) * 14 + (u < 0.5 ? 0 : Math.sin((u - 0.5) * Math.PI) * 3);
      by = 51 - Math.sin(u * Math.PI) * 18;
      if (t < 10) dip = Math.sin(((t - 4) / 6) * Math.PI) * 2.5;
      if (t > 34) dip = Math.sin(((t - 34) / 6) * Math.PI) * 3.0;
    } else {
      // Subtle ready sway before next leap so every frame breathes smoothly
      bx = 112 + Math.round(Math.sin(ph * 2) * 1.2);
      by = 51 + Math.round(Math.cos(ph * 2) * 1.2);
      dip = Math.sin(ph * 2) * 0.8;
    }

    const kenShiftY = Math.round(dip);
    out.fill(0);
    for (let y = 4; y < N - 4; y++) {
      const sy = y - kenShiftY;
      if (sy < 0 || sy >= N) continue;
      const dst = y * N, src = sy * N;
      for (let x = 4; x < N - 4; x++) {
        if (kenOut[src + x]) out[dst + x] = kenOut[src + x];
      }
    }

    // String connects handle sarado peg to bottom of red tama ball
    const pegX = kenX + 10, pegY = 74 + kenShiftY;
    const ballTieX = bx - 5, ballTieY = by + 15;
    const sag = 38 - jump * 22;
    drawString(pegX, pegY, ballTieX, ballTieY, sag);

    // Draw vibrant lacquered red tama ball
    drawTama(bx, by + Math.round(kenShiftY * 0.35), 21);

    // Crisp catch glint sparkle right when tama lands cleanly!
    if (t >= 34 && t <= 42) {
      const g = Math.sin(((t - 34) / 8) * Math.PI);
      const r = Math.round(g * 6);
      const sx = Math.round(bx + 14), sy = Math.round(by - 14);
      for (let k = -r; k <= r; k++) {
        putPx(sx + k, sy, tamaRamp[7]);
        putPx(sx, sy + k, tamaRamp[7]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_kendama_cup_hi;
},
function(){
const brass_paper_clip_tray_hi = (() => {
  // 真鍮クリップの丸い磁石皿　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const navyRamp = R("#0e1529", "#172342", "#22335e", "#32497e", "#4664a1", "#6586c4", "#9ab5e0", "#cddcf2");
  const brassRamp = R("#543310", "#7c4f14", "#a87018", "#cf9420", "#ebba34", "#ffdb5e", "#fff29e", "#fffbe0");
  const magRamp = R("#1a2033", "#2b344d", "#445170", "#68789b");
  const outDark = hex("#090e1c");
  const outLit = hex("#2f4673");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  // Tilted 3/4 oval matte navy enamel magnetic bowl (centered 82, 86, outer rx=66, ry=42)
  const cx = 82, cy = 82, rx = 64, ry = 40;
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  for (let y = 34; y < 142; y++) {
    for (let x = 10; x < 154; x++) {
      const dx = x - cx;
      const dyTop = y - cy;
      const topE = (dx / rx) ** 2 + (dyTop / ry) ** 2;
      const innerE = (dx / (rx - 10)) ** 2 + ((y - (cy + 2)) / (ry - 8)) ** 2;
      const baseE = (dx / (rx - 2)) ** 2 + ((y - (cy + 14)) / (ry - 2)) ** 2;
      const d = bayer(x, y);
      const idx = y * N + x;

      if (topE <= 1.0) {
        occ[idx] = 1;
        if (innerE <= 1.0) {
          // Concave navy enamel bowl floor with subtle concentric magnet pole rings!
          const dist = Math.sqrt(innerE);
          const grain = (hash2(x, y) - 0.5) * 0.035;
          // Recessed shadow on upper inner rim, soft warm bounce on lower inner basin
          const bowlLight = 0.24 + 0.34 * clamp((dyTop / ry) * 0.6 + 0.35 + (dx / rx) * 0.22, 0, 1) - (1 - dist) * 0.08;
          let val = bowlLight + grain;
          // Central satin dark magnet disc under clips
          const magE = (dx / 24) ** 2 + ((y - (cy + 4)) / 14) ** 2;
          if (magE <= 1.0) {
            const md = Math.sqrt(magE);
            val = 0.22 + 0.20 * (1 - md) + (Math.abs(md - 0.72) < 0.07 ? 0.14 : 0);
            baseBuf[idx] = sample(magRamp, val, d);
            continue;
          }
          // Subtle recessed rim groove shadow right inside bezel
          if (dist > 0.88) val -= 0.18 * ((dist - 0.88) / 0.12);
          baseBuf[idx] = sample(navyRamp, val, d);
        } else {
          // Crisp rounded brushed-enamel upper lip!
          const u = dx / rx;
          const v = dyTop / ry;
          const spec = Math.max(0, Math.cos((u + 0.35) * 1.6)) * (v < 0 ? 0.42 : 0.18);
          let val = 0.42 + spec - 0.18 * (v > 0 ? v : 0);
          if (Math.sqrt(topE) > 0.94) val += 0.14 * (v < 0 ? 1 : -0.4);
          baseBuf[idx] = sample(navyRamp, val, d);
        }
      } else if (baseE <= 1.0 && y > cy) {
        // Outer curved vertical saucer skirt underneath
        occ[idx] = 1;
        const u = dx / rx;
        const v = (y - (cy + ry * 0.4)) / 24;
        const cyl = Math.cos((u + 0.28) * 1.55);
        let val = 0.12 + 0.46 * clamp(cyl, 0, 1) - clamp(v, 0, 1) * 0.22;
        if (Math.abs(u + 0.40) < 0.12) val += 0.16;
        // Subtle lower rim reflection bounce
        if (baseE > 0.84) val -= 0.16;
        baseBuf[idx] = sample(navyRamp, val, d);
      }
    }
  }

  // Selective navy outline for static saucer
  const baseOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baseOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseOut[i] = y < cy - 8 ? outLit : outDark;
      }
    }
  }

  function putPx(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  // Draw a chunky crisp gleaming brass double-looped paper clip in perspective!
  function drawClip(cxC, cyC, ang, scale, hopY, gleamShift) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const L = 19 * scale;
    const W = 7.2 * scale;
    const pts = [];
    // Authentic classic paper-clip wireframe path (outer U -> bottom -> inner loop)
    for (let i = 0; i <= 14; i++) pts.push([-L * 0.85 + (L * 1.65) * (i / 14), -W]);
    for (let i = 1; i <= 10; i++) {
      const a = -Math.PI * 0.5 + Math.PI * (i / 10);
      pts.push([L * 0.80 + Math.cos(a) * W, Math.sin(a) * W]);
    }
    for (let i = 0; i <= 14; i++) pts.push([L * 0.80 - (L * 1.65) * (i / 14), W]);
    for (let i = 1; i <= 10; i++) {
      const a = Math.PI * 0.5 + Math.PI * (i / 10);
      pts.push([-L * 0.85 + Math.cos(a) * (W * 0.72), W * 0.28 + Math.sin(a) * (W * 0.72)]);
    }
    for (let i = 0; i <= 10; i++) pts.push([-L * 0.85 + (L * 1.25) * (i / 10), -W * 0.44]);

    // Ground contact shadow on tray floor beneath hopping clip
    for (let i = 0; i < pts.length; i++) {
      const lx = pts[i][0], ly = pts[i][1];
      const px = Math.round(cxC + lx * ca - ly * sa);
      const py = Math.round(cyC + (lx * sa + ly * ca) * 0.62 + 4);
      for (let ox = -2; ox <= 2; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          const sx = px + ox, sy = py + oy;
          if (sx > 4 && sy > 4 && sx < N - 5 && sy < N - 5 && occ[sy * N + sx]) {
            out[sy * N + sx] = navyRamp[0];
          }
        }
      }
    }

    // Thick dark bronze backing outline separating overlapping brass loops cleanly
    for (let i = 0; i < pts.length; i++) {
      const lx = pts[i][0], ly = pts[i][1];
      const px = Math.round(cxC + lx * ca - ly * sa);
      const py = Math.round(cyC + (lx * sa + ly * ca) * 0.62 - hopY);
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          if (ox * ox + oy * oy <= 9) putPx(px + ox, py + oy, brassRamp[0]);
        }
      }
    }

    // Beveled brass wire highlight pass
    for (let i = 0; i < pts.length; i++) {
      const lx = pts[i][0], ly = pts[i][1];
      const px = Math.round(cxC + lx * ca - ly * sa);
      const py = Math.round(cyC + (lx * sa + ly * ca) * 0.62 - hopY);
      const g = Math.sin((i / pts.length) * Math.PI * 2 + gleamShift);
      const col = g > 0.55 ? brassRamp[7] : g > 0.20 ? brassRamp[5] : g > -0.2 ? brassRamp[4] : brassRamp[2];
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (Math.abs(ox) + Math.abs(oy) <= 1) {
            putPx(px + ox, py + oy, oy === -1 ? brassRamp[Math.min(7, g > 0.15 ? 7 : 6)] : col);
          }
        }
      }
      putPx(px, py + 1, brassRamp[1]);
    }
  }

  // 4 cleanly spaced gleaming brass paper clips clustered on the magnetic center (crisp readable loops!)
  const clips = [
    { x: 52, y: 78, ang: -0.32, s: 1.12, ph: 0.0 },
    { x: 109, y: 77, ang: 0.36, s: 1.10, ph: 0.25 },
    { x: 74, y: 97, ang: 0.08, s: 1.14, ph: 0.50 },
    { x: 86, y: 66, ang: -0.18, s: 1.08, ph: 0.75 }
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.set(baseOut);

    // Subtle crisp concentric magnetic ripple glimmer across navy dish floor
    const rippleR = ((t / 48) * 1.0) * 44;
    for (let a = 0; a < 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      const rxP = Math.round(cx + Math.cos(ang) * rippleR);
      const ryP = Math.round(cy + 4 + Math.sin(ang) * rippleR * 0.56);
      if (occ[ryP * N + rxP] && Math.hypot((rxP - cx) / (rx - 14), (ryP - (cy + 2)) / (ry - 10)) < 0.92) {
        if ((a & 1) === 0) out[ryP * N + rxP] = navyRamp[5];
      }
    }

    // Draw clips sorted back-to-front by Y, each snapping/hopping lightly from magnetic pull!
    const sorted = clips.slice().sort((a, b) => a.y - b.y);
    for (let i = 0; i < sorted.length; i++) {
      const c = sorted[i];
      const u = ((t / 48) + c.ph) % 1;
      const hop = u < 0.16 ? Math.sin((u / 0.16) * Math.PI) * 7.5 : 0;
      const pullX = u < 0.16 ? Math.sin((u / 0.16) * Math.PI) * (cx - c.x) * 0.14 : 0;
      const pullY = u < 0.16 ? Math.sin((u / 0.16) * Math.PI) * (cy + 4 - c.y) * 0.12 : 0;
      drawClip(c.x + pullX, c.y + pullY, c.ang + hop * 0.025, c.s, hop, ph * 2 + c.ph * 6);
    }

    // Crisp bright sparkle glint jumping on a clip peak
    const sparkIdx = Math.floor(t / 12) % clips.length;
    const sparkT = (t % 12) / 12;
    const sg = Math.sin(sparkT * Math.PI);
    if (sg > 0.35) {
      const sc = clips[sparkIdx];
      const r = Math.round(sg * 5.5);
      for (let k = -r; k <= r; k++) {
        putPx(Math.round(sc.x + k), Math.round(sc.y - 6), brassRamp[7]);
        putPx(Math.round(sc.x), Math.round(sc.y - 6 + k), brassRamp[7]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_paper_clip_tray_hi;
},
function(){
const curved_bentwood_rocker_hi = (() => {
  // ゆらゆら揺れる曲木ロッキングチェア　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const walnutRamp = R("#2d1610", "#492418", "#693620", "#8c4a2b", "#ae6337", "#cc8148", "#e5a566", "#f4c98d");
  const seatRamp = R("#381c14", "#5c2e1c", "#824528", "#a86136", "#cb824b", "#e6aa6c");
  const outDark = hex("#1b0c0c");
  const outMid = hex("#3a1b14");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  // Paint a thick rounded steam-bent wood tube along quadratic/cubic polyline with depth & grain
  const chairBuf = new Uint32Array(N * N);
  const chairOcc = new Uint8Array(N * N);
  const chairGloss = new Uint8Array(N * N); // marks lit wood curves for warm traveling sheen

  function paintWoodTube(pts, rad, shadeBias = 0, ramp = walnutRamp, markGloss = false) {
    for (let i = 0; i < pts.length - 1; i++) {
      const x0 = pts[i][0], y0 = pts[i][1];
      const x1 = pts[i + 1][0], y1 = pts[i + 1][1];
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(1, Math.ceil(dist * 1.5));
      const tx = (x1 - x0) / (dist || 1);
      const ty = (y1 - y0) / (dist || 1);
      const nx = -ty, ny = tx;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const cx = x0 + (x1 - x0) * u;
        const cy = y0 + (y1 - y0) * u;
        const ri = Math.ceil(rad + 0.5);
        for (let oy = -ri; oy <= ri; oy++) {
          for (let ox = -ri; ox <= ri; ox++) {
            const d2 = ox * ox + oy * oy;
            if (d2 > rad * rad) continue;
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
            const side = (ox * nx + oy * ny) / rad; // across tube thickness
            const z = Math.sqrt(Math.max(0, 1 - side * side));
            const ndotl = -0.42 * (ox / rad) - 0.58 * (oy / rad) + 0.65 * z;
            const grain = (Math.sin((px * tx + py * ty) * 0.16 + side * 4.2 + snoise(px * 0.12, py * 0.12) * 3.0) * 0.5) * 0.13;
            const val = 0.24 + 0.64 * clamp(ndotl, 0, 1) + shadeBias + grain;
            const idx = py * N + px;
            chairOcc[idx] = 1;
            chairBuf[idx] = sample(ramp, val, bayer(px, py));
            if (markGloss && ndotl > 0.62) chairGloss[idx] = 1;
          }
        }
      }
    }
  }

  function quadPts(x0, y0, x1, y1, x2, y2, n = 28) {
    const arr = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, inv = 1 - t;
      arr.push([
        inv * inv * x0 + 2 * inv * t * x1 + t * t * x2,
        inv * inv * y0 + 2 * inv * t * y1 + t * t * y2
      ]);
    }
    return arr;
  }

  // Far-side rocker runner (behind chair)
  paintWoodTube(quadPts(34, 114, 78, 136, 132, 116, 36), 4.0, -0.22);
  // Far rear leg
  paintWoodTube([[78, 92], [68, 127]], 3.6, -0.22);
  // Far front leg
  paintWoodTube([[112, 92], [120, 120]], 3.4, -0.22);
  // Far back curved rail & headrest top hoop (classic bentwood arch!)
  paintWoodTube(quadPts(70, 88, 60, 48, 49, 26, 26), 4.4, -0.14);
  // Far curved armrest
  paintWoodTube(quadPts(62, 54, 98, 56, 114, 72, 24), 3.6, -0.16);
  // Far arm support post
  paintWoodTube([[108, 69], [112, 92]], 3.0, -0.18);

  // Elegant fan of curved wooden backrest spindles (slats!)
  const slats = [
    [[54, 30], [58, 58], [69, 90]],
    [[60, 32], [64, 59], [73, 91]],
    [[66, 35], [70, 61], [78, 92]],
    [[72, 39], [75, 64], [83, 92]]
  ];
  for (let i = 0; i < slats.length; i++) {
    const s = slats[i];
    paintWoodTube(quadPts(s[0][0], s[0][1], s[1][0], s[1][1], s[2][0], s[2][1], 22), 3.1, -0.02 + i * 0.03, walnutRamp, false);
  }

  // Sweeping upper arched bentwood crest rail connecting back frame
  paintWoodTube(quadPts(48, 25, 66, 22, 76, 39, 24), 4.2, 0.14, walnutRamp, true);

  // Cross-stretchers between legs for structural craftsmanship
  paintWoodTube([[52, 114], [94, 116]], 2.6, -0.12);
  paintWoodTube([[64, 122], [112, 119]], 2.6, -0.14);

  // Contoured wooden saddle seat slab (3/4 angled right-facing perspective)
  for (let y = 84; y <= 102; y++) {
    for (let x = 50; x <= 119; x++) {
      const u = (x - 50) / 69; // 0 back .. 1 front
      const topY = 86 + u * 6.5 - Math.sin(u * Math.PI) * 2.2;
      const thick = 6.2 - Math.abs(u - 0.5) * 1.4;
      if (y < topY || y > topY + thick) continue;
      // Gently rounded left rear & right front waterfall nose
      if (x < 56 && Math.hypot(x - 56, y - (topY + thick * 0.5)) > 6) continue;
      if (x > 113 && Math.hypot(x - 113, y - (topY + thick * 0.5)) > 6) continue;
      const idx = y * N + x;
      chairOcc[idx] = 1;
      const d = bayer(x, y);
      const vn = (y - topY) / thick;
      const grain = (Math.sin((x * 0.12 + y * 0.55) + snoise(x * 0.1, y * 0.15) * 4.5) * 0.5) * 0.14;
      let val = (vn < 0.45 ? 0.72 - vn * 0.3 : 0.36 - (vn - 0.45) * 0.42) + grain - u * 0.08;
      // Highlight along front rounded waterfall edge
      if (u > 0.85 && vn < 0.55) val += 0.16;
      chairBuf[idx] = sample(seatRamp, val, d);
      if (vn < 0.38) chairGloss[idx] = 1;
    }
  }

  // Near-side curved rear upright stile & S-bent side rail (signature bentwood silhouette!)
  paintWoodTube(quadPts(50, 26, 36, 56, 56, 94, 28), 4.6, 0.08, walnutRamp, true);
  // Near rear leg curving smoothly down to front rocker
  paintWoodTube(quadPts(58, 93, 52, 114, 48, 128, 20), 4.4, 0.04, walnutRamp, true);
  // Near front leg curving slightly forward
  paintWoodTube(quadPts(106, 97, 108, 114, 110, 126, 20), 4.1, 0.06, walnutRamp, true);

  // Near graceful sweeping bentwood S-curve armrest + curling loop support!
  paintWoodTube(quadPts(44, 54, 72, 62, 106, 68, 28), 4.2, 0.14, walnutRamp, true);
  paintWoodTube(quadPts(106, 68, 118, 72, 106, 96, 24), 3.8, 0.12, walnutRamp, true);
  // Ornamental inner scrolled brace under arm
  paintWoodTube(quadPts(54, 76, 78, 86, 98, 76, 20), 2.5, 0.06);

  // Near foreground sweeping steam-bent rocking runner with upturned curled tips!
  paintWoodTube(quadPts(18, 116, 24, 126, 48, 134, 16), 4.8, 0.10, walnutRamp, true);
  paintWoodTube(quadPts(48, 134, 88, 142, 132, 122, 32), 4.9, 0.12, walnutRamp, true);
  paintWoodTube(quadPts(132, 122, 140, 117, 139, 109, 12), 4.2, 0.16, walnutRamp, true);
  // Tiny curled scroll tip at rear heel of rocker
  paintWoodTube(quadPts(18, 116, 21, 109, 26, 111, 10), 3.2, 0.14);

  // Brass wood screw/peg joints catching crisp golden glint on key intersections
  const pegs = [[56, 94], [106, 96], [48, 130], [109, 125], [46, 56], [105, 69]];
  for (let i = 0; i < pegs.length; i++) {
    const px = pegs[i][0], py = pegs[i][1];
    chairBuf[py * N + px] = hex("#f0c473");
    chairBuf[py * N + (px + 1)] = hex("#b07436");
  }

  // Selective warm-to-espresso outline around pre-baked chair
  const chairOut = new Uint32Array(N * N);
  const glossOut = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (chairOcc[i]) {
        chairOut[i] = chairBuf[i];
        glossOut[i] = chairGloss[i];
        continue;
      }
      if (chairOcc[i - 1] || chairOcc[i + 1] || chairOcc[i - N] || chairOcc[i + N]) {
        chairOut[i] = y > 112 ? outDark : outMid;
      }
    }
  }

  // Rotate smoothly around rock-contact pivot near bottom center (82, 122), scaled 0.90x so occ ~82%!
  const pivotX = 82, pivotY = 122;
  const sheenColor = hex("#ffdfb0");

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.092; // gentle cozy rocking +-5.3 deg
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const invScale = 1 / 0.90;
    const rollX = Math.round(Math.sin(ph) * 4.5);
    const sheenPos = 32 + (0.5 + 0.5 * Math.sin(ph + 0.6)) * 90;

    out.fill(0);
    for (let y = 10; y < N - 10; y++) {
      const dy = (y - (pivotY - 4)) * invScale;
      for (let x = 10; x < N - 10; x++) {
        const dx = (x - (pivotX + rollX)) * invScale;
        const sx = Math.round(pivotX + dx * ca + dy * sa);
        const sy = Math.round(pivotY - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const si = sy * N + sx;
        const col = chairOut[si];
        if (!col) continue;
        // Smooth roving warm glossy varnish highlight gliding across steam-bent wood grain!
        if (glossOut[si] && Math.abs((x + y * 0.35) - sheenPos) < 8 && bayer(x, y) < 0.55) {
          out[y * N + x] = sheenColor;
        } else {
          out[y * N + x] = col;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curved_bentwood_rocker_hi;
},
function(){
const glass_prism_rainbow_hi = (() => {
  // 虹を分ける三角ガラスプリズム　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const glassFront = R("#3d6896", "#588ab8", "#7aaed6", "#a4d0ed", "#cce8fa", "#eef8ff", "#ffffff");
  const glassSide = R("#223f69", "#345c8d", "#4c7cad", "#6ea0cb", "#98c4e5");
  const glassBase = R("#1a2f52", "#294670", "#3d6291", "#5781b0");
  const beamRamp = R("#9fd3f7", "#d4eeff", "#eff9ff", "#ffffff");
  const rainbow = R(
    "#ff3b52", // red
    "#ff8c2e", // orange
    "#ffe042", // yellow
    "#47d96c", // green
    "#33b5ff", // cyan
    "#4f6bff", // blue
    "#a84fff"  // violet
  );
  const rainbowBright = R(
    "#ff8594",
    "#ffbe7a",
    "#fff29e",
    "#9ef0b0",
    "#8fdeff",
    "#9cb0ff",
    "#d49eff"
  );
  const outDark = hex("#182c4a");
  const outLit = hex("#4c79a8");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  // Barycentric point-in-triangle test
  function ptInTri(px, py, ax, ay, bx, by, cx, cy) {
    const s1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const s2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const s3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const neg = (s1 < 0) || (s2 < 0) || (s3 < 0);
    const pos = (s1 > 0) || (s2 > 0) || (s3 > 0);
    return !(neg && pos);
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const abx = bx - ax, aby = by - ay;
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby || 1), 0, 1);
    return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
  }

  // Classic 3/4 triangular optical glass prism vertices (matching 16bit facing & crisp balance)
  const A = [74, 30];   // front top apex
  const B = [32, 118];  // front bottom-left corner
  const C = [96, 128];  // front bottom-right corner
  const A2 = [94, 36];  // back top apex
  const C2 = [118, 114];// back bottom-right corner

  // Pre-bake base optical prism glass structure
  const prismBuf = new Uint32Array(N * N);
  const prismOcc = new Uint8Array(N * N);
  const prismFace = new Uint8Array(N * N); // 1=front, 2=right bevel side

  for (let y = 24; y < 136; y++) {
    for (let x = 26; x < 126; x++) {
      const idx = y * N + x;
      const d = bayer(x, y);
      if (ptInTri(x, y, A[0], A[1], B[0], B[1], C[0], C[1])) {
        prismOcc[idx] = 1;
        prismFace[idx] = 1;
        const v = (y - A[1]) / (C[1] - A[1]);
        const u = (x - B[0]) / (C[0] - B[0]);
        // Subtle crisp optical diagonal reflection facets
        const facet1 = Math.sin((u * 3.1 - v * 2.2) * Math.PI) * 0.08;
        const diagGloss = Math.abs((x - A[0]) + (y - 68) * 0.42) < 9 ? 0.16 : 0;
        const diagGloss2 = Math.abs((x - A[0]) + (y - 90) * 0.42) < 4 ? 0.10 : 0;
        // Frosted inner cyan tint deeper near base
        let val = 0.68 - v * 0.42 - (u - 0.35) * 0.18 + facet1 + diagGloss + diagGloss2;
        // Crisp beveled white caustic highlight hugging front edges!
        const eAB = distSeg(x, y, A[0], A[1], B[0], B[1]);
        const eAC = distSeg(x, y, A[0], A[1], C[0], C[1]);
        const eBC = distSeg(x, y, B[0], B[1], C[0], C[1]);
        if (eAB < 3.4) val = Math.max(val, 0.88 - eAB * 0.10);
        if (eAC < 3.0) val = Math.max(val, 0.82 - eAC * 0.12);
        if (eBC < 3.2) val = Math.max(val, 0.25 + (3.2 - eBC) * 0.08);
        prismBuf[idx] = sample(eBC < 7 && v > 0.86 ? glassBase : glassFront, val, d);
        continue;
      }
      // Right optical slanted bevel face (quad A-A2-C2-C)
      if (ptInTri(x, y, A[0], A[1], A2[0], A2[1], C[0], C[1]) ||
          ptInTri(x, y, A2[0], A2[1], C2[0], C2[1], C[0], C[1])) {
        prismOcc[idx] = 1;
        prismFace[idx] = 2;
        const v = (y - A[1]) / (C[1] - A[1]);
        const u = (x - A[0]) / (C2[0] - A[0]);
        let val = 0.64 - v * 0.36 + Math.sin((u * 4 + v * 2)) * 0.08;
        const eTop = distSeg(x, y, A[0], A[1], A2[0], A2[1]);
        const eRight = distSeg(x, y, A2[0], A2[1], C2[0], C2[1]);
        const eBot = distSeg(x, y, C[0], C[1], C2[0], C2[1]);
        if (eTop < 2.8 || eRight < 2.5) val += 0.24;
        if (eBot < 3.5) val -= 0.18;
        prismBuf[idx] = sample(glassSide, val, d);
      }
    }
  }

  // Selective crisp glass outline around prism silhouette
  const prismOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (prismOcc[i]) { prismOut[i] = prismBuf[i]; continue; }
      if (prismOcc[i - 1] || prismOcc[i + 1] || prismOcc[i - N] || prismOcc[i + N]) {
        prismOut[i] = y > 106 ? outDark : outLit;
      }
    }
  }

  function putPx(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  function drawBeamLeft(ph) {
    // Crisp white beam entering from lower-left (16, 100) -> (56, 78)
    const x0 = 16, y0 = 100;
    const x1 = 56, y1 = 78;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const pulseShift = Math.sin(ph * 2) * 0.5;
    for (let s = 0; s <= len; s++) {
      const u = s / len;
      const cx = x0 + dx * u;
      const cy = y0 + dy * u;
      const hw = 4.5 + u * 0.8 + pulseShift * 0.4;
      for (let w = -Math.ceil(hw + 1); w <= Math.ceil(hw + 1); w++) {
        const px = Math.round(cx + nx * w);
        const py = Math.round(cy + ny * w);
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        if (Math.abs(w) > hw + 0.9) continue;
        const idx = py * N + px;
        if (Math.abs(w) > hw - 0.1) {
          if (!prismOcc[idx]) putPx(px, py, outLit);
        } else {
          const core = 1 - Math.abs(w) / hw;
          putPx(px, py, sample(beamRamp, core + 0.12 * Math.sin(u * 14 - ph * 3), bayer(px, py)));
        }
      }
    }
  }

  function drawInternalDispersion(ph) {
    // Luminous refracted diagonal fan spreading inside the glass prism!
    for (let y = 68; y < 108; y++) {
      for (let x = 52; x < 114; x++) {
        const idx = y * N + x;
        if (!prismOcc[idx]) continue;
        const t = (x - 52) / 56;
        const topY = 74 - t * 6;
        const botY = 82 + t * 24;
        if (y < topY || y > botY) continue;
        const b = (y - topY) / Math.max(1, botY - topY);
        const ci = clamp(Math.floor(b * 7), 0, 6);
        const shimmer = 0.5 + 0.5 * Math.sin(t * 9 - ph * 2 + b * 2);
        // White-hot near entry point, dispersing smoothly into rainbow near exit edge
        if (t < 0.25 && bayer(x, y) > t * 3.5) {
          out[idx] = beamRamp[3];
        } else if (bayer(x, y) < 0.72 + shimmer * 0.22) {
          out[idx] = shimmer > 0.65 ? rainbowBright[ci] : rainbow[ci];
        }
      }
    }
  }

  function drawRainbowFan(ph) {
    // Vivid 7-color spectrum fanning cleanly from right prism face (x=96..147) so occ ~81%!
    const xStart = 96;
    const xEnd = 147;
    for (let x = xStart; x <= xEnd; x++) {
      const t = (x - xStart) / (xEnd - xStart);
      const topY = 70 + t * 5;
      const botY = 98 + t * 28;
      const shimmerWave = Math.sin(t * 10 - ph * 3);
      for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
        if (y < 4 || y > N - 5) continue;
        const vEdge = Math.min((y - topY), (botY - y));
        if (t > 0.86 && bayer(x, y) > (1 - t) / 0.14 + 0.15) continue;
        if (vEdge < 0.2) continue;
        const b = (y - topY) / Math.max(1, botY - topY);
        const ci = clamp(Math.floor(b * 7), 0, 6);
        const bandPhase = (b * 7) - Math.floor(b * 7);
        const idx = y * N + x;
        if (prismFace[idx] === 1 && x < 101 && bayer(x, y) > 0.5) continue;
        const isGleam = Math.abs(bandPhase - 0.5) < 0.22 && shimmerWave > 0.35;
        const isLightStart = t < 0.16 && Math.abs(bandPhase - 0.5) < 0.3;
        out[idx] = (isGleam || isLightStart) ? rainbowBright[ci] : rainbow[ci];
      }
      // Subtle crisp dark edge framing upper & lower rainbow bounds outside glass
      const ty = Math.round(topY) - 1;
      const by = Math.round(botY) + 1;
      if (t < 0.88 && x > 106) {
        if (!prismOcc[ty * N + x]) putPx(x, ty, hex("#7c2440"));
        if (!prismOcc[by * N + x]) putPx(x, by, hex("#3c1f63"));
      }
    }
  }

  function drawSparkle(cx, cy, r, col) {
    const ri = Math.round(r);
    if (ri < 2) return;
    for (let k = -ri; k <= ri; k++) {
      putPx(cx + k, cy, col);
      putPx(cx, cy + k, col);
    }
    putPx(cx, cy, beamRamp[3]);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.set(prismOut);

    drawBeamLeft(ph);
    drawRainbowFan(ph);
    drawInternalDispersion(ph);

    // Re-crisp luminous beveled prism front edge lines over dispersion
    for (let i = 0; i <= 92; i++) {
      const u = i / 92;
      putPx(Math.round(A[0] + (B[0] - A[0]) * u), Math.round(A[1] + (B[1] - A[1]) * u), beamRamp[3]);
      putPx(Math.round(A[0] + (C[0] - A[0]) * u), Math.round(A[1] + (C[1] - A[1]) * u), beamRamp[2]);
    }

    // Crisp traveling twinkle stars along glass apex & refracted spectrum
    const g1 = Math.max(0, Math.sin(ph * 2));
    const g2 = Math.max(0, Math.sin(ph * 2 + 2.1));
    const g3 = Math.max(0, Math.sin(ph * 2 + 4.2));
    if (g1 > 0.35) drawSparkle(74, 30, 3 + g1 * 6, beamRamp[2]);
    if (g2 > 0.35) drawSparkle(138, 86, 2 + g2 * 5, rainbowBright[2]);
    if (g3 > 0.35) drawSparkle(146, 118, 2 + g3 * 4, rainbowBright[4]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_prism_rainbow_hi;
},
function(){
const analog_vu_meter_box_hi = (() => {
  // 針が踊るアナログ音量メーター　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const steelRamp = R("#141521", "#202233", "#2e3147", "#41455e", "#5a5f7a", "#787e99", "#a0a6bd");
  const paperRamp = R("#8f5522", "#b8742c", "#d9983c", "#f0ba59", "#fbd681", "#ffe9aa", "#fff5cc");
  const needleRamp = R("#7a1120", "#b81d2c", "#e83434", "#ff6654");
  const brassRamp = R("#4d3214", "#82581d", "#bd8629", "#ebb445", "#ffdf78");
  const ledGreen = R("#104d2c", "#1ea352", "#4df07a", "#c4ffd0");
  const ledRed = R("#5e1420", "#b32432", "#f54949", "#ffbeb8");
  const outDark = hex("#0b0c16");
  const outLit = hex("#393d57");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  // Chassis box: x=16..148 (132px wide!), y=34..128 (94px tall + feet to 136!)
  const bx0 = 16, bx1 = 148, by0 = 34, by1 = 126;
  const px0 = 28, px1 = 136, py0 = 46, py1 = 104; // recessed dial glass opening
  const pivX = 82, pivY = 112; // needle pivot below dial arc

  function roundRectSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hx = (x1 - x0) * 0.5 - r, hy = (y1 - y0) * 0.5 - r;
    const dx = Math.max(Math.abs(x - cx) - hx, 0);
    const dy = Math.max(Math.abs(y - cy) - hy, 0);
    return Math.hypot(dx, dy) + Math.min(Math.max(Math.abs(x - cx) - hx, Math.abs(y - cy) - hy), 0) - r;
  }

  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const dialMask = new Uint8Array(N * N);

  for (let y = 26; y < 142; y++) {
    for (let x = 12; x < 152; x++) {
      const idx = y * N + x;
      const d = bayer(x, y);

      // Sturdy dark rubber feet underneath chassis
      if ((Math.abs(x - 38) <= 13 || Math.abs(x - 126) <= 13) && y >= 124 && y <= 134) {
        const edge = Math.min(Math.abs(x - (x < 82 ? 38 : 126)));
        if (y < 132 || edge < 11) {
          occ[idx] = 1;
          baseBuf[idx] = sample(steelRamp, 0.14 - (y - 124) * 0.015 + (edge < 5 ? 0.08 : 0), d);
          continue;
        }
      }

      const sd = roundRectSDF(x, y, bx0, by0, bx1, by1, 12);
      if (sd > 0) continue;
      occ[idx] = 1;

      const psd = roundRectSDF(x, y, px0, py0, px1, py1, 7);
      if (psd <= 0) {
        // Warm tungsten-lit backlit cream/amber VU paper face!
        dialMask[idx] = 1;
        const dx = x - 82;
        const dy = y - 70;
        const bulb = 1 - clamp(Math.hypot(dx / 60, dy / 46), 0, 1);
        const paperGrain = (hash2(x, y) - 0.5) * 0.04;
        // Soft inner bezel vignette shadows around top & left lip
        const lipShadow = clamp(-psd / 6.5, 0, 1);
        let val = 0.28 + 0.62 * bulb * 0.92 + paperGrain - (1 - lipShadow) * 0.34;
        // Subtle twin warm halogen lamp hotspots near upper left & right corners
        const lampL = Math.max(0, 1 - Math.hypot((x - 52) / 26, (y - 52) / 20));
        const lampR = Math.max(0, 1 - Math.hypot((x - 112) / 26, (y - 52) / 20));
        val += (lampL * lampL + lampR * lampR) * 0.24;
        baseBuf[idx] = sample(paperRamp, val, d);
        continue;
      }

      // Brushed charcoal/gunmetal steel cabinet bezel!
      const brushed = (hash2(Math.floor(x / 6), y) - 0.5) * 0.06;
      const topRim = y < by0 + 5 ? 0.28 : 0;
      const botRim = y > by1 - 6 ? -0.20 : 0;
      const bevelIn = psd < 4.5 ? (y > (py0 + py1) * 0.5 ? 0.22 : -0.18) : 0;
      let val = 0.30 + brushed + topRim + botRim + bevelIn - (x - bx0) / (bx1 - bx0) * 0.14;
      // Subtle recessed front groove near outer corner
      if (sd > -3.5 && y < by0 + 18) val += 0.12;
      baseBuf[idx] = sample(steelRamp, val, d);

      // Brushed tiny brass chassis corner screws
      const screws = [[23, 41], [141, 41], [23, 119], [141, 119]];
      for (let s = 0; s < screws.length; s++) {
        const scd = Math.hypot(x - screws[s][0], y - screws[s][1]);
        if (scd <= 3.0) {
          baseBuf[idx] = scd < 1.0 ? steelRamp[0] : sample(steelRamp, 0.72 - (x - screws[s][0]) * 0.08, d);
        }
      }
    }
  }

  // Paint crisp curved VU meter arc scale, ticks & "VU" markings onto pre-baked dial!
  const ink = hex("#2a1b16");
  const redZone = hex("#c7262d");
  const arcR = 52;
  for (let aDeg = -46; aDeg <= 46; aDeg += 0.5) {
    const a = (aDeg - 90) * Math.PI / 180;
    const isRed = aDeg >= 16;
    const col = isRed ? redZone : ink;
    const thick = isRed ? 2.5 : 1.3;
    for (let dr = -thick; dr <= thick; dr += 0.5) {
      const rx = Math.round(pivX + Math.cos(a) * (arcR + dr));
      const ry = Math.round(pivY + Math.sin(a) * (arcR + dr));
      if (dialMask[ry * N + rx]) baseBuf[ry * N + rx] = col;
    }
  }
  // Tick marks along scale
  const ticks = [-44, -32, -20, -8, 4, 16, 26, 36, 44];
  for (let i = 0; i < ticks.length; i++) {
    const aDeg = ticks[i];
    const a = (aDeg - 90) * Math.PI / 180;
    const isRed = aDeg >= 16;
    const col = isRed ? redZone : ink;
    const len = (i % 2 === 0) ? 7 : 4.5;
    for (let r = arcR + 1; r <= arcR + len; r += 0.5) {
      const rx = Math.round(pivX + Math.cos(a) * r);
      const ry = Math.round(pivY + Math.sin(a) * r);
      if (dialMask[ry * N + rx]) baseBuf[ry * N + rx] = col;
    }
  }
  // Crisp hand-drawn tiny "VU" glyph right in the warm center of the scale
  const vuGlyph = [
    "X...X.X...X",
    "X...X.X...X",
    "X...X.X...X",
    ".X.X..X...X",
    ".X.X..X...X",
    "..X...XXXXX"
  ];
  for (let gy = 0; gy < vuGlyph.length; gy++) {
    for (let gx = 0; gx < vuGlyph[gy].length; gx++) {
      if (vuGlyph[gy][gx] === "X") {
        const px = 77 + gx, py = 84 + gy;
        baseBuf[py * N + px] = ink;
      }
    }
  }

  // Selective outline around metal housing
  const baseOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baseOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseOut[i] = y < by0 + 14 ? outLit : outDark;
      }
    }
  }

  function putPx(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  function drawPivotAndBezelCap() {
    // Classic rounded dark pivot dome overlapping lower dial lip
    for (let dy = -12; dy <= 10; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const e = (dx / 16) ** 2 + (dy / 11) ** 2;
        if (e > 1.0) continue;
        const px = pivX + dx, py = pivY + dy;
        if (py > 120) continue;
        const d = bayer(px, py);
        if (e < 0.25) {
          out[py * N + px] = sample(brassRamp, 0.78 - dx * 0.05 - dy * 0.05, d);
        } else {
          out[py * N + px] = sample(steelRamp, 0.44 - Math.sqrt(e) * 0.22 - (dy / 11) * 0.16, d);
        }
      }
    }
  }

  function drawLed(cx, cy, ramp, intensity) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist > 4.2) continue;
        const px = cx + dx, py = cy + dy;
        if (dist > 3.2) {
          putPx(px, py, steelRamp[0]);
        } else {
          const val = clamp(intensity * (1 - dist / 4.2) + 0.15, 0, 1);
          putPx(px, py, sample(ramp, val, bayer(px, py)));
        }
      }
    }
    if (intensity > 0.65) putPx(cx - 1, cy - 1, ramp[3]);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.set(baseOut);

    // Lively rhythmic analog audio level sweep (-42deg to +41deg peak!)
    const level = 0.50 + 0.34 * Math.sin(ph * 2) + 0.16 * Math.sin(ph * 5 - 0.8);
    const angleDeg = -43 + clamp(level, 0.03, 0.99) * 86;
    const ang = (angleDeg - 90) * Math.PI / 180;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    // Soft cast shadow beneath crimson needle onto warm backlit paper face
    for (let r = 10; r <= 56; r += 0.7) {
      const sx = Math.round(pivX + ca * r + 2);
      const sy = Math.round(pivY + sa * r + 2);
      if (dialMask[sy * N + sx] && bayer(sx, sy) < 0.52) {
        out[sy * N + sx] = paperRamp[1];
      }
    }

    // Crisp tapered red pointer needle
    for (let r = 8; r <= 57; r += 0.5) {
      const hw = r > 44 ? 0.8 : 1.3;
      const nx = -sa, ny = ca;
      for (let w = -hw; w <= hw; w += 0.5) {
        const px = Math.round(pivX + ca * r + nx * w);
        const py = Math.round(pivY + sa * r + ny * w);
        if (!dialMask[py * N + px]) continue;
        out[py * N + px] = w < -0.3 ? needleRamp[3] : w > 0.4 ? needleRamp[0] : needleRamp[2];
      }
    }

    // Crisp diagonal specular glass sheen across recessed dial face
    for (let y = py0 + 2; y < py1 - 4; y++) {
      for (let x = px0 + 2; x < px1 - 4; x++) {
        if (!dialMask[y * N + x]) continue;
        const diag = (x - px0) + (y - py0) * 1.15;
        if ((diag > 16 && diag < 23) || (diag > 29 && diag < 32)) {
          if (bayer(x, y) < 0.34) out[y * N + x] = paperRamp[6];
        }
      }
    }

    drawPivotAndBezelCap();

    // Small status indicator LEDs on bottom panel (green power + red peak!)
    const isPeak = angleDeg > 17;
    drawLed(42, 114, ledGreen, 0.72 + 0.20 * Math.sin(ph));
    drawLed(122, 114, ledRed, isPeak ? 0.96 : 0.24);

    // Subtle tiny engraved trim knob right-center under glass bezel
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) {
          putPx(82 + dx, 118 + dy, dx + dy < 0 ? steelRamp[4] : steelRamp[1]);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return analog_vu_meter_box_hi;
},
function(){
const vintage_street_clock_hi = (() => {
  // 街角の白い双面柱時計　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const ironRamp = R("#111321", "#1d2136", "#2c324e", "#40486b", "#5c668f", "#8490b8", "#b5bfe0");
  const brassRamp = R("#543412", "#825419", "#b37c20", "#dba632", "#f5cd58", "#ffea99", "#fff9d6");
  const dialRamp = R("#9fb0c9", "#c2cfe0", "#dde6f0", "#eef3f9", "#f8faff", "#ffffff");
  const handInk = hex("#181a2b");
  const outDark = hex("#0a0c17");
  const outLit = hex("#3a4263");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  const cx = 82;
  const dialY = 58, dialR = 25;
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  // Bake ornate fluted Victorian cast-iron pedestal post + stepped plinth + twin S-brackets + round clock drum!
  function paintScrollArm(dir) {
    // Graceful curled decorative Victorian cast-iron S-scroll cradling clock face
    for (let s = 0; s <= 40; s++) {
      const t = s / 40;
      const sx = cx + dir * (10 + Math.sin(t * Math.PI * 1.15) * 23);
      const sy = 96 - t * 34 + Math.sin(t * Math.PI * 2) * 3;
      const rad = 3.2 - t * 0.7;
      for (let oy = -4; oy <= 4; oy++) {
        for (let ox = -4; ox <= 4; ox++) {
          if (ox * ox + oy * oy > rad * rad) continue;
          const px = Math.round(sx + ox), py = Math.round(sy + oy);
          const idx = py * N + px;
          occ[idx] = 1;
          baseBuf[idx] = sample(ironRamp, 0.36 - (ox * dir) * 0.08 - oy * 0.12 + (t > 0.7 ? 0.14 : 0), bayer(px, py));
        }
      }
    }
    // Lower tight rosette scroll curl flanking shaft
    const rcx = cx + dir * 20, rcy = 96;
    for (let oy = -6; oy <= 6; oy++) {
      for (let ox = -6; ox <= 6; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > 5.5 || d < 2.2) continue;
        const px = rcx + ox, py = rcy + oy;
        const idx = py * N + px;
        occ[idx] = 1;
        baseBuf[idx] = sample(ironRamp, 0.32 - oy * 0.06 + (d < 3.4 ? 0.16 : 0), bayer(px, py));
      }
    }
  }

  paintScrollArm(-1);
  paintScrollArm(1);

  // Fluted cast-iron column & stepped flared Victorian pedestal plinth (y=86..148)
  for (let y = 84; y <= 148; y++) {
    let hw;
    if (y < 94) hw = 10 + (y - 84) * 0.35;       // neck collar
    else if (y < 100) hw = 14 - Math.abs(y - 97) * 0.8; // decorative ring molding
    else if (y < 126) hw = 9.5 + ((y - 100) / 26) * 3.5; // fluted tapering shaft
    else if (y < 132) hw = 16.5 - Math.abs(y - 129) * 0.8; // pedestal cap molding
    else if (y < 142) hw = 15.5 + ((y - 132) / 10) * 6.5; // flared octagonal base
    else hw = 25.0 - (y > 146 ? 1.5 : 0);        // wide grounded plinth foot!

    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const x = cx + dx;
      const idx = y * N + x;
      occ[idx] = 1;
      const u = dx / Math.max(1, hw);
      const cyl = Math.cos((u + 0.32) * 1.48);
      // Crisp vertical cast-iron fluting grooves along shaft!
      const flute = (y >= 101 && y < 125) ? Math.sin(dx * 1.45) * 0.16 : 0;
      const ring = (Math.abs(y - 97) < 2 || Math.abs(y - 129) < 2 || Math.abs(y - 143) < 1.5) ? 0.22 : 0;
      let val = 0.18 + 0.62 * clamp(cyl, 0, 1) + flute + ring;
      if (y === 142 || y === 127) val += 0.16;
      if (y > 145) val -= 0.18;
      baseBuf[idx] = sample(ironRamp, val, bayer(x, y));
    }
  }

  // Ornate pointed finial spire atop the round street clock (y=16..31)
  for (let y = 16; y <= 31; y++) {
    let hw;
    if (y < 22) hw = (y - 16) * 0.48;
    else if (y < 27) hw = 4.2 - Math.abs(y - 24.5) * 0.6;
    else hw = 3.5 + (y - 27) * 1.6;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const x = cx + dx;
      const idx = y * N + x;
      occ[idx] = 1;
      const u = dx / Math.max(1, hw);
      const val = 0.38 + 0.56 * clamp(Math.cos((u + 0.3) * 1.45), 0, 1);
      baseBuf[idx] = sample(brassRamp, val, bayer(x, y));
    }
  }

  // Round double-sided clock drum rim (subtle thick dark rim offset left/right giving 3/4 depth!)
  for (let y = dialY - dialR - 6; y <= dialY + dialR + 6; y++) {
    for (let x = cx - dialR - 10; x <= cx + dialR + 8; x++) {
      const dxB = x - (cx + 4), dyB = y - (dialY + 1);
      if (Math.hypot(dxB, dyB) <= dialR + 5.5) {
        const idx = y * N + x;
        occ[idx] = 1;
        const u = dxB / (dialR + 5.5);
        baseBuf[idx] = sample(ironRamp, 0.16 + 0.32 * clamp(Math.cos((u + 0.1) * 1.5), 0, 1), bayer(x, y));
      }
    }
  }

  // Main front circular enameled housing bezel + brushed brass inner trim ring + bright white dial!
  for (let y = dialY - dialR - 6; y <= dialY + dialR + 6; y++) {
    for (let x = cx - dialR - 6; x <= cx + dialR + 6; x++) {
      const dx = x - cx, dy = y - dialY;
      const dist = Math.hypot(dx, dy);
      if (dist > dialR + 5.5) continue;
      const idx = y * N + x;
      occ[idx] = 1;
      const d = bayer(x, y);
      const ang = Math.atan2(dy, dx);
      if (dist > dialR + 2.2) {
        // Outer cast-iron bezel lip
        const val = 0.24 + 0.54 * clamp((-dx - dy) / 36 + 0.4, 0, 1);
        baseBuf[idx] = sample(ironRamp, val, d);
      } else if (dist > dialR - 1.2) {
        // Gleaming brushed brass inner collar ring!
        const sheen = 0.48 + 0.48 * Math.cos(ang + 2.2);
        baseBuf[idx] = sample(brassRamp, sheen, d);
      } else {
        // Crisp porcelain enameled white dial with soft inner upper rim shadow
        const rimAO = dist > dialR - 4.2 && dy < 4 ? (dist - (dialR - 4.2)) * 0.10 : 0;
        const val = 0.88 - (dx / dialR) * 0.08 - (dy / dialR) * 0.10 - rimAO;
        baseBuf[idx] = sample(dialRamp, val, d);
      }
    }
  }

  // Crisp 12-hour tick marks around porcelain dial
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI * 0.5;
    const isMajor = h % 3 === 0;
    const rIn = isMajor ? dialR - 8.5 : dialR - 6.0;
    const rOut = dialR - 2.6;
    for (let r = rIn; r <= rOut; r += 0.5) {
      const tx = Math.round(cx + Math.cos(a) * r);
      const ty = Math.round(dialY + Math.sin(a) * r);
      baseBuf[ty * N + tx] = handInk;
      if (isMajor) {
        baseBuf[ty * N + (tx + (Math.abs(Math.cos(a)) < 0.5 ? 1 : 0))] = handInk;
        baseBuf[(ty + (Math.abs(Math.sin(a)) < 0.5 ? 1 : 0)) * N + tx] = handInk;
      }
    }
  }

  // Subtle decorative brass emblem diamond inside upper neck collar
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 3) {
        baseBuf[(97 + dy) * N + (cx + dx)] = (dx + dy < 0) ? brassRamp[5] : brassRamp[2];
      }
    }
  }

  // Selective cast-iron outline buffer
  const baseOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baseOut[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseOut[i] = (y > 90 || x > cx + 22) ? outDark : outLit;
      }
    }
  }

  function putPx(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  function drawHand(ang, len, thick, col) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let r = -3; r <= len; r += 0.5) {
      const w = r > len - 4 ? thick * 0.5 : thick;
      for (let t = -w; t <= w; t += 0.5) {
        putPx(Math.round(cx + ca * r + nx * t), Math.round(dialY + sa * r + ny * t), col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.set(baseOut);

    // Subtle crisp glass sheen drifting slightly across enameled dial
    const sheenOff = Math.sin(ph) * 4;
    for (let dy = -dialR + 4; dy < dialR - 4; dy++) {
      for (let dx = -dialR + 4; dx < dialR - 4; dx++) {
        if (dx * dx + dy * dy > (dialR - 3) ** 2) continue;
        const diag = dx + dy + sheenOff;
        if ((diag > -14 && diag < -8) || (diag > -4 && diag < -2)) {
          if (bayer(cx + dx, dialY + dy) < 0.35) out[(dialY + dy) * N + (cx + dx)] = dialRamp[5];
        }
      }
    }

    // Lively advancing minute & hour clock hands! (Full crisp sweep per loop)
    const minAng = -Math.PI * 0.5 + ph;
    const hrAng = -Math.PI * 0.16 + ph / 12;
    // Slight shadow beneath hands
    drawHand(hrAng + 0.04, 12, 1.3, dialRamp[1]);
    drawHand(minAng + 0.02, 17, 0.9, dialRamp[1]);
    // Main black ornate clock hands + gleaming brass center cap
    drawHand(hrAng, 12, 1.4, handInk);
    drawHand(minAng, 17.5, 0.9, handInk);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          putPx(cx + dx, dialY + dy, dx + dy < 0 ? brassRamp[5] : brassRamp[2]);
        }
      }
    }

    // Crisp gleaming sparkle twinkling right at the pointed brass finial spire tip!
    const sp = 0.5 + 0.5 * Math.sin(ph * 2);
    if (sp > 0.35) {
      const r = Math.round(sp * 7);
      for (let k = -r; k <= r; k++) {
        putPx(cx + k, 17, Math.abs(k) <= 2 ? brassRamp[6] : brassRamp[4]);
        putPx(cx, 17 + k, Math.abs(k) <= 2 ? brassRamp[6] : brassRamp[4]);
      }
    }
    // Secondary glint off brass bezel upper-left
    const sp2 = Math.max(0, Math.sin(ph * 2 + 2.2));
    if (sp2 > 0.5) {
      const sx = cx - 18, sy = dialY - 17;
      for (let k = -3; k <= 3; k++) {
        putPx(sx + k, sy, brassRamp[6]);
        putPx(sx, sy + k, brassRamp[6]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_street_clock_hi;
},
function(){
const autumn_ginkgo_avenue_hi = (() => {
  // 黄金の銀杏並木と石の小道　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const R = (...arr) => arr.map(hex);
  const ginkgoRamp = R("#7a3712", "#a85414", "#d17a18", "#eb9e1e", "#f9c22d", "#ffdc4d", "#ffed87", "#fff7c7");
  const carpetRamp = R("#612e14", "#8c4a18", "#bd741e", "#e09f28", "#f5c53e", "#ffdf6e");
  const barkRamp = R("#241418", "#3d2222", "#59332a", "#784935", "#9c6644");
  const stoneRamp = R("#3c445c", "#59637d", "#7a859e", "#9ea9bf", "#c2ccde", "#dce4f2");
  const skyRamp = R("#ffe2a1", "#ffefb8", "#fff7d9", "#fffdf0");
  const outDark = hex("#261314");
  const outLit = hex("#7a4414");

  function sample(ramp, v, d) {
    const t = clamp(v, 0, 1) * (ramp.length - 1);
    return ramp[clamp(Math.floor(t + (d - 0.5) * 0.5), 0, ramp.length - 1)];
  }

  // Lush rounded badge/vignette mask matching crisp 16bit ginkgo diorama silhouette!
  const mask = new Uint8Array(N * N);
  const bgBuf = new Uint32Array(N * N);

  function inScene(x, y) {
    // Organic scalloped ginkgo tree-canopy puffs merging cleanly into oval golden ground base
    const lobes = [
      [82, 46, 26, 22],
      [56, 52, 23, 21],
      [108, 52, 23, 21],
      [39, 64, 19, 19],
      [125, 64, 19, 19],
      [32, 79, 18, 17],
      [132, 79, 18, 17],
      [82, 62, 34, 24]
    ];
    for (let i = 0; i < lobes.length; i++) {
      const l = lobes[i];
      if (((x - l[0]) / l[2]) ** 2 + ((y - l[1]) / l[3]) ** 2 <= 1.0) return true;
    }
    // Trunk mid-walls connecting canopy to wide rounded golden leaf ground base
    if (x >= 26 && x <= 138 && y >= 76 && y <= 114) return true;
    // Wide oval golden carpet mound at bottom
    if (((x - 82) / 58) ** 2 + ((y - 114) / 28) ** 2 <= 1.0) return true;
    return false;
  }

  // Bake static golden sky corridor, mossy cobblestone path, deep trunks, golden leaf carpet & canopies!
  for (let y = 20; y < 146; y++) {
    for (let x = 16; x < 148; x++) {
      if (!inScene(x, y)) continue;
      const idx = y * N + x;
      mask[idx] = 1;
      const d = bayer(x, y);

      // Warm glowing sunlit autumn horizon corridor in the distance
      const distGlow = 1 - clamp(Math.hypot((x - 82) / 48, (y - 82) / 38), 0, 1);
      bgBuf[idx] = sample(skyRamp, distGlow, d);

      // Rolling golden autumn ginkgo leaf carpet mound (y >= 92)
      const groundEdge = 92 + Math.sin((x - 82) * 0.05) * 3;
      if (y >= groundEdge) {
        const dx = x - 82;
        const depth = clamp((y - groundEdge) / 50, 0, 1);
        // Perspective cobblestone avenue receding down dead center!
        const halfRoadW = 6 + depth * 22;
        if (Math.abs(dx) <= halfRoadW) {
          // Layered staggered cobblestone blocks!
          const row = Math.floor(Math.pow(depth, 0.72) * 9.5);
          const rowY = ((Math.pow(depth, 0.72) * 9.5) - row);
          const cols = Math.max(2, 2 + Math.floor(row * 0.35));
          const brickU = (dx + halfRoadW) / (halfRoadW * 2) * cols + ((row & 1) * 0.5);
          const colFrac = brickU - Math.floor(brickU);
          const mortar = (rowY < 0.14 || colFrac < 0.09 || colFrac > 0.91);
          if (mortar) {
            // Golden fallen leaves peeking into cracks between cobblestones!
            bgBuf[idx] = sample(carpetRamp, 0.45 + (1 - depth) * 0.32, d);
          } else {
            const tileSeed = hash2(Math.floor(brickU), row);
            const pebbleShade = 0.28 + tileSeed * 0.36 + (1 - rowY) * 0.22 - Math.abs(colFrac - 0.5) * 0.16;
            bgBuf[idx] = sample(stoneRamp, pebbleShade + (1 - depth) * 0.12, d);
            // Scattered stray golden fan leaves sitting right on the path edges
            if (Math.abs(dx) > halfRoadW * 0.70 && hash2(x, y) > 0.80) {
              bgBuf[idx] = sample(carpetRamp, 0.78 + tileSeed * 0.22, d);
            }
          }
        } else {
          // Lush carpet of overlapping golden fallen ginkgo fan leaves!
          const n1 = snoise(x * 0.22, y * 0.34);
          const n2 = hash2(Math.floor(x / 2), Math.floor(y / 2));
          let val = 0.42 + n1 * 0.36 + (n2 > 0.7 ? 0.18 : 0) - depth * 0.24;
          // Soft cast tree shadows under outer trunks
          if (Math.abs(dx) > 22 && y < 118) val -= 0.24;
          // Curbed mossy stone border lining the path
          if (Math.abs(dx) - halfRoadW < 4) {
            bgBuf[idx] = sample(stoneRamp, 0.26 + (1 - depth) * 0.22, d);
          } else {
            bgBuf[idx] = sample(carpetRamp, val, d);
          }
        }
      }
    }
  }

  // Paint deep dark-brown textured ginkgo tree trunks on left & right (foreground + receding pair!)
  const trunks = [
    { x: 35, top: 68, bot: 122, w: 6.5, front: true },
    { x: 54, top: 76, bot: 108, w: 4.5, front: false },
    { x: 129, top: 68, bot: 122, w: 6.5, front: true },
    { x: 110, top: 76, bot: 108, w: 4.5, front: false }
  ];
  for (let i = 0; i < trunks.length; i++) {
    const tr = trunks[i];
    for (let y = tr.top; y <= tr.bot; y++) {
      const k = (y - tr.top) / (tr.bot - tr.top);
      const hw = tr.w * (0.78 + k * 0.42 + (k > 0.85 ? (k - 0.85) * 3.0 : 0));
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const px = Math.round(tr.x + dx);
        const idx = y * N + px;
        if (!mask[idx]) continue;
        const u = dx / Math.max(1, hw);
        const bark = (Math.sin(dx * 1.4 + snoise(px * 0.3, y * 0.14) * 3.2) * 0.5) * 0.18;
        const light = 0.22 + 0.60 * clamp(Math.cos((u + (tr.x < 82 ? -0.3 : 0.35)) * 1.5), 0, 1) + bark;
        bgBuf[idx] = sample(barkRamp, light * (tr.front ? 1.0 : 0.78), bayer(px, y));
      }
    }
  }

  // Paint radiant layered golden fan-shaped ginkgo foliage clusters arching overhead!
  const puffs = [
    // Deep recessed amber back canopy layer
    { cx: 82, cy: 52, rx: 32, ry: 22, shade: -0.22 },
    { cx: 52, cy: 58, rx: 28, ry: 21, shade: -0.18 },
    { cx: 112, cy: 58, rx: 28, ry: 21, shade: -0.18 },
    // Mid luminous marigold foliage lobes
    { cx: 36, cy: 70, rx: 20, ry: 17, shade: 0.04 },
    { cx: 128, cy: 70, rx: 20, ry: 17, shade: 0.04 },
    { cx: 60, cy: 48, rx: 22, ry: 18, shade: 0.12 },
    { cx: 104, cy: 48, rx: 22, ry: 18, shade: 0.12 },
    // Sunlit crown highlights framing sky arch cleanly
    { cx: 82, cy: 40, rx: 26, ry: 14, shade: 0.28 },
    { cx: 46, cy: 54, rx: 16, ry: 13, shade: 0.26 },
    { cx: 118, cy: 54, rx: 16, ry: 13, shade: 0.26 }
  ];
  for (let p = 0; p < puffs.length; p++) {
    const pf = puffs[p];
    for (let y = Math.floor(pf.cy - pf.ry - 2); y <= Math.ceil(pf.cy + pf.ry + 2); y++) {
      for (let x = Math.floor(pf.cx - pf.rx - 2); x <= Math.ceil(pf.cx + pf.rx + 2); x++) {
        const dx = (x - pf.cx) / pf.rx;
        const dy = (y - pf.cy) / pf.ry;
        const d2 = dx * dx + dy * dy;
        // Organic scalloped ginkgo-leaf edge break
        const edgeNoise = (snoise(x * 0.26 + p * 3.1, y * 0.26) - 0.5) * 0.34;
        if (d2 + edgeNoise > 1.0) continue;
        const idx = y * N + x;
        if (!mask[idx]) continue;
        // Carved clear golden arch opening in center above cobblestone path!
        if (((x - 82) / 16) ** 2 + ((y - 84) / 22) ** 2 < 1.0) continue;
        const leafTex = snoise(x * 0.42, y * 0.42) * 0.24 + (hash2(x, y) - 0.5) * 0.10;
        const domeLight = 0.56 - dy * 0.32 - dx * 0.08 + pf.shade + leafTex;
        bgBuf[idx] = sample(ginkgoRamp, domeLight, bayer(x, y));
      }
    }
  }

  // Selective crisp outline around diorama vignette
  const baseOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) { baseOut[i] = bgBuf[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        baseOut[i] = y < 66 ? outLit : outDark;
      }
    }
  }

  // Falling golden fan-shaped ginkgo leaves drifting gently down!
  const leaves = [
    { x0: 66, y0: 54, amp: 9, phase: 0.0 },
    { x0: 96, y0: 60, amp: 8, phase: 0.22 },
    { x0: 78, y0: 72, amp: 10, phase: 0.45 },
    { x0: 46, y0: 84, amp: 6, phase: 0.65 },
    { x0: 112, y0: 82, amp: 7, phase: 0.80 },
    { x0: 84, y0: 90, amp: 8, phase: 0.33 }
  ];

  function putPx(x, y, c) {
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.set(baseOut);

    // Subtle sunlit shimmer rippling gently across golden canopy crown!
    for (let y = 32; y < 74; y++) {
      for (let x = 28; x < 136; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        if (bgBuf[i] === ginkgoRamp[5] && Math.sin(x * 0.14 + y * 0.08 - ph * 2) > 0.78) {
          out[i] = ginkgoRamp[7];
        }
      }
    }

    // Gently fluttering golden fan leaves descending cleanly inside the avenue!
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      const u = ((t / 48) + lf.phase) % 1;
      const lx = Math.round(lf.x0 + Math.sin(u * Math.PI * 4 + i) * lf.amp);
      const ly = Math.round(lf.y0 + u * 52);
      if (!mask[ly * N + lx]) continue;
      // Distinct cute 3x2 golden ginkgo fan silhouette with dark tiny rim
      const bright = (i & 1) ? ginkgoRamp[6] : ginkgoRamp[5];
      putPx(lx, ly, bright);
      putPx(lx - 1, ly, ginkgoRamp[4]);
      putPx(lx + 1, ly, bright);
      putPx(lx, ly - 1, ginkgoRamp[7]);
      putPx(lx, ly + 1, ginkgoRamp[2]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return autumn_ginkgo_avenue_hi;
}
]);
