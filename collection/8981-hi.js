window.pixelBatch("8981-hi",[
function(){
const furn_round_stool_hi = (() => {
  // 丸い木製スツール　12fps・24コマ
  const N = 164;
  const LOOP = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(hexes) {
    return Uint32Array.from(hexes.map(packHex));
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function sampleRamp(ramp, t, x, y, dither) {
    const b = dither ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dither : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  const OUTLINE_DARK = packHex("#2e1618");
  const OUTLINE_WARM = packHex("#54291b");
  const OUTLINE_TOP = packHex("#753c20");
  const OAK_TOP = makeRamp([
    "#6b341d", "#874525", "#a65a2d", "#c47438", "#dc914b",
    "#edb064", "#f7cc82", "#ffe2a6", "#fff1cb"
  ]);
  const OAK_RIM = makeRamp([
    "#3d1c16", "#58281c", "#7a3922", "#9e512b", "#bf6e37",
    "#da8f4a", "#ebb266", "#fad18a"
  ]);
  const LEG_FRONT = makeRamp([
    "#3b1a15", "#5a291b", "#7e3d23", "#a4582f", "#c7783c",
    "#e19b53", "#f2be72", "#fde09e"
  ]);
  const LEG_BACK = makeRamp([
    "#281214", "#401c17", "#5c2b1e", "#7a3d24", "#98522d", "#b56b38"
  ]);
  const APRON = makeRamp([
    "#241114", "#361816", "#4d241b", "#663221", "#7f4228"
  ]);
  const BRASS = makeRamp([
    "#5c3615", "#8f591c", "#c68928", "#edc047", "#ffeb8a", "#fffad4"
  ]);
  const PAD = makeRamp(["#221a22", "#3a2d36", "#544148"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commitPart(edgeColor, topEdgeColor) {
    if (lx1 < lx0) return;
    const x0 = Math.max(1, lx0 - 1), x1 = Math.min(N - 2, lx1 + 1);
    const y0 = Math.max(1, ly0 - 1), y1 = Math.min(N - 2, ly1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          main[i] = (topEdgeColor && layer[i + N] && !layer[i - N]) ? topEdgeColor : edgeColor;
        }
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function drawTaperedRod(x0, y0, x1, y1, r0, r1, ramp, grainMode, footPad) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const L2 = len * len;
    const R = Math.max(r0, r1) + 1;
    const minX = Math.floor(Math.min(x0, x1) - R);
    const maxX = Math.ceil(Math.max(x0, x1) + R);
    const minY = Math.floor(Math.min(y0, y1) - R);
    const maxY = Math.ceil(Math.max(y0, y1) + R);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const cx = x0 + dx * t, cy = y0 + dy * t;
        const ex = x - cx, ey = y - cy;
        const w = r0 + (r1 - r0) * t;
        const dist2 = ex * ex + ey * ey;
        if (dist2 > (w + 0.35) * (w + 0.35)) continue;
        const perp = (ex * (-dy) + ey * dx) / (len * (w || 1));
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, perp * perp)));
        if (footPad && t > 0.91) {
          const padL = clamp(0.42 - perp * 0.35 + nz * 0.25, 0, 1);
          putL(x, y, sampleRamp(PAD, padL, x, y, 0.25));
          continue;
        }
        let grain = 0;
        if (grainMode === "leg") {
          const u = perp * 4.5 + vnoise(x * 0.14, y * 0.06) * 2.2;
          const wave = Math.sin(u * 2.1 + t * 1.4);
          grain = (wave > 0.65 ? -0.11 : wave < -0.7 ? 0.06 : 0) + (vnoise(x * 0.25, y * 0.08) - 0.5) * 0.09;
        } else {
          const u = (x - x0) * 0.12 + vnoise(x * 0.08, y * 0.24) * 3.0;
          grain = Math.sin(u * 3.0) * 0.05 + (vnoise(x * 0.1, y * 0.35) - 0.5) * 0.08;
        }
        const topAO = t < 0.14 ? -(0.14 - t) * 1.8 : 0;
        const endAO = grainMode === "rung" ? -Math.pow(Math.max(0, 1 - Math.min(t, 1 - t) * 5), 2) * 0.24 : 0;
        const rimBounce = perp > 0.55 ? (perp - 0.55) * 0.28 : 0;
        const spec = (perp < -0.25 && perp > -0.62 && t > 0.08 && t < 0.88) ? 0.14 : 0;
        const light = clamp(0.46 - perp * 0.38 + nz * 0.14 - t * 0.08 + grain + topAO + endAO + rimBounce + spec, 0, 1);
        putL(x, y, sampleRamp(ramp, light, x, y, 0.32));
      }
    }
  }

  function drawEllipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.02) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(x, y, nx, ny);
          if (c) putL(x, y, c);
        }
      }
    }
  }

  function drawSpark(x, y, r, gold, hi) {
    const ri = Math.round(r);
    if (ri < 1) return;
    for (let k = -ri; k <= ri; k++) {
      putL(x + k, y, Math.abs(k) < ri * 0.5 ? hi : gold);
      putL(x, y + k, Math.abs(k) < ri * 0.5 ? hi : gold);
    }
    putL(x - 1, y - 1, hi); putL(x + 1, y - 1, hi);
    putL(x - 1, y + 1, hi); putL(x + 1, y + 1, hi);
  }

  // Pre-bake thick turned oak seat & beveled rim with outline once at init for fast blitting
  const SEAT_W = 128, SEAT_H = 80;
  const SEAT_CX = 64, SEAT_TOP_CY = 26, SEAT_BOT_CY = 46;
  const seatBuf = new Uint32Array(SEAT_W * SEAT_H);
  (() => {
    const raw = new Uint32Array(SEAT_W * SEAT_H);
    const rx = 60, ry = 23.5;
    for (let y = Math.floor(SEAT_TOP_CY - ry); y <= Math.ceil(SEAT_BOT_CY + ry); y++) {
      for (let x = Math.floor(SEAT_CX - rx); x <= Math.ceil(SEAT_CX + rx); x++) {
        const nx = (x - SEAT_CX) / rx;
        if (Math.abs(nx) > 1) continue;
        const arcY = ry * Math.sqrt(1 - nx * nx);
        if (y < SEAT_TOP_CY - arcY || y > SEAT_BOT_CY + arcY) continue;
        if (y >= SEAT_TOP_CY + arcY * 0.90) {
          const v = clamp((y - (SEAT_TOP_CY + arcY * 0.85)) / (SEAT_BOT_CY - SEAT_TOP_CY + 3), 0, 1);
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
          const fiber = Math.sin(nx * 22 + vnoise(x * 0.08, y * 0.25) * 2.5) * 0.055;
          const fine = (vnoise(x * 0.16, y * 0.5) - 0.5) * 0.07;
          const seam = Math.abs(Math.sin(nx * 4.5 + 0.6)) > 0.992 ? -0.18 : 0;
          const botBevel = v > 0.82 ? -0.22 * ((v - 0.82) / 0.18) : 0;
          const rimSpec = (nx > -0.66 && nx < -0.34 && v < 0.72) ? 0.14 : 0;
          const backBounce = nx > 0.68 ? (nx - 0.68) * 0.42 : 0;
          const l = clamp(0.48 - nx * 0.34 + nz * 0.12 - v * 0.18 + fiber + fine + seam + botBevel + rimSpec + backBounce, 0, 1);
          raw[y * SEAT_W + x] = sampleRamp(OAK_RIM, l, x, y, 0.35);
        }
      }
    }
    for (let y = Math.floor(SEAT_TOP_CY - ry - 1); y <= Math.ceil(SEAT_TOP_CY + ry + 1); y++) {
      const ny = (y - SEAT_TOP_CY) / ry;
      if (Math.abs(ny) > 1.0) continue;
      for (let x = Math.floor(SEAT_CX - rx - 1); x <= Math.ceil(SEAT_CX + rx + 1); x++) {
        const nx = (x - SEAT_CX) / rx;
        if (nx * nx + ny * ny > 1.0) continue;
        const warp = vnoise(x * 0.055 + 2.1, y * 0.09 - 1.3) * 0.38;
        const knotDx = (nx + 0.32) * 2.4, knotDy = (ny - 0.14) * 3.1;
        const knotDist = Math.hypot(knotDx, knotDy);
        const knotSwirl = Math.exp(-knotDist * knotDist * 2.2) * 0.48;
        const grainCoord = ny * 7.2 + Math.sin(nx * 2.6 + warp * 4.2) * 0.85 + knotSwirl;
        const ring = Math.sin(grainCoord * Math.PI * 1.15);
        const darkBand = ring > 0.58 ? -(ring - 0.58) * 0.34 : (ring < -0.6 ? (-ring - 0.6) * 0.08 : 0);
        const knotCore = knotDist < 0.28 ? -0.28 * (1 - knotDist / 0.28) : 0;
        const pores = (hash2(x, y) > 0.93 ? -0.07 : hash2(x, y) < 0.05 ? 0.06 : 0);
        const edgeBevel = Math.hypot(nx, ny);
        const bevelHi = (edgeBevel > 0.87 && nx * 0.5 + ny * 0.7 < 0.2) ? 0.14 : 0;
        const bevelAO = (edgeBevel > 0.9 && ny > 0.25) ? -0.18 : 0;
        const sheen = Math.exp(-Math.pow((nx + 0.38) * 2.1, 2) - Math.pow((ny + 0.36) * 2.6, 2)) * 0.22;
        const l = clamp(0.68 - nx * 0.22 - ny * 0.22 + darkBand + knotCore + pores + bevelHi + bevelAO + sheen, 0, 1);
        raw[y * SEAT_W + x] = sampleRamp(OAK_TOP, l, x, y, 0.34);
      }
    }
    for (let x = SEAT_CX - rx + 4; x <= SEAT_CX + rx - 4; x++) {
      const nx = (x - SEAT_CX) / rx;
      const arcY = Math.round(SEAT_TOP_CY + ry * Math.sqrt(Math.max(0, 1 - nx * nx)));
      raw[(arcY - 1) * SEAT_W + x] = nx < -0.1 ? OAK_TOP[8] : nx < 0.45 ? OAK_TOP[6] : OAK_RIM[5];
      raw[arcY * SEAT_W + x] = nx < 0.2 ? OAK_TOP[5] : OAK_RIM[3];
    }
    for (const sx of [-32, 32]) {
      const nx = sx / rx;
      const by = Math.round(SEAT_TOP_CY + ry * Math.sqrt(1 - nx * nx)) + 10;
      const bx = SEAT_CX + sx;
      for (let y = by - 4; y <= by + 4; y++) {
        for (let x = bx - 4; x <= bx + 4; x++) {
          const ex = (x - bx) / 4.0, ey = (y - by) / 4.0;
          const d = Math.hypot(ex, ey);
          if (d > 1.0) continue;
          if (d > 0.82) raw[y * SEAT_W + x] = OUTLINE_DARK;
          else if (Math.abs(ex + ey * 0.7) < 0.22 && d < 0.58) raw[y * SEAT_W + x] = BRASS[0];
          else raw[y * SEAT_W + x] = sampleRamp(BRASS, clamp(0.66 - ex * 0.36 - ey * 0.36, 0, 1), x, y, 0.15);
        }
      }
      raw[(by - 1) * SEAT_W + (bx - 1)] = BRASS[5];
    }
    for (const px of [-26, 26]) {
      const py = SEAT_TOP_CY + 4;
      for (let y = py - 1; y <= py + 1; y++) {
        for (let x = SEAT_CX + px - 2; x <= SEAT_CX + px + 2; x++) {
          const ex = (x - (SEAT_CX + px)) / 2.2, ey = (y - py) / 1.2;
          if (ex * ex + ey * ey <= 1.0) raw[y * SEAT_W + x] = sampleRamp(OAK_RIM, clamp(0.38 - ex * 0.2 - ey * 0.2, 0, 1), x, y, 0);
        }
      }
    }
    for (let y = 1; y < SEAT_H - 1; y++) {
      for (let x = 1; x < SEAT_W - 1; x++) {
        const i = y * SEAT_W + x;
        if (raw[i]) { seatBuf[i] = raw[i]; continue; }
        if (raw[i - 1] || raw[i + 1] || raw[i - SEAT_W] || raw[i + SEAT_W]) {
          seatBuf[i] = (raw[i + SEAT_W] && !raw[i - SEAT_W]) ? OUTLINE_TOP : OUTLINE_DARK;
        }
      }
    }
  })();

  function renderFrame(f) {
    const u = f / LOOP;
    const ph = u * Math.PI * 2;
    const tap = Math.sin(ph);
    const hopRaw = Math.abs(Math.sin(ph));
    const bob = Math.round(hopRaw * hopRaw * 5.5);
    const tilt = Math.sin(ph) * 2.2;
    const seatCX = Math.round(82 + tilt * 0.55);
    const seatY = 39 + bob;
    const apronY = seatY + 30;
    const splay = bob * 1.15;

    // Back legs
    drawTaperedRod(seatCX - 21, apronY - 2, 48 - splay * 0.55, 134, 7.2, 5.2, LEG_BACK, "leg", true);
    commitPart(OUTLINE_DARK);
    drawTaperedRod(seatCX + 21, apronY - 2, 116 + splay * 0.55, 134, 7.2, 5.2, LEG_BACK, "leg", true);
    commitPart(OUTLINE_DARK);

    // Back horizontal stretcher rung
    const backRungY = 101 + Math.round(bob * 0.45);
    drawTaperedRod(53 - splay * 0.25, backRungY, 111 + splay * 0.25, backRungY, 4.4, 4.4, LEG_BACK, "rung", false);
    commitPart(OUTLINE_DARK);

    // Underside turned apron ring
    drawEllipse(seatCX, apronY + 2, 42, 13, (x, y, nx, ny) => {
      const AO = ny < 0 ? -0.18 : 0.05;
      const g = Math.sin(nx * 14) * 0.04;
      return sampleRamp(APRON, clamp(0.46 - nx * 0.32 - ny * 0.24 + AO + g, 0, 1), x, y, 0.3);
    });
    commitPart(OUTLINE_DARK);

    // Side rungs linking back and front legs
    const frontRungY = 115 + Math.round(bob * 0.32);
    drawTaperedRod(42 - splay * 0.42, frontRungY, 55 - splay * 0.32, backRungY + 4, 4.5, 3.8, LEG_FRONT, "rung", false);
    commitPart(OUTLINE_DARK, OUTLINE_WARM);
    drawTaperedRod(122 + splay * 0.42, frontRungY, 109 + splay * 0.32, backRungY + 4, 4.5, 3.8, LEG_FRONT, "rung", false);
    commitPart(OUTLINE_DARK, OUTLINE_WARM);

    // Front splayed legs with realistic wood turning highlight & foot pads
    drawTaperedRod(seatCX - 30 + Math.round(tilt * 0.3), apronY + 3, 34 - splay, 145, 8.6, 6.2, LEG_FRONT, "leg", true);
    commitPart(OUTLINE_DARK, OUTLINE_WARM);
    drawTaperedRod(seatCX + 30 + Math.round(tilt * 0.3), apronY + 3, 130 + splay, 145, 8.6, 6.2, LEG_FRONT, "leg", true);
    commitPart(OUTLINE_DARK, OUTLINE_WARM);

    // Front stretcher rung
    drawTaperedRod(40 - splay * 0.52, frontRungY + 2, 124 + splay * 0.52, frontRungY + 2, 5.1, 5.1, LEG_FRONT, "rung", false);
    commitPart(OUTLINE_DARK, OUTLINE_WARM);

    // Blit pre-baked wooden seat top & rim shifted by bounce offset
    const ox = seatCX - SEAT_CX;
    const oy = seatY + 4 - SEAT_TOP_CY;
    for (let y = 0; y < SEAT_H; y++) {
      const ty = y + oy;
      if (ty < 2 || ty >= N - 2) continue;
      const srcRow = y * SEAT_W;
      const dstRow = ty * N;
      for (let x = 0; x < SEAT_W; x++) {
        const c = seatBuf[srcRow + x];
        if (!c) continue;
        const tx = x + ox;
        if (tx >= 2 && tx < N - 2) main[dstRow + tx] = c;
      }
    }

    // Subtle tap bounce sparks near the floor on bounce peak
    if (bob >= 4) {
      const side = tap >= 0 ? -1 : 1;
      const sx = side < 0 ? 19 : 145;
      const sy = 136;
      drawSpark(sx, sy, 5, packHex("#f5c24a"), packHex("#fff6cc"));
      commitPart(packHex("#8a4e1c"));
    }
    // Gentle sunlit gleam spark alternating sides
    const sp1 = (f + 2) % LOOP;
    if (sp1 < 8) {
      const r = [0, 2, 4, 6, 6, 4, 2, 0][sp1];
      drawSpark(136, 28, r, packHex("#f9cb5b"), packHex("#fffbe0"));
      commitPart(packHex("#8f5520"));
    }
    const sp2 = (f + 14) % LOOP;
    if (sp2 < 8) {
      const r = [0, 2, 3, 5, 5, 3, 2, 0][sp2];
      drawSpark(24, 30, r, packHex("#f9cb5b"), packHex("#fffbe0"));
      commitPart(packHex("#8f5520"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_round_stool_hi;
},
function(){
const furn_coat_rack_hi = (() => {
  // コートハンガー　12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_WOOD = packHex("#2b1416");
  const K_RED = packHex("#3d0b18");
  const K_BLUE = packHex("#142244");
  const WOOD = makeRamp(["#381815", "#56251b", "#783822", "#9c512b", "#be6f39", "#da9452", "#efba78", "#fce0a6"]);
  const WOOD_D = makeRamp(["#281113", "#401a16", "#5e291d", "#7e3c25", "#9f5430"]);
  const BRASS = makeRamp(["#593412", "#8e581c", "#c68826", "#ecc046", "#ffec8c", "#fffbe0"]);
  const HAT = makeRamp(["#420d1a", "#681424", "#941d2c", "#be2832", "#e24340", "#f86d5c", "#ff9e86", "#ffd2c2"]);
  const HAT_BAND = makeRamp(["#290a14", "#46111e", "#691928", "#8f2735"]);
  const SCARF = makeRamp(["#132145", "#1d356e", "#2b529c", "#3e74c6", "#5e9be6", "#8bc4fa", "#bde2ff", "#e8f6ff"]);
  const CREAM = makeRamp(["#7a8ca8", "#a4b6d0", "#ccd9eb", "#e8eff8", "#ffffff"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(x, y, nx, ny);
          if (c) putL(x, y, c);
        }
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, L2 = len * len;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.35) * (w + 0.35)) {
          const p = (ex * (-dy) + ey * dx) / (len * (w || 1));
          putL(x, y, fn(x, y, t, p));
        }
      }
    }
  }

  function drawScarfTail(pts, hw0, hw1, stripeRanges, ph, layerBias) {
    for (let s = 0; s < pts.length; s++) {
      const t = s / (pts.length - 1);
      const [tx, ty] = pts[s];
      const hw = hw0 + (hw1 - hw0) * t;
      let isStripe = false;
      for (const [a, b] of stripeRanges) if (t >= a && t <= b) isStripe = true;
      const bandEdge = stripeRanges.some(([a, b]) => Math.abs(t - a) < 0.015 || Math.abs(t - b) < 0.015);
      for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
        const nx = ox / hw;
        const rib = ((Math.round(ox) + Math.floor(s * 0.45)) & 1) === 0 ? 0.055 : -0.055;
        const fold = Math.sin(nx * 3.1 + t * 3.4 - ph * 0.5) * 0.14;
        const edgeShadow = Math.abs(nx) > 0.82 ? -0.18 : 0;
        const knitTex = (vnoise((tx + ox) * 0.45, ty * 0.35) - 0.5) * 0.08;
        const l = clamp(0.56 + layerBias - nx * 0.32 + fold + rib + edgeShadow + knitTex + (bandEdge ? -0.1 : 0), 0, 1);
        putL(tx + ox, ty, pick(isStripe ? CREAM : SCARF, l, Math.round(tx + ox), Math.round(ty), 0.25));
      }
    }
    const end = pts[pts.length - 1];
    for (let k = -Math.round(hw1) + 1; k <= Math.round(hw1) - 1; k += 2.6) {
      const sw = Math.sin(ph - 2.8 + k * 0.3) * 2.4;
      cap(end[0] + k, end[1], end[0] + k + 1.4 + sw, end[1] + 9.5, 1.3, 1.0, (x, y, t, p) => {
        const twist = Math.sin(t * 14 + k) * 0.1;
        return pick(Math.abs(k) < 2.2 ? CREAM : SCARF, clamp(0.68 - p * 0.28 + twist, 0, 1), x, y, 0.15);
      });
    }
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const poleX = 76;

    // Back splayed tripod legs
    cap(poleX, 120, 44, 138, 7.2, 5.2, (x, y, t, p) => pick(WOOD_D, clamp(0.52 - p * 0.38 - t * 0.14 + (vnoise(x * 0.2, y * 0.2) - 0.5) * 0.08, 0, 1), x, y, 0.28));
    cap(poleX, 120, 108, 138, 7.2, 5.2, (x, y, t, p) => pick(WOOD_D, clamp(0.42 - p * 0.28 - t * 0.14 + (vnoise(x * 0.2, y * 0.2) - 0.5) * 0.08, 0, 1), x, y, 0.28));
    commit(K_WOOD);

    // Back pegs & brass knobs
    cap(poleX + 4, 52, poleX + 32, 34, 4.8, 3.3, (x, y, t, p) => pick(WOOD, clamp(0.6 - p * 0.38, 0, 1), x, y, 0.25));
    ell(poleX + 34, 32, 5.4, 5.2, (x, y, nx, ny) => pick(BRASS, clamp(0.65 - nx * 0.42 - ny * 0.42 + (Math.hypot(nx + 0.3, ny + 0.3) < 0.3 ? 0.2 : 0), 0, 1), x, y, 0.15));
    cap(poleX - 4, 56, poleX - 35, 38, 4.8, 3.3, (x, y, t, p) => pick(WOOD_D, clamp(0.58 - p * 0.36, 0, 1), x, y, 0.25));
    ell(poleX - 37, 36, 5.2, 5.0, (x, y, nx, ny) => pick(BRASS, clamp(0.6 - nx * 0.4 - ny * 0.4, 0, 1), x, y, 0.15));
    commit(K_WOOD);

    // Central turned wooden pole with decorative lathe rings
    for (let y = 26; y <= 134; y++) {
      let w = 6.2;
      if (y >= 34 && y <= 41) w = 8.4 + Math.sin((y - 34) / 7 * Math.PI) * 1.4;
      else if (y >= 72 && y <= 84) w = 8.2 + Math.sin((y - 72) / 12 * Math.PI) * 2.1;
      else if (y >= 106 && y <= 122) w = 9.0 + (y - 106) * 0.24;
      else if (y > 122) w = 13.0;
      const hw = Math.round(w);
      for (let x = poleX - hw; x <= poleX + hw; x++) {
        const nx = (x - poleX) / w;
        const grain = Math.sin(nx * 6.5 + vnoise(x * 0.16, y * 0.05) * 3.0) * 0.06;
        const ringGroove = (y === 34 || y === 41 || y === 72 || y === 84 || y === 106) ? -0.2 : 0;
        const sheen = (nx > -0.62 && nx < -0.25) ? 0.16 : 0;
        const bounce = nx > 0.65 ? (nx - 0.65) * 0.35 : 0;
        putL(x, y, pick(WOOD, clamp(0.54 - nx * 0.42 + grain + ringGroove + sheen + bounce, 0, 1), x, y, 0.26));
      }
    }
    // Top gleaming brass finial
    ell(poleX, 22, 7.2, 6.4, (x, y, nx, ny) => {
      const sp = Math.hypot(nx + 0.36, ny + 0.34) < 0.28 ? 0.24 : 0;
      return pick(BRASS, clamp(0.62 - nx * 0.4 - ny * 0.4 + sp, 0, 1), x, y, 0.15);
    });
    // Neck collar ring
    ell(poleX, 28, 7.4, 2.6, (x, y, nx, ny) => pick(BRASS, clamp(0.58 - nx * 0.38 - ny * 0.2, 0, 1), x, y, 0.1));
    commit(K_WOOD);

    // Front splayed claw legs with brass tips
    cap(poleX - 4, 121, 36, 144, 8.2, 6.2, (x, y, t, p) => {
      const g = Math.sin(p * 4.5 + vnoise(x * 0.18, y * 0.18) * 1.5) * 0.055;
      return pick(WOOD, clamp(0.58 - p * 0.4 + g - t * 0.06, 0, 1), x, y, 0.28);
    });
    ell(35, 146, 6.8, 4.4, (x, y, nx, ny) => pick(BRASS, clamp(0.55 - nx * 0.35 - ny * 0.35, 0, 1), x, y, 0.18));
    cap(poleX + 4, 121, 116, 144, 8.2, 6.2, (x, y, t, p) => {
      const g = Math.sin(p * 4.5 + vnoise(x * 0.18, y * 0.18) * 1.5) * 0.055;
      return pick(WOOD, clamp(0.48 - p * 0.36 + g - t * 0.1, 0, 1), x, y, 0.28);
    });
    ell(117, 146, 6.8, 4.4, (x, y, nx, ny) => pick(BRASS, clamp(0.5 - nx * 0.35 - ny * 0.35, 0, 1), x, y, 0.18));
    cap(poleX, 124, poleX, 146, 7.8, 6.2, (x, y, t, p) => pick(WOOD, clamp(0.55 - p * 0.4, 0, 1), x, y, 0.26));
    ell(poleX, 148, 7.4, 4.2, (x, y, nx, ny) => pick(BRASS, clamp(0.52 - nx * 0.35 - ny * 0.35, 0, 1), x, y, 0.18));
    commit(K_WOOD);

    // Front angled wooden pegs
    cap(poleX - 4, 59, poleX - 28, 46, 5.2, 3.8, (x, y, t, p) => pick(WOOD, clamp(0.62 - p * 0.38, 0, 1), x, y, 0.24));
    ell(poleX - 30, 45, 4.4, 4.2, (x, y, nx, ny) => pick(BRASS, clamp(0.68 - nx * 0.4 - ny * 0.4, 0, 1), x, y, 0.1));
    cap(poleX + 4, 59, poleX + 32, 46, 5.2, 3.8, (x, y, t, p) => pick(WOOD, clamp(0.56 - p * 0.38, 0, 1), x, y, 0.24));
    ell(poleX + 34, 45, 4.4, 4.2, (x, y, nx, ny) => pick(BRASS, clamp(0.62 - nx * 0.4 - ny * 0.4, 0, 1), x, y, 0.1));
    commit(K_WOOD);

    // Blue knit scarf back loop & longer swaying tail
    ell(poleX + 2, 57, 15.5, 8.2, (x, y, nx, ny) => {
      const rib = ((x + y) & 3) < 2 ? 0.06 : -0.06;
      return pick(SCARF, clamp(0.52 - nx * 0.3 - ny * 0.3 + rib, 0, 1), x, y, 0.22);
    });
    const backPts = [];
    for (let s = 0; s <= 52; s++) {
      const t = s / 52;
      const sway = Math.sin(ph - t * 2.5) * (2.5 + t * 11.5) + t * 17.5;
      backPts.push([poleX + 14 + t * 16 + sway, 57 + s * 1.16]);
    }
    drawScarfTail(backPts, 6.2, 8.8, [[0.24, 0.31], [0.58, 0.65], [0.84, 0.90]], ph, -0.06);
    commit(K_BLUE);

    // Front shorter swaying scarf tail & thick knotted wrap
    const frontPts = [];
    for (let s = 0; s <= 40; s++) {
      const t = s / 40;
      const sway = Math.sin(ph - t * 2.7 + 0.95) * (2.0 + t * 9.0) + t * 8.5;
      frontPts.push([poleX + 6 + t * 7 + sway, 60 + s * 1.12]);
    }
    drawScarfTail(frontPts, 5.8, 7.6, [[0.26, 0.34], [0.68, 0.76]], ph + 0.95, 0.06);
    ell(poleX + 9, 58, 8.8, 7.2, (x, y, nx, ny) => {
      const fold = Math.sin(nx * 5 + ny * 3) * 0.07;
      const rib = ((x - y) & 3) < 2 ? 0.05 : -0.05;
      return pick(SCARF, clamp(0.66 - nx * 0.34 - ny * 0.3 + fold + rib, 0, 1), x, y, 0.22);
    });
    commit(K_BLUE);

    // Red felt fedora hat tilted gracefully on upper-left peg
    const hx = 52 + Math.round(Math.sin(ph) * 1.5);
    const hy = 35 + Math.round(Math.cos(ph * 2) * 0.5);
    const ang = -0.34 + Math.sin(ph - 0.5) * 0.03;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = hy - 25; y <= hy + 18; y++) {
      for (let x = hx - 35; x <= hx + 35; x++) {
        const dx = x - hx, dy = y - hy;
        const rx = dx * ca + dy * sa;
        const ry = -dx * sa + dy * ca;
        const felt = (vnoise(x * 0.35, y * 0.35) - 0.5) * 0.07 + (hash2(x, y) - 0.5) * 0.04;
        // Brim
        if (ry >= -1.8 && ry <= 10.6 && (rx * rx) / 960 + ((ry - 4.0) * (ry - 4.0)) / 48 <= 1) {
          const nx = rx / 31, ny = (ry - 4.0) / 7.0;
          const under = ry > 6.2 ? -0.24 : 0;
          const edgeCurl = Math.abs(nx) > 0.8 ? 0.08 : 0;
          putL(x, y, pick(HAT, clamp(0.54 - nx * 0.24 - ny * 0.3 + under + edgeCurl + felt, 0, 1), x, y, 0.26));
        }
        // Crown & ribbon band
        const cy = ry + 8.5;
        if (cy >= -16.5 && cy <= 5.2 && (rx * rx) / 410 + (cy * cy) / 235 <= 1) {
          const nx = rx / 20.2, ny = cy / 15.2;
          if (cy >= -0.8 && cy <= 4.4) {
            const ribTex = Math.abs(cy - 1.8) > 1.8 ? -0.1 : 0.04;
            putL(x, y, pick(HAT_BAND, clamp(0.58 - nx * 0.34 + ribTex, 0, 1), x, y, 0.14));
            if (Math.abs(rx + 6) <= 4.0 && Math.abs(cy - 1.8) <= 2.2) {
              const bx = rx + 6, by = cy - 1.8;
              if (Math.abs(bx) > 1.8 || Math.abs(by) > 0.8) {
                putL(x, y, pick(BRASS, clamp(0.76 - by * 0.18, 0, 1), x, y, 0));
              }
            }
          } else {
            const dent = cy < -10.5 && Math.abs(rx) < 8.5 ? -0.2 * (1 - Math.abs(rx) / 8.5) : 0;
            const sheen = Math.exp(-Math.pow((nx + 0.34) * 2.5, 2) - Math.pow((ny + 0.42) * 2.4, 2)) * 0.2;
            putL(x, y, pick(HAT, clamp(0.64 - nx * 0.32 - ny * 0.28 + dent + sheen + felt, 0, 1), x, y, 0.25));
          }
        }
      }
    }
    commit(K_RED);

    // Subtle brass glint moving smoothly between top finial and right knob
    const g1 = (f + 6) % LOOP;
    if (g1 < 10) {
      const r = [0, 2, 4, 6, 7, 6, 4, 2, 1, 0][g1];
      const gx = poleX - 3, gy = 17;
      for (let k = -r; k <= r; k++) {
        putL(gx + k, gy, Math.abs(k) < r * 0.5 ? packHex("#ffffff") : packHex("#ffe885"));
        putL(gx, gy + k, Math.abs(k) < r * 0.5 ? packHex("#ffffff") : packHex("#ffe885"));
      }
      commit(packHex("#8a5d1c"));
    }
    const g2 = (f + 28) % LOOP;
    if (g2 < 9) {
      const r = [0, 1, 3, 5, 5, 3, 2, 1, 0][g2];
      const gx = poleX + 36, gy = 29;
      for (let k = -r; k <= r; k++) {
        putL(gx + k, gy, Math.abs(k) < r * 0.5 ? packHex("#ffffff") : packHex("#ffe885"));
        putL(gx, gy + k, Math.abs(k) < r * 0.5 ? packHex("#ffffff") : packHex("#ffe885"));
      }
      commit(packHex("#8a5d1c"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_coat_rack_hi;
},
function(){
const app_electric_steamer_hi = (() => {
  // 電気蒸し器　12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#24293d");
  const K_STEAM = packHex("#85a0c2");
  const WHITE = makeRamp(["#6d7b96", "#95a4bd", "#bcc9dc", "#dce5f1", "#f1f5fb", "#ffffff"]);
  const GLASS = makeRamp(["#497b9e", "#6da4c4", "#98c8e2", "#c3e4f5", "#e2f4fd", "#f7fdff"]);
  const TEAL = makeRamp(["#154c54", "#1f7275", "#32a39e", "#5cd0c2", "#9bf0df", "#dbfff6"]);
  const FOOT = makeRamp(["#1d2130", "#33394c", "#505a73"]);
  const STEEL = makeRamp(["#4e596e", "#76849d", "#a6b5cc", "#d6e2f0", "#ffffff"]);
  const BROCCOLI = makeRamp(["#25542c", "#3b7d39", "#5ba846", "#88cf5f", "#baf08c"]);
  const BUN = makeRamp(["#a69276", "#c9b595", "#e6d6b8", "#f7edd7", "#fffaf0"]);
  const CARROT = makeRamp(["#963515", "#c8561e", "#ee7e2c", "#ffaa48", "#ffd47e"]);
  const STEAM = makeRamp(["#d2e2f4", "#e8f2fc", "#f6fbff", "#ffffff"]);
  const LED = makeRamp(["#8c2414", "#d94f1c", "#ff8e30", "#ffd266", "#fff8c4"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function drawFoodBun(cx, cy, rx, ry, tintRamp) {
    ell(cx, cy, rx, ry, (x, y, nx, ny) => {
      const pleat = Math.atan2(ny + 0.25, nx);
      const pinch = Math.sin(pleat * 7) * 0.08 * Math.exp(-Math.hypot(nx, ny + 0.2) * 1.4);
      const l = clamp(0.68 - nx * 0.26 - ny * 0.34 + pinch + (hash2(x, y) - 0.5) * 0.05, 0, 1);
      return pick(tintRamp, l, x, y, 0.22);
    });
  }

  function drawTier(cx, yTop, h, rx, ry, tierIdx, f) {
    const ph = (f / LOOP) * Math.PI * 2;
    // White contoured ear handles
    ell(cx - rx - 5, yTop + 10, 8.2, 5.2, (x, y, nx, ny) => pick(WHITE, clamp(0.72 - nx * 0.24 - ny * 0.32, 0, 1), x, y, 0.2));
    ell(cx + rx + 5, yTop + 10, 8.2, 5.2, (x, y, nx, ny) => pick(WHITE, clamp(0.48 - nx * 0.28 - ny * 0.32, 0, 1), x, y, 0.2));
    commit(K_BODY);

    // Clear polycarbonate cylindrical tray
    for (let y = yTop; y <= yTop + h; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1) continue;
        const arcOff = Math.round(Math.sqrt(1 - nx * nx) * ry);
        if (y < yTop + 3 && y < yTop + 3 - arcOff) continue;
        if (y > yTop + h - 9 && y > yTop + h - 9 + arcOff) continue;
        const relY = (y - yTop) / h;
        const rib = (Math.abs(nx - 0.22) < 0.03 || Math.abs(nx + 0.22) < 0.03) ? 0.06 : 0;
        const edgeRim = Math.abs(nx) > 0.88 ? -0.14 : 0;
        const l = clamp(0.56 - nx * 0.28 - relY * 0.14 + rib + edgeRim, 0, 1);
        putL(x, y, pick(GLASS, l, x, y, 0.24));
      }
    }

    // Delicious steamed veggies and pleated buns visible inside
    if (tierIdx === 0) {
      for (const [ox, oy, rr] of [[-23, -10, 7.5], [-16, -15, 7.0], [-10, -9, 6.5]]) {
        ell(cx + ox, yTop + h + oy, rr, rr * 0.72, (x, y, nx, ny) => {
          const bump = (hash2(x >> 1, y >> 1) - 0.5) * 0.18;
          return pick(BROCCOLI, clamp(0.62 - nx * 0.25 - ny * 0.35 + bump, 0, 1), x, y, 0.28);
        });
      }
      drawFoodBun(cx + 12, yTop + h - 12, 13.5, 8.6, BUN);
      drawFoodBun(cx + 26, yTop + h - 10, 9.5, 6.4, BUN);
    } else {
      drawFoodBun(cx - 17, yTop + h - 12, 13.0, 8.4, BUN);
      drawFoodBun(cx - 4, yTop + h - 14, 11.2, 7.6, BUN);
      for (const [ox, oy] of [[16, -11], [25, -9]]) {
        ell(cx + ox, yTop + h + oy, 9.2, 5.8, (x, y, nx, ny) => {
          const d = Math.hypot(nx, ny);
          const ring = d < 0.42 ? 0.18 : 0;
          return pick(CARROT, clamp(0.64 - nx * 0.2 - ny * 0.3 + ring, 0, 1), x, y, 0.2);
        });
      }
    }

    // Subtle internal condensing steam clouds rising inside the glass
    for (let i = 0; i < 6; i++) {
      const cycle = ((f / LOOP) * 1.0 + i / 6 + tierIdx * 0.19) % 1;
      const sy = yTop + h - 6 - cycle * (h - 7);
      const sx = cx + Math.sin(ph + i * 2.1 + tierIdx) * 26;
      const rr = (6.5 + Math.sin(cycle * Math.PI) * 5.5);
      ell(sx, sy, rr, rr * 0.58, (x, y, nx, ny) => {
        if (Math.abs(x - cx) > rx - 3 || y < yTop + 4 || y > yTop + h - 6) return 0;
        const d = Math.hypot(nx, ny);
        if ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < d * 0.92) return 0;
        return pick(STEAM, clamp(0.75 - ny * 0.25, 0, 1), x, y, 0);
      });
    }

    // White tray collar rims top & bottom + crisp vertical glass reflection bars
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx;
      if (Math.abs(nx) > 1) continue;
      const arcOff = Math.round(Math.sqrt(1 - nx * nx) * ry * 0.72);
      for (let d = -4; d <= 1; d++) {
        putL(x, yTop + arcOff + d, pick(WHITE, clamp(0.76 - nx * 0.28 - d * 0.08, 0, 1), x, yTop + d, 0.12));
      }
      if ((nx > -0.78 && nx < -0.58) || (nx > -0.49 && nx < -0.44)) {
        for (let yy = yTop + arcOff + 4; yy < yTop + h - 9 + arcOff; yy++) {
          if (yy >= yTop + h - 8) continue;
          putL(x, yy, GLASS[5]);
        }
      }
      if (nx > 0.68 && nx < 0.76) {
        for (let yy = yTop + arcOff + 5; yy < yTop + h - 10; yy++) {
          putL(x, yy, GLASS[4]);
        }
      }
    }
    commit(K_BODY);
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const cx = 82;

    // Grounded dark rubber feet
    ell(cx - 32, 144, 10.5, 4.8, (x, y, nx, ny) => pick(FOOT, clamp(0.55 - nx * 0.2 - ny * 0.45, 0, 1), x, y, 0.18));
    ell(cx + 32, 144, 10.5, 4.8, (x, y, nx, ny) => pick(FOOT, clamp(0.42 - nx * 0.25 - ny * 0.45, 0, 1), x, y, 0.18));
    commit(K_BODY);

    // Lower pearl-white base unit
    for (let y = 107; y <= 143; y++) {
      const t = (y - 107) / 36;
      const rx = 46 + t * 5.8;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1) continue;
        const bOff = Math.round(Math.sqrt(1 - nx * nx) * 9.5);
        if (y > 134 && y > 134 + bOff) continue;
        const sheen = (nx > -0.64 && nx < -0.34) ? 0.16 : 0;
        const bounce = nx > 0.68 ? (nx - 0.68) * 0.32 : 0;
        const botAO = t > 0.85 ? -0.18 * ((t - 0.85) / 0.15) : 0;
        putL(x, y, pick(WHITE, clamp(0.64 - nx * 0.34 - t * 0.14 + sheen + bounce + botAO, 0, 1), x, y, 0.24));
      }
    }
    // Signature turquoise accent collar band
    for (let x = cx - 47; x <= cx + 47; x++) {
      const nx = (x - cx) / 47;
      const off = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 8.2);
      for (let d = 0; d < 5; d++) {
        putL(x, 108 + off + d, pick(TEAL, clamp(0.72 - nx * 0.26 - d * 0.11, 0, 1), x, 108 + d, 0.14));
      }
    }
    // Front timer rotary dial with metallic face
    ell(cx - 18, 128, 9.6, 8.8, (x, y, nx, ny) => pick(WHITE, clamp(0.62 - nx * 0.36 - ny * 0.32, 0, 1), x, y, 0.15));
    ell(cx - 18, 128, 6.2, 5.6, (x, y, nx, ny) => pick(STEEL, clamp(0.66 - nx * 0.38 - ny * 0.34, 0, 1), x, y, 0.15));
    for (let k = -4; k <= 0; k++) putL(cx - 18, 128 + k, K_BODY);
    // Subtle ventilation louver slots
    for (let s = -4; s <= 4; s += 4) {
      for (let yy = 126; yy <= 132; yy++) putL(cx + 2 + s, yy, WHITE[0]);
      for (let yy = 126; yy <= 132; yy++) putL(cx + 3 + s, yy, WHITE[4]);
    }
    // Glowing amber pilot LED indicator
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    ell(cx + 19, 128, 4.8, 4.4, (x, y, nx, ny) => pick(LED, clamp(0.68 + glow * 0.28 - Math.hypot(nx, ny) * 0.38, 0, 1), x, y, 0.1));
    putL(cx + 18, 126, LED[4]); putL(cx + 19, 126, LED[4]);
    commit(K_BODY);

    // Lower & Upper clear steamer tiers
    drawTier(cx, 79, 29, 44.5, 9.4, 0, f);
    drawTier(cx, 52, 29, 44.5, 9.4, 1, f);

    // Domed glass lid with subtle steam-pressure rattle
    const rattle = (f % 12 === 0 || f % 12 === 6) ? -2 : (f % 12 === 1 ? -1 : 0);
    const ly = 51 + rattle;
    for (let y = ly - 16; y <= ly + 5; y++) {
      const v = clamp((ly + 3 - y) / 19, 0, 1);
      const rx = 44.5 * Math.sqrt(1 - v * v * 0.54);
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx || 1);
        const arc = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 6.0);
        if (y > ly - 2 && y > ly - 2 + arc) continue;
        const spec = (nx > -0.62 && nx < -0.26) ? 0.28 : 0;
        const rim = (y >= ly - 3 + arc && y <= ly + arc) ? 0.15 : 0;
        putL(x, y, pick(GLASS, clamp(0.66 - nx * 0.24 - v * 0.08 + spec + rim, 0, 1), x, y, 0.18));
      }
    }
    // Lid vent holes
    ell(cx - 22, ly - 9, 2.4, 1.5, () => K_BODY);
    ell(cx + 22, ly - 9, 2.4, 1.5, () => K_BODY);
    // Oval pearl-white top handle knob
    ell(cx, ly - 17, 13.0, 6.2, (x, y, nx, ny) => pick(WHITE, clamp(0.76 - nx * 0.28 - ny * 0.34, 0, 1), x, y, 0.16));
    ell(cx - 4, ly - 19, 5.2, 1.8, () => WHITE[5]);
    commit(K_BODY);

    // Rising billowing opaque white steam plumes from vents
    for (let i = 0; i < 3; i++) {
      const bx = cx - 22 + i * 22;
      for (let k = 0; k < 22; k++) {
        const life = ((k / 22) + (f / LOOP) * 2 + i * 0.33) % 1;
        const sy = 40 - life * 26;
        if (sy < 14) continue;
        const drift = Math.sin(life * 5.0 + i * 2.1 - ph) * (2.5 + life * 4.5);
        const sx = bx + drift;
        const rr = life < 0.25 ? 2.5 + life * 10 : life < 0.72 ? 5.0 : Math.max(1.8, 5.0 * (1 - (life - 0.72) / 0.32));
        ell(sx, sy, rr, rr * 0.8, (x, y, nx, ny) => {
          return pick(STEAM, clamp(0.78 - ny * 0.44 - nx * 0.16, 0, 1), x, y, 0.18);
        });
      }
    }
    commit(K_STEAM);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_electric_steamer_hi;
},
function(){
const app_panel_heater_hi = (() => {
  // パネルヒーター　12fps・36コマ
  const N = 164;
  const LOOP = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#24283b");
  const K_HEAT = packHex("#b85a20");
  const BODY = makeRamp(["#6e7c96", "#95a4bd", "#bcc9dc", "#dce5f1", "#f0f5fb", "#ffffff"]);
  const WARM_BODY = makeRamp(["#bfa194", "#dec0ac", "#f4d9be", "#ffebd0", "#fff7e8"]);
  const SIDE = makeRamp(["#49556c", "#66748f", "#8796b0", "#a8b7cc"]);
  const SLIT = makeRamp(["#361414", "#732312", "#bd4416", "#f27a22", "#ffb83c", "#ffe684", "#fffad0"]);
  const HEAT = makeRamp(["#cf4814", "#f0761e", "#ffab38", "#ffd868", "#fff3b8", "#fffbe0"]);
  const DARK = makeRamp(["#1f2533", "#364054", "#556178"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, L2 = len * len;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.35) * (w + 0.35)) {
          const p = (ex * (-dy) + ey * dx) / (len * (w || 1));
          putL(x, y, fn(x, y, t, p));
        }
      }
    }
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    // Rising soft orange-amber convection heat waves
    for (let i = 0; i < 4; i++) {
      const bx = 44 + i * 21;
      for (let k = 0; k < 28; k++) {
        const t = k / 27;
        const y = 55 - t * 38;
        if (y < 14) continue;
        const wave = Math.sin(t * 5.2 - ph * 2 + i * 1.55) * (2.6 + t * 3.4);
        const x = bx + wave;
        const r = Math.max(1.4, (3.8 - t * 2.2) * (0.9 + glow * 0.16));
        ell(x, y, r, r * 0.9, (px, py, nx, ny) => {
          const d = Math.hypot(nx, ny);
          const ht = clamp(0.88 - t * 0.56 + (1 - d) * 0.18 + (glow - 0.5) * 0.18, 0, 1);
          return pick(HEAT, ht, px, py, 0.22);
        });
      }
    }
    commit(K_HEAT);

    // Sturdy angled A-frame white feet & rubber pads
    for (const fx of [43, 108]) {
      cap(fx, 132, fx - 12, 143, 4.8, 4.2, (x, y, t, p) => pick(BODY, clamp(0.62 - p * 0.28 - t * 0.18, 0, 1), x, y, 0.18));
      cap(fx, 132, fx + 12, 143, 4.8, 4.2, (x, y, t, p) => pick(BODY, clamp(0.46 - p * 0.25 - t * 0.18, 0, 1), x, y, 0.18));
      ell(fx - 12, 145, 5.6, 3.6, (x, y, nx, ny) => pick(DARK, clamp(0.55 - ny * 0.45, 0, 1), x, y, 0.16));
      ell(fx + 12, 145, 5.6, 3.6, (x, y, nx, ny) => pick(DARK, clamp(0.42 - ny * 0.45, 0, 1), x, y, 0.16));
    }
    commit(K_BODY);

    // Slim 3D right side depth panel
    for (let y = 57; y <= 134; y++) {
      const t = (y - 57) / 77;
      for (let x = 123; x <= 140; x++) {
        const sx = (x - 123) / 17;
        const roundTop = (y < 62 && sx > 0.65 && (62 - y) > (1 - sx) * 14);
        const roundBot = (y > 129 && sx > 0.65 && (y - 129) > (1 - sx) * 14);
        if (roundTop || roundBot) continue;
        const seam = x === 124 ? -0.18 : 0;
        putL(x, y, pick(SIDE, clamp(0.76 - sx * 0.46 - t * 0.18 + seam, 0, 1), x, y, 0.24));
      }
    }
    // Side rotary thermostat dial
    ell(132, 81, 4.4, 5.2, (x, y, nx, ny) => pick(DARK, clamp(0.62 - nx * 0.38 - ny * 0.34, 0, 1), x, y, 0.15));
    putL(131, 79, BODY[4]); putL(132, 79, BODY[5]);
    // Side glowing status LED
    ell(132, 101, 2.2, 2.6, (x, y, nx, ny) => pick(SLIT, clamp(0.65 + glow * 0.3 - Math.hypot(nx, ny) * 0.25, 0, 1), x, y, 0.1));
    commit(K_BODY);

    // Main rounded front white powder-coated panel
    for (let y = 56; y <= 134; y++) {
      const t = (y - 56) / 78;
      for (let x = 24; x <= 123; x++) {
        const nx = (x - 24) / 99;
        // Rounded corners
        const dxL = x - 29, dxR = x - 118, dyT = y - 61, dyB = y - 129;
        if ((x < 29 && y < 61 && Math.hypot(dxL, dyT) > 5.2) ||
            (x > 118 && y < 61 && Math.hypot(dxR, dyT) > 5.2) ||
            (x < 29 && y > 129 && Math.hypot(dxL, dyB) > 5.2) ||
            (x > 118 && y > 129 && Math.hypot(dxR, dyB) > 5.2)) continue;
        const grain = (hash2(x, y) - 0.5) * 0.035;
        const sheen = (nx > 0.06 && nx < 0.22) ? 0.12 : 0;
        const warmFactor = y < 95 && x > 30 && x < 117
          ? clamp((1 - (y - 56) / 38) * (0.36 + glow * 0.25) * Math.sin(clamp((x - 30) / 87, 0, 1) * Math.PI), 0, 1)
          : 0;
        const baseL = clamp(0.76 - nx * 0.28 - t * 0.22 + sheen + grain, 0, 1);
        if (warmFactor > 0.14 && (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < warmFactor * 1.45) {
          putL(x, y, pick(WARM_BODY, clamp(baseL + 0.08, 0, 1), x, y, 0.2));
        } else {
          putL(x, y, pick(BODY, baseL, x, y, 0.24));
        }
      }
    }
    // Crisp top bevel highlight line
    for (let x = 29; x <= 118; x++) {
      putL(x, 56, BODY[5]);
      putL(x, 57, BODY[5]);
    }
    // Four glowing horizontal recessed heat louvers
    for (let row = 0; row < 4; row++) {
      const sy = 64 + row * 7;
      for (let x = 35; x <= 112; x++) {
        // Two structural divider bridges
        if (Math.abs(x - 60) <= 1 || Math.abs(x - 87) <= 1) continue;
        const centerGlow = Math.sin(((x - 35) / 77) * Math.PI);
        const hVal = clamp((0.36 + (1 - row / 4) * 0.36 + glow * 0.18) * (0.65 + centerGlow * 0.38), 0, 1);
        putL(x, sy, pick(SLIT, hVal, x, sy, 0.16));
        putL(x, sy + 1, pick(SLIT, clamp(hVal * 0.85, 0, 1), x, sy + 1, 0.14));
        putL(x, sy + 2, SLIT[1]);
        putL(x, sy + 3, SLIT[0]);
      }
    }
    // Lower decorative horizontal molding line & subtle shadow
    for (let x = 33; x <= 114; x++) {
      putL(x, 121, BODY[1]);
      putL(x, 122, BODY[4]);
    }
    // Crisp front amber indicator dot
    ell(36, 113, 2.4, 2.4, (x, y, nx, ny) => pick(SLIT, clamp(0.72 + glow * 0.25 - Math.hypot(nx, ny) * 0.3, 0, 1), x, y, 0));
    commit(K_BODY);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_panel_heater_hi;
},
function(){
const app_fridge_two_door_hi = (() => {
  // 二ドア冷蔵庫　12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#20293d");
  const K_HEART = packHex("#541022");
  const K_STAR = packHex("#6b3c0b");
  const K_FROST = packHex("#3e7ea8");
  const STEEL = makeRamp(["#5d728c", "#7d93ad", "#9eb4cb", "#bfd2e4", "#d9e6f2", "#eef5fc", "#ffffff"]);
  const SIDE = makeRamp(["#394960", "#4d6078", "#657b94", "#7e95ae"]);
  const TRIM = makeRamp(["#222c3d", "#3d4d63", "#647a94", "#9bb0c7", "#d0dfee", "#f5faff"]);
  const HEART = makeRamp(["#5e1222", "#9e1c30", "#d43242", "#f55a60", "#ff9696", "#ffdede"]);
  const STAR = makeRamp(["#8c500e", "#c88218", "#f0b428", "#ffdc58", "#fff6b0"]);
  const FOOT = makeRamp(["#1a1f2e", "#2d3548", "#475269"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function drawFrost(cx, cy, r) {
    const ri = Math.round(r);
    if (ri < 2) return;
    const white = packHex("#ffffff"), ice = packHex("#a8e4ff"), sky = packHex("#72c8f5");
    for (let k = -ri; k <= ri; k++) {
      putL(cx + k, cy, Math.abs(k) > ri * 0.65 ? sky : Math.abs(k) > ri * 0.35 ? ice : white);
      putL(cx, cy + k, Math.abs(k) > ri * 0.65 ? sky : Math.abs(k) > ri * 0.35 ? ice : white);
    }
    const dMax = Math.floor(ri * 0.58);
    for (let k = -dMax; k <= dMax; k++) {
      if (k === 0) continue;
      putL(cx + k, cy + k, Math.abs(k) > dMax * 0.6 ? sky : ice);
      putL(cx + k, cy - k, Math.abs(k) > dMax * 0.6 ? sky : ice);
    }
    putL(cx, cy, white);
    commit(K_FROST);
  }

  function drawHandle(x, y0, y1) {
    for (let y = y0; y <= y1; y++) {
      const cap = (y <= y0 + 2 || y >= y1 - 2) ? -0.35 : 0;
      putL(x - 1, y, pick(TRIM, clamp(0.65 + cap, 0, 1), x - 1, y, 0));
      putL(x, y, pick(TRIM, clamp(0.88 + cap, 0, 1), x, y, 0));
      putL(x + 1, y, pick(TRIM, clamp(0.95 + cap, 0, 1), x + 1, y, 0));
      putL(x + 2, y, pick(TRIM, clamp(0.45 + cap, 0, 1), x + 2, y, 0));
      putL(x + 3, y, TRIM[0]);
      putL(x + 4, y, SIDE[0]);
    }
  }

  function renderFrame(f) {
    const sweep = (f / LOOP) * 265 - 65;

    // Grounded rubber leveling feet
    for (const fx of [46, 96, 118]) {
      ell(fx, 145, 6.6, 4.4, (x, y, nx, ny) => pick(FOOT, clamp(0.55 - ny * 0.45, 0, 1), x, y, 0.14));
    }
    commit(K_BODY);

    // 3/4 perspective right side steel panel
    for (let y = 18; y <= 143; y++) {
      for (let x = 102; x <= 125; x++) {
        const sx = (x - 102) / 23;
        const topEdge = 18 + Math.round(sx * 8);
        const botEdge = 139 + Math.round(sx * 3);
        if (y < topEdge || y > botEdge) continue;
        const brush = (hash2(x >> 2, y) - 0.5) * 0.04;
        const doorSeam = x < 105 ? -0.22 : 0;
        putL(x, y, pick(SIDE, clamp(0.72 - sx * 0.46 - (y - 18) / 128 * 0.18 + brush + doorSeam, 0, 1), x, y, 0.2));
      }
    }
    commit(K_BODY);

    // Front brushed stainless-white two doors
    for (let y = 18; y <= 142; y++) {
      const isGap = y >= 84 && y <= 88;
      for (let x = 39; x <= 102; x++) {
        const nx = (x - 39) / 63;
        const ny = (y - 18) / 124;
        if ((x === 39 || x === 102) && (y === 18 || y === 142)) continue;
        if (isGap) {
          putL(x, y, y === 84 || y === 88 ? TRIM[1] : TRIM[0]);
          continue;
        }
        const brush = (hash2(x >> 3, y) - 0.5) * 0.055;
        const topHL = (y <= 20 || y === 89 || y === 90) ? 0.2 : 0;
        const sideHL = (x >= 41 && x <= 46) ? 0.14 : 0;
        const sideAO = x >= 98 ? -(x - 97) * 0.06 : 0;
        const lowerTint = y > 88 ? -0.04 : 0;
        const base = clamp(0.72 - nx * 0.34 - ny * 0.16 + brush + topHL + sideHL + sideAO + lowerTint, 0, 1);

        const diag = (x + y * 0.55) - (36 + sweep);
        if (diag > 0 && diag < 14.0 && y > 20 && y < 140) {
          putL(x, y, diag > 3.5 && diag < 8.5 ? STEEL[6] : STEEL[5]);
        } else {
          putL(x, y, pick(STEEL, base, x, y, 0.22));
        }
      }
    }
    // Recessed sculpted door handles
    drawHandle(90, 44, 73);
    drawHandle(90, 99, 126);
    // Subtle corner hinge cap on top right
    for (let x = 94; x <= 101; x++) for (let y = 18; y <= 21; y++) putL(x, y, TRIM[2]);
    putL(95, 19, TRIM[4]); putL(96, 19, TRIM[4]);
    commit(K_BODY);

    // Glossy red heart magnet on upper fridge door
    const hx = 62, hy = 52;
    for (let y = hy - 9; y <= hy + 11; y++) {
      for (let x = hx - 11; x <= hx + 11; x++) {
        const u = (x - hx) / 8.8;
        const v = -(y - hy) / 8.8 + 0.1;
        const eq = Math.pow(u * u + v * v - 1, 3) - u * u * v * v * v;
        if (eq <= 0) {
          const sp = Math.hypot(u + 0.48, v - 0.42) < 0.26 ? 0.26 : 0;
          putL(x, y, pick(HEART, clamp(0.62 - u * 0.28 + v * 0.34 + sp, 0, 1), x, y, 0.16));
        }
      }
    }
    commit(K_HEART);

    // Cute plump golden star magnet on upper fridge door
    const sx = 75, sy = 71;
    for (let y = sy - 9; y <= sy + 9; y++) {
      for (let x = sx - 9; x <= sx + 9; x++) {
        const dx = x - sx, dy = y - sy;
        const ang = Math.atan2(dy, dx) + Math.PI * 0.5;
        const r = Math.hypot(dx, dy);
        const mod = ((ang % (Math.PI * 0.4)) + Math.PI * 0.4) % (Math.PI * 0.4);
        const edge = 3.8 + 5.1 * Math.pow(Math.abs(Math.cos(mod * 2.5)), 1.6);
        if (r <= edge) {
          const sp = Math.hypot(dx + 1.8, dy + 1.8) < 2.0 ? 0.25 : 0;
          putL(x, y, pick(STAR, clamp(0.72 - dx * 0.045 - dy * 0.045 + sp, 0, 1), x, y, 0.14));
        }
      }
    }
    commit(K_STAR);

    // Twinkling icy cold-air frost stars
    const t1 = (f + 4) % LOOP;
    if (t1 < 14) drawFrost(25, 42, [0, 2, 4, 7, 9, 10, 9, 8, 6, 4, 3, 2, 1, 0][t1]);
    const t2 = (f + 22) % LOOP;
    if (t2 < 12) drawFrost(135, 92, [0, 2, 5, 8, 9, 8, 6, 4, 3, 2, 1, 0][t2]);
    const t3 = (f + 36) % LOOP;
    if (t3 < 10) drawFrost(56, 114, [0, 2, 4, 6, 6, 5, 4, 2, 1, 0][t3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_fridge_two_door_hi;
},
function(){
const app_washing_machine_hi = (() => {
  // ドラム式洗濯機　12fps・36コマ
  const N = 164;
  const LOOP = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#1f2536");
  const WHITE = makeRamp(["#6d7c96", "#94a4bd", "#bcc9dc", "#dce5f1", "#f0f5fb", "#ffffff"]);
  const SIDE = makeRamp(["#49556e", "#66758f", "#8494ad", "#a4b3c8"]);
  const CHROME = makeRamp(["#2b3446", "#4d5c73", "#7c8ea6", "#b2c3d6", "#dce8f4", "#ffffff"]);
  const DRUM_DARK = makeRamp(["#11223c", "#1b3458", "#274a75", "#366292"]);
  const WATER = makeRamp(["#1b4c7a", "#2672a8", "#3ea0d4", "#76c9ee", "#bdedff", "#effbff"]);
  const CORAL = makeRamp(["#7a1c28", "#b52d3a", "#e64e52", "#ff8478", "#ffc2b8"]);
  const YELLOW = makeRamp(["#8c5a10", "#c98b1c", "#f2ba30", "#ffe064", "#fff4b0"]);
  const MINT = makeRamp(["#16594e", "#248772", "#42ba96", "#7be0bc", "#c2f7e2"]);
  const FOOT = makeRamp(["#1a1f2e", "#2e364a", "#47526b"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = fn(x, y, nx, ny);
          if (c) putL(x, y, c);
        }
      }
    }
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const jx = (f % 12 === 2) ? 1 : (f % 12 === 8 ? -1 : 0);
    const jy = (f % 6 === 0 || f % 6 === 3) ? 1 : 0;
    const ox = jx, oy = jy;

    // Grounded rubber feet
    for (const fx of [40, 108, 129]) {
      ell(fx + ox, 144, 7.2, 4.6, (x, y, nx, ny) => pick(FOOT, clamp(0.55 - ny * 0.45, 0, 1), x, y, 0.14));
    }
    commit(K_BODY);

    // 3D Right side brushed panel
    for (let y = 21 + oy; y <= 141 + oy; y++) {
      for (let x = 118 + ox; x <= 140 + ox; x++) {
        const sx = (x - (118 + ox)) / 22;
        const topOff = Math.round(sx * 7.5);
        if (y < 21 + oy + topOff || y > 136 + oy + topOff) continue;
        const grain = (hash2(x >> 2, y) - 0.5) * 0.04;
        const seam = x < 121 + ox ? -0.2 : 0;
        putL(x, y, pick(SIDE, clamp(0.74 - sx * 0.46 - (y - 21) / 120 * 0.18 + grain + seam, 0, 1), x, y, 0.2));
      }
    }
    commit(K_BODY);

    // Front pearl-white enamel cabinet
    for (let y = 20 + oy; y <= 142 + oy; y++) {
      for (let x = 26 + ox; x <= 118 + ox; x++) {
        const dxL = x - (29 + ox), dxR = x - (115 + ox), dyT = y - (23 + oy), dyB = y - (139 + oy);
        if ((x < 29 + ox && y < 23 + oy && Math.hypot(dxL, dyT) > 3.2) ||
            (x > 115 + ox && y < 23 + oy && Math.hypot(dxR, dyT) > 3.2) ||
            (x < 29 + ox && y > 139 + oy && Math.hypot(dxL, dyB) > 3.2) ||
            (x > 115 + ox && y > 139 + oy && Math.hypot(dxR, dyB) > 3.2)) continue;
        const nx = (x - (26 + ox)) / 92;
        const ny = (y - (20 + oy)) / 122;
        const isSeam = y === 48 + oy || y === 49 + oy;
        if (isSeam) {
          putL(x, y, y === 48 + oy ? SIDE[0] : SIDE[2]);
          continue;
        }
        const topHL = (y <= 22 + oy || y === 50 + oy || y === 51 + oy) ? 0.18 : 0;
        const leftSpec = (nx > 0.04 && nx < 0.2) ? 0.12 : 0;
        const botAO = ny > 0.88 ? -(ny - 0.88) * 1.1 : 0;
        const tex = (hash2(x, y) - 0.5) * 0.03;
        putL(x, y, pick(WHITE, clamp(0.72 - nx * 0.28 - ny * 0.18 + topHL + leftSpec + botAO + tex, 0, 1), x, y, 0.22));
      }
    }

    // Soap dispenser drawer recess (no text)
    for (let y = 27 + oy; y <= 43 + oy; y++) {
      for (let x = 33 + ox; x <= 57 + ox; x++) {
        const edge = x === 33 + ox || x === 57 + ox || y === 27 + oy || y === 43 + oy;
        if (edge) putL(x, y, SIDE[1]);
        else if (y >= 34 + oy && y <= 36 + oy) putL(x, y, y === 35 + oy ? SIDE[0] : WATER[3]);
        else putL(x, y, pick(WHITE, clamp(y < 34 + oy ? 0.86 : 0.62, 0, 1), x, y, 0.1));
      }
    }

    // Rotary program selector dial with subtle perimeter ticks
    const dxC = 72 + ox, dyC = 35 + oy;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      putL(dxC + Math.cos(a) * 11.5, dyC + Math.sin(a) * 11.5, SIDE[0]);
    }
    ell(dxC, dyC, 9.0, 8.6, (x, y, nx, ny) => pick(CHROME, clamp(0.68 - nx * 0.36 - ny * 0.36, 0, 1), x, y, 0.16));
    ell(dxC, dyC, 5.4, 5.2, (x, y, nx, ny) => pick(WHITE, clamp(0.76 - nx * 0.28 - ny * 0.3, 0, 1), x, y, 0.12));
    for (let k = -4; k <= 0; k++) putL(dxC, dyC + k, K_BODY);

    // Status LED indicators & soft-touch buttons
    const onBlink = (f % 18) < 9;
    ell(93 + ox, 35 + oy, 3.8, 3.6, (x, y, nx, ny) => pick(makeRamp(onBlink ? ["#185e4e", "#38c9a0", "#a6ffde", "#ffffff"] : ["#1c4740", "#2f7d6e", "#63b8a2", "#b8ede0"]), clamp(0.68 - Math.hypot(nx, ny) * 0.45, 0, 1), x, y, 0));
    putL(92 + ox, 33 + oy, WHITE[5]);
    ell(105 + ox, 35 + oy, 3.8, 3.6, (x, y, nx, ny) => pick(WATER, clamp(0.72 - Math.hypot(nx, ny) * 0.45, 0, 1), x, y, 0));
    putL(104 + ox, 33 + oy, WHITE[5]);

    // Bottom drainage service door seam
    for (let x = 35 + ox; x <= 109 + ox; x++) {
      putL(x, 130 + oy, SIDE[1]);
      putL(x, 131 + oy, WHITE[5]);
    }
    for (let y = 132 + oy; y <= 139 + oy; y++) {
      putL(93 + ox, y, SIDE[1]);
      putL(108 + ox, y, SIDE[1]);
    }
    commit(K_BODY);

    // Sculpted chrome porthole bezel & tumbling interior drum
    const cx = 72 + ox, cy = 91 + oy;
    ell(cx, cy, 35.5, 34.8, (x, y, nx, ny) => {
      const d = Math.hypot(nx, ny);
      const bevel = d > 0.86 ? -0.18 : d < 0.78 ? -0.12 : 0.16;
      const spec = (nx < -0.1 && ny < -0.1 && d > 0.74 && d < 0.92) ? 0.2 : 0;
      return pick(CHROME, clamp(0.56 - nx * 0.36 - ny * 0.34 + bevel + spec, 0, 1), x, y, 0.2);
    });
    // Left hinge block & right recessed handle latch
    ell(cx - 31, cy, 5.8, 9.6, (x, y, nx, ny) => pick(CHROME, clamp(0.42 - ny * 0.32 - nx * 0.2, 0, 1), x, y, 0.16));
    ell(cx + 30, cy, 5.8, 10.6, (x, y, nx, ny) => pick(CHROME, clamp(0.76 - nx * 0.35 - ny * 0.18, 0, 1), x, y, 0.14));

    // Inner dark rubber gasket ring
    ell(cx, cy, 27.6, 27.2, (x, y, nx, ny) => pick(FOOT, clamp(0.32 - nx * 0.18 - ny * 0.18, 0, 1), x, y, 0.1));

    // Tumbling water & perforated steel drum wall
    const R = 25.0;
    ell(cx, cy, R, R - 0.3, (x, y, nx, ny) => {
      const r = Math.hypot(nx, ny);
      const ang = Math.atan2(ny, nx);
      const swirl = Math.sin(ang * 3 - ph * 2 + r * 4.2) * 0.16;
      const waveY = ny + Math.sin(nx * 2.8 + ph * 2) * 0.14;
      if (waveY < -0.22) {
        const hole = ((Math.round(nx * 9) + Math.round(ny * 9)) & 1) === 0 && Math.abs((nx * 9) % 1) < 0.28 && Math.abs((ny * 9) % 1) < 0.28 ? -0.18 : 0;
        return pick(DRUM_DARK, clamp(0.54 - ny * 0.3 + hole, 0, 1), x, y, 0.18);
      }
      return pick(WATER, clamp(0.46 - ny * 0.22 + swirl, 0, 1), x, y, 0.24);
    });

    // Colorful tumbling clothes with soft wet fabric folds
    const garments = [
      { ang: ph, dist: 12.2, rx: 10.2, ry: 7.4, ramp: CORAL },
      { ang: ph + 2.094, dist: 12.6, rx: 9.6, ry: 6.8, ramp: YELLOW },
      { ang: ph + 4.188, dist: 11.8, rx: 9.4, ry: 7.1, ramp: MINT }
    ];
    for (const g of garments) {
      const gx = cx + Math.cos(g.ang) * g.dist;
      const gy = cy + Math.sin(g.ang) * g.dist;
      ell(gx, gy, g.rx, g.ry, (x, y, nx, ny) => {
        if (Math.hypot(x - cx, y - cy) > R - 0.8) return 0;
        const fold = Math.sin(nx * 4.2 + ny * 2.5 - g.ang * 2) * 0.16;
        const wetEdge = Math.hypot(nx, ny) > 0.82 ? -0.18 : 0;
        return pick(g.ramp, clamp(0.62 - nx * 0.26 - ny * 0.3 + fold + wetEdge, 0, 1), x, y, 0.2);
      });
    }

    // Frothy swirling white soap suds bubbles inside drum
    for (let i = 0; i < 11; i++) {
      const ba = ph + i * 0.57;
      const br = 6.5 + (i % 4) * 4.8;
      const bx = cx + Math.cos(ba) * br;
      const by = cy + Math.sin(ba) * br;
      const rad = i % 3 === 0 ? 5.2 : (i % 2 === 0 ? 3.8 : 2.6);
      ell(bx, by, rad, rad * 0.88, (x, y, nx, ny) => {
        if (Math.hypot(x - cx, y - cy) > R - 1.0) return 0;
        const d = Math.hypot(nx, ny);
        if (d > 0.72) return ny > 0.1 ? WATER[4] : WATER[5];
        return d < 0.35 && nx < 0 && ny < 0 ? WHITE[5] : WATER[5];
      });
    }

    // Curved specular dome glass reflection arcs across porthole
    for (let y = cy - 23; y <= cy + 16; y++) {
      for (let x = cx - 23; x <= cx + 8; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 17.8 && d < 22.4 && dx < -3 && dy < 4 && (dx + dy) < -5 && (dx + dy) > -31) {
          putL(x, y, WATER[5]);
        }
        if (d > 11.2 && d < 14.5 && dx < -6 && dy < -5) {
          putL(x, y, WHITE[5]);
        }
      }
    }
    commit(K_BODY);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_washing_machine_hi;
},
function(){
const app_humidifier_mist_hi = (() => {
  // 超音波加湿器　12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#202a40");
  const K_MIST = packHex("#85a4c9");
  const WHITE = makeRamp(["#6d7e9c", "#95a7c4", "#bccbe0", "#dce6f3", "#f1f6fc", "#ffffff"]);
  const COOL_GLOW = makeRamp(["#7eaad6", "#a4cdf0", "#cbe6fb", "#e6f5ff", "#ffffff"]);
  const LED = makeRamp(["#113ea8", "#1e6be0", "#3da3ff", "#7bd4ff", "#c4f2ff", "#f2fdff"]);
  const WATER = makeRamp(["#1a4f85", "#2b78bd", "#50a8e2", "#8fd4f8", "#d2f4ff"]);
  const NOZZLE = makeRamp(["#3e4c66", "#647692", "#95a8c4", "#c8d6e8", "#f0f6fc"]);
  const MIST = makeRamp(["#cee4f8", "#e5f2fc", "#f4faff", "#ffffff"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const cx = 82;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // Rising billowing fine mist clouds from the ultrasonic nozzle
    for (let i = 0; i < 10; i++) {
      const life = ((f / LOOP) + i / 10) % 1;
      const side = (i & 1) === 0 ? -1 : 1;
      const x = cx + side * (life * 14.5) + Math.sin(life * Math.PI * 3.0 + i * 1.4) * 5.2;
      const y = 60 - life * 42.0;
      const r = life < 0.34 ? 4.2 + life * 12.5 : (life < 0.72 ? 8.6 : Math.max(2.2, 8.6 * (1 - (life - 0.72) / 0.30)));
      if (y >= 15 && r >= 2.0) {
        ell(x, y, r, r * 0.84, (px, py, nx, ny) => {
          return pick(MIST, clamp(0.76 - ny * 0.44 - nx * 0.14, 0, 1), px, py, 0.22);
        });
      }
    }
    commit(K_MIST);

    // Plump matte pearl-white teardrop humidifier body
    for (let y = 58; y <= 145; y++) {
      const t = (y - 58) / 87;
      let hw;
      if (t < 0.16) hw = 12.0 + t * 58;
      else if (t < 0.66) hw = 21.3 + Math.sin(((t - 0.16) / 0.50) * Math.PI * 0.58) * 29.8;
      else hw = 50.2 - ((t - 0.66) / 0.34) * 6.5;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const bOff = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 8.2);
        if (y > 137 && y > 137 + bOff) continue;
        const spec = Math.exp(-Math.pow((nx + 0.46) * 3.2, 2)) * (t > 0.14 && t < 0.82 ? 0.22 : 0);
        const grain = (hash2(x, y) - 0.5) * 0.03;
        const bounce = nx > 0.66 ? (nx - 0.66) * 0.35 : 0;
        const baseL = clamp(0.68 - nx * 0.34 - Math.abs(t - 0.40) * 0.28 + spec + bounce + grain, 0, 1);

        // Subtle cool cyan light spill reflected near the LED band
        const ledY = 109 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 7.5);
        const dLed = Math.abs(y - ledY);
        if (dLed > 2 && dLed < 11 && (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < (1 - dLed / 11) * (0.45 + pulse * 0.35)) {
          putL(x, y, pick(COOL_GLOW, clamp(baseL + 0.1, 0, 1), x, y, 0.18));
        } else {
          putL(x, y, pick(WHITE, baseL, x, y, 0.24));
        }
      }
    }

    // Wraparound luminous cyan-blue LED ring band
    for (let x = cx - 49; x <= cx + 49; x++) {
      const nx = (x - cx) / 49.5;
      if (Math.abs(nx) > 1) continue;
      const arc = Math.round(Math.sqrt(1 - nx * nx) * 7.5);
      const ly = 109 + arc;
      const gVal = clamp(0.32 + pulse * 0.32 + (1 - Math.abs(nx)) * 0.36, 0, 1);
      putL(x, ly - 1, NOZZLE[0]);
      putL(x, ly, pick(LED, gVal, x, ly, 0.1));
      putL(x, ly + 1, pick(LED, clamp(gVal + 0.16, 0, 1), x, ly + 1, 0.1));
      putL(x, ly + 2, pick(LED, clamp(gVal * 0.88, 0, 1), x, ly + 2, 0.1));
      putL(x, ly + 3, NOZZLE[1]);
    }

    // Recessed front transparent water tank gauge with waves & bubbles
    for (let y = 122; y <= 136; y++) {
      for (let x = cx - 15; x <= cx + 15; x++) {
        const nx = (x - cx) / 15;
        if (Math.abs(nx) > 0.86 && (y < 124 || y > 134)) continue;
        if (Math.abs(nx) > 0.94 || y === 122 || y === 136) {
          putL(x, y, NOZZLE[1]);
          continue;
        }
        const wave = Math.sin(nx * 3.8 + ph * 2) * 1.4;
        if (y < 126.5 + wave) {
          putL(x, y, nx < -0.2 ? WHITE[5] : WHITE[4]);
        } else {
          const foam = Math.abs(y - (126.8 + wave)) < 1.0 ? 0.25 : 0;
          putL(x, y, pick(WATER, clamp(0.58 - nx * 0.24 + (135 - y) * 0.04 + foam, 0, 1), x, y, 0.18));
        }
      }
    }
    // Tiny rising bubble dots inside tank gauge
    for (let i = 0; i < 3; i++) {
      const bx = cx - 7 + i * 7 + Math.round(Math.sin(ph + i * 2) * 2);
      const by = 134 - ((f * 0.5 + i * 5) % 7);
      putL(bx, by, WHITE[5]);
    }

    // Illuminated touch power button dot above gauge
    ell(cx, 118, 4.8, 3.0, (x, y, nx, ny) => pick(LED, clamp(0.58 + pulse * 0.36 - Math.hypot(nx, ny) * 0.35, 0, 1), x, y, 0));
    putL(cx - 1, 117, WHITE[5]);

    // Brushed metallic upper spray nozzle collar & dark aperture
    ell(cx, 58, 13.4, 5.8, (x, y, nx, ny) => pick(NOZZLE, clamp(0.62 - nx * 0.34 + ny * 0.3, 0, 1), x, y, 0.18));
    ell(cx, 57, 7.6, 2.8, (x, y, nx, ny) => pick(makeRamp(["#172133", "#263650", "#3a4f70"]), clamp(0.4 + ny * 0.4, 0, 1), x, y, 0));
    // Crisp highlight rim around mist exit lip
    for (let x = cx - 10; x <= cx + 6; x++) putL(x, 54 + Math.round(((x - cx) * (x - cx)) / 64), WHITE[5]);
    commit(K_BODY);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_humidifier_mist_hi;
},
function(){
const app_toaster_pop_hi = (() => {
  // ポップアップトースター　12fps・36コマ
  const N = 164;
  const LOOP = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_DARK = packHex("#2c1d1f");
  const K_BREAD = packHex("#3d1b12");
  const K_SPARK = packHex("#8c4f12");
  const CREAM = makeRamp(["#6e5642", "#967859", "#bf9f76", "#ddc399", "#f0dfbc", "#fbf2db", "#fffdf2"]);
  const CHROME = makeRamp(["#2f374a", "#526078", "#7d8fa8", "#aec0d4", "#dbe6f2", "#ffffff"]);
  const CRUST = makeRamp(["#421c12", "#692e18", "#91441f", "#b8612b", "#d6803e"]);
  const CRUMB = makeRamp(["#9e561c", "#c87a2a", "#e5a344", "#f5c564", "#ffdf88", "#fff0b2"]);
  const BUTTER = makeRamp(["#c88e18", "#ebb82c", "#ffdc52", "#fff29a", "#fffbd4"]);
  const KNOB = makeRamp(["#69161b", "#a62426", "#de403b", "#ff786a"]);
  const FOOT = makeRamp(["#1a1e2b", "#303647", "#4a5469"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function drawToastSlice(tx, ty, w, h, hasButter, backDark) {
    for (let y = ty; y <= ty + h; y++) {
      const rel = y - ty;
      let hw = w * 0.5;
      // Soft pillowy mountain-top shokupan loaf shoulder curve
      if (rel < 13) {
        const u = rel / 13;
        hw = w * 0.5 + 3.2 * Math.sin(u * Math.PI * 0.8) - (1 - u) * 3.8;
      }
      for (let x = Math.floor(tx - hw); x <= Math.ceil(tx + hw); x++) {
        const nx = (x - tx) / (hw || 1);
        const topArch = rel < 5 ? (nx * nx) * 3.0 : 0;
        if (rel < topArch) continue;
        const isCrust = Math.abs(nx) > 0.84 || rel < topArch + 4.5;
        if (isCrust) {
          const blister = (vnoise(x * 0.3, y * 0.3) - 0.5) * 0.14;
          putL(x, y, pick(CRUST, clamp(0.58 + backDark - nx * 0.32 - rel * 0.008 + blister, 0, 1), x, y, 0.24));
        } else {
          const poreN = vnoise(x * 0.42, y * 0.42);
          const pore = poreN < 0.24 ? -0.22 : (poreN < 0.34 ? -0.1 : 0);
          const toastGrad = Math.exp(-Math.pow((nx + 0.15) * 1.4, 2) - Math.pow((rel - h * 0.45) / (h * 0.55), 2)) * 0.18;
          const rimAO = Math.abs(nx) > 0.72 ? -0.14 : 0;
          putL(x, y, pick(CRUMB, clamp(0.62 + backDark - nx * 0.18 - rel / h * 0.18 + toastGrad + pore + rimAO, 0, 1), x, y, 0.28));
        }
      }
    }
    if (hasButter) {
      // Melting glossy butter pat with little warm drip
      const bx = tx - 2, by = ty + 20;
      ell(bx, by, 8.6, 4.6, (x, y, nx, ny) => {
        const sp = Math.hypot(nx + 0.3, ny + 0.3) < 0.35 ? 0.24 : 0;
        return pick(BUTTER, clamp(0.62 - nx * 0.22 - ny * 0.34 + sp, 0, 1), x, y, 0.14);
      });
      // Glossy melted pool slightly downward
      ell(bx + 2, by + 4.5, 4.2, 2.2, (x, y, nx, ny) => pick(BUTTER, clamp(0.45 - ny * 0.25, 0, 1), x, y, 0.1));
      ell(bx + 2, by + 8, 1.8, 3.2, (x, y, nx, ny) => pick(BUTTER, clamp(0.55 - ny * 0.2, 0, 1), x, y, 0));
    }
    commit(K_BREAD);
  }

  function renderFrame(f) {
    let lift;
    if (f < 8) lift = -f * 2.1;
    else if (f < 12) lift = -16.8;
    else if (f < 16) lift = -16.8 + ((f - 12) / 4) * 43.0;
    else if (f < 21) lift = 26.2 - Math.sin(((f - 16) / 5) * Math.PI) * 9.2;
    else if (f < 30) lift = 17.0 + Math.sin(((f - 21) / 9) * Math.PI) * 3.4;
    else lift = 17.0 * (1 - (f - 30) / 6);

    const squash = (f >= 8 && f < 12) ? 2 : (f >= 13 && f < 16 ? -2 : 0);
    const toastLift = Math.round(lift);
    const popSpark = f >= 14 && f <= 20;

    // Energetic golden pop burst lines
    if (popSpark) {
      const k = (f - 14) / 6;
      const dist = Math.round(k * 7);
      for (const side of [-1, 1]) {
        const sx = 80 + side * (50 + dist);
        const sy = 36 - Math.round(k * 5);
        for (let r = -4; r <= 4; r++) {
          putL(sx + r, sy, Math.abs(r) < 2 ? BUTTER[4] : BUTTER[2]);
          putL(sx, sy + r, Math.abs(r) < 2 ? BUTTER[4] : BUTTER[2]);
        }
      }
      commit(K_SPARK);
    }

    // Rear & front golden toasted bread slices
    drawToastSlice(94, Math.round(42 - toastLift), 46, 50, false, -0.1);
    drawToastSlice(68, Math.round(51 - toastLift), 49, 50, true, 0.04);

    // Rubber feet
    for (const fx of [41, 118]) {
      ell(fx, 143, 8.2, 4.8, (x, y, nx, ny) => pick(FOOT, clamp(0.55 - ny * 0.45, 0, 1), x, y, 0.14));
    }
    commit(K_DARK);

    // Rounded retro cream enamel toaster body + gleaming chrome lower skirt
    const topY = 76 + squash;
    const botY = 139;
    for (let y = topY; y <= botY; y++) {
      const t = (y - topY) / (botY - topY);
      const hw = t < 0.25 ? 43.5 + Math.sin(t / 0.25 * Math.PI * 0.5) * 10.5 : 54.0 - Math.max(0, t - 0.86) * 14;
      for (let x = Math.floor(80 - hw); x <= Math.ceil(80 + hw); x++) {
        const nx = (x - 80) / hw;
        if (y === topY && Math.abs(nx) > 0.85) continue;
        if (y >= 128) {
          // Polished chrome base skirt
          const spec = (nx > -0.64 && nx < -0.32) ? 0.28 : (nx > 0.24 && nx < 0.36 ? 0.12 : 0);
          putL(x, y, pick(CHROME, clamp(0.54 - nx * 0.32 - (y - 128) * 0.03 + spec, 0, 1), x, y, 0.2));
        } else {
          // Vintage glossy cream enamel
          const spec = Math.exp(-Math.pow((nx + 0.48) * 3.2, 2)) * (y > topY + 6 && y < 123 ? 0.22 : 0);
          const seam = y === 127 ? -0.25 : 0;
          const grain = (hash2(x, y) - 0.5) * 0.025;
          const bounce = nx > 0.72 ? (nx - 0.72) * 0.28 : 0;
          putL(x, y, pick(CREAM, clamp(0.68 - nx * 0.30 - t * 0.22 + spec + seam + bounce + grain, 0, 1), x, y, 0.22));
        }
      }
    }
    // Polished chrome top collar & recessed dark toast slot
    for (let x = 38; x <= 122; x++) {
      const nx = (x - 80) / 42.5;
      if (Math.abs(nx) > 1) continue;
      putL(x, topY + 1, pick(CHROME, clamp(0.86 - nx * 0.24, 0, 1), x, topY + 1, 0.1));
      putL(x, topY + 2, pick(CHROME, clamp(0.62 - nx * 0.28, 0, 1), x, topY + 2, 0.1));
      putL(x, topY + 3, K_BREAD);
      putL(x, topY + 4, CRUST[0]);
    }
    // Chrome decorative horizontal side pinstripe
    for (let x = 32; x <= 128; x++) {
      const nx = (x - 80) / 48;
      putL(x, 127, pick(CHROME, clamp(0.76 - nx * 0.22, 0, 1), x, 127, 0));
    }
    // Brushed chrome browning control dial on lower left
    ell(52, 113, 8.8, 8.2, (x, y, nx, ny) => pick(CHROME, clamp(0.65 - nx * 0.38 - ny * 0.36, 0, 1), x, y, 0.16));
    ell(52, 113, 5.4, 5.0, (x, y, nx, ny) => pick(CREAM, clamp(0.76 - nx * 0.28 - ny * 0.28, 0, 1), x, y, 0.1));
    for (let k = -4; k <= 0; k++) putL(52, 113 + k, K_DARK);
    // Warm pilot LED glow when heating before pop
    const heatOn = f >= 4 && f <= 13;
    ell(110, 113, 3.8, 3.6, (x, y, nx, ny) => pick(makeRamp(heatOn ? ["#8c2214", "#e65422", "#ffa442", "#fff5b2"] : ["#4a2422", "#783834", "#a8524a", "#d47c72"]), clamp(0.7 - Math.hypot(nx, ny) * 0.4, 0, 1), x, y, 0));
    commit(K_DARK);

    // Side chrome slide lever slot & red bakelite push handle
    const leverY = Math.round(97 + clamp((1 - (lift + 16.8) / 43.0) * 20, -2, 18));
    for (let y = 92; y <= 121; y++) {
      putL(135, y, CHROME[0]);
      putL(136, y, FOOT[0]);
      putL(137, y, CHROME[2]);
    }
    for (let x = 133; x <= 145; x++) {
      putL(x, leverY - 1, CHROME[5]);
      putL(x, leverY, CHROME[4]);
      putL(x, leverY + 1, CHROME[2]);
      putL(x, leverY + 2, CHROME[1]);
    }
    ell(147, leverY + 1, 4.4, 3.6, (x, y, nx, ny) => pick(KNOB, clamp(0.72 - nx * 0.32 - ny * 0.34, 0, 1), x, y, 0.12));
    putL(145, leverY - 1, packHex("#ffd4cc"));
    commit(K_DARK);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_toaster_pop_hi;
},
function(){
const app_hair_dryer_hi = (() => {
  // ヘアドライヤー　12fps・36コマ
  const N = 164;
  const LOOP = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#1c2940");
  const K_WIND = packHex("#5496c4");
  const SKY = makeRamp(["#224b7d", "#336ca6", "#4e94cf", "#76bbe8", "#a8dbf7", "#d9f3ff", "#f7fdff"]);
  const SLATE = makeRamp(["#1f2636", "#354057", "#53637d", "#7b8ea8", "#aec0d4", "#e2edf7"]);
  const SWITCH = makeRamp(["#6e1824", "#a82834", "#e04a4d", "#ff8478", "#ffc2bc"]);
  const COIL = makeRamp(["#6e2112", "#c44c1c", "#f28c2c", "#ffd064", "#fff6bd"]);
  const WIND_C = makeRamp(["#7bc8f5", "#bae6ff", "#eefaff", "#ffffff"]);
  const WIND_W = makeRamp(["#f0a462", "#ffd28c", "#fff0c4", "#ffffff"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, L2 = len * len;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.35) * (w + 0.35)) {
          const p = (ex * (-dy) + ey * dx) / (len * (w || 1));
          putL(x, y, fn(x, y, t, p));
        }
      }
    }
  }

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const hum = (f % 4 === 0) ? -1 : 0;
    const oy = hum;

    // Flowing warm & breezy air ribbons shooting out of the nozzle
    for (let i = 0; i < 4; i++) {
      const life = ((f / LOOP) * 2 + i / 4) % 1;
      const baseY = 47 + i * 9.5;
      const xStart = 104 + life * 16;
      const len = i === 1 || i === 2 ? 28 : 22;
      const ramp = (i === 1 || i === 2) ? WIND_W : WIND_C;
      for (let k = 0; k <= len; k++) {
        const t = k / len;
        const x = xStart + k;
        if (x > 147) continue;
        const wy = baseY + Math.sin(t * 4.8 - ph * 2 + i * 1.4) * (2.6 + t * 3.0);
        const thick = t < 0.72 ? 1.8 : 1.0;
        ell(x, wy, thick, thick * 0.9, (px, py) => pick(ramp, clamp(0.86 - t * 0.48, 0, 1), px, py, 0));
      }
    }
    commit(K_WIND);

    // Strain-relief dark cord boot curling down from handle bottom
    cap(54, 121 + oy, 48, 134 + oy, 3.8, 2.8, (x, y, t, p) => pick(SLATE, clamp(0.45 - p * 0.35, 0, 1), x, y, 0.12));
    cap(48, 134 + oy, 45, 141 + oy, 2.8, 2.5, (x, y, t, p) => pick(SLATE, clamp(0.4 - p * 0.3, 0, 1), x, y, 0.12));
    commit(K_BODY);

    // Ergonomic tilted pastel sky-blue grip handle
    cap(62, 76 + oy, 54, 123 + oy, 12.6, 10.6, (x, y, t, p) => {
      const seam = Math.abs(p) < 0.05 && t > 0.12 && t < 0.92 ? -0.1 : 0;
      const spec = (p < -0.25 && p > -0.68 && t > 0.1 && t < 0.9) ? 0.18 : 0;
      const grip = (t > 0.56 && t < 0.86 && Math.sin(t * 48) > 0.6) ? -0.09 : 0;
      return pick(SKY, clamp(0.56 - p * 0.42 - t * 0.1 + seam + spec + grip, 0, 1), x, y, 0.24);
    });
    // Glossy coral-red power toggle switch on front of handle
    ell(62, 92 + oy, 5.4, 8.2, (x, y, nx, ny) => {
      const groove = Math.abs(ny) < 0.12 ? -0.3 : 0;
      return pick(SWITCH, clamp(0.66 - nx * 0.34 - ny * 0.28 + groove, 0, 1), x, y, 0.14);
    });
    putL(60, 88 + oy, SWITCH[4]); putL(61, 88 + oy, SWITCH[4]);
    // Cool-shot small button above switch
    ell(64, 80 + oy, 3.0, 3.2, (x, y, nx, ny) => pick(SLATE, clamp(0.76 - nx * 0.3 - ny * 0.3, 0, 1), x, y, 0));
    commit(K_BODY);

    // Glossy rounded tapered sky-blue barrel body
    cap(34, 62 + oy, 87, 60 + oy, 23.2, 15.0, (x, y, t, p) => {
      const spec = (p > -0.76 && p < -0.38 && t > 0.06 && t < 0.92) ? 0.22 : 0;
      const glint = (p > -0.62 && p < -0.48 && t > 0.14 && t < 0.78) ? 0.18 : 0;
      const seam = (t > 0.12 && t < 0.15) ? -0.14 : 0;
      const bounce = p > 0.62 ? (p - 0.62) * 0.34 : 0;
      return pick(SKY, clamp(0.56 - p * 0.44 + spec + glint + seam + bounce, 0, 1), x, y, 0.22);
    });
    commit(K_BODY);

    // Rear dark metallic air-intake honeycomb cap
    ell(33, 62 + oy, 13.8, 20.0, (x, y, nx, ny) => {
      const ring = Math.hypot(nx, ny) > 0.8 ? 0.16 : 0;
      return pick(SLATE, clamp(0.54 - nx * 0.32 - ny * 0.28 + ring, 0, 1), x, y, 0.18);
    });
    for (let dy = -15; dy <= 15; dy += 4) {
      for (let dx = -9; dx <= 9; dx += 4) {
        const ox = ((dy / 4) & 1) ? 2 : 0;
        if (Math.hypot((dx + ox) / 10.5, dy / 16.5) < 0.92) {
          putL(33 + dx + ox, 62 + oy + dy, packHex("#141926"));
          putL(34 + dx + ox, 62 + oy + dy, packHex("#141926"));
          putL(33 + dx + ox, 63 + oy + dy, packHex("#141926"));
        }
      }
    }
    commit(K_BODY);

    // Concentrator metallic nozzle with glowing warm ceramic heating coils inside
    cap(88, 60 + oy, 102, 60 + oy, 15.6, 12.6, (x, y, t, p) => {
      const spec = (p > -0.68 && p < -0.3) ? 0.22 : 0;
      return pick(SLATE, clamp(0.62 - p * 0.42 + spec, 0, 1), x, y, 0.18);
    });
    ell(102, 60 + oy, 5.2, 11.4, (x, y, nx, ny) => {
      const glowPulse = Math.sin(ph * 3) * 0.14;
      const coilBand = Math.sin(ny * 10) * 0.12;
      return pick(COIL, clamp(0.56 - Math.abs(ny) * 0.38 + glowPulse + coilBand, 0, 1), x, y, 0.12);
    });
    commit(K_BODY);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_hair_dryer_hi;
},
function(){
const app_desk_fan_hi = (() => {
  // 卓上扇風機　12fps・24コマ
  const N = 164;
  const LOOP = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function makeRamp(arr) { return Uint32Array.from(arr.map(packHex)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d) {
    const b = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const K_BODY = packHex("#163130");
  const K_WIND = packHex("#4c96a8");
  const MINT = makeRamp(["#17453f", "#24665c", "#398e7e", "#5ab8a0", "#89dec4", "#bbf5df", "#e8fff5"]);
  const BLADE = makeRamp(["#1b5250", "#2f7c74", "#4ea89c", "#7ed4c5", "#bdf5ea", "#ebfffb"]);
  const WIRE = makeRamp(["#3e5961", "#688991", "#98babf", "#cce6e8", "#f4ffff"]);
  const WIND = makeRamp(["#7bd6eb", "#bdf0fa", "#eefcff", "#ffffff"]);

  let lx0 = N, ly0 = N, lx1 = -1, ly1 = -1;
  function putL(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= N - 2 || iy >= N - 2 || !c) return;
    layer[iy * N + ix] = c;
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function commit(edge) {
    if (lx1 < lx0) return;
    for (let y = Math.max(1, ly0 - 1); y <= Math.min(N - 2, ly1 + 1); y++) {
      for (let x = Math.max(1, lx0 - 1); x <= Math.min(N - 2, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(N - 1, ly1); y++) {
      layer.fill(0, y * N + Math.max(0, lx0), y * N + Math.min(N - 1, lx1) + 1);
    }
    lx0 = N; ly0 = N; lx1 = -1; ly1 = -1;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      if (Math.abs(ny) > 1.01) continue;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) putL(x, y, fn(x, y, nx, ny));
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, L2 = len * len;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.35) * (w + 0.35)) {
          const p = (ex * (-dy) + ey * dx) / (len * (w || 1));
          putL(x, y, fn(x, y, t, p));
        }
      }
    }
  }

  // Pre-bake static pedestal, guard frame, and wire cage overlay once at init for fast rendering
  const backBuf = new Uint32Array(N * N);
  const wireBuf = new Uint32Array(N * N);
  const cageCX = 74, cageCY = 67, cageR = 46.2;
  (() => {
    const cx = cageCX, cy = cageCY;
    // Neck column
    cap(cx - 2, 108, cx + 2, 125, 9.2, 10.8, (x, y, t, p) => pick(MINT, clamp(0.56 - p * 0.38, 0, 1), x, y, 0.2));
    commit(K_BODY);
    // Pedestal base
    for (let y = 118; y <= 145; y++) {
      const t = (y - 118) / 27;
      const hw = 25.5 + t * 12.6;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const arc = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 5.5);
        if (y > 140 && y > 140 + arc) continue;
        const spec = (nx > -0.62 && nx < -0.28 && t < 0.75) ? 0.16 : 0;
        putL(x, y, pick(MINT, clamp(0.68 - nx * 0.34 - t * 0.22 + spec, 0, 1), x, y, 0.22));
      }
    }
    for (let x = cx - 22; x <= cx + 22; x++) {
      putL(x, 118, MINT[6]); putL(x, 130, MINT[0]); putL(x, 139, MINT[0]);
    }
    const btns = [
      { ox: -13, cols: makeRamp(["#8c2426", "#de4e4a", "#ff968e"]) },
      { ox: 0, cols: makeRamp(["#9e7a1e", "#e6c444", "#fff099"]) },
      { ox: 13, cols: makeRamp(["#7d90a4", "#bcccdc", "#ffffff"]) }
    ];
    for (const b of btns) {
      ell(cx + b.ox, 134, 4.4, 3.3, (x, y, nx, ny) => pick(b.cols, clamp(0.72 - nx * 0.28 - ny * 0.32, 0, 1), x, y, 0));
      putL(cx + b.ox - 1, 133, packHex("#ffffff"));
    }
    commit(K_BODY);
    // Circular retro guard frame & dark interior backing
    ell(cx, cy, cageR, cageR, (x, y, nx, ny) => {
      const d = Math.hypot(nx, ny);
      if (d > 0.88) {
        const rimSpec = (nx < -0.2 && ny < -0.2) ? 0.16 : 0;
        return pick(MINT, clamp(0.62 - nx * 0.34 - ny * 0.34 + rimSpec, 0, 1), x, y, 0.18);
      }
      return pick(makeRamp(["#0e2426", "#163838", "#204d4b"]), clamp(0.45 - d * 0.22 - ny * 0.18, 0, 1), x, y, 0.14);
    });
    commit(K_BODY);
    backBuf.set(main);
    main.fill(0);

    // Pre-bake concentric wire guard overlay & center mint spinner hub
    for (let y = cy - 41; y <= cy + 41; y++) {
      for (let x = cx - 41; x <= cx + 41; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 40.8 || r < 10.5) continue;
        const ring = Math.abs(r - 33.0) < 1.25 || Math.abs(r - 23.0) < 1.15 || Math.abs(r - 14.0) < 1.05;
        const ang = Math.atan2(dy, dx);
        const modSp = Math.abs(((ang * 6 / Math.PI) + 12) % 1 - 0.5);
        const spoke = modSp * r < 1.0;
        if (ring || spoke) wireBuf[y * N + x] = pick(WIRE, clamp(0.72 - (dx + dy) / 76, 0, 1), x, y, 0.08);
      }
    }
    ell(cx, cy, 11.4, 11.4, (x, y, nx, ny) => pick(MINT, clamp(0.66 - nx * 0.34 - ny * 0.34, 0, 1), x, y, 0.14));
    ell(cx, cy, 6.2, 6.2, (x, y, nx, ny) => pick(WIRE, clamp(0.78 - nx * 0.34 - ny * 0.34, 0, 1), x, y, 0.1));
    putL(cx - 2, cy - 2, packHex("#ffffff"));
    putL(cx - 1, cy - 2, packHex("#ffffff"));
    putL(cx - 2, cy - 1, packHex("#ffffff"));
    commit(K_BODY);
    for (let i = 0; i < N * N; i++) if (main[i]) wireBuf[i] = main[i];
    main.fill(0);
  })();

  // Precompute polar lookup table for interior blade disc to eliminate per-frame trig
  const bladePts = [];
  for (let y = cageCY - 39; y <= cageCY + 39; y++) {
    for (let x = cageCX - 39; x <= cageCX + 39; x++) {
      const dx = x - cageCX, dy = y - cageCY;
      const r = Math.hypot(dx, dy);
      if (r <= 39.2 && r >= 7.8) {
        bladePts.push(y * N + x, Math.atan2(dy, dx) - r * 0.018, r, (x + y) & 1);
      }
    }
  }
  const bladeLUT = new Float32Array(bladePts);

  function renderFrame(f) {
    const ph = (f / LOOP) * Math.PI * 2;

    // Cool breezy wind ribbons drifting right from the spinning fan
    for (let i = 0; i < 4; i++) {
      const life = ((f / LOOP) * 2 + i / 4) % 1;
      const y0 = 36 + i * 20;
      const x0 = 117 + life * 8;
      for (let k = 0; k < 24; k++) {
        const t = k / 23;
        const x = x0 + k;
        if (x > 147) continue;
        const y = y0 + Math.sin(t * 5.2 - ph * 2 + i * 1.4) * (2.5 + t * 2.2);
        const r = t < 0.7 ? 1.6 : 0.9;
        ell(x, y, r, r * 0.9, (px, py) => pick(WIND, clamp(0.85 - t * 0.45, 0, 1), px, py, 0));
      }
    }
    commit(K_WIND);

    // Copy pre-baked base, neck, guard rim & dark interior
    for (let i = 0; i < N * N; i++) if (backBuf[i]) main[i] = backBuf[i];

    // Rapidly spinning 3 sculpted blades using precomputed polar LUT
    const spin = (f / 8) * (Math.PI * 2 / 3);
    const TAU = Math.PI * 2;
    const TWO_THIRD = Math.PI * 2 / 3;
    for (let i = 0; i < bladeLUT.length; i += 4) {
      const idx = bladeLUT[i] | 0;
      const baseA = bladeLUT[i + 1];
      const r = bladeLUT[i + 2];
      const odd = bladeLUT[i + 3];
      const span = 0.56 * Math.sin((r / 39.2) * Math.PI * 0.8);
      for (let b = 0; b < 3; b++) {
        let da = baseA - (spin + b * TWO_THIRD);
        da = da - TAU * Math.floor((da + Math.PI) / TAU);
        if (da > -span && da < span) {
          const bevel = Math.abs(Math.abs(da) - span) < 0.06 ? -0.18 : 0;
          const l = clamp(0.54 + (da / span) * 0.26 + (r / 39.2) * 0.22 + bevel, 0, 1);
          main[idx] = BLADE[Math.min(BLADE.length - 1, Math.max(0, Math.floor(l * (BLADE.length - 1) + 0.5)))];
          break;
        } else if (da <= -span && da > -span - 0.34 && r > 14 && r < 37 && odd === 0) {
          main[idx] = BLADE[1];
          break;
        }
      }
    }

    // Overlay pre-baked concentric chrome wire cage & center spinner hub
    for (let i = 0; i < N * N; i++) if (wireBuf[i]) main[i] = wireBuf[i];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    renderFrame(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_desk_fan_hi;
}
]);
