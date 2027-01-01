window.pixelBatch("9341-hi",[
function(){
const deco_ribbon_bow_pink_hi = (() => {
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
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const satinRamp = buildRamp([
    "#3f0f26", "#66183d", "#932356", "#c43470",
    "#e6528a", "#f87cae", "#ffa9cb", "#ffd0e4", "#fff0f7"
  ], 18);
  const cavityRamp = buildRamp([
    "#280918", "#47112c", "#6c1c42", "#93275a", "#b83a74"
  ], 10);
  const stitchLight = hex("#ffdae9");
  const stitchDark = hex("#a12a5e");
  const outDark = hex("#310d20");
  const outMid = hex("#581637");
  const outLit = hex("#8a2453");
  const sparkleW = hex("#fff9fc");
  const sparkleP = hex("#ffbdd9");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.75);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }
  function twill(x, y) {
    return ((x + y) & 3) === 0 ? -0.035 : ((x + y) & 3) === 2 ? 0.02 : 0;
  }

  // Buffer helpers
  const body = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const partMask = new Uint8Array(N * N);
  const tmpBuf = new Uint32Array(N * N);
  const tmpMask = new Uint8Array(N * N);
  let lastX0 = 0, lastY0 = 0, lastX1 = -1, lastY1 = -1;

  function composePart(drawer, outlineColDark, shadowDrop, x0, y0, x1, y1) {
    if (lastX1 >= lastX0) {
      for (let y = lastY0; y <= lastY1; y++) {
        const s = y * N + lastX0;
        tmpBuf.fill(0, s, y * N + lastX1 + 1);
        tmpMask.fill(0, s, y * N + lastX1 + 1);
      }
    }
    const cx0 = Math.max(2, x0 - 4), cy0 = Math.max(2, y0 - 4);
    const cx1 = Math.min(N - 3, x1 + 4), cy1 = Math.min(N - 3, y1 + 4);
    drawer(tmpBuf, tmpMask);
    lastX0 = 0; lastY0 = 0; lastX1 = N - 1; lastY1 = N - 1;
    // Actually clamp dirty reset safely with generous +8px margin beyond draw loop
    lastX0 = Math.max(0, x0 - 12); lastY0 = Math.max(0, y0 - 12);
    lastX1 = Math.min(N - 1, x1 + 12); lastY1 = Math.min(N - 1, y1 + 12);
    if (shadowDrop) {
      const sy0 = Math.max(3, cy0), sy1 = Math.min(N - 4, cy1);
      const sx0 = Math.max(3, cx0), sx1 = Math.min(N - 4, cx1);
      for (let y = sy0; y <= sy1; y++) {
        const row = y * N;
        for (let x = sx0; x <= sx1; x++) {
          const i = row + x;
          if (!tmpMask[i] && body[i] && (tmpMask[i - N * 2 - 1] || tmpMask[i - N * 3 - 1] || tmpMask[i - N - 2])) {
            body[i] = mix(body[i], hex("#3d0e28"), 0.34);
          }
        }
      }
    }
    for (let y = cy0; y <= cy1; y++) {
      const row = y * N;
      for (let x = cx0; x <= cx1; x++) {
        const i = row + x;
        if (tmpMask[i]) {
          body[i] = tmpBuf[i];
          occ[i] = 1;
        } else if (outlineColDark && body[i] && (tmpMask[i - 1] || tmpMask[i + 1] || tmpMask[i - N] || tmpMask[i + N])) {
          body[i] = outlineColDark;
        }
      }
    }
  }

  function renderBowLoop(buf, mask, side, puffScale, sheenShift) {
    // side: -1 left, +1 right
    const cx = 82 + side * 4;
    const cy = 62;
    const maxLen = 58 * puffScale;
    const x0 = side < 0 ? 14 : 74;
    const x1 = side < 0 ? 90 : 150;

    for (let y = 20; y <= 104; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = ((x - cx) * side) / maxLen; // 0 at knot -> 1 at outer tip
        if (u < -0.04 || u > 1.04) continue;
        const uc = clamp(u, 0, 1);
        // Slightly upward fanned ribbon bow silhouette
        const yCenter = cy - Math.sin(uc * Math.PI * 0.85) * 6 - uc * 7;
        const halfH = (11.5 + 22.5 * Math.pow(Math.sin(uc * Math.PI * 0.72), 0.78)) * (1 - 0.12 * uc * uc) * (0.94 + 0.08 * puffScale);
        // Pinched smooth outer rounded loop cap
        const tipCap = uc > 0.72 ? Math.sqrt(Math.max(0, 1 - Math.pow((uc - 0.72) / 0.30, 2))) : 1;
        const effH = halfH * tipCap;
        if (effH < 1.2) continue;
        const v = (y - yCenter) / effH; // -1 top edge -> +1 bottom edge
        if (Math.abs(v) > 1) continue;

        const idx = y * N + x;
        // Back inner hollow visible on lower-outer inside fold
        const creaseY = 0.08 + 0.25 * Math.sin(uc * Math.PI * 0.9);
        const hollowDist = Math.abs(v - creaseY);
        const inCavity = uc > 0.16 && uc < 0.88 && hollowDist < (0.30 * Math.pow(uc, 0.75) * (1 - Math.pow(uc - 0.56, 2) * 1.9));

        if (inCavity && v > creaseY - 0.14) {
          // Deep shaded inner loop fold
          const cv = 0.22 + 0.55 * clamp(1 - (hollowDist / 0.32), 0, 1) * (1 - uc * 0.5) + (v > creaseY ? 0.14 : -0.08);
          buf[idx] = pick(cavityRamp, 1 - cv * 0.82, x, y, 0.6);
          mask[idx] = 1;
          continue;
        }

        // Front rounded pillowy ribbon lobes (upper lobe & lower lobe pinching into knot)
        const lobeV = v < creaseY ? (v + 1) / (creaseY + 1) * 2 - 1 : (v - creaseY) / (1 - creaseY) * 2 - 1;
        const nz = Math.sqrt(Math.max(0, 1 - lobeV * lobeV * 0.72));
        const nx = (uc - 0.42) * side * 0.55;
        const ny = lobeV * 0.72 - (v < creaseY ? 0.22 : -0.18);

        // Two tight radiating pleats converging on the center knot
        const pleatFreq = v < creaseY ? 2.2 : 1.8;
        const pleatPhase = (v - creaseY) * pleatFreq + 0.25;
        const pleatShade = Math.exp(-uc * 2.8) * Math.sin(pleatPhase * Math.PI * 2) * 0.18;

        // Base satin illumination
        let l = 0.44 - 0.26 * ny - 0.18 * nx + 0.30 * nz + pleatShade;
        // Upper lobe catches brighter ceiling/key light
        l += v < creaseY ? 0.11 : -0.09;
        // Anisotropic glossy satin band curving along each lobe
        const sheenPos = 0.42 + (side < 0 ? 0.04 : -0.04) + sheenShift;
        const distSheen = Math.abs(uc - sheenPos + lobeV * 0.09);
        if (v < creaseY && distSheen < 0.15) {
          l += (1 - distSheen / 0.15) * 0.28 * (1 - Math.abs(lobeV) * 0.55);
        }
        const distSheen2 = Math.abs(uc - (0.58 + sheenShift * 0.8) - lobeV * 0.07);
        if (v >= creaseY && distSheen2 < 0.13) {
          l += (1 - distSheen2 / 0.13) * 0.21 * (1 - Math.abs(lobeV) * 0.45);
        }
        // Subtle darker rim curl around outer tip and pinched root AO
        if (uc < 0.14) l -= (0.14 - uc) * 1.4;
        if (uc > 0.88) l -= (uc - 0.88) * 1.6;
        // Delicate stitched border highlight near top & bottom edges
        const edgeDist = 1 - Math.abs(v);
        if (edgeDist < 0.09 && edgeDist > 0.025 && uc > 0.08 && uc < 0.92 && (Math.floor(uc * 48) & 1) === 0) {
          buf[idx] = v < 0 ? stitchLight : stitchDark;
          mask[idx] = 1;
          continue;
        }
        // Soft pinch line directly bordering cavity
        if (uc > 0.12 && uc < 0.86 && Math.abs(v - creaseY) < 0.045) {
          l -= 0.30 * Math.min(1, (uc - 0.12) * 3);
        }
        l += twill(x, y);
        buf[idx] = pick(satinRamp, clamp(l, 0.04, 0.99), x, y, 0.72);
        mask[idx] = 1;
      }
    }
  }

  function renderBackLoopFold(buf, mask, side) {
    // Subtle dark rear ribbon rim peeking behind top/inner sides of each loop for true 3D thickness
    const cx = 82 + side * 4;
    const cy = 62;
    const x0 = side < 0 ? 18 : 74;
    const x1 = side < 0 ? 90 : 146;
    for (let y = 18; y <= 96; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = ((x - cx) * side) / 54;
        if (u < 0.06 || u > 0.96) continue;
        const yCenter = cy - Math.sin(u * Math.PI * 0.85) * 8 - u * 8 - 3;
        const halfH = (8 + 16 * Math.sin(u * Math.PI * 0.75));
        const v = (y - yCenter) / halfH;
        if (Math.abs(v) > 1) continue;
        const idx = y * N + x;
        const l = 0.25 + 0.35 * (1 - u) - 0.15 * v;
        buf[idx] = pick(cavityRamp, clamp(l, 0.05, 0.9), x, y, 0.5);
        mask[idx] = 1;
      }
    }
  }

  function renderTail(buf, mask, side, phase) {
    // Solid silky scanline-free ribbon tail by filling adjacent cross-section quads!
    const segs = 28;
    const pts = [];
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const flutter = Math.sin(phase - t * 4.2 + (side > 0 ? 1.15 : 0)) * (t * t) * 7.5;
      const flutter2 = Math.cos(phase - t * 3.1 + (side > 0 ? 0.5 : 1.7)) * (t * t) * 2.2;
      const cx = 82 + side * (7 + t * 40 + Math.sin(t * 2.4) * 5) + flutter;
      const cy = 74 + t * 58 + Math.pow(t, 1.8) * 5 + flutter2;
      const halfW = 7.0 + t * 10.0 + Math.sin(t * 3.2) * 1.1;
      pts.push({ t, cx, cy, halfW, wave: Math.sin(t * Math.PI * 2.2 - phase * 0.55 + side * 0.8) });
    }
    for (let s = 0; s < segs; s++) {
      const a = pts[s], b = pts[s + 1];
      const tx = b.cx - a.cx, ty = b.cy - a.cy;
      const tLen = Math.hypot(tx, ty) || 1;
      const nx = -ty / tLen, ny = tx / tLen;
      const x0 = Math.max(4, Math.floor(Math.min(a.cx, b.cx) - Math.max(a.halfW, b.halfW) - 2));
      const x1 = Math.min(N - 5, Math.ceil(Math.max(a.cx, b.cx) + Math.max(a.halfW, b.halfW) + 2));
      const y0 = Math.max(4, Math.floor(Math.min(a.cy, b.cy) - Math.max(a.halfW, b.halfW) - 2));
      const y1 = Math.min(N - 5, Math.ceil(Math.max(a.cy, b.cy) + Math.max(a.halfW, b.halfW) + 2));
      const d2 = tx * tx + ty * ty || 1;
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const rx = px - a.cx, ry = py - a.cy;
          const frac = (rx * tx + ry * ty) / d2;
          if (frac < -0.15 || frac > 1.15) continue;
          const fc = clamp(frac, 0, 1);
          const t = a.t + (b.t - a.t) * fc;
          const hw = a.halfW + (b.halfW - a.halfW) * fc;
          const dist = rx * nx + ry * ny;
          const w = dist / hw;
          if (Math.abs(w) > 1) continue;
          const notchDepth = 0.25 * (1 - Math.abs(w));
          if (t > 1 - notchDepth) continue;
          const idx = py * N + px;
          const curveZ = Math.sqrt(Math.max(0, 1 - w * w * 0.65));
          const waveLight = a.wave + (b.wave - a.wave) * fc;
          let l = 0.42 + curveZ * 0.24 - w * side * 0.14 + waveLight * 0.15;
          if (t < 0.22) l -= (0.22 - t) * 1.9;
          const crestDist = Math.abs(t - (0.42 + waveLight * 0.08 + w * 0.07));
          if (crestDist < 0.11) l += (1 - crestDist / 0.11) * 0.24;
          const edgeD = 1 - Math.abs(w);
          if (edgeD < 0.14 && edgeD > 0.04 && t > 0.08 && t < 0.90 - notchDepth && ((Math.floor(t * 28) & 1) === 0)) {
            buf[idx] = w * side < 0 ? stitchLight : stitchDark;
          } else {
            if (t > 0.93 - notchDepth) l -= 0.12;
            l += twill(px, py);
            buf[idx] = pick(satinRamp, clamp(l, 0.06, 0.98), px, py, 0.68);
          }
          mask[idx] = 1;
        }
      }
    }
  }

  function renderKnot(buf, mask, sheenShift) {
    const cx = 82, cy = 62;
    const rx = 14.5, ry = 15.5;
    for (let y = 43; y <= 81; y++) {
      for (let x = 64; x <= 100; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        // Soft squircle knot cushion
        const sq = Math.pow(Math.abs(u), 2.7) + Math.pow(Math.abs(v), 2.5);
        // Gentle pinched waist near top/bottom folds
        const pinch = 1 - 0.06 * Math.cos(u * Math.PI);
        if (sq > pinch) continue;
        const z = Math.sqrt(Math.max(0, 1 - sq / pinch));
        const idx = y * N + x;

        // Horizontal wrapped satin fold crease lines on sides of knot
        const sideFold = Math.exp(-Math.pow(1 - Math.abs(u), 2) * 14) * Math.sin(v * Math.PI * 2.5) * 0.13;
        let l = 0.42 + 0.36 * z - 0.24 * v - 0.18 * u + sideFold;
        // Glossy horizontal satin reflection band
        const sheenV = v + 0.26 + u * 0.14 - sheenShift * 0.25;
        if (Math.abs(sheenV) < 0.24) {
          l += (1 - Math.abs(sheenV) / 0.24) * 0.32 * z;
        }
        // Darkened pinch shadow hugging the knot bottom
        if (v > 0.62) l -= (v - 0.62) * 0.55;
        l += twill(x, y);
        buf[idx] = pick(satinRamp, clamp(l, 0.08, 0.99), x, y, 0.7);
        mask[idx] = 1;
      }
    }
  }

  function drawStar(x, y, r) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const col = Math.abs(k) > len * 0.55 ? sparkleP : sparkleW;
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = col;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = col;
    }
    if (len >= 2) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 1 || len >= 4) {
            out[(cy + dy) * N + cx + dx] = dx && dy ? sparkleP : sparkleW;
          }
        }
      }
    }
  }

  // Slight gentle loop shimmer timing
  function pulse(f, start, peak, end) {
    if (f < start || f > end) return 0;
    return f < peak ? (f - start) / (peak - start) : (end - f) / (end - peak);
  }

  // Pre-render static sculpted back rims, puffy bow loops & center knot once for crisp 0.3ms frames!
  const backBuf = new Uint32Array(N * N);
  const backOcc = new Uint8Array(N * N);
  renderBackLoopFold(backBuf, backOcc, -1);
  renderBackLoopFold(backBuf, backOcc, 1);

  const upperBuf = new Uint32Array(N * N);
  const upperOcc = new Uint8Array(N * N);
  // Compose loops & knot into upperBuf
  tmpBuf.fill(0); tmpMask.fill(0);
  renderBowLoop(tmpBuf, tmpMask, -1, 1, 0);
  for (let i = 0; i < N * N; i++) if (tmpMask[i]) { upperBuf[i] = tmpBuf[i]; upperOcc[i] = 1; }
  tmpBuf.fill(0); tmpMask.fill(0);
  renderBowLoop(tmpBuf, tmpMask, 1, 1, 0);
  for (let i = 0; i < N * N; i++) if (tmpMask[i]) { upperBuf[i] = tmpBuf[i]; upperOcc[i] = 1; }
  // Inner seam & shadow drop of knot over loops
  tmpBuf.fill(0); tmpMask.fill(0);
  renderKnot(tmpBuf, tmpMask, 0);
  for (let y = 41; y < 86; y++) {
    const row = y * N;
    for (let x = 62; x < 103; x++) {
      const i = row + x;
      if (!tmpMask[i] && upperBuf[i] && (tmpMask[i - N * 2 - 1] || tmpMask[i - N * 3 - 1] || tmpMask[i - N - 2])) {
        upperBuf[i] = mix(upperBuf[i], hex("#3d0e28"), 0.34);
      }
    }
  }
  for (let y = 41; y < 86; y++) {
    const row = y * N;
    for (let x = 62; x < 103; x++) {
      const i = row + x;
      if (tmpMask[i]) { upperBuf[i] = tmpBuf[i]; upperOcc[i] = 1; }
      else if (upperBuf[i] && (tmpMask[i - 1] || tmpMask[i + 1] || tmpMask[i - N] || tmpMask[i + N])) upperBuf[i] = outDark;
    }
  }
  // Collect compact sparse pixel list for ultra-fast stamping!
  const uIdxList = [], uColList = [], uShList = [];
  for (let y = 18; y < 104; y++) {
    const row = y * N;
    for (let x = 14; x < 150; x++) {
      const i = row + x;
      if (upperOcc[i]) { uIdxList.push(i); uColList.push(upperBuf[i]); }
      else if (upperOcc[i - 1] || upperOcc[i + 1] || upperOcc[i - N] || upperOcc[i + N]) uShList.push(i);
    }
  }
  const uIdx = Int32Array.from(uIdxList);
  const uCol = Uint32Array.from(uColList);
  const uSeam = Int32Array.from(uShList);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.2);
    const sheenPos = 24 + (f / 48) * 120;

    // 1. Start from static back loop rims shifted slightly by gentle breathe bob
    body.fill(0); occ.fill(0);
    for (let y = 18; y < 98; y++) {
      const dy = y + bob;
      const src = y * N, dst = dy * N;
      for (let x = 16; x < 148; x++) {
        if (backOcc[src + x]) { body[dst + x] = backBuf[src + x]; occ[dst + x] = 1; }
      }
    }

    // 2. Render live fluttering swallowtail ribbons (fast dirty-box reset!)
    composePart((b, m) => renderTail(b, m, -1, ph), outDark, false, 8, 62, 92, 154);
    composePart((b, m) => renderTail(b, m, 1, ph), outDark, false, 72, 62, 156, 154);

    // 3. Stamp sculpted bow loops & center knot cleanly over tails
    const shift = bob * N;
    for (let k = 0; k < uSeam.length; k++) {
      const di = uSeam[k] + shift;
      if (body[di]) body[di] = outDark;
    }
    for (let k = 0; k < uIdx.length; k++) {
      const di = uIdx[k] + shift;
      const x = di % N;
      let col = uCol[k];
      const sd = Math.abs(x - sheenPos);
      if (sd < 8) col = mix(col, hex("#fff5fa"), (1 - sd / 8) * 0.28);
      body[di] = col;
      occ[di] = 1;
    }

    // Final selective silhouette outline (tight bounds around bow)
    out.fill(0);
    for (let y = 14; y < 154; y++) {
      const row = y * N;
      for (let x = 8; x < 156; x++) {
        const i = row + x;
        if (occ[i]) {
          out[i] = body[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 92 ? outDark : y < 44 ? outLit : outMid;
        }
      }
    }
    for (let y = 70; y < 156; y++) {
      const row = y * N;
      for (let x = 8; x < 156; x++) {
        const i = row + x;
        if (!out[i] && occ[i - N] && !occ[i + N]) {
          out[i] = outDark;
        }
      }
    }

    // Subtle delicate silk-sheen sparkles
    const sp1 = pulse(f, 4, 10, 18);
    if (sp1 > 0.15) drawStar(77, 54, Math.round(sp1 * 4));
    const sp2 = pulse(f, 22, 28, 36);
    if (sp2 > 0.15) drawStar(112, 46, Math.round(sp2 * 4));
    const sp3 = pulse(f, 34, 40, 46);
    if (sp3 > 0.15) drawStar(48, 52, Math.round(sp3 * 3));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_ribbon_bow_pink_hi;
},
function(){
const deco_ceramic_cat_hi = (() => {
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
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const glazeRamp = buildRamp([
    "#474263", "#646185", "#8686ab", "#abb0cf",
    "#ccd3e9", "#e4eaf6", "#f4f7fc", "#ffffff"
  ], 18);
  const pinkRamp = buildRamp([
    "#9c435a", "#cc6b82", "#e894a8", "#f9bcc9", "#ffe0e8"
  ], 10);
  const redRamp = buildRamp([
    "#3a0916", "#6f1024", "#ab1d30", "#d93640",
    "#f25f5f", "#ff968f", "#ffd0c9", "#fff5f2"
  ], 16);
  const goldRamp = buildRamp([
    "#63370f", "#a1601b", "#d9942a", "#f7ca57", "#fff1a8"
  ], 10);

  const outDark = hex("#29213c");
  const outMid = hex("#453b5e");
  const outLit = hex("#6c628a");
  const outRed = hex("#4a0c19");
  const eyeCol = hex("#2a1a30");
  const noseCol = hex("#c74e6c");
  const noseHi = hex("#ffb5c4");
  const whiteGlint = hex("#ffffff");
  const goldGlint = hex("#fff4b8");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.65);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const tmp = new Uint32Array(N * N);
  const tmask = new Uint8Array(N * N);
  let lastX0 = 0, lastY0 = 0, lastX1 = -1, lastY1 = -1;

  function addPart(drawFn, seamColor, castShadow, bx0, by0, bx1, by1) {
    if (lastX1 >= lastX0) {
      for (let y = lastY0; y <= lastY1; y++) {
        const s = y * N + lastX0;
        tmp.fill(0, s, y * N + lastX1 + 1);
        tmask.fill(0, s, y * N + lastX1 + 1);
      }
    }
    drawFn(tmp, tmask);
    lastX0 = Math.max(0, bx0 - 16); lastY0 = Math.max(0, by0 - 16);
    lastX1 = Math.min(N - 1, bx1 + 16); lastY1 = Math.min(N - 1, by1 + 16);
    if (castShadow) {
      const sy0 = Math.max(3, bx0 ? by0 : 3), sy1 = Math.min(N - 4, by1);
      const sx0 = Math.max(3, bx0), sx1 = Math.min(N - 4, bx1);
      for (let y = sy0; y <= sy1; y++) {
        const row = y * N;
        for (let x = sx0; x <= sx1; x++) {
          const i = row + x;
          if (!tmask[i] && fb[i] && (tmask[i - N * 2 - 1] || tmask[i - N * 3] || tmask[i - N - 2])) {
            fb[i] = mix(fb[i], hex("#3d355b"), 0.28);
          }
        }
      }
    }
    for (let y = Math.max(1, by0); y <= Math.min(N - 2, by1); y++) {
      const row = y * N;
      for (let x = Math.max(1, bx0); x <= Math.min(N - 2, bx1); x++) {
        const i = row + x;
        if (tmask[i]) {
          fb[i] = tmp[i];
          occ[i] = 1;
        } else if (seamColor && fb[i] && (tmask[i - 1] || tmask[i + 1] || tmask[i - N] || tmask[i + N])) {
          fb[i] = seamColor;
        }
      }
    }
  }

  function shadeEll(buf, mask, cx, cy, rx, ry, ramp, opt) {
    const rot = (opt && opt.rot) || 0;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const gl = (opt && opt.gloss) || 0;
    const x0 = Math.max(4, Math.floor(cx - Math.max(rx, ry) - 2));
    const x1 = Math.min(N - 5, Math.ceil(cx + Math.max(rx, ry) + 2));
    const y0 = Math.max(4, Math.floor(cy - Math.max(rx, ry) - 2));
    const y1 = Math.min(N - 5, Math.ceil(cy + Math.max(rx, ry) + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const z = Math.sqrt(1 - d);
        const nx = u * ca - v * sa;
        const ny = u * sa + v * ca;
        let l = 0.44 - 0.36 * nx - 0.44 * ny + 0.34 * z;
        // Soft cool bounce reflection from ceramic base underside
        if (ny > 0.55 && d > 0.58) l += 0.14;
        // Crisp porcelain specular reflection highlight
        if (gl) {
          const sp = -0.34 * nx - 0.46 * ny + 0.82 * z;
          if (sp > 0.91) l += (sp - 0.91) * 4.8 * gl;
        }
        if (opt && opt.extra) l = opt.extra(x, y, u, v, z, l);
        buf[y * N + x] = pick(ramp, clamp(l, 0.03, 0.99), x, y, 0.6);
        mask[y * N + x] = 1;
      }
    }
  }

  function shadeTriEar(buf, mask, bx, by, tx, ty, halfBase, isBack) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const x0 = Math.max(4, Math.floor(Math.min(bx, tx) - halfBase - 4));
    const x1 = Math.min(N - 5, Math.ceil(Math.max(bx, tx) + halfBase + 4));
    const y0 = Math.max(4, Math.floor(Math.min(by, ty) - halfBase - 4));
    const y1 = Math.min(N - 5, Math.ceil(Math.max(by, ty) + halfBase + 4));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x - bx, py = y - by;
        const s = (px * dx + py * dy) / (len * len); // 0 base -> 1 tip
        if (s < -0.05 || s > 1.02) continue;
        const wAt = halfBase * Math.pow(clamp(1 - s, 0, 1), 0.72) + (s > 0.82 ? 1.8 * Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.82) / 0.2, 2))) : 0);
        const w = (px * nx + py * ny) / Math.max(0.5, wAt);
        if (Math.abs(w) > 1) continue;
        const idx = y * N + x;
        // Inner blush pink glazed ear cavity
        if (s > 0.14 && s < 0.78 && Math.abs(w) < 0.56 - (s - 0.14) * 0.22) {
          const pv = 0.28 + 0.52 * (1 - s * 0.65) - Math.abs(w) * 0.42;
          buf[idx] = pick(pinkRamp, clamp(pv, 0.08, 0.96), x, y, 0.55);
        } else {
          const z = Math.sqrt(Math.max(0, 1 - w * w * 0.8));
          let l = (isBack ? 0.54 : 0.66) + 0.24 * z - 0.22 * w * (isBack ? -1 : 1) + s * 0.10;
          if (w < -0.68 && !isBack) l += 0.14;
          buf[idx] = pick(glazeRamp, clamp(l, 0.08, 0.99), x, y, 0.55);
        }
        mask[idx] = 1;
      }
    }
  }

  function shadeTail(buf, mask, breathe) {
    // Plump curved porcelain tail wrapping from back-right around the right side & front base
    const pts = [
      [114, 98, 12], [123, 106, 13], [125, 117, 13],
      [119, 127, 12.5], [106, 131, 11.5], [91, 131, 10.2], [77, 129, 8.8]
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      for (let s = 0; s <= 18; s++) {
        const t = s / 18;
        const cx = a[0] + (b[0] - a[0]) * t;
        const cy = a[1] + (b[1] - a[1]) * t + breathe * (i < 2 ? 0.4 : 0);
        const r = a[2] + (b[2] - a[2]) * t;
        const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
        const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const dx = (x - cx) / r, dy = (y - cy) / r;
            const d = dx * dx + dy * dy;
            if (d > 1) continue;
            const z = Math.sqrt(1 - d);
            let l = 0.46 - 0.30 * dx - 0.42 * dy + 0.34 * z;
            // Ceramic glaze band along upper tail curve
            if (dy < -0.25 && dy > -0.68 && z > 0.45) l += 0.14;
            if (dy > 0.52) l -= 0.12;
            buf[y * N + x] = pick(glazeRamp, clamp(l, 0.08, 0.99), x, y, 0.58);
            mask[y * N + x] = 1;
          }
        }
      }
    }
  }

  function drawLine(buf, mask, x0, y0, x1, y1, col, rad) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.4) {
            const px = cx + dx, py = cy + dy;
            if (px > 3 && py > 3 && px < N - 4 && py < N - 4) {
              buf[py * N + px] = col;
              mask[py * N + px] = 1;
            }
          }
        }
      }
    }
  }

  function drawCurve(buf, mask, pts, col, rad) {
    for (let i = 0; i < pts.length - 1; i++) {
      drawLine(buf, mask, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col, rad);
    }
  }

  function drawStar(x, y, r, outerCol) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? outerCol : whiteGlint;
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = c;
    }
    if (len >= 2) {
      out[(cy - 1) * N + cx - 1] = outerCol;
      out[(cy - 1) * N + cx + 1] = outerCol;
      out[(cy + 1) * N + cx - 1] = outerCol;
      out[(cy + 1) * N + cx + 1] = outerCol;
    }
  }

  function packLayer(drawFn, seamColor, castShadow, x0, y0, x1, y1) {
    const b = new Uint32Array(N * N);
    const m = new Uint8Array(N * N);
    drawFn(b, m);
    const idx = [], col = [], seam = [], sh = [];
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (m[i]) { idx.push(i); col.push(b[i]); }
        else if (seamColor && (m[i - 1] || m[i + 1] || m[i - N] || m[i + N])) seam.push(i);
        else if (castShadow && (m[i - N * 2 - 1] || m[i - N * 3] || m[i - N - 2])) sh.push(i);
      }
    }
    return {
      idx: Int32Array.from(idx),
      col: Uint32Array.from(col),
      seam: Int32Array.from(seam),
      sh: Int32Array.from(sh),
      seamColor
    };
  }

  function stampLayer(L, dyPx) {
    const off = dyPx * N;
    for (let k = 0; k < L.sh.length; k++) {
      const i = L.sh[k] + off;
      if (fb[i]) fb[i] = mix(fb[i], hex("#3d355b"), 0.28);
    }
    if (L.seamColor) {
      for (let k = 0; k < L.seam.length; k++) {
        const i = L.seam[k] + off;
        if (fb[i]) fb[i] = L.seamColor;
      }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k] + off;
      fb[i] = L.col[k];
      occ[i] = 1;
    }
  }

  // Pre-compile static porcelain figurine sub-layers once during init for ultra-fast <0.4ms frames!
  const bodyLayer = packLayer((b, m) => {
    shadeEll(b, m, 92, 99, 41, 31, glazeRamp, {
      rot: 0.14,
      gloss: 1.0,
      extra: (x, y, u, v, z, l) => (v > 0.68 ? l - (v - 0.68) * 0.45 : l)
    });
    shadeEll(b, m, 76, 98, 30, 27, glazeRamp, { gloss: 0.7 });
  }, null, false, 40, 62, 140, 138);

  const tailLayer = packLayer((b, m) => shadeTail(b, m, 0), outMid, true, 64, 80, 144, 146);

  const pawsLayer = packLayer((b, m) => {
    shadeEll(b, m, 52, 126, 15, 9.5, glazeRamp, { rot: -0.06, gloss: 0.55 });
    shadeEll(b, m, 72, 128, 15, 9.5, glazeRamp, { rot: 0.06, gloss: 0.55 });
    drawLine(b, m, 46, 127, 46, 132, hex("#8d92b5"), 0.8);
    drawLine(b, m, 53, 128, 53, 133, hex("#8d92b5"), 0.8);
    drawLine(b, m, 68, 129, 68, 134, hex("#8d92b5"), 0.8);
    drawLine(b, m, 75, 129, 75, 134, hex("#8d92b5"), 0.8);
  }, outMid, true, 32, 112, 92, 144);

  const collarLayer = packLayer((b, m) => {
    shadeEll(b, m, 64, 102, 29, 13.5, redRamp, {
      rot: -0.05,
      gloss: 0.9,
      extra: (x, y, u, v, z, l) => (Math.abs(v - 0.1) < 0.18 ? l + 0.16 : l)
    });
  }, outRed, true, 30, 84, 98, 120);

  const earsLayer = packLayer((b, m) => {
    shadeTriEar(b, m, 49, 55, 37, 26, 14.5, false);
    shadeTriEar(b, m, 88, 56, 102, 27, 14.5, true);
  }, outMid, false, 20, 18, 120, 74);

  const headLayer = packLayer((b, m) => {
    const hx = 68, hy = 72;
    shadeEll(b, m, hx, hy, 36, 30, glazeRamp, {
      rot: -0.03,
      gloss: 1.0,
      extra: (x, y, u, v, z, l) => {
        const w1 = Math.hypot((x - (hx - 14)) / 9, (y - (hy - 13)) / 5);
        if (w1 < 1) l += (1 - w1) * 0.28;
        const w2 = Math.hypot((x - (hx + 10)) / 5, (y - (hy - 18)) / 3);
        if (w2 < 1) l += (1 - w2) * 0.2;
        if (v > 0.65) l -= (v - 0.65) * 0.4;
        return l;
      }
    });
    for (const [bx, by] of [[hx - 20, hy + 8], [hx + 16, hy + 9]]) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const q = Math.hypot(dx / 9, dy / 6);
          if (q > 1) continue;
          const px = Math.round(bx + dx), py = Math.round(by + dy);
          const idx = py * N + px;
          if (m[idx] && B4[(py & 3) * 4 + (px & 3)] / 16 < (1 - q) * 0.75) {
            b[idx] = mix(b[idx], hex("#f08da8"), 0.58);
          }
        }
      }
    }
    drawCurve(b, m, [[hx - 21, hy + 2], [hx - 14.5, hy + 6], [hx - 8, hy + 2.5]], eyeCol, 1.5);
    drawLine(b, m, hx - 21.5, hy + 1, hx - 24.5, hy - 1, eyeCol, 1.0);
    drawCurve(b, m, [[hx + 5, hy + 2.5], [hx + 11.5, hy + 6], [hx + 18, hy + 2]], eyeCol, 1.5);
    drawLine(b, m, hx + 18.5, hy + 1, hx + 21.5, hy - 1, eyeCol, 1.0);
    drawLine(b, m, hx - 16, hy - 6, hx - 12, hy - 7, hex("#aeb3cf"), 0.7);
    drawLine(b, m, hx + 9, hy - 7, hx + 13, hy - 6, hex("#aeb3cf"), 0.7);
    shadeEll(b, m, hx - 1.5, hy + 8.5, 4.0, 2.8, pinkRamp, { gloss: 0.6 });
    b[Math.round(hy + 7.5) * N + Math.round(hx - 2.5)] = noseHi;
    b[Math.round(hy + 9.5) * N + Math.round(hx - 1.5)] = noseCol;
    drawCurve(b, m, [[hx - 7.5, hy + 12.5], [hx - 4, hy + 15], [hx - 1.5, hy + 11.5]], eyeCol, 1.05);
    drawCurve(b, m, [[hx - 1.5, hy + 11.5], [hx + 1.5, hy + 15], [hx + 5, hy + 12.5]], eyeCol, 1.05);
    drawLine(b, m, hx - 28, hy + 7, hx - 35, hy + 6, hex("#8f95b8"), 0.7);
    drawLine(b, m, hx - 27, hy + 11, hx - 34, hy + 12, hex("#8f95b8"), 0.7);
    drawLine(b, m, hx + 24, hy + 8, hx + 31, hy + 7, hex("#8f95b8"), 0.7);
    drawLine(b, m, hx + 23, hy + 12, hx + 30, hy + 13, hex("#8f95b8"), 0.7);
  }, outMid, true, 26, 36, 110, 108);

  const bellLayer = packLayer((b, m) => {
    const bellX = 63, bellY = 111;
    shadeEll(b, m, bellX, bellY - 8.5, 3.6, 2.8, goldRamp, { gloss: 1.0 });
    shadeEll(b, m, bellX, bellY, 9.5, 9.2, redRamp, {
      gloss: 1.2,
      extra: (x, y, u, v, z, l) => (Math.abs(v - 0.08) < 0.09 ? l + 0.20 : l)
    });
    drawLine(b, m, bellX - 4.5, bellY + 4, bellX + 4.5, bellY + 4, hex("#2b0711"), 1.0);
    drawLine(b, m, bellX, bellY + 4, bellX, bellY + 1, hex("#2b0711"), 1.2);
    b[Math.round(bellY - 8.5) * N + Math.round(bellX - 1)] = goldGlint;
  }, outRed, true, 48, 96, 80, 128);

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const breathDy = Math.round(Math.sin(ph) * 2.0);
    const headDy = Math.round(Math.sin(ph - 0.35) * 1.1);
    const sheenX = 64 + (f / 48) * 66;

    fb.fill(0);
    occ.fill(0);

    // 1. Gently breathing curled back body + glossy gliding glaze sheen
    stampLayer(bodyLayer, breathDy);
    for (let y = 70 + breathDy; y < 104 + breathDy; y++) {
      const row = y * N;
      for (let x = Math.max(54, Math.floor(sheenX - 18)); x <= Math.min(130, Math.ceil(sheenX + 18)); x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const d = Math.abs((x - sheenX) + (y - 84) * 0.75);
        if (d < 9) fb[i] = mix(fb[i], hex("#ffffff"), (1 - d / 9) * 0.30);
      }
    }
    // 2. Static resting tail & paws
    stampLayer(tailLayer, 0);
    stampLayer(pawsLayer, 0);
    // 3. Head, ears, crimson collar & gleaming bell breathing calmly in harmony!
    stampLayer(collarLayer, Math.round(headDy * 0.5));
    stampLayer(earsLayer, headDy);
    stampLayer(headLayer, headDy);
    stampLayer(bellLayer, headDy);

    // Final crisp selective outline (tight bounding box around cat figurine)
    out.fill(0);
    for (let y = 18; y < 146; y++) {
      const row = y * N;
      for (let x = 22; x < 142; x++) {
        const i = row + x;
        if (occ[i]) {
          out[i] = fb[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 118 ? outDark : y < 52 ? outLit : outMid;
        }
      }
    }
    for (let y = 120; y < 148; y++) {
      const row = y * N;
      for (let x = 22; x < 142; x++) {
        const i = row + x;
        if (!out[i] && occ[i - N] && !occ[i + N]) {
          out[i] = outDark;
        }
      }
    }

    // Sparkle glints on the red bell & glossy white porcelain crown
    const bPulse = Math.max(0, Math.sin(ph * 2 - 0.6));
    if (bPulse > 0.35) {
      drawStar(59, 107 + headDy, Math.round(bPulse * 5.2), goldGlint);
    }
    const cPulse = Math.max(0, Math.sin(ph - 1.5));
    if (cPulse > 0.45) {
      drawStar(105, 80 + breathDy, Math.round(cPulse * 4), hex("#d6e4ff"));
    }
  }

  return function(frame = 0) {
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_ceramic_cat_hi;
},
function(){
const deco_framed_art_hi = (() => {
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
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const goldRamp = buildRamp([
    "#3a1e0a", "#663412", "#965418", "#c47d21",
    "#e5a934", "#f8cf5c", "#ffea94", "#fff9d4"
  ], 18);
  const skyRamp = buildRamp([
    "#191136", "#29184a", "#45215c", "#6c2c66",
    "#9c3f64", "#cc5d59", "#eb8952", "#f9bd6a"
  ], 24);
  const wireRamp = buildRamp(["#4f2810", "#8e511c", "#cf8e2d", "#ffdb78"], 8);

  const outDark = hex("#2c1507");
  const outMid = hex("#572c0e");
  const outLit = hex("#8a4c19");
  const moonCore = hex("#fff9d6");
  const moonMid = hex("#ffe482");
  const moonEdge = hex("#f7bf4f");
  const mtnFar = hex("#453263");
  const mtnFarRim = hex("#85527c");
  const mtnMid = hex("#2d224f");
  const mtnMidRim = hex("#5c3d72");
  const mtnNear = hex("#1b1636");
  const mtnNearRim = hex("#3b2c5c");
  const sparkleW = hex("#fffdf0");
  const sparkleG = hex("#ffd86b");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.7);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Frame bounding geometry (ornate square antique painting hanging on a top brass wire)
  const fx0 = 24, fx1 = 140, fy0 = 36, fy1 = 144;
  const cx0 = 42, cx1 = 122, cy0 = 54, cy1 = 126; // Inner painted canvas
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const isFrameMask = new Uint8Array(N * N);

  function addWireSeg(x0, y0, x1, y1, rad) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const x = Math.round(px + dx), y = Math.round(py + dy);
          if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
          const l = 0.65 - (dy / rad) * 0.35 - (dx / rad) * 0.25;
          base[y * N + x] = pick(wireRamp, clamp(l, 0.1, 0.98), x, y, 0.4);
          occ[y * N + x] = 1;
        }
      }
    }
  }

  // 1. Hanging gold cord triangle & sculpted top mount nail ring
  addWireSeg(46, fy0, 82, 16, 2.2);
  addWireSeg(118, fy0, 82, 16, 2.2);
  // Top hanging brass rosette nail knob
  for (let y = 10; y <= 22; y++) {
    for (let x = 76; x <= 88; x++) {
      const u = (x - 82) / 5.5, v = (y - 16) / 5.5;
      const d = u * u + v * v;
      if (d > 1) continue;
      if (d < 0.22) continue; // small eyelet hole
      const z = Math.sqrt(1 - d);
      base[y * N + x] = pick(goldRamp, clamp(0.45 - 0.3 * u - 0.38 * v + 0.35 * z, 0.1, 0.99), x, y, 0.5);
      occ[y * N + x] = 1;
    }
  }

  // 2. Stepped antique baroque gold frame with beaded inner molding & outer scroll flutes
  for (let y = fy0; y <= fy1; y++) {
    for (let x = fx0; x <= fx1; x++) {
      if (x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1) continue;
      const dLeft = x - fx0, dRight = fx1 - x, dTop = y - fy0, dBot = fy1 - y;
      const distOut = Math.min(dLeft, dRight, dTop, dBot);
      const distIn = Math.min(Math.abs(x - cx0), Math.abs(x - cx1), Math.abs(y - cy0), Math.abs(y - cy1));
      const idx = y * N + x;

      // Subtle classic beveled corner notch softening
      if ((dLeft + dTop < 3) || (dRight + dTop < 3) || (dLeft + dBot < 3) || (dRight + dBot < 3)) continue;

      // Determine mitered side (top, bottom, left, right) for directional gold bevel lighting
      const diagUL = (x - fx0) - (y - fy0);
      const diagUR = (fx1 - x) - (y - fy0);
      const isTop = y < cy0 && diagUL >= 0 && diagUR >= 0;
      const isBot = y > cy1 && (x - fx0) >= (fy1 - y) && (fx1 - x) >= (fy1 - y);
      const isLeft = x < cx0 && !isTop && !isBot;
      const sideBias = isTop ? 0.20 : isLeft ? 0.10 : isBot ? -0.22 : -0.10;

      // Multi-tiered molding profile across width (0 outer edge -> 18 inner rabbet)
      const u = clamp(distOut / 18, 0, 1);
      let prof = 0;
      if (u < 0.20) prof = 0.22 + (u / 0.20) * 0.62; // outer chamfer
      else if (u < 0.34) prof = 0.84 - ((u - 0.20) / 0.14) * 0.42; // recessed cove groove
      else if (u < 0.72) prof = 0.42 + Math.sin(((u - 0.34) / 0.38) * Math.PI) * 0.56; // plump central torus arch
      else if (u < 0.86) prof = 0.42 + 0.14 * Math.sin(((u - 0.72) / 0.14) * Math.PI); // beaded fillet
      else prof = 0.26 - ((u - 0.86) / 0.14) * 0.18; // deep inner shadow rabbet

      // Carved acanthus/ribbed relief notches along central molding
      const along = (isTop || isBot) ? x : y;
      if (u >= 0.36 && u <= 0.70) {
        const carve = Math.sin(along * 0.78) * 0.10;
        prof += carve;
      }
      // Fine spherical pearl beading along inner gold fillet
      if (u >= 0.73 && u <= 0.85) {
        const beadPhase = ((along % 5) + 5) % 5 - 2;
        prof += (1 - Math.abs(beadPhase) * 0.45) * 0.16;
      }
      // Crisp dark miter seam lines at diagonals
      const nearMiter = (Math.abs((x - fx0) - (y - fy0)) < 1.2 && x < cx0 + 1 && y < cy0 + 1) ||
                        (Math.abs((fx1 - x) - (y - fy0)) < 1.2 && x > cx1 - 1 && y < cy0 + 1) ||
                        (Math.abs((x - fx0) - (fy1 - y)) < 1.2 && x < cx0 + 1 && y > cy1 - 1) ||
                        (Math.abs((fx1 - x) - (fy1 - y)) < 1.2 && x > cx1 - 1 && y > cy1 - 1);
      if (nearMiter) prof -= 0.26;

      // Subtle tarnished patina noise
      prof += (noise(x * 0.35, y * 0.35) - 0.5) * 0.08;
      base[idx] = pick(goldRamp, clamp(prof + sideBias, 0.05, 0.99), x, y, 0.65);
      occ[idx] = 1;
      isFrameMask[idx] = 1;
    }
  }

  // Ornate baroque corner rosette medallions protruding slightly off all 4 corners!
  const corners = [[fx0 + 4, fy0 + 4], [fx1 - 4, fy0 + 4], [fx0 + 4, fy1 - 4], [fx1 - 4, fy1 - 4]];
  for (const [rx, ry] of corners) {
    for (let y = ry - 11; y <= ry + 11; y++) {
      for (let x = rx - 11; x <= rx + 11; x++) {
        const dx = x - rx, dy = y - ry;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const petal = 8.4 + Math.cos(ang * 4) * 1.9 + Math.cos(ang * 8) * 0.6;
        if (r > petal) continue;
        const z = Math.sqrt(Math.max(0, 1 - Math.pow(r / petal, 2)));
        let l = 0.42 + 0.42 * z - 0.22 * (dx / 10) - 0.26 * (dy / 10);
        if (r < 3.6) l += 0.16; // center jewel boss
        else if (r < 4.8) l -= 0.25; // recessed ring
        if (x > 2 && y > 2 && x < N - 3 && y < N - 3) {
          base[y * N + x] = pick(goldRamp, clamp(l, 0.08, 0.99), x, y, 0.55);
          occ[y * N + x] = 1;
          isFrameMask[y * N + x] = 1;
        }
      }
    }
  }
  // Ornate top center & bottom center scroll crests
  for (const [cx, cy, sgn] of [[82, fy0 - 1, -1], [82, fy1 + 1, 1]]) {
    for (let y = cy - 6; y <= cy + 6; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) {
        const u = (x - cx) / 15, v = (y - cy) / 5.5;
        const crest = Math.hypot(u, v * (1 + 0.35 * Math.cos(u * Math.PI * 2)));
        if (crest > 1) continue;
        let l = 0.52 + (1 - crest) * 0.36 - 0.24 * v * (sgn < 0 ? 1 : -0.7);
        base[y * N + x] = pick(goldRamp, clamp(l, 0.12, 0.99), x, y, 0.5);
        occ[y * N + x] = 1;
        isFrameMask[y * N + x] = 1;
      }
    }
  }

  // 3. Miniature oil-painted dusk mountain & crescent moon landscape inside canvas
  const skyBuf = new Uint32Array(N * N);
  const stars = [
    [52, 62, 0], [64, 60, 12], [75, 67, 25], [88, 60, 8], [111, 61, 33],
    [57, 74, 19], [70, 79, 41], [96, 80, 15], [114, 78, 29], [48, 82, 4]
  ];
  const moonX = 102, moonY = 72;

  for (let y = cy0; y <= cy1; y++) {
    for (let x = cx0; x <= cx1; x++) {
      const idx = y * N + x;
      const u = (x - cx0) / (cx1 - cx0);
      const v = (y - cy0) / (cy1 - cy0);

      // Subtle painted linen canvas weave texture
      const weave = (((x & 1) === (y & 1)) ? 0.015 : -0.015);
      // Warm dusk sky gradient with slight soft painterly horizon cloud bands
      const cloud = Math.max(0, noise(x * 0.09, y * 0.22) - 0.56) * Math.max(0, v - 0.18) * 1.1;
      let skyV = clamp(v * 1.05 + cloud * 0.32 + weave, 0, 1);
      // Gentle sunset glow aura around central ridge valley
      const glowD = Math.hypot((u - 0.48) * 1.2, v - 0.68);
      if (glowD < 0.42) skyV += (1 - glowD / 0.42) * 0.16;
      // Inner rabbet drop shadow cast by gold frame onto canvas border
      const sh = (x - cx0 < 3 || y - cy0 < 3) ? -0.18 : (cx1 - x < 2 || cy1 - y < 2) ? -0.10 : 0;

      // Mountain silhouettes (3 atmospheric layers!)
      const hFar = 95 - 11 * Math.exp(-Math.pow((x - 73) / 17, 2)) - 15 * Math.exp(-Math.pow((x - 109) / 22, 2)) + noise(x * 0.18, 1.3) * 4;
      const hMid = 104 - 16 * Math.exp(-Math.pow((x - 56) / 18, 2)) - 12 * Math.exp(-Math.pow((x - 95) / 17, 2)) + noise(x * 0.25, 5.2) * 3.5;
      const hNear = 113 - 12 * Math.exp(-Math.pow((x - 84) / 26, 2)) - 15 * Math.exp(-Math.pow((x - 45) / 16, 2)) - 10 * Math.exp(-Math.pow((x - 121) / 14, 2)) + noise(x * 0.34, 9.7) * 2.5;

      let col;
      if (y >= hNear) {
        const rim = y - hNear < 1.8;
        const slopeTex = noise(x * 0.2, y * 0.22) * 0.2;
        col = rim ? mtnNearRim : mix(mtnNear, hex("#2b214f"), clamp(slopeTex, 0, 1));
      } else if (y >= hMid) {
        const rim = y - hMid < 1.9 && x < 105;
        const haze = clamp((y - hMid) / 22, 0, 1);
        col = rim ? mtnMidRim : mix(hex("#422d63"), mtnMid, haze * 0.75);
      } else if (y >= hFar) {
        const rim = y - hFar < 2.1;
        col = rim ? mtnFarRim : mix(hex("#5f3a70"), mtnFar, clamp((y - hFar) / 18, 0, 1));
      } else {
        col = pick(skyRamp, clamp(skyV, 0, 0.99), x, y, 0.85);
      }

      if (sh < 0) col = mix(col, hex("#12091c"), -sh * 1.9);
      skyBuf[idx] = col;
      base[idx] = col;
      occ[idx] = 1;
    }
  }

  function drawStar(x, y, r, hiCol) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.55 ? hiCol : sparkleW;
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = c;
    }
    if (len >= 3) {
      out[(cy - 1) * N + cx - 1] = hiCol;
      out[(cy - 1) * N + cx + 1] = hiCol;
      out[(cy + 1) * N + cx - 1] = hiCol;
      out[(cy + 1) * N + cx + 1] = hiCol;
    }
  }

  // Build crisp silhouette outline once
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    const row = y * N;
    for (let x = 1; x < N - 1; x++) {
      const i = row + x;
      if (occ[i]) {
        outlined[i] = base[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outlined[i] = y > 130 ? outDark : y < 38 ? outLit : outMid;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    const row = y * N;
    for (let x = 2; x < N - 2; x++) {
      const i = row + x;
      if (!outlined[i] && y > 128 && occ[i - N] && !occ[i + N]) outlined[i] = outDark;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.set(outlined);

    // 1. Diagonal gilded sheen gliding smoothly across the antique gold frame
    const sheenPos = 22 + (f / 48) * 195;
    for (let y = fy0; y <= fy1; y++) {
      for (let x = fx0; x <= fx1; x++) {
        const i = y * N + x;
        if (!isFrameMask[i]) continue;
        const d = Math.abs((x + y * 0.85) - sheenPos);
        if (d < 9) {
          out[i] = mix(out[i], hex("#fffce0"), (1 - d / 9) * 0.45);
        }
      }
    }

    // 2. Soft crescent moon glow halo & crisp painted crescent
    const glowPulse = 0.5 + 0.5 * Math.sin(ph);
    for (let y = moonY - 12; y <= moonY + 12; y++) {
      for (let x = moonX - 12; x <= moonX + 12; x++) {
        if (x <= cx0 || x >= cx1 || y <= cy0 || y >= cy1) continue;
        const dOuter = Math.hypot(x - moonX, y - moonY);
        const dCut = Math.hypot(x - (moonX - 3.6), y - (moonY - 1.8));
        const idx = y * N + x;
        if (dOuter <= 8.2 && dCut >= 6.8) {
          out[idx] = dOuter < 6.4 ? moonCore : dOuter < 7.6 ? moonMid : moonEdge;
        } else if (dOuter < 11.5) {
          const gStr = (1 - dOuter / 11.5) * (0.28 + 0.25 * glowPulse);
          if (B4[(y & 3) * 4 + (x & 3)] / 16 < gStr * 1.4) {
            out[idx] = mix(skyBuf[idx], moonMid, 0.35);
          }
        }
      }
    }

    // 3. Twinkling painted night stars
    for (const [sx, sy, off] of stars) {
      const tw = Math.sin(((f + off) / 48) * Math.PI * 2);
      if (tw > 0.25) {
        out[sy * N + sx] = sparkleW;
        if (tw > 0.72) {
          out[(sy - 1) * N + sx] = mix(skyBuf[(sy - 1) * N + sx], moonCore, 0.65);
          out[(sy + 1) * N + sx] = mix(skyBuf[(sy + 1) * N + sx], moonCore, 0.65);
          out[sy * N + sx - 1] = mix(skyBuf[sy * N + sx - 1], moonCore, 0.65);
          out[sy * N + sx + 1] = mix(skyBuf[sy * N + sx + 1], moonCore, 0.65);
        }
      } else {
        out[sy * N + sx] = mix(skyBuf[sy * N + sx], moonMid, 0.45);
      }
    }

    // 4. Crisp gold sparkle stars twinkling on the frame corners and moon tip
    const p1 = Math.max(0, Math.sin(ph - 0.3));
    if (p1 > 0.35) drawStar(fx0 + 4, fy0 + 4, Math.round(p1 * 6), sparkleG);
    const p2 = Math.max(0, Math.sin(ph - 2.4));
    if (p2 > 0.35) drawStar(fx1 - 4, fy1 - 4, Math.round(p2 * 6), sparkleG);
    const p3 = Math.max(0, Math.sin(ph * 2 - 1.1));
    if (p3 > 0.45) drawStar(moonX + 5, moonY - 5, Math.round(p3 * 4), sparkleG);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_framed_art_hi;
},
function(){
const deco_potpourri_bowl_hi = (() => {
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
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const glassRamp = buildRamp([
    "#3a4263", "#58668a", "#7f92b8", "#aabdd9",
    "#cfdcec", "#e6eef8", "#f6f9fd", "#ffffff"
  ], 18);
  const roseRamp = buildRamp([
    "#571632", "#8e254c", "#c4416d", "#e86e96", "#faa0bc", "#ffd2e1"
  ], 12);
  const lilacRamp = buildRamp([
    "#3d2057", "#663785", "#9357b3", "#bc82d9", "#ddb5f0", "#f3e1fc"
  ], 12);
  const blushRamp = buildRamp([
    "#73283d", "#ab4461", "#d96c89", "#f49db4", "#ffd4de"
  ], 10);
  const berryRamp = buildRamp([
    "#3a0a1a", "#6f132a", "#ad1f3a", "#dc3c52", "#ff7a82", "#ffd6d8"
  ], 12);
  const leafRamp = buildRamp([
    "#1c382e", "#2d5c44", "#47855b", "#6cad74", "#9ed19c"
  ], 10);
  const goldSeedRamp = buildRamp(["#6e4314", "#b07428", "#e6ad47", "#ffdf8c"], 8);

  const outDark = hex("#262942");
  const outMid = hex("#45486b");
  const outLit = hex("#6c628a");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.65);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const tmp = new Uint32Array(N * N);
  const tmask = new Uint8Array(N * N);

  function commit(seamCol, shadowDrop) {
    if (shadowDrop) {
      for (let y = 2; y < N - 2; y++) {
        const row = y * N;
        for (let x = 2; x < N - 2; x++) {
          const i = row + x;
          if (!tmask[i] && fb[i] && (tmask[i - N * 2] || tmask[i - N - 1] || tmask[i - N * 2 - 1])) {
            fb[i] = mix(fb[i], hex("#2e1836"), 0.34);
          }
        }
      }
    }
    if (seamCol) {
      for (let y = 1; y < N - 1; y++) {
        const row = y * N;
        for (let x = 1; x < N - 1; x++) {
          const i = row + x;
          if (!tmask[i] && fb[i] && (tmask[i - 1] || tmask[i + 1] || tmask[i - N] || tmask[i + N])) {
            fb[i] = seamCol;
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmask[i]) { fb[i] = tmp[i]; occ[i] = 1; }
    }
    tmp.fill(0); tmask.fill(0);
  }

  function drawPetal(cx, cy, rx, ry, ang, ramp, curl) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        // Heart-like / scalloped dried rose petal silhouette
        const notch = Math.exp(-u * u * 7) * (v < 0 ? 0.22 : 0);
        const w = u * u + Math.pow(v + 0.08 * u * u, 2) + notch;
        if (w > 1) continue;
        // Delicate curved petal vein ridges
        const vein = Math.sin(Math.atan2(v - 0.65, u) * 9) * 0.06;
        const cup = (1 - w) * 0.35 + (v < 0 ? curl * (-v) : -0.1 * v);
        let l = 0.38 + cup - 0.22 * u - 0.20 * v + vein;
        // Thin brighter papery rim curl
        if (w > 0.72 && v < 0.25) l += 0.16;
        tmp[y * N + x] = pick(ramp, clamp(l, 0.06, 0.98), x, y, 0.6);
        tmask[y * N + x] = 1;
      }
    }
  }

  function drawLeaf(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (Math.abs(u) > 1) continue;
        const h = (1 - u * u * 0.96);
        if (Math.abs(v) > h) continue;
        let l = 0.44 - 0.26 * v + (1 - Math.abs(u)) * 0.18;
        if (Math.abs(v) < 0.12) l += 0.14; // midrib vein
        tmp[y * N + x] = pick(leafRamp, clamp(l, 0.08, 0.95), x, y, 0.55);
        tmask[y * N + x] = 1;
      }
    }
  }

  function drawBerry(cx, cy, r, ramp) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d = u * u + v * v;
        if (d > 1) continue;
        const z = Math.sqrt(1 - d);
        let l = 0.36 - 0.35 * u - 0.42 * v + 0.36 * z;
        const sp = -0.35 * u - 0.48 * v + 0.8 * z;
        if (sp > 0.92) l += (sp - 0.92) * 5.2;
        tmp[y * N + x] = pick(ramp, clamp(l, 0.05, 0.99), x, y, 0.5);
        tmask[y * N + x] = 1;
      }
    }
    // Tiny dried berry crown dot
    const px = Math.round(cx + 1.5), py = Math.round(cy + 1);
    tmp[py * N + px] = hex("#260812");
  }

  // 1. Back rim of shallow scalloped glass bowl
  const cx = 82, rimY = 82, rimRx = 58, rimRy = 17;
  for (let y = rimY - rimRy - 2; y <= rimY + 6; y++) {
    for (let x = cx - rimRx - 2; x <= cx + rimRx + 2; x++) {
      const u = (x - cx) / rimRx, v = (y - rimY) / rimRy;
      const d = u * u + v * v;
      if (d > 1 || d < 0.72) continue;
      let l = 0.68 - u * 0.16 - v * 0.25;
      tmp[y * N + x] = pick(glassRamp, clamp(l, 0.25, 0.98), x, y, 0.5);
      tmask[y * N + x] = 1;
    }
  }
  commit(null, false);

  // Dark inner glass bowl floor shadow beneath potpourri mound
  for (let y = rimY - rimRy + 4; y <= rimY + rimRy - 2; y++) {
    for (let x = cx - rimRx + 4; x <= cx + rimRx - 4; x++) {
      const u = (x - cx) / (rimRx - 5), v = (y - rimY) / (rimRy - 3);
      if (u * u + v * v > 1) continue;
      tmp[y * N + x] = hex("#45213e");
      tmask[y * N + x] = 1;
    }
  }
  commit(null, false);

  // 2. Dried botanical leaves sticking gently out behind rim
  drawLeaf(36, 74, 15, 7, -0.55);
  drawLeaf(128, 72, 16, 7.5, 0.52);
  drawLeaf(52, 62, 11, 6, -0.95);
  drawLeaf(112, 61, 11, 6, 0.88);
  drawLeaf(82, 57, 10, 5.5, -1.4);
  commit(hex("#1c382e"), false);

  // 3. Rich overflowing layered mound of dried flower petals (back -> middle -> front)
  const petalLayers = [
    // Back crest
    [54, 67, 15, 11, -0.35, lilacRamp, 0.25],
    [76, 62, 17, 12, 0.12, roseRamp, 0.28],
    [101, 65, 16, 11.5, 0.42, lilacRamp, 0.25],
    [118, 74, 14, 10, 0.65, blushRamp, 0.22],
    [43, 76, 14, 10, -0.55, roseRamp, 0.22],
    // Mid mound
    [61, 74, 16, 11, -0.18, blushRamp, 0.30],
    [88, 71, 17, 11.5, 0.08, roseRamp, 0.32],
    [109, 76, 15, 10.5, 0.28, roseRamp, 0.24],
    [72, 79, 15, 10, -0.45, lilacRamp, 0.22],
    [96, 80, 15, 9.5, 0.52, blushRamp, 0.20],
    // Front lush spill over rim edge
    [49, 82, 14, 9.5, -0.25, lilacRamp, 0.25],
    [67, 83, 14, 9, 0.22, roseRamp, 0.26],
    [83, 84, 15, 9.5, -0.05, blushRamp, 0.28],
    [102, 84, 14, 9, 0.18, lilacRamp, 0.24],
    [117, 82, 12, 8, 0.4, roseRamp, 0.20]
  ];
  for (let i = 0; i < petalLayers.length; i++) {
    const p = petalLayers[i];
    drawPetal(p[0], p[1], p[2], p[3], p[4], p[5], p[6]);
    if (i % 3 === 2 || i === petalLayers.length - 1) {
      commit(hex("#4d1733"), true);
    }
  }

  // Tiny botanical rosehip berries & golden dried buds perched on top of petals
  drawBerry(61, 70, 5.2, berryRamp);
  drawBerry(85, 67, 5.8, berryRamp);
  drawBerry(105, 73, 5.0, berryRamp);
  drawBerry(74, 80, 4.8, berryRamp);
  drawBerry(94, 79, 4.6, lilacRamp);
  drawBerry(53, 81, 4.0, berryRamp);
  // Dried golden stamens / tiny spice buds
  for (const [bx, by] of [[70, 68], [97, 68], [79, 75], [113, 79], [46, 77]]) {
    drawBerry(bx, by, 2.8, goldSeedRamp);
  }
  commit(hex("#3a0b22"), true);

  // 4. Sculpted white opalescent glass pedestal bowl front body & fluted ribs
  const botY = 128;
  for (let y = rimY - 2; y <= botY + 14; y++) {
    for (let x = cx - rimRx - 2; x <= cx + rimRx + 2; x++) {
      // Flared shallow bowl belly curve
      if (y <= botY - 4) {
        const t = (y - rimY) / (botY - 4 - rimY); // 0 rim -> 1 belly bottom
        if (t < 0) continue;
        // Visible front rim curve scoop
        const uRim = (x - cx) / rimRx;
        const rimFrontY = rimY + Math.sqrt(Math.max(0, 1 - uRim * uRim)) * (rimRy * 0.68);
        if (y < rimFrontY) continue;

        const wRatio = Math.sqrt(Math.max(0.08, 1 - Math.pow(t, 1.82) * 0.78));
        const halfW = rimRx * wRatio;
        const u = (x - cx) / halfW;
        if (Math.abs(u) > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - u * u));

        // Vertical fluted glass ribs!
        const rib = Math.cos(u * Math.PI * 6.5) * 0.085 * (1 - Math.abs(u) * 0.25);
        // Base porcelain/milk-glass lighting
        let l = 0.42 + 0.34 * z - 0.26 * u - 0.28 * t + rib;
        // Translucent warm pink/violet glow bouncing through upper lip from petals
        let col = pick(glassRamp, clamp(l, 0.08, 0.99), x, y, 0.62);
        if (y - rimFrontY < 9) {
          const bounce = (1 - (y - rimFrontY) / 9) * 0.26;
          col = mix(col, hex("#f0b8d4"), bounce);
        }
        // Thick rolled glossy front lip rim highlight
        if (y - rimFrontY < 4) {
          col = mix(col, hex("#ffffff"), (1 - (y - rimFrontY) / 4) * 0.68);
        }
        // Broad glossy left curved reflection on milk glass
        if (u > -0.66 && u < -0.34 && t > 0.14 && t < 0.78) {
          const gl = 1 - Math.abs(u + 0.50) / 0.16;
          col = mix(col, hex("#ffffff"), gl * 0.58 * Math.sin((t - 0.14) / 0.64 * Math.PI));
        }
        // Subtle blue-lavender ambient bounce on bottom belly right
        if (t > 0.78 && u > 0.1) col = mix(col, hex("#7d8eb8"), 0.22);
        tmp[y * N + x] = col;
        tmask[y * N + x] = 1;
      } else {
        // Neat circular glass pedestal foot
        const ft = (y - (botY - 4)) / 18;
        const fHalfW = 24 + Math.pow(ft, 0.85) * 14;
        const u = (x - cx) / fHalfW;
        if (Math.abs(u) > 1) continue;
        // Curved bottom ellipse lip of foot
        const footMaxY = botY + 10 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.5;
        if (y > footMaxY) continue;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let l = 0.34 + 0.34 * z - 0.26 * u - ft * 0.14;
        if (ft < 0.22) l -= 0.24; // recessed shadow neck under bowl belly
        if (y > footMaxY - 3) l += 0.16;
        tmp[y * N + x] = pick(glassRamp, clamp(l, 0.08, 0.96), x, y, 0.55);
        tmask[y * N + x] = 1;
      }
    }
  }
  commit(hex("#454e73"), false);

  // Build crisp outlined base sprite once
  const baseOutlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    const row = y * N;
    for (let x = 1; x < N - 1; x++) {
      const i = row + x;
      if (occ[i]) {
        baseOutlined[i] = fb[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseOutlined[i] = y > 122 ? outDark : y < 68 ? outLit : outMid;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    const row = y * N;
    for (let x = 2; x < N - 2; x++) {
      const i = row + x;
      if (!baseOutlined[i] && y > 118 && occ[i - N] && !occ[i + N]) baseOutlined[i] = outDark;
    }
  }

  // Scent light motes drifting softly upward from the dried flowers!
  const motes = [
    { x: 56, y0: 66, h: 42, off: 0, col: hex("#ffd6e8"), core: hex("#ffffff"), big: 1 },
    { x: 74, y0: 60, h: 40, off: 12, col: hex("#e4c2ff"), core: hex("#fff7ff"), big: 1 },
    { x: 93, y0: 62, h: 43, off: 24, col: hex("#ffdfee"), core: hex("#ffffff"), big: 0 },
    { x: 109, y0: 66, h: 38, off: 36, col: hex("#d9b8ff"), core: hex("#ffffff"), big: 1 },
    { x: 64, y0: 64, h: 34, off: 20, col: hex("#fff0d4"), core: hex("#ffffff"), big: 0 },
    { x: 86, y0: 59, h: 36, off: 40, col: hex("#ffc9e0"), core: hex("#fff9fc"), big: 0 },
    { x: 46, y0: 71, h: 32, off: 8, col: hex("#e8c8ff"), core: hex("#ffffff"), big: 0 },
    { x: 118, y0: 70, h: 30, off: 30, col: hex("#ffd6e8"), core: hex("#ffffff"), big: 0 }
  ];

  function drawMote(x, y, sz, col, core) {
    const px = Math.round(x), py = Math.round(y);
    if (px < 5 || py < 5 || px > N - 6 || py > N - 6) return;
    if (sz === 1) {
      out[py * N + px] = col;
    } else if (sz === 2) {
      out[py * N + px] = core;
      out[(py - 1) * N + px] = col;
      out[(py + 1) * N + px] = col;
      out[py * N + px - 1] = col;
      out[py * N + px + 1] = col;
    } else {
      for (let k = -3; k <= 3; k++) {
        out[py * N + px + k] = Math.abs(k) > 1 ? col : core;
        out[(py + k) * N + px] = Math.abs(k) > 1 ? col : core;
      }
      out[(py - 1) * N + px - 1] = col;
      out[(py - 1) * N + px + 1] = col;
      out[(py + 1) * N + px - 1] = col;
      out[(py + 1) * N + px + 1] = col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.set(baseOutlined);

    // Subtle shimmering reflection gliding across the curved milk glass bowl front
    const gx = 46 + (f / 48) * 72;
    for (let y = 90; y <= 122; y++) {
      for (let x = Math.floor(gx - 6); x <= Math.ceil(gx + 6); x++) {
        if (x < 24 || x > 140) continue;
        const i = y * N + x;
        if (occ[i] && y > 88) {
          const d = Math.abs(x - gx + (y - 104) * 0.3);
          if (d < 4) {
            out[i] = mix(out[i], hex("#ffffff"), (1 - d / 4) * 0.35);
          }
        }
      }
    }

    // Rising aromatic scent motes
    for (const m of motes) {
      const t = ((f + m.off) % 48) / 48;
      const x = m.x + Math.sin(t * Math.PI * 2.5 + m.off) * 5.5;
      const y = m.y0 - t * m.h;
      const env = Math.sin(t * Math.PI);
      const sz = env > 0.65 && m.big ? 3 : env > 0.28 ? 2 : env > 0.12 ? 1 : 0;
      if (sz > 0) drawMote(x, y, sz, m.col, m.core);
    }

    // Soft glint twinkle on top berry
    const bp = Math.sin(ph * 2 - 0.5);
    if (bp > 0.55) drawMote(83, 64, bp > 0.8 ? 3 : 2, hex("#ffd6d8"), hex("#ffffff"));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_potpourri_bowl_hi;
},
function(){
const mat_wood_plank_stack_hi = (() => {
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
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const woodRamp = buildRamp([
    "#2e150b", "#4f2513", "#73391c", "#995126",
    "#bc6f35", "#d98f4d", "#eeb169", "#f8cf8e", "#ffebc2"
  ], 20);
  const outDark = hex("#261009");
  const outMid = hex("#452010");
  const outLit = hex("#6b361a");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.6);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const plankId = new Uint8Array(N * N);

  // Render an oriented 3D milled wood plank via compact ray-marching into its local box SDF
  function drawPlank(id, cx, cy, ax, ay, bx, by, hz, seed, hasKnot) {
    const det = ax * by - bx * ay;
    const tmpBuf = new Uint32Array(N * N);
    const tmpOcc = new Uint8Array(N * N);

    const rx = Math.abs(ax) + Math.abs(bx) + 8;
    const ry = Math.abs(ay) + Math.abs(by) + hz + 8;
    const x0 = Math.max(10, Math.floor(cx - rx)), x1 = Math.min(N - 11, Math.ceil(cx + rx));
    const y0 = Math.max(12, Math.floor(cy - ry)), y1 = Math.min(N - 11, Math.ceil(cy + ry));
    for (let sy = y0; sy <= y1; sy++) {
      for (let sx = x0; sx <= x1; sx++) {
        const dx = sx - cx, dy = sy - cy;
        let hit = false, tu = 0, tv = 0, tw = 0;
        // det = ax*by - bx*ay < 0, so: top is w=+0.915, front-left is v=-0.98, right-end is u=+1.0
        const wTop = 0.915;
        const uTop = (dx * by - bx * (dy + wTop * hz)) / det;
        const vTop = (ax * (dy + wTop * hz) - dx * ay) / det;
        if (Math.abs(uTop) <= 1.0 && Math.abs(vTop) <= 0.98) {
          tu = uTop; tv = vTop; tw = wTop; hit = true;
        } else {
          // Check front-left long face (v = -0.98, since bx,by goes back-right!)
          const wF = (-0.98 * det - (ax * dy - dx * ay)) / (ax * hz);
          if (wF >= -0.915 && wF <= 0.915) {
            const uF = (dx * by - bx * (dy + wF * hz)) / det;
            if (Math.abs(uF) <= 1.0) {
              tu = uF; tv = -0.98; tw = wF; hit = true;
            }
          }
          // Check right end-grain face (u = +1.0)
          if (!hit) {
            const wE = ((dx * by - bx * dy) - 1.0 * det) / (bx * hz);
            if (wE >= -0.915 && wE <= 0.915) {
              const vE = (ax * (dy + wE * hz) - dx * ay) / det;
              if (Math.abs(vE) <= 0.98) {
                tu = 1.0; tv = vE; tw = wE; hit = true;
              }
            }
          }
        }
        if (!hit) continue;
        const i = sy * N + sx;
        const isTop = tw > 0.72;
        const isEnd = tu > 0.86;
        const grainPore = (noise(sx * 0.45, sy * 0.45) - 0.5) * 0.07;
        const fine = hash(sx + seed, sy) > 0.92 ? -0.10 : 0;

        let l = 0.5;
        if (isTop) {
          // Cathedral longitudinal wood grain with natural knot deflection
          let gv = tv;
          let knotDark = 0;
          if (hasKnot) {
            const ku = tu - 0.25, kv = tv + 0.16;
            const kd = Math.hypot(ku * 1.7, kv * 2.4);
            if (kd < 0.45) gv += (kv >= 0 ? 1 : -1) * Math.exp(-kd * kd * 12) * 0.42;
            if (kd < 0.22) knotDark = Math.pow(1 - kd / 0.22, 1.3) * 0.55;
          }
          const warp = noise(tu * 2.1 + seed * 0.3, gv * 4.5 + seed) * 1.4;
          const ring = Math.sin((gv * 8.5 + warp + Math.abs(tu) * 0.4) * Math.PI);
          const grainBand = ring > 0.62 ? -0.16 : ring < -0.55 ? 0.07 : 0;
          l = 0.68 - tu * 0.08 + tv * 0.05 + grainBand - knotDark + grainPore + fine;
          // Crisp chamfered lit front/left edge bevel
          if (Math.abs(tv - 0.90) < 0.10 || Math.abs(tu + 0.94) < 0.08) l += 0.16;
          if (tu > 0.84) l += 0.10;
        } else if (isEnd) {
          // Saw-cut cross-section END GRAIN with concentric annual growth rings & tiny crack
          const rRing = Math.hypot((tv + 0.35) * 1.25, (tw - 0.1) * 1.45);
          const ringWave = Math.sin((rRing * 16 + noise(tv * 4 + seed, tw * 4) * 1.2));
          l = 0.34 + (ringWave > 0.35 ? -0.13 : 0.07) + grainPore * 1.3;
          // Saw kerf subtle vertical marks
          l += ((sx + sy) % 3 === 0 ? -0.04 : 0);
          // Tiny radial drying check crack
          if (Math.abs(tv + 0.12 - tw * 0.4) < 0.035 && tw > -0.3 && tw < 0.45) l -= 0.22;
          if (tw < -0.65) l -= 0.16;
        } else {
          // Long plank front side edge facing lower-left
          const warp = noise(tu * 3.0 + seed * 0.7, tw * 5.0 + seed) * 0.9;
          const ring = Math.sin((tw * 6.5 + warp) * Math.PI);
          l = 0.48 + (ring > 0.55 ? -0.15 : 0.05) + tw * 0.14 - (tu + 1) * 0.05 + grainPore;
          if (tw > 0.58) l += 0.14;
          if (tw < -0.60) l -= 0.18;
        }

        // Subtle plank overlap edge AO rounding
        tmpBuf[i] = pick(woodRamp, clamp(l, 0.04, 0.99), sx, sy, 0.62);
        tmpOcc[i] = 1;
      }
    }

    // Cast warm dark contact shadow on planks below
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (!tmpOcc[i] && occ[i]) {
          if (tmpOcc[i - N * 3] || tmpOcc[i - N * 2 - 1] || tmpOcc[i - N * 4 + 1] || tmpOcc[i - N - 2]) {
            fb[i] = mix(fb[i], hex("#261009"), 0.42);
          }
        }
      }
    }
    // Crisp dark plank separation seam
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (!tmpOcc[i] && occ[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - N] || tmpOcc[i + N])) {
          fb[i] = outDark;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmpOcc[i]) {
        fb[i] = tmpBuf[i];
        occ[i] = 1;
        plankId[i] = id;
      }
    }
  }

  // Three staggered stacked planks matching classic crafting lumber stack proportions
  // Bottom plank
  drawPlank(1, 86, 114, 48, 12, 16, -21, 13, 3, false);
  // Middle plank (slightly rotated counter-clockwise for natural organic stack)
  drawPlank(2, 81, 88, 50, -4, 15, -23, 13, 17, false);
  // Top plank (prominently tilted with warm wood knot!)
  drawPlank(3, 83, 60, 49, 13, 16, -22, 13, 41, true);

  // Build crisp selective silhouette outline once
  const baseOutlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    const row = y * N;
    for (let x = 1; x < N - 1; x++) {
      const i = row + x;
      if (occ[i]) {
        baseOutlined[i] = fb[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baseOutlined[i] = y > 110 ? outDark : y < 50 ? outLit : outMid;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    const row = y * N;
    for (let x = 2; x < N - 2; x++) {
      const i = row + x;
      if (!baseOutlined[i] && y > 96 && occ[i - N] && !occ[i + N]) baseOutlined[i] = outDark;
    }
  }

  function drawStar(x, y, r) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? hex("#ffe6a3") : hex("#fffdf2");
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(baseOutlined);

    // Smooth diagonal sunlit sheen gliding down across each wood plank in turn!
    const sweep = -28 + (f / 48) * 260;
    for (let y = 24; y < 142; y++) {
      const row = y * N;
      for (let x = 16; x < 148; x++) {
        const i = row + x;
        const id = plankId[i];
        if (!id) continue;
        // Slight per-plank phase offset for rich layered shine
        const offset = (3 - id) * 22;
        const d = Math.abs((x * 0.72 + y * 0.92) - (sweep - offset));
        if (d < 8) {
          const strength = (1 - d / 8) * 0.36;
          out[i] = mix(out[i], hex("#fff6d6"), strength);
        }
      }
    }

    // Crisp wood-edge corner sparkle catching the passing sheen
    const p1 = f >= 10 && f <= 22 ? Math.sin(((f - 10) / 12) * Math.PI) : 0;
    if (p1 > 0.25) drawStar(61, 46, Math.round(p1 * 5));
    const p2 = f >= 26 && f <= 38 ? Math.sin(((f - 26) / 12) * Math.PI) : 0;
    if (p2 > 0.25) drawStar(127, 81, Math.round(p2 * 4));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_wood_plank_stack_hi;
},
function(){
const mat_gold_nugget_hi = (() => {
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
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const goldRamp = buildRamp([
    "#381706", "#5c2a09", "#87440e", "#b56914",
    "#dc931e", "#f4bc35", "#ffde66", "#fff2a8", "#ffffea"
  ], 22);
  const outDark = hex("#2e1305");
  const outMid = hex("#592b0a");
  const outLit = hex("#965414");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.55);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  function inside(poly, x, y) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const faceMask = new Uint8Array(N * N);

  // Hand-sculpted crystalline gold nugget facets: [polygon, lightValue, nx, ny, ridgeHighlight]
  // Ordered back-to-front / outer silhouette forms a chunky dramatic raw gold ore chunk with lower-left crystal spur!
  const facets = [
    // Deep lower shadow underside
    { p: [[36,112],[68,136],[112,135],[138,112],[122,94],[78,96],[44,98]], l: 0.22, nx: 0.1, ny: 0.85, id: 1 },
    // Lower-right shadowed cliff plane
    { p: [[112,135],[138,112],[143,82],[126,64],[108,82],[100,114]], l: 0.34, nx: 0.78, ny: 0.32, id: 2 },
    // Mid-right angled amber plane
    { p: [[108,82],[126,64],[118,42],[94,38],[84,64],[92,86]], l: 0.50, nx: 0.52, ny: -0.25, id: 3 },
    // Upper-right bright beveled shoulder
    { p: [[94,38],[118,42],[102,26],[74,24],[66,42],[84,64]], l: 0.72, nx: 0.25, ny: -0.78, id: 4 },
    // Main broad central-upper mirror-lit gold face
    { p: [[46,48],[66,42],[84,64],[78,90],[52,86],[40,66]], l: 0.84, nx: -0.35, ny: -0.52, id: 5 },
    // Brilliant crown top-left peak facet
    { p: [[46,48],[74,24],[66,42]], l: 0.96, nx: -0.45, ny: -0.82, id: 6 },
    // Lower-center broad warm golden face
    { p: [[52,86],[78,90],[92,86],[100,114],[68,136],[48,112]], l: 0.58, nx: -0.15, ny: 0.32, id: 7 },
    // Right-center bright triangular glinting bevel
    { p: [[78,90],[84,64],[92,86],[108,82],[100,114]], l: 0.43, nx: 0.35, ny: 0.22, id: 8 },
    // Far-left steep shadowed-warm cliff
    { p: [[28,78],[40,66],[52,86],[48,112],[36,112],[26,96]], l: 0.48, nx: -0.82, ny: 0.12, id: 9 },
    // Dramatic top-left sharp bevel cheek
    { p: [[28,78],[46,48],[40,66]], l: 0.78, nx: -0.72, ny: -0.55, id: 10 },
    // Upper-right glistening sliver ridge
    { p: [[118,42],[143,82],[126,64]], l: 0.62, nx: 0.68, ny: -0.42, id: 11 },
    // Protruding raw lower-left mini gold crystal spur (top bright facet)
    { p: [[18,98],[36,84],[42,98],[28,108]], l: 0.88, nx: -0.42, ny: -0.72, id: 12 },
    // Protruding mini gold crystal spur (bottom shaded facet)
    { p: [[18,98],[28,108],[42,98],[36,116]], l: 0.30, nx: -0.25, ny: 0.78, id: 13 },
    // Extra small lower-front facet chip
    { p: [[68,136],[100,114],[112,135],[90,139]], l: 0.31, nx: 0.08, ny: 0.88, id: 14 },
    // Extra upper-mid crisp bright crown bridge
    { p: [[66,42],[94,38],[84,64]], l: 0.80, nx: 0.05, ny: -0.58, id: 15 }
  ];

  // Fill every facet cleanly
  for (const f of facets) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [px, py] of f.p) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(N - 5, Math.ceil(x1)); y1 = Math.min(N - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(f.p, x, y)) continue;
        const i = y * N + x;
        // Authentic alluvial gold surface micro-dimples + directional slope gradient
        const grad = ((x - (x0 + x1) * 0.5) * f.nx + (y - (y0 + y1) * 0.5) * f.ny) * -0.0045;
        const pit = (noise(x * 0.24, y * 0.24) - 0.5) * 0.14;
        const micro = (noise(x * 0.55 + f.id * 7, y * 0.55) - 0.5) * 0.08;
        const bump = (hash(x * 3, y * 3) > 0.96 ? -0.14 : 0);
        // Subtle cool bronze bounce near deepest bottom
        let l = f.l + grad + pit + micro + bump;
        fb[i] = pick(goldRamp, clamp(l, 0.04, 0.99), x, y, 0.65);
        occ[i] = 1;
        faceMask[i] = f.id;
      }
    }
  }

  // Sharp metallic ridge highlights & crevice contrast along internal facet borders!
  const ridgeBuf = new Uint32Array(fb);
  for (let y = 5; y < N - 5; y++) {
    for (let x = 5; x < N - 5; x++) {
      const i = y * N + x;
      const fid = faceMask[i];
      if (!fid) continue;
      const diffL = faceMask[i - 1] && faceMask[i - 1] !== fid;
      const diffU = faceMask[i - N] && faceMask[i - N] !== fid;
      const diffR = faceMask[i + 1] && faceMask[i + 1] !== fid;
      const diffD = faceMask[i + N] && faceMask[i + N] !== fid;
      if (diffL || diffU) {
        ridgeBuf[i] = mix(ridgeBuf[i], hex("#fff9cc"), 0.55);
      } else if (diffR || diffD) {
        ridgeBuf[i] = mix(ridgeBuf[i], hex("#4a2006"), 0.42);
      }
    }
  }

  // Crisp subtle surface reflection pits & flecks for natural hammered metal realism
  for (let y = 26; y < 138; y++) {
    for (let x = 20; x < 144; x++) {
      const i = y * N + x;
      if (!occ[i]) continue;
      if (noise(x * 0.35 + 11, y * 0.35 + 5) > 0.80 && hash(x, y) > 0.86) {
        ridgeBuf[i] = mix(ridgeBuf[i], hex("#fff5b8"), 0.45);
      }
    }
  }

  // Final selective outline around nugget silhouette
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    const row = y * N;
    for (let x = 1; x < N - 1; x++) {
      const i = row + x;
      if (occ[i]) {
        outlined[i] = ridgeBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outlined[i] = y > 112 ? outDark : y < 48 ? outLit : outMid;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    const row = y * N;
    for (let x = 2; x < N - 2; x++) {
      const i = row + x;
      if (!outlined[i] && y > 100 && occ[i - N] && !occ[i + N]) outlined[i] = outDark;
    }
  }

  const sparkles = [
    { x: 66, y: 42, off: 0, maxR: 7 },
    { x: 96, y: 39, off: 12, maxR: 6 },
    { x: 46, y: 50, off: 22, maxR: 6 },
    { x: 118, y: 44, off: 32, maxR: 5 },
    { x: 24, y: 97, off: 40, maxR: 5 },
    { x: 84, y: 65, off: 17, maxR: 5 }
  ];

  function drawStar(x, y, r) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? hex("#ffd954") : hex("#fffff5");
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = c;
    }
    if (len >= 3) {
      out[(cy - 1) * N + cx - 1] = hex("#ffe67a");
      out[(cy - 1) * N + cx + 1] = hex("#ffe67a");
      out[(cy + 1) * N + cx - 1] = hex("#ffe67a");
      out[(cy + 1) * N + cx + 1] = hex("#ffe67a");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlined);

    // Metallic sheen sweep gliding across upper gold facets
    const sweep = 18 + (f / 48) * 198;
    for (let y = 24; y < 140; y++) {
      const row = y * N;
      for (let x = 18; x < 146; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const d = Math.abs((x * 0.85 + y * 0.72) - sweep);
        if (d < 7) {
          const k = (1 - d / 7) * 0.42;
          out[i] = mix(out[i], hex("#fffff0"), k);
        }
      }
    }

    // Golden stars bursting sequentially from facet peaks
    for (const s of sparkles) {
      const t = ((f + s.off) % 48);
      if (t < 14) {
        const p = Math.sin((t / 14) * Math.PI);
        drawStar(s.x, s.y, Math.round(p * s.maxR));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_gold_nugget_hi;
},
function(){
const mat_silver_ore_hi = (() => {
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
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const rockRamp = buildRamp([
    "#151824", "#222838", "#313a4f", "#445069",
    "#596782", "#72819c", "#8e9eb8"
  ], 16);
  const silverRamp = buildRamp([
    "#333e59", "#55678a", "#8096ba", "#aec2de",
    "#d4e3f5", "#ebf3fc", "#ffffff"
  ], 18);
  const outDark = hex("#10131e");
  const outMid = hex("#262e42");
  const outLit = hex("#45516e");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.65);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }
  function inside(poly, x, y) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const rockFace = new Uint8Array(N * N);
  const silverId = new Uint8Array(N * N); // 1..6 for ordered gleam timing!

  // Sculpted dark granite host rock facets
  const rockPlanes = [
    { p: [[22,102],[38,128],[74,138],[122,132],[144,104],[136,78],[86,78],[42,84]], l: 0.25, id: 1 },
    { p: [[18,86],[22,102],[42,84],[58,52],[40,46],[24,62]], l: 0.56, id: 2 },
    { p: [[40,46],[58,52],[86,44],[98,28],[68,26],[46,36]], l: 0.78, id: 3 },
    { p: [[58,52],[86,44],[108,68],[86,92],[56,96],[42,84]], l: 0.54, id: 4 },
    { p: [[98,28],[122,42],[136,64],[108,68],[86,44]], l: 0.62, id: 5 },
    { p: [[108,68],[136,64],[144,104],[122,132],[100,114],[86,92]], l: 0.34, id: 6 },
    { p: [[42,84],[56,96],[72,118],[74,138],[38,128],[22,102]], l: 0.38, id: 7 },
    { p: [[56,96],[86,92],[100,114],[74,138],[72,118]], l: 0.44, id: 8 }
  ];

  for (const r of rockPlanes) {
    for (let y = 24; y <= 142; y++) {
      for (let x = 16; x <= 148; x++) {
        if (!inside(r.p, x, y)) continue;
        const i = y * N + x;
        const grit = (noise(x * 0.35, y * 0.35) - 0.5) * 0.16;
        const speckle = hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.06 ? -0.14 : 0;
        const strat = Math.sin((x * 0.12 + y * 0.25 + noise(x * 0.12, y * 0.12) * 2.5)) * 0.07;
        fb[i] = pick(rockRamp, clamp(r.l + grit + speckle + strat, 0.04, 0.98), x, y, 0.72);
        occ[i] = 1;
        rockFace[i] = r.id;
      }
    }
  }

  // Subtle chiseled fracture edge lines on granite
  for (let y = 26; y < 140; y++) {
    for (let x = 18; x < 146; x++) {
      const i = y * N + x;
      const rf = rockFace[i];
      if (!rf) continue;
      if ((rockFace[i - 1] && rockFace[i - 1] !== rf) || (rockFace[i - N] && rockFace[i - N] !== rf)) {
        fb[i] = mix(fb[i], hex("#8b9db8"), 0.26);
      } else if ((rockFace[i + 1] && rockFace[i + 1] !== rf) || (rockFace[i + N] && rockFace[i + N] !== rf)) {
        fb[i] = mix(fb[i], hex("#12151f"), 0.45);
      }
    }
  }

  // Branching crisp angular silver mineral fracture veins threading cleanly across dark granite!
  function drawVein(pts, w, groupId) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.2);
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const jx = (noise(x0 * 0.3 + t * 5, y0 * 0.3) - 0.5) * 1.6;
        const jy = (noise(y0 * 0.3, x0 * 0.3 + t * 5) - 0.5) * 1.4;
        const px = x0 + (x1 - x0) * t + jx;
        const py = y0 + (y1 - y0) * t + jy;
        const taper = (s === 0 && t < 0.25) ? 0.5 + t * 2 : (s === pts.length - 2 && t > 0.75) ? 0.5 + (1 - t) * 2 : 1;
        const rad = w * taper * (0.78 + 0.32 * Math.sin(t * Math.PI * 3));
        const rCeil = Math.ceil(rad) + 1;
        for (let dy = -rCeil; dy <= rCeil; dy++) {
          for (let dx = -rCeil; dx <= rCeil; dx++) {
            const x = Math.round(px + dx), y = Math.round(py + dy);
            if (!occ[y * N + x]) continue;
            const d = Math.hypot(dx, dy);
            const i = y * N + x;
            if (d <= rad) {
              const l = 0.62 + (1 - d / rad) * 0.36 - (dx / Math.max(0.5, rad)) * 0.14 - (dy / Math.max(0.5, rad)) * 0.18;
              fb[i] = pick(silverRamp, clamp(l, 0.28, 0.99), x, y, 0.38);
              silverId[i] = groupId;
            } else if (d <= rad + 1.2 && !silverId[i]) {
              fb[i] = mix(fb[i], hex("#0c0f18"), 0.58);
            }
          }
        }
      }
    }
  }

  drawVein([[32, 82], [49, 73], [67, 68], [86, 54], [111, 67], [131, 78]], 1.45, 2);
  drawVein([[50, 74], [58, 53], [75, 41], [93, 35]], 1.15, 1);
  drawVein([[49, 73], [46, 94], [43, 108], [60, 121]], 1.20, 3);
  drawVein([[86, 54], [83, 82], [80, 96], [102, 110]], 1.20, 4);
  drawVein([[111, 67], [117, 47]], 1.05, 3);
  drawVein([[80, 96], [62, 102]], 0.95, 2);

  // Embedded chunky angular metallic silver crystal pockets nestled cleanly inside host rock!
  function drawCrystal(cx, cy, r, gid) {
    const verts = [];
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + (hash(cx, k) - 0.5) * 0.32 - 0.4;
      const rr = r * (0.78 + hash(k, cy) * 0.38);
      verts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    for (let y = Math.floor(cy - r - 3); y <= Math.ceil(cy + r + 3); y++) {
      for (let x = Math.floor(cx - r - 3); x <= Math.ceil(cx + r + 3); x++) {
        if (!occ[y * N + x]) continue;
        const d = Math.hypot(x - cx, y - cy);
        if (d < r * 1.12 && d > r * 0.72 && !silverId[y * N + x]) {
          fb[y * N + x] = mix(fb[y * N + x], hex("#0c0f18"), 0.65);
        }
      }
    }
    const apexX = cx - r * 0.22, apexY = cy - r * 0.22;
    for (let k = 0; k < 5; k++) {
      const a = verts[k], b = verts[(k + 1) % 5];
      const tri = [[apexX, apexY], a, b];
      const mx = (a[0] + b[0]) * 0.5 - apexX;
      const my = (a[1] + b[1]) * 0.5 - apexY;
      const ml = Math.hypot(mx, my) || 1;
      const fLight = clamp(0.60 - (mx / ml) * 0.34 - (my / ml) * 0.36, 0.16, 0.99);
      for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
        for (let x = Math.floor(cx - r - 2); x <= Math.ceil(cx + r + 2); x++) {
          if (!inside(tri, x, y)) continue;
          const i = y * N + x;
          fb[i] = pick(silverRamp, clamp(fLight + (hash(x, y) - 0.5) * 0.04, 0.14, 0.99), x, y, 0.4);
          occ[i] = 1;
          silverId[i] = gid;
        }
      }
    }
    const ax = Math.round(apexX), ay = Math.round(apexY);
    fb[ay * N + ax] = hex("#ffffff");
    fb[ay * N + ax - 1] = hex("#ebf3fc");
    fb[(ay - 1) * N + ax] = hex("#ebf3fc");
  }

  drawCrystal(50, 74, 14.5, 1);
  drawCrystal(88, 50, 13.5, 2);
  drawCrystal(114, 70, 12.5, 3);
  drawCrystal(80, 96, 13.5, 4);
  drawCrystal(43, 108, 9.0, 2);

  // Build crisp selective outline once
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    const row = y * N;
    for (let x = 1; x < N - 1; x++) {
      const i = row + x;
      if (occ[i]) {
        outlined[i] = fb[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outlined[i] = y > 114 ? outDark : y < 44 ? outLit : outMid;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    const row = y * N;
    for (let x = 2; x < N - 2; x++) {
      const i = row + x;
      if (!outlined[i] && y > 106 && occ[i - N] && !occ[i + N]) outlined[i] = outDark;
    }
  }

  const glintPts = [
    { x: 48, y: 71, gid: 1, r: 6 },
    { x: 86, y: 46, gid: 2, r: 6 },
    { x: 112, y: 70, gid: 3, r: 6 },
    { x: 78, y: 94, gid: 4, r: 6 }
  ];

  function drawStar(x, y, r) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? hex("#b8e4ff") : hex("#ffffff");
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlined);

    // Sequential shimmering light wave sweeping cleanly through the silver veins & crystal clusters!
    for (let g = 1; g <= 4; g++) {
      const phase = ((f - (g - 1) * 11 + 48) % 48);
      if (phase >= 14) continue;
      const pulse = Math.sin((phase / 14) * Math.PI);
      const glow = pulse * 0.65;
      for (let y = 26; y < 138; y++) {
        const row = y * N;
        for (let x = 20; x < 144; x++) {
          const i = row + x;
          if (silverId[i] === g) {
            out[i] = mix(out[i], hex("#ffffff"), glow);
          }
        }
      }
      const pt = glintPts[g - 1];
      if (pulse > 0.3) drawStar(pt.x, pt.y, Math.round(pulse * pt.r));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_silver_ore_hi;
},
function(){
const mat_red_brick_stack_hi = (() => {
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
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const brickRamp = buildRamp([
    "#33100e", "#591b16", "#80291e", "#a83a28",
    "#c95239", "#de7252", "#ee9775", "#f8be9e", "#ffe0cc"
  ], 20);
  const dustCol = hex("#d9bba0");
  const holeCol = hex("#2e0d0c");
  const outDark = hex("#2b0d0b");
  const outMid = hex("#4c1813");
  const outLit = hex("#7a2a1e");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.72);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const brickId = new Uint8Array(N * N);

  function renderBrick(id, cx, cy, ax, ay, bx, by, hz, seed, hasHoles) {
    const det = ax * by - bx * ay;
    const tmpBuf = new Uint32Array(N * N);
    const tmpOcc = new Uint8Array(N * N);

    const rx = Math.abs(ax) + Math.abs(bx) + 8;
    const ry = Math.abs(ay) + Math.abs(by) + hz + 8;
    const x0 = Math.max(10, Math.floor(cx - rx)), x1 = Math.min(N - 11, Math.ceil(cx + rx));
    const y0 = Math.max(12, Math.floor(cy - ry)), y1 = Math.min(N - 11, Math.ceil(cy + ry));
    for (let sy = y0; sy <= y1; sy++) {
      for (let sx = x0; sx <= x1; sx++) {
        const dx = sx - cx, dy = sy - cy;
        let hit = false, tu = 0, tv = 0, tw = 0;
        // det = ax*by - bx*ay < 0, so: top is w=+0.935, front-left is v=-0.985, right-end is u=+0.985
        const wTop = 0.935;
        const uTop = (dx * by - bx * (dy + wTop * hz)) / det;
        const vTop = (ax * (dy + wTop * hz) - dx * ay) / det;
        if (Math.abs(uTop) <= 0.985 && Math.abs(vTop) <= 0.985) {
          tu = uTop; tv = vTop; tw = wTop; hit = true;
        } else {
          const wF = (-0.985 * det - (ax * dy - dx * ay)) / (ax * hz);
          if (wF >= -0.935 && wF <= 0.935) {
            const uF = (dx * by - bx * (dy + wF * hz)) / det;
            if (Math.abs(uF) <= 0.985) {
              tu = uF; tv = -0.985; tw = wF; hit = true;
            }
          }
          if (!hit) {
            const wE = ((dx * by - bx * dy) - 0.985 * det) / (bx * hz);
            if (wE >= -0.935 && wE <= 0.935) {
              const vE = (ax * (dy + wE * hz) - dx * ay) / det;
              if (Math.abs(vE) <= 0.985) {
                tu = 0.985; tv = vE; tw = wE; hit = true;
              }
            }
          }
        }
        if (!hit) continue;
        const i = sy * N + sx;

        // Authentic porous kiln-fired terracotta sand grog texture
        const clay = (noise(sx * 0.25 + seed, sy * 0.25) - 0.5) * 0.14;
        const grit = hash(sx + seed * 3, sy + seed) > 0.90 ? -0.14 : hash(sx, sy + seed * 5) > 0.94 ? 0.14 : 0;
        const scorch = noise(sx * 0.08 + seed * 2, sy * 0.08) > 0.68 ? -0.10 : 0;

        let l = 0.5;
        let isTop = tw > 0.72;
        if (isTop) {
          l = 0.68 - tu * 0.08 + tv * 0.06 + clay + grit + scorch;
          // Three classic frog core holes down center of top face!
          if (hasHoles) {
            for (const hu of [-0.52, 0.0, 0.52]) {
              const hd = Math.hypot((tu - hu) / 0.17, tv / 0.26);
              if (hd < 1.0) {
                if (hd < 0.72) { tmpBuf[i] = mix(holeCol, hex("#4a1812"), (tv + 0.26) * 0.45); tmpOcc[i] = 1; break; }
                l = (tv > 0 ? 0.28 : 0.84);
              }
            }
            if (tmpOcc[i]) continue;
          }
          // Bright crisp bevel lip around top perimeter
          if (Math.abs(tu) > 0.84 || Math.abs(tv) > 0.82) l += 0.14;
        } else if (tu > 0.82) {
          // Right end shadowed clay face
          l = 0.28 + clay + grit * 0.9 + tw * 0.14 + scorch;
          if (tw > 0.60) l += 0.10;
          if (tw < -0.58) l -= 0.14;
        } else {
          // Left front sunlit clay face
          l = 0.48 + clay + grit + tw * 0.14 + scorch;
          if (tw > 0.60) l += 0.13;
          if (tw < -0.60) l -= 0.16;
          // Subtle chipped clay corner highlight speck
          if (Math.abs(tu - 0.82) < 0.12 && tw > 0.45 && hash(sx, sy) > 0.78) l += 0.16;
        }

        let col = pick(brickRamp, clamp(l, 0.05, 0.98), sx, sy, 0.78);
        // Subtle dusty pale sand/lime mortar flecks scattered sparsely on brick surface
        if (hash(sx * 7 + seed, sy * 11) > 0.986) col = mix(col, dustCol, 0.62);
        tmpBuf[i] = col;
        tmpOcc[i] = 1;
      }
    }

    // Cast rich dark shadow onto bricks below
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (!tmpOcc[i] && occ[i]) {
          if (tmpOcc[i - N * 3] || tmpOcc[i - N * 2 - 2] || tmpOcc[i - N * 4 + 1] || tmpOcc[i - N - 3]) {
            fb[i] = mix(fb[i], hex("#2b0d0b"), 0.48);
          }
        }
      }
    }
    // Crisp dark seam between overlapping stacked bricks
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (!tmpOcc[i] && occ[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - N] || tmpOcc[i + N])) {
          fb[i] = outDark;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmpOcc[i]) {
        fb[i] = tmpBuf[i];
        occ[i] = 1;
        brickId[i] = id;
      }
    }
  }

  // Three staggered kiln-fired red bricks (pyramid formation matching classic material icon)
  // Bottom-left brick
  renderBrick(1, 56, 108, 34, 17, 20, -13, 17, 7, false);
  // Bottom-right brick
  renderBrick(2, 109, 111, 33, 17, 20, -13, 17, 23, false);
  // Top spanning brick (slightly tilted for classic masonry stack!)
  renderBrick(3, 82, 66, 35, 16, 20, -15, 17, 47, true);

  // Build crisp selective silhouette outline once
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    const row = y * N;
    for (let x = 1; x < N - 1; x++) {
      const i = row + x;
      if (occ[i]) {
        outlined[i] = fb[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outlined[i] = y > 118 ? outDark : y < 52 ? outLit : outMid;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    const row = y * N;
    for (let x = 2; x < N - 2; x++) {
      const i = row + x;
      if (!outlined[i] && y > 106 && occ[i - N] && !occ[i + N]) outlined[i] = outDark;
    }
  }

  function drawStar(x, y, r) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? hex("#ffd2b8") : hex("#fff9f2");
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlined);

    // Subtle soft warm sheen gliding gently across the brick bevel edges
    const sweep = 10 + (f / 48) * 230;
    for (let y = 26; y < 142; y++) {
      const row = y * N;
      for (let x = 14; x < 150; x++) {
        const i = row + x;
        if (!brickId[i]) continue;
        const d = Math.abs((x * 0.78 + y * 0.86) - sweep);
        if (d < 8) {
          out[i] = mix(out[i], hex("#ffebd9"), (1 - d / 8) * 0.28);
        }
      }
    }

    // Gentle sunlit clay-edge glints twinkling on brick corners
    const p1 = f >= 6 && f <= 18 ? Math.sin(((f - 6) / 12) * Math.PI) : 0;
    if (p1 > 0.25) drawStar(66, 39, Math.round(p1 * 5));
    const p2 = f >= 24 && f <= 36 ? Math.sin(((f - 24) / 12) * Math.PI) : 0;
    if (p2 > 0.25) drawStar(40, 88, Math.round(p2 * 4));
    const p3 = f >= 34 && f <= 46 ? Math.sin(((f - 34) / 12) * Math.PI) : 0;
    if (p3 > 0.25) drawStar(117, 68, Math.round(p3 * 4));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_red_brick_stack_hi;
},
function(){
const mat_white_cloth_roll_hi = (() => {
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
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const clothRamp = buildRamp([
    "#4f597a", "#6e7b9e", "#93a0c2", "#b9c5de",
    "#d7e0f0", "#ebeef7", "#f7f9fd", "#ffffff"
  ], 18);
  const woodRamp = buildRamp([
    "#30160b", "#592a14", "#874420", "#b36231", "#d98b4c", "#f5be78"
  ], 14);
  const stitchCol = hex("#9aa6c4");
  const outDark = hex("#2f354f");
  const outMid = hex("#515c7d");
  const outLit = hex("#7a85a8");
  const outWood = hex("#2e150a");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.6);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }
  function weave(x, y) {
    return ((x % 3 === 0) !== (y % 3 === 0)) ? -0.025 : 0.015;
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const tmp = new Uint32Array(N * N);
  const tmask = new Uint8Array(N * N);

  function commit(seamCol, shadowDrop) {
    if (shadowDrop) {
      for (let y = 2; y < N - 2; y++) {
        const row = y * N;
        for (let x = 2; x < N - 2; x++) {
          const i = row + x;
          if (!tmask[i] && fb[i] && (tmask[i - N * 2] || tmask[i - N * 3 - 1] || tmask[i - N - 2])) {
            fb[i] = mix(fb[i], hex("#3d4666"), 0.30);
          }
        }
      }
    }
    if (seamCol) {
      for (let y = 1; y < N - 1; y++) {
        const row = y * N;
        for (let x = 1; x < N - 1; x++) {
          const i = row + x;
          if (!tmask[i] && fb[i] && (tmask[i - 1] || tmask[i + 1] || tmask[i - N] || tmask[i + N])) {
            fb[i] = seamCol;
          }
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmask[i]) { fb[i] = tmp[i]; occ[i] = 1; }
    }
    tmp.fill(0); tmask.fill(0);
  }

  // Horizontal turned wooden core axle sticking out left and right sides
  function drawWoodRod(cx0, cx1, cy, r) {
    for (let x = cx0; x <= cx1; x++) {
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        const v = (y - cy) / r;
        if (Math.abs(v) > 1) continue;
        // Rounded right cap ellipse
        if (x > cx1 - 6) {
          const u = (x - (cx1 - 6)) / 6;
          if (u * u + v * v > 1) continue;
          const ring = Math.sin(Math.hypot(u, v) * 14) * 0.08;
          tmp[y * N + x] = pick(woodRamp, clamp(0.45 - v * 0.25 + ring, 0.1, 0.92), x, y, 0.5);
          tmask[y * N + x] = 1;
          continue;
        }
        const z = Math.sqrt(1 - v * v);
        const grain = Math.sin(v * 7 + noise(x * 0.18, y * 0.35) * 1.4) * 0.08;
        let l = 0.42 + 0.32 * z - 0.28 * v + grain;
        if (x < cx0 + 4) l -= 0.16;
        tmp[y * N + x] = pick(woodRamp, clamp(l, 0.08, 0.98), x, y, 0.55);
        tmask[y * N + x] = 1;
      }
    }
  }

  function renderScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    fb.fill(0); occ.fill(0);

    // 1. Right wood spindle peg peeking out behind right cloth roll edge
    drawWoodRod(120, 146, 56, 8.5);
    commit(outWood, false);

    // 2. Draped flowing white cotton flap hanging gracefully from the cylinder!
    const topY = 68, botY = 138;
    const flapLeft = 36, flapRight = 109;
    for (let y = topY; y <= botY; y++) {
      const t = (y - topY) / (botY - topY); // 0 pinned on roll -> 1 free fluttering hem
      // Soft breeze wave traveling cleanly down the hanging cotton cloth
      const swayX = Math.sin(ph - t * 3.1) * Math.pow(t, 1.35) * 9.5;
      const flutterR = Math.cos(ph - t * 2.5) * Math.pow(t, 1.2) * 3.0;
      const xL = flapLeft + swayX * 0.85 - t * 2;
      const xR = flapRight + swayX + flutterR + t * 2.5;
      // Soft gentle bottom hem curl curve
      for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
        const u = (x - xL) / (xR - xL);
        if (u < 0 || u > 1) continue;
        const hemWaveY = botY - Math.sin(u * Math.PI) * 2.5 + Math.sin(ph - u * 4.0) * 2.2 * t;
        if (y > hemWaveY) continue;
        if (x < 4 || x > N - 5 || y < 4 || y > N - 5) continue;

        // Billowy cloth fold wave across width AND traveling breeze wave vertically
        const fold = Math.sin(u * Math.PI * 3.0 - ph * 0.7 + t * 1.4) * 0.11 * t;
        const billow = Math.cos(ph - t * 3.1) * 0.08 * t;
        // Deep soft roll contact shadow right under cylinder
        const rollShadow = t < 0.24 ? (0.24 - t) * 1.9 : 0;
        let l = 0.76 - rollShadow + fold + billow - u * 0.14 + (1 - t) * 0.06 + weave(x, y);
        // Subtle stitched hem line along left/right selvedges & bottom hem
        if ((y > hemWaveY - 5 && y < hemWaveY - 3 && (x & 3) < 2) ||
            ((u < 0.05 || u > 0.95) && (y & 3) < 2)) {
          tmp[y * N + x] = stitchCol;
        } else {
          tmp[y * N + x] = pick(clothRamp, clamp(l, 0.12, 0.99), x, y, 0.62);
        }
        tmask[y * N + x] = 1;
      }
    }
    commit(null, false);

    // 3. Rolled plush cylinder of layered cotton fabric (x: 36..126, centerY: 56, radY: 26)
    const rxL = 36, rxR = 126, rCy = 56, rRad = 26;
    for (let y = rCy - rRad - 1; y <= rCy + rRad + 1; y++) {
      for (let x = rxL - 10; x <= rxR + 10; x++) {
        // Right rounded curved bolt cap
        const uR = (x - rxR) / 10;
        const v = (y - rCy) / rRad;
        if (x > rxR && uR * uR + v * v > 1) continue;
        // Left flat spiral face cap (slightly tucked back in perspective)
        const uL = (x - rxL) / 11;
        if (x < rxL && uL * uL + v * v > 1) continue;
        if (Math.abs(v) > 1) continue;

        if (x < rxL + 4 && uL * uL + v * v <= 1) {
          // Concentric rolled cotton spiral layers visible on left end face!
          const dist = Math.hypot((x - rxL) / 11, (y - rCy) / rRad);
          if (dist < 0.34) continue; // Hollow tunnel where wood rod sits
          const ang = Math.atan2(v, (x - rxL) / 11);
          const sp = dist * 4.5 - ang / (Math.PI * 2);
          const frac = sp - Math.floor(sp);
          const seam = Math.min(frac, 1 - frac);
          let l = 0.62 - v * 0.14;
          if (seam < 0.13) l -= 0.34;
          else l += Math.sin(frac * Math.PI) * 0.18;
          tmp[y * N + x] = pick(clothRamp, clamp(l, 0.12, 0.98), x, y, 0.55);
          tmask[y * N + x] = 1;
        } else {
          // Broad cylindrical white cotton wrap surface
          const z = Math.sqrt(Math.max(0, 1 - v * v));
          let l = 0.42 + 0.42 * z - 0.34 * v - ((x - rxL) / (rxR - rxL)) * 0.08 + weave(x, y);
          // Subtle soft parallel warp sheen bands
          if (Math.sin(x * 0.25 + noise(x * 0.08, y * 0.08)) > 0.72) l -= 0.04;
          // Crisp bright upper sunlit cylinder crown highlight
          if (v > -0.68 && v < -0.22) l += (1 - Math.abs(v + 0.45) / 0.23) * 0.14;
          tmp[y * N + x] = pick(clothRamp, clamp(l, 0.10, 0.99), x, y, 0.58);
          tmask[y * N + x] = 1;
        }
      }
    }
    commit(outMid, true);

    // 4. Left wood axle end protruding cleanly through the spiral hole!
    drawWoodRod(18, 38, 56, 8.5);
    // Concentric wood end-grain face on very left peg tip
    for (let y = 46; y <= 66; y++) {
      for (let x = 14; x <= 26; x++) {
        const u = (x - 20) / 5.5, v = (y - 56) / 8.5;
        const d = u * u + v * v;
        if (d > 1) continue;
        const r = Math.hypot(u, v);
        const ring = Math.sin(r * 13) * 0.11;
        tmp[y * N + x] = pick(woodRamp, clamp(0.46 - v * 0.2 + ring, 0.12, 0.92), x, y, 0.5);
        tmask[y * N + x] = 1;
      }
    }
    commit(outWood, false);

    // Build final selective silhouette outline
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (occ[i]) {
          out[i] = fb[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 120 ? outDark : y < 44 ? outLit : outMid;
        }
      }
    }
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (!out[i] && y > 118 && occ[i - N] && !occ[i + N]) out[i] = outDark;
      }
    }
  }

  return function(frame = 0) {
    renderScene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_white_cloth_roll_hi;
},
function(){
const mat_rope_yarn_blue_hi = (() => {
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
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const yarnRamp = buildRamp([
    "#0f224f", "#183978", "#2358a8", "#347cd4",
    "#54a6ed", "#84cbff", "#b8e6ff", "#e8f8ff"
  ], 18);
  const outDark = hex("#0d1c40");
  const outMid = hex("#1b3a73");
  const outLit = hex("#3b73ba");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.65);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Pre-render the plush wound yarn ball into its own crisp sprite so rocking is fast & clean!
  const bSize = 114;
  const ballBuf = new Uint32Array(bSize * bSize);
  const ballOcc = new Uint8Array(bSize * bSize);
  const bcx = bSize / 2, bcy = bSize / 2, bRad = 49;

  // Define layered intersecting wrapped yarn ribbon bands across sphere normals
  const bands = [
    { nx: 0.22, ny: 0.96, nz: 0.16, freq: 9.0, width: 0.22 },
    { nx: 0.86, ny: -0.35, nz: 0.36, freq: 8.5, width: 0.24 },
    { nx: -0.76, ny: -0.58, nz: 0.30, freq: 9.5, width: 0.21 },
    { nx: -0.38, ny: 0.84, nz: -0.38, freq: 8.0, width: 0.22 },
    { nx: 0.62, ny: 0.62, nz: -0.48, freq: 8.8, width: 0.20 }
  ];

  for (let y = 3; y < bSize - 3; y++) {
    for (let x = 3; x < bSize - 3; x++) {
      const dx = x - bcx, dy = y - bcy;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // Soft lumpy wool silhouette with subtle wrap bulges & fuzzy tufts!
      const bulge = Math.sin(ang * 5 + 0.4) * 1.1 + Math.cos(ang * 8 - 0.8) * 0.85;
      if (r > bRad + bulge) continue;

      const u = dx / (bRad + bulge);
      const v = dy / (bRad + bulge);
      const d = u * u + v * v;
      if (d > 1) continue;
      const z = Math.sqrt(1 - d);

      // Find dominant top overlapping yarn band crossing this surface normal (u, v, z)
      let bestLayer = -1;
      let bandCoord = 0;
      let strandPhase = 0;
      for (let k = 0; k < bands.length; k++) {
        const b = bands[k];
        const dot = u * b.nx + v * b.ny + z * b.nz;
        // Ribbon band covering equatorial zone of that great circle
        if (Math.abs(dot) < b.width + 0.14 * Math.sin(k * 2.1 + u * 2.5)) {
          bestLayer = k;
          bandCoord = dot / b.width;
          // Tangential coordinate along the yarn bundle for twisted plies
          const tang = (-b.ny * u + b.nx * v);
          strandPhase = (bandCoord * 4.5 + tang * 2.2) * Math.PI;
        }
      }
      // Underlying parallel yarn coils where no upper band covers
      let coilProfile;
      let twist;
      let layerBoost = 0;
      if (bestLayer >= 0) {
        // Raised plump crossing yarn bundle with dark crease at bundle sides
        const edgeC = 1 - Math.abs(bandCoord);
        coilProfile = Math.sin(clamp(edgeC, 0, 1) * Math.PI * 0.85);
        twist = Math.sin(strandPhase) * 0.12 + Math.sin(bandCoord * 15) * 0.08;
        layerBoost = (bestLayer / bands.length) * 0.09 + (edgeC < 0.18 ? -0.26 : 0);
      } else {
        const baseDot = u * 0.65 - v * 0.75;
        const cPhase = ((baseDot * 11.5) % 1 + 1) % 1;
        coilProfile = Math.sin(cPhase * Math.PI);
        twist = Math.sin((u * 18 + v * 14) * 1.4) * 0.09;
        layerBoost = -0.10;
      }

      // Soft wool sphere illumination + fluffy matte highlight
      let l = 0.36 - 0.34 * u - 0.38 * v + 0.34 * z + coilProfile * 0.14 + twist + layerBoost;
      // Soft fuzzy light scattering rim near top-left edge
      if (d > 0.72 && u + v < -0.2) l += 0.13;
      // Fine fuzz micro-speckle
      l += (hash(x, y) - 0.5) * 0.08;

      ballBuf[y * bSize + x] = pick(yarnRamp, clamp(l, 0.04, 0.99), x, y, 0.70);
      ballOcc[y * bSize + x] = 1;
    }
  }

  // Tiny fuzzy wool tufts poking softly off the yarn silhouette edges
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2 + hash(k, 3) * 0.2;
    const fx = Math.round(bcx + Math.cos(a) * (bRad + 1.5));
    const fy = Math.round(bcy + Math.sin(a) * (bRad + 1.5));
    if (fx > 1 && fy > 1 && fx < bSize - 2 && fy < bSize - 2) {
      ballBuf[fy * bSize + fx] = (Math.cos(a) + Math.sin(a) < 0) ? yarnRamp[13] : yarnRamp[4];
      ballOcc[fy * bSize + fx] = 1;
    }
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function drawTail(ph) {
    // Playful curly yarn thread looping gracefully off the lower-right side!
    const steps = 85;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const dance = Math.sin(ph * 2 - t * 4.2) * (t * t) * 7.5;
      const lift = Math.cos(ph - t * 3.1) * t * 5.0;
      const px = 104 + t * 38 + Math.sin(t * 5.5) * 6 + dance * 0.35;
      const py = 114 - Math.sin(t * 4.0) * 14 + t * 8 + lift + dance * 0.45;
      const rad = 3.2 - t * 0.65;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const x = Math.round(px + dx), y = Math.round(py + dy);
          if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
          const twist = Math.sin(s * 0.72 + dx * 0.5) * 0.14;
          const l = 0.56 + (1 - d / rad) * 0.25 - (dy / rad) * 0.20 + twist;
          fb[y * N + x] = pick(yarnRamp, clamp(l, 0.12, 0.98), x, y, 0.5);
          occ[y * N + x] = 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    fb.fill(0); occ.fill(0);

    // 1. Dancing curly loose yarn end behind/beside right edge
    drawTail(ph);

    // 2. Gently rocking & bobbing rotated wound yarn ball!
    const rockAngle = Math.sin(ph) * 0.11;
    const ca = Math.cos(rockAngle), sa = Math.sin(rockAngle);
    const destCx = 72 + Math.sin(ph) * 2.5;
    const destCy = 84 - Math.abs(Math.sin(ph)) * 2.5;

    for (let y = 18; y < 146; y++) {
      for (let x = 14; x < 138; x++) {
        const dx = x - destCx, dy = y - destCy;
        const sx = Math.round(bcx + dx * ca + dy * sa);
        const sy = Math.round(bcy - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= bSize || sy >= bSize) continue;
        const si = sy * bSize + sx;
        if (!ballOcc[si]) continue;
        fb[y * N + x] = ballBuf[si];
        occ[y * N + x] = 1;
      }
    }

    // Final selective navy-cerulean outline
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (occ[i]) {
          out[i] = fb[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 118 ? outDark : y < 48 ? outLit : outMid;
        }
      }
    }
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (!out[i] && y > 114 && occ[i - N] && !occ[i + N]) out[i] = outDark;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_rope_yarn_blue_hi;
}
]);
