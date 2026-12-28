window.pixelBatch("6601-mono",[
function(){
const winking_freckle_face_mono = (() => {
  // そばかすのウインク顔 12fps・48コマ
  const W = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(W * W);
  const scratch = new Uint32Array(W * W);

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const dither = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  let bx0 = W, by0 = W, bx1 = -1, by1 = -1;
  let target = layer;
  function dot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 3 || iy < 3 || ix > W - 4 || iy > W - 4) return;
    const v = typeof c === "function" ? c(ix, iy) : c;
    if (!v) return;
    target[iy * W + ix] = v;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }

  function fillEllipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy <= 1.0) dot(x, y, c);
      }
    }
  }

  function strokeSeg(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (r <= 0.6) dot(Math.round(px), Math.round(py), c);
      else fillEllipse(px, py, r, r, c);
    }
  }

  function strokeCurve(cx, cy, rx, ry, a0, a1, r, c) {
    const steps = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    let px = cx + Math.cos(a0) * rx;
    let py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      const nx = cx + Math.cos(a) * rx;
      const ny = cy + Math.sin(a) * ry;
      strokeSeg(px, py, nx, ny, r, c);
      px = nx; py = ny;
    }
  }

  function fillPoly(pts, c) {
    let minY = W, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const y0 = Math.max(3, Math.floor(minY));
    const y1 = Math.min(W - 4, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xA = Math.round(xs[k]), xB = Math.round(xs[k + 1]);
        for (let x = xA; x <= xB; x++) dot(x, y, c);
      }
    }
  }

  function stamped(drawFn, outline = 2) {
    target = scratch;
    bx0 = W; by0 = W; bx1 = -1; by1 = -1;
    drawFn();
    target = layer;
    if (bx1 < bx0) return;
    const xStart = Math.max(3, bx0 - outline);
    const xEnd = Math.min(W - 4, bx1 + outline);
    const yStart = Math.max(3, by0 - outline);
    const yEnd = Math.min(W - 4, by1 + outline);
    const r2 = outline * outline + 0.3;
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * W + x;
        if (scratch[idx]) { layer[idx] = scratch[idx]; continue; }
        let hit = false;
        for (let dy = -outline; dy <= outline && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= W) continue;
          for (let dx = -outline; dx <= outline; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < W && scratch[ny * W + nx]) { hit = true; break; }
          }
        }
        if (hit) layer[idx] = INK;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(W - 1, by1); y++) {
      scratch.fill(0, y * W + Math.max(0, bx0), y * W + Math.min(W, bx1 + 1));
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const ir = Math.round(r);
    stamped(() => {
      for (let i = -ir; i <= ir; i++) {
        dot(cx + i, cy, PAPER);
        dot(cx, cy + i, PAPER);
      }
      const c = Math.max(1, Math.floor(ir * 0.32));
      for (let dy = -c; dy <= c; dy++) {
        for (let dx = -c; dx <= c; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= c + 1) dot(cx + dx, cy + dy, PAPER);
        }
      }
    }, 2);
  }

  function renderHead(t) {
    const phase = (t / 48) * Math.PI * 2;
    const hop = Math.round(Math.sin(phase) * 2.5 - Math.cos(phase * 2) * 1.0);
    const cy = 83 + hop;
    const cx = 79;

    // Ears
    for (const side of [-1, 1]) {
      const ex = cx + side * 54;
      const ey = cy + 2;
      stamped(() => {
        fillEllipse(ex, ey, 9.5, 13.5, (x, y) => {
          const u = (x - ex) / 9.5, v = (y - ey) / 13.5;
          const shade = clamp(0.18 + v * 0.36 + (side < 0 ? -u * 0.1 : u * 0.32), 0, 0.72);
          return dither(x, y) < shade ? INK : PAPER;
        });
      }, 3);
      strokeCurve(ex - side * 1, ey + 1, 4.5, 6.5, side < 0 ? 1.8 : -1.2, side < 0 ? 4.4 : 1.4, 1.0, INK);
      dot(ex - side * 1, ey + 1, INK);
    }

    // Round face base
    stamped(() => {
      fillEllipse(cx, cy, 55, 50, (x, y) => {
        const u = (x - cx) / 55;
        const v = (y - cy) / 50;
        const r = Math.hypot(u, v);
        // Bright porcelain skin with woodcut rim shading lower-right
        let tone = 0;
        if (r > 0.62) {
          const rim = clamp((r - 0.62) / 0.38, 0, 1);
          const dir = clamp(u * 0.52 + v * 0.72 + 0.16, 0, 1);
          tone = rim * rim * (0.10 + 0.44 * dir);
        }
        // Soft forehead shadow cast by bangs
        if (y < cy - 16 && v < -0.3) {
          tone = Math.max(tone, 0.22 * clamp((cy - 16 - y) / 14, 0, 1));
        }
        // Subtle chin contour stipple
        if (v > 0.78 && Math.abs(u) < 0.48) {
          tone = Math.max(tone, 0.18 + (v - 0.78) * 1.4);
        }
        return dither(x, y) < tone ? INK : PAPER;
      });
    }, 3);

    // Engraving hair cap & bangs (layered locks with woodcut strand lines)
    stamped(() => {
      const bangs = [
        [24, cy - 10], [27, cy - 28], [38, cy - 42], [58, cy - 51],
        [79, cy - 53], [100, cy - 51], [120, cy - 41], [131, cy - 27],
        [134, cy - 9], [127, cy - 15], [120, cy - 25], [112, cy - 16],
        [103, cy - 27], [93, cy - 14], [81, cy - 28], [72, cy - 16],
        [63, cy - 28], [52, cy - 15], [43, cy - 24], [34, cy - 13]
      ];
      fillPoly(bangs, (x, y) => {
        const u = (x - cx) / 56;
        const v = (y - (cy - 34)) / 24;
        // Strand direction curves radially from crown
        const ang = Math.atan2(y - (cy - 54), x - (cx - 6));
        const strand = ((ang * 22) % 1 + 1) % 1;
        let density = 0.56 + v * 0.22 + u * 0.18;
        // Glossy sunlit crown band across upper-left hair
        const arcDist = Math.abs(Math.hypot((x - (cx - 8)) / 42, (y - (cy - 22)) / 24) - 0.72);
        if (arcDist < 0.13 && x < cx + 22 && y < cy - 26) density -= 0.48;
        else if (arcDist < 0.22 && x < cx + 26 && y < cy - 24) density -= 0.2;
        if (strand < 0.18) density += 0.34;
        else if (strand > 0.85 && density < 0.55) density -= 0.25;
        return dither(x, y) < clamp(density, 0.06, 0.90) ? INK : PAPER;
      });
    }, 3);

    // Extra cute top hair cowlick tuft
    stamped(() => {
      const tuft = [[74, cy - 51], [81, cy - 61], [88, cy - 54], [94, cy - 57], [92, cy - 49]];
      fillPoly(tuft, (x, y) => (dither(x, y) < 0.52 ? INK : PAPER));
    }, 2);

    // Rosy cheek blush hatching + crisp freckles
    const blushBoost = 0.5 + 0.5 * Math.sin(phase - 0.4);
    const lCheekX = cx - 34, rCheekX = cx + 34, cheekY = cy + 12;
    for (const bx of [lCheekX, rCheekX]) {
      // Oval soft stippled blush contour
      fillEllipse(bx, cheekY, 13, 8, (x, y) => {
        const dx = (x - bx) / 13, dy = (y - cheekY) / 8;
        const dist = dx * dx + dy * dy;
        if (dist > 0.98) return 0;
        const diag = ((x + y) % 5 + 5) % 5;
        if (diag === 0 && dist < 0.72 + blushBoost * 0.16) return INK;
        return dither(x, y) < 0.10 * (1 - dist) ? INK : 0;
      });
    }
    // Signature dark ink freckles scattered organically across cheeks & nose bridge
    const freckleSpots = [
      [-40, 8], [-34, 11], [-27, 8], [-31, 16], [-38, 15],
      [27, 8], [34, 11], [40, 8], [31, 16], [38, 15],
      [-7, 6], [0, 5], [7, 7], [-3, 9], [4, 9]
    ];
    for (const [fx, fy] of freckleSpots) {
      const sx = cx + fx, sy = cy + fy;
      fillEllipse(sx, sy, 1.35, 1.2, INK);
    }

    // Left eye (wide cheerful glossy eye)
    const lx = cx - 22, ly = cy - 4;
    // Eyebrow
    strokeCurve(lx - 1, ly - 17, 13, 5, 3.6, 5.7, 1.8, INK);
    // Crisp eye sclera & upper lash
    stamped(() => {
      fillEllipse(lx, ly, 12.5, 14.5, PAPER);
    }, 2);
    strokeCurve(lx - 1, ly - 1, 13.5, 15, 3.25, 6.15, 2.3, INK);
    // Eye corner flick
    strokeSeg(lx - 14, ly - 3, lx - 17, ly - 7, 1.3, INK);
    // Shaded glossy iris
    fillEllipse(lx + 1, ly + 1.5, 8.2, 10.2, (x, y) => {
      const u = (x - (lx + 1)) / 8.2, v = (y - (ly + 1.5)) / 10.2;
      if (u * u + v * v < 0.25) return INK;
      // Bright lower crescent rim inside iris
      if (v > 0.32 && u * u + v * v < 0.78) return dither(x, y) < 0.22 ? INK : PAPER;
      return dither(x, y) < 0.85 ? INK : PAPER;
    });
    // Specular white highlight dots
    fillEllipse(lx - 2.5, ly - 3, 3.3, 3.6, PAPER);
    fillEllipse(lx + 4.5, ly + 4.5, 1.8, 1.8, PAPER);

    // Right eye (playful wink!)
    const rx = cx + 22, ry = cy - 3;
    const winkPulse = Math.max(0, Math.sin(phase));
    const winkShift = Math.round(winkPulse * 2);
    // Raised brow
    strokeCurve(rx + 1, ry - 18 - winkShift, 13, 5.5, 3.65, 5.7, 1.8, INK);
    // Chevron wink lash `>`
    strokeSeg(rx - 10, ry - 1 + winkShift, rx + 10, ry - 7 + winkShift, 2.1, INK);
    strokeSeg(rx - 10, ry + 1 + winkShift, rx + 11, ry + 6 + winkShift, 2.1, INK);
    strokeSeg(rx - 12, ry, rx - 9, ry - 1 + winkShift, 1.8, INK);
    // Cute lash flicks at outer corner
    strokeSeg(rx + 11, ry + 5 + winkShift, rx + 15, ry + 3 + winkShift, 1.2, INK);
    strokeSeg(rx + 10, ry - 6 + winkShift, rx + 14, ry - 9 + winkShift, 1.2, INK);

    // Button nose
    strokeCurve(cx, cy + 4, 3.5, 2.5, 0.2, 2.9, 1.1, INK);
    dot(cx + 2, cy + 5, INK);

    // Happy wide smiling mouth with white teeth & shaded tongue
    const my = cy + 19;
    const openAmt = 17 + Math.round(Math.sin(phase) * 2.5);
    const mouthTop = [];
    const mouthBot = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 10 - 1;
      const k = 1 - u * u;
      mouthTop.push([cx + u * 23, my + k * 3]);
      mouthBot.push([cx + u * 23, my + k * openAmt]);
    }
    stamped(() => {
      fillPoly(mouthTop.concat(mouthBot.slice().reverse()), INK);
      // Curved tooth strip at top
      const tBot = mouthTop.slice(2, 19).map(p => [p[0], p[1] + 5]);
      fillPoly(mouthTop.slice(2, 19).concat(tBot.reverse()), PAPER);
      // Tongue bulge shaded with fine Bayer grain
      fillEllipse(cx + 1, my + openAmt - 4.5, 11.5, 6.2, (x, y) => {
        const v = (y - (my + openAmt - 8)) / 9;
        return dither(x, y) < clamp(0.18 + v * 0.28, 0.14, 0.48) ? INK : PAPER;
      });
    }, 2);
    // Crisp tongue center crease & dimple corners
    strokeSeg(cx + 1, my + openAmt - 9, cx + 1, my + openAmt - 2, 0.7, INK);
    strokeCurve(cx - 25, my - 1, 4, 4, 2.0, 3.8, 1.2, INK);
    strokeCurve(cx + 25, my - 1, 4, 4, -0.6, 1.2, 1.2, INK);

    // Sparkles matching top-left star from motif plus playful lower-right pop
    const sp1 = Math.max(0, Math.sin(phase - 0.3));
    const sp2 = Math.max(0, Math.sin(phase + 2.5));
    if (sp1 > 0.2) drawSparkle(24, 30 - Math.round(sp1 * 3), 4 + sp1 * 7.5);
    if (sp2 > 0.25) drawSparkle(133, 120, 3 + sp2 * 5.5);
    if (Math.sin(phase + 1.1) > 0.55) drawSparkle(136, 36, 4.5);
  }

  return function(frame = 0) {
    layer.fill(0);
    renderHead(((frame % 48) + 48) % 48);
    out.set(layer);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return winking_freckle_face_mono;
},
function(){
const ear_thermometer_gun_mono = (() => {
  // ピッと測る赤外線耳体温計 12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const P = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const pixels = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const thr = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function sdCapsule(px, py, ax, ay, bx, by, ra, rb) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    const r = ra + (rb - ra) * t;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t)) - r;
  }

  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  // Smooth signed distance field for ergonomic handheld ear thermometer gun facing right
  function gunSDF(x, y) {
    const dHead = sdCapsule(x, y, 48, 56, 76, 55, 29, 25);
    const dGrip = sdCapsule(x, y, 60, 74, 48, 124, 23, 18);
    const dNeck = sdCapsule(x, y, 74, 57, 108, 56, 17, 9);
    const dBelly = Math.hypot((x - 56) * 0.85, y - 66) - 24;
    let d = smin(dHead, dGrip, 11);
    d = smin(d, dBelly, 10);
    d = smin(d, dNeck, 8);
    return d;
  }

  function plot(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) arr[iy * S + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(arr, x, y, c);
      }
    }
  }

  function drawLine(arr, x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      disc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, c);
    }
  }

  // Bake static body into `base`
  for (let y = 16; y < 148; y++) {
    for (let x = 14; x < 126; x++) {
      const d = gunSDF(x, y);
      if (d > 0.5) continue;
      const idx = y * S + x;
      if (d > -2.8) {
        base[idx] = K;
        continue;
      }
      // Probe snout sleeve section on right
      if (x >= 94 && Math.abs(y - 56) < 16) {
        const dy = y - 56;
        if (x >= 109) {
          // Dark metallic infrared lens tip ring
          const shade = dy > 2 ? 0.86 : dy < -4 ? 0.25 : 0.62;
          base[idx] = thr(x, y) < shade ? K : P;
        } else {
          // Tapered blue-tint-equivalent ribbed probe cone
          const groove = x % 4 === 0 && x < 107;
          const v = (dy + 11) / 22;
          let tone = 0.26 + v * 0.44 + (groove ? 0.28 : 0);
          if (dy < -5 && !groove) tone = 0.08;
          base[idx] = thr(x, y) < clamp(tone, 0, 0.92) ? K : P;
        }
        continue;
      }
      // Crisp collar dividing body and probe cone
      if (x >= 89 && x < 94 && Math.abs(y - 56) < 18) {
        base[idx] = (x === 89 || x === 93) ? K : (y > 58 ? K : P);
        continue;
      }
      // White ergonomic plastic body with smooth woodcut surface shading
      const gx = (gunSDF(x + 1, y) - gunSDF(x - 1, y)) * 0.5;
      const gy = (gunSDF(x, y + 1) - gunSDF(x, y - 1)) * 0.5;
      const nLen = Math.hypot(gx, gy) || 1;
      const nx = gx / nLen, ny = gy / nLen;
      const edgeBand = clamp(1 - (-d) / 15, 0, 1);
      // Light from top-left
      const lit = (-nx * 0.55 - ny * 0.72);
      let tone = 0.03;
      if (lit < 0.25) {
        tone = edgeBand * clamp((0.35 - lit) * 0.68, 0, 0.72);
      }
      // Underside grip curvature shade
      if (y > 88 && x > 52) tone = Math.max(tone, 0.14 + (x - 52) * 0.02 + (y - 88) * 0.008);
      if (y > 122 && d > -10) tone = Math.max(tone, 0.36);
      // Molded seam groove down handle & battery cap line
      const seamD = sdSeg(x, y, 36, 98, 63, 102);
      if (seamD < 0.85) tone = 0.95;
      // Crisp upper-left glossy specular streak
      if (d < -5 && d > -9.5 && y < 44 && x > 32 && x < 72) tone = 0;
      if (d < -4.5 && d > -8.5 && x < 34 && y > 48 && y < 86) tone = 0;
      base[idx] = thr(x, y) < clamp(tone, 0, 0.9) ? K : P;
    }
  }

  // Side probe bezel ring
  for (let y = 44; y <= 68; y++) {
    plot(base, 89, y, K);
    plot(base, 90, y, y < 53 ? P : K);
  }

  // Recessed LCD readout screen frame on upper body (left-facing)
  const sx0 = 33, sy0 = 40, sx1 = 75, sy1 = 62;
  for (let y = sy0 - 3; y <= sy1 + 3; y++) {
    for (let x = sx0 - 3; x <= sx1 + 3; x++) {
      const rx = Math.max(sx0 - x, 0, x - sx1);
      const ry = Math.max(sy0 - y, 0, y - sy1);
      const dist = Math.hypot(rx, ry);
      if (dist > 3.2) continue;
      if (dist > 0.7) base[y * S + x] = K;
      else {
        // Lightly backlit screen surface
        const topRim = y < sy0 + 2 || x < sx0 + 2;
        base[y * S + x] = (topRim && thr(x, y) < 0.35) ? K : (thr(x, y) < 0.08 ? K : P);
      }
    }
  }

  // Top oval power button & lower round scan trigger button
  function drawButton(cx, cy, rx, ry, heavy) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d > 1.32) continue;
        if (d > 0.95) base[y * S + x] = K;
        else {
          const lit = -0.5 * ((x - cx) / rx) - 0.65 * ((y - cy) / ry);
          let tone = heavy ? 0.56 : 0.24;
          if (lit > 0.38) tone -= 0.3;
          else if (lit < -0.25) tone += 0.28;
          base[y * S + x] = thr(x, y) < clamp(tone, 0, 0.88) ? K : P;
        }
      }
    }
  }
  drawButton(41, 79, 5.5, 8.5, true);
  drawButton(57, 89, 7.5, 6.2, false);

  // Small speaker buzzer holes near bottom grip
  for (let i = 0; i < 3; i++) {
    disc(base, 40 + i * 5, 118 + i * 1, 1.3, K);
  }
  // Tiny battery ridge lines along base edge
  for (let i = 0; i < 3; i++) {
    drawLine(base, 36 + i * 3, 131 + i, 44 + i * 3, 133 + i, 0.7, K);
  }

  // Crisp pixel 7-segment digits: 36.5
  const GLYPHS = {
    "3": ["###", "..#", "###", "..#", "###"],
    "6": ["###", "#..", "###", "#.#", "###"],
    "5": ["###", "#..", "###", "..#", "###"],
    ".": ["...", "...", "...", "...", ".#."]
  };
  function drawDigits(arr, text, ox, oy, col) {
    let cx = ox;
    for (const ch of text) {
      const g = GLYPHS[ch];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          if (g[r][c] === "#") {
            for (let dy = 0; dy < 2; dy++) {
              for (let dx = 0; dx < 2; dx++) {
                plot(arr, cx + c * 2 + dx, oy + r * 2 + dy, col);
              }
            }
          }
        }
      }
      cx += ch === "." ? 5 : 9;
    }
  }

  // Infrared wave arc with black-rimmed pure white center for unmistakable 1-bit readability
  function drawWaveArc(arr, cx, cy, rad, span, thick) {
    tmp.fill(0);
    const steps = Math.max(20, Math.ceil(rad * span * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = -span * 0.5 + span * (i / steps);
      disc(tmp, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, thick, P);
    }
    const x0 = Math.max(3, Math.floor(cx + Math.cos(span * 0.5) * rad - thick - 3));
    const x1 = Math.min(S - 4, Math.ceil(cx + rad + thick + 3));
    const y0 = Math.max(3, Math.floor(cy - Math.sin(span * 0.5) * rad - thick - 3));
    const y1 = Math.min(S - 4, Math.ceil(cy + Math.sin(span * 0.5) * rad + thick + 3));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) { arr[idx] = P; continue; }
        if (
          tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S] ||
          tmp[idx - 2] || tmp[idx + 2] || tmp[idx - 2 * S] || tmp[idx + 2 * S]
        ) arr[idx] = K;
      }
    }
  }

  function drawSpark(arr, cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    tmp.fill(0);
    for (let i = -ir; i <= ir; i++) {
      plot(tmp, cx + i, cy, P);
      plot(tmp, cx, cy + i, P);
    }
    plot(tmp, cx - 1, cy - 1, P);
    plot(tmp, cx + 1, cy - 1, P);
    plot(tmp, cx - 1, cy + 1, P);
    plot(tmp, cx + 1, cy + 1, P);
    for (let y = cy - ir - 2; y <= cy + ir + 2; y++) {
      for (let x = cx - ir - 2; x <= cx + ir + 2; x++) {
        if (x < 3 || y < 3 || x > S - 4 || y > S - 4) continue;
        const idx = y * S + x;
        if (tmp[idx]) { arr[idx] = P; continue; }
        if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) arr[idx] = K;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const u = t / 48;
    // Gentle 1px trigger recoil when beep completes
    const shiftY = (t >= 20 && t <= 26) ? -1 : 0;
    if (shiftY === 0) {
      buf.set(base);
    } else {
      buf.fill(0);
      for (let y = 16; y < 146; y++) {
        const dst = (y + shiftY) * S;
        const src = y * S;
        for (let x = 14; x < 126; x++) buf[dst + x] = base[src + x];
      }
    }

    // Crisp `36.5` readout (briefly flashes brighter on beep)
    const blinkOff = t >= 22 && t <= 25;
    if (!blinkOff) {
      drawDigits(buf, "36.5", 37, 46 + shiftY, K);
    }
    // Small ready-beep indicator pixel at upper-right of display
    if (t >= 18 && t <= 36) disc(buf, 69, 44 + shiftY, 1.5, K);

    // Expanding infrared scan arcs shooting right from probe tip
    const ox = 114, oy = 56 + shiftY;
    for (let k = 0; k < 3; k++) {
      const p = (u * 1.0 + k / 3) % 1;
      if (p < 0.04 || p > 0.92) continue;
      const rad = 6 + p * 27;
      const span = 0.85 + p * 0.42;
      const thick = p < 0.62 ? 1.8 : 1.2;
      drawWaveArc(buf, ox, oy, rad, span, thick);
    }

    // Cute beep sparkles when measurement clicks
    if (t >= 19 && t <= 31) {
      const p = Math.sin(((t - 19) / 12) * Math.PI);
      drawSpark(buf, 118, 28, 3 + p * 5);
    }
    if (t >= 24 && t <= 35) {
      const p = Math.sin(((t - 24) / 11) * Math.PI);
      drawSpark(buf, 28, 28, 2.5 + p * 4.5);
    }

    pixels.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ear_thermometer_gun_mono;
},
function(){
const retro_pop_toaster_mono = (() => {
  // 焼きたて食パンのポップトースター 12fps・48コマ
  const N = 156;
  const BLK = 0xff1a1010;
  const WHT = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const view = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint32Array(N * N);
  const mask = new Uint32Array(N * N);

  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (B[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function put(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= N - 4 && iy <= N - 4) arr[iy * N + ix] = c;
  }

  function circle(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(arr, x, y, c);
      }
    }
  }

  function outlineFromMask(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(N - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(N - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * N + x;
        if (mask[idx]) { arr[idx] = mask[idx]; continue; }
        let edge = false;
        for (let dy = -r; dy <= r && !edge; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < N && ny < N && mask[ny * N + nx]) { edge = true; break; }
          }
        }
        if (edge) arr[idx] = BLK;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }

  // Draw one plump slice of toast with woodcut crust & porous crumb texture
  function drawToastSlice(arr, ox, oy, tilt, backSlice) {
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    const hw = 25, hh = 26;
    for (let ly = -hh - 6; ly <= hh + 4; ly++) {
      for (let lx = -hw - 4; lx <= hw + 4; lx++) {
        // Crowned loaf silhouette
        let inside = false;
        if (ly >= -14 && ly <= hh && Math.abs(lx) <= hw - 1) inside = true;
        // Rounded puffy top ears
        const earL = Math.hypot((lx + 11) / 14.5, (ly + 15) / 11.5);
        const earR = Math.hypot((lx - 11) / 14.5, (ly + 15) / 11.5);
        const topDome = Math.hypot(lx / 23, (ly + 13) / 14);
        if (earL <= 1.0 || earR <= 1.0 || topDome <= 1.0) inside = true;
        if (!inside) continue;

        // Detect outer crust margin
        const edgeDist = Math.min(
          hw - 1 - Math.abs(lx),
          (1.0 - Math.min(earL, earR, topDome)) * 13
        );
        const isCrust = edgeDist < 3.4;

        const wx = Math.round(ox + lx * cos - ly * sin);
        const wy = Math.round(oy + lx * sin + ly * cos);
        if (wx < 3 || wy < 3 || wx > N - 4 || wy > N - 4) continue;

        let col = WHT;
        if (isCrust) {
          const hatch = ((lx + ly) % 3 + 3) % 3 === 0;
          col = (dth(wx, wy) < (backSlice ? 0.80 : 0.66) || (hatch && lx > 2)) ? BLK : WHT;
        } else {
          // Soft airy golden toasted crumb with subtle pore dots
          const toast = backSlice ? 0.24 : 0.08 + clamp((ly + 18) / 48, 0, 1) * 0.14 + clamp((lx + 8) / 36, 0, 1) * 0.12;
          const pore = hash(lx >> 1, ly >> 1) > 0.87 && (lx & 1) === 0 && (ly & 1) === 0;
          const butter = !backSlice && Math.hypot((lx + 4) / 10, (ly + 4) / 8) < 0.85;
          if (butter) col = dth(wx, wy) < 0.04 ? BLK : WHT;
          else col = (dth(wx, wy) < toast || pore) ? BLK : WHT;
        }
        mask[wy * N + wx] = col;
      }
    }
    outlineFromMask(arr, ox - 32, oy - 34, ox + 32, oy + 32, 2);
  }

  // Bake static toaster chassis parts into a base array? Wait: lever slides and toast peeks behind slot,
  // so bake rear shell & front shell separately!
  const frontShell = new Uint32Array(N * N);

  function buildFrontShell() {
    // Feet underneath chassis
    for (const fx of [36, 102]) {
      for (let y = 126; y <= 135; y++) {
        for (let x = fx - 9; x <= fx + 9; x++) {
          const d = Math.hypot((x - fx) / 9, (y - 129) / 6);
          if (d <= 1.0) mask[y * N + x] = dth(x, y) < (x > fx + 1 ? 0.72 : 0.36) ? BLK : WHT;
        }
      }
      outlineFromMask(frontShell, fx - 10, 125, fx + 10, 136, 2);
    }

    // Rounded retro mint toaster body (front + curved right side panel)
    const xL = 22, xM = 104, xR = 125;
    const yT = 66, yB = 129;
    for (let y = yT; y <= yB; y++) {
      for (let x = xL; x <= xR; x++) {
        const dxL = Math.max(0, (xL + 16) - x);
        const dxR = Math.max(0, x - (xR - 18));
        const dyT = Math.max(0, (yT + 20) - y);
        const dyB = Math.max(0, y - (yB - 8));
        if (Math.hypot(dxL, dyT) > 18 || Math.hypot(dxR, dyT) > 19) continue;
        if (Math.hypot(dxL, dyB) > 9 || Math.hypot(dxR, dyB) > 9) continue;

        let col = WHT;
        const isSide = x > xM;
        const isBottomPlinth = y > yB - 10;
        const isTopRim = y < yT + 7;

        if (isBottomPlinth) {
          // Dark chrome bottom skirt with crisp specular stripe
          col = (y === yB - 9 || y === yB - 4) ? WHT : (dth(x, y) < (isSide ? 0.85 : 0.62) ? BLK : WHT);
        } else if (isTopRim) {
          // Bright chrome top edge lip curving smoothly
          col = y < yT + 3 ? WHT : (dth(x, y) < 0.25 ? BLK : WHT);
        } else if (isSide) {
          // Rounded shadow side with vertical woodcut engraving lines
          const u = (x - xM) / (xR - xM);
          const vLine = (x % 3 === 0) && u > 0.16;
          const tone = 0.42 + u * 0.34 + (y > 106 ? 0.14 : 0);
          col = (dth(x, y) < tone || (vLine && y > yT + 9)) ? BLK : WHT;
        } else {
          // Classic retro mint front face: crisp airy light-midtone Bayer with bright top-left dome reflection
          const u = (x - xL) / (xM - xL);
          const v = (y - yT) / (yB - yT);
          let tone = 0.10 + u * 0.14 + v * 0.16;
          if (y > yT + 8 && y < yT + 18 && x < xM - 18) tone = 0; // big sunlit enamel glint
          // Subtle retro ribbed chrome bands across front center-right
          if (y === 94 || y === 100 || y === 106) tone = 0.0;
          if (y === 95 || y === 101 || y === 107) tone = 0.78;
          // Darker curved corner crease near side panel
          if (x > xM - 6) tone += (x - (xM - 6)) * 0.09;
          col = dth(x, y) < clamp(tone, 0, 0.90) ? BLK : WHT;
        }
        mask[y * N + x] = col;
      }
    }
    outlineFromMask(frontShell, xL - 1, yT - 1, xR + 1, yB + 1, 3);

    // Side lever slot recess on right face
    for (let y = 78; y <= 112; y++) {
      for (let x = 113; x <= 118; x++) {
        frontShell[y * N + x] = (x === 113 || x === 118 || y === 78 || y === 112) ? BLK : (x === 115 ? BLK : (dth(x, y) < 0.75 ? BLK : WHT));
      }
    }

    // Round ribbed chrome temperature dial knob on front-left
    const dx = 48, dy = 99;
    for (let y = dy - 12; y <= dy + 12; y++) {
      for (let x = dx - 12; x <= dx + 12; x++) {
        const d = Math.hypot(x - dx, y - dy);
        if (d > 11.5) continue;
        let col = WHT;
        if (d > 9.4) col = BLK;
        else if (d > 7.2) col = dth(x, y) < ((y > dy) ? 0.68 : 0.25) ? BLK : WHT;
        else {
          const lit = -0.5 * (x - dx) / 7 - 0.6 * (y - dy) / 7;
          col = dth(x, y) < clamp(0.28 - lit * 0.28, 0.04, 0.62) ? BLK : WHT;
        }
        mask[y * N + x] = col;
      }
    }
    outlineFromMask(frontShell, dx - 13, dy - 13, dx + 13, dy + 13, 1);
    // Dial pointer notch
    circle(frontShell, dx - 3, dy - 3, 1.3, BLK);

    // Small chunky square retro cancel button
    for (let y = 94; y <= 104; y++) {
      for (let x = 70; x <= 82; x++) {
        const rim = x === 70 || x === 82 || y === 94 || y === 104;
        frontShell[y * N + x] = rim ? BLK : dth(x, y) < (y > 99 ? 0.72 : 0.42) ? BLK : WHT;
      }
    }
    // Button top highlight glint
    for (let x = 72; x <= 79; x++) frontShell[96 * N + x] = WHT;

    // Two dark toast slot openings along top deck lip
    for (let y = 63; y <= 67; y++) {
      for (let x = 35; x <= 97; x++) {
        frontShell[y * N + x] = BLK;
      }
    }
  }
  buildFrontShell();

  function drawSteamWisp(arr, baseX, baseY, p, amp) {
    const h = 24;
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const sx = baseX + Math.sin(f * Math.PI * 2 + p * Math.PI * 2) * amp;
      const sy = baseY - f * h - p * 8;
      const r = (1 - Math.abs(f - 0.35)) * 2.8 + 0.6;
      if (sy < 6 || sy > N - 8) continue;
      circle(mask, sx, sy, r, WHT);
    }
    outlineFromMask(arr, baseX - 10, baseY - h - 14, baseX + 10, baseY + 6, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const u = t / 48;
    frameBuf.fill(0);

    // Pop bounce animation: crisp jump up, overshoot settle, rest warm, tuck down
    let pop = 0;
    if (t < 8) {
      const s = t / 8;
      pop = Math.sin(s * Math.PI * 0.65) * 1.15;
    } else if (t < 15) {
      const s = (t - 8) / 7;
      pop = 1.0 + Math.cos(s * Math.PI) * 0.14;
    } else if (t < 38) {
      pop = 0.88 + Math.sin((t - 15) * 0.25) * 0.04;
    } else {
      const s = (t - 38) / 10;
      pop = 0.88 * (1 - s * s);
    }
    const toastLift = Math.round(pop * 17);

    // Slight energetic hop of toaster right on pop!
    const hopY = (t >= 1 && t <= 4) ? -2 : (t >= 5 && t <= 7 ? 1 : 0);

    // Rear toast slice (angled slightly right)
    drawToastSlice(frameBuf, 74, 62 - toastLift + hopY, 0.09, true);
    // Front toast slice (angled slightly left)
    drawToastSlice(frameBuf, 59, 66 - toastLift + hopY, -0.06, false);

    // Composite static toaster body over lower half of toast
    for (let y = 58; y < 140; y++) {
      const dst = (y + hopY) * N;
      const src = y * N;
      for (let x = 16; x < 130; x++) {
        const px = frontShell[src + x];
        if (px) frameBuf[dst + x] = px;
      }
    }

    // Sliding side plunger handle on right (drops down as toast tucks in!)
    const leverY = 82 + hopY + Math.round((1 - clamp(pop, 0, 1)) * 24);
    for (let y = leverY - 3; y <= leverY + 4; y++) {
      for (let x = 113; x <= 135; x++) {
        const tip = x > 125;
        mask[y * N + x] = tip
          ? (dth(x, y) < (y > leverY + 1 ? 0.85 : 0.22) ? BLK : WHT)
          : (y === leverY || y === leverY + 1 ? WHT : BLK);
      }
    }
    outlineFromMask(frameBuf, 112, leverY - 4, 136, leverY + 5, 2);

    // Rising black-rimmed white steam wisps from freshly toasted bread
    drawSteamWisp(frameBuf, 50, 32 - Math.round(pop * 6), u, 3.2);
    drawSteamWisp(frameBuf, 78, 28 - Math.round(pop * 6), (u + 0.5) % 1, 3.5);

    view.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return retro_pop_toaster_mono;
},
function(){
const bamboo_water_pistol_mono = (() => {
  // 竹筒の水鉄砲遊び 12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(S * S);
  const mask = new Uint32Array(S * S);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function put(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) arr[iy * S + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(arr, x, y, c);
      }
    }
  }

  function stampMask(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(S - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(S - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * S + x;
        if (mask[idx]) { arr[idx] = mask[idx]; continue; }
        let hit = false;
        for (let dy = -r; dy <= r && !hit; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && mask[ny * S + nx]) { hit = true; break; }
          }
        }
        if (hit) arr[idx] = K;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }

  // Oriented bamboo axis going from lower-left to upper-right
  const ax = 0.72, ay = -0.694;   // along barrel
  const nx = -0.694, ny = -0.72;  // perpendicular upward-left normal

  function drawPlunger(arr, push) {
    const s0 = -10 + push;
    const s1 = 22 + push;
    const cx = 36, cy = 114;
    for (let y = 96; y <= 144; y++) {
      for (let x = 14; x <= 68; x++) {
        const dx = x - cx, dy = y - cy;
        const s = dx * ax + dy * ay;
        const p = dx * nx + dy * ny;
    // Rounded wooden knob on end
    const knob = Math.hypot((s - (s0 - 4)) / 8.5, p / 10.5) <= 1.0;
    const shaft = s >= s0 && s <= s1 && Math.abs(p) <= 5.2;
    if (!knob && !shaft) continue;
    let tone;
    if (knob) {
      const grain = ((Math.round(p) + 20) % 4 === 0) ? 0.18 : 0;
      tone = 0.14 + clamp((6 - p) / 14, 0, 1) * 0.54 + grain;
    } else {
      const rib = Math.abs(s % 7) < 0.8;
      tone = 0.22 + clamp((5.2 - p) / 10.4, 0, 1) * 0.45 + (rib ? 0.22 : 0);
    }
        mask[y * S + x] = dth(x, y) < clamp(tone, 0, 0.88) ? K : W;
      }
    }
    stampMask(arr, 12, 92, 70, 146, 2);
  }

  function drawBambooBarrel(arr, recoil) {
    const ox = 66 - recoil * ax, oy = 84 - recoil * ay;
    const len = 36;
    for (let y = 36; y <= 128; y++) {
      for (let x = 28; x <= 116; x++) {
        const dx = x - ox, dy = y - oy;
        const s = dx * ax + dy * ay;
        const p = dx * nx + dy * ny;
        if (s < -len - 2 || s > len + 3) continue;

        // Swollen authentic bamboo node rings at s = -22, 0, +24
        const n1 = Math.exp(-Math.pow((s + 22) / 3.4, 2));
        const n2 = Math.exp(-Math.pow(s / 3.6, 2));
        const n3 = Math.exp(-Math.pow((s - 24) / 3.2, 2));
        const rad = 11.2 + (n1 + n2 + n3) * 2.6;
        if (Math.abs(p) > rad) continue;

        // Cross-section cut bamboo rim face at tip (s > 31)
        const tipDist = Math.hypot((s - 34) / 3.2, p / 10.6);
        let col;
        if (s > 30.5) {
          if (tipDist > 1.0) continue;
          // Dark bore spout inside flat cut end
          col = tipDist < 0.38 ? K : (dth(x, y) < 0.22 ? K : W);
        } else if (s < -len && Math.hypot((s + len) / 2.6, p / 11) > 1.0) {
          continue;
        } else {
          // Longitudinal woodcut fiber streaks across cylinder
          const u = clamp((rad - p) / (rad * 2), 0, 1); // 0 = sunlit top, 1 = shadowed bottom
          const fiber = Math.sin(p * 1.45 + s * 0.08) > 0.72;
          const nodeRing = Math.abs(s + 22) < 1.1 || Math.abs(s) < 1.1 || Math.abs(s - 24) < 1.1;
          const nodeLip = Math.abs(s + 20) < 1.4 || Math.abs(s + 2) < 1.4 || Math.abs(s - 26) < 1.4;
          let tone = 0.08 + u * u * 0.82;
          if (u < 0.28) tone = 0.02; // crisp sunlit bamboo ridge
          if (fiber && u > 0.22 && u < 0.86) tone += 0.24;
          if (nodeRing) tone = 0.94;
          else if (nodeLip && u < 0.55) tone = 0.0;
          col = dth(x, y) < clamp(tone, 0, 0.92) ? K : W;
        }
        mask[y * S + x] = col;
      }
    }
    stampMask(arr, 26, 34, 118, 130, 3);

    // Subtle dark wood-ring seam lines inside cylinder near nozzle
    const tipX = Math.round(ox + 33 * ax), tipY = Math.round(oy + 33 * ay);
    disc(arr, tipX, tipY, 2.3, K);
  }

  function drawDrop(arr, cx, cy, r, stretchX, stretchY) {
    for (let y = Math.floor(cy - r * 2 - 2); y <= Math.ceil(cy + r * 2 + 2); y++) {
      for (let x = Math.floor(cx - r * 2 - 2); x <= Math.ceil(cx + r * 2 + 2); x++) {
        const dx = (x - cx) / (r * stretchX);
        const dy = (y - cy) / (r * stretchY);
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        // Clear glistening water droplet: pure white inside with tiny bottom-right stipple
        const shade = (dx + dy) > 0.72 && d > 0.42;
        put(mask, x, y, shade && dth(x, y) < 0.55 ? K : W);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const u = t / 48;
    work.fill(0);

    // Rhythmic pump action: quick push forward, gentle draw back
    const pump = Math.sin(u * Math.PI * 2);
    const push = 9 + Math.round(pump * 8);
    const recoil = Math.round(Math.max(0, pump) * 2.5);

    drawPlunger(work, push);
    drawBambooBarrel(work, recoil);

    // Graceful arcing splash of crisp separated water droplets shooting up-right
    const sx = 94 - recoil * ax, sy = 56 - recoil * ay;
    const jetStrength = 0.78 + 0.22 * Math.max(0, Math.cos(u * Math.PI * 2 - 0.5));
    const nDrops = 10;
    for (let i = 0; i < nDrops; i++) {
      const f = ((i / nDrops) + u * 2) % 1;
      if (f < 0.03 || f > 0.96) continue;
      const spread = f > 0.52 ? Math.sin(i * 2.7) * (f - 0.5) * 14 : 0;
      const x = sx + f * 48 + spread * 0.4;
      const y = sy - Math.sin(f * Math.PI * 0.92) * 34 * jetStrength + f * f * 52 + spread * 0.7;
      const r = f < 0.35 ? 3.5 - f * 2.2 : 2.3 + (i % 3) * 0.65;
      drawDrop(work, x, y, r, f < 0.42 ? 1.3 : 0.92, f < 0.42 ? 0.9 : 1.28);
    }
    // Fine sparkling spray mist droplets flanking the splash arc
    for (let k = 0; k < 6; k++) {
      const p = (u * 2 + k / 6) % 1;
      const mx = sx + 14 + p * 34 + (k % 2 ? 4 : -4);
      const my = sy - 20 + p * 60 + Math.sin(k * 2.1) * 8;
      drawDrop(work, mx, my, 1.55 + (1 - p) * 0.75, 1.0, 1.15);
    }
    // Outline the entire water arc crisply in black ink
    stampMask(work, 84, 14, 149, 134, 2);

    // Subtle crisp splash twinkle right at spout lip
    if (t % 24 < 10) {
      const r = 3 + Math.sin((t % 24) / 10 * Math.PI) * 3;
      for (let i = -r; i <= r; i++) {
        put(work, sx + 5 + i, sy - 6, K);
        put(work, sx + 5, sy - 6 + i, K);
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        put(work, sx + 5 + i, sy - 6, W);
        put(work, sx + 5, sy - 6 + i, W);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_water_pistol_mono;
},
function(){
const rattan_peacock_chair_mono = (() => {
  // 孔雀背もたれのラタン編み椅子 12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const view = new Uint32Array(img.data.buffer);
  const baked = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const mask = new Uint32Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function plot(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= N - 4 && iy <= N - 4) arr[iy * N + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(arr, x, y, c);
      }
    }
  }

  function stroke(arr, x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      disc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, c);
    }
  }

  function stamp(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(N - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(N - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * N + x;
        if (mask[idx]) { arr[idx] = mask[idx]; continue; }
        let hit = false;
        for (let dy = -r; dy <= r && !hit; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < N && ny < N && mask[ny * N + nx]) { hit = true; break; }
          }
        }
        if (hit) arr[idx] = INK;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }

  // Bake intricate peacock fan backrest & woven hourglass pedestal into `baked`
  const cx = 78, fanCy = 76;

  // 1. Fan backrest with authentic pierced radial wicker loops & concentric bands
  for (let y = 14; y <= 104; y++) {
    for (let x = 16; x <= 140; x++) {
      const dx = x - cx, dy = y - fanCy;
      const r = Math.hypot(dx / 59, dy / 58);
      const ang = Math.atan2(dy, dx);
      // Fan extends across upper semicircle down slightly past horizontal
      if (dy > 18 || r > 1.0) continue;

      const isOuterBraid = r >= 0.89 && r <= 1.0;
      const isMidRing = r >= 0.67 && r <= 0.74;
      const isInnerRing = r >= 0.44 && r <= 0.50;
      const spokePhase = ((ang + Math.PI) / (Math.PI * 2)) * 22;
      const spokeDist = Math.abs(spokePhase - Math.round(spokePhase));

      if (isOuterBraid) {
        // Thick herringbone braided outer rattan rim
        const braid = Math.sin(ang * 44 + (r - 0.945) * 90);
        const shade = 0.24 + (x > cx ? 0.22 : 0) + (braid > 0 ? 0.36 : -0.1);
        mask[y * N + x] = dither(x, y) < clamp(shade, 0.08, 0.86) ? INK : PAPER;
      } else if (isMidRing || isInnerRing) {
        const weave = (x + y) % 3 === 0;
        mask[y * N + x] = (dither(x, y) < 0.36 + (x > cx ? 0.2 : 0) || weave) ? INK : PAPER;
      } else if (r < 0.89 && r > 0.74) {
        // Outer pierced teardrop eyelet band (transparent holes between spokes!)
        const eyeDist = Math.abs(spokePhase - Math.round(spokePhase));
        if (eyeDist < 0.21) {
          const shade = 0.22 + (x > cx ? 0.24 : 0) + (eyeDist > 0.13 ? 0.32 : 0);
          mask[y * N + x] = dither(x, y) < shade ? INK : PAPER;
        }
      } else if (r < 0.67 && r > 0.50) {
        // Crisscross diamond wicker band with small transparent holes
        const diamond = Math.sin(ang * 28 + r * 36) * Math.sin(ang * 28 - r * 36);
        if (diamond > -0.25) {
          const shade = 0.28 + (x > cx ? 0.22 : 0) + (diamond < 0.1 ? 0.3 : 0);
          mask[y * N + x] = dither(x, y) < clamp(shade, 0.12, 0.85) ? INK : PAPER;
        }
      } else if (r <= 0.44) {
        // Dense warm woven inner backrest
        const radialRib = spokeDist < 0.18;
        const basket = (((Math.floor(x / 3) + Math.floor(y / 3)) & 1) === 0);
        let shade = 0.18 + (x > cx ? 0.26 : 0) + (r < 0.25 ? 0.18 : 0);
        if (radialRib) shade += 0.24;
        else if (basket) shade += 0.14;
        mask[y * N + x] = dither(x, y) < clamp(shade, 0.08, 0.84) ? INK : PAPER;
      }
    }
  }
  stamp(baked, 16, 14, 140, 106, 2);

  // 2. Woven hourglass pedestal skirt base
  for (let y = 94; y <= 138; y++) {
    const v = (y - 94) / 44; // 0 = top seat, 1 = wide base ring
    const halfW = v < 0.42 ? 32 - Math.sin((v / 0.42) * Math.PI * 0.5) * 10 : 22 + ((v - 0.42) / 0.58) * 15;
    for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
      const u = (x - cx) / halfW; // -1..1
      const isBand = (y >= 98 && y <= 103) || (y >= 111 && y <= 115) || (y >= 132 && y <= 138);
      let shade = 0.20 + Math.pow(Math.max(0, u + 0.35), 1.4) * 0.42;
      if (isBand) {
        // Thick wrapped rattan binding bands
        const rope = ((x + y) % 4) < 1;
        shade += rope ? 0.34 : 0.14;
      } else {
        // Vertical reed ribs with horizontal cross-weave
        const rib = ((x - cx) % 4 === 0);
        const hWeave = (y % 5 === 0);
        if (rib) shade += 0.28;
        if (hWeave) shade += 0.16;
      }
      mask[y * N + x] = dither(x, y) < clamp(shade, 0.08, 0.88) ? INK : PAPER;
    }
  }
  stamp(baked, 36, 92, 120, 140, 3);

  // 3. Curved thick braided rattan arms sweeping around both sides of seat
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const ax = cx + side * (46 - Math.pow(Math.abs(t - 0.45), 1.4) * 28 - (t > 0.65 ? (t - 0.65) * 52 : 0));
      const ay = 68 + t * 34;
      const rad = 5.4 - t * 1.1;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          if (dx * dx + dy * dy > rad * rad) continue;
          const px = Math.round(ax + dx), py = Math.round(ay + dy);
          const rope = ((px * side + py) % 4 + 4) % 4 === 0;
          const tone = 0.18 + (side > 0 ? 0.2 : 0) + (dy > 1 ? 0.25 : 0) + (rope ? 0.34 : 0);
          plot(mask, px, py, dither(px, py) < clamp(tone, 0.06, 0.88) ? INK : PAPER);
        }
      }
    }
    stamp(baked, cx + (side < 0 ? -56 : 16), 60, cx + (side < 0 ? -16 : 56), 112, 2);
  }

  // Front woven seat apron rim right under cushion
  for (let y = 91; y <= 100; y++) {
    for (let x = 35; x <= 121; x++) {
      const u = (x - cx) / 43;
      const droop = Math.sqrt(Math.max(0, 1 - u * u)) * 5;
      if (y > 93 + droop && y < 99 + droop) {
        const rope = ((x + y * 2) % 5) === 0;
        const tone = 0.22 + (u > 0.1 ? u * 0.38 : 0) + (rope ? 0.32 : 0);
        mask[y * N + x] = dither(x, y) < clamp(tone, 0.1, 0.88) ? INK : PAPER;
      }
    }
  }
  stamp(baked, 34, 88, 122, 108, 2);

  function drawCushion(arr, bounce) {
    const cy = 83 + bounce;
    for (let y = cy - 16; y <= cy + 16; y++) {
      for (let x = cx - 40; x <= cx + 40; x++) {
        const dx = (x - cx) / 39;
        const dy = (y - cy) / 13.5;
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        // Plush pure-white cotton cushion with gentle diamond quilting creases (never face-like!)
        let tone = 0.0;
        if (dy > 0.25) tone = (dy - 0.25) * 0.52 + (dx > 0 ? dx * 0.14 : 0);
        // Subtle stitched channel seams fanning gently across plump pillow
        const seam = Math.abs(Math.abs(dx) - 0.38) < 0.028 || Math.abs(dx) < 0.022;
        if (seam && dy > -0.45 && dy < 0.68 && Math.abs(dx) < 0.55) tone = Math.max(tone, 0.34);
        if (dy < -0.58 && dx < 0.2) tone = 0.0;
        mask[y * N + x] = dither(x, y) < clamp(tone, 0, 0.72) ? INK : PAPER;
      }
    }
    stamp(arr, cx - 41, cy - 17, cx + 41, cy + 17, 2);
  }

  function drawTwinkle(arr, sx, sy, r) {
    if (r < 2) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      plot(mask, sx + i, sy, PAPER);
      plot(mask, sx, sy + i, PAPER);
    }
    plot(mask, sx - 1, sy - 1, PAPER);
    plot(mask, sx + 1, sy - 1, PAPER);
    plot(mask, sx - 1, sy + 1, PAPER);
    plot(mask, sx + 1, sy + 1, PAPER);
    stamp(arr, sx - ir - 1, sy - ir - 1, sx + ir + 1, sy + ir + 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    buf.set(baked);

    // Cushion breathes gently on its rattan seat
    const cushionBounce = Math.round(Math.sin(phase) * 2.1);
    drawCushion(buf, cushionBounce);

    // Subtle warm sunlit glints twinkling across the peacock fan rim
    const s1 = Math.max(0, Math.sin(phase));
    const s2 = Math.max(0, Math.sin(phase + Math.PI * 0.9));
    const s3 = Math.max(0, Math.sin(phase + Math.PI * 1.45));
    if (s1 > 0.25) drawTwinkle(buf, 31, 30, 3 + s1 * 5.5);
    if (s2 > 0.25) drawTwinkle(buf, 126, 36, 2.5 + s2 * 5.0);
    if (s3 > 0.35) drawTwinkle(buf, 78, 13, 2 + s3 * 4.0);

    // Moving white shimmer highlight gliding diagonally along backrest spokes
    const sweepAng = -Math.PI * 0.85 + (t / 48) * Math.PI * 0.7;
    const gx = Math.round(cx + Math.cos(sweepAng) * 42);
    const gy = Math.round(fanCy + Math.sin(sweepAng) * 40);
    if (baked[gy * N + gx]) {
      stroke(buf, gx - 2, gy - 2, gx + 2, gy + 2, 0.9, PAPER);
    }

    view.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rattan_peacock_chair_mono;
},
function(){
const newton_cradle_desk_mono = (() => {
  // カチカチ揺れるニュートン振り子 12fps・48コマ
  const W = 156;
  const K = 0xff1a1010;
  const P = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const frameBase = new Uint32Array(W * W);
  const buf = new Uint32Array(W * W);
  const tmp = new Uint32Array(W * W);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function dot(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= W - 4 && iy <= W - 4) arr[iy * W + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) dot(arr, x, y, c);
      }
    }
  }

  function wire(arr, x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      disc(arr, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, c);
    }
  }

  function outlineStamp(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(W - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(W - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * W + x;
        if (tmp[idx]) { arr[idx] = tmp[idx]; continue; }
        let edge = false;
        for (let dy = -r; dy <= r && !edge; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < W && ny < W && tmp[ny * W + nx]) { edge = true; break; }
          }
        }
        if (edge) arr[idx] = K;
      }
    }
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * W + xa, y * W + xb + 1);
  }

  // Bake walnut wood plinth base + brushed steel twin arch frames
  function buildFrame() {
    // Feet underneath base
    for (const fx of [36, 120]) {
      for (let y = 128; y <= 135; y++) {
        for (let x = fx - 10; x <= fx + 10; x++) {
          tmp[y * W + x] = dth(x, y) < (y > 131 ? 0.85 : 0.45) ? K : P;
        }
      }
      outlineStamp(frameBase, fx - 11, 127, fx + 11, 136, 2);
    }

    // Wooden desk plinth (top bevel + wood-grained front face)
    for (let y = 104; y <= 129; y++) {
      const top = y < 112;
      const half = top ? 42 + (y - 104) * 1.2 : 51;
      const xA = Math.round(78 - half), xB = Math.round(78 + half);
      for (let x = xA; x <= xB; x++) {
        let tone;
        if (top) {
          tone = 0.14 + (x > 96 ? 0.18 : 0) + (y === 111 ? 0.65 : 0);
        } else {
          // Horizontal woodcut grain waves across walnut base
          const grain = Math.sin((y - 112) * 0.85 + Math.sin(x * 0.08) * 1.4);
          tone = 0.44 + (x > 106 ? 0.2 : 0) + (y > 123 ? 0.22 : 0) + (grain > 0.6 ? 0.24 : 0);
        }
        tmp[y * W + x] = dth(x, y) < clamp(tone, 0.06, 0.88) ? K : P;
      }
    }
    outlineStamp(frameBase, 20, 102, 136, 131, 3);

    // Engraved brass nameplate on front center of wooden base
    for (let y = 117; y <= 123; y++) {
      for (let x = 66; x <= 90; x++) {
        const rim = x === 66 || x === 90 || y === 117 || y === 123;
        frameBase[y * W + x] = rim ? K : (dth(x, y) < (y > 120 ? 0.25 : 0.04) ? K : P);
      }
    }

    // Back steel arch rail (slightly behind, darker chrome tone)
    function drawArch(yOff, xOff, front) {
      const lx = 41 + xOff, rx = 115 + xOff, topY = 26 + yOff, botY = 106 + yOff;
      const drawTube = (x, y, rad, side) => {
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            if (dx * dx + dy * dy > rad * rad) continue;
            const px = Math.round(x + dx), py = Math.round(y + dy);
            let tone = front ? 0.14 : 0.42;
            if (side === "v") {
              tone += dx < -0.5 ? -0.14 : dx > 1 ? 0.48 : 0.12;
            } else {
              tone += dy < -0.5 ? -0.14 : dy > 1 ? 0.52 : 0.14;
            }
            dot(tmp, px, py, dth(px, py) < clamp(tone, 0.0, 0.88) ? K : P);
          }
        }
      };
      // Vertical pillars + rounded elbows + crossbar
      for (let y = topY + 11; y <= botY; y++) { drawTube(lx, y, 4.0, "v"); drawTube(rx, y, 4.0, "v"); }
      for (let x = lx + 11; x <= rx - 11; x++) drawTube(x, topY, 4.0, "h");
      for (let i = 0; i <= 18; i++) {
        const aL = Math.PI + (Math.PI * 0.5) * (i / 18);
        drawTube(lx + 11 + Math.cos(aL) * 11, topY + 11 + Math.sin(aL) * 11, 4.0, "h");
        const aR = -Math.PI * 0.5 + (Math.PI * 0.5) * (i / 18);
        drawTube(rx - 11 + Math.cos(aR) * 11, topY + 11 + Math.sin(aR) * 11, 4.0, "h");
      }
      outlineStamp(frameBase, lx - 6, topY - 6, rx + 6, botY + 3, 2);
    }
    drawArch(0, 4, false);
    drawArch(7, -4, true);

    // Subtle desk contact shadows beneath central balls on wood top
    for (let i = 0; i < 5; i++) {
      const bx = 48 + i * 15;
      for (let y = 105; y <= 109; y++) {
        for (let x = bx - 6; x <= bx + 6; x++) {
          if (Math.hypot((x - bx) / 6, (y - 107) / 2) <= 1 && dth(x, y) < 0.5) frameBase[y * W + x] = K;
        }
      }
    }
  }
  buildFrame();

  // Polished steel sphere with dramatic engraving chrome reflection
  function drawChromeBall(arr, cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        // High-contrast metallic sphere: crisp upper-left sky highlight, dark equatorial horizon band, reflected bottom light
        let tone;
        if (Math.hypot(u + 0.36, v + 0.36) < 0.32) tone = 0.0;
        else if (v > 0.0 && v < 0.38) tone = 0.72 + Math.abs(u) * 0.2;
        else if (v >= 0.38 && v < 0.72) tone = 0.28 + Math.abs(u) * 0.32;
        else if (v >= 0.72) tone = 0.78;
        else tone = 0.14 + (u + 0.5) * 0.32 + (v + 0.8) * 0.16;
        dot(tmp, x, y, dth(x, y) < clamp(tone, 0, 0.92) ? K : P);
      }
    }
    outlineStamp(arr, Math.floor(cx - r - 2), Math.floor(cy - r - 2), Math.ceil(cx + r + 2), Math.ceil(cy + r + 2), 2);
  }

  function drawImpactPing(arr, px, py, p) {
    if (p <= 0) return;
    const len = 3 + p * 6;
    for (const [dx, dy] of [[0, -1], [-0.8, -0.7], [0.8, -0.7], [0, 1]]) {
      wire(tmp, px + dx * 3, py + dy * 3, px + dx * (3 + len), py + dy * (3 + len), 1.0, P);
    }
    outlineStamp(arr, px - 14, py - 14, px + 14, py + 14, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    buf.set(frameBase);

    // Classic alternating physics: left lifts for half-cycle, right lifts for half-cycle!
    const swing = Math.sin(phase);
    const maxAng = 0.42;
    const ropeLen = 56;
    const pivotY = 33;

    // 5 steel spheres at rest x = 48, 63, 78, 93, 108 (spacing = 15px = 2 * radius 7.5px)
    const balls = [];
    for (let i = 0; i < 5; i++) {
      const restX = 48 + i * 15;
      let ang = 0;
      if (i === 0 && swing < 0) ang = swing * maxAng;
      if (i === 4 && swing > 0) ang = swing * maxAng;
      const bx = restX + Math.sin(ang) * ropeLen;
      const by = pivotY + Math.cos(ang) * ropeLen;
      balls.push({ restX, bx, by });
    }

    // Back suspension wires first (dark hairline threads)
    for (const b of balls) {
      wire(buf, b.restX + 4, 26, b.bx, b.by, 0.55, K);
    }
    // Front suspension wires
    for (const b of balls) {
      wire(buf, b.restX - 4, 33, b.bx, b.by, 0.65, K);
    }

    // Draw the 5 steel balls cleanly with 2px black outlines
    for (const b of balls) {
      drawChromeBall(buf, b.bx, b.by, 7.6);
    }

    // Tiny crisp clack impact sparks right as the swing passes zero!
    if (t <= 4) drawImpactPing(buf, 100, 84, 1 - t / 4);
    else if (t >= 23 && t <= 28) drawImpactPing(buf, 56, 84, 1 - Math.abs(t - 24) / 4);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return newton_cradle_desk_mono;
},
function(){
const portable_cassette_deck_mono = (() => {
  // 窓からテープ回る携帯カセット機 12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const bodyBase = new Uint32Array(S * S);
  const work = new Uint32Array(S * S);
  const mask = new Uint32Array(S * S);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function put(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) arr[iy * S + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(arr, x, y, c);
      }
    }
  }

  function line(arr, x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      disc(arr, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, c);
    }
  }

  function stamp(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(S - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(S - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * S + x;
        if (mask[idx]) { arr[idx] = mask[idx]; continue; }
        let hit = false;
        for (let dy = -r; dy <= r && !hit; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && mask[ny * S + nx]) { hit = true; break; }
          }
        }
        if (hit) arr[idx] = K;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }

  // Bake main portable player body: silver left control strip + navy cross-hatched door
  function buildBody() {
    const x0 = 24, x1 = 132, y0 = 50, y1 = 134, rad = 11;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.max(x0 + rad - x, 0, x - (x1 - rad));
        const dy = Math.max(y0 + rad - y, 0, y - (y1 - rad));
        if (Math.hypot(dx, dy) > rad) continue;

        let col;
        if (x < 50) {
          // Brushed silver left control panel
          const brush = (y % 4 === 0) ? 0.08 : 0;
          const v = (y - y0) / (y1 - y0);
          let tone = 0.06 + v * 0.16 + brush;
          if (y < y0 + 14 && x < 44) tone = 0.0; // crisp chrome highlight
          if (x > 46) tone += 0.25;
          col = dth(x, y) < clamp(tone, 0, 0.72) ? K : W;
        } else {
          // Classic dark navy cassette deck cover with woodcut cross-hatch shading
          const u = (x - 50) / (x1 - 50);
          const v = (y - y0) / (y1 - y0);
          const hatch = (((x + y) % 5 === 0) && v > 0.15) ? 0.18 : 0;
          let tone = 0.56 + u * 0.14 + v * 0.18 + hatch;
          if (y < y0 + 6) tone = 0.14; // bright upper chamfer bevel
          else if (y === y0 + 6) tone = 0.92;
          if (y > y1 - 8) tone = 0.85;
          if (x === 50 || x === 51) tone = 0.96; // clean seam line
          col = dth(x, y) < clamp(tone, 0.05, 0.90) ? K : W;
        }
        mask[y * S + x] = col;
      }
    }
    stamp(bodyBase, x0 - 1, y0 - 1, x1 + 1, y1 + 1, 3);

    // Subtle decorative horizontal stripe band near bottom of deck door
    for (let x = 56; x <= 126; x++) {
      bodyBase[121 * S + x] = W;
      bodyBase[122 * S + x] = W;
      bodyBase[124 * S + x] = K;
    }

    // Left panel details: round record knob, slider switch, grille slits
    for (let y = 60; y <= 76; y++) {
      for (let x = 29; x <= 44; x++) {
        const d = Math.hypot(x - 36.5, y - 68);
        if (d > 7.2) continue;
        if (d > 5.4) bodyBase[y * S + x] = K;
        else {
          const lit = -0.5 * (x - 36.5) / 5.4 - 0.6 * (y - 68) / 5.4;
          bodyBase[y * S + x] = dth(x, y) < clamp(0.45 - lit * 0.35, 0.05, 0.82) ? K : W;
        }
      }
    }
    // Vertical ribbed slider track
    for (let y = 84; y <= 104; y++) {
      for (let x = 33; x <= 40; x++) {
        const rim = x === 33 || x === 40 || y === 84 || y === 104;
        bodyBase[y * S + x] = rim ? K : (y % 3 === 0 ? K : W);
      }
    }
    // Bottom corner screw & small jack circle
    disc(bodyBase, 37, 118, 4.5, K);
    disc(bodyBase, 37, 118, 2.3, W);
    disc(bodyBase, 37, 118, 1.0, K);

    // Recessed tape cassette viewport frame
    const vx0 = 56, vx1 = 124, vy0 = 70, vy1 = 112;
    for (let y = vy0 - 3; y <= vy1 + 3; y++) {
      for (let x = vx0 - 3; x <= vx1 + 3; x++) {
        const rx = Math.max(vx0 - x, 0, x - vx1);
        const ry = Math.max(vy0 - y, 0, y - vy1);
        if (Math.hypot(rx, ry) > 3.2) continue;
        if (Math.hypot(rx, ry) > 0.6) {
          bodyBase[y * S + x] = K;
        } else {
          // Dark interior magnetic tape bay + subtle cassette label stripe
          let col = dth(x, y) < 0.78 ? K : W;
          if (y < vy0 + 8 && x > vx0 + 4 && x < vx1 - 4) {
            col = (y === vy0 + 4) ? K : (dth(x, y) < 0.14 ? K : W);
          }
          bodyBase[y * S + x] = col;
        }
      }
    }
    // Diagonal clear glass reflection slash across upper-right viewport corner
    for (let i = 0; i < 18; i++) {
      put(bodyBase, 104 + i, 73 + Math.floor(i * 0.9), W);
      put(bodyBase, 105 + i, 73 + Math.floor(i * 0.9), W);
    }

    // Bottom screw rivets on right deck corner
    for (const [sx, sy] of [[58, 60], [122, 60], [122, 126]]) {
      disc(bodyBase, sx, sy, 2.0, W);
      put(bodyBase, sx, sy, K);
    }
  }
  buildBody();

  // Spinning spoked cassette reel hub
  function drawReel(arr, cx, cy, angle) {
    // Dark wound magnetic tape ring behind hub
    disc(arr, cx, cy, 13.5, K);
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      if (a % 2 === 0) put(arr, cx + Math.cos(ang) * 12, cy + Math.sin(ang) * 12, dth(a, cy) < 0.4 ? W : K);
    }
    // Crisp white spoked hub ring
    for (let y = cy - 9; y <= cy + 9; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 9.2 && d >= 5.6) put(arr, x, y, W);
        else if (d < 5.6) put(arr, x, y, K);
      }
    }
    // 6 rotating white teeth/spokes around spindle
    for (let i = 0; i < 6; i++) {
      const a = angle + (i / 6) * Math.PI * 2;
      line(arr, cx + Math.cos(a) * 2.2, cy + Math.sin(a) * 2.2, cx + Math.cos(a) * 7.8, cy + Math.sin(a) * 7.8, 0.85, W);
    }
    disc(arr, cx, cy, 1.8, K);
  }

  function drawMusicNote(arr, cx, cy, doubleNote, scale) {
    const r = 4.2 * scale;
    if (doubleNote) {
      disc(mask, cx - 6, cy + 5, r, W);
      disc(mask, cx + 6, cy + 2, r, W);
      line(mask, cx - 3, cy + 4, cx - 3, cy - 11, 1.5, W);
      line(mask, cx + 9, cy + 1, cx + 9, cy - 14, 1.5, W);
      line(mask, cx - 3, cy - 11, cx + 9, cy - 14, 2.2, W);
      line(mask, cx - 3, cy - 7, cx + 9, cy - 10, 1.4, W);
    } else {
      disc(mask, cx, cy + 4, r, W);
      line(mask, cx + 3, cy + 3, cx + 3, cy - 11, 1.5, W);
      line(mask, cx + 3, cy - 11, cx + 9, cy - 6, 1.8, W);
    }
    stamp(arr, cx - 14, cy - 18, cx + 16, cy + 12, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const u = t / 48;
    work.set(bodyBase);

    // Top mechanical control buttons (PLAY button gently depresses in rhythm!)
    const playDown = (t % 24) < 12 ? 2 : 0;
    const btns = [
      [58, 76, 42 + playDown],
      [81, 99, 43],
      [104, 122, 43]
    ];
    for (const [bx0, bx1, by] of btns) {
      for (let y = by; y <= 49; y++) {
        for (let x = bx0; x <= bx1; x++) {
          mask[y * S + x] = dth(x, y) < (y > by + 3 ? 0.52 : 0.14) ? K : W;
        }
      }
      stamp(work, bx0 - 1, by - 1, bx1 + 1, 50, 2);
    }

    // Both white cassette reel hubs spin smoothly (exact integer turns per 48 frames!)
    const spin = u * Math.PI * 4;
    drawReel(work, 74, 93, spin);
    drawReel(work, 106, 93, spin + 0.52);

    // Tiny pulsing LED indicator pips along silver strip
    const ledCount = 1 + ((Math.floor(t / 4)) % 3);
    for (let i = 0; i < 3; i++) {
      const ly = 87 + i * 6;
      disc(work, 45, ly, 1.6, i < ledCount ? K : W);
    }

    // Floating cheerful black-rimmed white music notes bobbing above deck
    const n1Y = 26 + Math.round(Math.sin(u * Math.PI * 2) * 4);
    const n2Y = 24 + Math.round(Math.sin(u * Math.PI * 2 + 2.1) * 4.5);
    const n3Y = 29 + Math.round(Math.sin(u * Math.PI * 2 + 4.2) * 3.5);
    drawMusicNote(work, 44, n1Y, false, 0.9);
    drawMusicNote(work, 76, n2Y, true, 1.0);
    drawMusicNote(work, 114, n3Y, false, 0.85);

    view.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_cassette_deck_mono;
},
function(){
const wrought_iron_hydrant_mono = (() => {
  // 公園の赤いレトロ水飲み栓 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const P = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baked = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function plot(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= N - 4 && iy <= N - 4) arr[iy * N + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(arr, x, y, c);
      }
    }
  }

  function stamp(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(N - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(N - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * N + x;
        if (tmp[idx]) { arr[idx] = tmp[idx]; continue; }
        let hit = false;
        for (let dy = -r; dy <= r && !hit; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < N && ny < N && tmp[ny * N + nx]) { hit = true; break; }
          }
        }
        if (hit) arr[idx] = K;
      }
    }
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * N + xa, y * N + xb + 1);
  }

  const cx = 78;

  // Bake ornate cast-iron pedestal drinking fountain body
  function buildFountain() {
    // 1. Wide molded octagonal cast-iron foot base
    for (let y = 114; y <= 137; y++) {
      const v = (y - 114) / 23;
      const half = v < 0.28 ? 19 + v * 36 : (v < 0.65 ? 29 + (v - 0.28) * 18 : 36);
      for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
        const u = (x - cx) / half;
        const rimLine = y === 120 || y === 128 || y === 134;
        let tone = 0.28 + Math.pow(Math.max(0, u + 0.4), 1.3) * 0.42;
        if (u < -0.58) tone = 0.08;
        if (rimLine) tone += 0.3;
        if (v > 0.85) tone += 0.24;
        tmp[y * N + x] = dth(x, y) < clamp(tone, 0.04, 0.90) ? K : P;
      }
    }
    stamp(baked, 38, 112, 118, 139, 3);

    // 2. Fluted tapering cast-iron pillar shaft
    for (let y = 70; y <= 116; y++) {
      const v = (y - 70) / 46;
      const waist = Math.sin(v * Math.PI) * 3.5;
      const half = 15.5 - waist + v * 4.5;
      for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
        const u = (x - cx) / half;
        // Classic fluted vertical cast-iron ribs
        const flute = Math.cos(u * Math.PI * 5);
        const collar = (y >= 74 && y <= 78) || (y >= 106 && y <= 110);
        let tone = 0.28 + (u + 0.38) * 0.38;
        if (u < -0.55) tone = 0.06;
        if (collar) {
          tone += (y === 75 || y === 107) ? -0.18 : 0.34;
        } else if (flute < -0.35) {
          tone += 0.32;
        } else if (flute > 0.6 && u < 0.3) {
          tone -= 0.16;
        }
        tmp[y * N + x] = dth(x, y) < clamp(tone, 0.02, 0.90) ? K : P;
      }
    }
    stamp(baked, 54, 68, 102, 118, 3);

    // 3. Decorative scalloped basin bowl exterior
    for (let y = 48; y <= 78; y++) {
      const v = (y - 48) / 30;
      const half = v < 0.4 ? 41 + Math.sin((v / 0.4) * Math.PI * 0.5) * 4 : 45 * Math.cos(((v - 0.4) / 0.6) * Math.PI * 0.44);
      if (half < 16) continue;
      for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
        const u = (x - cx) / half;
        const scallop = Math.cos(u * Math.PI * 7);
        let tone = 0.24 + (u + 0.35) * 0.4 + v * 0.26;
        if (u < -0.62 && v < 0.65) tone = 0.06;
        if (v > 0.38 && v < 0.72 && scallop < -0.45) tone += 0.28;
        tmp[y * N + x] = dth(x, y) < clamp(tone, 0.02, 0.92) ? K : P;
      }
    }
    stamp(baked, 30, 46, 126, 80, 3);

    // 4. Right side valve push-button knob
    for (let y = 55; y <= 65; y++) {
      for (let x = 118; x <= 132; x++) {
        const tip = x > 125;
        const tone = tip ? (y > 60 ? 0.72 : 0.14) : (y > 60 ? 0.68 : 0.25);
        tmp[y * N + x] = dth(x, y) < tone ? K : P;
      }
    }
    stamp(baked, 117, 54, 134, 66, 2);

    // 5. Elliptical basin rim & bright interior water pool
    for (let y = 38; y <= 61; y++) {
      for (let x = 33; x <= 123; x++) {
        const outer = Math.hypot((x - cx) / 44, (y - 49) / 11.5);
        if (outer > 1.0) continue;
        const inner = Math.hypot((x - cx) / 36, (y - 49) / 8.0);
        if (inner > 1.0) {
          // Molded bowl rim lip
          const rimTone = (y < 46) ? 0.06 : 0.35 + ((x - cx) / 44) * 0.25;
          tmp[y * N + x] = dth(x, y) < clamp(rimTone, 0.0, 0.78) ? K : P;
        } else {
          // Clear shaded water basin interior
          const tone = 0.12 + (1 - inner) * 0.08 + ((y - 49) < 0 ? 0.18 : 0.0);
          tmp[y * N + x] = dth(x, y) < clamp(tone, 0.04, 0.44) ? K : P;
        }
      }
    }
    stamp(baked, 32, 36, 124, 63, 2);

    // 6. Silver arched faucet spout curving out from left rim over pool
    for (let i = 0; i <= 32; i++) {
      const f = i / 32;
      const sx = 46 + f * 24;
      const sy = 45 - Math.sin(f * Math.PI * 0.92) * 23;
      const rad = 4.6 - f * 0.9;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          if (dx * dx + dy * dy > rad * rad) continue;
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          const lit = dy < -1.0 || dx < -1.5;
          const tone = lit ? 0.0 : (dy > 1.5 ? 0.78 : 0.28);
          plot(tmp, px, py, dth(px, py) < tone ? K : P);
        }
      }
    }
    // Spout base mounting collar
    for (let y = 39; y <= 49; y++) {
      for (let x = 40; x <= 51; x++) {
        tmp[y * N + x] = dth(x, y) < (x > 46 ? 0.72 : 0.16) ? K : P;
      }
    }
    stamp(baked, 38, 17, 78, 52, 2);
  }
  buildFountain();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const u = t / 48;
    buf.set(baked);

    // Expanding concentric elliptical ripples in basin water around splash point (88, 50)
    const splX = 88, splY = 50;
    for (let k = 0; k < 2; k++) {
      const p = (u * 2 + k * 0.5) % 1;
      const rx = 4 + p * 21;
      const ry = 1.6 + p * 5.2;
      const steps = Math.ceil(rx * 5);
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const wx = Math.round(splX + Math.cos(a) * rx);
        const wy = Math.round(splY + Math.sin(a) * ry);
        if (Math.hypot((wx - cx) / 34, (wy - 49) / 7.2) < 0.96) {
          plot(buf, wx, wy, (i % 2 === 0 || p < 0.6) ? P : K);
          if (wy + 1 < N && Math.hypot((wx - cx) / 34, (wy + 1 - 49) / 7.2) < 0.96 && (i & 1) === 0) {
            plot(buf, wx, wy + 1, K);
          }
        }
      }
    }

    // Sparkling continuous drinking-water arc from spout tip (70, 26) down to pool (88, 50)
    const sx0 = 69, sy0 = 26;
    for (let i = 0; i <= 26; i++) {
      const f = i / 26;
      const wx = sx0 + f * 19 + Math.sin(f * Math.PI * 2 + u * Math.PI * 6) * 0.7;
      const wy = sy0 - Math.sin(f * Math.PI) * 9 + f * 24;
      const bead = Math.sin(f * 14 - u * Math.PI * 8) * 0.9;
      disc(tmp, wx, wy, 2.2 + bead * 0.45, P);
    }
    // Bouncing splash crown droplets right around impact spot
    for (let d = 0; d < 4; d++) {
      const p = (u * 3 + d * 0.25) % 1;
      const dir = d % 2 === 0 ? -1 : 1;
      const dx = splX + dir * (3 + p * 9);
      const dy = splY - Math.sin(p * Math.PI) * (7 + (d & 1) * 3);
      disc(tmp, dx, dy, 1.8 * (1 - p * 0.4), P);
    }
    stamp(buf, 62, 14, 108, 58, 1);

    // Subtle crisp sparkle glint popping over spout highlight
    if (t % 24 < 10) {
      const r = 2 + Math.round(Math.sin((t % 24) / 10 * Math.PI) * 3.5);
      const gx = 54, gy = 23;
      for (let i = -r; i <= r; i++) { plot(buf, gx + i, gy, K); plot(buf, gx, gy + i, K); }
      for (let i = -r + 1; i <= r - 1; i++) { plot(buf, gx + i, gy, P); plot(buf, gx, gy + i, P); }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wrought_iron_hydrant_mono;
},
function(){
const misty_cedar_shrine_mono = (() => {
  // 朝霧の杉並木と赤い鳥居 12fps・48コマ
  const W = 156;
  const K = 0xff1a1010;
  const P = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const view = new Uint32Array(img.data.buffer);
  const sceneBase = new Uint32Array(W * W);
  const buf = new Uint32Array(W * W);
  const mask = new Uint32Array(W * W);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function dot(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= W - 4 && iy <= W - 4) arr[iy * W + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) dot(arr, x, y, c);
      }
    }
  }

  function stamp(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(W - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(W - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * W + x;
        if (mask[idx]) { arr[idx] = mask[idx]; continue; }
        let edge = false;
        for (let dy = -r; dy <= r && !edge; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < W && ny < W && mask[ny * W + nx]) { edge = true; break; }
          }
        }
        if (edge) arr[idx] = K;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }

  function drawCedarTree(arr, cx, baseY, height, baseW) {
    // Trunk
    for (let y = baseY - 26; y <= baseY; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        const bark = (x + (y >> 2)) % 3 === 0;
        mask[y * W + x] = (dth(x, y) < (x > cx ? 0.82 : 0.42) || bark) ? K : P;
      }
    }
    // Layered downward-angled cedar foliage tiers
    const tiers = 5;
    for (let i = 0; i < tiers; i++) {
      const f = i / (tiers - 1);
      const topY = baseY - height + i * (height * 0.14);
      const botY = topY + height * (0.28 + (1 - f) * 0.04);
      const hw = baseW * (0.42 + f * 0.58);
      for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
        const v = (y - topY) / (botY - topY);
        const span = hw * v + Math.sin(v * 8 + i) * 1.4;
        for (let x = Math.round(cx - span); x <= Math.round(cx + span); x++) {
          const u = (x - cx) / (span || 1);
          // Classic Japanese woodcut cedar needle hatching
          const needle = ((x + y * (u < 0 ? -1 : 1)) % 4 + 4) % 4 === 0;
          let tone = 0.52 + u * 0.24 + v * 0.18;
          if (v < 0.25 && u < 0.2) tone -= 0.34; // crisp frosted sunlit bough tops
          else if (needle) tone += 0.2;
          mask[y * W + x] = dth(x, y) < clamp(tone, 0.12, 0.90) ? K : P;
        }
      }
    }
    stamp(arr, cx - Math.ceil(baseW) - 3, baseY - height - 3, cx + Math.ceil(baseW) + 3, baseY + 2, 2);
  }

  // Bake rounded moss island base, cedar grove, stone path, and iconic torii gate
  function buildScene() {
    // 1. Rear cedar forest silhouettes flanking shrine
    drawCedarTree(sceneBase, 34, 114, 78, 20);
    drawCedarTree(sceneBase, 50, 108, 66, 17);
    drawCedarTree(sceneBase, 122, 114, 78, 20);
    drawCedarTree(sceneBase, 106, 108, 66, 17);

    // 2. Curved mossy forest-floor island platform
    for (let y = 104; y <= 136; y++) {
      for (let x = 18; x <= 138; x++) {
        const dx = (x - 78) / 57;
        const dy = (y - 117) / 16.5;
        if (dx * dx + dy * dy > 1.0) continue;
        // Shadowed earth rim underneath top mossy deck
        const isRim = y > 123;
        let tone;
        if (isRim) {
          tone = 0.62 + dy * 0.22 + (x > 90 ? 0.14 : 0);
        } else {
          // Light dappled moss & path opening center
          const pathDist = Math.abs(x - 78) / (10 + (y - 104) * 0.9);
          if (pathDist < 0.85) tone = 0.08 + ((y + x) % 6 === 0 ? 0.14 : 0);
          else tone = 0.34 + (y - 104) * 0.015 + (((x ^ y) & 3) === 0 ? 0.18 : 0);
        }
        mask[y * W + x] = dth(x, y) < clamp(tone, 0.04, 0.90) ? K : P;
      }
    }
    stamp(sceneBase, 16, 102, 140, 138, 3);

    // Stepping stones leading under torii
    for (const [sx, sy, rx, ry] of [[78, 128, 12, 4], [75, 118, 9, 3.2], [81, 111, 7, 2.5]]) {
      for (let y = Math.floor(sy - ry); y <= Math.ceil(sy + ry); y++) {
        for (let x = Math.floor(sx - rx); x <= Math.ceil(sx + rx); x++) {
          if (Math.hypot((x - sx) / rx, (y - sy) / ry) <= 1.0) {
            mask[y * W + x] = dth(x, y) < (y > sy ? 0.42 : 0.06) ? K : P;
          }
        }
      }
      stamp(sceneBase, sx - Math.ceil(rx) - 1, sy - Math.ceil(ry) - 1, sx + Math.ceil(rx) + 1, sy + Math.ceil(ry) + 1, 1);
    }

    // 3. Vermilion-inspired engraved Torii gate dead center
    // Dark stone column plinths
    for (const px of [58, 98]) {
      for (let y = 109; y <= 118; y++) {
        for (let x = px - 7; x <= px + 7; x++) {
          mask[y * W + x] = dth(x, y) < (x > px ? 0.85 : 0.56) ? K : P;
        }
      }
      stamp(sceneBase, px - 8, 108, px + 8, 119, 2);
    }
    // Sturdy vertical pillars (hashira)
    for (const px of [58, 98]) {
      for (let y = 60; y <= 110; y++) {
        for (let x = px - 5; x <= px + 5; x++) {
          const u = (x - px) / 5;
          const tone = u < -0.3 ? 0.06 : 0.28 + u * 0.45;
          mask[y * W + x] = dth(x, y) < clamp(tone, 0.0, 0.85) ? K : P;
        }
      }
      stamp(sceneBase, px - 6, 59, px + 6, 111, 2);
    }
    // Lower crossbeam (nuki) with protruding ends
    for (let y = 71; y <= 78; y++) {
      for (let x = 44; x <= 112; x++) {
        const tone = y < 73 ? 0.04 : y > 76 ? 0.72 : 0.28 + (x > 84 ? 0.2 : 0);
        mask[y * W + x] = dth(x, y) < tone ? K : P;
      }
    }
    stamp(sceneBase, 43, 70, 113, 79, 2);

    // Central tablet plaque (gakuzuka)
    for (let y = 60; y <= 74; y++) {
      for (let x = 73; x <= 83; x++) {
        const rim = x === 73 || x === 83 || y === 60 || y === 74;
        mask[y * W + x] = rim ? K : (x === 78 && y > 63 && y < 71 ? P : K);
      }
    }
    stamp(sceneBase, 72, 59, 84, 75, 1);

    // Gracefully upturned curved kasagi lintel roof beam!
    for (let x = 38; x <= 118; x++) {
      const u = (x - 78) / 40;
      const curve = u * u * 7.5;
      const topY = Math.round(52 - curve);
      const botY = Math.round(62 - curve * 0.8);
      for (let y = topY; y <= botY; y++) {
        let tone;
        if (y < topY + 4) tone = 0.82; // dark slate top cap
        else if (y === topY + 4) tone = 0.0; // crisp sunlit white lip
        else tone = 0.26 + (y - (topY + 4)) * 0.14;
        mask[y * W + x] = dth(x, y) < clamp(tone, 0.0, 0.88) ? K : P;
      }
    }
    stamp(sceneBase, 37, 42, 119, 64, 2);
  }
  buildScene();

  function drawMistBand(arr, cx, cy, halfW, h) {
    for (let i = -2; i <= 2; i++) {
      const px = cx + i * (halfW * 0.34);
      const py = cy + (Math.abs(i) === 1 ? -1.5 : Math.abs(i) === 2 ? 1.5 : -2.5);
      const rx = halfW * 0.36;
      const ry = h * (i === 0 ? 1.1 : 0.82);
      for (let y = Math.floor(py - ry); y <= Math.ceil(py + ry); y++) {
        for (let x = Math.floor(px - rx); x <= Math.ceil(px + rx); x++) {
          if (Math.hypot((x - px) / rx, (y - py) / ry) <= 1.0) {
            const under = y > py + ry * 0.38;
            dot(mask, x, y, under && dth(x, y) < 0.22 ? K : P);
          }
        }
      }
    }
    stamp(arr, Math.floor(cx - halfW - 4), Math.floor(cy - h - 5), Math.ceil(cx + halfW + 4), Math.ceil(cy + h + 5), 1);
  }

  function drawSunMote(arr, cx, cy, r) {
    if (r < 2) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) { dot(mask, cx + i, cy, P); dot(mask, cx, cy + i, P); }
    dot(mask, cx - 1, cy - 1, P); dot(mask, cx + 1, cy + 1, P);
    stamp(arr, cx - ir - 1, cy - ir - 1, cx + ir + 1, cy + ir + 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    buf.set(sceneBase);

    // Gentle drifting white morning mist ribbons across cedar bases & torii
    const mist1X = 56 + Math.round(Math.sin(phase) * 14);
    const mist2X = 104 - Math.round(Math.sin(phase + 0.9) * 13);
    drawMistBand(buf, mist1X, 94, 30, 6.2);
    drawMistBand(buf, mist2X, 102, 26, 5.2);

    // Twinkling golden-white dappled morning sunbeams above the shrine gate
    const s1 = Math.max(0, Math.sin(phase));
    const s2 = Math.max(0, Math.sin(phase + 2.2));
    const s3 = Math.max(0, Math.sin(phase + 4.3));
    if (s1 > 0.22) drawSunMote(buf, 78, 28, 2 + s1 * 5.0);
    if (s2 > 0.22) drawSunMote(buf, 62, 36, 2 + s2 * 3.8);
    if (s3 > 0.25) drawSunMote(buf, 95, 34, 2 + s3 * 4.0);

    view.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return misty_cedar_shrine_mono;
},
function(){
const basalt_column_steps_mono = (() => {
  // 六角玄武岩の階段地形 12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const P = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const rockBase = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);
  const mask = new Uint32Array(S * S);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function dot(arr, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) arr[iy * S + ix] = c;
  }

  function disc(arr, cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) dot(arr, x, y, c);
      }
    }
  }

  function fillPoly(arr, pts, fn) {
    let minY = S, maxY = 0;
    for (const q of pts) { minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(S - 4, Math.ceil(maxY)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(3, Math.round(xs[i])); x <= Math.min(S - 4, Math.round(xs[i + 1])); x++) {
          arr[y * S + x] = fn(x, y);
        }
      }
    }
  }

  function stamp(arr, x0, y0, x1, y1, r) {
    const xa = Math.max(3, x0 - r), xb = Math.min(S - 4, x1 + r);
    const ya = Math.max(3, y0 - r), yb = Math.min(S - 4, y1 + r);
    const r2 = r * r + 0.3;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const idx = y * S + x;
        if (mask[idx]) { arr[idx] = mask[idx]; continue; }
        let edge = false;
        for (let dy = -r; dy <= r && !edge; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && mask[ny * S + nx]) { edge = true; break; }
          }
        }
        if (edge) arr[idx] = K;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * S + xa, y * S + xb + 1);
  }

  function drawHexPillar(cx, topY, botY, r, hasMoss) {
    const ry = r * 0.6;
    const p = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      p.push([cx + Math.cos(a) * r, topY + Math.sin(a) * ry]);
    }
    // Draw 3 visible vertical basalt faces (front-right, front-center, front-left)
    const faces = [
      { a: p[0], b: p[1], baseTone: 0.72, crack: true }, // right dark
      { a: p[1], b: p[2], baseTone: 0.50, crack: false }, // front mid
      { a: p[2], b: p[3], baseTone: 0.32, crack: true }   // left light
    ];
    for (const f of faces) {
      const quad = [f.a, f.b, [f.b[0], botY + (f.b[1] - topY)], [f.a[0], botY + (f.a[1] - topY)]];
      fillPoly(mask, quad, (x, y) => {
        const edge = Math.abs(x - f.a[0]) < 1.2 || Math.abs(x - f.b[0]) < 1.2;
        if (edge) return K;
        const vLine = f.crack && ((x - cx) % 6 === 0);
        const hCr = ((y - topY) % 19 === 0 && hash(x >> 2, y >> 2) > 0.4);
        const v = clamp((y - topY) / (botY - topY + 1), 0, 1);
        let tone = f.baseTone + v * 0.14 + (hash(x >> 1, y >> 1) - 0.5) * 0.08;
        if (vLine || hCr) tone += 0.24;
        return dth(x, y) < clamp(tone, 0.12, 0.90) ? K : P;
      });
    }
    // Hexagonal sunlit flat top stone cap
    fillPoly(mask, p, (x, y) => {
      const dEdge = Math.hypot((x - cx) / r, (y - topY) / ry);
      const spec = hash(x >> 1, y >> 1) > 0.88;
      let tone = 0.08 + (x > cx ? 0.12 : 0) + (dEdge > 0.82 ? 0.16 : 0);
      if (dEdge > 0.92) return K;
      if (spec) tone += 0.32;
      return dth(x, y) < clamp(tone, 0.0, 0.72) ? K : P;
    });
    // Crisp dark top bevel line dividing cap from vertical faces
    stamp(rockBase, Math.floor(cx - r - 2), Math.floor(topY - ry - 2), Math.ceil(cx + r + 2), Math.ceil(botY + ry + 3), 2);

    // Optional soft velvety moss cap & draping tuft over stone lip (bright airy clusters to contrast stone!)
    if (hasMoss) {
      for (let i = 0; i < 6; i++) {
        const mx = cx - r * 0.45 + i * (r * 0.18);
        const my = topY + ry * 0.35 + Math.sin(i * 1.9) * 3.0;
        const mr = 3.2 + (i % 2) * 1.8;
        disc(mask, mx, my, mr, P);
        // Bright botanical top with crisp shaded underside overhang
        for (let dy = -Math.ceil(mr); dy <= Math.ceil(mr); dy++) {
          for (let dx = -Math.ceil(mr); dx <= Math.ceil(mr); dx++) {
            if (dx * dx + dy * dy <= mr * mr) {
              const px = Math.round(mx + dx), py = Math.round(my + dy);
              const shade = dy > 1.2 ? 0.36 : 0.06;
              const stip = ((px + py * 2) % 5 === 0) && dy > -1;
              dot(mask, px, py, (dth(px, py) < shade || stip) ? K : P);
            }
          }
        }
      }
      stamp(rockBase, Math.floor(cx - r), Math.floor(topY - 6), Math.ceil(cx + r), Math.ceil(topY + ry + 10), 1);
    }
  }

  // Build dramatic stepped cluster back-to-front (higher back peaks stepping forward down-right!)
  const pillars = [
    [60, 34, 96, 17, false],
    [88, 38, 102, 16, true],
    [40, 56, 114, 17, true],
    [68, 52, 118, 17, false],
    [106, 56, 116, 17, true],
    [52, 76, 126, 18, false],
    [84, 72, 126, 18, true],
    [118, 76, 122, 16, false],
    [40, 98, 126, 17, true],
    [68, 96, 130, 18, false],
    [98, 96, 130, 18, true],
    [58, 116, 134, 16, false],
    [84, 116, 134, 16, false]
  ];
  for (const [cx, topY, botY, r, moss] of pillars) {
    drawHexPillar(cx, topY, botY, r, moss);
  }

  function drawDrop(arr, cx, cy, r) {
    disc(mask, cx, cy, r, P);
    dot(mask, cx, cy - Math.ceil(r + 1), P);
    stamp(arr, Math.floor(cx - r - 2), Math.floor(cy - r - 3), Math.ceil(cx + r + 2), Math.ceil(cy + r + 2), 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const u = t / 48;
    buf.set(rockBase);

    // Glistening water drops swelling & dripping off mossy basalt ledges!
    const d1 = u;
    if (d1 < 0.35) {
      drawDrop(buf, 88, 49, 1.5 + d1 * 4);
    } else if (d1 < 0.85) {
      const f = (d1 - 0.35) / 0.5;
      drawDrop(buf, 88, 51 + f * f * 24, 2.5);
    } else {
      // Tiny splash ring on lower moss cap
      const p = (d1 - 0.85) / 0.15;
      disc(buf, 88, 75, 2 + p * 3, P);
    }

    const d2 = (u + 0.5) % 1;
    if (d2 < 0.35) {
      drawDrop(buf, 98, 106, 1.4 + d2 * 3.8);
    } else if (d2 < 0.82) {
      const f = (d2 - 0.35) / 0.47;
      drawDrop(buf, 98, 108 + f * f * 18, 2.3);
    }

    // Subtle crisp mineral sparkles winking on wet top facets
    const sp1 = Math.max(0, Math.sin(u * Math.PI * 2));
    if (sp1 > 0.45) {
      const r = Math.round(sp1 * 4.5);
      for (let i = -r; i <= r; i++) { dot(buf, 60 + i, 32, K); dot(buf, 60, 32 + i, K); }
      for (let i = -r + 1; i <= r - 1; i++) { dot(buf, 60 + i, 32, P); dot(buf, 60, 32 + i, P); }
    }
    const sp2 = Math.max(0, Math.sin(u * Math.PI * 2 + 2.6));
    if (sp2 > 0.45) {
      const r = Math.round(sp2 * 4.0);
      for (let i = -r; i <= r; i++) { dot(buf, 108 + i, 56, K); dot(buf, 108, 56 + i, K); }
      for (let i = -r + 1; i <= r - 1; i++) { dot(buf, 108 + i, 56, P); dot(buf, 108, 56 + i, P); }
    }

    view.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return basalt_column_steps_mono;
}
]);
