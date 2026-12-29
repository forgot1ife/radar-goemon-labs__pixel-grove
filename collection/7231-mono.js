window.pixelBatch("7231-mono",[
function(){
const microfilm_reader_box_mono = (() => {
  // 画面に映すレトロなマイクロ読取機　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(d) { return (x, y) => bayer(x, y) < d ? K : W; }
  function hatch(gap, a, b, w = 1, baseC = W) {
    return (x, y) => ((((x * a + y * b) % gap) + gap) % gap < w ? K : baseC);
  }
  function xhatch(g1, g2, d) {
    return (x, y) => {
      const m1 = (((x + y) % g1) + g1) % g1;
      const m2 = (((x - y) % g2) + g2) % g2;
      if (m1 === 0 || (d && m2 === 0)) return K;
      return W;
    };
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function poly(p, c) {
    let lo = N, hi = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i][1] < lo) lo = p[i][1];
      if (p[i][1] > hi) hi = p[i][1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, c);
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(target, draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (x > 0 && y > 0 && temp[i - N - 1]) hit = true;
            else if (x < N - 1 && y > 0 && temp[i - N + 1]) hit = true;
            else if (x > 0 && y < N - 1 && temp[i + N - 1]) hit = true;
            else if (x < N - 1 && y < N - 1 && temp[i + N + 1]) hit = true;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static woodcut chassis cached once
  // 1. Rear & right side housing with engraved diagonal shading and cooling vents
  part(base, () => {
    poly([[109, 27], [137, 36], [137, 98], [109, 91]], (x, y) => {
      const ty = (y - 27) / 71;
      const d = 0.28 + ty * 0.28;
      if (((x - y) % 5 + 5) % 5 === 0) return K;
      return bayer(x, y) < d ? K : W;
    });
    // Crisp side cooling vent louver slats
    for (let i = 0; i < 4; i++) {
      const vy = 48 + i * 9;
      line(115, vy, 130, vy + 5, K, 3);
      line(115, vy + 2, 130, vy + 7, W, 1);
    }
    // Top angled cream hood roof (clean sunlit white with sparse rim stipple)
    poly([[26, 27], [36, 17], [111, 17], [137, 36], [109, 27]], (x, y) => {
      if (y <= 19) return W;
      if (x > 106) return bayer(x, y) < 0.22 ? K : W;
      return bayer(x, y) < 0.06 ? K : W;
    });
    // Main front angled cream hood frame
    poly([[26, 27], [111, 25], [116, 92], [19, 92]], (x, y) => {
      if (y <= 30 || x <= 30) return W;
      if (x >= 108) return bayer(x, y) < 0.28 ? K : W;
      if (y >= 86) return hatch(4, 1, 1, 1);
      return bayer(x, y) < 0.08 ? K : W;
    });
    // Top subtle nameplate recess & engraved bezel line
    rect(60, 20, 28, 4, W);
    line(60, 20, 88, 20, K, 1);
    line(60, 24, 88, 24, K, 1);
    line(62, 22, 86, 22, bayer ? tone(0.45) : K, 1);
    // Dark recessed hood visor lip overhanging screen top
    poly([[34, 29], [106, 29], [104, 38], [36, 38]], xhatch(4, 5, true));
    // Crisp white highlight bevel along left frame edge
    line(27, 29, 22, 89, W, 2);
  }, K, 2);

  // 2. Lower sloped reader console deck & base
  part(base, () => {
    // Dark rubber feet
    rect(22, 134, 15, 5, K);
    rect(108, 134, 15, 5, K);
    // Right side wall of console base
    poly([[116, 92], [139, 97], [139, 123], [122, 135], [122, 114]], (x, y) => {
      return (((x + y) % 4 === 0) || bayer(x, y) < (y < 110 ? 0.30 : 0.56)) ? K : W;
    });
    // Sloped top console deck surface (light stipple)
    poly([[19, 92], [116, 92], [130, 115], [15, 115]], (x, y) => {
      if (y < 95) return W;
      if (y > 109) return bayer(x, y) < 0.24 ? K : W;
      return bayer(x, y) < 0.09 ? K : W;
    });
    // Front vertical control fascia panel
    poly([[15, 115], [130, 115], [130, 133], [15, 133]], (x, y) => {
      if (y <= 117) return W;
      if (y >= 129) return hatch(3, 0, 1, 1);
      return bayer(x, y) < 0.20 ? K : W;
    });
    // Recessed metal film stage platen plate
    poly([[39, 96], [100, 96], [104, 110], [35, 110]], (x, y) => {
      if (y === 96 || y === 110) return K;
      return hatch(4, 1, -1, 1);
    });
    // Side chrome guide rollers
    rect(31, 99, 5, 11, W);
    line(31, 99, 31, 109, K, 1);
    line(35, 99, 35, 109, K, 1);
    line(33, 99, 33, 109, tone(0.5), 1);
    rect(103, 99, 5, 11, W);
    line(103, 99, 103, 109, K, 1);
    line(107, 99, 107, 109, K, 1);
    line(105, 99, 105, 109, tone(0.5), 1);
    // Front tactile buttons (distinct woodcut shades!)
    // Button 1: hatched dark
    rect(55, 120, 9, 7, K);
    rect(56, 121, 7, 5, hatch(3, 1, 1, 1));
    line(56, 121, 61, 121, W, 1);
    // Button 2: crisp bright white
    rect(66, 120, 9, 7, K);
    rect(67, 121, 7, 5, W);
    // Button 3: solid ink dot center
    rect(77, 120, 9, 7, K);
    rect(78, 121, 7, 5, tone(0.62));
    line(78, 121, 83, 121, W, 1);
    // Right focus dial knob
    oval(111, 124, 6, 5, K);
    oval(110.5, 123.5, 4.2, 3.3, tone(0.32));
    oval(109.5, 122.5, 1.8, 1.4, W);
    // Two foreground reel support arms
    line(30, 108, 30, 118, K, 4);
    line(29, 108, 29, 116, W, 1);
    line(106, 108, 106, 118, K, 4);
    line(105, 108, 105, 116, W, 1);
  }, K, 2);

  // Screen frame outline carved around recessed glass pane
  part(base, () => {
    poly([[34, 35], [105, 35], [109, 86], [28, 86]], K);
    poly([[37, 38], [102, 38], [106, 83], [31, 83]], W);
  }, K, 1);

  // Helper to check if point is inside recessed screen trapezoid
  function drawScreen(f) {
    const scanY = 40 + (f / 36) * 41;
    const scrollOff = Math.floor(f / 6) % 3;
    const pulse = (f % 18) < 9;

    for (let y = 38; y <= 83; y++) {
      const t = (y - 38) / 45;
      const xL = Math.round(37 - t * 6);
      const xR = Math.round(102 + t * 4);
      const dy = Math.abs(y - scanY);
      const isScanCore = dy < 2.2;
      const isScanHalo = dy < 6.0;
      const isScanOuter = dy < 10.5;
      const edgeVig = (y < 43) ? 0.14 : 0;

      for (let x = xL; x <= xR; x++) {
        let d = 0.72 + edgeVig;
        if (isScanCore) d = 0.04;
        else if (isScanHalo) d = 0.22 + (dy - 2.2) * 0.05;
        else if (isScanOuter) d = 0.48 + (dy - 6.0) * 0.045;
        // Vignette left/right glass borders
        if (x < xL + 3 || x > xR - 3) d += 0.16;
        // Subtle vertical document gutter crease
        if (x === 69) d = Math.max(d, 0.85);
        main[y * N + x] = bayer(x, y) < d ? K : W;
      }
    }

    // Crisp scrolling document text columns on recessed microfilm screen
    cur = main;
    for (let row = 42; row <= 80; row += 5) {
      const y = row - scrollOff;
      if (y < 40 || y > 81) continue;
      const dy = Math.abs(y - scanY);
      const col = dy < 5.5 ? K : W;
      const w1 = (row % 10 === 0) ? 20 : 24;
      const w2 = (row % 15 === 0) ? 16 : 22;
      line(41, y, 41 + w1, y, col, 2);
      line(73, y, 73 + w2, y, col, 2);
    }

    // Diagonal glass specular reflection streak at upper-left corner
    line(38, 46, 48, 39, W, 2);
    line(38, 52, 54, 39, W, 1);

    // Focus side marker ticks riding with scan bar
    const sy = Math.round(scanY);
    if (sy >= 42 && sy <= 79) {
      rect(34, sy - 1, 3, 3, W);
      rect(102, sy - 1, 3, 3, W);
    }

    // Moving film strip across lower glass platen
    const fs = Math.floor(f / 2) % 6;
    for (let x = 37; x <= 101; x++) {
      main[102 * N + x] = K;
      main[103 * N + x] = ((x + fs) % 5 === 0) ? W : K;
      main[104 * N + x] = ((x + fs) % 5 === 0) ? W : (bayer(x, 104) < 0.7 ? K : W);
      main[105 * N + x] = K;
    }
    for (let x = 39 + (fs % 3); x <= 100; x += 6) {
      main[100 * N + x] = W; main[100 * N + x + 1] = W;
      main[107 * N + x] = W; main[107 * N + x + 1] = W;
    }

    // Power indicator LED blink smoothly
    rect(93, 121, 5, 5, K);
    if (pulse) rect(94, 122, 3, 3, W);
    else rect(94, 122, 3, 3, tone(0.65));
  }

  function drawReel(cx, cy, rx, ry, ang) {
    part(main, () => {
      // Rear flange depth shadow
      oval(cx, cy + 4, rx, ry, K);
      oval(cx, cy + 2, rx, ry, (x, y) => bayer(x, y) < 0.72 ? K : W);
      // Front black reel disk with engraved highlight rim & stippled shading
      oval(cx, cy, rx, ry, (x, y) => {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const r2 = dx * dx + dy * dy;
        if (r2 > 0.80) return (dx + dy < 0.25) ? W : K;
        if (r2 > 0.70) return K;
        const d = 0.76 + (dx * 0.14 + dy * 0.16);
        return bayer(x, y) < d ? K : W;
      });
      // Outer metallic edge crescent highlight
      for (let i = 0; i < 20; i++) {
        const a = Math.PI * 0.9 + i * 0.13;
        px(cx + Math.cos(a) * (rx - 1.5), cy + Math.sin(a) * (ry - 1.5), W);
        px(cx + Math.cos(a) * (rx - 2.3), cy + Math.sin(a) * (ry - 2.3), W);
      }
      // Three rotating cutout openings showing crisp white paper inner rim
      for (let s = 0; s < 3; s++) {
        const a0 = ang + s * (Math.PI * 2 / 3);
        const hx = cx + Math.cos(a0) * (rx * 0.54);
        const hy = cy + Math.sin(a0) * (ry * 0.54);
        oval(hx, hy, 5.2, 4.4, K);
        oval(hx, hy, 3.8, 3.2, W);
        // Subtle film roll hatch line peeking inside cutout
        line(hx - 2, hy + 1, hx + 2, hy - 1, tone(0.45), 1);
      }
      // Three thin engraved spoke highlights
      for (let s = 0; s < 3; s++) {
        const a = ang + s * (Math.PI * 2 / 3) + Math.PI / 3;
        line(cx, cy, cx + Math.cos(a) * (rx - 3.5), cy + Math.sin(a) * (ry - 3.5), W, 1);
      }
      // Center metal hub boss
      oval(cx, cy, 5.4, 4.8, K);
      oval(cx - 0.5, cy - 0.5, 3.6, 3.1, W);
      oval(cx - 0.5, cy - 0.5, 1.5, 1.3, K);
      px(cx - 2, cy - 2, W);
    }, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f / 36 * Math.PI * 2;
    main.set(base);
    drawScreen(f);
    drawReel(37, 117, 18.5, 16.0, ph);
    drawReel(103, 117, 18.5, 16.0, ph + 0.7);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return microfilm_reader_box_mono;
},
function(){
const azure_tide_crescent_fx_mono = (() => {
  // 白波を巻き上げる青い潮流の弧　12fps・32コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 10 || y < 10 || x > N - 11 || y > N - 11) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function flushTemp(edge, t) {
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    flushTemp(edge, t);
  }

  // Sweeping woodcut crescent spine curling lower-left -> up -> over -> right crest
  function arcPoint(t, ph) {
    const ripple = Math.sin(ph + t * 4.5) * 2.2;
    const a = 3.92 - t * 3.85;
    const rx = 40.5 - Math.pow(Math.max(0, t - 0.64), 1.48) * 21.5;
    const ry = 39.8 - Math.pow(Math.max(0, t - 0.72), 1.48) * 18.0;
    const cx = 79.0 + Math.cos(ph) * 0.9;
    const cy = 80.5 + Math.sin(ph) * 0.9;
    return [
      cx + Math.cos(a) * (rx + ripple * 0.75),
      cy - Math.sin(a) * (ry + ripple * 0.75)
    ];
  }

  const sprays = [
    { t: 0.24, r: 3.6, sp: 1.15, ph: 0.05, tang: 1.8 },
    { t: 0.39, r: 4.7, sp: 1.35, ph: 0.38, tang: 3.1 },
    { t: 0.51, r: 3.2, sp: 1.60, ph: 0.72, tang: 2.3 },
    { t: 0.62, r: 5.1, sp: 1.20, ph: 0.18, tang: 3.6 },
    { t: 0.72, r: 3.8, sp: 1.45, ph: 0.55, tang: 4.2 },
    { t: 0.81, r: 4.6, sp: 1.10, ph: 0.86, tang: 4.8 },
    { t: 0.89, r: 5.4, sp: 1.30, ph: 0.29, tang: 5.4 },
    { t: 0.96, r: 3.9, sp: 1.55, ph: 0.64, tang: 6.2 },
    { t: 0.46, r: 2.7, sp: 1.40, ph: 0.92, tang: 1.4 },
    { t: 0.77, r: 3.0, sp: 1.25, ph: 0.44, tang: 3.9 }
  ];

  // Pre-build reusable arrays for fast spine sampling
  const STEPS = 140;
  const spX = new Float32Array(STEPS + 1);
  const spY = new Float32Array(STEPS + 1);
  const spNx = new Float32Array(STEPS + 1);
  const spNy = new Float32Array(STEPS + 1);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    const flow = f / 32;
    const ph = flow * Math.PI * 2;
    main.fill(0);

    for (let i = 0; i <= STEPS; i++) {
      const t = i / STEPS;
      const p = arcPoint(t, ph);
      spX[i] = p[0]; spY[i] = p[1];
    }
    for (let i = 0; i <= STEPS; i++) {
      const j = i < STEPS ? i + 1 : i;
      const h = i > 0 ? i - 1 : i;
      const tx = spX[j] - spX[h], ty = spY[j] - spY[h];
      const len = Math.hypot(tx, ty) || 1;
      spNx[i] = ty / len; spNy[i] = -tx / len;
    }

    // 1. Main sweeping carved wave crescent body with Hokusai woodcut striations
    part(() => {
      for (let i = 0; i <= STEPS; i++) {
        const t = i / STEPS;
        const env = Math.sin(Math.pow(t, 0.75) * Math.PI);
        const surge = 1 + 0.10 * Math.sin(t * 9 - ph * 2);
        const halfW = (2.4 + 20.5 * env) * surge;
        const wSteps = Math.ceil(halfW * 1.45) + 2;
        const cx = spX[i], cy = spY[i], nx = spNx[i], ny = spNy[i];

        for (let j = -wSteps; j <= wSteps; j++) {
          const u = j / wSteps; // -1 inner dark trough -> +1 bright foamy crest
          const x = Math.round(cx + nx * (u * halfW));
          const y = Math.round(cy + ny * (u * halfW));
          if (x < 12 || y < 12 || x > N - 13 || y > N - 13) continue;

          // Richer organic woodcut wave striations + crisp dark underside trough
          const ribbon = Math.sin(u * 10.2 + t * 8.5 - flow * Math.PI * 4 + Math.sin(t * 11) * 0.7);
          const streak = Math.sin(t * 19 - flow * Math.PI * 6 + u * 4.5);
          const crestEdge = u > 0.60 - 0.16 * Math.max(0, Math.sin(t * 14 - ph * 2));

          let ink;
          if (crestEdge && (streak > -0.25 || u > 0.78)) {
            ink = 0;
          } else if (t > 0.84 && u > 0.22) {
            ink = bayer(x, y) < 0.08 ? 1 : 0;
          } else if (u < -0.46) {
            ink = (ribbon > 0.82 && streak > 0.20) ? 0 : (bayer(x, y) < 0.94 ? 1 : 0);
          } else {
            const lum = 0.20 + (u + 1) * 0.35 + ribbon * 0.22 + streak * 0.09;
            if (lum > 0.76) ink = 0;
            else if (lum < 0.24) ink = 1;
            else if (ribbon < -0.32 && u < 0.45) ink = 1;
            else ink = bayer(x, y) < (0.86 - lum * 0.88) ? 1 : 0;
          }

          if (x < bx0) bx0 = x;
          if (x > bx1) bx1 = x;
          if (y < by0) by0 = y;
          if (y > by1) by1 = y;
          temp[y * N + x] = ink ? K : W;
        }
      }

      // Dramatic inner swirling white foam ribbons curving inside crescent hollow
      for (let i = 0; i < 34; i++) {
        const t = i / 34;
        const a = 3.55 - t * 2.65;
        const r = 25.5 - t * 6.5 + Math.sin(ph + t * 5) * 1.4;
        const sx = 80 + Math.cos(a) * r;
        const sy = 81 - Math.sin(a) * r;
        if (t < 0.74) {
          oval(sx, sy, 2.8 - t * 1.1, 2.1 - t * 0.8, (i % 3 === 0) ? K : W);
          if (i % 3 !== 0) px(sx, sy, W);
        }
      }

      // Sharp curling white crest plumes breaking off upper-right arc
      const crestTs = [0.46, 0.62, 0.76, 0.88, 0.95];
      for (let k = 0; k < crestTs.length; k++) {
        const tk = Math.min(0.99, crestTs[k] + ((flow * 0.08) % 0.04));
        const idx = Math.round(tk * STEPS);
        const nx = spNx[idx], ny = spNy[idx];
        const tx = -ny, ty = nx;
        const env = Math.sin(Math.pow(tk, 0.75) * Math.PI);
        const cx = spX[idx] + nx * (11.5 * env + 2.5) - tx * 3.0;
        const cy = spY[idx] + ny * (11.5 * env + 2.5) - ty * 3.0;
        const sz = 4.0 + (k === 3 ? 3.2 : 1.6) + 1.0 * Math.sin(ph + k * 1.6);
        oval(cx, cy, sz, sz * 0.74, W);
        line(cx - sz * 0.4, cy, cx + sz * 0.3, cy - sz * 0.25, K, 1);
        oval(cx - tx * 2.5, cy - ty * 2.5, sz * 0.56, sz * 0.42, W);
      }
    }, K, 2);

    // 2. Crisp white flying water droplets with bold black woodcut outlines
    for (const s of sprays) {
      const life = (flow * s.sp + s.ph) % 1;
      const idx = Math.round(s.t * STEPS);
      const nx = spNx[idx], ny = spNy[idx];
      const tx = -ny, ty = nx;
      const out = 10.5 + life * 11.2;
      const sx = Math.max(15, Math.min(140, spX[idx] + nx * out + tx * life * s.tang * 3.6));
      const sy = Math.max(15, Math.min(140, spY[idx] + ny * out + ty * life * s.tang * 2.8 + life * life * 3.6));
      const r = s.r * (1 - life * 0.52);
      if (r < 1.6) continue;
      part(() => {
        oval(sx, sy, r, r * 0.86, W);
        if (life > 0.55) px(sx + 0.5, sy + 0.5, K);
      }, K, 2);
    }

    // 3. Sharp white 4-point wave glint star riding inside dark current
    const gp = Math.round((0.28 + ((flow * 1.4) % 0.56)) * STEPS);
    const gx = Math.round(spX[gp]), gy = Math.round(spY[gp]);
    part(() => {
      for (let i = -5; i <= 5; i++) {
        px(gx + i, gy, W);
        px(gx, gy + i, W);
      }
      oval(gx, gy, 1.5, 1.5, W);
    }, K, 1);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return azure_tide_crescent_fx_mono;
},
function(){
const wooden_kubb_king_play_mono = (() => {
  // 木の王様を倒す北欧クッブ遊び　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(p, c) {
    let lo = N, hi = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i][1] < lo) lo = p[i][1];
      if (p[i][1] > hi) hi = p[i][1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(target, draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rotPt(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const dx = x - cx, dy = y - cy;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  }

  // Cache static turf mound island
  part(base, () => {
    // Deep soil bevel under grass
    oval(78, 121, 56, 18.5, (x, y) => {
      if (y > 129) return (((x + y) % 3 === 0) || bayer(x, y) < 0.80) ? K : W;
      return (((x - y) % 4 === 0) || bayer(x, y) < 0.62) ? K : W;
    });
    // Stippled lighter soil lip
    oval(78, 117, 56, 17, (x, y) => bayer(x, y) < 0.56 ? K : W);
    // Lush lawn top with engraved grass stipple and bright sunlit patch
    oval(78, 108, 56, 18.5, (x, y) => {
      const dx = (x - 68) / 52, dy = (y - 102) / 18;
      const dist = dx * dx + dy * dy;
      const d = 0.22 + Math.min(0.45, dist * 0.38);
      return bayer(x, y) < d ? K : W;
    });
    oval(70, 104, 34, 9.5, (x, y) => bayer(x, y) < 0.14 ? K : W);
    // Crisp dark overhanging grass blades around rim
    for (const tx of [28, 42, 57, 73, 90, 106, 121]) {
      line(tx, 119, tx - 2, 125, K, 2);
      line(tx + 3, 120, tx + 5, 126, W, 1);
    }
    // Cast dark shadows beneath pieces
    oval(42, 111, 13, 5.2, (x, y) => bayer(x, y) < 0.72 ? K : W);
    oval(112, 113, 13, 5.2, (x, y) => bayer(x, y) < 0.72 ? K : W);
    oval(78, 107, 16, 6.2, (x, y) => bayer(x, y) < 0.76 ? K : W);
  }, K, 2);

  function drawBlock(bx, by, w, h, tilt) {
    part(main, () => {
      const r = (x, y) => rotPt(x, y, bx, by, tilt);
      // Front bright pale birch face with sparse vertical wood grain
      poly([r(bx - w, by - h), r(bx + 2, by - h + 2), r(bx + 2, by), r(bx - w, by - 2)], (x, y) => {
        return bayer(x, y) < 0.08 ? K : W;
      });
      // Top bevel face (pure white paper highlight)
      poly([r(bx - w, by - h), r(bx - w + 7, by - h - 7), r(bx + w, by - h - 5), r(bx + 2, by - h + 2)], W);
      // Right shaded wood face (crisp diagonal woodcut hatch)
      poly([r(bx + 2, by - h + 2), r(bx + w, by - h - 5), r(bx + w, by - 7), r(bx + 2, by)], (x, y) => {
        return ((((x + y) % 4) === 0) || bayer(x, y) < 0.42) ? K : W;
      });
      // Vertical grain lines & corner crease
      line(...r(bx + 2, by - h + 2), ...r(bx + 2, by), K, 1);
      line(...r(bx - w + 5, by - h + 6), ...r(bx - w + 5, by - 6), K, 1);
      line(...r(bx - 2, by - h + 12), ...r(bx - 2, by - 5), K, 1);
      line(...r(bx + 6, by - h + 2), ...r(bx + 6, by - 8), K, 1);
      // Top wood knot speck
      const kn = r(bx - 2, by - h - 2);
      oval(kn[0], kn[1], 1.4, 1.0, K);
    }, K, 2);
  }

  function drawKing(cx, cy, tilt) {
    part(main, () => {
      const r = (x, y) => rotPt(x, y, cx, cy, tilt);
      // Main tall square wooden column
      poly([r(cx - 12, cy - 58), r(cx + 2, cy - 53), r(cx + 2, cy), r(cx - 12, cy - 2)], (x, y) => {
        return bayer(x, y) < 0.10 ? K : W;
      });
      poly([r(cx + 2, cy - 53), r(cx + 15, cy - 60), r(cx + 15, cy - 9), r(cx + 2, cy)], (x, y) => {
        return ((((x + y) % 4) === 0) || bayer(x, y) < 0.46) ? K : W;
      });
      // Wood grain lines & crisp vertical corner ridge
      line(...r(cx + 2, cy - 53), ...r(cx + 2, cy), K, 1);
      line(...r(cx - 8, cy - 50), ...r(cx - 8, cy - 6), K, 1);
      line(...r(cx - 4, cy - 44), ...r(cx - 4, cy - 12), K, 1);
      line(...r(cx + 8, cy - 46), ...r(cx + 8, cy - 12), K, 1);
      // Painted dark red collar band (cross-hatched dark belt with crisp white rim!)
      poly([r(cx - 14, cy - 63), r(cx + 2, cy - 58), r(cx + 17, cy - 65), r(cx + 17, cy - 55), r(cx + 2, cy - 48), r(cx - 14, cy - 53)], (x, y) => {
        if (bayer(x, y) < 0.72) return K;
        return W;
      });
      line(...r(cx - 12, cy - 59), ...r(cx + 2, cy - 54), W, 1);
      // Carved golden-toned crown base (bright mid-stipple left, deeper hatch right)
      poly([r(cx - 14, cy - 63), r(cx + 2, cy - 58), r(cx + 2, cy - 75), r(cx - 14, cy - 80)], (x, y) => {
        return bayer(x, y) < 0.24 ? K : W;
      });
      poly([r(cx + 2, cy - 58), r(cx + 17, cy - 65), r(cx + 17, cy - 81), r(cx + 2, cy - 75)], (x, y) => {
        return ((((x - y) % 3) === 0) || bayer(x, y) < 0.56) ? K : W;
      });
      // Crown battlement prongs (slightly tighter top headroom)
      poly([r(cx - 14, cy - 78), r(cx - 9, cy - 84), r(cx - 4, cy - 82), r(cx - 4, cy - 74), r(cx - 14, cy - 74)], W);
      poly([r(cx - 2, cy - 73), r(cx + 2, cy - 80), r(cx + 7, cy - 77), r(cx + 7, cy - 70), r(cx - 2, cy - 70)], (x, y) => bayer(x, y) < 0.2 ? K : W);
      poly([r(cx + 9, cy - 77), r(cx + 14, cy - 83), r(cx + 17, cy - 80), r(cx + 17, cy - 70), r(cx + 9, cy - 70)], (x, y) => bayer(x, y) < 0.45 ? K : W);
      // Crown crease lines & crisp jewel dot
      line(...r(cx + 2, cy - 58), ...r(cx + 2, cy - 75), K, 1);
      const j = r(cx - 5, cy - 68);
      oval(j[0], j[1], 2.5, 2.5, K);
      px(j[0] - 0.5, j[1] - 0.5, W);
    }, K, 2);
  }

  function drawBaton(cx, cy, ang) {
    part(main, () => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const len = 17.5, rad = 5.6;
      for (let t = -len; t <= len; t += 0.8) {
        const px0 = cx + ca * t, py0 = cy + sa * t;
        for (let r = -rad; r <= rad; r += 0.8) {
          const x = Math.round(px0 - sa * r), y = Math.round(py0 + ca * r);
          let d = 0.22;
          if (r < -2.0) d = 0.04;
          else if (r > 2.2) d = 0.68;
          else if (r > 0.4) d = 0.42;
          if (Math.abs(t) > len - 2.8) d = 0.06;
          px(x, y, bayer(x, y) < d ? K : W);
        }
      }
      // Crisp end-grain ring cap
      const ex = cx + ca * len, ey = cy + sa * len;
      oval(ex, ey, 4.4, 4.4, W);
      oval(ex, ey, 2.4, 2.4, K);
      px(ex, ey, W);
    }, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const p = ((f + 1) % 36) / 36;
    let wobbleK = 0, wobbleL = 0, wobbleR = 0;
    if (f >= 13 && f <= 31) {
      const dt = (f - 13) / 18;
      const decay = Math.pow(1 - dt, 1.5);
      wobbleK = Math.sin(dt * Math.PI * 5.2) * 0.14 * decay;
      wobbleL = Math.sin(dt * Math.PI * 4.0 - 0.5) * 0.08 * decay;
      wobbleR = Math.sin(dt * Math.PI * 4.5 - 0.8) * 0.11 * decay;
    }

    main.set(base);
    drawBlock(43, 108, 10.5, 30, wobbleL);
    drawKing(78, 104, wobbleK);
    drawBlock(111, 110, 10.5, 30, wobbleR);

    // Grass tufts overlapping piece bottoms for groundedness
    cur = main;
    for (const [gx, gy] of [[34, 111], [37, 109], [68, 106], [88, 106], [105, 112], [120, 110]]) {
      line(gx, gy, gx, gy - 4, K, 2);
      px(gx - 1, gy - 3, W);
    }

    // Spinning wooden baton arcing playfully past the King
    let bx, by, ang;
    if (p < 0.39) {
      const t = p / 0.39;
      bx = 34 + t * 34;
      by = 78 - Math.sin(t * Math.PI) * 32 - t * 12;
      ang = t * Math.PI * 2.6;
    } else if (p < 0.72) {
      const t = (p - 0.39) / 0.33;
      bx = 68 + t * 50;
      by = 66 - Math.sin(t * Math.PI) * 24 + t * 24;
      ang = 2.6 * Math.PI + t * Math.PI * 2.2;
    } else {
      const t = (p - 0.72) / 0.28;
      bx = 118 - t * 84;
      by = 90 + Math.sin(t * Math.PI) * 24 - t * 12;
      ang = 4.8 * Math.PI - t * Math.PI * 1.4;
    }
    bx = Math.max(34, Math.min(120, bx));
    by = Math.max(32, Math.min(108, by));

    // Motion swoosh dash arc behind baton
    if (p < 0.7) {
      for (let k = 1; k <= 3; k++) {
        const tx = bx - k * 8.5;
        const ty = by + (p < 0.39 ? k * 3.5 : -k * 1.8);
        if (tx > 14 && tx < 141 && ty > 14 && ty < 140) {
          oval(tx, ty, 2.2, 1.4, K);
          px(tx, ty, W);
        }
      }
    }

    drawBaton(bx, by, ang);

    // Crisp dust puff and impact crown spark lines
    if (f >= 13 && f <= 19) {
      const k = f - 13;
      part(main, () => {
        oval(71 - k * 1.8, 56 - k * 1.4, 5.2 - k * 0.45, 4.6 - k * 0.4, W);
        oval(86 + k * 1.6, 52 - k * 1.2, 4.2 - k * 0.35, 3.8 - k * 0.3, W);
      }, K, 2);
      if (k <= 3) {
        part(main, () => {
          line(78, 17 - k, 78, 12 - k, W, 2);
          line(66, 22, 62, 19, W, 2);
          line(90, 22, 94, 19, W, 2);
        }, K, 1);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_kubb_king_play_mono;
},
function(){
const hospital_wristband_mono = (() => {
  // バーコード柄の入院リストバンド　12fps・32コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = (x + 0.5) | 0; y = (y + 0.5) | 0;
    if (x < 10 || y < 10 || x > N - 11 || y > N - 11) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const k = Math.floor(r / 3);
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) px(cx + dx, cy + dy, W);
      }
    }, K, 1);
  }

  // Barcode stripes pattern (pure stripes, zero text)
  const bars = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = f / 32 * Math.PI * 2;
    const tilt = -0.26 + Math.sin(ph) * 0.08;
    const bob = Math.sin(ph) * 2.5;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const cx = 78, cy = 78 + bob;
    const rx = 53.5, ry = 28.0, bw = 35.0;
    const sheenPos = -1.2 + ((f / 32) * 2.8);
    main.fill(0);

    function ringPt(a, v) {
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry + v * bw;
      return [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    }

    // 1. Back inner half of the soft vinyl band (fast integer ring fill)
    part(() => {
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.017) {
        const u = Math.cos(a), sy = Math.sin(a) * ry;
        const lx = u * rx;
        const baseX = cx + lx * ca - sy * sa;
        const baseY = cy + lx * sa + sy * ca;
        for (let v = -0.5; v <= 0.5; v += 0.028) {
          const ix = (baseX - v * bw * sa + 0.5) | 0;
          const iy = (baseY + v * bw * ca + 0.5) | 0;
          if (ix < 10 || iy < 10 || ix > N - 11 || iy > N - 11) continue;
          let d = 0.34;
          if (u < -0.55 || u > 0.55) d = 0.56;
          if (v < -0.36) d = 0.14;
          if (v > 0.30) d = 0.68;
          if (v > 0.25 && v < 0.36 && a > Math.PI + 0.16 && a < Math.PI * 2 - 0.16) d = 0.88;
          temp[iy * N + ix] = ((B4[((iy & 3) << 2) | (ix & 3)] + 0.5) / 16) < d ? K : W;
          if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
          if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
        }
      }
    }, K, 2);

    // 2. Front wide soft white band with curved black barcode stripes + moving gloss sheen
    part(() => {
      for (let a = 0; a <= Math.PI; a += 0.016) {
        const u = Math.cos(a), sy = Math.sin(a) * ry;
        const lx = u * rx;
        const baseX = cx + lx * ca - sy * sa;
        const baseY = cy + lx * sa + sy * ca;
        const inBarA = a > 0.50 && a < Math.PI - 0.85;
        const barIdx = inBarA ? Math.min(bars.length - 1, Math.floor(((a - 0.50) / (Math.PI - 1.35)) * bars.length)) : 0;
        const inStripeA = a > 0.32 && a < Math.PI - 0.62;
        const inBadgeA = a > 0.24 && a < 0.42;
        for (let v = -0.5; v <= 0.5; v += 0.026) {
          const ix = (baseX - v * bw * sa + 0.5) | 0;
          const iy = (baseY + v * bw * ca + 0.5) | 0;
          if (ix < 10 || iy < 10 || ix > N - 11 || iy > N - 11) continue;
          let d = 0.02;
          if (u < -0.62 || u > 0.68) d = 0.30;
          else if (u < -0.38 || u > 0.48) d = 0.12;
          if (v < -0.43) d = 0.0;
          if (v > 0.41) d = 0.48;

          const sheenBand = Math.abs((u - v * 0.25) - sheenPos);
          const inSheen = sheenBand < 0.14 && v > -0.45 && v < 0.45;
          if (inSheen) d = 0.0;

          const bt = (B4[((iy & 3) << 2) | (ix & 3)] + 0.5) / 16;
          let col = bt < d ? K : W;
          if (inStripeA && v > -0.38 && v < -0.24 && !inSheen) {
            col = (((ix + iy) % 3 === 0) || bt < 0.42) ? K : W;
          }
          if (inBarA && v > -0.14 && v < 0.28 && bars[barIdx]) {
            col = (sheenBand < 0.065) ? (bt < 0.25 ? K : W) : K;
          }
          if (inBadgeA && Math.abs(v - 0.07) < 0.15) {
            col = bt < 0.62 ? K : W;
          }
          temp[iy * N + ix] = col;
          if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
          if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
        }
      }
      for (let a = 0.08; a <= Math.PI - 0.08; a += 0.018) {
        const pt = ringPt(a, -0.47);
        px(pt[0], pt[1], W);
        const pb = ringPt(a, 0.47);
        px(pb[0], pb[1], K);
      }
    }, K, 2);

    // 3. Sturdy dark-engraved blue snap-clip clasp joining band on left side
    part(() => {
      const a0 = Math.PI - 0.58;
      const a1 = Math.PI + 0.16;
      for (let a = a0; a <= a1; a += 0.02) {
        const u = Math.cos(a), sy = Math.sin(a) * ry;
        const lx0 = u * rx;
        const off = a > Math.PI ? -3.2 : -2.2;
        const baseX = cx + lx0 * ca - sy * sa + off;
        const baseY = cy + lx0 * sa + sy * ca;
        for (let v = -0.58; v <= 0.58; v += 0.028) {
          const ix = (baseX - v * bw * sa + 0.5) | 0;
          const iy = (baseY + v * bw * ca + 0.5) | 0;
          if (ix < 10 || iy < 10 || ix > N - 11 || iy > N - 11) continue;
          let d = 0.72;
          if (v < -0.36) d = 0.28;
          else if (v < -0.05) d = 0.52;
          else if (v > 0.34) d = 0.90;
          else if (v > 0.12) d = 0.80;
          const bt = (B4[((iy & 3) << 2) | (ix & 3)] + 0.5) / 16;
          temp[iy * N + ix] = ((((ix + iy) % 4 === 0) && v > -0.25) || bt < d) ? K : W;
          if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
          if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
        }
      }
      // Two bright glossy raised locking rivets
      for (const rv of [-0.22, 0.22]) {
        const r = ringPt(Math.PI - 0.25, rv);
        oval(r[0] - 2.2, r[1], 4.8, 4.8, K);
        oval(r[0] - 2.7, r[1] - 0.5, 3.2, 3.2, W);
        px(r[0] - 1.5, r[1] + 0.8, K);
      }
    }, K, 2);

    // 4. Clean sparkle accents pulsing gently
    const s1 = f >= 6 && f <= 16 ? Math.round((1 - Math.abs(f - 11) / 5) * 9) : 0;
    const s2 = f >= 20 && f <= 28 ? Math.round((1 - Math.abs(f - 24) / 4) * 7) : 0;
    star(124, 34, s1);
    star(34, 120, s2);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hospital_wristband_mono;
},
function(){
const street_shoe_scraper_iron_mono = (() => {
  // 玄関脇の古い鉄製泥落とし器　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function poly(p, c) {
    let lo = N, hi = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i][1] < lo) lo = p[i][1];
      if (p[i][1] > hi) hi = p[i][1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function thickCurve(pts, r, colFn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let j = 0; j <= n; j++) {
        const t = j / n;
        const cx = a[0] + (b[0] - a[0]) * t;
        const cy = a[1] + (b[1] - a[1]) * t;
        oval(cx, cy, r, r, colFn(i + t, cx, cy));
      }
    }
  }

  function part(target, draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 1. Weathered carved stone plinth base
  part(base, () => {
    // Top granite slab (light stippled paper with crisp front edge)
    poly([[25, 95], [131, 95], [138, 112], [18, 112]], (x, y) => {
      if (y <= 98) return W;
      const speck = ((x * 7 + y * 13) % 29 === 0);
      if (speck) return K;
      return bayer(x, y) < 0.16 ? K : W;
    });
    // Cast shadow tray recessed beneath iron blade
    poly([[44, 100], [112, 100], [117, 107], [39, 107]], (x, y) => bayer(x, y) < 0.62 ? K : W);
    // Front vertical chiseled masonry wall (hatched woodcut stone)
    poly([[18, 112], [138, 112], [136, 136], [20, 136]], (x, y) => {
      if (y <= 114) return W;
      if (y >= 132) return K;
      if (x >= 50 && x <= 51 && y > 115 && y < 129) return K;
      if (x >= 103 && x <= 104 && y > 119 && y < 134) return K;
      if (((x - y) % 5 + 5) % 5 === 0) return K;
      return bayer(x, y) < 0.44 ? K : W;
    });
    // Mortar seam white bevel hints
    line(52, 116, 52, 128, W, 1);
    line(105, 120, 105, 133, W, 1);
    // Small moss clusters tucked at outer corners
    oval(25, 111, 4.2, 3.0, K); oval(24, 110, 2.2, 1.5, W);
    oval(129, 112, 3.8, 2.6, K); oval(128, 111, 1.8, 1.2, W);
    // Little settled pile of swept grit crumbs on stone tray
    for (let x = 50; x <= 106; x += 3) {
      const h = (x > 64 && x < 92) ? 4 : 2;
      for (let k = 0; k < h; k++) {
        px(x + (k % 2), 106 - k, ((x + k) % 2 === 0) ? W : K);
      }
    }
  }, K, 2);

  // 2. Back ornate iron crossbar linking uprights
  part(base, () => {
    rect(41, 88, 74, 6, (x, y) => y <= 89 ? W : (bayer(x, y) < 0.78 ? K : W));
  }, K, 2);

  // 3. Left & right scrolled wrought-iron side uprights
  function drawScroll(s) {
    const cx = 78;
    part(base, () => {
      const pts = [
        [cx + s * 37, 104],
        [cx + s * 39, 83],
        [cx + s * 41, 60],
        [cx + s * 37, 39],
        [cx + s * 28, 27],
        [cx + s * 18, 29],
        [cx + s * 16, 37],
        [cx + s * 23, 39]
      ];
      thickCurve(pts, 3.2, (t, x, y) => {
        const hi = s < 0 ? (x < 48 || y < 37) : (y < 36 || x < 110);
        return hi ? ((x + y) % 2 === 0 ? W : K) : (bayer(x, y) < 0.78 ? K : W);
      });
      // Outer lower curved flourish volute
      const lower = [
        [cx + s * 41, 88],
        [cx + s * 51, 76],
        [cx + s * 53, 62],
        [cx + s * 48, 55]
      ];
      thickCurve(lower, 2.5, (t, x, y) => y < 68 ? ((x + y) % 2 === 0 ? W : K) : K);
      // Bright metallic ridge highlight along scroll spine
      for (let i = 0; i < 6; i++) {
        line(pts[i][0] - s * 1.4, pts[i][1] - 1.4, pts[i + 1][0] - s * 1.4, pts[i + 1][1] - 1.4, W, 1.5);
      }
      // Small scroll tip knob
      oval(cx + s * 23, 38, 2.5, 2.5, W);
      // Mounting flange bolted to stone
      rect(cx + s * 32 - 5, 101, 16, 7, (x, y) => y <= 102 ? W : (bayer(x, y) < 0.72 ? K : W));
      oval(cx + s * 32 - 1, 104.5, 1.5, 1.5, W);
      oval(cx + s * 32 + 7, 104.5, 1.5, 1.5, W);
    }, K, 2);
  }
  drawScroll(-1);
  drawScroll(1);

  // 4. Forged horizontal scraping blade base
  part(base, () => {
    poly([[34, 56], [122, 56], [120, 74], [36, 74]], (x, y) => {
      if (y <= 58) return W;
      if (y >= 70) return K;
      return bayer(x, y) < (y < 64 ? 0.68 : 0.88) ? K : W;
    });
    // Left & right brass rivets on blade shoulders
    oval(43, 65, 2.6, 2.6, W); px(43, 65, K);
    oval(113, 65, 2.6, 2.6, W); px(113, 65, K);
    // Subtle corner mud guard lips
    rect(38, 53, 3, 3, W);
    rect(115, 53, 3, 3, W);
  }, K, 2);

  const sandSeeds = [
    { x0: 44, d: 0.00, sp: 1.00, vx: -0.9 },
    { x0: 53, d: 0.14, sp: 1.20, vx: -0.4 },
    { x0: 62, d: 0.28, sp: 1.10, vx: 0.7 },
    { x0: 71, d: 0.42, sp: 1.35, vx: 1.1 },
    { x0: 80, d: 0.55, sp: 1.15, vx: 0.5 },
    { x0: 89, d: 0.69, sp: 1.05, vx: -0.7 },
    { x0: 98, d: 0.83, sp: 1.25, vx: 1.4 },
    { x0: 106, d: 0.07, sp: 1.40, vx: 1.8 },
    { x0: 57, d: 0.61, sp: 1.30, vx: 0.2 },
    { x0: 76, d: 0.19, sp: 1.20, vx: -0.2 },
    { x0: 94, d: 0.37, sp: 1.10, vx: 0.9 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const t = f / 36;
    const sweepX = 42 + (Math.sin(t * Math.PI * 2) + 1) * 32;
    main.set(base);
    cur = main;

    // Animated bright sheen sweeping briskly along sharpened blade top
    const gx = Math.round(sweepX);
    for (let k = -8; k <= 8; k++) {
      if (gx + k >= 37 && gx + k <= 119) {
        px(gx + k, 56, W);
        px(gx + k, 57, W);
        px(gx + k, 58, Math.abs(k) < 4 ? W : K);
        px(gx + k, 59, Math.abs(k) < 2 ? W : K);
      }
    }

    // Crisp falling sand/grit particles brushed off blade down onto plinth
    for (const s of sandSeeds) {
      const life = (t * s.sp + s.d) % 1;
      const sx = s.x0 + s.vx * life * 22 + Math.sin(life * 8 + s.d * 10) * 2.5;
      const sy = 58 + life * life * 48;
      if (sy > 106) continue;
      // High-contrast 1-bit speck: white grain with dark ink halo on dark blade/air
      oval(sx, sy, 2.0, 2.0, K);
      oval(sx - 0.3, sy - 0.3, 1.1, 1.1, W);
      if (life < 0.45 && (Math.floor(life * 20) % 2 === 0)) {
        px(sx - 2, sy - 2, W);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_shoe_scraper_iron_mono;
},
function(){
const iced_coffee_jelly_cream_mono = (() => {
  // 珈琲ゼリーと生クリームの杯　12fps・32コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(p, c) {
    let lo = N, hi = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i][1] < lo) lo = p[i][1];
      if (p[i][1] > hi) hi = p[i][1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(target, draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const cx = 78;

  // Cache static footed glass base & back goblet rim
  part(base, () => {
    // Wide oval pedestal foot
    oval(cx, 132, 31, 7.6, (x, y) => bayer(x, y) < 0.72 ? K : W);
    oval(cx, 129, 30, 6.8, (x, y) => bayer(x, y) < 0.24 ? K : W);
    oval(cx - 4.5, 127.5, 21.5, 4.0, (x, y) => bayer(x, y) < 0.08 ? K : W);
    line(cx - 21, 127, cx - 7, 125, W, 2);
    // Tapered stem with glass bulge collar
    poly([[cx - 8.5, 127], [cx + 8.5, 127], [cx + 6.0, 106], [cx - 6.0, 106]], (x, y) => {
      if (x < cx - 2) return W;
      if (x > cx + 2) return bayer(x, y) < 0.68 ? K : W;
      return bayer(x, y) < 0.26 ? K : W;
    });
    oval(cx, 108, 10.6, 4.5, (x, y) => bayer(x, y) < 0.16 ? K : W);
    oval(cx, 110, 10.0, 3.6, (x, y) => bayer(x, y) < 0.56 ? K : W);
    oval(cx - 5.5, 106.5, 2.2, 1.4, W);
  }, K, 2);

  part(base, () => {
    poly([
      [cx - 43, 50],
      [cx + 43, 50],
      [cx + 36, 90],
      [cx + 18.5, 105],
      [cx - 18.5, 105],
      [cx - 36, 90]
    ], (x, y) => {
      if (y > 86) return bayer(x, y) < 0.90 ? K : W;
      if (x < cx - 32) return bayer(x, y) < 0.14 ? K : W;
      if (x > cx + 32) return bayer(x, y) < 0.44 ? K : W;
      return bayer(x, y) < 0.26 ? K : W;
    });
    oval(cx, 49, 43, 12, (x, y) => bayer(x, y) < 0.48 ? K : W);
    oval(cx, 50, 38.5, 9.2, (x, y) => bayer(x, y) < 0.86 ? K : W);
  }, K, 2);

  function jellyCube(qx, qy, s, tilt, glow) {
    const dx = Math.sin(tilt) * 5.0;
    part(main, () => {
      // Base dark obsidian silhouette
      poly([
        [qx - s + dx, qy - s * 0.6],
        [qx + dx, qy - s],
        [qx + s + dx, qy - s * 0.5],
        [qx + s, qy + s * 0.6],
        [qx, qy + s],
        [qx - s, qy + s * 0.5]
      ], K);
      // Top glossy translucent face (stippled dark with bright sheen!)
      poly([
        [qx - s + dx, qy - s * 0.6],
        [qx + dx, qy - s],
        [qx + s + dx, qy - s * 0.5],
        [qx + dx * 0.4, qy - s * 0.1]
      ], (x, y) => bayer(x, y) < (glow ? 0.42 : 0.60) ? K : W);
      // Left backlit face (medium engraved tone)
      poly([
        [qx - s + dx, qy - s * 0.6],
        [qx + dx * 0.4, qy - s * 0.1],
        [qx, qy + s],
        [qx - s, qy + s * 0.5]
      ], (x, y) => {
        if ((((x + y) % 3) === 0) || bayer(x, y) < 0.72) return K;
        return W;
      });
      // Right deep obsidian face (solid ink with tiny glass reflection speck)
      poly([
        [qx + dx * 0.4, qy - s * 0.1],
        [qx + s + dx, qy - s * 0.5],
        [qx + s, qy + s * 0.6],
        [qx, qy + s]
      ], (x, y) => bayer(x, y) < 0.94 ? K : W);
      // Crisp specular white jelly edge highlight L-ridge for clear cube separation
      line(qx - s * 0.62 + dx, qy - s * 0.56, qx + dx * 0.15, qy - s * 0.80, W, 2);
      line(qx - s * 0.62 + dx, qy - s * 0.56, qx - s * 0.56 + dx * 0.4, qy + s * 0.05, W, 1);
      line(qx + dx * 0.4, qy - s * 0.1, qx, qy + s * 0.85, W, 1);
      if (glow) {
        oval(qx - s * 0.22 + dx, qy - s * 0.48, 2.0, 1.5, W);
        px(qx + dx * 0.2, qy - s * 0.35, W);
      }
      oval(qx - s * 0.48 + dx * 0.6, qy + s * 0.1, 1.4, 1.1, W);
    }, K, 2);
  }

  function star(sx, sy, r) {
    if (r < 2) return;
    part(main, () => {
      for (let i = -r; i <= r; i++) {
        px(sx + i, sy, W);
        px(sx, sy + i, W);
      }
      const k = Math.floor(r / 3);
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) px(sx + dx, sy + dy, W);
      }
    }, K, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = f / 32 * Math.PI * 2;
    const j1 = Math.sin(ph) * 0.11 + Math.sin(ph * 3) * 0.04;
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const sx = 1 + Math.sin(ph * 2) * 0.025;
    main.set(base);

    // Glossy dark espresso jelly cubes jiggling inside bowl
    jellyCube(cx - 15, 89, 13.0 * sx, j1 * 0.6, true);
    jellyCube(cx + 14, 89, 12.8 * sx, j1 * 0.5, true);
    jellyCube(cx, 81 + bob * 0.5, 13.4 * sx, j1 * 0.85, (f % 16) < 8);
    jellyCube(cx - 19, 69 + bob, 13.0 * sx, j1 * 1.15, (f % 16) >= 6 && (f % 16) <= 13);
    jellyCube(cx + 17.5, 68 + bob, 13.2 * sx, j1 * 1.05, false);
    jellyCube(cx - 1, 62 + bob, 13.8 * sx, j1 * 1.35, true);

    // Rich pure-white whipped heavy cream draped thickly with scalloped drips
    part(main, () => {
      const sway = Math.sin(ph) * 2.5;
      // Wide scalloped cream cap (soft airy shadow stipple underneath)
      oval(cx + sway * 0.25, 50 + bob * 0.5, 36 * sx, 14.5, (x, y) => bayer(x, y) < 0.14 ? K : W);
      oval(cx - 2.8 + sway * 0.3, 47 + bob * 0.5, 32 * sx, 12.5, W);
      // Glossy dripping cream tongues sliding smoothly over dark jelly
      const drips = [
        { x: cx - 24, len: 14.5 + Math.sin(ph) * 2.0, w: 7.4 },
        { x: cx - 9, len: 22.8 + Math.sin(ph + 1.0) * 2.5, w: 8.2 },
        { x: cx + 7.5, len: 17.2 + Math.sin(ph + 2.0) * 2.1, w: 7.8 },
        { x: cx + 23, len: 12.8 + Math.sin(ph + 2.8) * 1.8, w: 7.0 }
      ];
      for (const d of drips) {
        const dx = d.x + sway * 0.5;
        poly([
          [dx - d.w, 50 + bob * 0.5],
          [dx + d.w, 50 + bob * 0.5],
          [dx + d.w * 0.8, 50 + d.len + bob],
          [dx - d.w * 0.8, 50 + d.len + bob]
        ], (x, y) => x > dx + d.w * 0.32 ? (bayer(x, y) < 0.22 ? K : W) : W);
        oval(dx, 50 + d.len + bob, d.w * 0.88, 5.8, (x, y) => (y > 50 + d.len + bob + 2.0 && bayer(x, y) < 0.24) ? K : W);
      }
      // Swirled cream crown peak
      oval(cx + sway * 0.5, 37 + bob * 0.5, 21.5, 11.5, (x, y) => (y > 41 + bob * 0.5 && bayer(x, y) < 0.16) ? K : W);
      oval(cx - 2.0 + sway * 0.5, 34.5 + bob * 0.5, 18.5, 10.0, W);
      // Curled cream tip
      oval(cx + 1.0 + sway * 0.7, 26 + bob * 0.5, 7.6, 5.4, W);
      // Delicate contour crease lines defining soft cream folds
      line(cx - 18 + sway * 0.3, 41 + bob * 0.5, cx - 2 + sway * 0.5, 44 + bob * 0.5, K, 1);
      line(cx - 11 + sway * 0.5, 33 + bob * 0.5, cx + 6 + sway * 0.5, 35 + bob * 0.5, K, 1);
      // Roasted dark coffee bean garnish nested in cream
      const bx = cx + 10.5 + sway * 0.5, by = 35.5 + bob * 0.5;
      oval(bx, by, 6.2, 4.4, K);
      line(bx - 3.5, by, bx + 3.5, by + 0.5, W, 1);
      oval(bx - 2.2, by - 1.6, 1.4, 0.9, W);
    }, K, 2);

    // Front transparent glass rim & crisp specular glass streaks
    cur = main;
    for (let x = cx - 42; x <= cx + 42; x++) {
      const u = (x - cx) / 42;
      const y = Math.round(49.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 11.5);
      px(x, y - 1, K);
      px(x, y, W);
      px(x, y + 1, W);
      px(x, y + 2, K);
    }
    line(cx - 35, 60, cx - 30, 88, W, 3);
    line(cx - 35, 60, cx - 30, 88, K, 1);
    line(cx - 24, 94, cx - 16, 100, W, 2);
    line(cx + 35, 60, cx + 30, 88, W, 2);

    // Two delicate cafe sparkles
    const r1 = f >= 4 && f <= 13 ? Math.round((1 - Math.abs(f - 8.5) / 4.5) * 9) : 0;
    const r2 = f >= 18 && f <= 26 ? Math.round((1 - Math.abs(f - 22) / 4) * 7) : 0;
    star(29, 46, r1);
    star(127, 78, r2);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_coffee_jelly_cream_mono;
},
function(){
const floating_duck_coop_hut_mono = (() => {
  // 池に浮かぶ三角屋根のアヒル小屋　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function poly(p, c) {
    let lo = N, hi = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i][1] < lo) lo = p[i][1];
      if (p[i][1] > hi) hi = p[i][1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 3.0);
    const sway = Math.round(Math.cos(ph) * 1.3);
    main.fill(0);

    // 1. Pond water oval beneath raft with woodcut wave hatching & expanding foam rings
    part(() => {
      oval(78, 117, 61, 21.0, (x, y) => {
        const dy = (y - 117) / 21;
        if ((y % 4 === 0) && bayer(x, y) < 0.72) return K;
        return bayer(x, y) < (0.48 + dy * 0.25) ? K : W;
      });
      oval(76, 113, 52, 15.5, (x, y) => (y % 4 === 0) ? K : (bayer(x, y) < 0.34 ? K : W));

      // Two staggered concentric elliptical white foam ripples
      for (let ring = 0; ring < 2; ring++) {
        const life = ((f / 48) + ring * 0.5) % 1;
        const rx = 32 + life * 26;
        const ry = 9.5 + life * 9.5;
        const steps = 68;
        for (let i = 0; i < steps; i++) {
          if (life > 0.65 && (i % 5 === 0)) continue;
          const a = i / steps * Math.PI * 2;
          const x = 78 + Math.cos(a) * rx;
          const y = 115 + Math.sin(a) * ry;
          oval(x, y, life < 0.4 ? 1.4 : 1.0, life < 0.4 ? 1.1 : 0.8, W);
        }
      }
      // Subtle sparkling water glints
      const gp = Math.floor(f / 8) % 3;
      line(34 + gp * 2, 121, 42 + gp * 2, 121, W, 2);
      line(108 - gp * 2, 124, 116 - gp * 2, 124, W, 2);
    }, K, 2);

    const ry = 100 + bob;
    const hx = 78 + sway;

    // 2. Lashed timber log raft resting on water
    part(() => {
      poly([[hx - 44, ry + 2], [hx + 42, ry + 2], [hx + 51, ry + 14], [hx - 51, ry + 14]], (x, y) => {
        if (y <= ry + 4) return W;
        if (Math.abs((x - hx) % 16) < 2) return K;
        return bayer(x, y) < 0.24 ? K : W;
      });
      // Round log ends along front edge
      for (let i = -3; i <= 3; i++) {
        const lx = hx + i * 14;
        oval(lx, ry + 15, 7.0, 5.8, K);
        oval(lx, ry + 14, 5.4, 4.4, (x, y) => bayer(x, y) < 0.30 ? K : W);
        oval(lx - 0.8, ry + 13, 3.0, 2.2, W);
        px(lx, ry + 14.5, K);
      }
      // Hemp rope lashings securing outer logs
      for (const ro of [-35, 30]) {
        rect(hx + ro, ry + 2, 5, 14, (x, y) => (y % 3 === 0) ? K : W);
        line(hx + ro, ry + 2, hx + ro, ry + 15, K, 1);
        line(hx + ro + 4, ry + 2, hx + ro + 4, ry + 15, K, 1);
      }
      // Duck boarding ramp dipping toward water
      poly([[hx - 25, ry + 12], [hx - 7, ry + 12], [hx - 12, ry + 26], [hx - 32, ry + 26]], (x, y) => {
        return bayer(x, y) < 0.22 ? K : W;
      });
      line(hx - 25, ry + 13, hx - 32, ry + 26, W, 2);
      line(hx - 9, ry + 16, hx - 28, ry + 16, K, 2);
      line(hx - 11, ry + 21, hx - 30, ry + 21, K, 2);
    }, K, 2);

    // 3. Cozy blue-painted wooden plank coop walls
    part(() => {
      // Front sunlit gable face (light horizontal/vertical planks)
      poly([[hx - 30, ry + 4], [hx - 30, ry - 35], [hx - 5, ry - 62], [hx + 21, ry - 35], [hx + 21, ry + 4]], (x, y) => {
        if (Math.abs((x - hx) % 9) < 1) return K;
        return bayer(x, y) < (y < ry - 26 ? 0.10 : 0.20) ? K : W;
      });
      // Right shaded side wall (dense cross-hatched plank shading!)
      poly([[hx + 21, ry + 4], [hx + 21, ry - 35], [hx + 42, ry - 39], [hx + 42, ry + 2]], (x, y) => {
        if (Math.abs((y - ry) % 9) < 1) return K;
        if (((x + y) % 4 === 0) || bayer(x, y) < 0.56) return K;
        return W;
      });
      // Crisp white corner trim posts & baseboard
      rect(hx - 30, ry - 35, 5, 39, W);
      line(hx - 25, ry - 35, hx - 25, ry + 4, K, 1);
      rect(hx + 16, ry - 35, 5, 39, (x, y) => bayer(x, y) < 0.10 ? K : W);
      line(hx + 16, ry - 35, hx + 16, ry + 4, K, 1);
      rect(hx + 37, ry - 38, 5, 40, (x, y) => bayer(x, y) < 0.35 ? K : W);
      rect(hx - 30, ry, 51, 4, W);
      line(hx - 30, ry, hx + 21, ry, K, 1);
      // Dark arched duck entrance doorway with crisp white frame
      poly([[hx - 18, ry + 4], [hx - 18, ry - 15], [hx - 10, ry - 23], [hx + 3, ry - 23], [hx + 11, ry - 15], [hx + 11, ry + 4]], W);
      poly([[hx - 15, ry + 4], [hx - 15, ry - 14], [hx - 9, ry - 20], [hx + 2, ry - 20], [hx + 8, ry - 14], [hx + 8, ry + 4]], (x, y) => bayer(x, y) < 0.92 ? K : W);
      // Cozy bright round porthole opening on shaded right wall
      oval(hx + 30, ry - 16, 7.0, 7.0, W);
      oval(hx + 30, ry - 16, 4.8, 4.8, K);
      oval(hx + 29, ry - 17, 2.8, 2.8, W);
      // Small gable louver vent circle
      oval(hx - 5, ry - 41, 5.5, 5.5, W);
      oval(hx - 5, ry - 41, 3.6, 3.6, K);
      line(hx - 8, ry - 41, hx - 2, ry - 41, W, 1);
    }, K, 2);

    // 4. Steep red gabled shingle roof (classic engraved woodcut scalloped roof!)
    part(() => {
      // Shaded right roof slope with crisp shingle tile rows
      poly([[hx - 5, ry - 69], [hx + 28, ry - 69], [hx + 51, ry - 30], [hx + 23, ry - 30]], (x, y) => {
        const dy = y - (ry - 69);
        const row = Math.floor(dy / 8);
        const rowEdge = (dy % 8) < 2;
        const seam = ((x + row * 7) % 11) < 2;
        if (rowEdge || seam) return K;
        return bayer(x, y) < (row % 2 === 0 ? 0.36 : 0.56) ? K : W;
      });
      // Sunlit front gable eave fascia board (clean white with crisp outer edge)
      poly([[hx - 39, ry - 28], [hx - 5, ry - 69], [hx + 30, ry - 28], [hx + 23, ry - 28], [hx - 5, ry - 60], [hx - 32, ry - 28]], (x, y) => {
        return x < hx - 4 ? W : (bayer(x, y) < 0.16 ? K : W);
      });
      line(hx - 36, ry - 29, hx - 5, ry - 66, W, 2);
      // Ridge cap beam along top peak
      poly([[hx - 7, ry - 72], [hx + 28, ry - 72], [hx + 30, ry - 67], [hx - 5, ry - 67]], (x, y) => y <= ry - 70 ? W : (bayer(x, y) < 0.48 ? K : W));
      // Little finial ornament atop gable peak
      rect(hx - 7, ry - 79, 4, 9, W);
      oval(hx - 5, ry - 79.5, 3.6, 2.8, W);
      px(hx - 5, ry - 79.5, K);
    }, K, 2);

    // Crisp water splash flecks where raft meets pond
    cur = main;
    if ((f % 16) < 8) {
      oval(hx - 34, ry + 26, 2.0, 1.4, W);
      oval(hx - 9, ry + 26, 2.0, 1.4, W);
    }
    oval(hx + 48, ry + 16, 1.8, 1.4, W);
    oval(hx - 48, ry + 16, 1.8, 1.4, W);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_duck_coop_hut_mono;
},
function(){
const chalk_pastel_grater_mono = (() => {
  // パステルを粉にする小さな削り網　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(p, c) {
    let lo = N, hi = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i][1] < lo) lo = p[i][1];
      if (p[i][1] > hi) hi = p[i][1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(target, draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static red wooden grater tray & woven silver wire mesh
  part(base, () => {
    // Underside front thickness wall (dark cross-hatched lacquered wood)
    poly([[21, 64], [134, 64], [136, 83], [23, 83]], (x, y) => {
      if (y >= 78) return K;
      if ((((x + y) % 4) === 0) || bayer(x, y) < 0.62) return K;
      return W;
    });
    // Top bevel wood frame surface (medium-dark diagonal hatching with crisp white rims!)
    poly([[34, 37], [122, 37], [136, 64], [21, 64]], (x, y) => {
      if (y <= 40 || y >= 61) return W;
      return (((x - y) % 5 + 5) % 5 === 0 || bayer(x, y) < 0.36) ? K : W;
    });
    // Mortise corner joint grooves
    line(39, 37, 30, 64, K, 2);
    line(117, 37, 126, 64, K, 2);
    line(23, 66, 28, 81, K, 2);
    line(132, 66, 127, 81, K, 2);
    // Crisp top bevel highlights
    line(35, 38, 120, 38, W, 2);
    line(24, 64, 132, 64, W, 2);
  }, K, 2);

  // Recessed woven wire grating mesh screen inside the frame
  part(base, () => {
    poly([[44, 42], [112, 42], [122, 60], [34, 60]], (x, y) => {
      if (y <= 43) return K;
      const wx = ((x + y) % 6) < 2;
      const wy = ((x - y + 120) % 6) < 2;
      if (wx && wy) return W;
      if (wx || wy) return (x < 78 ? (bayer(x, y) < 0.35 ? K : W) : (bayer(x, y) < 0.65 ? K : W));
      return K;
    });
  }, K, 2);

  const flakes = [
    { ox: -23, ph: 0.00, sp: 1.00, r: 3.1 },
    { ox: -14, ph: 0.25, sp: 1.25, r: 2.3 },
    { ox: -7, ph: 0.48, sp: 1.10, r: 3.5 },
    { ox: 2, ph: 0.12, sp: 1.35, r: 2.5 },
    { ox: 9, ph: 0.65, sp: 1.15, r: 3.4 },
    { ox: 16, ph: 0.38, sp: 1.00, r: 2.3 },
    { ox: 23, ph: 0.81, sp: 1.20, r: 3.0 },
    { ox: -2, ph: 0.72, sp: 1.40, r: 2.1 },
    { ox: 5, ph: 0.91, sp: 1.05, r: 2.7 },
    { ox: -18, ph: 0.56, sp: 1.30, r: 2.5 },
    { ox: 14, ph: 0.04, sp: 1.25, r: 2.1 },
    { ox: 0, ph: 0.32, sp: 1.15, r: 2.9 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const slide = Math.sin(ph) * 14.5;
    main.fill(0);

    // 1. Falling pale chalk powder mound & delicate drifting dust specks beneath mesh
    part(main, () => {
      const puffW = 32 + Math.sin(ph * 2) * 3.5;
      oval(78, 127, puffW, 8.8, (x, y) => bayer(x, y) < 0.24 ? K : W);
      oval(76, 124.5, puffW - 5.5, 6.8, (x, y) => bayer(x, y) < 0.09 ? K : W);
      oval(74, 123, puffW - 14.0, 4.5, W);
      oval(78 - puffW - 4, 130, 1.5, 1.5, W);
      oval(78 + puffW + 3, 130, 1.5, 1.5, W);

      for (const fl of flakes) {
        const life = (t * fl.sp + fl.ph) % 1;
        const fx = 78 + fl.ox + Math.sin(life * 7 + fl.ph * 8) * 4.0 + slide * (1 - life) * 0.25;
        const fy = 83 + life * 42;
        if (fl.r >= 3.1 && life < 0.55) {
          oval(fx, fy, 1.9, 1.7, W);
          px(fx + 2, fy + 2, W);
        } else {
          px(fx, fy, W);
          px(fx + 1, fy, W);
          px(fx, fy + 1, W);
        }
      }
    }, K, 1);

    // Overlay static frame & wire mesh cleanly above powder top edge
    for (let i = 0; i < base.length; i++) {
      if (base[i]) main[i] = base[i];
    }

    // Chalk smear streak along wire mesh where pastel rubs
    cur = main;
    const sx0 = Math.round(60 + Math.min(0, slide));
    const sx1 = Math.round(96 + Math.max(0, slide));
    for (let y = 46; y <= 56; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if ((x + y) % 2 === 0 && x > 40 && x < 116) main[y * N + x] = W;
      }
    }

    // 2. Chunky rounded chalk pastel stick with crisp paper sleeve rubbing back-and-forth
    part(main, () => {
      const bx = 78 + slide;
      const by = 48;
      const dx = 41, dy = -25;
      const len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len;
      const nx = -uy, ny = ux;

      for (let s = 0; s <= len; s += 0.8) {
        const cx = bx - 11 + ux * s;
        const cy = by + 5 + uy * s;
        const isSleeve = s > 17 && s < 35;
        const r = isSleeve ? 10.0 : 9.4;
        for (let v = -r; v <= r; v += 0.8) {
          const x = Math.round(cx + nx * v);
          const y = Math.round(cy + ny * v);
          let col;
          if (isSleeve) {
            if (Math.abs(s - 17.8) < 1.3 || Math.abs(s - 34.2) < 1.3 || Math.abs(s - 25.8) < 0.8) col = K;
            else if (v < -2.2) col = W;
            else if (v < 2.8) col = bayer(x, y) < 0.22 ? K : W;
            else col = bayer(x, y) < 0.58 ? K : W;
          } else {
            if (v < -4.2) col = bayer(x, y) < 0.08 ? K : W;
            else if (v < 0.5) col = bayer(x, y) < 0.22 ? K : W;
            else if (v < 4.8) col = bayer(x, y) < 0.44 ? K : W;
            else col = bayer(x, y) < 0.72 ? K : W;
          }
          px(x, y, col);
        }
      }
      // Flat worn bottom contact tip touching mesh
      oval(bx - 11, by + 5, 8.2, 5.0, (x, y) => bayer(x, y) < 0.25 ? K : W);
      oval(bx - 12, by + 4.4, 5.6, 3.2, W);
      // Round top butt end
      oval(bx + 30, by - 20, 7.8, 9.2, (x, y) => bayer(x, y) < 0.20 ? K : W);
      oval(bx + 29, by - 21, 5.2, 6.4, W);
      // Chalk crumbs popping at contact edge
      oval(bx - 18, by + 7, 1.8, 1.5, W);
      oval(bx - 5, by + 9, 1.6, 1.4, W);
    }, K, 2);

    // 3. Crisp motion swoosh ticks showing lively rubbing movement
    const dir = Math.cos(ph);
    if (Math.abs(dir) > 0.35) {
      const mx = dir > 0 ? 41 : 115;
      const my = 27;
      part(main, () => {
        line(mx, my, mx + (dir > 0 ? -7 : 7), my + 2, W, 2);
        line(mx + (dir > 0 ? -2 : 2), my + 6, mx + (dir > 0 ? -9 : 9), my + 6, W, 2);
      }, K, 1);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chalk_pastel_grater_mono;
},
function(){
const seaweed_harvester_fisher_mono = (() => {
  // 熊手で海藻を集める海辺の漁師　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function poly(p, c) {
    let lo = N, hi = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i][1] < lo) lo = p[i][1];
      if (p[i][1] > hi) hi = p[i][1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(target, draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static shallow tide puddle base & planted sea boots
  part(base, () => {
    oval(76, 128, 52, 9.8, (x, y) => (y % 4 === 0 || bayer(x, y) < 0.38) ? K : W);
    oval(73, 126, 46, 6.8, (x, y) => bayer(x, y) < 0.18 ? K : W);
    line(41, 129, 57, 129, W, 2);
    line(96, 127, 115, 127, W, 2);
  }, K, 2);

  part(base, () => {
    // Left back dark sea boot
    poly([[34, 106], [51, 106], [51, 127], [30, 127], [30, 120], [34, 118]], (x, y) => bayer(x, y) < 0.80 ? K : W);
    rect(34, 106, 17, 4.5, (x, y) => bayer(x, y) < 0.28 ? K : W);
    rect(30, 124, 21, 4.5, K);
    // Right front dark sea boot with glossy highlight stripe
    poly([[53, 106], [69, 106], [71, 127], [51, 127]], (x, y) => {
      if (y <= 109) return W;
      if (x < 57) return bayer(x, y) < 0.35 ? K : W;
      return bayer(x, y) < 0.82 ? K : W;
    });
    oval(70, 123, 7.0, 5.0, (x, y) => bayer(x, y) < 0.72 ? K : W);
    oval(69.5, 120.5, 3.0, 1.8, W);
    rect(51, 125, 25, 3.5, K);
  }, K, 2);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f / 36 * Math.PI * 2;
    const pull = Math.sin(ph);
    const lean = Math.round(pull * -5.0);
    const bob = Math.round(Math.abs(pull) * 2.5);
    const blink = f >= 27 && f <= 29;
    const fx = 53 + lean;
    const fy = 76 + bob;
    main.set(base);

    // 1. Bright raincoat torso (clean white with crisp woodcut right-side shadow hatching)
    part(main, () => {
      poly([[fx - 18, fy], [fx + 16, fy], [fx + 23, fy + 32], [fx - 23, fy + 32]], (x, y) => {
        if (x > fx + 12) return ((((x + y) % 4) === 0) || bayer(x, y) < 0.44) ? K : W;
        if (x > fx + 2) return bayer(x, y) < 0.14 ? K : W;
        return bayer(x, y) < 0.04 ? K : W;
      });
      // Storm placket & snap buttons
      line(fx + 5, fy + 2, fx + 7, fy + 32, K, 2);
      for (const by of [fy + 9, fy + 18, fy + 27]) {
        oval(fx + 2, by, 1.8, 1.8, K);
      }
      // Pocket flap
      rect(fx - 16, fy + 18, 12, 5, (x, y) => y <= fy + 19 ? W : (bayer(x, y) < 0.25 ? K : W));
      line(fx - 16, fy + 18, fx - 5, fy + 18, K, 1);
      line(fx - 16, fy + 23, fx - 5, fy + 23, K, 1);
      // Hem ridge
      line(fx - 21, fy + 30, fx + 21, fy + 30, K, 2);
    }, K, 2);

    const rPull = pull * -8.0;
    const h0x = fx - 5, h0y = fy + 11;
    const h1x = 115 + rPull, h1y = 101 + bob * 0.5;
    const hx = fx + 2, hy = fy - 25;

    // 2. Cheerful smiling fisher head
    part(main, () => {
      // Hair peeking beneath hat
      oval(hx - 10, hy + 5, 10.5, 10.5, (x, y) => bayer(x, y) < 0.85 ? K : W);
      oval(hx + 8, hy + 2, 8.0, 9.0, (x, y) => bayer(x, y) < 0.72 ? K : W);
      // Face (clean crisp paper white with delicate chin shading)
      oval(hx, hy + 2, 19.0, 17.5, (x, y) => (y > hy + 14 && bayer(x, y) < 0.18) ? K : W);
      // Cute cheeks (delicate stipple dot cluster)
      oval(hx - 8, hy + 7.5, 4.0, 2.6, (x, y) => ((x + y) % 2 === 0) ? K : W);
      oval(hx + 12, hy + 7.5, 3.6, 2.4, (x, y) => ((x + y) % 2 === 0) ? K : W);
      // Eyes (with smooth blink)
      if (blink) {
        line(hx - 7, hy + 1, hx - 2, hy + 1, K, 2);
        line(hx + 7, hy + 1, hx + 12, hy + 1, K, 2);
      } else {
        oval(hx - 4, hy + 0.5, 2.8, 3.6, K); px(hx - 4.8, hy - 1.2, W);
        oval(hx + 9, hy + 0.5, 2.8, 3.6, K); px(hx + 8.2, hy - 1.2, W);
      }
      // Happy wide grin
      line(hx + 0, hy + 10.5, hx + 7, hy + 10.5, K, 2);
      line(hx + 1, hy + 12, hx + 6, hy + 12, K, 1);
    }, K, 2);

    // 3. Classic wide-brimmed sou'wester rain hat
    part(main, () => {
      poly([[hx - 30, hy - 5], [hx - 16, hy - 23], [hx + 21, hy - 18], [hx + 28, hy - 7], [hx + 9, hy - 2], [hx - 16, hy - 2]], (x, y) => {
        if (y < hy - 16) return W;
        if (x > hx + 12) return bayer(x, y) < 0.36 ? K : W;
        return bayer(x, y) < 0.12 ? K : W;
      });
      oval(hx - 1, hy - 18.5, 19.5, 14.0, (x, y) => (x > hx + 8 && bayer(x, y) < 0.30) ? K : (bayer(x, y) < 0.08 ? K : W));
      oval(hx - 5, hy - 21.5, 13.5, 8.5, W);
      // Hat band crease & brim highlight
      line(hx - 18, hy - 11.5, hx + 18, hy - 11.5, K, 2);
      line(hx - 25, hy - 5, hx + 23, hy - 7, W, 2);
      // Neck chin strap cord
      line(hx - 11, hy + 16, hx - 5, hy + 23, K, 2);
      line(hx + 11, hy + 16, hx + 5, hy + 23, K, 2);
    }, K, 2);

    // 4. Long diagonal wooden-handled seaweed rake & curved iron prongs
    part(main, () => {
      line(h0x - 14, h0y - 7, h1x, h1y, K, 7);
      line(h0x - 14, h0y - 8, h1x, h1y - 1, W, 2.8);
      // Cross iron rake bar & tines
      oval(h1x, h1y, 5.0, 5.0, (x, y) => bayer(x, y) < 0.72 ? K : W);
      line(h1x - 5, h1y - 9, h1x + 12, h1y + 2, K, 5);
      line(h1x - 5, h1y - 10, h1x + 11, h1y + 1, W, 1);
      for (let i = 0; i < 4; i++) {
        const tx = h1x - 4 + i * 5.0;
        const ty = h1y - 7 + i * 3.2;
        line(tx, ty, tx - 2.5, ty + 18, K, 3);
        px(tx - 1, ty + 4, W);
      }
    }, K, 2);

    // 5. Foreground sleeve & hands gripping shaft
    part(main, () => {
      line(fx + 7, fy + 5, fx + 16 + rPull * 0.2, fy + 14, W, 9);
      line(fx - 9, fy + 7, fx - 2 + rPull * 0.2, fy + 14, W, 7);
      oval(fx + 16 + rPull * 0.2, fy + 14, 5.5, 5.0, W);
      oval(fx - 5 + rPull * 0.2, fy + 11.5, 5.5, 5.0, W);
    }, K, 2);

    // 6. Lush waving dark-and-stippled kelp/seaweed ribbons draped over rake
    part(main, () => {
      const wave = Math.sin(ph - 0.6) * 4.5;
      const kx = h1x + 2, ky = h1y + 2;
      const strands = [
        { ox: -11, oy: 2, len: 14, dir: -0.4 },
        { ox: -2, oy: 0, len: 16, dir: 0.2 },
        { ox: 7, oy: 2, len: 15, dir: 0.9 },
        { ox: 14, oy: 7, len: 11, dir: 1.5 }
      ];
      for (let s = 0; s < strands.length; s++) {
        const st = strands[s];
        for (let k = 0; k < st.len; k++) {
          const sx = kx + st.ox + k * st.dir + Math.sin(ph - k * 0.55 + s * 1.1) * 4.0;
          const sy = ky + st.oy + k * 2.1;
          if (sx > 136 || sy > 134) continue;
          const rw = (k < 2 || k > st.len - 3) ? 3.2 : 4.4;
          oval(sx, sy, rw, 3.0, (x, y) => {
            const d = k < 4 ? 0.50 : (k < 9 ? 0.72 : 0.88);
            return bayer(x, y) < d ? K : W;
          });
          if (k % 2 === 1) oval(sx - 1.2, sy - 0.9, 1.8, 1.1, W);
        }
      }
      // Small glossy draped kelp loop hanging over shaft
      line(kx - 9, ky - 4, kx - 13 + wave * 0.3, ky + 13, K, 4);
      line(kx - 8, ky - 4, kx - 11 + wave * 0.3, ky + 11, W, 1);
    }, K, 2);

    // 7. Crisp sea droplets flicking off freshly pulled kelp
    const dLife = (f % 18) / 18;
    const dx1 = h1x + 11 + dLife * 12;
    const dy1 = h1y - 4 - Math.sin(dLife * Math.PI) * 11;
    if (dx1 < 140 && dy1 > 18) {
      part(main, () => {
        oval(dx1, dy1, 2.5, 2.5, W);
        oval(dx1 - 4.5, dy1 + 7, 1.8, 1.8, W);
      }, K, 1);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return seaweed_harvester_fisher_mono;
},
function(){
const old_bookbindery_loft_mono = (() => {
  // 高い書棚が連なる古い製本工房　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  // Chamfered woodcut vignette frame: 14..141 -> 128x128 (82.1% occ, 14px margin all sides!)
  const X0 = 14, Y0 = 14, X1 = 141, Y1 = 141;
  function inside(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const dx = Math.max(X0 + 7 - x, 0, x - (X1 - 7));
    const dy = Math.max(Y0 + 7 - y, 0, y - (Y1 - 7));
    return dx + dy <= 9;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!inside(x, y)) return;
    base[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const xx = Math.round(x + i), yy = Math.round(y + j);
      if (!inside(xx, yy)) continue;
      base[yy * N + xx] = typeof c === "function" ? c(xx, yy) : c;
    }
  }

  // 1. Loft timber rafters ceiling & sunlit plaster wall
  for (let y = Y0; y <= 101; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!inside(x, y)) continue;
      if (y <= 25) {
        const beam = (x % 20) < 5;
        base[y * N + x] = beam ? K : (bayer(x, y) < (y < 20 ? 0.68 : 0.44) ? K : W);
      } else {
        // Warm stippled plaster wall brightening toward right arched casement
        const d = x > 92 ? 0.08 : (x > 74 ? 0.24 : 0.44);
        base[y * N + x] = bayer(x, y) < d ? K : W;
      }
    }
  }

  // 2. Perspective wooden plank floor
  for (let y = 102; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!inside(x, y)) continue;
      const py = y - 102;
      const seam = (py % 9 === 0) || (((x + Math.floor(py / 9) * 25) % 32) === 0);
      const d = py < 10 ? 0.34 : (py < 24 ? 0.28 : 0.42);
      base[y * N + x] = seam ? K : (bayer(x, y) < d ? K : W);
    }
  }

  // 3. Tall floor-to-ceiling antique wooden bookcase (left wall)
  rect(19, 23, 66, 82, (x, y) => bayer(x, y) < 0.72 ? K : W);
  rect(19, 23, 66, 4, (x, y) => y <= 24 ? W : K); // crown molding
  for (const dx of [19, 41, 63, 82]) rect(dx, 27, 4, 78, (x, y) => x === dx ? W : (bayer(x, y) < 0.52 ? K : W));
  // 5 crowded shelves packed with engraved varied-height leather volumes
  const shelfYs = [27, 43, 59, 75, 91];
  for (let si = 0; si < shelfYs.length; si++) {
    const sy = shelfYs[si];
    rect(19, sy + 12, 66, 4, (x, y) => y === sy + 12 ? W : K);
    for (const bx0 of [23, 45, 67]) {
      const bw = bx0 === 67 ? 15 : 18;
      let cx = bx0;
      let k = si * 7 + bx0;
      while (cx < bx0 + bw) {
        const w = (k % 3 === 0) ? 5 : 3;
        const h = 9 + (k % 3);
        if (cx + w > bx0 + bw) break;
        const mode = k % 4;
        rect(cx, sy + 12 - h, w, h, (x, y) => {
          if (x === cx + w - 1) return K; // dark gap between books
          if (mode === 0) return (y === sy + 12 - h + 2) ? W : K;
          if (mode === 1) return bayer(x, y) < 0.46 ? K : W;
          if (mode === 2) return (y % 3 === 0) ? K : W;
          return (x === cx) ? W : (bayer(x, y) < 0.25 ? K : W);
        });
        cx += w;
        k += 3;
      }
    }
  }

  // Rolling brass-rail wooden library ladder leaning across shelves
  rect(21, 32, 66, 2, W);
  rect(21, 34, 66, 1, K);
  rect(35, 32, 3, 73, (x, y) => x === 35 ? W : K);
  rect(44, 32, 3, 73, (x, y) => x === 44 ? W : K);
  for (let ry = 39; ry <= 99; ry += 11) {
    rect(37, ry, 8, 2, W);
    rect(37, ry + 2, 8, 1, K);
  }

  // 4. Tall sunlit arched mullioned loft casement opening (right wall) with crisp dark frame
  for (let y = 27; y <= 78; y++) {
    for (let x = 91; x <= 134; x++) {
      const dxOut = (x - 112.5) / 21.5;
      const dyOut = (y - 48) / 21.5;
      const inOuter = y >= 48 || (dxOut * dxOut + dyOut * dyOut <= 1.0);
      if (!inOuter) continue;
      const dxIn = (x - 112.5) / 18.2;
      const dyIn = (y - 48) / 18.2;
      const inGlass = y >= 48 && x >= 94 && x <= 131 || (y < 48 && dxIn * dxIn + dyIn * dyIn <= 1.0);
      if (!inGlass) {
        base[y * N + x] = K;
        continue;
      }
      const mullion = (Math.abs(x - 112.5) < 1.8) || (y >= 49 && y <= 51) || (y >= 63 && y <= 65);
      base[y * N + x] = mullion ? K : (y < 60 ? W : (bayer(x, y) < 0.08 ? K : W));
    }
  }
  // Wooden casement sill ledge
  rect(89, 78, 48, 5, (x, y) => y <= 79 ? W : (bayer(x, y) < 0.65 ? K : W));

  // 5. Cozy sunlit bookbindery workbench beneath casement
  // Legs
  rect(78, 94, 5, 25, (x, y) => bayer(x, y) < 0.72 ? K : W);
  rect(126, 94, 5, 25, K);
  rect(69, 101, 5, 25, (x, y) => bayer(x, y) < 0.56 ? K : W);
  rect(117, 101, 5, 25, (x, y) => bayer(x, y) < 0.66 ? K : W);
  // Thick wooden tabletop
  rect(64, 89, 70, 12, (x, y) => {
    if (y <= 92) return W;
    if (y >= 98) return K;
    return (((x + y) % 4 === 0) || bayer(x, y) < 0.36) ? K : W;
  });
  // Open folio book on workbench
  rect(73, 84, 21, 7, K);
  rect(75, 84, 17, 5, W);
  rect(83, 84, 2, 6, K);
  // Brass bookbinding press screw on right of desk
  rect(110, 84, 16, 7, (x, y) => bayer(x, y) < 0.44 ? K : W);
  rect(110, 75, 16, 5, (x, y) => y <= 76 ? W : (bayer(x, y) < 0.40 ? K : W));
  rect(112, 80, 2, 4, K);
  rect(122, 80, 2, 4, K);
  rect(117, 68, 2, 7, W);
  rect(112, 68, 12, 2, K);
  // Rolled parchment scroll & small glue pot
  rect(98, 84, 10, 5, (x, y) => y <= 85 ? W : (bayer(x, y) < 0.25 ? K : W));
  rect(98, 77, 5, 7, (x, y) => x === 98 ? W : (bayer(x, y) < 0.72 ? K : W));

  // Small wooden workshop stool in front of desk
  rect(87, 112, 19, 5, (x, y) => y <= 113 ? W : (bayer(x, y) < 0.42 ? K : W));
  rect(89, 117, 3, 12, K);
  rect(101, 117, 3, 12, K);

  // Diagonal sunbeam helper
  function sunBeam(x, y) {
    const t = (y - 28) / 105;
    if (t < 0 || t > 1) return 0;
    const left = 92 - t * 64;
    const right = 132 - t * 50;
    if (x < left || x > right) return 0;
    const ed = Math.min(x - left, right - x) / ((right - left) * 0.45);
    return Math.max(0, Math.min(1, ed)) * (1 - t * 0.30);
  }

  // Crisp double-engraved wooden vignette border
  for (let y = Y0 - 2; y <= Y1 + 2; y++) {
    for (let x = X0 - 2; x <= X1 + 2; x++) {
      if (inside(x, y)) {
        const outerEdge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        const innerEdge = !inside(x - 3, y) || !inside(x + 3, y) || !inside(x, y - 3) || !inside(x, y + 3);
        const innerRim = !inside(x - 4, y) || !inside(x + 4, y) || !inside(x, y - 4) || !inside(x, y + 4);
        if (outerEdge) base[y * N + x] = K;
        else if (innerRim && !innerEdge) base[y * N + x] = K;
        else if (innerEdge) base[y * N + x] = W;
      } else {
        const adj = inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1) ||
                    inside(x - 2, y) || inside(x + 2, y) || inside(x, y - 2) || inside(x, y + 2);
        if (adj) base[y * N + x] = K;
      }
    }
  }

  const motes = [
    { x: 106, y: 41, vx: -0.35, vy: 0.45, ph: 0.00 },
    { x: 117, y: 55, vx: -0.45, vy: 0.30, ph: 0.20 },
    { x: 96, y: 62, vx: -0.25, vy: -0.20, ph: 0.41 },
    { x: 110, y: 71, vx: -0.40, vy: 0.35, ph: 0.63 },
    { x: 85, y: 78, vx: -0.30, vy: 0.25, ph: 0.14 },
    { x: 74, y: 89, vx: -0.20, vy: -0.30, ph: 0.77 },
    { x: 99, y: 92, vx: -0.35, vy: 0.20, ph: 0.52 },
    { x: 60, y: 101, vx: -0.25, vy: 0.30, ph: 0.88 },
    { x: 80, y: 106, vx: -0.15, vy: -0.25, ph: 0.31 },
    { x: 48, y: 115, vx: -0.20, vy: 0.20, ph: 0.68 },
    { x: 90, y: 51, vx: -0.30, vy: 0.15, ph: 0.09 },
    { x: 67, y: 73, vx: -0.22, vy: 0.28, ph: 0.46 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    const beamBreath = 0.88 + Math.sin(ph) * 0.12;
    main.set(base);

    // Subtle Bayer-dithered diagonal sunlight shafts washing softly inside vignette
    for (let y = Y0 + 5; y < Y1 - 4; y++) {
      for (let x = X0 + 5; x < X1 - 4; x++) {
        if (!inside(x, y)) continue;
        const b = sunBeam(x, y) * beamBreath;
        if (b <= 0.22) continue;
        const n = bayer(x, y);
        if (b > 0.68 && n < 0.28) main[y * N + x] = W;
        else if (b > 0.40 && n < 0.16) main[y * N + x] = W;
      }
    }

    // Floating crisp sunlit dust motes drifting softly inside the sunbeam
    for (const m of motes) {
      const u = (f / 48 + m.ph) % 1;
      const mx = Math.round(m.x + Math.sin(u * Math.PI * 2) * 5.0 + m.vx * 7);
      const my = Math.round(m.y + Math.cos(u * Math.PI * 2) * 4.2 - Math.sin(u * Math.PI) * 5.5);
      if (!inside(mx, my) || sunBeam(mx, my) <= 0.08) continue;
      const big = Math.sin(u * Math.PI * 2 + 1) > 0.15;
      if (big) {
        main[(my - 1) * N + mx] = K; main[(my + 1) * N + mx] = K;
        main[my * N + (mx - 1)] = K; main[my * N + (mx + 1)] = K;
        main[my * N + mx] = W;
      } else {
        main[my * N + mx] = W;
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return old_bookbindery_loft_mono;
}
]);
