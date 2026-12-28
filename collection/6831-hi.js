window.pixelBatch("6831-hi",[
function(){
const stone_herb_greenhouse_hi = (() => {
  // ガラス屋根の小さな石造り温室 12fps・48コマ (164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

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
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.36) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const FRAME = ["#909ead","#aebac7","#cbd5de","#e4ebf0","#f4f8fb","#ffffff"].map(hex);
  const STONE = ["#312d38","#47414f","#605969","#7c7485","#988fa0","#b5abbb","#d1c8d4","#e8e0e8"].map(hex);
  const GLASS = ["#3d6d91","#5d92b8","#82b5d6","#acd4ed","#d4eeff","#f2fbff","#ffffff"].map(hex);
  const HERB = ["#143d22","#1e572b","#2c7536","#409640","#5eb84c","#86d45d","#b7ec7d","#dffaa2"].map(hex);
  const POT = ["#542318","#7d3622","#a84e2e","#cf6c42","#eb9466"].map(hex);
  const GRASS = ["#345929","#518238","#7ab048","#a6d466"].map(hex);
  const BRASS = ["#754b1c","#b87e30","#ebbc52","#fff09e"].map(hex);
  const MORTAR = hex("#2d2833");
  const FL_R0 = hex("#b8293b");
  const FL_R1 = hex("#ff6e82");
  const FL_Y = hex("#ffe04d");
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#211826");
  const OUT_M = hex("#2d2738");

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function fillPolyBuf(buf, mask, pts, fn, mark = 1) {
    let y0 = size, y1 = 0, x0 = size, x1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    x0 = Math.max(4, Math.floor(x0)); x1 = Math.min(size - 5, Math.ceil(x1));
    y0 = Math.max(4, Math.floor(y0)); y1 = Math.min(size - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const i = y * size + x;
        mask[i] = mark;
        buf[i] = fn(x, y);
      }
    }
  }

  function lineBuf(buf, mask, x0, y0, x1, y1, col, rad = 1.1, mark = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const ir = Math.ceil(rad);
    for (let i = 0; i <= n; i++) {
      const fx = x0 + (x1 - x0) * i / n, fy = y0 + (y1 - y0) * i / n;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy > rad * rad + 0.15) continue;
          const x = Math.round(fx + ox), y = Math.round(fy + oy);
          if (x < 4 || y < 4 || x >= size - 4 || y >= size - 4) continue;
          mask[y * size + x] = mark;
          buf[y * size + x] = col;
        }
      }
    }
  }

  function stoneBlock(buf, mask, x, y, w, h, seed) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px < 4 || py < 4 || px >= size - 4 || py >= size - 4) continue;
        const idx = py * size + px;
        mask[idx] = 1;
        if (i === 0 || j === 0 || i === w - 1 || j === h - 1) {
          buf[idx] = MORTAR;
          continue;
        }
        const grain = (noise(px * 0.25 + seed * 3.1, py * 0.25) - 0.5) * 0.16;
        const tint = ((seed * 17) % 5 - 2) * 0.06;
        const edgeHi = (i === 1 || j === 1) ? 0.16 : 0;
        const edgeLo = (i === w - 2 || j === h - 2) ? -0.14 : 0;
        const val = 0.55 - (i / w) * 0.2 - (j / h) * 0.2 + grain + tint + edgeHi + edgeLo;
        buf[idx] = pick(STONE, clamp(val, 0, 1), px, py, 0.34);
      }
    }
  }

  // Geometry spanning x~20..146 (126px), y~24..145 (121px) -> ~77% occ, nicely centered!
  // Front wall: x=24..94, eave y=74, stone top y=110, bottom y=140
  // Side wall: x=94..144, eave (94,74)->(144,65), stone (94,110)->(144,100), bot (94,140)->(144,129)
  // Front gable peak: (59, 32), ridge back: (110, 27)
  const frontGlass = [[24,74],[59,32],[94,74],[94,110],[24,110]];
  const sideGlass = [[94,74],[144,65],[144,100],[94,110]];
  const roofSlope = [[59,32],[110,27],[145,65],[94,74]];

  // Pre-bake base stone wall + grass tufts + foreground mullions + door layers
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  const foreCol = new Uint32Array(size * size);
  const foreOcc = new Uint8Array(size * size);

  // Grass tufts grounding the stone base
  const tufts = [[23,139],[35,142],[44,141],[118,137],[138,131],[145,129],[96,141]];
  for (const [gx, gy] of tufts) {
    lineBuf(baseCol, baseOcc, gx, gy, gx - 3, gy - 6, GRASS[1], 0.9);
    lineBuf(baseCol, baseOcc, gx, gy, gx + 1, gy - 7, GRASS[3], 1.0);
    lineBuf(baseCol, baseOcc, gx + 2, gy, gx + 5, gy - 5, GRASS[2], 0.9);
  }

  // Interior backdrop glass fill
  fillPolyBuf(baseCol, baseOcc, sideGlass, (x, y) => pick(GLASS, clamp(0.62 - (y - 65) * 0.008, 0, 1), x, y, 0.25));
  fillPolyBuf(baseCol, baseOcc, frontGlass, (x, y) => pick(GLASS, clamp(0.76 - (y - 32) * 0.0045, 0, 1), x, y, 0.25));
  fillPolyBuf(baseCol, baseOcc, roofSlope, (x, y) => pick(GLASS, clamp(0.68 - (y - 27) * 0.006, 0, 1), x, y, 0.25));

  // Foreground mullions & Victorian ridge cresting (baked on fore layer so plants sit INSIDE glass!)
  const drawFrame = (x0, y0, x1, y1, col, w) => lineBuf(foreCol, foreOcc, x0, y0, x1, y1, col, w);
  // Front vertical mullions
  drawFrame(24, 74, 24, 110, FRAME[4], 2.2);
  drawFrame(42, 53, 42, 110, FRAME[3], 1.8);
  drawFrame(76, 53, 76, 110, FRAME[3], 1.8);
  drawFrame(94, 74, 94, 110, FRAME[2], 2.3);
  drawFrame(59, 32, 59, 74, FRAME[5], 2.2);
  // Front horizontal bars
  drawFrame(24, 74, 94, 74, FRAME[5], 2.2);
  drawFrame(24, 92, 94, 92, FRAME[3], 1.4);
  drawFrame(24, 109, 94, 109, FRAME[2], 2.1);
  // Side vertical mullions
  drawFrame(110, 71, 110, 107, FRAME[2], 1.8);
  drawFrame(127, 68, 127, 103, FRAME[2], 1.8);
  drawFrame(144, 65, 144, 100, FRAME[1], 2.2);
  // Side horizontal bars
  drawFrame(94, 74, 144, 65, FRAME[3], 2.1);
  drawFrame(94, 92, 144, 83, FRAME[2], 1.3);
  drawFrame(94, 109, 144, 100, FRAME[1], 2.1);
  // Roof sloped rafters
  drawFrame(59, 32, 24, 74, FRAME[5], 2.4);
  drawFrame(59, 32, 94, 74, FRAME[5], 2.4);
  drawFrame(76, 30, 111, 71, FRAME[4], 1.7);
  drawFrame(93, 28.5, 128, 68, FRAME[3], 1.7);
  drawFrame(110, 27, 145, 65, FRAME[2], 2.2);
  // Decorative ridge bar + iron finial spikes
  drawFrame(59, 29, 110, 24, FRAME[5], 2.4);
  for (let rx = 62; rx <= 108; rx += 11) {
    const ry = 29 - (rx - 59) * 0.098;
    lineBuf(foreCol, foreOcc, rx, ry, rx, ry - 6, FRAME[5], 1.1);
    foreCol[Math.round(ry - 6) * size + Math.round(rx)] = WHITE;
  }

  // Cobblestone foundation wall (front & right side)
  const frontStone = [[21,110],[96,110],[96,141],[21,141]];
  fillPolyBuf(foreCol, foreOcc, frontStone, () => MORTAR);
  const frontCourses = [
    [[21,110,16,10],[37,110,14,10],[70,110,15,10],[85,110,11,10]],
    [[21,120,12,10],[33,120,18,10],[70,120,12,10],[82,120,14,10]],
    [[21,130,19,11],[40,130,11,11],[70,130,14,11],[84,130,12,11]]
  ];
  let sid = 1;
  for (const row of frontCourses) {
    for (const [bx, by, bw, bh] of row) stoneBlock(foreCol, foreOcc, bx, by, bw, bh, sid++);
  }
  const sideStone = [[96,110],[144,100],[144,129],[96,141]];
  fillPolyBuf(foreCol, foreOcc, sideStone, (x, y) => {
    const dy = (x - 96) * 0.22;
    const ry = y + dy - 110;
    const row = Math.floor(ry / 10);
    const col = Math.floor((x - 96 + row * 7) / 14);
    const mortar = (Math.abs(ry % 10) < 1.1) || ((x - 96 + row * 7) % 14 === 0);
    if (mortar) return MORTAR;
    const grain = (noise(x * 0.24, y * 0.24) - 0.5) * 0.14;
    const tone = ((row * 7 + col * 11) % 3 - 1) * 0.06;
    return pick(STONE, clamp(0.42 - (x - 96) * 0.003 + grain + tone, 0, 1), x, y, 0.34);
  });
  // Stone wall top ledge cap
  drawFrame(20, 108.5, 96, 108.5, STONE[7], 1.7);
  drawFrame(96, 108.5, 145, 98.5, STONE[6], 1.5);

  // Arched white-framed front glass door & doorstep
  fillPolyBuf(foreCol, foreOcc, [[49,76],[69,76],[69,140],[49,140]], () => FRAME[3]);
  fillPolyBuf(foreCol, foreOcc, [[53,80],[65,80],[65,112],[53,112]], (x, y) => pick(GLASS, clamp(0.46 + (112 - y) * 0.006, 0, 1), x, y, 0.25));
  // Mini herb leaf peeking inside door glass
  lineBuf(foreCol, foreOcc, 58, 107, 56, 98, HERB[4], 2.0);
  lineBuf(foreCol, foreOcc, 61, 109, 63, 102, HERB[5], 1.8);
  lineBuf(foreCol, foreOcc, 55, 104, 59, 106, HERB[2], 1.6);
  drawFrame(52, 95, 66, 95, FRAME[4], 1.3);
  drawFrame(53, 80, 64, 80, FRAME[5], 1.0);
  // Lower white panel of door
  fillPolyBuf(foreCol, foreOcc, [[53,118],[65,118],[65,136],[53,136]], (x, y) => y < 123 ? FRAME[3] : FRAME[1]);
  fillPolyBuf(foreCol, foreOcc, [[55,121],[63,121],[63,133],[55,133]], () => FRAME[0]);
  // Brass doorknob
  lineBuf(foreCol, foreOcc, 65, 115, 66.5, 115, BRASS[2], 1.6);
  foreCol[114 * size + 65] = BRASS[3];
  // Stone doorstep
  fillPolyBuf(foreCol, foreOcc, [[47,138],[71,138],[74,143],[44,143]], (x, y) => y <= 139 ? STONE[7] : STONE[4]);

  // Pre-build combined union silhouette mask for clean outer outline
  const unionOcc = new Uint8Array(size * size);
  for (let i = 0; i < size * size; i++) unionOcc[i] = (baseOcc[i] || foreOcc[i]) ? 1 : 0;

  const outlineBuf = new Uint8Array(size * size);
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (unionOcc[i]) continue;
      if (unionOcc[i - 1] || unionOcc[i + 1] || unionOcc[i - size] || unionOcc[i + size]) {
        outlineBuf[i] = y > 105 ? 2 : 1;
      }
    }
  }

  function paintHerbCluster(cx, cy, r, sway, seed) {
    const scx = cx + sway;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(scx - r * 1.15); x <= Math.ceil(scx + r * 1.15); x++) {
        const u = (x - scx) / (r * 1.1), v = (y - cy) / (r * 0.9);
        const lobe = 1 + Math.sin(Math.atan2(v, u) * 7 + seed * 2.1) * 0.14;
        if (u * u + v * v > lobe * lobe) continue;
        if (x < 6 || y < 6 || x >= size - 6 || y >= size - 6) continue;
        const i = y * size + x;
        if (!baseOcc[i]) continue; // clip cleanly inside greenhouse!
        const leafTex = Math.sin(x * 0.45 + seed * 1.7) * 0.11 + (noise(x * 0.35 + seed, y * 0.35) - 0.5) * 0.2;
        const val = 0.55 - u * 0.22 - v * 0.38 + leafTex;
        out[i] = pick(HERB, clamp(val, 0, 1), x, y, 0.42);
      }
    }
  }

  function paintFlower(x, y, colA, colB) {
    x = Math.round(x); y = Math.round(y);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 2) continue;
        const px = x + dx, py = y + dy;
        if (px >= 5 && py >= 5 && px < size - 5 && py < size - 5 && baseOcc[py * size + px]) {
          out[py * size + px] = (dx === 0 && dy === 0) ? colA : colB;
        }
      }
    }
  }

  function paintPot(cx, cy) {
    for (let j = 0; j < 7; j++) {
      const hw = 5.5 - j * 0.35;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const y = cy + j;
        if (x >= 5 && y >= 5 && x < size - 5 && y < size - 5 && baseOcc[y * size + x]) {
          const u = (x - cx) / hw;
          out[y * size + x] = pick(POT, clamp(0.62 - u * 0.4 - j * 0.04, 0, 1), x, y, 0.25);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = (f / 48) * Math.PI * 2;
    const sway = Math.sin(a) * 2.1;
    const sheen = -24 + (f / 48) * 165;
    out.fill(0);

    // 1) Base interior glass + grass tufts
    for (let i = 0; i < size * size; i++) {
      if (baseOcc[i]) out[i] = baseCol[i];
    }

    // 2) Lush swaying herbs, terracotta pots & tiny blossoms inside glass!
    paintHerbCluster(36, 94, 14, sway, 1.1);
    paintHerbCluster(53, 79, 12.5, -sway * 0.8, 2.3);
    paintHerbCluster(80, 92, 13.5, sway, 3.7);
    paintHerbCluster(111, 86, 16, sway * 0.9, 4.9);
    paintHerbCluster(131, 81, 13, -sway * 0.7, 6.2);
    paintHerbCluster(64, 59, 10.5, sway * 0.6, 7.5);
    paintPot(36, 102); paintPot(78, 100); paintPot(109, 95); paintPot(127, 92);
    paintFlower(37 + sway * 0.5, 84, FL_Y, FL_R1);
    paintFlower(111 + sway * 0.5, 74, FL_R0, FL_Y);
    paintFlower(81 - sway * 0.5, 82, FL_R0, FL_Y);
    paintFlower(129 + sway * 0.5, 72, FL_Y, FL_R1);
    paintFlower(54 - sway * 0.4, 72, FL_Y, FL_R0);

    // 3) Sliding sunlit glass sheen diagonal streaks across roof & front panes
    for (let y = 27; y < 109; y++) {
      for (let x = 24; x < 144; x++) {
        const i = y * size + x;
        if (!baseOcc[i]) continue;
        const d = (x + y * 0.68) - (sheen + 48);
        if (d > 0 && d < 5.2 && inPoly(x, y, roofSlope)) {
          out[i] = d > 1.2 && d < 3.6 ? WHITE : GLASS[4];
        } else if (d > 14 && d < 19 && ((x + y) & 1) === 0 && inPoly(x, y, frontGlass)) {
          out[i] = GLASS[5];
        }
      }
    }

    // 4) Foreground mullions, stonework, door & selective outline
    for (let i = 0; i < size * size; i++) {
      if (foreOcc[i]) out[i] = foreCol[i];
      else if (outlineBuf[i]) out[i] = outlineBuf[i] === 2 ? OUT_D : OUT_M;
    }

    // 5) Crisp sun sparkle twinkle on sunlit roof peak
    const sk = (f + 6) % 48;
    if (sk < 12) {
      const radii = [0, 3, 5, 7, 5, 3, 0, 0, 2, 4, 2, 0];
      const r = radii[sk];
      if (r > 0) {
        const sx = 86, sy = 36;
        for (let i = -r; i <= r; i++) {
          const c = Math.abs(i) === r ? FL_Y : WHITE;
          out[sy * size + sx + i] = c;
          out[(sy + i) * size + sx] = c;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stone_herb_greenhouse_hi;
},
function(){
const winged_silver_buckler_hi = (() => {
  // 銀翼模様の軽量ナイトヘルム 12fps・36コマ (右向き3/4・164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  const N = size * size;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function pick(ramp, val, x, y, spread = 0.3) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const STEEL = ["#273045","#3d4b66","#556787","#7286a8","#92a7c7","#b6c9e3","#d5e4f5","#ebf4fc","#f7fbff","#ffffff"].map(hex);
  const FEATH = ["#7f8ca8","#9eabc7","#bac7de","#d5e0f0","#ebf1fa","#f7faff","#ffffff"].map(hex);
  const GOLD = ["#593514","#8c5a1b","#c28528","#e6b340","#f9d764","#fff2a3"].map(hex);
  const SLIT = hex("#181221");
  const CYAN = hex("#9befff");
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#1e1626");
  const OUT_M = hex("#3b3a54");

  const occ = new Uint8Array(N);
  const colBuf = new Uint32Array(N);
  let bx0 = size, by0 = size, bx1 = 0, by1 = 0;

  function beginPart() { bx0 = size; by0 = size; bx1 = 0; by1 = 0; }
  function put(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= size - 5 || y >= size - 5) return;
    const i = y * size + x;
    occ[i] = 1;
    colBuf[i] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function flushTo(dst, rimDark = OUT_D, rimMid = OUT_D) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(size - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(size - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (occ[idx]) { dst[idx] = colBuf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - size] || occ[idx + size]) {
          dst[idx] = y > 96 || x > 118 ? rimDark : rimMid;
        }
      }
    }
    for (let y = by0; y <= by1; y++) occ.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  function line(x0, y0, x1, y1, col, rad = 1.0) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const ir = Math.ceil(rad);
    const r2 = rad * rad + 0.15;
    for (let i = 0; i <= n; i++) {
      const fx = x0 + (x1 - x0) * i / n, fy = y0 + (y1 - y0) * i / n;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy <= r2) put(fx + ox, fy + oy, col);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let y0 = size, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(5, Math.floor(y0)); y1 = Math.min(size - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(5, Math.round(xs[i])), xb = Math.min(size - 6, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) put(x, y, fn(x, y));
      }
    }
  }
  function fillOval(cx, cy, rx, ry, fn) {
    const ya = Math.floor(cy - ry), yb = Math.ceil(cy + ry);
    const xa = Math.floor(cx - rx), xb = Math.ceil(cx + rx);
    for (let y = ya; y <= yb; y++) {
      const v = (y - cy) / ry;
      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) / rx;
        const d = u * u + v * v;
        if (d <= 1) put(x, y, fn(x, y, u, v, d));
      }
    }
  }
  function drawFeather(x0, y0, x1, y1, w, shadeOff) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L);
    const R = Math.ceil(w + 2);
    const ya = Math.floor(Math.min(y0, y1) - R), yb = Math.ceil(Math.max(y0, y1) + R);
    const xa = Math.floor(Math.min(x0, x1) - R), xb = Math.ceil(Math.max(x0, x1) + R);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const rad = w * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.94);
        const dist = Math.hypot(ex, ey);
        if (dist > rad) continue;
        const lat = (ex * (-dy / len) + ey * (dx / len));
        const barb = Math.sin(t * 28 - Math.abs(lat) * 0.55) * 0.08;
        const quill = Math.abs(lat) < 0.85 ? 0.16 : 0;
        const l = 0.56 + (1 - t) * 0.16 - ey * 0.055 + barb + quill + shadeOff;
        put(x, y, pick(FEATH, clamp(l, 0, 1), x, y, 0.25));
      }
    }
  }

  function packLayer(buf) {
    const idx = [], col = [];
    for (let i = 0; i < N; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); }
    }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stampLayer(src, dy) {
    const shift = dy * size;
    const idx = src.idx, col = src.col;
    for (let k = 0; k < idx.length; k++) {
      const ti = idx[k] + shift;
      if (ti >= 0 && ti < N) out[ti] = col[k];
    }
  }

  // Bake static gorget + dome + visor base once (fast per-frame glint sweep overlaid!)
  const tmp = new Uint32Array(N);
  const helmShadeMask = new Uint8Array(N);
  const visorMask = new Uint8Array(N);

  // Far wing layer
  const farWingLayer = (() => {
    tmp.fill(0);
    beginPart();
    drawFeather(94, 57, 125, 22, 9.6, -0.14);
    drawFeather(99, 65, 134, 37, 8.2, -0.22);
    line(101, 50, 123, 25, WHITE, 1.2);
    flushTo(tmp, OUT_D, OUT_M);
    return packLayer(tmp);
  })();

  // Helmet + gorget + visor base layer
  const helmLayer = (() => {
    tmp.fill(0);
    // Gorget
    beginPart();
    fillPoly([
      [41, 109], [116, 111], [126, 132], [92, 140], [48, 137], [31, 126]
    ], (x, y) => {
      const u = (x - 34) / 92;
      const brush = ((x + y) & 3) === 0 ? -0.02 : 0.01;
      const l = 0.62 - Math.abs(u - 0.36) * 0.85 - (y - 110) * 0.015 + brush;
      return pick(STEEL, clamp(l, 0, 1), x, y, 0.3);
    });
    fillOval(87, 130, 27, 8.5, () => SLIT);
    line(36, 126, 90, 136, GOLD[3], 1.8);
    line(90, 136, 121, 129, GOLD[1], 1.6);
    flushTo(tmp, OUT_D, OUT_D);

    // Dome shell
    beginPart();
    fillOval(84, 78, 41.5, 42.5, (x, y, u, v, d) => {
      helmShadeMask[y * size + x] = 1;
      const z = Math.sqrt(Math.max(0, 1 - d));
      const brush = Math.sin(y * 0.8 + x * 0.15) * 0.025;
      const l = 0.24 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z) + brush;
      return pick(STEEL, clamp(l, 0, 1), x, y, 0.28);
    });
    fillPoly([
      [64, 37], [86, 31], [107, 43], [119, 65],
      [112, 68], [99, 49], [82, 38], [62, 41]
    ], (x, y) => {
      helmShadeMask[y * size + x] = 0;
      return pick(STEEL, clamp(0.92 - (y - 32) * 0.012, 0, 1), x, y, 0.2);
    });
    line(59, 53, 52, 81, WHITE, 2.8);
    line(64, 51, 57, 79, STEEL[7], 1.5);
    for (const [rx, ry] of [[57,72],[75,70],[95,70],[112,72]]) {
      fillOval(rx, ry, 2.8, 2.8, (_x, _y, u, v) => v < -0.15 ? GOLD[5] : u > 0.2 ? GOLD[0] : GOLD[3]);
    }
    line(53, 92, 78, 117, STEEL[0], 1.2);
    flushTo(tmp, OUT_D, OUT_M);

    // Visor beak
    beginPart();
    fillPoly([
      [70, 74], [124, 72], [142, 89], [126, 114], [92, 124], [67, 104]
    ], (x, y) => {
      if (y <= 96) visorMask[y * size + x] = 1;
      const edgeBand = Math.abs((y - 72) - (x - 124) * 0.9) < 4.5;
      if (edgeBand && x > 118) return STEEL[9];
      const l = 0.58 - (y - 72) * 0.008 + (x > 112 ? 0.16 : -0.06);
      return pick(STEEL, clamp(l, 0, 1), x, y, 0.24);
    });
    fillPoly([[74, 99], [142, 89], [126, 114], [92, 124]], (x, y) => {
      visorMask[y * size + x] = 0;
      const l = 0.34 - (y - 99) * 0.01 + (x > 118 ? 0.14 : 0);
      return pick(STEEL, clamp(l, 0, 1), x, y, 0.28);
    });
    fillPoly([[87, 80], [126, 80], [131, 85], [87, 85]], () => {
      return SLIT;
    });
    for (let y = 78; y <= 86; y++) for (let x = 86; x <= 132; x++) visorMask[y * size + x] = 0;
    line(87, 78, 126, 78, GOLD[4], 1.3);
    line(78, 95, 138, 89, WHITE, 1.4);
    for (let i = 0; i < 4; i++) {
      const vx = 102 + i * 7.5, vy = 99 + i * 1.2;
      line(vx, vy, vx, vy + 6, SLIT, 1.2);
      line(vx + 2, vy + 1, vx + 2, vy + 6, STEEL[0], 0.8);
    }
    fillOval(73, 92, 3.6, 3.6, (_x, _y, u, v) => v < -0.15 ? GOLD[5] : u > 0.2 ? GOLD[0] : GOLD[3]);
    flushTo(tmp, OUT_D, OUT_D);
    return packLayer(tmp);
  })();

  // Prominent foreground side wing layer
  const nearWingLayer = (() => {
    tmp.fill(0);
    beginPart();
    drawFeather(65, 87, 26, 82, 8.2, -0.14);
    drawFeather(63, 79, 22, 65, 8.8, -0.02);
    drawFeather(65, 72, 24, 46, 9.5, 0.08);
    drawFeather(70, 67, 39, 29, 10.0, 0.16);
    line(66, 70, 40, 32, WHITE, 1.2);
    line(61, 77, 25, 65, FEATH[6], 1.1);
    line(51, 80, 30, 77, FEATH[0], 1.0);
    line(53, 72, 28, 63, FEATH[0], 1.0);
    line(58, 65, 34, 46, FEATH[0], 1.0);
    fillOval(68, 82, 8.0, 8.0, (_x, _y, u, v, d) => {
      if (d > 0.78) return GOLD[0];
      return v < -0.2 ? GOLD[5] : u > 0.2 ? GOLD[1] : GOLD[3];
    });
    fillOval(66, 80, 2.5, 2.2, () => WHITE);
    flushTo(tmp, OUT_D, OUT_M);
    return packLayer(tmp);
  })();

  // Precompute dome & visor gleam pixels as flat lists
  const helmPts = [];
  for (let y = 36; y <= 120; y++) {
    for (let x = 42; x <= 126; x++) {
      if (helmShadeMask[y * size + x]) helmPts.push(x, y, y * size + x);
    }
  }
  const visorPts = [];
  for (let y = 72; y <= 96; y++) {
    for (let x = 68; x <= 142; x++) {
      if (visorMask[y * size + x]) visorPts.push(x, y, y * size + x);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(a) * 1.8);
    const wingDy = Math.round(Math.sin(a) * 2.4);
    const gleamX = 46 + (f / 36) * 108;
    const sweep = (f / 36) * 95;
    out.fill(0);

    stampLayer(farWingLayer, bob + Math.round(wingDy * 0.6));
    stampLayer(helmLayer, bob);

    // Fast diagonal metallic gleam band across visor & dome
    const shift = bob * size;
    for (let i = 0; i < helmPts.length; i += 3) {
      const x = helmPts[i], y = helmPts[i + 1];
      const d = Math.abs((x - gleamX) + (y - 72) * 0.52);
      if (d < 4.5) out[helmPts[i + 2] + shift] = d < 2.2 ? STEEL[9] : STEEL[8];
    }
    for (let i = 0; i < visorPts.length; i += 3) {
      const x = visorPts[i], y = visorPts[i + 1];
      const d = Math.abs((x - 68) + (y - 74) * 0.55 - sweep);
      if (d < 6.0) out[visorPts[i + 2] + shift] = WHITE;
    }

    stampLayer(nearWingLayer, bob + wingDy);

    // Crisp racing metallic glint sparkle along visor brow
    if (f >= 4 && f <= 20) {
      const t = (f - 4) / 16;
      const sx = Math.round(84 + t * 52);
      const sy = Math.round(78 + Math.sin(t * Math.PI) * 12 + bob);
      const r = t > 0.2 && t < 0.8 ? 8 : 5;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? CYAN : WHITE;
        out[sy * size + sx + i] = c;
        out[(sy + i) * size + sx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return winged_silver_buckler_hi;
},
function(){
const wooden_loom_shuttle_hi = (() => {
  // 赤い糸が巻かれた機織りシャトル 12fps・36コマ (164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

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
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.34) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const WOOD = ["#2b1212","#4a2016","#6b321d","#8d4724","#b0612d","#cf7d39","#e69c50","#f5be70","#fcdc9c","#fff2cc"].map(hex);
  const RED = ["#3b0918","#610e24","#8a152d","#b31f33","#d4313e","#ea4e4e","#f7746c","#ffa090","#ffccc0"].map(hex);
  const STEEL = ["#404b63","#63728c","#8c9db8","#b7c7db","#dce7f2","#f5faff"].map(hex);
  const BRASS = ["#6b4214","#ad7224","#e0a83e","#fad66e","#fff2b0"].map(hex);
  const OUT_D = hex("#21121f");
  const OUT_M = hex("#471f1a");
  const OUT_R = hex("#420b1a");
  const WHITE = hex("#ffffff");

  // Pre-bake boat-shaped wooden shuttle hull centered at (0,0) in local buffer (132 x 74)
  const SW = 136, SH = 76;
  const sCol = new Uint32Array(SW * SH);
  const sOcc = new Uint8Array(SW * SH);
  const scx = SW / 2, scy = SH / 2;
  const tilt = -0.14;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const halfL = 59, maxW = 25.5;

  for (let py = 0; py < SH; py++) {
    for (let px = 0; px < SW; px++) {
      const dx = px - scx, dy = py - scy;
      const lx = dx * ct + dy * st;
      const ly = -dx * st + dy * ct;
      const u = Math.abs(lx) / halfL;
      if (u > 1) continue;
      const hw = maxW * Math.pow(Math.max(0, 1 - u * u), 0.72);
      if (Math.abs(ly) > hw) continue;
      const v = ly / (hw || 1);
      const idx = py * SW + px;
      sOcc[idx] = 1;

      // Dark recessed central cavity holding bobbin
      if ((lx * lx) / (30.5 * 30.5) + (ly * ly) / (14.5 * 14.5) < 1) {
        sCol[idx] = WOOD[0];
        continue;
      }
      // Pointed polished steel nose tips on both ends of shuttle!
      if (Math.abs(lx) > halfL - 12) {
        const l = 0.66 - v * 0.42 + (lx < 0 ? 0.14 : -0.04);
        sCol[idx] = pick(STEEL, clamp(l, 0, 1), px, py, 0.25);
        continue;
      }
      // Fine varnished hardwood grain with subtle upper rim highlight
      const grain = Math.sin(lx * 0.08 + ly * 0.55 + noise(lx * 0.08, ly * 0.12) * 2.1) * 0.095;
      const rim = ly < -hw + 3.2 && Math.abs(lx) < 42 ? 0.24 : 0;
      const l = 0.60 - v * 0.46 - u * 0.14 + grain + rim;
      sCol[idx] = pick(WOOD, clamp(l, 0, 1), px, py, 0.34);
    }
  }
  // Brass side eyelet ring at bottom-left edge of central cavity
  const ex0 = scx - 12, ey0 = scy + 18;
  for (let py = Math.floor(ey0 - 6); py <= Math.ceil(ey0 + 6); py++) {
    for (let px = Math.floor(ex0 - 6); px <= Math.ceil(ex0 + 6); px++) {
      const d = Math.hypot(px - ex0, py - ey0);
      if (d > 5.0) continue;
      sOcc[py * SW + px] = 1;
      sCol[py * SW + px] = d < 2.2 ? OUT_D : (py < ey0 ? BRASS[3] : px > ex0 ? BRASS[0] : BRASS[2]);
    }
  }
  // Metal spindle wire inside recessed hollow
  for (let i = -28; i <= 28; i++) {
    const px = Math.round(scx + i * ct), py = Math.round(scy + i * st);
    if (sOcc[py * SW + px]) sCol[py * SW + px] = STEEL[3];
  }

  // Selective outline around pre-baked shuttle buffer
  const shuttleOut = new Uint32Array(SW * SH);
  const shuttleMask = new Uint8Array(SW * SH);
  for (let py = 1; py < SH - 1; py++) {
    for (let px = 1; px < SW - 1; px++) {
      const idx = py * SW + px;
      if (sOcc[idx]) { shuttleOut[idx] = sCol[idx]; shuttleMask[idx] = 1; continue; }
      if (sOcc[idx - 1] || sOcc[idx + 1] || sOcc[idx - SW] || sOcc[idx + SW]) {
        shuttleOut[idx] = py > scy + 6 ? OUT_D : OUT_M;
        shuttleMask[idx] = 1;
      }
    }
  }

  const tOcc = new Uint8Array(size * size);
  const tCol = new Uint32Array(size * size);

  function paintLineThread(x0, y0, x1, y1, col, rad = 1.6) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const ir = Math.ceil(rad);
    for (let i = 0; i <= n; i++) {
      const fx = x0 + (x1 - x0) * i / n, fy = y0 + (y1 - y0) * i / n;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy > rad * rad + 0.15) continue;
          const x = Math.round(fx + ox), y = Math.round(fy + oy);
          if (x < 8 || y < 8 || x >= size - 8 || y >= size - 8) continue;
          tOcc[y * size + x] = 1;
          tCol[y * size + x] = col;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * Math.PI * 2;
    const gx = Math.round(Math.sin(a) * 6.8);
    const gy = Math.round(Math.sin(a * 2) * 1.8);
    const cx = 82 + gx, cy = 65 + gy;
    const gleam = (f / 36) * 116 - 58;
    out.fill(0);

    // 1) Silky flowing crimson yarn emerging from brass eyelet in a graceful S-wave!
    tOcc.fill(0);
    const ex = cx - 12, ey = cy + 16;
    let ox = ex, oy = ey;
    for (let i = 1; i <= 76; i++) {
      const t = i / 76;
      const tx = Math.min(134, Math.max(26, ex - Math.sin(t * Math.PI * 1.45) * 28 + t * 44 - gx * t * 0.9));
      const ty = Math.min(138, ey + Math.pow(t, 0.85) * 56 + Math.sin(t * Math.PI * 2.0 - a) * (6.2 * (0.3 + t * 0.7)));
      const shine = Math.sin(t * 16 - a * 2);
      const col = shine > 0.55 ? RED[7] : shine > 0.1 ? RED[5] : RED[3];
      paintLineThread(ox, oy, tx, ty, col, 2.2);
      ox = tx; oy = ty;
    }
    // Trailing upper silk wisp behind opposite side
    for (let i = 0; i < 28; i++) {
      const t = i / 27;
      const wx = cx + 25 + Math.sin(t * Math.PI) * 12 + t * 14;
      const wy = cy - 10 - t * 24 + Math.sin(t * 5 - a) * 4.2;
      if (wx <= 146 && wy >= 18) paintLineThread(wx, wy, wx, wy, i % 3 === 0 ? RED[6] : RED[3], 1.2);
    }
    for (let y = 12; y < size - 12; y++) {
      for (let x = 12; x < size - 12; x++) {
        const i = y * size + x;
        if (tOcc[i]) out[i] = tCol[i];
        else if (tOcc[i - 1] || tOcc[i + 1] || tOcc[i - size] || tOcc[i + size]) out[i] = OUT_R;
      }
    }

    // 2) Weaving speed dash lines flanking shuttle
    const vel = Math.cos(a);
    if (Math.abs(vel) > 0.35) {
      const dir = vel > 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        const sy = Math.round(cy - 18 + i * 18);
        const lx = Math.round(cx + dir * (61 + (i % 2) * 5));
        const len = 10 + ((i + Math.floor(f / 3)) % 3) * 3;
        const xA = Math.min(lx, lx + dir * len), xB = Math.max(lx, lx + dir * len);
        if (xA >= 12 && xB <= size - 13) {
          for (let x = xA; x <= xB; x++) {
            out[sy * size + x] = i === 1 ? WHITE : WOOD[8];
            if (i === 1) out[(sy + 1) * size + x] = WOOD[7];
          }
        }
      }
    }

    // 3) Blit pre-baked wooden shuttle hull + traveling glossy sheen highlight
    const dstX0 = Math.round(cx - scx), dstY0 = Math.round(cy - scy);
    for (let py = 0; py < SH; py++) {
      const sy = dstY0 + py;
      if (sy < 6 || sy >= size - 6) continue;
      for (let px = 0; px < SW; px++) {
        const sx = dstX0 + px;
        if (sx < 6 || sx >= size - 6) continue;
        const si = py * SW + px;
        if (!shuttleMask[si]) continue;
        let col = shuttleOut[si];
        // Subtle sweeping sheen along upper polished wood edge
        const lx = px - scx, ly = py - scy;
        if (sOcc[si] && ly < -6 && Math.abs(lx - gleam) < 5.5 && Math.abs(lx) < 42 && col !== WOOD[0]) {
          col = WOOD[9];
        }
        out[sy * size + sx] = col;
      }
    }

    // 4) Plump crimson thread bobbin/pirn nestled tightly inside cavity!
    const bobX0 = cx - 26, bobX1 = cx + 26, bobY0 = cy - 16, bobY1 = cy + 16;
    tOcc.fill(0);
    for (let y = bobY0; y <= bobY1; y++) {
      for (let x = bobX0; x <= bobX1; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ct + dy * st;
        const ly = -dx * st + dy * ct;
        if (Math.abs(lx) > 23.5) continue;
        const u = Math.abs(lx) / 23.5;
        const hw = 11.8 * (0.45 + 0.55 * Math.sqrt(Math.max(0, 1 - u * u * 0.86)));
        if (Math.abs(ly) > hw) continue;
        const v = ly / (hw || 1);
        const i = y * size + x;
        tOcc[i] = 1;
        // Tightly wound diagonal thread coils!
        const coil = Math.sin(lx * 1.12 + ly * 0.16 + a);
        const fineThread = Math.sin(lx * 3.1) * 0.04;
        const ridge = coil > 0.25 ? 0.16 : coil < -0.5 ? -0.14 : 0;
        const gloss = (v > -0.55 && v < -0.22 && coil > 0.4) ? 0.22 : 0;
        const l = clamp(0.58 - v * 0.48 + ridge + fineThread + gloss - u * 0.12, 0, 1);
        tCol[i] = pick(RED, l, x, y, 0.28);
      }
    }
    // Small brass bobbin collar ends peeking
    for (let k = -8; k <= 8; k++) {
      const lxL = -24, lxR = 24;
      const xL = Math.round(cx + lxL * ct - k * st), yL = Math.round(cy + lxL * st + k * ct);
      const xR = Math.round(cx + lxR * ct - k * st), yR = Math.round(cy + lxR * st + k * ct);
      tOcc[yL * size + xL] = 1; tCol[yL * size + xL] = k < 0 ? BRASS[3] : BRASS[1];
      tOcc[yR * size + xR] = 1; tCol[yR * size + xR] = k < 0 ? BRASS[2] : BRASS[0];
    }
    for (let y = bobY0 - 2; y <= bobY1 + 2; y++) {
      for (let x = bobX0 - 2; x <= bobX1 + 2; x++) {
        const i = y * size + x;
        if (tOcc[i]) out[i] = tCol[i];
        else if (tOcc[i - 1] || tOcc[i + 1] || tOcc[i - size] || tOcc[i + size]) out[i] = OUT_R;
      }
    }

    // 5) Crisp twinkle on metal shuttle nose tip
    const sk = (f + 3) % 36;
    if (sk < 8) {
      const r = [0, 2, 5, 5, 3, 2, 0, 0][sk];
      if (r > 0) {
        const tx = Math.round(cx + 53), ty = Math.round(cy - 10);
        for (let i = -r; i <= r; i++) {
          const c = Math.abs(i) === r ? STEEL[4] : WHITE;
          out[ty * size + tx + i] = c;
          out[(ty + i) * size + tx] = c;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_loom_shuttle_hi;
},
function(){
const ink_bottle_gremlin_hi = (() => {
  // 青いインク瓶から出る小悪魔魔物 12fps・36コマ (164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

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
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.34) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const INK = ["#101638","#182357","#21357a","#2d4c9c","#3f69bd","#5b8ad6","#82b1eb","#b0d4ff","#e0f0ff"].map(hex);
  const GLASS = ["#2f4669","#4e709e","#739bc9","#9ec6ea","#cbe6fa","#eaf7ff","#ffffff"].map(hex);
  const CORK = ["#4a2818","#704024","#965a31","#bd7b42","#db9e60","#f2c48a"].map(hex);
  const LABEL = ["#a68f70","#cbb595","#e8d8bc","#f7eee0","#fffaf0"].map(hex);
  const WING = ["#1c1d4a","#2d3273","#444d9e","#6270c7","#8a9be6"].map(hex);
  const BRASS = ["#613d16","#a36e24","#d9a03d","#f7d46c","#fff3b0"].map(hex);
  const EYE0 = hex("#ff9e1c");
  const EYE1 = hex("#ffeb5e");
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#161024");
  const OUT_C = hex("#45271a");

  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);
  let bx0 = size, by0 = size, bx1 = 0, by1 = 0;

  function beginPart() { bx0 = size; by0 = size; bx1 = 0; by1 = 0; }
  function put(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= size - 5 || y >= size - 5) return;
    occ[y * size + x] = 1;
    colBuf[y * size + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function flushPart(rimCol = OUT_D) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(size - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(size - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (occ[idx]) { out[idx] = colBuf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - size] || occ[idx + size]) out[idx] = rimCol;
      }
    }
    for (let y = by0; y <= by1; y++) occ.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  function line(x0, y0, x1, y1, col, rad = 1.0) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const ir = Math.ceil(rad);
    for (let i = 0; i <= n; i++) {
      const fx = x0 + (x1 - x0) * i / n, fy = y0 + (y1 - y0) * i / n;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy <= rad * rad + 0.15) put(fx + ox, fy + oy, col);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let y0 = size, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(5, Math.floor(y0)); y1 = Math.min(size - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(5, Math.round(xs[i])); x <= Math.min(size - 6, Math.round(xs[i + 1])); x++) {
          put(x, y, fn(x, y));
        }
      }
    }
  }
  function fillOval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) put(x, y, fn(x, y, u, v, d));
      }
    }
  }

  const cx = 82;
  // Pre-bake static wooden cork resting tilted beside bottle base
  const corkBuf = new Uint32Array(size * size);
  const corkOcc = new Uint8Array(size * size);
  {
    const cPts = [[121, 121], [136, 116], [141, 131], [126, 136]];
    let y0 = 114, y1 = 138;
    for (let y = y0; y <= y1; y++) {
      for (let x = 119; x <= 143; x++) {
        let inside = false;
        for (let i = 0, j = cPts.length - 1; i < cPts.length; j = i++) {
          const xi = cPts[i][0], yi = cPts[i][1], xj = cPts[j][0], yj = cPts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        corkOcc[y * size + x] = 1;
        const pore = (noise(x * 0.45, y * 0.45) - 0.5) * 0.28 + (hash2(x, y) > 0.9 ? -0.32 : 0);
        const l = 0.68 - (y - 116) * 0.025 - (x - 121) * 0.015 + pore;
        corkBuf[y * size + x] = pick(CORK, clamp(l, 0, 1), x, y, 0.38);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(a));
    const hop = Math.round(bounce * 5.8);
    const stretchX = 1 + (0.5 - bounce) * 0.14;
    const stretchY = 1 - (0.5 - bounce) * 0.14;
    const flap = Math.sin(a * 4) * 7.8;
    out.fill(0);

    // 1) Resting wooden cork with porous texture
    for (let y = 113; y <= 139; y++) {
      for (let x = 118; x <= 144; x++) {
        const i = y * size + x;
        if (corkOcc[i]) out[i] = corkBuf[i];
        else if (corkOcc[i - 1] || corkOcc[i + 1] || corkOcc[i - size] || corkOcc[i + size]) out[i] = OUT_D;
      }
    }

    // 2) Scalloped indigo bat wings flapping playfully
    for (const side of [-1, 1]) {
      beginPart();
      const wx = cx + side * 19, wy = 68 - hop;
      fillPoly([
        [wx, wy],
        [wx + side * 25.5, wy - 16 + flap],
        [wx + side * 31.5, wy - 2 + flap * 0.9],
        [wx + side * 24, wy + 5 + flap * 0.5],
        [wx + side * 22, wy + 13 + flap * 0.3],
        [wx + side * 12, wy + 7.5],
        [wx, wy + 12]
      ], (x, y) => {
        const span = Math.abs(x - wx) / 30;
        const vein = Math.sin((y - wy) * 0.4 + span * 5) * 0.08;
        return pick(WING, clamp(0.66 - span * 0.36 - (y - (wy - 12)) * 0.014 + vein, 0, 1), x, y, 0.28);
      });
      line(wx + side * 4, wy, wx + side * 23, wy - 11 + flap, INK[6], 1.3);
      flushPart(OUT_D);
    }

    // 3) Plump glossy teardrop indigo ink gremlin emerging from bottle mouth!
    beginPart();
    const headY = 63 - hop;
    // Splashy glossy neck connecting into inkwell
    fillPoly([
      [cx - 14.5, 92], [cx + 14.5, 92],
      [cx + 21.5 * stretchX, headY + 14], [cx - 21.5 * stretchX, headY + 14]
    ], (x, y) => pick(INK, clamp(0.42 - (x - cx) * 0.018 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.1, 0, 1), x, y, 0.32));
    // Rounded head/torso body
    fillOval(cx, headY, 27 * stretchX, 27.5 * stretchY, (x, y, u, v, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      const swirl = (noise(x * 0.16, y * 0.16 + f * 0.04) - 0.5) * 0.08;
      const l = 0.18 + 0.84 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z) + swirl;
      return pick(INK, clamp(l, 0, 1), x, y, 0.3);
    });
    // Crown droplet tuft
    fillPoly([
      [cx - 6, headY - 22 * stretchY], [cx, headY - 35 * stretchY], [cx + 7, headY - 22 * stretchY]
    ], (x) => x < cx ? INK[6] : INK[3]);
    // Mischievous curled horns
    fillPoly([
      [cx - 23 * stretchX, headY - 12 * stretchY], [cx - 34 * stretchX, headY - 28 * stretchY],
      [cx - 14.5 * stretchX, headY - 20 * stretchY]
    ], (x) => x < cx - 23 ? INK[6] : INK[2]);
    fillPoly([
      [cx + 22 * stretchX, headY - 12 * stretchY], [cx + 34 * stretchX, headY - 28 * stretchY],
      [cx + 13 * stretchX, headY - 20 * stretchY]
    ], (x) => x < cx + 22 ? INK[4] : INK[1]);
    // Glossy liquid specular highlight crescent
    line(cx - 17 * stretchX, headY - 7, cx - 12 * stretchX, headY - 17 * stretchY, INK[7], 2.4);
    line(cx - 15 * stretchX, headY - 5, cx - 14 * stretchX, headY - 1, INK[6], 1.5);
    // Glowing mischievous amber eyes (brief blink mid-loop)
    const blink = f === 18 || f === 19;
    if (blink) {
      line(cx - 15, headY + 2, cx - 7, headY + 5, EYE1, 1.3);
      line(cx + 7, headY + 5, cx + 15, headY + 2, EYE1, 1.3);
    } else {
      fillPoly([[cx - 17, headY - 2], [cx - 5, headY + 2.5], [cx - 7.5, headY + 10], [cx - 17, headY + 5]], () => EYE0);
      fillPoly([[cx + 17, headY - 2], [cx + 5, headY + 2.5], [cx + 7.5, headY + 10], [cx + 17, headY + 5]], () => EYE0);
      fillOval(cx - 12, headY + 3, 2.8, 2.6, () => EYE1);
      fillOval(cx + 10.5, headY + 3, 2.8, 2.6, () => EYE1);
      put(cx - 12, headY + 2, WHITE); put(cx + 10.5, headY + 2, WHITE);
    }
    // Cheeky toothy grin
    line(cx - 10, headY + 14.5, cx + 10, headY + 14.5, INK[0], 1.4);
    line(cx - 12, headY + 12, cx - 10, headY + 14.5, INK[0], 1.2);
    line(cx + 12, headY + 12, cx + 10, headY + 14.5, INK[0], 1.2);
    fillPoly([[cx - 6, headY + 14], [cx - 4, headY + 14], [cx - 5, headY + 17]], () => WHITE);
    fillPoly([[cx + 4, headY + 14], [cx + 6, headY + 14], [cx + 5, headY + 17]], () => WHITE);
    flushPart(OUT_D);

    // 4) Chunky faceted glass inkwell filled with sloshing deep cobalt ink!
    beginPart();
    fillOval(cx, 116, 41, 25.5, (x, y, u, v, d) => {
      const facet = Math.abs(Math.sin(Math.atan2(v, u) * 5)) * 0.08;
      const l = 0.72 - u * 0.36 - v * 0.25 + facet;
      return pick(GLASS, clamp(l, 0, 1), x, y, 0.24);
    });
    // Deep cobalt liquid inside lower 70% with animated sloshing meniscus
    fillOval(cx, 119.5, 35, 20, (x, y, u, v) => {
      const meniscus = 104.5 + Math.sin(a * 2 + u * 2.5) * 2.1;
      if (y < meniscus) return pick(GLASS, clamp(0.78 - u * 0.3, 0, 1), x, y, 0.24);
      if (y < meniscus + 2.2) return INK[7];
      const wave = Math.sin(x * 0.16 - a * 2) * 0.08 + (noise(x * 0.15, y * 0.15) - 0.5) * 0.08;
      const rimBounce = (u > 0.45 && v > 0.0) ? (u - 0.45) * 0.42 : 0;
      return pick(INK, clamp(0.42 - u * 0.30 - v * 0.28 + wave + rimBounce, 0, 1), x, y, 0.32);
    });
    // Thick refractive bottom glass base
    fillOval(cx, 136, 27, 5.2, (x, y, u) => u < 0 ? GLASS[4] : GLASS[1]);
    // Curved glossy glass highlight arc on left shoulder
    line(cx - 29, 103, cx - 24, 116, WHITE, 2.5);
    fillOval(cx - 27, 98, 2.4, 2.4, () => WHITE);
    line(cx + 29, 109, cx + 26, 123, GLASS[4], 1.4);
    flushPart(OUT_D);

    // 5) Tilted cream parchment label with calligraphic ink squiggle
    beginPart();
    fillPoly([[cx - 22, 116], [cx + 10, 111], [cx + 12, 128], [cx - 19, 133]], (x, y) => {
      const fiber = (noise(x * 0.35, y * 0.35) - 0.5) * 0.1;
      return pick(LABEL, clamp(0.74 - (y - 111) * 0.025 + fiber, 0, 1), x, y, 0.26);
    });
    line(cx - 14, 121, cx + 5, 118, INK[2], 1.2);
    line(cx - 12, 126, cx, 124, INK[3], 1.1);
    flushPart(OUT_C);

    // 6) Brass neck collar, flared glass mouth lip & overflowing ink drip!
    beginPart();
    fillPoly([[cx - 22, 87], [cx + 22, 87], [cx + 24, 97], [cx - 24, 97]], (x, y) => {
      const u = (x - cx) / 24;
      return pick(BRASS, clamp(0.72 - u * 0.35 - (y - 87) * 0.04, 0, 1), x, y, 0.25);
    });
    fillOval(cx, 85, 25.5, 7.2, (x, y, u, v) => pick(GLASS, clamp(0.68 - v * 0.3 - u * 0.22, 0, 1), x, y, 0.22));
    fillOval(cx, 85, 18.5, 4.4, () => INK[0]);
    // Overflowing cobalt drip sliding gently down lip
    const dripLen = 10 + Math.round(bounce * 3.5);
    fillPoly([[cx + 10, 87], [cx + 15, 87], [cx + 15, 87 + dripLen], [cx + 10, 85 + dripLen]], () => INK[3]);
    fillOval(cx + 12.5, 87 + dripLen, 2.8, 2.8, (x, y, u, v) => v < -0.1 ? INK[6] : INK[2]);
    flushPart(OUT_D);

    // 7) Arcing shiny ink droplets flying outward from jump!
    const drops = [[33, 52, -1, 0], [129, 53, 1, 12], [38, 80, -1, 24]];
    for (const [bx, by, dir, delay] of drops) {
      const t = (((f - delay) % 36 + 36) % 36) / 36;
      if (t > 0.72) continue;
      const dx = bx + dir * t * 11;
      const dy = by - Math.sin((t / 0.72) * Math.PI) * 14 + t * 12;
      if (dx >= 12 && dx <= size - 13 && dy >= 12 && dy <= size - 13) {
        beginPart();
        fillOval(dx, dy, 4.4, 5.4, (x, y, u, v) => v < -0.2 ? INK[6] : u < 0 ? INK[4] : INK[2]);
        put(dx - 1, dy - 2, INK[8]);
        flushPart(OUT_D);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ink_bottle_gremlin_hi;
},
function(){
const clockmaker_loupe_elder_hi = (() => {
  // 片眼鏡の優しい老時計職人 12fps・48コマ (正面やや右向き・164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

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
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.34) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const SKIN = ["#a65d4a","#c97f66","#e39f82","#f5c1a4","#ffdbbf","#ffedd9"].map(hex);
  const WHITE_HAIR = ["#8d97ab","#abb6c9","#c9d3e3","#e0e7f2","#f2f6fc","#ffffff"].map(hex);
  const APRON = ["#2b1613","#45251b","#633825","#824d31","#a16641","#bf8258"].map(hex);
  const TEAL = ["#132e38","#1d4654","#296170","#3c8191","#5aa2b0","#82c2cc"].map(hex);
  const SHIRT = ["#b8ad9d","#d6cbb9","#ede3d2","#faf4e8","#fffdf7"].map(hex);
  const GOLD = ["#522c0c","#824d13","#b5731a","#e09f26","#f7c73b","#ffe46e","#fff7bd"].map(hex);
  const LENS = ["#3d7599","#6ea8c9","#a6dff7","#d8f4ff","#ffffff"].map(hex);
  const CHEEK = hex("#ed8782");
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#221524");

  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);
  let bx0 = size, by0 = size, bx1 = 0, by1 = 0;

  function beginPart() { bx0 = size; by0 = size; bx1 = 0; by1 = 0; }
  function put(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= size - 5 || y >= size - 5) return;
    occ[y * size + x] = 1;
    colBuf[y * size + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function flushPart(rim = OUT_D) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(size - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(size - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (occ[idx]) { out[idx] = colBuf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - size] || occ[idx + size]) out[idx] = rim;
      }
    }
    for (let y = by0; y <= by1; y++) occ.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  function line(x0, y0, x1, y1, col, rad = 1.0) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const ir = Math.ceil(rad);
    for (let i = 0; i <= n; i++) {
      const fx = x0 + (x1 - x0) * i / n, fy = y0 + (y1 - y0) * i / n;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy <= rad * rad + 0.15) put(fx + ox, fy + oy, col);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let y0 = size, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(5, Math.floor(y0)); y1 = Math.min(size - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(5, Math.round(xs[i])); x <= Math.min(size - 6, Math.round(xs[i + 1])); x++) {
          put(x, y, fn(x, y));
        }
      }
    }
  }
  function fillOval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) put(x, y, fn(x, y, u, v, d));
      }
    }
  }

  function drawGear(gx, gy, rOuter, rInner, teeth, rot) {
    beginPart();
    const x0 = Math.floor(gx - rOuter - 2), x1 = Math.ceil(gx + rOuter + 2);
    const y0 = Math.floor(gy - rOuter - 2), y1 = Math.ceil(gy + rOuter + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx, dy = y - gy;
        const dist = Math.hypot(dx, dy);
        if (dist > rOuter || dist < 4.5) continue;
        const ang = Math.atan2(dy, dx) - rot;
        const tooth = Math.cos(ang * teeth) > 0.22;
        if (dist > rInner && !tooth) continue;
        if (dist < rInner - 5.5 && dist > 7.8) {
          if (Math.abs(Math.sin(ang * 2)) >= 0.34) continue;
        }
        const brush = (hash2(x, y) - 0.5) * 0.04;
        const bevel = (dist > rInner - 2.0 && dist < rInner) ? 0.16 : 0;
        const l = 0.66 - (dx / rOuter) * 0.38 - (dy / rOuter) * 0.35 + bevel + brush;
        put(x, y, pick(GOLD, clamp(l, 0, 1), x, y, 0.24));
      }
    }
    fillOval(gx, gy, 4.2, 4.2, (x, y, u, v) => v < -0.2 ? GOLD[6] : GOLD[3]);
    put(gx - 2, gy - 7, WHITE); put(gx - 3, gy - 8, GOLD[6]);
    flushPart(OUT_D);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a * 2) * 1.6);
    const nod = Math.round(Math.sin(a) * 1.4);
    const cx = 70;
    out.fill(0);

    // 1) Sturdy brown leather craftsman boots
    beginPart();
    fillOval(cx - 15, 136, 12.5, 7.2, (x, y, u, v) => pick(APRON, clamp(0.65 - v * 0.35 - u * 0.15, 0, 1), x, y, 0.28));
    fillOval(cx + 15, 136, 13.5, 7.2, (x, y, u, v) => pick(APRON, clamp(0.62 - v * 0.35 - u * 0.15, 0, 1), x, y, 0.28));
    line(cx - 21, 133, cx - 15, 132, APRON[5], 1.1);
    line(cx + 9, 133, cx + 15, 132, APRON[5], 1.1);
    flushPart(OUT_D);

    // 2) Chibi clockmaker torso: cream sleeve + dark teal vest + leather apron + watch chain
    beginPart();
    fillPoly([
      [cx - 26, 94 + bob], [cx - 39, 106 + bob], [cx - 31, 118 + bob], [cx - 17, 109 + bob]
    ], (x, y) => pick(SHIRT, clamp(0.76 - (y - (94 + bob)) * 0.025, 0, 1), x, y, 0.28));
    fillPoly([
      [cx - 29, 92 + bob], [cx + 29, 92 + bob], [cx + 34, 131 + bob], [cx - 34, 131 + bob]
    ], (x, y) => {
      const weave = (noise(x * 0.45, y * 0.45) - 0.5) * 0.09;
      return pick(TEAL, clamp(0.62 - (x - cx) * 0.012 - (y - 92) * 0.008 + weave, 0, 1), x, y, 0.32);
    });
    fillPoly([
      [cx - 19, 99 + bob], [cx + 19, 99 + bob], [cx + 24, 131 + bob], [cx - 24, 131 + bob]
    ], (x, y) => {
      const leather = (noise(x * 0.28, y * 0.28) - 0.5) * 0.14;
      return pick(APRON, clamp(0.60 - (x - cx) * 0.015 - (y - 102) * 0.008 + leather, 0, 1), x, y, 0.32);
    });
    // Pocket stitch seam & draped golden pocket-watch chain
    line(cx - 14, 116 + bob, cx + 5, 116 + bob, APRON[0], 1.1);
    line(cx - 7, 109 + bob, cx + 3, 114 + bob, GOLD[4], 1.1);
    line(cx + 3, 114 + bob, cx + 15, 111 + bob, GOLD[5], 1.1);
    fillOval(cx + 22, 104 + bob, 2.2, 2.2, () => GOLD[4]);
    fillOval(cx + 22, 114 + bob, 2.2, 2.2, () => GOLD[3]);
    flushPart(OUT_D);

    // 3) Right rolled cream sleeve reaching cheerfully toward golden gear
    beginPart();
    fillPoly([
      [cx + 24, 97 + bob], [cx + 44, 104 + bob], [cx + 46, 114 + bob], [cx + 22, 111 + bob]
    ], (x, y) => pick(SHIRT, clamp(0.78 - (y - (97 + bob)) * 0.032, 0, 1), x, y, 0.26));
    flushPart(OUT_D);

    // 4) Kindly elder head (facing 3/4 right) with fluffy hair, rosy cheeks & warm smile
    const hy = 60 + bob + nod;
    beginPart();
    fillOval(cx - 29, hy + 2, 12.5, 17.5, (x, y, u, v) => pick(WHITE_HAIR, clamp(0.66 - v * 0.3 + Math.sin(y * 0.45) * 0.08, 0, 1), x, y, 0.3));
    fillOval(cx + 26, hy + 5, 10.5, 13.0, (x, y, u, v) => pick(WHITE_HAIR, clamp(0.52 - v * 0.3, 0, 1), x, y, 0.3));
    fillOval(cx + 2, hy + 2, 29.5, 27.5, (x, y, u, v, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      return pick(SKIN, clamp(0.28 + 0.72 * Math.max(0, -0.4 * u - 0.5 * v + 0.7 * z), 0, 1), x, y, 0.28);
    });
    // Rosy cheeks
    fillOval(cx - 10, hy + 10, 6.8, 4.4, () => CHEEK);
    fillOval(cx + 22, hy + 7, 5.8, 3.8, () => CHEEK);
    // Warm smiling eyes looking fondly at gear
    const blink = f >= 20 && f <= 23;
    if (blink) {
      line(cx - 7, hy + 2, cx + 2, hy + 2, OUT_D, 1.3);
      line(cx + 14, hy + 2, cx + 24, hy + 2, OUT_D, 1.3);
    } else {
      line(cx - 7, hy + 2, cx - 2.5, hy - 2.5, OUT_D, 1.3);
      line(cx - 2.5, hy - 2.5, cx + 2, hy + 2, OUT_D, 1.3);
      fillOval(cx + 18, hy + 1, 3.0, 3.4, () => OUT_D);
      put(cx + 17, hy - 1, WHITE);
    }
    // Cute rounded elder nose
    fillOval(cx + 11, hy + 6, 5.2, 4.1, (x, y, u, v) => v < -0.1 ? SKIN[4] : SKIN[1]);
    // Fluffy white bushy eyebrows
    line(cx - 12, hy - 7, cx + 2, hy - 10, WHITE_HAIR[5], 2.7);
    line(cx + 12, hy - 10, cx + 26, hy - 7, WHITE_HAIR[4], 2.6);
    flushPart(OUT_D);

    // 5) Fluffy white mustache & full rounded beard
    beginPart();
    fillOval(cx + 7, hy + 29, 27, 17.5, (x, y, u, v) => {
      const tuft = Math.sin(x * 0.42 + Math.sin(y * 0.15)) * 0.09;
      return pick(WHITE_HAIR, clamp(0.76 - v * 0.38 - Math.abs(u) * 0.22 + tuft, 0, 1), x, y, 0.34);
    });
    fillOval(cx - 2.5, hy + 15, 13, 6.2, (x, y, u, v) => v < 0 ? WHITE_HAIR[5] : WHITE_HAIR[2]);
    fillOval(cx + 19, hy + 15, 11.5, 5.8, (x, y, u, v) => v < 0 ? WHITE_HAIR[5] : WHITE_HAIR[2]);
    line(cx + 5, hy + 19, cx + 14, hy + 19, SKIN[0], 1.1);
    fillOval(cx + 10, hy + 21, 2.2, 1.5, () => CHEEK);
    flushPart(OUT_D);

    // 6) Craftsman leather cap & brass forehead jeweler's magnifying LOUPE!
    beginPart();
    fillPoly([
      [cx - 31, hy - 15], [cx - 19, hy - 34], [cx + 12, hy - 36],
      [cx + 29, hy - 24], [cx + 34, hy - 12], [cx - 31, hy - 10]
    ], (x, y) => {
      const leather = (noise(x * 0.25, y * 0.25) - 0.5) * 0.14;
      return pick(APRON, clamp(0.66 - (x - cx) * 0.012 - (y - (hy - 34)) * 0.016 + leather, 0, 1), x, y, 0.32);
    });
    line(cx - 31, hy - 15, cx + 31, hy - 15, APRON[0], 2.5);
    line(cx - 29, hy - 15, cx + 29, hy - 15, GOLD[2], 1.2);
    // Brass magnifying loupe strapped prominently on forehead
    fillOval(cx + 17, hy - 22, 12.6, 11.6, (x, y, u, v, d) => {
      if (d > 0.52) return v < -0.1 ? GOLD[6] : u > 0.2 ? GOLD[1] : GOLD[3];
      if (u + v < -0.25) return LENS[3];
      return pick(LENS, clamp(0.56 - u * 0.3 - v * 0.3, 0, 1), x, y, 0.22);
    });
    fillOval(cx + 12, hy - 26, 3.0, 2.5, () => WHITE);
    flushPart(OUT_D);

    // 7) Rotating spoked golden pocket-watch gear held proudly in hand!
    drawGear(116, 102 + bob, 24.5, 18.2, 8, a * 2);

    // Warm elder hand cradling bottom edge of golden gear
    beginPart();
    fillOval(cx + 41, 109 + bob, 8.8, 7.2, (x, y, u, v) => pick(SKIN, clamp(0.76 - v * 0.35 - u * 0.15, 0, 1), x, y, 0.26));
    flushPart(OUT_D);

    // Tiny sparkles on golden gear & loupe lens
    const sk = f % 48;
    if (sk < 9) {
      const r = [0, 2, 5, 5, 3, 2, 0, 0, 0][sk];
      if (r > 0) {
        const sx = 131, sy = 82 + bob;
        for (let i = -r; i <= r; i++) {
          const c = Math.abs(i) === r ? GOLD[4] : WHITE;
          out[sy * size + sx + i] = c; out[(sy + i) * size + sx] = c;
        }
      }
    }
    if (sk >= 24 && sk < 32) {
      const sx = cx + 22, sy = Math.round(hy - 29);
      for (let i = -3; i <= 3; i++) {
        const c = Math.abs(i) === 3 ? LENS[2] : WHITE;
        out[sy * size + sx + i] = c; out[(sy + i) * size + sx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clockmaker_loupe_elder_hi;
},
function(){
const filter_funnel_sort_ui_hi = (() => {
  // 粒を仕分ける青いフィルターUI 12fps・48コマ (164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.28) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const BLUE = ["#122452","#19377a","#2151a8","#2c72cf","#3f96eb","#62b9fa","#8fd4ff","#bce8ff","#e3f7ff","#ffffff"].map(hex);
  const IN0 = hex("#0e1a3b");
  const IN1 = hex("#183066");
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#16152e");
  const OUT_B = hex("#153069");
  const ORB_PALS = [
    ["#7a1530","#b82546","#f24f69","#ffa3b3","#ffe0e6"].map(hex), // ruby
    ["#8c520d","#c78114","#f5bc2c","#ffe36e","#fff8c2"].map(hex), // gold
    ["#12593a","#1d8a5b","#38cc84","#87f0b8","#d6ffea"].map(hex), // emerald
    ["#4d1c6b","#7830a3","#ae59e0","#da9eff","#f5e0ff"].map(hex)  // amethyst
  ];
  const SORT_PAL = ["#166e94","#24a3cc","#59deff","#aef4ff","#edfdff","#ffffff"].map(hex);
  const SPARK_Y = hex("#fff299");

  const cx = 82;
  // Pre-bake glossy funnel bowl + spout + interior hollow at base y=0 offset!
  const fCol = new Uint32Array(size * size);
  const fOcc = new Uint8Array(size * size);
  const bCol = new Uint32Array(size * size);
  const bOcc = new Uint8Array(size * size);

  const topY = 55, coneEnd = 97, spoutEnd = 125;
  // Back interior dark hollow behind beads entering mouth
  for (let y = 39; y <= 72; y++) {
    for (let x = 28; x <= 136; x++) {
      const u = (x - cx) / 51, v = (y - 55) / 15;
      if (u * u + v * v > 1) continue;
      const i = y * size + x;
      bOcc[i] = 1;
      bCol[i] = v < -0.15 ? IN0 : IN1;
    }
  }

  // Front funnel cone + spout + thick rounded mouth lip
  for (let y = coneEnd - 2; y <= spoutEnd; y++) {
    const cut = y >= spoutEnd - 2 ? (y - (spoutEnd - 2)) * 1.4 : 0;
    const hw = 11.4 - cut;
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
      const u = (x - cx) / (hw || 1);
      const i = y * size + x;
      fOcc[i] = 1;
      const sheen = Math.exp(-Math.pow((u + 0.38) * 3.0, 2)) * 0.32;
      const lipShade = y > spoutEnd - 3 ? -0.16 : 0;
      const val = clamp(0.54 - u * 0.44 + sheen + lipShade, 0, 1);
      fCol[i] = pick(BLUE, val, x, y, 0.25);
    }
  }
  for (let y = topY; y <= coneEnd; y++) {
    const t = (y - topY) / (coneEnd - topY);
    const hw = 11.6 + 40.5 * Math.pow(1 - t, 1.48);
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
      const u = (x - cx) / (hw || 1);
      const i = y * size + x;
      fOcc[i] = 1;
      const sheen = Math.exp(-Math.pow((u + 0.42) * 3.4, 2)) * 0.38;
      const rimAO = t < 0.12 ? -0.12 : 0;
      const val = clamp(0.56 - u * 0.45 + sheen + rimAO - t * 0.12, 0, 1);
      fCol[i] = pick(BLUE, val, x, y, 0.26);
    }
  }
  // Thick rounded lip ring around mouth
  for (let y = 36; y <= 75; y++) {
    for (let x = 25; x <= 139; x++) {
      const u = (x - cx) / 53.5, v = (y - 55) / 17.5;
      const d = u * u + v * v;
      if (d > 1) continue;
      const i = y * size + x;
      fOcc[i] = 1;
      if (d < 0.72 && v < 0.24) {
        fCol[i] = v < -0.1 ? IN0 : IN1;
      } else {
        const edgeHi = d > 0.76 && d < 0.90 && u + v < 0.15 ? 0.22 : 0;
        fCol[i] = pick(BLUE, clamp(0.76 - u * 0.30 - v * 0.24 + edgeHi, 0, 1), x, y, 0.24);
      }
    }
  }
  // Re-open deep bowl hollow inside rim cleanly
  for (let y = 42; y <= 67; y++) {
    for (let x = 35; x <= 129; x++) {
      const u = (x - cx) / 44.5, v = (y - 54.5) / 10.6;
      if (u * u + v * v > 1) continue;
      const i = y * size + x;
      fCol[i] = v < -0.1 ? IN0 : v > 0.48 ? BLUE[2] : IN1;
    }
  }
  // Crisp specular curve down left funnel cone & spout
  for (let y = 65; y <= 90; y++) {
    const t = (y - topY) / (coneEnd - topY);
    const hw = 11.6 + 40.5 * Math.pow(1 - t, 1.48);
    const lx = Math.round(cx - hw * 0.56);
    fCol[y * size + lx] = y < 82 ? WHITE : BLUE[8];
    fCol[y * size + lx + 1] = WHITE;
    fCol[y * size + lx + 2] = BLUE[7];
  }
  for (let y = 109; y <= 118; y++) {
    fCol[y * size + (cx - 5)] = WHITE;
    fCol[y * size + (cx - 4)] = BLUE[7];
  }
  // Rim left sparkle dash
  for (let dx = 0; dx < 7; dx++) {
    fCol[(62 + Math.floor(dx * 0.35)) * size + (43 + dx)] = dx < 5 ? WHITE : BLUE[8];
    fCol[(63 + Math.floor(dx * 0.35)) * size + (43 + dx)] = BLUE[7];
  }

  // Pre-build selective outlines around funnel and back rim
  const funnelLayer = new Uint32Array(size * size);
  const funnelMask = new Uint8Array(size * size);
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (fOcc[i]) { funnelLayer[i] = fCol[i]; funnelMask[i] = 1; continue; }
      if (fOcc[i - 1] || fOcc[i + 1] || fOcc[i - size] || fOcc[i + size]) {
        funnelLayer[i] = OUT_D; funnelMask[i] = 1;
      }
    }
  }
  const backLayer = new Uint32Array(size * size);
  const backMask = new Uint8Array(size * size);
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (bOcc[i]) { backLayer[i] = bCol[i]; backMask[i] = 1; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - size] || bOcc[i + size]) {
        backLayer[i] = OUT_D; backMask[i] = 1;
      }
    }
  }

  function drawOrb(ox, oy, rad, pal, rimCol) {
    const rCeil = Math.ceil(rad + 1.5);
    const ix = Math.round(ox), iy = Math.round(oy);
    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const px = ix + dx, py = iy + dy;
        if (px < 5 || py < 5 || px >= size - 5 || py >= size - 5) continue;
        const dist = Math.hypot(px - ox, py - oy);
        if (dist > rad + 1.1) continue;
        if (dist > rad) { out[py * size + px] = rimCol; continue; }
        const u = (px - ox) / rad, v = (py - oy) / rad;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Pinpoint specular highlight + smooth Lambertian sphere
        const spec = Math.hypot(u + 0.36, v + 0.38) < 0.28;
        if (spec) { out[py * size + px] = WHITE; continue; }
        const lum = clamp(0.18 + 0.85 * Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z), 0, 1);
        out[py * size + px] = pick(pal, lum, px, py, 0.24);
      }
    }
  }

  const beads = [
    [-29, 0, ORB_PALS[0]],
    [-10, 12, ORB_PALS[1]],
    [12, 24, ORB_PALS[2]],
    [32, 36, ORB_PALS[3]]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const pulse = Math.pow(Math.max(0, Math.sin((f / 48) * Math.PI * 8)), 3);
    const bob = Math.round(pulse * 1.4);
    out.fill(0);

    // 1) Back dark opening rim (shifted softly by bob)
    for (let y = 35; y <= 76; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= size) continue;
      const src = sy * size, dst = y * size;
      for (let x = 24; x <= 140; x++) {
        if (backMask[src + x]) out[dst + x] = backLayer[src + x];
      }
    }

    // 2) Blit main glossy blue funnel cone & spout
    for (let y = 34; y <= 130; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= size) continue;
      const src = sy * size, dst = y * size;
      for (let x = 23; x <= 141; x++) {
        if (funnelMask[src + x]) out[dst + x] = funnelLayer[src + x];
      }
    }

    // 3) Colorful falling beads arcing in front of dark hollow into the wide mouth!
    for (const [sxOff, delay, pal] of beads) {
      const t = (((f - delay) % 48 + 48) % 48) / 48;
      if (t > 0.78) continue;
      const u = t / 0.78;
      const bx = cx + sxOff * (1 - u * u * 0.62);
      const by = 18 + u * 36;
      drawOrb(bx, by, u > 0.86 ? 5.8 : 7.4, pal, OUT_D);
    }

    // 5) Radiant sorted cyan orb emerging from bottom spout!
    const ot = ((f + 8) % 24) / 24;
    if (ot < 0.88) {
      const oy = Math.min(138, 128 + bob + ot * 13.5);
      const r = ot < 0.2 ? 4.4 + ot * 18 : ot > 0.72 ? 8.0 - (ot - 0.72) * 18 : 8.0;
      if (r > 2.2) {
        drawOrb(cx, oy, r, SORT_PAL, OUT_B);
        if (ot > 0.18 && ot < 0.75) {
          const sr = Math.round(Math.sin(((ot - 0.18) / 0.57) * Math.PI) * 5.0);
          if (sr >= 2) {
            const sx = cx + 15, sy = Math.round(oy - 2);
            for (let i = -sr; i <= sr; i++) {
              const c = Math.abs(i) === sr ? SPARK_Y : WHITE;
              out[sy * size + sx + i] = c;
              out[(sy + i) * size + sx] = c;
            }
          }
          out[Math.round(oy) * size + (cx - 14)] = SORT_PAL[4];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return filter_funnel_sort_ui_hi;
},
function(){
const quokka_smiling_leaf_hi = (() => {
  // 笑顔で葉っぱを持つクオッカ 12fps・36コマ (正面やや右向き・164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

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
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.34) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const FUR = ["#361c16","#4f2a1d","#6b3b28","#874f35","#a66744","#c48257","#dea171","#f2c294"].map(hex);
  const CREAM = ["#a68b70","#c7ac8f","#e3ccb0","#f5e3c9","#fff2de","#fffaf0"].map(hex);
  const PINK = ["#b56067","#d98085","#f2a3a5","#ffc7c8","#ffe3e3"].map(hex);
  const LEAF = ["#163d20","#215c2b","#2f8034","#46a841","#6cd14f","#a1ed74","#d6ff9e"].map(hex);
  const NOSE = hex("#261822");
  const SPARK = hex("#ffe054");
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#231522");

  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);
  let bx0 = size, by0 = size, bx1 = 0, by1 = 0;

  function beginPart() { bx0 = size; by0 = size; bx1 = 0; by1 = 0; }
  function put(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= size - 5 || y >= size - 5) return;
    occ[y * size + x] = 1;
    colBuf[y * size + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function flushPart(rim = OUT_D) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(size - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(size - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (occ[idx]) { out[idx] = colBuf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - size] || occ[idx + size]) out[idx] = rim;
      }
    }
    for (let y = by0; y <= by1; y++) occ.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  function line(x0, y0, x1, y1, col, rad = 1.0) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const ir = Math.ceil(rad);
    for (let i = 0; i <= n; i++) {
      const fx = x0 + (x1 - x0) * i / n, fy = y0 + (y1 - y0) * i / n;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy <= rad * rad + 0.15) put(fx + ox, fy + oy, col);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let y0 = size, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(5, Math.floor(y0)); y1 = Math.min(size - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(5, Math.round(xs[i])); x <= Math.min(size - 6, Math.round(xs[i + 1])); x++) {
          put(x, y, fn(x, y));
        }
      }
    }
  }
  function fillOval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) put(x, y, fn(x, y, u, v, d));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(a * 2));
    const hop = Math.round(bounce * 7.2);
    const wave = Math.sin(a * 2) * 5.2;
    const earWig = Math.sin(a * 2) * 2.0;
    const cx = 82;
    out.fill(0);

    // 1) Cute short rounded quokka tail peeking behind left hip
    beginPart();
    fillPoly([
      [cx - 24, 121 - hop], [cx - 50, 126 - hop + wave * 0.35],
      [cx - 48, 134 - hop + wave * 0.35], [cx - 21, 131 - hop]
    ], (x, y) => pick(FUR, clamp(0.56 - (y - (121 - hop)) * 0.04, 0, 1), x, y, 0.3));
    flushPart(OUT_D);

    // 2) Chubby little rounded feet
    const footLift = Math.round(bounce * 3.4);
    beginPart();
    fillOval(cx - 17, 136 - footLift, 12.2, 6.8, (x, y, u, v) => pick(FUR, clamp(0.62 - v * 0.35 - u * 0.12, 0, 1), x, y, 0.28));
    fillOval(cx + 19, 136 - footLift, 13.0, 6.8, (x, y, u, v) => pick(FUR, clamp(0.58 - v * 0.35 - u * 0.12, 0, 1), x, y, 0.28));
    flushPart(OUT_D);

    // 3) Plump pear-shaped cozy fur body + cream belly patch
    beginPart();
    fillOval(cx, 117 - hop, 32.5, 24.5, (x, y, u, v, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      const furTex = (noise(x * 0.24, y * 0.38) - 0.5) * 0.14;
      const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z) + furTex;
      return pick(FUR, clamp(l, 0, 1), x, y, 0.34);
    });
    fillOval(cx + 3.5, 120 - hop, 20, 15.5, (x, y, u, v) => {
      const tuft = (noise(x * 0.28, y * 0.42) - 0.5) * 0.1;
      return pick(CREAM, clamp(0.74 - u * 0.2 - v * 0.32 + tuft, 0, 1), x, y, 0.3);
    });
    flushPart(OUT_D);

    // 4) Raised cheerful curved arms sweeping cleanly outside ears toward the leaf stem!
    beginPart();
    line(cx - 28, 101 - hop, cx - 42, 82 - hop, FUR[3], 4.6);
    line(cx - 42, 82 - hop, cx - 35, 59 - hop, FUR[4], 4.2);
    line(cx - 35, 59 - hop, cx - 10, 48 - hop, FUR[5], 3.8);
    line(cx + 28, 101 - hop, cx + 42, 82 - hop, FUR[2], 4.6);
    line(cx + 42, 82 - hop, cx + 35, 59 - hop, FUR[3], 4.2);
    line(cx + 35, 59 - hop, cx + 10, 48 - hop, FUR[4], 3.8);
    flushPart(OUT_D);

    // 5) Soft fuzzy round ears with rosy pink insides
    beginPart();
    fillOval(cx - 29.5, 62 - hop + earWig * 0.5, 12.2, 12.6, (x, y, u, v) => pick(FUR, clamp(0.58 - u * 0.2 - v * 0.34, 0, 1), x, y, 0.3));
    fillOval(cx - 29.0, 63 - hop + earWig * 0.5, 6.6, 7.0, (x, y, u, v) => pick(PINK, clamp(0.68 - v * 0.32, 0, 1), x, y, 0.24));
    flushPart(OUT_D);
    beginPart();
    fillOval(cx + 31, 63 - hop - earWig * 0.5, 11.6, 12.2, (x, y, u, v) => pick(FUR, clamp(0.5 - u * 0.2 - v * 0.34, 0, 1), x, y, 0.3));
    fillOval(cx + 30, 64.5 - hop - earWig * 0.5, 6.2, 6.6, (x, y, u, v) => pick(PINK, clamp(0.52 - v * 0.3, 0, 1), x, y, 0.24));
    flushPart(OUT_D);

    // 6) Signature big chubby round quokka head & happy smiling face!
    const hy = 80 - hop;
    beginPart();
    fillOval(cx, hy, 37, 30.5, (x, y, u, v, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      const furTex = (noise(x * 0.24 + 5, y * 0.36) - 0.5) * 0.14;
      const l = 0.24 + 0.76 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z) + furTex;
      return pick(FUR, clamp(l, 0, 1), x, y, 0.34);
    });
    // Fluffy crown forehead tuft
    fillPoly([[cx - 6, hy - 28], [cx - 2, hy - 35], [cx + 3, hy - 29]], () => FUR[6]);
    // Soft cream muzzle & cheek pillows
    fillOval(cx + 3.5, hy + 11, 27.5, 15.0, (x, y, u, v) => {
      const tuft = (noise(x * 0.3, y * 0.38) - 0.5) * 0.08;
      return pick(CREAM, clamp(0.76 - v * 0.32 - Math.abs(u) * 0.14 + tuft, 0, 1), x, y, 0.28);
    });
    // Rosy blushing cheeks framing smile
    fillOval(cx - 20, hy + 6, 8.0, 5.2, () => PINK[2]);
    fillOval(cx + 25, hy + 5, 7.2, 4.8, () => PINK[2]);
    fillOval(cx - 21.5, hy + 4.5, 3.2, 1.8, () => PINK[4]);
    fillOval(cx + 23.5, hy + 4.0, 2.8, 1.6, () => PINK[4]);
    // Happy sparkling dark eyes (brief joyful squint blink mid-loop)
    const blink = f >= 16 && f <= 19;
    if (blink) {
      line(cx - 17, hy - 2.5, cx - 12, hy - 7.5, NOSE, 1.5);
      line(cx - 12, hy - 7.5, cx - 7, hy - 2.5, NOSE, 1.5);
      line(cx + 12, hy - 2.5, cx + 17, hy - 7.5, NOSE, 1.5);
      line(cx + 17, hy - 7.5, cx + 22, hy - 2.5, NOSE, 1.5);
    } else {
      fillOval(cx - 12.5, hy - 3.5, 5.0, 5.5, () => NOSE);
      fillOval(cx + 17.5, hy - 3.5, 5.0, 5.5, () => NOSE);
      fillOval(cx - 14.3, hy - 5.5, 2.1, 2.1, () => WHITE);
      fillOval(cx + 15.7, hy - 5.5, 2.1, 2.1, () => WHITE);
    }
    // Cute rounded dark button nose
    fillOval(cx + 3.5, hy + 4, 6.4, 4.6, (x, y, u, v) => v < -0.2 ? FUR[2] : NOSE);
    fillOval(cx + 1.5, hy + 2.5, 2.0, 1.2, () => WHITE);
    // Iconic wide joyful UPWARD-CURVING quokka grin!
    line(cx - 14.5, hy + 9.5, cx - 7.2, hy + 15.0, NOSE, 1.4);
    line(cx - 7.2, hy + 15.0, cx + 3.5, hy + 10.2, NOSE, 1.4);
    line(cx + 3.5, hy + 10.2, cx + 14.5, hy + 15.0, NOSE, 1.4);
    line(cx + 14.5, hy + 15.0, cx + 22, hy + 9.2, NOSE, 1.4);
    put(cx - 16, hy + 7.5, NOSE); put(cx + 23, hy + 7.2, NOSE);
    fillOval(cx + 3.5, hy + 16.0, 3.0, 1.9, () => PINK[1]);
    flushPart(OUT_D);

    // 7) Bright emerald-green leaf held joyfully overhead!
    const leafX = cx + 1.2 + wave * 0.9;
    const leafY = 31 - hop;
    beginPart();
    line(leafX, leafY + 8, leafX - 1.2, leafY + 23, LEAF[0], 1.8);
    fillPoly([
      [leafX, leafY + 8.5],
      [leafX - 19, leafY + 1.2],
      [leafX - 22.5, leafY - 10],
      [leafX - 9.5, leafY - 17.5],
      [leafX + 5.5, leafY - 15],
      [leafX + 21.5, leafY - 4.8],
      [leafX + 18.2, leafY + 6.0]
    ], (x, y) => {
      const cell = (noise(x * 0.35, y * 0.35) - 0.5) * 0.1;
      const val = 0.65 - (y - (leafY - 15)) * 0.025 - (x - leafX) * 0.012 + cell;
      return pick(LEAF, clamp(val, 0, 1), x, y, 0.32);
    });
    // Crisp central leaf rib & side veins + dew highlight
    line(leafX, leafY + 6.0, leafX - 2.4, leafY - 12.5, LEAF[6], 1.3);
    line(leafX - 2, leafY - 2, leafX - 12, leafY - 7.5, LEAF[2], 1.0);
    line(leafX, leafY - 2, leafX + 12, leafY - 5.0, LEAF[2], 1.0);
    fillOval(leafX - 9, leafY - 9, 2.8, 1.8, () => WHITE);
    flushPart(OUT_D);

    // 8) Both chubby brown paws gripping the leaf stem together above forehead!
    beginPart();
    fillOval(leafX - 8.5, leafY + 16.5, 7.2, 6.4, (x, y, u, v) => pick(FUR, clamp(0.76 - v * 0.35 - u * 0.12, 0, 1), x, y, 0.28));
    fillOval(leafX + 8.2, leafY + 16.5, 7.2, 6.4, (x, y, u, v) => pick(FUR, clamp(0.72 - v * 0.35 - u * 0.12, 0, 1), x, y, 0.28));
    flushPart(OUT_D);

    // 9) Joyful golden sparkles near raised leaf
    const sk = f % 36;
    if (sk < 10) {
      const r = [0, 2, 5, 5, 3, 0, 2, 5, 2, 0][sk];
      if (r > 0) {
        const sx = 128, sy = 36 - hop;
        for (let i = -r; i <= r; i++) {
          const c = Math.abs(i) === r ? SPARK : WHITE;
          out[sy * size + sx + i] = c; out[(sy + i) * size + sx] = c;
        }
      }
    }
    if (sk >= 18 && sk < 28) {
      const sx = 34, sy = 42 - hop;
      for (let i = -3; i <= 3; i++) {
        const c = Math.abs(i) === 3 ? SPARK : WHITE;
        out[sy * size + sx + i] = c; out[(sy + i) * size + sx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quokka_smiling_leaf_hi;
},
function(){
const golden_churros_cup_hi = (() => {
  // シナモン香る星型チュロスカップ 12fps・48コマ (164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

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
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.34) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const CHURRO = ["#421d0d","#6b3211","#964b15","#bf691b","#de8924","#f2a834","#fac74d","#ffdf78","#fff0ad"].map(hex);
  const RED = ["#420d1e","#661326","#8f1c2e","#b52834","#d43d3e","#ec5c54","#fa8476","#ffaea1"].map(hex);
  const CREAM = ["#b0a18f","#ccc0ac","#e6dac8","#f5eee0","#fffcf5"].map(hex);
  const GOLD = ["#8c5812","#d19222","#f7c93e","#ffe97d","#fff8cc"].map(hex);
  const CINNAMON = hex("#612c11");
  const SUGAR = hex("#fff9eb");
  const STEAM0 = hex("#c4bfd4");
  const STEAM1 = hex("#f7f5fc");
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#241422");

  // Pre-bake entire crisp static churro trio + striped paper cup at init!
  const staticBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);
  let bx0 = size, by0 = size, bx1 = 0, by1 = 0;

  function beginPart() { bx0 = size; by0 = size; bx1 = 0; by1 = 0; }
  function put(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= size - 5 || y >= size - 5) return;
    occ[y * size + x] = 1;
    colBuf[y * size + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function flushStatic(rim = OUT_D) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(size - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(size - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (occ[idx]) { staticBuf[idx] = colBuf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - size] || occ[idx + size]) staticBuf[idx] = rim;
      }
    }
    for (let y = by0; y <= by1; y++) occ.fill(0, y * size + bx0, y * size + bx1 + 1);
  }

  function bakeChurro(x0, y0, x1, y1, hw, seed) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const ux = -dy / len, uy = dx / len;
    beginPart();
    for (let s = 0; s <= len; s += 0.55) {
      const fx = x0 + dx * (s / len), fy = y0 + dy * (s / len);
      for (let r = -hw; r <= hw; r += 0.55) {
        const u = r / hw;
        const flute = Math.cos(u * Math.PI * 2.5);
        const crustBump = (noise(s * 0.25 + seed * 4.1, r * 0.35) - 0.5) * 0.16;
        const val = 0.54 - u * 0.30 + flute * 0.34 + crustBump;
        const px = Math.round(fx + ux * r), py = Math.round(fy + uy * r);
        const spark = hash2(px + seed * 19, py) > 0.945 && flute > -0.2;
        const cin = hash2(px, py + seed * 31) > 0.935 && flute < 0.1;
        put(px, py, spark ? SUGAR : cin ? CINNAMON : pick(CHURRO, clamp(val, 0, 1), px, py, 0.28));
      }
    }
    // Crisp star-profile scalloped cut cross-section on top exposed end!
    const cr = Math.ceil(hw + 2);
    for (let dy2 = -cr; dy2 <= cr; dy2++) {
      for (let dx2 = -cr; dx2 <= cr; dx2++) {
        const dist = Math.hypot(dx2, dy2 * 1.32);
        const ang = Math.atan2(dy2 * 1.32, dx2);
        const starR = hw * (0.76 + 0.26 * Math.cos(ang * 5));
        if (dist > starR) continue;
        const l = dist < starR * 0.42 ? 0.92 : dist < starR * 0.72 ? 0.65 : 0.32;
        put(x0 + dx2, y0 + dy2, pick(CHURRO, clamp(l, 0, 1), Math.round(x0 + dx2), Math.round(y0 + dy2), 0.25));
      }
    }
    // Sugar crystal pinpoints on top cut end
    put(x0 - 2, y0 - 2, WHITE); put(x0 + 4, y0 - 1, SUGAR); put(x0 + 1, y0 + 2, SUGAR);
    flushStatic(OUT_D);
  }

  const cx = 82;
  // 1) Three fanned golden star-fluted fried churros
  bakeChurro(40, 48, 65, 95, 11.2, 1);
  bakeChurro(124, 48, 99, 95, 11.2, 2);
  bakeChurro(82, 37, 82, 95, 11.8, 3);

  // 2) Back inner curved rim of crimson paper cup
  beginPart();
  for (let y = 78; y <= 101; y++) {
    for (let x = 38; x <= 126; x++) {
      const u = (x - cx) / 42, v = (y - 89.5) / 10.2;
      if (u * u + v * v <= 1) put(x, y, RED[0]);
    }
  }
  flushStatic(OUT_D);

  // 3) Tapered crimson & cream striped snack paper cup + rolled rim + star badge!
  beginPart();
  const topY = 88, botY = 141;
  for (let y = topY; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const hw = 41.5 - t * 12.6;
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
      const u = (x - cx) / hw;
      const stripe = Math.abs(u) < 0.16 || (Math.abs(u) > 0.48 && Math.abs(u) < 0.72);
      const fiber = (noise(x * 0.35, y * 0.35) - 0.5) * 0.08;
      const l = 0.64 - u * 0.42 - t * 0.18 + fiber;
      put(x, y, stripe ? pick(CREAM, clamp(l + 0.12, 0, 1), x, y, 0.25) : pick(RED, clamp(l, 0, 1), x, y, 0.32));
    }
  }
  // Curved bottom seam
  for (let x = cx - 28; x <= cx + 28; x++) {
    const u = (x - cx) / 28;
    const by = botY - 2 + Math.round((1 - u * u) * 1.1);
    put(x, by, u < 0 ? RED[3] : RED[0]);
  }
  // Rolled cream paper lip rim across top front
  for (let x = cx - 44; x <= cx + 44; x++) {
    const u = (x - cx) / 44;
    const ry = topY + Math.round(u * u * -3.5);
    const cTop = u < -0.2 ? WHITE : u < 0.4 ? CREAM[3] : CREAM[1];
    put(x, ry, cTop); put(x, ry + 1, cTop);
    put(x, ry + 2, u < 0.3 ? CREAM[2] : CREAM[0]);
    put(x, ry + 3, u < 0.2 ? CREAM[1] : CREAM[0]);
    put(x, ry + 4, RED[0]);
  }
  // Golden star sticker medallion centered on front of cup!
  for (let dy = -12; dy <= 12; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx) + Math.PI * 0.5;
      const sr = 11.2 * (0.64 + 0.36 * Math.cos(ang * 5));
      if (dist > sr + 1.0) continue;
      if (dist > sr) { put(cx + dx, 114 + dy, GOLD[0]); continue; }
      const l = 0.78 - dy * 0.035 - dx * 0.025;
      put(cx + dx, 114 + dy, pick(GOLD, clamp(l, 0, 1), cx + dx, 114 + dy, 0.22));
    }
  }
  put(cx - 2, 109, WHITE); put(cx - 1, 109, WHITE);
  // Subtle curved glossy left highlight on paper cup
  for (let y = 96; y <= 134; y++) {
    const t = (y - topY) / (botY - topY);
    const hw = 41.5 - t * 12.6;
    put(Math.round(cx - hw * 0.72), y, RED[6]);
    put(Math.round(cx - hw * 0.72) + 1, y, RED[5]);
  }
  flushStatic(OUT_D);

  // Steam helper buffer for clean thin tinted wisps
  const stOcc = new Uint8Array(size * size);
  const sparks = [[42,60,0],[78,51,16],[120,58,32],[87,72,8],[58,76,24]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.fill(0);

    // 1) Animated rising sweet warm cinnamon steam wisps behind churros
    stOcc.fill(0);
    const wisps = [[58, 42, 26, 0], [82, 34, 24, 1], [108, 42, 26, 2]];
    for (const [bx, by, h, seed] of wisps) {
      for (let k = 0; k < h; k++) {
        const phase = (k - Math.floor(f / 2) + seed * 7 + 48) % 16;
        if (phase >= 9) continue;
        const sx = Math.round(bx + Math.sin(k * 0.2 - f * Math.PI / 24 + seed * 2) * 5.0);
        const sy = by - k;
        if (sy < 14 || sy > 90) continue;
        stOcc[sy * size + sx] = 1;
        stOcc[sy * size + sx + 1] = 1;
        if (k < h - 6) stOcc[sy * size + sx + 2] = 1;
      }
    }
    for (let y = 12; y <= 92; y++) {
      for (let x = 44; x <= 122; x++) {
        const i = y * size + x;
        if (stOcc[i]) out[i] = STEAM1;
        else if (stOcc[i - 1] || stOcc[i + 1] || stOcc[i - size] || stOcc[i + size]) out[i] = STEAM0;
      }
    }

    // 2) Blit delicious pre-baked churros & striped cup
    for (let i = 0; i < size * size; i++) {
      if (staticBuf[i]) out[i] = staticBuf[i];
    }

    // 3) Staggered twinkling sugar crystal sparkles
    for (const [sx, sy, delay] of sparks) {
      const age = ((f - delay) % 48 + 48) % 48;
      if (age < 8) {
        const r = [0, 2, 5, 5, 3, 2, 0, 0][age];
        if (r > 0) {
          for (let i = -r; i <= r; i++) {
            const c = Math.abs(i) === r ? GOLD[3] : WHITE;
            out[sy * size + sx + i] = c;
            out[(sy + i) * size + sx] = c;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return golden_churros_cup_hi;
},
function(){
const snapping_finger_beat_hi = (() => {
  // リズムを刻む指パッチン手元 12fps・36コマ (左下から右上・164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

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
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.3) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const SKIN = ["#803c38","#a65647","#c9745d","#e39778","#f2b696","#fccfb3","#ffe6d4"].map(hex);
  const CUFF = ["#122b42","#1c4261","#2a5e85","#3f7da8","#60a1c7","#8ec7e3","#c2e7f7"].map(hex);
  const SHIRT = hex("#dde8f5");
  const NAIL = hex("#fff1e8");
  const YEL = ["#e69614","#ffca2e","#ffe97a","#fff8c2","#ffffff"].map(hex);
  const ORG = ["#b33e17","#e6681f","#ff9c38","#ffc970"].map(hex);
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#231524");
  const OUT_O = hex("#9c3416");

  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);
  let bx0 = size, by0 = size, bx1 = 0, by1 = 0;

  function beginPart() { bx0 = size; by0 = size; bx1 = 0; by1 = 0; }
  function put(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= size - 5 || y >= size - 5) return;
    occ[y * size + x] = 1;
    colBuf[y * size + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function flushPart(rim = OUT_D) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(size - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(size - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (occ[idx]) { out[idx] = colBuf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - size] || occ[idx + size]) out[idx] = rim;
      }
    }
    for (let y = by0; y <= by1; y++) occ.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  function line(x0, y0, x1, y1, col, rad = 1.0) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const ir = Math.ceil(rad);
    for (let i = 0; i <= n; i++) {
      const fx = x0 + (x1 - x0) * i / n, fy = y0 + (y1 - y0) * i / n;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy <= rad * rad + 0.15) put(fx + ox, fy + oy, col);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let y0 = size, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(5, Math.floor(y0)); y1 = Math.min(size - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(5, Math.round(xs[i])); x <= Math.min(size - 6, Math.round(xs[i + 1])); x++) {
          put(x, y, fn(x, y));
        }
      }
    }
  }
  function fillOval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, fn(x, y, u, v));
      }
    }
  }
  function fillCap(x0, y0, x1, y1, r0, r1, ramp, shade = 0) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d));
        const l = 0.24 + 0.68 * Math.max(0, -0.32 * (ex / w) - 0.52 * (ey / w) + 0.68 * z) + shade;
        put(x, y, pick(ramp, clamp(l, 0, 1), x, y, 0.28));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const b = (f + 7) % 18;
    let snapT = 0, kick = 0;
    if (b >= 6 && b <= 11) {
      snapT = 1 - Math.max(0, (b - 8) / 4) * 0.25;
      kick = Math.sin(((b - 6) / 6) * Math.PI) * 3.4;
    } else if (b > 11) {
      snapT = 1 - (b - 11) / 7;
    } else {
      snapT = (b / 6) * 0.12;
    }
    const rx = Math.round(-kick * 0.6), ry = Math.round(kick * 0.6);
    out.fill(0);

    // 1) Tailored navy cuff sleeve entering cleanly from lower-left
    beginPart();
    fillPoly([
      [23, 117 + ry], [53, 90 + ry], [75, 114 + ry], [43, 139 + ry]
    ], (x, y) => {
      const twill = ((x + y) % 5 === 0) ? -0.05 : 0;
      const fabric = (noise(x * 0.35, y * 0.35) - 0.5) * 0.08;
      return pick(CUFF, clamp(0.66 - (y - 96) * 0.015 - (x - 28) * 0.006 + twill + fabric, 0, 1), x, y, 0.28);
    });
    // Crisp white inner shirt cuff edge peeking out
    line(51, 92 + ry, 72, 113 + ry, SHIRT, 2.5);
    fillOval(46, 124 + ry, 3.8, 3.8, (x, y, u, v) => v < -0.1 ? WHITE : CUFF[5]);
    flushPart(OUT_D);

    // 2) Warm wrist & plump expressive palm core
    beginPart();
    fillCap(53 + rx, 107 + ry, 82 + rx, 85 + ry, 15.0, 20.8, SKIN, 0);
    fillOval(85 + rx, 85 + ry, 20.4, 18.5, (x, y, u, v) => {
      return pick(SKIN, clamp(0.56 - u * 0.24 - v * 0.42, 0, 1), x, y, 0.28);
    });
    line(77 + rx, 88 + ry, 92 + rx, 93 + ry, SKIN[1], 1.3);
    flushPart(OUT_D);

    // 3) Curled pinky & ring fingers tucked gently against palm
    beginPart();
    fillCap(95 + rx, 95 + ry, 107 + rx, 109 + ry, 6.8, 5.6, SKIN, -0.16);
    fillCap(85 + rx, 104 + ry, 95 + rx, 117 + ry, 6.2, 4.9, SKIN, -0.22);
    flushPart(OUT_D);

    // 4) Extended relaxed index finger pointing gracefully upper-right
    beginPart();
    fillCap(85 + rx, 70 + ry, 109 + rx, 53 + ry, 7.8, 5.8, SKIN, 0.08);
    fillCap(109 + rx, 53 + ry, 126 + rx, 46 + ry, 5.6, 4.6, SKIN, 0.14);
    fillOval(126.5 + rx, 44.5 + ry, 2.2, 1.4, () => NAIL);
    flushPart(OUT_D);

    // 5) Middle finger snapping briskly down into palm heel!
    beginPart();
    const mTipX = (119 - snapT * 24) + rx;
    const mTipY = (66 + snapT * 27) + ry;
    const mMidX = (107 - snapT * 7) + rx;
    const mMidY = (70 + snapT * 10) + ry;
    fillCap(90 + rx, 78 + ry, mMidX, mMidY, 8.0, 6.8, SKIN, 0.02);
    fillCap(mMidX, mMidY, mTipX, mTipY, 6.6, 5.4, SKIN, 0.04);
    fillOval(mTipX, mTipY - 2, 2.4, 1.5, () => NAIL);
    flushPart(OUT_D);

    // 6) Opposed raised thumb against middle finger base
    beginPart();
    const tx = 100 + rx + snapT * 8.5;
    const ty = 70 + ry - snapT * 4.4;
    fillCap(73 + rx, 80 + ry, 85 + rx, 73 + ry, 9.2, 7.5, SKIN, 0.12);
    fillCap(85 + rx, 73 + ry, tx, ty, 7.2, 6.0, SKIN, 0.18);
    fillOval(tx, ty - 2, 2.6, 1.8, () => NAIL);
    flushPart(OUT_D);

    // 7) Crisp yellow & tangerine radial rhythm burst lines on beat!
    if (b >= 6 && b <= 15) {
      const u = (b - 6) / 9;
      const sx = 107, sy = 58;
      const angles = [-2.25, -1.52, -0.78, -0.05, 0.72, -2.95];
      beginPart();
      for (let i = 0; i < angles.length; i++) {
        const ang = angles[i];
        const r0 = 13 + u * 12.5;
        const r1 = r0 + (1 - u * 0.55) * (i % 2 === 0 ? 17.5 : 12.5);
        const col = i % 2 === 0 ? (u < 0.45 ? YEL[2] : YEL[1]) : (u < 0.45 ? ORG[2] : ORG[1]);
        line(sx + Math.cos(ang) * r0, sy + Math.sin(ang) * r0,
             sx + Math.cos(ang) * r1, sy + Math.sin(ang) * r1, col, (u < 0.35 && i % 2 === 0) ? 2.2 : 1.4);
      }
      // Impact starburst right at snapping fingertip on peak beat!
      if (b >= 6 && b <= 9) {
        const sr = [10, 12, 7, 3][b - 6];
        for (let i = -sr; i <= sr; i++) {
          const c = Math.abs(i) === sr ? ORG[1] : YEL[2];
          put(sx + i, sy, c); put(sx + i, sy + 1, c);
          put(sx, sy + i, c); put(sx + 1, sy + i, c);
        }
        fillOval(sx, sy, 2.5, 2.5, () => WHITE);
      }
      flushPart(OUT_O);

      // Popping rhythmic spark dots drifting outward
      if (b >= 7 && b <= 14) {
        const d = (b - 7) * 2.6;
        const dots = [[122 + d, 32 - d * 0.5, YEL[1]], [134 + d * 0.7, 61, ORG[1]], [92 - d * 0.7, 31 - d * 0.4, YEL[2]]];
        for (const [dx, dy, c] of dots) {
          const px = Math.round(dx), py = Math.round(dy);
          if (px > 8 && px < size - 8 && py > 8 && py < size - 8) {
            out[py * size + px] = c; out[py * size + px + 1] = c;
            out[(py + 1) * size + px] = c; out[(py + 1) * size + px + 1] = WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return snapping_finger_beat_hi;
},
function(){
const warm_water_bottle_knit_hi = (() => {
  // ニットカバー付きの赤い湯たんぽ 12fps・48コマ (164x164 native high-bit)
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const out = new Uint32Array(frameData.data.buffer);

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
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function pick(ramp, val, x, y, spread = 0.28) {
    const d = (bayer[y & 3][x & 3] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + d * spread + 0.5), 0, ramp.length - 1)];
  }

  const RED = ["#360818","#540c21","#781228","#9e192d","#c22534","#db3a3f","#ee5754","#f87e73","#ffa89a","#ffd0c4"].map(hex);
  const CREAM = ["#a69682","#c4b49e","#deceb8","#efe3ce","#faf2e3","#fffaf2"].map(hex);
  const STOPPER = ["#8e9ab0","#b3bfd1","#d4deeb","#ebf1f7","#ffffff"].map(hex);
  const STEAM_EDGE = hex("#e6b5ad");
  const STEAM_FILL = hex("#fff6f0");
  const GLOW_M = hex("#ffe0b0");
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#221422");

  const occ = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);
  let bx0 = size, by0 = size, bx1 = 0, by1 = 0;

  function beginPart() { bx0 = size; by0 = size; bx1 = 0; by1 = 0; }
  function put(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x >= size - 5 || y >= size - 5) return;
    occ[y * size + x] = 1;
    colBuf[y * size + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function flushPart(rim = OUT_D) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(size - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(size - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (occ[idx]) { out[idx] = colBuf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - size] || occ[idx + size]) out[idx] = rim;
      }
    }
    for (let y = by0; y <= by1; y++) occ.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  function line(x0, y0, x1, y1, col, rad = 1.0) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const ir = Math.ceil(rad);
    for (let i = 0; i <= n; i++) {
      const fx = x0 + (x1 - x0) * i / n, fy = y0 + (y1 - y0) * i / n;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy <= rad * rad + 0.15) put(fx + ox, fy + oy, col);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let y0 = size, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(5, Math.floor(y0)); y1 = Math.min(size - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(5, Math.round(xs[i])); x <= Math.min(size - 6, Math.round(xs[i + 1])); x++) {
          put(x, y, fn(x, y));
        }
      }
    }
  }
  function fillOval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, fn(x, y, u, v));
      }
    }
  }

  const cx = 82;
  // Pre-bake static upper collar, rubber funnel mouth, stopper cap, and bottom tab!
  const topBuf = new Uint32Array(size * size);
  const topMask = new Uint8Array(size * size);
  const botBuf = new Uint32Array(size * size);
  const botMask = new Uint8Array(size * size);

  function flushInto(dstBuf, dstMask, rim = OUT_D) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(size - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(size - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        if (occ[idx]) { dstBuf[idx] = colBuf[idx]; dstMask[idx] = 1; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - size] || occ[idx + size]) {
          dstBuf[idx] = rim; dstMask[idx] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) occ.fill(0, y * size + bx0, y * size + bx1 + 1);
  }

  // Bottom rubber hanging tab
  beginPart();
  fillPoly([[cx - 10, 134], [cx + 10, 134], [cx + 7.5, 140], [cx - 7.5, 140]], (x) => x < cx ? CREAM[2] : CREAM[0]);
  put(cx, 137, OUT_D); put(cx + 1, 137, OUT_D);
  flushInto(botBuf, botMask);

  // Rubber funnel mouth collar & ivory ribbed screw stopper cap
  beginPart();
  fillPoly([[cx - 22, 41], [cx + 22, 41], [cx + 17, 60], [cx - 17, 60]], (x, y) => {
    const u = (x - cx) / 22;
    return pick(CREAM, clamp(0.72 - u * 0.34 - (y - 41) * 0.015, 0, 1), x, y, 0.24);
  });
  fillOval(cx, 42, 22.5, 6.2, (x, y, u, v) => v < 0 ? CREAM[5] : CREAM[2]);
  flushInto(topBuf, topMask);

  beginPart();
  for (let y = 26; y <= 50; y++) {
    const hw = y <= 34 ? 11.6 : 10.2;
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
      const u = (x - cx) / hw;
      const rib = (y >= 28 && y <= 32) ? (Math.sin((x - cx) * 1.65) > 0.35 ? -0.22 : 0.08) : 0;
      const l = 0.78 - u * 0.36 - (y - 26) * 0.014 + rib;
      put(x, y, pick(STOPPER, clamp(l, 0, 1), x, y, 0.24));
    }
  }
  fillOval(cx, 26.5, 11.2, 3.4, (x, y, u) => u < 0.2 ? WHITE : STOPPER[1]);
  flushInto(topBuf, topMask);

  // Thick folded plush rounded turtleneck knit collar + cream knitted bow ribbon
  const collarBuf = new Uint32Array(size * size);
  const collarMask = new Uint8Array(size * size);
  beginPart();
  for (let y = 49; y <= 67; y++) {
    const t = (y - 49) / 18;
    const roll = Math.sin(t * Math.PI);
    const hw = 21 + Math.pow(t, 0.72) * 14 + roll * 4.2;
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
      const u = (x - cx) / hw;
      const rib = Math.sin((x - cx) * 0.92) * 0.16;
      const yarn = (noise(x * 0.5, y * 0.5) - 0.5) * 0.1;
      const rollShade = Math.sin(t * Math.PI) * 0.12 - (t > 0.85 ? 0.16 : 0);
      const l = 0.58 - u * 0.30 + rollShade + rib + yarn;
      put(x, y, pick(RED, clamp(l, 0, 1), x, y, 0.28));
    }
  }
  // Tied cream yarn ribbon & bow loops + dangling tails
  line(cx - 24, 62, cx + 24, 62, CREAM[3], 1.6);
  fillOval(cx - 10.5, 66, 7.6, 5.0, (x, y, u, v) => v < 0 ? CREAM[5] : CREAM[2]);
  fillOval(cx + 10.5, 66, 7.6, 5.0, (x, y, u, v) => v < 0 ? CREAM[5] : CREAM[2]);
  fillOval(cx, 65.5, 3.2, 3.2, (x, y, u, v) => v < 0 ? WHITE : CREAM[2]);
  line(cx - 2, 68, cx - 8, 80, CREAM[4], 1.6);
  line(cx + 2, 68, cx + 8, 80, CREAM[2], 1.6);
  flushInto(collarBuf, collarMask);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = (f / 48) * Math.PI * 2;
    const puff = Math.sin(a * 2) * 1.4;
    out.fill(0);

    // 1) Bottom tab & upper stopper/funnel
    for (let i = 0; i < size * size; i++) {
      if (botMask[i]) out[i] = botBuf[i];
      if (topMask[i]) out[i] = topBuf[i];
    }

    // 2) Plump cozy red cable-knit bottle sweater body (superellipse pillow!)
    beginPart();
    const cy = 100;
    const rx = 44.5 + puff * 1.6;
    const ry = 38.8 - puff * 0.7;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.pow(Math.abs(u), 2.8) + Math.pow(Math.abs(v), 2.8);
        if (d > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d * 0.85));
        const colX = x - cx, rowY = y - cy;
        let knit = 0;
        if (Math.abs(colX) < 13.5) {
          // Authentic braided center cable-knit column!
          const strandA = Math.sin(rowY * 0.34 + colX * 0.28);
          const strandB = Math.sin(rowY * 0.34 - colX * 0.28);
          knit = Math.max(strandA, strandB) * 0.16 - 0.04;
          if (Math.abs(Math.abs(colX) - 12.2) < 1.2) knit -= 0.14;
        } else {
          // Flanking V-stitch ribbed sweater columns
          const colPhase = Math.sin((colX) * 0.65);
          const vStitch = Math.sin(rowY * 0.62 - Math.abs((colX % 9.6) - 4.8) * 0.9) * 0.055;
          knit = colPhase * 0.10 + vStitch;
        }
        const wool = (noise(x * 0.55, y * 0.55) - 0.5) * 0.09;
        // Ribbed knit bottom hem band
        const hem = y > 130 ? (Math.sin((x - cx) * 1.15) * 0.14 - 0.08) : 0;
        const l = 0.28 + 0.68 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z) + knit + wool + hem;
        put(x, y, pick(RED, clamp(l, 0, 1), x, y, 0.26));
      }
    }
    // Soft plush warm sheen curve on upper-left shoulder
    line(cx - 29, 75, cx - 36, 92, RED[9], 1.3);
    flushPart(OUT_D);

    // 3) Folded turtleneck knit collar + cream ribbon bow layered cleanly on top
    for (let i = 0; i < size * size; i++) {
      if (collarMask[i]) out[i] = collarBuf[i];
    }

    // 4) Soft cozy floating warm steam puffs drifting up & around!
    const puffs = [
      [34, 72, 38, 5.5], [130, 70, 10, 5.8], [41, 48, 20, 4.8], [123, 46, 32, 5.2], [82, 32, 18, 4.0]
    ];
    for (const [bx, by, delay, maxR] of puffs) {
      const t = (((f - delay) % 48 + 48) % 48) / 48;
      if (t > 0.72) continue;
      const u = t / 0.72;
      const sx = bx + Math.sin(u * Math.PI * 2 + delay) * 4.4;
      const sy = by - u * 20;
      const r = maxR * Math.sin(u * Math.PI);
      if (sy >= 12 && sy <= 148 && r > 1.6) {
        beginPart();
        fillOval(sx, sy, r * 1.05, r * 0.85, (x, y, ux, vy) => vy < -0.1 ? WHITE : STEAM_FILL);
        fillOval(sx + r * 0.72, sy + r * 0.2, r * 0.62, r * 0.56, (x, y, ux, vy) => vy < -0.1 ? WHITE : STEAM_FILL);
        flushPart(STEAM_EDGE);
      }
    }
    // Subtle tiny drifting warm motes
    const dy = (f % 24) / 24;
    if (dy < 0.8) {
      const my1 = Math.round(107 - dy * 24), my2 = Math.round(102 - dy * 26);
      out[my1 * size + 46] = GLOW_M; out[my1 * size + 47] = WHITE;
      out[my2 * size + 118] = GLOW_M; out[my2 * size + 119] = GLOW_M;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return warm_water_bottle_knit_hi;
}
]);
