window.pixelBatch("8811-hi",[
function(){
const food_shrimp_gratin_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_DISH = makeRamp(["#718099", "#9cb0c4", "#c2cfde", "#e0e8f0", "#f4f7fb", "#ffffff"]);
  const R_CHEESE = makeRamp(["#471c0a", "#783412", "#b0581b", "#e08c28", "#f7be4a", "#ffe382", "#fff6c7"]);
  const R_SHRIMP = makeRamp(["#6b1614", "#a82d20", "#db4f35", "#f57c58", "#ffb396", "#ffe3d4"]);
  const R_MAC = makeRamp(["#9c8052", "#cfb07a", "#eed7a6", "#faf0d0"]);
  const C_TOAST = hex("#8a471f");
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit, castOnBase) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        } else if (castOnBase && base[i] && (mask[i - N * 2 - 1] || mask[i - N * 2])) {
          const c = base[i];
          base[i] = pack((c & 255) * 0.72 | 0, ((c >> 8) & 255) * 0.72 | 0, ((c >> 16) & 255) * 0.76 | 0);
        }
      }
    }
  }

  // Ground shadow
  for (let y = 132; y <= 150; y++) {
    for (let x = 22; x <= 142; x++) {
      const u = (x - 82) / 56, v = (y - 141) / 7.8;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Ear loop handles left & right of gratin dish
  const eMask = new Uint8Array(N * N);
  const eBuf = new Uint32Array(N * N);
  for (const [hx, lit] of [[24, 0.78], [140, 0.52]]) {
    for (let y = 84; y <= 112; y++) {
      for (let x = hx - 12; x <= hx + 12; x++) {
        const u = (x - hx) / 11.2, v = (y - 98) / 8.2;
        const d = u * u + v * v;
        if (d <= 1 && d >= 0.30) {
          eMask[y * N + x] = 1;
          eBuf[y * N + x] = pick(R_DISH, lit - 0.24 * v - 0.16 * u, x, y, 0.04);
        }
      }
    }
  }
  stampLayer(eMask, eBuf, hex("#718099"), hex("#30384f"), 100, false);

  // Fluted oval white porcelain gratin baking dish + broiled cheese crust
  const dMask = new Uint8Array(N * N);
  const dBuf = new Uint32Array(N * N);
  for (let y = 92; y <= 138; y++) {
    const t = (y - 92) / 46;
    const hw = 54.0 - t * 7.8;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const arch = Math.cos(((x - 82) / hw) * 1.45) * 6.5;
      if (y > 132 + arch) continue;
      const i = y * N + x;
      dMask[i] = 1;
      const nx = (x - 82) / hw;
      // Classic fluted vertical porcelain ridges wrapping around the curve
      const flute = Math.sin(Math.asin(clamp(nx, -0.99, 0.99)) * 18) * 0.14;
      let l = 0.56 - 0.28 * nx - 0.16 * t + flute;
      if (t > 0.85) l -= 0.14;
      dBuf[i] = pick(R_DISH, l, x, y, 0.05);
    }
  }

  for (let y = 66; y <= 122; y++) {
    for (let x = 25; x <= 139; x++) {
      const u = (x - 82) / 55.0, v = (y - 93) / 25.5;
      const d = u * u + v * v;
      if (d > 1) continue;
      const i = y * N + x;
      dMask[i] = 1;
      if (d > 0.80) {
        // Thick porcelain rim with tiny oven-baked crust flecks
        const fleck = hash(x, y) > 0.94 && d < 0.90;
        dBuf[i] = fleck ? C_TOAST : pick(R_DISH, 0.84 - 0.22 * v - 0.14 * u, x, y, 0.04);
      } else {
        // Blistered golden broiled cheese crust with rich toasted edges
        const n1 = noise(x * 0.14, y * 0.14);
        const n2 = noise(x * 0.30 + 7, y * 0.30 - 3);
        const bub = Math.sin(n1 * 9.0) * 0.16 + (n2 - 0.5) * 0.28;
        let l = 0.62 - 0.18 * u - 0.18 * v + bub;
        if (d > 0.62) l -= (d - 0.62) * 1.45;
        if (n1 > 0.72 && n2 > 0.65 && d < 0.62) l -= 0.34;
        dBuf[i] = pick(R_CHEESE, l, x, y, 0.07);
      }
    }
  }
  stampLayer(dMask, dBuf, hex("#718099"), hex("#30384f"), 108, false);

  // Peeking macaroni elbows & plump coral-red curled shrimp
  const tMask = new Uint8Array(N * N);
  const tBuf = new Uint32Array(N * N);
  for (const [mx, my, ang] of [[50, 96, -0.45], [108, 101, 0.42], [79, 108, -0.15]]) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = my - 8; y <= my + 8; y++) {
      for (let x = mx - 13; x <= mx + 13; x++) {
        const dx = x - mx, dy = y - my;
        const u = (dx * ca + dy * sa) / 10.5, v = (dy * ca - dx * sa) / 5.4;
        const d = u * u + v * v;
        if (d <= 1) {
          tMask[y * N + x] = 1;
          if (Math.abs(v) < 0.22 && Math.abs(u) < 0.42) {
            tBuf[y * N + x] = hex("#783412");
          } else {
            tBuf[y * N + x] = pick(R_MAC, 0.68 - 0.32 * v - 0.16 * u, x, y, 0.04);
          }
        }
      }
    }
  }

  function addShrimp(cx, cy, ang, flip) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = cy - 14; y <= cy + 14; y++) {
      for (let x = cx - 19; x <= cx + 19; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / 15.0;
        const v = (dy * ca - dx * sa) / 9.2;
        if (u * u + v * v > 1) continue;
        // Curled C-shape hollow
        if (u > -0.25 && u < 0.42 && v > 0.24) continue;
        tMask[y * N + x] = 1;
        const band = Math.sin((u * flip + 0.2) * 9.5);
        let l = 0.56 - 0.24 * u - 0.28 * v;
        if (band > 0.38) l += 0.28;
        else if (band < -0.55) l -= 0.14;
        tBuf[y * N + x] = pick(R_SHRIMP, l, x, y, 0.04);
      }
    }
    // Cute fanned shrimp tail tip
    const tx = cx + (flip > 0 ? 13 : -13), ty = cy + 2;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dy) <= Math.abs(dx) * 1.4 + 1 && dx * flip >= -1) {
        tMask[(ty + dy) * N + (tx + dx)] = 1;
        tBuf[(ty + dy) * N + (tx + dx)] = pick(R_SHRIMP, dy < 0 ? 0.45 : 0.18, tx + dx, ty + dy, 0.04);
      }
    }
  }
  addShrimp(64, 83, -0.32, 1);
  addShrimp(97, 86, 0.34, -1);

  // Fresh green parsley sprig center
  const sprig = [[82, 92, 5.2, 3.0, -0.5], [85, 89, 4.6, 2.8, 0.35], [78, 89, 4.5, 2.6, -0.2], [82, 85, 4.0, 2.4, 0.1]];
  for (const [cx, cy, rx, ry, a] of sprig) {
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -6; dx <= 6; dx++) {
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      if (u * u + v * v <= 1) {
        tMask[(cy + dy) * N + (cx + dx)] = 1;
        tBuf[(cy + dy) * N + (cx + dx)] = (dy < -1) ? hex("#86db65") : (dy < 1 ? hex("#449c3a") : hex("#205224"));
      }
    }
  }
  stampLayer(tMask, tBuf, hex("#5c2014"), hex("#2e0f0e"), 94, true);

  const C_BUB_EDGE = hex("#783412");
  const C_BUB_MID = hex("#ffe082");
  const C_BUB_HI = hex("#ffffff");
  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const mist = new Uint8Array(N * N);

  function drawBubble(cx, cy, stage) {
    if (stage === 0) return;
    if (stage === 1) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        out[(cy + dy) * N + (cx + dx)] = dx + dy < 0 ? C_BUB_MID : C_BUB_EDGE;
      }
    } else if (stage === 2) {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 10.5) continue;
        if (d > 5.8) out[(cy + dy) * N + (cx + dx)] = C_BUB_EDGE;
        else out[(cy + dy) * N + (cx + dx)] = dx + dy < -1 ? C_BUB_HI : C_BUB_MID;
      }
    } else {
      for (const [dx, dy] of [[-3, -2], [-1, -3], [2, -2], [3, 1], [1, 3], [-2, 2]]) {
        out[(cy + dy) * N + (cx + dx)] = dy < 0 ? C_BUB_MID : C_BUB_EDGE;
      }
    }
  }
  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.1 + life * 2.1);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.1) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }

  const seq = [0, 0, 1, 2, 2, 3, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    // Simmering bubbling cheese blisters
    drawBubble(48, 82, seq[f % 16]);
    drawBubble(85, 74, seq[(f + 6) % 16]);
    drawBubble(116, 90, seq[(f + 11) % 16]);
    drawBubble(64, 105, seq[(f + 3) % 16]);

    mist.fill(0);
    drawSteam(50, 62, 34, f, 0);
    drawSteam(82, 58, 36, f, 2.2);
    drawSteam(114, 63, 33, f, 4.1);
    flushMist();

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_shrimp_gratin_hi;
},
function(){
const food_beef_stew_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_POT = makeRamp(["#2e0d15", "#541824", "#852635", "#b84049", "#e06d6c", "#f5a6a2"]);
  const R_RIM = makeRamp(["#9e8c7e", "#c9bab0", "#ede3d9", "#fff9f0"]);
  const R_STEW = makeRamp(["#1a0a08", "#2e130e", "#4d2116", "#733420", "#9c4d30", "#bd6840"]);
  const R_BEEF = makeRamp(["#1f0b09", "#3b1711", "#61291c", "#8c422c", "#b56242"]);
  const R_CAR = makeRamp(["#8c2e0f", "#c74e18", "#f07e2e", "#ffb25c", "#ffd68f"]);
  const R_POTATO = makeRamp(["#9e7334", "#cfa054", "#edd086", "#fff0be"]);
  const R_BROC = makeRamp(["#14381d", "#26612f", "#469442", "#78c95d", "#b4e88e"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        }
      }
    }
  }

  // Contact shadow
  for (let y = 135; y <= 151; y++) {
    for (let x = 28; x <= 136; x++) {
      const u = (x - 82) / 51, v = (y - 143) / 6.8;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Cast-iron cocotte side ear handles
  const hMask = new Uint8Array(N * N);
  const hBuf = new Uint32Array(N * N);
  for (const [hx, lit] of [[28, 0.72], [136, 0.44]]) {
    for (let y = 84; y <= 104; y++) {
      for (let x = hx - 12; x <= hx + 12; x++) {
        const u = (x - hx) / 11.2, v = (y - 94) / 6.8;
        if (u * u + v * v <= 1) {
          hMask[y * N + x] = 1;
          hBuf[y * N + x] = pick(R_POT, lit - 0.34 * v - 0.14 * u, x, y, 0.04);
        }
      }
    }
  }
  stampLayer(hMask, hBuf, hex("#591d28"), hex("#210910"), 95);

  // Burgundy enameled casserole pot body & rim
  const pMask = new Uint8Array(N * N);
  const pBuf = new Uint32Array(N * N);
  for (let y = 80; y <= 141; y++) {
    const t = (y - 80) / 61;
    const hw = 51.0 - Math.pow(t, 2.3) * 7.5;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const arch = Math.cos(((x - 82) / hw) * 1.45) * 6.0;
      if (y > 135 + arch) continue;
      const i = y * N + x;
      pMask[i] = 1;
      const nx = (x - 82) / hw;
      let l = 0.48 - 0.32 * nx - 0.14 * t;
      // Sleek curved enamel specular reflection on left cheek
      if (nx > -0.70 && nx < -0.46 && t > 0.18 && t < 0.80) l += 0.40;
      else if (nx > -0.41 && nx < -0.35 && t > 0.24 && t < 0.72) l += 0.22;
      // Raised cast-iron molding line near upper third
      if (y === 94 || y === 95) l += 0.20;
      else if (y === 96 || y === 97) l -= 0.18;
      if (t > 0.86) l -= 0.14;
      pBuf[i] = pick(R_POT, l, x, y, 0.04);
    }
  }
  // Enameled rim + rich velvety dark demi-glace surface
  for (let y = 55; y <= 106; y++) {
    for (let x = 28; x <= 136; x++) {
      const u = (x - 82) / 51.5, v = (y - 80.5) / 23.8;
      const d = u * u + v * v;
      if (d > 1) continue;
      const i = y * N + x;
      pMask[i] = 1;
      if (d > 0.84) {
        pBuf[i] = pick(R_RIM, 0.74 - 0.26 * v - 0.18 * u, x, y, 0.03);
      } else if (d > 0.75) {
        pBuf[i] = R_STEW[0];
      } else {
        const swirl = (noise(x * 0.09, y * 0.14) - 0.5) * 0.22;
        const l = 0.52 - 0.24 * d - 0.16 * u - 0.14 * v + swirl;
        pBuf[i] = pick(R_STEW, l, x, y, 0.06);
      }
    }
  }
  stampLayer(pMask, pBuf, hex("#6b4f48"), hex("#1c070c"), 102);

  // Hearty chunks floating in velvety demi-glace
  const cMask = new Uint8Array(N * N);
  const cBuf = new Uint32Array(N * N);

  function addBeef(cx, cy, rx, ry, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - rx - 4); y <= Math.ceil(cy + rx + 4); y++) {
      for (let x = Math.floor(cx - rx - 4); x <= Math.ceil(cx + rx + 4); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const wob = (noise(x * 0.20, y * 0.20) - 0.5) * 0.24;
        if (u * u + v * v + wob <= 1) {
          cMask[y * N + x] = 1;
          const fiber = Math.sin((dx * ca + dy * sa) * 0.7) * 0.12;
          cBuf[y * N + x] = pick(R_BEEF, 0.54 - 0.26 * u - 0.28 * v + fiber, x, y, 0.05);
        }
      }
    }
  }
  function addEllChunk(cx, cy, rx, ry, ramp, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - rx - 3); y <= Math.ceil(cy + rx + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          cMask[y * N + x] = 1;
          cBuf[y * N + x] = pick(ramp, 0.64 - 0.28 * u - 0.30 * v, x, y, 0.04);
        }
      }
    }
  }
  addBeef(64, 78, 15.2, 10.6, -0.22);
  addBeef(102, 83, 13.5, 9.4, 0.24);
  addEllChunk(84, 70, 9.2, 6.8, R_CAR, 0.1);
  addEllChunk(53, 88, 8.6, 6.2, R_CAR, -0.35);
  addEllChunk(82, 89, 10.2, 6.8, R_POTATO, 0.18);

  // Lush broccoli floret tucked right-back
  for (const [bx, by, br] of [[107, 70, 6.8], [114, 73, 5.8], [102, 75, 5.4], [110, 65, 5.2], [116, 68, 4.6]]) {
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      const u = dx / br, v = dy / (br * 0.85);
      const bump = (hash(bx + dx, by + dy) - 0.5) * 0.26;
      if (u * u + v * v <= 1) {
        cMask[(by + dy) * N + (bx + dx)] = 1;
        cBuf[(by + dy) * N + (bx + dx)] = pick(R_BROC, 0.56 - 0.25 * u - 0.30 * v + bump, bx + dx, by + dy, 0.05);
      }
    }
  }
  stampLayer(cMask, cBuf, hex("#361510"), hex("#1a0808"), 86);

  // Elegant heavy-cream swirl gracefully floating on the surface
  const creamCoords = [];
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const ang = t * Math.PI * 2.15 - 0.6;
    const rad = 4.0 + t * 23.5;
    const cx = 77 + Math.cos(ang) * rad * 1.18;
    const cy = 81 + Math.sin(ang) * rad * 0.45;
    const r = 1.9 - t * 0.55;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= r * r + 0.35) {
        const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
        if (ix > 40 && ix < 120 && iy > 62 && iy < 98) {
          base[iy * N + ix] = dy > 0 ? hex("#dcd1c3") : hex("#ffffff");
        }
      }
    }
    if (i % 2 === 0) creamCoords.push([Math.round(cx), Math.round(cy)]);
  }

  const C_SIM_RIM = hex("#d47b52");
  const C_SIM_HI = hex("#ffe8bf");
  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const mist = new Uint8Array(N * N);

  function drawSimmer(cx, cy, st) {
    if (st === 0) return;
    if (st === 1) {
      out[cy * N + cx] = C_SIM_RIM;
      out[cy * N + cx + 1] = C_SIM_RIM;
    } else if (st === 2) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 5) continue;
        out[(cy + dy) * N + (cx + dx)] = d > 2.2 ? C_SIM_RIM : (dx + dy < 0 ? C_SIM_HI : C_SIM_RIM);
      }
    } else {
      for (const [dx, dy] of [[-2, -1], [0, -2], [2, -1], [1, 2], [-2, 1]]) {
        out[(cy + dy) * N + (cx + dx)] = C_SIM_RIM;
      }
    }
  }
  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.18 - f * Math.PI / 24 + phase) * (4.3 + life * 2.2);
      const rad = (1.7 + Math.sin(life * Math.PI) * 3.2) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }

  const seq = [0, 0, 1, 2, 2, 1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    // Traveling sparkle highlight along heavy cream swirl
    const hiIdx = Math.floor((f / 48) * creamCoords.length);
    for (let k = 0; k < 6; k++) {
      const p = creamCoords[(hiIdx + k) % creamCoords.length];
      out[p[1] * N + p[0]] = C_SIM_HI;
      out[(p[1] - 1) * N + p[0]] = hex("#ffffff");
    }

    drawSimmer(49, 76, seq[f % 16]);
    drawSimmer(95, 95, seq[(f + 8) % 16]);
    drawSimmer(68, 92, seq[(f + 12) % 16]);

    mist.fill(0);
    drawSteam(52, 57, 36, f, 0);
    drawSteam(82, 52, 38, f, 2.2);
    drawSteam(112, 58, 35, f, 4.1);
    flushMist();

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_beef_stew_hi;
},
function(){
const food_minestrone_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_BOWL = makeRamp(["#738298", "#9cb0c4", "#c2cfde", "#e0e8f0", "#f4f7fb", "#ffffff"]);
  const R_STRIPE = makeRamp(["#6e281b", "#a8442c", "#d96948", "#f08f6e"]);
  const R_SOUP = makeRamp(["#591112", "#8f1c18", "#c43020", "#e6522e", "#f77d48", "#ffad73"]);
  const R_WOOD = makeRamp(["#3e2313", "#693c22", "#9c623a", "#cc8f5c", "#ebba88"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        }
      }
    }
  }

  // Ground shadow
  for (let y = 136; y <= 151; y++) {
    for (let x = 36; x <= 128; x++) {
      const u = (x - 82) / 42, v = (y - 143) / 6.6;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Charming wooden soup spoon leaning behind bowl right edge
  const spMask = new Uint8Array(N * N);
  const spBuf = new Uint32Array(N * N);
  const x0 = 100, y0 = 76, x1 = 138, y1 = 29;
  const dxS = x1 - x0, dyS = y1 - y0, len2 = dxS * dxS + dyS * dyS;
  for (let y = 22; y <= 84; y++) {
    for (let x = 94; x <= 146; x++) {
      const t = clamp(((x - x0) * dxS + (y - y0) * dyS) / len2, 0, 1);
      const px = x0 + t * dxS, py = y0 + t * dyS;
      const dist = Math.hypot(x - px, y - py);
      const r = t > 0.88 ? 4.8 : 3.2 + t * 1.4;
      if (dist <= r) {
        spMask[y * N + x] = 1;
        const grain = Math.sin(t * 28 + noise(x * 0.25, y * 0.25) * 3.0) * 0.12;
        const side = ((x - px) * dyS - (y - py) * dxS) / Math.sqrt(len2);
        spBuf[y * N + x] = pick(R_WOOD, 0.58 - (side / r) * 0.34 + grain, x, y, 0.04);
      }
    }
  }
  stampLayer(spMask, spBuf, hex("#5c361e"), hex("#2e180e"), 56);

  // Footed ceramic white soup bowl with terracotta painted stripe
  const bMask = new Uint8Array(N * N);
  const bBuf = new Uint32Array(N * N);
  // Foot ring
  for (let y = 128; y <= 143; y++) {
    const t = (y - 128) / 15;
    const hw = 27.5 + t * 1.4;
    for (let x = Math.round(80 - hw); x <= Math.round(80 + hw); x++) {
      const arch = Math.cos(((x - 80) / hw) * 1.35) * 3.2;
      if (y > 140 + arch) continue;
      bMask[y * N + x] = 1;
      bBuf[y * N + x] = pick(R_BOWL, 0.52 - 0.30 * ((x - 80) / hw) - (1 - t) * 0.18, x, y, 0.04);
    }
  }
  // Rounded bowl body
  for (let y = 72; y <= 134; y++) {
    const t = (y - 72) / 62;
    const hw = 58.0 * Math.sqrt(Math.max(0.24, 1 - Math.pow(t, 2.0) * 0.78));
    for (let x = Math.round(80 - hw); x <= Math.round(80 + hw); x++) {
      const arch = Math.cos(((x - 80) / hw) * 1.45) * 5.0;
      if (y > 128 + arch) continue;
      const i = y * N + x;
      bMask[i] = 1;
      const nx = (x - 80) / hw;
      const stripeY = 98 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 10.5;
      if (Math.abs(y - stripeY) < 3.0) {
        bBuf[i] = pick(R_STRIPE, 0.58 - 0.32 * nx, x, y, 0.04);
        continue;
      }
      let l = 0.56 - 0.34 * nx - 0.12 * t;
      if (nx > -0.70 && nx < -0.48 && t > 0.2 && t < 0.75) l += 0.28;
      bBuf[i] = pick(R_BOWL, l, x, y, 0.04);
    }
  }
  // Rich ruby-red tomato soup surface ellipse
  for (let y = 49; y <= 100; y++) {
    for (let x = 20; x <= 140; x++) {
      const u = (x - 80) / 58.0, v = (y - 74.5) / 23.6;
      const d = u * u + v * v;
      if (d > 1) continue;
      const i = y * N + x;
      bMask[i] = 1;
      if (d > 0.84) bBuf[i] = pick(R_BOWL, 0.86 - 0.22 * v - 0.16 * u, x, y, 0.03);
      else if (d > 0.74) bBuf[i] = pick(R_SOUP, 0.24 - 0.12 * v, x, y, 0.04);
      else {
        const swirl = (noise(x * 0.09, y * 0.14) - 0.5) * 0.24;
        bBuf[i] = pick(R_SOUP, 0.58 - 0.22 * d - 0.14 * u - 0.16 * v + swirl, x, y, 0.06);
      }
    }
  }
  stampLayer(bMask, bBuf, hex("#75849c"), hex("#30384f"), 102);

  // Dynamic bobbing colorful minestrone veggies, beans, macaroni & parsley
  const C_OUT = hex("#3d1212");
  const C_BEAN_W = hex("#fffaf0");
  const C_BEAN_M = hex("#ebe0ca");
  const C_BEAN_S = hex("#c7b79c");
  const C_CAR_L = hex("#ffba70");
  const C_CAR_M = hex("#ed782a");
  const C_CAR_D = hex("#b54016");
  const C_ZUC_L = hex("#a4e675");
  const C_ZUC_M = hex("#4ca642");
  const C_ZUC_D = hex("#235c28");
  const C_PAS_L = hex("#fff0bd");
  const C_PAS_M = hex("#f0cb73");
  const C_PAS_D = hex("#bd8e3c");
  const C_OIL_W = hex("#fff6cc");
  const C_OIL_O = hex("#ffae6e");

  function drawBean(cx, cy) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = (dx / 4.8) ** 2 + (dy / 3.1) ** 2;
      if (d > 1.35) continue;
      const i = (cy + dy) * N + (cx + dx);
      if (d > 1.0) out[i] = C_OUT;
      else out[i] = dx + dy < -1 ? C_BEAN_W : (dx + dy > 1.5 ? C_BEAN_S : C_BEAN_M);
    }
  }
  function drawCube(cx, cy, cL, cM, cD) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const i = (cy + dy) * N + (cx + dx);
      if (Math.abs(dx) === 3 || Math.abs(dy) === 3) {
        if (Math.abs(dx) + Math.abs(dy) < 6) out[i] = C_OUT;
      } else {
        out[i] = dy === -2 ? cL : (dx === 2 || dy === 2 ? cD : cM);
      }
    }
  }
  function drawElbow(cx, cy) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = (dx / 4.6) ** 2 + (dy / 3.0) ** 2;
      if (d > 1.35) continue;
      const i = (cy + dy) * N + (cx + dx);
      if (d > 1.0) out[i] = C_OUT;
      else if (d < 0.22) out[i] = C_OUT;
      else out[i] = dy < 0 ? C_PAS_L : (dx > 1 ? C_PAS_D : C_PAS_M);
    }
  }
  function drawParsley(cx, cy) {
    for (const [dx, dy, c] of [
      [-1, 0, C_ZUC_D], [0, 0, C_ZUC_M], [1, 0, C_ZUC_M], [2, 0, C_ZUC_D],
      [0, -1, C_ZUC_L], [1, -1, C_ZUC_L], [-1, 1, C_ZUC_D], [1, 1, C_ZUC_D]
    ]) out[(cy + dy) * N + (cx + dx)] = c;
  }

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.1 + life * 2.1);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.0) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    const b1 = Math.round(Math.sin(f * Math.PI / 24) * 1.2);
    const b2 = Math.round(Math.sin(f * Math.PI / 24 + 2.1) * 1.2);
    const b3 = Math.round(Math.sin(f * Math.PI / 24 + 4.2) * 1.2);

    drawBean(51, 72 + b1);
    drawBean(99, 82 + b2);
    drawBean(68, 84 + b3);
    drawCube(70, 62 + b2, C_CAR_L, C_CAR_M, C_CAR_D);
    drawCube(111, 73 + b3, C_CAR_L, C_CAR_M, C_CAR_D);
    drawCube(45, 81 + b1, C_CAR_L, C_CAR_M, C_CAR_D);
    drawCube(58, 79 + b3, C_ZUC_L, C_ZUC_M, C_ZUC_D);
    drawCube(89, 64 + b1, C_ZUC_L, C_ZUC_M, C_ZUC_D);
    drawCube(106, 80 + b2, C_ZUC_L, C_ZUC_M, C_ZUC_D);
    drawElbow(82, 79 + b2);
    drawElbow(63, 68 + b1);
    drawElbow(97, 69 + b3);
    drawParsley(74, 72 + b1);
    drawParsley(91, 76 + b3);
    drawParsley(79, 61 + b2);

    const p = f % 24;
    for (const [ox, oy, cond] of [[42, 69, p < 12], [75, 87, p >= 8 && p < 20], [116, 78, p >= 14]]) {
      out[oy * N + ox] = cond ? C_OIL_W : C_OIL_O;
      out[oy * N + ox + 1] = C_OIL_O;
    }

    mist.fill(0);
    drawSteam(50, 56, 35, f, 0);
    drawSteam(78, 51, 36, f, 2.2);
    drawSteam(106, 56, 33, f, 4.1);
    flushMist();

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_minestrone_hi;
},
function(){
const food_anpan_sesame_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_GLAZE = makeRamp(["#4a1d0b", "#8a3e16", "#c77126", "#eb9f44", "#ffc96b", "#ffebb0"]);
  const R_SKIRT = makeRamp(["#a67032", "#d49b4e", "#f0c578", "#fce4ad"]);
  const R_BEAN = makeRamp(["#2b0e19", "#4f1c2e", "#782f44"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");
  const C_OL_T = hex("#6b3216");
  const C_OL_B = hex("#36150d");
  const C_SEED_D = hex("#100c18");
  const C_SEED_M = hex("#292136");
  const C_SEED_H = hex("#a89cb5");

  const ground = new Uint32Array(N * N);
  for (let y = 132; y <= 150; y++) {
    for (let x = 20; x <= 144; x++) {
      const u = (x - 82) / 58, v = (y - 141) / 7.8;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) ground[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) ground[y * N + x] = C_SHAD_M;
      }
    }
  }
  // Tiny bakery crumbs beside shadow
  for (const [cx, cy, c] of [[34, 143, R_GLAZE[6]], [36, 144, R_GLAZE[3]], [128, 141, R_SKIRT[4]], [130, 142, R_GLAZE[3]]]) {
    ground[cy * N + cx] = c;
    ground[cy * N + cx + 1] = c;
  }

  // Pre-bake 7 smooth vertical breathing bounce states
  function buildState(sq) {
    const u32 = new Uint32Array(ground);
    const mask = new Uint8Array(N * N);
    const buf = new Uint32Array(N * N);
    const rx = 59.5 + sq * 2.1;
    const ry = 42.0 - sq * 1.8;
    const cy = 96 + sq * 1.4;

    for (let y = 44; y <= 146; y++) {
      for (let x = 16; x <= 148; x++) {
        // Lower pale baked golden waist ring
        const uS = (x - 82) / (rx * 0.98);
        const vS = (y - (cy + 13)) / (ry * 0.66);
        const dS = uS * uS + vS * vS;
        if (dS <= 1) {
          const i = y * N + x;
          mask[i] = 1;
          const pore = (noise(x * 0.35, y * 0.35) - 0.5) * 0.14;
          buf[i] = pick(R_SKIRT, 0.62 - 0.30 * uS - 0.24 * vS + pore, x, y, 0.05);
        }
        // Main plump glossy chestnut-golden dome
        const u = (x - 82) / rx;
        const v = (y - (cy - 2)) / ry;
        const d = u * u + v * v;
        if (d <= 1 && v <= 0.60) {
          const i = y * N + x;
          mask[i] = 1;
          const z = Math.sqrt(Math.max(0, 1 - d));
          const pore = (noise(x * 0.28, y * 0.28) - 0.5) * 0.08;
          // Soft golden-chestnut dome with subtle pressed dimple
          let l = 0.24 + 0.72 * Math.max(0, -0.42 * u - 0.50 * v + 0.72 * z) + pore;
          const dist = Math.hypot(u, v);
          if (u > -0.68 && u < -0.22 && v > -0.68 && v < -0.20 && Math.abs(dist - 0.60) < 0.13) {
            l += 0.22;
          }
          if (v > 0.42) l -= (v - 0.42) * 0.65;

          const du = (x - 82) / 21.5;
          const dv = (y - (cy - 16)) / 11.4;
          const dd = du * du + dv * dv;
          if (dd < 1.15) {
            l -= (1.15 - dd) * 0.42;
          }
          if (dd < 0.50) {
            buf[i] = pick(R_BEAN, 0.46 - 0.28 * dv - 0.16 * du, x, y, 0.04);
          } else {
            buf[i] = pick(R_GLAZE, l, x, y, 0.05);
          }
        }
      }
    }

    // Crisp glossy bakery glaze highlight spot
    for (let dy = -2; dy <= 2; dy++) for (let dx = -4; dx <= 4; dx++) {
      if ((dx / 4) ** 2 + (dy / 2.2) ** 2 <= 1) {
        const px = 50 + dx, py = Math.round(cy - 21 + dy);
        if (mask[py * N + px]) buf[py * N + px] = (dx < 1 && dy < 1) ? hex("#ffffff") : hex("#fff4d1");
      }
    }

    // Clearly spaced glossy black sesame seeds nestled inside dimple
    const seeds = [
      [-11, -18, -0.45], [-2, -21, 0.25], [8, -19, -0.35],
      [-7, -14, 0.50], [3, -15, -0.20], [12, -13, 0.40],
      [-1, -11, 0.15], [-10, -11, -0.25]
    ];
    for (const [ox, oy, ang] of seeds) {
      const sx = 82 + ox, sy = Math.round(cy + oy);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
        const u = (dx * ca + dy * sa) / 3.2, v = (dy * ca - dx * sa) / 1.7;
        if (u * u + v * v <= 1) {
          const i = (sy + dy) * N + (sx + dx);
          if (mask[i]) buf[i] = (u < -0.15 && v < -0.15) ? C_SEED_H : (v < 0.25 ? C_SEED_M : C_SEED_D);
        }
      }
    }

    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { u32[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          u32[i] = y > cy + 12 ? C_OL_B : C_OL_T;
        }
      }
    }
    return u32;
  }

  const states = [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map(buildState);

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_GL_W = hex("#ffffff");
  const C_GL_Y = hex("#fff0a8");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.1 + life * 2.1);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.0) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_GL_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_GL_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const wave = Math.sin(f * Math.PI / 12);
    const sIdx = clamp(Math.round((wave + 1) * 3), 0, 6);
    out.set(states[sIdx]);

    mist.fill(0);
    drawSteam(55, 50, 32, f, 0);
    drawSteam(82, 46, 30, f, 2.2);
    drawSteam(110, 52, 31, f, 4.1);
    flushMist();

    const t1 = (f - 6 + 48) % 48;
    if (t1 < 10) star(52, 73, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_GL_Y);
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 9) star(112, 83, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_GL_Y);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_anpan_sesame_hi;
},
function(){
const food_salt_butter_roll_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_CRUST = makeRamp(["#6e3a14", "#a86220", "#d99438", "#f2bd5c", "#ffde8a", "#fff4c4"]);
  const R_INNER = makeRamp(["#b57f3d", "#dfb065", "#f5d388", "#fde8b8"]);
  const R_BUTTER = makeRamp(["#c28418", "#edb82e", "#ffdf66", "#fff6b8"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit, castOnBase) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        } else if (castOnBase && base[i] && (mask[i - N * 2 - 1] || mask[i - N * 2])) {
          const c = base[i];
          base[i] = pack((c & 255) * 0.72 | 0, ((c >> 8) & 255) * 0.72 | 0, ((c >> 16) & 255) * 0.76 | 0);
        }
      }
    }
  }

  // Contact shadow + glistening melted golden butter pool beneath center
  for (let y = 122; y <= 142; y++) {
    for (let x = 22; x <= 142; x++) {
      const u = (x - 82) / 57, v = (y - 132) / 8.2;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.5) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }
  for (let y = 120; y <= 134; y++) {
    for (let x = 50; x <= 114; x++) {
      const u = (x - 82) / 28, v = (y - 127) / 5.5;
      const d = u * u + v * v;
      if (d <= 1) {
        base[y * N + x] = pick(R_BUTTER, 0.72 - 0.35 * d - 0.16 * u, x, y, 0.04);
      }
    }
  }

  // Overlapping tapered crescent dough bands curving forward
  function drawBand(cx, cy, rx, ry, ang, isCenter) {
    const mask = new Uint8Array(N * N);
    const buf = new Uint32Array(N * N);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - ry - 10); y <= Math.ceil(cy + ry + 10); y++) {
      for (let x = Math.floor(cx - rx - 10); x <= Math.ceil(cx + rx + 10); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const i = y * N + x;
        mask[i] = 1;
        const pore = (noise(x * 0.25, y * 0.25) - 0.5) * 0.09;
        // Exposed flaky pale dough seam along underside crease
        if (v > 0.62 && !isCenter) {
          buf[i] = pick(R_INNER, 0.64 - 0.24 * u + pore, x, y, 0.04);
          continue;
        }
        if (v > 0.54 && Math.abs(u) < 0.55) {
          buf[i] = pick(R_BUTTER, 0.65 - 0.20 * u, x, y, 0.04);
          continue;
        }
        const z = Math.sqrt(Math.max(0, 1 - d));
        let l = 0.24 + 0.78 * Math.max(0, -0.34 * u - 0.54 * v + 0.72 * z) + pore;
        if (isCenter && v < -0.22 && Math.abs(u) < 0.55) l += 0.14;
        buf[i] = pick(R_CRUST, l, x, y, 0.05);
      }
    }
    stampLayer(mask, buf, hex("#8a4f22"), hex("#4f2810"), cy + ry * 0.35, true);
  }

  drawBand(31, 118, 18.0, 12.6, -0.56, false);
  drawBand(133, 118, 18.0, 12.6, 0.56, false);
  drawBand(46, 108, 22.8, 18.5, -0.38, false);
  drawBand(118, 108, 22.8, 18.5, 0.38, false);
  drawBand(63, 98, 26.2, 23.8, -0.18, false);
  drawBand(101, 98, 26.2, 23.8, 0.18, false);
  drawBand(82, 96, 30.0, 27.6, 0, true);

  // Cute tucked rolled dough flap seam on top crest
  const fMask = new Uint8Array(N * N);
  const fBuf = new Uint32Array(N * N);
  for (let y = 70; y <= 88; y++) {
    for (let x = 64; x <= 100; x++) {
      const u = (x - 82) / 15.2, v = (y - 79) / 6.8;
      if (u * u + v * v <= 1) {
        fMask[y * N + x] = 1;
        fBuf[y * N + x] = pick(R_CRUST, 0.72 - 0.30 * v - 0.12 * u, x, y, 0.04);
      }
    }
  }
  stampLayer(fMask, fBuf, hex("#9c5f28"), hex("#6b3c18"), 80, false);

  // Delicate irregular translucent rock salt crystal flakes resting on top
  const saltPts = [
    [58, 86, 2, 1], [71, 78, 2, 2], [85, 84, 2, 1], [97, 81, 2, 2],
    [110, 91, 2, 1], [75, 96, 2, 2], [91, 98, 1, 2], [65, 93, 1, 1], [103, 86, 1, 1]
  ];
  for (const [sx, sy, rw, rh] of saltPts) {
    // Tiny warm baked shadow beneath each salt flake
    for (let dx = 0; dx <= rw; dx++) {
      base[(sy + rh + 1) * N + (sx + dx)] = hex("#995822");
    }
    for (let dy = 0; dy <= rh; dy++) for (let dx = 0; dx <= rw; dx++) {
      base[(sy + dy) * N + (sx + dx)] = (dy === 0 && dx === 0) ? hex("#ffffff") : (dy === rh && dx === rw ? hex("#d6e2ed") : hex("#f5f9fc"));
    }
  }

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_GL_W = hex("#ffffff");
  const C_GL_ICE = hex("#d8f2ff");
  const C_GL_BUT = hex("#fff4ab");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.1 + life * 2.1);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.0) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_GL_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_GL_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    // Warm buttery sheen pulsing along melted butter pool
    if ((f % 24) < 12) {
      out[128 * N + 74] = C_GL_W;
      out[128 * N + 75] = C_GL_W;
      out[127 * N + 90] = C_GL_BUT;
      out[127 * N + 91] = C_GL_BUT;
    }

    mist.fill(0);
    drawSteam(52, 64, 34, f, 0);
    drawSteam(82, 56, 35, f, 2.2);
    drawSteam(112, 64, 33, f, 4.1);
    flushMist();

    const t1 = (f - 4 + 48) % 48;
    if (t1 < 10) star(70, 78, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_GL_ICE);
    const t2 = (f - 20 + 48) % 48;
    if (t2 < 9) star(97, 81, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_GL_ICE);
    const t3 = (f - 36 + 48) % 48;
    if (t3 < 8) star(75, 96, [0, 1, 2, 2, 1, 1, 0, 0][t3], C_GL_BUT);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_salt_butter_roll_hi;
},
function(){
const drink_iced_matcha_latte_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_MILK = makeRamp(["#abb8c7", "#cbd5e0", "#e6ecf2", "#f7f9fc", "#ffffff"]);
  const R_MIX = makeRamp(["#4b944e", "#76b86b", "#a9d994", "#d6edbf"]);
  const R_MATCHA = makeRamp(["#13381b", "#205928", "#358038", "#58ad4a", "#8ad66e", "#bff09e"]);
  const R_STRAW = makeRamp(["#0f2e1a", "#1c5430", "#348a4d", "#66bd76", "#b2e8ba"]);
  const R_GLASS = makeRamp(["#7c98b0", "#adc5d9", "#d6e8f5", "#f2faff", "#ffffff"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        }
      }
    }
  }

  // Contact shadow
  for (let y = 138; y <= 152; y++) {
    for (let x = 42; x <= 118; x++) {
      const u = (x - 80) / 36, v = (y - 145) / 6.5;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Diagonal emerald cafe straw emerging from top opening
  const stMask = new Uint8Array(N * N);
  const stBuf = new Uint32Array(N * N);
  function drawStraw(mask, buf, yEnd) {
    for (let t = 0; t <= yEnd; t++) {
      const sx = 89 + t * 0.56;
      const sy = 58 - t;
      for (let w = -5; w <= 5; w++) {
        const ix = Math.round(sx + w), iy = Math.round(sy);
        if (iy < 16) continue;
        mask[iy * N + ix] = 1;
        buf[iy * N + ix] = pick(R_STRAW, 0.56 - (w / 5.5) * 0.44, ix, iy, 0.03);
      }
    }
    // Cut oval top straw opening
    for (let dy = -3; dy <= 3; dy++) for (let dx = -6; dx <= 6; dx++) {
      const u = dx / 5.6, v = dy / 2.8;
      if (u * u + v * v <= 1) {
        const ix = 112 + dx, iy = 18 + dy;
        mask[iy * N + ix] = 1;
        buf[iy * N + ix] = u * u + v * v > 0.65 ? R_STRAW[R_STRAW.length - 2] : hex("#0d2415");
      }
    }
  }
  drawStraw(stMask, stBuf, 41);
  stampLayer(stMask, stBuf, hex("#163d22"), hex("#0d2415"), 40);

  // Tapered clear plastic iced cafe cup body with deep matcha & velvety milk layers
  const cMask = new Uint8Array(N * N);
  const cBuf = new Uint32Array(N * N);
  const layerCoords = [];
  const topY = 54, botY = 141;

  for (let y = topY; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const hw = 40.0 - t * 9.8;
    for (let x = Math.round(80 - hw); x <= Math.round(80 + hw); x++) {
      const nx = (x - 80) / hw;
      const arch = Math.cos(nx * 1.45) * 4.2;
      if (y > 136 + arch) continue;
      const i = y * N + x;
      cMask[i] = 1;

      if (Math.abs(nx) > 0.90) {
        cBuf[i] = pick(R_GLASS, nx < 0 ? 0.88 : 0.36, x, y, 0.03);
        continue;
      }
      if (y > 131 + arch * 0.5) {
        cBuf[i] = pick(R_GLASS, 0.58 - 0.34 * nx, x, y, 0.04);
        continue;
      }
      // Organic wavy marbled interface between rich matcha top & creamy milk bottom
      const swirl = Math.sin((x - 48) * 0.145) * 5.6 + Math.cos((x - 40) * 0.08) * 3.4 + (noise(x * 0.12, y * 0.12) - 0.5) * 3.0;
      const border = 94 + swirl;
      if (y < border - 4.0) {
        let l = 0.54 - 0.28 * nx - (y - topY) * 0.004;
        if (Math.abs(nx + 0.56) < 0.12) l += 0.24;
        cBuf[i] = pick(R_MATCHA, l, x, y, 0.05);
      } else if (y < border + 7.5) {
        const m = (y - (border - 4.0)) / 11.5;
        let l = 0.12 + m * 0.78 - 0.14 * nx + (noise(x * 0.18, y * 0.18) - 0.5) * 0.16;
        cBuf[i] = pick(R_MIX, l, x, y, 0.06);
        if (Math.abs(y - border) < 3.5) layerCoords.push(x, y);
      } else {
        let l = 0.68 - 0.24 * nx - (y - 98) * 0.003;
        if (Math.abs(nx + 0.56) < 0.12) l += 0.24;
        cBuf[i] = pick(R_MILK, l, x, y, 0.04);
      }
    }
  }

  // Top oval liquid matcha surface + snap-on clear flat cafe cup rim
  for (let y = 41; y <= 67; y++) {
    for (let x = 38; x <= 122; x++) {
      const u = (x - 80) / 40.5, v = (y - 54) / 12.6;
      const d = u * u + v * v;
      if (d > 1) continue;
      const i = y * N + x;
      cMask[i] = 1;
      if (d > 0.84) cBuf[i] = pick(R_GLASS, 0.74 - 0.34 * v - 0.16 * u, x, y, 0.03);
      else if (d > 0.74) cBuf[i] = R_GLASS[R_GLASS.length - 3];
      else cBuf[i] = pick(R_MATCHA, 0.66 - 0.22 * u - 0.20 * v, x, y, 0.04);
    }
  }
  // Thick curved lip ring wrapping rim front
  for (let y = 55; y <= 73; y++) {
    for (let x = 38; x <= 122; x++) {
      const u = (x - 80) / 41.2, v = (y - 59) / 12.5;
      const d = u * u + v * v;
      if (v > 0.22 && d > 0.78 && d <= 1.0) {
        cMask[y * N + x] = 1;
        cBuf[y * N + x] = pick(R_GLASS, 0.80 - 0.26 * u - (d > 0.9 ? 0.35 : 0), x, y, 0.03);
      }
    }
  }
  // Re-draw straw segment emerging cleanly inside the oval opening
  drawStraw(cMask, cBuf, 28);
  stampLayer(cMask, cBuf, hex("#5c7d96"), hex("#263547"), 102);

  // Subtle condensation droplets on outer glass wall
  const drops = [[46, 82], [112, 95], [53, 114], [107, 121], [48, 127]];
  for (const [dx, dy] of drops) {
    base[dy * N + dx] = hex("#ffffff");
    base[dy * N + dx + 1] = hex("#c7e7fa");
    base[(dy + 1) * N + dx] = hex("#6c8fa8");
    base[(dy + 1) * N + dx + 1] = hex("#6c8fa8");
  }

  // Faceted translucent ice cubes floating & gently bobbing
  const C_ICE_OL = hex("#4e9468");
  const C_ICE_M = hex("#c0ebd6");
  const C_ICE_H = hex("#ebfff5");
  const C_ICE_W = hex("#ffffff");
  function drawIce(cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.abs(dx) === r && Math.abs(dy) === r) continue;
      if (Math.abs(dx) + Math.abs(dy) === r * 2 - 1) continue;
      const border = Math.abs(dx) === r || Math.abs(dy) === r || Math.abs(dx) + Math.abs(dy) === r * 2 - 2;
      const idx = (cy + dy) * N + (cx + dx);
      if (border) out[idx] = C_ICE_OL;
      else out[idx] = dx + dy < -2 ? C_ICE_W : (dx + dy < 2 ? C_ICE_H : C_ICE_M);
    }
  }

  const C_GL_W = hex("#ffffff");
  const C_GL_G = hex("#c4ffab");
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_GL_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_GL_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    const b1 = Math.round(Math.sin(f * Math.PI / 24) * 1.4);
    const b2 = Math.round(Math.sin(f * Math.PI / 24 + 2.2) * 1.4);
    drawIce(64, 68 + b1, 8);
    drawIce(91, 75 + b2, 8);
    drawIce(75, 57 + b2, 6);

    // Shimmer wave gliding steadily across the marbled matcha-milk border (48 unique steps)
    const sw = (f * 2.0) - 10;
    for (let k = 0; k < layerCoords.length; k += 2) {
      const x = layerCoords[k], y = layerCoords[k + 1];
      const d = Math.abs((x - 40) - sw);
      if (d < 3.4) out[y * N + x] = d < 1.4 ? C_GL_W : C_GL_G;
    }

    // Gentle rising condensation shimmer dot traversing glass side
    const dropY = 128 - Math.floor((f / 48) * 58);
    if (dropY > 68 && dropY < 130) {
      out[dropY * N + 111] = C_GL_W;
      out[(dropY + 1) * N + 111] = C_ICE_M;
    }

    // Crisp plastic cup reflection streak
    for (let y = 70; y <= 126; y++) {
      if (y % 11 === 0) continue;
      const sx = Math.round(51 + (y - 70) * 0.12);
      out[y * N + sx] = C_GL_W;
      out[y * N + sx + 1] = C_GL_W;
    }

    const t1 = (f - 6 + 48) % 48;
    if (t1 < 10) star(58, 76, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_GL_G);
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 9) star(99, 114, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_GL_W);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_matcha_latte_hi;
},
function(){
const drink_hojicha_latte_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_GLAZE = makeRamp(["#8c7a69", "#b5a390", "#d6c8b8", "#ede3d6", "#f8f3eb", "#ffffff"]);
  const R_CLAY = makeRamp(["#453124", "#6b4d3a", "#946d54", "#bd9677", "#d9b898"]);
  const R_TEA = makeRamp(["#381d0e", "#5e341b", "#8a522c", "#b87c4c", "#d9a977"]);
  const R_FOAM = makeRamp(["#c7b8aa", "#e3d9cc", "#f4eee4", "#fcf9f2", "#ffffff"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        }
      }
    }
  }

  // Ground shadow
  for (let y = 135; y <= 151; y++) {
    for (let x = 28; x <= 128; x++) {
      const u = (x - 76) / 48, v = (y - 143) / 7.2;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Chunky rounded stoneware mug handle right side
  const hMask = new Uint8Array(N * N);
  const hBuf = new Uint32Array(N * N);
  for (let y = 80; y <= 126; y++) {
    for (let x = 104; x <= 141; x++) {
      const u = (x - 114) / 21.5, v = (y - 103) / 19.5;
      const d = u * u + v * v;
      if (d > 1.0 || d < 0.34 || x < 110) continue;
      hMask[y * N + x] = 1;
      const sp = hash(x, y) > 0.96 ? -0.25 : 0;
      hBuf[y * N + x] = pick(R_GLAZE, 0.62 - 0.34 * u - 0.30 * v + sp, x, y, 0.04);
    }
  }
  stampLayer(hMask, hBuf, hex("#877260"), hex("#3a2b24"), 110);

  // Cozy wide speckled stoneware mug body with raw clay foot & artisan drip seam
  const mMask = new Uint8Array(N * N);
  const mBuf = new Uint32Array(N * N);
  for (let y = 72; y <= 142; y++) {
    const t = (y - 72) / 70;
    const hw = 45.5 - Math.pow(Math.max(0, t - 0.52) / 0.48, 1.85) * 9.5;
    for (let x = Math.round(72 - hw); x <= Math.round(72 + hw); x++) {
      const arch = Math.cos(((x - 72) / hw) * 1.45) * 4.8;
      if (y > 136 + arch) continue;
      const i = y * N + x;
      mMask[i] = 1;
      const nx = (x - 72) / hw;
      const dripY = 119 + Math.sin(x * 0.28) * 3.0 + Math.cos(x * 0.52) * 1.5;
      const sp = hash(x, y) > 0.945 ? -0.28 : 0;
      if (y > dripY) {
        let l = 0.55 - 0.32 * nx - (y - dripY) * 0.015 + sp;
        if (y < dripY + 2.2) l -= 0.18;
        mBuf[i] = pick(R_CLAY, l, x, y, 0.05);
      } else {
        let l = 0.58 - 0.34 * nx - 0.08 * t + sp;
        if (nx > -0.68 && nx < -0.45 && t > 0.18 && t < 0.78) l += 0.28;
        if (y > dripY - 2.0) l += 0.12;
        mBuf[i] = pick(R_GLAZE, l, x, y, 0.04);
      }
    }
  }

  // Wide oval mouth with roasted hojicha tea ring & marbled microfoam swirl
  const foamCoords = [];
  for (let y = 50; y <= 94; y++) {
    for (let x = 25; x <= 119; x++) {
      const u = (x - 72) / 45.8, v = (y - 72) / 20.6;
      const d = u * u + v * v;
      if (d > 1) continue;
      const i = y * N + x;
      mMask[i] = 1;
      if (d > 0.85) mBuf[i] = pick(R_GLAZE, 0.86 - 0.24 * v - 0.14 * u, x, y, 0.03);
      else if (d > 0.73) mBuf[i] = R_TEA[0];
      else if (d > 0.54) mBuf[i] = pick(R_TEA, 0.65 - 0.25 * u - 0.18 * v, x, y, 0.04);
      else {
        const ang = Math.atan2(v, u);
        const swirl = Math.sin(ang * 2.0 + d * 7.5) * 0.26;
        const fl = 0.70 - 0.20 * u - 0.24 * v + swirl;
        if (d < 0.36 && v < 0.18) foamCoords.push(x, y);
        mBuf[i] = fl < 0.36 ? pick(R_TEA, 0.72, x, y, 0.04) : pick(R_FOAM, fl, x, y, 0.04);
      }
    }
  }

  // Delicate hojicha heart/leaf center swirl accent
  for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
    const h = (dx * 0.9) ** 2 + (dy * 1.15 - Math.sqrt(Math.abs(dx)) * 1.35) ** 2;
    if (h < 6.8) mBuf[(71 + dy) * N + (72 + dx)] = pick(R_TEA, 0.55 - dy * 0.06, 72 + dx, 71 + dy, 0.03);
  }
  // Roasted hojicha tea leaf powder dusting across top foam
  for (let s = 0; s < 32; s++) {
    const px = Math.round(52 + hash(s, 3) * 40);
    const py = Math.round(62 + hash(11, s) * 19);
    const i = py * N + px;
    if (Math.hypot((px - 72) / 28, (py - 72) / 13) < 0.85) {
      mBuf[i] = s % 2 ? hex("#5c341b") : hex("#854f2a");
    }
  }
  stampLayer(mMask, mBuf, hex("#877260"), hex("#33221c"), 108);

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_GL_W = hex("#ffffff");
  const C_GL_WARM = hex("#fcedd0");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.18 - f * Math.PI / 24 + phase) * (4.1 + life * 2.1);
      const rad = (1.7 + Math.sin(life * Math.PI) * 3.1) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    const sw = (f % 48) * 1.6 - 14;
    for (let k = 0; k < foamCoords.length; k += 2) {
      const x = foamCoords[k], y = foamCoords[k + 1];
      if (Math.abs((x - 54) - sw) < 3.0) out[y * N + x] = C_GL_W;
    }
    if ((f % 24) < 11) {
      out[68 * N + 64] = C_GL_WARM;
      out[68 * N + 65] = C_GL_W;
    }

    mist.fill(0);
    drawSteam(50, 56, 36, f, 0);
    drawSteam(72, 50, 37, f, 2.2);
    drawSteam(94, 56, 35, f, 4.1);
    flushMist();

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_hojicha_latte_hi;
},
function(){
const drink_chai_latte_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_MUG = makeRamp(["#152928", "#244542", "#3a6961", "#5c9489", "#89bfb3", "#bae0d6"]);
  const R_TEA = makeRamp(["#572f18", "#874e29", "#b87842", "#dba56e", "#f0cb9a"]);
  const R_FOAM = makeRamp(["#c7bbb0", "#e3dad0", "#f4efe6", "#fcf9f2", "#ffffff"]);
  const R_CIN = makeRamp(["#2e110a", "#572414", "#8a4222", "#bd6838", "#de8f5a"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        }
      }
    }
  }

  // Ground shadow
  for (let y = 135; y <= 151; y++) {
    for (let x = 40; x <= 134; x++) {
      const u = (x - 88) / 44, v = (y - 143) / 7.0;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Curved sage-teal ceramic mug handle LEFT side
  const hMask = new Uint8Array(N * N);
  const hBuf = new Uint32Array(N * N);
  for (let y = 82; y <= 128; y++) {
    for (let x = 22; x <= 58; x++) {
      const u = (x - 48) / 20.5, v = (y - 105) / 19.5;
      const d = u * u + v * v;
      if (d > 1.0 || d < 0.34 || x > 52) continue;
      hMask[y * N + x] = 1;
      hBuf[y * N + x] = pick(R_MUG, 0.65 + 0.25 * u - 0.32 * v, x, y, 0.04);
    }
  }
  stampLayer(hMask, hBuf, hex("#2b524d"), hex("#122422"), 112);

  // Rustic tall sage-teal glazed mug
  const mMask = new Uint8Array(N * N);
  const mBuf = new Uint32Array(N * N);
  for (let y = 72; y <= 142; y++) {
    const t = (y - 72) / 70;
    const hw = 40.5 - Math.pow(t, 1.8) * 4.5;
    for (let x = Math.round(90 - hw); x <= Math.round(90 + hw); x++) {
      const arch = Math.cos(((x - 90) / hw) * 1.45) * 4.5;
      if (y > 136 + arch) continue;
      const i = y * N + x;
      mMask[i] = 1;
      const nx = (x - 90) / hw;
      const sp = hash(x, y) > 0.96 ? -0.18 : 0;
      let l = 0.56 - 0.34 * nx - 0.14 * t + sp;
      if (nx > -0.68 && nx < -0.44 && t > 0.15 && t < 0.85) l += 0.30;
      if (y === 80 || y === 81) l += 0.14;
      mBuf[i] = pick(R_MUG, l, x, y, 0.04);
    }
  }
  // Rim showing rich spiced milk-tea chai ring
  for (let y = 55; y <= 91; y++) {
    for (let x = 48; x <= 132; x++) {
      const u = (x - 90) / 41.2, v = (y - 73) / 16.5;
      const d = u * u + v * v;
      if (d > 1) continue;
      const i = y * N + x;
      mMask[i] = 1;
      if (d > 0.84) mBuf[i] = pick(R_MUG, 0.82 - 0.24 * v - 0.14 * u, x, y, 0.03);
      else mBuf[i] = pick(R_TEA, 0.58 - 0.22 * u - 0.16 * v, x, y, 0.04);
    }
  }
  stampLayer(mMask, mBuf, hex("#2b524d"), hex("#122422"), 108);

  // Pillowy whipped foam dome heavily dusted with warm cinnamon powder
  const fMask = new Uint8Array(N * N);
  const fBuf = new Uint32Array(N * N);
  const puffs = [
    [90, 70, 34, 14], [73, 66, 16, 11], [105, 66, 15.5, 10.5], [88, 58, 19, 12.8], [80, 62, 12, 9]
  ];
  for (let y = 42; y <= 88; y++) {
    for (let x = 52; x <= 128; x++) {
      let best = -999;
      for (let k = 0; k < puffs.length; k++) {
        const [bx, by, rx, ry] = puffs[k];
        const u = (x - bx) / rx, v = (y - by) / ry;
        const wob = (noise(x * 0.22 + k * 3, y * 0.22) - 0.5) * 0.16;
        const s = 1 - (u * u + v * v) + wob;
        if (s > best) best = s;
      }
      if (best > 0) {
        const i = y * N + x;
        fMask[i] = 1;
        const u = (x - 86) / 34, v = (y - 62) / 18;
        const z = Math.sqrt(Math.max(0.08, 1 - Math.min(0.92, u * u * 0.55 + v * v * 0.55)));
        let l = 0.50 + 0.46 * (-0.30 * u - 0.36 * v + 0.70 * z) + (noise(x * 0.28, y * 0.28) - 0.5) * 0.08;
        fBuf[i] = pick(R_FOAM, l, x, y, 0.04);
      }
    }
  }
  // Aromatic cinnamon powder specks dusted across top dome
  for (let s = 0; s < 65; s++) {
    const px = Math.round(66 + hash(s, 5) * 46);
    const py = Math.round(48 + hash(13, s) * 26);
    const i = py * N + px;
    if (fMask[i]) {
      fBuf[i] = s % 3 === 0 ? hex("#5c2512") : (s % 2 === 0 ? hex("#8f4320") : hex("#b86434"));
    }
  }
  stampLayer(fMask, fBuf, hex("#87756a"), hex("#4c3c36"), 76);

  // Rolled cinnamon stick tucked diagonally upper-right showing hollow spiral cut end
  const cMask = new Uint8Array(N * N);
  const cBuf = new Uint32Array(N * N);
  for (let t = 0; t <= 38; t++) {
    const sx = 99 + t * 0.90;
    const sy = 62 - t * 0.92;
    for (let w = -5; w <= 5; w++) {
      const ix = Math.round(sx + w * 0.72), iy = Math.round(sy + w * 0.68);
      if (iy < 18) continue;
      cMask[iy * N + ix] = 1;
      const bark = Math.sin(t * 0.8 + w * 0.4) * 0.08;
      cBuf[iy * N + ix] = pick(R_CIN, 0.56 - (w / 5.5) * 0.42 + bark, ix, iy, 0.04);
    }
  }
  // Hollow rolled spiral cut end
  for (let dy = -5; dy <= 5; dy++) for (let dx = -6; dx <= 6; dx++) {
    const u = dx / 5.6, v = dy / 4.4;
    const d = u * u + v * v;
    if (d <= 1) {
      const ix = 133 + dx, iy = 27 + dy;
      cMask[iy * N + ix] = 1;
      if (d < 0.28) cBuf[iy * N + ix] = hex("#210b07");
      else if (d < 0.56 && u > 0) cBuf[iy * N + ix] = R_CIN[2];
      else cBuf[iy * N + ix] = pick(R_CIN, 0.68 - 0.3 * v, ix, iy, 0.03);
    }
  }
  stampLayer(cMask, cBuf, hex("#592816"), hex("#240d09"), 48);

  const C_STEAM_EDGE = hex("#a49ec2");
  const C_STEAM_MID = hex("#e5e8f8");
  const C_STEAM_CORE = hex("#ffffff");
  const C_GL_W = hex("#ffffff");
  const C_GL_WARM = hex("#ffe0a6");
  const mist = new Uint8Array(N * N);

  function addPuff(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(11, Math.floor(cy - r)); y <= Math.min(N - 12, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(11, Math.floor(cx - r)); x <= Math.min(N - 12, Math.ceil(cx + r)); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r2) mist[y * N + x] = 1;
      }
    }
  }
  function drawSteam(x0, y0, h, f, phase) {
    for (let k = 0; k < h; k += 1.4) {
      const ph = ((k * 0.85 - f * 1.15 + phase * 11) % 34 + 34) % 34;
      if (ph > 21) continue;
      const life = ph / 21;
      const sway = Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * (4.1 + life * 2.1);
      const rad = (1.6 + Math.sin(life * Math.PI) * 3.0) * (k > h - 8 ? 0.65 : 1);
      addPuff(x0 + sway, y0 - k, rad);
    }
  }
  function flushMist() {
    for (let y = 10; y < N - 10; y++) {
      for (let x = 10; x < N - 10; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] && mist[i + 2] && mist[i - 1] ? C_STEAM_CORE : C_STEAM_MID;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = C_STEAM_EDGE;
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_GL_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_GL_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    mist.fill(0);
    drawSteam(66, 48, 32, f, 0);
    drawSteam(90, 44, 31, f, 2.3);
    flushMist();

    const t1 = (f - 8 + 48) % 48;
    if (t1 < 10) star(78, 55, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_GL_WARM);
    const t2 = (f - 30 + 48) % 48;
    if (t2 < 9) star(123, 35, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_GL_WARM);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_chai_latte_hi;
},
function(){
const drink_iced_cafe_latte_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_ESP = makeRamp(["#220e07", "#421e0f", "#6b3316", "#995023", "#c4793c", "#e6a868"]);
  const R_SWIRL = makeRamp(["#7a4927", "#a87046", "#d1a377", "#edd0ae"]);
  const R_MILK = makeRamp(["#9faec2", "#c2cfde", "#e0e7f0", "#f2f6fa", "#ffffff"]);
  const R_GLASS = makeRamp(["#5d7c99", "#8eaec9", "#bfd8eb", "#e3f2fa", "#ffffff"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        }
      }
    }
  }

  // Ground shadow
  for (let y = 138; y <= 152; y++) {
    for (let x = 38; x <= 126; x++) {
      const u = (x - 82) / 41, v = (y - 145) / 6.5;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Tall sturdy straight-sided clear cafe glass tumbler
  const gMask = new Uint8Array(N * N);
  const gBuf = new Uint32Array(N * N);
  const hw = 41.0;

  for (let y = 28; y <= 141; y++) {
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const nx = (x - 82) / hw;
      const arch = Math.cos(nx * 1.45) * 4.5;
      if (y > 136 + arch) continue;
      const i = y * N + x;
      gMask[i] = 1;

      if (y >= 126 + arch * 0.4) {
        // Heavy refracted clear bottom glass block
        const l = 0.56 - 0.30 * nx - (y - 126) * 0.025;
        gBuf[i] = pick(R_GLASS, l, x, y, 0.04);
        continue;
      }
      if (Math.abs(nx) > 0.88) {
        gBuf[i] = pick(R_GLASS, nx < 0 ? 0.88 : 0.34, x, y, 0.03);
        continue;
      }
      if (y < 44) {
        // Clear upper empty rim glass wall
        const gl = Math.abs(nx + 0.52) < 0.14 ? 0.96 : (nx > 0.35 ? 0.48 : 0.78);
        gBuf[i] = pick(R_GLASS, gl, x, y, 0.03);
        continue;
      }
      // Marbled espresso melting smoothly into creamy milk below
      const wave = Math.sin((x - 45) * 0.145) * 7.2 + Math.cos((x - 56) * 0.22) * 3.8 + (noise(x * 0.11, y * 0.11) - 0.5) * 4.0;
      const mid = 81 + wave;
      if (y < mid - 5.0) {
        let l = 0.52 - 0.28 * nx - (y - 44) * 0.006;
        if (Math.abs(nx + 0.52) < 0.13) l += 0.22;
        gBuf[i] = pick(R_ESP, l, x, y, 0.05);
      } else if (y < mid + 11.5) {
        const m = (y - (mid - 5.0)) / 16.5;
        let l = 0.12 + m * 0.78 - 0.16 * nx + (noise(x * 0.17, y * 0.17) - 0.5) * 0.18;
        gBuf[i] = pick(R_SWIRL, l, x, y, 0.06);
      } else {
        let l = 0.68 - 0.24 * nx - (y - 96) * 0.004;
        if (Math.abs(nx + 0.52) < 0.13) l += 0.24;
        gBuf[i] = pick(R_MILK, l, x, y, 0.04);
      }
    }
  }
  // Top oval glass rim + dark espresso meniscus ellipse
  for (let y = 17; y <= 41; y++) {
    for (let x = 40; x <= 124; x++) {
      const u = (x - 82) / 41.4, v = (y - 29) / 11.8;
      const d = u * u + v * v;
      if (d > 1) continue;
      gMask[y * N + x] = 1;
      gBuf[y * N + x] = d > 0.84 ? pick(R_GLASS, 0.80 - 0.34 * v - 0.16 * u, x, y, 0.03) : R_GLASS[R_GLASS.length - 3];
    }
  }
  for (let y = 33; y <= 55; y++) {
    for (let x = 46; x <= 118; x++) {
      const u = (x - 82) / 35.8, v = (y - 44) / 10.6;
      if (u * u + v * v <= 1) {
        gBuf[y * N + x] = pick(R_ESP, 0.68 - 0.24 * u - 0.18 * v, x, y, 0.04);
      }
    }
  }
  // Crisp glass specular reflection strip down left wall
  for (let y = 36; y <= 121; y++) {
    if (y % 12 === 0) continue;
    gBuf[y * N + 52] = hex("#ffffff");
    gBuf[y * N + 53] = hex("#ffffff");
    gBuf[y * N + 54] = hex("#ebf6fc");
  }
  stampLayer(gMask, gBuf, hex("#597894"), hex("#263547"), 102);

  // Faceted tilted translucent ice cubes floating near top with internal refraction
  const C_I_OL = hex("#59321c");
  const C_I_SH = hex("#b58f70");
  const C_I_M = hex("#e3ccb3");
  const C_I_H = hex("#faf0e4");
  const C_I_W = hex("#ffffff");
  function drawIce(cx, cy, r, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -r - 3; dy <= r + 3; dy++) for (let dx = -r - 3; dx <= r + 3; dx++) {
      const u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const au = Math.abs(u), av = Math.abs(v);
      const box = Math.max(au, av) + Math.max(0, (au + av) - r * 1.62) * 0.5;
      if (box > r + 0.6) continue;
      const idx = (cy + dy) * N + (cx + dx);
      if (box > r - 0.65) {
        out[idx] = C_I_OL;
      } else if (v < -r * 0.15 && Math.abs(u) < r * 0.72) {
        out[idx] = u < 0 ? C_I_W : C_I_H;
      } else if (u > r * 0.28) {
        out[idx] = C_I_SH;
      } else {
        out[idx] = (Math.abs(u - v * 0.6) < 1.2) ? C_I_W : C_I_M;
      }
    }
  }

  // Glistening condensation water droplets on glass exterior
  const C_D_SH = hex("#61819c");
  const C_D_M = hex("#c2e4fa");
  const C_D_HI = hex("#ffffff");
  function drawDrop(cx, cy, r, bright) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const d = dx * dx + dy * dy;
      if (d > r * r + 0.3) continue;
      const idx = (cy + dy) * N + (cx + dx);
      if (dy > 0 && dx >= 0) out[idx] = C_D_SH;
      else out[idx] = (bright && dx <= 0 && dy <= 0) ? C_D_HI : C_D_M;
    }
    out[(cy + r + 1) * N + cx] = C_D_SH;
  }

  const C_GL_G = hex("#f7d8ab");
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    const b1 = Math.round(Math.sin(f * Math.PI / 24) * 1.6);
    const b2 = Math.round(Math.sin(f * Math.PI / 24 + 2.4) * 1.6);
    drawIce(64, 59 + b1, 9, -0.26);
    drawIce(96, 65 + b2, 8, 0.30);
    drawIce(80, 48 + b2, 7, -0.14);

    // Subtle shimmer sweeping along marbled espresso-milk border
    const sx = 46 + Math.floor((f % 24) * 3.0);
    if (sx > 46 && sx < 118) {
      const sy = Math.round(81 + Math.sin((sx - 45) * 0.145) * 7.2);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
        out[(sy + dy) * N + (sx + dx)] = (dx === 0 && dy === 0) ? C_I_W : C_GL_G;
      }
    }

    // Sparkling condensation droplets + 1 slowly sliding droplet
    drawDrop(47, 75, 2, (f % 24) < 9);
    drawDrop(111, 86, 2, ((f + 10) % 24) < 9);
    drawDrop(57, 110, 2, ((f + 18) % 24) < 9);
    drawDrop(105, 118, 1, ((f + 6) % 24) < 9);
    const slideY = 58 + Math.floor((f % 48) * 0.42);
    drawDrop(114, slideY, 2, true);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_cafe_latte_hi;
},
function(){
const drink_caramel_macchiato_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(cols) {
    const src = cols.map(hex);
    const res = new Uint32Array((src.length - 1) * 2 + 1);
    for (let i = 0; i < res.length; i++) {
      const p = i / 2, k = Math.min(src.length - 2, Math.floor(p)), t = p - k;
      const a = src[k], b = src[k + 1];
      res[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t)
      );
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5; }
  function pick(ramp, l, x, y, amt = 0.05) {
    return ramp[Math.floor(clamp(l + dither(x, y) * amt, 0, 0.999) * ramp.length)];
  }

  const R_MILK = makeRamp(["#aeb8c9", "#cfd6e3", "#e6ebf2", "#f6f8fb", "#ffffff"]);
  const R_MID = makeRamp(["#693516", "#965322", "#c47c38", "#e6a65a", "#f5cb8c"]);
  const R_DARK = makeRamp(["#260f09", "#471e11", "#6e321c", "#994b2b", "#bf6d42"]);
  const R_FOAM = makeRamp(["#c7bbb0", "#e3dbd2", "#f4efe8", "#fcfaf5", "#ffffff"]);
  const R_CAR = makeRamp(["#6e2e08", "#a85212", "#db8622", "#f7bd44", "#ffe48a"]);
  const R_GLASS = makeRamp(["#7592ab", "#a8c1d6", "#d4e7f5", "#f0f8ff", "#ffffff"]);
  const C_SHAD_D = hex("#40354c");
  const C_SHAD_M = hex("#655773");

  const base = new Uint32Array(N * N);

  function stampLayer(mask, buf, olTop, olBot, ySplit) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (mask[i]) { base[i] = buf[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          base[i] = y > ySplit ? olBot : olTop;
        }
      }
    }
  }

  // Ground shadow
  for (let y = 138; y <= 152; y++) {
    for (let x = 42; x <= 118; x++) {
      const u = (x - 80) / 36, v = (y - 145) / 6.5;
      const d = u * u + v * v;
      if (d <= 1) {
        if (d < 0.52) base[y * N + x] = C_SHAD_D;
        else if (d < 0.85 || dither(x, y) < 0) base[y * N + x] = C_SHAD_M;
      }
    }
  }

  // Slender amber-clear diagonal cafe straw rising upper-right
  const stMask = new Uint8Array(N * N);
  const stBuf = new Uint32Array(N * N);
  for (let t = 0; t <= 42; t++) {
    const sx = 93 + t * 0.65;
    const sy = 56 - t * 0.92;
    for (let w = -4; w <= 4; w++) {
      const ix = Math.round(sx + w), iy = Math.round(sy);
      if (iy < 16) continue;
      stMask[iy * N + ix] = 1;
      stBuf[iy * N + ix] = pick(R_CAR, 0.56 - (w / 4.5) * 0.44, ix, iy, 0.03);
    }
  }
  for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
    if ((dx / 4.6) ** 2 + (dy / 2.5) ** 2 <= 1) {
      const ix = 120 + dx, iy = 18 + dy;
      stMask[iy * N + ix] = 1;
      stBuf[iy * N + ix] = (dx / 4.6) ** 2 + (dy / 2.5) ** 2 > 0.6 ? R_CAR[R_CAR.length - 1] : hex("#3b170b");
    }
  }
  stampLayer(stMask, stBuf, hex("#6e3610"), hex("#38180a"), 36);

  // Sleek tall three-layered cafe glass (white milk -> golden caramel -> dark espresso)
  const gMask = new Uint8Array(N * N);
  const gBuf = new Uint32Array(N * N);
  const bandCoords = [];
  const topY = 55, botY = 141;

  for (let y = topY; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const hw = 37.5 - t * 6.0;
    for (let x = Math.round(79 - hw); x <= Math.round(79 + hw); x++) {
      const nx = (x - 79) / hw;
      const arch = Math.cos(nx * 1.45) * 4.2;
      if (y > 136 + arch) continue;
      const i = y * N + x;
      gMask[i] = 1;

      if (y >= 130 + arch * 0.4) {
        gBuf[i] = pick(R_GLASS, 0.58 - 0.32 * nx - (y - 130) * 0.03, x, y, 0.04);
        continue;
      }
      if (Math.abs(nx) > 0.89) {
        gBuf[i] = pick(R_GLASS, nx < 0 ? 0.88 : 0.36, x, y, 0.03);
        continue;
      }
      const w = Math.sin(x * 0.16) * 1.3;
      if (y < 77 + w) {
        let l = 0.52 - 0.30 * nx;
        if (Math.abs(nx + 0.54) < 0.13) l += 0.25;
        gBuf[i] = pick(R_DARK, l, x, y, 0.04);
        if (Math.abs(y - (76 + w)) < 1.8) bandCoords.push(x, y);
      } else if (y < 104 + w) {
        let l = 0.58 - 0.28 * nx;
        if (Math.abs(nx + 0.54) < 0.13) l += 0.25;
        gBuf[i] = pick(R_MID, l, x, y, 0.04);
        if (Math.abs(y - (103 + w)) < 1.8) bandCoords.push(x, y);
      } else {
        let l = 0.68 - 0.24 * nx;
        if (Math.abs(nx + 0.54) < 0.13) l += 0.24;
        gBuf[i] = pick(R_MILK, l, x, y, 0.04);
      }
    }
  }
  stampLayer(gMask, gBuf, hex("#5c7d96"), hex("#263547"), 102);

  // Fluffy domed whipped milk foam crown rising cleanly above rim
  const fMask = new Uint8Array(N * N);
  const fBuf = new Uint32Array(N * N);
  const puffs = [
    [79, 53, 36.5, 13.0], [60, 48, 15.5, 10.6], [97, 48, 15.5, 10.4], [79, 41, 21.5, 13.5], [71, 44, 13, 9]
  ];
  for (let y = 24; y <= 70; y++) {
    for (let x = 40; x <= 118; x++) {
      let best = -999;
      for (let k = 0; k < puffs.length; k++) {
        const [bx, by, rx, ry] = puffs[k];
        const u = (x - bx) / rx, v = (y - by) / ry;
        const wob = (noise(x * 0.22 + k * 3, y * 0.22) - 0.5) * 0.14;
        const s = 1 - (u * u + v * v) + wob;
        if (s > best) best = s;
      }
      if (best > 0) {
        const i = y * N + x;
        fMask[i] = 1;
        const u = (x - 75) / 36, v = (y - 45) / 18;
        const z = Math.sqrt(Math.max(0.08, 1 - Math.min(0.92, u * u * 0.55 + v * v * 0.55)));
        const l = 0.52 + 0.44 * (-0.28 * u - 0.36 * v + 0.70 * z);
        fBuf[i] = pick(R_FOAM, l, x, y, 0.04);
      }
    }
  }

  // Crisscrossing golden caramel drizzle lattice
  function caramelLine(x0, y0, x1, y1) {
    const steps = 60;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 3.5;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 3.2) continue;
        const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
        if (!fMask[iy * N + ix]) continue;
        fBuf[iy * N + ix] = dy > 0 ? R_CAR[1] : (dy < 0 && dx <= 0 ? R_CAR[R_CAR.length - 1] : R_CAR[R_CAR.length - 3]);
      }
    }
  }
  caramelLine(53, 40, 88, 57);
  caramelLine(63, 33, 102, 52);
  caramelLine(76, 30, 109, 46);
  caramelLine(54, 52, 87, 32);
  caramelLine(67, 57, 103, 35);
  caramelLine(82, 57, 111, 44);
  stampLayer(fMask, fBuf, hex("#87756a"), hex("#4c3c36"), 58);

  // Tempting glossy caramel drips spilling down front glass rim
  for (const [dx, dy, len, w] of [[64, 59, 13, 3], [91, 59, 10, 2.5], [76, 61, 7, 2]]) {
    for (let k = 0; k < len; k++) {
      const cw = k > len - 3 ? w : Math.max(1.5, w - 0.8);
      for (let ox = -Math.ceil(cw); ox <= Math.ceil(cw); ox++) {
        if (Math.abs(ox) > cw) continue;
        const ix = dx + ox, iy = dy + k;
        base[iy * N + ix] = (ox === Math.ceil(cw) || k === len - 1) ? R_CAR[0] : (ox < 0 ? R_CAR[R_CAR.length - 1] : R_CAR[R_CAR.length - 3]);
      }
    }
  }

  const C_BUB_W = hex("#ffffff");
  const C_BUB_G = hex("#ffe48c");
  function star(cx, cy, r, col) {
    if (r <= 0) return;
    out[cy * N + cx] = C_BUB_W;
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? col : C_BUB_W;
      out[cy * N + cx - k] = c; out[cy * N + cx + k] = c;
      out[(cy - k) * N + cx] = c; out[(cy + k) * N + cx] = c;
    }
  }
  function microBubble(cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r + 0.3) {
        out[(cy + dy) * N + (cx + dx)] = (dx <= 0 && dy <= 0) ? C_BUB_W : C_BUB_G;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(base);

    // Glistening sweep across the 3-layer liquid borders
    const sw = (f % 48) * 2.1 - 12;
    for (let k = 0; k < bandCoords.length; k += 2) {
      const x = bandCoords[k], y = bandCoords[k + 1];
      const d = Math.abs((x - 45) - sw);
      if (d < 3.0) out[y * N + x] = d < 1.2 ? C_BUB_W : C_BUB_G;
    }

    // Rising delicate micro-bubbles gliding up the layers & straw
    const b1y = 123 - Math.floor((f % 48) * 1.18);
    if (b1y > 65 && b1y < 125) microBubble(89, b1y, 2);
    const b2y = 122 - Math.floor(((f + 24) % 48) * 1.15);
    if (b2y > 65 && b2y < 124) microBubble(70, b2y, 1);
    const st = (f % 24) * 1.65;
    const bsx = Math.round(93 + st * 0.65);
    const bsy = Math.round(56 - st * 0.92);
    if (bsy > 22 && bsy < 54) microBubble(bsx, bsy, 1);

    // Caramel drizzle twinkle sparkles
    const t1 = (f - 6 + 48) % 48;
    if (t1 < 10) star(73, 41, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t1], C_BUB_G);
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 9) star(64, 68, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C_BUB_G);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_caramel_macchiato_hi;
}
]);
