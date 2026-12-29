window.pixelBatch("7231-16bit",[
function(){
const microfilm_reader_box_16bit = (() => {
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

  const K = rgb("#251728");
  const CR = ["#6e5d4d", "#96826b", "#bfaa8e", "#ded0b4", "#efe4cc", "#fbf4e3"].map(rgb);
  const CR_SH = ["#594a3d", "#7a6855", "#99856e"].map(rgb);
  const SCR = ["#122630", "#1b3947", "#265261", "#3a737f", "#64a6a6", "#a8d9cc", "#e8fff5"].map(rgb);
  const REEL = ["#171521", "#282538", "#3f3b54", "#635f7d", "#9692ad", "#d0cce0"].map(rgb);
  const METAL = ["#3b4152", "#626b82", "#95a1b8", "#ccd6e8", "#f2f7ff"].map(rgb);
  const FILM = rgb("#523a28");
  const FILM_HI = rgb("#9e7548");
  const LED_G = rgb("#5bf08a");
  const LED_D = rgb("#1e5e38");
  const BTN_O = rgb("#e86f38");
  const BTN_B = rgb("#468bd1");
  const BTN_Y = rgb("#f2c84b");
  const SLOT = rgb("#1f1924");
  const BRASS = rgb("#d4a442");
  const BRASS_HI = rgb("#ffe38a");
  const W = rgb("#fffef7");
  const LINE_C = rgb("#4f878e");
  const LINE_B = rgb("#9fe8d4");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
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

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawReel(cx, cy, rx, ry, angle) {
    part(() => {
      // Back rim thickness
      oval(cx, cy + 2, rx, ry, REEL[0]);
      oval(cx, cy + 1, rx, ry, REEL[1]);
      // Front flange disk with subtle top-left lighting
      oval(cx, cy, rx, ry, (x, y) => {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = dx * dx + dy * dy;
        if (d > 0.86) return dx + dy < 0 ? REEL[4] : REEL[1];
        const l = -0.45 * dx - 0.65 * dy + 0.35;
        return REEL[Math.max(1, Math.min(4, Math.floor(l * 3 + 1.5)))];
      });
      // Outer crisp metallic rim glint
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * 0.95 + i * 0.14;
        px(cx + Math.cos(a) * (rx - 0.6), cy + Math.sin(a) * (ry - 0.6), REEL[5]);
      }
      // Three rotating reel cutouts (amber film peeks through inner ring)
      for (let s = 0; s < 3; s++) {
        const a0 = angle + s * (Math.PI * 2 / 3);
        const hx = cx + Math.cos(a0) * (rx * 0.56);
        const hy = cy + Math.sin(a0) * (ry * 0.56);
        oval(hx, hy, 2.1, 1.8, FILM);
        px(hx - 0.5, hy - 0.5, FILM_HI);
      }
      // Three highlight spokes
      for (let s = 0; s < 3; s++) {
        const a = angle + s * (Math.PI * 2 / 3) + Math.PI / 3;
        line(cx, cy, cx + Math.cos(a) * (rx - 1.5), cy + Math.sin(a) * (ry - 1.5), REEL[4]);
      }
      // Center metal hub pin
      oval(cx, cy, 2.4, 2.1, METAL[1]);
      oval(cx - 0.3, cy - 0.3, 1.6, 1.3, BRASS);
      px(cx - 1, cy - 1, BRASS_HI);
    }, K, 1);
  }

  function render(f) {
    const ph = f / 36 * Math.PI * 2;
    const scanY = 18 + Math.round((f / 36) * 24);
    const pulse = (f % 18) < 9 ? 1 : 0;

    // 1. Rear housing & side body
    part(() => {
      // Right side depth wall of main body
      poly([[47, 13], [59, 17], [59, 44], [47, 41]], (x, y) => {
        const t = (y - 13) / 31;
        return t < 0.25 ? CR_SH[2] : (t < 0.72 ? CR_SH[1] : CR_SH[0]);
      });
      // Vent slats on right side
      for (let i = 0; i < 4; i++) {
        line(50, 22 + i * 4, 56, 24 + i * 4, K);
        line(50, 23 + i * 4, 56, 25 + i * 4, CR[2]);
      }
      // Top slanted hood roof
      poly([[12, 13], [16, 9], [48, 9], [59, 17], [47, 13]], (x, y) => {
        return y <= 10 ? CR[5] : (x < 40 ? CR[4] : CR[3]);
      });
      // Main front angled hood frame
      poly([[12, 13], [48, 12], [50, 41], [9, 41]], (x, y) => {
        if (y <= 14) return CR[5];
        if (y >= 39) return CR[1];
        if (x <= 13) return CR[4];
        if (x >= 47) return CR[2];
        return CR[3];
      });
      // Top inner visor shade bar
      poly([[15, 13], [46, 13], [45, 17], [16, 17]], CR[0]);
      // Tiny nameplate trim
      rect(27, 10, 12, 2, CR[1]);
      line(28, 10, 38, 10, BRASS);
    }, K, 1);

    // 2. Recessed glowing microfilm screen
    part(() => {
      poly([[16, 16], [45, 16], [47, 38], [13, 38]], (x, y) => {
        const dist = Math.abs(y - scanY);
        const vig = (y < 19 || x < 17 || x > 44) ? -1 : 0;
        let idx = 2 + vig;
        if (dist <= 1) idx = 6;
        else if (dist <= 3) idx = 5;
        else if (dist <= 5) idx = 4;
        else if (dist <= 7) idx = 3;
        return SCR[Math.max(0, Math.min(6, idx))];
      });
      // Tiny glowing document columns & text lines scrolling softly
      const shift = Math.floor(f / 6) % 3;
      for (let row = 18; row <= 36; row += 3) {
        const y = row + (shift === 2 ? -1 : 0);
        if (y < 18 || y > 36) continue;
        const bright = Math.abs(y - scanY) <= 3;
        const lc = bright ? W : (Math.abs(y - scanY) <= 6 ? LINE_B : LINE_C);
        const w1 = (row % 6 === 0) ? 9 : 11;
        const w2 = (row % 9 === 0) ? 7 : 10;
        line(18, y, 18 + w1, y, lc);
        line(32, y, 32 + w2, y, lc);
      }
      // Faint center document fold line
      line(30, 17, 30, 37, SCR[1]);
      // Glass specular corner streak
      line(17, 20, 21, 17, SCR[5]);
      line(17, 22, 23, 17, SCR[6]);
      // Tiny illuminated focus arrow
      if (scanY >= 19 && scanY <= 35) {
        px(15, scanY, SCR[6]);
        px(45, scanY, SCR[6]);
      }
    }, K, 1);

    // 3. Lower sloped reader console deck & base
    part(() => {
      // Base bottom right side
      poly([[50, 41], [60, 43], [60, 54], [52, 59], [52, 50]], (x, y) => {
        return y < 48 ? CR_SH[2] : CR_SH[0];
      });
      // Sloped desktop console surface
      poly([[9, 41], [50, 41], [56, 51], [7, 51]], (x, y) => {
        return y < 44 ? CR[4] : (y < 48 ? CR[3] : CR[2]);
      });
      // Front vertical control fascia
      poly([[7, 51], [56, 51], [56, 58], [7, 58]], (x, y) => {
        if (y === 51) return CR[5];
        if (y >= 56) return CR[0];
        return CR[2];
      });
      // Dark rubber feet
      rect(10, 58, 6, 2, SLOT);
      rect(47, 58, 6, 2, SLOT);
      // Recessed glass film stage platen
      poly([[18, 43], [43, 43], [45, 49], [16, 49]], (x, y) => {
        return (x + y) % 7 === 0 ? METAL[3] : METAL[1];
      });
      // Translucent amber film strip moving across platen
      const fs = f % 6;
      for (let x = 16; x <= 44; x++) {
        px(x, 45, FILM);
        px(x, 46, (x + fs) % 5 === 0 ? FILM_HI : FILM);
        px(x, 47, FILM);
      }
      // Sprocket pin highlights along film strip
      for (let x = 17 + (fs % 3); x <= 43; x += 3) {
        px(x, 44, METAL[4]);
        px(x, 48, METAL[2]);
      }
      // Tactile front control buttons & dial
      rect(24, 53, 4, 3, BTN_O); px(24, 53, W);
      rect(29, 53, 4, 3, BTN_Y); px(29, 53, W);
      rect(34, 53, 4, 3, BTN_B); px(34, 53, W);
      // Small power LED indicator
      rect(41, 54, 2, 2, pulse ? LED_G : LED_D);
      if (pulse) px(41, 54, W);
      // Focus knob on right front
      oval(48, 54, 2.5, 2.2, REEL[2]);
      px(47, 53, METAL[4]);
      // Side metal guide rollers
      rect(14, 44, 2, 5, METAL[3]);
      rect(45, 44, 2, 5, METAL[3]);
    }, K, 1);

    // 4. Two foreground film guide arms & spinning black reels
    part(() => {
      line(14, 47, 14, 51, METAL[2], 2);
      line(46, 47, 46, 51, METAL[2], 2);
    }, K, 1);
    drawReel(16, 51, 8, 7, ph);
    drawReel(45, 51, 8, 7, ph + 0.7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return microfilm_reader_box_16bit;
},
function(){
const azure_tide_crescent_fx_16bit = (() => {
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

  const INK = rgb("#132042");
  const SEA = [
    "#0f214d",
    "#153a7a",
    "#1d5da8",
    "#288ad1",
    "#49bce8",
    "#91e4f7",
    "#dcf9ff",
    "#ffffff"
  ].map(rgb);

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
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

  function part(draw, edge = INK, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  }

  // Sweeping dynamic tidal crescent spine curling from lower-left up and over to right crest
  function arcPoint(t, ph) {
    const wave = Math.sin(ph + t * 4.5) * 1.0;
    const a = 3.92 - t * 3.85; // graceful tilted crescent slash
    const rx = 17.5 - Math.pow(Math.max(0, t - 0.65), 1.5) * 9.5;
    const ry = 17.2 - Math.pow(Math.max(0, t - 0.72), 1.5) * 8.0;
    const cx = 34.5 + Math.cos(ph) * 0.4;
    const cy = 35.0 + Math.sin(ph) * 0.4;
    return [
      cx + Math.cos(a) * (rx + wave * 0.35),
      cy - Math.sin(a) * (ry + wave * 0.35)
    ];
  }

  const sprays = [
    { t: 0.25, r: 1.5, sp: 1.15, ph: 0.05, tang: 0.8 },
    { t: 0.42, r: 2.0, sp: 1.35, ph: 0.38, tang: 1.4 },
    { t: 0.54, r: 1.3, sp: 1.6, ph: 0.72, tang: 1.0 },
    { t: 0.64, r: 2.2, sp: 1.2, ph: 0.18, tang: 1.6 },
    { t: 0.74, r: 1.6, sp: 1.45, ph: 0.55, tang: 1.9 },
    { t: 0.83, r: 2.0, sp: 1.1, ph: 0.86, tang: 2.1 },
    { t: 0.90, r: 2.4, sp: 1.3, ph: 0.29, tang: 2.4 },
    { t: 0.96, r: 1.7, sp: 1.55, ph: 0.64, tang: 2.8 },
    { t: 0.48, r: 1.1, sp: 1.4, ph: 0.92, tang: 0.6 },
    { t: 0.79, r: 1.2, sp: 1.25, ph: 0.44, tang: 1.7 }
  ];

  function render(f) {
    const ph = f / 32 * Math.PI * 2;
    const flow = f / 32;

    // 1. Dynamic curling crescent wave body with rich indigo-to-cyan striations
    part(() => {
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const p = arcPoint(t, ph);
        const p2 = arcPoint(Math.min(1, t + 0.02), ph);
        const tx = p2[0] - p[0], ty = p2[1] - p[1];
        const len = Math.hypot(tx, ty) || 1;
        const nx = ty / len, ny = -tx / len; // outward normal

        // Sharp tapering ends, thick dramatic surging belly
        const env = Math.sin(Math.pow(t, 0.75) * Math.PI);
        const surge = 1 + 0.10 * Math.sin(t * 9 - ph * 2);
        const halfW = (0.9 + 8.8 * env) * surge;
        const wSteps = Math.ceil(halfW * 2.2) + 2;

        for (let j = -wSteps; j <= wSteps; j++) {
          const u = j / wSteps; // -1 inner deep trough -> +1 outer bright crest
          const x = Math.round(p[0] + nx * (u * halfW));
          const y = Math.round(p[1] + ny * (u * halfW));
          if (x < 7 || y < 7 || x > N - 8 || y > N - 8) continue;

          const ribbon = Math.sin(u * 7.2 + t * 6.5 - flow * Math.PI * 4);
          const streak = Math.sin(t * 20 - flow * Math.PI * 6 + u * 3.5);
          const foamLip = u > 0.65 - 0.16 * Math.max(0, Math.sin(t * 14 - ph * 2));

          let level = 0.16 + (u + 1) * 0.36 + ribbon * 0.16 + streak * 0.08;
          if (t < 0.16) level += (0.16 - t) * 1.4; // crisp frothy tail flick
          if (t > 0.80) level += (t - 0.80) * 1.8; // curling white crest lip
          if (foamLip && (streak > -0.15 || u > 0.83)) level = 0.96;
          if (u < -0.65) level -= 0.22;

          const idx = Math.max(0, Math.min(7, Math.floor(level * 7.4 + dither(x, y) * 0.55)));
          px(x, y, SEA[idx]);
        }
      }

      // Dramatic inner swirling white-aqua spray ribbons curling inside the crescent trough
      for (let i = 0; i < 20; i++) {
        const t = i / 20;
        const a = 3.5 - t * 2.6;
        const r = 11.2 - t * 2.8 + Math.sin(ph + t * 5) * 0.6;
        const sx = 35 + Math.cos(a) * r;
        const sy = 36 - Math.sin(a) * r;
        if (t < 0.68) oval(sx, sy, 1.2 - t * 0.5, 0.9 - t * 0.3, i % 2 === 0 ? SEA[5] : SEA[3]);
      }

      // Crisp sharp breaking crest plumes curling tangentially off upper-right wave edge
      const crestPoints = [0.46, 0.62, 0.76, 0.88, 0.96];
      for (let k = 0; k < crestPoints.length; k++) {
        const tk = crestPoints[k] + ((flow * 0.08) % 0.04);
        const p = arcPoint(Math.min(1, tk), ph);
        const p2 = arcPoint(Math.min(1, tk + 0.02), ph);
        const dx = p2[0] - p[0], dy = p2[1] - p[1];
        const l = Math.hypot(dx, dy) || 1;
        const nx = dy / l, ny = -dx / l;
        const tx = dx / l, ty = dy / l;
        const env = Math.sin(Math.pow(Math.min(1, tk), 0.75) * Math.PI);
        const cx = p[0] + nx * (5.2 * env + 1.0) - tx * 1.4;
        const cy = p[1] + ny * (5.2 * env + 1.0) - ty * 1.4;
        const sz = 1.6 + (k === 3 ? 1.4 : 0.7) + 0.5 * Math.sin(ph + k * 1.6);
        oval(cx, cy, sz, sz * 0.72, SEA[6]);
        oval(cx - tx * 1.2, cy - ty * 1.2, sz * 0.6, sz * 0.45, SEA[7]);
      }
    }, INK, 1);

    // 2. Crisp varied white splash droplets flinging off crest tangentially (tightened cleanly within 8..59)
    for (const s of sprays) {
      const life = (flow * s.sp + s.ph) % 1;
      const p = arcPoint(s.t, ph);
      const p2 = arcPoint(Math.min(1, s.t + 0.02), ph);
      const dx = p2[0] - p[0], dy = p2[1] - p[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = dy / l, ny = -dx / l;
      const tx = dx / l, ty = dy / l;
      const out = 4.6 + life * 4.8;
      const sx = Math.max(9, Math.min(58, p[0] + nx * out + tx * life * s.tang * 1.6));
      const sy = Math.max(9, Math.min(58, p[1] + ny * out + ty * life * s.tang * 1.2 + life * life * 1.5));
      const r = s.r * (1 - life * 0.55);
      if (r < 0.7) continue;
      part(() => {
        oval(sx, sy, r, r * 0.85, life > 0.55 ? SEA[5] : SEA[6]);
        if (r > 1.2) px(sx - 0.5, sy - 0.4, SEA[7]);
      }, INK, 1);
    }

    // 3. Sharp white water sparkle diamond riding inside the surge
    const sp = 0.28 + ((flow * 1.4) % 0.58);
    const gp = arcPoint(sp, ph);
    const gx = Math.round(gp[0]), gy = Math.round(gp[1]);
    px(gx, gy, SEA[7]); px(gx + 1, gy, SEA[7]); px(gx - 1, gy, SEA[7]);
    px(gx, gy + 1, SEA[7]); px(gx, gy - 1, SEA[7]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return azure_tide_crescent_fx_16bit;
},
function(){
const wooden_kubb_king_play_16bit = (() => {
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

  const K = rgb("#251728");
  const WOOD = ["#734926", "#9c6838", "#c48d52", "#e0b475", "#f2d6a0", "#fff0cf"].map(rgb);
  const PALE = ["#8c6e4b", "#b59268", "#d4b487", "#ebd3aa", "#faf0d4"].map(rgb);
  const RED = ["#6e1c22", "#a82d32", "#db4742"].map(rgb);
  const GOLD = ["#8a5414", "#cc8821", "#f2be3d", "#ffe785"].map(rgb);
  const GRASS = ["#1f4f28", "#2f7537", "#489e40", "#73c44b", "#a8e36d"].map(rgb);
  const DIRT = ["#3d261c", "#5e3c29", "#85583a"].map(rgb);
  const DUST = rgb("#f5ecd8");
  const ARC_C = rgb("#fff4cf");
  const SHD = rgb("#1f4d28");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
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

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rotPt(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const dx = x - cx, dy = y - cy;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  }

  function drawBlock(bx, by, w, h, tilt) {
    part(() => {
      const r = (x, y) => rotPt(x, y, bx, by, tilt);
      // Front face (bright pale birch wood)
      poly([r(bx - w, by - h), r(bx + 1, by - h + 1), r(bx + 1, by), r(bx - w, by - 1)], PALE[3]);
      // Top bevel highlight
      poly([r(bx - w, by - h), r(bx - w + 3, by - h - 3), r(bx + w, by - h - 2), r(bx + 1, by - h + 1)], PALE[4]);
      // Shaded right side
      poly([r(bx + 1, by - h + 1), r(bx + w, by - h - 2), r(bx + w, by - 3), r(bx + 1, by)], PALE[1]);
      // Vertical wood grain streaks
      line(...r(bx - w + 2, by - h + 2), ...r(bx - w + 2, by - 3), PALE[2]);
      line(...r(bx - 1, by - h + 4), ...r(bx - 1, by - 2), PALE[1]);
      line(...r(bx + 3, by - h + 1), ...r(bx + 3, by - 3), PALE[0]);
      // Subtle top knot
      const kn = r(bx - 1, by - h - 1);
      px(kn[0], kn[1], PALE[1]);
    }, K, 1);
  }

  function drawKing(cx, cy, tilt) {
    part(() => {
      const r = (x, y) => rotPt(x, y, cx, cy, tilt);
      // Main tall square wooden body (front & right side)
      poly([r(cx - 5, cy - 25), r(cx + 1, cy - 23), r(cx + 1, cy), r(cx - 5, cy - 1)], PALE[3]);
      poly([r(cx + 1, cy - 23), r(cx + 6, cy - 26), r(cx + 6, cy - 4), r(cx + 1, cy)], PALE[1]);
      // Left highlight edge & wood grain
      line(...r(cx - 4, cy - 23), ...r(cx - 4, cy - 2), PALE[4]);
      line(...r(cx - 2, cy - 20), ...r(cx - 2, cy - 5), PALE[2]);
      line(...r(cx + 3, cy - 20), ...r(cx + 3, cy - 5), PALE[0]);
      // Carved waist & red painted collar band
      poly([r(cx - 6, cy - 27), r(cx + 1, cy - 25), r(cx + 7, cy - 28), r(cx + 7, cy - 24), r(cx + 1, cy - 21), r(cx - 6, cy - 23)], RED[1]);
      line(...r(cx - 5, cy - 25), ...r(cx + 1, cy - 23), RED[2]);
      line(...r(cx + 1, cy - 23), ...r(cx + 6, cy - 26), RED[0]);
      // Carved 4-prong golden/wood crown top
      poly([r(cx - 6, cy - 27), r(cx + 1, cy - 25), r(cx + 1, cy - 32), r(cx - 6, cy - 34)], GOLD[2]);
      poly([r(cx + 1, cy - 25), r(cx + 7, cy - 28), r(cx + 7, cy - 35), r(cx + 1, cy - 32)], GOLD[0]);
      // Crown notches (top battlements)
      poly([r(cx - 6, cy - 34), r(cx - 4, cy - 37), r(cx - 2, cy - 36), r(cx - 2, cy - 33), r(cx - 6, cy - 33)], GOLD[3]);
      poly([r(cx - 1, cy - 32), r(cx + 1, cy - 35), r(cx + 3, cy - 34), r(cx + 3, cy - 31), r(cx - 1, cy - 31)], GOLD[2]);
      poly([r(cx + 4, cy - 34), r(cx + 6, cy - 37), r(cx + 7, cy - 36), r(cx + 7, cy - 31), r(cx + 4, cy - 31)], GOLD[1]);
      // Tiny crown front highlight jewel dot
      const j = r(cx - 2, cy - 29);
      px(j[0], j[1], WOOD[5]);
      px(j[0] + 1, j[1], RED[2]);
    }, K, 1);
  }

  function drawBaton(cx, cy, angle) {
    part(() => {
      const ca = Math.cos(angle), sa = Math.sin(angle);
      const len = 7.2, rad = 2.4;
      for (let t = -len; t <= len; t += 0.5) {
        const px0 = cx + ca * t, py0 = cy + sa * t;
        for (let r = -rad; r <= rad; r += 0.5) {
          const x = px0 - sa * r, y = py0 + ca * r;
          let col = WOOD[2];
          if (r < -0.9) col = WOOD[4];
          else if (r < 0.2) col = WOOD[3];
          else if (r > 1.0) col = WOOD[0];
          else if (r > 0.2) col = WOOD[1];
          if (Math.abs(t) > len - 1.2) col = WOOD[4];
          px(x, y, col);
        }
      }
      // End grain cap
      oval(cx + ca * len, cy + sa * len, 1.9, 1.9, WOOD[4]);
      px(cx + ca * len, cy + sa * len, WOOD[1]);
    }, K, 1);
  }

  function render(f) {
    const p = ((f + 5) % 36) / 36; // start frame 0 with flying baton clearly soaring upper-left!
    // Contact happens around f = 14..16
    let wobbleK = 0, wobbleL = 0, wobbleR = 0;
    if (f >= 13 && f <= 31) {
      const dt = (f - 13) / 18;
      const decay = Math.pow(1 - dt, 1.5);
      wobbleK = Math.sin(dt * Math.PI * 5.2) * 0.14 * decay;
      wobbleL = Math.sin(dt * Math.PI * 4.0 - 0.5) * 0.08 * decay;
      wobbleR = Math.sin(dt * Math.PI * 4.5 - 0.8) * 0.11 * decay;
    }

    // 1. Floating green grass turf patch with soil bevel
    part(() => {
      oval(34, 52, 22.5, 7.5, DIRT[0]);
      oval(34, 50, 23.0, 7.5, DIRT[1]);
      for (let x = 15; x <= 53; x += 5) {
        px(x, 55 + (x % 2), DIRT[2]);
      }
      oval(34, 46.5, 23.0, 7.8, GRASS[1]);
      oval(33, 45.5, 21.0, 6.6, GRASS[2]);
      oval(31, 44.2, 17.5, 4.8, GRASS[3]);
      // Bright sun patches & grass blade tufts
      for (let i = 0; i < 12; i++) {
        const gx = 12 + (i * 19) % 44;
        const gy = 41 + (i * 7) % 10;
        px(gx, gy, GRASS[4]);
        px(gx, gy - 1, GRASS[3]);
      }
      // Edge grass tufts overhanging soil rim
      for (const tx of [12, 20, 29, 40, 49, 55]) {
        px(tx, 52, GRASS[1]);
        px(tx + 1, 53, GRASS[2]);
      }
      // Ground shadows beneath pieces
      oval(19, 48, 5, 2.2, SHD);
      oval(48, 49, 5, 2.2, SHD);
      oval(34, 46, 6.5, 2.6, SHD);
    }, K, 1);

    // 2. Back-left and front-right wooden kubb blocks + tall central King
    drawBlock(19, 47, 4.2, 13, wobbleL);
    drawKing(34, 45, wobbleK);
    drawBlock(48, 48, 4.2, 13, wobbleR);

    // 3. Cute grass blades overlapping feet slightly for groundedness
    px(16, 48, GRASS[3]); px(17, 47, GRASS[4]);
    px(30, 46, GRASS[3]); px(38, 46, GRASS[3]);
    px(46, 49, GRASS[3]); px(52, 48, GRASS[4]);

    // 4. Spinning wooden baton flying from lower-left arcing playfully near the King
    let bx, by, ang;
    if (p < 0.39) {
      const t = p / 0.39;
      bx = 16 + t * 14;
      by = 34 - Math.sin(t * Math.PI) * 14 - t * 5;
      ang = t * Math.PI * 2.6;
    } else if (p < 0.72) {
      const t = (p - 0.39) / 0.33;
      bx = 30 + t * 21;
      by = 29 - Math.sin(t * Math.PI) * 10 + t * 10;
      ang = 2.6 * Math.PI + t * Math.PI * 2.2;
    } else {
      const t = (p - 0.72) / 0.28;
      bx = 51 - t * 35;
      by = 39 + Math.sin(t * Math.PI) * 10 - t * 5;
      ang = 4.8 * Math.PI - t * Math.PI * 1.4;
    }
    // Keep baton comfortably inside canvas bounds
    bx = Math.max(16, Math.min(51, bx));
    by = Math.max(16, Math.min(48, by));

    // Tiny motion arc trail behind flying baton
    if (p < 0.7) {
      for (let k = 1; k <= 3; k++) {
        const tx = bx - k * 3.5;
        const ty = by + (p < 0.39 ? k * 1.4 : -k * 0.7);
        if (tx > 6 && tx < 61 && ty > 6 && ty < 60) px(tx, ty, ARC_C);
      }
    }

    drawBaton(bx, by, ang);

    // 5. Crisp play-tap dust puff & tiny sparkle on impact
    if (f >= 13 && f <= 19) {
      const k = f - 13;
      part(() => {
        oval(31 - k * 0.8, 25 - k * 0.6, 2.2 - k * 0.2, 2.0 - k * 0.2, DUST);
        oval(37 + k * 0.7, 23 - k * 0.5, 1.8 - k * 0.15, 1.6 - k * 0.15, DUST);
      }, K, 1);
      if (k <= 3) {
        px(34, 10 - k, GOLD[3]);
        px(30, 12, GOLD[3]);
        px(38, 12, GOLD[3]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_kubb_king_play_16bit;
},
function(){
const hospital_wristband_16bit = (() => {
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

  const K = rgb("#251728");
  const BAND = ["#6b7e96", "#95a8bf", "#bfcfe0", "#dce6f2", "#eff5fc", "#ffffff"].map(rgb);
  const BLUE = ["#123b6b", "#1e61a6", "#318ad4", "#64b6f0", "#bce4ff"].map(rgb);
  const MINT = rgb("#5ec4d4");
  const BAR = rgb("#1f2130");
  const GLINT = rgb("#ffffff");
  const SPARK = rgb("#a8e4ff");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function star(cx, cy, r, c) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, i === 0 ? GLINT : c);
        px(cx, cy + i, i === 0 ? GLINT : c);
      }
    }, K, 1);
  }

  // Barcode bar width pattern (strictly stripes, zero letters)
  const bars = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1];

  function render(f) {
    const ph = f / 32 * Math.PI * 2;
    const tilt = -0.26 + Math.sin(ph) * 0.08;
    const bob = Math.sin(ph) * 1.1;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const cx = 34, cy = 34 + bob;
    const rx = 23.2, ry = 12.2, bw = 15.0;
    const sheenPos = -1.2 + ((f / 32) * 2.8);

    function ringPt(a, v) {
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry + v * bw;
      return [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    }

    // 1. Back (inner upper) half of the soft white band
    part(() => {
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.025) {
        const u = Math.cos(a);
        for (let v = -0.5; v <= 0.5; v += 0.04) {
          const p = ringPt(a, v);
          // Cool recessed shading inside the loop
          let idx = 2;
          if (u < -0.55 || u > 0.55) idx = 1;
          if (v < -0.36) idx = 3;
          if (v > 0.35) idx = 0;
          // Soft sheen shadow across inner rim
          if (Math.abs(v - (-0.42)) < 0.06 && u > -0.6 && u < 0.6) idx = 4;
          px(p[0], p[1], BAND[idx]);
        }
      }
      // Faint clean blue backing trim line inside
      for (let a = Math.PI + 0.15; a <= Math.PI * 2 - 0.15; a += 0.04) {
        const p = ringPt(a, 0.32);
        px(p[0], p[1], BLUE[1]);
      }
    }, K, 1);

    // 2. Front (outer lower) wide soft white wristband strap with barcode stripes
    part(() => {
      for (let a = 0; a <= Math.PI; a += 0.018) {
        const u = Math.cos(a); // +1 right -> -1 left
        const distSheen = Math.abs(u - sheenPos);
        for (let v = -0.5; v <= 0.5; v += 0.032) {
          const p = ringPt(a, v);
          // Soft cylindrical shading around front curve
          let idx = 4;
          if (u < -0.62 || u > 0.68) idx = 2;
          else if (u < -0.35 || u > 0.45) idx = 3;
          else if (u > -0.15 && u < 0.25) idx = 5;
          // Top/bottom bevel edges of soft flexible vinyl band
          if (v < -0.42) idx = 5;
          if (v > 0.42) idx = 1;
          // Moving diagonal glossy clean light band
          const sheenBand = Math.abs((u - v * 0.25) - sheenPos);
          if (sheenBand < 0.14 && v > -0.45 && v < 0.45) idx = 5;

          let col = BAND[idx];
          // Crisp mint-blue header accent stripe
          if (v > -0.38 && v < -0.24 && a > 0.32 && a < Math.PI - 0.6) {
            col = sheenBand < 0.14 ? BLUE[4] : MINT;
          }
          // Crisp curved barcode stripe panel (pure bars, no text)
          if (v > -0.12 && v < 0.28 && a > 0.52 && a < Math.PI - 0.85) {
            const bt = (a - 0.52) / (Math.PI - 1.37);
            const bi = Math.min(bars.length - 1, Math.floor(bt * bars.length));
            if (bars[bi]) col = sheenBand < 0.08 ? BAND[1] : BAR;
          }
          // Clean rounded corner dot badge on right side
          if (a > 0.26 && a < 0.44 && Math.abs(v - 0.08) < 0.15) {
            col = BLUE[2];
          }
          px(p[0], p[1], col);
        }
      }
      // Subtle extra glossy edge line along upper lip
      for (let a = 0.08; a <= Math.PI - 0.08; a += 0.03) {
        const p = ringPt(a, -0.48);
        px(p[0], p[1], GLINT);
      }
      // Outer crisp edge shadow along lower lip
      for (let a = 0.08; a <= Math.PI - 0.08; a += 0.03) {
        const p = ringPt(a, 0.48);
        px(p[0], p[1], BAND[0]);
      }
    }, K, 1);

    // 3. Bright medical blue snap-clip clasp joining the band on left-front side
    part(() => {
      const a0 = Math.PI - 0.58;
      const a1 = Math.PI + 0.16;
      for (let a = a0; a <= a1; a += 0.03) {
        for (let v = -0.58; v <= 0.58; v += 0.04) {
          const p = ringPt(a, v);
          const lx = p[0] + (a > Math.PI ? -1.5 : -1.0);
          const ly = p[1];
          let bi = 2;
          if (v < -0.35) bi = 4;
          else if (v < -0.05) bi = 3;
          else if (v > 0.35) bi = 0;
          else if (v > 0.12) bi = 1;
          px(lx, ly, BLUE[bi]);
        }
      }
      // Two raised circular locking rivets on the blue clip
      const r1 = ringPt(Math.PI - 0.25, -0.22);
      const r2 = ringPt(Math.PI - 0.25, 0.22);
      oval(r1[0] - 1, r1[1], 2.0, 2.0, BLUE[0]);
      oval(r1[0] - 1.2, r1[1] - 0.2, 1.3, 1.3, BLUE[4]);
      oval(r2[0] - 1, r2[1], 2.0, 2.0, BLUE[0]);
      oval(r2[0] - 1.2, r2[1] - 0.2, 1.3, 1.3, BLUE[4]);
    }, K, 1);

    // 4. Clean sparkle accents pulsing beside the band
    const s1 = f >= 6 && f <= 16 ? Math.min(3, Math.floor((1 - Math.abs(f - 11) / 5) * 3.5)) : 0;
    const s2 = f >= 20 && f <= 28 ? Math.min(2, Math.floor((1 - Math.abs(f - 24) / 4) * 2.5)) : 0;
    star(54, 15, s1, SPARK);
    star(15, 52, s2, SPARK);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hospital_wristband_16bit;
},
function(){
const street_shoe_scraper_iron_16bit = (() => {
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

  const K = rgb("#251728");
  const STONE = ["#3e414f", "#5e6273", "#828699", "#a8adbf", "#cdd2e0", "#e6eaf2"].map(rgb);
  const IRON = ["#181724", "#292a3b", "#41455c", "#646b87", "#929cb8", "#cbd4ea"].map(rgb);
  const BRASS = [rgb("#9c7228"), rgb("#dbad44"), rgb("#ffe894")];
  const MOSS = [rgb("#396133"), rgb("#639448")];
  const SAND = [rgb("#7d5a34"), rgb("#b0864f"), rgb("#d9b478"), rgb("#f2daa2")];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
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

  function thickCurve(pts, r, colFn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.5));
      for (let j = 0; j <= n; j++) {
        const t = j / n;
        const cx = a[0] + (b[0] - a[0]) * t;
        const cy = a[1] + (b[1] - a[1]) * t;
        oval(cx, cy, r, r, colFn(i + t, cx, cy));
      }
    }
  }

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawScroll(side) {
    const cx = 34;
    const s = side; // -1 left, +1 right
    part(() => {
      // Graceful slender wrought-iron S-scroll side upright
      const pts = [
        [cx + s * 16, 45],
        [cx + s * 17, 36],
        [cx + s * 18, 26],
        [cx + s * 16, 17],
        [cx + s * 12, 12],
        [cx + s * 8, 13],
        [cx + s * 7, 16],
        [cx + s * 10, 17]
      ];
      thickCurve(pts, 1.65, (t, x, y) => {
        const hi = s < 0 ? (x < 21 || y < 16) : (y < 15 || x < 48);
        return hi ? IRON[3] : IRON[1];
      });
      // Outer lower curved volute flourish
      const lower = [
        [cx + s * 18, 38],
        [cx + s * 22, 33],
        [cx + s * 23, 27],
        [cx + s * 21, 24]
      ];
      thickCurve(lower, 1.25, (t, x, y) => y < 30 ? IRON[3] : IRON[2]);
      // Crisp metallic highlight along upper scroll spine
      for (let i = 1; i < 6; i++) {
        px(pts[i][0] - s * 1, pts[i][1] - 1, IRON[4]);
      }
      // Subtle iron scroll knob tip (clean wrought iron, not eye-like!)
      oval(cx + s * 10, 16.5, 1.1, 1.1, IRON[4]);
      // Mounting flange foot bolted to stone
      rect(cx + s * 14 - 2, 44, 7, 3, IRON[2]);
      px(cx + s * 14, 45, BRASS[1]);
      px(cx + s * 14 + 3, 45, BRASS[1]);
    }, K, 1);
  }

  const sandSeeds = [
    { x0: 19, d: 0.0, sp: 1.0, vx: -0.4 },
    { x0: 23, d: 0.14, sp: 1.2, vx: -0.2 },
    { x0: 27, d: 0.28, sp: 1.1, vx: 0.3 },
    { x0: 31, d: 0.42, sp: 1.35, vx: 0.5 },
    { x0: 35, d: 0.55, sp: 1.15, vx: 0.2 },
    { x0: 39, d: 0.69, sp: 1.05, vx: -0.3 },
    { x0: 43, d: 0.83, sp: 1.25, vx: 0.6 },
    { x0: 46, d: 0.07, sp: 1.4, vx: 0.8 },
    { x0: 25, d: 0.61, sp: 1.3, vx: 0.1 },
    { x0: 33, d: 0.19, sp: 1.2, vx: -0.1 },
    { x0: 41, d: 0.37, sp: 1.1, vx: 0.4 }
  ];

  function render(f) {
    const t = f / 36;
    const sweepX = 18 + Math.sin(t * Math.PI * 2) * 14 + 14; // sweeps cleanly along blade

    // 1. Weathered carved stone plinth base
    part(() => {
      // Top recessed granite slab face
      poly([[11, 41], [57, 41], [60, 48], [8, 48]], (x, y) => {
        if (y === 41) return STONE[5];
        if ((x * 7 + y * 13) % 19 === 0) return STONE[2];
        if ((x * 5 + y * 11) % 17 === 0) return STONE[4];
        return STONE[3];
      });
      // Slight cast shadow tray in center of stone beneath blade
      poly([[19, 43], [49, 43], [51, 46], [17, 46]], STONE[1]);
      // Front chiseled vertical wall of plinth
      poly([[8, 48], [60, 48], [59, 59], [9, 59]], (x, y) => {
        if (y === 48) return STONE[4];
        if (y >= 57) return STONE[0];
        if (x === 22 && y > 49 && y < 56) return STONE[0];
        if (x === 45 && y > 51 && y < 58) return STONE[0];
        return ((x * 11 + y * 7) % 23 === 0) ? STONE[2] : STONE[1];
      });
      // Subtle chiselled mortar corner highlight
      rect(23, 50, 2, 1, STONE[3]);
      rect(46, 52, 2, 1, STONE[3]);
      // Small green moss accents tucked on left stone corner
      px(10, 48, MOSS[0]); px(11, 47, MOSS[1]); px(12, 48, MOSS[1]); px(11, 49, MOSS[0]);
      px(55, 48, MOSS[0]); px(56, 48, MOSS[1]);
      // Resting little pile of swept sand crumbs in the stone tray
      for (let x = 22; x <= 46; x += 2) {
        const h = (x > 28 && x < 40) ? 2 : 1;
        for (let k = 0; k < h; k++) px(x + (k % 2), 46 - k, SAND[(x + k) % 3]);
      }
    }, K, 1);

    // 2. Back ornate iron crossbar linking uprights behind blade
    part(() => {
      rect(18, 38, 32, 3, IRON[1]);
      rect(18, 38, 32, 1, IRON[2]);
    }, K, 1);

    // 3. Left & right scrolled wrought-iron side uprights
    drawScroll(-1);
    drawScroll(1);

    // 4. Forged horizontal scraping blade bar across center
    part(() => {
      poly([[15, 24], [53, 24], [52, 32], [16, 32]], (x, y) => {
        if (y === 24) return IRON[5];
        if (y === 25) return IRON[4];
        if (y >= 30) return IRON[0];
        return y < 28 ? IRON[3] : IRON[1];
      });
      // Moving brushed glint sweeping crisply along sharpened top edge
      const gx = Math.round(sweepX);
      for (let k = -2; k <= 2; k++) {
        if (gx + k >= 17 && gx + k <= 51) {
          px(gx + k, 24, IRON[5]);
          px(gx + k, 25, k === 0 ? IRON[5] : IRON[4]);
        }
      }
      // Subtle rivets at left & right blade shoulders
      oval(19, 28, 1.1, 1.1, BRASS[1]);
      oval(49, 28, 1.1, 1.1, BRASS[1]);
      // Small arched top mud guard lip hints on corners
      px(17, 23, IRON[4]); px(51, 23, IRON[4]);
    }, K, 1);

    // 5. Fine sand/grit particles briskly swept & falling off the blade edge down onto stone
    for (const s of sandSeeds) {
      const life = (t * s.sp + s.d) % 1;
      const sx = s.x0 + s.vx * life * 10 + Math.sin(life * 8 + s.d * 10) * 1.2;
      const sy = 25 + life * life * 21;
      if (sy > 46) continue;
      const col = life < 0.25 ? SAND[3] : (life < 0.6 ? SAND[2] : SAND[1]);
      // Crisp tiny dark shadow dot when particle falls in open air
      if (sy > 34) {
        px(sx + 1, sy, IRON[0]);
      }
      px(sx, sy, col);
      if (life < 0.45 && (Math.floor(life * 20) % 2 === 0)) {
        px(sx - 1, sy - 1, SAND[3]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_shoe_scraper_iron_16bit;
},
function(){
const iced_coffee_jelly_cream_16bit = (() => {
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

  const K = rgb("#251728");
  const GLASS = ["#425e78", "#6f92b0", "#a6c9e3", "#d6ecfa", "#f5fbff", "#ffffff"].map(rgb);
  const JELLY = ["#1a0b0f", "#2e1517", "#4c221d", "#783b28", "#ab623a", "#e09458"].map(rgb);
  const CREAM = ["#91838a", "#bdb1b5", "#ddd5d4", "#f2eeeb", "#ffffff"].map(rgb);
  const SYRUP = rgb("#2b1210");
  const SPARK = rgb("#fff0b5");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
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

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function jellyCube(cx, cy, s, tilt, glow) {
    const dx = Math.sin(tilt) * 2.2;
    part(() => {
      // Dark glossy tilted 3D espresso jelly cube
      poly([
        [cx - s + dx, cy - s * 0.6],
        [cx + dx, cy - s],
        [cx + s + dx, cy - s * 0.5],
        [cx + s, cy + s * 0.6],
        [cx, cy + s],
        [cx - s, cy + s * 0.5]
      ], JELLY[1]);
      // Top glossy translucent face
      poly([
        [cx - s + dx, cy - s * 0.6],
        [cx + dx, cy - s],
        [cx + s + dx, cy - s * 0.5],
        [cx + dx * 0.4, cy - s * 0.1]
      ], glow ? JELLY[4] : JELLY[3]);
      // Left backlit amber face
      poly([
        [cx - s + dx, cy - s * 0.6],
        [cx + dx * 0.4, cy - s * 0.1],
        [cx, cy + s],
        [cx - s, cy + s * 0.5]
      ], JELLY[2]);
      // Crisp specular highlight bar along top edge & amber corner glint
      line(cx - s * 0.55 + dx, cy - s * 0.58, cx + dx * 0.2, cy - s * 0.78, JELLY[5]);
      px(cx - s * 0.45 + dx * 0.6, cy + s * 0.1, JELLY[4]);
      if (glow) {
        px(cx - s * 0.25 + dx, cy - s * 0.52, W);
        px(cx + dx * 0.2, cy - s * 0.35, CREAM[3]);
      }
      // Deep shadow right face
      poly([
        [cx + dx * 0.4, cy - s * 0.1],
        [cx + s + dx, cy - s * 0.5],
        [cx + s, cy + s * 0.6],
        [cx, cy + s]
      ], JELLY[0]);
    }, K, 1);
  }

  function star(cx, cy, r) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, i === 0 ? W : SPARK);
        px(cx, cy + i, i === 0 ? W : SPARK);
      }
    }, K, 1);
  }

  function render(f) {
    const ph = f / 32 * Math.PI * 2;
    // Springy "purun" jelly jiggle decaying smoothly within each cycle
    const j1 = Math.sin(ph) * 0.11 + Math.sin(ph * 3) * 0.04;
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    const sx = 1 + Math.sin(ph * 2) * 0.025;
    const cx = 34;

    // 1. Footed glass base & tapered stem
    part(() => {
      // Wide oval pedestal foot
      oval(cx, 57, 13.5, 3.2, GLASS[0]);
      oval(cx, 55.8, 13.2, 3.0, GLASS[2]);
      oval(cx - 2, 55.2, 9.5, 1.8, GLASS[3]);
      line(cx - 9, 55, cx - 3, 54, GLASS[5]);
      // Tapered curved stem with collar ring
      poly([[cx - 3.6, 55], [cx + 3.6, 55], [cx + 2.6, 46], [cx - 2.6, 46]], (x, y) => {
        if (x < cx - 1) return GLASS[4];
        if (x > cx + 1) return GLASS[0];
        return GLASS[2];
      });
      oval(cx, 46.8, 4.6, 2.0, GLASS[3]);
      oval(cx, 47.6, 4.4, 1.6, GLASS[1]);
      px(cx - 2.5, 46.3, W);
    }, K, 1);

    // 2. Back glass goblet bowl rim & dark coffee syrup pool
    part(() => {
      poly([
        [cx - 18.5, 22],
        [cx + 18.5, 22],
        [cx + 15.5, 39],
        [cx + 8, 45.5],
        [cx - 8, 45.5],
        [cx - 15.5, 39]
      ], (x, y) => {
        if (y > 37) return SYRUP;
        if (x < cx - 14) return GLASS[3];
        if (x > cx + 14) return GLASS[1];
        return GLASS[2];
      });
      // Back rim ellipse top lip
      oval(cx, 21.5, 18.6, 5.2, GLASS[1]);
      oval(cx, 21.8, 16.8, 4.1, JELLY[1]);
    }, K, 1);

    // 3. Layered glossy obsidian-amber coffee jelly cubes inside bowl (jiggling!)
    jellyCube(cx - 6.5, 38.5, 5.6 * sx, j1 * 0.6, false);
    jellyCube(cx + 6.0, 38.5, 5.5 * sx, j1 * 0.5, true);
    jellyCube(cx, 35.0 + bob * 0.5, 5.8 * sx, j1 * 0.85, (f % 16) < 8);
    jellyCube(cx - 8.2, 29.8 + bob, 5.6 * sx, j1 * 1.15, (f % 16) >= 6 && (f % 16) <= 13);
    jellyCube(cx + 7.6, 29.4 + bob, 5.7 * sx, j1 * 1.05, false);
    jellyCube(cx - 0.5, 26.8 + bob, 6.0 * sx, j1 * 1.35, true);

    // 4. Rich velvety white heavy cream poured thickly over top with scalloped drips
    part(() => {
      const sway = Math.sin(ph) * 1.1;
      // Wide scalloped flowing cream cap covering upper jelly cubes
      oval(cx + sway * 0.25, 21.8 + bob * 0.5, 15.6 * sx, 6.2, CREAM[2]);
      oval(cx - 1.2 + sway * 0.3, 20.4 + bob * 0.5, 14.0 * sx, 5.4, CREAM[3]);
      oval(cx - 2.5 + sway * 0.35, 19.1 + bob * 0.5, 11.2, 3.8, CREAM[4]);

      // Glossy dripping cream tongues sliding slowly over front cubes
      const drips = [
        { x: cx - 10.5, len: 6.2 + Math.sin(ph) * 0.9, w: 3.2 },
        { x: cx - 4.0, len: 9.8 + Math.sin(ph + 1.0) * 1.1, w: 3.6 },
        { x: cx + 3.2, len: 7.4 + Math.sin(ph + 2.0) * 0.9, w: 3.4 },
        { x: cx + 10.0, len: 5.5 + Math.sin(ph + 2.8) * 0.8, w: 3.0 }
      ];
      for (const d of drips) {
        const dx = d.x + sway * 0.5;
        poly([
          [dx - d.w, 22 + bob * 0.5],
          [dx + d.w, 22 + bob * 0.5],
          [dx + d.w * 0.8, 22 + d.len + bob],
          [dx - d.w * 0.8, 22 + d.len + bob]
        ], CREAM[2]);
        oval(dx, 22 + d.len + bob, d.w * 0.88, 2.5, CREAM[3]);
        line(dx - d.w * 0.45, 21 + bob * 0.5, dx - d.w * 0.45, 21.5 + d.len + bob, CREAM[4]);
      }

      // Soft swirled crown mound peak at top of cream
      oval(cx + sway * 0.5, 16.0 + bob * 0.5, 9.2, 5.0, CREAM[2]);
      oval(cx - 0.8 + sway * 0.5, 15.0 + bob * 0.5, 8.0, 4.4, CREAM[3]);
      oval(cx - 1.8 + sway * 0.6, 13.8 + bob * 0.5, 5.5, 3.0, CREAM[4]);
      // Tiny curled cream tip + roasted espresso bean garnish!
      oval(cx + 0.5 + sway * 0.7, 11.4 + bob * 0.5, 3.2, 2.3, CREAM[4]);
      oval(cx + 4.5 + sway * 0.5, 15.5 + bob * 0.5, 2.6, 1.9, JELLY[1]);
      line(cx + 3.0 + sway * 0.5, 15.4 + bob * 0.5, cx + 6.0 + sway * 0.5, 15.6 + bob * 0.5, JELLY[0]);
      px(cx + 3.8 + sway * 0.5, 14.7 + bob * 0.5, JELLY[4]);
    }, K, 1);

    // 5. Crisp transparent front glass rim & diagonal specular glass streaks
    // Front bowl lip curves across upper half (drawn crisp without drowning jelly)
    for (let x = cx - 18; x <= cx + 18; x++) {
      const u = (x - cx) / 18;
      const y = 21.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.0;
      px(x, y, Math.abs(u) > 0.72 ? GLASS[3] : GLASS[4]);
      px(x, y + 1, GLASS[2]);
    }
    // Crisp left vertical glass shine streak & right soft bounce rim
    line(cx - 15, 26, cx - 13, 38, GLASS[5]);
    line(cx - 14, 27, cx - 12, 37, GLASS[4]);
    line(cx - 10, 41, cx - 7, 43, GLASS[4]);
    line(cx + 15, 26, cx + 13, 38, GLASS[3]);

    // 6. Charming cafe sparkles popping beside glossy jelly
    const r1 = f >= 4 && f <= 13 ? Math.min(3, Math.floor((1 - Math.abs(f - 8.5) / 4.5) * 3.5)) : 0;
    const r2 = f >= 18 && f <= 26 ? Math.min(2, Math.floor((1 - Math.abs(f - 22) / 4) * 2.5)) : 0;
    star(13, 20, r1);
    star(55, 34, r2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_coffee_jelly_cream_16bit;
},
function(){
const floating_duck_coop_hut_16bit = (() => {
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

  const K = rgb("#251728");
  const WATER = ["#174773", "#236aa1", "#3e97cf", "#7ec9eb", "#c7eefa", "#ffffff"].map(rgb);
  const LOG = ["#4a2a16", "#734424", "#9e6336", "#c7884f", "#e8b67b"].map(rgb);
  const ROPE = [rgb("#82693c"), rgb("#bfa060"), rgb("#ead396")];
  const BLUE = ["#1e4066", "#2c6191", "#448bc2", "#74b8e8", "#b3e0ff"].map(rgb);
  const ROOF = ["#59151d", "#872026", "#bd3230", "#e35446", "#ff8e75"].map(rgb);
  const TRIM = [rgb("#a8a092"), rgb("#e0d8c8"), rgb("#fff8e8")];
  const DOOR = rgb("#1f1622");
  const WIN = [rgb("#f5bc42"), rgb("#fff09c")];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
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

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const sway = Math.round(Math.cos(ph) * 0.6);

    // 1. Compact blue pond water patch beneath the raft with expanding elliptical ripples
    part(() => {
      oval(34, 50, 26.5, 9.2, WATER[0]);
      oval(34, 49.2, 25.5, 8.2, WATER[1]);
      oval(33, 48.2, 22.5, 6.8, WATER[2]);

      // Two staggered concentric foam ripple rings expanding smoothly
      for (let ring = 0; ring < 2; ring++) {
        const life = ((f / 48) + ring * 0.5) % 1;
        const rx = 14 + life * 11.5;
        const ry = 4.2 + life * 4.2;
        const col = life < 0.35 ? WATER[5] : (life < 0.72 ? WATER[4] : WATER[3]);
        const steps = 44;
        for (let i = 0; i < steps; i++) {
          if (life > 0.65 && (i % 5 === 0)) continue; // fading breaks
          const a = i / steps * Math.PI * 2;
          px(34 + Math.cos(a) * rx, 49.5 + Math.sin(a) * ry, col);
        }
      }
      // Subtle sparkling wave glints
      const gp = Math.floor(f / 8) % 3;
      line(15 + gp, 52, 18 + gp, 52, WATER[4]);
      line(47 - gp, 53, 50 - gp, 53, WATER[4]);
    }, K, 1);

    const ry = 43 + bob;
    const hx = 34 + sway;

    // 2. Lashed timber log raft resting atop the water
    part(() => {
      // Deck plank base
      poly([[hx - 19, ry + 1], [hx + 18, ry + 1], [hx + 22, ry + 6], [hx - 22, ry + 6]], (x, y) => {
        if (y === ry + 1) return LOG[4];
        return (x - hx) % 7 === 0 ? LOG[1] : LOG[3];
      });
      // Round timber log ends along front edge
      for (let i = -3; i <= 3; i++) {
        const lx = hx + i * 6;
        oval(lx, ry + 6.5, 3.0, 2.5, LOG[0]);
        oval(lx, ry + 6.0, 2.4, 1.9, LOG[2]);
        oval(lx - 0.3, ry + 5.6, 1.4, 1.1, LOG[4]);
        px(lx, ry + 6.2, LOG[1]);
      }
      // Hemp rope lashings securing side logs
      for (const rxOff of [-15, 13]) {
        rect(hx + rxOff, ry + 1, 2, 6, ROPE[1]);
        px(hx + rxOff, ry + 1, ROPE[2]);
        px(hx + rxOff + 1, ry + 5, ROPE[0]);
      }
      // Duck boarding wooden ramp dipping gently onto front water
      poly([[hx - 11, ry + 5], [hx - 3, ry + 5], [hx - 5, ry + 11], [hx - 14, ry + 11]], (x, y) => {
        return y % 2 === 0 ? LOG[3] : LOG[2];
      });
      line(hx - 11, ry + 6, hx - 14, ry + 11, LOG[4]);
      line(hx - 4, ry + 7, hx - 12, ry + 7, LOG[0]);
      line(hx - 5, ry + 9, hx - 13, ry + 9, LOG[0]);
    }, K, 1);

    // 3. Cozy sky-blue wooden plank coop walls
    part(() => {
      // Front-left gable face (sunny sky blue)
      poly([[hx - 13, ry + 2], [hx - 13, ry - 15], [hx - 2, ry - 27], [hx + 9, ry - 15], [hx + 9, ry + 2]], (x, y) => {
        if ((x - hx) % 4 === 0) return BLUE[1];
        return y < ry - 12 ? BLUE[3] : BLUE[2];
      });
      // Right recessed side wall (deeper shaded blue)
      poly([[hx + 9, ry + 2], [hx + 9, ry - 15], [hx + 18, ry - 17], [hx + 18, ry + 1]], (x, y) => {
        return (y - ry) % 4 === 0 ? BLUE[0] : BLUE[1];
      });
      // Cream corner trim posts & horizontal baseboard
      rect(hx - 13, ry - 15, 2, 17, TRIM[2]);
      rect(hx + 7, ry - 15, 2, 17, TRIM[1]);
      rect(hx + 16, ry - 16, 2, 17, TRIM[0]);
      rect(hx - 13, ry, 22, 2, TRIM[1]);
      // Arched cozy dark duck entrance doorway
      poly([[hx - 7, ry + 2], [hx - 7, ry - 6], [hx - 4, ry - 9], [hx + 1, ry - 9], [hx + 4, ry - 6], [hx + 4, ry + 2]], DOOR);
      // Cream arched doorway frame & sill
      line(hx - 8, ry + 1, hx - 8, ry - 6, TRIM[2]);
      line(hx - 7, ry - 7, hx - 4, ry - 10, TRIM[2]);
      line(hx - 4, ry - 10, hx + 1, ry - 10, TRIM[2]);
      line(hx + 2, ry - 9, hx + 5, ry - 6, TRIM[1]);
      line(hx + 5, ry - 6, hx + 5, ry + 1, TRIM[1]);
      // Cute side round porthole opening glowing warmly
      oval(hx + 13, ry - 7, 3.0, 3.0, TRIM[2]);
      oval(hx + 13, ry - 7, 2.0, 2.0, WIN[0]);
      px(hx + 12, ry - 8, WIN[1]);
      // Little louver vent near gable peak
      oval(hx - 2, ry - 18, 2.4, 2.4, TRIM[1]);
      oval(hx - 2, ry - 18, 1.4, 1.4, BLUE[0]);
      line(hx - 3, ry - 18, hx - 1, ry - 18, TRIM[2]);
    }, K, 1);

    // 4. Steep red gabled shingle roof
    part(() => {
      // Shaded right roof slope
      poly([[hx - 2, ry - 30], [hx + 12, ry - 30], [hx + 22, ry - 13], [hx + 10, ry - 13]], (x, y) => {
        const row = Math.floor((y - (ry - 30)) / 4);
        const alt = ((x + row * 3) % 5 === 0);
        return alt ? ROOF[0] : (row % 2 === 0 ? ROOF[2] : ROOF[1]);
      });
      // Sunlit front gable eave fascia board (warm thick red & cream underside)
      poly([[hx - 17, ry - 12], [hx - 2, ry - 30], [hx + 13, ry - 12], [hx + 10, ry - 12], [hx - 2, ry - 26], [hx - 14, ry - 12]], (x, y) => {
        return x < hx - 1 ? ROOF[4] : ROOF[3];
      });
      // Crisp bright left roof highlight slope edge
      line(hx - 16, ry - 13, hx - 2, ry - 30, ROOF[4]);
      line(hx - 15, ry - 13, hx - 2, ry - 29, TRIM[2]);
      // Timber ridge cap beam along top peak
      poly([[hx - 3, ry - 31], [hx + 12, ry - 31], [hx + 13, ry - 29], [hx - 2, ry - 29]], ROOF[3]);
      line(hx - 2, ry - 31, hx + 11, ry - 31, ROOF[4]);
      // Tiny golden finial ornament atop gable peak
      rect(hx - 3, ry - 34, 2, 4, WIN[0]);
      px(hx - 3, ry - 34, WIN[1]);
      oval(hx - 2, ry - 34.5, 1.5, 1.2, WIN[0]);
    }, K, 1);

    // 5. Little crisp water splash dots where ramp & logs meet the pond
    if ((f % 16) < 8) {
      px(hx - 15, ry + 11, WATER[5]);
      px(hx - 4, ry + 11, WATER[5]);
    }
    px(hx + 21, ry + 7, WATER[5]);
    px(hx - 21, ry + 7, WATER[4]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_duck_coop_hut_16bit;
},
function(){
const chalk_pastel_grater_16bit = (() => {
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

  const K = rgb("#251728");
  const RED = ["#52141e", "#85222b", "#ba353b", "#e35454", "#ff8a80"].map(rgb);
  const MESH = ["#363c4d", "#5c667a", "#8d98b0", "#bfc9db", "#ebf2fc"].map(rgb);
  const PINK = ["#8c3657", "#c4567e", "#eb82a8", "#f7b5ce", "#ffe0ec", "#fff4f8"].map(rgb);
  const WRAP = [rgb("#bfb6ab"), rgb("#e8e0d5"), rgb("#fcf8f2")];
  const DUST_SH = rgb("#c9819d");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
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

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const flakes = [
    { ox: -10, ph: 0.0, sp: 1.0, r: 1.4 },
    { ox: -6, ph: 0.25, sp: 1.25, r: 1.0 },
    { ox: -3, ph: 0.48, sp: 1.1, r: 1.6 },
    { ox: 1, ph: 0.12, sp: 1.35, r: 1.1 },
    { ox: 4, ph: 0.65, sp: 1.15, r: 1.5 },
    { ox: 7, ph: 0.38, sp: 1.0, r: 1.0 },
    { ox: 10, ph: 0.81, sp: 1.2, r: 1.3 },
    { ox: -1, ph: 0.72, sp: 1.4, r: 0.9 },
    { ox: 2, ph: 0.91, sp: 1.05, r: 1.2 },
    { ox: -8, ph: 0.56, sp: 1.3, r: 1.1 },
    { ox: 6, ph: 0.04, sp: 1.25, r: 0.9 },
    { ox: 0, ph: 0.32, sp: 1.15, r: 1.3 }
  ];

  function render(f) {
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const slide = Math.sin(ph) * 6.5;

    // 1. Falling soft pale-pink pastel dust puffs drifting down beneath the silver mesh
    part(() => {
      // Soft settled powder cloud mound forming subtly underneath frame
      const puffW = 14 + Math.sin(ph * 2) * 1.6;
      oval(34, 55, puffW, 3.8, PINK[2]);
      oval(33, 54, puffW - 2.5, 3.0, PINK[3]);
      oval(32, 53.2, puffW - 6.0, 2.0, PINK[4]);
      // Little wispy scattered powder specks around base mound
      px(34 - puffW - 2, 56, PINK[3]);
      px(34 + puffW + 1, 56, PINK[3]);

      for (const fl of flakes) {
        const life = (t * fl.sp + fl.ph) % 1;
        const fx = 34 + fl.ox + Math.sin(life * 7 + fl.ph * 8) * 1.8 + slide * (1 - life) * 0.25;
        const fy = 36 + life * 19;
        const col = life < 0.3 ? PINK[4] : (life < 0.7 ? PINK[3] : PINK[2]);
        if (fl.r >= 1.3 && life < 0.6) {
          oval(fx, fy, fl.r * 0.9, fl.r * 0.8, col);
        } else {
          px(fx, fy, col);
          if (fl.r > 1.1) px(fx + 1, fy, PINK[5]);
        }
      }
    }, DUST_SH, 1);

    // 2. Red wooden grater tray frame (3/4 tilted rectangle showing inner mesh bottom)
    part(() => {
      // Outer underside thickness bevel
      poly([[9, 28], [58, 28], [59, 36], [10, 36]], (x, y) => {
        if (y >= 34) return RED[0];
        if (x < 14 || x > 54) return RED[1];
        return RED[2];
      });
      // Top bevel frame surface
      poly([[15, 16], [53, 16], [59, 28], [9, 28]], (x, y) => {
        if (y <= 17) return RED[4];
        if (y >= 26) return RED[3];
        return RED[2];
      });
      // Mortise corner wood joint accent lines
      line(17, 16, 13, 28, RED[0]);
      line(51, 16, 55, 28, RED[0]);
      line(10, 29, 12, 35, RED[0]);
      line(57, 29, 55, 35, RED[0]);
      // Crisp bright wood rim edge highlight
      line(15, 16, 52, 16, RED[4]);
      line(10, 28, 57, 28, RED[4]);
    }, K, 1);

    // 3. Recessed woven silver wire grating mesh screen inside the red frame
    part(() => {
      poly([[19, 18], [49, 18], [53, 26], [15, 26]], (x, y) => {
        // Woven crosshatch metal wire mesh texture
        const wx = (x + y) % 3 === 0;
        const wy = (x - y + 60) % 3 === 0;
        if (y === 18) return MESH[0];
        if (wx && wy) return MESH[4];
        if (wx || wy) return (x < 34 ? MESH[3] : MESH[2]);
        return MESH[1];
      });
      // Tiny pink chalk streak smeared right across center where pastel rubs!
      const sx0 = 26 + Math.min(0, slide);
      const sx1 = 42 + Math.max(0, slide);
      for (let y = 20; y <= 24; y++) {
        for (let x = Math.round(sx0); x <= Math.round(sx1); x++) {
          if ((x + y) % 2 === 0) px(x, y, y === 22 ? PINK[4] : PINK[3]);
        }
      }
      // Subtle specular shimmer glint along right mesh corner
      px(48, 20, MESH[4]); px(47, 21, MESH[4]);
    }, K, 1);

    // 4. Chunky rounded pink chalk pastel stick rubbing back-and-forth across mesh
    part(() => {
      const bx = 34 + slide;
      const by = 21;
      // Angled cylinder going from worn flat rubbing tip at (bx-5, by+2) up-right to (bx+13, by-10)
      const dx = 18, dy = -11;
      const len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len;
      const nx = -uy, ny = ux; // upward-left normal

      for (let s = 0; s <= len; s += 0.45) {
        const cx = bx - 5 + ux * s;
        const cy = by + 2 + uy * s;
        const isSleeve = s > 7.5 && s < 15.5;
        const r = isSleeve ? 4.4 : 4.1;
        for (let v = -r; v <= r; v += 0.45) {
          const x = cx + nx * v;
          const y = cy + ny * v;
          let col;
          if (isSleeve) {
            if (Math.abs(s - 7.8) < 0.7 || Math.abs(s - 15.2) < 0.7) col = PINK[1];
            else if (v < -1.5) col = WRAP[2];
            else if (v < 1.2) col = WRAP[1];
            else col = WRAP[0];
          } else {
            if (v < -2.0) col = PINK[4];
            else if (v < 0.0) col = PINK[3];
            else if (v < 2.1) col = PINK[2];
            else col = PINK[1];
          }
          px(x, y, col);
        }
      }
      // Flat worn bottom contact tip touching mesh
      oval(bx - 5, by + 2, 3.6, 2.2, PINK[1]);
      oval(bx - 5.4, by + 1.8, 2.4, 1.4, PINK[5]);
      // Round top butt end of pastel stick
      oval(bx + 13, by - 9, 3.4, 4.0, PINK[2]);
      oval(bx + 12.6, by - 9.4, 2.3, 2.8, PINK[4]);
      // Tiny crisp chalk crumbs popping at rubbing contact point
      px(bx - 8, by + 3, PINK[5]);
      px(bx - 2, by + 4, PINK[4]);
    }, K, 1);

    // 5. Little motion swoosh ticks showing crisp back-and-forth rubbing action
    const dir = Math.cos(ph);
    if (Math.abs(dir) > 0.35) {
      const mx = dir > 0 ? 18 : 50;
      const my = 12;
      line(mx, my, mx + (dir > 0 ? -3 : 3), my + 1, PINK[4]);
      line(mx + (dir > 0 ? -1 : 1), my + 3, mx + (dir > 0 ? -4 : 4), my + 3, PINK[3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chalk_pastel_grater_16bit;
},
function(){
const seaweed_harvester_fisher_16bit = (() => {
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

  const K = rgb("#251728");
  const YEL = ["#7d440e", "#bd7415", "#e8a91e", "#ffd347", "#fff19e"].map(rgb);
  const SKIN = ["#bd745a", "#e6a688", "#ffcbb0", "#ffe5d6"].map(rgb);
  const CHEEK = rgb("#f58d82");
  const HAIR = [rgb("#45271d"), rgb("#73422f")];
  const BOOT = ["#122a4d", "#1e4b82", "#3176bf", "#64abf0", "#b8dfff"].map(rgb);
  const WOOD = ["#4f2b14", "#824d26", "#b87a42", "#e0ab6e"].map(rgb);
  const IRON = ["#1e2130", "#3a4054", "#66708c"].map(rgb);
  const KELP = ["#103824", "#1b5e38", "#2d9150", "#5bc46c", "#a6eb98"].map(rgb);
  const FOAM = [rgb("#2b79ad"), rgb("#6ec2e8"), rgb("#e0f7ff")];
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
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
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f / 36 * Math.PI * 2;
    // Vigorous steady pulling wave
    const pull = Math.sin(ph);
    const lean = Math.round(pull * -2.2); // leans left/back when pulling right-to-left
    const bob = Math.round(Math.abs(pull) * 1.1);
    const blink = f >= 27 && f <= 29;

    const fx = 23 + lean;
    const fy = 33 + bob;

    // 1. Shallow tide puddle base under fisher & seaweed
    part(() => {
      oval(33, 55.5, 22, 4.2, FOAM[0]);
      oval(32, 54.8, 19.5, 3.0, FOAM[1]);
      line(18, 56, 25, 56, FOAM[2]);
      line(42, 55, 50, 55, FOAM[2]);
    }, K, 1);

    // 2. Sturdy blue rubber sea boots planted firmly
    part(() => {
      // Back boot (left)
      poly([[15, 46], [22, 46], [22, 55], [13, 55], [13, 52], [15, 51]], BOOT[1]);
      rect(15, 46, 7, 2, BOOT[3]);
      rect(13, 54, 9, 2, BOOT[0]);
      // Front boot (right)
      poly([[23, 46], [30, 46], [31, 55], [22, 55]], (x, y) => {
        if (y <= 47) return BOOT[4];
        if (x < 25) return BOOT[3];
        if (x > 28) return BOOT[1];
        return BOOT[2];
      });
      // Toe bulge & pale tread sole highlight
      oval(30.5, 53.5, 3.0, 2.2, BOOT[2]);
      px(30.5, 52.3, BOOT[4]);
      rect(22, 54.5, 11, 1.5, BOOT[0]);
    }, K, 1);

    // 3. Sunny yellow waterproof raincoat/slicker torso
    part(() => {
      poly([
        [fx - 8, fy],
        [fx + 7, fy],
        [fx + 10, fy + 14],
        [fx - 10, fy + 14]
      ], (x, y) => {
        if (x < fx - 5) return YEL[4];
        if (x < fx + 1) return YEL[3];
        if (x > fx + 6) return YEL[1];
        return YEL[2];
      });
      // Front center storm placket & cute dark navy snap buttons
      line(fx + 2, fy + 1, fx + 3, fy + 14, YEL[1]);
      for (const by of [fy + 4, fy + 8, fy + 12]) {
        px(fx + 1, by, BOOT[0]);
      }
      // Pocket flap
      rect(fx - 7, fy + 8, 5, 2, YEL[1]);
      line(fx - 7, fy + 8, fx - 3, fy + 8, YEL[4]);
      // Hem highlight
      line(fx - 9, fy + 13, fx + 9, fy + 13, YEL[0]);
    }, K, 1);

    // 4. Back arm holding lower rake handle
    const rPull = pull * -3.5;
    const h0x = fx - 2, h0y = fy + 5;
    const h1x = 50 + rPull, h1y = 44 + bob * 0.5;

    // 5. Cheerful smiling fisher head & classic sou'wester yellow rain hat
    const hx = fx + 1;
    const hy = fy - 11;
    part(() => {
      // Hair peeking beneath hat brim
      oval(hx - 4.5, hy + 2, 4.5, 4.5, HAIR[0]);
      oval(hx + 3.5, hy + 1, 3.5, 4.0, HAIR[1]);
      // Round rosy chibi face
      oval(hx, hy + 1, 8.2, 7.6, SKIN[1]);
      oval(hx - 1, hy + 0.5, 7.0, 6.4, SKIN[2]);
      oval(hx - 2.5, hy - 1.5, 4.5, 3.5, SKIN[3]);
      // Rosy cheeks
      oval(hx - 3.5, hy + 3.2, 1.8, 1.2, CHEEK);
      oval(hx + 5.2, hy + 3.2, 1.6, 1.1, CHEEK);
      // Bright eyes (with cute blink)
      if (blink) {
        line(hx - 3, hy + 0.5, hx - 1, hy + 0.5, K);
        line(hx + 3, hy + 0.5, hx + 5, hy + 0.5, K);
      } else {
        rect(hx - 2, hy - 1, 2, 3, K); px(hx - 2, hy - 1, W);
        rect(hx + 3, hy - 1, 2, 3, K); px(hx + 3, hy - 1, W);
      }
      // Happy wide grin
      line(hx, hy + 4.5, hx + 3, hy + 4.5, K);
      px(hx + 1, hy + 5.2, CHEEK);
      px(hx + 2, hy + 5.2, CHEEK);
    }, K, 1);

    // Classic wide-brimmed sou'wester rain hat
    part(() => {
      // Flared curved back brim tail
      poly([[hx - 13, hy - 2], [hx - 7, hy - 10], [hx + 9, hy - 8], [hx + 12, hy - 3], [hx + 4, hy - 1], [hx - 7, hy - 1]], (x, y) => {
        if (y < hy - 7) return YEL[4];
        if (x > hx + 5) return YEL[1];
        return YEL[2];
      });
      // Rounded dome crown
      oval(hx - 0.5, hy - 8.0, 8.6, 6.2, YEL[2]);
      oval(hx - 2.0, hy - 9.0, 6.5, 4.4, YEL[3]);
      oval(hx - 3.2, hy - 10.2, 4.0, 2.2, YEL[4]);
      // Hat band crease
      line(hx - 8, hy - 5, hx + 8, hy - 5, YEL[1]);
      // Brim front upturned lip highlight
      line(hx - 11, hy - 2, hx + 10, hy - 3, YEL[4]);
      // Neck rain cord
      line(hx - 5, hy + 7, hx - 2, hy + 10, YEL[0]);
      line(hx + 5, hy + 7, hx + 2, hy + 10, YEL[0]);
    }, K, 1);

    // 6. Long diagonal wooden-handled seaweed rake & curved iron tines
    part(() => {
      line(h0x - 6, h0y - 3, h1x, h1y, WOOD[1], 3);
      line(h0x - 6, h0y - 4, h1x, h1y - 1, WOOD[3], 1);
      // Iron ferrule collar & wide cross head
      oval(h1x, h1y, 2.2, 2.2, IRON[1]);
      line(h1x - 2, h1y - 4, h1x + 5, h1y + 1, IRON[2], 2);
      // Curved multi-tine rake prongs digging into kelp
      for (let i = 0; i < 4; i++) {
        const tx = h1x - 2 + i * 2.2;
        const ty = h1y - 3 + i * 1.4;
        line(tx, ty, tx - 1, ty + 8, IRON[1]);
        px(tx - 1, ty + 8, IRON[0]);
      }
    }, K, 1);

    // 7. Foreground yellow sleeve & hands gripping rake firmly
    part(() => {
      line(fx + 3, fy + 2, fx + 7 + Math.round(rPull * 0.2), fy + 6, YEL[3], 4);
      line(fx - 4, fy + 3, fx - 1 + Math.round(rPull * 0.2), fy + 6, YEL[4], 3);
      // Hands gripping shaft
      oval(fx + 7 + rPull * 0.2, fy + 6, 2.4, 2.2, SKIN[2]);
      oval(fx - 2 + rPull * 0.2, fy + 5, 2.4, 2.2, SKIN[2]);
    }, K, 1);

    // 8. Lush fresh waving emerald-green kelp / seaweed ribbons draped over rake!
    part(() => {
      const wave = Math.sin(ph - 0.6) * 2.0;
      const kx = h1x + 1, ky = h1y + 1;
      // Distinct wavy ribbon fronds fanning out cleanly from rake tines
      const strands = [
        { ox: -5, oy: 1, len: 12, dir: -0.2 },
        { ox: -1, oy: 0, len: 14, dir: 0.1 },
        { ox: 3, oy: 1, len: 13, dir: 0.45 },
        { ox: 6, oy: 3, len: 9, dir: 0.7 }
      ];
      for (let s = 0; s < strands.length; s++) {
        const st = strands[s];
        for (let k = 0; k < st.len; k++) {
          const sx = kx + st.ox + k * st.dir + Math.sin(ph - k * 0.45 + s * 1.1) * 1.7;
          const sy = ky + st.oy + k * 0.85;
          if (sx > 58 || sy > 57) continue;
          const rw = (k < 2 || k > st.len - 3) ? 1.3 : 1.9;
          oval(sx, sy, rw, 1.3, k < 4 ? KELP[3] : (k < 8 ? KELP[2] : KELP[1]));
          if (k % 3 === 1) px(sx - 0.5, sy - 0.4, KELP[4]);
        }
      }
      // Small glossy draped kelp loop hanging over upper rake shaft
      line(kx - 4, ky - 2, kx - 6 + wave * 0.3, ky + 6, KELP[3]);
      line(kx - 3, ky - 2, kx - 4 + wave * 0.3, ky + 5, KELP[2]);
      px(kx - 4, ky - 2, KELP[4]);
    }, K, 1);

    // 9. Crisp sea water droplets flicking off freshly pulled seaweed
    const dLife = (f % 18) / 18;
    const dx1 = h1x + 5 + dLife * 5;
    const dy1 = h1y - 2 - Math.sin(dLife * Math.PI) * 5;
    if (dx1 < 61 && dy1 > 8) {
      px(dx1, dy1, FOAM[2]);
      px(dx1 - 2, dy1 + 3, FOAM[1]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return seaweed_harvester_fisher_16bit;
},
function(){
const old_bookbindery_loft_16bit = (() => {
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

  const K = rgb("#251728");
  const FRAME = [rgb("#3b231d"), rgb("#593628"), rgb("#7d4f38")];
  const WOOD = ["#2d1a16", "#4a2b21", "#6b3f2d", "#8c573c", "#b0764d", "#d9a46c"].map(rgb);
  const FLOOR = ["#3d241b", "#593424", "#784a31", "#996441", "#bd8657", "#e6b877"].map(rgb);
  const WALL = ["#47342c", "#664c3d", "#8a6850", "#b8916b", "#e3c08a"].map(rgb);
  const SKY = [rgb("#ffd980"), rgb("#ffeda8"), rgb("#fff9db")];
  const SUN = [rgb("#f5c76e"), rgb("#ffe49e"), rgb("#fff7cf")];
  const BOOKS = [
    rgb("#8f2930"), rgb("#c24343"),
    rgb("#26593b"), rgb("#3d8252"),
    rgb("#264473"), rgb("#3c6ba8"),
    rgb("#a8782c"), rgb("#d4a442"),
    rgb("#69375e"), rgb("#b8a894")
  ];
  const GOLD = rgb("#ffe38c");
  const PAPER = [rgb("#c9b99c"), rgb("#e8dcc2"), rgb("#fcf5e3")];
  const BRASS = [rgb("#8a6220"), rgb("#c79434"), rgb("#f5ce62")];
  const MOTE = [rgb("#ffe699"), rgb("#fffce0")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  // Crisp beveled square vignette bounds: 6..61 -> 56x56 (82.4% occ, 6px margin all sides!)
  const X0 = 6, Y0 = 6, X1 = 61, Y1 = 61;

  function insideVignette(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    // Chamfered 2px rounded corners
    const dx = Math.max(X0 + 3 - x, 0, x - (X1 - 3));
    const dy = Math.max(Y0 + 3 - y, 0, y - (Y1 - 3));
    return dx + dy <= 4;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!insideVignette(x, y)) return;
    main[y * N + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  // Sunbeam geometry test: diagonal ray streaming from upper-right casement down to workbench & floor
  function sunBeam(x, y) {
    // Upper edge line from (40, 12) down-left to (12, 50)
    // Lower edge line from (56, 28) down-left to (34, 58)
    const t = (y - 12) / 46;
    if (t < 0 || t > 1) return 0;
    const left = 40 - t * 28;
    const right = 58 - t * 22;
    if (x < left || x > right) return 0;
    const edgeDist = Math.min(x - left, right - x) / ((right - left) * 0.45);
    return Math.max(0, Math.min(1, edgeDist)) * (1 - t * 0.35);
  }

  const motes = [
    { x: 46, y: 18, vx: -0.35, vy: 0.45, ph: 0.0 },
    { x: 51, y: 24, vx: -0.45, vy: 0.30, ph: 0.2 },
    { x: 42, y: 27, vx: -0.25, vy: -0.20, ph: 0.41 },
    { x: 48, y: 31, vx: -0.40, vy: 0.35, ph: 0.63 },
    { x: 37, y: 34, vx: -0.30, vy: 0.25, ph: 0.14 },
    { x: 32, y: 39, vx: -0.20, vy: -0.30, ph: 0.77 },
    { x: 43, y: 40, vx: -0.35, vy: 0.20, ph: 0.52 },
    { x: 26, y: 44, vx: -0.25, vy: 0.30, ph: 0.88 },
    { x: 35, y: 46, vx: -0.15, vy: -0.25, ph: 0.31 },
    { x: 21, y: 50, vx: -0.20, vy: 0.20, ph: 0.68 },
    { x: 39, y: 22, vx: -0.30, vy: 0.15, ph: 0.09 },
    { x: 29, y: 32, vx: -0.22, vy: 0.28, ph: 0.46 }
  ];

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const beamBreath = 0.88 + Math.sin(ph) * 0.12;

    // 1. Cozy timber walls & beamed loft ceiling
    for (let y = Y0; y <= 44; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideVignette(x, y)) continue;
        if (y <= 11) {
          // Sloped dark timber rafters ceiling
          px(x, y, (x % 9 < 2) ? WOOD[0] : (y < 9 ? WOOD[1] : WOOD[2]));
        } else {
          // Warm plaster walls getting lighter near casement
          const lit = x > 36 ? 2 : (x > 26 ? 1 : 0);
          px(x, y, WALL[Math.min(4, lit + ((y > 20 && y < 38) ? 1 : 0))]);
        }
      }
    }

    // 2. Warm wooden floorboards with perspective plank lines
    for (let y = 45; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!insideVignette(x, y)) continue;
        const py = y - 45;
        const seam = (py % 4 === 0) || ((x + (Math.floor(py / 4) * 11)) % 14 === 0);
        const shade = py < 4 ? 1 : (py < 10 ? 2 : 1);
        px(x, y, seam ? FLOOR[0] : FLOOR[shade]);
      }
    }

    // 3. Tall floor-to-ceiling antique wooden bookcase (left & back-left wall)
    rect(8, 10, 29, 36, WOOD[1]);
    rect(8, 10, 29, 2, WOOD[3]); // crown molding
    // Bookcase vertical dividers
    for (const dx of [8, 18, 28, 36]) rect(dx, 12, 2, 34, WOOD[2]);
    // 5 packed shelves filled with jewel-toned leather-bound books
    const shelfYs = [12, 19, 26, 33, 40];
    for (let si = 0; si < shelfYs.length; si++) {
      const sy = shelfYs[si];
      rect(8, sy + 5, 29, 2, WOOD[3]);
      rect(8, sy + 6, 29, 1, WOOD[0]);
      // Populate books across each shelf bay
      for (const bx0 of [10, 20, 30]) {
        const bw = bx0 === 30 ? 6 : 8;
        let cx = bx0;
        let k = si * 7 + bx0;
        while (cx < bx0 + bw) {
          const w = (k % 3 === 0) ? 2 : 1;
          const h = 4 + (k % 2);
          if (cx + w > bx0 + bw) break;
          const col = BOOKS[k % BOOKS.length];
          rect(cx, sy + 5 - h, w, h, col);
          if (k % 4 === 0) px(cx, sy + 5 - h + 1, GOLD);
          if (k % 5 === 1) px(cx, sy + 5 - h + 2, PAPER[1]);
          cx += w;
          k += 3;
        }
      }
    }
    // Leaning brass-tipped rolling ladder rail along top shelf
    for (let x = 9; x <= 37; x++) px(x, 14, BRASS[1]);
    rect(15, 14, 1, 32, WOOD[4]);
    rect(19, 14, 1, 32, WOOD[4]);
    for (let ry = 17; ry <= 43; ry += 5) rect(16, ry, 3, 1, WOOD[5]);

    // 4. Tall warm sunlit arched mullioned loft casement on right wall
    for (let y = 13; y <= 34; y++) {
      for (let x = 41; x <= 57; x++) {
        const dx = (x - 49) / 8.2;
        const archOk = y >= 21 || (dx * dx + Math.pow((y - 21) / 8.2, 2) <= 1.0);
        if (!archOk) continue;
        const mullion = (x === 49) || (y === 22) || (y === 28);
        if (mullion) {
          px(x, y, WOOD[1]);
        } else {
          const skyIdx = y < 20 ? 2 : (y < 28 ? 1 : 0);
          px(x, y, SKY[skyIdx]);
        }
      }
    }
    // Wooden sill ledge
    rect(40, 34, 19, 2, WOOD[4]);
    rect(40, 35, 19, 1, WOOD[1]);

    // 5. Cozy sunlit bookbindery workbench beneath the casement
    // Rear & front legs
    rect(34, 41, 2, 11, WOOD[1]);
    rect(55, 41, 2, 11, WOOD[0]);
    rect(30, 44, 2, 11, WOOD[2]);
    rect(51, 44, 2, 11, WOOD[1]);
    // Thick wooden tabletop
    for (let y = 39; y <= 44; y++) {
      for (let x = 28; x <= 58; x++) {
        px(x, y, y <= 40 ? FLOOR[4] : (y === 41 ? FLOOR[3] : WOOD[1]));
      }
    }
    // Open folio book & stacked leather bound books on desk
    rect(32, 37, 9, 3, BOOKS[0]);
    rect(33, 37, 7, 2, PAPER[2]);
    px(36, 37, WOOD[1]); px(36, 38, WOOD[1]);
    // Small brass bookbinding press screw on right of desk
    rect(48, 37, 7, 3, WOOD[3]);
    rect(48, 33, 7, 2, WOOD[4]);
    rect(49, 35, 1, 2, BRASS[1]);
    rect(53, 35, 1, 2, BRASS[1]);
    rect(51, 30, 1, 3, BRASS[2]);
    rect(49, 30, 5, 1, BRASS[1]);
    // Rolled parchment scroll & tiny glue pot
    rect(43, 37, 4, 2, PAPER[1]);
    px(43, 37, PAPER[2]);
    rect(43, 34, 2, 3, BRASS[0]);
    px(43, 34, GOLD);

    // Small wooden workshop stool in front of desk
    rect(38, 49, 8, 2, WOOD[4]);
    rect(39, 51, 1, 5, WOOD[1]);
    rect(44, 51, 1, 5, WOOD[1]);

    // 6. Opaque Bayer-dithered diagonal golden sunbeam washing warmly over room
    for (let y = Y0 + 1; y < Y1; y++) {
      for (let x = X0 + 1; x < X1; x++) {
        if (!insideVignette(x, y)) continue;
        const b = sunBeam(x, y) * beamBreath;
        if (b <= 0.16) continue;
        const n = bayer(x, y);
        if (b > 0.74 && n < 0.18) {
          px(x, y, SUN[2]);
        } else if (b > 0.48 && n < 0.22) {
          px(x, y, SUN[1]);
        } else if (b > 0.25 && n < 0.14) {
          px(x, y, SUN[0]);
        }
      }
    }

    // Bright warm sunlight trapezoid landing gently on floor planks
    for (let y = 48; y <= 57; y++) {
      const t = (y - 48) / 9;
      const lx = Math.round(20 - t * 4);
      const rx = Math.round(33 - t * 3);
      for (let x = lx; x <= rx; x++) {
        if (bayer(x, y) < 0.30 * beamBreath) px(x, y, FLOOR[5]);
      }
    }

    // 7. Floating golden dust motes drifting softly inside the sunbeam
    for (const m of motes) {
      const u = (f / 48 + m.ph) % 1;
      const mx = m.x + Math.sin(u * Math.PI * 2) * 2.2 + m.vx * 3;
      const my = m.y + Math.cos(u * Math.PI * 2) * 1.8 - Math.sin(u * Math.PI) * 2.5;
      if (!insideVignette(mx, my)) continue;
      if (sunBeam(mx, my) > 0.08) {
        const bright = Math.sin(u * Math.PI * 2 + 1) > 0.2;
        px(mx, my, bright ? MOTE[1] : MOTE[0]);
      }
    }

    // 8. Crisp dark walnut architectural frame border & ink outline
    for (let y = Y0 - 1; y <= Y1 + 1; y++) {
      for (let x = X0 - 1; x <= X1 + 1; x++) {
        if (insideVignette(x, y)) {
          const edge = !insideVignette(x - 1, y) || !insideVignette(x + 1, y) || !insideVignette(x, y - 1) || !insideVignette(x, y + 1);
          if (edge) {
            main[y * N + x] = (x === X0 || y === Y0) ? FRAME[2] : ((x === X1 || y === Y1) ? FRAME[0] : FRAME[1]);
          }
        } else {
          const adj = insideVignette(x - 1, y) || insideVignette(x + 1, y) || insideVignette(x, y - 1) || insideVignette(x, y + 1);
          if (adj) main[y * N + x] = K;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return old_bookbindery_loft_16bit;
}
]);
