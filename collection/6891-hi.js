window.pixelBatch("6891-hi",[
function(){
const amethyst_spell_wand_hi = (() => {
  // 紫水晶を冠した白木の魔法杖 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BARK = [
    hex("#524236"), hex("#735f50"), hex("#968170"), hex("#b5a390"),
    hex("#cfbfa9"), hex("#e3d6c3"), hex("#f2e9da"), hex("#fffaf2")
  ];
  const GOLD = [
    hex("#42280a"), hex("#6e4512"), hex("#9c681c"), hex("#c9902a"),
    hex("#ebb842"), hex("#ffdc6e"), hex("#fff5b8")
  ];
  const AMET = [
    hex("#1e0736"), hex("#380e5e"), hex("#571a8a"), hex("#782ab3"),
    hex("#9c42d6"), hex("#bc69eb"), hex("#d998f7"), hex("#edc8ff"),
    hex("#ffffff")
  ];
  const OUT_WOOD = hex("#261724");
  const OUT_AMET = hex("#3e1263");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  // Pre-bake static wand shaft, collar, claws & faceted amethyst crystal cluster
  const baseCol = new Uint32Array(size * size);
  const baseTag = new Uint8Array(size * size); // 1=wood/gold, 2=crystal

  function pS(x, y, col, tg) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || xi >= size - 6 || yi < 6 || yi >= size - 6) return;
    baseCol[yi * size + xi] = col;
    baseTag[yi * size + xi] = tg;
  }
  function polyS(pts, fn, tg) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) pS(i, j, typeof fn === "function" ? fn((px - minX) / w, (py - minY) / h, i, j) : fn, tg);
      }
    }
  }
  function capsuleS(x0, y0, x1, y1, r, fn, tg) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, ln = Math.hypot(dx, dy) || 1;
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5, py = j + 0.5;
        let f = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (f < 0) f = 0; else if (f > 1) f = 1;
        const qx = x0 + dx * f, qy = y0 + dy * f;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (ln * Math.max(0.1, r));
          pS(i, j, fn(f, side, d / r, i, j), tg);
        }
      }
    }
  }
  function edgeS(p0, p1, w, col, tg) {
    const steps = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 2));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const cx = p0[0] + (p1[0] - p0[0]) * f;
      const cy = p0[1] + (p1[1] - p0[1]) * f;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (Math.hypot(ox, oy) <= w) pS(cx + ox, cy + oy, col, tg);
        }
      }
    }
  }

  // 1. Twisted pale birch magic wand shaft (bottom-left pommel -> upper-right cradle neck)
  const x0 = 31, y0 = 133, x1 = 96, y1 = 68;
  const segs = 56;
  for (let s = 0; s <= segs; s++) {
    const f = s / segs;
    const sx = x0 + (x1 - x0) * f + Math.sin(f * Math.PI * 2.5) * 2.4;
    const sy = y0 + (y1 - y0) * f - Math.sin(f * Math.PI * 2.5) * 2.4;
    const nf = Math.min(1, f + 0.03);
    const nx = x0 + (x1 - x0) * nf + Math.sin(nf * Math.PI * 2.5) * 2.4;
    const ny = y0 + (y1 - y0) * nf - Math.sin(nf * Math.PI * 2.5) * 2.4;
    const rad = 6.2 + (1 - f) * 1.1 + (f > 0.85 ? (f - 0.85) * 24 : 0) + (f < 0.08 ? (0.08 - f) * 44 : 0);
    capsuleS(sx, sy, nx, ny, rad, (_u, side, _dr, x, y) => {
      const twist = Math.sin(f * 27.0 + side * 2.5);
      const lenticel = smoothNoise(x * 0.25, y * 0.25) > 0.78 && Math.abs(side) < 0.45 ? -0.18 : 0;
      let v = 0.56 - side * 0.36 + twist * 0.22 + lenticel;
      if (twist < -0.76) v -= 0.28;
      return ramp(BARK, v, bayer[y & 3][x & 3] / 16);
    }, 1);
  }

  // Ornate antique gold wire collar wrap around wand neck
  for (const [cx0, cy0, cx1, cy1, rad] of [
    [89, 75, 96, 68, 8.8],
    [84, 80, 89.5, 74.5, 7.9]
  ]) {
    capsuleS(cx0, cy0, cx1, cy1, rad, (f, side, _dr, x, y) => {
      const rib = Math.sin(f * 14.0);
      const v = 0.56 - side * 0.40 + rib * 0.14;
      return ramp(GOLD, v, bayer[y & 3][x & 3] / 16);
    }, 1);
  }

  // Back pale-birch claw prong cradling left edge of crystal
  polyS([[89, 64], [91, 47], [103, 36], [98, 48], [98, 64]], (_u, v, x, y) => {
    const g = smoothNoise(x * 0.18, y * 0.22);
    return ramp(BARK, 0.72 - v * 0.34 + (g - 0.5) * 0.12, bayer[y & 3][x & 3] / 16);
  }, 1);

  // Secondary flanking amethyst shards
  polyS([[101, 56], [89, 39], [101, 34], [108, 48]], (u, v, x, y) =>
    ramp(AMET, 0.66 - u * 0.36 - v * 0.10, bayer[y & 3][x & 3] / 16), 2);
  polyS([[113, 62], [132, 54], [128, 67], [111, 69]], (u, v, x, y) =>
    ramp(AMET, 0.42 - u * 0.28 - v * 0.14, bayer[y & 3][x & 3] / 16), 2);

  // Hero faceted hexagonal royal amethyst crystal
  const tip = [132, 27];
  const topL = [104, 32];
  const midL = [96, 52];
  const bot = [106, 69];
  const botR = [125, 65];
  const midR = [136, 42];
  const r1 = [113, 45];
  const r2 = [123, 54];

  function shadeFacet(baseV, gradX, gradY) {
    return (u, v, x, y) => {
      const internal = smoothNoise(x * 0.16 + 3, y * 0.16 - 5);
      const val = baseV + (u - 0.5) * gradX + (v - 0.5) * gradY + (internal - 0.5) * 0.08;
      return ramp(AMET, val, bayer[y & 3][x & 3] / 16);
    };
  }
  polyS([tip, topL, r1], shadeFacet(0.76, -0.14, -0.16), 2);
  polyS([topL, midL, bot, r1], shadeFacet(0.58, 0.12, -0.18), 2);
  polyS([tip, r1, r2, midR], shadeFacet(0.42, -0.18, -0.10), 2);
  polyS([r1, bot, botR, r2], shadeFacet(0.28, -0.14, -0.16), 2);
  polyS([r2, botR, midR], shadeFacet(0.14, -0.10, -0.10), 2);

  // Razor-sharp inner crystal ridge highlights
  edgeS(tip, r1, 1.0, AMET[8], 2);
  edgeS(topL, r1, 0.9, AMET[7], 2);
  edgeS(r1, midL, 0.7, AMET[6], 2);
  edgeS(r1, r2, 0.8, AMET[6], 2);
  edgeS(r1, bot, 0.8, AMET[4], 2);
  edgeS(tip, midR, 0.7, AMET[6], 2);
  // Crisp fixed specular crystal glint near apex
  edgeS([121, 36], [125, 33], 1.3, AMET[8], 2);

  // Front sculpted pale-birch claw prong embracing lower-right base of crystal
  polyS([[98, 72], [116, 73], [127, 63], [121, 59], [111, 66], [98, 64]], (u, v, x, y) => {
    const g = smoothNoise(x * 0.2, y * 0.2);
    return ramp(BARK, 0.56 + u * 0.18 - v * 0.34 + (g - 0.5) * 0.10, bayer[y & 3][x & 3] / 16);
  }, 1);

  // Tiny amethyst pommel gem set into bottom-left handle cap
  for (let y = 132; y <= 141; y++) {
    for (let x = 23; x <= 32; x++) {
      const u = (x - 27.5) / 4.2, v = (y - 136.5) / 4.2;
      if (u * u + v * v <= 1) {
        pS(x, y, ramp(AMET, 0.62 - u * 0.30 - v * 0.34, 0.5), 2);
      }
    }
  }
  pS(26, 135, AMET[8], 2);

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size);

  function pFX(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    colBuf[yi * size + xi] = col;
    tagBuf[yi * size + xi] = 2;
  }
  function drawStar(cx, cy, r, edgeCol, midCol, coreCol) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      const ad = Math.abs(d);
      const c = ad === 0 ? coreCol : (ad <= 1 ? midCol : edgeCol);
      pFX(xi + d, yi, c);
      pFX(xi, yi + d, c);
    }
    if (r >= 3) {
      pFX(xi - 1, yi - 1, midCol);
      pFX(xi + 1, yi - 1, midCol);
      pFX(xi - 1, yi + 1, midCol);
      pFX(xi + 1, yi + 1, midCol);
    }
  }

  const stars = [
    { ox: 129, oy: 26, off: 0, dx: 9, dy: -11, col: AMET[8] },
    { ox: 100, oy: 29, off: 9, dx: -11, dy: -13, col: AMET[7] },
    { ox: 138, oy: 45, off: 18, dx: 7, dy: -15, col: AMET[7] },
    { ox: 114, oy: 24, off: 27, dx: -5, dy: -9, col: AMET[8] }
  ];

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 3.0);
    const shinePos = ((t + 10) % 36) / 36;

    // Stamp pre-baked wand shifted smoothly by vertical levitation bob
    for (let y = 20; y <= 146; y++) {
      const dy = y + bob;
      if (dy < 4 || dy >= size - 4) continue;
      const srcRow = y * size;
      const dstRow = dy * size;
      for (let x = 18; x <= 144; x++) {
        const col = baseCol[srcRow + x];
        if (col) {
          colBuf[dstRow + x] = col;
          tagBuf[dstRow + x] = baseTag[srcRow + x];
        }
      }
    }

    // Animated diagonal glint sweeping across upper amethyst facet
    if (shinePos > 0.14 && shinePos < 0.74) {
      const gf = (shinePos - 0.14) / 0.60;
      const gx = Math.round(102 + gf * 23);
      const gy = Math.round(54 - gf * 19 + bob);
      for (let ox = -2; ox <= 2; ox++) {
        for (let oy = -2; oy <= 2; oy++) {
          if (Math.abs(ox + oy) <= 1 && tagBuf[(gy + oy) * size + (gx + ox)] === 2) {
            colBuf[(gy + oy) * size + (gx + ox)] = (ox === 0 && oy === 0) ? AMET[8] : AMET[7];
          }
        }
      }
    }

    // Floating magic arcane stars rising softly around amethyst tip
    for (const s of stars) {
      const a = (t + s.off) % 36;
      if (a < 24) {
        const p = a / 24;
        const sx = s.ox + s.dx * p;
        const sy = s.oy + s.dy * p + Math.sin(p * Math.PI * 2) * 2.5;
        if (a >= 5 && a <= 12) drawStar(sx, sy, 4, AMET[5], AMET[7], s.col);
        else if (a >= 2 && a <= 17) drawStar(sx, sy, 2, AMET[5], AMET[7], AMET[8]);
        else { pFX(sx, sy, s.col); pFX(sx + 1, sy, AMET[6]); }
      }
    }

    // Selective tinted outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const tg = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size];
        if (tg) data[i] = tg === 2 ? OUT_AMET : OUT_WOOD;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amethyst_spell_wand_hi;
},
function(){
const ripe_fig_cut_half_hi = (() => {
  // 深紅の果肉が美しい割れイチジク 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const SKIN = [
    hex("#1c0a21"), hex("#32133b"), hex("#4d1e57"), hex("#6b2d6e"),
    hex("#8a4185"), hex("#ab5ea0"), hex("#ca84be"), hex("#e6b3db"),
    hex("#f7def0")
  ];
  const PITH = [hex("#9e8268"), hex("#bfa388"), hex("#dbbfa2"), hex("#f0dac0"), hex("#fff6e8")];
  const RUBY = [
    hex("#360516"), hex("#570b24"), hex("#7d1333"), hex("#a31d41"),
    hex("#c72c4e"), hex("#e0455a"), hex("#f2686b"), hex("#ff968c"),
    hex("#ffc9bd"), hex("#ffe8e0")
  ];
  const SEED = [hex("#a66e1a"), hex("#d99c32"), hex("#f5c85b"), hex("#fff2b8")];
  const LEAF = [
    hex("#102917"), hex("#1b4523"), hex("#2b6630"), hex("#438c3e"),
    hex("#64b04e"), hex("#8dd166"), hex("#c2ed9a")
  ];
  const STEM = [hex("#382012"), hex("#5c3a22"), hex("#855733"), hex("#b07d50")];
  const OUT_FIG = hex("#220e20");
  const OUT_LEAF = hex("#132b18");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  function figDist(lx, ly, sx, sy) {
    const y = ly / sy;
    if (y < -1.0 || y > 1.0) return 2;
    const bulb = Math.sin(((y + 1.0) * 0.5) * Math.PI);
    const pear = 0.24 + 0.80 * Math.pow((y + 1.0) * 0.5, 0.72) * Math.pow(bulb, 0.45);
    return Math.abs(lx) / (Math.max(0.08, pear) * sx);
  }

  // Pre-bake swaying 3-lobed fig leaf into a compact local LUT
  const leafW = 76, leafH = 60, leafOX = 8, leafOY = 30;
  const leafLut = new Uint32Array(leafW * leafH);
  for (let ly = -leafOY; ly < leafH - leafOY; ly++) {
    for (let lx = -leafOX; lx < leafW - leafOX; lx++) {
      if (lx < -4 || lx > 66) continue;
      const u = lx / 66;
      const lobe = Math.sin(u * Math.PI) * 26.5 * (0.72 + 0.34 * Math.abs(Math.sin(u * Math.PI * 2.5)));
      if (Math.abs(ly) > lobe) continue;
      const midVein = Math.abs(ly) < 1.3;
      const sideVein = Math.abs(Math.abs(ly) - (lx - 9) * 0.54) < 1.25 && lx > 10 && lx < 52;
      const sideVein2 = Math.abs(Math.abs(ly) - (lx - 26) * 0.58) < 1.1 && lx > 27 && lx < 58;
      const tex = smoothNoise(lx * 0.22, ly * 0.22);
      const dit = bayer[(ly + 60) & 3][(lx + 60) & 3] / 16;
      let val = 0.56 - ly * 0.015 + (1 - u) * 0.14 + (tex - 0.5) * 0.14;
      if (midVein || sideVein || sideVein2) val = 0.90;
      else if (Math.abs(ly) > lobe - 2.6) val -= 0.20;
      leafLut[(ly + leafOY) * leafW + (lx + leafOX)] = ramp(LEAF, val, dit);
    }
  }

  // Pre-bake whole fig (left back) + foreground cut-half fig with ruby seeded pulp
  const figCol = new Uint32Array(size * size);
  const figTag = new Uint8Array(size * size); // 1=fig
  const fleshMask = new Uint8Array(size * size); // 1=cut ruby flesh for dynamic wet sheen sweep

  // Whole ripe purple fig tilted softly left
  const wcx = 56, wcy = 88;
  const wca = Math.cos(0.32), wsa = Math.sin(0.32);
  for (let y = 32; y <= 142; y++) {
    for (let x = 14; x <= 104; x++) {
      const dx = x + 0.5 - wcx, dy = y + 0.5 - wcy;
      const lx = dx * wca + dy * wsa;
      const ly = -dx * wsa + dy * wca;
      const d = figDist(lx, ly, 35.2, 46.0);
      if (d > 1.0) continue;
      const v = (ly + 46) / 92;
      const dit = bayer[y & 3][x & 3] / 16;
      const rib = Math.sin((lx / 32) * 10.0) * 0.11;
      const bloom = smoothNoise(x * 0.14, y * 0.14);
      const fine = hash2(x, y);
      let l = 0.50 - (lx / 35) * 0.36 - (v - 0.35) * 0.36 + (1 - d) * 0.32 + rib + (bloom - 0.5) * 0.12;
      if (fine > 0.94) l += 0.08;
      const idx = y * size + x;
      if (v < 0.17 && l > 0.36) {
        figCol[idx] = ramp(LEAF, 0.42 + (bloom - 0.5) * 0.18, dit);
      } else {
        figCol[idx] = ramp(SKIN, l, dit);
      }
      figTag[idx] = 1;
    }
  }
  // Woody short stem atop whole fig
  for (let i = 0; i < 14; i++) {
    const sx = Math.round(42 - i * 0.25);
    const sy = Math.round(52 - i);
    for (let ox = -2; ox <= 2; ox++) {
      const idx = sy * size + (sx + ox);
      figCol[idx] = STEM[ox < 0 ? 3 : (ox === 0 ? 2 : 0)];
      figTag[idx] = 1;
    }
  }

  // Hero foreground cut-half fig revealing rich ruby flesh & golden seeds
  const fcx = 99, fcy = 94;
  const fca = Math.cos(-0.20), fsa = Math.sin(-0.20);
  for (let y = 36; y <= 148; y++) {
    for (let x = 50; x <= 148; x++) {
      const dx = x + 0.5 - fcx, dy = y + 0.5 - fcy;
      const lx = dx * fca + dy * fsa;
      const ly = -dx * fsa + dy * fca;
      const d = figDist(lx, ly, 40.5, 48.0);
      if (d > 1.0) continue;
      const idx = y * size + x;
      const dit = bayer[y & 3][x & 3] / 16;

      if (d > 0.855) {
        // Velvety dark plum-purple peel outer rim
        const rimShade = 0.44 - (lx / 40) * 0.38 - (ly / 48) * 0.26 + (smoothNoise(x * 0.2, y * 0.2) - 0.5) * 0.10;
        figCol[idx] = ramp(SKIN, rimShade, dit);
      } else if (d > 0.715) {
        // Tender creamy-ivory inner pith ring with subtle fibrous texture
        const pithTex = smoothNoise(x * 0.35, y * 0.35);
        const rimFade = d > 0.81 ? -0.18 : 0;
        const innerFade = d < 0.74 ? -0.12 : 0;
        const l = 0.72 - (lx / 40) * 0.16 - (ly / 48) * 0.14 + (pithTex - 0.5) * 0.14 + rimFade + innerFade;
        figCol[idx] = ramp(PITH, l, dit);
      } else {
        // Juicy crimson-ruby radiating pulp with golden-amber seeds!
        const cdx = lx / 26.0;
        const cdy = (ly - 6.5) / 30.0;
        const cr = Math.hypot(cdx, cdy);
        const ang = Math.atan2(cdy, cdx);
        const strand = Math.sin(ang * 16.0 + smoothNoise(cdx * 5, cdy * 5) * 1.4);
        const pulpTex = smoothNoise(x * 0.28, y * 0.28);

        if (cr < 0.13) {
          // Dark glossy nectar hollow at core
          figCol[idx] = RUBY[cr < 0.06 ? 0 : 1];
        } else {
          let l = 0.56 * (1 - cr * 0.55) - cdy * 0.12 + strand * 0.10 + (pulpTex - 0.5) * 0.12;
          figCol[idx] = ramp(RUBY, l, dit);

          // Individual teardrop golden-amber seeds aligned along radiating pulp arcs
          if (cr > 0.23 && cr < 0.90) {
            const sAng = ((ang + Math.PI) / (Math.PI * 2)) * 18.0;
            const sRad = cr * 5.4 + Math.floor(sAng) * 0.37;
            const fa = sAng - Math.floor(sAng) - 0.5;
            const fr = sRad - Math.floor(sRad) - 0.5;
            const seedDist = Math.hypot(fa * 1.45, fr * 0.95);
            if (seedDist < 0.22) {
              const sVal = 0.68 - fr * 0.8 - fa * 0.6;
              figCol[idx] = ramp(SEED, sVal, 0.5);
            }
          }
          fleshMask[idx] = 1;
        }
      }
      figTag[idx] = 1;
    }
  }

  // Woody short stem atop cut fig
  for (let i = 0; i < 14; i++) {
    const sx = Math.round(90 + i * 0.25);
    const sy = Math.round(52 - i);
    for (let ox = -2; ox <= 2; ox++) {
      const idx = sy * size + (sx + ox);
      figCol[idx] = STEM[ox < 0 ? 3 : (ox === 0 ? 2 : 1)];
      figTag[idx] = 1;
    }
  }

  // Fixed crisp wet specular highlights on whole & cut figs
  for (const [hx, hy, rx, ry, col] of [
    [39, 69, 3.2, 5.2, SKIN[8]],
    [36, 77, 1.8, 3.0, SKIN[7]],
    [87, 94, 3.0, 2.2, RUBY[9]],
    [83, 100, 1.8, 2.4, RUBY[8]]
  ]) {
    for (let oy = -Math.ceil(ry); oy <= Math.ceil(ry); oy++) {
      for (let ox = -Math.ceil(rx); ox <= Math.ceil(rx); ox++) {
        if ((ox * ox) / (rx * rx) + (oy * oy) / (ry * ry) <= 1) {
          figCol[(Math.round(hy) + oy) * size + (Math.round(hx) + ox)] = col;
        }
      }
    }
  }

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size); // 1=fig, 2=leaf

  function drawStar(cx, cy, r, edgeCol, coreCol) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      const c = d === 0 ? coreCol : edgeCol;
      if (xi + d >= 4 && xi + d < size - 4) { colBuf[yi * size + xi + d] = c; tagBuf[yi * size + xi + d] = 1; }
      if (yi + d >= 4 && yi + d < size - 4) { colBuf[(yi + d) * size + xi] = c; tagBuf[(yi + d) * size + xi] = 1; }
    }
  }

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const leafSway = Math.sin(ph) * 0.13;
    const glint = (t + 6) % 36;

    // 1. Gently swaying 3-lobed fig leaf behind upper-right fig
    const lpx = 73, lpy = 56;
    const ca = Math.cos(-0.62 + leafSway), sa = Math.sin(-0.62 + leafSway);
    for (let y = 10; y <= 98; y++) {
      const dy = y + 0.5 - lpy;
      const row = y * size;
      for (let x = 58; x <= 154; x++) {
        const dx = x + 0.5 - lpx;
        const lx = Math.round(dx * ca + dy * sa) + leafOX;
        const ly = Math.round(-dx * sa + dy * ca) + leafOY;
        if (lx < 0 || lx >= leafW || ly < 0 || ly >= leafH) continue;
        const lc = leafLut[ly * leafW + lx];
        if (lc) {
          colBuf[row + x] = lc;
          tagBuf[row + x] = 2;
        }
      }
    }

    // 2. Stamp pre-baked whole & cut-half figs
    const sweepCenter = glint * 5.0 + 100;
    for (let y = 30; y <= 150; y++) {
      const row = y * size;
      for (let x = 12; x <= 150; x++) {
        const i = row + x;
        const fc = figCol[i];
        if (fc) {
          colBuf[i] = fc;
          tagBuf[i] = 1;
          // Glossy wet diagonal sheen gliding smoothly across ruby pulp cheek
          if (fleshMask[i] && x < 110 && Math.abs((x + y) - sweepCenter) < 4.4) {
            colBuf[i] = RUBY[9];
          }
        }
      }
    }

    // Winking juicy sparkle dots
    if (glint >= 4 && glint <= 12) {
      drawStar(82, 85, (glint >= 6 && glint <= 9) ? 4 : 2, RUBY[8], hex("#ffffff"));
    }
    if (t >= 20 && t <= 27) {
      drawStar(44, 64, 2, SKIN[8], hex("#ffffff"));
    }

    // Selective outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const tg = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size];
        if (tg) data[i] = tg === 2 ? OUT_LEAF : OUT_FIG;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ripe_fig_cut_half_hi;
},
function(){
const forged_pruning_shears_hi = (() => {
  // 赤い柄の頑丈な園芸剪定ばさみ 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const STEEL = [
    hex("#1f2633"), hex("#384454"), hex("#546478"), hex("#76889e"),
    hex("#98abc2"), hex("#bacce0"), hex("#dbe8f5"), hex("#f2f8ff"),
    hex("#ffffff")
  ];
  const RED = [
    hex("#380811"), hex("#5e0f1c"), hex("#871825"), hex("#b0242e"),
    hex("#d4383b"), hex("#ea544d"), hex("#f7786a"), hex("#ffa694")
  ];
  const BRASS = [
    hex("#42250a"), hex("#6e4112"), hex("#9e651c"), hex("#cc8d2b"),
    hex("#ebba46"), hex("#ffe278"), hex("#fff6bd")
  ];
  const OUT_STEEL = hex("#221218");
  const OUT_RED = hex("#2e0a12");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  function rotPts(pts, cx, cy, ca, sa) {
    return pts.map(([x, y]) => [cx + x * ca - y * sa, cy + x * sa + y * ca]);
  }
  function rotPt(x, y, cx, cy, ca, sa) {
    return [cx + x * ca - y * sa, cy + x * sa + y * ca];
  }

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size); // 1=steel/brass, 2=red, 3=flash

  function pF(x, y, col, tg) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    colBuf[yi * size + xi] = col;
    tagBuf[yi * size + xi] = tg;
  }

  function polyF(pts, fn, tg) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (let i = 0; i < pts.length; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const xA = Math.max(4, Math.floor(minX)), xB = Math.min(size - 5, Math.ceil(maxX));
    const yA = Math.max(4, Math.floor(minY)), yB = Math.min(size - 5, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = yA; j <= yB; j++) {
      const py = j + 0.5;
      for (let i = xA; i <= xB; i++) {
        const px = i + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          colBuf[j * size + i] = fn((px - minX) / w, (py - minY) / h, i, j);
          tagBuf[j * size + i] = tg;
        }
      }
    }
  }

  function discF(cx, cy, r, fn, tg) {
    const xA = Math.max(4, Math.floor(cx - r - 1)), xB = Math.min(size - 5, Math.ceil(cx + r + 1));
    const yA = Math.max(4, Math.floor(cy - r - 1)), yB = Math.min(size - 5, Math.ceil(cy + r + 1));
    for (let j = yA; j <= yB; j++) {
      const v = (j + 0.5 - cy) / r;
      for (let i = xA; i <= xB; i++) {
        const u = (i + 0.5 - cx) / r;
        if (u * u + v * v <= 1) {
          colBuf[j * size + i] = typeof fn === "function" ? fn(u, v, i, j) : fn;
          tagBuf[j * size + i] = tg;
        }
      }
    }
  }

  function lineF(x0, y0, x1, y1, r, col, tg) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const ir = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * f);
      const cy = Math.round(y0 + (y1 - y0) * f);
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy <= r * r + 0.25) pF(cx + ox, cy + oy, col, tg);
        }
      }
    }
  }

  function drawStar(cx, cy, r, edgeCol, midCol, coreCol) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      const ad = Math.abs(d);
      const c = ad === 0 ? coreCol : (ad <= 2 ? midCol : edgeCol);
      pF(xi + d, yi, c, 3);
      pF(xi, yi + d, c, 3);
    }
    if (r >= 4) {
      for (let d = 1; d <= Math.floor(r * 0.5); d++) {
        pF(xi + d, yi + d, midCol, 3);
        pF(xi - d, yi + d, midCol, 3);
        pF(xi + d, yi - d, midCol, 3);
        pF(xi - d, yi - d, midCol, 3);
      }
    }
  }

  // Local shape geometry defined once in crisp high-bit proportions
  const hookBladeLocal = [
    [-8, 3.5], [8, 5.5], [22, 8.2], [38, 9.2], [53, 5.0], [50, -0.5], [38, -2.5], [24, -1.5], [8, 0.5], [-8, -2.5]
  ];
  const handleBLocal = [
    [-7, -3.5], [-20, -6.5], [-36, -12.0], [-52, -19.5], [-64, -22.0],
    [-67, -15.5], [-59, -6.5], [-42, -1.0], [-22, 2.5], [-7, 4.5]
  ];
  const sharpBladeLocal = [
    [-8, -5.0], [8, -11.5], [24, -14.5], [42, -11.5], [59, -3.8], [46, 3.2], [28, 5.8], [10, 5.5], [-8, 3.5]
  ];
  const handleALocal = [
    [-7, -4.5], [-22, 0.5], [-40, 7.2], [-56, 15.0], [-66, 22.0],
    [-61, 27.5], [-48, 25.0], [-30, 17.5], [-16, 10.5], [-7, 6.0]
  ];

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    let open = 0.28;
    let snipFlash = false;
    let glintSweep = -1;
    if (t <= 4) open = 0.28 - (t / 4) * 0.22;
    else if (t === 5) { open = 0.0; snipFlash = true; }
    else if (t <= 10) open = ((t - 5) / 5) * 0.30;
    else if (t <= 14) open = 0.30 - ((t - 10) / 4) * 0.30;
    else if (t === 15) { open = 0.0; snipFlash = true; }
    else if (t <= 22) { open = ((t - 15) / 7) * 0.28; glintSweep = (t - 15) / 7; }
    else if (t <= 30) open = 0.28;
    else open = 0.28 + Math.sin(((t - 30) / 6) * Math.PI) * 0.04;

    const px = 84, py = 80;
    const baseAng = -Math.PI * 0.26;
    const angA = baseAng - open * 0.85;
    const angB = baseAng + open * 0.85;
    const caA = Math.cos(angA), saA = Math.sin(angA);
    const caB = Math.cos(angB), saB = Math.sin(angB);
    const caBase = Math.cos(baseAng), saBase = Math.sin(baseAng);

    // 1. Coiled steel volute spring tucked cleanly in the open V-gap between inner handle walls
    const sA = rotPt(-32, 1.5, px, py, caA, saA);
    const sB = rotPt(-32, -1.5, px, py, caB, saB);
    const sdx = sB[0] - sA[0], sdy = sB[1] - sA[1];
    const sln = Math.hypot(sdx, sdy) || 1;
    const snx = sdy / sln, sny = -sdx / sln;
    const drawSpring = () => {
      for (let i = 0; i < 6; i++) {
        const f = i / 5;
        const sx = sA[0] + sdx * f;
        const sy = sA[1] + sdy * f;
        const w = (i & 1) ? 4.4 : -4.4;
        lineF(sx - snx * w, sy - sny * w, sx + snx * w, sy + sny * w, 2.0, (i & 1) ? STEEL[5] : STEEL[2], 1);
        lineF(sx - snx * (w * 0.55), sy - sny * (w * 0.55), sx + snx * (w * 0.25), sy + sny * (w * 0.25), 0.9, STEEL[7], 1);
      }
      discF(sA[0], sA[1], 2.1, BRASS[3], 1);
      discF(sB[0], sB[1], 2.1, BRASS[3], 1);
    };
    drawSpring();

    // 2. Lower curved hook counter-blade & ergonomic red handle
    const hbPts = rotPts(hookBladeLocal, px, py, caB, saB);
    polyF(hbPts, (u, v, x, y) => {
      const brush = ((Math.floor(x * 0.7 - y * 0.5) & 3) === 0) ? 0.06 : 0;
      let val = 0.36 + u * 0.16 - v * 0.26 + brush;
      if (v > 0.72) val = 0.12;
      return ramp(STEEL, val, bayer[y & 3][x & 3] / 16);
    }, 1);

    const hBPts = rotPts(handleBLocal, px, py, caB, saB);
    polyF(hBPts, (u, v, x, y) => {
      const knurl = ((x + y) % 5 === 0) && v > 0.32 && v < 0.72 && u > 0.12 && u < 0.85 ? -0.10 : 0;
      const val = 0.78 - v * 0.68 - u * 0.08 + knurl;
      return ramp(RED, val, bayer[y & 3][x & 3] / 16);
    }, 2);

    // 3. Upper wide forged slicing bypass blade with beveled razor edge
    const sbPts = rotPts(sharpBladeLocal, px, py, caA, saA);
    polyF(sbPts, (u, v, x, y) => {
      if (glintSweep >= 0) {
        const gTarget = 78 + glintSweep * 66;
        if (Math.abs((x - y * 0.4) - (gTarget - 32)) < 4.8) return STEEL[8];
      }
      if (v > 0.70) return STEEL[8]; // crisp razor cutting bevel
      if (v > 0.56) return STEEL[6];
      const brush = ((Math.floor(x * 0.6 + y * 0.4) & 3) === 0) ? 0.05 : 0;
      const val = 0.42 + u * 0.22 + (v < 0.20 ? -0.16 : 0.06) + brush;
      return ramp(STEEL, val, bayer[y & 3][x & 3] / 16);
    }, 1);

    // Upper forged tang bolster & ergonomic red molded grip handle
    const hAPts = rotPts(handleALocal, px, py, caA, saA);
    polyF(hAPts, (u, v, x, y) => {
      const knurl = ((x - y + 200) % 5 === 0) && v > 0.32 && v < 0.72 && u > 0.12 && u < 0.85 ? -0.10 : 0;
      const val = 0.86 - v * 0.72 - u * 0.06 + knurl;
      return ramp(RED, val, bayer[y & 3][x & 3] / 16);
    }, 2);

    // Steel bolster finger guards wrapping handle necks
    const cA = rotPt(-14, 4, px, py, caA, saA);
    const cB = rotPt(-14, -4, px, py, caB, saB);
    discF(cA[0], cA[1], 5.8, (u, v, x, y) => ramp(STEEL, 0.56 - u * 0.26 - v * 0.32, bayer[y & 3][x & 3] / 16), 1);
    discF(cB[0], cB[1], 5.8, (u, v, x, y) => ramp(STEEL, 0.44 - u * 0.26 - v * 0.32, bayer[y & 3][x & 3] / 16), 1);

    // Brass safety locking thumb latch behind pivot
    const lPt = rotPt(-18, -1, px, py, caBase, saBase);
    discF(lPt[0], lPt[1], 4.2, (u, v) => ramp(BRASS, 0.62 - u * 0.3 - v * 0.35, 0.5), 1);
    discF(lPt[0], lPt[1], 1.7, BRASS[0], 1);

    // 4. Prominent forged brass central pivot bolt & recessed driver slot
    discF(px, py, 10.2, (u, v, x, y) => {
      const rr = u * u + v * v;
      if (rr > 0.82) return BRASS[0];
      if (rr > 0.68) return ramp(BRASS, 0.68 - u * 0.34 - v * 0.34, 0.5);
      return ramp(BRASS, 0.56 - u * 0.30 - v * 0.36, bayer[y & 3][x & 3] / 16);
    }, 1);
    discF(px, py, 4.0, (u, v) => (Math.abs(u * 0.7 - v * 0.7) < 0.26 ? BRASS[0] : ramp(BRASS, 0.36 - v * 0.25, 0.5)), 1);
    pF(px - 2, py - 2, BRASS[6], 1);

    // 5. Crisp white cut-spark cross flash on snip closure
    const tipPt = rotPt(55, -4, px, py, caBase, saBase);
    if (snipFlash) {
      drawStar(tipPt[0], tipPt[1], 9, STEEL[5], STEEL[7], STEEL[8]);
    } else if (glintSweep > 0.65) {
      drawStar(tipPt[0] - 2, tipPt[1] - 2, 5, STEEL[5], STEEL[7], STEEL[8]);
    } else if (t <= 1 || t === 25) {
      drawStar(tipPt[0], tipPt[1], 3, STEEL[5], STEEL[7], STEEL[8]);
    }

    // Selective outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const tg = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size];
        if (tg) data[i] = tg === 2 ? OUT_RED : OUT_STEEL;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return forged_pruning_shears_hi;
},
function(){
const moss_stone_turtle_imp_hi = (() => {
  // 背中に苔山と白い花を乗せた小岩亀魔物（右向き） 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const STONE = [
    hex("#24202e"), hex("#3a3647"), hex("#544f63"), hex("#706a80"),
    hex("#8f899e"), hex("#ada7ba"), hex("#cbc6d6"), hex("#e4e0ed")
  ];
  const SKIN = [
    hex("#212e28"), hex("#344a3d"), hex("#4a6652"), hex("#638569"),
    hex("#80a682"), hex("#a4c99f")
  ];
  const MOSS = [
    hex("#122e19"), hex("#1f4d24"), hex("#32702f"), hex("#4c963b"),
    hex("#6fba4b"), hex("#96db63"), hex("#c8f294")
  ];
  const PETAL = [hex("#aebfd4"), hex("#d4e1f0"), hex("#eef4fc"), hex("#ffffff")];
  const GOLD = [hex("#b87512"), hex("#eba624"), hex("#ffdc54"), hex("#fff5b8")];
  const EYE = hex("#180e1a");
  const CHEEK = hex("#db8980");
  const OUT_D = hex("#1f1824");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  // Pre-bake carved stone carapace dome + lush mossy mountain cap centered at (74, 102)
  const scx = 74, scy = 102;
  const shellCol = new Uint32Array(size * size);
  const shellTag = new Uint8Array(size * size); // 1=shell/moss

  for (let y = scy - 40; y <= scy + 22; y++) {
    for (let x = scx - 46; x <= scx + 44; x++) {
      const dx = (x - scx) / 44.5;
      const dy = (y - (scy + 4)) / 41.0;
      const r2 = dx * dx + dy * dy;
      if (dy > 0.42 || r2 > 1.0) continue;
      const cellA = Math.abs(Math.sin(dx * 5.2 + Math.floor((dy + 1) * 2.8) * 1.1));
      const cellB = Math.abs(Math.sin(dy * 5.4));
      const crack = (cellA < 0.085 || cellB < 0.09) && dy < 0.26 && dy > -0.7;
      const speck = smoothNoise(x * 0.28, y * 0.28);
      const dit = bayer[y & 3][x & 3] / 16;
      const idx = y * size + x;
      let l = 0.54 - 0.30 * dx - 0.42 * dy + 0.24 * (1 - r2) + (speck - 0.5) * 0.16;
      if (dy > 0.28) l = 0.12;
      else if (crack) l = 0.06;
      if (dy < -0.32 && hash2(x, y) > 0.84) {
        shellCol[idx] = ramp(MOSS, 0.55 + (speck - 0.5) * 0.2, dit);
      } else {
        shellCol[idx] = ramp(STONE, l, dit);
      }
      shellTag[idx] = 1;
    }
  }
  // Thick chunky beveled stone rim skirt
  for (let y = scy + 14; y <= scy + 23; y++) {
    const dy = y - (scy + 14);
    const pad = dy === 0 ? 42 : (dy >= 8 ? 44 : 46);
    for (let x = scx - pad; x <= scx + pad; x++) {
      const u = (x - scx) / 46;
      const speck = smoothNoise(x * 0.25, y * 0.35);
      let l = dy <= 1 ? 0.82 - u * 0.22 : (dy >= 7 ? 0.12 : 0.46 - u * 0.28);
      l += (speck - 0.5) * 0.14;
      shellCol[y * size + x] = ramp(STONE, l, bayer[y & 3][x & 3] / 16);
      shellTag[y * size + x] = 1;
    }
  }

  // Lush bumpy velvet green moss mound capping stone carapace
  const mossBlobs = [
    [-23, -23, 19.5, 14.5],
    [0, -32, 25.5, 17.0],
    [23, -21, 18.5, 12.8],
    [-9, -18, 16.0, 11.5],
    [11, -16, 15.0, 11.0]
  ];
  for (const [ox, oy, rx, ry] of mossBlobs) {
    const mx = scx + ox, my = scy + oy;
    for (let y = Math.floor(my - ry); y <= Math.ceil(my + ry); y++) {
      for (let x = Math.floor(mx - rx); x <= Math.ceil(mx + rx); x++) {
        const u = (x - mx) / rx, v = (y - my) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const tuft = smoothNoise(x * 0.34, y * 0.34);
        const fine = hash2(x, y);
        let l = 0.58 - 0.26 * u - 0.36 * v + (tuft - 0.5) * 0.28 + (fine - 0.5) * 0.08;
        if (rr > 0.78 && v > 0.2) l -= 0.22;
        shellCol[y * size + x] = ramp(MOSS, l, bayer[y & 3][x & 3] / 16);
        shellTag[y * size + x] = 1;
      }
    }
  }
  // Hanging velvet moss drips creeping down carved stone wall
  for (const [dx, dy, h] of [[-30, -11, 11], [-26, -10, 7], [25, -9, 9], [28, -8, 6]]) {
    for (let k = 0; k < h; k++) {
      for (let ox = 0; ox < 4; ox++) {
        const i = (scy + dy + k) * size + (scx + dx + ox);
        shellCol[i] = MOSS[k < 2 ? 4 : (ox === 0 ? 3 : 1)];
        shellTag[i] = 1;
      }
    }
  }

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size);

  function ellF(cx, cy, rx, ry, fn, tg) {
    const xA = Math.max(4, Math.floor(cx - rx - 1)), xB = Math.min(size - 5, Math.ceil(cx + rx + 1));
    const yA = Math.max(4, Math.floor(cy - ry - 1)), yB = Math.min(size - 5, Math.ceil(cy + ry + 1));
    for (let j = yA; j <= yB; j++) {
      const v = (j + 0.5 - cy) / ry;
      for (let i = xA; i <= xB; i++) {
        const u = (i + 0.5 - cx) / rx;
        if (u * u + v * v <= 1) {
          colBuf[j * size + i] = typeof fn === "function" ? fn(u, v, i, j) : fn;
          tagBuf[j * size + i] = tg;
        }
      }
    }
  }
  function pF(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    colBuf[yi * size + xi] = col;
    tagBuf[yi * size + xi] = 1;
  }

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const stepA = Math.sin(ph);
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 3.0);
    const sway = Math.sin(ph - 0.8) * 6.8;
    const blink = (t === 24 || t === 25);

    const cx = 74, cy = 102 - bob;
    const bf1 = Math.round(stepA * 5.6);
    const bf2 = Math.round(-stepA * 5.6);

    // 1. Back stubby feet
    ellF(cx - 27 - bf1, cy + 24 - Math.max(0, -stepA) * 2.6, 10.5, 9.5, SKIN[0], 1);
    ellF(cx + 22 - bf2, cy + 24 - Math.max(0, stepA) * 2.6, 10.5, 9.5, SKIN[0], 1);

    // 2. Cute stubby pointed stone tail peeking left
    ellF(cx - 48, cy + 16, 9.6, 5.4, (u, v, x, y) => ramp(SKIN, 0.45 - v * 0.42 - u * 0.14, bayer[y & 3][x & 3] / 16), 1);

    // 3. Cute turtle head facing RIGHT with blinking warm sprite eye
    const hx = cx + 50, hy = cy + 6 + Math.round(Math.sin(ph * 2 + 0.5) * 1.6);
    ellF(cx + 32, hy + 5, 12.5, 9.5, SKIN[1], 1);
    ellF(hx, hy, 18.8, 15.6, (u, v, x, y) => {
      const sp = smoothNoise(x * 0.25, y * 0.25);
      return ramp(SKIN, 0.54 - 0.28 * u - 0.36 * v + (sp - 0.5) * 0.14, bayer[y & 3][x & 3] / 16);
    }, 1);
    // Rosy cheek blush & gentle smiling mouth arc
    ellF(hx + 2, hy + 6.5, 4.4, 2.4, CHEEK, 1);
    for (let ox = 6; ox <= 11; ox++) {
      pF(hx + ox, hy + 7.5 - Math.max(0, ox - 8) * 0.7, SKIN[0]);
      pF(hx + ox, hy + 8.5 - Math.max(0, ox - 8) * 0.7, SKIN[0]);
    }
    if (blink) {
      for (let ox = 2; ox <= 10; ox++) {
        pF(hx + ox, hy - 2, EYE);
        pF(hx + ox, hy - 1, EYE);
      }
    } else {
      ellF(hx + 6.8, hy - 3.5, 5.0, 5.4, EYE, 1);
      ellF(hx + 5.2, hy - 5.5, 1.8, 1.8, PETAL[3], 1);
      ellF(hx + 7.4, hy - 0.6, 1.8, 1.2, GOLD[2], 1);
    }

    // 4. Stamp pre-baked carved stone carapace & lush bumpy moss mound shifted by waddle bob
    for (let y = scy - 54; y <= scy + 24; y++) {
      const dy = y - bob;
      if (dy < 4 || dy >= size - 4) continue;
      const srcRow = y * size;
      const dstRow = dy * size;
      for (let x = scx - 48; x <= scx + 48; x++) {
        const col = shellCol[srcRow + x];
        if (col) {
          colBuf[dstRow + x] = col;
          tagBuf[dstRow + x] = 1;
        }
      }
    }

    // 5. Swaying slender stem & crisp 5-petal white daisy atop moss mountain
    const sx0 = cx, sy0 = cy - 43;
    const fx = cx + sway, fy = cy - 68;
    for (let s = 0; s <= 28; s++) {
      const f = s / 28;
      const bx = sx0 + (fx - sx0) * f * f;
      const by = sy0 + (fy - sy0) * f;
      const sc = f > 0.55 ? MOSS[4] : MOSS[2];
      pF(bx - 1, by, sc);
      pF(bx, by, MOSS[5]);
      pF(bx + 1, by, MOSS[1]);
    }
    // Delicate stem leaf
    ellF(sx0 - 7 + sway * 0.3, sy0 - 12, 7.2, 3.6, (u, v) => ramp(MOSS, 0.72 - v * 0.32 - u * 0.16, 0.5), 1);
    // 5-petal white daisy blossom
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI * 0.5 + sway * 0.035;
      const px = fx + Math.cos(a) * 8.6;
      const py = fy + Math.sin(a) * 8.2;
      ellF(px, py, 6.2, 6.0, (u, v) => ramp(PETAL, 0.72 - u * 0.25 - v * 0.34, 0.5), 1);
    }
    ellF(fx, fy, 4.4, 4.4, (u, v) => ramp(GOLD, 0.76 - u * 0.28 - v * 0.34, 0.5), 1);

    // 6. Foreground stubby jade-slate feet with cute stone toenails
    ellF(cx - 21 + bf1, cy + 25.5 - Math.max(0, stepA) * 3.0, 12.2, 10.2, (u, v, x, y) =>
      ramp(SKIN, 0.62 - v * 0.42 - u * 0.18, bayer[y & 3][x & 3] / 16), 1);
    ellF(cx + 21 + bf2, cy + 25.5 - Math.max(0, -stepA) * 3.0, 12.2, 10.2, (u, v, x, y) =>
      ramp(SKIN, 0.62 - v * 0.42 - u * 0.18, bayer[y & 3][x & 3] / 16), 1);
    // Cute pale stone claws
    for (const footX of [cx - 14 + bf1, cx + 28 + bf2]) {
      ellF(footX, cy + 31, 2.5, 2.0, STONE[7], 1);
      ellF(footX - 4, cy + 31.8, 2.1, 1.8, STONE[6], 1);
    }

    // Subtle floating golden pollen mote drifting off daisy
    const pa = t % 18;
    if (pa < 12) {
      const py = fy - 8 - pa * 0.9;
      const px = fx + 14 + Math.sin(pa * 0.5) * 4;
      const pc = pa < 6 ? GOLD[3] : PETAL[3];
      pF(px, py, pc);
      pF(px + 1, py, pc);
      pF(px, py + 1, GOLD[2]);
    }

    // Selective outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        if (tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size]) {
          data[i] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moss_stone_turtle_imp_hi;
},
function(){
const bookshop_owl_keeper_hi = (() => {
  // 丸眼鏡で本を抱える古書店主 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const SKIN = [hex("#7a4635"), hex("#9e6249"), hex("#c28263"), hex("#dea180"), hex("#f2bfa0"), hex("#ffdfc4")];
  const HAIR = [hex("#2e2523"), hex("#473b37"), hex("#63554e"), hex("#82746c"), hex("#a69a92"), hex("#cfc5bc")];
  const SHIRT = [hex("#9c8f7d"), hex("#bdb09c"), hex("#ddd2bf"), hex("#f0e8d8"), hex("#fcf7ed")];
  const TWEED = [hex("#2b1c12"), hex("#402b1b"), hex("#573c26"), hex("#704e32"), hex("#8c6541"), hex("#ab8056")];
  const RED = [hex("#380b14"), hex("#5e1420"), hex("#851e2b"), hex("#ad2c35"), hex("#cf4144"), hex("#e8665d")];
  const PAGE = [hex("#a38b6b"), hex("#c4ae8c"), hex("#e0cfb3"), hex("#f2e6d0"), hex("#fcf6ea")];
  const GOLD = [hex("#66400e"), hex("#9e6919"), hex("#d49c2a"), hex("#f5cc4c"), hex("#fff2a8"), hex("#ffffff")];
  const PANTS = [hex("#1c1921"), hex("#2c2733"), hex("#3e3847")];
  const CHEEK = hex("#e6988a");
  const OUT_D = hex("#24161c");
  const OUT_GOLD = hex("#613b10");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  // Pre-bake upper torso (vest + sleeves + head + hair + glasses frame) into bodyCol/bodyTag
  const bodyCol = new Uint32Array(size * size);
  const bodyTag = new Uint8Array(size * size);
  const pantsCol = new Uint32Array(size * size);

  const cx = 82;
  // Static trousers grounding bottom
  for (let y = 124; y <= 145; y++) {
    for (let x = cx - 28; x <= cx + 28; x++) {
      const distC = Math.abs(x - cx);
      let shade = (distC < 2 && y > 128) ? 0 : (x < cx - 16 || x > cx + 16 ? 0 : (x < cx ? 2 : 1));
      if (y >= 144) shade = 0;
      pantsCol[y * size + x] = PANTS[shade];
    }
  }

  function ellB(ecX, ecY, rx, ry, fn) {
    for (let j = Math.floor(ecY - ry - 1); j <= Math.ceil(ecY + ry + 1); j++) {
      const v = (j + 0.5 - ecY) / ry;
      for (let i = Math.floor(ecX - rx - 1); i <= Math.ceil(ecX + rx + 1); i++) {
        const u = (i + 0.5 - ecX) / rx;
        if (u * u + v * v <= 1) {
          bodyCol[j * size + i] = typeof fn === "function" ? fn(u, v, i, j) : fn;
          bodyTag[j * size + i] = 1;
        }
      }
    }
  }
  function polyB(pts, col) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          bodyCol[j * size + i] = col;
          bodyTag[j * size + i] = 1;
        }
      }
    }
  }

  // Cream shirt sleeves
  ellB(cx - 34, 96, 12.6, 24.0, (u, v, x, y) => {
    const fold = Math.sin(v * 9.0) * 0.08;
    return ramp(SHIRT, 0.72 - u * 0.34 + fold, bayer[y & 3][x & 3] / 16);
  });
  ellB(cx + 34, 96, 12.6, 24.0, (u, v, x, y) => {
    const fold = Math.sin(v * 9.0) * 0.08;
    return ramp(SHIRT, 0.42 - u * 0.32 + fold, bayer[y & 3][x & 3] / 16);
  });

  // Authentic herringbone tweed waistcoat
  const vTop = 73, vBot = 128;
  for (let y = vTop; y < vBot; y++) {
    const v = (y - vTop) / (vBot - vTop);
    const hw = 30 + (v < 0.32 ? v * 12 : 3.8);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const distC = Math.abs(x - cx);
      const dit = bayer[y & 3][x & 3] / 16;
      if (y < vTop + 23 && distC < (vTop + 23 - y) * 0.62) {
        bodyCol[y * size + x] = ramp(SHIRT, 0.84 - (y - vTop) * 0.015 - (distC < 1 ? 0.08 : 0), dit);
        bodyTag[y * size + x] = 1;
        continue;
      }
      // Classic alternating V-chevron herringbone weave!
      const colBand = Math.floor(x / 5);
      const diag = (colBand & 1) ? ((x + y) % 5) : ((x - y + 200) % 5);
      const twill = diag === 0 ? 0.14 : (diag === 2 ? -0.10 : 0);
      let l = 0.56 - ((x - cx) / hw) * 0.28 - v * 0.12 + twill;
      if (y >= vBot - 2) l = 0.10;
      else if (distC < 1) l -= 0.18;
      bodyCol[y * size + x] = ramp(TWEED, l, dit);
      bodyTag[y * size + x] = 1;
    }
  }
  // Crisp collar points & burgundy silk bowtie
  polyB([[cx - 16, vTop], [cx - 2, vTop + 7], [cx - 9, vTop + 12]], SHIRT[4]);
  polyB([[cx + 16, vTop], [cx + 2, vTop + 7], [cx + 9, vTop + 12]], SHIRT[2]);
  polyB([[cx - 8, vTop + 6], [cx - 1, vTop + 8], [cx - 1, vTop + 11], [cx - 8, vTop + 13]], RED[3]);
  polyB([[cx + 8, vTop + 6], [cx + 1, vTop + 8], [cx + 1, vTop + 11], [cx + 8, vTop + 13]], RED[2]);
  ellB(cx, vTop + 9.5, 2.5, 2.6, RED[4]);

  // Brass vest buttons & draped gold pocket-watch chain
  for (const by of [vTop + 21, vTop + 29]) {
    ellB(cx, by, 2.2, 2.2, (u, v) => ramp(GOLD, 0.72 - u * 0.3 - v * 0.3, 0.5));
  }
  for (let i = 0; i <= 16; i++) {
    const f = i / 16;
    const chX = cx + 4 + f * 15;
    const chY = vTop + 34 + Math.sin(f * Math.PI) * 5.2;
    bodyCol[Math.round(chY) * size + Math.round(chX)] = GOLD[i & 1 ? 3 : 2];
    bodyCol[(Math.round(chY) + 1) * size + Math.round(chX)] = GOLD[1];
  }

  // Kindly smiling head & soft silver-brown hair
  const hy = 46;
  for (let y = hy + 18; y <= hy + 29; y++) {
    for (let x = cx - 7; x <= cx + 7; x++) bodyCol[y * size + x] = SKIN[x < cx ? 1 : 0];
  }
  ellB(cx, hy - 4, 26.2, 24.5, (u, v, x, y) => {
    const strand = Math.sin(u * 14.0 + v * 3.0) * 0.08;
    return ramp(HAIR, 0.44 - v * 0.24 - u * 0.24 + strand, bayer[y & 3][x & 3] / 16);
  });
  ellB(cx - 24, hy + 2, 5.2, 6.8, SKIN[2]);
  ellB(cx + 24, hy + 2, 5.2, 6.8, SKIN[1]);
  ellB(cx, hy + 2, 21.8, 22.0, (u, v, x, y) => {
    const n = smoothNoise(x * 0.2, y * 0.2);
    return ramp(SKIN, 0.62 - u * 0.24 - v * 0.32 + (n - 0.5) * 0.06, bayer[y & 3][x & 3] / 16);
  });
  // Soft side-swept silver-brown fringe & sideburns
  ellB(cx - 9, hy - 17, 16.5, 8.2, (u, v, x, y) => {
    const strand = Math.sin(x * 0.45) * 0.08;
    return ramp(HAIR, 0.72 - v * 0.30 + strand, bayer[y & 3][x & 3] / 16);
  });
  ellB(cx + 11, hy - 15.5, 12.6, 7.0, (u, v, x, y) => {
    const strand = Math.sin(x * 0.45) * 0.08;
    return ramp(HAIR, 0.48 - v * 0.24 + strand, bayer[y & 3][x & 3] / 16);
  });
  for (let y = hy - 7; y <= hy + 3; y++) {
    for (let ox = 0; ox < 4; ox++) {
      bodyCol[y * size + cx - 21 + ox] = HAIR[4];
      bodyCol[y * size + cx + 18 + ox] = HAIR[1];
    }
  }
  // Rosy cheeks, soft silver eyebrows, nose & kindly gentle smile
  ellB(cx - 12.5, hy + 9, 4.5, 2.8, CHEEK);
  ellB(cx + 12.5, hy + 9, 4.5, 2.8, CHEEK);
  for (let ox = 0; ox < 9; ox++) {
    bodyCol[(hy - 7) * size + (cx - 14 + ox)] = HAIR[2];
    bodyCol[(hy - 6) * size + (cx - 14 + ox)] = HAIR[1];
    bodyCol[(hy - 7) * size + (cx + 6 + ox)] = HAIR[2];
    bodyCol[(hy - 6) * size + (cx + 6 + ox)] = HAIR[1];
  }
  ellB(cx, hy + 5.8, 2.0, 1.5, SKIN[1]);
  for (let i = -5; i <= 5; i++) {
    const sy = Math.round(hy + 14.0 - Math.abs(i) * 0.28);
    bodyCol[sy * size + (cx + i)] = SKIN[0];
    bodyCol[(sy + 1) * size + (cx + i)] = SKIN[1];
  }

  // Round gold-rimmed spectacles frame
  for (const gx of [cx - 9.6, cx + 9.6]) {
    for (let a = 0; a < 48; a++) {
      const th = (a / 48) * Math.PI * 2;
      const rx = Math.round(gx + Math.cos(th) * 8.4);
      const ry = Math.round(hy + 1.8 + Math.sin(th) * 8.4);
      const gc = (th < -0.4 && th > -2.6) ? GOLD[4] : GOLD[1];
      bodyCol[ry * size + rx] = gc;
      bodyCol[ry * size + rx + 1] = gc;
    }
  }
  bodyCol[(hy + 2) * size + cx - 1] = GOLD[3];
  bodyCol[(hy + 2) * size + cx] = GOLD[3];
  bodyCol[(hy + 2) * size + cx + 1] = GOLD[3];

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size); // 1=char, 2=mote

  function pF(x, y, col, tg) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    colBuf[yi * size + xi] = col;
    tagBuf[yi * size + xi] = tg;
  }
  function polyF(pts, fn, tg) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) pF(i, j, fn((px - minX) / w, (py - minY) / h, i, j), tg);
      }
    }
  }
  function drawStar(sx, sy, r, edgeCol, coreCol) {
    const xi = Math.round(sx), yi = Math.round(sy);
    for (let d = -r; d <= r; d++) {
      const c = d === 0 ? coreCol : edgeCol;
      pF(xi + d, yi, c, 2);
      pF(xi, yi + d, c, 2);
    }
    if (r >= 3) {
      pF(xi - 1, yi - 1, edgeCol, 2);
      pF(xi + 1, yi - 1, edgeCol, 2);
      pF(xi - 1, yi + 1, edgeCol, 2);
      pF(xi + 1, yi + 1, edgeCol, 2);
    }
  }

  const motes = [
    { ox: -22, off: 0 }, { ox: -4, off: 9 }, { ox: 16, off: 18 },
    { ox: 28, off: 27 }, { ox: -32, off: 14 }, { ox: 7, off: 5 }
  ];

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const breath = Math.round(Math.sin(ph) * 2.0);
    const openAmt = 0.62 + 0.38 * Math.cos(ph);
    const blink = (t === 18 || t === 19);

    // 1. Static trousers
    for (let y = 124; y <= 145; y++) {
      const row = y * size;
      for (let x = cx - 28; x <= cx + 28; x++) {
        const c = pantsCol[row + x];
        if (c) { colBuf[row + x] = c; tagBuf[row + x] = 1; }
      }
    }

    // 2. Stamp pre-baked torso & head shifted by breathing motion
    for (let y = 18; y <= 128; y++) {
      const dy = y + breath;
      if (dy < 4 || dy >= size - 4) continue;
      const srcRow = y * size;
      const dstRow = dy * size;
      for (let x = 34; x <= 130; x++) {
        const c = bodyCol[srcRow + x];
        if (c) { colBuf[dstRow + x] = c; tagBuf[dstRow + x] = 1; }
      }
    }

    // 3. Eyes behind round spectacles + gentle glint
    const ey = hy + 2 + breath;
    for (const ex of [cx - 10, cx + 10]) {
      if (blink) {
        for (let ox = -3; ox <= 3; ox++) pF(ex + ox, ey + 1, OUT_D, 1);
      } else {
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 5) pF(ex + ox, ey + oy, OUT_D, 1);
          }
        }
        pF(ex - 1, ey - 1, PAGE[4], 1);
      }
      if ((t % 18) < 6) pF(ex - 4, ey - 3, GOLD[5], 1);
    }

    // 4. Thick embossed red leather hardcover book cradled smoothly opening & closing
    const spread = Math.round(18 + openAmt * 25);
    const bkY = 107 + breath;
    const tilt = Math.round(openAmt * 6.0);

    // Left leather cover & cream parchment pages
    polyF([
      [cx - spread - 5, bkY - 7 - tilt], [cx, bkY + 2], [cx, bkY + 27], [cx - spread - 5, bkY + 18 - tilt]
    ], (u, v, x, y) => {
      if (u > 0.32 && u < 0.56 && v > 0.58 && v < 0.78 && Math.abs((u - 0.44) * 1.4) + Math.abs(v - 0.68) < 0.11) return GOLD[3];
      const gr = smoothNoise(x * 0.3, y * 0.3);
      return ramp(RED, 0.72 - v * 0.48 + (gr - 0.5) * 0.14, bayer[y & 3][x & 3] / 16);
    }, 1);
    polyF([
      [cx - spread, bkY - 12 - tilt], [cx, bkY - 2], [cx, bkY + 16], [cx - spread, bkY + 7 - tilt]
    ], (u, v, x, y) => {
      const ln = v > 0.16 && v < 0.62 && u > 0.14 && u < 0.84 && (Math.floor(v * 18) & 1) === 0;
      if (ln) return PAGE[0];
      return ramp(PAGE, 0.84 - v * 0.42 - (u > 0.76 ? 0.25 : 0), bayer[y & 3][x & 3] / 16);
    }, 1);

    // Right leather cover & cream parchment pages
    polyF([
      [cx, bkY + 2], [cx + spread + 5, bkY - 7 - tilt], [cx + spread + 5, bkY + 18 - tilt], [cx, bkY + 27]
    ], (u, v, x, y) => {
      if (u > 0.44 && u < 0.68 && v > 0.58 && v < 0.78 && Math.abs((u - 0.56) * 1.4) + Math.abs(v - 0.68) < 0.11) return GOLD[2];
      const gr = smoothNoise(x * 0.3, y * 0.3);
      return ramp(RED, 0.54 - v * 0.44 + (gr - 0.5) * 0.14, bayer[y & 3][x & 3] / 16);
    }, 1);
    polyF([
      [cx, bkY - 2], [cx + spread, bkY - 12 - tilt], [cx + spread, bkY + 7 - tilt], [cx, bkY + 16]
    ], (u, v, x, y) => {
      const ln = v > 0.16 && v < 0.62 && u > 0.16 && u < 0.86 && (Math.floor(v * 18) & 1) === 0;
      if (ln) return PAGE[0];
      return ramp(PAGE, 0.78 - v * 0.42 - (u < 0.24 ? 0.25 : 0), bayer[y & 3][x & 3] / 16);
    }, 1);

    // Embossed gold spine clasp
    for (let y = bkY + 16; y <= bkY + 25; y++) {
      pF(cx - 2, y, GOLD[3], 1);
      pF(cx - 1, y, GOLD[4], 1);
      pF(cx, y, GOLD[2], 1);
      pF(cx + 1, y, GOLD[1], 1);
    }

    // Warm cradling hands gripping outer edges of the book
    for (const side of [-1, 1]) {
      const hxHand = cx + side * (spread + 3);
      for (let oy = -7; oy <= 7; oy++) {
        for (let ox = -6; ox <= 6; ox++) {
          if ((ox * ox) / 36 + (oy * oy) / 49 <= 1) {
            pF(hxHand + ox, bkY + 5 + oy, SKIN[side < 0 ? (oy < 0 ? 4 : 3) : (oy < 0 ? 2 : 1)], 1);
          }
        }
      }
    }

    // 5. Golden light motes floating softly upward from open antique book
    if (openAmt > 0.28) {
      for (const m of motes) {
        const a = (t + m.off) % 36;
        if (a < 22) {
          const p = a / 22;
          const mx = cx + m.ox + Math.sin(p * Math.PI * 2 + m.off) * 5.6;
          const my = bkY - 9 - p * 52;
          if (my >= 10) {
            if (a >= 4 && a <= 14) drawStar(mx, my, (a >= 7 && a <= 11) ? 4 : 2, GOLD[3], GOLD[5]);
            else { pF(mx, my, GOLD[4], 2); pF(mx + 1, my, GOLD[2], 2); }
          }
        }
      }
    }

    // Selective outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const tg = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size];
        if (tg) data[i] = tg === 2 ? OUT_GOLD : OUT_D;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bookshop_owl_keeper_hi;
},
function(){
const check_circle_done_ui_hi = (() => {
  // 鮮やかな緑の完了チェック丸UI 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const GRN = [
    hex("#082916"), hex("#0e4223"), hex("#156133"), hex("#1e8242"),
    hex("#2aa350"), hex("#3ec261"), hex("#5ed976"), hex("#8bed96"),
    hex("#bcf9c0"), hex("#e6ffe8")
  ];
  const WHT = [hex("#9eb5c7"), hex("#c7d8e6"), hex("#e6f0f8"), hex("#ffffff")];
  const RAY = [hex("#c98816"), hex("#ebb02a"), hex("#ffd44e"), hex("#fff09e"), hex("#ffffff")];
  const OUT_GRN = hex("#0f2e1c");
  const OUT_RAY = hex("#7d4c0e");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  // Pre-bake spherical geometry inside max radius for fast pulsing badge rendering
  const cx = 82, cy = 82, baseR = 50.0, maxR = 56.0;
  const x0 = Math.floor(cx - maxR), x1 = Math.ceil(cx + maxR);
  const y0 = Math.floor(cy - maxR), y1 = Math.ceil(cy + maxR);
  const pxArr = [], pyArr = [], distArr = [], dxArr = [], dyArr = [], ditArr = [];

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) continue;
      pxArr.push(x);
      pyArr.push(y);
      distArr.push(dist);
      dxArr.push(dx);
      dyArr.push(dy);
      ditArr.push(bayer[y & 3][x & 3] / 16);
    }
  }
  const nPix = pxArr.length;

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size); // 1=badge, 2=ray

  function pFX(x, y, col, tg) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    colBuf[yi * size + xi] = col;
    tagBuf[yi * size + xi] = tg;
  }

  function capsule(ax0, ay0, ax1, ay1, rad, fn) {
    const minX = Math.max(4, Math.floor(Math.min(ax0, ax1) - rad - 1));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(ax0, ax1) + rad + 1));
    const minY = Math.max(4, Math.floor(Math.min(ay0, ay1) - rad - 1));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(ay0, ay1) + rad + 1));
    const dx = ax1 - ax0, dy = ay1 - ay0, l2 = dx * dx + dy * dy || 1;
    const ln = Math.sqrt(l2);
    for (let j = minY; j <= maxY; j++) {
      const py = j + 0.5;
      for (let i = minX; i <= maxX; i++) {
        const px = i + 0.5;
        let f = ((px - ax0) * dx + (py - ay0) * dy) / l2;
        if (f < 0) f = 0; else if (f > 1) f = 1;
        const qx = ax0 + dx * f, qy = ay0 + dy * f;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= rad) {
          const side = (py - qy) / Math.max(0.1, rad);
          colBuf[j * size + i] = fn(f, side, d / rad, i, j);
          tagBuf[j * size + i] = 1;
        }
      }
    }
  }

  function drawStar(sx, sy, r, outer, core) {
    const xi = Math.round(sx), yi = Math.round(sy);
    for (let d = -r; d <= r; d++) {
      const c = d === 0 ? core : outer;
      pFX(xi + d, yi, c, 2);
      pFX(xi, yi + d, c, 2);
    }
    if (r >= 3) {
      pFX(xi - 1, yi - 1, outer, 2);
      pFX(xi + 1, yi - 1, outer, 2);
      pFX(xi - 1, yi + 1, outer, 2);
      pFX(xi + 1, yi + 1, outer, 2);
    }
  }

  const p0 = [56, 82], p1 = [75, 102], p2 = [110, 61];

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    let R = baseR;
    let checkProg = 1.0;
    let rayT = -1;
    let sweep = -1;

    if (t <= 7) {
      rayT = 0.25 + (t / 7) * 0.75;
      R = 50.8 + Math.sin((t / 7) * Math.PI) * 1.9;
    } else if (t <= 14) {
      R = 50.0;
      sweep = (t - 7) / 7;
    } else if (t <= 18) {
      R = 50.0 - Math.sin(((t - 14) / 4) * Math.PI) * 3.1;
      checkProg = Math.max(0, 1 - (t - 14) / 4);
    } else if (t <= 30) {
      R = 49.4 + ((t - 18) / 12) * 1.4;
      checkProg = (t - 18) / 12;
    } else {
      const p = (t - 30) / 5;
      R = 50.8 + Math.sin(p * Math.PI) * 3.4;
      rayT = p * 0.25;
    }

    // 1. Glossy sculpted emerald circular glass badge with raised bevel rim
    for (let k = 0; k < nPix; k++) {
      const dist = distArr[k];
      if (dist > R + 0.5) continue;
      const x = pxArr[k], y = pyArr[k];
      const nr = dist / R;
      const nx = dxArr[k] / R;
      const ny = dyArr[k] / R;
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nr * nr)));
      const light = -0.44 * nx - 0.54 * ny + 0.62 * nz;
      const dit = ditArr[k];

      let col;
      if (nr > 0.86) {
        // Raised sculpted glass outer bevel rim
        col = ramp(GRN, 0.34 + light * 0.56, dit);
      } else if (nr > 0.785) {
        // Recessed inner jewel channel
        col = ramp(GRN, ny < 0 ? 0.24 : 0.66, dit);
      } else {
        col = ramp(GRN, 0.44 + light * 0.38, dit);
        // Glossy curved upper-left jelly specular crescent arc
        if (nx < -0.14 && ny < -0.18 && nr > 0.44 && nr < 0.68) {
          const arcD = Math.abs(Math.hypot(nx + 0.06, ny + 0.06) - 0.58);
          if (arcD < 0.065) col = arcD < 0.032 ? GRN[9] : GRN[8];
        }
        // Celebratory diagonal gloss sweep during hold frames
        if (sweep >= 0) {
          const band = (nx + ny) - (-1.4 + sweep * 2.8);
          if (Math.abs(band) < 0.14 && nr < 0.77) {
            col = Math.abs(band) < 0.06 ? GRN[9] : GRN[8];
          }
        }
      }
      colBuf[y * size + x] = col;
      tagBuf[y * size + x] = 1;
    }

    // 2. Dimensional pure-white checkmark drawn smoothly stroke-by-stroke
    function drawCheck(prog, ox, oy, fn) {
      if (prog <= 0.02) return;
      const seg1 = Math.min(1, prog / 0.38);
      if (seg1 > 0) {
        const ax = p0[0] + (p1[0] - p0[0]) * seg1 + ox;
        const ay = p0[1] + (p1[1] - p0[1]) * seg1 + oy;
        capsule(p0[0] + ox, p0[1] + oy, ax, ay, 8.2, fn);
      }
      if (prog > 0.38) {
        const seg2 = Math.min(1, (prog - 0.38) / 0.62);
        const bx = p1[0] + (p2[0] - p1[0]) * seg2 + ox;
        const by = p1[1] + (p2[1] - p1[1]) * seg2 + oy;
        capsule(p1[0] + ox, p1[1] + oy, bx, by, 8.2, fn);
      }
    }
    drawCheck(checkProg, 0, 4.4, () => GRN[1]);
    drawCheck(checkProg, 0, 0, (_f, side, dr, x, y) => {
      if (dr > 0.84 && side > 0.25) return WHT[0];
      return ramp(WHT, 0.86 - side * 0.42 - dr * 0.12, bayer[y & 3][x & 3] / 16);
    });

    // 3. Cheerful radial golden completion burst rays popping outward around badge
    if (rayT >= 0 && rayT < 0.96) {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI * 0.125;
        const ca = Math.cos(a), sa = Math.sin(a);
        const rStart = R + 4.8 + rayT * 6.5;
        const rLen = Math.max(2.6, (1 - rayT * 0.72) * (k % 2 === 0 ? 11.5 : 7.8));
        const rEnd = Math.min(68.0, rStart + rLen);
        const steps = 12;
        for (let s = 0; s <= steps; s++) {
          const d = rStart + ((rEnd - rStart) * s) / steps;
          const rx = cx + ca * d;
          const ry = cy + sa * d;
          const rc = s < 4 ? RAY[4] : (k % 2 === 0 ? RAY[3] : RAY[2]);
          pFX(rx, ry, rc, 2);
          if (s < 7 && k % 2 === 0) {
            pFX(rx - sa * 1.1, ry + ca * 1.1, RAY[1], 2);
            pFX(rx + sa * 1.1, ry - ca * 1.1, RAY[2], 2);
          }
        }
      }
      if (rayT < 0.65) {
        drawStar(117, 52, rayT < 0.3 ? 5 : 3, RAY[2], RAY[4]);
      }
    }

    // Selective tinted outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const tg = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size];
        if (tg) data[i] = tg === 2 ? OUT_RAY : OUT_GRN;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return check_circle_done_ui_hi;
},
function(){
const sugar_glider_glide_hi = (() => {
  // 皮膜を広げて滑空するフクロモモンガ（右上向き） 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const FUR = [
    hex("#3a3d4f"), hex("#52576b"), hex("#6e758a"), hex("#8c94a8"),
    hex("#aab1c4"), hex("#c7cde0"), hex("#e0e4f0"), hex("#f5f7fc")
  ];
  const CREAM = [hex("#8c7c73"), hex("#ad9d92"), hex("#cbbcb0"), hex("#e3d6c8"), hex("#f5ebe0")];
  const STRIPE = [hex("#1a1621"), hex("#2c2636"), hex("#433c50")];
  const PINK = [hex("#a35162"), hex("#d47888"), hex("#f2a6b2"), hex("#ffd1d8")];
  const EYE = hex("#100c14");
  const WIND = hex("#d8eeff");
  const OUT_FUR = hex("#241f2c");
  const OUT_WIND = hex("#4e7ea6");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  // Pre-bake plush torso & expressive sugar glider head around local origin (cx=90, cy=72)
  const bcx = 90, bcy = 72;
  const bodyCol = new Uint32Array(size * size);
  const bodyTag = new Uint8Array(size * size);

  function pB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    bodyCol[yi * size + xi] = col;
    bodyTag[yi * size + xi] = 1;
  }
  function ellB(cx, cy, rx, ry, fn) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      const v = (j + 0.5 - cy) / ry;
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        const u = (i + 0.5 - cx) / rx;
        if (u * u + v * v <= 1) pB(i, j, typeof fn === "function" ? fn(u, v, i, j) : fn);
      }
    }
  }
  function capB(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, ln = Math.hypot(dx, dy) || 1;
    for (let j = Math.floor(Math.min(y0, y1) - r - 1); j <= Math.ceil(Math.max(y0, y1) + r + 1); j++) {
      for (let i = Math.floor(Math.min(x0, x1) - r - 1); i <= Math.ceil(Math.max(x0, x1) + r + 1); i++) {
        const px = i + 0.5, py = j + 0.5;
        let f = clamp(((px - x0) * dx + (py - y0) * dy) / l2, 0, 1);
        const qx = x0 + dx * f, qy = y0 + dy * f;
        if (Math.hypot(px - qx, py - qy) <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (ln * Math.max(0.1, r));
          pB(i, j, fn(f, side, i, j));
        }
      }
    }
  }

  // Plump oval gliding torso with smoothly tapered dark dorsal stripe & soft silky fur micro-noise
  capB(bcx - 20, bcy + 13, bcx + 14, bcy - 12, 20.5, (f, side, x, y) => {
    const furTex = smoothNoise(x * 0.28 + y * 0.14, y * 0.28 - x * 0.14);
    const dit = bayer[y & 3][x & 3] / 16;
    const stripeCenter = -0.22 + (furTex - 0.5) * 0.06;
    const stripeDist = Math.abs(side - stripeCenter);
    if (stripeDist < 0.19) {
      return STRIPE[furTex > 0.65 ? 1 : 0];
    }
    // Soft feathered transition between slate back fur and warm cream belly
    const creamStart = 0.26 + Math.sin(f * 3.14) * 0.08;
    if (side < creamStart) {
      const backShade = 0.60 - Math.max(0, side + 0.35) * 0.34 + (furTex - 0.5) * 0.18;
      return ramp(FUR, backShade, dit);
    }
    return ramp(CREAM, 0.84 - (side - creamStart) * 0.54 + (furTex - 0.5) * 0.14, dit);
  });

  // Expressive round head facing upper-right with large rounded ears & dark eye mask rings
  const hx = bcx + 21, hy = bcy - 21;
  ellB(hx - 16, hy - 18, 9.8, 12.2, (u, v, x, y) =>
    ramp(FUR, 0.52 - v * 0.34 - u * 0.14 + (smoothNoise(x * 0.3, y * 0.3) - 0.5) * 0.12, bayer[y & 3][x & 3] / 16));
  ellB(hx - 16, hy - 17, 5.2, 7.2, (u, v) => ramp(PINK, 0.66 - v * 0.34, 0.5));
  ellB(hx + 10, hy - 20, 9.8, 12.2, (u, v, x, y) =>
    ramp(FUR, 0.56 - v * 0.34 - u * 0.14 + (smoothNoise(x * 0.3, y * 0.3) - 0.5) * 0.12, bayer[y & 3][x & 3] / 16));
  ellB(hx + 10, hy - 19, 5.2, 7.2, (u, v) => ramp(PINK, 0.68 - v * 0.34, 0.5));

  ellB(hx, hy, 22.8, 19.6, (u, v, x, y) => {
    const tex = smoothNoise(x * 0.3, y * 0.3);
    const dit = bayer[y & 3][x & 3] / 16;
    if (Math.abs(u) < 0.15 && v < -0.04) return STRIPE[tex > 0.68 ? 1 : 0];
    if (v > 0.22 && Math.abs(u) < 0.68) return ramp(CREAM, 0.86 - Math.abs(u) * 0.22 + (tex - 0.5) * 0.10, dit);
    return ramp(FUR, 0.62 - u * 0.22 - v * 0.28 + (tex - 0.5) * 0.16, dit);
  });

  // Signature dark charcoal eye mask rings
  ellB(hx - 9.8, hy - 1.5, 7.5, 6.4, STRIPE[1]);
  ellB(hx + 10.2, hy - 1.2, 7.5, 6.4, STRIPE[1]);
  // Cute button pink nose & delicate happy smile
  ellB(hx + 1.2, hy + 7.2, 3.6, 2.3, PINK[0]);
  ellB(hx + 0.4, hy + 6.3, 1.8, 1.0, PINK[3]);
  pB(hx - 2, hy + 10.5, STRIPE[1]);
  pB(hx - 1, hy + 11.2, STRIPE[1]);
  pB(hx + 4, hy + 10.5, STRIPE[1]);
  pB(hx + 3, hy + 11.2, STRIPE[1]);

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size); // 1=glider, 2=wind

  function pF(x, y, col, tg) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    colBuf[yi * size + xi] = col;
    tagBuf[yi * size + xi] = tg;
  }
  function polyF(pts, fn, tg) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = Math.max(4, Math.floor(minY)); j <= Math.min(size - 5, Math.ceil(maxY)); j++) {
      for (let i = Math.max(4, Math.floor(minX)); i <= Math.min(size - 5, Math.ceil(maxX)); i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) pF(i, j, fn((px - minX) / w, (py - minY) / h, i, j), tg);
      }
    }
  }
  function ellF(cx, cy, rx, ry, fn) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      const v = (j + 0.5 - cy) / ry;
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        const u = (i + 0.5 - cx) / rx;
        if (u * u + v * v <= 1) pF(i, j, typeof fn === "function" ? fn(u, v) : fn, 1);
      }
    }
  }
  function capF(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, ln = Math.hypot(dx, dy) || 1;
    for (let j = Math.floor(Math.min(y0, y1) - r - 1); j <= Math.ceil(Math.max(y0, y1) + r + 1); j++) {
      for (let i = Math.floor(Math.min(x0, x1) - r - 1); i <= Math.ceil(Math.max(x0, x1) + r + 1); i++) {
        const px = i + 0.5, py = j + 0.5;
        let f = clamp(((px - x0) * dx + (py - y0) * dy) / l2, 0, 1);
        const qx = x0 + dx * f, qy = y0 + dy * f;
        if (Math.hypot(px - qx, py - qy) <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (ln * Math.max(0.1, r));
          pF(i, j, fn(f, side, i, j), 1);
        }
      }
    }
  }

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 4.5);
    const flutter = Math.sin(ph * 2) * 3.2;
    const tailWave = Math.sin(ph) * 9.0;
    const blink = (t === 22 || t === 23);

    const cx = bcx, cy = bcy + bob;

    // 1. Long fluffy waving sugar-glider bushy tail trailing smoothly in an S-curve bottom-left
    for (let s = 0; s <= 28; s++) {
      const f = s / 28;
      const tx = cx - 20 - f * 49;
      const ty = cy + 12 + f * 33 + Math.sin(f * Math.PI * 1.55 + ph) * 9.5 + tailWave * f * 0.22;
      const rad = 6.2 + Math.sin(f * Math.PI) * 5.2 + (f > 0.68 ? (1 - f) * 5.0 : 0);
      capF(tx, ty, tx - 2.2, ty + 1.5, rad, (_u, side, x, y) => {
        const ft = smoothNoise(x * 0.35, y * 0.35);
        if (f > 0.72 + (ft - 0.5) * 0.08) return STRIPE[ft > 0.55 ? 1 : 0];
        const dit = bayer[y & 3][x & 3] / 16;
        return ramp(FUR, 0.54 - side * 0.38 - f * 0.18 + (ft - 0.5) * 0.14, dit);
      });
    }

    // 2. Concave scalloped patagium gliding membranes fanning gracefully between fore & hind paws
    polyF([
      [cx + 14, cy - 26],
      [cx - 18, cy - 38 - flutter * 0.5],
      [cx - 33, cy - 18 + flutter * 0.3],
      [cx - 39, cy - 1 + flutter * 0.7],
      [cx - 35, cy + 14 + flutter * 0.5],
      [cx - 31, cy + 28 + flutter * 0.4],
      [cx - 12, cy + 26],
      [cx + 4, cy + 21]
    ], (u, v, x, y) => {
      const tex = smoothNoise(x * 0.28, y * 0.28);
      if (u < 0.12 || v < 0.12) return STRIPE[1];
      if (v > 0.80) return CREAM[0];
      return ramp(FUR, 0.62 - u * 0.28 + (tex - 0.5) * 0.14, bayer[y & 3][x & 3] / 16);
    }, 1);

    polyF([
      [cx + 42, cy - 11 + flutter * 0.5],
      [cx + 26, cy - 10],
      [cx + 12, cy - 9],
      [cx - 5, cy + 26],
      [cx + 12, cy + 32],
      [cx + 28, cy + 37 - flutter * 0.5],
      [cx + 36, cy + 21 + flutter * 0.1],
      [cx + 39, cy + 7 + flutter * 0.3]
    ], (u, v, x, y) => {
      const tex = smoothNoise(x * 0.28, y * 0.28);
      if (v < 0.15 && u > 0.45) return FUR[2];
      if (u > 0.84) return FUR[1];
      if (v > 0.82) return CREAM[0];
      return ramp(CREAM, 0.88 - u * 0.34 + (tex - 0.5) * 0.12, bayer[y & 3][x & 3] / 16);
    }, 1);

    // Cute tiny splayed pink paws & toes at all 4 gliding kite corners
    for (const [px, py, flipX] of [
      [cx - 21, cy - 38 - flutter * 0.4, -1],
      [cx + 44, cy - 11 + flutter * 0.4, 1],
      [cx - 34, cy + 29 + flutter * 0.4, -1],
      [cx + 30, cy + 37 - flutter * 0.4, 1]
    ]) {
      ellF(px, py, 6.0, 4.8, (u, v) => ramp(PINK, 0.70 - v * 0.32 - u * 0.18, 0.5));
      for (const [tx, ty] of [[3 * flipX, -3], [5 * flipX, 0], [3 * flipX, 3]]) {
        ellF(px + tx, py + ty, 2.0, 1.8, PINK[2]);
      }
      pF(px - 2 * flipX, py + 2, PINK[0]);
    }

    // 3. Stamp pre-baked silky torso & expressive face
    for (let y = 18; y <= 112; y++) {
      const dy = y + bob;
      if (dy < 4 || dy >= size - 4) continue;
      const srcRow = y * size;
      const dstRow = dy * size;
      for (let x = 52; x <= 142; x++) {
        const c = bodyCol[srcRow + x];
        if (c) {
          colBuf[dstRow + x] = c;
          tagBuf[dstRow + x] = 1;
        }
      }
    }

    // 4. Huge adorable glossy black eyes with twin white catchlights (or blink)
    const eyY = hy + 1 + bob;
    if (blink) {
      capF(hx - 15, eyY + 1, hx - 5, eyY + 1, 1.8, () => EYE);
      capF(hx + 5, eyY + 1, hx + 15, eyY + 1, 1.8, () => EYE);
    } else {
      for (const ex of [hx - 8.5, hx + 9.5]) {
        ellF(ex, eyY, 6.4, 7.2, EYE);
        ellF(ex - 2.3, eyY - 3.2, 2.0, 2.2, FUR[7]);
        ellF(ex + 2.5, eyY + 3.0, 1.2, 1.2, FUR[5]);
      }
    }

    // 5. Crisp wind-speed streaks gliding diagonally past
    const wA = (t % 18) / 18;
    const wB = ((t + 9) % 18) / 18;
    for (const [ox, oy, prog, len] of [[146, 36, wA, 12], [126, 118, wB, 9]]) {
      const sx = Math.round(ox - prog * 40);
      const sy = Math.round(oy + prog * 26);
      for (let i = 0; i < len; i++) {
        pF(sx - i, sy + (i >> 1), WIND, 2);
        pF(sx - i, sy + (i >> 1) + 1, WIND, 2);
      }
    }

    // Selective outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const tg = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size];
        if (tg) data[i] = tg === 2 ? OUT_WIND : OUT_FUR;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sugar_glider_glide_hi;
},
function(){
const flaky_almond_croissant_hi = (() => {
  // 粉砂糖舞うアーモンドクロワッサン 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const CRUST = [
    hex("#3b1707"), hex("#5c260b"), hex("#803812"), hex("#a64e18"),
    hex("#c96b20"), hex("#e08b2d"), hex("#f0ab41"), hex("#f9c964"),
    hex("#ffe28e"), hex("#fff2c2")
  ];
  const ALM = [hex("#5e3312"), hex("#875224"), hex("#b57c44"), hex("#d9aa73"), hex("#f0cfa0"), hex("#fff4da")];
  const SUGAR = [hex("#cfdce8"), hex("#e8eff7"), hex("#ffffff")];
  const GOLD = hex("#ffea8f");
  const OUT_CRUST = hex("#30160a");
  const OUT_SUGAR = hex("#849ab3");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  // Pre-bake richly layered flaky laminated croissant with toasted almonds & dusted powdered sugar
  const baseCol = new Uint32Array(size * size);
  const baseTag = new Uint8Array(size * size); // 1=pastry

  const cx = 82, cy = 96;

  function ellP(ecx, ecy, rx, ry, rot, fn) {
    const mr = Math.max(rx, ry) + 2;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let j = Math.floor(ecy - mr); j <= Math.ceil(ecy + mr); j++) {
      for (let i = Math.floor(ecx - mr); i <= Math.ceil(ecx + mr); i++) {
        const dx = i + 0.5 - ecx, dy = j + 0.5 - ecy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) {
          baseCol[j * size + i] = fn(u, v, i, j);
          baseTag[j * size + i] = 1;
        }
      }
    }
  }

  // 7 overlapping puffed spiral dough segments forming crisp authentic crescent silhouette
  const lobes = [
    { x: cx - 51, y: cy + 19, rx: 14.5, ry: 10.6, rot: 0.72 },
    { x: cx + 51, y: cy + 19, rx: 14.5, ry: 10.6, rot: -0.72 },
    { x: cx - 35, y: cy + 7, rx: 20.0, ry: 16.8, rot: 0.50 },
    { x: cx + 35, y: cy + 7, rx: 20.0, ry: 16.8, rot: -0.50 },
    { x: cx - 17, y: cy - 5, rx: 23.6, ry: 22.8, rot: 0.24 },
    { x: cx + 17, y: cy - 5, rx: 23.6, ry: 22.8, rot: -0.24 },
    { x: cx, y: cy - 9, rx: 27.2, ry: 28.2, rot: 0.0 }
  ];

  for (const g of lobes) {
    ellP(g.x, g.y, g.rx, g.ry, g.rot, (u, v, x, y) => {
      const d = Math.hypot(u, v);
      const dit = bayer[y & 3][x & 3] / 16;
      // Crisp flaky lamination striations curving organically across puff
      const bake = smoothNoise(x * 0.16 + 3, y * 0.16 - 5);
      const fine = hash2(x, y);
      const flake = Math.sin(v * 11.5 + u * 2.2 + bake * 1.4) * 0.12;
      let val = 0.56 - 0.22 * u - 0.42 * v + (1 - d) * 0.26 + flake + (bake - 0.5) * 0.16;
      // Caramelized crispy crease seam along overlap boundaries
      if (d > 0.87 && v > -0.15) val = 0.08;
      else if (d > 0.90) val = 0.18;
      if (fine > 0.93 && v < 0.2) val += 0.10;
      if (fine < 0.06 && v > 0.1) val -= 0.14;
      return ramp(CRUST, val, dit);
    });
  }

  // Highlighted flaky spiral ridges tucked between dough layers
  for (const [rx, ry, h, flip] of [
    [cx - 23, cy - 18, 22, 1],
    [cx + 23, cy - 18, 22, -1],
    [cx - 39, cy - 2, 16, 1],
    [cx + 39, cy - 2, 16, -1]
  ]) {
    for (let i = 0; i < h; i++) {
      const sx = Math.round(rx + flip * (i * 0.22));
      const sy = ry + i;
      baseCol[sy * size + sx] = i < 7 ? CRUST[9] : CRUST[7];
      baseCol[sy * size + sx + flip] = CRUST[6];
      baseCol[sy * size + sx - flip] = CRUST[0];
    }
  }

  // Generous toasted sliced almond petals resting across golden crown
  const almonds = [
    [-2, -28, 10.0, 5.4, -0.30], [-21, -18, 8.6, 4.8, 0.45],
    [19, -21, 9.0, 5.0, -0.50], [2, -12, 9.4, 5.2, 0.20],
    [-35, -3, 7.8, 4.4, 0.60], [33, -5, 7.8, 4.4, -0.65],
    [-14, -3, 7.0, 4.2, -0.25], [14, 2, 7.0, 4.0, 0.40],
    [-28, 8, 6.2, 3.6, 0.35], [27, 9, 6.2, 3.6, -0.38]
  ];
  for (const [ox, oy, rx, ry, rot] of almonds) {
    ellP(cx + ox, cy + oy, rx, ry, rot, (u, v, x, y) => {
      const d = Math.hypot(u, v);
      const grain = smoothNoise(x * 0.35, y * 0.35);
      if (d > 0.78) return ALM[0]; // toasted crisp brown edge
      return ramp(ALM, 0.72 - v * 0.34 - Math.abs(u) * 0.14 + (grain - 0.5) * 0.12, bayer[y & 3][x & 3] / 16);
    });
  }

  // Soft dusted powdered sugar snow clinging across crown & almonds
  for (let y = cy - 40; y <= cy + 16; y++) {
    for (let x = cx - 50; x <= cx + 50; x++) {
      const i = y * size + x;
      if (!baseTag[i]) continue;
      const dx = (x - cx) / 50;
      const dy = (y - (cy - 18)) / 30;
      const mask = 1 - Math.hypot(dx * 0.9, dy * 1.15);
      if (mask <= 0) continue;
      const snow = smoothNoise(x * 0.22 + 7, y * 0.22 - 9) * 0.7 + hash2(x, y) * 0.3;
      if (snow + mask * 0.55 > 1.18) {
        baseCol[i] = snow > 0.78 ? SUGAR[2] : (hash2(x + 9, y + 3) > 0.45 ? SUGAR[1] : SUGAR[0]);
      }
    }
  }

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size); // 1=croissant, 2=sugar

  function pF(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    colBuf[yi * size + xi] = col;
    tagBuf[yi * size + xi] = 2;
  }
  function drawStar(sx, sy, r, outer, core) {
    const xi = Math.round(sx), yi = Math.round(sy);
    for (let d = -r; d <= r; d++) {
      const c = d === 0 ? core : outer;
      pF(xi + d, yi, c);
      pF(xi, yi + d, c);
    }
  }

  const flakes = [
    { ox: -38, off: 0 }, { ox: -16, off: 7 }, { ox: 7, off: 14 },
    { ox: 28, off: 21 }, { ox: 44, off: 28 }, { ox: -2, off: 32 },
    { ox: -27, off: 18 }, { ox: 18, off: 4 }
  ];

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph) * 3.5);

    // 1. Stamp pre-baked croissant shifted smoothly by bounce
    for (let y = 50; y <= 134; y++) {
      const dy = y - bounce;
      if (dy < 4 || dy >= size - 4) continue;
      const srcRow = y * size;
      const dstRow = dy * size;
      for (let x = 14; x <= 150; x++) {
        const c = baseCol[srcRow + x];
        if (c) {
          colBuf[dstRow + x] = c;
          tagBuf[dstRow + x] = 1;
        }
      }
    }

    // 2. Gently falling powdered sugar flakes floating down onto crown
    for (const fl of flakes) {
      const a = (t + fl.off) % 36;
      if (a < 22) {
        const p = a / 22;
        const fx = cx + fl.ox + Math.sin(p * Math.PI * 2 + fl.off) * 4.5;
        const fy = 26 + p * 38;
        if (a >= 6 && a <= 12 && (fl.off % 14 === 0)) {
          drawStar(fx, fy, 3, GOLD, SUGAR[2]);
        } else {
          const c = a < 14 ? SUGAR[2] : SUGAR[0];
          pF(fx, fy, c);
          pF(fx + 1, fy, c);
        }
      }
    }

    // Subtle crisp warm sparkle glinting near croissant crest
    if (t < 10 || (t >= 18 && t < 26)) drawStar(cx - 28, cy - 31 - bounce, 3, GOLD, SUGAR[2]);
    if (t >= 9 && t < 20) drawStar(cx + 32, cy - 26 - bounce, 3, GOLD, SUGAR[2]);

    // Selective outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const tg = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size];
        if (tg) data[i] = tg === 2 ? OUT_SUGAR : OUT_CRUST;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flaky_almond_croissant_hi;
},
function(){
const crossed_fingers_luck_hi = (() => {
  // 幸運を祈るクロス指サイン 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const SKIN = [
    hex("#592721"), hex("#78382c"), hex("#9c503c"), hex("#bf6e52"),
    hex("#db8e6c"), hex("#edad8a"), hex("#fac9a6"), hex("#ffe0c4"),
    hex("#fff3e6")
  ];
  const NAIL = [hex("#dbb29e"), hex("#f0d3c2"), hex("#fff7ed")];
  const CUFF = [hex("#132b40"), hex("#1d405e"), hex("#2b5c80"), hex("#3f7aa3"), hex("#609ec4"), hex("#8ec7e8")];
  const GOLD = [hex("#b87210"), hex("#e6a622"), hex("#ffd147"), hex("#fff094"), hex("#ffffff")];
  const OUT_SKIN = hex("#301619");
  const OUT_GOLD = hex("#6b3f0b");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  const colBuf = new Uint32Array(size * size);
  const grpBuf = new Uint8Array(size * size); // 1=cuff, 2=palm, 3=index, 4=middle, 5=ring, 6=pinky, 7=thumb, 9=star
  const grpCopy = new Uint8Array(size * size);

  function ellG(ecx, ecy, rx, ry, fn, g) {
    for (let j = Math.max(4, Math.floor(ecy - ry - 1)); j <= Math.min(size - 5, Math.ceil(ecy + ry + 1)); j++) {
      const v = (j + 0.5 - ecy) / ry;
      for (let i = Math.max(4, Math.floor(ecx - rx - 1)); i <= Math.min(size - 5, Math.ceil(ecx + rx + 1)); i++) {
        const u = (i + 0.5 - ecx) / rx;
        if (u * u + v * v <= 1) {
          colBuf[j * size + i] = typeof fn === "function" ? fn(u, v, i, j) : fn;
          grpBuf[j * size + i] = g;
        }
      }
    }
  }
  function capG(x0, y0, x1, y1, r, fn, g) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, ln = Math.hypot(dx, dy) || 1;
    for (let j = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1)); j <= Math.min(size - 5, Math.ceil(Math.max(y0, y1) + r + 1)); j++) {
      for (let i = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1)); i <= Math.min(size - 5, Math.ceil(Math.max(x0, x1) + r + 1)); i++) {
        const px = i + 0.5, py = j + 0.5;
        let f = clamp(((px - x0) * dx + (py - y0) * dy) / l2, 0, 1);
        const qx = x0 + dx * f, qy = y0 + dy * f;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          const side = ((px - qx) * -dy + (py - qy) * dx) / (ln * Math.max(0.1, r));
          colBuf[j * size + i] = fn(f, side, d / r, i, j);
          grpBuf[j * size + i] = g;
        }
      }
    }
  }
  function drawCrease(col, gA, gB) {
    grpCopy.set(grpBuf);
    for (let y = 14; y < 145; y++) {
      const row = y * size;
      for (let x = 24; x < 140; x++) {
        const i = row + x;
        if (grpCopy[i] !== gA) continue;
        if (grpCopy[i - 1] === gB || grpCopy[i + 1] === gB || grpCopy[i - size] === gB || grpCopy[i + size] === gB ||
            grpCopy[i - 2] === gB || grpCopy[i + 2] === gB) {
          colBuf[i] = col;
        }
      }
    }
  }
  function pStar(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    colBuf[yi * size + xi] = col;
    grpBuf[yi * size + xi] = 9;
  }
  function drawStar(sx, sy, r, outer, mid, core) {
    const xi = Math.round(sx), yi = Math.round(sy);
    for (let d = -r; d <= r; d++) {
      const ad = Math.abs(d);
      const c = ad === 0 ? core : (ad <= 1 ? mid : outer);
      pStar(xi + d, yi, c);
      pStar(xi, yi + d, c);
    }
    if (r >= 4) {
      pStar(xi - 1, yi - 1, mid);
      pStar(xi + 1, yi - 1, mid);
      pStar(xi - 1, yi + 1, mid);
      pStar(xi + 1, yi + 1, mid);
      pStar(xi - 2, yi - 1, outer);
      pStar(xi + 2, yi - 1, outer);
      pStar(xi - 1, yi - 2, outer);
      pStar(xi + 1, yi - 2, outer);
    } else if (r >= 2) {
      pStar(xi - 1, yi - 1, outer);
      pStar(xi + 1, yi - 1, outer);
      pStar(xi - 1, yi + 1, outer);
      pStar(xi + 1, yi + 1, outer);
    }
  }

  const starDefs = [
    { x: 46, y: 37, off: 0, maxR: 6 },
    { x: 115, y: 33, off: 9, maxR: 4 },
    { x: 51, y: 63, off: 18, maxR: 4 },
    { x: 120, y: 58, off: 27, maxR: 6 },
    { x: 80, y: 23, off: 13, maxR: 4 }
  ];

  return function(frame = 0) {
    colBuf.fill(0);
    grpBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.5);
    const squeeze = Math.sin(ph * 2) * 1.2;

    const cx = 82;

    // 1. Tailored slate-teal wrist cuff with woven fabric texture & bright rim
    capG(cx - 5, 118 + bob, cx - 5, 130 + bob, 18.0, (_f, side, _dr, x, y) => {
      const rib = (Math.floor(y * 0.5) & 1) ? 0.04 : -0.04;
      return ramp(CUFF, 0.56 - side * 0.44 + rib, bayer[y & 3][x & 3] / 16);
    }, 1);
    ellG(cx - 5, 117 + bob, 18.5, 5.2, CUFF[5], 1);
    ellG(cx + 5, 129 + bob, 2.4, 2.4, NAIL[2], 1); // tiny pearl cuff button

    // 2. Warm sculpted palm base mass
    ellG(cx - 2, 95 + bob, 28.0, 24.8, (u, v, x, y) => {
      const tx = smoothNoise(x * 0.22, y * 0.22);
      return ramp(SKIN, 0.58 - u * 0.28 - v * 0.34 + (tx - 0.5) * 0.08, bayer[y & 3][x & 3] / 16);
    }, 2);

    // 3. BACK finger: Index finger standing tall slightly right
    capG(cx + 2, 81 + bob, cx + 10 - squeeze, 37 + bob, 9.4, (f, side, _dr, x, y) => {
      if (f > 0.82 && side > -0.32 && side < 0.56) {
        return ramp(NAIL, 0.80 - side * 0.32, 0.5);
      }
      const knuckle = (f > 0.40 && f < 0.46 && Math.abs(side) < 0.42) ? -0.14 : 0;
      return ramp(SKIN, 0.62 - side * 0.42 + knuckle, bayer[y & 3][x & 3] / 16);
    }, 3);

    // 4. FRONT finger: Middle finger clearly crossing LEFT over index finger!
    capG(cx + 13, 79 + bob, cx + 3.5, 62 + bob, 9.4, (_f, side, _dr, x, y) =>
      ramp(SKIN, 0.62 - side * 0.42, bayer[y & 3][x & 3] / 16), 4);
    capG(cx + 3.5, 62 + bob, cx - 9.5 + squeeze, 41 + bob, 8.9, (f, side, _dr, x, y) => {
      if (f > 0.80 && side > -0.32 && side < 0.56) {
        return ramp(NAIL, 0.86 - side * 0.30, 0.5);
      }
      const knuckle = (f > 0.44 && f < 0.50 && Math.abs(side) < 0.42) ? -0.14 : 0;
      return ramp(SKIN, 0.72 - side * 0.42 + knuckle, bayer[y & 3][x & 3] / 16);
    }, 4);
    drawCrease(SKIN[0], 3, 4);

    // 5. Curled ring & pinky fingers tucked neatly against right palm flank
    ellG(cx + 17.5, 88 + bob, 9.4, 11.4, (u, v, x, y) =>
      ramp(SKIN, 0.56 - v * 0.34 - u * 0.26, bayer[y & 3][x & 3] / 16), 5);
    ellG(cx + 27.6, 95 + bob, 7.2, 9.4, (u, v, x, y) =>
      ramp(SKIN, 0.46 - v * 0.32 - u * 0.24, bayer[y & 3][x & 3] / 16), 6);
    drawCrease(SKIN[0], 5, 6);
    drawCrease(SKIN[0], 2, 5);

    // 6. Thumb tucked snugly forward across lower palm over curled fingers
    capG(cx - 21, 95 + bob, cx + 5, 90 + bob, 10.0, (f, side, _dr, x, y) => {
      if (f > 0.78 && side < 0.14) return ramp(NAIL, 0.76 - side * 0.4, 0.5);
      return ramp(SKIN, 0.68 - side * 0.46, bayer[y & 3][x & 3] / 16);
    }, 7);
    drawCrease(SKIN[0], 2, 7);
    drawCrease(SKIN[0], 5, 7);

    // Crisp bright fingernail shine crescents
    ellG(cx + 9 - squeeze, 34 + bob, 2.2, 1.5, NAIL[2], 3);
    ellG(cx - 10 + squeeze, 39 + bob, 2.2, 1.5, NAIL[2], 4);

    // 7. Twinkling golden lucky stars orbiting the crossed fingertips
    for (const s of starDefs) {
      const a = (t + s.off) % 36;
      if (a < 22) {
        let r = 2;
        if (a >= 5 && a <= 11) r = s.maxR;
        else if (a >= 2 && a <= 16) r = Math.min(4, s.maxR);
        drawStar(s.x, s.y + Math.round(Math.sin(ph + s.off) * 2.2), r, GOLD[1], GOLD[3], GOLD[4]);
      }
    }

    // Selective outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const g = grpBuf[i - 1] || grpBuf[i + 1] || grpBuf[i - size] || grpBuf[i + size];
        if (g) data[i] = g === 9 ? OUT_GOLD : OUT_SKIN;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crossed_fingers_luck_hi;
},
function(){
const wooden_pill_organizer_hi = (() => {
  // 曜日ごとに分かれた木製ピルケース 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const WOOD = [
    hex("#422c1b"), hex("#63462e"), hex("#876444"), hex("#ab845c"),
    hex("#c9a379"), hex("#dfbe96"), hex("#eed4b2"), hex("#f8e7ce"),
    hex("#fff8eb")
  ];
  const BRASS = [hex("#52350e"), hex("#8c5e1c"), hex("#c79332"), hex("#f5ce5c"), hex("#fff2a8")];
  const SHINE = hex("#ffffff");
  const SHINE_SOFT = hex("#d8f0ff");
  const OUT_WOOD = hex("#2e1f19");
  const OUT_STAR = hex("#7d9bb5");

  // 7 jewel-like weekday pill palettes (Sun..Sat)
  const PILLS = [
    [hex("#6e1422"), hex("#b52e3c"), hex("#e65863"), hex("#ffaeb3")], // Sun coral-red
    [hex("#7d3d0c"), hex("#c96d20"), hex("#f29c3f"), hex("#ffdaa3")], // Mon peach-orange
    [hex("#7a5c0c"), hex("#c99d1c"), hex("#f5cc38"), hex("#fff3ad")], // Tue sunny yellow
    [hex("#125233"), hex("#228c56"), hex("#47bf77"), hex("#adf5c4")], // Wed mint-green
    [hex("#144370"), hex("#2471b0"), hex("#4da6ed"), hex("#b8e7ff")], // Thu sky-blue
    [hex("#3e1e6e"), hex("#6f3eb0"), hex("#9f6be6"), hex("#e2c7ff")], // Fri lavender
    [hex("#7c91a6"), hex("#adbfd1"), hex("#dce7f2"), hex("#ffffff")]  // Sat pearl white
  ];

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  // Pre-bake static wooden tray body, 7 compartments, glossy pills, front pips & brass clasp
  const baseCol = new Uint32Array(size * size);
  const baseTag = new Uint8Array(size * size);

  const x0 = 19, x1 = 145;
  const trayTop = 76, trayBot = 104, frontBot = 132;
  const innerL = x0 + 7, innerR = x1 - 7;
  const slotW = (innerR - innerL) / 7;

  // Tray rim & 7 recessed weekday compartments
  for (let y = trayTop; y < trayBot; y++) {
    const v = (y - trayTop) / (trayBot - trayTop);
    const rx0 = x0 + (y === trayTop ? 3 : (y === trayTop + 1 ? 1 : 0));
    const rx1 = x1 - (y === trayTop ? 3 : (y === trayTop + 1 ? 1 : 0));
    for (let x = rx0; x < rx1; x++) {
      const dit = bayer[y & 3][x & 3] / 16;
      const idx = y * size + x;
      if (x < innerL || x >= innerR || y < trayTop + 4 || y >= trayBot - 4) {
        const gr = smoothNoise(x * 0.08, y * 0.45);
        let l = y < trayTop + 4 ? 0.90 : (y >= trayBot - 4 ? 0.68 : 0.64);
        l += (gr - 0.5) * 0.14 - (x > 110 ? 0.12 : 0);
        baseCol[idx] = ramp(WOOD, l, dit);
      } else {
        const innerX = x - innerL;
        const local = innerX % slotW;
        if (local < 2.6 && innerX > 2) {
          baseCol[idx] = ramp(WOOD, 0.72 - v * 0.16, dit);
        } else {
          // Deep recessed wooden slot interior
          const occ = (v < 0.25 ? -0.18 : 0) + (local > slotW - 2.2 ? -0.08 : 0);
          baseCol[idx] = ramp(WOOD, 0.16 + v * 0.20 + occ, dit);
        }
      }
      baseTag[idx] = 1;
    }
  }

  // Glossy round tablets & oval capsules nestled in all 7 compartments
  for (let d = 0; d < 7; d++) {
    const cxSlot = innerL + (d + 0.5) * slotW + 0.5;
    const py = trayTop + 15.0 + (d % 2 === 0 ? -0.8 : 1.0);
    const pCol = PILLS[d];
    const rx = (d & 1) ? 5.2 : 6.0;
    const ry = (d & 1) ? 7.2 : 6.0;
    for (let y = Math.floor(py - ry - 1); y <= Math.ceil(py + ry + 1); y++) {
      const v = (y + 0.5 - py) / ry;
      for (let x = Math.floor(cxSlot - rx - 1); x <= Math.ceil(cxSlot + rx + 1); x++) {
        const u = (x + 0.5 - cxSlot) / rx;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr));
        const light = 0.52 - u * 0.28 - v * 0.36 + nz * 0.28;
        let col = ramp(pCol, light, bayer[y & 3][x & 3] / 16);
        // Subtle seam groove on oval capsules
        if ((d & 1) && Math.abs(v) < 0.12) col = pCol[0];
        baseCol[y * size + x] = col;
        baseTag[y * size + x] = 1;
      }
    }
    // Crisp specular jelly highlight dot on every pill
    baseCol[(Math.round(py - 2.4)) * size + Math.round(cxSlot - 2.0)] = SHINE;
    baseCol[(Math.round(py - 2.4)) * size + Math.round(cxSlot - 1.0)] = SHINE;
    baseCol[(Math.round(py - 1.4)) * size + Math.round(cxSlot - 2.0)] = SHINE;
  }

  // Smooth rounded pale-wood front wall
  for (let y = trayBot; y < frontBot; y++) {
    const v = (y - trayBot) / (frontBot - trayBot);
    const inset = y >= frontBot - 4 ? (y === frontBot - 1 ? 7 : (y === frontBot - 2 ? 4 : 2)) : 0;
    for (let x = x0 + inset; x < x1 - inset; x++) {
      const dit = bayer[y & 3][x & 3] / 16;
      const gr = smoothNoise(x * 0.065 + 2.4, y * 0.42 + smoothNoise(x * 0.09, y * 0.12) * 1.2);
      let l = 0.68 - ((x - x0) / (x1 - x0)) * 0.22 - v * 0.24 + (gr - 0.5) * 0.16;
      if (y <= trayBot + 1) l = 0.94;
      else if (y >= frontBot - 2) l = 0.12;
      else if (y >= frontBot - 5) l -= 0.16;
      baseCol[y * size + x] = ramp(WOOD, l, dit);
      baseTag[y * size + x] = 1;
    }
  }
  // Color-coded weekday indicator pips along front wooden lip
  for (let d = 0; d < 7; d++) {
    const px = Math.round(innerL + (d + 0.5) * slotW);
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        if (ox * ox + oy * oy <= 5) {
          baseCol[(trayBot + 13 + oy) * size + px + ox] = PILLS[d][oy < 0 ? 3 : (oy === 0 ? 2 : 0)];
        }
      }
    }
  }
  // Front brass latch clasp tab
  for (let y = trayBot - 2; y <= trayBot + 6; y++) {
    for (let x = 77; x <= 87; x++) {
      const border = x === 77 || x === 87 || y === trayBot + 6;
      baseCol[y * size + x] = border ? BRASS[0] : (y === trayBot - 2 || y === trayBot - 1 ? BRASS[4] : BRASS[2]);
    }
  }

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size); // 1=box, 2=sparkle

  function pFX(x, y, col, tg) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    colBuf[yi * size + xi] = col;
    tagBuf[yi * size + xi] = tg;
  }
  function drawStar(sx, sy, r, outer, core) {
    const xi = Math.round(sx), yi = Math.round(sy);
    for (let d = -r; d <= r; d++) {
      const c = d === 0 ? core : outer;
      pFX(xi + d, yi, c, 2);
      pFX(xi, yi + d, c, 2);
    }
    if (r >= 3) {
      pFX(xi - 1, yi - 1, outer, 2);
      pFX(xi + 1, yi - 1, outer, 2);
      pFX(xi - 1, yi + 1, outer, 2);
      pFX(xi + 1, yi + 1, outer, 2);
    }
  }

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const lidOpen = 26 + Math.round((0.5 + 0.5 * Math.cos(ph)) * 12.0);
    const sweep = ((t + 4) % 36) / 36;

    // 1. Hinged pale-wood lid breathing smoothly open along rear edge
    const lidTopY = trayTop - lidOpen;
    for (let y = lidTopY; y <= trayTop; y++) {
      const v = (y - lidTopY) / Math.max(1, lidOpen);
      const inset = y < lidTopY + 2 ? 7 : (y < lidTopY + 5 ? 3 : 0);
      const slant = Math.round((1 - v) * 6.0);
      const lx0 = x0 + inset + slant;
      const lx1 = x1 - inset - slant;
      for (let x = lx0; x < lx1; x++) {
        const border = y < lidTopY + 4 || x < lx0 + 5 || x >= lx1 - 5;
        const gr = smoothNoise(x * 0.075, y * 0.36);
        const dit = bayer[y & 3][x & 3] / 16;
        let l = 0.66 - v * 0.22 - ((x - lx0) / Math.max(1, lx1 - lx0)) * 0.14 + (gr - 0.5) * 0.14;
        if (y === trayTop) l = 0.08;
        else if (y > trayTop - 5) l -= 0.22;
        else if (border) l = y < lidTopY + 4 ? 0.88 : 0.52;
        colBuf[y * size + x] = ramp(WOOD, l, dit);
        tagBuf[y * size + x] = 1;
      }
    }

    // 2. Stamp pre-baked wooden tray, 7 weekday pills & front wall
    for (let y = trayTop; y < frontBot; y++) {
      const row = y * size;
      for (let x = x0; x < x1; x++) {
        const c = baseCol[row + x];
        if (c) {
          colBuf[row + x] = c;
          tagBuf[row + x] = 1;
        }
      }
    }

    // Twin antique brass hinges along rear seam
    for (const hx of [x0 + 26, x1 - 35]) {
      for (let y = trayTop - 4; y <= trayTop + 2; y++) {
        for (let x = hx; x < hx + 9; x++) {
          const border = x === hx || x === hx + 8 || y === trayTop + 2;
          colBuf[y * size + x] = border ? BRASS[0] : (y === trayTop - 4 ? BRASS[4] : BRASS[2]);
          tagBuf[y * size + x] = 1;
        }
      }
    }

    // 3. Clean diagonal pure-white gloss sweep gliding across case & pills
    if (sweep > 0.10 && sweep < 0.78) {
      const sxCenter = 12 + ((sweep - 0.10) / 0.68) * 140;
      for (let y = lidTopY + 2; y < frontBot - 2; y++) {
        const row = y * size;
        for (let x = x0 + 4; x < x1 - 4; x++) {
          if (!colBuf[row + x]) continue;
          const diag = (x + (y - 82) * 0.65) - sxCenter;
          if (Math.abs(diag) < 4.8) {
            colBuf[row + x] = Math.abs(diag) < 2.2 ? SHINE : SHINE_SOFT;
          }
        }
      }
    }

    // Clean hygienic white sparkles winking near open lid
    if (t < 10 || (t >= 20 && t <= 28)) {
      drawStar(124, lidTopY + 3, (t < 5 || (t >= 22 && t <= 26)) ? 5 : 3, SHINE_SOFT, SHINE);
    }
    if (t >= 6 && t <= 16) {
      drawStar(36, trayTop - 10, 3, SHINE_SOFT, SHINE);
    }

    // Selective outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const tg = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size];
        if (tg) data[i] = tg === 2 ? OUT_STAR : OUT_WOOD;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pill_organizer_hi;
}
]);
