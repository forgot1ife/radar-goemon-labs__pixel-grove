window.pixelBatch("9371-mono",[
function(){
const toy_yoyo_red_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r, x0, y0, x1, y1) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.25;
    const xa = Math.max(3, (x0 === undefined ? 3 : x0) | 0);
    const ya = Math.max(3, (y0 === undefined ? 3 : y0) | 0);
    const xb = Math.min(N - 4, (x1 === undefined ? N - 4 : x1) | 0);
    const yb = Math.min(N - 4, (y1 === undefined ? N - 4 : y1) | 0);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Test point inside rotated 5-pointed star emblem
  function inStar(dx, dy, rOuter, rInner, rot) {
    const a = Math.atan2(dy, dx) - rot;
    const step = Math.PI / 5;
    let m = ((a % (step * 2)) + step * 2) % (step * 2);
    if (m > step) m = step * 2 - m;
    const r = Math.hypot(dx, dy);
    const t = m / step;
    // Straight edge interpolation between outer tip (m=0) and inner notch (m=step)
    const x0 = rOuter, y0 = 0;
    const x1 = rInner * Math.cos(step), y1 = rInner * Math.sin(step);
    const px = r * Math.cos(m), py = r * Math.sin(m);
    const cross = (x1 - x0) * (py - y0) - (y1 - y0) * (px - x0);
    return t >= 0 && cross >= 0;
  }

  function drawYoYo(cx, cy, spin) {
    const fill = new Uint8Array(TOTAL);
    const rx = 31, ry = 32;
    // Back half of yo-yo showing classic grooved 3/4 rim thickness
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const u = (dx - 8) / rx, v = dy / ry;
        if (u * u + v * v <= 1) {
          const ndl = clamp(-0.4 * u - 0.5 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)), 0, 1);
          const c = bay(cx + dx, cy + dy) < (0.06 + ndl * 0.25) ? 2 : 1;
          put(fill, cx + dx, cy + dy, c);
        }
      }
    }
    // Deep recessed groove band separating back & front shells
    for (let dy = -ry + 2; dy <= ry - 2; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const u = (dx - 4) / (rx - 1.5), v = dy / (ry - 1.5);
        if (u * u + v * v <= 1 && Math.hypot((dx - 4) / (rx - 4), dy / (ry - 4)) > 0.85) {
          put(fill, cx + dx, cy + dy, 1);
        }
      }
    }
    // Front main glossy engraved red shell with crisp rotating white 5-point star!
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const u = (dx + 3) / rx, v = dy / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const d = Math.sqrt(d2);
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const ndl = clamp(-0.52 * u - 0.56 * v + 0.65 * z, 0, 1);

        // Star emblem centered slightly left
        const star = inStar(dx + 3, dy, 16.5, 7.2, spin);
        const starRim = inStar(dx + 3, dy, 19.2, 8.6, spin);
        let c = 1;
        if (star) {
          c = 2; // bold pure white nostalgic star!
          if (Math.hypot(dx + 3, dy) < 2.8) c = 1; // tiny axle center pin
        } else if (starRim) {
          c = 1; // crisp ink border around white star
        } else {
          // Deep glossy red painted wood tone mapped cleanly to rich 1-bit ink halftone
          let light = 0.08 + Math.pow(ndl, 1.35) * 0.62;
          // Raised concentric outer rim groove
          if (d > 0.84 && d < 0.91) light = 0.04;
          else if (d > 0.91 && u < 0.25 && v < 0.35) light = 0.86;
          // Glossy upper-left curved specular sheen slash
          const gx = (u + 0.44) / 0.24, gy = (v + 0.44) / 0.3;
          if (gx * gx + gy * gy < 1 && d < 0.82) light = 0.98;
          // Fine diagonal woodcut hatch in deep lower-right shadow
          if (ndl < 0.32 && ((dx - dy + 100) % 3 === 0)) light -= 0.16;
          c = bay(cx + dx, cy + dy) < clamp(light, 0.04, 0.97) ? 2 : 1;
        }
        put(fill, cx + dx, cy + dy, c);
      }
    }
    outlineLayer(fill, buf, 2.8, cx - rx - 6, cy - ry - 6, cx + rx + 14, cy + ry + 6);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Start at lowered sleeping/mid-drop position on frame 0 so the braided string shows crisply on thumbnails!
    const ff = (f + 16) % 48;
    let yy = 58;
    if (ff < 18) {
      const t = ff / 18;
      yy = 58 + 50 * (t * t);
    } else if (ff < 30) {
      yy = 108 + Math.sin((ff - 18) * 1.4) * 1.5;
    } else {
      const t = (ff - 30) / 18;
      yy = 108 - 50 * (1 - Math.pow(1 - t, 2));
    }
    const cx = 77;
    const cy = Math.round(yy);
    const spin = (f / 12) * Math.PI * 2;

    // Braided white cotton string with crisp black outline from finger loop (77, 15) down to axle!
    const strFill = new Uint8Array(TOTAL);
    // Finger loop ring at top
    for (let a = 0; a < 36; a++) {
      const th = (a / 36) * Math.PI * 2;
      thickLine(strFill, cx + Math.cos(th) * 6.5, 15 + Math.sin(th) * 5.2, cx + Math.cos(th) * 6.5, 15 + Math.sin(th) * 5.2, 1.5, 2);
    }
    // Slight dynamic sway on unwinding string
    const segs = 20;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs;
      const sway = (ff >= 18 && ff < 30) ? 2.2 : 1.0;
      const x0 = cx + Math.sin(t0 * Math.PI * 2 + f * 0.45) * Math.sin(t0 * Math.PI) * sway;
      const y0 = 20 + t0 * (cy - 20);
      const x1 = cx + Math.sin(t1 * Math.PI * 2 + f * 0.45) * Math.sin(t1 * Math.PI) * sway;
      const y1 = 20 + t1 * (cy - 20);
      thickLine(strFill, x0, y0, x1, y1, 1.6, 2);
    }
    outlineLayer(strFill, buf, 1.8, cx - 16, 6, cx + 16, cy + 4);

    drawYoYo(cx, cy, spin);

    // Energetic vertical motion lines during fast zip drop/return
    if (ff > 4 && ff < 18) {
      thickLine(buf, cx - 42, cy - 28, cx - 42, cy - 6, 1.3, 1);
      thickLine(buf, cx + 44, cy - 22, cx + 44, cy - 2, 1.3, 1);
    } else if (ff >= 30 && ff < 44) {
      thickLine(buf, cx - 42, cy + 6, cx - 42, cy + 28, 1.3, 1);
      thickLine(buf, cx + 44, cy + 4, cx + 44, cy + 24, 1.3, 1);
    } else if (ff >= 18 && ff < 30) {
      // Twin curved spin blur arcs during sleep!
      for (const side of [-1, 1]) {
        for (let i = 0; i < 12; i++) {
          const a = (i / 11) * 1.1 - 0.55 + (side === -1 ? Math.PI : 0);
          put(buf, Math.round(cx + Math.cos(a) * 41), Math.round(cy + Math.sin(a) * 41), 1);
          put(buf, Math.round(cx + Math.cos(a) * 42), Math.round(cy + Math.sin(a) * 42), 1);
        }
      }
      sparkle(cx - 38, cy - 30, 5);
    }

    // Crisp rim glint sparkle
    const s = Math.round(5 * Math.max(0, Math.sin((f / 24) * Math.PI * 2)));
    if (s >= 2) sparkle(cx + 34, cy - 24, s);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_yoyo_red_mono;
},
function(){
const toy_kendama_wood_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const kenLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r, x0, y0, x1, y1) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.25;
    const xa = Math.max(3, (x0 === undefined ? 3 : x0) | 0);
    const ya = Math.max(3, (y0 === undefined ? 3 : y0) | 0);
    const xb = Math.min(N - 4, (x1 === undefined ? N - 4 : x1) | 0);
    const yb = Math.min(N - 4, (y1 === undefined ? N - 4 : y1) | 0);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Lathe-turned Japanese ken handle centered at x=86
  const KX = 86;
  function kenHW(y) {
    if (y < 14 || y > 142) return 0;
    if (y < 42) { // tapered spike (kensaki)
      const t = (y - 14) / 28;
      return 1.6 + t * 5.8;
    }
    if (y < 66) return 7.8; // under sarado collar
    if (y < 84) {
      const t = (y - 66) / 18;
      return 7.8 + Math.sin(t * Math.PI * 0.5) * 4.2;
    }
    if (y < 93) { // flared grip ring (slip stop)
      const t = (y - 84) / 9;
      return 12 + Math.sin(t * Math.PI) * 5.5;
    }
    if (y < 126) { // ergonomic tapered body
      const t = (y - 93) / 33;
      return 12 + Math.sin(t * Math.PI * 0.7) * 5.2;
    }
    // Base cup (chuzara) flare
    const t = (y - 126) / 16;
    return 15 + Math.sin(t * Math.PI * 0.65) * 5.5;
  }

  (function bakeKen() {
    const fill = new Uint8Array(TOTAL);
    // Horizontal crosspiece (sarado): x from 46 (big cup left) to 122 (small cup right)
    for (let x = 44; x <= 122; x++) {
      const u = (x - 86) / 38;
      // Cup shapes bulge wider at outer tips!
      let hh = 9.5;
      if (x < 60) hh = 15 - (x - 44) * 0.28; // Big cup (ozara) on left!
      else if (x > 106) hh = 13.5 - (122 - x) * 0.28; // Small cup (kozara) on right!
      else hh = 8.5 + (1 - Math.abs(u)) * 3.8;
      const cy = 53 + (u * u) * 1.2;
      for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++) {
        const v = (y - cy) / hh;
        // Flowing woodgrain ink lines along horizontal lathe piece!
        const grain = Math.sin(y * 0.65 + Math.sin(x * 0.08) * 1.8) > 0.72;
        let light = 0.76 - v * 0.28;
        if (Math.abs(v) > 0.75) light -= 0.18;
        if (grain) light -= 0.35;
        // Recessed concave cup interiors facing left & right
        if (x < 48 || x > 118) light = 0.3;
        put(fill, x, y, bay(x, y) < clamp(light, 0.12, 0.96) ? 2 : 1);
      }
      // Crisp rim rings on cups
      if (x === 58 || x === 108) {
        for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++) put(fill, x, y, 1);
      }
    }
    // Vertical lathe-turned ken body on top of crosspiece seam
    for (let y = 14; y <= 142; y++) {
      const hw = kenHW(y);
      for (let x = Math.floor(KX - hw); x <= Math.ceil(KX + hw); x++) {
        const u = (x - KX) / Math.max(1, hw); // -1..1
        // Rich vertical wood grain lines following lathe contour!
        const grain = Math.sin(u * 9.5 + Math.sin(y * 0.09) * 1.6) > 0.78;
        let light = 0.78 - u * 0.34;
        if (u > 0.35) light -= 0.22;
        if (u < -0.2 && u > -0.7) light = 0.94;
        if (grain) light -= 0.42;
        // Crisp horizontal turning collar rings
        if (Math.abs(y - 42) < 1 || Math.abs(y - 84) < 1 || Math.abs(y - 93) < 1 || Math.abs(y - 126) < 1) light = 0.08;
        // Slight underside shadow below sarado crosspiece
        if (y > 62 && y < 68) light -= 0.25;
        put(fill, x, y, bay(x, y) < clamp(light, 0.1, 0.97) ? 2 : 1);
      }
    }
    // String anchor hole on sarado side
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 4) put(fill, 72 + dx, 55 + dy, 1);
    }
    outlineLayer(fill, kenLayer, 2.8);
  })();

  function drawTama(cx, cy) {
    const r = 19;
    const fill = new Uint8Array(TOTAL);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const u = dx / r, v = dy / r, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const ndl = clamp(-0.52 * u - 0.54 * v + 0.66 * z, 0, 1);
        // Glossy engraved dark red ball (tama)
        let light = 0.06 + Math.pow(ndl, 1.3) * 0.65;
        // Crisp bright curved glossy highlight spot on upper-left
        if (Math.hypot(u + 0.36, v + 0.38) < 0.28) light = 0.99;
        // Secondary subtle rim highlight bottom-right
        if (Math.hypot(u, v) > 0.78 && u > 0.25 && v > 0.25) light = 0.72;
        // Bottom string hole ring (black eye)
        if (Math.hypot(u, v - 0.72) < 0.24) light = 0.0;
        put(fill, Math.round(cx + dx), Math.round(cy + dy), bay(cx + dx, cy + dy) < clamp(light, 0.02, 0.98) ? 2 : 1);
      }
    }
    outlineLayer(fill, buf, 2.6, cx - r - 4, cy - r - 4, cx + r + 4, cy + r + 4);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(kenLayer);

    // Ball starts hanging low-left (41, 102), pops cleanly up in an arc to land right on big left cup (48, 35)!!
    let tx = 41, ty = 102;
    let slack = 18;
    if (f >= 4 && f < 20) {
      const t = (f - 4) / 16;
      const e = ease(t);
      tx = 41 - Math.sin(t * Math.PI) * 14 + e * 7;
      ty = 102 - e * 67 - Math.sin(t * Math.PI) * 12;
      slack = 18 - Math.sin(t * Math.PI) * 12;
    } else if (f >= 20 && f < 32) {
      const b = f - 20;
      tx = 48;
      ty = 35 + (b < 4 ? Math.sin(b / 4 * Math.PI) * 2.5 : 0);
      slack = 10;
    } else if (f >= 32 && f < 46) {
      const t = (f - 32) / 14;
      const e = ease(t);
      tx = 48 - Math.sin(t * Math.PI) * 12 - e * 7;
      ty = 35 + e * 67;
      slack = 10 + e * 8;
    }

    // Draw natural catenary black-outlined white cotton string from anchor (72, 55) to ball!
    const ax = 72, ay = 55;
    const strFill = new Uint8Array(TOTAL);
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = ax + (tx - ax) * t - Math.sin(t * Math.PI) * (slack * 0.6);
      const sy = ay + (ty - ay) * t + Math.sin(t * Math.PI) * slack;
      thickLine(strFill, sx, sy, sx, sy, 1.4, 2);
    }
    outlineLayer(strFill, buf, 1.5, 16, 20, 84, 130);

    drawTama(Math.round(tx), Math.round(ty));

    // Cheerful crisp landing sparkles right when red ball lands neatly on big cup!
    if (f >= 20 && f < 30) {
      const r = Math.round(6 * Math.sin(((f - 20) / 10) * Math.PI));
      sparkle(28, 22, r);
      sparkle(68, 20, Math.round(r * 0.8));
    }
    const g = Math.round(4 * Math.max(0, Math.sin((f / 24) * Math.PI * 2)));
    if (g >= 2) sparkle(98, 22, g);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_kendama_wood_mono;
},
function(){
const toy_toy_drum_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const drumLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r, x0, y0, x1, y1) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.25;
    const xa = Math.max(3, (x0 === undefined ? 3 : x0) | 0);
    const ya = Math.max(3, (y0 === undefined ? 3 : y0) | 0);
    const xb = Math.min(N - 4, (x1 === undefined ? N - 4 : x1) | 0);
    const yb = Math.min(N - 4, (y1 === undefined ? N - 4 : y1) | 0);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  const CX = 78, RX = 52, RY = 21, TOP_Y = 67, BOT_Y = 121;

  (function bakeDrum() {
    const fill = new Uint8Array(TOTAL);
    // Cylindrical drum shell wrapped with classic retro red/yellow zig-zag chevron triangles!
    for (let x = CX - RX; x <= CX + RX; x++) {
      const u = (x - CX) / RX; // -1..1
      const yCurve = Math.sqrt(Math.max(0, 1 - u * u)) * RY;
      const yTop = TOP_Y + yCurve;
      const yBot = BOT_Y + yCurve;
      const cylAngle = Math.asin(clamp(u, -1, 1)); // wraps pattern cleanly around cylinder!
      for (let y = Math.floor(yTop); y <= Math.ceil(yBot); y++) {
        const v = (y - yTop) / Math.max(1, yBot - yTop); // 0=top rim, 1=bottom rim
        // Top & bottom metallic rolled rim hoops
        if (v < 0.14 || v > 0.86) {
          let light = 0.72 - u * 0.35;
          if (u < -0.25 && u > -0.68) light = 0.96;
          if (Math.abs(v - 0.14) < 0.03 || Math.abs(v - 0.86) < 0.03) light = 0.05;
          put(fill, x, y, bay(x, y) < clamp(light, 0.06, 0.98) ? 2 : 1);
          continue;
        }
        // Bold zig-zag chevron sawtooth pattern (3 teeth wrapping front arc)
        const s = (cylAngle + Math.PI * 0.5) / Math.PI * 4; // 0..4
        const zig = Math.abs((s % 1) - 0.5) * 2; // 0..1 triangle wave
        const vBody = (v - 0.14) / 0.72;
        const isDarkTri = vBody < zig; // top alternating red triangles vs lower light yellow!
        let c = 2;
        if (Math.abs(vBody - zig) < 0.06) {
          c = 1; // crisp black dividing zig-zag seam
        } else if (isDarkTri) {
          // Engraved dark red triangle with crisp shading toward right flank
          let light = 0.38 - u * 0.24;
          if (u < -0.35 && u > -0.65) light = 0.82; // tin specular streak!
          if ((x + y) % 3 === 0 && u > 0.1) light -= 0.14;
          c = bay(x, y) < clamp(light, 0.06, 0.92) ? 2 : 1;
        } else {
          // Airy light yellow->white triangle with subtle stipple shading right side
          let light = 0.96 - Math.max(0, u - 0.1) * 0.42;
          c = bay(x, y) < clamp(light, 0.52, 0.99) ? 2 : 1;
        }
        put(fill, x, y, c);
      }
      // Diagonal tension cords & tuning lug beads wrapping around the tin drum
      const cordS = (cylAngle + Math.PI * 0.5) / Math.PI * 4;
      const dLug = Math.min(cordS % 1, 1 - (cordS % 1));
      if (dLug < 0.05) {
        put(fill, x, Math.round(yTop + 4), 1);
        put(fill, x, Math.round(yBot - 4), 1);
      }
    }

    // Top crisp elliptical white calfskin drumhead
    for (let y = TOP_Y - RY; y <= TOP_Y + RY; y++) {
      for (let x = CX - RX; x <= CX + RX; x++) {
        const u = (x - CX) / RX, v = (y - TOP_Y) / RY;
        const d = Math.hypot(u, v);
        if (d > 1) continue;
        // Thin gleaming metallic outer hoop rim
        if (d > 0.88) {
          let light = 0.72 - u * 0.28 - v * 0.18;
          if (d > 0.95) light = 0.05;
          put(fill, x, y, bay(x, y) < clamp(light, 0.06, 0.97) ? 2 : 1);
        } else if (d > 0.82) {
          put(fill, x, y, 1); // inner hoop groove
        } else {
          // Crisp pure white drum skin with subtle shading only on outer edge arc
          const shade = d > 0.68 && (u + v > 0.2) ? (d - 0.68) * 1.4 : 0;
          put(fill, x, y, bay(x, y) < shade ? 1 : 2);
        }
      }
    }
    outlineLayer(fill, drumLayer, 2.8);
  })();

  function drawMallet(tipX, tipY, endX, endY) {
    const fill = new Uint8Array(TOTAL);
    // Dark engraved painted handle shaft
    thickLine(fill, endX, endY, tipX, tipY, 3.0, 1);
    thickLine(fill, endX, endY - 0.8, tipX, tipY - 0.8, 1.0, 2);
    // Plump pure-white rounded mallet tip ball!
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.8) {
        const c = (dx > 2 && dy > 2 && bay(tipX + dx, tipY + dy) < 0.48) ? 1 : 2;
        put(fill, Math.round(tipX + dx), Math.round(tipY + dy), c);
      }
    }
    outlineLayer(fill, buf, 2.2, Math.min(tipX, endX) - 12, Math.min(tipY, endY) - 12, Math.max(tipX, endX) + 12, Math.max(tipY, endY) + 12);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // 4 alternating cheerful taps per 48f loop (left at 6 & 30, right at 18 & 42)
    function strikeAmt(hitFrame) {
      let d = (f - hitFrame + 48) % 48;
      if (d > 24) d -= 48;
      if (d < -5 || d > 8) return 0;
      if (d <= 0) return 1 - Math.abs(d) / 5;
      return Math.max(0, 1 - d / 8);
    }
    const hitL = Math.max(strikeAmt(6), strikeAmt(30));
    const hitR = Math.max(strikeAmt(18), strikeAmt(42));
    const bounce = Math.round(Math.max(hitL, hitR) * 2.5);

    // Soft ground shadow oval
    for (let y = 136; y <= 146; y++) for (let x = 28; x <= 128; x++) {
      if (Math.hypot((x - CX) / 50, (y - 141) / 5) <= 1 && ((x + y) & 1) === 0) put(buf, x, y, 1);
    }

    // Blit drum with crisp tap bounce!
    for (let i = 0; i < TOTAL; i++) {
      if (!drumLayer[i]) continue;
      const y = ((i / N) | 0) + bounce;
      const x = i % N;
      if (y >= 3 && y < N - 3) buf[y * N + x] = drumLayer[i];
    }

    // Expanding concentric oval ripple vibration rings right on the drumhead on each tap!
    for (const [hf, sx, sy] of [[6, 63, 68], [18, 93, 66], [30, 63, 68], [42, 93, 66]]) {
      const age = (f - hf + 48) % 48;
      if (age >= 0 && age < 10) {
        const rr = 5 + age * 2.2;
        for (let a = 0; a < 36; a++) {
          const th = (a / 36) * Math.PI * 2;
          const rx = Math.round(sx + Math.cos(th) * rr);
          const ry = Math.round(sy + bounce + Math.sin(th) * rr * 0.42);
          if (Math.hypot((rx - CX) / (RX - 10), (ry - TOP_Y - bounce) / (RY - 4)) <= 1) {
            put(buf, rx, ry, 1);
          }
        }
      }
    }

    // Left mallet swinging briskly down onto drumhead
    const tipLX = 63, tipLY = Math.round(67 - (1 - hitL) * 28 + bounce);
    const endLX = 28, endLY = Math.round(28 - (1 - hitL) * 6);
    drawMallet(tipLX, tipLY, endLX, endLY);

    // Right mallet swinging briskly down onto drumhead
    const tipRX = 93, tipRY = Math.round(65 - (1 - hitR) * 28 + bounce);
    const endRX = 128, endRY = Math.round(26 - (1 - hitR) * 6);
    drawMallet(tipRX, tipRY, endRX, endRY);

    // Crisp comic impact bursts right above each struck mallet head!
    if (hitL > 0.72) {
      thickLine(buf, 54, 52 + bounce, 47, 44 + bounce, 1.2, 1);
      thickLine(buf, 62, 47 + bounce, 60, 38 + bounce, 1.2, 1);
    }
    if (hitR > 0.72) {
      thickLine(buf, 102, 50 + bounce, 109, 42 + bounce, 1.2, 1);
      thickLine(buf, 94, 46 + bounce, 96, 37 + bounce, 1.2, 1);
    }

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_toy_drum_mono;
},
function(){
const toy_duck_pull_toy_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const bodyLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r, x0, y0, x1, y1) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.25;
    const xa = Math.max(3, (x0 === undefined ? 3 : x0) | 0);
    const ya = Math.max(3, (y0 === undefined ? 3 : y0) | 0);
    const xb = Math.min(N - 4, (x1 === undefined ? N - 4 : x1) | 0);
    const yb = Math.min(N - 4, (y1 === undefined ? N - 4 : y1) | 0);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Bake static wooden base platform + plump painted wooden duck torso + scalloped wing + tail
  (function bakeBaseAndDuck() {
    const fill = new Uint8Array(TOTAL);
    // Plump painted yellow wooden duck body facing right
    for (let y = 62; y <= 116; y++) {
      for (let x = 22; x <= 104; x++) {
        const dBody = Math.hypot((x - 62) / 35, (y - 90) / 21.5);
        // Cute upturned wooden tail flick on left!
        const dTail = Math.hypot((x - 32) / 14, (y - 77 + (x - 32) * 0.45) / 10);
        if (dBody > 1 && dTail > 1) continue;
        const v = (y - 68) / 44;
        const u = (x - 62) / 36;
        // Sunny bright painted yellow wood -> airy very light Bayer tone with soft lower shade
        let light = 0.94 - Math.max(0, v - 0.55) * 0.65 - Math.max(0, u - 0.3) * 0.16;
        if (dBody < 0.8 && v > 0.65 && ((x + y) & 3) === 0) light -= 0.18;
        put(fill, x, y, bay(x, y) < clamp(light, 0.38, 0.99) ? 2 : 1);
      }
    }
    // Layered carved wooden wing contour with feather scallops
    const wing = new Uint8Array(TOTAL);
    for (let y = 78; y <= 104; y++) {
      for (let x = 39; x <= 78; x++) {
        const u = (x - 58) / 19, v = (y - 91) / 11;
        const d = Math.hypot(u, v);
        if (d <= 1 && y < 98 + Math.sin((x - 42) * 0.45) * 2) {
          let light = 0.88 - Math.max(0, v) * 0.35;
          if (d > 0.84) light = 0.08; // crisp carved wing line!
          put(wing, x, y, bay(x, y) < light ? 2 : 1);
        }
      }
    }
    for (let i = 0; i < TOTAL; i++) if (wing[i]) fill[i] = wing[i];

    // Sturdy beveled rectangular wooden wheeled base board
    for (let y = 109; y <= 122; y++) {
      for (let x = 24; x <= 106; x++) {
        const v = (y - 109) / 13;
        let light = v < 0.32 ? 0.9 : (v < 0.72 ? 0.58 : 0.32);
        if (y === 113 || x === 24 || x === 106) light = 0.08;
        if (((x * 3 + y) % 19 === 0) && v > 0.35) light -= 0.25; // woodgrain fleck
        put(fill, x, y, bay(x, y) < light ? 2 : 1);
      }
    }
    outlineLayer(fill, bodyLayer, 2.7);
  })();

  // Draw bobbing duck neck + charming rounded head + sculpted beak + bright eye
  function drawHead(tilt, bobY) {
    const fill = new Uint8Array(TOTAL);
    const hx = 85 + Math.round(tilt * 3), hy = 53 + bobY;
    // Neck connecting body (76, 86) up to head
    thickLine(fill, 78, 86, hx - 4, hy + 8, 15.5, 2);
    // Crisp duck head sphere
    for (let dy = -21; dy <= 21; dy++) for (let dx = -21; dx <= 21; dx++) {
      const d = Math.hypot(dx / 19.5, dy / 19);
      if (d > 1) continue;
      const light = 0.96 - Math.max(0, dy / 19 - 0.35) * 0.45;
      put(fill, hx + dx, hy + dy, bay(hx + dx, hy + dy) < light ? 2 : 1);
    }
    // Cute curved duck tuft crest on crown
    thickLine(fill, hx - 5, hy - 18, hx - 12, hy - 25, 3.2, 2);
    // Sculpted darker engraved painted orange duck bill/beak!
    for (let dy = -7; dy <= 8; dy++) for (let dx = 0; dx <= 20; dx++) {
      const u = dx / 19, v = (dy - 1) / (6.5 * (1 - u * 0.45));
      if (Math.hypot(u - 0.1, v) <= 0.98) {
        let light = 0.48 - v * 0.25;
        if (Math.abs(dy - 1) < 1.1 && dx > 4) light = 0.05; // smiling beak split line!
        put(fill, hx + 14 + dx, hy + 3 + dy, bay(hx + dx, hy + dy) < light ? 2 : 1);
      }
    }
    // Glossy button eye + white highlight + cheek hatch
    for (let dy = -5; dy <= 5; dy++) for (let dx = -4; dx <= 4; dx++) {
      if ((dx * dx) / 14 + (dy * dy) / 20 <= 1) put(fill, hx + 5 + dx, hy - 4 + dy, 1);
    }
    put(fill, hx + 4, hy - 6, 2); put(fill, hx + 3, hy - 5, 2);
    // Rosy cheek hatch marks
    thickLine(fill, hx - 2, hy + 4, hx, hy + 2, 0.7, 1);
    thickLine(fill, hx + 3, hy + 4, hx + 5, hy + 2, 0.7, 1);
    const hDst = new Uint8Array(TOTAL);
    outlineLayer(fill, hDst, 2.7, hx - 28, hy - 32, hx + 42, 106);
    // Blend lower neck seam smoothly into duck chest so there's no harsh horizontal cut line!
    for (let y = 78; y <= 106; y++) {
      for (let x = 60; x <= 96; x++) {
        const i = y * N + x;
        if (hDst[i] === 1 && y > 86 && buf[i] === 2) continue;
        if (hDst[i]) buf[i] = hDst[i];
      }
    }
    for (let y = Math.max(3, hy - 32); y < 78; y++) {
      for (let x = Math.max(3, hx - 28); x <= Math.min(N - 4, hx + 42); x++) {
        const i = y * N + x;
        if (hDst[i]) buf[i] = hDst[i];
      }
    }
    for (let y = 78; y <= 106; y++) {
      for (let x = Math.max(3, hx - 28); x < 60; x++) {
        if (hDst[y * N + x]) buf[y * N + x] = hDst[y * N + x];
      }
      for (let x = 97; x <= Math.min(N - 4, hx + 42); x++) {
        if (hDst[y * N + x]) buf[y * N + x] = hDst[y * N + x];
      }
    }
  }

  // Draw red painted wooden wheels (dark engraved with white center axle + spinning spoke dots!)
  function drawWheel(cx, cy, r, spin, isBack) {
    const fill = new Uint8Array(TOTAL);
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
      const d = Math.hypot(dx, dy) / r;
      if (d > 1) continue;
      if (isBack) {
        put(fill, cx + dx, cy + dy, bay(cx + dx, cy + dy) < 0.22 ? 2 : 1);
      } else {
        let light = 0.34 - (dx + dy) / (r * 3.5);
        if (d > 0.84) light = 0.06;
        if (d < 0.32) light = 0.96; // white center wooden hub cap
        else if (d < 0.42) light = 0.05;
        else {
          // 4 spinning spoke rivets rotating cleanly around wheel!
          const a = Math.atan2(dy, dx) - spin;
          if (Math.abs(Math.sin(a * 2)) < 0.22 && d > 0.48 && d < 0.78) light = 0.94;
        }
        put(fill, cx + dx, cy + dy, bay(cx + dx, cy + dy) < clamp(light, 0.05, 0.97) ? 2 : 1);
      }
    }
    outlineLayer(fill, buf, 2.2, cx - ri - 4, cy - ri - 4, cx + ri + 4, cy + ri + 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const bobY = Math.round(Math.sin(ph * 2) * 3.5);
    const tilt = Math.sin(ph * 2 + 0.5);
    const spin = (f / 24) * Math.PI * 2;

    // Ground soft rolling shadow line beneath wheels
    for (let x = 26; x <= 106; x++) {
      if ((x & 1) === 0) { put(buf, x, 138, 1); put(buf, x, 139, 1); }
    }

    // Back offset wheels behind base for real 3D 4-wheel toy depth!
    drawWheel(35, 122, 11, spin, true);
    drawWheel(83, 122, 11, spin, true);

    // Trailing braided red pull string & wooden knob bead on right!
    const strFill = new Uint8Array(TOTAL);
    const knobX = 136, knobY = Math.round(108 + Math.sin(ph * 2) * 3.5);
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const sx = 104 + (knobX - 104) * t;
      const sy = 114 + (knobY - 114) * t + Math.sin(t * Math.PI) * 5;
      thickLine(strFill, sx, sy, sx, sy, 1.35, 2);
    }
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 23) put(strFill, knobX + dx, knobY + dy, bay(dx + 8, dy + 8) < (dx < 0 && dy < 0 ? 0.9 : 0.35) ? 2 : 1);
    }
    outlineLayer(strFill, buf, 1.9, 100, 96, 146, 130);

    // Static body & base platform
    for (let i = 0; i < TOTAL; i++) if (bodyLayer[i]) buf[i] = bodyLayer[i];

    // Cheerfully bobbing duck head & neck!
    drawHead(tilt, bobY);

    // Prominent spinning front wheels
    drawWheel(46, 125, 13, spin, false);
    drawWheel(94, 125, 13, spin, false);

    // Playful tiny trailing motion ticks behind rear wheel
    const dash = (f * 2) % 10;
    thickLine(buf, 14 - (dash % 4), 120, 22 - (dash % 4), 120, 1.1, 1);
    thickLine(buf, 18 - (dash % 4), 128, 25 - (dash % 4), 128, 1.1, 1);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_duck_pull_toy_mono;
},
function(){
const toy_bubble_wand_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r, x0, y0, x1, y1) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.25;
    const xa = Math.max(3, (x0 === undefined ? 3 : x0) | 0);
    const ya = Math.max(3, (y0 === undefined ? 3 : y0) | 0);
    const xb = Math.min(N - 4, (x1 === undefined ? N - 4 : x1) | 0);
    const yb = Math.min(N - 4, (y1 === undefined ? N - 4 : y1) | 0);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Distance to a 5-pointed rounded star ring for the pink bubble wand head!
  function starRadius(angle, rOuter, rInner) {
    const step = Math.PI / 5;
    let m = ((angle % (step * 2)) + step * 2) % (step * 2);
    if (m > step) m = step * 2 - m;
    const t = m / step;
    const k = 0.5 - 0.5 * Math.cos(t * Math.PI);
    return rOuter + (rInner - rOuter) * k;
  }

  function drawWand(sway) {
    const fill = new Uint8Array(TOTAL);
    const sx = 64 + Math.round(sway * 2), sy = 76 + Math.round(Math.abs(sway) * 1.5);
    const hx = 28, hy = 132;

    // Spiraled fluted pastel->light-hatched handle shaft
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = hx + (sx - hx) * t;
      const y = hy + (sy - hy) * t;
      const r = 6.2 - t * 1.6;
      const stripe = Math.sin(t * Math.PI * 8) > 0.2;
      thickLine(fill, x, y, x, y, r, stripe ? 2 : 1);
      if (!stripe && bay(Math.round(x), Math.round(y)) < 0.55) put(fill, Math.round(x), Math.round(y), 2);
    }
    // Crisp light edge glint along top-left flank of handle
    thickLine(fill, hx - 2.5, hy - 2.5, sx - 2, sy - 2, 1.3, 2);

    // Finial rounded bead knob at handle end
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      if (dx * dx + dy * dy <= 52) {
        put(fill, hx + dx, hy + dy, bay(hx + dx, hy + dy) < (dx < 0 && dy < 0 ? 0.94 : 0.45) ? 2 : 1);
      }
    }

    // Star-shaped bubble ring frame (hollow inside with shimmering thin soap film!)
    const rot = -0.35 + sway * 0.08;
    for (let y = sy - 30; y <= sy + 30; y++) {
      for (let x = sx - 30; x <= sx + 30; x++) {
        const dx = x - sx, dy = y - sy;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) - rot;
        const target = starRadius(a, 25.5, 11.5);
        if (Math.abs(r - target) <= 4.1) {
          // Pink->delicate engraved light halftone frame with crisp white outer highlight
          const innerShade = (r > target && dx < 4) ? 0.92 : 0.48;
          put(fill, x, y, bay(x, y) < innerShade ? 2 : 1);
          if (Math.abs(r - target) > 3.1) put(fill, x, y, 1);
        } else if (r < target - 4.1) {
          // Delicate translucent shimmering soap film diagonal band inside ring
          const band = Math.abs((dx + dy) * 0.14 - Math.sin(sway * 2) * 1.4);
          if (band < 0.7 && bay(x, y) < 0.25) put(fill, x, y, 1);
        }
      }
    }
    outlineLayer(fill, buf, 2.3, 14, 42, 102, 146);
  }

  // Airy crisp glass-like 1-bit soap bubble with iridescent Bayer shimmer arc & twin specular highlights
  function drawBubble(cx, cy, r, wobble) {
    if (r < 3) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    const rx = r * (1 + wobble), ry = r * (1 - wobble);
    const ri = Math.ceil(Math.max(rx, ry) + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const u = dx / rx, v = dy / ry;
        const d = Math.hypot(u, v);
        if (d > 1.07) continue;
        const px = x0 + dx, py = y0 + dy;
        if (d >= 0.90) {
          put(buf, px, py, 1); // razor-crisp ink bubble rim
        } else if (d >= 0.70 && u + v > 0.28) {
          // Rich iridescent soap-film crescent curving along lower-right inside edge!
          put(buf, px, py, bay(px, py) < (0.34 + (d - 0.70) * 1.8) ? 1 : 2);
        } else if (d >= 0.56 && d < 0.72 && u + v > 0.35 && ((px + py) & 2) === 0) {
          put(buf, px, py, 1);
        } else if (Math.hypot(u + 0.42, v + 0.38) < 0.28 && d < 0.78) {
          // Crisp gleaming upper-left curved white specular spot!
          put(buf, px, py, 2);
        } else if (d > 0.80 && u < 0 && v < 0) {
          put(buf, px, py, 2);
        } else if (buf[py * N + px] === 0 && d < 0.90) {
          // Airy pure white highlight sheen with delicate glassy rim speckles
          put(buf, px, py, 2);
        }
      }
    }
    // Signature dark tiny crescent accent bordering the crisp upper-left glossy spot
    for (let a = 195; a <= 255; a += 6) {
      const th = (a * Math.PI) / 180;
      const sx = Math.round(cx + Math.cos(th) * rx * 0.56);
      const sy = Math.round(cy + Math.sin(th) * ry * 0.56);
      put(buf, sx, sy, 2);
    }
    for (let a = 205; a <= 245; a += 12) {
      const th = (a * Math.PI) / 180;
      const sx = Math.round(cx + Math.cos(th) * rx * 0.42);
      const sy = Math.round(cy + Math.sin(th) * ry * 0.42);
      put(buf, sx, sy, 1);
    }
  }

  function popBurst(cx, cy, r) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      thickLine(buf, x0 + Math.cos(a) * (r * 0.6), y0 + Math.sin(a) * (r * 0.6),
        x0 + Math.cos(a) * (r * 1.15), y0 + Math.sin(a) * (r * 1.15), 1.0, 1);
    }
  }

  // 4 staggered floating soap bubbles cycling seamlessly across 48 frames
  const streams = [
    { lag: 0, sx: 78, sy: 62, ex: 126, ey: 28, maxR: 18, arc: -8 },
    { lag: 12, sx: 74, sy: 58, ex: 106, ey: 28, maxR: 14, arc: 8 },
    { lag: 24, sx: 80, sy: 66, ex: 130, ey: 60, maxR: 13, arc: -6 },
    { lag: 36, sx: 76, sy: 60, ex: 92, ey: 24, maxR: 11, arc: -10 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.6;

    drawWand(sway);

    for (const s of streams) {
      const t = ((f + s.lag) % 48) / 48;
      if (t < 0.88) {
        const u = t / 0.88;
        const bx = s.sx + (s.ex - s.sx) * u + Math.sin(u * Math.PI * 2) * s.arc * 0.45;
        const by = s.sy + (s.ey - s.sy) * u;
        const rad = s.maxR * Math.min(1, u * 3.0);
        const wob = Math.sin(u * Math.PI * 4) * 0.08;
        drawBubble(bx, by, rad, wob);
      } else {
        // Crisp joyful pop star burst!
        const popT = (t - 0.88) / 0.12;
        if (popT < 0.85) popBurst(s.ex, s.ey, s.maxR * (0.7 + popT * 0.4));
      }
    }

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_bubble_wand_mono;
},
function(){
const toy_paper_airplane_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const planeLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function fillTri(arr, a, b, c, shadeFn) {
    const minY = Math.max(3, Math.floor(Math.min(a[1], b[1], c[1])));
    const maxY = Math.min(N - 4, Math.ceil(Math.max(a[1], b[1], c[1])));
    const pts = [a, b, c];
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < 3; i++) {
        const p = pts[i], q = pts[(i + 1) % 3];
        if ((p[1] <= y && q[1] > y) || (q[1] <= y && p[1] > y)) {
          xs.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((u, v) => u - v);
      const x0 = Math.max(3, Math.ceil(xs[0])), x1 = Math.min(N - 4, Math.floor(xs[1]));
      for (let x = x0; x <= x1; x++) put(arr, x, y, shadeFn(x, y));
    }
  }

  function outlineLayer(src, dst, r, x0, y0, x1, y1) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.25;
    const xa = Math.max(3, (x0 === undefined ? 3 : x0) | 0);
    const ya = Math.max(3, (y0 === undefined ? 3 : y0) | 0);
    const xb = Math.min(N - 4, (x1 === undefined ? N - 4 : x1) | 0);
    const yb = Math.min(N - 4, (y1 === undefined ? N - 4 : y1) | 0);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Architectural origami dart paper airplane soaring toward upper-right!
  (function bakePlane() {
    const fill = new Uint8Array(TOTAL);
    const nose = [139, 25];
    const leftWingTip = [36, 59];
    const topCrease = [68, 76];
    const keelBot = [71, 108];
    const innerEdge = [82, 87];
    const rightWingTip = [104, 113];

    // 1. Deep shaded underside right keel fold (classic 3D paper thickness!)
    fillTri(fill, nose, keelBot, innerEdge, (x, y) => {
      const grad = 0.56 - (y - 45) * 0.004;
      return bay(x, y) < grad ? 1 : 2;
    });

    // 2. Inner shaded V-trough fold connecting left wing to keel
    fillTri(fill, nose, topCrease, keelBot, (x, y) => {
      const stripe = ((x + y * 2) % 5 === 0) ? 0.36 : 0.22;
      return bay(x, y) < stripe ? 1 : 2;
    });

    // 3. Lower-right sunlit underside wing facet (soft pale halftone separating from pure white top wing!)
    fillTri(fill, nose, innerEdge, rightWingTip, (x, y) => {
      const t = (y - 25) / 88;
      return bay(x, y) < (0.04 + t * 0.14) ? 1 : 2;
    });

    // 4. Hero upper-left top wing: ultra crisp pure snowy white paper!
    fillTri(fill, nose, leftWingTip, topCrease, (x, y) => {
      // Barely-there crisp paper fold micro-stipple right along inner crease
      return (x > 64 && y > 68 && bay(x, y) < 0.08) ? 1 : 2;
    });

    // Razor-clean folded paper crease ink lines
    thickLine(fill, nose[0], nose[1], leftWingTip[0], leftWingTip[1], 1.1, 1);
    thickLine(fill, nose[0], nose[1], topCrease[0], topCrease[1], 1.25, 1);
    thickLine(fill, nose[0], nose[1], keelBot[0], keelBot[1], 1.15, 1);
    thickLine(fill, nose[0], nose[1], innerEdge[0], innerEdge[1], 1.25, 1);
    thickLine(fill, nose[0], nose[1], rightWingTip[0], rightWingTip[1], 1.1, 1);
    thickLine(fill, leftWingTip[0], leftWingTip[1], topCrease[0], topCrease[1], 1.1, 1);
    thickLine(fill, topCrease[0], topCrease[1], keelBot[0], keelBot[1], 1.1, 1);
    thickLine(fill, keelBot[0], keelBot[1], innerEdge[0], innerEdge[1], 1.1, 1);
    thickLine(fill, innerEdge[0], innerEdge[1], rightWingTip[0], rightWingTip[1], 1.1, 1);

    outlineLayer(fill, planeLayer, 2.3);
  })();

  // Graceful swirling wind-stream ribbons trailing lower-left behind paper plane
  function drawWindStream(sx, sy, len, phase, thick) {
    const fill = new Uint8Array(TOTAL);
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Smooth curved diagonal slipstream sloping down-left
      const x = sx - t * len;
      const y = sy + t * len * 0.72 + Math.sin(t * Math.PI * 2.2 - phase) * 4.5;
      // Dash gap smoothly travels backward along curve!
      const dash = (t * 2.5 - phase / (Math.PI * 2) + 8) % 1;
      if (dash < 0.72) {
        thickLine(fill, x, y, x, y, thick * (1 - t * 0.35), 2);
      }
    }
    outlineLayer(fill, buf, 1.4, sx - len - 8, sy - 12, sx + 8, sy + Math.ceil(len * 0.72) + 12);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    // Gentle serene floating glide up-down & subtle forward-back drift
    const gx = Math.round(Math.sin(ph) * 2.5);
    const gy = Math.round(Math.sin(ph * 2) * 5.5);

    // Three graceful curved slipstream wind trails representing blue breeze!
    drawWindStream(54 + gx, 74 + gy, 36, ph * 2, 2.2);
    drawWindStream(68 + gx, 94 + gy, 44, ph * 2 + 1.4, 2.6);
    drawWindStream(86 + gx, 112 + gy, 32, ph * 2 + 2.8, 1.9);

    // Blit crisp origami paper plane
    for (let i = 0; i < TOTAL; i++) {
      if (!planeLayer[i]) continue;
      const x = (i % N) + gx;
      const y = ((i / N) | 0) + gy;
      if (x >= 3 && x < N - 3 && y >= 3 && y < N - 3) buf[y * N + x] = planeLayer[i];
    }

    // Crisp glint off sharp paper nose & wing edge
    const s1 = Math.round(6 * Math.max(0, Math.sin(ph * 2)));
    if (s1 >= 2) sparkle(134 + gx, 23 + gy, s1);
    const s2 = Math.round(4 * Math.max(0, Math.sin(ph * 2 + 2.4)));
    if (s2 >= 2) sparkle(62 + gx, 48 + gy, s2);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_paper_airplane_mono;
},
function(){
const play_chess_knight_w_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const baseLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function polyFill(arr, pts, shadeFn) {
    let minY = 999, maxY = -999;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(3, Math.floor(minY)), y1 = Math.min(N - 4, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.ceil(xs[i])), xb = Math.min(N - 4, Math.floor(xs[i + 1]));
        for (let x = xa; x <= xb; x++) put(arr, x, y, shadeFn(x, y));
      }
    }
  }

  function outlineLayer(src, dst, r) {
    const ri = Math.ceil(r);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.25 && src[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  const CX = 78;

  // Lathe-turned stepped Staunton circular ivory pedestal base
  (function bakePedestal() {
    const fill = new Uint8Array(TOTAL);
    for (let y = 104; y <= 141; y++) {
      let hw = 0;
      if (y < 112) hw = 27 + (y - 104) * 0.9; // upper collar lip
      else if (y < 118) hw = 34 - (y - 112) * 0.7; // groove waist
      else if (y < 126) hw = 30 + (y - 118) * 1.4; // broad curved shoulder flare
      else if (y < 136) hw = 41 + Math.sin((y - 126) / 10 * Math.PI) * 3.5; // heavy plinth bulge
      else hw = 42.5 - (y - 136) * 0.8; // bottom rim bevel
      for (let x = Math.floor(CX - hw); x <= Math.ceil(CX + hw); x++) {
        const u = (x - CX) / hw; // -1..1
        // Gleaming ivory white lit cylinder with subtle vertical contour hatching on shaded right!
        let light = 0.96 - Math.max(0, u - 0.14) * 0.68;
        if (u > 0.56 && (y & 1) === 0) light -= 0.18;
        if (u < -0.25 && u > -0.68) light = 0.99; // specular ivory band
        // Crisp turned lathe step groove rings!
        if (y === 112 || y === 118 || y === 126 || y === 136) light = 0.06;
        if (y === 113 || y === 119 || y === 127) light = 0.99; // crisp top bevel highlight on each step
        // Soft curved bottom plinth ellipse edge
        const baseEdge = 139.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.5;
        if (y > baseEdge) continue;
        if (y > baseEdge - 1.8) light = 0.06;
        put(fill, x, y, bay(x, y) < clamp(light, 0.05, 0.99) ? 2 : 1);
      }
    }
    outlineLayer(fill, baseLayer, 2.7);
  })();

  // Noble sculpted Staunton horse head & muscular arched neck (facing left!)
  function renderKnightHead(angle, glintX) {
    const fill = new Uint8Array(TOTAL);
    const pivX = 80, pivY = 104;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    function rot(p) {
      const dx = p[0] - pivX, dy = p[1] - pivY;
      return [pivX + dx * ca - dy * sa, pivY + dx * sa + dy * ca];
    }

    // Main horse silhouette polygon (alert pointed ear, proud arched scalloped mane, muscular neck, jaw, muzzle!)
    const silhouette = [
      [56, 108], // front chest base
      [57, 94],
      [62, 81], // throat curve
      [66, 70],
      [56, 69], // under-jaw tuck
      [48, 72], // lower lip/chin
      [41, 69], // muzzle front bottom
      [37, 63], // nose tip!
      [40, 56], // bridge of nose
      [49, 44], // forehead sloping up
      [55, 34], // brow crest
      [62, 22], // front pointed ear base
      [65, 14], // alert front ear tip!
      [70, 23], // valley between ears
      [75, 15], // rear ear tip!
      [81, 24], // back of poll
      [92, 32], // upper mane crest arch
      [101, 44],
      [108, 60],
      [111, 78],
      [109, 95],
      [102, 108] // back neck base meeting collar
    ].map(rot);

    // Classic engraved marble/ivory shading!
    polyFill(fill, silhouette, (x, y) => {
      const dx = x - pivX, dy = y - pivY;
      const lx = dx * ca + dy * sa + pivX;
      const ly = -dx * sa + dy * ca + pivY;

      // Pure gleaming ivory lit front/upper planes!
      let light = 0.98;
      // Right-back shaded muscular neck flank (mane ridge + lower back curve)
      if (lx > 82 && ly > 28) {
        light -= (lx - 82) * 0.022;
        if (((Math.round(lx * 0.6 + ly) % 3) === 0) && lx > 88) light -= 0.25;
      }
      // Subtle under-jaw chin & throat overhang shadow!
      if (ly > 64 && ly < 84 && lx > 45 && lx < 76) {
        light -= (78 - Math.abs(ly - 72) * 2) * 0.008;
      }
      // Cheekbone sculptural shadow recess
      if (lx > 58 && lx < 78 && ly > 48 && ly < 66) {
        light -= 0.14;
      }
      // Delicate recessed front ear inner shadow
      if (lx > 64 && lx < 72 && ly > 18 && ly < 28) light = 0.55;
      // Diagonal animated gleaming ivory sheen sweep band!
      if (Math.abs((lx - 40) - glintX) < 6 && ly > 22 && ly < 102) light = 1.0;

      return bay(x, y) < clamp(light, 0.16, 0.99) ? 2 : 1;
    });

    // Crisp scalloped engraved horse mane lock grooves running down the arched back neck!
    for (let k = 0; k < 7; k++) {
      const t = k / 6;
      const mx0 = 84 + Math.sin(t * Math.PI * 0.85) * 18;
      const my0 = 32 + t * 62;
      const p0 = rot([mx0, my0]);
      const p1 = rot([mx0 + 9, my0 + 4]);
      const p2 = rot([mx0 + 2, my0 + 9]);
      thickLine(fill, p0[0], p0[1], p1[0], p1[1], 1.15, 1);
      thickLine(fill, p1[0], p1[1], p2[0], p2[1], 1.15, 1);
    }
    // Curved mane ridge dividing line
    for (let k = 0; k < 18; k++) {
      const t = k / 17;
      const p = rot([82 + Math.sin(t * Math.PI * 0.82) * 16, 30 + t * 66]);
      put(fill, Math.round(p[0]), Math.round(p[1]), 1);
      put(fill, Math.round(p[0] + 1), Math.round(p[1]), 1);
    }

    // Crisp Staunton carved horse features: almond eye, brow notch, cheekbone arc, flared nostril & mouth!
    const eye = rot([58, 44]);
    thickLine(fill, eye[0] - 3, eye[1], eye[0] + 3, eye[1] - 1, 1.8, 1);
    put(fill, Math.round(eye[0] - 1), Math.round(eye[1] - 1), 2);
    // Cheekbone sculpted contour arc
    const ch0 = rot([65, 58]), ch1 = rot([72, 54]), ch2 = rot([74, 46]);
    thickLine(fill, ch0[0], ch0[1], ch1[0], ch1[1], 1.0, 1);
    thickLine(fill, ch1[0], ch1[1], ch2[0], ch2[1], 0.9, 1);
    // Flared nostril & firm carved muzzle mouth line
    const nos = rot([44, 60]);
    thickLine(fill, nos[0], nos[1], nos[0] + 2.5, nos[1] + 2, 1.6, 1);
    const m0 = rot([40, 67]), m1 = rot([49, 65]);
    thickLine(fill, m0[0], m0[1], m1[0], m1[1], 1.0, 1);
    // Flowing neck muscle line sweeping down chest
    const n0 = rot([64, 68]), n1 = rot([72, 82]), n2 = rot([68, 100]);
    thickLine(fill, n0[0], n0[1], n1[0], n1[1], 0.95, 1);
    thickLine(fill, n1[0], n1[1], n2[0], n2[1], 0.95, 1);

    // Clear target region for head layer & outline
    const dst = new Uint8Array(TOTAL);
    outlineLayer(fill, dst, 2.7);
    const idx = [], val = [];
    for (let i = 0; i < TOTAL; i++) if (dst[i]) { idx.push(i); val.push(dst[i]); }
    return { idx: Int32Array.from(idx), val: Uint8Array.from(val) };
  }

  // Precompute 12 smooth nodding frames for instant runtime speed
  const headPoses = [];
  for (let k = 0; k < 12; k++) {
    const a = -0.09 * Math.sin((k / 11) * Math.PI * 0.5);
    headPoses.push(renderKnightHead(a, 10 + k * 6));
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Subtle ground contact shadow beneath pedestal base
    for (let y = 136; y <= 146; y++) for (let x = 32; x <= 124; x++) {
      if (Math.hypot((x - CX) / 46, (y - 141) / 4.5) <= 1 && ((x + y) & 1) === 0) put(buf, x, y, 1);
    }

    const ph = (f / 48) * Math.PI * 2;
    const nod = (Math.sin(ph - Math.PI / 2) * 0.5 + 0.5);
    const qi = clamp(Math.round(nod * 11), 0, 11);
    const hp = headPoses[qi];
    for (let i = 0; i < hp.idx.length; i++) buf[hp.idx[i]] = hp.val[i];
    // Composite pedestal collar crisply in front of neck base
    for (let i = 0; i < TOTAL; i++) if (baseLayer[i]) buf[i] = baseLayer[i];

    // Noble ivory gleam sparkles near alert ear and pedestal rim
    const s1 = Math.round(6 * Math.max(0, Math.sin(ph * 2)));
    if (s1 >= 2) sparkle(50, 26, s1);
    const s2 = Math.round(5 * Math.max(0, Math.sin(ph * 2 + 2.5)));
    if (s2 >= 2) sparkle(44, 126, s2);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_chess_knight_w_mono;
},
function(){
const play_poker_chips_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const stackLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function outlineLayer(src, dst, r) {
    const ri = Math.ceil(r);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.25 && src[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Color tone patterns representing red (0), blue (1), green (2) chips in pure 1-bit!
  function chipTone(colorId, x, y, lit) {
    if (colorId === 0) return bay(x, y) < (lit ? 0.34 : 0.14) ? 2 : 1; // Red: rich dark engraved halftone
    if (colorId === 1) return ((x + y) % 3 === 0 || (lit && bay(x, y) < 0.58)) ? 2 : 1; // Blue: diagonal stripe hatch
    return bay(x, y) < (lit ? 0.72 : 0.44) ? 2 : 1; // Green: airy bright halftone
  }

  // Draw one 3D casino poker chip (rx=33, ry=13.5, h=8.5 thickness) with crisp white edge spots!
  function drawChip(dst, cx, cy, colorId, rotOff, tiltScale, isTopVisible) {
    const fill = new Uint8Array(TOTAL);
    const rx = 31.5;
    const ry = 13.0 * Math.max(0.18, Math.abs(tiltScale));
    const h = 8.2;

    // 1. Curved vertical chip side wall showing 6 crisp white casino edge-spot stripes!
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx; // -1..1
      const curve = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
      const yTop = cy + curve;
      const yBot = cy + curve + h;
      const ang = Math.asin(clamp(u, -1, 1)) + rotOff;
      // 6 white edge spots around cylinder rim
      const spotPhase = ((ang / (Math.PI * 2) * 6) % 1 + 1) % 1;
      const isSpot = spotPhase < 0.24;
      for (let y = Math.floor(yTop); y <= Math.ceil(yBot); y++) {
        let c = 1;
        if (y <= Math.floor(yTop) + 1 || y >= Math.ceil(yBot) - 1) {
          c = 1; // crisp ink divider between stacked chips!
        } else if (isSpot) {
          c = (u > 0.6 && bay(x, y) < 0.3) ? 1 : 2; // gleaming white edge spot!
        } else {
          c = chipTone(colorId, x, y, u < 0.15);
        }
        put(fill, x, y, c);
      }
    }

    // 2. Top elliptical face (showing radial white edge spots, dotted ring, center diamond!)
    if (isTopVisible) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const d = Math.hypot(u, v);
          if (d > 1) continue;
          const ang = Math.atan2(v, u) + rotOff;
          const spotPhase = ((ang / (Math.PI * 2) * 6) % 1 + 1) % 1;
          let c = 2;
          if (d > 0.94) {
            c = 1; // outer rim line
          } else if (d > 0.72) {
            // Outer rim band with 6 bold pure-white radial casino spots!
            c = spotPhase < 0.24 ? 2 : chipTone(colorId, x, y, u + v < 0.4);
          } else if (d > 0.64) {
            c = 1; // crisp ring groove
          } else if (d > 0.50) {
            // Delicate alternating white/black dotted border ring
            const dot = ((ang / (Math.PI * 2) * 18) % 1 + 1) % 1;
            c = dot < 0.45 ? 2 : chipTone(colorId, x, y, true);
          } else if (d > 0.44) {
            c = 1;
          } else {
            // Inner clean white center medallion with tiny dark diamond emblem
            c = (Math.abs(u) + Math.abs(v) < 0.18) ? 1 : 2;
          }
          put(fill, x, y, c);
        }
      }
    }

    outlineLayer(fill, dst, 2.0);
  }

  // Bake static two-column stacks (back-left blue/green stack, front-right taller red/green/blue stack)
  (function bakeStacks() {
    // Back-left shorter stack (6 chips, top at y=74)
    const leftColors = [1, 2, 1, 1, 2, 1];
    for (let i = 0; i < leftColors.length; i++) {
      drawChip(stackLayer, 50, 120 - i * 8.4, leftColors[i], i * 0.45 + 0.2, 1.0, i === leftColors.length - 1);
    }
    // Front-right taller stack (7 static chips, leaving room on top for animated flipping red hero chip!)
    const rightColors = [0, 0, 2, 1, 0, 2, 0];
    for (let i = 0; i < rightColors.length; i++) {
      drawChip(stackLayer, 102, 130 - i * 8.4, rightColors[i], i * 0.35 + 0.1, 1.0, i === rightColors.length - 1);
    }
  })();

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Subtle ground contact shadows under both stacks
    for (let y = 126; y <= 146; y++) for (let x = 18; x <= 138; x++) {
      const sL = Math.hypot((x - 50) / 34, (y - 131) / 8) <= 1;
      const sR = Math.hypot((x - 102) / 34, (y - 140) / 7) <= 1;
      if ((sL || sR) && ((x + y) & 1) === 0) put(buf, x, y, 1);
    }

    for (let i = 0; i < TOTAL; i++) if (stackLayer[i]) buf[i] = stackLayer[i];

    // Topmost hero RED chip pops up, flips/spins gracefully 180deg, and clinks back down onto stack!
    let cy = 71;
    let tiltScale = 1.0;
    let rotOff = 0.25;
    if (f >= 6 && f < 30) {
      const t = (f - 6) / 24;
      cy = 71 - Math.sin(t * Math.PI) * 34;
      tiltScale = Math.cos(t * Math.PI * 2); // spins edge-on twice cleanly -> lands face-up!
      rotOff = 0.25 + t * Math.PI * 2;
    } else if (f >= 30 && f < 35) {
      // Subtle crisp settle bounce on landing!
      cy = 71 - Math.sin(((f - 30) / 5) * Math.PI) * 2.5;
    }

    drawChip(buf, 102, Math.round(cy), 0, rotOff, tiltScale, true);

    // Sparkle pops when flipping chip hits apex & clinks down!
    if (f >= 13 && f <= 23) {
      sparkle(133, Math.round(cy - 6), Math.round(6 * Math.sin(((f - 13) / 10) * Math.PI)));
    }
    if (f >= 30 && f <= 38) {
      sparkle(72, 66, Math.round(5 * Math.sin(((f - 30) / 8) * Math.PI)));
    }
    const gl = Math.round(4 * Math.max(0, Math.sin((f / 24) * Math.PI * 2)));
    if (gl >= 2) sparkle(30, 62, gl);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_poker_chips_mono;
},
function(){
const play_roulette_mini_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const bowlLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r) {
    const ri = Math.ceil(r);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.25 && src[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  const CX = 78, CY = 73, RX = 60, RY = 47;

  // Bake static tilted polished wooden mahogany bowl & recessed curved ball track!
  (function bakeBowl() {
    const fill = new Uint8Array(TOTAL);
    // Raised thick curved wood side wall beneath rim
    for (let x = CX - RX; x <= CX + RX; x++) {
      const u = (x - CX) / RX;
      const yc = Math.sqrt(Math.max(0, 1 - u * u)) * RY;
      const yTop = CY + yc;
      const yBot = CY + yc + 16;
      for (let y = Math.floor(yTop - 3); y <= Math.ceil(yBot); y++) {
        const v = (y - yTop) / 16;
        // Polished dark woodgrain wall with brass lower trim ring
        let light = 0.28 - u * 0.16;
        if (v > 0.72) light = 0.88 - u * 0.35; // brass base trim!
        if (v > 0.65 && v < 0.72) light = 0.05;
        if (Math.sin(y * 0.85 + Math.sin(x * 0.12) * 1.4) > 0.6 && v < 0.65) light += 0.22;
        put(fill, x, y, bay(x, y) < clamp(light, 0.06, 0.96) ? 2 : 1);
      }
    }
    // Top rim ellipse + outer wood apron + sloped ball track groove
    for (let y = CY - RY; y <= CY + RY; y++) {
      for (let x = CX - RX; x <= CX + RX; x++) {
        const u = (x - CX) / RX, v = (y - CY) / RY;
        const d = Math.hypot(u, v);
        if (d > 1) continue;
        let light = 0.35;
        if (d > 0.88) {
          // Polished rounded wood outer rim with glossy upper-left highlight!
          light = 0.28 - u * 0.28 - v * 0.24;
          if (u < -0.1 && v < -0.1 && d < 0.96) light = 0.88;
        } else if (d > 0.84) {
          light = 0.05; // crisp brass rim seam
        } else if (d > 0.68) {
          // Sloped recessed ivory-wood ball track where white ball zips smoothly!
          light = 0.72 + 0.18 * (-u - v);
          if (d < 0.71 || d > 0.81) light -= 0.22;
          // 8 tiny diamond deflector bumps around track!
        } else {
          light = 0.08; // placeholder inner pocket basin
        }
        put(fill, x, y, bay(x, y) < clamp(light, 0.05, 0.97) ? 2 : 1);
      }
    }
    outlineLayer(fill, bowlLayer, 2.8);
  })();

  // Draw spinning inner 16-pocket roulette wheel (ZERO text/digits per brief!)
  function drawInnerWheel(wheelAng) {
    const rMax = 0.67, rCone = 0.34;
    for (let y = CY - Math.ceil(RY * rMax); y <= CY + Math.ceil(RY * rMax); y++) {
      for (let x = CX - Math.ceil(RX * rMax); x <= CX + Math.ceil(RX * rMax); x++) {
        const u = (x - CX) / RX, v = (y - CY) / RY;
        const d = Math.hypot(u, v);
        if (d > rMax) continue;
        const a = Math.atan2(v, u) - wheelAng;
        const normA = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

        if (d > rCone) {
          // 16 alternating red/black pockets divided by razor-crisp white metal frets!
          const sector = (normA / (Math.PI * 2)) * 16;
          const idx = Math.floor(sector);
          const frac = sector - idx;
          let c = 1;
          if (frac < 0.09 || frac > 0.91 || d > rMax - 0.03) {
            c = 2; // bright gleaming metallic fret separator
          } else if (d < rCone + 0.03) {
            c = 1; // inner bowl rim groove
          } else if (idx % 2 === 0) {
            c = 1; // solid crisp ink black pocket
          } else {
            // Engraved red pocket: balanced crisp diagonal/Bayer midtone so red & black contrast vividly!
            c = (bay(x, y) < 0.56 || ((x - y + 100) % 4 === 0)) ? 2 : 1;
          }
          put(buf, x, y, c);
        } else {
          // Polished central metallic turret cone spinning smoothly
          let light = 0.55 - u * 0.65 - v * 0.5;
          if (Math.abs(d - rCone) < 0.025) light = 0.05;
          if (d < 0.14) light = 0.95 - (u + v) * 0.6;
          put(buf, x, y, bay(x, y) < clamp(light, 0.08, 0.98) ? 2 : 1);
        }
      }
    }

    // Gleaming raised 4-arm brass turret cross-handle rising from center hub!
    const knobPts = [];
    for (let k = 0; k < 4; k++) {
      const a = wheelAng + (k * Math.PI) / 2;
      const ex = CX + Math.cos(a) * 19;
      const ey = (CY - 6) + Math.sin(a) * 14.5;
      knobPts.push([ex, ey]);
      thickLine(buf, CX, CY - 6, ex, ey, 3.0, 1);
      thickLine(buf, CX, CY - 6.8, ex, ey - 0.8, 1.4, 2);
    }
    // Round brass knobs at ends of the 4 cross handles
    for (const [kx, ky] of knobPts) {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.2) put(buf, Math.round(kx + dx), Math.round(ky + dy), d > 2.6 ? 1 : (dx < 0 && dy < 0 ? 2 : (bay(kx + dx, ky + dy) < 0.65 ? 2 : 1)));
      }
    }
    // Central tall gleaming brass finial post!
    for (let y = CY - 22; y <= CY - 3; y++) {
      const hw = y < CY - 16 ? 5.2 : 3.4;
      for (let x = Math.floor(CX - hw); x <= Math.ceil(CX + hw); x++) {
        const edge = Math.abs(x - CX) > hw - 1.2 || y === CY - 22;
        put(buf, x, y, edge ? 1 : (x < CX ? 2 : (bay(x, y) < 0.45 ? 2 : 1)));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Subtle ground contact shadow beneath bowl
    for (let y = 128; y <= 144; y++) for (let x = 22; x <= 134; x++) {
      if (Math.hypot((x - CX) / 56, (y - 136) / 8) <= 1 && ((x + y) & 1) === 0) put(buf, x, y, 1);
    }

    for (let i = 0; i < TOTAL; i++) if (bowlLayer[i]) buf[i] = bowlLayer[i];

    // Inner pocket wheel + cross-handle rotate smoothly clockwise (90deg over 48f = seamless loop!)
    const wheelAng = (f / 48) * (Math.PI / 2);
    drawInnerWheel(wheelAng);

    // Crisp pure-white ivory roulette ball orbiting briskly counter-clockwise around recessed track!
    const ballAng = -0.85 - (f / 48) * Math.PI * 2;
    const bx = Math.round(CX + Math.cos(ballAng) * RX * 0.76);
    const by = Math.round(CY + Math.sin(ballAng) * RY * 0.76);
    // Faint motion-blur trail dots right behind the zipping white ball!
    for (let k = 1; k <= 3; k++) {
      const ta = ballAng + k * 0.14;
      const tx = Math.round(CX + Math.cos(ta) * RX * 0.76);
      const ty = Math.round(CY + Math.sin(ta) * RY * 0.76);
      put(buf, tx, ty, 2);
      put(buf, tx + 1, ty, 1);
    }
    // Glossy white ball with bold black rim outline
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.6) put(buf, bx + dx, by + dy, d > 3.6 ? 1 : 2);
    }

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_roulette_mini_mono;
},
function(){
const play_bingo_cage_mono = (() => {
  const N = 156, TOTAL = N * N;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const standLayer = new Uint8Array(TOTAL);

  function bay(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(arr, x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 3 && iy >= 3 && ix < N - 3 && iy < N - 3) arr[iy * N + ix] = c;
  }

  function thickLine(arr, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const ri = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(arr, Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function outlineLayer(src, dst, r, x0, y0, x1, y1) {
    const ri = Math.ceil(r);
    const r2 = r * r + 0.25;
    const xa = Math.max(3, (x0 === undefined ? 3 : x0) | 0);
    const ya = Math.max(3, (y0 === undefined ? 3 : y0) | 0);
    const xb = Math.min(N - 4, (x1 === undefined ? N - 4 : x1) | 0);
    const yb = Math.min(N - 4, (y1 === undefined ? N - 4 : y1) | 0);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) { dst[i] = src[i]; continue; }
        let hit = false;
        for (let dy = -ri; dy <= ri && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) { hit = true; break; }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  const CX = 68, CY = 65, R = 41;

  // Static sculpted brass A-frame stand & curved metal exit chute ramp!
  (function bakeStand() {
    const fill = new Uint8Array(TOTAL);
    // Solid brass base rail
    thickLine(fill, 26, 134, 108, 134, 4.2, 2);
    // Curved A-frame left & right legs supporting axle at (68, 65)
    thickLine(fill, 33, 132, 33, 66, 3.8, 2);
    thickLine(fill, 103, 132, 103, 66, 3.8, 2);
    // Subtle dark shade strip along leg right side
    thickLine(fill, 35, 130, 35, 68, 1.0, 1);
    thickLine(fill, 105, 130, 105, 68, 1.0, 1);
    // Wide curved exit ball chute ramp sweeping down-right!
    thickLine(fill, 80, 96, 126, 122, 6.2, 2);
    thickLine(fill, 80, 99, 126, 125, 1.5, 1); // recessed inner track groove
    outlineLayer(fill, standLayer, 2.5);
  })();

  // Draw one glossy 1-bit bingo ball (type 0=yellow/white, 1=red/mid, 2=blue/dark)
  function drawBall(cx, cy, r, type) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2);
        if (d > r - 1.5) {
          put(buf, x0 + dx, y0 + dy, 1); // crisp black ball contour
          continue;
        }
        const u = dx / r, v = dy / r, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const ndl = clamp(-0.5 * u - 0.55 * v + 0.67 * z, 0, 1);
        let light = 0.9;
        if (type === 0) light = 0.72 + ndl * 0.35; // yellow->airy bright
        else if (type === 1) light = 0.25 + ndl * 0.52; // red->medium halftone
        else light = 0.08 + ndl * 0.42; // blue->rich dark
        // Crisp glossy corner highlight dot on upper-left!
        if (Math.hypot(u + 0.36, v + 0.36) < 0.26) light = 1.0;
        put(buf, x0 + dx, y0 + dy, bay(x0 + dx, y0 + dy) < clamp(light, 0.04, 0.99) ? 2 : 1);
      }
    }
  }

  // Draw spherical wire cage ribs rotated by angle spin! (frontOrBack: 0=back, 1=front)
  function drawCageWires(spin, isFront) {
    const numLong = 8;
    // Longitude arched wire ribs rotating smoothly around horizontal axle!
    for (let k = 0; k < numLong; k++) {
      const th = spin + (k / numLong) * Math.PI * 2;
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const phi = (i / steps) * Math.PI - Math.PI / 2; // left pole to right pole along X
        const x = CX + Math.sin(phi) * R;
        const rr = Math.cos(phi) * R;
        const y = CY + Math.sin(th) * rr;
        const z = Math.cos(th) * rr;
        if (isFront ? z >= 0 : z < 0) {
          put(buf, Math.round(x), Math.round(y), 1);
          if (isFront) {
            put(buf, Math.round(x), Math.round(y + 1), 1);
            // Tiny gleaming gold wire reflection highlight on front ribs!
            if (y < CY && z > 12) put(buf, Math.round(x), Math.round(y - 1), 2);
          }
        }
      }
    }
    // Outer brass equatorial rim ring wrapping sphere outline
    if (isFront) {
      for (let a = 0; a < 96; a++) {
        const th = (a / 96) * Math.PI * 2;
        const x = CX + Math.cos(th) * R;
        const y = CY + Math.sin(th) * R;
        thickLine(buf, x, y, x, y, 2.4, 1);
        thickLine(buf, x - 0.5, y - 0.5, x - 0.5, y - 0.5, 0.9, bay(Math.round(x), Math.round(y)) < 0.72 ? 2 : 1);
      }
    }
  }

  // Tumbling colorful bingo balls packed inside the spherical drum
  const innerBalls = [
    { r: 22, ang: 0.4, spd: 1, sz: 9.0, type: 1 },
    { r: 16, ang: 1.3, spd: 1.3, sz: 8.5, type: 0 },
    { r: 24, ang: 2.1, spd: 1, sz: 9.0, type: 2 },
    { r: 18, ang: 2.9, spd: 1.1, sz: 8.5, type: 0 },
    { r: 21, ang: 3.8, spd: 1, sz: 9.0, type: 1 },
    { r: 12, ang: 4.5, spd: 1.2, sz: 8.5, type: 2 },
    { r: 23, ang: 5.2, spd: 1, sz: 8.5, type: 0 },
    { r: 10, ang: 0.9, spd: 0.8, sz: 8.5, type: 1 }
  ];

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, x0 + i, y0 - 1, 1); put(buf, x0 + i, y0 + 1, 1);
      put(buf, x0 - 1, y0 + i, 1); put(buf, x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { put(buf, x0 + i, y0, 2); put(buf, x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    const spin = (f / 48) * Math.PI * 2;

    // Ground soft contact shadow beneath A-frame base
    for (let y = 135; y <= 144; y++) for (let x = 22; x <= 136; x++) {
      if (Math.hypot((x - 78) / 56, (y - 140) / 4.5) <= 1 && ((x + y) & 1) === 0) put(buf, x, y, 1);
    }

    // Back stand frame + exit chute behind cage
    for (let i = 0; i < TOTAL; i++) if (standLayer[i]) buf[i] = standLayer[i];

    // Back half of wire mesh cage
    drawCageWires(spin, false);

    // Tumbling balls inside drum (clustered toward lower half by gravity while bouncing!)
    for (const b of innerBalls) {
      const a = b.ang + spin * (b.spd > 1 ? 1.5 : 1);
      const bx = CX + Math.cos(a) * b.r * 0.92;
      const by = CY + 6 + Math.sin(a) * b.r * 0.68 - Math.abs(Math.sin(spin * 2 + b.ang)) * 5;
      drawBall(bx, by, b.sz, b.type);
    }

    // Front wire ribs wrapping crisply OVER the tumbling balls!
    drawCageWires(spin, true);

    // Right-side rotating bent brass crank arm & dark turned wood handle!
    const crankFill = new Uint8Array(TOTAL);
    const crA = spin;
    const armX = 109;
    const knobX = armX + 18 + Math.cos(crA) * 5;
    const knobY = CY + Math.sin(crA) * 20;
    thickLine(crankFill, 103, CY, armX, CY, 3.0, 2);
    thickLine(crankFill, armX, CY, knobX - 12, knobY, 2.8, 2);
    thickLine(crankFill, knobX - 12, knobY, knobX + 4, knobY, 4.2, 1);
    thickLine(crankFill, knobX - 10, knobY - 1, knobX + 2, knobY - 1, 1.4, 2);
    outlineLayer(crankFill, buf, 1.8, 96, 36, 146, 98);

    // Left axle cap hub
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 22) put(buf, 33 + dx, CY + dy, dx * dx + dy * dy > 10 ? 1 : 2);
    }

    // Hero RED bingo ball pops cleanly out of cage chute, rolls down & hops joyfully with sparkle!
    if (f >= 16 && f <= 44) {
      const t = (f - 16) / 28;
      let ex = 82, ey = 96;
      if (t < 0.62) {
        const u = t / 0.62;
        ex = 82 + u * 44;
        ey = 96 + u * 24 - Math.sin(u * Math.PI * 2) * 3;
      } else {
        const u = (t - 0.62) / 0.38;
        ex = 126 + u * 10;
        ey = 120 - Math.sin(u * Math.PI) * 14 + u * 4;
      }
      drawBall(ex, ey, 9.5, 1);
      if (t > 0.62 && t < 0.96) sparkle(ex + 10, ey - 10, Math.round(5 * Math.sin(((t - 0.62) / 0.34) * Math.PI)));
    }

    // Crisp rim sparkle on wire cage
    const gl = Math.round(5 * Math.max(0, Math.sin(spin * 2)));
    if (gl >= 2) sparkle(38, 30, gl);

    for (let i = 0; i < TOTAL; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_bingo_cage_mono;
}
]);
