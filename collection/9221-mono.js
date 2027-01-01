window.pixelBatch("9221-mono",[
function(){
const fx_sweat_drop_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [];
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    const idx = yi * D + xi;
    dst[idx] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function stampLayer(drawFn, edgeW = 2, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        const v = tmp[i];
        if (!v) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function drawStar(cx, cy, arm, thick) {
    const a = Math.round(arm);
    if (a < 2) return;
    stampLayer(() => {
      stroke(cx - a, cy, cx + a, cy, 0.5, 2);
      stroke(cx, cy - a, cx, cy + a, 0.5, 2);
      const core = Math.max(1, Math.round(a * thick));
      for (let j = -core; j <= core; j++) {
        for (let i = -core; i <= core; i++) {
          if (Math.abs(i) + Math.abs(j) <= core + 1) put(cx + i, cy + j, 2);
        }
      }
    }, 1.3, 1);
  }

  // Precomputed width profile lookup avoids Math.pow per pixel in drawDrop
  const wLut = new Float32Array(257);
  for (let i = 0; i <= 256; i++) {
    const t = i / 256;
    wLut[i] = Math.pow(1 - t, 0.72) * (1 + 0.16 * Math.sin(t * Math.PI));
  }

  // Draw a sleek tilted teardrop in local coords: tip at (0, -len), plump bulb at (0, 0..rad)
  function drawDrop(cx, cy, len, rad, tilt, isHero) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const invRad = 1 / rad;
    const invLen = 1 / len;
    const bound = Math.ceil(Math.max(len, rad) + rad + 3);
    const bx0 = Math.max(4, Math.floor(cx - bound));
    const bx1 = Math.min(D - 5, Math.ceil(cx + bound));
    const by0 = Math.max(4, Math.floor(cy - bound));
    const by1 = Math.min(D - 5, Math.ceil(cy + bound));

    stampLayer(() => {
      for (let y = by0; y <= by1; y++) {
        const dy = y - cy;
        const row = y * D;
        const dySt = dy * st, dyCt = dy * ct;
        const yB = (y & 3) << 2;
        for (let x = bx0; x <= bx1; x++) {
          const dx = x - cx;
          // Rotate into drop-local coordinates where -v points toward the sharp tail
          const u = dx * ct + dySt;
          const v = -dx * st + dyCt;
          let inside = false;
          let edgeD = 0;

          if (v >= 0) {
            const nx0 = u * invRad;
            const ny0 = v * (invRad * 1.0416667);
            const r2 = nx0 * nx0 + ny0 * ny0;
            if (r2 <= 1.0) {
              inside = true;
              edgeD = (1.0 - Math.sqrt(r2)) * rad;
            }
          } else if (v >= -len) {
            const t = -v * invLen;
            const w = rad * wLut[(t * 256) | 0];
            const au = u < 0 ? -u : u;
            if (au <= w && w > 0.2) {
              inside = true;
              edgeD = w - au;
            }
          }
          if (!inside) continue;

          const nx = u * invRad;
          const ny = v * invRad;

          // Crisp rim reflection along lower-right inside edge
          const bounceRim = edgeD > 2.2 && edgeD < (isHero ? 5.2 : 3.6) && nx > 0.08 && ny > -0.15;
          if (bounceRim) {
            put(x, y, 2);
            continue;
          }
          const sAx = (nx + 0.42) * 3.7037, sAy = (ny - 0.12) * 1.7857;
          const sBx = (nx + 0.34) * 7.6923, sBy = (ny + 0.62) * 5.0;
          const tipSpec = v < -len * 0.32 && v > -len * 0.78 && Math.abs(nx + 0.24 * (1 + v * invLen)) < 0.16;

          if (sAx * sAx + sAy * sAy < 1.0 || sBx * sBx + sBy * sBy < 1.0 || tipSpec) {
            put(x, y, 2);
            continue;
          }

          // Translucent airy top-left fading into rich halftone water belly at bottom-right
          let dens = clamp(0.10 + (ny + 1.0) * 0.28 + (nx + 0.6) * 0.22 - (isHero ? 0.04 : 0.02), 0, 0.88);

          // Crisp inner ink shadow crescent cradling bottom-right pool
          const bdx = (nx - 0.24) * 1.7241, bdy = (ny - 0.38) * 2.0833;
          const belly2 = bdx * bdx + bdy * bdy;
          if (belly2 < 0.9025) {
            const b = Math.sqrt(belly2);
            if (0.62 + (0.95 - b) * 0.34 > dens) dens = 0.62 + (0.95 - b) * 0.34;
          }

          // Fine diagonal water refraction hatching inside middle band
          if (ny > -0.5 && ny < 0.35 && nx > -0.15 && nx < 0.65 && ((x + y) % 5 === 0) && noise(x >> 1, y >> 1) > 0.28) {
            dens += 0.24;
          }

          // Darken inner contour crease cleanly near lower edge
          if (edgeD < 2.2 && (ny > 0.25 || nx > 0.2) && dens < 0.86) dens = 0.86;

          // Sparse sparkling droplets of white inside dense liquid core
          if (isHero && dens > 0.58 && ny > 0.05 && nx > -0.05) {
            const spx = nx - 0.16, spy = ny - 0.28;
            if (spx * spx + spy * spy < 0.0256) {
              put(x, y, 2);
              continue;
            }
          }

          // Clean white upper rim highlight separating liquid from black ink contour
          if (edgeD < 2.5 && nx < 0.05 && ny < 0.25) {
            put(x, y, 2);
            continue;
          }

          tmp[row + x] = (BAYER[yB | (x & 3)] + 0.5) < dens * 16 ? 1 : 2;
          if (x < xMin) xMin = x;
          if (x > xMax) xMax = x;
          if (y < yMin) yMin = y;
          if (y > yMax) yMax = y;
        }
      }
      // Sharp crisp ink separator accent line curving beside main highlight
      if (isHero) {
        for (let a = 0.35; a <= 1.55; a += 0.06) {
          const lx = -0.18 * rad + Math.cos(a) * rad * 0.56;
          const ly = 0.14 * rad + Math.sin(a) * rad * 0.62;
          const wx = cx + lx * ct - ly * st;
          const wy = cy + lx * st + ly * ct;
          put(wx, wy, 1);
        }
      }
    }, isHero ? 2.8 : 2.1, 1);
  }

  function drawRipple(cx, cy, rx, ry, alphaWave) {
    // Crisp concentric ink water ripple ellipse below falling drop
    const outer = [rx, ry];
    const inner = [rx * 0.56, ry * 0.56];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const gap = Math.sin(a * 4 + alphaWave) > 0.58;
      if (!gap) {
        const ox = cx + Math.cos(a) * outer[0];
        const oy = cy + Math.sin(a) * outer[1];
        put(ox, oy, 1);
        put(ox, oy + 1, 1);
        put(ox, oy - 1, 2);
      }
      if (i % 2 === 0 || Math.cos(a * 3 - alphaWave) > -0.2) {
        const ix = cx + Math.cos(a) * inner[0];
        const iy = cy + Math.sin(a) * inner[1];
        put(ix, iy, 1);
        put(ix, iy + 1, 2);
      }
    }
    // Tiny central landing droplet bead
    const pr = 1.6 + 0.8 * Math.sin(alphaWave);
    stampLayer(() => {
      for (let j = -2; j <= 2; j++) {
        for (let i = -3; i <= 3; i++) {
          if ((i / pr) * (i / pr) + (j / (pr * 0.7)) * (j / (pr * 0.7)) <= 1.2) put(cx + i, cy + j, 2);
        }
      }
    }, 1, 1);
  }

  function drawTrail(x0, y0, x1, y1, dashPhase) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const w = (t * 2 + dashPhase) % 1;
      if (w > 0.72) continue;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      put(x, y, 1);
      if (t > 0.25 && t < 0.85) put(x + 1, y - 1, 1);
    }
  }

  function scene(f) {
    const p = (f / 36) * Math.PI * 2;
    const dropBob = Math.sin(p);
    const trailBob = Math.sin(p - 0.85);
    const stretch = 1 + 0.08 * Math.cos(p);

    // Subtle diagonal comic speed-lines tracking both sweat drops
    drawTrail(14, 15, 31, 31, f / 36);
    drawTrail(20, 48, 39, 64, (f + 12) / 36);
    drawTrail(49, 25, 68, 43, (f + 22) / 36);

    // Expanding elliptical ripple ring under the big falling drop
    const rPulse = (f % 36) / 36;
    const ripScale = 0.78 + 0.34 * (0.5 + 0.5 * Math.sin(p + 0.9));
    drawRipple(108, 129, 25 * ripScale, 8.5 * ripScale, p);

    // Two tiny splashed satellite beads near bottom
    const bOff = Math.sin(p * 2) * 2.5;
    stampLayer(() => stroke(74 - bOff, 118 - Math.abs(bOff), 75 - bOff, 119 - Math.abs(bOff), 2.3, 2), 1.6, 1);
    stampLayer(() => stroke(134 + bOff * 0.7, 113 + Math.abs(bOff), 135 + bOff * 0.7, 114 + Math.abs(bOff), 1.9, 2), 1.5, 1);

    // Small trailing upper-left sweat drop
    drawDrop(
      34 + trailBob * 2.5,
      43 + trailBob * 3.2,
      27 * (1 + 0.05 * Math.cos(p - 0.8)),
      12.5,
      -0.62,
      false
    );

    // Mid-size side satellite sweat drop
    drawDrop(
      43 - dropBob * 1.4,
      91 + Math.sin(p - 0.4) * 3.5,
      24,
      11.5,
      -0.54,
      false
    );

    // Big hero translucent sweat drop sweeping diagonally
    drawDrop(
      95 + dropBob * 3.2,
      86 + dropBob * 4.5,
      59 * stretch,
      27.5,
      -0.60,
      true
    );

    // Crisp comic twinkle sparkles pulsing out of phase
    const sp1 = Math.max(0, Math.sin(p + 0.2));
    const sp2 = Math.max(0, Math.sin(p + 2.3));
    const sp3 = Math.max(0, Math.sin(p + 4.3));
    if (sp1 > 0.15) drawStar(75, 29, 4 + 6.5 * sp1, 0.25);
    if (sp2 > 0.15) drawStar(132, 62, 3.5 + 6 * sp2, 0.24);
    if (sp3 > 0.15) drawStar(58, 121, 3 + 5 * sp3, 0.24);

    // Extra micro dots near hero splash
    const dotY = 123 - Math.round(rPulse * 4);
    if (dotY > 110) {
      put(84, dotY, 1);
      put(85, dotY, 1);
      put(130, dotY + 2, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_sweat_drop_mono;
},
function(){
const fx_question_pop_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    const idx = yi * D + xi;
    dst[idx] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function stampLayer(drawFn, edgeW = 2.4, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.round(xs[k]), xb = Math.round(xs[k + 1]);
        for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
      }
    }
  }

  function drawStar(cx, cy, arm) {
    const a = Math.round(arm);
    if (a < 2) return;
    stampLayer(() => {
      stroke(cx - a, cy, cx + a, cy, 0.5, 2);
      stroke(cx, cy - a, cx, cy + a, 0.5, 2);
      const k = Math.max(1, Math.floor(a * 0.28));
      for (let j = -k; j <= k; j++) {
        for (let i = -k; i <= k; i++) {
          if (Math.abs(i) + Math.abs(j) <= k + 1) put(cx + i, cy + j, 2);
        }
      }
    }, 1.3, 1);
  }

  function drawBubble(cx, cy, rx, ry) {
    // Plump oval comic speech bubble with lower-left pointed tail
    stampLayer(() => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx;
          const v = (y - cy) / ry;
          const r2 = u * u + v * v;
          if (r2 > 1.0) continue;
          // Crisp lower-right crescent halftone shadow giving volume to white speech bubble
          const shadow = Math.max(0, r2 - 0.52) * clamp(u * 0.72 + v * 0.85 + 0.16, 0, 1);
          const edgeShadow = r2 > 0.85 && (u + v > 0.25) ? 0.28 : 0;
          const dens = shadow * 1.15 + edgeShadow;
          put(x, y, bayer(x, y) < dens ? 1 : 2);
        }
      }
      // Pointed lower-left bubble tail seamlessly merged into silhouette
      const tail = [
        [cx - rx * 0.56, cy + ry * 0.64],
        [cx - rx * 0.80, cy + ry * 1.32],
        [cx - rx * 0.12, cy + ry * 0.86]
      ];
      fillPoly(tail, (x, y) => {
        const rightEdge = (x - (cx - rx * 0.56)) / (rx * 0.45);
        const dens = clamp(rightEdge * 0.45 + ((y - cy) / ry - 0.78) * 0.45, 0, 0.55);
        return bayer(x, y) < dens ? 1 : 2;
      });
      // Soft comic shading arc along upper-left interior edge
      for (let a = 3.35; a <= 4.35; a += 0.03) {
        put(cx + Math.cos(a) * (rx - 7), cy + Math.sin(a) * (ry - 6), 1);
      }
      for (let a = 3.55; a <= 4.15; a += 0.03) {
        put(cx + Math.cos(a) * (rx - 10), cy + Math.sin(a) * (ry - 9), bayer(Math.round(cx + Math.cos(a) * (rx - 10)), Math.round(cy + Math.sin(a) * (ry - 9))) < 0.5 ? 1 : 2);
      }
    }, 3.1, 1);
  }

  function questionMask(lx, ly) {
    // Bold chunky curved '?' silhouette in local coords centered near (0,0)
    // Upper hook arc
    const ax = 0, ay = -16;
    const dArc = Math.hypot(lx - ax, (ly - ay) * 1.06);
    if (dArc <= 22 && dArc >= 7.5) {
      // Cut lower-left notch opening under hook
      if (!(lx < -2 && ly > -12)) return true;
    }
    // Rounded lower-left cap on hook start
    if (Math.hypot(lx + 14.5, ly + 11.5) <= 7.8) return true;
    // Swept diagonal neck curving down into vertical stem
    if (ly >= -10 && ly <= 13) {
      const t = (ly + 10) / 23;
      const sx = 12 * (1 - t) * (1 - t) + 1.5 * 2 * (1 - t) * t;
      const w = 7.8 - t * 0.6;
      if (Math.abs(lx - sx) <= w) return true;
    }
    // Flat rounded stem base
    if (Math.hypot(lx, ly - 13) <= 7.2) return true;
    return false;
  }

  function drawQuestionMark(cx, cy, swayAngle) {
    const ca = Math.cos(swayAngle), sa = Math.sin(swayAngle);
    const rot = (x, y) => [
      (x - cx) * ca + (y - cy) * sa,
      -(x - cx) * sa + (y - cy) * ca
    ];
    const dotCx = cx + 0 * ca - 31 * sa;
    const dotCy = cy + 0 * sa + 31 * ca;

    // 1. Pre-build fast glyph mask once, then stamp 3D extrusion + front face cleanly
    const gw = 64, gh = 72;
    const gx0 = Math.floor(cx - 32), gy0 = Math.floor(cy - 46);
    const mask = new Uint8Array(gw * gh);
    for (let j = 0; j < gh; j++) {
      const y = gy0 + j;
      for (let i = 0; i < gw; i++) {
        const [lx, ly] = rot(gx0 + i, y);
        if (questionMask(lx, ly)) mask[j * gw + i] = 1;
      }
    }

    // Dark engraved 3D extrusion side shifted down-right by (+5, +4)
    stampLayer(() => {
      for (let j = 0; j < gh; j++) {
        const y = gy0 + j;
        for (let i = 0; i < gw; i++) {
          if (!mask[j * gw + i]) continue;
          const x = gx0 + i;
          const isEdge = i >= gw - 6 || j >= gh - 5 || !mask[j * gw + i + 1] || !mask[(j + 1) * gw + i];
          if (isEdge) {
            for (let s = 1; s <= 5; s++) {
              const ex = Math.round(x + s), ey = Math.round(y + s * 0.85);
              put(ex, ey, (s >= 3 || ((ex + ey) % 3 === 0)) ? 1 : 2);
            }
          }
        }
      }
      // Dot extrusion
      const dEx = dotCx + 5, dEy = dotCy + 4;
      for (let y = Math.floor(dEy - 9); y <= Math.ceil(dEy + 9); y++) {
        for (let x = Math.floor(dEx - 9); x <= Math.ceil(dEx + 9); x++) {
          if (Math.hypot(x - dEx, y - dEy) <= 8.2) {
            put(x, y, ((x + y) % 2 === 0) ? 1 : 2);
          }
        }
      }
    }, 1.8, 1);

    // 2. Crisp foreground front face of '?'
    stampLayer(() => {
      for (let j = 0; j < gh; j++) {
        const y = gy0 + j;
        for (let i = 0; i < gw; i++) {
          if (!mask[j * gw + i]) continue;
          const x = gx0 + i;
          const edgeUL = i < 2 || j < 2 || !mask[(j - 2) * gw + i - 2];
          const edgeBR = i >= gw - 2 || j >= gh - 2 || !mask[(j + 2) * gw + i + 2];
          if (edgeUL) {
            put(x, y, 2);
            continue;
          }
          const [lx, ly] = rot(x, y);
          let dens = clamp(0.32 + (ly + 32) * 0.008 + (lx + 18) * 0.007, 0.25, 0.78);
          if (ly < -18 && lx > -14 && lx < 4 && Math.abs(lx + ly + 31) < 3.2) dens = 0.02;
          if (edgeBR) dens = Math.max(dens, 0.78);
          put(x, y, bayer(x, y) < dens ? 1 : 2);
        }
      }
      // Glossy dot sphere underneath
      for (let y = Math.floor(dotCy - 10); y <= Math.ceil(dotCy + 10); y++) {
        for (let x = Math.floor(dotCx - 10); x <= Math.ceil(dotCx + 10); x++) {
          const dx = x - dotCx, dy = y - dotCy;
          const r = Math.hypot(dx, dy);
          if (r > 8.4) continue;
          if (Math.hypot(dx + 2.8, dy + 2.8) < 2.6) {
            put(x, y, 2);
            continue;
          }
          const dens = clamp(0.26 + (dy + 7) * 0.04 + (dx + 6) * 0.03, 0.16, 0.86);
          put(x, y, bayer(x, y) < dens ? 1 : 2);
        }
      }
    }, 2.2, 1);
  }

  function scene(f) {
    const p = (f / 48) * Math.PI * 2;
    const bounce = Math.sin(p * 2);
    const sway = Math.sin(p) * 0.16;

    // Gentle poyon squash-and-stretch on speech bubble
    const bx = 81;
    const by = 71 - bounce * 3.2;
    const rx = 56 + bounce * 2.1;
    const ry = 49 - bounce * 1.8;

    drawBubble(bx, by, rx, ry);

    // Floating 3D '?' bouncing slightly out of phase
    drawQuestionMark(bx - 1 + Math.sin(p) * 2.5, by - 2 - Math.sin(p * 2 - 0.6) * 3.6, sway);

    // Crisp comic emphasis ticks near upper-right edge
    const tickOn = Math.sin(p * 2 + 0.5) * 2;
    stroke(127 + tickOn, 23 - tickOn, 134 + tickOn, 17 - tickOn, 1.3, 1);
    stroke(133 + tickOn, 32, 141 + tickOn, 30, 1.2, 1);

    // Twinkling comic diamond sparkles around corners
    const s1 = Math.max(0, Math.sin(p));
    const s2 = Math.max(0, Math.sin(p + 2.1));
    const s3 = Math.max(0, Math.sin(p + 4.1));
    if (s1 > 0.12) drawStar(22, 26, 4 + 6.5 * s1);
    if (s2 > 0.12) drawStar(137, 117, 3.5 + 5.5 * s2);
    if (s3 > 0.12) drawStar(122, 131, 3 + 4.5 * s3);

    // Cute tiny exclamation dot flecks floating by tail
    const m = Math.sin(p * 2) * 1.5;
    stroke(21, 130 + m, 22, 131 + m, 1.5, 1);
    put(138, 94 - m, 1);
    put(139, 94 - m, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_question_pop_mono;
},
function(){
const fx_exclam_pop_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    const idx = yi * D + xi;
    dst[idx] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function stampLayer(drawFn, edgeW = 2.4, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, fn(x, y));
        }
      }
    }
  }

  function drawStar(cx, cy, arm) {
    const a = Math.round(arm);
    if (a < 2) return;
    stampLayer(() => {
      stroke(cx - a, cy, cx + a, cy, 0.5, 2);
      stroke(cx, cy - a, cx, cy + a, 0.5, 2);
      const k = Math.max(1, Math.floor(a * 0.28));
      for (let j = -k; j <= k; j++) {
        for (let i = -k; i <= k; i++) {
          if (Math.abs(i) + Math.abs(j) <= k + 1) put(cx + i, cy + j, 2);
        }
      }
    }, 1.2, 1);
  }

  function drawStarburst(cx, cy, scale, rot) {
    const pts = [];
    const spikes = 8;
    const outerRadii = [63, 56, 61, 55, 62, 57, 60, 56];
    const innerRadii = [28, 30, 27, 29, 28, 31, 29, 30];
    for (let i = 0; i < spikes; i++) {
      const a0 = -Math.PI / 2 + (i / spikes) * Math.PI * 2 + rot;
      const a1 = a0 + Math.PI / spikes;
      pts.push([cx + Math.cos(a0) * outerRadii[i] * scale, cy + Math.sin(a0) * outerRadii[i] * scale]);
      pts.push([cx + Math.cos(a1) * innerRadii[i] * scale, cy + Math.sin(a1) * innerRadii[i] * scale]);
    }
    stampLayer(() => {
      fillPoly(pts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        // White blazing center fading into crisp radial engraved hatching on outer spikes
        const rayTick = Math.abs(Math.sin(ang * 16 - rot * 8));
        const edgeDens = clamp((r - 24) / 36, 0, 0.65);
        if (r < 27) return 2;
        if (r > 36 && rayTick > 0.86) return 1;
        return bayer(x, y) < edgeDens * 0.62 ? 1 : 2;
      });
      // Bold crisp white inner burst core outline
      const inner = pts.map((q) => [cx + (q[0] - cx) * 0.68, cy + (q[1] - cy) * 0.68]);
      for (let i = 0; i < inner.length; i++) {
        const a = inner[i], b = inner[(i + 1) % inner.length];
        stroke(a[0], a[1], b[0], b[1], 0.6, 1);
      }
      // Subtle radial accent streaks pointing into inner tips
      for (let i = 0; i < spikes; i++) {
        const a = -Math.PI / 2 + (i / spikes) * Math.PI * 2 + rot;
        stroke(cx + Math.cos(a) * 44 * scale, cy + Math.sin(a) * 44 * scale, cx + Math.cos(a) * 53 * scale, cy + Math.sin(a) * 53 * scale, 0.6, 1);
      }
    }, 2.8, 1);
  }

  function drawExclamation(cx, cy, lift, tilt, scale) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pt = (lx, ly) => [
      cx + (lx * ca - ly * sa) * scale,
      cy + lift + (lx * sa + ly * ca) * scale
    ];

    const bar = [
      pt(-16, -50),
      pt(16, -50),
      pt(13.5, -45),
      pt(8.5, 16),
      pt(-8.5, 16),
      pt(-13.5, -45)
    ];
    const barExt = bar.map(([x, y]) => [x + 5, y + 4]);
    const dotC = pt(0, 35);

    // Thick white breathing halo separating dark '!' from radial flash lines
    stampLayer(() => {
      fillPoly(bar, () => 2);
      const rHalo = 12 * scale;
      for (let j = -Math.ceil(rHalo); j <= Math.ceil(rHalo); j++) {
        for (let i = -Math.ceil(rHalo); i <= Math.ceil(rHalo); i++) {
          if (i * i + j * j <= rHalo * rHalo) put(dotC[0] + i, dotC[1] + j, 2);
        }
      }
    }, 3.6, 2);

    // 3D solid ink shadow depth offset down-right
    stampLayer(() => {
      fillPoly(barExt, () => 1);
      const rExt = 11.5 * scale;
      for (let j = -Math.ceil(rExt); j <= Math.ceil(rExt); j++) {
        for (let i = -Math.ceil(rExt); i <= Math.ceil(rExt); i++) {
          if (i * i + j * j <= rExt * rExt) put(dotC[0] + 5 + i, dotC[1] + 4 + j, 1);
        }
      }
    }, 1.0, 1);

    // Bold engraved foreground '!' (rich crimson -> deep dramatic halftone + white specular bar)
    stampLayer(() => {
      fillPoly(bar, (x, y) => {
        const dx = x - cx, dy = y - (cy + lift);
        const lx = (dx * ca + dy * sa) / scale;
        const ly = (-dx * sa + dy * ca) / scale;
        // Bold crisp comic white specular highlight bar running down left side
        if (ly > -45 && ly < 10 && lx > -10.5 + (ly + 45) * 0.06 && lx < -4.2 + (ly + 45) * 0.06) {
          return 2;
        }
        // Bright top lip bevel
        if (ly < -46) return 2;
        // Rich dark engraved crimson halftone shading
        const dens = clamp(0.60 + (lx + 10) * 0.02 + (ly + 48) * 0.005, 0.48, 0.96);
        const hatch = ((x - y) % 4 === 0) ? 0.16 : 0;
        return bayer(x, y) < dens + hatch ? 1 : 2;
      });
      // Round exclamation dot sphere with glossy top-left glint
      const rDot = 11.8 * scale;
      for (let j = -Math.ceil(rDot); j <= Math.ceil(rDot); j++) {
        for (let i = -Math.ceil(rDot); i <= Math.ceil(rDot); i++) {
          const r2 = i * i + j * j;
          if (r2 > rDot * rDot) continue;
          if (Math.hypot(i + 4.0, j + 3.6) < 3.4) {
            put(dotC[0] + i, dotC[1] + j, 2);
            continue;
          }
          const dens = clamp(0.55 + (i + rDot * 0.5) * 0.03 + (j + rDot * 0.4) * 0.035, 0.35, 0.96);
          put(dotC[0] + i, dotC[1] + j, bayer(Math.round(dotC[0] + i), Math.round(dotC[1] + j)) < dens ? 1 : 2);
        }
      }
    }, 2.3, 1);
  }

  function scene(f) {
    const p = (f / 36) * Math.PI * 2;
    const pop = Math.sin(p * 2);
    const scaleBurst = 0.93 + 0.07 * pop;
    const burstRot = Math.sin(p) * 0.05;

    // Dramatic impact starburst behind exclamation
    drawStarburst(78, 79, scaleBurst, burstRot);

    // Radiating speed dash lines flashing around outer edge
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 8) * Math.PI * 2 + burstRot * 0.5;
      const pulse = 0.5 + 0.5 * Math.sin(p * 2 + i * 1.4);
      const r0 = 49 + pulse * 5;
      const r1 = 59 + pulse * 6.5;
      stroke(78 + Math.cos(a) * r0, 79 + Math.sin(a) * r0, 78 + Math.cos(a) * r1, 79 + Math.sin(a) * r1, pulse > 0.55 ? 1.8 : 1.1, 1);
    }

    // Energetic foreground '!' thrusting upward with snappy tilt
    const lift = -4.2 * Math.max(0, pop) + 1.5 * Math.min(0, pop);
    const tilt = Math.sin(p) * 0.055;
    const exScale = 1.0 + 0.05 * Math.max(0, pop);
    drawExclamation(78, 79, lift, tilt, exScale);

    // Sharp sparkling star glints bursting near corners
    const s1 = Math.max(0, Math.sin(p * 2));
    const s2 = Math.max(0, Math.sin(p * 2 + 2.2));
    const s3 = Math.max(0, Math.sin(p * 2 + 4.1));
    if (s1 > 0.15) drawStar(26, 30, 3 + 6 * s1);
    if (s2 > 0.15) drawStar(132, 34, 3 + 5.5 * s2);
    if (s3 > 0.15) drawStar(129, 126, 3 + 5 * s3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_exclam_pop_mono;
},
function(){
const fx_music_notes_flow_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    const idx = yi * D + xi;
    dst[idx] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function stampLayer(drawFn, edgeW = 2.2, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function fillOvalTilt(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const b = Math.ceil(Math.max(rx, ry) + 2);
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - b); x <= Math.ceil(cx + b); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const r2 = u * u + v * v;
        if (r2 <= 1.0) put(x, y, fn(x, y, u, v, r2));
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, fn(x, y));
        }
      }
    }
  }

  function drawStar(cx, cy, arm) {
    const a = Math.round(arm);
    if (a < 2) return;
    stampLayer(() => {
      stroke(cx - a, cy, cx + a, cy, 0.5, 2);
      stroke(cx, cy - a, cx, cy + a, 0.5, 2);
      const k = Math.max(1, Math.floor(a * 0.25));
      for (let j = -k; j <= k; j++) {
        for (let i = -k; i <= k; i++) {
          if (Math.abs(i) + Math.abs(j) <= k + 1) put(cx + i, cy + j, 2);
        }
      }
    }, 1.2, 1);
  }

  // Distinct 1-bit textures for the three musical notes (echoing pink, cyan, gold variety!)
  function toneHead(style, x, y, u, v) {
    if (Math.hypot(u + 0.35, v + 0.35) < 0.36) return 2; // glossy oval note highlight
    if (style === 0) {
      // Beamed pair: crisp mid-dark diagonal engraving halftone
      const d = clamp(0.45 + v * 0.28 + u * 0.22, 0.24, 0.90);
      return ((x - y) % 4 === 0 && v > -0.1) ? 1 : (bayer(x, y) < d ? 1 : 2);
    }
    if (style === 1) {
      // Center tall note: rich deep cross-hatched dark ink tone
      const d = clamp(0.68 + v * 0.22 + u * 0.16, 0.45, 0.95);
      return bayer(x, y) < d ? 1 : 2;
    }
    // Right buoyant note: bright airy stipple / light paper tone with crisp dark lower rim
    const d = clamp(0.14 + v * 0.32 + u * 0.26, 0.04, 0.65);
    return bayer(x, y) < d ? 1 : 2;
  }

  function drawStaffRibbon(phase) {
    // Flowing wave ribbon of 4 graceful musical staff lines with crisp white backing gap
    const lines = [-14, -5, 4, 13];
    for (let x = 20; x <= 136; x++) {
      const t = (x - 20) / 116;
      const baseY = 96 - t * 30 + Math.sin(t * Math.PI * 2.1 - phase) * 12;
      for (let li = 0; li < lines.length; li++) {
        const y = baseY + lines[li];
        const fade = t < 0.08 || t > 0.92;
        if (fade && (x % 3 === 0)) continue;
        // White cushion above & below black ink ribbon line so waves stay airy
        put(x, y - 1, 2);
        put(x, y + 1, 2);
        put(x, y, (li === 0 || li === 3) ? 1 : ((x + Math.round(phase * 4)) % 2 === 0 || t > 0.15 && t < 0.85 ? 1 : 2));
      }
    }
  }

  function drawBeamedPair(cx, cy, bob, tilt) {
    // Two plump eighth notes connected by slanted top beam + inner line
    const x1 = cx - 14, y1 = cy + 16 + bob;
    const x2 = cx + 14, y2 = cy + 9 + bob + Math.sin(tilt) * 4;
    const tx1 = x1 + 6, ty1 = y1 - 36;
    const tx2 = x2 + 6, ty2 = y2 - 36;

    stampLayer(() => {
      // Stems
      stroke(tx1, y1 - 4, tx1, ty1, 2.7, 1);
      stroke(tx2, y2 - 4, tx2, ty2, 2.7, 1);
      stroke(tx1 - 1, y1 - 4, tx1 - 1, ty1 + 2, 0.9, 2);
      stroke(tx2 - 1, y2 - 4, tx2 - 1, ty2 + 2, 0.9, 2);
      // Slanted top beam with crisp white specular groove
      const beam = [[tx1 - 2.5, ty1 - 1], [tx2 + 2.5, ty2 - 1], [tx2 + 2.5, ty2 + 9], [tx1 - 2.5, ty1 + 9]];
      fillPoly(beam, (x, y) => {
        if (Math.abs((y - ty1) - (x - tx1) * (ty2 - ty1) / (tx2 - tx1) - 1.5) < 1.1) return 2;
        return bayer(x, y) < 0.62 ? 1 : 2;
      });
      // Two tilted oval note heads
      fillOvalTilt(x1, y1, 11.2, 8.6, -0.35, (x, y, u, v) => toneHead(0, x, y, u, v));
      fillOvalTilt(x2, y2, 11.2, 8.6, -0.35, (x, y, u, v) => toneHead(0, x, y, u, v));
    }, 2.1, 1);
  }

  function drawFlaggedNote(cx, cy, style, flipFlag) {
    // Tall lively single eighth note with sweeping curved flag
    const hx = cx, hy = cy + 20;
    const sx = hx + 7, sy0 = hy - 4, sy1 = hy - 46;

    stampLayer(() => {
      // Curved waving flag ribbon
      const flag = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const fx = sx + Math.sin(t * Math.PI * 0.92) * 19 * (flipFlag ? -1 : 1) + t * 5 * (flipFlag ? -1 : 1);
        const fy = sy1 + t * 24 + t * t * 6;
        flag.push([fx, fy]);
      }
      const flagBot = flag.slice().reverse().map((q, idx) => {
        const t = 1 - idx / 14;
        return [q[0] - (flipFlag ? -2 : 2) * (1 - t), q[1] + 9.5 * (1 - 0.55 * t)];
      });
      fillPoly(flag.concat(flagBot), (x, y) => {
        if (y - sy1 < 12 && (style === 1 ? ((x + y) % 5 === 0) : true)) {
          return toneHead(style, x, y, -0.25, -0.3);
        }
        return toneHead(style, x, y, 0.1, (y - sy1) / 28);
      });
      // Stem
      stroke(sx, sy0, sx, sy1, 2.9, 1);
      stroke(sx - 1.2, sy0 - 1, sx - 1.2, sy1 + 2, 0.8, 2);
      // Note head
      fillOvalTilt(hx, hy, 12.2, 9.2, -0.36, (x, y, u, v) => toneHead(style, x, y, u, v));
    }, 2.1, 1);
  }

  function scene(f) {
    const p = (f / 48) * Math.PI * 2;

    // Sweeping undulating staff lines behind notes
    drawStaffRibbon(p);

    // Three distinct musical notes riding the wave with cheerful bob & sway
    const bob1 = Math.sin(p) * 6.5;
    const bob2 = Math.sin(p - 1.9) * 7.2;
    const bob3 = Math.sin(p - 3.7) * 6.0;

    drawBeamedPair(42 + Math.cos(p) * 2.0, 74 + bob1, 0, p);
    drawFlaggedNote(82 + Math.cos(p - 1.9) * 2.2, 52 + bob2, 1, false);
    drawFlaggedNote(116 + Math.cos(p - 3.7) * 2.0, 86 + bob3, 2, false);

    // Delicate trailing floating sparkle beads riding melody path
    for (let i = 0; i < 6; i++) {
      const t = ((i / 6) + f / 48) % 1;
      const bx = 24 + t * 108;
      const by = 94 - t * 30 + Math.sin(t * Math.PI * 2.1 - p) * 15 + (i % 2 ? -9 : 11);
      if (by > 20 && by < 132) {
        stampLayer(() => {
          put(bx, by, 2);
          put(bx + 1, by, 2);
          put(bx, by + 1, 2);
        }, 1.2, 1);
      }
    }

    // Bright 4-point musical twinkles
    const s1 = Math.max(0, Math.sin(p));
    const s2 = Math.max(0, Math.sin(p + 2.1));
    const s3 = Math.max(0, Math.sin(p + 4.2));
    if (s1 > 0.12) drawStar(30, 36, 3 + 5 * s1);
    if (s2 > 0.12) drawStar(78, 123, 3 + 5.5 * s2);
    if (s3 > 0.12) drawStar(128, 34, 3 + 5 * s3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_music_notes_flow_mono;
},
function(){
const fx_shield_block_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    const idx = yi * D + xi;
    dst[idx] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function stampLayer(drawFn, edgeW = 2.0, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  // Exact pointy-top hexagonal distance ratio (0 at center, 1.0 on hex perimeter)
  function hexMetric(dx, dy, rx, ry) {
    const ax = Math.abs(dx) / rx;
    const ay = Math.abs(dy) / ry;
    return Math.max(ax, ax * 0.5 + ay * 0.8660254);
  }

  function hexVertices(cx, cy, rx, ry) {
    const v = [];
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 3;
      v.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return v;
  }

  function drawNodeTabs(cx, cy, rx, ry, pulsePhase) {
    // 6 crystalline shield projector emitter tabs jutting symmetrically from hex vertices
    const verts = hexVertices(cx, cy, rx, ry);
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 3;
      const wave = 0.5 + 0.5 * Math.sin(pulsePhase - i * (Math.PI / 3));
      const len = 5.5 + wave * 2.2;
      const x0 = verts[i][0] - Math.cos(a) * 2;
      const y0 = verts[i][1] - Math.sin(a) * 2;
      const x1 = verts[i][0] + Math.cos(a) * len;
      const y1 = verts[i][1] + Math.sin(a) * len;
      stampLayer(() => {
        stroke(x0, y0, x1, y1, 3.2, wave > 0.65 ? 2 : 1);
        stroke(x0, y0, x1, y1, 1.5, 2);
      }, 1.7, 1);
    }
  }

  function scene(f) {
    const cx = 78, cy = 78;
    const p = (f / 36) * Math.PI * 2;
    const ripple1 = ((f / 36) % 1);
    const ripple2 = (((f + 18) / 36) % 1);
    const sweepPos = -90 + ((f % 36) / 36) * 240;

    // Main hexagonal translucent energy barrier dimensions (fits cleanly ~84-87%)
    const rx = 48, ry = 55;

    // 6 emitter nodes jutting out from hex vertices
    drawNodeTabs(cx, cy, rx, ry, p * 2);

    stampLayer(() => {
      for (let y = 18; y <= 138; y++) {
        for (let x = 24; x <= 132; x++) {
          const dx = x - cx, dy = y - cy;
          const h = hexMetric(dx, dy, rx, ry);
          if (h > 1.0) continue;

          // Determine facet sector index (0..5) for crisp faceted crystal shading
          const ang = Math.atan2(dy, dx);
          const facet = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 6) % 6;
          // Upper-left facets bright airy crystal, lower-right denser engraved halftone
          const facetShade = [0.22, 0.08, 0.14, 0.34, 0.56, 0.44][facet];

          // Outer double-beveled crystal rim frame
          if (h > 0.88) {
            const litRim = dy < -4 || dx < -8;
            put(x, y, litRim ? (h > 0.94 ? 2 : (bayer(x, y) < 0.25 ? 1 : 2)) : (bayer(x, y) < 0.72 ? 1 : 2));
            continue;
          }
          // Thin dark structural inner groove separating frame and glass pane
          if (h > 0.83 && h <= 0.88) {
            put(x, y, 1);
            continue;
          }
          if (h > 0.78 && h <= 0.83) {
            put(x, y, 2);
            continue;
          }

          // Expanding hexagonal energy shockwave ripples radiating from center
          let isRipple = false;
          const r1 = 0.18 + ripple1 * 0.62;
          const r2 = 0.18 + ripple2 * 0.62;
          if (Math.abs(h - r1) < 0.036 || Math.abs(h - r2) < 0.032) {
            isRipple = true;
          }
          if (isRipple) {
            put(x, y, ((x + y) & 1) === 0 ? 2 : (Math.abs(h - r1) < 0.016 ? 2 : 1));
            continue;
          }

          // Sweeping diagonal sheen across glass crystal face
          const sheen = Math.abs((dx * 0.85 + dy * 0.55) - sweepPos + 30) < 6.5 && h > 0.26;
          if (sheen) {
            put(x, y, 2);
            continue;
          }

          // Crisp radial facet ridge lines
          let dens = facetShade + clamp((h - 0.35) * 0.35, 0, 0.28);
          // Subtle inner honeycomb engraving lines
          if (h > 0.44 && Math.abs(((dx + dy * 0.5) % 12)) < 0.9 && h < 0.76) {
            dens += 0.18;
          }

          // Bright center aura fading out
          if (h < 0.36) dens = Math.min(dens, 0.06 + h * 0.35);

          put(x, y, bayer(x, y) < dens ? 1 : 2);
        }
      }

      // Draw crisp beveled hex rib lines connecting center to 6 corners
      const innerV = hexVertices(cx, cy, rx * 0.78, ry * 0.78);
      const midV = hexVertices(cx, cy, rx * 0.36, ry * 0.36);
      for (let i = 0; i < 6; i++) {
        stroke(midV[i][0], midV[i][1], innerV[i][0], innerV[i][1], 0.7, 2);
        stroke(midV[i][0] + 1, midV[i][1] + 1, innerV[i][0] + 1, innerV[i][1] + 1, 0.5, 1);
      }
      // Crisp inner decorative hexagon outline
      for (let i = 0; i < 6; i++) {
        const a = midV[i], b = midV[(i + 1) % 6];
        stroke(a[0], a[1], b[0], b[1], 1.1, 1);
      }
    }, 2.6, 1);

    // Central pulsing 4-point emblem diamond shield crest
    const coreR = 13.5 + 2.5 * Math.sin(p * 2);
    stampLayer(() => {
      for (let j = -20; j <= 20; j++) {
        for (let i = -20; i <= 20; i++) {
          const md = Math.abs(i) + Math.abs(j);
          if (md <= coreR) {
            put(cx + i, cy + j, md > coreR - 2.6 ? 1 : 2);
          }
        }
      }
      // Crisp blazing cross rays cutting core
      stroke(cx - coreR - 3, cy, cx + coreR + 3, cy, 1.3, 2);
      stroke(cx, cy - coreR - 3, cx, cy + coreR + 3, 1.3, 2);
      // Inner solid dark diamond jewel glint
      for (let j = -4; j <= 4; j++) {
        for (let i = -4; i <= 4; i++) {
          if (Math.abs(i) + Math.abs(j) <= 3.5) {
            put(cx + i, cy + j, (i < 0 && j < 0) ? 2 : 1);
          }
        }
      }
    }, 1.8, 1);

    // Outer hex edge glint sparks rotating across corners
    const activeCorner = Math.floor((f / 36) * 6) % 6;
    const cornerV = hexVertices(cx, cy, rx * 0.94, ry * 0.94);
    const cv = cornerV[activeCorner];
    const sr = Math.round(4 + 3 * Math.sin((f % 6) / 6 * Math.PI));
    stampLayer(() => {
      stroke(cv[0] - sr, cv[1], cv[0] + sr, cv[1], 0.5, 2);
      stroke(cv[0], cv[1] - sr, cv[0], cv[1] + sr, 0.5, 2);
    }, 1.2, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_shield_block_mono;
},
function(){
const fx_portal_swirl_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    const idx = yi * D + xi;
    dst[idx] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function stampLayer(drawFn, edgeW = 1.6, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function drawStar(cx, cy, arm, inkRing) {
    const a = Math.round(arm);
    if (a < 2) return;
    stampLayer(() => {
      stroke(cx - a, cy, cx + a, cy, 0.5, 2);
      stroke(cx, cy - a, cx, cy + a, 0.5, 2);
      const k = Math.max(1, Math.floor(a * 0.25));
      for (let j = -k; j <= k; j++) {
        for (let i = -k; i <= k; i++) {
          if (Math.abs(i) + Math.abs(j) <= k + 1) put(cx + i, cy + j, 2);
        }
      }
    }, inkRing ? 1.4 : 0, 1);
  }

  // Precompute polar coordinates & static noise/bayer thresholds inside r <= 65 once
  const pIdx = [];
  const pR = [];
  const pTh = [];
  const pBay = [];
  const pStar = [];
  for (let y = 12; y <= 144; y++) {
    const dy = y - 78;
    const yb = (y & 3) << 2;
    for (let x = 12; x <= 144; x++) {
      const dx = x - 78;
      const r = Math.hypot(dx, dy);
      if (r > 65) continue;
      pIdx.push(y * D + x);
      pR.push(r);
      pTh.push(Math.atan2(dy, dx));
      pBay.push((BAYER[yb | (x & 3)] + 0.5) / 16);
      pStar.push(hash(x >> 1, y >> 1) > 0.955 ? 1 : 0);
    }
  }
  const pCount = pIdx.length;
  const pIdxArr = Int32Array.from(pIdx);
  const pRArr = Float32Array.from(pR);
  const pThArr = Float32Array.from(pTh);
  const pBayArr = Float32Array.from(pBay);
  const pStarArr = Uint8Array.from(pStar);

  function scene(f) {
    const cx = 78, cy = 78;
    // Rotate by exactly 2*PI/5 per cycle so 5-fold spiral loops seamlessly
    const rot = (f / 48) * (Math.PI * 2 / 5);
    const pulse = (f / 48) * Math.PI * 2;
    const arms = 5;
    const coreR = 11.5 + Math.sin(pulse * 2) * 1.5;
    const coreR56 = coreR * 0.56;
    const coreR78 = coreR * 0.78;

    for (let k = 0; k < pCount; k++) {
      const r = pRArr[k];
      const dt = pThArr[k] - rot;
      const a5 = arms * dt;
      // Wavy organic swirling outer contour hugging the 5 spiral arms
      const outerR = 57.5 + Math.sin(a5 - r * 0.055) * 4.8 + Math.cos(a5 * 2) * 1.4;
      if (r > outerR) continue;

      const idx = pIdxArr[k];
      const edgeD = outerR - r;
      // Bold crisp hand-inked outer border
      if (edgeD < 3.0) {
        buf[idx] = 1;
        continue;
      }

      // Deep glowing portal core eye in center
      if (r < coreR) {
        if (r < coreR56) {
          buf[idx] = 2;
        } else if (r < coreR78) {
          buf[idx] = pBayArr[k] < 0.35 ? 1 : 2;
        } else {
          buf[idx] = ((Math.floor(dt * 8) & 1) === 0) ? 1 : 2;
        }
        continue;
      }

      const swirl = a5 + r * 0.088 + 0.0005 * r * r;
      const sVal = Math.sin(swirl);
      const cVal = Math.cos(swirl * 2 + 0.4);

      if (sVal > 0.72 && r > 14 && r < outerR - 5) {
        buf[idx] = 2;
        continue;
      }
      if (sVal > 0.25 && sVal < 0.37 && r < outerR - 6) {
        buf[idx] = 1;
        continue;
      }

      let dens = 0.52 - sVal * 0.52;
      if (r > 36) dens += (r - 36) * 0.01913;
      if (sVal < -0.58 && cVal > 0.2) dens = 0.94;

      if (dens > 0.72 && pStarArr[k] && r < outerR - 6) {
        buf[idx] = 2;
        continue;
      }

      buf[idx] = pBayArr[k] < clamp(dens, 0.04, 0.96) ? 1 : 2;
    }

    // Crisp central cross-star flare piercing the dimensional eye
    const starArm = 11 + Math.round(3.5 * Math.sin(pulse * 2));
    drawStar(cx, cy, starArm, true);

    // 5 orbiting sparkle stars spiraling inward along the luminous white arms
    for (let i = 0; i < 5; i++) {
      const life = ((f / 48) + i * 0.2) % 1;
      const orbR = 52 - life * 34;
      const armAng = rot + (i * Math.PI * 2) / arms + 0.55 - orbR * 0.022;
      const sx = cx + Math.cos(armAng) * orbR;
      const sy = cy + Math.sin(armAng) * orbR;
      const size = Math.sin(life * Math.PI) * 5.8 + 1.8;
      if (size >= 2.8) drawStar(sx, sy, size, true);
    }

    // Floating micro stardust beads outside crests
    for (let i = 0; i < 4; i++) {
      const a = -rot * 1.5 + i * (Math.PI / 2) + 0.4;
      const br = 61 + Math.sin(pulse + i * 2) * 2.2;
      const bx = cx + Math.cos(a) * br;
      const by = cy + Math.sin(a) * br;
      stampLayer(() => {
        put(bx, by, 2);
        put(bx + 1, by, 2);
        put(bx, by + 1, 2);
      }, 1.0, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_portal_swirl_mono;
},
function(){
const bld_cafe_corner_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0, bakedBase = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.0, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function brickTone(x, y, baseDens) {
    const row = Math.floor(y / 6);
    const localY = y % 6;
    const offset = (row & 1) * 7;
    const localX = (x + offset) % 14;
    if (localY === 0 || localX === 0) return 1; // dark mortar line
    if (localY === 1 && localX > 1 && localX < 13) return 2; // crisp top bevel edge
    const bHash = hash(Math.floor((x + offset) / 14), row);
    const d = clamp(baseDens + (bHash - 0.5) * 0.25 + (localY === 5 ? 0.14 : 0), 0.14, 0.78);
    return bayer(x, y) < d ? 1 : 2;
  }

  function drawPlantPot(cx, by) {
    // Terracotta pot with lush leafy cafe terrace shrub
    stampLayer(() => {
      fillPoly([[cx - 9, by - 11], [cx + 9, by - 11], [cx + 6, by], [cx - 6, by]], (x, y) => {
        if (y === by - 10) return 2;
        return bayer(x, y) < clamp(0.32 + (x - cx + 9) * 0.032, 0.2, 0.78) ? 1 : 2;
      });
      rect(cx - 10, by - 14, 20, 4, (x, y) => y === by - 13 ? 2 : (bayer(x, y) < 0.55 ? 1 : 2));
      // Clustered leafy foliage ball
      oval(cx, by - 22, 11.5, 9.5, (x, y, u, v) => {
        const leafN = hash(x >> 1, y >> 1);
        const lit = clamp(0.18 + (v + 0.8) * 0.35 + (u + 0.5) * 0.24 + (leafN - 0.5) * 0.26, 0.04, 0.92);
        return bayer(x, y) < lit ? 1 : 2;
      });
      oval(cx - 5, by - 25, 4.5, 3.8, (x, y) => bayer(x, y) < 0.12 ? 1 : 2);
      oval(cx + 5, by - 20, 4.2, 3.5, (x, y) => bayer(x, y) < 0.58 ? 1 : 2);
    }, 1.8, 1);
  }

  function buildBase() {
    // Ground sidewalk stone plinth
    stampLayer(() => {
      rect(18, 130, 102, 9, (x, y) => {
        if (y === 131) return 2;
        if (x % 18 === 0 && y > 131) return 1;
        return bayer(x, y) < clamp(0.28 + (y - 130) * 0.05, 0.2, 0.75) ? 1 : 2;
      });
    }, 2.2, 1);

    // Brick chimney on upper-left roof slope
    stampLayer(() => {
      rect(31, 21, 14, 22, (x, y) => brickTone(x, y, 0.42));
      rect(29, 19, 18, 4, (x, y) => y === 20 ? 2 : 1);
    }, 2.2, 1);

    // Main brick café building body
    stampLayer(() => {
      rect(24, 62, 88, 69, (x, y) => {
        // Under-awning crisp cast shadow band
        if (y >= 80 && y <= 88) {
          return bayer(x, y) < 0.72 ? 1 : 2;
        }
        return brickTone(x, y, 0.36 + (x > 84 ? 0.16 : 0));
      });
    }, 2.6, 1);

    // Shingled pitched roof with cozy dark wood tiles
    stampLayer(() => {
      fillPoly([[29, 32], [107, 32], [116, 62], [20, 62]], (x, y) => {
        const row = Math.floor((y - 32) / 6);
        const ly = (y - 32) % 6;
        const shift = (row & 1) * 5;
        const lx = (x + shift) % 10;
        if (ly === 0) return 2; // bright overlapping tile rim
        if (ly === 5 || lx === 0) return 1; // crisp dark tile shadow
        const rightShade = (x - 20) / 96 * 0.22;
        return bayer(x, y) < clamp(0.56 + rightShade, 0.42, 0.90) ? 1 : 2;
      });
      // Thick roof ridge beam
      rect(27, 29, 82, 5, (x, y) => (y === 30 || y === 31) ? 2 : 1);
    }, 2.6, 1);

    // Cute gabled attic dormer pane centered on roof
    stampLayer(() => {
      rect(57, 41, 22, 18, (x, y) => brickTone(x, y, 0.24));
      fillPoly([[54, 42], [68, 34], [82, 42]], (x, y) => y < 37 ? 2 : 1);
      rect(61, 44, 14, 12, (x, y) => {
        if (x === 68 || y === 50) return 1;
        return bayer(x, y) < 0.08 ? 1 : 2;
      });
    }, 1.8, 1);

    // Arched wooden cafe doorway on left
    stampLayer(() => {
      rect(33, 94, 22, 37, (x, y) => {
        if (x < 36 || x > 51 || y < 97) return bayer(x, y) < 0.65 ? 1 : 2;
        if ((y - 96) % 7 === 0) return 1;
        return bayer(x, y) < 0.42 ? 1 : 2;
      });
      // Upper door glass pane glowing warmly white
      rect(37, 99, 14, 14, (x, y) => {
        if (x === 44 || y === 106) return 1;
        if (Math.abs((x - 37) + (y - 99) - 10) < 1.8) return 2;
        return bayer(x, y) < 0.08 ? 1 : 2;
      });
      // Door handle dot
      oval(50, 117, 1.6, 1.6, 2);
    }, 2.0, 1);

    // Wide cozy café front display glass with tiny glowing cups & lamp inside
    stampLayer(() => {
      rect(62, 92, 41, 27, (x, y) => {
        // Warm glowing interior behind glass
        const warm = 0.05 + (y > 108 ? 0.12 : 0);
        // Glossy diagonal glass sheen
        if (Math.abs((x - 62) - (119 - y) * 0.7 - 12) < 2.2) return 2;
        return bayer(x, y) < warm ? 1 : 2;
      });
      // Tiny coffee cup silhouette & warm table counter inside glass
      rect(64, 113, 37, 5, (x, y) => bayer(x, y) < 0.65 ? 1 : 2);
      rect(71, 108, 6, 5, 1);
      rect(88, 107, 6, 6, 1);
      // Warm hanging pendant shade silhouette
      stroke(82, 92, 82, 98, 0.7, 1);
      fillPoly([[77, 101], [87, 101], [82, 96]], 1);
      // Crisp wooden glass mullions
      rect(81, 92, 3, 27, 1);
      rect(62, 104, 41, 2, 1);
      // Sill ledge beneath pane
      rect(59, 119, 47, 4, (x, y) => y === 120 ? 2 : 1);
    }, 2.1, 1);

    // Striped scalloped canvas awning above storefront
    stampLayer(() => {
      fillPoly([[24, 61], [112, 61], [117, 77], [19, 77]], (x, y) => {
        const stripe = Math.floor((x - 19) / 10) % 2;
        if (y === 62 || y === 63) return stripe ? 2 : (bayer(x, y) < 0.4 ? 1 : 2);
        return stripe ? (bayer(x, y) < 0.08 ? 1 : 2) : (bayer(x, y) < 0.76 ? 1 : 2);
      });
      // Rounded scalloped valance tabs along bottom edge
      for (let i = 0; i < 10; i++) {
        const sx = 24 + i * 9.8;
        const dark = (i % 2 === 0);
        oval(sx, 77, 4.9, 4.6, (x, y) => {
          if (y < 76) return 0;
          return dark ? (bayer(x, y) < 0.78 ? 1 : 2) : (y > 80 ? 1 : 2);
        });
      }
      stroke(20, 77, 116, 77, 0.7, 1);
    }, 2.2, 1);

    // Wrought-iron hanging sign bracket sticking out to the right
    stampLayer(() => {
      stroke(112, 72, 138, 72, 2.0, 1);
      stroke(112, 82, 125, 72, 1.3, 1);
      oval(138, 72, 2.2, 2.2, 1);
    }, 1.0, 1);

    // Two cozy potted plants flanking front stoop
    drawPlantPot(29, 132);
    drawPlantPot(106, 132);
  }

  function drawSwingingMugSign(swing) {
    // Hanging coffee-mug signboard dangling from bracket at pivot (127, 73)
    const px = 127, py = 74;
    const dx = Math.sin(swing) * 3.5;
    const sx = px + dx, sy = py + 18;
    // Hanging chains
    stroke(px - 6, py, sx - 6, py + 7, 0.8, 1);
    stroke(px + 6, py, sx + 6, py + 7, 0.8, 1);

    stampLayer(() => {
      rect(sx - 11, py + 7, 22, 24, (x, y) => {
        if (x === sx - 10 || x === sx + 10 || y === py + 8 || y === py + 30) return 1;
        return 2;
      });
      // Cute dark coffee mug emblem centered on white sign plaque
      rect(sx - 5, py + 16, 10, 9, 1);
      rect(sx - 3, py + 17, 2, 6, 2);
      // Mug handle
      stroke(sx + 5, py + 18, sx + 8, py + 18, 0.9, 1);
      stroke(sx + 8, py + 18, sx + 8, py + 23, 0.9, 1);
      stroke(sx + 8, py + 23, sx + 5, py + 23, 0.9, 1);
      // Tiny steam curl inside sign
      stroke(sx - 2, py + 13, sx - 1, py + 11, 0.5, 1);
      stroke(sx + 2, py + 13, sx + 3, py + 11, 0.5, 1);
      // Saucer line
      stroke(sx - 7, py + 26, sx + 7, py + 26, 0.9, 1);
    }, 2.0, 1);
  }

  function drawSteamPuff(f) {
    // Rising curling espresso-aroma steam puffs from chimney top (38, 19)
    for (let i = 0; i < 3; i++) {
      const life = ((f / 48) + i / 3) % 1;
      const sx = 38 + Math.sin(life * Math.PI * 2 + i) * 5.5 + life * 16;
      const sy = 17 - life * 11.5;
      const rad = 2.6 + Math.sin(life * Math.PI) * 3.8;
      if (sy >= 8 && rad >= 2.2) {
        stampLayer(() => {
          oval(sx, sy, rad + 1.1, rad * 0.88, (x, y, u, v) => {
            return bayer(x, y) < (v > 0.35 ? 0.25 : 0.04) ? 1 : 2;
          });
        }, 1.5, 1);
      }
    }
  }

  function drawWindowSparkle(f) {
    // Soft cozy lamp gleam flickering gently inside main café glass
    const pulse = 0.5 + 0.5 * Math.sin((f / 48) * Math.PI * 4);
    if (pulse > 0.45) {
      const r = pulse > 0.8 ? 3 : 2;
      stroke(82 - r, 102, 82 + r, 102, 0.5, 2);
      stroke(82, 102 - r, 82, 102 + r, 0.5, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!bakedBase) {
      buf.fill(0);
      buildBase();
      const idxs = [], vals = [];
      for (let i = 0; i < TOTAL; i++) {
        if (buf[i]) {
          idxs.push(i);
          vals.push(buf[i]);
        }
      }
      bakedBase = { i: Int32Array.from(idxs), v: Uint8Array.from(vals) };
    }
    buf.fill(0);
    for (let k = 0; k < bakedBase.i.length; k++) buf[bakedBase.i[k]] = bakedBase.v[k];

    const p = (f / 48) * Math.PI * 2;
    drawSwingingMugSign(Math.sin(p) * 0.38);
    drawSteamPuff(f);
    drawWindowSparkle(f);

    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_cafe_corner_mono;
},
function(){
const bld_book_store_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0, bakedBase = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.0, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function drawStar(cx, cy, arm) {
    const a = Math.round(arm);
    if (a < 2) return;
    stampLayer(() => {
      stroke(cx - a, cy, cx + a, cy, 0.5, 2);
      stroke(cx, cy - a, cx, cy + a, 0.5, 2);
    }, 1.2, 1);
  }

  function drawBookRow(x0, yBase, count, maxW) {
    // Crisp row of diverse standing & slightly leaning book spines inside display glass
    let x = x0;
    for (let i = 0; i < count && x < maxW; i++) {
      const w = 3 + ((i * 5 + yBase) % 3);
      const h = 7 + ((i * 3 + yBase) % 4);
      const pat = (i + yBase) % 4;
      rect(x, yBase - h, w, h, (px, py) => {
        if (px === x || py === yBase - h) return 1;
        if (pat === 0) return (py === yBase - h + 2) ? 2 : 1;
        if (pat === 1) return bayer(px, py) < 0.45 ? 1 : 2;
        if (pat === 2) return (py % 2 === 0) ? 1 : 2;
        return 2;
      });
      stroke(x + w, yBase - h, x + w, yBase - 1, 0.5, 1);
      x += w + 1;
    }
  }

  function buildBase() {
    // Stone sidewalk curb plinth
    stampLayer(() => {
      rect(34, 131, 102, 9, (x, y) => {
        if (y === 132) return 2;
        if (x % 16 === 0 && y > 132) return 1;
        return bayer(x, y) < 0.34 ? 1 : 2;
      });
    }, 2.2, 1);

    // Main plaster-and-timber shop body
    stampLayer(() => {
      rect(40, 62, 90, 70, (x, y) => {
        // Under-awning crisp shadow band
        if (y >= 78 && y <= 87) return bayer(x, y) < 0.72 ? 1 : 2;
        // Subtle warm plaster stipple grain
        return bayer(x, y) < clamp(0.14 + (x > 106 ? 0.16 : 0) + (hash(x >> 1, y >> 1) - 0.5) * 0.12, 0.04, 0.46) ? 1 : 2;
      });
      // Timber corner pilasters
      rect(40, 62, 5, 70, (x, y) => bayer(x, y) < 0.68 ? 1 : 2);
      rect(125, 62, 5, 70, (x, y) => bayer(x, y) < 0.78 ? 1 : 2);
    }, 2.6, 1);

    // Steep gabled dark slate-blue tiled roof (rendered rich engraved ink shingle pattern)
    stampLayer(() => {
      fillPoly([[52, 22], [118, 22], [134, 62], [36, 62]], (x, y) => {
        const row = Math.floor((y - 22) / 5);
        const ly = (y - 22) % 5;
        const shift = (row & 1) * 5;
        const lx = (x + shift) % 10;
        if (ly === 0) return 2;
        if (lx === 0 || ly === 4) return 1;
        const rightDark = (x - 36) / 98 * 0.20;
        return bayer(x, y) < clamp(0.62 + rightDark, 0.48, 0.94) ? 1 : 2;
      });
      rect(50, 19, 70, 5, (x, y) => y === 20 ? 2 : 1);
    }, 2.6, 1);

    // Cozy attic dormer pane glowing warmly between books
    stampLayer(() => {
      rect(71, 29, 28, 27, (x, y) => {
        if (x < 74 || x > 95 || y < 32) return bayer(x, y) < 0.60 ? 1 : 2;
        return 2;
      });
      fillPoly([[67, 31], [85, 21], [103, 31]], (x, y) => y < 26 ? 2 : 1);
      // Warm arched glass panes with mullions
      rect(75, 34, 20, 19, (x, y) => {
        if (x === 85 || y === 44) return 1;
        return bayer(x, y) < 0.06 ? 1 : 2;
      });
      // Tiny dark attic books silhouette along lower sill
      rect(76, 48, 3, 5, 1);
      rect(80, 47, 4, 6, 1);
      rect(88, 48, 3, 5, 1);
      rect(91, 46, 3, 7, 1);
    }, 2.0, 1);

    // Wide showcase display glass packed with varied-pattern 1-bit books!
    stampLayer(() => {
      rect(47, 89, 52, 34, 2);
      // Three cozy book shelves inside glass
      drawBookRow(50, 100, 12, 95);
      rect(48, 100, 50, 2, 1);
      drawBookRow(50, 111, 12, 95);
      rect(48, 111, 50, 2, 1);
      drawBookRow(50, 121, 12, 95);
      // Subtle glossy pane frame & sill
      rect(72, 89, 2, 34, 1);
      rect(44, 123, 58, 4, (x, y) => y === 124 ? 2 : 1);
      // Low brick wainscot beneath display glass
      rect(47, 127, 52, 5, (x, y) => (x % 9 === 0) ? 1 : (bayer(x, y) < 0.45 ? 1 : 2));
    }, 2.2, 1);

    // Wooden entrance door with oval glass pane on right
    stampLayer(() => {
      rect(104, 92, 19, 39, (x, y) => {
        if (x < 107 || x > 119 || y < 95) return bayer(x, y) < 0.72 ? 1 : 2;
        if ((y - 94) % 7 === 0) return 1;
        return bayer(x, y) < 0.44 ? 1 : 2;
      });
      oval(113.5, 104, 4.8, 6.2, (x, y) => bayer(x, y) < 0.08 ? 1 : 2);
      oval(108.5, 117, 1.5, 1.5, 2);
    }, 2.0, 1);

    // Dark navy scalloped striped awning overhead (high-contrast woodcut pattern)
    stampLayer(() => {
      fillPoly([[38, 60], [132, 60], [137, 74], [33, 74]], (x, y) => {
        const stripe = Math.floor((x - 33) / 10) % 2;
        if (y === 61 || y === 62) return 2;
        return stripe ? (bayer(x, y) < 0.14 ? 1 : 2) : (bayer(x, y) < 0.86 ? 1 : 2);
      });
      for (let i = 0; i < 10; i++) {
        const sx = 38 + i * 10;
        const dark = (i % 2 === 0);
        oval(sx, 74, 5.1, 4.5, (x, y) => {
          if (y < 73) return 0;
          return dark ? (bayer(x, y) < 0.84 ? 1 : 2) : (y > 77 ? 1 : 2);
        });
      }
    }, 2.2, 1);

    // Left iron hanging signboard bracket
    stampLayer(() => {
      stroke(40, 70, 15, 70, 2.0, 1);
      stroke(40, 81, 28, 70, 1.3, 1);
      oval(15, 70, 2.2, 2.2, 1);
    }, 1.0, 1);

    // Cute potted leafy fern sitting at right edge of doorway
    stampLayer(() => {
      fillPoly([[122, 122], [133, 122], [131, 131], [124, 131]], (x, y) => bayer(x, y) < 0.45 ? 1 : 2);
      oval(127.5, 117, 7.5, 6.2, (x, y, u, v) => bayer(x, y) < clamp(0.2 + v * 0.35 + u * 0.25, 0.05, 0.88) ? 1 : 2);
    }, 1.7, 1);
  }

  function drawOpenBookSign(sway) {
    // Hanging open-book signboard swinging from left bracket pivot (26, 72)
    const px = 26, py = 72;
    const dx = Math.sin(sway) * 3.0;
    const sx = px + dx;
    stroke(px - 6, py, sx - 6, py + 8, 0.8, 1);
    stroke(px + 6, py, sx + 6, py + 8, 0.8, 1);

    stampLayer(() => {
      // Open book left & right curved pages
      fillPoly([[sx - 12, py + 9], [sx, py + 12], [sx, py + 28], [sx - 12, py + 25]], (x, y) => {
        if (y === py + 14 || y === py + 18 || y === py + 22) return (x > sx - 10 && x < sx - 2) ? 1 : 2;
        return 2;
      });
      fillPoly([[sx, py + 12], [sx + 12, py + 9], [sx + 12, py + 25], [sx, py + 28]], (x, y) => {
        if (y === py + 14 || y === py + 18 || y === py + 22) return (x > sx + 2 && x < sx + 10) ? 1 : 2;
        return 2;
      });
      stroke(sx, py + 11, sx, py + 29, 0.9, 1);
    }, 2.1, 1);
  }

  function drawLightShimmer(f) {
    const p = (f / 48) * Math.PI * 2;
    // Diagonal sheen passing smoothly over display pane glass
    const sh = 46 + ((f % 48) / 48) * 60;
    for (let y = 90; y <= 121; y++) {
      const gx = Math.round(sh + (121 - y) * 0.45);
      if (gx >= 48 && gx <= 97) {
        buf[y * D + gx] = 2;
        if (gx + 1 <= 97) buf[y * D + gx + 1] = 2;
      }
    }
    // Warm flickering twinkle inside attic dormer & beside open book sign
    const s1 = Math.max(0, Math.sin(p * 2));
    const s2 = Math.max(0, Math.sin(p * 2 + 2.4));
    if (s1 > 0.2) drawStar(26, 58, 2.5 + 4.5 * s1);
    if (s2 > 0.25) drawStar(85, 39, 2 + 3.2 * s2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!bakedBase) {
      buf.fill(0);
      buildBase();
      const idxs = [], vals = [];
      for (let i = 0; i < TOTAL; i++) {
        if (buf[i]) {
          idxs.push(i);
          vals.push(buf[i]);
        }
      }
      bakedBase = { i: Int32Array.from(idxs), v: Uint8Array.from(vals) };
    }
    buf.fill(0);
    for (let k = 0; k < bakedBase.i.length; k++) buf[bakedBase.i[k]] = bakedBase.v[k];

    const p = (f / 48) * Math.PI * 2;
    drawOpenBookSign(Math.sin(p) * 0.35);
    drawLightShimmer(f);

    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_book_store_mono;
},
function(){
const bld_candy_shop_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0, bakedBase = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.1, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function drawStar(cx, cy, arm) {
    const a = Math.round(arm);
    if (a < 2) return;
    stampLayer(() => {
      stroke(cx - a, cy, cx + a, cy, 0.5, 2);
      stroke(cx, cy - a, cx, cy + a, 0.5, 2);
      const k = Math.max(1, Math.floor(a * 0.25));
      for (let j = -k; j <= k; j++) {
        for (let i = -k; i <= k; i++) {
          if (Math.abs(i) + Math.abs(j) <= k + 1) put(cx + i, cy + j, 2);
        }
      }
    }, 1.2, 1);
  }

  function buildBase() {
    // Cobblestone pastel garden plinth
    stampLayer(() => {
      rect(22, 130, 112, 9, (x, y) => {
        if (y === 131) return 2;
        if (x % 16 === 0 && y > 131) return 1;
        return bayer(x, y) < 0.28 ? 1 : 2;
      });
    }, 2.2, 1);

    // Cute rounded pastel shop walls
    stampLayer(() => {
      rect(28, 72, 100, 59, (x, y) => {
        if (y >= 72 && y <= 84) return bayer(x, y) < 0.45 ? 1 : 2; // under-scallop shadow
        // Delicate light paper wall with airy pastel corner shade
        return bayer(x, y) < clamp(0.06 + (x > 106 ? 0.16 : 0), 0, 0.35) ? 1 : 2;
      });
      // Candy-striped corner pilasters flanking the shop
      for (const px of [26, 124]) {
        rect(px, 74, 6, 57, (x, y) => {
          const band = Math.floor((x + y) / 6) & 1;
          return band ? (bayer(x, y) < 0.45 ? 1 : 2) : 2;
        });
      }
      // Subtle horizontal wainscoting line
      rect(32, 116, 92, 14, (x, y) => {
        if (y === 116) return 1;
        return (x % 8 === 0) ? 1 : (bayer(x, y) < 0.18 ? 1 : 2);
      });
    }, 2.5, 1);

    // Round-topped storybook doorway with cute heart pane on left
    stampLayer(() => {
      oval(52, 102, 13, 12, (x, y) => bayer(x, y) < 0.36 ? 1 : 2);
      rect(39, 102, 26, 29, (x, y) => {
        if (x < 42 || x > 61) return bayer(x, y) < 0.65 ? 1 : 2;
        return bayer(x, y) < 0.32 ? 1 : 2;
      });
      // Heart-shaped door pane glowing white
      oval(49, 101, 4.2, 4.0, 2);
      oval(55, 101, 4.2, 4.0, 2);
      for (let j = 0; j <= 8; j++) {
        for (let i = -(8 - j); i <= (8 - j); i++) put(52 + i, 102 + j, 2);
      }
      // Door handle dot
      oval(59, 116, 1.8, 1.8, 2);
    }, 2.0, 1);

    // Display glass packed with candy jars & tiered cake stand
    stampLayer(() => {
      rect(73, 91, 44, 28, (x, y) => {
        if (Math.abs((x - 73) - (119 - y) * 0.7 - 10) < 2.2) return 2;
        return bayer(x, y) < 0.08 ? 1 : 2;
      });
      // Cute shelf & jars
      rect(75, 112, 40, 5, (x, y) => bayer(x, y) < 0.38 ? 1 : 2);
      // Left candy jar
      oval(84, 107, 4.8, 5.2, (x, y) => bayer(x, y) < 0.56 ? 1 : 2);
      rect(81, 100, 6, 3, 1);
      // Center cupcake on stand
      oval(96, 106, 5.5, 4.0, 2);
      rect(91, 107, 10, 5, (x, y) => (x & 1) ? 1 : 2);
      // Right jar
      oval(108, 107, 4.4, 5.0, (x, y) => ((y % 3 === 0) ? 1 : 2));
      rect(105, 100, 6, 3, 1);
      // Sill ledge
      rect(70, 119, 50, 4, (x, y) => y === 120 ? 2 : 1);
    }, 2.1, 1);

    // Plump domed circus-tent pink-and-white striped roof (soft halftone vs bright paper!)
    stampLayer(() => {
      for (let y = 34; y <= 72; y++) {
        const t = (y - 34) / 38;
        const halfW = 16 + Math.sin(t * Math.PI * 0.52) * 44;
        for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
          const u = (x - 78) / halfW;
          // 7 curved radiating stripes converging toward roof peak
          const sIdx = Math.floor((u + 1) * 3.5);
          const isDarkStripe = (sIdx % 2 === 0);
          const rightShade = clamp((u + 0.2) * 0.14, 0, 0.20);
          if (y <= 37) {
            put(x, y, 2);
          } else {
            put(x, y, isDarkStripe ? (bayer(x, y) < 0.44 + rightShade ? 1 : 2) : (bayer(x, y) < rightShade * 0.4 ? 1 : 2));
          }
        }
      }
      // Scalloped lacy valance fringe dangling across roof eave
      for (let i = 0; i < 11; i++) {
        const sx = 24 + i * 10.8;
        const isDark = (i % 2 === 0);
        oval(sx, 73, 5.5, 5.2, (x, y) => {
          if (y < 71) return 0;
          if (y > 76 && (x % 2 === 0)) return 1;
          return isDark ? (bayer(x, y) < 0.48 ? 1 : 2) : 2;
        });
      }
    }, 2.4, 1);

    // Two tiny decorative mint-drop orbs flanking roof crest
    for (const mx of [52, 104]) {
      stampLayer(() => {
        oval(mx, 36, 7.5, 6.2, (x, y, u, v) => {
          if (Math.hypot(u + 0.35, v + 0.35) < 0.35) return 2;
          return bayer(x, y) < clamp(0.18 + (u + v) * 0.25, 0.05, 0.65) ? 1 : 2;
        });
      }, 1.9, 1);
    }

    // Sweet leafy round bushes flanking shop base
    for (const bx of [24, 132]) {
      stampLayer(() => {
        oval(bx, 125, 9, 7.8, (x, y, u, v) => bayer(x, y) < clamp(0.2 + v * 0.32 + u * 0.22, 0.04, 0.78) ? 1 : 2);
      }, 1.8, 1);
    }
  }

  function drawSwirlingLollipop(cx, cy, spinAngle, tilt) {
    // Giant candy lollipop sign crowned on top of roof with spinning spiral & gloss sheen
    const sx = cx + Math.sin(tilt) * 2.5;
    stroke(cx, cy + 16, sx, cy + 2, 2.2, 2);
    stroke(cx - 2, cy + 16, sx - 2, cy + 2, 0.8, 1);
    stroke(cx + 2, cy + 16, sx + 2, cy + 2, 0.8, 1);

    stampLayer(() => {
      const r = 15.5;
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(sx - r); x <= Math.ceil(sx + r); x++) {
          const dx = x - sx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const ang = Math.atan2(dy, dx);
          // Smooth spinning candy-swirl spiral!
          const sw = Math.sin(ang * 2 - spinAngle + d * 0.38);
          if (Math.hypot(dx + 5.5, dy + 5.5) < 3.8) {
            put(x, y, 2);
            continue;
          }
          put(x, y, sw > 0 ? (bayer(x, y) < 0.56 ? 1 : 2) : 2);
        }
      }
    }, 2.4, 1);
  }

  function scene(f) {
    const p = (f / 48) * Math.PI * 2;
    drawSwirlingLollipop(78, 29, p, Math.sin(p) * 0.4);

    // Cheerful popping sparkles around candy roof & windows
    const s1 = Math.max(0, Math.sin(p));
    const s2 = Math.max(0, Math.sin(p + 2.1));
    const s3 = Math.max(0, Math.sin(p + 4.2));
    if (s1 > 0.15) drawStar(26, 36, 3 + 5.5 * s1);
    if (s2 > 0.15) drawStar(130, 32, 3 + 6 * s2);
    if (s3 > 0.15) drawStar(124, 92, 2.5 + 4.5 * s3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!bakedBase) {
      buf.fill(0);
      buildBase();
      const idxs = [], vals = [];
      for (let i = 0; i < TOTAL; i++) {
        if (buf[i]) {
          idxs.push(i);
          vals.push(buf[i]);
        }
      }
      bakedBase = { i: Int32Array.from(idxs), v: Uint8Array.from(vals) };
    }
    buf.fill(0);
    for (let k = 0; k < bakedBase.i.length; k++) buf[bakedBase.i[k]] = bakedBase.v[k];
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_candy_shop_mono;
},
function(){
const bld_train_station_mini_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0, bakedBase = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.1, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function woodPlank(x, y, base) {
    const py = y % 6;
    if (py === 0) return 1;
    if (py === 1) return 2;
    return bayer(x, y) < base + (py === 5 ? 0.14 : 0) ? 1 : 2;
  }

  function buildBase() {
    // Stone concrete station platform plinth
    stampLayer(() => {
      rect(18, 129, 120, 10, (x, y) => {
        if (y === 130) return 2;
        if (x % 20 === 0 && y > 130) return 1;
        return bayer(x, y) < 0.34 ? 1 : 2;
      });
    }, 2.3, 1);

    // Horizontal clapboard timber station body
    stampLayer(() => {
      rect(26, 77, 104, 53, (x, y) => {
        if (y >= 77 && y <= 84) return bayer(x, y) < 0.68 ? 1 : 2;
        return woodPlank(x, y, 0.28 + (x > 106 ? 0.14 : 0));
      });
      // Corner wooden posts
      rect(26, 77, 5, 53, (x, y) => bayer(x, y) < 0.65 ? 1 : 2);
      rect(125, 77, 5, 53, (x, y) => bayer(x, y) < 0.72 ? 1 : 2);
    }, 2.5, 1);

    // Recessed ticket gate entrance opening on left
    stampLayer(() => {
      rect(40, 89, 34, 41, (x, y) => {
        if (y < 93) return bayer(x, y) < 0.76 ? 1 : 2;
        return bayer(x, y) < clamp(0.68 + (90 - y) * -0.004, 0.54, 0.88) ? 1 : 2;
      });
      // Glowing warm interior doorway pane frame
      rect(44, 94, 26, 20, (x, y) => {
        if (x === 57) return 1;
        return bayer(x, y) < 0.10 ? 1 : 2;
      });
      // Low ticket-gate counter flap
      rect(40, 114, 12, 16, (x, y) => woodPlank(x, y, 0.36));
      rect(62, 114, 12, 16, (x, y) => woodPlank(x, y, 0.36));
      // Entry beam framing
      rect(36, 86, 42, 4, (x, y) => y === 87 ? 2 : 1);
    }, 1.9, 1);

    // Classic rural station pane on right wall above wooden bench
    stampLayer(() => {
      rect(85, 92, 30, 18, (x, y) => {
        if (x === 100 || y === 101) return 1;
        return bayer(x, y) < 0.08 ? 1 : 2;
      });
      rect(82, 110, 36, 3, (x, y) => y === 111 ? 2 : 1);
    }, 1.8, 1);

    // Nostalgic wooden waiting bench on right platform
    stampLayer(() => {
      rect(83, 117, 38, 4, (x, y) => y === 118 ? 2 : (bayer(x, y) < 0.42 ? 1 : 2));
      rect(85, 121, 34, 3, (x, y) => bayer(x, y) < 0.55 ? 1 : 2);
      rect(86, 124, 4, 6, 1);
      rect(114, 124, 4, 6, 1);
    }, 1.6, 1);

    // Steep red-tile pitched station roof (vibrant woodcut hatched ribbed tiles)
    stampLayer(() => {
      fillPoly([[36, 37], [120, 37], [136, 77], [20, 77]], (x, y) => {
        const row = Math.floor((y - 37) / 6);
        const ly = (y - 37) % 6;
        const shift = (row & 1) * 5;
        const lx = (x + shift) % 10;
        if (ly === 0) return 2;
        if (lx === 0 || ly === 5) return 1;
        return bayer(x, y) < clamp(0.46 + (x - 20) / 116 * 0.22, 0.34, 0.80) ? 1 : 2;
      });
      // Thick roof ridge crest
      rect(34, 33, 88, 6, (x, y) => (y === 34 || y === 35) ? 2 : 1);
    }, 2.6, 1);

    // Prominent central station front gable triangle housing clock
    stampLayer(() => {
      fillPoly([[53, 79], [78, 48], [103, 79]], (x, y) => woodPlank(x, y, 0.22));
      stroke(50, 79, 78, 45, 2.2, 1);
      stroke(78, 45, 106, 79, 2.2, 1);
      stroke(53, 78, 78, 48, 0.9, 2);
    }, 1.8, 1);

    // Classic station clock bezel
    stampLayer(() => {
      oval(78, 66, 11.5, 11.5, 2);
      // 4 cardinal clock tick marks
      stroke(78, 56, 78, 59, 0.6, 1);
      stroke(78, 73, 78, 76, 0.6, 1);
      stroke(68, 66, 71, 66, 0.6, 1);
      stroke(85, 66, 88, 66, 0.6, 1);
    }, 2.2, 1);

    // Little greenery shrub hugging left platform corner
    stampLayer(() => {
      oval(28, 122, 9.5, 8.2, (x, y, u, v) => bayer(x, y) < clamp(0.2 + v * 0.35 + u * 0.22, 0.05, 0.82) ? 1 : 2);
    }, 1.9, 1);
  }

  function drawClockHands(f) {
    // Minute hand rotates full crisp circle across 48 frames; hour hand glides smoothly
    const minAng = -Math.PI / 2 + (f / 48) * Math.PI * 2;
    const hrAng = -Math.PI / 2 + ((f / 48) * Math.PI * 2) / 12 + 0.5;
    stroke(78, 66, 78 + Math.cos(minAng) * 7.8, 66 + Math.sin(minAng) * 7.8, 0.7, 1);
    stroke(78, 66, 78 + Math.cos(hrAng) * 4.8, 66 + Math.sin(hrAng) * 4.8, 1.0, 1);
    oval(78, 66, 1.5, 1.5, 1);
  }

  function drawWeathervaneFlag(f) {
    // Tall iron weathervane pole perched at gable peak (78, 33) with waving pennant flag
    const p = (f / 48) * Math.PI * 2;
    stroke(78, 33, 78, 15, 1.5, 1);
    oval(78, 15, 2.2, 2.2, 2);
    stampLayer(() => {
      for (let x = 79; x <= 104; x++) {
        const t = (x - 79) / 25;
        const wave = Math.sin(t * 4.2 - p * 2) * 3.0 * t;
        const halfH = 5.5 * (1 - t * 0.72);
        const midY = 20 + wave;
        for (let y = Math.round(midY - halfH); y <= Math.round(midY + halfH); y++) {
          const edge = (y === Math.round(midY - halfH) + 1) ? 2 : 0;
          put(x, y, edge || (bayer(x, y) < (t > 0.5 ? 0.58 : 0.42) ? 1 : 2));
        }
      }
    }, 1.5, 1);
  }

  function drawLanternGlow(f) {
    // Small hanging warm lantern at ticket entrance swinging slightly with bright gleam
    const p = (f / 48) * Math.PI * 2;
    const lx = 57 + Math.sin(p) * 1.4;
    const ly = 96;
    stroke(57, 89, lx, ly - 3, 0.6, 1);
    stampLayer(() => {
      oval(lx, ly, 3.2, 3.8, 2);
    }, 1.2, 1);
    if (Math.sin(p * 2) > 0.2) {
      stroke(lx - 5, ly, lx + 5, ly, 0.5, 2);
      stroke(lx, ly - 5, lx, ly + 5, 0.5, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!bakedBase) {
      buf.fill(0);
      buildBase();
      const idxs = [], vals = [];
      for (let i = 0; i < TOTAL; i++) {
        if (buf[i]) {
          idxs.push(i);
          vals.push(buf[i]);
        }
      }
      bakedBase = { i: Int32Array.from(idxs), v: Uint8Array.from(vals) };
    }
    buf.fill(0);
    for (let k = 0; k < bakedBase.i.length; k++) buf[bakedBase.i[k]] = bakedBase.v[k];

    drawClockHands(f);
    drawWeathervaneFlag(f);
    drawLanternGlow(f);

    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_train_station_mini_mono;
}
]);
