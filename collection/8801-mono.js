window.pixelBatch("8801-mono",[
function(){
const food_salmon_onigiri_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // 0 transparent, 1 ink, 2 paper
  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);
  const noriPixels = [];

  function stampLayer(thick, edgeVal = 1) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit && edgeVal) base[i] = edgeVal;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function inTriangle(x, y) {
    const t = (y - 36) / 95;
    if (t < 0 || t > 1) return false;
    let hw = 14 + 49 * Math.pow(Math.min(1, t * 1.12), 0.78);
    if (t > 0.78) {
      const b = (t - 0.78) / 0.22;
      hw *= 1 - 0.25 * b * b;
    }
    if (y < 52) {
      const u = (52 - y) / 16;
      hw *= Math.sqrt(Math.max(0.08, 1 - u * u * 0.42));
    }
    return Math.abs(x - 78) <= hw;
  }

  // Engraved horizontal-hatch cast shadow under the rice ball
  for (let y = 130; y <= 144; y++) {
    for (let x = 24; x <= 132; x++) {
      const u = (x - 78) / 51, v = (y - 137) / 6.5;
      const d = u * u + v * v;
      if (d > 1) continue;
      const dens = d < 0.42 ? 0.85 : d < 0.72 ? 0.46 : 0.22;
      if ((y & 1) === 0 && bayer(x, y) < dens * 1.35) base[y * N + x] = 1;
      else if (d < 0.35 && ((x + y) & 1) === 0) base[y * N + x] = 1;
    }
  }

  // Rice body: crisp paper white with delicate stipple shading and grain arcs
  for (let y = 35; y <= 132; y++) {
    for (let x = 18; x <= 138; x++) {
      if (!inTriangle(x, y)) continue;
      const nx = (x - 72) / 55;
      const ny = (y - 68) / 56;
      let dark = Math.max(0, 0.04 + 0.16 * nx + 0.1 * ny);
      if (x > 98) dark += (x - 98) * 0.008;
      if (y > 118) dark += (y - 118) * 0.015;
      // Soft right-side woodcut hatch near bottom corner
      if (nx > 0.48 && ((x + y) % 5 === 0) && bayer(x, y) < 0.7) dark += 0.16;
      const g = h2(Math.floor(x / 4), Math.floor(y / 3));
      if (g > 0.88 && nx > -0.3) dark += 0.12;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.62) ? 1 : 2;
    }
  }

  // Sculpted rice grain contour tufts on exposed flanks
  const grains = [
    [54, 65], [60, 56], [46, 78], [98, 63], [106, 74],
    [40, 96], [116, 98], [58, 72], [93, 71], [32, 114], [124, 115]
  ];
  for (const [gx, gy] of grains) {
    for (let a = -3; a <= 3; a++) {
      const yy = gy + Math.round(Math.abs(a) * 0.45);
      if (inTriangle(gx + a, yy) && inTriangle(gx + a, yy + 1)) {
        layer[yy * N + gx + a] = 2;
        if (a >= -1 && a <= 2) layer[(yy + 2) * N + gx + a] = 1;
      }
    }
    if (inTriangle(gx - 3, gy + 2)) layer[(gy + 2) * N + gx - 3] = 1;
  }
  stampLayer(3, 1);

  // Inner ink groove recess behind roasted nori wrap
  for (let y = 78; y <= 132; y++) {
    for (let x = 22; x <= 134; x++) {
      const dx = Math.abs(x - 78);
      if (!inTriangle(x, y) && y < 128) continue;
      if (y >= 128 && dx > 44) continue;
      const edgeLimit = 31 + Math.min(18, Math.floor((y - 78) * 0.42));
      if (dx > edgeLimit) continue;
      // Leave crisp rounded rice bottom corners peeking out
      if (y > 110 && dx > 34 + (132 - y) * 0.34) continue;
      const arch = Math.round(Math.pow(dx / 38, 2) * 5.5);
      if (y < 79 + arch) continue;

      const nx = (x - 70) / 48;
      const fiber = h2(x >> 1, Math.floor(y / 2));
      // Deep black roasted nori with engraved white fiber striations
      let inkP = 0.88 + 0.14 * nx - (y === 79 + arch ? 0.55 : 0);
      if (y === 80 + arch) inkP -= 0.35;
      if (fiber < 0.16 && ((y + (x & 1)) % 3 === 0)) inkP -= 0.58;
      if (((x * 2 + y * 5) % 19 === 0) && nx < 0.35) inkP -= 0.38;
      if (nx < -0.45 && ((x - y) % 6 === 0)) inkP -= 0.3;
      if (y > 125) inkP += 0.12;
      const isInk = bayer(x, y) < clamp(inkP, 0.12, 0.99);
      layer[y * N + x] = isInk ? 1 : 2;
      noriPixels.push(y * N + x);
    }
  }
  stampLayer(2, 1);

  // Subtle vertical white rim highlight separating rice corner & left nori fold
  for (let y = 84; y <= 122; y++) {
    for (let x = 22; x <= 60; x++) {
      if (base[y * N + x] === 1 && base[y * N + x - 1] === 2 && base[y * N + x + 1] === 1) {
        if (y % 4 !== 0) base[y * N + x + 1] = 2;
        break;
      }
    }
  }

  // Flaky grilled salmon mound perched on top peak
  const salmonPoly = [
    [54, 59], [52, 46], [59, 36], [70, 31], [85, 32],
    [98, 39], [106, 51], [101, 63], [88, 69], [71, 69], [58, 65]
  ];
  function inPoly(px, py, pts) {
    let ok = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ok = !ok;
    }
    return ok;
  }

  for (let y = 29; y <= 72; y++) {
    for (let x = 49; x <= 109; x++) {
      if (!inPoly(x, y, salmonPoly)) continue;
      // Organic flaky wobble along rim
      const u = (x - 78) / 27, v = (y - 49) / 20;
      const flakeBand = Math.sin(x * 0.34 + y * 0.48 + Math.sin(y * 0.16) * 1.4);
      const ridge = Math.sin(x * 0.62 - y * 0.25);
      // Alternating crisp salmon white bands and woodcut dark striations
      let dark = 0.36 + 0.22 * u + 0.24 * v;
      if (flakeBand > 0.62) dark += 0.48;
      else if (flakeBand < -0.58) dark -= 0.32;
      if (ridge > 0.72 && v < 0.2) dark -= 0.18;
      // Charred edge shadow on bottom-right flank
      if (y > 61 || x > 98) dark += 0.28;
      // Bright grilled oil highlights upper-left
      if (u < -0.15 && v < -0.15 && flakeBand < -0.25) dark = 0.0;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.96) ? 1 : 2;
    }
  }
  // Carved loose flake curls around salmon mound
  const flakes = [[58, 52], [66, 40], [79, 44], [89, 49], [72, 57], [94, 57]];
  for (const [fx, fy] of flakes) {
    for (let i = -4; i <= 4; i++) {
      const yy = fy + Math.round(Math.sin(i * 0.4) * 1.6);
      layer[(yy - 1) * N + fx + i] = 2;
      if (i > -3 && i < 3) layer[yy * N + fx + i] = 1;
    }
  }
  stampLayer(3, 1);

  // Clean outer double-safe ink rim and crisp shadow grounding check
  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r;
    const m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.8;
      const sy = y0 - k;
      const r = k < h * 0.72 ? 3.2 : 2.1;
      if (sy > 9 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
      }
    }
    if (r >= 6) {
      plot(cx - 2, cy - 2, 1); plot(cx + 2, cy - 2, 1);
      plot(cx - 2, cy + 2, 1); plot(cx + 2, cy + 2, 1);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Diagonal crisp sheen sweeping across dark roasted nori
    const sw = (f % 24) * 5.6 - 24;
    for (let i = 0; i < noriPixels.length; i++) {
      const idx = noriPixels[i];
      const x = idx % N, y = (idx / N) | 0;
      const d = (x - 42) * 0.85 + (y - 84) * 0.65 - sw;
      if (d >= 0 && d < 5.5) grid[idx] = 2;
      else if (d >= 5.5 && d < 10.5) grid[idx] = ((x + y) & 1) === 0 ? 2 : 1;
    }

    // Gentle rising cozy steam wisps
    drawSteam(47, 47, 29, f, 0);
    drawSteam(79, 28, 17, f, 2.1);
    drawSteam(111, 50, 29, f, 1.0);

    // Warm roasted oil & nori sparkles
    const r1 = Math.round(8 * pulse((f + 42) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(71, 41, r1);
    const r2 = Math.round(8 * pulse((f + 20) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(95, 101, r2);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_salmon_onigiri_mono;
},
function(){
const food_tuna_mayo_onigiri_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);
  const noriPixels = [];

  function stamp(dst, src, thick, edgeVal = 1) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (src[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (src[i - k] || src[i + k] || src[i - k * N] || src[i + k * N]) hit = true;
        }
        if (hit && edgeVal) dst[i] = edgeVal;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (src[i]) {
        dst[i] = src[i];
        src[i] = 0;
      }
    }
  }

  function inBody(x, y) {
    const t = (y - 38) / 93;
    if (t < 0 || t > 1) return false;
    let hw = 17 + 53 * Math.pow(Math.min(1, t * 1.15), 0.72);
    if (t > 0.8) {
      const b = (t - 0.8) / 0.2;
      hw *= 1 - 0.26 * b * b;
    }
    if (y < 52) {
      const u = (52 - y) / 14;
      hw *= Math.sqrt(Math.max(0.12, 1 - u * u * 0.4));
    }
    return Math.abs(x - 78) <= hw;
  }

  // Soft hatched contact shadow
  for (let y = 130; y <= 144; y++) {
    for (let x = 18; x <= 138; x++) {
      const u = (x - 78) / 56, v = (y - 137) / 6.5;
      const d = u * u + v * v;
      if (d > 1) continue;
      if ((y & 1) === 0 && bayer(x, y) < (d < 0.45 ? 0.92 : 0.48)) base[y * N + x] = 1;
    }
  }

  // Exposed plump white rice shoulders and bottom corner tips
  for (let y = 37; y <= 132; y++) {
    for (let x = 12; x <= 144; x++) {
      if (!inBody(x, y)) continue;
      const nx = (x - 72) / 58, ny = (y - 68) / 56;
      let dark = Math.max(0, 0.03 + 0.14 * nx + 0.08 * ny);
      const grain = h2(Math.floor(x / 4), Math.floor(y / 3));
      if (grain > 0.86) dark += 0.14;
      if (nx > 0.5 && ((x + y) % 5 === 0)) dark += 0.18;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.55) ? 1 : 2;
    }
  }
  for (const [gx, gy] of [[52, 60], [46, 72], [104, 62], [110, 74], [30, 114], [126, 115]]) {
    for (let a = -3; a <= 3; a++) {
      if (inBody(gx + a, gy + 2)) {
        layer[gy * N + gx + a] = 2;
        if (Math.abs(a) <= 2) layer[(gy + 2) * N + gx + a] = 1;
      }
    }
  }
  stamp(base, layer, 3, 1);

  // Glossy black nori wrapping lower 3/4 with V-pocket opening for tuna mayo
  for (let y = 58; y <= 132; y++) {
    for (let x = 13; x <= 143; x++) {
      if (!inBody(x, y)) continue;
      const dx = Math.abs(x - 78);
      if (y < 82 && dx > 31 + (y - 58) * 1.4) continue;
      if (y < 82 && dx < 26 - (y - 58) * 0.8) continue;
      if (y > 111 && dx > 48 - (y - 111) * 0.95) continue;

      const nx = (x - 72) / 52;
      const fib = h2(x >> 1, y >> 1);
      let inkP = 0.91 + 0.12 * nx;
      if (y <= 60) inkP -= 0.25;
      if (y >= 122 && y <= 125) inkP -= 0.34;
      if (fib < 0.16 && (y % 3 === 0)) inkP -= 0.54;
      if (((x * 3 + y * 5) % 23 === 0) && nx < 0.3) inkP -= 0.32;
      if (y > 126) inkP = 0.98;
      // Crisp white folded edge along inner V-pocket mouth
      if (y < 83 && Math.abs(dx - (26 - (y - 58) * 0.8)) < 2.2) inkP = 0.0;
      layer[y * N + x] = bayer(x, y) < clamp(inkP, 0.0, 0.99) ? 1 : 2;
      noriPixels.push(y * N + x);
    }
  }
  stamp(base, layer, 2, 1);

  // Crisp paper-white rim inside the V-opening collar
  for (let y = 63; y <= 78; y++) {
    for (let x = 50; x <= 106; x++) {
      const u = (x - 78) / 29, v = (y - 70) / 8.5;
      if (u * u + v * v <= 1 && v > 0.2) base[y * N + x] = 2;
    }
  }

  const grid = new Uint8Array(N * N);
  const mayoBuf = new Uint8Array(N * N);

  function ellBuf(buf, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) buf[y * N + x] = fn(x, y, u, v);
      }
    }
  }

  // Draw creamy plump tuna mayo dollop (animated jiggle + squash)
  function drawMayo(dy, sq) {
    mayoBuf.fill(0);
    const rx = 29 + sq * 1.8;
    const ry = 19 - sq * 1.2;
    const cy = 54 + dy;

    const mayoShade = (x, y, u, v) => {
      let dark = Math.max(0, 0.04 + 0.16 * u + 0.22 * v);
      if (u < -0.2 && v < -0.15) dark = 0;
      if (v > 0.55) dark += 0.26;
      return bayer(x, y) < clamp(dark, 0, 0.65) ? 1 : 2;
    };

    ellBuf(mayoBuf, 78, cy + 7, rx, ry * 0.72, mayoShade);
    ellBuf(mayoBuf, 76, cy - 3, rx * 0.78, ry * 0.76, mayoShade);
    ellBuf(mayoBuf, 78, cy - 14, 11.5, 7.6, mayoShade);

    // Shredded tuna flakes shaded with fine diagonal woodcut hatching
    const chunks = [
      [64, cy + 7, 7.2, 4.4],
      [88, cy + 9, 7.8, 4.6],
      [71, cy - 2, 6.0, 3.8],
      [84, cy - 7, 5.8, 3.6],
      [76, cy + 12, 5.4, 3.1],
      [95, cy + 2, 5.0, 3.2],
      [60, cy + 1, 4.6, 3.0]
    ];
    for (const [cx, cy2, crx, cry] of chunks) {
      ellBuf(mayoBuf, cx, cy2, crx, cry, (x, y, u, v) => {
        if (u * u + v * v > 0.72) return 1;
        const hatch = ((x + y) % 3 === 0) || (v > 0.2 && ((x - y) % 3 === 0));
        return hatch ? 1 : 2;
      });
    }

    // Cracked pepper flecks & crisp scallion specks
    for (const [px, py] of [[68, cy + 4], [81, cy + 2], [75, cy - 10], [89, cy + 5]]) {
      for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) {
        mayoBuf[(py + dj) * N + (px + di)] = 1;
      }
    }
    // High-gloss creamy highlight arc
    for (let i = 0; i < 9; i++) {
      const hx = 63 + i, hy = Math.round(cy - 10 + i * 0.35);
      mayoBuf[hy * N + hx] = 2;
      mayoBuf[(hy + 1) * N + hx] = 2;
    }

    stamp(grid, mayoBuf, 3, 1);
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.18 - f * Math.PI / 24 + phase) * 4.5;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.0;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Sweeping gloss across black nori
    const sw = (f % 24) * 6.0 - 26;
    for (let i = 0; i < noriPixels.length; i++) {
      const idx = noriPixels[i];
      const x = idx % N, y = (idx / N) | 0;
      const d = (x - 32) * 0.8 + (y - 68) * 0.65 - sw;
      if (d >= 0 && d < 5.2) grid[idx] = 2;
      else if (d >= 5.2 && d < 10.0) grid[idx] = ((x + y) & 1) === 0 ? 2 : 1;
    }

    // Creamy tuna mayo jiggle & soft bounce
    const w = Math.sin(f * Math.PI / 12);
    const dy = Math.round(-2 * w);
    const sq = w < -0.35 ? 1 : w > 0.35 ? -0.6 : 0;
    drawMayo(dy, sq);

    // Rising steam on left and right flanks
    drawSteam(40, 56, 30, f, 0);
    drawSteam(116, 56, 30, f, 1.4);

    const r1 = Math.round(8 * pulse((f + 38) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(64, 38 + dy, r1);
    const r2 = Math.round(7 * pulse((f + 14) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(103, 102, r2);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tuna_mayo_onigiri_mono;
},
function(){
const food_fried_karaage_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  // Ground shadow
  for (let y = 128; y <= 145; y++) {
    for (let x = 18; x <= 138; x++) {
      const u = (x - 78) / 57, v = (y - 136) / 8;
      const d = u * u + v * v;
      if (d > 1) continue;
      if ((y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Japanese ceramic dish with cobalt-style dark rim dashes
  for (let y = 78; y <= 137; y++) {
    for (let x = 15; x <= 141; x++) {
      const u = (x - 78) / 62, v = (y - 108) / 28;
      if (u * u + v * v <= 1) {
        let dark = 0.08 + 0.16 * u + 0.34 * v;
        if (v > 0.35 && ((x + y) % 4 === 0)) dark += 0.25;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.85) ? 1 : 2;
      }
    }
  }
  for (let y = 76; y <= 132; y++) {
    for (let x = 15; x <= 141; x++) {
      const u = (x - 78) / 61, v = (y - 103) / 25.5;
      const d = u * u + v * v;
      if (d > 1) continue;
      if (d > 0.84) {
        const ang = Math.atan2(v, u);
        const dash = Math.sin(ang * 16) > 0.25;
        layer[y * N + x] = dash ? 1 : 2;
      } else if (d > 0.72) {
        layer[y * N + x] = bayer(x, y) < (v > 0 ? 0.28 : 0.14) ? 1 : 2;
      } else {
        layer[y * N + x] = bayer(x, y) < 0.04 ? 1 : 2;
      }
    }
  }
  // Plate contact shadows beneath food
  for (let y = 90; y <= 122; y++) {
    for (let x = 28; x <= 126; x++) {
      const d1 = ((x - 70) / 38) ** 2 + ((y - 103) / 14) ** 2;
      const d2 = ((x - 104) / 19) ** 2 + ((y - 111) / 9) ** 2;
      if (d1 < 1 || d2 < 1) {
        if (bayer(x, y) < 0.42 || ((x - y) % 3 === 0)) layer[y * N + x] = 1;
      }
    }
  }
  stamp(3);

  // Shredded cabbage mound at back-left with crisp curly lines
  for (let y = 58; y <= 98; y++) {
    for (let x = 18; x <= 74; x++) {
      const u = (x - 45) / 27, v = (y - 80) / 18;
      const u2 = (x - 32) / 15, v2 = (y - 86) / 11;
      if (u * u + v * v > 1 && u2 * u2 + v2 * v2 > 1) continue;
      const rib = Math.sin(x * 0.42 - y * 0.36 + Math.sin(y * 0.18) * 1.8);
      let dark = rib > 0.42 ? 0.85 : rib < -0.5 ? 0.0 : 0.2;
      if (v > 0.35) dark += 0.25;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.96) ? 1 : 2;
    }
  }
  stamp(2);

  // Craggy crispy fried karaage piece generator
  function drawKaraage(cx, cy, rx, ry, seed) {
    const bumps = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + seed * 0.85;
      bumps.push([
        cx + Math.cos(a) * rx * (0.68 + h2(i, seed) * 0.26),
        cy + Math.sin(a) * ry * (0.68 + h2(seed, i) * 0.26),
        7.5 + h2(i + 7, seed) * 4.5
      ]);
    }
    const pad = 15;
    for (let y = Math.floor(cy - ry - pad); y <= Math.ceil(cy + ry + pad); y++) {
      for (let x = Math.floor(cx - rx - pad); x <= Math.ceil(cx + rx + pad); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        let hit = u * u + v * v <= 1;
        if (!hit) {
          for (const [bx, by, br] of bumps) {
            if ((x - bx) * (x - bx) + (y - by) * (y - by) <= br * br) {
              hit = true;
              break;
            }
          }
        }
        if (!hit) continue;

        const crag = Math.sin((x + seed * 7) * 0.32) * Math.cos((y - seed * 5) * 0.36);
        const grit = h2(Math.floor(x / 2) + seed * 11, Math.floor(y / 2)) - 0.5;
        let dark = 0.42 + 0.24 * u + 0.32 * v + crag * 0.26 + grit * 0.3;
        // Crispy cross-hatched deep crevices on lower side
        if (v > 0.3 && ((x + y) % 4 === 0 || (x - y) % 5 === 0)) dark += 0.26;
        // Dark crunchy valleys
        if (crag > 0.52) dark += 0.34;
        // Sunlit crispy ridges stay crisp paper white
        if (u < 0.15 && v < 0.12 && crag < -0.25) dark = 0.02;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.96) ? 1 : 2;
      }
    }
    // Hand-engraved crispy batter nub accents
    for (let i = 0; i < 10; i++) {
      const gx = Math.round(cx + (h2(i, seed + 13) - 0.5) * rx * 1.45);
      const gy = Math.round(cy + (h2(seed + 17, i) - 0.55) * ry * 1.25);
      for (let dj = 0; dj <= 2; dj++) for (let di = 0; di <= 2; di++) {
        if (layer[(gy + dj) * N + gx + di]) {
          layer[(gy + dj) * N + gx + di] = (di + dj <= 1) ? 2 : 1;
        }
      }
    }
    stamp(3);
  }

  // Three piled crispy pieces: back-left, back-right, hero front-center
  drawKaraage(62, 69, 22, 17, 1);
  drawKaraage(93, 75, 21, 16, 2);
  drawKaraage(72, 95, 25, 19, 3);

  // Fresh lemon wedge perched at front-right
  for (let y = 85; y <= 118; y++) {
    for (let x = 89; x <= 128; x++) {
      const dx = x - 108, dy = y - 92;
      const dist = Math.hypot(dx, dy);
      if (dy < -2 || dist > 20.5 || dx * 0.25 + dy < -1.5) continue;
      if (dist > 16.5) {
        // Textured lemon peel
        const dimp = h2(x >> 1, y >> 1) > 0.68 || dy > 11;
        layer[y * N + x] = dimp ? 1 : 2;
      } else if (dist > 13.6) {
        // White pith ring
        layer[y * N + x] = 2;
      } else {
        // Translucent pulp wedges separated by white ribs
        const ang = Math.atan2(dy, dx);
        const seg = Math.abs(Math.sin(ang * 4.5));
        if (seg < 0.16 && dist > 2.5) {
          layer[y * N + x] = 2;
        } else {
          const dens = 0.16 + 0.18 * (dist / 13.6) + (seg > 0.7 ? 0.12 : 0);
          layer[y * N + x] = bayer(x, y) < dens ? 1 : 2;
        }
      }
    }
  }
  stamp(3);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.6;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Glistening lemon juice droplet trembling & falling along rim
    const lt = f % 24;
    const dropY = 109 + Math.min(8, Math.floor(lt * 0.4));
    if (lt < 20) {
      disc(114, dropY, 4.2, 1);
      disc(114, dropY, 2.4, 2);
      plot(113, dropY - 1, 2);
    }

    // Crisp freshly-fried oil sparkles
    const r1 = Math.round(7 * pulse((f + 42) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(60, 58, r1);
    const r2 = Math.round(8 * pulse((f + 22) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(82, 88, r2);
    const r3 = Math.round(6 * pulse((f + 32) % 48, 0, 3, 5, 9));
    if (r3 >= 2) star(117, 96, r3);

    // Warm rising steam curls
    drawSteam(52, 48, 30, f, 0);
    drawSteam(82, 47, 32, f, 2.1);
    drawSteam(107, 56, 26, f, 1.0);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_karaage_mono;
},
function(){
const food_ginger_pork_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);
  const glazePixels = [];

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  // Contact shadow
  for (let y = 126; y <= 144; y++) {
    for (let x = 14; x <= 142; x++) {
      const u = (x - 78) / 62, v = (y - 135) / 8.5;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Crisp wide white diner plate
  ell(78, 105, 65, 30, 0, (x, y, u, v) => {
    let dark = 0.1 + 0.18 * u + 0.35 * v;
    if (v > 0.3 && ((x + y) % 4 === 0)) dark += 0.25;
    return bayer(x, y) < clamp(dark, 0, 0.85) ? 1 : 2;
  });
  ell(78, 100, 64, 27, 0, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.84) return v > 0.25 ? (bayer(x, y) < 0.18 ? 1 : 2) : 2;
    if (d > 0.72) return (x + y) % 4 === 0 ? 1 : 2;
    return bayer(x, y) < 0.03 ? 1 : 2;
  });
  // Rich glossy ginger-soy sauce pool on the plate
  ell(88, 102, 36, 15.5, 0, (x, y, u, v) => {
    const d = u * u + v * v;
    return d < 0.65 ? 1 : (bayer(x, y) < 0.72 ? 1 : 2);
  });
  stamp(3);

  // Shredded fresh cabbage mound back-left
  ell(47, 77, 29, 20, 0, (x, y, u, v) => {
    const strand = Math.sin(x * 0.36 + y * 0.44 + Math.cos(x * 0.14) * 1.4);
    let dark = strand > 0.45 ? 0.82 : strand < -0.45 ? 0.0 : 0.18;
    if (v > 0.35) dark += 0.25;
    return bayer(x, y) < clamp(dark, 0, 0.94) ? 1 : 2;
  });
  stamp(2);

  // Glossy cherry tomato nestled front-left with bold ink shading & glossy shine
  ell(42, 102, 14.5, 13, 0, (x, y, u, v) => {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let dark = 0.76 - 0.52 * (-0.4 * u - 0.5 * v + 0.72 * z);
    if (u > -0.58 && u < -0.18 && v > -0.62 && v < -0.2) dark = 0; // glossy specular highlight
    if (v > 0.45) dark += 0.25;
    return bayer(x, y) < clamp(dark, 0, 0.96) ? 1 : 2;
  });
  // Calyx star cap
  for (let i = -8; i <= 8; i++) {
    const cy = 91 - Math.round(Math.abs(i) * 0.25);
    layer[cy * N + 42 + i] = 1;
    layer[(cy - 1) * N + 42 + i] = 1;
  }
  for (let k = 0; k < 6; k++) {
    layer[(87 + k) * N + 42] = 1;
    layer[(87 + k) * N + 43] = 1;
  }
  stamp(2);

  // Caramelized onion ribbons peeking behind pork
  ell(82, 69, 28, 10, 0.2, (x, y, u, v) => {
    const rib = Math.sin(x * 0.32 - y * 0.42);
    return bayer(x, y) < (rib > 0.2 ? 0.58 : 0.16) ? 1 : 2;
  });
  stamp(2);

  // Three overlapping glazed ginger pork loin slices
  function porkSlice(cx, cy, rx, ry, ang, seed) {
    ell(cx, cy, rx, ry, ang, (x, y, u, v) => {
      // Creamy pale fat rim running along upper edge
      const fat = v < -0.46 + Math.sin(u * 3 + seed) * 0.1;
      if (fat) {
        return bayer(x, y) < (u > 0.4 ? 0.18 : 0.04) ? 1 : 2;
      }
      const grain = Math.sin((x + y * 0.65 + seed * 5) * 0.38);
      const n = (h2(x >> 1, y >> 1) - 0.5) * 0.18;
      let dark = 0.46 + 0.24 * u + 0.26 * v + grain * 0.16 + n;
      // Crisp seared dark border
      if (u * u + v * v > 0.72 && u > -0.25) dark += 0.38;
      if (v > 0.35 && ((x - y) % 3 === 0)) dark += 0.22;
      if (u * u + v * v < 0.45 && dark > 0.28 && dark < 0.72) glazePixels.push(y * N + x);
      return bayer(x, y) < clamp(dark, 0, 0.96) ? 1 : 2;
    });
    stamp(3);
  }

  porkSlice(79, 77, 29, 14.5, -0.34, 1);
  porkSlice(100, 88, 29.5, 14.5, -0.21, 2);
  porkSlice(83, 102, 31, 14, -0.14, 3);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.7;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Sweeping teriyaki sheen across the glazed pork slices
    const sw = (f % 24) * 5.2 - 18;
    for (let i = 0; i < glazePixels.length; i++) {
      const idx = glazePixels[i];
      const x = idx % N, y = (idx / N) | 0;
      const d = (x - 60) + (y - 70) * 0.75 - sw;
      if (d >= 0 && d < 5.0) grid[idx] = 2;
      else if (d >= 5.0 && d < 8.5) grid[idx] = ((x + y) & 1) === 0 ? 2 : 1;
    }

    const r1 = Math.round(8 * pulse((f + 40) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(90, 82, r1);
    const r2 = Math.round(7 * pulse((f + 16) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(36, 95, r2);

    drawSteam(62, 54, 30, f, 0);
    drawSteam(90, 56, 32, f, 2.2);
    drawSteam(114, 65, 26, f, 1.1);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_ginger_pork_mono;
},
function(){
const food_pork_miso_soup_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  // Ground shadow
  for (let y = 132; y <= 145; y++) {
    for (let x = 36; x <= 120; x++) {
      const u = (x - 78) / 40, v = (y - 138) / 6;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Lacquerware pedestal foot ring
  for (let y = 119; y <= 135; y++) {
    const hw = 27 + (y - 119) * 0.35;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const nx = (x - 78) / hw;
      if (nx < -0.52 && nx > -0.78 && y > 123 && y < 133) layer[y * N + x] = 2;
      else layer[y * N + x] = (y === 120 || nx > -0.2 || bayer(x, y) < 0.85) ? 1 : 2;
    }
  }
  stamp(2);

  // Curved deep black lacquer bowl with dramatic left highlight & golden accent band
  for (let y = 63; y <= 124; y++) {
    const t = (y - 63) / 61;
    const hw = 57.5 * Math.sqrt(Math.max(0.22, 1 - Math.pow(t, 2.0) * 0.78));
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const nx = (x - 78) / hw;
      // Sleek curved maki-e accent line following bowl contour
      const bandY = Math.round(97 + 9.5 * Math.sqrt(Math.max(0, 1 - nx * nx)));
      if (Math.abs(y - bandY) <= 1.2 && Math.abs(nx) < 0.92) {
        layer[y * N + x] = ((x & 3) !== 0 || nx < 0.15) ? 2 : 1;
        continue;
      }
      if (Math.abs(y - (bandY + 4)) === 0 && Math.abs(nx) < 0.85) {
        layer[y * N + x] = ((x & 1) === 0) ? 2 : 1;
        continue;
      }
      // Glossy vertical lacquer specular streak on left cheek
      if (nx > -0.7 && nx < -0.5 && t > 0.16 && t < 0.76) {
        layer[y * N + x] = 2;
        continue;
      }
      if (nx > -0.48 && nx < -0.41 && t > 0.22 && t < 0.68) {
        layer[y * N + x] = ((y & 1) === 0) ? 2 : 1;
        continue;
      }
      const shade = 0.84 + 0.18 * nx + 0.08 * t;
      layer[y * N + x] = bayer(x, y) < clamp(shade, 0.72, 0.99) ? 1 : 2;
    }
  }

  // Vermilion-style inner rim band (crisp white outer lip + hatched rim + broth)
  ell(78, 66, 57, 22, 0, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.91) return v < 0 ? 2 : 1;
    if (d > 0.8) return (x + y) % 3 === 0 ? 2 : 1;
    if (d > 0.72) return 1;
    // Hearty miso broth surface in warm woodcut mid-tone
    const dens = 0.34 + 0.16 * d + 0.14 * u;
    return bayer(x, y) < clamp(dens, 0.2, 0.68) ? 1 : 2;
  });
  stamp(3);

  // Hearty tonjiru ingredients cleanly sculpted over the broth
  // Quarter-moon white daikon radish slices
  ell(54, 67, 13.5, 9.6, -0.3, (x, y, u, v) => (v > 0.18 ? 0 : (bayer(x, y) < (u > 0.3 ? 0.12 : 0.0) ? 1 : 2)));
  ell(101, 71, 12.2, 8.6, 0.38, (x, y, u, v) => (v > 0.18 ? 0 : (bayer(x, y) < (u > 0.3 ? 0.15 : 0.02) ? 1 : 2)));
  stamp(2);

  // Carrot slices (textured diagonal hatching)
  ell(76, 59, 10.5, 7.2, 0.2, (x, y, u, v) => (((x + y) % 3 === 0 || bayer(x, y) < 0.2 + 0.2 * v) ? 1 : 2));
  ell(48, 76, 8.5, 5.8, -0.45, (x, y, u, v) => (((x + y) % 3 === 0 || bayer(x, y) < 0.2 + 0.2 * v) ? 1 : 2));
  ell(95, 62, 8.2, 5.6, 0.3, (x, y, u, v) => (((x + y) % 3 === 0 || bayer(x, y) < 0.22 + 0.2 * v) ? 1 : 2));
  stamp(2);

  // Earthy burdock (gobou) ribbons
  ell(67, 77, 10, 4.2, -0.4, (x, y, u) => (bayer(x, y) < (u > 0.2 ? 0.85 : 0.58) ? 1 : 2));
  ell(90, 79, 9.2, 4.0, 0.35, (x, y, u) => (bayer(x, y) < (u > 0.2 ? 0.82 : 0.56) ? 1 : 2));
  stamp(2);

  // Tender curled pork slices
  ell(80, 69, 12.5, 6.4, -0.25, (x, y, u, v) => {
    if (v < -0.2) return bayer(x, y) < 0.08 ? 1 : 2;
    return ((x - y) % 4 === 0 || bayer(x, y) < 0.36) ? 1 : 2;
  });
  ell(62, 69, 8.8, 5.0, 0.28, (x, y, u, v) => {
    if (v < -0.15) return bayer(x, y) < 0.08 ? 1 : 2;
    return ((x - y) % 4 === 0 || bayer(x, y) < 0.38) ? 1 : 2;
  });
  stamp(2);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  // Hollow sliced green onion ring floating on soup
  function negi(cx, cy) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = (dx / 5.4) ** 2 + (dy / 4.2) ** 2;
        if (d <= 1.25 && d >= 0.72) plot(cx + dx, cy + dy, 1);
        else if (d < 0.72 && d >= 0.24) plot(cx + dx, cy + dy, 2);
        else if (d < 0.24) plot(cx + dx, cy + dy, 1);
      }
    }
  }

  function oilDrop(cx, cy, bright) {
    disc(cx, cy, bright ? 3.2 : 2.3, 1);
    disc(cx, cy, bright ? 1.9 : 1.1, 2);
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.18 - f * Math.PI / 24 + phase) * 5.0;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.3 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    const b1 = Math.round(Math.sin(f * Math.PI / 12) * 1.5);
    const b2 = Math.round(Math.sin(f * Math.PI / 12 + 2.1) * 1.5);
    const b3 = Math.round(Math.sin(f * Math.PI / 12 + 4.2) * 1.5);

    negi(66, 61 + b1);
    negi(83, 74 + b2);
    negi(104, 65 + b3);
    negi(51, 72 + b2);

    const p = f % 24;
    oilDrop(41, 66, p < 12);
    oilDrop(76, 77, p >= 8 && p < 20);
    oilDrop(113, 70, p >= 14);

    drawSteam(50, 50, 34, f, 0);
    drawSteam(78, 46, 36, f, 2.2);
    drawSteam(105, 51, 32, f, 1.1);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_pork_miso_soup_mono;
},
function(){
const food_chicken_nanban_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);
  const tartarMask = [];

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  // Contact shadow
  for (let y = 126; y <= 144; y++) {
    for (let x = 14; x <= 142; x++) {
      const u = (x - 78) / 62, v = (y - 135) / 8;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Oval ceramic plate with dark sage-style rim border
  ell(78, 106, 65, 29, 0, (x, y, u, v) => {
    let dark = 0.08 + 0.16 * u + 0.34 * v;
    if (v > 0.32 && ((x + y) % 4 === 0)) dark += 0.25;
    return bayer(x, y) < clamp(dark, 0, 0.85) ? 1 : 2;
  });
  ell(78, 101, 64, 26.5, 0, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.87) return ((x + y) % 2 === 0 || v > 0.2) ? 1 : 2;
    if (d > 0.78) return 2;
    if (d > 0.7) return (x + y) % 3 === 0 ? 1 : 2;
    return bayer(x, y) < 0.03 ? 1 : 2;
  });
  // Sweet vinegar glaze pool under chicken
  ell(80, 102, 40, 15.5, 0, (x, y, u, v) => {
    return (u * u + v * v < 0.65) ? 1 : (bayer(x, y) < 0.72 ? 1 : 2);
  });
  stamp(3);

  // Ruffled lettuce leaves peeking left and right
  for (const [lx, ly, rx, ry, a] of [
    [38, 84, 18, 12.5, -0.4],
    [54, 70, 19.5, 13, -0.15],
    [113, 84, 17, 11.5, 0.35],
    [94, 72, 18, 11.5, 0.2]
  ]) {
    ell(lx, ly, rx, ry, a, (x, y, u, v) => {
      const ruff = Math.sin(Math.atan2(v, u) * 5) * 0.25;
      let dark = 0.28 + 0.18 * u + 0.26 * v + ruff;
      if (Math.abs(v) < 0.12 && u > -0.6 && u < 0.5) dark = 0; // leaf vein
      else if (((x - y) % 4 === 0) && v > 0.1) dark += 0.28;
      return bayer(x, y) < clamp(dark, 0, 0.92) ? 1 : 2;
    });
  }
  stamp(2);

  // Glazed crispy chicken cutlet mound with slice grooves
  ell(78, 91, 41, 22.5, 0, (x, y, u, v) => {
    const bump = Math.sin(x * 0.28) * Math.cos(y * 0.32) * 0.18;
    const grit = (h2(x >> 1, y >> 1) - 0.5) * 0.24;
    const slice = (Math.abs(x - 61) < 1.6 || Math.abs(x - 82) < 1.6 || Math.abs(x - 101) < 1.6) && v > -0.18;
    if (slice) return 1;
    let dark = 0.44 + 0.22 * u + 0.32 * v + bump + grit;
    if (v > 0.45 && ((x + y) % 4 === 0 || (x - y) % 5 === 0)) dark += 0.28;
    if (v > 0.65) dark += 0.22;
    return bayer(x, y) < clamp(dark, 0.08, 0.96) ? 1 : 2;
  });
  stamp(3);

  // Thick creamy white tartar sauce with organic dripping lobes
  function blob(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, 0, (x, y, u, v) => {
      let dark = Math.max(0, 0.02 + 0.1 * u + 0.18 * v);
      if (v > 0.55) dark += 0.2;
      if (v < 0.08 && u < 0.35) tartarMask.push(y * N + x);
      return bayer(x, y) < clamp(dark, 0, 0.45) ? 1 : 2;
    });
  }
  blob(76, 77, 34, 15);
  blob(54, 87, 10.5, 9.2);
  blob(73, 92, 9.2, 10.5);
  blob(95, 89, 10, 9.5);
  blob(109, 82, 7.6, 7.0);

  // Chopped boiled egg morsels (delicate stipple oval rings)
  for (const [ex, ey] of [[61, 75], [80, 70], [95, 76], [71, 86], [88, 84], [52, 84]]) {
    ell(ex, ey, 4.2, 3.2, 0.2, (x, y, u, v) => {
      const d = u * u + v * v;
      if (d > 0.68) return 1;
      return bayer(x, y) < 0.22 ? 1 : 2;
    });
  }
  // Tiny vivid dark chopped parsley flecks
  for (const [gx, gy] of [[66, 73], [78, 79], [90, 73], [73, 89], [59, 81], [100, 79], [83, 81], [67, 79]]) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 1) layer[(gy + dy) * N + (gx + dx)] = 1;
    }
  }
  stamp(3);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.8;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Subtle creamy sheen pulse crossing tartar dome (visible as crisp white highlight ridge)
    const sw = (f % 24) * 4.8 - 20;
    for (let i = 0; i < tartarMask.length; i++) {
      const idx = tartarMask[i];
      const x = idx % N, y = (idx / N) | 0;
      const d = (x - 48) + (y - 68) * 0.65 - sw;
      if (d >= 0 && d < 3.5 && base[idx] === 1) grid[idx] = 2;
      else if (d >= 3.5 && d < 6.0 && ((x + y) & 1) === 0) grid[idx] = 1;
    }

    // Glossy tartar drip bead softly swelling at front lobe
    const dripY = 100 + Math.round(Math.sin(f * Math.PI / 24) * 2.2);
    disc(73, dripY, 4.2, 1);
    disc(73, dripY, 2.3, 2);

    const r1 = Math.round(8 * pulse((f + 42) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(68, 69, r1);
    const r2 = Math.round(7 * pulse((f + 18) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(108, 90, r2);

    drawSteam(52, 54, 30, f, 0);
    drawSteam(79, 49, 32, f, 2.2);
    drawSteam(107, 56, 28, f, 1.1);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_chicken_nanban_mono;
},
function(){
const food_mackerel_miso_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);
  const poolPixels = [];
  const skinPixels = [];

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function inPoly(px, py, pts) {
    let ok = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ok = !ok;
    }
    return ok;
  }

  function lineTo(x0, y0, x1, y1, val, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx >= 4 && yy >= 4 && xx < N - 4 && yy < N - 4) layer[yy * N + xx] = val;
        }
      }
    }
  }

  // Contact shadow
  for (let y = 126; y <= 144; y++) {
    for (let x = 16; x <= 140; x++) {
      const u = (x - 78) / 59, v = (y - 135) / 8;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Deep indigo-style stoneware oval dish (dark hatched wall, pale rim top)
  for (let y = 73; y <= 136; y++) {
    for (let x = 14; x <= 142; x++) {
      const u = (x - 78) / 62, v = (y - 104) / 30;
      if (u * u + v * v <= 1) {
        let dark = 0.68 + 0.16 * u + 0.22 * v;
        if (u < -0.25 && v > 0 && ((x + y) % 3 === 0)) dark -= 0.28;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0.35, 0.96) ? 1 : 2;
      }
    }
  }
  for (let y = 70; y <= 125; y++) {
    for (let x = 16; x <= 140; x++) {
      const u = (x - 78) / 60, v = (y - 97) / 26;
      const d = u * u + v * v;
      if (d > 1) continue;
      if (d > 0.86) {
        layer[y * N + x] = v < 0 ? 2 : (bayer(x, y) < 0.65 ? 1 : 2);
      } else if (d > 0.72) {
        layer[y * N + x] = bayer(x, y) < 0.12 ? 1 : 2;
      } else {
        layer[y * N + x] = bayer(x, y) < 0.04 ? 1 : 2;
      }
    }
  }
  // Glossy dark amber miso sauce pool
  for (let y = 78; y <= 118; y++) {
    for (let x = 28; x <= 128; x++) {
      const u = (x - 78) / 48, v = (y - 98) / 19;
      const d = u * u + v * v;
      if (d > 1) continue;
      const dark = 0.68 + 0.24 * d + 0.08 * u;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0.6, 0.96) ? 1 : 2;
      if (d < 0.78 && v > 0.04) poolPixels.push(y * N + x);
    }
  }
  stamp(3);

  // Thick flaky side flesh of mackerel fillet
  const fleshPoly = [
    [29, 96], [34, 82], [60, 68], [103, 68], [126, 80], [128, 99],
    [112, 108], [64, 110], [36, 105]
  ];
  for (let y = 66; y <= 112; y++) {
    for (let x = 26; x <= 130; x++) {
      if (!inPoly(x, y, fleshPoly)) continue;
      let dark = 0.16 + (y - 78) * 0.012 + (x - 62) * 0.003;
      if (y > 97 && ((x + y) % 4 === 0)) dark += 0.2;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0.04, 0.62) ? 1 : 2;
    }
  }

  // Silvery dorsal mackerel skin with bold diagonal tiger stripes
  const skinPoly = [
    [32, 87], [43, 73], [72, 63], [107, 65], [126, 77], [121, 91],
    [93, 96], [56, 96], [34, 92]
  ];
  for (let y = 61; y <= 98; y++) {
    for (let x = 30; x <= 128; x++) {
      if (!inPoly(x, y, skinPoly)) continue;
      const stripe = Math.sin((x + y * 1.15) * 0.32 + Math.sin(y * 0.24) * 1.2);
      let dark = 0.12 + (x - 60) * 0.004 + (y - 68) * 0.008;
      if (stripe > 0.32) dark = 0.88;
      else if (stripe > 0.05 && ((x - y) % 3 === 0)) dark += 0.25;
      else if (y < 75) skinPixels.push(y * N + x);
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.96) ? 1 : 2;
    }
  }
  // Classic Japanese X-score slashes glistening with dark miso glaze
  lineTo(62, 67, 96, 91, 1, 5);
  lineTo(64, 67, 97, 90, 2, 1);
  lineTo(96, 67, 62, 91, 1, 5);
  lineTo(97, 67, 64, 90, 2, 1);
  stamp(3);

  // Glossy miso glaze drips along fillet side
  for (const [mx, my, len] of [[48, 90, 14], [64, 92, 12], [81, 92, 16], [102, 90, 14]]) {
    for (let k = 0; k < len; k++) {
      for (let w = 0; w < 4; w++) {
        base[(my + k) * N + (mx + w)] = (w === 1 && k > len - 5) ? 2 : 1;
      }
    }
  }

  // Curled fine white scallion threads (shiraga-negi) + needle ginger shreds
  const threads = [
    [64, 58, 86, 69, 2, 2],
    [70, 56, 92, 65, 2, 2],
    [80, 56, 61, 69, 2, 2],
    [83, 58, 98, 67, 2, 2],
    [60, 62, 87, 62, 2, 1],
    [69, 66, 91, 60, 2, 1],
    [74, 69, 90, 71, 2, 1]
  ];
  for (const [x0, y0, x1, y1, val, w] of threads) {
    lineTo(x0, y0, x1, y1, val, w);
  }
  stamp(2);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.8;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Rich glossy miso sheen sweeping across sauce pool and fish skin
    const sw = (f % 24) * 5.6 - 24;
    for (let i = 0; i < poolPixels.length; i++) {
      const idx = poolPixels[i];
      const x = idx % N, y = (idx / N) | 0;
      const d = (x - 36) + (y - 98) * 0.65 - sw;
      if (d >= 0 && d < 4.5) grid[idx] = 2;
      else if (d >= 4.5 && d < 8.5 && ((x + y) & 1) === 0) grid[idx] = 2;
    }
    for (let i = 0; i < skinPixels.length; i++) {
      const idx = skinPixels[i];
      const x = idx % N, y = (idx / N) | 0;
      const d = (x - 42) + (y - 66) * 0.6 - sw;
      if (d >= 0 && d < 3.6) grid[idx] = 2;
    }

    const r1 = Math.round(7 * pulse((f + 42) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(54, 79, r1);
    const r2 = Math.round(8 * pulse((f + 20) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(106, 104, r2);

    drawSteam(50, 52, 32, f, 0);
    drawSteam(82, 46, 33, f, 2.2);
    drawSteam(111, 56, 28, f, 1.1);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_mackerel_miso_mono;
},
function(){
const food_fried_horse_mackerel_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function inPoly(px, py, pts) {
    let ok = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ok = !ok;
    }
    return ok;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  // Contact shadow
  for (let y = 127; y <= 145; y++) {
    for (let x = 16; x <= 140; x++) {
      const u = (x - 78) / 59, v = (y - 136) / 8;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Crisp round white diner plate
  ell(78, 106, 63, 29, (x, y, u, v) => {
    let dark = 0.08 + 0.16 * u + 0.34 * v;
    if (v > 0.34 && ((x + y) % 4 === 0)) dark += 0.25;
    return bayer(x, y) < clamp(dark, 0, 0.85) ? 1 : 2;
  });
  ell(78, 101, 62, 26, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.81) return v < 0 ? 2 : (bayer(x, y) < 0.16 ? 1 : 2);
    if (d > 0.72) return (x + y) % 4 === 0 ? 1 : 2;
    return bayer(x, y) < 0.03 ? 1 : 2;
  });
  ell(68, 104, 33, 12, (x, y, u, v) => (bayer(x, y) < 0.42 || ((x - y) % 3 === 0)) ? 1 : 0);
  stamp(3);

  // Shredded cabbage mound back-left
  ell(45, 76, 27, 18, (x, y, u, v) => {
    const rib = Math.sin((x + y * 0.9) * 0.4 + Math.cos(x * 0.16) * 1.4);
    let dark = rib > 0.44 ? 0.84 : rib < -0.45 ? 0.0 : 0.18;
    if (v > 0.35) dark += 0.24;
    return bayer(x, y) < clamp(dark, 0, 0.95) ? 1 : 2;
  });
  stamp(2);

  // Small ceramic sauce dish front-right filled with dark glossy tonkatsu sauce
  ell(113, 109, 18, 12, (x, y, u, v) => (bayer(x, y) < (v > 0.2 ? 0.65 : 0.25) ? 1 : 2));
  ell(113, 105, 18, 10.5, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.75) return 2;
    if (u > -0.52 && u < -0.15 && v > -0.42 && v < -0.08) return 2;
    return 1;
  });
  stamp(3);

  // Fanned crispy horse mackerel tailfin sticking up-right
  const tailPoly = [
    [93, 81], [109, 57], [125, 48], [116, 68], [131, 70], [119, 82], [102, 88]
  ];
  for (let y = 45; y <= 92; y++) {
    for (let x = 90; x <= 135; x++) {
      if (!inPoly(x, y, tailPoly)) continue;
      const rib = Math.sin((y - 66) * 0.62 - (x - 104) * 0.24);
      let dark = 0.48 + (x - 104) * 0.012 + (rib > 0.35 ? 0.38 : -0.15);
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0.14, 0.96) ? 1 : 2;
    }
  }
  stamp(3);

  // Iconic butterflied heart-shaped ajifry body coated in coarse crispy panko
  const fishPoly = [
    [29, 92], [36, 77], [60, 65], [84, 72], [103, 82],
    [100, 92], [84, 103], [58, 113], [34, 108], [26, 98]
  ];
  for (let y = 62; y <= 116; y++) {
    for (let x = 23; x <= 106; x++) {
      if (!inPoly(x, y, fishPoly)) continue;
      // Crispy rough panko crumb grain pattern
      const cell = h2(Math.floor(x / 2), Math.floor(y / 2));
      const grit = (cell - 0.5) * 0.48;
      const ridge = Math.sin(x * 0.34 - y * 0.22) * 0.18;
      let dark = 0.38 + (x - 56) * 0.004 + (y - 80) * 0.012 + grit + ridge;
      // Central butterflied fold crease
      if (Math.abs((y - 91) + (x - 62) * 0.16) < 2.6 && x < 88) dark += 0.36;
      if (y > 100) dark += 0.22;
      if (y < 76 && grit < -0.05) dark = 0.0;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.96) ? 1 : 2;
    }
  }
  // Protruding crunchy panko shard nubs along body
  const panko = [
    [46, 72], [58, 68], [72, 74], [42, 86], [68, 84],
    [82, 80], [52, 101], [63, 96], [37, 101], [77, 99], [92, 83]
  ];
  for (const [bx, by] of panko) {
    for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 2; dx++) {
      const c = (dx + dy <= 0) ? 2 : 1;
      if (layer[(by + dy) * N + (bx + dx)]) layer[(by + dy) * N + (bx + dx)] = c;
    }
  }
  stamp(3);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.6;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.1 : 2.0;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    const r1 = Math.round(8 * pulse((f + 44) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(52, 76, r1);
    const r2 = Math.round(7 * pulse((f + 24) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(84, 82, r2);
    const r3 = Math.round(6 * pulse((f + 12) % 48, 0, 3, 5, 9));
    if (r3 >= 2) star(108, 101, r3);

    drawSteam(46, 53, 30, f, 0);
    drawSteam(72, 51, 32, f, 2.2);
    drawSteam(95, 57, 26, f, 1.1);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_horse_mackerel_mono;
},
function(){
const food_peperoncino_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);
  const oilPixels = [];

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  // Draw a rounded spaghetti strand coil with crisp dark under-shadow and bright oil top
  function coil(cx, cy, rx, ry, a0, a1, r) {
    const steps = Math.max(20, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 2.2));
    for (let pass = 0; pass < 2; pass++) {
      const rr = pass === 0 ? r + 1.8 : r;
      const rr2 = rr * rr;
      const m = Math.ceil(rr);
      for (let i = 0; i <= steps; i++) {
        const a = a0 + (a1 - a0) * i / steps;
        const sx = cx + Math.cos(a) * rx;
        const sy = cy + Math.sin(a) * ry;
        for (let dy = -m; dy <= m; dy++) {
          for (let dx = -m; dx <= m; dx++) {
            if (dx * dx + dy * dy > rr2 + 0.2) continue;
            const px = Math.round(sx + dx), py = Math.round(sy + dy);
            if (px < 4 || py < 4 || px >= N - 4 || py >= N - 4) continue;
            if (pass === 0) {
              layer[py * N + px] = 1;
            } else {
              const shade = dy > r * 0.35 ? 0.55 : dy > 0 ? 0.14 : 0.0;
              const v = bayer(px, py) < shade ? 1 : 2;
              layer[py * N + px] = v;
              if (dy <= 0 && v === 2) oilPixels.push(py * N + px);
            }
          }
        }
      }
    }
  }

  // Contact shadow
  for (let y = 127; y <= 144; y++) {
    for (let x = 22; x <= 134; x++) {
      const u = (x - 78) / 53, v = (y - 135) / 8;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Wide shallow white rimmed pasta bowl
  ell(78, 107, 63, 27, 0, (x, y, u, v) => {
    let dark = 0.08 + 0.18 * u + 0.36 * v;
    if (v > 0.32 && ((x + y) % 4 === 0)) dark += 0.25;
    return bayer(x, y) < clamp(dark, 0, 0.85) ? 1 : 2;
  });
  ell(78, 99, 63, 26, 0, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.72) return bayer(x, y) < (v > 0.2 ? 0.16 : 0.02) ? 1 : 2;
    if (d > 0.62) return (x + y) % 3 === 0 ? 1 : 2;
    // Glossy oil sheen well
    return d < 0.45 ? (bayer(x, y) < 0.28 ? 1 : 2) : 2;
  });
  stamp(3);

  // Twirled nest of fine spaghetti ribbons
  ell(78, 90, 42, 22, 0, () => 1);
  coil(78, 84, 35, 17.5, Math.PI, Math.PI * 2, 3.8);
  coil(76, 77, 29, 14.5, Math.PI * 0.9, Math.PI * 2.1, 3.9);
  coil(78, 89, 34, 17, 0.08, Math.PI - 0.08, 4.0);
  coil(80, 82, 26, 13, -0.2, Math.PI + 0.2, 3.8);
  coil(76, 75, 19.5, 10, -0.5, Math.PI * 1.4, 3.8);
  coil(78, 67, 13.5, 7.0, 0.3, Math.PI * 2.2, 3.6);
  coil(64, 92, 21, 9, 0.2, 2.6, 3.1);
  coil(92, 87, 20, 9, -0.8, 1.7, 3.1);
  stamp(3);

  // Toasted golden sliced garlic chips (clean bright silhouette)
  for (const [gx, gy, rx, ry, ang] of [
    [55, 76, 8.2, 5.0, -0.4],
    [98, 82, 7.6, 4.8, 0.5],
    [79, 63, 7.0, 4.2, -0.2]
  ]) {
    ell(gx, gy, rx, ry, ang, (x, y, u, v) => {
      const d = u * u + v * v;
      if (d > 0.72) return 1;
      return bayer(x, y) < (d > 0.45 ? 0.14 : 0.0) ? 1 : 2;
    });
  }
  stamp(1);

  // Bold dark sliced red chili rings with crisp paper-white inner seed dots
  for (const [cx, cy] of [[67, 87], [90, 72], [75, 97]]) {
    ell(cx, cy, 5.4, 4.0, 0, (x, y, u, v) => {
      const d = u * u + v * v;
      if (d < 0.26) return 2;
      if (d < 0.48 && v < 0) return 1;
      return bayer(x, y) < (v < 0 ? 0.76 : 0.98) ? 1 : 2;
    });
  }
  stamp(1);

  // Chopped parsley flecks
  for (const [px0, py0] of [
    [63, 67], [84, 62], [102, 73], [50, 86], [79, 79], [105, 89], [68, 75], [88, 93]
  ]) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 1) layer[(py0 + dy) * N + (px0 + dx)] = 1;
    }
    layer[(py0 - 1) * N + px0] = 2;
  }
  stamp(1);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.8;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Sparkling olive oil ripple gliding across spaghetti coils
    const sw = (f % 24) * 5.0 - 20;
    for (let i = 0; i < oilPixels.length; i++) {
      const idx = oilPixels[i];
      const x = idx % N, y = (idx / N) | 0;
      const d = (x - 48) + (y - 66) * 0.7 - sw;
      if (d >= 0 && d < 3.0) grid[idx] = 1;
      else if (d >= 3.0 && d < 7.0) grid[idx] = 2;
    }

    const r1 = Math.round(7 * pulse((f + 42) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(61, 69, r1);
    const r2 = Math.round(8 * pulse((f + 20) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(95, 79, r2);

    drawSteam(52, 51, 31, f, 0);
    drawSteam(78, 46, 33, f, 2.1);
    drawSteam(104, 53, 29, f, 1.0);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_peperoncino_mono;
},
function(){
const food_bolognese_pasta_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);
  const sauceGloss = [];

  function stamp(dst, src, thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (src[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (src[i - k] || src[i + k] || src[i - k * N] || src[i + k * N]) hit = true;
        }
        if (hit) dst[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (src[i]) {
        dst[i] = src[i];
        src[i] = 0;
      }
    }
  }

  function ellBuf(buf, cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) buf[y * N + x] = val;
        }
      }
    }
  }

  function coil(cx, cy, rx, ry, a0, a1, r) {
    const steps = Math.max(20, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 2.2));
    for (let pass = 0; pass < 2; pass++) {
      const rr = pass === 0 ? r + 1.8 : r;
      const rr2 = rr * rr, m = Math.ceil(rr);
      for (let i = 0; i <= steps; i++) {
        const a = a0 + (a1 - a0) * i / steps;
        const sx = cx + Math.cos(a) * rx, sy = cy + Math.sin(a) * ry;
        for (let dy = -m; dy <= m; dy++) {
          for (let dx = -m; dx <= m; dx++) {
            if (dx * dx + dy * dy > rr2 + 0.2) continue;
            const px = Math.round(sx + dx), py = Math.round(sy + dy);
            if (px < 4 || py < 4 || px >= N - 4 || py >= N - 4) continue;
            if (pass === 0) layer[py * N + px] = 1;
            else layer[py * N + px] = bayer(px, py) < (dy > r * 0.35 ? 0.56 : dy > 0 ? 0.14 : 0.0) ? 1 : 2;
          }
        }
      }
    }
  }

  // Contact shadow
  for (let y = 127; y <= 144; y++) {
    for (let x = 22; x <= 134; x++) {
      const u = (x - 78) / 53, v = (y - 135) / 8;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Warm rimmed pasta plate with classic bold rim stripe
  ellBuf(layer, 78, 107, 63, 27, 0, (x, y, u, v) => {
    let dark = 0.08 + 0.18 * u + 0.36 * v;
    if (v > 0.32 && ((x + y) % 4 === 0)) dark += 0.25;
    return bayer(x, y) < clamp(dark, 0, 0.85) ? 1 : 2;
  });
  ellBuf(layer, 78, 99, 63, 26, 0, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.87) return 2;
    if (d > 0.78) return ((x + y) % 2 === 0 || v > 0.2) ? 1 : 2;
    if (d > 0.65) return bayer(x, y) < 0.06 ? 1 : 2;
    return bayer(x, y) < 0.26 ? 1 : 2;
  });
  stamp(base, layer, 3);

  // Twirled spaghetti nest framing central sauce dome
  ellBuf(layer, 78, 91, 44, 22, 0, () => 1);
  coil(78, 86, 37, 17.5, Math.PI, Math.PI * 2, 4.2);
  coil(78, 94, 37, 17, 0, Math.PI, 4.4);
  coil(78, 89, 30, 13.5, -0.3, Math.PI + 0.3, 4.0);
  coil(69, 98, 17.5, 6.5, 0.2, 2.7, 3.4);
  coil(90, 96, 17.5, 6.5, -0.1, 2.5, 3.4);
  stamp(base, layer, 3);

  // Chunky rich Bolognese meat sauce mound with dark hatching + white cheese specks
  ellBuf(layer, 78, 80, 31, 19.5, 0, (x, y, u, v) => {
    const chunk = Math.sin(x * 0.4 + y * 0.32) * Math.cos(x * 0.26 - y * 0.42);
    const n = (h2(x >> 1, y >> 1) - 0.5) * 0.24;
    let dark = 0.62 + 0.16 * u + 0.24 * v + chunk * 0.26 + n;
    if (v > 0.35 && ((x + y) % 3 === 0)) dark += 0.22;
    if (v < 0.08 && dark < 0.65) sauceGloss.push(y * N + x);
    return bayer(x, y) < clamp(dark, 0.18, 0.98) ? 1 : 2;
  });
  ellBuf(layer, 60, 92, 9.2, 5.8, 0, (x, y) => bayer(x, y) < 0.72 ? 1 : 2);
  ellBuf(layer, 82, 94, 10.5, 6.2, 0, (x, y) => bayer(x, y) < 0.78 ? 1 : 2);
  ellBuf(layer, 97, 89, 7.6, 5.2, 0, (x, y) => bayer(x, y) < 0.7 ? 1 : 2);

  // Crisp bright grated parmesan cheese flakes scattered over meat sauce
  const cheese = [
    [62, 72], [74, 67], [86, 72], [69, 79], [81, 82],
    [93, 77], [64, 86], [78, 88], [90, 84], [76, 75]
  ];
  for (const [cx, cy] of cheese) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 1) layer[(cy + dy) * N + (cx + dx)] = 2;
    }
  }
  stamp(base, layer, 3);

  const grid = new Uint8Array(N * N);
  const basilBuf = new Uint8Array(N * N);

  function drawBasil(sway) {
    basilBuf.fill(0);
    ellBuf(basilBuf, 71 + sway, 56, 10.5, 6.0, -0.45, (x, y, u, v) => {
      if (Math.abs(v) < 0.16 && u > -0.65 && u < 0.65) return 2;
      return bayer(x, y) < (0.35 + 0.28 * v) ? 1 : 2;
    });
    ellBuf(basilBuf, 87 + sway, 56, 10.0, 5.8, 0.4, (x, y, u, v) => {
      if (Math.abs(v) < 0.16 && u > -0.65 && u < 0.65) return 2;
      return bayer(x, y) < (0.35 + 0.28 * v) ? 1 : 2;
    });
    basilBuf[61 * N + 78] = 1;
    basilBuf[60 * N + 78] = 1;
    stamp(grid, basilBuf, 2);
  }

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.8;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Subtle rich sauce sheen wave
    const sw = (f % 24) * 4.8 - 18;
    for (let i = 0; i < sauceGloss.length; i++) {
      const idx = sauceGloss[i];
      const x = idx % N, y = (idx / N) | 0;
      const d = (x - 54) + (y - 68) * 0.55 - sw;
      if (d >= 0 && d < 3.6) grid[idx] = 2;
    }

    const sway = Math.round(Math.sin(f * Math.PI / 24) * 2.2);
    drawBasil(sway);

    const r1 = Math.round(7 * pulse((f + 38) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(64, 75, r1);
    const r2 = Math.round(7 * pulse((f + 16) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(97, 81, r2);

    drawSteam(52, 48, 30, f, 0);
    drawSteam(78, 43, 29, f, 2.1);
    drawSteam(104, 53, 28, f, 1.0);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_bolognese_pasta_mono;
}
]);
