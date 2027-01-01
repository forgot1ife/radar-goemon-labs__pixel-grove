window.pixelBatch("9271-mono",[
function(){
const bg_sunny_park_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 16, W = 132, H = 124, R = 14;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const basePark = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * S + (X0 + i)] = 1;
  }

  function put(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (mask[i]) dest[i] = c;
  }
  function fillRect(dest, x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      put(dest, x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function oval(dest, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(dest, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }

  // Bright midday sky -> rolling distant treeline -> lawn meadow -> gravel walkway
  for (let y = Y0; y < 94; y++) {
    const v = (y - Y0) / (94 - Y0);
    const inkRate = clamp(0.46 * (1 - v * 0.92), 0.02, 0.48);
    for (let x = X0; x < X0 + W; x++) {
      const i = y * S + x;
      if (mask[i]) basePark[i] = bayer(x, y) < inkRate ? 1 : 2;
    }
  }
  // Distant rounded treeline
  for (let x = X0; x < X0 + W; x += 14) {
    oval(basePark, x, 87 + Math.sin(x * 0.25) * 3.5, 13, 9.5, (px, py, dx, dy) => (bayer(px, py) < 0.35 + dy * 0.22 ? 1 : 2));
  }
  // Sunlit meadow grass
  for (let y = 84; y < Y0 + H; y++) {
    for (let x = X0; x < X0 + W; x++) {
      const i = y * S + x;
      if (!mask[i]) continue;
      const ridge = 86 + Math.sin((x - X0) * 0.04) * 5;
      if (y < ridge) continue;
      const v = (y - ridge) / 54;
      const turf = (y % 4 === 0 && ((x + y) % 9 === 0)) ? 0.2 : 0;
      basePark[i] = y < ridge + 1.8 ? 1 : (bayer(x, y) < clamp(0.14 + v * 0.36 + turf, 0.1, 0.56) ? 1 : 2);
    }
  }
  // Sunny gravel path broadening under park bench
  for (let y = 117; y < Y0 + H; y++) {
    const hw = 54 + (y - 117) * 1.8;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      put(basePark, x, y, (y === 117 || bayer(x, y) < 0.08 + (y - 117) * 0.01) ? 1 : 2);
    }
  }

  function drawTree(cx, cy, r, sw) {
    // Trunk with woodcut shadow on right
    fillRect(buf, cx - 5, cy + r - 6, 11, 29, (x, y, i) => {
      if (i === 0 || i === 10) return 1;
      if (i < 4) return 2;
      return bayer(x, y) < 0.65 ? 1 : 2;
    });
    // Scalloped leaf crown puffs with dark rim and sunlit left crown
    const lobes = [[-r * 0.45, r * 0.12, r * 0.6], [r * 0.45, r * 0.15, r * 0.58], [0, -r * 0.28, r * 0.68], [0, r * 0.1, r * 0.68]];
    for (const [ox, oy, sr] of lobes) oval(buf, cx + ox + sw, cy + oy, sr + 1.8, sr * 0.85 + 1.8, 1);
    for (const [ox, oy, sr] of lobes) {
      oval(buf, cx + ox + sw, cy + oy, sr, sr * 0.85, (x, y, dx, dy) => {
        const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        const l = 0.2 + 0.8 * Math.max(0, -0.45 * dx - 0.52 * dy + 0.55 * z);
        return bayer(x, y) < clamp(0.68 - l * 0.62, 0.06, 0.72) ? 1 : 2;
      });
    }
  }

  function drawCloud(cx, cy, sc) {
    const puffs = [[0, 0, 14, 6.2], [-8, 1.4, 8.6, 4.8], [7.2, 1.0, 9.0, 5.0], [-1.0, -3.4, 8.6, 5.4]];
    for (const [ox, oy, rx, ry] of puffs) oval(buf, cx + ox * sc, cy + oy * sc, rx * sc + 1.5, ry * sc + 1.5, 1);
    for (const [ox, oy, rx, ry] of puffs) oval(buf, cx + ox * sc, cy + oy * sc, rx * sc, ry * sc, (x, y, dx, dy) => (dy > 0.48 && bayer(x, y) < 0.24 ? 1 : 2));
  }

  function drawBench() {
    const bx = 46, by = 98;
    // Soft dappled ground shadow beneath bench
    oval(buf, bx + 32, by + 26.5, 36, 5.2, (x, y) => ((x + y) & 1) ? 1 : 2);
    // Back wooden slats
    for (let s = 0; s < 3; s++) {
      const sy = by + s * 7;
      fillRect(buf, bx, sy, 64, 5, (x, y, i, j) => {
        if (i === 0 || i === 63 || j === 0 || j === 4) return 1;
        if (j === 1) return 2;
        return (j === 3 && (i % 7 === 0 || bayer(x, y) < 0.35)) ? 1 : 2;
      });
    }
    // Cast-iron vertical backrest frames
    fillRect(buf, bx + 5, by - 2, 4, 29, 1);
    fillRect(buf, bx + 55, by - 2, 4, 29, 1);
    fillRect(buf, bx + 6, by, 1, 18, 2);
    fillRect(buf, bx + 56, by, 1, 18, 2);
    // Front thick bench seat slab
    fillRect(buf, bx - 3, by + 16, 70, 7, (x, y, i, j) => {
      if (i === 0 || i === 69 || j === 0 || j === 6) return 1;
      if (j <= 2) return 2;
      return bayer(x, y) < 0.34 ? 1 : 2;
    });
    // Armrests & sturdy iron legs
    fillRect(buf, bx + 3, by + 12, 7, 4, 1);
    fillRect(buf, bx + 54, by + 12, 7, 4, 1);
    fillRect(buf, bx + 4, by + 13, 5, 1, 2);
    fillRect(buf, bx + 55, by + 13, 5, 1, 2);
    fillRect(buf, bx + 4, by + 23, 5, 7, 1);
    fillRect(buf, bx + 55, by + 23, 5, 7, 1);
  }

  function drawBorder() {
    for (let y = Y0 - 3; y <= Y0 + H + 2; y++) {
      for (let x = X0 - 3; x <= X0 + W + 2; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 6 && mask[(y + dy) * S + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const sw = Math.sin(t) * 2.0;
    buf.set(basePark);

    // Drifting sunlit park clouds
    const c1 = X0 - 12 + ((f * (W + 24)) / 48);
    const c2 = 96 - Math.sin(t) * 7.5;
    drawCloud(c1, 36, 0.96);
    drawCloud(c2, 30, 0.74);

    // Midground rustling rounded park trees
    drawTree(34, 65, 18.5, sw);
    drawTree(120, 61, 20.5, sw * 0.85);
    drawTree(72, 70, 14.0, sw * 0.65);

    drawBench();

    // Foreground inked bush & crisp park wildflowers
    oval(buf, 24, 110, 11, 7.2, 1);
    oval(buf, 23, 109, 9.2, 5.5, (x, y, dx, dy) => (bayer(x, y) < clamp(0.45 + dy * 0.4, 0.1, 0.7) ? 1 : 2));
    for (const [fx, fy] of [[28, 120], [122, 112], [130, 122], [38, 128]]) {
      oval(buf, fx, fy, 3.0, 2.4, 1);
      oval(buf, fx, fy, 1.8, 1.3, 2);
      put(buf, fx, fy, 1);
    }

    drawBorder();
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_sunny_park_mono;
},
function(){
const bg_castle_town_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 16, W = 132, H = 124, R = 14;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const baseSky = new Uint8Array(S * S);
  const townLayer = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * S + (X0 + i)] = 1;
  }

  function put(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (mask[i]) dest[i] = c;
  }
  function fillRect(dest, x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      put(dest, x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function oval(dest, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(dest, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function tri(dest, ax, ay, bx, by, cx, cy, fn) {
    const minX = Math.floor(Math.min(ax, bx, cx)), maxX = Math.ceil(Math.max(ax, bx, cx));
    const minY = Math.floor(Math.min(ay, by, cy)), maxY = Math.ceil(Math.max(ay, by, cy));
    const denom = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / denom;
        const v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / denom;
        const w = 1 - u - v;
        if (u >= -0.01 && v >= -0.01 && w >= -0.01) put(dest, x, y, fn(x, y));
      }
    }
  }

  // Sky zenith halftone gradient
  for (let y = Y0; y < 102; y++) {
    const v = (y - Y0) / (102 - Y0);
    const inkRate = clamp(0.42 * (1 - v), 0.02, 0.44);
    for (let x = X0; x < X0 + W; x++) {
      const i = y * S + x;
      if (mask[i]) baseSky[i] = bayer(x, y) < inkRate ? 1 : 2;
    }
  }

  // Majestic hilltop white castle with turrets, battlements & dark gate
  oval(townLayer, 78, 94, 41, 27, (x, y, dx, dy) => (dy < -0.78 ? 1 : bayer(x, y) < 0.25 + (y - 68) * 0.008 ? 1 : 2));
  fillRect(townLayer, 53, 62, 50, 25, (x, y, i, j) => {
    if (i === 0 || i === 49 || j === 0) return 1;
    if (i > 45) return ((x + y) & 1) ? 1 : 2;
    return (j % 5 === 0 && ((i + j) % 9 === 0)) ? 1 : 2;
  });
  for (let x = 53; x <= 99; x += 7) fillRect(townLayer, x, 58, 4, 4, (px, py, i, j) => (i === 0 || i === 3 || j === 0 ? 1 : 2));
  // Dark arched castle gate
  oval(townLayer, 78, 80, 6.8, 6.8, 1);
  fillRect(townLayer, 71, 80, 15, 7, 1);

  function bakeSpire(cx, topY, baseY, w) {
    const hw = Math.floor(w / 2);
    fillRect(townLayer, cx - hw, topY + 14, w, baseY - (topY + 14), (x, y, i) => {
      if (i === 0 || i === w - 1) return 1;
      if (i >= w - 3) return ((x + y) & 1) ? 1 : 2;
      return 2;
    });
    fillRect(townLayer, cx - 1, topY + 20, 3, 5, 1);
    tri(townLayer, cx - hw - 4, topY + 15, cx, topY, cx + hw + 4, topY + 15, (x, y) => {
      if (Math.abs(x - cx) <= 1 && y === topY + 1) return 1;
      if (x < cx) return bayer(x, y) < 0.25 ? 1 : 2;
      return ((x + y) % 2 === 0 || (x - y) % 3 === 0) ? 1 : 2;
    });
    // Crisp dark base line under roof overhang
    fillRect(townLayer, cx - hw - 3, topY + 14, w + 7, 2, 1);
  }
  bakeSpire(55, 41, 84, 12);
  bakeSpire(101, 43, 84, 12);
  bakeSpire(78, 30, 71, 16);

  // Rolling framing village hills
  oval(townLayer, 32, 112, 46, 25, (x, y) => bayer(x, y) < 0.34 ? 1 : 2);
  oval(townLayer, 124, 112, 46, 25, (x, y) => bayer(x, y) < 0.42 ? 1 : 2);

  // Cobblestone village plaza terrace
  for (let y = 105; y < Y0 + H; y++) {
    for (let x = X0; x < X0 + W; x++) {
      const mort = (y % 6 === 0) || ((x + ((y / 6) | 0) * 5) % 10 === 0);
      put(townLayer, x, y, mort ? 1 : 2);
    }
  }

  // Charming half-timbered red-roofed cottages with tiled woodcut shading
  function bakeCottage(x, y, w, h, roofH) {
    // Crisp white plaster walls + timber beams + shadow right edge
    fillRect(townLayer, x, y, w, h, (px, py, i, j) => {
      if (i === 0 || i === w - 1 || j === h - 1 || j === 4) return 1;
      if (i > w - 4) return ((px + py) & 1) ? 1 : 2;
      return 2;
    });
    const dx = x + Math.floor(w / 2) - 3;
    fillRect(townLayer, dx, y + h - 9, 6, 9, 1);
    fillRect(townLayer, dx + 1, y + h - 8, 2, 6, 2);
    // Tiny cottage panes (lit dark-rimmed openings)
    if (w >= 20) {
      fillRect(townLayer, x + 3, y + 7, 4, 4, 1);
      fillRect(townLayer, x + w - 7, y + 7, 4, 4, 1);
      put(townLayer, x + 4, y + 8, 2); put(townLayer, x + w - 6, y + 8, 2);
    } else {
      fillRect(townLayer, x + 4, y + 7, 4, 4, 1);
      put(townLayer, x + 5, y + 8, 2);
    }
    // Pitched tiled roof with bright lit left slope & dark cross-hatched right slope
    tri(townLayer, x - 5, y + 2, x + w / 2, y - roofH, x + w + 4, y + 2, (px, py) => {
      const slopeLine = Math.abs(py - y + roofH * (1 - Math.abs(px - (x + w / 2)) / (w / 2 + 4.5))) < 1.3;
      if (slopeLine || py === y + 1) return 1;
      if (px < x + w / 2) {
        return ((py - y) % 3 === 0 && (px % 4 !== 0)) ? 1 : 2;
      }
      return (((px + py) % 2 === 0) || ((py - y) % 3 === 0)) ? 1 : 2;
    });
  }
  bakeCottage(41, 98, 20, 18, 12);
  bakeCottage(90, 98, 20, 18, 12);
  bakeCottage(19, 110, 22, 20, 13);
  bakeCottage(108, 110, 25, 20, 13);
  bakeCottage(64, 105, 25, 22, 14);

  // Foreground village trees tucked at bottom corners
  oval(townLayer, 32, 133, 10, 7, 1);
  oval(townLayer, 31, 132, 8, 5, (x, y) => bayer(x, y) < 0.3 ? 1 : 2);
  oval(townLayer, 124, 133, 10, 7, 1);
  oval(townLayer, 123, 132, 8, 5, (x, y) => bayer(x, y) < 0.3 ? 1 : 2);

  function drawCloud(cx, cy) {
    const puffs = [[0, 0, 12.5, 5.6], [-6, -2, 7.2, 4.4], [5, -1.2, 7.8, 4.8]];
    for (const [ox, oy, rx, ry] of puffs) oval(buf, cx + ox, cy + oy, rx + 1.5, ry + 1.5, 1);
    for (const [ox, oy, rx, ry] of puffs) oval(buf, cx + ox, cy + oy, rx, ry, 2);
  }

  function drawBorder() {
    for (let y = Y0 - 3; y <= Y0 + H + 2; y++) {
      for (let x = X0 - 3; x <= X0 + W + 2; x++) {
        const i = y * S + x;
        if (mask[i]) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 6 && mask[(y + dy) * S + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    buf.set(baseSky);

    // Slow drifting rounded clouds
    drawCloud(28 + Math.sin(t) * 6.5, 32);
    drawCloud(112 + Math.cos(t) * 5.8, 37);

    // Composite castle hill, plaza & cottages
    for (let i = 0; i < S * S; i++) if (townLayer[i]) buf[i] = townLayer[i];

    // Animated waving castle pennant atop central spire
    const fx = 78, fy = 29;
    fillRect(buf, fx, fy - 11, 2, 12, 1);
    const wave = Math.sin(t * 2);
    for (let i = 0; i < 11; i++) {
      const wy = Math.round(fy - 11 + Math.sin(i * 0.45 - t * 3) * (1.2 + i * 0.08));
      const h = Math.max(1, 5 - Math.floor(i * 0.35));
      put(buf, fx + 2 + i, wy - 1, 1);
      put(buf, fx + 2 + i, wy + h, 1);
      for (let j = 0; j < h; j++) put(buf, fx + 2 + i, wy + j, (i > 2 && i < 6) ? 1 : 2);
    }
    if (wave > 0.6) put(buf, fx + 13, fy - 9, 1);

    // Cozy chimney smoke puff curling upward from center cottage
    const p = f / 48;
    const sx = 82 + Math.sin(p * TAU) * 3.8;
    const sy = 94 - p * 20;
    if (p < 0.85) {
      const r = 2.6 + p * 2.2;
      oval(buf, sx, sy, r + 1.0, r * 0.85 + 1.0, 1);
      oval(buf, sx, sy, r, r * 0.85, 2);
    }

    drawBorder();
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_castle_town_mono;
},
function(){
const furn_armchair_cozy_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - lw), y0 = Math.max(2, by0 - lw);
    const x1 = Math.min(S - 3, bx1 + lw), y1 = Math.min(S - 3, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (tmp[i - d] || tmp[i + d] || tmp[i - d * S] || tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) buf[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function roundBox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - i : i >= w - r ? i - (w - r - 1) : 0;
        const dy = j < r ? r - j : j >= h - r ? j - (h - r - 1) : 0;
        if (dx * dx + dy * dy <= r * r + 0.5) putT(x + i, y + j, fn(x + i, y + j, i, j));
      }
    }
  }
  function tOval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = dx * dx + dy * dy;
        if (d <= 1) putT(x, y, fn(x, y, dx, dy, Math.sqrt(1 - d)));
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) buf[y * S + x] = c;
  }
  function fabricShade(x, y, l) {
    // Rich warm upholstery stipple texture (light cream/gold value, never black mud)
    const inkRate = clamp(0.68 - l * 0.72, 0.0, 0.68);
    const weave = ((x + y) % 8 === 0 && (x - y) % 4 === 0) ? 0.05 : 0;
    return bayer(x, y) < inkRate + weave ? 1 : 2;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const bounce = Math.sin(t * 2) * 2.6;
    const sheenPos = 28 + (f / 48) * 102;
    buf.fill(0);

    // 1. Rear turned wooden legs
    for (const lx of [41, 106]) {
      roundBox(lx, 112, 9, 17, 1, (x, y, i) => (i < 3 ? 2 : 1));
    }
    commit(2);

    // 2. Angled front tapered wooden legs with vertical wood-grain
    for (const [lx, tilt] of [[34, -1], [111, 1]]) {
      for (let j = 0; j < 23; j++) {
        const w = j < 11 ? 11 : j < 18 ? 9 : 8;
        const ox = Math.round(lx + (j > 9 ? tilt * (j - 9) * 0.25 : 0));
        for (let i = 0; i < w; i++) {
          const u = i / (w - 1);
          putT(ox + i, 112 + j, u < 0.28 ? 2 : (u > 0.72 || ((ox + i + j) % 5 === 0)) ? 1 : (bayer(ox + i, 112 + j) < 0.35 ? 1 : 2));
        }
      }
    }
    commit(2);

    // 3. Plump tufted backrest cushion with vertical channel pleats & moving sheen
    roundBox(34, 24, 88, 65, 20, (x, y) => {
      const dx = (x - 78) / 46, dy = (y - 52) / 36;
      const channel = Math.abs(Math.sin((x - 36) * Math.PI / 28)) * 0.22;
      const sheen = Math.max(0, 1 - Math.abs((x + y * 0.4) - (sheenPos + 16)) / 9) * 0.32;
      const l = clamp(0.56 - 0.22 * dx - 0.34 * dy + channel + sheen, 0.08, 0.98);
      return fabricShade(x, y, l);
    });
    // Vertical tufted channel crease lines & button dimples
    for (const cx of [64, 92]) {
      for (let y = 30; y <= 76; y++) {
        putT(cx, y, 1); putT(cx + 1, y, 1);
        putT(cx - 2, y, 2);
      }
      tOval(cx, 53, 3.6, 3.2, (x, y, dx, dy) => (dx < 0 && dy < 0 ? 2 : 1));
    }
    // Stitched top crown welt highlight
    for (let x = 50; x <= 106; x++) {
      putT(x, 26, 2); putT(x, 27, 2);
      if (x % 6 === 0) putT(x, 29, 1);
    }
    commit(3);

    // 4. Sturdy beveled wooden apron rail
    roundBox(32, 99, 92, 16, 6, (x, y, i, j) => {
      if (j === 1 || j === 2) return 2;
      const grain = Math.sin(x * 0.08 + j * 0.7) > 0.65;
      return grain || bayer(x, y) < clamp(0.28 + j * 0.04, 0.2, 0.85) ? 1 : 2;
    });
    commit(2);

    // 5. Bouncy plush seat cushion breathing softly
    const sy = Math.round(74 + bounce);
    const sh = Math.round(30 - bounce * 0.7);
    roundBox(38, sy, 80, sh, 11, (x, y) => {
      const dx = (x - 78) / 42, dy = (y - (sy + 9)) / 18;
      const sheen = Math.max(0, 1 - Math.abs((x + (y - sy) * 0.9) - sheenPos) / 8.5) * 0.36;
      const l = clamp(0.68 - 0.18 * dx - 0.4 * dy + sheen, 0.12, 0.99);
      return fabricShade(x, y, l);
    });
    // Crisp stitched front cushion welt seam
    for (let x = 44; x <= 111; x++) {
      putT(x, sy + 11, 2);
      putT(x, sy + 13, 1);
    }
    commit(3);

    // 6. Chubby rolled armrests with classic spiral scroll end-caps
    for (const [ax, side] of [[19, -1], [109, 1]]) {
      roundBox(ax, 60, 28, 49, 11, (x, y) => {
        const u = (x - ax) / 27, v = (y - 60) / 48;
        const roll = Math.cos((u - 0.42) * 2.2) * 0.28;
        const l = clamp(0.56 - v * 0.34 + roll + (side < 0 ? 0.08 : -0.06), 0.1, 0.96);
        return fabricShade(x, y, l);
      });
      tOval(ax + 14, 74, 12.2, 12.2, (x, y, dx, dy, z) => {
        const r = Math.hypot(dx, dy);
        if (r > 0.88) return 1;
        if (r > 0.72 && r < 0.8) return 1;
        const l = clamp(0.24 + 0.76 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.55 * z), 0.1, 0.98);
        return fabricShade(x, y, l);
      });
      // Center button tuft on rolled arm cap
      tOval(ax + 14, 74, 4.6, 4.6, (x, y, dx, dy) => (dx < -0.2 && dy < -0.2 ? 2 : 1));
      commit(3);
    }

    // 7. Sunlit gleam star twinkling across seat corner
    const sp = Math.sin(t * 2 + 0.6);
    if (sp > 0.55) {
      const gx = 54, gy = sy + 3, r = sp > 0.82 ? 6 : 4;
      for (let i = -r - 1; i <= r + 1; i++) {
        dot(gx + i, gy - 1, 1); dot(gx + i, gy + 1, 1);
        dot(gx - 1, gy + i, 1); dot(gx + 1, gy + i, 1);
      }
      for (let i = -r; i <= r; i++) { dot(gx + i, gy, 2); dot(gx, gy + i, 2); }
    }

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_armchair_cozy_mono;
},
function(){
const furn_bookshelf_mini_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseShelf = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - lw), y0 = Math.max(2, by0 - lw);
    const x1 = Math.min(S - 3, bx1 + lw), y1 = Math.min(S - 3, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (tmp[i - d] || tmp[i + d] || tmp[i - d * S] || tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) dest[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function tRect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      putT(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function tPoly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01, xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) putT(x, y, fn(x, y));
      }
    }
  }
  function tOval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) putT(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function dot(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) dest[y * S + x] = c;
  }

  // 1. Two-tier natural-wood mini bookshelf carcass (3/4 top bevel + wood-grain!)
  tPoly([[30, 50], [126, 50], [134, 60], [22, 60]], (x, y) => {
    const grain = Math.sin(y * 0.9 + Math.sin(x * 0.04) * 1.4) > 0.72;
    return grain || bayer(x, y) < 0.14 ? 1 : 2;
  });
  tRect(22, 60, 112, 70, (x, y, i, j) => {
    if (j <= 2 || i <= 2) return 2;
    if (i >= 110 || j >= 68) return 1;
    const grain = (y % 5 === 0 && (Math.sin(x * 0.08 + y) > 0.35));
    return grain || bayer(x, y) < clamp(0.18 + i * 0.002 + j * 0.002, 0.14, 0.42) ? 1 : 2;
  });
  // Short wooden cabinet feet
  tRect(28, 130, 13, 8, (x, y, i) => (i < 4 ? 2 : (i > 9 ? 1 : (bayer(x, y) < 0.45 ? 1 : 2))));
  tRect(115, 130, 13, 8, (x, y, i) => (i < 4 ? 2 : (i > 9 ? 1 : (bayer(x, y) < 0.45 ? 1 : 2))));
  // Upper & lower recessed cubby cavities (dark hatched back walls!)
  for (const [cy, ch] of [[67, 27], [100, 26]]) {
    tRect(32, cy, 92, ch, (x, y, i, j) => {
      if (j < 4) return 1;
      if (j === ch - 1) return 2;
      return bayer(x, y) < clamp(0.76 - j * 0.015, 0.45, 0.85) ? 1 : 2;
    });
  }
  commit(baseShelf, 3);

  // Crisp book helper with varied 1-bit spine patterns
  function bakeBook(x, botY, w, h, style, band) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const px = x + i, py = botY - h + j;
        if (i === 0 || i === w - 1 || j === 0 || j === h - 1) putT(px, py, 1);
        else if (band && (j === 5 || j === h - 6)) putT(px, py, style === 2 ? 1 : 2);
        else if (i === 1) putT(px, py, 2);
        else if (style === 0) putT(px, py, 2);
        else if (style === 1) putT(px, py, ((px + py) & 1) ? 1 : 2);
        else if (style === 2) putT(px, py, bayer(px, py) < 0.72 ? 1 : 2);
        else putT(px, py, ((py % 3 === 0) ? 1 : 2));
      }
    }
  }
  // Upper shelf books
  bakeBook(35, 93, 10, 23, 2, true);
  bakeBook(45, 93, 12, 25, 0, true);
  bakeBook(57, 93, 8, 20, 1, false);
  bakeBook(65, 93, 11, 24, 3, true);
  // Leaning book
  for (let j = 0; j < 20; j++) {
    const lx = 78 + Math.floor(j * 0.32);
    for (let i = 0; i < 8; i++) {
      putT(lx + i, 73 + j, (i === 0 || i === 7 || j === 0 || j === 19) ? 1 : (i === 1 ? 2 : (((lx + i + j) & 1) ? 1 : 2)));
    }
  }
  bakeBook(95, 93, 10, 19, 1, true);
  bakeBook(105, 93, 12, 23, 2, true);

  // Lower shelf books + horizontal stack
  bakeBook(36, 125, 10, 21, 3, true);
  bakeBook(46, 125, 10, 23, 0, true);
  bakeBook(56, 125, 12, 18, 2, false);
  // Horizontal stack of 2 books on right side of lower cubby
  tRect(82, 118, 34, 7, (x, y, i, j) => (i === 0 || i === 33 || j === 0 || j === 6 ? 1 : (i > 25 && (j & 1) ? 1 : (bayer(x, y) < 0.35 ? 1 : 2))));
  tRect(86, 111, 28, 7, (x, y, i, j) => (i === 0 || i === 27 || j === 0 || j === 6 ? 1 : (i > 21 && (j & 1) ? 1 : 2)));
  // Top-left decorative book stack resting on top slab
  tRect(36, 44, 29, 7, (x, y, i, j) => (i === 0 || i === 28 || j === 0 || j === 6 ? 1 : (i > 20 && (j & 1) ? 1 : (bayer(x, y) < 0.3 ? 1 : 2))));
  tRect(40, 37, 23, 7, (x, y, i, j) => (i === 0 || i === 22 || j === 0 || j === 6 ? 1 : (i > 16 && (j & 1) ? 1 : 2)));
  commit(baseShelf, 1);

  // Terracotta mini pot resting on top right
  const SX = 101, SY = 53;
  for (let y = SY - 13; y <= SY; y++) {
    const p = (y - (SY - 13)) / 13;
    const hw = 9.5 - p * 1.8;
    for (let x = Math.round(SX - hw); x <= Math.round(SX + hw); x++) {
      const u = (x - SX) / hw;
      putT(x, y, u < -0.45 ? 2 : bayer(x, y) < clamp(0.22 + (u + 0.5) * 0.45, 0.14, 0.8) ? 1 : 2);
    }
  }
  tRect(SX - 11, SY - 17, 22, 5, (x, y, i, j) => (j === 0 && i < 14 ? 2 : (bayer(x, y) < clamp(0.18 + i * 0.025, 0.1, 0.72) ? 1 : 2)));
  commit(baseShelf, 2);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const sw = Math.sin(t) * 2.0;
    buf.set(baseShelf);

    // Swaying plump succulent rosette leaves
    const leaves = [
      [SX - 8.5 + sw, SY - 22, 7.2, 4.6],
      [SX + 8.5 + sw, SY - 22, 7.2, 4.6],
      [SX - 4 + sw * 1.1, SY - 27, 6.2, 5.4],
      [SX + 4 + sw * 1.1, SY - 26.5, 5.8, 5.2],
      [SX + sw * 1.25, SY - 31, 4.8, 5.2]
    ];
    for (const [lx, ly, rx, ry] of leaves) {
      tOval(lx, ly, rx, ry, (x, y, dx, dy) => (dx > 0.3 && dy > 0.2 ? 1 : (bayer(x, y) < clamp(0.16 + dy * 0.28, 0.05, 0.45) ? 1 : 2)));
    }
    commit(buf, 2);

    // Soft warm wood gleam sparkle drifting near top slab center
    const sp = Math.sin(t * 2);
    if (sp > 0.45) {
      const gx = 76, gy = 38, r = sp > 0.8 ? 5 : 3;
      for (let i = -r - 1; i <= r + 1; i++) {
        dot(buf, gx + i, gy - 1, 1); dot(buf, gx + i, gy + 1, 1);
        dot(buf, gx - 1, gy + i, 1); dot(buf, gx + 1, gy + i, 1);
      }
      for (let i = -r; i <= r; i++) { dot(buf, gx + i, gy, 2); dot(buf, gx, gy + i, 2); }
    }

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_bookshelf_mini_mono;
},
function(){
const furn_kitchen_table_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseTable = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - lw), y0 = Math.max(2, by0 - lw);
    const x1 = Math.min(S - 3, bx1 + lw), y1 = Math.min(S - 3, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (tmp[i - d] || tmp[i + d] || tmp[i - d * S] || tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) dest[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function tOval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) putT(x, y, fn(x, y, dx, dy));
      }
    }
  }
  function tPoly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01, xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) putT(x, y, fn(x, y));
      }
    }
  }
  function dot(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) dest[y * S + x] = c;
  }

  // 1. Tulip pedestal base disc & sculpted concave center stem
  tOval(78, 126, 36, 12.2, (x, y, dx, dy) => (bayer(x, y) < clamp(0.45 + dx * 0.25 + dy * 0.35, 0.14, 0.85) ? 1 : 2));
  tOval(78, 122.5, 34.5, 10.2, (x, y, dx, dy) => (bayer(x, y) < clamp(0.18 + dx * 0.26 + dy * 0.24, 0.02, 0.62) ? 1 : 2));
  for (let y = 72; y <= 122; y++) {
    const p = (y - 72) / 50;
    const flare = Math.pow(Math.max(0, p - 0.55) / 0.45, 2) * 12 + Math.pow(Math.max(0, 0.25 - p) / 0.25, 2) * 9;
    const hw = 6.2 + flare;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const u = (x - 78) / hw;
      putT(x, y, u < -0.25 ? 2 : bayer(x, y) < clamp(Math.abs(u + 0.3) * 0.65, 0.04, 0.8) ? 1 : 2);
    }
  }
  commit(baseTable, 3);

  // 2. Round glossy white bistro tabletop with beveled edge thickness
  tOval(78, 63, 57.5, 26.8, (x, y, dx) => (bayer(x, y) < clamp(0.32 + dx * 0.34, 0.1, 0.78) ? 1 : 2));
  tOval(78, 56, 57.5, 26.0, (x, y, dx, dy) => {
    const r = Math.hypot(dx, dy);
    if (r > 0.94 && r < 0.99 && (dx < 0 || dy > 0)) return 1;
    if (dx + dy > 0.65) return bayer(x, y) < 0.1 ? 1 : 2;
    return 2;
  });
  commit(baseTable, 3);

  // Classic crisp 3-tone 1-bit gingham weave check pattern
  function gingham(x, y, shaded) {
    const gx = Math.floor(x / 7) & 1;
    const gy = Math.floor(y / 7) & 1;
    if (gx && gy) return shaded ? 1 : (bayer(x, y) < 0.85 ? 1 : 2);
    if (gx || gy) return ((x + y) & 1) ? 1 : (shaded && ((x - y) & 3) === 0 ? 1 : 2);
    return shaded && bayer(x, y) < 0.16 ? 1 : 2;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const flut = Math.sin(t) * 4.5;
    const lift = Math.cos(t * 2) * 2.1;
    buf.set(baseTable);

    // Tailored flat runner across tabletop center
    tPoly([[51, 36], [105, 36], [101, 79], [55, 79]], (x, y) => gingham(x, y, false));
    // Softly fluttering front overhang flap over table edge
    tPoly(
      [[55, 79], [101, 79], [99 + flut, 97 + lift], [57 + flut * 0.85, 97 - lift * 0.4]],
      (x, y) => gingham(x - Math.round(flut * 0.4), y, true)
    );
    // Crisp fold highlight along table front rim
    for (let x = 55; x <= 101; x++) { putT(x, 78, 2); putT(x, 79, 2); }
    commit(buf, 2);

    // Paired sparkle stars glinting along glossy tabletop rim
    for (const [gx, gy, ph] of [[34, 51, 0.5], [120, 48, 3.6]]) {
      const sp = Math.sin(t * 2 + ph);
      if (sp > 0.45) {
        const r = sp > 0.8 ? 5 : 3;
        for (let i = -r - 1; i <= r + 1; i++) {
          dot(buf, gx + i, gy - 1, 1); dot(buf, gx + i, gy + 1, 1);
          dot(buf, gx - 1, gy + i, 1); dot(buf, gx + 1, gy + i, 1);
        }
        for (let i = -r; i <= r; i++) { dot(buf, gx + i, gy, 2); dot(buf, gx, gy + i, 2); }
      }
    }

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_kitchen_table_mono;
},
function(){
const furn_loft_bed_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const backBuf = new Uint8Array(S * S);
  const frontBuf = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - lw), y0 = Math.max(2, by0 - lw);
    const x1 = Math.min(S - 3, bx1 + lw), y1 = Math.min(S - 3, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (tmp[i - d] || tmp[i + d] || tmp[i - d * S] || tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) dest[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function tRect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      putT(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function tOval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) putT(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function dot(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) dest[y * S + x] = c;
  }

  // Bake back wooden frame posts, cross rails & study desk nook
  tRect(32, 26, 7, 105, (x, y) => (bayer(x, y) < 0.72 ? 1 : 2));
  tRect(117, 26, 7, 105, (x, y) => (bayer(x, y) < 0.72 ? 1 : 2));
  tRect(34, 36, 87, 5, (x, y) => (bayer(x, y) < 0.65 ? 1 : 2));
  tRect(34, 50, 87, 5, (x, y) => (bayer(x, y) < 0.65 ? 1 : 2));
  tRect(36, 80, 82, 9, (x, y) => (bayer(x, y) < 0.78 ? 1 : 2));
  commit(backBuf, 2);

  // Lower study desk, notebook, mini desk lamp & stool
  tRect(34, 103, 62, 9, (x, y, i, j) => (j <= 2 ? 2 : (bayer(x, y) < 0.25 + j * 0.06 ? 1 : 2)));
  tRect(36, 112, 7, 21, (x, y, i) => (i < 2 ? 2 : (bayer(x, y) < 0.45 ? 1 : 2)));
  tRect(88, 112, 7, 21, (x, y, i) => (i < 2 ? 2 : (bayer(x, y) < 0.65 ? 1 : 2)));
  tRect(43, 98, 16, 5, (x, y, i, j) => (j === 1 || j === 2 ? 2 : 1));
  tRect(66, 96, 8, 7, 1);
  tRect(68, 91, 3, 5, 1);
  tRect(64, 88, 11, 5, 2);
  tRect(50, 120, 26, 5, (x, y, i, j) => (j <= 1 ? 2 : 1));
  tRect(53, 125, 4, 9, 1);
  tRect(69, 125, 4, 9, 1);
  commit(backBuf, 2);

  // Upper bunk mattress support slab
  tRect(23, 67, 110, 11, (x, y, i, j) => (j <= 2 ? 2 : (bayer(x, y) < clamp(0.2 + j * 0.05, 0.14, 0.72) ? 1 : 2)));
  commit(backBuf, 2);

  // Bake front corner posts, safety rail, spindles & right wooden ladder
  tRect(20, 22, 10, 114, (x, y, i, j) => {
    if (j <= 3 || i <= 2) return 2;
    return (i >= 8 || (i === 5 && j % 7 !== 0) || bayer(x, y) < 0.24) ? 1 : 2;
  });
  tRect(126, 22, 10, 114, (x, y, i, j) => {
    if (j <= 3 || i <= 2) return 2;
    return (i >= 8 || (i === 5 && j % 7 !== 0) || bayer(x, y) < 0.28) ? 1 : 2;
  });
  // Front safety guardrail & vertical spindles
  tRect(30, 38, 69, 7, (x, y, i, j) => (j <= 1 ? 2 : (j >= 5 ? 1 : (bayer(x, y) < 0.26 ? 1 : 2))));
  for (const sx of [41, 57, 73, 89]) {
    tRect(sx, 45, 5, 22, (x, y, i) => (i <= 1 ? 2 : 1));
  }
  tRect(30, 68, 69, 7, (x, y, i, j) => (j <= 1 ? 2 : (j >= 5 ? 1 : (bayer(x, y) < 0.34 ? 1 : 2))));
  commit(frontBuf, 2);

  // Climbing ladder on front right
  tRect(101, 43, 5, 93, (x, y, i) => (i <= 1 ? 2 : (bayer(x, y) < 0.35 ? 1 : 2)));
  tRect(119, 43, 5, 93, (x, y, i) => (i <= 1 ? 2 : (bayer(x, y) < 0.45 ? 1 : 2)));
  for (const ry of [60, 78, 96, 114]) {
    tRect(106, ry, 13, 5, (x, y, i, j) => (j <= 1 ? 2 : (j === 4 ? 1 : (bayer(x, y) < 0.32 ? 1 : 2))));
  }
  commit(frontBuf, 2);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const puff = Math.sin(t) * 2.5;
    buf.set(backBuf);

    // Fluffy cream pillow & breathing quilted blue-value duvet
    tOval(42, 58, 13.5, 7.2, (x, y, dx, dy) => (dy > 0.35 && bayer(x, y) < 0.2 ? 1 : 2));
    for (let x = 46; x <= 122; x++) {
      const u = (x - 46) / 76;
      const arch = Math.sin(u * Math.PI) * (8.2 + puff);
      const fold = Math.sin(u * Math.PI * 3) * 1.6;
      const topY = Math.round(55 - arch + fold);
      for (let y = topY; y <= 69; y++) {
        const v = (y - topY) / (69 - topY + 1);
        const quilt = ((x + y) % 14 === 0 || (x - y) % 14 === 0);
        if (y <= topY + 1) putT(x, y, 2);
        else if (quilt && v > 0.15) putT(x, y, 1);
        else putT(x, y, bayer(x, y) < clamp(0.18 + v * 0.48 + u * 0.14, 0.12, 0.72) ? 1 : 2);
      }
    }
    // Crisp white turned-down sheet collar
    tRect(46, 51, 9, 17, (x, y, i) => (i === 0 ? 1 : 2));
    commit(buf, 2);

    // Composite front frame, safety rail & ladder
    for (let i = 0; i < S * S; i++) if (frontBuf[i]) buf[i] = frontBuf[i];

    // Sleepy floating twinkle star above pillow
    const sp = Math.sin(t * 2 + 1.0);
    if (sp > 0.55) {
      const sx = 46, sy = 30, r = sp > 0.85 ? 5 : 3;
      for (let i = -r - 1; i <= r + 1; i++) {
        dot(buf, sx + i, sy - 1, 1); dot(buf, sx + i, sy + 1, 1);
        dot(buf, sx - 1, sy + i, 1); dot(buf, sx + 1, sy + i, 1);
      }
      for (let i = -r; i <= r; i++) { dot(buf, sx + i, sy, 2); dot(buf, sx, sy + i, 2); }
    }

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_loft_bed_mono;
},
function(){
const furn_dressing_mirror_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseMirror = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - lw), y0 = Math.max(2, by0 - lw);
    const x1 = Math.min(S - 3, bx1 + lw), y1 = Math.min(S - 3, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (tmp[i - d] || tmp[i + d] || tmp[i - d * S] || tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) dest[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function tRect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      putT(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function roundArch(x, y, w, h, fn) {
    const r = w / 2;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (j < r) {
          const dx = i - (r - 0.5), dy = j - (r - 0.5);
          if (dx * dx + dy * dy > r * r + 0.35) continue;
        }
        putT(x + i, y + j, fn(x + i, y + j, i, j));
      }
    }
  }
  function dot(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) dest[y * S + x] = c;
  }

  // 1. Rear stand legs, floor crossbar & side pivot brackets
  tRect(30, 108, 10, 25, (x, y, i) => (i < 3 ? 2 : (bayer(x, y) < 0.72 ? 1 : 2)));
  tRect(116, 108, 10, 25, (x, y, i) => (i < 3 ? 2 : (bayer(x, y) < 0.72 ? 1 : 2)));
  tRect(25, 130, 106, 7, (x, y, i, j) => (j <= 1 ? 2 : (j >= 5 ? 1 : (bayer(x, y) < 0.38 ? 1 : 2))));
  // Side mounting arms & round brass pivot knobs
  tRect(35, 76, 11, 10, (x, y, i, j) => (j <= 1 ? 2 : 1));
  tRect(110, 76, 11, 10, (x, y, i, j) => (j <= 1 ? 2 : 1));
  tRect(38, 79, 4, 4, 2);
  tRect(114, 79, 4, 4, 2);
  commit(baseMirror, 3);

  // 2. Smooth light-wood arched outer standing mirror frame
  roundArch(44, 17, 68, 110, (x, y, i, j) => {
    const grain = Math.sin(x * 0.22 + y * 0.04) * 0.08;
    const isLeft = i <= 2 || (j < 34 && i < 34 && Math.hypot(i - 34, j - 34) > 31);
    const isRight = i >= 65 || j >= 107;
    if (isLeft) return 2;
    if (isRight) return 1;
    return bayer(x, y) < clamp(0.18 + i * 0.004 + j * 0.001 + grain, 0.12, 0.56) ? 1 : 2;
  });
  commit(baseMirror, 3);

  // 3. Arched front feet pedestals & floor shadow rule
  tRect(40, 125, 14, 10, (x, y, i, j) => (j <= 2 ? 2 : (bayer(x, y) < 0.35 + j * 0.05 ? 1 : 2)));
  tRect(102, 125, 14, 10, (x, y, i, j) => (j <= 2 ? 2 : (bayer(x, y) < 0.35 + j * 0.05 ? 1 : 2)));
  commit(baseMirror, 3);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const bandPos = -40 + (f / 48) * 235;
    buf.set(baseMirror);

    // Subtle crisp floor shadow stipple beneath stand
    for (let x = 30; x <= 126; x += 2) dot(buf, x, 138, 1);

    // Recessed luminous mirror glass with sweeping diagonal white light bands!
    roundArch(54, 27, 48, 90, (x, y, i, j) => {
      const diag = i + j * 0.85;
      const d1 = Math.abs(diag - bandPos);
      const d2 = Math.abs(diag - (bandPos - 24));
      if (d1 < 9.5 || d2 < 4.5) return 2;
      if (i === 0 && j >= 24) return 1;
      if (d1 < 13.0) return bayer(x, y) < 0.1 ? 1 : 2;
      const shade = clamp(0.24 + i * 0.005 + j * 0.002 + Math.sin(diag * 0.12) * 0.04, 0.14, 0.56);
      return bayer(x, y) < shade ? 1 : 2;
    });
    commit(buf, 2);

    // Paired gleaming sparkles dancing across the glass
    for (const [gx, gy, ph] of [[65, 45, 0.4], [90, 91, 3.2]]) {
      const sp = Math.sin(t * 2 + ph);
      if (sp > 0.48) {
        const r = sp > 0.82 ? 5 : 3;
        for (let i = -r - 1; i <= r + 1; i++) {
          dot(buf, gx + i, gy - 1, 1); dot(buf, gx + i, gy + 1, 1);
          dot(buf, gx - 1, gy + i, 1); dot(buf, gx + 1, gy + i, 1);
        }
        for (let i = -r; i <= r; i++) { dot(buf, gx + i, gy, 2); dot(buf, gx, gy + i, 2); }
      }
    }

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_dressing_mirror_mono;
},
function(){
const furn_shoe_rack_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const backBuf = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - lw), y0 = Math.max(2, by0 - lw);
    const x1 = Math.min(S - 3, bx1 + lw), y1 = Math.min(S - 3, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (tmp[i - d] || tmp[i + d] || tmp[i - d * S] || tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) dest[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function tRect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      putT(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function tPoly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01, xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) putT(x, y, fn(x, y));
      }
    }
  }
  function tOval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) putT(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function dot(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) dest[y * S + x] = c;
  }

  // Bake rear wooden corner posts & stretchers
  tRect(28, 59, 8, 66, (x, y) => (bayer(x, y) < 0.72 ? 1 : 2));
  tRect(120, 59, 8, 66, (x, y) => (bayer(x, y) < 0.72 ? 1 : 2));
  tRect(32, 68, 92, 5, 1);
  tRect(32, 100, 92, 5, 1);
  commit(backBuf, 2);

  // Lower slatted shelf & tucked shaded lower pair
  tPoly([[25, 105], [131, 105], [137, 115], [19, 115]], (x, y) => {
    const slat = ((y - 105) % 4 === 0) ? 0.35 : 0.0;
    return bayer(x, y) < 0.24 + slat ? 1 : 2;
  });
  tRect(19, 115, 118, 8, (x, y, i, j) => (j <= 1 ? 2 : (j >= 6 ? 1 : (bayer(x, y) < 0.38 ? 1 : 2))));
  // Tucked dark sneaker & slipper silhouettes on lower shelf
  tRect(36, 98, 26, 9, (x, y, i, j) => (j >= 7 ? 2 : (bayer(x, y) < 0.78 ? 1 : 2)));
  tRect(90, 100, 26, 7, (x, y, i, j) => (j >= 5 ? 2 : (bayer(x, y) < 0.68 ? 1 : 2)));
  commit(backBuf, 2);

  // Upper slatted wooden top shelf
  tPoly([[25, 65], [131, 65], [137, 77], [19, 77]], (x, y) => {
    const grain = (y === 70 || y === 71) ? 0.5 : (Math.sin(y * 0.8 + x * 0.04) > 0.7 ? 0.3 : 0.0);
    return bayer(x, y) < 0.14 + grain ? 1 : 2;
  });
  tRect(19, 77, 118, 10, (x, y, i, j) => (j <= 2 ? 2 : (j >= 8 ? 1 : (bayer(x, y) < 0.28 + j * 0.03 ? 1 : 2))));
  commit(backBuf, 3);

  // Front stout wooden corner legs
  for (const lx of [19, 127]) {
    tRect(lx, 63, 10, 71, (x, y, i, j) => {
      if (j <= 2 || i <= 2) return 2;
      if (i >= 8) return 1;
      return bayer(x, y) < 0.24 ? 1 : 2;
    });
  }
  commit(backBuf, 3);

  function drawSneaker(x, y, bounce) {
    const sy = Math.round(y + bounce);
    // Thick white rubber sole with bottom shading line
    tRect(x, sy + 13, 33, 6, (px, py, i, j) => (j >= 4 ? 1 : 2));
    // Canvas sneaker body (rich mid-dark hatch tone so white toe & laces pop!)
    tPoly([[x + 2, sy + 13], [x + 2, sy - 2], [x + 12, sy - 5], [x + 22, sy + 4], [x + 31, sy + 7], [x + 31, sy + 13]], (px, py) => {
      const side = (py - sy) * 0.04 + (px - x) * 0.01;
      return ((px + py) & 1) || bayer(px, py) < clamp(0.4 + side, 0.3, 0.85) ? 1 : 2;
    });
    // Crisp white rubber toe cap
    tOval(x + 27.5, sy + 10.5, 5.2, 3.8, () => 2);
    // White ankle collar, side stripe & stepping laces
    tRect(x + 4, sy - 3, 7, 3, 2);
    tRect(x + 8, sy + 7, 10, 2, 2);
    for (const [lx, ly] of [[14, -1], [17, 2], [20, 5]]) tRect(x + lx, sy + ly, 4, 2, 2);
    commit(buf, 3);
  }

  function drawSlipper(x, y) {
    // Cushioned sole
    tRect(x, y + 10, 31, 6, (px, py, i, j) => (j >= 4 ? 1 : 2));
    // Cozy fabric upper (stippled blue-value halftone)
    tPoly([[x, y + 10], [x + 2, y + 2], [x + 12, y + 2], [x + 22, y], [x + 31, y + 5], [x + 31, y + 10]], (px, py) => {
      return bayer(px, py) < clamp(0.24 + (py - y) * 0.05, 0.16, 0.72) ? 1 : 2;
    });
    // Fluffy pure-white inner lining cuff
    tOval(x + 10.5, y + 3.2, 7.2, 3.4, () => 2);
    tOval(x + 9.2, y + 3.8, 3.8, 1.8, () => 1);
    commit(buf, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const bounce = Math.min(0, Math.sin(t * 2) * 3.8);
    buf.set(backBuf);

    // Subtle moving warm wood gleam across front upper beam
    const gx0 = Math.round(32 + (f / 48) * 86);
    for (let x = gx0; x < gx0 + 14; x++) {
      if (x > 29 && x < 126) { dot(buf, x, 79, 2); dot(buf, x, 80, 2); }
    }

    drawSneaker(35, 55, bounce);
    drawSlipper(88, 59);

    // Warm gleam sparkle near rack center
    const sp = Math.sin(t * 2 + 0.8);
    if (sp > 0.5) {
      const gx = 76, gy = 72, r = sp > 0.8 ? 5 : 3;
      for (let i = -r - 1; i <= r + 1; i++) {
        dot(buf, gx + i, gy - 1, 1); dot(buf, gx + i, gy + 1, 1);
        dot(buf, gx - 1, gy + i, 1); dot(buf, gx + 1, gy + i, 1);
      }
      for (let i = -r; i <= r; i++) { dot(buf, gx + i, gy, 2); dot(buf, gx, gy + i, 2); }
    }

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_shoe_rack_mono;
},
function(){
const furn_chest_drawers_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseChest = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - lw), y0 = Math.max(2, by0 - lw);
    const x1 = Math.min(S - 3, bx1 + lw), y1 = Math.min(S - 3, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (tmp[i - d] || tmp[i + d] || tmp[i - d * S] || tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) dest[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function tRect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      putT(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function tPoly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01, xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) putT(x, y, fn(x, y));
      }
    }
  }
  function tOval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = dx * dx + dy * dy;
        if (d <= 1) putT(x, y, typeof fn === "function" ? fn(x, y, dx, dy, Math.sqrt(1 - d)) : fn);
      }
    }
  }
  function tSeg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) putT(x, y, c);
      else {
        const r = (w - 1) / 2, m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + 0.25) putT(x + a, y + b, c);
      }
    }
  }

  // 1. Short tapered wooden dresser feet
  for (const lx of [35, 109]) {
    tRect(lx, 129, 12, 9, (x, y, i) => (i < 4 ? 2 : (i > 9 ? 1 : (bayer(x, y) < 0.4 ? 1 : 2))));
  }
  commit(baseChest, 3);

  // 2. Natural-oak four-drawer chest body with overhanging beveled top slab
  tPoly([[34, 50], [122, 50], [130, 60], [26, 60]], (x, y) => {
    const grain = Math.sin(y * 0.85 + x * 0.04) > 0.72;
    return grain || bayer(x, y) < 0.12 ? 1 : 2;
  });
  tRect(29, 60, 98, 69, (x, y, i, j) => {
    if (i <= 2) return 2;
    if (i >= 95 || j >= 67) return 1;
    const grain = (y % 6 === 0 && Math.sin(x * 0.08 + y) > 0.45);
    return grain || bayer(x, y) < clamp(0.28 + i * 0.002 + j * 0.002, 0.2, 0.56) ? 1 : 2;
  });
  // Overhanging top lip & crisp shadow groove
  tRect(26, 60, 104, 4, (x, y, i, j) => (j <= 1 ? 2 : 1));
  tRect(29, 64, 98, 2, 1);

  // Four stacked wood drawer fronts with calm horizontal grain & round wooden knobs
  for (let d = 0; d < 4; d++) {
    const dy = 67 + d * 15;
    tRect(36, dy, 84, 13, (x, y, i, j) => {
      if (j === 0 || i === 0) return 2;
      if (j === 12 || i === 83) return 1;
      const grain = (j === 4 || j === 9) && ((i + d * 11) % 19 < 11);
      return grain || bayer(x, y) < clamp(0.12 + j * 0.02, 0.08, 0.38) ? 1 : 2;
    });
    for (const kx of [57, 98]) {
      tOval(kx + 1.2, dy + 7.2, 4.4, 3.8, () => 1);
      tOval(kx, dy + 6.0, 3.8, 3.2, (x, y, dx, dy2) => (dx < -0.25 && dy2 < -0.25 ? 2 : (bayer(x, y) < 0.35 + dx * 0.3 ? 1 : 2)));
    }
  }
  commit(baseChest, 3);

  // Ceramic vase base shadow resting cleanly on top slab (committed once to baseChest!)
  const VX = 78, VY = 53;
  tOval(VX, VY + 1.5, 9.2, 2.2, (x, y) => ((x + y) & 1) ? 1 : 2);
  commit(baseChest, 0);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const sw = Math.sin(t) * 3.8;
    buf.set(baseChest);

    // Swaying stem, twin opposite veined leaves & cheerful crisp 5-petal white flower
    tSeg(VX, VY - 15, VX + sw * 0.9, VY - 30, 1, 2);
    tOval(VX - 7.5 + sw * 0.3, VY - 22, 5.8, 2.5, (x, y, dx, dy) => (dy > 0.35 ? 1 : 2));
    tOval(VX + 7.2 + sw * 0.4, VY - 24, 5.4, 2.3, (x, y, dx, dy) => (dy > 0.35 ? 1 : 2));
    const fx = VX + sw, fy = VY - 32;
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - Math.PI / 2;
      tOval(fx + Math.cos(a) * 6.0, fy + Math.sin(a) * 5.4, 4.2, 3.8, () => 2);
    }
    tOval(fx, fy, 2.8, 2.6, (x, y) => ((x + y) & 1) ? 1 : 2);
    commit(buf, 2);

    // Glossy ceramic bulb vase sitting cleanly over stem base
    tOval(VX, VY - 6.2, 9.4, 8.2, (x, y, dx, dy, z) => {
      const l = 0.22 + 0.78 * Math.max(0, -0.45 * dx - 0.5 * dy + 0.62 * z);
      if (dx > -0.6 && dx < -0.25 && dy > -0.45 && dy < 0.05) return 2;
      return bayer(x, y) < clamp(0.62 - l * 0.6, 0.05, 0.65) ? 1 : 2;
    });
    tRect(VX - 4, VY - 18, 9, 6, (x, y, i) => (i < 4 ? 2 : (bayer(x, y) < 0.45 ? 1 : 2)));
    tRect(VX - 6, VY - 19, 13, 3, (x, y, i, j) => (j === 0 ? 2 : (bayer(x, y) < 0.3 ? 1 : 2)));
    commit(buf, 2);

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_chest_drawers_mono;
},
function(){
const furn_desk_lamp_green_mono = (() => {
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const lampBuf = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function putT(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    tmp[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function commit(dest, lw) {
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - lw), y0 = Math.max(2, by0 - lw);
    const x1 = Math.min(S - 3, bx1 + lw), y1 = Math.min(S - 3, by1 + lw);
    if (lw > 0) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (tmp[i]) continue;
          let hit = false;
          for (let d = 1; d <= lw && !hit; d++) {
            if (tmp[i - d] || tmp[i + d] || tmp[i - d * S] || tmp[i + d * S]) hit = true;
          }
          if (!hit && lw >= 2 && (tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1])) hit = true;
          if (hit) dest[i] = 1;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      for (let x = Math.max(0, bx0); x <= Math.min(S - 1, bx1); x++) {
        const i = y * S + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function tOval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.ceil(cx - rx - 1); x <= cx + rx + 1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) putT(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function tPoly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01, xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) putT(x, y, fn(x, y));
      }
    }
  }
  function tSeg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) putT(x, y, c);
      else {
        const r = (w - 1) / 2, m = Math.ceil(r);
        for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r + 0.25) putT(x + a, y + b, c);
      }
    }
  }
  function dot(dest, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) dest[y * S + x] = c;
  }

  // Bake static brass base, arched gooseneck arm, pull chain & dark enameled shade
  tOval(64, 125, 31, 10.6, (x, y, dx, dy) => (bayer(x, y) < clamp(0.45 + dx * 0.34 + dy * 0.3, 0.14, 0.88) ? 1 : 2));
  tOval(64, 121, 28, 9.2, (x, y, dx, dy) => (bayer(x, y) < clamp(0.24 + dx * 0.32 + dy * 0.22, 0.04, 0.72) ? 1 : 2));
  tOval(64, 116, 14.5, 5.8, (x, y, dx) => (bayer(x, y) < clamp(0.22 + dx * 0.42, 0.04, 0.7) ? 1 : 2));
  // Tiny toggle switch stud on right side of base
  tOval(80, 120, 3.4, 2.8, (x, y, dx, dy) => (dx < 0 && dy < 0 ? 2 : 1));
  commit(lampBuf, 3);

  // Curved gooseneck brass arm
  const arm = [[64, 112], [52, 94], [43, 73], [43, 50], [52, 32], [68, 24], [81, 32]];
  for (let i = 1; i < arm.length; i++) tSeg(arm[i - 1][0], arm[i - 1][1], arm[i][0], arm[i][1], 1, 7);
  for (let i = 1; i < arm.length; i++) tSeg(arm[i - 1][0] - 1.2, arm[i - 1][1] - 1.2, arm[i][0] - 1.2, arm[i][1] - 1.2, 2, 3);
  tOval(43, 66, 6.2, 6.2, (x, y, dx, dy) => (dx < -0.15 && dy < -0.15 ? 2 : (bayer(x, y) < 0.48 ? 1 : 2)));
  // Finial cap atop shade dome
  tOval(83, 29, 7.2, 4.6, (x, y, dx) => (dx < -0.1 ? 2 : 1));
  commit(lampBuf, 3);

  // Tiny beaded pull chain hanging down under left side of shade
  for (let k = 0; k < 15; k++) {
    tOval(69, 71 + k * 1.4, 1.1, 1.1, (k & 1) ? 1 : 2);
  }
  tOval(69, 93, 3.2, 4.0, (x, y, dx, dy) => (dx < -0.1 && dy < 0 ? 2 : 1));
  commit(lampBuf, 1);

  // Bright inner cream reflector & glowing lamp bulb rim
  tOval(83, 65, 28, 8.2, () => 2);
  tOval(83, 68, 8.4, 6.6, () => 2);
  commit(lampBuf, 2);

  // Classic deep emerald-green domed metal shade with bold glossy curved highlight!
  tPoly([[67, 34], [99, 34], [116, 60], [114, 67], [52, 67], [50, 60]], (x, y) => {
    const u = (x - 83) / 33;
    const v = (y - 34) / 33;
    const spec = Math.abs(u + 0.42) < 0.14 && v > 0.08 && v < 0.86;
    if (spec) return 2;
    if (y >= 64) return 1;
    const inkRate = clamp(0.68 + u * 0.28 + v * 0.12, 0.42, 0.96);
    const engrave = (y % 4 === 0 && u > 0.15);
    return engrave || bayer(x, y) < inkRate ? 1 : 2;
  });
  tOval(83, 36, 18.8, 6.0, (x, y, dx) => (dx < -0.35 ? 2 : (bayer(x, y) < 0.56 + dx * 0.3 ? 1 : 2)));
  commit(lampBuf, 3);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * TAU / 48;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2);
    buf.set(lampBuf);

    // Pulsing crisp 1-bit warm downward light cone & desk pool (drawn behind lamp silhouette)
    const poolRx = 35 + pulse * 8;
    for (let y = 114; y <= 137; y++) {
      for (let x = Math.floor(83 - poolRx); x <= Math.ceil(83 + poolRx); x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const r = Math.hypot((x - 83) / poolRx, (y - 125) / (10.5 + pulse * 2));
        if (r > 1) continue;
        if (r > 0.88 && ((x + y) & 1) === 0) buf[i] = 1;
        else if (bayer(x, y) < clamp(0.95 - r * 0.72, 0.25, 0.95)) buf[i] = 2;
      }
    }
    for (let y = 70; y <= 122; y++) {
      const v = (y - 70) / 52;
      const hw = 24 + v * (15 + pulse * 5.5);
      for (let x = Math.round(83 - hw); x <= Math.round(83 + hw); x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        const edge = Math.abs(x - 83) / hw;
        const strength = (1 - edge * 0.94) * (1 - v * 0.58) * (0.5 + pulse * 0.34);
        if (strength > bayer(x, y) * 0.8) buf[i] = 2;
        else if (edge > 0.95 && (y % 4 === 0)) buf[i] = 1;
      }
    }

    // Subtle pulsing white gleam star beside lamp glow
    if (pulse > 0.62) {
      const gx = 109, gy = 84, r = pulse > 0.85 ? 5 : 3;
      for (let i = -r - 1; i <= r + 1; i++) {
        dot(buf, gx + i, gy - 1, 1); dot(buf, gx + i, gy + 1, 1);
        dot(buf, gx - 1, gy + i, 1); dot(buf, gx + 1, gy + i, 1);
      }
      for (let i = -r; i <= r; i++) { dot(buf, gx + i, gy, 2); dot(buf, gx, gy + i, 2); }
    }

    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_desk_lamp_green_mono;
}
]);
