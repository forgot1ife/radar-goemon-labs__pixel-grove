window.pixelBatch("6651-hi",[
function(){
const compass_quest_marker_hi = (() => {
  // 目的を指す黄金クエスト針 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_GOLD = [
    hex("#4d2511"), hex("#753c14"), hex("#a15919"), hex("#c97b1e"),
    hex("#e8a027"), hex("#fac43e"), hex("#ffe169"), hex("#fff2a6"), hex("#fffbe0")
  ];
  const R_BLUE = [
    hex("#0e1f4d"), hex("#153273"), hex("#1d4999"), hex("#2b66bd"),
    hex("#4086db"), hex("#65a9f0"), hex("#96cbff")
  ];
  const R_RUBY = [
    hex("#591229"), hex("#a32142"), hex("#e64560"), hex("#ff99a8")
  ];
  const OUT_DARK = hex("#2d1610");
  const OUT_WARM = hex("#5c2e13");

  const cx = 82, cy = 83;
  const rOuter = 54, rInner = 40;

  // Pre-bake ornate compass base dial with 4 cardinal triangular brass fins & sapphire enamel face
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const idx = y * N + x;

      // 4 cardinal diamond-shaped sculpted brass finials at N, E, S, W
      const finLen = 68;
      let inFin = false, finVal = 0;
      const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (const [ux, uy] of dirs) {
        const proj = dx * ux + dy * uy;
        const perp = Math.abs(dx * -uy + dy * ux);
        if (proj >= 48 && proj <= finLen) {
          const w = (finLen - proj) / (finLen - 48) * 14.5;
          if (perp <= w) {
            inFin = true;
            const side = (dx * -uy + dy * ux) < 0 ? 1 : -1;
            const ridge = 1.0 - perp / Math.max(0.5, w);
            const lit = (ux * -0.5 + uy * -0.7) * 0.25 + side * 0.16;
            finVal = clamp(0.42 + ridge * 0.34 + lit, 0.08, 0.98);
          }
        }
      }
      if (inFin) {
        mask[idx] = 1;
        base[idx] = pick(R_GOLD, finVal, x, y, 0.35);
        continue;
      }

      if (d <= rOuter) {
        mask[idx] = 1;
        if (d > rInner) {
          // Thick beveled brushed golden-brass bezel ring
          const ringU = (d - rInner) / (rOuter - rInner);
          const bevel = Math.sin(ringU * Math.PI);
          const nx = dx / d, ny = dy / d;
          const ndl = clamp(0.46 - 0.56 * nx - 0.62 * ny, 0, 1);
          const grain = (hash2(x, y) - 0.5) * 0.04;
          let val = 0.16 + ndl * 0.56 + bevel * 0.28 + grain;
          // Recessed inner & outer ring grooves
          if (ringU < 0.12 || ringU > 0.89) val -= 0.22;
          // Engraved degree notches around rim
          const tick = ((ang + Math.PI) / (Math.PI * 2)) * 24;
          const tf = Math.abs(tick - Math.round(tick));
          if (ringU > 0.22 && ringU < 0.78 && tf < 0.07) val -= 0.16;
          base[idx] = pick(R_GOLD, clamp(val, 0.03, 0.99), x, y, 0.42);
        } else {
          // Deep royal sapphire enamel compass face
          const u = d / rInner;
          const nx = dx / rInner, ny = dy / rInner;
          const ndl = clamp(0.44 - 0.45 * nx - 0.58 * ny, 0, 1);
          let val = 0.20 + ndl * 0.42 + (1.0 - u) * 0.26;
          // Inner AO rim shadow beneath bezel
          if (u > 0.84) val -= ((u - 0.84) / 0.16) * 0.36;
          // Glossy curved upper-left glass highlight arc
          if (dx < -4 && dy < -6 && Math.abs(u - 0.62) < 0.14) val += 0.26;
          if (dx < -6 && dy < -8 && Math.hypot(dx + 18, dy + 18) < 9) val += 0.22;
          base[idx] = pick(R_BLUE, clamp(val, 0.04, 0.98), x, y, 0.48);

          // Fine gold radial compass tick marks on dial
          const tickAng = ((ang + Math.PI) / (Math.PI * 2)) * 16;
          const distTick = Math.abs(tickAng - Math.round(tickAng));
          if (u > 0.72 && u < 0.93 && distTick < 0.055) {
            base[idx] = Math.round(tickAng) % 4 === 0 ? R_GOLD[6] : R_GOLD[4];
          }
          // Subtle compass rose crosshairs etched inside dial
          if (u < 0.70 && (Math.abs(dx) < 1.0 || Math.abs(dy) < 1.0 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.0)) {
            if ((Math.abs(dx) + Math.abs(dy)) % 4 !== 0) base[idx] = R_BLUE[4];
          }
        }
      }
    }
  }

  // 8 ornate brass rivets + 4 cardinal ruby micro-gems embedded in bezel
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 47);
    const ry = Math.round(cy + Math.sin(a) * 47);
    const isCard = i % 2 === 0;
    const rr = isCard ? 4 : 2.6;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const dd = Math.hypot(dx, dy);
      if (dd <= rr) {
        const idx = (ry + dy) * N + rx + dx;
        if (isCard) {
          base[idx] = pick(R_RUBY, clamp(0.65 - dx * 0.14 - dy * 0.18, 0.08, 0.98), rx + dx, ry + dy, 0.25);
        } else {
          base[idx] = pick(R_GOLD, clamp(0.75 - dx * 0.2 - dy * 0.22, 0.1, 0.98), rx + dx, ry + dy, 0.25);
        }
      }
    }
  }

  // Selective outline around pre-baked compass dial
  const sprite = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (mask[i]) { sprite[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        sprite[i] = y > 96 || mask[i - N] ? OUT_DARK : OUT_WARM;
      }
    }
  }
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 110 && mask[i - N] && !mask[i + N]) sprite[i] = OUT_DARK;
    }
  }

  // Draw crisp beveled golden quest arrow rotated smoothly around dial center
  function drawArrow(ang, scale) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const minX = cx - 42, maxX = cx + 42, minY = cy - 42, maxY = cy + 42;

    // Arrow local silhouette (pointing +X before rotation)
    const tip = 31 * scale;
    const headBase = 4 * scale;
    const headW = 19 * scale;
    const shaftW = 8.2 * scale;
    const tail = -23 * scale;
    const tailNotch = -14 * scale;

    function inArrow(u, v) {
      if (u > tip || u < tail) return 0;
      if (u >= headBase) {
        const w = headW * (1.0 - (u - headBase) / (tip - headBase));
        return Math.abs(v) <= w ? 1 : 0;
      }
      if (u < tailNotch) {
        const notchW = shaftW * ((tailNotch - u) / (tailNotch - tail)) * 0.85;
        return Math.abs(v) <= shaftW && Math.abs(v) >= notchW ? 1 : 0;
      }
      return Math.abs(v) <= shaftW ? 1 : 0;
    }

    // Soft cast shadow onto blue dial face first
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx - 2, dy = y - cy - 4;
        const u = dx * ca + dy * sa;
        const v = dx * nx + dy * ny;
        if (inArrow(u, v)) out[y * N + x] = R_BLUE[0];
      }
    }

    // Arrow outline + richly faceted dual-plane prism gold fill
    const aBuf = new Uint8Array(85 * 85);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = dx * nx + dy * ny;
        if (!inArrow(u, v)) continue;
        aBuf[(y - minY) * 85 + (x - minX)] = 1;
        // Crisp faceted ridge right down v=0 centerline!
        const distFromEdge = u >= headBase
          ? Math.max(0, headW * (1.0 - (u - headBase) / (tip - headBase)) - Math.abs(v))
          : Math.max(0, shaftW - Math.abs(v));
        const bevel = clamp(distFromEdge / 6.0, 0, 1);
        const litFace = v < 0 ? 0.72 + bevel * 0.24 + (u > 10 ? 0.08 : 0)
                              : 0.30 + bevel * 0.22 + (u > 10 ? 0.12 : 0);
        // Subtle crisp white-gold glint near ridge & arrowhead edge
        const ridge = Math.abs(v) < 1.2 ? 0.14 : 0;
        out[y * N + x] = pick(R_GOLD, clamp(litFace + ridge, 0.14, 0.99), x, y, 0.35);
      }
    }
    // Crisp dark bronze outline hugging arrow silhouette
    for (let y = minY + 1; y < maxY; y++) {
      for (let x = minX + 1; x < maxX; x++) {
        const ai = (y - minY) * 85 + (x - minX);
        if (aBuf[ai]) continue;
        if (aBuf[ai - 1] || aBuf[ai + 1] || aBuf[ai - 85] || aBuf[ai + 85]) {
          out[y * N + x] = OUT_DARK;
        }
      }
    }
    // Center jeweled brass pivot pin
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const dd = Math.hypot(dx, dy);
      if (dd <= 4.2) out[(cy + dy) * N + cx + dx] = dd < 1.8 ? R_GOLD[8] : pick(R_GOLD, 0.45 - dx * 0.1 - dy * 0.12, cx + dx, cy + dy, 0.2);
      else if (dd <= 5.2) out[(cy + dy) * N + cx + dx] = OUT_DARK;
    }
  }

  function putSpark(sx, sy, rad) {
    sx = Math.round(sx); sy = Math.round(sy);
    const r = Math.round(rad);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const c = Math.abs(d) < r * 0.4 ? R_GOLD[8] : R_GOLD[6];
      if (sx + d >= 3 && sx + d <= N - 4 && sy >= 3 && sy <= N - 4) out[sy * N + sx + d] = c;
      if (sy + d >= 3 && sy + d <= N - 4 && sx >= 3 && sx <= N - 4) out[(sy + d) * N + sx] = c;
    }
  }

  return function(frame = 0) {
    out.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Playful compass needle swing settling cleanly toward upper-right target (-45deg)!
    let angOffset = 0;
    if (t < 24) {
      const u = t / 24;
      angOffset = Math.sin(u * Math.PI * 2.0) * 0.42 * (1 - u);
    } else {
      angOffset = Math.sin(((t - 24) / 24) * Math.PI * 2.0) * 0.08;
    }
    const targetAng = -Math.PI * 0.26 + angOffset;
    const lockPop = t >= 20 && t <= 28 ? 1.0 + Math.sin(((t - 20) / 8) * Math.PI) * 0.12 : 1.0;

    drawArrow(targetAng, lockPop);

    // Sparkling cardinal quest pings
    const g1 = Math.max(0, Math.sin(ph * 2.0 + 0.5));
    const g2 = Math.max(0, Math.sin(ph * 2.0 + 3.6));
    if (g1 > 0.25) putSpark(130, 34, 2 + g1 * 4);
    if (g2 > 0.25) putSpark(34, 130, 1.5 + g2 * 3.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return compass_quest_marker_hi;
},
function(){
const wooden_cable_gondola_hi = (() => {
  // 山の赤い空中ロープウェイゴンドラ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const cab = new Uint32Array(N * N);
  const cabMask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_RED = [
    hex("#4d1323"), hex("#7a1c2e"), hex("#ab2635"), hex("#d43a3e"),
    hex("#ec5b52"), hex("#ff8878"), hex("#ffc2b5")
  ];
  const R_CREAM = [
    hex("#7a7078"), hex("#a89fa3"), hex("#d1c7c2"), hex("#ebe3da"),
    hex("#f7f2eb"), hex("#fffdf8")
  ];
  const R_WOOD = [
    hex("#452319"), hex("#693722"), hex("#94502b"), hex("#bd6e37"), hex("#de924c")
  ];
  const R_STEEL = [
    hex("#262b3d"), hex("#3e4861"), hex("#5e6d8a"), hex("#8799b5"), hex("#bccbe0"), hex("#e6eef7")
  ];
  const R_GLASS = [
    hex("#1e3d6e"), hex("#2e5d9c"), hex("#4784c9"), hex("#70b0eb"), hex("#a8d8fa"), hex("#e8f7ff")
  ];
  const OUT_DARK = hex("#241724");
  const OUT_MID = hex("#45282c");

  // Pre-bake the charming vintage alpine red-and-cream boxy cabin (pivot at top hanger mount 82, 46)
  const wHalf = 46, hTop = 58, hBot = 136;
  const cx = 82;

  // Rounded cabin silhouette helper
  function inCabin(x, y) {
    const dx = Math.abs(x - cx);
    const dy = y - (hTop + hBot) * 0.5;
    const hw = wHalf - (y < hTop + 14 ? (hTop + 14 - y) * 0.25 : 0);
    const hh = (hBot - hTop) * 0.5;
    const rx = Math.max(0, dx - (hw - 8));
    const ry = Math.max(0, Math.abs(dy) - (hh - 8));
    return Math.hypot(rx, ry) <= 8.0;
  }

  // 1. Curved suspension hanger arm + clamp collar connecting cabin roof to steel pulley carriage
  for (let y = 38; y <= 62; y++) {
    for (let x = cx - 4; x <= cx + 4; x++) {
      const i = y * N + x;
      cabMask[i] = 1;
      const u = (x - (cx - 4)) / 8;
      cab[i] = pick(R_STEEL, clamp(0.18 + Math.sin(u * Math.PI) * 0.65 - (u > 0.6 ? 0.14 : 0), 0.05, 0.95), x, y, 0.35);
    }
  }
  // Roof bracket base plate
  for (let y = 55; y <= 62; y++) for (let x = cx - 18; x <= cx + 18; x++) {
    cabMask[y * N + x] = 1;
    cab[y * N + x] = pick(R_STEEL, clamp(0.55 - (y - 55) * 0.06 - Math.abs(x - cx) * 0.008, 0.1, 0.9), x, y, 0.35);
  }
  // Small curved roof rack luggage rails
  for (let x = cx - 32; x <= cx + 32; x++) {
    if (Math.abs(x - cx) > 16) {
      for (let y = 54; y <= 57; y++) { cabMask[y * N + x] = 1; cab[y * N + x] = R_STEEL[y === 54 ? 4 : 2]; }
    }
  }

  // 2. Main cabin body with side perspective thickness on left, glossy cream upper, cherry red lower, wood molding!
  for (let y = hTop; y <= hBot; y++) {
    for (let x = cx - wHalf; x <= cx + wHalf; x++) {
      if (!inCabin(x, y)) continue;
      const idx = y * N + x;
      cabMask[idx] = 1;
      const u = (x - (cx - wHalf)) / (wHalf * 2); // 0..1 left..right
      const v = (y - hTop) / (hBot - hTop);
      const isLeftTurn = u < 0.11;
      const grain = (hash2(x, y) - 0.5) * 0.035;
      const sideDark = isLeftTurn ? -0.18 : (u > 0.90 ? -0.16 : 0);

      if (v < 0.10) {
        // Painted rounded cream-steel roof cap
        cab[idx] = pick(R_CREAM, clamp(0.84 - Math.abs(u - 0.4) * 0.35 - v * 2.2 + sideDark + grain, 0.1, 0.99), x, y, 0.38);
      } else if (v < 0.51) {
        // Upper warm cream cabin shell surrounding glass panes
        cab[idx] = pick(R_CREAM, clamp(0.76 - (u - 0.25) * 0.22 - (v - 0.10) * 0.24 + sideDark + grain, 0.12, 0.98), x, y, 0.38);
      } else if (v < 0.56) {
        // Vintage polished walnut wood beltline molding strip
        const woodGrain = Math.sin(x * 0.25 + y * 0.9) * 0.06;
        cab[idx] = pick(R_WOOD, clamp(0.62 - (v - 0.51) * 4.5 + sideDark + woodGrain, 0.08, 0.96), x, y, 0.35);
      } else if (v < 0.91) {
        // Glossy cherry-red painted lower hull with subtle vertical center door seam & horizontal highlight
        const doorSeam = (Math.abs(x - (cx - 15)) < 1 || Math.abs(x - (cx + 15)) < 1) ? -0.18 : 0;
        const gloss = v > 0.58 && v < 0.65 && u > 0.15 && u < 0.85 ? 0.18 : 0;
        const woodTrim = (Math.abs(v - 0.89) < 0.025) ? 0.12 : 0;
        cab[idx] = pick(R_RED, clamp(0.72 - (u - 0.25) * 0.25 - (v - 0.56) * 0.85 + sideDark + doorSeam + gloss + woodTrim + grain, 0.04, 0.98), x, y, 0.42);
      } else {
        // Dark steel undercarriage & bottom rubber bumper rail
        cab[idx] = pick(R_STEEL, clamp(0.32 - (v - 0.91) * 2.5 + sideDark, 0.04, 0.85), x, y, 0.35);
      }
    }
  }

  // Brass emblem / cabin number plate centered on lower red hull (vintage "4")
  for (let y = 112; y <= 122; y++) for (let x = cx - 9; x <= cx + 9; x++) {
    const border = y === 112 || y === 122 || x === cx - 9 || x === cx + 9;
    cab[y * N + x] = border ? R_WOOD[1] : (y < 116 ? R_WOOD[4] : R_WOOD[3]);
  }
  // Tiny alpine peak silhouette etched inside brass plate
  for (let dy = -3; dy <= 2; dy++) {
    const w = dy + 3;
    for (let dx = -w; dx <= w; dx++) {
      if (118 + dy <= 120) cab[(118 + dy) * N + cx + dx - 1] = dy < -1 ? R_CREAM[5] : R_WOOD[0];
    }
  }
  for (let dy = -2; dy <= 2; dy++) {
    const w = dy + 2;
    for (let dx = -w; dx <= w; dx++) {
      if (118 + dy <= 120) cab[(118 + dy) * N + cx + dx + 4] = dy < 0 ? R_CREAM[4] : R_WOOD[0];
    }
  }

  // 3. Three rounded-corner panoramic alpine glass panes (with sky reflections!)
  const panes = [
    [cx - 34, 68, 19, 25],
    [cx - 10, 67, 20, 26],
    [cx + 15, 68, 19, 25]
  ];
  for (const [px, py, pw, ph] of panes) {
    for (let y = py - 2; y <= py + ph + 2; y++) {
      for (let x = px - 2; x <= px + pw + 2; x++) {
        const rx = Math.max(0, Math.abs(x - (px + pw * 0.5)) - (pw * 0.5 - 4));
        const ry = Math.max(0, Math.abs(y - (py + ph * 0.5)) - (ph * 0.5 - 4));
        const d = Math.hypot(rx, ry);
        if (d > 5.4) continue;
        const i = y * N + x;
        if (d > 3.8) {
          // Dark rubber gasket frame around glass pane
          cab[i] = R_STEEL[1];
        } else {
          const u = (x - px) / pw;
          const v = (y - py) / ph;
          let gv = 0.25 + (1 - v) * 0.45 + (1 - u) * 0.14;
          // Crisp angled sunlit reflection bands
          const stripe = (x - px) + (y - py) * 0.85;
          if ((stripe > 6 && stripe < 11) || (stripe > 15 && stripe < 17)) gv = 0.94;
          cab[i] = pick(R_GLASS, clamp(gv, 0.05, 0.99), x, y, 0.35);
        }
      }
    }
  }
  // Tiny front headlamp/reflector dot on lower hull corners
  for (const hx of [cx - 32, cx + 32]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) cab[(119 + dy) * N + hx + dx] = dy < 0 ? R_CREAM[5] : R_WOOD[4];
    }
  }

  // Selective outline around pre-baked cabin
  const cabOut = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (cabMask[i]) { cabOut[i] = cab[i]; continue; }
      if (cabMask[i - 1] || cabMask[i + 1] || cabMask[i - N] || cabMask[i + N]) {
        cabOut[i] = y > 96 || cabMask[i - N] ? OUT_DARK : OUT_MID;
      }
    }
  }

  // Draw overhead sloping steel cable & twin-pulley wheel carriage
  function drawCable(slideX) {
    // Diagonal steel haul rope slopes gently upward left->right matching alpine lift
    for (let x = 14; x <= 150; x++) {
      const cy = 44 - (x - 14) * 0.165;
      for (let d = -3; d <= 3; d++) {
        const y = Math.round(cy + d);
        if (y < 4 || y > N - 5) continue;
        const i = y * N + x;
        if (Math.abs(d) === 3) out[i] = OUT_DARK;
        else if (d === -2) out[i] = R_STEEL[4];
        else if (d === -1) out[i] = R_STEEL[5];
        else if (d === 0) out[i] = R_STEEL[3];
        else out[i] = R_STEEL[1];
      }
    }

    // Twin grooved steel pulley carriage hugging cable at pivot
    const px = 82 + slideX;
    const py = 44 - (px - 14) * 0.165;
    for (const ox of [-10, 10]) {
      const wx = Math.round(px + ox), wy = Math.round(py - ox * 0.165 - 1);
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd <= 6.0 && dd >= 4.8) out[(wy + dy) * N + wx + dx] = OUT_DARK;
        else if (dd < 4.8) out[(wy + dy) * N + wx + dx] = dd < 1.8 ? R_STEEL[5] : pick(R_STEEL, 0.55 - dy * 0.08, wx + dx, wy + dy, 0.25);
      }
    }
    // Crossbar yoke uniting pulley wheels
    for (let dx = -12; dx <= 12; dx++) {
      const y0 = Math.round(py - dx * 0.165 + 4);
      for (let dy = 0; dy <= 5; dy++) {
        const x = Math.round(px + dx), y = y0 + dy;
        out[y * N + x] = (dy === 0 || dy === 5 || Math.abs(dx) === 12) ? OUT_DARK : (dy < 3 ? R_STEEL[4] : R_STEEL[2]);
      }
    }
    return [px, py + 4];
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const slideX = Math.sin(ph) * 6.0;
    const swing = Math.sin(ph + 0.6) * 0.075;

    const [pivX, pivY] = drawCable(slideX);
    const ca = Math.cos(swing), sa = Math.sin(swing);

    // Rotate pre-baked cabin smoothly around its pulley hanger pivot
    for (let dy = 0; dy <= 108; dy++) {
      for (let dx = -56; dx <= 56; dx++) {
        const x = Math.round(pivX + dx * ca - dy * sa);
        const y = Math.round(pivY + dx * sa + dy * ca);
        if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
        const sx = Math.round(82 + dx);
        const sy = Math.round(42 + dy);
        if (sx < 3 || sy < 3 || sx >= N - 3 || sy >= N - 3) continue;
        const col = cabOut[sy * N + sx];
        if (col) out[y * N + x] = col;
      }
    }

    // Gentle sunlit breeze speed sparkles trailing slightly beside cabin
    const g1 = Math.max(0, Math.sin(ph * 2.0 + 0.4));
    const g2 = Math.max(0, Math.sin(ph * 2.0 + 2.8));
    if (g1 > 0.35) {
      const sx = Math.round(pivX - 58 - g1 * 4), sy = Math.round(pivY + 34);
      out[sy * N + sx] = R_GLASS[5];
      out[sy * N + sx + 1] = R_GLASS[4];
      out[(sy - 1) * N + sx] = R_GLASS[4];
      out[(sy + 1) * N + sx] = R_GLASS[4];
    }
    if (g2 > 0.35) {
      const sx = Math.round(pivX + 56 + g2 * 3), sy = Math.round(pivY + 52);
      out[sy * N + sx] = R_CREAM[5];
      out[sy * N + sx - 1] = R_CREAM[4];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_cable_gondola_hi;
},
function(){
const brick_bakery_oven_hut_hi = (() => {
  // 煙突から煙立つレンガのパン窯小屋 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_BRICK = [
    hex("#3d1c22"), hex("#632924"), hex("#8c3926"), hex("#b54f2d"),
    hex("#d46e3c"), hex("#ea9358"), hex("#f7bc86")
  ];
  const R_MORTAR = [hex("#594c4c"), hex("#7d706c"), hex("#a3968e"), hex("#c7bab0")];
  const R_STONE = [
    hex("#3b3f4f"), hex("#545b6e"), hex("#747d8f"), hex("#98a1b0"), hex("#bdc4d1")
  ];
  const R_MOSS = [hex("#2d5228"), hex("#477d34"), hex("#6da641"), hex("#98cc5a")];
  const R_FIRE = [
    hex("#59131c"), hex("#9c2419"), hex("#db4d1c"), hex("#f58620"),
    hex("#ffc138"), hex("#ffe97a"), hex("#fffbe0")
  ];
  const R_BREAD = [
    hex("#6b3619"), hex("#9e5522"), hex("#cc7c31"), hex("#ebb054"), hex("#ffdc8f")
  ];
  const R_SMOKE = [hex("#a9b4c9"), hex("#cfd8e8"), hex("#eaf0f8"), hex("#ffffff")];
  const OUT_DARK = hex("#26171d");
  const OUT_WARM = hex("#4c241f");

  const cx = 82;

  function brickColor(x, y, lit) {
    const row = Math.floor(y / 8);
    const ox = (row & 1) * 7;
    const bx = (x + ox) % 14;
    const by = y % 8;
    if (bx === 0 || by === 0) {
      return pick(R_MORTAR, clamp(0.32 + lit * 0.42, 0.08, 0.9), x, y, 0.35);
    }
    const col = Math.floor((x + ox) / 14);
    const tint = (hash2(col * 17, row * 31) - 0.5) * 0.24;
    const bevel = (by === 1 || bx === 1) ? 0.14 : (by === 7 || bx === 13) ? -0.15 : 0;
    const grain = (hash2(x, y) - 0.5) * 0.08;
    return pick(R_BRICK, clamp(lit + tint + bevel + grain, 0.05, 0.98), x, y, 0.42);
  }

  // 1. Tall brick chimney rising on upper-left shoulder
  for (let y = 50; y <= 92; y++) {
    for (let x = 39; x <= 57; x++) {
      const i = y * N + x;
      mask[i] = 1;
      const u = (x - 39) / 18;
      if (y <= 56) {
        // Thick overhanging stone chimney cap
        if (x < 37 || x > 59) continue;
        base[i] = pick(R_STONE, clamp(0.72 - u * 0.34 - (y === 56 ? 0.25 : 0), 0.1, 0.95), x, y, 0.35);
      } else {
        base[i] = brickColor(x, y, 0.68 - u * 0.36);
      }
    }
  }
  // Chimney flared cap sides
  for (let y = 50; y <= 56; y++) for (let x = 36; x <= 60; x++) {
    const i = y * N + x;
    mask[i] = 1;
    base[i] = pick(R_STONE, clamp(0.76 - ((x - 36) / 24) * 0.38 - (y >= 55 ? 0.24 : 0), 0.1, 0.98), x, y, 0.35);
  }

  // 2. Main plump rounded dome brick oven body
  for (let y = 58; y <= 126; y++) {
    for (let x = 28; x <= 136; x++) {
      const dx = (x - cx) / 53.0;
      const dy = (y - 102) / 44.0;
      // Arched dome crown sloping cleanly to straight vertical brick sides
      if (y < 102 && dx * dx + dy * dy > 1.0) continue;
      if (y >= 102 && Math.abs(dx) > 1.0) continue;
      const i = y * N + x;
      mask[i] = 1;
      const nx = dx;
      const ny = y < 102 ? dy : 0;
      const lit = clamp(0.58 - nx * 0.32 - ny * 0.22, 0.16, 0.92);
      base[i] = brickColor(x, y, lit);
      // Soft gradated warm hearth soot darkening just above arch (preserving clean mortar seams!)
      const sootDist = Math.hypot((x - cx) / 22.0, (y - 78) / 11.0);
      if (sootDist < 1.0 && y > 69 && y < 86) {
        base[i] = brickColor(x, y, lit * (0.48 + 0.52 * sootDist));
      }
    }
  }

  // 3. Arched stone hearth voussoir surround + deep glowing hearth cavity
  for (let y = 84; y <= 126; y++) {
    for (let x = cx - 28; x <= cx + 28; x++) {
      const dx = x - cx, dy = y - 104;
      const d = y < 104 ? Math.hypot(dx, dy) : Math.abs(dx);
      if (d <= 28 && d >= 19.5) {
        // Wedge-cut radial arch firebricks / stones framing oven mouth
        const i = y * N + x;
        mask[i] = 1;
        const ang = y < 104 ? Math.atan2(dy, dx) : (dx < 0 ? Math.PI : 0);
        const seg = Math.floor(((ang + Math.PI) / Math.PI) * 7);
        const isSeam = y < 104
          ? Math.abs(((ang + Math.PI) / Math.PI) * 7 - Math.round(((ang + Math.PI) / Math.PI) * 7)) < 0.06
          : (y % 8 === 0);
        const warmGlow = clamp(1.0 - (d - 19.5) / 8.5, 0, 1) * 0.34;
        const lit = 0.45 - (dx / 28) * 0.2 + warmGlow + (hash2(seg, Math.floor(y / 8)) - 0.5) * 0.14;
        base[i] = isSeam ? R_MORTAR[0] : pick(R_BRICK, clamp(lit, 0.12, 0.96), x, y, 0.35);
      } else if (d < 19.5) {
        // Deep hearth interior (live animated flames painted per frame!)
        mask[y * N + x] = 2;
        base[y * N + x] = R_FIRE[0];
      }
    }
  }

  // 4. Heavy stone foundation plinth & hearth ledge + fresh baked golden loaf resting right side!
  for (let y = 124; y <= 140; y++) {
    for (let x = 22; x <= 142; x++) {
      const i = y * N + x;
      mask[i] = 1;
      const sx = x % 18;
      const row = Math.floor((y - 124) / 8);
      const off = (row & 1) * 9;
      const seam = ((x + off) % 18 === 0) || y === 124 || y === 132 || y === 140;
      const stoneLit = 0.62 - ((x - 22) / 120) * 0.28 - (y > 132 ? 0.16 : 0);
      base[i] = seam ? R_STONE[0] : pick(R_STONE, clamp(stoneLit + (hash2(Math.floor((x + off) / 18), row) - 0.5) * 0.18, 0.12, 0.94), x, y, 0.38);
      // Warm orange firelight bounce across stone sill right in front of arch
      if (y < 131 && Math.abs(x - cx) < 28) {
        base[i] = pick(R_BREAD, clamp(0.62 - Math.abs(x - cx) * 0.02 - (y - 124) * 0.05, 0.1, 0.85), x, y, 0.3);
      }
      // Cozy moss tufts along bottom-left corner stones
      if (x < 48 && y > 128 && (Math.sin(x * 0.45) + hash2(x, y) > 0.55)) {
        base[i] = pick(R_MOSS, clamp(0.65 - (y - 128) * 0.04, 0.15, 0.92), x, y, 0.35);
      }
    }
  }
  // Golden crusty loaf peeking out on right stone shelf!
  for (let dy = -8; dy <= 5; dy++) for (let dx = -12; dx <= 12; dx++) {
    if ((dx / 11) ** 2 + (dy / 6.8) ** 2 <= 1.0 && dy <= 4) {
      const x = 126 + dx, y = 119 + dy;
      mask[y * N + x] = 1;
      const slash = (dx + dy * 1.4) % 7;
      const val = clamp(0.76 - dy * 0.08 - dx * 0.025 + (Math.abs(slash) < 1.2 && dy < 1 ? -0.22 : 0), 0.1, 0.98);
      base[y * N + x] = pick(R_BREAD, val, x, y, 0.35);
    }
  }
  // Wooden shelf bracket supporting the loaf
  for (let y = 122; y <= 126; y++) for (let x = 112; x <= 140; x++) {
    mask[y * N + x] = 1;
    base[y * N + x] = pick(R_BREAD, y < 124 ? 0.38 : 0.2, x, y, 0.25);
  }

  // Selective outline pre-baked onto sprite
  const sprite = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (mask[i]) { sprite[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        sprite[i] = y > 110 || mask[i - N] ? OUT_DARK : OUT_WARM;
      }
    }
  }
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 134 && mask[i - N] && !mask[i + N]) sprite[i] = OUT_DARK;
    }
  }

  function drawSmoke(px, py, r) {
    const cr = Math.round(r);
    if (cr < 2) return;
    const cx0 = Math.round(px), cy0 = Math.round(py);
    for (let dy = -cr - 1; dy <= cr + 1; dy++) for (let dx = -cr - 1; dx <= cr + 1; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > cr + 1) continue;
      const x = cx0 + dx, y = cy0 + dy;
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
      const i = y * N + x;
      if (d > cr) { if (!out[i]) out[i] = R_SMOKE[0]; }
      else out[i] = pick(R_SMOKE, clamp(0.72 - (dy / cr) * 0.34 - (dx / cr) * 0.14, 0.1, 0.98), x, y, 0.42);
    }
  }

  return function(frame = 0) {
    out.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;

    // Animated warm dancing hearth fire & glowing logs inside arch cavity!
    for (let y = 85; y <= 125; y++) {
      for (let x = cx - 19; x <= cx + 19; x++) {
        const i = y * N + x;
        if (mask[i] !== 2) continue;
        const u = (x - cx) / 19.0;
        const v = (125 - y) / 40.0; // 0 bottom .. 1 crown
        const sway = Math.sin(ph * 2.0 + v * 4.5) * 0.18 + Math.sin(ph * 3.0 + u * 5.0) * 0.08;
        const flameShape = 1.0 - Math.abs(u + sway * v) * (0.9 + v * 1.1) - v * 0.72;
        const val = clamp(flameShape + (1 - v) * 0.35 + Math.sin(ph * 4.0 + x * 0.4) * 0.08, 0.02, 0.99);
        out[i] = pick(R_FIRE, val, x, y, 0.45);
      }
    }
    // Charred firewood logs crisscrossed at hearth floor
    for (let y = 120; y <= 124; y++) for (let x = cx - 14; x <= cx + 14; x++) {
      if (mask[y * N + x] === 2) {
        out[y * N + x] = (x + y) % 5 === 0 ? R_FIRE[3] : R_FIRE[0];
      }
    }

    // Round white chimney smoke puffs rising happily (`poko-poko`)
    for (let k = 0; k < 4; k++) {
      const u = ((t / 48) + k / 4) % 1.0;
      const sx = 48 + u * 16 + Math.sin(u * Math.PI * 2.0 + k) * 4.5;
      const sy = 46 - u * 30;
      const r = Math.sin(u * Math.PI) * (5.5 + u * 6.5) + 2.5;
      if (u < 0.94) drawSmoke(sx, sy, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brick_bakery_oven_hut_hi;
},
function(){
const emerald_buckler_shield_hi = (() => {
  // 翠玉をはめた丸い小型バックラー 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_STEEL = [
    hex("#1e2538"), hex("#323d57"), hex("#4c5b7a"), hex("#6f80a1"),
    hex("#99a9c4"), hex("#c2cfe3"), hex("#e4ecf5"), hex("#ffffff")
  ];
  const R_GOLD = [
    hex("#522f13"), hex("#87521d"), hex("#bf8129"), hex("#ebb53b"), hex("#ffe26e"), hex("#fff8c7")
  ];
  const R_EMERALD = [
    hex("#0b3b29"), hex("#12613f"), hex("#1b8f55"), hex("#2ec46d"),
    hex("#67e68d"), hex("#b0fac4"), hex("#e8fff0")
  ];
  const R_ARC = [hex("#24a862"), hex("#5de88b"), hex("#c2ffd4")];
  const OUT_DARK = hex("#1b1f33");
  const OUT_MID = hex("#36415c");

  // Angled 3/4 oval buckler rotated gently left-upward (matching 16bit stance!)
  const cx = 81, cy = 83;
  const rx = 50, ry = 59;
  const rot = -0.32;
  const ca = Math.cos(rot), sa = Math.sin(rot);

  // Back side thick forged rim extrusion facing lower-right for true 3D depth!
  for (let y = 14; y < N - 14; y++) {
    for (let x = 14; x < N - 14; x++) {
      const dx = x - (cx + 7), dy = y - (cy + 5);
      const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
      if ((lx / rx) ** 2 + (ly / ry) ** 2 <= 1.0) {
        const i = y * N + x;
        mask[i] = 1;
        base[i] = pick(R_STEEL, clamp(0.14 - (ly / ry) * 0.16, 0.02, 0.4), x, y, 0.35);
      }
    }
  }

  // Front face sculpted brushed steel buckler dome
  for (let y = 14; y < N - 14; y++) {
    for (let x = 14; x < N - 14; x++) {
      const dx = x - cx, dy = y - cy;
      const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
      const u = lx / rx, v = ly / ry;
      const q = Math.hypot(u, v);
      if (q > 1.0) continue;

      const i = y * N + x;
      mask[i] = 1;
      const nz = Math.sqrt(Math.max(0.01, 1.0 - q * q));
      const ndl = clamp(-0.54 * u - 0.60 * v + 0.58 * nz, 0, 1);
      const grain = (hash2(x, y) - 0.5) * 0.04;
      // Spun radial brushed steel streaks
      const ang = Math.atan2(ly, lx);
      const radial = Math.sin(ang * 14.0) * 0.025;

      if (q > 0.80) {
        // Thick beveled outer steel rim flange
        const rU = (q - 0.80) / 0.20;
        const bevel = Math.sin(rU * Math.PI) * 0.28;
        const seam = rU < 0.12 ? -0.26 : 0;
        base[i] = pick(R_STEEL, clamp(0.18 + ndl * 0.54 + bevel + seam + grain, 0.04, 0.99), x, y, 0.42);
      } else if (q > 0.32) {
        // Conical brushed steel shield body with subtle embossed rings
        const ringSeam = Math.abs(q - 0.48) < 0.025 ? -0.18 : Math.abs(q - 0.46) < 0.02 ? 0.14 : 0;
        const spec = Math.pow(Math.max(0, ndl - 0.35), 2.2) * 0.42;
        base[i] = pick(R_STEEL, clamp(0.20 + ndl * 0.58 + spec + radial + ringSeam + grain, 0.05, 0.99), x, y, 0.45);
      } else if (q > 0.24) {
        // Ornate sculpted gold/brass bezel collar holding central emerald
        const bU = (q - 0.24) / 0.08;
        const bevel = Math.sin(bU * Math.PI) * 0.34;
        base[i] = pick(R_GOLD, clamp(0.22 + ndl * 0.52 + bevel, 0.06, 0.99), x, y, 0.38);
      } else {
        // Central faceted octagonal emerald boss gem!
        const eu = lx / (rx * 0.24), ev = ly / (ry * 0.24);
        const absMax = Math.max(Math.abs(eu), Math.abs(ev), (Math.abs(eu) + Math.abs(ev)) * 0.72);
        let evalGem = 0.56 - eu * 0.28 - ev * 0.32;
        if (absMax < 0.52) {
          // Flat sunlit table facet
          evalGem = 0.68 - eu * 0.18 - ev * 0.22 + (eu < 0.0 && ev < 0.0 ? 0.28 : 0);
        } else {
          // Crisp angled crown facets around rim
          const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8);
          evalGem += (sector === 1 || sector === 2 || sector === 5) ? 0.24 : -0.16;
        }
        base[i] = pick(R_EMERALD, clamp(evalGem, 0.06, 0.99), x, y, 0.32);
      }
    }
  }

  // 8 riveted iron studs evenly spaced around the outer steel rim flange
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.12;
    const lx = Math.cos(a) * rx * 0.90;
    const ly = Math.sin(a) * ry * 0.90;
    const rx0 = Math.round(cx + lx * ca - ly * sa);
    const ry0 = Math.round(cy + lx * sa + ly * ca);
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.0) {
        const i = (ry0 + dy) * N + rx0 + dx;
        base[i] = d > 2.2 ? R_STEEL[1] : pick(R_STEEL, clamp(0.75 - dx * 0.18 - dy * 0.22, 0.1, 0.99), rx0 + dx, ry0 + dy, 0.25);
      }
    }
  }

  // Selective outline pre-baked onto sprite
  const sprite = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (mask[i]) { sprite[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        sprite[i] = y > 96 || mask[i - N] ? OUT_DARK : OUT_MID;
      }
    }
  }

  function putArc(angStart, angSpan, radOff, colCore, colEdge) {
    const steps = 160;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const a = angStart + f * angSpan;
      const thickness = Math.sin(f * Math.PI) * 2.1;
      if (thickness < 0.4) continue;
      const lx = Math.cos(a) * (rx + radOff);
      const ly = Math.sin(a) * (ry + radOff);
      const px = Math.round(cx + 3 + lx * ca - ly * sa);
      const py = Math.round(cy + 2 + lx * sa + ly * ca);
      const r = Math.ceil(thickness);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd <= thickness) {
          const x = px + dx, y = py + dy;
          if (x >= 4 && y >= 4 && x <= N - 5 && y <= N - 5 && !out[y * N + x]) {
            out[y * N + x] = dd < thickness * 0.52 ? colCore : colEdge;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.2);

    for (let y = 3; y < N - 3; y++) {
      const sy = y - bob;
      if (sy < 3 || sy >= N - 3) continue;
      const src = sy * N, dst = y * N;
      for (let x = 3; x < N - 3; x++) {
        let col = sprite[src + x];
        if (!col) continue;
        // Diagonal glint sweeping across steel face & emerald table
        const band = ((x - y * 0.7) - (t / 48) * 220 + 220) % 140;
        if (band < 4 && col === R_EMERALD[4]) col = R_EMERALD[6];
        else if (band < 3 && col === R_STEEL[5]) col = R_STEEL[7];
        out[dst + x] = col;
      }
    }

    // Defensive emerald light crescent arcs orbiting crisply outside the buckler
    putArc(-1.95 + ph * 0.5, 1.35, 9, R_ARC[2], R_ARC[0]);
    putArc(1.25 + ph * 0.5, 1.25, 10, R_ARC[1], R_ARC[0]);

    // Emerald crown star glint pulsing softly on upper-left gem corner
    const g = Math.max(0, Math.sin(ph * 2.0));
    if (g > 0.3) {
      const gx = 75, gy = 76 + bob;
      const r = Math.round(2 + g * 5);
      for (let d = -r; d <= r; d++) {
        out[gy * N + gx + d] = Math.abs(d) < 2 ? R_EMERALD[6] : R_EMERALD[4];
        out[(gy + d) * N + gx] = Math.abs(d) < 2 ? R_EMERALD[6] : R_EMERALD[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emerald_buckler_shield_hi;
},
function(){
const dewdrop_fern_fiddlehead_hi = (() => {
  // くるんと巻く若緑のゼンマイ芽 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const zbuf = new Float32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=stem/coil, 2=soil, 3=dewdrop

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_FERN = [
    hex("#163d1e"), hex("#225926"), hex("#367d2d"), hex("#54a336"),
    hex("#7cc441"), hex("#a8e055"), hex("#d2f582"), hex("#f0ffc2")
  ];
  const R_SOIL = [
    hex("#2b1c1c"), hex("#472c24"), hex("#69412e"), hex("#8c5c3a"), hex("#527a34")
  ];
  const R_DEW = [
    hex("#2660a8"), hex("#4294d9"), hex("#78c9fa"), hex("#b8ebff"), hex("#f0fbff"), hex("#ffffff")
  ];
  const R_SPARK = [hex("#b8f564"), hex("#e6ff99"), hex("#ffffff")];
  const OUT_DARK = hex("#182e1d");
  const OUT_SOIL = hex("#261818");

  function renderFiddlehead(flex) {
    base.fill(0);
    tag.fill(0);
    for (let i = 0; i < N * N; i++) zbuf[i] = -999;

    // 1. Rich soil mound & mossy pebbles at root base
    for (let dy = -12; dy <= 10; dy++) {
      for (let dx = -34; dx <= 34; dx++) {
        const q = (dx / 33) ** 2 + ((dy + 2) / 10) ** 2;
        if (q > 1.0 || dy > 6) continue;
        const x = 84 + dx, y = 135 + dy;
        const i = y * N + x;
        zbuf[i] = -2;
        tag[i] = 2;
        const moss = dy < -1 && Math.sin(dx * 0.25) > -0.25;
        base[i] = moss
          ? R_SOIL[4]
          : pick(R_SOIL, clamp(0.62 - (dy + 12) * 0.035 + (hash2(x, y) - 0.5) * 0.22, 0.05, 0.8), x, y, 0.45);
      }
    }

    // 2. Sweeping lower S-curve stalk rising into a plump spiral curl!
    const samples = 110;
    for (let s = 0; s <= samples; s++) {
      const u = s / samples;
      let cx, cy, r;
      if (u < 0.34) {
        const k = u / 0.34;
        cx = 92 + Math.sin(k * Math.PI * 0.9) * 18 - k * (14 - flex * 2.5);
        cy = 135 - k * 56;
        r = 9.0 - k * 1.0;
      } else {
        const k = (u - 0.34) / 0.66;
        const ang = 0.30 - k * Math.PI * 2.75;
        const rad = 36.5 * Math.pow(1.0 - k * 0.85, 0.90);
        const scx = 76 - flex * 1.5;
        const scy = 58 + flex * 2.8;
        cx = scx + Math.cos(ang) * rad;
        cy = scy + Math.sin(ang) * rad;
        r = (9.6 - k * 5.8) * (0.94 + Math.sin(k * 30.0) * 0.10);
      }
      const depBase = u * 18.0;

      const ir = Math.ceil(r + 1);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const sx = Math.round(cx + dx), sy = Math.round(cy + dy);
          if (sx < 4 || sy < 4 || sx > N - 5 || sy > N - 5) continue;
          const nz = Math.sqrt(Math.max(0, 1 - (d / r) ** 2));
          const dep = depBase + nz * r;
          const idx = sy * N + sx;
          if (dep <= zbuf[idx]) continue;
          zbuf[idx] = dep;
          tag[idx] = 1;

          const nx = dx / r, ny = dy / r;
          const ndl = clamp(-0.52 * nx - 0.64 * ny + 0.56 * nz, 0, 1);
          // Velvety fuzzy fern hair ridges + sunlit yellow-green outer curl!
          const rib = Math.sin(u * 62.0 + ny * 1.8) * 0.08;
          const outerLit = u > 0.34 && u < 0.78 && sy < 60 ? 0.16 : 0;
          const fuzz = (hash2(sx, sy) - 0.5) * 0.08;
          base[idx] = pick(R_FERN, clamp(0.16 + ndl * 0.64 + outerLit + rib + fuzz, 0.02, 0.99), sx, sy, 0.45);
        }
      }
    }

    // Pair of lush sprouting fern leaflets curling off the lower stalk & soil base!
    for (const [dir, bx0, by0, span, rise] of [[-1, 90, 122, 28, 16], [1, 94, 126, 22, 12]]) {
      for (let s = 0; s <= 24; s++) {
        const k = s / 24;
        const lx = bx0 + dir * k * span;
        const ly = by0 - Math.sin(k * Math.PI * 0.72) * rise;
        const lr = Math.sin(k * Math.PI) * 5.6 + 1.0;
        for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > lr) continue;
          const sx = Math.round(lx + dx), sy = Math.round(ly + dy);
          const idx = sy * N + sx;
          const dep = 6.0 + (lr - d);
          if (dep <= zbuf[idx]) continue;
          zbuf[idx] = dep;
          tag[idx] = 1;
          base[idx] = pick(R_FERN, clamp(0.42 - dy * 0.08 - dx * 0.04 * dir + (k > 0.5 ? 0.18 : 0), 0.1, 0.96), sx, sy, 0.35);
        }
      }
    }

    // 3. Crystal-clear refracting teardrop dewdrop clinging gently under the right curve of coil!
    const dx0 = Math.round(108 - flex * 0.8), dy0 = Math.round(78 + flex * 2.2);
    for (let dy = -12; dy <= 11; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const v = (dy + 12) / 23; // 0 pointed top .. 1 plump bottom
        const hw = Math.pow(v, 0.65) * Math.sqrt(Math.max(0, 1.0 - Math.pow((v - 0.68) / 0.36, 2.0))) * 9.0;
        const realHW = v > 0.68 ? Math.sqrt(Math.max(0, 1 - ((v - 0.68) / 0.32) ** 2)) * 8.2 : v * 12.0;
        const r = Math.min(8.5, realHW);
        if (Math.abs(dx) > r) continue;
        const x = dx0 + dx, y = dy0 + dy;
        const idx = y * N + x;
        zbuf[idx] = 90;
        tag[idx] = 3;
        const q = dx / Math.max(1, r);
        let dv = 0.25 + v * 0.35 - q * 0.24;
        // Bright caustic lower rim & crisp top-left white droplet glint
        if (v > 0.72 && Math.abs(q) < 0.7) dv += 0.35;
        if (dx < -1 && dx > -5 && dy > -1 && dy < 4) dv = 0.99;
        base[idx] = pick(R_DEW, clamp(dv, 0.04, 0.99), x, y, 0.35);
      }
    }

    // Selective outline
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (base[i]) { out[i] = base[i]; continue; }
        if (base[i - 1] || base[i + 1] || base[i - N] || base[i + N]) {
          const isDew = tag[i - 1] === 3 || tag[i + 1] === 3 || tag[i - N] === 3 || tag[i + N] === 3;
          const isSoil = tag[i - 1] === 2 || tag[i + 1] === 2 || tag[i - N] === 2 || tag[i + N] === 2;
          out[i] = isDew ? R_DEW[0] : (isSoil ? OUT_SOIL : OUT_DARK);
        }
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const flex = Math.sin(ph) * 0.85;
    renderFiddlehead(flex);

    // Floating spring pollen / dew sparkles!
    const p1 = Math.max(0, Math.sin(ph * 2.0 + 0.3));
    const p2 = Math.max(0, Math.sin(ph * 2.0 + 3.0));
    if (p1 > 0.25) {
      const sx = 122, sy = Math.round(52 - p1 * 5);
      const r = Math.round(1 + p1 * 3);
      for (let d = -r; d <= r; d++) {
        out[sy * N + sx + d] = Math.abs(d) < 2 ? R_SPARK[2] : R_SPARK[0];
        out[(sy + d) * N + sx] = Math.abs(d) < 2 ? R_SPARK[2] : R_SPARK[0];
      }
    }
    if (p2 > 0.25) {
      const sx = 42, sy = Math.round(88 - p2 * 4);
      out[sy * N + sx] = R_SPARK[2];
      out[sy * N + sx + 1] = R_SPARK[1];
      out[(sy - 1) * N + sx] = R_SPARK[1];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dewdrop_fern_fiddlehead_hi;
},
function(){
const star_gazer_astronomer_hi = (() => {
  // 望遠鏡を抱える星見の天文学者 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_NAVY = [
    hex("#141a38"), hex("#1f2b59"), hex("#2e4080"), hex("#435aa6"), hex("#617bc9"), hex("#8aa4eb")
  ];
  const R_GOLD = [
    hex("#593212"), hex("#8c551c"), hex("#c28127"), hex("#ebad38"), hex("#ffd459"), hex("#fff2a8")
  ];
  const R_SKIN = [
    hex("#8f4c3e"), hex("#ba6f57"), hex("#de9576"), hex("#f5ba9a"), hex("#ffd8be"), hex("#ffede0")
  ];
  const R_BEARD = [
    hex("#36201a"), hex("#543225"), hex("#784932"), hex("#9c6544"), hex("#bf855e")
  ];
  const R_LENS = [hex("#23508a"), hex("#468bd1"), hex("#8fd1ff"), hex("#eaf8ff")];
  const OUT_DARK = hex("#181326");
  const OUT_WARM = hex("#362426");

  function fillOval(cx, cy, rx, ry, ramp, d, litBias) {
    const px = Math.ceil(rx + 1), py = Math.ceil(ry + 1);
    for (let dy = -py; dy <= py; dy++) for (let dx = -px; dx <= px; dx++) {
      const u = dx / rx, v = dy / ry;
      if (u * u + v * v > 1.0) continue;
      const x = Math.round(cx + dx), y = Math.round(cy + dy);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
      const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const val = clamp((litBias || 0.22) + (-0.46 * u - 0.54 * v + 0.62 * nz) * 0.72, 0.04, 0.98);
      mask[y * N + x] = 1;
      base[y * N + x] = pick(ramp, val, x, y, d || 0.42);
    }
  }

  function fillPoly(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
          mask[y * N + x] = 1;
          base[y * N + x] = fn(x, y);
        }
      }
    }
  }

  // 1. Sturdy brown leather boots beneath cloak hem
  fillOval(55, 134, 12, 7.5, R_BEARD, 0.35, 0.20);
  fillOval(79, 136, 13, 7.5, R_BEARD, 0.35, 0.20);
  // Boot cuff trim
  for (let y = 127; y <= 130; y++) {
    for (let x = 48; x <= 62; x++) { base[y * N + x] = R_BEARD[3]; mask[y * N + x] = 1; }
    for (let x = 70; x <= 86; x++) { base[y * N + x] = R_BEARD[3]; mask[y * N + x] = 1; }
  }

  // 2. Flowing midnight velvet cloak body with subtle drapery folds & embroidered gold stars + hem trim!
  fillPoly([
    [52, 78], [86, 78], [96, 122], [90, 131], [42, 131], [38, 122], [44, 96]
  ], (x, y) => {
    const u = (x - 38) / 58;
    const v = (y - 78) / 53;
    const fold = Math.sin(u * Math.PI * 5.0 + v * 1.4) * 0.14;
    const weave = (hash2(x, y) - 0.5) * 0.05;
    if (v > 0.87 && v < 0.96) return pick(R_GOLD, clamp(0.68 - u * 0.32 + fold, 0.15, 0.96), x, y, 0.35);
    return pick(R_NAVY, clamp(0.42 - u * 0.25 + (1 - v) * 0.18 + fold + weave, 0.05, 0.95), x, y, 0.45);
  });
  // Embroidered tiny golden stars on cloak skirt
  for (const [sx, sy] of [[52, 108], [68, 118], [81, 104], [58, 94]]) {
    base[sy * N + sx] = R_GOLD[5];
    base[sy * N + sx - 1] = R_GOLD[4];
    base[sy * N + sx + 1] = R_GOLD[4];
    base[(sy - 1) * N + sx] = R_GOLD[4];
    base[(sy + 1) * N + sx] = R_GOLD[4];
  }
  // Cape shoulder mantle overlapping cloak
  fillPoly([
    [46, 74], [88, 72], [98, 94], [68, 99], [40, 95]
  ], (x, y) => {
    const u = (x - 40) / 58;
    const v = (y - 72) / 27;
    if (v > 0.84) return pick(R_GOLD, clamp(0.75 - u * 0.35, 0.15, 0.96), x, y, 0.3);
    const fold = Math.sin(u * Math.PI * 4.0) * 0.12;
    return pick(R_NAVY, clamp(0.54 - u * 0.3 + fold, 0.08, 0.95), x, y, 0.42);
  });
  // Gold collar clasp medallion
  fillOval(79, 80, 4.5, 4.0, R_GOLD, 0.3, 0.45);

  // 3. Scholar head (warm 3/4 right profile), fluffy chestnut hair/beard, rosy cheek & round spectacles!
  fillOval(68, 60, 16.5, 16.5, R_SKIN, 0.4, 0.34);
  // Warm chestnut beard & sideburn neatly cupping chin & jaw over cloak
  fillPoly([
    [51, 56], [56, 65], [64, 71], [82, 71], [83, 81], [67, 86], [53, 80], [49, 68]
  ], (x, y) => {
    const u = (x - 49) / 34;
    const streak = Math.sin((x - y * 0.4) * 1.1) * 0.12;
    return pick(R_BEARD, clamp(0.56 - u * 0.25 + streak + (y < 68 ? 0.12 : -0.1), 0.06, 0.94), x, y, 0.42);
  });
  // Cute peach nose bridge peeking softly beneath spectacle rim
  fillOval(84, 64, 3.2, 2.5, R_SKIN, 0.3, 0.44);
  // Soft rosy cheek blush
  fillOval(72, 66, 3.5, 2.2, [hex("#e07c70"), hex("#f59c8d")], 0.4, 0.45);
  // Round golden spectacle frame with sky-glinting glass lens
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    const d = Math.hypot(dx, dy);
    const x = 79 + dx, y = 60 + dy;
    if (d <= 5.4 && d >= 3.8) { mask[y * N + x] = 1; base[y * N + x] = R_GOLD[dy < 0 ? 5 : 2]; }
    else if (d < 3.8) {
      mask[y * N + x] = 1;
      base[y * N + x] = (dx < 0 && dy < 0) ? R_LENS[3] : pick(R_LENS, 0.45 - dy * 0.1, x, y, 0.2);
    }
  }
  // Tiny dark squinting pupil behind lens peering through telescope
  base[60 * N + 81] = OUT_DARK;
  base[61 * N + 81] = OUT_DARK;

  // 4. Tall midnight velvet pointed scholar/astronomer hat tilted heroically backward-left!
  fillPoly([
    [39, 54], [91, 47], [85, 42], [44, 46]
  ], (x, y) => {
    const u = (x - 39) / 52;
    return pick(R_NAVY, clamp(0.52 - u * 0.24 - (y - 42) * 0.02, 0.08, 0.95), x, y, 0.4);
  });
  fillPoly([
    [45, 47], [83, 42], [72, 27], [55, 22], [35, 30], [32, 37], [46, 33]
  ], (x, y) => {
    const u = (x - 32) / 51;
    const v = (y - 22) / 25;
    if (v > 0.78 && v < 0.94 && u > 0.25) return pick(R_GOLD, clamp(0.75 - u * 0.3, 0.18, 0.98), x, y, 0.35);
    const fold = Math.sin((x + y) * 0.28) * 0.12;
    return pick(R_NAVY, clamp(0.46 - u * 0.22 + (1 - v) * 0.2 + fold, 0.06, 0.95), x, y, 0.42);
  });
  // Embroidered star & crescent on pointed hat!
  base[33 * N + 63] = R_GOLD[5];
  base[33 * N + 62] = R_GOLD[4];
  base[33 * N + 64] = R_GOLD[4];
  base[32 * N + 63] = R_GOLD[4];
  base[34 * N + 63] = R_GOLD[4];

  // 5. Gleaming multi-section brass drawtube telescope held diagonally up-right!
  const tx0 = 83, ty0 = 60;
  const tx1 = 128, ty1 = 41;
  const tdx = tx1 - tx0, tdy = ty1 - ty0;
  const tlen = Math.hypot(tdx, tdy) || 1;
  const ux = tdx / tlen, uy = tdy / tlen;
  const nx = -uy, ny = ux;
  for (let s = 0; s <= 120; s++) {
    const u = s / 120;
    const cx = tx0 + tdx * u, cy = ty0 + tdy * u;
    const sec = u < 0.35 ? 4.2 : u < 0.68 ? 5.6 : 7.0;
    const collar = Math.abs(u - 0.35) < 0.025 || Math.abs(u - 0.68) < 0.025 || u > 0.94;
    const r = collar ? sec + 1.3 : sec;
    for (let t = -Math.ceil(r); t <= Math.ceil(r); t++) {
      if (Math.abs(t) > r) continue;
      const q = t / r;
      const sx = Math.round(cx + nx * t), sy = Math.round(cy + ny * t);
      const nz = Math.sqrt(Math.max(0, 1 - q * q));
      const val = clamp(0.18 + (-0.3 * q + 0.72 * nz) * (q < -0.15 ? 1.15 : 0.75) + (collar ? 0.14 : 0), 0.05, 0.99);
      mask[sy * N + sx] = 1;
      base[sy * N + sx] = pick(R_GOLD, val, sx, sy, 0.38);
    }
  }
  // Glinting blue glass objective lens at telescope front!
  fillOval(129, 41, 3.8, 6.2, R_LENS, 0.3, 0.45);
  // Cloak sleeve & scholar hands cradling brass barrel!
  fillOval(82, 74, 9.5, 7.5, R_NAVY, 0.4, 0.25);
  fillOval(90, 62, 5.2, 4.8, R_SKIN, 0.35, 0.35);
  fillOval(105, 55, 5.2, 4.8, R_SKIN, 0.35, 0.35);

  // Selective outline pre-baked onto sprite
  const sprite = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (mask[i]) { sprite[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        sprite[i] = y > 96 || mask[i - N] ? OUT_DARK : OUT_WARM;
      }
    }
  }

  function putStar(sx, sy, rad) {
    sx = Math.round(sx); sy = Math.round(sy);
    const r = Math.round(rad);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) < r * 0.35 ? R_GOLD[5] : Math.abs(d) < r * 0.7 ? R_GOLD[4] : R_GOLD[3];
      if (sx + d >= 3 && sx + d <= N - 4 && sy >= 3 && sy <= N - 4) out[sy * N + sx + d] = col;
      if (sy + d >= 3 && sy + d <= N - 4 && sx >= 3 && sx <= N - 4) out[(sy + d) * N + sx] = col;
    }
    if (r >= 4) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) {
          out[(sy + dy) * N + sx + dx] = Math.abs(dx) + Math.abs(dy) <= 1 ? R_GOLD[5] : R_GOLD[4];
        }
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.0);

    for (let y = 3; y < N - 3; y++) {
      const sy = y - bob;
      if (sy < 3 || sy >= N - 3) continue;
      const src = sy * N, dst = y * N;
      for (let x = 3; x < N - 3; x++) {
        const col = sprite[src + x];
        if (col) out[dst + x] = col;
      }
    }

    // Bright overhead golden star pulsing above the telescope!
    const s1 = 0.5 + 0.5 * Math.sin(ph);
    putStar(112, 23 + Math.round(bob * 0.5), 5 + s1 * 6);
    const s2 = Math.max(0, Math.sin(ph + 2.1));
    if (s2 > 0.2) putStar(132, 26, 1.5 + s2 * 3.5);
    const s3 = Math.max(0, Math.sin(ph + 4.2));
    if (s3 > 0.2) putStar(38, 22, 1.5 + s3 * 3.0);

    // Subtle glinting sparkle pulsing right at telescope objective lens
    const ls = Math.max(0, Math.sin(ph * 2.0 + 0.8));
    if (ls > 0.25) {
      putStar(130, 39 + bob, 1.5 + ls * 3.0);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return star_gazer_astronomer_hi;
},
function(){
const upload_cloud_arrow_hi = (() => {
  // 雲へ昇るアップロードアイコン 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_CLOUD = [
    hex("#1e407d"), hex("#2e5ea8"), hex("#4780cc"), hex("#6ba7e8"),
    hex("#94caf7"), hex("#c2e5ff"), hex("#e8f6ff"), hex("#ffffff")
  ];
  const R_ARROW = [
    hex("#5674a6"), hex("#8aa6cf"), hex("#bdd2eb"), hex("#e1ecf7"), hex("#f5f9fc"), hex("#ffffff")
  ];
  const R_RING = [hex("#52c4ff"), hex("#9ce5ff"), hex("#ffffff")];
  const OUT_DARK = hex("#182f5c");
  const OUT_MID = hex("#2e5b9c");

  // Smooth union SDF of plush rounded sky-cloud lobes matching fluffy web icon silhouette
  const lobes = [
    [45, 97, 29],   // far left puff
    [119, 97, 29],  // far right puff
    [63, 68, 30],   // upper left mound
    [103, 72, 27],  // upper right mound
    [82, 58, 29]    // central tall crown puff
  ];

  function cloudSDF(x, y) {
    let dBase = 999;
    for (const [lx, ly, lr] of lobes) {
      dBase = Math.min(dBase, Math.hypot(x - lx, y - ly) - lr);
    }
    const bx = Math.max(0, Math.abs(x - 82) - 48);
    const by = Math.max(0, Math.abs(y - 106) - 15);
    const dBox = Math.hypot(bx, by) - 13;
    return Math.min(dBase, dBox);
  }

  // Pre-bake sculpted satin soft-bevel blue cloud with smooth 3D lobe highlights!
  for (let y = 20; y < 146; y++) {
    for (let x = 10; x < 154; x++) {
      const d = cloudSDF(x, y);
      if (d > 0) continue;
      const i = y * N + x;
      mask[i] = 1;

      // Finite-difference pseudo normal from cloud SDF for plush rounded puff shading!
      const gx = cloudSDF(x + 2, y) - cloudSDF(x - 2, y);
      const gy = cloudSDF(x, y + 2) - cloudSDF(x, y - 2);
      const gl = Math.hypot(gx, gy) || 1;
      const edgeU = clamp(-d / 22.0, 0, 1);
      const nz = Math.sqrt(Math.max(0.05, edgeU));
      const nx = (gx / gl) * (1 - nz * 0.55);
      const ny = (gy / gl) * (1 - nz * 0.55);

      const ndl = clamp(-0.46 * nx - 0.68 * ny + 0.56 * nz, 0, 1);
      const topBias = clamp((118 - y) / 86.0, 0, 1);
      // Soft pillowy inner lobe dome bounce
      const lobeBright = Math.max(
        Math.exp(-(((x - 78) ** 2 + (y - 54) ** 2) / 620)) * 0.25,
        Math.exp(-(((x - 48) ** 2 + (y - 84) ** 2) / 480)) * 0.16
      );
      const grain = (hash2(x, y) - 0.5) * 0.025;
      let val = 0.14 + ndl * 0.52 + topBias * 0.24 + lobeBright + grain;
      // Rich indigo underside cushion AO
      if (y > 106) val -= ((y - 106) / 24.0) * 0.34;
      // Crisp bright white sunlit upper puff rim
      if (d > -3.5 && y < 86 && ny < -0.25) val = 0.96;

      base[i] = pick(R_CLOUD, clamp(val, 0.04, 0.99), x, y, 0.42);
    }
  }

  // Selective outline around cloud
  const sprite = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (mask[i]) { sprite[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        sprite[i] = y > 96 || mask[i - N] ? OUT_DARK : OUT_MID;
      }
    }
  }
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 120 && mask[i - N] && !mask[i + N]) sprite[i] = OUT_DARK;
    }
  }

  function drawArrow(cx, cy) {
    const aBuf = new Uint8Array(N * N);
    // Crisp soft cast shadow on cloud behind arrow
    for (let y = cy - 28; y <= cy + 32; y++) {
      for (let x = cx - 28; x <= cx + 28; x++) {
        const dx = x - cx - 2, dy = y - cy - 4;
        const inHead = dy >= -28 && dy <= -2 && Math.abs(dx) <= (dy + 28) * 0.98;
        const inShaft = dy > -2 && dy <= 29 && Math.abs(dx) <= 10.5;
        if ((inHead || inShaft) && mask[y * N + x]) {
          out[y * N + x] = R_CLOUD[0];
        }
      }
    }
    // Clean glossy white upward arrow with cool sky-blue beveled depth edges!
    for (let y = cy - 30; y <= cy + 30; y++) {
      for (let x = cx - 28; x <= cx + 28; x++) {
        if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
        const dx = x - cx, dy = y - cy;
        const inHead = dy >= -28 && dy <= -2 && Math.abs(dx) <= (dy + 28) * 0.98;
        const inShaft = dy > -2 && dy <= 28 && Math.abs(dx) <= 10.5;
        if (!inHead && !inShaft) continue;
        aBuf[y * N + x] = 1;
        let val = 0.86 - dx * 0.01 - dy * 0.008;
        // Soft faceted right & bottom cool bevel
        if (dx > 4 || (inHead && dy > -6)) val -= 0.24;
        else if (dx < -4 && dy < 8) val = 0.99;
        if (inShaft && dy > 22) val -= 0.20;
        out[y * N + x] = pick(R_ARROW, clamp(val, 0.14, 0.99), x, y, 0.28);
      }
    }
    // Crisp blue-navy outline wrapping arrow cleanly
    for (let y = cy - 31; y <= cy + 31; y++) {
      for (let x = cx - 29; x <= cx + 29; x++) {
        const i = y * N + x;
        if (aBuf[i]) continue;
        if (aBuf[i - 1] || aBuf[i + 1] || aBuf[i - N] || aBuf[i + N]) {
          out[i] = OUT_DARK;
        }
      }
    }
  }

  function putRing(cx, cy, r, thickness) {
    const rr = Math.ceil(r + thickness);
    for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
      const d = Math.hypot(dx, dy);
      if (Math.abs(d - r) <= thickness) {
        const x = cx + dx, y = cy + dy;
        if (x >= 4 && y >= 4 && x <= N - 5 && y <= N - 5) {
          out[y * N + x] = Math.abs(d - r) < thickness * 0.45 ? R_RING[2] : R_RING[0];
        }
      }
    }
  }

  function putSpark(sx, sy, rad) {
    sx = Math.round(sx); sy = Math.round(sy);
    const r = Math.round(rad);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const c = Math.abs(d) < r * 0.45 ? R_RING[2] : R_RING[1];
      if (sx + d >= 3 && sx + d <= N - 4 && sy >= 3 && sy <= N - 4) out[sy * N + sx + d] = c;
      if (sy + d >= 3 && sy + d <= N - 4 && sx >= 3 && sx <= N - 4) out[(sy + d) * N + sx] = c;
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const cloudBob = Math.round(Math.sin(ph) * 2.0);

    for (let y = 3; y < N - 3; y++) {
      const sy = y - cloudBob;
      if (sy < 3 || sy >= N - 3) continue;
      const src = sy * N, dst = y * N;
      for (let x = 3; x < N - 3; x++) {
        const col = sprite[src + x];
        if (col) out[dst + x] = col;
      }
    }

    // Crisp rising upload arrow ease & playful completion burst halo!
    const u = (t % 48) / 48;
    let arrowY = 98 + cloudBob;
    if (u < 0.55) {
      const k = u / 0.55;
      arrowY = 108 - Math.pow(k, 0.72) * 18 + cloudBob;
    } else {
      const k = (u - 0.55) / 0.45;
      arrowY = 90 + Math.sin(k * Math.PI * 0.5) * 18 + cloudBob;
    }
    drawArrow(82, Math.round(arrowY));

    // Expanding light ring popping cleanly near top completion peak
    if (u >= 0.48 && u <= 0.76) {
      const k = (u - 0.48) / 0.28;
      putRing(82, 46 + cloudBob, 5 + k * 14, Math.max(0.6, (1 - k) * 2.2));
    }

    // Crisp white/cyan UI sparkle accents
    const g1 = Math.max(0, Math.sin(ph * 2.0 + 0.6));
    const g2 = Math.max(0, Math.sin(ph * 2.0 + 3.2));
    if (g1 > 0.25) putSpark(133, 114 + cloudBob, 2 + g1 * 4);
    if (g2 > 0.25) putSpark(32, 62 + cloudBob, 1.5 + g2 * 3.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return upload_cloud_arrow_hi;
},
function(){
const otter_floating_clam_hi = (() => {
  // 仰向けで貝を叩くラッコ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_FUR = [
    hex("#361f1a"), hex("#543225"), hex("#784932"), hex("#9e6442"), hex("#c2855c"), hex("#dba276")
  ];
  const R_CREAM = [
    hex("#8f715d"), hex("#b89a82"), hex("#d9bfa6"), hex("#f0dac2"), hex("#ffeedb")
  ];
  const R_CLAM = [
    hex("#702b40"), hex("#a3435e"), hex("#d46681"), hex("#f095a8"), hex("#ffc4cf"), hex("#ffebf0")
  ];
  const R_STONE = [
    hex("#363d4d"), hex("#535d73"), hex("#78839c"), hex("#a5b0c4"), hex("#d3dceb")
  ];
  const R_WATER = [
    hex("#13366e"), hex("#1c529e"), hex("#2e78cc"), hex("#54a4eb"), hex("#8fd1fc"), hex("#dcf4ff"), hex("#ffffff")
  ];
  const R_SPARK = [hex("#ffe269"), hex("#fff8c7")];
  const OUT_DARK = hex("#241517");
  const OUT_WATER = hex("#10244a");

  function fillFurOval(cx, cy, rx, ry, ramp, dirX, dirY) {
    const px = Math.ceil(rx + 2), py = Math.ceil(ry + 2);
    for (let dy = -py; dy <= py; dy++) for (let dx = -px; dx <= px; dx++) {
      const u = dx / rx, v = dy / ry;
      if (u * u + v * v > 1.0) continue;
      const x = Math.round(cx + dx), y = Math.round(cy + dy);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
      const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      // Wet silky fur strand striations aligned along body direction
      const furStr = Math.sin((dx * dirY - dy * dirX) * 1.45 + hash2(x >> 1, y >> 1) * 1.2) * 0.08;
      const ndl = clamp(-0.38 * u - 0.58 * v + 0.65 * nz, 0, 1);
      mask[y * N + x] = 1;
      base[y * N + x] = pick(ramp, clamp(0.16 + ndl * 0.72 + furStr, 0.04, 0.98), x, y, 0.45);
    }
  }

  // Pre-bake cute brown floating otter on its back (tail left, head right, belly facing sky!)
  // 1. Bushy thick floating tail peeking left
  fillFurOval(33, 86, 17, 7.5, R_FUR, 1, 0);
  // Rear flipper paws tucked upward on left edge of water
  fillFurOval(42, 74, 8, 9.5, R_FUR, 0, 1);
  // 2. Plump rounded floating torso belly
  fillFurOval(76, 86, 36, 18.5, R_FUR, 1, 0);
  // Warm cream chest patch
  fillFurOval(82, 82, 23, 12.0, R_CREAM, 1, 0);
  // 3. Cute round otter head on the right!
  fillFurOval(114, 76, 20, 19.5, R_FUR, 0.7, 0.7);
  // Tiny rounded outer ears
  fillFurOval(100, 60, 5.5, 5.5, R_FUR, 1, 0);
  fillFurOval(126, 61, 5.2, 5.2, R_FUR, 1, 0);
  // Creamy soft muzzle & cheek puffs
  fillFurOval(115, 81, 15.5, 11.5, R_CREAM, 1, 0);
  fillFurOval(116, 75, 11.5, 7.5, R_CREAM, 1, 0);
  // Dark button nose & happy squinted sleeping/joyful curved eyes!
  for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
    if ((dx / 3.8) ** 2 + (dy / 2.6) ** 2 <= 1) {
      base[(76 + dy) * N + 117 + dx] = (dx < 0 && dy < 0) ? R_STONE[2] : OUT_DARK;
    }
  }
  // Cute happy eyes
  for (let dx = -2; dx <= 2; dx++) {
    const ey = 69 + Math.abs(dx) * 0.4;
    base[Math.round(ey) * N + 109 + dx] = OUT_DARK;
    base[Math.round(ey) * N + 124 + dx] = OUT_DARK;
  }
  // Cute tiny smile curve beneath nose
  base[81 * N + 115] = OUT_DARK; base[82 * N + 116] = OUT_DARK;
  base[82 * N + 117] = OUT_DARK; base[81 * N + 118] = OUT_DARK;
  // Whiskers
  for (let k = 0; k < 5; k++) {
    base[(78 + (k > 2 ? 1 : 0)) * N + 106 - k] = R_CREAM[0];
    base[(81 + (k > 2 ? 1 : 0)) * N + 107 - k] = R_CREAM[0];
    base[(78 + (k > 2 ? 1 : 0)) * N + 127 + k] = R_CREAM[0];
    base[(81 + (k > 2 ? 1 : 0)) * N + 126 + k] = R_CREAM[0];
  }

  // 4. Pastel rose-pink fluted scallop clam shell resting right on otter's belly!
  for (let dy = -13; dy <= 10; dy++) {
    for (let dx = -15; dx <= 15; dx++) {
      const v = (dy + 13) / 23;
      const fanW = Math.sin(Math.pow(v, 0.72) * Math.PI) * 14.5 + (v > 0.75 ? 4 : 0);
      if (Math.abs(dx) > fanW) continue;
      const x = 68 + dx, y = 74 + dy;
      mask[y * N + x] = 1;
      const ang = Math.atan2(dy - 11, dx);
      // Fluted ribbed scallop ridges radiating from hinge!
      const flute = Math.sin(ang * 13.0) * 0.14;
      const val = clamp(0.68 - v * 0.34 - (dx / 16) * 0.16 + flute, 0.08, 0.98);
      base[y * N + x] = pick(R_CLAM, val, x, y, 0.38);
    }
  }
  // Tiny front paw resting lovingly alongside the clam shell
  fillFurOval(60, 82, 5.5, 4.5, R_FUR, 1, 0);

  // Selective outline pre-baked onto otter
  const otter = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (mask[i]) { otter[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        otter[i] = OUT_DARK;
      }
    }
  }

  function drawPawStone(px, py) {
    const x0 = Math.round(px), y0 = Math.round(py);
    // Curved brown furred forearm reaching up from otter's belly to grip the pebble!
    for (let s = 0; s <= 18; s++) {
      const k = s / 18;
      const ax = Math.round(x0 + 13 - k * 8);
      const ay = Math.round(88 - k * (88 - y0));
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 16) {
          const x = ax + dx, y = ay + dy;
          if (x >= 4 && y >= 4 && x <= N - 5 && y <= N - 5) {
            out[y * N + x] = Math.hypot(dx, dy) > 3.1 ? OUT_DARK : pick(R_FUR, 0.56 - dy * 0.08 - dx * 0.04, x, y, 0.3);
          }
        }
      }
    }
    // Rounded smooth wet gray pebble tapping playfully against the scallop clam!
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx / 7.2, dy / 5.8);
      if (d > 1.2) continue;
      const x = x0 + dx, y = y0 + dy;
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
      if (d > 1.0) out[y * N + x] = OUT_DARK;
      else out[y * N + x] = pick(R_STONE, clamp(0.62 - dx * 0.08 - dy * 0.1 + (dx < -1 && dy < -1 ? 0.22 : 0), 0.1, 0.96), x, y, 0.35);
    }
    // Cute brown paw fingers gripping pebble from right side
    for (let dy = -4; dy <= 4; dy++) for (let dx = 2; dx <= 9; dx++) {
      if ((dx - 5.2) ** 2 / 14 + dy * dy / 14 <= 1.0) {
        out[(y0 + dy) * N + x0 + dx] = pick(R_FUR, 0.58 - dy * 0.08, x0 + dx, y0 + dy, 0.3);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.5);

    // 1. Back rim of water line peeking slightly behind otter
    const wyBack = 92;
    // Blit floating otter body bobbing buoyantly!
    for (let y = 3; y < 104; y++) {
      const sy = y - bob;
      if (sy < 3 || sy >= N - 3) continue;
      const src = sy * N, dst = y * N;
      for (let x = 3; x < N - 3; x++) {
        const col = otter[src + x];
        if (col) out[dst + x] = col;
      }
    }

    // 2. Rhythmic pebble-tapping paw (`kon-kon` double tap per cycle!)
    const tap1 = Math.sin(((t % 24) / 24) * Math.PI * 2);
    const lift = Math.max(0, tap1) * 9.0;
    const stoneY = 63 + bob - lift;
    drawPawStone(76, stoneY);
    if (lift < 1.2) {
      // Crisp tiny impact sparkle right where pebble hits clam!
      for (let d = -4; d <= 4; d++) {
        if (d === 0) continue;
        const sx = 68 + Math.round(d * 1.4), sy = 63 + bob - Math.abs(d);
        if (sx >= 4 && sy >= 4) out[sy * N + sx] = Math.abs(d) <= 2 ? R_SPARK[1] : R_SPARK[0];
      }
    }

    // 3. Lively cerulean & cobalt water surface waves wrapping foreground waterline!
    const wMask = new Uint8Array(N * N);
    for (let x = 16; x <= 148; x++) {
      const u = (x - 82) / 66;
      if (Math.abs(u) > 1.0) continue;
      const waveTop = wyBack + Math.sin(x * 0.14 + ph * 2.0) * 2.6 + Math.sin(x * 0.06 - ph) * 1.4;
      const waveBot = 109 + Math.sqrt(Math.max(0, 1.0 - u * u)) * 11.0;
      for (let y = Math.round(waveTop); y <= Math.round(waveBot); y++) {
        const i = y * N + x;
        wMask[i] = 1;
        const depth = (y - waveTop) / Math.max(1, waveBot - waveTop);
        // Frothy white crest foam hugging otter's waterline + rhythmic shimmer ribbons
        if (depth < 0.14) {
          out[i] = depth < 0.07 ? R_WATER[6] : R_WATER[5];
        } else {
          const ripple = Math.sin(x * 0.22 + depth * 6.0 - ph * 2.0) * 0.14;
          const glint = (depth > 0.35 && depth < 0.50 && Math.sin(x * 0.18 + ph * 2.0) > 0.65) ? 0.22 : 0;
          out[i] = pick(R_WATER, clamp(0.62 - depth * 0.46 + ripple + glint, 0.04, 0.92), x, y, 0.42);
        }
      }
    }
    // Crisp dark ocean contour along water bottom & side silhouette
    for (let y = 84; y <= 125; y++) {
      for (let x = 14; x <= 150; x++) {
        const i = y * N + x;
        if (wMask[i]) continue;
        if ((y > 96 && wMask[i - N]) || wMask[i - 1] || wMask[i + 1]) {
          if (!out[i]) out[i] = OUT_WATER;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return otter_floating_clam_hi;
},
function(){
const steaming_pork_bun_hi = (() => {
  // ふっくら割れた熱々肉まん 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const R_DOUGH = [
    hex("#6b627d"), hex("#8c839c"), hex("#b0a8bd"), hex("#cfc9d9"),
    hex("#e6e2eb"), hex("#f5f2f7"), hex("#fffdfa"), hex("#ffffff")
  ];
  const R_FILL = [
    hex("#4d1c16"), hex("#782e1b"), hex("#a64522"), hex("#cf642d"), hex("#eb8e42")
  ];
  const R_MAT = [
    hex("#634936"), hex("#8c6b4d"), hex("#b5906a"), hex("#d6b58b"), hex("#ebd3b0")
  ];
  const R_STEAM = [hex("#c9d4e8"), hex("#e3eaf5"), hex("#f5f8fc"), hex("#ffffff")];
  const OUT_DARK = hex("#362f47");
  const OUT_MAT = hex("#3d2a20");

  // 1. Round woven parchment/bamboo steamer mat beneath the bun
  const cx = 82, cy = 98;
  for (let dy = -12; dy <= 16; dy++) {
    for (let dx = -56; dx <= 56; dx++) {
      const q = (dx / 55) ** 2 + ((dy - 3) / 13) ** 2;
      if (q > 1.0) continue;
      const x = cx + dx, y = 128 + dy;
      mask[y * N + x] = 2;
      const weave = ((Math.floor(x / 5) + Math.floor(y / 3)) & 1) ? 0.08 : -0.06;
      const rim = q > 0.78 ? -0.18 : 0;
      base[y * N + x] = pick(R_MAT, clamp(0.68 - (dx / 55) * 0.22 - (dy / 16) * 0.26 + weave + rim, 0.1, 0.96), x, y, 0.4);
    }
  }

  // 2. Plump pillowy snowy-white steamed nikuman dome with sculpted radial twisted pleats!
  for (let y = 54; y <= 134; y++) {
    for (let x = 22; x <= 142; x++) {
      const dx = (x - cx) / 56.0;
      const dy = (y - 102) / 41.0;
      // Soft pillowy bun silhouette (slightly wider lower belly, plump domed shoulders)
      const wScale = y > 98 ? 1.0 - Math.pow((y - 98) / 42.0, 2.2) * 0.24 : 1.0;
      const u = dx / wScale;
      const q = Math.hypot(u, dy * (y > 102 ? 1.25 : 0.98));
      // Slight gentle scalloped ruffle bumps around crown
      const ang = Math.atan2(dy, u);
      const ruffle = y < 86 ? Math.sin(ang * 9.0) * 0.025 : 0;
      if (q > 1.0 + ruffle) continue;

      const i = y * N + x;
      mask[i] = 1;
      const nz = Math.sqrt(Math.max(0.01, 1.0 - Math.min(0.99, q * q)));
      const ndl = clamp(-0.46 * u - 0.56 * dy + 0.68 * nz, 0, 1);

      // Soft matte steamed-dough pore micro-texture
      const pore = (hash2(x, y) - 0.5) * 0.05;
      // Deep sculpted radial bun pleats converging smoothly toward gathered blossom crown!
      const pAng = Math.atan2(y - 76, (x - cx) * 0.85);
      const distTop = Math.hypot((x - cx) * 0.85, y - 76);
      const pleatWave = Math.sin(pAng * 7.0 + 0.3);
      const pleatStrength = distTop < 52 ? Math.sin((distTop / 52) * Math.PI) : 0;
      const crease = pleatWave * pleatStrength * 0.32 - (pleatWave < -0.65 && distTop < 44 ? 0.16 : 0);

      // Savory amber-brown spiced pork filling nestled warmly inside dimpled top opening!
      if (Math.hypot((x - cx) / 10.5, (y - 74) / 4.8) < 1.0) {
        const meatN = (hash2(x * 2, y * 2) - 0.5) * 0.28;
        base[i] = pick(R_FILL, clamp(0.46 - (y - 74) * 0.06 + meatN, 0.08, 0.90), x, y, 0.42);
        continue;
      }

      // Cool lavender-gray occlusion cradling base right against steamer mat
      const baseAO = y > 118 ? ((y - 118) / 16.0) * 0.34 : 0;
      // Soft pinched petal rim highlight bordering center filling crack
      const lipHi = (Math.hypot((x - cx) / 14.5, (y - 74) / 8.0) < 1.0) ? 0.16 : 0;

      const val = clamp(0.28 + ndl * 0.62 + crease + lipHi - baseAO + pore, 0.04, 0.99);
      base[i] = pick(R_DOUGH, val, x, y, 0.45);
    }
  }

  // Selective outline pre-baked onto sprite
  const sprite = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (mask[i]) { sprite[i] = base[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const isMat = mask[i - 1] === 2 || mask[i + 1] === 2 || mask[i - N] === 2 || mask[i + N] === 2;
        sprite[i] = isMat ? OUT_MAT : OUT_DARK;
      }
    }
  }

  function drawSteam(px, py, r) {
    const cr = Math.round(r);
    if (cr < 2) return;
    const cx0 = Math.round(px), cy0 = Math.round(py);
    for (let dy = -cr - 1; dy <= cr + 1; dy++) for (let dx = -cr - 1; dx <= cr + 1; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > cr + 1) continue;
      const x = cx0 + dx, y = cy0 + dy;
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
      const i = y * N + x;
      if (d > cr) { if (!out[i]) out[i] = R_STEAM[0]; }
      else out[i] = pick(R_STEAM, clamp(0.75 - (dy / cr) * 0.3 - (dx / cr) * 0.14, 0.12, 0.99), x, y, 0.38);
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Soft mochi-like chewy bounce squash & stretch anchored cleanly at mat base!
    const bounce = Math.sin(ph * 2.0);
    const sxScale = 1.0 + bounce * 0.032;
    const syScale = 1.0 - bounce * 0.038;
    const anchorY = 136;

    for (let y = 44; y < N - 12; y++) {
      const sy = Math.round(anchorY + (y - anchorY) / syScale);
      if (sy < 3 || sy >= N - 3) continue;
      for (let x = 14; x < N - 14; x++) {
        const sx = Math.round(cx + (x - cx) / sxScale);
        if (sx < 3 || sx >= N - 3) continue;
        const col = sprite[sy * N + sx];
        if (col) out[y * N + x] = col;
      }
    }

    // Billowing warm white steam curls wafting gracefully up from top blossom crack!
    for (let k = 0; k < 4; k++) {
      const u = ((t / 48) + k / 4) % 1.0;
      const stX = 82 + Math.sin(u * Math.PI * 2.4 + k) * 6.5;
      const stY = 60 - u * 44;
      const r = Math.sin(u * Math.PI) * (5.5 + u * 6.0) + 2.0;
      if (u < 0.94) drawSteam(stX, stY, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steaming_pork_bun_hi;
},
function(){
const flexed_bicep_spark_hi = (() => {
  // 力こぶが光る元気な腕 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=skin, 2=sleeve, 3=band

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, val, x, y, d) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * ramp.length + b * d), 0, ramp.length - 1)];
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function sdCap(x, y, ax, ay, bx, by, r) {
    const pax = x - ax, pay = y - ay;
    const bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - r;
  }

  const R_SKIN = [
    hex("#662b28"), hex("#914436"), hex("#bd6446"), hex("#de885e"),
    hex("#f2ac79"), hex("#ffcf9e"), hex("#ffe6c4"), hex("#fff5e6")
  ];
  const R_RED = [
    hex("#521526"), hex("#851e34"), hex("#b82c42"), hex("#e04653"), hex("#ff7878")
  ];
  const R_WHITE = [hex("#9ba4ba"), hex("#ccd3e3"), hex("#ebeef5"), hex("#ffffff")];
  const R_GOLD = [hex("#bf7b1b"), hex("#f0b532"), hex("#ffe261"), hex("#fffacc")];
  const OUT_DARK = hex("#36181c");
  const OUT_WARM = hex("#612924");

  // Heroic flexed arm SDF sized comfortably ~80% occupancy inside [16..148]
  function armSDF(x, y, flex) {
    const bPeak = 89 - flex * 5.0;
    const bRad = 27.5 + flex * 3.8;
    const fx = 123 - flex * 2.5;
    // Lower tricep/upper-arm base beam
    const dUpper = sdCap(x, y, 36, 117, 108, 115, 20.0);
    // Smooth deltoid shoulder flowing seamlessly into flexing bicep peak
    const dDelt = Math.hypot((x - 42) / 22.0, (y - 104) / 24.0) * 22.0 - 22.0;
    const dBicep = Math.hypot((x - 68) / (bRad * 1.12), (y - bPeak) / (bRad * 0.90)) * bRad - bRad;
    // Strong rounded elbow curving into sweeping ascending forearm
    const dFore = sdCap(x, y, 111, 114, fx, 56 - flex * 1.5, 16.5 + flex * 0.8);
    const dBrachio = Math.hypot((x - (fx - 5)) / 20.0, (y - 98) / 23.0) * 20.0 - 20.0;
    let d = smin(dUpper, dDelt, 12.0);
    d = smin(d, dBicep, 14.0);
    d = smin(d, dFore, 12.0);
    d = smin(d, dBrachio, 10.0);
    // Clenched heroic fist crowning top of wrist
    const fcx = 119 - flex * 3.0;
    const fcy = 39 - flex * 1.8;
    const dFist = Math.hypot((x - fcx) / 19.5, (y - fcy) / 15.5) * 17.0 - 17.0;
    d = smin(d, dFist, 4.5);
    return d;
  }

  function bakePose(flex, target) {
    buf.fill(0);
    tag.fill(0);

    for (let y = 18; y <= 144; y++) {
      for (let x = 16; x <= 148; x++) {
        const d = armSDF(x, y, flex);
        if (d > 0) continue;
        const i = y * N + x;
        tag[i] = 1;

        const gx = armSDF(x + 2, y, flex) - armSDF(x - 2, y, flex);
        const gy = armSDF(x, y + 2, flex) - armSDF(x, y - 2, flex);
        const gl = Math.hypot(gx, gy) || 1;
        const u = clamp(-d / 22.0, 0, 1);
        const nz = Math.sqrt(Math.max(0.06, u));
        const nx = (gx / gl) * (1 - nz * 0.55);
        const ny = (gy / gl) * (1 - nz * 0.55);
        const ndl = clamp(-0.46 * nx - 0.64 * ny + 0.62 * nz, 0, 1);

        const bGlow = Math.exp(-(((x - 65) ** 2 + (y - (78 - flex * 4)) ** 2) / 420)) * 0.34;
        const crookDist = Math.hypot((x - (95 - flex * 1.5)) * 1.0, (y - 98) * 0.65);
        const crease = (crookDist < 14 && y < 112 && x > 86 && x < 106 && Math.abs(x - (96 + (y - 92) * 0.28)) < 1.35) ? -0.34 : 0;
        const fcx = 119 - flex * 3.0, fcy = 39 - flex * 1.8;
        let knuck = 0;
        if (y > fcy - 13 && y < fcy + 2 && x > fcx - 14 && x < fcx + 14) {
          const kd = Math.abs(((x - (fcx - 10)) % 7) - 3.5);
          if (kd > 2.55) knuck = -0.26;
        }
        if (y > fcy + 2 && y < fcy + 7 && x > fcx - 11 && x < fcx + 6 && Math.abs((y - (fcy + 4)) - (x - fcx) * 0.2) < 1.05) {
          knuck = -0.30;
        }
        const pore = (hash2(x, y) - 0.5) * 0.03;
        buf[i] = pick(R_SKIN, clamp(0.16 + ndl * 0.66 + bGlow + crease + knuck + pore, 0.04, 0.99), x, y, 0.42);
      }
    }

    // Red athletic jersey shoulder sleeve cuff on left
    for (let y = 86; y <= 142; y++) {
      for (let x = 16; x <= 46; x++) {
        const u = (x - 30) / 15.5;
        const v = (y - 116) / 24.0;
        if (u * u + v * v > 1.0) continue;
        const i = y * N + x;
        tag[i] = 2;
        const rim = (x > 41 && Math.abs(v) < 0.85) ? -0.26 : 0;
        const ndl = clamp(0.55 - u * 0.24 - v * 0.42 + rim, 0.06, 0.96);
        buf[i] = pick(R_RED, ndl, x, y, 0.4);
      }
    }

    // Striped red-white-red athletic sweatband wrapping wrist
    const wy = Math.round(59 - flex * 1.5);
    const wx = Math.round(123 - flex * 2.5);
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const x = wx + dx, y = wy + dy;
        const curve = Math.abs(dy) - (1.0 - (dx / 18) ** 2) * 2.0;
        if (Math.abs(dx) > 17.0 || curve > 6.8) continue;
        const i = y * N + x;
        tag[i] = 3;
        const u = dx / 17.0;
        const stripe = dy > -2.5 && dy < 2.5;
        const terry = (hash2(x, y) - 0.5) * 0.08;
        buf[i] = stripe
          ? pick(R_WHITE, clamp(0.72 - u * 0.34 + terry, 0.1, 0.99), x, y, 0.35)
          : pick(R_RED, clamp(0.60 - u * 0.34 + terry, 0.08, 0.96), x, y, 0.35);
      }
    }

    // Selective outline
    target.fill(0);
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (tag[i]) { target[i] = buf[i]; continue; }
        if (tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N]) {
          target[i] = y > 96 || tag[i - N] ? OUT_DARK : OUT_WARM;
        }
      }
    }
  }

  // Pre-bake 5 flex keyframes at init so init <= 35ms and runtime < 0.2ms/frame
  const BANK_N = 5;
  const bank = [];
  for (let k = 0; k < BANK_N; k++) {
    const f = new Uint32Array(N * N);
    bakePose(k / (BANK_N - 1), f);
    bank.push(f);
  }

  function putSpark(sx, sy, rad) {
    sx = Math.round(sx); sy = Math.round(sy);
    const r = Math.round(rad);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) < r * 0.35 ? R_GOLD[3] : Math.abs(d) < r * 0.7 ? R_GOLD[2] : R_GOLD[1];
      if (sx + d >= 6 && sx + d <= N - 7 && sy >= 6 && sy <= N - 7) out[sy * N + sx + d] = col;
      if (sy + d >= 6 && sy + d <= N - 7 && sx >= 6 && sx <= N - 7) out[(sy + d) * N + sx] = col;
    }
    if (r >= 3) {
      out[(sy - 1) * N + sx - 1] = R_GOLD[0];
      out[(sy + 1) * N + sx + 1] = R_GOLD[0];
      out[(sy - 1) * N + sx + 1] = R_GOLD[0];
      out[(sy + 1) * N + sx - 1] = R_GOLD[0];
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const flex = 0.5 + 0.5 * Math.sin(ph - Math.PI * 0.5);
    const idx = Math.min(BANK_N - 1, Math.floor(flex * BANK_N));
    out.set(bank[idx]);

    const s1 = Math.max(0, Math.sin(ph * 2.0 + 0.2));
    const s2 = Math.max(0, Math.sin(ph * 2.0 + 2.3));
    const s3 = Math.max(0, Math.sin(ph * 2.0 + 4.4));
    if (s1 > 0.18) putSpark(62, 42 - s1 * 7, 2 + s1 * 7.0);
    if (s2 > 0.18) putSpark(33, 56 - s2 * 5, 1.5 + s2 * 4.5);
    if (s3 > 0.18) putSpark(88, 48 - s3 * 6, 1.5 + s3 * 4.5);

    if (flex > 0.4) {
      const gx = 58, gy = Math.round(73 - flex * 4);
      out[gy * N + gx] = R_SKIN[7];
      out[gy * N + gx + 1] = R_SKIN[7];
      out[(gy + 1) * N + gx] = R_SKIN[6];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flexed_bicep_spark_hi;
}
]);
