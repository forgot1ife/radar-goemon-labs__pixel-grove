window.pixelBatch("7461-hi",[
function(){
const bg_pottery_kiln_yard_hi = (() => {
  // 陽だまりの陶芸工房庭　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const K = rgb("#24151e");
  const W = rgb("#ffffff");
  const SUN_DOT = rgb("#fff4be");
  const SKY = R("#4896e0", "#66b0ec", "#86c8f5", "#a9ddf9", "#ccecfb", "#e8f6fe");
  const CLOUD = R("#c5d8eb", "#dfe9f5", "#f2f8ff", "#ffffff");
  const SMOKE = R("#b0c1d4", "#cedbe9", "#e6eef6", "#f7fbff");
  const LEAF = R("#1e3f24", "#2f5d30", "#46803a", "#67a445", "#8fc458", "#b4de78");
  const PLASTER = R("#b09178", "#cab096", "#dfcab1", "#efe0cb", "#faf0e0");
  const ROOF = R("#542018", "#783020", "#9e442c", "#c25d3a", "#de7b52");
  const BRICK = R("#3e1816", "#64261c", "#8a3824", "#ae4e30", "#cc6840", "#e28658");
  const STONE = R("#574f4c", "#746965", "#948882", "#b4a8a0");
  const EMBER = R("#2d0d10", "#631914", "#a8341c", "#e06420", "#ff9e34", "#ffd966");
  const FLAG = R("#645149", "#856d60", "#a88d7a", "#c9aa8e", "#e3c59e", "#f4dca8", "#fdf0c8");
  const WOOD = R("#3b1e12", "#5c321c", "#804928", "#a86638", "#cb8a54");
  const CLAY = R("#4d1c14", "#712c1c", "#983f24", "#bc5732", "#db7342", "#f0965d", "#fabc84");

  // Rounded vignette scenic card bounds: [10..153] = 144x144 (occ 87.8%, margin 10px)
  function inCard(x, y) {
    if (x < 10 || y < 10 || x > 153 || y > 153) return false;
    const dx = Math.max(0, 16 - x, x - 147);
    const dy = Math.max(0, 16 - y, y - 147);
    return dx * dx + dy * dy <= 36;
  }
  function isBorder(x, y) {
    if (!inCard(x, y)) return false;
    return !inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!inCard(x, y) || !c) return;
    main[y * N + x] = c;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j) : fn;
      if (c) px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function drawPot(cx, by, rW, h, hasHandles, glint) {
    // Contact shadow on sun-dappled flagstones
    oval(cx + 2, by + 1, rW * 0.96, 3.4, FLAG[0]);
    const topY = by - h;
    for (let y = topY; y <= by; y++) {
      const t = (y - topY) / h;
      let w;
      if (t < 0.13) w = rW * 0.62;
      else if (t < 0.25) w = rW * 0.45;
      else if (t < 0.78) w = rW * (0.45 + 0.56 * Math.sin(((t - 0.22) / 0.66) * Math.PI));
      else w = rW * (0.64 - (t - 0.78) * 0.48);
      const xL = Math.round(cx - w), xR = Math.round(cx + w);
      px(xL - 1, y, K); px(xR + 1, y, K);
      for (let x = xL; x <= xR; x++) {
        const u = (x - cx) / Math.max(0.5, w);
        const cyl = Math.cos((u + 0.34) * 1.38);
        const rib = (t > 0.24 && t < 0.82) ? Math.sin(y * 1.15) * 0.055 : 0;
        const grain = (hash(x, y) - 0.5) * 0.06;
        let l = 0.22 + cyl * 0.62 + rib + grain;
        if (t < 0.12) l += 0.14;
        if (t > 0.88) l -= 0.16;
        if (glint && u < -0.35 && u > -0.62 && t > 0.30 && t < 0.50) {
          px(x, y, (u < -0.42 && u > -0.55 && t > 0.34 && t < 0.45) ? SUN_DOT : CLAY[6]);
        } else {
          px(x, y, pick(CLAY, l, x, y, 0.5));
        }
      }
    }
    // Dark recessed rim hollow
    oval(cx, topY, rW * 0.52, 2.5, (x, y) => pick(CLAY, (y < topY ? 0.05 : 0.18), x, y, 0.3));
    for (let dx = -Math.round(rW * 0.58); dx <= Math.round(rW * 0.58); dx++) {
      px(cx + dx, topY - 2, K);
    }
    if (hasHandles) {
      for (const side of [-1, 1]) {
        const hx = cx + side * rW * 0.68;
        for (let a = -1.2; a <= 1.2; a += 0.18) {
          const px0 = hx + side * Math.cos(a) * (rW * 0.36);
          const py0 = topY + h * 0.36 + Math.sin(a) * (h * 0.22);
          px(px0, py0, side < 0 ? CLAY[5] : CLAY[2]);
          px(px0 + side, py0, K);
          px(px0, py0 + 1, side < 0 ? CLAY[3] : CLAY[0]);
        }
      }
    }
  }

  function buildStaticBack() {
    main.fill(0);
    // 1. Bright sunny blue sky gradient
    rect(10, 10, 144, 78, (x, y) => {
      return pick(SKY, (y - 10) / 74, x, y, 0.7);
    });

    // 2. Workshop plaster wall & curved terracotta tile roof (left)
    rect(10, 62, 58, 40, (x, y) => {
      const n = snoise(x * 0.14, y * 0.14);
      const l = (y < 71 ? 0.25 : 0.72) + (n - 0.5) * 0.26 + (hash(x, y) - 0.5) * 0.04;
      return pick(PLASTER, l, x, y, 0.55);
    });
    // Roof overhang & barrel tile ribs
    poly([[10, 62], [68, 62], [60, 50], [10, 50]], (x, y) => {
      const v = (y - 50) / 12;
      const rib = Math.sin((x + y * 0.6) * 0.9) * 0.22;
      return pick(ROOF, 0.72 - v * 0.34 + rib, x, y, 0.5);
    });
    // Workshop arched casement with mullions & timber sill
    rect(29, 71, 16, 16, WOOD[0]);
    rect(31, 73, 12, 12, (x, y) => (x === 37 || y === 79) ? WOOD[2] : pick(SKY, 0.55 - (y - 73) * 0.03, x, y, 0.3));
    rect(27, 87, 20, 3, (x, y) => y === 87 ? WOOD[4] : WOOD[1]);

    // Low stone courtyard garden wall connecting behind kiln
    rect(66, 80, 88, 22, (x, y) => {
      if (y <= 82) return pick(STONE, 0.85 - (y - 80) * 0.2, x, y, 0.4);
      const row = Math.floor((y - 83) / 6);
      const shift = (row % 2) * 7;
      const mortar = (y - 83) % 6 === 0 || (x + shift) % 14 === 0;
      if (mortar) return STONE[0];
      return pick(PLASTER, 0.58 + (hash(x >> 2, row) - 0.5) * 0.22, x, y, 0.45);
    });

    // 3. Traditional brick kiln & tall chimney (center-right hero)
    // Chimney shaft
    rect(103, 36, 15, 32, (x, y) => {
      const row = Math.floor(y / 5);
      const shift = (row % 2) * 3;
      const mortar = y % 5 === 0 || (x + shift) % 6 === 0;
      if (mortar) return BRICK[0];
      const u = (x - 103) / 14;
      return pick(BRICK, 0.78 - u * 0.55 + (hash(x >> 1, row) - 0.5) * 0.16, x, y, 0.45);
    });
    rect(100, 33, 21, 5, (x, y) => pick(STONE, y <= 34 ? 0.86 : 0.24, x, y, 0.4));

    // Domed brick kiln body
    oval(107, 82, 28, 22, (x, y) => {
      if (y > 99) return 0;
      const row = Math.floor(y / 5);
      const shift = (row % 2) * 4;
      const mortar = y % 5 === 0 || (x + shift) % 8 === 0;
      if (mortar) return BRICK[0];
      const u = (x - 107) / 28, v = (y - 82) / 22;
      const shade = 0.24 + 0.74 * Math.max(0, -0.45 * u - 0.5 * v + 0.45);
      return pick(BRICK, shade + (hash(x >> 2, row) - 0.5) * 0.16, x, y, 0.45);
    });
    // Kiln masonry square front wall
    rect(80, 84, 54, 20, (x, y) => {
      const row = Math.floor(y / 5);
      const shift = (row % 2) * 5;
      const mortar = y % 5 === 0 || (x + shift) % 10 === 0;
      if (mortar) return BRICK[0];
      const u = (x - 80) / 54;
      return pick(BRICK, 0.78 - u * 0.48 + (hash(x >> 2, row) - 0.5) * 0.14, x, y, 0.45);
    });
    // Stacked firewood logs beside kiln base
    for (let k = 0; k < 3; k++) {
      const ly = 100 - k * 5;
      oval(138, ly, 5.2, 3.2, (x, y) => {
        const d = Math.hypot((x - 138) / 5.2, (y - ly) / 3.2);
        return d > 0.72 ? WOOD[0] : pick(WOOD, 0.78 - d * 0.35, x, y, 0.3);
      });
    }
    oval(143, 100, 4.6, 3.0, (x, y) => {
      const d = Math.hypot((x - 143) / 4.6, (y - 100) / 3.0);
      return d > 0.72 ? WOOD[0] : pick(WOOD, 0.62 - d * 0.32, x, y, 0.3);
    });

    // 4. Sun-dappled cobblestone courtyard ground
    rect(10, 102, 144, 52, (x, y) => {
      const row = Math.floor((y - 102) / 9);
      const shift = (row % 2) * 9;
      const localY = (y - 102) % 9;
      const localX = (x + shift) % 18;
      if (localY === 0 || localX === 0) return FLAG[0];
      const sunPool = Math.exp(-Math.pow((x - 76) / 46, 2) - Math.pow((y - 126) / 22, 2));
      const tone = (hash(Math.floor((x + shift) / 18), row) - 0.5) * 0.14;
      const grit = (hash(x, y) - 0.5) * 0.08;
      const shade = 0.28 + sunPool * 0.58 + tone + grit;
      return pick(FLAG, shade, x, y, 0.55);
    });

    // Tiny green grass tufts along courtyard stone walls
    for (const [gx, gy] of [[15, 107], [20, 104], [142, 108], [146, 105]]) {
      for (let k = -2; k <= 2; k++) {
        px(gx + k, gy - Math.abs(k) * 0.5, k < 0 ? LEAF[4] : LEAF[2]);
        px(gx + k, gy - 2 - (k & 1), LEAF[5]);
      }
    }

    // 5. Wooden drying bench & small fresh vases on left
    rect(17, 110, 40, 4, (x, y) => y === 110 ? WOOD[4] : pick(WOOD, 0.58 - (y - 110) * 0.14, x, y, 0.35));
    rect(20, 114, 4, 9, WOOD[0]);
    rect(50, 114, 4, 9, WOOD[0]);
    drawPot(27, 110, 6.8, 15, false, false);
    drawPot(43, 110, 7.6, 17, true, false);
  }

  buildStaticBack();
  const baseBuf = main.slice();

  function drawSkyAndTrees(f) {
    const ph = (f / FRAMES) * Math.PI * 2;
    const cloudDrift = Math.round(Math.sin(ph) * 6);
    const leafSway = (f % 24) < 12 ? 0 : 1;

    // Redraw drifting fluffy clouds over sky band
    oval(42 + cloudDrift, 28, 14, 6.8, (x, y) => pick(CLOUD, 0.85 - (y - 25) * 0.08, x, y, 0.5));
    oval(54 + cloudDrift, 30, 11, 5.2, (x, y) => pick(CLOUD, 0.72 - (y - 27) * 0.09, x, y, 0.5));
    oval(46 + cloudDrift, 25, 9.5, 5.2, (x, y) => pick(CLOUD, 0.96 - (y - 22) * 0.08, x, y, 0.4));
    oval(134 - cloudDrift, 25, 11, 5.2, (x, y) => pick(CLOUD, 0.88 - (y - 22) * 0.08, x, y, 0.5));

    // Gently curling white smoke rising from brick kiln chimney
    for (let i = 0; i < 6; i++) {
      const t = ((f / FRAMES) + i / 6) % 1;
      const sx = 110 + t * 28 + Math.sin(t * 7.2 + i) * 3.5;
      const sy = 33 - t * 21;
      const sr = 3.8 + t * 6.2;
      if (sy > 13 && sx < 147) {
        oval(sx, sy, sr, sr * 0.76, (x, y) => {
          const d = Math.hypot((x - sx) / sr, (y - sy) / (sr * 0.76));
          if (d > 0.72 && bayer(x, y) > (1 - d) * 3.5) return 0;
          return pick(SMOKE, 0.94 - (y - sy) * 0.04 - t * 0.42, x, y, 0.55);
        });
      }
    }

    // Dappled background foliage bushes & cypress tree behind courtyard wall
    const drawBush = (cx, cy, rx, ry) => {
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const n = snoise(x * 0.22, y * 0.22);
        const lum = 0.52 - u * 0.25 - v * 0.34 + (n - 0.5) * 0.35;
        return pick(LEAF, lum, x, y, 0.55);
      });
    };
    drawBush(26, 63, 17, 19);
    drawBush(51 + leafSway, 56, 12, 22);
    drawBush(136, 67, 18, 16);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    main.set(baseBuf);

    // 1. Dynamic clouds, smoke & background cypress greenery
    drawSkyAndTrees(f);

    // Restore chimney cap silhouette right in front of lowest smoke puff
    rect(100, 33, 21, 5, (x, y) => pick(STONE, y <= 34 ? 0.86 : 0.24, x, y, 0.4));

    // 2. Arched brick kiln mouth with cozy flickering embers
    const emberPulse = Math.sin((f / 16) * Math.PI * 2) * 0.16;
    oval(105, 96, 11.2, 12.2, (x, y) => {
      if (y > 102) return 0;
      const d = Math.hypot((x - 105) / 11.2, (y - 97) / 12.2);
      if (d > 0.78) return pick(STONE, 0.45 - (x - 105) * 0.03, x, y, 0.35);
      const hot = clamp(1.0 - Math.hypot((x - 105) / 8, (y - 99) / 8) + emberPulse + (hash(x, y + (f >> 2)) - 0.5) * 0.16, 0.05, 0.99);
      return pick(EMBER, hot, x, y, 0.5);
    });

    // 3. Hero foreground unglazed terracotta pots & amphorae with cycling sun glints
    const gIdx = Math.floor(f / 12) % 4;
    drawPot(41, 142, 13.0, 28, true, gIdx === 0);
    drawPot(68, 138, 15.2, 32, false, gIdx === 1);
    drawPot(98, 144, 13.6, 28, true, gIdx === 2);
    drawPot(126, 140, 12.2, 24, false, gIdx === 3);

    // 4. Floating sunlit golden dust sparkles drifting across courtyard air
    for (let i = 0; i < 6; i++) {
      const k = (f + i * 8) % 48;
      if (k % 12 < 6) {
        const sx = Math.round(30 + i * 21 + Math.sin(k * 0.25 + i) * 4);
        const sy = Math.round(68 + (i % 3) * 18 + Math.cos(k * 0.2 + i) * 4);
        px(sx, sy, SUN_DOT);
        if (k % 12 === 2 || k % 12 === 3) {
          px(sx + 1, sy, SUN_DOT);
          px(sx, sy + 1, SUN_DOT);
        }
      }
    }

    // 5. Crisp dark rounded frame border around entire scenic card
    for (let y = 10; y <= 153; y++) {
      const row = y * N;
      for (let x = 10; x <= 153; x++) {
        if (!inCard(x, y)) main[row + x] = 0;
        else if (isBorder(x, y)) main[row + x] = K;
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_pottery_kiln_yard_hi;
},
function(){
const wooden_pull_snail_hi = (() => {
  // ひも引き木製カタツムリ　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_WOOD = rgb("#2b1714");
  const OUT_RED = rgb("#3a0e16");
  const OUT_BLUE = rgb("#13204a");
  const W = rgb("#fffef8");
  const INK = rgb("#1f1518");

  const BEECH = R(
    "#6d4224", "#8e5c36", "#b27d4e", "#cfa06e", "#e5be8c",
    "#f2d4a8", "#fbe7c6", "#fff4de"
  );
  const RIM = R("#64391c", "#8f5932", "#ba8150", "#dfb07e", "#f4d4aa");
  const RED = R("#590f1a", "#8a1824", "#b8242c", "#e03a38", "#f76152", "#ff907a", "#ffc2b0");
  const BRASS = R("#8e6416", "#c49628", "#e8c448", "#fff098");
  const BLUE = R("#14285c", "#1e428c", "#2c68c2", "#4c96e6", "#88c8f8", "#cceeff");
  const CHEEK = R("#e87b80", "#f79ea0");
  const DUST = R("#b8b8ca", "#dcdeea", "#f5f7fc");

  const RB_LIT = R("#e83f3f", "#ff8c2c", "#ffdf3f", "#4ac452", "#3596ee", "#8e5be0");
  const RB_HI = R("#ff7c72", "#ffba68", "#fff38e", "#8ee68a", "#7cc6ff", "#c49eff");
  const RB_SH = R("#a31e28", "#ba5214", "#bd9518", "#277d33", "#1b59a3", "#582e98");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = OUT_WOOD, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thick), y0 = Math.max(2, by0 - thick);
    const x1 = Math.min(N - 3, bx1 + thick), y1 = Math.min(N - 3, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          for (let k = 1; k <= thick; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
              main[i] = edge; break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function woodGrain(x, y, base) {
    const w = Math.sin(y * 0.34 + x * 0.06 + snoise(x * 0.06, y * 0.1) * 1.8) * 0.5 + 0.5;
    return clamp(base + (w - 0.5) * 0.14 + (hash(x, y) - 0.5) * 0.03, 0, 1);
  }

  function drawWheel(cx, cy, ang) {
    const r = 15.2;
    part(() => {
      oval(cx, cy, r, r, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 12.2) {
          const lit = (-0.5 * dx - 0.6 * dy) / r;
          return pick(RED, 0.32 + lit * 0.45, x, y, 0.45);
        }
        if (d < 5.2) {
          return pick(BRASS, 0.68 - (dx / 5.2) * 0.25 - (dy / 5.2) * 0.35, x, y, 0.35);
        }
        const z = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r)));
        const lit = 0.20 + 0.80 * Math.max(0, -0.45 * (dx / r) - 0.58 * (dy / r) + 0.55 * z);
        return pick(RED, lit, x, y, 0.45);
      });
      // Three rotating cream-brass spoke pegs showing rolling motion
      for (let s = 0; s < 3; s++) {
        const a = ang + (s * Math.PI * 2) / 3;
        const sx = cx + Math.cos(a) * 8.6;
        const sy = cy + Math.sin(a) * 8.6;
        oval(sx, sy, 2.0, 2.0, (x, y) => (y < sy ? BRASS[3] : BRASS[1]));
      }
      // Center pin highlight
      px(cx - 1, cy - 1, W);
    }, OUT_RED, 2);
  }

  // Precompute snail wooden body relative offsets by rendering body once at bob=0!
  function renderBodyAndShell(bob, shellRot, sway) {
    // 1. Rear wooden antennae behind head
    part(() => {
      seg(104, 67 + bob, 102 + sway * 0.6, 40 + bob, BEECH[3], 3.2);
      seg(113, 67 + bob, 121 + sway, 43 + bob, BEECH[4], 3.2);
      for (const [ax, ay] of [[102 + sway * 0.6, 36 + bob], [121 + sway, 39 + bob]]) {
        oval(ax, ay, 5.6, 5.6, (x, y) => {
          const u = (x - ax) / 5.6, v = (y - ay) / 5.6;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return pick(RED, 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.62 * z), x, y, 0.4);
        });
        px(ax - 2, ay - 2, W);
        px(ax - 1, ay - 2, W);
      }
    }, OUT_WOOD, 2);

    // 2. Sculpted natural beechwood snail base, tail & smiling head
    part(() => {
      poly([
        [20, 104 + bob], [33, 91 + bob], [90, 91 + bob], [102, 76 + bob],
        [119, 76 + bob], [121, 110 + bob], [111, 123 + bob], [30, 123 + bob], [20, 113 + bob]
      ], (x, y) => {
        const v = (y - (76 + bob)) / 47;
        const base = 0.78 - v * 0.56 + (x < 35 ? -0.10 : 0);
        return pick(BEECH, woodGrain(x, y, base), x, y, 0.5);
      });
      // Rounded spherical beechwood head
      const hx = 110, hy = 74 + bob;
      oval(hx, hy, 15.2, 14.2, (x, y) => {
        const u = (x - hx) / 15.2, v = (y - hy) / 14.2;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = 0.16 + 0.84 * Math.max(0, -0.44 * u - 0.56 * v + 0.60 * z);
        return pick(BEECH, woodGrain(x, y, lit), x, y, 0.5);
      });
      // Sweet button eye, rosy cheek & painted smile
      oval(115, 70 + bob, 3.2, 3.8, INK);
      px(114, 68 + bob, W); px(115, 68 + bob, W); px(114, 69 + bob, W);
      px(116, 72 + bob, W);
      oval(107, 77.5 + bob, 3.8, 2.4, (x, y) => Math.hypot((x - 107) / 3.8, (y - (77.5 + bob)) / 2.4) < 0.65 ? CHEEK[0] : CHEEK[1]);
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        const sx = 114 + t * 7.5;
        const sy = 79 + bob - Math.sin(t * Math.PI * 0.75) * 2.2;
        px(sx, sy, BEECH[0]);
        px(sx, sy + 1, BEECH[1]);
      }
      // Brass cord eyelet screw on chest
      oval(119, 101 + bob, 2.4, 2.8, (x, y) => y < 101 + bob ? BRASS[3] : BRASS[1]);
    }, OUT_WOOD, 2);

    // 3. Rotating rainbow spiral wooden shell (Archimedean 6-band lacquer!)
    const scx = 62, scy = 67 + bob, sR = 35.2;
    part(() => {
      oval(scx, scy, sR, sR, (x, y) => {
        const dx = x - scx, dy = y - scy;
        const r = Math.hypot(dx, dy);
        if (r > 30.2) {
          const lit = (-0.48 * dx - 0.58 * dy) / sR;
          return pick(RIM, woodGrain(x, y, 0.52 + lit * 0.45), x, y, 0.45);
        }
        if (r < 5.0) {
          return pick(BRASS, 0.72 - (dx / 5) * 0.25 - (dy / 5) * 0.35, x, y, 0.35);
        }
        const theta = Math.atan2(dy, dx) - shellRot;
        const spiralVal = (theta / (Math.PI * 2)) + r * 0.059;
        const wrapped = ((spiralVal % 1) + 1) % 1;
        const band = Math.floor(wrapped * 6) % 6;
        // Subtle groove line between painted spiral bands
        const seamDist = Math.min((wrapped * 6) % 1, 1 - ((wrapped * 6) % 1));
        if (seamDist < 0.055 && r > 6) return RB_SH[band];
        // Curved lacquer top-left sheen across spherical shell disc
        const lit = (-0.46 * dx - 0.58 * dy) / 31;
        if (lit > 0.56 && r > 9 && r < 27) return RB_HI[band];
        if (lit < -0.22) return RB_SH[band];
        return RB_LIT[band];
      });
      // Engraved wooden spiral groove line following turn cleanly
      const steps = 128;
      for (let i = 10; i < steps; i++) {
        const t = i / steps;
        const rr = 4.6 + t * 25.4;
        const a = shellRot - (rr * 0.059) * Math.PI * 2;
        px(scx + Math.cos(a) * rr, scy + Math.sin(a) * rr, RIM[0]);
      }
      // Glossy crescent toy-varnish specular highlight
      for (let i = 0; i < 18; i++) {
        const a = -2.55 + i * 0.075;
        px(scx + Math.cos(a) * 23, scy + Math.sin(a) * 23, W);
        px(scx + Math.cos(a) * 22, scy + Math.sin(a) * 22, W);
      }
    }, OUT_WOOD, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (f / FRAMES) * Math.PI * 2;
    const shellRot = ph * 2;
    const bob = Math.round(Math.sin(ph * 4) * 2.2);
    const sway = Math.sin(ph * 2) * 2.8;
    main.fill(0);

    // 1. Blue braided pull cord & glossy pull knob reaching right
    part(() => {
      const knotX = 118, knotY = 101 + bob;
      const knobX = 145, knobY = 93 + Math.round(Math.sin(ph * 2) * 4.5);
      const steps = 32;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const sx = knotX + (knobX - knotX) * t;
        const sag = Math.sin(t * Math.PI) * (7.5 + Math.sin(ph * 2 + 0.5) * 2.8);
        const sy = knotY + (knobY - knotY) * t + sag;
        px(sx, sy, i % 3 === 0 ? BLUE[4] : (i % 3 === 1 ? BLUE[2] : BLUE[3]));
        px(sx, sy + 1, i % 2 === 0 ? BLUE[1] : BLUE[2]);
        px(sx, sy + 2, BLUE[0]);
      }
      oval(knobX, knobY, 6.4, 6.4, (x, y) => {
        const u = (x - knobX) / 6.4, v = (y - knobY) / 6.4;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(BLUE, 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.62 * z), x, y, 0.4);
      });
      px(knobX - 2, knobY - 2, W);
    }, OUT_BLUE, 1);

    // 2. Tiny rolling dust puffs trailing gently behind rear wheel
    const puff = f % 16;
    if (puff < 12) {
      const pdx = Math.round(puff * 1.1);
      const pr = puff < 7 ? 4.4 : 2.8;
      oval(22 - pdx * 0.4, 127 - Math.floor(puff / 3), pr, pr * 0.82, (x, y) => {
        return y < 126 - Math.floor(puff / 3) ? DUST[2] : (puff < 7 ? DUST[1] : DUST[0]);
      });
    }

    // 3. Body, smiling head, swaying antennae & rotating rainbow spiral shell
    renderBodyAndShell(bob, shellRot, sway);

    // 4. Chunky glossy red rolling wheels (foreground)
    drawWheel(43, 128, shellRot);
    drawWheel(96, 128, shellRot);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pull_snail_hi;
},
function(){
const rowing_ergometer_pull_hi = (() => {
  // 室内ローイングマシン　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const fanMask = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT = rgb("#141624");
  const W = rgb("#ffffff");
  const SHADOW = rgb("#24293c");

  const FRAME = R("#141826", "#202638", "#2f384e", "#424e68", "#5b6a88", "#7888a8");
  const SILVER = R("#3e4658", "#616c84", "#8894ad", "#b2bed4", "#d6e0f0", "#f4f8ff");
  const BLADE = R("#111520", "#222b3e", "#3d4b66", "#647696", "#9db0cc", "#d4e0f2");
  const ACCENT = R("#123960", "#1c5a98", "#2a84d0", "#4db4f0", "#98dcff", "#d4f2ff");
  const LCD = R("#0e2932", "#1b505d", "#348a94", "#63e4d0", "#c6fff4");
  const SEAT = R("#11141e", "#202434", "#32384e", "#4a526d", "#66708f");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j) : fn;
      if (c) px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = OUT, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thick), y0 = Math.max(2, by0 - thick);
    const x1 = Math.min(N - 3, bx1 + thick), y1 = Math.min(N - 3, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          for (let k = 1; k <= thick; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
              main[i] = edge; break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const fcx = 39, fcy = 79, fR = 25.2;

  function buildBase() {
    main.fill(0);
    fanMask.fill(0);

    // Subtle crisp floor grounding line
    seg(22, 139, 144, 139, SHADOW, 2);

    // 1. Rear stabilizer pedestal & front arched fork legs
    part(() => {
      poly([[128, 91], [139, 91], [143, 130], [132, 130]], (x, y) => {
        const u = (x - 128) / 15;
        return pick(FRAME, 0.68 - u * 0.45 - (y - 91) * 0.005, x, y, 0.45);
      });
      rect(126, 130, 19, 7, (x, y) => pick(FRAME, y <= 131 ? 0.65 : 0.14, x, y, 0.35));

      // Front fork legs supporting flywheel + front caster wheel
      poly([[26, 130], [38, 93], [48, 93], [36, 130]], (x, y) => pick(FRAME, 0.66 - (x - 32) * 0.025, x, y, 0.45));
      poly([[52, 95], [64, 95], [73, 130], [61, 130]], (x, y) => pick(FRAME, 0.56 - (x - 58) * 0.02, x, y, 0.45));
      rect(22, 130, 56, 7, (x, y) => pick(FRAME, y <= 131 ? 0.62 : 0.14, x, y, 0.35));

      // Front caster wheel & rear stabilizer foot wheel
      oval(24, 134, 4.8, 4.8, (x, y) => pick(SILVER, 0.55 - (y - 134) * 0.08, x, y, 0.35));
      oval(66, 134, 4.2, 4.2, (x, y) => pick(SILVER, 0.45 - (y - 134) * 0.08, x, y, 0.35));
    }, OUT, 2);

    // 2. Long sloped monorail slide beam with brushed silver glide track
    part(() => {
      poly([[52, 79], [142, 86], [142, 98], [52, 91]], (x, y) => {
        const topY = 79 + (x - 52) * (7 / 90);
        const rel = y - topY;
        const grain = (hash(x, y) - 0.5) * 0.05;
        if (rel < 2.8) return pick(SILVER, 0.88 - rel * 0.12 + grain, x, y, 0.4);
        if (rel < 5.0) return pick(SILVER, 0.42 + grain, x, y, 0.4);
        return pick(FRAME, 0.52 - (rel - 5) * 0.06, x, y, 0.4);
      });
      // Footrest stretcher plate with cyan Velcro heel strap
      poly([[56, 79], [70, 79], [68, 100], [56, 96]], (x, y) => pick(FRAME, y <= 81 ? 0.72 : 0.28, x, y, 0.4));
      seg(59, 84, 66, 94, ACCENT[3], 2.6);
      seg(59, 83, 66, 93, ACCENT[4], 1.2);
    }, OUT, 2);

    // 3. Curved LCD monitor neck arm & outer bezel housing
    part(() => {
      poly([[45, 56], [56, 35], [63, 37], [52, 60]], (x, y) => pick(FRAME, 0.62 - (x - 48) * 0.03, x, y, 0.4));
      poly([[54, 24], [78, 26], [75, 49], [51, 47]], (x, y) => {
        const v = (y - 24) / 25;
        return pick(FRAME, 0.74 - v * 0.52, x, y, 0.4);
      });
    }, OUT, 2);

    // 4. Outer metallic flywheel bezel ring + damper lever + chain chute
    part(() => {
      // Damper air-intake lever tab (left bottom)
      rect(16, 84, 6, 10, (x, y) => pick(ACCENT, 0.74 - (x - 16) * 0.12 - (y - 84) * 0.05, x, y, 0.3));
      // Chain exit sprocket chute
      rect(56, 70, 10, 7, (x, y) => pick(FRAME, y === 70 ? 0.72 : 0.24, x, y, 0.3));
      oval(fcx, fcy, fR, fR, (x, y) => {
        const dx = x - fcx, dy = y - fcy;
        const r = Math.hypot(dx, dy);
        if (r > 20.8) {
          const lit = (-0.5 * dx - 0.6 * dy) / fR;
          return pick(SILVER, 0.48 + lit * 0.52 + (hash(x, y) - 0.5) * 0.05, x, y, 0.45);
        }
        fanMask[y * N + x] = 1;
        return BLADE[0];
      });
      // Glossy top-left arc highlight on steel flywheel bezel
      for (let i = 0; i < 16; i++) {
        const a = -2.55 + i * 0.085;
        px(fcx + Math.cos(a) * 23, fcy + Math.sin(a) * 23, W);
      }
    }, OUT, 2);
  }

  buildBase();
  const baseBuf = main.slice();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const t = f / FRAMES;
    const pull = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
    const fanAng = t * Math.PI * 2 * 3 + Math.sin(t * Math.PI * 2) * 1.1;

    main.set(baseBuf);

    // 1. Dynamic rotating silver fan blades inside flywheel mask
    for (let y = fcy - 21; y <= fcy + 21; y++) {
      const row = y * N;
      const dy = y - fcy;
      for (let x = fcx - 21; x <= fcx + 21; x++) {
        const i = row + x;
        if (!fanMask[i]) continue;
        const dx = x - fcx;
        const r = Math.hypot(dx, dy);
        if (r < 7.6) {
          // Brushed chrome center hub cap
          main[i] = pick(SILVER, 0.62 - (dx / 7.6) * 0.35 - (dy / 7.6) * 0.35, x, y, 0.35);
        } else {
          const a = Math.atan2(dy, dx) + fanAng;
          const b = Math.sin(a * 8) * 0.5 + 0.5;
          const lum = 0.12 + b * 0.72 + (dy < 0 ? 0.12 : -0.10);
          main[i] = pick(BLADE, lum, x, y, 0.45);
        }
      }
    }
    // 6 crisp static radial protective cage ribs drawn over spinning blades
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      seg(fcx + Math.cos(a) * 8, fcy + Math.sin(a) * 8, fcx + Math.cos(a) * 20.5, fcy + Math.sin(a) * 20.5, SILVER[3], 1.5);
    }
    main[(fcy - 2) * N + (fcx - 2)] = W;

    // 2. Dynamic backlit cyan LCD screen with pulsing pace bar chart
    poly([[56, 28], [73, 30], [71, 44], [54, 42]], (x, y) => {
      if (x >= 58 && x <= 69 && ((x - 58) % 3 === 0 || (x - 58) % 3 === 1)) {
        const colIdx = Math.floor((x - 58) / 3);
        const h = 2 + Math.floor(((pull + colIdx * 0.18) % 1) * 7);
        if (y >= 41 - h && y <= 41) return y === 41 - h ? LCD[4] : LCD[3];
      }
      if (y === 31) return LCD[3];
      return pick(LCD, 0.25 + (y - 28) * 0.02, x, y, 0.4);
    });

    // 3. Sliding gleam highlight racing along brushed monorail track
    const glX = Math.round(64 + pull * 68);
    const glY = Math.round(79 + (glX - 52) * (7 / 93));
    for (let k = -3; k <= 3; k++) {
      main[glY * N + glX + k] = W;
      main[(glY + 1) * N + glX + k] = SILVER[5];
    }

    // 4. Articulated steel drive chain pulling taut from sprocket to handle
    const seatX = 76 + pull * 46;
    const seatY = 79 + (seatX - 52) * (7 / 93);
    const handleX = 68 + pull * 60;
    const handleY = 63 + Math.round((1 - pull) * 4);
    const chainX0 = 60, chainY0 = 73;
    const clen = Math.max(1, Math.ceil(Math.hypot(handleX - chainX0, handleY - chainY0)));
    for (let i = 0; i <= clen; i++) {
      const cx = Math.round(chainX0 + (handleX - chainX0) * (i / clen));
      const cy = Math.round(chainY0 + (handleY - chainY0) * (i / clen));
      const litLink = ((i + Math.floor(pull * 18)) % 4) < 2;
      main[cy * N + cx] = litLink ? SILVER[5] : SILVER[2];
      main[(cy + 1) * N + cx] = litLink ? SILVER[2] : SILVER[0];
      main[(cy + 2) * N + cx] = OUT;
    }

    // 5. Sliding ergonomic padded seat & under-rail roller carriage
    part(() => {
      rect(Math.round(seatX - 10), Math.round(seatY - 2), 20, 12, (x, y) => pick(FRAME, y <= seatY ? 0.6 : 0.24, x, y, 0.35));
      for (const wx of [-6, 6]) {
        oval(seatX + wx, seatY + 7, 3.0, 3.0, (x, y) => y < seatY + 7 ? SILVER[4] : SILVER[1]);
      }
      poly([
        [seatX - 15, seatY - 10], [seatX + 15, seatY - 10],
        [seatX + 12, seatY - 2], [seatX - 12, seatY - 2]
      ], (x, y) => {
        const v = (y - (seatY - 10)) / 8;
        const u = (x - seatX) / 15;
        return pick(SEAT, 0.78 - v * 0.56 - u * 0.14, x, y, 0.45);
      });
    }, OUT, 2);

    // 6. Sporty ergonomic T-handle yoke & cyan padded grip bar
    part(() => {
      seg(handleX, handleY, handleX + 5, handleY - 5, SILVER[4], 2);
      seg(handleX, handleY, handleX + 5, handleY + 5, SILVER[2], 2);
      rect(Math.round(handleX + 3), Math.round(handleY - 11), 7, 22, (x, y) => {
        const u = (x - (handleX + 3)) / 6;
        const v = (y - (handleY - 11)) / 21;
        return pick(ACCENT, 0.85 - u * 0.58 - v * 0.22, x, y, 0.4);
      });
      // Grip knurl stripes
      for (let gy = Math.round(handleY - 8); gy <= Math.round(handleY + 8); gy += 4) {
        seg(handleX + 4, gy, handleX + 8, gy, ACCENT[1], 1);
      }
    }, OUT, 2);

    // Subtle cool breeze motion ticks beside flywheel during vigorous pull
    if (pull > 0.22 && pull < 0.80) {
      seg(12, 62, 15, 60, ACCENT[4], 1.5);
      seg(11, 70, 14, 70, SILVER[4], 1.5);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rowing_ergometer_pull_hi;
},
function(){
const dutch_wooden_clogs_hi = (() => {
  // チューリップ模様のオランダ木靴　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_CLOG = rgb("#331b10");
  const W = rgb("#fffef8");
  const SHADOW = rgb("#351b0e");

  const YELLOW = R(
    "#734109", "#985b0d", "#bc7a14", "#dc9e1a", "#f2c12a",
    "#ffda4a", "#ffeb78", "#fff6b0"
  );
  const WOOD_IN = R("#2d150a", "#4a2512", "#6c391c", "#92542b", "#ba7742");
  const TULIP_R = R("#66101c", "#9b1a26", "#cd2d30", "#f04c42", "#ff846e");
  const TULIP_G = R("#143f1e", "#22662e", "#37903c", "#5ec052", "#94e478");
  const SPARK = R("#c48f1c", "#f5cf48", "#fff6b4");

  // Classic klomp wooden clog polygon in local coords (heel left -46, upturned toe right +48)
  const OUTER_POLY = [
    [-46, -26], [-23, -29], [-7, -21], [10, -10], [28, -8], [43, -15], [48, -11],
    [43, 3], [28, 15], [6, 20], [-30, 20], [-43, 12], [-48, -4]
  ];
  const OPEN_POLY = [
    [-40, -24], [-20, -25.5], [-10, -17], [-27, -13], [-41, -17]
  ];

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) {
        inside = !inside;
      }
    }
    return inside;
  }

  function shadeClogLocal(lx, ly, darkBack, sx, sy) {
    // 1. Hollow carved dark wood foot opening
    if (pointInPoly(lx, ly, OPEN_POLY)) {
      const v = clamp((ly + 25.5) / 13, 0, 1);
      return pick(WOOD_IN, 0.14 + v * 0.68, sx, sy, 0.45);
    }

    // 2. Folk-art hand-painted Dutch tulip motif on the vamp!
    // Graceful curved emerald stem
    const stemX = 12 - (ly + 3) * 0.16 + Math.sin(ly * 0.18) * 1.1;
    if (Math.abs(lx - stemX) < 1.9 && ly >= -5 && ly <= 11.5) {
      return lx < stemX ? TULIP_G[3] : TULIP_G[1];
    }
    // Twin curved emerald leaves cradling stem
    const llx = (lx - 3.5) * 0.72 + (ly - 5.5) * 0.42;
    const lly = (ly - 5.5) * 0.9 - (lx - 3.5) * 0.35;
    if (Math.hypot(llx, lly * 1.55) < 5.0 && ly > 0.2) {
      return lly < 0 ? TULIP_G[4] : TULIP_G[2];
    }
    const rlx = (lx - 20.5) * 0.72 - (ly - 5.2) * 0.42;
    const rly = (ly - 5.2) * 0.9 + (lx - 20.5) * 0.35;
    if (Math.hypot(rlx, rly * 1.55) < 4.9 && ly > 0) {
      return rly < 0 ? TULIP_G[3] : TULIP_G[0];
    }
    // Vivid red 3-petal tulip blossom
    const fx = (lx - 12.2) * 0.80;
    const fy = (ly + 4.2) * 0.84;
    if (Math.hypot(fx, fy) < 6.4) {
      // Classic notched tulip crown petals at top
      const notch1 = ly < -7.5 && Math.abs(lx - 9.0) < 1.7;
      const notch2 = ly < -7.5 && Math.abs(lx - 15.2) < 1.7;
      if (!notch1 && !notch2) {
        const petalRib = Math.abs(lx - 12.2) < 1.1 && ly < -1 ? 0.14 : 0;
        const lit = 0.56 - (fx / 8) * 0.22 - (fy / 8) * 0.26 + petalRib;
        return pick(TULIP_R, lit, sx, sy, 0.4);
      }
    }
    // Tiny folk-art decorative crimson dot trim curving under ankle rim
    if (ly > -12.5 && ly < -9.5 && lx > -38 && lx < -10) {
      const m = ((Math.round(lx) + 40) % 7);
      if (m === 1 || m === 2) return TULIP_R[2];
      if (m === 3) return TULIP_G[2];
    }

    // 3. Carved flat sole bevel & glossy yellow lacquer wood shading
    const faintGrain = Math.sin(ly * 0.55 + lx * 0.08) * 0.04;
    const micro = (hash(Math.round(lx), Math.round(ly)) - 0.5) * 0.03;
    let base = 0.62;
    if (ly > 13.5) base = darkBack ? 0.14 : 0.26;
    else if (ly > 7.5) base = darkBack ? 0.28 : 0.42;
    else if (ly < -13 || (lx > 26 && ly < -4)) base = darkBack ? 0.58 : 0.86;
    else if (ly < -4 || (lx > 16 && ly < 1)) base = darkBack ? 0.48 : 0.76;
    else if (darkBack) base = 0.36;

    // Bright glossy curved lacquer streak across instep & upturned toe tip
    const onGloss = (Math.abs((ly + 6.5) + (lx - 26) * 0.28) < 1.5 && lx > 18 && lx < 39) ||
                    (Math.abs(ly + 11) < 1.1 && lx > -34 && lx < -19);
    if (onGloss && !darkBack) return W;

    return pick(YELLOW, base + faintGrain + micro, sx, sy, 0.45);
  }

  // Precompute local clog color grids once at init for fast rotation!
  const LW = 104, LH = 56, LOX = 52, LOY = 32;
  const frontBuf = new Uint32Array(LW * LH);
  const backBuf = new Uint32Array(LW * LH);
  for (let ly = -30; ly <= 22; ly++) {
    const row = (ly + LOY) * LW;
    for (let lx = -49; lx <= 49; lx++) {
      if (!pointInPoly(lx, ly, OUTER_POLY)) continue;
      frontBuf[row + (lx + LOX)] = shadeClogLocal(lx, ly, false, lx + 82, ly + 82);
      backBuf[row + (lx + LOX)] = shadeClogLocal(lx, ly, true, lx + 82, ly + 82);
    }
  }

  function drawClog(pivX, pivY, ang, flipX, darkBack) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const src = darkBack ? backBuf : frontBuf;
    let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
    const loX = Math.max(5, Math.floor(pivX - 58)), hiX = Math.min(N - 6, Math.ceil(pivX + 58));
    const loY = Math.max(5, Math.floor(pivY - 40)), hiY = Math.min(N - 6, Math.ceil(pivY + 34));

    for (let y = loY; y <= hiY; y++) {
      const dy = y - pivY;
      const dySa = dy * sa, dyCa = dy * ca;
      for (let x = loX; x <= hiX; x++) {
        const dx = x - pivX;
        const rx = dx * ca + dySa;
        const lyi = Math.round(-dx * sa + dyCa) + LOY;
        if (lyi < 0 || lyi >= LH) continue;
        const lxi = Math.round(flipX ? -rx : rx) + LOX;
        if (lxi < 0 || lxi >= LW) continue;
        const c = src[lyi * LW + lxi];
        if (!c) continue;
        temp[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
    if (bx1 < bx0) return;
    for (let y = Math.max(3, by0 - 2); y <= Math.min(N - 4, by1 + 2); y++) {
      const row = y * N;
      for (let x = Math.max(3, bx0 - 2); x <= Math.min(N - 4, bx1 + 2); x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
            temp[i - 2] || temp[i + 2] || temp[i - 2 * N] || temp[i + 2 * N]) {
          main[i] = OUT_CLOG;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function tickLine(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      if (x >= 4 && x <= N - 5 && y >= 4 && y <= N - 5) {
        main[y * N + x] = c;
        if (x + 1 <= N - 5) main[y * N + x + 1] = c;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (f / FRAMES) * Math.PI * 2;
    const bounceL = Math.max(0, Math.sin(ph));
    const bounceR = Math.max(0, Math.sin(ph + Math.PI));
    main.fill(0);

    // Subtle dark wood floor shadow beneath pair
    for (let y = 136; y <= 145; y++) {
      const v = (y - 140.5) / 4.5;
      const hw = 40 * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        main[y * N + x] = SHADOW;
      }
    }

    const xL = 70 - Math.round(Math.cos(ph) * 2.5);
    const yL = 68 - Math.round(bounceL * 14);
    const angL = -0.14 + Math.sin(ph) * 0.20;

    const xR = 94 + Math.round(Math.cos(ph) * 2.5);
    const yR = 112 - Math.round(bounceR * 14);
    const angR = 0.08 - Math.sin(ph) * 0.20;

    // Clatter tap impact sparks when a clog hits the floor!
    if (bounceL < 0.16) {
      tickLine(32, 86, 26, 81, SPARK[1]);
      tickLine(108, 86, 114, 81, SPARK[2]);
    }
    if (bounceR < 0.16) {
      tickLine(46, 134, 38, 129, SPARK[1]);
      tickLine(136, 134, 144, 129, SPARK[2]);
    }

    // Back-left Dutch clog (facing left)
    drawClog(xL, yL, angL, true, true);

    // Playful apex motion arc ticks beside hopping upper clog
    if (bounceL > 0.68) {
      tickLine(22, 34, 29, 28, SPARK[2]);
      tickLine(116, 30, 123, 25, SPARK[1]);
    }

    // Front-right hero Dutch clog (facing right with crisp tulip motif!)
    drawClog(xR, yR, angR, false, false);

    if (bounceR > 0.62) {
      tickLine(138, 92, 145, 86, SPARK[2]);
      tickLine(144, 98, 149, 96, SPARK[1]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dutch_wooden_clogs_hi;
},
function(){
const rooibos_red_glass_hi = (() => {
  // ルビー琥珀のルイボス茶杯　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_GLASS = rgb("#261a28");
  const W = rgb("#ffffff");

  const GLASS = R("#38425c", "#586684", "#7e90b0", "#aac0dc", "#d2e2f4", "#edf6ff", "#ffffff");
  const TEA = R(
    "#3d0912", "#5e1118", "#82181c", "#a8241e", "#cb3820",
    "#e65c24", "#f78a32", "#ffbc58", "#ffdf8c", "#fff2c2"
  );
  const TWIG = R("#32110c", "#592014", "#84361d", "#ad4f28");
  const STEAM = R("#94a2be", "#cfdcee", "#eaf2fc", "#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = OUT_GLASS, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thick), y0 = Math.max(2, by0 - thick);
    const x1 = Math.min(N - 3, bx1 + thick), y1 = Math.min(N - 3, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          for (let k = 1; k <= thick; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
              main[i] = edge; break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const mcx = 72;

  function buildBase() {
    main.fill(0);

    // 1. Curved heat-resistant clear glass C-handle (right side)
    part(() => {
      const hx = 104, hy = 99;
      for (let y = 66; y <= 130; y++) {
        for (let x = 104; x <= 138; x++) {
          const dx = (x - hx) / 28;
          const dy = (y - hy) / 26;
          const d = Math.hypot(dx, dy);
          if (d >= 0.62 && d <= 1.0 && x >= 104) {
            if (d > 0.87 && y < 108) px(x, y, GLASS[5]);
            else if (d < 0.72) px(x, y, GLASS[0]);
            else if (y > 114) px(x, y, GLASS[2]);
            else px(x, y, pick(GLASS, 0.56 - (dx - 0.8) * 0.6, x, y, 0.45));
          }
        }
      }
      // Curved bright white reflection along outer handle arc
      for (let i = 0; i < 18; i++) {
        const a = -0.95 + i * 0.085;
        px(hx + Math.cos(a) * 24.5, hy + Math.sin(a) * 22.8, W);
        px(hx + Math.cos(a) * 23.5, hy + Math.sin(a) * 21.8, GLASS[5]);
      }
    }, OUT_GLASS, 2);

    // 2. Clear cylindrical glass mug body + thick refractive crystal base + glowing ruby tea
    part(() => {
      for (let y = 58; y <= 145; y++) {
        const t = (y - 58) / 87;
        const hw = t < 0.78 ? 38.5 - t * 3.4 : 35.8 - Math.pow((t - 0.78) / 0.22, 1.8) * 8.6;
        const xL = Math.round(mcx - hw), xR = Math.round(mcx + hw);
        for (let x = xL; x <= xR; x++) {
          const u = (x - mcx) / hw;
          // Thick solid clear crystal bottom slab catching warm amber caustics!
          if (y >= 132) {
            if (y === 132 || y === 144) px(x, y, GLASS[1]);
            else if (Math.abs(u) < 0.62) {
              const caustic = Math.exp(-Math.pow(u * 1.9, 2)) * (1 - (y - 133) / 14);
              px(x, y, pick(TEA, 0.35 + caustic * 0.48, x, y, 0.45));
            } else {
              px(x, y, pick(GLASS, u < -0.68 ? 0.85 : 0.32, x, y, 0.4));
            }
            continue;
          }
          // Glass outer wall thickness
          if (x <= xL + 3 || x >= xR - 3) {
            const left = x <= xL + 3;
            px(x, y, pick(GLASS, left ? (x === xL + 1 ? 0.92 : 0.68) : (x === xR ? 0.14 : 0.42), x, y, 0.4));
            continue;
          }
          // Upper clear glass air band above liquid surface
          if (y < 71) {
            px(x, y, pick(GLASS, u < -0.45 ? 0.82 : (u > 0.5 ? 0.38 : 0.58), x, y, 0.45));
            continue;
          }
          // Luminous glowing ruby-amber South African rooibos liquid!
          const lt = (y - 71) / 61;
          const core = Math.exp(-Math.pow((u + 0.14) * 1.85, 2) - Math.pow((lt - 0.42) * 2.1, 2));
          const bounceR = (u > 0.68 && lt > 0.18 && lt < 0.82) ? (u - 0.68) * 1.4 : 0;
          const base = 0.24 + (1 - lt) * 0.26 + core * 0.54 + bounceR - Math.pow(Math.abs(u), 2.5) * 0.28;
          px(x, y, pick(TEA, base, x, y, 0.6));
        }
      }

      // Delicate settled rooibos needle twigs resting softly at glass floor
      for (const [x0, y0, x1, y1, c] of [
        [48, 128, 62, 125, TWIG[0]], [54, 129, 60, 122, TWIG[2]],
        [75, 130, 91, 125, TWIG[0]], [81, 127, 89, 130, TWIG[1]],
        [63, 129, 73, 127, TWIG[2]]
      ]) seg(x0, y0, x1, y1, c, 1.5);

      // Vertical borosilicate glass specular highlights down left curve
      seg(41, 76, 43, 129, W, 2.2);
      seg(48, 82, 50, 118, GLASS[5], 1.6);
      // Right soft internal sheen ribbon
      seg(101, 76, 100, 126, GLASS[4], 1.2);
      // Open elliptical top glass rim lip (smooth continuous 2px arc)
      for (let i = 0; i < 260; i++) {
        const a = (i / 260) * Math.PI * 2;
        const rx = Math.round(mcx + Math.cos(a) * 38.2);
        const ry = Math.round(59.5 + Math.sin(a) * 8.6);
        const sa = Math.sin(a);
        px(rx, ry, sa > 0.15 ? GLASS[5] : GLASS[3]);
        px(rx, ry - 1, sa < -0.15 ? GLASS[2] : (sa > 0.35 ? W : GLASS[4]));
      }
      seg(48, 145, 96, 145, GLASS[0], 1.5);
    }, OUT_GLASS, 2);
  }

  buildBase();
  const baseBuf = main.slice();

  function steamWisp(bx, by, h, f, seed) {
    const ph = (f / FRAMES) * Math.PI * 2;
    const pts = [];
    for (let k = 0; k < h; k++) {
      const m = (k - Math.floor(f * 0.9) + seed * 11 + 96) % 24;
      if (m >= 16) continue;
      const sway = Math.sin(k * 0.16 - ph + seed * 2.0) * (4.2 + k * 0.11);
      const wide = k < h - 10 ? 2 : 1;
      pts.push([Math.round(bx + sway), by - k, wide]);
    }
    // Soft pale slate outer rim so white steam reads on light & dark backdrops
    for (const [x, y, w] of pts) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= w; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx > 6 && ny > 6 && nx < N - 7 && !main[ny * N + nx]) main[ny * N + nx] = STEAM[0];
      }
    }
    for (const [x, y, w] of pts) {
      for (let dx = 0; dx < w; dx++) {
        main[y * N + x + dx] = dx === 0 ? W : STEAM[2];
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (f / FRAMES) * Math.PI * 2;
    const ripple = Math.sin(ph * 2);
    main.set(baseBuf);

    // 1. Dynamic shimmering ruby-amber tea meniscus ellipse
    oval(mcx, 71.5, 33.8, 8.0, (x, y) => {
      const dx = (x - mcx) / 33.8, dy = (y - 71.5) / 8.0;
      const sh = Math.sin(x * 0.22 + ph * 2) * 0.12;
      let lum = 0.72 - dy * 0.16 - dx * 0.14 + sh;
      if (dy < -0.62) lum = 0.94;
      if (Math.hypot(dx * 1.1, dy * 1.1) < 0.78 && Math.abs(Math.sin(Math.hypot(dx * 5, dy * 5) - ph * 2)) > 0.85) {
        lum += 0.14;
      }
      return pick(TEA, lum, x, y, 0.5);
    });

    // 2. Swaying floating rooibos needle twig on tea surface
    const tx = mcx + ripple * 2.4, ty = 71.5;
    seg(tx - 13, ty + 2.5, tx + 11, ty - 2.5, TWIG[0], 2);
    seg(tx - 12, ty + 2, tx + 10, ty - 3, TWIG[2], 1);
    seg(tx - 5, ty, tx - 9, ty - 5, TWIG[1], 1.5);
    seg(tx + 3, ty, tx + 8, ty + 3, TWIG[3], 1.5);

    // Crisp rim gleam sparkle pulse
    if ((f % 24) < 12) {
      for (let k = -2; k <= 2; k++) {
        main[69 * N + 56 + k] = Math.abs(k) < 2 ? W : TEA[9];
        main[(69 + k) * N + 56] = Math.abs(k) < 2 ? W : TEA[9];
      }
    }

    // 3. Three silky curling opaque white steam wisps rising gracefully
    steamWisp(53, 50, 32, f, 0);
    steamWisp(72, 47, 34, f, 1);
    steamWisp(91, 50, 29, f, 2);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rooibos_red_glass_hi;
},
function(){
const amber_insect_pendant_hi = (() => {
  // 琥珀と羽虫の雫ペンダント　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_AMBER = rgb("#2e140a");
  const OUT_SILVER = rgb("#32384c");
  const W = rgb("#ffffff");

  const AMBER = R(
    "#3d1305", "#602008", "#88340b", "#b24c10", "#d66b16",
    "#f08f1f", "#ffb634", "#ffd25c", "#ffea8f", "#fff7c8"
  );
  const SILVER = R("#384056", "#5b6682", "#8694b0", "#b2c0d8", "#dce6f5", "#f6faff", "#ffffff");
  const INSECT = R("#210d05", "#3d180a", "#5f2812", "#883e1c");
  const WING = R("#c97e1c", "#eaa938", "#ffdb70", "#fff4b0");
  const BUBBLE = rgb("#fffbe0");

  // Precompute teardrop half-width table for ly = 0..104 (local coords below bail tip)
  const dropTop = 32, dropH = 102;
  const hwTable = new Float32Array(dropH + 1);
  for (let i = 0; i <= dropH; i++) {
    const t = i / dropH;
    const base = Math.pow(t, 0.62);
    const round = t > 0.64 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.64) / 0.36, 2))) : 1;
    hwTable[i] = 40.5 * base * round;
  }

  // Wing polygon helper for fossilized ancient winged insect inside amber
  const wingL = [[-3, -4], [-22, -16], [-26, -7], [-18, -1], [-4, 1]];
  const wingR = [[3, -4], [21, -17], [25, -8], [17, -1], [4, 1]];
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) {
        ins = !ins;
      }
    }
    return ins;
  }

  function shadeInsect(lx, ly, sx, sy) {
    const ix = lx;
    const iy = ly - 92; // insect centered in amber heart!
    if (Math.abs(ix) > 27 || Math.abs(iy) > 20) return 0;

    // 1. Segmented dark-umber body (head, thorax, elongated tapered abdomen)
    if (iy >= -9 && iy <= 17) {
      const ox = iy * 0.12;
      let w = 0;
      if (iy < -4) w = 2.6 - Math.abs(iy + 6.5) * 0.35; // tiny head
      else if (iy < 3) w = 4.2 - Math.abs(iy + 0.5) * 0.25; // plump thorax
      else w = 3.2 * (1 - Math.pow((iy - 3) / 14.5, 1.8)); // tapered abdomen
      if (Math.abs(ix - ox) <= w) {
        const seg = (iy > 3 && Math.round(iy) % 3 === 0);
        if (seg) return INSECT[3];
        return (ix - ox < -0.6) ? INSECT[2] : (ix - ox > w * 0.5 ? INSECT[0] : INSECT[1]);
      }
    }

    // 2. Delicate outstretched gossamer wings with fine dark-amber veins!
    if (inPoly(ix, iy, wingL) || inPoly(ix, iy, wingR)) {
      const ax = Math.abs(ix);
      // Radial wing veins fanning outward from thorax
      const ang = Math.atan2(iy + 2, ax - 3);
      const vein = Math.abs(Math.sin(ang * 5.8)) < 0.14 || (iy < -13 && ax > 14);
      if (vein) return INSECT[2];
      // Outer leading-edge darker margin
      const distEdge = Math.hypot(ax - 12, iy + 6);
      if (distEdge > 11.5) return WING[0];
      return pick(WING, 0.55 - (iy + 10) * 0.03 + (ax < 14 ? 0.18 : 0), sx, sy, 0.4);
    }

    // 3. Slender jointed fossil legs + delicate antennae
    const legs = [
      [[-2, -8], [-6, -13], [-9, -15]],
      [[2, -8], [6, -13], [9, -15]],
      [[-3, -2], [-12, -5], [-16, -2]],
      [[3, -2], [12, -5], [16, -2]],
      [[-3, 1], [-12, 5], [-16, 10]],
      [[3, 1], [12, 5], [16, 10]],
      [[-2, 4], [-10, 11], [-13, 18]],
      [[2, 4], [10, 11], [13, 18]]
    ];
    for (const polyPts of legs) {
      for (let i = 1; i < polyPts.length; i++) {
        const [x0, y0] = polyPts[i - 1], [x1, y1] = polyPts[i];
        const dx = x1 - x0, dy = y1 - y0;
        const l2 = dx * dx + dy * dy;
        const t = clamp(((ix - x0) * dx + (iy - y0) * dy) / l2, 0, 1);
        const dist = Math.hypot(ix - (x0 + dx * t), iy - (y0 + dy * t));
        if (dist < 0.95) return INSECT[1];
      }
    }
    return 0;
  }

  function putSparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) === r ? AMBER[8] : W;
      if (x + k > 4 && x + k < N - 5) main[y * N + x + k] = c;
      if (y + k > 4 && y + k < N - 5) main[(y + k) * N + x] = c;
    }
    if (r >= 3) {
      main[(y - 1) * N + (x - 1)] = W;
      main[(y - 1) * N + (x + 1)] = W;
      main[(y + 1) * N + (x - 1)] = W;
      main[(y + 1) * N + (x + 1)] = W;
    }
  }

  const bubbles = [[19, 76, 2.2], [-18, 112, 1.8], [11, 119, 1.4], [-13, 66, 1.2]];

  // Precompute local teardrop mask, base shading, insect & bubbles for fast per-frame rotation!
  const LW = 84, LH = dropH + 1;
  const LOX = 42; // local x = ix - LOX
  const localFixed = new Uint32Array(LW * LH);
  const localBaseLum = new Float32Array(LW * LH);
  const localActive = new Uint8Array(LW * LH);
  for (let rowT = 0; rowT <= dropH; rowT++) {
    const ly = dropTop + rowT;
    const hw = hwTable[rowT];
    if (hw < 0.5) continue;
    const t = rowT / dropH;
    const maxLx = Math.floor(hw);
    for (let lx = -maxLx; lx <= maxLx; lx++) {
      const idx = rowT * LW + (lx + LOX);
      localActive[idx] = 1;
      const u = lx / hw;
      const edge = Math.min(1 - Math.abs(u), Math.min(t * 2.5, (1 - t) * 3.0));
      const resin = snoise(lx * 0.08 + 3, ly * 0.08 - 2) * 0.08;
      const heartHalo = Math.exp(-Math.pow(lx / 22, 2) - Math.pow((ly - 92) / 22, 2));
      let lum = 0.25 + edge * 0.52 - u * 0.16 - (t - 0.5) * 0.16 + resin + heartHalo * 0.22;
      if (edge < 0.12) lum = (u < 0 && t < 0.6) ? 0.54 : 0.08;
      localBaseLum[idx] = lum;

      let fixed = 0;
      if (ly >= 72 && ly <= 112 && Math.abs(lx) <= 27) {
        fixed = shadeInsect(lx, ly, lx + 82, ly + 16);
      }
      if (!fixed) {
        for (const [bx, by, br] of bubbles) {
          const bd = Math.hypot(lx - bx, ly - by);
          if (bd <= br) {
            fixed = (lx < bx && ly < by) || bd < br * 0.55 ? BUBBLE : AMBER[3];
            break;
          }
        }
      }
      if (!fixed && u > -0.78 && u < -0.44 && t > 0.30 && t < 0.62 && Math.abs(u + 0.60) < 0.09) {
        fixed = t < 0.46 ? W : AMBER[9];
      }
      localFixed[idx] = fixed;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (f / FRAMES) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.13;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = 82, pivY = 16;
    const luster = Math.sin(ph * 2) * 20;

    main.fill(0);

    // 1. Teardrop translucent honey-amber cabochon & fossilized winged insect
    let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
    for (let y = 42; y <= 152; y++) {
      const dy = y - pivY;
      const dySa = dy * sa, dyCa = dy * ca;
      for (let x = 22; x <= 142; x++) {
        const dx = x - pivX;
        const lxF = dx * ca + dySa;
        const lyF = -dx * sa + dyCa;
        const rowT = Math.round(lyF - dropTop);
        if (rowT < 0 || rowT > dropH) continue;
        const lxi = Math.round(lxF) + LOX;
        if (lxi < 0 || lxi >= LW) continue;
        const li = rowT * LW + lxi;
        if (!localActive[li]) continue;

        let col = localFixed[li];
        if (!col) {
          const dWave = (lxF + (lyF - 84) * 0.65 - luster) / 13;
          const wave = Math.abs(dWave) < 2.2 ? Math.exp(-dWave * dWave) * 0.26 : 0;
          const lum = clamp(localBaseLum[li] + wave, 0, 0.9999);
          const bi = Math.floor(lum * AMBER.length + (bayer(x, y) - 0.5) * 0.5);
          col = AMBER[clamp(bi, 0, AMBER.length - 1)];
        }
        temp[y * N + x] = col;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
    if (bx1 >= bx0) {
      for (let y = Math.max(4, by0 - 2); y <= Math.min(N - 5, by1 + 2); y++) {
        const row = y * N;
        for (let x = Math.max(4, bx0 - 2); x <= Math.min(N - 5, bx1 + 2); x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
              temp[i - 2] || temp[i + 2] || temp[i - 2 * N] || temp[i + 2 * N]) {
            main[i] = OUT_AMBER;
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }

    // 2. Ornate sterling silver teardrop bail cap & hanging eyelet loop
    bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    for (let y = 10; y <= 52; y++) {
      const dy = y - pivY;
      const dySa = dy * sa, dyCa = dy * ca;
      for (let x = 60; x <= 104; x++) {
        const dx = x - pivX;
        const lx = dx * ca + dySa;
        const ly = -dx * sa + dyCa;
        let hit = false, col = 0;
        const ringD = Math.hypot(lx, ly - 6);
        if (ringD >= 4.2 && ringD <= 7.8) {
          hit = true;
          const lit = 0.65 - (lx / 8) * 0.35 - ((ly - 6) / 8) * 0.35;
          col = pick(SILVER, lit, x, y, 0.4);
        }
        if (!hit && ly >= 13 && ly <= 35) {
          const t = (ly - 13) / 22;
          const capW = t < 0.32 ? 5.2 : 5.2 + Math.pow((t - 0.32) / 0.68, 1.1) * 10.6;
          if (Math.abs(lx) <= capW) {
            hit = true;
            const u = lx / capW;
            const scroll = Math.abs(ly - 27) < 1.2 ? 0.14 : 0;
            const cyl = Math.cos((u + 0.28) * 1.45);
            col = pick(SILVER, 0.16 + cyl * 0.80 + scroll, x, y, 0.4);
          }
        }
        if (!hit && ly >= 33 && ly <= 42) {
          const pCurve = Math.abs(Math.abs(lx) - (13.5 + (ly - 33) * 0.45));
          if (pCurve < 1.8) {
            hit = true;
            col = lx < 0 ? SILVER[5] : SILVER[1];
          }
        }
        if (hit) {
          temp[y * N + x] = col;
          if (x < bx0) bx0 = x;
          if (x > bx1) bx1 = x;
          if (y < by0) by0 = y;
          if (y > by1) by1 = y;
        }
      }
    }
    if (bx1 >= bx0) {
      for (let y = Math.max(4, by0 - 2); y <= Math.min(N - 5, by1 + 2); y++) {
        const row = y * N;
        for (let x = Math.max(4, bx0 - 2); x <= Math.min(N - 5, bx1 + 2); x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = OUT_SILVER;
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }

    // 3. Delicate golden star sparkles winking across amber cabochon & silver bail
    const toScr = (lx, ly) => [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    const s1 = [0, 2, 4, 5, 4, 2, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (s1) { const p = toScr(-22, 66); putSparkle(p[0], p[1], s1); }
    const s2 = [0, 0, 2, 4, 2, 0, 0, 0][Math.floor(((f + 26) % 48) / 6)];
    if (s2) { const p = toScr(26, 108); putSparkle(p[0], p[1], s2); }
    const s3 = [0, 1, 2, 3, 1, 0, 0, 0][Math.floor(((f + 38) % 48) / 6)];
    if (s3) { const p = toScr(-5, 22); putSparkle(p[0], p[1], s3); }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_insect_pendant_hi;
},
function(){
const azurite_deep_mineral_hi = (() => {
  // 群青結晶の藍銅鉱原石　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const sheenTag = new Uint8Array(N * N); // 1=lit sweep1, 2=lit sweep2, 3=shadow glint
  const tagTemp = new Uint8Array(N * N);
  let cur = main, curTag = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT = rgb("#100f22");
  const W = rgb("#ffffff");

  const ROCK = R("#20202e", "#343547", "#4d4f64", "#686b82", "#8589a2", "#a5aac2", "#c4c9dc");
  const MALACHITE = R("#0e3c24", "#1b6438", "#2d924e", "#4ec46a", "#8fe69a");
  const AZURITE = R(
    "#080b2a", "#0e174e", "#14267a", "#1b39a8", "#2452d4",
    "#3672f2", "#5a9cff", "#8fc2ff", "#c4e4ff", "#ebf6ff"
  );

  function px(x, y, c, tag = curTag) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    cur[i] = c;
    if (cur === temp) tagTemp[i] = tag;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn, tag = curTag) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c, tag);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1, tag = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c, tag);
      if (w > 1) px(x + 1, y, c, tag);
    }
  }
  function part(draw, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thick), y0 = Math.max(2, by0 - thick);
    const x1 = Math.min(N - 3, bx1 + thick), y1 = Math.min(N - 3, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) {
          main[i] = temp[i];
          sheenTag[i] = tagTemp[i];
          continue;
        }
        if (edge) {
          for (let k = 1; k <= thick; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
              main[i] = edge; break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      tagTemp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
  }

  function crystal(ptsLeft, ptsRight, ridgeTop, ridgeBot, tagId) {
    const h = Math.max(1, ridgeBot[1] - ridgeTop[1]);
    // Sunlit left prismatic facet
    poly([...ptsLeft, ridgeBot, ridgeTop], (x, y) => {
      const t = (y - ridgeTop[1]) / h;
      const stria = Math.sin(y * 0.55 - x * 0.14) * 0.04;
      const lum = clamp(0.84 - t * 0.44 + stria, 0.25, 0.96);
      return pick(AZURITE, lum, x, y, 0.5);
    }, tagId);
    // Velvety deep-ultramarine shadow facet
    poly([ridgeTop, ridgeBot, ...ptsRight], (x, y) => {
      const t = (y - ridgeTop[1]) / h;
      const lum = clamp(0.46 - t * 0.40 + (snoise(x * 0.12, y * 0.12) - 0.5) * 0.06, 0.04, 0.65);
      return pick(AZURITE, lum, x, y, 0.5);
    }, 3);
    // Razor-sharp bevel highlight bisecting crystal face
    seg(ridgeTop[0], ridgeTop[1], ridgeBot[0], ridgeBot[1], AZURITE[8], 1, 0);
    px(ridgeTop[0], ridgeTop[1], AZURITE[9], 0);
  }

  const vein1 = [[41, 118], [53, 123], [67, 118], [84, 128], [102, 123], [116, 130]];

  function buildBase() {
    main.fill(0);
    sheenTag.fill(0);

    // 1. Rear tall monoclinic azurite prism cluster
    part(() => {
      crystal([[89, 62], [94, 106]], [[123, 82], [126, 38]], [113, 26], [106, 104], 2);
      crystal([[26, 65], [36, 106]], [[60, 104], [53, 55]], [36, 46], [48, 106], 1);
    });

    // 2. Central heroic deep ultramarine prismatic crystal tower
    part(() => {
      // Slanted chisel termination cap face
      poly([[53, 34], [72, 17], [92, 29], [77, 46]], (x, y) => {
        const u = (x - 72) / 20;
        return pick(AZURITE, 0.88 - u * 0.30, x, y, 0.45);
      }, 1);
      crystal([[53, 34], [58, 108]], [[96, 106], [92, 29]], [77, 46], [79, 108], 1);
      // Stepped natural crystal growth striations across side plane
      seg(57, 58, 76, 65, AZURITE[3], 1, 0);
      seg(59, 82, 77, 89, AZURITE[2], 1, 0);
      seg(79, 62, 94, 58, AZURITE[1], 1, 0);
    });

    // 3. Angular grey host matrix rock base with malachite green veins
    part(() => {
      poly([
        [17, 109], [34, 85], [65, 87], [101, 82], [138, 92],
        [145, 118], [126, 143], [77, 148], [31, 143], [17, 126]
      ], (x, y) => {
        const grit = (hash(x, y) - 0.5) * 0.08;
        const n = snoise(x * 0.14, y * 0.14);
        let l = 0.48 + (n - 0.5) * 0.24 + grit;
        if (y > 134) l -= 0.26;
        else if (y < 99 && x < 68) l += 0.24;
        else if (y < 104 && x < 116) l += 0.14;
        else if (x > 120 || y > 124) l -= 0.18;
        return pick(ROCK, l, x, y, 0.55);
      }, 0);
      // Crisp craggy fracture ridges across rock face
      seg(34, 85, 53, 111, ROCK[1], 2, 0);
      seg(53, 111, 87, 118, ROCK[0], 2, 0);
      seg(87, 118, 138, 106, ROCK[1], 2, 0);
      seg(24, 113, 53, 111, ROCK[6], 1, 0);

      // Malachite emerald-green vein weaving naturally through matrix
      for (let i = 1; i < vein1.length; i++) {
        seg(vein1[i - 1][0], vein1[i - 1][1], vein1[i][0], vein1[i][1], i % 2 ? MALACHITE[3] : MALACHITE[2], 2, 0);
        seg(vein1[i - 1][0], vein1[i - 1][1] + 2, vein1[i][0], vein1[i][1] + 2, MALACHITE[0], 1, 0);
      }
      // Secondary malachite mineral patch nestled near right crystal base
      poly([[111, 99], [126, 97], [130, 109], [113, 109]], (x, y) => {
        const band = Math.sin(x * 0.6 + y * 0.4) * 0.18;
        return pick(MALACHITE, 0.54 - (y - 99) * 0.03 + band, x, y, 0.4);
      }, 0);
    });

    // 4. Foreground jutting azurite prisms & druzy cluster teeth
    part(() => {
      crystal([[31, 94], [38, 116]], [[63, 111], [55, 82]], [43, 75], [50, 114], 2);
      crystal([[87, 89], [92, 116]], [[123, 111], [123, 80]], [109, 70], [106, 114], 1);
      crystal([[65, 101], [70, 118]], [[87, 116], [84, 94]], [75, 87], [77, 118], 2);
    });
  }

  buildBase();
  const baseBuf = main.slice();

  function putSparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) === r ? AZURITE[7] : W;
      if (x + k > 4 && x + k < N - 5) main[y * N + x + k] = c;
      if (y + k > 4 && y + k < N - 5) main[(y + k) * N + x] = c;
    }
    if (r >= 3) {
      main[(y - 1) * N + (x - 1)] = W;
      main[(y - 1) * N + (x + 1)] = W;
      main[(y + 1) * N + (x - 1)] = W;
      main[(y + 1) * N + (x + 1)] = W;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const p = f / FRAMES;
    const sweep1 = 44 + p * 198;
    const sweep2 = ((p + 0.45) % 1) * 198 + 38;
    main.set(baseBuf);

    // Sweeping razor-sharp sapphire/white sheen streaks across crystal facets
    for (let y = 17; y <= 118; y++) {
      const row = y * N;
      for (let x = 26; x <= 126; x++) {
        const i = row + x;
        const tag = sheenTag[i];
        if (!tag) continue;
        const dLine = x * 0.8 + y * 0.9;
        if (tag === 1) {
          const d = Math.abs(dLine - sweep1);
          if (d < 3.4) main[i] = W;
          else if (d < 6.4) main[i] = AZURITE[9];
          else if (d < 9.5) main[i] = AZURITE[7];
        } else if (tag === 2) {
          const d = Math.abs(dLine - sweep2);
          if (d < 3.0) main[i] = W;
          else if (d < 5.8) main[i] = AZURITE[8];
        } else if (tag === 3 && y < 94) {
          const d = Math.abs(dLine - sweep1);
          if (d < 2.6 && ((x + y) & 1) === 0) main[i] = AZURITE[6];
        }
      }
    }

    // Subtle pulsing emerald glint gliding along malachite vein
    const gv = Math.floor(f / 8) % vein1.length;
    const [vx, vy] = vein1[gv];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      main[(vy + dy) * N + (vx + dx)] = (dx === 0 && dy === 0) ? W : MALACHITE[4];
    }

    // Crisp diamond sparkles winking at sharp crystal terminations
    const s1 = [0, 2, 4, 5, 4, 2, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (s1) putSparkle(72, 20, s1);
    const s2 = [0, 0, 2, 4, 2, 0, 0, 0][Math.floor(((f + 22) % 48) / 6)];
    if (s2) putSparkle(113, 31, s2);
    const s3 = [0, 2, 3, 2, 0, 0, 0, 0][Math.floor(((f + 36) % 48) / 6)];
    if (s3) putSparkle(43, 77, s3);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return azurite_deep_mineral_hi;
},
function(){
const english_horn_cor_anglais_hi = (() => {
  // コールアングレ（イングリッシュホルン）　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_EBONY = rgb("#120d18");
  const OUT_NOTE = rgb("#5e2c08");
  const OUT_SILV = rgb("#323a4e");
  const W = rgb("#ffffff");

  const EBONY = R("#140f1c", "#211b2c", "#322940", "#463a58", "#5f5074", "#7e7098", "#a498be");
  const SILVER = R("#3e475e", "#63708c", "#8c9ab6", "#b6c4dc", "#dce6f5", "#f8fbff");
  const CANE = R("#5e3a18", "#8b5a2b", "#ba8344", "#dfad66", "#f6d796");
  const GOLD = R("#803f0a", "#bd6814", "#eb9e20", "#ffcb48", "#ffea8a", "#fffad0");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = OUT_EBONY, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thick), y0 = Math.max(2, by0 - thick);
    const x1 = Math.min(N - 3, bx1 + thick), y1 = Math.min(N - 3, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          for (let k = 1; k <= thick; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
              main[i] = edge; break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildBase() {
    main.fill(0);

    // 1. Curved silver S-shaped bocal tube & natural cane double reed
    part(() => {
      const bocal = [
        [22, 59], [24, 50], [29, 43], [36, 45], [43, 52], [50, 61]
      ];
      for (let i = 1; i < bocal.length; i++) {
        seg(bocal[i - 1][0], bocal[i - 1][1], bocal[i][0], bocal[i][1], SILVER[2], 4.2);
        seg(bocal[i - 1][0] - 0.8, bocal[i - 1][1] - 1.2, bocal[i][0] - 0.8, bocal[i][1] - 1.2, SILVER[5], 1.6);
      }
      // Reddish cork wrapping band around reed tube socket
      seg(19, 62, 22, 56, CANE[1], 4.2);
      // Pinched flat pale cane double reed tip
      seg(17, 69, 20, 61, CANE[4], 3.4);
      seg(16, 68, 19, 62, W, 1.0);
    }, OUT_EBONY, 2);

    // 2. Main tapered grenadilla blackwood body & iconic pear-shaped bell (Liebesfuss)
    part(() => {
      const x0 = 50, y0 = 60, x1 = 112, y1 = 116;
      const dx = x1 - x0, dy = y1 - y0;
      const L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L;
      const nx = uy, ny = -ux;

      for (let i = 0; i <= Math.ceil(L * 2); i++) {
        const t = i / (L * 2);
        const cx = x0 + dx * t, cy = y0 + dy * t;
        const hw = 6.2 + t * 4.2;
        for (let k = -Math.ceil(hw); k <= Math.ceil(hw); k += 0.5) {
          const sx = cx + nx * k, sy = cy + ny * k;
          const u = k / hw;
          const grain = (hash(Math.round(sx), Math.round(sy)) - 0.5) * 0.05;
          const cyl = Math.cos((u - 0.34) * 1.45);
          px(sx, sy, pick(EBONY, 0.14 + cyl * 0.72 + grain, sx, sy, 0.45));
        }
      }

      // Warm cork joint band + silver ferrule ring at top socket
      for (let k = -7; k <= 7; k += 0.5) {
        px(51 + nx * k, 61 + ny * k, k > 0 ? CANE[3] : CANE[0]);
        px(52.5 + nx * k, 62.5 + ny * k, k > 0 ? SILVER[5] : SILVER[1]);
        px(54 + nx * k, 64 + ny * k, k > 0 ? SILVER[4] : SILVER[0]);
      }

      // Iconic bulbous pear-shaped wooden bell (洋梨型ベル!)
      for (let i = 0; i <= 56; i++) {
        const t = i / 56;
        const cx = x1 + ux * (t * 31);
        const cy = y1 + uy * (t * 31);
        const bulb = Math.sin(Math.pow(t, 0.85) * Math.PI);
        const hw = 9.4 + bulb * 9.0 - (t > 0.7 ? (t - 0.7) * 11.4 : 0);
        for (let k = -Math.ceil(hw); k <= Math.ceil(hw); k += 0.5) {
          const sx = cx + nx * k, sy = cy + ny * k;
          const u = k / Math.max(0.5, hw);
          if (t < 0.11 || t > 0.92) {
            px(sx, sy, pick(SILVER, 0.25 + Math.cos((u - 0.3) * 1.4) * 0.72, sx, sy, 0.4));
          } else {
            const cyl = Math.cos((u - 0.34) * 1.42) * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.92 + 0.15);
            px(sx, sy, pick(EBONY, 0.10 + cyl * 0.86, sx, sy, 0.45));
          }
        }
      }
      // Dark oval hollow bore facing lower-right corner
      oval(135, 137, 5.2, 7.2, EBONY[0]);
      // Crisp specular highlight arc on pear bell bulb
      seg(124, 118, 131, 125, W, 1.5);
    }, OUT_EBONY, 2);

    // 3. Delicate silver keywork cups, tone-hole pads & parallel key rods
    part(() => {
      seg(59, 60, 108, 104, SILVER[3], 1.8);
      seg(64, 70, 96, 99, SILVER[2], 1.4);
      const keys = [
        [60, 67], [69, 75], [78, 83], [87, 91], [96, 99], [105, 107]
      ];
      for (let i = 0; i < keys.length; i++) {
        const [kx, ky] = keys[i];
        oval(kx + 2, ky - 1, 3.0, 3.0, (x, y) => pick(SILVER, 0.68 - (x - kx - 2) * 0.15 - (y - ky + 1) * 0.18, x, y, 0.35));
        px(kx + 1, ky - 2, W);
        if (i === 1 || i === 3 || i === 4) {
          seg(kx - 2, ky + 2, kx - 7, ky + 7, SILVER[4], 1.4);
        }
      }
      seg(108, 105, 116, 113, SILVER[4], 1.8);
    }, OUT_SILV, 1);
  }

  buildBase();
  const baseBuf = main.slice();

  function drawMusicNote(nx, ny, doubleNote) {
    part(() => {
      oval(nx, ny, 5.2, 4.0, (x, y) => {
        const u = (x - nx) / 5.2, v = (y - ny) / 4.0;
        return pick(GOLD, 0.66 - u * 0.25 - v * 0.32, x, y, 0.4);
      });
      seg(nx + 4.5, ny, nx + 4.5, ny - 15, GOLD[4], 2.0);
      if (doubleNote) {
        oval(nx + 14, ny - 2.5, 4.8, 3.8, (x, y) => pick(GOLD, 0.66 - (x - nx - 14) * 0.05 - (y - ny + 2.5) * 0.08, x, y, 0.4));
        seg(nx + 18.2, ny - 2.5, nx + 18.2, ny - 17, GOLD[3], 2.0);
        seg(nx + 4.5, ny - 15, nx + 18.2, ny - 17, GOLD[5], 3.2);
        seg(nx + 4.5, ny - 11.5, nx + 18.2, ny - 13.5, GOLD[3], 2.2);
      } else {
        seg(nx + 4.5, ny - 15, nx + 11.5, ny - 10, GOLD[5], 2.4);
        seg(nx + 7.5, ny - 11.5, nx + 12.2, ny - 5.5, GOLD[3], 2.0);
      }
    }, OUT_NOTE, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    main.set(baseBuf);

    // 1. Warm golden musical notes floating softly up from mouthpiece
    const t1 = (f / FRAMES) % 1;
    const n1x = 42 + t1 * 44 + Math.sin(t1 * Math.PI * 2) * 5;
    const n1y = 50 - t1 * 16;
    if (n1y >= 28 && n1x <= 118) drawMusicNote(n1x, n1y, false);

    const t2 = ((f / FRAMES) + 0.52) % 1;
    const n2x = 34 + t2 * 52 + Math.cos(t2 * Math.PI * 2) * 4.5;
    const n2y = 55 - t2 * 19;
    if (n2y >= 30 && n2x <= 118) drawMusicNote(n2x, n2y, true);

    // 2. Tiny glowing golden sound motes rising near reed
    for (let i = 0; i < 6; i++) {
      const mt = ((f / FRAMES) + i / 6) % 1;
      const mx = Math.round(30 + mt * 42 + Math.sin(mt * 8 + i) * 5);
      const my = Math.round(58 - mt * 24);
      if (my >= 24 && my <= 62) {
        main[my * N + mx] = mt < 0.5 ? GOLD[5] : GOLD[4];
        main[my * N + (mx + 1)] = GOLD[3];
      }
    }

    // 3. Subtle warm glint pulse on pear bell curve
    if ((f % 24) < 10) {
      main[122 * N + 128] = W;
      main[122 * N + 129] = W;
      main[123 * N + 128] = SILVER[5];
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return english_horn_cor_anglais_hi;
},
function(){
const citrus_zester_grater_hi = (() => {
  // 柑橘ゼスター削り　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const sheenTag = new Uint8Array(N * N); // 1=wood handle, 2=steel blade
  const sheenTVal = new Float32Array(N * N);
  const tagTemp = new Uint8Array(N * N);
  const tTemp = new Float32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT = rgb("#261b12");
  const OUT_STEEL = rgb("#262d3d");
  const OUT_PEEL = rgb("#5e4606");
  const W = rgb("#ffffff");

  const WOOD = R("#6e400a", "#995e10", "#c28416", "#e4ac22", "#f6ce38", "#ffe466", "#fff49e", "#fffcd0");
  const STEEL = R("#3c4456", "#606c84", "#8896b0", "#b2bfd6", "#dae4f2", "#f6faff");
  const HOLE = rgb("#161a24");
  const ZEST = R("#8f6c06", "#c49f10", "#eccb1a", "#fbe332", "#fff67a");
  const PITH = R("#ebe0b0", "#fff7d2");
  const MIST = rgb("#fff094");

  function px(x, y, c, tag = 0, tval = 0) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    cur[i] = c;
    if (cur === temp) { tagTemp[i] = tag; tTemp[i] = tval; }
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn, tag = 0, tval = 0) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c, tag, tval);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thick), y0 = Math.max(2, by0 - thick);
    const x1 = Math.min(N - 3, bx1 + thick), y1 = Math.min(N - 3, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) {
          main[i] = temp[i];
          sheenTag[i] = tagTemp[i];
          sheenTVal[i] = tTemp[i];
          continue;
        }
        if (edge) {
          for (let k = 1; k <= thick; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
              main[i] = edge; break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      tagTemp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
  }

  function buildBase() {
    main.fill(0);
    sheenTag.fill(0);

    const x0 = 24, y0 = 140, x1 = 128, y1 = 36;
    const dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const nx = uy, ny = -ux;

    // 1. Contoured sunny yellow lacquered wooden handle
    part(() => {
      for (let i = 0; i <= 110; i++) {
        const t = i / 110;
        const pos = t * 62;
        const cx = x0 + ux * pos, cy = y0 + uy * pos;
        const hw = t < 0.16 ? 5.8 + Math.sin((t / 0.16) * Math.PI * 0.5) * 6.4 :
                   12.2 + Math.sin(((t - 0.16) / 0.84) * Math.PI) * 1.9 - t * 3.2;
        for (let k = -Math.ceil(hw); k <= Math.ceil(hw); k += 0.45) {
          const sx = cx + nx * k, sy = cy + ny * k;
          const u = k / hw;
          const grain = Math.sin(t * 28 + u * 2.8) > 0.65 ? -0.1 : 0;
          const cyl = Math.cos((u - 0.34) * 1.45);
          px(sx, sy, pick(WOOD, 0.18 + cyl * 0.72 + grain, sx, sy, 0.45), u > 0.45 ? 1 : 0, t * 0.45);
        }
      }
      // Hanging eyelet hole punched cleanly through handle pommel
      const hx = x0 + ux * 11, hy = y0 + uy * 11;
      oval(hx, hy, 3.6, 3.6, WOOD[0]);
      oval(hx, hy, 2.2, 2.2, HOLE);
    }, OUT, 2);

    // 2. Machined chrome bolster ferrule collar
    part(() => {
      for (let i = 0; i <= 26; i++) {
        const pos = 61 + i * 0.5;
        const cx = x0 + ux * pos, cy = y0 + uy * pos;
        const hw = 9.4 - i * 0.14;
        for (let k = -Math.ceil(hw); k <= Math.ceil(hw); k += 0.45) {
          const u = k / hw;
          px(cx + nx * k, cy + ny * k, pick(STEEL, 0.22 + Math.cos((u - 0.32) * 1.45) * 0.76, cx + nx * k, cy + ny * k, 0.4), 0, 0);
        }
      }
    }, OUT_STEEL, 2);

    // 3. Hairline brushed stainless steel blade channel & 5 circular cutting holes
    part(() => {
      for (let i = 0; i <= 120; i++) {
        const t = i / 120;
        const pos = 73 + t * 68;
        const cx = x0 + ux * pos, cy = y0 + uy * pos;
        const hw = t < 0.42 ? 4.4 :
                   t < 0.88 ? 4.4 + Math.sin(((t - 0.42) / 0.46) * Math.PI * 0.5) * 10.6 :
                   15.0 * Math.cos(((t - 0.88) / 0.12) * Math.PI * 0.46);
        for (let k = -Math.ceil(hw); k <= Math.ceil(hw); k += 0.45) {
          const sx = cx + nx * k, sy = cy + ny * k;
          const u = k / Math.max(0.5, hw);
          const brush = (hash(Math.round(pos * 0.4), Math.round(k * 2)) - 0.5) * 0.08;
          let lum;
          if (t >= 0.44 && Math.abs(u) < 0.72) {
            lum = 0.72 + u * 0.22 + brush;
          } else {
            lum = 0.24 + Math.cos((u - 0.34) * 1.42) * 0.72 + brush;
          }
          px(sx, sy, pick(STEEL, lum, sx, sy, 0.4), 2, 0.45 + t * 0.55);
        }
      }
      // Subtle recessed bevel bar just behind the 5 cutting teeth
      const bp = 118;
      seg(
        x0 + ux * bp + nx * 10.2, y0 + uy * bp + ny * 10.2,
        x0 + ux * bp - nx * 10.2, y0 + uy * bp - ny * 10.2,
        STEEL[1], 1.8
      );
      // Iconic FIVE sharp circular zesting holes lined across tip!
      const tipPos = 125;
      const tcx = x0 + ux * tipPos, tcy = y0 + uy * tipPos;
      for (let h = -2; h <= 2; h++) {
        const hx = Math.round(tcx + nx * (h * 5.2));
        const hy = Math.round(tcy + ny * (h * 5.2));
        oval(hx, hy, 1.9, 1.9, HOLE);
        px(hx - 2, hy - 1, W);
        px(hx - 1, hy - 2, W);
      }
    }, OUT_STEEL, 2);
  }

  buildBase();
  const baseBuf = main.slice();

  function putSparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) === r ? MIST : W;
      if (x + k > 4 && x + k < N - 5) main[y * N + x + k] = c;
      if (y + k > 4 && y + k < N - 5) main[(y + k) * N + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (f / FRAMES) * Math.PI * 2;
    const sheenT = f / FRAMES;
    main.set(baseBuf);

    // 1. Dynamic diagonal specular gleam racing across handle & steel blade
    for (let y = 26; y <= 136; y++) {
      const row = y * N;
      for (let x = 26; x <= 138; x++) {
        const i = row + x;
        const tag = sheenTag[i];
        if (!tag) continue;
        if (Math.abs(sheenTVal[i] - sheenT) < 0.055) {
          main[i] = tag === 1 ? WOOD[7] : W;
        }
      }
    }

    // 2. Playful animated curled lemon peel spiral springing right off the 5-hole tip!
    const bounce = Math.sin(ph * 2) * 3.8;
    const twist = Math.cos(ph * 2) * 0.28;
    part(() => {
      const ox = 126, oy = 42 + bounce * 0.35;
      const steps = 68;
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const a = t * Math.PI * 2.95 + twist;
        const r = 3.2 + t * 11.2;
        const sx = ox + t * 15.2 + Math.cos(a) * r * 0.72;
        const sy = oy - t * 16.0 + Math.sin(a) * r * 0.58 + bounce * t;
        const thick = 2.8 - t * 0.9;
        oval(sx, sy, thick, thick, (x, y) => {
          if (Math.sin(a) > 0.42) return pick(PITH, 0.7 - (y - sy) * 0.15, x, y, 0.35);
          // Subtle dimpled lemon citrus oil-pore texture
          const pore = hash(Math.round(x), Math.round(y)) > 0.88 ? -0.25 : 0;
          return pick(ZEST, 0.78 - (y - sy) * 0.16 + pore, x, y, 0.4);
        });
      }
      // Small delicate secondary peel ribbon curl
      seg(132, 46 + bounce * 0.5, 141, 39 + bounce * 0.6, ZEST[3], 2.0);
      px(143, 37 + bounce * 0.6, ZEST[4]);
    }, OUT_PEEL, 1);

    // 3. Fresh bright citrus oil-mist droplets & blade sparkles
    const sp1 = [0, 2, 4, 2, 0, 0, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (sp1) putSparkle(114, 30, sp1);
    const sp2 = [0, 1, 3, 5, 3, 1, 0, 0][Math.floor(((f + 26) % 48) / 6)];
    if (sp2) putSparkle(139, 21, sp2);

    for (let i = 0; i < 6; i++) {
      const k = (f + i * 8) % 48;
      if (k < 22) {
        const dx2 = Math.round(122 + k * 0.95 + (i - 2) * 5);
        const dy2 = Math.round(30 - k * 0.5 + (i % 2) * 6);
        if (dx2 < N - 6 && dy2 > 8) {
          main[dy2 * N + dx2] = k < 10 ? W : MIST;
          if (k < 8) main[dy2 * N + dx2 + 1] = MIST;
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return citrus_zester_grater_hi;
},
function(){
const fx_comet_tail_arc_hi = (() => {
  // 蒼白い彗星軌跡エフェクト　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const OUT_ION = rgb("#121a45");
  const OUT_DUST = rgb("#211659");
  const W = rgb("#ffffff");

  const CYAN = R("#143c9c", "#1d68d6", "#2a9ef2", "#5ad2ff", "#a4f0ff", "#e0fcff", "#ffffff");
  const VIOLET = R("#211659", "#372490", "#563cc4", "#7e60e6", "#aa92fa", "#dbd0ff", "#f6f2ff");

  // Graceful sweeping quadratic Bezier arc from bottom-left to top-right
  function arcPt(t) {
    const u = 1 - t;
    return [
      u * u * 18 + 2 * u * t * 52 + t * t * 136,
      u * u * 134 + 2 * u * t * 52 + t * t * 34
    ];
  }
  function arcTan(t) {
    const u = 1 - t;
    const dx = 2 * u * (52 - 18) + 2 * t * (136 - 52);
    const dy = 2 * u * (52 - 134) + 2 * t * (34 - 52);
    const L = Math.hypot(dx, dy) || 1;
    return [dx / L, dy / L];
  }

  function pxSafe(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }

  function star(x, y, r, core, rim) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    pxSafe(x, y, core);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? rim : core;
      pxSafe(x - k, y, c); pxSafe(x + k, y, c);
      pxSafe(x, y - k, c); pxSafe(x, y + k, c);
    }
  }

  function outlineComet() {
    const src = main.slice();
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (src[i]) continue;
        const n = src[i - 1] || src[i + 1] || src[i - N] || src[i + N];
        if (!n) continue;
        let isViolet = false;
        for (let k = 0; k < VIOLET.length - 1; k++) {
          if (n === VIOLET[k]) { isViolet = true; break; }
        }
        main[i] = isViolet ? OUT_DUST : OUT_ION;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (f / FRAMES) * Math.PI * 2;
    const headT = 0.87 + Math.sin(ph) * 0.065;
    const shimmer = f * 0.42;
    main.fill(0);

    // 1. Twin curved comet tails (blue-violet inner dust tail + electric-cyan outer ion tail)
    const segs = 190;
    for (let i = 0; i <= segs; i++) {
      const s = i / segs; // 0 = wispy tail end, 1 = blazing head
      const t = s * headT;
      const [cx, cy] = arcPt(t);
      const [tx, ty] = arcTan(t);
      const nx = ty, ny = -tx;

      const split = (1 - Math.pow(s, 1.32)) * 12.2;
      const dustW = 2.0 + Math.pow(s, 1.15) * 11.4;
      const ionW = 1.8 + Math.pow(s, 0.92) * 10.6;

      // Inner blue-violet dust tail
      const vx = cx - nx * split * 1.12;
      const vy = cy - ny * split * 1.12;
      for (let w = -Math.ceil(dustW); w <= Math.ceil(dustW); w += 0.75) {
        const d = Math.abs(w) / Math.max(0.5, dustW);
        const sx = Math.round(vx + nx * w), sy = Math.round(vy + ny * w);
        const b = bayer(sx + (f & 1), sy);
        if (s < 0.14 && b > s * 7.2) continue;
        if (d > 0.80 && b > (1 - d) * 4.5) continue;
        const streak = Math.sin(s * 28 - shimmer) * 0.5 + 0.5;
        const lum = clamp((1 - d) * 0.72 + s * 0.35 + (streak > 0.74 ? 0.20 : 0), 0.05, 0.99);
        const idx = Math.floor(lum * (VIOLET.length - 1) + (b - 0.5) * 0.45);
        pxSafe(sx, sy, VIOLET[clamp(idx, 0, VIOLET.length - 1)]);
      }

      // Outer electric cyan ion tail sweeping crisply on top
      const ix = cx + nx * split * 0.48;
      const iy = cy + ny * split * 0.48;
      for (let w = -Math.ceil(ionW); w <= Math.ceil(ionW); w += 0.75) {
        const d = Math.abs(w) / Math.max(0.5, ionW);
        const sx = Math.round(ix + nx * w), sy = Math.round(iy + ny * w);
        const b = bayer(sx, sy + (f & 1));
        if (s < 0.12 && b > s * 8.2) continue;
        if (d > 0.82 && b > (1 - d) * 4.5) continue;
        const streak = Math.sin(s * 34 - shimmer * 1.35) * 0.5 + 0.5;
        const lum = clamp((1 - d) * 0.78 + s * 0.40 + (streak > 0.80 ? 0.22 : 0), 0.05, 0.99);
        const idx = Math.floor(lum * (CYAN.length - 1) + (b - 0.5) * 0.45);
        pxSafe(sx, sy, CYAN[clamp(idx, 0, CYAN.length - 1)]);
      }
    }

    // 2. Blazing white comet nucleus & pulsing electric starburst coma
    const [hx, hy] = arcPt(headT);
    const pulse = Math.sin(ph * 2);
    const comaR = 15.2 + pulse * 1.4;
    const rCeil = Math.ceil(comaR);
    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > comaR) continue;
        const sx = Math.round(hx + dx), sy = Math.round(hy + dy);
        if (d <= 6.8) pxSafe(sx, sy, W);
        else if (d <= 10.2) pxSafe(sx, sy, CYAN[5]);
        else if (d <= 12.6) pxSafe(sx, sy, CYAN[3]);
        else if (bayer(sx, sy) < (comaR - d) / 3.0) pxSafe(sx, sy, CYAN[1]);
      }
    }
    // Crisp cardinal starburst flare spikes
    const rayLen = Math.round(18 + pulse * 2.8);
    for (let k = 1; k <= rayLen; k++) {
      const c = k < 8 ? W : k < 13 ? CYAN[4] : CYAN[2];
      const thick = k < 7 ? 1 : 0;
      pxSafe(hx + k, hy, c); pxSafe(hx - k, hy, c);
      pxSafe(hx, hy + k, c); pxSafe(hx, hy - k, c);
      if (thick) {
        pxSafe(hx + k, hy - 1, CYAN[5]); pxSafe(hx - k, hy + 1, CYAN[5]);
        pxSafe(hx - 1, hy + k, CYAN[5]); pxSafe(hx + 1, hy - k, CYAN[5]);
      }
    }
    // Diagonal violet-cyan secondary flare spikes
    for (let k = 1; k <= 10; k++) {
      const c = k < 5 ? CYAN[5] : VIOLET[4];
      pxSafe(hx + k, hy + k, c); pxSafe(hx - k, hy - k, c);
      pxSafe(hx + k, hy - k, c); pxSafe(hx - k, hy + k, c);
    }

    // 3. Swirling sparkling stardust particles & 4-point mini stars trailing in wake
    for (let i = 0; i < 18; i++) {
      const drift = ((f / FRAMES) + i / 18) % 1;
      const stT = Math.max(0.05, headT - drift * 0.85);
      const [sx0, sy0] = arcPt(stT);
      const [tx, ty] = arcTan(stT);
      const nx = ty, ny = -tx;
      const side = (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 5.2 + drift * 7.5);
      const sx = sx0 + nx * side;
      const sy = sy0 + ny * side;
      const col = i % 3 === 0 ? W : i % 3 === 1 ? CYAN[4] : VIOLET[5];
      if (((f + i * 5) % 16) < 5) star(sx, sy, 2, W, col);
      else if (i % 2 === 0) star(sx, sy, 1, W, col);
      else pxSafe(sx, sy, col);
    }

    // 4. Crisp selective outline pass
    outlineComet();

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_comet_tail_arc_hi;
}
]);
