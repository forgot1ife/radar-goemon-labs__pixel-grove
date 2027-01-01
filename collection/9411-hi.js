window.pixelBatch("9411-hi",[
function(){
const food_katsu_curry_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function inPoly(pts, px, py) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }

  const plateR = ["#7a8ba6", "#a2b2cc", "#cbd6e6", "#e4ebf4", "#f4f7fb", "#ffffff"].map(hex);
  const cobaltR = ["#1b3268", "#2b5096", "#4472c2", "#6c98e0"].map(hex);
  const riceR = ["#b5b0bd", "#d4d0d9", "#eae6ec", "#f7f5f7", "#ffffff"].map(hex);
  const curryR = ["#2e130c", "#4b2010", "#6c3114", "#8e451a", "#b25f24", "#d17c32"].map(hex);
  const crustR = ["#5b250e", "#823a12", "#ac5418", "#d27422", "#ec9b34", "#f9c452", "#ffe384"].map(hex);
  const meatR = ["#ab7a6c", "#cfa090", "#e6c1b0", "#f5ddd0", "#fff0e6"].map(hex);
  const pickleR = ["#580a16", "#8c1424", "#c42838", "#e84d58", "#fa888e"].map(hex);

  // Large oval white curry plate with cobalt blue rim stripe
  for (let y = 84; y <= 146; y++) {
    for (let x = 14; x <= 150; x++) {
      const u = (x - 82) / 67, v = (y - 114) / 29;
      const d = u * u + v * v;
      const vSide = (y - 122) / 23;
      const dSide = u * u + vSide * vSide;
      const i = y * N + x;
      if (d <= 1.0) {
        let lit = 0.72 - u * 0.14 - v * 0.22;
        let col;
        if (d > 0.85 && d < 0.94) {
          col = rampPick(cobaltR, clamp(lit * 0.92, 0.2, 0.95), x, y, 0.08);
        } else {
          if (d > 0.78) lit += 0.14;
          col = rampPick(plateR, clamp(lit, 0, 1), x, y, 0.1);
        }
        base[i] = col;
        mask[i] = 1;
      } else if (y > 114 && dSide <= 1.0) {
        base[i] = rampPick(plateR, clamp(0.26 - u * 0.12 - (y - 114) * 0.008, 0.05, 0.6), x, y, 0.08);
        mask[i] = 1;
      }
    }
  }

  // Rich glossy mahogany curry roux filling right & lower-center basin
  for (let y = 84; y <= 134; y++) {
    for (let x = 52; x <= 142; x++) {
      const u = (x - 94) / 46, v = (y - 110) / 22;
      const n = (snoise(x * 0.16, y * 0.22) - 0.5) * 0.12;
      if (u * u + v * v + n > 0.95) continue;
      // Clip inside plate interior
      if (((x - 82) / 57) ** 2 + ((y - 113) / 23) ** 2 > 0.98) continue;
      const i = y * N + x;
      const swirl = snoise(x * 0.2, y * 0.3) * 0.22;
      let lit = 0.44 - v * 0.18 - u * 0.1 + swirl;
      // Tiny simmered carrot hint peeking near lower-right
      const cDist = Math.hypot((x - 122) / 5, (y - 114) / 3.8);
      if (cDist < 1) {
        base[i] = cDist < 0.4 ? hex("#ff9e48") : hex("#d45b1c");
      } else {
        base[i] = rampPick(curryR, clamp(lit, 0, 1), x, y, 0.14);
      }
      mask[i] = 1;
    }
  }

  // Fluffy mound of white short-grain Japanese rice (left side)
  for (let y = 62; y <= 122; y++) {
    for (let x = 25; x <= 90; x++) {
      const u = (x - 56) / 30, v = (y - 98) / 27;
      const dome = v < 0 ? 1 - Math.abs(u) * 0.25 : 1.0;
      const edge = (hash(x >> 1, y >> 1) - 0.5) * 0.12 + (snoise(x * 0.36, y * 0.36) - 0.5) * 0.12;
      const d = u * u + (v / dome) * (v / dome) + edge;
      if (d > 1.0) continue;
      const nz = Math.sqrt(clamp(1 - d, 0.01, 1));
      const lit = clamp(0.58 + (-0.42 * u - 0.55 * v + 0.65 * nz) * 0.46, 0, 1);
      const i = y * N + x;
      base[i] = rampPick(riceR, lit, x, y, 0.14);
      mask[i] = 1;
    }
  }
  // Distinct lit rice grains across the mound
  for (let k = 0; k < 140; k++) {
    const gx = 30 + hash(k, 3) * 52;
    const gy = 70 + hash(k, 7) * 44;
    if (((gx - 56) / 26) ** 2 + ((gy - 98) / 22) ** 2 > 0.88) continue;
    const x = Math.round(gx), y = Math.round(gy);
    base[y * N + x] = riceR[4];
    base[y * N + x + 1] = riceR[3];
    base[(y + 1) * N + x] = riceR[1];
  }

  // Thick crispy sliced pork loin tonkatsu leaning diagonally across center!
  const katsuSlices = [
    { ox: 102, oy: 75, w: 17, h: 26 },
    { ox: 88, oy: 78, w: 17, h: 27 },
    { ox: 74, oy: 81, w: 17, h: 27 },
    { ox: 60, oy: 85, w: 17, h: 27 },
    { ox: 46, oy: 89, w: 17, h: 27 }
  ];
  for (let s = 0; s < katsuSlices.length; s++) {
    const sl = katsuSlices[s];
    // Top crispy golden-panko crust facet
    const pTop = [[sl.ox, sl.oy], [sl.ox + sl.w, sl.oy - 5], [sl.ox + sl.w + 11, sl.oy + 5], [sl.ox + 11, sl.oy + 11]];
    // Front cut cross-section showing juicy pale pork loin!
    const pCut = [[sl.ox + 11, sl.oy + 11], [sl.ox + sl.w + 11, sl.oy + 5], [sl.ox + sl.w + 11, sl.oy + sl.h], [sl.ox + 11, sl.oy + sl.h + 5]];
    // Left crust edge on leftmost slice
    const pLeft = [[sl.ox, sl.oy], [sl.ox + 11, sl.oy + 11], [sl.ox + 11, sl.oy + sl.h + 5], [sl.ox, sl.oy + sl.h - 4]];
    const x0 = Math.floor(sl.ox - 2), x1 = Math.ceil(sl.ox + sl.w + 13);
    const y0 = Math.floor(sl.oy - 7), y1 = Math.ceil(sl.oy + sl.h + 7);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        const flake = (snoise(x * 0.62, y * 0.62) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.22;
        if (inPoly(pTop, x, y)) {
          base[i] = rampPick(crustR, clamp(0.62 + flake - (x - sl.ox) * 0.008, 0, 1), x, y, 0.14);
          mask[i] = 1;
        } else if (inPoly(pCut, x, y)) {
          const edgeDist = Math.min(y - (sl.oy + 10), (sl.oy + sl.h + 4) - y, x - (sl.ox + 11), (sl.ox + sl.w + 11) - x);
          if (edgeDist < 2.3) {
            base[i] = rampPick(crustR, clamp(0.45 + flake, 0, 1), x, y, 0.12);
          } else {
            const fiber = (snoise(x * 0.4, y * 0.7) - 0.5) * 0.18;
            base[i] = rampPick(meatR, clamp(0.66 - (y - sl.oy) * 0.01 + fiber, 0, 1), x, y, 0.1);
          }
          mask[i] = 1;
        } else if (s === katsuSlices.length - 1 && inPoly(pLeft, x, y)) {
          base[i] = rampPick(crustR, clamp(0.36 + flake, 0, 1), x, y, 0.14);
          mask[i] = 1;
        }
      }
    }
    // Crisp dark slice gap divider line along front edge of each katsu piece
    for (let t = 0; t <= 1; t += 0.05) {
      const px = Math.round(sl.ox + t * 11), py = Math.round(sl.oy + t * 11);
      base[py * N + px] = crustR[0];
    }
  }

  // Ruby-red pickled fukujinzuke cluster tucked front-left on rice rim
  const pickles = [
    [39, 114, 5, 3.6], [46, 116, 4.8, 3.2], [52, 119, 4.6, 3.0],
    [43, 121, 5.2, 3.2], [35, 119, 4.2, 3.0], [56, 115, 4.0, 2.8]
  ];
  for (const [px, py, rx, ry] of pickles) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = (dx / rx) ** 2 + (dy / ry) ** 2;
      if (d > 1) continue;
      const i = (py + dy) * N + (px + dx);
      base[i] = (dx < -1 && dy < 0 && d < 0.35) ? pickleR[4] : rampPick(pickleR, clamp(0.65 - dy * 0.14 - d * 0.25, 0, 1), px + dx, py + dy, 0.08);
      mask[i] = 1;
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 136 ? hex("#1b1f34") : mix(nb, hex("#261a24"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 138; y < N - 3; y++) {
    for (let x = 20; x < N - 20; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#16192a");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(72, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(24, Math.floor(cx - r)); x <= Math.min(N - 24, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }
  const mistBody = hex("#f7f9ff"), mistShade = hex("#d8def0"), mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Glossy curry sauce shimmer wave along right pool
    const gx = 92 + Math.round(Math.sin(ph) * 6);
    const gy = 123;
    if (mask[gy * N + gx]) {
      out[gy * N + gx] = hex("#ffdfb0");
      out[gy * N + gx + 1] = hex("#ffdfb0");
      out[gy * N + gx + 2] = curryR[5];
    }
    // Crisp katsu crust glint
    if (f % 16 < 6) {
      out[83 * N + 74] = hex("#fff9d4");
      out[83 * N + 75] = hex("#ffe48c");
    }

    const strands = [
      { bx: 54, by: 62, h: 36, seed: 0.4 },
      { bx: 84, by: 58, h: 36, seed: 1.9 },
      { bx: 114, by: 66, h: 35, seed: 3.4 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 30; k++) {
        const t = ((k / 30 + f / 48 + s.seed * 0.14) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.1 - ph + s.seed) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.6 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 14) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 12; y < 68; y++) {
      for (let x = 28; x < N - 28; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_katsu_curry_hi;
},
function(){
const food_doria_shrimp_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const dishR = ["#5d241c", "#8a3626", "#b64d32", "#d86e48", "#eb966e", "#f7bfa0"].map(hex);
  const creamDishR = ["#98887c", "#bbb0a4", "#dad2c6", "#f0eae0", "#faf6ef"].map(hex);
  const sauceR = ["#aa9162", "#cfb67e", "#e8d6a6", "#f6ebd0", "#fdf8ea", "#ffffff"].map(hex);
  const cheeseR = ["#6e2e10", "#9c4714", "#cb6d1a", "#ea9a26", "#f9c644", "#ffe27a"].map(hex);
  const saffronR = ["#b57c16", "#dca01c", "#f4c430", "#ffe064"].map(hex);
  const shrimpR = ["#8c2018", "#c23826", "#e65d3c", "#f98e62", "#ffc09e", "#ffe8d8"].map(hex);
  const scallopR = ["#9c7650", "#c49c6e", "#e6cfa8", "#f7ead0", "#fff8ea"].map(hex);
  const herbR = ["#1f5228", "#327a3a", "#52a852"].map(hex);

  // Twin side gratin handles / ears
  for (const side of [-1, 1]) {
    const hx = 82 + side * 56;
    for (let y = 84; y <= 98; y++) {
      for (let x = hx - 9; x <= hx + 9; x++) {
        const u = (x - hx) / 8.5, v = (y - 91) / 6.2;
        if (u * u + v * v > 1.0) continue;
        base[y * N + x] = rampPick(dishR, clamp(0.66 - v * 0.35 - side * u * 0.16, 0, 1), x, y, 0.08);
        mask[y * N + x] = 1;
      }
    }
  }

  // Deep scalloped terracotta & cream ceramic gratin baking dish exterior
  for (let y = 90; y <= 142; y++) {
    const t = (y - 90) / 52;
    const hw = 58 - Math.pow(t, 1.55) * 14;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const nz = Math.sqrt(clamp(1 - u * u, 0.01, 1));
      const rib = Math.sin(u * 26) * 0.06;
      let lit = 0.52 + (-0.48 * u + 0.55 * nz - 0.18 * t) * 0.48 + rib;
      const i = y * N + x;
      if (y < 103 || (y >= 127 && y <= 130)) {
        base[i] = rampPick(dishR, clamp(lit, 0, 1), x, y, 0.1);
      } else {
        base[i] = rampPick(creamDishR, clamp(lit + 0.08, 0, 1), x, y, 0.1);
      }
      mask[i] = 1;
    }
  }

  // Top oval thick rim + bubbling baked bechamel & blistered cheese crust
  for (let y = 66; y <= 116; y++) {
    for (let x = 22; x <= 142; x++) {
      const u = (x - 82) / 58, v = (y - 90) / 23;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      if (d > 0.85) {
        const lit = clamp(0.72 - u * 0.2 - v * 0.2, 0.15, 0.96);
        base[i] = rampPick(dishR, lit, x, y, 0.08);
      } else {
        // Creamy white sauce with golden baked cheese bubbles & toasted brown blisters
        const bubble = snoise(x * 0.26, y * 0.28);
        const toast = snoise(x * 0.16 + 3.1, y * 0.19 - 1.4);
        const edgeToast = d > 0.62 ? (d - 0.62) * 2.2 : 0;
        const heat = toast * 0.85 + edgeToast + (bubble > 0.72 ? 0.35 : 0);
        if (heat > 0.72) {
          const cv = clamp(1.1 - (heat - 0.72) * 1.4, 0, 1);
          base[i] = rampPick(cheeseR, cv, x, y, 0.14);
        } else {
          const sv = clamp(0.74 + (bubble - 0.5) * 0.28 - v * 0.14, 0.25, 0.98);
          base[i] = rampPick(sauceR, sv, x, y, 0.12);
        }
      }
      mask[i] = 1;
    }
  }

  // Golden saffron rice grains peeking softly near front-center scoop!
  for (let y = 92; y <= 106; y++) {
    for (let x = 67; x <= 97; x++) {
      const u = (x - 82) / 14, v = (y - 99) / 6.5;
      if (u * u + v * v + (snoise(x * 0.35, y * 0.35) - 0.5) * 0.25 > 0.88) continue;
      const g = hash(x, y) > 0.6 ? 3 : hash(x, y) > 0.25 ? 2 : 0;
      base[y * N + x] = saffronR[g];
    }
  }

  // Two plump curled glossy red-orange shrimp nestled into melted cheese
  function drawShrimp(cx, cy, flip) {
    for (let t = 0; t <= 1; t += 0.005) {
      const a = flip ? (-0.2 + t * Math.PI * 1.15) : (Math.PI + 0.2 - t * Math.PI * 1.15);
      const bx = cx + Math.cos(a) * 11.5;
      const by = cy + Math.sin(a) * 7.2;
      const r = 5.4 * (1 - t * 0.35);
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        const d = (dx * dx + dy * dy) / (r * r);
        if (d > 1) continue;
        const x = Math.round(bx + dx), y = Math.round(by + dy);
        const seg = Math.sin(t * Math.PI * 6) > 0.48 ? -0.22 : 0.08;
        const lit = clamp(0.58 - dy / r * 0.32 - d * 0.2 + seg, 0, 1);
        base[y * N + x] = (dy < -r * 0.35 && dx < 0 && t > 0.2 && t < 0.7) ? shrimpR[5] : rampPick(shrimpR, lit, x, y, 0.08);
      }
    }
  }
  drawShrimp(62, 86, false);
  drawShrimp(100, 86, true);

  // Two golden-seared plump scallop medallions
  function drawScallop(cx, cy) {
    for (let dy = -6; dy <= 6; dy++) for (let dx = -8; dx <= 8; dx++) {
      const u = dx / 7.5, v = dy / 5.4;
      const d = u * u + v * v;
      if (d > 1) continue;
      const x = cx + dx, y = cy + dy;
      const sear = v < 0 ? 0.14 : -0.1;
      const lit = clamp(0.68 - d * 0.32 + sear + (snoise(x * 0.4, y * 0.4) - 0.5) * 0.16, 0, 1);
      base[y * N + x] = rampPick(scallopR, lit, x, y, 0.08);
    }
  }
  drawScallop(82, 81);
  drawScallop(74, 96);

  // Tiny scattered green parsley flecks
  const herbs = [[50, 92], [58, 98], [92, 96], [108, 92], [86, 89], [70, 80], [116, 88], [46, 84]];
  for (const [hx, hy] of herbs) {
    base[hy * N + hx] = herbR[2];
    base[hy * N + hx + 1] = herbR[1];
    base[(hy + 1) * N + hx] = herbR[0];
  }

  // Selective outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 132 ? hex("#2c1414") : mix(nb, hex("#331816"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 136; y < N - 3; y++) {
    for (let x = 36; x < N - 36; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#220f0f");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(70, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(24, Math.floor(cx - r)); x <= Math.min(N - 24, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }
  const mistBody = hex("#f7f9ff"), mistShade = hex("#d8def0"), mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Bubbling hot melted cheese blisters popping smoothly!
    const bubbles = [[49, 88], [112, 95], [89, 87], [68, 102], [105, 79]];
    for (let k = 0; k < bubbles.length; k++) {
      const [bx, by] = bubbles[k];
      const bp = ((f + k * 9) % 48) / 48;
      if (bp < 0.25) {
        const s = bp < 0.12 ? 1 : 2;
        out[by * N + bx] = hex("#fff9d6");
        if (s === 2) {
          out[by * N + bx + 1] = cheeseR[5];
          out[(by + 1) * N + bx] = cheeseR[4];
        }
      }
    }

    const strands = [
      { bx: 54, by: 62, h: 36, seed: 0.3 },
      { bx: 82, by: 58, h: 38, seed: 1.8 },
      { bx: 110, by: 62, h: 35, seed: 3.3 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 30; k++) {
        const t = ((k / 30 + f / 48 + s.seed * 0.14) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.1 - ph + s.seed) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.6 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 15) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 13; y < 68; y++) {
      for (let x = 28; x < N - 28; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_doria_shrimp_hi;
},
function(){
const food_strawberry_waffle_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function inPoly(pts, px, py) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }

  const plateR = ["#7a88a6", "#a4b2cc", "#cbd6e6", "#e4ebf4", "#f6f8fc", "#ffffff"].map(hex);
  const wafR = ["#54240d", "#7a3812", "#a85418", "#d27a24", "#eca33a", "#fac75c", "#ffe392"].map(hex);
  const creamR = ["#a9aec8", "#c8cde0", "#e2e6f0", "#f2f4fa", "#fcfdff", "#ffffff"].map(hex);
  const berryR = ["#5c0c1c", "#8f1428", "#c42234", "#e63c46", "#f86866", "#ffa4a0"].map(hex);
  const leafR = ["#1b4a26", "#2c7236", "#4ca04c", "#7dd06a", "#b4ec96"].map(hex);

  // Elegant round white cafe plate
  for (let y = 104; y <= 148; y++) {
    for (let x = 14; x <= 150; x++) {
      const u = (x - 82) / 67, v = (y - 125) / 21;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      let lit = 0.72 - u * 0.14 - v * 0.22;
      if (d > 0.78 && d < 0.90) lit += 0.16;
      if (d >= 0.90) lit -= 0.22;
      // Soft drop shadow beneath waffle slab
      const sh = Math.hypot((x - 82) / 50, (y - 122) / 13);
      if (sh < 1.0) lit -= (1 - sh) * 0.44;
      const i = y * N + x;
      base[i] = rampPick(plateR, clamp(lit, 0, 1), x, y, 0.1);
      mask[i] = 1;
    }
  }

  // Thick Belgian waffle slab with deep grid pockets!
  // Front vertical side wall (golden crispy thickness)
  for (let y = 96; y <= 128; y++) {
    for (let x = 30; x <= 134; x++) {
      const i = y * N + x;
      // Rounded horizontal bar profile
      const ridge = Math.sin((x - 30) * 0.42);
      const tex = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.16;
      let lit = 0.38 - (y - 96) * 0.008 + ridge * 0.16 + tex;
      if (x < 36 || x > 128) lit -= 0.18;
      base[i] = rampPick(wafR, clamp(lit, 0, 1), x, y, 0.12);
      mask[i] = 1;
    }
  }
  // Slanted waffle top face with deeply embossed caramelized grid pockets
  const wTop = [[26, 98], [46, 70], [118, 70], [138, 98]];
  for (let y = 68; y <= 102; y++) {
    for (let x = 24; x <= 140; x++) {
      if (!inPoly(wTop, x, y)) continue;
      // Map perspective grid coords
      const v = (y - 70) / 28;
      const hw = 36 + v * 20;
      const u = (x - 82) / hw;
      const gx = (u * 2.5 + 2.5) % 1;
      const gy = (v * 3.0) % 1;
      const pocket = gx > 0.2 && gx < 0.8 && gy > 0.22 && gy < 0.78;
      const bevel = gx > 0.14 && gx < 0.86 && gy > 0.16 && gy < 0.84;
      const pore = (snoise(x * 0.38, y * 0.38) - 0.5) * 0.16;
      let lit = 0.68 - v * 0.12 - Math.abs(u) * 0.08 + pore;
      if (pocket) lit = 0.18 + (gx < 0.36 || gy < 0.36 ? -0.1 : 0.14) + pore * 0.4;
      else if (bevel) lit -= 0.16;
      else lit += 0.12;
      const i = y * N + x;
      base[i] = rampPick(wafR, clamp(lit, 0, 1), x, y, 0.12);
      mask[i] = 1;
    }
  }

  // Billowy piped Chantilly whipped cream mound swirling up behind strawberries
  const puffs = [
    [82, 62, 26, 20], [56, 74, 18, 13], [108, 74, 18, 13],
    [82, 42, 16, 15], [70, 52, 15, 13], [94, 52, 15, 13], [82, 30, 8, 9]
  ];
  for (let y = 20; y <= 88; y++) {
    for (let x = 36; x <= 128; x++) {
      let best = -1, bx = 0, by = 0, brx = 1, bry = 1;
      for (const [cx, cy, rx, ry] of puffs) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const flute = Math.sin(Math.atan2(v, u) * 7) * 0.1;
        const f = 1 - (u * u + v * v + flute);
        if (f > best) { best = f; bx = cx; by = cy; brx = rx; bry = ry; }
      }
      if (best < 0) continue;
      const u = (x - bx) / brx, v = (y - by) / bry;
      const nz = Math.sqrt(clamp(best, 0.01, 1));
      const rib = Math.sin(Math.atan2(v, u) * 7) * 0.14;
      const lit = clamp(0.68 + (-0.42 * u - 0.56 * v + 0.65 * nz) * 0.44 + rib, 0, 1);
      const i = y * N + x;
      base[i] = rampPick(creamR, lit, x, y, 0.12);
      mask[i] = 1;
    }
  }

  // Fresh mint leaves tucked behind left & right strawberries
  function drawLeaf(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - len - 3); y <= Math.ceil(cy + len + 3); y++) {
      for (let x = Math.floor(cx - len - 3); x <= Math.ceil(cx + len + 3); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / len;
        const v = (-dx * sa + dy * ca) / wid;
        if (u < 0 || u > 1) continue;
        if (Math.abs(v) > Math.sin(u * Math.PI) * (0.95 + 0.1 * Math.sin(u * 18))) continue;
        const vein = Math.abs(v) < 0.14 ? 0.2 : 0;
        base[y * N + x] = rampPick(leafR, clamp(0.45 + u * 0.22 - v * 0.35 + vein, 0, 1), x, y, 0.1);
        mask[y * N + x] = 1;
      }
    }
  }
  drawLeaf(44, 62, -2.25, 19, 8.2);
  drawLeaf(120, 62, -0.88, 19, 8.2);

  // Three plump glossy ruby strawberries with yellow seeds & green calyxes
  function drawStrawberry(cx, cy, sc, tilt) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let dy = -Math.ceil(20 * sc); dy <= Math.ceil(20 * sc); dy++) {
      for (let dx = -Math.ceil(16 * sc); dx <= Math.ceil(16 * sc); dx++) {
        const lx = dx * ct + dy * st, ly = -dx * st + dy * ct;
        const v = ly / (16 * sc);
        if (v < -0.95 || v > 1.0) continue;
        // Classic heart-tapered strawberry width profile
        const width = (0.96 - Math.pow((v + 0.2) * 0.72, 2)) * (v > 0 ? 1 - v * 0.56 : 1.0) * 13.5 * sc;
        const u = lx / Math.max(1.5, width);
        if (u * u > 1.0) continue;
        const nz = Math.sqrt(clamp(1 - u * u, 0.02, 1));
        let lit = 0.54 + (-0.42 * u - 0.52 * v + 0.65 * nz) * 0.54;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        // Glossy wet highlight oval upper-left
        if (u < -0.15 && u > -0.62 && v < 0.05 && v > -0.58) {
          lit += 0.36;
        }
        base[y * N + x] = rampPick(berryR, clamp(lit, 0, 1), x, y, 0.1);
        mask[y * N + x] = 1;
      }
    }
    // Tiny sunken golden seeds scattered across berry surface
    for (let row = -1; row <= 2; row++) {
      const cnt = 4 - Math.abs(row);
      for (let k = 0; k < cnt; k++) {
        const lx = (k - (cnt - 1) / 2) * 5.2 * sc + (row & 1 ? 1.5 : 0);
        const ly = row * 5.2 * sc + 1;
        const x = Math.round(cx + lx * ct - ly * st);
        const y = Math.round(cy + lx * st + ly * ct);
        base[y * N + x] = hex("#ffd966");
        base[(y + 1) * N + x] = berryR[0];
      }
    }
    // Fresh green leafy calyx crown on top
    for (let p = -2; p <= 2; p++) {
      const ang = -Math.PI / 2 + p * 0.45 + tilt;
      drawLeaf(cx + Math.sin(tilt) * 12 * sc, cy - Math.cos(tilt) * 12 * sc, ang, 8.5 * sc, 3.6 * sc);
    }
  }
  drawStrawberry(58, 72, 0.92, -0.22);
  drawStrawberry(106, 72, 0.92, 0.22);
  drawStrawberry(82, 61, 1.08, 0.0);

  // Delicate dusting of snowy powdered sugar along waffle edges
  for (let k = 0; k < 44; k++) {
    const px = Math.round(32 + hash(k, 17) * 100);
    const py = Math.round(78 + hash(k, 23) * 19);
    if (mask[py * N + px] && hash(k, 31) > 0.35) base[py * N + px] = hex("#fffdf8");
  }

  // Selective colored outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 136 ? hex("#211f34") : mix(nb, hex("#321a20"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 140; y < N - 3; y++) {
    for (let x = 22; x < N - 22; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#1b192c");
        sMask[i] = 1;
      }
    }
  }

  function star(cx, cy, r) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r * 0.55 ? hex("#fff0a8") : hex("#ffffff");
      out[cy * N + cx + k] = col;
      out[(cy + k) * N + cx] = col;
    }
    if (r >= 3) {
      out[(cy - 1) * N + cx - 1] = hex("#fff7d4");
      out[(cy - 1) * N + cx + 1] = hex("#fff7d4");
      out[(cy + 1) * N + cx - 1] = hex("#fff7d4");
      out[(cy + 1) * N + cx + 1] = hex("#fff7d4");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.fill(0);

    // Subtle soft airy jiggle on whipped cream crown & strawberries
    const jiggle = Math.round(Math.sin(ph * 2) * 1.1);
    for (let y = 18; y < N - 4; y++) {
      const shift = y < 74 ? jiggle : 0;
      const dRow = y * N;
      for (let x = 10; x < N - 10; x++) {
        const srcX = x - shift;
        if (srcX >= 0 && srcX < N) {
          const c = sprite[dRow + srcX];
          if (c) out[dRow + x] = c;
        }
      }
    }

    // Sparkling cafe glints around strawberries & whipped cream
    const t1 = Math.sin(ph);
    const t2 = Math.sin(ph + 2.1);
    const t3 = Math.sin(ph + 4.2);
    if (t1 > 0.25) star(75, 42, Math.round(t1 * 5));
    if (t2 > 0.35) star(124, 42, Math.round(t2 * 4));
    if (t3 > 0.35) star(36, 48, Math.round(t3 * 4));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_strawberry_waffle_hi;
},
function(){
const food_choco_muffin_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const cupR = ["#5d4234", "#84624c", "#ad876a", "#cca887", "#e6c9a8", "#f4dfc4"].map(hex);
  const cakeR = ["#261310", "#3a1e18", "#542c20", "#723e2a", "#925236", "#b26a48", "#cc8460"].map(hex);
  const chipR = ["#140a0e", "#251419", "#3c2224", "#5c3936", "#875c54", "#bd9a90"].map(hex);

  // Fluted pleated bakery paper wrapper (bottom trapezoid)
  for (let y = 96; y <= 145; y++) {
    const t = (y - 96) / 49;
    const hw = 43 - t * 9.5;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const nz = Math.sqrt(clamp(1 - u * u, 0.02, 1));
      // 11 crisp pleated vertical ridges curving downward
      const pleat = Math.sin(u * Math.PI * 10.5);
      const zigTop = y < 104 ? (pleat * 2.2) : 0;
      if (y - 96 < zigTop) continue;
      // Soft dark ambient occlusion shadow beneath overhanging muffin dome
      const ao = y < 106 ? (1 - (106 - y) / 14 * 0.45) : 1.0;
      const grain = (hash(x, y) - 0.5) * 0.05;
      const lit = (0.50 + (-0.42 * u + 0.45 * nz) * 0.42 + pleat * 0.18 + grain) * ao;
      const i = y * N + x;
      // Slight golden-brown grease-soaked tint along top rim & bottom
      base[i] = rampPick(cupR, clamp(lit, 0, 1), x, y, 0.12);
      mask[i] = 1;
    }
  }
  // Curved bottom base seam of paper cup
  for (let x = 49; x <= 115; x++) {
    const u = (x - 82) / 33;
    if (Math.abs(u) > 1) continue;
    const dy = Math.round((1 - u * u) * 3.5);
    const y = 144 + dy;
    if (y < N - 8) {
      base[y * N + x] = cupR[1];
      mask[y * N + x] = 1;
    }
  }

  // Tall generously domed rich dark cocoa sponge cake with natural oven cracks
  for (let y = 44; y <= 107; y++) {
    for (let x = 28; x <= 136; x++) {
      const u = (x - 82) / 51, v = (y - 84) / 37;
      // Mushroom muffin dome flares slightly wider near the paper rim!
      const bulge = v > -0.1 ? 1 + (v + 0.1) * 0.14 : 1.0;
      const nEdge = (snoise(x * 0.24, y * 0.24) - 0.5) * 0.11;
      const r2 = (u / bulge) * (u / bulge) + (v > 0.28 ? Math.pow((v - 0.28) * 1.45, 2) + 0.18 : v * v) + nEdge;
      if (v > 0.52 || r2 > 1.0) continue;
      // Slight wavy scalloped overhang lip over fluted paper
      if (v > 0.36 + Math.sin(u * Math.PI * 6) * 0.06) continue;
      const nz = Math.sqrt(clamp(1 - r2, 0.01, 1));
      const crumb = (snoise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) - 0.5) * 0.1;
      // Natural baked crack fissures near crown
      const crackVal = Math.abs(Math.sin(u * 4.2 + snoise(x * 0.14, y * 0.14) * 2.2));
      const crack = v < 0.05 && crackVal < 0.09 ? -0.34 : 0;
      let lit = 0.50 + (-0.42 * u - 0.55 * v + 0.68 * nz) * 0.5 + crumb + crack;
      if (v > 0.28) lit -= (v - 0.28) * 0.65; // darkened crispy overhang skirt
      const i = y * N + x;
      base[i] = rampPick(cakeR, clamp(lit, 0, 1), x, y, 0.14);
      mask[i] = 1;
    }
  }

  // Glossy angular dark chocolate chunks embedded into the baked dome
  const chunks = [
    [61, 66, 7.5, 6.0, 0.3], [84, 59, 8.2, 6.4, -0.25], [106, 68, 7.2, 5.8, 0.45],
    [71, 82, 7.6, 5.6, -0.35], [96, 83, 8.0, 5.8, 0.2], [50, 81, 6.2, 5.0, 0.15],
    [116, 84, 6.0, 4.8, -0.4]
  ];
  for (const [cx, cy, rx, ry, ang] of chunks) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -Math.ceil(ry + 2); dy <= Math.ceil(ry + 2); dy++) {
      for (let dx = -Math.ceil(rx + 2); dx <= Math.ceil(rx + 2); dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        if (Math.abs(lx) + Math.abs(ly) > 1.25 || Math.max(Math.abs(lx), Math.abs(ly)) > 0.92) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        // Faceted angular chunk highlight on top-left plane
        let tone;
        if (ly < -0.25 && lx < 0.35) tone = chipR[5];
        else if (lx < -0.1 && ly < 0.25) tone = chipR[3];
        else if (lx > 0.4 || ly > 0.45) tone = chipR[0];
        else tone = chipR[2];
        base[y * N + x] = tone;
        mask[y * N + x] = 1;
      }
    }
  }

  // Gentle snowfall dusting of fine white powdered sugar on top crown
  for (let k = 0; k < 78; k++) {
    const px = Math.round(40 + hash(k, 19) * 84);
    const py = Math.round(46 + hash(k, 29) * 38);
    if (((px - 82) / 42) ** 2 + ((py - 68) / 24) ** 2 > 0.92) continue;
    const i = py * N + px;
    if (mask[i]) {
      base[i] = k % 2 === 0 ? hex("#fffdf8") : hex("#ede0dc");
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 136 ? hex("#241414") : mix(nb, hex("#211110"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 140; y < N - 3; y++) {
    for (let x = 40; x < N - 40; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#1a0c0e");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(54, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(30, Math.floor(cx - r)); x <= Math.min(N - 30, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }
  const mistBody = hex("#f7f9ff"), mistShade = hex("#d8def0"), mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.fill(0);
    mist.fill(0);

    // Subtle soft freshly-baked elastic bounce
    const bounce = Math.round(Math.sin(ph * 2) * 1.3);
    for (let y = 36; y < N - 4; y++) {
      const dyLift = y < 106 ? Math.round(bounce * clamp((106 - y) / 60, 0, 1)) : 0;
      const sy = y + dyLift;
      if (sy < 0 || sy >= N) continue;
      const sRow = sy * N, dRow = y * N;
      for (let x = 20; x < N - 20; x++) {
        const c = sprite[sRow + x];
        if (c) out[dRow + x] = c;
      }
    }

    // Glossy sparkle glint cycling across dark chocolate chunks
    const cIdx = Math.floor(f / 12) % 4;
    const [gx, gy] = [[82, 57], [60, 64], [104, 66], [94, 80]][cIdx];
    const p = Math.sin((f % 12) / 12 * Math.PI);
    if (p > 0.35) {
      out[gy * N + gx] = hex("#ffffff");
      if (p > 0.68) {
        out[(gy - 1) * N + gx] = hex("#f0dad4");
        out[(gy + 1) * N + gx] = hex("#f0dad4");
        out[gy * N + gx - 1] = hex("#f0dad4");
        out[gy * N + gx + 1] = hex("#f0dad4");
      }
    }

    // Gentle warm freshly-baked steam wisps
    const strands = [
      { bx: 68, by: 46, h: 30, seed: 0.4 },
      { bx: 94, by: 45, h: 31, seed: 2.3 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 28; k++) {
        const t = ((k / 28 + f / 48 + s.seed * 0.14) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.1 - ph + s.seed) * (2.6 + t * 1.9);
        const rad = Math.sin(t * Math.PI) * 3.4 + 0.8;
        if (t > 0.05 && t < 0.95 && y > 13) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 11; y < 52; y++) {
      for (let x = 34; x < N - 34; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_choco_muffin_hi;
},
function(){
const food_pudding_a_la_mode_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const silverR = ["#3e4660", "#64708f", "#8f9cb8", "#b9c4d9", "#dce3f0", "#f4f7fc", "#ffffff"].map(hex);
  const pudR = ["#aa7c20", "#cfa02e", "#ecc346", "#fae068", "#fff09c", "#fffbd0"].map(hex);
  const caraR = ["#2c0d0c", "#4d1a10", "#762a12", "#a04116", "#c66122", "#e89248"].map(hex);
  const creamR = ["#a8aec8", "#c8cde0", "#e2e6f0", "#f2f4fa", "#ffffff"].map(hex);
  const cherryR = ["#520816", "#8c1026", "#c61e34", "#ea3846", "#ff7c82", "#ffd6da"].map(hex);
  const melonR = ["#1c4f24", "#367f36", "#64b652", "#9ee07a", "#cdf2aa"].map(hex);
  const orangeR = ["#a03e10", "#d46016", "#f48820", "#ffad38", "#ffd46a"].map(hex);

  // Ornate silver footed pedestal coupe / saucer!
  // Flared base foot
  for (let y = 128; y <= 146; y++) {
    const t = (y - 128) / 18;
    const hw = 14 + Math.pow(t, 0.7) * 20;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const spec = Math.exp(-Math.pow((u + 0.35) / 0.25, 2)) * 0.45;
      const lit = clamp(0.45 - u * 0.18 + spec - (y > 142 ? 0.22 : 0), 0, 1);
      base[y * N + x] = rampPick(silverR, lit, x, y, 0.08);
      mask[y * N + x] = 1;
    }
  }
  // Curved metallic stem
  for (let y = 114; y <= 130; y++) {
    const t = (y - 114) / 16;
    const hw = 11 - Math.sin(t * Math.PI) * 3;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const lit = clamp(0.48 - u * 0.24 + (u < -0.25 && u > -0.6 ? 0.38 : 0), 0, 1);
      base[y * N + x] = rampPick(silverR, lit, x, y, 0.08);
      mask[y * N + x] = 1;
    }
  }
  // Wide gleaming oval silver coupe platter
  for (let y = 90; y <= 122; y++) {
    for (let x = 16; x <= 148; x++) {
      const u = (x - 82) / 64, v = (y - 106) / 15;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      let lit = 0.62 - u * 0.18 - v * 0.24;
      if (d > 0.78 && d < 0.92) lit += 0.26; // crisp bright metallic rim lip
      if (d >= 0.92) lit -= 0.28;
      // Soft dark reflection of pudding sitting on silver
      const sh = Math.hypot((x - 74) / 36, (y - 106) / 9);
      if (sh < 1.0) lit -= (1 - sh) * 0.42;
      base[y * N + x] = rampPick(silverR, clamp(lit, 0, 1), x, y, 0.1);
      mask[y * N + x] = 1;
    }
  }

  // Glossy dark amber caramel puddle pooling beneath pudding base
  for (let y = 96; y <= 112; y++) {
    for (let x = 44; x <= 112; x++) {
      const u = (x - 76) / 31, v = (y - 104) / 7.2;
      if (u * u + v * v > 1.0) continue;
      base[y * N + x] = rampPick(caraR, clamp(0.45 - u * 0.18 - v * 0.2, 0, 1), x, y, 0.08);
    }
  }

  // Juicy curved emerald-green melon wedge (right back)
  for (let y = 78; y <= 104; y++) {
    for (let x = 94; x <= 134; x++) {
      const u = (x - 114) / 20, v = (y - 93) / 10;
      const arch = v > -0.25 + u * 0.12 && u * u + v * v <= 1.0;
      if (!arch) continue;
      const r = Math.hypot(u, v);
      const i = y * N + x;
      if (r > 0.80) base[i] = melonR[0];
      else if (r > 0.68) base[i] = melonR[1];
      else base[i] = rampPick(melonR, clamp(0.75 - v * 0.25 + (snoise(x * 0.3, y * 0.3) - 0.5) * 0.12, 0.25, 1), x, y, 0.08);
      mask[i] = 1;
    }
  }

  // Plump glossy tangerine / mandarin orange segments (front right)
  for (const [ox, oy] of [[104, 102], [116, 101]]) {
    for (let dy = -7; dy <= 7; dy++) for (let dx = -8; dx <= 8; dx++) {
      const u = dx / 7.5, v = dy / 5.8;
      if (u * u + v * v > 1) continue;
      const lit = clamp(0.68 - v * 0.28 - u * 0.18, 0, 1);
      base[(oy + dy) * N + (ox + dx)] = (u < -0.2 && v < -0.2) ? hex("#fff0b8") : rampPick(orangeR, lit, ox + dx, oy + dy, 0.08);
      mask[(oy + dy) * N + (ox + dx)] = 1;
    }
  }

  // Tall classic silky golden custard pudding (flan) with glossy cascading caramel!
  const pudStart = 55, pudEnd = 104;
  for (let y = pudStart; y <= pudEnd; y++) {
    const t = (y - pudStart) / (pudEnd - pudStart);
    const hw = 20 + t * 9.5;
    for (let x = Math.floor(74 - hw); x <= Math.ceil(74 + hw); x++) {
      const u = (x - 74) / hw;
      const nz = Math.sqrt(clamp(1 - u * u, 0.02, 1));
      const i = y * N + x;
      // Thick wavy glossy caramel cap cascading down upper third
      const dripLen = 13 + Math.sin(u * 9.5 + 0.6) * 5.2 + Math.cos(u * 5.2) * 3.0;
      if (y - pudStart < dripLen) {
        let lit = 0.42 + (-0.45 * u + 0.52 * nz) * 0.46;
        if (u > -0.58 && u < -0.32) lit += 0.34; // liquid glossy ribbon!
        base[i] = rampPick(caraR, clamp(lit, 0, 1), x, y, 0.1);
      } else {
        // Silky smooth trembling golden custard
        let lit = 0.62 + (-0.48 * u + 0.52 * nz - 0.12 * t) * 0.42;
        if (u > -0.55 && u < -0.35 && t < 0.72) lit += 0.22;
        base[i] = rampPick(pudR, clamp(lit, 0, 1), x, y, 0.1);
      }
      mask[i] = 1;
    }
  }
  // Curved domed pudding caramel crown top
  for (let y = 46; y <= 62; y++) {
    for (let x = 52; x <= 96; x++) {
      const u = (x - 74) / 20.5, v = (y - 55) / 8;
      if (u * u + v * v > 1.0) continue;
      base[y * N + x] = rampPick(caraR, clamp(0.55 - u * 0.22 - v * 0.25, 0, 1), x, y, 0.08);
      mask[y * N + x] = 1;
    }
  }

  // Fluted rosette of whipped cream on top + side cream swirl
  function drawCreamRosette(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const flute = Math.sin(Math.atan2(v, u) * 7) * 0.14;
        if (u * u + v * v + flute > 1.0) continue;
        const nz = Math.sqrt(clamp(1 - u * u - v * v, 0.02, 1));
        const lit = clamp(0.66 + (-0.4 * u - 0.5 * v + 0.6 * nz) * 0.42 + flute * 0.9, 0, 1);
        base[y * N + x] = rampPick(creamR, lit, x, y, 0.1);
        mask[y * N + x] = 1;
      }
    }
  }
  drawCreamRosette(74, 48, 12.5, 9.5);
  drawCreamRosette(88, 102, 9.5, 7.5);

  // Glossy ruby maraschino cherry perched on top + graceful curved green stem
  for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
    const u = dx / 8.5, v = dy / 8.0;
    const d = u * u + v * v;
    if (d > 1.0) continue;
    const nz = Math.sqrt(clamp(1 - d, 0.01, 1));
    let lit = 0.44 + (-0.45 * u - 0.58 * v + 0.66 * nz) * 0.56;
    const x = 74 + dx, y = 37 + dy;
    base[y * N + x] = (u < -0.18 && u > -0.62 && v < -0.12 && v > -0.58) ? cherryR[5] : rampPick(cherryR, clamp(lit, 0, 1), x, y, 0.08);
    mask[y * N + x] = 1;
  }
  // Arched cherry stem sweeping gracefully up-right
  for (let t = 0; t <= 1; t += 0.02) {
    const sx = Math.round(74 + t * 18);
    const sy = Math.round(30 - Math.sin(t * Math.PI * 0.72) * 14);
    base[sy * N + sx] = melonR[1];
    base[sy * N + sx + 1] = melonR[0];
    mask[sy * N + sx] = 1;
    mask[sy * N + sx + 1] = 1;
  }

  // Selective colored outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 130 ? hex("#1f2338") : mix(nb, hex("#261624"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 142; y < N - 3; y++) {
    for (let x = 44; x < N - 44; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#181a2c");
        sMask[i] = 1;
      }
    }
  }

  function star(cx, cy, r) {
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r * 0.55 ? hex("#fff0b0") : hex("#ffffff");
      out[cy * N + cx + k] = col;
      out[(cy + k) * N + cx] = col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f / 36 * Math.PI * 2;
    out.fill(0);

    // Classic playful silky pudding wobble above silver platter!
    const wob = Math.sin(ph * 2) * 2.0;
    for (let y = 12; y < N - 4; y++) {
      let shift = 0;
      if (y < 98) {
        const k = clamp((98 - y) / 48, 0, 1);
        shift = Math.round(wob * k * k);
      }
      const dRow = y * N;
      for (let x = 10; x < N - 10; x++) {
        const sx = x - shift;
        if (sx >= 0 && sx < N) {
          const c = sprite[dRow + sx];
          if (c) out[dRow + x] = c;
        }
      }
    }

    // Sparkling silver & cherry glints
    const t1 = Math.sin(ph);
    const t2 = Math.sin(ph + 2.2);
    if (t1 > 0.3) star(124, 34, Math.round(t1 * 5));
    if (t2 > 0.35) star(36, 46, Math.round(t2 * 4));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_pudding_a_la_mode_hi;
},
function(){
const drink_oolong_tea_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const glassR = ["#7a8ea8", "#a4b8d0", "#cddbe8", "#e8f0f7", "#ffffff"].map(hex);
  const teaR = ["#3a160c", "#5e2510", "#8a3c12", "#b85c18", "#dc8424", "#f4b042", "#ffd97d"].map(hex);
  const iceR = ["#9cc4d9", "#c2e2f0", "#def2f8", "#f0fbfe", "#ffffff"].map(hex);

  function glassHW(y) {
    const t = (y - 26) / 118;
    return 37 - t * 9.5;
  }

  // Tall slightly flared crystal glass silhouette with heavy thick base
  for (let y = 26; y <= 145; y++) {
    const hw = glassHW(y);
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const i = y * N + x;
      if (y > 130) {
        // Thick clear heavy glass bottom refracting golden tea warmth
        const t = (y - 130) / 15;
        let col = rampPick(glassR, clamp(0.62 - Math.abs(u) * 0.28 + (t < 0.25 ? 0.25 : -0.1), 0, 1), x, y, 0.1);
        if (y < 138 && Math.abs(u) < 0.72) col = mix(col, teaR[4], 0.45 * (1 - t));
        base[i] = col;
      } else if (y < 38) {
        // Clear upper rim wall above liquid line
        const lit = clamp(0.76 - Math.abs(u) * 0.22, 0.25, 0.98);
        base[i] = rampPick(glassR, lit, x, y, 0.08);
      } else {
        // Rich translucent amber-mahogany oolong tea brightening toward lower refraction
        const ty = (y - 38) / 92;
        const depth = Math.abs(u);
        const warmBottom = Math.pow(ty, 1.8) * 0.42;
        const sideDark = Math.pow(depth, 2.2) * 0.45;
        const lit = clamp(0.56 + warmBottom - sideDark + (snoise(x * 0.1, y * 0.08) - 0.5) * 0.08, 0, 1);
        // Thick glass outer edge refraction strips
        if (depth > 0.88) {
          base[i] = rampPick(glassR, clamp(0.68 - (depth - 0.88) * 2.5, 0.2, 0.96), x, y, 0.08);
        } else {
          base[i] = rampPick(teaR, lit, x, y, 0.14);
        }
      }
      mask[i] = 1;
    }
  }

  // Oval glass top lip opening
  for (let y = 18; y <= 34; y++) {
    for (let x = 44; x <= 120; x++) {
      const u = (x - 82) / 37, v = (y - 26) / 7.5;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      if (d > 0.80) base[i] = rampPick(glassR, clamp(0.84 - v * 0.22, 0.35, 1), x, y, 0.06);
      else base[i] = rampPick(glassR, clamp(0.55 + v * 0.15, 0.25, 0.8), x, y, 0.06);
      mask[i] = 1;
    }
  }

  // Liquid meniscus ellipse at y=39
  for (let y = 32; y <= 46; y++) {
    for (let x = 48; x <= 116; x++) {
      const u = (x - 82) / 33, v = (y - 39) / 6.2;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      base[i] = d > 0.80 ? teaR[6] : rampPick(teaR, clamp(0.68 - d * 0.3, 0.2, 0.98), x, y, 0.1);
    }
  }

  // Helper to stamp a tilted translucent ice cube into target buffer
  function drawIceCube(dst, cx, cy, sz, ang, submerged) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -sz - 2; dy <= sz + 2; dy++) {
      for (let dx = -sz - 2; dx <= sz + 2; dx++) {
        const lx = (dx * ca + dy * sa) / sz;
        const ly = (-dx * sa + dy * ca) / sz;
        if (Math.abs(lx) > 0.92 || Math.abs(ly) > 0.92) continue;
        if (Math.abs(lx) + Math.abs(ly) > 1.62) continue; // chamfered bevel corners
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        const rimX = glassHW(y) - 4;
        if (Math.abs(x - 82) > rimX || y < 22 || y > 130) continue;
        const i = y * N + x;
        const isBevel = Math.abs(lx) > 0.72 || Math.abs(ly) > 0.72;
        const isTopLit = ly < -0.25 && lx < 0.35;
        let col;
        if (submerged) {
          // Warm amber-tinted refracted ice cube deep inside tea!
          col = isBevel ? (ly < 0 ? teaR[6] : teaR[3]) : mix(teaR[4], iceR[3], isTopLit ? 0.52 : 0.28);
        } else {
          col = isBevel ? (ly < 0 ? iceR[4] : iceR[0]) : rampPick(iceR, isTopLit ? 0.85 : 0.45, x, y, 0.1);
        }
        dst[i] = col;
      }
    }
  }

  // Submerged lower cubes baked into base? Better yet: draw dynamic cubes per frame!
  const spriteMask = new Uint8Array(N * N);
  const spriteBase = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        spriteBase[i] = base[i];
        spriteMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        spriteBase[i] = y > 132 ? hex("#242f45") : mix(nb, hex("#2c2538"), 0.72);
        spriteMask[i] = 1;
      }
    }
  }
  for (let y = 140; y < N - 3; y++) {
    for (let x = 48; x < N - 48; x++) {
      const i = y * N + x;
      if (!spriteMask[i] && mask[i - N] && !mask[i + N]) {
        spriteBase[i] = hex("#1b2336");
        spriteMask[i] = 1;
      }
    }
  }

  // Crisp vertical glass specular highlights & condensation water droplets
  const drops = [
    [59, 64], [64, 88], [98, 72], [102, 102], [58, 112], [75, 96], [90, 118], [106, 56]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(spriteBase);

    // Floating bobbing translucent ice cubes
    const b1 = Math.sin(ph) * 2.0;
    const b2 = Math.sin(ph + 1.8) * 1.8;
    const b3 = Math.sin(ph + 3.6) * 1.4;
    drawIceCube(out, 74, 112 + b3, 12, 0.28, true);
    drawIceCube(out, 90, 86 + b2, 12, -0.35, true);
    drawIceCube(out, 70, 62 + b1, 13, 0.16, true);
    drawIceCube(out, 71, 41 + b1 * 0.8, 12, -0.18, false);
    drawIceCube(out, 93, 44 + b2 * 0.8, 11, 0.22, false);

    // Crisp vertical glass wall specular reflection ribbon (on top of cubes!)
    for (let y = 32; y <= 134; y++) {
      const hw = glassHW(y);
      const lx = Math.round(82 - hw * 0.72);
      const rx = Math.round(82 + hw * 0.78);
      if (y % 9 !== 0) {
        out[y * N + lx] = hex("#ffffff");
        out[y * N + lx + 1] = iceR[2];
      }
      if (y % 3 !== 0) {
        out[y * N + rx] = iceR[3];
      }
    }

    // Chilled glistening condensation water droplets clinging outside
    for (let k = 0; k < drops.length; k++) {
      const [dx, dy] = drops[k];
      const glint = Math.sin(ph * 2 + k * 1.3) > 0.4;
      out[dy * N + dx] = glint ? hex("#ffffff") : iceR[2];
      out[(dy + 1) * N + dx] = iceR[1];
      out[(dy + 2) * N + dx] = teaR[2];
      out[(dy + 1) * N + dx + 1] = iceR[3];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_oolong_tea_hi;
},
function(){
const drink_green_tea_iced_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const corkR = ["#4a2b1c", "#6c4228", "#915d38", "#b87f50", "#d49f6c"].map(hex);
  const glassR = ["#7c9899", "#a4c0c2", "#cbe0e0", "#e6f2f0", "#ffffff"].map(hex);
  const teaR = ["#164526", "#216634", "#328f44", "#4eb658", "#7cd66e", "#aeeea0", "#dbffd0"].map(hex);
  const iceR = ["#98d1c8", "#bce8df", "#dbf7f0", "#f0fffb", "#ffffff"].map(hex);

  // Rustic woven cork / wooden coaster under compact Japanese glass
  for (let y = 122; y <= 146; y++) {
    for (let x = 28; x <= 136; x++) {
      const u = (x - 82) / 53, v = (y - 134) / 11;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const grain = (hash(x >> 1, y >> 1) - 0.5) * 0.22 + Math.sin(y * 1.1) * 0.08;
      let lit = 0.56 - u * 0.16 - v * 0.24 + grain;
      if (d < 0.72) lit -= 0.22; // cast shadow directly beneath glass
      base[y * N + x] = rampPick(corkR, clamp(lit, 0, 1), x, y, 0.14);
      mask[y * N + x] = 1;
    }
  }

  function glassHW(y) {
    const t = (y - 36) / 98;
    // Gentle rounded Japanese tumbler profile
    return 41 - Math.pow(t, 1.8) * 6.5;
  }

  // Luminous emerald-jade iced sencha glass
  for (let y = 36; y <= 135; y++) {
    const hw = glassHW(y);
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const i = y * N + x;
      if (y > 122) {
        // Thick cool crystal base reflecting glowing jade green tea
        const t = (y - 122) / 13;
        let col = rampPick(glassR, clamp(0.62 - Math.abs(u) * 0.28 + (t < 0.2 ? 0.25 : -0.1), 0, 1), x, y, 0.1);
        if (Math.abs(u) < 0.78 && y < 131) col = mix(col, teaR[4], 0.5 * (1 - t));
        base[i] = col;
      } else if (y < 49) {
        base[i] = rampPick(glassR, clamp(0.76 - Math.abs(u) * 0.22, 0.28, 0.98), x, y, 0.08);
      } else {
        const ty = (y - 49) / 73;
        const depth = Math.abs(u);
        const cloud = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.14;
        const glow = Math.pow(1 - Math.abs(ty - 0.65), 1.5) * 0.3;
        const sideDark = Math.pow(depth, 2.2) * 0.42;
        if (depth > 0.89) {
          base[i] = rampPick(glassR, clamp(0.7 - (depth - 0.89) * 2.5, 0.2, 0.96), x, y, 0.08);
        } else {
          base[i] = rampPick(teaR, clamp(0.45 + glow - sideDark + cloud, 0, 1), x, y, 0.14);
        }
      }
      mask[i] = 1;
    }
  }

  // Wide glass top rim oval
  for (let y = 26; y <= 46; y++) {
    for (let x = 40; x <= 124; x++) {
      const u = (x - 82) / 41, v = (y - 36) / 9;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      base[i] = d > 0.82 ? rampPick(glassR, clamp(0.84 - v * 0.2, 0.35, 1), x, y, 0.06) : rampPick(glassR, clamp(0.55 + v * 0.18, 0.25, 0.8), x, y, 0.06);
      mask[i] = 1;
    }
  }

  // Bright emerald liquid meniscus surface
  for (let y = 41; y <= 57; y++) {
    for (let x = 45; x <= 119; x++) {
      const u = (x - 82) / 36, v = (y - 49) / 7.2;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      base[y * N + x] = d > 0.80 ? teaR[6] : rampPick(teaR, clamp(0.68 - d * 0.28, 0.2, 0.98), x, y, 0.1);
    }
  }

  function drawIceCube(dst, cx, cy, sz, ang, submerged) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -sz - 2; dy <= sz + 2; dy++) {
      for (let dx = -sz - 2; dx <= sz + 2; dx++) {
        const lx = (dx * ca + dy * sa) / sz;
        const ly = (-dx * sa + dy * ca) / sz;
        if (Math.abs(lx) > 0.92 || Math.abs(ly) > 0.92) continue;
        if (Math.abs(lx) + Math.abs(ly) > 1.62) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 44 || x > 120 || y < 30 || y > 124) continue;
        const isBevel = Math.abs(lx) > 0.72 || Math.abs(ly) > 0.72;
        const isTopLit = ly < -0.25 && lx < 0.35;
        let col;
        if (submerged) {
          col = isBevel ? (ly < 0 ? teaR[6] : teaR[2]) : mix(teaR[4], iceR[3], isTopLit ? 0.54 : 0.28);
        } else {
          col = isBevel ? (ly < 0 ? iceR[4] : iceR[0]) : rampPick(iceR, isTopLit ? 0.86 : 0.45, x, y, 0.1);
        }
        dst[y * N + x] = col;
      }
    }
  }

  // Selective colored outline
  const spriteBase = new Uint32Array(N * N);
  const spriteMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        spriteBase[i] = base[i];
        spriteMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        spriteBase[i] = y > 130 ? hex("#2b1914") : mix(nb, hex("#162c28"), 0.72);
        spriteMask[i] = 1;
      }
    }
  }
  for (let y = 138; y < N - 3; y++) {
    for (let x = 36; x < N - 36; x++) {
      const i = y * N + x;
      if (!spriteMask[i] && mask[i - N] && !mask[i + N]) {
        spriteBase[i] = hex("#211210");
        spriteMask[i] = 1;
      }
    }
  }

  const drops = [[54, 72], [62, 98], [104, 80], [98, 108], [56, 114], [109, 64]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(spriteBase);

    const b1 = Math.sin(ph) * 2.0;
    const b2 = Math.sin(ph + 2.0) * 1.8;
    drawIceCube(out, 72, 100 + b2, 12.5, 0.25, true);
    drawIceCube(out, 94, 78 + b1, 13, -0.32, true);
    drawIceCube(out, 68, 56 + b1 * 0.85, 13, -0.18, false);
    drawIceCube(out, 92, 54 + b2 * 0.85, 12.5, 0.22, false);

    // Crisp vertical crystal glass highlights
    for (let y = 42; y <= 126; y++) {
      const hw = glassHW(y);
      const lx = Math.round(82 - hw * 0.72);
      const rx = Math.round(82 + hw * 0.78);
      if (y % 10 !== 0) {
        out[y * N + lx] = hex("#ffffff");
        out[y * N + lx + 1] = iceR[2];
      }
      if (y % 3 !== 0) out[y * N + rx] = iceR[3];
    }

    // Sparkling condensation water droplets
    for (let k = 0; k < drops.length; k++) {
      const [dx, dy] = drops[k];
      const glint = Math.sin(ph * 2 + k * 1.5) > 0.35;
      out[dy * N + dx] = glint ? hex("#ffffff") : iceR[2];
      out[(dy + 1) * N + dx] = iceR[1];
      out[(dy + 2) * N + dx] = teaR[1];
      out[(dy + 1) * N + dx + 1] = iceR[3];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_green_tea_iced_hi;
},
function(){
const drink_milk_tea_cup_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const mist = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const chinaR = ["#7a829c", "#a0a8c0", "#c6cbd9", "#dfe2ea", "#f2f1f2", "#fcfaf8", "#ffffff"].map(hex);
  const goldR = ["#8a601a", "#c48c28", "#e8ba4c", "#fae080", "#fff7c8"].map(hex);
  const teaR = ["#7c4f30", "#a66c44", "#cb8e5e", "#e4b282", "#f4d3aa"].map(hex);
  const roseR = ["#a8365a", "#d65c80", "#f48fa9", "#ffc6d4"].map(hex);
  const leafR = ["#255732", "#3a8248", "#5eb264"].map(hex);

  // Scalloped porcelain saucer beneath teacup
  for (let y = 104; y <= 146; y++) {
    for (let x = 14; x <= 144; x++) {
      const u = (x - 79) / 62, v = (y - 125) / 18;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      let lit = 0.70 - u * 0.14 - v * 0.22;
      if (d > 0.78 && d < 0.90) lit += 0.16;
      // Soft drop shadow beneath cup base
      const sh = Math.hypot((x - 76) / 36, (y - 123) / 10);
      if (sh < 1.0) lit -= (1 - sh) * 0.45;
      const i = y * N + x;
      if (d > 0.91 && d < 0.97) base[i] = rampPick(goldR, clamp(lit * 1.1, 0, 1), x, y, 0.08);
      else base[i] = rampPick(chinaR, clamp(lit, 0, 1), x, y, 0.1);
      mask[i] = 1;
    }
  }

  // Graceful golden teaspoon resting along front-right edge of saucer
  for (let t = 0; t <= 1; t += 0.01) {
    const sx = Math.round(78 + t * 50);
    const sy = Math.round(135 - t * 6);
    for (let dy = -2; dy <= 1; dy++) {
      base[(sy + dy) * N + sx] = dy < 0 ? goldR[3] : goldR[1];
      mask[(sy + dy) * N + sx] = 1;
    }
  }
  for (let dy = -4; dy <= 4; dy++) for (let dx = -7; dx <= 7; dx++) {
    if ((dx / 6.5) ** 2 + (dy / 3.8) ** 2 <= 1) {
      base[(135 + dy) * N + (76 + dx)] = (dy < 0 && dx < 0) ? goldR[4] : goldR[2];
      mask[(135 + dy) * N + (76 + dx)] = 1;
    }
  }

  // Elegant curved porcelain teacup handle with gold trim on right side
  for (let a = -1.25; a <= 1.28; a += 0.02) {
    const hx = 114 + Math.cos(a) * 20;
    const hy = 94 + Math.sin(a) * 19;
    const rad = 4.2 + Math.cos(a) * 0.8;
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = (dx * dx + dy * dy) / (rad * rad);
      if (d > 1) continue;
      const x = Math.round(hx + dx), y = Math.round(hy + dy);
      base[y * N + x] = (d < 0.25 && dy < 0) ? goldR[3] : rampPick(chinaR, clamp(0.72 - dy * 0.08 - dx * 0.06, 0.2, 1), x, y, 0.08);
      mask[y * N + x] = 1;
    }
  }

  // Graceful rounded bone-china teacup body (cx=76)
  function cupHW(y) {
    const t = (y - 72) / 56;
    return 44 * Math.sqrt(Math.max(0.24, 1 - Math.pow(t, 1.55) * 0.78));
  }
  for (let y = 72; y <= 128; y++) {
    const hw = cupHW(y);
    for (let x = Math.floor(76 - hw); x <= Math.ceil(76 + hw); x++) {
      const u = (x - 76) / hw;
      const nz = Math.sqrt(clamp(1 - u * u, 0.01, 1));
      const v = (y - 72) / 56;
      let lit = 0.62 + (-0.48 * u + 0.56 * nz - 0.16 * v) * 0.44;
      if (y > 121) lit -= 0.22;
      const i = y * N + x;
      if (y === 123 || y === 124) base[i] = rampPick(goldR, clamp(lit * 1.1, 0, 1), x, y, 0.08);
      else base[i] = rampPick(chinaR, clamp(lit, 0, 1), x, y, 0.1);
      mask[i] = 1;
    }
  }

  // Tiny hand-painted rose blossoms adorning teacup belly
  function drawRose(cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const d = Math.hypot(dx, dy) / r;
      if (d > 1) continue;
      const ang = Math.atan2(dy, dx);
      const swirl = Math.sin(d * 8 + ang);
      base[(cy + dy) * N + (cx + dx)] = rampPick(roseR, clamp(0.75 - d * 0.4 + swirl * 0.15, 0, 1), cx + dx, cy + dy, 0.08);
    }
    base[cy * N + cx - r - 2] = leafR[1]; base[cy * N + cx - r - 1] = leafR[2];
    base[cy * N + cx + r + 1] = leafR[2]; base[cy * N + cx + r + 2] = leafR[1];
  }
  drawRose(60, 100, 6);
  drawRose(92, 99, 5);

  // Porcelain cup rim oval + warm creamy caramel milk tea surface
  for (let y = 55; y <= 89; y++) {
    for (let x = 31; x <= 121; x++) {
      const u = (x - 76) / 44, v = (y - 72) / 16.5;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      const i = y * N + x;
      if (d > 0.87) {
        base[i] = d > 0.94 ? rampPick(goldR, clamp(0.76 - u * 0.18, 0.3, 1), x, y, 0.06) : rampPick(chinaR, clamp(0.84 - v * 0.2, 0.3, 1), x, y, 0.06);
      } else {
        // Creamy swirling royal milk tea
        const swirl = snoise(x * 0.14, y * 0.24) * 0.14;
        const lit = clamp(0.62 - v * 0.16 - Math.abs(u) * 0.12 + swirl, 0, 1);
        base[i] = d > 0.78 ? teaR[1] : rampPick(teaR, lit, x, y, 0.12);
      }
      mask[i] = 1;
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(N * N);
  const sMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        sprite[i] = base[i];
        sMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        sprite[i] = y > 132 ? hex("#2c2236") : mix(nb, hex("#2f2438"), 0.72);
        sMask[i] = 1;
      }
    }
  }
  for (let y = 140; y < N - 3; y++) {
    for (let x = 32; x < N - 32; x++) {
      const i = y * N + x;
      if (!sMask[i] && mask[i - N] && !mask[i + N]) {
        sprite[i] = hex("#211a2c");
        sMask[i] = 1;
      }
    }
  }

  function addMist(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.max(12, Math.floor(cy - r)); y <= Math.min(68, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(24, Math.floor(cx - r)); x <= Math.min(N - 24, Math.ceil(cx + r)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) mist[y * N + x] = 1;
      }
    }
  }
  const mistBody = hex("#f7f9ff"), mistShade = hex("#d8e0f2"), mistEdge = hex("#8e94b8");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(sprite);
    mist.fill(0);

    // Subtle concentric sheen ripple gliding across warm milk tea surface
    const r = 10 + Math.sin(ph) * 4;
    for (let a = 0; a < 20; a++) {
      const ang = a / 20 * Math.PI * 2;
      const x = Math.round(74 + Math.cos(ang) * r);
      const y = Math.round(72 + Math.sin(ang) * r * 0.35);
      if (a > 3 && a < 11) out[y * N + x] = hex("#fff5dc");
    }

    // Lush rising steam plumes
    const strands = [
      { bx: 58, by: 56, h: 38, seed: 0.4 },
      { bx: 78, by: 52, h: 38, seed: 2.0 },
      { bx: 96, by: 56, h: 35, seed: 3.6 }
    ];
    for (const s of strands) {
      for (let k = 0; k < 30; k++) {
        const t = ((k / 30 + f / 48 + s.seed * 0.14) % 1 + 1) % 1;
        const y = s.by - t * s.h;
        const sway = Math.sin(t * Math.PI * 2.1 - ph + s.seed) * (2.6 + t * 2.0);
        const rad = Math.sin(t * Math.PI) * 3.6 + 0.85;
        if (t > 0.05 && t < 0.95 && y > 14) addMist(s.bx + sway, y, rad);
      }
    }
    for (let y = 12; y < 64; y++) {
      for (let x = 28; x < N - 28; x++) {
        const i = y * N + x;
        if (mist[i]) out[i] = (mist[i + 1] && mist[i + N]) ? mistBody : mistShade;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = mistEdge;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_milk_tea_cup_hi;
},
function(){
const drink_iced_milk_tea_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const glassR = ["#7a8ea8", "#a4b8d0", "#cddbe8", "#e8f0f7", "#ffffff"].map(hex);
  const teaR = ["#4a2210", "#763818", "#a65624", "#d17c3c", "#e8a666"].map(hex);
  const milkR = ["#cbb8a4", "#e3d6c6", "#f2ebe0", "#fcf8f2", "#ffffff"].map(hex);
  const iceR = ["#a8cad9", "#cce5f0", "#e5f4fa", "#ffffff"].map(hex);
  const strawRed = hex("#d83c48");
  const strawWhite = hex("#fff9f2");

  // Classic red-and-white striped drinking straw peeking out above glass (back layer)
  for (let y = 16; y <= 48; y++) {
    const cx = 96 - (y - 16) * 0.28;
    for (let dx = -3; dx <= 3; dx++) {
      const x = Math.round(cx + dx);
      const stripe = ((y * 0.45 + dx * 0.5) % 4 + 4) % 4 < 2;
      base[y * N + x] = stripe ? (dx > 1 ? hex("#a62030") : strawRed) : (dx > 1 ? hex("#dcd0cc") : strawWhite);
      mask[y * N + x] = 1;
    }
  }

  function glassHW(y) {
    const t = (y - 40) / 106;
    return 36 - t * 6.5;
  }

  // Tall slim cafe glass with gorgeous marbled tea & velvety milk clouds!
  for (let y = 40; y <= 146; y++) {
    const hw = glassHW(y);
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const i = y * N + x;
      if (y > 134) {
        base[i] = rampPick(glassR, clamp(0.62 - Math.abs(u) * 0.26, 0.2, 0.96), x, y, 0.08);
      } else if (y < 52) {
        base[i] = rampPick(glassR, clamp(0.76 - Math.abs(u) * 0.22, 0.28, 0.98), x, y, 0.08);
      } else {
        const ty = (y - 52) / 82;
        const depth = Math.abs(u);
        if (depth > 0.89) {
          base[i] = rampPick(glassR, clamp(0.7 - (depth - 0.89) * 2.5, 0.2, 0.96), x, y, 0.08);
        } else {
          // Organic swirling marble transition: deep amber Assam tea (top) -> velvety milk (bottom)
          const swirl = (snoise(x * 0.08, y * 0.07) - 0.5) * 0.65 + (snoise(x * 0.16, y * 0.16) - 0.5) * 0.22;
          const milkAmt = clamp((ty - 0.18) * 1.45 + swirl, 0, 1);
          const teaC = rampPick(teaR, clamp(0.62 - depth * 0.35, 0, 1), x, y, 0.12);
          const milkC = rampPick(milkR, clamp(0.72 - depth * 0.28, 0, 1), x, y, 0.12);
          base[i] = mix(teaC, milkC, milkAmt);
        }
      }
      mask[i] = 1;
    }
  }

  // Rim lip oval & liquid meniscus line (front lip over straw entry)
  for (let y = 32; y <= 48; y++) {
    for (let x = 45; x <= 119; x++) {
      const u = (x - 82) / 36, v = (y - 40) / 7.5;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      if (d > 0.82 && v > 0.15) base[y * N + x] = rampPick(glassR, clamp(0.86 - v * 0.16, 0.4, 1), x, y, 0.06);
      else if (d > 0.82 && !mask[y * N + x]) base[y * N + x] = rampPick(glassR, clamp(0.84 - v * 0.2, 0.35, 1), x, y, 0.06);
      mask[y * N + x] = 1;
    }
  }
  for (let y = 45; y <= 59; y++) {
    for (let x = 49; x <= 115; x++) {
      const u = (x - 82) / 32, v = (y - 52) / 6.0;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      base[y * N + x] = d > 0.80 ? hex("#f7d6aa") : rampPick(teaR, clamp(0.72 - d * 0.3, 0.2, 1), x, y, 0.1);
    }
  }

  // Subtle refracted straw inside tea (slightly shifted horizontally)
  for (let y = 52; y <= 122; y++) {
    const cx = 89 - (y - 52) * 0.24;
    for (let dx = -2; dx <= 2; dx++) {
      const x = Math.round(cx + dx);
      const i = y * N + x;
      const stripe = ((y * 0.45 + dx * 0.5) % 4 + 4) % 4 < 2;
      base[i] = mix(base[i], stripe ? strawRed : strawWhite, 0.26);
    }
  }

  function drawIceCube(dst, cx, cy, sz, ang, sub) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -sz - 2; dy <= sz + 2; dy++) {
      for (let dx = -sz - 2; dx <= sz + 2; dx++) {
        const lx = (dx * ca + dy * sa) / sz;
        const ly = (-dx * sa + dy * ca) / sz;
        if (Math.abs(lx) > 0.92 || Math.abs(ly) > 0.92 || Math.abs(lx) + Math.abs(ly) > 1.62) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 48 || x > 116 || y < 38 || y > 134) continue;
        const isBevel = Math.abs(lx) > 0.72 || Math.abs(ly) > 0.72;
        const isTopLit = ly < -0.25 && lx < 0.35;
        if (sub) {
          dst[y * N + x] = mix(dst[y * N + x], isBevel ? iceR[3] : (isTopLit ? iceR[2] : iceR[0]), isBevel ? 0.6 : 0.45);
        } else {
          dst[y * N + x] = isBevel ? (ly < 0 ? iceR[3] : iceR[0]) : rampPick(iceR, isTopLit ? 0.85 : 0.45, x, y, 0.1);
        }
      }
    }
  }

  // Selective colored outline
  const spriteBase = new Uint32Array(N * N);
  const spriteMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        spriteBase[i] = base[i];
        spriteMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        spriteBase[i] = y > 134 ? hex("#2b2434") : mix(nb, hex("#2d1f26"), 0.72);
        spriteMask[i] = 1;
      }
    }
  }
  for (let y = 142; y < N - 3; y++) {
    for (let x = 48; x < N - 48; x++) {
      const i = y * N + x;
      if (!spriteMask[i] && mask[i - N] && !mask[i + N]) {
        spriteBase[i] = hex("#1f1926");
        spriteMask[i] = 1;
      }
    }
  }

  const drops = [[57, 74], [63, 102], [102, 82], [96, 114], [58, 122], [106, 62]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(spriteBase);

    const b1 = Math.sin(ph) * 2.0;
    const b2 = Math.sin(ph + 2.1) * 1.6;
    drawIceCube(out, 72, 106 + b2, 11.5, 0.28, true);
    drawIceCube(out, 92, 84 + b1, 11.5, -0.32, true);
    drawIceCube(out, 70, 56 + b1 * 0.8, 12, -0.2, false);
    drawIceCube(out, 91, 58 + b2 * 0.8, 10.5, 0.24, false);

    // Crisp vertical specular highlights
    for (let y = 46; y <= 136; y++) {
      const hw = glassHW(y);
      const lx = Math.round(82 - hw * 0.72);
      const rx = Math.round(82 + hw * 0.78);
      if (y % 9 !== 0) {
        out[y * N + lx] = hex("#ffffff");
        out[y * N + lx + 1] = iceR[2];
      }
      if (y % 3 !== 0) out[y * N + rx] = iceR[2];
    }

    // Sparkling condensation water droplets
    for (let k = 0; k < drops.length; k++) {
      const [dx, dy] = drops[k];
      const glint = Math.sin(ph * 2 + k * 1.4) > 0.35;
      out[dy * N + dx] = glint ? hex("#ffffff") : iceR[2];
      out[(dy + 1) * N + dx] = iceR[0];
      out[(dy + 1) * N + dx + 1] = iceR[2];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_milk_tea_hi;
},
function(){
const drink_cocoa_iced_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack(n >> 16, n >> 8, n);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(Math.round(r0 + (r1 - r0) * t), Math.round(g0 + (g1 - g0) * t), Math.round(b0 + (b1 - b0) * t));
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function rampPick(r, v, x, y, sp) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * sp;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const glassR = ["#7a8ea8", "#a4b8d0", "#cddbe8", "#e8f0f7", "#ffffff"].map(hex);
  const cocoaR = ["#1f0f0c", "#341a14", "#4f2a1f", "#6e3d2b", "#92573d", "#b57758"].map(hex);
  const creamR = ["#a8aec8", "#c8cde0", "#e2e6f0", "#f2f4fa", "#ffffff"].map(hex);
  const iceR = ["#9cc4d9", "#c2e2f0", "#def2f8", "#ffffff"].map(hex);

  function glassHW(y) {
    const t = (y - 58) / 88;
    return 40 - t * 8.5;
  }

  // Heavy cafe tumbler filled with rich dark iced chocolate cocoa
  for (let y = 58; y <= 146; y++) {
    const hw = glassHW(y);
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const i = y * N + x;
      if (y > 134) {
        base[i] = rampPick(glassR, clamp(0.60 - Math.abs(u) * 0.28, 0.2, 0.94), x, y, 0.08);
      } else {
        const depth = Math.abs(u);
        if (depth > 0.89) {
          base[i] = rampPick(glassR, clamp(0.68 - (depth - 0.89) * 2.5, 0.2, 0.96), x, y, 0.08);
        } else {
          // Rich dark cocoa with gentle lighter creamy swirls
          const swirl = snoise(x * 0.1, y * 0.1) * 0.26;
          const lit = clamp(0.46 - depth * 0.34 + swirl - (y < 68 ? 0.18 : 0), 0, 1);
          base[i] = rampPick(cocoaR, lit, x, y, 0.14);
        }
      }
      mask[i] = 1;
    }
  }

  // Glass top lip rim
  for (let y = 52; y <= 65; y++) {
    for (let x = 41; x <= 123; x++) {
      const u = (x - 82) / 40, v = (y - 58) / 6.5;
      const d = u * u + v * v;
      if (d > 1.0) continue;
      if (d > 0.82) base[y * N + x] = rampPick(glassR, clamp(0.84 - v * 0.2, 0.35, 1), x, y, 0.06);
      mask[y * N + x] = 1;
    }
  }

  // Tall spiral piped whipped cream mountain rising out of tumbler!
  const tiers = [
    { cy: 56, rx: 33, ry: 12 },
    { cy: 46, rx: 27, ry: 11 },
    { cy: 36, rx: 20, ry: 10 },
    { cy: 26, rx: 12, ry: 8.5 }
  ];
  for (const tr of tiers) {
    for (let y = Math.floor(tr.cy - tr.ry - 2); y <= Math.ceil(tr.cy + tr.ry + 2); y++) {
      for (let x = Math.floor(82 - tr.rx - 2); x <= Math.ceil(82 + tr.rx + 2); x++) {
        const u = (x - 82) / tr.rx, v = (y - tr.cy) / tr.ry;
        const flute = Math.sin(Math.atan2(v, u) * 7) * 0.1;
        if (u * u + v * v + flute > 1.0) continue;
        const nz = Math.sqrt(clamp(1 - u * u - v * v, 0.02, 1));
        const lit = clamp(0.68 + (-0.42 * u - 0.56 * v + 0.65 * nz) * 0.44 + flute * 0.8, 0, 1);
        base[y * N + x] = rampPick(creamR, lit, x, y, 0.1);
        mask[y * N + x] = 1;
      }
    }
  }
  // Curved whipped cream peak swirl tip
  for (let y = 14; y <= 24; y++) {
    const t = (y - 14) / 10;
    const cx = 82 + (1 - t) * 4;
    const hw = 1 + t * 5.5;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      base[y * N + x] = rampPick(creamR, clamp(0.82 - u * 0.28, 0.3, 1), x, y, 0.08);
      mask[y * N + x] = 1;
    }
  }

  // Glossy dark chocolate sauce drizzle ribbon looping across whipped cream
  for (let t = -32; t <= 32; t += 0.4) {
    const sx = Math.round(82 + t);
    const sy = Math.round(40 + Math.sin(t * 0.18) * 6.5 - Math.abs(t) * 0.06);
    for (let dy = 0; dy <= 1; dy++) {
      if (mask[(sy + dy) * N + sx]) base[(sy + dy) * N + sx] = dy === 0 ? cocoaR[2] : cocoaR[0];
    }
  }
  // Fine dusted dark cocoa powder specks across cream dome
  for (let k = 0; k < 46; k++) {
    const px = Math.round(58 + hash(k, 11) * 48);
    const py = Math.round(24 + hash(k, 17) * 34);
    if (mask[py * N + px] && py < 56) base[py * N + px] = k % 2 ? cocoaR[1] : cocoaR[2];
  }

  function drawIceCube(dst, cx, cy, sz, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -sz - 2; dy <= sz + 2; dy++) {
      for (let dx = -sz - 2; dx <= sz + 2; dx++) {
        const lx = (dx * ca + dy * sa) / sz;
        const ly = (-dx * sa + dy * ca) / sz;
        if (Math.abs(lx) > 0.92 || Math.abs(ly) > 0.92 || Math.abs(lx) + Math.abs(ly) > 1.62) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 46 || x > 118 || y < 64 || y > 134) continue;
        const isBevel = Math.abs(lx) > 0.72 || Math.abs(ly) > 0.72;
        const isTopLit = ly < -0.25 && lx < 0.35;
        dst[y * N + x] = mix(dst[y * N + x], isBevel ? cocoaR[5] : (isTopLit ? iceR[2] : cocoaR[3]), isBevel ? 0.56 : 0.42);
      }
    }
  }

  // Selective colored outline
  const spriteBase = new Uint32Array(N * N);
  const spriteMask = new Uint8Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (mask[i]) {
        spriteBase[i] = base[i];
        spriteMask[i] = 1;
      } else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
        const nb = base[i - 1] || base[i + 1] || base[i - N] || base[i + N];
        spriteBase[i] = y > 134 ? hex("#231828") : mix(nb, hex("#26141a"), 0.72);
        spriteMask[i] = 1;
      }
    }
  }
  for (let y = 142; y < N - 3; y++) {
    for (let x = 44; x < N - 44; x++) {
      const i = y * N + x;
      if (!spriteMask[i] && mask[i - N] && !mask[i + N]) {
        spriteBase[i] = hex("#1b111c");
        spriteMask[i] = 1;
      }
    }
  }

  const drops = [[54, 82], [61, 108], [104, 86], [97, 118], [56, 124], [108, 72]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    out.set(spriteBase);

    // Subtle floating bobbing ice cubes refracted inside rich dark cocoa
    const b1 = Math.sin(ph) * 2.0;
    const b2 = Math.sin(ph + 2.1) * 1.6;
    drawIceCube(out, 70, 88 + b1, 12, 0.24);
    drawIceCube(out, 96, 108 + b2, 11.5, -0.3);
    drawIceCube(out, 66, 116 + b2 * 0.7, 10.5, 0.14);

    // Crisp vertical specular glass reflections
    for (let y = 64; y <= 136; y++) {
      const hw = glassHW(y);
      const lx = Math.round(82 - hw * 0.72);
      const rx = Math.round(82 + hw * 0.78);
      if (y % 9 !== 0) {
        out[y * N + lx] = hex("#ffffff");
        out[y * N + lx + 1] = iceR[2];
      }
      if (y % 3 !== 0) out[y * N + rx] = iceR[2];
    }

    // Sparkling condensation droplets
    for (let k = 0; k < drops.length; k++) {
      const [dx, dy] = drops[k];
      const glint = Math.sin(ph * 2 + k * 1.5) > 0.35;
      out[dy * N + dx] = glint ? hex("#ffffff") : iceR[2];
      out[(dy + 1) * N + dx] = cocoaR[1];
      out[(dy + 1) * N + dx + 1] = iceR[2];
    }

    // Soft glossy sparkle glint on whipped cream swirl
    if (f % 16 < 7) {
      out[32 * N + 74] = hex("#ffffff");
      out[31 * N + 74] = hex("#f0f4ff");
      out[33 * N + 74] = hex("#f0f4ff");
      out[32 * N + 73] = hex("#f0f4ff");
      out[32 * N + 75] = hex("#f0f4ff");
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_cocoa_iced_hi;
}
]);
