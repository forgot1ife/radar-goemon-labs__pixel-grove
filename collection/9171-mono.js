window.pixelBatch("9171-mono",[
function(){
const equip_chainmail_shirt_mono = (() => {
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const layer = new Uint8Array(DIM * DIM);
  const touch = new Int32Array(DIM * DIM);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function toneInk(density, x, y) {
    if (density >= 0.96) return 1;
    if (density <= 0.04) return 2;
    return bayer(x, y) < density ? 1 : 2;
  }

  function paintPart(drawFn, outlineR) {
    let n = 0;
    const put = (x, y, c) => {
      const xi = x | 0;
      const yi = y | 0;
      if (xi < 3 || yi < 3 || xi > DIM - 4 || yi > DIM - 4 || !c) return;
      const i = yi * DIM + xi;
      if (!layer[i]) touch[n++] = i;
      layer[i] = c;
    };
    drawFn(put);
    if (outlineR > 0) {
      const r2 = outlineR * outlineR + 0.25;
      const rc = Math.ceil(outlineR);
      for (let k = 0; k < n; k++) {
        const idx = touch[k];
        const x = idx % DIM;
        const y = (idx / DIM) | 0;
        if (layer[idx - 1] && layer[idx + 1] && layer[idx - DIM] && layer[idx + DIM]) continue;
        for (let dy = -rc; dy <= rc; dy++) {
          const ny = y + dy;
          if (ny < 2 || ny > DIM - 3) continue;
          for (let dx = -rc; dx <= rc; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx < 2 || nx > DIM - 3) continue;
            const ni = ny * DIM + nx;
            if (!layer[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const idx = touch[k];
      buf[idx] = layer[idx];
      layer[idx] = 0;
    }
  }

  function fillPoly(put, pts, shader) {
    let lo = DIM, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    const y0 = Math.max(3, Math.floor(lo));
    const y1 = Math.min(DIM - 4, Math.ceil(hi));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.13;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) {
          xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.ceil(xs[i]));
        const xb = Math.min(DIM - 4, Math.floor(xs[i + 1]));
        for (let x = xa; x <= xb; x++) put(x, y, shader(x, y));
      }
    }
  }

  function fillEllipse(put, cx, cy, rx, ry, shader) {
    const x0 = Math.max(3, Math.floor(cx - rx));
    const x1 = Math.min(DIM - 4, Math.ceil(cx + rx));
    const y0 = Math.max(3, Math.floor(cy - ry));
    const y1 = Math.min(DIM - 4, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) put(x, y, shader(x, y, u, v, Math.sqrt(Math.max(0, 1 - d2))));
      }
    }
  }

  // Authentic interlocking steel chainmail ring shader with wave sheen
  function chainmail(x, y, light, waveBoost) {
    const row = Math.floor(y / 6);
    const ox = (row & 1) ? 4 : 0;
    const rx = (((x + ox) % 8) + 8) % 8;
    const ry = ((y % 6) + 6) % 6;
    // Small oval ring links: dark bottom/inner shadow, bright upper-left highlight arc
    const dx = rx - 3.5;
    const dy = ry - 2.5;
    const r = Math.hypot(dx * 0.88, dy * 1.15);
    const boosted = clamp(light + waveBoost * 0.55, 0, 1);
    if (r < 1.1) return 1; // hollow dark gap inside ring
    if (r > 3.05) return boosted > 0.62 ? 2 : 1; // crease between interlocking rings
    if (dy <= 0.45 && dx <= 1.6) {
      return boosted > 0.16 ? 2 : 1;
    }
    if (dy > 0.45 && dx > 0.3) {
      return boosted > 0.56 ? 2 : 1;
    }
    return toneInk(clamp(0.68 - boosted * 0.68, 0.04, 0.84), x, y);
  }

  const TOTAL = 48;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const waveX = (f / TOTAL) * 2.0 - 0.5;
    const sway = Math.sin(ph) * 1.5;

    // Main chainmail hauberk silhouette with short flared sleeves & scalloped hem
    paintPart((put) => {
      const hem = [];
      for (let i = 0; i <= 14; i++) {
        const x = 114 - i * (72 / 14);
        const tooth = (i & 1) ? 5 : 0;
        hem.push([x + sway * 0.4, 128 + tooth]);
      }
      const pts = [
        [52, 24],
        [78, 22],
        [104, 24],
        [136, 42],
        [141, 70],
        [118, 76],
        [112, 62],
        [114, 128]
      ].concat(hem).concat([
        [42, 128],
        [44, 62],
        [38, 76],
        [15, 70],
        [20, 42]
      ]);

      fillPoly(put, pts, (x, y) => {
        const u = (x - 78) / 56;
        const v = (y - 24) / 110;
        // Subtle diagonal cloth drape folds along torso
        const fold = Math.sin((x - 78) * 0.14) * 0.16;
        const baseLight = clamp(0.68 - Math.abs(u) * 0.34 - v * 0.22 + fold, 0.08, 0.94);
        // Traveling diagonal shimmer wave across the iron rings
        const sheenPos = (x - 16) / 124 + (y - 24) / 160;
        const distWave = Math.abs(sheenPos - waveX);
        const waveBoost = distWave < 0.18 ? Math.cos((distWave / 0.18) * Math.PI * 0.5) : 0;
        return chainmail(x, y, baseLight, waveBoost);
      });

      // Dark hollowed collar opening showing neck interior
      fillEllipse(put, 78, 28, 21, 9.5, (x, y, u, v) => {
        if (v < -0.15) return 1;
        return bayer(x, y) < 0.85 ? 1 : 2;
      });
      // Ribbed bright neck trim border
      for (let x = 56; x <= 100; x++) {
        const u = (x - 78) / 22;
        if (Math.abs(u) > 1) continue;
        const yBot = Math.round(28 + Math.sqrt(Math.max(0, 1 - u * u)) * 9.8);
        put(x, yBot + 1, 2);
        put(x, yBot + 2, 1);
      }

      // Leather cinched chest belt across waist
      const by = 92;
      const bPts = [
        [43, by],
        [113, by],
        [113, by + 13],
        [43, by + 13]
      ];
      fillPoly(put, bPts, (x, y) => {
        if (y === by || y === by + 12) return 1;
        if (y === by + 1 && Math.abs(x - 78) > 10) return 2;
        // Belt eyelets
        if (y === by + 6 && (x === 53 || x === 61 || x === 95 || x === 103)) return 2;
        const u = (x - 78) / 36;
        return toneInk(clamp(0.76 + Math.abs(u) * 0.16, 0.65, 0.94), x, y);
      });

      // Ornate beveled square belt buckle
      const kPts = [[69, by - 2], [87, by - 2], [87, by + 15], [69, by + 15]];
      fillPoly(put, kPts, (x, y) => {
        const inHole = x > 73 && x < 83 && y > by + 2 && y < by + 11;
        if (inHole) {
          if (Math.abs(x - 78) < 1 && y > by + 2) return 2; // prong
          return 1;
        }
        return (x < 78 || y < by + 3) ? 2 : toneInk(0.45, x, y);
      });
    }, 2.7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    buf.fill(0);
    renderScene(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_chainmail_shirt_mono;
},
function(){
const equip_wizard_robe_blue_mono = (() => {
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const layer = new Uint8Array(DIM * DIM);
  const touch = new Int32Array(DIM * DIM);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function toneInk(density, x, y) {
    if (density >= 0.96) return 1;
    if (density <= 0.04) return 2;
    return bayer(x, y) < density ? 1 : 2;
  }

  function hatchTone(density, x, y, spacing) {
    if (density > 0.88) return 1;
    if (density < 0.08) return 2;
    const d1 = (((x + y) % spacing) + spacing) % spacing === 0;
    const d2 = (((x - y) % spacing) + spacing) % spacing === 0;
    if (density > 0.62) return (d1 || d2 || bayer(x, y) < (density - 0.55) * 1.4) ? 1 : 2;
    if (density > 0.34) return (d1 || bayer(x, y) < (density - 0.25) * 0.9) ? 1 : 2;
    return bayer(x, y) < density * 0.65 ? 1 : 2;
  }

  function paintPart(drawFn, outlineR) {
    let n = 0;
    const put = (x, y, c) => {
      const xi = x | 0;
      const yi = y | 0;
      if (xi < 3 || yi < 3 || xi > DIM - 4 || yi > DIM - 4 || !c) return;
      const i = yi * DIM + xi;
      if (!layer[i]) touch[n++] = i;
      layer[i] = c;
    };
    drawFn(put);
    if (outlineR > 0) {
      const r2 = outlineR * outlineR + 0.25;
      const rc = Math.ceil(outlineR);
      for (let k = 0; k < n; k++) {
        const idx = touch[k];
        const x = idx % DIM;
        const y = (idx / DIM) | 0;
        if (layer[idx - 1] && layer[idx + 1] && layer[idx - DIM] && layer[idx + DIM]) continue;
        for (let dy = -rc; dy <= rc; dy++) {
          const ny = y + dy;
          if (ny < 2 || ny > DIM - 3) continue;
          for (let dx = -rc; dx <= rc; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx < 2 || nx > DIM - 3) continue;
            const ni = ny * DIM + nx;
            if (!layer[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const idx = touch[k];
      buf[idx] = layer[idx];
      layer[idx] = 0;
    }
  }

  function fillPoly(put, pts, shader) {
    let lo = DIM, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    const y0 = Math.max(3, Math.floor(lo));
    const y1 = Math.min(DIM - 4, Math.ceil(hi));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.13;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) {
          xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.ceil(xs[i]));
        const xb = Math.min(DIM - 4, Math.floor(xs[i + 1]));
        for (let x = xa; x <= xb; x++) put(x, y, shader(x, y));
      }
    }
  }

  function drawLine(put, x0, y0, x1, y1, rad, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rc = Math.ceil(rad);
    const r2 = rad * rad + 0.2;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -rc; dy <= rc; dy++) {
        for (let dx = -rc; dx <= rc; dx++) {
          if (dx * dx + dy * dy <= r2) put(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function drawEmbroideryStar(put, cx, cy, r) {
    const ri = Math.round(r);
    for (let i = -ri; i <= ri; i++) {
      put(cx + i, cy, 2);
      put(cx, cy + i, 2);
    }
    if (ri >= 4) {
      put(cx - 1, cy - 1, 2);
      put(cx + 1, cy + 1, 2);
      put(cx + 1, cy - 1, 2);
      put(cx - 1, cy + 1, 2);
    }
  }

  function drawCrescent(put, cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d1 = Math.hypot(dx, dy);
        const d2 = Math.hypot(dx - 2.6, dy + 0.8);
        if (d1 <= r && d2 >= r * 0.78) put(cx + dx, cy + dy, 2);
      }
    }
  }

  const TOTAL = 48;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const swayL = Math.sin(ph) * 4.5;
    const swayR = Math.sin(ph + 0.6) * 4.2;
    const hemWave = (x) => Math.sin((x - 78) * 0.08 + ph) * 3.0;

    paintPart((put) => {
      // Wide flowing robe body with flared wizard sleeves
      const hemPts = [];
      for (let i = 0; i <= 14; i++) {
        const x = 114 - i * (72 / 14) + swayL * 0.45;
        hemPts.push([x, 134 + hemWave(x)]);
      }

      const robePts = [
        [53, 21],
        [78, 18],
        [103, 21],
        [130, 44],
        [139 + swayR * 0.6, 86],
        [124 + swayR * 0.5, 92],
        [104, 72],
        [105, 84],
        [116 + swayL * 0.45, 133]
      ].concat(hemPts).concat([
        [40 + swayL * 0.45, 133],
        [51, 84],
        [52, 72],
        [32 + swayL * 0.5, 92],
        [17 + swayL * 0.6, 86],
        [26, 44]
      ]);

      fillPoly(put, robePts, (x, y) => {
        const u = (x - 78) / 56;
        const v = (y - 20) / 116;
        // Flowing drape folds in deep blue-read cross-hatch cloth
        const fold = Math.sin((x - 78) * 0.16 + swayL * 0.05) * (0.2 + v * 0.25);
        const shade = clamp(0.76 - fold * 0.34 + Math.abs(u) * 0.16 - v * 0.06, 0.38, 0.94);

        // Ornate bright white-and-ink gold trim along sleeves & bottom hem
        const nearHem = y > 125 + hemWave(x);
        const nearLeftCuff = x < 42 + swayL * 0.5 && y > 77 && y < 92;
        const nearRightCuff = x > 114 + swayR * 0.5 && y > 77 && y < 92;
        if (nearHem || nearLeftCuff || nearRightCuff) {
          if (Math.abs(y - (125 + hemWave(x))) < 1.3) return 1;
          return ((x + y) & 3) === 0 ? 1 : 2;
        }
        return hatchTone(shade, x, y, 4);
      });

      // Deep V-neck inner shadow
      const neckPts = [[59, 20], [97, 20], [78, 57]];
      fillPoly(put, neckPts, (x, y) => {
        return y < 44 && (x & 1) === 0 ? 1 : 1;
      });
      // Thick ornate bright lapel/collar trim + center seam down front
      drawLine(put, 56, 21, 78, 59, 3.0, 2);
      drawLine(put, 100, 21, 78, 59, 3.0, 2);
      drawLine(put, 78, 58, 78 + Math.round(swayL * 0.3), 125, 2.3, 2);

      // Tied waist sash belt with swaying hanging tassel tails
      drawLine(put, 51, 77, 105, 77, 3.0, 2);
      drawLine(put, 51, 80, 105, 80, 1.0, 1);
      // Hanging knot tails
      drawLine(put, 78, 79, 71 + swayL * 0.7, 112, 2.2, 2);
      drawLine(put, 78, 79, 85 + swayR * 0.7, 108, 2.2, 2);
      // Tassel knots
      drawLine(put, 71 + swayL * 0.7, 111, 70 + swayL * 0.85, 118, 2.8, 2);
      drawLine(put, 85 + swayR * 0.7, 107, 86 + swayR * 0.85, 114, 2.8, 2);

      // Celestial embroidery motifs (crescent moon + twinkling stars)
      drawCrescent(put, 63, 62, 6);
      const stars = [
        [95, 56, 0],
        [63, 102, 12],
        [97, 106, 24],
        [33 + Math.round(swayL * 0.3), 64, 36],
        [123 + Math.round(swayR * 0.3), 65, 18]
      ];
      for (const [sx, sy, off] of stars) {
        const pulse = Math.sin(((f + off) / 24) * Math.PI * 2);
        const r = pulse > 0.35 ? 5 : pulse > -0.35 ? 3 : 2;
        drawEmbroideryStar(put, sx, sy, r);
      }
    }, 2.7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    buf.fill(0);
    renderScene(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_wizard_robe_blue_mono;
},
function(){
const equip_iron_gloves_mono = (() => {
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const layer = new Uint8Array(DIM * DIM);
  const touch = new Int32Array(DIM * DIM);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function toneInk(density, x, y) {
    if (density >= 0.96) return 1;
    if (density <= 0.04) return 2;
    return bayer(x, y) < density ? 1 : 2;
  }

  function hatchTone(density, x, y, spacing) {
    if (density > 0.88) return 1;
    if (density < 0.08) return 2;
    const d1 = (((x + y) % spacing) + spacing) % spacing === 0;
    const d2 = (((x - y) % spacing) + spacing) % spacing === 0;
    if (density > 0.62) return (d1 || d2 || bayer(x, y) < (density - 0.55) * 1.4) ? 1 : 2;
    if (density > 0.34) return (d1 || bayer(x, y) < (density - 0.25) * 0.9) ? 1 : 2;
    return bayer(x, y) < density * 0.65 ? 1 : 2;
  }

  function paintPart(drawFn, outlineR) {
    let n = 0;
    const put = (x, y, c) => {
      const xi = x | 0;
      const yi = y | 0;
      if (xi < 3 || yi < 3 || xi > DIM - 4 || yi > DIM - 4 || !c) return;
      const i = yi * DIM + xi;
      if (!layer[i]) touch[n++] = i;
      layer[i] = c;
    };
    drawFn(put);
    if (outlineR > 0) {
      const r2 = outlineR * outlineR + 0.25;
      const rc = Math.ceil(outlineR);
      for (let k = 0; k < n; k++) {
        const idx = touch[k];
        const x = idx % DIM;
        const y = (idx / DIM) | 0;
        if (layer[idx - 1] && layer[idx + 1] && layer[idx - DIM] && layer[idx + DIM]) continue;
        for (let dy = -rc; dy <= rc; dy++) {
          const ny = y + dy;
          if (ny < 2 || ny > DIM - 3) continue;
          for (let dx = -rc; dx <= rc; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx < 2 || nx > DIM - 3) continue;
            const ni = ny * DIM + nx;
            if (!layer[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const idx = touch[k];
      buf[idx] = layer[idx];
      layer[idx] = 0;
    }
  }

  function fillPoly(put, pts, shader) {
    let lo = DIM, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    const y0 = Math.max(3, Math.floor(lo));
    const y1 = Math.min(DIM - 4, Math.ceil(hi));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.13;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) {
          xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.ceil(xs[i]));
        const xb = Math.min(DIM - 4, Math.floor(xs[i + 1]));
        for (let x = xa; x <= xb; x++) put(x, y, shader(x, y));
      }
    }
  }

  function fillEllipse(put, cx, cy, rx, ry, shader) {
    const x0 = Math.max(3, Math.floor(cx - rx));
    const x1 = Math.min(DIM - 4, Math.ceil(cx + rx));
    const y0 = Math.max(3, Math.floor(cy - ry));
    const y1 = Math.min(DIM - 4, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) put(x, y, shader(x, y, u, v, Math.sqrt(Math.max(0, 1 - d2))));
      }
    }
  }

  function drawGauntlet(cx, side, grip, sheenY) {
    // Flared wrist cuff + dark leather strap interior
    paintPart((put) => {
      const cuffPts = [
        [cx - 21, 78],
        [cx + 21, 78],
        [cx + 26, 128],
        [cx - 26, 128]
      ];
      fillPoly(put, cuffPts, (x, y) => {
        const u = (x - cx) / 25;
        const sheen = Math.abs(y - sheenY) < 6;
        if (sheen) return 2;
        if (y > 120) return 1; // thick dark bottom cuff rim
        if (Math.abs(y - 95) < 1.4 || Math.abs(y - 108) < 1.4) return 1;
        if (Math.abs(y - 92) < 1.0 && Math.abs(u) < 0.78) return 2;
        const curveL = Math.cos((u + 0.28) * 1.45);
        const d = clamp(0.68 - curveL * 0.66 + (y - 78) * 0.004, 0.04, 0.84);
        return hatchTone(d, x, y, 4);
      });
      // Cuff brass-style edge rivets
      put(cx - 17, 86, 2);
      put(cx + 17, 86, 2);
      put(cx - 19, 114, 2);
      put(cx + 19, 114, 2);
    }, 2.6);

    // Thumb plate sticking cleanly toward inner side
    paintPart((put) => {
      const tx = cx - side * 22;
      const ty = 62 + grip;
      fillEllipse(put, tx, ty, 7.5, 13, (x, y, u, v, z) => {
        if (Math.abs(v) < 0.12) return 1;
        const l = clamp(-0.5 * u - 0.45 * v + 0.72 * z, 0, 1);
        return l > 0.62 ? 2 : toneInk(clamp(0.68 - l * 0.6, 0.14, 0.84), x, y);
      });
    }, 2.4);

    // Metacarpal back-of-hand plate with knuckle ridge
    paintPart((put) => {
      const handPts = [
        [cx - 21, 52 + grip],
        [cx + 21, 52 + grip],
        [cx + 20, 82],
        [cx - 20, 82]
      ];
      fillPoly(put, handPts, (x, y) => {
        const u = (x - cx) / 21;
        if (Math.abs(y - sheenY) < 6) return 2;
        // Articulated horizontal wrist lames
        if (Math.abs(y - 67) < 1.3 || Math.abs(y - 74) < 1.2) return 1;
        if (Math.abs(y - 65) < 1.1 && Math.abs(u) < 0.78) return 2;
        const curveL = Math.cos((u + 0.25) * 1.4);
        const d = clamp(0.66 - curveL * 0.58, 0.08, 0.84);
        return toneInk(d, x, y);
      });
    }, 2.6);

    // 4 articulated steel fingers curled upward
    for (let i = 0; i < 4; i++) {
      const fx = cx - 15 + i * 10;
      const fh = i === 1 || i === 2 ? 26 : 22;
      const fy = 53 + grip - fh;
      paintPart((put) => {
        fillEllipse(put, fx, fy + fh * 0.55, 5.2, fh * 0.55, (x, y, u, v, z) => {
          // Segmented finger plate seams
          if (Math.abs(v + 0.18) < 0.12 || Math.abs(v - 0.35) < 0.12) return 1;
          const l = clamp(-0.55 * u - 0.45 * v + 0.7 * z, 0, 1);
          return l > 0.58 ? 2 : toneInk(clamp(0.72 - l * 0.68, 0.08, 0.86), x, y);
        });
      }, 2.0);
    }
  }

  const TOTAL = 36;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const gripL = Math.round(Math.sin(ph) * 2.5);
    const gripR = Math.round(Math.sin(ph + 0.7) * 2.5);
    const sheenY = 24 + ((f / TOTAL) * 116);

    drawGauntlet(46, -1, gripL, sheenY);
    drawGauntlet(110, 1, gripR, sheenY - 12);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    buf.fill(0);
    renderScene(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_gloves_mono;
},
function(){
const equip_gold_crown_mono = (() => {
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const layer = new Uint8Array(DIM * DIM);
  const touch = new Int32Array(DIM * DIM);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function toneInk(density, x, y) {
    if (density >= 0.96) return 1;
    if (density <= 0.04) return 2;
    return bayer(x, y) < density ? 1 : 2;
  }

  function hatchTone(density, x, y, spacing) {
    if (density > 0.88) return 1;
    if (density < 0.08) return 2;
    const d1 = (((x + y) % spacing) + spacing) % spacing === 0;
    const d2 = (((x - y) % spacing) + spacing) % spacing === 0;
    if (density > 0.62) return (d1 || d2 || bayer(x, y) < (density - 0.55) * 1.4) ? 1 : 2;
    if (density > 0.34) return (d1 || bayer(x, y) < (density - 0.25) * 0.9) ? 1 : 2;
    return bayer(x, y) < density * 0.65 ? 1 : 2;
  }

  function paintPart(drawFn, outlineR) {
    let n = 0;
    const put = (x, y, c) => {
      const xi = x | 0;
      const yi = y | 0;
      if (xi < 3 || yi < 3 || xi > DIM - 4 || yi > DIM - 4 || !c) return;
      const i = yi * DIM + xi;
      if (!layer[i]) touch[n++] = i;
      layer[i] = c;
    };
    drawFn(put);
    if (outlineR > 0) {
      const r2 = outlineR * outlineR + 0.25;
      const rc = Math.ceil(outlineR);
      for (let k = 0; k < n; k++) {
        const idx = touch[k];
        const x = idx % DIM;
        const y = (idx / DIM) | 0;
        if (layer[idx - 1] && layer[idx + 1] && layer[idx - DIM] && layer[idx + DIM]) continue;
        for (let dy = -rc; dy <= rc; dy++) {
          const ny = y + dy;
          if (ny < 2 || ny > DIM - 3) continue;
          for (let dx = -rc; dx <= rc; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx < 2 || nx > DIM - 3) continue;
            const ni = ny * DIM + nx;
            if (!layer[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const idx = touch[k];
      buf[idx] = layer[idx];
      layer[idx] = 0;
    }
  }

  function fillPoly(put, pts, shader) {
    let lo = DIM, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    const y0 = Math.max(3, Math.floor(lo));
    const y1 = Math.min(DIM - 4, Math.ceil(hi));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.13;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) {
          xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.ceil(xs[i]));
        const xb = Math.min(DIM - 4, Math.floor(xs[i + 1]));
        for (let x = xa; x <= xb; x++) put(x, y, shader(x, y));
      }
    }
  }

  function fillEllipse(put, cx, cy, rx, ry, shader) {
    const x0 = Math.max(3, Math.floor(cx - rx));
    const x1 = Math.min(DIM - 4, Math.ceil(cx + rx));
    const y0 = Math.max(3, Math.floor(cy - ry));
    const y1 = Math.min(DIM - 4, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) put(x, y, shader(x, y, u, v, Math.sqrt(Math.max(0, 1 - d2))));
      }
    }
  }

  function drawSpark(x, y, r) {
    const xi = Math.round(x), yi = Math.round(y), ri = Math.round(r);
    if (ri < 2) return;
    const putDirect = (px, py, c) => {
      if (px >= 3 && py >= 3 && px <= DIM - 4 && py <= DIM - 4) buf[py * DIM + px] = c;
    };
    for (let i = -ri - 1; i <= ri + 1; i++) {
      putDirect(xi + i, yi - 1, 1);
      putDirect(xi + i, yi + 1, 1);
      putDirect(xi - 1, yi + i, 1);
      putDirect(xi + 1, yi + i, 1);
    }
    putDirect(xi - ri - 2, yi, 1);
    putDirect(xi + ri + 2, yi, 1);
    putDirect(xi, yi - ri - 2, 1);
    putDirect(xi, yi + ri - 2, 1);
    for (let i = -ri; i <= ri; i++) {
      putDirect(xi + i, yi, 2);
      putDirect(xi, yi + i, 2);
    }
    if (ri > 4) {
      putDirect(xi - 1, yi - 1, 2);
      putDirect(xi + 1, yi - 1, 2);
      putDirect(xi - 1, yi + 1, 2);
      putDirect(xi + 1, yi + 1, 2);
    }
  }

  const TOTAL = 48;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);

    // Rich crimson velvet cushion peeking up inside the crown
    paintPart((put) => {
      fillEllipse(put, 78, 72 + bob, 46, 32, (x, y, u, v, z) => {
        // Tufted soft velvet folds
        const tuft = Math.cos(u * 4.5);
        const l = clamp(-0.35 * u - 0.55 * v + 0.65 * z + tuft * 0.14, 0, 1);
        return hatchTone(clamp(0.84 - l * 0.58, 0.34, 0.94), x, y, 3);
      });
    }, 2.4);

    // Ornate 5-peak royal golden crown front facade
    paintPart((put) => {
      const crownPts = [
        [20, 62 + bob],
        [43, 86 + bob],
        [52, 52 + bob],
        [67, 82 + bob],
        [78, 36 + bob],
        [89, 82 + bob],
        [104, 52 + bob],
        [113, 86 + bob],
        [136, 62 + bob],
        [124, 126 + bob],
        [78, 134 + bob],
        [32, 126 + bob]
      ];
      fillPoly(put, crownPts, (x, y) => {
        const u = (x - 78) / 58;
        const curveY = 104 + Math.cos(u * 1.45) * 6 + bob;
        const baseY = 123 + Math.cos(u * 1.45) * 6 + bob;
        // Lower jeweled gold headband moldings
        if (Math.abs(y - curveY) < 1.6 || Math.abs(y - baseY) < 1.6) return 1;
        if (y > curveY + 1.5 && y < baseY - 1.5) {
          const l = clamp(0.96 - Math.abs(u + 0.28) * 0.36, 0.32, 1.0);
          return toneInk(1 - l * 0.94, x, y);
        }
        // Upper spikes bright metallic gold with crisp edge bevels
        const sheen = clamp(0.98 - Math.abs(u + 0.25) * 0.44 - (y - (36 + bob)) * 0.0018, 0.26, 1.0);
        return toneInk(1 - sheen * 0.95, x, y);
      });

      // Beaded filigree pearl rim along upper & lower band borders
      for (let i = -9; i <= 9; i++) {
        const bx = 78 + i * 5;
        const u = (bx - 78) / 58;
        const by = 101 + Math.cos(u * 1.45) * 6 + bob;
        fillEllipse(put, bx, by, 1.9, 1.9, () => 2);
      }

      // Cross-fleur finial atop center peak
      fillPoly(put, [
        [75, 24 + bob], [81, 24 + bob], [81, 30 + bob], [87, 30 + bob],
        [87, 36 + bob], [81, 36 + bob], [81, 42 + bob], [75, 42 + bob],
        [75, 36 + bob], [69, 36 + bob], [69, 30 + bob], [75, 30 + bob]
      ], (x, y) => (x < 78 || y < 32 + bob) ? 2 : toneInk(0.32, x, y));

      // Pearl orb finials on the 4 side spikes
      const orbs = [
        [20, 58 + bob, 6.5],
        [52, 48 + bob, 6.0],
        [104, 48 + bob, 6.0],
        [136, 58 + bob, 6.5]
      ];
      for (const [ox, oy, r] of orbs) {
        fillEllipse(put, ox, oy, r, r, (x, y, u, v, z) => {
          const l = clamp(-0.5 * u - 0.55 * v + 0.68 * z, 0, 1);
          return l > 0.52 ? 2 : toneInk(clamp(0.76 - l * 0.72, 0.14, 0.88), x, y);
        });
      }

      // Bezel-set jewels around the crown band (alternate dark ruby & crisp sapphire tones)
      const jewels = [
        [45, 114 + bob, 6.5, 6.5, true],
        [61, 117 + bob, 5.2, 5.2, false],
        [78, 119 + bob, 9.5, 8.0, true],
        [95, 117 + bob, 5.2, 5.2, false],
        [111, 114 + bob, 6.5, 6.5, true]
      ];
      for (const [jx, jy, rx, ry, isRuby] of jewels) {
        fillEllipse(put, jx, jy, rx + 2.0, ry + 2.0, () => 1);
        fillEllipse(put, jx, jy, rx, ry, (x, y, u, v, z) => {
          if (Math.hypot(u + 0.34, v + 0.34) < 0.32) return 2;
          const l = clamp(-0.4 * u - 0.45 * v + 0.75 * z, 0, 1);
          return isRuby
            ? toneInk(clamp(0.82 - l * 0.58, 0.18, 0.9), x, y)
            : hatchTone(clamp(0.68 - l * 0.56, 0.12, 0.82), x, y, 3);
        });
      }
    }, 2.7);

    // Sequential sparkling bursts hopping across the crown's gems & peaks
    const sparkTargets = [
      [78, 29 + bob, 0, 9],
      [78, 117 + bob, 12, 9],
      [45, 113 + bob, 24, 7],
      [111, 113 + bob, 32, 7],
      [52, 47 + bob, 40, 6]
    ];
    for (const [sx, sy, off, maxR] of sparkTargets) {
      const t = (f + TOTAL - off) % TOTAL;
      if (t < 11) {
        const r = Math.round(maxR * Math.sin((t / 11) * Math.PI));
        if (r >= 2) drawSpark(sx, sy, r);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    buf.fill(0);
    renderScene(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_gold_crown_mono;
},
function(){
const equip_emerald_pendant_mono = (() => {
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const layer = new Uint8Array(DIM * DIM);
  const touch = new Int32Array(DIM * DIM);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function toneInk(density, x, y) {
    if (density >= 0.96) return 1;
    if (density <= 0.04) return 2;
    return bayer(x, y) < density ? 1 : 2;
  }

  function hatchTone(density, x, y, spacing) {
    if (density > 0.88) return 1;
    if (density < 0.08) return 2;
    const d1 = (((x + y) % spacing) + spacing) % spacing === 0;
    const d2 = (((x - y) % spacing) + spacing) % spacing === 0;
    if (density > 0.62) return (d1 || d2 || bayer(x, y) < (density - 0.55) * 1.4) ? 1 : 2;
    if (density > 0.34) return (d1 || bayer(x, y) < (density - 0.25) * 0.9) ? 1 : 2;
    return bayer(x, y) < density * 0.65 ? 1 : 2;
  }

  function paintPart(drawFn, outlineR) {
    let n = 0;
    const put = (x, y, c) => {
      const xi = x | 0;
      const yi = y | 0;
      if (xi < 3 || yi < 3 || xi > DIM - 4 || yi > DIM - 4 || !c) return;
      const i = yi * DIM + xi;
      if (!layer[i]) touch[n++] = i;
      layer[i] = c;
    };
    drawFn(put);
    if (outlineR > 0) {
      const r2 = outlineR * outlineR + 0.25;
      const rc = Math.ceil(outlineR);
      for (let k = 0; k < n; k++) {
        const idx = touch[k];
        const x = idx % DIM;
        const y = (idx / DIM) | 0;
        if (layer[idx - 1] && layer[idx + 1] && layer[idx - DIM] && layer[idx + DIM]) continue;
        for (let dy = -rc; dy <= rc; dy++) {
          const ny = y + dy;
          if (ny < 2 || ny > DIM - 3) continue;
          for (let dx = -rc; dx <= rc; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx < 2 || nx > DIM - 3) continue;
            const ni = ny * DIM + nx;
            if (!layer[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const idx = touch[k];
      buf[idx] = layer[idx];
      layer[idx] = 0;
    }
  }

  function fillPoly(put, pts, shader) {
    let lo = DIM, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    const y0 = Math.max(3, Math.floor(lo));
    const y1 = Math.min(DIM - 4, Math.ceil(hi));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.13;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) {
          xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.ceil(xs[i]));
        const xb = Math.min(DIM - 4, Math.floor(xs[i + 1]));
        for (let x = xa; x <= xb; x++) put(x, y, shader(x, y));
      }
    }
  }

  function fillEllipse(put, cx, cy, rx, ry, shader) {
    const x0 = Math.max(3, Math.floor(cx - rx));
    const x1 = Math.min(DIM - 4, Math.ceil(cx + rx));
    const y0 = Math.max(3, Math.floor(cy - ry));
    const y1 = Math.min(DIM - 4, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) put(x, y, shader(x, y, u, v, Math.sqrt(Math.max(0, 1 - d2))));
      }
    }
  }

  function drawSpark(x, y, r) {
    const xi = Math.round(x), yi = Math.round(y), ri = Math.round(r);
    if (ri < 2) return;
    const putDirect = (px, py, c) => {
      if (px >= 3 && py >= 3 && px <= DIM - 4 && py <= DIM - 4) buf[py * DIM + px] = c;
    };
    for (let i = -ri - 1; i <= ri + 1; i++) {
      putDirect(xi + i, yi - 1, 1);
      putDirect(xi + i, yi + 1, 1);
      putDirect(xi - 1, yi + i, 1);
      putDirect(xi + 1, yi + i, 1);
    }
    putDirect(xi - ri - 2, yi, 1);
    putDirect(xi + ri + 2, yi, 1);
    putDirect(xi, yi - ri - 2, 1);
    putDirect(xi, yi + ri - 2, 1);
    for (let i = -ri; i <= ri; i++) {
      putDirect(xi + i, yi, 2);
      putDirect(xi, yi + i, 2);
    }
    if (ri > 4) {
      putDirect(xi - 1, yi - 1, 2);
      putDirect(xi + 1, yi - 1, 2);
      putDirect(xi - 1, yi + 1, 2);
      putDirect(xi + 1, yi + 1, 2);
    }
  }

  const TOTAL = 48;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const swing = Math.sin(ph) * 0.08;
    const px = 78 + Math.sin(swing) * 58;
    const py = 104;
    const rot = (x, y) => {
      const dx = x - 78, dy = y - 62;
      const c = Math.cos(swing), s = Math.sin(swing);
      return [78 + dx * c - dy * s, 62 + dx * s + dy * c];
    };

    // Ornate linked gold chain arching from top to pendant bail
    paintPart((put) => {
      const links = 19;
      for (let i = 0; i <= links; i++) {
        const t = i / links;
        const a = Math.PI * 0.08 + t * Math.PI * 0.84;
        // Classic V-arch draped necklace curve
        const lx = 78 + Math.cos(Math.PI * (1 - t)) * 49;
        const ly = 21 + Math.pow(Math.sin(t * Math.PI), 0.78) * 44;
        const shift = (t > 0.25 && t < 0.75) ? Math.sin(swing) * (t - 0.5) * 20 : 0;
        const cx = lx + (i === links / 2 ? shift : Math.sin(swing) * (ly - 21) * 0.14);
        fillEllipse(put, cx, ly, 4.9, 3.8, (x, y, u, v) => {
          if (Math.hypot(u, v) < 0.34 && (i & 1) === 0) return 1;
          return v < 0 ? 2 : toneInk(0.45, x, y);
        });
        if (i === 0 || i === links) {
          fillEllipse(put, lx, ly + 1, 3.8, 3.8, () => 2);
        }
        void a;
      }
      // Upper back chain arc behind neck so loop reads fully closed
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const lx = 31 + t * 94;
        const ly = 19 - Math.sin(t * Math.PI) * 5;
        fillEllipse(put, lx, ly, 4.3, 3.0, (x, y, u, v) => (v < 0 ? 2 : toneInk(0.42, x, y)));
      }
    }, 2.0);

    // Ornate sculpted golden bail & pronged teardrop bezel setting
    paintPart((put) => {
      // Bail ring at top of pendant
      const bail = rot(78, 64);
      fillEllipse(put, bail[0], bail[1], 7.5, 9.5, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.38) return 1;
        return u + v < 0.1 ? 2 : toneInk(0.46, x, y);
      });

      // Outer ornate scalloped gold bezel setting cradling the emerald
      const bezelPts = [
        [78, 67], [96, 84], [107, 108], [103, 128], [78, 141],
        [53, 128], [49, 108], [60, 84]
      ].map(([x, y]) => rot(x, y));
      fillPoly(put, bezelPts, (x, y) => {
        const dx = x - px, dy = y - py;
        const rimGlow = dx < 2 && dy < 4;
        return rimGlow ? 2 : toneInk(clamp(0.46 + dx * 0.015 + dy * 0.008, 0.2, 0.8), x, y);
      });

      // Large faceted teardrop emerald crystal
      const gemPts = [
        [78, 73], [92, 87], [101, 108], [97, 124], [78, 134],
        [59, 124], [55, 108], [64, 87]
      ].map(([x, y]) => rot(x, y));
      const tTop = rot(78, 86), tLeft = rot(68, 106), tRight = rot(88, 106), tBot = rot(78, 123);

      fillPoly(put, gemPts, (x, y) => {
        const dx = x - px, dy = y - py;
        const inTable = dy > (tTop[1] - py) && dy < (tBot[1] - py) && Math.abs(dx) < 10.5 - Math.abs(dy - 2) * 0.28;
        // Facet lines dividing crisp gem planes
        if (Math.abs(Math.abs(dx) - (10.5 - Math.abs(dy - 2) * 0.25)) < 1.1 && dy > -18 && dy < 20) return 1;
        if (inTable) {
          // Bright luminous emerald core with sweeping diagonal glint
          const glint = Math.abs((dx + dy * 0.8) - Math.sin(ph) * 8);
          if (glint < 3.6) return 2;
          return toneInk(clamp(0.14 + (dy + 16) * 0.012, 0.04, 0.42), x, y);
        }
        // Surrounding angled crystal facets: mirror white upper-left, cross-hatched deep shadow lower-right
        if (dx < -4 && dy < 4) return 2;
        if (dx < 0 && dy >= 4) return hatchTone(0.46, x, y, 4);
        if (dx >= 0 && dy < 2) return toneInk(0.28, x, y);
        return hatchTone(0.76, x, y, 4);
      });
      void tLeft; void tRight;

      // Crisp small gold holding prongs gripping the emerald edges
      for (const [gx, gy] of [[61, 90], [95, 90], [56, 118], [100, 118]]) {
        const gp = rot(gx, gy);
        fillEllipse(put, gp[0], gp[1], 3.1, 3.1, () => 2);
      }
    }, 2.6);

    // Twinkling emerald light star glints
    const t1 = f % 24;
    if (t1 < 11) {
      const p = rot(71, 95);
      drawSpark(p[0], p[1], Math.round(9 * Math.sin((t1 / 11) * Math.PI)));
    }
    const t2 = (f + 12) % 24;
    if (t2 < 11) {
      const p = rot(86, 118);
      drawSpark(p[0], p[1], Math.round(7 * Math.sin((t2 / 11) * Math.PI)));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    buf.fill(0);
    renderScene(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_emerald_pendant_mono;
},
function(){
const equip_feather_hat_mono = (() => {
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const layer = new Uint8Array(DIM * DIM);
  const touch = new Int32Array(DIM * DIM);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function toneInk(density, x, y) {
    if (density >= 0.96) return 1;
    if (density <= 0.04) return 2;
    return bayer(x, y) < density ? 1 : 2;
  }

  function hatchTone(density, x, y, spacing) {
    if (density > 0.88) return 1;
    if (density < 0.08) return 2;
    const d1 = (((x + y) % spacing) + spacing) % spacing === 0;
    const d2 = (((x - y) % spacing) + spacing) % spacing === 0;
    if (density > 0.62) return (d1 || d2 || bayer(x, y) < (density - 0.55) * 1.4) ? 1 : 2;
    if (density > 0.34) return (d1 || bayer(x, y) < (density - 0.25) * 0.9) ? 1 : 2;
    return bayer(x, y) < density * 0.65 ? 1 : 2;
  }

  function paintPart(drawFn, outlineR) {
    let n = 0;
    const put = (x, y, c) => {
      const xi = x | 0;
      const yi = y | 0;
      if (xi < 3 || yi < 3 || xi > DIM - 4 || yi > DIM - 4 || !c) return;
      const i = yi * DIM + xi;
      if (!layer[i]) touch[n++] = i;
      layer[i] = c;
    };
    drawFn(put);
    if (outlineR > 0) {
      const r2 = outlineR * outlineR + 0.25;
      const rc = Math.ceil(outlineR);
      for (let k = 0; k < n; k++) {
        const idx = touch[k];
        const x = idx % DIM;
        const y = (idx / DIM) | 0;
        if (layer[idx - 1] && layer[idx + 1] && layer[idx - DIM] && layer[idx + DIM]) continue;
        for (let dy = -rc; dy <= rc; dy++) {
          const ny = y + dy;
          if (ny < 2 || ny > DIM - 3) continue;
          for (let dx = -rc; dx <= rc; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx < 2 || nx > DIM - 3) continue;
            const ni = ny * DIM + nx;
            if (!layer[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const idx = touch[k];
      buf[idx] = layer[idx];
      layer[idx] = 0;
    }
  }

  function fillPoly(put, pts, shader) {
    let lo = DIM, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    const y0 = Math.max(3, Math.floor(lo));
    const y1 = Math.min(DIM - 4, Math.ceil(hi));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.13;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) {
          xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.ceil(xs[i]));
        const xb = Math.min(DIM - 4, Math.floor(xs[i + 1]));
        for (let x = xa; x <= xb; x++) put(x, y, shader(x, y));
      }
    }
  }

  function fillEllipse(put, cx, cy, rx, ry, shader) {
    const x0 = Math.max(3, Math.floor(cx - rx));
    const x1 = Math.min(DIM - 4, Math.ceil(cx + rx));
    const y0 = Math.max(3, Math.floor(cy - ry));
    const y1 = Math.min(DIM - 4, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) put(x, y, shader(x, y, u, v, Math.sqrt(Math.max(0, 1 - d2))));
      }
    }
  }

  const TOTAL = 48;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const sway = Math.sin(ph) * 6.5;
    const bob = Math.round(Math.sin(ph) * 1.2);

    // Tall sweeping arched plume feather swaying gently on the right
    paintPart((put) => {
      const steps = 28;
      const leftEdge = [];
      const rightEdge = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const bend = t * t * sway;
        // Graceful S-curve plume rising from band (92, 92) to (124, 20)
        const cx = 92 + t * 28 + Math.sin(t * Math.PI * 1.2) * 10 + bend;
        const cy = 94 - t * 74;
        const width = Math.sin(Math.pow(t, 0.72) * Math.PI) * 15.5;
        // Subtle feather barb notches along outer rim
        const notch = (i % 4 === 0 && t > 0.18 && t < 0.9) ? -2.8 : 0;
        leftEdge.push([cx - width - notch * 0.5, cy - width * 0.2]);
        rightEdge.push([cx + width + notch, cy + width * 0.2]);
      }
      const fPts = leftEdge.concat(rightEdge.reverse());
      fillPoly(put, fPts, (x, y) => {
        const t = clamp((94 - y) / 74, 0, 1);
        const cx = 92 + t * 28 + Math.sin(t * Math.PI * 1.2) * 10 + t * t * sway;
        const dx = x - cx;
        // Central gleaming white quill rachis shaft
        if (Math.abs(dx) < 1.35) return 2;
        // Curved fine feather barb engraving lines
        const barbPhase = Math.sin((y - Math.abs(dx) * 0.55) * 0.95);
        if (barbPhase < -0.62) return 1;
        // Dramatic dark-to-light feather tip striping
        if (t > 0.72 && dx > -4) return toneInk(0.76, x, y);
        return dx < 0
          ? toneInk(clamp(0.18 + t * 0.18, 0.08, 0.48), x, y)
          : toneInk(clamp(0.42 + t * 0.24, 0.26, 0.76), x, y);
      });
    }, 2.4);

    // Wide pinched bard felt hat crown (angled slightly for jaunty silhouette)
    paintPart((put) => {
      const crownPts = [
        [33, 98 + bob],
        [36, 66 + bob],
        [52, 46 + bob],
        [72, 43 + bob],
        [94, 52 + bob],
        [108, 72 + bob],
        [114, 96 + bob]
      ];
      fillPoly(put, crownPts, (x, y) => {
        const u = (x - 68) / 42;
        const v = (y - (44 + bob)) / 54;
        // Soft pinch crease along upper crown
        const crease = Math.abs((x - 62) + (y - (56 + bob)) * 0.45);
        if (crease < 1.5 && y < 74 + bob) return 1;
        const l = clamp(0.68 - u * 0.4 - v * 0.2, 0.08, 0.96);
        return hatchTone(clamp(0.8 - l * 0.56, 0.16, 0.88), x, y, 4);
      });

      // Leather hatband wrapping the crown base
      const bandPts = [
        [34, 86 + bob],
        [68, 92 + bob],
        [112, 85 + bob],
        [114, 98 + bob],
        [68, 105 + bob],
        [32, 99 + bob]
      ];
      fillPoly(put, bandPts, (x, y) => {
        if (y < 89 + bob && x < 74) return toneInk(0.55, x, y);
        return toneInk(0.84, x, y);
      });

      // Gleaming rectangular brass-style buckle on hatband
      const bPts = [
        [54, 87 + bob],
        [71, 89 + bob],
        [70, 105 + bob],
        [53, 103 + bob]
      ];
      fillPoly(put, bPts, (x, y) => {
        const inHole = x > 57 && x < 67 && y > 91 + bob && y < 101 + bob;
        if (inHole) return 1;
        return (x < 62 || y < 93 + bob) ? 2 : toneInk(0.35, x, y);
      });
    }, 2.6);

    // Gracefully upturned wide brim sweeping left & right
    paintPart((put) => {
      const brimPts = [
        [15, 114 + bob],
        [24, 94 + bob],
        [40, 96 + bob],
        [68, 102 + bob],
        [108, 95 + bob],
        [124, 86 + bob],
        [134, 96 + bob],
        [124, 116 + bob],
        [94, 126 + bob],
        [56, 128 + bob],
        [26, 124 + bob]
      ];
      fillPoly(put, brimPts, (x, y) => {
        const u = (x - 74) / 60;
        const rimLine = 112 + bob - Math.pow(u, 2) * 14 + u * 6;
        // Upper lit brim edge vs deep cross-hatched underside brim shadow
        if (y < rimLine) {
          return y < rimLine - 8 ? 2 : toneInk(clamp(0.24 + u * 0.24, 0.08, 0.52), x, y);
        }
        return hatchTone(clamp(0.68 + u * 0.16, 0.44, 0.88), x, y, 4);
      });

      // Tiny highlight fold along brim front edge
      fillEllipse(put, 54, 110 + bob, 14, 2.2, () => 2);
    }, 2.7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    buf.fill(0);
    renderScene(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_feather_hat_mono;
},
function(){
const tool_yellow_potion_mono = (() => {
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const layer = new Uint8Array(DIM * DIM);
  const touch = new Int32Array(DIM * DIM);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function toneInk(density, x, y) {
    if (density >= 0.96) return 1;
    if (density <= 0.04) return 2;
    return bayer(x, y) < density ? 1 : 2;
  }

  function hatchTone(density, x, y, spacing) {
    if (density > 0.88) return 1;
    if (density < 0.08) return 2;
    const d1 = (((x + y) % spacing) + spacing) % spacing === 0;
    const d2 = (((x - y) % spacing) + spacing) % spacing === 0;
    if (density > 0.62) return (d1 || d2 || bayer(x, y) < (density - 0.55) * 1.4) ? 1 : 2;
    if (density > 0.34) return (d1 || bayer(x, y) < (density - 0.25) * 0.9) ? 1 : 2;
    return bayer(x, y) < density * 0.65 ? 1 : 2;
  }

  function paintPart(drawFn, outlineR) {
    let n = 0;
    const put = (x, y, c) => {
      const xi = x | 0;
      const yi = y | 0;
      if (xi < 3 || yi < 3 || xi > DIM - 4 || yi > DIM - 4 || !c) return;
      const i = yi * DIM + xi;
      if (!layer[i]) touch[n++] = i;
      layer[i] = c;
    };
    drawFn(put);
    if (outlineR > 0) {
      const r2 = outlineR * outlineR + 0.25;
      const rc = Math.ceil(outlineR);
      for (let k = 0; k < n; k++) {
        const idx = touch[k];
        const x = idx % DIM;
        const y = (idx / DIM) | 0;
        if (layer[idx - 1] && layer[idx + 1] && layer[idx - DIM] && layer[idx + DIM]) continue;
        for (let dy = -rc; dy <= rc; dy++) {
          const ny = y + dy;
          if (ny < 2 || ny > DIM - 3) continue;
          for (let dx = -rc; dx <= rc; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx < 2 || nx > DIM - 3) continue;
            const ni = ny * DIM + nx;
            if (!layer[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const idx = touch[k];
      buf[idx] = layer[idx];
      layer[idx] = 0;
    }
  }

  function fillPoly(put, pts, shader) {
    let lo = DIM, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    const y0 = Math.max(3, Math.floor(lo));
    const y1 = Math.min(DIM - 4, Math.ceil(hi));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.13;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) {
          xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.ceil(xs[i]));
        const xb = Math.min(DIM - 4, Math.floor(xs[i + 1]));
        for (let x = xa; x <= xb; x++) put(x, y, shader(x, y));
      }
    }
  }

  function fillEllipse(put, cx, cy, rx, ry, shader) {
    const x0 = Math.max(3, Math.floor(cx - rx));
    const x1 = Math.min(DIM - 4, Math.ceil(cx + rx));
    const y0 = Math.max(3, Math.floor(cy - ry));
    const y1 = Math.min(DIM - 4, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) put(x, y, shader(x, y, u, v, Math.sqrt(Math.max(0, 1 - d2))));
      }
    }
  }

  function drawLine(put, x0, y0, x1, y1, rad, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rc = Math.ceil(rad);
    const r2 = rad * rad + 0.2;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -rc; dy <= rc; dy++) {
        for (let dx = -rc; dx <= rc; dx++) {
          if (dx * dx + dy * dy <= r2) put(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function drawSpark(x, y, r) {
    const xi = Math.round(x), yi = Math.round(y), ri = Math.round(r);
    if (ri < 2) return;
    const putDirect = (px, py, c) => {
      if (px >= 3 && py >= 3 && px <= DIM - 4 && py <= DIM - 4) buf[py * DIM + px] = c;
    };
    for (let i = -ri - 1; i <= ri + 1; i++) {
      putDirect(xi + i, yi - 1, 1);
      putDirect(xi + i, yi + 1, 1);
      putDirect(xi - 1, yi + i, 1);
      putDirect(xi + 1, yi + i, 1);
    }
    for (let i = -ri; i <= ri; i++) {
      putDirect(xi + i, yi, 2);
      putDirect(xi, yi + i, 2);
    }
  }

  const TOTAL = 48;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const cx = 68;
    const cy = 95;
    const tagSway = Math.sin(ph) * 4.5;

    // Ground soft contact shadow ellipse
    paintPart((put) => {
      fillEllipse(put, cx, 138, 30, 4.5, (x, y, u, v) => {
        return bayer(x, y) < (1 - u * u - v * v) * 0.65 ? 1 : 0;
      });
    }, 0);

    // Stout cork stopper on top of bottle neck
    paintPart((put) => {
      const cPts = [[54, 17], [82, 17], [79, 36], [57, 36]];
      fillPoly(put, cPts, (x, y) => {
        const u = (x - cx) / 14;
        const pore = ((Math.imul(x, 47) ^ Math.imul(y, 29)) & 15) === 0;
        if (pore) return 1;
        return hatchTone(clamp(0.46 + u * 0.28, 0.2, 0.8), x, y, 4);
      });
    }, 2.4);

    // Glass bottle neck & thick rolled lip
    paintPart((put) => {
      fillPoly(put, [[54, 34], [82, 34], [82, 54], [54, 54]], (x, y) => {
        const u = (x - cx) / 14;
        if (u > -0.7 && u < -0.3) return 2;
        return toneInk(clamp(0.24 + Math.abs(u) * 0.42, 0.1, 0.72), x, y);
      });
      fillEllipse(put, cx, 35, 19, 5.5, (x, y, u, v) => {
        if (v < -0.15) return 2;
        return toneInk(clamp(0.35 + u * 0.25, 0.08, 0.68), x, y);
      });
    }, 2.5);

    // Round glass flask body filled with bright sparkling vitality liquid
    paintPart((put) => {
      fillEllipse(put, cx, cy, 44, 42, (x, y, u, v, z) => {
        const r = Math.hypot(u, v);
        // Thick glass outer edge reflection
        if (r > 0.9) return u < 0.2 ? 2 : toneInk(0.55, x, y);

        const sloshY = cy - 4 + Math.sin((x - cx) * 0.085 + ph * 2) * 3.8;
        if (y < sloshY) {
          // Empty upper glass dome with crisp curved highlight arc
          const spec = Math.hypot(u + 0.42, v + 0.45);
          if (spec < 0.26) return 2;
          return toneInk(clamp(0.16 + Math.abs(u) * 0.22, 0.04, 0.42), x, y);
        }

        // Meniscus bright foam crest along liquid surface
        if (y < sloshY + 3.2) return 2;
        // Golden vitality potion reads luminous light stipple with darker bottom rim
        const depth = clamp((y - sloshY) / 42, 0, 1);
        const coreGlow = Math.hypot(u + 0.15, v - 0.15);
        let d = clamp(0.16 + depth * 0.34 + coreGlow * 0.24, 0.08, 0.72);
        if (r > 0.74 && u > 0) d += 0.22;
        // Glossy white glass highlight arc on left side
        if (u > -0.78 && u < -0.56 && v > -0.1 && v < 0.58) return 2;
        return toneInk(clamp(d, 0.06, 0.88), x, y);
      });

      // Rising effervescent vitality bubbles inside liquid
      for (let b = 0; b < 6; b++) {
        const t = ((f + b * 8) % 36) / 36;
        const bx = cx - 18 + (b * 13) % 38 + Math.sin(ph + b * 1.7) * 3;
        const by = cy + 28 - t * 34;
        const br = b % 2 === 0 ? 4.2 : 2.8;
        if (by > cy - 4 && Math.hypot((bx - cx) / 40, (by - cy) / 38) < 0.82) {
          fillEllipse(put, bx, by, br, br, (x, y, u, v) => {
            return Math.hypot(u, v) > 0.65 ? 1 : 2;
          });
        }
      }
    }, 2.7);

    // Twine cord loop tied around bottle neck extending to hanging parchment tag
    paintPart((put) => {
      drawLine(put, cx - 14, 48, cx + 15, 50, 2.0, 1);
      drawLine(put, cx + 15, 50, cx + 44 + tagSway * 0.4, 70, 1.5, 1);
    }, 0.8);

    // Swaying parchment tag stamped with a crisp lightning bolt emblem
    paintPart((put) => {
      const tx = 114 + tagSway;
      const ty = 86;
      const tPts = [
        [tx - 15 + tagSway * 0.1, ty - 19],
        [tx + 17 + tagSway * 0.1, ty - 17],
        [tx + 20 + tagSway * 0.4, ty + 18],
        [tx - 12 + tagSway * 0.4, ty + 16]
      ];
      fillPoly(put, tPts, (x, y) => {
        const border = Math.abs(x - tx) > 13.5 || Math.abs(y - ty) > 15;
        return border ? toneInk(0.32, x, y) : 2;
      });
      // Tag eyelet hole
      fillEllipse(put, tx - 3, ty - 12, 2.3, 2.3, () => 1);
      // Crisp engraved lightning bolt icon inside the tag
      const boltPts = [
        [tx + 4, ty - 8],
        [tx - 5, ty + 2],
        [tx + 1, ty + 2],
        [tx - 3, ty + 12],
        [tx + 9, ty - 1],
        [tx + 2, ty - 1]
      ];
      fillPoly(put, boltPts, () => 1);
    }, 2.2);

    // Sparkle pulsing inside luminous potion core
    const spT = f % 24;
    if (spT < 11) {
      drawSpark(cx - 10, cy + 8, Math.round(7 * Math.sin((spT / 11) * Math.PI)));
    }
    // Small glow flash on lightning tag
    const spT2 = (f + 12) % 24;
    if (spT2 < 10) {
      drawSpark(126 + tagSway, 70, Math.round(5 * Math.sin((spT2 / 10) * Math.PI)));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    buf.fill(0);
    renderScene(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_yellow_potion_mono;
},
function(){
const tool_purple_potion_mono = (() => {
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const layer = new Uint8Array(DIM * DIM);
  const touch = new Int32Array(DIM * DIM);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function toneInk(density, x, y) {
    if (density >= 0.96) return 1;
    if (density <= 0.04) return 2;
    return bayer(x, y) < density ? 1 : 2;
  }

  function hatchTone(density, x, y, spacing) {
    if (density > 0.88) return 1;
    if (density < 0.08) return 2;
    const d1 = (((x + y) % spacing) + spacing) % spacing === 0;
    const d2 = (((x - y) % spacing) + spacing) % spacing === 0;
    if (density > 0.62) return (d1 || d2 || bayer(x, y) < (density - 0.55) * 1.4) ? 1 : 2;
    if (density > 0.34) return (d1 || bayer(x, y) < (density - 0.25) * 0.9) ? 1 : 2;
    return bayer(x, y) < density * 0.65 ? 1 : 2;
  }

  function paintPart(drawFn, outlineR) {
    let n = 0;
    const put = (x, y, c) => {
      const xi = x | 0;
      const yi = y | 0;
      if (xi < 3 || yi < 3 || xi > DIM - 4 || yi > DIM - 4 || !c) return;
      const i = yi * DIM + xi;
      if (!layer[i]) touch[n++] = i;
      layer[i] = c;
    };
    drawFn(put);
    if (outlineR > 0) {
      const r2 = outlineR * outlineR + 0.25;
      const rc = Math.ceil(outlineR);
      for (let k = 0; k < n; k++) {
        const idx = touch[k];
        const x = idx % DIM;
        const y = (idx / DIM) | 0;
        if (layer[idx - 1] && layer[idx + 1] && layer[idx - DIM] && layer[idx + DIM]) continue;
        for (let dy = -rc; dy <= rc; dy++) {
          const ny = y + dy;
          if (ny < 2 || ny > DIM - 3) continue;
          for (let dx = -rc; dx <= rc; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx < 2 || nx > DIM - 3) continue;
            const ni = ny * DIM + nx;
            if (!layer[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const idx = touch[k];
      buf[idx] = layer[idx];
      layer[idx] = 0;
    }
  }

  function fillPoly(put, pts, shader) {
    let lo = DIM, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    const y0 = Math.max(3, Math.floor(lo));
    const y1 = Math.min(DIM - 4, Math.ceil(hi));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.13;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) {
          xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.ceil(xs[i]));
        const xb = Math.min(DIM - 4, Math.floor(xs[i + 1]));
        for (let x = xa; x <= xb; x++) put(x, y, shader(x, y));
      }
    }
  }

  function fillEllipse(put, cx, cy, rx, ry, shader) {
    const x0 = Math.max(3, Math.floor(cx - rx));
    const x1 = Math.min(DIM - 4, Math.ceil(cx + rx));
    const y0 = Math.max(3, Math.floor(cy - ry));
    const y1 = Math.min(DIM - 4, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) put(x, y, shader(x, y, u, v, Math.sqrt(Math.max(0, 1 - d2))));
      }
    }
  }

  function drawSpark(x, y, r) {
    const xi = Math.round(x), yi = Math.round(y), ri = Math.round(r);
    if (ri < 2) return;
    const putDirect = (px, py, c) => {
      if (px >= 3 && py >= 3 && px <= DIM - 4 && py <= DIM - 4) buf[py * DIM + px] = c;
    };
    for (let i = -ri - 1; i <= ri + 1; i++) {
      putDirect(xi + i, yi - 1, 1);
      putDirect(xi + i, yi + 1, 1);
      putDirect(xi - 1, yi + i, 1);
      putDirect(xi + 1, yi + i, 1);
    }
    putDirect(xi - ri - 2, yi, 1);
    putDirect(xi + ri + 2, yi, 1);
    putDirect(xi, yi - ri - 2, 1);
    putDirect(xi, yi + ri - 2, 1);
    for (let i = -ri; i <= ri; i++) {
      putDirect(xi + i, yi, 2);
      putDirect(xi, yi + i, 2);
    }
  }

  function buildStar(cx, cy, rOut, rIn) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  const TOTAL = 48;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const cx = 78;
    const cy = 92;

    // Faceted crystal diamond stopper perched on top
    paintPart((put) => {
      const gemPts = [[78, 15], [91, 27], [86, 40], [70, 40], [65, 27]];
      fillPoly(put, gemPts, (x, y) => {
        if (Math.abs(x - 78) < 1.0) return 1;
        return x < 78
          ? toneInk(y < 28 ? 0.12 : 0.36, x, y)
          : hatchTone(y < 28 ? 0.56 : 0.78, x, y, 4);
      });
      // Ornate gold-style neck collar ring
      fillEllipse(put, cx, 43, 16.5, 5.5, (x, y, u, v) => {
        return v < -0.1 ? 2 : toneInk(clamp(0.45 + u * 0.25, 0.14, 0.78), x, y);
      });
    }, 2.4);

    // Magical 5-pointed star-shaped crystal elixir bottle
    paintPart((put) => {
      const outer = buildStar(cx, cy, 52, 26);
      const inner = buildStar(cx, cy, 43, 21);

      // Thick beveled glass outer star rim
      fillPoly(put, outer, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (dx < 2 && dy < 4) return 2;
        return toneInk(clamp(0.32 + dx * 0.008 + dy * 0.006, 0.12, 0.65), x, y);
      });

      // Inner swirling arcane elixir (rich luminous purple-read stipple/hatch)
      fillPoly(put, inner, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        // Empty clear glass upper tip of top star point
        if (dy < -24 + Math.sin(ph * 2 + dx * 0.2) * 2.5) {
          return Math.abs(dx) < 3 && dx < 0 ? 2 : toneInk(0.14, x, y);
        }
        // Bright glowing pulsing core + swirling magic ring
        const glow = Math.exp(-Math.pow((d - 10) / 11, 2)) * (0.78 + 0.22 * Math.sin(ph * 2));
        const swirl = Math.sin(Math.atan2(dy, dx) * 3 - d * 0.15 + ph * 2) * 0.12;
        if (glow > 0.78) return 2;
        const shade = clamp(0.76 - glow * 0.75 + swirl + dy * 0.004, 0.1, 0.9);
        return d < 18 ? toneInk(shade, x, y) : hatchTone(shade, x, y, 4);
      });

      // Crisp inner white facet highlight lines radiating from elixir center
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        for (let r = 12; r <= 34; r += 2) {
          const px = Math.round(cx + Math.cos(a) * r);
          const py = Math.round(cy + Math.sin(a) * r);
          if (i === 0 || i === 4) put(px, py, 2);
        }
      }
      // Glossy curved core orb highlight
      fillEllipse(put, cx - 5, cy - 3, 5.5, 5.5, () => 2);
    }, 2.7);

    // Floating orbiting magical star sparkles drifting around bottle
    for (let s = 0; s < 5; s++) {
      const a = ph + s * (Math.PI * 2 / 5);
      const rad = 58 + Math.sin(ph * 2 + s) * 4;
      const sx = cx + Math.cos(a) * rad * 0.95;
      const sy = cy - 4 + Math.sin(a) * rad * 0.78;
      const pulse = Math.sin(((f + s * 9) / 24) * Math.PI * 2);
      const r = pulse > -0.2 ? Math.round(4 + (pulse + 0.2) * 4) : 0;
      if (r >= 2) drawSpark(sx, sy, r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    buf.fill(0);
    renderScene(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_purple_potion_mono;
},
function(){
const tool_bomb_round_mono = (() => {
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const layer = new Uint8Array(DIM * DIM);
  const touch = new Int32Array(DIM * DIM);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function toneInk(density, x, y) {
    if (density >= 0.96) return 1;
    if (density <= 0.04) return 2;
    return bayer(x, y) < density ? 1 : 2;
  }

  function hatchTone(density, x, y, spacing) {
    if (density > 0.88) return 1;
    if (density < 0.08) return 2;
    const d1 = (((x + y) % spacing) + spacing) % spacing === 0;
    const d2 = (((x - y) % spacing) + spacing) % spacing === 0;
    if (density > 0.62) return (d1 || d2 || bayer(x, y) < (density - 0.55) * 1.4) ? 1 : 2;
    if (density > 0.34) return (d1 || bayer(x, y) < (density - 0.25) * 0.9) ? 1 : 2;
    return bayer(x, y) < density * 0.65 ? 1 : 2;
  }

  function paintPart(drawFn, outlineR) {
    let n = 0;
    const put = (x, y, c) => {
      const xi = x | 0;
      const yi = y | 0;
      if (xi < 3 || yi < 3 || xi > DIM - 4 || yi > DIM - 4 || !c) return;
      const i = yi * DIM + xi;
      if (!layer[i]) touch[n++] = i;
      layer[i] = c;
    };
    drawFn(put);
    if (outlineR > 0) {
      const r2 = outlineR * outlineR + 0.25;
      const rc = Math.ceil(outlineR);
      for (let k = 0; k < n; k++) {
        const idx = touch[k];
        const x = idx % DIM;
        const y = (idx / DIM) | 0;
        if (layer[idx - 1] && layer[idx + 1] && layer[idx - DIM] && layer[idx + DIM]) continue;
        for (let dy = -rc; dy <= rc; dy++) {
          const ny = y + dy;
          if (ny < 2 || ny > DIM - 3) continue;
          for (let dx = -rc; dx <= rc; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx < 2 || nx > DIM - 3) continue;
            const ni = ny * DIM + nx;
            if (!layer[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const idx = touch[k];
      buf[idx] = layer[idx];
      layer[idx] = 0;
    }
  }

  function fillPoly(put, pts, shader) {
    let lo = DIM, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    const y0 = Math.max(3, Math.floor(lo));
    const y1 = Math.min(DIM - 4, Math.ceil(hi));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.13;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) {
          xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.ceil(xs[i]));
        const xb = Math.min(DIM - 4, Math.floor(xs[i + 1]));
        for (let x = xa; x <= xb; x++) put(x, y, shader(x, y));
      }
    }
  }

  function fillEllipse(put, cx, cy, rx, ry, shader) {
    const x0 = Math.max(3, Math.floor(cx - rx));
    const x1 = Math.min(DIM - 4, Math.ceil(cx + rx));
    const y0 = Math.max(3, Math.floor(cy - ry));
    const y1 = Math.min(DIM - 4, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) put(x, y, shader(x, y, u, v, Math.sqrt(Math.max(0, 1 - d2))));
      }
    }
  }

  function drawLine(put, x0, y0, x1, y1, rad, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rc = Math.ceil(rad);
    const r2 = rad * rad + 0.2;
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -rc; dy <= rc; dy++) {
        for (let dx = -rc; dx <= rc; dx++) {
          if (dx * dx + dy * dy <= r2) put(cx + dx, cy + dy, typeof c === 'function' ? c(cx + dx, cy + dy) : c);
        }
      }
    }
  }

  const TOTAL = 48;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    // Playful puffy bounce anticipating an explosion
    const puff = Math.sin(ph * 4) * 2.2;
    const rx = 45 + puff;
    const ry = 44 - puff * 0.8;
    const cx = 66;
    const cy = 94;

    // Ground soft shadow ellipse
    paintPart((put) => {
      fillEllipse(put, cx, 139, 32 + puff * 0.6, 5, (x, y, u, v) => {
        return bayer(x, y) < (1 - u * u - v * v) * 0.72 ? 1 : 0;
      });
    }, 0);

    // Curved braided fuse cord extending up-right from collar
    const fusePts = [
      [73, 47],
      [79, 34],
      [92, 26],
      [108, 28],
      [120, 39]
    ];
    paintPart((put) => {
      for (let i = 1; i < fusePts.length; i++) {
        const a = fusePts[i - 1], b = fusePts[i];
        drawLine(put, a[0], a[1], b[0], b[1], 3.3, (x, y) => {
          return (((x + y) % 5) + 5) % 5 < 2 ? 2 : 1;
        });
      }
    }, 2.0);

    // Cylindrical steel fuse cap collar on top of sphere
    paintPart((put) => {
      const capPts = [[54, 44], [78, 44], [80, 58], [52, 58]];
      fillPoly(put, capPts, (x, y) => {
        const u = (x - cx) / 14;
        if (Math.abs(y - 47) < 1.2) return 2;
        return hatchTone(clamp(0.68 + u * 0.25, 0.36, 0.94), x, y, 4);
      });
      put(58, 52, 2);
      put(74, 52, 2);
    }, 2.5);

    // Heavy spherical glossy iron bomb body
    paintPart((put) => {
      fillEllipse(put, cx, cy, rx, ry, (x, y, u, v, z) => {
        const r = Math.hypot(u, v);
        // Classic bold curved white specular reflection highlight on upper-left
        const specDist = Math.hypot(u + 0.34, v + 0.35);
        if (specDist < 0.26) return 2;
        if (u > -0.58 && u < -0.4 && v > -0.14 && v < 0.14) return 2;
        // Subtle warm bounce rim along bottom-left arc
        if (r > 0.8 && r < 0.92 && u < 0.3 && v > 0.45) {
          return bayer(x, y) < 0.38 ? 2 : 1;
        }
        // Rich dark cast-iron woodcut transition (dense cross-hatch to solid ink)
        const l = clamp(-0.52 * u - 0.52 * v + 0.68 * z, 0, 1);
        const shade = clamp(0.98 - l * 0.72, 0.28, 0.99);
        return shade > 0.88 ? 1 : hatchTone(shade, x, y, 4);
      });
    }, 2.8);

    // Lively bursting multi-spike firework spark starburst at fuse tip
    const tipX = 120, tipY = 39;
    paintPart((put) => {
      const rot = (f * 0.42);
      const spikes = 10;
      const pts = [];
      for (let i = 0; i < spikes * 2; i++) {
        const a = rot + (i / (spikes * 2)) * Math.PI * 2;
        const isTip = i % 2 === 0;
        const pulse = Math.sin(ph * 6 + i * 1.4) * 4.5;
        const rad = isTip ? 18 + pulse : 7;
        pts.push([tipX + Math.cos(a) * rad, tipY + Math.sin(a) * rad]);
      }
      fillPoly(put, pts, (x, y) => {
        const d = Math.hypot(x - tipX, y - tipY);
        return d < 12 ? 2 : toneInk(0.28, x, y);
      });
    }, 2.2);

    // Flying crackling ember sparks snapping off the starburst
    for (let s = 0; s < 4; s++) {
      const t = ((f + s * 6) % 18) / 18;
      const a = -0.9 + s * 1.15 + Math.sin(ph * 2 + s) * 0.25;
      const sx = tipX + Math.cos(a) * (15 + t * 18);
      const sy = tipY + Math.sin(a) * (15 + t * 18) + t * t * 12;
      if (sx > 6 && sx < DIM - 6 && sy > 6 && sy < DIM - 6) {
        paintPart((put) => {
          fillEllipse(put, sx, sy, t < 0.5 ? 2.6 : 1.7, t < 0.5 ? 2.6 : 1.7, () => 2);
        }, 1.3);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    buf.fill(0);
    renderScene(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_bomb_round_mono;
},
function(){
const tool_rope_coil_mono = (() => {
  const DIM = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(DIM * DIM);
  const layer = new Uint8Array(DIM * DIM);
  const touch = new Int32Array(DIM * DIM);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function toneInk(density, x, y) {
    if (density >= 0.96) return 1;
    if (density <= 0.04) return 2;
    return bayer(x, y) < density ? 1 : 2;
  }

  function hatchTone(density, x, y, spacing) {
    if (density > 0.88) return 1;
    if (density < 0.08) return 2;
    const d1 = (((x + y) % spacing) + spacing) % spacing === 0;
    const d2 = (((x - y) % spacing) + spacing) % spacing === 0;
    if (density > 0.62) return (d1 || d2 || bayer(x, y) < (density - 0.55) * 1.4) ? 1 : 2;
    if (density > 0.34) return (d1 || bayer(x, y) < (density - 0.25) * 0.9) ? 1 : 2;
    return bayer(x, y) < density * 0.65 ? 1 : 2;
  }

  function paintPart(drawFn, outlineR) {
    let n = 0;
    const put = (x, y, c) => {
      const xi = x | 0;
      const yi = y | 0;
      if (xi < 3 || yi < 3 || xi > DIM - 4 || yi > DIM - 4 || !c) return;
      const i = yi * DIM + xi;
      if (!layer[i]) touch[n++] = i;
      layer[i] = c;
    };
    drawFn(put);
    if (outlineR > 0) {
      const r2 = outlineR * outlineR + 0.25;
      const rc = Math.ceil(outlineR);
      for (let k = 0; k < n; k++) {
        const idx = touch[k];
        const x = idx % DIM;
        const y = (idx / DIM) | 0;
        if (layer[idx - 1] && layer[idx + 1] && layer[idx - DIM] && layer[idx + DIM]) continue;
        for (let dy = -rc; dy <= rc; dy++) {
          const ny = y + dy;
          if (ny < 2 || ny > DIM - 3) continue;
          for (let dx = -rc; dx <= rc; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx < 2 || nx > DIM - 3) continue;
            const ni = ny * DIM + nx;
            if (!layer[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let k = 0; k < n; k++) {
      const idx = touch[k];
      buf[idx] = layer[idx];
      layer[idx] = 0;
    }
  }

  function fillEllipse(put, cx, cy, rx, ry, shader) {
    const x0 = Math.max(3, Math.floor(cx - rx));
    const x1 = Math.min(DIM - 4, Math.ceil(cx + rx));
    const y0 = Math.max(3, Math.floor(cy - ry));
    const y1 = Math.min(DIM - 4, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d2 = u * u + v * v;
        if (d2 <= 1) put(x, y, shader(x, y, u, v, Math.sqrt(Math.max(0, 1 - d2))));
      }
    }
  }

  function fillCapsule(put, x0, y0, x1, y1, r, shader) {
    const minX = Math.max(3, Math.floor(Math.min(x0, x1) - r));
    const maxX = Math.min(DIM - 4, Math.ceil(Math.max(x0, x1) + r));
    const minY = Math.max(3, Math.floor(Math.min(y0, y1) - r));
    const maxY = Math.min(DIM - 4, Math.ceil(Math.max(y0, y1) + r));
    const ax = x1 - x0, ay = y1 - y0;
    const len2 = ax * ax + ay * ay || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / len2, 0, 1);
        const ex = x - (x0 + ax * t);
        const ey = y - (y0 + ay * t);
        const d = Math.hypot(ex, ey);
        if (d <= r) put(x, y, shader(x, y, ex / r, ey / r, t));
      }
    }
  }

  function drawSpark(x, y, r) {
    const xi = Math.round(x), yi = Math.round(y), ri = Math.round(r);
    if (ri < 2) return;
    const putDirect = (px, py, c) => {
      if (px >= 3 && py >= 3 && px <= DIM - 4 && py <= DIM - 4) buf[py * DIM + px] = c;
    };
    for (let i = -ri - 1; i <= ri + 1; i++) {
      putDirect(xi + i, yi - 1, 1);
      putDirect(xi + i, yi + 1, 1);
      putDirect(xi - 1, yi + i, 1);
      putDirect(xi + 1, yi + i, 1);
    }
    for (let i = -ri; i <= ri; i++) {
      putDirect(xi + i, yi, 2);
      putDirect(xi, yi + i, 2);
    }
  }

  // Twisted hemp rope ply pattern
  function ropeShade(x, y, angPos, light) {
    const twist = Math.sin(angPos * 0.44 + (y * 0.25));
    if (twist < -0.68) return 1; // crisp dark twisted seam between strands
    const plyLight = clamp(light + twist * 0.16, 0, 1);
    return toneInk(clamp(0.76 - plyLight * 0.72, 0.06, 0.88), x, y);
  }

  const TOTAL = 48;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.5;
    const cx = 68;

    // Ground contact shadow ellipse
    paintPart((put) => {
      fillEllipse(put, cx, 136, 48, 6, (x, y, u, v) => {
        return bayer(x, y) < (1 - u * u - v * v) * 0.7 ? 1 : 0;
      });
    }, 0);

    // Metallic J-shaped grappling hook rising from upper-right coil
    paintPart((put) => {
      const hx = 108 + sway * 0.65;
      const hy = 38;
      // Hook stem extending into eyelet
      fillCapsule(put, hx - 9, hy + 26, hx - 9, hy + 6, 4.2, (x, y, nx) => {
        return nx < 0 ? 2 : hatchTone(0.55, x, y, 4);
      });
      // Smooth thick curved steel hook arc
      const segs = 14;
      for (let i = 0; i < segs; i++) {
        const a0 = Math.PI + (i / segs) * Math.PI * 1.28;
        const a1 = Math.PI + ((i + 1) / segs) * Math.PI * 1.28;
        const r = 18;
        const x0 = hx + 9 + Math.cos(a0) * r;
        const y0 = hy + 6 + Math.sin(a0) * r;
        const x1 = hx + 9 + Math.cos(a1) * r;
        const y1 = hy + 6 + Math.sin(a1) * r;
        const rad = i > segs - 4 ? 5.2 - (i - (segs - 4)) * 1.0 : 5.2;
        fillCapsule(put, x0, y0, x1, y1, rad, (x, y, nx, ny) => {
          return -nx - ny > 0.1 ? 2 : hatchTone(0.58, x, y, 4);
        });
      }
      // Eyelet ring linking hook to top rope end
      fillEllipse(put, hx - 9, hy + 29, 7, 6.5, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.4) return 1;
        return u + v < 0 ? 2 : toneInk(0.52, x, y);
      });
    }, 2.4);

    // Coiled stack of thick twisted hemp rope (5 plush elliptical rings)
    const coils = [120, 108, 96, 84, 72];
    for (let c = 0; c < coils.length; c++) {
      const cy = coils[c];
      const rx = 47 - (c === 4 ? 1 : 0);
      const ry = 18;
      paintPart((put) => {
        // Draw hollow coil torus with dark inner hollow shading
        for (let y = Math.floor(cy - ry - 7); y <= Math.ceil(cy + ry + 7); y++) {
          for (let x = Math.floor(cx - rx - 7); x <= Math.ceil(cx + rx + 7); x++) {
            const u = (x - cx) / rx;
            const v = (y - cy) / ry;
            const d = Math.hypot(u, v);
            // Outer front rope ring (only front arc on lower coils, full ring on top coil)
            if (c < 4 && v < -0.1) continue;
            if (d >= 0.72 && d <= 1.15) {
              const tubeT = (d - 0.93) / 0.22;
              const l = clamp(0.68 - Math.abs(tubeT) * 0.42 - u * 0.24 - v * 0.18 + (c === 4 ? 0.14 : 0), 0.1, 0.96);
              const ang = Math.atan2(v, u) * 26 + c * 4;
              put(x, y, ropeShade(x, y, ang, l));
            } else if (c === 4 && d < 0.72) {
              // Deep dark shaded hollow interior of the rope bundle
              const innerD = clamp(0.88 - Math.max(0, v) * 0.24 - (0.72 - d) * 0.12, 0.56, 0.96);
              put(x, y, hatchTone(innerD, x, y, 3));
            }
          }
        }
      }, 2.3);
    }

    // Tied lashing wrap holding the left side of the rope coil bundle tightly
    paintPart((put) => {
      const wraps = [
        [27, 94],
        [33, 98],
        [39, 102]
      ];
      for (const [wx, wy] of wraps) {
        fillCapsule(put, wx, wy - 26, wx + 4, wy + 22, 4.4, (x, y, nx) => {
          return ropeShade(x, y, y * 1.4, clamp(0.76 - nx * 0.4, 0.2, 0.95));
        });
      }
    }, 2.2);

    // Leading rope tail curving up from top coil into grappling hook eyelet
    paintPart((put) => {
      const tx = 99 + sway * 0.65;
      fillCapsule(put, 96, 78, tx, 66, 5.2, (x, y, nx, ny) => {
        return ropeShade(x, y, x * 1.2 + y, clamp(0.78 - nx * 0.35 - ny * 0.25, 0.2, 0.96));
      });
    }, 2.2);

    // Gleaming star glint flashing on the curved steel grappling hook
    const spT = f % 24;
    if (spT < 11) {
      drawSpark(123 + sway * 0.65, 29, Math.round(7 * Math.sin((spT / 11) * Math.PI)));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % TOTAL) + TOTAL) % TOTAL;
    buf.fill(0);
    renderScene(f);
    for (let i = 0; i < DIM * DIM; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_rope_coil_mono;
}
]);
