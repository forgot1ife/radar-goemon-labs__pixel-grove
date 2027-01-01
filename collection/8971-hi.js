window.pixelBatch("8971-hi",[
function(){
const bg_winter_village_hi = (() => {
  // 雪降る冬の村 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 14, W = 140, H = 136, R = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N * N);
  const border = new Uint8Array(N * N);
  const staticBuf = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.55) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }
  for (let y = Y0 - 2; y <= Y0 + H + 1; y++) {
    for (let x = X0 - 2; x <= X0 + W + 1; x++) {
      const i = y * N + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] ||
          mask[i - 2] || mask[i + 2] || mask[i - N * 2] || mask[i + N * 2]) border[i] = 1;
    }
  }
  const FRAME_COL = rgb("#12172c");

  const SKY = mkRamp(["#0c142e", "#14224a", "#1e3468", "#2d4c8a", "#446aa8", "#6289c4"]);
  const SNOW = mkRamp(["#6a8ebe", "#8fb0da", "#b4ceec", "#d4e6f8", "#edf6ff", "#ffffff"]);
  const PINE = mkRamp(["#10222e", "#193542", "#264e5a", "#386c74"]);

  function px(dst, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (mask[i]) dst[i] = c;
  }
  function rect(dst, x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(dst, x + i, y + j, c);
  }
  function oval(dst, cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(dst, x, y, c);
    }
  }
  function poly(dst, p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(dst, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }

  function snowPine(cx, by, h) {
    for (let k = 0; k < 4; k++) {
      const ty = by - h + k * Math.round(h * 0.22);
      const hw = 6 + k * 4.2;
      const bh = 11 + k * 1.5;
      poly(staticBuf, [[cx, ty], [cx + hw, ty + bh], [cx - hw, ty + bh]], (x, y) => {
        if (y < ty + 4 + (Math.sin(x * 0.5) * 1.2)) return x < cx ? SNOW[5] : SNOW[3];
        return pick(PINE, clamp(0.75 - (x - cx) / (hw * 1.6) - (y - ty) / (bh * 2.2), 0, 1), x, y, 0.35);
      });
    }
  }

  const chimneys = [];
  function drawCottage(cx, by, w, h, wallHex, sideHex, roofHex) {
    const hw = Math.round(w / 2);
    const wallC = rgb(wallHex), sideC = rgb(sideHex), roofC = rgb(roofHex);
    const winFrame = rgb("#32201c"), winGlow = rgb("#ffd858"), winCore = rgb("#fffbe0"), doorC = rgb("#4c2a1c"), doorHi = rgb("#74442c");

    // Soft warm amber light spill glowing across foreground snow
    oval(staticBuf, cx, by + 4, hw + 9, 5.2, rgb("#f0d898"));
    oval(staticBuf, cx, by + 3, hw + 3, 3.0, rgb("#ffebae"));

    // Stone chimney peeking above snowy pitched roof
    const chX = cx + Math.round(hw * 0.44);
    const chY = by - h - 18;
    rect(staticBuf, chX, chY, 7, 15, rgb("#584a52"));
    rect(staticBuf, chX, chY, 3, 15, rgb("#766670"));
    rect(staticBuf, chX - 1, chY - 1, 9, 3, SNOW[4]);
    rect(staticBuf, chX - 1, chY - 1, 6, 1, SNOW[5]);
    chimneys.push([chX + 3, chY - 3, cx]);

    // Timber-framed plaster walls with shadowed right wall
    rect(staticBuf, cx - hw, by - h, w, h, wallC);
    rect(staticBuf, cx + hw - 5, by - h, 5, h, sideC);
    // Horizontal & vertical timber framing beams
    rect(staticBuf, cx - hw, by - h, w, 2, rgb("#38241e"));
    rect(staticBuf, cx - hw, by - Math.round(h * 0.55), w, 2, rgb("#3d2820"));
    rect(staticBuf, cx - hw, by - h, 2, h, rgb("#38241e"));

    // Warm arched wooden cottage door
    rect(staticBuf, cx - 4, by - 12, 8, 12, winFrame);
    rect(staticBuf, cx - 3, by - 11, 6, 11, doorC);
    rect(staticBuf, cx - 2, by - 10, 2, 9, doorHi);
    px(staticBuf, cx + 1, by - 5, winGlow);

    // Warm glowing multi-pane cottage windows
    const winPositions = w >= 34 ? [cx - hw + 5, cx + hw - 14] : [cx - hw + 4];
    for (const wx of winPositions) {
      const wy = by - h + 6;
      rect(staticBuf, wx - 1, wy - 1, 10, 10, winFrame);
      rect(staticBuf, wx, wy, 8, 8, winGlow);
      rect(staticBuf, wx + 1, wy + 1, 6, 5, winCore);
      rect(staticBuf, wx + 3, wy, 1, 8, winFrame);
      rect(staticBuf, wx, wy + 4, 8, 1, winFrame);
      rect(staticBuf, wx - 1, wy + 9, 10, 2, SNOW[4]);
    }

    // Steep pitched gable roof draped in thick scalloped overhanging snow
    poly(staticBuf, [[cx, by - h - 22], [cx + hw + 6, by - h + 2], [cx - hw - 6, by - h + 2]], roofC);
    poly(staticBuf, [
      [cx, by - h - 24],
      [cx + hw + 8, by - h - 2], [cx + hw + 4, by - h + 3], [cx + hw * 0.5, by - h - 5],
      [cx, by - h - 14],
      [cx - hw * 0.5, by - h - 5], [cx - hw - 4, by - h + 3], [cx - hw - 8, by - h - 2]
    ], (x, y) => {
      if (y < by - h - 10) return SNOW[5];
      return x > cx + 2 ? SNOW[3] : SNOW[4];
    });
    // Tiny sparkling icicles dangling off snowy eaves
    for (let ix = cx - hw - 4; ix <= cx + hw + 4; ix += 5) {
      if (Math.abs(ix - cx) < hw * 0.4) continue;
      px(staticBuf, ix, by - h + 3, SNOW[3]);
      px(staticBuf, ix, by - h + 4, SNOW[5]);
    }
  }

  // Deep peaceful winter night sky
  for (let y = Y0; y < 94; y++) {
    for (let x = X0; x < X0 + W; x++) {
      px(staticBuf, x, y, pick(SKY, clamp((y - Y0) / 76, 0, 1), x, y, 0.55));
    }
  }
  // Tiny quiet twinkling stars
  const stars = [];
  for (let i = 0; i < 18; i++) {
    const sx = X0 + 8 + Math.floor(hash(i, 19) * (W - 16));
    const sy = Y0 + 6 + Math.floor(hash(i, 23) * 44);
    stars.push([sx, sy, i * 1.3]);
  }
  // Pale winter full moon with frosty atmospheric halo
  oval(staticBuf, 118, 36, 17, 17, rgb("#486ea8"));
  oval(staticBuf, 118, 36, 11.5, 11.5, rgb("#b8d4f4"));
  oval(staticBuf, 118, 36, 7.6, 7.6, rgb("#edf6ff"));
  oval(staticBuf, 116, 34, 4.2, 4.2, rgb("#ffffff"));

  // Distant snowy alpine mountain ridge
  for (let x = X0; x < X0 + W; x++) {
    const yMtn = Math.round(80 + 9 * Math.sin(x * 0.042 + 0.8) - 6 * Math.abs(Math.sin(x * 0.028)));
    for (let y = yMtn; y < Y0 + H; y++) {
      px(staticBuf, x, y, pick(SNOW, clamp(0.18 + (88 - y) * 0.015, 0, 1), x, y, 0.45));
    }
    px(staticBuf, x, yMtn, SNOW[4]);
  }
  // Snow-draped evergreen pine groves flanking village
  snowPine(24, 92, 28);
  snowPine(42, 90, 22);
  snowPine(124, 91, 30);
  snowPine(141, 95, 24);

  // Rolling midground snow slope hosting village
  for (let x = X0; x < X0 + W; x++) {
    const yMid = Math.round(104 - 7 * Math.sin(x * 0.036));
    for (let y = yMid; y < Y0 + H; y++) {
      px(staticBuf, x, y, pick(SNOW, clamp(0.86 - (y - yMid) / 48, 0, 1), x, y, 0.42));
    }
    px(staticBuf, x, yMid, SNOW[5]);
  }

  // Three warm cozy village cottages clustered comfortably inside frame
  drawCottage(44, 118, 28, 21, "#9a7a6c", "#4b383d", "#482a38");
  drawCottage(116, 120, 30, 22, "#8a7068", "#44343c", "#3e2636");
  drawCottage(80, 132, 36, 25, "#a68470", "#523a3a", "#522832");

  // Foreground pillowy snowdrift bank
  for (let x = X0; x < X0 + W; x++) {
    const yFore = Math.round(134 + 4.5 * Math.sin(x * 0.06 + 2.0));
    for (let y = yFore; y < Y0 + H; y++) {
      px(staticBuf, x, y, pick(SNOW, clamp(0.76 - (y - yFore) / 28, 0, 1), x, y, 0.4));
    }
    px(staticBuf, x, yFore, SNOW[5]);
  }

  // Wrought-iron village lantern post beside center house
  const lx = 54, ly = 114;
  rect(staticBuf, lx - 1, ly + 4, 2, 22, rgb("#202234"));
  rect(staticBuf, lx - 3, ly, 6, 5, rgb("#26283c"));
  rect(staticBuf, lx - 4, ly - 1, 8, 2, SNOW[5]);

  // Layered falling snowflakes
  const flakes = [];
  for (let i = 0; i < 54; i++) {
    flakes.push([
      hash(i, 41) * W,
      hash(i, 53) * H,
      i % 4 === 0 ? 2 : 1,
      i % 6 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
      hash(i, 61) * TAU
    ]);
  }
  const smokeA = rgb("#ccdcf0"), smokeB = rgb("#728eb8");
  const lampHi = rgb("#fffbe4"), lampMd = rgb("#ffe064"), lampLo = rgb("#ffac38");

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    out.set(staticBuf);

    // Subtle twinkling winter stars
    for (const [sx, sy, ph] of stars) {
      if (Math.sin(a * 2 + ph) > -0.3) px(out, sx, sy, SNOW[5]);
    }

    // Gentle curling chimney smoke plumes drifting peacefully into night sky
    for (const [cx, cy, seed] of chimneys) {
      for (let s = 0; s < 5; s++) {
        const p = ((t + s * 10) % 48) / 48;
        const sx = cx + Math.sin(p * TAU + seed) * 4.5 + p * 6;
        const sy = cy - p * 22;
        const r = Math.max(1.2, 3.6 - p * 2.0);
        if (p < 0.88) oval(out, sx, sy, r, r * 0.78, p < 0.45 ? smokeA : smokeB);
      }
    }

    // Softly flickering glowing village lantern
    const pulse = Math.sin(a * 4) > 0;
    oval(out, lx, ly + 2, 2.2, 2.4, pulse ? lampMd : lampLo);
    px(out, lx, ly + 1, lampHi);

    // Endless layered snowflakes fluttering diagonally down
    for (const [bx, by, spd, sizeTier, ph] of flakes) {
      const u = ((t * spd + ph * 8) % 48) / 48;
      const sx = X0 + (((bx + Math.sin(a + ph) * 8 + u * 16) % W + W) % W);
      const sy = Y0 + (((by + u * H) % H + H) % H);
      if (sizeTier === 2) {
        rect(out, sx, sy, 2, 2, SNOW[5]);
        px(out, sx + 2, sy, SNOW[3]); px(out, sx, sy + 2, SNOW[3]);
      } else if (sizeTier === 1) {
        rect(out, sx, sy, 2, 2, SNOW[4]);
      } else {
        px(out, sx, sy, SNOW[3]);
      }
    }

    for (let i = 0; i < N * N; i++) if (border[i]) out[i] = FRAME_COL;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_winter_village_hi;
},
function(){
const bg_autumn_forest_hi = (() => {
  // 紅葉の森 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 14, W = 140, H = 136, R = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N * N);
  const border = new Uint8Array(N * N);
  const staticBuf = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.5) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }
  for (let y = Y0 - 2; y <= Y0 + H + 1; y++) {
    for (let x = X0 - 2; x <= X0 + W + 1; x++) {
      const i = y * N + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] ||
          mask[i - 2] || mask[i + 2] || mask[i - N * 2] || mask[i + N * 2]) border[i] = 1;
    }
  }
  const FRAME_COL = rgb("#241418");

  const SKY = mkRamp(["#467ab8", "#74aad8", "#a8cce0", "#ecd49e", "#ffe8b4"]);
  const RED_L = mkRamp(["#440e18", "#6e181d", "#9e2624", "#cf3e26", "#f26434", "#ff9652"]);
  const ORNG_L = mkRamp(["#4e180c", "#7e2d12", "#b44a18", "#e27622", "#ffa832", "#ffd664"]);
  const GOLD_L = mkRamp(["#5a340a", "#8e5810", "#c48418", "#ecae24", "#ffd642", "#fff088"]);
  const BARK = mkRamp(["#201212", "#351e18", "#4e2e22", "#6e4430", "#925e42"]);
  const TRAIL = mkRamp(["#4e301c", "#6c4428", "#8e5e38", "#b48050", "#d4a46e"]);

  function px(dst, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (mask[i]) dst[i] = c;
  }
  function oval(dst, cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(dst, x, y, c);
    }
  }
  function line(dst, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(dst, x, y, c);
      else oval(dst, x, y, w * 0.5, w * 0.5, c);
    }
  }
  function poly(dst, p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(dst, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }

  function leafCluster(dst, cx, cy, rx, ry, ramp) {
    const lobes = [
      [-rx * 0.52, ry * 0.14, rx * 0.56, ry * 0.54],
      [rx * 0.48, ry * 0.16, rx * 0.54, ry * 0.50],
      [-rx * 0.18, -ry * 0.34, rx * 0.58, ry * 0.52],
      [rx * 0.28, -ry * 0.24, rx * 0.50, ry * 0.48],
      [0, ry * 0.06, rx * 0.65, ry * 0.58]
    ];
    for (const [dx, dy, sr, sy] of lobes) oval(dst, cx + dx, cy + dy + 2.0, sr, sy, ramp[1]);
    for (const [dx, dy, sr, sy] of lobes) oval(dst, cx + dx, cy + dy + 0.6, sr * 0.94, sy * 0.90, ramp[2]);
    for (const [dx, dy, sr, sy] of lobes) oval(dst, cx + dx - 1.2, cy + dy - 1.2, sr * 0.78, sy * 0.75, ramp[3]);
    for (const [dx, dy, sr, sy] of lobes) oval(dst, cx + dx - 2.0, cy + dy - 2.5, sr * 0.52, sy * 0.48, ramp[4]);
    // Individual sunlit maple leaf flecks & recessed shadow clusters
    for (let i = 0; i < 24; i++) {
      const fx = cx + (hash(i + Math.round(cx), 17) - 0.5) * rx * 1.75;
      const fy = cy + (hash(i + Math.round(cy), 29) - 0.52) * ry * 1.45;
      px(dst, fx, fy, fy < cy ? ramp[5] : ramp[1]);
      if (i % 4 === 0 && fy < cy + 1) px(dst, fx + 1, fy, ramp[5]);
    }
  }

  // Crisp golden autumn sky peeking through woodland
  for (let y = Y0; y < 104; y++) {
    for (let x = X0; x < X0 + W; x++) {
      px(staticBuf, x, y, pick(SKY, clamp((y - Y0) / 86, 0, 1), x, y, 0.55));
    }
  }
  // Distant hazy autumn forest silhouette ridge
  for (let x = X0; x < X0 + W; x++) {
    const yRidge = Math.round(78 + 6 * Math.sin(x * 0.08) + 4 * Math.cos(x * 0.19));
    for (let y = yRidge; y < 104; y++) {
      const tex = (noise(x * 0.15, y * 0.15) - 0.5) * 0.3;
      const ramp = (Math.sin(x * 0.09) > 0.25) ? RED_L : ORNG_L;
      px(staticBuf, x, y, pick(ramp, clamp(0.28 + tex, 0, 1), x, y, 0.45));
    }
  }
  // Thick fallen leaf carpet covering forest floor
  for (let y = 98; y < Y0 + H; y++) {
    for (let x = X0; x < X0 + W; x++) {
      const patch = noise(x * 0.16, y * 0.16);
      const spec = hash(x >> 1, y >> 1);
      const ramp = spec < 0.38 ? RED_L : spec < 0.72 ? ORNG_L : GOLD_L;
      px(staticBuf, x, y, pick(ramp, clamp(0.32 + (y - 98) / 60 + (patch - 0.5) * 0.26, 0, 1), x, y, 0.46));
    }
  }

  // Winding packed-earth woodland trail dusted with maple leaves
  poly(staticBuf, [[72, 98], [92, 98], [118, 150], [44, 150]], (x, y) => {
    const n = (noise(x * 0.18, y * 0.18) - 0.5) * 0.22;
    return pick(TRAIL, clamp(0.72 - (y - 98) / 96 + n, 0, 1), x, y, 0.45);
  });
  for (let i = 0; i < 42; i++) {
    const lx = 52 + hash(i, 71) * 58;
    const ly = 104 + hash(i, 83) * 44;
    const c = i % 3 === 0 ? RED_L[4] : i % 3 === 1 ? ORNG_L[4] : GOLD_L[4];
    px(staticBuf, lx, ly, c);
    if (i % 3 === 0) px(staticBuf, lx + 1, ly, GOLD_L[5]);
  }

  // Grooved bark trunks & gnarled roots
  const trunks = [
    [56, 108, 46, 7], [108, 108, 46, 7],
    [32, 132, 70, 13], [132, 134, 70, 13]
  ];
  for (const [bx, by, h, w] of trunks) {
    for (let k = 0; k < h; k++) {
      const f = k / h;
      const tw = w * (1 - f * 0.25) + (f < 0.12 ? (0.12 - f) * 32 : 0);
      for (let dx = -Math.floor(tw / 2); dx <= Math.ceil(tw / 2); dx++) {
        const groove = (hash(Math.round(bx + dx), Math.round(by - k)) - 0.5) * 0.22;
        const l = clamp(0.45 + (dx / tw) * (bx < 82 ? 0.55 : -0.45) + groove, 0, 1);
        px(staticBuf, bx + dx, by - k, pick(BARK, l, Math.round(bx + dx), Math.round(by - k), 0.35));
      }
    }
    const dir = bx < 82 ? 1 : -1;
    line(staticBuf, bx + dir * 3, by - h + 14, bx + dir * 26, by - h - 4, BARK[0], w > 10 ? 4.5 : 2.5);
    line(staticBuf, bx + dir * 2, by - h + 26, bx + dir * 18, by - h + 12, BARK[1], w > 10 ? 3 : 2);
  }

  // Rich fallen leaf piles heaped around foreground tree roots + tiny toadstools
  oval(staticBuf, 32, 134, 15, 5.5, RED_L[3]); oval(staticBuf, 34, 133, 9, 3.2, GOLD_L[4]);
  oval(staticBuf, 132, 136, 15, 5.5, ORNG_L[3]); oval(staticBuf, 129, 135, 9, 3.2, RED_L[4]);
  for (const [mx, my] of [[44, 138], [118, 139]]) {
    px(staticBuf, mx, my + 2, rgb("#f2e4cc")); px(staticBuf, mx, my + 1, rgb("#f2e4cc"));
    oval(staticBuf, mx, my, 2.8, 1.8, rgb("#d43828")); px(staticBuf, mx - 1, my - 1, rgb("#fff6e4"));
  }

  // Midground autumn canopies
  leafCluster(staticBuf, 54, 58, 22, 16, GOLD_L);
  leafCluster(staticBuf, 110, 58, 22, 16, RED_L);
  leafCluster(staticBuf, 82, 54, 18, 13, ORNG_L);

  // Foreground swaying maple & ginkgo canopies baked into compact buffers
  function bakeGroup(list) {
    const buf = new Uint32Array(N * N);
    for (const [cx, cy, rx, ry, ramp] of list) leafCluster(buf, cx, cy, rx, ry, ramp);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i] && mask[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  const canopyL = bakeGroup([[23, 50, 24, 18, RED_L], [48, 32, 22, 16, ORNG_L], [22, 26, 20, 15, GOLD_L], [38, 44, 14, 11, RED_L]]);
  const canopyR = bakeGroup([[141, 52, 25, 19, ORNG_L], [114, 36, 21, 15, GOLD_L], [139, 25, 19, 14, RED_L], [126, 46, 13, 10, ORNG_L]]);

  function blit(g, dx) {
    const idx = g.idx, col = g.col;
    for (let i = 0; i < idx.length; i++) {
      const p = idx[i];
      const y = (p / N) | 0, x = (p - y * N) + dx;
      if (x >= X0 && x < X0 + W && mask[y * N + x]) out[y * N + x] = col[i];
    }
  }

  // Swirling multi-color autumn leaves fluttering downward
  const leafCols = [RED_L[4], ORNG_L[4], GOLD_L[4], RED_L[3], GOLD_L[5]];
  const leaves = [];
  for (let i = 0; i < 36; i++) {
    leaves.push([
      hash(i, 91) * W,
      hash(i, 97) * H,
      1 + (i % 2),
      hash(i, 109) * TAU,
      leafCols[i % leafCols.length],
      i % 3 === 0
    ]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    out.set(staticBuf);

    const sway = Math.round(Math.sin(a) * 1.8);
    blit(canopyL, sway);
    blit(canopyR, sway);

    for (const [bx, by, spd, ph, col, big] of leaves) {
      const u = ((t * spd + ph * 8) % 48) / 48;
      const lx = X0 + (((bx - u * 108 + Math.sin(u * TAU * 2 + ph) * 13) % W + W) % W);
      const ly = Y0 + (((by + u * H) % H + H) % H);
      px(out, lx, ly, col);
      if (big) {
        const tilt = Math.sin(a * 4 + ph) > 0 ? 1 : -1;
        px(out, lx + tilt, ly, col);
        px(out, lx, ly + 1, GOLD_L[5]);
        px(out, lx + 1, ly + 1, RED_L[4]);
      }
    }

    for (let i = 0; i < N * N; i++) if (border[i]) out[i] = FRAME_COL;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_autumn_forest_hi;
},
function(){
const furn_wooden_desk_hi = (() => {
  // 木の学習机 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const topBuf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.4) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  const OAK = mkRamp(["#341b12", "#502b18", "#703e22", "#92572d", "#b5743c", "#d39552", "#eab872", "#f7d598", "#fff0c4"]);
  const BRS = mkRamp(["#4e2c0a", "#7e4d12", "#b4781e", "#e2ad38", "#ffd868", "#fff4b0"]);
  const PAPER = rgb("#fbf4e4"), PAPER_SH = rgb("#dcd0b8"), RECESS = rgb("#21110d"), OUTLINE = rgb("#2c1710");

  function woodGrain(x, y, scaleX = 0.04, scaleY = 0.42, knotX = -999, knotY = -999) {
    const dKnot = Math.hypot((x - knotX) * 0.42, y - knotY);
    const warp = noise(x * scaleX, y * scaleY * 0.25) * 3.8 + (knotX > -100 ? Math.exp(-dKnot * dKnot / 120) * 1.1 : 0);
    const ring = Math.sin((y * scaleY + warp) * 1.45);
    const fine = (hash(x, y) - 0.5) * 0.05;
    return (ring < -0.55 ? -0.10 : ring > 0.68 ? 0.06 : ring * 0.04) + fine;
  }

  let cur = staticBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (edgeColor) {
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
              dst[i] = edgeColor; break;
            }
          }
        }
      }
    }
  }

  function brassKnob(dst, kx, ky, r = 3.2) {
    part(dst, () => {
      oval(kx, ky, r + 1.1, r + 1.1, BRS[1]);
      oval(kx, ky, r, r, (x, y) => {
        const u = (x - kx) / r, v = (y - ky) / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(BRS, clamp(0.18 + 0.85 * Math.max(0, -0.5 * u - 0.55 * v + 0.68 * z), 0, 1), x, y, 0.3);
      });
      px(kx - 1, ky - 1, BRS[5]);
    }, BRS[0], 1);
  }

  // 1. Rear recessed modesty panel inside knee space
  part(staticBuf, () => {
    rect(34, 69, 59, 46, (x, y) => {
      return pick(OAK.slice(0, 4), clamp(0.32 + (115 - y) * 0.008 + woodGrain(x, y, 0.06, 0.35), 0, 1), x, y, 0.35);
    });
    // Vertical shadow strip beside pedestal
    rect(87, 69, 6, 46, OAK[0]);
  }, OUTLINE, 1);

  // 2. Left sturdy oak panel leg with foot pad
  part(staticBuf, () => {
    rect(23, 68, 12, 71, (x, y) => {
      return pick(OAK.slice(0, 6), clamp(0.72 - (y - 68) * 0.004 - (x - 23) * 0.04 + woodGrain(y, x, 0.06, 0.4), 0, 1), x, y, 0.35);
    });
    rect(23, 68, 2, 71, OAK[6]);
    rect(33, 68, 2, 71, OAK[1]);
    rect(21, 136, 15, 5, OAK[1]);
    rect(21, 136, 15, 1, OAK[4]);
    rect(21, 140, 15, 1, OAK[0]);
  }, OUTLINE, 2);

  // 3. Lower horizontal oak stretcher bar
  part(staticBuf, () => {
    rect(35, 108, 56, 8, (x, y) => pick(OAK.slice(1, 6), clamp(0.68 - (y - 108) * 0.09 + woodGrain(x, y, 0.04, 0.5), 0, 1), x, y, 0.3));
    rect(35, 108, 56, 1, OAK[6]);
    rect(35, 115, 56, 1, OAK[0]);
  }, OUTLINE, 1);

  // 4. Right three-drawer pedestal cabinet carcass + 3D perspective side
  part(staticBuf, () => {
    // Shadowed right perspective depth panel
    poly([[138, 68], [148, 56], [148, 125], [138, 140]], (x, y) => {
      const f = (y - 68) / 72;
      return pick(OAK.slice(0, 4), clamp(0.45 - f * 0.14 + woodGrain(x, y, 0.1, 0.3), 0, 1), x, y, 0.38);
    });
    // Front pedestal frame surround
    rect(90, 68, 48, 72, (x, y) => pick(OAK.slice(0, 6), clamp(0.62 - (y - 68) * 0.004 + woodGrain(x, y, 0.05, 0.4), 0, 1), x, y, 0.35));
    rect(90, 68, 2, 72, OAK[6]);
    rect(136, 68, 2, 72, OAK[1]);
    // Recessed plinth feet base
    rect(90, 136, 48, 5, OAK[1]);
    rect(90, 136, 48, 1, OAK[4]);
    rect(90, 140, 48, 1, OAK[0]);
    // Dark recessed shadow cavity behind sliding top drawer
    rect(95, 74, 38, 17, RECESS);
  }, OUTLINE, 2);

  // 5. Bottom two static chamfered drawers
  for (const dy of [115, 95]) {
    part(staticBuf, () => {
      rect(95, dy, 38, 17, (x, y) => {
        const bevel = (y - dy < 2) ? 0.18 : (y - dy > 14) ? -0.22 : (x < 97 ? 0.12 : x > 130 ? -0.14 : 0);
        return pick(OAK.slice(1, 8), clamp(0.62 - (y - dy) * 0.02 + woodGrain(x, y, 0.05, 0.55) + bevel, 0, 1), x, y, 0.35);
      });
      rect(95, dy, 38, 1, OAK[7]);
      rect(95, dy + 16, 38, 1, OAK[0]);
      // Inner recessed shaker groove
      rect(98, dy + 3, 32, 1, OAK[2]);
      rect(98, dy + 13, 32, 1, OAK[6]);
    }, rgb("#381d12"), 1);
    brassKnob(staticBuf, 114, dy + 8, 3.0);
  }

  // 6. Center slim pencil apron drawer
  part(staticBuf, () => {
    rect(35, 69, 55, 13, (x, y) => {
      const bevel = y < 71 ? 0.16 : y > 79 ? -0.18 : 0;
      return pick(OAK.slice(1, 7), clamp(0.66 - (y - 69) * 0.03 + woodGrain(x, y, 0.04, 0.5) + bevel, 0, 1), x, y, 0.35);
    });
    rect(35, 69, 55, 1, OAK[7]);
    rect(35, 81, 55, 1, OAK[0]);
  }, rgb("#381d12"), 1);
  // Brass cup pull handle on pencil drawer
  part(staticBuf, () => {
    rect(57, 74, 11, 3, BRS[2]);
    rect(58, 74, 9, 1, BRS[5]);
    rect(57, 76, 11, 1, BRS[0]);
  }, BRS[0], 1);

  // Build dynamic mask for beveled desktop surface (to sweep smooth varnish sheen!)
  const deskTopPoly = [[26, 36], [138, 36], [150, 56], [14, 56]];
  const deskTopMask = new Uint8Array(N * N);
  cur = layer; layer.fill(0);
  poly(deskTopPoly, rgb("#ffffff"));
  for (let i = 0; i < N * N; i++) if (layer[i]) deskTopMask[i] = 1;

  part(topBuf, () => {
    poly(deskTopPoly, (x, y) => {
      const plankSeam = (y === 43 || y === 50) ? -0.12 : 0;
      const l = clamp(0.64 - (y - 36) / 68 + woodGrain(x, y, 0.035, 0.52, 52, 46) + plankSeam, 0, 1);
      return pick(OAK.slice(2), l, x, y, 0.38);
    });
    // Thick rounded front bullnose edge lip
    rect(14, 56, 137, 12, (x, y) => {
      const f = (y - 56) / 11;
      const bull = Math.sin(f * Math.PI) * 0.22 - f * 0.34;
      return pick(OAK.slice(1, 9), clamp(0.72 + bull + woodGrain(x, y, 0.03, 0.5), 0, 1), x, y, 0.35);
    });
    rect(14, 56, 137, 1, OAK[8]);
    rect(14, 57, 137, 1, OAK[7]);
    rect(14, 67, 137, 1, OAK[0]);
  }, OUTLINE, 2);

  // Compact list of desk top surface pixels with baseline brightness index
  const topPixels = [];
  for (let i = 0; i < N * N; i++) if (topBuf[i]) topPixels.push([i, topBuf[i]]);

  // Helper to draw sliding top drawer cleanly
  function drawTopDrawer(openAmt, sheenPos) {
    const dx = Math.round(-openAmt * 0.55);
    const dy = Math.round(openAmt * 1.15);
    // Wooden interior sides & crisp white notebook paper stack peeking inside when open
    if (dy > 0) {
      cur = out;
      poly([[95, 74], [133, 74], [133 + dx, 74 + dy], [95 + dx, 74 + dy]], OAK[2]);
      rect(101, 74, 24, Math.min(5, dy), PAPER);
      rect(101, 74 + Math.min(4, dy), 24, 1, PAPER_SH);
    }
    const fx = 95 + dx, fy = 74 + dy;
    // Shadow cast onto drawer below
    if (dy > 0) {
      for (let x = fx; x < fx + 38; x++) {
        for (let sy = fy + 17; sy < fy + 19; sy++) {
          if (sy < 138) out[sy * N + x] = OAK[0];
        }
      }
    }
    part(out, () => {
      rect(fx, fy, 38, 17, (x, y) => {
        const bevel = (y - fy < 2) ? 0.18 : (y - fy > 14) ? -0.22 : (x < fx + 2 ? 0.12 : x > fx + 34 ? -0.14 : 0);
        const litBoost = openAmt > 0 ? 0.10 : 0;
        const gloss = Math.abs((x - (fx + sheenPos)) + (y - fy) * 0.8) < 2.8 ? 0.28 : 0;
        return pick(OAK.slice(1, 9), clamp(0.64 - (y - fy) * 0.02 + woodGrain(x, y, 0.05, 0.55) + bevel + litBoost + gloss, 0, 1), x, y, 0.35);
      });
      rect(fx, fy, 38, 1, OAK[8]);
      rect(fx, fy + 16, 38, 1, OAK[0]);
      rect(fx + 3, fy + 3, 32, 1, OAK[2]);
      rect(fx + 3, fy + 13, 32, 1, OAK[6]);
    }, rgb("#381d12"), 1);
    brassKnob(out, fx + 19, fy + 8, 3.0);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    const open = Math.max(0, Math.sin(a - 0.3)) * 5.8;
    const sheenX = -20 + (t * 210 / 48);
    const drawerSheen = -6 + ((t * 54 / 48) % 54);

    out.set(staticBuf);
    drawTopDrawer(open, drawerSheen);

    // Place desktop on top with crisp diagonal traveling varnish sheen
    for (let k = 0; k < topPixels.length; k++) {
      const pair = topPixels[k];
      const idx = pair[0];
      let col = pair[1];
      if (deskTopMask[idx]) {
        const y = (idx / N) | 0, x = idx - y * N;
        const d = Math.abs((x - sheenX) + (y - 36) * 1.15);
        if (d < 4.5) col = OAK[8];
        else if (d < 9.5) col = OAK[7];
      }
      out[idx] = col;
    }

    // Subtle sparkle wink on beveled desktop corner
    const u = (t + 6) % 48;
    if (u < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][u];
      const sx = 46, sy = 56;
      out[sy * N + sx] = rgb("#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r ? OAK[8] : rgb("#ffffff");
        out[sy * N + sx - k] = c; out[sy * N + sx + k] = c;
        out[(sy - k) * N + sx] = c; out[(sy + k) * N + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_wooden_desk_hi;
},
function(){
const furn_office_chair_hi = (() => {
  // オフィスチェア (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.4) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  const DARK = mkRamp(["#11131b", "#1c1f2b", "#292e3f", "#3a4157", "#4f5873", "#697391", "#8a95b3", "#b2bcd6"]);
  const CHROME = mkRamp(["#3e455c", "#66708c", "#96a2be", "#c6d2e8", "#e8f0fc", "#ffffff"]);
  const MESH_HOLE = rgb("#0d0f16"), MESH_RIB = rgb("#282e40"), MESH_LIT = rgb("#4c5674"), MESH_GLOSS = rgb("#9aa6c4");
  const OUTLINE = rgb("#121420");

  let cur = baseBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.floor(Math.min(x0, x1) - r - 1), xb = Math.ceil(Math.max(x0, x1) + r + 1);
    const ya = Math.floor(Math.min(y0, y1) - r - 1), yb = Math.ceil(Math.max(y0, y1) + r + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        if (ex * ex + ey * ey <= r * r) {
          px(x, y, typeof fn === "function" ? fn(x, y, s, ex / r, ey / r) : fn);
        }
      }
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (edgeColor) {
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
              dst[i] = edgeColor; break;
            }
          }
        }
      }
    }
  }

  function drawCaster(dst, wx, wy) {
    part(dst, () => {
      // Twin-wheel hooded swivel caster
      oval(wx + 2, wy + 1, 5.2, 5.6, DARK[0]);
      oval(wx, wy, 5.6, 5.8, (x, y) => {
        const u = (x - wx) / 5.6, v = (y - wy) / 5.8;
        const r = Math.hypot(u, v);
        if (r < 0.36) return pick(DARK.slice(2), clamp(0.6 - u * 0.4 - v * 0.4, 0, 1), x, y, 0.2);
        return pick(DARK.slice(0, 5), clamp(0.55 - u * 0.35 - v * 0.45, 0, 1), x, y, 0.3);
      });
      // Top hooded wheel fender cap
      oval(wx, wy - 2.6, 5.8, 3.0, (x, y) => pick(DARK.slice(1, 6), clamp(0.7 - (y - (wy - 5)) * 0.14, 0, 1), x, y, 0.3));
      px(wx - 2, wy - 3, DARK[6]);
      px(wx - 3, wy - 2, DARK[5]);
    }, OUTLINE, 1);
  }

  // Static lower 5-star caster wheelbase + pneumatic gas cylinder
  const legs = [[51, 126], [113, 126], [35, 138], [129, 138], [82, 143]];
  drawCaster(baseBuf, legs[0][0], legs[0][1] + 5);
  drawCaster(baseBuf, legs[1][0], legs[1][1] + 5);
  part(baseBuf, () => {
    for (let i = 0; i < 5; i++) {
      capsule(82, 122, legs[i][0], legs[i][1], 4.4, (x, y, s, nx, ny) => {
        return pick(DARK.slice(1, 7), clamp(0.65 - ny * 0.48 - s * 0.12, 0, 1), x, y, 0.32);
      });
    }
    oval(82, 122, 10, 6.2, (x, y) => {
      const u = (x - 82) / 10, v = (y - 122) / 6.2;
      return pick(DARK.slice(1, 7), clamp(0.72 - u * 0.2 - v * 0.42, 0, 1), x, y, 0.3);
    });
    oval(82, 120, 6.8, 3.6, DARK[5]);
  }, OUTLINE, 2);
  for (let i = 2; i < 5; i++) drawCaster(baseBuf, legs[i][0], legs[i][1] + 5);

  // Gleaming chrome pneumatic cylinder column + tilt lever
  part(baseBuf, () => {
    rect(76, 98, 12, 23, (x) => {
      const u = (x - 76) / 11;
      if (u < 0.2) return CHROME[1];
      if (u < 0.36) return CHROME[5];
      if (u < 0.56) return CHROME[3];
      if (u < 0.78) return CHROME[1];
      return CHROME[0];
    });
    rect(75, 117, 14, 3, DARK[2]);
    // Tilt height paddle lever extending right
    capsule(87, 103, 108, 106, 2.2, DARK[2]);
    oval(109, 106, 4.6, 2.4, (x, y) => pick(DARK.slice(1, 6), 0.7 - (y - 104) * 0.2, x, y, 0.25));
    // Under-seat mechanical steel control plate
    rect(67, 94, 30, 8, (x, y) => pick(DARK.slice(0, 4), 0.5 - (y - 94) * 0.08, x, y, 0.25));
  }, OUTLINE, 2);

  // Pre-bake reusable upper chair silhouette geometry at sw=0 for blazing fast frames?
  // Drawing directly per frame is tiny (only ~4k pixels), super crisp with shifting mesh sheen!
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    const sw = Math.round(Math.sin(a) * 3.0);
    const sheenY = 20 + ((t * 68 / 48) % 68);
    out.set(baseBuf);

    // 1. Curved ergonomic spine bracket connecting seat to backrest
    part(out, () => {
      rect(75 + sw, 78, 14, 19, (x, y) => pick(DARK.slice(1, 6), 0.62 - Math.abs(x - (80 + sw)) * 0.06, x, y, 0.25));
      rect(77 + sw, 78, 3, 19, DARK[5]);
    }, OUTLINE, 2);

    // 2. Tall contoured breathable black mesh backrest
    const backOuter = [
      [54 + sw, 20], [110 + sw, 20], [116 + sw, 32],
      [111 + sw, 79], [53 + sw, 79], [48 + sw, 32]
    ];
    part(out, () => {
      poly(backOuter, (x, y) => {
        const dx = (x - (82 + sw)) / 36;
        const gloss = Math.abs(y - sheenY) < 4.5 ? 0.34 : Math.abs(y - sheenY) < 8.5 ? 0.14 : 0;
        const rim = y < 24 || x < 54 + sw || x > 110 + sw ? 0.14 : 0;
        return pick(DARK, clamp(0.46 - dx * dx * 0.34 + gloss + rim, 0, 1), x, y, 0.35);
      });
      // Breathable diamond micro-mesh fabric inside frame
      for (let y = 26; y <= 73; y++) {
        const row = (y - 26) / 47;
        const hw = Math.round(28 - Math.pow(row - 0.35, 2) * 14);
        for (let x = 82 + sw - hw; x <= 82 + sw + hw; x++) {
          const weave = ((x + y) & 3) === 0 || ((x - y + 256) & 3) === 0;
          const shine = Math.abs(y - sheenY) < 4.2 && x < 104 + sw;
          const shade = 1 - Math.abs(x - (82 + sw)) / (hw + 6);
          if (weave) {
            cur[y * N + x] = shine ? MESH_GLOSS : (shade > 0.5 ? MESH_LIT : MESH_RIB);
          } else {
            cur[y * N + x] = MESH_HOLE;
          }
        }
      }
      // Sculpted ergonomic lumbar support arch across lower back
      rect(52 + sw, 60, 60, 8, (x, y) => {
        const curve = Math.sin((y - 60) / 7 * Math.PI) * 0.28;
        const dx = (x - (82 + sw)) / 34;
        return pick(DARK.slice(1, 7), clamp(0.46 + curve - dx * dx * 0.3, 0, 1), x, y, 0.3);
      });
      rect(53 + sw, 60, 58, 1, DARK[6]);
      // Glossy top contoured headrest rim bevel
      for (let x = 56 + sw; x <= 108 + sw; x++) cur[20 * N + x] = DARK[7];
    }, OUTLINE, 2);

    // 3. T-shaped adjustable cushioned armrests
    for (const side of [-1, 1]) {
      const ax = 82 + sw + side * 39;
      part(out, () => {
        capsule(ax - side * 5, 92, ax, 82, 3.8, DARK[2]);
        capsule(ax, 82, ax, 64, 4.0, (x, y, s, nx) => pick(DARK.slice(1, 6), clamp(0.55 - nx * 0.35, 0, 1), x, y, 0.25));
        // Soft-touch padded arm cap
        oval(ax, 63, 10.6, 4.5, (x, y) => {
          const u = (x - ax) / 10.6, v = (y - 63) / 4.5;
          return pick(DARK.slice(1, 7), clamp(0.76 - u * u * 0.32 - v * 0.35, 0, 1), x, y, 0.3);
        });
        for (let x = ax - 7; x <= ax + 7; x++) cur[60 * N + x] = DARK[6];
      }, OUTLINE, 2);
    }

    // 4. Thick sculpted foam seat cushion with woven upholstery grain
    const seatPoly = [
      [43 + sw, 78], [121 + sw, 78], [128 + sw, 88],
      [123 + sw, 98], [41 + sw, 98], [36 + sw, 88]
    ];
    part(out, () => {
      poly(seatPoly, (x, y) => {
        const dx = (x - (82 + sw)) / 46;
        const weave = ((x ^ y) & 1) === 0 ? 0.03 : -0.03;
        const frontLip = y > 91 ? -0.22 : y < 82 ? 0.14 : 0;
        return pick(DARK.slice(0, 7), clamp(0.72 - dx * dx * 0.42 - (y - 78) * 0.02 + weave + frontLip, 0, 1), x, y, 0.38);
      });
      // Crisp piped contour rim highlight
      for (let x = 44 + sw; x <= 120 + sw; x++) {
        cur[80 * N + x] = DARK[6];
        cur[96 * N + x] = DARK[0];
      }
    }, OUTLINE, 2);

    // Subtle gleaming sparkle on chrome gas-lift column
    const u = (t + 10) % 48;
    if (u < 7) {
      const r = [0, 1, 2, 3, 2, 1, 0][u];
      const sx = 80, sy = 109;
      out[sy * N + sx] = rgb("#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r ? CHROME[4] : CHROME[5];
        out[sy * N + sx - k] = c; out[sy * N + sx + k] = c;
        out[(sy - k) * N + sx] = c; out[(sy + k) * N + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_office_chair_hi;
},
function(){
const furn_folding_table_hi = (() => {
  // 折りたたみテーブル (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const topBuf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.4) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  const WOOD = mkRamp(["#4f2d18", "#744422", "#9c6334", "#bf8448", "#dca462", "#eec482", "#f9deaa", "#fff4d2"]);
  const STEEL = mkRamp(["#4d556e", "#76829e", "#a4b2c8", "#cbd6e6", "#e8effa", "#ffffff"]);
  const DARK_CAP = mkRamp(["#181a24", "#282c3c", "#424860"]);
  const OUTLINE = rgb("#2b1b15"), METAL_OUT = rgb("#282e42");

  let cur = staticBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.floor(Math.min(x0, x1) - r - 1), xb = Math.ceil(Math.max(x0, x1) + r + 1);
    const ya = Math.floor(Math.min(y0, y1) - r - 1), yb = Math.ceil(Math.max(y0, y1) + r + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        if (ex * ex + ey * ey <= r * r) {
          px(x, y, typeof fn === "function" ? fn(x, y, s, ex / r, ey / r) : fn);
        }
      }
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (edgeColor) {
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
              dst[i] = edgeColor; break;
            }
          }
        }
      }
    }
  }

  function drawLeg(x0, y0, x1, y1, darkBias) {
    part(staticBuf, () => {
      capsule(x0, y0, x1, y1, 3.6, (x, y, s, nx, ny) => {
        return pick(STEEL, clamp(0.68 - nx * 0.44 - ny * 0.14 + darkBias, 0, 1), x, y, 0.25);
      });
      // Non-slip dark rubber floor cap foot
      oval(x1, y1 + 3, 4.6, 2.8, (x, y) => pick(DARK_CAP, clamp(0.65 - (y - y1) * 0.2, 0, 1), x, y, 0.2));
      px(x1 - 2, y1 + 2, DARK_CAP[2]);
    }, METAL_OUT, 1);
  }

  // Back white enameled folding tubular steel legs
  drawLeg(43, 74, 36, 118, -0.16);
  drawLeg(121, 74, 128, 118, -0.16);
  // Horizontal folding cross brace rod
  part(staticBuf, () => {
    capsule(39, 102, 125, 102, 2.5, (x, y, s, nx, ny) => pick(STEEL, clamp(0.62 - ny * 0.45, 0, 1), x, y, 0.25));
    // Subtle angled folding support struts
    capsule(32, 92, 46, 102, 1.8, STEEL[2]);
    capsule(132, 92, 118, 102, 1.8, STEEL[2]);
  }, METAL_OUT, 1);

  // Foreground white enameled folding legs
  drawLeg(35, 86, 25, 134, 0.04);
  drawLeg(129, 86, 139, 134, 0.04);

  // Steel folding locking hinge brackets + struts linking front/back pairs
  part(staticBuf, () => {
    capsule(32, 92, 41, 79, 1.6, STEEL[2]);
    capsule(132, 92, 123, 79, 1.6, STEEL[2]);
    rect(30, 84, 10, 7, STEEL[1]); rect(31, 84, 8, 2, STEEL[4]);
    rect(124, 84, 10, 7, STEEL[1]); rect(125, 84, 8, 2, STEEL[4]);
    px(32, 86, STEEL[5]); px(37, 89, STEEL[0]);
    px(126, 86, STEEL[5]); px(131, 89, STEEL[0]);
  }, METAL_OUT, 1);

  // Soft recessed under-table wood shadow skirt
  part(staticBuf, () => {
    poly([[26, 82], [138, 82], [129, 91], [35, 91]], WOOD[1]);
  }, OUTLINE, 1);

  // Rounded-rect blonde natural wood folding tabletop
  const topPoly = [[36, 44], [128, 44], [146, 56], [148, 72], [130, 82], [34, 82], [16, 72], [18, 56]];
  const topSurfaceMask = new Uint8Array(N * N);
  cur = layer; layer.fill(0);
  poly(topPoly, rgb("#ffffff"));
  for (let i = 0; i < N * N; i++) if (layer[i]) topSurfaceMask[i] = 1;

  part(topBuf, () => {
    poly(topPoly, (x, y) => {
      const warp = noise(x * 0.04, y * 0.14) * 3.8;
      const ring = Math.sin((y * 0.42 + warp) * 1.45);
      const grain = (ring < -0.58 ? -0.09 : ring > 0.65 ? 0.05 : ring * 0.04) + (hash(x, y) - 0.5) * 0.04;
      const plankSeam = (y === 54 || y === 67) ? -0.08 : 0;
      const l = clamp(0.66 - (y - 44) / 96 + grain + plankSeam, 0, 1);
      return pick(WOOD.slice(2), l, x, y, 0.36);
    });
    // Thick smooth rounded front edge rim
    poly([[16, 72], [34, 82], [130, 82], [148, 72], [148, 82], [130, 92], [34, 92], [16, 82]], (x, y) => {
      const rimBase = (x < 34 ? 72 + (x - 16) * 10 / 18 : x > 130 ? 82 - (x - 130) * 10 / 18 : 82);
      const f = clamp((y - rimBase) / 10, 0, 1);
      const shade = 0.72 - f * 0.38 - Math.abs(x - 82) / 180;
      return pick(WOOD.slice(0, 6), clamp(shade, 0, 1), x, y, 0.32);
    });
    // Crisp bright chamfer bevel along front top edge
    for (let x = 34; x <= 130; x++) {
      cur[82 * N + x] = WOOD[7];
      cur[83 * N + x] = WOOD[6];
    }
    for (let k = 0; k <= 18; k++) {
      const lx = 16 + k, ly = Math.round(72 + k * 10 / 18);
      cur[ly * N + lx] = WOOD[6];
      const rx = 148 - k, ry = Math.round(72 + k * 10 / 18);
      cur[ry * N + rx] = WOOD[6];
    }
  }, OUTLINE, 2);

  const topList = [];
  for (let i = 0; i < N * N; i++) if (topBuf[i]) topList.push([i, topBuf[i]]);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    const sheenX = -10 + (t * 190 / 48);
    out.set(staticBuf);

    // Subtle metallic hinge gleam pulsing smoothly
    if (Math.sin(a * 2) > 0.35) {
      out[85 * N + 34] = STEEL[5];
      out[85 * N + 128] = STEEL[5];
    }
    // Delicate specular glints traveling along steel legs
    const lPhase = [4, 16, 28, 40];
    const legPts = [[30, 110], [134, 110], [39, 98], [125, 98]];
    for (let i = 0; i < 4; i++) {
      const u = (t - lPhase[i] + 48) % 48;
      if (u < 6) {
        const [gx, gy] = legPts[i];
        out[gy * N + gx] = STEEL[5];
        out[(gy + 1) * N + gx] = STEEL[5];
      }
    }

    // Tabletop with smooth sweeping silky varnish gloss band
    for (let k = 0; k < topList.length; k++) {
      const pair = topList[k];
      const idx = pair[0];
      let col = pair[1];
      if (topSurfaceMask[idx]) {
        const y = (idx / N) | 0, x = idx - y * N;
        const d = Math.abs((x - sheenX) + (y - 44) * 1.2);
        if (d < 5.2) col = WOOD[7];
        else if (d < 10.5) col = WOOD[6];
      }
      out[idx] = col;
    }

    // Delicate sparkle star kissing the sunlit wood tabletop
    const u = (t + 6) % 48;
    if (u < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][u];
      const sx = 58, sy = 58;
      out[sy * N + sx] = rgb("#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r ? WOOD[7] : rgb("#ffffff");
        out[sy * N + sx - k] = c; out[sy * N + sx + k] = c;
        out[(sy - k) * N + sx] = c; out[(sy + k) * N + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_folding_table_hi;
},
function(){
const furn_green_sofa_hi = (() => {
  // 緑のソファ (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.45) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }
  function weave(x, y) {
    return ((x % 3 === 0) !== (y % 3 === 0) ? -0.05 : 0.03) + (hash(x, y) - 0.5) * 0.04;
  }

  const GRN = mkRamp(["#0e241b", "#163a2a", "#205239", "#2e6f4a", "#41905e", "#5db275", "#86d093", "#b8eab8"]);
  const YEL = mkRamp(["#6e4208", "#9c620f", "#c98618", "#eaad26", "#ffd048", "#ffe67e", "#fff7be"]);
  const WOOD = mkRamp(["#261410", "#422419", "#643824", "#8c5434"]);
  const OUTLINE = rgb("#0e1f19");

  let cur = staticBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, col);
      else oval(x, y, w * 0.5, w * 0.5, col);
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (edgeColor) {
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
              dst[i] = edgeColor; break;
            }
          }
        }
      }
    }
  }

  // 1. Turned dark walnut sofa legs
  for (const [lx, ly] of [[31, 126], [133, 126], [42, 122], [122, 122]]) {
    part(staticBuf, () => {
      poly([[lx - 5, ly], [lx + 5, ly], [lx + 3, ly + 13], [lx - 3, ly + 13]], (x, y) => {
        return pick(WOOD, clamp(0.68 - (x - lx) * 0.1 - (y - ly) * 0.02, 0, 1), x, y, 0.25);
      });
      line(lx - 2, ly + 2, lx - 2, ly + 11, WOOD[3], 1);
    }, rgb("#1b0e0b"), 1);
  }

  // 2. Plush twin-tufted velvet backrest cushions (tailored rounded-rect sofa silhouette)
  part(staticBuf, () => {
    for (const [cx, x0, x1] of [[58, 30, 82], [106, 82, 134]]) {
      poly([[x0 + 6, 36], [x1 - 6, 36], [x1, 44], [x1, 86], [x0, 86], [x0, 44]], (x, y) => {
        const u = (x - cx) / 26, v = (y - 60) / 25;
        const roundTop = v < -0.5 ? (Math.abs(u) * 0.24) : 0;
        const dBtn = Math.hypot((x - cx) / 18, (y - 59) / 14);
        const dimple = Math.exp(-dBtn * dBtn * 12) * -0.44;
        const pillowCurve = Math.cos(clamp(u, -1, 1) * 1.15) * 0.16;
        const l = clamp(0.62 - v * 0.24 + pillowCurve - roundTop + weave(x, y) + dimple, 0, 1);
        return pick(GRN, l, x, y, 0.42);
      });
      // Soft rounded top piping crest highlight
      line(x0 + 8, 38, x1 - 8, 38, GRN[6], 1.5);
      // Tufted button center + subtle radial fabric creases
      oval(cx, 59, 2.5, 2.3, GRN[0]);
      px(cx - 1, 58, GRN[4]);
      line(cx - 9, 54, cx - 3, 58, GRN[1], 1);
      line(cx + 9, 54, cx + 3, 58, GRN[1], 1);
      line(cx - 5, 66, cx - 1, 61, GRN[1], 1);
      line(cx + 5, 66, cx + 1, 61, GRN[1], 1);
    }
    // Soft deep center seam between backrest pillows
    for (let y = 39; y <= 84; y++) {
      cur[y * N + 82] = GRN[0];
      cur[y * N + 81] = GRN[1];
    }
  }, OUTLINE, 2);

  // 3. Lower tailored upholstered apron skirt
  part(staticBuf, () => {
    rect(26, 104, 112, 23, (x, y) => {
      const f = (y - 104) / 22;
      return pick(GRN.slice(0, 5), clamp(0.76 - f * 0.42 - Math.abs(x - 82) / 190 + weave(x, y), 0, 1), x, y, 0.38);
    });
    rect(26, 105, 112, 1, GRN[4]);
    rect(26, 123, 112, 4, GRN[0]);
  }, OUTLINE, 2);

  // 4. Right plush seat cushion (static)
  part(staticBuf, () => {
    poly([[83, 84], [133, 84], [136, 105], [82, 105]], (x, y) => {
      const f = (y - 84) / 21;
      const bull = Math.sin(clamp(f, 0, 1) * Math.PI) * 0.16;
      const l = clamp(0.72 - f * 0.25 + bull - Math.abs(x - 108) / 110 + weave(x, y), 0, 1);
      return pick(GRN.slice(1), l, x, y, 0.42);
    });
    // Piped front upholstery seam
    for (let x = 84; x <= 132; x++) {
      cur[86 * N + x] = GRN[6];
      cur[103 * N + x] = GRN[1];
    }
  }, OUTLINE, 2);

  // Left seat cushion helper (dips softly when yellow cushion lands!)
  function drawLeftSeat(dip) {
    part(out, () => {
      const yTop = 84 + dip;
      poly([[31, yTop], [81, yTop], [82, 105], [28, 105]], (x, y) => {
        const f = (y - yTop) / (105 - yTop);
        const dent = Math.exp(-(((x - 58) / 18) ** 2)) * (dip > 0 ? -0.26 : -0.11);
        const bull = Math.sin(clamp(f, 0, 1) * Math.PI) * 0.16;
        const l = clamp(0.74 - f * 0.25 + bull + dent + weave(x, y), 0, 1);
        return pick(GRN.slice(1), l, x, y, 0.42);
      });
      for (let x = 32; x <= 80; x++) {
        cur[(yTop + 2) * N + x] = GRN[6];
        cur[103 * N + x] = GRN[1];
      }
    }, OUTLINE, 2);
  }

  // Pre-bake rolled plump left & right armrests so they overlap cushion sides cleanly
  const armBuf = new Uint32Array(N * N);
  for (const side of [-1, 1]) {
    const ax = side < 0 ? 26 : 138;
    part(armBuf, () => {
      oval(ax, 82, 13.5, 11.2, (x, y) => {
        const u = (x - ax) / 13.5, v = (y - 82) / 11.2;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(GRN.slice(1), clamp(0.22 + 0.72 * Math.max(0, -0.35 * u - 0.55 * v + 0.72 * z) + weave(x, y), 0, 1), x, y, 0.4);
      });
      rect(ax - 12, 82, 24, 44, (x, y) => {
        const u = (x - ax) / 12;
        return pick(GRN.slice(0, 5), clamp(0.68 - u * side * 0.28 - (y - 82) * 0.008 + weave(x, y), 0, 1), x, y, 0.4);
      });
      // Soft rolled piping edge highlight
      oval(ax, 82, 10.5, 8.2, (x, y) => {
        const d = Math.hypot((x - ax) / 10.5, (y - 82) / 8.2);
        return d > 0.84 && y < 84 ? GRN[6] : 0;
      });
    }, OUTLINE, 2);
  }

  const sparkW = rgb("#fff8c8"), sparkY = rgb("#ffe064");

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const cycle = t % 24;
    let hopY = 0, sqX = 1, sqY = 1, dip = 0;
    if (cycle < 12) {
      const arc = Math.sin((cycle / 12) * Math.PI);
      hopY = -Math.round(arc * 12);
      sqX = 1 - arc * 0.08;
      sqY = 1 + arc * 0.11;
    } else if (cycle < 18) {
      const s = Math.sin(((cycle - 12) / 6) * Math.PI);
      hopY = Math.round(s * 2.5);
      sqX = 1 + s * 0.14;
      sqY = 1 - s * 0.13;
      dip = s > 0.35 ? 2 : 1;
    } else {
      const b = Math.sin(((cycle - 18) / 6) * Math.PI);
      sqX = 1 + b * 0.04;
      sqY = 1 - b * 0.03;
    }

    out.set(staticBuf);
    drawLeftSeat(dip);
    for (let i = 0; i < N * N; i++) if (armBuf[i]) out[i] = armBuf[i];

    // Gentle traveling velvet sheen along backrest crest
    const sx = 46 + Math.round((t * 74 / 48) % 74);
    if (sx < 118 && sx !== 82) {
      out[36 * N + sx] = GRN[7];
      out[36 * N + sx + 1] = GRN[6];
    }

    // Soft cast shadow beneath bouncing yellow pillow
    const shRx = hopY < -2 ? 12 : 18;
    oval(58, 90 + dip, shRx, 4.2, GRN[0]);

    // Plump round sunny-yellow tufted cushion bouncing ("ぽふん！")
    const px0 = 58, py0 = 78 + hopY;
    const rx = 17.5 * sqX, ry = 14.8 * sqY;
    part(out, () => {
      oval(px0, py0, rx, ry, (x, y) => {
        const u = (x - px0) / rx, v = (y - py0) / ry;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const btn = Math.hypot((x - px0) / (rx * 0.7), (y - py0 - 1) / (ry * 0.7));
        const dimple = Math.exp(-btn * btn * 14) * -0.45;
        const l = clamp(0.22 + 0.76 * Math.max(0, -0.42 * u - 0.52 * v + 0.72 * z) + weave(x, y) + dimple, 0, 1);
        return pick(YEL, l, x, y, 0.38);
      });
      oval(px0, py0 + 1, 2.8, 2.3, YEL[0]);
      px(px0 - 1, py0, YEL[5]);
      line(px0 - 9, py0 - 2, px0 - 3, py0, YEL[1], 1);
      line(px0 + 9, py0 - 2, px0 + 3, py0, YEL[1], 1);
      line(px0 - 2, py0 - 8, px0 - 1, py0 - 2, YEL[1], 1);
      line(px0 + 5, py0 + 6, px0 + 2, py0 + 2, YEL[1], 1);
    }, rgb("#5e3608"), 2);

    // Joyful puff accents right at bounce peak
    if (cycle >= 4 && cycle <= 7) {
      px(px0 - 22, py0 - 12, sparkW); px(px0 - 23, py0 - 11, sparkY);
      px(px0 + 22, py0 - 10, sparkW); px(px0 + 23, py0 - 9, sparkY);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_green_sofa_hi;
},
function(){
const furn_single_bed_hi = (() => {
  // シングルベッド (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const footBuf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.42) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }
  function woodGrain(x, y, sx = 0.05, sy = 0.35) {
    const w = noise(x * sx, y * sy * 0.3) * 3.5;
    return Math.sin((y * sy + w) * 1.4) * 0.06 + (hash(x, y) - 0.5) * 0.04;
  }
  function cottonWeave(x, y) {
    return ((x ^ y) & 1) === 0 ? 0.025 : -0.025;
  }

  const WOOD = mkRamp(["#2f1810", "#4d2918", "#703f23", "#965a31", "#bc7a44", "#daa060", "#efd08c", "#f9e4b4"]);
  const SHEET = mkRamp(["#7a8aa8", "#9eb0ce", "#c6d4ea", "#e4edf8", "#f4f8fd", "#ffffff"]);
  const QUILT = mkRamp(["#153b76", "#1f569f", "#2f78c6", "#4b9ae0", "#76bcf4", "#a8dcff", "#d8f2ff"]);
  const WOOD_OUT = rgb("#281410"), SHEET_OUT = rgb("#384664"), QUILT_OUT = rgb("#122c58");

  let cur = staticBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, col);
      else oval(x, y, w * 0.5, w * 0.5, col);
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (edgeColor) {
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
              dst[i] = edgeColor; break;
            }
          }
        }
      }
    }
  }

  // 1. Tall paneled honey-oak headboard with carved side posts
  part(staticBuf, () => {
    poly([[34, 28], [130, 28], [134, 34], [134, 82], [30, 82], [30, 34]], (x, y) => {
      const slat = (x > 40 && x < 124 && y > 38 && y < 74 && (x % 14 === 0)) ? -0.2 : 0;
      const slatHi = (x > 40 && x < 124 && y > 38 && y < 74 && (x % 14 === 1)) ? 0.1 : 0;
      return pick(WOOD, clamp(0.72 - (y - 28) / 88 + woodGrain(y, x, 0.04, 0.35) + slat + slatHi, 0, 1), x, y, 0.36);
    });
    // Rounded crown rail molding
    rect(34, 28, 96, 3, WOOD[7]);
    rect(34, 31, 96, 2, WOOD[5]);
    // Vertical bedposts + turned wooden finial caps
    for (const [px0, side] of [[28, 0], [126, 1]]) {
      rect(px0, 24, 10, 58, (x, y) => pick(WOOD, clamp((side ? 0.42 : 0.72) - (x - px0) * 0.05 + woodGrain(y, x, 0.06, 0.3), 0, 1), x, y, 0.3));
      oval(px0 + 5, 24, 5.2, 3.6, (x, y) => pick(WOOD, clamp(0.78 - (x - (px0 + 5)) * 0.08 - (y - 24) * 0.1, 0, 1), x, y, 0.25));
    }
  }, WOOD_OUT, 2);

  // 2. Wooden side frame rails + mattress deck base
  part(staticBuf, () => {
    poly([[30, 78], [134, 78], [148, 114], [148, 134], [16, 134], [16, 114]], (x, y) => {
      return pick(WOOD.slice(0, 6), clamp(0.68 - (y - 78) / 96 + woodGrain(x, y, 0.04, 0.4), 0, 1), x, y, 0.35);
    });
  }, WOOD_OUT, 2);

  // 3. Exposed crisp ivory cotton mattress sheet near headboard
  part(staticBuf, () => {
    poly([[32, 66], [132, 66], [140, 88], [24, 88]], (x, y) => {
      return pick(SHEET, clamp(0.88 - (y - 66) * 0.012 + cottonWeave(x, y), 0, 1), x, y, 0.35);
    });
  }, SHEET_OUT, 1);

  // 4. Fluffy cloud-like white pillow with corner pleats & center head dimple
  part(staticBuf, () => {
    const pPoly = [[44, 59], [82, 57], [120, 59], [126, 75], [116, 82], [48, 82], [38, 75]];
    poly(pPoly, (x, y) => {
      const dx = (x - 82) / 46, dy = (y - 69) / 14;
      const dimple = Math.exp(-(dx * dx * 8 + dy * dy * 4)) * -0.18;
      const l = clamp(0.95 - dx * dx * 0.34 - (y - 59) * 0.018 + dimple + cottonWeave(x, y), 0, 1);
      return pick(SHEET, l, x, y, 0.42);
    });
    // Soft corner seam creases & pillow crest highlight
    line(54, 70, 74, 73, SHEET[2], 1);
    line(110, 70, 90, 73, SHEET[2], 1);
    line(48, 60, 116, 60, SHEET[5], 1.5);
  }, SHEET_OUT, 2);

  // 5. Low matching wooden footboard & sturdy front corner posts
  part(footBuf, () => {
    rect(20, 119, 124, 17, (x, y) => {
      const bevel = y < 122 ? 0.18 : y > 132 ? -0.22 : 0;
      return pick(WOOD.slice(1, 7), clamp(0.68 - (y - 119) * 0.025 + woodGrain(x, y, 0.04, 0.45) + bevel, 0, 1), x, y, 0.34);
    });
    line(20, 120, 144, 120, WOOD[7], 1.5);
    // Front chamfered corner posts & feet
    for (const [fx, side] of [[15, 0], [138, 1]]) {
      rect(fx, 110, 11, 34, (x, y) => pick(WOOD, clamp((side ? 0.44 : 0.74) - (x - fx) * 0.05, 0, 1), x, y, 0.3));
      oval(fx + 5.5, 110, 5.5, 3.2, side ? WOOD[4] : WOOD[6]);
      rect(fx, 142, 11, 2, WOOD[0]);
    }
    // Lower shadow rail beneath footboard
    rect(26, 134, 112, 4, WOOD[0]);
  }, WOOD_OUT, 2);

  const footList = [];
  for (let i = 0; i < N * N; i++) if (footBuf[i]) footList.push([i, footBuf[i]]);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    const puff = Math.round(Math.sin(a) * 3.0);
    const waveOff = Math.sin(a) * 0.08;
    out.set(staticBuf);

    // Puffy sky-blue quilted duvet gently billowing & breathing
    const yTop = 82 - puff;
    part(out, () => {
      poly([[29, yTop + 4], [54, yTop], [110, yTop], [135, yTop + 4], [146, 114], [146, 125], [18, 125], [18, 114]], (x, y) => {
        const dx = (x - 82) / 64;
        const ripple = Math.sin(x * 0.1 + a) * 0.06 + Math.cos(y * 0.14 - a) * 0.05;
        // Subtle diamond stitched quilting pattern
        const qd = Math.abs((((x + y) % 20 + 20) % 20) - 10) < 0.8 || Math.abs((((x - y) % 20 + 20) % 20) - 10) < 0.8;
        const seam = qd && y > yTop + 14 ? -0.11 : 0;
        const l = clamp(0.76 - dx * dx * 0.28 - (y - yTop) * 0.008 + ripple + waveOff + seam + cottonWeave(x, y), 0, 1);
        return pick(QUILT, l, x, y, 0.4);
      });
      // Turned-down crisp white folded top sheet cuff along comforter edge
      poly([[30, yTop + 2], [54, yTop - 2], [110, yTop - 2], [134, yTop + 2], [138, yTop + 14], [26, yTop + 14]], (x, y) => {
        const f = (y - yTop) / 16;
        const cuffFold = f > 0.78 ? -0.18 : 0;
        return pick(SHEET, clamp(0.92 - f * 0.18 + cuffFold + cottonWeave(x, y), 0, 1), x, y, 0.36);
      });
      line(31, yTop + 2, 133, yTop + 2, SHEET[5], 1.5);
      // Soft side drape folds
      line(54, yTop + 15, 45, 118, QUILT[1], 1.5);
      line(110, yTop + 15, 119, 118, QUILT[1], 1.5);
      if (puff >= 0) line(54, yTop + 20, 110, yTop + 20, QUILT[6], 1.5);
    }, QUILT_OUT, 2);

    // Matching footboard placed in front of blanket base
    for (let k = 0; k < footList.length; k++) {
      const pair = footList[k];
      out[pair[0]] = pair[1];
    }

    // Peaceful gentle sparkle floating above sunlit puffy duvet
    const u = (t + 4) % 48;
    if (u < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][u];
      const sx = 104, sy = 96 - puff;
      out[sy * N + sx] = rgb("#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r ? QUILT[6] : rgb("#ffffff");
        out[sy * N + sx - k] = c; out[sy * N + sx + k] = c;
        out[(sy - k) * N + sx] = c; out[(sy + k) * N + sx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_single_bed_hi;
},
function(){
const furn_dining_table_hi = (() => {
  // ダイニングテーブル (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.4) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }
  function woodGrain(x, y, sx = 0.04, sy = 0.46) {
    const w = noise(x * sx, y * sy * 0.25) * 3.8;
    return Math.sin((y * sy + w) * 1.4) * 0.07 + (hash(x, y) - 0.5) * 0.04;
  }

  const WOOD = mkRamp(["#2f1810", "#4d2918", "#6f3d21", "#93562c", "#b8763e", "#d69a58", "#ecbe7a", "#f9dfa8", "#fff3cc"]);
  const VASE = mkRamp(["#6b7d98", "#92a5be", "#bccadd", "#dfe7f2", "#f2f6fb", "#ffffff"]);
  const STEM = mkRamp(["#11381e", "#1e5e2e", "#368c3e", "#60bc50", "#98e26e"]);
  const PETAL = mkRamp(["#8c520a", "#c88212", "#f0b21e", "#ffd442", "#ffea82", "#fff8c4"]);
  const WOOD_OUT = rgb("#2a1610"), VASE_OUT = rgb("#2c344a"), STEM_OUT = rgb("#12301b"), PETAL_OUT = rgb("#5e3608");

  let cur = staticBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.floor(Math.min(x0, x1) - r - 1), xb = Math.ceil(Math.max(x0, x1) + r + 1);
    const ya = Math.floor(Math.min(y0, y1) - r - 1), yb = Math.ceil(Math.max(y0, y1) + r + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        if (ex * ex + ey * ey <= r * r) {
          px(x, y, typeof fn === "function" ? fn(x, y, s, ex / r, ey / r) : fn);
        }
      }
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (edgeColor) {
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
              dst[i] = edgeColor; break;
            }
          }
        }
      }
    }
  }

  function drawLeg(x, y, h, dark) {
    part(staticBuf, () => {
      poly([[x - 5.2, y], [x + 5.2, y], [x + 3.6, y + h], [x - 3.6, y + h]], (px0, py0) => {
        const l = (dark ? 0.30 : 0.72) - (px0 - x) * 0.08 - (py0 - y) * 0.005 + woodGrain(py0, px0, 0.05, 0.4);
        return pick(WOOD, clamp(l, 0, 1), px0, py0, 0.3);
      });
      if (!dark) rect(x - 3, y, 2, h - 1, WOOD[6]);
      rect(x - 3, y + h - 2, 7, 2, WOOD[0]);
    }, WOOD_OUT, 2);
  }

  // 1. Back tapered legs (cool shadowed for depth)
  drawLeg(43, 94, 41, true);
  drawLeg(121, 94, 41, true);

  // 2. Underside beveled wooden apron skirt
  part(staticBuf, () => {
    rect(31, 88, 102, 16, (x, y) => pick(WOOD.slice(0, 4), clamp(0.62 - (y - 88) * 0.045 + woodGrain(x, y), 0, 1), x, y, 0.32));
    rect(31, 102, 102, 2, WOOD[0]);
  }, WOOD_OUT, 2);

  // 3. Sturdy front tapered dining table legs
  drawLeg(28, 94, 49, false);
  drawLeg(136, 94, 49, false);

  // 4. Warm square/rectangular honey-oak tabletop in 3/4 view
  part(staticBuf, () => {
    poly([[36, 52], [128, 52], [148, 84], [16, 84]], (x, y) => {
      const plank = (y === 60 || y === 69 || y === 77) ? -0.10 : 0;
      const l = clamp(0.66 - (y - 52) / 90 + woodGrain(x, y) + plank, 0, 1);
      return pick(WOOD.slice(1), l, x, y, 0.38);
    });
    // Thick chamfered wooden front edge rim
    rect(16, 84, 133, 10, (x, y) => {
      const f = (y - 84) / 9;
      return pick(WOOD.slice(0, 7), clamp(0.76 - f * 0.45 + woodGrain(x, y, 0.03, 0.4), 0, 1), x, y, 0.34);
    });
    rect(16, 84, 133, 1, WOOD[8]);
    rect(16, 85, 133, 1, WOOD[7]);
    rect(16, 93, 133, 1, WOOD[0]);
    // Subtle soft cast shadow beneath ceramic vase
    oval(82, 71, 12.5, 4.6, WOOD[1]);
  }, WOOD_OUT, 2);

  // 5. Centered glazed cream-white ceramic bud vase with blue painted band
  part(staticBuf, () => {
    oval(82, 64, 10.2, 10.8, (x, y) => {
      const u = (x - 82) / 10.2, v = (y - 64) / 10.8;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const stripe = Math.abs(y - 64) <= 1.6;
      const l = clamp(0.18 + 0.82 * Math.max(0, -0.45 * u - 0.55 * v + 0.68 * z), 0, 1);
      if (stripe) {
        return pick(mkRamp(["#285ea0", "#4c90d6", "#88c4f6", "#c8ebff"]), l, x, y, 0.25);
      }
      return pick(VASE, l, x, y, 0.32);
    });
    // Vase neck & flared glossy lip
    rect(76, 48, 12, 8, (x) => pick(VASE, clamp(0.88 - (x - 76) * 0.06, 0, 1), x, 50, 0.2));
    oval(82, 48, 7.2, 2.5, VASE[3]);
    oval(82, 48, 4.8, 1.5, VASE[0]);
    oval(78, 60, 2.2, 3.2, VASE[5]);
  }, VASE_OUT, 2);

  const sparkW = rgb("#fffbe0"), sparkY = rgb("#ffe268"), centerDk = rgb("#642f0a"), centerMd = rgb("#ba6216"), centerHi = rgb("#ffbc3e");

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    const sway = Math.sin(a) * 5.2;
    const bx = 82, by = 48;
    const fx = bx + sway, fy = 28;
    out.set(staticBuf);

    // Gracefully swaying green stem & twin veined leaves
    part(out, () => {
      capsule(bx, by, fx, fy, 1.7, (x, y, s, nx) => pick(STEM, clamp(0.66 - nx * 0.35, 0, 1), x, y, 0.25));
      const mx = bx + sway * 0.38, my = 40;
      capsule(mx, my, mx - 13, my - 5, 2.8, (x, y, s) => pick(STEM, clamp(0.55 + (1 - s) * 0.22 - (y - my) * 0.04, 0, 1), x, y, 0.25));
      capsule(mx, my + 2, mx + 13, my - 4, 2.8, (x, y, s) => pick(STEM, clamp(0.46 + (1 - s) * 0.2 - (y - my) * 0.04, 0, 1), x, y, 0.25));
    }, STEM_OUT, 1);

    // Cheerful sunny-yellow single daisy/buttercup blossom gently bobbing
    part(out, () => {
      for (let k = 0; k < 8; k++) {
        const ang = k * TAU / 8 + Math.sin(a) * 0.06;
        const px0 = fx + Math.cos(ang) * 7.8;
        const py0 = fy + Math.sin(ang) * 6.8;
        oval(px0, py0, 4.4, 3.8, (x, y) => {
          const l = clamp(0.76 - (y - py0) * 0.08 - (x - px0) * 0.04, 0, 1);
          return pick(PETAL, l, x, y, 0.3);
        });
      }
      oval(fx, fy, 5.2, 4.6, (x, y) => {
        const d = Math.hypot((x - fx) / 5.2, (y - fy) / 4.6);
        if (d > 0.65) return centerDk;
        return y < fy && x < fx + 1 ? centerHi : centerMd;
      });
      px(fx - 2, fy - 1, sparkW);
    }, PETAL_OUT, 2);

    // Delicate drifting golden pollen sparkles
    for (let i = 0; i < 2; i++) {
      const u = (t + i * 24) % 48;
      if (u < 16) {
        const sx = Math.round(fx + (i === 0 ? 12 : -13) + Math.sin(u * 0.4) * 2);
        const sy = Math.round(fy - 4 - u * 0.6);
        if (sy > 6) out[sy * N + sx] = u < 8 ? sparkW : sparkY;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_dining_table_hi;
},
function(){
const furn_side_chest_hi = (() => {
  // サイドチェスト (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.4) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }
  function woodGrain(x, y, sx = 0.045, sy = 0.48) {
    const w = noise(x * sx, y * sy * 0.28) * 3.5;
    return Math.sin((y * sy + w) * 1.45) * 0.07 + (hash(x, y) - 0.5) * 0.04;
  }

  const WOOD = mkRamp(["#2d160e", "#4a2515", "#6e3b1f", "#94552a", "#ba753b", "#d89a56", "#efc07a", "#fae0a8", "#fff3ce"]);
  const BRS = mkRamp(["#4d2c0a", "#7f4d12", "#b87c1e", "#e6b43a", "#ffdc6c", "#fff5b2"]);
  const CLK = mkRamp(["#6a7896", "#98a6c0", "#c4d0e4", "#e6edf8", "#f6f9fe", "#ffffff"]);
  const OUTLINE = rgb("#281410"), CLK_OUT = rgb("#2d344c"), BRS_OUT = rgb("#4a2808");

  let cur = staticBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, col);
      else oval(x, y, w * 0.5, w * 0.5, col);
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (edgeColor) {
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
              dst[i] = edgeColor; break;
            }
          }
        }
      }
    }
  }

  // 1. Gently splayed tapered mid-century wooden cabinet feet
  for (const [fx, fy, slant] of [[42, 131, -3], [112, 131, 3], [130, 121, 3]]) {
    part(staticBuf, () => {
      poly([[fx - 5, fy], [fx + 5, fy], [fx + 4 + slant, fy + 13], [fx - 4 + slant, fy + 13]], (x, y) => {
        return pick(WOOD.slice(0, 5), clamp(0.68 - (x - fx) * 0.08 - (y - fy) * 0.02, 0, 1), x, y, 0.28);
      });
      line(fx - 2, fy + 2, fx - 2 + slant * 0.7, fy + 11, WOOD[5], 1);
    }, OUTLINE, 2);
  }

  // 2. Main chest body (front cabinet carcass + shadowed 3D right wall)
  part(staticBuf, () => {
    poly([[118, 66], [140, 52], [140, 117], [118, 131]], (x, y) => {
      return pick(WOOD.slice(0, 4), clamp(0.42 - (y - 66) / 140 + woodGrain(x, y, 0.08, 0.35), 0, 1), x, y, 0.36);
    });
    rect(34, 66, 84, 65, (x, y) => pick(WOOD.slice(1, 6), clamp(0.62 - (y - 66) / 160 + woodGrain(x, y, 0.05, 0.42), 0, 1), x, y, 0.34));
    rect(34, 66, 3, 65, WOOD[6]);
    rect(115, 66, 3, 65, WOOD[1]);
    rect(34, 129, 84, 2, WOOD[0]);
  }, OUTLINE, 2);

  // 3. Overhanging beveled warm wood tabletop
  part(staticBuf, () => {
    poly([[50, 46], [142, 46], [122, 62], [28, 62]], (x, y) => {
      return pick(WOOD.slice(2), clamp(0.66 - (y - 46) / 42 + woodGrain(x, y, 0.04, 0.5), 0, 1), x, y, 0.36);
    });
    poly([[28, 62], [122, 62], [142, 46], [142, 54], [122, 70], [28, 70]], (x, y) => {
      const f = clamp((y - 62) / 8, 0, 1);
      return pick(WOOD.slice(0, 6), clamp(0.72 - f * 0.42, 0, 1), x, y, 0.32);
    });
    line(28, 62, 122, 62, WOOD[8], 1.5);
    // Soft shadow under alarm clock
    oval(82, 56, 15, 3.8, WOOD[2]);
  }, OUTLINE, 2);

  const dialWhite = rgb("#fffef8"), tickC = rgb("#3c445c"), handBlk = rgb("#241728"), handRed = rgb("#c83232"), chimeC = rgb("#ffe896");

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const glowY = 66 + ((t * 68 / 48) % 68);
    const ringing = t % 24 < 7;
    const wig = ringing ? Math.round(Math.sin(t * 2.4) * 2.6) : 0;
    const bob = ringing && (t & 1) === 0 ? -2 : 0;

    out.set(staticBuf);

    // Three even stacked wooden drawers with sliding warm light sheen & brass knobs
    for (const dy of [73, 92, 111]) {
      part(out, () => {
        rect(41, dy, 70, 15, (x, y) => {
          const bevel = (y - dy < 2) ? 0.16 : (y - dy > 12) ? -0.2 : 0;
          const sheen = Math.abs(y - glowY) < 4.5 ? 0.22 : Math.abs(y - glowY) < 8 ? 0.08 : 0;
          return pick(WOOD.slice(1, 9), clamp(0.60 - (y - dy) * 0.02 + woodGrain(x, y, 0.05, 0.56) + bevel + sheen, 0, 1), x, y, 0.34);
        });
        line(41, dy, 110, dy, WOOD[8], 1);
        line(41, dy + 14, 110, dy + 14, WOOD[0], 1);
        // Subtle inner routed recess lines
        rect(45, dy + 3, 62, 1, WOOD[2]);
        rect(45, dy + 11, 62, 1, WOOD[6]);
      }, rgb("#381c10"), 1);
      // Turned round antique brass drawer knob
      part(out, () => {
        oval(76, dy + 7.5, 4.0, 4.0, BRS[1]);
        oval(76, dy + 7.5, 3.2, 3.2, (x, y) => {
          const u = (x - 76) / 3.2, v = (y - (dy + 7.5)) / 3.2;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return pick(BRS, clamp(0.2 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.68 * z), 0, 1), x, y, 0.28);
        });
        px(75, dy + 6, BRS[5]);
      }, BRS_OUT, 1);
    }

    // Charming enameled white twin-bell retro alarm clock perched on top
    const cx = 82 + wig, cy = 39 + bob;
    // Tiny angled brass peg feet
    line(cx - 10, cy + 12, cx - 12, cy + 17, BRS[2], 2.5);
    line(cx + 10, cy + 12, cx + 12, cy + 17, BRS[2], 2.5);
    // Twin round brass dome bells + center hammer
    part(out, () => {
      for (const side of [-1, 1]) {
        const bx = cx + side * 12, by = cy - 11;
        oval(bx, by, 6.2, 4.8, (x, y) => {
          const u = (x - bx) / 6.2, v = (y - by) / 4.8;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return pick(BRS, clamp(0.2 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), 0, 1), x, y, 0.3);
        });
      }
      // Top ringing striker hammer & stem
      rect(cx - 2, cy - 18, 4, 6, BRS[2]);
      oval(cx, cy - 17, 4.2, 2.2, BRS[4]);
      px(cx - 1, cy - 18, BRS[5]);
    }, BRS_OUT, 1);

    // Round enameled white clock body + crisp dial face + hands
    part(out, () => {
      oval(cx, cy, 14.5, 14.0, (x, y) => {
        const u = (x - cx) / 14.5, v = (y - cy) / 14.0;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(CLK, clamp(0.2 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), 0, 1), x, y, 0.32);
      });
      oval(cx, cy, 10.6, 10.2, dialWhite);
      // Glossy subtle rim tick marks around dial
      for (let h = 0; h < 12; h++) {
        const ang = h * TAU / 12;
        const major = h % 3 === 0;
        px(cx + Math.cos(ang) * 8.4, cy + Math.sin(ang) * 8.0, major ? handBlk : tickC);
      }
      // Clock hands (hour, minute, red second hand)
      line(cx, cy, cx, cy - 6.2, handBlk, 1.5);
      line(cx, cy, cx + 5.2, cy + 1.4, handBlk, 1.5);
      line(cx, cy, cx - 4.0, cy + 4.8, handRed, 1);
      oval(cx, cy, 1.6, 1.6, BRS[2]);
    }, CLK_OUT, 2);

    // Cute chime vibration arcs when alarm clock rings!
    if (ringing) {
      for (const side of [-1, 1]) {
        const rx = cx + side * 22, ry = cy - 13;
        line(rx, ry - 4, rx + side * 3, ry, chimeC, 1);
        line(rx + side * 3, ry, rx, ry + 4, chimeC, 1);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_side_chest_hi;
},
function(){
const furn_wooden_wardrobe_hi = (() => {
  // 木のクローゼット (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const doorBuf = new Uint32Array(N * N);
  const doorMask = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.4) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }
  function vWoodGrain(x, y, sx = 0.52, sy = 0.04) {
    const w = noise(x * sx * 0.25, y * sy) * 3.8;
    return Math.sin((x * sx + w) * 1.45) * 0.07 + (hash(x, y) - 0.5) * 0.04;
  }

  const WOOD = mkRamp(["#22100d", "#3a1b14", "#582a1b", "#7c3f24", "#a15830", "#c47744", "#df9a5e", "#f2c184", "#fce0aa"]);
  const BRS = mkRamp(["#4e2c0a", "#824e12", "#bc7e1e", "#eab63a", "#ffdc6c", "#fff5b4"]);
  const OUTLINE = rgb("#21100e"), BRS_OUT = rgb("#462708");

  let cur = staticBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (edgeColor) {
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
              dst[i] = edgeColor; break;
            }
          }
        }
      }
    }
  }

  // 1. Turned wooden bun feet beneath base plinth
  for (const fx of [43, 111]) {
    part(staticBuf, () => {
      oval(fx, 143, 7.6, 5.2, (x, y) => {
        const u = (x - fx) / 7.6, v = (y - 143) / 5.2;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(WOOD.slice(0, 5), clamp(0.18 + 0.78 * Math.max(0, -0.4 * u - 0.55 * v + 0.7 * z), 0, 1), x, y, 0.28);
      });
    }, OUTLINE, 2);
  }

  // 2. Tall cabinet carcass & shadowed 3D perspective right wall
  part(staticBuf, () => {
    poly([[118, 28], [134, 18], [134, 128], [118, 139]], (x, y) => {
      return pick(WOOD.slice(0, 4), clamp(0.38 - (y - 28) / 280 + vWoodGrain(x, y, 0.5, 0.05), 0, 1), x, y, 0.35);
    });
    rect(34, 28, 84, 110, WOOD[2]);
    // Molded decorative plinth skirt along cabinet bottom
    rect(31, 133, 89, 8, (x, y) => pick(WOOD.slice(0, 6), clamp(0.68 - (y - 133) * 0.08 + vWoodGrain(x, y, 0.1, 0.4), 0, 1), x, y, 0.32));
    rect(31, 133, 89, 1, WOOD[7]);
    rect(31, 140, 89, 1, WOOD[0]);
  }, OUTLINE, 2);

  // 3. Double hinged shaker doors (観音開き) baked with glossy mask for sheen sweep
  function drawDoor(dx, dw) {
    rect(dx, 34, dw, 96, (x, y) => {
      doorMask[y * N + x] = 1;
      const l = clamp(0.58 + vWoodGrain(x, y) - (y - 34) * 0.002, 0, 1);
      return pick(WOOD.slice(1, 7), l, x, y, 0.36);
    });
    rect(dx, 34, dw, 1, WOOD[7]);
    rect(dx, 34, 1, 96, WOOD[6]);
    rect(dx, 129, dw, 1, WOOD[0]);
    // Two recessed shaker molding panels (upper tall + lower square)
    for (const [py, ph] of [[41, 52], [100, 23]]) {
      const ix = dx + 7, iw = dw - 14;
      rect(ix, py, iw, ph, WOOD[0]);
      rect(ix + 2, py + 2, iw - 4, ph - 4, (x, y) => {
        doorMask[y * N + x] = 1;
        return pick(WOOD.slice(1, 6), clamp(0.50 + vWoodGrain(x, y, 0.56, 0.04), 0, 1), x, y, 0.32);
      });
      // Beveled recessed inner molding highlights & top shadow
      rect(ix + 2, py + 2, iw - 4, 1, WOOD[1]);
      rect(ix + 2, py + 2, 1, ph - 4, WOOD[1]);
      rect(ix + 2, py + ph - 2, iw - 4, 1, WOOD[6]);
      rect(ix + iw - 2, py + 2, 1, ph - 4, WOOD[5]);
    }
  }
  part(doorBuf, () => {
    drawDoor(39, 36);
    drawDoor(77, 36);
    // Deep shadow seam dividing twin doors
    rect(75, 34, 2, 96, WOOD[0]);
  }, rgb("#26110e"), 1);

  const doorList = [];
  for (let i = 0; i < N * N; i++) if (doorBuf[i]) doorList.push([i, doorBuf[i]]);

  // 4. Grand sculpted overhanging cornice crown molding at top
  const crownBuf = new Uint32Array(N * N);
  part(crownBuf, () => {
    poly([[46, 18], [134, 18], [122, 26], [30, 26]], (x, y) => pick(WOOD.slice(2), clamp(0.74 - (y - 18) * 0.04, 0, 1), x, y, 0.32));
    rect(30, 26, 93, 7, (x, y) => pick(WOOD.slice(0, 7), clamp(0.78 - (y - 26) * 0.12, 0, 1), x, y, 0.32));
    rect(30, 26, 93, 1, WOOD[8]);
    rect(32, 32, 89, 2, WOOD[0]);
    poly([[122, 26], [134, 18], [134, 24], [122, 32]], WOOD[0]);
  }, OUTLINE, 2);

  // Brass round door knobs + backplate escutcheons
  const knobBuf = new Uint32Array(N * N);
  for (const kx of [68, 84]) {
    part(knobBuf, () => {
      oval(kx, 82, 6.2, 6.2, BRS[1]);
      oval(kx, 82, 4.8, 4.8, (x, y) => {
        const u = (x - kx) / 4.8, v = (y - 82) / 4.8;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(BRS, clamp(0.2 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), 0, 1), x, y, 0.25);
      });
      px(kx - 1, 80, BRS[5]);
      px(kx - 2, 81, BRS[4]);
    }, BRS_OUT, 1);
  }

  function drawSparkle(x, y, t, at) {
    const u = (t - at + 48) % 48;
    if (u < 9) {
      const r = [0, 1, 2, 4, 3, 2, 1, 0, 0][u];
      out[y * N + x] = rgb("#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k > r * 0.6 ? BRS[5] : rgb("#ffffff");
        out[y * N + x - k] = c; out[y * N + x + k] = c;
        out[(y - k) * N + x] = c; out[(y + k) * N + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const sheenX = 12 + (t * 144 / 48);
    out.set(staticBuf);

    // Double doors with smooth diagonal varnish gloss sheen gliding across
    for (let k = 0; k < doorList.length; k++) {
      const pair = doorList[k];
      const idx = pair[0];
      let col = pair[1];
      if (doorMask[idx]) {
        const y = (idx / N) | 0, x = idx - y * N;
        const d = Math.abs((x - sheenX) + (y - 82) * 0.44);
        if (d < 4.5) col = WOOD[8];
        else if (d < 9.5) col = WOOD[7];
      }
      out[idx] = col;
    }

    for (let i = 0; i < N * N; i++) {
      if (crownBuf[i]) out[i] = crownBuf[i];
      if (knobBuf[i]) out[i] = knobBuf[i];
    }

    drawSparkle(68, 82, t, 8);
    drawSparkle(84, 82, t, 30);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_wooden_wardrobe_hi;
}
]);
