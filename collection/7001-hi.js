window.pixelBatch("7001-hi",[
function(){
const train_mirror_safety_panel_hi = (() => {
  // 駅ホームの安全確認ミラー柱　12fps・48コマ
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

  const steel = R("#131722", "#1e2433", "#2d3548", "#3f4961", "#57627d", "#74819e", "#97a5c2", "#c0cde3", "#e6eef8");
  const yellow = R("#5e3406", "#8c510a", "#bd7410", "#e3981b", "#f7ba2c", "#ffd858", "#fff09c");
  const hazardBlk = R("#14151c", "#20222e", "#2e3242", "#41465c");
  const skyGlass = R("#22426e", "#34649c", "#4d8ac4", "#70b0e3", "#9cd0f5", "#cce9fc", "#edf7ff");
  const platGlass = R("#252d3d", "#3a4559", "#54627a", "#718099", "#93a2ba");
  const tactile = R("#8f6212", "#c48c1e", "#ebc034", "#ffe470");
  const glareCol = R("#c4e4ff", "#e6f5ff", "#ffffff");
  const outDark = hex("#11141f");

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
  const cx = 82;

  // Heavy bolted concrete/steel pedestal base plate at bottom (y = 132..145)
  for (let y = 132; y <= 145; y++) {
    const t = (y - 132) / 13;
    const hw = 25 + (t < 0.5 ? t * 6 : 3);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const arch = Math.sqrt(Math.max(0, 1 - u * u)) * 5.0;
      if (y > 138 + arch || y < 134 - arch * 0.4) continue;
      const top = y < 137;
      const lit = clamp((top ? 0.58 : 0.28) - u * 0.22 + (hash2(x, y) - 0.5) * 0.06, 0.06, 0.92);
      putL(x, y, pick(steel, lit, x, y, 0.36));
    }
  }
  // Anchor bolts on base flange
  for (const bx of [cx - 18, cx + 18]) {
    putL(bx, 136, steel[7]); putL(bx + 1, 136, steel[4]);
    putL(bx, 137, steel[3]); putL(bx + 1, 137, steel[1]);
  }
  flushTo(baseBuf, outDark);

  // Sturdy cylindrical safety pillar with diagonal yellow & black hazard stripes (y = 78..136)
  for (let y = 78; y <= 136; y++) {
    const hw = 9.2;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const spec = Math.pow(Math.max(0, Math.cos((u + 0.38) * 1.35)), 1.5);
      // Bold clean diagonal industrial hazard striping
      const diag = ((y + (x - cx) * 0.95) % 20 + 20) % 20;
      const isYellow = diag < 11.5;
      // Under-panel ambient shadow cast onto top of post
      const ao = y < 86 ? (86 - y) / 8 * 0.28 : 0;
      const lit = clamp(0.18 + spec * 0.72 - ao, 0.05, 0.98);
      putL(x, y, pick(isYellow ? yellow : hazardBlk, lit, x, y, 0.34));
    }
  }
  flushTo(baseBuf, outDark);

  // Steel mounting collar & dual support gusset brackets under mirror hood (y = 72..84)
  for (let y = 73; y <= 84; y++) {
    const hw = 18 - (y - 73) * 0.55;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const lit = clamp(0.45 - Math.abs(u + 0.2) * 0.36 - (y - 73) * 0.03, 0.1, 0.88);
      putL(x, y, pick(steel, lit, x, y, 0.3));
    }
  }
  flushTo(baseBuf, outDark);

  // Wide horizontal rounded-rect steel mirror casing hood (x = 18..146, y = 26..75)
  const mw = 64, mh = 24, mcy = 50;
  function rrect(x, y, w, h, r) {
    const qx = Math.max(Math.abs(x - cx) - (w - r), 0);
    const qy = Math.max(Math.abs(y - mcy) - (h - r), 0);
    return Math.hypot(qx, qy) - r;
  }

  for (let y = 22; y <= 78; y++) {
    for (let x = 14; x <= 150; x++) {
      const d = rrect(x, y, mw, mh, 10);
      if (d > 0) continue;
      // Subtle molded rubber rim & recessed visor overhang
      const nx = (x - cx) / mw, ny = (y - mcy) / mh;
      const edge = d > -3.5;
      const topVisor = ny < -0.58;
      let lit = 0.36 - nx * 0.12 - ny * 0.22;
      if (edge) lit = ny < 0 ? 0.56 : 0.18;
      else if (topVisor) lit = 0.52 - Math.abs(nx) * 0.18;
      // Fine matte brushed anodized housing texture
      lit += (hash2(x, y) - 0.5) * 0.05;
      putL(x, y, pick(steel, clamp(lit, 0.05, 0.94), x, y, 0.36));
    }
  }
  // Four corner bezel fasteners
  for (const [fx, fy] of [[26, 34], [138, 34], [26, 66], [138, 66]]) {
    putL(fx, fy, steel[6]); putL(fx + 1, fy + 1, steel[1]);
  }
  flushTo(baseBuf, outDark);

  // Precompute static convex wide-angle mirror glass reflection pixels & mask
  const glassBuf = new Uint32Array(N * N);
  const glassMask = new Uint8Array(N * N);
  for (let y = 30; y <= 70; y++) {
    for (let x = 22; x <= 142; x++) {
      const d = rrect(x, y, 56, 17, 7);
      if (d > 0) continue;
      const i = y * N + x;
      glassMask[i] = 1;
      const u = (x - cx) / 56; // -1..1
      const v = (y - mcy) / 17; // -1..1
      // Subtle convex fisheye horizon curvature across wide station platform mirror!
      const curve = u * u * 0.14;
      const hv = v + curve;

      // Top dark visor shadow cast across upper rim of glass
      if (v < -0.78) {
        glassBuf[i] = pick(steel, 0.14, x, y, 0.25);
        continue;
      }

      if (hv < 0.05) {
        // Reflecting bright daytime station sky & faint overhead canopy girders!
        const canopy = Math.abs(Math.sin(u * 4.5)) < 0.10 && hv < -0.35;
        if (canopy) {
          glassBuf[i] = skyGlass[0];
        } else {
          const skyGrad = clamp(0.28 + (hv + 0.85) * 0.65 - u * 0.10, 0.05, 0.98);
          glassBuf[i] = pick(skyGlass, skyGrad, x, y, 0.44);
        }
      } else if (hv < 0.26) {
        // Crisp distant station train stripe / safety horizon band
        glassBuf[i] = pick(steel, clamp(0.32 + (u < -0.2 ? 0.12 : 0), 0.1, 0.7), x, y, 0.3);
      } else if (hv < 0.48) {
        // Warm golden-yellow tactile platform warning block line!
        const bump = ((Math.floor(x / 4) & 1) === 0) ? 0.08 : -0.06;
        glassBuf[i] = pick(tactile, clamp(0.55 - Math.abs(u) * 0.22 + bump, 0.15, 0.98), x, y, 0.35);
      } else {
        // Wide dark-slate concrete platform floor reflecting underneath
        const tile = (Math.floor((x - cx) * 0.09) + Math.floor(hv * 6)) & 1 ? 0.04 : -0.03;
        glassBuf[i] = pick(platGlass, clamp(0.52 - (hv - 0.48) * 0.55 + tile, 0.08, 0.92), x, y, 0.42);
      }
      // Subtle green safety edge reflection tint inside inner bezel rim
      if (d > -1.4) glassBuf[i] = steel[0];
    }
  }

  const TOTAL = 48;
  return function(frame = 0) {
    out.set(baseBuf);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const ph = (t / TOTAL) * Math.PI * 2;

    // Animated diagonal crisp white specular glare ribbon gliding smoothly across convex mirror!
    const sweepPos = -95 + (t / TOTAL) * 210; // sweeps cleanly left -> right past panel
    for (let y = 30; y <= 70; y++) {
      for (let x = 22; x <= 142; x++) {
        const i = y * N + x;
        if (!glassMask[i]) continue;
        // Diagonal band coordinate
        const diag = (x - cx) + (y - mcy) * 1.15 - sweepPos;
        if (Math.abs(diag) < 10.5) {
          out[i] = glareCol[2];
        } else if (Math.abs(diag) < 16.5) {
          out[i] = glareCol[1];
        } else if (Math.abs(diag - 22) < 4.5) {
          // Crisp secondary thin twin highlight ribbon!
          out[i] = glareCol[0];
        } else {
          out[i] = glassBuf[i];
        }
      }
    }

    // Subtle glinting beacon light speck on distant reflected station horizon
    const blink = Math.sin(ph * 2);
    if (blink > 0.45) {
      out[51 * N + 56] = hex("#ffffff");
      out[51 * N + 57] = hex("#ffe885");
      out[50 * N + 56] = hex("#fff5b8");
    }

    // Small crisp metallic corner sparkle flash when glare hits upper-right bezel
    if (sweepPos > 38 && sweepPos < 56) {
      const r = 4 - Math.abs(sweepPos - 47) * 0.35;
      if (r >= 1) {
        const sx = 128, sy = 36, ri = Math.round(r);
        for (let d = -ri; d <= ri; d++) {
          out[sy * N + sx + d] = hex("#ffffff");
          out[(sy + d) * N + sx] = hex("#ffffff");
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return train_mirror_safety_panel_hi;
},
function(){
const plush_sheep_rattle_hi = (() => {
  // 鈴が鳴るもこもこ羊のぬいぐるみ　12fps・48コマ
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

  // Ultra-cozy plush cream fleece, warm chocolate face/hooves, crimson collar & gleaming gold bell!
  const wool = R("#6e5c52", "#917d70", "#b39f8f", "#cfbda9", "#e6d8c5", "#f5ecdd", "#fcf8f0", "#ffffff");
  const cocoa = R("#1e100d", "#331c15", "#4c2a1e", "#693c2b", "#8a523c", "#aa6d52", "#c78b6e");
  const ribbon = R("#4d0c16", "#7d1420", "#b0202a", "#db363b", "#f5605a", "#ff968c");
  const gold = R("#4d2c0a", "#7d4b0f", "#b07117", "#de9c24", "#f7c43e", "#ffe375", "#fff7be", "#ffffff");
  const cheek = R("#e88494", "#f5a4b0", "#ffcbd2");
  const outDark = hex("#2e1f19");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    layer[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edgeCol) {
    if (bx1 < bx0) return;
    for (let y = Math.max(3, by0 - 1); y <= Math.min(N - 4, by1 + 1); y++) {
      for (let x = Math.max(3, bx0 - 1); x <= Math.min(N - 4, bx1 + 1); x++) {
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

  // Precompute complete static sheep body (minus swinging bell!) in sprite buffer centered at (82, 82)
  const sheepBuf = new Uint32Array(N * N);
  const cx = 82;

  // Stubby dark chocolate plush hooves tucked beneath fluffy belly (y = 118..141)
  for (const hx of [cx - 22, cx + 22]) {
    for (let y = 118; y <= 140; y++) {
      const hw = 10.5 - (y > 134 ? (y - 134) * 0.9 : 0);
      for (let x = Math.floor(hx - hw); x <= Math.ceil(hx + hw); x++) {
        const u = (x - hx) / hw;
        const lit = clamp(0.32 + Math.pow(Math.max(0, Math.cos((u + 0.3) * 1.4)), 1.4) * 0.56 - (y < 126 ? 0.16 : 0), 0.08, 0.9);
        putL(x, y, pick(cocoa, lit, x, y, 0.35));
      }
    }
  }
  flushTo(sheepBuf, outDark);

  // Scalloped cloud-like curly cream wool body built from overlapping soft fleece lobes!
  const puffs = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    puffs.push([cx + Math.cos(a) * 34, 86 + Math.sin(a) * 30, 17.5 + (i % 2) * 3.5]);
  }
  puffs.push([cx, 86, 36]); // plump core belly

  for (let y = 34; y <= 136; y++) {
    for (let x = 28; x <= 136; x++) {
      let inside = false;
      let maxH = -1;
      for (const [px, py, pr] of puffs) {
        const d = Math.hypot(x - px, y - py) / pr;
        if (d <= 1) {
          inside = true;
          const h = Math.sqrt(Math.max(0, 1 - d * d));
          if (h > maxH) maxH = h;
        }
      }
      if (!inside) continue;
      // Macro plump body lighting + individual curly fleece bump shading + plush felt micro-noise!
      const bu = (x - cx) / 50, bv = (y - 86) / 46;
      const bodyLit = clamp(0.45 - bu * 0.20 - bv * 0.26, 0.05, 0.98);
      const curl = Math.sin(x * 0.28 + Math.sin(y * 0.22) * 1.4) * 0.08 + Math.cos(y * 0.26 + Math.sin(x * 0.24) * 1.2) * 0.08;
      const tuft = (hash2(x, y) - 0.5) * 0.07;
      // Soft collar AO directly under head & ribbon
      const collarAO = Math.hypot((x - cx) / 26, (y - 68) / 14) < 1 ? 0.22 : 0;
      const val = clamp(bodyLit * 0.68 + maxH * 0.34 + curl + tuft - collarAO, 0.06, 0.99);
      putL(x, y, pick(wool, val, x, y, 0.44));
    }
  }
  flushTo(sheepBuf, hex("#4a382f"));

  // Crimson felt ribbon collar tucked gently around neck (y = 58..73)
  for (let y = 58; y <= 73; y++) {
    for (let x = cx - 25; x <= cx + 25; x++) {
      const u = (x - cx) / 24.5;
      const arch = Math.sqrt(Math.max(0, 1 - u * u)) * 8.5;
      if (y < 58 + arch * 0.4 || y > 64 + arch) continue;
      const felt = (hash2(x, y) - 0.5) * 0.07;
      const lit = clamp(0.48 + Math.pow(Math.max(0, Math.cos((u + 0.28) * 1.4)), 1.5) * 0.44 + felt, 0.08, 0.98);
      putL(x, y, pick(ribbon, lit, x, y, 0.35));
    }
  }
  flushTo(sheepBuf, outDark);

  // Floppy chocolate plush ears jutting charmingly to both sides
  for (const side of [-1, 1]) {
    const ex = cx + side * 28, ey = 46;
    for (let oy = -8; oy <= 12; oy++) {
      for (let ox = -12; ox <= 12; ox++) {
        // Slightly drooped rounded oval ear
        const rx = ox * Math.cos(side * 0.45) - oy * Math.sin(side * 0.45);
        const ry = ox * Math.sin(side * 0.45) + oy * Math.cos(side * 0.45);
        const d = Math.hypot(rx / 12.0, ry / 7.2);
        if (d > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        const inner = ry > 0.5 && Math.abs(rx) < 7 && d < 0.72;
        const lit = clamp(0.28 + Math.max(0, -0.35 * rx / 12 - 0.45 * ry / 7 + 0.75 * z) * 0.68, 0.08, 0.95);
        putL(ex + ox, ey + oy, inner ? cheek[0] : pick(cocoa, lit, ex + ox, ey + oy, 0.35));
      }
    }
  }
  flushTo(sheepBuf, outDark);

  // Adorable rounded chocolate plush sheep head (y = 26..64)
  for (let y = 26; y <= 65; y++) {
    for (let x = cx - 23; x <= cx + 23; x++) {
      const u = (x - cx) / 21.5;
      const v = (y - 46) / 18.5;
      const d = Math.hypot(u, v);
      if (d > 1) continue;
      const z = Math.sqrt(Math.max(0, 1 - d * d));
      const lit = clamp(0.32 + Math.max(0, -0.4 * u - 0.5 * v + 0.76 * z) * 0.64 + (hash2(x, y) - 0.5) * 0.05, 0.1, 0.98);
      putL(x, y, pick(cocoa, lit, x, y, 0.38));
    }
  }
  // Rosy plush cheeks
  for (const bx of [cx - 12, cx + 12]) {
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -5; ox <= 5; ox++) {
        const q = Math.hypot(ox / 4.8, oy / 2.8);
        if (q <= 1 && (q < 0.5 || (BAYER[((51 + oy) & 3) * 4 + ((bx + ox) & 3)] + 0.5) / 16 < (1 - q) * 1.4)) {
          putL(bx + ox, 51 + oy, q < 0.45 ? cheek[0] : cheek[1]);
        }
      }
    }
  }
  // Glossy dark button eyes with bright dual catchlights
  for (const ex of [cx - 9, cx + 9]) {
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        if (ox * ox + oy * oy <= 9) putL(ex + ox, 45 + oy, hex("#12090a"));
      }
    }
    putL(ex - 1, 43, hex("#ffffff"));
    putL(ex, 44, hex("#ffffff"));
    putL(ex + 1, 46, hex("#d6c2c2"));
  }
  // Cute tiny stitched cream 'w' nose & smile
  putL(cx, 50, cheek[2]); putL(cx - 1, 50, cheek[1]); putL(cx + 1, 50, cheek[1]);
  putL(cx, 51, hex("#fff5ee")); putL(cx, 52, hex("#fff5ee"));
  putL(cx - 2, 53, hex("#fff5ee")); putL(cx - 1, 53, hex("#e8d6cc"));
  putL(cx + 2, 53, hex("#fff5ee")); putL(cx + 1, 53, hex("#e8d6cc"));
  flushTo(sheepBuf, outDark);

  // Fluffy crown tuft of cream fleece perched right atop sheep's head (y = 20..36)
  const tuftLobes = [[cx - 10, 29, 8.5], [cx, 25, 10.0], [cx + 10, 29, 8.5]];
  for (let y = 14; y <= 39; y++) {
    for (let x = cx - 20; x <= cx + 20; x++) {
      let maxH = -1;
      for (const [tx, ty, tr] of tuftLobes) {
        const d = Math.hypot(x - tx, y - ty) / tr;
        if (d <= 1) maxH = Math.max(maxH, Math.sqrt(Math.max(0, 1 - d * d)));
      }
      if (maxH < 0) continue;
      const lit = clamp(0.54 + maxH * 0.44 - (y - 24) * 0.02 + (hash2(x, y) - 0.5) * 0.08, 0.15, 1);
      putL(x, y, pick(wool, lit, x, y, 0.38));
    }
  }
  flushTo(sheepBuf, hex("#4a382f"));

  function drawGoldBell(bx, by) {
    // Glossy spherical golden metallic rattle bell with classic keyhole jingle slot!
    const r = 10.5;
    for (let oy = -11; oy <= 11; oy++) {
      for (let ox = -11; ox <= 11; ox++) {
        const d = Math.hypot(ox, oy) / r;
        if (d > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        const isRim = Math.abs(oy - 1.5) < 1.1;
        const isSlot = (oy > 3.5 && oy < 8.5 && Math.abs(ox) < 1.5) || Math.hypot(ox, oy - 3.5) < 2.2;
        if (isSlot) {
          putL(bx + ox, by + oy, hex("#361c06"));
        } else if (isRim) {
          putL(bx + ox, by + oy, gold[ox < -2 ? 6 : ox < 3 ? 4 : 1]);
        } else {
          const lit = clamp(0.24 + Math.max(0, -0.45 * ox / r - 0.55 * oy / r + 0.72 * z) * 0.80, 0.08, 1);
          putL(bx + ox, by + oy, pick(gold, lit, Math.round(bx + ox), Math.round(by + oy), 0.3));
        }
      }
    }
    // Crisp white specular crescent sparkle on upper-left bell dome
    putL(bx - 4, by - 4, hex("#ffffff"));
    putL(bx - 3, by - 4, hex("#ffffff"));
    putL(bx - 4, by - 3, hex("#fff9cc"));
    flushTo(out, outDark);
  }

  function drawSpark(sx, sy, r) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) <= Math.ceil(r * 0.35) ? hex("#ffffff") : hex("#ffe36e");
      if (sx + d >= 5 && sx + d < N - 5) out[sy * N + sx + d] = col;
      if (sy + d >= 5 && sy + d < N - 5) out[(sy + d) * N + sx] = col;
    }
  }

  const TOTAL = 48;
  const pivotX = cx, pivotY = 136; // rocks playfully on bottom plush hooves!

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const ph = (t / TOTAL) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.125; // merry left-right rocking!
    const cosA = Math.cos(-tilt), sinA = Math.sin(-tilt);

    // Rotate precomputed plush sheep around bottom pivot (integer nearest sampling, zero gaps!)
    for (let y = 6; y < N - 6; y++) {
      const dy = y - pivotY;
      for (let x = 14; x < N - 14; x++) {
        const dx = x - pivotX;
        const sx = Math.round(dx * cosA - dy * sinA + pivotX);
        const sy = Math.round(dx * sinA + dy * cosA + pivotY);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const col = sheepBuf[sy * N + sx];
        if (col) out[y * N + x] = col;
      }
    }

    // Hanging golden bell lags slightly behind sheep tilt for lively physical swing!
    const neckX = pivotX + Math.sin(tilt) * 68;
    const neckY = pivotY - Math.cos(tilt) * 68;
    const bellSwing = Math.sin(ph - 0.65) * 4.2;
    const bellX = neckX + bellSwing;
    const bellY = neckY + 9;
    drawGoldBell(bellX, bellY);

    // Twinkling jingle ring sparkles flanking the sheep at peak rocking speed!
    const swingRate = Math.abs(Math.cos(ph));
    if (swingRate > 0.52) {
      const sr = Math.round((swingRate - 0.45) * 11);
      drawSpark(bellX + (Math.cos(ph) > 0 ? 18 : -18), bellY - 2, sr);
      drawSpark(bellX + (Math.cos(ph) > 0 ? -15 : 15), bellY + 8, Math.max(1, sr - 2));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_sheep_rattle_hi;
},
function(){
const botanical_seed_vault_hi = (() => {
  // 雪山に突き出る未来の種子保管庫　12fps・48コマ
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
  function pick(ramp, v, x, y, d = 0.42) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(v * ramp.length + b * d), 0, ramp.length - 1)];
  }

  // Glacial arctic concrete & crisp crystalline snow palette (hue-shifted blue shadows to bright ivory snow!)
  const snow = R("#4d6994", "#6b8ab8", "#8caad4", "#adc8e8", "#cee2f5", "#e6f2fc", "#f5faff", "#ffffff");
  const conc = R("#222a3a", "#323d52", "#46546e", "#5e6e8a", "#798aa6", "#98a9c4", "#b8c7de", "#d6e2f2");
  const door = R("#0e131e", "#182133", "#24314a", "#364666", "#4f6285");
  const cyanLed = R("#144f7a", "#1f7db5", "#35b4e8", "#74e0ff", "#c4f6ff", "#ffffff");
  const outDark = hex("#1d283d");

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
  const cx = 82;

  // Sculpted snowy mountain slope flanking behind & beneath the emerging concrete wedge!
  for (let y = 78; y <= 145; y++) {
    const t = (y - 78) / 67;
    const hw = 18 + Math.pow(t, 0.72) * 48;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      // Soft rolling curved arctic snowdrift silhouette with rounded bottom base
      const topRidge = 88 + Math.abs(u) * 18 + Math.sin(x * 0.08) * 3.5;
      const botArch = 135 + Math.sqrt(Math.max(0, 1 - u * u)) * 9;
      if (y < topRidge || y > botArch) continue;
      // Subtle snowdrift ripple ridges & frost sparkle micro-specks
      const drift = snoise(x * 0.08, y * 0.14) * 0.24;
      const glitter = hash2(x, y) > 0.96 ? 0.25 : 0;
      const sideShade = u > 0.15 ? -u * 0.34 : (0.12 - u * 0.08);
      // Cool blue ambient occlusion directly surrounding concrete base!
      const vaultAO = Math.abs(x - cx) < 34 && y > 112 && y < 138 ? -0.18 : 0;
      const val = clamp(0.66 + sideShade + drift + vaultAO + glitter - (y > 130 ? 0.22 : 0), 0.05, 1);
      putL(x, y, pick(snow, val, x, y, 0.44));
    }
  }
  flushTo(baseBuf, hex("#3a527a"));

  // Dramatic Svalbard architectural brushed-concrete wedge monolith rising out of snow! (y = 20..136)
  for (let y = 20; y <= 136; y++) {
    const t = (y - 20) / 116;
    // Steep iconic geometric wedge tapering cleanly upward to flat angled crest
    const hw = 25 + Math.pow(t, 1.05) * 11;
    // Slight inward angled front bevel crease creating 3 crisp architectural planes
    const innerHw = hw * 0.72;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      const tex = snoise(x * 0.18, y * 0.18) * 0.10 + (hash2(x, y) - 0.5) * 0.05;
      // Subtle architectural concrete formwork panel seams
      const seam = (y % 18 === 0) ? -0.10 : (y % 18 === 1 ? 0.05 : 0);

      if (y <= 25) {
        // Frosted sunlit rooftop cap bevel catching thin snow dusting!
        const lit = clamp(0.76 - (dx / hw) * 0.18 + tex * 0.5, 0.3, 1);
        putL(x, y, pick(y < 23 ? snow : conc, lit, x, y, 0.35));
      } else if (adx > innerHw) {
        // Sloped side concrete bevel wings (left sunlit silver, right cool deep slate!)
        const lit = dx < 0 ? 0.68 - t * 0.14 : 0.24 - t * 0.08;
        putL(x, y, pick(conc, clamp(lit + tex + seam, 0.06, 0.96), x, y, 0.42));
      } else {
        // Main front monolithic brushed concrete facade
        const lit = clamp(0.56 - (dx / innerHw) * 0.12 - t * 0.14 + tex + seam, 0.10, 0.95);
        putL(x, y, pick(conc, lit, x, y, 0.44));
      }
    }
  }
  // Vertical crisp bevel edge highlights framing front monolithic face
  for (let y = 25; y <= 135; y++) {
    const t = (y - 20) / 116;
    const innerHw = Math.round((25 + Math.pow(t, 1.05) * 11) * 0.72);
    putL(cx - innerHw, y, conc[7]);
    putL(cx + innerHw, y, conc[1]);
  }

  // Recessed armored steel vault portal entrance doorway at bottom (y = 104..136)
  for (let y = 102; y <= 136; y++) {
    for (let x = cx - 15; x <= cx + 15; x++) {
      const adx = Math.abs(x - cx);
      if (y < 106 || adx >= 13) {
        // Heavy recessed chamfered metallic portal frame
        const lit = y < 106 ? 0.18 : (x < cx ? 0.22 : 0.62);
        putL(x, y, pick(conc, lit, x, y, 0.3));
      } else {
        // Deep twin armored blast doors with subtle vertical seam & steel handle plates
        const u = (x - cx) / 13;
        const seam = Math.abs(x - cx) < 1;
        const lit = seam ? 0.02 : clamp(0.28 - Math.abs(u) * 0.14 + (y > 128 ? -0.10 : 0.08), 0.04, 0.78);
        putL(x, y, pick(door, lit, x, y, 0.32));
      }
    }
  }
  // Little concrete entrance apron snow dusting
  for (let y = 133; y <= 139; y++) {
    for (let x = cx - 22; x <= cx + 22; x++) {
      if (Math.abs(x - cx) > 15 && y < 136 + (hash2(x, y) > 0.5 ? 1 : 0)) {
        putL(x, y, snow[6]);
      }
    }
  }
  flushTo(baseBuf, outDark);

  // Foreground snow mound curve gently lapping right in front of lower corner edges
  for (let y = 128; y <= 145; y++) {
    for (let x = 22; x <= 142; x++) {
      const u = (x - cx) / 60;
      const mound = 135 - Math.exp(-Math.pow((Math.abs(u) - 0.65) * 3.8, 2)) * 9;
      if (y < mound || y > 136 + Math.sqrt(Math.max(0, 1 - u * u)) * 8.5) continue;
      if (Math.abs(x - cx) < 17) continue;
      const val = clamp(0.76 - (y - mound) * 0.04 + (hash2(x, y) - 0.5) * 0.08, 0.25, 1);
      putL(x, y, pick(snow, val, x, y, 0.38));
    }
  }
  flushTo(baseBuf, hex("#3a527a"));

  function drawPrismBeacon(glow) {
    // Iconic crystalline glacier-blue geometric light artwork inset on upper concrete facade!
    for (let y = 34; y <= 66; y++) {
      for (let x = cx - 18; x <= cx + 18; x++) {
        const dx = x - cx, dy = y - 50;
        const adx = Math.abs(dx), ady = Math.abs(dy);
        if (adx > 17 || ady > 15) continue;
        // Outer recessed dark steel bezel
        if (adx >= 16 || ady >= 14) { out[y * N + x] = conc[1]; continue; }
        // Faceted glowing crystal diamond + diagonal light shards!
        const dia = adx / 12 + ady / 12;
        const facet = ((dx > 0 ? 0.14 : -0.06) + (dy < 0 ? 0.14 : -0.08));
        if (dia < 0.45) {
          out[y * N + x] = pick(cyanLed, clamp(0.84 + glow * 0.16, 0.5, 1), x, y, 0.25);
        } else if (dia < 0.92) {
          out[y * N + x] = pick(cyanLed, clamp(0.54 + glow * 0.26 + facet, 0.2, 0.98), x, y, 0.35);
        } else {
          // Dark arctic mirror-glass corner triangles with diagonal frost reflection
          const diagBar = Math.abs(dx - dy) < 2;
          out[y * N + x] = pick(cyanLed, clamp((diagBar ? 0.42 : 0.16) + glow * 0.18 + facet * 0.5, 0.05, 0.85), x, y, 0.35);
        }
      }
    }

    // Crisp horizontal glowing cyan LED beacon strips above the vault doorway!
    const ledLit = clamp(0.62 + glow * 0.38, 0.35, 1);
    for (let x = cx - 16; x <= cx + 16; x++) {
      const distC = Math.abs(x - cx) / 16;
      const v = clamp(ledLit - distC * 0.32, 0.18, 1);
      out[84 * N + x] = pick(cyanLed, v, x, 84, 0.2);
      out[85 * N + x] = pick(cyanLed, clamp(v - 0.12, 0.1, 1), x, 85, 0.2);
      // Secondary thin lower light strip right over door lintel
      if (Math.abs(x - cx) <= 13) {
        out[98 * N + x] = pick(cyanLed, clamp(v - 0.08, 0.15, 1), x, 98, 0.2);
      }
    }
    // Soft dithered cyan glow spill cast onto brushed concrete below light strip
    for (let y = 86; y <= 93; y++) {
      for (let x = cx - 18; x <= cx + 18; x++) {
        const d = Math.hypot((x - cx) / 18, (y - 85) / 8);
        if (d < 1 && (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < (1 - d) * 0.38 * (0.6 + glow * 0.4)) {
          out[y * N + x] = cyanLed[2];
        }
      }
    }
  }

  const flakes = [];
  for (let i = 0; i < 16; i++) {
    flakes.push({
      x0: 22 + (i * 37) % 120,
      ph: (i * 0.19) % 1,
      amp: 4 + (i % 4) * 2.2,
      big: i % 3 === 0
    });
  }

  const TOTAL = 48;
  return function(frame = 0) {
    out.set(baseBuf);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const ph = (t / TOTAL) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    drawPrismBeacon(glow);

    // Gentle crisp drifting snow particles floating past arctic vault
    for (const fl of flakes) {
      const life = ((t / TOTAL) + fl.ph) % 1;
      const sx = Math.round(fl.x0 + Math.sin(life * Math.PI * 2 + fl.ph * 10) * fl.amp);
      const sy = Math.round(16 + life * 124);
      if (sx < 6 || sy < 6 || sx >= N - 6 || sy >= N - 6) continue;
      if (fl.big) {
        out[sy * N + sx] = hex("#ffffff");
        out[sy * N + sx + 1] = snow[4];
        out[(sy + 1) * N + sx] = snow[4];
      } else {
        out[sy * N + sx] = snow[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return botanical_seed_vault_hi;
},
function(){
const golf_tee_putting_cup_hi = (() => {
  // カップに沈むパターと白球　12fps・48コマ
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

  // Lush manicured golf turf, rich soil strata, chrome steel putter & flagstick, crimson pennant!
  const turf = R("#14381c", "#1e5225", "#2b7330", "#3d943c", "#56b54b", "#78d160", "#a0e87e", "#c9f5a8");
  const soil = R("#21120c", "#361e12", "#4f2d1b", "#6b3f25", "#8a5432", "#a86d44");
  const flag = R("#4d0c18", "#7d1422", "#b0202b", "#e03438", "#f75e56", "#ff968c", "#ffcbc4");
  const chrome = R("#2b3242", "#455066", "#66748f", "#8e9eb8", "#bac8dc", "#e2ebf7", "#ffffff");
  const ballCol = R("#6d7b91", "#98a8bd", "#c2d0e0", "#e3ecf5", "#f5f9fc", "#ffffff");
  const gold = R("#8a5410", "#c9861e", "#f5c23b", "#fff09c");
  const outDark = hex("#18211b");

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
  const cx = 82, gcy = 108, rx = 59, ry = 23;
  const cupX = 106, cupY = 105;

  // Thick layered dark soil diorama base beneath circular turf disc (y = 108..144)
  for (let y = 108; y <= 144; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 1) continue;
      const arch = Math.sqrt(Math.max(0, 1 - u * u));
      const topY = gcy + arch * ry * 0.1;
      const botY = gcy + 14 + arch * ry;
      if (y < topY || y > botY) continue;
      const pebble = hash2(Math.floor(x / 2), Math.floor(y / 2)) > 0.88 ? 0.16 : 0;
      const strata = Math.sin(y * 0.45 + Math.sin(x * 0.15) * 1.4) * 0.10;
      const ao = y < gcy + arch * ry + 5 ? -0.18 : 0;
      const lit = clamp(0.42 - u * 0.20 + strata + pebble + ao - (y - gcy - 10) * 0.01, 0.05, 0.94);
      putL(x, y, pick(soil, lit, x, y, 0.45));
    }
  }
  // Scalloped lush overhanging grass rim lip draping over soil wall
  for (let y = 84; y <= 136; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const u = (x - cx) / rx;
      const v = (y - gcy) / ry;
      const d = u * u + v * v;
      if (d <= 1) {
        // Manicured putting green top surface with subtle alternating mowing stripes!
        const stripe = ((Math.floor((x + y * 0.4) / 14)) & 1) === 0 ? 0.11 : -0.04;
        const blade = (hash2(x, y) - 0.5) * 0.10;
        const lit = clamp(0.56 - u * 0.14 - v * 0.16 + stripe + blade, 0.15, 0.98);
        putL(x, y, pick(turf, lit, x, y, 0.44));
      } else if (y > gcy) {
        const drop = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const rim = gcy + drop + 4 + Math.sin(x * 0.45) * 1.8;
        if (y <= rim) {
          putL(x, y, pick(turf, clamp(0.32 - (y - gcy - drop) * 0.08 - u * 0.14, 0.08, 0.85), x, y, 0.35));
        }
      }
    }
  }

  // Sunken white-rimmed putting cup hole at (106, 105)
  for (let oy = -7; oy <= 7; oy++) {
    for (let ox = -13; ox <= 13; ox++) {
      const d = Math.hypot(ox / 12.5, oy / 6.2);
      if (d > 1) continue;
      if (d > 0.78) {
        putL(cupX + ox, cupY + oy, pick(ballCol, clamp(0.84 - oy * 0.08, 0.4, 1), cupX + ox, cupY + oy, 0.2));
      } else if (oy < -1.0 && d > 0.58) {
        putL(cupX + ox, cupY + oy, ballCol[1]); // inner plastic liner sleeve shadow
      } else {
        putL(cupX + ox, cupY + oy, hex("#101417"));
      }
    }
  }
  flushTo(baseBuf, outDark);

  // Gleaming slender chrome flagstick rising steeply from cup center to gold finial (y = 22..105)
  for (let y = 24; y <= 105; y++) {
    for (let ox = -1; ox <= 2; ox++) {
      const col = ox === -1 ? chrome[5] : ox === 0 ? chrome[6] : ox === 1 ? chrome[3] : chrome[1];
      putL(cupX + ox, y, col);
    }
  }
  // Golden spherical finial ball on top of flagstick
  for (let oy = -3; oy <= 3; oy++) {
    for (let ox = -3; ox <= 3; ox++) {
      if (ox * ox + oy * oy <= 9) {
        putL(cupX + ox, 23 + oy, pick(gold, clamp(0.88 - ox * 0.16 - oy * 0.18, 0.15, 1), cupX + ox, 23 + oy, 0.2));
      }
    }
  }
  putL(cupX - 1, 22, hex("#ffffff"));
  flushTo(baseBuf, hex("#1e232e"));

  function drawWavingFlag(ph) {
    // Vivid crimson triangular pennant waving gracefully rightward off flagstick!
    for (let i = 0; i <= 34; i++) {
      const f = i / 34;
      const fx = cupX + 2 + i;
      const wave = Math.sin(f * Math.PI * 2.2 - ph) * 3.8 * f;
      const halfH = (1 - f) * 14.5 + 0.5;
      const cyF = 41 + wave;
      for (let oy = -Math.ceil(halfH); oy <= Math.ceil(halfH); oy++) {
        const slope = Math.cos(f * Math.PI * 2.2 - ph);
        const lit = clamp(0.56 + slope * 0.24 * f - oy / 30 - f * 0.10, 0.12, 0.99);
        putL(fx, cyF + oy, pick(flag, lit, Math.round(fx), Math.round(cyF + oy), 0.36));
      }
    }
    flushTo(out, hex("#3b0e18"));
  }

  function drawPutter(swingAng) {
    // Angled golf putter shaft + classic milled steel blade head pivoting near (36, 30)
    const px = 34, py = 32;
    const len = 76;
    const ca = Math.cos(swingAng), sa = Math.sin(swingAng);
    for (let i = 0; i <= len; i++) {
      const f = i / len;
      const x = px + (0.28 + Math.sin(swingAng)) * i;
      const y = py + Math.cos(swingAng) * i;
      // Dark ribbed grip top section, gleaming chrome lower shaft
      const isGrip = f < 0.26;
      const r = isGrip ? 2.6 : 1.7;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          if (ox * ox + oy * oy <= r * r) {
            putL(x + ox, y + oy, isGrip ? pick(chrome, ox < 0 ? 0.24 : 0.08, Math.round(x + ox), Math.round(y + oy), 0.2) : chrome[ox < 0 ? 6 : ox === 0 ? 4 : 2]);
          }
        }
      }
    }
    // Milled metallic putter blade head at bottom end
    const hx = px + (0.28 + Math.sin(swingAng)) * len;
    const hy = py + Math.cos(swingAng) * len;
    for (let oy = -5; oy <= 5; oy++) {
      for (let ox = -6; ox <= 11; ox++) {
        const bevel = Math.abs(oy) < 3 && ox > -4 && ox < 9;
        const rx = hx + ox * ca - oy * sa;
        const ry = hy + ox * sa + oy * ca;
        putL(rx, ry, pick(chrome, clamp(bevel ? 0.68 - oy * 0.08 : 0.34 - oy * 0.06, 0.1, 0.98), Math.round(rx), Math.round(ry), 0.3));
      }
    }
    flushTo(out, hex("#1a202c"));
  }

  function drawBall(bx, by, rollPhase, clipBelowY) {
    const r = 6.2;
    for (let oy = -7; oy <= 7; oy++) {
      for (let ox = -7; ox <= 7; ox++) {
        const d = Math.hypot(ox, oy) / r;
        if (d > 1) continue;
        const py = Math.round(by + oy);
        if (py > clipBelowY) continue;
        const px = Math.round(bx + ox);
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        // Classic rotating golf ball dimple texture!
        const dimple = Math.sin((ox + rollPhase * 5) * 1.15) * Math.sin(oy * 1.15) > 0.45 ? -0.14 : 0;
        const lit = clamp(0.28 + Math.max(0, -0.45 * ox / r - 0.55 * oy / r + 0.72 * z) * 0.76 + dimple, 0.1, 1);
        putL(px, py, pick(ballCol, lit, px, py, 0.3));
      }
    }
    if (by - 2 <= clipBelowY) putL(bx - 2, by - 2, hex("#ffffff"));
    flushTo(out, hex("#3d4a5e"));
  }

  function drawSpark(sx, sy, r) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) <= Math.ceil(r * 0.35) ? hex("#ffffff") : hex("#ffe36e");
      if (sx + d >= 6 && sx + d < N - 6) out[sy * N + sx + d] = col;
      if (sy + d >= 6 && sy + d < N - 6) out[(sy + d) * N + sx] = col;
    }
  }

  const TOTAL = 48;
  return function(frame = 0) {
    out.set(baseBuf);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const ph = (t / TOTAL) * Math.PI * 2;

    drawWavingFlag(ph);

    // Putter swing sequence: backswing -> tap! -> gentle follow-through -> return
    let pAng = 0;
    if (t < 8) pAng = -Math.sin((t / 8) * Math.PI * 0.5) * 0.22;
    else if (t < 13) pAng = -0.22 + ((t - 8) / 5) * 0.30;
    else if (t < 24) pAng = 0.08 * (1 - (t - 13) / 11);
    drawPutter(pAng);

    // Golf ball trajectory: poised -> struck rolling across turf -> drops cleanly into cup -> sparkle burst!
    let bx = 66, by = 102, clipY = 160, showBall = true, roll = 0;
    if (t < 12) {
      bx = 64; by = 101;
    } else if (t < 27) {
      const u = (t - 12) / 15;
      // Smooth slight ease-out roll rightward toward sunken cup
      const e = 1 - Math.pow(1 - u, 1.8);
      bx = 64 + e * 42;
      by = 101 - Math.sin(u * Math.PI) * 1.5;
      roll = u * 6.0;
    } else if (t < 33) {
      const u = (t - 27) / 6;
      bx = 106;
      by = 100 + u * 12;
      clipY = 108; // clips cleanly inside cup hole rim!
      roll = 6.0 + u;
    } else {
      showBall = false;
    }

    if (showBall) {
      // Soft dark contact shadow directly under rolling golf ball
      if (by < 106) {
        for (let ox = -5; ox <= 5; ox++) {
          const sx = Math.round(bx + ox);
          out[107 * N + sx] = turf[1];
          if (Math.abs(ox) < 4) out[108 * N + sx] = turf[0];
        }
      }
      drawBall(bx, by, roll, clipY);
    }

    // Celebratory star sparkles bursting right out of the putting cup as ball sinks!
    if (t >= 29 && t <= 42) {
      const u = (t - 29) / 13;
      const r = Math.sin(u * Math.PI) * 9;
      drawSpark(cupX - 10 - u * 6, cupY - 8 - u * 10, r);
      drawSpark(cupX + 12 + u * 7, cupY - 12 - u * 8, r * 0.85);
      drawSpark(cupX, cupY - 16 - u * 12, r * 0.65);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golf_tee_putting_cup_hi;
},
function(){
const accordion_busker_girl_hi = (() => {
  // 蛇腹を奏でる赤い帽子の楽士　12fps・48コマ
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

  // Warm joyful street-busker high-bit palette!
  const beret = R("#470918", "#701024", "#9e1c30", "#cc2c3c", "#ed4c54", "#ff7d7d", "#ffb5b2");
  const hair = R("#26120e", "#3d1e15", "#592d1e", "#784029", "#9c5736", "#bf7448", "#de9662", "#f5be8a");
  const skin = R("#c2736b", "#db8e7f", "#eda994", "#f8c2ac", "#ffd7c4", "#ffeadd", "#fff5ed");
  const cheek = R("#ed828f", "#f7a4ae", "#ffc7cf");
  const coat = R("#4a0f18", "#731722", "#a1242c", "#cc3838", "#eb5a4d", "#ff8c7a");
  const cream = R("#8f7e6e", "#bdab97", "#dfd1be", "#f5ecde", "#fffcf5");
  const skirt = R("#11214f", "#1a3578", "#274ea3", "#3a6ccc", "#5890eb", "#82b4fc", "#b5d6ff");
  const boot = R("#1e100c", "#331a13", "#4d291c", "#6b3c28", "#8c5438", "#b0714d");
  const accRed = R("#450c17", "#6e1320", "#9c1f2b", "#c92f36", "#ec524e", "#ff8678");
  const bellows = R("#15161f", "#262a38", "#3d4357", "#5c647d", "#8891ab", "#c4cde0");
  const gold = R("#a36b14", "#d99b24", "#fad046", "#fff2a6");
  const noteGold = R("#99580e", "#e08c1b", "#ffc436", "#fff09c");
  const noteBlue = R("#1a4d8f", "#2d82d6", "#64b8ff", "#d4f0ff");
  const notePink = R("#8f2148", "#d63c6a", "#ff789a", "#ffd4df");
  const outDark = hex("#261515");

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

  function drawNote(nx, ny, type, ramp, sc = 1) {
    nx = Math.round(nx); ny = Math.round(ny);
    const rx = Math.round(4 * sc), ry = Math.round(3 * sc);
    // Glossy note head oval
    for (let oy = -ry; oy <= ry; oy++) {
      for (let ox = -rx; ox <= rx; ox++) {
        if ((ox / (rx + 0.3)) ** 2 + (oy / (ry + 0.3)) ** 2 <= 1) {
          putL(nx + ox, ny + oy, pick(ramp, clamp(0.8 - ox * 0.14 - oy * 0.16, 0.1, 1), nx + ox, ny + oy, 0.25));
        }
      }
    }
    putL(nx - 1, ny - 1, hex("#ffffff"));
    // Stem rising upward
    const sh = Math.round(11 * sc);
    for (let i = 0; i <= sh; i++) {
      putL(nx + rx - 1, ny - i, ramp[2]);
      putL(nx + rx, ny - i, ramp[1]);
    }
    if (type === 0) {
      // Curved pennant flag on single eighth note
      for (let i = 0; i <= 6; i++) {
        const fy = ny - sh + i;
        const fx = nx + rx + i * 0.9;
        putL(fx, fy, ramp[2]);
        putL(fx + 1, fy + 1, ramp[1]);
      }
    } else {
      // Beamed pair!
      const dx = Math.round(8 * sc);
      for (let oy = -ry; oy <= ry; oy++) {
        for (let ox = -rx; ox <= rx; ox++) {
          if ((ox / (rx + 0.3)) ** 2 + (oy / (ry + 0.3)) ** 2 <= 1) {
            putL(nx + dx + ox, ny - 2 + oy, pick(ramp, clamp(0.8 - ox * 0.14 - oy * 0.16, 0.1, 1), nx + dx + ox, ny - 2 + oy, 0.25));
          }
        }
      }
      putL(nx + dx - 1, ny - 3, hex("#ffffff"));
      for (let i = 0; i <= sh; i++) {
        putL(nx + rx + dx - 1, ny - 2 - i, ramp[2]);
        putL(nx + rx + dx, ny - 2 - i, ramp[1]);
      }
      for (let i = 0; i <= dx; i++) {
        const by = ny - sh - Math.round((i / dx) * 2);
        putL(nx + rx - 1 + i, by, ramp[2]);
        putL(nx + rx - 1 + i, by + 1, ramp[1]);
      }
    }
    flushTo(out, outDark);
  }

  const cx = 82;
  const TOTAL = 48;

  return function(frame = 0) {
    out.fill(0);
    const t = ((frame % TOTAL) + TOTAL) % TOTAL;
    const ph = (t / TOTAL) * Math.PI * 2;

    // Lively musical rhythm synced to accordion bellows breathing!
    const breathe = 0.5 + 0.5 * Math.sin(ph); // 0 = squeezed shut, 1 = stretched open
    const bob = Math.round(Math.sin(ph * 2) * 1.6);
    const sway = Math.sin(ph) * 2.2;
    const blink = t >= 29 && t <= 32;

    // Clean grounded stage shadow ellipse under boots
    for (let y = 140; y <= 145; y++) {
      for (let x = cx - 23; x <= cx + 23; x++) {
        const d = Math.hypot((x - cx) / 23, (y - 142.5) / 2.6);
        if (d <= 0.95) out[y * N + x] = d < 0.65 ? hex("#241e2e") : hex("#3b3247");
      }
    }

    // 1. Cream knee socks & laced dark brown leather boots planted neatly (y = 114..143)
    for (const side of [-1, 1]) {
      const lx = cx + side * 12;
      // Cream knit sock
      for (let y = 114; y <= 129; y++) {
        for (let ox = -5; ox <= 5; ox++) {
          const u = ox / 5;
          putL(lx + ox, y, pick(cream, clamp(0.62 - u * 0.24 - (y < 118 ? 0.16 : 0), 0.15, 0.96), lx + ox, y, 0.3));
        }
      }
      // Cute rounded brown leather boot with toe cap highlight & dark sole
      for (let y = 127; y <= 142; y++) {
        const toe = y > 133 ? side * 3.5 : 0;
        const hw = y > 133 ? 8.5 : 6.2;
        for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
          const x = lx + toe + ox;
          const u = ox / hw;
          if (y === 141 || y === 142) {
            putL(x, y, boot[0]);
          } else {
            const lit = clamp(0.38 - u * 0.24 + (y > 134 && Math.abs(u - side * 0.25) < 0.45 ? 0.26 : 0), 0.08, 0.96);
            putL(x, y, pick(boot, lit, Math.round(x), y, 0.35));
          }
        }
      }
      putL(lx + side * 4, 134, hex("#e8c0a0")); // leather toe glint
    }
    flushTo(out, outDark);

    // 2. Wavy chestnut back hair draping behind shoulders (bobs gently!)
    const hy = bob;
    for (let y = 40 + hy; y <= 84 + hy; y++) {
      const f = (y - 40 - hy) / 44;
      const hw = 24 + Math.sin(f * Math.PI * 0.85) * 9;
      for (let x = Math.floor(cx - hw + sway * 0.5); x <= Math.ceil(cx + hw + sway * 0.5); x++) {
        const u = (x - (cx + sway * 0.5)) / hw;
        const wave = Math.sin(y * 0.35 + Math.abs(u) * 2.5) * 0.14;
        const lit = clamp(0.28 + (1 - Math.abs(u)) * 0.20 + wave - f * 0.12, 0.05, 0.8);
        putL(x, y, pick(hair, lit, x, y, 0.38));
      }
    }
    flushTo(out, outDark);

    // 3. Gracefully pleated royal-blue skirt fanning out in joyful breeze (y = 90..118)
    for (let y = 90 + hy; y <= 118; y++) {
      const f = (y - (90 + hy)) / (28 - hy);
      const hw = 18 + Math.pow(f, 1.05) * 18;
      const off = sway * f * 1.4;
      for (let x = Math.floor(cx + off - hw); x <= Math.ceil(cx + off + hw); x++) {
        const u = (x - (cx + off)) / hw;
        const pleat = Math.sin(u * Math.PI * 5.0) * 0.26;
        const slope = Math.cos(u * Math.PI * 5.0) * -0.18;
        const twill = ((x + y) & 3) === 0 ? 0.04 : -0.02;
        const hemTrim = y > 114 - Math.abs(u) * 1.5;
        const lit = clamp(0.46 - u * 0.16 + pleat + slope + twill - (f < 0.2 ? 0.18 : 0), 0.06, 0.96);
        putL(x, y, hemTrim && y === 115 ? cream[3] : pick(skirt, lit, x, y, 0.42));
      }
    }
    flushTo(out, hex("#0e1736"));

    // 4. Cozy crimson busker jacket torso & cream collar peeking above accordion
    for (let y = 62 + hy; y <= 94 + hy; y++) {
      const f = (y - (62 + hy)) / 32;
      const hw = 17 + f * 3;
      for (let x = Math.floor(cx + sway * 0.4 - hw); x <= Math.ceil(cx + sway * 0.4 + hw); x++) {
        const u = (x - (cx + sway * 0.4)) / hw;
        const isBlouse = f < 0.35 && Math.abs(u) < 0.36;
        if (isBlouse) {
          putL(x, y, pick(cream, clamp(0.76 - Math.abs(u) * 0.25, 0.3, 1), x, y, 0.3));
        } else {
          const lit = clamp(0.48 - u * 0.22 - (f > 0.7 ? 0.12 : 0) + (hash2(x, y) - 0.5) * 0.05, 0.08, 0.96);
          putL(x, y, pick(coat, lit, x, y, 0.38));
        }
      }
    }
    // White blouse peter-pan collar flaps & tiny crimson bow tie
    for (const side of [-1, 1]) {
      for (let oy = 0; oy <= 6; oy++) {
        for (let ox = 2; ox <= 11; ox++) {
          if (ox + oy < 14) putL(cx + sway * 0.4 + side * ox, 63 + hy + oy, cream[oy < 4 ? 4 : 2]);
        }
      }
    }
    flushTo(out, outDark);

    // 5. Head, porcelain-peach face, rosy cheeks, expressive blinking dark eyes & joyful smile!
    const fcx = cx + sway * 0.5;
    const fcy = 50 + hy;
    for (let y = fcy - 18; y <= fcy + 16; y++) {
      for (let x = Math.floor(fcx - 19); x <= Math.ceil(fcx + 19); x++) {
        const u = (x - fcx) / 17.5;
        const v = (y - fcy) / 16.0;
        const d = Math.hypot(u / (v > 0 ? 1 - v * 0.12 : 1), v);
        if (d > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        const lit = clamp(0.32 + Math.max(0, -0.35 * u - 0.45 * v + 0.8 * z) * 0.72, 0.14, 0.99);
        putL(x, y, pick(skin, lit, x, y, 0.36));
      }
    }
    // Rosy blushing cheeks
    for (const side of [-1, 1]) {
      const bx = fcx + side * 10, by = fcy + 4;
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -4; ox <= 4; ox++) {
          const q = Math.hypot(ox / 4, oy / 2.6);
          if (q < 0.8 && ((BAYER[((by + oy) & 3) * 4 + ((Math.round(bx) + ox) & 3)] + 0.5) / 16 < (1 - q) * 1.4)) {
            putL(bx + ox, by + oy, q < 0.4 ? cheek[0] : cheek[1]);
          }
        }
      }
    }
    // Expressive big sparkling eyes + delicate lashes & curved eyebrows
    for (const side of [-1, 1]) {
      const ex = Math.round(fcx + side * 7), ey = fcy - 1;
      // Soft arched chestnut eyebrows
      for (let ox = -3; ox <= 3; ox++) {
        putL(ex + ox, ey - 6 + (Math.abs(ox) === 3 ? 1 : 0), hair[2]);
      }
      if (blink) {
        for (let ox = -3; ox <= 3; ox++) {
          putL(ex + ox, ey + (Math.abs(ox) > 1 ? 1 : 0), hair[1]);
          putL(ex + ox, ey + 1 + (Math.abs(ox) > 1 ? 1 : 0), hair[0]);
        }
      } else {
        for (let oy = -4; oy <= 3; oy++) {
          for (let ox = -3; ox <= 3; ox++) {
            if (Math.hypot(ox / 3.0, oy / 3.8) <= 1) {
              const col = oy < -1 ? hex("#1c0e0e") : oy < 2 ? hex("#4f2818") : hex("#854728");
              putL(ex + ox, ey + oy, col);
            }
          }
        }
        putL(ex + side * 3, ey - 3, hex("#1c0e0e")); // cute outer eyelash wing
        putL(ex - 1, ey - 2, hex("#ffffff"));
        putL(ex, ey - 2, hex("#ffffff"));
        putL(ex + 1, ey + 1, hex("#ffd6a6")); // warm joyful lower iris gleam
      }
    }
    // Cute tiny nose highlight dot & joyful curved singing smile!
    putL(fcx, fcy + 3, skin[2]);
    for (let ox = -4; ox <= 4; ox++) {
      const arch = Math.abs(ox) >= 3 ? -1 : 0;
      putL(fcx + ox, fcy + 7 + arch, hex("#a82c42"));
      if (Math.abs(ox) <= 2) {
        putL(fcx + ox, fcy + 8, hex("#e35d73"));
        putL(fcx + ox, fcy + 9, hex("#7d182b"));
      }
    }
    putL(fcx - 1, fcy + 7, hex("#fff5f5")); // tiny bright smile glint
    flushTo(out, hex("#522621"));

    // 6. Chestnut glossy front bangs framing forehead & cheeks
    for (let y = fcy - 20; y <= fcy + 4; y++) {
      for (let x = Math.floor(fcx - 21); x <= Math.ceil(fcx + 21); x++) {
        const u = (x - fcx) / 20.5;
        const v = (y - (fcy - 10)) / 14;
        if (u * u + v * v > 1.05 && y < fcy - 4) continue;
        // Soft curved wispy parted bangs revealing eyes & forehead smile
        const bangCut = fcy - 8 + Math.sin(u * Math.PI * 3.0) * 3.0;
        const isSideLock = Math.abs(u) > 0.72 && y <= fcy + 14;
        if (y > bangCut && !isSideLock) continue;
        const shine = Math.exp(-Math.pow((y - (fcy - 11)) / 3.0, 2)) * 0.28;
        const strand = Math.sin(x * 0.85) * 0.08;
        putL(x, y, pick(hair, clamp(0.46 + shine + strand - Math.abs(u) * 0.16, 0.08, 0.98), x, y, 0.36));
      }
    }
    flushTo(out, outDark);

    // 7. Iconic jaunty tilted crimson wool beret snug on crown with band crease & top stem!
    const bcx = fcx - 2, bcy = fcy - 16;
    for (let oy = -14; oy <= 12; oy++) {
      for (let ox = -26; ox <= 26; ox++) {
        const rx = ox * 0.96 + oy * 0.24;
        const ry = -ox * 0.24 + oy * 0.96;
        const d = Math.hypot(rx / 24.5, ry / 10.5);
        if (d > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        const felt = (hash2(Math.round(bcx + ox), Math.round(bcy + oy)) - 0.5) * 0.09;
        const band = ry > 4.6 ? -0.26 : 0;
        const lit = clamp(0.28 + Math.max(0, -0.45 * rx / 24 - 0.55 * ry / 10 + 0.72 * z) * 0.78 + band + felt, 0.06, 1);
        putL(bcx + ox, bcy + oy, pick(beret, lit, Math.round(bcx + ox), Math.round(bcy + oy), 0.44));
      }
    }
    // Dark brown-red leather beret band rim edge & stem
    putL(bcx + 4, bcy - 10, beret[1]);
    putL(bcx + 5, bcy - 11, beret[2]);
    putL(bcx + 5, bcy - 12, beret[1]);
    flushTo(out, outDark);

    // Leather shoulder straps holding accordion snugly across jacket
    const acy = 78 + hy;
    for (let y = 63 + hy; y <= acy - 12; y++) {
      const f = (y - (63 + hy)) / Math.max(1, acy - 12 - (63 + hy));
      putL(cx + sway * 0.4 - 13 + f * 2, y, boot[2]);
      putL(cx + sway * 0.4 - 12 + f * 2, y, boot[1]);
      putL(cx + sway * 0.4 + 12 - f * 2, y, boot[2]);
      putL(cx + sway * 0.4 + 13 - f * 2, y, boot[1]);
    }
    flushTo(out, outDark);

    // 8. Detailed classic piano accordion with smoothly expanding & contracting pleated bellows!
    const belW = Math.round(14 + breathe * 12); // stretches from 14px to 26px!
    const leftEdge = Math.round(cx + sway * 0.4 - belW / 2);
    const rightEdge = Math.round(cx + sway * 0.4 + belW / 2);

    // Center charcoal-silver accordion bellows (8 sharp alternating zigzag pleats!)
    const pleats = 8;
    for (let y = acy - 12; y <= acy + 12; y++) {
      for (let x = leftEdge; x <= rightEdge; x++) {
        const f = (x - leftEdge) / Math.max(1, rightEdge - leftEdge);
        const zig = ((f * pleats) % 1);
        const lit = zig < 0.5 ? 0.24 + zig * 1.15 : 0.82 - (zig - 0.5) * 1.15;
        // Metal corner guards on top/bottom bellows folds
        const cap = (y <= acy - 10 || y >= acy + 10) && zig > 0.38 && zig < 0.62;
        putL(x, y, cap ? gold[2] : pick(bellows, clamp(lit - (y - acy) * 0.015, 0.06, 0.96), x, y, 0.28));
      }
    }

    // Left lacquered crimson piano casing + ivory keyboard keys!
    for (let y = acy - 14; y <= acy + 14; y++) {
      for (let x = leftEdge - 14; x < leftEdge; x++) {
        const u = (x - (leftEdge - 14)) / 14;
        if (u > 0.68 && y > acy - 12 && y < acy + 12) {
          // Crisp miniature white & black piano keys!
          const isBlack = ((y - acy + 12) % 4 === 1) && u > 0.78;
          putL(x, y, isBlack ? hex("#1a1c26") : ((y - acy) % 3 === 0 ? cream[2] : cream[4]));
        } else {
          const lit = clamp(0.45 + (1 - Math.abs(u - 0.35)) * 0.34 - (y - acy) * 0.018, 0.1, 0.96);
          putL(x, y, pick(accRed, lit, x, y, 0.35));
        }
      }
    }

    // Right lacquered crimson bass casing + pearl bass button grid!
    for (let y = acy - 14; y <= acy + 14; y++) {
      for (let x = rightEdge + 1; x <= rightEdge + 13; x++) {
        const u = (x - rightEdge) / 13;
        const lit = clamp(0.36 + (1 - Math.abs(u - 0.38)) * 0.36 - (y - acy) * 0.018, 0.08, 0.95);
        putL(x, y, pick(accRed, lit, x, y, 0.35));
      }
    }
    // Tiny pearl ivory bass buttons
    for (let by = acy - 9; by <= acy + 9; by += 4) {
      putL(rightEdge + 4, by, cream[4]);
      putL(rightEdge + 8, by + 1, cream[3]);
    }
    // Little peach hands gently gripping accordion sides
    for (const hx of [leftEdge - 14, rightEdge + 13]) {
      for (let oy = -4; oy <= 4; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          if (ox * ox + oy * oy <= 12) {
            putL(hx + ox, acy + 1 + oy, pick(skin, clamp(0.68 - ox * 0.12 - oy * 0.1, 0.2, 0.98), hx + ox, acy + 1 + oy, 0.25));
          }
        }
      }
    }
    flushTo(out, outDark);

    // 9. Colorful glossy musical notes floating joyfully upward whenever the bellows breathe!
    const notes = [
      { bx: 32, ph0: 0.00, type: 1, ramp: noteGold, sc: 1.05 },
      { bx: 124, ph0: 0.35, type: 0, ramp: noteBlue, sc: 0.95 },
      { bx: 132, ph0: 0.68, type: 0, ramp: notePink, sc: 0.85 },
      { bx: 28, ph0: 0.52, type: 0, ramp: noteBlue, sc: 0.80 }
    ];
    for (const nt of notes) {
      const life = ((t / TOTAL) + nt.ph0) % 1;
      const env = Math.sin(life * Math.PI);
      if (env < 0.22) continue;
      const nx = nt.bx + Math.sin(life * Math.PI * 2) * 5;
      const ny = 82 - life * 54;
      drawNote(nx, ny, nt.type, nt.ramp, nt.sc * (0.7 + env * 0.35));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return accordion_busker_girl_hi;
},
function(){
const braided_copper_strap_hi = (() => {
  // 編み込み銅線の平たい金属帯　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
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
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Rich copper wire ramp (dark plum-bronze -> fiery copper -> glowing red-gold specular)
  const CU = R(
    "#2d0f0b", "#491810", "#6b2314", "#8e3118", "#b2421c",
    "#d25823", "#eb722c", "#f9933c", "#ffb65c", "#ffd686", "#fff0bc"
  );
  // Warm antique brass crimp collar & lug terminals
  const BR = R(
    "#33190a", "#522a0f", "#763f14", "#9c5a1a", "#c07a24",
    "#dd9b34", "#f0bd4d", "#ffd970", "#ffeba0", "#fff8d4"
  );
  // Steel rivet pins / solder dots
  const OUT_CU = hex("#260c09");
  const OUT_LIT = hex("#5b2514");
  const OUT_BR = hex("#311a0a");
  const HOLE_BG = 0;

  // Centerline S-curve from bottom-left to top-right
  function spine(u) {
    const x0 = 31, y0 = 129, x1 = 133, y1 = 35;
    const bx = x0 + (x1 - x0) * u;
    const by = y0 + (y1 - y0) * u;
    const nx = -(y1 - y0) / 138.6, ny = (x1 - x0) / 138.6;
    const bow = Math.sin(u * Math.PI * 2 - 0.55) * 7.2 + Math.sin(u * Math.PI) * 2.8;
    return [bx + nx * bow, by + ny * bow];
  }
  const SAMPLES = 240;
  const spX = new Float32Array(SAMPLES + 1);
  const spY = new Float32Array(SAMPLES + 1);
  const txA = new Float32Array(SAMPLES + 1);
  const tyA = new Float32Array(SAMPLES + 1);
  for (let i = 0; i <= SAMPLES; i++) {
    const p = spine(i / SAMPLES);
    spX[i] = p[0]; spY[i] = p[1];
  }
  for (let i = 0; i <= SAMPLES; i++) {
    const i0 = Math.max(0, i - 1), i1 = Math.min(SAMPLES, i + 1);
    const dx = spX[i1] - spX[i0], dy = spY[i1] - spY[i0];
    const l = Math.hypot(dx, dy) || 1;
    txA[i] = dx / l; tyA[i] = dy / l;
  }

  // Inverse-project screen (x, y) to strap coordinates (u, v)
  function project(x, y) {
    let bestD = 1e9, bestI = 0;
    for (let i = 0; i <= SAMPLES; i += 2) {
      const dx = x - spX[i], dy = y - spY[i];
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; bestI = i; }
    }
    const lo = Math.max(0, bestI - 2), hi = Math.min(SAMPLES, bestI + 2);
    for (let i = lo; i <= hi; i++) {
      const dx = x - spX[i], dy = y - spY[i];
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; bestI = i; }
    }
    const dx = x - spX[bestI], dy = y - spY[bestI];
    const nx = -tyA[bestI], ny = txA[bestI];
    const v = dx * nx + dy * ny;
    const uProj = bestI / SAMPLES + (dx * txA[bestI] + dy * tyA[bestI]) / 150;
    return [uProj, v, bestI, nx, ny];
  }

  // Static precomputed base buffers + shimmer metadata
  const baseCol = new Uint32Array(N * N);
  const baseMat = new Uint8Array(N * N); // 0=empty, 1=braid, 2=collar, 3=lug
  const baseU = new Float32Array(N * N);
  const baseVal = new Float32Array(N * N);
  const baseCrest = new Float32Array(N * N);
  const occ = new Uint8Array(N * N);

  function terminalLug(x, y, cx, cy, dirX, dirY) {
    const dx = x - cx, dy = y - cy;
    const nx = -dirY, ny = dirX;
    const s = dx * dirX + dy * dirY; // along outward direction
    const w = dx * nx + dy * ny;     // across
    // Flared brass spade lug with rounded head + bolt hole
    const headDist = Math.hypot(s - 6.5, w * 0.96);
    const holeDist = Math.hypot(s - 7.5, w);
    if (holeDist < 4.4) return { hit: false, hole: true, s, w };
    // Neck tapers from strap width into rounded paddle
    const neckHalf = s < 3 ? 13.8 - s * 1.1 : 12.2;
    const inNeck = s >= -6 && s <= 7 && Math.abs(w) <= neckHalf;
    const inHead = headDist <= 12.6;
    // Small flared flange wings on lug collar
    const inWings = s >= -5.5 && s <= -1.2 && Math.abs(w) <= 15.2;
    if (!inNeck && !inHead && !inWings) return { hit: false, hole: false, s, w };
    return { hit: true, hole: false, s, w, headDist, holeDist };
  }

  // Endpoints & outward tangents
  const bX = spX[0], bY = spY[0], bTX = -txA[0], bTY = -tyA[0];
  const tX = spX[SAMPLES], tY = spY[SAMPLES], tTX = txA[SAMPLES], tTY = tyA[SAMPLES];

  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const idx = y * N + x;
      const [u, v, bi, nx, ny] = project(x, y);

      // Check both brass lugs first
      const lBot = terminalLug(x, y, bX, bY, bTX, bTY);
      const lTop = terminalLug(x, y, tX, tY, tTX, tTY);
      const lug = lBot.hit ? { ...lBot, end: 0 } : lTop.hit ? { ...lTop, end: 1 } : null;

      if (lug) {
        occ[idx] = 1;
        baseMat[idx] = 3;
        baseU[idx] = lug.end === 0 ? 0.0 : 1.0;
        const rimX = lug.w / 12.8;
        const rimS = (lug.s - 2) / 14;
        // Directional brushed brass lighting (top-left light!)
        let lv = 0.50 - 0.24 * rimX * (lug.end === 1 ? -1 : 1) + 0.14 * (lug.end === 1 ? 0.6 : -0.1);
        const shadeDir = (x - (lug.end === 1 ? tX : bX)) * -0.55 + (y - (lug.end === 1 ? tY : bY)) * -0.83;
        lv += clamp(shadeDir * 0.032, -0.22, 0.28);
        // Beveled rim around bolt hole
        if (lug.holeDist < 6.4) {
          const be = (lug.holeDist - 4.4) / 2.0;
          lv = be < 0.45 ? 0.18 + be * 0.8 : 0.72 + (1 - be) * 0.25;
        }
        // Subtle chamfer around outer rim
        if (lug.headDist > 10.6) lv -= 0.24 * ((lug.headDist - 10.6) / 2.0);
        // Rivet solder dots near the lug neck
        for (const ry of [-6.8, 6.8]) {
          const rd = Math.hypot(lug.s - 0.4, lug.w - ry);
          if (rd < 2.6) {
            lv = 0.82 - rd * 0.20 + (lug.w < ry ? 0.14 : -0.12);
          }
        }
        // Crimp ridge bands near base
        if (lug.s < -1.0 && lug.s > -5.5) {
          const ridge = Math.sin((lug.s + 3.2) * 3.2);
          lv = lv * 0.82 + 0.18 * (0.5 + 0.5 * ridge);
        }
        lv += (hash2(x, y) - 0.5) * 0.06;
        baseVal[idx] = clamp(lv, 0, 1);
        baseCol[idx] = pick(BR, baseVal[idx], x, y, 0.5);
        continue;
      }

      // Check holes inside lugs (skip drawing)
      if (lBot.hole || lTop.hole) continue;

      // Strap width slightly wider in the relaxed middle
      const halfW = 15.2 + 2.8 * Math.sin(clamp(u, 0, 1) * Math.PI);
      // Slight woven edge scalloping where outer loops fold back
      const foldWave = Math.sin(u * 48 * Math.PI * 0.5) * 1.15;
      const inStrap = u >= 0.01 && u <= 0.99 && Math.abs(v) <= halfW + foldWave;
      if (!inStrap) continue;

      // Crimped brass ferrule collars at both ends of the braid
      if ((u >= 0.01 && u <= 0.095) || (u >= 0.905 && u <= 0.99)) {
        const cu = u < 0.5 ? (u - 0.01) / 0.085 : (0.99 - u) / 0.085;
        const vn = v / (halfW + 0.8);
        occ[idx] = 1;
        baseMat[idx] = 2;
        baseU[idx] = u;
        let lv = 0.52 - 0.34 * vn * (nx * 0.4 + ny * 0.9 < 0 ? 1 : -1) - 0.12 * vn * vn;
        // Double stamped crimp grooves across collar
        const crimp = Math.cos(cu * Math.PI * 4.0);
        lv += 0.18 * crimp;
        if (cu < 0.14 || cu > 0.86) lv -= 0.16;
        // Top-left glossy specular streak along collar
        if (vn < -0.18 && vn > -0.62) lv += 0.22;
        // Tiny solder bead edge seam where collar grips braid
        if (cu > 0.88) lv -= 0.12;
        baseVal[idx] = clamp(lv, 0, 1);
        baseCol[idx] = pick(BR, baseVal[idx], x, y, 0.45);
        continue;
      }

      // MAIN HERRINGBONE COPPER BRAID!
      occ[idx] = 1;
      baseMat[idx] = 1;
      baseU[idx] = u;
      const vn = v / halfW; // -1..1 across strap
      const acrossLen = v * 0.34;
      const alongLen = (u - 0.08) * 32.0;

      // Crisp diagonal criss-cross coordinates (±45 deg over-under weave)
      const pA = alongLen + acrossLen;
      const pB = alongLen - acrossLen;
      const cellA = Math.floor(pA), cellB = Math.floor(pB);
      const fA = pA - cellA, fB = pB - cellB;

      // Alternating over-under woven basket parity
      const overA = ((cellA + cellB) & 1) === 0;
      const distA = Math.abs(fA - 0.5) * 2.0; // 0 at crest, 1 at seam
      const distB = Math.abs(fB - 0.5) * 2.0;

      // Round profile of the ribbon-like bundle of fine copper wires
      const bundleA = Math.sqrt(Math.max(0, 1 - distA * distA));
      const bundleB = Math.sqrt(Math.max(0, 1 - distB * distB));

      // Individual hairline copper wire filaments inside each bundle (4 micro-strands!)
      const microPhase = overA ? fA * 4.0 : fB * 4.0;
      const microFrac = microPhase - Math.floor(microPhase);
      const microRidge = Math.sin(microFrac * Math.PI);

      // Over-under height shadow
      const alongCross = overA ? Math.sin(fB * Math.PI) : Math.sin(fA * Math.PI);
      const baseH = (overA ? bundleA : bundleB) * (0.48 + 0.52 * Math.pow(alongCross, 0.55));
      const seamAO = overA ? Math.min(1, distB < 0.85 ? 1 : (1 - distB) / 0.15) : Math.min(1, distA < 0.85 ? 1 : (1 - distA) / 0.15);

      // Global top-left lighting across curved flat belt + edge roll rounding
      const edgeRoll = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(vn) * 0.94, 4.0)));
      const sideLight = -vn * 0.24 * (ny > 0 ? 1 : -1) + (u - 0.5) * 0.14;
      // Deeper AO tucked right beside the brass crimp collars
      const collarAO = Math.min(1, Math.min(u - 0.095, 0.905 - u) * 22.0);
      const shadowGap = Math.max(0, 0.18 - seamAO) * 1.8;

      let lv = 0.08 + baseH * 0.58 * edgeRoll + microRidge * 0.20 + sideLight * 0.65;
      lv -= (1 - collarAO) * 0.22;
      lv -= shadowGap;
      // Dark recess between crossing copper bundles
      if (Math.max(distA, distB) > 0.86) lv *= 0.42;
      // Extra metallic rim highlight along upper-left strap edge
      if (vn < -0.68 && vn > -0.96 && baseH > 0.42) lv += 0.16;
      // Fine coppery grain
      lv += (hash2(x, y) - 0.5) * 0.04;

      // Remember crest factor for shimmering red-gold wave animation!
      baseCrest[idx] = clamp(baseH * microRidge * (0.65 + 0.35 * alongCross), 0, 1);
      baseVal[idx] = clamp(lv, 0, 1);
      baseCol[idx] = pick(CU, baseVal[idx], x, y, 0.42);
    }
  }

  // Selective colored outline (warm dark umber bottom/right, warm copper-brown top-left)
  const outlineCol = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        const isBrass = (baseMat[i - 1] >= 2 || baseMat[i + 1] >= 2 || baseMat[i - N] >= 2 || baseMat[i + N] >= 2);
        const topLeft = occ[i + 1] || occ[i + N];
        outlineCol[i] = isBrass ? OUT_BR : (topLeft ? OUT_LIT : OUT_CU);
      }
    }
  }
  // 2px firm shadow outline along lower-right underside for grounded weight
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i] || outlineCol[i]) continue;
      if ((outlineCol[i - N] && occ[i - N * 2]) || (outlineCol[i - 1] && occ[i - 2])) {
        if (x + y > 168) outlineCol[i] = OUT_CU;
      }
    }
  }

  // Active pixel index list for super fast frame updates (<1ms!)
  const animPixels = [];
  for (let i = 0; i < N * N; i++) {
    if (baseMat[i] > 0) animPixels.push(i);
  }

  function sparkle(x, y, rad, col, rim) {
    if (rad < 1) return;
    x = Math.round(x); y = Math.round(y);
    const r = Math.round(rad);
    for (let k = -r; k <= r; k++) {
      const px = x + k, py = y + k;
      if (px > 2 && px < N - 3) out[y * N + px] = Math.abs(k) < r * 0.45 ? col : rim;
      if (py > 2 && py < N - 3) out[py * N + x] = Math.abs(k) < r * 0.45 ? col : rim;
    }
    if (r >= 3) {
      out[(y - 1) * N + (x - 1)] = rim;
      out[(y - 1) * N + (x + 1)] = rim;
      out[(y + 1) * N + (x - 1)] = rim;
      out[(y + 1) * N + (x + 1)] = rim;
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const phase = t / PERIOD; // 0..1
    out.set(outlineCol);

    // Traveling red-gold specular wave along the diagonal strap
    const w1 = phase * 1.45 - 0.22;
    const w2 = ((phase + 0.5) % 1) * 1.45 - 0.22;

    for (let k = 0; k < animPixels.length; k++) {
      const i = animPixels[k];
      const m = baseMat[i];
      if (m === 1) {
        const u = baseU[i];
        const d1 = u - w1, d2 = u - w2;
        const g1 = Math.exp(-(d1 * d1) / 0.011);
        const g2 = Math.exp(-(d2 * d2) / 0.016) * 0.65;
        const waveBoost = Math.max(g1, g2) * baseCrest[i];
        if (waveBoost > 0.08) {
          const x = i % N, y = (i / N) | 0;
          out[i] = pick(CU, baseVal[i] + waveBoost * 0.46, x, y, 0.35);
        } else {
          out[i] = baseCol[i];
        }
      } else {
        // Subtle warm sheen sweep on brass collars & spade lugs
        const u = baseU[i];
        const d = u - w1;
        const g = Math.exp(-(d * d) / 0.022);
        if (g > 0.20) {
          const x = i % N, y = (i / N) | 0;
          out[i] = pick(BR, baseVal[i] + g * 0.22, x, y, 0.35);
        } else {
          out[i] = baseCol[i];
        }
      }
    }

    // Traveling crisp glints hopping across the woven copper crests
    const goldW = hex("#fffbe0"), goldR = hex("#ffd466");
    const glintUs = [0.22, 0.42, 0.62, 0.80];
    for (let g = 0; g < glintUs.length; g++) {
      const gu = glintUs[g];
      const dist = Math.abs(gu - w1);
      if (dist < 0.09) {
        const p = spine(gu);
        const r = Math.round((1 - dist / 0.09) * 4.5);
        const side = (g & 1) ? -5 : 4;
        sparkle(p[0] + side, p[1] - 4, r, goldW, goldR);
      }
    }
    // Terminal brass flash
    const tFlash = Math.max(0, 1 - Math.abs(phase - 0.82) / 0.08);
    if (tFlash > 0.2) sparkle(tX + 5, tY - 12, Math.round(tFlash * 4), goldW, goldR);
    const bFlash = Math.max(0, 1 - Math.abs(phase - 0.16) / 0.08);
    if (bFlash > 0.2) sparkle(bX - 6, bY - 6, Math.round(bFlash * 3.5), goldW, goldR);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return braided_copper_strap_hi;
},
function(){
const garden_bulb_planter_hi = (() => {
  // 球根を植える円筒形の穴掘り器　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const zbuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Brushed stainless steel ramp (deep blue-slate -> cool silver -> mirror white)
  const STEEL = R(
    "#1a212e", "#2b3546", "#404d63", "#586882", "#72849e",
    "#90a2ba", "#b1c1d4", "#d1dde8", "#ebf2f8", "#ffffff"
  );
  // Dark interior steel cylinder wall
  const DARK_ST = R("#0e131c", "#19202d", "#273142", "#3a465b", "#505f77");
  // Moulded garden-green ergonomic T-handle
  const GREEN = R(
    "#0f2b17", "#184122", "#245c30", "#337a3d", "#48994c",
    "#63b65d", "#84cf75", "#abe396", "#d2f3ba", "#effbe2"
  );
  // Red spring-loaded depth release button / thumb lever
  const RED = R(
    "#3d0a12", "#661420", "#911e2b", "#be2e38", "#e04a4f", "#f67876", "#ffb3ad"
  );
  const OUT_ST = hex("#18202e");
  const OUT_GR = hex("#0f2416");
  const OUT_RD = hex("#380a10");
  const TICK_COL = hex("#1e2836");
  const TICK_HI = hex("#eef4fa");
  const SOIL_RIM = R("#2d1f16", "#4a3222", "#684830");

  // Buffer helpers with part outline support
  const partBuf = new Uint32Array(N * N);
  const partTag = new Uint8Array(N * N);
  const occ = new Uint8Array(N * N);

  const H_LUT = new Float32Array(256);
  for (let i = 0; i < 256; i++) H_LUT[i] = hash2(i, 7) - 0.5;
  function clearParts() { partBuf.fill(0); partTag.fill(0); }

  function renderPlanter(dy, twist) {
    // twist in radians (-0.30 .. +0.30) rotates front ticks, steel sheen, and serrated teeth!
    clearParts();
    const cx = 80;
    const handleY = 30 + dy;
    const cylTop = 66 + dy;
    const cylBot = 127 + dy;
    const cylR = 31;
    const tiltRx = 31, tiltRy = 8.4;

    // 1) REAR TEETH & INNER HOLLOW WALL OF CYLINDER (dark steel cavity)
    const yRear0 = Math.max(4, Math.floor(cylTop - tiltRy));
    const yRear1 = Math.min(N - 5, Math.ceil(cylBot + 12));
    for (let x = cx - cylR; x <= cx + cylR; x++) {
      if (x < 4 || x >= N - 4) continue;
      const u = (x - cx) / cylR;
      if (u < -1 || u > 1) continue;
      const sq = Math.sqrt(1 - u * u);
      const backTop = cylTop - sq * tiltRy;
      const frontTop = cylTop + sq * tiltRy;
      const backBot = cylBot - sq * (tiltRy * 0.85);
      const span = Math.max(1, frontTop - backTop);
      const seamClose = Math.abs(u - 0.12 - twist * 0.3) < 0.04 ? 0.14 : 0;
      const baseLv = 0.25 + 0.42 * (0.5 + 0.5 * u) - seamClose;
      const ya = Math.max(yRear0, Math.ceil(backTop));
      const yb = Math.min(yRear1, Math.floor(frontTop));
      for (let y = ya; y <= yb; y++) {
        const v = (y - backTop) / span;
        const lv = baseLv + 0.16 * (1 - v) - (v > 0.72 ? 0.18 : 0);
        const idx = y * N + x;
        partBuf[idx] = pick(DARK_ST, lv, x, y, 0.5);
        partTag[idx] = 1;
      }
      const ang = Math.PI + Math.asin(u) + twist;
      let tf = ((ang / (Math.PI * 2)) * 12) % 1;
      if (tf < 0) tf += 1;
      const tri = 1 - Math.abs(tf * 2 - 1);
      const tEnd = Math.min(yRear1, Math.floor(cylBot + 2 + tri * 7.5));
      const tColLv = 0.18 + 0.32 * tri;
      for (let y = Math.ceil(backBot); y <= tEnd; y++) {
        const idx = y * N + x;
        partBuf[idx] = pick(DARK_ST, tColLv, x, y, 0.4);
        partTag[idx] = 1;
      }
    }

    // 2) TWIN VERTICAL METAL STRUTS & GREEN T-HANDLE NECK
    const neckShift = Math.sin(twist) * 8.5;
    for (const side of [-1, 1]) {
      const sx0 = cx + side * 22 + neckShift * 0.35;
      const sx1 = cx + side * 6 + neckShift * 0.12;
      const yTop = handleY + 13;
      const yBot = cylTop + 4;
      for (let y = Math.floor(yTop); y <= Math.ceil(yBot); y++) {
        const k = (y - yTop) / Math.max(1, yBot - yTop);
        const mx = sx1 + (sx0 - sx1) * Math.pow(k, 0.85);
        const half = 4.6 + 1.2 * k;
        for (let x = Math.floor(mx - half); x <= Math.ceil(mx + half); x++) {
          if (x < 4 || x >= N - 4 || y < 4 || y >= N - 4) continue;
          const u = (x - mx) / half;
          let lv = 0.56 - 0.36 * u - 0.14 * (1 - k);
          if (side === 1) lv -= 0.08;
          // Brushed reflection stripe
          if (u < -0.25 && u > -0.68) lv += 0.24;
          // Rivet dot near cylinder rim
          if (k > 0.78 && Math.hypot(x - mx, y - (yBot - 4)) < 2.2) lv = 0.86;
          const idx = y * N + x;
          partBuf[idx] = pick(STEEL, lv, x, y, 0.4);
          partTag[idx] = 1;
        }
      }
    }

    // Central steel collar stem under green T-handle
    for (let y = Math.floor(handleY + 7); y <= Math.ceil(handleY + 25); y++) {
      const half = 9.5 + (y - handleY - 7) * 0.12;
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const u = (x - cx) / half;
        let lv = 0.48 - 0.32 * u + 0.12 * Math.cos(u * 2.2);
        if (y < handleY + 11) lv -= 0.28; // shadow under T-handle
        const idx = y * N + x;
        partBuf[idx] = pick(STEEL, lv, x, y, 0.45);
        partTag[idx] = 1;
      }
    }

    // 3) GREEN T-HANDLE (ergonomic molded grip with finger ribs & specular ridge!)
    const hHalfW = 39 + Math.cos(twist) * 3.5;
    const hHalfH = 10.5;
    const stT = Math.sin(twist);
    const xH0 = Math.max(4, Math.floor(cx - hHalfW - 3)), xH1 = Math.min(N - 5, Math.ceil(cx + hHalfW + 3));
    const yH0 = Math.max(4, Math.floor(handleY - hHalfH - 2)), yH1 = Math.min(N - 5, Math.ceil(handleY + hHalfH + 10));
    for (let x = xH0; x <= xH1; x++) {
      const u = (x - cx) / hHalfW;
      const au = Math.abs(u);
      const inColX = Math.abs(x - cx) <= 12.5;
      if (au > 1.0 && !inColX) continue;
      const swell = 1 + 0.14 * Math.exp(-Math.pow((au - 0.88) / 0.18, 2)) + 0.16 * Math.exp(-Math.pow(u / 0.24, 2));
      const edgeT = au > 0.84 ? (au - 0.84) / 0.18 : 0;
      const localH = hHalfH * swell * Math.sqrt(Math.max(0.05, 1 - edgeT * edgeT));
      const cyOff = handleY - stT * u * 2.2;
      const groove = (au > 0.28 && au < 0.80) ? Math.sin((au - 0.28) * 32) * 0.12 : 0;
      const capPen = au > 0.86 ? ((au - 0.86) / 0.14) * (u > 0 ? 0.22 : 0.06) : 0;
      const seamPen = Math.abs(au - 0.21) < 0.03 ? 0.24 : 0;
      const cu = (x - cx) / 12.5;
      for (let y = yH0; y <= yH1; y++) {
        const v = (y - cyOff) / localH;
        const inBar = au <= 1.0 && v >= -1.0 && v <= 1.0;
        const inCollar = inColX && y >= handleY + 4 && y <= handleY + 16.5;
        if (!inBar && !inCollar) continue;
        const idx = y * N + x;
        if (inBar) {
          let lv = 0.56 - 0.44 * v - 0.10 * u - capPen - seamPen;
          if (groove && v > 0.20) lv += groove;
          if (au > 0.28 && au < 0.80 && Math.abs(v + 0.12) < 0.10) lv -= 0.08;
          if (v < -0.30 && v > -0.68 && au < 0.88) lv += 0.24;
          lv += (H_LUT[(x * 7 + y * 13) & 255]) * 0.08;
          partBuf[idx] = pick(GREEN, lv, x, y, 0.42);
        } else {
          const cv = (y - (handleY + 10)) / 6.5;
          let lv = 0.46 - 0.28 * cu - 0.22 * cv - (cv < -0.4 ? 0.12 : 0);
          partBuf[idx] = pick(GREEN, lv, x, y, 0.42);
        }
        partTag[idx] = 2;
      }
    }

    // 4) FRONT BRUSHED STEEL CYLINDER + DEPTH GAUGE + SERRATED TEETH (outer loop on X hoists trig/exp!)
    const yFMin = Math.max(4, Math.floor(cylTop - 2)), yFMax = Math.min(N - 5, Math.ceil(cylBot + 16));
    for (let x = cx - cylR; x <= cx + cylR; x++) {
      if (x < 4 || x >= N - 4) continue;
      const u = (x - cx) / cylR;
      if (u < -1 || u > 1) continue;
      const curve = Math.sqrt(1 - u * u);
      const frontTop = cylTop + curve * tiltRy;
      const frontBot = cylBot + curve * (tiltRy * 0.85);
      const ang = Math.asin(u) + twist;
      const toothPos = (ang / (Math.PI * 2)) * 12;
      const tf = toothPos - Math.floor(toothPos);
      const tri = 1 - Math.abs(tf * 2 - 1);
      const toothLen = Math.pow(tri, 0.92) * 10.5;
      const yStart = Math.max(yFMin, Math.ceil(frontTop - 1.5));
      const yEnd = Math.min(yFMax, Math.floor(frontBot + toothLen));
      const specAng = ang + 0.52;
      const spec = Math.exp(-(specAng * specAng) / 0.14);
      const spec2 = Math.exp(-Math.pow((ang - 0.72) / 0.26, 2)) * 0.38;
      const streak = H_LUT[Math.round(ang * 40) & 255] * 0.08;
      let colBaseLv = 0.36 + 0.44 * spec + spec2 - 0.18 * u * u + streak;
      if (Math.abs(ang - 0.85) < 0.05) colBaseLv -= 0.26;
      if (Math.abs(ang - 0.80) < 0.04) colBaseLv += 0.14;
      const gaugeBand = Math.abs(ang - 0.08) < 0.28;
      const gaugeSpine = Math.abs(ang - 0.08) < 0.025;
      const gaugeHi = Math.abs(ang - 0.05) < 0.025;
      const lipLv = 0.78 - 0.22 * u;
      const toothBias = tf < 0.5 ? 0.16 : -0.18;

      for (let y = yStart; y <= yEnd; y++) {
        const idx = y * N + x;
        if (y < frontTop + 2.6) {
          partBuf[idx] = pick(STEEL, lipLv + (y < frontTop ? 0.16 : -0.10), x, y, 0.35);
          partTag[idx] = 1;
          continue;
        }
        let lv = colBaseLv + Math.sin((y - cylTop) * 0.45) * 0.025;
        if (y < frontTop + 7.5) lv -= 0.14 * (1 - (y - frontTop) / 7.5);

        const isTooth = y > frontBot;
        if (isTooth) {
          const tK = (y - frontBot) / (toothLen || 1);
          lv += toothBias - 0.08 * tK;
          if (tK > 0.76 && H_LUT[(x * 11 + y * 5) & 255] > -0.15) {
            partBuf[idx] = pick(SOIL_RIM, 0.35 + (1 - tK) * 2.2, x, y, 0.5);
            partTag[idx] = 1;
            continue;
          }
        }
        let col = pick(STEEL, lv, x, y, 0.42);
        if (!isTooth && gaugeBand) {
          const ry = y - (frontTop + 8);
          if (ry >= 4 && ry <= 54) {
            if (gaugeSpine) col = TICK_COL;
            else if (gaugeHi) col = TICK_HI;
            else {
              const mod = ry % 6, major = (ry % 12) === 0;
              if (mod === 0 && ang > 0.06 && ang < (major ? 0.32 : 0.22)) col = TICK_COL;
              else if (mod === 1 && ang > 0.06 && ang < (major ? 0.32 : 0.22)) col = TICK_HI;
            }
          }
        }
        if (!isTooth && y >= frontBot - 1 && y <= frontBot) col = pick(STEEL, lv + 0.16, x, y, 0.3);
        partBuf[idx] = col;
        partTag[idx] = 1;
      }
    }

    // 5) RED SPRING-RELEASE BUTTON / LEVER ON RIGHT BRACKET
    const bx = cx + 31 + Math.cos(twist) * 1.5;
    const by = cylTop + 14;
    // Steel mounting bracket
    for (let y = Math.floor(by - 5); y <= Math.ceil(by + 11); y++) {
      for (let x = Math.floor(bx - 5); x <= Math.ceil(bx + 3); x++) {
        const idx = y * N + x;
        partBuf[idx] = pick(STEEL, 0.42 - (y - by) * 0.03, x, y, 0.4);
        partTag[idx] = 1;
      }
    }
    // Red oval thumb trigger lever
    for (let y = Math.floor(by - 7.5); y <= Math.ceil(by + 7.5); y++) {
      for (let x = Math.floor(bx - 1); x <= Math.ceil(bx + 12); x++) {
        const rx = (x - (bx + 5.5)) / 6.2;
        const ry = (y - by) / 7.2;
        const d = rx * rx + ry * ry;
        if (d > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - d));
        let lv = 0.22 + 0.72 * Math.max(0, -0.45 * rx - 0.55 * ry + 0.70 * z);
        // Grip ridges on red knob
        if (Math.abs((y - by) % 3) < 0.8 && rx > 0.1) lv -= 0.16;
        const idx = y * N + x;
        partBuf[idx] = pick(RED, lv, x, y, 0.45);
        partTag[idx] = 3;
      }
    }

    // 6) SELECTIVE COLORED OUTLINE + 2px underside weight (fast tight bounds!)
    out.fill(0);
    for (let y = 14; y < 152; y++) {
      const row = y * N;
      for (let x = 32; x < 130; x++) {
        const i = row + x;
        if (partTag[i]) { out[i] = partBuf[i]; continue; }
        const nTag = partTag[i - 1] || partTag[i + 1] || partTag[i - N] || partTag[i + N];
        if (nTag) {
          out[i] = nTag === 2 ? OUT_GR : nTag === 3 ? OUT_RD : OUT_ST;
        }
      }
    }
    // Subtle dark base outline thickening on bottom teeth edge
    for (let y = 120; y < 152; y++) {
      const row = y * N;
      for (let x = 44; x < 118; x++) {
        const i = row + x;
        if (!out[i] && partTag[i - N] && !partTag[i + N]) {
          out[i] = OUT_ST;
        }
      }
    }

    // Tiny crisp steel gleam sweeping vertically down the bright highlight ribbon
    const gleamY = Math.floor(cylTop + 10 + ((twist + 0.34) / 0.68) * 44);
    const gx = Math.round(cx - 14 + Math.sin(twist) * 4);
    if (gleamY > cylTop + 4 && gleamY < cylBot - 4) {
      for (let k = -3; k <= 3; k++) {
        if (gx + k > 2 && gx + k < N - 3) out[gleamY * N + (gx + k)] = Math.abs(k) < 2 ? hex("#ffffff") : hex("#dff0ff");
        if (gleamY + k > 2 && gleamY + k < N - 3) out[(gleamY + k) * N + gx] = Math.abs(k) < 2 ? hex("#ffffff") : hex("#dff0ff");
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const ph = (t / PERIOD) * Math.PI * 2;
    // Twists smoothly left/right while dipping gently into soil & lifting back up!
    const twist = Math.sin(ph) * 0.30;
    const dy = Math.round(Math.sin(ph * 2 - 0.8) * 3.8 + 1);
    renderPlanter(dy, twist);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garden_bulb_planter_hi;
},
function(){
const dental_explorer_probe_hi = (() => {
  // 歯間を整える歯科用探針　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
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
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Mirror-chrome surgical stainless steel ramp
  const CHROME = R(
    "#1c2636", "#2f3d54", "#455873", "#607594", "#7e95b3",
    "#9fb5cf", "#c2d4e6", "#dfebf5", "#f3f8fc", "#ffffff"
  );
  // Crisp clinical teal-mint silicone ID grip band
  const TEAL = R(
    "#11393e", "#1a565b", "#26777a", "#3a9c9b", "#59c0b8", "#88ddd4", "#bff4ec", "#e8fffb"
  );
  const OUT_ST = hex("#1d2838");
  const OUT_HI = hex("#455b78");
  const OUT_TL = hex("#12393d");

  // Build crisp centerline polyline in probe local coords (along diagonal axis)
  // s from -80 (lower pigtail hook tip) to +80 (upper curved explorer tip)
  // All coordinates defined cleanly in a vertical shaft space (u = along, v = across)
  // then rotated ~43° to run bottom-left -> top-right!
  const pts = [];
  // Lower curved Shepherd's hook / pigtail tip (u < -46)
  const lowHook = [
    [-46, 0, 2.8], [-52, -0.5, 2.5], [-59, -2.5, 2.2], [-66, -7.2, 1.9],
    [-72, -14.2, 1.6], [-76, -11.5, 1.3], [-78, -5.0, 1.1], [-76.5, 1.8, 0.9],
    [-72.5, 6.2, 0.65]
  ];
  // Straight tapered surgical shaft (-46 .. +46)
  const shaft = [
    [-46, 0, 2.8], [-38, 0, 3.6], [-28, 0, 5.2], [-22, 0, 5.8],
    [0, 0, 5.8], [22, 0, 5.8], [28, 0, 5.2], [38, 0, 3.6], [46, 0, 2.8]
  ];
  // Upper delicate curved explorer sickle tip (u > +46)
  const hiHook = [
    [46, 0, 2.8], [52, -0.6, 2.5], [58, -3.2, 2.2], [65, -7.6, 1.85],
    [71.5, -10.6, 1.45], [76.5, -8.8, 1.1], [79.5, -4.0, 0.85], [81.0, 2.2, 0.6]
  ];

  function buildDense(arr) {
    const res = [];
    for (let i = 0; i < arr.length - 1; i++) {
      const a = arr[i], b = arr[i + 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(2, Math.ceil(d * 1.5));
      for (let s = 0; s < steps; s++) {
        const k = s / steps;
        res.push([
          a[0] + (b[0] - a[0]) * k,
          a[1] + (b[1] - a[1]) * k,
          a[2] + (b[2] - a[2]) * k
        ]);
      }
    }
    res.push(arr[arr.length - 1]);
    return res;
  }

  // Smooth Catmull-Rom interpolation for silky organic metal hook bends
  function sampleCurve(ctrl, segs) {
    const res = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)];
      const p1 = ctrl[i];
      const p2 = ctrl[i + 1];
      const p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const u = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const v = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        const r = p1[2] + (p2[2] - p1[2]) * t;
        res.push([u, v, r]);
      }
    }
    res.push(ctrl[ctrl.length - 1]);
    return res;
  }

  // Merge full curve with extra-fine sampling along curved hooks
  const allPts = [];
  const cLow = sampleCurve(lowHook, 8);
  const cHi = sampleCurve(hiHook, 8);
  const cMid = buildDense(shaft);
  for (let i = cLow.length - 1; i >= 0; i--) allPts.push([cLow[i][0], cLow[i][1], cLow[i][2], -1]);
  for (let i = 0; i < cMid.length; i++) allPts.push([cMid[i][0], cMid[i][1], cMid[i][2], 0]);
  for (let i = 0; i < cHi.length; i++) allPts.push([cHi[i][0], cHi[i][1], cHi[i][2], 1]);

  // Spatial bucket index along local probe axis (lu) for blazing fast <0.5ms frames!
  const B_MIN = -92, B_STEP = 8, B_COUNT = 24;
  const buckets = Array.from({ length: B_COUNT }, () => []);
  for (let i = 0; i < allPts.length; i++) {
    const p = allPts[i];
    const pad = p[2] + 4;
    const b0 = clamp(Math.floor((p[0] - pad - B_MIN) / B_STEP), 0, B_COUNT - 1);
    const b1 = clamp(Math.floor((p[0] + pad - B_MIN) / B_STEP), 0, B_COUNT - 1);
    for (let b = b0; b <= b1; b++) buckets[b].push(i);
  }

  // Pre-compute tip normal orientation helper
  const tagBuf = new Uint8Array(N * N);
  const colBuf = new Uint32Array(N * N);

  function renderProbe(angle, gleamU) {
    tagBuf.fill(0);
    colBuf.fill(0);
    const cx = 82, cy = 82;
    const ca = Math.cos(angle), sa = Math.sin(angle);

    // Inverse-project using fast spatial buckets (only inspects ~10 nearby segments per pixel!)
    for (let y = 14; y < N - 14; y++) {
      const dy = y - cy;
      const row = y * N;
      for (let x = 14; x < N - 14; x++) {
        const dx = x - cx;
        const lu = dx * ca + dy * sa;
        if (lu < -84 || lu > 84) continue;
        const lv = -dx * sa + dy * ca;
        if (lv < -20 || lv > 14) continue;

        const b = clamp(Math.floor((lu - B_MIN) / B_STEP), 0, B_COUNT - 1);
        const list = buckets[b];
        let bestD = 1e9, bestP = null, bestIdx = 0;
        for (let j = 0; j < list.length; j++) {
          const i = list[j];
          const p = allPts[i];
          const du = lu - p[0], dv = lv - p[1];
          const rMax = p[2] + 0.25;
          if (Math.abs(du) > rMax || Math.abs(dv) > rMax) continue;
          const d = du * du + dv * dv;
          if (d < bestD && d <= p[2] * p[2]) { bestD = d; bestP = p; bestIdx = i; }
        }
        if (!bestP) continue;
        const rad = bestP[2];

        // Determine signed offset across the curved metal wire
        const pPrev = allPts[Math.max(0, bestIdx - 1)];
        const pNext = allPts[Math.min(allPts.length - 1, bestIdx + 1)];
        const tdX = pNext[0] - pPrev[0], tdY = pNext[1] - pPrev[1];
        const tLen = Math.hypot(tdX, tdY) || 1;
        const nX = -tdY / tLen, nY = tdX / tLen;
        const sNorm = ((lu - bestP[0]) * nX + (lv - bestP[1]) * nY) / Math.max(0.5, rad);
        const z = Math.sqrt(Math.max(0, 1 - sNorm * sNorm));

        const idx = y * N + x;
        const u = bestP[0];

        // Teal anodized silicone ID collar band at center
        if (u >= -10 && u <= 10) {
          let light = 0.24 + 0.72 * Math.max(0, -0.78 * sNorm + 0.56 * z);
          if (Math.abs(u) > 8.6) light -= 0.24; // chamfer groove at ends of ring
          if (Math.abs(sNorm + 0.42) < 0.22) light += 0.20; // crisp glossy highlight strip
          // Traveling gleam across teal band
          const gd = (u - gleamU) / 7.5;
          light += Math.exp(-gd * gd) * 0.32;
          colBuf[idx] = pick(TEAL, light, x, y, 0.45);
          tagBuf[idx] = 2;
          continue;
        }

        // Octagonal steel reflection profile (crisp beveled mirror sheen!)
        let light = 0.30 + 0.62 * Math.max(0, -0.82 * sNorm + 0.52 * z);
        // Dark chrome reflection strip along underside bevel
        if (sNorm > 0.28 && sNorm < 0.65) light -= 0.22;
        // Bright sharp surgical highlight along upper-left facet
        if (sNorm > -0.64 && sNorm < -0.22) light += 0.26;
        // Crisp tapered ring groove transitions at shaft neck joints
        if (Math.abs(Math.abs(u) - 24) < 1.2 || Math.abs(Math.abs(u) - 36) < 1.0) {
          light -= 0.28;
        }
        // Precision diamond knurling grip texture on both outer handle bands!
        if ((u > -24 && u < -11.5) || (u > 11.5 && u < 24)) {
          const ka = (u * 1.15 + sNorm * rad * 1.25);
          const kb = (u * 1.15 - sNorm * rad * 1.25);
          const pat = Math.sin(ka * 2.15) * Math.sin(kb * 2.15);
          light += pat * 0.20;
          if (Math.abs(Math.abs(u) - 11.5) < 1.1) light -= 0.26;
        }
        // Fine dark clinical rim bounce on thick shaft
        if (Math.abs(u) < 42 && sNorm > 0.72) light += 0.10;

        // Traveling crisp white gleam racing up the entire instrument curve
        const gd = (u - gleamU) / 9.5;
        const gleam = Math.exp(-gd * gd);
        light += gleam * 0.52;

        // Extra bright specular on the sharp hook tips
        if (Math.abs(u) > 68 && sNorm < 0.15) light += 0.12;

        colBuf[idx] = pick(CHROME, light, x, y, 0.35);
        tagBuf[idx] = 1;
      }
    }

    // Selective dark-slate surgical outline (fast tight bounds!)
    out.fill(0);
    for (let y = 12; y < N - 12; y++) {
      const row = y * N;
      for (let x = 12; x < N - 12; x++) {
        const i = row + x;
        if (tagBuf[i]) { out[i] = colBuf[i]; continue; }
        const nTag = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - N] || tagBuf[i + N];
        if (nTag) {
          const lit = tagBuf[i + 1] || tagBuf[i + N];
          out[i] = nTag === 2 ? OUT_TL : (lit ? OUT_HI : OUT_ST);
        }
      }
    }

    // Crisp surgical star-sparkle flaring at the top-right curved explorer tip!
    const tipLocal = hiHook[hiHook.length - 1];
    const tx = Math.round(cx + tipLocal[0] * ca - tipLocal[1] * sa);
    const ty = Math.round(cy + tipLocal[0] * sa + tipLocal[1] * ca);
    const tipFlare = Math.max(0, 1 - Math.abs(gleamU - 76) / 18);
    if (tipFlare > 0.1) {
      const r = Math.round(tipFlare * 8.5);
      const wC = hex("#ffffff"), cC = hex("#aee8ff");
      for (let k = -r; k <= r; k++) {
        const px = tx + k, py = ty + k;
        if (px > 2 && px < N - 3) out[ty * N + px] = Math.abs(k) < r * 0.5 ? wC : cC;
        if (py > 2 && py < N - 3) out[py * N + tx] = Math.abs(k) < r * 0.5 ? wC : cC;
      }
      const d = Math.floor(r * 0.45);
      for (let k = -d; k <= d; k++) {
        if (tx + k > 2 && tx + k < N - 3 && ty + k > 2 && ty + k < N - 3) out[(ty + k) * N + (tx + k)] = cC;
        if (tx + k > 2 && tx + k < N - 3 && ty - k > 2 && ty - k < N - 3) out[(ty - k) * N + (tx + k)] = cC;
      }
    }
    // Smaller subtle gleam at lower hook elbow
    const lowElbow = lowHook[4];
    const lx = Math.round(cx + lowElbow[0] * ca - lowElbow[1] * sa);
    const ly = Math.round(cy + lowElbow[0] * sa + lowElbow[1] * ca);
    const lFlare = Math.max(0, 1 - Math.abs(gleamU + 72) / 16);
    if (lFlare > 0.15) {
      const r = Math.round(lFlare * 5);
      const wC = hex("#ffffff"), cC = hex("#b9eeff");
      for (let k = -r; k <= r; k++) {
        if (lx + k > 2 && lx + k < N - 3) out[ly * N + (lx + k)] = Math.abs(k) < 2 ? wC : cC;
        if (ly + k > 2 && ly + k < N - 3) out[(ly + k) * N + lx] = Math.abs(k) < 2 ? wC : cC;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const ph = (t / PERIOD) * Math.PI * 2;
    // Gentle clinical poise tilt (-42deg +/- 5deg)
    const angle = -0.76 + Math.sin(ph) * 0.085;
    // Clean specular gleam sliding swiftly bottom-left -> top-right!
    const gleamU = -95 + (t / PERIOD) * 192;
    renderProbe(angle, gleamU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dental_explorer_probe_hi;
},
function(){
const banksia_cone_blossom_hi = (() => {
  // 黄金のブラシ花咲くバンクシア　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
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
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Deep leathery banksia foliage green ramp
  const LEAF = R(
    "#0d2417", "#143820", "#1e4e2a", "#2b6734", "#3d823d",
    "#549e49", "#72b958", "#97cf6e", "#bee190"
  );
  // Woody stem ramp
  const STEM = R("#2d1f11", "#47311a", "#664825", "#866235", "#a8804a");
  // Lush golden bottlebrush stamen ramp (deep bronze-amber -> sunlit honey -> lemon tips!)
  const GOLD = R(
    "#471d07", "#692e0a", "#8e450d", "#b56111", "#d88016",
    "#f0a11f", "#ffbe2e", "#ffd554", "#ffe880", "#fff4b3", "#fffce0"
  );
  const OUT_LF = hex("#0c2015");
  const OUT_FL = hex("#452108");

  const baseCol = new Uint32Array(N * N);
  const baseTag = new Uint8Array(N * N); // 0=none, 1=leaf/stem, 2=cone core, 3=bristle tips
  const tipPhase = new Float32Array(N * N);
  const tipBase = new Float32Array(N * N);

  function drawSerratedLeaf(cx, cy, ang, len, halfW, bend, teeth) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const minX = Math.max(4, Math.floor(cx - len - 24));
    const maxX = Math.min(N - 5, Math.ceil(cx + len + 24));
    const minY = Math.max(4, Math.floor(cy - len - 24));
    const maxY = Math.min(N - 5, Math.ceil(cy + len + 24));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const s = dx * ca + dy * sa;
        if (s < -2 || s > len) continue;
        const u = s / len;
        const arch = bend * u * u;
        const w = (dx * nx + dy * ny) - arch;
        // Classic banksia triangular sawtooth margins along both edges!
        const envelope = Math.sin(Math.pow(clamp(u, 0, 1), 0.72) * Math.PI);
        const sawPhase = (u * teeth) % 1;
        const toothCut = u > 0.12 && u < 0.94 ? (0.72 + 0.34 * Math.pow(sawPhase, 0.55)) : 1.0;
        const curHalf = halfW * envelope * toothCut;
        if (Math.abs(w) > curHalf) continue;

        const wn = w / Math.max(1, halfW * envelope);
        // Global top-left lighting across leaf blade curvature
        let lv = 0.44 + 0.24 * (1 - u) - 0.18 * Math.abs(wn);
        // Brighter edge facing upward/left
        const worldSide = nx * (w >= 0 ? 1 : -1) * -0.45 + ny * (w >= 0 ? 1 : -1) * -0.89;
        lv += worldSide * 0.22;
        // Prominent pale yellow-green central midrib vein!
        const midW = Math.max(0.55, (1 - u) * 1.45);
        if (Math.abs(w) < midW) {
          lv = 0.76 - 0.16 * u + (w < 0 ? 0.12 : -0.06);
        } else {
          // Curved lateral veins branching toward each sawtooth tip
          const vein = Math.sin((u * teeth - Math.abs(wn) * 0.52) * Math.PI * 2);
          if (vein > 0.76) lv += 0.12;
          else if (vein < -0.68) lv -= 0.08;
        }
        // Subtle waxy specular sheen
        if (wn < -0.1 && wn > -0.6 && u > 0.22 && u < 0.65) lv += 0.10;
        // Dark AO tucked right under the cone blossom base
        if (u < 0.26) lv -= 0.24 * (1 - u / 0.26);
        lv += (hash2(x, y) - 0.5) * 0.04;

        const idx = y * N + x;
        baseCol[idx] = pick(LEAF, lv, x, y, 0.45);
        baseTag[idx] = 1;
      }
    }
  }

  // 1) Woody thick stem at base
  for (let y = 104; y <= 144; y++) {
    const hw = 7.5 - (y - 104) * 0.04;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      let lv = 0.46 - 0.34 * u + (hash2(x, y) - 0.5) * 0.14;
      if (y < 114) lv -= 0.22;
      const idx = y * N + x;
      baseCol[idx] = pick(STEM, lv, x, y, 0.5);
      baseTag[idx] = 1;
    }
  }

  // 2) Five radiating serrated dark-green leathery leaves fanning cleanly out!
  drawSerratedLeaf(78, 108, Math.PI * 0.90, 62, 14.5, 9, 6);   // mid-left wing
  drawSerratedLeaf(86, 108, Math.PI * 0.10, 62, 14.5, -9, 6);  // mid-right wing
  drawSerratedLeaf(77, 114, Math.PI * 0.69, 52, 15.0, 6, 5);   // lower-left leaf
  drawSerratedLeaf(87, 114, Math.PI * 0.31, 52, 15.0, -6, 5);  // lower-right leaf
  drawSerratedLeaf(82, 116, Math.PI * 0.50, 32, 10.5, 1, 4);   // front-center leaf skirt

  // 3) Golden cylindrical bottlebrush flower cone core!
  const cx = 82, cyTop = 26, cyBot = 106, coreR = 26.5;
  for (let y = cyTop - 10; y <= cyBot + 10; y++) {
    for (let x = cx - 40; x <= cx + 40; x++) {
      const dx = x - cx;
      const vNorm = (y - (cyTop + cyBot) * 0.5) / ((cyBot - cyTop) * 0.5);
      if (Math.abs(vNorm) > 1.18) continue;
      // Capsule rounded cylinder silhouette
      const capFactor = Math.abs(vNorm) > 0.62
        ? Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(vNorm) - 0.62) / 0.44, 2)))
        : 1.0;
      const localR = coreR * capFactor;
      if (Math.abs(dx) > localR) continue;

      const u = dx / Math.max(1, localR);
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      // Cylindrical lighting from top-left!
      let lv = 0.24 + 0.48 * Math.max(0, -0.48 * u - 0.30 * vNorm + 0.80 * z);

      // Dense overlapping Fibonacci-spiral floret texture!
      const ang = Math.asin(clamp(u, -1, 1));
      const f1 = Math.sin(ang * 14.0 + y * 0.52);
      const f2 = Math.sin(ang * 14.0 - y * 0.52);
      const floret = (f1 * f2) * 0.5 + 0.5;
      lv += (floret - 0.45) * 0.38;

      // Tiny darker rust-amber core pockets between stamen tufts
      const n = hash2(x, y);
      if (floret < 0.22) lv -= 0.20;
      if (n > 0.72 && floret > 0.52) lv += 0.16;
      // Warm honey glow along upper dome
      if (vNorm < -0.45) lv += 0.10 * (-0.45 - vNorm);
      // Shaded lower base nestled into green collar
      if (vNorm > 0.68) lv -= 0.24 * ((vNorm - 0.68) / 0.36);

      const idx = y * N + x;
      baseCol[idx] = pick(GOLD, lv, x, y, 0.48);
      baseTag[idx] = 2;
      tipBase[idx] = clamp(lv, 0, 1);
      // Phase for gentle shimmering sunlight wave spiraling up the cone
      tipPhase[idx] = (y * 0.045 + u * 0.35 + n * 0.22) % 1;
    }
  }

  // 4) HUNDREDS OF RADIATING GOLDEN BRISTLES & HOOKED STAMEN STYLES!
  // Deterministic fine filaments jutting cleanly outward from the entire rounded cylinder
  const numRows = 30;
  for (let r = 0; r < numRows; r++) {
    const vNorm = -1.0 + (r / (numRows - 1)) * 2.02;
    const yBase = (cyTop + cyBot) * 0.5 + vNorm * ((cyBot - cyTop) * 0.5);
    const capF = Math.abs(vNorm) > 0.60
      ? Math.sqrt(Math.max(0.08, 1 - Math.pow((Math.abs(vNorm) - 0.60) / 0.46, 2)))
      : 1.0;
    const localR = coreR * capF;
    const count = Math.max(8, Math.round(14 + 14 * capF));
    for (let j = 0; j < count; j++) {
      const seed = hash2(r * 13 + j, j * 31 + r);
      const frac = (j + seed * 0.5) / count;
      const u = -1.02 + frac * 2.04;
      const x0 = cx + u * localR;
      const y0 = yBase + (seed - 0.5) * 3.0;
      // Outward angle fans up at the crown, horizontal in middle, slightly arched downward at bottom
      const baseAng = vNorm < -0.5 ? -Math.PI * 0.5 + u * 1.15 : (u >= 0 ? 0 : Math.PI) + vNorm * 0.32 * (u >= 0 ? 1 : -1);
      const ang = baseAng + (seed - 0.5) * 0.48;
      const len = (Math.abs(u) > 0.68 || vNorm < -0.72) ? (6.5 + seed * 6.5) : (4.0 + seed * 4.5);
      const curl = (u >= 0 ? -1 : 1) * (0.18 + seed * 0.25);

      const steps = Math.ceil(len * 1.5);
      for (let s = 0; s <= steps; s++) {
        const k = s / steps;
        const a = ang + curl * k * k;
        const px = Math.round(x0 + Math.cos(a) * len * k);
        const py = Math.round(y0 + Math.sin(a) * len * k);
        if (px < 6 || px >= N - 6 || py < 6 || py >= N - 6) continue;
        const idx = py * N + px;
        // Don't overwrite thick base leaf edge inside bottom rim except upper fringes
        if (vNorm > 0.85 && baseTag[idx] === 1 && k > 0.65) continue;
        const litSide = Math.max(0, -0.45 * u - 0.35 * vNorm + 0.55);
        // Dark russet base filament -> bright yellow-cream pollen-laden tip!
        let lv = 0.28 + 0.42 * k + 0.32 * litSide - (s === steps ? -0.18 : 0);
        // Tiny rounded bright pollen anther bead at the very tip
        if (k > 0.82) lv = clamp(lv + 0.24, 0, 1);
        baseCol[idx] = pick(GOLD, lv, px, py, 0.35);
        baseTag[idx] = k > 0.58 ? 3 : 2;
        tipBase[idx] = clamp(lv, 0, 1);
        tipPhase[idx] = ((py * 0.032 + u * 0.28 + seed * 0.35) % 1 + 1) % 1;
      }
    }
  }

  // Selective colored outline (deep pine green around leaves, rich amber-umber around flower!)
  const outline = new Uint32Array(N * N);
  const animIdx = [];
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (baseTag[i]) {
        if (baseTag[i] >= 2) animIdx.push(i);
        continue;
      }
      const n1 = baseTag[i - 1], n2 = baseTag[i + 1], n3 = baseTag[i - N], n4 = baseTag[i + N];
      if (n1 || n2 || n3 || n4) {
        const isFlower = (n1 >= 2 || n2 >= 2 || n3 >= 2 || n4 >= 2);
        outline[i] = isFlower ? OUT_FL : OUT_LF;
      }
    }
  }

  function sparkle(x, y, rad) {
    if (rad < 1) return;
    x = Math.round(x); y = Math.round(y);
    const r = Math.round(rad);
    const w = hex("#fffce0"), g = hex("#ffd452");
    for (let k = -r; k <= r; k++) {
      if (x + k > 2 && x + k < N - 3) out[y * N + (x + k)] = Math.abs(k) < 2 ? w : g;
      if (y + k > 2 && y + k < N - 3) out[(y + k) * N + x] = Math.abs(k) < 2 ? w : g;
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const ph = t / PERIOD;
    // Start from full static image + selective outline
    out.set(outline);
    for (let i = 0; i < N * N; i++) {
      if (baseTag[i] === 1) out[i] = baseCol[i];
    }

    // Subtle sunlit shimmer wave cycling through golden bottlebrush stamens!
    for (let k = 0; k < animIdx.length; k++) {
      const i = animIdx[k];
      const dp = Math.abs(((tipPhase[i] - ph + 1.5) % 1) - 0.5);
      const glow = dp < 0.14 ? Math.pow(1 - dp / 0.14, 1.8) : 0;
      if (glow > 0.05) {
        const x = i % N, y = (i / N) | 0;
        const boost = baseTag[i] === 3 ? glow * 0.42 : glow * 0.22;
        out[i] = pick(GOLD, tipBase[i] + boost, x, y, 0.35);
      } else {
        out[i] = baseCol[i];
      }
    }

    // Delicate floating golden pollen sparkles twinkling around the sunlit side
    const sparks = [
      [54, 42, 0.15], [108, 36, 0.42], [46, 72, 0.68], [116, 66, 0.88], [86, 18, 0.28]
    ];
    for (const [sx, sy, sp] of sparks) {
      const d = Math.abs(((ph - sp + 1.5) % 1) - 0.5);
      if (d < 0.12) {
        const r = Math.round((1 - d / 0.12) * 3.8);
        const driftY = Math.round((ph - sp) * -8);
        sparkle(sx, sy + driftY, r);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return banksia_cone_blossom_hi;
},
function(){
const magnet_table_hockey_hi = (() => {
  // 磁石で弾く卓上ミニ対戦盤　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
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
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Painted royal-blue cabinet wood frame ramp
  const BLUE = R(
    "#101f3d", "#18305a", "#224378", "#2f5896", "#4270b3",
    "#5b8dcc", "#7daee0", "#a6ccf0", "#d4e8fa"
  );
  // Crisp ice-rink acrylic playing surface ramp
  const ICE = R(
    "#96b1ce", "#b0c8e0", "#c8dcf0", "#dcebf7", "#ebf4fb", "#f7fbff"
  );
  // Ice painted markings
  const LINE_BL = hex("#4c79b5");
  const LINE_LT = hex("#7ba5d9");
  // Red goal recess
  const RED = R("#420b15", "#6e1324", "#9e1f33", "#cf3345", "#ef5663", "#ff9198");
  // Glossy black magnetic striker pucks
  const DARK = R("#14171f", "#242a38", "#384154", "#505c75", "#707e99", "#9ba9c4", "#d6dfed");
  // White ivory game ball / puck
  const BALL = R("#6b7f99", "#9cb0c9", "#c8d7e8", "#e8eff7", "#ffffff");
  const OUT_BL = hex("#0f1b33");
  const BRASS = R("#6b4415", "#a87022", "#e2ab3d", "#ffea99");

  // Slight charming 3/4 perspective trapezoid geometry!
  // Outer cabinet box: y 18..146 (128px high), x widens from top (34..130) to bottom (16..148 -> 132px wide)
  const yTop = 18, yBot = 128, yFront = 146;
  function outerXRange(y) {
    const k = clamp((y - yTop) / (yBot - yTop), 0, 1);
    return [31 - 14 * k, 133 + 14 * k];
  }
  function innerXRange(y) {
    const k = clamp((y - (yTop + 11)) / ((yBot - 11) - (yTop + 11)), 0, 1);
    return [43 - 12 * k, 121 + 12 * k];
  }
  const rTop = yTop + 11, rBot = yBot - 11;

  // Map rink coordinates (u in -1..1, v in -1..1) -> screen (x, y)
  function rinkToScreen(u, v) {
    const y = rTop + (v * 0.5 + 0.5) * (rBot - rTop);
    const [lx, rx] = innerXRange(y);
    return [lx + (u * 0.5 + 0.5) * (rx - lx), y];
  }

  // Precompute static table cabinet + ice rink surface!
  const baseBuf = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  for (let y = yTop; y <= yFront; y++) {
    const [ox0, ox1] = outerXRange(y);
    const x0 = Math.round(ox0), x1 = Math.round(ox1);
    for (let x = x0; x <= x1; x++) {
      // Soft rounded outer corners on top face
      const dxL = x - ox0, dxR = ox1 - x;
      const dTop = y - yTop, dBot = yFront - y;
      if (dTop < 5 && (dxL < 5 - dTop * 0.7 || dxR < 5 - dTop * 0.7)) continue;
      if (dBot < 4 && (dxL < 4 - dBot * 0.8 || dxR < 4 - dBot * 0.8)) continue;

      const idx = y * N + x;
      occ[idx] = 1;

      // FRONT VERTICAL APRON (yBot < y <= yFront): painted blue wood with score counters!
      if (y > yBot) {
        const fy = (y - yBot) / (yFront - yBot);
        const fx = (x - ox0) / (ox1 - ox0);
        let lv = 0.28 - 0.14 * fy - 0.08 * fx;
        // Subtle painted woodgrain lines
        lv += Math.sin(x * 0.18 + y * 0.8) * 0.03;
        // Crisp bright lip bevel at very top of front apron
        if (y === yBot + 1) lv = 0.72;
        if (y === yBot + 2) lv = 0.42;
        // Bottom bevel dark trim
        if (y >= yFront - 2) lv -= 0.14;
        // Left pair of white score slider bars
        if (y >= yBot + 5 && y <= yFront - 4 && (Math.abs(x - 36) < 2.2 || Math.abs(x - 43) < 2.2)) {
          baseBuf[idx] = pick(BALL, 0.88 - fy * 0.35, x, y, 0.3);
          continue;
        }
        // Center recessed scoreboard trim plate
        if (y >= yBot + 5 && y <= yFront - 4 && x >= 60 && x <= 104) {
          baseBuf[idx] = pick(BLUE, 0.12 + 0.06 * fy, x, y, 0.3);
          if (y === yBot + 5 || y === yFront - 4) baseBuf[idx] = hex("#101b33");
          continue;
        }
        // Right glowing red power/point peg button
        if (y >= yBot + 6 && y <= yFront - 4 && x >= 118 && x <= 125) {
          baseBuf[idx] = pick(RED, 0.72 - (y - yBot - 6) * 0.06, x, y, 0.3);
          continue;
        }
        baseBuf[idx] = pick(BLUE, lv, x, y, 0.45);
        continue;
      }

      // Check inner ice playing surface
      const [ix0, ix1] = innerXRange(y);
      const inRink = y >= rTop && y <= rBot && x >= ix0 && x <= ix1;
      // Round inner rink corners nicely
      const rIn = 6;
      const cornerClip = inRink && (
        ((x - ix0 < rIn && y - rTop < rIn) && Math.hypot(x - (ix0 + rIn), y - (rTop + rIn)) > rIn) ||
        ((ix1 - x < rIn && y - rTop < rIn) && Math.hypot(x - (ix1 - rIn), y - (rTop + rIn)) > rIn) ||
        ((x - ix0 < rIn && rBot - y < rIn) && Math.hypot(x - (ix0 + rIn), y - (rBot - rIn)) > rIn) ||
        ((ix1 - x < rIn && rBot - y < rIn) && Math.hypot(x - (ix1 - rIn), y - (rBot - rIn)) > rIn)
      );

      if (inRink && !cornerClip) {
        const u = ((x - ix0) / (ix1 - ix0)) * 2 - 1;
        const v = ((y - rTop) / (rBot - rTop)) * 2 - 1;
        // Subtle glossy ice sheen gradient (brighter diagonal upper-left to lower-right)
        let lv = 0.74 - 0.14 * (u * 0.35 + v * 0.45);
        const sheen = Math.exp(-Math.pow((u * 0.7 + v * 0.7 + 0.15) / 0.38, 2));
        lv += sheen * 0.22;
        // Soft ambient occlusion cast by inner blue frame walls (stronger along top & left!)
        const distTop = y - rTop, distBot = rBot - y, distL = x - ix0, distR = ix1 - x;
        if (distTop < 8) lv -= 0.28 * (1 - distTop / 8);
        if (distL < 6) lv -= 0.18 * (1 - distL / 6);
        if (distR < 4) lv -= 0.12 * (1 - distR / 4);
        if (distBot < 4) lv -= 0.10 * (1 - distBot / 4);

        let col = pick(ICE, lv, x, y, 0.38);

        // Crisp ice-rink markings!
        // Center horizontal dividing line
        if (Math.abs(v) < 0.032) col = LINE_BL;
        // Outer dashed border accent line
        if (Math.abs(Math.abs(u) - 0.90) < 0.018 && Math.abs(v) < 0.88) col = LINE_LT;
        // Center face-off circle + dot
        const cDist = Math.hypot(u, v * 0.88);
        if (Math.abs(cDist - 0.28) < 0.028) col = LINE_BL;
        if (cDist < 0.045) col = LINE_LT;
        // Goal crease arcs (top & bottom)
        const gTopD = Math.hypot(u * 0.85, (v + 1.0) * 1.15);
        const gBotD = Math.hypot(u * 0.85, (v - 1.0) * 1.15);
        if (Math.abs(gTopD - 0.30) < 0.024 || Math.abs(gBotD - 0.30) < 0.024) col = LINE_LT;

        // Top & bottom vivid crimson magnet goal slots!
        if (Math.abs(u) < 0.26 && (v < -0.82 || v > 0.82)) {
          const gDepth = v < 0 ? (-0.82 - v) / 0.18 : (v - 0.82) / 0.18;
          const rim = Math.abs(u) > 0.22 || gDepth < 0.20;
          col = rim ? pick(RED, 0.65 - 0.25 * gDepth, x, y, 0.3) : pick(RED, 0.12 + 0.22 * (1 - gDepth), x, y, 0.3);
        }

        baseBuf[idx] = col;
      } else {
        // Painted blue wooden bevel rim frame!
        let lv = 0.56 - 0.14 * ((x - ox0) / (ox1 - ox0)) - 0.18 * ((y - yTop) / (yBot - yTop));
        // Inner bevel wall facing the rink casts clear perspective thickness!
        if (y > rBot && x >= ix0 - 2 && x <= ix1 + 2) lv = 0.72 - 0.18 * ((y - rBot) / 11);
        else if (y < rTop && x >= ix0 - 2 && x <= ix1 + 2) lv = 0.26 + 0.22 * ((rTop - y) / 11);
        else if (x < ix0 && y >= rTop && y <= rBot) lv = 0.42 + 0.20 * ((ix0 - x) / 12);
        else if (x > ix1 && y >= rTop && y <= rBot) lv = 0.66 - 0.18 * ((x - ix1) / 12);

        // Crisp subtle blue painted wood grain
        lv += Math.sin(x * 0.25 + y * 0.08 + hash2(x >> 2, y >> 2) * 0.8) * 0.04;
        // Top rim bright chamfer highlight
        if (dTop <= 1 || (dxL <= 2 && y < yBot - 4)) lv += 0.22;
        if (dxR <= 2) lv -= 0.18;
        // Brass corner wood screws
        const screws = [[38, 23], [126, 23], [24, 123], [140, 123]];
        for (const [sx, sy] of screws) {
          const sd = Math.hypot(x - sx, y - sy);
          if (sd < 2.3) {
            baseBuf[idx] = pick(BRASS, 0.75 - sd * 0.22, x, y, 0.3);
            break;
          }
        }
        if (!baseBuf[idx]) baseBuf[idx] = pick(BLUE, lv, x, y, 0.42);
      }
    }
  }

  // Crisp selective outer dark navy outline
  const outline = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { outline[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outline[i] = OUT_BL;
      }
    }
  }
  // Extra 1px underside shadow rim
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!outline[i] && y > 138 && occ[i - N] && !occ[i + N]) outline[i] = OUT_BL;
    }
  }

  function darkenPixel(c, f) {
    const r = ((c & 255) * f) | 0;
    const g = (((c >> 8) & 255) * f) | 0;
    const b = (((c >> 16) & 255) * f) | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  function drawStriker(cx, cy, scale) {
    cx = Math.round(cx); cy = Math.round(cy);
    const rx = Math.round(11.5 * scale), ry = Math.round(8.2 * scale);
    // Contact shadow offset slightly lower-right on ice
    for (let dy = -ry; dy <= ry + 4; dy++) {
      for (let dx = -rx; dx <= rx + 3; dx++) {
        const px = cx + dx + 2, py = cy + dy + 4;
        if (px < 4 || px >= N - 4 || py < 4 || py >= N - 4) continue;
        if ((dx / (rx + 0.5)) ** 2 + (dy / (ry + 0.5)) ** 2 <= 1) {
          out[py * N + px] = darkenPixel(out[py * N + px], 0.72);
        }
      }
    }
    // Lower skirt rim of striker
    for (let dy = -ry; dy <= ry + 3; dy++) {
      for (let dx = -rx - 1; dx <= rx + 1; dx++) {
        const px = cx + dx, py = cy + dy;
        const u = dx / (rx + 0.8), v = (dy - 1.5) / (ry + 0.8);
        if (u * u + v * v > 1.0) continue;
        if (dy > 0) {
          out[py * N + px] = pick(DARK, 0.22 - 0.14 * u + (u < -0.3 ? 0.16 : 0), px, py, 0.35);
        }
      }
    }
    // Outer flange dome
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const px = cx + dx, py = cy + dy;
        const u = dx / rx, v = dy / ry;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        const z = Math.sqrt(1 - d);
        let lv = 0.18 + 0.62 * Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z);
        if (d > 0.78) lv = 0.10; // dark rim outline
        else if (d > 0.52 && d < 0.68) lv += 0.12;
        out[py * N + px] = pick(DARK, lv, px, py, 0.35);
      }
    }
    // Raised central grip knob!
    const kr = Math.round(5.6 * scale), ky = cy - 4;
    for (let dy = -kr; dy <= kr; dy++) {
      for (let dx = -kr; dx <= kr; dx++) {
        const px = cx + dx, py = ky + dy;
        const u = dx / kr, v = dy / kr;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        const z = Math.sqrt(1 - d);
        let lv = 0.25 + 0.76 * Math.max(0, -0.48 * u - 0.52 * v + 0.72 * z);
        if (d > 0.80) lv = 0.08;
        // Glossy specular dot
        if (Math.hypot(u + 0.35, v + 0.35) < 0.28) lv = 1.0;
        out[py * N + px] = pick(DARK, lv, px, py, 0.3);
      }
    }
  }

  function drawPuck(cx, cy, scale) {
    cx = Math.round(cx); cy = Math.round(cy);
    const r = Math.round(6.2 * scale);
    // Crisp shadow on ice
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const px = cx + dx + 2, py = cy + dy + 3;
        if (px < 4 || px >= N - 4 || py < 4 || py >= N - 4) continue;
        if (dx * dx + dy * dy <= (r + 0.4) ** 2) out[py * N + px] = darkenPixel(out[py * N + px], 0.74);
      }
    }
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const px = cx + dx, py = cy + dy;
        const u = dx / r, v = dy / r;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        if (d > 0.76) { out[py * N + px] = hex("#3b5270"); continue; }
        const z = Math.sqrt(1 - d);
        let lv = 0.32 + 0.68 * Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z);
        if (Math.hypot(u + 0.32, v + 0.32) < 0.25) lv = 1.0;
        out[py * N + px] = pick(BALL, lv, px, py, 0.3);
      }
    }
  }

  function drawSpark(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    const w = hex("#ffffff"), g = hex("#ffe67a");
    for (let k = -r; k <= r; k++) {
      if (cx + k > 4 && cx + k < N - 4) out[cy * N + (cx + k)] = Math.abs(k) < 2 ? w : g;
      if (cy + k > 4 && cy + k < N - 4) out[(cy + k) * N + cx] = Math.abs(k) < 2 ? w : g;
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const ph = (t / PERIOD) * Math.PI * 2;
    out.set(outline);

    // Lively synchronized rally loop (offset so frame 0 shows puck mid-rink!)
    const rPh = ph + Math.PI * 0.42;
    const puckV = Math.cos(rPh) * 0.50;
    const puckU = Math.sin(rPh * 2) * 0.68;
    const topU = Math.sin(rPh * 2 - 0.25) * 0.48;
    const topV = -0.56 + Math.max(0, Math.cos(rPh)) * 0.08;
    const botU = Math.sin(rPh * 2 + 0.25) * 0.52;
    const botV = 0.56 - Math.max(0, -Math.cos(rPh)) * 0.08;

    const [tpx, tpy] = rinkToScreen(topU, topV);
    const [bpx, bpy] = rinkToScreen(botU, botV);
    const [px, py] = rinkToScreen(puckU, puckV);

    // Sort depth back-to-front by Y so overlaps look totally solid!
    const items = [
      { y: tpy, draw: () => drawStriker(tpx, tpy, 0.90) },
      { y: py, draw: () => drawPuck(px, py, 0.92 + (puckV * 0.14)) },
      { y: bpy, draw: () => drawStriker(bpx, bpy, 1.04) }
    ].sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();

    // Crisp little impact spark when strikers deflect the white ball!
    if (Math.cos(rPh) > 0.92) drawSpark(px, py - 4, Math.round((Math.cos(rPh) - 0.92) * 55));
    if (Math.cos(rPh) < -0.92) drawSpark(px, py + 4, Math.round((-Math.cos(rPh) - 0.92) * 55));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnet_table_hockey_hi;
}
]);
