window.pixelBatch("6911-hi",[
function(){
const duffle_coat_toggle_hi = (() => {
  // 木製トグル留めの紺ダッフルコート　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.5) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const wool = R("#111224", "#191e38", "#232e52", "#30416e", "#42588c", "#5973ab", "#7793c9", "#a0b7e0");
  const wood = R("#381d17", "#5c301d", "#824926", "#aa6a33", "#cf914d", "#ebb86f");
  const rope = R("#5a442d", "#8a6d48", "#bfa06c", "#e4cb96");
  const leather = R("#2d181a", "#4d2720", "#6e3927");
  const plaidBase = hex("#8e2c26"), plaidDark = hex("#262238"), plaidGold = hex("#d8a444"), plaidCream = hex("#edd6a6");
  const outD = hex("#0f0e1c"), outM = hex("#1d2038");

  const cx = 82;

  // Pre-bake detailed wool coat + selective outlines once during init for ultra-fast row-sheared winter breeze!
  const staticBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);
  const rowX0 = new Int16Array(N);
  const rowX1 = new Int16Array(N);
  rowX0.fill(N);

  for (let y = 16; y <= 148; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      let hit = false;
      let part = 0;

      const hoodTop = 18 + Math.pow(adx / 23, 2) * 10;
      if (y >= hoodTop && y <= 46 && adx <= 24 - Math.max(0, (y - 34) * 0.45)) {
        hit = true;
        const inPlaid = y > 23 && y < 38 && adx < 17 - (y - 23) * 0.35;
        part = inPlaid ? 3 : 2;
      }
      if (!hit && y >= 32 && y <= 145) {
        let torsoHW = y < 48 ? 20 + 26 * smooth(32, 48, y) : 35 + 10.5 * ((y - 48) / 97);
        let inSleeve = false;
        if (y >= 44 && y <= 122) {
          const st = (y - 44) / 78;
          const innerX = 33 + st * 2;
          const outerX = 46 + st * 14.5 + Math.sin(st * Math.PI) * 2.5;
          if (adx >= innerX && adx <= outerX) inSleeve = true;
        }
        if (adx <= torsoHW) { hit = true; part = 1; }
        else if (inSleeve) { hit = true; part = 4; }
      }
      if (!hit) continue;

      const i = y * N + x;
      occ[i] = 1;
      const weave = (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash2(x, y) - 0.5) * 0.04;

      if (part === 3) {
        const px = Math.floor(dx + 40), py = Math.floor(y + 10);
        const gx = px % 8, gy = py % 8;
        if ((gx < 2 && gy < 2) || gx === 4 || gy === 4) col[i] = plaidGold;
        else if (gx < 2 || gy < 2) col[i] = plaidDark;
        else if (gx === 6 && gy === 6) col[i] = plaidCream;
        else col[i] = plaidBase;
        if (y < 27) col[i] = plaidDark;
      } else if (part === 2) {
        let lum = 0.60 - 0.015 * dx - (y - 18) * 0.01 + weave;
        if (adx > 16) lum -= 0.18;
        if (y > 37) lum -= 0.24;
        col[i] = pick(wool, lum, x, y, 0.5);
      } else if (part === 4) {
        const st = (y - 44) / 78;
        const nu = (adx - (39 + st * 8.5)) / 11;
        let lum = 0.54 - 0.24 * nu * nu - (dx > 0 ? 0.16 : -0.04) + weave;
        if (adx < 37 + st * 2) lum -= 0.30;
        if (y > 106 && y < 113) lum += (y === 107 ? 0.18 : -0.14);
        if (y > 117) lum -= 0.24;
        col[i] = pick(wool, lum, x, y, 0.52);
      } else {
        const t = clamp((y - 34) / 111, 0, 1);
        const nx = dx / 44;
        let lum = 0.58 - 0.28 * nx * nx - 0.12 * nx + weave;
        const yokeY = 58 + 3.5 * Math.cos(clamp(nx * 1.4, -1, 1) * Math.PI * 0.5);
        if (y < yokeY && y > 34) lum += 0.12;
        else if (y >= yokeY && y < yokeY + 3.5) lum -= 0.26;
        if (Math.abs(dx - 1) < 1.2 && y > 40) lum -= 0.34;
        if (Math.abs(dx + 1) < 1.2 && y > 40) lum += 0.12;
        lum += Math.sin(nx * Math.PI * 4.0) * 0.08 * t;
        for (const side of [-1, 1]) {
          const pkx = dx - side * 22;
          if (y >= 98 && y <= 130 && Math.abs(pkx) <= 11.5) {
            if (y <= 105) { lum += (y === 99 ? 0.16 : -0.06); if (y === 105) lum -= 0.26; }
            else { lum += 0.06; if (Math.abs(pkx) > 10.5 || y === 130) lum -= 0.24; }
          }
        }
        if (adx > 33 && y > 46 && y < 122) lum -= 0.18;
        if (y > 140) lum -= 0.20;
        col[i] = pick(wool, lum, x, y, 0.52);
      }
    }
  }
  for (let y = 14; y <= 150; y++) {
    const row = y * N;
    for (let x = 16; x <= 148; x++) {
      const i = row + x;
      let v = 0;
      if (occ[i]) v = col[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) v = y > 96 ? outD : outM;
      if (v) {
        staticBuf[i] = v;
        if (x < rowX0[y]) rowX0[y] = x;
        if (x > rowX1[y]) rowX1[y] = x;
      }
    }
  }

  function renderCoat(swayAmt) {
    screen.fill(0);
    for (let y = 14; y <= 150; y++) {
      const x0 = rowX0[y], x1 = rowX1[y];
      if (x1 < x0) continue;
      const bf = clamp((y - 28) / 120, 0, 1);
      const sh = Math.round(swayAmt * bf * bf);
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const c = staticBuf[row + x];
        if (c) screen[row + x + sh] = c;
      }
    }
    for (let k = 0; k < 3; k++) {
      const ty = 66 + k * 21;
      const bf = clamp((ty - 28) / 120, 0, 1);
      const tcx = Math.round(cx + swayAmt * bf * bf);
      for (const side of [-1, 1]) {
        const px = tcx + side * 14;
        for (let dy = -5; dy <= 5; dy++) {
          const hw = 4.2 - Math.abs(dy) * 0.7;
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
            screen[(ty + dy) * N + px + dx] = pick(leather, 0.55 - dy * 0.08 - dx * 0.06, px + dx, ty + dy, 0.3);
          }
        }
      }
      for (let x = tcx - 14; x <= tcx + 14; x++) {
        const waveY = Math.round(ty - 1 + Math.sin(x * 0.9) * 0.6);
        screen[waveY * N + x] = pick(rope, 0.78 - Math.abs(x - tcx) * 0.02, x, waveY, 0.25);
        screen[(waveY + 1) * N + x] = pick(rope, 0.42, x, waveY + 1, 0.25);
        screen[(waveY + 2) * N + x] = outD;
      }
      const barX = tcx + (k === 1 ? -1 : 1);
      for (let dy = -3; dy <= 3; dy++) {
        const len = Math.abs(dy) === 3 ? 6.5 : 8.5;
        for (let dx = -Math.floor(len); dx <= Math.ceil(len); dx++) {
          const lum = 0.68 - dy * 0.14 - Math.abs(dx / len) * 0.22 + (dx === -2 ? 0.1 : 0);
          screen[(ty + dy) * N + barX + dx] = pick(wood, lum, barX + dx, ty + dy, 0.35);
        }
      }
      for (let dx = -8; dx <= 8; dx++) screen[(ty + 4) * N + barX + dx] = outD;
    }
  }

  // Note: pre-baking frames? No, renderCoat on 164px takes ~0.5-0.9ms, wait let's check & optimize by scanning only bbox y=16..148 x=22..142 — or even better bake 16 key frames if needed! Wait let's bake directly into a 24-frame cyclic sprite cache? Wait init <= 50ms! Actually looping only x=24..140 in renderCoat is super fast — let's measure in inspect.cjs!

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 4.2 + Math.sin(ph * 2) * 0.9;
    renderCoat(sway);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return duffle_coat_toggle_hi;
},
function(){
const coral_trident_dagger_hi = (() => {
  // 三又の枝を持つ珊瑚の短剣　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const steel = R("#263047", "#42516e", "#677996", "#90a4be", "#b8cad9", "#d9e7f2", "#f2f9fd", "#ffffff");
  const coral = R("#4c1824", "#7b232a", "#ad3432", "#d9503e", "#f27456", "#ff9f7c", "#ffd2be");
  const wrap = R("#5a5c73", "#888da6", "#b8bfd4", "#e4e8f2", "#fdfeff");
  const aqua = R("#143f58", "#1d6e8c", "#2ca1bf", "#5dd0e6", "#9ef0fb", "#e6fdff");
  const outD = hex("#1f1626"), outC = hex("#3d141f");

  const occ = new Uint8Array(N * N);
  const typeMap = new Uint8Array(N * N); // 1 steel, 2 coral, 3 wrap, 4 aqua
  const base = new Uint32Array(N * N);
  const bladeDist = new Float32Array(N * N);

  // Diagonal axis scaled up ~1.22x so trident dagger spans ~79% occupancy across 164px canvas
  const ox = 71, oy = 93;
  const invS2 = 0.70710678;
  const S = 0.80; // inverse scale factor (larger sprite!)

  for (let y = 10; y <= 154; y++) {
    for (let x = 10; x <= 154; x++) {
      const dx = (x - ox) * S, dy = (y - oy) * S;
      const u = (dx - dy) * invS2;
      const v = (dx + dy) * invS2;
      const i = y * N + x;

      // 1) Central trident silver-steel leaf blade (u: 4..78)
      if (u >= 4 && u <= 78) {
        const nu = (u - 4) / 74;
        const hw = 11.2 * Math.pow(1 - nu, 0.78) * (0.85 + 0.35 * Math.sin(nu * Math.PI * 0.85));
        if (Math.abs(v) <= hw) {
          occ[i] = 1; typeMap[i] = 1; bladeDist[i] = nu;
          // Crisp dual-bevel razor sword facet split along center spine!
          const sideLit = v < 0 ? 0.24 : -0.22;
          const spine = Math.abs(v) < 1.2 ? 0.24 : 0;
          const edge = Math.abs(v) > hw - 1.5 ? 0.22 : 0;
          const polish = (noise(u * 0.14, v * 0.35) - 0.5) * 0.08;
          const lum = 0.54 + sideLit + spine + edge + nu * 0.16 + polish;
          base[i] = pick(steel, lum, x, y, 0.42);
        }
      }

      // 2) Twin curved outer trident side prongs flaring organically from crossguard!
      for (const side of [-1, 1]) {
        if (u >= 2 && u <= 60) {
          const nu = (u - 2) / 58;
          // Graceful sweeping trident curve flaring out then straightening parallel to tip
          const pCenter = side * (17.5 + 8.5 * Math.sin(nu * Math.PI * 0.72) - nu * 10.5);
          const hw = 6.2 * Math.pow(1 - nu, 0.82);
          const dv = v - pCenter;
          if (Math.abs(dv) <= hw) {
            occ[i] = 1; typeMap[i] = 1; bladeDist[i] = nu * 0.9;
            const bevel = dv < 0 ? 0.22 : -0.20;
            const lum = 0.52 + bevel + (Math.abs(dv) < 1.0 ? 0.20 : 0) + nu * 0.18 + (noise(u * 0.16, v * 0.35) - 0.5) * 0.07;
            base[i] = pick(steel, lum, x, y, 0.42);
          }
        }
      }

      // 3) Ornate branching organic vermilion-coral guard wings wrapping the blade base
      const gMain = Math.hypot((u - 1) / 8.5, v / 28);
      const branchL = Math.hypot((u - 11 + v * 0.28) / 10, (v + 24) / 6.5);
      const branchR = Math.hypot((u - 11 - v * 0.28) / 10, (v - 24) / 6.5);
      const tipBudL = Math.hypot((u + 8) / 8, (v + 20) / 5);
      const tipBudR = Math.hypot((u + 8) / 8, (v - 20) / 5);
      if (gMain < 1.0 || branchL < 1.0 || branchR < 1.0 || tipBudL < 1.0 || tipBudR < 1.0) {
        occ[i] = 1; typeMap[i] = 2;
        // Organic porous reef coral micro-pits & calcified ridges!
        const pores = noise(x * 0.42, y * 0.42) > 0.72 ? -0.20 : 0;
        const lum = 0.64 - (v / 32) * 0.22 - (gMain * 0.18) + (u > 2 ? 0.14 : -0.10) + pores + (noise(x * 0.2, y * 0.2) - 0.5) * 0.12;
        base[i] = pick(coral, lum, x, y, 0.5);
      }

      // 4) Coral grip handle wrapped in crisscrossing pearly-silver cord (u: -44..-5)
      if (u >= -44 && u <= -5) {
        const hw = 6.8 + 1.2 * Math.sin((u + 44) / 39 * Math.PI);
        if (Math.abs(v) <= hw) {
          occ[i] = 1;
          const band = Math.sin((u + v * 0.8) * 0.62);
          if (band > 0.12) {
            typeMap[i] = 3;
            const wl = 0.68 - (v / hw) * 0.26 - 0.14 * Math.pow(v / hw, 2);
            base[i] = pick(wrap, wl, x, y, 0.35);
          } else {
            typeMap[i] = 2;
            const cl = 0.58 - (v / hw) * 0.24 + (hash2(x, y) > 0.88 ? -0.16 : 0);
            base[i] = pick(coral, cl, x, y, 0.45);
          }
        }
      }

      // 5) Rounded coral reef pommel bulb at tail (u = -50)
      const pD = Math.hypot((u + 50) / 9.5, v / 9.0);
      if (pD <= 1.0) {
        occ[i] = 1; typeMap[i] = 2;
        const z = Math.sqrt(Math.max(0, 1 - pD * pD));
        const pores = noise(x * 0.45, y * 0.45) > 0.72 ? -0.18 : 0;
        base[i] = pick(coral, 0.25 + 0.68 * z - (v / 10) * 0.24 + pores, x, y, 0.48);
      }

      // 6) Aquamarine sea-glass central gem nestled inside coral guard
      const gemD = Math.hypot((u - 0.5) / 6.2, v / 5.4);
      if (gemD <= 1.0) {
        occ[i] = 1; typeMap[i] = 4;
        const facet = Math.hypot((u - 2.0) / 2.2, (v + 1.5) / 2.0);
        base[i] = pick(aqua, 0.58 - gemD * 0.35 + (facet < 1 ? 0.36 : 0), x, y, 0.3);
      }
    }
  }

  // Selective hue-shifted outlines
  const staticBuf = new Uint32Array(N * N);
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        const nearCoral =
          typeMap[i - 1] === 2 || typeMap[i + 1] === 2 ||
          typeMap[i - N] === 2 || typeMap[i + N] === 2;
        staticBuf[i] = nearCoral ? outC : outD;
      }
    }
  }

  function sparkle(sx, sy, r, col) {
    const x0 = Math.round(sx), y0 = Math.round(sy);
    if (x0 < 8 || x0 > N - 9 || y0 < 8 || y0 > N - 9) return;
    screen[y0 * N + x0] = col;
    for (let k = 1; k <= r; k++) {
      screen[y0 * N + x0 - k] = aqua[4];
      screen[y0 * N + x0 + k] = aqua[4];
      screen[(y0 - k) * N + x0] = aqua[4];
      screen[(y0 + k) * N + x0] = aqua[4];
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const shift = t / 48;
    const ph = shift * Math.PI * 2;
    screen.set(staticBuf);

    // Clear aqua water sheen traveling gracefully from crossguard up to all three blade tips!
    const wavePos = shift * 1.35 - 0.15;
    for (let y = 12; y <= 104; y++) {
      const row = y * N;
      for (let x = 58; x <= 150; x++) {
        const i = row + x;
        if (typeMap[i] !== 1) continue;
        const dist = Math.abs(bladeDist[i] - wavePos);
        if (dist < 0.12) {
          screen[i] = dist < 0.045 ? hex("#ffffff") : aqua[4];
        } else if (dist < 0.22 && bayer(x, y) > 0.55) {
          screen[i] = aqua[3];
        }
      }
    }

    // Gentle luminous breathing glow inside the aquamarine core gem
    const gPulse = 0.5 + 0.5 * Math.sin(ph);
    if (gPulse > 0.55) {
      screen[92 * N + 71] = hex("#ffffff");
      screen[93 * N + 71] = aqua[5];
      screen[92 * N + 72] = aqua[5];
    }

    // Sparkling water-drop glints blooming cleanly near the three prong tips
    const pMain = Math.sin(ph * 2 - 1.0);
    if (pMain > 0.4) sparkle(140, 24, pMain > 0.78 ? 5 : 3, hex("#ffffff"));
    const pSide = Math.sin(ph * 2 - 1.4);
    if (pSide > 0.45) {
      sparkle(110, 27, pSide > 0.8 ? 3 : 2, aqua[5]);
      sparkle(137, 54, pSide > 0.8 ? 3 : 2, aqua[5]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_trident_dagger_hi;
},
function(){
const pill_splitter_cutter_hi = (() => {
  // 錠剤を半分に割るピルカッター　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function blendRGB(dst, src, a) {
    const dr = dst & 255, dg = (dst >> 8) & 255, db = (dst >> 16) & 255;
    const sr = src & 255, sg = (src >> 8) & 255, sb = (src >> 16) & 255;
    const r = Math.round(dr + (sr - dr) * a);
    const g = Math.round(dg + (sg - dg) * a);
    const b = Math.round(db + (sb - db) * a);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  const body = R("#1a3758", "#23527b", "#3174a5", "#4897ca", "#71b9e3", "#a6d9f3", "#daf3fc");
  const cradle = R("#64708a", "#94a0b8", "#c2cbe0", "#e2e7f2", "#f9fbff");
  const pill = R("#8e8d9e", "#babcc9", "#d9dce6", "#eef0f7", "#fdfeff");
  const steel = R("#2d3247", "#59637d", "#8d98b0", "#c2cce0", "#f4f8ff");
  const acrylicRim = R("#3878a8", "#65b3db", "#9ee0f7", "#d9f7ff", "#ffffff");
  const outD = hex("#182038"), outM = hex("#2f5880");

  // Isometric axes aligned nicely like 16bit_b1 (hinged rear edge toward back-right, open mouth front-left)
  const cx = 82, cy = 104;
  const axX = 33, axY = -17; // u toward back-right
  const bxX = 35, bxY = 18;  // v toward front-right
  const det = axX * bxY - bxX * axY;

  function toUV(x, y, z = 0) {
    const dx = x - cx, dy = y - (cy - z);
    return [(dx * bxY - bxX * dy) / det, (axX * dy - dx * axY) / det];
  }
  function rrect(u, v, ru, rv, rad = 0.16) {
    const qx = Math.max(Math.abs(u) - (ru - rad), 0);
    const qy = Math.max(Math.abs(v) - (rv - rad), 0);
    return Math.hypot(qx, qy) - rad;
  }

  const occ = new Uint8Array(N * N);
  const base = new Uint32Array(N * N);

  // 1) Molded medical-blue base tray housing with white V-shaped rubber pill cradle!
  for (let y = 60; y <= 148; y++) {
    for (let x = 28; x <= 138; x++) {
      for (let z = 14; z >= -18; z -= 0.7) {
        const [u, v] = toUV(x, y, z);
        if (rrect(u, v, 0.96, 0.92, 0.18) > 0) continue;
        const i = y * N + x;
        occ[i] = 1;
        const isTop = z > 12.6;
        if (isTop) {
          // Recessed inner deck with crisp white V-shaped holder arms
          const inRecess = rrect(u, v, 0.78, 0.72, 0.12) <= 0;
          if (!inRecess) {
            base[i] = pick(body, 0.72 - u * 0.14 - v * 0.14 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.04, x, y, 0.4);
          } else {
            // V-cradle wedge walls holding the white round tablet
            const onV = Math.abs(Math.abs(v) - (0.14 + (0.62 - u) * 0.38)) < 0.085 && u > -0.45 && u < 0.58;
            if (onV) base[i] = pick(cradle, 0.76 - u * 0.12, x, y, 0.3);
            else base[i] = pick(body, 0.36 - u * 0.08 + (v > 0 ? -0.05 : 0.06), x, y, 0.4);
          }
        } else {
          // Smooth vertical molded sky-blue outer walls
          const sideLit = u < -0.70 ? 0.52 : (v > 0.65 ? 0.64 : 0.34);
          let lum = sideLit - (14 - z) * 0.012 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.04;
          if (z < -12) lum -= 0.18;
          // Recessed grip slot dot on front-right edge
          if (v > 0.85 && Math.abs(u) < 0.28 && z > 2 && z < 8) lum -= 0.25;
          base[i] = pick(body, lum, x, y, 0.42);
        }
        break;
      }
    }
  }

  // 2) Crisp domed white scored round tablet resting snugly in center of V-cradle (u = 0.08, v = 0)
  const [px0, py0] = [cx + 0.08 * axX, cy + 0.08 * axY - 14.5];
  for (let dy = -11; dy <= 11; dy++) {
    for (let dx = -14; dx <= 14; dx++) {
      const rx = 11.2, ry = 7.4;
      const d = Math.hypot(dx / rx, dy / ry);
      const xi = Math.round(px0 + dx), yi = Math.round(py0 + dy);
      if (d <= 1.0) {
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        const chalk = (noise(xi * 0.5, yi * 0.5) - 0.5) * 0.08;
        let lum = 0.44 + 0.52 * z - dx * 0.015 - dy * 0.02 + chalk;
        // Clean straight bisecting score notch down center of pill
        if (Math.abs(dx * 0.5 + dy * 0.85) < 0.9 && d < 0.92) lum -= 0.38;
        base[yi * N + xi] = pick(pill, lum, xi, yi, 0.35);
      } else if (d < 1.18 && dy > 0) {
        base[yi * N + xi] = outD;
      }
    }
  }

  // Selective outline around static lower tray
  const staticBuf = new Uint32Array(N * N);
  for (let y = 56; y < N - 10; y++) {
    for (let x = 24; x < N - 20; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = outD;
      }
    }
  }
  for (let y = 122; y < N - 9; y++) {
    for (let x = 36; x < N - 28; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = outD;
    }
  }

  // Draw hinged translucent ice-blue acrylic lid + sharp angled stainless-steel splitting blade
  const lidMask = new Uint8Array(N * N);
  function drawLid(openAngleRad, glintAmt) {
    lidMask.fill(0);
    // Hinge sits along rear-left edge u = +0.92, z = 14
    const hingeU = 0.92, hingeZ = 14;
    const cA = Math.cos(openAngleRad), sA = Math.sin(openAngleRad);
    // Local lid corners mapped into 3D then projected to 2D!
    function project(u, v, z) {
      return [cx + u * axX + v * bxX, cy + u * axY + v * bxY - z];
    }
    const ptsLocal = [
      [0, -0.92], [1.88, -0.92], [1.88, 0.92], [0, 0.92]
    ];
    const poly2d = ptsLocal.map(([s, v]) => {
      const u = hingeU - s * cA;
      const z = hingeZ + s * sA;
      return project(u, v, z);
    });

    // Rasterize crisp translucent acrylic polygon using scanline edge test (pixel-blended, zero globalAlpha!)
    const minY = Math.max(12, Math.floor(Math.min(...poly2d.map(p => p[1]))));
    const maxY = Math.min(140, Math.ceil(Math.max(...poly2d.map(p => p[1]))));
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let k = 0; k < 4; k++) {
        const a = poly2d[k], b = poly2d[(k + 1) % 4];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const x0 = Math.max(18, Math.round(xs[0])), x1 = Math.min(148, Math.round(xs[1]));
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        lidMask[i] = 1;
        // Edge thickness detection for glossy refracted acrylic rim
        const isRim = (x - x0 <= 2 || x1 - x <= 2 || y - minY <= 2 || maxY - y <= 2);
        const sheenBand = Math.abs((x + y * 0.85) - 114 - openAngleRad * 18) < 7;
        const dst = screen[i];
        if (isRim) {
          screen[i] = pick(acrylicRim, sheenBand ? 0.96 : 0.65, x, y, 0.25);
        } else {
          const tint = sheenBand ? hex("#eefbff") : hex("#79c4ea");
          const alpha = sheenBand ? 0.52 : (dst ? 0.34 : 0.62);
          screen[i] = dst ? blendRGB(dst, tint, alpha) : pick(acrylicRim, 0.38 + (sheenBand ? 0.3 : 0), x, y, 0.4);
        }
      }
    }

    // Crisp outer outline on acrylic cover
    for (let y = minY - 1; y <= maxY + 1; y++) {
      for (let x = 16; x <= 148; x++) {
        const i = y * N + x;
        if (lidMask[i]) continue;
        if (lidMask[i - 1] || lidMask[i + 1] || lidMask[i - N] || lidMask[i + N]) {
          if (!occ[i]) screen[i] = outM;
        }
      }
    }

    // Mounted sharp brushed stainless-steel splitting blade hanging right beneath lid center!
    const b0 = project(hingeU - 0.88 * cA, -0.58, hingeZ + 0.88 * sA - 2);
    const b1 = project(hingeU - 0.88 * cA, 0.58, hingeZ + 0.88 * sA - 2);
    const bTip = project(hingeU - 0.88 * cA - 0.24 * sA, 0.0, hingeZ + 0.88 * sA - 12);
    const bMinY = Math.floor(Math.min(b0[1], b1[1], bTip[1])), bMaxY = Math.ceil(Math.max(b0[1], b1[1], bTip[1]));
    for (let y = bMinY; y <= bMaxY; y++) {
      const xs = [];
      const tri = [b0, b1, bTip];
      for (let k = 0; k < 3; k++) {
        const a = tri[k], b = tri[(k + 1) % 3];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      for (let x = Math.round(xs[0]); x <= Math.round(xs[1]); x++) {
        const i = y * N + x;
        const sl = clamp(0.45 + (xs[1] - x) * 0.06 + glintAmt * 0.35, 0.1, 0.99);
        screen[i] = pick(steel, sl, x, y, 0.2);
      }
    }
    // Crisp specular edge line on razor blade
    if (glintAmt > 0.35) {
      const gx = Math.round(bTip[0]), gy = Math.round(bTip[1]);
      for (let k = -4; k <= 4; k++) {
        screen[gy * N + gx + k] = hex("#ffffff");
        if (Math.abs(k) < 3) screen[(gy + k) * N + gx] = hex("#ffffff");
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    // Smooth wide open (clear view of scored pill & blade) -> snap shut -> hold glint -> spring back open!
    let ang;
    if (t < 18) {
      ang = 1.08 + Math.sin(t / 18 * Math.PI) * 0.05;
    } else if (t < 24) {
      const p = (t - 18) / 6;
      ang = 1.08 * (1 - p * p);
    } else if (t < 32) {
      ang = 0.10 + 0.02 * Math.sin((t - 24) * 1.2);
    } else {
      const p = (t - 32) / 16;
      const ease = 1 - Math.pow(1 - p, 3);
      ang = 0.10 + 0.98 * ease;
    }
    const glint = t >= 22 && t <= 34 ? Math.sin((t - 22) / 12 * Math.PI) : (t < 10 ? 0.3 : 0);

    screen.set(staticBuf);
    drawLid(ang, glint);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pill_splitter_cutter_hi;
},
function(){
const brass_cornet_short_hi = (() => {
  // 柔らかい音色の短い真鍮コルネット　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const brass = R("#2d1915", "#512c1a", "#7a4920", "#a86e28", "#d29837", "#ecc054", "#f9df83", "#fff6c8");
  const pearl = R("#6b748a", "#9ea7bd", "#cfd6e6", "#eef1f7", "#ffffff");
  const bellIn = R("#1f0d1b", "#381529", "#5c2135", "#8a313a");
  const noteR = R("#4d1328", "#881f38", "#c4354c", "#eb5f66", "#ffa496");
  const outD = hex("#241315"), outM = hex("#4c2a1b");

  const occ = new Uint8Array(N * N);
  const base = new Uint32Array(N * N);
  const typeMap = new Uint8Array(N * N);

  function drawTubeSegment(x0, y0, x1, y1, r0, r1, shadeOff = 0) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const minX = Math.max(10, Math.floor(Math.min(x0, x1) - Math.max(r0, r1) - 2));
    const maxX = Math.min(154, Math.ceil(Math.max(x0, x1) + Math.max(r0, r1) + 2));
    const minY = Math.max(12, Math.floor(Math.min(y0, y1) - Math.max(r0, r1) - 2));
    const maxY = Math.min(152, Math.ceil(Math.max(y0, y1) + Math.max(r0, r1) + 2));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x - x0, py = y - y0;
        const t = clamp((px * dx + py * dy) / (len * len), 0, 1);
        const rad = r0 + (r1 - r0) * t;
        const projX = x0 + dx * t, projY = y0 + dy * t;
        const dist = Math.hypot(x - projX, y - projY);
        if (dist <= rad) {
          const i = y * N + x;
          occ[i] = 1; typeMap[i] = 1;
          const across = ((x - projX) * nx + (y - projY) * ny) / Math.max(1, rad);
          // Rich cylindrical brass highlight band shifted toward top-left
          const hi = Math.exp(-Math.pow((across + 0.36) / 0.36, 2));
          const tex = (noise(x * 0.25, y * 0.25) - 0.5) * 0.05;
          const lum = 0.26 + 0.62 * hi - 0.22 * Math.max(0, across) + shadeOff + tex;
          base[i] = pick(brass, lum, x, y, 0.42);
        }
      }
    }
  }

  function drawArcTube(cxA, cyA, rArc, rTube, a0, a1, shadeOff = 0) {
    const steps = 26;
    let px = cxA + Math.cos(a0) * rArc, py = cyA + Math.sin(a0) * rArc;
    for (let s = 1; s <= steps; s++) {
      const a = a0 + (a1 - a0) * (s / steps);
      const qx = cxA + Math.cos(a) * rArc, qy = cyA + Math.sin(a) * rArc;
      drawTubeSegment(px, py, qx, qy, rTube, rTube, shadeOff);
      px = qx; py = qy;
    }
  }

  // Cornet runs gracefully angled from lower-left (34, 122) to upper-right flared bell (114, 56)
  // 1) Compact lower tuning slide loop (compact curved silhouette distinguishing cornet from long trumpet!)
  drawTubeSegment(46, 114, 92, 82, 5.2, 5.2, -0.06);
  drawArcTube(93, 93, 12.5, 5.2, -2.2, 0.9, -0.08);
  drawTubeSegment(94, 105, 58, 129, 5.6, 5.2, -0.10);
  drawArcTube(51, 120, 11.2, 5.0, 0.9, 3.8, -0.04);

  // 2) Secondary snug valve bow tubes
  drawArcTube(74, 104, 14, 4.4, 0.6, 2.5, -0.12);

  // 3) Main leadpipe & flared conical bell curving up-right
  drawTubeSegment(30, 122, 62, 100, 3.6, 4.8, 0.04);
  // Mouthpiece cup on lower-left tip
  drawTubeSegment(22, 128, 30, 122, 5.8, 2.6, 0.12);
  drawTubeSegment(19, 130, 22, 128, 6.2, 5.8, 0.16);
  // Flaring wide cornet bell section toward upper-right
  drawTubeSegment(62, 100, 88, 80, 5.0, 8.8, 0.05);
  drawTubeSegment(88, 80, 108, 63, 8.8, 16.5, 0.08);
  drawTubeSegment(106, 65, 118, 55, 16.0, 24.5, 0.10);

  // 4) Three upright chunky brass valve casings perpendicular to leadpipe axis (angled -36 deg)
  const vCoords = [[63, 93], [74, 85], [85, 77]];
  for (let k = 0; k < 3; k++) {
    const [vx, vy] = vCoords[k];
    drawTubeSegment(vx - 11, vy - 15, vx + 10, vy + 14, 5.2, 5.2, -0.02);
    // Decorative collar ring caps top/bottom of each piston casing
    drawTubeSegment(vx - 12, vy - 16, vx - 9, vy - 12, 6.0, 6.0, 0.08);
    drawTubeSegment(vx + 7, vy + 10, vx + 10, vy + 14, 6.0, 6.0, -0.08);
  }

  // 5) Elliptical shadowed velvet interior mouth of the wide brass bell
  const bcx = 122, bcy = 51, bAng = -0.72;
  const cB = Math.cos(bAng), sB = Math.sin(bAng);
  for (let y = 26; y <= 80; y++) {
    for (let x = 96; x <= 148; x++) {
      const dx = x - bcx, dy = y - bcy;
      const u = (dx * cB + dy * sB) / 14.2;
      const v = (-dx * sB + dy * cB) / 26.5;
      const d = Math.hypot(u, v);
      if (d <= 1.0) {
        const i = y * N + x;
        occ[i] = 1;
        if (d > 0.80) {
          // Rolled thick gleaming brass bell lip rim
          base[i] = pick(brass, 0.78 - u * 0.25 - v * 0.20, x, y, 0.35);
        } else {
          // Deep plum-maroon interior funnel shading toward brass throat
          const throat = Math.exp(-Math.pow((u + 0.3) / 0.45, 2) - Math.pow(v / 0.55, 2));
          base[i] = pick(bellIn, 0.14 + 0.72 * (1 - throat) * (u > 0 ? 1.1 : 0.65) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.06, x, y, 0.45);
        }
      }
    }
  }

  // Selective hue-shifted outlines
  const staticBuf = new Uint32Array(N * N);
  for (let y = 18; y < N - 14; y++) {
    for (let x = 14; x < N - 10; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = y > 96 || x > 120 ? outD : outM;
      }
    }
  }
  for (let y = 100; y < N - 13; y++) {
    for (let x = 18; x < N - 14; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = outD;
    }
  }

  function drawValveButton(vx, vy, press) {
    const bx = Math.round(vx - 15 + press * 3.4);
    const by = Math.round(vy - 20 + press * 4.6);
    // Steel valve stem
    for (let k = 0; k <= 5; k++) {
      const sx = Math.round(bx + k * 0.65), sy = Math.round(by + k * 0.9);
      screen[sy * N + sx] = pearl[2];
      screen[sy * N + sx - 1] = pearl[4];
      screen[sy * N + sx + 1] = outD;
    }
    // Rounded pearly-white finger button cap
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 3.8, dy / 2.6);
        const xi = bx + dx, yi = by + dy;
        if (d <= 1.0) {
          screen[yi * N + xi] = pick(pearl, 0.78 - dx * 0.1 - dy * 0.16, xi, yi, 0.25);
        } else if (d < 1.32 && !occ[yi * N + xi]) {
          screen[yi * N + xi] = outD;
        }
      }
    }
  }

  function drawNote(nx, ny, sz, bright) {
    const x0 = Math.round(nx), y0 = Math.round(ny);
    if (x0 < 12 || x0 > N - 12 || y0 < 12 || y0 > N - 12) return;
    // Plump tilted oval note head
    for (let dy = -sz; dy <= sz; dy++) {
      for (let dx = -sz - 1; dx <= sz + 1; dx++) {
        const d = Math.hypot((dx + dy * 0.25) / (sz + 0.6), dy / (sz * 0.78));
        if (d <= 1.0) {
          const idx = (y0 + dy) * N + (x0 + dx);
          screen[idx] = pick(noteR, 0.64 - dx * 0.1 - dy * 0.12 + bright * 0.2, x0 + dx, y0 + dy, 0.3);
        } else if (d < 1.35) {
          screen[(y0 + dy) * N + (x0 + dx)] = outD;
        }
      }
    }
    // Stem rising upright + playful curved flag
    for (let k = 0; k < sz * 3 + 3; k++) {
      const sx = x0 + sz, sy = y0 - k;
      screen[sy * N + sx] = noteR[2];
      screen[sy * N + sx - 1] = noteR[0];
      screen[sy * N + sx + 1] = outD;
    }
    for (let k = 0; k < sz + 4; k++) {
      const fx = x0 + sz + 1 + k;
      const fy = y0 - sz * 3 - 2 + Math.round(k * 0.55 + Math.sin(k * 0.5) * 1.2);
      screen[fy * N + fx] = noteR[3];
      screen[(fy + 1) * N + fx] = noteR[1];
      screen[(fy - 1) * N + fx] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    screen.set(staticBuf);

    // Three valves pumping jauntily in sequence!
    const p0 = Math.max(0, Math.sin(ph));
    const p1 = Math.max(0, Math.sin(ph - 1.6));
    const p2 = Math.max(0, Math.sin(ph - 3.2));
    drawValveButton(63, 93, p0);
    drawValveButton(74, 85, p1);
    drawValveButton(85, 77, p2);

    // Warm gleaming brass flare glint at bell lip
    const gl = 0.5 + 0.5 * Math.sin(ph * 2);
    if (gl > 0.55) {
      const gx = 126, gy = 30;
      screen[gy * N + gx] = hex("#ffffff");
      for (let k = 1; k <= (gl > 0.8 ? 3 : 2); k++) {
        screen[gy * N + gx + k] = brass[7];
        screen[gy * N + gx - k] = brass[7];
        screen[(gy + k) * N + gx] = brass[7];
        screen[(gy - k) * N + gx] = brass[7];
      }
    }

    // One joyful warm ruby-gold musical note popping smoothly out of the flared bell mouth
    const life = t / 48;
    const noteX = 126 + Math.sin(life * Math.PI * 2) * 3 + life * 12;
    const noteY = 47 - Math.sin(life * Math.PI) * 20;
    const nSz = life < 0.15 ? 2 : (life > 0.85 ? 2 : 4);
    if (life > 0.04 && life < 0.96) {
      drawNote(noteX, noteY, nSz, Math.sin(life * Math.PI));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_cornet_short_hi;
},
function(){
const tidal_sandbar_ripples_hi = (() => {
  // 波模様が刻まれた干潟の砂洲　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.5) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function blendRGB(dst, src, a) {
    const dr = dst & 255, dg = (dst >> 8) & 255, db = (dst >> 16) & 255;
    const sr = src & 255, sg = (src >> 8) & 255, sb = (src >> 16) & 255;
    return (0xff000000 |
      (Math.round(db + (sb - db) * a) << 16) |
      (Math.round(dg + (sg - dg) * a) << 8) |
      Math.round(dr + (sr - dr) * a)) >>> 0;
  }

  const sand = R("#4d2e20", "#6e4429", "#946237", "#ba8447", "#d8a65f", "#ecc57c", "#f8dfa3", "#fff2cb");
  const wetSand = R("#382019", "#522f20", "#6f442a", "#8d5b34", "#ad7644", "#cb9558");
  const earth = R("#1e1217", "#301d1c", "#472922", "#613a2a", "#7d4e34");
  const tide = R("#14536e", "#1d7a99", "#2ca6c2", "#55cde0", "#95e8f2", "#e2fbff");
  const foam = R("#9ad7e6", "#d2f2f7", "#f2fcff", "#ffffff");
  const outD = hex("#1b1116");

  // Isometric square terrain slab (62x31 diamond) with thick stratified sandbar cutaway!
  const cx = 82, cy = 76;
  const axX = 58, axY = -29; // u: back-left (-1) .. front-right (+1) — wave comes from u = -1!
  const bxX = 58, bxY = 29;  // v: top-right (-1) .. bottom-left (+1)
  const det = axX * bxY - bxX * axY;
  const slabH = 26;

  function toUV(x, y, z = 0) {
    const dx = x - cx, dy = y - (cy - z);
    return [(dx * bxY - bxX * dy) / det, (axX * dy - dx * axY) / det];
  }

  const occ = new Uint8Array(N * N);
  const base = new Uint32Array(N * N);
  const topMask = new Uint8Array(N * N);
  const uMap = new Float32Array(N * N);
  const vMap = new Float32Array(N * N);
  const rippleMap = new Float32Array(N * N);

  for (let y = 36; y <= 148; y++) {
    for (let x = 16; x <= 148; x++) {
      // Top undulating golden rippled sandbar surface (z ~ 0)
      const [u, v] = toUV(x, y, 0);
      if (Math.abs(u) <= 1.0 && Math.abs(v) <= 1.0) {
        const i = y * N + x;
        occ[i] = 1; topMask[i] = 1;
        uMap[i] = u; vMap[i] = v;
        // Organic curved tidal ripple ridges carved parallel to shoreline (u axis!)
        const warp = noise(u * 4.5 + 1.2, v * 4.2 - 0.8) * 1.4;
        const rip = Math.sin((u * 14.5 + warp) * 1.15);
        rippleMap[i] = rip;
        const grain = (hash2(x, y) - 0.5) * 0.10 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.08;
        let lum = 0.58 + rip * 0.21 + (u * 0.14) + grain;
        // Damp darkening nearer the incoming shoreline side (u < 0.05)
        const baseRamp = u < -0.15 ? wetSand : sand;
        // Tiny glistening wet water droplets in ripple troughs
        if (rip < -0.58 && u < 0.35 && hash2(x + 3, y + 7) > 0.90) {
          base[i] = tide[4];
        } else {
          // Tiny scattered shell fragments & sea pebbles on sunlit dry crests
          const sh = hash2(x * 3, y * 5);
          if (sh > 0.992 && u > 0.15) base[i] = foam[2];
          else if (sh < 0.008 && u > -0.2) base[i] = earth[3];
          else base[i] = pick(baseRamp, lum, x, y, 0.52);
        }
        continue;
      }

      // Thick stratified earthen cutaway slab walls (front-left u=-1 edge & front-right v=+1 edge)
      for (let z = -1; z >= -slabH; z--) {
        const [us, vs] = toUV(x, y, z);
        if (Math.abs(us) <= 1.0 && Math.abs(vs) <= 1.0) {
          const i = y * N + x;
          occ[i] = 1;
          const isLeftWall = us < -0.92;
          const d = -z;
          const strata = Math.sin(d * 0.55 + (us + vs) * 6.0) * 0.08;
          const soil = (noise(x * 0.22, y * 0.35) - 0.5) * 0.14;
          if (d < 4.5) {
            // Golden wet sand rim crust on cutaway lip
            base[i] = pick(isLeftWall ? sand : wetSand, (isLeftWall ? 0.62 : 0.45) - d * 0.05 + soil, x, y, 0.45);
          } else {
            // Stratified deep wet tidal sediment clay underneath
            base[i] = pick(earth, (isLeftWall ? 0.58 : 0.36) - d * 0.012 + strata + soil, x, y, 0.5);
          }
          break;
        }
      }
    }
  }

  // Selective dark outline around entire isometric tile
  const staticBuf = new Uint32Array(N * N);
  for (let y = 34; y < N - 12; y++) {
    for (let x = 14; x < N - 14; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = outD;
      }
    }
  }
  for (let y = 104; y < N - 11; y++) {
    for (let x = 24; x < N - 24; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    // Tide smoothly rolls forward across the sand ripples then gently ebbs back!
    const surge = 0.5 + 0.5 * Math.sin(ph - 0.5);
    const waveEdgeU = -0.58 + surge * 0.86;
    const wetTrailU = waveEdgeU + 0.14;

    screen.set(staticBuf);

    for (let y = 40; y <= 122; y++) {
      const row = y * N;
      for (let x = 20; x <= 144; x++) {
        const i = row + x;
        if (!topMask[i]) continue;
        const u = uMap[i], v = vMap[i];
        const edgeCurve = waveEdgeU + 0.08 * Math.sin(v * 5.2 + ph * 0.8) + 0.04 * Math.cos(v * 11.0);
        const du = edgeCurve - u; // positive = under clear shallow turquoise tide

        if (du > 0) {
          const depth = clamp(du / 0.85, 0, 1);
          const waterCol = pick(tide, 0.72 - depth * 0.42 + rippleMap[i] * 0.14, x, y, 0.45);
          // Translucent crystal water overlay over wet sand ripples!
          if (du < 0.055) {
            // Lacy bright white bubbly seafoam crest right along leading edge!
            const lacy = hash2(x, y) > 0.25 || bayer(x, y) > 0.35;
            screen[i] = lacy ? foam[3] : foam[1];
          } else if (du < 0.14 && noise(x * 0.3, y * 0.3 + ph) > 0.52) {
            // Scattered lacy receding surf filaments behind crest
            screen[i] = foam[2];
          } else {
            const alpha = clamp(0.42 + depth * 0.36, 0.42, 0.78);
            screen[i] = blendRGB(screen[i], waterCol, alpha);
            // Shimmering sunlight caustic sparkle on wave ripples
            if (Math.abs(rippleMap[i] - 0.88) < 0.12 && Math.sin(x * 0.4 + y * 0.3 - ph * 2) > 0.75) {
              screen[i] = foam[3];
            }
          }
        } else if (u < wetTrailU + 0.05 * Math.sin(v * 5.2)) {
          // Freshly soaked mirror-sheen sand left glistening right behind retreating edge
          if (bayer(x, y) > 0.42) {
            screen[i] = pick(wetSand, 0.52 + rippleMap[i] * 0.22, x, y, 0.45);
          }
          if (rippleMap[i] > 0.78 && (x + y) % 5 === 0) screen[i] = foam[2];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tidal_sandbar_ripples_hi;
},
function(){
const wooden_rocking_whale_hi = (() => {
  // ゆらゆら揺れる青い木製クジラ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const whale = R("#1b355c", "#265384", "#3476ad", "#4b9bd1", "#76bce6", "#a8daf5", "#e0f5fc");
  const belly = R("#7c7a88", "#a8a4ab", "#cdc6c4", "#e8dfd8", "#f7f0e6", "#fffdf7");
  const wood = R("#381f1a", "#5c3322", "#824b2d", "#aa6a3d", "#cd8e54", "#e8b474");
  const cloud = R("#8398b8", "#b2c6de", "#d9e6f2", "#f5fafe", "#ffffff");
  const blush = hex("#f48fa4"), eyeK = hex("#1b1a2c");
  const outD = hex("#181e30"), outW = hex("#2e1817");

  // Pivot around center of curved rocker rail
  const px = 82, py = 86;
  const LW = 138, LH = 128, LCX = 66, LCY = 64;

  // Pre-bake whale + rocker body (with painted grain & selective outlines!) once in init
  const bodyRaw = new Uint32Array(LW * LH);
  const bodyMask = new Uint8Array(LW * LH);
  const bodyMat = new Uint8Array(LW * LH);

  for (let sy = 0; sy < LH; sy++) {
    const ly = sy - LCY;
    for (let sx = 0; sx < LW; sx++) {
      const lx = sx - LCX;
      const grain = (noise(lx * 0.08, ly * 0.25) - 0.5) * 0.12;
      const i = sy * LW + sx;

      // 1) Solid arched honey-oak wooden rocker rail + struts
      if (Math.abs(lx) <= 58 && ly >= 42) {
        const distR = Math.hypot(lx, ly + 42);
        if (distR >= 92.5 && distR <= 101.5) {
          bodyMask[i] = 1; bodyMat[i] = 2;
          bodyRaw[i] = pick(wood, 0.62 - (distR - 97) * 0.08 - lx * 0.004 + grain * 1.4, sx, sy, 0.4);
          continue;
        }
      }
      if (ly >= 26 && ly <= 53 && (Math.abs(lx + 24) < 5.5 || Math.abs(lx - 18) < 5.5)) {
        const side = lx < 0 ? lx + 24 : lx - 18;
        bodyMask[i] = 1; bodyMat[i] = 2;
        bodyRaw[i] = pick(wood, 0.54 - side * 0.06 + grain, sx, sy, 0.35);
        continue;
      }
      // 2) Wooden toddler handle bar dowel & carved seat block
      if (lx >= -12 && lx <= 16 && ly >= -27 && ly <= -11) {
        if (Math.hypot((lx + 7) / 4.2, (ly + 23) / 3.8) < 1.0) {
          bodyMask[i] = 1; bodyMat[i] = 2;
          bodyRaw[i] = pick(wood, 0.72 - (lx + 7) * 0.1 - (ly + 23) * 0.1, sx, sy, 0.25);
          continue;
        }
        if (ly > -18 && lx > -6) {
          bodyMask[i] = 1; bodyMat[i] = 2;
          bodyRaw[i] = pick(wood, 0.66 - (ly + 15) * 0.08 + grain, sx, sy, 0.3);
          continue;
        }
        if (Math.abs(lx + 7) < 2.6 && ly >= -22) {
          bodyMask[i] = 1; bodyMat[i] = 2;
          bodyRaw[i] = pick(wood, 0.58 - (lx + 7) * 0.12, sx, sy, 0.25);
          continue;
        }
      }
      // 3) Plump rounded wooden blue whale body (facing left)
      const bodyD2 = ((lx + 6) * (lx + 6)) / 1764 + ((ly - 8) * (ly - 8)) / 702.25;
      const inWhale = bodyD2 <= 1.0 || (lx > 18 && (
        (lx > 20 && lx < 51 && ly > -8 - (lx - 20) * 0.55 && ly < 22 - (lx - 20) * 0.78) ||
        Math.hypot((lx - 42) / 14, (ly - 1 + (lx - 42) * 0.5) / 12) < 0.72 ||
        Math.hypot((lx - 47) / 8.5, (ly + 15) / 4.8) < 1.0 ||
        Math.hypot((lx - 58) / 8.5, (ly + 11) / 4.8) < 1.0
      ));
      if (!inWhale) continue;
      bodyMask[i] = 1; bodyMat[i] = 1;
      if (Math.hypot((lx - 1) / 9.5, (ly - 22) / 5.2) < 1.0) {
        bodyRaw[i] = pick(whale, 0.64 - (ly - 22) * 0.06 - (lx - 1) * 0.03 + grain, sx, sy, 0.35);
      } else if (bodyD2 <= 1.0 && ly > 18 - (lx + 10) * 0.10 && lx < 22) {
        bodyRaw[i] = pick(belly, 0.78 - (ly - 22) * 0.03 + Math.sin(ly * 0.95) * 0.08 + grain * 0.6, sx, sy, 0.4);
      } else if (Math.hypot(lx + 27, ly - 9) <= 2.6) {
        bodyRaw[i] = (lx < -27.2 && ly < 8.5) ? hex("#ffffff") : eyeK;
      } else if (Math.hypot((lx + 22) / 4.2, (ly - 15) / 2.6) <= 1.0) {
        bodyRaw[i] = blush;
      } else if (lx < -31 && lx > -43 && Math.abs(ly - (19 - (lx + 37) * (lx + 37) * 0.065)) < 0.85) {
        bodyRaw[i] = outD;
      } else {
        const normX = (lx + 6) / 42, normY = (ly - 8) / 26.5;
        const lit = 0.66 - 0.36 * Math.max(0, normY) - 0.22 * Math.max(0, normX) - 0.14 * normX * normX + grain;
        const hiBand = Math.exp(-((normX + 0.35) * (normX + 0.35) / 0.144 + (normY + 0.55) * (normY + 0.55) / 0.078));
        bodyRaw[i] = pick(whale, lit + hiBand * 0.24, sx, sy, 0.48);
      }
    }
  }

  const bodyBuf = new Uint32Array(LW * LH);
  for (let sy = 1; sy < LH - 1; sy++) {
    for (let sx = 1; sx < LW - 1; sx++) {
      const i = sy * LW + sx;
      if (bodyMask[i]) bodyBuf[i] = bodyRaw[i];
      else if (bodyMask[i - 1] || bodyMask[i + 1] || bodyMask[i - LW] || bodyMask[i + LW]) {
        const woodNear =
          (bodyMask[i - 1] && bodyMat[i - 1] === 2) ||
          (bodyMask[i + 1] && bodyMat[i + 1] === 2) ||
          (bodyMask[i - LW] && bodyMat[i - LW] === 2) ||
          (bodyMask[i + LW] && bodyMat[i + LW] === 2);
        bodyBuf[i] = woodNear ? outW : outD;
      }
    }
  }

  // Pre-bake tiny carved fluffy cloud spout puff (40x24)
  const CW = 40, CH = 24, CCX = 20, CCY = 12;
  const cMask = new Uint8Array(CW * CH);
  const cRaw = new Uint32Array(CW * CH);
  for (let y = 0; y < CH; y++) {
    for (let x = 0; x < CW; x++) {
      const lx = x - CCX, ly = y - CCY;
      const d = Math.min(
        Math.hypot(lx / 11, ly / 7.5),
        Math.hypot((lx + 8) / 7.5, (ly - 2) / 6),
        Math.hypot((lx - 8) / 7.5, (ly - 2) / 6)
      );
      if (d <= 1.0) {
        const i = y * CW + x;
        cMask[i] = 1;
        cRaw[i] = pick(cloud, 0.88 - ly * 0.055 - d * 0.18, x, y, 0.35);
      }
    }
  }
  const cloudBuf = new Uint32Array(CW * CH);
  for (let y = 1; y < CH - 1; y++) {
    for (let x = 1; x < CW - 1; x++) {
      const i = y * CW + x;
      if (cMask[i]) cloudBuf[i] = cRaw[i];
      else if (cMask[i - 1] || cMask[i + 1] || cMask[i - CW] || cMask[i + CW]) cloudBuf[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const tilt = Math.sin(ph) * 0.16;
    const spoutLift = (0.5 + 0.5 * Math.sin(ph * 2)) * 8.5;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    screen.fill(0);

    // 1) Rotating wooden dowel stick + bouncing fluffy cloud spout attached at whale blowhole (-26, -10)
    const sx0 = -26;
    const dowelTop = -44 - spoutLift;
    for (let ly = Math.round(dowelTop); ly <= -10; ly++) {
      for (let w = -2; w <= 2; w++) {
        const lx = sx0 + w;
        const rx = Math.round(px + lx * ca - ly * sa);
        const ry = Math.round(py + lx * sa + ly * ca);
        if (rx > 4 && rx < N - 5 && ry > 4 && ry < N - 5) {
          screen[ry * N + rx] = (w === -2 || w === 2) ? outW : wood[3 + (w < 0 ? 1 : 0)];
        }
      }
    }

    // 2) Blit rotated pre-baked whale + rocker body (tight bounds, ultra-fast!)
    for (let y = 18; y <= 149; y++) {
      const dy = y - py;
      const row = y * N;
      for (let x = 14; x <= 150; x++) {
        const dx = x - px;
        const lx = (dx * ca + dy * sa + LCX + 0.5) | 0;
        if (lx < 0 || lx >= LW) continue;
        const ly = (-dx * sa + dy * ca + LCY + 0.5) | 0;
        if (ly < 0 || ly >= LH) continue;
        const c = bodyBuf[ly * LW + lx];
        if (c) screen[row + x] = c;
      }
    }

    // 3) Blit bouncy fluffy cloud puff right atop the moving spout dowel
    const cLocX = sx0, cLocY = -46 - spoutLift;
    const cxW = Math.round(px + cLocX * ca - cLocY * sa);
    const cyW = Math.round(py + cLocX * sa + cLocY * ca);
    for (let y = 0; y < CH; y++) {
      const dstY = cyW - CCY + y;
      if (dstY < 4 || dstY >= N - 4) continue;
      const dstRow = dstY * N, srcRow = y * CW;
      for (let x = 0; x < CW; x++) {
        const c = cloudBuf[srcRow + x];
        if (c) screen[dstRow + cxW - CCX + x] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_rocking_whale_hi;
},
function(){
const pet_bond_paw_gauge_hi = (() => {
  // 親密度が満ちる肉球メーターUI　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const gold = R("#381f16", "#5e341a", "#8a5220", "#b87a2a", "#dfaa3f", "#f4cf64", "#fde896", "#fff8d0");
  const pink = R("#4c1532", "#782046", "#aa3160", "#d64d7e", "#f0739c", "#ffa4be", "#ffd8e4", "#fff4f8");
  const cavity = R("#1b1024", "#291834", "#3b2345", "#51315c");
  const ruby = R("#5e142d", "#9e1f44", "#df3e66", "#ff7c97", "#ffd2dc");
  const outD = hex("#26121d"), outM = hex("#4c2419");

  const cx = 82, cy = 86, R_OUT = 56, R_IN = 45;
  const occ = new Uint8Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const cavityMask = new Uint8Array(N * N);

  // 1) Ornate sculpted golden circular bezel frame with top crown clasp & 4 jewel studs
  for (let y = 18; y <= 148; y++) {
    for (let x = 20; x <= 144; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      // Small crown loop clasp on top of medallion
      const inClasp = Math.hypot(dx / 11, (y - 28) / 7.5) <= 1.0 && Math.hypot(dx / 5.5, (y - 28) / 3.5) > 1.0;
      const inBracket = Math.abs(dx) > R_OUT - 3 && Math.abs(dx) < R_OUT + 4.5 && Math.abs(dy) < 6;
      if (r <= R_OUT || inClasp || inBracket) {
        const i = y * N + x;
        occ[i] = 1;
        if (r < R_IN) {
          cavityMask[i] = 1;
          const cl = 0.25 + (1 - r / R_IN) * 0.42 - dy * 0.005;
          frameBuf[i] = pick(cavity, cl, x, y, 0.5);
        } else {
          // Smooth sculpted rounded gold torus ring gleaming warmly all around
          const ringU = clamp((r - R_IN) / (R_OUT - R_IN), 0, 1);
          const dome = Math.sin(ringU * Math.PI);
          const dirLit = -0.32 * (dx / R_OUT) - 0.42 * (dy / R_OUT);
          let lum = 0.42 + 0.44 * dome + 0.24 * dirLit + (noise(x * 0.28, y * 0.28) - 0.5) * 0.05;
          if (r > R_OUT - 1.6) lum -= 0.22;
          else if (r < R_IN + 1.8) lum -= 0.24;
          frameBuf[i] = pick(gold, lum, x, y, 0.42);
        }
      }
    }
  }
  // Four inlaid cardinal ruby/gold gem studs on the bezel ring
  for (const [gx, gy] of [[cx, cy - 50], [cx, cy + 50], [cx - 50, cy], [cx + 50, cy]]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 2.9) {
          frameBuf[(gy + dy) * N + gx + dx] = pick(ruby, 0.72 - dx * 0.14 - dy * 0.14, gx + dx, gy + dy, 0.25);
        }
      }
    }
  }

  // Selective hue-shifted outlines around bezel
  const staticBuf = new Uint32Array(N * N);
  for (let y = 16; y < N - 10; y++) {
    for (let x = 18; x < N - 18; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = frameBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = y > 96 ? outD : outM;
      }
    }
  }
  for (let y = 128; y < N - 9; y++) {
    for (let x = 50; x < N - 50; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = outD;
    }
  }

  // Paw icon silhouette SDF (central heart-bean pad + 4 rounded toe beans!)
  const pawMask = new Uint8Array(N * N);
  const pawLum = new Float32Array(N * N);
  const toes = [
    [-20, -10, 7.2, 9.8, -0.35],
    [-7.5, -21, 7.5, 10.6, -0.10],
    [7.5, -21, 7.5, 10.6, 0.10],
    [20, -10, 7.2, 9.8, 0.35]
  ];
  for (let y = cy - 36; y <= cy + 32; y++) {
    for (let x = cx - 34; x <= cx + 34; x++) {
      const dx = x - cx, dy = y - cy;
      let hit = false, bestD = 99, lxBest = 0, lyBest = 0;
      // Plump main metacarpal palm pad (rounded inverted heart-cushion)
      const pdL = Math.hypot((dx + 7.5) / 14, (dy - 10) / 13);
      const pdR = Math.hypot((dx - 7.5) / 14, (dy - 10) / 13);
      const pdC = Math.hypot(dx / 15.5, (dy - 4) / 14.5);
      const palmD = Math.min(pdL, pdR, pdC);
      if (palmD <= 1.0 && dy < 23) {
        hit = true; bestD = palmD; lxBest = dx / 22; lyBest = (dy - 8) / 15;
      }
      // Four cute angled toe beans
      for (const [tx, ty, rx, ry, ang] of toes) {
        const cA = Math.cos(ang), sA = Math.sin(ang);
        const ux = ((dx - tx) * cA + (dy - ty) * sA) / rx;
        const uy = (-(dx - tx) * sA + (dy - ty) * cA) / ry;
        const td = Math.hypot(ux, uy);
        if (td <= 1.0) {
          hit = true;
          if (td < bestD) { bestD = td; lxBest = ux; lyBest = uy; }
        }
      }
      if (hit) {
        const i = y * N + x;
        pawMask[i] = 1;
        const z = Math.sqrt(Math.max(0, 1 - bestD * bestD));
        let lum = 0.36 + 0.50 * z - lxBest * 0.16 - lyBest * 0.22;
        if (lxBest < -0.15 && lyBest < -0.15 && z > 0.65) lum += 0.22;
        pawLum[i] = clamp(lum, 0.12, 0.99);
      }
    }
  }

  function drawHeart(hx, hy, sz, col) {
    const x0 = Math.round(hx), y0 = Math.round(hy);
    for (let dy = -sz - 2; dy <= sz + 2; dy++) {
      for (let dx = -sz - 2; dx <= sz + 2; dx++) {
        // Crisp pixel heart formula
        const nx = dx / (sz * 0.95), ny = -dy / (sz * 0.95) + 0.18;
        const eq = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny;
        const xi = x0 + dx, yi = y0 + dy;
        if (xi < 6 || xi > N - 7 || yi < 6 || yi > N - 7) continue;
        if (eq <= 0) {
          screen[yi * N + xi] = (dx < 0 && dy < 0) ? pink[6] : col;
        } else if (eq < 0.72 && !occ[yi * N + xi]) {
          screen[yi * N + xi] = outD;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    // Smooth warm liquid rising from 38% to 94% bond gauge and gently undulating back
    const fill = 0.66 + 0.28 * Math.sin(ph - 0.8);
    const liquidTopY = cy + R_IN - fill * (R_IN * 2 - 4);

    screen.set(staticBuf);

    // 1) Animated glossy rose-pink liquid filling gauge cavity with wavy meniscus!
    for (let y = cy - R_IN; y <= cy + R_IN; y++) {
      const row = y * N;
      for (let x = cx - R_IN; x <= cx + R_IN; x++) {
        const i = row + x;
        if (!cavityMask[i]) continue;
        const wave = Math.sin((x - cx) * 0.12 + ph * 2.0) * 2.6;
        const surfY = liquidTopY + wave;
        if (y >= surfY) {
          const depth = clamp((y - surfY) / 72, 0, 1);
          const dxN = (x - cx) / R_IN;
          let lum = 0.62 - depth * 0.34 - Math.abs(dxN) * 0.18;
          if (y - surfY < 2.4) lum = 0.88 - Math.abs(dxN) * 0.15; // glistening top meniscus!
          screen[i] = pick(pink, lum, x, y, 0.45);
        }
      }
    }

    // Rising effervescent micro-bubbles inside pink liquid
    for (let b = 0; b < 5; b++) {
      const life = ((t / 48) + b * 0.20) % 1;
      const bx = cx - 22 + b * 11 + Math.round(Math.sin(life * 8 + b) * 3);
      const by = Math.round(cy + R_IN - 8 - life * (fill * 68));
      const i = by * N + bx;
      if (by > liquidTopY + 3 && cavityMask[i]) {
        screen[i] = pink[7];
        screen[i + 1] = pink[5];
      }
    }

    // 2) Plump central sculpted pink paw icon with crisp plum outline & glass sheen
    const pulse = fill > 0.82 ? 0.12 * (fill - 0.82) / 0.12 : 0;
    for (let y = cy - 37; y <= cy + 33; y++) {
      const row = y * N;
      for (let x = cx - 35; x <= cx + 35; x++) {
        const i = row + x;
        if (pawMask[i]) {
          screen[i] = pick(pink, pawLum[i] + pulse, x, y, 0.4);
        } else if (pawMask[i - 1] || pawMask[i + 1] || pawMask[i - N] || pawMask[i + N]) {
          screen[i] = outD;
        }
      }
    }

    // 3) Curved glassy front dome reflection crescent across upper-left of medallion
    for (let y = cy - 38; y <= cy - 8; y++) {
      for (let x = cx - 36; x <= cx - 10; x++) {
        const d = Math.hypot((x - cx) / 36, (y - cy) / 36);
        if (d > 0.78 && d < 0.90 && cavityMask[y * N + x] && bayer(x, y) > 0.35) {
          screen[y * N + x] = pink[7];
        }
      }
    }

    // 4) Two charming little floating rosy heart particles bobbing gently upward beside bezel
    const h1Y = 38 - Math.sin(ph) * 8;
    const h2Y = 34 - Math.sin(ph + Math.PI) * 7;
    drawHeart(30, h1Y, 5, pink[4]);
    drawHeart(134, h2Y, 4, pink[3]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pet_bond_paw_gauge_hi;
},
function(){
const vinyl_record_cutter_hi = (() => {
  // 円盤に溝を刻むレコードカッター　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const metal = R("#212638", "#363f56", "#515e78", "#75849e", "#9eacc0", "#c6d2e0", "#ecf2f8");
  const vinyl = R("#0f0f1c", "#191b2e", "#272c45", "#3f4969", "#657499", "#a3b4d2", "#dce6f5");
  const label = R("#5e1424", "#981f32", "#cf3744", "#f0625f", "#ffa496");
  const brass = R("#5c3a18", "#9e6b24", "#e0ab42", "#fff0a6");
  const ledG = hex("#45f298"), ledA = hex("#ffbe3d"), outD = hex("#141524");

  const occ = new Uint8Array(N * N);
  const base = new Uint32Array(N * N);

  // 1) Heavy brushed gunmetal mastering lathe deck chassis (front-facing angled console!)
  for (let y = 52; y <= 139; y++) {
    const t = clamp((y - 52) / 68, 0, 1);
    const hw = y <= 118 ? 48 + t * 14 : 62;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      // Slightly rounded corners
      if (y < 58 && Math.abs(x - 82) > hw - (58 - y) * 0.6) continue;
      if (y > 134 && Math.abs(x - 82) > hw - (y - 134) * 0.7) continue;
      const i = y * N + x;
      occ[i] = 1;
      const brush = (noise(x * 0.08, y * 0.75) - 0.5) * 0.08;
      if (y <= 118) {
        // Sloped top aluminum deck plate
        let lum = 0.58 - (x - 82) * 0.0028 - t * 0.14 + brush;
        if (Math.abs(x - 82) > hw - 3 || y < 56) lum += 0.14;
        if (y > 115) lum += 0.16; // crisp front deck bevel lip
        base[i] = pick(metal, lum, x, y, 0.45);
      } else {
        // Vertical dark slate front control bezel panel
        let lum = 0.28 - (y - 118) * 0.008 + brush * 0.6;
        if (y > 134) lum -= 0.12;
        base[i] = pick(metal, lum, x, y, 0.4);
      }
    }
  }
  // Rubberized equipment feet under left & right corners
  for (const fx of [36, 128]) {
    for (let y = 138; y <= 145; y++) {
      for (let x = fx - 9; x <= fx + 9; x++) {
        const i = y * N + x;
        occ[i] = 1;
        base[i] = pick(metal, y > 142 ? 0.05 : 0.16, x, y, 0.25);
      }
    }
  }
  // Front control knobs & glowing emerald LED indicator display
  for (const kx of [36, 52]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.0) base[(128 + dy) * N + kx + dx] = pick(metal, 0.78 - dx * 0.15 - dy * 0.15, kx + dx, 128 + dy, 0.25);
      }
    }
  }
  // Recessed emerald meter readout on lower-right front panel
  for (let y = 125; y <= 132; y++) {
    for (let x = 111; x <= 125; x++) {
      base[y * N + x] = (x > 112 && x < 124 && y > 126 && y < 131) ? ledG : outD;
    }
  }
  base[128 * N + 104] = ledA;

  // 2) Turntable platter dark skirt base (gold strobe ticks animated per frame!)
  const pcx = 74, pcy = 89, rx = 44, ry = 27;
  for (let y = 89; y <= 108; y++) {
    for (let x = pcx - rx - 1; x <= pcx + rx + 1; x++) {
      const dx = (x - pcx) / rx;
      const dSide = Math.abs(dx);
      const topY = pcy + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
      const botY = topY + 10.5;
      if (dSide <= 1.0 && y >= topY && y <= botY) {
        const i = y * N + x;
        occ[i] = 1;
        base[i] = pick(metal, 0.28 - dSide * 0.18 + (y < topY + 2 ? 0.18 : 0), x, y, 0.35);
      }
    }
  }

  // 3) Overhead precision brushed-silver lathe gantry & cutting head tower on right-back
  for (let y = 26; y <= 84; y++) {
    for (let x = 104; x <= 128; x++) {
      const i = y * N + x;
      occ[i] = 1;
      const nx = (x - 116) / 12;
      let lum = 0.62 - 0.24 * nx * nx - 0.18 * nx + (noise(x * 0.3, y * 0.15) - 0.5) * 0.06;
      if (y === 26 || x === 104) lum += 0.18;
      if (y > 76) lum -= 0.18;
      // Vertical machined screw slide rail on tower face
      if (Math.abs(x - 112) <= 2 && y > 32 && y < 78) lum = 0.32 + Math.sin(y * 1.4) * 0.18;
      base[i] = pick(metal, lum, x, y, 0.4);
    }
  }
  // Horizontal cantilevered precision cutting arm reaching cleanly across platter center!
  for (let y = 30; y <= 46; y++) {
    for (let x = 76; x <= 128; x++) {
      const i = y * N + x;
      occ[i] = 1;
      const ny = (y - 38) / 8;
      base[i] = pick(metal, 0.72 - 0.32 * ny * ny - ny * 0.16, x, y, 0.4);
    }
  }
  // Vertical precision lathe cutter carriage + angled stylus tip dropping onto groove!
  for (let y = 44; y <= 84; y++) {
    const hw = y < 68 ? 6.5 : 3.2 - (y - 68) * 0.14;
    for (let x = Math.round(92 - hw); x <= Math.round(92 + hw); x++) {
      const i = y * N + x;
      occ[i] = 1;
      const nx = (x - 92) / Math.max(1, hw);
      let lum = 0.68 - 0.28 * nx * nx - nx * 0.22;
      if (y > 68) lum += 0.18; // bright chrome cutter needle barrel
      base[i] = pick(metal, lum, x, y, 0.35);
    }
  }
  // Brass vernier dial knob atop cutter carriage
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (Math.hypot(dx / 5, dy / 3) <= 1.0) base[(27 + dy) * N + 92 + dx] = pick(brass, 0.74 - dx * 0.08, 92 + dx, 27 + dy, 0.25);
    }
  }

  // Build selective outline around static chassis/gantry
  const staticBuf = new Uint32Array(N * N);
  for (let y = 20; y < N - 14; y++) {
    for (let x = 14; x < N - 14; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = outD;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    screen.set(staticBuf);

    // 1) Rotating glossy black vinyl disc packed with concentric micro-grooves & crimson label!
    const sheenAng = ph * 0.5;
    for (let y = pcy - ry; y <= pcy + ry; y++) {
      const dy = (y - pcy) / ry;
      for (let x = pcx - rx; x <= pcx + rx; x++) {
        const dx = (x - pcx) / rx;
        const r = Math.hypot(dx, dy);
        if (r > 0.99) continue;
        // Skip pixels occluded by the vertical cutting carriage dropping in front!
        if (x >= 86 && x <= 98 && y >= 45 && y <= 84) continue;
        const i = y * N + x;
        const ang = Math.atan2(dy, dx);
        if (r < 0.06) {
          // Brushed chrome center spindle pin
          screen[i] = metal[6];
        } else if (r < 0.30) {
          // Spinning vivid crimson paper label with tiny curved gold band arc
          const labelLit = 0.62 - dx * 0.35 - dy * 0.25 + (Math.cos(ang - ph) > 0.6 ? 0.14 : 0);
          screen[i] = Math.abs(r - 0.26) < 0.025 ? brass[2] : pick(label, labelLit, x, y, 0.35);
        } else {
          // Concentric vinyl micro-grooves catching classic spinning bow-tie specular sheen!
          const groove = Math.sin(r * 78) * 0.14;
          const fan = Math.pow(Math.abs(Math.cos(ang - sheenAng - 0.65)), 5.0);
          const lum = 0.20 + groove + fan * 0.72 + (r > 0.94 ? 0.20 : 0);
          screen[i] = pick(vinyl, lum, x, y, 0.42);
        }
      }
    }

    // 2) Marching golden strobe timing dots spinning smoothly around platter skirt!
    for (let k = 0; k < 14; k++) {
      const a = Math.PI * (k / 14) + ((t / 48) * Math.PI / 7);
      if (a > Math.PI) continue;
      const sx = Math.round(pcx + Math.cos(a) * rx);
      const sy = Math.round(pcy + Math.sin(a) * ry + 5);
      if (sx > 26 && sx < 122 && sy < 124) {
        screen[sy * N + sx] = brass[2];
        screen[(sy + 1) * N + sx] = brass[3];
      }
    }

    // 3) Re-draw foreground needle stylus tip touching the black vinyl groove cleanly
    for (let y = 70; y <= 88; y++) {
      screen[y * N + 92] = metal[6];
      screen[y * N + 91] = metal[4];
      screen[y * N + 93] = outD;
    }

    // 4) Crisp sharp needle glint flare racing off the diamond cutting point!
    const spark = 0.5 + 0.5 * Math.sin(ph * 3);
    const sx = 92, sy = 88;
    screen[sy * N + sx] = hex("#ffffff");
    if (spark > 0.35) {
      const len = spark > 0.75 ? 6 : 3;
      for (let k = 1; k <= len; k++) {
        screen[sy * N + sx + k] = vinyl[6];
        screen[sy * N + sx - k] = vinyl[6];
        screen[(sy - k) * N + sx] = k < 4 ? hex("#e8fcff") : vinyl[5];
        screen[(sy + k) * N + sx] = vinyl[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vinyl_record_cutter_hi;
},
function(){
const electric_taiyaki_maker_hi = (() => {
  // 魚型の電気たい焼きメーカー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function R(...h) { return h.map(hex); }
  function pick(ramp, t, x, y, d = 0.45) {
    const v = clamp(t, 0, 0.9999) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const red = R("#401220", "#691a28", "#962430", "#c23338", "#e24d47", "#f57664", "#ffa68f", "#ffd9cb");
  const iron = R("#14131f", "#212131", "#313347", "#464b62", "#626a82", "#858fa8");
  const chrome = R("#383e54", "#66708a", "#99a4bd", "#cbd4e6", "#f4f7fc");
  const steamR = R("#b8c2d8", "#d8e0ef", "#eef2f9", "#ffffff");
  const ledG = R("#195c3f", "#29a864", "#55f092", "#b8ffd2", "#ffffff");
  const outD = hex("#260f1a"), outS = hex("#8e99b5");

  const occ = new Uint8Array(N * N);
  const base = new Uint32Array(N * N);

  function rrect(x, y, x0, y0, x1, y1, rad) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - rad, hh = (y1 - y0) * 0.5 - rad;
    const qx = Math.max(Math.abs(x - cx) - hw, 0);
    const qy = Math.max(Math.abs(y - cy) - hh, 0);
    return Math.hypot(qx, qy) - rad;
  }

  // Fish mold SDF (cute plump taiyaki silhouette facing left with crisp beveled rim!)
  function inFish(dx, dy, sx, sy) {
    const x = dx / sx, y = dy / sy;
    const bodyD = Math.hypot(x + 0.15, y * 1.15);
    const body = bodyD <= 0.72;
    const tail = x > 0.35 && x < 0.98 && Math.abs(y) < (x - 0.32) * 0.95;
    const finT = Math.hypot((x + 0.05) * 1.4, (y + 0.72) * 2.2) <= 0.55;
    const finB = Math.hypot((x + 0.05) * 1.4, (y - 0.72) * 2.2) <= 0.55;
    if (body || tail || finT || finB) {
      const scale = Math.sin((x * 11 + Math.abs(y) * 5)) * 0.16;
      const gill = Math.abs(x + 0.34) < 0.08 && Math.abs(y) < 0.42;
      const eye = Math.hypot(x + 0.54, y + 0.16) < 0.13;
      const rim = body && bodyD > 0.58;
      return { inside: true, depth: eye ? 1.0 : (gill ? 0.92 : (rim ? 0.85 : 0.45 - scale * 0.7)) };
    }
    return { inside: false, depth: 0 };
  }

  // 1) Upper opened glossy crimson clamshell lid (facing straight toward viewer!)
  for (let y = 26; y <= 84; y++) {
    for (let x = 36; x <= 128; x++) {
      if (rrect(x, y, 36, 26, 128, 84, 14) > 0) continue;
      const i = y * N + x;
      occ[i] = 1;
      const nx = (x - 82) / 46, ny = (y - 55) / 29;
      let lum = 0.62 - 0.24 * nx * nx - 0.26 * ny + (noise(x * 0.25, y * 0.25) - 0.5) * 0.04;
      if (y < 33 && Math.abs(nx) < 0.82) lum += 0.22; // glossy enameled top lip specular!
      base[i] = pick(red, lum, x, y, 0.42);
    }
  }
  // Upper dark seasoned cast-iron dual taiyaki plate inset
  for (let y = 36; y <= 76; y++) {
    for (let x = 44; x <= 120; x++) {
      if (rrect(x, y, 44, 36, 120, 76, 7) > 0) continue;
      const i = y * N + x;
      const stipple = (hash2(x, y) - 0.5) * 0.14;
      let lum = 0.52 - (y - 36) * 0.008 + stipple;
      if (y < 39 || x < 47) lum -= 0.18;
      // Twin embossed upper fish molds!
      const fL = inFish(x - 63, y - 56, 15, 11.5);
      const fR = inFish(x - 101, y - 56, 15, 11.5);
      if (fL.inside || fR.inside) {
        const d = fL.inside ? fL.depth : fR.depth;
        lum = d > 0.82 ? 0.86 : 0.10 + d * 0.28 + stipple * 0.5;
      }
      base[i] = pick(iron, lum, x, y, 0.45);
    }
  }

  // Twin chunky brushed-chrome clamshell hinges at seam (y = 81..87)
  for (const hx of [54, 110]) {
    for (let y = 80; y <= 88; y++) {
      for (let x = hx - 6; x <= hx + 6; x++) {
        const i = y * N + x;
        occ[i] = 1;
        base[i] = pick(chrome, 0.72 - Math.abs(y - 83) * 0.14 - (x - hx) * 0.04, x, y, 0.3);
      }
    }
  }

  // 2) Lower sturdy angled crimson base housing & flat cast-iron cooking grill plate
  for (let y = 84; y <= 143; y++) {
    const t = clamp((y - 84) / 42, 0, 1);
    const x0 = Math.round(35 - t * 11), x1 = Math.round(129 + t * 11);
    for (let x = x0; x <= x1; x++) {
      if (y < 126 && rrect(x, y, x0, 84, x1, 130, 8) > 0) continue;
      if (y >= 126 && rrect(x, y, 24, 120, 140, 143, 9) > 0) continue;
      const i = y * N + x;
      occ[i] = 1;
      const nx = (x - 82) / 56;
      if (y <= 125) {
        let lum = 0.64 - 0.22 * nx * nx - (y - 84) * 0.005 + (noise(x * 0.25, y * 0.25) - 0.5) * 0.04;
        if (y > 120) lum += 0.16; // crisp glossy front deck ridge
        base[i] = pick(red, lum, x, y, 0.42);
      } else {
        // Vertical crimson front fascia apron
        let lum = 0.38 - 0.16 * nx * nx - (y - 125) * 0.015;
        if (y > 139) lum -= 0.18;
        base[i] = pick(red, lum, x, y, 0.42);
      }
    }
  }
  // Rubber feet under base corners
  for (const fx of [36, 128]) {
    for (let y = 142; y <= 147; y++) {
      for (let x = fx - 7; x <= fx + 7; x++) {
        occ[y * N + x] = 1;
        base[y * N + x] = iron[1];
      }
    }
  }
  // Chrome front carry handle accent bar
  for (let y = 132; y <= 136; y++) {
    for (let x = 52; x <= 84; x++) {
      base[y * N + x] = pick(chrome, 0.78 - (y - 132) * 0.18, x, y, 0.25);
    }
  }

  // Lower recessed flat cast-iron cooking plate with twin detailed fish molds!
  for (let y = 89; y <= 120; y++) {
    const t = (y - 89) / 31;
    const x0 = Math.round(44 - t * 6), x1 = Math.round(120 + t * 6);
    for (let x = x0; x <= x1; x++) {
      if (rrect(x, y, x0, 89, x1, 120, 6) > 0) continue;
      const i = y * N + x;
      const stipple = (hash2(x, y) - 0.5) * 0.14;
      let lum = 0.56 - t * 0.14 + stipple;
      if (y < 92) lum -= 0.18;
      // Twin crisp lower taiyaki fish molds!
      const fL = inFish(x - 63, y - 105, 16, 10.5);
      const fR = inFish(x - 101, y - 105, 16, 10.5);
      if (fL.inside || fR.inside) {
        const d = fL.inside ? fL.depth : fR.depth;
        lum = d > 0.82 ? 0.90 : 0.08 + d * 0.30 + stipple * 0.5;
      }
      base[i] = pick(iron, lum, x, y, 0.45);
    }
  }

  // Selective hue-shifted outlines
  const staticBuf = new Uint32Array(N * N);
  for (let y = 24; y < N - 12; y++) {
    for (let x = 18; x < N - 18; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = outD;
      }
    }
  }
  for (let y = 136; y < N - 11; y++) {
    for (let x = 28; x < N - 28; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = outD;
    }
  }

  function drawSteam(baseX, phase, height, amp) {
    for (let s = 0; s <= 22; s++) {
      const u = s / 22;
      const life = (u + phase) % 1;
      const y = 100 - life * height;
      const x = baseX + Math.sin(life * Math.PI * 2.4 + baseX * 0.12) * amp * (0.4 + 0.6 * life);
      const r = Math.sin(life * Math.PI) * (3.6 - 1.1 * life);
      if (r < 0.7 || y < 14) continue;
      for (let yi = Math.round(y - r); yi <= Math.round(y + r); yi++) {
        for (let xi = Math.round(x - r); xi <= Math.round(x + r); xi++) {
          const d = Math.hypot(xi - x, yi - y) / r;
          if (d <= 0.90) {
            if (life > 0.78 && bayer(xi, yi) > (1 - life) * 5) continue;
            const l = 0.80 - d * 0.25 - (xi - x) * 0.08 - (yi - y) * 0.08;
            screen[yi * N + xi] = pick(steamR, l, xi, yi, 0.35);
          } else if (d < 1.15 && life < 0.72 && !screen[yi * N + xi]) {
            if (bayer(xi, yi) > 0.4) screen[yi * N + xi] = outS;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const shift = t / 48;
    const ph = shift * Math.PI * 2;
    screen.set(staticBuf);

    // 1) Glowing mint-green ready indicator lamp pulsing gently on front right apron!
    const lamp = 0.55 + 0.45 * Math.sin(ph);
    const lcx = 108, lcy = 133;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 4.8, dy / 3.8);
        if (d <= 1.0) {
          const l = clamp(0.65 - d * 0.35 + lamp * 0.42, 0.1, 0.99);
          screen[(lcy + dy) * N + lcx + dx] = pick(ledG, l, lcx + dx, lcy + dy, 0.25);
        } else if (d < 1.32) {
          screen[(lcy + dy) * N + lcx + dx] = outD;
        }
      }
    }
    if (lamp > 0.65) {
      screen[(lcy - 1) * N + lcx - 1] = ledG[4];
      screen[lcy * N + lcx] = ledG[3];
    }

    // 2) Twin aromatic warm white steam wisps curling upward from the hot fish molds!
    drawSteam(64, shift, 62, 6.2);
    drawSteam(100, (shift + 0.48) % 1, 66, 6.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_taiyaki_maker_hi;
},
function(){
const gymnastic_clubs_juggle_hi = (() => {
  // 新体操の華麗な二本クラブ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, d = 0.45) {
    const i = clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1);
    return r[i];
  }

  const R_WHITE = ramp("#5d4868", "#7d658a", "#9f87ad", "#bfb0cc", "#dbd2e6", "#ede8f5", "#f8f5fc", "#fffefe");
  const R_PINK = ramp("#691944", "#8e1f58", "#b72a6e", "#dd3b86", "#f258a0", "#ff7eb8", "#ffa9cf", "#ffd2e6", "#fff0f7");
  const R_GOLD = ramp("#6d3b14", "#9e5c1a", "#cf8724", "#f2b83e", "#ffda6e", "#fff3b8");
  const R_TRAIL = ramp("#9a79bd", "#c69be0", "#f5a4cf", "#ffd9ec");
  const OUT_DARK = hex("#361530");
  const OUT_MID = hex("#592248");
  const OUT_LIT = hex("#8a3966");
  const STAR_W = hex("#fffef2");
  const STAR_G = hex("#ffe066");
  const STAR_P = hex("#ff9cc8");
  const STAR_OUT = hex("#995220");

  // Club local radius profile along s in [-62, +62]: -62 is plump bulb head tip, +62 is knob handle tip
  function clubRadius(s) {
    if (s < -62 || s > 62) return -1;
    if (s < -14) {
      // Bulbous rounded club body peaking around s=-44
      const t = (s + 44) / 20;
      if (s < -44) {
        const u = (s + 44) / 18;
        if (Math.abs(u) >= 1) return -1;
        return 14.8 * Math.sqrt(1 - u * u);
      }
      // Smooth taper from bulb peak (-44) to waist (-14)
      const k = (s + 44) / 30;
      const smooth = k * k * (3 - 2 * k);
      return 14.8 * (1 - smooth) + 4.3 * smooth + Math.sin(k * Math.PI) * 1.1;
    }
    if (s < 46) {
      // Slender shaft gently tapering slightly then flaring toward knob
      const k = (s + 14) / 60;
      return 4.3 + Math.sin(k * Math.PI) * -0.4 + k * 0.9;
    }
    // Rounded end knob (center s=54, radius 7.6)
    const u = (s - 54) / 8;
    if (Math.abs(u) >= 1) return -1;
    return 7.6 * Math.sqrt(1 - u * u) + (s < 52 ? 1.5 * (1 - (s - 46) / 6) : 0);
  }

  // Approximate slope dr/ds for 3D normal tilting along the club profile
  function clubSlope(s) {
    const a = clubRadius(s - 0.8), b = clubRadius(s + 0.8);
    if (a < 0 || b < 0) return 0;
    return clamp((b - a) / 1.6, -1.6, 1.6);
  }

  const LUT_LEN = 250; // half-unit steps covering -62..62
  const rLUT = new Float32Array(LUT_LEN);
  const slLUT = new Float32Array(LUT_LEN);
  for (let i = 0; i < LUT_LEN; i++) {
    const s = -62 + i * 0.5;
    rLUT[i] = clubRadius(s);
    slLUT[i] = clubSlope(s);
  }
  function fastR(s) {
    const idx = Math.round((s + 62) * 2);
    return idx < 0 || idx >= LUT_LEN ? -1 : rLUT[idx];
  }
  function fastSl(s) {
    const idx = Math.round((s + 62) * 2);
    return idx < 0 || idx >= LUT_LEN ? 0 : slLUT[idx];
  }

  // Precompute subtle decorative orbit ring guide coordinates
  const ringPts = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    ringPts.push([
      Math.round(82 + Math.cos(a) * 58),
      Math.round(82 + Math.sin(a) * 54),
      i
    ]);
  }

  const clubTmp = new Uint32Array(N * N);
  const clubMask = new Uint8Array(N * N);

  function renderClub(cx, cy, ang, darkenOverlap, otherCx, otherCy, otherAng, castShadow) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const oca = Math.cos(otherAng), osa = Math.sin(otherAng);
    const maxR = 66;
    const x0 = Math.max(4, Math.floor(cx - maxR));
    const x1 = Math.min(N - 5, Math.ceil(cx + maxR));
    const y0 = Math.max(4, Math.floor(cy - maxR));
    const y1 = Math.min(N - 5, Math.ceil(cy + maxR));

    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        // s along club axis (0=center, -44=bulb head up, +54=knob down), t perpendicular
        const s = -dx * sa + dy * ca;
        if (s < -62 || s > 62) continue;
        const r = fastR(s);
        if (r <= 0.3) continue;
        const t = dx * ca + dy * sa;
        if (Math.abs(t) > r) continue;

        const u = t / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // Screen-space 3D normal combining radial cross-section + axial slope
        const sl = fastSl(s);
        const nx = u * ca - sl * sa * 0.42;
        const ny = u * sa + sl * ca * 0.42;
        const nl = Math.hypot(nx, ny, z) || 1;
        const Nx = nx / nl, Ny = ny / nl, Nz = z / nl;

        // Soft upper-left key light + warm bounce from lower-right
        const diff = Math.max(0, -0.48 * Nx - 0.56 * Ny + 0.67 * Nz);
        const spec = Math.pow(Math.max(0, -0.36 * Nx - 0.46 * Ny + 0.81 * Nz), 10);
        const rim = Math.max(0, 1 - Nz) * (0.25 + 0.75 * Math.max(0, 0.5 * Nx + 0.6 * Ny));

        let mat = R_WHITE;
        let isGold = false;
        // Painterly rhythmic club band pattern: pink bulb tip, gold pinstripe rings, diagonal pearl stripe, pink grip wrap
        if (s < -48) {
          mat = R_PINK;
        } else if (s >= -48 && s < -45.5) {
          mat = R_GOLD; isGold = true;
        } else if (s >= -45.5 && s < -34) {
          // Pearl white bulb mid-zone with delicate diagonal pink ribbon band
          const diag = (s + 39.5) * 0.35 + u * 3.8;
          mat = Math.abs(diag) < 1.3 ? R_PINK : R_WHITE;
        } else if (s >= -34 && s < -31.5) {
          mat = R_GOLD; isGold = true;
        } else if (s >= -31.5 && s < -22) {
          mat = R_PINK;
        } else if (s >= -22 && s < -19.5) {
          mat = R_GOLD; isGold = true;
        } else if (s >= -19.5 && s < 22) {
          // Slender pearl shaft with subtle pink spiral wrapping
          const spiral = ((s + 19.5) * 0.14 + u * 0.65) % 1;
          mat = spiral < 0.28 || (spiral > 0.92) ? R_PINK : R_WHITE;
        } else if (s >= 22 && s < 24.5) {
          mat = R_GOLD; isGold = true;
        } else if (s >= 24.5 && s < 48) {
          // Ribbed pink handle wrap with subtle grip grooves
          mat = R_PINK;
        } else {
          mat = R_WHITE;
        }

        let shade = (isGold ? 0.24 : 0.20) + 0.72 * diff + (isGold ? 0.38 : 0.34) * spec + 0.18 * rim;
        // Fine glossy longitudinal specular streak on club bulb & shaft
        if (u > -0.58 && u < -0.26 && s > -56 && s < 58 && !isGold) shade += 0.12 * Nz;
        // Ribbed grip texture along handle
        if (s >= 25 && s < 47) {
          shade += Math.sin((s - 25) * 2.1) * 0.055;
        }
        // Bulb end jewel tip glow
        if (s < -57) shade += 0.14;
        // Subtle ambient occlusion shadow on back club where front club crosses over it
        if (castShadow) {
          const odx = x - (otherCx + 2.5), ody = y - (otherCy + 3.5);
          const os = -odx * osa + ody * oca;
          const ot = odx * oca + ody * osa;
          const or = fastR(os);
          if (or > 0 && Math.abs(ot) < or + 4.5) {
            const k = clamp((or + 4.5 - Math.abs(ot)) / 5.5, 0, 1);
            shade -= 0.28 * k;
          }
        }
        if (darkenOverlap) shade -= 0.05;

        const i = row + x;
        clubMask[i] = 1;
        clubTmp[i] = pick(mat, shade, x, y, 0.45);
      }
    }

    // Selective hue-shifted outline around this club before compositing onto main buffer
    const ox0 = Math.max(3, x0 - 2), ox1 = Math.min(N - 4, x1 + 2);
    const oy0 = Math.max(3, y0 - 2), oy1 = Math.min(N - 4, y1 + 2);
    for (let y = oy0; y <= oy1; y++) {
      const row = y * N;
      for (let x = ox0; x <= ox1; x++) {
        const i = row + x;
        if (clubMask[i]) {
          buf[i] = clubTmp[i];
          mask[i] = 1;
          continue;
        }
        if (clubMask[i - 1] || clubMask[i + 1] || clubMask[i - N] || clubMask[i + N]) {
          buf[i] = (y > cy + 28 || x > cx + 22) ? OUT_DARK : (y < cy - 26 && x < cx) ? OUT_LIT : OUT_MID;
          mask[i] = 1;
        }
      }
    }
    // Clear temp slice
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      clubMask.fill(0, row + x0, row + x1 + 1);
      clubTmp.fill(0, row + x0, row + x1 + 1);
    }
  }

  function putPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    buf[y * N + x] = c;
  }

  function drawStar(cx, cy, r, core, tint, outline) {
    const ri = Math.round(r);
    if (ri < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    if (ri >= 4 && outline) {
      for (let i = -ri; i <= ri; i++) {
        putPx(cx + i, cy - 1, outline);
        putPx(cx + i, cy + 1, outline);
        putPx(cx - 1, cy + i, outline);
        putPx(cx + 1, cy + i, outline);
      }
      putPx(cx - ri - 1, cy, outline); putPx(cx + ri + 1, cy, outline);
      putPx(cx, cy - ri - 1, outline); putPx(cx, cy + ri + 1, outline);
      putPx(cx - 2, cy - 2, outline); putPx(cx + 2, cy - 2, outline);
      putPx(cx - 2, cy + 2, outline); putPx(cx + 2, cy + 2, outline);
    }
    for (let i = -ri; i <= ri; i++) {
      const c = Math.abs(i) < ri * 0.45 ? core : tint;
      putPx(cx + i, cy, c);
      putPx(cx, cy + i, c);
    }
    if (ri >= 4) {
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++)
          putPx(cx + dx, cy + dy, core);
    }
  }

  function drawRibbonArc(cx, cy, rx, ry, a0, a1, phase) {
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const a = a0 + (a1 - a0) * k;
      if (((i + Math.floor(phase * 12)) & 3) > 1) continue;
      const x = Math.round(cx + Math.cos(a) * rx);
      const y = Math.round(cy + Math.sin(a) * ry);
      const col = R_TRAIL[Math.min(R_TRAIL.length - 1, Math.floor((0.25 + 0.75 * Math.sin(k * Math.PI)) * R_TRAIL.length))];
      putPx(x, y, col);
      if (Math.sin(k * Math.PI) > 0.7 && (i & 1) === 0) putPx(x, y + 1, R_TRAIL[0]);
    }
  }

  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.fill(0);
    mask.fill(0);

    // Subtle floating motion dots & delicate arcs behind the clubs
    drawRibbonArc(82, 82, 62, 58, -Math.PI * 0.92, -Math.PI * 0.56, t / 48);
    drawRibbonArc(82, 82, 62, 58, Math.PI * 0.14, Math.PI * 0.48, t / 48);
    drawRibbonArc(82, 82, 52, 48, Math.PI * 0.65, Math.PI * 0.95, -t / 48);
    for (let i = 0; i < ringPts.length; i += 4) {
      const p = ringPts[(i + Math.floor(t / 2)) & 63];
      if (((i + t) % 8) < 2) putPx(p[0], p[1], i % 8 === 0 ? R_TRAIL[2] : R_TRAIL[1]);
    }

    // Rhythmic bounce and graceful crossed twirl (frame 0 shows crisp iconic crossed X!)
    const bounce = -Math.abs(Math.sin(ph)) * 5.5 + 2.5;
    // Left club starts tilted with bulb pointing up-left, right club bulb pointing up-right!
    const ang1 = 0.66 + Math.sin(ph) * 0.42 - (t === 0 ? 0 : Math.sin(ph * 2) * 0.08);
    const ang2 = -0.66 - Math.sin(ph + 0.5) * 0.42 + (t === 0 ? 0 : Math.sin(ph * 2 + 0.4) * 0.08);
    // Gentle counter-sway juggling arc (keeping all pixels comfortably within 8..155)
    const c1x = 80 - Math.sin(ph) * 4.5;
    const c1y = 83 + bounce - Math.sin(ph * 2) * 3.5;
    const c2x = 84 + Math.sin(ph) * 4.5;
    const c2y = 83 + (-Math.abs(Math.sin(ph + 0.6)) * 5.5 + 2.5) + Math.sin(ph * 2) * 3.5;

    // Back club (right-leaning) rendered first with subtle overlap shadow cast by front club
    renderClub(c2x, c2y, ang2, true, c1x, c1y, ang1, true);
    // Front club (left-leaning) rendered cleanly on top
    renderClub(c1x, c1y, ang1, false, c2x, c2y, ang2, false);

    // Sparkling stars orbiting the juggle
    const s1 = pulse(t, 0, 6, 16, 26) * 1.0 + pulse(t, 36, 42, 46, 48) * 0.6;
    const s2 = pulse(t, 12, 18, 28, 38);
    const s3 = pulse(t, 24, 30, 40, 47);
    const s4 = pulse(t, 4, 12, 22, 32);
    if (s1 > 0.15) drawStar(26, 36 + Math.sin(ph) * 3, 2 + s1 * 7, STAR_W, STAR_G, STAR_OUT);
    if (s2 > 0.15) drawStar(136, 34 - Math.sin(ph) * 3, 2 + s2 * 7, STAR_W, STAR_G, STAR_OUT);
    if (s3 > 0.15) drawStar(134, 126 + Math.cos(ph) * 3, 2 + s3 * 6, STAR_W, STAR_P, OUT_LIT);
    if (s4 > 0.15) drawStar(29, 124 - Math.cos(ph) * 3, 1.5 + s4 * 5, STAR_W, STAR_P, OUT_LIT);
    // Crisp tiny ambient glints
    drawStar(82, 24 + Math.sin(ph) * 2, 1 + 2.5 * Math.max(0, Math.sin(ph * 2)), STAR_W, STAR_G, null);
    drawStar(82, 140 - Math.sin(ph) * 2, 1 + 2.0 * Math.max(0, Math.cos(ph * 2)), STAR_W, STAR_P, null);

    // Add a delicate subtle bottom bounce shadow glint
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gymnastic_clubs_juggle_hi;
}
]);
