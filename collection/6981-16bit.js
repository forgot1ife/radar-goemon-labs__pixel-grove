window.pixelBatch("6981-16bit",[
function(){
const marbles_shooting_ring_16bit = (() => {
  // 地面の円陣ビー玉はじき 12fps・48コマ
  const N = 68;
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
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = rgb("#281a18");
  const SAND = [rgb("#8e6238"), rgb("#b8864e"), rgb("#dca86a"), rgb("#f0c88a"), rgb("#fae0b2")];
  const CHALK = [rgb("#d8cfbe"), rgb("#f4f0e4"), rgb("#ffffff")];
  const SHADOW = rgb("#724a2c");
  const DUST = [rgb("#d8b688"), rgb("#f2dfc0"), rgb("#fff7e8")];
  const SP = rgb("#ffffff");

  const MARB = {
    red:   [rgb("#681020"), rgb("#b62034"), rgb("#ef464e"), rgb("#ff9ca0"), rgb("#ffe0de")],
    grn:   [rgb("#104c2c"), rgb("#1f8e48"), rgb("#46c868"), rgb("#a6f2aa"), rgb("#e0ffe2")],
    yel:   [rgb("#8c580e"), rgb("#d0941c"), rgb("#f8ce3c"), rgb("#fff088"), rgb("#fffce0")],
    pur:   [rgb("#381866"), rgb("#6832ac"), rgb("#a262ea"), rgb("#d8b4ff"), rgb("#f2e4ff")],
    org:   [rgb("#7e300e"), rgb("#c6581c"), rgb("#f48c32"), rgb("#ffc682"), rgb("#ffecd0")],
    blu:   [rgb("#0e286e"), rgb("#1a56c4"), rgb("#3692f4"), rgb("#86ccff"), rgb("#dcf4ff")]
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn);
      }
    }
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawMarble(cx, cy, r, pal, roll, lift) {
    // Ground contact shadow stays on sand plane
    oval(cx + 0.8, cy + r * 0.65 + 1.2, r * (0.95 - lift * 0.04), r * 0.42, SHADOW);
    const my = cy - lift;
    part(() => {
      oval(cx, my, r, r, (x, y, u, v) => {
        const d2 = u * u + v * v;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        // Swirling cat's-eye core spinning with roll
        const ang = Math.atan2(v, u) + roll;
        const swirl = Math.sin(u * 4.5 + Math.cos(ang) * 1.4 - v * 2.2);
        const l = -0.45 * u - 0.55 * v + 0.72 * z;
        let idx = Math.floor((l + 0.2) * 3.8);
        if (Math.abs(swirl) > 0.78 && d2 < 0.65 && l > 0.05) idx += 1;
        return pal[Math.max(0, Math.min(4, idx))];
      });
      // Glass crescent bottom bounce
      if (r >= 4) {
        px(cx + 1, my + r - 1.6, pal[4]);
        px(cx + 2, my + r - 2.2, pal[3]);
      }
      // Sharp white sky-glint specular dot on top-left
      const sx = Math.round(cx - r * 0.36);
      const sy = Math.round(my - r * 0.38);
      px(sx, sy, SP);
      if (r >= 4.2) {
        px(sx + 1, sy, SP);
        px(sx, sy + 1, pal[4]);
      }
    }, INK);
  }
  function drawStar(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? col : SP);
      px(cx, cy + i, Math.abs(i) === r ? col : SP);
    }
    px(cx, cy, SP);
  }

  function easeOut(t) { return 1 - (1 - t) * (1 - t); }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // 5 colorful ring marbles: base [x, y], scatter target [dx, dy], color, radius
  const cluster = [
    { x: 27, y: 27, sx: -11, sy: -6, p: "red", r: 4.1, h: 4.2 },
    { x: 35, y: 25, sx: -1,  sy: -9, p: "yel", r: 3.9, h: 5.0 },
    { x: 43, y: 28, sx: 11,  sy: -4, p: "grn", r: 4.1, h: 3.8 },
    { x: 40, y: 35, sx: 10,  sy: 7,  p: "pur", r: 4.0, h: 4.0 },
    { x: 29, y: 34, sx: -9,  sy: 6,  p: "org", r: 3.9, h: 3.4 }
  ];

  function render(f) {
    // 1. Warm rounded sand ground patch (compact diorama island)
    part(() => {
      oval(34, 38, 26.5, 19.5, (x, y, u, v) => {
        if (v > 0.72) return SAND[0];
        if (v > 0.52) return SAND[1];
        const l = -0.3 * u - 0.55 * v + 0.55;
        const grit = ((x * 13 + y * 29) & 15) === 0 ? -1 : ((x * 7 + y * 19) & 31) === 0 ? 1 : 0;
        const idx = Math.max(1, Math.min(4, Math.floor(l * 3.8) + grit));
        return SAND[idx];
      });
      // Beveled front cliff lip on sand island
      for (let x = 14; x <= 54; x++) {
        const u = (x - 34) / 26.5;
        const yb = Math.round(38 + Math.sqrt(Math.max(0, 1 - u * u)) * 19.5);
        px(x, yb - 2, SAND[1]);
        px(x, yb - 1, SAND[0]);
      }
      // Subtle warm pebbles
      px(13, 35, SAND[0]); px(14, 34, SAND[4]);
      px(52, 42, SAND[0]); px(53, 41, SAND[3]);
      px(18, 49, SAND[0]); px(46, 23, SAND[4]);
    }, INK);

    // 2. Crisp white chalk shooting ring on sand (perspective ellipse)
    const rx = 18.5, ry = 10.5, rcx = 34, rcy = 31;
    const segs = 96;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const x = rcx + Math.cos(a) * rx;
      const y = rcy + Math.sin(a) * ry;
      const grain = (i % 5 === 0) ? CHALK[0] : (Math.sin(a) < 0 ? CHALK[2] : CHALK[1]);
      px(x, y, grain);
      px(x, y + 1, Math.sin(a) > 0.2 ? CHALK[1] : CHALK[0]);
      if (i % 2 === 0) px(x + Math.cos(a) * 0.9, y, CHALK[2]);
    }

    // 3. Animation choreography (48 frames)
    // 0..10: blue shooter winds back then charges into ring
    // 11..13: crisp collision impact!
    // 13..31: colored marbles bounce/scatter outward cleanly
    // 32..47: smooth rewind roll back into neat ring cluster
    let scatter = 0;
    let shooterX = 24, shooterY = 50, shooterLift = 0, shooterRoll = 0;
    if (f <= 4) {
      const t = f / 4;
      shooterX = 22 - t * 2;
      shooterY = 51 + t * 2;
      shooterRoll = -t * 0.8;
    } else if (f <= 11) {
      const t = easeOut((f - 4) / 7);
      shooterX = 20 + t * 13;
      shooterY = 53 - t * 21;
      shooterLift = Math.sin(t * Math.PI) * 1.4;
      shooterRoll = t * 5.2;
    } else if (f <= 29) {
      const t = easeOut((f - 11) / 18);
      scatter = t;
      shooterX = 33 + t * 2;
      shooterY = 32 + t * 5;
      shooterRoll = 5.2 + t * 2.5;
    } else if (f <= 36) {
      scatter = 1;
      shooterX = 35;
      shooterY = 37;
      shooterRoll = 7.7;
    } else {
      const t = easeInOut((f - 36) / 11);
      scatter = 1 - t;
      shooterX = 35 - t * 13;
      shooterY = 37 + t * 14;
      shooterLift = Math.sin(t * Math.PI) * 1.2;
      shooterRoll = 7.7 - t * 7.7;
    }

    // Dust trail puffs when big shooter rolls fast
    if (f >= 6 && f <= 12) {
      const puffX = shooterX - 3, puffY = shooterY + 6;
      oval(puffX, puffY, 2.5, 1.5, DUST[1]);
      oval(puffX - 2, puffY + 2, 1.6, 1.1, DUST[0]);
      px(puffX + 1, puffY - 1, DUST[2]);
    }

    // Collect marbles + depth sort by y
    const items = cluster.map((m, i) => {
      const lift = scatter > 0 && f >= 11 && f <= 29
        ? Math.sin(Math.min(1, (f - 11) / 12) * Math.PI) * m.h
        : 0;
      const mx = m.x + m.sx * scatter;
      const my = m.y + m.sy * scatter;
      return { x: mx, y: my, r: m.r, pal: MARB[m.p], roll: scatter * (i % 2 ? 4.2 : -4.2), lift };
    });
    items.push({ x: shooterX, y: shooterY, r: 5.2, pal: MARB.blu, roll: shooterRoll, lift: shooterLift });
    items.sort((a, b) => a.y - b.y);

    for (const m of items) {
      drawMarble(m.x, m.y, m.r, m.pal, m.roll, m.lift);
    }

    // Crisp impact starburst spark when blue shooter collides!
    if (f >= 11 && f <= 16) {
      const r = [2, 4, 5, 3, 2, 1][f - 11];
      drawStar(33, 30, r, MARB.yel[3]);
      px(29, 27, DUST[2]); px(38, 28, DUST[2]);
      px(30, 34, DUST[1]); px(37, 33, DUST[1]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marbles_shooting_ring_16bit;
},
function(){
const raindrop_water_mochi_16bit = (() => {
  // 透き通る雫型の水信玄餅 12fps・48コマ（完全不透明で水晶の透明感を表現）
  const N = 68;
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
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = rgb("#16282a");
  // Fresh cool blue-green bamboo leaf ramp ("青い竹の葉")
  const LEAF = [rgb("#10382e"), rgb("#195e4c"), rgb("#288a6c"), rgb("#4cb88c"), rgb("#80dcac")];
  // Refracted cyan-tinted leaf colors seen inside the crystal water dome (opaque!)
  const RLEAF = [rgb("#1c6066"), rgb("#2c8e8a"), rgb("#4ec0b4"), rgb("#84e0d4"), rgb("#bef4f0")];
  const RIM_DK = rgb("#1b5c78");
  const AQUA = rgb("#6ee4fa");
  const ICE = rgb("#b8f4ff");
  const SP = rgb("#ffffff");
  const KIN = [rgb("#8a5422"), rgb("#bc7e34"), rgb("#e4ae56"), rgb("#f8d688")];
  const DISH = [rgb("#221822"), rgb("#3c2e3e"), rgb("#5d4960")];
  const SYR = [rgb("#2e1108"), rgb("#5a220e"), rgb("#9a4216"), rgb("#d87826")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn);
      }
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) {
          xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawStar(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? ICE : SP);
      px(cx, cy + i, Math.abs(i) === r ? ICE : SP);
    }
    px(cx, cy, SP);
  }

  // Curved bamboo leaf shape along horizontal-tilted ellipse
  function drawBambooLeaf() {
    part(() => {
      poly([
        [7, 42], [14, 34], [25, 29], [39, 27], [51, 30], [60, 35],
        [56, 44], [47, 51], [34, 55], [20, 54], [11, 49]
      ], (x, y) => {
        const midY = 41 - (x - 34) * 0.14 + Math.sin((x - 10) * 0.06) * 1.4;
        const dMid = Math.abs(y - midY);
        // Subtle parallel veins running diagonally along bamboo leaf
        const vein = Math.sin((x * 0.25 + (y - midY) * 0.42)) > 0.85 ? -1 : 0;
        if (dMid < 1.1) return LEAF[4];
        const l = (54 - y) / 28 + (34 - x) / 90;
        const idx = Math.max(0, Math.min(3, Math.floor(l * 3.1) + vein));
        return LEAF[idx];
      });
      // Slight rounded fold bevel shadow along front leaf rim
      for (let x = 14; x <= 53; x++) {
        const u = (x - 34) / 26;
        const yb = Math.round(42 + Math.sqrt(Math.max(0, 1 - u * u)) * 13);
        px(x, yb, LEAF[0]);
      }
    }, INK);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    // Soft jelly wobble! Squash/stretch + slight lateral shear
    const j1 = Math.sin(ph * 2);
    const j2 = Math.sin(ph * 2 - 0.8);
    const rx = 14.5 + j1 * 1.15;
    const ry = 13.0 - j1 * 1.15;
    const mcx = 34 + j2 * 0.9;
    const mcy = 29 + j1 * 0.95;

    // 1. Fresh blue-green bamboo leaf platter
    drawBambooLeaf();

    // 2. Neat mound of golden-brown roasted kinako (soybean flour) on front-left
    part(() => {
      oval(18, 44, 6.2, 3.6, KIN[0]);
      poly([[12, 44], [15, 39], [18, 37], [21, 39], [24, 44]], (x, y) => {
        const l = (44 - y) / 8 + (18 - x) / 14;
        const grain = ((x * 11 + y * 7) % 5 === 0) ? -1 : 0;
        return KIN[Math.max(0, Math.min(3, Math.floor(l * 3.0) + grain))];
      });
      px(17, 38, KIN[3]); px(18, 39, KIN[3]);
      // Tiny scattered kinako flour specks on bamboo leaf
      px(11, 46, KIN[2]); px(24, 46, KIN[3]); px(15, 48, KIN[2]);
    }, INK);

    // 3. Small dark dipping cup of glossy amber kuromitsu syrup on front-right
    part(() => {
      oval(50, 44, 6.5, 4.2, (x, y, u, v) => v > 0.2 ? DISH[0] : DISH[1]);
      oval(50, 42, 6.3, 3.6, (x, y, u, v) => (-u - v > 0.3 ? DISH[2] : DISH[1]));
      oval(50, 42.2, 4.8, 2.5, (x, y, u, v) => {
        const l = -0.5 * u - 0.5 * v;
        if (l > 0.52) return SYR[3];
        if (l > 0.15) return SYR[2];
        if (l > -0.25) return SYR[1];
        return SYR[0];
      });
      // Gloss dot pulsing gently with light
      px(48, 41, SP);
      if (Math.sin(ph) > -0.2) px(49, 41, SYR[3]);
    }, INK);

    // Subtle crisp dark drop shadow beneath water mochi (magnified caustic focus)
    oval(mcx + 1, 40.5, rx * 0.9, 3.5, LEAF[0]);
    oval(mcx, 40.0, rx * 0.48, 2.0, RLEAF[4]); // bright caustic light pool!

    // 4. Crystal-clear Raindrop Water Mochi dome (100% opaque optical trick!)
    part(() => {
      const topShift = j2 * 1.6;
      for (let y = Math.floor(mcy - ry - 1); y <= Math.ceil(mcy + ry + 1); y++) {
        const v = (y - mcy) / (ry + 0.3);
        if (Math.abs(v) > 1) continue;
        // Plump flattened water-droplet profile (wider near base, softly domed top)
        const baseWiden = v > 0 ? 1 + v * 0.08 : 1 - v * v * 0.06;
        const sx = (rx + 0.3) * Math.sqrt(1 - v * v) * baseWiden;
        const cxRow = mcx + (v < 0 ? topShift * (-v) : 0);
        for (let x = Math.ceil(cxRow - sx); x <= Math.floor(cxRow + sx); x++) {
          const u = (x - cxRow) / (sx || 1);
          const r2 = u * u + v * v;
          let col;
          // Crisp edge refraction rim (deep teal outer curve + aqua inner rim)
          if (r2 > 0.87) col = v > 0.2 ? AQUA : RIM_DK;
          else if (v > 0.56 && Math.abs(u) < 0.78) {
            // Bright icy aqua bottom bounce curve (signature lens glow)
            col = v > 0.76 ? ICE : AQUA;
          } else {
            // Inside: shifted & magnified bamboo leaf veins tinted cool crystal cyan!
            const rxSrc = mcx + (x - mcx) * 0.78 + j2 * 1.2;
            const rySrc = 38 + (y - mcy) * 0.65 + j1 * 0.8;
            const midY = 39.5 - (rxSrc - 34) * 0.14;
            const dMid = Math.abs(rySrc - midY);
            const vein = Math.sin((rxSrc * 0.22 + (rySrc - midY) * 0.45)) > 0.82 ? 1 : 0;
            if (v < -0.58) col = r2 > 0.65 ? SP : ICE;
            else if (v > 0.22 && dMid < 1.3) col = RLEAF[4];
            else if (v > 0.1) col = vein ? RLEAF[3] : RLEAF[2];
            else if (v > -0.25) col = vein ? RLEAF[4] : RLEAF[3];
            else col = RLEAF[4];
          }
          px(x, y, col);
        }
      }
      // Curved crisp white dome reflection arc on upper-left surface
      for (let i = 0; i <= 11; i++) {
        const a = Math.PI * 1.08 + i * 0.085;
        const hx = mcx + topShift * 0.5 + Math.cos(a) * (rx * 0.68);
        const hy = mcy + Math.sin(a) * (ry * 0.68);
        px(hx, hy, SP);
        if (i >= 2 && i <= 8) px(hx + 1, hy + 1, SP);
      }
      // Secondary slim reflection crescent on upper-right edge
      for (let i = 0; i <= 5; i++) {
        const a = -0.35 + i * 0.14;
        px(mcx + topShift * 0.5 + Math.cos(a) * (rx * 0.76), mcy + Math.sin(a) * (ry * 0.74), i < 3 ? SP : ICE);
      }
      // Tiny crisp horizontal aqua ripple lens dots near bottom center
      px(mcx - 3, mcy + ry * 0.48, SP);
      px(mcx - 2, mcy + ry * 0.48, SP);
      px(mcx + 3, mcy + ry * 0.58, ICE);
      px(mcx + 4, mcy + ry * 0.58, SP);
    }, RIM_DK);

    // Sparkling crystal twinkles around the water mochi
    if (f >= 4 && f <= 13) {
      const r = [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][f - 4];
      if (r > 0) drawStar(mcx - 9, mcy - 8, r);
    }
    if (f >= 26 && f <= 35) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0, 0, 0][f - 26];
      if (r > 0) drawStar(mcx + 11, mcy - 4, r);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raindrop_water_mochi_16bit;
},
function(){
const caption_language_bubble_16bit = (() => {
  // 多言語切替を示す二重吹き出しUI 12fps・48コマ（文字なし・背景なし）
  const N = 68;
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
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = rgb("#1a1f36");
  const BLU = [rgb("#123678"), rgb("#1c62c8"), rgb("#3698f8"), rgb("#7cd0ff"), rgb("#d8f4ff")];
  const GRN = [rgb("#0e543c"), rgb("#188e60"), rgb("#2ec686"), rgb("#74eaaa"), rgb("#c8ffde")];
  const GOLD = [rgb("#d89018"), rgb("#ffcf44"), rgb("#fff4a6"), rgb("#ffffff")];
  const SP = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rrect(cx, cy, hw, hh, rad, fn) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++) {
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const dx = Math.max(0, Math.abs(x - cx) - (hw - rad));
        const dy = Math.max(0, Math.abs(y - cy) - (hh - rad));
        if (dx * dx + dy * dy <= rad * rad) {
          px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / hw, (y - cy) / hh) : fn);
        }
      }
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) {
          xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) px(x, y, c);
    }
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawStar(cx, cy, r, c) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? c : SP);
      px(cx, cy + i, Math.abs(i) === r ? c : SP);
    }
    px(cx, cy, SP);
  }

  function bubblePop(f, start) {
    const t = ((f - start) + 48) % 48;
    if (t >= 16) return { dy: 0, sx: 1, sy: 1 };
    const u = t / 16;
    const wave = Math.sin(u * Math.PI * 2) * (1 - u);
    const hop = Math.sin(u * Math.PI) * 3.8;
    return { dy: -hop, sx: 1 - wave * 0.1, sy: 1 + wave * 0.12 };
  }

  function render(f) {
    // Alternating lively pop: blue (frames 0..16), green (frames 24..40)
    const bp = bubblePop(f, 0);
    const gp = bubblePop(f, 24);

    // 1. Back-right EMERALD GREEN speech bubble (abstract pill lines, NO text!)
    const gcx = 43, gcy = 34 + gp.dy;
    const ghw = 15.5 * gp.sx, ghh = 11.8 * gp.sy;
    part(() => {
      rrect(gcx, gcy, ghw, ghh, 7, (x, y, u, v) => {
        if (v < -0.68 && u < 0.55) return GRN[4];
        if (v > 0.62) return GRN[0];
        const l = -0.25 * u - 0.65 * v + 0.55;
        return GRN[Math.max(1, Math.min(3, Math.floor(l * 3.6)))];
      });
      // Plump curved tail pointing down-right
      poly([[gcx + 6, gcy + ghh - 3], [gcx + 14, gcy + ghh + 6], [gcx + 12, gcy + ghh - 2]], (x, y) => {
        return y > gcy + ghh + 2 ? GRN[0] : GRN[1];
      });
      // Glossy top-left bevel streak
      rrect(gcx - 5, gcy - ghh + 3, 5, 1.3, 1, SP);
      // Abstract caption bars inside (strictly NO letters!)
      rrect(gcx + 1, gcy - 2.6, 8.2, 2.0, 1.5, SP);
      rrect(gcx - 1, gcy + 2.6, 6.2, 2.0, 1.5, GRN[4]);
    }, INK);

    // 2. Front-left AZURE BLUE speech bubble (abstract 3 speech dots, NO text!)
    const bcx = 25, bcy = 43 + bp.dy;
    const bhw = 15.5 * bp.sx, bhh = 11.6 * bp.sy;
    part(() => {
      rrect(bcx, bcy, bhw, bhh, 7, (x, y, u, v) => {
        if (v < -0.68 && u < 0.55) return BLU[4];
        if (v > 0.62) return BLU[0];
        const l = -0.25 * u - 0.65 * v + 0.55;
        return BLU[Math.max(1, Math.min(3, Math.floor(l * 3.6)))];
      });
      // Plump curved tail pointing down-left
      poly([[bcx - 6, bcy + bhh - 3], [bcx - 14, bcy + bhh + 6], [bcx - 12, bcy + bhh - 2]], (x, y) => {
        return y > bcy + bhh + 2 ? BLU[0] : BLU[1];
      });
      // Glossy top-left bevel streak
      rrect(bcx - 5, bcy - bhh + 3, 5, 1.3, 1, SP);
      // Three clean bouncy caption indicator dots (strictly NO letters!)
      for (let i = -1; i <= 1; i++) {
        const dotBob = f < 22 ? Math.sin((f - i * 3) * 0.45) * 1.4 : 0;
        const dy = Math.min(0, dotBob);
        oval(bcx + i * 6, bcy + 0.5 + dy, 2.3, 2.3, dy < -0.5 ? SP : BLU[4]);
      }
    }, INK);

    // 3. Smoothly glowing light arrow arcing from left (above blue) to right (above green)
    const cycle = f % 24;
    const u = Math.min(1, cycle / 18);
    // Arc curve points (kept comfortably above blue bubble rim)
    const ax = (t) => 16 + t * 32;
    const ay = (t) => 22 - Math.sin(t * Math.PI) * 10;

    // Subtle trail diamonds following the arrow head (strictly opaque!)
    for (let k = 1; k <= 4; k++) {
      const tt = u - k * 0.085;
      if (tt < 0 || cycle > 20) continue;
      const tx = ax(tt), ty = ay(tt);
      const col = k === 1 ? GOLD[2] : k === 2 ? GOLD[1] : GOLD[0];
      if (k <= 2) {
        oval(tx, ty, 1.8 - k * 0.3, 1.8 - k * 0.3, col);
      } else {
        px(tx, ty, col);
      }
    }

    // Main gleaming white-gold arrow flying along the arc
    if (cycle <= 20) {
      const hx = ax(u), hy = ay(u);
      const dx = ax(Math.min(1, u + 0.05)) - hx;
      const dy = ay(Math.min(1, u + 0.05)) - hy;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const nx = -uy, ny = ux;
      part(() => {
        // Crisp chunky chevron arrowhead + sleek short glowing shaft
        poly([
          [hx + ux * 4.5, hy + uy * 4.5],
          [hx - ux * 1.0 + nx * 4.2, hy - uy * 1.0 + ny * 4.2],
          [hx - ux * 0.4 + nx * 1.4, hy - uy * 0.4 + ny * 1.4],
          [hx - ux * 4.8 + nx * 1.4, hy - uy * 4.8 + ny * 1.4],
          [hx - ux * 4.8 - nx * 1.4, hy - uy * 4.8 - ny * 1.4],
          [hx - ux * 0.4 - nx * 1.4, hy - uy * 0.4 - ny * 1.4],
          [hx - ux * 1.0 - nx * 4.2, hy - uy * 1.0 - ny * 4.2]
        ], (x, y) => {
          const dist = Math.hypot(x - hx, y - hy);
          return dist < 2.2 ? SP : dist < 3.8 ? GOLD[2] : GOLD[1];
        });
      }, INK);
    }

    // Sparkling burst when arrow lands near the right green bubble
    if (cycle >= 17 && cycle <= 23) {
      const r = [1, 2, 3, 4, 3, 2, 1][cycle - 17];
      drawStar(47, 23, r, GOLD[1]);
    }
    // Tiny secondary twinkle above left blue bubble on launch
    if (cycle >= 0 && cycle <= 5) {
      const r = [1, 2, 2, 1, 1, 0][cycle];
      if (r > 0) drawStar(17, 25, r, BLU[4]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return caption_language_bubble_16bit;
},
function(){
const curved_wooden_screen_16bit = (() => {
  // 波打つ木格子の曲面板仕切り 12fps・48コマ
  const N = 68;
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
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = rgb("#2b1912");
  const WOOD = [
    rgb("#5a361c"), rgb("#7d4f2a"), rgb("#a6703f"),
    rgb("#cb9860"), rgb("#e8c088"), rgb("#f8deb2"), rgb("#fff4da")
  ];
  const FOOT = rgb("#3a241a");
  const SP = rgb("#fff8e8");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Smooth S-curve standing divider profile across u in [0, 1]
  function curveAt(u) {
    const x = 9 + u * 50;
    const z = Math.sin(u * Math.PI * 2 - 0.15); // +1 front crest, -1 back trough
    const yTop = 16 + z * 4.8;
    const yBot = 52 + z * 4.8;
    const slope = Math.cos(u * Math.PI * 2 - 0.15);
    return { x, z, yTop, yBot, slope };
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    // Traveling sunlight direction sweeping gracefully left <-> right
    const lightX = 0.5 + Math.sin(ph) * 0.45;
    const slatCount = 17;

    // Tiny stabilizing wooden foot pads underneath the two wave crests & trough
    for (const uFoot of [0.22, 0.78]) {
      const c = curveAt(uFoot);
      part(() => {
        rect(Math.round(c.x - 3), Math.round(c.yBot + 2), 6, 3, FOOT);
        rect(Math.round(c.x - 2), Math.round(c.yBot + 2), 4, 1, WOOD[1]);
      }, INK);
    }

    // Build ordered slats sorted back-to-front by z depth for crisp occlusion
    const slats = [];
    for (let i = 0; i < slatCount; i++) {
      const u = i / (slatCount - 1);
      const c = curveAt(u);
      slats.push({ i, u, ...c });
    }
    slats.sort((a, b) => a.z - b.z);

    // Draw top & bottom curved S-rails behind/around slats (bottom rail first, slats, then top rail)
    part(() => {
      for (let k = 0; k <= 100; k++) {
        const u = k / 100;
        const c = curveAt(u);
        const lDist = Math.abs(u - lightX);
        const glow = Math.max(0, 1 - lDist / 0.25);
        const rCol = WOOD[Math.min(6, Math.floor(2.2 + c.z * 0.9 + glow * 2.5))];
        rect(Math.round(c.x), Math.round(c.yBot - 2), 2, 4, rCol);
        px(c.x, c.yBot + 2, WOOD[0]);
      }
    }, INK);

    // Each slender vertical wooden slat catches the rotating light wave!
    for (const s of slats) {
      const lDist = Math.abs(s.u - lightX);
      const sheen = Math.max(0, 1 - lDist / 0.22);
      const normalLight = 0.45 + s.z * 0.22 - s.slope * 0.22 + sheen * 0.42;
      const baseIdx = Math.max(0, Math.min(5, Math.floor(normalLight * 4.8)));
      const w = Math.abs(s.slope) < 0.45 ? 3 : 2;
      const sx = Math.round(s.x - w * 0.5);
      const y0 = Math.round(s.yTop);
      const y1 = Math.round(s.yBot);
      part(() => {
        for (let y = y0; y <= y1; y++) {
          const grain = Math.sin(y * 0.55 + s.i * 1.9) > 0.72 ? -1 : 0;
          for (let dx = 0; dx < w; dx++) {
            const bevel = dx === 0 ? 1 : dx === w - 1 ? -1 : 0;
            const cIdx = Math.max(0, Math.min(6, baseIdx + bevel + grain));
            // Add crisp vertical sunlight grain highlight streak near sheen center
            if (sheen > 0.72 && dx === 0 && (y + s.i) % 5 !== 0) {
              px(sx + dx, y, WOOD[6]);
            } else {
              px(sx + dx, y, WOOD[cIdx]);
            }
          }
        }
        // Dark joinery notch shadows at top and bottom rail connections
        px(sx, y0 + 2, WOOD[0]);
        px(sx, y1 - 2, WOOD[0]);
      }, INK);
    }

    // Crisp continuous top S-curve rail capping all slats
    part(() => {
      for (let k = 0; k <= 100; k++) {
        const u = k / 100;
        const c = curveAt(u);
        const lDist = Math.abs(u - lightX);
        const glow = Math.max(0, 1 - lDist / 0.25);
        const topC = WOOD[Math.min(6, Math.floor(3.4 + c.z * 0.8 + glow * 2.2))];
        const sideC = WOOD[Math.min(5, Math.floor(2.0 + c.z * 0.8 + glow * 1.8))];
        px(c.x, Math.round(c.yTop - 3), topC);
        px(c.x, Math.round(c.yTop - 2), topC);
        px(c.x, Math.round(c.yTop - 1), sideC);
        px(c.x, Math.round(c.yTop), WOOD[1]);
      }
    }, INK);

    // Subtle traveling specular sparkle on top rail crest
    const spU = Math.max(0.08, Math.min(0.92, lightX));
    const spC = curveAt(spU);
    if (Math.sin(ph * 2) > -0.3) {
      px(spC.x, Math.round(spC.yTop - 3), SP);
      px(spC.x - 1, Math.round(spC.yTop - 3), SP);
      px(spC.x + 1, Math.round(spC.yTop - 3), SP);
      px(spC.x, Math.round(spC.yTop - 4), SP);
      px(spC.x, Math.round(spC.yTop - 2), WOOD[5]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curved_wooden_screen_16bit;
},
function(){
const metal_book_daruma_pin_16bit = (() => {
  // 厚みのある本を挟む大口クリップ（赤い扇形メタル目玉クリップ）12fps・48コマ
  const N = 68;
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
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = rgb("#251520");
  const RED = [
    rgb("#5a0f1c"), rgb("#8f1a28"), rgb("#c92c34"),
    rgb("#ee5248"), rgb("#ff8a7c"), rgb("#ffc8be")
  ];
  const CAV = rgb("#32101a");
  const SIL = [
    rgb("#323d4e"), rgb("#596a80"), rgb("#90a2b8"),
    rgb("#c8d6e6"), rgb("#f2f8ff"), rgb("#ffffff")
  ];
  const SP = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) {
          xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn);
      }
    }
  }
  function eraseOval(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        const ix = Math.round(x), iy = Math.round(y);
        if (ix >= 3 && iy >= 3 && ix <= N - 4 && iy <= N - 4) cur[iy * N + ix] = 0;
      }
    }
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawStar(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? SIL[3] : SP);
      px(cx, cy + i, Math.abs(i) === r ? SIL[3] : SP);
    }
    px(cx, cy, SP);
  }

  function render(f) {
    // Expressive chomp animation (pakutto! open -> snap shut -> gentle second bite)
    let jawOpen = 0;
    if (f >= 6 && f < 14) jawOpen = Math.sin((f - 6) / 8 * Math.PI * 0.5);
    else if (f >= 14 && f < 22) jawOpen = 1;
    else if (f >= 22 && f < 27) jawOpen = Math.cos((f - 22) / 5 * Math.PI * 0.5);
    else if (f >= 32 && f < 39) jawOpen = 0.45 * Math.sin((f - 32) / 7 * Math.PI);

    const sheenX = 12 + ((f * 2.1) % 48);
    const cx = 34;

    // 1. Back red fan ear (top handle tab with circular hanging hole!)
    const tabPinch = jawOpen * 1.4;
    part(() => {
      // Rounded dome-fan ear behind hinge
      poly([
        [cx - 12, 31],
        [cx - 15 + tabPinch, 19],
        [cx - 9, 10],
        [cx, 8],
        [cx + 9, 10],
        [cx + 15 - tabPinch, 19],
        [cx + 12, 31]
      ], (x, y) => {
        const band = Math.abs(x + (y - 18) * 0.5 - sheenX) < 3.5 ? 1.6 : 0;
        const l = (30 - y) / 24 + (cx - x) / 36;
        return RED[Math.max(0, Math.min(5, Math.floor(l * 3.8 + band)))];
      });
      // Embossed rim border sheen
      oval(cx, 15, 7, 5, (x, y, u, v) => v < -0.5 ? RED[4] : RED[3]);
      // Classic daruma clip small round hanging hole punched cleanly through!
      eraseOval(cx, 16, 3.6, 3.4);
    }, INK);
    // Crisp dark ink ring around inner hanging hole
    for (let a = 0; a < 36; a++) {
      const ang = a * Math.PI * 2 / 36;
      const hx = cx + Math.cos(ang) * 3.9;
      const hy = 16 + Math.sin(ang) * 3.7;
      px(hx, hy, INK);
    }

    // 2. Dark inner mouth cavity + lower back red gripping jaw
    const openPx = jawOpen * 6.5;
    part(() => {
      poly([
        [cx - 21, 34],
        [cx + 21, 34],
        [cx + 24, 50 + openPx * 0.4],
        [cx + 20, 54 + openPx * 0.4],
        [cx - 20, 54 + openPx * 0.4],
        [cx - 24, 50 + openPx * 0.4]
      ], (x, y) => {
        if (y < 43) return CAV;
        return y > 51 + openPx * 0.4 ? SIL[3] : RED[0];
      });
      // Subtle lower steel jaw teeth lip peeking inside
      rect(cx - 20, Math.round(52 + openPx * 0.4), 40, 2, SIL[2]);
      rect(cx - 19, Math.round(53 + openPx * 0.4), 38, 1, SIL[4]);
    }, INK);

    // 3. Front large flared red-enameled fan jaw (hinges near y=33)
    const frontY = 48 - openPx * 0.38;
    part(() => {
      poly([
        [cx - 16, 33],
        [cx + 16, 33],
        [cx + 25, frontY],
        [cx + 22, frontY + 4],
        [cx - 22, frontY + 4],
        [cx - 25, frontY]
      ], (x, y) => {
        const band = Math.abs(x + (y - 38) * 0.6 - sheenX) < 3.6 ? 2 : 0;
        const v = (y - 33) / (frontY - 29 || 1);
        const shade = v < 0.25 ? 2 : v < 0.6 ? 3 : v < 0.85 ? 2 : 1;
        return RED[Math.max(0, Math.min(5, shade + band))];
      });
      // Glossy enamel rim strip near gripping front lip
      for (let x = cx - 22; x <= cx + 22; x++) {
        px(x, Math.round(frontY + 1), Math.abs(x - sheenX) < 6 ? RED[5] : RED[4]);
        px(x, Math.round(frontY + 3), SIL[3]);
      }
      // Left/right flared fan side highlight creases
      for (let k = 0; k < 10; k++) {
        px(cx - 15 - k * 0.6, 36 + k, RED[4]);
        px(cx + 15 + k * 0.6, 36 + k, RED[1]);
      }
      // Cute subtle center embossed crease mark
      rect(cx - 8, 39, 16, 1, RED[1]);
      rect(cx - 7, 40, 14, 1, RED[4]);
    }, INK);

    // 4. Prominent silver coiled wire spring barrel across hinge waist
    part(() => {
      rect(cx - 19, 29, 38, 7, (x, y) => {
        const v = (y - 29) / 6;
        // Diagonal coiled steel spring grooves
        const coil = ((x + y * 0.6) % 4) < 1.2;
        const sheen = Math.abs(x - sheenX) < 4.5 ? 2 : 0;
        if (coil) return SIL[Math.max(0, 1 + (sheen ? 1 : 0))];
        const base = v < 0.22 ? 4 : v < 0.5 ? 3 : v < 0.78 ? 2 : 1;
        return SIL[Math.min(5, base + sheen)];
      });
      // Rounded silver barrel end caps
      oval(cx - 19, 32.5, 2.3, 3.6, (x, y, u, v) => v < 0 ? SIL[4] : SIL[1]);
      oval(cx + 19, 32.5, 2.3, 3.6, (x, y, u, v) => v < 0 ? SIL[3] : SIL[0]);
      // Crisp continuous upper chrome glint line
      for (let x = cx - 17; x <= cx + 17; x++) {
        px(x, 30, Math.abs(x - sheenX) < 5 ? SP : SIL[4]);
      }
    }, INK);

    // Bright glint sparkles popping along silver spring & red enamel
    if (f >= 18 && f <= 26) {
      const r = [0, 1, 2, 3, 3, 2, 1, 1, 0][f - 18];
      if (r > 0) drawStar(Math.round(Math.max(18, Math.min(50, sheenX))), 30, r);
    }
    if (f >= 2 && f <= 9) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][f - 2];
      if (r > 0) drawStar(cx - 10, 12, r);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return metal_book_daruma_pin_16bit;
},
function(){
const cactus_blossom_golem_16bit = (() => {
  // 頭の花が咲く丸いサボテン小人 12fps・48コマ
  const N = 68;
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
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = rgb("#1b221e");
  const GRN = [rgb("#123c24"), rgb("#1f6838"), rgb("#36984c"), rgb("#60c866"), rgb("#a2ea8c")];
  const FLR = [rgb("#641022"), rgb("#a81c36"), rgb("#e03446"), rgb("#ff666c"), rgb("#ffb8b4")];
  const GLD = [rgb("#b06810"), rgb("#f4be24"), rgb("#fff282")];
  const SPN = rgb("#f6f8ec");
  const CHK = rgb("#ff90a2");
  const SHD = rgb("#1b221e");
  const PUFF = rgb("#eef4ea");
  const SP = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    // Two cheerful hops per 48 frames (24f cycle per hop!)
    const h = f % 24;
    let jumpY = 0, sx = 1, sy = 1, armLift = 0, flowerSway = 0, flowerBob = 0;
    if (h < 4) {
      // Anticipation squash crouch
      const u = h / 4;
      sx = 1 + u * 0.12;
      sy = 1 - u * 0.12;
      armLift = -2 * u;
      flowerSway = -1.2 * u;
    } else if (h < 15) {
      // Joyful airborne arc!
      const u = (h - 4) / 11;
      jumpY = Math.sin(u * Math.PI) * 8.5;
      sx = 1 - Math.sin(u * Math.PI) * 0.08;
      sy = 1 + Math.sin(u * Math.PI) * 0.1;
      armLift = Math.sin(u * Math.PI) * 5.0;
      flowerSway = Math.sin(u * Math.PI * 2) * 2.2 + (f < 24 ? 1.5 : -1.5) * Math.sin(u * Math.PI);
      flowerBob = -Math.cos(u * Math.PI) * 1.6;
    } else if (h < 20) {
      // Soft bouncy landing squash
      const u = (h - 15) / 5;
      const damp = Math.sin(u * Math.PI);
      sx = 1 + damp * 0.13;
      sy = 1 - damp * 0.12;
      armLift = -damp * 2.2;
      flowerSway = (f < 24 ? -1 : 1) * damp * 2.4;
      flowerBob = damp * 1.5;
    } else {
      flowerSway = Math.sin((h - 20) * 0.8) * 0.8;
    }

    const blink = (f >= 38 && f <= 41);
    const cx = 34;
    const baseFeetY = 54 - jumpY;
    const bodyCy = baseFeetY - 17 * sy;
    const rx = 15.8 * sx, ry = 13.8 * sy;

    // Ground contact shadow (shrinks cleanly while jumping)
    const shScale = 1 - jumpY * 0.045;
    oval(cx, 57, 14.5 * shScale, 3.0 * shScale, SHD);

    // Cute tiny landing puff dust sprites
    if (h >= 15 && h <= 18) {
      const d = (h - 15) * 2.5;
      oval(cx - 12 - d, 56, 2.2, 1.5, PUFF);
      oval(cx + 12 + d, 56, 2.2, 1.5, PUFF);
    }

    // Two short sturdy rounded little feet
    const footSpread = 6.5 * sx;
    const leftLift = h >= 6 && h <= 13 ? 1.5 : 0;
    part(() => {
      oval(cx - footSpread, baseFeetY - leftLift, 4.2, 3.5, (x, y, u, v) => {
        return v > 0.35 ? GRN[0] : v > -0.2 ? GRN[1] : GRN[2];
      });
      oval(cx + footSpread, baseFeetY - (h >= 6 && h <= 13 ? 0.5 : 0), 4.2, 3.5, (x, y, u, v) => {
        return v > 0.35 ? GRN[0] : v > -0.2 ? GRN[1] : GRN[2];
      });
    }, INK);

    // Cute stubby waving cactus bud arms on sides
    const armY = bodyCy + 1 - armLift;
    part(() => {
      oval(cx - rx - 3, armY, 4.6, 3.8, (x, y, u, v) => {
        const l = -0.4 * u - 0.6 * v + 0.55;
        return GRN[Math.max(0, Math.min(4, Math.floor(l * 4.2)))];
      });
      px(cx - rx - 6, armY - 2, SPN);
      px(cx - rx - 7, armY - 3, SPN);
      oval(cx + rx + 3, armY, 4.6, 3.8, (x, y, u, v) => {
        const l = -0.4 * u - 0.6 * v + 0.45;
        return GRN[Math.max(0, Math.min(3, Math.floor(l * 4.0)))];
      });
      px(cx + rx + 6, armY - 2, SPN);
      px(cx + rx + 7, armY - 3, SPN);
    }, INK);

    // Main plump spherical barrel cactus body with signature vertical ribs!
    part(() => {
      oval(cx, bodyCy, rx, ry, (x, y, u, v) => {
        // 5 vertical sculpted cactus ribs around sphere front
        const ribPhase = Math.sin(u * Math.PI * 2.75);
        const isValley = ribPhase < -0.78;
        const crest = ribPhase > 0.35 ? 1 : 0;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = -0.38 * u - 0.55 * v + 0.62 * z;
        if (isValley && v > -0.82 && v < 0.85) return GRN[0];
        const idx = Math.floor(l * 4.2 + crest * 0.65);
        return GRN[Math.max(1, Math.min(4, idx))];
      });

      // Small crisp white spine tufts planted along outer ribs!
      const spineSpots = [
        [-0.88, -0.35, -1, -1], [-0.95, 0.15, -1, 0],
        [0.88, -0.35, 1, -1], [0.95, 0.15, 1, 0],
        [-0.45, -0.68, -1, -1], [0.45, -0.68, 1, -1],
        [-0.58, 0.42, -1, 0], [0.58, 0.42, 1, 0]
      ];
      for (const s of spineSpots) {
        const sxp = Math.round(cx + s[0] * rx);
        const syp = Math.round(bodyCy + s[1] * ry);
        px(sxp, syp, SPN);
        px(sxp + s[2], syp + s[3], SPN);
        if (Math.abs(s[0]) > 0.8) px(sxp + s[2] * 2, syp + s[3] - 1, SPN);
      }
      // Subtle top-left gloss dot on rib crest
      rect(Math.round(cx - 5), Math.round(bodyCy - 9 * sy), 2, 2, GRN[4]);

      // Adorable RPG monster face!
      const faceY = bodyCy + 1;
      if (blink) {
        rect(cx - 8, Math.round(faceY), 4, 1, INK);
        rect(cx + 4, Math.round(faceY), 4, 1, INK);
      } else {
        // Big glossy oval eyes
        oval(cx - 6, faceY, 2.2, 2.8, INK);
        oval(cx + 6, faceY, 2.2, 2.8, INK);
        px(cx - 7, faceY - 1, SP);
        px(cx + 5, faceY - 1, SP);
      }
      // Cute rosy cheeks
      rect(cx - 10, Math.round(faceY + 3), 3, 2, CHK);
      rect(cx + 7, Math.round(faceY + 3), 3, 2, CHK);
      // Little happy mouth (opens into tiny 'o' when airborne!)
      if (jumpY > 3.5) {
        oval(cx, faceY + 4, 1.8, 2.0, FLR[0]);
        px(cx, faceY + 5, FLR[3]);
      } else {
        px(cx - 2, faceY + 3, INK);
        rect(cx - 1, faceY + 4, 3, 1, INK);
        px(cx + 2, faceY + 3, INK);
      }
    }, INK);

    // Vibrant crimson-red blossom crowning top of head (sways dynamically!)
    const fx = cx + flowerSway;
    const fy = bodyCy - ry - 3 + flowerBob;
    part(() => {
      // Green little calyx cradle leaves under flower
      oval(fx - 4, fy + 4, 3.8, 2.2, GRN[2]);
      oval(fx + 4, fy + 4, 3.8, 2.2, GRN[1]);
      // 5 lush plump rounded red petals radiating around center
      const petals = [
        [-6.5, -0.5, 4.6, 3.8],
        [6.5, -0.5, 4.6, 3.8],
        [-4.2, -5.2, 4.2, 4.0],
        [4.2, -5.2, 4.2, 4.0],
        [0, 2.8, 4.5, 3.4]
      ];
      for (const p of petals) {
        oval(fx + p[0], fy + p[1], p[2], p[3], (x, y, u, v) => {
          const l = -0.35 * u - 0.55 * v + 0.55;
          return FLR[Math.max(1, Math.min(4, Math.floor(l * 4.2)))];
        });
      }
      // Sunny golden stamen center
      oval(fx, fy - 1.5, 3.4, 2.8, (x, y, u, v) => {
        return (-u - v > 0.3) ? GLD[2] : (-u - v > -0.3) ? GLD[1] : GLD[0];
      });
      px(fx - 1, fy - 2, SP);
    }, INK);
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cactus_blossom_golem_16bit;
},
function(){
const melon_ball_fizz_glass_16bit = (() => {
  // 丸メロン球が浮かぶメロンフィズ 12fps・48コマ
  const N = 68;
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
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = rgb("#16282a");
  const SODA = [rgb("#0a4a2c"), rgb("#107e42"), rgb("#22b858"), rgb("#54e66c"), rgb("#a6ff96")];
  const FOAM = [rgb("#b6f6c4"), rgb("#e0ffea"), rgb("#ffffff")];
  const MEL = [rgb("#9a3c10"), rgb("#d4661a"), rgb("#f4922c"), rgb("#ffbe5c"), rgb("#ffe8a6")];
  const GLS = [rgb("#6aa2ba"), rgb("#a6d8ec"), rgb("#d8f4ff"), rgb("#ffffff")];
  const ICE = [rgb("#40a878"), rgb("#7ee8a8"), rgb("#ceffe0")];
  const SP = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn);
      }
    }
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawStar(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) === r ? FOAM[1] : SP);
      px(cx, cy + i, Math.abs(i) === r ? FOAM[1] : SP);
    }
    px(cx, cy, SP);
  }

  // Rising fizz bubble descriptors [baseX, period, phaseOffset, radius]
  const bubbles = [
    [25, 24, 0, 1.3], [30, 32, 8, 1.7], [36, 20, 4, 1.1],
    [41, 28, 14, 1.6], [28, 18, 11, 1.0], [38, 36, 20, 1.4],
    [33, 24, 16, 1.2], [43, 22, 6, 1.0], [26, 30, 22, 1.2]
  ];

  function melonBall(cx, cy, r) {
    part(() => {
      oval(cx, cy, r, r * 0.94, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = -0.45 * u - 0.55 * v + 0.65 * z;
        // Subtle juicy pulp grain texture
        const tex = ((x * 5 + y * 9) % 11 === 0) ? -1 : 0;
        const idx = Math.max(0, Math.min(4, Math.floor((l + 0.15) * 4.0) + tex));
        return MEL[idx];
      });
      // Crisp bright glossy highlight dot on juicy melon sphere
      px(Math.round(cx - r * 0.36), Math.round(cy - r * 0.36), SP);
      px(Math.round(cx - r * 0.2), Math.round(cy - r * 0.36), MEL[4]);
    }, INK);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const cx = 34;

    // 1. Back glass rim curve behind melon balls
    part(() => {
      oval(cx, 19.5, 14.5, 3.6, (x, y, u, v) => v < 0 ? GLS[2] : GLS[1]);
    }, INK);

    // 2. Three juicy round carved melon balls bobbing gently at the soda surface!
    const bobL = Math.sin(ph * 2) * 1.3;
    const bobM = Math.sin(ph * 2 + 1.8) * 1.5;
    const bobR = Math.sin(ph * 2 + 3.6) * 1.2;

    // Back center melon ball first
    melonBall(cx, 15.5 + bobM, 5.4);
    // Front left & right melon balls nestled snugly side by side
    melonBall(cx - 6.8, 17.8 + bobL, 5.0);
    melonBall(cx + 6.8, 18.2 + bobR, 5.0);

    // 3. Tall slender transparent glass body filled with electric emerald melon soda
    part(() => {
      for (let y = 19; y <= 57; y++) {
        const t = (y - 19) / 38;
        const hw = 14.5 - t * 2.0; // subtle classic highball taper
        const x0 = Math.round(cx - hw);
        const x1 = Math.round(cx + hw);
        for (let x = x0; x <= x1; x++) {
          const u = (x - cx) / hw;
          // Heavy clear glass side walls & thick base (strictly opaque!)
          if (y >= 52) {
            const vB = (y - 52) / 5;
            if (Math.abs(u) > 0.86 || vB > 0.78) px(x, y, GLS[0]);
            else if (vB > 0.45) px(x, y, GLS[2]);
            else px(x, y, GLS[1]);
          } else if (Math.abs(u) > 0.85) {
            px(x, y, u < 0 ? GLS[2] : GLS[0]);
          } else if (y < 23.5) {
            // Bubbly pale green-white fizzy foam collar cradling the melon balls
            const foamWave = Math.sin(x * 0.7 + ph * 2) * 1.0;
            if (y < 22 + foamWave) px(x, y, y < 20.5 ? FOAM[2] : FOAM[1]);
            else px(x, y, FOAM[0]);
          } else {
            // Vivid emerald-lime soda gradient (bright top glow -> deep cool base)
            const sodat = (y - 23) / 29;
            let idx = Math.floor((1 - sodat) * 3.6 + (1 - Math.abs(u)) * 0.85);
            if (Math.abs(u) > 0.68) idx -= 1;
            px(x, y, SODA[Math.max(0, Math.min(4, idx))]);
          }
        }
      }

      // Two crisp floating ice cubes submerged inside green soda (opaque pale tint!)
      const iceY1 = 29 + Math.round(Math.sin(ph + 0.5) * 0.8);
      rect(cx - 8, iceY1, 7, 7, (x, y) => {
        if (y === iceY1 || x === cx - 8) return ICE[2];
        if (y === iceY1 + 6 || x === cx - 2) return ICE[0];
        return ICE[1];
      });
      const iceY2 = 38 + Math.round(Math.sin(ph + 2.4) * 0.8);
      rect(cx + 1, iceY2, 7, 7, (x, y) => {
        if (y === iceY2 || x === cx + 1) return ICE[2];
        if (y === iceY2 + 6 || x === cx + 7) return ICE[0];
        return ICE[1];
      });

      // Continuous rising carbonation fizz bubbles!
      for (const b of bubbles) {
        const u = ((f + b[2]) % b[1]) / b[1];
        const by = 51 - u * 27;
        const bx = b[0] + Math.sin(u * Math.PI * 3 + b[2]) * 1.1;
        if (b[3] >= 1.4) {
          oval(bx, by, b[3], b[3], (x, y, uu, vv) => (-uu - vv > 0.3 ? SP : FOAM[1]));
        } else {
          px(bx, by, SP);
          px(bx, by + 1, FOAM[0]);
        }
      }

      // Front glass lip reflection curve below foam collar
      for (let x = cx - 13; x <= cx + 13; x++) {
        const u = (x - cx) / 13.5;
        const ly = Math.round(21.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.2);
        px(x, ly, Math.abs(u) < 0.4 ? SP : GLS[2]);
      }

      // Crisp tall solid white glass specular reflection streaks on left & right
      for (let y = 24; y <= 50; y++) {
        const t = (y - 24) / 26;
        const lx = Math.round(cx - 11.2 + t * 1.4);
        px(lx, y, SP);
        if (y % 4 !== 0 && y < 44) px(lx + 1, y, GLS[2]);
        const rx = Math.round(cx + 10.6 - t * 1.3);
        if (y % 3 !== 0) px(rx, y, GLS[1]);
      }

      // Heavy bottom oval rim base highlight
      oval(cx, 57, 12.2, 2.5, (x, y, u, v) => v > 0.25 ? GLS[0] : GLS[1]);
      for (let x = cx - 8; x <= cx + 8; x++) px(x, 55, GLS[2]);
    }, INK);

    // Popping crisp white fizz sparkles above the rim & melon balls!
    const pop1 = (f + 4) % 16;
    if (pop1 < 8) {
      const py = 12 - pop1 * 0.6;
      if (pop1 < 5) oval(cx - 9, py, 1.3, 1.3, SP);
      else drawStar(cx - 9, py, 1);
    }
    const pop2 = (f + 12) % 20;
    if (pop2 < 9) {
      const py = 11 - pop2 * 0.55;
      if (pop2 < 6) oval(cx + 11, py, 1.1, 1.1, FOAM[2]);
      else px(cx + 11, py, SP);
    }
    // Periodic bright sparkle twinkle on front melon ball rim
    if (f >= 18 && f <= 26) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0, 0][f - 18];
      if (r > 0) drawStar(cx + 5, 13, r);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return melon_ball_fizz_glass_16bit;
},
function(){
const orrery_gear_planetary_16bit = (() => {
  // 歯車で回る真鍮の太陽月地球儀 12fps・48コマ
  const N = 68;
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
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = rgb("#241715");
  const BRASS = [rgb("#593712"), rgb("#8c5c19"), rgb("#c48e2c"), rgb("#eac054"), rgb("#fff09c")];
  const WOOD = [rgb("#301b14"), rgb("#4f2d20"), rgb("#764632")];
  const SUN = [rgb("#a43c08"), rgb("#df7212"), rgb("#ffb224"), rgb("#ffe864"), rgb("#fffde0")];
  const SEA = [rgb("#0e347a"), rgb("#1c60c0"), rgb("#3ea2f4"), rgb("#96deff")];
  const LAND = [rgb("#247e44"), rgb("#4bc462")];
  const MOON = [rgb("#6c7688"), rgb("#a6b4c4"), rgb("#dce6f2"), rgb("#ffffff")];
  const SP = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cap(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r * r) px(x, y, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn);
      }
    }
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
    }
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // Crisp flat-faced brass cogwheel so teeth & spokes read unmistakably!
  function drawGear(cx, cy, rOuter, rInner, teeth, rot) {
    part(() => {
      // Dark recess cutout inside gear ring
      for (let i = 0; i < teeth; i++) {
        const a = rot + i * Math.PI * 2 / teeth;
        const tx = cx + Math.cos(a) * (rOuter + 1.1);
        const ty = cy + Math.sin(a) * (rOuter + 1.1);
        rect(Math.round(tx - 1), Math.round(ty - 1), 2, 2, Math.sin(a) < 0 ? BRASS[3] : BRASS[2]);
      }
      oval(cx, cy, rOuter, rOuter, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < rInner) {
          // 4 crisp rotating spokes inside dark gear cutout
          const ang = Math.atan2(v, u) - rot;
          const spoke = Math.abs(Math.sin(ang * 2)) < 0.28;
          if (d < 0.28) return BRASS[3];
          return spoke ? BRASS[2] : WOOD[0];
        }
        const l = -0.45 * u - 0.55 * v + 0.58;
        return BRASS[Math.max(1, Math.min(4, Math.floor(l * 4.2)))];
      });
      // Center steel/brass axle pin
      px(cx, cy, BRASS[4]);
    }, INK);
  }
  function drawSun(cx, cy, f) {
    const pulse = (f % 16) < 8 ? 1 : 0;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + f * 0.04;
      const rr = (i % 2 === 0 ? 10.6 : 8.8) + (i % 2 === pulse ? 1.1 : 0);
      px(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, i % 2 === 0 ? SUN[3] : SUN[2]);
      px(cx + Math.cos(a) * (rr - 1.3), cy + Math.sin(a) * (rr - 1.3), SUN[4]);
    }
    part(() => {
      oval(cx, cy, 7.6, 7.6, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        const l = -0.35 * u - 0.45 * v + (1 - d) * 0.85;
        if (l > 0.84) return SUN[4];
        if (l > 0.56) return SUN[3];
        if (l > 0.28) return SUN[2];
        if (l > 0.05) return SUN[1];
        return SUN[0];
      });
      px(cx - 3, cy - 3, SP);
      px(cx - 2, cy - 3, SUN[4]);
    }, SUN[0]);
  }
  function drawEarth(ex, ey, rot) {
    part(() => {
      oval(ex, ey, 4.9, 4.9, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = -0.45 * u - 0.5 * v + 0.65 * z;
        const lon = Math.atan2(u, z) + rot;
        const isLand = (Math.sin(lon * 2.1 + v * 2.0) + Math.cos(v * 3.1 - lon)) > 0.82;
        if (v < -0.78) return SP;
        if (isLand) return l > 0.45 ? LAND[1] : LAND[0];
        return SEA[Math.max(0, Math.min(3, Math.floor(l * 3.4)))];
      });
      px(ex - 2, ey - 2, SP);
    }, INK);
  }
  function drawMoon(mx, my) {
    part(() => {
      oval(mx, my, 2.4, 2.4, (x, y, u, v) => {
        const l = -0.45 * u - 0.5 * v + 0.55;
        return MOON[Math.max(0, Math.min(3, Math.floor(l * 3.5)))];
      });
      px(mx + 1, my + 1, MOON[1]);
      px(mx - 1, my - 1, SP);
    }, INK);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const cx = 34, sunY = 21;
    const eAng = ph + 0.55;
    const mAng = ph * 2 - 0.4;
    const ex = cx + Math.cos(eAng) * 20;
    const ey = sunY + Math.sin(eAng) * 6.2;
    const mx = ex + Math.cos(mAng) * 7.6;
    const my = ey + Math.sin(mAng) * 3.3;

    // 1. Clean stepped dark-walnut pedestal base (crisp contrast behind bright brass gears!)
    part(() => {
      oval(cx, 56, 23, 4.6, (x, y, u, v) => v > 0.2 ? WOOD[0] : WOOD[1]);
      oval(cx, 54, 22, 3.8, (x, y, u, v) => (-u - v > 0.15 ? WOOD[2] : WOOD[1]));
      // Clean recessed dark gear-box strip behind the 3 cogwheels
      rect(cx - 20, 41, 40, 12, (x, y) => {
        if (y === 41) return BRASS[2];
        if (y === 52) return WOOD[0];
        return WOOD[0];
      });
      // Outer brass cap pillars framing left/right sides of pedestal
      rect(cx - 21, 41, 3, 12, BRASS[2]);
      rect(cx + 18, 41, 3, 12, BRASS[1]);
    }, INK);

    // 2. Three clearly separated, crisp interlocking brass cogwheels!
    // Left (CW) <-> Center large (CCW) <-> Right (CW)
    drawGear(cx - 13, 47, 5.1, 0.58, 8, ph * 2);
    drawGear(cx + 13, 47, 5.1, 0.58, 8, ph * 2 + 0.35);
    drawGear(cx, 47, 6.7, 0.62, 10, -ph * 2 + 0.2);

    // Brass elliptical orbit track ring behind sun/planet
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      if (Math.sin(a) >= 0) continue;
      px(cx + Math.cos(a) * 20, sunY + Math.sin(a) * 6.2, BRASS[2]);
    }

    // Vertical brass drive spindle rising from center gear to Sun
    part(() => {
      rect(cx - 2, sunY + 3, 4, 17, (x) => (x < cx ? BRASS[4] : x === cx ? BRASS[3] : BRASS[1]));
      oval(cx, 33, 3.6, 1.8, BRASS[3]);
    }, INK);

    const drawEarthSystem = () => {
      part(() => {
        cap(cx, 33, ex, 33, 1.0, BRASS[3]);
        cap(ex, 33, ex, ey, 1.0, BRASS[2]);
      }, INK);
      if (Math.sin(mAng) < 0) {
        part(() => cap(ex, ey, mx, my, 0.7, BRASS[2]), INK);
        drawMoon(mx, my);
        drawEarth(ex, ey, ph);
      } else {
        drawEarth(ex, ey, ph);
        part(() => cap(ex, ey, mx, my, 0.7, BRASS[3]), INK);
        drawMoon(mx, my);
      }
    };

    if (Math.sin(eAng) < 0) {
      drawEarthSystem();
      drawSun(cx, sunY, f);
    } else {
      drawSun(cx, sunY, f);
      drawEarthSystem();
    }

    // Front half of brass reference track glint
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      if (Math.sin(a) < 0) continue;
      if (i % 2 === 0) px(cx + Math.cos(a) * 20, sunY + Math.sin(a) * 6.2, i % 4 === 0 ? BRASS[4] : BRASS[2]);
    }

    // Brass rim glint dot on front base edge
    px(cx + Math.round(Math.sin(ph) * 16), 54, SP);
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orrery_gear_planetary_16bit;
},
function(){
const emerald_vine_lash_fx_16bit = (() => {
  // 鋭く走る翡翠の蔦ムチ軌跡 12fps・48コマ
  const N = 68;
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
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = rgb("#0d221c");
  const EM = [
    rgb("#0b3b24"), rgb("#156e3c"), rgb("#24b258"),
    rgb("#5ce670"), rgb("#b8ff8a"), rgb("#f0ffd4"), rgb("#ffffff")
  ];
  const LEAF_DK = [rgb("#0e462a"), rgb("#1a7e44"), rgb("#36bc60")];
  const LEAF_LT = [rgb("#269244"), rgb("#60e26a"), rgb("#baff8e")];
  const SP = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) {
          xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = INK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawLeaf(cx, cy, ang, size, bright) {
    const pal = bright ? LEAF_LT : LEAF_DK;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    part(() => {
      poly([
        [cx - ca * size, cy - sa * size],
        [cx + nx * size * 0.56, cy + ny * size * 0.56],
        [cx + ca * size * 1.15, cy + sa * size * 1.15],
        [cx - nx * size * 0.48, cy - ny * size * 0.48]
      ], (x, y) => {
        const proj = ((x - cx) * nx + (y - cy) * ny);
        if (Math.abs(proj) < 0.65) return pal[2];
        return proj > 0 ? pal[1] : pal[0];
      });
    }, INK);
  }
  function sharpFlash(cx, cy, rMain, rDiag) {
    const rays = [
      [1, 0, rMain], [-1, 0, rMain], [0, 1, rMain], [0, -1, rMain],
      [0.7, 0.7, rDiag], [-0.7, 0.7, rDiag], [0.7, -0.7, rDiag], [-0.7, -0.7, rDiag]
    ];
    part(() => {
      for (const ray of rays) {
        const ux = ray[0], uy = ray[1], L = ray[2];
        if (L < 1) continue;
        const nx = -uy, ny = ux;
        const w = L > rDiag ? 2.1 : 1.3;
        poly([
          [cx - nx * w, cy - ny * w],
          [cx + ux * L, cy + uy * L],
          [cx + nx * w, cy + ny * w]
        ], (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          return d < L * 0.52 ? SP : d < L * 0.78 ? EM[5] : EM[4];
        });
      }
      poly([[cx - 2, cy], [cx, cy - 2], [cx + 2, cy], [cx, cy + 2]], SP);
    }, EM[1]);
  }

  // Sweeping razor-clean S-curve whip spline spanning inside canvas comfortably!
  function sCurve(t) {
    const x = 11 + t * 40;
    const y = 50 - t * 30 - Math.sin(t * Math.PI * 2) * 13.5;
    return [x, y];
  }
  function buildRibbon(startT, endT, segs, widthFn) {
    const leftPts = [], rightPts = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const t = startT + (endT - startT) * u;
      const p = sCurve(t);
      const q = sCurve(Math.min(1, t + 0.015));
      const p0 = sCurve(Math.max(0, t - 0.015));
      const dx = q[0] - p0[0], dy = q[1] - p0[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const w = widthFn(u, t);
      leftPts.push([p[0] + nx * w, p[1] + ny * w]);
      rightPts.push([p[0] - nx * w, p[1] - ny * w]);
    }
    return leftPts.concat(rightPts.reverse());
  }

  const leaves = [
    [0.12, -2, -8, 4.0, -0.8, true],
    [0.24,  7,  7, 4.2,  0.6, false],
    [0.36, -5, -9, 3.6, -1.5, true],
    [0.48,  8, -8, 4.4, -0.3, false],
    [0.64, -4,  9, 4.0,  1.0, true],
    [0.75,  8,  6, 3.6,  0.2, false],
    [0.86, -7, -6, 3.8, -0.9, true]
  ];

  function render(f) {
    // Frame 0 opens RIGHT at peak iconic S-curve lash + crisp tip flash!
    const tLoop = (f + 16) % 48;
    let startT = 0, endT = 1, thickMul = 1, flashScale = 0;

    if (tLoop < 14) {
      const u = tLoop / 14;
      startT = 0;
      endT = 0.25 + 0.75 * (1 - (1 - u) * (1 - u));
      thickMul = 0.9 + Math.sin(u * Math.PI) * 0.22;
      flashScale = u > 0.8 ? (u - 0.8) / 0.2 * 0.7 : 0;
    } else if (tLoop < 28) {
      const u = (tLoop - 14) / 14;
      startT = u * 0.18;
      endT = 1;
      thickMul = 1.05 - u * 0.15;
      flashScale = Math.sin(u * Math.PI * 0.95 + 0.2) * 1.0;
    } else if (tLoop < 40) {
      const u = (tLoop - 28) / 12;
      startT = 0.18 + u * 0.56;
      endT = 1;
      thickMul = 0.88 - u * 0.35;
      flashScale = Math.max(0, 0.65 - u * 0.75);
    } else {
      const u = (tLoop - 40) / 8;
      startT = 0;
      endT = 0.28 + u * 0.1;
      thickMul = 0.75;
      flashScale = 0;
    }

    // 1. Sleek layered calligraphic emerald energy swoosh ribbon (NO blobby discs!)
    part(() => {
      const outer = buildRibbon(startT, endT, 32, (u, t) =>
        Math.max(0.4, (4.8 * (1 - u * 0.68) * (0.28 + 0.72 * Math.sin(u * Math.PI * 0.88))) * thickMul));
      poly(outer, EM[1]);

      const mid = buildRibbon(startT, endT, 32, (u) =>
        Math.max(0.3, (3.2 * (1 - u * 0.64) * (0.25 + 0.75 * Math.sin(u * Math.PI * 0.9))) * thickMul));
      poly(mid, EM[2]);

      const bright = buildRibbon(startT, endT, 32, (u) =>
        Math.max(0.2, (1.9 * (1 - u * 0.58) * Math.sin(u * Math.PI)) * thickMul));
      poly(bright, EM[3]);

      const core = buildRibbon(startT, endT, 32, (u) =>
        Math.max(0.15, (0.9 * Math.sin(u * Math.PI)) * thickMul));
      poly(core, EM[5]);

      // Clean white speed-line gleam running along upper crest
      for (let i = 3; i < 29; i++) {
        const u = i / 32;
        const p = sCurve(startT + (endT - startT) * u);
        if (i % 5 !== 0) px(p[0], p[1] - 1, u > 0.45 ? SP : EM[4]);
      }
    }, INK);

    // 2. Crisp thin trailing thorny vine accent running cleanly along outside of arc
    let prev = null;
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const t = startT + (endT - startT) * u;
      const p = sCurve(t);
      const q = sCurve(Math.min(1, t + 0.02));
      const dx = q[0] - p[0], dy = q[1] - p[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const offset = 3.8 * Math.sin(u * Math.PI * 1.1) * (u < 0.85 ? 1 : 0.4);
      const vx = p[0] + nx * offset;
      const vy = p[1] + ny * offset;
      if (prev) line(prev[0], prev[1], vx, vy, EM[0]);
      if (i > 2 && i < 23 && i % 6 === 0) {
        px(vx + nx * 1.5, vy + ny * 1.5, EM[0]);
        px(vx + nx * 2.5, vy + ny * 2.5, EM[4]);
      }
      prev = [vx, vy];
    }

    // 3. Crisp flying dark & bright spring-green leaves scattering around lash
    const drift = (tLoop / 48) * Math.PI * 2;
    for (let i = 0; i < leaves.length; i++) {
      const lv = leaves[i];
      if (lv[0] > endT + 0.08 && tLoop < 14) continue;
      const anchor = sCurve(lv[0]);
      const spread = (tLoop >= 14 && tLoop < 38) ? 1 + (tLoop - 14) * 0.02 : 0.9;
      const lx = anchor[0] + lv[1] * spread + Math.sin(drift + i) * 1.9;
      const ly = anchor[1] + lv[2] * spread + Math.cos(drift + i * 1.4) * 1.7;
      const ang = lv[4] + Math.sin(drift + i * 0.7) * 0.6;
      drawLeaf(lx, ly, ang, lv[3], lv[5]);
    }

    // 4. Razor-sharp white starburst impact flash at upper-right whip tip!
    const tip = sCurve(endT);
    if (flashScale > 0.12) {
      sharpFlash(tip[0], tip[1], 9.2 * flashScale, 5.6 * flashScale);
      px(tip[0] - 8, tip[1] - 2, SP);
      px(tip[0] + 3, tip[1] - 7, EM[4]);
      px(tip[0] - 3, tip[1] + 7, SP);
    } else {
      px(tip[0], tip[1], SP);
      px(tip[0] - 1, tip[1], EM[4]);
      px(tip[0], tip[1] - 1, EM[4]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emerald_vine_lash_fx_16bit;
},
function(){
const stone_olive_grove_noon_16bit = (() => {
  // 地中海のオリーブ畑と白い石塀 12fps・48コマ（丸角ミニ窓ジオラマ・外周余白6px）
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = rgb("#251728");
  const SKY = [rgb("#4498e8"), rgb("#6cbcf8"), rgb("#a2dcff"), rgb("#d8f0fc")];
  const CLD = [rgb("#dbeaf6"), rgb("#f4faff"), rgb("#ffffff")];
  const HILL = [rgb("#6e9484"), rgb("#94b698"), rgb("#b8ceaa")];
  const EARTH = [rgb("#8e7248"), rgb("#ba9c66"), rgb("#dcc08a"), rgb("#f0dcb2")];
  const TRK = [rgb("#3c302a"), rgb("#5c4e42"), rgb("#847462"), rgb("#ac9c88")];
  // Signature silvery sage-green olive tree leaf ramp
  const OLV = [
    rgb("#264036"), rgb("#406852"), rgb("#669676"),
    rgb("#98be9a"), rgb("#cce0c8"), rgb("#f2faee")
  ];
  // Warm Mediterranean white limestone dry-stone wall
  const STN = [rgb("#6e6862"), rgb("#9e968c"), rgb("#c8c0b4"), rgb("#eae4da"), rgb("#fffaf2")];
  const SP = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  // Diorama rounded-rectangle frame bounds: 56x56 centered => 6px margin all sides!
  const X0 = 6, Y0 = 6, X1 = 61, Y1 = 61, RAD = 6;
  function inFrame(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const dx = Math.max(0, Math.abs(x - 33.5) - (27.5 - RAD));
    const dy = Math.max(0, Math.abs(y - 33.5) - (27.5 - RAD));
    return dx * dx + dy * dy <= RAD * RAD;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || !inFrame(x, y)) return;
    main[y * N + x] = c;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.3);
      if (Math.abs(v) > 1) continue;
      const sx = (rx + 0.3) * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn);
      }
    }
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) {
          xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function drawCloud(cx, cy) {
    oval(cx - 5, cy + 1, 5.5, 3.0, CLD[0]);
    oval(cx + 5, cy + 1, 5.0, 2.8, CLD[0]);
    oval(cx, cy - 1, 6.2, 3.8, CLD[2]);
    oval(cx - 4, cy, 4.5, 2.6, CLD[2]);
    oval(cx + 4, cy, 4.2, 2.5, CLD[1]);
  }
  function drawOliveCanopy(cx, cy, rScale, ph, windX, seed) {
    // Layered rounded tufts swaying gently and shimmering silver in the dry noon breeze!
    const puffs = [
      [-8, 2, 7.2, 5.2], [8, 2, 7.0, 5.2], [-4, -4, 7.5, 5.4],
      [4, -3, 7.2, 5.2], [0, 3, 7.8, 5.0], [0, -6, 6.0, 4.4]
    ];
    // Dark outline silhouette pass inside scene
    for (const p of puffs) {
      const sway = Math.sin(ph * 2 + seed + p[0] * 0.1) * 0.85;
      oval(cx + p[0] * rScale + sway, cy + p[1] * rScale, p[2] * rScale + 1.0, p[3] * rScale + 1.0, OLV[0]);
    }
    // Shaded foliage pass with traveling silvery wind sheen!
    for (const p of puffs) {
      const sway = Math.sin(ph * 2 + seed + p[0] * 0.1) * 0.85;
      const pcx = cx + p[0] * rScale + sway;
      const pcy = cy + p[1] * rScale;
      oval(pcx, pcy, p[2] * rScale, p[3] * rScale, (x, y, u, v) => {
        const l = -0.35 * u - 0.6 * v + 0.55;
        // Dry Mediterranean breeze flips olive leaf undersides to silver-white!
        const shimmerWave = Math.sin((x - windX) * 0.25 + y * 0.12);
        const leafTex = ((x * 7 + y * 13) % 7 === 0) ? 1 : ((x * 3 + y * 11) % 9 === 0) ? -1 : 0;
        let idx = Math.floor(l * 4.0) + leafTex;
        if (shimmerWave > 0.72 && v < 0.45 && ((x + y) % 2 === 0)) idx = 5;
        else if (shimmerWave > 0.45 && v < 0.35) idx = Math.max(idx, 4);
        return OLV[Math.max(0, Math.min(5, idx))];
      });
    }
  }
  function drawStoneWall(ph) {
    // Low dry-stone Mediterranean wall running horizontally across lower third
    const wallTop = 43, wallBot = 55;
    // Top cap warm sunlit stone row
    for (let x = X0; x <= X1; x++) {
      px(x, wallTop - 1, STN[0]);
    }
    // Individually framed rounded warm limestone blocks (3 staggered courses!)
    const rows = [
      { y: 43, h: 4, xs: [6, 13, 21, 30, 39, 48, 56, 62] },
      { y: 47, h: 4, xs: [6, 10, 18, 27, 36, 44, 53, 62] },
      { y: 51, h: 4, xs: [6, 14, 24, 33, 41, 50, 58, 62] }
    ];
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let i = 0; i < row.xs.length - 1; i++) {
        const bx0 = row.xs[i], bx1 = row.xs[i + 1] - 1;
        // Soft dappled shadow of olive trees swaying gently across top stones
        const treeShadow = Math.abs(bx0 + 3 - (24 + Math.sin(ph) * 1.5)) < 8 && r === 0;
        for (let y = row.y; y < row.y + row.h; y++) {
          for (let x = bx0; x <= bx1; x++) {
            const isEdge = x === bx0 || y === row.y + row.h - 1;
            const isTop = y === row.y;
            if (isEdge) px(x, y, STN[0]);
            else if (treeShadow) px(x, y, isTop ? STN[2] : STN[1]);
            else if (isTop) px(x, y, STN[4]);
            else if (y === row.y + 1) px(x, y, STN[3]);
            else px(x, y, STN[2]);
          }
        }
      }
    }
    // Crisp dark mortar line at very bottom
    for (let x = X0; x <= X1; x++) px(x, wallBot, STN[0]);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const windX = f * 1.8;

    // 1. Vivid clear Mediterranean noon sky gradient (crisp Bayer dithering)
    for (let y = Y0; y <= 34; y++) {
      const t = (y - Y0) / 28 * 3.0;
      const base = Math.floor(t);
      const frac = t - base;
      for (let x = X0; x <= X1; x++) {
        const idx = Math.min(3, base + (frac > bayer(x, y) ? 1 : 0));
        px(x, y, SKY[idx]);
      }
    }

    // Drifting sunlit Mediterranean cumulus cloud (loops cleanly across sky)
    const cxCloud = 12 + ((f * 0.9) % 44);
    drawCloud(cxCloud, 14);
    if (cxCloud > 40) drawCloud(cxCloud - 44, 14);

    // 2. Distant rolling silvery-sage hills + tiny cypress silhouettes
    for (let x = X0; x <= X1; x++) {
      const hY = 30 + Math.sin(x * 0.09) * 2.5 + Math.cos(x * 0.04) * 1.5;
      for (let y = Math.round(hY); y <= 43; y++) {
        const col = y < hY + 2 ? HILL[2] : y < hY + 6 ? HILL[1] : HILL[0];
        px(x, y, col);
      }
    }
    // Distant tiny slender Tuscan/Mediterranean cypresses on ridge
    for (const cx of [14, 17, 50, 54]) {
      const topY = cx === 14 || cx === 50 ? 22 : 24;
      for (let y = topY; y <= 30; y++) {
        px(cx, y, OLV[1]);
        if (y > topY + 2 && y < 29) px(cx - 1, y, OLV[2]);
      }
    }

    // 3. Sun-baked warm ochre dry earth hillside behind wall
    for (let x = X0; x <= X1; x++) {
      const eY = 34 + Math.sin(x * 0.14 + 1) * 1.4;
      for (let y = Math.round(eY); y <= 43; y++) {
        const dither = ((x + y) & 1) ? 0 : 1;
        px(x, y, y < eY + 2 ? EARTH[3] : y < eY + 5 ? EARTH[2] : EARTH[1 + dither]);
      }
    }

    // 4. Right midground olive tree
    poly([[46, 44], [48, 36], [51, 31], [53, 31], [51, 37], [51, 44]], (x, y) => {
      return x < 49 ? TRK[2] : TRK[0];
    });
    drawOliveCanopy(50, 27, 0.85, ph, windX - 8, 1.4);

    // 5. Left peeking background olive tree canopy
    poly([[9, 44], [11, 35], [14, 34], [13, 44]], TRK[1]);
    drawOliveCanopy(11, 29, 0.78, ph, windX + 6, 0.5);

    // 6. Hero central-left gnarled Mediterranean olive tree
    poly([
      [21, 44], [23, 37], [20, 31], [23, 29], [27, 34],
      [30, 29], [33, 30], [29, 36], [30, 44]
    ], (x, y) => {
      const gnarl = ((x * 5 + y * 3) % 4 === 0) ? -1 : 0;
      const shade = x < 24 ? 3 : x < 27 ? 2 : 1;
      return TRK[Math.max(0, Math.min(3, shade + gnarl))];
    });
    drawOliveCanopy(26, 23, 1.15, ph, windX, 0.0);

    // 7. Warm white limestone dry-stone low wall across foreground
    drawStoneWall(ph);

    // 8. Warm sun-dappled gravel lane along bottom strip inside frame
    for (let y = 56; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const pebble = ((x * 13 + y * 29) % 11 === 0) ? EARTH[0]
          : ((x * 7 + y * 17) % 7 === 0) ? EARTH[3]
          : (y < 58 ? EARTH[2] : EARTH[1]);
        px(x, y, pebble);
      }
    }

    // Drifting tiny sunlit wind sparkle specks catching the noon breeze
    const s1x = 12 + ((f * 1.6) % 44);
    const s1y = 28 + Math.round(Math.sin(ph * 2) * 3);
    if (f % 16 < 10) px(s1x, s1y, SP);
    const s2x = 18 + (((f + 22) * 1.5) % 38);
    const s2y = 40 + Math.round(Math.cos(ph * 2) * 2);
    if ((f + 8) % 16 < 9) px(s2x, s2y, OLV[5]);

    // 9. Crisp dark rounded diorama border frame!
    for (let y = Y0 - 1; y <= Y1 + 1; y++) {
      for (let x = X0 - 1; x <= X1 + 1; x++) {
        if (inFrame(x, y)) continue;
        if (inFrame(x - 1, y) || inFrame(x + 1, y) || inFrame(x, y - 1) || inFrame(x, y + 1)) {
          main[y * N + x] = INK;
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_olive_grove_noon_16bit;
}
]);
