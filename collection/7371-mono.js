window.pixelBatch("7371-mono",[
function(){
const sand_whirl_shield_fx_mono = (() => {
  // 砂粒が帯になって守る砂塵の環　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fillBuf = new Uint8Array(size * size);
  const idBuf = new Uint8Array(size * size);
  const outBuf = new Uint8Array(size * size);
  const zBuf = new Float32Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash(n) {
    let h = Math.imul(n, 2654435761);
    h = (h ^ (h >>> 15)) * 2246822519;
    return ((h ^ (h >>> 13)) >>> 0) / 4294967295;
  }

  const grains = [];
  for (let i = 0; i < 30; i++) {
    grains.push({
      ang0: hash(i * 17 + 1) * Math.PI * 2,
      band: i % 2,
      offset: hash(i * 23 + 7),
      speed: (i % 2 === 0 ? 1 : -1) * (0.45 + hash(i * 11 + 3) * 0.4),
      radBoost: 6 + hash(i * 31 + 5) * 15,
      big: i % 3 === 0
    });
  }

  function stampSandInterior(cx, cy, z, r, u, bandId, phase) {
    const ir = Math.ceil(r);
    const x0 = Math.max(4, Math.floor(cx - ir));
    const x1 = Math.min(size - 5, Math.ceil(cx + ir));
    const y0 = Math.max(4, Math.floor(cy - ir));
    const y1 = Math.min(size - 5, Math.ceil(cy + ir));
    const r2 = r * r;

    const flow = ((u * 14 - phase * 7) % 1 + 1) % 1;
    const depthShade = (z + 1) * 0.5;
    const bid = bandId + 1;

    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const idx = row + x;
        if (z < zBuf[idx] - 0.002) continue;
        zBuf[idx] = z;
        idBuf[idx] = bid;

        const b = bayer[y & 3][x & 3];
        // Luminous golden-ochre front sweep vs balanced mid-tone back sweep
        let dens = bandId === 0
          ? (1.8 + (1 - depthShade) * 4.6)
          : (3.2 + (1 - depthShade) * 4.8);
        // Flowing sunlit sand ribbon highlights
        if (flow < 0.36 && depthShade > 0.35) {
          dens -= 3.2;
        } else if (flow > 0.68 && flow < 0.80) {
          dens += 2.8;
        }
        if (((x * 3 + y * 5) % 9 === 0) && depthShade < 0.5) dens += 2.4;
        fillBuf[idx] = b < dens ? 2 : 1;
      }
    }
  }

  function plotGrain(buf, x, y, big) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= size - 5 || yi < 5 || yi >= size - 5) return;
    if (buf[yi * size + xi] !== 0) return;
    if (big) {
      buf[yi * size + xi] = 1;
      buf[yi * size + xi - 1] = 2;
      buf[yi * size + xi + 1] = 2;
      buf[(yi - 1) * size + xi] = 2;
      buf[(yi + 1) * size + xi] = 2;
    } else {
      buf[yi * size + xi] = 2;
      if (buf[(yi - 1) * size + xi] === 0) buf[(yi - 1) * size + xi] = 1;
    }
  }

  const cx0 = 78;
  const cy0 = 78;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const spin = phase * Math.PI * 2;
    fillBuf.fill(0);
    idBuf.fill(0);
    zBuf.fill(-999);

    const bands = [
      { rx: 52, ry: 27, tilt: 0.62, speed: 1, freq: 2, phaseOff: 0.0, id: 0 },
      { rx: 51, ry: 26, tilt: -0.62, speed: -1, freq: 3, phaseOff: 1.4, id: 1 }
    ];

    const segs = 148;
    for (const band of bands) {
      const ct = Math.cos(band.tilt);
      const st = Math.sin(band.tilt);
      for (let i = 0; i < segs; i++) {
        const u = i / segs;
        const ang = u * Math.PI * 2;
        const wave = Math.sin(ang * band.freq + spin * band.speed + band.phaseOff);
        const lx = Math.cos(ang) * (band.rx + wave * 3.5);
        const ly = Math.sin(ang) * (band.ry + Math.cos(ang * 2 - spin) * 2.5);
        const z = Math.sin(ang) + (band.id === 0 ? Math.cos(ang * 2) * 0.16 : -Math.cos(ang * 2) * 0.16);
        const sx = cx0 + lx * ct - ly * st;
        const sy = cy0 + lx * st + ly * ct + wave * 2.0;

        const swell = 0.72 + 0.32 * Math.sin(ang * 2 + spin * band.speed * 2 + band.id * 1.8);
        const r = (5.4 + (z + 1) * 1.9) * swell;
        stampSandInterior(sx, sy, z, r, u, band.id, phase);
      }
    }

    // Crisp 2px outer ink border + crossing depth-seam separation pass!
    outBuf.set(fillBuf);
    for (let y = 3; y < size - 3; y++) {
      const row = y * size;
      for (let x = 3; x < size - 3; x++) {
        const idx = row + x;
        const cur = idBuf[idx];
        if (cur === 0) continue;
        // Touching transparent outside (2px crisp outline) or crossing the other band (1px crisp seam)
        const nL = idBuf[idx - 1], nR = idBuf[idx + 1];
        const nU = idBuf[idx - size], nD = idBuf[idx + size];
        if (nL === 0 || nR === 0 || nU === 0 || nD === 0 ||
            idBuf[idx - 2] === 0 || idBuf[idx + 2] === 0 ||
            idBuf[idx - size * 2] === 0 || idBuf[idx + size * 2] === 0) {
          outBuf[idx] = 2;
        } else if (
          (nL !== cur && zBuf[idx] > zBuf[idx - 1]) ||
          (nR !== cur && zBuf[idx] > zBuf[idx + 1]) ||
          (nU !== cur && zBuf[idx] > zBuf[idx - size]) ||
          (nD !== cur && zBuf[idx] > zBuf[idx + size])
        ) {
          outBuf[idx] = 2;
        }
      }
    }

    // Soft ground cast shadow ellipse directly below swirling halo
    for (let y = 123; y <= 132; y++) {
      const dy = (y - 127.5) / 4.2;
      const row = y * size;
      for (let x = 36; x <= 120; x++) {
        const dx = (x - cx0) / 40;
        const d2 = dx * dx + dy * dy;
        if (outBuf[row + x] === 0 && d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 8.0) {
          outBuf[row + x] = 2;
        }
      }
    }

    for (const g of grains) {
      const life = (phase + g.offset) % 1;
      const band = bands[g.band];
      const ang = g.ang0 + spin * g.speed * 0.8 + life * 0.9 * (g.band === 0 ? 1 : -1);
      const ct = Math.cos(band.tilt), st = Math.sin(band.tilt);
      const distMul = 1.0 + life * 0.22;
      const lx = Math.cos(ang) * (band.rx * distMul + g.radBoost * life * 0.32);
      const ly = Math.sin(ang) * (band.ry * distMul + g.radBoost * life * 0.24);
      const gx = cx0 + lx * ct - ly * st;
      const gy = cy0 + lx * st + ly * ct;
      if (life < 0.88) plotGrain(outBuf, gx, gy, g.big && life < 0.6);
    }

    for (let i = 0; i < outBuf.length; i++) {
      const v = outBuf[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sand_whirl_shield_fx_mono;
},
function(){
const eye_chart_occluder_mono = (() => {
  // 片目を隠す黒い視力検査遮眼子　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const work = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdTaperCap(px, py, ax, ay, ra, bx, by, rb) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return Math.sqrt(ex * ex + ey * ey) - (ra + (rb - ra) * t);
  }

  function setPx(buf, x, y, v) {
    if (x >= 2 && x < size - 2 && y >= 2 && y < size - 2) {
      buf[y * size + x] = v;
    }
  }

  const pivotX = 78;
  const pivotY = 129;

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const phase = (t / 44) * Math.PI * 2;
    // Gentle medical tilt left & right (keeps top well inside margin!)
    const tilt = Math.sin(phase) * 0.21;
    const ct = Math.cos(-tilt);
    const st = Math.sin(-tilt);

    work.fill(0);

    // Subtle grounded cast shadow ellipse underneath pivot base foot
    const shadowShift = Math.sin(phase) * 5;
    for (let y = 128; y <= 137; y++) {
      const dy = (y - 132.5) / 4.2;
      for (let x = 52; x <= 104; x++) {
        const dx = (x - (pivotX + shadowShift * 0.4)) / 24;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 13.5) {
          setPx(work, x, y, 2);
        }
      }
    }

    // Rasterize occluder in local tilted space (y=0 at pivot base, y=-110 at top rim of circular paddle!)
    const minX = 18, maxX = 138, minY = 12, maxY = 136;
    for (let y = minY; y <= maxY; y++) {
      const row = y * size;
      const py = y - pivotY;
      for (let x = minX; x <= maxX; x++) {
        const px = x - pivotX;
        // Inverse rotate into local upright paddle coordinates
        const lx = px * ct - py * st;
        const ly = px * st + py * ct;

        // 1. Circular spoon head centered at (0, -82), radius 28.5
        const headX = lx;
        const headY = ly + 82;
        const dHead = Math.sqrt(headX * headX + headY * headY) - 28.5;

        // 2. Smooth tapering dark collar neck connecting spoon to white handle
        const dNeck = sdTaperCap(lx, ly, 0, -56, 11.2, 0, -40, 6.8);

        // 3. Slim white cylindrical medical handle
        const dShaft = sdTaperCap(lx, ly, 0, -42, 5.8, 0, -3, 6.2);

        // 4. Flat oval bottom foot cap
        const dFoot = Math.sqrt((lx / 14.5) * (lx / 14.5) + ((ly + 1.5) / 4.2) * ((ly + 1.5) / 4.2)) - 1.0;
        const dFootPx = dFoot * 4.2;

        const dAll = Math.min(dHead, dNeck, dShaft, dFootPx);
        if (dAll > 0) continue;

        const b = bayer[y & 3][x & 3];

        // Crisp 2.6px black woodcut outer contour
        if (dAll > -2.6) {
          work[row + x] = 2;
          continue;
        }

        // Priority shading by part
        if (dHead <= dNeck + 1.5 && ly < -50) {
          // Polished black bakelite/ebonite circular occluder cup!
          const rNorm = Math.sqrt(headX * headX + headY * headY) / 28.5;
          // Recessed inner cup bevel ring
          if (rNorm > 0.77 && rNorm < 0.85) {
            work[row + x] = (headX + headY < -8) ? 1 : 2;
            continue;
          }
          // Dramatic crisp pure-white specular crescent on upper-left globe face
          const specDist = Math.hypot((headX + 10.5) / 9.5, (headY + 10.5) / 11.5);
          const specCut = Math.hypot((headX + 5.5) / 9.0, (headY + 5.5) / 10.0);
          if (specDist < 0.88 && specCut > 0.74 && headX < -3 && headY < -1) {
            work[row + x] = 1;
            continue;
          }
          // Tiny bright pinpoint glint dot
          if (Math.hypot(headX + 14.5, headY + 15.0) < 2.3) {
            work[row + x] = 1;
            continue;
          }
          // Soft reflected rim light inside lower-right edge of cup
          if (rNorm > 0.62 && rNorm < 0.75 && headX > 4 && headY > 6) {
            work[row + x] = b < 7.0 ? 2 : 1;
            continue;
          }
          // Rich dense woodcut cross-hatching shading across the black cup
          let dens = 12.2 + ((headX * 0.6 + headY * 0.8) / 28.5) * 4.5;
          // Slightly lighter upper-left sheen fading to solid dark lower-right
          if (headX + headY < -12) dens -= 4.2;
          const hatch = ((Math.round(lx + ly + 200) % 4 === 0) && dens > 10.5) ||
                        ((Math.round(lx - ly + 200) % 5 === 0) && dens > 13.5);
          work[row + x] = (hatch || b < dens) ? 2 : 1;
        } else if (ly >= -55 && ly <= -39) {
          // Dark tapered neck transition collar with glossy left highlight strip
          if (lx > -4.2 && lx < -1.2) {
            work[row + x] = 1;
          } else {
            const dens = 9.5 + (lx + 6) * 0.65;
            work[row + x] = b < dens ? 2 : 1;
          }
        } else if (ly >= -39 && ly <= -4.5) {
          // Crisp clean white slim cylindrical handle shaft
          if (ly > -28 && ly < -21.5) {
            // Subtle engraved pale-blue medical band ring
            if (Math.abs(ly + 28) < 1.2 || Math.abs(ly + 21.5) < 1.2) {
              work[row + x] = 2;
            } else {
              const dens = 3.2 + (lx + 6) * 0.55;
              work[row + x] = b < dens ? 2 : 1;
            }
          } else {
            // Snow-white handle left-front, gentle shade on right side
            const dens = lx > 1.8 ? 4.8 + (lx - 1.8) * 1.4 : (lx < -3.8 ? 2.0 : 0.0);
            work[row + x] = b < dens ? 2 : 1;
          }
        } else {
          // Rounded flat foot cap base
          work[row + x] = (ly < -1.5 && lx < 4) ? 1 : (b < 8.5 ? 2 : 1);
        }
      }
    }

    // Gentle clean shimmer dot gliding softly along upper-left cup edge
    const glintAng = -2.35 + Math.sin(phase) * 0.12;
    const gx = pivotX + Math.sin(tilt) * 82 + Math.cos(glintAng) * 20;
    const gy = pivotY - Math.cos(tilt) * 82 + Math.sin(glintAng) * 20;
    if ((t % 22) < 6) {
      const ix = Math.round(gx), iy = Math.round(gy);
      for (let k = -2; k <= 2; k++) {
        setPx(work, ix + k, iy, Math.abs(k) < 2 ? 1 : 2);
        setPx(work, ix, iy + k, Math.abs(k) < 2 ? 1 : 2);
      }
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return eye_chart_occluder_mono;
},
function(){
const persimmon_smoothie_cup_mono = (() => {
  // 鮮やかな柿色スムージーグラス　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const work = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdTaperCap(px, py, ax, ay, ra, bx, by, rb) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return Math.sqrt(ex * ex + ey * ey) - (ra + (rb - ra) * t);
  }

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) {
      buf[yi * size + xi] = v;
    }
  }

  const cx = 74;

  // Rounded tulip-shaped glass outer half-width at given y (y=46..131)
  function glassHW(y) {
    if (y < 46 || y > 131) return -1;
    const t = (y - 46) / 85;
    if (t < 0.14) return 31.0 + (0.14 - t) * 14.0; // slight flared upper lip
    if (t < 0.85) {
      const u = (t - 0.14) / 0.71;
      return 31.0 + Math.sin(u * Math.PI * 0.92) * 11.5 - (u > 0.65 ? (u - 0.65) * 28.0 : 0);
    }
    const v = (t - 0.85) / 0.15;
    return 33.5 - v * 2.5;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    work.fill(0);

    // Subtle ground cast shadow under thick clear glass base
    for (let y = 128; y <= 138; y++) {
      const dy = (y - 133) / 4.8;
      for (let x = 36; x <= 114; x++) {
        const dx = (x - cx) / 37;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 13.5) {
          setPx(work, x, y, 2);
        }
      }
    }

    // 1. Juicy sliced persimmon wedge perched snugly onto upper-right glass rim!
    const wx = 99, wy = 49;
    for (let y = 30; y <= 65; y++) {
      for (let x = 86; x <= 122; x++) {
        const dx = x - wx;
        const dy = y - wy;
        const ang = Math.atan2(dy, dx);
        const r = Math.sqrt(dx * dx + dy * dy);
        // Half-moon crescent slice tilted ~30 deg perched on glass lip
        if (r <= 18.0 && ang >= -1.85 && ang <= 0.68) {
          const b = bayer[y & 3][x & 3];
          const edge = (r > 15.2 || ang < -1.68 || ang > 0.54);
          if (edge) {
            setPx(work, x, y, 2);
          } else if (r > 12.2) {
            setPx(work, x, y, b < 1.8 ? 2 : 1);
          } else {
            const spoke = Math.abs(Math.sin((ang + 0.5) * 4.2)) < 0.14;
            setPx(work, x, y, spoke ? 1 : (b < 5.6 + r * 0.18 ? 2 : 1));
          }
        }
      }
    }

    // 2. Plump rounded smoothie glass & velvety persimmon liquid
    const sway = Math.sin(phase) * 2.1;
    for (let y = 45; y <= 132; y++) {
      const hw = glassHW(y);
      if (hw < 0) continue;
      const row = y * size;
      const leftEdge = cx - hw;
      const rightEdge = cx + hw;
      for (let x = Math.floor(leftEdge); x <= Math.ceil(rightEdge); x++) {
        const b = bayer[y & 3][x & 3];
        const dRim = Math.min(x - leftEdge, rightEdge - x);
        const dBot = 132 - y;
        const dTop = y - 45;

        // Crisp 2.6px ink outer contour of rounded glass
        if (dRim < 2.6 || dBot < 2.6 || dTop < 2.0) {
          work[row + x] = 2;
          continue;
        }

        const nx = (x - cx) / hw; // -1..+1

        // Thick clear glass foot wall (y=120..129)
        if (y >= 120) {
          let dens = y === 120 ? 14 : (y > 125 ? 2.5 : 0.8);
          if (nx > 0.35) dens += 3.5;
          if (nx < -0.25 && nx > -0.68) dens = 0;
          work[row + x] = b < dens ? 2 : 1;
          continue;
        }

        // Dynamic gently wobbling smoothie surface meniscus!
        const surfY = 53 + Math.sin(nx * 2.6 + phase) * 2.2 + sway * 0.35;
        if (y < surfY) {
          // Clear upper glass rim interior (pure paper with faint rim line)
          if (Math.abs(y - surfY) < 1.8) work[row + x] = 2;
          else if (nx > 0.72 || nx < -0.78) work[row + x] = b < 4.5 ? 2 : 1;
          else work[row + x] = 1;
          continue;
        }

        // Creamy surface foam / meniscus sheen ribbon just below top curve
        if (y < surfY + 5.2) {
          let dens = 1.6 + Math.abs(nx) * 2.2;
          if (y - surfY < 1.6) dens = 12.0;
          work[row + x] = b < dens ? 2 : 1;
          continue;
        }

        // Rich velvety persimmon orange liquid body (bright warm mid-tone halftone!)
        const v = (y - 54) / 66;
        let dens = 4.6 + v * 3.0 + nx * 1.8;
        // Thin clear glass outer side rim highlight wrapping left & right
        if (dRim < 5.6 && nx < 0) {
          work[row + x] = 1;
          continue;
        }
        if (dRim < 4.8 && nx > 0) {
          work[row + x] = b < 3.0 ? 2 : 1;
          continue;
        }
        // Bold curved pure-white specular glass reflection ribbon on left-front!
        const specCenter = -0.52 + Math.sin(v * Math.PI) * 0.08;
        if (Math.abs(nx - specCenter) < 0.13 && y > 62 && y < 112) {
          work[row + x] = 1;
          continue;
        }
        // Fine glossy micro-gleam traveling slightly down right curve
        const gleamY = 74 + Math.sin(phase) * 5;
        if (Math.abs(nx - 0.50) < 0.06 && Math.abs(y - gleamY) < 11) {
          work[row + x] = 1;
          continue;
        }
        // Tiny creamy fruit bubble grain specks
        const gr = hash2(x >> 1, y >> 1);
        if (gr > 0.94 && y > 64 && y < 114) dens -= 5.0;
        // Subtle contour diagonal shading along lower right base curve
        if (nx > 0.25 && v > 0.65 && (x + y) % 4 === 0) {
          work[row + x] = 2;
          continue;
        }
        work[row + x] = b < dens ? 2 : 1;
      }
    }

    // 3. Cute 4-lobed persimmon calyx leaf crown + stem perched on top center!
    const lSway = Math.sin(phase) * 1.6;
    const leaves = [
      [cx - 2, 46, cx - 22 + lSway * 0.4, 38, 7.6, 2.8],
      [cx + 1, 46, cx + 21 + lSway * 0.4, 39, 7.4, 2.8],
      [cx - 1, 46, cx - 11 + lSway * 0.5, 57, 6.2, 2.4],
      [cx + 2, 46, cx + 11 + lSway * 0.5, 56, 6.2, 2.4]
    ];
    for (const [ax, ay, bx, by, ra, rb] of leaves) {
      const x0 = Math.min(ax, bx) - ra - 3;
      const x1 = Math.max(ax, bx) + ra + 3;
      const y0 = Math.min(ay, by) - ra - 3;
      const y1 = Math.max(ay, by) + ra + 3;
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
          const d = sdTaperCap(x, y, ax, ay, ra, bx, by, rb);
          if (d <= 0) {
            if (d > -2.0) {
              setPx(work, x, y, 2);
            } else {
              // Crisp white leaf midrib vein + dark woodcut leaf shade
              const mid = Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / Math.max(1, Math.hypot(bx - ax, by - ay));
              if (mid < 0.9 && y < Math.max(ay, by) - 2) {
                setPx(work, x, y, 1);
              } else {
                const cross = ((x + y) % 3 === 0) || (bayer[y & 3][x & 3] < 10.2);
                setPx(work, x, y, cross ? 2 : 1);
              }
            }
          }
        }
      }
    }

    // Little curved woody persimmon stem rising cleanly from crown up to y=20
    for (let s = 0; s <= 26; s++) {
      const u = s / 26;
      const sx = cx - 2 + Math.sin(u * 1.4) * 6 + lSway * u;
      const sy = 44 - u * 23;
      const r = 3.2 - u * 0.9;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            setPx(work, sx + dx, sy + dy, (d > r - 1.5 || dx > 0.6) ? 2 : 1);
          }
        }
      }
    }

    // Small animated shine twinkle over glossy liquid
    if ((t % 24) < 8) {
      const sx = cx - 18, sy = 76;
      for (let k = -3; k <= 3; k++) {
        setPx(work, sx + k, sy, Math.abs(k) < 2 ? 1 : 2);
        setPx(work, sx, sy + k, Math.abs(k) < 2 ? 1 : 2);
      }
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return persimmon_smoothie_cup_mono;
},
function(){
const alpine_cowbell_pasture_mono = (() => {
  // 雪峰を望む緑の高原牧場風景　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const bg = new Uint8Array(size * size);
  const work = new Uint8Array(size * size);
  const mask = new Uint8Array(size * size); // 1 = inside inner landscape art viewport

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    const ax = qx > 0 ? qx : 0;
    const ay = qy > 0 ? qy : 0;
    return Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Crisp rounded woodcut vignette frame (124×124 px = 79.5%, transparent margin 16px on all 4 sides!)
  const cx = 78, cy = 78;
  const halfOuter = 62;
  const radOuter = 17;

  // Heightmap helpers for alpine landscape layers
  function peakProfile(x) {
    // 3 sharp majestic alpine snow peaks
    const p1 = 56 - Math.max(0, 34 - Math.abs(x - 49) * 1.15);
    const p2 = 50 - Math.max(0, 44 - Math.abs(x - 86) * 1.18);
    const p3 = 58 - Math.max(0, 30 - Math.abs(x - 118) * 1.15);
    return Math.min(p1, p2, p3, 84);
  }

  function peakShadeSide(x) {
    // Which peak owns x, and whether x is right-hand shaded face
    const d1 = Math.abs(x - 49);
    const d2 = Math.abs(x - 86);
    const d3 = Math.abs(x - 118);
    const y1 = 56 - Math.max(0, 34 - d1 * 1.15);
    const y2 = 50 - Math.max(0, 44 - d2 * 1.18);
    const y3 = 58 - Math.max(0, 30 - d3 * 1.15);
    if (y2 <= y1 && y2 <= y3) return x >= 86;
    if (y1 <= y3) return x >= 49;
    return x >= 118;
  }

  function forestProfile(x) {
    // Jagged serrated conifer treeline across midground valley
    const base = 79 + Math.sin(x * 0.085) * 4.0 + Math.cos(x * 0.19) * 2.0;
    const tx = ((x * 0.24) % 1 + 1) % 1;
    const spike = Math.abs(tx - 0.5) * 2;
    const hVar = 8 + Math.sin(Math.floor(x * 0.24) * 3.7) * 4.5;
    return base - (1 - spike) * hVar;
  }

  function hillProfile(x) {
    return 91 + Math.sin((x - 16) * 0.048) * 7.0 + Math.cos(x * 0.09) * 2.5;
  }

  function fgHillProfile(x) {
    return 107 + Math.sin((x - 10) * 0.055 + 2.1) * 5.5;
  }

  // Precompute frame border, mask, sky base, alpine peaks, treeline into static bg buffer
  for (let y = 14; y <= 142; y++) {
    const row = y * size;
    for (let x = 14; x <= 142; x++) {
      const d = sdRoundBox(x, y, cx, cy, halfOuter, halfOuter, radOuter);
      if (d > 0) continue;

      // Double-line engraved woodcut vignette frame!
      if (d > -3.6) {
        bg[row + x] = 2;
        continue;
      }
      if (d > -6.6) {
        bg[row + x] = 1; // crisp white mat frame
        continue;
      }
      if (d > -8.2) {
        bg[row + x] = 2; // crisp inner hairline border
        continue;
      }

      mask[row + x] = 1;
      const b = bayer[y & 3][x & 3];
      const py = peakProfile(x);
      const fy = forestProfile(x);

      if (y < py) {
        // Airy engraved sky gradient (light horizontal burin lines fading to snowy horizon)
        const v = Math.max(0, Math.min(1, (y - 22) / 56));
        let dens = (1 - v) * 3.8;
        if (y % 4 === 0 && v < 0.55 && b < 7.5) dens = 12;
        bg[row + x] = b < dens ? 2 : 1;
      } else if (y < fy) {
        // Majestic snow peaks: bright sunlit left face vs dramatic diagonal woodcut hatching right!
        const shaded = peakShadeSide(x);
        const ridgeLine = Math.abs(y - py) < 1.8;
        const snowBottom = py + (shaded ? 16 : 22) + Math.sin(x * 0.32) * 3.0;
        if (ridgeLine) {
          bg[row + x] = 2;
        } else if (!shaded) {
          // Sunlit snowy slope: clean snowy paper with subtle crisp rock ticks near lower skirt
          if (y > snowBottom + 6 && b < 5.5) bg[row + x] = 2;
          else bg[row + x] = 1;
        } else {
          // Shaded alpine rock & snow slope: bold woodcut diagonal hatching!
          if (y < snowBottom - 4) {
            const hatch = ((x + y) % 4 === 0);
            bg[row + x] = (hatch || b < 3.5) ? 2 : 1;
          } else {
            const rockHatch = ((x + y) % 3 === 0) || ((x - y + 200) % 5 === 0 && b < 9);
            bg[row + x] = rockHatch ? 2 : 1;
          }
        }
      } else {
        // Conifer treeline dark woodcut forest silhouette
        bg[row + x] = (b < 13.5 || ((x * 3 + y) % 5 === 0)) ? 2 : 1;
      }
    }
  }

  // Soft white alpine cloud helper clipped strictly inside landscape viewport
  function drawCloud(buf, cxC, cyC, scale) {
    const puffs = [
      [0, 0, 9.5 * scale],
      [-9 * scale, 2.5 * scale, 6.8 * scale],
      [9.5 * scale, 2.5 * scale, 7.2 * scale],
      [-4 * scale, -3.5 * scale, 6.5 * scale],
      [4.5 * scale, -2.5 * scale, 6.2 * scale]
    ];
    for (const [ox, oy, r] of puffs) {
      const px = cxC + ox, py = cyC + oy;
      const ro = r + 1.4;
      for (let y = Math.floor(py - ro); y <= Math.ceil(py + ro); y++) {
        if (y < 22 || y > 74) continue;
        const row = y * size;
        for (let x = Math.floor(px - ro); x <= Math.ceil(px + ro); x++) {
          if (x < 22 || x > 134 || mask[row + x] !== 1) continue;
          const d = Math.hypot(x - px, y - py);
          if (d <= ro && d > r && buf[row + x] !== 1) {
            if (y > cyC + 2 * scale || bayer[y & 3][x & 3] < 9) buf[row + x] = 2;
          }
        }
      }
    }
    for (const [ox, oy, r] of puffs) {
      const px = cxC + ox, py = cyC + oy;
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        if (y < 22 || y > 74) continue;
        const row = y * size;
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          if (x < 22 || x > 134 || mask[row + x] !== 1) continue;
          if (Math.hypot(x - px, y - py) <= r) buf[row + x] = 1;
        }
      }
    }
  }

  // Draw rustic wooden pasture fence in foreground
  function drawFence(buf) {
    // Two horizontal weathered wooden rails following gentle hill curve
    for (const railOff of [106, 117]) {
      for (let x = 24; x <= 132; x++) {
        const ry = Math.round(railOff + Math.sin((x - 16) * 0.048) * 3.5);
        for (let dy = 0; dy <= 4; dy++) {
          const y = ry + dy;
          if (y < 22 || y > 134 || mask[y * size + x] !== 1) continue;
          if (dy === 0 || dy === 4) buf[y * size + x] = 2;
          else if (dy === 1) buf[y * size + x] = 1;
          else buf[y * size + x] = (bayer[y & 3][x & 3] < 7 || x % 7 === 0) ? 2 : 1;
        }
      }
    }
    // 4 upright rough-hewn wooden fence posts casting diagonal shadows on grass
    const posts = [36, 63, 93, 119];
    for (const px of posts) {
      const topY = Math.round(97 + Math.sin((px - 16) * 0.048) * 3.5);
      const botY = 128;
      // Soft post shadow slanting right across grass
      for (let y = botY - 8; y <= botY + 3; y++) {
        const shX = px + 6 + (botY - y) * 0.4;
        for (let dx = -3; dx <= 5; dx++) {
          const sx = Math.round(shX + dx);
          if (sx > 22 && sx < 134 && y < 134 && mask[y * size + sx] === 1 && bayer[y & 3][sx & 3] < 10.5) {
            buf[y * size + sx] = 2;
          }
        }
      }
      // Solid wooden post with woodgrain stroke lines
      for (let y = topY; y <= botY; y++) {
        for (let dx = -4; dx <= 4; dx++) {
          const x = px + dx;
          if (x < 22 || x > 134 || y < 22 || y > 134 || mask[y * size + x] !== 1) continue;
          if (dx === -4 || dx === 4 || y === topY || y === botY) {
            buf[y * size + x] = 2;
          } else if (dx <= -1) {
            buf[y * size + x] = 1;
          } else {
            const grain = (dx === 2 && y % 5 !== 0) || bayer[y & 3][x & 3] < 9.5;
            buf[y * size + x] = grain ? 2 : 1;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    work.set(bg);

    // Gently drifting white alpine clouds in sky
    const c1x = 24 + ((phase * 124 + 14) % 124);
    const c2x = 24 + ((phase * 124 + 78) % 124);
    drawCloud(work, c1x, 34, 0.92);
    drawCloud(work, c2x, 42, 0.72);

    // Slowly drifting cloud shadow sweeping across rolling green pasture hills!
    const shadowCenter = 16 + ((phase * 168) % 168) - 20;

    for (let y = 84; y <= 134; y++) {
      const row = y * size;
      for (let x = 22; x <= 134; x++) {
        if (mask[row + x] !== 1) continue;
        const hy = hillProfile(x);
        if (y < hy) continue;

        const fgY = fgHillProfile(x);
        const b = bayer[y & 3][x & 3];
        const inShadow = Math.abs((x - shadowCenter) + (y - 104) * 0.45) < 22;

        if (y < fgY) {
          // Sunlit midground green pasture slope
          let dens = Math.abs(y - hy) < 1.8 ? 14.5 : (2.6 + ((y - hy) / 22) * 2.2);
          if (inShadow) dens += 4.8;
          work[row + x] = b < dens ? 2 : 1;
        } else {
          // Lush foreground meadow with tiny wildflower & grass tufts
          let dens = Math.abs(y - fgY) < 1.6 ? 13.5 : (4.2 + ((y - fgY) / 26) * 3.0);
          if (inShadow) dens += 5.2;
          const flower = hash2(x >> 1, y >> 1) > 0.95 && y > fgY + 4 && y < 129;
          const blade = (x % 9 === 0 && (y % 7 === 0 || y % 7 === 1)) && y > fgY + 2;
          if (flower && !inShadow) work[row + x] = 1;
          else if (blade) work[row + x] = 2;
          else work[row + x] = b < dens ? 2 : 1;
        }
      }
    }

    // Crisp foreground wooden fence over meadow hills
    drawFence(work);

    // Subtle tiny swaying grass blades in very front along bottom frame edge
    const sway = Math.sin(phase * Math.PI * 2) * 1.4;
    for (let x = 28; x <= 128; x += 11) {
      for (let h = 0; h < 5; h++) {
        const gx = Math.round(x + sway * (h / 5));
        const gy = 131 - h;
        if (mask[gy * size + gx] === 1) work[gy * size + gx] = 2;
      }
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return alpine_cowbell_pasture_mono;
},
function(){
const tin_shadow_candle_cone_mono = (() => {
  // 星穴から光が漏れるブリキの傘　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const base = new Uint8Array(size * size);
  const work = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    const ax = qx > 0 ? qx : 0;
    const ay = qy > 0 ? qy : 0;
    return Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) {
      buf[yi * size + xi] = v;
    }
  }

  const cx = 78;

  // Ground cast shadow ellipse under wide brass flared base rim
  for (let y = 127; y <= 137; y++) {
    const dy = (y - 132) / 4.8;
    for (let x = 20; x <= 136; x++) {
      const dx = (x - cx) / 56;
      const d2 = dx * dx + dy * dy;
      if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 14.0) {
        setPx(base, x, y, 2);
      }
    }
  }

  // Top decorative circular finial loop handle (y=19..34)
  for (let y = 18; y <= 35; y++) {
    for (let x = cx - 10; x <= cx + 10; x++) {
      const d = Math.hypot(x - cx, y - 26.5);
      if (d <= 8.5 && d >= 3.2) {
        if (d > 6.3 || d < 4.9) setPx(base, x, y, 2);
        else setPx(base, x, y, (x < cx - 1 && y < 28) ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1));
      }
    }
  }
  // Small finial neck collar
  for (let y = 32; y <= 37; y++) {
    for (let x = cx - 7; x <= cx + 7; x++) {
      const d = sdRoundBox(x, y, cx, 34.5, 6.2, 2.5, 1.0);
      if (d <= 0) setPx(base, x, y, d > -1.3 ? 2 : 1);
    }
  }

  // Deep navy conical tin body (y=34..119, gracefully widening to hw=54)
  for (let y = 34; y <= 119; y++) {
    const t = (y - 34) / 85;
    const hw = 5.5 + t * 48.0;
    const row = y * size;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const dx = Math.abs(x - cx);
      if (dx > hw) continue;

      const dEdge = hw - dx;
      // Crisp 2.6px ink outer outline
      if (dEdge < 2.6 || y < 35.5) {
        base[row + x] = 2;
        continue;
      }

      const nx = (x - cx) / hw; // -1..+1
      const b = bayer[y & 3][x & 3];

      // Rich deep navy tin shading: lighter cool specular band left-front fading into heavy engraved right!
      let dens = 9.5 + (nx + 0.5) * 4.6 + t * 0.8;
      if (nx > -0.68 && nx < -0.34) {
        dens = 6.2 + t * 1.4; // crisp metallic tin sheen stripe down left curve
      }
      if (nx > 0.35) dens = 14.2;
      // Crisp classic copperplate cross-hatching across deep navy cone
      const diag1 = ((x + y) % 4 === 0);
      const diag2 = ((x - y + 200) % 5 === 0) && nx > 0.1;
      if (diag2) base[row + x] = 2;
      else if (diag1 && nx > -0.3) base[row + x] = 2;
      else base[row + x] = b < dens ? 2 : 1;
    }
  }

  // Flared bright brass/gold stepped bottom flange lip (y=118..131, width x=19..137 = 119px!)
  for (let y = 118; y <= 130; y++) {
    const t = (y - 118) / 12;
    const hw = 54.0 + Math.sin(t * Math.PI * 0.75) * 5.5;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const dx = Math.abs(x - cx);
      if (dx > hw) continue;
      const nx = (x - cx) / hw;
      const b = bayer[y & 3][x & 3];
      if (dx > hw - 2.6 || y === 118 || y === 130 || y === 123) {
        setPx(base, x, y, 2);
      } else if (y < 123) {
        // Bright brass upper bevel rim!
        setPx(base, x, y, (nx < 0.25 && b < 1.5) ? 2 : (nx > 0.45 && b < 8 ? 2 : 1));
      } else {
        // Lower lip shaded mid-tone
        let dens = 4.2 + (nx + 1) * 2.8;
        if (nx > -0.6 && nx < -0.2) dens = 0.5;
        setPx(base, x, y, b < dens ? 2 : 1);
      }
    }
  }

  // Star & round pinhole cutout positions scattered gracefully across the cone
  const holes = [
    [78, 52, "star", 0],
    [68, 67, "dot", 6],
    [87, 69, "star", 12],
    [76, 80, "dot", 18],
    [61, 86, "star", 24],
    [95, 88, "dot", 30],
    [72, 97, "star", 36],
    [87, 99, "dot", 4],
    [52, 105, "dot", 10],
    [105, 106, "star", 16],
    [65, 111, "dot", 22],
    [95, 112, "dot", 28],
    [80, 110, "star", 34],
    [45, 112, "star", 40],
    [113, 113, "dot", 44]
  ];

  // Warm floating spark motes twinkling faintly outside the tin shade
  const motes = [
    [42, 66, 0],
    [114, 72, 14],
    [34, 92, 28],
    [122, 94, 40]
  ];

  function drawStarHole(buf, sx, sy, big, bright) {
    if (big) {
      // Crisp 4-point candlelight star piercing dark tin cone!
      for (let k = -4; k <= 4; k++) {
        setPx(buf, sx + k, sy, bright ? 1 : (Math.abs(k) < 3 ? 1 : 2));
        setPx(buf, sx, sy + k, bright ? 1 : (Math.abs(k) < 3 ? 1 : 2));
      }
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          setPx(buf, sx + dx, sy + dy, 1);
        }
      }
    } else {
      for (let k = -2; k <= 2; k++) {
        setPx(buf, sx + k, sy, 1);
        setPx(buf, sx, sy + k, 1);
      }
      if (!bright) {
        setPx(buf, sx - 2, sy, 2);
        setPx(buf, sx + 2, sy, 2);
        setPx(buf, sx, sy - 2, 2);
        setPx(buf, sx, sy + 2, 2);
      }
    }
  }

  function drawDotHole(buf, sx, sy, bright) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= (bright ? 4.5 : 2.2)) {
          setPx(buf, sx + dx, sy + dy, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    work.set(base);

    // Subtle warm candlelight flicker inside every star & pinhole!
    for (const [hx, hy, kind, off] of holes) {
      const wave = Math.sin(phase * 2 + (off / 48) * Math.PI * 2);
      const bright = wave > -0.15;
      if (kind === "star") {
        drawStarHole(work, hx, hy, bright && wave > 0.35, bright);
      } else {
        drawDotHole(work, hx, hy, bright);
      }
    }

    // Tiny outside warm light motes pulsing smoothly
    for (const [mx, my, off] of motes) {
      const local = (t - off + 48) % 48;
      if (local < 12) {
        const r = local < 6 ? local / 3 : (12 - local) / 3;
        if (r >= 0.8) {
          setPx(work, mx, my, 1);
          setPx(work, mx - 1, my, 2);
          setPx(work, mx + 1, my, 2);
          setPx(work, mx, my - 1, 2);
          setPx(work, mx, my + 1, 2);
        }
      }
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tin_shadow_candle_cone_mono;
},
function(){
const wooden_shoe_carousel_mono = (() => {
  // 回転する木製の丸い靴飾り台　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const work = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) {
      buf[yi * size + xi] = v;
    }
  }

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    const ax = qx > 0 ? qx : 0;
    const ay = qy > 0 ? qy : 0;
    return Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function drawDisc(buf, cx, cy, rx, ry, thick, woodBias) {
    // Draw thick cylindrical wood disk side rim + flat elliptical top face
    const x0 = Math.floor(cx - rx - 2);
    const x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2);
    const y1 = Math.ceil(cy + ry + thick + 2);

    // Side rim
    for (let y = Math.floor(cy); y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - (cy + thick)) / ry;
        const dBot = Math.sqrt(dx * dx + dy * dy);
        if (Math.abs(dx) <= 1.0 && y >= cy && dBot <= 1.0) {
          const edge = (dBot > 0.90 || Math.abs(dx) > 0.94);
          if (edge) {
            setPx(buf, x, y, 2);
          } else {
            const b = bayer[y & 3][x & 3];
            let dens = 8.4 + dx * 3.8 + woodBias;
            if ((y % 4 === 0) && dx > -0.3) dens += 3.5;
            if (dx > -0.65 && dx < -0.25) dens -= 2.5;
            setPx(buf, x, y, b < dens ? 2 : 1);
          }
        }
      }
    }
    // Flat elliptical top wooden tray face
    for (let y = y0; y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= 1.0) {
          if (d > 0.91) {
            setPx(buf, x, y, 2);
          } else {
            const b = bayer[y & 3][x & 3];
            let dens = 3.2 + (dy + 1) * 1.4 + (dx > 0.2 ? 1.8 : 0) + woodBias;
            // Subtle concentric lathe wood grain ring
            if (Math.abs(d - 0.52) < 0.045 || Math.abs(d - 0.78) < 0.03) dens += 4.5;
            setPx(buf, x, y, b < dens ? 2 : 1);
          }
        }
      }
    }
  }

  function drawPoleSegment(buf, cx, yTop, yBot, hw) {
    for (let y = Math.floor(yTop); y <= Math.ceil(yBot); y++) {
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const dx = (x - cx) / hw;
        if (Math.abs(dx) > 0.80) {
          setPx(buf, x, y, 2);
        } else {
          const b = bayer[y & 3][x & 3];
          let dens = 5.0 + dx * 4.5;
          if (dx > -0.55 && dx < -0.15) dens = 0.2;
          setPx(buf, x, y, b < dens ? 2 : 1);
        }
      }
    }
  }

  function drawDivider(buf, cx, cy, rx, ry, ang) {
    const px = cx + Math.cos(ang) * (rx * 0.82);
    const py = cy + Math.sin(ang) * (ry * 0.82);
    const ix = cx + Math.cos(ang) * 7;
    const iy = cy + Math.sin(ang) * 3;
    const steps = 14;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const fx = ix + (px - ix) * u;
      const fy = iy + (py - iy) * u;
      const h = 13;
      for (let dy = -h; dy <= 0; dy++) {
        const edge = (s === steps || dy === -h || dy === 0);
        setPx(buf, fx, fy + dy, edge ? 2 : (Math.sin(ang) < 0 ? (bayer[(Math.round(fy + dy)) & 3][Math.round(fx) & 3] < 8 ? 2 : 1) : (bayer[(Math.round(fy + dy)) & 3][Math.round(fx) & 3] < 3.5 ? 2 : 1)));
      }
    }
  }

  function drawShoe(buf, sx, sy, style, facing) {
    // Cute chunky sneaker/loafer miniature perched on the carousel shelf
    const dir = facing >= 0 ? 1 : -1;
    const ox = Math.round(sx);
    const oy = Math.round(sy);
    for (let dy = -12; dy <= 2; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const lx = dx * dir;
        // Rounded toe box & ankle collar silhouette
        const inSole = (dy >= -2 && dy <= 1 && lx >= -9 && lx <= 9 && !(Math.abs(lx) === 9 && dy === 1));
        const inUpper = (dy >= -7 && dy <= -1 && lx >= -8 && lx <= 8 && (lx < 3 || dy > -7 + (lx - 3) * 0.9));
        const inAnkle = (dy >= -10 && dy <= -6 && lx >= -7 && lx <= 0 && !(lx === 0 && dy === -10));
        if (!inSole && !inUpper && !inAnkle) continue;

        const edge = (
          dy === 1 || dy === -10 ||
          (inSole && (lx === -9 || lx === 9)) ||
          (inUpper && (lx === -8 || lx === 8 || (lx >= 3 && dy <= -6 + (lx - 3) * 0.9))) ||
          (inAnkle && (lx === -7 || lx === 0))
        );
        const x = ox + dx, y = oy + dy;
        if (edge) {
          setPx(buf, x, y, 2);
        } else if (dy >= -2) {
          // Crisp pure-white rubber sole!
          setPx(buf, x, y, 1);
        } else if (style === 0) {
          // Dark sporty sneaker with white stripe & laces
          const stripe = (Math.abs(lx - 1 + dy * 0.4) < 1.2 && dy < -3);
          const lace = (lx >= -1 && lx <= 4 && dy === -6 && (dx % 2 === 0));
          setPx(buf, x, y, (stripe || lace) ? 1 : (bayer[y & 3][x & 3] < 13.0 ? 2 : 1));
        } else if (style === 1) {
          // Light crisp sneaker with mid-tone toe cap
          const toe = lx > 3 && dy < -2;
          setPx(buf, x, y, toe ? (bayer[y & 3][x & 3] < 6 ? 2 : 1) : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1));
        } else {
          // Classic mid-tone woodcut loafer
          const b = bayer[y & 3][x & 3];
          setPx(buf, x, y, dy < -5 ? (b < 4 ? 2 : 1) : (b < 8.5 ? 2 : 1));
        }
      }
    }
  }

  const cx = 78;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    work.fill(0);

    // Ground cast shadow ellipse
    for (let y = 128; y <= 138; y++) {
      const dy = (y - 133) / 4.6;
      for (let x = 34; x <= 122; x++) {
        const dx = (x - cx) / 42;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 14.0) {
          setPx(work, x, y, 2);
        }
      }
    }

    // Stepped round wooden pedestal base
    drawDisc(work, cx, 118, 34, 9.5, 7.5, 1.0);
    drawPoleSegment(work, cx, 98, 121, 7.5);

    // ---- LOWER TIER (rotates counter-clockwise!) ----
    const lowAng0 = -phase;
    const lowCy = 93;
    const lowRx = 47, lowRy = 15.5;
    drawDisc(work, cx, lowCy, lowRx, lowRy, 8.5, 0.2);

    // Sort 4 bays (dividers + shoes) on lower tier by sin(ang) depth
    const lowItems = [];
    for (let i = 0; i < 4; i++) {
      const da = lowAng0 + (i / 4) * Math.PI * 2;
      const sa = da + Math.PI / 4;
      lowItems.push({ kind: "div", z: Math.sin(da), ang: da });
      lowItems.push({ kind: "shoe", z: Math.sin(sa), ang: sa, style: i % 3 });
    }
    lowItems.sort((a, b) => a.z - b.z);

    let poleDrawnLow = false;
    for (const it of lowItems) {
      if (!poleDrawnLow && it.z >= 0) {
        drawPoleSegment(work, cx, 55, lowCy + 2, 6.2);
        poleDrawnLow = true;
      }
      if (it.kind === "div") {
        drawDivider(work, cx, lowCy, lowRx, lowRy, it.ang);
      } else {
        const sx = cx + Math.cos(it.ang) * (lowRx * 0.56);
        const sy = lowCy + Math.sin(it.ang) * (lowRy * 0.56) - 1;
        drawShoe(work, sx, sy, it.style, Math.cos(it.ang + 0.5));
      }
    }
    if (!poleDrawnLow) drawPoleSegment(work, cx, 55, lowCy + 2, 6.2);

    // ---- UPPER TIER (rotates clockwise!) ----
    const upAng0 = phase + 0.55;
    const upCy = 52;
    const upRx = 41, upRy = 13.5;
    drawDisc(work, cx, upCy, upRx, upRy, 7.5, -0.4);

    const upItems = [];
    for (let i = 0; i < 4; i++) {
      const da = upAng0 + (i / 4) * Math.PI * 2;
      const sa = da + Math.PI / 4;
      upItems.push({ kind: "div", z: Math.sin(da), ang: da });
      upItems.push({ kind: "shoe", z: Math.sin(sa), ang: sa, style: (i + 1) % 3 });
    }
    upItems.sort((a, b) => a.z - b.z);

    let poleDrawnUp = false;
    for (const it of upItems) {
      if (!poleDrawnUp && it.z >= 0) {
        drawPoleSegment(work, cx, 26, upCy + 2, 5.8);
        poleDrawnUp = true;
      }
      if (it.kind === "div") {
        drawDivider(work, cx, upCy, upRx, upRy, it.ang);
      } else {
        const sx = cx + Math.cos(it.ang) * (upRx * 0.55);
        const sy = upCy + Math.sin(it.ang) * (upRy * 0.55) - 1;
        drawShoe(work, sx, sy, it.style, Math.cos(it.ang + 0.4));
      }
    }
    if (!poleDrawnUp) drawPoleSegment(work, cx, 26, upCy + 2, 5.8);

    // Rounded wooden finial knob at apex of spindle post (y=18..31)
    for (let y = 18; y <= 31; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const d = sdRoundBox(x, y, cx, 24.5, 7.5, 5.5, 4.8);
        if (d <= 0) {
          if (d > -2.2) setPx(work, x, y, 2);
          else {
            const hl = (x < cx - 1 && y < 25);
            setPx(work, x, y, hl ? 1 : (bayer[y & 3][x & 3] < 7.5 ? 2 : 1));
          }
        }
      }
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_shoe_carousel_mono;
},
function(){
const sun_brim_gardening_hat_mono = (() => {
  // 首日除け布付きの園芸帽子　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const work = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) {
      buf[yi * size + xi] = v;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    work.fill(0);

    // Subtle ground cast shadow ellipse under hat & fluttering cloth
    for (let y = 131; y <= 140; y++) {
      const dy = (y - 135.5) / 4.2;
      for (let x = 26; x <= 118; x++) {
        const dx = (x - 72) / 45;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 12.0) {
          setPx(work, x, y, 2);
        }
      }
    }

    // 1. Breezy sky-blue neck-cover cloth hanging down back-left (behind brim!)
    // Gently ripples in a soft sine breeze
    const clothTopY = 66;
    const clothBotY = 129;
    for (let y = clothTopY; y <= clothBotY; y++) {
      const v = (y - clothTopY) / (clothBotY - clothTopY); // 0 top .. 1 hem
      const sway = Math.sin(phase - v * 2.2) * (v * 6.5) + Math.sin(phase * 2 - v * 1.4) * (v * 1.6);
      const flutterHem = Math.sin(phase - 1.8) * 1.5;
      const leftX = 36 - v * 4 + sway * 0.72;
      const rightX = 83 + v * 4 + sway * 1.08;
      const hemCurve = clothBotY + Math.sin(((0.5) * Math.PI)) * 1.0 + flutterHem;

      if (y > hemCurve) continue;

      for (let x = Math.floor(leftX); x <= Math.ceil(rightX); x++) {
        const u = (x - leftX) / Math.max(1, rightX - leftX);
        const edge = (x - leftX < 2.4 || rightX - x < 2.4 || y > hemCurve - 2.6);
        if (edge) {
          setPx(work, x, y, 2);
          continue;
        }
        const b = bayer[y & 3][x & 3];
        // Draped fabric vertical fold waves!
        const fold = Math.sin(u * Math.PI * 3.0 + phase * 0.5 - v * 1.2);
        let dens = 4.6 + (1 - v) * 2.8 + (fold < -0.3 ? 3.2 : (fold > 0.5 ? -2.2 : 0));
        // Dark cast shadow cast by hat brim right under top edge
        if (v < 0.24) dens += (0.24 - v) * 24;
        // Crisp dashed hem stitching line near bottom border
        if (y >= hemCurve - 6.5 && y <= hemCurve - 5.2 && (x % 4 < 2)) {
          setPx(work, x, y, 2);
          continue;
        }
        // Subtle crisp light highlight ridge along stitched lower fold
        if (y >= hemCurve - 11 && y <= hemCurve - 8 && u > 0.1 && u < 0.9) dens -= 1.8;
        setPx(work, x, y, b < dens ? 2 : 1);
      }
    }

    // 2. Wide floppy tilted straw brim (3/4 view ellipse centered at 81, 68)
    const bx = 81;
    const by = 68;
    const tilt = 0.20;
    const ct = Math.cos(-tilt), st = Math.sin(-tilt);
    const rxBrim = 56, ryBrim = 21;

    // Brim bottom edge shadow lip thickness
    for (let y = 40; y <= 104; y++) {
      for (let x = 22; x <= 140; x++) {
        const px = x - bx, py = y - by;
        const lx = px * ct - py * st;
        const ly = px * st + py * ct;
        // Subtle floppy brim wave around circumference
        const ang = Math.atan2(ly, lx);
        const wave = Math.sin(ang * 2.0 + 0.5) * 2.4;
        const r = Math.hypot(lx / (rxBrim + wave), ly / ryBrim);
        if (r > 1.0) continue;

        const b = bayer[y & 3][x & 3];
        if (r > 0.935) {
          setPx(work, x, y, 2);
          continue;
        }

        // Underside rim visible along front edge vs sunlit upper brim surface
        const isUnderside = (ly > 3.5 && r > 0.62);
        // Classic woven radial + concentric straw cross-hatching!
        const radRing = Math.abs(((r * 7.5) % 1) - 0.5) < 0.11;
        const ray = Math.abs(Math.sin(ang * 14)) > 0.92;
        if (isUnderside) {
          const dens = 9.2 + (r - 0.62) * 5.0;
          setPx(work, x, y, (radRing || b < dens) ? 2 : 1);
        } else {
          let dens = 2.0 + (lx > 10 ? (lx - 10) * 0.08 : 0) + (ly > 0 ? 1.4 : 0);
          // Sunlit snowy straw highlight patch on left-front curve
          if (lx < -12 && ly < 8 && r > 0.48 && r < 0.88) dens = 0.2;
          if (radRing && b < 7.5) dens = 12;
          else if (ray && r > 0.5 && b < 5.0) dens = 10;
          setPx(work, x, y, b < dens ? 2 : 1);
        }
      }
    }

    // 3. Soft rounded woven straw crown dome perched above the brim
    const cx = 81;
    const cy = 59;
    const cRx = 32, cRy = 37;
    for (let y = 19; y <= 76; y++) {
      for (let x = 44; x <= 118; x++) {
        const px = x - cx, py = y - cy;
        const lx = px * ct - py * st;
        const ly = px * st + py * ct;
        if (ly > 4.5) continue; // bottom tucked smoothly into brim
        // Slightly squashed dome top
        const d = Math.hypot(lx / cRx, (ly + 1.5) / cRy);
        if (d > 1.0) continue;

        const b = bayer[y & 3][x & 3];
        if (d > 0.915 || Math.abs(ly - 4.0) < 1.2) {
          setPx(work, x, y, 2);
          continue;
        }

        // Fabric ribbon band hugging bottom of crown!
        if (ly > -9.5 && ly <= 4.0) {
          if (Math.abs(ly + 9.5) < 1.3 || Math.abs(ly - 3.6) < 1.3) {
            setPx(work, x, y, 2);
          } else {
            // Mid-dark sage-green fabric ribbon band with crisp white sunlit sheen left
            let dens = 8.4 + (lx / cRx) * 3.8;
            if (lx > -16 && lx < -4 && ly < -1) dens = 2.0;
            const weave = (x + y) % 5 === 0 && lx > 4;
            setPx(work, x, y, (weave || b < dens) ? 2 : 1);
          }
          continue;
        }

        // Woven straw crown dome: crisp bright sunlit left, hatched shade right
        const ring = Math.abs(((ly + 42) % 6) - 3) < 0.7;
        const cross = ((x - y + 200) % 5 === 0) && lx > 6;
        let dens = 1.6 + Math.max(0, lx / cRx) * 5.8 + (ly < -22 ? -1.4 : 0);
        if (lx < -5 && ly < -12 && d < 0.78) dens = 0.0; // crisp pure white crown highlight!
        if (ring && b < (lx > 4 ? 11 : 4.5)) dens = 14;
        setPx(work, x, y, (cross || b < dens) ? 2 : 1);
      }
    }

    // Small neat ribbon knot/fold accent tucked on right side of hat band
    for (let y = 55; y <= 67; y++) {
      for (let x = 104; x <= 115; x++) {
        const d = Math.hypot((x - 109) / 4.8, (y - 61) / 5.2);
        if (d <= 1.0) {
          setPx(work, x, y, d > 0.68 ? 2 : (y < 61 ? 1 : (bayer[y & 3][x & 3] < 9 ? 2 : 1)));
        }
      }
    }

    // Tiny subtle breeze curl ticks near fluttering cloth hem on peak gust frames
    const gust = Math.sin(phase);
    if (Math.abs(gust) > 0.55) {
      const gx = gust > 0 ? 28 : 30;
      const gy = 106;
      for (let k = 0; k < 8; k++) {
        setPx(work, gx + k, gy + Math.round(Math.sin(k * 0.7) * 1.3), 2);
      }
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sun_brim_gardening_hat_mono;
},
function(){
const coral_seahorse_drake_mono = (() => {
  // 珊瑚の角を持つ小さな海竜の幼体　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const bodyBuf = new Uint8Array(size * size);
  const work = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdTaperCap(px, py, ax, ay, ra, bx, by, rb) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return Math.sqrt(ex * ex + ey * ey) - (ra + (rb - ra) * t);
  }

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) {
      buf[yi * size + xi] = v;
    }
  }

  function drawShapeTo(target, x0, y0, x1, y1, sdfFn, shadeFn) {
    for (let y = Math.max(4, Math.floor(y0)); y <= Math.min(size - 5, Math.ceil(y1)); y++) {
      const row = y * size;
      for (let x = Math.max(4, Math.floor(x0)); x <= Math.min(size - 5, Math.ceil(x1)); x++) {
        const d = sdfFn(x, y);
        if (d <= 0) {
          target[row + x] = d > -2.5 ? 2 : shadeFn(x, y, d);
        }
      }
    }
  }

  // Precompute static coral antlers, S-curved seahorse body, snout, coiled tail & eye into bodyBuf
  const antlers = [
    [68, 41, 58, 25, 4.8, 3.2],
    [62, 32, 50, 29, 3.2, 2.2],
    [64, 30, 67, 19, 3.2, 2.2],
    [81, 40, 97, 25, 5.2, 3.4],
    [90, 32, 105, 29, 3.5, 2.2],
    [86, 29, 89, 19, 3.3, 2.3]
  ];
  drawShapeTo(bodyBuf, 44, 14, 114, 48,
    (x, y) => {
      let d = 999;
      for (const [ax, ay, bx, by2, ra, rb] of antlers) {
        const s = sdTaperCap(x, y, ax, ay, ra, bx, by2, rb);
        if (s < d) d = s;
      }
      return d;
    },
    (x, y) => {
      const b = bayer[y & 3][x & 3];
      if (y < 25 && b < 3.0) return 2;
      if (y < 24) return 1;
      const hatch = ((x + y) % 4 === 0) && y > 31;
      return (hatch || b < 6.8) ? 2 : 1;
    }
  );

  drawShapeTo(bodyBuf, 36, 36, 106, 134,
    (x, y) => {
      const dHead = Math.hypot(x - 74, y - 52) - 17.5;
      const dSnout = sdTaperCap(x, y, 63, 55, 7.6, 44, 57, 4.4);
      const dNeck = sdTaperCap(x, y, 76, 62, 11.5, 72, 78, 12.0);
      const dBody = sdTaperCap(x, y, 74, 82, 17.5, 81, 102, 14.5);
      const dTail1 = sdTaperCap(x, y, 82, 104, 11.5, 79, 120, 8.8);
      const dTail2 = sdTaperCap(x, y, 79, 120, 8.8, 63, 120, 6.8);
      const dTail3 = sdTaperCap(x, y, 63, 120, 6.8, 60, 109, 5.2);
      const dTail4 = sdTaperCap(x, y, 60, 109, 5.2, 70, 109, 4.2);
      return Math.min(dHead, dSnout, dNeck, dBody, dTail1, dTail2, dTail3, dTail4);
    },
    (x, y, d) => {
      const b = bayer[y & 3][x & 3];
      if (x < 57 && y > 51 && y < 60) {
        return y < 56 ? 1 : (b < 4.5 ? 2 : 1);
      }
      if (y > 68 && y < 109 && x < 72 && x > 55) {
        const rib = Math.abs((y % 6) - 3) < 0.9;
        return rib ? 2 : (b < 1.8 ? 2 : 1);
      }
      const innerSpiral = Math.hypot(x - 68, y - 114);
      if (innerSpiral < 3.5 && y > 106 && y < 121) return 2;

      const scale = ((Math.floor(x / 5) + Math.floor(y / 5)) % 2 === 0) && ((x % 5 === 0) || (y % 5 === 0));
      let dens = 5.4 + Math.max(0, (x - 66) * 0.22) + (y > 100 ? 1.8 : 0);
      if (x < 68 && y < 50 && d < -3.2) dens = 0.5;
      if (scale && x > 66 && y > 52 && y < 110 && b < 11.5) return 2;
      return b < dens ? 2 : 1;
    }
  );

  // Expressive glossy dark eye on left side of head with bright white catchlight dot
  const ex = 66, ey = 51;
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.0) {
        if (d > 3.6) setPx(bodyBuf, ex + dx, ey + dy, 2);
        else if (dx <= -1 && dy <= -1 && d < 2.6) setPx(bodyBuf, ex + dx, ey + dy, 1);
        else setPx(bodyBuf, ex + dx, ey + dy, 2);
      }
    }
  }

  // Track tight non-empty bounds of bodyBuf for blazing fast per-frame blit
  const bX0 = 36, bX1 = 114, bY0 = 14, bY1 = 132;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    work.fill(0);

    const bob = Math.round(Math.sin(phase) * 2.2);

    // Gentle shadow ellipse anchored beneath curled tail
    for (let y = 128; y <= 137; y++) {
      const dy = (y - 132.5) / 4.2;
      const row = y * size;
      for (let x = 52; x <= 104; x++) {
        const dx = (x - 78) / 25;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 12.0) {
          work[row + x] = 2;
        }
      }
    }

    // 1. Charming scalloped fluttering seahorse dorsal fan fin (drawn behind body)
    const flutter = Math.sin(phase * 3) * 2.2;
    const finAx = 86, finAy = 74 + bob;
    drawShapeTo(work, 82, 57 + bob, 118, 95 + bob,
      (x, y) => {
        const d1 = sdTaperCap(x, y, finAx, finAy - 3, 5.2, 102 + flutter * 0.6, 65 + bob, 5.4);
        const d2 = sdTaperCap(x, y, finAx, finAy + 3, 6.0, 106 + flutter * 0.7, 74 + bob, 5.8);
        const d3 = sdTaperCap(x, y, finAx, finAy + 9, 5.4, 102 + flutter * 0.5, 84 + bob, 4.8);
        return Math.min(d1, d2, d3);
      },
      (x, y) => {
        const ang = Math.atan2(y - (finAy + 3), x - finAx);
        const ray = Math.abs(Math.sin(ang * 8.5)) < 0.16;
        return ray ? 2 : (bayer[y & 3][x & 3] < 2.5 ? 2 : 1);
      }
    );

    // 2. Blit precomputed seahorse body shifted by vertical bob
    for (let y = bY0; y <= bY1; y++) {
      const dstY = y + bob;
      if (dstY < 4 || dstY >= size - 4) continue;
      const srcRow = y * size;
      const dstRow = dstY * size;
      for (let x = bX0; x <= bX1; x++) {
        const v = bodyBuf[srcRow + x];
        if (v !== 0) work[dstRow + x] = v;
      }
    }

    // 3. Rising crisp 1-bit bubbles puffed from snout tip
    for (let i = 0; i < 3; i++) {
      const life = ((phase / (Math.PI * 2)) + i * 0.33) % 1;
      const bx = 38 - life * 10 + Math.sin(life * Math.PI * 2.5 + i) * 3.0;
      const bbY = 51 + bob - life * 32;
      const r = 2.6 + (1 - Math.abs(life - 0.5) * 1.4) * 2.4;
      if (bbY > 15 && bbY < 62) {
        const ir = Math.ceil(r);
        for (let dy = -ir; dy <= ir; dy++) {
          for (let dx = -ir; dx <= ir; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) {
              setPx(work, bx + dx, bbY + dy, d > r - 1.5 ? 2 : 1);
            }
          }
        }
      }
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return coral_seahorse_drake_mono;
},
function(){
const double_reed_oboe_case_mono = (() => {
  // 赤い糸で巻かれたオーボエのリード　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const work = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) {
      buf[yi * size + xi] = v;
    }
  }

  function drawSparkle(buf, cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(buf, cx + i, cy, 2);
      setPx(buf, cx, cy + i, 2);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      setPx(buf, cx + i, cy, 1);
      setPx(buf, cx, cy + i, 1);
    }
    setPx(buf, cx, cy, 1);
  }

  // Diagonal axis: from bottom-left cork bore (31, 125) to upper-right reed blade tip (125, 31)
  const ax = 30, ay = 126;
  const bx = 125, by = 31;
  const dx = bx - ax, dy = by - ay;
  const len = Math.sqrt(dx * dx + dy * dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux; // perpendicular vector pointing upper-left (+)

  const sparkles = [
    [118, 22, 0],
    [132, 42, 16],
    [98, 29, 32]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    work.fill(0);

    // Subtle soft diagonal ground shadow underneath lower cork cylinder
    for (let y = 126; y <= 137; y++) {
      const dyS = (y - 131.5) / 4.8;
      for (let x = 22; x <= 68; x++) {
        const dxS = (x - 42) / 22;
        const d2 = dxS * dxS + dyS * dyS;
        if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 12.0) {
          setPx(work, x, y, 2);
        }
      }
    }

    // Fine rapid trembling vibration ONLY on the thin cane blade tip!
    const vib = Math.sin(phase * 6) * 1.45;

    for (let y = 18; y <= 136; y++) {
      const row = y * size;
      for (let x = 18; x <= 138; x++) {
        const rx = x - ax, ry = y - ay;
        const u = (rx * ux + ry * uy) / len; // 0 = cork base, 1 = cane tip
        if (u < -0.04 || u > 1.04) continue;

        let v = rx * nx + ry * ny; // perpendicular distance across reed width
        // Apply fine vibration offset smoothly over the delicate upper cane blade section!
        if (u > 0.62) {
          const flex = (u - 0.62) / 0.38;
          v -= vib * flex * flex;
        }

        // Profile half-width along reed length
        let hw = 0;
        if (u < 0.0) {
          // Rounded elliptical cork base cap
          if (Math.hypot((u / 0.038), v / 9.2) > 1.0) continue;
          hw = 9.2;
        } else if (u < 0.42) {
          // Cork staple cylinder (slightly thicker)
          hw = 9.4 + (u * 2.0);
        } else if (u < 0.66) {
          // Tightly wound red thread collar!
          hw = 10.6 + Math.sin(((u - 0.42) / 0.24) * Math.PI) * 1.8;
        } else if (u <= 1.0) {
          // Flaring delicate double cane blades!
          const w = (u - 0.66) / 0.34;
          hw = 9.8 + w * 7.8;
        } else {
          continue;
        }

        if (Math.abs(v) > hw) continue;
        const b = bayer[y & 3][x & 3];

        // Crisp 2.6px black woodcut outer outline
        const dSide = hw - Math.abs(v);
        if (dSide < 2.5 || (u < 0.0 && Math.hypot((u / 0.038), v / 9.2) > 0.72) || (u > 0.98)) {
          work[row + x] = 2;
          continue;
        }

        // Bottom circular bore dark hollow opening
        if (u < 0.04 && Math.abs(v) < 5.0) {
          work[row + x] = (Math.abs(v) < 2.8) ? 2 : (b < 11 ? 2 : 1);
          continue;
        }

        // Section separators (crisp horizontal rings between cork, thread, and cane!)
        if (Math.abs(u - 0.42) < 0.015 || Math.abs(u - 0.66) < 0.015) {
          work[row + x] = 2;
          continue;
        }

        if (u < 0.42) {
          // 1. Cork staple tube: rich organic stippled cork woodcut texture + sunlit top ridge!
          let dens = 4.6 + (v < -1 ? 4.2 : (v > 3 ? -2.2 : 0));
          if (v > 3.5 && v < 6.5) dens = 1.0;
          const pore = hash2(Math.floor(x / 2), Math.floor(y / 2)) > 0.84;
          const bigPore = hash2(x, y) > 0.93;
          if (pore && b < 11.5) dens += 4.5;
          if (bigPore && v < 2) dens = 15;
          work[row + x] = b < dens ? 2 : 1;
        } else if (u < 0.66) {
          // 2. Red thread binding collar: tight parallel wrapping ridges + rich shaded cross!
          const wrap = Math.sin((u - 0.42) * 145);
          let dens = 7.6 + (v < -1 ? 3.8 : (v > 3.5 ? -3.0 : 0));
          if (wrap > 0.45) dens += 3.5;
          else if (wrap < -0.55) dens -= 2.2;
          // Crisp shiny thread highlight strip along upper-left curve
          if (v > 2.2 && v < 5.2 && wrap < 0.25) {
            work[row + x] = 1;
          } else {
            work[row + x] = b < dens ? 2 : 1;
          }
        } else {
          // 3. Double cane blades: crisp snowy ivory paper + delicate longitudinal cane grain!
          const grain = Math.abs(Math.sin(v * 1.45)) > 0.86;
          let dens = 0.6 + (v < -2 ? 4.2 : (v > 4 ? -0.4 : 0));
          // Subtle center blade bevel ridge line
          if (Math.abs(v) < 0.9 && u > 0.72) dens += 2.6;
          // Crisp dark shaved tip edge shading
          if (u > 0.92 && v < 0) dens += 3.2;
          if (grain && u > 0.70 && u < 0.95 && v < 2) dens += 5.5;
          work[row + x] = b < dens ? 2 : 1;
        }
      }
    }

    // Crisp trembling sound-wave arc ticks flanking the vibrating cane tip!
    const tipX = bx + nx * vib;
    const tipY = by + ny * vib;
    const pulseWave = Math.abs(Math.sin(phase * 3));
    if (pulseWave > 0.35) {
      for (const side of [-1, 1]) {
        for (let k = -4; k <= 4; k++) {
          const arcX = Math.round(tipX + nx * side * (22 + pulseWave * 2) + ux * (k * 1.3 - 5));
          const arcY = Math.round(tipY + ny * side * (22 + pulseWave * 2) + uy * (k * 1.3 - 5));
          if (arcX >= 6 && arcX < size - 6 && arcY >= 6 && arcY < size - 6 && Math.abs(k) < 4) {
            setPx(work, arcX, arcY, 2);
          }
        }
      }
    }

    // Clear 4-point sparkles dancing around the singing reed tip
    for (const [sx, sy, off] of sparkles) {
      const local = (t - off + 48) % 48;
      if (local < 12) {
        const p = local < 6 ? local / 6 : (12 - local) / 6;
        const r = Math.round(p * 4.5);
        if (r >= 2) drawSparkle(work, sx, sy, r);
      }
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return double_reed_oboe_case_mono;
},
function(){
const regal_blue_tang_fish_mono = (() => {
  // 鮮やかな青と黄のナンヨウハギ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const work = new Uint8Array(size * size);

  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdTaperCap(px, py, ax, ay, ra, bx, by, rb) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return Math.sqrt(ex * ex + ey * ey) - (ra + (rb - ra) * t);
  }

  function setPx(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) {
      buf[yi * size + xi] = v;
    }
  }

  function drawShape(x0, y0, x1, y1, sdfFn, shadeFn) {
    for (let y = Math.max(4, Math.floor(y0)); y <= Math.min(size - 5, Math.ceil(y1)); y++) {
      const row = y * size;
      for (let x = Math.max(4, Math.floor(x0)); x <= Math.min(size - 5, Math.ceil(x1)); x++) {
        const d = sdfFn(x, y);
        if (d <= 0) {
          work[row + x] = d > -2.5 ? 2 : shadeFn(x, y, d);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    work.fill(0);

    const bob = Math.sin(phase) * 2.4;
    const cy = 78 + bob;
    const wag = Math.sin(phase * 2) * 5.0;

    for (let y = 128; y <= 137; y++) {
      const dy = (y - 132.5) / 4.2;
      for (let x = 36; x <= 116; x++) {
        const dx = (x - 75) / 38;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0 && bayer[y & 3][x & 3] < (1 - d2) * 10.5) {
          setPx(work, x, y, 2);
        }
      }
    }

    const tailAx = 102, tailAy = cy + 2;
    const tailBx = 138, tailByTop = cy - 23 + wag * 0.85;
    const tailByBot = cy + 25 + wag * 0.85;
    for (let y = Math.floor(Math.min(tailByTop, tailAy) - 4); y <= Math.ceil(Math.max(tailByBot, tailAy) + 4); y++) {
      for (let x = tailAx - 4; x <= tailBx + 2; x++) {
        const u = (x - tailAx) / (tailBx - tailAx);
        if (u < 0 || u > 1.0) continue;
        const topY = tailAy + (tailByTop - tailAy) * u;
        const botY = tailAy + (tailByBot - tailAy) * u;
        if (y < topY || y > botY) continue;
        const dTop = y - topY;
        const dBot = botY - y;
        const dEnd = tailBx - x;
        const vNorm = (y - topY) / Math.max(1, botY - topY);

        if (dTop < 3.4 || dBot < 3.4 || dEnd < 2.3) {
          setPx(work, x, y, 2);
        } else {
          const ray = Math.abs(Math.sin((vNorm - 0.5) * 15)) < 0.13;
          const b = bayer[y & 3][x & 3];
          setPx(work, x, y, (ray && u > 0.25 && b < 8.5) ? 2 : (b < 0.7 ? 2 : 1));
        }
      }
    }

    drawShape(19, cy - 42, 114, cy + 40,
      (x, y) => {
        const dOval = (Math.hypot((x - 67) / 42.0, (y - cy) / 31.0) - 1.0) * 31.0;
        const dSnout = sdTaperCap(x, y, 42, cy + 3, 15.0, 23, cy + 6, 5.5);
        const dDorsal = sdTaperCap(x, y, 50, cy - 23, 8.8, 92, cy - 23, 7.6);
        const dAnal = sdTaperCap(x, y, 60, cy + 23, 8.2, 94, cy + 22, 7.2);
        const dPed = sdTaperCap(x, y, 94, cy + 1, 10.5, 108, cy + 2, 7.0);
        return Math.min(dOval, dSnout, dDorsal, dAnal, dPed);
      },
      (x, y, d) => {
        const b = bayer[y & 3][x & 3];
        const rx = x - 68;
        const ry = y - cy;

        const dBand = Math.abs(ry + 16.5 - Math.sin(rx * 0.05) * 2.5);
        const inUpperArc = dBand < 6.0 && rx > -28 && rx < 32;
        const inTailStem = Math.hypot((rx - 22) / 11.5, (ry + 2) / 13.5) < 1.0;
        const inEyeSweep = Math.hypot((rx + 22) / 11.0, (ry + 8) / 8.5) < 1.0;
        const inOvalCutout = Math.hypot((rx - 1) / 18.0, (ry + 1) / 11.0) < 1.0;

        const inPalette = (inUpperArc || inTailStem || inEyeSweep) && !inOvalCutout;
        const onDorsalTrim = ry < -25.5;
        const onAnalTrim = ry > 24.5;

        if (onDorsalTrim || onAnalTrim) {
          const ray = (x % 5 === 0);
          return (ray && b < 8.5) ? 2 : (b < 2.0 ? 2 : 1);
        }

        if (inPalette && !(rx > 34 && ry > -6)) {
          const sheen = ((x + y) % 8 === 0) && ry < -10 && rx < 12 && b < 4.0;
          return sheen ? 1 : 2;
        }

        let dens = 4.4 + (ry / 31.0) * 2.6;
        if (inOvalCutout) {
          dens = 2.0 + (ry + 11) * 0.14;
          if (rx < -2 && ry < -1 && d < -3.0) dens = 0.0;
        }
        if (rx < -24 && ry > -2 && ry < 14) dens -= 1.6;
        const gillD = Math.abs(Math.hypot(x - 53, y - (cy + 3)) - 13.5);
        if (gillD < 1.2 && x < 46 && y > cy - 8 && y < cy + 16) return 2;

        return b < dens ? 2 : 1;
      }
    );

    const pFlap = Math.sin(phase * 3) * 3.0;
    drawShape(46, cy + 4, 70, cy + 25,
      (x, y) => sdTaperCap(x, y, 51, cy + 10, 4.0, 63 + pFlap * 0.5, cy + 16 + pFlap * 0.4, 6.0),
      (x, y) => {
        const b = bayer[y & 3][x & 3];
        return ((x - y + 200) % 4 === 0 && b < 7) ? 2 : (b < 1.0 ? 2 : 1);
      }
    );

    const ex = 40, ey = cy - 4;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.2) {
          if (d > 3.6) setPx(work, ex + dx, ey + dy, 2);
          else if (dx <= -1 && dy <= -1 && d < 2.3) setPx(work, ex + dx, ey + dy, 1);
          else setPx(work, ex + dx, ey + dy, 2);
        }
      }
    }

    setPx(work, 21, cy + 8, 2);
    setPx(work, 22, cy + 8, 2);
    setPx(work, 23, cy + 7, 2);

    for (let i = 0; i < 3; i++) {
      const life = ((phase / (Math.PI * 2)) + i * 0.33) % 1;
      const bx = 21 - Math.sin(life * Math.PI * 2 + i) * 3.0;
      const byB = cy - 4 - life * 38;
      const r = 2.0 + (1 - Math.abs(life - 0.5) * 1.3) * 2.2;
      if (byB > 18 && byB < cy + 4) {
        const ir = Math.ceil(r);
        for (let dy = -ir; dy <= ir; dy++) {
          for (let dx = -ir; dx <= ir; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) {
              setPx(work, bx + dx, byB + dy, d > r - 1.4 ? 2 : 1);
            }
          }
        }
      }
    }

    for (let i = 0; i < work.length; i++) {
      const v = work[i];
      data[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return regal_blue_tang_fish_mono;
}
]);
