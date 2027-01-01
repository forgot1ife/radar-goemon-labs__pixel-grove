window.pixelBatch("9161-mono",[
function(){
const mon_dark_knight_mini_mono = (() => {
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

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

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
    return (d1 && (y & 1) === 0) || bayer(x, y) < density * 0.55 ? 1 : 2;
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
      const r2 = outlineR * outlineR + 0.3;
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
          if (dx * dx + dy * dy <= r2) {
            const col = typeof c === 'function' ? c(cx + dx, cy + dy) : c;
            put(cx + dx, cy + dy, col);
          }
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
    putDirect(xi - ri - 2, yi, 1);
    putDirect(xi + ri + 2, yi, 1);
    putDirect(xi, yi - ri - 2, 1);
    putDirect(xi, yi + ri - 2, 1);
    for (let i = -ri; i <= ri; i++) {
      putDirect(xi + i, yi, 2);
      putDirect(xi, yi + i, 2);
    }
    putDirect(xi - 1, yi - 1, 2);
    putDirect(xi + 1, yi - 1, 2);
    putDirect(xi - 1, yi + 1, 2);
    putDirect(xi + 1, yi + 1, 2);
  }

  const TOTAL = 48;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.1);
    const breath = Math.round(Math.sin(ph * 2) * 0.8);
    const capeWave = Math.sin(ph) * 5.2;
    const capeWave2 = Math.cos(ph - 0.7) * 4.0;
    const swordLift = Math.round(Math.sin(ph + 0.5) * 2.6);
    const eyeGlow = 0.65 + 0.35 * Math.sin(ph * 2);

    // Subtle ground contact hatch shadow
    paintPart((put) => {
      fillEllipse(put, 66, 141, 44, 5, (x, y, u, v) => {
        const d = 1 - (u * u + v * v);
        return bayer(x, y) < d * 0.78 ? 1 : 0;
      });
    }, 0);

    // Billowing tattered cape behind knight
    paintPart((put) => {
      const topX = 48, topY = 74 + bob;
      const capePts = [
        [topX, topY],
        [36 + capeWave * 0.25, 86 + bob],
        [24 + capeWave * 0.7, 108 + bob],
        [16 + capeWave, 130],
        [23 + capeWave2, 135],
        [33 + capeWave2 * 0.7, 129],
        [40 + capeWave * 0.4, 136],
        [52, 128],
        [68, 124 + bob],
        [72, 76 + bob]
      ];
      fillPoly(put, capePts, (x, y) => {
        const fold = Math.sin((x - 18) * 0.19 - (y - 74) * 0.08 + ph * 0.8);
        const shade = clamp(0.72 - fold * 0.24 + (y - 74) * 0.0022, 0.32, 0.96);
        if (Math.abs(x - (27 + capeWave * 0.6 + (y - 108) * 0.1)) < 2.1 && y < 126) return 2;
        return hatchTone(shade, x, y, 4);
      });
    }, 2.4);

    // Back plume on helmet (flowing crimson-read crest in 1-bit stipple)
    paintPart((put) => {
      const pSway = Math.sin(ph - 0.5) * 3.8;
      const plumePts = [
        [53, 28 + bob],
        [38 + pSway * 0.5, 19 + bob],
        [28 + pSway, 24 + bob],
        [24 + pSway * 1.1, 34 + bob],
        [33 + pSway * 0.6, 38 + bob],
        [44 + pSway * 0.3, 39 + bob],
        [54, 38 + bob]
      ];
      fillPoly(put, plumePts, (x, y) => {
        const dist = Math.hypot(x - 42, y - (27 + bob));
        const streak = ((x - y * 0.7) % 5 + 5) % 5;
        if (streak === 0 && dist < 16) return 2;
        return toneInk(clamp(0.45 + dist * 0.018, 0.25, 0.85), x, y);
      });
    }, 2.1);

    // Great sword held upright on right side
    paintPart((put) => {
      const sx0 = 104, sy0 = 96 + swordLift;
      const sx1 = 132, sy1 = 22 + swordLift;
      const dx = sx1 - sx0, dy = sy1 - sy0;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len, ny = dx / len;
      const glintT = ((f % TOTAL) / TOTAL) * 1.6 - 0.3;

      // Blade polygon with crisp tip
      const tipX = 136, tipY = 14 + swordLift;
      const bPts = [
        [sx0 + nx * 9, sy0 + ny * 9],
        [sx1 + nx * 7.5, sy1 + ny * 7.5],
        [tipX, tipY],
        [sx1 - nx * 7.5, sy1 - ny * 7.5],
        [sx0 - nx * 9, sy0 - ny * 9]
      ];
      fillPoly(put, bPts, (x, y) => {
        const t = ((x - sx0) * dx + (y - sy0) * dy) / (len * len);
        const s = (x - sx0) * nx + (y - sy0) * ny;
        const distGlint = Math.abs(t - glintT);
        if (distGlint < 0.085 && t > 0.02 && t < 0.96) return 2;
        if (Math.abs(s) < 1.1) return 1; // crisp fuller ridge
        if (s > 0) {
          // sunlit upper-left bevel
          const d = clamp(0.14 + (1 - t) * 0.16 + Math.abs(s) * 0.015, 0.08, 0.42);
          return s > 6.3 ? 2 : toneInk(d, x, y);
        }
        // shaded lower-right bevel
        const d = clamp(0.54 + (-s) * 0.032 + (1 - t) * 0.12, 0.42, 0.88);
        return hatchTone(d, x, y, 4);
      });

      // Handle & pommel
      drawLine(put, 99, 111 + swordLift, 105, 97 + swordLift, 3.8, (x, y) => {
        return (((x + y * 2) % 6) + 6) % 6 < 2 ? 2 : 1;
      });
      fillEllipse(put, 97, 114 + swordLift, 6.2, 5.8, (x, y, u, v, z) => {
        const l = clamp(-0.55 * u - 0.55 * v + 0.65 * z, 0, 1);
        return toneInk(1 - l * 0.92, x, y);
      });

      // Swept crossguard
      const gPts = [
        [87, 94 + swordLift],
        [96, 89 + swordLift],
        [118, 97 + swordLift],
        [123, 105 + swordLift],
        [115, 107 + swordLift],
        [92, 100 + swordLift]
      ];
      fillPoly(put, gPts, (x, y) => {
        const l = clamp(1 - (y - (90 + swordLift)) / 18, 0, 1);
        return l > 0.68 ? 2 : hatchTone(0.75 - l * 0.35, x, y, 4);
      });
      fillEllipse(put, 104, 97 + swordLift, 3.2, 3.2, () => 2);
      if (f % 24 >= 2 && f % 24 <= 10) {
        const r = Math.round(6 * Math.sin(((f % 24) - 2) / 8 * Math.PI));
        if (r >= 2) drawSpark(tipX - 2, tipY + 4, r);
      }
    }, 2.4);

    // Legs & heavy sabatons (grounded solidly)
    for (const side of [-1, 1]) {
      paintPart((put) => {
        const cx = 66 + side * 16;
        const legPts = [
          [cx - 10, 110 + breath],
          [cx + 10, 110 + breath],
          [cx + 11, 128],
          [cx + (side > 0 ? 15 : 10), 137],
          [cx - (side < 0 ? 15 : 10), 137],
          [cx - 11, 128]
        ];
        fillPoly(put, legPts, (x, y) => {
          const u = (x - cx) / 13;
          if (y >= 134) return 1;
          if (Math.abs(y - 122) < 1.3) return 1;
          if (Math.abs(y - 120) < 1.0 && Math.abs(u) < 0.65) return 2;
          const sheen = Math.exp(-Math.pow((u + 0.35) * 3.1, 2));
          if (sheen > 0.72 && y < 133) return 2;
          const d = clamp(0.66 - sheen * 0.52 + (y - 110) * 0.008 + u * 0.16, 0.22, 0.92);
          return toneInk(d, x, y);
        });
        // Knee cap highlight ridge
        fillEllipse(put, cx, 117, 7, 4.5, (x, y, u, v, z) => {
          return -0.5 * u - 0.6 * v + 0.6 * z > 0.42 ? 2 : toneInk(0.68, x, y);
        });
        // Sabaton rivets
        put(cx - 5, 130, 2);
        put(cx + 5, 130, 2);
      }, 2.4);
    }

    // Armored torso & waist tassets
    paintPart((put) => {
      const ty = 78 + bob + breath;
      const bodyPts = [
        [44, ty],
        [88, ty],
        [93, ty + 24],
        [88, ty + 39],
        [66, ty + 43],
        [44, ty + 39],
        [39, ty + 24]
      ];
      fillPoly(put, bodyPts, (x, y) => {
        const u = (x - 66) / 27;
        const v = (y - ty) / 43;
        // Belt band with bright buckle
        if (v > 0.58 && v < 0.72) {
          if (Math.abs(u) < 0.22) return Math.abs(u) < 0.1 && v > 0.62 && v < 0.68 ? 1 : 2;
          return ((x & 3) === 0 && v > 0.62 && v < 0.68) ? 2 : 1;
        }
        // Center chest keel line
        if (v < 0.56 && Math.abs(u) < 0.045) return 2;
        if (v < 0.56 && Math.abs(u - 0.07) < 0.03) return 1;
        // Tasset plate vertical splits
        if (v >= 0.72 && (Math.abs(u + 0.34) < 0.04 || Math.abs(u - 0.34) < 0.04 || Math.abs(u) < 0.04)) return 1;
        const spec = Math.exp(-Math.pow((u + 0.38) * 3.0, 2)) * (1 - v * 0.4);
        if (spec > 0.75) return 2;
        const d = clamp(0.72 - spec * 0.65 + u * 0.2 + v * 0.14, 0.2, 0.94);
        return hatchTone(d, x, y, 4);
      });
    }, 2.5);

    // Sculpted layered shoulder pauldrons & gauntlets
    for (const side of [-1, 1]) {
      paintPart((put) => {
        const px = 66 + side * 30;
        const py = 84 + bob + (side > 0 ? Math.round(swordLift * 0.35) : 0);
        // Gauntlet below pauldron
        fillEllipse(put, px + side * 4, py + 23, 10.5, 11, (x, y, u, v, z) => {
          const l = clamp(-0.5 * u - 0.5 * v + 0.7 * z, 0, 1);
          if (Math.abs(v - 0.1) < 0.16) return 1;
          return l > 0.68 ? 2 : toneInk(clamp(0.84 - l * 0.58, 0.24, 0.92), x, y);
        });
        // Multi-ridge shoulder dome
        fillEllipse(put, px, py, 16.5, 13.5, (x, y, u, v, z) => {
          const l = clamp(-0.52 * u - 0.58 * v + 0.65 * z, 0, 1);
          if (Math.abs(v - 0.18) < 0.09 || Math.abs(v + 0.28) < 0.08) return 1;
          if (l > 0.68 && u < 0.15) return 2;
          const d = clamp(0.76 - l * 0.62 + (side > 0 ? 0.08 : -0.04), 0.18, 0.92);
          return toneInk(d, x, y);
        });
        // Pauldron edge rivets
        put(px - 8, py + 6, 2);
        put(px, py + 8, 2);
        put(px + 8, py + 6, 2);
      }, 2.4);
    }

    // Horns on helmet
    for (const side of [-1, 1]) {
      paintPart((put) => {
        const bx = 66 + side * 26;
        const by = 40 + bob;
        const pts = [
          [bx - side * 5, by + 6],
          [bx + side * 12, by - 4],
          [bx + side * 18, by - 22],
          [bx + side * 10, by - 14],
          [bx + side * 2, by - 7],
          [bx - side * 4, by - 5]
        ];
        fillPoly(put, pts, (x, y) => {
          const ht = (by + 6 - y) / 28;
          const rib = ((Math.round((x + y) * 0.6) % 4) + 4) % 4 === 0;
          if (ht > 0.72) return 2;
          return rib ? 1 : toneInk(clamp(0.42 - ht * 0.26 + (side > 0 ? 0.16 : 0), 0.08, 0.68), x, y);
        });
      }, 2.1);
    }

    // Full-plate great helm with deep visor & blazing eyes
    paintPart((put) => {
      const hy = 52 + bob;
      fillEllipse(put, 66, hy, 31, 29, (x, y, u, v, z) => {
        // Visor deep recess
        if (v > 0.02 && v < 0.44 && Math.abs(u) < 0.72) return 1;
        // Chin breath guard ridge
        if (v >= 0.44 && v < 0.85 && Math.abs(u) < 0.68) {
          if (Math.abs((Math.round(x - 66) % 5)) <= 0 && v > 0.54 && v < 0.74) return 1;
          const l = clamp(-0.5 * u - 0.3 * v + 0.75 * z, 0, 1);
          return l > 0.68 ? 2 : toneInk(clamp(0.68 - l * 0.52, 0.2, 0.88), x, y);
        }
        // Center crest fin running vertically
        if (v < 0.03 && Math.abs(u) < 0.11) return u < 0 ? 2 : 1;
        // Brow band
        if (v >= -0.1 && v <= 0.04) return v < -0.04 ? 2 : 1;
        const spec = Math.exp(-Math.pow((u + 0.38) * 2.8, 2) - Math.pow((v + 0.42) * 2.6, 2));
        if (spec > 0.58) return 2;
        const l = clamp(-0.5 * u - 0.55 * v + 0.65 * z, 0, 1);
        const d = clamp(0.84 - l * 0.72 - spec * 0.4, 0.1, 0.95);
        return (hash2(x >> 1, y >> 1) > 0.92 && d > 0.5) ? 2 : toneInk(d, x, y);
      });

      // Rivets along helmet brow & chin rim
      for (let i = -2; i <= 2; i++) {
        if (i === 0) continue;
        put(66 + i * 10, hy - 2, 2);
      }
      // Blazing fierce eye slits inside the pitch-black visor
      for (const side of [-1, 1]) {
        const ex = 66 + side * 11;
        const ey = hy + 6;
        const eyePts = [
          [ex - 6, ey - (side < 0 ? 2.5 : 0.8)],
          [ex + 6, ey - (side > 0 ? 2.5 : 0.8)],
          [ex + 4.5, ey + 3.2],
          [ex - 4.5, ey + 3.2]
        ];
        fillPoly(put, eyePts, () => 2);
        // Inner white flare trail when glow peaks
        if (eyeGlow > 0.82) {
          put(ex - side * 7, ey, 2);
          put(ex - side * 8, ey, 2);
          put(ex, ey - 3, 2);
          put(ex, ey + 4, 2);
        }
      }
    }, 2.6);

    // Extra dramatic eye glint spark
    const glintIdx = f % 48;
    if (glintIdx >= 10 && glintIdx <= 20) {
      const r = Math.round(6 * Math.sin((glintIdx - 10) / 10 * Math.PI));
      drawSpark(55, 58 + bob, r);
    }
    if (glintIdx >= 34 && glintIdx <= 44) {
      const r = Math.round(5 * Math.sin((glintIdx - 34) / 10 * Math.PI));
      drawSpark(77, 58 + bob, r);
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
return mon_dark_knight_mini_mono;
},
function(){
const mon_cactus_monster_mono = (() => {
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

  function drawSpine(x, y, dx, dy, len) {
    const putDirect = (px, py, c) => {
      if (px >= 3 && py >= 3 && px <= DIM - 4 && py <= DIM - 4) buf[py * DIM + px] = c;
    };
    const steps = Math.max(2, Math.ceil(len));
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(x + dx * len * i / steps);
      const py = Math.round(y + dy * len * i / steps);
      putDirect(px, py, 1);
      if (i < steps * 0.55) {
        putDirect(px + (Math.abs(dy) > Math.abs(dx) ? 1 : 0), py + (Math.abs(dx) >= Math.abs(dy) ? 1 : 0), 1);
      }
    }
    putDirect(Math.round(x), Math.round(y), 2);
  }

  const TOTAL = 36;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const hopRaw = Math.abs(Math.sin(ph));
    const hop = Math.round(hopRaw * 7);
    const squashX = 1 + (0.5 - hopRaw) * 0.06;
    const squashY = 1 - (0.5 - hopRaw) * 0.06;
    const armWave = Math.sin(ph) * 4.5;
    const cy = 91 - hop;

    // Ground shadow shrinks smoothly on hop peak
    paintPart((put) => {
      const sr = Math.round(37 - hop * 1.3);
      fillEllipse(put, 78, 134, sr, 5.5, (x, y, u, v) => {
        const d = 1 - (u * u + v * v);
        return bayer(x, y) < d * 0.65 ? 1 : 0;
      });
    }, 0);

    // Cute stubby hopping feet
    for (const side of [-1, 1]) {
      const footLift = Math.round(Math.max(0, Math.sin(ph + (side > 0 ? 0.6 : -0.4))) * 5);
      const fx = 78 + side * 18;
      const fy = 125 - Math.round(hop * 0.85) - footLift;
      paintPart((put) => {
        fillEllipse(put, fx, fy, 10.5, 8.5, (x, y, u, v, z) => {
          const l = clamp(-0.5 * u - 0.55 * v + 0.68 * z, 0, 1);
          return toneInk(clamp(0.75 - l * 0.65, 0.14, 0.88), x, y);
        });
      }, 2.3);
    }

    // Left & right cactus arms with ribbed woodcut shading
    for (const side of [-1, 1]) {
      const ayShift = side * armWave;
      const ax0 = 78 + side * 30;
      const ay0 = cy + 6;
      const ax1 = 78 + side * 46;
      const ay1 = cy + 2 + ayShift * 0.35;
      const ax2 = 78 + side * 48;
      const ay2 = cy - 19 + ayShift;

      paintPart((put) => {
        fillCapsule(put, ax0, ay0, ax1, ay1, 11.0, (x, y, nx, ny) => {
          const rib = Math.sin(ny * 4.5);
          const l = clamp(-0.4 * nx - 0.6 * ny + 0.55 + rib * 0.14, 0, 1);
          return toneInk(clamp(0.68 - l * 0.62, 0.06, 0.82), x, y);
        });
        fillCapsule(put, ax1, ay1, ax2, ay2, 10.5, (x, y, nx, ny) => {
          const rib = Math.sin(nx * 4.8);
          const l = clamp(-0.55 * nx - 0.35 * ny + 0.52 + rib * 0.16, 0, 1);
          if (Math.abs(nx) < 0.055 && ny < 0.45 && Math.abs(ny) < 0.65) return 1;
          return toneInk(clamp(0.66 - l * 0.62, 0.06, 0.8), x, y);
        });
        // Small spine tufts
        put(ax2 - 4, ay2 - 4, 1);
        put(ax2 + 4, ay2 - 2, 1);
        put(ax2, ay2 + 3, 1);
      }, 2.3);

      drawSpine(ax2 + side * 10, ay2 - 3, side * 0.9, -0.4, 5);
      drawSpine(ax2 + side * 10, ay2 + 7, side * 0.95, 0.1, 4.5);
      drawSpine(ax2, ay2 - 10, side * 0.15, -1, 4.5);
    }

    // Main plump ribbed barrel cactus body
    paintPart((put) => {
      const rx = 34 * squashX;
      const ry = 36.5 * squashY;
      fillEllipse(put, 78, cy, rx, ry, (x, y, u, v, z) => {
        // 5 sculpted vertical ribs curving gently over sphere with crisp thin engraved lines
        const angle = Math.asin(clamp(u / Math.sqrt(Math.max(0.08, 1 - v * v * 0.78)), -1, 1));
        const ribWave = Math.cos(angle * 4.8);
        const isGroove = ribWave < -0.945 && Math.abs(u) < 0.86 && Math.abs(v) < 0.88;
        if (isGroove && !(Math.abs(u) < 0.62 && v > -0.22 && v < 0.36)) {
          return 1; // delicate 1px cactus rib seam
        }
        const ribShade = ribWave < -0.68 ? 0.18 : 0;
        const l = clamp(-0.48 * u - 0.52 * v + 0.72 * z + ribWave * 0.14, 0, 1);
        let d = clamp(0.72 - l * 0.74 + ribShade, 0.04, 0.86);
        if (v > 0.62) d += (v - 0.62) * 0.62;
        return toneInk(clamp(d, 0.04, 0.88), x, y);
      });

      // Tiny diagonal spine cross-dots on outer ribs
      const tufts = [
        [-25, -14], [25, -14], [-28, 5], [28, 5], [-21, 21], [21, 21], [0, -25]
      ];
      for (const [tx, ty] of tufts) {
        const px = Math.round(78 + tx * squashX);
        const py = Math.round(cy + ty * squashY);
        put(px, py, 1);
        put(px - 1, py - 1, 2);
        put(px + 1, py - 1, 1);
      }

      // Cute glossy dark eyes with white sparkle pupils
      for (const side of [-1, 1]) {
        const ex = 78 + side * 12;
        const ey = cy + 1;
        const blinking = f >= 16 && f <= 18;
        if (blinking) {
          fillCapsule(put, ex - 5, ey + 1, ex + 5, ey + 1, 1.5, () => 1);
        } else {
          fillEllipse(put, ex, ey, 4.9, 6.2, () => 1);
          fillEllipse(put, ex - 1.5, ey - 2.1, 1.9, 2.2, () => 2);
          put(ex + 1.7, ey + 2.0, 2);
        }
      }

      // Cute blushing stipple cheeks
      for (const side of [-1, 1]) {
        const bx = 78 + side * 20;
        const by = cy + 8;
        fillEllipse(put, bx, by, 5.2, 3.4, (x, y) => {
          return ((x + y) & 1) === 0 ? 1 : 2;
        });
      }

      // Happy small 'w' smile
      for (let i = -5; i <= 5; i++) {
        const sx = 78 + i;
        const sy = Math.round(cy + 8 + Math.sin(Math.abs(i) / 5 * Math.PI) * 2.3);
        put(sx, sy, 1);
        put(sx, sy + 1, 1);
      }
    }, 2.5);

    // Side body spines sticking past outline
    drawSpine(78 - 33 * squashX, cy - 11, -0.92, -0.35, 5);
    drawSpine(78 + 33 * squashX, cy - 11, 0.92, -0.35, 5);
    drawSpine(78 - 34 * squashX, cy + 9, -0.96, 0.15, 5);
    drawSpine(78 + 34 * squashX, cy + 9, 0.96, 0.15, 5);

    // Blooming desert flower crown on top (gently bouncing)
    const fy = cy - Math.round(36.5 * squashY) - 2 + Math.round(Math.sin(ph - 0.5) * 1.4);
    paintPart((put) => {
      // Base green sepal leaves
      for (const side of [-1, 1]) {
        fillEllipse(put, 78 + side * 13, fy + 5, 9.2, 5.0, (x, y, u, v) => {
          const rib = Math.abs(v) < 0.16;
          return rib ? 1 : toneInk(clamp(0.45 + u * side * 0.25 + v * 0.2, 0.22, 0.8), x, y);
        });
      }
      // Side petals
      for (const [ox, oy, rx, ry, rot] of [
        [-11.5, -1.5, 9.2, 10, -0.3],
        [11.5, -1.5, 9.2, 10, 0.3],
        [0, -6, 10, 10.5, 0]
      ]) {
        fillEllipse(put, 78 + ox, fy + oy, rx, ry, (x, y, u, v) => {
          // Radial petal striations
          const stri = Math.abs(Math.sin((u - rot * 0.5) * 5.2));
          const tone = clamp(0.18 + v * 0.34 + (1 - stri) * 0.14, 0.05, 0.72);
          return toneInk(tone, x, y);
        });
      }
      // Bright center blossom stamen bulb
      fillEllipse(put, 78, fy + 1, 5.2, 4.4, (x, y, u, v) => {
        return (Math.abs(u) + Math.abs(v) < 0.45) ? 2 : 1;
      });
      put(76, fy, 2);
      put(80, fy, 2);
      put(78, fy + 2, 2);
    }, 2.1);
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
return mon_cactus_monster_mono;
},
function(){
const mon_lightning_wisp_mono = (() => {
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

  function drawBolt(pts, width) {
    paintPart((put) => {
      for (let i = 1; i < pts.length; i++) {
        const x0 = pts[i - 1][0], y0 = pts[i - 1][1];
        const x1 = pts[i][0], y1 = pts[i][1];
        const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
        const w = width * (1 - 0.14 * (i / pts.length));
        const rc = Math.ceil(w);
        const r2 = w * w + 0.1;
        for (let s = 0; s <= steps; s++) {
          const cx = Math.round(x0 + (x1 - x0) * s / steps);
          const cy = Math.round(y0 + (y1 - y0) * s / steps);
          for (let dy = -rc; dy <= rc; dy++) {
            for (let dx = -rc; dx <= rc; dx++) {
              if (dx * dx + dy * dy <= r2) put(cx + dx, cy + dy, 2);
            }
          }
        }
      }
    }, 2.4);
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
    putDirect(xi, yi + ri + 2, 1);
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
    const cy = 78 + Math.round(Math.sin(ph) * 4.5);
    const cx = 78 + Math.round(Math.cos(ph * 2) * 1.5);

    // Subtle swirling halo ring behind orb (stippled crisp 1-bit electricity aura)
    paintPart((put) => {
      fillEllipse(put, cx, cy, 43, 43, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.62 || d > 0.96) return 0;
        const ang = Math.atan2(v, u) + ph;
        const wave = Math.sin(ang * 8) * 0.14;
        if (Math.abs(d - 0.8 - wave) < 0.05) {
          return bayer(x, y) < 0.6 ? 1 : 0;
        }
        return 0;
      });
    }, 0);

    // Star-corona flame/electric spikes around the central orb
    paintPart((put) => {
      const spikes = 10;
      const pts = [];
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2 + Math.sin(ph) * 0.08;
        const isTip = i % 2 === 0;
        const idx = i >> 1;
        const wobble = Math.sin(ph * 2 + idx * 1.9) * 3.2;
        let r = isTip ? 38 + wobble : 26.5;
        if (idx === 0 && isTip) r = 52 + Math.sin(ph * 2) * 2.5; // tall crown spike matching wisp silhouette
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      fillPoly(put, pts, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        const shade = clamp((d - 14) / 34, 0, 1);
        return toneInk(shade * 0.5, x, y);
      });
    }, 2.4);

    // Bright smooth core orb body
    paintPart((put) => {
      fillEllipse(put, cx, cy + 2, 26.5, 26.5, (x, y, u, v, z) => {
        const l = clamp(-0.35 * u - 0.45 * v + 0.85 * z, 0, 1);
        if (l > 0.66) return 2;
        return toneInk(clamp(0.62 - l * 0.82, 0, 0.58), x, y);
      });

      // Cute wide glowing eyes (bright white squares inside dark beveled frame)
      const blink = f >= 22 && f <= 24;
      for (const side of [-1, 1]) {
        const ex = cx + side * 10;
        const ey = cy - 1;
        if (blink) {
          for (let i = -4; i <= 4; i++) {
            put(ex + i, ey + 1, 1);
            put(ex + i, ey + 2, 1);
          }
        } else {
          for (let dy = -5; dy <= 5; dy++) {
            for (let dx = -4; dx <= 4; dx++) {
              const inside = Math.abs(dx) <= 2 && Math.abs(dy) <= 3;
              put(ex + dx, ey + dy, inside ? 2 : 1);
            }
          }
          // Tiny corner shadow dot for charm
          put(ex + 2, ey + 3, 1);
        }
      }

      // Playful zigzag spark mouth
      for (let i = -7; i <= 7; i++) {
        const zig = Math.abs(((i + 7) % 4) - 2);
        put(cx + i, cy + 12 + zig, 1);
        put(cx + i, cy + 13 + zig, 1);
      }
    }, 1.4);

    // 3 distinct sharp crackling lightning arcs orbiting around the orb
    const segStep = Math.floor(f / 3);
    for (let b = 0; b < 3; b++) {
      const startAng = ph * 1.0 + b * (Math.PI * 2 / 3);
      const pts = [];
      const steps = 5;
      for (let s = 0; s <= steps; s++) {
        const frac = s / steps;
        const ang = startAng + frac * 1.24;
        const zig = (s === 0 || s === steps)
          ? 0
          : (s % 2 === 0 ? 1 : -1) * (5.2 + ((s * 3 + segStep + b * 5) % 3) * 2.4);
        const r = 44.5 + Math.sin(frac * Math.PI) * 3.5 + zig;
        pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]);
      }
      drawBolt(pts, b === 0 ? 2.9 : 2.3);
    }

    // Secondary short radial lightning arcs popping around the halo
    for (let k = 0; k < 2; k++) {
      const phaseK = (f + k * 24) % 48;
      if (phaseK < 18) {
        const ang = ((segStep * 2.1 + k * 3.14) % (Math.PI * 2));
        const p0 = [cx + Math.cos(ang) * 32, cy + Math.sin(ang) * 32];
        const p1 = [cx + Math.cos(ang + 0.16) * 42, cy + Math.sin(ang + 0.16) * 42];
        const p2 = [cx + Math.cos(ang - 0.14) * 51, cy + Math.sin(ang - 0.14) * 51];
        drawBolt([p0, p1, p2], 2.0);
      }
    }

    // Orbiting bright diamond spark stars
    const sparks = [
      [25, 44, 0, 7],
      [129, 48, 12, 8],
      [28, 118, 24, 6],
      [124, 116, 36, 7]
    ];
    for (const [sx, sy, off, maxR] of sparks) {
      const t = (f + off) % 24;
      if (t < 11) {
        const r = Math.round(maxR * Math.sin((t / 11) * Math.PI));
        if (r >= 2) drawSpark(sx + Math.round(Math.sin(ph) * 2), sy - Math.round(Math.cos(ph) * 3), r);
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
return mon_lightning_wisp_mono;
},
function(){
const mon_pumpkin_knight_mono = (() => {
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
    return bayer(x, y) < density * 0.7 ? 1 : 2;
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
          if (dx * dx + dy * dy <= r2) {
            put(cx + dx, cy + dy, typeof c === 'function' ? c(cx + dx, cy + dy) : c);
          }
        }
      }
    }
  }

  function pointInTri(px, py, a, b, c) {
    const s = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
    const d1 = s([px, py], a, b), d2 = s([px, py], b, c), d3 = s([px, py], c, a);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  const TOTAL = 48;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.0);
    const spearBob = Math.round(Math.sin(ph + 0.6) * 2.8);
    const flicker = 0.55 + 0.45 * (0.6 * Math.sin(ph * 3) + 0.4 * Math.sin(ph * 5 + 1.2));
    const flagWave = (x) => Math.sin((x - 104) * 0.18 - ph * 2) * 3.8;

    // Ground contact shadow
    paintPart((put) => {
      fillEllipse(put, 68, 141, 42, 5, (x, y, u, v) => {
        return bayer(x, y) < (1 - u * u - v * v) * 0.72 ? 1 : 0;
      });
    }, 0);

    // Tattered cape behind left side
    paintPart((put) => {
      const cw = Math.sin(ph) * 3;
      const pts = [
        [44, 86 + bob],
        [29 + cw * 0.5, 108 + bob],
        [22 + cw, 130],
        [34 + cw * 0.4, 133],
        [48, 128]
      ];
      fillPoly(put, pts, (x, y) => {
        const d = clamp(0.68 + Math.sin((x - 24) * 0.28) * 0.22, 0.36, 0.94);
        return hatchTone(d, x, y, 4);
      });
    }, 2.2);

    // Tall knight's lance / spear with waving swallowtail pennant
    paintPart((put) => {
      const sx = 109;
      const topY = 18 + spearBob;
      const botY = 138;
      // Waving banner pennant
      const fy0 = 40 + spearBob;
      const bPts = [];
      for (let i = 0; i <= 14; i++) {
        const x = sx + 2 + i * 2.3;
        bPts.push([x, fy0 + flagWave(x)]);
      }
      bPts.push([sx + 25, fy0 + 10 + flagWave(sx + 25)]);
      for (let i = 14; i >= 0; i--) {
        const x = sx + 2 + i * 2.3;
        bPts.push([x, fy0 + 21 + flagWave(x)]);
      }
      fillPoly(put, bPts, (x, y) => {
        const relY = y - (fy0 + flagWave(x));
        if (relY < 3 || relY > 18) return 2;
        if (relY > 9 && relY < 12) return 1;
        const shade = clamp(0.5 + Math.sin((x - sx) * 0.28 - ph * 2) * 0.25, 0.24, 0.85);
        return toneInk(shade, x, y);
      });

      // Wooden shaft
      drawLine(put, sx, topY + 20, sx, botY, 3.0, (x, y) => {
        if (x < sx) return 2;
        return (((y + x) % 5) + 5) % 5 < 2 ? 1 : toneInk(0.52, x, y);
      });

      // Spearhead leaf blade
      const sPts = [
        [sx, topY],
        [sx + 8, topY + 17],
        [sx + 5, topY + 24],
        [sx - 5, topY + 24],
        [sx - 8, topY + 17]
      ];
      fillPoly(put, sPts, (x, y) => {
        if (x === sx) return 1;
        return x < sx ? toneInk(0.14, x, y) : hatchTone(0.58, x, y, 4);
      });
    }, 2.3);

    // Armored rusty boots
    for (const side of [-1, 1]) {
      paintPart((put) => {
        const lx = 64 + side * 14;
        const pts = [
          [lx - 9, 114],
          [lx + 9, 114],
          [lx + 11, 136],
          [lx - 11, 136]
        ];
        fillPoly(put, pts, (x, y) => {
          const u = (x - lx) / 11;
          if (Math.abs(y - 124) < 1.3) return 1;
          if (y > 132) return 1;
          const rust = ((x * 7 + y * 13) & 15) === 0;
          return rust ? 1 : toneInk(clamp(0.42 + u * 0.26, 0.14, 0.78), x, y);
        });
      }, 2.3);
    }

    // Weathered steel torso armor & belt
    paintPart((put) => {
      const ty = 86 + bob;
      const bodyPts = [
        [41, ty],
        [87, ty],
        [92, ty + 23],
        [85, ty + 35],
        [43, ty + 35],
        [36, ty + 23]
      ];
      fillPoly(put, bodyPts, (x, y) => {
        const u = (x - 64) / 28;
        const v = (y - ty) / 35;
        if (v > 0.62 && v < 0.78) {
          if (Math.abs(u) < 0.2) return (Math.abs(u) < 0.08 && v > 0.66 && v < 0.74) ? 1 : 2;
          return 1;
        }
        if (v < 0.62 && Math.abs(u) < 0.05) return 1;
        const spec = Math.exp(-Math.pow((u + 0.35) * 3.0, 2));
        const pit = ((Math.imul(x, 31) ^ Math.imul(y, 17)) & 31) === 0;
        if (pit) return 1;
        return hatchTone(clamp(0.58 - spec * 0.48 + u * 0.22 + v * 0.15, 0.08, 0.88), x, y, 4);
      });
    }, 2.5);

    // Shoulder pauldrons & spear hand
    for (const side of [-1, 1]) {
      paintPart((put) => {
        const px = 64 + side * 30;
        const py = 92 + bob + (side > 0 ? Math.round(spearBob * 0.4) : 0);
        // Gauntlet arm
        const gx = side > 0 ? 106 : 30;
        const gy = side > 0 ? 98 + spearBob : 108 + bob;
        fillEllipse(put, gx, gy, 8.5, 8.5, (x, y, u, v, z) => {
          return -0.45 * u - 0.55 * v + 0.7 * z > 0.48 ? 2 : toneInk(0.62, x, y);
        });
        fillEllipse(put, px, py, 14, 11.5, (x, y, u, v, z) => {
          const l = clamp(-0.5 * u - 0.55 * v + 0.68 * z, 0, 1);
          if (Math.abs(v - 0.15) < 0.1) return 1;
          return l > 0.62 ? 2 : toneInk(clamp(0.66 - l * 0.58, 0.12, 0.84), x, y);
        });
        put(px - 6, py + 5, 2);
        put(px + 6, py + 5, 2);
      }, 2.3);
    }

    // Curled green pumpkin stem on top
    paintPart((put) => {
      const sy = 28 + bob;
      const pts = [
        [59, sy + 8],
        [58, sy - 4],
        [66, sy - 12],
        [75, sy - 9],
        [73, sy - 4],
        [66, sy - 3],
        [69, sy + 8]
      ];
      fillPoly(put, pts, (x, y) => {
        const u = (x - 64) / 10;
        return hatchTone(clamp(0.62 + u * 0.25, 0.34, 0.88), x, y, 3);
      });
    }, 2.2);

    // Sculpted ribbed Jack-o'-lantern pumpkin head
    paintPart((put) => {
      const hx = 64, hy = 60 + bob;
      fillEllipse(put, hx, hy, 36, 30, (x, y, u, v, z) => {
        const ang = Math.asin(clamp(u / Math.sqrt(Math.max(0.08, 1 - v * v * 0.7)), -1, 1));
        const rib = Math.cos(ang * 5.0);
        // Thick outer carved recess & crisp glowing inner flames for eyes, nose, and grin
        const lEyeOut = pointInTri(x, y, [hx - 23, hy - 1], [hx - 4, hy - 1], [hx - 14, hy - 18]);
        const rEyeOut = pointInTri(x, y, [hx + 4, hy - 1], [hx + 23, hy - 1], [hx + 14, hy - 18]);
        const lEyeIn = pointInTri(x, y, [hx - 19, hy - 3], [hx - 8, hy - 3], [hx - 14, hy - 13]);
        const rEyeIn = pointInTri(x, y, [hx + 8, hy - 3], [hx + 19, hy - 3], [hx + 14, hy - 13]);
        const noseOut = pointInTri(x, y, [hx - 6, hy + 6], [hx + 6, hy + 6], [hx, hy - 5]);
        const noseIn = pointInTri(x, y, [hx - 3, hy + 4], [hx + 3, hy + 4], [hx, hy - 1]);

        const grinOuterTop = hy + 9 + (Math.abs(x - hx) > 15 ? -3 : 0) + (((Math.round((x - hx + 22) / 6)) & 1) ? 3 : 0);
        const grinOuterBot = hy + 21 - Math.pow((x - hx) / 24, 2) * 8 + (((Math.round((x - hx + 25) / 6)) & 1) ? -3 : 0);
        const inGrinOut = Math.abs(x - hx) < 23 && y >= grinOuterTop && y <= grinOuterBot;
        const inGrinIn = Math.abs(x - hx) < 19 && y >= grinOuterTop + 2.5 && y <= grinOuterBot - 2.5;

        if (lEyeIn || rEyeIn || noseIn || inGrinIn) {
          if (flicker < 0.3 && ((x + y) & 3) === 0) return 1;
          return 2; // blazing inner flame glow
        }
        if (lEyeOut || rEyeOut || noseOut || inGrinOut) {
          return 1; // crisp deep carved jack-o'-lantern rim
        }

        // Delicate 1px engraved pumpkin rib lines (never heavy black stripes)
        if (rib < -0.945 && Math.abs(u) < 0.88 && Math.abs(v) < 0.88) return 1;
        const ribShade = rib < -0.68 ? 0.16 : 0;
        const l = clamp(-0.48 * u - 0.52 * v + 0.72 * z + rib * 0.14, 0, 1);
        let d = clamp(0.68 - l * 0.66 + ribShade, 0.12, 0.86);
        if (v > 0.58) d += (v - 0.58) * 0.42;
        return toneInk(clamp(d, 0.12, 0.88), x, y);
      });
    }, 2.6);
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
return mon_pumpkin_knight_mono;
},
function(){
const equip_silver_sword_mono = (() => {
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
    if (density > 0.6) return (d1 || d2 || bayer(x, y) < (density - 0.52) * 1.3) ? 1 : 2;
    if (density > 0.3) return (d1 || bayer(x, y) < (density - 0.22) * 0.9) ? 1 : 2;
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
    putDirect(xi, yi + ri + 2, 1);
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

  const TOTAL = 40;
  // Diagonal axis from lower-left (22, 134) to upper-right (136, 20)
  const OX = 22, OY = 134;
  const UX = Math.SQRT1_2, UY = -Math.SQRT1_2; // along blade toward tip
  const NX = -Math.SQRT1_2, NY = -Math.SQRT1_2; // upper-left perpendicular

  function toScreen(u, n) {
    return [OX + u * UX + n * NX, OY + u * UY + n * NY];
  }

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const sweep = (f / TOTAL) * 1.55 - 0.25;
    const bob = Math.round(Math.sin(ph) * 1.5);

    const pt = (u, n) => {
      const p = toScreen(u, n);
      return [p[0], p[1] + bob];
    };

    // Soft diagonal shadow halo? Skip for crisp transparent equipment look!

    // Blade: broad silver diamond-section double-edged blade (u: 46..159)
    paintPart((put) => {
      const pts = [
        pt(44, 15.5),
        pt(130, 13.5),
        pt(158, 0),
        pt(130, -13.5),
        pt(44, -15.5)
      ];
      fillPoly(put, pts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const u = dx * UX + dy * UY;
        const n = dx * NX + dy * NY;
        const t = (u - 44) / 114;

        // Traveling sharp specular flash sweeping across blade
        const distFlash = Math.abs(t + n * 0.008 - sweep);
        if (distFlash < 0.095) return 2;

        // Crisp dark beveled cutting edge ridge
        if (Math.abs(n) < 1.2) return 1;
        // Thin engraved fuller line close to guard
        if (t < 0.65 && t > 0.06 && Math.abs(n) < 3.6 && Math.abs(n) > 2.2) return 1;

        if (n > 0) {
          // Sunlit upper-left bevel: bright crisp silver-white with delicate tip gleam
          const d = clamp(0.18 - t * 0.14 + (n > 10 ? -0.14 : 0.02), 0.0, 0.3);
          return n > 11.2 ? 2 : toneInk(d, x, y);
        }
        // Shaded lower-right bevel: crisp engraved silver gradient
        const d = clamp(0.56 - t * 0.18 + (-n) * 0.015, 0.28, 0.72);
        return (-n) > 11.6 ? 1 : hatchTone(d, x, y, 5);
      });
    }, 2.6);

    // Spiral-wrapped leather grip (u: 14..42)
    paintPart((put) => {
      const pts = [
        pt(12, 8.2),
        pt(42, 7.6),
        pt(42, -7.6),
        pt(12, -8.2)
      ];
      fillPoly(put, pts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const u = dx * UX + dy * UY;
        const n = dx * NX + dy * NY;
        const band = Math.sin((u + n * 0.6) * 0.58);
        if (band < -0.55) return 1;
        return toneInk(clamp(0.42 - n * 0.04, 0.18, 0.72), x, y);
      });
    }, 2.5);

    // Sculpted faceted round pommel (u: 6)
    paintPart((put) => {
      const c = pt(7, 0);
      fillEllipse(put, c[0], c[1], 11.5, 11.5, (x, y, ux, vy, z) => {
        const l = clamp(-0.5 * ux - 0.55 * vy + 0.68 * z, 0, 1);
        if (Math.abs(ux) + Math.abs(vy) < 0.22) return 2;
        return l > 0.66 ? 2 : toneInk(clamp(0.76 - l * 0.7, 0.1, 0.88), x, y);
      });
    }, 2.5);

    // Ornate swept crossguard & faceted gem (u: 40..50, n: -34..34)
    paintPart((put) => {
      const gPts = [
        pt(54, 29),
        pt(47, 36),
        pt(38, 29),
        pt(36, 12),
        pt(36, -12),
        pt(38, -29),
        pt(47, -36),
        pt(54, -29),
        pt(49, -11),
        pt(49, 11)
      ];
      fillPoly(put, gPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const u = dx * UX + dy * UY;
        const n = dx * NX + dy * NY;
        if (Math.abs(n) > 26) return u > 46 ? 2 : 1;
        if (u > 49.5) return 2;
        return hatchTone(clamp(0.46 - n * 0.012, 0.2, 0.76), x, y, 4);
      });

      // Central jewel diamond bezel
      const jPts = [
        pt(52, 0),
        pt(44, 8.5),
        pt(36, 0),
        pt(44, -8.5)
      ];
      fillPoly(put, jPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const u = dx * UX + dy * UY - 44;
        const n = dx * NX + dy * NY;
        if (u > 1 && n > 1) return 2;
        if (u < -2 && n < -1) return 1;
        return toneInk(clamp(0.55 - n * 0.06, 0.16, 0.78), x, y);
      });
    }, 2.6);

    // Sparkling stars on guard gem & blade tip
    const tGem = f % 20;
    if (tGem < 10) {
      const g = pt(44, 0);
      const r = Math.round(9 * Math.sin((tGem / 10) * Math.PI));
      drawSpark(g[0] - 2, g[1] - 2, r);
    }
    const tTip = (f + 10) % 20;
    if (tTip < 10) {
      const tp = pt(144, 4);
      const r = Math.round(8 * Math.sin((tTip / 10) * Math.PI));
      drawSpark(tp[0], tp[1], r);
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
return equip_silver_sword_mono;
},
function(){
const equip_flame_wand_mono = (() => {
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
  const OX = 28, OY = 128;
  const UX = Math.SQRT1_2, UY = -Math.SQRT1_2;
  const NX = -Math.SQRT1_2, NY = -Math.SQRT1_2;
  const pt = (u, n, bob) => [OX + u * UX + n * NX, OY + u * UY + n * NY + bob];

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.8);
    const gemCenter = pt(102, 0, bob);

    // Rising ember sparks drifting from the ruby flame
    for (let e = 0; e < 4; e++) {
      const t = ((f + e * 12) % 36) / 36;
      const ex = Math.round(gemCenter[0] + Math.sin(t * 7 + e * 2.1) * 11 + (e - 1.5) * 6);
      const ey = Math.round(gemCenter[1] - 18 - t * 34);
      if (ey > 8 && ey < DIM - 8 && t < 0.9) {
        const r = t < 0.5 ? 2.5 : 1.5;
        paintPart((put) => {
          fillEllipse(put, ex, ey, r, r, () => 2);
        }, 1.4);
      }
    }

    // Dancing sculpted flame tongues crowning the ruby orb
    paintPart((put) => {
      const sway1 = Math.sin(ph * 2) * 5.2;
      const sway2 = Math.cos(ph * 3 + 0.6) * 4.5;
      const outerFlame = [
        [gemCenter[0] - 21, gemCenter[1] - 2],
        [gemCenter[0] - 20 + sway2 * 0.4, gemCenter[1] - 22],
        [gemCenter[0] - 10 + sway2 * 0.7, gemCenter[1] - 32],
        [gemCenter[0] - 4 + sway1 * 0.4, gemCenter[1] - 26],
        [gemCenter[0] + 1 + sway1, gemCenter[1] - 45],
        [gemCenter[0] + 9 + sway1 * 0.6, gemCenter[1] - 29],
        [gemCenter[0] + 16 + sway2 * 0.5, gemCenter[1] - 34],
        [gemCenter[0] + 22, gemCenter[1] - 16],
        [gemCenter[0] + 18, gemCenter[1] + 2]
      ];
      fillPoly(put, outerFlame, (x, y) => {
        const dy = (gemCenter[1] - y) / 45;
        const dx = Math.abs(x - (gemCenter[0] + sway1 * dy * 0.6)) / 22;
        const heat = clamp(1 - dy * 0.68 - dx * 0.65, 0, 1);
        return toneInk(clamp(0.76 - heat * 0.92, 0.0, 0.74), x, y);
      });
      // Crisp bright inner core flame
      const innerFlame = [
        [gemCenter[0] - 10, gemCenter[1] - 4],
        [gemCenter[0] - 8 + sway2 * 0.3, gemCenter[1] - 19],
        [gemCenter[0] + sway1 * 0.65, gemCenter[1] - 32],
        [gemCenter[0] + 8 + sway2 * 0.3, gemCenter[1] - 18],
        [gemCenter[0] + 10, gemCenter[1] - 4]
      ];
      fillPoly(put, innerFlame, () => 2);
    }, 2.4);

    // Wood-grain wand shaft (u: 10..86)
    paintPart((put) => {
      const sPts = [
        pt(8, 6.6, bob),
        pt(84, 7.6, bob),
        pt(84, -7.6, bob),
        pt(8, -6.6, bob)
      ];
      fillPoly(put, sPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const u = dx * UX + dy * UY;
        const n = dx * NX + dy * NY;
        // Metal collar bands along handle
        if ((u > 30 && u < 36) || (u > 66 && u < 73)) {
          return n > 1.5 ? 2 : toneInk(clamp(0.5 - n * 0.05, 0.14, 0.78), x, y);
        }
        // Woodgrain striations
        const grain = Math.sin(n * 0.85 + Math.sin(u * 0.09) * 1.4);
        const d = clamp(0.52 - n * 0.032 + (grain < -0.55 ? 0.34 : 0), 0.16, 0.88);
        return hatchTone(d, x, y, 4);
      });
    }, 2.4);

    // Lower gilded orb pommel
    paintPart((put) => {
      const p = pt(4, 0, bob);
      fillEllipse(put, p[0], p[1], 10.5, 10.5, (x, y, ux, vy, z) => {
        const l = clamp(-0.5 * ux - 0.55 * vy + 0.68 * z, 0, 1);
        if (l > 0.68) return 2;
        return toneInk(clamp(0.76 - l * 0.72, 0.08, 0.88), x, y);
      });
    }, 2.4);

    // Twin gilded ornate wing guards flanking ruby head
    for (const side of [-1, 1]) {
      paintPart((put) => {
        const wPts = [
          pt(82, side * 7, bob),
          pt(96, side * 24, bob),
          pt(108, side * 34, bob),
          pt(96, side * 36, bob),
          pt(83, side * 28, bob),
          pt(74, side * 31, bob),
          pt(72, side * 19, bob),
          pt(76, side * 8, bob)
        ];
        fillPoly(put, wPts, (x, y) => {
          const dx = x - OX, dy = y - (OY + bob);
          const u = dx * UX + dy * UY;
          const n = dx * NX + dy * NY;
          const feather = Math.sin((u - n * side * 0.4) * 0.52);
          if (feather < -0.68) return 1;
          const l = clamp(0.65 + side * 0.18 + (u - 80) * 0.012, 0.15, 0.96);
          return toneInk(1 - l * 0.82, x, y);
        });
      }, 2.3);
    }

    // Large glossy spherical ruby gem cradled at tip
    paintPart((put) => {
      fillEllipse(put, gemCenter[0], gemCenter[1], 18.5, 18.5, (x, y, u, v, z) => {
        // Bold bright upper-left crescent highlight
        const specDist = Math.hypot(u + 0.36, v + 0.34);
        if (specDist < 0.34) return 2;
        if (Math.hypot(u + 0.14, v + 0.18) < 0.15) return 2;
        // Bright glowing bottom-right internal ruby refraction
        const rimGlow = Math.hypot(u - 0.32, v - 0.36);
        if (rimGlow < 0.38 && Math.hypot(u, v) < 0.88) {
          return toneInk(0.28 + Math.sin(ph * 2) * 0.08, x, y);
        }
        const l = clamp(-0.45 * u - 0.45 * v + 0.72 * z, 0, 1);
        return toneInk(clamp(0.92 - l * 0.62, 0.24, 0.96), x, y);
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
return equip_flame_wand_mono;
},
function(){
const equip_ice_staff_mono = (() => {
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

  const TOTAL = 48;
  const OX = 20, OY = 136;
  const UX = Math.SQRT1_2, UY = -Math.SQRT1_2;
  const NX = -Math.SQRT1_2, NY = -Math.SQRT1_2;
  const pt = (u, n, bob) => [OX + u * UX + n * NX, OY + u * UY + n * NY + bob];

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const cryBob = Math.round(Math.sin(ph * 2) * 3.0);

    // Slender silver staff shaft (u: 4..104)
    paintPart((put) => {
      const sPts = [
        pt(6, 5.2, bob),
        pt(98, 5.0, bob),
        pt(98, -5.0, bob),
        pt(6, -5.2, bob)
      ];
      fillPoly(put, sPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const u = dx * UX + dy * UY;
        const n = dx * NX + dy * NY;
        // Decorative silver collar rings
        if ((u > 36 && u < 41) || (u > 66 && u < 72) || (u > 86 && u < 94)) {
          return n > 1.2 ? 2 : toneInk(clamp(0.45 - n * 0.08, 0.1, 0.78), x, y);
        }
        return n > 1.0 ? 2 : hatchTone(clamp(0.48 - n * 0.07, 0.14, 0.74), x, y, 4);
      });

      // Pointed lower ferrule spike
      const fPts = [pt(-3, 0, bob), pt(10, 6.5, bob), pt(10, -6.5, bob)];
      fillPoly(put, fPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const n = dx * NX + dy * NY;
        return n > 0 ? 2 : toneInk(0.55, x, y);
      });
    }, 2.4);

    // Dramatic crescent ice-claw cradle holding the floating crystal
    paintPart((put) => {
      const leftClaw = [
        pt(90, 6, bob),
        pt(96, 18, bob),
        pt(112, 32, bob),
        pt(130, 32, bob),
        pt(122, 24, bob),
        pt(110, 21, bob),
        pt(103, 9, bob),
        pt(98, 4, bob)
      ];
      const rightClaw = [
        pt(90, -6, bob),
        pt(96, -18, bob),
        pt(112, -32, bob),
        pt(130, -32, bob),
        pt(122, -24, bob),
        pt(110, -21, bob),
        pt(103, -9, bob),
        pt(98, -4, bob)
      ];
      for (const pts of [leftClaw, rightClaw]) {
        fillPoly(put, pts, (x, y) => {
          const dx = x - OX, dy = y - (OY + bob);
          const n = dx * NX + dy * NY;
          return n > 4 ? toneInk(0.16, x, y) : hatchTone(0.44, x, y, 4);
        });
      }
      // Small lower side spikes on cradle
      for (const side of [-1, 1]) {
        const sp = [pt(92, side * 12, bob), pt(88, side * 26, bob), pt(100, side * 20, bob)];
        fillPoly(put, sp, (x, y) => toneInk(side > 0 ? 0.14 : 0.48, x, y));
      }
    }, 2.4);

    // Floating rotating 3D hexagonal bipyramid ice crystal
    const cCenter = pt(124, 0, bob + cryBob);
    const cx = cCenter[0], cy = cCenter[1];
    paintPart((put) => {
      const spin = (f / TOTAL) * Math.PI * 2;
      const top = [cx, cy - 26];
      const bot = [cx, cy + 26];
      const ring = [];
      for (let i = 0; i < 6; i++) {
        const a = spin + (i * Math.PI) / 3;
        ring.push({
          x: cx + Math.cos(a) * 19,
          y: cy + Math.sin(a) * 5.2,
          z: Math.sin(a),
          ca: Math.cos(a)
        });
      }

      // Draw front-facing crystal facets sorted by depth
      const faces = [];
      for (let i = 0; i < 6; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % 6];
        const avgZ = (a.z + b.z) * 0.5;
        if (avgZ < -0.15) continue;
        const midX = (a.ca + b.ca) * 0.5;
        const litTop = clamp(0.68 - midX * 0.36 + avgZ * 0.18, 0.08, 0.98);
        const litBot = clamp(0.46 - midX * 0.32 + avgZ * 0.14, 0.06, 0.88);
        faces.push({ pts: [top, [a.x, a.y], [b.x, b.y]], lit: litTop, z: avgZ });
        faces.push({ pts: [bot, [b.x, b.y], [a.x, a.y]], lit: litBot, z: avgZ });
      }
      faces.sort((m, n) => m.z - n.z);

      for (const face of faces) {
        const d = clamp(0.86 - face.lit * 0.84, 0.0, 0.84);
        fillPoly(put, face.pts, (x, y) => {
          return face.lit > 0.72 ? toneInk(0.06, x, y) : hatchTone(d, x, y, 4);
        });
      }

      // Crisp bright ridge edges along front crystal facets
      for (let i = 0; i < 6; i++) {
        const a = ring[i];
        if (a.z < -0.05) continue;
        for (const end of [top, bot]) {
          const steps = 26;
          for (let s = 1; s < steps; s++) {
            const t = s / steps;
            const px = Math.round(end[0] + (a.x - end[0]) * t);
            const py = Math.round(end[1] + (a.y - end[1]) * t);
            put(px, py, a.ca < 0.2 ? 2 : 1);
          }
        }
      }
    }, 2.4);

    // Floating crystalline frost particles around the staff head
    const motes = [
      [cx - 30, cy - 12, 0, 7],
      [cx + 31, cy - 18, 12, 8],
      [cx + 28, cy + 16, 24, 6],
      [cx - 26, cy + 20, 36, 7]
    ];
    for (const [mx, my, off, maxR] of motes) {
      const t = (f + off) % 24;
      if (t < 11) {
        const r = Math.round(maxR * Math.sin((t / 11) * Math.PI));
        if (r >= 2) drawSpark(mx + Math.round(Math.sin(ph + off) * 3), my + Math.round(Math.cos(ph + off) * 3), r);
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
return equip_ice_staff_mono;
},
function(){
const equip_iron_kite_shield_mono = (() => {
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

  // Classic curved heater / kite shield half-width profile for normalized y in [0..1]
  function halfWidth(t, pad) {
    if (t < 0 || t > 1) return -1;
    let w;
    if (t < 0.08) {
      w = 48 + Math.sin((t / 0.08) * Math.PI * 0.5) * 6;
    } else if (t < 0.42) {
      w = 54 - (t - 0.08) * 18;
    } else {
      const u = (t - 0.42) / 0.58;
      w = 47.9 * Math.pow(Math.max(0, 1 - u * u * 0.94), 0.72);
    }
    return Math.max(0, w - pad);
  }

  const TOTAL = 36;

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const sweepPos = ((f / TOTAL) * 2.2 - 0.6) * 130;

    paintPart((put) => {
      const topY = 16;
      const h = 124;
      const cx = 78;

      for (let y = topY; y <= topY + h; y++) {
        const t = (y - topY) / h;
        const outerW = halfWidth(t, 0);
        const rimW = halfWidth(t, 11.5);
        const innerBorderTop = topY + 11.5;
        const innerBorderBot = topY + h - 14;
        for (let x = Math.floor(cx - outerW); x <= Math.ceil(cx + outerW); x++) {
          const dx = x - cx;
          const adx = Math.abs(dx);
          if (adx > outerW) continue;

          // Slight vertical shield arch curve lighting
          const curveL = Math.cos((dx / 56) * 1.15);
          // Traveling diagonal metallic sheen band
          const sheenCoord = (dx * 0.75 + (y - 72) * 0.65);
          const inSheen = Math.abs(sheenCoord - sweepPos) < 10.5;
          const inThinSheen = Math.abs(sheenCoord - (sweepPos - 16)) < 3.0;

          const inRim = adx > rimW || y < innerBorderTop || y > innerBorderBot;

          if (inRim) {
            if (inSheen || inThinSheen) {
              put(x, y, 2);
              continue;
            }
            // Crisp beveled steel rim edge
            const edgeDist = Math.min(outerW - adx, y - topY, topY + h - y);
            const innerEdgeDist = Math.min(Math.abs(adx - rimW), Math.abs(y - innerBorderTop), Math.abs(y - innerBorderBot));
            if (innerEdgeDist < 1.8) {
              put(x, y, 1);
              continue;
            }
            // Top-left bevel bright, bottom-right bevel shaded
            const light = clamp(0.68 - (dx / 56) * 0.42 - (t - 0.35) * 0.38 + (edgeDist < 4 ? 0.16 : 0), 0.1, 0.96);
            put(x, y, toneInk(1 - light * 0.88, x, y));
          } else {
            // Heraldic interior: bold white raised cross on rich engraved dark field
            const inVert = adx < 10.5;
            const inHorz = Math.abs(y - 62) < 10.5;
            const onCrossBorder =
              (Math.abs(adx - 10.5) < 1.6 && Math.abs(y - 62) >= 10.5) ||
              (Math.abs(Math.abs(y - 62) - 10.5) < 1.6 && adx >= 10.5);

            if (onCrossBorder) {
              put(x, y, 1);
            } else if (inVert || inHorz) {
              // Raised bright white cross emblem with delicate bevel edge shadow
              const crossShade = (dx > 5 || y > 68) ? 0.24 : 0.0;
              put(x, y, inSheen ? 2 : toneInk(crossShade, x, y));
            } else {
              // Dark heraldic blue-read field via rich cross-hatching + subtle sheen
              if (inSheen) {
                put(x, y, toneInk(0.26, x, y));
              } else {
                const d = clamp(0.76 - curveL * 0.22 + (dx / 56) * 0.16 + t * 0.16, 0.44, 0.92);
                put(x, y, hatchTone(d, x, y, 4));
              }
            }
          }
        }
      }

      // Rivets embedded evenly along the steel rim
      const rivets = [
        [33, 25], [55, 22], [78, 21], [101, 22], [123, 25],
        [29, 46], [127, 46],
        [32, 72], [124, 72],
        [43, 98], [113, 98],
        [58, 118], [98, 118],
        [78, 130]
      ];
      for (const [rx, ry] of rivets) {
        fillEllipse(put, rx, ry, 2.7, 2.7, (x, y, u, v) => {
          return u + v < -0.1 ? 2 : 1;
        });
      }

      // Central domed shield boss rivet
      fillEllipse(put, 78, 62, 13.5, 13.5, (x, y, u, v, z) => {
        const d = Math.hypot(u, v);
        if (d > 0.86) return 1;
        const l = clamp(-0.5 * u - 0.55 * v + 0.68 * z, 0, 1);
        return l > 0.64 ? 2 : toneInk(clamp(0.72 - l * 0.72, 0.08, 0.84), x, y);
      });
    }, 2.8);

    // Subtle sparkle on boss dome timed with sheen sweep
    const sparklePhase = (f + 2) % 36;
    if (sparklePhase >= 14 && sparklePhase <= 22) {
      const r = Math.round(7 * Math.sin(((sparklePhase - 14) / 8) * Math.PI));
      if (r >= 2) {
        const sx = 74, sy = 58;
        const putDirect = (px, py, c) => {
          if (px >= 3 && py >= 3 && px <= DIM - 4 && py <= DIM - 4) buf[py * DIM + px] = c;
        };
        for (let i = -r - 1; i <= r + 1; i++) {
          putDirect(sx + i, sy - 1, 1);
          putDirect(sx + i, sy + 1, 1);
          putDirect(sx - 1, sy + i, 1);
          putDirect(sx + 1, sy + i, 1);
        }
        for (let i = -r; i <= r; i++) {
          putDirect(sx + i, sy, 2);
          putDirect(sx, sy + i, 2);
        }
      }
    }
    // Slight breathing pulse in outer corner glow rivet
    if (Math.sin(ph) > 0.7) {
      const px = 33, py = 25;
      buf[py * DIM + px] = 2;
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
return equip_iron_kite_shield_mono;
},
function(){
const equip_battle_hammer_mono = (() => {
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

  const TOTAL = 36;
  const OX = 28, OY = 128;
  const UX = Math.SQRT1_2, UY = -Math.SQRT1_2; // along shaft toward head
  const NX = -Math.SQRT1_2, NY = -Math.SQRT1_2; // perpendicular (head spans along N)
  const pt = (u, n, bob) => [OX + u * UX + n * NX, OY + u * UY + n * NY + bob];

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const sheen = (f / TOTAL) * 1.8 - 0.4;

    // Long wooden shaft (u: 8..134)
    paintPart((put) => {
      const sPts = [
        pt(8, 7.2, bob),
        pt(130, 7.2, bob),
        pt(130, -7.2, bob),
        pt(8, -7.2, bob)
      ];
      fillPoly(put, sPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const u = dx * UX + dy * UY;
        const n = dx * NX + dy * NY;
        // Cross-wrapped grip section
        if (u > 22 && u < 56) {
          const wrap = Math.sin((u + n) * 0.72) * Math.sin((u - n) * 0.72);
          return wrap < -0.35 ? 1 : toneInk(clamp(0.48 - n * 0.04, 0.2, 0.76), x, y);
        }
        // Woodgrain striations
        const grain = Math.sin(n * 0.8 + Math.sin(u * 0.1) * 1.2);
        return hatchTone(clamp(0.5 - n * 0.04 + (grain < -0.6 ? 0.34 : 0), 0.18, 0.86), x, y, 4);
      });
    }, 2.5);

    // Steel pommel cap at bottom-left
    paintPart((put) => {
      const c = pt(7, 0, bob);
      fillEllipse(put, c[0], c[1], 11.5, 11.5, (x, y, u, v, z) => {
        const l = clamp(-0.5 * u - 0.55 * v + 0.68 * z, 0, 1);
        return l > 0.64 ? 2 : toneInk(clamp(0.76 - l * 0.7, 0.1, 0.88), x, y);
      });
    }, 2.5);

    // Massive chamfered rectangular steel hammer head centered at u=110
    paintPart((put) => {
      const hPts = [
        pt(130, 34, bob),
        pt(125, 42, bob),
        pt(95, 42, bob),
        pt(90, 34, bob),
        pt(90, -34, bob),
        pt(95, -42, bob),
        pt(125, -42, bob),
        pt(130, -34, bob)
      ];
      fillPoly(put, hPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const u = dx * UX + dy * UY;
        const n = dx * NX + dy * NY;

        // Traveling bright metallic corner sheen
        const t = (n + 42) / 84;
        if (Math.abs(t - sheen) < 0.09 && u > 106) return 2;

        // Center reinforcing brass-style collar strap
        if (Math.abs(n) < 7.5) {
          if (Math.abs(Math.abs(n) - 7.5) < 1.3) return 1;
          // Raised square rivets on strap
          if ((Math.abs(u - 101) < 2.2 || Math.abs(u - 119) < 2.2) && Math.abs(n) < 2.5) return 2;
          return toneInk(u > 110 ? 0.18 : 0.56, x, y);
        }

        // Striking face end-caps (beveled outer bands)
        if (Math.abs(n) > 31) {
          if (Math.abs(Math.abs(n) - 31) < 1.6) return 1;
          const capTone = u > 113 ? 0.08 : u > 104 ? 0.42 : 0.72;
          return hatchTone(capTone, x, y, 4);
        }

        // Sunlit top bevel plane vs engraved shaded underside plane
        if (u > 120) return 2;
        if (u > 110) return toneInk(clamp(0.28 - (u - 110) * 0.025 + (-n) * 0.002, 0.04, 0.4), x, y);
        if (Math.abs(u - 110) < 1.4) return 1;
        return hatchTone(clamp(0.66 - (u - 90) * 0.012 + (-n) * 0.003, 0.42, 0.9), x, y, 4);
      });

      // Top finial spike where shaft emerges
      const cap = [pt(130, 8, bob), pt(137, 5, bob), pt(137, -5, bob), pt(130, -8, bob)];
      fillPoly(put, cap, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const n = dx * NX + dy * NY;
        return n > 0 ? 2 : toneInk(0.55, x, y);
      });
    }, 2.7);

    // Sharp steel glints popping on the striking corners
    const t1 = f % 18;
    if (t1 < 10) {
      const p = pt(125, 36, bob);
      const r = Math.round(9 * Math.sin((t1 / 10) * Math.PI));
      drawSpark(p[0], p[1], r);
    }
    const t2 = (f + 9) % 18;
    if (t2 < 10) {
      const p = pt(122, -32, bob);
      const r = Math.round(7 * Math.sin((t2 / 10) * Math.PI));
      drawSpark(p[0], p[1], r);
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
return equip_battle_hammer_mono;
},
function(){
const equip_crossbow_wood_mono = (() => {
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

  const TOTAL = 36;
  const OX = 22, OY = 134;
  const UX = Math.SQRT1_2, UY = -Math.SQRT1_2;
  const NX = -Math.SQRT1_2, NY = -Math.SQRT1_2;
  const pt = (u, n, bob) => [OX + u * UX + n * NX, OY + u * UY + n * NY + bob];

  function renderScene(f) {
    const ph = (f / TOTAL) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const vib = Math.sin(ph * 6) * (f % 18 < 6 ? 1.8 : 0.4);

    // Taut bowstring stretched from curved bow tips back to latch notch
    const tipL = pt(74 + vib * 0.4, 54, bob);
    const tipR = pt(74 + vib * 0.4, -54, bob);
    const notch = pt(46 - vib * 0.8, 0, bob);
    paintPart((put) => {
      drawLine(put, tipL[0], tipL[1], notch[0], notch[1], 1.1, 2);
      drawLine(put, tipR[0], tipR[1], notch[0], notch[1], 1.1, 2);
    }, 1.3);

    // Wooden main stock body + trigger guard
    paintPart((put) => {
      const sPts = [
        pt(6, 7.5, bob),
        pt(112, 8.5, bob),
        pt(112, -8.5, bob),
        pt(6, -7.5, bob)
      ];
      fillPoly(put, sPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const u = dx * UX + dy * UY;
        const n = dx * NX + dy * NY;
        // Metal end-cap at stock butt & nose mount
        if (u < 16 || u > 98) {
          return n > 1.5 ? 2 : toneInk(clamp(0.45 - n * 0.05, 0.14, 0.78), x, y);
        }
        // Center bolt rail groove
        if (Math.abs(n) < 1.8 && u > 46) return 1;
        // Fine engraved wood grain
        const grain = Math.sin(n * 0.85 + Math.sin(u * 0.1) * 1.2);
        return hatchTone(clamp(0.48 - n * 0.036 + (grain < -0.58 ? 0.36 : 0), 0.16, 0.86), x, y, 4);
      });
    }, 2.5);

    // Curved steel bow prod mounted across front nose
    paintPart((put) => {
      const bowPts = [
        pt(71, 56, bob),
        pt(84, 52, bob),
        pt(102, 32, bob),
        pt(112, 12, bob),
        pt(112, -12, bob),
        pt(102, -32, bob),
        pt(84, -52, bob),
        pt(71, -56, bob),
        pt(74, -48, bob),
        pt(91, -28, bob),
        pt(99, -10, bob),
        pt(99, 10, bob),
        pt(91, 28, bob),
        pt(74, 48, bob)
      ];
      fillPoly(put, bowPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const u = dx * UX + dy * UY;
        const n = dx * NX + dy * NY;
        const outer = u > 105 || Math.abs(n) > 40;
        if (outer) return 2;
        return hatchTone(clamp(0.56 - n * 0.006, 0.24, 0.78), x, y, 4);
      });
      // Center lashing bracket
      const clampPts = [pt(95, 11, bob), pt(115, 11, bob), pt(115, -11, bob), pt(95, -11, bob)];
      fillPoly(put, clampPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const n = dx * NX + dy * NY;
        return n > 2 ? 2 : 1;
      });
    }, 2.5);

    // Loaded feathered bolt / quarrel resting on rail
    paintPart((put) => {
      // Feathered fletching vanes at back
      for (const side of [-1, 1]) {
        const fPts = [
          pt(38, side * 2, bob),
          pt(54, side * 2, bob),
          pt(48, side * 12, bob),
          pt(32, side * 11, bob)
        ];
        fillPoly(put, fPts, (x, y) => {
          const dx = x - OX, dy = y - (OY + bob);
          const u = dx * UX + dy * UY;
          return (((Math.round(u) % 4) + 4) % 4 === 0) ? 1 : 2;
        });
      }
      // Bolt shaft
      const bPts = [pt(44, 2.5, bob), pt(136, 2.5, bob), pt(136, -2.5, bob), pt(44, -2.5, bob)];
      fillPoly(put, bPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const n = dx * NX + dy * NY;
        return n > 0 ? 2 : 1;
      });
      // Sharp steel broadhead arrowhead
      const hPts = [
        pt(156, 0, bob),
        pt(130, 11, bob),
        pt(135, 0, bob),
        pt(130, -11, bob)
      ];
      fillPoly(put, hPts, (x, y) => {
        const dx = x - OX, dy = y - (OY + bob);
        const n = dx * NX + dy * NY;
        if (Math.abs(n) < 0.8) return 1;
        return n > 0 ? 2 : toneInk(0.45, x, y);
      });
    }, 2.2);

    // Glint sparkle on steel arrowhead
    const spT = f % 18;
    if (spT < 10) {
      const tip = pt(148, 2, bob);
      drawSpark(tip[0], tip[1], Math.round(7 * Math.sin((spT / 10) * Math.PI)));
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
return equip_crossbow_wood_mono;
}
]);
