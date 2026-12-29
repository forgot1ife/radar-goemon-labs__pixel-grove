window.pixelBatch("6991-hi",[
function(){
const amber_lantern_staff_hi = (() => {
  // 琥珀の灯火が宿る旅人の長杖　12fps・48コマ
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
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(v * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const bark = R("#221210", "#331a14", "#47251a", "#5c311f", "#734027", "#8c5130", "#a6673d", "#c28050", "#d99b6a");
  const leather = R("#2c130d", "#451e13", "#612c1a", "#7f3c22", "#9e502d", "#bc693d", "#d48452");
  const brass = R("#2d1b0c", "#4d2f11", "#714917", "#996820", "#c28d2c", "#e4b445", "#f8d46c", "#fff0a8");
  const amber = R("#5a1f05", "#8a3208", "#ba4b0c", "#e36d12", "#f8941c", "#ffb82c", "#ffd654", "#ffeb8a", "#fff7c8");
  const moss = R("#142b1a", "#214526", "#336634", "#4e8c44", "#73b254", "#a0d46d", "#c8eb94");
  const gem = R("#123b2c", "#1d6346", "#2e9162", "#4ec484", "#8ce8ad", "#d4ffe0");
  const outDark = hex("#26120e");
  const outWarm = hex("#452114");

  // Spline for gnarled staff curving up and hooking right
  const ctrl = [
    [32, 146, 5.8], [41, 128, 6.1], [50, 108, 6.3], [58, 88, 6.5],
    [60, 68, 6.2], [58, 48, 6.6], [62, 31, 6.4], [74, 21, 5.8],
    [90, 22, 5.1], [103, 30, 4.3], [109, 41, 3.6]
  ];
  const samples = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let k = 0; k < 24; k++) {
      const t = k / 24, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      const r = p1[2] + (p2[2] - p1[2]) * t;
      samples.push([x, y, r, i + t]);
    }
  }
  const pivotX = 109, pivotY = 42;

  // Render static staff into precomputed buffer by bounding around spline samples (fast init!)
  const staffRaw = new Uint32Array(N * N);
  const staffOcc = new Uint8Array(N * N);
  const bestDist = new Float32Array(N * N);
  bestDist.fill(999);
  const bestSideArr = new Float32Array(N * N);
  const bestNxArr = new Float32Array(N * N);
  const bestNyArr = new Float32Array(N * N);
  const bestSArr = new Float32Array(N * N);
  const bestRArr = new Float32Array(N * N);

  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    const burl = Math.sin(s[3] * 3.1) * 0.65 + (s[3] > 3.2 && s[3] < 3.9 ? 1.5 : 0);
    const rr = s[2] + burl * 0.45;
    const prev = samples[Math.max(0, i - 1)], next = samples[Math.min(samples.length - 1, i + 1)];
    const tx = next[0] - prev[0], ty = next[1] - prev[1];
    const tl = Math.hypot(tx, ty) || 1;
    const nxx = -ty / tl, nyy = tx / tl;
    const x0 = Math.max(4, Math.floor(s[0] - rr - 1));
    const x1 = Math.min(N - 5, Math.ceil(s[0] + rr + 1));
    const y0 = Math.max(4, Math.floor(s[1] - rr - 1));
    const y1 = Math.min(N - 5, Math.ceil(s[1] + rr + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - s[0], dy = y - s[1];
        const d = Math.hypot(dx, dy);
        if (d >= rr) continue;
        const idx = y * N + x;
        const signed = d - rr;
        if (signed < bestDist[idx]) {
          bestDist[idx] = signed;
          const side = (dx * nxx + dy * nyy) / (rr || 1);
          bestSideArr[idx] = side;
          bestNxArr[idx] = nxx * side;
          bestNyArr[idx] = nyy * side;
          bestSArr[idx] = s[3];
          bestRArr[idx] = rr;
          staffOcc[idx] = 1;
        }
      }
    }
  }

  for (let y = 10; y < 158; y++) {
    for (let x = 18; x < 126; x++) {
      const idx = y * N + x;
      if (!staffOcc[idx]) continue;
      const bestSide = bestSideArr[idx];
      const bestNx = bestNxArr[idx];
      const bestNy = bestNyArr[idx];
      const bestS = bestSArr[idx];
      const bestR = bestRArr[idx];
      const bestD = bestDist[idx] + bestR;
      const z = Math.sqrt(Math.max(0, 1 - bestSide * bestSide));
      // Key light from upper-left + warm amber bounce from lantern on right
      const key = Math.max(0, -0.58 * bestNx - 0.52 * bestNy + 0.62 * z);
      const bounce = clamp(1 - Math.hypot(x - 108, y - 92) / 68, 0, 1);
      const rim = bestNx > 0.3 ? bounce * 0.52 : 0;

      // Brass ferrule cap at bottom tip
      if (bestS < 0.72) {
        const tipV = 0.20 + key * 0.68 + (bestS > 0.62 ? -0.22 : 0.08);
        staffRaw[idx] = pick(brass, clamp(tipV, 0, 1), x, y, 0.35);
        continue;
      }
      // Leather cross-wrapped grip band
      if (bestS > 1.75 && bestS < 3.65) {
        const wrap = (bestS * 2.5 + bestSide * 0.48) % 1;
        const seam = Math.min(wrap, 1 - wrap);
        let lv = 0.22 + key * 0.62 + rim * 0.38;
        if (seam < 0.13) lv *= 0.45;
        else if (wrap > 0.22 && wrap < 0.45) lv += 0.10;
        lv += (snoise(x * 0.7, y * 0.7) - 0.5) * 0.14;
        staffRaw[idx] = pick(leather, clamp(lv, 0, 1), x, y, 0.4);
        continue;
      }
      // Brass collar near upper bend holding mossy emerald charm
      if (bestS > 4.45 && bestS < 4.92) {
        const bv = 0.22 + key * 0.72 + rim * 0.35 + (Math.abs(bestS - 4.68) < 0.08 ? 0.14 : -0.06);
        staffRaw[idx] = pick(brass, clamp(bv, 0, 1), x, y, 0.32);
        continue;
      }
      // Deeply furrowed oak bark with longitudinal grain ridges
      const furrow = snoise(bestSide * 4.8 + bestS * 0.35, bestS * 5.2);
      const grain = Math.sin(bestSide * 9.5 + furrow * 3.8 + bestS * 1.4) * 0.5 + 0.5;
      const crack = snoise(x * 0.28, y * 0.19);
      let bv = 0.14 + key * 0.56 + rim * 0.48 + (grain - 0.5) * 0.24 + (crack - 0.5) * 0.18;
      if (bestS > 3.9 && bestS < 4.45) bv -= 0.10;
      if (bestD > bestR - 1.2 && bestSide > 0.4 && bounce > 0.25) {
        // Warm golden lantern bounce rim along right curve of staff
        staffRaw[idx] = pick(amber, clamp(0.28 + bounce * 0.42, 0, 0.8), x, y, 0.2);
      } else {
        staffRaw[idx] = pick(bark, clamp(bv, 0, 1), x, y, 0.55);
      }
    }
  }

  // Add charming forest leaves & emerald gem clasp on upper-left collar
  function stampOrb(cx, cy, rx, ry, ramp, ox, oy) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(0.18 + Math.max(0, -0.5 * u - 0.55 * v + 0.66 * z) * 0.88, 0, 1);
        const i = y * N + x;
        staffOcc[i] = 1;
        staffRaw[i] = pick(ramp, lit, x + ox, y + oy, 0.35);
      }
    }
  }
  // Tiny moss tuft & leaf sprouts near bend (54, 62)
  const leaves = [
    [51, 59, -0.7, 7], [48, 63, -1.2, 6], [53, 55, -0.35, 5], [56, 65, -1.4, 5]
  ];
  for (const [lx, ly, ang, len] of leaves) {
    for (let s = 0; s <= len; s++) {
      const w = Math.sin((s / len) * Math.PI) * 2.4 + 0.6;
      const px = lx + Math.cos(ang) * s;
      const py = ly + Math.sin(ang) * s;
      for (let d = -w; d <= w; d++) {
        const xx = Math.round(px - Math.sin(ang) * d);
        const yy = Math.round(py + Math.cos(ang) * d);
        if (xx < 4 || yy < 4 || xx >= N - 4 || yy >= N - 4) continue;
        const i = yy * N + xx;
        staffOcc[i] = 1;
        staffRaw[i] = pick(moss, clamp(0.28 + (1 - d / (w + 1)) * 0.42 + (s / len) * 0.25, 0, 1), xx, yy, 0.3);
      }
    }
  }
  stampOrb(54, 66, 3.6, 4.4, gem, 0, 0);
  staffRaw[64 * N + 53] = hex("#f0fff6");

  // Brass hanging ring at hook tip
  for (let a = 0; a < 60; a++) {
    const rad = (a / 60) * Math.PI * 2;
    const rx = Math.round(pivotX + Math.cos(rad) * 3.4);
    const ry = Math.round(pivotY + Math.sin(rad) * 3.4);
    const i = ry * N + rx;
    staffOcc[i] = 1;
    staffRaw[i] = Math.sin(rad) < 0 ? brass[6] : brass[3];
  }

  // Selective outline for static staff
  const staffBuf = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (staffOcc[i]) { staffBuf[i] = staffRaw[i]; continue; }
      if (staffOcc[i - 1] || staffOcc[i + 1] || staffOcc[i - N] || staffOcc[i + N]) {
        staffBuf[i] = staffOcc[i - N] || staffOcc[i - 1] ? outDark : outWarm;
      }
    }
  }

  // Precompute lantern in local coords around (0, 0) = top chain ring pivot
  // Hanging chain y: 0..14, cap y: 14..30, amber cage y: 30..68, base y: 68..76, finial y: 76..86
  const LW = 64, LH = 94, LCX = 32;
  const lantRaw = new Uint32Array(LW * LH);
  const lantOcc = new Uint8Array(LW * LH);
  const lantCore = new Uint8Array(LW * LH); // 1 = amber glowing pane

  for (let y = 0; y < LH - 2; y++) {
    for (let x = 2; x < LW - 2; x++) {
      const dx = x - LCX;
      const adx = Math.abs(dx);
      const i = y * LW + x;
      // Chain links y = 0..15
      if (y >= 1 && y <= 14) {
        const seg = Math.floor(y / 5);
        const ly = (y % 5) - 2;
        if (seg % 2 === 0 && adx >= 1 && adx <= 2 && Math.abs(ly) <= 2) {
          lantOcc[i] = 1; lantRaw[i] = dx < 0 ? brass[5] : brass[2]; continue;
        }
        if (seg % 2 === 1 && adx <= 1 && Math.abs(ly) <= 2) {
          lantOcc[i] = 1; lantRaw[i] = ly < 0 ? brass[6] : brass[3]; continue;
        }
      }
      // Top bail loop y = 12..19
      if (y >= 12 && y <= 19) {
        const d = Math.hypot(dx / 5.5, (y - 16) / 3.8);
        if (d >= 0.65 && d <= 1.08) {
          lantOcc[i] = 1; lantRaw[i] = pick(brass, clamp(0.45 - dx * 0.08 - (y - 16) * 0.1, 0, 1), x, y, 0.25); continue;
        }
      }
      // Dome spire finial y = 16..22
      if (y >= 16 && y <= 23) {
        const w = 1.5 + (y - 16) * 0.72;
        if (adx <= w) {
          const u = dx / (w + 0.5);
          lantOcc[i] = 1; lantRaw[i] = pick(brass, clamp(0.28 + (1 - Math.abs(u + 0.3)) * 0.68, 0, 1), x, y, 0.3); continue;
        }
      }
      // Stepped pagoda-hexagonal brass roof y = 23..33
      if (y >= 23 && y <= 33) {
        const t = (y - 23) / 10;
        const w = 4.5 + Math.pow(t, 0.85) * 16.5 + (y >= 31 ? 2.2 : 0);
        if (adx <= w) {
          const u = dx / (w + 0.5);
          const facet = Math.abs(Math.abs(u) - 0.35) < 0.08 || Math.abs(u) > 0.86 ? -0.18 : 0;
          const rim = y >= 31 ? (y === 31 ? 0.20 : -0.18) : 0;
          const val = clamp(0.26 + Math.max(0, 0.78 - Math.abs(u + 0.26) * 0.92) * 0.72 + facet + rim, 0, 1);
          lantOcc[i] = 1; lantRaw[i] = pick(brass, val, x, y, 0.38); continue;
        }
      }
      // Glowing hexagonal amber glass chamber y = 34..69
      if (y >= 34 && y <= 69) {
        const t = (y - 34) / 35;
        // Slightly tapered lantern cage wider at top, gracefully narrowing below
        const w = 15.8 - t * 4.2 + Math.sin(t * Math.PI) * 1.1;
        if (adx <= w) {
          const u = dx / w;
          const frameEdge = Math.abs(adx - w) < 2.1;
          const innerRib = Math.abs(adx - w * 0.42) < 1.35;
          const crossBar = y === 51 || y === 52;
          if (frameEdge || innerRib || crossBar) {
            const val = clamp(0.22 + (1 - Math.abs(u + 0.25)) * 0.60 + (crossBar ? -0.10 : 0) + (innerRib ? 0.14 : 0), 0, 1);
            lantOcc[i] = 1;
            lantRaw[i] = pick(brass, val, x, y, 0.3);
          } else {
            // Faceted glowing amber glass pane with warm inner radiance
            const coreDist = Math.hypot(u * 0.95, (t - 0.48) * 1.15);
            const facetShift = Math.abs(u) < 0.42 ? 0.16 : -0.06;
            const spark = snoise(x * 0.45, y * 0.45) * 0.10;
            const val = clamp(0.95 - coreDist * 0.85 + facetShift + spark, 0, 1);
            lantOcc[i] = 1;
            lantCore[i] = 1;
            lantRaw[i] = pick(amber, val, x, y, 0.42);
            // Crisp glass specular streak on upper-left pane
            if (u > -0.68 && u < -0.49 && t > 0.12 && t < 0.42) lantRaw[i] = hex("#fffbe0");
          }
          continue;
        }
      }
      // Brass base tray y = 70..76
      if (y >= 70 && y <= 76) {
        const t = (y - 70) / 6;
        const w = 13.5 - t * 5.2 + (y === 70 ? 2.0 : 0);
        if (adx <= w) {
          const u = dx / (w + 0.5);
          const val = clamp(0.18 + (1 - Math.abs(u + 0.25)) * 0.66 - t * 0.28 + (y === 70 ? 0.16 : 0), 0, 1);
          lantOcc[i] = 1; lantRaw[i] = pick(brass, val, x, y, 0.35); continue;
        }
      }
      // Decorative lower finial tip y = 77..86
      if (y >= 77 && y <= 86) {
        const t = (y - 77) / 9;
        const w = Math.max(0.6, (1 - t) * 4.5 + (y === 80 ? 1.8 : 0));
        if (adx <= w) {
          const u = dx / (w + 0.5);
          lantOcc[i] = 1; lantRaw[i] = pick(brass, clamp(0.18 + (1 - Math.abs(u + 0.2)) * 0.62 - t * 0.22, 0, 1), x, y, 0.3); continue;
        }
      }
    }
  }

  // Selective outline for lantern
  const lantBuf = new Uint32Array(LW * LH);
  const lantIsCore = new Uint8Array(LW * LH);
  for (let y = 1; y < LH - 1; y++) {
    for (let x = 1; x < LW - 1; x++) {
      const i = y * LW + x;
      if (lantOcc[i]) {
        lantBuf[i] = lantRaw[i];
        lantIsCore[i] = lantCore[i];
        continue;
      }
      if (lantOcc[i - 1] || lantOcc[i + 1] || lantOcc[i - LW] || lantOcc[i + LW]) {
        lantBuf[i] = y < 32 ? outWarm : outDark;
      }
    }
  }

  function drawStar(cx, cy, r, coreCol, edgeCol) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) <= Math.floor(r * 0.4) ? coreCol : edgeCol;
      if (cx + d >= 2 && cx + d < N - 2) out[cy * N + cx + d] = col;
      if (cy + d >= 2 && cy + d < N - 2) out[(cy + d) * N + cx] = col;
    }
    out[cy * N + cx] = hex("#ffffff");
  }

  const TOTAL = 48;
  const motes = [
    { px: -22, py: 44, ph: 0.0, sp: 1, r: 2 },
    { px: 22, py: 52, ph: 0.32, sp: 1, r: 3 },
    { px: -16, py: 70, ph: 0.65, sp: 1, r: 2 },
    { px: 19, py: 74, ph: 0.14, sp: 1, r: 2 },
    { px: -26, py: 60, ph: 0.80, sp: 1, r: 1 },
    { px: 26, py: 40, ph: 0.48, sp: 1, r: 1 },
    { px: 4, py: 88, ph: 0.55, sp: 1, r: 2 },
    { px: -10, py: 32, ph: 0.90, sp: 1, r: 1 }
  ];

  return function(frame = 0) {
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const phase = (t / TOTAL) * Math.PI * 2;
    const swing = Math.sin(phase) * 0.115; // smooth pendulum arc
    const glowPulse = 0.5 + 0.5 * Math.sin(phase * 2 + 0.4);
    const cosA = Math.cos(-swing), sinA = Math.sin(-swing);

    out.set(staffBuf);

    // Subtle crisp dithered golden radiance specks immediately around the amber chamber
    const lampCenterX = pivotX + Math.sin(swing) * 52;
    const lampCenterY = pivotY + Math.cos(swing) * 52;
    const haloR = 26 + glowPulse * 4;
    for (let y = Math.max(4, Math.floor(lampCenterY - haloR)); y <= Math.min(N - 5, Math.ceil(lampCenterY + haloR)); y++) {
      for (let x = Math.max(4, Math.floor(lampCenterX - haloR)); x <= Math.min(N - 5, Math.ceil(lampCenterX + haloR)); x++) {
        const d = Math.hypot(x - lampCenterX, y - lampCenterY) / haloR;
        if (d > 1) continue;
        const idx = y * N + x;
        if (out[idx]) continue;
        const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        // Sparse crisp diamond-glint aura ring, zero translucency
        if (d > 0.62 && (1 - d) * 0.55 > b && ((x + y) & 1) === 0) {
          out[idx] = d < 0.80 ? hex("#ffd25a") : hex("#e88c24");
        }
      }
    }

    // Rotate & stamp lantern from precomputed buffer
    const box = 66;
    for (let y = Math.max(4, pivotY - 6); y <= Math.min(N - 4, pivotY + 92); y++) {
      const dy = y - pivotY;
      for (let x = Math.max(4, pivotX - box); x <= Math.min(N - 4, pivotX + box); x++) {
        const dx = x - pivotX;
        const sx = Math.round(dx * cosA - dy * sinA + LCX);
        const sy = Math.round(dx * sinA + dy * cosA);
        if (sx < 0 || sx >= LW || sy < 0 || sy >= LH) continue;
        const li = sy * LW + sx;
        const col = lantBuf[li];
        if (!col) continue;
        if (lantIsCore[li]) {
          // Animated warm breathing glow inside amber glass
          const distCore = Math.hypot(sx - LCX, (sy - 51) * 0.9);
          const hot = distCore < 5.5 + glowPulse * 2.5;
          if (hot) out[y * N + x] = distCore < 2.8 + glowPulse * 1.4 ? hex("#fffef0") : hex("#ffea82");
          else if (glowPulse > 0.55 && col === amber[4]) out[y * N + x] = amber[5];
          else out[y * N + x] = col;
        } else {
          out[y * N + x] = col;
        }
      }
    }

    // Floating twinkling amber motes
    for (const m of motes) {
      const life = ((t / TOTAL) + m.ph) % 1;
      const swayX = Math.sin(life * Math.PI * 2 + m.ph * 6) * 4;
      const mx = Math.round(lampCenterX + m.px + swayX);
      const my = Math.round(lampCenterY + m.py - 52 - life * 16);
      if (mx < 4 || my < 4 || mx >= N - 4 || my >= N - 4) continue;
      const vis = Math.sin(life * Math.PI);
      if (vis < 0.22) continue;
      if (m.r >= 2 && vis > 0.55) {
        drawStar(mx, my, m.r === 3 && vis > 0.8 ? 4 : 2, hex("#fff6bd"), hex("#f5aa28"));
      } else {
        out[my * N + mx] = vis > 0.6 ? hex("#fff2a8") : hex("#f59c24");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_lantern_staff_hi;
},
function(){
const origami_lantern_string_hi = (() => {
  // 和紙の四角提灯が連なる吊り飾り　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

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
  function pick(ramp, v, x, y, d = 0.42) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(v * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const cord = R("#380a10", "#5d131a", "#8a1e24", "#ba2c2c", "#e0483d", "#f57662");
  const gold = R("#5a3210", "#8e5518", "#c28025", "#e8b03c", "#ffe078");
  const washiTop = R("#7a3c1a", "#a35622", "#cc7931", "#e69f4c", "#f4be70", "#fad89c", "#fff0cc");
  const washiWarm = R("#6e2e14", "#984419", "#c2611e", "#e48324", "#f8a836", "#ffc858", "#ffe48c", "#fff6c8", "#fffdf0");
  const outDark = hex("#361515");
  const outRed = hex("#451014");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    layer[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushOutline(edgeCol) {
    if (bx1 < bx0) return;
    for (let y = Math.max(2, by0 - 1); y <= Math.min(N - 3, by1 + 1); y++) {
      for (let x = Math.max(2, bx0 - 1); x <= Math.min(N - 3, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { out[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          out[i] = edgeCol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function fillPoly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y) !== (b[1] <= y)) {
          xs.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const c = shadeFn(x, y);
          if (c) putL(x, y, c);
        }
      }
    }
  }

  function drawLine(x0, y0, x1, y1, colFn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      for (let oy = -Math.floor((w - 1) / 2); oy <= Math.ceil((w - 1) / 2); oy++) {
        for (let ox = -Math.floor((w - 1) / 2); ox <= Math.ceil((w - 1) / 2); ox++) {
          putL(x + ox, y + oy, typeof colFn === "function" ? colFn(Math.round(x + ox), Math.round(y + oy), i / n) : colFn);
        }
      }
    }
  }

  // Draw one rotated 3D origami cube lantern with washi paper fiber texture, diagonal creases & candle glow
  function drawLantern(cx, topY, scale, ang, glow) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function rot(lx, ly) {
      return [cx + lx * ca - ly * sa, topY + lx * sa + ly * ca];
    }

    // Hanging red cord loop from main string to top vertex
    drawLine(cx, topY - 1, ...rot(0, 12 * scale), cord[3], 2);
    // Tiny gold bead clasp at top of paper cube
    const bead = rot(0, 13 * scale);
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        if (ox * ox + oy * oy <= 5) putL(bead[0] + ox, bead[1] + oy, pick(gold, clamp(0.8 - ox * 0.2 - oy * 0.15, 0, 1), Math.round(bead[0] + ox), Math.round(bead[1] + oy), 0.2));
      }
    }

    // Origami cube vertices in local space (rotated slightly differently around Y for rich perspective!)
    const s = scale;
    const vTop = rot(0, 14 * s);
    const vLeft = rot(-21 * s, 26 * s);
    const vRight = rot(21 * s, 26 * s);
    const vFront = rot(0, 39 * s);
    const vBotL = rot(-20 * s, 51 * s);
    const vBotR = rot(20 * s, 51 * s);
    const vBot = rot(0, 64 * s);

    // Washi fiber noise helper
    function fiber(x, y) {
      const f1 = hash2(x, y) * 0.6 + hash2(x * 2 + 17, Math.floor(y * 0.5)) * 0.4;
      return (f1 - 0.5) * 0.14;
    }

    // Top diamond face (folded origami cap)
    const topMid = rot(0, 26.5 * s);
    fillPoly([vTop, vRight, vFront, vLeft], (x, y) => {
      const d = Math.hypot((x - topMid[0]) / (18 * s), (y - topMid[1]) / (12 * s));
      const v = 0.72 - d * 0.28 + glow * 0.16 + fiber(x, y);
      return pick(washiTop, clamp(v, 0.2, 1), x, y, 0.42);
    });

    // Left front rhombus face (warm glowing center)
    const leftC = rot(-10.5 * s, 39 * s);
    fillPoly([vLeft, vFront, vBot, vBotL], (x, y) => {
      const dx = (x - leftC[0]) / (11 * s), dy = (y - leftC[1]) / (13 * s);
      const d = Math.hypot(dx * 1.1, dy * 0.95);
      // Crisp origami X-crease shading
      const fold = Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.08 ? -0.14 : 0;
      const v = 0.90 - d * 0.52 + glow * 0.18 + fold + fiber(x, y) + (dy > 0.4 ? -0.12 : 0.04);
      return pick(washiWarm, clamp(v, 0.15, 1), x, y, 0.44);
    });

    // Right front rhombus face (slightly deeper shadow side, warm inner bounce)
    const rightC = rot(10.5 * s, 39 * s);
    fillPoly([vFront, vRight, vBotR, vBot], (x, y) => {
      const dx = (x - rightC[0]) / (11 * s), dy = (y - rightC[1]) / (13 * s);
      const d = Math.hypot(dx * 1.1, dy * 0.95);
      const fold = Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.08 ? -0.13 : 0;
      const v = 0.74 - d * 0.48 + glow * 0.18 + fold + fiber(x, y) + (dx < -0.25 ? 0.10 : -0.05);
      return pick(washiWarm, clamp(v, 0.08, 0.96), x, y, 0.44);
    });

    // Crisp origami fold lines and sunlit edges
    drawLine(...vTop, ...vFront, washiTop[2], 1);
    drawLine(...vLeft, ...vRight, washiTop[3], 1);
    drawLine(...vLeft, ...vBot, washiWarm[2], 1);
    drawLine(...vRight, ...vBot, washiWarm[1], 1);
    drawLine(...vFront, ...vBot, washiWarm[7], 1); // glowing crisp front ridge
    drawLine(...vLeft, ...vFront, washiWarm[6], 1);
    drawLine(...vRight, ...vFront, washiWarm[5], 1);

    // Bottom crimson knotted tassel swaying slightly behind paper cube lag
    const tAnchor = rot(0, 65 * s);
    const tEnd = rot(-Math.sin(ang) * 4, 80 * s);
    drawLine(tAnchor[0], tAnchor[1] - 1, ...rot(0, 69 * s), gold[3], 2);
    // Flared silk tassel strands
    for (let k = -3; k <= 3; k++) {
      const sx = tAnchor[0] + k * 0.55;
      const sy = tAnchor[1] + 4;
      const ex = tEnd[0] + k * 1.35 * s;
      const ey = tEnd[1] - Math.abs(k) * 0.45;
      drawLine(sx, sy, ex, ey, (x, y, f) => pick(cord, clamp(0.32 + (1 - Math.abs(k) / 4) * 0.45 - f * 0.22, 0, 1), x, y, 0.25), 1);
    }
    flushOutline(outDark);
  }

  function drawKnobKnot(cx, cy, sway) {
    // Wall pin ring & ornate crimson Chinese knot with small side tassel
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        if (ox * ox + oy * oy <= 16) {
          putL(cx + ox, cy + oy, pick(gold, clamp(0.75 - ox * 0.14 - oy * 0.12, 0, 1), cx + ox, cy + oy, 0.2));
        }
      }
    }
    // Diamond red knot below pin
    const ky = cy + 6;
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= 5) {
          putL(cx + ox, ky + oy, pick(cord, clamp(0.58 - ox * 0.08 - oy * 0.07, 0.15, 1), cx + ox, ky + oy, 0.25));
        }
      }
    }
    // Hanging small crimson end tassel
    for (let k = -2; k <= 2; k++) {
      drawLine(cx + k * 0.5, ky + 5, cx + sway * 2 + k * 1.4, ky + 19 - Math.abs(k) * 0.6, cord[k < 0 ? 4 : 2], 1);
    }
    flushOutline(outRed);
  }

  const TOTAL = 48;
  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const ph = (t / TOTAL) * Math.PI * 2;
    const wind = Math.sin(ph);
    const sag = 31 + Math.sin(ph * 2) * 1.4;

    // Two anchored mounts spanning wide across canvas (16..148 -> ~83% width!)
    const lx = 18, rx = 146, topY = 30;

    // Draped twisted crimson main cord
    let prev = null;
    for (let i = 0; i <= 70; i++) {
      const u = i / 70;
      const x = lx + (rx - lx) * u;
      const y = topY + Math.sin(u * Math.PI) * sag + Math.sin(ph) * Math.sin(u * Math.PI) * 1.8;
      if (prev) {
        drawLine(prev[0], prev[1], x, y, (px, py) => {
          const twist = Math.sin((px + py) * 0.7) * 0.18;
          return pick(cord, clamp(0.52 + twist - (py - y) * 0.2, 0.15, 0.95), px, py, 0.25);
        }, 3);
      }
      prev = [x, y];
    }
    flushOutline(outRed);

    // Three lanterns along the catenary with gentle staggered phase sway & flickering orange candlelight
    const specs = [
      { u: 0.22, sc: 0.94, lag: 0.0, gph: 0.0 },
      { u: 0.50, sc: 1.08, lag: 0.7, gph: 2.1 },
      { u: 0.78, sc: 0.94, lag: 1.4, gph: 4.2 }
    ];
    for (const sp of specs) {
      const ax = lx + (rx - lx) * sp.u;
      const ay = topY + Math.sin(sp.u * Math.PI) * sag + Math.sin(ph) * Math.sin(sp.u * Math.PI) * 1.8;
      const ang = Math.sin(ph - sp.lag) * 0.085;
      const glow = 0.5 + 0.5 * Math.sin(ph * 2 + sp.gph);

      // Subtle warm glow aura specks behind paper lantern
      const cy = ay + 39 * sp.sc;
      const rad = 29 * sp.sc + glow * 4;
      for (let y = Math.max(4, Math.floor(cy - rad)); y <= Math.min(N - 5, Math.ceil(cy + rad)); y++) {
        for (let x = Math.max(4, Math.floor(ax - rad)); x <= Math.min(N - 5, Math.ceil(ax + rad)); x++) {
          const d = Math.hypot(x - ax, y - cy) / rad;
          if (d < 0.7 || d > 1) continue;
          const idx = y * N + x;
          if (out[idx]) continue;
          const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
          if ((1 - d) * 0.6 > b && ((x ^ y) & 1) === 0) out[idx] = d < 0.85 ? hex("#ffd870") : hex("#e8922c");
        }
      }

      drawLantern(ax, ay, sp.sc, ang, glow);
    }

    drawKnobKnot(lx, topY, wind);
    drawKnobKnot(rx, topY, -wind * 0.8);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return origami_lantern_string_hi;
},
function(){
const electric_noodle_boiler_hi = (() => {
  // 網かご付き電気ラーメン鍋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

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
  function pick(ramp, v, x, y, d = 0.42) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(v * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const steel = R("#222732", "#343b49", "#4a5364", "#667185", "#8692a6", "#a8b4c7", "#cbd4e2", "#e8eef5", "#ffffff");
  const bodyDark = R("#161922", "#232836", "#32394a", "#454e63", "#5c667e", "#78849e");
  const redGrip = R("#3d0c10", "#69151a", "#982022", "#c9322c", "#eb5244", "#ff8470", "#ffc0b4");
  const broth = R("#4d1c0a", "#78310f", "#a64c15", "#cc6b1d", "#e89228", "#f7ba45");
  const noodle = R("#8f5512", "#bd7a1b", "#e3a62c", "#f7c848", "#ffe47a", "#fff6ba");
  const steamCol = R("#9fb2c7", "#c4d4e4", "#e2edf7", "#f6faff", "#ffffff");
  const outDark = hex("#1b1f29");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    layer[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edgeCol) {
    if (bx1 < bx0) return;
    for (let y = Math.max(2, by0 - 1); y <= Math.min(N - 3, by1 + 1); y++) {
      for (let x = Math.max(2, bx0 - 1); x <= Math.min(N - 3, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { dst[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          dst[i] = edgeCol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Precompute static stainless steel electric ramen pot
  const potBuf = new Uint32Array(N * N);
  const cx = 68, rimY = 74, rx = 42, ry = 13, botY = 128;

  // Left insulated pot handle (smooth curved ergonomic loop)
  for (let i = 0; i <= 36; i++) {
    const f = i / 36;
    const hy = 78 + f * 30;
    const hx = 28 - Math.sin(f * Math.PI) * 11 + f * 4;
    const r = f < 0.2 || f > 0.8 ? 4.2 : 3.4;
    for (let oy = -Math.ceil(r + 1); oy <= Math.ceil(r + 1); oy++) {
      for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox++) {
        const d = Math.hypot(ox, oy) / r;
        if (d > 1) continue;
        const lit = clamp(0.24 + (1 - f) * 0.40 - (ox / r) * 0.22 - (oy / r) * 0.28, 0.08, 0.9);
        putL(hx + ox, hy + oy, pick(bodyDark, lit, Math.round(hx + ox), Math.round(hy + oy), 0.3));
      }
    }
  }
  flushTo(potBuf, outDark);

  // Dark electric heater base (cylindrical tapered skirt under pot)
  for (let y = 114; y <= 144; y++) {
    const t = (y - 114) / 30;
    const hw = 40 + (t < 0.72 ? t * 2 : (0.72 - (t - 0.72) * 1.4) * 2);
    const botCurve = Math.sqrt(Math.max(0, 1 - 0)) * 0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const arch = Math.sqrt(Math.max(0, 1 - u * u)) * 9;
      if (y > 134 + arch) continue;
      // Anisotropic cylindrical dark ABS shading
      const lit = clamp(0.16 + Math.pow(Math.max(0, Math.cos((u + 0.36) * 1.35)), 1.6) * 0.72 - t * 0.14, 0, 1);
      putL(x, y, pick(bodyDark, lit, x, y, 0.38));
    }
  }
  // Control panel bezel inset on front of base
  for (let y = 123; y <= 139; y++) {
    for (let x = cx - 22; x <= cx + 22; x++) {
      const dx = (x - cx) / 22;
      const dy = (y - 131) / 8;
      if (dx * dx * dx * dx + dy * dy * dy * dy < 0.85) {
        putL(x, y, y === 123 ? bodyDark[3] : bodyDark[1]);
      }
    }
  }
  // Glowing red power button jewel on left of panel
  for (let oy = -4; oy <= 4; oy++) {
    for (let ox = -4; ox <= 4; ox++) {
      if (ox * ox + oy * oy <= 16) {
        const d = Math.hypot(ox + 1.2, oy + 1.2) / 4.2;
        putL(cx - 10 + ox, 131 + oy, pick(redGrip, clamp(0.96 - d * 0.78, 0, 1), cx - 10 + ox, 131 + oy, 0.2));
      }
    }
  }
  // Brushed rotary dial knob on right of panel
  for (let oy = -5; oy <= 5; oy++) {
    for (let ox = -5; ox <= 5; ox++) {
      const d = Math.hypot(ox, oy);
      if (d <= 5.4) {
        const lit = clamp(0.32 + (-ox * 0.1 - oy * 0.12) + (d > 4.2 ? -0.25 : 0.1), 0, 1);
        putL(cx + 10 + ox, 131 + oy, pick(steel, lit, cx + 10 + ox, 131 + oy, 0.3));
      }
    }
  }
  putL(cx + 10, 128, hex("#f06050")); // dial indicator pip
  flushTo(potBuf, outDark);

  // Main brushed stainless steel cylindrical pot body
  for (let y = rimY; y <= botY; y++) {
    const t = (y - rimY) / (botY - rimY);
    const hw = rx - t * 2.2;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const arch = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
      if (y < rimY + arch - 2 && y > rimY) continue; // front half rim sits below back opening
      if (y > 115 + Math.sqrt(Math.max(0, 1 - u * u)) * 9.5) continue;
      // Sharp multi-band vertical stainless reflection + subtle horizontal brushed lines!
      const brush = (hash2(0, y) - 0.5) * 0.08 + (hash2(x, y) - 0.5) * 0.03;
      const spec1 = Math.exp(-Math.pow((u + 0.48) * 5.2, 2)) * 0.72;
      const spec2 = Math.exp(-Math.pow((u - 0.12) * 3.8, 2)) * 0.32;
      const bounce = Math.exp(-Math.pow((u - 0.76) * 5.5, 2)) * 0.25;
      let val = 0.20 + spec1 + spec2 + bounce - t * 0.10 + brush;
      if (Math.abs(u) > 0.88) val -= 0.18;
      if (y <= rimY + arch + 2.5) val += 0.12; // lip highlight
      putL(x, y, pick(steel, clamp(val, 0, 1), x, y, 0.36));
    }
  }
  // Back interior rim wall + savory ramen broth surface
  for (let y = rimY - ry; y <= rimY + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const u = (x - cx) / rx, v = (y - rimY) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      if (d > 0.80) {
        // Rolled brushed steel rim flange
        const lit = clamp(0.42 + (-u * 0.32 - v * 0.36) * 0.58, 0, 1);
        putL(x, y, pick(steel, lit, x, y, 0.3));
      } else {
        // Rich dark interior wall above broth + bubbling ramen broth
        if (v < -0.35 + (u * u) * 0.15) {
          putL(x, y, pick(steel, clamp(0.18 + u * 0.18, 0.05, 0.4), x, y, 0.25));
        } else {
          const oil = Math.sin(x * 0.35 + y * 0.25) * 0.12 + (hash2(x, y) - 0.5) * 0.08;
          const vBroth = clamp(0.38 + (1 - Math.hypot(u, v + 0.1)) * 0.42 + oil, 0.1, 0.92);
          putL(x, y, pick(broth, vBroth, x, y, 0.4));
        }
      }
    }
  }
  // Curled golden ramen noodles nestled inside left broth area
  for (let k = 0; k < 5; k++) {
    const sy = 71 + k * 2.2;
    for (let s = -22; s <= 12; s++) {
      const xx = cx + s;
      const yy = sy + Math.sin(s * 0.42 + k * 1.4) * 2.1;
      if (Math.hypot((xx - cx) / (rx * 0.72), (yy - rimY) / (ry * 0.65)) < 1) {
        putL(xx, yy - 1, noodle[4]);
        putL(xx, yy, noodle[3]);
        putL(xx, yy + 1, noodle[1]);
      }
    }
  }
  flushTo(potBuf, outDark);

  // Precompute perforated strainer basket + bright red insulated handle (right-tilted)
  const bskBuf = new Uint32Array(N * N);
  const bcx = 84, bcy = 67;
  // Steel rod shaft connecting basket to angled red handle
  for (let i = 0; i <= 50; i++) {
    const t = i / 50;
    const x = 101 + t * 44;
    const y = 63 - t * 22;
    const r = t < 0.30 ? 2.2 : 4.2 + (t - 0.30) * 1.4;
    for (let oy = -Math.ceil(r + 1); oy <= Math.ceil(r + 1); oy++) {
      for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox++) {
        if (ox * ox + oy * oy > r * r) continue;
        const proj = (-ox * 0.44 - oy * 0.88) / (r + 0.1);
        if (t < 0.30) {
          putL(x + ox, y + oy, pick(steel, clamp(0.45 + proj * 0.5, 0, 1), Math.round(x + ox), Math.round(y + oy), 0.25));
        } else {
          // Ribbed ergonomic red grip handle + metallic end eyelet
          const gripBand = t > 0.34 && t < 0.90 && Math.abs(Math.sin(t * 58)) < 0.25 ? -0.14 : 0;
          const col = t > 0.94 ? pick(steel, 0.7, Math.round(x + ox), Math.round(y + oy), 0.2) :
            pick(redGrip, clamp(0.42 + proj * 0.55 + gripBand, 0, 1), Math.round(x + ox), Math.round(y + oy), 0.32);
          putL(x + ox, y + oy, col);
        }
      }
    }
  }
  // Punching steel mesh bowl (slightly tilted ellipse opening filled with golden ramen!)
  for (let oy = -9; oy <= 17; oy++) {
    for (let ox = -21; ox <= 21; ox++) {
      const u = ox / 20, v = oy / 7.8;
      const inTop = u * u + v * v <= 1;
      const inBowl = oy >= 0 && Math.hypot(ox / 19.5, oy / 15.5) <= 1;
      if (!inTop && !inBowl) continue;
      const x = bcx + ox, y = bcy + oy;
      if (inTop && u * u + v * v < 0.78) {
        // Golden ramen noodles peeking up inside the basket
        const wave = Math.sin(ox * 0.55 + oy * 0.65) * 0.5 + 0.5;
        putL(x, y, pick(noodle, clamp(0.32 + wave * 0.58 - oy * 0.04, 0, 1), x, y, 0.35));
      } else if (inTop) {
        // Shiny steel lip ring of strainer basket
        putL(x, y, pick(steel, clamp(0.55 - u * 0.28 - v * 0.25, 0, 1), x, y, 0.25));
      } else {
        // Perforated metallic outer mesh basket with crisp round drainage holes!
        const hole = ((ox + 24) % 4 === 1) && ((oy + 2) % 4 === 1) && oy > 3 && oy < 13 && Math.abs(ox) < 16;
        if (hole) {
          putL(x, y, noodle[1]);
        } else {
          const lit = clamp(0.28 + Math.pow(Math.max(0, Math.cos((u + 0.35) * 1.4)), 1.5) * 0.64 - oy * 0.025, 0, 1);
          putL(x, y, pick(steel, lit, x, y, 0.3));
        }
      }
    }
  }
  flushTo(bskBuf, outDark);

  function drawSteamPuff(sx, sy, r, phaseFade) {
    if (r < 1.2) return;
    const ri = Math.ceil(r);
    for (let oy = -ri; oy <= ri; oy++) {
      for (let ox = -ri; ox <= ri; ox++) {
        const d = Math.hypot(ox, oy) / r;
        if (d > 1) continue;
        const x = Math.round(sx + ox), y = Math.round(sy + oy);
        if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
        const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        // Thin crisp dithered edge as puff dissolves near top
        if (phaseFade > 0.55 && d > 1 - (phaseFade - 0.55) * 1.6 && b > 0.48) continue;
        const i = y * N + x;
        const lit = clamp(0.88 - ox / (r * 2.2) - oy / (r * 1.8) - d * 0.32, 0.15, 1);
        out[i] = pick(steamCol, lit, x, y, 0.35);
      }
    }
    // Crisp cool rim along lower-right contour of steam puff
    for (let a = -2; a <= 14; a++) {
      const ang = (a / 16) * Math.PI * 0.85;
      const x = Math.round(sx + Math.cos(ang) * r);
      const y = Math.round(sy + Math.sin(ang) * r);
      if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && phaseFade < 0.72) {
        if (!out[y * N + x]) out[y * N + x] = steamCol[0];
      }
    }
  }

  const TOTAL = 48;
  const puffs = [
    { bx: 50, ph: 0.00, drift: -6, mr: 11 },
    { bx: 68, ph: 0.25, drift: 4, mr: 13 },
    { bx: 58, ph: 0.50, drift: -8, mr: 10 },
    { bx: 80, ph: 0.72, drift: 7, mr: 12 },
    { bx: 44, ph: 0.88, drift: -4, mr: 9 }
  ];

  return function(frame = 0) {
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const ph = (t / TOTAL) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 3.0);

    out.set(potBuf);

    // Subtle simmering broth shimmer line
    const simX = cx - 18 + Math.round(Math.sin(ph * 3) * 8);
    if (simX > 36 && simX < 92) {
      out[74 * N + simX] = noodle[5];
      out[74 * N + simX + 1] = noodle[5];
    }

    // Stamp bobbing perforated strainer basket above pot opening
    for (let y = 26; y < 92; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= N) continue;
      for (let x = 58; x < 154; x++) {
        const c = bskBuf[sy * N + x];
        if (c) out[y * N + x] = c;
      }
    }

    // Tiny golden broth droplet dripping from basket tip during bob downstroke
    const dripPhase = (t / TOTAL * 2) % 1;
    if (dripPhase > 0.35 && dripPhase < 0.78) {
      const dy = Math.round(80 + bob + (dripPhase - 0.35) * 18);
      if (dy < 86) {
        out[dy * N + 82] = noodle[4];
        out[(dy + 1) * N + 82] = broth[4];
      }
    }

    // Crisp billowing steam plumes rising gracefully from ramen pot
    for (const p of puffs) {
      const life = ((t / TOTAL) + p.ph) % 1;
      const sx = p.bx + Math.sin(life * Math.PI * 2) * 5 + p.drift * life;
      const sy = 64 - life * 45;
      const env = Math.sin(life * Math.PI);
      const r = p.mr * (0.45 + env * 0.72);
      drawSteamPuff(sx, sy, r, life);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_noodle_boiler_hi;
},
function(){
const pleated_culotte_shorts_hi = (() => {
  // 広がりの綺麗なキュロットスカート　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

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
  function pick(ramp, v, x, y, d = 0.44) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(v * ramp.length + b * d), 0, ramp.length - 1)];
  }

  // Rich warm mustard-gold woven wool/linen twill ramp (10 stops!)
  const mustard = R(
    "#3d220a", "#5c340e", "#7d4a13", "#a16418", "#c4801f",
    "#de9b29", "#f0b438", "#facc52", "#ffdf78", "#fff0aa"
  );
  const button = R("#29150a", "#4a2711", "#78421a", "#a66228", "#d48d44", "#f2c179");
  const breeze = R("#84b8e8", "#aed6f6", "#d8eeff", "#ffffff");
  const outDark = hex("#36200d");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    layer[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushOutline(edgeCol) {
    if (bx1 < bx0) return;
    for (let y = Math.max(2, by0 - 1); y <= Math.min(N - 3, by1 + 1); y++) {
      for (let x = Math.max(2, bx0 - 1); x <= Math.min(N - 3, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { out[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          out[i] = edgeCol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function drawBreezeWisp(sx, sy, len, amp, dir, phaseFade) {
    for (let i = 0; i <= len; i++) {
      const f = i / len;
      const x = sx + dir * i;
      const y = sy + Math.sin(f * Math.PI * 2.2) * amp;
      const env = Math.sin(f * Math.PI) * Math.sin(phaseFade * Math.PI);
      if (env < 0.25) continue;
      const rx = Math.round(x), ry = Math.round(y);
      if (rx < 4 || ry < 4 || rx >= N - 4 || ry >= N - 4) continue;
      if (out[ry * N + rx]) continue;
      out[ry * N + rx] = pick(breeze, clamp(env, 0.15, 1), rx, ry, 0.25);
      if (env > 0.68 && !out[(ry - 1) * N + rx]) out[(ry - 1) * N + rx] = breeze[2];
    }
  }

  const TOTAL = 48;
  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const ph = (t / TOTAL) * Math.PI * 2;
    const sway = Math.sin(ph) * 8.5;
    const gust = Math.sin(ph * 2) * 2.2;
    const cx = 82;
    const topY = 24;
    const waistH = 16;
    const botY = 140;

    // Pre-draw inner dark fabric back hem behind front split so the culotte reads as full 3D wide-leg pants!
    for (let y = 104; y <= botY + 2; y++) {
      const fy = (y - (topY + waistH)) / (botY - (topY + waistH));
      const shift = sway * Math.pow(fy, 1.45) * 0.92;
      const outer = 34 + fy * 21;
      const inner = 0;
      const ly0 = Math.round(cx + shift - outer + 6);
      const ly1 = Math.round(cx + shift + outer - 6);
      for (let x = ly0; x <= ly1; x++) {
        // Only fill inside trouser leg shadow regions peeking under front hem
        if (Math.abs(x - (cx + shift)) > 6) {
          const edge = 136 + fy * 2;
          if (y > edge && y < botY + 2 - Math.abs(x - (cx + shift)) * 0.04) {
            putL(x, y, pick(mustard, clamp(0.14 + Math.cos((x - cx) * 0.25) * 0.08, 0.05, 0.28), x, y, 0.35));
          }
        }
      }
    }
    flushOutline(outDark);

    // Waistband (y = 24..40)
    const wbHalf = 34;
    for (let y = topY; y < topY + waistH; y++) {
      const v = (y - topY) / waistH;
      for (let x = cx - wbHalf; x <= cx + wbHalf; x++) {
        const u = (x - cx) / wbHalf;
        const twill = ((x + y) % 3 === 0 ? 0.05 : -0.02) + (hash2(x, y) - 0.5) * 0.06;
        // Top-left key light across waistband with crisp stitched border
        let val = 0.56 - u * 0.20 - Math.abs(v - 0.45) * 0.28 + twill;
        if (y === topY + 2 || y === topY + waistH - 3) val -= 0.16;
        if (Math.abs(u) > 0.85) val -= 0.18;
        putL(x, y, pick(mustard, clamp(val, 0.08, 0.96), x, y, 0.38));
      }
    }
    // Five tailored belt loops
    for (const lx of [-24, -12, 12, 24]) {
      for (let y = topY; y < topY + waistH + 1; y++) {
        for (let ox = -1; ox <= 2; ox++) {
          const u = (ox + 1.5) / 3.5;
          putL(cx + lx + ox, y, pick(mustard, clamp(0.45 + (0.6 - u) * 0.38 + (y === topY + waistH ? -0.25 : 0), 0.15, 0.95), cx + lx + ox, y, 0.25));
        }
      }
    }
    // Tortoiseshell shank button at center front waistband
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        if (ox * ox + oy * oy <= 24) {
          const d = Math.hypot(ox + 1.4, oy + 1.4) / 6;
          putL(cx + ox, topY + 8 + oy, pick(button, clamp(0.95 - d * 0.85, 0.05, 1), cx + ox, topY + 8 + oy, 0.25));
        }
      }
    }
    putL(cx - 1, topY + 7, hex("#fff4d8"));

    // Main pleated flared culotte trouser-legs with real 3D knife-pleat shading!
    const skirtTop = topY + waistH;
    const skirtH = botY - skirtTop;
    for (let y = skirtTop; y <= botY + 4; y++) {
      const fy = (y - skirtTop) / skirtH;
      const waveOff = sway * Math.pow(fy, 1.52) + Math.sin(fy * 4.2 - ph) * gust * fy;
      const halfW = wbHalf + Math.pow(fy, 1.12) * 25;
      // Split gap widens between left and right culotte legs toward the bottom
      const splitGap = fy > 0.32 ? Math.pow((fy - 0.32) / 0.68, 1.35) * 14.5 : 0;

      for (const side of [-1, 1]) {
        const inner = cx + waveOff + side * splitGap;
        const outer = cx + waveOff + side * halfW;
        const x0 = Math.round(Math.min(inner, outer));
        const x1 = Math.round(Math.max(inner, outer));
        for (let x = x0; x <= x1; x++) {
          const u = (x - (cx + waveOff)) / halfW; // -1..1 across entire garment
          // Subtle billowing wavy bottom hem following 4 soft knife pleats per leg!
          const pleatCoord = (u * 4.0) + Math.sin(ph - fy * 1.4) * 0.14 * fy;
          const pleatWave = Math.sin(pleatCoord * Math.PI * 2);
          const pleatSlope = Math.cos(pleatCoord * Math.PI * 2);
          const hemEdge = botY - Math.abs(u) * 3.5 + pleatWave * (3.2 * fy) - (splitGap > 0 && Math.abs(x - inner) < 4 ? 1.5 : 0);
          if (y > hemEdge) continue;

          // Soft woven mustard wool twill texture + gentle natural cloth creases (not metallic!)
          const twill = (((x + y * 2) & 3) === 0 ? 0.04 : -0.02) + (hash2(x, y) - 0.5) * 0.055;
          const waistAO = fy < 0.14 ? (0.14 - fy) * 1.35 : 0;
          const globalLit = 0.62 - u * 0.16;
          const normalLit = pleatSlope * -0.18 + pleatWave * 0.19;
          const deepCrease = pleatWave < -0.82 ? -0.14 : 0;
          const hemShade = y > hemEdge - 3 ? -0.14 : (y > hemEdge - 5 ? 0.06 : 0);
          const val = globalLit + normalLit + deepCrease - waistAO + hemShade + twill;
          putL(x, y, pick(mustard, clamp(val, 0.14, 0.99), x, y, 0.44));
        }
      }

      // Crisp dark front center rise seam stitch above split
      if (fy <= 0.34) {
        const sx = Math.round(cx + waveOff);
        putL(sx, y, mustard[1]);
        putL(sx + 1, y, mustard[6]);
      }
    }
    flushOutline(outDark);

    // Subtle crisp blue-white wind wisps flanking the swaying pleated hem
    const w1 = (t / TOTAL) % 1;
    const w2 = ((t / TOTAL) + 0.5) % 1;
    drawBreezeWisp(16 + Math.sin(ph) * 6, 86, 17, 3.2, 1, w1);
    drawBreezeWisp(148 + Math.sin(ph) * 6, 72, 17, 3.0, -1, w2);
    drawBreezeWisp(22, 114, 12, 2.2, 1, (w1 + 0.35) % 1);
    drawBreezeWisp(142, 108, 12, 2.2, -1, (w2 + 0.35) % 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pleated_culotte_shorts_hi;
},
function(){
const dungeon_floor_depth_ui_hi = (() => {
  // 階層を示す地下階段メダルUI　12fps・40コマ（文字なし）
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
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.42) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(v * ramp.length + b * d), 0, ramp.length - 1)];
  }

  // Carved blue-slate dungeon stone & cold steel badge ramp
  const slate = R("#141522", "#1e2133", "#2b3048", "#3a405e", "#4d5475", "#646c8e", "#7e86a8", "#9ca4c4", "#bcc4df", "#dce3f5");
  const abyss = R("#0a0a14", "#121322", "#1a1c30", "#252942", "#343958", "#484f73", "#60688e", "#7d85aa", "#9da6c7");
  const ruby = R("#4d081e", "#7d0f2d", "#b5193d", "#e32c4c", "#ff5268", "#ff8b96", "#ffc8cf", "#fff5f7");
  const emerald = R("#0f3a25", "#1c663c", "#34a85e", "#6ee88e", "#d4ffe0");
  const outDark = hex("#10111d");

  const cx = 82, cy = 76;
  const half = 56;
  const cut = 13;
  const innerHalf = 39;

  // Helper for chamfered square signed distance
  function octDist(x, y, h, c) {
    const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
    return Math.max(ax - h, ay - h, (ax + ay - (2 * h - c)) * 0.7071);
  }

  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  // Spiral staircase step geometry (center well at (cx, cy), descending clockwise!)
  // Return [stepIndex, radialT, angularT]
  const numSteps = 10;

  for (let y = 14; y <= 152; y++) {
    for (let x = 18; x <= 146; x++) {
      const i = y * N + x;
      const dOuter = octDist(x, y, half, cut);
      // Bottom compass pointer spire
      const inSpire = y > cy + half - 4 && y <= 148 && Math.abs(x - cx) <= Math.max(0.5, (148 - y) * 0.72);

      if (dOuter > 0 && !inSpire) continue;
      occ[i] = 1;

      if (inSpire && dOuter > -2) {
        const u = (x - cx) / Math.max(1, (148 - y) * 0.72);
        const lit = clamp(0.45 - u * 0.36 - (y - 130) * 0.015, 0.12, 0.9);
        baseBuf[i] = pick(slate, lit, x, y, 0.35);
        continue;
      }

      const dInner = octDist(x, y, innerHalf, 5);
      const pit = snoise(x * 0.25, y * 0.25) * 0.10 + (hash2(x, y) - 0.5) * 0.07;

      // Outer beveled carved stone badge frame
      if (dInner > 0) {
        const nx = (x - cx) / half, ny = (y - cy) / half;
        // 45-degree beveled top-left vs bottom-right lighting
        let bevel = 0.50;
        if (dOuter > -6.5) {
          // Outer chamfer bevel rim
          const isTopLeft = nx + ny < 0;
          bevel = isTopLeft ? 0.74 : 0.28;
          if (Math.abs(nx - ny) > 0.72 && dOuter > -3) bevel = nx < 0 ? 0.62 : 0.38;
        } else if (dInner < 6.0) {
          // Inner recessed bezel lip casting shadow into staircase shaft
          const isBottomRight = nx + ny > 0;
          bevel = isBottomRight ? 0.68 : 0.22;
        } else {
          // Flat brushed/chiseled stone face band
          bevel = 0.44 - nx * 0.12 - ny * 0.14;
          // Hairline carved weathering crack
          if (Math.abs(snoise(x * 0.09 + 2, y * 0.09 - 1) - 0.5) < 0.018 && (y < 40 || y > 110)) bevel -= 0.22;
        }
        baseBuf[i] = pick(slate, clamp(bevel + pit, 0.05, 0.96), x, y, 0.45);
        continue;
      }

      // Recessed square shaft: deep descending stone spiral staircase!
      const dx = x - cx, dy = y - cy;
      const rad = Math.hypot(dx, dy);
      const ang = (Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2); // 0..2pi clockwise

      // Dark bottom well pit
      if (rad < 10.5) {
        const depthFade = rad / 10.5;
        baseBuf[i] = pick(abyss, clamp(0.03 + depthFade * 0.16, 0, 1), x, y, 0.3);
        continue;
      }
      // Subtle center stone spiral column edge highlight
      if (rad < 14.5) {
        const colLit = clamp(0.28 + (-dx * 0.4 - dy * 0.5) / 16, 0.08, 0.65);
        baseBuf[i] = pick(slate, colLit + pit * 0.5, x, y, 0.32);
        continue;
      }

      // Spiral wedge steps descending clockwise from upper-left (depth 0 = bright) into void (depth 1 = dark)
      const normAng = ((ang - Math.PI * 1.15) + Math.PI * 2) % (Math.PI * 2);
      const stepFloat = (normAng / (Math.PI * 2)) * numSteps;
      const stepIdx = Math.floor(stepFloat);
      const stepFrac = stepFloat - stepIdx;
      const depth = stepIdx / numSteps;

      // Recessed perspective drop: steps spiral slightly inward as they descend
      const wallAO = clamp((innerHalf - Math.max(Math.abs(dx), Math.abs(dy))) / 9, 0, 1);
      let stVal = (0.90 - depth * 0.68) * (0.64 + wallAO * 0.36);
      // Sharp crisp carved step riser drop + bright chiseled tread lip
      if (stepFrac < 0.16) stVal *= 0.28;
      else if (stepFrac < 0.30) stVal += 0.22 * (1 - depth * 0.55);
      // Concentric curved inner recess rim around shaft wall
      if (rad > 34) stVal -= 0.16;
      // Chipped stone grain
      stVal += pit * 0.75;
      baseBuf[i] = pick(abyss, clamp(stVal, 0.02, 0.99), x, y, 0.38);
    }
  }

  // Stamp 4 corner dome iron rivets with top-left specular dots
  const rivets = [[cx - 43, cy - 43], [cx + 43, cy - 43], [cx - 43, cy + 43], [cx + 43, cy + 43]];
  for (const [rx, ry] of rivets) {
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        const d = Math.hypot(ox, oy);
        if (d <= 4.1) {
          const lit = d > 3.1 ? 0.16 : clamp(0.45 + (-ox * 0.16 - oy * 0.18), 0.1, 0.98);
          baseBuf[(ry + oy) * N + (rx + ox)] = pick(slate, lit, rx + ox, ry + oy, 0.22);
        }
      }
    }
    baseBuf[(ry - 1) * N + (rx - 1)] = hex("#eef4ff");
  }

  // Tiny glowing green status gem indicator on lower-left stone bezel (matching 16bit motif!)
  const gx = cx - 47, gy = cy + 28;
  for (let oy = -3; oy <= 3; oy++) {
    for (let ox = -2; ox <= 2; ox++) {
      if (Math.abs(ox) + Math.abs(oy) <= 4) {
        const d = Math.hypot(ox * 1.2, oy) / 3.5;
        baseBuf[(gy + oy) * N + (gx + ox)] = pick(emerald, clamp(0.95 - d * 0.72, 0.1, 1), gx + ox, gy + oy, 0.15);
      }
    }
  }

  // Apply clean selective dark outline
  const frameBuf = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { frameBuf[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) frameBuf[i] = outDark;
    }
  }

  // Precompute ruby marker positions along two adjacent upper-left spiral steps
  function stepPos(stepFloat) {
    const a = Math.PI * 1.15 + (stepFloat / numSteps) * Math.PI * 2;
    const r = 25.5 - (stepFloat / numSteps) * 4.5;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  }
  const pA = stepPos(0.55); // upper step
  const pB = stepPos(1.55); // one step down

  function drawSpark(sx, sy, r) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) <= Math.ceil(r * 0.4) ? hex("#ffffff") : hex("#ff96a6");
      if (sx + d >= 6 && sx + d < N - 6) out[sy * N + sx + d] = col;
      if (sy + d >= 6 && sy + d < N - 6) out[(sy + d) * N + sx] = col;
    }
  }

  const TOTAL = 40;
  return function(frame = 0) {
    out.set(frameBuf);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;

    // Smooth looping hop: wait on upper step -> leap down one step -> land & sparkle -> warp back gently
    let mx, my, jumpZ = 0, sparkR = 0, glowScale = 1.0;
    if (t < 10) {
      mx = pA[0]; my = pA[1];
      glowScale = 0.9 + 0.16 * Math.sin((t / 10) * Math.PI * 2);
    } else if (t < 20) {
      const u = (t - 10) / 10;
      mx = pA[0] + (pB[0] - pA[0]) * u;
      my = pA[1] + (pB[1] - pA[1]) * u;
      jumpZ = Math.sin(u * Math.PI) * 11;
      glowScale = 1.05;
    } else if (t < 33) {
      mx = pB[0]; my = pB[1];
      const u = (t - 20) / 13;
      if (u < 0.35) jumpZ = Math.sin((u / 0.35) * Math.PI) * 3.0; // tiny landing bounce
      sparkR = Math.sin(clamp(u / 0.85, 0, 1) * Math.PI) * 10;
      glowScale = 1.15 - u * 0.2;
    } else {
      const u = (t - 33) / 7;
      mx = pB[0] + (pA[0] - pB[0]) * u;
      my = pB[1] + (pA[1] - pB[1]) * u;
      glowScale = 0.72 + Math.sin(u * Math.PI) * 0.28;
    }

    const ox0 = Math.round(mx), oy0 = Math.round(my - jumpZ);

    // Subtle crimson bounce-light tint cast onto stone step directly beneath the orb
    const gRad = 13 * glowScale;
    for (let y = Math.max(40, Math.floor(my - gRad)); y <= Math.min(115, Math.ceil(my + gRad)); y++) {
      for (let x = Math.max(45, Math.floor(mx - gRad)); x <= Math.min(118, Math.ceil(mx + gRad)); x++) {
        const d = Math.hypot(x - mx, y - my) / gRad;
        if (d > 1) continue;
        const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if ((1 - d) * 0.72 > b) out[y * N + x] = d < 0.55 ? ruby[3] : ruby[1];
      }
    }

    // Crisp faceted glowing crimson marker gem
    const rad = 6.2;
    for (let oy = -7; oy <= 7; oy++) {
      for (let ox = -7; ox <= 7; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > rad + 0.9) continue;
        const x = ox0 + ox, y = oy0 + oy;
        if (d > rad) { out[y * N + x] = outDark; continue; }
        const lit = clamp(0.98 - Math.hypot(ox + 1.8, oy + 1.8) / (rad * 1.1), 0.12, 1);
        out[y * N + x] = pick(ruby, lit, x, y, 0.28);
      }
    }
    out[(oy0 - 2) * N + (ox0 - 2)] = hex("#ffffff");
    out[(oy0 - 2) * N + (ox0 - 1)] = hex("#ffe0e4");

    // Sparkle diamond burst on landing
    if (sparkR >= 1.5) {
      drawSpark(ox0 + 7, oy0 - 7, sparkR);
      drawSpark(ox0 - 8, oy0 + 5, sparkR * 0.55);
    }

    // Subtle pulsing emerald indicator pip glow on bottom-left frame
    if (Math.sin((t / TOTAL) * Math.PI * 2) > 0.3) {
      out[gy * N + gx] = hex("#d8ffe2");
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dungeon_floor_depth_ui_hi;
},
function(){
const film_developing_tank_hi = (() => {
  // 写真を現像する黒い現像タンク　12fps・44コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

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
  function pick(ramp, v, x, y, d = 0.42) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(v * ramp.length + b * d), 0, ramp.length - 1)];
  }

  // Matte black ABS tank polymer with subtle cool studio sheen (10 stops!)
  const abs = R("#0e0f17", "#181b26", "#232736", "#303547", "#3f465c", "#525b75", "#69738f", "#848fab", "#a4afc9", "#cad4e8");
  const rubber = R("#0c0d12", "#171821", "#242633", "#333647", "#464a5e", "#5e6378");
  const steel = R("#2f3645", "#4c566b", "#717e96", "#9aa8c0", "#c4d0e2", "#e8effa", "#ffffff");
  const red = R("#400a12", "#6b111c", "#9c1a26", "#cc2b34", "#f0494b", "#ff7c73", "#ffbdb4", "#ffebe6");
  const cyan = R("#1a4d66", "#2e8cb0", "#5ad0f0", "#b8f4ff");
  const outDark = hex("#0f1018");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    layer[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edgeCol) {
    if (bx1 < bx0) return;
    for (let y = Math.max(2, by0 - 1); y <= Math.min(N - 3, by1 + 1); y++) {
      for (let x = Math.max(2, bx0 - 1); x <= Math.min(N - 3, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { dst[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          dst[i] = edgeCol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Precompute static cylindrical developing tank body + funnel lid collar
  const tankBuf = new Uint32Array(N * N);
  const cx = 82;

  // Lower main black ABS drum (y = 70..144)
  for (let y = 70; y <= 144; y++) {
    const t = (y - 70) / 74;
    const hw = 34.5 - (t > 0.90 ? (t - 0.90) * 18 : 0);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const arch = Math.sqrt(Math.max(0, 1 - u * u)) * 8.5;
      if (y > 136 + arch) continue;
      // Satin matte plastic micro-grain + broad anisotropic studio highlight band on left
      const micro = (hash2(x, y) - 0.5) * 0.055;
      const spec = Math.exp(-Math.pow((u + 0.42) * 3.1, 2)) * 0.56;
      const rimR = Math.exp(-Math.pow((u - 0.80) * 6.0, 2)) * 0.24;
      // Horizontal mold ribs near bottom base
      const rib = y > 114 && y < 134 && (y % 5 === 0) ? -0.14 : (y > 114 && y < 134 && (y % 5 === 1) ? 0.08 : 0);
      // Drop shadow under overhanging lid ring
      const ao = y < 78 ? (78 - y) * 0.045 : 0;
      const val = clamp(0.14 + spec + rimR + rib - ao - t * 0.08 + micro, 0, 0.95);
      putL(x, y, pick(abs, val, x, y, 0.42));
    }
  }
  // Recessed crimson trim stripe ring around upper waist
  for (let y = 69; y <= 73; y++) {
    const hw = 35.5;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const arch = Math.sqrt(Math.max(0, 1 - u * u)) * 8.5;
      if (y >= 67 + arch && y <= 70 + arch) {
        const lit = clamp(0.32 + Math.pow(Math.max(0, Math.cos((u + 0.35) * 1.4)), 1.6) * 0.58, 0.1, 0.95);
        putL(x, y, pick(red, lit, x, y, 0.3));
      }
    }
  }
  // Metallic front gauge emblem plate (pure visual bar ticks, NO text or digits!)
  for (let y = 92; y <= 109; y++) {
    for (let x = cx - 13; x <= cx + 13; x++) {
      const border = x === cx - 13 || x === cx + 13 || y === 92 || y === 109;
      if (border) {
        putL(x, y, pick(steel, clamp(0.65 - (x - cx) * 0.02 - (y - 92) * 0.02, 0.2, 0.95), x, y, 0.25));
      } else {
        putL(x, y, abs[1]);
      }
    }
  }
  // Abstract luminous gauge indicator dots inside plate (3 rows of clean crisp pips)
  for (let row = 0; row < 3; row++) {
    const ry = 96 + row * 4;
    for (let col = 0; col < 5; col++) {
      const rx = cx - 9 + col * 4;
      const litCol = row === 0 ? (col < 3 ? cyan[2] : abs[3]) : row === 1 ? (col === 2 ? red[5] : abs[4]) : (col < 4 ? steel[4] : abs[3]);
      putL(rx, ry, litCol);
      putL(rx + 1, ry, litCol);
      putL(rx, ry + 1, row === 0 && col < 3 ? cyan[1] : abs[2]);
    }
  }

  // Knurled rubber lid collar (y = 56..70, wider radius 38)
  for (let y = 55; y <= 69; y++) {
    const hw = 38.5;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const arch = Math.sqrt(Math.max(0, 1 - u * u)) * 9.0;
      if (y < 49 + arch || y > 61 + arch) continue;
      // Vertical knurled grip grooves rotating smoothly around curved cylinder!
      const angle = Math.asin(clamp(u, -0.99, 0.99));
      const knurl = Math.sin(angle * 28) * 0.16;
      const spec = Math.exp(-Math.pow((u + 0.38) * 3.0, 2)) * 0.48;
      const rim = Math.exp(-Math.pow((u - 0.78) * 5.0, 2)) * 0.22;
      putL(x, y, pick(rubber, clamp(0.18 + spec + rim + knurl, 0.02, 0.95), x, y, 0.38));
    }
  }

  // Top sloped funnel lid cap (ellipse)
  for (let y = 41; y <= 64; y++) {
    for (let x = cx - 39; x <= cx + 39; x++) {
      const u = (x - cx) / 38.5;
      const v = (y - 52) / 10.5;
      const d = u * u + v * v;
      if (d > 1) continue;
      const radial = Math.sqrt(d);
      if (radial > 0.85) {
        putL(x, y, pick(abs, clamp(0.58 - u * 0.26 - v * 0.28, 0.12, 0.95), x, y, 0.3));
      } else if (radial > 0.26) {
        // Concave dark-light pouring funnel bowl
        const lit = clamp(0.28 + u * 0.16 + v * 0.24 + (1 - radial) * 0.18, 0.08, 0.88);
        putL(x, y, pick(abs, lit, x, y, 0.4));
      } else {
        // Dark central shaft bore where red agitation rod enters
        putL(x, y, radial > 0.18 ? steel[2] : abs[0]);
      }
    }
  }
  flushTo(tankBuf, outDark);

  function drawAgitationKnob(angle) {
    // Vertical steel/red shaft rising from center bore
    for (let y = 27; y <= 52; y++) {
      for (let ox = -4; ox <= 4; ox++) {
        const u = ox / 4;
        const lit = clamp(0.32 + Math.pow(Math.max(0, Math.cos((u + 0.38) * 1.4)), 1.4) * 0.65, 0.1, 0.98);
        putL(cx + ox, y, pick(red, lit, cx + ox, y, 0.3));
      }
    }

    // Two opposing wings of the glossy crimson T-bar knob spinning in 3D perspective!
    const wings = [
      { dir: 1, z: Math.sin(angle), x: Math.cos(angle) },
      { dir: -1, z: -Math.sin(angle), x: -Math.cos(angle) }
    ].sort((a, b) => a.z - b.z); // draw far wing first, near wing on top!

    for (const w of wings) {
      const len = 24;
      const steps = 32;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const wx = cx + w.x * f * len;
        const wy = 28 + w.z * f * 6.5;
        const r = 4.2 + f * 2.0 + w.z * f * 0.9;
        const ri = Math.ceil(r);
        for (let oy = -ri; oy <= ri; oy++) {
          for (let ox = -ri; ox <= ri; ox++) {
            const d = Math.hypot(ox, oy) / r;
            if (d > 1) continue;
            const px = Math.round(wx + ox), py = Math.round(wy + oy);
            // Smooth glossy red cylinder-cap shading with crisp white-pink specular band
            const nz = Math.sqrt(Math.max(0, 1 - d * d));
            const lit = clamp(0.24 + Math.max(0, -0.45 * ox / r - 0.65 * oy / r + 0.62 * nz) * 0.78 + w.z * f * 0.12, 0.08, 1);
            putL(px, py, pick(red, lit, px, py, 0.32));
          }
        }
      }
    }
    // Center glossy domed cap hub on top of T-bar
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -6; ox <= 6; ox++) {
        const d = Math.hypot(ox / 6, oy / 4.8);
        if (d > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const lit = clamp(0.32 + Math.max(0, -0.45 * ox / 6 - 0.65 * oy / 4.8 + 0.6 * nz) * 0.74, 0.12, 1);
        putL(cx + ox, 27 + oy, pick(red, lit, cx + ox, 27 + oy, 0.25));
      }
    }
    putL(cx - 2, 25, hex("#fff5f2"));
    putL(cx - 1, 25, hex("#ffd6cf"));
    flushTo(out, outDark);
  }

  function drawSwishArc(side, intensity) {
    if (intensity < 0.2) return;
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const a = (side > 0 ? -0.35 : Math.PI - 0.5) + f * 0.85;
      const x = Math.round(cx + Math.cos(a) * 33);
      const y = Math.round(28 + Math.sin(a) * 10);
      if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5 && !out[y * N + x]) {
        const env = Math.sin(f * Math.PI) * intensity;
        if (env > 0.3) out[y * N + x] = env > 0.68 ? hex("#fff2f0") : red[5];
      }
    }
  }

  const TOTAL = 44;
  return function(frame = 0) {
    out.set(tankBuf);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const ph = (t / TOTAL) * Math.PI * 2;
    // Smooth alternating rotary agitation twist (nearly full half-turn each way!)
    const angle = Math.sin(ph) * 1.15;
    const speed = Math.abs(Math.cos(ph));

    // Tiny subtle motion sheen arcs showing brisk alternating spin
    if (speed > 0.35) {
      drawSwishArc(-1, (speed - 0.35) * 1.4);
      drawSwishArc(1, (speed - 0.35) * 1.4);
    }

    drawAgitationKnob(angle);

    // Subtle pulsing status light blink on gauge emblem
    const blink = Math.sin(ph * 2) > 0.25;
    if (blink) {
      out[96 * N + (cx - 9)] = hex("#ffffff");
      out[96 * N + (cx - 8)] = cyan[3];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return film_developing_tank_hi;
},
function(){
const french_braid_crown_hi = (() => {
  // 編み込み冠ヘアスタイル　12fps・45コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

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
  function pick(ramp, v, x, y, d = 0.42) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(v * ramp.length + b * d), 0, ramp.length - 1)];
  }

  // Luminous golden-chestnut hair ramp (10 rich hue-shifted stops!)
  const hair = R(
    "#2e1510", "#4a2215", "#69321b", "#8a4522", "#ab5c29",
    "#c97633", "#e09441", "#f2b458", "#fad27e", "#fff0b8"
  );
  const skin = R("#bd6c64", "#d68678", "#e8a38f", "#f6beaa", "#ffd6c4", "#ffe9dc", "#fff6ee");
  const cheek = R("#e87c86", "#f59ca4", "#ffc2c8");
  const lash = hex("#3d1b1b");
  const lip = R("#b84b58", "#dc6d78", "#f4969e");
  const outSkin = hex("#5a2d28");
  const outHair = hex("#331810");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    layer[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edgeCol) {
    if (bx1 < bx0) return;
    for (let y = Math.max(2, by0 - 1); y <= Math.min(N - 3, by1 + 1); y++) {
      for (let x = Math.max(2, bx0 - 1); x <= Math.min(N - 3, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { dst[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          dst[i] = edgeCol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Precompute serene base portrait + hair cap behind braid
  const baseBuf = new Uint32Array(N * N);
  const cx = 82;

  // Back hair shadow peeking gently under ears
  for (let y = 78; y <= 122; y++) {
    for (let x = 42; x <= 122; x++) {
      const dx = (x - cx) / 38, dy = (y - 98) / 22;
      if (dx * dx + dy * dy <= 1) {
        const strand = Math.sin(x * 0.55) * 0.1;
        putL(x, y, pick(hair, clamp(0.18 + strand + (1 - Math.abs(dx)) * 0.12, 0.04, 0.45), x, y, 0.35));
      }
    }
  }
  flushTo(baseBuf, outHair);

  // Graceful neck & upper shoulders silhouette (matching serene bust!)
  for (let y = 114; y <= 145; y++) {
    const t = (y - 114) / 31;
    const hw = t < 0.45 ? 11 + t * 4 : 13 + Math.pow((t - 0.45) / 0.55, 0.72) * 26;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      // Soft chin ambient shadow cast down on upper neck
      const ao = y < 126 ? (126 - y) / 12 * 0.25 : 0;
      const lit = clamp(0.62 - u * 0.16 - ao - Math.abs(u) * 0.22 - Math.max(0, t - 0.7) * 0.16, 0.1, 0.96);
      putL(x, y, pick(skin, lit, x, y, 0.38));
    }
  }
  flushTo(baseBuf, outSkin);

  // Soft ears tucked neatly beside cheeks
  for (const side of [-1, 1]) {
    for (let oy = -7; oy <= 8; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        if (Math.hypot(ox / 4.2, oy / 7.5) <= 1) {
          const ex = cx + side * 32 + ox, ey = 92 + oy;
          const inner = Math.hypot((ox + side * 0.6) / 2.2, oy / 4.2) < 0.85;
          putL(ex, ey, pick(skin, inner ? 0.32 : 0.68 - side * 0.12 - oy * 0.03, ex, ey, 0.3));
        }
      }
    }
  }
  flushTo(baseBuf, outSkin);

  // Plump oval face with warm smooth blush & closed serene smiling lashes
  for (let y = 52; y <= 122; y++) {
    for (let x = cx - 35; x <= cx + 35; x++) {
      const u = (x - cx) / 33.5;
      const v = (y - 84) / 35.5;
      // Slight gentle chin taper
      const chin = v > 0 ? v * 0.16 : 0;
      const d = Math.hypot(u / (1 - chin), v);
      if (d > 1) continue;
      const z = Math.sqrt(Math.max(0, 1 - d * d));
      const foreShadow = v < -0.2 ? (-0.2 - v) * 0.32 : 0;
      const lit = clamp(0.28 + Math.max(0, -0.35 * u - 0.42 * v + 0.84 * z) * 0.72 - foreShadow, 0.14, 0.99);
      putL(x, y, pick(skin, lit, x, y, 0.38));
    }
  }
  // Rosy dithered blush cheeks
  for (const bx of [cx - 19, cx + 19]) {
    for (let oy = -6; oy <= 6; oy++) {
      for (let ox = -10; ox <= 10; ox++) {
        const q = Math.hypot(ox / 9.5, oy / 5.5);
        if (q > 1) continue;
        const b = (BAYER[((96 + oy) & 3) * 4 + ((bx + ox) & 3)] + 0.5) / 16;
        if (q < 0.48 || (1 - q) * 1.4 > b) {
          putL(bx + ox, 96 + oy, q < 0.45 ? cheek[0] : cheek[1]);
        }
      }
    }
  }
  // Delicate softly closed arched eyes with fine lashes
  for (const side of [-1, 1]) {
    const ex = cx + side * 14;
    for (let ox = -7; ox <= 7; ox++) {
      const u = ox / 7;
      const ey = 89 + Math.sin((1 - u * u) * 1.4) * 2.2;
      putL(ex + ox, ey, lash);
      putL(ex + ox, ey + 1, lash);
      if (Math.abs(ox) >= 5 && Math.sign(ox) === side) putL(ex + ox + side, ey - 0.6, lash); // gentle wing lash
    }
    // Delicate arched soft brown eyebrows
    for (let ox = -7; ox <= 7; ox++) {
      const u = ox / 7;
      const by = 78 + u * u * 2.0;
      putL(ex + ox, by, hair[3]);
    }
  }
  // Soft tiny nose tip highlight + shadow dot
  putL(cx, 97, skin[5]);
  putL(cx, 99, skin[1]);
  putL(cx + 1, 99, skin[2]);
  // Gentle serene rose smile
  for (let ox = -5; ox <= 5; ox++) {
    const u = ox / 5;
    const my = 107 - u * u * 1.8;
    putL(cx + ox, my, lip[0]);
    if (Math.abs(ox) <= 3) putL(cx + ox, my + 1, lip[2]);
  }
  flushTo(baseBuf, outSkin);

  // Smooth parted crown hair & framing bangs resting beneath the braid crown
  for (let y = 35; y <= 84; y++) {
    for (let x = cx - 39; x <= cx + 39; x++) {
      const u = (x - cx) / 38.5, v = (y - 60) / 28;
      if (u * u + v * v > 1.05) continue;
      // Arched soft forehead curtain-parting cutout
      const partY = 60 + Math.abs(x - cx) * 0.62 - Math.exp(-Math.pow((x - cx) / 6, 2)) * 4;
      if (y > partY && Math.abs(x - cx) < 31) continue;
      // Curved hair strand striations flowing left & right from center parting
      const side = x < cx ? -1 : 1;
      const dist = Math.hypot((x - cx) * 0.85, (y - 44) * 1.05);
      const ang = Math.atan2(y - 44, (x - cx) * side);
      const strand = Math.sin(ang * 24 + dist * 0.08) * 0.14 + (hash2(x, y) - 0.5) * 0.06;
      const crownShine = Math.exp(-Math.pow((dist - 17) / 6.5, 2)) * 0.24;
      const val = clamp(0.46 + crownShine + strand - Math.abs(u) * 0.18 + (y < 48 ? 0.12 : -0.04), 0.10, 0.96);
      putL(x, y, pick(hair, val, x, y, 0.4));
    }
  }
  flushTo(baseBuf, outHair);

  // Define 15 individually shaded interlocking French braid plait locks arcing like a halo crown!
  const locks = [];
  const count = 15;
  for (let i = 0; i < count; i++) {
    const f = i / (count - 1); // 0 = left temple -> 0.5 = top center -> 1 = right temple
    const ang = Math.PI * 1.08 + f * Math.PI * 0.84; // arches gracefully around top of head
    const rx = 40.5, ry = 39.5;
    const lx = cx + Math.cos(ang) * rx;
    const ly = 72 + Math.sin(ang) * ry;
    // Slight plump enlargement at top crown tapering gently near temples
    const scale = 0.82 + Math.sin(f * Math.PI) * 0.34;
    // Alternate left-overlapping and right-overlapping chevron tilt!
    const chevron = (i % 2 === 0 ? 0.45 : -0.45);
    locks.push({ cx: lx, cy: ly, ang: ang + Math.PI * 0.5 + chevron, sc: scale, f });
  }

  // Helper to paint an individually shaded braid lock with directional golden sheen boost
  function drawBraidLock(lk, sheenBoost) {
    const ca = Math.cos(-lk.ang), sa = Math.sin(-lk.ang);
    const rx = 11.5 * lk.sc, ry = 7.4 * lk.sc;
    for (let oy = -Math.ceil(rx + 2); oy <= Math.ceil(rx + 2); oy++) {
      for (let ox = -Math.ceil(rx + 2); ox <= Math.ceil(rx + 2); ox++) {
        // Transform into lock's own rotated pillow coordinate frame
        const u = (ox * ca - oy * sa) / rx;
        const v = (ox * sa + oy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const x = Math.round(lk.cx + ox), y = Math.round(lk.cy + oy);
        const z = Math.sqrt(Math.max(0, 1 - d));
        // Individual silk hair strands running tightly along the u-axis of each plait lock!
        const strands = Math.sin(v * 14.5 + u * 2.2) * 0.13 + Math.sin(v * 28.0) * 0.04;
        // Deep tuck shadow at each tucked-under end of the woven plait!
        const tuckAO = Math.pow(Math.abs(u), 1.8) * 0.32;
        const topLight = Math.max(0, -0.35 * u - 0.55 * v + 0.78 * z);
        const ridge = Math.pow(z, 1.4) * 0.30;
        const val = clamp(0.18 + topLight * 0.56 + ridge + strands - tuckAO + sheenBoost * (0.28 + z * 0.32), 0.04, 1);
        putL(x, y, pick(hair, val, x, y, 0.38));
      }
    }
    flushTo(out, outHair);
  }

  // Gracefully curling loose side hair locks tucking behind temples and curving gently inward
  function drawWisp(side, sway) {
    for (let i = 0; i <= 28; i++) {
      const f = i / 28;
      const curlIn = Math.pow(f, 2.2) * 5.0;
      const wx = cx + side * (35 - curlIn + Math.sin(f * 3.4) * 2.2 + sway * f * 2.6);
      const wy = 90 + f * 25;
      const w = Math.max(0.7, (1 - f * 0.72) * 3.6);
      for (let d = -w; d <= w; d++) {
        putL(wx + d, wy, pick(hair, clamp(0.36 + (1 - f) * 0.36 - Math.abs(d / (w + 0.5)) * 0.22, 0.10, 0.94), Math.round(wx + d), Math.round(wy), 0.25));
      }
    }
    flushTo(out, outHair);
  }

  function drawGlint(gx, gy, r) {
    gx = Math.round(gx); gy = Math.round(gy); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) <= Math.ceil(r * 0.35) ? hex("#ffffff") : hex("#ffe688");
      if (gx + d >= 5 && gx + d < N - 5) out[gy * N + gx + d] = col;
      if (gy + d >= 5 && gy + d < N - 5) out[(gy + d) * N + gx] = col;
    }
  }

  const TOTAL = 45;
  return function(frame = 0) {
    out.set(baseBuf);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const ph = (t / TOTAL) * Math.PI * 2;
    const sway = Math.sin(ph);

    // Traveling luminous golden sheen wave sweeping gracefully from left temple to right temple!
    const sheenPos = (t / TOTAL) * 1.4 - 0.2;

    // Draw locks in back-to-front alternating weave order for real overlapping volume
    for (let i = 0; i < count; i++) {
      if (i % 2 === 0) {
        const dist = Math.abs(locks[i].f - sheenPos);
        const boost = Math.max(0, 1 - dist / 0.16);
        drawBraidLock(locks[i], boost * boost);
      }
    }
    for (let i = 0; i < count; i++) {
      if (i % 2 === 1) {
        const dist = Math.abs(locks[i].f - sheenPos);
        const boost = Math.max(0, 1 - dist / 0.16);
        drawBraidLock(locks[i], boost * boost);
      }
    }

    // Crisp traveling sparkle glint atop the currently sunlit braid crest
    if (sheenPos >= 0.05 && sheenPos <= 0.95) {
      const idx = clamp(Math.round(sheenPos * (count - 1)), 0, count - 1);
      const lk = locks[idx];
      drawGlint(lk.cx, lk.cy - 4 * lk.sc, 4);
    }

    drawWisp(-1, sway);
    drawWisp(1, sway * 0.92 + 0.12);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return french_braid_crown_hi;
},
function(){
const domra_round_string_hi = (() => {
  // 丸胴の三弦楽器ロシアのドムラ　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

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
  function pick(ramp, v, x, y, d = 0.42) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(v * ramp.length + b * d), 0, ramp.length - 1)];
  }

  // Rich lacquered honey-amber spruce soundboard, deep rosewood bowl & tortoiseshell pickguard!
  const spruce = R("#5e2c11", "#854217", "#ab5c1e", "#cc7927", "#e69a38", "#f6bb55", "#ffda80", "#fff1b8");
  const walnut = R("#1f0f0c", "#331812", "#4d2518", "#693420", "#874629", "#a65d37", "#c4784b");
  const tortoise = R("#1e0b0a", "#38120e", "#591d12", "#7d2b15", "#a3431c", "#c96228");
  const brass = R("#523410", "#875a1a", "#c48b2b", "#f0c24b", "#fff09c");
  const silver = R("#525c70", "#8591a6", "#bec8d8", "#eaf0f8", "#ffffff");
  const outDark = hex("#26120c");

  // Rotated instrument basis: bowl centered at (58, 108), neck extending up-right at -45 deg
  const ox = 58, oy = 108;
  const ang = -Math.PI * 0.25; // axis points up-right
  const ux = Math.cos(ang), uy = Math.sin(ang);
  const vx = -uy, vy = ux; // perpendicular points down-right

  function toLocal(x, y) {
    const dx = x - ox, dy = y - oy;
    return [dx * ux + dy * uy, dx * vx + dy * vy];
  }

  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const [u, v] = toLocal(x, y);
      const i = y * N + x;

      // Headstock paddle at u = 80..108
      const inHead = u >= 80 && u <= 108 && Math.abs(v) <= 7.8 + Math.sin(((u - 80) / 28) * Math.PI) * 3.0;
      // Slim tapered fretted neck u = 28..81
      const neckHalf = 4.6 + (1 - clamp((u - 28) / 53, 0, 1)) * 2.2;
      const inNeck = u >= 24 && u <= 81 && Math.abs(v) <= neckHalf;
      // Round plump Russian domra soundbox bowl centered at (0, 0), radius 36
      const br = Math.hypot(u / 37, v / 34.5);
      // Slight rounded back walnut bowl depth shifted lower-right
      const backR = Math.hypot((u + 2.5) / 38.5, (v - 4.0) / 36.2);

      if (br > 1 && backR > 1 && !inNeck && !inHead) continue;
      occ[i] = 1;

      if (inHead && u > 80) {
        const hv = v / 10.5;
        const grain = Math.sin(v * 0.9 + u * 0.15) * 0.08;
        baseBuf[i] = pick(walnut, clamp(0.45 - hv * 0.35 + (u > 103 ? -0.18 : 0.06) + grain, 0.05, 0.95), x, y, 0.35);
        continue;
      }

      if (inNeck && (br > 0.88 || u > 31)) {
        const nv = v / neckHalf;
        // Smooth ebony/rosewood fingerboard with gleaming fret wires!
        const fretPhase = ((u - 28) * 0.16) % 1;
        const isFret = u > 32 && u < 79 && fretPhase < 0.095;
        const isNut = u >= 79 && u <= 81;
        if (isNut) {
          baseBuf[i] = silver[3];
        } else if (isFret) {
          baseBuf[i] = pick(silver, clamp(0.68 - Math.abs(nv) * 0.35, 0.25, 0.98), x, y, 0.2);
        } else {
          // Side cream binding rim + subtle fingerboard oil sheen
          const binding = Math.abs(nv) > 0.84;
          if (binding) baseBuf[i] = spruce[6];
          else {
            const lit = clamp(0.32 - nv * 0.28 + Math.exp(-Math.pow((u - 55) / 26, 2)) * 0.12, 0.06, 0.85);
            baseBuf[i] = pick(walnut, lit, x, y, 0.3);
          }
        }
        continue;
      }

      if (br > 1 && backR <= 1) {
        // Curved walnut rib-stave back bowl curving underneath!
        const staveAng = Math.atan2(v - 4.0, u + 2.5);
        const stave = Math.sin(staveAng * 12) * 0.14;
        const lit = clamp(0.32 + (-v * 0.012 - u * 0.008) + stave - (backR - 0.88) * 0.9, 0.05, 0.82);
        baseBuf[i] = pick(walnut, lit, x, y, 0.4);
        continue;
      }

      // Round front spruce soundboard!
      const shR = Math.hypot(u - 4, v); // soundhole offset slightly toward neck
      if (shR < 8.4) {
        // Deep hollow interior chamber showing subtle warm internal back rib shadow
        baseBuf[i] = shR > 6.8 ? walnut[1] : hex("#180a07");
        continue;
      }
      if (shR < 11.4) {
        // Intricate mosaic rosette inlaid ring around soundhole
        const a = Math.atan2(v, u - 4);
        const pat = ((Math.round((a + Math.PI) * 5) & 1) === 0);
        baseBuf[i] = shR < 9.6 || shR > 10.6 ? spruce[7] : (pat ? tortoise[3] : brass[3]);
        continue;
      }
      // Classic decorative tortoiseshell pickguard curving below soundhole
      if (v > 6.5 && v < 21.5 && u > -14 && u < 21 && shR > 11.4 && Math.hypot((u - 3) / 18, (v - 10) / 12.5) < 1) {
        const mottle = Math.sin(u * 0.35 + v * 0.28) * 0.26 + (hash2(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.35;
        const gloss = Math.exp(-Math.pow((u - 4 + v - 14) / 7, 2)) * 0.25;
        baseBuf[i] = pick(tortoise, clamp(0.45 + mottle + gloss, 0.08, 0.96), x, y, 0.35);
        continue;
      }
      // Outer rosewood decorative purfling binding rim
      if (br > 0.91) {
        baseBuf[i] = pick(walnut, clamp(0.38 - v * 0.008 - u * 0.008, 0.08, 0.8), x, y, 0.28);
        continue;
      }
      // Lacquered spruce woodgrain running longitudinally along the bowl axis + glossy varnish sheen!
      const grain = Math.sin(v * 0.88 + Math.sin(u * 0.09) * 1.4) * 0.11 + (hash2(x, y) - 0.5) * 0.035;
      const dome = Math.sqrt(Math.max(0, 1 - br * br));
      const spec = Math.exp(-Math.pow((u - 10 + v + 14) / 12, 2)) * 0.34;
      const edgeAO = br > 0.78 ? (br - 0.78) * 1.4 : 0;
      const val = clamp(0.44 + dome * 0.28 + (-v * 0.006 - u * 0.002) + spec + grain - edgeAO, 0.08, 0.99);
      baseBuf[i] = pick(spruce, val, x, y, 0.44);
    }
  }

  // Pearl inlay dots along fingerboard center
  for (const du of [41, 55, 67]) {
    const px = Math.round(ox + du * ux), py = Math.round(oy + du * uy);
    baseBuf[py * N + px] = hex("#fff9ea");
    baseBuf[py * N + px + 1] = hex("#d8e0eb");
  }

  // Floating carved rosewood bridge & tailpiece buttons at bottom-left edge of bowl
  for (let s = -9; s <= 9; s++) {
    for (let t = -2.2; t <= 2.2; t++) {
      const bx = Math.round(ox + (-13 + t) * ux + s * vx);
      const by = Math.round(oy + (-13 + t) * uy + s * vy);
      occ[by * N + bx] = 1;
      baseBuf[by * N + bx] = Math.abs(t) < 0.8 ? hex("#fff4d8") : walnut[1];
    }
  }
  for (const s of [-5, 0, 5]) {
    const tx = Math.round(ox + (-33) * ux + s * vx);
    const ty = Math.round(oy + (-33) * uy + s * vy);
    for (let oy0 = -1; oy0 <= 1; oy0++) {
      for (let ox0 = -1; ox0 <= 1; ox0++) {
        occ[(ty + oy0) * N + (tx + ox0)] = 1;
        baseBuf[(ty + oy0) * N + (tx + ox0)] = brass[ox0 < 0 || oy0 < 0 ? 4 : 2];
      }
    }
  }

  // Three brass tuning pegs projecting off the headstock sides
  const pegs = [
    [87, -10.5], [96, -11.5], [92, 11.0]
  ];
  for (const [pu, pv] of pegs) {
    const side = pv < 0 ? -1 : 1;
    for (let k = 0; k <= 6; k++) {
      const px = Math.round(ox + pu * ux + (pv * (0.45 + k * 0.1)) * vx);
      const py = Math.round(oy + pu * uy + (pv * (0.45 + k * 0.1)) * vy);
      occ[py * N + px] = 1;
      baseBuf[py * N + px] = silver[2];
    }
    const kx = Math.round(ox + pu * ux + (pv + side * 2.5) * vx);
    const ky = Math.round(oy + pu * uy + (pv + side * 2.5) * vy);
    for (let oy0 = -2; oy0 <= 2; oy0++) {
      for (let ox0 = -2; ox0 <= 2; ox0++) {
        if (ox0 * ox0 + oy0 * oy0 <= 5) {
          occ[(ky + oy0) * N + (kx + ox0)] = 1;
          baseBuf[(ky + oy0) * N + (kx + ox0)] = brass[ox0 < 0 && oy0 < 0 ? 4 : ox0 < 1 ? 3 : 1];
        }
      }
    }
  }

  // Selective warm umber outline
  const frameBuf = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { frameBuf[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) frameBuf[i] = outDark;
    }
  }

  function drawString(vOff, amp, freqPhase, isMid) {
    for (let u = -31; u <= 84; u += 0.6) {
      let disp = 0;
      if (isMid && u > -13 && u < 80) {
        const span = (u + 13) / 93;
        disp = Math.sin(span * Math.PI) * amp * Math.sin(freqPhase);
      }
      const x = Math.round(ox + u * ux + (vOff + disp) * vx);
      const y = Math.round(oy + u * uy + (vOff + disp) * vy);
      if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) {
        out[y * N + x] = Math.abs(amp) > 1.0 && isMid ? hex("#ffffff") : silver[3];
      }
    }
  }

  const TOTAL = 24;
  return function(frame = 0) {
    out.set(frameBuf);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    // Snappy damped twang on the center string across the 24-frame 2-second loop!
    const decay = Math.exp(-t * 0.14);
    const amp = t < 2 ? t * 2.2 : 4.2 * decay;
    const vibPhase = t * 2.15;

    // Subtle crisp sonic vibration arcs around soundhole right after pluck
    if (amp > 0.7) {
      const rOff = 12 + (t % 8) * 1.4;
      for (let s = -1; s <= 1; s += 2) {
        for (let k = -5; k <= 5; k++) {
          const u = 4 + k * 2.1;
          const v = s * (rOff + 2.5 - Math.abs(k) * 0.35);
          const x = Math.round(ox + u * ux + v * vx);
          const y = Math.round(oy + u * uy + v * vy);
          if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5) {
            out[y * N + x] = amp > 2.2 ? hex("#fff9d8") : spruce[6];
          }
        }
      }
    }

    // Three taut metallic domra strings (center one twanging!)
    drawString(-3.2, 0, 0, false);
    drawString(0.0, amp, vibPhase, true);
    drawString(3.2, 0, 0, false);

    // Tiny golden pluck star spark bursting right at soundhole on attack frames
    if (t >= 1 && t <= 6) {
      const sx = Math.round(ox + 4 * ux), sy = Math.round(oy + 4 * uy);
      const r = t < 4 ? 5 + t : 11 - t;
      for (let d = -r; d <= r; d++) {
        out[sy * N + sx + d] = Math.abs(d) < 3 ? hex("#ffffff") : hex("#ffe070");
        out[(sy + d) * N + sx] = Math.abs(d) < 3 ? hex("#ffffff") : hex("#ffe070");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return domra_round_string_hi;
},
function(){
const blue_tongued_skink_hi = (() => {
  // 青い舌を出すアオジタトカゲ　12fps・46コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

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
  function pick(ramp, v, x, y, d = 0.42) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(v * ramp.length + b * d), 0, ramp.length - 1)];
  }

  // Earthy banded skink scales: dark espresso saddle bands, warm tan-cream crossbands, pale belly!
  const darkBand = R("#1a110e", "#2d1e17", "#452e22", "#5f412f", "#7a573e", "#997254");
  const creamBand = R("#4d3522", "#755333", "#9e7346", "#c49661", "#deb681", "#f0d3a3", "#faf0cb");
  const belly = R("#6e5a47", "#998066", "#bfa689", "#dec8ab", "#f2e3cb", "#fcf5e6");
  const blueTongue = R("#0b1f5c", "#143d9e", "#1f61d6", "#3988f7", "#6fb4ff", "#b5dcff", "#ebf6ff");
  const outDark = hex("#221510");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    layer[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edgeCol) {
    if (bx1 < bx0) return;
    for (let y = Math.max(2, by0 - 1); y <= Math.min(N - 3, by1 + 1); y++) {
      for (let x = Math.max(2, bx0 - 1); x <= Math.min(N - 3, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { dst[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          dst[i] = edgeCol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Spine curve spanning left tail curving smoothly upward -> plump torso -> alert snout right
  const ctrl = [
    [22, 86, 3.0], [32, 97, 6.2], [46, 102, 10.5], [64, 96, 14.5],
    [84, 90, 16.5], [104, 86, 14.5], [122, 80, 11.8], [134, 80, 7.6]
  ];
  const pts = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let k = 0; k < 20; k++) {
      const t = k / 20, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      const r = p1[2] + (p2[2] - p1[2]) * t;
      pts.push([x, y, r, i + t]);
    }
  }

  const baseBuf = new Uint32Array(N * N);

  // Subtle crisp ground shadow ellipse beneath plump skink
  for (let y = 113; y <= 119; y++) {
    for (let x = 42; x <= 114; x++) {
      const d = Math.hypot((x - 78) / 36, (y - 116) / 3.0);
      if (d <= 0.92) baseBuf[y * N + x] = d < 0.65 ? hex("#2b2633") : hex("#423b4d");
    }
  }

  // Far background legs (darker shade for clear 3D depth)
  function drawLeg(sx, sy, fx, fy, isFar) {
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const lx = sx + (fx - sx) * f;
      const ly = sy + (fy - sy) * f;
      const r = 6.2 - f * 1.4;
      for (let oy = -Math.ceil(r + 1); oy <= Math.ceil(r + 1); oy++) {
        for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox++) {
          const d = Math.hypot(ox, oy) / r;
          if (d > 1) continue;
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const lit = clamp((isFar ? 0.12 : 0.28) + Math.max(0, -0.45 * ox / r - 0.55 * oy / r + 0.65 * z) * (isFar ? 0.45 : 0.68), 0.04, 0.95);
          putL(lx + ox, ly + oy, pick(darkBand, lit, Math.round(lx + ox), Math.round(ly + oy), 0.35));
        }
      }
    }
    // Three tiny splayed clawed toes
    for (const dx of [-4, 1, 5]) {
      putL(fx + dx, fy + 4, darkBand[isFar ? 1 : 3]);
      putL(fx + dx + 1, fy + 5, darkBand[isFar ? 0 : 2]);
      putL(fx + dx + 2, fy + 5, hex("#d9c8ae")); // tiny claw tip
    }
    flushTo(baseBuf, outDark);
  }
  drawLeg(64, 100, 62, 114, true);
  drawLeg(108, 92, 114, 110, true);

  // Main glossy cylindrical skink body with crossband striping & overlapping diamond scale shimmer!
  for (let y = 58; y < 120; y++) {
    for (let x = 14; x < 145; x++) {
      let bestD = 999, bestR = 1, bestS = 0, bestV = 0;
      for (let i = 0; i < pts.length; i += 2) {
        const p = pts[i];
        const dx = x - p[0], dy = y - p[1];
        const d = Math.hypot(dx, dy);
        if (d < p[2] && d - p[2] < bestD - bestR) {
          bestD = d; bestR = p[2]; bestS = p[3];
          bestV = dy / p[2]; // -1 top ridge .. +1 belly underside
        }
      }
      if (bestD >= bestR) continue;
      const z = Math.sqrt(Math.max(0, 1 - Math.min(1, bestV * bestV)));
      const light = clamp(0.22 + Math.max(0, -0.58 * bestV + 0.72 * z) * 0.76, 0.04, 1);

      // Glossy overlapping diamond lizard scales texture!
      const sx = x * 0.34 + bestS * 0.8;
      const sy = bestV * 4.5 + (Math.floor(sx) & 1) * 0.5;
      const fx = sx - Math.floor(sx) - 0.5, fy = sy - Math.floor(sy) - 0.5;
      const scaleBead = (1 - Math.hypot(fx, fy) * 1.45) * 0.16;

      // Sharp iconic alternating dark espresso and warm cream crossbands along body & tail
      const bandPhase = Math.sin(bestS * 4.4 + Math.sin(bestV * 1.4) * 0.45);
      const isBelly = bestV > 0.42;
      const isHead = bestS > 5.75;

      if (isBelly) {
        putL(x, y, pick(belly, clamp(light * 0.92 + scaleBead * 0.5, 0.1, 0.98), x, y, 0.35));
      } else if (isHead) {
        // Armored warm golden-brown skink head plate with crisp dark temporal eye-band
        const brow = bestS > 5.75 && bestS < 6.45 && bestV > -0.22 && bestV < 0.14;
        putL(x, y, pick(brow ? darkBand : creamBand, clamp(light * (brow ? 0.72 : 0.92) + scaleBead * 0.7, 0.08, 0.96), x, y, 0.38));
      } else {
        const useDark = bandPhase > 0.0;
        putL(x, y, pick(useDark ? darkBand : creamBand, clamp(light * (useDark ? 0.68 : 0.96) + scaleBead, 0.04, 0.99), x, y, 0.42));
      }
      // Subtle glossy wet-highlight ridge along sunlit upper spine
      if (bestV < -0.52 && bestV > -0.78 && scaleBead > 0.02) {
        putL(x, y, hex("#fff5dc"));
      }
    }
  }
  // Tiny ear slit opening + nostril + glossy dark alert eye with bright catchlight
  putL(118, 82, darkBand[0]); putL(118, 83, darkBand[0]);
  putL(135, 76, darkBand[0]); // nostril
  for (let oy = -2; oy <= 2; oy++) {
    for (let ox = -2; ox <= 2; ox++) {
      if (ox * ox + oy * oy <= 5) {
        putL(125 + ox, 76 + oy, hex("#120d14"));
      }
    }
  }
  putL(124, 75, hex("#ffffff"));
  putL(125, 75, hex("#d6e6ff"));
  flushTo(baseBuf, outDark);

  // Foreground sturdy splayed legs with tiny curved claws
  drawLeg(56, 102, 52, 117, false);
  drawLeg(98, 95, 104, 115, false);

  const TOTAL = 46;
  return function(frame = 0) {
    out.set(baseBuf);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;

    // Adorable tongue-flick schedule: starts peeking out so frame 0 reads clearly as blue-tongued skink!
    const ph = (t / TOTAL) * Math.PI * 2;
    const ext = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(ph - 0.6), 1.3);
    const wag = Math.sin(ph * 3.0) * (1.2 + ext * 2.2);

    // Subtle mouth opening slit as tongue flicks out
    const mouthOpen = ext > 0.08 ? 2 : 0;
    for (let k = 0; k <= 8; k++) {
      out[Math.round(81 + k * 0.12) * N + (131 + k)] = hex("#260b14");
      if (mouthOpen) out[Math.round(82 + k * 0.12) * N + (131 + k)] = hex("#611728");
    }

    // Vivid fleshy cobalt-blue tongue with central crease & moist specular gleam!
    if (ext > 0.05) {
      const len = 3 + ext * 16;
      const steps = Math.ceil(len * 2);
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const tx = 135 + f * len;
        const ty = 82 + f * 3.2 + Math.pow(f, 1.4) * wag;
        // Rounded fleshy tongue width widest near middle, gently rounded tip
        const half = Math.max(1.2, Math.sin(clamp(f * 0.92 + 0.08, 0, 1) * Math.PI) * 4.2 + 0.6);
        for (let oy = -Math.ceil(half + 1); oy <= Math.ceil(half + 1); oy++) {
          const v = oy / half;
          if (Math.abs(v) > 1) continue;
          const lit = clamp(0.45 + (1 - Math.abs(v + 0.25)) * 0.45 + (f > 0.7 ? 0.10 : 0) - (Math.abs(v) < 0.16 && f < 0.7 ? 0.14 : 0), 0.12, 1);
          putL(tx, ty + oy, pick(blueTongue, lit, Math.round(tx), Math.round(ty + oy), 0.26));
        }
      }
      // Crisp bright moisture sparkle droplet near tip
      const gx = Math.round(135 + len * 0.65);
      const gy = Math.round(81 + len * 0.1 + wag * 0.45);
      putL(gx, gy, hex("#ffffff"));
      putL(gx + 1, gy, blueTongue[5]);
      flushTo(out, hex("#0a1842"));
    }

    // Cute subtle eye blink right around frame 39-42
    if (t >= 39 && t <= 42) {
      for (let ox = -2; ox <= 2; ox++) {
        out[75 * N + (125 + ox)] = creamBand[2];
        out[76 * N + (125 + ox)] = darkBand[0];
        out[77 * N + (125 + ox)] = creamBand[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_tongued_skink_hi;
},
function(){
const mossy_fallen_log_bridge_hi = (() => {
  // 苔に覆われた倒木の一本橋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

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
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, v, x, y, d = 0.44) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(v * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const bark = R("#1f110d", "#331b13", "#4b281a", "#663823", "#824b2e", "#9e613d", "#ba7a4f", "#d1966a");
  const wood = R("#4d2c19", "#754727", "#9e6638", "#c48a4f", "#dfb06c", "#f2d294");
  const moss = R("#0f2b16", "#1a421f", "#275e29", "#397d32", "#519e3c", "#72bf49", "#98dc5e", "#c2f086");
  const redCap = R("#520d16", "#87161e", "#bd2326", "#e63b32", "#ff6852", "#ffa48c");
  const blueCap = R("#143666", "#235da6", "#3990e3", "#70c4ff", "#c8eeff");
  const stem = R("#7a6856", "#a8957e", "#d4c3aa", "#f2e7d2", "#fffaf0");
  const dew = R("#1f5a78", "#47a3cc", "#8be0ff", "#dcf8ff", "#ffffff");
  const outDark = hex("#1b1310");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3 || !c) return;
    layer[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edgeCol) {
    if (bx1 < bx0) return;
    for (let y = Math.max(2, by0 - 1); y <= Math.min(N - 3, by1 + 1); y++) {
      for (let x = Math.max(2, bx0 - 1); x <= Math.min(N - 3, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { dst[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          dst[i] = edgeCol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  const baseBuf = new Uint32Array(N * N);

  // Clean crisp forest ground shadow ellipse underneath fallen log
  for (let y = 116; y <= 126; y++) {
    for (let x = 28; x <= 134; x++) {
      const d = Math.hypot((x - 81) / 53, (y - 121) / 4.8);
      if (d <= 0.94) baseBuf[y * N + x] = d < 0.68 ? hex("#1c2420") : hex("#2c3832");
    }
  }

  // Massive fallen hollow log bridge spanning diagonally (x = 20..144, tilted gently upward-right!)
  for (let y = 60; y <= 128; y++) {
    for (let x = 18; x <= 146; x++) {
      const t = clamp((x - 30) / 98, 0, 1);
      const axisY = 98 - t * 6;
      const rad = 22.5 + Math.sin(t * Math.PI) * 1.4;
      // Right sawed face ellipse centered at (128, 92)
      const cutR = Math.hypot((x - 128) / 14.5, (y - 92) / 22.0);
      // Left hollow dark opening ellipse centered at (30, 98)
      const leftR = Math.hypot((x - 30) / 12.5, (y - 98) / 21.5);

      const inBarrel = x >= 30 && x <= 128 && Math.abs(y - axisY) <= rad;
      if (!inBarrel && cutR > 1 && leftR > 1) continue;

      if (cutR <= 1 && x >= 114) {
        // Warm sawed heartwood cut end with concentric annular growth rings & radial splits!
        const ang = Math.atan2(y - 92, x - 128);
        const wobble = Math.sin(ang * 4 + 0.5) * 0.04;
        const ring = Math.sin((cutR + wobble) * 28.0) * 0.5 + 0.5;
        const split = Math.abs(ang - 0.85) < 0.06 && cutR > 0.15 && cutR < 0.85;
        if (cutR > 0.86) {
          putL(x, y, pick(bark, clamp(0.28 + (92 - y) * 0.015, 0.08, 0.82), x, y, 0.35));
        } else if (split) {
          putL(x, y, wood[0]);
        } else {
          const val = clamp(0.45 + ring * 0.34 - cutR * 0.18 + (92 - y) * 0.01, 0.12, 0.96);
          putL(x, y, pick(wood, val, x, y, 0.4));
        }
        continue;
      }

      if (leftR <= 1 && x <= 42) {
        // Hollow interior bark cavern facing front-left
        if (leftR > 0.72) {
          putL(x, y, pick(bark, clamp(0.26 + (98 - y) * 0.012, 0.05, 0.75), x, y, 0.38));
        } else {
          putL(x, y, pick(bark, clamp(0.02 + leftR * 0.14, 0, 0.25), x, y, 0.3));
        }
        continue;
      }

      // Main cylindrical deeply furrowed oak bark surface
      const v = (y - axisY) / rad;
      const z = Math.sqrt(Math.max(0, 1 - v * v));
      const furrow = snoise(x * 0.12, y * 0.42 + t * 2.5);
      const ridge = Math.sin(v * 14.0 + furrow * 5.2) * 0.20 + (hash2(x, y) - 0.5) * 0.08;
      const lit = clamp(0.20 + Math.max(0, -0.58 * v + 0.65 * z) * 0.64 + ridge, 0.04, 0.95);
      // Soft dark AO right underneath overhanging lush moss drapery
      const mossLine = -0.25 + Math.sin(x * 0.18) * 0.16 + Math.sin(x * 0.39) * 0.08;
      const ao = v < mossLine + 0.18 && v > mossLine - 0.2 ? -0.18 : 0;
      putL(x, y, pick(bark, clamp(lit + ao, 0.02, 0.95), x, y, 0.45));
    }
  }
  flushTo(baseBuf, outDark);

  // Lush velvety emerald moss blanket draping thickly over top ridge & dripping down front!
  for (let y = 58; y <= 104; y++) {
    for (let x = 22; x <= 136; x++) {
      const t = clamp((x - 24) / 110, 0, 1);
      const topRidge = 70 - t * 4 + Math.sin(x * 0.14) * 2.4;
      const drip = 88 - t * 4 + Math.sin(x * 0.21 + 0.6) * 5.2 + Math.sin(x * 0.48) * 2.2;
      const edgeFade = x < 30 ? (x - 22) * 1.4 : x > 128 ? (136 - x) * 1.4 : 0;
      if (y < topRidge + (x < 28 ? 6 - (x - 22) : x > 130 ? x - 130 : 0) || y > drip - (edgeFade < 4 ? (4 - edgeFade) : 0)) continue;
      if (x < 24 || x > 134) continue;
      const h = (y - topRidge) / Math.max(8, drip - topRidge);
      // Velvety moss micro-tuft stipple noise!
      const tuft = snoise(x * 0.52, y * 0.52) * 0.28 + (hash2(x, y) - 0.5) * 0.18;
      const val = clamp(0.84 - h * 0.56 + tuft - (h > 0.85 ? 0.18 : 0), 0.05, 1);
      putL(x, y, pick(moss, val, x, y, 0.48));
    }
  }
  flushTo(baseBuf, hex("#102414"));

  // Charming mushroom clusters sprouting from top moss ridge!
  function drawMushroom(mx, my, rCap, hStalk, capRamp, hasSpots) {
    // Pale cream slightly curving stalk
    for (let oy = 0; oy <= hStalk; oy++) {
      const w = 2.0 + (oy / hStalk) * 1.2;
      for (let ox = -Math.ceil(w); ox <= Math.ceil(w); ox++) {
        putL(mx + ox, my - oy, pick(stem, clamp(0.55 - ox * 0.18 - (oy === hStalk ? 0.25 : 0), 0.12, 0.96), mx + ox, my - oy, 0.25));
      }
    }
    // Glossy domed mushroom cap
    const cy = my - hStalk;
    for (let oy = -Math.ceil(rCap * 0.78); oy <= 2; oy++) {
      for (let ox = -Math.ceil(rCap); ox <= Math.ceil(rCap); ox++) {
        const u = ox / rCap, v = oy / (rCap * 0.72);
        if (u * u + v * v > 1 && oy < 0) continue;
        if (oy > 1 && Math.abs(ox) > rCap * 0.86) continue;
        if (oy >= 0) {
          putL(mx + ox, cy + oy, pick(stem, 0.32 - Math.abs(u) * 0.18, mx + ox, cy + oy, 0.2));
        } else {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const lit = clamp(0.24 + Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z) * 0.78, 0.08, 1);
          putL(mx + ox, cy + oy, pick(capRamp, lit, mx + ox, cy + oy, 0.35));
        }
      }
    }
    if (hasSpots) {
      for (const [sx, sy] of [[-rCap * 0.42, -rCap * 0.36], [rCap * 0.34, -rCap * 0.28], [0, -rCap * 0.52]]) {
        putL(mx + sx, cy + sy, hex("#fff9eb"));
        putL(mx + sx + 1, cy + sy, hex("#f5ebd4"));
      }
    }
    flushTo(baseBuf, outDark);
  }
  drawMushroom(44, 67, 10.5, 11, redCap, true);
  drawMushroom(58, 68, 7.2, 8, redCap, true);
  drawMushroom(72, 68, 6.2, 7, blueCap, false);

  // Swaying leafy fern / clover shoots perched along right mossy top
  function drawLeafSprout(bx, by, sway, h) {
    for (let i = 0; i <= h; i++) {
      const f = i / h;
      const sx = bx + sway * f * f * 3.2;
      const sy = by - f * h;
      putL(sx, sy, moss[3]);
      if (i > 2 && i % 3 === 0) {
        const lw = (1 - f * 0.5) * 4.5;
        for (const side of [-1, 1]) {
          for (let d = 1; d <= lw; d++) {
            putL(sx + side * d, sy - d * 0.4, pick(moss, clamp(0.65 + (d / lw) * 0.25, 0.2, 1), Math.round(sx + side * d), Math.round(sy), 0.25));
          }
        }
      }
    }
    flushTo(out, hex("#102414"));
  }

  const TOTAL = 48;
  return function(frame = 0) {
    out.set(baseBuf);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const ph = (t / TOTAL) * Math.PI * 2;
    const sway = Math.sin(ph);

    // Swaying tiny fern sprouts & clover tufts on right bridge crest
    drawLeafSprout(92, 67, sway, 13);
    drawLeafSprout(106, 65, sway * 0.8 + 0.2, 11);
    drawLeafSprout(118, 66, -sway * 0.6, 8);

    // Glistening crystal-clear morning dewdrop rolling along mossy ridge!
    const u = t / TOTAL;
    if (u < 0.88) {
      const p = u / 0.88;
      const dx = 78 + p * 44;
      // Gentle rolling hop across mossy hill bumps!
      const hop = Math.abs(Math.sin(p * Math.PI * 3)) * 2.2;
      const dy = 67 - p * 4 + Math.sin(dx * 0.14) * 2.0 - hop;
      const rx = Math.round(dx), ry = Math.round(dy);
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const d = Math.hypot(ox, oy) / 3.2;
          if (d > 1) continue;
          const lit = clamp(0.95 - Math.hypot(ox + 0.8, oy + 0.8) / 3.5, 0.1, 1);
          out[(ry + oy) * N + (rx + ox)] = pick(dew, lit, rx + ox, ry + oy, 0.2);
        }
      }
      out[(ry - 1) * N + (rx - 1)] = hex("#ffffff");
      // Sparkling diamond glint flash every quarter stride
      if (hop < 0.6 && Math.sin(p * Math.PI * 6) > 0.2) {
        out[(ry - 4) * N + rx] = hex("#ffffff");
        out[ry * N + (rx + 4)] = dew[3];
        out[ry * N + (rx - 4)] = dew[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mossy_fallen_log_bridge_hi;
}
]);
