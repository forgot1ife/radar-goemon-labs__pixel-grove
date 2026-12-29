window.pixelBatch("7441-16bit",[
function(){
const coral_bubble_heal_fx_16bit = (() => {
  // 珊瑚色の優しい泡が昇る回復光 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(imageBuffer());
  function imageBuffer() { return img.data.buffer; }
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#381b2d"),
    K2: rgb("#5c2a3e"),
    c0: rgb("#b84b58"),
    c1: rgb("#dc6668"),
    c2: rgb("#f3897b"),
    c3: rgb("#ffafa0"),
    c4: rgb("#ffd1c2"),
    c5: rgb("#ffece4"),
    W: rgb("#fffefd"),
    p0: rgb("#e06c7a"),
    p1: rgb("#f8989b"),
    p2: rgb("#ffc4be"),
    p3: rgb("#ffe3dc"),
    g0: rgb("#f79a6b"),
    g1: rgb("#ffc68f"),
    g2: rgb("#fff1c9")
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = bx0 >= 0 ? Math.max(0, bx0 * 0 + by0) : 0; y <= by1; y++) {
      temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function disc(cx, cy, r, fn) {
    const rr = r + 0.3;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1.0) px(x, y, fn(dx, dy, d2, x, y));
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(x, y, c);
      }
    }
  }

  function drawBubble(cx, cy, r, tint) {
    const edge = tint === 0 ? C.K : C.K2;
    const rim = tint === 0 ? C.c1 : tint === 1 ? C.p0 : C.c2;
    const mid = tint === 0 ? C.c2 : tint === 1 ? C.p1 : C.c3;
    const soft = tint === 0 ? C.c3 : tint === 1 ? C.p2 : C.c4;
    const pale = tint === 0 ? C.c4 : tint === 1 ? C.p3 : C.c5;
    part(() => {
      disc(cx, cy, r, (dx, dy, d2, x, y) => {
        const d = Math.sqrt(d2);
        if (d > 0.78) {
          if (dx + dy > 0.55) return rim;
          return mid;
        }
        const light = -dx * 0.52 - dy * 0.58 + (1 - d) * 0.45;
        const v = light + (bayer(x, y) - 0.5) * 0.14;
        if (v > 0.72) return C.W;
        if (v > 0.46) return pale;
        if (v > 0.18) return soft;
        if (dx * 0.5 + dy * 0.6 > 0.42 && d > 0.42) return soft;
        return mid;
      });
      if (r >= 4.2) {
        px(cx - r * 0.36, cy - r * 0.36, C.W);
        px(cx - r * 0.36 + 1, cy - r * 0.36, C.W);
        px(cx - r * 0.36, cy - r * 0.36 + 1, C.W);
        px(cx + r * 0.38, cy + r * 0.36, C.c5);
        px(cx + r * 0.25, cy + r * 0.44, pale);
      } else if (r >= 2.8) {
        px(cx - r * 0.32, cy - r * 0.32, C.W);
        px(cx + r * 0.32, cy + r * 0.32, pale);
      } else {
        px(cx - 0.5, cy - 0.5, C.W);
      }
    }, edge);
  }

  function drawHealCross(cx, cy, pulse) {
    // Soft glowing radial aura behind cross
    const haloR = 11.5 + pulse * 1.8;
    part(() => {
      disc(cx, cy, haloR, (dx, dy, d2, x, y) => {
        const d = Math.sqrt(d2);
        const v = d + (bayer(x, y) - 0.5) * 0.12;
        if (v < 0.46) return C.W;
        if (v < 0.68) return C.g2;
        if (v < 0.85) return C.c4;
        return C.c3;
      });
    }, C.K2);

    // Sculpted rounded cross with soft inner bevel
    const armLen = Math.round(9 + pulse * 1.5);
    const armHalf = pulse > 0.55 ? 4 : 3;
    part(() => {
      for (let dy = -armLen; dy <= armLen; dy++) {
        for (let dx = -armLen; dx <= armLen; dx++) {
          const ax = Math.abs(dx), ay = Math.abs(dy);
          const inV = ax <= armHalf && ay <= armLen;
          const inH = ay <= armHalf && ax <= armLen;
          const cornerCut = (ax === armHalf && ay === armLen) || (ay === armHalf && ax === armLen);
          const fillet = (ax === armHalf + 1 && ay === armHalf + 1);
          if ((inV || inH) && !cornerCut || fillet) {
            const dist = Math.hypot(dx, dy) / armLen;
            let col = C.W;
            if (ax === armHalf && ay > armHalf || ay === armHalf && ax > armHalf) col = C.c2;
            else if (dist > 0.82) col = C.c3;
            else if (dist > 0.58) col = C.c4;
            else if (dist > 0.36) col = C.g2;
            if (dx > 0 && dy > 0 && dist > 0.5) col = C.c2;
            px(cx + dx, cy + dy, col);
          }
        }
      }
      // Subtle center diamond shine
      px(cx, cy, C.W);
      px(cx - 1, cy - 1, C.W);
      px(cx + 1, cy, C.W);
      px(cx, cy + 1, C.W);
    }, C.K);
  }

  function drawSwirlBase(t) {
    // Delicate warm coral rising ribbon waves beneath the cross
    const phase = t / PERIOD * Math.PI * 2;
    part(() => {
      for (let i = -24; i <= 24; i++) {
        const u = i / 24;
        const arch = Math.pow(1 - u * u, 0.72);
        const y1 = 55 - Math.sin(u * 2.2 + phase) * 2.0 - arch * 5.0;
        const thick = 1.6 + arch * 1.4;
        for (let k = -thick; k <= thick; k++) {
          let col = C.c2;
          if (k < -0.7) col = C.c5;
          else if (k < 0.2) col = C.c3;
          else if (k > 1.0) col = C.c0;
          else col = C.c1;
          px(34 + i, y1 + k, col);
        }
      }
      // Inner soft upper ripple arc
      for (let i = -16; i <= 16; i++) {
        const u = i / 16;
        const y2 = 59 - (1 - u * u) * 3.0 + Math.cos(u * 2.6 - phase) * 1.2;
        px(34 + i, y2, Math.abs(u) < 0.65 ? C.c4 : C.c2);
        px(34 + i, y2 + 1, C.c1);
      }
    }, C.K);
  }

  function drawSparkle(x, y, r, col) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(x, y, C.W);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? col : C.W;
        px(x - k, y, c);
        px(x + k, y, c);
        px(x, y - k, c);
        px(x, y + k, c);
      }
    }, C.K2);
  }

  // Rising bubbles: deterministic paths covering full vertical band y=10..56
  const BUBBLES = [
    { bx: 16, r: 5.5, off: 0.06, amp: 2.5, tint: 0 },
    { bx: 51, r: 6.0, off: 0.24, amp: -2.8, tint: 1 },
    { bx: 24, r: 4.5, off: 0.43, amp: 2.2, tint: 2 },
    { bx: 44, r: 4.8, off: 0.62, amp: -2.0, tint: 0 },
    { bx: 33, r: 4.2, off: 0.80, amp: 3.0, tint: 1 },
    { bx: 14, r: 3.6, off: 0.54, amp: 1.8, tint: 2 },
    { bx: 54, r: 3.8, off: 0.72, amp: -2.0, tint: 0 },
    { bx: 22, r: 3.2, off: 0.16, amp: -1.6, tint: 1 },
    { bx: 46, r: 3.4, off: 0.90, amp: 1.8, tint: 2 },
    { bx: 36, r: 2.9, off: 0.35, amp: -2.4, tint: 0 }
  ];

  function drawScene(t) {
    const ph = t / PERIOD * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // Subtle ascending coral energy halo dots around cross
    for (let i = 0; i < 6; i++) {
      const a = ph + i * (Math.PI / 3);
      const rx = 17 + Math.sin(ph * 2 + i) * 1.5;
      const ry = 14 + Math.cos(ph * 2 + i) * 1.5;
      const sx = 34 + Math.cos(a) * rx;
      const sy = 33 + Math.sin(a) * ry;
      part(() => oval(sx, sy, 1.3, 1.3, i % 2 ? C.c4 : C.g2), C.K2);
    }

    drawSwirlBase(t);

    // Back bubbles
    for (let i = 0; i < BUBBLES.length; i++) {
      if (i % 2 !== 0) continue;
      const b = BUBBLES[i];
      const u = (t / PERIOD + b.off) % 1;
      const y = 56 - u * 45;
      const x = b.bx + Math.sin(u * Math.PI * 2 + b.off * 9) * b.amp;
      const fadeScale = u < 0.12 ? 0.55 + u / 0.12 * 0.45 : u > 0.88 ? 1.0 - (u - 0.88) / 0.12 * 0.45 : 1.0;
      const rr = Math.max(2.2, b.r * fadeScale);
      drawBubble(x, y, rr, b.tint);
    }

    // Main central healing cross
    drawHealCross(34, 32 + Math.round(Math.sin(ph * 2) * 1.2), pulse);

    // Front bubbles
    for (let i = 0; i < BUBBLES.length; i++) {
      if (i % 2 === 0) continue;
      const b = BUBBLES[i];
      const u = (t / PERIOD + b.off) % 1;
      const y = 56 - u * 45;
      const x = b.bx + Math.sin(u * Math.PI * 2 + b.off * 9) * b.amp;
      const fadeScale = u < 0.12 ? 0.55 + u / 0.12 * 0.45 : u > 0.88 ? 1.0 - (u - 0.88) / 0.12 * 0.45 : 1.0;
      const rr = Math.max(2.2, b.r * fadeScale);
      drawBubble(x, y, rr, b.tint);
    }

    // Twinkling healing sparkles
    const sp1 = Math.max(0, Math.sin(ph * 2 + 0.4));
    const sp2 = Math.max(0, Math.sin(ph * 2 + 2.6));
    const sp3 = Math.max(0, Math.sin(ph * 2 + 4.4));
    if (sp1 > 0.25) drawSparkle(19, 19, sp1 * 3.5, C.g1);
    if (sp2 > 0.25) drawSparkle(50, 18, sp2 * 3.2, C.c4);
    if (sp3 > 0.25) drawSparkle(48, 46, sp3 * 3.0, C.g1);
    // Keep gentle permanent small twin glints so framing stays balanced
    drawSparkle(26, 13, 1 + Math.round(pulse * 1.2), C.c4);
    drawSparkle(43, 52, 1 + Math.round((1 - pulse) * 1.1), C.g2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    const d = img.data;
    for (let i = 0; i < N * N; i++) {
      screen[i] = main[i];
    }
    ctx.putImageData(img, 0, 0);
    void d;
    return canvas;
  };
})();
return coral_bubble_heal_fx_16bit;
},
function(){
const aurora_ice_halo_sun_16bit = (() => {
  // 光の輪と十字が輝く氷晶の太陽 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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

  const C = {
    K: rgb("#28284a"),
    Ki: rgb("#404878"),
    W: rgb("#fffefd"),
    sun0: rgb("#d97b1e"),
    sun1: rgb("#f5a623"),
    sun2: rgb("#ffd14a"),
    sun3: rgb("#ffec87"),
    sun4: rgb("#fff9cc"),
    ice0: rgb("#6eb8e8"),
    ice1: rgb("#9ee0f7"),
    ice2: rgb("#d6f6ff"),
    mint: rgb("#a8f0d8"),
    pink: rgb("#ffb5c8"),
    lav: rgb("#cdb4f6"),
    gold: rgb("#ffe08a"),
    peach: rgb("#ffc79e"),
    sky: rgb("#89d0f5")
  };

  const RAINBOW = [C.peach, C.gold, C.mint, C.ice1, C.lav, C.pink];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function drawRainbowHalo(cx, cy, ph) {
    part(() => {
      for (let y = cy - 24; y <= cy + 24; y++) {
        for (let x = cx - 24; x <= cx + 24; x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.hypot(dx, dy);
          if (r >= 17.8 && r <= 23.0) {
            const ang = Math.atan2(dy, dx);
            const band = (r - 17.8) / 5.2;
            const shimmer = Math.sin(ang * 8 - ph * 2) * 0.5 + 0.5;
            const hueT = ((ang + Math.PI) / (Math.PI * 2) * 3 + ph / (Math.PI * 2)) % 1;
            const idx = Math.floor((hueT * RAINBOW.length + (bayer(x, y) - 0.5) * 0.65) + RAINBOW.length) % RAINBOW.length;
            let col = RAINBOW[idx];
            // Concentric ice halo structure: inner warm peach/gold -> crisp white gleam -> outer pastel ice blue/lavender
            if (band < 0.22) col = shimmer > 0.65 ? C.sun4 : C.peach;
            else if (band > 0.38 && band < 0.62) col = shimmer > 0.45 ? C.W : C.ice2;
            else if (band > 0.80) col = bayer(x, y) > 0.4 ? C.ice1 : C.lav;
            // Inner/outer edge crisp shading
            if (r > 22.1) col = C.sky;
            if (r < 18.4) col = C.gold;
            px(x, y, col);
          }
        }
      }
    }, C.K);
  }

  function drawCrossPillars(cx, cy, ph) {
    const ext = 27 + Math.round(Math.sin(ph * 2) * 1.2);
    part(() => {
      // Vertical pillar
      for (let dy = -ext; dy <= ext; dy++) {
        const ad = Math.abs(dy);
        const w = ad > ext - 5 ? (ext - ad) * 0.55 : ad < 12 ? 3.4 : 2.3 + Math.sin(ph * 2) * 0.25;
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          const adx = Math.abs(dx);
          if (adx > w) continue;
          let col = C.ice2;
          if (ad < 14 && adx <= 1) col = C.W;
          else if (ad < 19 && adx === 0) col = C.W;
          else if (adx < 1.1) col = C.sun4;
          else if (ad > ext - 8) col = C.ice1;
          else if (adx >= w - 0.85) col = C.ice0;
          px(cx + dx, cy + dy, col);
        }
      }
      // Horizontal pillar
      for (let dx = -ext; dx <= ext; dx++) {
        const ad = Math.abs(dx);
        const w = ad > ext - 5 ? (ext - ad) * 0.55 : ad < 12 ? 3.4 : 2.3 + Math.cos(ph * 2) * 0.25;
        for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) {
          const ady = Math.abs(dy);
          if (ady > w) continue;
          let col = C.ice2;
          if (ad < 14 && ady <= 1) col = C.W;
          else if (ad < 19 && ady === 0) col = C.W;
          else if (ady < 1.1) col = C.sun4;
          else if (ad > ext - 8) col = C.ice1;
          else if (ady >= w - 0.85) col = C.ice0;
          px(cx + dx, cy + dy, col);
        }
      }
      // Short diagonal golden flare spikes
      const diagLen = 13 + Math.round(Math.sin(ph * 2 + 1.0) * 1.2);
      for (let k = 1; k <= diagLen; k++) {
        const col = k < 7 ? C.sun4 : k < 10 ? C.sun2 : C.ice2;
        px(cx + k, cy + k, col);
        px(cx - k, cy + k, col);
        px(cx + k, cy - k, col);
        px(cx - k, cy - k, col);
        if (k < 7) {
          px(cx + k - 1, cy + k, C.sun3);
          px(cx - k + 1, cy - k, C.sun3);
          px(cx + k, cy - k + 1, C.sun3);
          px(cx - k, cy + k - 1, C.sun3);
        }
      }
    }, C.K);
  }

  function drawSunCore(cx, cy, ph) {
    const pulse = Math.sin(ph * 2) * 0.5;
    const R = 9.5 + pulse;
    part(() => {
      for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
        for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy) / R;
          if (d > 1.0) continue;
          const dv = d + (bayer(x, y) - 0.5) * 0.1;
          let col = C.W;
          if (dv > 0.88) col = C.sun0;
          else if (dv > 0.72) col = C.sun1;
          else if (dv > 0.54) col = C.sun2;
          else if (dv > 0.36) col = C.sun3;
          else if (dv > 0.20) col = C.sun4;
          if (dx < -2 && dy < -2 && d > 0.35 && d < 0.72) col = C.sun4;
          px(x, y, col);
        }
      }
    }, C.K);
  }

  function drawDiamondNode(x, y, r, cMain, cHi) {
    r = Math.round(r);
    part(() => {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= r) {
            px(x + dx, y + dy, Math.abs(dx) + Math.abs(dy) <= Math.max(0, r - 2) ? C.W : Math.abs(dx) + Math.abs(dy) === r ? cMain : cHi);
          }
        }
      }
    }, C.K);
  }

  function drawIceCrystal(x, y, r, twinklePhase) {
    const s = Math.sin(twinklePhase) * 0.5 + 0.5;
    if (s < 0.2) {
      part(() => px(x, y, C.W), C.Ki);
      return;
    }
    const len = Math.max(1, Math.round(r * (0.6 + s * 0.6)));
    part(() => {
      px(x, y, C.W);
      for (let k = 1; k <= len; k++) {
        const col = k === len ? C.ice1 : C.W;
        px(x - k, y, col);
        px(x + k, y, col);
        px(x, y - k, col);
        px(x, y + k, col);
      }
      if (len >= 3) {
        px(x - 1, y - 1, C.ice2);
        px(x + 1, y - 1, C.ice2);
        px(x - 1, y + 1, C.ice2);
        px(x + 1, y + 1, C.ice2);
      }
    }, C.Ki);
  }

  function drawScene(t) {
    const cx = 34, cy = 34;
    const ph = t / PERIOD * Math.PI * 2;

    drawRainbowHalo(cx, cy, ph);
    drawCrossPillars(cx, cy, ph);

    // 4 sundog (parhelion) glowing prism nodes on the halo intersection
    const pr = 20.5;
    const pulseR = 3.2 + (Math.sin(ph * 2) * 0.5 + 0.5) * 0.9;
    drawDiamondNode(cx, cy - pr, pulseR, C.ice0, C.ice2);
    drawDiamondNode(cx, cy + pr, pulseR, C.ice0, C.ice2);
    drawDiamondNode(cx - pr, cy, pulseR, C.pink, C.sun4);
    drawDiamondNode(cx + pr, cy, pulseR, C.gold, C.sun4);

    // Rotating ice-crystal starlets orbiting along the halo ring
    for (let i = 0; i < 8; i++) {
      const a = ph + i * (Math.PI / 4) + Math.PI / 8;
      const ox = cx + Math.cos(a) * 20.5;
      const oy = cy + Math.sin(a) * 20.5;
      drawIceCrystal(ox, oy, i % 2 === 0 ? 3.2 : 2.2, ph * 3 + i * 1.4);
    }

    drawSunCore(cx, cy, ph);

    // Subtle crisp inner frost glints on sun ring edge
    for (let i = 0; i < 4; i++) {
      const a = -ph + i * (Math.PI / 2) + Math.PI / 4;
      const sx = cx + Math.cos(a) * 14.5;
      const sy = cy + Math.sin(a) * 14.5;
      drawIceCrystal(sx, sy, 2.0, ph * 2 + i * 1.9);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aurora_ice_halo_sun_16bit;
},
function(){
const wooden_spring_caterpillar_16bit = (() => {
  // ばね胴体が揺れる木製いもむし 12fps・24コマ
  const N = 68;
  const PERIOD = 24;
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

  const C = {
    K: rgb("#261724"),
    W: rgb("#fffefd"),
    // Red head wood
    r0: rgb("#7d1f26"), r1: rgb("#b83333"), r2: rgb("#e65045"), r3: rgb("#ff7a66"), r4: rgb("#ffbfb0"),
    // Yellow wood
    y0: rgb("#9e5d10"), y1: rgb("#d9921c"), y2: rgb("#ffc438"), y3: rgb("#ffe375"), y4: rgb("#fff4bd"),
    // Green wood
    g0: rgb("#1f5932"), g1: rgb("#37874b"), g2: rgb("#5cb85c"), g3: rgb("#97db7b"), g4: rgb("#d4f5ba"),
    // Natural wood & wheels
    w0: rgb("#54301f"), w1: rgb("#825034"), w2: rgb("#b87c52"), w3: rgb("#e0ae7c"),
    // Metal coiled spring
    m0: rgb("#424b60"), m1: rgb("#728099"), m2: rgb("#b0bed4"), m3: rgb("#e6eef8"),
    // Cheek / accents
    pk: rgb("#ff9ea8"),
    b0: rgb("#2e5894"), b1: rgb("#528cd4"), b2: rgb("#94c5f7")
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

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function woodSphere(cx, cy, r, ramp) {
    part(() => {
      for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
        for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
          const u = (x - cx) / r, v = (y - cy) / r;
          const d2 = u * u + v * v;
          if (d2 > 1.0) continue;
          const z = Math.sqrt(1 - d2);
          const grain = Math.sin((u * 1.4 + v * 3.1) * 2.2) * 0.04;
          const l = -0.45 * u - 0.55 * v + 0.68 * z + grain + (bayer(x, y) - 0.5) * 0.08;
          let idx = Math.floor(Math.max(0, Math.min(1, l * 0.85 + 0.14)) * ramp.length);
          if (idx >= ramp.length) idx = ramp.length - 1;
          px(x, y, ramp[idx]);
        }
      }
      px(cx - r * 0.38, cy - r * 0.38, C.W);
      if (r >= 5.5) {
        px(cx - r * 0.38 + 1, cy - r * 0.38, C.W);
        px(cx - r * 0.38, cy - r * 0.38 + 1, ramp[ramp.length - 1]);
      }
    });
  }

  function segLine(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      px(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, c);
      if (w >= 2) px(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + 1, c);
    }
  }

  function drawSpring(x0, y0, x1, y1, coils, amp) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    part(() => {
      const steps = coils * 18;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const ang = u * coils * Math.PI * 2;
          const isFront = Math.cos(ang) >= 0;
          if ((pass === 0 && isFront) || (pass === 1 && !isFront)) continue;
          const off = Math.sin(ang) * amp;
          const x = x0 + dx * u + nx * off;
          const y = y0 + dy * u + ny * off;
          const col = pass === 0 ? C.m0 : (Math.sin(ang) < -0.2 ? C.m3 : C.m2);
          px(x, y, col);
          px(x, y + 1, pass === 0 ? C.m0 : C.m1);
        }
      }
    });
  }

  function drawWheel(cx, cy, r) {
    part(() => {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r + 0.15) continue;
          if (d < 1.1) px(cx + dx, cy + dy, C.w3);
          else if (d < 2.0) px(cx + dx, cy + dy, C.w1);
          else px(cx + dx, cy + dy, dy > 0.5 ? C.w0 : C.w2);
        }
      }
      px(cx - 1, cy - 1, C.w3);
    });
  }

  function drawScene(t) {
    const ph = t / PERIOD * Math.PI * 2;
    // Compact width within x=8..60 (~52-55px -> 76-81% occ!) while leaving crisp visible coiled spring gaps!
    const hx = 17 - Math.round(Math.cos(ph) * 1.2);
    const hy = 33 + Math.round(Math.sin(ph) * 4.2);

    const sx1 = 30 - Math.round(Math.cos(ph - 0.9) * 0.8);
    const sy1 = 37 + Math.round(Math.sin(ph - 1.2) * 4.8);

    const sx2 = 42 + Math.round(Math.cos(ph - 1.7) * 0.8);
    const sy2 = 34 + Math.round(Math.sin(ph - 2.3) * 4.8);

    const tx = 53 + Math.round(Math.cos(ph - 2.2) * 1.2);
    const ty = 38 + Math.round(Math.sin(ph - 3.2) * 4.0);

    // Subtle crisp wooden bounce lines beneath jumping wheels
    if (Math.sin(ph) < -0.2) {
      part(() => {
        segLine(hx - 2, hy + 16, hx + 2, hy + 16, C.y3, 1);
      }, C.w0);
    }
    if (Math.sin(ph - 2.3) < -0.2) {
      part(() => {
        segLine(sx2 - 2, sy2 + 12, sx2 + 2, sy2 + 12, C.g3, 1);
      }, C.w0);
    }

    // Turned wooden antennae behind head
    const a1x = hx - 3 - Math.round(Math.sin(ph) * 1.4);
    const a1y = hy - 14;
    const a2x = hx + 3 + Math.round(Math.cos(ph) * 1.2);
    const a2y = hy - 13;
    part(() => {
      segLine(hx - 2, hy - 6, a1x, a1y, C.w1, 2);
      segLine(hx + 2, hy - 6, a2x, a2y, C.w1, 2);
    });
    woodSphere(a1x, a1y - 1, 2.3, [C.y0, C.y1, C.y2, C.y3, C.y4]);
    woodSphere(a2x, a2y - 1, 2.2, [C.y0, C.y1, C.y2, C.y3, C.y4]);

    // Little round blue wooden knob tail tip tucked neatly inside x<=59
    woodSphere(tx + 5, ty - 1, 2.1, [C.b0, C.b1, C.b2]);

    // Prominent clearly visible metallic coiled springs bridging real gaps between balls!
    drawSpring(hx + 6, hy + 1, sx1 - 4.5, sy1 + 0.5, 3, 2.8);
    drawSpring(sx1 + 4.5, sy1 + 0.5, sx2 - 4.5, sy2 + 0.5, 3, 2.8);
    drawSpring(sx2 + 4.5, sy2 + 0.5, tx - 3.8, ty + 0.5, 3, 2.6);

    // Compact wooden spheres back-to-front so springs visibly shine between them!
    woodSphere(tx, ty, 4.6, [C.r0, C.r1, C.r2, C.r3, C.r4]);
    woodSphere(sx2, sy2, 5.2, [C.g0, C.g1, C.g2, C.g3, C.g4]);
    woodSphere(sx1, sy1, 5.5, [C.y0, C.y1, C.y2, C.y3, C.y4]);
    woodSphere(hx, hy, 7.6, [C.r0, C.r1, C.r2, C.r3, C.r4]);

    // Cute smiling face on red wooden head
    const blink = t === 11 || t === 12;
    if (blink) {
      px(hx - 4, hy - 1, C.K);
      px(hx - 3, hy - 2, C.K);
      px(hx - 2, hy - 1, C.K);
    } else {
      for (let dy = -2; dy <= 0; dy++) {
        for (let dx = -4; dx <= -2; dx++) {
          if (Math.abs(dx + 3) + Math.abs(dy + 1) <= 1.6) px(hx + dx, hy + dy, C.K);
        }
      }
      px(hx - 4, hy - 2, C.W);
    }
    px(hx - 1, hy + 1, C.pk);
    px(hx, hy + 1, C.pk);
    px(hx - 5, hy + 2, C.K);
    px(hx - 4, hy + 3, C.K);
    px(hx - 3, hy + 3, C.K);
    px(hx - 2, hy + 2, C.K);

    // Small wooden dowel struts & turned wood wheels underneath
    part(() => {
      segLine(hx, hy + 7, hx, hy + 10, C.w1, 2);
      segLine(sx1, sy1 + 5, sx1, sy1 + 8, C.w1, 2);
      segLine(tx, ty + 4, tx, ty + 7, C.w1, 2);
    });
    drawWheel(hx, hy + 11, 2.7);
    drawWheel(sx1, sy1 + 9, 2.4);
    drawWheel(tx, ty + 8, 2.3);

    // Compact little pull bead nose knob
    part(() => {
      px(hx - 8, hy + 1, C.w2);
      px(hx - 9, hy + 1, C.w1);
      px(hx - 9, hy + 2, C.y3);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_spring_caterpillar_16bit;
},
function(){
const herb_poultice_cloth_16bit = (() => {
  // 薬草を包んだ温湿布ボール 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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

  const C = {
    K: rgb("#2d2224"),
    Kg: rgb("#486954"),
    // Unbleached linen cotton cloth
    c0: rgb("#8a735c"),
    c1: rgb("#b89e82"),
    c2: rgb("#d9c2a3"),
    c3: rgb("#efe0c6"),
    c4: rgb("#fcf2de"),
    // Herb-soaked warm bottom tint
    h0: rgb("#5c7d50"),
    h1: rgb("#86ad6d"),
    h2: rgb("#b5d694"),
    // Hemp twine cord
    t0: rgb("#59371e"),
    t1: rgb("#8c5c32"),
    t2: rgb("#bd8a4f"),
    t3: rgb("#e3be81"),
    // Fresh herb leaves tucked in
    l0: rgb("#295c32"),
    l1: rgb("#468a46"),
    l2: rgb("#78ba63"),
    l3: rgb("#b3e38d"),
    // Soft warm pale-green and white steam
    s0: rgb("#9ccfae"),
    s1: rgb("#c9edd3"),
    s2: rgb("#edfbf0"),
    W: rgb("#fffefd")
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

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function drawSteamWisp(baseX, baseY, height, phase, side, amp) {
    part(() => {
      for (let k = 0; k < height; k++) {
        const u = k / height;
        const cycle = (u - phase + 10) % 1;
        // Soft airy broken ribbon segments instead of thick solid columns
        const segWave = Math.sin(cycle * Math.PI * 2);
        if (segWave < -0.15) continue;
        const sway = Math.sin(u * 5.8 - phase * Math.PI * 2) * amp + side * (u * 5.0 - u * u * 3.8);
        const cx = baseX + sway;
        const cy = baseY - k;
        const fade = Math.sin(cycle * Math.PI);
        const half = (fade > 0.55 && u > 0.15 && u < 0.85) ? 1.15 : 0.65;
        if (half > 1.0) {
          px(cx, cy, u > 0.35 ? C.W : C.s2);
          px(cx + (side >= 0 ? -1 : 1), cy, C.s1);
        } else {
          px(cx, cy, u > 0.45 ? C.s2 : C.s1);
        }
      }
    }, C.Kg);
  }

  function drawLeaf(x0, y0, ang, len, wid) {
    part(() => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let s = 0; s <= len; s++) {
        const u = s / len;
        const w = Math.sin(u * Math.PI) * wid;
        for (let p = -Math.ceil(w); p <= Math.ceil(w); p++) {
          const x = x0 + ca * s - sa * p;
          const y = y0 + sa * s + ca * p;
          let col = C.l1;
          if (Math.abs(p) < 0.6) col = C.l3;
          else if (p < 0) col = C.l2;
          else if (u > 0.72) col = C.l0;
          px(x, y, col);
        }
      }
    });
  }

  function drawScene(t) {
    const ph = t / PERIOD;
    const wave = Math.sin(ph * Math.PI * 2);

    // Back steam rising softly from bottom sides
    drawSteamWisp(17, 56, 40, ph, -1, 2.2);
    drawSteamWisp(51, 56, 40, (ph + 0.5) % 1, 1, 2.2);

    // Soft gentle gathered cloth crown handle (fanning pleats)
    part(() => {
      poly([[29, 25], [22, 13], [27, 15], [32, 10], [36, 14], [41, 11], [46, 15], [39, 25]], (x, y) => {
        const fold = Math.sin((x - 34) * 0.72 + (y - 14) * 0.14);
        const l = -0.3 * (x - 34) / 14 - 0.5 * (y - 18) / 10 + fold * 0.25;
        if (l > 0.42) return C.c4;
        if (l > 0.12) return C.c3;
        if (l > -0.18) return C.c2;
        return C.c1;
      });
      // Vertical pleat crease shading lines
      for (const tx of [27, 33, 38, 41]) {
        for (let y = 14; y <= 24; y++) {
          const x = tx + (34 - tx) * ((y - 14) / 14);
          px(x, y, C.c0);
        }
      }
    });

    // Fresh green herb leaves tucked beside the cloth tie
    drawLeaf(39, 23, -0.55 + wave * 0.04, 11, 3.6);
    drawLeaf(29, 23, -2.55 - wave * 0.04, 10, 3.3);

    // Main plump cotton herb poultice ball
    part(() => {
      const cx = 34, cy = 42, rx = 18.5, ry = 15.2;
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const u = (x - cx) / rx;
          const v = (y - cy) / ry;
          // slightly pear-shaped plump cloth sack
          const taper = v < 0 ? 1 + v * 0.16 : 1 - v * 0.05;
          const d2 = (u / taper) * (u / taper) + v * v;
          if (d2 > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - d2));
          // Woven linen texture + gathering creases toward top knot
          const weave = ((x + y) % 2 === 0 ? 0.035 : -0.025) + ((x % 4 === 0 && y % 4 === 0) ? -0.035 : 0);
          const ang = Math.atan2(y - 26, x - cx);
          const crease = Math.sin(ang * 10) * Math.max(0, 0.25 - (y - 26) / 36) * 0.55;
          const light = -0.42 * u - 0.52 * v + 0.68 * z + weave + crease + (bayer(x, y) - 0.5) * 0.08;

          // Damp sage-green herbal stain gently warming from the bottom
          const damp = v + Math.sin(x * 0.35) * 0.12;
          if (damp > 0.56) {
            if (light > 0.5) px(x, y, C.h2);
            else if (light > 0.2) px(x, y, C.h1);
            else px(x, y, C.h0);
          } else {
            if (light > 0.66) px(x, y, C.c4);
            else if (light > 0.42) px(x, y, C.c3);
            else if (light > 0.16) px(x, y, C.c2);
            else if (light > -0.06) px(x, y, C.c1);
            else px(x, y, C.c0);
          }
        }
      }
      // Neck collar connecting ball to crown
      poly([[27, 24], [41, 24], [43, 30], [25, 30]], (x, y) => {
        const u = (x - 34) / 9;
        return u < -0.2 ? C.c3 : u < 0.35 ? C.c2 : C.c1;
      });
    });

    // Multi-layered hemp twine wrapping at the neck + bow tails
    part(() => {
      for (let w = 0; w < 3; w++) {
        const yy = 24 + w * 2;
        for (let x = 26; x <= 42; x++) {
          const curve = Math.round(Math.sin((x - 26) / 16 * Math.PI) * 1.4);
          const col = x < 31 ? C.t3 : x < 37 ? C.t2 : x < 40 ? C.t1 : C.t0;
          px(x, yy + curve, col);
          px(x, yy + curve + 1, x < 35 ? C.t1 : C.t0);
        }
      }
      // Knotted twine bow ends draping down right side
      for (let i = 0; i < 6; i++) {
        px(41 + i * 0.5, 29 + i, i % 2 ? C.t2 : C.t1);
        px(43 + i * 0.7, 29 + i * 0.8, C.t2);
      }
      // Center twine knot lump
      px(41, 27, C.t3); px(42, 27, C.t2); px(41, 28, C.t1); px(42, 28, C.t0);
    });

    // Foreground warm green-white gentle steam curling from bottom center-sides
    drawSteamWisp(24, 59, 26, (ph + 0.25) % 1, -0.6, 1.8);
    drawSteamWisp(44, 59, 26, (ph + 0.72) % 1, 0.6, 1.8);
    // Warm tiny rising glow droplets beneath the compress
    part(() => {
      const off1 = Math.floor(ph * 10) % 6;
      const off2 = (Math.floor(ph * 10) + 3) % 6;
      px(30, 60 - off1, C.s2);
      px(31, 59 - off1, C.W);
      px(38, 60 - off2, C.s1);
      px(37, 59 - off2, C.s2);
    }, C.Kg);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return herb_poultice_cloth_16bit;
},
function(){
const pocket_star_tracker_16bit = (() => {
  // 星を追尾する小型赤道儀ユニット 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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

  const C = {
    K: rgb("#1d1626"),
    // Anodized crimson red tracker housing
    r0: rgb("#631122"), r1: rgb("#9e1c30"), r2: rgb("#cf2d3d"), r3: rgb("#ef5858"), r4: rgb("#ff9c90"),
    // Matte charcoal black body parts
    d0: rgb("#1c1f2e"), d1: rgb("#30354a"), d2: rgb("#484f69"), d3: rgb("#6b7491"),
    // Machined silver & dial markings
    s0: rgb("#6b768f"), s1: rgb("#9ca7bf"), s2: rgb("#cfd8e8"), s3: rgb("#f0f5fc"),
    // White rotating tracking shaft & head
    w0: rgb("#9ea9bf"), w1: rgb("#c9d2e3"), w2: rgb("#e6ecf5"), w3: rgb("#fffefd"),
    // Indicator LED & stars
    led0: rgb("#2c8a56"), led1: rgb("#66e393"),
    gold: rgb("#ffe07d"),
    sky: rgb("#89d4ff"),
    W: rgb("#fffefd")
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

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function star(x, y, r, col) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(x, y, C.W);
      for (let k = 1; k <= r; k++) {
        px(x - k, y, k === r ? col : C.W);
        px(x + k, y, k === r ? col : C.W);
        px(x, y - k, k === r ? col : C.W);
        px(x, y + k, k === r ? col : C.W);
      }
    }, C.d1);
  }

  function drawScene(t) {
    const ph = t / PERIOD * Math.PI * 2;

    // Tiny guiding stars twinkling along tracking sky direction
    const tw1 = Math.sin(ph * 2) * 0.5 + 0.5;
    const tw2 = Math.cos(ph * 2 + 1.2) * 0.5 + 0.5;
    star(13, 14, 2 + Math.round(tw1 * 1.4), C.gold);
    star(24, 10, 1 + Math.round(tw2 * 1.2), C.sky);
    star(53, 14, 1 + Math.round(tw1 * 1.1), C.gold);

    // Dovetail aluminum mounting foot underneath
    part(() => {
      poly([[15, 51], [47, 51], [49, 57], [13, 57]], (x, y) => {
        if (y === 52) return C.s3;
        if (y <= 54) return x < 34 ? C.s2 : C.s1;
        return C.s0;
      });
      // Center tripod screw socket recess
      ell(31, 54, 2.5, 1.5, C.d0);
    });

    // Main compact anodized crimson-red rectangular body (3/4 view)
    part(() => {
      // Top bevel face
      poly([[15, 22], [41, 22], [50, 29], [14, 29]], (x, y) => {
        if (y === 23) return C.r4;
        return (x + y < 56) ? C.r3 : C.r2;
      });
      // Front face (red frame around matte black control face)
      poly([[14, 29], [46, 29], [46, 52], [14, 52]], (x, y) => {
        if (y === 29) return C.r4;
        if (x <= 16) return C.r3;
        if (x >= 44 || y >= 50) return C.r0;
        return C.r2;
      });
      // Black matte right side body backing
      poly([[46, 29], [54, 27], [54, 49], [46, 52]], (x, y) => (y < 36 ? C.d2 : C.d0));
      // Recessed matte black faceplate panel on front
      poly([[17, 32], [42, 32], [42, 49], [17, 49]], (x, y) => {
        if (y === 32) return C.d0;
        return x < 28 ? C.d2 : C.d1;
      });
      // Corner hex silver bolts
      px(19, 34, C.s2); px(40, 34, C.s1);
      px(19, 47, C.s1); px(40, 47, C.s0);
      // Small green power indicator LED & black control slide switch
      const ledBright = Math.sin(ph * 4) > -0.2;
      px(21, 43, ledBright ? C.led1 : C.led0);
      px(22, 43, ledBright ? C.W : C.led0);
      px(21, 44, C.led0);
      // Small red/silver dial switch beside LED
      poly([[35, 42], [40, 42], [40, 45], [35, 45]], C.d0);
      px(37, 43, C.r3); px(38, 43, C.r2);
      // Polar alignment peep aperture
      ell(21, 38, 2.3, 2.3, C.d0);
      px(21, 37, C.sky);
    });

    // Side circular degree setting wheel / scale dial (right side, 3/4 ellipse)
    part(() => {
      // Knurled black outer housing collar
      ell(51, 39, 9.0, 11.2, (u, v) => {
        const ang = Math.atan2(v, u);
        const knurl = Math.sin(ang * 14) > 0.3;
        return u < -0.2 ? (knurl ? C.d3 : C.d2) : (knurl ? C.d1 : C.d0);
      });
      // Inner silver degree scale ring with radiating white tick marks (no numbers!)
      ell(52.5, 39, 6.8, 8.8, (u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.72) {
          const ang = Math.atan2(v, u);
          const tick = Math.abs(Math.sin(ang * 12)) > 0.90;
          return tick ? C.W : C.s0;
        }
        return v < -0.2 ? C.d2 : C.d0;
      });
      // Small silver central cap on side dial
      ell(52.5, 39, 2.2, 2.8, (u, v) => (u + v < 0 ? C.s3 : C.s1));
      // Subtle red index dot above side dial
      px(50, 29, C.r4);
      px(51, 29, C.r3);
    });

    // White rotating polar tracking shaft & flange projecting forward-upward!
    const rot = ph;
    const cx = 31, cy = 35;

    // Stationary silver base collar on body face
    part(() => {
      ell(cx, cy + 2, 10.5, 9.5, (u, v) => {
        return v < -0.1 ? C.s2 : C.s0;
      });
    });

    // Smoothly rotating white cylindrical axis hub + index arms (constant angular velocity!)
    part(() => {
      // Outer white flange disc
      ell(cx, cy, 9.2, 8.4, (u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.85) return u + v < 0 ? C.w2 : C.w0;
        return u * 0.4 + v * 0.5 < -0.1 ? C.w3 : C.w2;
      });
      // Radial twin slot grooves & crisp indicator vane rotating around center
      for (let r = 2; r <= 8.2; r += 0.5) {
        const x1 = cx + Math.cos(rot) * r;
        const y1 = cy + Math.sin(rot) * r * 0.9;
        px(x1, y1, C.r2);
        px(x1, y1 + 1, C.r0);

        const x2 = cx + Math.cos(rot + Math.PI * 2 / 3) * (r * 0.88);
        const y2 = cy + Math.sin(rot + Math.PI * 2 / 3) * (r * 0.78);
        px(x2, y2, C.s0);

        const x3 = cx + Math.cos(rot + Math.PI * 4 / 3) * (r * 0.88);
        const y3 = cy + Math.sin(rot + Math.PI * 4 / 3) * (r * 0.78);
        px(x3, y3, C.s0);
      }
      // Small brass/gold alignment screw revolving on the flange rim
      const bx = cx + Math.cos(rot) * 6.4;
      const by = cy + Math.sin(rot) * 5.7;
      ell(bx, by, 1.8, 1.7, (u, v) => (u + v < 0 ? C.gold : C.r1));

      // Second small silver bolt orbiting opposite side
      const bx2 = cx + Math.cos(rot + Math.PI) * 6.2;
      const by2 = cy + Math.sin(rot + Math.PI) * 5.5;
      ell(bx2, by2, 1.5, 1.4, C.d1);
    });

    // Protruding central white tracking shaft spindle pointing toward camera-up
    const tipX = cx + Math.cos(rot) * 1.4;
    const tipY = cy - 4 + Math.sin(rot) * 0.8;
    part(() => {
      // Shaft cylinder side
      poly([[cx - 4, cy - 1], [cx + 4, cy - 1], [tipX + 4, tipY], [tipX - 4, tipY]], (x) => {
        return x < cx ? C.w3 : x < cx + 2 ? C.w2 : C.w0;
      });
      // Top circular cap of white shaft
      ell(tipX, tipY, 4.2, 3.8, (u, v) => (u + v < -0.2 ? C.W : C.w2));
      // Rotating pointer line on end face of spindle
      for (let r = 0; r <= 3.4; r += 0.5) {
        px(tipX + Math.cos(rot) * r, tipY + Math.sin(rot) * r * 0.88, C.r2);
      }
      px(tipX, tipY, C.d1);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pocket_star_tracker_16bit;
},
function(){
const table_tennis_score_flip_16bit = (() => {
  // めくる卓球の赤青得点フリップ（文字なし） 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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

  const C = {
    K: rgb("#1a1524"),
    // Matte black triangular tabletop stand
    k0: rgb("#202130"), k1: rgb("#323447"), k2: rgb("#4a4e66"), k3: rgb("#6a708c"),
    // Silver binding rings
    m0: rgb("#6c768f"), m1: rgb("#a4b0c7"), m2: rgb("#dbe4f2"), m3: rgb("#fffefd"),
    // Red score cards (no text/numbers!)
    r0: rgb("#7d1828"), r1: rgb("#b82838"), r2: rgb("#e3424b"), r3: rgb("#ff7570"),
    // Blue score cards (no text/numbers!)
    b0: rgb("#18326b"), b1: rgb("#2656ad"), b2: rgb("#3b80e6"), b3: rgb("#78b4ff"),
    // Card paper edges & light backs
    p0: rgb("#aeb8cc"), p1: rgb("#dce3f0"), p2: rgb("#f5f8fc"),
    // Crisp white accent stripe / snap tick
    W: rgb("#fffefd"),
    fx: rgb("#ffe375")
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

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function drawRing(cx, cy) {
    part(() => {
      for (let a = 0; a < 20; a++) {
        const ang = -Math.PI * 0.85 + a / 19 * Math.PI * 1.45;
        const x = cx + Math.cos(ang) * 1.4;
        const y = cy + Math.sin(ang) * 3.8;
        const col = Math.sin(ang) < -0.35 ? C.m3 : (Math.cos(ang) < 0 ? C.m2 : C.m1);
        px(x, y, col);
        px(x + 1, y, Math.sin(ang) < -0.35 ? C.m2 : C.m0);
      }
    });
  }

  function drawCardPanel(x0, x1, topY, botY, ramp, skewBottom) {
    const [d0, d1, d2, d3] = ramp;
    const h = botY - topY;
    // White inner border card design (strictly no letters or digits!)
    poly([[x0, topY], [x1, topY], [x1 + skewBottom, botY], [x0 + skewBottom, botY]], (x, y) => {
      const u = (y - topY) / (h || 1);
      const sx = x0 + skewBottom * u;
      const ex = x1 + skewBottom * u;
      const fx = (x - sx) / ((ex - sx) || 1);
      if (u > 0.90) return C.p1;
      if (fx < 0.11 || fx > 0.89 || u < 0.08 || u > 0.84) {
        return d0;
      }
      // Subtle glossy card sheen band + solid bright inner frame (no text!)
      if (Math.abs(fx - 0.16) < 0.045 || Math.abs(fx - 0.84) < 0.045 || Math.abs(u - 0.14) < 0.035 || Math.abs(u - 0.78) < 0.035) {
        return C.p2;
      }
      if (u < 0.35 && fx < 0.55) return d3;
      if (u + fx * 0.45 < 0.88) return d2;
      return d1;
    });
    // Punch holes near top edge
    px(x0 + 5, topY + 2, C.k0);
    px(x0 + 6, topY + 2, C.k0);
    px(x1 - 6, topY + 2, C.k0);
    px(x1 - 5, topY + 2, C.k0);
  }

  function drawScene(t) {
    // Timeline: 0..14 rest -> 14..30 blue card lifts & flips over top forward -> 30..34 snap bounce -> 34..48 rest
    let flipAngle = 0; // 0 = upright resting at back/front? We flip a card from top-back forward down to front!
    let joltY = 0;
    let showSnap = false;
    if (t >= 10 && t < 30) {
      const u = (t - 10) / 20;
      // Snappy ease-in then fast whip down
      const eased = u < 0.35 ? (u / 0.35) * (u / 0.35) * 0.28 : 0.28 + Math.pow((u - 0.35) / 0.65, 1.8) * 0.72;
      flipAngle = eased * Math.PI;
    } else if (t >= 30 && t < 35) {
      flipAngle = Math.PI;
      joltY = t === 30 ? 2 : t === 31 ? 1 : t === 32 ? -1 : 0;
      showSnap = t <= 33;
    }

    const baseOff = joltY;

    // Matte black triangular A-frame tabletop stand (3/4 view)
    part(() => {
      // Back angled strut wing (visible on right side)
      poly([[52, 24 + baseOff], [60, 56 + baseOff], [54, 57 + baseOff], [48, 28 + baseOff]], (x, y) => {
        return x < 55 ? C.k2 : C.k0;
      });
      // Left side triangular strut edge
      poly([[9, 24 + baseOff], [6, 56 + baseOff], [11, 56 + baseOff], [14, 24 + baseOff]], C.k1);
      // Lower flat base tray bar
      poly([[6, 53 + baseOff], [58, 53 + baseOff], [60, 57 + baseOff], [7, 57 + baseOff]], (x, y) => {
        if (y === 53 + baseOff) return C.k3;
        return y <= 55 + baseOff ? C.k1 : C.k0;
      });
      // Main slanted front backing board
      poly([[9, 23 + baseOff], [52, 23 + baseOff], [55, 53 + baseOff], [6, 53 + baseOff]], (x, y) => {
        if (y === 23 + baseOff) return C.k3;
        if (x < 12) return C.k2;
        return y < 40 ? C.k1 : C.k0;
      });
      // Thin center slate divider strip between red & blue stacks
      poly([[29, 25 + baseOff], [32, 25 + baseOff], [33, 52 + baseOff], [30, 52 + baseOff]], C.k0);
      px(30, 38 + baseOff, C.k2);
      px(31, 38 + baseOff, C.k2);
    });

    // Left stack: Red cards (thick layered card edges at bottom)
    part(() => {
      // Paper stack thickness behind red card
      poly([[11, 29 + baseOff], [29, 29 + baseOff], [30, 52 + baseOff], [10, 52 + baseOff]], C.p0);
      poly([[11, 28 + baseOff], [28, 28 + baseOff], [29, 50 + baseOff], [10, 50 + baseOff]], C.p2);
      drawCardPanel(11, 28, 26 + baseOff, 49 + baseOff, [C.r0, C.r1, C.r2, C.r3], 1);
    });

    // Right stack: Blue cards (layered stack waiting underneath)
    part(() => {
      poly([[34, 29 + baseOff], [51, 29 + baseOff], [53, 52 + baseOff], [35, 52 + baseOff]], C.p0);
      poly([[34, 28 + baseOff], [50, 28 + baseOff], [52, 50 + baseOff], [34, 50 + baseOff]], C.p2);
      drawCardPanel(33, 50, 26 + baseOff, 49 + baseOff, [C.b0, C.b1, C.b2, C.b3], 1.5);
    });

    // Silver spiral binding rings along top hinge bar
    drawRing(16, 23 + baseOff);
    drawRing(23, 23 + baseOff);
    drawRing(38, 23 + baseOff);
    drawRing(45, 23 + baseOff);

    // Animated flipping BLUE card swinging smoothly over the top rings forward & down!
    if (t >= 10 && t < 35) {
      const hingeY = 23 + baseOff;
      // cos(flipAngle): +1 is up behind top spine, 0 is pointing straight forward toward viewer, -1 is down resting on front
      const c = Math.cos(flipAngle);
      const s = Math.sin(flipAngle);
      const cardH = 22 * Math.abs(c);
      const flare = s * 5.0; // perspective widen as card flips toward camera!
      const lx = 33 - flare * 0.4;
      const rx = 50 + flare * 0.6;
      const tilt = Math.round(flare * 0.35);

      if (cardH >= 2) {
        part(() => {
          if (c > 0) {
            // Back side of card lifting upward over the top spine
            const topY = hingeY - cardH;
            poly([[lx, topY], [rx, topY], [50, hingeY + 2], [33, hingeY + 2]], (x, y) => {
              const u = (y - topY) / (cardH + 2);
              if (u < 0.12 || x < lx + 2 || x > rx - 2) return C.p0;
              return u < 0.55 ? C.p2 : C.p1;
            });
          } else {
            // Front blue face slamming downward forward onto the stack
            const botY = hingeY + 3 + cardH;
            poly([[33, hingeY + 3], [50, hingeY + 3], [rx + 1.5 + tilt, botY], [lx + 1.5 + tilt, botY]], (x, y) => {
              const u = (y - hingeY - 3) / (cardH || 1);
              const sx = 33 + (lx + 1.5 + tilt - 33) * u;
              const ex = 50 + (rx + 1.5 + tilt - 50) * u;
              const fx = (x - sx) / ((ex - sx) || 1);
              if (u > 0.90) return C.p2;
              if (fx < 0.11 || fx > 0.89 || u < 0.08 || u > 0.84) return C.b0;
              if (Math.abs(fx - 0.16) < 0.045 || Math.abs(fx - 0.84) < 0.045 || Math.abs(u - 0.15) < 0.04 || Math.abs(u - 0.78) < 0.04) {
                return C.W;
              }
              return u < 0.45 ? C.b3 : C.b2;
            });
          }
        });
      } else {
        // Edge-on thin white-blue card edge crossing horizontal peak!
        part(() => {
          poly([[lx, hingeY - 2], [rx + 2, hingeY - 2], [rx + 2, hingeY + 1], [lx, hingeY + 1]], C.W);
        });
      }
    }

    // Crisp action motion flicks when blue card snaps down cleanly!
    if (showSnap) {
      part(() => {
        px(54, 48, C.fx); px(56, 46, C.fx); px(57, 45, C.W);
        px(55, 51, C.fx); px(58, 50, C.W);
        px(31, 47, C.fx); px(29, 45, C.W);
      }, C.k0);
    }

    // Subtle gleaming spark on hinge edge to keep top lively across all frames
    const gleam = Math.sin(t / PERIOD * Math.PI * 2) * 0.5 + 0.5;
    if (gleam > 0.6) {
      part(() => {
        px(38, 18 + baseOff, C.W);
        px(37, 19 + baseOff, C.p2); px(39, 19 + baseOff, C.p2);
        px(38, 20 + baseOff, C.p2);
      }, C.k0);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return table_tennis_score_flip_16bit;
},
function(){
const bamboo_outrigger_canoe_16bit = (() => {
  // 横木浮きが付いたアウトリガー舟 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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

  const C = {
    K: rgb("#241724"),
    // Carved teak wood canoe hull
    w0: rgb("#422015"), w1: rgb("#6e3820"), w2: rgb("#9e5a33"), w3: rgb("#c9814c"), w4: rgb("#e6a873"),
    // Bamboo float & crossbeams
    b0: rgb("#6e5620"), b1: rgb("#a68a38"), b2: rgb("#d6bd5c"), b3: rgb("#f2e391"),
    // Lashings
    cord: rgb("#382112"),
    // Red billowing triangular sail
    s0: rgb("#7d1820"), s1: rgb("#b8292e"), s2: rgb("#e6493e"), s3: rgb("#ff7961"), s4: rgb("#ffb59e"),
    // Blue ocean wave & sea foam
    a0: rgb("#164680"), a1: rgb("#2471b5"), a2: rgb("#49a3de"), a3: rgb("#89d1f5"),
    W: rgb("#fffefd")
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

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      px(x, y, c);
      if (w >= 2) { px(x, y + 1, c); }
    }
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function drawScene(t) {
    const ph = t / PERIOD * Math.PI * 2;
    const bob = Math.sin(ph) * 1.8;
    const billow = 3.0 + Math.sin(ph * 2) * 1.4;
    const by = Math.round(bob);

    // Back ocean wave edge behind hull
    part(() => {
      for (let x = 10; x <= 57; x++) {
        const u = (x - 10) / 47;
        const env = Math.sin(u * Math.PI);
        const crest = 46 - env * 2.5 + Math.sin(u * 10 + ph * 2) * 1.4;
        for (let y = Math.floor(crest); y <= 52; y++) {
          px(x, y, y < crest + 1.5 ? C.a3 : C.a1);
        }
      }
    }, C.a0);

    // Rigging stay lines behind sail
    part(() => {
      seg(32, 11 + by, 14, 39 + by, C.cord, 1);
      seg(32, 11 + by, 54, 38 + by, C.cord, 1);
    }, C.K);

    // Slender wooden mast & fluttering little red pennant
    part(() => {
      seg(32, 10 + by, 33, 44 + by, C.w2, 2);
      seg(31, 11 + by, 32, 43 + by, C.w3, 1);
      // Fluttering pennant flag at tip
      for (let i = 0; i < 8; i++) {
        const wy = 11 + by + Math.round(Math.sin(ph * 3 + i * 0.8) * 1.1);
        px(31 - i, wy, i < 4 ? C.s2 : C.s3);
        if (i < 5) px(31 - i, wy + 1, C.s1);
      }
    });

    // Billowing red triangular lateen sail curving full with sea breeze!
    part(() => {
      for (let y = 12 + by; y <= 38 + by; y++) {
        const v = (y - (12 + by)) / 26;
        // Left edge bows right-forward under wind
        const xL = 33 - (1 - v) * 2 + Math.sin(v * Math.PI) * (-billow * 0.3);
        // Right trailing edge swells outward dramatically
        const xR = 33 + v * 21 + Math.sin(v * Math.PI) * (billow + 2.5);
        for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
          const u = (x - xL) / ((xR - xL) || 1);
          const seam = (Math.abs((y - by - 12) % 7) < 0.8);
          const swell = Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
          let col = C.s2;
          if (seam) col = C.s0;
          else if (swell > 0.72 && u > 0.25 && u < 0.72) col = C.s4;
          else if (u < 0.32 || v < 0.25) col = C.s3;
          else if (u > 0.82 || v > 0.86) col = C.s0;
          else if (u > 0.65) col = C.s1;
          px(x, y, col);
        }
      }
      // Subtle curved bottom bamboo boom spar on sail edge
      seg(31, 38 + by, 54 + Math.round(billow * 0.2), 38 + by, C.b2, 1);
    });

    // Hand-carved long wooden canoe hull
    part(() => {
      const hullTop = [[10, 39 + by], [15, 42 + by], [49, 42 + by], [57, 36 + by]];
      const hullBot = [[54, 43 + by], [48, 49 + by], [17, 49 + by], [11, 44 + by]];
      poly(hullTop.concat(hullBot), (x, y) => {
        const yy = y - (42 + by);
        if (yy < 1) return C.w4;
        if (yy < 3) return x < 34 ? C.w3 : C.w2;
        if (yy < 5) return C.w1;
        return C.w0;
      });
      // Decorative upturned carved bow prow at right
      poly([[53, 40 + by], [58, 34 + by], [59, 36 + by], [55, 42 + by]], C.w3);
      px(58, 35 + by, C.s2); // painted red bow accent
      px(57, 37 + by, C.b3); // gold carved band
      // Dark interior hollow cockpit
      poly([[18, 41 + by], [46, 41 + by], [45, 43 + by], [19, 43 + by]], C.w0);
      // Small wooden cross-seat thwarts
      px(25, 42 + by, C.w3); px(26, 42 + by, C.w3);
      px(39, 42 + by, C.w3); px(40, 42 + by, C.w3);
      // Decorative white-red carved stripe along hull side
      seg(15, 44 + by, 50, 44 + by, C.b3, 1);
    });

    // Two protruding bamboo outrigger arms (iako) reaching foreground-left-bottom
    part(() => {
      seg(24, 42 + by, 18, 52 + by, C.b2, 2);
      seg(25, 42 + by, 19, 52 + by, C.b3, 1);
      seg(41, 42 + by, 35, 52 + by, C.b2, 2);
      seg(42, 42 + by, 36, 52 + by, C.b3, 1);
      // Dark cord lashings wrapping joints
      px(23, 44 + by, C.cord); px(24, 44 + by, C.cord);
      px(40, 44 + by, C.cord); px(41, 44 + by, C.cord);
      px(19, 51 + by, C.cord); px(20, 51 + by, C.cord);
      px(36, 51 + by, C.cord); px(37, 51 + by, C.cord);
    });

    // Foreground bamboo outrigger float (ama) gliding along waves
    part(() => {
      poly([[9, 51 + by], [41, 51 + by], [46, 52 + by], [41, 54 + by], [10, 54 + by]], (x, y) => {
        if (y === 51 + by) return C.b3;
        if (y === 52 + by) return (x % 9 === 0) ? C.b0 : C.b2;
        return C.b1;
      });
    });

    // Sculpted rolling blue ocean wave ribbon in foreground + bow spray!
    part(() => {
      for (let x = 8; x <= 59; x++) {
        const u = (x - 8) / 51;
        const env = Math.sin(u * Math.PI);
        const top = 53 - Math.sin(u * 14 + ph * 2.0) * 1.8 - env * 1.5;
        const bot = 57 + env * 2.2 + Math.cos(u * 9 - ph * 2.0) * 1.1;
        for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
          let col = C.a1;
          if (y < top + 1.1) col = (Math.sin(x * 0.6 + ph * 2) > 0.15) ? C.W : C.a3;
          else if (y < top + 2.6) col = C.a2;
          else if (y > bot - 1.3) col = C.a0;
          px(x, y, col);
        }
      }
      // Crisp white sea spray droplets bursting at the bow & float tip!
      const sOff = (t % 12) / 12;
      px(55 + sOff * 4, 48 - Math.sin(sOff * Math.PI) * 5, C.W);
      px(53 + sOff * 5, 49 - Math.sin(sOff * Math.PI) * 3, C.a3);
      px(45 + ((t + 6) % 12) / 12 * 3, 50 - Math.sin(((t + 6) % 12) / 12 * Math.PI) * 3, C.W);
    }, C.K);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_outrigger_canoe_16bit;
},
function(){
const hex_honeycomb_aluminum_16bit = (() => {
  // 軽量な銀色のアルミハニカム材 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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

  const C = {
    K: rgb("#1f2536"),
    // Deep recessed hollow aluminum cell shades
    d0: rgb("#2b3347"), d1: rgb("#3e4961"), d2: rgb("#586682"),
    // Mid aluminum foil wall panels
    m0: rgb("#6d7b99"), m1: rgb("#8998b5"), m2: rgb("#a8b7d1"),
    // Bright machined silver edges
    s0: rgb("#c2cfe3"), s1: rgb("#dce6f5"), s2: rgb("#f0f6ff"),
    // Glinting cool sky-silver sweep highlight
    g0: rgb("#b8e0ff"),
    W: rgb("#fffefd")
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

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function drawLine(x0, y0, x1, y1, colFn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      px(x, y, colFn(x, y));
    }
  }

  function hexVertices(cx, cy, rx, ry) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3); // flat-top hexes for crisp interlocking aerospace look
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return pts;
  }

  function drawSpark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(x, y, C.W);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? C.g0 : C.W;
        px(x - k, y, c);
        px(x + k, y, c);
        px(x, y - k, c);
        px(x, y + k, c);
      }
    }, C.d1);
  }

  // Isometric cluster of precision honeycomb cells filling ~80% of canvas!
  const RX = 8.8;
  const RY = 7.0;
  const DEPTH = 15;
  const CELLS = [];
  // Build clean 3-ring honeycomb footprint around (34, 27)
  const colPitch = RX * 1.5;
  const rowPitch = RY * Math.sqrt(3);
  for (let c = -2; c <= 2; c++) {
    for (let r = -2; r <= 2; r++) {
      const q = c;
      const s = r - Math.floor((c - (c & 1)) / 2);
      const dist = (Math.abs(q) + Math.abs(s) + Math.abs(q + s)) / 2;
      if (dist <= 1.7 || (Math.abs(c) === 2 && (r === -1 || r === 0))) {
        const cx = 34 + c * colPitch;
        const cy = 27.5 + (r + (c & 1) * 0.5) * rowPitch;
        if (cx > 10 && cx < 58 && cy > 11 && cy < 45) {
          CELLS.push({ cx, cy, c, r });
        }
      }
    }
  }
  // Sort back-to-front by Y so lower cells overlap upper walls properly
  CELLS.sort((a, b) => a.cy - b.cy);

  function drawScene(t) {
    // Diagonal metallic light sweep position running smoothly top-left -> bottom-right
    const sweepPos = -20 + (t / PERIOD) * 140;
    const sweepColor = (x, y, base) => {
      const d = Math.abs((x * 0.85 + y * 1.05) - sweepPos);
      if (d < 2.2) return C.W;
      if (d < 5.0) return C.s2;
      if (d < 8.5) return C.g0;
      return base;
    };

    // Draw full extruded metallic honeycomb slab with dark outline
    part(() => {
      // Lower extruded aluminum base walls for each cell (gives real 3D machined thickness!)
      for (const cell of CELLS) {
        const vTop = hexVertices(cell.cx, cell.cy, RX, RY);
        const vBot = hexVertices(cell.cx, cell.cy + DEPTH, RX, RY);
        // Front 3 faces (indices 0->1, 1->2, 2->3)
        poly([vTop[0], vTop[1], vBot[1], vBot[0]], (x, y) => {
          const base = (y - cell.cy > DEPTH * 0.72) ? C.m0 : ((x + y) % 3 === 0 ? C.m1 : C.m2);
          return sweepColor(x, y, base);
        });
        poly([vTop[1], vTop[2], vBot[2], vBot[1]], (x, y) => {
          const base = (y - cell.cy > DEPTH * 0.78) ? C.d1 : C.m1;
          return sweepColor(x, y, base);
        });
        poly([vTop[2], vTop[3], vBot[3], vBot[2]], (x, y) => {
          const base = (y - cell.cy > DEPTH * 0.65) ? C.d0 : C.d2;
          return sweepColor(x, y, base);
        });
        // Subtle brushed vertical foil corner creases
        drawLine(vTop[1][0], vTop[1][1], vBot[1][0], vBot[1][1], () => C.s1);
        drawLine(vTop[2][0], vTop[2][1], vBot[2][0], vBot[2][1], () => C.d0);
      }

      // Hollow inner faces & crisp silver bevel rims of every hex cell!
      for (const cell of CELLS) {
        const outer = hexVertices(cell.cx, cell.cy, RX, RY);
        const inner = hexVertices(cell.cx, cell.cy, RX - 1.55, RY - 1.3);
        const floor = hexVertices(cell.cx, cell.cy + DEPTH * 0.7, RX - 1.55, RY - 1.3);

        // Dark recessed hollow bottom floor
        poly(inner, C.d0);
        // Interior shaded aluminum back walls (upper-left, upper-middle, upper-right)
        poly([inner[3], inner[4], floor[4], floor[3]], (x, y) => {
          return sweepColor(x, y, y < cell.cy + 1 ? C.m2 : C.m1);
        });
        poly([inner[4], inner[5], floor[5], floor[4]], (x, y) => {
          return sweepColor(x, y, y < cell.cy + 2 ? C.m0 : C.d2);
        });
        poly([inner[5], inner[0], floor[0], floor[5]], (x, y) => {
          return sweepColor(x, y, y < cell.cy + 1 ? C.d2 : C.d1);
        });
        // Subtle interior vertical crease highlight
        drawLine(inner[4][0], inner[4][1], inner[4][0], Math.min(cell.cy + RY - 1, floor[4][1]), (x, y) => sweepColor(x, y, C.m2));

        // Top sharp machined aluminum foil rim
        for (let i = 0; i < 6; i++) {
          const j = (i + 1) % 6;
          poly([outer[i], outer[j], inner[j], inner[i]], (x, y) => {
            const base = (i === 3 || i === 4) ? C.s2 : (i === 2 || i === 5) ? C.s1 : C.s0;
            return sweepColor(x, y, base);
          });
        }
        // Razor edge specular rim line
        for (let i = 0; i < 6; i++) {
          const j = (i + 1) % 6;
          drawLine(outer[i][0], outer[i][1], outer[j][0], outer[j][1], (x, y) => {
            const base = (i === 3 || i === 4) ? C.s2 : C.s0;
            return sweepColor(x, y, base);
          });
        }
      }
    });

    // Crisp metal edge sparkle glints jumping along vertices as the diagonal sheen sweeps across
    const spots = [
      [21, 22, 11],
      [34, 18, 17],
      [44, 25, 25],
      [29, 36, 29],
      [46, 39, 34]
    ];
    for (const [sx, sy, peak] of spots) {
      const dist = Math.abs(t - peak);
      const wrap = Math.min(dist, PERIOD - dist);
      if (wrap <= 4) {
        drawSpark(sx, sy, 3 - Math.floor(wrap * 0.65));
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hex_honeycomb_aluminum_16bit;
},
function(){
const electric_bottle_sterilizer_16bit = (() => {
  // 哺乳瓶を蒸すドーム型除菌家電 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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

  const C = {
    K: rgb("#20293d"),
    // Appliance white body
    w0: rgb("#9aa8bf"), w1: rgb("#c4d0e3"), w2: rgb("#e3ebf7"), w3: rgb("#f7faff"), W: rgb("#fffefd"),
    // Pastel sky-blue appliance trim & lid knob
    b0: rgb("#3878a8"), b1: rgb("#5fa5d6"), b2: rgb("#94cdf0"), b3: rgb("#c9ecfc"),
    // Transparent dome glass tints
    g0: rgb("#7ca8c9"), g1: rgb("#b4daf2"), g2: rgb("#dcf4ff"),
    // Inside baby bottle glass & milk/warm tint
    bt0: rgb("#94acc4"), bt1: rgb("#cfe0f0"), bt2: rgb("#eff6fc"),
    // Nipple silicone & bottle collars
    np0: rgb("#c48f60"), np1: rgb("#e6b685"), np2: rgb("#f7dbb7"),
    colBlue: rgb("#55a0d4"), colBlueHi: rgb("#99d4f7"),
    colPink: rgb("#e68599"), colPinkHi: rgb("#ffc2cf"),
    // Indicator LED & feet
    led0: rgb("#288a68"), led1: rgb("#63e6b4"),
    st0: rgb("#bfd6e8"), st1: rgb("#e8f4fc")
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

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function drawBottle(cx, collarCol, collarHi) {
    part(() => {
      // Clear glass bottle body
      poly([[cx - 5, 29], [cx + 5, 29], [cx + 5, 43], [cx - 5, 43]], (x, y) => {
        if (x <= cx - 3) return C.W;
        if (x === cx - 2) return C.bt2;
        if (x >= cx + 3) return C.bt0;
        // Subtle blue horizontal measurement ticks (no numbers!)
        if ((y === 33 || y === 36 || y === 39) && x >= cx - 1 && x <= cx + 1) return C.b1;
        return C.bt1;
      });
      // Rounded bottle shoulder
      poly([[cx - 5, 29], [cx - 3.5, 26], [cx + 3.5, 26], [cx + 5, 29]], (x) => (x < cx ? C.W : C.bt1));
      // Colored screw collar ring
      poly([[cx - 4.2, 23], [cx + 4.2, 23], [cx + 4.2, 26.5], [cx - 4.2, 26.5]], (x, y) => {
        if (y <= 24 && x < cx + 1) return collarHi;
        return collarCol;
      });
      // Rounded silicone nipple tip
      ell(cx, 20.5, 2.5, 3.0, (u, v) => (u + v < -0.2 ? C.np2 : u > 0.3 ? C.np0 : C.np1));
      poly([[cx - 3.2, 22], [cx + 3.2, 22], [cx + 3.5, 23.5], [cx - 3.5, 23.5]], (x) => (x < cx ? C.np2 : C.np1));
    });
  }

  function drawSparkle(x, y, r, col) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(x, y, C.W);
      for (let k = 1; k <= r; k++) {
        px(x - k, y, k === r ? col : C.W);
        px(x + k, y, k === r ? col : C.W);
        px(x, y - k, k === r ? col : C.W);
        px(x, y + k, k === r ? col : C.W);
      }
    }, C.b0);
  }

  function drawScene(t) {
    const ph = t / PERIOD * Math.PI * 2;
    const domeCx = 34, domeCy = 41, domeRx = 18.5, domeRy = 27.5;

    // Appliance bottom rubber feet
    part(() => {
      poly([[16, 56], [22, 56], [21, 59], [17, 59]], C.b0);
      poly([[46, 56], [52, 56], [51, 59], [47, 59]], C.b0);
    });

    // Subtle interior sky-blue steam chamber backdrop inside dome
    part(() => {
      for (let y = 14; y <= 42; y++) {
        const v = (y - domeCy) / domeRy;
        if (v < -1 || v > 1) continue;
        const hw = domeRx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let x = Math.ceil(domeCx - hw); x <= Math.floor(domeCx + hw); x++) {
          const edge = Math.abs(x - domeCx) > hw - 1.8 || y < 16;
          px(x, y, edge ? C.g1 : C.g2);
        }
      }
    }, C.b0);

    // Subtle rising back steam inside dome
    for (let i = 0; i < 6; i++) {
      const u = ((t / PERIOD) + i * 0.17) % 1;
      const sx = 24 + (i % 3) * 10 + Math.sin(u * Math.PI * 2 + i) * 3.0;
      const sy = 42 - u * 24;
      const r = 2.6 + Math.sin(u * Math.PI) * 2.2;
      ell(sx, sy, r, r * 0.85, (uu, vv) => (uu * uu + vv * vv < 0.45 ? C.W : C.st1));
    }

    // Two baby bottles standing side-by-side inside the clear dome
    drawBottle(27.5, C.colBlue, C.colBlueHi);
    drawBottle(40.5, C.colPink, C.colPinkHi);

    // Soft bright white steam puffs swirling across bottom & sides inside dome (leaving bottles legible!)
    const puffs = [
      { bx: 21, off: 0.05, r: 3.6 },
      { bx: 34, off: 0.25, r: 4.0 },
      { bx: 47, off: 0.48, r: 3.5 },
      { bx: 24, off: 0.65, r: 3.0 },
      { bx: 44, off: 0.82, r: 3.2 },
      { bx: 34, off: 0.90, r: 3.2 }
    ];
    for (const p of puffs) {
      const u = ((t / PERIOD) + p.off) % 1;
      if (u > 0.88) continue;
      const sx = p.bx + Math.sin(u * Math.PI * 2 + p.off * 8) * 2.2;
      const sy = 42 - u * 18;
      // Keep puffs concentrated near bottom plate & arching softly around upper sides
      const rr = p.r * (0.65 + Math.sin(u * Math.PI) * 0.45);
      // Clip strictly inside dome
      for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
        for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
          const xx = Math.round(sx + dx), yy = Math.round(sy + dy);
          if (yy >= 42 || yy <= 15) continue;
          const du = (xx - domeCx) / (domeRx - 1.5), dv = (yy - domeCy) / (domeRy - 1.5);
          if (du * du + dv * dv > 0.96) continue;
          const d = Math.hypot(dx, dy) / rr;
          if (d <= 1.0 && (u < 0.35 || Math.abs(xx - 34) > 3 || yy > 36 || d < 0.55)) {
            px(xx, yy, d < 0.62 ? C.W : C.st1);
          }
        }
      }
    }

    // Crisp transparent dome rim & moving glossy curved glass reflection
    part(() => {
      // Bottom rim lip of clear dome
      poly([[15, 40], [53, 40], [53, 42.5], [15, 42.5]], (x) => (x < 32 ? C.W : C.g1));
      // Curved left highlight arc sweeping slightly
      const shineShift = Math.sin(ph) * 0.8;
      for (let y = 17; y <= 38; y++) {
        const v = (y - domeCy) / domeRy;
        const hw = domeRx * Math.sqrt(Math.max(0, 1 - v * v));
        px(domeCx - hw + 2.8 + shineShift, y, C.W);
        if (y >= 20 && y <= 34) px(domeCx - hw + 3.8 + shineShift, y, C.g2);
        px(domeCx + hw - 2.0, y, C.g1);
      }
      // Subtle dome outline contour line
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.04) {
        px(domeCx + Math.cos(a) * domeRx, domeCy + Math.sin(a) * domeRy, C.b1);
      }
    }, C.K);

    // Cute round pastel sky-blue top handle knob
    part(() => {
      ell(34, 12.5, 4.8, 3.2, (u, v) => (u + v < -0.25 ? C.b3 : v > 0.4 ? C.b0 : C.b2));
      poly([[30.5, 14], [37.5, 14], [38, 16], [30, 16]], (x) => (x < 34 ? C.b2 : C.b0));
    });

    // Main smooth rounded white & sky-blue sterilizer heater base
    part(() => {
      // Upper sky-blue collar bezel where dome seats
      poly([[14, 42], [54, 42], [55, 46], [13, 46]], (x, y) => {
        if (y === 42) return C.b3;
        return x < 34 ? C.b2 : C.b1;
      });
      // Smooth white rounded body shell
      poly([[13, 45], [55, 45], [53, 57], [15, 57]], (x, y) => {
        if (y === 45) return C.W;
        if (x < 19) return C.W;
        if (x < 28) return C.w3;
        if (x > 47 || y >= 55) return C.w0;
        if (y >= 52) return C.w1;
        return C.w2;
      });
      // Decorative pastel sky-blue recessed front band
      poly([[22, 48], [46, 48], [46, 54], [22, 54]], (x, y) => {
        if (y === 48) return C.b3;
        return y >= 53 ? C.b0 : C.b2;
      });
      // Round white power button in center
      ell(34, 51, 3.0, 2.5, (u, v) => (u + v < 0 ? C.W : C.w1));
      // Subtle glowing power status LED beside button
      const ledOn = Math.sin(ph * 2) > -0.2;
      px(26, 51, ledOn ? C.led1 : C.led0);
      px(27, 51, ledOn ? C.W : C.led0);
      // Small steam-heat dot accents on right
      px(41, 51, C.b0);
      px(43, 51, C.b0);
    });

    // Crisp cleanliness sparkles twinkling outside dome!
    const s1 = Math.max(0, Math.sin(ph * 2));
    const s2 = Math.max(0, Math.sin(ph * 2 + 2.1));
    const s3 = Math.max(0, Math.sin(ph * 2 + 4.2));
    if (s1 > 0.2) drawSparkle(15, 22, 1 + Math.round(s1 * 2.2), C.b2);
    if (s2 > 0.2) drawSparkle(53, 25, 1 + Math.round(s2 * 2.2), C.b3);
    if (s3 > 0.2) drawSparkle(48, 12, 1 + Math.round(s3 * 1.8), C.b2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_bottle_sterilizer_16bit;
},
function(){
const plaza_drinking_spout_arc_16bit = (() => {
  // 放物線の水が跳ねる広場の水盤 12fps・48コマ
  const N = 68;
  const PERIOD = 48;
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

  const C = {
    K: rgb("#232233"),
    // Carved warm plaza limestone/stone basin
    s0: rgb("#5c5d6e"), s1: rgb("#878594"), s2: rgb("#b5b0b8"), s3: rgb("#d9d3ce"), s4: rgb("#f2ece4"),
    // Subtle aged stone moss accent
    ms0: rgb("#4b6e49"), ms1: rgb("#729963"),
    // Aged bronze water nozzle spout
    br0: rgb("#422e1d"), br1: rgb("#705130"), br2: rgb("#a67c46"), br3: rgb("#dbb26e"),
    // Clear plaza fountain water & ripples
    a0: rgb("#164b8a"), a1: rgb("#2475c2"), a2: rgb("#4daae8"), a3: rgb("#93daf7"), a4: rgb("#d6f5ff"),
    W: rgb("#fffefd")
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

  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function drawScene(t) {
    const ph = t / PERIOD * Math.PI * 2;
    const cx = 34;

    // Carved stone pedestal base & fluted column
    part(() => {
      // Wide stepped octagonal pedestal plinth
      poly([[22, 54], [46, 54], [48, 58], [20, 58]], (x, y) => {
        if (y === 54) return C.s3;
        return x < 31 ? C.s2 : x > 41 ? C.s0 : C.s1;
      });
      poly([[25, 51], [43, 51], [45, 54], [23, 54]], (x, y) => (y === 51 ? C.s4 : x < 34 ? C.s3 : C.s1));
      // Fluted supporting stone pillar
      poly([[28, 42], [40, 42], [42, 51], [26, 51]], (x) => {
        const flute = Math.sin((x - 28) * 1.4);
        if (x < 31) return flute > 0 ? C.s4 : C.s2;
        if (x < 37) return flute > 0 ? C.s3 : C.s1;
        return C.s0;
      });
      // Tiny moss tuft along pedestal foot
      px(23, 54, C.ms1); px(24, 55, C.ms0); px(45, 55, C.ms0);
    });

    // Sculpted circular stone receiving bowl (lower rounded belly + broad thick rim)
    part(() => {
      // Lower curved stone bowl underside
      for (let y = 34; y <= 46; y++) {
        const v = (y - 34) / 12;
        const hw = 22 * Math.sqrt(Math.max(0.08, 1 - v * v * 0.85));
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          // Carved decorative ribs curving along belly
          const rib = Math.sin(u * 10) > 0.45 ? 0.14 : 0;
          const light = -0.45 * u - 0.55 * v + 0.5 + rib;
          let col = C.s1;
          if (light > 0.58) col = C.s3;
          else if (light > 0.28) col = C.s2;
          else if (light < -0.1) col = C.s0;
          px(x, y, col);
        }
      }
      // Subtle weathered rim moss patch
      px(17, 39, C.ms1); px(18, 40, C.ms0);

      // Thick rounded stone rim ellipse (top surface)
      ell(cx, 33.5, 24.0, 9.2, (u, v) => {
        if (v < -0.25 && u < 0.4) return C.s4;
        if (u + v < 0.1) return C.s3;
        if (u + v > 0.65) return C.s1;
        return C.s2;
      });
    });

    // Inner recessed clear rippling water pool inside the basin!
    part(() => {
      const impX = 36, impY = 33.5;
      ell(cx, 33.5, 19.6, 6.4, (u, v, x, y) => {
        const d = Math.hypot(x - impX, (y - impY) * 2.5);
        const ripple = Math.sin(d * 1.15 - ph * 4.0);
        if (v < -0.65) return C.a0; // deep shadowed rim wall
        if (d < 3.6) return ripple > 0 ? C.W : C.a4;
        if (ripple > 0.65) return C.a4;
        if (ripple > 0.25) return C.a3;
        if (Math.hypot(u, v) > 0.85) return C.a0;
        return (x + y) % 5 === 0 ? C.a2 : C.a1;
      });
    }, C.s0);

    // Ornate stone mounting block & aged-bronze drinking spout on the left rim!
    part(() => {
      poly([[10, 23], [16, 23], [17, 33], [9, 33]], (x, y) => {
        if (y === 23) return C.s4;
        return x < 13 ? C.s3 : C.s1;
      });
      // Curved carved top finial on spout post
      ell(13, 22.5, 3.6, 2.5, (u, v) => (u + v < -0.2 ? C.s4 : C.s2));
      // Aged bronze protruding nozzle angled upward-right
      poly([[14, 26], [20, 23], [21, 25], [15, 29]], (x, y) => (y < 26 ? C.br3 : C.br1));
      px(20, 23, C.br3);
      px(21, 24, C.br0);
    });

    // Graceful parabolic water arc shooting from nozzle (20, 24) to pool center (36, 33)!
    part(() => {
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = 20 + u * 16.0;
        // High sweeping elegant parabola curving up to y~12.5!
        const y = 24 + (33.5 - 24) * u - Math.sin(u * Math.PI) * 16.5;
        const thick = 1.65 - Math.abs(u - 0.5) * 0.45;
        const pulse = Math.sin(u * 18 - ph * 5.0);
        for (let dy = -Math.ceil(thick); dy <= Math.ceil(thick); dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (Math.hypot(dx, dy) > thick + 0.15) continue;
            let col = C.a2;
            if (dy < -0.3 || pulse > 0.65) col = C.W;
            else if (pulse > 0.1) col = C.a4;
            else if (dy > 0.8) col = C.a1;
            else col = C.a3;
            px(x + dx, y + dy, col);
          }
        }
      }
      // Sparkling droplets flying cleanly around peak and stream
      const d1 = (t / 12) % 1;
      px(22 + d1 * 14, 15 - Math.sin(d1 * Math.PI) * 3.5, C.W);
      const d2 = ((t + 6) / 12) % 1;
      px(27 + d2 * 11, 20 - Math.sin(d2 * Math.PI) * 4.5, C.a4);
    }, C.a0);

    // Lively white splash crown & flying droplets bursting at pool center (36, 33)!
    part(() => {
      for (let k = 0; k < 7; k++) {
        const cycle = ((t / PERIOD) * 4 + k / 7) % 1;
        const ang = -Math.PI * 0.88 + (k / 6) * Math.PI * 0.76;
        const speed = 4.5 + (k % 3) * 2.2;
        const sx = 36 + Math.cos(ang) * (cycle * speed * 1.6);
        const sy = 33 + Math.sin(ang) * (cycle * speed) + cycle * cycle * 6.5;
        if (cycle < 0.85) {
          px(sx, sy, cycle < 0.45 ? C.W : C.a4);
          if (cycle < 0.4) px(sx + 1, sy, C.a3);
        }
      }
      // Base white foam crown bubbling continuously right at stream impact
      const fw = 3.2 + Math.sin(ph * 6) * 0.8;
      ell(36, 33, fw, 1.8, (u, v) => (Math.hypot(u, v) < 0.65 ? C.W : C.a4));
    }, C.a1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    drawScene(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plaza_drinking_spout_arc_16bit;
}
]);
