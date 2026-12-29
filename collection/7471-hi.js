window.pixelBatch("7471-hi",[
function(){
const ui_game_crafting_anvil_hi = (() => {
  // 鍛冶製作ボタンUI（金枠バッジ・鍛鉄の金床・振り下ろすハンマー・黄金火花）12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT_BADGE = hex("#26131c");
  const OUT_IRON = hex("#14111d");
  const OUT_SPARK = hex("#572411");

  const GOLD = R("#4d250d", "#743b11", "#9d5717", "#c6791d", "#e49e2a", "#f5c247", "#ffdf78", "#fff5be");
  const IRON = R("#1a1c2b", "#26293d", "#363c54", "#49526e", "#606c8c", "#7c89ab", "#9ba9c9", "#c2cfe8", "#e8f0ff");
  const IRON_WARM = R("#2d1924", "#4a2426", "#733429", "#a34d2e", "#d47235", "#f5a242", "#ffd46e", "#fff4c0");
  const BG_FORGE = R("#1d1122", "#2b1628", "#3e1c2b", "#592229", "#782b27", "#9e3a26", "#c45024", "#e3722b");
  const WOOD = R("#3d1f12", "#592e19", "#7a4221", "#9e5c2c", "#be783b", "#da9852");
  const LEATHER = R("#331217", "#4d1a20", "#692528", "#873332");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, edge = OUT_BADGE, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (!hit && thick >= 2) {
          if (temp[i - 1 - N] || temp[i + 1 - N] || temp[i - 1 + N] || temp[i + 1 + N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rrDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Precompute static antique gold badge frame & mask of inner forge recess
  const badgeBuf = new Uint32Array(N * N);
  const innerMask = new Uint8Array(N * N);
  const innerHeat = new Float32Array(N * N);

  {
    main.fill(0);
    // Drop bevel shadow skirt
    part(() => {
      for (let y = 24; y <= 148; y++) {
        for (let x = 18; x <= 146; x++) {
          if (rrDist(x, y, 19, 25, 145, 146, 26) <= 0) {
            const g = hash2(x, y) * 0.08;
            px(x, y, pick(R("#2a131c", "#3e1c20", "#54261f"), (y - 100) / 50 + g, x, y, 0.3));
          }
        }
      }
    }, OUT_BADGE, 2);

    // Outer forged gold bezel with chamfered bevels, brushed grain, and corner rivets
    part(() => {
      for (let y = 17; y <= 141; y++) {
        for (let x = 18; x <= 146; x++) {
          const dOut = rrDist(x, y, 19, 18, 145, 139, 26);
          if (dOut > 0) continue;
          const dIn = rrDist(x, y, 31, 30, 133, 127, 17);
          const idx = y * N + x;
          if (dIn <= 0) {
            innerMask[idx] = 1;
            const dx = (x - 76) / 52, dy = (y - 84) / 48;
            innerHeat[idx] = clamp(1 - (dx * dx + dy * dy) * 0.92, 0, 1);
            px(x, y, BG_FORGE[0]);
            continue;
          }
          // Bevel profile across bezel width (~12px)
          const bw = clamp((dIn) / 12, 0, 1); // 0 inner .. 1 outer
          const diag = (145 - x) * 0.42 + (139 - y) * 0.58;
          const brush = (hash2(x >> 1, y) - 0.5) * 0.08 + (hash2(x, y) - 0.5) * 0.05;
          let l = clamp(diag / 122 + brush, 0, 1);

          // Outer edge chamfer
          if (dOut > -2.5) l = (x + y < 164) ? l * 0.8 + 0.28 : l * 0.42;
          // Raised center ridge along bezel
          else if (bw > 0.38 && bw < 0.72) l = clamp(l + 0.14, 0, 1);
          // Deep recessed inner rim bevel catching warm/dark contrast
          else if (dIn < 2.2) l = (x + y < 158) ? 0.12 : 0.78;
          else if (dIn < 4.0) l = (x + y < 158) ? 0.24 : 0.68;

          // Ornate subtle diagonal sheen bands
          const sheen = Math.exp(-Math.pow((x + y - 108) / 18, 2)) * 0.22;
          l = clamp(l + sheen, 0, 1);
          // Subtle forged dimple marks on top/bottom gold rim
          if (dOut < -3.5 && dIn > 4 && hash2(x >> 2, y >> 2) > 0.84) l = clamp(l - 0.08, 0, 1);
          px(x, y, pick(GOLD, l, x, y, 0.55));
        }
      }
      // Four ornate decorative gold rivets near inner bevel corners
      const rivets = [[30, 29], [134, 29], [30, 128], [134, 128]];
      for (const [rx, ry] of rivets) {
        oval(rx, ry, 5.2, 5.2, (x, y, u, v) => {
          const r = Math.hypot(u, v);
          if (r > 0.82) return GOLD[0];
          const lt = clamp(0.55 - 0.38 * u - 0.44 * v + 0.25 * (1 - r), 0, 1);
          return pick(GOLD, lt, x, y, 0.3);
        });
        px(rx - 2, ry - 2, GOLD[7]);
        px(rx - 1, ry - 2, GOLD[7]);
        px(rx - 2, ry - 1, GOLD[6]);
      }
      // Top-edge forged ornament tabs (small cardinal studs)
      for (const [tx, ty] of [[82, 22], [82, 134], [24, 78], [140, 78]]) {
        oval(tx, ty, 3.0, 2.5, (x, y, u, v) => pick(GOLD, clamp(0.65 - v * 0.4 - u * 0.3, 0, 1), x, y, 0.2));
      }
      // Crisp bright specular glint along top gold bezel crest
      seg(46, 20, 88, 20, GOLD[7], 1);
      seg(50, 21, 78, 21, GOLD[6], 1);
      seg(93, 20, 99, 20, GOLD[6], 1);
      // Lower-left slight warm rim highlight
      seg(22, 114, 25, 124, GOLD[5], 1);
    }, OUT_BADGE, 2);

    badgeBuf.set(main);
  }

  function fillForgeBackdrop(glow) {
    for (let y = 28; y <= 130; y++) {
      for (let x = 29; x <= 135; x++) {
        const idx = y * N + x;
        if (!innerMask[idx]) continue;
        // Vignette + inner shadow at top/left of recessed cavity
        const topSh = y < 34 ? -0.22 * (1 - (y - 28) / 6) : 0;
        const leftSh = x < 35 ? -0.18 * (1 - (x - 29) / 6) : 0;
        const warmNoise = (hash2(x >> 1, y >> 1) - 0.5) * 0.06;
        const h = clamp(innerHeat[idx] * (0.34 + 0.66 * glow) + topSh + leftSh + warmNoise, 0, 1);
        main[idx] = pick(BG_FORGE, h, x, y, 0.65);
        // Subtle ember specks drifting softly in forge cavity
        if (glow > 0.2 && hash2(x, y) > 0.992 && y > 40 && y < 105) {
          main[idx] = glow > 0.55 ? GOLD[5] : BG_FORGE[6];
        }
      }
    }
  }

  // Heavy forged iron anvil polygon centered slightly low-left inside badge
  const ANVIL_PTS = [
    [35, 84], [48, 81], [62, 80], [112, 80], [120, 82],
    [120, 89], [112, 94], [96, 97], [94, 106], [107, 114],
    [113, 121], [93, 121], [88, 116], [69, 116], [64, 121],
    [45, 121], [50, 114], [62, 106], [61, 97], [48, 94], [40, 88]
  ];

  function drawAnvil(glow) {
    // Contact shadow resting inside forge recess
    oval(79, 121, 36, 4.5, hex("#160b18"));
    part(() => {
      poly(ANVIL_PTS, (x, y) => {
        const grain = (hash2(x, y) - 0.5) * 0.09 + (hash2(x >> 1, y >> 1) - 0.5) * 0.08;
        const dx = (x - 78) / 42;
        if (y <= 83) {
          // Flat hardened striking face (catches bright golden flash when struck!)
          if (glow > 0.25 && x >= 52 && x <= 108) {
            const dHit = Math.abs(x - 74) / 36;
            const wl = clamp(0.88 - dHit * 0.35 - (y - 80) * 0.14 + glow * 0.2 + grain, 0, 1);
            return pick(IRON_WARM, wl, x, y, 0.35);
          }
          const sl = clamp(0.92 - Math.abs(dx) * 0.28 - (y - 80) * 0.12 + grain, 0, 1);
          return pick(IRON, sl, x, y, 0.4);
        }
        if (y <= 87) {
          const sl = clamp(0.68 - dx * 0.25 - (y - 83) * 0.06 + grain, 0, 1);
          if (glow > 0.35 && x > 55 && x < 104) return pick(IRON_WARM, clamp(sl * 0.8 + 0.12, 0, 1), x, y, 0.4);
          return pick(IRON, sl, x, y, 0.45);
        }
        if (y <= 97) {
          // Curved cast shoulder & tapered waist
          const shade = clamp(0.45 - dx * 0.28 + (x < 68 ? 0.12 : 0) + grain, 0, 1);
          if (glow > 0.28 && x > 52 && x < 102 && y < 93) {
            return pick(IRON_WARM, clamp(shade * 0.7 + glow * 0.22, 0, 1), x, y, 0.45);
          }
          return pick(IRON, shade, x, y, 0.55);
        }
        if (y <= 110) {
          // Deep recessed anvil waist with hammer-scale texture
          const shade = clamp(0.32 - dx * 0.22 + (y - 97) * 0.008 + grain, 0, 1);
          return pick(IRON, shade, x, y, 0.55);
        }
        // Splayed iron feet
        const fl = clamp(0.46 - dx * 0.25 + (y >= 119 ? -0.1 : 0.08) + grain, 0, 1);
        return pick(IRON, fl, x, y, 0.5);
      });
      // Crisp bevel lines along flat striking table, horn ridge, hardy hole & feet
      seg(37, 84, 52, 81, IRON[6], 1);
      seg(53, 80, 112, 80, glow > 0.35 ? IRON_WARM[7] : IRON[8], 1);
      seg(54, 81, 110, 81, glow > 0.35 ? IRON_WARM[6] : IRON[7], 1);
      seg(50, 86, 114, 86, IRON[2], 1);
      // Square hardy hole recess on heel
      rect(103, 85, 8, 5, IRON[0]);
      seg(103, 85, 110, 85, glow > 0.3 ? IRON_WARM[5] : IRON[4], 1);
      seg(103, 86, 103, 89, IRON[3], 1);
      // Foot bevel highlights
      seg(47, 119, 63, 119, IRON[5], 1);
      seg(93, 119, 110, 119, IRON[3], 1);
      // Warm orange rim-bounce along underside of horn & heel during impact
      if (glow > 0.2) {
        seg(46, 93, 60, 96, IRON_WARM[4], 1);
        seg(95, 96, 109, 93, IRON_WARM[5], 1);
        px(62, 99, IRON_WARM[3]);
        px(94, 99, IRON_WARM[4]);
      }
      // Subtle forged maker mark dimples (non-text decorative notches)
      px(72, 101, IRON[0]); px(73, 101, IRON[0]);
      px(75, 102, IRON[1]); px(82, 100, IRON[0]);
    }, OUT_IRON, 2);
  }

  function rot(px0, py0, cx, cy, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [cx + (px0 - cx) * c - (py0 - cy) * s, cy + (px0 - cx) * s + (py0 - cy) * c];
  }

  function drawHammer(ang, glow) {
    // Pivot near lower-right handle end; positive ang lifts left head UP cleanly
    const pivX = 122, pivY = 76;
    const handle = [
      rot(69, 71, pivX, pivY, ang),
      rot(126, 72, pivX, pivY, ang),
      rot(126, 80, pivX, pivY, ang),
      rot(69, 80, pivX, pivY, ang)
    ];
    const grip = [
      rot(106, 71.5, pivX, pivY, ang),
      rot(126, 72, pivX, pivY, ang),
      rot(126, 80, pivX, pivY, ang),
      rot(106, 80, pivX, pivY, ang)
    ];
    const head = [
      rot(60, 52, pivX, pivY, ang),
      rot(82, 52, pivX, pivY, ang),
      rot(86, 56, pivX, pivY, ang),
      rot(86, 84, pivX, pivY, ang),
      rot(82, 88, pivX, pivY, ang),
      rot(60, 88, pivX, pivY, ang),
      rot(56, 84, pivX, pivY, ang),
      rot(56, 56, pivX, pivY, ang)
    ];
    const headTop = [
      rot(58, 55, pivX, pivY, ang),
      rot(84, 55, pivX, pivY, ang),
      rot(84, 65, pivX, pivY, ang),
      rot(58, 65, pivX, pivY, ang)
    ];
    const headBot = [
      rot(57, 77, pivX, pivY, ang),
      rot(85, 77, pivX, pivY, ang),
      rot(85, 86, pivX, pivY, ang),
      rot(57, 86, pivX, pivY, ang)
    ];
    const collar = [
      rot(72, 70, pivX, pivY, ang),
      rot(80, 70, pivX, pivY, ang),
      rot(80, 81, pivX, pivY, ang),
      rot(72, 81, pivX, pivY, ang)
    ];
    const pommel = [
      rot(123, 70, pivX, pivY, ang),
      rot(129, 71, pivX, pivY, ang),
      rot(129, 81, pivX, pivY, ang),
      rot(123, 82, pivX, pivY, ang)
    ];
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    part(() => {
      // Hickory handle with curved grain
      poly(handle, (x, y) => {
        const lx = pivX + (x - pivX) * ca - (y - pivY) * sa;
        const ly = pivY + (x - pivX) * sa + (y - pivY) * ca;
        const fiber = Math.sin(ly * 1.4 + Math.sin(lx * 0.16) * 2) * 0.08;
        const l = clamp(0.85 - (ly - 71) / 10 + fiber, 0, 1);
        return pick(WOOD, l, x, y, 0.35);
      });
      // Stitched crimson leather grip wrap
      poly(grip, (x, y) => {
        const lx = pivX + (x - pivX) * ca - (y - pivY) * sa;
        const ly = pivY + (x - pivX) * sa + (y - pivY) * ca;
        const wrap = ((Math.floor(lx + ly * 0.4)) % 5) === 0;
        const l = wrap ? 0.12 : clamp(0.82 - (ly - 71) / 10, 0, 1);
        return pick(LEATHER, l, x, y, 0.3);
      });
      // Forged brass pommel cap
      poly(pommel, (x, y) => {
        const ly = pivY + (x - pivX) * sa + (y - pivY) * ca;
        return pick(GOLD, clamp(0.9 - (ly - 70) / 12, 0, 1), x, y, 0.25);
      });
      // Heavy forged steel hammer head
      poly(head, (x, y) => {
        const lx = pivX + (x - pivX) * ca - (y - pivY) * sa;
        const ly = pivY + (x - pivX) * sa + (y - pivY) * ca;
        const tex = (hash2(x, y) - 0.5) * 0.1;
        let l = clamp(0.66 - (ly - 52) / 48 + tex, 0, 1);
        if (Math.abs(lx - 71) > 12) l = clamp(l + 0.12, 0, 1);
        if (glow > 0.3 && ly > 76) return pick(IRON_WARM, clamp(l * 0.65 + glow * 0.35, 0, 1), x, y, 0.4);
        return pick(IRON, l, x, y, 0.45);
      });
      // Highlight bevel & darkened strike face underside
      poly(headTop, (x, y) => {
        const lx = pivX + (x - pivX) * ca - (y - pivY) * sa;
        const tex = (hash2(x, y) - 0.5) * 0.08;
        return pick(IRON, clamp(0.84 - Math.abs(lx - 71) * 0.008 + tex, 0, 1), x, y, 0.3);
      });
      poly(headBot, (x, y) => {
        const lx = pivX + (x - pivX) * ca - (y - pivY) * sa;
        if (glow > 0.3) return pick(IRON_WARM, clamp(0.55 - Math.abs(lx - 71) * 0.015 + glow * 0.25, 0, 1), x, y, 0.35);
        return pick(IRON, clamp(0.3 - Math.abs(lx - 71) * 0.006, 0, 1), x, y, 0.35);
      });
      // Bright bevel edge across left/right chamfered cheeks
      const eL = [rot(58, 56, pivX, pivY, ang), rot(58, 84, pivX, pivY, ang)];
      const eR = [rot(84, 56, pivX, pivY, ang), rot(84, 84, pivX, pivY, ang)];
      seg(eL[0][0], eL[0][1], eL[1][0], eL[1][1], IRON[7], 1);
      seg(eR[0][0], eR[0][1], eR[1][0], eR[1][1], IRON[4], 1);
      // Golden steel collar strap securing head
      poly(collar, (x, y) => {
        const ly = pivY + (x - pivX) * sa + (y - pivY) * ca;
        return pick(GOLD, clamp(0.88 - (ly - 70) / 13, 0, 1), x, y, 0.25);
      });
    }, OUT_IRON, 2);
  }

  function star(cx, cy, r, core, mid, outer) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const ad = Math.abs(i) / r;
        const c = ad > 0.7 ? outer : ad > 0.35 ? mid : core;
        px(cx + i, cy, c); px(cx, cy + i, c);
        if (r >= 6 && ad < 0.5) {
          px(cx + i, cy - 1, mid); px(cx + i, cy + 1, mid);
          px(cx - 1, cy + i, mid); px(cx + 1, cy + i, mid);
        }
      }
      const d = Math.floor(r * 0.45);
      for (let k = -d; k <= d; k++) {
        if (k === 0) continue;
        const c = Math.abs(k) === d ? outer : mid;
        px(cx + k, cy + k, c); px(cx + k, cy - k, c);
      }
      oval(cx, cy, Math.max(1, r * 0.22), Math.max(1, r * 0.22), hex("#fffef2"));
    }, OUT_SPARK, 1);
  }

  function drawSparks(f) {
    const age = f % 24;
    if (age >= 13) return;
    // Impact bloom at anvil-hammer contact seam (68, 82)
    if (age <= 5) {
      const br = [12, 9, 6, 4, 2, 1][age];
      star(68, 82, br, hex("#fff9cc"), hex("#ffd447"), hex("#f07424"));
    }
    const rays = [
      [-34, -38, 0, 1.1], [-22, -46, 1, 0.9], [16, -44, 0, 1.0], [31, -33, 2, 1.0],
      [-42, -16, 1, 0.85], [38, -14, 1, 0.9], [-16, -24, 0, 0.75], [22, -21, 2, 0.8],
      [-28, -28, 3, 0.7], [28, -40, 3, 0.75], [-6, -38, 1, 0.65], [10, -32, 2, 0.7]
    ];
    for (let i = 0; i < rays.length; i++) {
      const [vx, vy, delay, szMul] = rays[i];
      const u = (age - delay * 0.55) / 10.5;
      if (u <= 0 || u >= 1) continue;
      const sx = 72 + vx * u * 1.08;
      const sy = 80 + vy * u + 28 * u * u;
      const tx = 72 + vx * Math.max(0, u - 0.14) * 1.08;
      const ty = 80 + vy * Math.max(0, u - 0.14) + 28 * Math.pow(Math.max(0, u - 0.14), 2);
      const headC = u < 0.35 ? hex("#fffce0") : u < 0.68 ? hex("#ffd248") : hex("#f26822");
      const tailC = u < 0.5 ? hex("#ff9e32") : hex("#c43d1c");
      const rad = u < 0.4 ? Math.max(1.5, 2.5 * szMul) : u < 0.75 ? 1.5 : 1;
      part(() => {
        if (u < 0.68) seg(tx, ty, sx, sy, tailC, 1);
        oval(sx, sy, rad, rad, headC);
        if (u < 0.45) px(sx, sy, hex("#ffffff"));
      }, OUT_SPARK, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.set(badgeBuf);
    let ang;
    if (f === 0) ang = 0.08;
    else if (f <= 2) ang = 0.08 + f * 0.075;
    else if (f <= 6) ang = 0.23 + (f - 2) * 0.085;
    else if (f <= 16) ang = 0.57 + 0.17 * Math.sin(((f - 6) / 10) * Math.PI * 0.5);
    else if (f <= 19) ang = 0.74 + (f - 16) * 0.02;
    else {
      const u = (f - 19) / 5;
      ang = 0.80 - 0.72 * u * u;
    }
    const glow = f < 10 ? Math.max(0, 1 - f / 9.5) : 0;
    fillForgeBackdrop(glow);
    drawAnvil(glow);
    drawHammer(ang, glow);
    drawSparks(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_game_crafting_anvil_hi;
},
function(){
const venetian_vaporetto_ferry_hi = (() => {
  // ベネチア風水上バス（運河の波・白い航跡・青い屋根・船窓反射）12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT_BOAT = hex("#1b1a30");
  const OUT_WAVE = hex("#132b52");

  const WHITE = R("#9eaab8", "#b9c4d4", "#d2dbe8", "#e6ecf5", "#f4f7fc", "#ffffff");
  const YELLOW = R("#78410c", "#a36110", "#cf8819", "#eeae24", "#ffd14a", "#ffe88c", "#fff7c8");
  const BLUE_ROOF = R("#142f5e", "#1c4887", "#2865ad", "#3b84cc", "#5da6e3", "#8cc8f5", "#c4e9ff");
  const GLASS = R("#142842", "#1e426b", "#2e6596", "#458ec4", "#6ebce6", "#a8e0fa", "#e6f8ff");
  const WATER = R("#0f2c59", "#174378", "#205f9e", "#2d7ec2", "#47a3de", "#78c8f2", "#b8e8ff", "#f2fbff");
  const NAVY = R("#131a29", "#1d283d", "#2c3a54", "#425270");
  const RED = R("#5e1722", "#94242b", "#c93836", "#ea584b", "#ff8773");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, edge = OUT_BOAT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawBoat(oy, f) {
    // 1. Mast, radar dome, glowing masthead lantern & waving Venetian pennant
    part(() => {
      // Twin-post signal mast
      rect(60, 36 + oy, 4, 22, (x, y) => x < 62 ? hex("#a6b5cc") : hex("#4d5d75"));
      rect(57, 45 + oy, 10, 2, hex("#5e6f8a"));
      // White radar dome
      oval(52, 48 + oy, 7, 3.6, (x, y, u, v) => pick(WHITE, clamp(0.75 - v * 0.45 - u * 0.2, 0, 1), x, y, 0.35));
      rect(50, 51 + oy, 4, 5, hex("#4c5c75"));
      // Glowing masthead lamp
      const blink = (f & 8) ? 1 : 0;
      oval(61.5, 34 + oy, 3.5, 2.8, blink ? hex("#fff9b8") : hex("#ffd048"));
      px(61, 33 + oy, hex("#ffffff"));
      // Fluttering red & gold swallowtail Venetian pennant
      const w1 = Math.sin(f * Math.PI / 8) * 2.2;
      const w2 = Math.sin(f * Math.PI / 8 - 1.3) * 3.0;
      poly([
        [64, 37 + oy], [77, 37 + oy + w1], [89, 39 + oy + w2],
        [84, 41 + oy + w2 * 0.85], [88, 44 + oy + w2],
        [76, 44 + oy + w1], [64, 44 + oy]
      ], (x, y) => {
        const ly = y - (37 + oy + (x - 64) / 25 * w2);
        if (ly >= 2.2 && ly <= 4.3) return pick(YELLOW, 0.72 - (x - 64) / 90, x, y, 0.2);
        return pick(RED, 0.78 - (ly / 12) - (x - 64) / 80, x, y, 0.25);
      });
    }, OUT_BOAT, 2);

    // 2. Aft open boarding deck (stern on right side) with passengers & brass-capped railings
    part(() => {
      rect(112, 68 + oy, 26, 26, (x, y) => {
        if (x < 116) return hex("#6f7b91");
        if (y < 72 + oy) return hex("#8c99ad");
        return pick(WHITE, clamp(0.65 - (x - 112) / 60 - (y - 72 - oy) / 80, 0, 1), x, y, 0.3);
      });
      // Stern boarding doorway recess
      rect(114, 71 + oy, 8, 19, hex("#2c384d"));
      rect(115, 72 + oy, 6, 17, hex("#1a2436"));
      rect(117, 75 + oy, 3, 7, hex("#598bb8"));
      // Two passengers standing under rear canopy looking out over canal
      oval(124, 73 + oy, 3.6, 3.8, (x, y, u, v) => pick(R("#b87a5e", "#db9d7a", "#f2bfa0"), 0.65 - u * 0.25 - v * 0.2, x, y, 0.2));
      rect(121, 70 + oy, 6, 2, hex("#4a2d20"));
      poly([[120, 77 + oy], [128, 77 + oy], [129, 89 + oy], [119, 89 + oy]], (x, y) => pick(RED, 0.72 - (x - 120) / 18, x, y, 0.25));
      oval(131, 74 + oy, 2.8, 3.2, hex("#ebc0a4"));
      rect(129, 71 + oy, 5, 2, hex("#2b2a38"));
      rect(129, 78 + oy, 5, 10, hex("#3c6e9c"));
      // Vertical steel canopy stanchions & horizontal safety rails
      rect(136, 61 + oy, 3, 30, (x, y) => x === 136 ? hex("#b8c4d6") : hex("#4d5c75"));
      rect(114, 83 + oy, 24, 2, hex("#edf2f9"));
      rect(114, 88 + oy, 24, 2, hex("#3a4b63"));
      for (const px0 of [118, 123, 129, 134]) rect(px0, 83 + oy, 2, 9, hex("#3a4b63"));
    }, OUT_BOAT, 2);

    // 3. Main white passenger cabin superstructure + angled bridge windshield + 4 gleaming glass panes
    part(() => {
      const cab = [
        [41, 59 + oy], [116, 59 + oy], [116, 91 + oy],
        [33, 91 + oy], [35, 72 + oy]
      ];
      poly(cab, (x, y) => {
        const g = (hash2(x, y) - 0.5) * 0.04;
        if (y <= 62 + oy) return pick(WHITE, 0.22 + g, x, y, 0.35);
        if (y >= 86 + oy) return pick(WHITE, 0.52 - (x - 33) / 260 + g, x, y, 0.3);
        return pick(WHITE, clamp(0.88 - (x - 33) / 220 + g, 0, 1), x, y, 0.3);
      });
      // Angled front wheelhouse bridge windshield
      poly([
        [38, 63 + oy], [53, 63 + oy], [50, 80 + oy], [35, 80 + oy]
      ], (x, y) => {
        const d = (x - 38) + (y - 63 - oy) * 0.6;
        if (d > 4 && d < 7) return GLASS[5];
        if (d >= 7 && d < 10) return GLASS[4];
        return pick(GLASS, clamp(0.68 - (y - 63 - oy) / 26, 0, 1), x, y, 0.35);
      });
      // Windshield frame & tiny wiper + warm cockpit glow
      seg(38, 63 + oy, 53, 63 + oy, NAVY[1], 1);
      seg(35, 80 + oy, 50, 80 + oy, NAVY[1], 1);
      seg(45, 79 + oy, 41, 69 + oy, NAVY[0], 1);
      oval(44, 75 + oy, 2.2, 2.2, hex("#ffd66b"));
      // 4 arched Venetian passenger panes with moving sky reflection & passengers
      const glintX = ((f * 3) % 64) - 8;
      for (let i = 0; i < 4; i++) {
        const wx = 57 + i * 14;
        const wy = 65 + oy;
        rect(wx, wy, 11, 14, NAVY[1]);
        rect(wx + 1, wy + 1, 9, 12, (x, y) => {
          const lx = x - (wx + 1), ly = y - (wy + 1);
          const diag = lx + ly;
          let l = clamp(0.65 - ly / 18, 0, 1);
          if (diag === 2 || diag === 3) l = 0.85;
          if (diag === 5 && (f % 32) < 18) l = 0.96;
          if (Math.abs(lx - glintX * 0.14 + ly * 0.4) < 0.7 && (f % 32) < 16) l = 0.98;
          return pick(GLASS, l, x, y, 0.25);
        });
        // Vertical mullion divider bar
        rect(wx + 5, wy + 1, 1, 12, hex("#2c415e"));
        // Subtle passenger silhouettes inside cabin
        if (i === 0 || i === 2 || i === 3) {
          oval(wx + 3.5, wy + 9, 1.8, 2.0, hex("#1a2c47"));
          rect(wx + 2, wy + 11, 3, 2, hex("#243957"));
        }
        // Metallic sill ledge
        rect(wx - 1, wy + 14, 13, 2, hex("#7d8b9e"));
        seg(wx, wy + 14, wx + 10, wy + 14, hex("#d4dce8"), 1);
      }
      // Signature golden Venetian belt stripe under cabin panes
      rect(35, 83 + oy, 81, 4, (x, y) => {
        const ly = y - (83 + oy);
        return pick(YELLOW, ly === 0 ? 0.88 : ly === 1 ? 0.68 : ly === 2 ? 0.45 : 0.22, x, y, 0.2);
      });
    }, OUT_BOAT, 2);

    // 4. Iconic blue arched Venetian canopy roof with ribbed panels & sunroof sheen
    part(() => {
      const roof = [
        [37, 52 + oy], [134, 52 + oy], [140, 56 + oy],
        [140, 62 + oy], [32, 62 + oy], [32, 56 + oy]
      ];
      poly(roof, (x, y) => {
        const ry = y - (52 + oy);
        const rib = ((x - 36) % 16) === 0;
        if (rib && ry > 0 && ry < 9) return BLUE_ROOF[1];
        const l = clamp(0.95 - ry * 0.1 - (x - 36) / 240, 0, 1);
        return pick(BLUE_ROOF, l, x, y, 0.35);
      });
      seg(42, 52 + oy, 128, 52 + oy, BLUE_ROOF[6], 1);
      seg(34, 56 + oy, 138, 56 + oy, BLUE_ROOF[4], 1);
      seg(32, 61 + oy, 140, 61 + oy, BLUE_ROOF[0], 1);
      // Small white roof louver vents
      for (const vx of [74, 96, 118]) {
        rect(vx, 50 + oy, 7, 2, WHITE[4]);
        px(vx + 6, 51 + oy, WHITE[1]);
      }
    }, OUT_BOAT, 2);

    // 5. White & bold golden-yellow hull with bow fender, rubber bumpers & orange lifebuoy
    part(() => {
      const hull = [
        [18, 84 + oy], [35, 89 + oy], [138, 89 + oy], [142, 93 + oy],
        [140, 114 + oy], [32, 114 + oy], [24, 105 + oy]
      ];
      poly(hull, (x, y) => {
        const hy = y - (84 + oy);
        const plank = ((y - oy) % 6) === 0 ? -0.05 : 0;
        const g = (hash2(x, y) - 0.5) * 0.04;
        // Heavy dark iron bow fender tip
        if (x <= 25 && y <= 98 + oy) return pick(NAVY, clamp(0.6 - (x - 18) / 14 - (y - 84 - oy) / 24, 0, 1), x, y, 0.25);
        // Dark waterline bottom strake
        if (y >= 107 + oy) return pick(NAVY, clamp(0.55 - (y - 107 - oy) / 10, 0, 1), x, y, 0.3);
        // Bold golden-yellow Venetian hull band
        if (y >= 96 + oy && y <= 102 + oy) {
          return pick(YELLOW, clamp(0.86 - (y - 96 - oy) * 0.11 - (x - 30) / 360 + g, 0, 1), x, y, 0.3);
        }
        // White planking above & below yellow band
        if (y < 96 + oy) return pick(WHITE, clamp(0.95 - (x - 24) / 310 - hy * 0.015 + plank + g, 0, 1), x, y, 0.35);
        return pick(WHITE, clamp(0.68 - (x - 24) / 300 + plank + g, 0, 1), x, y, 0.35);
      });
      // Mahogany & brass rub rail running along gunwale
      seg(24, 91 + oy, 141, 91 + oy, hex("#7d4d1d"), 2);
      seg(25, 91 + oy, 138, 91 + oy, hex("#f0c65a"), 1);
      // Rubber docking bumper pads spaced cleanly along hull
      for (const bx of [45, 76, 108, 127]) {
        rect(bx, 93 + oy, 9, 4, NAVY[1]);
        seg(bx + 1, 93 + oy, bx + 7, 93 + oy, NAVY[3], 1);
      }
      // Small brass portholes on lower white hull
      for (const px0 of [62, 93]) {
        oval(px0, 104 + oy, 2.8, 2.3, hex("#8f621e"));
        oval(px0, 104 + oy, 1.8, 1.4, GLASS[1]);
        px(px0 - 1, 103 + oy, GLASS[5]);
      }
      // Bright orange-white striped lifebuoy mounted on aft flank
      oval(104, 99 + oy, 6, 6, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.42) return YELLOW[3];
        const ang = Math.atan2(v, u);
        const stripe = Math.abs(Math.sin(ang * 2)) < 0.34;
        return stripe ? pick(WHITE, 0.9 - v * 0.25, x, y, 0.2) : pick(RED, 0.78 - v * 0.3 - u * 0.2, x, y, 0.2);
      });
      // Gold emblem diamond near bow (no text)
      poly([[29, 98 + oy], [33, 95 + oy], [37, 98 + oy], [33, 101 + oy]], YELLOW[5]);
      px(33, 97 + oy, YELLOW[6]);
      // Warm navigation lantern at bow tip
      oval(22, 85 + oy, 2.4, 2.2, RED[3]);
      px(22, 84 + oy, hex("#fff3bd"));
    }, OUT_BOAT, 2);
  }

  function drawWavesAndWake(f) {
    part(() => {
      // Sculpted canal wave ribbon spanning smoothly beneath hull with trailing foam wake
      for (let x = 14; x <= 149; x++) {
        const ph = (x - f * 4.5) * 0.16;
        const wTop = 112 + Math.sin(ph) * 3.0 + Math.cos(ph * 1.9 + 0.5) * 1.2 + (x > 132 ? (x - 132) * 0.35 : 0);
        const leftTaper = x < 26 ? -(26 - x) * 0.85 : 0;
        const rightTaper = x > 134 ? -(x - 134) * 0.75 : 0;
        const wBot = 127 + leftTaper + rightTaper + Math.sin(ph * 0.8 + 1.2) * 1.9;
        const y0 = Math.round(wTop), y1 = Math.round(wBot);
        for (let y = y0; y <= y1; y++) {
          const depth = clamp((y - y0) / Math.max(1, y1 - y0), 0, 1);
          const ripple = Math.sin((x - f * 5) * 0.24 + y * 0.55) * 0.14;
          const underHull = x >= 30 && x <= 136;
          let l = clamp(0.88 - depth * 0.76 + ripple, 0, 1);
          if (y === y0) {
            l = ((x + f * 2) % 15 < 9) ? 0.98 : 0.76;
          } else if (y === y0 + 1) {
            l = underHull ? 0.66 : 0.82;
          } else if (underHull && depth < 0.38) {
            l = clamp(l - 0.16, 0, 1);
          }
          // Sparkling sunlight dots gliding along canal wave crests
          if (depth > 0.25 && depth < 0.78 && hash2(Math.floor((x - f * 2) / 5), y) > 0.93) {
            l = clamp(l + 0.28, 0, 1);
          }
          px(x, y, pick(WATER, l, x, y, 0.5));
        }
      }
      // Dynamic curved white bow splash wave lifting at prow
      const sp = Math.sin(f * Math.PI / 8);
      oval(23, 110 - sp * 1.8, 6.2, 4.0, (x, y, u, v) => v < 0 ? WATER[7] : WATER[6]);
      oval(19, 107 - sp * 2.4, 3.2, 2.2, WATER[7]);
      px(17, 104 - sp * 2, WATER[7]);
      px(26, 105 - sp * 1.5, WATER[6]);
      // Trailing bubbly foamy wake streaming off the right stern
      for (let i = 0; i < 7; i++) {
        const u = ((f + i * 4.5) % 32) / 32;
        const wx = 128 + u * 21;
        const wy = 113 + Math.sin(u * 6 + i * 1.4) * 3.0;
        if (u < 0.9) {
          const rx = 1.4 + (1 - u) * 3.6;
          const ry = 1.0 + (1 - u) * 1.6;
          oval(wx, wy, rx, ry, u < 0.55 ? WATER[7] : WATER[6]);
        }
      }
      // Crisp horizontal shimmering wake glint streaks
      const shift = (f * 3) % 44;
      for (let k = 0; k < 5; k++) {
        const gx = 28 + ((k * 24 + shift) % 104);
        const gy = 118 + (k % 3) * 2;
        seg(gx, gy, gx + 7 + (k & 1) * 3, gy, WATER[6], 1);
      }
    }, OUT_WAVE, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);
    const bob = Math.round(Math.sin(f * Math.PI / 16) * 3.4);
    drawBoat(bob, f);
    drawWavesAndWake(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return venetian_vaporetto_ferry_hi;
},
function(){
const oast_house_hop_kiln_hi = (() => {
  // 英国のホップ乾燥小屋（赤レンガ丸胴・白い大円錐屋根・回転する風見換気フード）12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT = hex("#261726");
  const OUT_STEAM = hex("#8e9db5");
  const CX = 82;

  const BRICK = R("#3d171c", "#592224", "#782f2a", "#9c4030", "#bd5238", "#d66945", "#e8845d", "#f5a57e");
  const MORTAR = R("#4d3838", "#755d58", "#9e857a", "#c4ada0");
  const STONE = R("#494a57", "#656775", "#868896", "#a8aab5", "#cac9c2", "#e6e2d8");
  const WHITE_ROOF = R("#7a8ca3", "#98abc2", "#b8c7d9", "#d6e0ec", "#edf2f8", "#f7faff", "#ffffff");
  const WOOD = R("#381f17", "#522f22", "#6e422e", "#8f593d", "#b07652", "#cf996d");
  const GRASS = R("#264021", "#385e2c", "#4d8038", "#6aa346", "#8bc45a");
  const BRASS = R("#5e3c14", "#8c5f1f", "#bf882a", "#ebbc48", "#ffe488");
  const GLASS_DARK = R("#1e2a3d", "#2f435e", "#4c6c8c", "#8ab0cf");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute static mossy base, red-brick cylindrical tower & crisp white conical shingle roof
  const staticBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    // 1. Lush grassy garden mound & stone doorstep
    part(() => {
      oval(CX, 139, 49, 9.5, (x, y, u, v) => {
        const n = (hash2(x >> 1, y >> 1) - 0.5) * 0.14;
        return pick(GRASS, clamp(0.65 - v * 0.5 - u * 0.18 + n, 0, 1), x, y, 0.5);
      });
      // Stone steps leading up to cottage doorway
      poly([[71, 136], [93, 136], [95, 141], [69, 141]], (x, y) => pick(STONE, clamp(0.88 - (y - 136) * 0.1 - (x - 82) / 50, 0, 1), x, y, 0.35));
      rect(68, 141, 28, 3, STONE[2]);
      // Tiny British daisy tufts & hop sprigs around edge
      for (const [fx, fy, c] of [[42, 136, hex("#ffe97a")], [46, 138, hex("#fff9eb")], [119, 137, hex("#fff9eb")], [124, 135, hex("#ffe26e")]]) {
        oval(fx, fy + 2, 3, 2, GRASS[2]);
        px(fx, fy, c); px(fx + 1, fy, c); px(fx, fy + 1, c);
      }
    }, OUT, 2);

    // 2. Round red-brick oast kiln drum with realistic staggered brick courses, stone plinth, arched door & climbing ivy
    part(() => {
      const hw = 37;
      for (let y = 92; y <= 137; y++) {
        for (let x = CX - hw; x <= CX + hw; x++) {
          const u = (x - CX) / hw; // -1..1 cylindrical wrap
          const cylShade = Math.sqrt(Math.max(0.05, 1 - u * u));
          const lit = clamp(0.46 - 0.45 * u + 0.36 * cylShade, 0, 1);

          // Stone base plinth
          if (y >= 131) {
            const pRow = Math.floor((y - 131) / 3);
            const pOff = (pRow & 1) ? 5 : 0;
            const pSeam = ((x + pOff) % 10) === 0 || y === 134;
            const g = (hash2(x, y) - 0.5) * 0.08;
            px(x, y, pick(STONE, clamp(lit * 0.85 + (pSeam ? -0.22 : g), 0, 1), x, y, 0.4));
            continue;
          }
          // Cylindrical curved brick UV coordinates
          const theta = Math.asin(clamp(u, -0.99, 0.99)) / (Math.PI * 0.5); // -1..1 arc length
          const row = Math.floor((y - 92) / 5);
          const inMortarH = ((y - 92) % 5) === 4;
          const bCoord = (theta + 1) * 4.5 + ((row & 1) ? 0.5 : 0);
          const bId = Math.floor(bCoord);
          const inMortarV = (bCoord - bId) < 0.09;
          const bVar = (hash2(bId, row) - 0.5) * 0.22;
          const grain = (hash2(x, y) - 0.5) * 0.07;

          if (y <= 96) {
            // Deep cast shadow directly under eaves overhang
            const eavesDark = y <= 94 ? 0.08 : 0.2;
            px(x, y, pick(BRICK, clamp(lit * eavesDark + bVar * 0.2, 0, 1), x, y, 0.3));
          } else if (inMortarH || inMortarV) {
            px(x, y, pick(MORTAR, clamp(lit * 0.85 + grain, 0, 1), x, y, 0.35));
          } else {
            px(x, y, pick(BRICK, clamp(lit + bVar + grain, 0, 1), x, y, 0.45));
          }
        }
      }
      // Arched wooden cottage doorway with stone voussoir surround
      for (let y = 113; y <= 137; y++) {
        for (let x = 72; x <= 92; x++) {
          const dx = x - 82, dy = y - 122;
          if (y < 122 && dx * dx + dy * dy > 100) continue;
          const isFrame = (x <= 74 || x >= 90 || (y < 122 && dx * dx + dy * dy > 56));
          if (isFrame) {
            const jnt = (y < 122 && Math.abs(Math.sin(Math.atan2(dy, dx) * 5)) < 0.14) || (y >= 122 && (y % 5) === 0);
            px(x, y, pick(STONE, clamp(0.75 - dx / 22 + (jnt ? -0.22 : 0), 0, 1), x, y, 0.3));
          } else {
            const plank = ((x - 75) % 4) === 0;
            const dL = clamp(0.62 - dx / 28 + (plank ? -0.24 : 0) + (hash2(x, y >> 1) - 0.5) * 0.06, 0, 1);
            px(x, y, pick(WOOD, dL, x, y, 0.35));
          }
        }
      }
      // Iron strap hinges & tiny brass door handle knob
      rect(76, 121, 5, 2, hex("#2b2936"));
      rect(76, 130, 5, 2, hex("#2b2936"));
      oval(86, 127, 1.5, 1.5, BRASS[4]);
      px(86, 126, hex("#fff8c8"));
      // Right smaller cool-glass mullion pane
      rect(100, 108, 12, 13, (x, y) => pick(STONE, 0.72 - (x - 100) / 30, x, y, 0.2));
      rect(102, 110, 8, 9, (x, y) => pick(GLASS_DARK, clamp(0.7 - (y - 110) / 14 + (x - y + 2 < 2 ? 0.25 : 0), 0, 1), x, y, 0.25));
      seg(106, 110, 106, 118, WOOD[1], 1);
      seg(102, 114, 109, 114, WOOD[1], 1);
      rect(99, 121, 14, 2, STONE[2]);
      // Lush climbing ivy draping organically down left brick wall
      const ivyPts = [
        [49, 98], [51, 101], [47, 103], [49, 107], [46, 111], [51, 112],
        [48, 116], [53, 118], [50, 123], [55, 126], [52, 130], [57, 131]
      ];
      for (const [ix, iy] of ivyPts) {
        oval(ix, iy, 3.2, 2.5, (x, y, u, v) => pick(GRASS, clamp(0.72 - v * 0.45 - u * 0.25 + (hash2(x, y) - 0.5) * 0.1, 0, 1), x, y, 0.35));
      }
      // Crisp eaves fascia & white timber soffit collar
      rect(42, 89, 80, 4, (x, y) => y === 89 ? WHITE_ROOF[6] : y === 90 ? WHITE_ROOF[4] : WOOD[1]);
    }, OUT, 2);

    // 3. Tall pure-white iconic Kentish oast kiln conical shingle roof
    part(() => {
      for (let y = 42; y <= 90; y++) {
        const t = (y - 42) / 48;
        const hw = Math.max(6, Math.round(5.8 + Math.pow(t, 1.03) * 40));
        for (let x = CX - hw; x <= CX + hw; x++) {
          const u = (x - CX) / hw;
          const cyl = Math.sqrt(Math.max(0.05, 1 - u * u));
          let l = clamp(0.56 - 0.42 * u + 0.30 * cyl, 0, 1);
          // Delicate white timber/shingle courses curving gently around cone
          const course = ((y - 42) % 5) === 4;
          const row = Math.floor((y - 42) / 5);
          const seam = ((Math.round((u + 1) * (3 + t * 5)) + (row & 1)) !== Math.round(((u - 0.03) + 1) * (3 + t * 5) + (row & 1)));
          const n = (hash2(x, y) - 0.5) * 0.05;
          if (course) l -= 0.12;
          else if (seam && ((y - 42) % 5) > 0) l -= 0.06;
          if (y === 90) l -= 0.2;
          px(x, y, pick(WHITE_ROOF, clamp(l + n, 0, 1), x, y, 0.45));
        }
      }
      // Bright sunlit left ridge highlight line
      seg(CX - 6, 43, CX - 44, 89, WHITE_ROOF[6], 2);
      // Small wooden dormer hatch nestled on right slope
      poly([[94, 68], [103, 68], [105, 79], [93, 79]], (x, y) => pick(WOOD, clamp(0.65 - (x - 94) / 18, 0, 1), x, y, 0.3));
      rect(96, 71, 6, 6, GLASS_DARK[0]);
      px(97, 72, GLASS_DARK[2]);
      seg(93, 68, 104, 68, WHITE_ROOF[6], 1);
      // Antique brass swivel collar band at cone neck
      rect(CX - 8, 40, 17, 4, (x, y) => {
        const u = (x - CX) / 8;
        return pick(BRASS, clamp(0.72 - u * 0.42 - (y - 40) * 0.08, 0, 1), x, y, 0.3);
      });
    }, OUT, 2);

    staticBuf.set(main);
  }

  function drawWarmPane(f) {
    // Left mullion pane flickering warmly with hop-kiln drying hearth light
    const glow = 0.55 + 0.45 * Math.sin((f / 48) * Math.PI * 2);
    const frameC = R("#7a7066", "#a89d90", "#d4cabd", "#ebe3d5");
    rect(54, 107, 15, 16, (x, y) => pick(frameC, clamp(0.8 - (x - 54) / 24, 0, 1), x, y, 0.25));
    const pane = R("#d47e24", "#f0a630", "#ffca4a", "#ffe680", "#fff7c2");
    rect(56, 109, 11, 11, (x, y) => {
      const l = clamp(0.75 - (y - 109) / 20 - Math.abs(x - 61) / 20 + glow * 0.24, 0, 1);
      return pick(pane, l, x, y, 0.25);
    });
    // Cross mullions
    seg(61, 109, 61, 119, WOOD[1], 1);
    seg(56, 114, 66, 114, WOOD[1], 1);
    rect(53, 122, 17, 2, STONE[3]);
    seg(53, 122, 69, 122, STONE[5], 1);
  }

  function drawCowl(f) {
    // Rotating iconic white Kentish cowl hood + pointed wind vane tail fin + soft steam wisps
    const ang = (f / 48) * Math.PI * 2;
    const dir = Math.cos(ang); // +1 mouth right, -1 mouth left
    const front = Math.sin(ang); // >0 mouth turned toward viewer

    // Soft hop-drying steam puffs drifting from hood exhaust mouth
    if (front > -0.4) {
      part(() => {
        for (let k = 0; k < 3; k++) {
          const u = ((f + k * 16) % 48) / 48;
          const sx = CX + dir * (11 + u * 18) + Math.sin(u * 7 + k * 2) * 2.2;
          const sy = 25 - u * 10;
          if (u < 0.72) {
            const r = u < 0.35 ? 4.2 : u < 0.55 ? 3.2 : 2.0;
            oval(sx, sy, r, r * 0.85, (x, y, uu, vv) => pick(WHITE_ROOF, clamp(0.95 - vv * 0.25, 0, 1), x, y, 0.3));
          }
        }
      }, OUT_STEAM, 1);
    }

    part(() => {
      // Base white cylindrical neck seated on brass swivel collar
      rect(CX - 7, 34, 15, 8, (x, y) => {
        const u = (x - CX) / 7;
        return pick(WHITE_ROOF, clamp(0.65 - 0.38 * u + 0.15 * Math.sqrt(Math.max(0, 1 - u * u)), 0, 1), x, y, 0.3);
      });
      // Rounded curved Kentish scoop cowl body
      const hood = [
        [CX - 9, 36], [CX - 11, 26], [CX - 7, 17], [CX + 7, 17], [CX + 11, 25], [CX + 9, 36]
      ];
      poly(hood, (x, y) => {
        const u = (x - CX) / 11;
        const v = (y - 17) / 19;
        return pick(WHITE_ROOF, clamp(0.84 - 0.34 * u - 0.2 * v, 0, 1), x, y, 0.35);
      });
      // Exhaust mouth opening shifting naturally with wind rotation
      if (front > -0.48) {
        const mx = CX + dir * 8.5;
        const mw = 3.2 + Math.abs(front) * 5.2;
        oval(mx, 27, mw, 7.2, (x, y, u, v) => {
          const r = Math.hypot(u, v);
          if (r > 0.78) return hex("#525a70");
          return v < 0 ? hex("#2b3042") : hex("#191b29");
        });
      }
      // Pointed rear weathervane fin pointing opposite exhaust mouth
      const vx = CX - dir * 21;
      if (Math.abs(dir) > 0.16) {
        poly([
          [CX - dir * 6, 18],
          [vx, 16],
          [vx - dir * 6, 22],
          [vx, 28],
          [CX - dir * 6, 29]
        ], (x, y) => pick(WHITE_ROOF, clamp(0.88 - (y - 16) / 16, 0, 1), x, y, 0.3));
        seg(CX - dir * 6, 22, vx - dir * 2, 22, WHITE_ROOF[6], 1);
      } else {
        // Edge-on fin view
        rect(CX - 2, 15, 4, 12, WHITE_ROOF[5]);
      }
      // Bright sun specular dome ridge
      seg(CX - 5, 18, CX + 5, 18, WHITE_ROOF[6], 2);
      // Tiny brass spire cap pin
      oval(CX, 16, 2, 1.5, BRASS[4]);
    }, OUT, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(staticBuf);
    drawWarmPane(f);
    drawCowl(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oast_house_hop_kiln_hi;
},
function(){
const clockwork_astrolabe_shield_hi = (() => {
  // 天球儀の円盾（深い紺の釉薬・逆回転する精密黄金星盤リング・三日月針）12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT = hex("#161124");
  const CX = 82, CY = 82;

  const GOLD = R("#42210b", "#6e3b11", "#9c5c18", "#c9851f", "#ebb336", "#ffd966", "#ffef9e", "#fffbe0");
  const NAVY = R("#090d1f", "#101938", "#182854", "#213a73", "#2f5094", "#436ab0");
  const CYAN = R("#144966", "#23789e", "#3faad1", "#78dbff", "#c4f5ff", "#ffffff");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function goldLit(x, y, offset = 0) {
    const dx = (CX - x) / 62, dy = (CY - y) / 62;
    const grain = (hash2(x, y) - 0.5) * 0.05;
    return clamp(0.56 + dx * 0.34 + dy * 0.38 + offset + grain, 0, 1);
  }

  // Precompute static outer shield dome, bevelled gold rim & 8 jewel studs
  const baseBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    part(() => {
      for (let y = 14; y <= 150; y++) {
        for (let x = 14; x <= 150; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          // 4 subtle sculpted cardinal crest lugs on outer gold rim
          const crest = Math.pow(Math.abs(Math.cos(ang * 2)), 20) * 4.5;
          const outerR = 62 + crest;
          if (r > outerR) continue;

          if (r >= 52.5) {
            // Beveled antique gold shield rim with concentric channel grooves
            let off = 0;
            if (r > outerR - 2.2) off = dx + dy > 0 ? -0.45 : 0.25;
            else if (r > 58.6 && r < 60.2) off = -0.25;
            else if (r > 54.6 && r < 57.6) off = 0.14;
            else if (r < 53.6) off = dx + dy > 0 ? 0.22 : -0.35;
            px(x, y, pick(GOLD, goldLit(x, y, off), x, y, 0.45));
          } else {
            // Domed deep midnight-blue enamel field with subtle latitude/celestial arcs
            const u = dx / 52.5, v = dy / 52.5;
            const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
            const spec = Math.max(0, -0.38 * u - 0.48 * v + 0.68 * z);
            const grain = (hash2(x, y) - 0.5) * 0.04;
            let l = clamp(spec * 0.92 + grain, 0, 1);
            // Very faint engraved meridian circles inside enamel
            const g1 = Math.abs(r - 36) < 0.7 || Math.abs(r - 22) < 0.6;
            const g2 = Math.abs(dx * Math.cos(0.785) - dy * Math.sin(0.785)) < 0.6 || Math.abs(dx * Math.sin(0.785) + dy * Math.cos(0.785)) < 0.6;
            if (g1 || (g2 && r < 50)) l = clamp(l + 0.14, 0, 1);
            px(x, y, pick(NAVY, l, x, y, 0.55));
          }
        }
      }
      // 8 bezel studs: luminous turquoise gems on cardinals, domed gold rivets on diagonals
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rx = CX + Math.cos(a) * 57.2;
        const ry = CY + Math.sin(a) * 57.2;
        const isGem = (i & 1) === 0;
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx, dy);
            if (isGem) {
              if (d > 4.4) continue;
              if (d > 3.2) px(rx + dx, ry + dy, GOLD[1]);
              else {
                const gl = clamp(0.62 - dx * 0.14 - dy * 0.14 + (1 - d / 3.2) * 0.25, 0, 1);
                px(rx + dx, ry + dy, pick(CYAN, gl, rx + dx, ry + dy, 0.2));
              }
            } else {
              if (d > 3.0) continue;
              const gl = clamp(0.65 - dx * 0.18 - dy * 0.2, 0, 1);
              px(rx + dx, ry + dy, pick(GOLD, gl, rx + dx, ry + dy, 0.25));
            }
          }
        }
        if (isGem) px(rx - 1, ry - 1, hex("#ffffff"));
      }
    }, OUT, 2);
    baseBuf.set(main);
  }

  const STARS = [
    [47, 64], [115, 59], [53, 108], [118, 104], [72, 41], [96, 121], [41, 86], [122, 79],
    [62, 50], [103, 47], [60, 118], [104, 116]
  ];

  function drawTwinkles(f) {
    for (let i = 0; i < STARS.length; i++) {
      const [sx, sy] = STARS[i];
      const ph = (f + i * 7) % 24;
      const bright = ph < 5;
      px(sx, sy, bright ? hex("#fff9d4") : NAVY[5]);
      if (bright && i < 8) {
        px(sx - 1, sy, CYAN[3]); px(sx + 1, sy, CYAN[3]);
        px(sx, sy - 1, CYAN[3]); px(sx, sy + 1, CYAN[3]);
      }
    }
  }

  function drawRings(f) {
    const a1 = (f / 48) * Math.PI * 2;
    const a2 = -(f / 48) * Math.PI * 2;

    // Outer clockwise precision toothed gear ring (r = 39..49)
    part(() => {
      for (let y = CY - 52; y <= CY + 52; y++) {
        for (let x = CX - 52; x <= CX + 52; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r < 37.5 || r > 50.5) continue;
          const ang = Math.atan2(dy, dx) - a1;
          const tooth = Math.cos(ang * 12) > 0.36 ? 3.2 : 0;
          if (r < 39.2 || r > 45.8 + tooth) continue;
          const tick = Math.abs(Math.sin(ang * 24)) < 0.12 && r > 40.5 && r < 44.8;
          const innerBevel = r < 40.6 ? -0.28 : r > 45.0 ? 0.16 : 0;
          px(x, y, tick ? GOLD[0] : pick(GOLD, goldLit(x, y, innerBevel), x, y, 0.4));
        }
      }
      // 4 sapphire jewel pins rotating clockwise on outer ring
      for (let i = 0; i < 4; i++) {
        const a = a1 + i * Math.PI * 0.5;
        const gx = CX + Math.cos(a) * 42.6;
        const gy = CY + Math.sin(a) * 42.6;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > 2.8) continue;
            px(gx + dx, gy + dy, pick(CYAN, clamp(0.7 - dx * 0.18 - dy * 0.18, 0, 1), gx + dx, gy + dy, 0.2));
          }
        }
        px(gx - 1, gy - 1, hex("#ffffff"));
      }
    }, OUT, 1);

    // Inner counter-rotating astrolabe gear ring + 4 sculpted cross spokes (r = 22..33)
    part(() => {
      for (let y = CY - 36; y <= CY + 36; y++) {
        for (let x = CX - 36; x <= CX + 36; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r < 13 || r > 34.5) continue;
          const ang = Math.atan2(dy, dx) - a2;
          const tooth = Math.cos(ang * 8) > 0.28 ? 2.8 : 0;
          const inRing = r >= 23 && r <= 29.8 + tooth;
          const inSpoke = r >= 13 && r <= 24 && Math.abs(Math.sin(ang * 2)) < 0.18;
          if (!inRing && !inSpoke) continue;
          if (inSpoke && !inRing) {
            const side = Math.sin(ang * 2) > 0 ? 0.22 : -0.2;
            px(x, y, pick(GOLD, goldLit(x, y, side), x, y, 0.35));
          } else {
            const bev = r < 24.5 ? -0.28 : r > 29.0 ? 0.15 : 0;
            const dot = Math.abs(Math.sin(ang * 16)) < 0.1 && r > 25 && r < 28.4;
            px(x, y, dot ? GOLD[0] : pick(GOLD, goldLit(x, y, bev), x, y, 0.35));
          }
        }
      }
      // 4 glowing pearl-gold accent beads moving counter-clockwise
      for (let i = 0; i < 4; i++) {
        const a = a2 + Math.PI * 0.25 + i * Math.PI * 0.5;
        const bx = CX + Math.cos(a) * 26.5;
        const by = CY + Math.sin(a) * 26.5;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4) px(bx + dx, by + dy, (dx + dy < 0) ? GOLD[7] : GOLD[5]);
          }
        }
      }
    }, OUT, 1);
  }

  function drawCrescentAndCore(f) {
    const cAng = (f / 48) * Math.PI * 2;
    const ca = Math.cos(-cAng), sa = Math.sin(-cAng);
    const pulse = Math.sin((f / 48) * Math.PI * 4);
    part(() => {
      for (let y = CY - 24; y <= CY + 24; y++) {
        for (let x = CX - 24; x <= CX + 24; x++) {
          const dx = x - CX, dy = y - CY;
          const lx = dx * ca - dy * sa;
          const ly = dx * sa + dy * ca;
          const dOut = Math.hypot(lx, ly);
          const dIn = Math.hypot(lx - 6.0, ly);
          const inCres = dOut <= 18.2 && dIn >= 12.8;
          const inNeedle = Math.abs(ly) <= 2.8 && lx >= 9 && lx <= 21.8 && (22.2 - lx) * 0.48 >= Math.abs(ly);
          if (inCres || inNeedle) {
            const bev = ly < 0 ? 0.24 : dOut > 15.5 ? 0.12 : -0.15;
            px(x, y, pick(GOLD, goldLit(x, y, bev), x, y, 0.3));
          }
        }
      }
      // Glowing cyan celestial cabochon core
      for (let y = CY - 10; y <= CY + 10; y++) {
        for (let x = CX - 10; x <= CX + 10; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r > 9.5) continue;
          if (r > 7.6) px(x, y, pick(GOLD, goldLit(x, y, -0.05), x, y, 0.2));
          else {
            const gl = clamp((1 - r / 7.6) * 0.55 - dx * 0.05 - dy * 0.06 + 0.35 + pulse * 0.12, 0, 1);
            px(x, y, pick(CYAN, gl, x, y, 0.35));
          }
        }
      }
      // Crisp specular highlight arc on core
      px(CX - 3, CY - 3, hex("#ffffff"));
      px(CX - 2, CY - 3, hex("#ffffff"));
      px(CX - 3, CY - 2, hex("#ffffff"));
    }, OUT, 2);

    // Subtle delicate magic sparkle crossing upper-left bezel
    const sp = f % 24;
    if (sp < 8) {
      const r = [0, 2, 4, 6, 4, 2, 1, 0][sp];
      if (r > 0) {
        const sx = 46, sy = 44;
        part(() => {
          px(sx, sy, hex("#ffffff"));
          for (let k = 1; k <= r; k++) {
            const c = k === r ? CYAN[3] : GOLD[6];
            px(sx - k, sy, c); px(sx + k, sy, c);
            px(sx, sy - k, c); px(sx, sy + k, c);
          }
        }, hex("#182545"), 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(baseBuf);
    drawTwinkles(f);
    drawRings(f);
    drawCrescentAndCore(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_astrolabe_shield_hi;
},
function(){
const sea_glass_pebbles_cluster_hi = (() => {
  // 海色のシーグラス群（五粒の小石・すりガラスの透過光・優しく巡る煌めき）12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edge, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Five distinct smooth tumbled frosted sea-glass pebbles (back-to-front order)
  const PEBBLES = [
    // 1. Back-left Emerald Green
    {
      cx: 53, cy: 61, rx: 28, ry: 22.5, ang: -0.35, phase: 0, edge: hex("#12362f"),
      ramp: R("#154f40", "#21755b", "#33a37e", "#55cf9f", "#8ae8bf", "#c7fae3", "#f0fff8"),
      skew: (u, v) => u * v * 0.17 + 0.05 * Math.sin(u * 2.5)
    },
    // 2. Back-right Cobalt Blue
    {
      cx: 109, cy: 56, rx: 25.5, ry: 26, ang: 0.25, phase: 10, edge: hex("#151e45"),
      ramp: R("#182c66", "#234696", "#3769c9", "#5c92f0", "#90bfff", "#cce3ff", "#f5faff"),
      skew: (u, v) => -u * 0.11 + 0.05 * Math.cos(v * 2.2)
    },
    // 3. Center Milky White / Frosted Opal
    {
      cx: 83, cy: 85, rx: 21.5, ry: 18, ang: -0.1, phase: 20, edge: hex("#45576b"),
      ramp: R("#7e91a3", "#9fb1c2", "#beccd9", "#d8e3ed", "#ebf2f8", "#f7fbff", "#ffffff"),
      skew: (u, v) => 0.08 * Math.sin(u * 2.3) - v * 0.05
    },
    // 4. Front-left Sky Aqua Cyan
    {
      cx: 48, cy: 104, rx: 29.5, ry: 20.5, ang: 0.18, phase: 30, edge: hex("#153847"),
      ramp: R("#195b70", "#28849e", "#44b3ca", "#70dae8", "#a8f1fa", "#dcfcff", "#f5ffff"),
      skew: (u, v) => -u * v * 0.14 + 0.04 * Math.sin(v * 3.0)
    },
    // 5. Front-right Seafoam Mint
    {
      cx: 112, cy: 105, rx: 27, ry: 21, ang: -0.28, phase: 39, edge: hex("#143838"),
      ramp: R("#1c5957", "#2c857d", "#48b5a7", "#74dbcb", "#a8f0e3", "#d8fff7", "#f4fffd"),
      skew: (u, v) => v * 0.13 + 0.05 * Math.cos(u * 2.6)
    }
  ];

  // Precompute static frosted glass base textures and pixel lists for super fast animation
  const pData = PEBBLES.map(p => {
    const ca = Math.cos(p.ang), sa = Math.sin(p.ang);
    const R0 = Math.ceil(Math.max(p.rx, p.ry)) + 3;
    const pixels = [];
    for (let y = Math.floor(p.cy - R0); y <= Math.ceil(p.cy + R0); y++) {
      for (let x = Math.floor(p.cx - R0); x <= Math.ceil(p.cx + R0); x++) {
        const dx = x - p.cx, dy = y - p.cy;
        const lu = (dx * ca + dy * sa) / p.rx;
        const lv = (-dx * sa + dy * ca) / p.ry;
        const d2 = lu * lu + lv * lv + p.skew(lu, lv);
        if (d2 > 1.0) continue;
        const r = Math.sqrt(Math.max(0, d2));
        // Frost micro-sandblasted texture
        const frost = (hash2(x, y) - 0.5) * 0.11 + (hash2(x >> 1, y >> 1) - 0.5) * 0.06;
        // Frosted sea-glass optical profile: darkened thick edges, warm backlit lower-right glow
        const rimDark = r > 0.84 ? -0.36 : r > 0.68 ? -0.14 : 0;
        const transCore = Math.max(0, 0.62 - Math.hypot(lu - 0.2, lv - 0.26)) * 0.88;
        const topLit = Math.max(0, -0.45 * lu - 0.5 * lv) * 0.42;
        const baseL = 0.34 + rimDark + transCore + topLit + frost;
        const isRimHighlight = (r > 0.44 && r < 0.72 && lu < -0.14 && lv < -0.16 && (lu + lv) < -0.72);
        const isInnerRim = (r > 0.68 && r < 0.84 && lu > 0.08 && lv > 0.2);
        pixels.push({ x, y, lu, lv, baseL, isRimHighlight, isInnerRim });
      }
    }
    return { p, pixels };
  });

  function drawShadow() {
    for (const p of PEBBLES) {
      const sy = Math.round(p.cy + p.ry * 0.74);
      const rx = Math.round(p.rx * 0.76);
      for (let dy = 0; dy <= 5; dy++) {
        const w = Math.round(rx * (1 - dy * 0.14));
        for (let x = Math.round(p.cx - w); x <= Math.round(p.cx + w); x++) {
          if (x >= 4 && x <= N - 5 && sy + dy <= N - 5) {
            main[(sy + dy) * N + x] = dy < 3 ? hex("#1f3142") : hex("#2c4154");
          }
        }
      }
    }
  }

  function drawPebble(pd, f) {
    const { p, pixels } = pd;
    const dist = Math.min((f - p.phase + 48) % 48, (p.phase - f + 48) % 48);
    const glow = Math.max(0, 1 - dist / 12);
    const wavePos = -1.35 + (((f - p.phase + 48) % 48) / 14) * 2.7;

    part(() => {
      for (let i = 0; i < pixels.length; i++) {
        const q = pixels[i];
        let l = q.baseL;
        if (glow > 0) {
          const band = Math.max(0, 1 - Math.abs((q.lu + q.lv * 0.58) - wavePos) * 2.6) * glow;
          l += band * 0.5;
        }
        if (q.isRimHighlight) l = Math.max(l, 0.90);
        else if (q.isInnerRim && glow > 0.18) l = Math.max(l, 0.72 + glow * 0.2);
        px(q.x, q.y, pick(p.ramp, clamp(l, 0, 1), q.x, q.y, 0.55));
      }
      // Wet bright oval sheen dot on upper-left rounded shoulder
      const hx = Math.round(p.cx - p.rx * 0.36);
      const hy = Math.round(p.cy - p.ry * 0.34);
      px(hx, hy, hex("#ffffff")); px(hx + 1, hy, hex("#ffffff"));
      px(hx, hy + 1, hex("#ffffff")); px(hx - 1, hy + 1, p.ramp[6]);
    }, p.edge, 2);

    // Delicate luminous star glint rising softly when caustic light passes
    if (dist <= 5) {
      const sr = [6, 5, 3, 2, 1, 0][dist];
      if (sr > 0) {
        const sx = Math.round(p.cx - p.rx * 0.31);
        const sy = Math.round(p.cy - p.ry * 0.32);
        px(sx, sy, hex("#ffffff"));
        for (let k = 1; k <= sr; k++) {
          const c = k >= sr - 1 ? p.ramp[5] : hex("#ffffff");
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawShadow();
    for (let i = 0; i < pData.length; i++) drawPebble(pData[i], f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_glass_pebbles_cluster_hi;
},
function(){
const blacksmith_scroll_tongs_hi = (() => {
  // 鍛冶職人の長い鉄やっとこ（鍛鉄の二本柄・曲がる掴み口・白熱する鉄片・跳ねる火の粉）12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT_IRON = hex("#181321");
  const OUT_HOT = hex("#3b0e14");
  const OUT_SPARK = hex("#4d1714");

  const IRON = R("#1a1c29", "#272a3b", "#393e54", "#4f5670", "#697391", "#8793b2", "#aebad6", "#d6e0f2");
  const IRON_WARM = R("#2d1822", "#4c2224", "#733226", "#a14a2b", "#d16f32", "#f59e40", "#ffd46e");
  const EMBER = R("#4d1118", "#85181a", "#c42b1c", "#eb5a1e", "#ff962e", "#ffd452", "#fff4b0", "#ffffff");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R0 = Math.max(r0, r1) + 2;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, fn(x, y, ex, ey, r, t));
      }
    }
  }
  function curve(pts, r0, r1, fn) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const ra = r0 + (r1 - r0) * ((i - 1) / (pts.length - 1));
      const rb = r0 + (r1 - r0) * (i / (pts.length - 1));
      cap(a[0], a[1], b[0], b[1], ra, rb, fn);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = OUT_IRON, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function steelShade(heat) {
    return (x, y, ex, ey, r) => {
      const lit = (-0.52 * ex - 0.68 * ey) / (r || 1);
      // Forged hammer-peen micro dimple texture
      const peen = (hash2(x >> 1, y >> 1) - 0.5) * 0.16 + (hash2(x, y) - 0.5) * 0.08;
      // Intense warm orange bounce light from the white-hot billet onto nearby jaws
      const dHot = Math.hypot(x - 42, y - 42);
      if (dHot < 36 && heat > 0.15) {
        const bounce = clamp((1 - dHot / 36) * (0.45 + 0.55 * heat), 0, 1);
        if (ex + ey > -0.25 * r || dHot < 22) {
          return pick(IRON_WARM, clamp(0.32 + bounce * 0.65 + lit * 0.25 + peen, 0, 1), x, y, 0.45);
        }
      }
      return pick(IRON, clamp(0.48 + lit * 0.45 + peen, 0, 1), x, y, 0.45);
    };
  }

  function drawHotIron(heat) {
    part(() => {
      const billet = [
        [27, 36], [42, 23], [61, 39], [57, 56], [40, 62], [25, 49]
      ];
      poly(billet, (x, y) => {
        const d = Math.hypot(x - 43, y - 42);
        const slag = hash2(x >> 1, y >> 1);
        let core = (1 - d / 23) + heat * 0.32 + (hash2(x, y) - 0.5) * 0.06;
        // Occasional dark cooling forge scale flecks along outer crust
        if (d > 13 && slag > 0.84) core -= 0.26;
        return pick(EMBER, clamp(core, 0, 1), x, y, 0.45);
      });
      // Luminous beveled crystal facet gleam inside heated iron
      seg(36, 31, 47, 38, EMBER[6]);
      oval(38, 41, 4.5, 3.2, (x, y, u, v) => pick(EMBER, clamp(0.96 - Math.hypot(u, v) * 0.18, 0, 1), x, y, 0.2));
      px(38, 41, EMBER[7]); px(39, 41, EMBER[7]); px(38, 42, EMBER[7]);
    }, OUT_HOT, 2);
  }

  function drawTongs(heat) {
    const steel = steelShade(heat);
    // 1. Back / lower arm: lower-left curved scroll jaw + lower long forged rein down-right
    part(() => {
      curve([[73, 73], [63, 68], [46, 68], [31, 63], [24, 50], [29, 42]], 6.2, 3.4, steel);
      curve([[73, 73], [90, 95], [110, 121], [129, 141]], 6.0, 4.0, steel);
      // Forged scroll-ball end finial
      oval(131.5, 142.5, 5.6, 5.6, (x, y, u, v) => pick(IRON, clamp(0.62 - 0.42 * u - 0.44 * v + (hash2(x, y) - 0.5) * 0.08, 0, 1), x, y, 0.35));
      px(130, 140, IRON[7]);
    }, OUT_IRON, 2);

    // 2. White-hot forged billet gripped firmly between the curved scroll jaws
    drawHotIron(heat);

    // 3. Front / upper arm: upper curved scroll jaw + upper long forged rein
    part(() => {
      curve([[73, 73], [68, 56], [68, 39], [56, 26], [43, 21], [36, 27]], 6.2, 3.4, steel);
      curve([[73, 73], [97, 88], [121, 108], [140, 123]], 6.0, 4.0, steel);
      // Forged scroll-ball end finial
      oval(142.5, 124.5, 5.6, 5.6, (x, y, u, v) => pick(IRON, clamp(0.62 - 0.42 * u - 0.44 * v + (hash2(x, y) - 0.5) * 0.08, 0, 1), x, y, 0.35));
      px(141, 122, IRON[7]);
      // Crisp hot rim highlight inside front jaw curve
      seg(59, 32, 64, 48, heat > 0.45 ? EMBER[5] : IRON_WARM[4]);
    }, OUT_IRON, 2);

    // 4. Heavy forged crossing pivot boss & domed center rivet
    part(() => {
      oval(73, 73, 11.2, 11.2, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        const grain = (hash2(x, y) - 0.5) * 0.08;
        if (d > 0.78) return pick(IRON, clamp(0.32 - 0.3 * u - 0.3 * v, 0, 1), x, y, 0.35);
        return pick(IRON, clamp(0.65 - 0.38 * u - 0.4 * v + grain, 0, 1), x, y, 0.4);
      });
      oval(73, 73, 5.0, 5.0, (x, y, u, v) => {
        const warmHint = (u < -0.2 && v < -0.1 && heat > 0.45);
        if (warmHint) return pick(IRON_WARM, clamp(0.86 - Math.hypot(u, v) * 0.28, 0, 1), x, y, 0.25);
        return pick(IRON, clamp(0.75 - 0.45 * u - 0.45 * v, 0, 1), x, y, 0.3);
      });
      px(71, 71, hex("#fff0c8"));
    }, OUT_IRON, 2);
  }

  function drawSparks(f) {
    const sparks = [
      { s: 0, dx: -19, dy: -22, big: true },
      { s: 18, dx: -24, dy: -11, big: false },
      { s: 10, dx: -10, dy: -26, big: true },
      { s: 28, dx: -16, dy: -16, big: false }
    ];
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const age = (f - sp.s + 36) % 36;
      if (age >= 13) continue;
      const u = age / 12;
      const sx = 39 + sp.dx * u;
      const sy = 36 + sp.dy * u + 11 * u * u;
      const tx = 39 + sp.dx * Math.max(0, u - 0.16);
      const ty = 36 + sp.dy * Math.max(0, u - 0.16) + 11 * Math.pow(Math.max(0, u - 0.16), 2);
      const c = u < 0.32 ? EMBER[6] : u < 0.65 ? EMBER[4] : EMBER[3];
      part(() => {
        if (u < 0.68) seg(tx, ty, sx, sy, u < 0.45 ? EMBER[4] : EMBER[2]);
        if (sp.big && age < 4) {
          oval(sx, sy, 3.0, 3.0, c);
          px(sx, sy, hex("#ffffff"));
          if (age < 2) {
            for (let k = 1; k <= 4; k++) {
              px(sx - k, sy, EMBER[5]); px(sx + k, sy, EMBER[5]);
              px(sx, sy - k, EMBER[5]); px(sx, sy + k, EMBER[5]);
            }
          }
        } else {
          oval(sx, sy, u < 0.45 ? 2.0 : 1.2, u < 0.45 ? 2.0 : 1.2, c);
          if (u < 0.4) px(sx, sy, hex("#ffffff"));
        }
      }, OUT_SPARK, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    const heat = 0.55 + 0.45 * Math.sin((f / 36) * Math.PI * 2 + 0.5);
    drawTongs(heat);
    drawSparks(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blacksmith_scroll_tongs_hi;
},
function(){
const mon_accordion_mimic_imp_hi = (() => {
  // アコーディオン妖精（赤エナメル筐体・伸び縮みする蛇腹・角と瞳・陽気な跳躍と音符）12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT = hex("#261224");
  const RED_CASE = R("#4d0d22", "#75142d", "#a31e39", "#cc2a46", "#e64359", "#f56c7a", "#ff9ea6");
  const GOLD = R("#61390e", "#945b16", "#c98720", "#f0b83a", "#ffdf78", "#fff6c2");
  const PLEAT = R("#382b45", "#5a4b69", "#877a99", "#b5abbf", "#d8d1e0", "#f0ecf5", "#fffdf7");
  const HORN = R("#4d2c38", "#7a5352", "#b0886b", "#d9bb93", "#f2dfc0", "#fff7e3");
  const GLOVE = R("#9ea8bd", "#c4cddb", "#e3e8f2", "#f5f7fc", "#ffffff");
  const LIMB = R("#361529", "#52213d", "#703052");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawNote(x, y, c, hi) {
    part(() => {
      oval(x, y + 9, 4.8, 3.6, (px0, py0, u, v) => v < -0.2 ? hi : c);
      rect(x + 3, y - 4, 2, 13, c);
      poly([[x + 4, y - 4], [x + 11, y - 1], [x + 11, y + 3], [x + 4, y]], hi);
    }, OUT, 2);
  }

  function drawEye(ex, ey) {
    // Expressive big glossy anime-imp eye
    oval(ex, ey, 7.6, 8.8, hex("#1c1024"));
    oval(ex, ey, 5.4, 6.6, (x, y, u, v) => v > 0.55 ? hex("#dfe6f5") : hex("#fffef9"));
    oval(ex, ey + 0.5, 3.6, 4.4, (x, y, u, v) => v > 0.35 ? hex("#4d224f") : hex("#1b1024"));
    oval(ex - 2, ey - 2.6, 2.0, 2.2, hex("#ffffff"));
    px(ex + 2, ey + 2.5, hex("#d4e8ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);
    const ph = (f / 32) * Math.PI * 2;
    const stretch = Math.sin(ph); // -1 compressed .. +1 wide open
    const hop = Math.round(Math.abs(Math.sin(ph)) * 11);
    const gap = Math.round(34 + stretch * 10); // 24..44
    const bodyH = Math.round(54 - stretch * 5); // squash & stretch
    const cx = 82;
    const cy = 94 - hop;
    const topY = cy - Math.floor(bodyH / 2);
    const botY = topY + bodyH;
    const caseW = 28;
    const lx0 = cx - Math.floor(gap / 2) - caseW;
    const lx1 = cx - Math.floor(gap / 2);
    const rx0 = cx + Math.ceil(gap / 2);
    const rx1 = rx0 + caseW;

    // Ground contact shadow shrinking subtly at hop peak
    const shR = 52 - hop * 1.1;
    oval(cx, 141, shR, 6.2, hex("#332138"));

    // Cute hopping legs & glossy red boots
    const kick = Math.round(Math.sin(ph * 2) * 5);
    part(() => {
      const lDrop = Math.max(0, -kick);
      const rDrop = Math.max(0, kick);
      rect(lx0 + 10, botY - 2, 9, 13 + lDrop, (x, y) => x < lx0 + 13 ? LIMB[2] : LIMB[0]);
      oval(lx0 + 13, botY + 12 + lDrop, 10, 5.5, (x, y, u, v) => pick(RED_CASE, clamp(0.75 - v * 0.4 - u * 0.25, 0, 1), x, y, 0.3));
      rect(rx0 + 9, botY - 2, 9, 13 + rDrop, (x, y) => x < rx0 + 12 ? LIMB[2] : LIMB[0]);
      oval(rx0 + 16, botY + 12 + rDrop, 10, 5.5, (x, y, u, v) => pick(RED_CASE, clamp(0.75 - v * 0.4 - u * 0.25, 0, 1), x, y, 0.3));
    }, OUT, 2);

    // Waving arms & puffy white maestro gloves
    const armY = cy + Math.round(Math.cos(ph * 2) * 8);
    part(() => {
      seg(lx0 + 2, cy + 4, lx0 - 11, armY - 3, LIMB[1], 7);
      oval(lx0 - 13, armY - 5, 6.8, 6.2, (x, y, u, v) => pick(GLOVE, clamp(0.78 - v * 0.38 - u * 0.25, 0, 1), x, y, 0.35));
      seg(rx1 - 2, cy + 4, rx1 + 11, armY - 3, LIMB[1], 7);
      oval(rx1 + 13, armY - 5, 6.8, 6.2, (x, y, u, v) => pick(GLOVE, clamp(0.78 - v * 0.38 - u * 0.25, 0, 1), x, y, 0.35));
    }, OUT, 2);

    // Pleated accordion bellows stretching wide & compressing tight
    part(() => {
      const pleats = 5;
      for (let y = topY + 2; y <= botY - 2; y++) {
        const v = (y - cy) / (bodyH * 0.5);
        for (let x = lx1; x <= rx0; x++) {
          const u = (x - lx1) / Math.max(1, rx0 - lx1);
          const wave = Math.sin(u * pleats * Math.PI * 2);
          const crease = wave > 0.72 ? 0.14 : wave < -0.72 ? -0.18 : 0;
          const vShade = Math.abs(v) > 0.84 ? -0.26 : -v * 0.16;
          const l = clamp(0.54 + wave * 0.34 + crease + vShade + (hash2(x, y) - 0.5) * 0.04, 0, 1);
          px(x, y, pick(PLEAT, l, x, y, 0.45));
        }
      }
      // Subtle leather bellows corner gussets
      for (const gy of [topY + 2, botY - 6]) {
        rect(lx1, gy, 3, 4, hex("#2b2338"));
        rect(rx0 - 2, gy, 3, 4, hex("#2b2338"));
      }
      // Cheerful open singing mouth tucked across bellows center
      const mW = Math.round(9 + Math.max(0, stretch) * 7);
      const mH = Math.round(7 + Math.max(0, stretch) * 4);
      oval(cx, cy + 10, mW, mH, (x, y, u, v) => {
        if (v < -0.45 && Math.abs(u) < 0.75) return hex("#fffdf5");
        if (v > 0.25 && Math.abs(u) < 0.65) return pick(R("#d94c6e", "#ff7a96", "#ffa8b8"), 0.8 - v * 0.4, x, y, 0.2);
        return hex("#401024");
      });
    }, OUT, 2);

    // Little curved devilish imp horns perched atop both casings
    part(() => {
      poly([[lx0 + 8, topY + 2], [lx0 + 2, topY - 16], [lx0 + 20, topY + 2]], (x, y) => {
        const hy = (topY + 2 - y) / 18;
        const hx = (x - (lx0 + 2)) / 18;
        return pick(HORN, clamp(0.85 - hy * 0.55 - hx * 0.32, 0, 1), x, y, 0.35);
      });
      poly([[rx1 - 8, topY + 2], [rx1 - 2, topY - 16], [rx1 - 20, topY + 2]], (x, y) => {
        const hy = (topY + 2 - y) / 18;
        const hx = ((rx1 - 2) - x) / 18;
        return pick(HORN, clamp(0.85 - hy * 0.55 - hx * 0.32, 0, 1), x, y, 0.35);
      });
    }, OUT, 2);

    // Left red enamel casing + ivory piano keys + brass trim + expressive big eye
    part(() => {
      for (let y = topY; y <= botY; y++) {
        for (let x = lx0; x <= lx1; x++) {
          const isTrim = (y <= topY + 2 || y >= botY - 2);
          if (isTrim) {
            px(x, y, pick(GOLD, clamp((y < cy ? 0.86 : 0.42) - (x - lx0) / 80, 0, 1), x, y, 0.25));
            continue;
          }
          const ux = (x - lx0) / caseW;
          const vy = (y - topY) / bodyH;
          const spec = (ux > 0.12 && ux < 0.26 && vy < 0.65) ? 0.16 : 0;
          const grain = (hash2(x, y) - 0.5) * 0.04;
          px(x, y, pick(RED_CASE, clamp(0.82 - ux * 0.35 - vy * 0.36 + spec + grain, 0, 1), x, y, 0.4));
        }
      }
      // Crisp vertical piano keyboard along lower-left flank
      for (let k = 0; k < 5; k++) {
        const ky = topY + 18 + k * 7;
        if (ky + 5 >= botY) break;
        rect(lx0 + 2, ky, 12, 6, (x, y) => y === ky + 5 ? hex("#c8cedb") : x > lx0 + 11 ? hex("#e3e6f0") : hex("#fffdf5"));
        if (k < 4) rect(lx0 + 2, ky + 4, 7, 3, (x, y) => y === ky + 4 ? hex("#44354f") : hex("#1f1629"));
      }
      // Corner brass rivets
      oval(lx0 + 3, topY + 3, 1.5, 1.5, GOLD[5]);
      oval(lx0 + 3, botY - 3, 1.5, 1.5, GOLD[3]);
      drawEye(lx1 - 8, topY + 15);
      // Rosy happy blush oval
      oval(lx1 - 9, topY + 26, 4.2, 2.4, hex("#ff8da8"));
    }, OUT, 2);

    // Right red enamel casing + pearl bass buttons + brass trim + expressive big eye
    part(() => {
      for (let y = topY; y <= botY; y++) {
        for (let x = rx0; x <= rx1; x++) {
          const isTrim = (y <= topY + 2 || y >= botY - 2);
          if (isTrim) {
            px(x, y, pick(GOLD, clamp((y < cy ? 0.86 : 0.42) - (x - rx0) / 80, 0, 1), x, y, 0.25));
            continue;
          }
          const ux = (x - rx0) / caseW;
          const vy = (y - topY) / bodyH;
          const spec = (ux > 0.1 && ux < 0.22 && vy < 0.65) ? 0.16 : 0;
          const grain = (hash2(x, y) - 0.5) * 0.04;
          px(x, y, pick(RED_CASE, clamp(0.84 - ux * 0.4 - vy * 0.36 + spec + grain, 0, 1), x, y, 0.4));
        }
      }
      // Neat staggered pearl bass buttons on right outer face
      for (let k = 0; k < 5; k++) {
        const by = topY + 19 + k * 7;
        if (by + 2 >= botY) break;
        oval(rx1 - 5, by, 2.1, 2.1, (x, y, u, v) => (u + v < -0.2) ? hex("#ffffff") : hex("#b8c2d6"));
        if (k < 4) oval(rx1 - 10, by + 3, 1.8, 1.8, (x, y, u, v) => (u + v < -0.2) ? hex("#fffef8") : hex("#aeb7cc"));
      }
      oval(rx1 - 3, topY + 3, 1.5, 1.5, GOLD[5]);
      oval(rx1 - 3, botY - 3, 1.5, 1.5, GOLD[3]);
      drawEye(rx0 + 8, topY + 15);
      oval(rx0 + 9, topY + 26, 4.2, 2.4, hex("#ff8da8"));
    }, OUT, 2);

    // Floating cheerful musical notes bobbing upward
    const n1 = (f % 16) / 16;
    drawNote(cx - 16 - n1 * 7, topY - 19 - n1 * 15, hex("#f0ad22"), hex("#ffe675"));
    const n2 = ((f + 8) % 16) / 16;
    drawNote(cx + 16 + n2 * 7, topY - 17 - n2 * 15, hex("#3ba8de"), hex("#96eeff"));

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_accordion_mimic_imp_hi;
},
function(){
const person_bell_founder_hi = (() => {
  // 鐘鋳物師（革エプロン姿の職人・耐火粘土の鐘鋳型・溶けた青銅の湯・昇る火花）12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT = hex("#241521");
  const OUT_MOLTEN = hex("#591f14");

  const CLAY = R("#382b2d", "#523e3b", "#6e544c", "#8c6d5f", "#aa8975", "#c9a282");
  const IRON = R("#1e202e", "#2d3145", "#434961", "#5c6480", "#7d88a8");
  const LEATHER = R("#331a12", "#4d2719", "#6b3822", "#8c4e2e", "#b06a3c", "#d48d4e", "#f0b465");
  const LINEN = R("#aba192", "#c7bdaa", "#dfd6c4", "#f0e8d8", "#fff5de");
  const SKIN = R("#b06e56", "#cc896a", "#e6a582", "#f5be9d", "#ffd8b2");
  const MOLTEN = R("#a32f18", "#d95b1e", "#f58e26", "#ffc43b", "#ffe978", "#fffbe0", "#ffffff");
  const CAP = R("#473028", "#614438", "#7d5b49", "#9c755e", "#bf987c");
  const GOLD = R("#7a4e16", "#b87f24", "#ebd059", "#fff4b0");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawBaseShadow() {
    part(() => {
      oval(80, 141, 56, 7.5, hex("#312333"));
      oval(113, 140, 26, 5.5, hex("#42313f"));
    }, OUT, 2);
  }

  function drawBellMold(glow) {
    part(() => {
      const mold = [
        [100, 91], [125, 91], [130, 103], [136, 124], [140, 140],
        [86, 140], [90, 124], [96, 103]
      ];
      poly(mold, (x, y) => {
        const u = (x - 113) / 26;
        const cyl = Math.sqrt(Math.max(0.05, 1 - u * u));
        const clayGrain = (hash2(x, y) - 0.5) * 0.1 + (hash2(x >> 1, y >> 1) - 0.5) * 0.08;
        let l = clamp(0.45 - u * 0.4 + cyl * 0.25 + clayGrain, 0, 1);
        // Warm molten firelight bouncing onto upper mold shoulder
        if (y < 103) l = clamp(l + (1 - (y - 91) / 12) * (0.18 + glow * 0.22), 0, 1);
        return pick(CLAY, l, x, y, 0.5);
      });
      // Vertical sculpted clay seam ribs hinting bell shape within
      seg(101, 98, 95, 136, CLAY[4], 1);
      seg(124, 98, 131, 136, CLAY[1], 1);
      // Two forged iron clamping hoops with brass tension bolts
      for (const [hy, hw] of [[107, 19], [127, 24]]) {
        for (let y = hy; y <= hy + 5; y++) {
          for (let x = 113 - hw; x <= 113 + hw; x++) {
            const u = (x - 113) / hw;
            const l = clamp(0.66 - u * 0.36 - (y - hy) * 0.14, 0, 1);
            px(x, y, pick(IRON, l, x, y, 0.35));
          }
        }
        oval(113 - hw + 3, hy + 2.5, 2.0, 2.0, GOLD[2]);
        oval(113 + hw - 3, hy + 2.5, 2.0, 2.0, GOLD[1]);
      }
      // Pouring funnel basin rim glowing white-hot with pooling bronze
      oval(113, 92, 14.5, 6.2, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.72) return pick(CLAY, clamp(0.65 - v * 0.38 - u * 0.2, 0, 1), x, y, 0.3);
        const core = clamp((1 - r / 0.72) * 0.8 + glow * 0.28, 0, 1);
        return pick(MOLTEN, core, x, y, 0.3);
      });
    }, OUT, 2);
  }

  function drawArtisan(shift, glow) {
    // 1. Sturdy brown leather foundry boots
    part(() => {
      rect(35, 128, 14, 12, (x, y) => pick(LEATHER, clamp(0.65 - (x - 35) / 28 - (y - 128) / 20, 0, 1), x, y, 0.3));
      rect(33, 137, 19, 5, LEATHER[1]);
      rect(57, 128, 14, 12, (x, y) => pick(LEATHER, clamp(0.6 - (x - 57) / 28 - (y - 128) / 20, 0, 1), x, y, 0.3));
      rect(57, 137, 19, 5, LEATHER[1]);
    }, OUT, 2);

    // 2. Trousers, cream linen shirt & thick stitched leather founder apron
    part(() => {
      rect(37, 108, 30, 22, (x, y) => pick(IRON, x > 51 && x < 54 ? 0.08 : clamp(0.4 - (x - 37) / 70, 0, 1), x, y, 0.35));
      // Cream linen shirt torso catching warm golden forge light on right side
      poly([[38, 59 + shift], [70, 59 + shift], [72, 91 + shift], [36, 91 + shift]], (x, y) => {
        const fold = Math.sin((x + y * 0.3) * 0.35) * 0.06;
        const lit = clamp(0.75 - (x - 33) / 70 + fold + (x > 58 && glow > 0.25 ? glow * 0.22 : 0), 0, 1);
        return pick(LINEN, lit, x, y, 0.4);
      });
      // Thick oiled saddle-leather apron
      poly([
        [40, 62 + shift], [65, 62 + shift], [72, 91 + shift],
        [75, 128], [35, 128], [36, 91 + shift]
      ], (x, y) => {
        const g = (hash2(x, y) - 0.5) * 0.08 + (hash2(x >> 2, y >> 1) - 0.5) * 0.06;
        let l = clamp(0.68 - (x - 35) / 56 - (y - 62) / 140 + g, 0, 1);
        if (x >= 63 && y < 114 && glow > 0.2) l = clamp(l + glow * 0.42, 0, 1);
        return pick(LEATHER, l, x, y, 0.45);
      });
      // Shoulder straps, brass buckles, waist belt & stitched pocket
      seg(41, 59 + shift, 44, 71 + shift, LEATHER[1], 4);
      seg(63, 59 + shift, 65, 71 + shift, LEATHER[1], 4);
      rect(63, 66 + shift, 5, 5, GOLD[2]); px(64, 67 + shift, GOLD[3]);
      rect(37, 88 + shift, 35, 5, LEATHER[1]);
      rect(61, 88 + shift, 5, 5, GOLD[2]);
      rect(46, 100, 18, 13, LEATHER[1]);
      seg(46, 100, 63, 100, LEATHER[5], 1);
      // Tiny stitch dashes along apron pocket
      for (let sx = 48; sx <= 61; sx += 3) px(sx, 102, LEATHER[4]);
    }, OUT, 2);

    // 3. Firelit head, focused eye, rolled cap & curly dark sideburn
    part(() => {
      rect(46, 51 + shift, 14, 10, (x, y) => pick(SKIN, 0.55 - (x - 46) / 30, x, y, 0.3));
      oval(53, 41 + shift, 15, 16, (x, y, u, v) => {
        let l = clamp(0.55 + u * 0.28 - v * 0.14, 0, 1);
        if (u > 0.25 && v > -0.2) l = clamp(l + glow * 0.26, 0, 1);
        return pick(SKIN, l, x, y, 0.4);
      });
      // Focused artisan eye peering down at glowing molten pour
      rect(60, 39 + shift, 4, 4, OUT);
      px(61, 39 + shift, hex("#fff8e0"));
      seg(57, 35 + shift, 65, 37 + shift, hex("#4f2d22"), 2);
      // Sculpted nose & warm smile line
      oval(67, 44 + shift, 2.2, 2.4, SKIN[2]);
      seg(61, 49 + shift, 65, 48 + shift, hex("#7d4636"), 1);
      // Curly dark hair tucked under cap
      oval(41, 40 + shift, 8, 10, (x, y, u, v) => pick(CAP, clamp(0.28 - v * 0.2, 0, 1), x, y, 0.35));
      // Rolled cloth founder cap
      oval(52, 28 + shift, 16.5, 8.6, (x, y, u, v) => pick(CAP, clamp(0.65 - u * 0.3 - v * 0.35, 0, 1), x, y, 0.4));
      seg(37, 31 + shift, 67, 31 + shift, CAP[4], 3);
      seg(37, 33 + shift, 67, 33 + shift, CAP[1], 1);
    }, OUT, 2);

    // 4. Arms & heavy dark leather gauntlets gripping pouring crucible tongs
    part(() => {
      // Back arm
      seg(56, 68 + shift, 74, 71 + shift, LINEN[2], 7);
      oval(76, 69 + shift, 7.2, 5.6, (x, y, u, v) => pick(LEATHER, clamp(0.45 + u * 0.25 - v * 0.25, 0, 1), x, y, 0.35));
      // Front arm + rolled cuff
      seg(45, 68 + shift, 68, 76 + shift, LINEN[3], 9);
      rect(64, 71 + shift, 5, 10, LINEN[1]);
      oval(76, 78 + shift, 8.5, 6.2, (x, y, u, v) => pick(LEATHER, clamp(0.55 + u * 0.3 - v * 0.2 + glow * 0.14, 0, 1), x, y, 0.35));
      // Short forged iron crucible rod
      seg(74, 76 + shift, 90, 69 + shift, IRON[2], 4);
    }, OUT, 2);
  }

  function drawCrucibleAndPour(shift, f, glow) {
    const cx = 97, cy = 67 + shift;
    part(() => {
      // Graphite crucible brimming with white-hot liquid bronze
      poly([
        [cx - 14, cy - 8], [cx + 10, cy - 3], [cx + 16, cy + 5],
        [cx + 3, cy + 14], [cx - 14, cy + 9]
      ], (x, y) => {
        if (y <= cy - 2) return MOLTEN[3];
        if (x > cx + 4) return CLAY[3];
        return pick(IRON, clamp(0.45 + (x - cx) / 36, 0, 1), x, y, 0.35);
      });
      // Glowing molten meniscus pool
      oval(cx + 2, cy - 2, 10.5, 4.5, (x, y, u, v) => pick(MOLTEN, clamp(0.85 - Math.hypot(u, v) * 0.25, 0, 1), x, y, 0.25));
      seg(cx + 2, cy - 2, cx + 14, cy + 2, MOLTEN[5], 2);
    }, OUT, 2);

    // Thick rippling golden molten bronze stream pouring into bell mold funnel
    part(() => {
      const sx0 = 109.5, sy0 = 69 + shift;
      const sx1 = 113.0, sy1 = 92.5;
      for (let y = Math.floor(sy0); y <= Math.ceil(sy1); y++) {
        const u = (y - sy0) / (sy1 - sy0);
        const mx = sx0 + (sx1 - sx0) * u + Math.sin(u * 8 - f * 0.55) * 1.1;
        const ripple = ((y - f * 3) & 7) < 2;
        const halfW = u < 0.25 ? 5.2 : 3.6;
        for (let x = Math.round(mx - halfW); x <= Math.round(mx + halfW); x++) {
          const dist = Math.abs(x - mx) / halfW;
          let l = clamp(1 - dist * 0.72 + (ripple ? 0.14 : 0), 0, 1);
          px(x, y, pick(MOLTEN, l, x, y, 0.25));
        }
      }
      // Hot splash drops leaping slightly at funnel contact
      const sp = (f % 6) < 3 ? 2 : 0;
      oval(106 - sp, 88 - sp * 0.5, 2, 2, MOLTEN[4]);
      oval(120 + sp, 88 - sp * 0.5, 2, 2, MOLTEN[3]);
    }, OUT_MOLTEN, 1);

    // Warm floating sparks drifting lazily upward from the funnel
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 6) % 36) / 36;
      const sx = 107 + (i % 3) * 5 + Math.sin(u * 9 + i * 1.9) * 8.5;
      const sy = 86 - u * 62;
      if (sy < 18) continue;
      const c = u < 0.3 ? MOLTEN[5] : u < 0.65 ? MOLTEN[3] : MOLTEN[2];
      part(() => {
        oval(sx, sy, u < 0.4 ? 2.2 : 1.4, u < 0.4 ? 2.2 : 1.4, c);
        if (u < 0.3) px(sx, sy, MOLTEN[6]);
      }, OUT_MOLTEN, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    const shift = Math.sin((f / 36) * Math.PI * 2) > 0.45 ? 2 : 0;
    const glow = 0.5 + 0.5 * Math.sin((f / 36) * Math.PI * 4);
    drawBaseShadow();
    drawBellMold(glow);
    drawArtisan(shift, glow);
    drawCrucibleAndPour(shift, f, glow);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_bell_founder_hi;
},
function(){
const animal_chevrotain_mouse_deer_hi = (() => {
  // 森の小さなマメジカ（赤褐色の毛並みと白い斑点列・鉛筆のように細い脚・潤んだ瞳）12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT = hex("#261522");
  const OUT_SOFT = hex("#59231a");
  const FUR = R("#5c2419", "#7d3522", "#9e4628", "#bd5a30", "#d6723b", "#e88e50", "#f5b073");
  const CREAM = R("#d4b99d", "#e8d4bc", "#f5e9d8", "#fffaf0");
  const MOSS = R("#264023", "#395e2f", "#50823b", "#6da84a", "#8fd05e");
  const PINK = R("#bf6c6c", "#de8a82", "#f5ada0");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    const stepPhase = f >= 14 && f <= 30 ? Math.sin(((f - 14) / 16) * Math.PI) : 0;
    const breath = Math.sin((f / 48) * Math.PI * 4) * 0.8;
    const twitch = (f === 8 || f === 9 || f === 38 || f === 39) ? 1 : 0;
    const blink = (f === 32 || f === 33);
    const tailWag = Math.sin((f / 48) * Math.PI * 4) > 0.5 ? 2 : 0;

    // 1. Soft mossy forest ground tuft anchor
    part(() => {
      oval(84, 140, 52, 6.2, (x, y, u, v) => {
        const n = (hash2(x >> 1, y >> 1) - 0.5) * 0.16;
        return pick(MOSS, clamp(0.62 - v * 0.5 + n, 0, 1), x, y, 0.5);
      });
      // Delicate grass blade sprigs
      for (const [gx, gy] of [[38, 138], [43, 136], [122, 136], [128, 138]]) {
        seg(gx, gy + 2, gx - 2, gy - 2, MOSS[4], 1);
        seg(gx + 2, gy + 2, gx + 4, gy - 1, MOSS[3], 1);
      }
    }, OUT, 2);

    // 2. FAR pencil-thin back-left & front-far legs
    part(() => {
      // Far front leg
      seg(70, 94, 68, 135, FUR[0], 3);
      seg(69, 94, 67, 135, FUR[1], 1);
      rect(64, 135, 5, 4, OUT);
      // Far rear leg with delicate hock bend
      seg(105, 89, 110, 111, FUR[1], 4);
      seg(110, 111, 106, 135, FUR[0], 3);
      rect(103, 135, 5, 4, OUT);
    }, OUT, 2);

    // 3. Short fluffy mouse-deer tail with bright white underside
    part(() => {
      oval(133, 73 - tailWag, 7.5, 10, (x, y, u, v) => u < -0.05 ? pick(FUR, clamp(0.55 - v * 0.25, 0, 1), x, y, 0.35) : pick(CREAM, clamp(0.85 - v * 0.2, 0, 1), x, y, 0.3));
    }, OUT, 2);

    // 4. Plump arched reddish-brown body with glossy fur texture & rows of creamy white spots
    part(() => {
      // Higher rounded rump blending into chest
      oval(96, 77 + breath * 0.5, 37, 25, (x, y, u, v) => {
        const coat = (hash2(x >> 1, y) - 0.5) * 0.1 + (hash2(x, y) - 0.5) * 0.05;
        if (v > 0.62 && u < 0.52) return pick(CREAM, clamp(0.86 - (v - 0.62) * 0.4 + coat, 0, 1), x, y, 0.4);
        if (v > 0.48 && u < 0.52) return pick(CREAM, clamp(0.32 + coat, 0, 1), x, y, 0.45);
        return pick(FUR, clamp(0.68 - v * 0.52 - u * 0.22 + coat, 0, 1), x, y, 0.5);
      });
      // Rounded chest shoulder contour blending into neck
      oval(68, 80 + breath * 0.6, 18, 18, (x, y, u, v) => {
        const coat = (hash2(x, y) - 0.5) * 0.07;
        if (u < -0.25 && v > 0.05) return pick(CREAM, clamp(0.85 - v * 0.25 + coat, 0, 1), x, y, 0.35);
        return pick(FUR, clamp(0.68 - v * 0.45 + coat, 0, 1), x, y, 0.45);
      });
      // Slender curved neck connecting cleanly to delicate head
      poly([[58, 49], [70, 60], [72, 82], [50, 77], [48, 57]], (x, y) => {
        if (x < 56 && y > 58) return pick(CREAM, clamp(0.88 - (y - 58) / 36, 0, 1), x, y, 0.3);
        return pick(FUR, clamp(0.7 - (y - 49) / 48 - (x - 56) / 60, 0, 1), x, y, 0.4);
      });
      // Signature chevrotain flank markings: 3 neat arched rows of cream white spots/dashes
      const rows = [
        [[78, 67], [90, 66], [102, 66], [114, 68], [124, 71]],
        [[74, 76], [85, 76], [97, 76], [109, 76], [120, 78]],
        [[81, 86], [93, 86], [105, 86], [117, 87]]
      ];
      for (const row of rows) {
        for (const [sx, sy] of row) {
          oval(sx, sy + breath * 0.4, 3.6, 1.5, (x, y, u, v) => v < 0 ? CREAM[3] : CREAM[2]);
        }
      }
    }, OUT, 2);

    // 5. NEAR pencil-thin hind leg (smoothly shaded thigh blending into rump)
    part(() => {
      oval(118, 86, 11.5, 14.5, (x, y, u, v) => {
        const coat = (hash2(x, y) - 0.5) * 0.08;
        return pick(FUR, clamp(0.58 - u * 0.32 - v * 0.2 + coat, 0, 1), x, y, 0.45);
      });
      seg(121, 96, 126, 112, FUR[2], 4);
      seg(126, 112, 122, 135, FUR[2], 3);
      seg(125, 112, 121, 135, FUR[4], 1);
      rect(118, 135, 7, 4, OUT);
      px(119, 135, hex("#524554"));
    }, OUT_SOFT, 1);
    // Re-ink outer dark silhouette softly around back of hind leg
    seg(124, 96, 129, 112, OUT, 1);
    seg(129, 112, 125, 135, OUT, 1);
    rect(118, 135, 7, 4, OUT);

    // 6. NEAR pencil-thin front leg (gently lifts, bends & steps forward!)
    part(() => {
      const liftY = Math.round(stepPhase * 14);
      const fwdX = Math.round(stepPhase * 14);
      const kneeX = 59 - Math.round(stepPhase * 10);
      const kneeY = 113 - Math.round(stepPhase * 7);
      const hoofX = 56 - fwdX;
      const hoofY = 135 - liftY;
      seg(61, 91, kneeX, kneeY, FUR[3], 3);
      seg(60, 91, kneeX - 1, kneeY, FUR[5], 1);
      seg(kneeX, kneeY, hoofX, hoofY, FUR[2], 3);
      seg(kneeX - 1, kneeY, hoofX - 1, hoofY, FUR[4], 1);
      rect(hoofX - 3, hoofY, 7, 4, OUT);
      px(hoofX - 2, hoofY, hex("#5a4b5c"));
    }, OUT, 2);

    // 7. Far back ear
    part(() => {
      poly([[55, 45], [60, 26], [67, 31], [62, 47]], (x, y) => pick(FUR, clamp(0.45 - (x - 55) / 20, 0, 1), x, y, 0.3));
    }, OUT, 2);

    // 8. Delicate head, tapered snout, shiny nose & huge luminous dewy eye
    part(() => {
      const hy = 52 + breath * 0.4;
      oval(48, hy, 17, 14.5, (x, y, u, v) => {
        const coat = (hash2(x, y) - 0.5) * 0.06;
        if (v > 0.46) return pick(CREAM, clamp(0.86 - u * 0.15 + coat, 0, 1), x, y, 0.35);
        return pick(FUR, clamp(0.72 - v * 0.48 - u * 0.18 + coat, 0, 1), x, y, 0.45);
      });
      // Delicate tapering snout facing left
      poly([[37, hy - 7], [19, hy + 2], [24, hy + 10], [41, hy + 12]], (x, y) => {
        if (y >= hy + 5) return pick(CREAM, 0.85 - (x - 19) / 80, x, y, 0.3);
        return pick(FUR, clamp(0.68 - (hy - y) / 14 - (38 - x) / 60, 0, 1), x, y, 0.35);
      });
      // Glossy dark wet nose tip
      oval(21, hy + 4, 3.2, 2.8, OUT);
      px(20, hy + 2, hex("#8e7b94"));
      // Soft shy smile contour
      seg(24, hy + 8, 29, hy + 7, hex("#5c2a1e"), 1);
      // Huge expressive dewy dark mouse-deer eye (with quick cute blink)
      if (blink) {
        seg(38, hy, 49, hy, OUT, 2);
        px(41, hy + 2, OUT);
      } else {
        oval(43.5, hy - 1, 6.8, 7.2, hex("#1a1121"));
        oval(43.5, hy - 0.5, 4.8, 5.2, (x, y, u, v) => v > 0.3 ? hex("#3d2a47") : hex("#1f1429"));
        oval(41, hy - 4, 2.2, 2.2, hex("#ffffff")); // crisp bright catchlight
        px(46, hy + 1.5, hex("#d4edff"));           // dewy lower sparkle
        px(41, hy + 2.5, hex("#6b5278"));           // luminous lower iris sheen
      }
      // Subtle pale cream eyebrow dash
      seg(42, hy - 9, 47, hy - 8, CREAM[2], 1);
    }, OUT, 2);

    // 9. Near teardrop ear (twitches charmingly!)
    part(() => {
      const tx = twitch ? 5 : 0;
      const ty = twitch ? 5 : 0;
      poly([[50, 44], [52 + tx, 26 + ty], [62 + tx, 31 + ty], [57, 46]], (x, y) => {
        const inner = (x >= 53 + tx * 0.45 && x <= 58 + tx * 0.45 && y >= 31 + ty && y <= 41 + ty);
        if (inner) return pick(PINK, clamp(0.8 - (y - 31 - ty) / 16, 0, 1), x, y, 0.3);
        return pick(FUR, clamp(0.75 - (y - 26 - ty) / 30, 0, 1), x, y, 0.35);
      });
    }, OUT, 2);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_chevrotain_mouse_deer_hi;
},
function(){
const food_paris_brest_ring_hi = (() => {
  // パリブレスト（車輪型リングシュー・プラリネクリーム絞り・焼きアーモンド・粉砂糖）12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT = hex("#2e181b");
  const OUT_CREAM = hex("#452116");
  const OUT_ALMOND = hex("#4d2515");
  const CX = 82;

  const CHOUX = R("#4d2412", "#6e3616", "#944e1c", "#ba6d24", "#d98f38", "#ebb154", "#f5ce7a", "#fce4a8");
  const CREAM = R("#5e3018", "#874a24", "#b06b34", "#d4914e", "#ebb87a", "#f7dab0", "#fff4dc");
  const ALMOND = R("#7a401d", "#ab662e", "#d49857", "#ebd09c", "#fff0cf");
  const SUGAR = R("#ebe4de", "#f7f2ec", "#fffdf8");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function part(fn, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static baked bottom ring, center shadow cavity, top sugared choux crown & toasted almonds cached!
  const botBuf = new Uint32Array(N * N);
  const topBuf = new Uint32Array(N * N);

  function renderChoux(cy, rxOut, ryOut, rxIn, ryIn, isTop) {
    part(() => {
      for (let y = Math.floor(cy - ryOut - 3); y <= Math.ceil(cy + ryOut + 3); y++) {
        for (let x = Math.floor(CX - rxOut - 3); x <= Math.ceil(CX + rxOut + 3); x++) {
          const dx = x - CX, dy = y - cy;
          const rOut = Math.hypot(dx / rxOut, dy / ryOut);
          const rIn = Math.hypot(dx / rxIn, dy / ryIn);
          if (rOut > 1.0 || rIn < 1.0) continue;
          const ang = Math.atan2(dy / ryOut, dx / rxOut);
          const puff = Math.sin(ang * 12) * 0.065;
          const t = clamp((rOut - rxIn / rxOut) / (1 - rxIn / rxOut), 0, 1);
          const dome = Math.sin(t * Math.PI);
          // Crispy choux crackle & baked blister texture
          const crust = (hash2(x >> 1, y >> 1) - 0.5) * 0.14 + (hash2(x, y) - 0.5) * 0.08;
          const crackle = Math.abs(Math.sin(ang * 16 + t * 5 + crust * 3)) < 0.08 && dome > 0.3 ? -0.22 : 0;
          let l = clamp(-0.28 * (dx / rxOut) - 0.42 * (dy / ryOut) + 0.62 * dome + puff + crust + crackle, 0, 1);
          if (!isTop) l = clamp(l * 0.82 - 0.05, 0, 1);
          else l = clamp(l + 0.06, 0, 1);

          let c = pick(CHOUX, l, x, y, 0.55);
          // Fine snow-like powdered sugar dusting on top crown
          if (isTop && dome > 0.42 && dy / ryOut < 0.72) {
            const dVal = (BAYER[(y & 3) * 4 + (x & 3)] / 16) * 0.6 + hash2(x, y) * 0.4 + Math.sin(ang * 7) * 0.14;
            if (dVal > 0.74) c = SUGAR[2];
            else if (dVal > 0.63) c = SUGAR[1];
            else if (dVal > 0.55 && dome > 0.62) c = SUGAR[0];
          }
          px(x, y, c);
        }
      }
      // Crisp inner baked pastry wall ring
      if (isTop) {
        for (let a = 0; a < 100; a++) {
          const ang = (a / 100) * Math.PI * 2;
          const ix = CX + Math.cos(ang) * (rxIn + 1.0);
          const iy = cy + Math.sin(ang) * (ryIn + 1.0);
          px(ix, iy, CHOUX[1]); px(ix, iy + 1, CHOUX[0]);
        }
      }
    }, OUT, 2);
  }

  function renderAlmonds() {
    const almonds = [
      { x: 43, y: 48, ang: -0.5 }, { x: 63, y: 37, ang: 0.2 },
      { x: 87, y: 35, ang: -0.15 }, { x: 112, y: 41, ang: 0.52 },
      { x: 125, y: 58, ang: 1.05 }, { x: 34, y: 65, ang: 1.18 },
      { x: 51, y: 74, ang: -0.32 }, { x: 77, y: 81, ang: 0.14 },
      { x: 105, y: 77, ang: -0.38 }, { x: 120, y: 70, ang: 0.32 },
      { x: 66, y: 45, ang: -0.7 }, { x: 99, y: 44, ang: 0.65 }
    ];
    for (const a of almonds) {
      const ca = Math.cos(a.ang), sa = Math.sin(a.ang);
      part(() => {
        for (let dy = -7; dy <= 7; dy++) {
          for (let dx = -9; dx <= 9; dx++) {
            const u = (dx * ca + dy * sa) / 8.0;
            const v = (-dx * sa + dy * ca) / 4.2;
            const d2 = u * u + v * v;
            if (d2 > 1.0) continue;
            const skinEdge = d2 > 0.66;
            const grain = (hash2(a.x + dx, a.y + dy) - 0.5) * 0.08;
            if (skinEdge) px(a.x + dx, a.y + dy, pick(ALMOND, clamp(0.18 + grain, 0, 1), a.x + dx, a.y + dy, 0.3));
            else px(a.x + dx, a.y + dy, pick(ALMOND, clamp(0.76 - 0.25 * u - 0.25 * v + grain, 0, 1), a.x + dx, a.y + dy, 0.35));
          }
        }
      }, OUT_ALMOND, 1);
    }
  }

  {
    main.fill(0);
    // Cast bakery shadow underneath base ring
    part(() => { oval(CX, 108, 60, 31, hex("#361f22")); }, OUT, 2);
    // Lower baked choux half
    renderChoux(95.5, 61, 35.5, 25, 15.2, false);
    botBuf.set(main);

    main.fill(0);
    // Hollow dark ring center cavity visible inside pastry
    oval(CX, 66, 21.5, 10.5, (x, y, u, v) => {
      if (v > 0.28) return hex("#6e3a1c");
      if (v > -0.15) return hex("#4a2414");
      return hex("#2d1410");
    });
    // Upper sugared choux crown
    renderChoux(59.5, 59, 32.5, 23.5, 13.5, true);
    renderAlmonds();
    topBuf.set(main);
  }

  // Precompute rosette depth-sorted list
  const ROSETTES = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    ROSETTES.push({ a, cx: CX + Math.cos(a) * 46.5, cy: 81.5 + Math.sin(a) * 29.5 });
  }
  ROSETTES.sort((p, q) => p.cy - q.cy);

  function drawCreamSwirls(f) {
    const sweep = (f / 48) * Math.PI * 2;
    part(() => {
      for (let i = 0; i < ROSETTES.length; i++) {
        const s = ROSETTES[i];
        let dAng = Math.abs(s.a - (sweep - Math.PI));
        if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
        const shine = Math.max(0, 1 - dAng / 0.9);
        oval(s.cx, s.cy, 10.8, 9.2, (x, y, u, v) => {
          const r = Math.hypot(u, v);
          const swirl = Math.sin(Math.atan2(v, u) * 4 + r * 4.5);
          const l = clamp(0.45 - 0.28 * u - 0.36 * v + (1 - r) * 0.32 + swirl * 0.16 + shine * 0.34, 0, 1);
          return pick(CREAM, l, x, y, 0.4);
        });
      }
    }, OUT_CREAM, 2);
  }

  function twinkle(f, at, x, y) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 2, 4, 6, 4, 2, 1, 0][t];
    if (r === 0) return;
    part(() => {
      px(x, y, hex("#ffffff"));
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? hex("#ffe99e") : hex("#ffffff");
        px(x - k, y, c); px(x + k, y, c);
        px(x, y - k, c); px(x, y + k, c);
      }
    }, hex("#59321b"), 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(botBuf);
    drawCreamSwirls(f);
    for (let i = 0; i < N * N; i++) {
      if (topBuf[i]) main[i] = topBuf[i];
    }
    twinkle(f, 0, 53, 44);
    twinkle(f, 16, 111, 49);
    twinkle(f, 32, 79, 86);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_paris_brest_ring_hi;
}
]);
