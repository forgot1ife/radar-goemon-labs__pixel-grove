window.pixelBatch("7461-16bit",[
function(){
const bg_pottery_kiln_yard_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#261822"),
    W: c32("#ffffff"),
    // Sunny sky gradient
    sk0: c32("#5ca6e6"), sk1: c32("#80c4f4"), sk2: c32("#aadcf8"), sk3: c32("#d8f0fc"),
    // Fluffy cloud & gentle kiln smoke
    cl0: c32("#d0dfed"), cl1: c32("#f4faff"),
    sm0: c32("#b6c6d8"), sm1: c32("#dce6f2"), sm2: c32("#ffffff"),
    // Distant foliage & cypress trees
    lf0: c32("#284d2c"), lf1: c32("#3f763a"), lf2: c32("#669e46"), lf3: c32("#98c860"),
    // Sunlit workshop plaster wall & tile roof
    pl0: c32("#c4a88e"), pl1: c32("#e2cbb0"), pl2: c32("#f6e6cf"),
    rf0: c32("#6e2e20"), rf1: c32("#9c442c"), rf2: c32("#c4623c"),
    // Brick kiln & chimney
    bk0: c32("#4d201c"), bk1: c32("#7d3324"), bk2: c32("#ab4a30"), bk3: c32("#d06b44"),
    st0: c32("#6c6260"), st1: c32("#9c908a"),
    // Glowing kiln embers inside archway
    em0: c32("#3b1214"), em1: c32("#8c2818"), em2: c32("#e06822"), em3: c32("#ffbe48"),
    // Courtyard flagstones (warm sunlit vs soft shade)
    fg0: c32("#7c685e"), fg1: c32("#a88e7c"), fg2: c32("#cca98a"),
    fg3: c32("#e8c89e"), fg4: c32("#faeaBE"),
    // Wood bench & firewood logs
    wd0: c32("#4a2818"), wd1: c32("#754224"), wd2: c32("#a66438"), wd3: c32("#cc8c58"),
    // Unglazed terracotta pots & amphorae
    tc0: c32("#5c2418"), tc1: c32("#8f3c22"), tc2: c32("#bf5a34"),
    tc3: c32("#e4824c"), tc4: c32("#f8b67c"),
    sun: c32("#fff2b8")
  };

  // Framed rounded vignette bounds: 4..63 = 60x60 (occ = 88.2%, edge = 0)
  function insideFrame(x, y) {
    if (x < 4 || y < 4 || x > 63 || y > 63) return false;
    const dx = Math.max(0, 6 - x, x - 61);
    const dy = Math.max(0, 6 - y, y - 61);
    return dx + dy <= 2;
  }
  function isBorder(x, y) {
    if (!insideFrame(x, y)) return false;
    return !insideFrame(x - 1, y) || !insideFrame(x + 1, y) || !insideFrame(x, y - 1) || !insideFrame(x, y + 1);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!insideFrame(x, y) || !c) return;
    main[y * N + x] = c;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof fn === "function" ? fn(x + i, y + j) : fn;
      if (v) px(x + i, y + j, v);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry + 0.5); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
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
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }

  function drawPot(cx, by, rW, h, hasHandles, glint) {
    // Contact shadow on courtyard stone
    oval(cx + 1, by, rW * 0.95, 1.8, C.fg0);
    // Vessel silhouette profile (classic rounded terracotta jar/amphora)
    const topY = by - h;
    for (let y = topY; y <= by; y++) {
      const t = (y - topY) / h; // 0 = rim, 1 = foot
      let w;
      if (t < 0.14) w = rW * 0.62;
      else if (t < 0.25) w = rW * 0.46;
      else if (t < 0.78) w = rW * (0.46 + 0.56 * Math.sin(((t - 0.22) / 0.66) * Math.PI));
      else w = rW * (0.64 - (t - 0.78) * 0.5);
      const xL = Math.round(cx - w), xR = Math.round(cx + w);
      px(xL - 1, y, C.K); px(xR + 1, y, C.K);
      for (let x = xL; x <= xR; x++) {
        const u = (x - cx) / Math.max(0.5, w);
        let col = C.tc2;
        if (t < 0.12) col = u < 0 ? C.tc3 : C.tc1;
        else if (u < -0.52) col = (glint && t > 0.3 && t < 0.55) ? C.W : C.tc4;
        else if (u < -0.1) col = C.tc3;
        else if (u > 0.5) col = C.tc0;
        else if (u > 0.15) col = C.tc1;
        // Subtle wheel-thrown clay groove rings
        if (y % 4 === 0 && t > 0.25 && t < 0.8) col = u > 0.1 ? C.tc0 : C.tc1;
        px(x, y, col);
      }
    }
    // Dark rim hollow opening
    oval(cx, topY, rW * 0.52, 1.3, C.tc0);
    px(cx - 1, topY - 1, C.K); px(cx, topY - 1, C.K); px(cx + 1, topY - 1, C.K);
    if (hasHandles) {
      px(cx - Math.round(rW * 0.82), topY + 4, C.tc3);
      px(cx - Math.round(rW * 0.9), topY + 5, C.tc2);
      px(cx - Math.round(rW * 0.82), topY + 6, C.tc1);
      px(cx + Math.round(rW * 0.82), topY + 4, C.tc1);
      px(cx + Math.round(rW * 0.9), topY + 5, C.tc0);
      px(cx + Math.round(rW * 0.82), topY + 6, C.tc0);
    }
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const cloudDrift = Math.round(Math.sin(ph) * 2.5);

    // 1. Bright sunny blue sky
    rect(4, 4, 60, 32, (x, y) => {
      if (y < 12) return C.sk0;
      if (y < 20) return C.sk1;
      if (y < 27) return C.sk2;
      return C.sk3;
    });

    // Soft drifting white clouds
    oval(17 + cloudDrift, 12, 6, 2.8, C.cl1);
    oval(22 + cloudDrift, 13, 5, 2.2, C.cl0);
    oval(19 + cloudDrift, 11, 4, 2.2, C.cl1);
    oval(55 - cloudDrift, 10, 4.5, 2.2, C.cl1);

    // 2. Background greenery & cypress bushes behind courtyard wall
    const leafSway = (f % 24) < 12 ? 0 : 1;
    oval(11, 27, 7, 8, (x, y) => (x < 10 && y < 25) ? C.lf3 : (y > 30 ? C.lf0 : (x < 13 ? C.lf2 : C.lf1)));
    oval(21 + leafSway, 24, 5, 9, (x, y) => (x < 20 ? C.lf3 : (x > 23 ? C.lf0 : C.lf2)));
    oval(56, 28, 8, 7, (x, y) => (y < 26 ? C.lf2 : (x > 57 ? C.lf0 : C.lf1)));

    // 3. Pottery workshop plaster wall & terracotta tile roof (left back)
    rect(5, 26, 23, 15, (x, y) => y < 30 ? C.pl0 : ((x + y * 2) % 13 === 0 ? C.pl1 : C.pl2));
    // Roof eaves & curved terracotta tiles
    poly([[4, 25], [27, 25], [24, 21], [4, 21]], (x, y) => {
      if (y === 21) return C.rf2;
      return ((x + y) % 3 === 0) ? C.rf0 : C.rf1;
    });
    // Small workshop casement & sill
    rect(12, 30, 6, 6, C.wd0);
    rect(13, 31, 4, 4, C.sk2);
    rect(12, 36, 6, 1, C.wd2);
    // Low stone garden wall connecting behind kiln
    rect(26, 33, 38, 8, (x, y) => {
      if (y === 33) return C.st1;
      if ((y % 3 === 0) || ((x + (y / 3 | 0) * 3) % 6 === 0)) return C.st0;
      return C.pl1;
    });

    // 4. Gently curling white kiln smoke rising from chimney into blue sky!
    for (let i = 0; i < 4; i++) {
      const t = ((f / 48) + i * 0.25) % 1;
      const sx = 46 + t * 11 + Math.sin(t * 7 + i) * 1.4;
      const sy = 15 - t * 9.5;
      const sr = 1.6 + t * 2.5;
      if (sy > 5.5 && sx < 61) {
        oval(sx, sy, sr, sr * 0.78, (x, y) => (y < sy ? C.sm2 : (t > 0.65 ? C.sm0 : C.sm1)));
      }
    }

    // 5. Traditional Brick Kiln & Tall Chimney (center-right hero structure)
    // Chimney shaft
    rect(43, 15, 6, 12, (x, y) => {
      if (y % 2 === 0 && (x % 3 === 0)) return C.bk0;
      if (x === 43) return C.bk3;
      if (x <= 46) return C.bk2;
      return C.bk1;
    });
    rect(42, 14, 8, 2, (x, y) => y === 14 ? C.st1 : C.st0);
    // Kiln brick dome
    oval(44, 34, 11.5, 9.5, (x, y) => {
      if (y > 41) return 0;
      const mortar = (y % 3 === 0) || ((x + (Math.floor(y / 3) % 2) * 2) % 5 === 0);
      if (mortar) return C.bk0;
      if (x < 40 && y < 35) return C.bk3;
      if (x > 49) return C.bk0;
      return x < 45 ? C.bk2 : C.bk1;
    });
    // Kiln square brick base front
    rect(33, 35, 22, 8, (x, y) => {
      if (y % 3 === 0 || ((x + (Math.floor(y / 3) % 2) * 3) % 5 === 0)) return C.bk0;
      return x < 40 ? C.bk3 : (x > 50 ? C.bk1 : C.bk2);
    });
    // Kiln arched mouth with cozy flickering amber embers
    const ember = (f % 16) < 8 ? 0 : 1;
    oval(43, 40, 4.6, 5.2, (x, y) => {
      if (y > 42) return 0;
      const d = Math.hypot(x - 43, (y - 40.5) * 0.85);
      if (d > 4.0) return C.st0;
      if (d < 1.8 + ember * 0.4 && y >= 39) return C.em3;
      if (d < 2.9 && y >= 38) return C.em2;
      if (y > 37) return C.em1;
      return C.em0;
    });
    // Tiny stacked firewood logs beside kiln base
    for (let k = 0; k < 3; k++) {
      oval(57, 41 - k * 2, 2.2, 1.4, (x) => x === 57 ? C.wd3 : C.wd1);
    }
    oval(59, 41, 2.0, 1.4, (x) => x === 59 ? C.wd2 : C.wd0);

    // 6. Sun-dappled cobblestone courtyard ground
    rect(4, 42, 60, 21, (x, y) => {
      const sunPool = Math.hypot((x - 30) * 0.65, (y - 52) * 1.4) < 16;
      const row = Math.floor((y - 42) / 4);
      const shift = (row % 2) * 4;
      const mortar = ((y - 42) % 4 === 0) || ((x + shift) % 8 === 0);
      if (mortar) return C.fg0;
      if (sunPool) {
        if ((x + y * 2) % 9 === 0) return C.fg4;
        return C.fg3;
      }
      if (y < 46 && x < 24) return C.fg1;
      return ((x + row * 3) % 11 === 0) ? C.fg3 : C.fg2;
    });

    // Green grass tufts along courtyard stone corners
    px(6, 44, C.lf2); px(7, 43, C.lf3); px(8, 44, C.lf1);
    px(59, 45, C.lf2); px(60, 44, C.lf3); px(61, 45, C.lf0);

    // 7. Wooden drying bench on left holding tiny fresh clay vases
    rect(7, 45, 16, 2, (x, y) => y === 45 ? C.wd3 : C.wd1);
    rect(8, 47, 2, 4, C.wd0);
    rect(20, 47, 2, 4, C.wd0);
    drawPot(11, 45, 2.8, 6, false, false);
    drawPot(17, 45, 3.2, 7, true, false);

    // 8. Hero foreground terracotta pottery array (素焼きの壺が並ぶ!)
    const gIdx = Math.floor(f / 12) % 4;
    drawPot(17, 59, 5.2, 11, true, gIdx === 0);
    drawPot(28, 57, 6.2, 13, false, gIdx === 1);
    drawPot(41, 60, 5.5, 11, true, gIdx === 2);
    drawPot(52, 58, 4.8, 9, false, gIdx === 3);

    // Subtle floating sunlit golden dust sparkles drifting gently in courtyard air
    for (let i = 0; i < 4; i++) {
      const k = (f + i * 12) % 48;
      const sx = Math.round(14 + i * 13 + Math.sin(k * 0.13 * Math.PI * 0.5) * 2);
      const sy = Math.round(28 + (i % 2) * 14 + Math.cos(k * 0.13 * Math.PI * 0.5) * 2.5);
      if (k % 12 < 5) px(sx, sy, C.sun);
    }

    // Crisp dark rounded frame border around entire scenic card
    for (let y = 4; y <= 63; y++) {
      for (let x = 4; x <= 63; x++) {
        if (isBorder(x, y)) main[y * N + x] = C.K;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_pottery_kiln_yard_16bit;
},
function(){
const wooden_pull_snail_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#2b191c"),
    W: c32("#fffef8"),
    // Pale beechwood toy body ramp
    w0: c32("#7d4f2d"), w1: c32("#ab7648"), w2: c32("#cf9e6c"),
    w3: c32("#e8c390"), w4: c32("#f7e0b8"), w5: c32("#fff4dc"),
    // Glossy red wooden wheels & antennae balls
    r0: c32("#6c1220"), r1: c32("#a81e28"), r2: c32("#dc3838"),
    r3: c32("#ff6858"), r4: c32("#ffab96"),
    // Wheel hub cream/brass
    h0: c32("#b88e28"), h1: c32("#ecc854"), h2: c32("#fff4a8"),
    // Blue braided pull cord & pull bead knob
    b0: c32("#1e3d84"), b1: c32("#2e6bc4"), b2: c32("#5ca4ee"), b3: c32("#a8dcff"),
    // Rosy cheek & cute dust sparkle
    pk: c32("#f49292"),
    d0: c32("#c8c6d4"), d1: c32("#f4f6fc"),
    // Rainbow spiral shell colors (6 vivid toy-lacquer tones + shadows)
    rb: [
      c32("#e84242"), c32("#ff8c2c"), c32("#ffe042"),
      c32("#4cc452"), c32("#3898ee"), c32("#8f5ce0")
    ],
    rbs: [
      c32("#a8222a"), c32("#bf5816"), c32("#c49e1c"),
      c32("#2a8236"), c32("#1e5ea8"), c32("#5a329c")
    ],
    rim0: c32("#7d4c26"), rim1: c32("#c8935c"), rim2: c32("#f2cfa0")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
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
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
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
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawWheel(cx, cy, ang) {
    part(() => {
      oval(cx, cy, 6.2, 6.2, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 5.0) return dy < -1 && dx < 2 ? C.r3 : (dy > 2.5 ? C.r0 : C.r1);
        if (r < 2.2) return dy < 0 ? C.h2 : C.h0;
        // Glossy top-left arc
        const lit = (-0.55 * dx - 0.65 * dy) / 6;
        return lit > 0.35 ? C.r4 : (lit > 0.08 ? C.r3 : (lit > -0.25 ? C.r2 : C.r1));
      });
      // Rotating spoke dots on red wheel rim so rolling motion reads cleanly!
      for (let s = 0; s < 3; s++) {
        const a = ang + (s * Math.PI * 2) / 3;
        const sx = cx + Math.cos(a) * 3.6;
        const sy = cy + Math.sin(a) * 3.6;
        px(sx, sy, C.h2);
      }
      // Center brass axle pin
      px(cx, cy, C.h1);
      px(cx - 1, cy - 1, C.W);
    });
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const shellRot = ph * 2; // smooth 2 full cheerful rotations per loop
    const bob = Math.round(Math.sin(ph * 4) > 0.55 ? -1 : 0);

    // 1. Blue braided pull string & round wooden pull knob stretching right!
    part(() => {
      const knotX = 48, knotY = 42 + bob;
      const knobX = 60, knobY = 39 + Math.round(Math.sin(ph * 2) * 2);
      const pts = 14;
      for (let i = 0; i <= pts; i++) {
        const t = i / pts;
        const sx = knotX + (knobX - knotX) * t;
        const sag = Math.sin(t * Math.PI) * (3.2 + Math.sin(ph * 2 + 0.5) * 1.1);
        const sy = knotY + (knobY - knotY) * t + sag;
        px(sx, sy, i % 2 ? C.b2 : C.b1);
        px(sx, sy + 1, C.b0);
      }
      // Cute glossy blue wooden pull bead at end of cord
      oval(knobX, knobY, 2.7, 2.7, (x, y) => {
        const dx = x - knobX, dy = y - knobY;
        return (dx < -0.5 && dy < -0.5) ? C.b3 : (dy > 1.2 ? C.b0 : (dx < 0 ? C.b2 : C.b1));
      });
      px(knobX - 1, knobY - 1, C.W);
    });

    // 2. Cute tiny dust puffs rolling gently behind rear wheel
    const puff = (f % 16);
    if (puff < 11) {
      const pdx = Math.round(puff * 0.55);
      oval(10 - pdx * 0.4, 53 - Math.floor(puff / 4), puff < 6 ? 1.8 : 1.1, puff < 6 ? 1.5 : 1.0, puff < 7 ? C.d1 : C.d0);
    }

    // 3. Cute wooden antennae behind head
    part(() => {
      const sway = Math.sin(ph * 2) * 1.1;
      seg(43, 28 + bob, 42 + sway * 0.6, 17 + bob, C.w1, 1.5);
      seg(47, 28 + bob, 50 + sway, 18 + bob, C.w2, 1.5);
      oval(42 + sway * 0.6, 15 + bob, 2.3, 2.3, (x, y) => (x < 42 + sway * 0.6 && y < 15 + bob) ? C.r4 : (y > 16 + bob ? C.r0 : C.r2));
      oval(50 + sway, 16 + bob, 2.3, 2.3, (x, y) => (x < 50 + sway && y < 16 + bob) ? C.r4 : (y > 17 + bob ? C.r0 : C.r2));
    });

    // 4. Sculpted natural beechwood snail base, tail & smiling head
    part(() => {
      // Base carriage & gentle curved tail left to chest right
      poly([
        [9, 43 + bob], [14, 38 + bob], [37, 38 + bob], [42, 32 + bob],
        [49, 32 + bob], [50, 46 + bob], [46, 51 + bob], [13, 51 + bob], [9, 47 + bob]
      ], (x, y) => {
        const grain = Math.sin(y * 0.8 + x * 0.14) > 0.65;
        if (y >= 49 + bob) return C.w0;
        if (y >= 45 + bob) return grain ? C.w1 : C.w2;
        if (y <= 39 + bob) return C.w4;
        return grain ? C.w2 : C.w3;
      });
      // Rounded wooden snail head
      oval(45.5, 31 + bob, 6.2, 5.8, (x, y) => {
        const dx = (x - 45.5) / 6.2, dy = (y - (31 + bob)) / 5.8;
        const lit = -0.45 * dx - 0.55 * dy + 0.55 * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        if (lit > 0.72) return C.w5;
        if (lit > 0.4) return C.w4;
        if (lit > 0.12) return C.w3;
        if (lit > -0.18) return C.w2;
        return C.w1;
      });
      // Sweet button eye, rosy cheek & happy painted smile
      oval(47.5, 29.5 + bob, 1.4, 1.6, C.K);
      px(47, 29 + bob, C.W);
      oval(44.5, 32.5 + bob, 1.5, 1.0, C.pk);
      px(48, 33 + bob, C.w0); px(49, 33 + bob, C.w0); px(50, 32 + bob, C.w0);
      // Brass cord eyelet screw on chest
      px(49, 42 + bob, C.h1); px(49, 41 + bob, C.h2);
    });

    // 5. Iconic Rotating Rainbow Spiral Wooden Shell!
    const scx = 26, scy = 28 + bob, sR = 14.5;
    part(() => {
      // Natural wooden outer disc rim bevel
      oval(scx, scy, sR, sR, (x, y) => {
        const dx = x - scx, dy = y - scy;
        const r = Math.hypot(dx, dy);
        if (r > 12.6) {
          const lit = (-0.5 * dx - 0.6 * dy) / sR;
          return lit > 0.25 ? C.rim2 : (lit > -0.2 ? C.rim1 : C.rim0);
        }
        // True Archimedean rainbow spiral rotating around center!
        const theta = Math.atan2(dy, dx) - shellRot;
        const spiralVal = (theta / (Math.PI * 2)) + r * 0.145;
        const wrapped = ((spiralVal % 1) + 1) % 1;
        const band = Math.floor(wrapped * 6) % 6;
        // Center wooden pin dot
        if (r < 2.2) return dy < 0 ? C.h2 : C.h0;
        // Soft curved wood sheen highlight + lower shadow
        const lit = (-0.48 * dx - 0.58 * dy) / 13.0;
        if (lit > 0.62 && r < 11.5 && r > 4.0) return C.W;
        if (lit < -0.22) return C.rbs[band];
        return C.rb[band];
      });
      // Crisp smooth spiral seam following the rainbow turn
      const steps = 64;
      for (let i = 6; i < steps; i++) {
        const t = i / steps;
        const rr = 1.8 + t * 10.7;
        const a = shellRot - (rr * 0.145) * Math.PI * 2;
        px(scx + Math.cos(a) * rr, scy + Math.sin(a) * rr, C.rim0);
      }
      // Curved glossy toy lacquer crescent highlight
      for (let i = 0; i < 6; i++) {
        const a = -2.55 + i * 0.19;
        px(scx + Math.cos(a) * 9.5, scy + Math.sin(a) * 9.5, C.W);
      }
    });

    // 6. Pair of chunky glossy red wooden rolling wheels (foreground)
    drawWheel(18, 53, shellRot);
    drawWheel(40, 53, shellRot);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pull_snail_16bit;
},
function(){
const rowing_ergometer_pull_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#191b28"),
    W: c32("#ffffff"),
    // Matte dark charcoal frame & rail
    f0: c32("#1c202e"), f1: c32("#2b3144"), f2: c32("#404960"), f3: c32("#5b6682"),
    // Brushed silver flywheel cage & aluminum rail top
    s0: c32("#4e566a"), s1: c32("#78839c"), s2: c32("#a8b4cc"),
    s3: c32("#d2dceb"), s4: c32("#f2f6ff"),
    // Fan blades spinning inside
    fn0: c32("#161a26"), fn1: c32("#364258"), fn2: c32("#6b7a98"), fn3: c32("#b8c8e2"),
    // Accent cyan-blue athletic handle & LCD glow
    a0: c32("#1a4d7c"), a1: c32("#2a7ac4"), a2: c32("#52b2ee"), a3: c32("#a8e4ff"),
    lcd0: c32("#143642"), lcd1: c32("#266c7a"), lcd2: c32("#5ee2cf"), lcd3: c32("#c2fff2"),
    // Ergonomic black padded seat
    st0: c32("#161822"), st1: c32("#2e3346"), st2: c32("#4c546e"),
    // Floor subtle grounding shadow
    sh: c32("#2a2f42")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof fn === "function" ? fn(x + i, y + j) : fn;
      if (v) px(x + i, y + j, v);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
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
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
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
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    // 36-frame realistic rowing cadence: smooth drive pull & recovery
    // Frame 0 places seat & handle clearly mid-rail for crisp silhouette!
    const t = f / 36;
    const pull = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
    const fanAng = t * Math.PI * 2 * 3 + Math.sin(t * Math.PI * 2) * 1.1;

    // 1. Rear stabilizer foot & front arched fork support leg
    part(() => {
      // Rear foot pedestal
      poly([[56, 39], [61, 39], [63, 55], [58, 55]], (x, y) => x < 58 ? C.f2 : (y > 53 ? C.f0 : C.f1));
      rect(55, 55, 10, 3, (x, y) => y === 55 ? C.f2 : C.f0);
      // Front forked frame legs holding flywheel + caster wheel
      poly([[11, 55], [16, 40], [20, 40], [15, 55]], (x, y) => x < 14 ? C.f2 : C.f1);
      poly([[22, 41], [27, 41], [31, 55], [26, 55]], (x, y) => x < 26 ? C.f3 : C.f1);
      rect(8, 55, 26, 3, (x, y) => y === 55 ? C.f2 : C.f0);
      // Little front caster wheels
      oval(9, 57, 2.2, 2.2, (x, y) => y < 57 ? C.s2 : C.f0);
      oval(28, 57, 1.8, 1.8, (x, y) => y < 57 ? C.s1 : C.f0);
    });

    // 2. Long black monorail slide beam with silver aluminum glide track
    part(() => {
      poly([[22, 34], [62, 37], [62, 42], [22, 39]], (x, y) => {
        const topY = 34 + (x - 22) * (3 / 40);
        if (y - topY < 1.2) return C.s3;
        if (y - topY < 2.2) return C.s1;
        if (y - topY < 3.6) return C.f2;
        return C.f0;
      });
      // Footrest stretcher plate with heel strap angled beside flywheel
      poly([[24, 34], [30, 34], [29, 43], [24, 41]], (x, y) => y === 34 ? C.f3 : C.f1);
      seg(25, 36, 28, 40, C.a2);
      // Rail gleam sliding gently with seat motion
      const glX = Math.round(28 + pull * 28);
      const glY = Math.round(34 + (glX - 22) * (3 / 40));
      rect(glX, glY, 3, 1, C.W);
    });

    // 3. LCD performance monitor arm & glowing screen
    part(() => {
      // Curved black neck arm rising from flywheel housing
      poly([[19, 24], [24, 15], [27, 16], [22, 26]], (x, y) => x < 23 ? C.f2 : C.f0);
      // Tilted monitor housing
      poly([[23, 10], [33, 11], [32, 21], [22, 20]], (x, y) => y === 10 ? C.f3 : (x > 31 ? C.f0 : C.f1));
      // Glowing cyan LCD screen with pulsing rowing pace bars
      poly([[24, 12], [31, 13], [30, 19], [23, 18]], (x, y) => {
        const barH = Math.floor(pull * 3) + 1;
        if (x >= 25 && x <= 29 && ((x - 25) % 2 === 0) && y >= 18 - barH && y <= 17) return C.lcd3;
        if (y === 13) return C.lcd2;
        return ((x + y) % 3 === 0) ? C.lcd1 : C.lcd0;
      });
    });

    // 4. Chain drive line pulling taut from flywheel sprocket to handle!
    const seatX = 33 + pull * 19; // slides smoothly along rail 33..52
    const seatY = 34 + (seatX - 22) * (3 / 40);
    const handleX = 29 + pull * 26; // handle travels further back 29..55!
    const handleY = 27 + Math.round((1 - pull) * 2);

    // Metallic chain links (pixel dotted alternating silver/dark!)
    const chainStartX = 25, chainStartY = 31;
    const len = Math.max(1, Math.ceil(Math.hypot(handleX - chainStartX, handleY - chainStartY)));
    for (let i = 0; i <= len; i++) {
      const cx = Math.round(chainStartX + (handleX - chainStartX) * (i / len));
      const cy = Math.round(chainStartY + (handleY - chainStartY) * (i / len));
      px(cx, cy, (i + Math.floor(pull * 8)) % 2 === 0 ? C.s4 : C.s0);
      px(cx, cy + 1, C.K);
    }

    // 5. Large circular brushed-silver flywheel fan housing & spinning blades
    const fcx = 16.5, fcy = 34;
    part(() => {
      // Outer dark rim bezel
      oval(fcx, fcy, 10.6, 10.6, (x, y) => {
        const dx = x - fcx, dy = y - fcy;
        const r = Math.hypot(dx, dy);
        if (r > 8.8) {
          const lit = (-0.5 * dx - 0.6 * dy) / 10.5;
          return lit > 0.35 ? C.s4 : (lit > 0.05 ? C.s2 : (lit > -0.3 ? C.s1 : C.s0));
        }
        // Spinning silver fan blades behind perforated grate
        if (r > 3.2) {
          const a = Math.atan2(dy, dx) + fanAng;
          const blade = Math.sin(a * 6);
          if (blade > 0.35) return dy < 0 ? C.fn3 : C.fn2;
          if (blade > -0.25) return C.fn1;
          return C.fn0;
        }
        // Brushed chrome center hub cap
        return (dx < -0.5 && dy < -0.5) ? C.s4 : (dy > 1.2 ? C.s0 : C.s2);
      });
      // Radial static cage ribs over spinning blades (so depth pops!)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        seg(fcx + Math.cos(a) * 3.5, fcy + Math.sin(a) * 3.5, fcx + Math.cos(a) * 8.6, fcy + Math.sin(a) * 8.6, C.s2);
      }
      // Subtle top-left metallic arc highlight
      for (let i = 0; i < 5; i++) {
        const a = -2.5 + i * 0.22;
        px(fcx + Math.cos(a) * 9.5, fcy + Math.sin(a) * 9.5, C.W);
      }
      // Tiny red/blue damper lever tab at bottom-left of flywheel
      rect(7, 36, 2, 4, C.a2); px(7, 36, C.a3);
      // Chain sprocket exit chute on right edge
      rect(24, 30, 4, 3, C.f2); px(26, 30, C.s3);
    });

    // 6. Sliding ergonomic padded seat & under-rail roller carriage
    part(() => {
      // Roller bracket hugging rail
      rect(Math.round(seatX - 4), Math.round(seatY - 1), 8, 5, C.f1);
      px(Math.round(seatX - 3), Math.round(seatY + 3), C.s2);
      px(Math.round(seatX + 2), Math.round(seatY + 3), C.s2);
      // Contoured matte-black padded saddle
      poly([
        [seatX - 6, seatY - 4], [seatX + 6, seatY - 4],
        [seatX + 5, seatY - 1], [seatX - 5, seatY - 1]
      ], (x, y) => y <= seatY - 3.5 ? C.st2 : (x > seatX + 3 ? C.st0 : C.st1));
    });

    // 7. Ergonomic rowing T-handle pulled along chain line
    part(() => {
      // V-bracket center yoke connecting chain to handle bar
      seg(handleX, handleY, handleX + 2, handleY - 2, C.s2);
      seg(handleX, handleY, handleX + 2, handleY + 2, C.s1);
      // Padded cyan-blue grip bar
      rect(Math.round(handleX + 1), Math.round(handleY - 4), 3, 9, (x, y) => {
        if (x === Math.round(handleX + 1) && y < handleY + 2) return C.a3;
        if (y > handleY + 2) return C.a0;
        return C.a1;
      });
    });

    // Tiny subtle motion breeze ticks near flywheel during fast pull
    if (pull > 0.25 && pull < 0.78) {
      px(6, 26, C.a3); px(5, 29, C.s3);
    }
    // Crisp floor shadow ticks grounding machine
    seg(8, 59, 63, 59, C.sh);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rowing_ergometer_pull_16bit;
},
function(){
const dutch_wooden_clogs_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#2b1c14"),
    W: c32("#fffef8"),
    // Sunny glossy yellow Dutch clog paint ramp
    y0: c32("#8f540e"), y1: c32("#bd7814"), y2: c32("#e2a61c"),
    y3: c32("#f7cc34"), y4: c32("#ffe462"), y5: c32("#fff6a8"),
    // Hollow carved warm wood interior
    in0: c32("#3b1e0e"), in1: c32("#63361a"), in2: c32("#8f562c"), in3: c32("#ba7842"),
    // Painted red tulip blossom
    r0: c32("#781420"), r1: c32("#b8202c"), r2: c32("#e63e3a"), r3: c32("#ff7a68"),
    // Painted emerald tulip stem & leaves
    g0: c32("#1c5228"), g1: c32("#2e823c"), g2: c32("#56b850"), g3: c32("#8ee070"),
    // Cheerful little clatter tap sparks
    sp0: c32("#d4a228"), sp1: c32("#fff29c")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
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
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Draw one charming yellow tulip-painted Dutch wooden clog transformed by hop & angle
  function drawClog(pivotX, pivotY, angle, flipX, darkBack) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    function xf(lx, ly) {
      const sx = flipX ? -lx : lx;
      return [pivotX + sx * ca - ly * sa, pivotY + sx * sa + ly * ca];
    }

    part(() => {
      // Sculpted wooden klomp silhouette (heel left, iconic upturned pointed toe right!)
      const outline = [
        [-18, -11], [-9, -12], [-3, -9], [4, -4], [11, -3], [17, -6], [19, -5],
        [17, 1], [11, 6], [2, 8], [-12, 8], [-17, 5], [-19, -2]
      ].map(([x, y]) => xf(x, y));

      poly(outline, (x, y) => {
        // Transform back to local clog space for crisp painting & shading
        const dx = x - pivotX, dy = y - pivotY;
        const rx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const lx = flipX ? -rx : rx;

        // Carved hollow sole bevel near bottom edge
        if (ly > 5.2) return darkBack ? C.y0 : C.y1;
        if (ly > 2.8) return darkBack ? C.y1 : C.y2;

        // Painted red & green Dutch tulip motif right on the wooden vamp!
        // Green curved stem
        if (Math.abs(lx - (4.5 - (ly + 1) * 0.15)) < 0.8 && ly >= -1.8 && ly <= 4.2) return C.g1;
        // Twin graceful emerald tulip leaves
        const lLeaf = Math.hypot((lx - 1.3) * 0.72, (ly - 2.2) * 1.15);
        const rLeaf = Math.hypot((lx - 7.8) * 0.75, (ly - 2.0) * 1.15);
        if (lLeaf < 1.9 && ly > 0.2) return ly < 1.6 ? C.g3 : C.g1;
        if (rLeaf < 1.9 && ly > 0.1) return ly < 1.5 ? C.g2 : C.g0;
        // Bright red 3-petal tulip blossom
        const flower = Math.hypot((lx - 4.8) * 0.78, (ly + 1.5) * 0.85);
        if (flower < 2.65) {
          // Cute pointed tulip crown notches at top
          if (ly < -3.0 && Math.abs(lx - 3.6) < 0.7) return C.y3;
          if (ly < -3.0 && Math.abs(lx - 6.0) < 0.7) return C.y3;
          if (ly < -2.0 && lx < 4.5) return C.r3;
          return ly > -0.2 ? C.r1 : C.r2;
        }
        // Subtle tiny decorative red dots framing ankle rim
        if (ly > -9.2 && ly < -7.5 && lx > -16 && lx < -5 && Math.round(lx) % 4 === 0) return C.r2;

        // Glossy yellow lacquer curved wood shading
        if (darkBack) {
          if (ly < -6.5) return C.y3;
          if (ly < -2.0) return C.y2;
          return C.y1;
        }
        // Bright curved top specular sheen along instep & upturned toe tip
        if (ly < -6.0 || (lx > 11 && ly < -2.5)) return C.y5;
        if (ly < -2.2 || (lx > 7 && ly < 0)) return C.y4;
        if (lx < -12 && ly < 1) return C.y3;
        return C.y3;
      });

      // Carved dark-wood hollow ankle foot opening
      const opening = [
        [-16, -10], [-8, -10.5], [-4, -7], [-11, -5.5], [-16.5, -7]
      ].map(([x, y]) => xf(x, y));
      poly(opening, (x, y) => {
        const dx = x - pivotX, dy = y - pivotY;
        const ly = -dx * sa + dy * ca;
        return ly < -8.2 ? C.in0 : (ly < -6.8 ? C.in1 : C.in2);
      });

      // Bright white painted lacquer glint along rounded instep & toe curve
      const g1 = xf(8, -2.5), g2 = xf(14, -4.5);
      seg(g1[0], g1[1], g2[0], g2[1], C.W);
      const h1 = xf(-14, -5), h2 = xf(-9, -4);
      seg(h1[0], h1[1], h2[0], h2[1], C.y5);
    });
  }

  function scene(f) {
    // 36-frame playful alternating "clatter-tap" foot dance!
    const ph = (f / 36) * Math.PI * 2;
    const bounceL = Math.max(0, Math.sin(ph));
    const bounceR = Math.max(0, Math.sin(ph + Math.PI));

    const yL = 28 - Math.round(bounceL * 6);
    const angL = -0.14 + Math.sin(ph) * 0.22;

    const yR = 45 - Math.round(bounceR * 6);
    const angR = 0.08 - Math.sin(ph) * 0.22;

    // Slight horizontal cheerful sway
    const xL = 28 - Math.round(Math.cos(ph) * 1.2);
    const xR = 40 + Math.round(Math.cos(ph) * 1.2);

    // Subtle tap-down impact ticks beneath each clog when it lands!
    if (bounceL < 0.14) {
      px(14, 37, C.sp0); px(12, 35, C.sp1);
      px(44, 37, C.sp0); px(46, 35, C.sp1);
    }
    if (bounceR < 0.14) {
      px(19, 57, C.sp0); px(16, 55, C.sp1);
      px(55, 57, C.sp0); px(57, 55, C.sp1);
    }

    // Back-left clog (facing slightly left/up-diagonal for classic playful pair angle!)
    drawClog(xL, yL, angL, true, true);

    // Subtle floating little hop arc lines beside bouncing upper clog
    if (bounceL > 0.7) {
      seg(10, 14, 13, 12, C.sp1);
      seg(47, 13, 50, 11, C.sp0);
    }

    // Front-right hero clog (facing right with crisp upturned pointed toe & tulip!)
    drawClog(xR, yR, angR, false, false);

    // Ground tap motion sparks beside lower clog when hopping high
    if (bounceR > 0.65) {
      seg(57, 39, 60, 37, C.sp1);
      px(60, 41, C.sp0);
    }

    // Crisp playful heel-toe shadow base beneath the pair
    oval(34, 60, 16, 2.0, C.in0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dutch_wooden_clogs_16bit;
},
function(){
const rooibos_red_glass_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#291926"),
    W: c32("#ffffff"),
    // Clear heat-resistant borosilicate glass tones
    gl0: c32("#4d5672"), gl1: c32("#8090b2"), gl2: c32("#b8cce4"), gl3: c32("#e6f2ff"),
    // Luminous ruby-amber South African rooibos tea gradient
    t0: c32("#4a0d16"), t1: c32("#78161a"), t2: c32("#a8221e"),
    t3: c32("#d43e20"), t4: c32("#f07628"), t5: c32("#ffbc54"),
    t6: c32("#ffe498"),
    // Tea needle twig leaves floating gently inside
    tw0: c32("#3c1410"), tw1: c32("#6b2618"), tw2: c32("#9c3e20"),
    // Gentle curling white steam wisps
    sm0: c32("#9da8c4"), sm1: c32("#e0eaf8"), sm2: c32("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function steamWisp(bx, by, h, f, seed) {
    const ph = (f / 48) * Math.PI * 2;
    const pts = [];
    for (let k = 0; k < h; k++) {
      const m = (k - Math.floor(f * 0.5) + seed * 7 + 48) % 14;
      if (m >= 10) continue;
      const sway = Math.sin(k * 0.38 - ph + seed * 1.9) * (1.8 + k * 0.08);
      pts.push([Math.round(bx + sway), by - k, k < h - 4]);
    }
    // Delicate pale-slate border for visibility on both white and dark backdrops
    for (const [x, y, wide] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx > 4 && ny > 4 && nx < N - 5 && !main[ny * N + nx]) main[ny * N + nx] = C.sm0;
      }
      if (wide) {
        const nx = x + 2;
        if (nx < N - 5 && !main[y * N + nx]) main[y * N + nx] = C.sm0;
      }
    }
    for (const [x, y, wide] of pts) {
      px(x, y, C.sm2);
      if (wide) px(x + 1, y, C.sm1);
    }
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const ripple = Math.sin(ph * 2);

    // 1. Curved heat-resistant clear glass C-handle (right side)
    part(() => {
      const cx = 44, cy = 41;
      for (let y = 27; y <= 52; y++) {
        for (let x = 44; x <= 57; x++) {
          const dx = (x - cx) / 11.2;
          const dy = (y - cy) / 10.2;
          const d = Math.hypot(dx, dy);
          if (d >= 0.62 && d <= 1.0 && x >= 44) {
            if (d > 0.87 && y < 44) px(x, y, C.gl3);
            else if (d < 0.72) px(x, y, C.gl0);
            else if (y > 46) px(x, y, C.gl1);
            else px(x, y, C.gl2);
          }
        }
      }
      // White glass sheen along outer curve of handle
      seg(51, 33, 54, 38, C.W);
    });

    // 2. Main clear glass mug silhouette & luminous ruby-amber rooibos tea
    part(() => {
      const cx = 30.5;
      // Glass cylindrical walls narrowing gently to thick crystal base
      for (let y = 24; y <= 59; y++) {
        const t = (y - 24) / 35; // 0 rim -> 1 foot
        const halfW = t < 0.78 ? 15.8 - t * 1.4 : 14.7 - Math.pow((t - 0.78) / 0.22, 1.8) * 3.5;
        const xL = Math.round(cx - halfW), xR = Math.round(cx + halfW);

        for (let x = xL; x <= xR; x++) {
          const u = (x - cx) / halfW; // -1..+1
          // Thick solid clear crystal bottom base slab catching amber refraction!
          if (y >= 54) {
            if (y === 54 || y === 58) px(x, y, C.gl1);
            else if (Math.abs(u) < 0.58) px(x, y, y === 55 ? C.t4 : (y === 56 ? C.t3 : C.gl2));
            else if (u < -0.68) px(x, y, C.gl3);
            else px(x, y, C.gl1);
            continue;
          }
          // Glass outer edge wall thickness
          if (x <= xL + 1 || x >= xR - 1) {
            px(x, y, x === xL + 1 ? C.gl3 : (x === xR ? C.gl0 : C.gl2));
            continue;
          }
          // Inside upper clear glass air band above liquid surface
          if (y < 29) {
            px(x, y, u < -0.45 ? C.gl3 : (u > 0.55 ? C.gl1 : C.gl2));
            continue;
          }
          // Glowing luminous ruby-amber rooibos liquid interior!
          const lT = (y - 29) / 25; // 0 surface -> 1 bottom
          const coreGlow = Math.exp(-Math.pow((u + 0.12) * 2.1, 2) - Math.pow((lT - 0.42) * 2.4, 2));
          let col = C.t2;
          if (coreGlow > 0.56) col = C.t5;
          else if (coreGlow > 0.28) col = C.t4;
          else if (lT < 0.16) col = C.t4;
          else if (lT < 0.5) col = u > 0.55 ? C.t1 : C.t3;
          else if (lT < 0.78) col = u > 0.45 ? C.t0 : C.t2;
          else col = Math.abs(u) > 0.6 ? C.t0 : C.t1;
          // Right warm internal bounce reflection
          if (u > 0.72 && lT > 0.2 && lT < 0.75) col = C.t3;
          px(x, y, col);
        }
      }

      // Delicate settled rooibos needle leaves resting at bottom of glass
      seg(21, 52, 26, 51, C.tw0); seg(23, 52, 25, 50, C.tw1);
      seg(32, 53, 38, 51, C.tw0); seg(35, 52, 37, 53, C.tw1);

      // Luminous top tea meniscus ellipse (warm amber-honey sheen!)
      oval(cx, 29.5, 13.8, 3.3, (x, y) => {
        const dx = (x - cx) / 13.8, dy = (y - 29.5) / 3.3;
        const sh = Math.sin((x * 0.4) + ph * 2);
        if (Math.abs(dy) > 0.68 && dy < 0) return C.t6;
        if (dx < -0.35 && dy < 0.2) return C.t5;
        if (sh > 0.65 && Math.abs(dx) < 0.6 && dy > -0.2 && dy < 0.45) return C.t6;
        return dy > 0.4 ? C.t3 : C.t4;
      });

      // Floating delicate rooibos needle twig swaying gently on the tea surface!
      const twX = 31 + ripple * 0.9, twY = 29.5;
      seg(twX - 5, twY + 1, twX + 4, twY - 1, C.tw0);
      seg(twX - 2, twY, twX - 4, twY - 2, C.tw1);
      seg(twX + 1, twY, twX + 3, twY + 1, C.tw2);
      px(twX + 2, twY - 2, C.tw1);

      // Open elliptical top glass rim lip
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const rx = cx + Math.cos(a) * 15.6;
        const ry = 24.5 + Math.sin(a) * 3.6;
        px(rx, ry, Math.sin(a) > 0.2 ? C.gl3 : C.gl2);
        px(rx, ry - 1, Math.sin(a) < -0.2 ? C.gl1 : C.W);
      }

      // Crisp vertical borosilicate glass specular highlights down left curve
      seg(18, 31, 19, 52, C.W);
      seg(21, 34, 22, 47, C.gl3);
      // Warm sparkling highlight pixel near surface rim
      if ((f % 24) < 10) {
        px(24, 29, C.W); px(25, 29, C.W);
      }
      // Subtle saucer-free glass bottom sheen
      seg(21, 59, 40, 59, C.gl0);
    });

    // 3. Soft curling white steam rising smoothly above the warm mug!
    steamWisp(23, 19, 13, f, 0);
    steamWisp(31, 18, 14, f, 1);
    steamWisp(38, 19, 12, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rooibos_red_glass_16bit;
},
function(){
const amber_insect_pendant_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#2a1612"),
    W: c32("#ffffff"),
    // Silver bail, ornate cap & fine necklace chain
    s0: c32("#424a62"), s1: c32("#7884a0"), s2: c32("#b4c2d8"),
    s3: c32("#e4ecf8"), s4: c32("#ffffff"),
    // Translucent honey-amber stone ramp (deep cognac -> bright sunlit honey)
    a0: c32("#541c08"), a1: c32("#87320c"), a2: c32("#bd5612"),
    a3: c32("#e6861c"), a4: c32("#ffb632"), a5: c32("#ffde66"),
    a6: c32("#fff6b4"),
    // Ancient trapped winged insect (umber body + sunlit amber wings)
    in0: c32("#30140a"), in1: c32("#582510"), in2: c32("#843d18"),
    wg0: c32("#e09b28"), wg1: c32("#ffea88"),
    // Tiny trapped amber air bubble
    bb: c32("#fff9d4")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col = C.W, rim = C.a5) {
    if (r <= 0) return;
    px(x, y, col);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? rim : col;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.14; // gentle graceful pendulum sway!
    const pivotX = 34, pivotY = 6;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const luster = Math.sin(ph * 2) * 8.5; // sweeping golden inner gleam

    function toScreen(lx, ly) {
      return [pivotX + lx * ca - ly * sa, pivotY + lx * sa + ly * ca];
    }

    // 1. Teardrop amber stone & trapped prehistoric winged insect
    part(() => {
      // Iterate bounding box around pendant local coords (ly = 13..55)
      for (let ly = 13; ly <= 55; ly++) {
        const t = (ly - 13) / 42; // 0 pointed top -> 1 rounded teardrop base
        // Classic natural lush pear/teardrop equation
        const halfW = 16.5 * Math.pow(t, 0.62) * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.64) / 0.36, 2) * (t > 0.64 ? 1 : 0)));
        if (halfW < 0.4) continue;
        for (let lx = -Math.ceil(halfW); lx <= Math.ceil(halfW); lx++) {
          const u = lx / Math.max(0.5, halfW);
          if (Math.abs(u) > 1.0) continue;

          // Edge depth for rich 3D dome refraction
          const edge = Math.min(1 - Math.abs(u), Math.min(t * 2.5, (1 - t) * 3.0));
          const lit = (-0.42 * u - 0.48 * (t - 0.55) + 0.55 * edge);
          const wave = Math.exp(-Math.pow((lx + (ly - 34) * 0.7 - luster) / 5.2, 2));

          let col = C.a2;
          if (edge < 0.13) col = (u < 0 && t < 0.6) ? C.a3 : C.a0;
          else if (edge < 0.28) col = u > 0.35 || t > 0.75 ? C.a1 : C.a3;
          else if (lit + wave * 0.45 > 0.78) col = C.a6;
          else if (lit + wave * 0.35 > 0.52) col = C.a5;
          else if (lit > 0.26) col = C.a4;
          else if (lit > 0.02) col = C.a3;
          else col = C.a2;

          // Luminous inner honey-gold halo glowing directly behind the insect
          const inDist = Math.hypot(lx * 0.9, (ly - 38) * 0.85);
          if (inDist < 7.5 && wave > 0.15) col = inDist < 4.5 ? C.a6 : C.a5;

          // Glossy curved surface specular highlight top-left
          if (u > -0.78 && u < -0.35 && t > 0.32 && t < 0.62 && Math.abs(u + 0.56) < 0.14) {
            col = (t < 0.45) ? C.W : C.a6;
          }
          // Tiny trapped natural air bubbles
          if ((Math.round(lx) === 8 && Math.round(ly) === 31) || (Math.round(lx) === -7 && Math.round(ly) === 46)) {
            col = C.bb;
          }

          const [sx, sy] = toScreen(lx, ly);
          px(sx, sy, col);
        }
      }

      // Tiny ancient winged insect fossilized diagonally inside amber center!
      const icx = 0, icy = 37.5;
      // Delicate outstretched translucent amber-veined wings
      const wingL = [[-2, -2], [-9, -6], [-10, -2], [-7, 0], [-2, 0]];
      const wingR = [[1, -2], [8, -7], [9, -3], [6, -1], [1, 0]];
      for (const wp of [wingL, wingR]) {
        for (let y = -7; y <= 1; y++) {
          for (let x = -10; x <= 9; x++) {
            let inside = false;
            for (let i = 0, j = wp.length - 1; i < wp.length; j = i++) {
              const a = wp[i], b = wp[j];
              if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
            }
            if (inside) {
              const [sx, sy] = toScreen(icx + x, icy + y);
              px(sx, sy, (x + y) % 2 === 0 ? C.wg1 : C.wg0);
            }
          }
        }
      }
      // Slender prehistoric fly legs
      const legs = [
        [[-1, 1], [-5, 4], [-7, 7]],
        [[1, 1], [5, 4], [7, 7]],
        [[-1, 0], [-6, 2]],
        [[1, 0], [6, 2]],
        [[-1, -2], [-4, -5]],
        [[1, -2], [4, -5]]
      ];
      for (const leg of legs) {
        for (let i = 1; i < leg.length; i++) {
          const p0 = toScreen(icx + leg[i - 1][0], icy + leg[i - 1][1]);
          const p1 = toScreen(icx + leg[i][0], icy + leg[i][1]);
          seg(p0[0], p0[1], p1[0], p1[1], C.in1);
        }
      }
      // Segmented dark-umber insect body (head, thorax, elongated abdomen)
      for (let i = -3; i <= 7; i++) {
        const w = i < -1 ? 1.1 : (i < 2 ? 1.7 : (i < 6 ? 1.3 : 0.7));
        const ox = i * 0.2;
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          if (Math.abs(dx) <= w) {
            const [sx, sy] = toScreen(icx + ox + dx, icy + i);
            px(sx, sy, (i % 2 === 0 && dx === 0) ? C.in2 : C.in0);
          }
        }
      }
      // Crisp bright specular sheen dot along outer amber curve
      const gl = toScreen(-8.5, 29);
      px(gl[0], gl[1], C.W); px(gl[0] - 1, gl[1] + 1, C.W);
      const gl2 = toScreen(8, 49);
      px(gl2[0], gl2[1], C.a6);
    });

    // 2. Ornate sterling silver teardrop bail & tiny hanging clasp
    part(() => {
      // Fine silver necklace eyelet loop swinging from pivot
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const [sx, sy] = toScreen(Math.cos(a) * 3.2, 3.2 + Math.sin(a) * 3.2);
        px(sx, sy, Math.cos(a) < 0 && Math.sin(a) < 0 ? C.s4 : (Math.sin(a) > 0.3 ? C.s0 : C.s2));
      }
      // Sculpted silver teardrop cap gripping top of amber stone
      for (let ly = 7; ly <= 17; ly++) {
        const hw = ly < 11 ? 2.2 : 2.2 + (ly - 10) * 0.65;
        for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
          if (Math.abs(lx) > hw) continue;
          const [sx, sy] = toScreen(lx, ly);
          let col = C.s2;
          if (lx < -hw * 0.35) col = C.s4;
          else if (lx < 0.2) col = C.s3;
          else if (lx > hw * 0.5) col = C.s0;
          else col = C.s1;
          px(sx, sy, col);
        }
      }
      // Delicate side prong curls hugging amber shoulder
      const pL = toScreen(-5.5, 18.5), pR = toScreen(5.5, 18.5);
      seg(toScreen(-4, 15.5)[0], toScreen(-4, 15.5)[1], pL[0], pL[1], C.s3);
      seg(toScreen(4, 15.5)[0], toScreen(4, 15.5)[1], pR[0], pR[1], C.s1);
    }, C.s0);

    // Delicate golden sparkles winking from amber heart & silver bail
    const s1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (s1 > 0) {
      const sp = toScreen(-9, 27);
      star(sp[0], sp[1], s1 - 1, C.W, C.a5);
    }
    const s2 = [0, 0, 1, 2, 1, 0, 0, 0][Math.floor(((f + 26) % 48) / 6)];
    if (s2 > 0) {
      const sp = toScreen(11, 44);
      star(sp[0], sp[1], s2 - 1, C.W, C.a4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_insect_pendant_16bit;
},
function(){
const azurite_deep_mineral_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#151428"),
    W: c32("#ffffff"),
    // Rugged grey host matrix rock ramp
    r0: c32("#252534"), r1: c32("#3f4052"), r2: c32("#5e6176"),
    r3: c32("#8488a0"), r4: c32("#adb2c8"),
    // Subtle malachite green veins weaving through host rock
    g0: c32("#12482c"), g1: c32("#227a44"), g2: c32("#44b862"), g3: c32("#84e68e"),
    // Deep ultramarine azurite crystal facets (velvety midnight -> electric sapphire)
    a0: c32("#0c1038"), a1: c32("#16236a"), a2: c32("#1e3ca8"),
    a3: c32("#2c62dc"), a4: c32("#5096ff"), a5: c32("#92c8ff"),
    a6: c32("#dcf2ff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = 99, hi = -99;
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
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col = C.W, rim = C.a5) {
    if (r <= 0) return;
    px(x, y, col);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? rim : col;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  // Faceted prismatic azurite crystal with razor-sharp light band sweep
  function crystal(ptsLeft, ptsRight, ridgeTop, ridgeBot, sweep) {
    // Left sunlit crystal facet
    poly([...ptsLeft, ridgeBot, ridgeTop], (x, y) => {
      const band = Math.abs((x * 0.8 + y * 0.9) - sweep);
      if (band < 1.3) return C.W;
      if (band < 2.6) return C.a6;
      const t = (y - ridgeTop[1]) / Math.max(1, ridgeBot[1] - ridgeTop[1]);
      if (t < 0.25) return C.a5;
      if (t < 0.52) return C.a4;
      if (t < 0.78) return C.a3;
      return C.a2;
    });
    // Right velvety deep-ultramarine shadow facet
    poly([ridgeTop, ridgeBot, ...ptsRight], (x, y) => {
      const band = Math.abs((x * 0.8 + y * 0.9) - sweep);
      if (band < 1.0 && y < 38) return C.a4;
      const t = (y - ridgeTop[1]) / Math.max(1, ridgeBot[1] - ridgeTop[1]);
      if (t < 0.25) return C.a3;
      if (t < 0.52) return C.a2;
      if (t < 0.8) return C.a1;
      return C.a0;
    });
    // Sharp bright ridge highlight bisecting the monoclinic crystal face
    seg(ridgeTop[0], ridgeTop[1], ridgeBot[0], ridgeBot[1], C.a5);
    px(ridgeTop[0], ridgeTop[1], C.a6);
  }

  function scene(f) {
    const ph = (f / 48);
    const sweep1 = 18 + ph * 82;
    const sweep2 = ((ph + 0.45) % 1) * 82 + 16;

    // 1. Rear tall azurite prism cluster
    part(() => {
      // Back-right slanted spire
      crystal(
        [[37, 26], [39, 44]],
        [[51, 34], [52, 16]],
        [47, 11], [44, 43],
        sweep2
      );
      // Back-left sharp crystal
      crystal(
        [[11, 27], [15, 44]],
        [[25, 43], [22, 23]],
        [15, 19], [20, 44],
        sweep1 - 12
      );
    });

    // 2. Central heroic deep ultramarine prismatic crystal tower!
    part(() => {
      // Top slanted chisel termination face
      poly([[22, 14], [30, 7], [38, 12], [32, 19]], (x, y) => {
        const b = Math.abs((x + y) - sweep1);
        return b < 2.2 ? C.W : (x < 31 ? C.a5 : C.a3);
      });
      crystal(
        [[22, 14], [24, 45]],
        [[40, 44], [38, 12]],
        [32, 19], [33, 45],
        sweep1
      );
      // Tiny dark-blue stepped growth striation across side facet
      seg(24, 24, 31, 27, C.a2);
      seg(25, 34, 32, 37, C.a1);
    });

    // 3. Angular grey host matrix rock base with malachite green veins!
    part(() => {
      poly([
        [7, 45], [14, 35], [27, 36], [42, 34], [57, 38],
        [60, 49], [52, 59], [32, 61], [13, 59], [7, 52]
      ], (x, y) => {
        // Craggy rock facet plane shading
        if (y > 55) return C.r0;
        if (y < 41 && x < 28) return C.r4;
        if (y < 43 && x < 48) return C.r3;
        if (x > 50 || y > 51) return C.r1;
        return ((x * 5 + y * 11) % 13 === 0) ? C.r3 : (((x + y * 3) % 7 === 0) ? C.r1 : C.r2);
      });
      // Angular upper rock fracture lines
      seg(14, 35, 22, 46, C.r1);
      seg(22, 46, 36, 49, C.r0);
      seg(36, 49, 57, 44, C.r1);
      seg(10, 47, 22, 46, C.r4);
      // Subtle malachite green mineral veins threading naturally across matrix!
      const vein1 = [[17, 49], [22, 51], [28, 49], [35, 53], [42, 51], [48, 54]];
      for (let i = 1; i < vein1.length; i++) {
        seg(vein1[i - 1][0], vein1[i - 1][1], vein1[i][0], vein1[i][1], i % 2 ? C.g2 : C.g1);
        seg(vein1[i - 1][0], vein1[i - 1][1] + 1, vein1[i][0], vein1[i][1] + 1, C.g0);
      }
      // Subtle pulsing emerald glint traveling along vein
      const gv = Math.floor(f / 8) % vein1.length;
      px(vein1[gv][0], vein1[gv][1], C.g3);
      // Small secondary green patch tucked near right crystal base
      poly([[46, 41], [52, 40], [54, 45], [47, 45]], (x, y) => y < 42 ? C.g2 : C.g1);
      px(48, 41, C.g3);
    });

    // 4. Foreground jutting smaller azurite crystals perched directly on rock face!
    part(() => {
      crystal(
        [[13, 39], [16, 48]],
        [[26, 46], [23, 34]],
        [18, 31], [21, 47],
        sweep2 + 8
      );
      crystal(
        [[36, 37], [38, 48]],
        [[51, 46], [51, 33]],
        [45, 29], [44, 47],
        sweep1 + 14
      );
      // Tiny sharp druzy crystal tooth nestled in center-front
      crystal(
        [[27, 42], [29, 49]],
        [[36, 48], [35, 39]],
        [31, 36], [32, 49],
        sweep2
      );
    });

    // Crisp icy-white & sapphire 4-point sparkles winking across sharp terminations
    const s1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (s1 > 0) star(30, 8, s1 - 1, C.W, C.a5);
    const s2 = [0, 0, 1, 2, 1, 0, 0, 0][Math.floor(((f + 22) % 48) / 6)];
    if (s2 > 0) star(47, 13, s2 - 1, C.W, C.a5);
    const s3 = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(((f + 36) % 48) / 6)];
    if (s3 > 0) star(18, 32, s3 - 1, C.W, C.a4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return azurite_deep_mineral_16bit;
},
function(){
const english_horn_cor_anglais_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#16111c"),
    W: c32("#ffffff"),
    // Grenadilla blackwood bore ramp (ebony with subtle cool plum luster)
    e0: c32("#191420"), e1: c32("#2a2334"), e2: c32("#3f364e"),
    e3: c32("#5b506e"), e4: c32("#7e7494"),
    // Delicate silver keywork, bocal tube & bell ring
    s0: c32("#4c556b"), s1: c32("#7c88a4"), s2: c32("#b2bed4"),
    s3: c32("#dde6f4"), s4: c32("#ffffff"),
    // Natural cane double reed & warm cork joint bands
    c0: c32("#6b4420"), c1: c32("#a87038"), c2: c32("#d8a45c"), c3: c32("#f4d694"),
    // Warm golden musical note glow rising from mouthpiece!
    g0: c32("#6e360a"), g1: c32("#c46f14"), g2: c32("#f2b428"),
    g3: c32("#ffe268"), g4: c32("#fff8c4")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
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
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawMusicNote(nx, ny, doubleNote) {
    part(() => {
      // Crisp glowing golden 8th note (♪ or ♫)
      oval(nx, ny, 2.3, 1.8, (x, y) => (x < nx && y < ny) ? C.g4 : (y > ny + 0.5 ? C.g1 : C.g3));
      seg(nx + 2, ny, nx + 2, ny - 6, C.g3);
      if (doubleNote) {
        oval(nx + 6, ny - 1, 2.1, 1.6, (x, y) => (x < nx + 6 && y < ny - 1) ? C.g4 : C.g2);
        seg(nx + 8, ny - 1, nx + 8, ny - 7, C.g2);
        seg(nx + 2, ny - 6, nx + 8, ny - 7, C.g4);
        seg(nx + 2, ny - 5, nx + 8, ny - 6, C.g2);
      } else {
        seg(nx + 2, ny - 6, nx + 5, ny - 4, C.g4);
        seg(nx + 3, ny - 5, nx + 5, ny - 2, C.g2);
      }
    }, C.g0);
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const sheenT = (f / 48); // glossy ebony highlight sweep

    // 1. Curved silver metal bocal & pale cane double reed (upper-left mouthpiece)
    part(() => {
      // Gently curved S-shaped silver bocal tube
      const bocal = [
        [9, 25], [10, 21], [12, 18], [15, 19], [18, 22], [21, 26]
      ];
      for (let i = 1; i < bocal.length; i++) {
        seg(bocal[i - 1][0], bocal[i - 1][1], bocal[i][0], bocal[i][1], C.s2, 1.8);
        seg(bocal[i - 1][0], bocal[i - 1][1] - 0.8, bocal[i][0], bocal[i][1] - 0.8, C.s4, 0.8);
      }
      // Small reddish cork wrapping on reed base
      seg(8, 26, 9, 24, C.c1, 1.8);
      // Iconic pinched flat bamboo double reed tip
      seg(7, 29, 8, 26, C.c3, 1.5);
      px(7, 28, C.W);
    });

    // 2. Main tapered grenadilla blackwood body & iconic pear-shaped bell (Liebesfuss)!
    part(() => {
      // Body runs diagonally from (21, 25) down-right to (47, 48) — neatly inside <= 88% occ
      const x0 = 21, y0 = 25, x1 = 47, y1 = 48;
      const dx = x1 - x0, dy = y1 - y0;
      const L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L;
      const nx = uy, ny = -ux; // perpendicular upper-right normal

      for (let i = 0; i <= Math.ceil(L * 1.5); i++) {
        const t = i / (L * 1.5);
        const cx = x0 + dx * t;
        const cy = y0 + dy * t;
        // Gently widening conical bore
        const halfW = 2.6 + t * 1.75;
        for (let k = -Math.ceil(halfW); k <= Math.ceil(halfW); k += 0.5) {
          const sx = cx + nx * k;
          const sy = cy + ny * k;
          const u = k / halfW; // +1 sunlit upper spine -> -1 lower shadow
          const sheen = Math.abs(t - sheenT) < 0.07;
          let col = C.e0;
          if (u > 0.52) col = sheen ? C.e4 : C.e3;
          else if (u > 0.15) col = sheen ? C.e3 : C.e2;
          else if (u > -0.35) col = C.e1;
          px(sx, sy, col);
        }
      }

      // Warm tan cork joint ferrule ring near upper socket
      for (let k = -3; k <= 3; k += 0.5) {
        px(21.5 + nx * k, 25.5 + ny * k, k > 0 ? C.c2 : C.c0);
        px(22.2 + nx * k, 26.2 + ny * k, k > 0 ? C.s4 : C.s1);
      }

      // Iconic bulbous pear-shaped wooden bell (洋梨型ベル!) at lower-right tip
      const bellBaseX = 47, bellBaseY = 48;
      for (let i = 0; i <= 24; i++) {
        const t = i / 24; // 0 neck -> 0.55 plump belly -> 1 narrow opening rim
        const cx = bellBaseX + ux * (t * 13);
        const cy = bellBaseY + uy * (t * 13);
        const bulb = Math.sin(Math.pow(t, 0.85) * Math.PI);
        const halfW = 4.0 + bulb * 3.7 - (t > 0.7 ? (t - 0.7) * 4.8 : 0);
        for (let k = -Math.ceil(halfW); k <= Math.ceil(halfW); k += 0.5) {
          const sx = cx + nx * k;
          const sy = cy + ny * k;
          const u = k / Math.max(0.5, halfW);
          const sheen = Math.abs((0.75 + t * 0.25) - sheenT) < 0.1;
          if (t < 0.12) {
            px(sx, sy, u > 0.2 ? C.s4 : (u < -0.4 ? C.s0 : C.s2));
          } else if (t > 0.92) {
            px(sx, sy, u > 0.1 ? C.s4 : C.s1);
          } else {
            let col = C.e0;
            if (u > 0.45 && t > 0.25 && t < 0.78) col = sheen ? C.W : C.e4;
            else if (u > 0.15) col = C.e3;
            else if (u > -0.25) col = C.e1;
            px(sx, sy, col);
          }
        }
      }
      // Dark oval hollow bore facing lower-right corner
      oval(56.8, 56.8, 2.2, 3.0, C.e0);
    });

    // 3. Clean distinct delicate silver keywork cups & parallel rods!
    part(() => {
      seg(25, 25, 45, 43, C.s2);
      const keyPos = [
        [25, 28], [29, 31.5], [33, 35], [37, 38.5], [41, 42]
      ];
      for (let i = 0; i < keyPos.length; i++) {
        const [kx, ky] = keyPos[i];
        oval(kx + 1, ky - 0.5, 1.25, 1.25, (x, y) => (y < ky - 0.5) ? C.s4 : C.s1);
        if (i === 1 || i === 3) {
          seg(kx - 1.5, ky + 1.5, kx - 3, ky + 3, C.s3);
        }
      }
      seg(45, 44, 49, 48, C.s3);
    }, C.s0);

    // 4. Warm golden musical notes floating softly up from the mouthpiece!
    const t1 = ((f / 48) + 0.0) % 1;
    const n1x = 18 + t1 * 18 + Math.sin(t1 * Math.PI * 2) * 2.2;
    const n1y = 21 - t1 * 6.5;
    if (n1y >= 13 && n1x <= 48) drawMusicNote(n1x, n1y, false);

    const t2 = ((f / 48) + 0.52) % 1;
    const n2x = 15 + t2 * 22 + Math.cos(t2 * Math.PI * 2) * 2.0;
    const n2y = 23 - t2 * 8.0;
    if (n2y >= 14 && n2x <= 50) drawMusicNote(n2x, n2y, true);

    // Tiny warm golden light motes rising from reed
    for (let i = 0; i < 3; i++) {
      const mt = ((f / 48) + i * 0.33) % 1;
      const mx = Math.round(13 + mt * 17 + Math.sin(mt * 8 + i) * 2);
      const my = Math.round(24 - mt * 10);
      if (my >= 11 && my <= 26) px(mx, my, mt < 0.5 ? C.g4 : C.g3);
    }
    // Gentle pulsing gleam on the pear bell curve
    if ((f % 24) < 8) {
      px(52, 51, C.W); px(53, 52, C.s3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return english_horn_cor_anglais_16bit;
},
function(){
const citrus_zester_grater_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#261c14"),
    W: c32("#ffffff"),
    // Sunny yellow ergonomic wooden handle ramp
    h0: c32("#7c4a0c"), h1: c32("#b07214"), h2: c32("#db9f1c"),
    h3: c32("#f4ca32"), h4: c32("#ffe664"), h5: c32("#fff7b2"),
    // Brushed stainless steel blade & chrome ferrule
    s0: c32("#454d60"), s1: c32("#727e96"), s2: c32("#a8b4cc"),
    s3: c32("#dae4f2"), s4: c32("#f6faff"),
    hole: c32("#1e222e"),
    // Fresh bright yellow curled lemon zest peel & pale pith
    z0: c32("#9c7808"), z1: c32("#d4b214"), z2: c32("#fae02c"),
    z3: c32("#fff678"), pith: c32("#fff6ce"),
    // Fresh citrus mist droplet sparkle
    mist: c32("#fff298")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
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
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col = C.W, rim = C.mist) {
    if (r <= 0) return;
    px(x, y, col);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? rim : col;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const sheenT = (f / 48);

    // Diagonal orientation: pommel bottom-left (11, 57) -> cutting tip top-right (52, 16)
    const x0 = 11, y0 = 57, x1 = 52, y1 = 16;
    const dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const nx = uy, ny = -ux; // points toward top-left normal

    // 1. Sunny yellow contoured wooden handle (0 .. 0.45)
    part(() => {
      for (let i = 0; i <= 42; i++) {
        const t = i / 42; // 0 rounded pommel -> 1 ferrule collar
        const pos = t * 25.5;
        const cx = x0 + ux * pos;
        const cy = y0 + uy * pos;
        // Ergonomic wood handle bulge in middle, tapered nicely at ferrule
        const halfW = t < 0.16 ? 2.4 + Math.sin((t / 0.16) * Math.PI * 0.5) * 2.6 :
                      5.0 + Math.sin(((t - 0.16) / 0.84) * Math.PI) * 0.8 - t * 1.4;
        for (let k = -Math.ceil(halfW); k <= Math.ceil(halfW); k += 0.5) {
          const sx = cx + nx * k;
          const sy = cy + ny * k;
          const u = k / Math.max(0.5, halfW); // +1 sunlit upper-left -> -1 shadow bottom-right
          const grain = Math.sin(t * 20 + u * 2.5) > 0.72;
          const gloss = Math.abs(t - sheenT) < 0.08;
          let col = C.h2;
          if (u > 0.52) col = gloss ? C.W : C.h5;
          else if (u > 0.15) col = C.h4;
          else if (u > -0.22) col = grain ? C.h2 : C.h3;
          else if (u > -0.6) col = grain ? C.h1 : C.h2;
          else col = C.h0;
          px(sx, sy, col);
        }
      }
      // Small hanging eyelet hole punched through handle pommel end
      const hx = x0 + ux * 4.5, hy = y0 + uy * 4.5;
      oval(hx, hy, 1.4, 1.4, C.h0);
      px(hx, hy, C.K);
    });

    // 2. Chrome bolster ferrule connecting wood handle & steel shaft
    part(() => {
      for (let i = 0; i <= 10; i++) {
        const pos = 25.0 + i * 0.55;
        const cx = x0 + ux * pos;
        const cy = y0 + uy * pos;
        const halfW = 3.8 - i * 0.14;
        for (let k = -Math.ceil(halfW); k <= Math.ceil(halfW); k += 0.5) {
          const u = k / halfW;
          px(cx + nx * k, cy + ny * k, u > 0.3 ? C.s4 : (u > -0.2 ? C.s2 : C.s0));
        }
      }
    });

    // 3. Elongated brushed stainless steel channel & iconic 5-hole cutting head!
    part(() => {
      for (let i = 0; i <= 48; i++) {
        const t = i / 48; // 0 ferrule -> 1 rounded tip
        const pos = 30.0 + t * 28.0;
        const cx = x0 + ux * pos;
        const cy = y0 + uy * pos;
        // Narrow cylindrical steel neck broadening smoothly into flat zester blade head!
        const halfW = t < 0.42 ? 1.8 :
                      t < 0.88 ? 1.8 + Math.sin(((t - 0.42) / 0.46) * Math.PI * 0.5) * 4.4 :
                      6.2 * Math.cos(((t - 0.88) / 0.12) * Math.PI * 0.46);
        for (let k = -Math.ceil(halfW); k <= Math.ceil(halfW); k += 0.45) {
          const u = k / Math.max(0.5, halfW);
          const gloss = Math.abs((0.5 + t * 0.5) - sheenT) < 0.08;
          let col = C.s2;
          if (t >= 0.45 && Math.abs(u) < 0.72) {
            // Subtle concave recessed brushed steel blade groove
            col = gloss ? C.W : (u > 0.1 ? C.s4 : (u < -0.35 ? C.s1 : C.s3));
          } else {
            col = u > 0.38 ? C.s4 : (u > -0.15 ? C.s2 : C.s0);
          }
          px(cx + nx * k, cy + ny * k, col);
        }
      }
      // Iconic FIVE crisp circular zesting cutting holes lined squarely across head tip!
      const tipPos = 51.0;
      const tcx = x0 + ux * tipPos;
      const tcy = y0 + uy * tipPos;
      for (let h = -2; h <= 2; h++) {
        const hx = Math.round(tcx + nx * (h * 2.45));
        const hy = Math.round(tcy + ny * (h * 2.45));
        px(hx, hy, C.hole);
        px(hx - 1, hy - 1, C.W);
      }
      // Second faint row highlight bar behind the 5 cutting teeth
      const barPos = 48.0;
      seg(
        x0 + ux * barPos + nx * 4.0, y0 + uy * barPos + ny * 4.0,
        x0 + ux * barPos - nx * 4.0, y0 + uy * barPos - ny * 4.0,
        C.s1
      );
    });

    // 4. Playful dancing spiral lemon peel zest curl popping right off the 5-hole tip!
    const bounce = Math.sin(ph * 2) * 1.6;
    const twist = Math.cos(ph * 2) * 0.28;
    part(() => {
      const originX = 52.5, originY = 17.5 + bounce * 0.35;
      const steps = 42;
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        // Graceful curling corkscrew helix arching up-right off blade teeth
        const a = t * Math.PI * 2.9 + twist;
        const r = 1.4 + t * 4.8;
        const sx = originX + t * 6.5 + Math.cos(a) * r * 0.72;
        const sy = originY - t * 6.8 + Math.sin(a) * r * 0.58 + bounce * t;
        // Width tapers gracefully along zest ribbon
        const thick = 1.15 - t * 0.4;
        oval(sx, sy, thick, thick, (x, y) => {
          if (Math.sin(a) > 0.45) return C.pith; // creamy pale inner lemon pith peek!
          return y < sy ? C.z3 : (i % 3 === 0 ? C.z1 : C.z2);
        });
      }
      // Tiny second delicate short curl fluttering beside tip
      seg(55, 19 + bounce * 0.5, 58, 16 + bounce * 0.6, C.z2);
      px(59, 15 + bounce * 0.6, C.z3);
    }, C.K);

    // Fresh bright lemon oil-mist droplets & blade sparkles!
    const sp1 = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (sp1 > 0) star(47, 13, sp1 - 1, C.W, C.mist);
    const sp2 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(((f + 26) % 48) / 6)];
    if (sp2 > 0) star(58, 9, sp2 - 1, C.W, C.mist);
    for (let i = 0; i < 3; i++) {
      const k = (f + i * 16) % 48;
      if (k < 18) {
        const dx2 = Math.round(52 + k * 0.45 + (i - 1) * 3);
        const dy2 = Math.round(11 - k * 0.25 + (i % 2) * 3);
        if (dx2 < 63 && dy2 > 4) px(dx2, dy2, k < 9 ? C.W : C.mist);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return citrus_zester_grater_16bit;
},
function(){
const fx_comet_tail_arc_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#18193d"),
    W: c32("#ffffff"),
    // Bright ion cyan outer arc tail ramp
    c0: c32("#1a48a8"), c1: c32("#2480e6"), c2: c32("#3ec2ff"),
    c3: c32("#90eeff"), c4: c32("#d8fcff"),
    // Mystical blue-violet dust inner arc tail ramp
    v0: c32("#261c66"), v1: c32("#4532a6"), v2: c32("#6f56d9"),
    v3: c32("#a88eff"), v4: c32("#dcd0ff"),
    // Sparkling stardust stars
    st0: c32("#7cb8ff"), st1: c32("#d8f6ff")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return BAYER[((y & 3) << 2) | (x & 3)] / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    main[y * N + x] = c;
  }
  function star(x, y, r, col = C.W, rim = C.c3) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    px(x, y, col);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? rim : col;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  // Smooth sweeping quadratic Bezier arc from bottom-left to top-right
  function arcPt(t) {
    // P0 = (8, 56), P1 = (24, 24), P2 = (57, 14)
    const u = 1 - t;
    return [
      u * u * 8 + 2 * u * t * 22 + t * t * 56,
      u * u * 55 + 2 * u * t * 22 + t * t * 14
    ];
  }
  function arcTan(t) {
    const u = 1 - t;
    const dx = 2 * u * (22 - 8) + 2 * t * (56 - 22);
    const dy = 2 * u * (22 - 55) + 2 * t * (14 - 22);
    const L = Math.hypot(dx, dy) || 1;
    return [dx / L, dy / L];
  }

  function outlineAll() {
    const src = main.slice();
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          // Subtle deep indigo edge keeps luminous cyan/violet crisp on ALL backdrops
          const n = src[i - 1] || src[i + 1] || src[i - N] || src[i + N];
          main[i] = (n === C.v1 || n === C.v2 || n === C.v3 || n === C.v0) ? C.v0 : C.K;
        }
      }
    }
  }

  function scene(f) {
    // 48-frame high-energy loop: bright surging comet races smoothly along the arc!
    // Frame 0 places nucleus at heroic peak t=0.86 with majestic twin tails sweeping down-left!
    const headT = 0.86 + Math.sin((f / 48) * Math.PI * 2) * 0.08;
    const shimmer = f * 0.35;

    // 1. Twin curved comet tails stretching behind the head (cyan outer ion tail + blue-violet inner dust tail)
    const segs = 120;
    for (let i = 0; i <= segs; i++) {
      const s = i / segs; // 0 = far wispy tail tip, 1 = blazing nucleus base
      const t = s * headT;
      const [cx, cy] = arcPt(t);
      const [tx, ty] = arcTan(t);
      // Outward/upward normal pointing left-up of the arc curve
      const nx = ty, ny = -tx;

      // Tail split grows slightly wider near the middle & tapers sharply to rear tip
      const split = (1 - Math.pow(s, 1.35)) * 4.8;
      // Ion cyan tail ribbon (upper/outer curve)
      const ionW = 0.9 + Math.pow(s, 0.9) * 4.4;
      // Dust violet tail ribbon (lower/inner curve, slightly broader)
      const dstW = 1.0 + Math.pow(s, 1.15) * 4.9;

      // Draw blue-violet inner dust tail first
      const vx = cx - nx * split * 1.15;
      const vy = cy - ny * split * 1.15;
      for (let w = -Math.ceil(dstW); w <= Math.ceil(dstW); w += 0.5) {
        const d = Math.abs(w) / Math.max(0.4, dstW);
        const sx = vx + nx * w;
        const sy = vy + ny * w;
        // Stippled fading tail tip (no semi-transparency!)
        const b = bayer(Math.round(sx) + (f & 1), Math.round(sy));
        if (s < 0.25 && b > s * 3.8) continue;
        if (d > 0.78 && b > 0.55) continue;
        // Flowing wave energy streaks racing backward along tail
        const streak = Math.sin(s * 24 - shimmer) * 0.5 + 0.5;
        let col = C.v1;
        if (s > 0.75 && d < 0.4) col = C.v4;
        else if (d < 0.38 || (streak > 0.78 && s > 0.35)) col = C.v3;
        else if (d < 0.72) col = C.v2;
        px(sx, sy, col);
      }

      // Draw vibrant cyan outer ion tail sweeping crisply on top
      const ix = cx + nx * split * 0.45;
      const iy = cy + ny * split * 0.45;
      for (let w = -Math.ceil(ionW); w <= Math.ceil(ionW); w += 0.5) {
        const d = Math.abs(w) / Math.max(0.4, ionW);
        const sx = ix + nx * w;
        const sy = iy + ny * w;
        const b = bayer(Math.round(sx), Math.round(sy) + (f & 1));
        if (s < 0.18 && b > s * 4.5) continue;
        if (d > 0.8 && b > 0.5) continue;
        const streak = Math.sin(s * 28 - shimmer * 1.3) * 0.5 + 0.5;
        let col = C.c1;
        if (s > 0.82 && d < 0.55) col = C.W;
        else if ((s > 0.55 && d < 0.4) || (streak > 0.82 && d < 0.5)) col = C.c4;
        else if (d < 0.45) col = C.c3;
        else if (d < 0.78) col = C.c2;
        else col = C.c0;
        px(sx, sy, col);
      }
    }

    // 2. Dazzling white comet nucleus with pulsing cyan starburst flare spikes!
    const [hx, hy] = arcPt(headT);
    const pulse = Math.sin((f / 24) * Math.PI * 2);
    // Outer electric blue glow halo
    for (let y = Math.floor(hy - 7); y <= Math.ceil(hy + 7); y++) {
      for (let x = Math.floor(hx - 7); x <= Math.ceil(hx + 7); x++) {
        const d = Math.hypot(x - hx, y - hy);
        if (d <= 6.2) {
          if (d <= 2.9) px(x, y, C.W);
          else if (d <= 4.3) px(x, y, C.c4);
          else if (d <= 5.4) px(x, y, C.c2);
          else if (((x + y) & 1) === 0) px(x, y, C.c1);
        }
      }
    }
    // Crisp cardinal starburst rays around nucleus
    const rayL = Math.round(7.5 + pulse * 1.2);
    for (let k = 1; k <= rayL; k++) {
      const c = k < 4 ? C.W : (k < 6 ? C.c3 : C.c2);
      px(hx + k, hy, c); px(hx - k, hy, c);
      px(hx, hy + k, c); px(hx, hy - k, c);
    }
    // Diagonal short rays
    for (let k = 1; k <= 4; k++) {
      const c = k < 3 ? C.c4 : C.v3;
      px(hx + k, hy + k, c); px(hx - k, hy - k, c);
      px(hx + k, hy - k, c); px(hx - k, hy + k, c);
    }

    // 3. Swirling sparkling stardust motes trailing backward across the comet wake!
    for (let i = 0; i < 10; i++) {
      const drift = ((f / 48) + i * 0.1) % 1;
      const stT = Math.max(0.04, headT - drift * 0.84);
      const [sx0, sy0] = arcPt(stT);
      const [tx, ty] = arcTan(stT);
      const nx = ty, ny = -tx;
      const side = (i % 2 === 0 ? 1 : -1) * (4.5 + (i % 3) * 2.5 + drift * 3.0);
      const sx = sx0 + nx * side;
      const sy = sy0 + ny * side;
      if (sx > 5 && sx < N - 6 && sy > 5 && sy < N - 6) {
        const size = ((f + i * 5) % 16) < 4 ? 1 : 0;
        const col = i % 3 === 0 ? C.W : (i % 3 === 1 ? C.c3 : C.v4);
        if (size === 1) star(sx, sy, 1, C.W, col);
        else px(sx, sy, col);
      }
    }

    outlineAll();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_comet_tail_arc_16bit;
}
]);
