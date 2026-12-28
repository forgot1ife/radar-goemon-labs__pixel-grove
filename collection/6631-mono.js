window.pixelBatch("6631-mono",[
function(){
const blushing_dimple_cheek_mono = (() => {
  // 照れて赤らむえくぼほっぺ　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const buf = new Uint32Array(S * S);

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    buf[iy * S + ix] = col;
  }
  function disc(cx, cy, r, col) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (w <= 1.2) put(x, y, col);
      else disc(x, y, r, col);
    }
  }
  function curve(pts, col, w) {
    for (let i = 1; i < pts.length; i++) {
      stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, w);
    }
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    const ic = Math.round(cx), jc = Math.round(cy);
    for (let d = -ri - 1; d <= ri + 1; d++) {
      const spread = Math.max(1, Math.round((1 - Math.abs(d) / (ri + 2)) * 2.2));
      for (let s = -spread; s <= spread; s++) {
        put(ic + d, jc + s, K);
        put(ic + s, jc + d, K);
      }
    }
    for (let d = -ri; d <= ri; d++) {
      put(ic + d, jc, W);
      put(ic, jc + d, W);
    }
    const core = Math.max(1, Math.floor(ri * 0.3));
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= core + 1) put(ic + dx, jc + dy, W);
      }
    }
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  function drawCheek(t) {
    const ph = (t / 48) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) * 3.2;
    const squash = Math.sin(ph * 2 - 0.5) * 2.4;
    const cx = 78;
    const cy = 80 - bounce;
    const rx = 53 + squash * 0.75;
    const ry = 50 - squash * 0.6;

    const x0 = Math.floor(cx - rx - 4);
    const x1 = Math.ceil(cx + rx + 4);
    const y0 = Math.floor(cy - ry - 4);
    const y1 = Math.ceil(cy + ry + 4);

    // Main plump cheek sphere with hand-engraved rim and soft shadow crescents
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        // Slight cheek puff asymmetry on bottom-left and right dimple side
        const puff = Math.exp(-Math.pow(nx + 0.42, 2) * 3.2 - Math.pow(ny - 0.25, 2) * 2.8) * 0.045;
        const d = Math.hypot(nx, ny) - puff;
        if (d > 1.0) continue;

        const rimW = (ny > 0.28 || nx > 0.35) ? 0.062 : 0.05;
        if (d > 1.0 - rimW) {
          put(x, y, K);
          continue;
        }

        // Sphere light from top-left
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));
        const light = clamp(-0.48 * nx - 0.55 * ny + 0.68 * nz, 0, 1);

        // Clean soft shadow band sweeping bottom-right
        let ink = 0;
        if (light < 0.52) {
          ink = Math.pow((0.52 - light) / 0.52, 1.45) * 0.58;
        }
        // Subtle lower cheek under-rim curve
        if (ny > 0.62 && d > 0.76) {
          ink = Math.max(ink, (ny - 0.56) * 0.72);
        }
        // Crisp woodcut contour hatching inside deepest lower-right shadow
        if (light < 0.28 && nx > 0.12 && ny > 0.20) {
          const arc = Math.abs(Math.sin((d * 18) + Math.atan2(ny, nx) * 0.2));
          if (arc < 0.22) ink = Math.max(ink, 0.72);
        }
        // Fine warm blush glow halo on lower-left-center cheek
        const bx = (x - (cx - 12)) / 24;
        const by = (y - (cy + 8)) / 14;
        const blushR = bx * bx + by * by;
        if (blushR < 1.15) {
          const blushSoft = (1 - blushR / 1.15);
          ink = Math.max(ink, blushSoft * 0.26);
        }

        // Soft glossy skin highlight patch upper-left (stays pure white)
        const hx = (x - (cx - 24)) / 16;
        const hy = (y - (cy - 22)) / 11;
        if (hx * hx + hy * hy < 1.0) ink = 0;

        // Delicate stippled grain inside cheek shadow
        if (ink > 0.06 && hash(x, y) > 0.96) ink += 0.16;

        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // Crisp engraved blush diagonal lines (classic blushing oval on cheek)
    const bcx = cx - 12;
    const bcy = cy + 9;
    const blushPulse = Math.sin(ph * 2) * 0.6;
    const lines = [
      [-15, -3, -9, 6],
      [-9, -7, -2, 8],
      [-2, -9, 6, 9],
      [6, -8, 13, 6],
      [13, -5, 17, 2]
    ];
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      const w = (i === 1 || i === 2 || i === 3) ? 2.4 : 1.8;
      stroke(bcx + l[0], bcy + l[1] - blushPulse, bcx + l[2], bcy + l[3] - blushPulse, K, w);
    }

    // Tiny soft blush stipple accent outside diagonal lines
    for (let a = 0; a < 10; a++) {
      const ang = a * 0.628;
      const sx = bcx + Math.cos(ang) * 23;
      const sy = bcy + Math.sin(ang) * 12;
      if ((a & 1) === 0) put(sx, sy, K);
    }

    // Delicate happy squinting eye crease near top-center (matching 16bit motif!)
    curve([
      [cx - 10, cy - 29],
      [cx - 3, cy - 34],
      [cx + 5, cy - 33],
      [cx + 12, cy - 28]
    ], K, 2.6);
    // Tiny upper eyelid glint stroke
    curve([
      [cx - 6, cy - 25],
      [cx + 2, cy - 28],
      [cx + 9, cy - 24]
    ], K, 1.3);

    // Classic smiling curved dimple tuck on the right side
    const dx = cx + 27;
    const dy = cy + 5 - bounce * 0.25;
    curve([
      [dx - 5, dy - 7],
      [dx + 2, dy - 1],
      [dx + 3, dy + 6],
      [dx - 2, dy + 12]
    ], K, 2.8);
    // Tiny shadow hollow beside dimple
    for (let j = -5; j <= 8; j++) {
      const px = dx + 5 + Math.round(Math.sin(j * 0.22));
      if (bayer(Math.round(px), Math.round(dy + j)) < 0.48) put(px, dy + j, K);
    }
    // Cute curved crease extending right of dimple
    curve([
      [dx - 1, dy - 12],
      [dx + 4, dy - 14]
    ], K, 1.4);

    // Cute subtle white specular crescent dots along upper-left rim
    curve([
      [cx - 41, cy - 20],
      [cx - 36, cy - 29],
      [cx - 27, cy - 36]
    ], W, 2.4);
    disc(cx - 43, cy - 11, 2.1, W);

    // Happy tiny motion ticks popping off the plump sides on bounce peak (kept inside occ target)
    const amp = Math.max(0, Math.sin(ph * 2));
    if (amp > 0.4) {
      const off = Math.round(amp * 3);
      stroke(20, cy - 13 - off, 16, cy - 16 - off, K, 2.0);
      stroke(19, cy + 2 - off * 0.3, 15, cy + 2 - off * 0.3, K, 1.7);
      stroke(136, cy - 12 - off, 140, cy - 15 - off, K, 2.0);
      stroke(137, cy + 3 - off * 0.3, 141, cy + 4 - off * 0.3, K, 1.7);
    }

    // Crisp black-rimmed white diamond sparkles twinkling playfully around cheek
    const r1 = 8 * pulse(t, 2, 8, 13, 21) + 7 * pulse(t, 26, 32, 37, 45);
    const r2 = 7 * pulse(t, 12, 18, 22, 29);
    const r3 = 6 * pulse(t, 34, 39, 43, 48);
    if (r1 >= 2.2) star(124, 33, r1);
    if (r2 >= 2.2) star(30, 32, r2);
    if (r3 >= 2.2) star(128, 114, r3);
  }

  return function(frame = 0) {
    buf.fill(0);
    drawCheek(((frame % 48) + 48) % 48);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blushing_dimple_cheek_mono;
},
function(){
const cotton_gauze_roll_box_mono = (() => {
  // 救急用の白い包帯ロール　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function putTo(dst, x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    dst[iy * S + ix] = col;
  }
  function lineTo(dst, x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = Math.floor((w - 1) * 0.5);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t);
      if (w <= 1.2) putTo(dst, x, y, col);
      else {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= (w * 0.5) * (w * 0.5)) putTo(dst, x + dx, y + dy, col);
          }
        }
      }
    }
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    const ic = Math.round(cx), jc = Math.round(cy);
    for (let d = -ri - 1; d <= ri + 1; d++) {
      const spread = Math.max(1, Math.round((1 - Math.abs(d) / (ri + 2)) * 2.1));
      for (let s = -spread; s <= spread; s++) {
        putTo(buf, ic + d, jc + s, K);
        putTo(buf, ic + s, jc + d, K);
      }
    }
    for (let d = -ri; d <= ri; d++) {
      putTo(buf, ic + d, jc, W);
      putTo(buf, ic, jc + d, W);
    }
    const core = Math.max(1, Math.floor(ri * 0.28));
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= core + 1) putTo(buf, ic + dx, jc + dy, W);
      }
    }
  }
  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  // Bake static upright gauze cylinder body (slightly offset left so unrolled tail sweeps right)
  const cx = 56;
  const rx = 36;
  const yTop = 43;
  const ryTop = 16;
  const yBot = 122;
  const ryBot = 16;

  // Fill cylindrical body
  for (let y = yTop; y <= yBot + ryBot; y++) {
    for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
      const nx = (x - cx) / rx;
      if (Math.abs(nx) > 1.07) continue;

      const topY = yTop + Math.sqrt(Math.max(0, 1 - nx * nx)) * ryTop;
      const botY = yBot + Math.sqrt(Math.max(0, 1 - nx * nx)) * ryBot;
      if (y < topY - 2 || y > botY + 2) continue;

      // Outer silhouette rim
      const onSide = Math.abs(nx) >= 0.925;
      const onBot = y >= botY - 2.6;
      const onTopFront = Math.abs(y - topY) < 1.8 && Math.abs(nx) <= 1.0;
      if (Math.abs(nx) > 1.0 && y > topY && y < botY) {
        if (Math.abs(nx) <= 1.07) putTo(base, x, y, K);
        continue;
      }
      if (y > botY + 0.4) {
        if (y <= botY + 2.4 && Math.abs(nx) <= 1.02) putTo(base, x, y, K);
        continue;
      }
      if (y < topY) continue;

      if (onSide || onBot) {
        putTo(base, x, y, K);
        continue;
      }
      if (onTopFront) {
        putTo(base, x, y, K);
        continue;
      }

      // Cylindrical lighting from upper-left
      const u = nx;
      const v = clamp((y - topY) / (botY - topY), 0, 1);
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
      const light = clamp(-0.5 * u + 0.86 * nz - v * 0.14, 0, 1);

      let ink = 0;
      if (light < 0.78) {
        ink = Math.pow((0.78 - light) / 0.78, 1.18) * 0.62;
      }
      // Subtle lower bevel shade near bottom curve
      if (v > 0.82) ink += (v - 0.82) * 1.45;
      // Clean sunlit vertical gauze strip on left side
      if (u < -0.18 && u > -0.68 && v < 0.84) ink *= 0.22;

      // Crisp woven cotton gauze texture (delicate cross-weave grid!)
      const wy = Math.floor(y - (u * u) * 3);
      const warp = ((x + 1) % 6 === 0);
      const weft = ((wy + 2) % 6 === 0);
      if (warp || weft) {
        if (u > 0.05 || v > 0.45) ink += 0.20;
        else if (weft && ((x + wy) % 3 === 0)) ink += 0.11;
      }
      // Cross-hatching on shadowed right curvature
      if (u > 0.44) {
        if (((x + y) & 3) === 0) ink += 0.28;
        if (u > 0.68 && ((x - y) & 3) === 0) ink += 0.24;
      }

      // Tiny recessed horizontal layer fold line halfway down
      if (Math.abs(v - 0.56) < 0.015 && u > -0.55) {
        ink = Math.max(ink, 0.48);
      }

      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // Draw top elliptical face with spiral gauze rings and inner cardboard core
  for (let y = yTop - ryTop - 3; y <= yTop + ryTop + 3; y++) {
    for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
      const nx = (x - cx) / rx;
      const ny = (y - yTop) / ryTop;
      const d = Math.hypot(nx, ny);
      if (d > 1.075) continue;
      if (d > 0.93) {
        putTo(base, x, y, K);
        continue;
      }

      // Inner cardboard core hole
      const coreR = 0.37;
      if (d < coreR) {
        if (d > coreR - 0.09) {
          // Thick cardboard tube rim
          putTo(base, x, y, (ny > 0.02 || nx > 0.05) ? K : (bayer(x, y) < 0.55 ? K : W));
        } else {
          // Deep shaded hollow tube interior (angled cross-hatch + darker upper back)
          const innerShade = 0.36 + Math.max(0, -ny) * 0.42 + (nx < 0 ? 0.15 : 0);
          let col = bayer(x, y) < innerShade ? K : W;
          if (((x + y) % 3 === 0) && ny < 0.08) col = K;
          if (d < coreR - 0.14 && ny > 0.08 && nx > -0.05 && bayer(x, y) < 0.25) col = W;
          putTo(base, x, y, col);
        }
        continue;
      }

      // Crisp concentric spiral rings of wound cotton gauze
      const ang = Math.atan2(ny, nx);
      const spiral = ((d - coreR) / (0.93 - coreR)) * 5.2 + ang / (Math.PI * 2);
      const frac = spiral - Math.floor(spiral);
      let ink = 0.05 + Math.max(0, ny * 0.14) + Math.max(0, nx * 0.16);
      if (frac < 0.19) {
        ink = nx > 0.1 ? 0.85 : 0.62;
      } else if (frac > 0.82 && nx < 0.2) {
        ink = 0.0;
      }
      // Subtle radial gauze weave glint
      if (Math.abs(Math.sin(ang * 14)) < 0.08 && frac > 0.25 && frac < 0.78) {
        ink += 0.14;
      }
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // Subtle cast shadow under the cylinder base
  for (let x = cx - rx + 4; x <= cx + rx + 6; x++) {
    const nx = (x - (cx + 2)) / (rx + 2);
    if (Math.abs(nx) >= 1) continue;
    const sy = yBot + Math.sqrt(1 - nx * nx) * ryBot + 3;
    for (let dy = 0; dy <= 1; dy++) {
      if (base[(Math.round(sy + dy)) * S + x] === 0 && bayer(x, Math.round(sy + dy)) < (1 - Math.abs(nx)) * 0.34) {
        putTo(base, x, sy + dy, K);
      }
    }
  }

  // Draw small engraved silver clasp clip resting on the front-right roll curve
  function drawClip(ox, oy) {
    const w = 13, h = 18;
    for (let j = -1; j <= h + 1; j++) {
      for (let i = -1; i <= w + 1; i++) {
        const px = ox + i, py = oy + j;
        if (i === -1 || i === w + 1 || j === -1 || j === h + 1) {
          if (i >= 0 && i <= w || j >= 0 && j <= h) putTo(buf, px, py, K);
          continue;
        }
        if (i === 0 || i === w || j === 0 || j === h) {
          putTo(buf, px, py, K);
        } else if (i === 3 || i === w - 3) {
          // Prong ridges
          putTo(buf, px, py, (j % 4 === 0) ? K : W);
        } else if (i > 4 && i < w - 4) {
          // Gleaming center specular ribbon
          putTo(buf, px, py, (j > 2 && j < h - 3) ? W : (bayer(px, py) < 0.4 ? K : W));
        } else {
          putTo(buf, px, py, bayer(px, py) < 0.55 ? K : W);
        }
      }
    }
    // Tiny grip teeth at top and bottom of silver clasp
    for (let k = 2; k <= w - 2; k += 3) {
      putTo(buf, ox + k, oy - 2, K);
      putTo(buf, ox + k, oy + h + 2, K);
    }
  }

  // Draw unrolling woven gauze ribbon fluttering gracefully to the right
  function drawTail(t) {
    const ph = (t / 48) * Math.PI * 2;
    const xStart = cx + rx - 14;
    const xEnd = 139;
    const len = xEnd - xStart;

    for (let i = 0; i <= len; i++) {
      const u = i / len;
      const x = xStart + i;
      // Graceful S-wave fluttering upward slightly at tip
      const wave = Math.sin(ph + u * 2.8) * (4.5 * Math.pow(u, 1.35));
      const yMid = 109 - Math.sin(u * 2.3) * 15 + u * 6 + wave;
      const halfH = 17 - u * 2.2;
      const yTopT = yMid - halfH;
      const yBotT = yMid + halfH;

      // Extra frayed edge taper at the very end
      const fringeMax = u > 0.88 ? Math.sin(yMid * 0.7) * 2 : 0;
      const iy0 = Math.floor(yTopT - 3);
      const iy1 = Math.ceil(yBotT + 3);
      for (let y = iy0; y <= iy1; y++) {
        const v = (y - yTopT) / (yBotT - yTopT);
        if (v < -0.1 || v > 1.1) continue;
        // Soft frayed fringe along far right edge
        if (i > len - 6) {
          const rib = ((y % 4) === 0 || (y % 4) === 1);
          if (!rib && i > len - 4) continue;
        }
        // Dark ink outer contour
        if (v < 0.08 || v > 0.92 || (i === len && ((y & 1) === 0))) {
          putTo(buf, x, y, K);
          continue;
        }
        // Light fold shading following the ribbon curve
        const slope = Math.cos(u * 2.3) * 0.35 + Math.cos(ph + u * 2.8) * 0.28 * u;
        let ink = 0.08 + clamp(0.16 - slope * 0.32, 0, 0.36);
        // Dark cast curl shadow right where the tail emerges from under the cylinder
        if (u < 0.22) ink += (0.22 - u) * 2.4;
        // Subtle shade along lower edge of unrolling gauze
        if (v > 0.76) ink += (v - 0.76) * 0.95;

        // Crisp woven open-mesh gauze texture
        const uGrid = Math.round(i + fringeMax);
        const vGrid = Math.round((y - yMid) + Math.sin(u * 4.2) * 1.6);
        const warpLine = ((uGrid % 5) === 0);
        const weftLine = (((vGrid + 20) % 5) === 0);
        if (warpLine && weftLine) ink = Math.max(ink, 0.56);
        else if (warpLine || weftLine) ink += 0.17;
        // Bright cotton highlight ridge along upper face
        if (v > 0.14 && v < 0.34 && !warpLine && !weftLine) ink *= 0.2;

        putTo(buf, x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // Loose curling gauze threads along far right fringe
    const endWave = Math.sin(ph + 2.8) * 4.5;
    const endMid = 109 - Math.sin(2.3) * 15 + 6 + endWave;
    for (let k = -2; k <= 2; k++) {
      const ty = endMid + k * 5.8;
      const sway = Math.sin(ph + k * 1.1) * 2.2;
      lineTo(buf, xEnd - 1, ty, xEnd + 5 + (k & 1), ty + sway, K, 1.5);
    }

    // Small engraved silver clasp attached neatly on the flat unrolling gauze ribbon
    drawClip(95, 92 + Math.round(Math.sin(ph + 0.8) * 1.3));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);
    drawTail(t);

    // Crisp cleanliness sparkles hovering near the fresh white bandage
    const r1 = 10 * pulse(t, 4, 10, 15, 22) + 8 * pulse(t, 30, 35, 39, 45);
    const r2 = 8 * pulse(t, 16, 22, 26, 33);
    const r3 = 7 * pulse(t, 2, 7, 11, 16);
    if (r1 >= 2) star(116, 40, r1);
    if (r2 >= 2) star(136, 72, r2);
    if (r3 >= 2) star(22, 34, r3);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cotton_gauze_roll_box_mono;
},
function(){
const mini_waffle_maker_mono = (() => {
  // 焼き目くっきり小型ワッフル器　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    buf[iy * S + ix] = col;
  }
  function disc(cx, cy, r, col) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, col);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 3), x1 = Math.ceil(cx + rx + 3);
    const y0 = Math.floor(cy - ry - 3), y1 = Math.ceil(cy + ry + 3);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = Math.hypot(nx, ny);
        if (d <= 1.07) {
          const c = fn(x, y, nx, ny, d);
          if (c) put(x, y, c);
        }
      }
    }
  }

  // Draw black-rimmed curling white steam puff
  function drawSteam(cx, baseY, progress, seed) {
    if (progress <= 0 || progress >= 1) return;
    const h = 38 * progress;
    const fade = Math.sin(progress * Math.PI);
    const segs = 12;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const py = baseY - h * u;
      const px = cx + Math.sin(u * 5.2 + seed * 2.1 + progress * 3.8) * (4.5 + u * 3);
      const r = (2.2 + Math.sin(u * Math.PI) * 3.8) * fade + 1.0;
      if (r < 1.2) continue;
      disc(px, py, r + 1.7, K);
    }
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const py = baseY - h * u;
      const px = cx + Math.sin(u * 5.2 + seed * 2.1 + progress * 3.8) * (4.5 + u * 3);
      const r = (2.2 + Math.sin(u * Math.PI) * 3.8) * fade;
      if (r < 1.0) continue;
      disc(px, py, r, W);
    }
  }

  function render(t) {
    const ph = (t / 48) * Math.PI * 2;
    const open = 0.5 + 0.5 * Math.sin(ph);
    const lidLift = Math.round(open * 9);
    const cx = 78;

    // 1. Stubby rubber feet under bottom red base
    for (const fx of [43, 113]) {
      ellipse(fx, 134, 9, 4.5, (x, y, nx, ny, d) => {
        if (d > 0.72) return K;
        return bayer(x, y) < (0.68 + nx * 0.18 + ny * 0.12) ? K : W;
      });
    }

    // 2. Red lower body cylindrical housing (rich dark glossy enamel engraving!)
    const baseTop = 104;
    const baseBot = 123;
    const brx = 56, bry = 20;
    for (let y = baseTop; y <= baseBot + bry + 3; y++) {
      for (let x = cx - brx - 3; x <= cx + brx + 3; x++) {
        const nx = (x - cx) / brx;
        if (Math.abs(nx) > 1.06) continue;
        const rimBot = baseBot + Math.sqrt(Math.max(0, 1 - nx * nx)) * bry;
        const rimTop = baseTop + Math.sqrt(Math.max(0, 1 - nx * nx)) * bry;
        if (y < rimTop || y > rimBot + 2.5) continue;
        if (Math.abs(nx) > 0.945 || y > rimBot - 2.2) {
          put(x, y, K);
          continue;
        }
        const v = clamp((y - rimTop) / (rimBot - rimTop), 0, 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        // Glossy deep red base reads as bold engraved casing with crisp specular ribbon
        let ink = 0.44 + Math.max(0, nx * 0.28) - Math.max(0, -nx * 0.22) + v * 0.22;
        if (nx > -0.68 && nx < -0.32 && v > 0.16 && v < 0.74) ink = 0.0;
        if (v < 0.20 && Math.abs(nx) < 0.85) ink = Math.min(ink, 0.18);
        if (nx > 0.35 && ((x + y) & 3) === 0) ink += 0.20;
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // 3. Lower dark cast-iron rim plate
    ellipse(cx, baseTop, 56, 20, (x, y, nx, ny, d) => {
      if (d > 0.935) return K;
      if (d > 0.83) return bayer(x, y) < (0.14 + Math.max(0, nx * 0.4) + Math.max(0, ny * 0.2)) ? K : W;
      // Recessed dark griddle ring
      let ink = 0.72 + Math.max(0, ny * 0.22);
      if (d > 0.78) ink = 0.92;
      if (((x + y) % 3) === 0 && nx > 0.1) ink += 0.15;
      return bayer(x, y) < ink ? K : W;
    });

    // Front black latch handle tab on base rim
    for (let y = 123; y <= 135; y++) {
      for (let x = 64; x <= 92; x++) {
        const edge = (x === 64 || x === 65 || x === 91 || x === 92 || y === 123 || y === 134 || y === 135);
        if (edge) put(x, y, K);
        else put(x, y, (y < 127 && x > 68 && x < 88) ? W : (bayer(x, y) < 0.72 ? K : W));
      }
    }

    // 4. Golden round waffle with unmistakable crisp square waffle grid!
    const wy = 98;
    const wrx = 42, wry = 14;
    // Side crust rim of thick waffle
    for (let y = wy - 1; y <= wy + wry + 6; y++) {
      for (let x = cx - wrx - 2; x <= cx + wrx + 2; x++) {
        const nx = (x - cx) / wrx;
        if (Math.abs(nx) > 1.05) continue;
        const tY = wy + Math.sqrt(Math.max(0, 1 - nx * nx)) * wry;
        const bY = wy + 6 + Math.sqrt(Math.max(0, 1 - nx * nx)) * wry;
        if (y < tY - 1 || y > bY + 2) continue;
        if (Math.abs(nx) > 0.94 || y > bY) {
          put(x, y, K);
          continue;
        }
        let ink = 0.34 + Math.max(0, nx * 0.32);
        if ((Math.round(x) % 9) === 0) ink += 0.35;
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }
    // Top grid face of golden waffle
    ellipse(cx, wy, wrx, wry, (x, y, nx, ny, d) => {
      if (d > 0.93) return K;
      // Crisp isometric square waffle pockets
      const gx = (x - cx + 45) % 10;
      const gy = (y - (wy - 18) + 40) % 6;
      const isPocket = (gx >= 2 && gx <= 7 && gy >= 1 && gy <= 4);
      if (isPocket) {
        // Dark toasted pocket interior with subtle left highlight lip
        let ink = 0.76 + (gx > 4 ? 0.14 : 0) + (gy > 2 ? 0.10 : 0);
        if (gx === 2 || gy === 1) ink = 0.32;
        return bayer(x, y) < ink ? K : W;
      }
      // Crisp raised golden grid ridges
      const ridgeShade = 0.12 + Math.max(0, nx * 0.24) + Math.max(0, ny * 0.15);
      return bayer(x, y) < ridgeShade ? K : W;
    });

    // 5. Hint of dark open iron hinge behind lid
    for (let y = 78 - lidLift; y <= 92; y++) {
      for (let x = 52; x <= 104; x++) {
        if (Math.abs(y - (85 - lidLift * 0.5)) < 8 && Math.abs(x - 78) < 22) {
          const edge = Math.abs(x - 78) > 19;
          put(x, y, edge ? K : (bayer(x, y) < 0.78 ? K : W));
        }
      }
    }

    // 6. Curling steam wisps rising behind/in front of lid opening
    const p1 = (t / 48) % 1;
    const p2 = ((t + 16) / 48) % 1;
    const p3 = ((t + 32) / 48) % 1;
    drawSteam(50, 92 - lidLift * 0.3, p1, 0);
    drawSteam(106, 91 - lidLift * 0.3, p2, 1.4);
    drawSteam(78, 86 - lidLift * 0.5, p3, 2.7);

    // 7. Upper hinged dark griddle underside lip peeking beneath red dome
    const lidY = 69 - lidLift;
    ellipse(cx, lidY + 6, 54, 17, (x, y, nx, ny, d) => {
      if (d > 0.935) return K;
      // Dark iron grid underside
      const gx = (x - cx + 45) % 8;
      const gy = (y - lidY + 30) % 5;
      const ink = (gx < 3 && gy < 3) ? 0.90 : 0.62 + Math.max(0, ny * 0.25);
      return bayer(x, y) < ink ? K : W;
    });

    // 8. Red domed upper lid (bold glossy red casing with sweeping white curved highlight!)
    const domeRx = 55;
    const domeRy = 29;
    const domeCY = lidY + 2;
    for (let y = Math.floor(domeCY - domeRy - 3); y <= Math.ceil(domeCY + 14); y++) {
      for (let x = cx - domeRx - 3; x <= cx + domeRx + 3; x++) {
        const nx = (x - cx) / domeRx;
        if (Math.abs(nx) > 1.05) continue;
        const botRim = domeCY + Math.sqrt(Math.max(0, 1 - nx * nx)) * 16;
        const topRim = domeCY - Math.sqrt(Math.max(0, 1 - nx * nx)) * domeRy;
        if (y < topRim - 2.6 || y > botRim + 2.6) continue;
        if (y < topRim || y > botRim || Math.abs(nx) > 0.945) {
          put(x, y, K);
          continue;
        }
        // Spherical red enamel surface
        const ny = (y - domeCY) / domeRy;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));
        const light = clamp(-0.52 * nx - 0.58 * ny + 0.62 * nz, 0, 1);

        let ink = 0.72 - light * 0.52;
        if (y > botRim - 4.5) ink += 0.22; // crisp beveled edge band

        // Glossy sweeping curved specular highlight across upper-left dome
        const hx = (nx + 0.34) * 1.15;
        const hy = (ny + 0.44) * 1.65;
        if (hx * hx + hy * hy < 0.26) ink = 0.0;
        else if (hx * hx + hy * hy < 0.36) ink = Math.min(ink, 0.14);

        // Rich cross-hatching on shadowed lower-right curvature
        if (nx > 0.22 && light < 0.48) {
          if (((x + y) & 3) === 0) ink += 0.28;
          if (nx > 0.52 && ((x - y) & 3) === 0) ink += 0.22;
        }
        // Subtle gleaming highlight lip near front lid curve
        if (y > botRim - 7 && y < botRim - 4 && Math.abs(nx) < 0.72) {
          ink = Math.min(ink, 0.15);
        }
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // Center ready-light button bezel on top of dome (blinks gently!)
    const lampLit = open > 0.35;
    ellipse(cx, domeCY - 12, 9, 5.2, (x, y, nx, ny, d) => {
      if (d > 0.80) return K;
      if (d > 0.58) return bayer(x, y) < 0.38 ? K : W;
      if (lampLit) return (nx < 0.3 && ny < 0.2) ? W : (bayer(x, y) < 0.12 ? K : W);
      return bayer(x, y) < 0.65 ? K : W;
    });

    // Lid front handle tab sticking forward
    for (let y = Math.round(domeCY + 13); y <= Math.round(domeCY + 20); y++) {
      for (let x = 67; x <= 89; x++) {
        const corner = (x === 67 || x === 89) && (y === Math.round(domeCY + 20));
        if (corner) continue;
        const edge = (x === 67 || x === 68 || x === 88 || x === 89 || y >= Math.round(domeCY + 19) || y === Math.round(domeCY + 13));
        if (edge) put(x, y, K);
        else put(x, y, (y < domeCY + 16) ? W : (bayer(x, y) < 0.56 ? K : W));
      }
    }

    // Tiny sparkles above lid peeking with heat
    if (open > 0.55) {
      disc(40, 32 - lidLift * 0.4, 2.2, K);
      put(40, 32 - lidLift * 0.4, W);
      put(36, 32 - lidLift * 0.4, K);
      put(44, 32 - lidLift * 0.4, K);
      put(40, 28 - lidLift * 0.4, K);
      put(40, 36 - lidLift * 0.4, K);
    }
    if (open < 0.45) {
      const sy = 28;
      for (let d = -5; d <= 5; d++) {
        put(118 + d, sy - 1, K);
        put(118 + d, sy + 1, K);
        put(117, sy + d, K);
        put(119, sy + d, K);
      }
      for (let d = -4; d <= 4; d++) {
        put(118 + d, sy, W);
        put(118, sy + d, W);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_waffle_maker_mono;
},
function(){
const wooden_kendama_cup_mono = (() => {
  // 赤い玉が跳ねる木製けん玉　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    buf[iy * S + ix] = col;
  }
  function disc(cx, cy, r, col) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, col);
      }
    }
  }
  function stroke(x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (w <= 1.2) put(x, y, col);
      else disc(x, y, r, col);
    }
  }
  function star(cx, cy, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    const ic = Math.round(cx), jc = Math.round(cy);
    for (let d = -ri - 1; d <= ri + 1; d++) {
      put(ic + d, jc - 1, K);
      put(ic + d, jc + 1, K);
      put(ic - 1, jc + d, K);
      put(ic + 1, jc + d, K);
    }
    for (let d = -ri; d <= ri; d++) {
      put(ic + d, jc, W);
      put(ic, jc + d, W);
    }
    put(ic, jc, W);
  }

  // Smooth cubic bezier for string
  function drawString(x0, y0, x1, y1, cx1, cy1, cx2, cy2) {
    const steps = 42;
    let px = x0, py = y0;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      const m = 1 - u;
      const x = m * m * m * x0 + 3 * m * m * u * cx1 + 3 * m * u * u * cx2 + u * u * u * x1;
      const y = m * m * m * y0 + 3 * m * m * u * cy1 + 3 * m * u * u * cy2 + u * u * u * y1;
      stroke(px, py, x, y, K, 2.2);
      px = x;
      py = y;
    }
  }

  // Draw upright wooden kendama handle (ken) + cross cups (sarado)
  function drawKen(dipY) {
    const cx = 63;
    const oy = dipY;

    // 1. Pointed top spike (kensaki)
    for (let y = 26 + oy; y <= 55 + oy; y++) {
      const u = (y - (26 + oy)) / 29;
      const hw = 1.6 + Math.pow(u, 0.9) * 8.2;
      for (let x = Math.floor(cx - hw - 2); x <= Math.ceil(cx + hw + 2); x++) {
        const ax = Math.abs(x - cx);
        if (ax > hw + 1.8) continue;
        if (ax > hw - 0.6 || y < 28 + oy) {
          put(x, y, K);
          continue;
        }
        const nx = (x - cx) / Math.max(1, hw);
        let ink = 0.08 + Math.max(0, nx * 0.42);
        if (nx > 0.35 && ((y % 4) === 0)) ink += 0.16;
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // 2. Main slender wooden handle shaft (tsuka) down to flared base rim
    for (let y = 78 + oy; y <= 139 + oy; y++) {
      const u = (y - (78 + oy)) / 61;
      // Classic tapered waist + flared bottom cup lip
      let hw = 8.6 + u * 6.4;
      if (u > 0.72) hw += Math.pow((u - 0.72) / 0.28, 1.5) * 6.8;
      // Small ridge collar near handle grip
      if (Math.abs(u - 0.68) < 0.06) hw += 2.6;
      for (let x = Math.floor(cx - hw - 2); x <= Math.ceil(cx + hw + 2); x++) {
        const ax = Math.abs(x - cx);
        if (ax > hw + 2) continue;
        if (ax > hw - 0.7 || y > 136 + oy) {
          put(x, y, K);
          continue;
        }
        const nx = (x - cx) / hw;
        let ink = 0.07 + Math.max(0, nx * 0.56);
        if (u > 0.62 && u < 0.74) ink += 0.18;
        // Delicate curved wood grain lines
        const grain = Math.sin((nx * 5.2) + Math.sin(u * 4.5) * 0.9);
        if (grain > 0.86 && nx > -0.65) ink += 0.24;
        if (nx > 0.48 && ((y % 3) === 0)) ink += 0.2;
        if (nx < -0.35 && nx > -0.78 && u < 0.85) ink *= 0.25;
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // Dark concave shadow arc along bottom rim lip
    for (let x = Math.round(cx - 19); x <= Math.round(cx + 19); x++) {
      const nx = (x - cx) / 19;
      const arcY = 135 + oy + Math.sqrt(Math.max(0, 1 - nx * nx)) * 3.5;
      put(x, arcY, K);
      if (bayer(x, Math.round(arcY - 2)) < 0.35) put(x, arcY - 2, K);
    }

    // 3. Horizontal crossbar (sarado) joining left big cup & right small cup
    for (let x = 35; x <= 91; x++) {
      const distC = Math.abs(x - cx);
      const halfH = 9.5 + (distC > 13 ? (distC - 13) * 0.2 : 0);
      const yc = 69 + oy;
      for (let y = Math.floor(yc - halfH - 2); y <= Math.ceil(yc + halfH + 2); y++) {
        const ay = Math.abs(y - yc);
        if (ay > halfH + 1.8) continue;
        if (ay > halfH - 0.7) {
          put(x, y, K);
          continue;
        }
        const ny = (y - yc) / halfH;
        let ink = 0.08 + Math.max(0, ny * 0.48);
        if (ny > 0.35 && ((x % 4) === 0)) ink += 0.2;
        if (distC < 8 && ny < 0.2) ink = 0.04;
        // Center string peg hole
        if (Math.hypot(x - (cx + 10), y - (yc + 1)) < 2.2) {
          put(x, y, K);
          continue;
        }
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // 4. Big left flared cup (ozara) seen slightly from above
    const lx = 34, ly = 64 + oy;
    for (let x = lx - 14; x <= lx + 14; x++) {
      const nx = (x - lx) / 14;
      const topY = ly - 15 + nx * 1.5;
      const botY = ly + 17;
      for (let y = Math.floor(topY - 3); y <= Math.ceil(botY + 3); y++) {
        const u = clamp((y - topY) / (botY - topY), 0, 1);
        const rimW = 13.5 - u * 4.5;
        if (Math.abs(x - lx) > rimW + 2) continue;
        if (y < topY || y > botY) continue;
        // Top cup rim opening oval
        const oyN = (y - (ly - 13)) / 5.5;
        const oxN = (x - lx) / 12.5;
        const dTop = Math.hypot(oxN, oyN);
        if (y < ly - 8 && dTop <= 1.08) {
          if (dTop > 0.84) put(x, y, K);
          else {
            const inner = 0.58 - oxN * 0.16 + Math.max(0, -oyN * 0.25);
            put(x, y, bayer(x, y) < inner ? K : W);
          }
          continue;
        }
        if (Math.abs(x - lx) > rimW - 0.5 || y > botY - 2) {
          put(x, y, K);
          continue;
        }
        const sx = (x - lx) / rimW;
        let ink = 0.08 + Math.max(0, sx * 0.44) + u * 0.22;
        if (u > 0.25 && ((x % 5) === 0)) ink += 0.14;
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // 5. Small right flared cup (kozara) — where the ball lands!
    const rxC = 92, ryC = 65 + oy;
    for (let x = rxC - 13; x <= rxC + 13; x++) {
      const topY = ryC - 13;
      const botY = ryC + 14;
      for (let y = Math.floor(topY - 3); y <= Math.ceil(botY + 3); y++) {
        const u = clamp((y - topY) / (botY - topY), 0, 1);
        const rimW = 12 - u * 4.2;
        if (Math.abs(x - rxC) > rimW + 2) continue;
        if (y < topY || y > botY) continue;
        const oyN = (y - (ryC - 11)) / 4.8;
        const oxN = (x - rxC) / 11;
        const dTop = Math.hypot(oxN, oyN);
        if (y < ryC - 6.5 && dTop <= 1.08) {
          if (dTop > 0.82) put(x, y, K);
          else {
            const inner = 0.62 + oxN * 0.12;
            put(x, y, bayer(x, y) < inner ? K : W);
          }
          continue;
        }
        if (Math.abs(x - rxC) > rimW - 0.5 || y > botY - 2) {
          put(x, y, K);
          continue;
        }
        const sx = (x - rxC) / rimW;
        let ink = 0.12 + Math.max(0, sx * 0.52) + u * 0.2;
        if (sx > 0.3 && ((y % 3) === 0)) ink += 0.2;
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }

    // Engraved collar line where cross-piece meets handle
    for (let x = cx - 10; x <= cx + 10; x++) {
      put(x, 78 + oy, K);
      put(x, 58 + oy, K);
    }
  }

  // Draw glossy dark red engraved wooden ball (tama) with crisp specular highlight
  function drawBall(bx, by, r) {
    for (let y = Math.floor(by - r - 3); y <= Math.ceil(by + r + 3); y++) {
      for (let x = Math.floor(bx - r - 3); x <= Math.ceil(bx + r + 3); x++) {
        const nx = (x - bx) / r;
        const ny = (y - by) / r;
        const d = Math.hypot(nx, ny);
        if (d > 1.12) continue;
        if (d > 0.94) {
          put(x, y, K);
          continue;
        }
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const light = clamp(-0.52 * nx - 0.56 * ny + 0.64 * nz, 0, 1);

        // Rich dark red ball reads dramatically in woodcut engraving!
        let ink = 0.88 - light * 0.66;
        // Bold pure-white glossy lacquer highlight on upper-left
        const hx = (nx + 0.36) * 1.45;
        const hy = (ny + 0.38) * 1.65;
        if (hx * hx + hy * hy < 0.20) ink = 0.0;
        else if (hx * hx + hy * hy < 0.34) ink = Math.min(ink, 0.14);
        // Tiny secondary glint
        if (Math.hypot(nx + 0.12, ny + 0.56) < 0.11) ink = 0.0;
        // Delicate curved cross-hatch on lower-right shadow hemisphere
        if (nx > 0.1 && ny > 0.1 && ((x + y) & 3) === 0) ink += 0.22;
        // Subtle light rim bounce along bottom edge
        if (d > 0.78 && ny > 0.4 && nx > -0.4 && nx < 0.35) ink = Math.min(ink, 0.38);
        // Dark string hole ring on underside
        if (Math.hypot(nx, ny - 0.76) < 0.16) ink = 0.96;

        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((frame % 48) + 48) % 48;

    // 48-frame parabolic arc: poised right -> hops gracefully up inside canvas -> lands on right cup -> hops back!
    let bx, by, dip = 0, showArc = false, showSpark = false;
    if (t < 18) {
      const u = t / 18;
      bx = 116 - u * 24;
      by = 76 - Math.sin(u * Math.PI) * 32 - u * 31;
      showArc = u > 0.15 && u < 0.85;
    } else if (t < 24) {
      const u = (t - 18) / 6;
      bx = 92;
      by = 45 + u * u * 3;
      if (u > 0.6) {
        dip = Math.round((u - 0.6) * 10);
        showSpark = true;
      }
    } else if (t < 33) {
      const u = (t - 24) / 9;
      dip = Math.round(Math.sin((1 - u) * Math.PI) * 3.5);
      bx = 92;
      by = 48 + dip;
      showSpark = u < 0.35;
    } else {
      const u = (t - 33) / 15;
      bx = 92 + u * 24;
      by = 48 - Math.sin(u * Math.PI) * 26 + u * 28;
      showArc = u > 0.2 && u < 0.8;
    }

    // String connects handle peg hole to bottom of wooden ball
    const px0 = 73, py0 = 70 + dip;
    const px1 = bx, py1 = by + 15;
    const slack = t >= 22 && t < 33 ? 25 : 14;
    drawString(px0, py0, px1, py1, px0 + 16, py0 + slack, px1 - 4, py1 + slack * 0.8);

    drawKen(dip);
    drawBall(bx, by, 16.5);

    // Cute subtle motion arc ticks while ball is airborne
    if (showArc) {
      stroke(bx + 21, by - 8, bx + 25, by - 3, K, 1.8);
      stroke(bx + 24, by + 2, bx + 27, by + 8, K, 1.5);
    }

    // Happy star glint when the ball nails the cup landing!
    if (showSpark) {
      star(114, 33, 6);
      star(73, 30, 5);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_kendama_cup_mono;
},
function(){
const brass_paper_clip_tray_mono = (() => {
  // 真鍮クリップの丸い磁石皿　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function putTo(dst, x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    dst[iy * S + ix] = col;
  }
  function discTo(dst, cx, cy, r, col) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) putTo(dst, x, y, col);
      }
    }
  }
  function strokeTo(dst, x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (w <= 1.2) putTo(dst, x, y, col);
      else discTo(dst, x, y, r, col);
    }
  }

  // Bake dark navy enameled circular magnetic dish in 3/4 view
  const cx = 78, cy = 76;
  const rx = 64, ry = 43;
  const wallDrop = 14;

  // Lower curved underside outer wall
  for (let y = cy; y <= cy + ry + wallDrop + 3; y++) {
    for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
      const nx = (x - cx) / rx;
      if (Math.abs(nx) > 1.05) continue;
      const yTopW = cy + Math.sqrt(Math.max(0, 1 - nx * nx)) * (ry - 2);
      const yBotW = cy + wallDrop + Math.sqrt(Math.max(0, 1 - nx * nx)) * (ry - 6);
      if (y < yTopW || y > yBotW + 2.5) continue;
      if (Math.abs(nx) > 0.945 || y > yBotW - 2.0) {
        putTo(base, x, y, K);
        continue;
      }
      // Glossy dark navy wall with lighter engraved shading & bright rim catchlight
      const v = clamp((y - yTopW) / Math.max(1, yBotW - yTopW), 0, 1);
      let ink = 0.56 + Math.max(0, nx * 0.24) + v * 0.16;
      if (nx > -0.78 && nx < -0.26 && v > 0.16 && v < 0.65) ink = 0.04;
      if (v > 0.10 && v < 0.28 && Math.abs(nx) < 0.72) ink = Math.min(ink, 0.34);
      if (nx > 0.15 && ((x + y) & 3) === 0) ink += 0.18;
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // Dish top rim & recessed magnetic interior well
  for (let y = cy - ry - 3; y <= cy + ry + 3; y++) {
    for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      const d = Math.hypot(nx, ny);
      if (d > 1.06) continue;
      if (d > 0.945) {
        putTo(base, x, y, K);
        continue;
      }
      // Outer raised rim bevel (navy lacquer sheen)
      if (d > 0.79) {
        const ang = Math.atan2(ny, nx);
        let ink = 0.52 + Math.max(0, nx * 0.24) + Math.max(0, ny * 0.18);
        // Sweeping glossy rim highlight upper-left & subtle back-right reflection
        if (d > 0.84 && d < 0.92 && (ang < -1.0 && ang > -2.85)) ink = 0.0;
        if (d > 0.84 && d < 0.91 && (ang > 0.45 && ang < 1.35)) ink = 0.04;
        if (d < 0.82) ink = Math.max(ink, 0.84);
        if (nx > 0.22 && ny > 0.12 && ((x + y) & 3) === 0) ink += 0.16;
        putTo(base, x, y, bayer(x, y) < ink ? K : W);
        continue;
      }
      // Sloped inner bowl wall leading down to magnetic base
      if (d > 0.68) {
        let ink = 0.82 - Math.max(0, nx * 0.24) - Math.max(0, ny * 0.28);
        if (ny < -0.35 && Math.abs(nx) < 0.55) ink = 0.92; // dark far lip overhang
        if (ny > 0.45 && d < 0.76) ink = 0.35; // bright reflected catchlight
        putTo(base, x, y, bayer(x, y) < ink ? K : W);
        continue;
      }
      // Flat recessed magnetic plate with concentric brushed engraving rings
      let ink = 0.58 + d * 0.22 + Math.max(0, -ny * 0.15);
      const ring = Math.abs(Math.sin(d * 24));
      if (ring < 0.16) ink += 0.16;
      if (d < 0.24) {
        // Subtle gleaming center magnet core circle
        ink = d > 0.19 ? 0.90 : 0.38 + nx * 0.2;
      }
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // Draw one classic stadium double-loop brass paperclip (crisp ink rim + gleaming white wire)
  function drawClip(ox, oy, ang, scale, hop) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const L = 19 * scale;
    const W1 = 7.4 * scale;
    const W2 = 4.0 * scale;
    function xf(u, v) {
      return [ox + u * ca - v * sa, oy - hop + u * sa + v * ca];
    }

    // Build wire path points of classic folded paperclip loop
    const pts = [];
    // Outer bottom straight
    pts.push(xf(-L * 0.55, W1));
    pts.push(xf(L * 0.6, W1));
    // Right outer semicircle
    for (let i = -3; i <= 3; i++) {
      const a = (Math.PI * 0.5) - ((i + 3) / 6) * Math.PI;
      pts.push(xf(L * 0.6 + Math.cos(a) * W1, Math.sin(a) * W1));
    }
    // Outer top straight to left bend
    pts.push(xf(-L * 0.72, -W1));
    // Left semicircle joining inner loop
    for (let i = 0; i <= 6; i++) {
      const a = -Math.PI * 0.5 - (i / 6) * Math.PI;
      pts.push(xf(-L * 0.72 + Math.cos(a) * ((W1 + W2) * 0.5), -0.8 * scale + Math.sin(a) * ((W1 + W2) * 0.5)));
    }
    // Inner bottom straight rightward
    pts.push(xf(L * 0.32, W2));
    // Right inner return curve
    for (let i = 0; i <= 5; i++) {
      const a = Math.PI * 0.5 - (i / 5) * Math.PI;
      pts.push(xf(L * 0.32 + Math.cos(a) * W2, Math.sin(a) * W2));
    }
    // Inner top straight ending neatly near center
    pts.push(xf(-L * 0.35, -W2));

    // Cast shadow onto dark dish when hopping
    if (hop > 0.5) {
      for (let i = 1; i < pts.length; i++) {
        strokeTo(buf, pts[i - 1][0], pts[i - 1][1] + hop + 2, pts[i][0], pts[i][1] + hop + 2, K, 4.5);
      }
    }
    // Crisp dark ink casing around brass wire
    for (let i = 1; i < pts.length; i++) {
      strokeTo(buf, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], K, 5.2);
    }
    // Bright gleaming wire body (white core with subtle engraved specular shading!)
    for (let i = 1; i < pts.length; i++) {
      strokeTo(buf, pts[i - 1][0], pts[i - 1][1] - 0.3, pts[i][0], pts[i][1] - 0.3, W, 2.3);
    }
  }

  function star(cxS, cyS, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let d = -ri - 1; d <= ri + 1; d++) {
      putTo(buf, cxS + d, cyS - 1, K);
      putTo(buf, cxS + d, cyS + 1, K);
      putTo(buf, cxS - 1, cyS + d, K);
      putTo(buf, cxS + 1, cyS + d, K);
    }
    for (let d = -ri; d <= ri; d++) {
      putTo(buf, cxS + d, cyS, W);
      putTo(buf, cxS, cyS + d, W);
    }
  }

  // Cluster of 5 cleanly spaced brass paperclips so every double-loop reads crisply!
  const clips = [
    { x: 52, y: 72, a: 0.32, s: 1.04, ph: 0 },
    { x: 102, y: 69, a: -0.45, s: 1.02, ph: 16 },
    { x: 64, y: 92, a: -0.18, s: 1.06, ph: 28 },
    { x: 96, y: 91, a: 2.75, s: 1.0, ph: 8 },
    { x: 80, y: 63, a: 0.08, s: 1.05, ph: 20 }
  ];

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);

    // Subtle concentric magnetic pull tick pulses around top of dish
    const mPulse = ((t % 24) / 24);
    if (mPulse > 0.1 && mPulse < 0.72) {
      const rr = 14 + mPulse * 34;
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        if ((i & 1) === 0) {
          const px = cx + Math.cos(a) * rr;
          const py = cy + Math.sin(a) * (rr * 0.62);
          if (Math.hypot((px - cx) / rx, (py - cy) / ry) < 0.67) putTo(buf, px, py, W);
        }
      }
    }

    // Draw overlapping brass paperclips with crisp snap-hop click timing
    for (let i = 0; i < clips.length; i++) {
      const c = clips[i];
      const dt = ((t - c.ph) + 48) % 48;
      let hop = 0;
      let nudge = 0;
      if (dt < 8) {
        hop = Math.sin((dt / 8) * Math.PI) * (i === 4 ? 7.0 : 4.2);
        nudge = Math.sin((dt / 8) * Math.PI) * 1.4;
      }
      const dx = Math.sign(cx - c.x) * nudge;
      const dy = Math.sign(cy - c.y) * nudge;
      drawClip(c.x + dx, c.y + dy, c.a + hop * 0.015, c.s, hop);
    }

    // Crisp sparkles glinting on hopping clips
    const r1 = 8 * pulse(t, 12, 16, 19, 25);
    const r2 = 7 * pulse(t, 28, 32, 35, 41);
    const r3 = 7 * pulse(t, 0, 4, 7, 13);
    if (r1 >= 2) star(88, 66, r1);
    if (r2 >= 2) star(62, 82, r2);
    if (r3 >= 2) star(116, 48, r3);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_paper_clip_tray_mono;
},
function(){
const curved_bentwood_rocker_mono = (() => {
  // ゆらゆら揺れる曲木ロッキングチェア　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function put(x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    buf[iy * S + ix] = col;
  }

  // Transform chair-local coordinates around rocking contact pivot (78, 127)
  let cosA = 1, sinA = 0;
  const px0 = 78, py0 = 127;
  function tx(x, y) {
    const dx = x - px0, dy = y - py0;
    return [px0 + dx * cosA - dy * sinA, py0 + dx * sinA + dy * cosA];
  }

  // Engraved wooden tube stroke: outer black rim + warm dark woodgrain core + bright top-left highlight ribbon
  function woodCurve(pts, halfW, shadeBias) {
    const dense = [];
    for (let i = 1; i < pts.length; i++) {
      const ax = pts[i - 1][0], ay = pts[i - 1][1];
      const bx = pts[i][0], by = pts[i][1];
      const segLen = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let s = 0; s <= segLen; s++) {
        const u = s / segLen;
        dense.push(tx(ax + (bx - ax) * u, ay + (by - ay) * u));
      }
    }
    const ro = halfW + 1.9;
    // Pass 1: crisp black outer contour
    for (let i = 0; i < dense.length; i++) {
      const cx = dense[i][0], cy = dense[i][1];
      const r2 = ro * ro;
      for (let y = Math.floor(cy - ro); y <= Math.ceil(cy + ro); y++) {
        for (let x = Math.floor(cx - ro); x <= Math.ceil(cx + ro); x++) {
          if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, K);
        }
      }
    }
    // Pass 2: inner warm bentwood grain & highlight bevel
    for (let i = 0; i < dense.length; i++) {
      const cx = dense[i][0], cy = dense[i][1];
      const prev = dense[Math.max(0, i - 1)];
      const next = dense[Math.min(dense.length - 1, i + 1)];
      const ddx = next[0] - prev[0], ddy = next[1] - prev[1];
      const dlen = Math.hypot(ddx, ddy) || 1;
      const nx = -ddy / dlen, ny = ddx / dlen; // perpendicular
      const r2 = halfW * halfW;
      for (let y = Math.floor(cy - halfW); y <= Math.ceil(cy + halfW); y++) {
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
          const rx = x - cx, ry = y - cy;
          if (rx * rx + ry * ry <= r2) {
            // Projected signed offset across wood thickness
            const off = (rx * nx + ry * ny) / halfW;
            // Bright highlight edge facing upper-left light
            const lit = (nx * -0.6 + ny * -0.8) * off;
            let ink = 0.56 + shadeBias - lit * 0.44;
            if (Math.abs(lit - 0.55) < 0.25) ink = 0.08; // crisp polished varnish glint
            if (Math.abs(Math.sin(i * 0.19 + off * 3.0)) > 0.90) ink += 0.26;
            put(x, y, bayer(x, y) < ink ? K : W);
          }
        }
      }
    }
  }

  function quadPts(x0, y0, cx1, cy1, x1, y1, steps) {
    const arr = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, m = 1 - u;
      arr.push([
        m * m * x0 + 2 * m * u * cx1 + u * u * x1,
        m * m * y0 + 2 * m * u * cy1 + u * u * y1
      ]);
    }
    return arr;
  }

  function drawSeat() {
    // 3/4 oval cane/bentwood seat tilted slightly forward-right
    const poly = [
      [48, 84], [95, 81], [108, 88], [98, 95], [49, 97], [40, 90]
    ].map(p => tx(p[0], p[1]));

    let minY = S, maxY = 0;
    for (const p of poly) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    // Fill outline + woven cane crosshatch texture inside seat rim
    for (let y = Math.floor(minY - 2); y <= Math.ceil(maxY + 2); y++) {
      const xs = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        if ((a[1] <= y) !== (b[1] <= y)) {
          xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((u, v) => u - v);
      const x0 = Math.floor(xs[0]), x1 = Math.ceil(xs[xs.length - 1]);
      for (let x = x0; x <= x1; x++) {
        const edge = (x <= x0 + 2 || x >= x1 - 2 || y <= minY + 2 || y >= maxY - 2);
        if (edge) {
          put(x, y, K);
          continue;
        }
        // Subtle light-to-dark cane seat bevel
        const u = (x - x0) / Math.max(1, x1 - x0);
        const v = (y - minY) / Math.max(1, maxY - minY);
        let ink = 0.24 + v * 0.28 + u * 0.14;
        if (((x + y) % 5 === 0) || ((x - y + 200) % 5 === 0)) ink += 0.30;
        if (v < 0.22 && u < 0.65) ink *= 0.45;
        put(x, y, bayer(x, y) < ink ? K : W);
      }
    }
    // Thick curved outer wooden seat frame rail
    woodCurve([[42, 91], [50, 96], [96, 94], [108, 88]], 3.2, 0.04);
  }

  function render(t) {
    const ph = (t / 48) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.195; // smooth relaxing rocking arc (~±11 deg)
    cosA = Math.cos(ang);
    sinA = Math.sin(ang);

    // Subtle ground floor ripple shadow beneath rocking runner contact point
    const contactX = 78 + Math.sin(ph) * 16;
    for (let x = 28; x <= 128; x++) {
      const dist = Math.abs(x - contactX) / 50;
      if (dist >= 1) continue;
      for (let dy = 0; dy <= 2; dy++) {
        const py = 138 + dy;
        if (bayer(x, py) < (1 - dist) * (0.48 - dy * 0.14)) put(x, py, K);
      }
    }

    // 1. Back (far-side) rocking runner & legs — slightly thinner & darker for clean depth separation
    woodCurve(
      quadPts(25, 114, 72, 134, 128, 107, 22),
      2.6, 0.30
    );
    woodCurve(quadPts(25, 114, 19, 109, 25, 104, 8), 2.0, 0.30);
    woodCurve(quadPts(62, 83, 62, 52, 56, 28, 16), 2.2, 0.30);
    woodCurve(quadPts(95, 84, 106, 101, 104, 118, 12), 2.1, 0.30);
    woodCurve(quadPts(60, 86, 51, 104, 48, 121, 12), 2.1, 0.30);
    woodCurve(quadPts(61, 61, 86, 59, 98, 72, 12), 2.1, 0.30);

    // 2. Curved tall slatted backrest spindles (behind seat)
    for (let i = 0; i < 4; i++) {
      const u = (i + 1) / 5;
      const bx = 54 + u * 20;
      const txTop = 43 + u * 22;
      woodCurve(quadPts(bx, 85, bx - 6, 54, txTop, 28, 14), 1.8, 0.10);
    }

    // 3. Cross stretcher rails under seat
    woodCurve([[48, 113], [96, 110]], 2.1, 0.18);
    woodCurve([[56, 102], [93, 99]], 2.0, 0.18);

    // 4. Seat frame & woven cane cushion
    drawSeat();

    // 5. Front (near-side) arched bentwood backrest outer hoop — iconic sweeping curve!
    woodCurve(quadPts(49, 88, 43, 52, 39, 24, 18), 3.6, 0.0);
    woodCurve(quadPts(39, 24, 52, 17, 65, 25, 14), 3.6, -0.06);
    woodCurve(quadPts(65, 25, 67, 50, 69, 82, 18), 2.8, 0.08);
    // Inner top crest reinforcement arch
    woodCurve(quadPts(43, 35, 53, 29, 63, 36, 10), 2.1, 0.04);

    // 6. Front (near-side) main rocking runner with curled ends!
    woodCurve(quadPts(21, 122, 74, 143, 134, 114, 26), 3.9, 0.0);
    // Rear curled bentwood tip scroll
    woodCurve(quadPts(21, 122, 15, 115, 22, 109, 10), 2.8, 0.02);
    // Front curled bentwood tip scroll
    woodCurve(quadPts(134, 114, 139, 107, 132, 103, 10), 2.7, 0.0);

    // 7. Front near-side sweeping bentwood legs & continuous scrolled armrest!
    // Rear main leg flowing down to runner
    woodCurve(quadPts(50, 91, 44, 112, 43, 128, 12), 3.2, 0.0);
    // Front leg curving dramatically into runner
    woodCurve(quadPts(98, 91, 108, 107, 108, 124, 14), 3.3, 0.0);
    // Continuous bentwood armrest looping down into front post
    woodCurve(quadPts(44, 65, 76, 61, 95, 73, 16), 3.3, -0.05);
    woodCurve(quadPts(95, 73, 100, 81, 98, 91, 10), 3.0, 0.02);
    // Graceful under-arm loop scroll bracing seat!
    woodCurve(quadPts(73, 94, 83, 82, 94, 75, 12), 2.4, 0.06);

    // Small gleaming highlight star gliding softly along warm wood crest when tilting forward
    const sheen = Math.sin(ph);
    if (sheen > 0.35) {
      const sp = tx(52, 18);
      for (let d = -4; d <= 4; d++) {
        put(sp[0] + d, sp[1], K);
        put(sp[0], sp[1] + d, K);
      }
      for (let d = -2; d <= 2; d++) {
        put(sp[0] + d, sp[1], W);
        put(sp[0], sp[1] + d, W);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((frame % 48) + 48) % 48);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curved_bentwood_rocker_mono;
},
function(){
const glass_prism_rainbow_mono = (() => {
  // 虹を分ける三角ガラスプリズム　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function putTo(dst, x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    dst[iy * S + ix] = col;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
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
  function polyDist(px, py, pts) {
    let d = 999;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // 3D triangular glass prism vertices (matching 16bit orientation)
  const A = [70, 26];
  const BL = [30, 114];
  const BR = [99, 114];
  const A2 = [86, 33];
  const BR2 = [112, 102];

  const frontFace = [A, BR, BL];
  const sideFace = [A, A2, BR2, BR];
  const enteringRay = [[13, 95], [53, 66], [56, 75], [16, 104]];

  // Bake static entering beam, prism glass body, and bevel shading
  // 1. Entering pure-white light beam from lower-left
  for (let y = 60; y <= 112; y++) {
    for (let x = 8; x <= 62; x++) {
      const d = polyDist(x, y, enteringRay);
      if (d < -0.5) continue;
      if (d < 2.2) putTo(base, x, y, K);
      else putTo(base, x, y, W);
    }
  }

  // 2. Right 3D glass prism side facet
  for (let y = 22; y <= 118; y++) {
    for (let x = 66; x <= 118; x++) {
      const d = polyDist(x, y, sideFace);
      if (d < -0.4) continue;
      if (d < 2.4) {
        putTo(base, x, y, K);
        continue;
      }
      const v = clamp((y - 26) / 84, 0, 1);
      let ink = 0.22 + v * 0.42;
      if (((x + y) % 5 === 0) && v > 0.2) ink += 0.25;
      if (d < 5.5 && y < 65) ink = 0.04;
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // 3. Main front equilateral glass face (icy translucent refraction planes + crisp bevel gleam!)
  for (let y = 22; y <= 118; y++) {
    for (let x = 26; x <= 104; x++) {
      const d = polyDist(x, y, frontFace);
      if (d < -0.4) continue;
      if (d < 2.6) {
        putTo(base, x, y, K);
        continue;
      }
      const u = clamp((x - 30) / 69, 0, 1);
      const v = clamp((y - 26) / 88, 0, 1);

      // Clear airy glass gradient slightly darker only near base thickness
      let ink = 0.04 + v * 0.24 + u * 0.09;
      if (v > 0.78) ink += (v - 0.78) * 0.85;

      // Crisp bright white internal refracting beam ribbon spreading across prism interior!
      const bandTop = 66 + (x - 52) * 0.08;
      const bandBot = 75 + (x - 52) * 0.48;
      if (x >= 49 && x <= 96 && y >= bandTop && y <= bandBot) {
        const bw = (y - bandTop) / Math.max(1, bandBot - bandTop);
        ink = bw < 0.3 ? 0.0 : (bw < 0.65 ? 0.14 : 0.32);
        if (Math.abs(y - bandTop) < 1.3) ink = 0.72;
      }

      // Dramatic diagonal icy glass reflection stripe near upper-left bevel
      const refl = (x - 54) * 0.85 + (y - 52) * 0.4;
      if (refl > -12 && refl < -2 && v < 0.68) ink = 0.0;
      if (refl >= 4 && refl < 8 && v < 0.72) ink = Math.max(ink, 0.52);

      // Clean white inner bevel highlight along left and right edges
      const dLeft = distSeg(x, y, A[0], A[1], BL[0], BL[1]);
      const dRight = distSeg(x, y, A[0], A[1], BR[0], BR[1]);
      if (dLeft > 2.6 && dLeft < 5.6 && v < 0.8) ink = 0.0;
      if (dRight > 2.6 && dRight < 4.8 && v < 0.6) ink = 0.04;

      // Fine crystalline stipple & diagonal glass sheen along base
      if (v > 0.65 && ((x - y + 200) % 6 === 0)) ink += 0.22;

      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // Subtle shadow edge grounding prism base
  for (let x = 28; x <= 110; x++) {
    for (let dy = 0; dy <= 3; dy++) {
      const py = 117 + dy;
      if (base[py * S + x] === 0 && bayer(x, py) < (0.48 - dy * 0.14)) putTo(base, x, py, K);
    }
  }

  function star(cxS, cyS, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let d = -ri - 1; d <= ri + 1; d++) {
      putTo(buf, cxS + d, cyS - 1, K);
      putTo(buf, cxS + d, cyS + 1, K);
      putTo(buf, cxS - 1, cyS + d, K);
      putTo(buf, cxS + 1, cyS + d, K);
    }
    for (let d = -ri; d <= ri; d++) {
      putTo(buf, cxS + d, cyS, W);
      putTo(buf, cxS, cyS + d, W);
    }
  }

  // Dynamic 7-band rainbow fan rendered with distinct antique woodcut engraving textures!
  function drawSpectrum(t) {
    const ph = (t / 48) * Math.PI * 2;
    const shift = Math.sin(ph) * 2.2;
    const xStart = 96;
    const xEnd = 144;
    const bands = 7;

    for (let x = xStart; x <= xEnd; x++) {
      const u = (x - xStart) / (xEnd - xStart);
      // Fan expands from right glass face outward down-right
      const yTop = 64 + u * 2 + Math.sin(ph + u * 3) * 0.6;
      const yBot = 86 + u * 43 + shift * u;
      const span = yBot - yTop;
      const b0 = Math.floor(yTop - 2);
      const b1 = Math.ceil(yBot + 2);

      for (let y = b0; y <= b1; y++) {
        // Outer crisp black borders framing entire rainbow fan & right tip
        if (y < yTop || y > yBot) {
          putTo(buf, x, y, K);
          continue;
        }
        if (x === xEnd) {
          putTo(buf, x, y, K);
          continue;
        }

        const v = (y - yTop) / Math.max(1, span);
        const bi = Math.min(bands - 1, Math.floor(v * bands));
        const bf = (v * bands) - bi;

        // Crisp hairline ink separator between every rainbow band!
        if (bf < 0.08 && bi > 0) {
          putTo(buf, x, y, K);
          continue;
        }

        // Animated light shimmer ripple sliding smoothly outward along the beams
        const wave = ((Math.floor(x * 0.6 - t * 0.9) % 12) + 12) % 12;
        const glint = wave < 2 && u > 0.1;

        let col = W;
        if (bi === 0) {
          // Red band: crisp diagonal woodcut hatch
          col = (((x + y) % 3 === 0) && !glint) ? K : W;
        } else if (bi === 1) {
          // Orange band: light warm stipple + airy glow
          col = bayer(x, y) < (glint ? 0.05 : 0.24) ? K : W;
        } else if (bi === 2) {
          // Yellow band: dazzling pure white paper!
          col = bayer(x, y) < (glint ? 0.0 : 0.06) ? K : W;
        } else if (bi === 3) {
          // Green band: horizontal engraved lines
          col = (((y % 2 === 0) && bayer(x, y) < 0.68) && !glint) ? K : W;
        } else if (bi === 4) {
          // Cyan band: medium cross-hatch dots
          col = bayer(x, y) < (glint ? 0.14 : 0.42) ? K : W;
        } else if (bi === 5) {
          // Blue band: opposite diagonal engraving hatch
          col = (((x - y + 200) % 3 === 0) || bayer(x, y) < 0.35) ? (glint ? W : K) : W;
        } else {
          // Violet band: rich dense woodcut cross-hatch
          col = ((((x + y) % 3 === 0) || ((x - y + 200) % 3 === 0)) && !glint) ? K : W;
        }
        putTo(buf, x, y, col);
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);
    drawSpectrum(t);

    // Traveling white glint pulse along the incoming beam
    const gx = 16 + ((t * 1.4) % 38);
    const gy = 98 - (gx - 16) * 0.68;
    putTo(buf, gx, gy, W);

    // Crisp prism sparkles
    const r1 = 10 * pulse(t, 0, 6, 11, 18) + 9 * pulse(t, 24, 30, 35, 42);
    const r2 = 8 * pulse(t, 12, 18, 22, 29);
    const r3 = 7 * pulse(t, 32, 37, 41, 47);
    if (r1 >= 2) star(71, 25, r1);
    if (r2 >= 2) star(128, 60, r2);
    if (r3 >= 2) star(32, 68, r3);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_prism_rainbow_mono;
},
function(){
const analog_vu_meter_box_mono = (() => {
  // 針が踊るアナログ音量メーター　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function putTo(dst, x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    dst[iy * S + ix] = col;
  }
  function roundRectDist(px, py, x0, y0, x1, y1, r) {
    const cx = clamp(px, x0 + r, x1 - r);
    const cy = clamp(py, y0 + r, y1 - r);
    return Math.hypot(px - cx, py - cy) - r;
  }
  function discTo(dst, cx, cy, r, col) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) putTo(dst, x, y, col);
      }
    }
  }
  function strokeTo(dst, x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (w <= 1.2) putTo(dst, x, y, col);
      else discTo(dst, x, y, r, col);
    }
  }

  // Bake chunky retro dark-metal VU meter housing
  // 1. Rubber isolation feet at bottom
  for (const fx of [40, 116]) {
    for (let y = 123; y <= 132; y++) {
      for (let x = fx - 12; x <= fx + 12; x++) {
        const d = roundRectDist(x, y, fx - 11, 124, fx + 11, 131, 4);
        if (d > 0.5) continue;
        if (d > -2.0) putTo(base, x, y, K);
        else putTo(base, x, y, bayer(x, y) < 0.78 ? K : W);
      }
    }
  }

  // 2. Main dark matte metal casing (x: 15..141, y: 31..126 -> 126px wide = 80.8%!)
  for (let y = 29; y <= 128; y++) {
    for (let x = 13; x <= 143; x++) {
      const d = roundRectDist(x, y, 16, 32, 140, 125, 11);
      if (d > 0.5) continue;
      if (d > -2.6) {
        putTo(base, x, y, K);
        continue;
      }
      // Crisp bright bevel edge along top and left rim
      const inBevel = d > -5.5;
      if (inBevel) {
        const lit = (y < 42 || x < 24);
        putTo(base, x, y, lit ? (bayer(x, y) < 0.24 ? K : W) : K);
        continue;
      }
      // Deep engraved brushed metal box surface
      const v = (y - 32) / 93;
      const u = (x - 16) / 124;
      let ink = 0.70 + v * 0.18 + u * 0.08;
      if (y % 4 === 0) ink += 0.08; // subtle horizontal brushed metal texture
      if (v > 0.76 && ((x + y) & 3) === 0) ink += 0.14;
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // 3. Recessed glowing warm-white meter glass display (x: 27..129, y: 43..99)
  const wX0 = 28, wY0 = 44, wX1 = 128, wY1 = 98;
  for (let y = wY0 - 3; y <= wY1 + 3; y++) {
    for (let x = wX0 - 3; x <= wX1 + 3; x++) {
      const d = roundRectDist(x, y, wX0, wY0, wX1, wY1, 6);
      if (d > 2.2) continue;
      if (d > -1.8) {
        putTo(base, x, y, K);
        continue;
      }
      // Warm incandescent lamp glow: dazzling white center, soft stippled vignette edges!
      const nx = (x - 78) / 50;
      const ny = (y - 76) / 30;
      const rad = Math.hypot(nx * 0.9, ny * 0.95);
      let ink = rad > 0.65 ? Math.pow((rad - 0.65) / 0.65, 1.35) * 0.54 : 0.0;
      // Top bezel overhang cast shadow
      if (y < wY0 + 6) ink += (wY0 + 6 - y) * 0.08;
      // Diagonal glass reflection highlight slash
      const slash = (x - 42) + (y - 44) * 1.15;
      if (slash > 10 && slash < 17) ink = 0.0;
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // 4. Calibrated curved VU meter scale arc + ticks + bold "VU" label
  const pivX = 78, pivY = 104;
  const rArc = 49;
  const aMin = -Math.PI * 0.5 - 0.88;
  const aMax = -Math.PI * 0.5 + 0.88;
  for (let i = 0; i <= 120; i++) {
    const u = i / 120;
    const a = aMin + (aMax - aMin) * u;
    const px = pivX + Math.cos(a) * rArc;
    const py = pivY + Math.sin(a) * rArc;
    if (py > wY0 + 1 && py < wY1 - 1) {
      putTo(base, px, py, K);
      // Heavy double-thick red-zone overload arc (u > 0.66)!
      if (u > 0.66) {
        for (let rOff = -2; rOff <= 2; rOff++) {
          putTo(base, pivX + Math.cos(a) * (rArc + rOff), pivY + Math.sin(a) * (rArc + rOff), K);
        }
      }
    }
  }
  // Tick marks along scale
  const ticks = 11;
  for (let i = 0; i < ticks; i++) {
    const u = i / (ticks - 1);
    const a = aMin + (aMax - aMin) * u;
    const isMajor = (i % 2 === 0);
    const r0 = rArc + (isMajor ? -2 : 0);
    const r1 = rArc + (isMajor ? 6 : 4);
    strokeTo(base,
      pivX + Math.cos(a) * r0, pivY + Math.sin(a) * r0,
      pivX + Math.cos(a) * r1, pivY + Math.sin(a) * r1,
      K, isMajor ? 1.8 : 1.2
    );
  }
  // Crisp miniature pixel "VU" emblem centered inside dial
  const vu = [
    "X...X.X..X",
    "X...X.X..X",
    "X...X.X..X",
    ".X.X..X..X",
    ".X.X..X..X",
    "..X....XX."
  ];
  for (let j = 0; j < vu.length; j++) {
    for (let i = 0; i < vu[j].length; i++) {
      if (vu[j][i] === "X") {
        putTo(base, 68 + i * 2, 74 + j * 2, K);
        putTo(base, 69 + i * 2, 74 + j * 2, K);
        putTo(base, 68 + i * 2, 75 + j * 2, K);
        putTo(base, 69 + i * 2, 75 + j * 2, K);
      }
    }
  }

  // 5. Lower front panel bezel rivets, screw & zero-trim dial
  for (const sx of [25, 131]) {
    for (const sy of [40, 108]) {
      discTo(base, sx, sy, 3.0, K);
      putTo(base, sx - 1, sy - 1, W);
      putTo(base, sx, sy, W);
    }
  }
  // Bottom panel divider line
  strokeTo(base, 26, 102, 130, 102, K, 1.5);
  strokeTo(base, 26, 103.5, 130, 103.5, W, 1.0);

  // Center black calibration screw knob
  discTo(base, 78, 113, 6.2, K);
  discTo(base, 78, 113, 4.0, W);
  strokeTo(base, 74, 113, 82, 113, K, 1.8);

  // Pivot cap semicircle resting along bottom lip of dial
  discTo(base, pivX, wY1 + 2, 9, K);
  discTo(base, pivX, wY1 + 2, 6, W);
  discTo(base, pivX, wY1 + 2, 2.5, K);

  function drawLed(cx, cy, lit) {
    discTo(buf, cx, cy, 4.8, K);
    if (lit) {
      discTo(buf, cx, cy, 3.1, W);
      // Tiny sparkle glow ticks around lit LED
      putTo(buf, cx, cy - 7, W);
      putTo(buf, cx - 7, cy, W);
      putTo(buf, cx + 7, cy, W);
    } else {
      for (let y = cy - 3; y <= cy + 3; y++) {
        for (let x = cx - 3; x <= cx + 3; x++) {
          if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 9) {
            putTo(buf, x, y, bayer(x, y) < 0.62 ? K : W);
          }
        }
      }
      putTo(buf, cx - 1, cy - 1, W);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);

    // Lively musical VU needle bounce!
    const ph = (t / 48) * Math.PI * 2;
    const bounce =
      0.52 * Math.sin(ph * 2) +
      0.34 * Math.sin(ph * 5 + 0.7) +
      0.18 * Math.cos(ph * 3 - 0.5);
    const val = clamp(bounce * 1.15, -0.92, 0.96);
    const a = -Math.PI * 0.5 + val * 0.85;

    // Subtle trailing echo tick when moving swiftly
    const prevPh = ((t - 1) / 48) * Math.PI * 2;
    const prevBounce =
      0.52 * Math.sin(prevPh * 2) +
      0.34 * Math.sin(prevPh * 5 + 0.7) +
      0.18 * Math.cos(prevPh * 3 - 0.5);
    const aPrev = -Math.PI * 0.5 + clamp(prevBounce * 1.15, -0.92, 0.96) * 0.85;
    if (Math.abs(a - aPrev) > 0.06) {
      for (let r = 18; r <= 47; r += 4) {
        const px = pivX + Math.cos(aPrev) * r;
        const py = pivY + Math.sin(aPrev) * r;
        if (py > wY0 + 2 && py < wY1 - 2) putTo(buf, px, py, K);
      }
    }

    // Crisp dark pivoting VU needle (clipped neatly inside dial!)
    const nLen = 50;
    const nx = pivX + Math.cos(a) * nLen;
    const ny = pivY + Math.sin(a) * nLen;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = pivX + (nx - pivX) * u;
      const py = pivY + (ny - pivY) * u;
      if (py >= wY0 + 1 && py <= wY1 - 1) {
        discTo(buf, px, py, u < 0.35 ? 1.5 : 0.95, K);
      }
    }
    // Re-draw pivot cap cleanly on top of needle base
    discTo(buf, pivX, wY1 + 2, 8, K);
    discTo(buf, pivX, wY1 + 2, 5.2, W);
    discTo(buf, pivX, wY1 + 2, 2.2, K);

    // Left power/signal LED (steady bright pulse), right overload peak LED!
    drawLed(42, 113, true);
    drawLed(114, 113, val > 0.38);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return analog_vu_meter_box_mono;
},
function(){
const vintage_street_clock_mono = (() => {
  // 街角の白い双面柱時計　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function putTo(dst, x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    dst[iy * S + ix] = col;
  }
  function discTo(dst, cx, cy, r, col) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) putTo(dst, x, y, col);
      }
    }
  }
  function strokeTo(dst, x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (w <= 1.2) putTo(dst, x, y, col);
      else discTo(dst, x, y, r, col);
    }
  }

  const cx = 78;

  // Bake static ornate cast-iron pedestal street clock (y: 14..141 -> 127px = 81.4%!)
  // Helper: cast-iron horizontal cylinder band
  function ironBand(y0, y1, hw0, hw1) {
    for (let y = y0; y <= y1; y++) {
      const v = (y - y0) / Math.max(1, y1 - y0);
      const hw = hw0 + (hw1 - hw0) * v;
      for (let x = Math.floor(cx - hw - 2); x <= Math.ceil(cx + hw + 2); x++) {
        const ax = Math.abs(x - cx);
        if (ax > hw + 1.5) continue;
        if (ax > hw - 1.2 || y === y0 || y === y1) {
          putTo(base, x, y, K);
          continue;
        }
        const nx = (x - cx) / Math.max(1, hw);
        let ink = 0.72 + Math.max(0, nx * 0.24);
        // Glossy vertical cast-iron highlight ridge on left
        if (nx > -0.68 && nx < -0.35) ink = 0.14;
        if (v < 0.2) ink *= 0.45;
        if (Math.abs(nx) < 0.14 && ((y & 1) === 0)) ink -= 0.18;
        putTo(base, x, y, bayer(x, y) < ink ? K : W);
      }
    }
  }

  // 1. Wide stepped octagonal pedestal base
  ironBand(133, 141, 30, 34);
  ironBand(126, 133, 21, 29);
  ironBand(121, 126, 16, 21);

  // 2. Fluted cast-iron column with decorative waist collar
  ironBand(89, 121, 12, 16);
  // Crisp vertical flutes & specular gleam carved down column
  for (let y = 92; y <= 119; y++) {
    putTo(base, cx - 7, y, W);
    putTo(base, cx - 6, y, W);
    putTo(base, cx - 2, y, W);
    putTo(base, cx + 2, y, K);
    putTo(base, cx + 7, y, K);
  }
  // Ornate central collar molding
  ironBand(84, 89, 17, 15);
  ironBand(78, 84, 12, 14);

  // 3. Ornate wrought-iron S-scroll bracket arms flanking clock drum
  function scrollArm(dir) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const sx = cx + dir * (13 + Math.sin(u * Math.PI * 1.15) * 24 + (u > 0.75 ? (u - 0.75) * 20 : 0));
      const sy = 90 - u * 35;
      pts.push([sx, sy]);
    }
    for (let i = 1; i < pts.length; i++) {
      strokeTo(base, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], K, 5.2);
    }
    for (let i = 1; i < pts.length; i++) {
      const col = (i % 3 === 0) ? K : W;
      if (dir < 0 || i < 16) strokeTo(base, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, 1.8);
    }
    // Cute iron spiral curl at mid-scroll
    discTo(base, cx + dir * 34, 70, 5.2, K);
    discTo(base, cx + dir * 34, 70, 2.5, W);
    discTo(base, cx + dir * 34, 70, 1.2, K);
  }
  scrollArm(-1);
  scrollArm(1);

  // 4. Ornate pointed spire finial rising sharply above clock drum
  ironBand(21, 27, 6, 11);
  strokeTo(base, cx, 11, cx, 23, K, 3.8);
  strokeTo(base, cx - 0.8, 13, cx - 0.8, 22, W, 1.3);
  strokeTo(base, cx, 11, cx - 3, 16, K, 2.2);
  strokeTo(base, cx, 11, cx + 3, 16, K, 2.2);
  strokeTo(base, cx - 6, 20, cx + 6, 20, K, 2.0);
  putTo(base, cx - 5, 19, W);
  putTo(base, cx + 5, 19, W);

  // 5. Large circular cast-iron clock housing drum + crisp snowy-white face!
  const clockY = 53;
  const rOut = 29;
  const rDial = 21.5;
  for (let y = clockY - rOut - 3; y <= clockY + rOut + 3; y++) {
    for (let x = cx - rOut - 3; x <= cx + rOut + 3; x++) {
      const dx = x - cx, dy = y - clockY;
      const d = Math.hypot(dx, dy);
      if (d > rOut + 1.5) continue;
      if (d > rOut - 2.0) {
        putTo(base, x, y, K);
        continue;
      }
      // Thick ornate black cast-iron bezel ring
      if (d > rDial) {
        const ang = Math.atan2(dy, dx);
        let ink = 0.72 + Math.max(0, (dx / rOut) * 0.22) + Math.max(0, (dy / rOut) * 0.16);
        // Glossy metallic curved specular ribbon upper-left
        if (d > rDial + 2.5 && d < rOut - 3.5 && ang < -1.1 && ang > -2.65) ink = 0.06;
        // Inner bright bevel lip framing dial
        if (d < rDial + 2.0) ink = (dy < 0 && dx < 0) ? 0.14 : 0.90;
        putTo(base, x, y, bayer(x, y) < ink ? K : W);
        continue;
      }
      // Clean snowy white clock dial face with subtle inner edge shadow
      const rad = d / rDial;
      let ink = rad > 0.86 ? (rad - 0.86) * 2.2 : 0.0;
      if (dy < -10 && rad > 0.72) ink += 0.14;
      putTo(base, x, y, bayer(x, y) < ink ? K : W);
    }
  }

  // Slight back-rim thickness peeking on far right side (hinting double-sided drum!)
  for (let y = clockY - 24; y <= clockY + 24; y++) {
    const dy = y - clockY;
    const ox = Math.round(cx + Math.sqrt(Math.max(0, 29 * 29 - dy * dy)));
    for (let k = 1; k <= 4; k++) {
      if (k === 4) putTo(base, ox + k, y, K);
      else putTo(base, ox + k, y, bayer(ox + k, y) < 0.78 ? K : W);
    }
  }

  // Crisp 12-hour dial tick marks (bold cardinal bars at 12, 3, 6, 9)
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI * 0.5;
    const card = (h % 3 === 0);
    const r0 = card ? rDial - 6.8 : rDial - 4.4;
    const r1 = rDial - 1.5;
    strokeTo(base,
      cx + Math.cos(a) * r0, clockY + Math.sin(a) * r0,
      cx + Math.cos(a) * r1, clockY + Math.sin(a) * r1,
      K, card ? 2.4 : 1.5
    );
  }

  function star(cxS, cyS, r) {
    if (r < 2) return;
    const ri = Math.round(r);
    for (let d = -ri - 1; d <= ri + 1; d++) {
      putTo(buf, cxS + d, cyS - 1, K);
      putTo(buf, cxS + d, cyS + 1, K);
      putTo(buf, cxS - 1, cyS + d, K);
      putTo(buf, cxS + 1, cyS + d, K);
    }
    for (let d = -ri; d <= ri; d++) {
      putTo(buf, cxS + d, cyS, W);
      putTo(buf, cxS, cyS + d, W);
    }
  }

  function pulse(t, a, b, c, d) {
    const v = Math.min((t - a) / (b - a), (d - t) / (d - c));
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);

    // Animated clock hands ticking briskly forward around the white dial
    const minAng = -Math.PI * 0.5 + (t / 48) * Math.PI * 2;
    const hrAng = -Math.PI * 0.5 + ((t / 48) + 2) / 12 * Math.PI * 2;

    // Hour hand (short & bold)
    strokeTo(buf, cx, clockY, cx + Math.cos(hrAng) * 10.5, clockY + Math.sin(hrAng) * 10.5, K, 2.8);
    // Minute hand (long & crisp)
    strokeTo(buf, cx, clockY, cx + Math.cos(minAng) * 15.8, clockY + Math.sin(minAng) * 15.8, K, 1.9);
    // Center brass pin boss
    discTo(buf, cx, clockY, 2.6, K);
    putTo(buf, cx - 1, clockY - 1, W);

    // Twinkling finial crown sparkles
    const r1 = 8 * pulse(t, 0, 5, 9, 15) + 8 * pulse(t, 24, 29, 33, 39);
    const r2 = 7 * pulse(t, 12, 17, 21, 27);
    if (r1 >= 2) star(95, 19, r1);
    if (r2 >= 2) star(60, 22, r2);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_street_clock_mono;
},
function(){
const autumn_ginkgo_avenue_mono = (() => {
  // 黄金の銀杏並木と石の小道　12fps・48コマ
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);
  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function putTo(dst, x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 3 || iy < 3 || ix > S - 4 || iy > S - 4) return;
    dst[iy * S + ix] = col;
  }

  // Build rounded badge silhouette mask for the scenic ginkgo avenue (126px wide x 114px tall)
  const mask = new Uint8Array(S * S);
  const puffs = [
    [78, 49, 32],
    [47, 57, 29],
    [109, 57, 29],
    [39, 82, 23],
    [117, 82, 23],
    [43, 107, 25],
    [113, 107, 25],
    [78, 109, 32]
  ];
  for (let y = 16; y <= 140; y++) {
    for (let x = 14; x <= 142; x++) {
      let inside = false;
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        const dx = x - p[0], dy = y - p[1];
        if (dx * dx + dy * dy <= p[2] * p[2]) {
          inside = true;
          break;
        }
      }
      // Solid flattened base ground band filling lower vignette
      if (y >= 88 && y <= 134 && x >= 22 && x <= 134) {
        if (y <= 122 || Math.hypot((x - 78) / 56, (y - 118) / 17) <= 1.0) inside = true;
      }
      if (inside) mask[y * S + x] = 1;
    }
  }

  // Fill sky, receding cobblestone path, flanking golden leaf carpets, dark trunks, and golden canopy
  for (let y = 16; y <= 140; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * S + x;
      if (!mask[idx]) continue;

      // Crisp 2.5px outer ink border framing entire avenue vignette
      let isBorder = false;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= S || ny >= S || !mask[ny * S + nx]) {
              isBorder = true;
              break;
            }
          }
        }
        if (isBorder) break;
      }
      if (isBorder) {
        base[idx] = K;
        continue;
      }

      // Luminous bright sky behind vanishing corridor
      const dxC = x - 78;
      const dyV = y - 78;
      let ink = clamp(Math.hypot(dxC * 0.012, (y - 72) * 0.014) * 0.14, 0, 0.22);

      // Receding perspective cobblestone lane (y: 78..134)
      if (y >= 78) {
        const u = (y - 78) / 56;
        const pathHW = 8 + u * 24;
        if (Math.abs(dxC) <= pathHW) {
          // Stepped perspective stone slabs!
          const row = Math.floor(Math.pow(u, 0.65) * 8);
          const rowV = Math.pow(u, 0.65) * 8 - row;
          const colShift = (row & 1) * 0.5;
          const colVal = ((dxC / Math.max(1, pathHW)) * 2.5 + 3.0 + colShift);
          const colF = colVal - Math.floor(colVal);
          const mortar = rowV < 0.16 || colF < 0.11 || Math.abs(Math.abs(dxC) - pathHW) < 2.2;
          if (mortar) {
            ink = 0.88;
          } else {
            ink = 0.18 + (hash(row, Math.floor(colVal)) * 0.24) + u * 0.14;
            if (rowV < 0.3) ink *= 0.4; // sunlit front stone edge
          }
        } else {
          // Carpet of fallen golden ginkgo leaves flanking both sides of stone path
          const fan = Math.sin(x * 0.42 + y * 0.21) * Math.cos(y * 0.38 - x * 0.19);
          ink = 0.14 + Math.max(0, fan * 0.36) + (Math.abs(dxC) > pathHW + 18 ? 0.18 : 0);
          if (Math.abs(Math.abs(dxC) - (pathHW + 2.5)) < 1.8) ink = 0.72;
          // Darker earth strip right beneath bottom foreground curb
          if (y > 125) ink = Math.max(ink, 0.56 + (y - 125) * 0.04);
        }
      }

      base[idx] = bayer(x, y) < ink ? K : W;
    }
  }

  // Draw receding pairs of dark-barked ginkgo tree trunks symmetrically lining the path!
  function drawTrunk(xCenter, wTop, wBot, yTop, yBot, side) {
    for (let y = yTop; y <= yBot; y++) {
      const u = (y - yTop) / Math.max(1, yBot - yTop);
      const hw = wTop + (wBot - wTop) * Math.pow(u, 1.3);
      for (let x = Math.floor(xCenter - hw - 1); x <= Math.ceil(xCenter + hw + 1); x++) {
        if (!mask[y * S + x]) continue;
        const ax = Math.abs(x - xCenter);
        if (ax > hw + 1) continue;
        if (ax > hw - 1.3) {
          putTo(base, x, y, K);
          continue;
        }
        // Rich dark vertical engraved bark grooves with pale golden rim facing the bright path!
        const nx = (x - xCenter) / Math.max(1, hw);
        const litEdge = side < 0 ? nx > 0.45 : nx < -0.45;
        let ink = litEdge ? 0.26 : 0.76 + (Math.sin(x * 1.45 + y * 0.12) > 0.4 ? 0.18 : -0.1);
        if (u > 0.85) ink += 0.12;
        putTo(base, x, y, bayer(x, y) < ink ? K : W);
      }
    }
  }
  // Distant inner pair
  drawTrunk(60, 2.2, 3.8, 66, 98, -1);
  drawTrunk(96, 2.2, 3.8, 66, 98, 1);
  // Middle pair
  drawTrunk(47, 3.2, 5.5, 62, 108, -1);
  drawTrunk(109, 3.2, 5.5, 62, 108, 1);
  // Foreground bold trunks
  drawTrunk(34, 4.5, 7.2, 58, 121, -1);
  drawTrunk(122, 4.5, 7.2, 58, 121, 1);

  // Lush layered golden ginkgo canopies framing the avenue ceiling!
  const clusters = [
    [78, 39, 24, 16, 0.08],
    [52, 47, 24, 19, 0.16],
    [104, 47, 24, 19, 0.16],
    [35, 62, 18, 17, 0.24],
    [121, 62, 18, 17, 0.24],
    [60, 58, 17, 13, 0.12],
    [96, 58, 17, 13, 0.12]
  ];
  for (let c = 0; c < clusters.length; c++) {
    const [ccx, ccy, crx, cry, baseInk] = clusters[c];
    for (let y = Math.floor(ccy - cry - 2); y <= Math.ceil(ccy + cry + 2); y++) {
      for (let x = Math.floor(ccx - crx - 2); x <= Math.ceil(ccx + crx + 2); x++) {
        if (!mask[y * S + x]) continue;
        const nx = (x - ccx) / crx;
        const ny = (y - ccy) / cry;
        const ang = Math.atan2(ny, nx);
        // Scalloped fan-leaf edge contour
        const scallop = Math.sin(ang * 9 + c) * 0.09;
        const d = Math.hypot(nx, ny) + scallop;
        if (d > 1.0) continue;
        // Crisp dark lower underside edge for fluffy layered canopy depth!
        if (d > 0.87 && ny > -0.15) {
          putTo(base, x, y, K);
          continue;
        }
        // Bright airy golden ginkgo leaves (light stipple with delicate fan-shaped leaf outlines!)
        let ink = baseInk + Math.max(0, ny * 0.28) + (d > 0.72 ? 0.14 : 0);
        const fanTex = Math.sin(x * 0.45 + y * 0.30) + Math.cos(x * 0.30 - y * 0.45);
        if (fanTex < -1.05) ink += 0.34;
        if (ny < -0.35) ink *= 0.28;
        putTo(base, x, y, bayer(x, y) < ink ? K : W);
      }
    }
  }

  // Stamp crisp decorative engraved fan-leaf accents across upper canopy crowns so "ginkgo!" reads unmistakably
  const crownFans = [
    [70, 34], [86, 36], [56, 40], [100, 40],
    [45, 51], [111, 51], [77, 45], [37, 61], [119, 61],
    [52, 122], [103, 121], [44, 114], [112, 115]
  ];
  for (let i = 0; i < crownFans.length; i++) {
    const fx = crownFans[i][0], fy = crownFans[i][1];
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (!mask[(fy + dy) * S + (fx + dx)]) continue;
        if (dy >= -2 && dy <= 2 && Math.abs(dx) <= (dy + 3.2) * 0.78) {
          const edge = (dy === -2 || dy === 2 || Math.abs(dx) >= (dy + 2.2) * 0.74);
          putTo(base, fx + dx, fy + dy, edge ? K : W);
        }
      }
    }
  }

  // Draw one crisp tiny falling fan-shaped ginkgo leaf (white bright fan + dark ink border)
  function drawFanLeaf(lx, ly, tilt) {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        // Fan triangle silhouette
        const rx = dx * c + dy * s;
        const ry = -dx * s + dy * c;
        if (ry >= -3 && ry <= 3 && Math.abs(rx) <= (ry + 3.8) * 0.85) {
          const edge = (ry === -3 || ry === 3 || Math.abs(rx) >= (ry + 2.8) * 0.82);
          putTo(buf, lx + dx, ly + dy, edge ? K : W);
        }
      }
    }
  }

  const leaves = [
    { x: 64, phase: 0, speed: 1, sway: 6 },
    { x: 89, phase: 10, speed: 1, sway: 7 },
    { x: 75, phase: 22, speed: 1, sway: 8 },
    { x: 54, phase: 31, speed: 1, sway: 5 },
    { x: 101, phase: 40, speed: 1, sway: 6 },
    { x: 82, phase: 16, speed: 1, sway: 5 }
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);

    // Gently drifting fan-shaped ginkgo leaves descending smoothly through light corridor
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      const u = ((t + lf.phase) % 48) / 48;
      const ly = 56 + u * 68;
      const lx = lf.x + Math.sin(u * Math.PI * 2 + i) * lf.sway;
      const tilt = Math.sin(u * Math.PI * 4 + i * 1.3) * 0.85;
      if (mask[Math.round(ly) * S + Math.round(lx)]) drawFanLeaf(lx, ly, tilt);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return autumn_ginkgo_avenue_mono;
}
]);
