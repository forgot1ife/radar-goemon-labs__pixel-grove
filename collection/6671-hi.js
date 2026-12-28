window.pixelBatch("6671-hi",[
function(){
const wooden_pull_along_dog_hi = (() => {
  // 紐で引く木製タイヤの犬玩具　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const birch = ramp("#7d563c", "#a37452", "#c7976f", "#e3ba8e", "#f3d5b0", "#fcf0d8");
  const walnut = ramp("#331b14", "#542d1d", "#7a4429", "#a1613a", "#c4814e", "#e0a56b");
  const red = ramp("#420d1e", "#6e172a", "#9e2534", "#c93841", "#e85454", "#ff8078", "#ffb5a8");
  const cream = ramp("#a39589", "#cfc3b6", "#ede4d7", "#fffaf0");
  const darkInk = col("#281a21");
  const outD = col("#29151c"), outM = col("#542d26"), outL = col("#875943");

  function capsule(buf, occ, x0, y0, x1, y1, r0, r1, rampArr, bias = 0, grainFreq = 0.25) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const px = -uy, py = ux;
    const pad = Math.max(r0, r1) + 2;
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - pad));
    const maxX = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + pad));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - pad));
    const maxY = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + pad));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const vx = x - x0, vy = y - y0;
        const proj = vx * ux + vy * uy;
        const perp = vx * px + vy * py;
        const t = clamp(proj / len, 0, 1);
        const r = r0 + (r1 - r0) * t;
        let d;
        if (proj < 0) d = Math.hypot(proj, perp) - r0;
        else if (proj > len) d = Math.hypot(proj - len, perp) - r1;
        else d = Math.abs(perp) - r;
        if (d > 0) continue;
        const u = clamp(perp / r, -1, 1);
        const nx = (px * u) * 0.72 + (proj < 0 ? -ux * 0.35 : proj > len ? ux * 0.35 : 0);
        const ny = (py * u) * 0.72 + (proj < 0 ? -uy * 0.35 : proj > len ? uy * 0.35 : 0);
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let l = 0.24 + Math.max(0, -0.52 * nx - 0.56 * ny + 0.70 * nz) * 0.78 + bias;
        l += (vn(proj * grainFreq, perp * 0.8) - 0.5) * 0.14;
        buf[y * S + x] = pick(rampArr, l, x, y, 0.38);
        occ[y * S + x] = 1;
      }
    }
  }

  function drawWheel(buf, occ, wx, wy, rad, spin) {
    for (let dy = -rad - 1; dy <= rad + 1; dy++) {
      for (let dx = -rad - 1; dx <= rad + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const x = Math.round(wx + dx), y = Math.round(wy + dy);
        const u = dx / rad, v = dy / rad;
        const rn = d / rad;
        const ang = Math.atan2(dy, dx) - spin;
        const nz = Math.sqrt(Math.max(0, 1 - rn * rn));

        if (rn > 0.76) {
          // Outer glossy lacquered crimson wooden tire rim
          let l = 0.24 + Math.max(0, -0.45 * u - 0.55 * v + 0.65 * nz) * 0.82;
          if (rn < 0.82) l -= 0.22; // chamfer bevel groove
          buf[y * S + x] = pick(red, l, x, y, 0.32);
        } else if (rn < 0.19) {
          // Center wood axle peg
          buf[y * S + x] = pick(birch, 0.62 - u * 0.2 - v * 0.25, x, y, 0.2);
        } else {
          // Painted folk-art cream 5-petal flower spokes spinning on red hub!
          const petal = Math.pow(Math.abs(Math.cos(ang * 2.5)), 2.8);
          const spoke = rn > 0.21 && rn < 0.68 && petal > 0.55;
          if (spoke) {
            buf[y * S + x] = pick(cream, 0.78 - v * 0.22 - u * 0.12, x, y, 0.25);
          } else {
            const l = 0.28 + Math.max(0, -0.42 * u - 0.5 * v + 0.62 * nz) * 0.72;
            buf[y * S + x] = pick(red, l, x, y, 0.34);
          }
        }
        occ[y * S + x] = 1;
      }
    }
  }

  const wBuf = new Uint32Array(S * S);
  const wOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const tau = Math.PI * 2;
    const spin = -t * tau * 2; // rolling left smoothly!
    const bob = Math.abs(Math.sin(t * tau * 2)) * -2.2;
    const earSwing = Math.sin(t * tau * 2) * 0.24;
    const wag = Math.sin(t * tau * 4) * 5.0;

    wBuf.fill(0);
    wOcc.fill(0);

    // 1. Rear-side dark-shaded wooden wheels peeking beneath body
    drawWheel(wBuf, wOcc, 62, 118, 16, spin + 0.3);
    drawWheel(wBuf, wOcc, 110, 118, 16, spin + 0.3);

    // 2. Wagging walnut tail at back-right
    capsule(wBuf, wOcc, 121, 86 + bob, 134, 72 + bob + wag * 0.5, 6.2, 4.0, walnut, -0.04, 0.2);

    // 3. Cute chubby sanded birchwood puppy body, neck, plump head & snout (facing LEFT)
    capsule(wBuf, wOcc, 62, 95 + bob, 114, 94 + bob, 16.5, 16.5, birch, 0.0, 0.14);
    // Low plank chassis resting on axles
    capsule(wBuf, wOcc, 58, 108 + bob * 0.4, 116, 108 + bob * 0.4, 6.5, 6.5, birch, -0.14, 0.14);
    // Rounded head neck rise
    capsule(wBuf, wOcc, 64, 86 + bob, 60, 62 + bob, 14.5, 18.5, birch, 0.04, 0.14);
    // Plump adorable forward snout on left
    capsule(wBuf, wOcc, 56, 62 + bob, 37, 64 + bob, 12.2, 8.8, birch, 0.06, 0.22);

    // Glossy dark button nose on left tip of snout
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 13) {
          const nx = Math.round(31 + dx), ny = Math.round(62 + bob + dy);
          wBuf[ny * S + nx] = (dx < -1 && dy < -1) ? col("#7d7894") : darkInk;
          wOcc[ny * S + nx] = 1;
        }
      }
    }

    // Sweet expressive eye dot & soft warm painted cheek blush
    const ex = 50, ey = Math.round(56 + bob);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          wBuf[(ey + dy) * S + (ex + dx)] = (dx === -1 && dy === -1) ? col("#ffffff") : darkInk;
        }
      }
    }
    for (let dy = -1; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx / 9 + dy * dy / 4 <= 1 && wOcc[(ey + 7 + dy) * S + (ex + 3 + dx)]) {
          wBuf[(ey + 7 + dy) * S + (ex + 3 + dx)] = col("#f09489");
        }
      }
    }

    // Painted crimson ribbon collar around puppy neck
    for (let x = 49; x <= 74; x++) {
      const yBase = Math.round(80 + bob + Math.sin((x - 49) / 25 * Math.PI) * 3.5);
      for (let dy = -3; dy <= 3; dy++) {
        const i = (yBase + dy) * S + x;
        if (wOcc[i]) {
          wBuf[i] = pick(red, 0.58 - dy * 0.14 - (x - 62) * 0.015, x, yBase + dy, 0.25);
        }
      }
    }

    // 4. Floppy carved walnut wooden ear bouncing smoothly with trot!
    const eTipX = 72 + Math.sin(earSwing) * 6;
    const eTipY = 76 + bob + Math.cos(earSwing) * 4;
    capsule(wBuf, wOcc, 67, 52 + bob, eTipX, eTipY, 7.6, 8.6, walnut, 0.08, 0.22);
    // Brass pivot rivet pin holding floppy ear
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        wBuf[(Math.round(52 + bob) + dy) * S + (67 + dx)] = col("#ffd966");
      }
    }

    // 5. Red pull cord string extending left to bouncing round red pull bead
    const cordTipX = 24, cordTipY = 86 + Math.sin(t * tau * 2) * 2.5;
    const cx0 = 49, cy0 = 84 + bob;
    for (let s = 0; s <= 26; s++) {
      const p = s / 26;
      const sx = Math.round(cx0 + (cordTipX - cx0) * p);
      const sy = Math.round(cy0 + (cordTipY - cy0) * p + Math.sin(p * Math.PI) * 4.5);
      wBuf[sy * S + sx] = red[2];
      wBuf[(sy + 1) * S + sx] = red[0];
      wOcc[sy * S + sx] = 1;
      wOcc[(sy + 1) * S + sx] = 1;
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.8) {
          const nz = Math.sqrt(Math.max(0, 1 - (d / 4.8) ** 2));
          const sx = Math.round(cordTipX + dx), sy = Math.round(cordTipY + dy);
          wBuf[sy * S + sx] = pick(red, 0.24 + (-dx * 0.1 - dy * 0.1 + nz * 0.7), sx, sy, 0.22);
          wOcc[sy * S + sx] = 1;
        }
      }
    }

    // 6. Front foreground glossy red rolling wheels with cream folk-art star hubs
    drawWheel(wBuf, wOcc, 60, 121, 18.5, spin);
    drawWheel(wBuf, wOcc, 112, 121, 18.5, spin);

    // 7. Selective warm umber outline
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (wOcc[i]) {
          out[i] = wBuf[i];
          continue;
        }
        if (wOcc[i - 1] || wOcc[i + 1] || wOcc[i - S] || wOcc[i + S]) {
          out[i] = (y > 118 || x > 120) ? outD : y < 56 ? outL : outM;
        } else if (y > 134 && wOcc[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_pull_along_dog_hi;
},
function(){
const ceramic_maneki_cat_gold_hi = (() => {
  // 福を招く黄金の小さな招き猫　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const gold = ramp(
    "#4a230b", "#783c10", "#a85d14", "#d1841d",
    "#edb02d", "#ffd552", "#ffed91", "#ffffd6"
  );
  const red = ramp("#3b0a1a", "#631226", "#911c30", "#c22d3a", "#e64e4e", "#ff877d", "#ffc2b8");
  const coin = ramp("#66380a", "#ad6a16", "#e6a825", "#ffdc5c", "#fff8bd");
  const ink = col("#381d18");
  const outD = col("#2e1514"), outM = col("#633319"), outL = col("#a36b2c");

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function sphere(buf, occ, cx, cy, rx, ry, rArr, bias = 0, specX = -0.35, specY = -0.45) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - r2));
        let l = 0.20 + Math.max(0, -0.52 * u - 0.52 * v + 0.72 * nz) * 0.76 + bias;
        // Glossy mirror-glazed porcelain highlight spot
        const sp = Math.exp(-Math.pow((u - specX) / 0.28, 2) - Math.pow((v - specY) / 0.22, 2));
        l += sp * 0.36;
        // Subtle warm bounce rim along bottom-right edge
        if (r2 > 0.72 && u > 0.2 && v > 0.1) l += 0.14;
        buf[y * S + x] = pick(rArr, l, x, y, 0.38);
        occ[y * S + x] = 1;
      }
    }
  }

  function ear(cx, cy, tipX, tipY, side) {
    for (let y = Math.min(cy, tipY) - 2; y <= cy + 16; y++) {
      for (let x = cx - 18; x <= cx + 18; x++) {
        const t = clamp((y - tipY) / (cy + 14 - tipY), 0, 1);
        const mid = tipX + (cx - tipX) * t;
        const hw = t * 14.5;
        if (Math.abs(x - mid) > hw) continue;
        const u = (x - mid) / (hw || 1);
        const inner = Math.abs(x - (mid + side * 0.8)) < hw * 0.56 && t > 0.22 && t < 0.86;
        if (inner) {
          baseBuf[y * S + x] = pick(red, 0.42 + (1 - t) * 0.25 - u * 0.18, x, y, 0.35);
        } else {
          baseBuf[y * S + x] = pick(gold, 0.50 - u * 0.25 - t * 0.08 + (side < 0 ? 0.1 : -0.06), x, y, 0.38);
        }
        baseOcc[y * S + x] = 1;
      }
    }
  }

  // 1. Plump crimson silk floor cushion (y ~ 122..146)
  sphere(baseBuf, baseOcc, 82, 134, 41, 12.5, red, -0.04, -0.4, -0.5);
  // Cute tiny gold tassel corners on silk cushion
  for (const sx of [46, 118]) {
    for (let dy = -2; dy <= 3; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        baseBuf[(138 + dy) * S + (sx + dx)] = pick(gold, 0.65 - dy * 0.1, sx + dx, 138 + dy, 0.2);
        baseOcc[(138 + dy) * S + (sx + dx)] = 1;
      }
    }
  }

  // 2. Plump sitting golden porcelain body + tucked hind haunches
  sphere(baseBuf, baseOcc, 82, 108, 34, 26, gold, -0.02, -0.42, -0.35);
  sphere(baseBuf, baseOcc, 61, 120, 14, 11, gold, -0.04, -0.35, -0.45);
  sphere(baseBuf, baseOcc, 103, 120, 14, 11, gold, -0.10, -0.35, -0.45);
  // Cute resting paws peeking out front bottom
  sphere(baseBuf, baseOcc, 68, 128, 9, 7, gold, 0.04, -0.3, -0.4);
  sphere(baseBuf, baseOcc, 96, 128, 9, 7, gold, -0.04, -0.3, -0.4);

  // 3. Large glossy oval golden cat head & pointed red-lined ears
  ear(60, 44, 51, 22, -1);
  ear(104, 44, 113, 22, 1);
  sphere(baseBuf, baseOcc, 82, 62, 34, 27, gold, 0.04, -0.38, -0.42);

  // Festive crimson cloth collar wrapped across neck
  for (let y = 80; y <= 92; y++) {
    for (let x = 51; x <= 113; x++) {
      const u = (x - 82) / 31;
      const arc = Math.sqrt(Math.max(0, 1 - u * u)) * 5.2;
      if (y >= 80 + arc * 0.65 && y <= 88 + arc) {
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        baseBuf[y * S + x] = pick(red, 0.25 + Math.max(0, -0.45 * u + 0.72 * nz) * 0.78, x, y, 0.32);
        baseOcc[y * S + x] = 1;
      }
    }
  }
  // Golden oval Koban charm held against belly by left paw!
  sphere(baseBuf, baseOcc, 100, 109, 10, 15, coin, 0.08, -0.35, -0.45);
  for (let dy = -9; dy <= 9; dy += 4) {
    for (let dx = -5; dx <= 5; dx++) {
      baseBuf[(109 + dy) * S + (100 + dx)] = coin[1];
    }
  }
  // Left paw clutching side of koban coin
  sphere(baseBuf, baseOcc, 110, 105, 8.5, 9.5, gold, -0.02, -0.35, -0.4);

  // Tiny crimson diamond luck mark on forehead
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 3.5) {
        baseBuf[(45 + dy) * S + (82 + dx)] = (dy < 0 && dx < 0) ? red[5] : red[3];
      }
    }
  }
  // Sweet painted smiling crescent eyes, tiny red nose, whiskers & rosy cheeks
  for (const side of [-1, 1]) {
    const ex = 82 + side * 14, ey = 62;
    for (let k = -5; k <= 5; k++) {
      const yy = Math.round(ey - Math.cos(k * 0.28) * 3.2);
      baseBuf[yy * S + (ex + k)] = ink;
      baseBuf[(yy + 1) * S + (ex + k)] = ink;
    }
    // Rosy glazed cheek blushes
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx / 16 + dy * dy / 5 <= 1) {
          baseBuf[(70 + dy) * S + (82 + side * 20 + dx)] = col("#f78b7e");
        }
      }
    }
    // Fine painted whiskers
    for (let k = 0; k < 6; k++) {
      baseBuf[(65 + Math.floor(k / 3)) * S + (82 + side * (25 + k))] = ink;
      baseBuf[(70 + Math.floor(k / 2)) * S + (82 + side * (24 + k))] = ink;
    }
  }
  // Tiny nose + smiling W-mouth
  baseBuf[65 * S + 82] = red[2]; baseBuf[65 * S + 81] = red[3]; baseBuf[65 * S + 83] = red[3];
  baseBuf[66 * S + 82] = ink;
  for (let k = -4; k <= 4; k++) {
    const my = 69 + (Math.abs(k) === 2 ? 1 : 0) - (Math.abs(k) === 4 ? 1 : 0);
    if (k !== 0) baseBuf[my * S + (82 + k)] = ink;
  }

  // Shiny dangling brass bell under collar
  sphere(baseBuf, baseOcc, 82, 94, 7.5, 7.2, coin, 0.14, -0.35, -0.45);
  baseBuf[96 * S + 82] = ink; baseBuf[97 * S + 81] = ink; baseBuf[97 * S + 83] = ink;

  const wBuf = new Uint32Array(S * S);
  const wOcc = new Uint8Array(S * S);

  function stampGlint(gx, gy, r) {
    if (r < 1) return;
    const rr = Math.round(r);
    for (let k = -rr; k <= rr; k++) {
      const c = Math.abs(k) < rr * 0.45 ? col("#ffffff") : col("#fff5a3");
      if (!out[gy * S + gx + k]) out[gy * S + gx + k] = c;
      if (!out[(gy + k) * S + gx]) out[(gy + k) * S + gx] = c;
    }
    out[gy * S + gx] = col("#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const tau = Math.PI * 2;
    const wave = Math.sin(t * tau * 2); // 2 adorable beckoning waves!
    const pawY = 58 + wave * 6.5;
    const pawX = 43 + wave * 1.5;

    wBuf.set(baseBuf);
    wOcc.set(baseOcc);

    // Animated raised beckoning right paw (viewer's LEFT side)
    // Connecting shoulder arm segment
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const p = s / steps;
      const ax = 55 + (pawX - 55) * p;
      const ay = 94 + (pawY - 94) * p;
      const rad = 11.2 - p * 1.4;
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad) {
            const x = Math.round(ax + dx), y = Math.round(ay + dy);
            const nz = Math.sqrt(Math.max(0, 1 - (d / rad) ** 2));
            let l = 0.24 + Math.max(0, -0.52 * (dx / rad) - 0.52 * (dy / rad) + 0.72 * nz) * 0.78;
            if (p > 0.8) l += 0.14;
            wBuf[y * S + x] = pick(gold, l, x, y, 0.35);
            wOcc[y * S + x] = 1;
          }
        }
      }
    }
    // Soft paw toe crease marks on waving paw tip
    const px = Math.round(pawX), py = Math.round(pawY);
    for (const tx of [-3, 1, 5]) {
      wBuf[(py - 2) * S + (px + tx)] = gold[1];
      wBuf[(py - 1) * S + (px + tx)] = gold[1];
    }
    // Soft contact dark seam where raised arm passes cheek
    for (let y = Math.max(40, py - 8); y <= 84; y++) {
      if (wOcc[y * S + 49] && !wOcc[y * S + 47]) continue;
    }

    // Selective warm brown-gold outline
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (wOcc[i]) {
          out[i] = wBuf[i];
          continue;
        }
        if (wOcc[i - 1] || wOcc[i + 1] || wOcc[i - S] || wOcc[i + S]) {
          out[i] = (y > 118 || x > 112) ? outD : y < 44 ? outL : outM;
        } else if (y > 134 && wOcc[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    // Twinkling fortune sparkles popping gently around golden cat
    const gl = [
      { x: 29, y: 42, ph: 0.12, r: 5 },
      { x: 129, y: 54, ph: 0.56, r: 4 },
      { x: 120, y: 112, ph: 0.80, r: 3 }
    ];
    for (const g of gl) {
      const p = (t - g.ph + 1) % 1;
      if (p < 0.24) {
        stampGlint(g.x, g.y, Math.sin(p / 0.24 * Math.PI) * g.r);
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ceramic_maneki_cat_gold_hi;
},
function(){
const archery_quiver_arrows_hi = (() => {
  // 羽根矢が詰まった革製の矢筒　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const leather = ramp("#2b1512", "#4a2419", "#6e3721", "#944e2b", "#b86938", "#d68a4d", "#ebb16f");
  const darkStrap = ramp("#1e1010", "#381c16", "#592d1e", "#7c4228", "#9e5e38");
  const brass = ramp("#523314", "#8c5b22", "#c48d36", "#ebbd58", "#ffe794");
  const shaftW = ramp("#4a2d18", "#7d4f28", "#b37c42", "#dbb06e", "#f7dca0");
  const featherR = ramp("#4d1020", "#821a2d", "#b82c3a", "#e34a4d", "#ff8278");
  const featherW = ramp("#8b92a6", "#bbc2d4", "#e0e6f2", "#f5f8fc", "#ffffff");
  const steel = ramp("#333c4f", "#586680", "#8596b3", "#b8c7de", "#e3edf7", "#ffffff");
  const outD = col("#1f1112"), outM = col("#42221c"), outL = col("#7a4a38");

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  // Curved leather sling strap on right/back side
  for (let s = 0; s <= 75; s++) {
    const p = s / 75;
    const ang = -0.35 + p * 2.65;
    const sx = 86 + Math.cos(ang) * 32;
    const sy = 96 + Math.sin(ang) * 29;
    const rr = 4.2;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dy) <= rr) {
          const x = Math.round(sx + dx), y = Math.round(sy + dy);
          baseBuf[y * S + x] = pick(darkStrap, 0.45 - dx * 0.08 - dy * 0.1, x, y, 0.35);
          baseOcc[y * S + x] = 1;
        }
      }
    }
  }

  // Hanging small charm arrow broadhead on left loop (like 16bit motif!)
  for (let s = 0; s <= 26; s++) {
    const p = s / 26;
    const cx0 = 60 - p * 22;
    const cy0 = 84 + p * 24 + Math.sin(p * Math.PI) * 5;
    const ix = Math.round(cx0), iy = Math.round(cy0);
    baseBuf[iy * S + ix] = darkStrap[3];
    baseBuf[(iy + 1) * S + ix] = darkStrap[1];
    baseOcc[iy * S + ix] = 1;
    baseOcc[(iy + 1) * S + ix] = 1;
  }
  const tipX = 36, tipY = 110;
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const u = (dx * 0.7 - dy * 0.7) / 7;
      const v = (dx * 0.7 + dy * 0.7) / 5.5;
      if (Math.abs(u) <= 1 && Math.abs(v) <= (1 - u) * 0.52 + 0.15) {
        const x = tipX + dx, y = tipY + dy;
        baseBuf[y * S + x] = pick(steel, 0.45 - v * 0.38 - u * 0.25, x, y, 0.25);
        baseOcc[y * S + x] = 1;
      }
    }
  }

  // Main angled leather quiver cylinder: bottom-left (60, 134) -> mouth (96, 62)
  const bx0 = 60, by0 = 135, bx1 = 96, by1 = 62;
  const dx = bx1 - bx0, dy = by1 - by0;
  const qLen = Math.hypot(dx, dy);
  const ux = dx / qLen, uy = dy / qLen;
  const px = -uy, py = ux;

  // Dark mouth opening interior behind arrows
  const mBuf = new Uint32Array(S * S);
  const mOcc = new Uint8Array(S * S);
  for (let y = 40; y <= 148; y++) {
    for (let x = 35; x <= 125; x++) {
      const vx = x - bx0, vy = y - by0;
      const proj = vx * ux + vy * uy;
      const perp = vx * px + vy * py;
      if (proj < -6 || proj > qLen + 6) continue;
      const t = clamp(proj / qLen, 0, 1);
      // Tapered quiver: slim rounded cup base widening gently toward mouth collar
      const hw = 16.5 + t * 5.8 + (t > 0.85 ? 2.8 : 0);
      if (Math.abs(perp) > hw) continue;

      // Oval bottom cap & oval mouth lip curve
      const u = perp / hw;
      const capCurve = Math.sqrt(Math.max(0, 1 - u * u)) * 6.5;
      if (proj < -capCurve * 0.72 || proj > qLen + capCurve * 0.42) continue;

      const idx = y * S + x;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));

      // Top dark hollow oval where arrows sit
      if (proj > qLen - capCurve * 0.55) {
        mBuf[idx] = col("#1c0d10");
        mOcc[idx] = 1;
        continue;
      }

      let l = 0.20 + Math.max(0, -0.58 * u + 0.76 * nz) * 0.76;
      // Rich pebbled saddle-leather micro-grain texture
      l += (vn(x * 0.34, y * 0.34) - 0.5) * 0.14;
      // Tooled decorative embossed bands & brass rivets!
      if (t > 0.82 && t < 0.88) {
        l = 0.48 + nz * 0.32;
        baseBuf[idx] = pick(brass, l, x, y, 0.35);
      } else if (t > 0.12 && t < 0.18) {
        baseBuf[idx] = pick(darkStrap, 0.30 + nz * 0.45, x, y, 0.35);
      } else if (t > 0.48 && t < 0.56) {
        // Horizontal stitched leather waist belt with brass buckle
        if (Math.abs(u) < 0.26 && t > 0.49 && t < 0.55) {
          baseBuf[idx] = pick(brass, 0.4 + nz * 0.48 - u * 0.3, x, y, 0.28);
        } else {
          baseBuf[idx] = pick(darkStrap, 0.24 + nz * 0.48 - u * 0.2, x, y, 0.35);
        }
      } else {
        // Crisp dashed pale saddle stitching running down left edge
        if (Math.abs(u + 0.74) < 0.08 && (Math.floor(proj / 4) % 2 === 0)) {
          baseBuf[idx] = brass[3];
        } else {
          baseBuf[idx] = pick(leather, l, x, y, 0.40);
        }
      }
      baseOcc[idx] = 1;
    }
  }

  // Helper: draw one feathered arrow sticking out from quiver mouth
  function drawArrow(buf, occ, sx, sy, ang, len, flutter) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let s = 0; s <= len; s++) {
      const p = s / len;
      const fx = sx + ca * s;
      const fy = sy + sa * s;
      // Wood cedar arrow shaft
      for (let w = -1.6; w <= 1.6; w += 0.8) {
        const ax = Math.round(fx + nx * w), ay = Math.round(fy + ny * w);
        if (ax > 4 && ay > 4 && ax < S - 4 && ay < S - 4) {
          buf[ay * S + ax] = pick(shaftW, 0.55 - w * 0.16, ax, ay, 0.25);
          occ[ay * S + ax] = 1;
        }
      }
      // Striped crimson-and-ivory fletching feathers near arrow nock tip!
      if (p > 0.36 && p < 0.96) {
        const fp = (p - 0.36) / 0.60;
        const wid = Math.sin(fp * Math.PI) * 7.8;
        const shift = flutter * fp * 1.4;
        for (let o = -wid; o <= wid; o += 0.85) {
          if (Math.abs(o) < 1.2) continue;
          const ax = Math.round(fx + nx * (o + shift)), ay = Math.round(fy + ny * (o + shift));
          if (ax > 4 && ay > 4 && ax < S - 4 && ay < S - 4) {
            const stripe = (Math.floor(fp * 5.2 + Math.abs(o) * 0.12) % 2) === 0;
            const shade = 0.66 - (o / (wid || 1)) * 0.22 + (vn(ax * 0.4, ay * 0.4) - 0.5) * 0.12;
            buf[ay * S + ax] = stripe ? pick(featherR, shade, ax, ay, 0.3) : pick(featherW, shade, ax, ay, 0.3);
            occ[ay * S + ax] = 1;
          }
        }
      }
    }
  }

  const wBuf = new Uint32Array(S * S);
  const wOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const tau = Math.PI * 2;
    const breeze = Math.sin(t * tau);

    wBuf.fill(0);
    wOcc.fill(0);

    // 1. Back rim hollow dark cavity of quiver
    for (let i = 0; i < S * S; i++) {
      if (mOcc[i]) { wBuf[i] = mBuf[i]; wOcc[i] = 1; }
    }

    // 2. Four detailed fletched arrows fanned clearly & swaying gently in breeze
    drawArrow(wBuf, wOcc, 82, 62, -1.32 + breeze * 0.025, 44, breeze * 0.9);
    drawArrow(wBuf, wOcc, 90, 60, -1.08 - breeze * 0.02, 48, -breeze * 0.8);
    drawArrow(wBuf, wOcc, 98, 63, -0.82 + breeze * 0.03, 46, breeze * 1.1);
    drawArrow(wBuf, wOcc, 105, 68, -0.58 - breeze * 0.02, 42, -breeze * 0.9);

    // 3. Front tooled leather quiver cylinder overlapping arrow shafts
    for (let i = 0; i < S * S; i++) {
      if (baseOcc[i]) { wBuf[i] = baseBuf[i]; wOcc[i] = 1; }
    }

    // 4. Selective warm umber outline
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (wOcc[i]) {
          out[i] = wBuf[i];
          continue;
        }
        if (wOcc[i - 1] || wOcc[i + 1] || wOcc[i - S] || wOcc[i + S]) {
          out[i] = (y > 112 || x > 112) ? outD : y < 52 ? outL : outM;
        } else if (y > 128 && wOcc[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    // Periodic steel glint twinkling on the dangling broadhead arrowhead charm!
    const gP = (t + 0.15) % 1;
    if (gP < 0.22) {
      const rr = Math.round(Math.sin(gP / 0.22 * Math.PI) * 5);
      for (let k = -rr; k <= rr; k++) {
        const c = Math.abs(k) < rr * 0.4 ? col("#ffffff") : col("#cde6ff");
        if (!out[107 * S + 34 + k]) out[107 * S + 34 + k] = c;
        if (!out[(107 + k) * S + 34]) out[(107 + k) * S + 34] = c;
      }
      out[107 * S + 34] = col("#ffffff");
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return archery_quiver_arrows_hi;
},
function(){
const wooden_pan_flute_pipe_hi = (() => {
  // 音階が並ぶ竹製パンフルート　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  const bamboo = ramp(
    "#3d2210", "#613819", "#875223", "#b07330",
    "#d49844", "#ebb963", "#f7d78b", "#ffefc0"
  );
  const cord = ramp("#420b1b", "#701428", "#a12234", "#d13943", "#f06060", "#ff9d94");
  const noteR = ramp("#4690c7", "#74bff0", "#b2e6ff", "#ffffff");
  const darkHole = col("#221210");
  const outD = col("#281410"), outM = col("#542e1b"), outL = col("#8f5d32");

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  // 7 graduated bamboo pipes (longest on left -> shortest on right)
  const pipeCount = 7;
  const startX = 43;
  const pipeW = 11.4;
  const topY = 54;
  const lengths = [88, 79, 71, 63, 56, 49, 43];

  for (let p = 0; p < pipeCount; p++) {
    const cx = startX + p * 12.6;
    const hw = pipeW * 0.5;
    const botY = topY + lengths[p];
    const nodeY1 = topY + 26 + (p % 2) * 3;
    const nodeY2 = topY + 58;

    for (let y = topY - 4; y <= botY + 3; y++) {
      for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const arc = Math.sqrt(Math.max(0, 1 - u * u)) * 2.8;
        if (y > botY + arc) continue;

        const idx = y * S + x;
        // Hollow oval beveled mouth opening across top edge
        const topEll = Math.hypot(u, (y - topY) / 3.4);
        if (y < topY + 3.6 && topEll <= 1.0) {
          if (topEll < 0.72) {
            baseBuf[idx] = darkHole;
          } else {
            baseBuf[idx] = pick(bamboo, 0.72 - u * 0.25, x, y, 0.28);
          }
          baseOcc[idx] = 1;
          continue;
        }
        if (y < topY) continue;

        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let l = 0.20 + Math.max(0, -0.58 * u + 0.74 * nz) * 0.78;
        // Natural fine bamboo fiber striations running vertically
        l += (vn(u * 6.5 + p * 4, y * 0.09) - 0.5) * 0.16;
        // Raised natural bamboo node rings with subtle dark crease & highlight edge
        for (const ny of [nodeY1, nodeY2]) {
          if (ny < botY - 8) {
            const dn = Math.abs(y - ny);
            if (dn < 1.2) l -= 0.28;
            else if (y > ny && dn < 3.0) l += 0.16;
            else if (y < ny && dn < 2.6) l -= 0.12;
          }
        }
        // Subtle shadow directly under twisted binding cord band
        if (y >= 78 && y <= 84) l -= 0.24;
        // Dark seam edge separating adjacent pipes cleanly
        if (u > 0.84) l -= 0.24;
        baseBuf[idx] = pick(bamboo, l, x, y, 0.36);
        baseOcc[idx] = 1;
      }
    }
  }

  // Twin horizontal twisted crimson binding cords wrapping pipes snugly!
  for (let x = 35; x <= 127; x++) {
    const wave1 = Math.round(74 + Math.sin(x * 0.14) * 0.8);
    const wave2 = Math.round(80 + Math.cos(x * 0.14) * 0.8);
    for (const wy of [wave1, wave2]) {
      for (let dy = -2; dy <= 2; dy++) {
        const y = wy + dy;
        const twist = Math.sin(x * 0.55 + dy * 1.1) * 0.16;
        const l = 0.58 - dy * 0.18 + twist;
        baseBuf[y * S + x] = pick(cord, l, x, y, 0.25);
        baseOcc[y * S + x] = 1;
      }
    }
  }
  // Tiny diagonal cross-tie wrapping on front binding knot on right end
  for (let dy = -4; dy <= 5; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx / 9 + dy * dy / 25 <= 1) {
        const x = 126 + dx, y = 77 + dy;
        baseBuf[y * S + x] = pick(cord, 0.62 - dx * 0.12 - dy * 0.08, x, y, 0.25);
        baseOcc[y * S + x] = 1;
      }
    }
  }

  // Helper to stamp cute glowing pastel-aqua musical eighth-notes!
  function drawNote(nx, ny, doubleNote) {
    const ix = Math.round(nx), iy = Math.round(ny);
    const dot = (cx0, cy0) => {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx / 9 + dy * dy / 5 <= 1) {
            const x = cx0 + dx, y = cy0 + dy;
            if (x > 3 && y > 3 && x < S - 3 && y < S - 3) {
              out[y * S + x] = (dx < 0 && dy < 0) ? noteR[3] : noteR[1];
            }
          }
        }
      }
    };
    const stem = (x, y0, y1) => {
      for (let y = y0; y <= y1; y++) {
        if (x > 3 && y > 3 && x < S - 3 && y < S - 3) {
          out[y * S + x] = noteR[2];
          out[y * S + x + 1] = noteR[0];
        }
      }
    };
    if (doubleNote) {
      dot(ix, iy);
      dot(ix + 8, iy - 2);
      stem(ix + 2, iy - 11, iy - 1);
      stem(ix + 10, iy - 13, iy - 3);
      for (let k = 0; k <= 8; k++) {
        const by = iy - 11 - Math.floor(k / 4);
        out[by * S + (ix + 2 + k)] = noteR[3];
        out[(by + 1) * S + (ix + 2 + k)] = noteR[1];
      }
    } else {
      dot(ix, iy);
      stem(ix + 2, iy - 10, iy - 1);
      for (let k = 0; k <= 4; k++) {
        out[(iy - 10 + Math.floor(k * 0.7)) * S + (ix + 3 + k)] = noteR[2];
      }
    }
  }

  const wBuf = new Uint32Array(S * S);
  const wOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const tau = Math.PI * 2;
    const sway = Math.sin(t * tau * 2) * 3.5;

    wBuf.set(baseBuf);
    wOcc.set(baseOcc);

    // Animated fluttering red cord tassels hanging off right pipe knot
    for (let s = 0; s <= 18; s++) {
      const p = s / 18;
      const tx1 = Math.round(126 + Math.pow(p, 1.3) * (2.5 + sway));
      const ty1 = 81 + s;
      const tx2 = Math.round(128 + Math.pow(p, 1.3) * (6.0 + sway * 0.8));
      const ty2 = 81 + Math.round(s * 0.82);
      for (const [tx, ty] of [[tx1, ty1], [tx2, ty2]]) {
        wBuf[ty * S + tx] = p > 0.78 ? cord[4] : cord[2];
        wBuf[ty * S + tx + 1] = cord[0];
        wOcc[ty * S + tx] = 1;
        wOcc[ty * S + tx + 1] = 1;
      }
    }

    // Selective warm umber outline
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (wOcc[i]) {
          out[i] = wBuf[i];
          continue;
        }
        if (wOcc[i - 1] || wOcc[i + 1] || wOcc[i - S] || wOcc[i + S]) {
          out[i] = (y > 112 || x > 122) ? outD : y < 56 ? outL : outM;
        } else if (y > 128 && wOcc[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    // Soft breezy aqua musical notes ascending continuously from flute mouths!
    const notes = [
      { x: 50, y0: 48, rise: 24, ph: 0.05, dbl: false },
      { x: 84, y0: 49, rise: 26, ph: 0.42, dbl: true },
      { x: 112, y0: 48, rise: 22, ph: 0.74, dbl: false }
    ];
    for (const n of notes) {
      const p = (t + n.ph) % 1;
      if (p > 0.05 && p < 0.92) {
        const nx = n.x + Math.sin(p * tau * 1.4) * 5;
        const ny = n.y0 - p * n.rise;
        drawNote(nx, ny, n.dbl);
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_pan_flute_pipe_hi;
},
function(){
const spun_raw_silk_skein_hi = (() => {
  // 艶やかに束ねた白い生糸の綛　12fps・48コマ
  const S = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...a) { return a.map(col); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(r, v, x, y, amt = 0.42) {
    return r[clamp(Math.floor(v * r.length + (dth(x, y) - 0.5) * amt), 0, r.length - 1)];
  }

  // Luminous cool-lavender/silver-blue shadows transitioning to warm pearlescent pure white silk
  const silk = ramp(
    "#4e5775", "#687494", "#8793b3", "#a7b3cf",
    "#c5cfe6", "#dce3f2", "#eef2fa", "#f8faff", "#ffffff"
  );
  const tie = ramp("#4a0e22", "#781832", "#a82941", "#d44354", "#f26e75", "#ffa8a6");
  const outD = col("#2d3147"), outM = col("#55607d"), outL = col("#8d99b8");

  // Precompute geometry & silk strand attributes for super-fast pearlescent sheen animation!
  const occ = new Uint8Array(S * S);
  const isTie = new Uint8Array(S * S);
  const baseVal = new Float32Array(S * S);
  const uCoord = new Float32Array(S * S);

  const cx = 82, cy = 82;
  const ang = -Math.PI * 0.25; // lower-left -> upper-right diagonal skein
  const ca = Math.cos(-ang), sa = Math.sin(-ang);

  for (let y = 8; y < S - 8; y++) {
    for (let x = 8; x < S - 8; x++) {
      const dx = x - cx, dy = y - cy;
      // Rotate into skein local space: u = along length [-80..80], v = width
      const u = dx * ca - dy * sa;
      const v = dx * sa + dy * ca;
      if (Math.abs(u) > 81) continue;

      const t = u / 80; // -1..1
      // Plump twisted peanut/figure-8 skein silhouette pinched cleanly at waist (t=0)
      const lobe = Math.sin(Math.pow(clamp(1 - Math.abs(t), 0, 1), 0.68) * Math.PI * 0.5);
      const waist = 1.0 - Math.exp(-t * t * 14.0) * 0.40;
      const twistWave = Math.sin(t * 7.2) * 1.8;
      const hw = 37 * lobe * waist;
      const vShift = v - twistWave * 0.6;
      if (Math.abs(vShift) > hw) continue;

      const idx = y * S + x;
      const vnNorm = vShift / (hw || 1);
      const nz = Math.sqrt(Math.max(0, 1 - vnNorm * vnNorm));

      // Satin coral-crimson tie ribbon tightly cinched around center waist (|u| < 7.5)
      if (Math.abs(u) < 7.5) {
        const bNorm = u / 7.5;
        let l = 0.24 + Math.max(0, -0.52 * vnNorm + 0.74 * nz) * 0.78;
        l += Math.cos(bNorm * Math.PI * 0.5) * 0.14;
        if (Math.abs(bNorm) > 0.82) l -= 0.2;
        baseVal[idx] = l;
        occ[idx] = 1;
        isTie[idx] = 1;
        continue;
      }

      // Twisted overlapping glossy raw-silk fiber bundles!
      // Two thick intertwined braided lobes spiraling smoothly around waist
      const phaseA = t * 5.2 + vnNorm * 2.1;
      const foldShadow = Math.abs(Math.sin(phaseA * Math.PI * 0.5));
      // Dense fine glistening silk thread striations curving organically with twist!
      const strandCoord = vnNorm * 16.5 + Math.sin(t * 4.4) * 4.2 + t * 6.5;
      const strand = Math.sin(strandCoord * Math.PI) * 0.13 + (vn(u * 0.08, strandCoord * 0.9) - 0.5) * 0.10;
      // Plump end-loop curl crevices where bundle loops back over itself
      const loopCrease = Math.abs(t) > 0.60 ? -Math.max(0, 0.28 - Math.abs(vnNorm)) * 0.82 : 0;

      let l = 0.24 + Math.max(0, -0.52 * vnNorm - 0.15 * t + 0.78 * nz) * 0.66;
      l += strand + (foldShadow - 0.5) * 0.26 + loopCrease;

      // Soft contact shadow cast right beside cinched red center tie
      const nearTie = Math.abs(u) - 7.5;
      if (nearTie < 8.5) l -= (1 - nearTie / 8.5) * 0.28;

      baseVal[idx] = clamp(l, 0.04, 0.96);
      uCoord[idx] = t;
      occ[idx] = 1;
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    // Silky luminous pearlescent highlight wave rolling smoothly lower-left -> upper-right!
    const wavePos = -1.35 + t * 2.70;

    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (occ[i]) {
          if (isTie[i]) {
            out[i] = pick(tie, baseVal[i], x, y, 0.30);
          } else {
            const dist = Math.abs(uCoord[i] - wavePos);
            const sheen = Math.exp(-dist * dist * 16.0) * 0.28;
            out[i] = pick(silk, baseVal[i] + sheen, x, y, 0.42);
          }
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = (y > 96 || x > 112) ? outD : y < 56 ? outL : outM;
        } else if (y > 106 && occ[i - S * 2]) {
          out[i] = outD;
        }
      }
    }

    // Subtle delicate pearl sparkle gliding atop the bright crest of the silk wave
    const spU = wavePos * 56;
    if (Math.abs(spU) > 10 && Math.abs(spU) < 46) {
      const sx = Math.round(cx + spU * Math.cos(ang));
      const sy = Math.round(cy + spU * Math.sin(ang) - 6);
      if (occ[sy * S + sx] && !isTie[sy * S + sx]) {
        for (let k = -3; k <= 3; k++) {
          if (sx + k > 3 && sx + k < S - 3) out[sy * S + sx + k] = col("#ffffff");
          if (sy + k > 3 && sy + k < S - 3) out[(sy + k) * S + sx] = col("#ffffff");
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return spun_raw_silk_skein_hi;
},
function(){
const woven_bamboo_colander_hi = (() => {
  // 竹ざる（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  };
  const makeRamp = list => {
    const src = list.map(hx), r = new Uint32Array(25);
    for (let i = 0; i < 25; i++) {
      const p = i / 24 * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = lerp(src[k], src[k + 1], p - k);
    }
    return r;
  };
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const sample = (ramp, t, x, y) => {
    const d = (BM[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.08;
    const i = Math.round((t + d) * 24);
    return ramp[i < 0 ? 0 : i > 24 ? 24 : i];
  };
  const R_BAM = makeRamp(["#3e200e", "#6b3b18", "#9e5f23", "#cc8f3c", "#ebc066", "#fcedae"]);
  const R_RIM = makeRamp(["#4a2710", "#7c4519", "#b5742c", "#e4b252", "#fff0aa"]);
  const K = hx("#2d180e"), W = hx("#fffbe8");
  const buf = new Uint32Array(S * S);
  const rim = (b, col) => {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i);
    }
    for (const i of add) b[i] = col;
  };
  const bamboo = (x, y, u, v, inner) => {
    const ax = x + y, ay = x - y;
    const cell = (Math.floor(ax / 11) + Math.floor(ay / 11)) & 1;
    const localA = ((ax % 11) + 11) % 11, localB = ((ay % 11) + 11) % 11;
    const pos = cell === 0 ? localA : localB;
    const fiber = Math.sin((cell === 0 ? ay : ax) * 0.65) * 0.03;
    let l = inner ? (0.52 - 0.22 * u - 0.24 * v + (u * u + v * v) * 0.14) : (0.5 - 0.32 * u - 0.14 * v);
    if (cell === 0) l += 0.12; else l -= 0.08;
    if (pos === 0 || pos === 10) l -= 0.32;
    else if (pos === 2 || pos === 3) l += 0.16;
    if (inner && v < -0.58) l -= 0.22;
    if (!inner && v > 0.62) l -= 0.2;
    return sample(R_BAM, l + fiber, x, y);
  };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const a = f * Math.PI * 2 / N;
    const cx = 82 + Math.round(Math.sin(a) * 3), cy = 78 + Math.round(Math.sin(a * 2) * 2.5);
    const rx = 59, ry = 39;
    for (let y = cy + 3; y <= cy + 54; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const u = (x - cx) / rx, maxY = cy + 3 + Math.sqrt(Math.max(0, 1 - u * u)) * 47;
      if (y <= maxY) buf[y * S + x] = bamboo(x, y, u, (y - (cy + 3)) / 47, false);
    }
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 0.94) buf[y * S + x] = bamboo(x, y, u, v, true);
    }
    // Wrapped double bamboo hoop rim + binding knots
    for (let th = 0; th < 360; th += 0.5) {
      const rad = th * Math.PI / 180;
      const bx = cx + Math.cos(rad) * rx, by = cy + Math.sin(rad) * ry;
      for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
        if (i * i + j * j <= 24) {
          const t = 0.62 - i * 0.04 - j * 0.08 - Math.cos(rad) * 0.14;
          const xx = Math.round(bx + i), yy = Math.round(by + j);
          if (xx > 1 && yy > 1 && xx < S - 2 && yy < S - 2) buf[yy * S + xx] = sample(R_RIM, t, xx, yy);
        }
      }
    }
    for (let k = 0; k < 12; k++) {
      const rad = k * Math.PI / 6 + 0.14;
      const bx = Math.round(cx + Math.cos(rad) * rx), by = Math.round(cy + Math.sin(rad) * ry);
      for (let j = -5; j <= 5; j++) for (let i = -1; i <= 2; i++) buf[(by + j) * S + (bx + i)] = sample(R_RIM, i === 0 ? 0.85 : i === 1 ? 0.45 : 0.15, bx + i, by + j);
    }
    // Smooth warm luster gleam sweeping diagonally across bamboo weave
    const sh = f * 4.2 - 72;
    for (let y = cy - ry + 6; y <= cy + ry - 6; y++) for (let x = cx - rx + 8; x <= cx + rx - 8; x++) {
      const u = (x - cx) / (rx - 6), v = (y - cy) / (ry - 5);
      if (u * u + v * v > 0.88) continue;
      const d = Math.abs((x - cx) + (y - cy) * 0.72 - sh);
      if (d < 5) buf[y * S + x] = lerp(buf[y * S + x], W, (1 - d / 5) * 0.45);
    }
    rim(buf, K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return woven_bamboo_colander_hi;
},
function(){
const arcane_rune_ring_glow_hi = (() => {
  // 蒼い魔法陣リング（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = { K: hx("#0e1634"), d: hx("#1c3a88"), b: hx("#2d70dc"), c: hx("#56baff"), l: hx("#9ceeff"), W: hx("#f4fdff") };
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 3 && y > 3 && x < S - 4 && y < S - 4) out[y * S + x] = c; };
  const line = (x0, y0, x1, y1, w, c) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      for (let j = -w; j <= w; j++) for (let k = -w; k <= w; k++) if (j * j + k * k <= w * w) dot(x + k, y + j, c);
    }
  };
  const ring = (cx, cy, r, w, c1, c2) => {
    for (let y = Math.floor(cy - r - w - 1); y <= Math.ceil(cy + r + w + 1); y++) {
      for (let x = Math.floor(cx - r - w - 1); x <= Math.ceil(cx + r + w + 1); x++) {
        const d = Math.abs(Math.hypot(x - cx, y - cy) - r);
        if (d <= w) dot(x, y, d > w - 1.5 ? P.K : d < w * 0.42 ? c2 : c1);
      }
    }
  };
  const motes = [[40, 0, 1], [56, 12, 0], [82, 24, 1], [108, 8, 0], [122, 19, 1], [66, 36, 0], [99, 41, 0]];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const cx = 82, cy = 84 + Math.round(Math.sin(a) * 4), pulse = 0.5 + 0.5 * Math.sin(a * 2);
    ring(cx, cy, 58, 6.2, P.b, P.c);
    ring(cx, cy, 45, 4.2, P.d, P.l);
    ring(cx, cy, 25, 3.0, P.b, P.l);
    for (let i = 0; i < 16; i++) {
      const th = a + i * Math.PI / 8;
      line(cx + Math.cos(th) * 47, cy + Math.sin(th) * 47, cx + Math.cos(th) * 55, cy + Math.sin(th) * 55, 1.4, i % 2 ? P.l : P.W);
    }
    for (const [off, col] of [[-a, P.b], [-a + Math.PI / 3, P.c]]) {
      const pts = [0, 1, 2].map(k => [cx + Math.cos(off + k * Math.PI * 2 / 3) * 42, cy + Math.sin(off + k * Math.PI * 2 / 3) * 42]);
      for (let k = 0; k < 3; k++) line(pts[k][0], pts[k][1], pts[(k + 1) % 3][0], pts[(k + 1) % 3][1], 2.8, P.K);
      for (let k = 0; k < 3; k++) line(pts[k][0], pts[k][1], pts[(k + 1) % 3][0], pts[(k + 1) % 3][1], 1.5, col);
      for (let k = 0; k < 3; k++) line(pts[k][0], pts[k][1], pts[(k + 1) % 3][0], pts[(k + 1) % 3][1], 0.5, P.W);
    }
    for (let k = 0; k < 4; k++) {
      const th = a * 2 + k * Math.PI / 2, nx = cx + Math.cos(th) * 58, ny = cy + Math.sin(th) * 58;
      for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= 7) dot(nx + dx, ny + dy, d > 5.5 ? P.K : d < 3 ? P.W : P.l);
      }
    }
    const cr = Math.round(12 + pulse * 3);
    for (let dy = -cr - 2; dy <= cr + 2; dy++) for (let dx = -cr - 2; dx <= cr + 2; dx++) {
      const d = Math.abs(dx) + Math.abs(dy);
      if (d <= cr + 2) dot(cx + dx, cy + dy, d > cr ? P.K : d < cr * 0.45 ? P.W : d < cr * 0.78 ? P.l : P.c);
    }
    for (const [mx, ph, big] of motes) {
      const u = ((f + ph) % 48) / 48, x = mx + Math.sin(u * Math.PI * 4 + ph) * 6, y = 132 - u * 108;
      if (y > 14 && y < 146) {
        if (big) { for (let k = -4; k <= 4; k++) { dot(x + k, y, Math.abs(k) < 2 ? P.W : P.l); dot(x, y + k, Math.abs(k) < 2 ? P.W : P.l); } }
        else { dot(x, y, P.W); dot(x + 1, y, P.c); dot(x, y + 1, P.l); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return arcane_rune_ring_glow_hi;
},
function(){
const silver_key_inventory_hi = (() => {
  // 銀の鍵インベントリ枠（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => {
    t = Math.max(0, Math.min(1, t));
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  };
  const K = hx("#0e1124"), W = hx("#ffffff"), cy = hx("#8ef2ff"), cyD = hx("#2888c8");
  const g0 = hx("#5c3d12"), g1 = hx("#c4922e"), g2 = hx("#fae070");
  const n0 = hx("#121c3e"), n1 = hx("#1e3168"), n2 = hx("#3659a4");
  const s0 = hx("#3c4a66"), s1 = hx("#7f94b8"), s2 = hx("#cedbf0");
  const rrect = (x0, y0, w, h, r, fn) => {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (dx * dx + dy * dy <= r * r + 0.5) out[y * S + x] = typeof fn === "function" ? fn(x, y) : fn;
    }
  };
  const spark = (cx, cy0, r) => {
    for (let k = -r; k <= r; k++) { out[cy0 * S + (cx + k)] = Math.abs(k) < r * 0.5 ? W : cy; out[(cy0 + k) * S + cx] = Math.abs(k) < r * 0.5 ? W : cy; }
  };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const sweep = f * 6.0 - 44, pulse = 0.5 + 0.5 * Math.sin(f * Math.PI * 2 / N);
    rrect(19, 19, 126, 126, 15, K);
    rrect(23, 23, 118, 118, 12, (x, y) => {
      const band = Math.max(0, 1 - Math.abs((x + y - 38) - sweep) / 14);
      const base = (x < 30 || y < 30) ? g2 : (x > 134 || y > 134) ? g0 : g1;
      return lerp(base, W, band * 0.72);
    });
    rrect(31, 31, 102, 102, 8, K);
    rrect(34, 34, 96, 96, 6, (x, y) => {
      const d = Math.hypot(x - 82, y - 82) / 56;
      const base = lerp(n2, n0, d * 0.9 - pulse * 0.1);
      const band = Math.max(0, 1 - Math.abs((x + y - 38) - sweep) / 12);
      return lerp(base, cy, band * 0.65);
    });
    for (const [rx, ry] of [[27, 27], [136, 27], [27, 136], [136, 136]]) rrect(rx - 3, ry - 3, 6, 6, 3, g2);
    // Detailed metallic silver key with specular sheen
    const key = new Uint32Array(S * S);
    const ca = 0.707, sa = -0.707;
    const putR = (u, v, c) => { const x = Math.round(82 + u * ca - v * sa), y = Math.round(82 + u * sa + v * ca); if (x > 3 && y > 3 && x < S - 4 && y < S - 4) key[y * S + x] = c; };
    for (let v = -26; v <= 26; v += 0.6) for (let u = -50; u <= -8; u += 0.6) {
      const d = Math.hypot((u + 29) / 19, v / 21);
      if (d <= 1 && d >= 0.48) {
        const l = 0.62 - 0.35 * ((u + 29) / 19) - 0.45 * (v / 21);
        putR(u, v, lerp(s0, l > 0.72 ? W : s2, Math.max(0, Math.min(1, l))));
      }
    }
    for (const [bu, bv, r] of [[-49, 0, 6], [-29, -22, 4.8], [-29, 22, 4.8]]) {
      for (let dv = -r; dv <= r; dv += 0.6) for (let du = -r; du <= r; du += 0.6) if (du * du + dv * dv <= r * r) putR(bu + du, bv + dv, lerp(s0, s2, 0.7 - dv / r * 0.4));
    }
    for (let v = -8; v <= 8; v += 0.6) for (let u = -37; u <= -21; u += 0.6) if (Math.abs(u + 29) + Math.abs(v) <= 8) putR(u, v, v < 0 ? cy : cyD);
    for (let v = -11; v <= 11; v += 0.6) for (let u = -10; u <= -4; u += 0.6) putR(u, v, lerp(s0, W, 0.6 - v / 22));
    for (let v = -5.5; v <= 5.5; v += 0.6) for (let u = -4; u <= 47; u += 0.6) putR(u, v, lerp(s0, v < -1 ? W : s2, 0.8 - Math.abs(v) / 8));
    for (let v = 5; v <= 22; v += 0.6) for (let u = 23; u <= 30; u += 0.6) putR(u, v, u < 26 ? s2 : s0);
    for (let v = 14; v <= 22; v += 0.6) for (let u = 30; u <= 36; u += 0.6) putR(u, v, s1);
    for (let v = 5; v <= 24; v += 0.6) for (let u = 36; u <= 44; u += 0.6) putR(u, v, u < 40 ? s2 : s0);
    const ol = [];
    for (let y = 32; y < 132; y++) for (let x = 32; x < 132; x++) {
      const i = y * S + x;
      if (!key[i] && (key[i - 1] || key[i + 1] || key[i - S] || key[i + S] || key[i - 2] || key[i + 2] || key[i - 2 * S] || key[i + 2 * S])) ol.push(i);
    }
    for (const i of ol) out[i] = K;
    for (let i = 0; i < S * S; i++) if (key[i]) {
      const x = i % S, y = (i / S) | 0, b = Math.max(0, 1 - Math.abs((x + y - 38) - sweep) / 8);
      out[i] = lerp(key[i], W, b * 0.85);
    }
    const sp1 = (f + 4) % 48; if (sp1 < 10) spark(116, 48, [0, 2, 4, 6, 8, 6, 4, 2, 1, 0][sp1]);
    const sp2 = (f + 28) % 48; if (sp2 < 10) spark(48, 116, [0, 2, 4, 6, 6, 4, 2, 1, 0, 0][sp2]);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return silver_key_inventory_hi;
},
function(){
const yellow_harbor_tugboat_hi = (() => {
  // 黄色いタグボート（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => {
    t = Math.max(0, Math.min(1, t));
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  };
  const P = { K: hx("#1d1624"), r0: hx("#5e1420"), r1: hx("#c82e36"), r2: hx("#ff806a"), y0: hx("#9c6010"), y1: hx("#ffc82c"), y2: hx("#fff29c"), w0: hx("#b4bed2"), w1: hx("#ffffff"), g0: hx("#1e5a8c"), g1: hx("#9ceeff"), b0: hx("#14427a"), b1: hx("#267cd6"), b2: hx("#90e2ff"), t0: hx("#262432"), t1: hx("#545066") };
  const rim = (b, col) => {
    const add = [];
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i);
    }
    for (const i of add) b[i] = col;
  };
  const rect = (b, x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i > 1 && j > 1 && i < S - 2 && j < S - 2) b[j * S + i] = typeof fn === "function" ? fn(i, j) : fn; };
  const ell = (b, cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1 && x > 1 && y > 1 && x < S - 2 && y < S - 2) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn;
    }
  };
  const smoke = new Uint32Array(S * S), boat = new Uint32Array(S * S), wave = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    smoke.fill(0); boat.fill(0); wave.fill(0);
    const a = f * Math.PI * 2 / N, bob = Math.round(Math.sin(a * 2) * 3.5), bx = Math.round(Math.cos(a * 2) * 2);
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48, sx = 57 - t * 32 + Math.sin(t * Math.PI * 3 + i) * 3, sy = 48 - t * 28 + bob * (1 - t), r = 6 + Math.sin(t * Math.PI) * 8;
      if (sy > 16 && sx > 16) ell(smoke, sx, sy, r, r * 0.82, (x, y, u, v) => lerp(P.w0, P.w1, 0.72 - u * 0.35 - v * 0.4));
    }
    rim(smoke, P.t1);
    rect(boat, 85 + bx, 48 + bob, 4, 17, P.t0);
    ell(boat, 87 + bx, 47 + bob, 3.2, 3.2, f % 16 < 8 ? P.r2 : P.y2);
    rect(boat, 50 + bx, 49 + bob, 22, 35, (x, y) => {
      const u = (x - (50 + bx)) / 22;
      if (y >= 59 + bob && y < 67 + bob) return lerp(P.w0, P.w1, 0.9 - u * 0.6);
      return lerp(P.r0, P.r2, 0.88 - u * 0.8);
    });
    rect(boat, 48 + bx, 46 + bob, 26, 5, P.t1);
    rect(boat, 70 + bx, 63 + bob, 38, 33, (x, y) => lerp(P.y0, P.y2, 0.9 - (x - (70 + bx)) / 44));
    rect(boat, 67 + bx, 59 + bob, 44, 6, P.w1);
    for (const wx of [75, 86, 97]) rect(boat, wx + bx, 69 + bob, 8, 12, (x, y) => lerp(P.g0, P.g1, 0.9 - ((x - (wx + bx)) / 10 + (y - (69 + bob)) / 14)));
    rect(boat, 35 + bx, 87 + bob, 75, 16, (x, y) => y < 91 + bob ? P.w1 : lerp(P.y0, P.y1, 0.8 - (y - (91 + bob)) / 18));
    ell(boat, 50 + bx, 95 + bob, 5, 5, (x, y, u, v) => lerp(P.g0, P.g1, 0.5 - u * 0.5 - v * 0.5));
    for (let y = 97; y <= 122; y++) {
      const t = (y - 97) / 25, xL = Math.floor(19 + t * 9 + bx), xR = Math.ceil(142 - t * 9 + bx);
      for (let x = xL; x <= xR; x++) boat[(y + bob) * S + x] = y < 101 ? P.y1 : lerp(P.r1, P.r0, Math.max(0, (y - 104) / 18));
    }
    for (const tx of [42, 67, 92, 117]) { ell(boat, tx + bx, 108 + bob, 6.2, 6.2, P.t0); ell(boat, tx + bx, 108 + bob, 2.8, 2.8, P.r0); }
    rim(boat, P.K);
    for (let x = 16; x <= 147; x++) {
      const wy = Math.round(120 + Math.sin(x * 0.11 + a * 2) * 4 + Math.sin(x * 0.22 - a * 4) * 1.5);
      for (let y = wy; y <= 136; y++) wave[y * S + x] = y < wy + 3 ? ((x + f) % 7 < 4 ? P.w1 : P.b2) : lerp(P.b1, P.b0, (y - wy) / 18);
    }
    rim(wave, P.K);
    for (let i = 0; i < S * S; i++) out[i] = wave[i] || boat[i] || smoke[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return yellow_harbor_tugboat_hi;
},
function(){
const stone_dovecote_tower_hi = (() => {
  // 石造りの鳩舎塔（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const P = { K: hx("#231922"), s0: hx("#4f4c58"), s1: hx("#9c95a0"), s2: hx("#e6ddd2"), r0: hx("#5c1c18"), r1: hx("#c44a32"), r2: hx("#f0885c"), w0: hx("#3d2214"), w1: hx("#9c683b"), g0: hx("#2d5228"), g1: hx("#78b84e"), W: hx("#ffffff"), b: hx("#f0a430") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const rect = (b, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) b[j * S + i] = c; };
  const base = new Uint32Array(S * S);
  ell(base, 82, 136, 46, 11, (x, y, u, v) => lerp(P.g1, P.g0, Math.max(0, v + 0.2)));
  for (let y = 63; y <= 136; y++) {
    const t = (y - 63) / 73, hw = 32 + t * 6;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw, row = Math.floor((y - 63) / 9), col = Math.floor((x + (row & 1) * 7) / 14);
      const mortar = (y - 63) % 9 === 0 || ((x + (row & 1) * 7) % 14 + 14) % 14 === 0;
      const n = (hash(col, row) - 0.5) * 0.16;
      const l = 0.62 - 0.42 * u + n - (y < 71 ? 0.22 : 0) - (mortar ? 0.35 : 0);
      base[y * S + x] = y > 125 && hash(x, y) > 0.62 ? P.g1 : lerp(P.s0, P.s2, l);
    }
  }
  for (const by of [72, 105]) rect(base, 45, by, 74, 4, P.s2), rect(base, 45, by + 3, 74, 2, P.s0);
  for (let y = 112; y <= 136; y++) for (let x = 71; x <= 93; x++) {
    if (y < 122 && Math.hypot(x - 82, y - 122) > 11) continue;
    base[y * S + x] = (x % 5 === 0 || x === 71 || x === 93) ? P.w0 : lerp(P.w1, P.w0, (x - 71) / 26);
  }
  for (const [hx0, hy] of [[60, 88], [102, 88], [62, 100], [100, 100], [82, 100]]) { rect(base, hx0 - 4, hy - 5, 8, 9, P.K); rect(base, hx0 - 6, hy + 4, 12, 3, P.w1); }
  rect(base, 73, 78, 18, 15, P.K); rect(base, 69, 92, 26, 4, P.w1);
  for (let y = 22; y <= 70; y++) {
    const t = (y - 22) / 48, hw = 3 + t * 46;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw, row = Math.floor((y - 22) / 7);
      const tile = (y - 22) % 7 === 0 || ((x + row * 5) % 9 === 0 && (y - 22) % 7 > 3);
      base[y * S + x] = lerp(P.r0, P.r2, 0.65 - 0.55 * u - (tile ? 0.28 : 0) + hash(x >> 2, y >> 2) * 0.08);
    }
  }
  rect(base, 79, 15, 6, 8, P.s1);
  rim(base, P.K);
  const dove = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    dove.fill(0);
    const a = f * Math.PI * 2 / N, wy = Math.round(Math.sin(a * 8) * 6), dy = Math.round(Math.max(0, Math.sin(a)) * 4);
    ell(dove, 68, 84 - dy + wy, 9, 4, P.W); ell(dove, 96, 84 - dy - wy * 0.6, 9, 4, P.s2);
    ell(dove, 82, 87 - dy, 8.2, 6.8, P.W); ell(dove, 82, 80 - dy, 5.8, 5.2, P.W);
    rect(dove, 85, 80 - dy, 2, 2, P.K); rect(dove, 87, 81 - dy, 3, 2, P.b);
    const fx = Math.round(118 + Math.cos(a) * 14), fy = Math.round(38 + Math.sin(a * 2) * 8);
    ell(dove, fx, fy, 4, 3, P.W);
    rim(dove, P.K);
    for (let i = 0; i < S * S; i++) out[i] = dove[i] || base[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return stone_dovecote_tower_hi;
}
]);
