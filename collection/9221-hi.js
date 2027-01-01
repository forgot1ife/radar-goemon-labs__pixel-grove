window.pixelBatch("9221-hi",[
function(){
const fx_sweat_drop_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const dirty = new Int32Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  const BAYER = Float32Array.from(
    [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],
    (v) => (v + 0.5) / 16
  );
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const waterRamp = [
    hex("#0e326e"),
    hex("#164b98"),
    hex("#1d68bc"),
    hex("#2b8be0"),
    hex("#44a9f4"),
    hex("#6bc5fc"),
    hex("#98ddff"),
    hex("#c8f1ff"),
    hex("#eafaff"),
    hex("#ffffff")
  ];
  const outDeep = hex("#10224a");
  const outMid = hex("#1d4580");
  const outLit = hex("#3878b8");
  const trailA = hex("#a8e4ff");
  const trailB = hex("#58b6f2");
  const trailOut = hex("#1a4985");
  const rippleD = hex("#184f96");
  const rippleM = hex("#3d9de8");
  const rippleL = hex("#b4ecff");
  const sparkW = hex("#ffffff");
  const sparkC = hex("#9de6ff");
  const sparkO = hex("#1e5ea8");

  const RAMP_MAX = waterRamp.length - 1;

  // Precomputed half-width profile for the tilted teardrop shape:
  // narrow pointed tip at u=-1, plump round belly near u=0.45.
  const W_STEPS = 512;
  const W_LUT = new Float32Array(W_STEPS + 1);
  for (let i = 0; i <= W_STEPS; i++) {
    const t = i / W_STEPS;
    const tail = t > 0.72 ? (t - 0.72) / 0.28 : 0;
    const cap = Math.sqrt(Math.max(0, 1.0 - tail * tail));
    const width = Math.pow(t, 0.92) * cap;
    const belly = t <= 0.72 ? Math.pow(t / 0.72, 1.18) * 0.98 : cap * 0.98;
    W_LUT[i] = Math.max(0.001, belly * 0.99 + width * 0.01);
  }

  function renderDrop(cx, cy, len, rad, angle, squash, sparklePhase) {
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const sxLen = len * (1 + squash * 0.09);
    const sxRad = rad * (1 - squash * 0.07);
    const invLen = 1 / sxLen;
    const invRad = 1 / sxRad;
    const hx = Math.abs(sxLen * ca) + Math.abs(sxRad * sa);
    const hy = Math.abs(sxLen * sa) + Math.abs(sxRad * ca);
    const xMin = Math.max(3, Math.floor(cx - hx - 1));
    const xMax = Math.min(N - 4, Math.ceil(cx + hx + 1));
    const y0 = Math.max(3, Math.floor(cy - hy - 1));
    const y1 = Math.min(N - 4, Math.ceil(cy + hy + 1));
    const invCa = Math.abs(ca) > 1e-4 ? 1 / ca : 1e4;
    const invSa = Math.abs(sa) > 1e-4 ? 1 / sa : 1e4;
    const spBase = sparklePhase * Math.PI * 2;
    const sinSp = Math.sin(spBase);
    const cosSp = Math.cos(spBase);
    const dcx = 1 / (sxLen * 0.9);
    const r0 = cy + rad * 0.35;
    const c0 = cx + len * 0.2;
    const rLit = cy - rad * 0.2;
    const rDeep = cy + rad * 0.55;
    const duDx = ca * invLen;
    const dvDx = -sa * invRad;

    let dirtyLen = 0;

    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      // Intersect |dx*ca + dy*sa| <= sxLen and |-dx*sa + dy*ca| <= sxRad
      const a0 = (-sxLen - dy * sa) * invCa;
      const a1 = (sxLen - dy * sa) * invCa;
      const b0 = (dy * ca - sxRad) * invSa;
      const b1 = (dy * ca + sxRad) * invSa;
      const lo = Math.max(a0 < a1 ? a0 : a1, b0 < b1 ? b0 : b1);
      const hi = Math.min(a0 > a1 ? a0 : a1, b0 > b1 ? b0 : b1);
      const rx0 = Math.max(xMin, Math.floor(cx + lo));
      const rx1 = Math.min(xMax, Math.ceil(cx + hi));
      if (rx0 > rx1) continue;

      const row = y * N;
      const bayerRow = (y & 3) * 4;
      let u = ((rx0 - cx) * ca + dy * sa) * invLen;
      let v = (-(rx0 - cx) * sa + dy * ca) * invRad;

      for (let x = rx0; x <= rx1; x++, u += duDx, v += dvDx) {
        if (u < -1.0 || u > 1.0) continue;
        const w = W_LUT[((u + 1.0) * 0.5 * W_STEPS + 0.5) | 0];
        const av = v < 0 ? -v : v;
        if (av > w) continue;
        const d = av / w;

        const nz = Math.sqrt(Math.max(0.02, 1.0 - d * d));
        const nx = (v * 0.28 + u * 0.45) * 0.85;
        const ny = v * 0.88 - u * 0.22;

        // Refracted glass shading: dark upper core, bright caustic glow in lower belly
        let val = 0.56 - ny * 0.22 - nx * 0.14 + nz * 0.14;
        if (u < 0.05 && d < 0.82) val -= 0.14 * (0.05 - u);
        if (ny < -0.15 && u > -0.25 && d < 0.72) val -= 0.22 * (1 - Math.abs(u - 0.35));

        const cdu = (u - 0.48) * 1.1;
        const cdv = (v - 0.34) * 1.35;
        const cDistSq = cdu * cdu + cdv * cdv;
        if (cDistSq < 0.3136) {
          val += (1 - Math.sqrt(cDistSq) / 0.56) * 0.42;
        }
        if (d > 0.78 && u > 0.05) val -= (d - 0.78) * 1.5;
        if (d > 0.84 && v > 0.3) val -= 0.12;
        if (d > 0.74 && d < 0.94 && v < -0.2 && u < 0.2) val += 0.16;

        // Soft curved glossy specular highlight on upper-left plump curve
        if (u > -0.18 && u < 0.62 && v < 0.02) {
          const sau = (u - 0.12) * 1.85;
          const sav = (v + 0.34) * 2.15;
          const spASq = sau * sau + sav * sav;
          const glint = (sinSp * Math.cos(u * 2.0) + cosSp * Math.sin(u * 2.0)) * 0.05;
          const lim = 0.36 + glint;
          if (spASq < lim * lim) {
            val = spASq < 0.0441 ? 1.0 : 0.88;
          } else {
            const sbu = (u - 0.45) * 2.6;
            const sbv = (v + 0.18) * 3.1;
            if (sbu * sbu + sbv * sbv < 0.0676) val = 0.97;
          }
        }
        if (u > 0.52 && u < 0.64 && v > 0.40 && v < 0.52) {
          const scu = (u - 0.58) * 3.2;
          const scv = (v - 0.46) * 3.2;
          if (scu * scu + scv * scv < 0.0289) val = 0.95;
        }

        // Faint crisp inner refraction streak
        if (v > 0.05 && u > 0.08 && u < 0.78) {
          const ar = Math.sqrt((u - 0.32) * (u - 0.32) + (v * 0.95) * (v * 0.95));
          if (ar > 0.465 && ar < 0.575) val += 0.18;
        }

        if (val < 0.92 && cDistSq < 0.25 && hash(x, y) > 0.965) val += 0.11;

        const idx = row + x;
        const dd = (BAYER[bayerRow + (x & 3)] - 0.5) * 0.55;
        const ri = Math.floor(val * RAMP_MAX + dd);
        layer[idx] = waterRamp[ri < 0 ? 0 : ri > RAMP_MAX ? RAMP_MAX : ri];
        mask[idx] = 1;
        dirty[dirtyLen++] = idx;
      }
    }

    if (!dirtyLen || dcx < 0) return;

    // Write fill + selective colored outline strictly around painted pixels
    for (let i = 0; i < dirtyLen; i++) {
      const idx = dirty[i];
      out[idx] = layer[idx];
    }
    for (let i = 0; i < dirtyLen; i++) {
      const idx = dirty[i];
      const n0 = idx - 1, n1 = idx + 1, n2 = idx - N, n3 = idx + N;
      if (!mask[n0]) {
        const y = (n0 / N) | 0, x = n0 - y * N;
        if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) {
          out[n0] = y > r0 || x > c0 ? outDeep : (y < rLit ? outLit : outMid);
        }
      }
      if (!mask[n1]) {
        const y = (n1 / N) | 0, x = n1 - y * N;
        if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) {
          out[n1] = y > r0 || x > c0 ? outDeep : (y < rLit ? outLit : outMid);
        }
      }
      if (!mask[n2]) {
        const y = (n2 / N) | 0, x = n2 - y * N;
        if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) {
          out[n2] = y > r0 || x > c0 ? outDeep : (y < rLit ? outLit : outMid);
        }
      }
      if (!mask[n3]) {
        const y = (n3 / N) | 0, x = n3 - y * N;
        if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) {
          out[n3] = y > r0 || x > c0 ? outDeep : (y < rLit ? outLit : outMid);
        }
      }
      // Corner pixel matching original bottom-right diagonal hit2 check
      const dr = idx + N + 1;
      const dy2 = (dr / N) | 0, dx2 = dr - dy2 * N;
      if (dy2 > rDeep && (dy2 > cy + 2 || dx2 > cx + 4) && dy2 <= N - 3 && dx2 >= 2 && dx2 <= N - 3 && !mask[dr] && !mask[dr + N]) {
        if (!mask[dr - 1] && !mask[dr + 1] && !mask[dr - N]) out[dr] = outDeep;
      }
    }
    for (let i = 0; i < dirtyLen; i++) {
      const idx = dirty[i];
      layer[idx] = 0;
      mask[idx] = 0;
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) out[y * N + x] = c;
  }

  function drawTrail(x0, y0, x1, y1, thick) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const x = Math.round(x0 + (x1 - x0) * s);
      const y = Math.round(y0 + (y1 - y0) * s);
      const r = Math.max(0, Math.round(thick * s));
      const rInSq = (r * 0.55) * (r * 0.55);
      const rFillSq = (r + 0.2) * (r + 0.2);
      const rOutSq = (r + 1.15) * (r + 1.15);
      for (let oy = -r - 1; oy <= r + 1; oy++) {
        for (let ox = -r - 1; ox <= r + 1; ox++) {
          const dSq = ox * ox + oy * oy;
          if (dSq <= rFillSq) {
            putPx(x + ox, y + oy, dSq < rInSq ? trailA : trailB);
          } else if (dSq <= rOutSq) {
            const px = x + ox, py = y + oy;
            if (px >= 3 && py >= 3 && px <= N - 4 && py <= N - 4) {
              const p = py * N + px;
              if (!out[p]) out[p] = trailOut;
            }
          }
        }
      }
    }
  }

  function drawRippleRing(cx, cy, rx, ry, thickness, bright) {
    const x0 = Math.max(4, Math.floor(cx - rx - thickness - 2));
    const x1 = Math.min(N - 5, Math.ceil(cx + rx + thickness + 2));
    const y0 = Math.max(4, Math.floor(cy - ry - thickness - 2));
    const y1 = Math.min(N - 5, Math.ceil(cy + ry + thickness + 2));
    const invRx = 1 / rx, invRy = 1 / ry;
    const band = thickness / Math.min(rx, ry);
    const bandOut = band * 0.9;
    const bandIn = band * 0.42;
    const loSq = Math.max(0, 1 - bandOut) * Math.max(0, 1 - bandOut);
    const hiSq = (1 + bandOut) * (1 + bandOut);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) * invRy;
      const nySq = ny * ny;
      const topLit = y < cy;
      const row = y * N;
      const bayerRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) * invRx;
        const dSq = nx * nx + nySq;
        if (dSq < loSq || dSq > hiSq) continue;
        const idx = row + x;
        if (out[idx]) continue;
        const edge = Math.abs(Math.sqrt(dSq) - 1.0);
        if (edge < bandOut) {
          const col = edge < bandIn ? (bright && topLit ? rippleL : rippleM) : rippleD;
          if (bright || BAYER[bayerRow + (x & 3)] > 0.32) out[idx] = col;
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    cx = Math.round(cx);
    cy = Math.round(cy);
    // Soft diamond outline first
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const adx = Math.abs(dx), ady = Math.abs(dy);
        const arm = adx <= 1 || ady <= 1;
        const inner = adx + ady <= Math.max(2, Math.floor(r * 0.55));
        if ((arm && adx + ady <= r + 1) || inner) {
          const idx = (cy + dy) * N + (cx + dx);
          if (cx + dx >= 3 && cy + dy >= 3 && cx + dx <= N - 4 && cy + dy <= N - 4 && !out[idx]) {
            out[idx] = sparkO;
          }
        }
      }
    }
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) < r * 0.55 ? sparkW : sparkC;
      putPx(cx + i, cy, col);
      putPx(cx, cy + i, col);
    }
    const core = Math.max(1, Math.floor(r * 0.3));
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= core) {
          putPx(cx + dx, cy + dy, sparkW);
        }
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Gentle diagonal drop slide & loop pulse
    const bob = Math.sin(ph) * 4.5;
    const bobSmall = Math.sin(ph - 1.1) * 5.2;
    const bobTiny = Math.sin(ph - 2.1) * 3.8;

    // Bottom concentric water ripple rings (anchored comfortably inside canvas)
    const rPhase = t;
    const rx1 = 15 + Math.sin(ph) * 3;
    const ry1 = 5.5 + Math.sin(ph) * 1.1;
    drawRippleRing(109, 139, rx1 * 1.38, ry1 * 1.38, 1.5, rPhase < 0.72);
    drawRippleRing(109, 139, rx1 * 0.76, ry1 * 0.76, 1.7, true);
    drawRippleRing(109, 139, 5 + (rPhase * 6) % 5, 2 + (rPhase * 2) % 2, 1.2, true);

    // Secondary trailing water streaks angled diagonally along fall vector
    drawTrail(23, 21 + bobTiny * 0.4, 34, 34 + bobTiny * 0.4, 1.7);
    drawTrail(59, 27 + bob * 0.25, 76, 46 + bob * 0.25, 2.0);
    drawTrail(32, 68 + bobSmall * 0.35, 45, 83 + bobSmall * 0.35, 1.8);

    // Tiny trailing droplet (top-left)
    renderDrop(39, 39 + bobTiny, 16, 8.2, 0.96, Math.sin(ph - 1.8) * 0.6, t);
    // Medium left-lower droplet
    renderDrop(54, 96 + bobSmall, 26, 14.5, 0.88, Math.sin(ph - 0.9) * 0.7, t + 0.33);
    // Hero large crystal sweat drop (center-right)
    renderDrop(102, 76 + bob, 47, 27.5, 0.98, Math.cos(ph) * 0.65, t + 0.66);

    // Tiny micro bead droplets hovering around main drop
    const mb = Math.round(Math.sin(ph + 0.8) * 3);
    renderDrop(74, 121 + mb, 7.5, 4.8, 0.92, 0, t);

    // Crisp twinkling pixel diamond sparkles
    const s1 = 4 + Math.sin(ph) * 4.5;
    const s2 = 3.5 + Math.sin(ph + 2.1) * 4.0;
    const s3 = 3 + Math.sin(ph + 4.2) * 3.8;
    const s4 = 2.5 + Math.sin(ph + 1.0) * 3.0;
    drawSparkle(91, 25, s1);
    drawSparkle(128, 114, s2);
    drawSparkle(24, 94, s3);
    drawSparkle(68, 51, s4);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_sweat_drop_hi;
},
function(){
const fx_question_pop_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  // Pre-rendered static speech bubble layer
  const bubbleBuf = new Uint32Array(N * N);
  const bubbleMask = new Uint8Array(N * N);
  // Pre-rendered 3D question mark layer (centered at 82, 74)
  const qBuf = new Uint32Array(N * N);
  const qMask = new Uint8Array(N * N);
  const qShade = new Float32Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }

  const bubRamp = [
    hex("#6b83b5"),
    hex("#8fa6d4"),
    hex("#b5c6e8"),
    hex("#d2ddf5"),
    hex("#e5ecfc"),
    hex("#f2f6ff"),
    hex("#fafcff"),
    hex("#ffffff")
  ];
  const bubOutD = hex("#1b2548");
  const bubOutM = hex("#2d3f70");
  const bubOutL = hex("#4d68a2");
  const bubShadow = hex("#99b0db");
  const bubShadowDeep = hex("#7a93c4");

  const qRamp = [
    hex("#0b2868"),
    hex("#13429a"),
    hex("#1a60c8"),
    hex("#2682ee"),
    hex("#44a6ff"),
    hex("#72c4ff"),
    hex("#a8e0ff"),
    hex("#e0f6ff"),
    hex("#ffffff")
  ];
  const qOutD = hex("#091940");
  const qOutM = hex("#153576");

  const goldC = hex("#ffe054");
  const goldL = hex("#fff9cc");
  const goldO = hex("#b06214");

  function pick(ramp, v, x, y, dAmt) {
    const d = (bayer4(x, y) - 0.5) * dAmt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  function triSigned(px, py, ax, ay, bx, by, cx, cy) {
    function s(x1, y1, x2, y2, x3, y3) {
      return (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
    }
    const d1 = s(px, py, ax, ay, bx, by);
    const d2 = s(px, py, bx, by, cx, cy);
    const d3 = s(px, py, cx, cy, ax, ay);
    const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
    const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
    return !(hasNeg && hasPos);
  }

  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Build speech bubble base once
  (function buildBubble() {
    const cx = 82, cy = 76, rx = 57, ry = 51;
    for (let y = 12; y < N - 12; y++) {
      for (let x = 12; x < N - 12; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const inOval = u * u + v * v <= 1.0;
        const inTail = triSigned(x, y, 42, 108, 68, 122, 26, 138);
        if (!inOval && !inTail) continue;
        const idx = y * N + x;
        bubbleMask[idx] = 1;

        // Pillowy 3D lighting from top-left
        const dSq = Math.min(0.98, u * u + v * v);
        const nz = Math.sqrt(1 - dSq);
        let light = 0.44 + 0.56 * (-0.34 * u - 0.52 * v + 0.62 * nz);
        if (inTail && !inOval) {
          // Shaded curved underside of tail
          const dt = clamp((y - 110) / 28, 0, 1);
          light = 0.62 - dt * 0.46 + (x - 44) * -0.008;
        }
        // Subtle crisp crescent shadow near bottom-right rim
        if (inOval && dSq > 0.70 && (u > 0.0 || v > 0.25)) {
          light -= (dSq - 0.70) * 1.15;
        }
        // Glossy top-left sheen pill
        if (inOval && Math.hypot((u + 0.38) * 1.45, (v + 0.46) * 2.2) < 0.34) {
          light = 1.0;
        }
        // Clean warm-white specular arc near top bevel
        if (inOval && dSq > 0.74 && dSq < 0.90 && v < -0.35 && u < 0.25) {
          light = 0.98;
        }
        bubbleBuf[idx] = pick(bubRamp, light, x, y, 0.5);
      }
    }
    // Crisp selective outer contour (thicker on lower shaded side)
    const tmp = new Uint32Array(bubbleBuf);
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const idx = y * N + x;
        if (bubbleMask[idx]) continue;
        const n4 = bubbleMask[idx - 1] || bubbleMask[idx + 1] || bubbleMask[idx - N] || bubbleMask[idx + N];
        const nDiag = (y > 90) && (bubbleMask[idx - N - 1] || bubbleMask[idx - N] || bubbleMask[idx - 1] || bubbleMask[idx - N + 1]);
        if (n4) {
          tmp[idx] = y > 96 || x > 120 ? bubOutD : (y < 42 ? bubOutL : bubOutM);
        } else if (nDiag && y > 100 && !bubbleMask[idx + N]) {
          tmp[idx] = bubOutD;
        }
      }
    }
    bubbleBuf.set(tmp);
  })();

  // Sculpted chunky 3D question mark SDF
  function qSDF(px, py) {
    // Center around (82, 74)
    const x = px - 82;
    const y = py - 74;
    // Upper curled arch: thick playful swept curve
    const aCx = 0, aCy = -14, aR = 19.5;
    const ang = Math.atan2(y - aCy, x - aCx);
    let dArch = 999;
    // Arc from left (-PI*0.98) over top to right-lower (PI*0.34)
    if (ang <= Math.PI * 0.36 || ang >= -Math.PI * 0.98) {
      const clamped = (ang > Math.PI * 0.36 && ang < Math.PI * 0.85) ? Math.PI * 0.36
        : (ang >= Math.PI * 0.85) ? -Math.PI * 0.98 : ang;
      const sx = aCx + Math.cos(clamped) * aR;
      const sy = aCy + Math.sin(clamped) * aR;
      // Slightly plumper curl at right apex
      const rThick = clamped > -0.6 ? 10.5 : (clamped < -2.3 ? 8.8 : 9.8);
      dArch = Math.hypot(x - sx, y - sy) - rThick;
    }
    // Rounded curl bulb on left start of hook
    const dBulb = Math.hypot(x + 19.5, y + 12.5) - 9.4;
    // Curved neck sweeping down to central stem
    const dNeck1 = segDist(x, y, 16, -3, 2.5, 8) - 9.6;
    const dStem = segDist(x, y, 2.5, 8, 1.5, 16) - 8.6;
    // Round dot at bottom
    const dDot = Math.hypot(x - 1.5, y - 35.5) - 9.6;
    return Math.min(dArch, dBulb, dNeck1, dStem, dDot);
  }

  // Build beveled 3D question mark layer
  (function buildQuestion() {
    for (let y = 22; y < 130; y++) {
      for (let x = 42; x < 126; x++) {
        const d = qSDF(x, y);
        if (d > 0) continue;
        const idx = y * N + x;
        qMask[idx] = 1;
        // Estimate gradient for rich metallic/glossy bevel shading
        const gx = qSDF(x + 1, y) - qSDF(x - 1, y);
        const gy = qSDF(x, y + 1) - qSDF(x, y - 1);
        const gl = Math.hypot(gx, gy) || 1;
        const bevel = clamp(-d / 6.5, 0, 1);
        const nx = (gx / gl) * (1 - bevel * 0.65);
        const ny = (gy / gl) * (1 - bevel * 0.65);
        const nz = Math.sqrt(Math.max(0.1, 1 - nx * nx - ny * ny));
        let val = 0.42 + 0.56 * (-0.36 * nx - 0.50 * ny + 0.62 * nz);
        // Stronger crown light along upper half of curve
        val += clamp((74 - y) / 90, -0.18, 0.20);
        // Sharp glossy crescent near upper-left bevel
        if (d < -1.8 && d > -5.2 && ny < -0.25 && nx < 0.15) val += 0.28;
        // Crisp inner cool blue shadow along bottom edges
        if (d > -2.6 && ny > 0.35) val -= 0.24;
        // Glossy specular oval on dot
        if (Math.hypot(x - 80, y - 106.5) < 3.6) val = 0.99;
        qShade[idx] = clamp(val, 0, 1);
        qBuf[idx] = pick(qRamp, val, x, y, 0.42);
      }
    }
  })();

  function drawSparkle(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    cx = Math.round(cx);
    cy = Math.round(cy);
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        if ((ax <= 1 || ay <= 1) && ax + ay <= r + 1) {
          const px = cx + dx, py = cy + dy;
          if (px >= 3 && py >= 3 && px <= N - 4 && py <= N - 4 && !out[py * N + px]) {
            out[py * N + px] = goldO;
          }
        }
      }
    }
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) < r * 0.45 ? goldL : goldC;
      if (cx + i >= 3 && cx + i <= N - 4) out[cy * N + (cx + i)] = c;
      if (cy + i >= 3 && cy + i <= N - 4) out[(cy + i) * N + cx] = c;
    }
    if (r >= 4) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          out[(cy + dy) * N + (cx + dx)] = goldL;
        }
      }
    }
  }

  function drawTick(x0, y0, x1, y1, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (Math.abs(ox) + Math.abs(oy) <= 1) {
            const px = x + ox, py = y + oy;
            if (px >= 4 && py >= 4 && px <= N - 5 && py <= N - 5) {
              out[py * N + px] = (ox === 0 && oy === 0) ? goldC : goldO;
            }
          }
        }
      }
      if (col && x >= 4 && y >= 4 && x <= N - 5 && y <= N - 5) out[y * N + x] = col;
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Gentle lively squash-and-stretch bounce for the speech bubble
    const sy = 1.0 + Math.sin(ph) * 0.045;
    const sx = 1.0 - Math.sin(ph) * 0.032;
    const bobY = Math.round(Math.sin(ph) * 3.5);
    const bubCy = 82;

    for (let y = 10; y < N - 10; y++) {
      const srcY = Math.round((y - bubCy - bobY) / sy + bubCy);
      if (srcY < 0 || srcY >= N) continue;
      for (let x = 10; x < N - 10; x++) {
        const srcX = Math.round((x - 82) / sx + 82);
        if (srcX < 0 || srcX >= N) continue;
        const col = bubbleBuf[srcY * N + srcX];
        if (col) out[y * N + x] = col;
      }
    }

    // Question mark floats & tilts playfully inside bubble with glossy sheen sweep
    const qBobY = Math.round(Math.sin(ph - 0.5) * 4.5);
    const qTilt = Math.sin(ph * 1) * 0.12;
    const ca = Math.cos(qTilt), sa = Math.sin(qTilt);
    const sheenPos = ((t * 1.6) % 1.6 - 0.3) * 140 + 30;

    // First cast soft blue inner shadow onto bubble surface
    for (let y = 20; y < 134; y++) {
      for (let x = 40; x < 128; x++) {
        const dx = x - 85;
        const dy = y - (78 + qBobY);
        const sxq = Math.round(82 + dx * ca + dy * sa);
        const syq = Math.round(74 - dx * sa + dy * ca);
        if (sxq < 0 || syq < 0 || sxq >= N || syq >= N) continue;
        if (!qMask[syq * N + sxq]) continue;
        const idx = y * N + x;
        if (out[idx] && bubbleMask[Math.round((y - bubCy - bobY) / sy + bubCy) * N + Math.round((x - 82) / sx + 82)]) {
          out[idx] = (y + x) % 2 === 0 ? bubShadow : bubShadowDeep;
        }
      }
    }

    // Stamp 3D question mark + crisp dark navy selective outline + moving gloss band
    for (let y = 18; y < 134; y++) {
      for (let x = 38; x < 128; x++) {
        const dx = x - 82;
        const dy = y - (74 + qBobY);
        const sxq = Math.round(82 + dx * ca + dy * sa);
        const syq = Math.round(74 - dx * sa + dy * ca);
        if (sxq < 1 || syq < 1 || sxq >= N - 1 || syq >= N - 1) continue;
        const sIdx = syq * N + sxq;
        if (qMask[sIdx]) {
          let v = qShade[sIdx];
          const diag = (x + y * 0.72) - sheenPos;
          if (Math.abs(diag) < 6.5) v = Math.min(1, v + 0.34 * (1 - Math.abs(diag) / 6.5));
          out[y * N + x] = pick(qRamp, v, x, y, 0.35);
        } else {
          // Outline check on neighbors
          if (qMask[sIdx - 1] || qMask[sIdx + 1] || qMask[sIdx - N] || qMask[sIdx + N]) {
            out[y * N + x] = y > 82 || x > 88 ? qOutD : qOutM;
          }
        }
      }
    }

    // Subtle floating golden emphasis ticks (upper-right) & twinkling star sparkles
    const pulse = Math.sin(ph * 2) * 2;
    drawTick(132 + pulse * 0.4, 34 - pulse * 0.4, 141 + pulse * 0.7, 25 - pulse * 0.7, goldL);
    drawTick(137 + pulse * 0.5, 48, 147 + pulse * 0.8, 45, goldC);

    drawSparkle(24, 31, 5 + Math.sin(ph) * 4.5);
    drawSparkle(136, 114, 4.5 + Math.sin(ph + 2.4) * 3.8);
    drawSparkle(19, 100, 3 + Math.sin(ph + 4.1) * 2.8);
    drawSparkle(117, 19, 3.2 + Math.sin(ph + 1.2) * 2.8);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_question_pop_hi;
},
function(){
const fx_exclam_pop_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, dAmt) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * dAmt), 0, ramp.length - 1)];
  }

  const goldRamp = [
    hex("#b83e0a"), hex("#de6812"), hex("#f7941a"), hex("#ffbc24"),
    hex("#ffda42"), hex("#ffef82"), hex("#fff8c7"), hex("#ffffff")
  ];
  const burstOut = hex("#3d1410");
  const burstOutLit = hex("#7a2a14");
  const redRamp = [
    hex("#4a0715"), hex("#780c20"), hex("#a81228"), hex("#d41c30"),
    hex("#f23845"), hex("#ff6268"), hex("#ff9999"), hex("#ffd4d1"), hex("#ffffff")
  ];
  const redOut = hex("#300610");
  const redShadow = hex("#992b12");

  // Sharp triangular starburst polygon vertices (alternating long & short razor spikes!)
  const cx = 82, cy = 82;
  const SPIKES = 8;
  function buildStarPoly(scale, rot) {
    const pts = [];
    const total = SPIKES * 2;
    for (let i = 0; i < total; i++) {
      const a = rot + (i / total) * Math.PI * 2;
      const isTip = (i % 2) === 0;
      const rTip = ((i % 4 === 0) ? 67 : 57) * scale;
      const rVal = ((i % 4 === 1) ? 28 : 31) * scale;
      const r = isTip ? rTip : rVal;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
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

  function preRenderBurst(scale, rot) {
    const buf = new Uint32Array(N * N);
    const mask = new Uint8Array(N * N);
    const pts = buildStarPoly(scale, rot);
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const dx = x - cx, dy = y - cy;
        const rad = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const idx = y * N + x;
        mask[idx] = 1;
        // Faceted crisp radial flash shading
        const rayRidge = Math.abs(Math.sin((ang - rot) * (SPIKES * 0.5)));
        const frac = clamp(rad / (67 * scale), 0, 1);
        let val = 1.04 - frac * 0.72 + (rayRidge > 0.78 ? 0.14 : -0.04);
        if (rad < 26 * scale) val = Math.max(val, 0.94 - rad / (60 * scale));
        val += (-dx * 0.0018 - dy * 0.0022);
        buf[idx] = pick(goldRamp, val, x, y, 0.36);
      }
    }
    // Crisp selective dark mahogany outline
    const res = new Uint32Array(buf);
    for (let y = 6; y < N - 6; y++) {
      for (let x = 6; x < N - 6; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          res[i] = y < 60 && x < 92 ? burstOutLit : burstOut;
        }
      }
    }
    return { buf: res, mask };
  }

  // Pre-render 4 crisp starburst animation sizes once at init (zero per-frame trig!)
  const burstFrames = [
    preRenderBurst(0.95, -0.18),
    preRenderBurst(1.00, -0.15),
    preRenderBurst(1.04, -0.12),
    preRenderBurst(0.98, -0.16)
  ];

  // Sculpted 3D exclamation mark SDF centered around (82, 82)
  function exSDF(px, py) {
    const x = px - 82, y = py - 82;
    const t = clamp((y + 44) / 57, 0, 1);
    const halfW = 17.5 - t * 6.8;
    const side = Math.abs(x) - halfW;
    const topCap = -44 - y, botCap = y - 13;
    const cr = 4.2;
    const dx = Math.max(side + cr, 0);
    const dy = Math.max(Math.max(topCap, botCap) + cr, 0);
    const inside = Math.min(Math.max(side + cr, Math.max(topCap, botCap) + cr), 0);
    const dBar = Math.hypot(dx, dy) + inside - cr;
    const dDot = Math.hypot(x, y - 35) - 12.6;
    return Math.min(dBar, dDot);
  }

  // Pre-render static 3D exclamation mark sprite + shadow mask (bounding box 46..118, 22..136)
  const EX_X0 = 48, EX_Y0 = 26, EX_W = 68, EX_H = 110;
  const exMask = new Uint8Array(EX_W * EX_H);
  const exShade = new Float32Array(EX_W * EX_H);
  const exCol = new Uint32Array(EX_W * EX_H);
  const exOutline = new Uint8Array(EX_W * EX_H);
  (function buildEx() {
    for (let j = 0; j < EX_H; j++) {
      const ly = EX_Y0 + j;
      for (let i = 0; i < EX_W; i++) {
        const lx = EX_X0 + i;
        const d = exSDF(lx, ly);
        if (d > 0) continue;
        const idx = j * EX_W + i;
        exMask[idx] = 1;
        const gx = exSDF(lx + 1, ly) - exSDF(lx - 1, ly);
        const gy = exSDF(lx, ly + 1) - exSDF(lx, ly - 1);
        const gl = Math.hypot(gx, gy) || 1;
        const bev = clamp(-d / 6.0, 0, 1);
        const nx = (gx / gl) * (1 - bev * 0.72);
        const ny = (gy / gl) * (1 - bev * 0.72);
        const nz = Math.sqrt(Math.max(0.1, 1 - nx * nx - ny * ny));
        let val = 0.44 + 0.56 * (-0.38 * nx - 0.50 * ny + 0.62 * nz);
        if (lx > 68 && lx < 76 && ly > 44 && ly < 84 && d < -3.0) val = 0.90;
        if (Math.hypot((lx - 77) * 1.15, (ly - 112) * 1.1) < 4.5) val = 0.99;
        if (ly < 46 && d > -4.2 && d < -1.1) val += 0.24;
        if (ny > 0.45 && d > -3.5) val -= 0.22;
        exShade[idx] = clamp(val, 0, 1);
        exCol[idx] = pick(redRamp, val, lx, ly, 0.34);
      }
    }
    for (let j = 1; j < EX_H - 1; j++) {
      for (let i = 1; i < EX_W - 1; i++) {
        const idx = j * EX_W + i;
        if (exMask[idx]) continue;
        if (exMask[idx - 1] || exMask[idx + 1] || exMask[idx - EX_W] || exMask[idx + EX_W]) {
          exOutline[idx] = 1;
        } else if (j > 56 && (exMask[idx - EX_W] || exMask[idx - EX_W - 1] || exMask[idx - EX_W + 1])) {
          exOutline[idx] = 1;
        }
      }
    }
  })();

  function drawSpark(ang, r0, r1) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const steps = Math.ceil(r1 - r0);
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const r = r0 + (r1 - r0) * u;
      const px = Math.round(cx + ca * r), py = Math.round(cy + sa * r);
      const w = u > 0.2 && u < 0.8 ? 1 : 0;
      for (let oy = -w; oy <= w; oy++) {
        for (let ox = -w; ox <= w; ox++) {
          const x = px + ox, y = py + oy;
          if (x >= 5 && y >= 5 && x <= N - 6 && y <= N - 6) {
            out[y * N + x] = ox === 0 && oy === 0 ? goldRamp[6] : goldRamp[3];
          }
        }
      }
      if (px >= 5 && py >= 5 && px <= N - 6 && py <= N - 6 && !out[(py + 1) * N + px]) {
        out[(py + 1) * N + px] = burstOut;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // 1. Blit pre-rendered sharp starburst frame instantly
    const bi = Math.floor(((Math.sin(ph * 2) * 0.5 + 0.5) * 3.99));
    const bf = burstFrames[bi];
    out.set(bf.buf);

    // 2. Radiating kinetic shock sparks
    for (let i = 0; i < 4; i++) {
      const off = ((t * 2 + i * 0.25) % 1) * 9;
      drawSpark(i * (Math.PI * 0.5) + 0.56, 56 + off, 65 + off);
    }

    // 3. Energetic vertical hop & subtle sheen sweep on pre-rendered 3D red "!"
    const exOffY = Math.round(-Math.abs(Math.sin(ph * 2)) * 6.0 + 2.5);
    const sheenY = ((t * 2) % 1) * 130 + 18;
    // Drop shadow cast onto golden starburst
    for (let j = 0; j < EX_H; j++) {
      const dy = EX_Y0 + j + exOffY + 4;
      if (dy < 4 || dy >= N - 4) continue;
      for (let i = 0; i < EX_W; i++) {
        if (!exMask[j * EX_W + i]) continue;
        const dx = EX_X0 + i + 4;
        if (dx >= 4 && dx < N - 4 && bf.mask[dy * N + dx]) {
          out[dy * N + dx] = redShadow;
        }
      }
    }
    // Blit red exclamation mark + selective burgundy outline + diagonal flash sheen
    for (let j = 0; j < EX_H; j++) {
      const dy = EX_Y0 + j + exOffY;
      if (dy < 4 || dy >= N - 4) continue;
      for (let i = 0; i < EX_W; i++) {
        const idx = j * EX_W + i;
        const dx = EX_X0 + i;
        if (exMask[idx]) {
          const band = Math.abs((dy + dx * 0.35) - sheenY);
          out[dy * N + dx] = band < 6.0 ? pick(redRamp, Math.min(1, exShade[idx] + 0.3), dx, dy, 0.25) : exCol[idx];
        } else if (exOutline[idx]) {
          out[dy * N + dx] = redOut;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_exclam_pop_hi;
},
function(){
const fx_music_notes_flow_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const noteMask = new Uint8Array(N * N);
  const noteCol = new Uint32Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }

  const pinkRamp = [
    hex("#6b1046"), hex("#9e1860"), hex("#d42c7e"), hex("#f4509b"),
    hex("#ff7eb8"), hex("#ffb4d6"), hex("#ffe0ef"), hex("#ffffff")
  ];
  const blueRamp = [
    hex("#0b2c68"), hex("#144c9e"), hex("#1d74d6"), hex("#3a9df6"),
    hex("#68c0ff"), hex("#a2ddff"), hex("#d9f2ff"), hex("#ffffff")
  ];
  const goldRamp = [
    hex("#753809"), hex("#a8580e"), hex("#dc7d12"), hex("#f8a61c"),
    hex("#ffc93e"), hex("#ffe37a"), hex("#fff5c0"), hex("#ffffff")
  ];
  const ribTop = hex("#d8f0ff");
  const ribMid = hex("#f7dcff");
  const ribBot = hex("#ffe6be");
  const ribOut = hex("#5868a6");

  function pick(ramp, v, x, y, dAmt) {
    const d = (bayer4(x, y) - 0.5) * dAmt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1)];
  }

  function putPx(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) out[y * N + x] = c;
  }

  function drawRibbonWave(ph, yBase, amp, freq, col, edgeCol) {
    for (let x = 14; x <= 150; x++) {
      const u = (x - 14) / 136;
      const taper = Math.sin(u * Math.PI);
      const y = yBase - u * 36 + Math.sin(u * Math.PI * freq - ph) * amp;
      const half = Math.max(0.7, taper * 2.2);
      for (let oy = -Math.ceil(half) - 1; oy <= Math.ceil(half) + 1; oy++) {
        const yy = Math.round(y + oy);
        if (yy < 5 || yy > N - 6) continue;
        const ad = Math.abs(oy);
        if (ad <= half) {
          out[yy * N + x] = ad < half * 0.65 ? col : edgeCol;
        } else if (ad <= half + 0.9 && !out[yy * N + x] && bayer4(x, yy) > 0.35) {
          out[yy * N + x] = ribOut;
        }
      }
    }
  }

  function stampOvalNote(cx, cy, rx, ry, ang, ramp) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const span = Math.ceil(Math.max(rx, ry) + 2);
    for (let dy = -span; dy <= span; dy++) {
      for (let dx = -span; dx <= span; dx++) {
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        const nz = Math.sqrt(1 - d);
        let val = 0.36 + 0.64 * (-0.42 * lx - 0.56 * ly + 0.62 * nz);
        if (Math.hypot(lx + 0.35, ly + 0.35) < 0.36) val = 0.99;
        const idx = y * N + x;
        noteMask[idx] = 1;
        noteCol[idx] = pick(ramp, val, x, y, 0.42);
      }
    }
  }

  function stampCapsule(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0;
    const lenSq = dx * dx + dy * dy || 1;
    const xa = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const xb = Math.min(N - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const ya = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const yb = Math.min(N - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / lenSq, 0, 1);
        const ex = x - (x0 + dx * s);
        const ey = y - (y0 + dy * s);
        const d = Math.hypot(ex, ey);
        if (d > r) continue;
        const nx = ex / r, ny = ey / r;
        const nz = Math.sqrt(Math.max(0.05, 1 - (d / r) * (d / r)));
        const val = 0.38 + 0.62 * (-0.48 * nx - 0.42 * ny + 0.6 * nz);
        const idx = y * N + x;
        noteMask[idx] = 1;
        noteCol[idx] = pick(ramp, val, x, y, 0.36);
      }
    }
  }

  function flushNote(outlineCol, litOutlineCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const idx = y * N + x;
        if (noteMask[idx]) {
          out[idx] = noteCol[idx];
        } else if (noteMask[idx - 1] || noteMask[idx + 1] || noteMask[idx - N] || noteMask[idx + N]) {
          out[idx] = noteMask[idx + N] || noteMask[idx + 1] ? litOutlineCol : outlineCol;
        }
      }
    }
    noteMask.fill(0);
    noteCol.fill(0);
  }

  function drawBeamedNote(cx, cy, ramp, outD, outL, tilt, scale) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function pt(lx, ly) {
      return [cx + (lx * ca - ly * sa) * scale, cy + (lx * sa + ly * ca) * scale];
    }
    const h1 = pt(-12, 16);
    const h2 = pt(12, 11);
    const s1a = pt(-5, 14), s1b = pt(-5, -18);
    const s2a = pt(19, 9), s2b = pt(19, -22);
    const b1 = pt(-6.5, -16), b2 = pt(20.5, -21);
    const b3 = pt(-6.5, -8.5), b4 = pt(20.5, -13.5);

    stampCapsule(s1a[0], s1a[1], s1b[0], s1b[1], 3.1 * scale, ramp);
    stampCapsule(s2a[0], s2a[1], s2b[0], s2b[1], 3.1 * scale, ramp);
    stampCapsule(b1[0], b1[1], b2[0], b2[1], 4.2 * scale, ramp);
    stampCapsule(b3[0], b3[1], b4[0], b4[1], 2.5 * scale, ramp);
    stampOvalNote(h1[0], h1[1], 9.2 * scale, 7.2 * scale, tilt - 0.35, ramp);
    stampOvalNote(h2[0], h2[1], 9.2 * scale, 7.2 * scale, tilt - 0.35, ramp);
    flushNote(outD, outL);
  }

  function drawFlaggedNote(cx, cy, ramp, outD, outL, tilt, scale) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function pt(lx, ly) {
      return [cx + (lx * ca - ly * sa) * scale, cy + (lx * sa + ly * ca) * scale];
    }
    const hd = pt(-5, 16);
    const sa0 = pt(2.5, 14), sa1 = pt(2.5, -20);
    // Graceful curved ribbon flag
    for (let i = 0; i < 10; i++) {
      const u0 = i / 10, u1 = (i + 1) / 10;
      const p0 = pt(2.5 + Math.sin(u0 * 2.4) * 14, -20 + u0 * 24);
      const p1 = pt(2.5 + Math.sin(u1 * 2.4) * 14, -20 + u1 * 24);
      stampCapsule(p0[0], p0[1], p1[0], p1[1], (3.9 - u0 * 1.9) * scale, ramp);
    }
    stampCapsule(sa0[0], sa0[1], sa1[0], sa1[1], 3.2 * scale, ramp);
    stampOvalNote(hd[0], hd[1], 10.2 * scale, 7.8 * scale, tilt - 0.35, ramp);
    flushNote(outD, outL);
  }

  function drawSparkle(cx, cy, r, core, glow, edge) {
    r = Math.round(r);
    if (r < 2) return;
    cx = Math.round(cx);
    cy = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) < r * 0.45 ? core : glow;
      putPx(cx + i, cy, c);
      putPx(cx, cy + i, c);
    }
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        if ((ax === 1 && ay <= Math.floor(r * 0.5)) || (ay === 1 && ax <= Math.floor(r * 0.5))) {
          putPx(cx + dx, cy + dy, glow);
        }
      }
    }
    putPx(cx, cy - r - 1, edge);
    putPx(cx, cy + r + 1, edge);
    putPx(cx - r - 1, cy, edge);
    putPx(cx + r + 1, cy, edge);
  }

  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // 3 flowing wavy pastel staff ribbons behind the notes
    drawRibbonWave(ph, 114, 15, 2.2, ribTop, hex("#8ecfff"));
    drawRibbonWave(ph + 0.55, 102, 16, 2.2, ribMid, hex("#eb99d6"));
    drawRibbonWave(ph + 1.1, 90, 14, 2.2, ribBot, hex("#ffcf70"));

    // Flowing motion wave positions for the three hero notes
    const y1 = 80 + Math.sin(ph) * 8.5;
    const y2 = 57 + Math.sin(ph - 1.55) * 9.0;
    const y3 = 96 + Math.sin(ph - 3.1) * 8.5;

    const tilt1 = -0.08 + Math.cos(ph) * 0.08;
    const tilt2 = 0.08 + Math.cos(ph - 1.55) * 0.09;
    const tilt3 = -0.06 + Math.cos(ph - 3.1) * 0.08;

    // Left magenta-pink beamed double eighth note
    drawBeamedNote(42 + Math.sin(ph * 2) * 1.5, y1, pinkRamp, hex("#4a092e"), hex("#8c1e58"), tilt1, 1.05);
    // Center sky-blue beamed double eighth note
    drawBeamedNote(91 + Math.sin(ph * 2 + 1) * 1.5, y2, blueRamp, hex("#082050"), hex("#1b4f9c"), tilt2, 1.02);
    // Right golden-amber flagged eighth note
    drawFlaggedNote(127 + Math.sin(ph * 2 + 2) * 1.5, y3, goldRamp, hex("#4a2006"), hex("#8f4b10"), tilt3, 1.08);

    // Floating musical sparkle stars
    drawSparkle(26, 48 + Math.sin(ph) * 4, 4 + Math.sin(ph + 0.6) * 3.5, hex("#ffffff"), hex("#ffa6d2"), hex("#8c1e58"));
    drawSparkle(136, 42 + Math.sin(ph + 2) * 4, 4.5 + Math.sin(ph + 2.4) * 3.5, hex("#ffffff"), hex("#8ae0ff"), hex("#1d5498"));
    drawSparkle(70, 128 + Math.sin(ph + 4) * 4, 4 + Math.sin(ph + 4.1) * 3.2, hex("#ffffff"), hex("#ffe678"), hex("#965610"));
    drawSparkle(108, 134, 3 + Math.sin(ph + 1.1) * 2.5, hex("#ffffff"), hex("#ffb4dc"), hex("#8c1e58"));
    drawSparkle(60, 29, 3 + Math.sin(ph + 3.2) * 2.5, hex("#ffffff"), hex("#b4ecff"), hex("#1d5498"));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_music_notes_flow_hi;
},
function(){
const fx_shield_block_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }

  const crystalRamp = [
    hex("#071c4a"), hex("#0d3078"), hex("#124ca6"), hex("#1b6fd6"),
    hex("#2d94f5"), hex("#54b9ff"), hex("#8ad8ff"), hex("#c8f0ff"),
    hex("#ecfbff"), hex("#ffffff")
  ];
  const frameRamp = [
    hex("#0b204d"), hex("#163f85"), hex("#2268bf"), hex("#3c9cf0"),
    hex("#72ccff"), hex("#bcebff"), hex("#ffffff")
  ];
  const outD = hex("#061333");
  const outL = hex("#2662ad");
  const coreGlow = hex("#e8fcff");
  const sparkCol = hex("#b4f0ff");

  function hexDist(px, py, r) {
    const kx = -0.866025404, ky = 0.5, kz = 0.577350269;
    let x = Math.abs(px), y = Math.abs(py);
    const dot = 2.0 * Math.min(kx * x + ky * y, 0.0);
    x -= dot * kx; y -= dot * ky;
    x -= clamp(x, -kz * r, kz * r);
    y -= r;
    return Math.hypot(x, y) * Math.sign(y);
  }

  function hexGridEdge(x, y, cellSize) {
    const q = (Math.sqrt(3) / 3 * x - 1 / 3 * y) / cellSize;
    const r = (2 / 3 * y) / cellSize;
    const s = -q - r;
    let rq = Math.round(q), rr = Math.round(r), rs = Math.round(s);
    const qd = Math.abs(rq - q), rd = Math.abs(rr - r), sd = Math.abs(rs - s);
    if (qd > rd && qd > sd) rq = -rr - rs;
    else if (rd > sd) rr = -rq - rs;
    const cxC = cellSize * Math.sqrt(3) * (rq + rr / 2);
    const cyC = cellSize * 1.5 * rr;
    return -hexDist(x - cxC, y - cyC, cellSize * 0.866);
  }

  const cx = 82, cy = 82;
  const R_OUT = 53, R_INNER = 42;
  const baseBuf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  // Precompute active interior & frame pixel arrays for blistering < 0.3ms animation!
  const inIdx = [];
  const inMetric = [];
  const inBase = [];
  const inDith = [];
  const frIdx = [];
  const frAng = [];
  const frBase = [];
  const frDith = [];

  (function precompute() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const dx = x - cx, dy = y - cy;
        const dHex = hexDist(dx, dy, R_OUT);
        const dIn = hexDist(dx, dy, R_INNER);
        const rad = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const step = Math.PI / 3;
        const local = ((ang - Math.PI / 6 + Math.PI * 4) % step) - step / 2;
        const perp = Math.abs(Math.sin(local) * rad);
        const isSpoke = rad >= R_OUT - 3 && rad <= R_OUT + 15 && perp < (4.3 - (rad - R_OUT) * 0.14);
        if (dHex > 0 && !isSpoke) continue;

        const idx = y * N + x;
        mask[idx] = 1;
        const dith = (bayer4(x, y) - 0.5) * 0.4;

        if (dHex > 0 && isSpoke) {
          const glow = clamp(1 - (rad - R_OUT) / 16, 0.25, 1.0);
          frIdx.push(idx);
          frAng.push(ang);
          frBase.push(0.38 + glow * 0.44);
          frDith.push(dith);
        } else if (dIn > 0) {
          const facet = Math.floor((ang + Math.PI) / (Math.PI / 3)) % 6;
          let val = [0.62, 0.46, 0.32, 0.48, 0.72, 0.85][facet];
          const edgePos = clamp(-dHex / (R_OUT - R_INNER), 0, 1);
          if (edgePos < 0.22 || edgePos > 0.78) val += 0.22;
          else if (edgePos > 0.42 && edgePos < 0.58) val -= 0.14;
          frIdx.push(idx);
          frAng.push(ang);
          frBase.push(val);
          frDith.push(dith);
        } else {
          const edgeGrid = hexGridEdge(dx, dy, 10.5);
          const radial = clamp(rad / R_INNER, 0, 1);
          let val = 0.28 + (1 - radial) * 0.40;
          if (dx + dy < -8 && dx + dy > -26 && edgeGrid > 0.5) val += 0.22;
          if (dx + dy > 16 && dx + dy < 24) val -= 0.10;
          if (edgeGrid < 1.35) val += 0.22;

          const diamond = Math.abs(dx) + Math.abs(dy);
          if (diamond < 22) {
            if (Math.abs(diamond - 19) < 2.2) val = Math.max(val, 0.92);
            if (diamond < 14) {
              const cross = Math.abs(dx) < 3.2 || Math.abs(dy) < 3.2;
              const ring = Math.abs(diamond - 11.5) < 2.0;
              val = (cross || ring || diamond < 5.5) ? 0.98 : Math.min(val, 0.34);
            }
          }
          const hexMetric = Math.max(Math.abs(dy) * 0.95, (Math.abs(dx) * 0.866 + Math.abs(dy) * 0.5));
          inIdx.push(idx);
          inMetric.push(hexMetric);
          inBase.push(val);
          inDith.push(dith);
        }
      }
    }
    // Bake static crisp outer selective contour into baseBuf
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const idx = y * N + x;
        if (!mask[idx] && (mask[idx - 1] || mask[idx + 1] || mask[idx - N] || mask[idx + N])) {
          baseBuf[idx] = y < 56 && x < 98 ? outL : outD;
        }
      }
    }
  })();

  const inI = Int32Array.from(inIdx);
  const inM = Float32Array.from(inMetric);
  const inB = Float32Array.from(inBase);
  const inD = Float32Array.from(inDith);
  const frI = Int32Array.from(frIdx);
  const frA = Float32Array.from(frAng);
  const frB = Float32Array.from(frBase);
  const frD = Float32Array.from(frDith);

  return function(frame = 0) {
    out.set(baseBuf);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;
    const waveR1 = (t * 62) % 62;
    const waveR2 = ((t + 0.5) * 62) % 62;
    const cLen = crystalRamp.length - 1;
    const fLen = frameRamp.length - 1;

    // 1. Update inner honeycomb membrane & expanding concentric impact ripples
    for (let k = 0; k < inI.length; k++) {
      const m = inM[k];
      let val = inB[k];
      const r1 = Math.abs(m - waveR1);
      if (r1 < 5.5) val += (1 - r1 / 5.5) * (0.48 * (1 - waveR1 / 62) + 0.14);
      const r2 = Math.abs(m - waveR2);
      if (r2 < 5.5) val += (1 - r2 / 5.5) * (0.48 * (1 - waveR2 / 62) + 0.14);
      const ri = Math.floor(val * cLen + inD[k]);
      out[inI[k]] = crystalRamp[ri < 0 ? 0 : ri > cLen ? cLen : ri];
    }

    // 2. Update rotating prism highlight sweep across crystal frame facets & spokes
    for (let k = 0; k < frI.length; k++) {
      let val = frB[k];
      const sweep = Math.abs(Math.sin((frA[k] - ph) * 0.5));
      if (sweep > 0.94) val += (sweep - 0.94) * 6.0;
      const ri = Math.floor(val * fLen + frD[k]);
      out[frI[k]] = frameRamp[ri < 0 ? 0 : ri > fLen ? fLen : ri];
    }

    // 3. Central luminous core dot
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) out[(cy + dy) * N + (cx + dx)] = coreGlow;
      }
    }

    // 4. Rebounding crystal sparks along edges
    for (let i = 0; i < 6; i++) {
      const spT = (t + i / 6) % 1;
      if (spT >= 0.72) continue;
      const ang = i * (Math.PI / 3) + 0.52;
      const r = R_OUT + 6 + spT * 14;
      const sx = Math.round(cx + Math.cos(ang) * r);
      const sy = Math.round(cy + Math.sin(ang) * r);
      if (sx >= 5 && sy >= 5 && sx <= N - 6 && sy <= N - 6) {
        out[sy * N + sx] = coreGlow;
        out[sy * N + sx - 1] = sparkCol;
        out[sy * N + sx + 1] = sparkCol;
        out[(sy - 1) * N + sx] = sparkCol;
        out[(sy + 1) * N + sx] = sparkCol;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_shield_block_hi;
},
function(){
const fx_portal_swirl_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }

  const armRamp = [
    hex("#130a2b"), hex("#24114c"), hex("#3a1b75"), hex("#5b2ba6"),
    hex("#7c38cc"), hex("#9c4ee8"), hex("#5868e8"), hex("#389bf0"),
    hex("#5ecaff"), hex("#a2ebff"), hex("#dcf8ff"), hex("#ffffff")
  ];
  const rimRamp = [hex("#160829"), hex("#2d0f4e"), hex("#51187d"), hex("#8228aa"), hex("#b548d6")];
  const outD = hex("#0f051e");
  const outP = hex("#2c1252");

  // Fast sine lookup table (1024 entries covering 0..2PI)
  const LUT_SZ = 1024;
  const LUT_MASK = LUT_SZ - 1;
  const sinLut = new Float32Array(LUT_SZ);
  for (let i = 0; i < LUT_SZ; i++) sinLut[i] = Math.sin((i / LUT_SZ) * Math.PI * 2);
  const K_LUT = LUT_SZ / (Math.PI * 2);

  const cx = 82, cy = 82;
  const ARMS = 5;
  // Precompute active bounding disc pixel tables once at init!
  const pIdx = [];
  const pR = [];
  const pEdge = [];
  const pSpiral = [];
  const pDith = [];
  const pIsTop = [];
  (function precompute() {
    for (let y = 12; y < N - 12; y++) {
      for (let x = 12; x < N - 12; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 68.5) continue;
        const ang = Math.atan2(dy, dx);
        pIdx.push(y * N + x);
        pR.push(r);
        pEdge.push(ang - r * 0.055);
        pSpiral.push(ang * ARMS - Math.pow(r, 0.78) * 0.42);
        pDith.push((bayer4(x, y) - 0.5) * 0.48);
        pIsTop.push(y < 62 && x < 98 ? 1 : 0);
      }
    }
  })();

  const idxA = Int32Array.from(pIdx);
  const rA = Float32Array.from(pR);
  const edgeA = Float32Array.from(pEdge);
  const spA = Float32Array.from(pSpiral);
  const dA = Float32Array.from(pDith);
  const topA = Uint8Array.from(pIsTop);
  const activeOut = new Int32Array(idxA.length);

  function drawStar(px, py, r, cMain, cCore) {
    px = Math.round(px); py = Math.round(py); r = Math.round(r);
    if (r < 1 || px < 6 || py < 6 || px > N - 7 || py > N - 7) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.floor(r * 0.4) ? cCore : cMain;
      if (px + i >= 5 && px + i <= N - 6) out[py * N + (px + i)] = c;
      if (py + i >= 5 && py + i <= N - 6) out[(py + i) * N + px] = c;
    }
    if (r >= 3) {
      out[(py - 1) * N + (px - 1)] = cMain;
      out[(py - 1) * N + (px + 1)] = cMain;
      out[(py + 1) * N + (px - 1)] = cMain;
      out[(py + 1) * N + (px + 1)] = cMain;
    }
  }

  return function(frame = 0) {
    out.fill(0);
    mask.fill(0);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;
    const aLen = armRamp.length - 1;
    const rLen = rimRamp.length - 1;
    let actCount = 0;

    for (let k = 0; k < idxA.length; k++) {
      const r = rA[k];
      const eAng = ((edgeA[k] - ph) * ARMS * K_LUT) | 0;
      const lobe = sinLut[eAng & LUT_MASK] * 5.8 + sinLut[(eAng * 2 + 130) & LUT_MASK] * 1.6;
      const maxR = 60.5 + lobe;
      if (r > maxR) continue;

      const idx = idxA[k];
      mask[idx] = 1;
      activeOut[actCount++] = k;

      const rn = r / 66;
      const sLut = ((spA[k] - ph) * K_LUT) | 0;
      const armWave = sinLut[sLut & LUT_MASK] * 0.5 + 0.5;
      const stream = armWave * armWave * (0.65 + armWave * 0.35);

      let val = 0.08 + stream * 0.56 + (1 - rn) * 0.34;
      if (armWave > 0.86) val += (armWave - 0.86) * 1.55;
      if (r > maxR - 11 && stream < 0.65) {
        const rv = ((maxR - r) / 11) * 0.68 + stream * 0.45;
        const ri = Math.floor(rv * rLen + dA[k]);
        out[idx] = rimRamp[ri < 0 ? 0 : ri > rLen ? rLen : ri];
        continue;
      }
      if (r < 17) val = Math.max(val, 0.62 + (1 - r / 17) * 0.42);
      if (r < 6.5) val = 1.0;
      const ai = Math.floor(val * aLen + dA[k]);
      out[idx] = armRamp[ai < 0 ? 0 : ai > aLen ? aLen : ai];
    }

    // Fast outline pass strictly along active pixels' 4-neighbors
    for (let i = 0; i < actCount; i++) {
      const k = activeOut[i];
      const idx = idxA[k];
      const oc = topA[k] ? outP : outD;
      if (!mask[idx - 1]) out[idx - 1] = oc;
      if (!mask[idx + 1]) out[idx + 1] = oc;
      if (!mask[idx - N]) out[idx - N] = oc;
      if (!mask[idx + N]) out[idx + N] = oc;
    }

    drawStar(cx, cy, 7 + Math.round(Math.sin(ph * 2) * 1.5), hex("#9ef0ff"), hex("#ffffff"));
    for (let i = 0; i < 10; i++) {
      const st = (t + i * 0.1) % 1;
      const sr = 58 * (1 - st) + 12;
      const sa = i * 2.39996 + ph + Math.pow(sr, 0.72) * 0.18;
      drawStar(cx + Math.cos(sa) * sr, cy + Math.sin(sa) * sr, st > 0.15 && st < 0.85 ? (i % 3 === 0 ? 4 : 2) : 1, i % 2 === 0 ? hex("#b8f0ff") : hex("#f0a8ff"), hex("#ffffff"));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_portal_swirl_hi;
},
function(){
const bld_cafe_corner_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);
  const signBuf = new Uint32Array(N * N);
  const signMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.35)), 0, ramp.length - 1)];
  }

  const roofRamp = [hex("#281412"), hex("#3e201b"), hex("#542d24"), hex("#6e3e30"), hex("#87503d"), hex("#a4684f")];
  const brickRamp = [hex("#3e1f16"), hex("#582e20"), hex("#74402a"), hex("#8f5236"), hex("#ad6845"), hex("#c7825a")];
  const mortarCol = hex("#361b14");
  const greenAwning = [hex("#123622"), hex("#1d5434"), hex("#2c7848"), hex("#409c60"), hex("#64c080")];
  const creamAwning = [hex("#9e9482"), hex("#c4baa6"), hex("#e2d9c6"), hex("#f5efe0"), hex("#fffdf5")];
  const woodRamp = [hex("#2d180e"), hex("#4b2916"), hex("#6b3c20"), hex("#8f532c"), hex("#b5703f"), hex("#d4925e")];
  const stoneRamp = [hex("#3c3d47"), hex("#575866"), hex("#747686"), hex("#9698a8"), hex("#b8bcc9")];
  const glowRamp = [hex("#8f4610"), hex("#c46c14"), hex("#ea981e"), hex("#ffbe34"), hex("#ffdc68"), hex("#fff2b0")];
  const leafRamp = [hex("#122e1c"), hex("#1d4a2b"), hex("#2e6d3b"), hex("#45944e"), hex("#68bc64"), hex("#92d97e")];
  const ironCol = hex("#26222c");
  const ironLit = hex("#585266");
  const brassCol = hex("#f0c448");
  const outDark = hex("#1e1214");
  const outMid = hex("#331d1b");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      baseBuf[y * N + x] = c;
      baseMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function drawBrickWall(x0, y0, w, h) {
    for (let y = y0; y < y0 + h; y++) {
      const ly = y - y0;
      const row = Math.floor(ly / 5);
      const isMortarH = ly % 5 === 4;
      for (let x = x0; x < x0 + w; x++) {
        const lx = x - x0 + (row & 1) * 5;
        const col = Math.floor(lx / 10);
        const isMortarV = lx % 10 === 9;
        if (isMortarH || isMortarV) {
          setB(x, y, mortarCol);
          continue;
        }
        const jitter = (hash(col * 17, row * 31) - 0.5) * 0.34;
        const light = 0.56 - (x - x0) / w * 0.24 - (y - y0) / h * 0.14 + jitter;
        const topEdge = ly % 5 === 0 ? 0.16 : 0;
        const botEdge = ly % 5 === 3 ? -0.14 : 0;
        setB(x, y, pick(brickRamp, light + topEdge + botEdge, x, y, 0.32));
      }
    }
  }

  function drawShingleRoof(xTop0, xTop1, xBot0, xBot1, y0, y1) {
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / (y1 - y0);
      const lx0 = Math.round(xTop0 + (xBot0 - xTop0) * t);
      const lx1 = Math.round(xTop1 + (xBot1 - xTop1) * t);
      const row = Math.floor((y - y0) / 6);
      const ry = (y - y0) % 6;
      for (let x = lx0; x <= lx1; x++) {
        const sx = x + (row & 1) * 4;
        const tileCol = Math.floor(sx / 8);
        const tx = ((sx % 8) + 8) % 8;
        let v = 0.58 - t * 0.18 - (x - lx0) / Math.max(1, lx1 - lx0) * 0.22;
        v += (hash(tileCol * 13, row * 29) - 0.5) * 0.22;
        if (ry === 5) v -= 0.36;
        else if (ry === 0) v += 0.15;
        if (tx === 7) v -= 0.20;
        // Highlight ridge bevel along top
        if (y < y0 + 4) v += 0.22;
        setB(x, y, pick(roofRamp, v, x, y, 0.35));
      }
    }
  }

  // Build static cafe building once
  (function buildCafe() {
    // Ground cobble stone base terrace (x: 18..126, y: 130..143)
    rectB(18, 130, 108, 13, (x, y) => {
      const row = Math.floor((y - 130) / 6);
      const sx = x + (row & 1) * 7;
      const isGap = (y - 130) % 6 === 5 || sx % 14 === 13;
      if (isGap) return hex("#2b2b34");
      const j = (hash(Math.floor(sx / 14), row) - 0.5) * 0.26;
      return pick(stoneRamp, 0.62 - (y - 130) / 22 + j, x, y, 0.35);
    });

    // Main brick storefront wall (x: 24..120, y: 74..130)
    drawBrickWall(24, 74, 96, 56);
    // Corner quoins (dressed stone blocks left and right)
    for (let qy = 76; qy < 130; qy += 8) {
      const wide = ((qy / 8) | 0) % 2 === 0 ? 7 : 5;
      rectB(23, qy, wide, 7, (x, y) => pick(stoneRamp, 0.66 - (y - qy) * 0.04, x, y, 0.2));
      rectB(121 - wide, qy, wide, 7, (x, y) => pick(stoneRamp, 0.45 - (y - qy) * 0.04, x, y, 0.2));
    }

    // Brick chimney on left slope
    drawBrickWall(36, 28, 14, 26);
    rectB(34, 26, 18, 4, (x, y) => pick(stoneRamp, 0.68 - (y - 26) * 0.14 - (x - 34) * 0.015, x, y, 0.2));
    rectB(37, 25, 12, 2, hex("#201414"));

    // Mansard-style chestnut wood-shingle roof
    drawShingleRoof(34, 110, 18, 126, 39, 71);
    // Roof ridge trim cap
    rectB(34, 38, 76, 3, (x, y) => pick(stoneRamp, 0.72 - (y - 38) * 0.18, x, y, 0.2));
    // Dormer gable roof + glowing attic glass
    drawShingleRoof(59, 85, 54, 90, 44, 52);
    rectB(60, 52, 24, 17, (x, y) => pick(woodRamp, 0.56 - (x - 60) * 0.01 - (y - 52) * 0.015, x, y, 0.25));
    rectB(64, 55, 16, 11, (x, y) => {
      if (x === 71 || x === 72 || y === 60) return woodRamp[2];
      return pick(glowRamp, 0.72 - (y - 55) * 0.04 + (x < 71 ? 0.1 : -0.05), x, y, 0.2);
    });
    // Attic sill
    rectB(61, 66, 22, 3, (x, y) => pick(woodRamp, 0.72 - (y - 66) * 0.2, x, y, 0.2));

    // Cast shadow right below roof eaves
    rectB(24, 71, 96, 4, (x, y) => pick(woodRamp, 0.18 + (y - 71) * 0.04, x, y, 0.15));

    // Scalloped green & cream striped fabric awning (x: 19..125, y: 71..87)
    for (let y = 71; y <= 84; y++) {
      const t = (y - 71) / 13;
      const x0 = Math.round(23 - t * 4);
      const x1 = Math.round(121 + t * 4);
      for (let x = x0; x <= x1; x++) {
        const stripe = Math.floor(((x - x0) / Math.max(1, x1 - x0)) * 9) % 2 === 0;
        const ramp = stripe ? greenAwning : creamAwning;
        const weave = ((x + y) % 3 === 0 ? -0.08 : 0.03);
        const shade = 0.78 - t * 0.28 + weave - ((x - x0) / 180);
        setB(x, y, pick(ramp, shade, x, y, 0.25));
      }
    }
    // Scalloped valance fringe along front bottom edge
    for (let x = 19; x <= 125; x++) {
      const local = ((x - 19) % 12);
      const stripe = Math.floor((x - 19) / 12) % 2 === 0;
      const arc = Math.sin(local / 11 * Math.PI);
      const dropH = Math.round(4 + arc * 4.5);
      for (let dy = 0; dy < dropH; dy++) {
        const ramp = stripe ? greenAwning : creamAwning;
        const v = 0.56 - dy * 0.065 + (dy === dropH - 1 ? -0.18 : 0);
        setB(x, 85 + dy, pick(ramp, v, x, 85 + dy, 0.2));
      }
    }
    // Soft shadow under awning onto brick wall
    rectB(24, 90, 96, 5, (x, y) => pick(brickRamp, 0.14 + (y - 90) * 0.04, x, y, 0.18));

    // Left arched walnut wooden cafe door (x: 34..56, y: 95..130)
    for (let y = 95; y < 130; y++) {
      for (let x = 34; x <= 56; x++) {
        const arch = y < 104 ? Math.hypot((x - 45) / 11, (y - 104) / 9) <= 1.0 : true;
        if (!arch) continue;
        const edge = x <= 36 || x >= 54 || y <= 97 || (y < 104 && Math.hypot((x - 45) / 9, (y - 104) / 7) > 0.92);
        if (edge) {
          setB(x, y, pick(woodRamp, 0.25, x, y, 0.15));
          continue;
        }
        // Wood plank grain vertical
        const grain = Math.sin(x * 1.4 + hash(x, 3) * 1.2) * 0.07;
        setB(x, y, pick(woodRamp, 0.52 + grain - (y - 95) / 110, x, y, 0.2));
      }
    }
    // Upper glowing glass pane inside door
    rectB(39, 101, 13, 12, (x, y) => {
      if (x === 45 || y === 106) return woodRamp[1];
      return pick(glowRamp, 0.65 - (y - 101) * 0.04, x, y, 0.25);
    });
    // Brass door knob & lower kick panel bevel
    rectB(39, 117, 13, 9, (x, y) => {
      const bev = x === 39 || y === 117 ? 0.12 : (x === 51 || y === 125 ? -0.2 : -0.05);
      return pick(woodRamp, 0.45 + bev, x, y, 0.2);
    });
    rectB(50, 114, 3, 3, brassCol);
    setB(50, 114, hex("#fff5b8"));

    // Large cozy bay glass showcase on right (x: 66..113, y: 97..125)
    rectB(64, 95, 51, 32, (x, y) => pick(woodRamp, 0.30 + (y === 95 ? 0.22 : 0), x, y, 0.2));
    // Sill ledge
    rectB(62, 124, 55, 4, (x, y) => pick(woodRamp, 0.72 - (y - 124) * 0.16, x, y, 0.2));
    // Mullioned glowing interior cafe scene
    rectB(67, 98, 45, 25, (x, y) => {
      if (x === 89 || x === 90 || y === 110) return woodRamp[1];
      // Silhouette of tiny cafe cups & table lamp inside
      const v = 0.68 - (y - 98) * 0.018 + Math.sin(x * 0.18) * 0.08;
      return pick(glowRamp, v, x, y, 0.25);
    });
    // Tiny dark table/cup silhouette inside glass
    rectB(72, 117, 14, 6, hex("#6b3010"));
    rectB(75, 113, 5, 4, hex("#fff0d4"));
    rectB(98, 116, 10, 7, hex("#6b3010"));
    rectB(101, 112, 4, 4, hex("#fff0d4"));

    // Twin round clipped boxwood planters flanking entrance
    function drawPlanter(cx, baseY) {
      // Terracotta pot
      for (let y = baseY - 10; y <= baseY; y++) {
        const hw = Math.round(6 + (baseY - y) * 0.22);
        for (let x = cx - hw; x <= cx + hw; x++) {
          const rim = y < baseY - 7;
          const v = 0.56 - (x - cx) * 0.04 + (rim ? 0.16 : 0);
          setB(x, y, pick(brickRamp, v, x, y, 0.25));
        }
      }
      // Lush leafy ball shrub
      for (let y = baseY - 24; y <= baseY - 8; y++) {
        for (let x = cx - 9; x <= cx + 9; x++) {
          const u = (x - cx) / 8.5, v = (y - (baseY - 16)) / 7.8;
          const d = u * u + v * v + (hash(x, y) - 0.5) * 0.28;
          if (d > 1.0) continue;
          const l = 0.62 - u * 0.24 - v * 0.28 + (hash(x >> 1, y >> 1) - 0.5) * 0.25;
          setB(x, y, pick(leafRamp, l, x, y, 0.3));
        }
      }
    }
    drawPlanter(29, 134);
    drawPlanter(61, 134);
    drawPlanter(117, 134);

    // Wrought-iron sign bracket mounted on right wall (x: 120..144, y: 78..83)
    rectB(120, 82, 23, 3, ironCol);
    rectB(120, 82, 22, 1, ironLit);
    for (let i = 0; i < 9; i++) {
      setB(120 + i, 91 - i, ironCol);
      setB(121 + i, 91 - i, ironLit);
    }
    setB(143, 81, brassCol);
    setB(143, 82, brassCol);

    // Selective dark espresso outline around whole cafe
    const tmp = new Uint32Array(baseBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (baseMask[i]) continue;
        if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
          tmp[i] = y > 110 || x > 115 ? outDark : outMid;
        }
      }
    }
    baseBuf.set(tmp);
  })();

  // Build swinging hanging coffee-mug wooden signboard (origin top center 15, 2)
  const SW = 26, SH = 28;
  (function buildSign() {
    for (let y = 3; y <= 24; y++) {
      for (let x = 3; x <= 22; x++) {
        const idx = y * SW + x;
        signMask[idx] = 1;
        const rim = x === 3 || x === 22 || y === 3 || y === 24;
        if (rim) {
          signBuf[idx] = woodRamp[1];
          continue;
        }
        const inner = x === 4 || x === 21 || y === 4 || y === 23;
        if (inner) {
          signBuf[idx] = woodRamp[4];
          continue;
        }
        signBuf[idx] = pick(greenAwning, 0.56 - (y - 3) * 0.015, x, y, 0.25);
      }
    }
    // White ceramic steaming mug painted on sign face
    for (let y = 10; y <= 19; y++) {
      for (let x = 8; x <= 16; x++) {
        const rim = y === 10 || y === 19 || x === 8 || x === 16;
        signBuf[y * SW + x] = rim ? hex("#c8c0b4") : (x < 12 ? hex("#fffef8") : hex("#e8dfd2"));
      }
    }
    // Handle
    signBuf[12 * SW + 17] = hex("#fffef8"); signBuf[12 * SW + 18] = hex("#d8cfc0");
    signBuf[13 * SW + 18] = hex("#d8cfc0"); signBuf[14 * SW + 18] = hex("#d8cfc0");
    signBuf[15 * SW + 18] = hex("#c8c0b4"); signBuf[16 * SW + 17] = hex("#c8c0b4");
    // Tiny warm coffee & aroma wisp on sign
    for (let x = 9; x <= 15; x++) signBuf[11 * SW + x] = hex("#6b3416");
    signBuf[8 * SW + 11] = hex("#fff9ec");
    signBuf[7 * SW + 12] = hex("#fff9ec");
    signBuf[6 * SW + 11] = hex("#f0e6d2");
    // Chains
    signBuf[1 * SW + 7] = ironCol; signBuf[2 * SW + 7] = ironLit;
    signBuf[1 * SW + 18] = ironCol; signBuf[2 * SW + 18] = ironLit;
  })();

  function drawSteamPuff(cx, cy, r, edgeCol, bodyCol, shadeCol) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const px = cx + dx, py = cy + dy;
        if (px < 5 || py < 5 || px > N - 6 || py > N - 6) continue;
        const d = Math.hypot(dx, dy);
        if (d <= r - 0.1) {
          out[py * N + px] = dy > r * 0.28 || dx > r * 0.35 ? shadeCol : bodyCol;
        } else if (d <= r + 0.9 && !out[py * N + px]) {
          out[py * N + px] = edgeCol;
        }
      }
    }
  }

  return function(frame = 0) {
    out.set(baseBuf);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Gentle warm candlelight shimmer in downstairs and attic panes
    const flicker = Math.sin(ph * 2) * 0.1 + Math.sin(ph * 3 + 1.2) * 0.05;
    if (flicker > 0.02) {
      for (let y = 98; y < 123; y++) {
        for (let x = 67; x < 112; x++) {
          if (x === 89 || x === 90 || y === 110) continue;
          if (y >= 112 && ((x >= 72 && x < 86) || (x >= 98 && x < 108))) continue;
          const d = Math.hypot(x - 82, y - 105);
          if (d < 16 && bayer4(x, y) < flicker * 2.2) {
            out[y * N + x] = d < 8 ? glowRamp[5] : glowRamp[4];
          }
        }
      }
    }

    // Swinging coffee mug signboard on right wrought-iron bracket
    const sway = Math.sin(ph) * 0.13;
    const pivotX = 132, pivotY = 85;
    const ca = Math.cos(sway), sa = Math.sin(sway);
    for (let y = 0; y < SH; y++) {
      for (let x = 0; x < SW; x++) {
        const c = signBuf[y * SW + x];
        if (!c) continue;
        const lx = x - 13, ly = y - 1;
        const dx = Math.round(pivotX + lx * ca - ly * sa);
        const dy = Math.round(pivotY + lx * sa + ly * ca);
        if (dx >= 4 && dy >= 4 && dx <= N - 5 && dy <= N - 5) {
          out[dy * N + dx] = c;
        }
      }
    }

    // Cozy curling cream steam puffs rising smoothly from brick chimney
    const sEdge = hex("#8e8480");
    const sBody = hex("#fffaf0");
    const sShade = hex("#ddd4cc");
    for (let i = 0; i < 4; i++) {
      const p = (t + i * 0.25) % 1;
      const sx = 43 + Math.sin(p * Math.PI * 2 + i) * 5.5 + p * 12;
      const sy = 25 - p * 18;
      const sr = p < 0.72 ? 2.8 + p * 4.5 : (1 - p) / 0.28 * 6.0;
      if (sy > 9) drawSteamPuff(sx, sy, sr, sEdge, sBody, sShade);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_cafe_corner_hi;
},
function(){
const bld_book_store_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);
  const signBuf = new Uint32Array(26 * 24);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const slateRamp = [hex("#161a32"), hex("#222b4d"), hex("#303d69"), hex("#44568a"), hex("#5d74ad")];
  const navyAwning = [hex("#102248"), hex("#1a3870"), hex("#26529c"), hex("#3a72c4"), hex("#6299e0")];
  const creamAwning = [hex("#a69c8a"), hex("#ccc2ae"), hex("#ebe2d0"), hex("#f8f3e6"), hex("#fffef8")];
  const plasterRamp = [hex("#9e8368"), hex("#bd9e7e"), hex("#d8b996"), hex("#edd2ae"), hex("#fae8cc")];
  const woodRamp = [hex("#241510"), hex("#3f2418"), hex("#5e3622"), hex("#804b2d"), hex("#a4663d"), hex("#c78858")];
  const stoneRamp = [hex("#383a47"), hex("#525568"), hex("#6e7288"), hex("#9095ab"), hex("#b6bad0")];
  const glowRamp = [hex("#994c14"), hex("#cc781a"), hex("#f0a426"), hex("#ffcb42"), hex("#ffe67a"), hex("#fff7c8")];
  const bookCols = [
    hex("#c9343a"), hex("#2b7ec4"), hex("#e8a824"), hex("#2e8a56"),
    hex("#8a42b8"), hex("#d96a2a"), hex("#e8e0cf"), hex("#38568e")
  ];
  const goldCol = hex("#f4c448");
  const brassDark = hex("#9c681c");
  const ironCol = hex("#23222e");
  const ironLit = hex("#585870");
  const outDark = hex("#161524");
  const outMid = hex("#262238");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      baseBuf[y * N + x] = c;
      baseMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function drawSlateRoof(xTop0, xTop1, xBot0, xBot1, y0, y1) {
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / (y1 - y0);
      const lx0 = Math.round(xTop0 + (xBot0 - xTop0) * t);
      const lx1 = Math.round(xTop1 + (xBot1 - xTop1) * t);
      const row = Math.floor((y - y0) / 6);
      const ry = (y - y0) % 6;
      for (let x = lx0; x <= lx1; x++) {
        const sx = x + (row & 1) * 4;
        const col = Math.floor(sx / 8);
        const tx = ((sx % 8) + 8) % 8;
        let v = 0.62 - t * 0.22 - (x - lx0) / Math.max(1, lx1 - lx0) * 0.18;
        v += (hash(col * 11, row * 23) - 0.5) * 0.24;
        if (ry === 5) v -= 0.34;
        else if (ry === 0) v += 0.16;
        if (tx === 7) v -= 0.20;
        setB(x, y, pick(slateRamp, v, x, y, 0.32));
      }
    }
  }

  (function buildBookstore() {
    // Stone base curb (x: 34..142, y: 132..143)
    rectB(34, 132, 108, 11, (x, y) => {
      const row = Math.floor((y - 132) / 5);
      const sx = x + (row & 1) * 8;
      if ((y - 132) % 5 === 4 || sx % 16 === 15) return hex("#252734");
      const j = (hash(Math.floor(sx / 16), row) - 0.5) * 0.22;
      return pick(stoneRamp, 0.62 - (y - 132) / 22 + j, x, y, 0.3);
    });

    // Warm cream-plaster upper story wall (x: 42..134, y: 50..78)
    rectB(42, 50, 92, 28, (x, y) => pick(plasterRamp, 0.64 - (x - 42) * 0.003 - (y - 50) * 0.006 + (hash(x, y) - 0.5) * 0.1, x, y, 0.3));
    // Lower storefront rich dark walnut wall (x: 40..136, y: 78..132)
    rectB(40, 78, 96, 54, (x, y) => {
      const g = Math.sin(y * 0.8 + hash(x >> 2, y) * 1.1) * 0.06;
      return pick(woodRamp, 0.45 + g - (x - 40) * 0.002, x, y, 0.24);
    });

    // Pitched indigo-slate roof with ridge cap & tiny brass finial
    drawSlateRoof(52, 124, 34, 142, 24, 54);
    rectB(50, 22, 76, 4, (x, y) => pick(slateRamp, 0.72 - (y - 22) * 0.14, x, y, 0.2));
    // Decorative brass finials on ridge ends
    rectB(49, 19, 3, 4, goldCol);
    rectB(124, 19, 3, 4, goldCol);

    // Tall charming upper dormer housing glowing reading-lamp room
    drawSlateRoof(72, 104, 66, 110, 30, 38);
    rectB(72, 38, 32, 28, (x, y) => pick(woodRamp, 0.52 - (x - 72) * 0.008, x, y, 0.2));
    rectB(76, 42, 24, 21, (x, y) => {
      // Half-drawn linen curtains on sides
      if (x < 81 || x > 94) {
        const fold = Math.sin(x * 1.6) * 0.08;
        return pick(creamAwning, 0.68 + fold - (y - 42) * 0.015, x, y, 0.2);
      }
      if (x === 87 || x === 88 || y === 52) return woodRamp[1];
      return pick(glowRamp, 0.76 - (y - 42) * 0.02, x, y, 0.25);
    });
    rectB(73, 63, 30, 3, (x, y) => pick(woodRamp, 0.72 - (y - 63) * 0.18, x, y, 0.2));

    // Scalloped navy-blue & cream awning across storefront
    for (let y = 68; y <= 82; y++) {
      const t = (y - 68) / 14;
      const x0 = Math.round(41 - t * 6);
      const x1 = Math.round(135 + t * 6);
      for (let x = x0; x <= x1; x++) {
        const stripe = Math.floor(((x - x0) / Math.max(1, x1 - x0)) * 10) % 2 === 0;
        const ramp = stripe ? navyAwning : creamAwning;
        const weave = ((x + y) % 3 === 0 ? -0.08 : 0.04);
        setB(x, y, pick(ramp, 0.78 - t * 0.26 + weave - (x - x0) * 0.001, x, y, 0.22));
      }
    }
    // Scalloped valance with tiny gold trim edge
    for (let x = 35; x <= 141; x++) {
      const local = (x - 35) % 11;
      const stripe = Math.floor((x - 35) / 11) % 2 === 0;
      const dropH = Math.round(4 + Math.sin(local / 10 * Math.PI) * 4);
      for (let dy = 0; dy < dropH; dy++) {
        const ramp = stripe ? navyAwning : creamAwning;
        setB(x, 83 + dy, dy === dropH - 1 ? goldCol : pick(ramp, 0.56 - dy * 0.06, x, 83 + dy, 0.2));
      }
    }
    // Cast shadow beneath awning
    rectB(40, 88, 96, 4, (x, y) => pick(woodRamp, 0.15 + (y - 88) * 0.04, x, y, 0.15));

    // Left-side wooden paneled shop door (x: 47..67, y: 92..132)
    rectB(46, 91, 22, 41, (x, y) => pick(woodRamp, 0.34, x, y, 0.2));
    rectB(49, 94, 16, 15, (x, y) => {
      if (x === 56 || x === 57 || y === 101) return woodRamp[1];
      return pick(glowRamp, 0.70 - (y - 94) * 0.025, x, y, 0.22);
    });
    rectB(49, 113, 16, 15, (x, y) => {
      const b = x === 49 || y === 113 ? 0.12 : (x === 64 || y === 127 ? -0.18 : 0);
      return pick(woodRamp, 0.46 + b, x, y, 0.2);
    });
    rectB(62, 112, 3, 3, goldCol);

    // Huge glowing bay display showcase packed with colorful books (x: 73..131, y: 93..126)
    rectB(71, 91, 62, 37, (x, y) => pick(woodRamp, 0.32 + (y === 91 ? 0.18 : 0), x, y, 0.2));
    rectB(73, 93, 58, 32, (x, y) => pick(glowRamp, 0.56 - (y - 93) * 0.015, x, y, 0.2));
    // Three stocked wooden bookshelves filled with varied colorful book spines
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = 102 + shelf * 10;
      rectB(73, sy, 58, 2, woodRamp[2]);
      let bx = 74;
      let bi = shelf * 17;
      while (bx < 128) {
        const bw = 3 + ((bi * 7 + shelf * 3) % 3);
        const bh = 6 + ((bi * 5) % 3);
        const bc = bookCols[bi % bookCols.length];
        for (let y = sy - bh; y < sy; y++) {
          for (let x = bx; x < Math.min(130, bx + bw - 1); x++) {
            const topBand = y === sy - bh || y === sy - 2;
            const c = topBand ? (bi % 3 === 0 ? goldCol : bc) : bc;
            setB(x, y, x === bx ? pack(Math.min(255, (c & 255) + 28), Math.min(255, ((c >> 8) & 255) + 28), Math.min(255, ((c >> 16) & 255) + 28)) : c);
          }
        }
        bx += bw;
        bi++;
      }
    }
    // Delicate glass mullion bars + diagonal faint glass reflection streaks
    rectB(101, 93, 2, 32, woodRamp[1]);
    rectB(73, 108, 58, 2, woodRamp[1]);
    rectB(69, 126, 66, 4, (x, y) => pick(woodRamp, 0.72 - (y - 126) * 0.16, x, y, 0.2));

    // Tiny potted fern box on right corner
    rectB(124, 125, 11, 8, (x, y) => pick(woodRamp, 0.48 - (y - 125) * 0.03, x, y, 0.2));
    for (let y = 117; y <= 125; y++) {
      for (let x = 123; x <= 135; x++) {
        if (Math.hypot(x - 129, (y - 122) * 1.4) < 6 + (hash(x, y) - 0.5) * 2) {
          setB(x, y, pick([hex("#1a4528"), hex("#2e743c"), hex("#52ad56"), hex("#82d474")], 0.65 - (y - 117) * 0.08, x, y, 0.2));
        }
      }
    }

    // Left-side wrought-iron bracket holding swinging open-book sign
    rectB(18, 63, 22, 3, ironCol);
    rectB(18, 63, 22, 1, ironLit);
    for (let i = 0; i < 8; i++) {
      setB(39 - i, 71 - i, ironCol);
      setB(38 - i, 71 - i, ironLit);
    }
    setB(17, 62, goldCol);
    setB(17, 63, brassDark);

    // Selective dark navy-plum contour
    const tmp = new Uint32Array(baseBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (baseMask[i]) continue;
        if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
          tmp[i] = y > 96 || x > 125 ? outDark : outMid;
        }
      }
    }
    baseBuf.set(tmp);
  })();

  // Pre-render hanging open-book signboard (26 x 24)
  (function buildSign() {
    const W = 26;
    // Hanging chains
    signBuf[1 * W + 6] = ironCol; signBuf[2 * W + 6] = ironLit;
    signBuf[1 * W + 19] = ironCol; signBuf[2 * W + 19] = ironLit;
    // Navy wood plaque frame
    for (let y = 3; y <= 21; y++) {
      for (let x = 2; x <= 23; x++) {
        const rim = x === 2 || x === 23 || y === 3 || y === 21;
        const inner = x === 3 || x === 22 || y === 4 || y === 20;
        signBuf[y * W + x] = rim ? ironCol : inner ? goldCol : pick(navyAwning, 0.55 - (y - 3) * 0.015, x, y, 0.2);
      }
    }
    // Open ivory book emblem on plaque
    for (let y = 7; y <= 17; y++) {
      for (let x = 5; x <= 20; x++) {
        const spine = x === 12 || x === 13;
        const lift = x < 12 ? Math.round((12 - x) * -0.15) : Math.round((x - 13) * -0.15);
        const yy = y + lift;
        if (yy < 6 || yy > 19) continue;
        if (y === 17) signBuf[yy * W + x] = hex("#b86b24");
        else if (spine) signBuf[yy * W + x] = hex("#c8b8a0");
        else signBuf[yy * W + x] = (y % 2 === 0 && x > 6 && x < 19 && x !== 11 && x !== 14) ? hex("#7880a0") : hex("#fffcf2");
      }
    }
  })();

  function drawSparkle(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    cx = Math.round(cx);
    cy = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) < r * 0.45 ? hex("#ffffff") : hex("#ffe47a");
      if (cx + i >= 4 && cx + i <= N - 5) out[cy * N + (cx + i)] = c;
      if (cy + i >= 4 && cy + i <= N - 5) out[(cy + i) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    out.set(baseBuf);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Warm golden lamp glow softly breathes upstairs & in book showcase
    const pulse = (Math.sin(ph) * 0.5 + 0.5) * 0.24;
    if (pulse > 0.04) {
      for (let y = 43; y < 62; y++) {
        for (let x = 81; x < 95; x++) {
          if (x === 87 || x === 88 || y === 52) continue;
          if (bayer4(x, y) < pulse * 2.1) out[y * N + x] = glowRamp[5];
        }
      }
    }

    // Swinging open-book signboard on left bracket
    const sway = Math.sin(ph) * 0.12;
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const px0 = 28, py0 = 66;
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 26; x++) {
        const c = signBuf[y * 26 + x];
        if (!c) continue;
        const dx = Math.round(px0 + (x - 13) * ca - (y - 1) * sa);
        const dy = Math.round(py0 + (x - 13) * sa + (y - 1) * ca);
        if (dx >= 4 && dy >= 4 && dx <= N - 5 && dy <= N - 5) out[dy * N + dx] = c;
      }
    }

    // Crisp diagonal glass glint passing slowly across book showcase
    const glintX = ((t * 1.4) % 1.4 - 0.2) * 85 + 70;
    for (let y = 93; y < 125; y++) {
      const gx = Math.round(glintX - (y - 93) * 0.65);
      for (let dx = 0; dx < 2; dx++) {
        const x = gx + dx;
        if (x >= 74 && x <= 129 && x !== 101 && x !== 102 && y !== 108 && y !== 109) {
          if ((y + x) % 2 === 0) out[y * N + x] = hex("#fffbe0");
        }
      }
    }

    // Twinkling cozy golden sparkles near sign & roof
    drawSparkle(24, 96, 3 + Math.sin(ph) * 2.8);
    drawSparkle(136, 46, 3.5 + Math.sin(ph + 2.2) * 2.8);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_book_store_hi;
},
function(){
const bld_candy_shop_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);
  const candyBuf = new Uint32Array(66 * 34);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const pinkRamp = [hex("#8f244e"), hex("#bf3868"), hex("#e85888"), hex("#ff82aa"), hex("#ffb0cb"), hex("#ffe0ec")];
  const creamRamp = [hex("#a88b82"), hex("#cbb0a4"), hex("#ebd5c6"), hex("#faece0"), hex("#fffaf4"), hex("#ffffff")];
  const stuccoRamp = [hex("#b3938d"), hex("#d1b2aa"), hex("#ead0c6"), hex("#f8e6dc"), hex("#fff7f2")];
  const mintRamp = [hex("#18645c"), hex("#248a7e"), hex("#3eb5a2"), hex("#6ed4c0"), hex("#a8ebe0")];
  const goldRamp = [hex("#8f5a12"), hex("#c7861e"), hex("#f0b836"), hex("#ffdc68"), hex("#fff4b8")];
  const stoneRamp = [hex("#584d5e"), hex("#786a7f"), hex("#9e8ea6"), hex("#c4b4cc"), hex("#e4d6ea")];
  const glassRamp = [hex("#785c94"), hex("#a878ba"), hex("#dba4e0"), hex("#f8d2f4"), hex("#fff2fc")];
  const leafRamp = [hex("#1d5432"), hex("#307e46"), hex("#50b05e"), hex("#80d980")];
  const outDark = hex("#3b152a");
  const outMid = hex("#612642");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      baseBuf[y * N + x] = c;
      baseMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }

  (function buildShop() {
    // Pastel stone terrace step
    rectB(20, 131, 124, 12, (x, y) => {
      const row = Math.floor((y - 131) / 6);
      const sx = x + (row & 1) * 8;
      if ((y - 131) % 6 === 5 || sx % 16 === 15) return hex("#3d3145");
      const j = (hash(Math.floor(sx / 16), row) - 0.5) * 0.22;
      return pick(stoneRamp, 0.68 - (y - 131) / 24 + j, x, y, 0.28);
    });

    // Pastel peach-cream stucco facade (x: 28..136, y: 80..131)
    rectB(28, 80, 108, 51, (x, y) => pick(stuccoRamp, 0.72 - (x - 28) * 0.002 - (y - 80) * 0.003 + (hash(x, y) - 0.5) * 0.09, x, y, 0.25));
    // Candy-cane striped pilasters on outer corners
    for (let y = 80; y < 131; y++) {
      for (const cx of [27, 132]) {
        for (let dx = 0; dx < 5; dx++) {
          const stripe = Math.floor((y + dx) / 6) % 2 === 0;
          const v = 0.76 - dx * 0.09;
          setB(cx + dx, y, pick(stripe ? pinkRamp : creamRamp, v, cx + dx, y, 0.2));
        }
      }
    }

    // Plump curved circus-dome striped roof (pink & white awning!)
    const rCx = 82, rBot = 78;
    for (let y = 41; y <= rBot; y++) {
      const u = clamp((rBot - y) / 37, 0, 1);
      const halfW = Math.round(62 * Math.pow(1 - Math.pow(u, 1.8), 0.45));
      for (let x = rCx - halfW; x <= rCx + halfW; x++) {
        // Fan stripes curving from apex outward
        const fan = (x - rCx) / Math.max(8, halfW);
        const stripe = Math.floor((fan + 1) * 5.0) % 2 === 0;
        const ramp = stripe ? pinkRamp : creamRamp;
        const gloss = Math.abs(fan + 0.32) < 0.16 && u > 0.25 && u < 0.85 ? 0.22 : 0;
        const light = 0.62 + u * 0.20 - fan * 0.18 + gloss;
        setB(x, y, pick(ramp, light, x, y, 0.26));
      }
    }
    // Scalloped cream-lace frosting valance along roofline
    for (let x = 20; x <= 144; x++) {
      const local = (x - 20) % 12;
      const dropH = Math.round(5 + Math.sin(local / 11 * Math.PI) * 5.5);
      const stripe = Math.floor((x - 20) / 12) % 2 === 0;
      for (let dy = 0; dy < dropH; dy++) {
        const isEdge = dy >= dropH - 2;
        setB(x, 79 + dy, isEdge ? creamRamp[5] : pick(stripe ? pinkRamp : creamRamp, 0.58 - dy * 0.04, x, 79 + dy, 0.2));
      }
    }
    // Shadow beneath scalloped roof
    rectB(32, 87, 100, 4, (x, y) => pick(stuccoRamp, 0.22 + (y - 87) * 0.05, x, y, 0.18));

    // Mint-green arched wooden door with glowing heart pane (x: 38..67, y: 92..131)
    for (let y = 92; y < 131; y++) {
      for (let x = 38; x <= 67; x++) {
        const arch = y < 106 ? Math.hypot((x - 52.5) / 14.5, (y - 106) / 14) <= 1.0 : true;
        if (!arch) continue;
        const rim = x <= 40 || x >= 65 || (y < 106 && Math.hypot((x - 52.5) / 12.2, (y - 106) / 11.8) > 0.94);
        if (rim) {
          setB(x, y, pick(creamRamp, 0.72, x, y, 0.18));
          continue;
        }
        const v = 0.62 - (x - 38) * 0.008 - (y - 92) * 0.004;
        setB(x, y, pick(mintRamp, v, x, y, 0.22));
      }
    }
    // Heart-shaped glowing rose-pink door pane
    for (let y = 100; y <= 116; y++) {
      for (let x = 44; x <= 61; x++) {
        const hx = (x - 52.5) / 6.2;
        const hy = (108 - y) / 5.8;
        const eq = Math.pow(hx * hx + hy * hy - 1, 3) - hx * hx * hy * hy * hy;
        if (eq <= 0) {
          setB(x, y, pick(pinkRamp, 0.74 - hy * 0.18 - hx * 0.08, x, y, 0.22));
        }
      }
    }
    rectB(61, 118, 3, 3, goldRamp[3]);

    // Large gold-framed candy showcase on right (x: 75..127, y: 96..126)
    rectB(73, 94, 56, 33, (x, y) => pick(goldRamp, 0.68 - (y - 94) * 0.015, x, y, 0.2));
    rectB(76, 97, 50, 26, (x, y) => pick(glassRamp, 0.56 - (y - 97) * 0.015, x, y, 0.22));
    // Cute pastel cupcakes & candy apothecary jars inside display
    // Shelf line
    rectB(76, 118, 50, 5, creamRamp[4]);
    // Cupcake 1 (pink icing)
    rectB(81, 113, 8, 5, hex("#c88248"));
    for (let dy = -4; dy <= 0; dy++) {
      const hw = 4 - Math.abs(dy) * 0.7;
      for (let dx = -hw; dx <= hw; dx++) setB(Math.round(85 + dx), 113 + dy, pinkRamp[dy < -2 ? 4 : 2]);
    }
    setB(85, 108, hex("#ff2c55"));
    // Tall lollipop jar (center)
    rectB(95, 104, 10, 14, hex("#e8f8ff"));
    rectB(96, 107, 8, 10, hex("#fff5fc"));
    setB(98, 109, pinkRamp[2]); setB(99, 109, pinkRamp[3]);
    setB(101, 111, mintRamp[2]); setB(102, 111, mintRamp[3]);
    setB(98, 113, goldRamp[3]); setB(101, 114, pinkRamp[2]);
    rectB(96, 102, 8, 3, goldRamp[2]);
    // Cupcake 2 (mint icing)
    rectB(111, 113, 8, 5, hex("#c88248"));
    for (let dy = -4; dy <= 0; dy++) {
      const hw = 4 - Math.abs(dy) * 0.7;
      for (let dx = -hw; dx <= hw; dx++) setB(Math.round(115 + dx), 113 + dy, mintRamp[dy < -2 ? 4 : 2]);
    }
    setB(115, 108, goldRamp[4]);
    // Mini scalloped striped awning over display
    for (let x = 72; x <= 130; x++) {
      const stripe = Math.floor((x - 72) / 7) % 2 === 0;
      const drop = 4 + Math.round(Math.sin(((x - 72) % 7) / 6 * Math.PI) * 2);
      for (let dy = 0; dy < drop; dy++) setB(x, 92 + dy, stripe ? pinkRamp[2] : creamRamp[4]);
    }
    rectB(71, 125, 60, 4, (x, y) => pick(creamRamp, 0.78 - (y - 125) * 0.14, x, y, 0.2));

    // Tiny leafy berry bushes flanking terrace corners
    for (const bx of [26, 138]) {
      for (let y = 120; y <= 132; y++) {
        for (let x = bx - 8; x <= bx + 8; x++) {
          if (Math.hypot((x - bx) / 7.5, (y - 127) / 6) < 1 + (hash(x, y) - 0.5) * 0.25) {
            setB(x, y, pick(leafRamp, 0.65 - (y - 120) * 0.06, x, y, 0.25));
          }
        }
      }
      setB(bx - 3, 124, pinkRamp[2]);
      setB(bx + 2, 126, pinkRamp[3]);
    }

    // Selective berry-plum outline
    const tmp = new Uint32Array(baseBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (baseMask[i]) continue;
        if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
          tmp[i] = y > 96 || x > 120 ? outDark : outMid;
        }
      }
    }
    baseBuf.set(tmp);
  })();

  // Build giant wrapped bonbon candy rooftop sign (66 x 34)
  (function buildCandySign() {
    const W = 66, H = 34;
    const cx = 33, cy = 17;
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const dx = x - cx, dy = y - cy;
        // Center plump oval candy
        const inOval = (dx * dx) / 225 + (dy * dy) / 144 <= 1.0;
        // Flared twisted wrapper ends left and right
        const inLeft = dx < -12 && dx >= -30 && Math.abs(dy) <= 4 + (-12 - dx) * 0.55;
        const inRight = dx > 12 && dx <= 30 && Math.abs(dy) <= 4 + (dx - 12) * 0.55;
        if (!inOval && !inLeft && !inRight) continue;
        let col = 0;
        if (inOval) {
          const ang = Math.atan2(dy, dx);
          const rad = Math.hypot(dx, dy);
          const swirl = Math.sin(ang * 2 + rad * 0.42);
          const v = 0.68 - dy * 0.025 - dx * 0.015;
          col = pick(swirl > 0 ? pinkRamp : creamRamp, v, x, y, 0.25);
          if (Math.hypot(dx + 6, dy + 5) < 3.4) col = creamRamp[5];
        } else {
          // Gold & pink crinkled wrapper wings
          const fold = Math.sin(dy * 0.9) * 0.14;
          col = pick(Math.abs(dy) < 4 ? goldRamp : creamRamp, 0.68 + fold - Math.abs(dx) * 0.008, x, y, 0.2);
        }
        candyBuf[y * W + x] = col;
      }
    }
    // Crisp plum outline on candy sign
    const tmp = new Uint32Array(candyBuf);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (candyBuf[i]) continue;
        if (candyBuf[i - 1] || candyBuf[i + 1] || candyBuf[i - W] || candyBuf[i + W]) {
          tmp[i] = outMid;
        }
      }
    }
    candyBuf.set(tmp);
  })();

  function drawStar(cx, cy, r, cEdge) {
    r = Math.round(r);
    if (r < 2) return;
    cx = Math.round(cx);
    cy = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) < r * 0.45 ? hex("#ffffff") : goldRamp[3];
      if (cx + i >= 4 && cx + i <= N - 5) out[cy * N + (cx + i)] = col;
      if (cy + i >= 4 && cy + i <= N - 5) out[(cy + i) * N + cx] = col;
    }
    if (cEdge && r >= 4) {
      out[(cy - 1) * N + (cx - 1)] = cEdge;
      out[(cy - 1) * N + (cx + 1)] = cEdge;
      out[(cy + 1) * N + (cx - 1)] = cEdge;
      out[(cy + 1) * N + (cx + 1)] = cEdge;
    }
  }

  return function(frame = 0) {
    out.set(baseBuf);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Gently rocking giant wrapped bonbon rooftop sign
    const rot = Math.sin(ph) * 0.085;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pcx = 82, pcy = 34;
    for (let y = 0; y < 34; y++) {
      for (let x = 0; x < 66; x++) {
        const c = candyBuf[y * 66 + x];
        if (!c) continue;
        const lx = x - 33, ly = y - 17;
        const dx = Math.round(pcx + lx * ca - ly * sa);
        const dy = Math.round(pcy + lx * sa + ly * ca);
        if (dx >= 4 && dy >= 4 && dx <= N - 5 && dy <= N - 5) out[dy * N + dx] = c;
      }
    }

    // Sweet diagonal gloss sheen across showcase pane
    const gx = ((t * 1.5) % 1.5 - 0.2) * 80 + 70;
    for (let y = 98; y < 118; y++) {
      const xx = Math.round(gx - (y - 98) * 0.55);
      if (xx >= 77 && xx <= 124 && (xx + y) % 2 === 0) out[y * N + xx] = hex("#ffffff");
    }

    // Twinkling pastel & golden sugar star sparkles
    drawStar(36, 36, 4 + Math.sin(ph) * 3.5, pinkRamp[3]);
    drawStar(128, 32, 4.5 + Math.sin(ph + 2.0) * 3.8, goldRamp[3]);
    drawStar(22, 68, 3 + Math.sin(ph + 4.1) * 2.5, mintRamp[3]);
    drawStar(140, 88, 3.2 + Math.sin(ph + 1.0) * 2.8, pinkRamp[3]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_candy_shop_hi;
},
function(){
const bld_train_station_mini_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer4(x, y) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function pick(ramp, v, x, y, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer4(x, y) - 0.5) * (d || 0.3)), 0, ramp.length - 1)];
  }

  const roofRamp = [hex("#591a1a"), hex("#802624"), hex("#aa342e"), hex("#cf4a3c"), hex("#ea6d54")];
  const woodRamp = [hex("#382112"), hex("#57351e"), hex("#784c2c"), hex("#9e683e"), hex("#c28956"), hex("#dea872")];
  const darkTrim = [hex("#24140d"), hex("#3a2216"), hex("#543220"), hex("#70442c")];
  const stoneRamp = [hex("#3a3c42"), hex("#555961"), hex("#737882"), hex("#969ca6"), hex("#bcc2cc")];
  const mossRamp = [hex("#1f4422"), hex("#326932"), hex("#4d9143"), hex("#73ba58")];
  const glowRamp = [hex("#8f4a12"), hex("#c7781c"), hex("#f0a82a"), hex("#ffcf4c"), hex("#fff0a8")];
  const flagRamp = [hex("#1a3c78"), hex("#2658b0"), hex("#3d7ee0"), hex("#72b2ff")];
  const brassCol = hex("#f0c448");
  const outDark = hex("#1f1210");
  const outMid = hex("#3b201b");

  function setB(x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) {
      baseBuf[y * N + x] = c;
      baseMask[y * N + x] = 1;
    }
  }
  function rectB(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) setB(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }

  function drawLine(x0, y0, x1, y1, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      if (x >= 4 && y >= 4 && x <= N - 5 && y <= N - 5) out[y * N + x] = c;
    }
  }

  (function buildStation() {
    // Stone platform foundation base (x: 18..146, y: 129..142)
    rectB(18, 129, 128, 13, (x, y) => {
      const row = Math.floor((y - 129) / 6);
      const sx = x + (row & 1) * 9;
      if ((y - 129) % 6 === 5 || sx % 18 === 17) return hex("#26282e");
      const j = (hash(Math.floor(sx / 18), row) - 0.5) * 0.24;
      const moss = y < 134 && hash(x >> 1, y) > 0.72 && (x < 40 || x > 120);
      return moss ? pick(mossRamp, 0.55, x, y, 0.2) : pick(stoneRamp, 0.62 - (y - 129) / 26 + j, x, y, 0.28);
    });

    // Horizontal timber plank station building walls (x: 26..138, y: 84..129)
    rectB(26, 84, 112, 45, (x, y) => {
      const plank = (y - 84) % 5;
      const row = Math.floor((y - 84) / 5);
      const j = (hash(row * 17, Math.floor(x / 20)) - 0.5) * 0.14;
      let v = 0.58 - (x - 26) * 0.002 - (y - 84) * 0.002 + j;
      if (plank === 4) v -= 0.28;
      else if (plank === 0) v += 0.12;
      return pick(woodRamp, v, x, y, 0.25);
    });
    // Vertical dark timber corner & structural posts
    for (const px of [26, 60, 102, 133]) {
      rectB(px, 84, 5, 45, (x, y) => pick(darkTrim, 0.62 - (x - px) * 0.14, x, y, 0.2));
    }
    // Shadow beneath steep overhanging roof eaves
    rectB(26, 84, 112, 5, (x, y) => pick(woodRamp, 0.18 + (y - 84) * 0.04, x, y, 0.15));

    // Steep red terracotta tiled gabled roof (y: 38..86)
    for (let y = 38; y <= 85; y++) {
      const t = (y - 38) / 47;
      const lx0 = Math.round(44 - t * 24);
      const lx1 = Math.round(120 + t * 24);
      const row = Math.floor((y - 38) / 6);
      const ry = (y - 38) % 6;
      for (let x = lx0; x <= lx1; x++) {
        const sx = x + (row & 1) * 4;
        const col = Math.floor(sx / 8);
        const tx = ((sx % 8) + 8) % 8;
        let v = 0.68 - t * 0.18 - (x - lx0) / Math.max(1, lx1 - lx0) * 0.18;
        v += (hash(col * 13, row * 31) - 0.5) * 0.22;
        if (ry === 5) v -= 0.34;
        else if (ry === 0) v += 0.14;
        if (tx === 7) v -= 0.22;
        setB(x, y, pick(roofRamp, v, x, y, 0.28));
      }
    }
    // Ridge beam cap
    rectB(42, 36, 80, 4, (x, y) => pick(darkTrim, 0.68 - (y - 36) * 0.16, x, y, 0.2));
    // Weathervane flagpole atop center ridge
    rectB(80, 14, 4, 24, (x, y) => pick(darkTrim, x === 81 ? 0.72 : 0.34, x, y, 0.15));
    rectB(79, 13, 6, 3, brassCol);

    // Center triangular clock gable dormer
    for (let y = 44; y <= 85; y++) {
      const hw = Math.min(26, Math.round((y - 42) * 0.92));
      for (let x = 82 - hw; x <= 82 + hw; x++) {
        const isEave = Math.abs(x - 82) >= hw - 3 || y <= 46;
        if (isEave) {
          setB(x, y, pick(darkTrim, 0.58 - (x - 82) * 0.01, x, y, 0.18));
        } else {
          setB(x, y, pick(woodRamp, 0.68 - (y - 44) * 0.004, x, y, 0.2));
        }
      }
    }
    // Crisp round station clock with brass bezel & tick marks
    const clkX = 82, clkY = 70;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 13.0) continue;
        if (d > 10.6) {
          setB(clkX + dx, clkY + dy, pick(brassCol === hex("#f0c448") ? [hex("#6b440e"), hex("#b57b1b"), hex("#e8b636"), hex("#fff0a0")] : roofRamp, 0.65 - dx * 0.03 - dy * 0.03, clkX + dx, clkY + dy, 0.2));
        } else {
          const face = d > 9.3 ? hex("#d6ccb8") : (dx + dy > 5 ? hex("#ede5d4") : hex("#fffdf5"));
          setB(clkX + dx, clkY + dy, face);
        }
      }
    }
    // Hour tick dots (12, 3, 6, 9)
    setB(clkX, clkY - 8, outDark); setB(clkX, clkY + 8, outDark);
    setB(clkX - 8, clkY, outDark); setB(clkX + 8, clkY, outDark);

    // Arched ticket gate entrance (left-center) x: 34..58, y: 95..129
    rectB(34, 94, 24, 35, hex("#1a100c"));
    rectB(36, 96, 20, 33, hex("#2b1c18"));
    // Warm wooden ticket counter inside + glowing hanging brass lantern
    rectB(36, 114, 20, 15, (x, y) => pick(woodRamp, 0.34, x, y, 0.2));
    // Hanging brass lantern inside archway
    rectB(45, 96, 2, 4, hex("#383430"));
    rectB(43, 100, 6, 7, (x, y) => (x === 43 || x === 48 || y === 100 || y === 106) ? brassCol : glowRamp[4]);

    // Glowing waiting-room glass center (x: 68..99, y: 95..117)
    rectB(66, 93, 35, 26, (x, y) => pick(darkTrim, 0.56, x, y, 0.2));
    rectB(69, 96, 29, 20, (x, y) => {
      if (x === 83 || x === 84 || y === 105) return darkTrim[1];
      return pick(glowRamp, 0.68 - (y - 96) * 0.02 + (x < 83 ? 0.08 : -0.04), x, y, 0.2);
    });
    rectB(65, 117, 37, 3, (x, y) => pick(woodRamp, 0.72 - (y - 117) * 0.18, x, y, 0.2));

    // Slatted wooden passenger bench on right porch (x: 109..132, y: 112..129)
    rectB(110, 114, 21, 3, (x, y) => pick(woodRamp, 0.70 - (y - 114) * 0.1, x, y, 0.15));
    rectB(110, 118, 21, 3, (x, y) => pick(woodRamp, 0.64 - (y - 118) * 0.1, x, y, 0.15));
    rectB(109, 122, 23, 3, (x, y) => pick(woodRamp, 0.74 - (y - 122) * 0.12, x, y, 0.15));
    rectB(111, 113, 2, 16, darkTrim[1]);
    rectB(128, 113, 2, 16, darkTrim[1]);

    // Potted green fern/shrub on left corner
    rectB(20, 120, 12, 9, (x, y) => pick(roofRamp, 0.48 - (x - 20) * 0.03, x, y, 0.2));
    for (let y = 110; y <= 121; y++) {
      for (let x = 18; x <= 34; x++) {
        if (Math.hypot((x - 26) / 7.5, (y - 116) / 6) < 1 + (hash(x, y) - 0.5) * 0.28) {
          setB(x, y, pick(mossRamp, 0.72 - (y - 110) * 0.05, x, y, 0.25));
        }
      }
    }

    // Selective dark outline
    const tmp = new Uint32Array(baseBuf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (baseMask[i]) continue;
        if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
          tmp[i] = y > 96 || x > 125 ? outDark : outMid;
        }
      }
    }
    baseBuf.set(tmp);
  })();

  return function(frame = 0) {
    out.set(baseBuf);
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const t = f / PERIOD;
    const ph = t * Math.PI * 2;

    // Animated waving blue pennant flag atop weathervane pole
    for (let dx = 0; dx < 28; dx++) {
      const wave = Math.sin(dx * 0.28 - ph * 2.0) * (dx * 0.14);
      const halfH = Math.max(0.8, 6.2 * (1 - dx / 30));
      const cy = 22 + wave;
      for (let dy = -Math.ceil(halfH) - 1; dy <= Math.ceil(halfH) + 1; dy++) {
        const x = 84 + dx;
        const y = Math.round(cy + dy);
        if (x < 5 || y < 5 || x > N - 6 || y > N - 6) continue;
        if (Math.abs(dy) <= halfH) {
          const light = 0.62 - (dy / Math.max(1, halfH)) * 0.28 + Math.cos(dx * 0.28 - ph * 2.0) * 0.18;
          out[y * N + x] = dy > halfH - 1.2 && dx < 18 ? brassCol : pick(flagRamp, light, x, y, 0.2);
        } else if (Math.abs(dy) <= halfH + 1.0 && !out[y * N + x]) {
          out[y * N + x] = outDark;
        }
      }
    }

    // Animated station clock hands (smooth minute hand sweep + slow hour hand)
    const minAng = -Math.PI / 2 + t * Math.PI * 2;
    const hrAng = -Math.PI / 2 + 0.8 + t * (Math.PI / 6);
    drawLine(82, 70, 82 + Math.cos(hrAng) * 5.2, 70 + Math.sin(hrAng) * 5.2, hex("#2b1c18"));
    drawLine(82, 70, 82 + Math.cos(minAng) * 7.8, 70 + Math.sin(minAng) * 7.8, hex("#8f1c1c"));
    out[70 * N + 82] = brassCol;

    // Warm ticket lantern flicker halo
    const glow = Math.sin(ph * 3) * 0.5 + 0.5;
    if (glow > 0.3) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d >= 2.8 && d < 4.8 && bayer4(46 + dx, 103 + dy) < glow * 0.55) {
            out[(103 + dy) * N + (46 + dx)] = glowRamp[3];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_train_station_mini_hi;
}
]);
