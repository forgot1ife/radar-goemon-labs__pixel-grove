window.pixelBatch("9321-hi",[
function(){
const dev_laptop_open_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length);
    return ramp[i];
  }
  function makeRamp(cols) { return cols.map(hex); }

  const SIL = makeRamp(["#3e465c", "#59637c", "#78839e", "#9aa6bf", "#bcc6da", "#d8e0ee", "#edf2fa", "#ffffff"]);
  const DARK_SIL = makeRamp(["#282e3f", "#384056", "#4b556e", "#636e8a", "#7f8ba8"]);
  const KEY_R = makeRamp(["#1a1e2e", "#252b40", "#333b54", "#46506e", "#5e6a8a"]);
  const BEZ = makeRamp(["#111524", "#1b2135", "#273049", "#374262"]);
  const OUT_D = hex("#1f2336");
  const OUT_M = hex("#363d58");
  const OUT_L = hex("#586382");

  const SCR_BG0 = hex("#0f172b");
  const SCR_BG1 = hex("#15203a");
  const SCR_GRID = hex("#213254");
  const BAR_RAMPS = [
    makeRamp(["#145b9e", "#2285d6", "#4ab6ff", "#a8e3ff"]),
    makeRamp(["#136e63", "#1fa38a", "#43d6b2", "#a8ffe6"]),
    makeRamp(["#8c5e12", "#c98b18", "#f7be32", "#fff09c"]),
    makeRamp(["#8a2a44", "#c43f62", "#f26b88", "#ffc2d0"]),
    makeRamp(["#4b2e8a", "#734ac4", "#a278f5", "#dbc8ff"])
  ];
  const LINE_COL = hex("#fff59e");
  const LINE_GLOW = hex("#ffbe3b");
  const WHITE = hex("#ffffff");
  const CYAN = hex("#7ce8ff");
  const GOLD = hex("#ffe066");

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c;
    locc[i] = 1;
  }
  function commitLayer(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) {
          base[i] = layer[i];
          occ[i] = 1;
        } else if (edgeD && (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N])) {
          if (!occ[i]) {
            base[i] = !locc[i - N] ? edgeL : edgeD;
            occ[i] = 1;
          } else {
            base[i] = mix(base[i], edgeD, 0.55);
          }
        }
      }
    }
    layer.fill(0);
    locc.fill(0);
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let dx = 0, dy = 0;
        if (x < x0 + r) dx = x0 + r - x;
        else if (x > x1 - r) dx = x - (x1 - r);
        if (y < y0 + r) dy = y0 + r - y;
        else if (y > y1 - r) dy = y - (y1 - r);
        if (dx * dx + dy * dy <= r * r) {
          const c = fn(x, y);
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function quad(xL0, xR0, y0, xL1, xR1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const v = clamp((y - y0) / (y1 - y0), 0, 1);
      const xl = xL0 + (xL1 - xL0) * v;
      const xr = xR0 + (xR1 - xR0) * v;
      for (let x = Math.ceil(xl); x <= Math.floor(xr); x++) {
        const u = (x - xl) / Math.max(1, xr - xl);
        const c = fn(x, y, u, v);
        if (c) setL(x, y, c);
      }
    }
  }

  // Screen bounds (slight front elevation with rich depth bevel)
  const lidL = 22, lidR = 141, lidT = 26, lidB = 96;
  const scrL = 28, scrR = 135, scrT = 33, scrB = 90;

  // Back aluminum rim thickness (slightly offset up/left for 3D machined lip)
  rrect(lidL - 1, lidT - 2, lidR + 1, lidB + 1, 7, (x, y) => {
    const brush = (hash2(x >> 1, y) - 0.5) * 0.06;
    const t = 0.85 - (x - lidL) / 145 * 0.35 - (y - lidT) / 110 * 0.25 + brush;
    return pick(SIL, t, x, y, 0.2);
  });
  commitLayer(OUT_D, OUT_L);

  // Inner dark glass bezel
  rrect(lidL + 1, lidT + 1, lidR - 1, lidB - 1, 5, (x, y) => {
    const topRim = y <= lidT + 2;
    const leftRim = x <= lidL + 2;
    let t = 0.35 - (x - lidL) / 220 - (y - lidT) / 200;
    if (topRim) t += 0.35;
    if (leftRim) t += 0.18;
    return pick(BEZ, t, x, y, 0.15);
  });
  // Webcam lens dot + tiny green mic dot at top bezel
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const d = dx * dx + dy * dy;
      if (d <= 4) setL(82 + dx, 29 + dy, d === 0 ? hex("#44b8ff") : d <= 1 ? hex("#1c4a80") : hex("#0b101f"));
    }
  }
  setL(81, 28, WHITE);
  setL(76, 29, hex("#3d4a66"));
  setL(88, 29, hex("#3d4a66"));
  // Static base screen wallpaper
  for (let y = scrT; y <= scrB; y++) {
    for (let x = scrL; x <= scrR; x++) {
      const diag = (x - scrL) * 0.004 + (y - scrT) * 0.008;
      let c = diag > 0.35 ? SCR_BG0 : SCR_BG1;
      if (y === scrT || y === scrB || x === scrL || x === scrR) c = hex("#090d1a");
      else if (y < scrT + 6) c = hex("#1d2b4c");
      setL(x, y, c);
    }
  }
  // Tiny UI control dots in top titlebar of screen
  setL(scrL + 4, scrT + 3, hex("#ff5f6d")); setL(scrL + 5, scrT + 3, hex("#ff5f6d"));
  setL(scrL + 8, scrT + 3, hex("#ffc947")); setL(scrL + 9, scrT + 3, hex("#ffc947"));
  setL(scrL + 12, scrT + 3, hex("#43d68a")); setL(scrL + 13, scrT + 3, hex("#43d68a"));
  commitLayer(OUT_D, OUT_M);

  // Hinge bar with ambient occlusion shadow
  rrect(36, 94, 127, 99, 2, (x, y) => {
    const t = y === 94 ? 0.08 : y === 95 ? 0.55 : y === 96 ? 0.72 : 0.25;
    return pick(DARK_SIL, t - (x - 82) * 0.002, x, y, 0.12);
  });
  commitLayer(OUT_D, OUT_D);

  // Keyboard deck trapezoid (wider at front for crisp 3/4 perspective)
  const deckTopY = 98, deckBotY = 128;
  quad(24, 139, deckTopY, 11, 152, deckBotY, (x, y, u, v) => {
    const brush = (hash2(x >> 2, y) - 0.5) * 0.05;
    let t = 0.78 - v * 0.14 - Math.abs(u - 0.35) * 0.22 + brush;
    if (y === deckTopY) t = 0.92;
    if (y === deckTopY + 1 && x >= 34 && x <= 129) t = 0.22; // hinge crease
    if (y === deckBotY) t = 0.98;
    // Recessed keyboard well
    const wellU0 = 0.085, wellU1 = 0.915, wellV0 = 0.14, wellV1 = 0.64;
    if (u > wellU0 && u < wellU1 && v > wellV0 && v < wellV1) {
      t = v < wellV0 + 0.04 ? 0.12 : 0.25;
    }
    // Recessed trackpad
    const tpU0 = 0.34, tpU1 = 0.66, tpV0 = 0.70, tpV1 = 0.93;
    if (u > tpU0 && u < tpU1 && v > tpV0 && v < tpV1) {
      if (v < tpV0 + 0.04 || u < tpU0 + 0.015) return DARK_SIL[1];
      if (v > tpV1 - 0.04 || u > tpU1 - 0.015) return SIL[7];
      return pick(SIL, 0.56 - (u - 0.34) * 0.28 - (v - 0.70) * 0.25, x, y, 0.14);
    }
    return pick(SIL, t, x, y, 0.16);
  });

  // Front machined aluminum chassis edge + chamfered lip + thumb notch + side ports
  quad(11, 152, deckBotY + 1, 14, 149, 136, (x, y, u, v) => {
    const brush = (hash2(x >> 2, y) - 0.5) * 0.06;
    if (v > 0.72) return pick(DARK_SIL, 0.22 + (1 - v) * 0.4 - Math.abs(u - 0.3) * 0.2, x, y, 0.15);
    if (u > 0.43 && u < 0.57 && v < 0.45) {
      return v < 0.16 ? hex("#2b3248") : pick(DARK_SIL, 0.35, x, y, 0.1);
    }
    let t = 0.62 - v * 0.48 - Math.abs(u - 0.28) * 0.3 + brush;
    if (y === deckBotY + 1) t = 0.95;
    if (y === 134 && (x === 22 || x === 23 || x === 27 || x === 28)) return hex("#1c2130");
    return pick(SIL, t, x, y, 0.15);
  });
  // Rubber feet underneath
  for (const [fx0, fx1] of [[24, 34], [129, 139]]) {
    for (let x = fx0; x <= fx1; x++) {
      setL(x, 137, hex("#202436"));
      setL(x, 138, hex("#161926"));
    }
  }
  commitLayer(OUT_D, OUT_M);

  // Subtle metallic speaker grille dots on left and right of keyboard well
  for (let row = 0; row < 5; row++) {
    const y = 104 + row * 2;
    const v = (y - deckTopY) / (deckBotY - deckTopY);
    const xl = Math.round(24 + (11 - 24) * v) + 4;
    const xr = Math.round(139 + (152 - 139) * v) - 4;
    for (let k = 0; k < 2; k++) {
      base[y * N + xl + k * 2] = DARK_SIL[1];
      base[y * N + xr - k * 2] = DARK_SIL[1];
    }
  }

  // Sculpted 3D chiclet keys (saved positions for subtle sparkle!)
  const keys = [];
  const rowCounts = [13, 12, 11, 10];
  for (let r = 0; r < 4; r++) {
    const ry0 = 103 + r * 3.5;
    const v0 = (ry0 - deckTopY) / (deckBotY - deckTopY);
    const xl = 24 + (11 - 24) * v0 + 11;
    const xr = 139 + (152 - 139) * v0 - 11;
    const cnt = rowCounts[r];
    const span = xr - xl;
    const gap = 1.4;
    const kw = (span - gap * (cnt - 1)) / cnt;
    for (let c = 0; c < cnt; c++) {
      const kx0 = Math.round(xl + c * (kw + gap));
      const kx1 = Math.round(xl + c * (kw + gap) + kw - 0.5);
      const ky0 = Math.round(ry0);
      const ky1 = ky0 + 2;
      for (let y = ky0; y <= ky1; y++) {
        for (let x = kx0; x <= kx1; x++) {
          const isTop = y === ky0;
          const isLeft = x === kx0;
          base[y * N + x] = isTop ? (isLeft ? KEY_R[4] : KEY_R[3]) : y === ky1 ? KEY_R[0] : KEY_R[2];
        }
      }
      keys.push([Math.round((kx0 + kx1) * 0.5), ky0]);
    }
  }
  // Bottom row (modifiers + long spacebar)
  const modRow = [[0.09, 0.17], [0.185, 0.265], [0.28, 0.69], [0.705, 0.785], [0.80, 0.90]];
  for (const [u0, u1] of modRow) {
    const ky0 = 117, ky1 = 118;
    const v = (ky0 - deckTopY) / (deckBotY - deckTopY);
    const xl = 24 + (11 - 24) * v;
    const xr = 139 + (152 - 139) * v;
    const kx0 = Math.round(xl + (xr - xl) * u0);
    const kx1 = Math.round(xl + (xr - xl) * u1);
    for (let y = ky0; y <= ky1; y++) {
      for (let x = kx0; x <= kx1; x++) {
        base[y * N + x] = y === ky0 ? KEY_R[3] : KEY_R[1];
      }
    }
  }

  // Selective colored highlight on top-left corner of lid
  for (let i = 0; i < 16; i++) {
    const x = lidL + 6 + i;
    base[lidT * N + x] = WHITE;
  }

  function plotLine(x0, y0, x1, y1, col) {
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const steps = Math.max(dx, dy, 1);
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + (x1 - x0) * s / steps);
      const y = Math.round(y0 + (y1 - y0) * s / steps);
      if (x >= scrL + 1 && x <= scrR - 1 && y >= scrT + 7 && y <= scrB - 1) {
        out[y * N + x] = col;
      }
    }
  }

  function sparkle(cx, cy, r, col) {
    for (let d = -r; d <= r; d++) {
      if (cx + d >= 2 && cx + d < N - 2) out[cy * N + cx + d] = Math.abs(d) <= 1 ? WHITE : col;
      if (cy + d >= 2 && cy + d < N - 2) out[(cy + d) * N + cx] = Math.abs(d) <= 1 ? WHITE : col;
    }
    if (r >= 2) {
      out[(cy - 1) * N + cx - 1] = col; out[(cy - 1) * N + cx + 1] = col;
      out[(cy + 1) * N + cx - 1] = col; out[(cy + 1) * N + cx + 1] = col;
    }
  }

  // Precomputed pie/donut ring pixels inside right side of screen
  const pieCx = 114, pieCy = 64, pieR1 = 8, pieR2 = 14;
  const pieSegs = [hex("#33b8ff"), hex("#43d6b2"), hex("#ffca3a"), hex("#ff5f85")];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.set(base);

    // Subtle animated grid lines on dark display
    for (let y = scrT + 14; y <= scrB - 6; y += 9) {
      for (let x = scrL + 5; x <= scrL + 66; x += 2) {
        out[y * N + x] = SCR_GRID;
      }
    }
    // Axis baseline
    for (let x = scrL + 5; x <= scrL + 66; x++) out[(scrB - 5) * N + x] = hex("#45618e");
    for (let y = scrT + 10; y <= scrB - 5; y++) out[y * N + scrL + 5] = hex("#45618e");

    // 5 animated colorful chart bars
    const baseH = [14, 24, 32, 22, 37];
    const barPts = [];
    for (let i = 0; i < 5; i++) {
      const wave = Math.round(Math.sin(ph + i * 1.15) * 3.8 + Math.cos(ph * 2 - i * 0.7) * 1.4);
      const bh = clamp(baseH[i] + wave, 8, 40);
      const bx0 = scrL + 9 + i * 11;
      const bx1 = bx0 + 7;
      const by1 = scrB - 6;
      const by0 = by1 - bh;
      const ramp = BAR_RAMPS[i];
      for (let y = by0; y <= by1; y++) {
        const vt = 1 - (y - by0) / Math.max(1, by1 - by0);
        for (let x = bx0; x <= bx1; x++) {
          const edgeL = x === bx0 ? 0.25 : x === bx1 ? -0.25 : 0;
          const cap = y === by0 ? 0.35 : 0;
          out[y * N + x] = pick(ramp, 0.35 + vt * 0.48 + edgeL + cap, x, y, 0.14);
        }
      }
      // Crisp bright cap
      for (let x = bx0; x <= bx1; x++) out[by0 * N + x] = ramp[3];
      barPts.push([bx0 + 3, by0 - 4]);
    }

    // Crisp rising yellow trend line + traveling luminous node
    for (let i = 0; i < barPts.length - 1; i++) {
      plotLine(barPts[i][0], barPts[i][1] + 1, barPts[i + 1][0], barPts[i + 1][1] + 1, LINE_GLOW);
      plotLine(barPts[i][0], barPts[i][1], barPts[i + 1][0], barPts[i + 1][1], LINE_COL);
    }
    const pulseIdx = Math.floor((f / 48) * barPts.length);
    for (let i = 0; i < barPts.length; i++) {
      const [px, py] = barPts[i];
      const hot = i === pulseIdx;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= (hot ? 2 : 1)) {
            out[(py + dy) * N + (px + dx)] = hot ? WHITE : LINE_COL;
          }
        }
      }
      if (hot) {
        out[(py - 2) * N + px] = LINE_GLOW;
        out[(py + 2) * N + px] = LINE_GLOW;
        out[py * N + px - 2] = LINE_GLOW;
        out[py * N + px + 2] = LINE_GLOW;
      }
    }

    // Rotating subtle highlight donut ring chart on right side
    const rot = ph;
    for (let dy = -pieR2; dy <= pieR2; dy++) {
      for (let dx = -pieR2; dx <= pieR2; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 >= pieR1 * pieR1 && d2 <= pieR2 * pieR2) {
          let a = Math.atan2(dy, dx) + Math.PI - rot;
          a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          const seg = Math.floor(a / (Math.PI * 0.5)) & 3;
          let c = pieSegs[seg];
          if (dy < -2 && d2 > (pieR2 - 2) * (pieR2 - 2)) c = mix(c, WHITE, 0.35);
          out[(pieCy + dy) * N + (pieCx + dx)] = c;
        }
      }
    }
    // Small legend indicator dots below donut
    for (let i = 0; i < 4; i++) {
      const lx = pieCx - 11 + i * 7;
      for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 4; dx++) out[(82 + dy) * N + lx + dx] = pieSegs[i];
    }

    // Small UI status bar along top right of titlebar
    const barPos = 104 + Math.round((Math.sin(ph) * 0.5 + 0.5) * 20);
    for (let x = 102; x <= 128; x++) out[(scrT + 3) * N + x] = x <= barPos ? CYAN : hex("#2a3d66");

    // Soft diagonal glass sheen sweeping smoothly across screen
    const sheenX = -20 + ((f * 4) % 192);
    for (let y = scrT + 1; y <= scrB - 1; y++) {
      const bx = sheenX - (y - scrT) * 0.7;
      for (let k = 0; k < 14; k++) {
        const x = Math.round(bx + k);
        if (x > scrL && x < scrR && (k < 4 || k === 9 || k === 11)) {
          const i = y * N + x;
          out[i] = mix(out[i], k < 4 ? WHITE : CYAN, k < 4 ? 0.24 : 0.14);
        }
      }
    }

    // Gentle moving keycap sheen + sparkles
    const keyWave = (f / 48) * 140 + 18;
    for (let i = 0; i < keys.length; i++) {
      const [kx, ky] = keys[i];
      const d = Math.abs(kx - keyWave);
      if (d < 8) {
        out[ky * N + kx] = d < 3 ? WHITE : CYAN;
        out[ky * N + kx + 1] = SIL[6];
      }
    }

    // Subtle crisp sparkle accents on top rim & active screen corner
    const t1 = (f + 4) % 48;
    if (t1 < 10) sparkle(33, 27, [1, 2, 3, 4, 3, 2, 1, 1, 0, 0][t1], CYAN);
    const t2 = (f + 28) % 48;
    if (t2 < 10) sparkle(137, 128, [1, 2, 3, 2, 1, 1, 0, 0, 0, 0][t2], GOLD);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_laptop_open_hi;
},
function(){
const dev_smartphone_blue_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const BLUE_METAL = R(["#10244d", "#183b7c", "#2357ad", "#3478db", "#56a0f7", "#8cc7ff", "#cceaff"]);
  const BEZEL = R(["#0b1326", "#13203d", "#1f325c", "#324b80"]);
  const WALL = R(["#15306b", "#1c4996", "#276bc4", "#3d95e6", "#64c0f8", "#9ee0ff"]);
  const OUT_D = hex("#0f1933");
  const OUT_L = hex("#2e589e");
  const WHITE = hex("#ffffff");
  const CYAN = hex("#9ef0ff");
  const MINT = hex("#7dffca");
  const GOLD = hex("#ffe675");

  // Slight elegant tilt angle (counter-clockwise 4.5 deg to match modern dynamic pose)
  const cx = 80, cy = 83;
  const ang = -0.08;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  function toLocal(x, y) {
    const dx = x - cx, dy = y - cy;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  }
  function sdRoundBox(u, v, hw, hh, r) {
    const qx = Math.abs(u) - (hw - r);
    const qy = Math.abs(v) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }

  // Right-side 3D metallic frame thickness
  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const [u, v] = toLocal(x - 6, y - 2);
      if (sdRoundBox(u, v, 37, 65, 11) <= 0) {
        const t = 0.25 + (1 - (v + 65) / 130) * 0.45 + (u > 28 ? 0.12 : 0);
        // Side button notches & antenna bands
        let c = pick(BLUE_METAL, t, x, y, 0.18);
        if (Math.abs(v + 48) < 1.2 || Math.abs(v - 48) < 1.2) c = hex("#6aa8e8");
        if (u > 35 && v > -26 && v < -8) c = BLUE_METAL[4];
        if (u > 35 && v > -2 && v < 8) c = BLUE_METAL[5];
        setL(x, y, c);
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Subtle side protruding power & volume buttons
  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const [u, v] = toLocal(x - 6, y - 2);
      if (u >= 36.5 && u <= 39.2 && ((v >= -24 && v <= -10) || (v >= -3 && v <= 6))) {
        setL(x, y, v < -15 ? BLUE_METAL[5] : BLUE_METAL[3]);
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Front anodized cobalt aluminum bezel frame
  const screenPix = [];
  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const [u, v] = toLocal(x, y);
      const dOuter = sdRoundBox(u, v, 37, 65, 11);
      if (dOuter <= 0) {
        const dGlass = sdRoundBox(u, v, 33.5, 61.5, 8.5);
        if (dGlass > 0) {
          let t = 0.68 - (u + 37) / 140 - (v + 65) / 220;
          if (dOuter > -1.8 && u < 0 && v < 0) t = 0.96;
          if (dOuter > -1.4 && (u > 18 || v > 40)) t = 0.18;
          setL(x, y, pick(BLUE_METAL, t, x, y, 0.16));
        } else {
          const dScr = sdRoundBox(u, v, 31.2, 59, 6.8);
          if (dScr > 0) {
            let t = 0.25 + (dGlass > -1.4 ? 0.35 : 0);
            if (v < -40 && u < 0) t += 0.25;
            setL(x, y, pick(BEZEL, t, x, y, 0.12));
          } else {
            // Dynamic island pill at top center
            if (sdRoundBox(u, v + 52, 9.5, 2.8, 2.7) <= 0) {
              setL(x, y, hex("#0a0e1b"));
              if (Math.hypot(u - 5.2, v + 52) < 1.3) setL(x, y, hex("#2b6cb8"));
              if (Math.hypot(u - 5.5, v + 52.3) < 0.55) setL(x, y, WHITE);
            } else {
              // Home gesture pill bar near bottom
              if (sdRoundBox(u, v - 54.5, 11, 1.0, 0.9) <= 0) {
                setL(x, y, hex("#d9f2ff"));
              } else {
                const wt = 0.15 + (v + 59) / 118 * 0.72 + (u + 31) / 62 * 0.12;
                setL(x, y, pick(WALL, wt, x, y, 0.22));
              }
            }
            screenPix.push([x, y, u, v]);
          }
        }
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Decorative curved wallpaper wave inside screen
  for (const [x, y, u, v] of screenPix) {
    if (sdRoundBox(u, v + 52, 9.5, 2.8, 2.7) <= 0) continue;
    if (sdRoundBox(u, v - 54.5, 11, 1.0, 0.9) <= 0) continue;
    const wave1 = Math.sin(u * 0.08 + 0.6) * 8 - 8;
    const wave2 = Math.cos(u * 0.06 - 0.5) * 9 + 18;
    if (v > wave2) {
      base[y * N + x] = pick(R(["#184a9e", "#2064c4", "#2c84e0"]), 0.35 + (v - wave2) / 50, x, y, 0.18);
    } else if (v > wave1) {
      base[y * N + x] = pick(R(["#1f61b8", "#3085db", "#55b1f7"]), 0.45 + (v - wave1) / 45, x, y, 0.2);
    }
    // Frosted dock panel behind bottom 4 icons
    if (sdRoundBox(u, v - 42, 28, 7.8, 4.2) <= 0) {
      base[y * N + x] = mix(base[y * N + x], hex("#b6e7ff"), 0.35);
    }
  }

  // App icon definitions: [col, row, bgTop, bgBot, glyphType]
  const iconCols = [-18.5, 0, 18.5];
  const iconRows = [-31, -13, 5, 23];
  const apps = [
    ["#ff5d78", "#c92a4d", "heart"],   ["#38c9ff", "#1c7ad6", "note"],   ["#ffca40", "#d97a16", "star"],
    ["#4ade80", "#169c4f", "leaf"],    ["#fb923c", "#d94f1c", "sun"],    ["#a78bfa", "#6438c9", "gear"],
    ["#38bdf8", "#0d74ba", "cloud"],   ["#f472b6", "#c42d79", "cam"],    ["#60a5fa", "#294ec9", "mail"],
    ["#facc15", "#ca8a04", "home"],    ["#2dd4bf", "#0d9488", "pin"],    ["#fb7185", "#be123c", "bell"]
  ];
  const dockApps = [
    ["#4ade80", "#15803d", "phone"],
    ["#38bdf8", "#1d4ed8", "chat"],
    ["#fbbf24", "#c2410c", "compass"],
    ["#a78bfa", "#5b21b6", "grid"]
  ];

  function drawGlyph(u0, v0, type, u, v) {
    const dx = u - u0, dy = v - v0;
    if (type === "heart") return (Math.hypot(dx + 1.6, dy + 0.8) < 2 || Math.hypot(dx - 1.6, dy + 0.8) < 2 || (dy >= -0.4 && Math.abs(dx) < 3.4 - dy * 0.85 && dy < 3.4));
    if (type === "note") return (Math.hypot(dx + 1.3, dy - 1.8) < 1.5) || (dx > -0.3 && dx < 1.1 && dy > -3 && dy < 2) || (dy >= -3 && dy < -1.5 && dx > -0.3 && dx < 3);
    if (type === "star") {
      const a = Math.atan2(dy, dx) + Math.PI / 2;
      const r = 3.5 * (0.55 + 0.45 * Math.cos(a * 5));
      return Math.hypot(dx, dy) < r;
    }
    if (type === "leaf") return Math.abs(dx + dy * 0.4) < 2.2 - Math.abs(dy) * 0.45 && Math.abs(dy) < 3.2;
    if (type === "sun") return Math.hypot(dx, dy) < 2.1 || (Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.7 && Math.hypot(dx, dy) < 3.7) || ((Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6) && Math.hypot(dx, dy) < 3.8);
    if (type === "gear") return Math.hypot(dx, dy) > 1.2 && Math.hypot(dx, dy) < 2.7 || ((Math.abs(dx) < 0.8 || Math.abs(dy) < 0.8) && Math.hypot(dx, dy) < 3.6);
    if (type === "cloud") return Math.hypot(dx, dy + 0.4) < 2 || Math.hypot(dx - 2, dy + 0.9) < 1.5 || Math.hypot(dx + 1.9, dy + 0.9) < 1.5 || (dy > 0 && dy < 2 && Math.abs(dx) < 2.5);
    if (type === "cam") return (Math.abs(dx) < 3.3 && Math.abs(dy) < 2.3 && Math.hypot(dx, dy) > 1.3) || (dx > -1.3 && dx < 1.3 && dy > -3.1 && dy <= -2.1) || Math.hypot(dx, dy) < 0.7;
    if (type === "mail") return Math.abs(dx) < 3.4 && Math.abs(dy) < 2.4 && (Math.abs(dy + 2.4 - Math.abs(dx) * 0.65) < 0.7 || Math.abs(dx) > 2.6 || Math.abs(dy) > 1.7);
    if (type === "home") return (dy < 0.2 && Math.abs(dx) < 3.4 + dy * 0.95 && dy > -3.4) || (dy >= 0 && dy < 3.1 && Math.abs(dx) < 2.3 && !(dy > 1.1 && Math.abs(dx) < 0.8));
    if (type === "pin") return (Math.hypot(dx, dy + 1) < 2.3 && Math.hypot(dx, dy + 1) > 0.9) || (dy > 0.5 && dy < 3.4 && Math.abs(dx) < (3.4 - dy) * 0.75);
    if (type === "bell") return (dy > -2.8 && dy < 1.8 && Math.abs(dx) < 2.2 + (dy + 2.8) * 0.28) || Math.hypot(dx, dy - 2.6) < 1;
    if (type === "phone") return (Math.abs(dx) < 2.1 && Math.abs(dy) < 3.1 && (dy < -1.2 || dy > 1.2 || dx < -0.5));
    if (type === "chat") return (Math.abs(dx) < 3.2 && Math.abs(dy + 0.3) < 2.1) || (dy >= 1.5 && dy < 3 && dx > -2 && dx < -0.2);
    if (type === "compass") return Math.hypot(dx, dy) > 2.4 && Math.hypot(dx, dy) < 3.3 || (Math.abs(dx + dy * 0.6) < 0.9 && Math.abs(dy) < 2.1);
    return (Math.abs(dx) > 0.5 && Math.abs(dy) > 0.5 && Math.abs(dx) < 2.8 && Math.abs(dy) < 2.8);
  }

  function paintIcon(u0, v0, half, rad, topH, botH, glyph) {
    const cT = hex(topH), cB = hex(botH), shd = hex("#102960");
    for (const [x, y, u, v] of screenPix) {
      const ds = sdRoundBox(u - u0, v - v0 - 1.1, half, half, rad);
      if (ds <= 0 && sdRoundBox(u - u0, v - v0, half, half, rad) > 0) {
        base[y * N + x] = mix(base[y * N + x], shd, 0.55);
      }
      const d = sdRoundBox(u - u0, v - v0, half, half, rad);
      if (d <= 0) {
        const gt = clamp((v - (v0 - half)) / (half * 2), 0, 1);
        let c = mix(cT, cB, gt);
        if (v < v0 - half + 1.8 && u < u0 + half - 1.5) c = mix(c, WHITE, 0.35);
        if (d > -1.0 && v > v0 + half - 2.2) c = mix(c, hex("#0a1433"), 0.25);
        if (drawGlyph(u0, v0, glyph, u, v)) c = WHITE;
        base[y * N + x] = c;
      }
    }
  }

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const [tH, bH, gl] = apps[r * 3 + c];
      paintIcon(iconCols[c], iconRows[r], 6.4, 2.4, tH, bH, gl);
    }
  }
  const dockCols = [-19, -6.3, 6.3, 19];
  for (let i = 0; i < 4; i++) {
    paintIcon(dockCols[i], 42, 4.9, 1.9, dockApps[i][0], dockApps[i][1], dockApps[i][2]);
  }

  // Notification badge position near top-right app icon
  const notifU = iconCols[2] + 5.2, notifV = iconRows[0] - 5.2;
  const notifPix = [];
  for (const [x, y, u, v] of screenPix) {
    if (Math.hypot(u - notifU, v - notifV) < 3.4) notifPix.push([x, y, Math.hypot(u - notifU, v - notifV)]);
  }

  // Top-right bezel notification LED world coordinate
  const ledX = Math.round(cx + 21 * ca - (-51.5) * sa);
  const ledY = Math.round(cy + 21 * sa + (-51.5) * ca);

  function star(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      if (cxp + d >= 2 && cxp + d < N - 2) out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : col;
      if (cyp + d >= 2 && cyp + d < N - 2) out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : col;
    }
    if (r >= 3) {
      out[(cyp - 1) * N + cxp - 1] = col; out[(cyp - 1) * N + cxp + 1] = col;
      out[(cyp + 1) * N + cxp - 1] = col; out[(cyp + 1) * N + cxp + 1] = col;
    }
    if (r >= 5) {
      out[(cyp - 2) * N + cxp - 2] = col; out[(cyp - 2) * N + cxp + 2] = col;
      out[(cyp + 2) * N + cxp - 2] = col; out[(cyp + 2) * N + cxp + 2] = col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    out.set(base);

    // Sweeping glossy glass reflection ribbons across screen
    const band = -95 + (f * 6);
    for (const [x, y, u, v] of screenPix) {
      const k = u + v * 0.62 - band;
      if ((k > 0 && k < 10) || (k > 14 && k < 18)) {
        const i = y * N + x;
        out[i] = mix(out[i], WHITE, k < 10 ? 0.25 : 0.16);
      }
    }

    // Pulsing red notification dot on top-right app icon
    const badgeHot = Math.sin(ph) * 0.5 + 0.5;
    for (const [x, y, d] of notifPix) {
      if (d < 2.9) {
        out[y * N + x] = d < 1.2 && badgeHot > 0.45 ? hex("#ffccd5") : d < 2.1 ? hex("#ff3b5c") : hex("#b31434");
      }
    }

    // Top-right notification light blinking brightly with sparkle flare
    const blink = Math.max(0, Math.sin(ph - 0.5));
    const glowR = blink > 0.65 ? 5 : blink > 0.25 ? 3 : 2;
    for (let dy = -glowR; dy <= glowR; dy++) {
      for (let dx = -glowR; dx <= glowR; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= glowR && ledX + dx >= 2 && ledX + dx < N - 2 && ledY + dy >= 2 && ledY + dy < N - 2) {
          out[(ledY + dy) * N + ledX + dx] = d < 1.2 ? WHITE : d < 2.4 ? MINT : hex("#26b891");
        }
      }
    }
    if (blink > 0.55) {
      star(ledX, ledY, blink > 0.85 ? 8 : 5, CYAN);
    }

    // Subtle crisp blue/gold corner twinkle synced off-phase
    const t2 = (f + 16) % 36;
    if (t2 < 10) star(116, 29, [1, 2, 4, 6, 5, 3, 2, 1, 0, 0][t2], GOLD);
    const t3 = (f + 30) % 36;
    if (t3 < 8) star(36, 128, [1, 2, 3, 4, 3, 2, 1, 0][t3], CYAN);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_smartphone_blue_hi;
},
function(){
const dev_blue_headphones_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const BLUE = R(["#0b2154", "#11337a", "#1a4fb0", "#2970d9", "#4c96fa", "#80beff", "#bce3ff"]);
  const STEEL = R(["#3f4a63", "#5c6a87", "#8494b0", "#b2c1d9", "#dae4f2", "#ffffff"]);
  const CUSH = R(["#8592ad", "#a6b3cc", "#c7d1e3", "#e2e8f2", "#f5f8fc", "#ffffff"]);
  const CAV = R(["#0d1429", "#172240", "#24345c"]);
  const OUT_D = hex("#111d3d");
  const OUT_L = hex("#2f58a6");
  const WHITE = hex("#ffffff");
  const WAVE_C = [hex("#1f78e6"), hex("#47b3ff"), hex("#9ce4ff"), WHITE];

  function setL(x, y, c) {
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }

  const cx = 82, cy = 84;

  // Inner padded headband cushion (drawn first so outer arch sits cleanly above)
  for (let y = 26; y <= 62; y++) {
    for (let x = 42; x <= 122; x++) {
      const dx = (x - cx) / 38;
      const dy = (y - 68) / 32;
      const rad = Math.hypot(dx, dy);
      if (rad >= 0.88 && rad <= 1.07 && dy < -0.25) {
        const u = (rad - 0.88) / 0.19;
        const seam = Math.abs(Math.sin(dx * 9)) < 0.08 ? -0.14 : 0;
        const t = 0.25 + Math.sin(u * Math.PI) * 0.52 - Math.abs(dx + 0.18) * 0.28 + seam;
        setL(x, y, pick(CUSH, t, x, y, 0.18));
      }
    }
  }
  commit(hex("#2c3854"), hex("#5e6d8a"));

  // Brushed stainless steel slider arms extending down to earcup yokes
  for (const side of [-1, 1]) {
    for (let y = 62; y <= 98; y++) {
      const p = (y - 62) / 36;
      const ax = cx + side * (46 - p * 4);
      for (let x = Math.round(ax - 3.5); x <= Math.round(ax + 3.5); x++) {
        const u = (x - ax) / 3.5;
        let t = 0.55 + Math.cos((u + 0.35) * 1.4) * 0.38;
        if (y >= 78 && y <= 81) t -= 0.25; // yoke notch
        setL(x, y, pick(STEEL, t, x, y, 0.14));
      }
    }
    // Pivot hinge cap + brushed rivet dot
    const hx = cx + side * 43, hy = 86;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 5, dy / 6);
        if (d <= 1) {
          const t = 0.65 - dx * 0.06 - dy * 0.06;
          setL(hx + dx, hy + dy, Math.hypot(dx, dy) < 1.8 ? STEEL[5] : pick(BLUE, t, hx + dx, hy + dy, 0.15));
        }
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Outer sculpted blue headband arch (plush curved matte-anodized arc)
  for (let y = 18; y <= 86; y++) {
    for (let x = 28; x <= 136; x++) {
      const dx = (x - cx) / 48;
      const dy = (y - 76) / 50;
      const rad = Math.hypot(dx, dy);
      if (rad >= 0.80 && rad <= 1.04 && y < 78) {
        const u = (rad - 0.80) / 0.24;
        const nz = Math.sin(u * Math.PI);
        const ny = (y - 76) / 50;
        const nx = dx;
        let t = 0.22 + nz * 0.58 - nx * 0.16 - ny * 0.18;
        // Curved glossy highlight strip running over top-left crown
        if (u > 0.54 && u < 0.72 && dx < 0.35 && dx > -0.68) t += 0.32;
        if (rad < 0.84) t -= 0.18;
        t += (hash2(x >> 1, y >> 1) - 0.5) * 0.04;
        setL(x, y, pick(BLUE, t, x, y, 0.18));
      }
    }
  }
  // End metal collars connecting band to sliders
  for (const side of [-1, 1]) {
    for (let y = 70; y <= 78; y++) {
      for (let x = cx + side * 38; x !== cx + side * 51; x += side) {
        if (Math.abs(x - (cx + side * 44.5)) <= 6.2) {
          setL(x, y, pick(STEEL, 0.72 - (y - 70) * 0.07 - side * 0.08, x, y, 0.15));
        }
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Inner dark ear-well backing & plump white leatherette cushions
  for (const side of [-1, 1]) {
    const ecx = cx + side * 31;
    const ecy = 109;
    const tilt = side * -0.22;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    // Outer deep-blue rounded oval shell (facing outward)
    const scx = cx + side * 43;
    for (let dy = -31; dy <= 31; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const u = (dx * ca + dy * sa) / 15.5;
        const v = (-dx * sa + dy * ca) / 28.5;
        const d = u * u + v * v;
        if (d <= 1) {
          const nz = Math.sqrt(1 - d);
          let t = 0.25 + nz * 0.58 - (u * side * -0.25) - v * 0.34;
          // Recessed brushed metallic accent ring around outer cup face
          const ringD = Math.hypot((u - side * 0.15) * 1.15, v * 0.92);
          if (ringD > 0.56 && ringD < 0.67) {
            setL(scx + dx, ecy + dy, pick(STEEL, 0.52 - u * 0.22 - v * 0.35, scx + dx, ecy + dy, 0.14));
          } else {
            if (ringD < 0.56 && ringD > 0.42 && v < -0.1) t += 0.12;
            if (ringD < 0.20) t = 0.72 - v * 0.5;
            t += (hash2((scx + dx) >> 1, (ecy + dy) >> 1) - 0.5) * 0.05;
            setL(scx + dx, ecy + dy, pick(BLUE, t, scx + dx, ecy + dy, 0.16));
          }
        }
      }
    }
    // Small glowing status pin LED on bottom rim of right cup
    if (side === 1) {
      setL(scx + 3, ecy + 20, hex("#82ffdd"));
      setL(scx + 4, ecy + 20, hex("#32d9b2"));
    }
  }
  commit(OUT_D, OUT_L);

  // Plush white oval ear cushions resting firmly on inner sides of earcups
  for (const side of [-1, 1]) {
    const ccx = cx + side * 26.5;
    const ccy = 110;
    const tilt = side * -0.22;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let dy = -30; dy <= 30; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const u = (dx * ca + dy * sa) / 11.8;
        const v = (-dx * sa + dy * ca) / 25.5;
        const d = u * u + v * v;
        if (d <= 1) {
          // Soft cushion puff + realistic radial crease wrinkles
          const crease = Math.sin(Math.atan2(v, u) * 14) * (d > 0.35 ? 0.06 : 0.01);
          const nz = Math.sqrt(1 - d);
          let t = 0.20 + nz * 0.68 - u * 0.16 - v * 0.26 + crease;
          // Dark acoustic ear cavity opening facing inward
          if (Math.hypot((u + side * 0.38) * 1.4, v * 0.85) < 0.42) {
            const ct = 0.2 + (v + 0.5) * 0.4;
            setL(ccx + dx, ccy + dy, pick(CAV, ct, ccx + dx, ccy + dy, 0.15));
          } else {
            setL(ccx + dx, ccy + dy, pick(CUSH, t, ccx + dx, ccy + dy, 0.18));
          }
        }
      }
    }
  }
  commit(hex("#283657"), hex("#637494"));

  // Crisp curved upper specular shine on blue crown
  for (let i = 0; i < 20; i++) {
    const x = 58 + i;
    const y = Math.round(31 + (i - 10) * (i - 10) * 0.025);
    if (base[y * N + x]) base[y * N + x] = WHITE;
  }

  function drawWaveArc(side, dist, span, phaseBright, thickness) {
    const acx = cx + side * (55 + dist);
    const acy = 109;
    const steps = 40;
    const edgeC = hex("#143a78");
    for (let s = -steps; s <= steps; s++) {
      const a = (s / steps) * span;
      const rx = 5 + dist * 0.34;
      const ry = 13 + dist * 0.62;
      const px = Math.round(acx + side * (Math.cos(a) - 1) * rx);
      const py = Math.round(acy + Math.sin(a) * ry);
      const tipFade = 1 - Math.abs(s) / steps;
      const ci = clamp(Math.floor((phaseBright * 0.65 + tipFade * 0.35) * WAVE_C.length), 0, WAVE_C.length - 1);
      const col = WAVE_C[ci];
      for (let t = -thickness; t <= thickness; t++) {
        const tx = px + t;
        if (tx >= 12 && tx < N - 12 && py >= 4 && py < N - 4) {
          out[py * N + tx] = Math.abs(t) === thickness && thickness > 0 ? edgeC : col;
        }
      }
      if (thickness >= 1 && Math.abs(s) === steps) {
        if (px >= 12 && px < N - 12 && py >= 4 && py < N - 4) out[py * N + px] = WAVE_C[0];
      }
    }
  }

  function drawMiniSpark(sx, sy, r) {
    for (let d = -r; d <= r; d++) {
      if (sx + d >= 3 && sx + d < N - 3) out[sy * N + sx + d] = Math.abs(d) <= 1 ? WHITE : WAVE_C[2];
      if (sy + d >= 3 && sy + d < N - 3) out[(sy + d) * N + sx] = Math.abs(d) <= 1 ? WHITE : WAVE_C[2];
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = f / 24;
    // Subtle rhythmic 1px music bounce
    const bounce = Math.sin(ph * Math.PI * 4) > 0.55 ? -1 : 0;
    out.fill(0);
    if (bounce === 0) {
      out.set(base);
    } else {
      for (let y = 2; y < N - 2; y++) {
        const sy = y - bounce;
        if (sy >= 0 && sy < N) {
          out.set(base.subarray(sy * N, sy * N + N), y * N);
        }
      }
    }

    // Rhythmic expanding blue sound wave arcs from both earcups
    for (let w = 0; w < 3; w++) {
      const p = (ph + w / 3) % 1;
      const dist = 2 + p * 12;
      const span = 0.56 + p * 0.24;
      const bright = p < 0.35 ? 1.0 : p < 0.72 ? 0.65 : 0.25;
      const th = p < 0.5 ? 1 : 0;
      if (p < 0.94) {
        drawWaveArc(-1, dist, span, bright, th);
        drawWaveArc(1, dist, span, bright, th);
      }
    }

    // Crisp musical sparkle glints dancing above outer blue shell
    if (f < 8) drawMiniSpark(52, 26, [0, 1, 2, 3, 2, 1, 0, 0][f]);
    const f2 = (f + 12) % 24;
    if (f2 < 8) drawMiniSpark(114, 30, [0, 1, 2, 3, 2, 1, 0, 0][f2]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_blue_headphones_hi;
},
function(){
const dev_portable_speaker_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const RED_FAB = R(["#4d0e1a", "#781424", "#a8212f", "#d43339", "#ee5049", "#ff7866", "#ffad99"]);
  const DARK = R(["#161b29", "#232a40", "#353f5c", "#4d597d", "#6e7da6"]);
  const METAL = R(["#343d54", "#505d7d", "#7382a6", "#9eb0d4", "#cddaf2", "#ffffff"]);
  const CONE = R(["#0e2859", "#17428c", "#2464c4", "#3d91ed", "#75c6ff", "#ccf2ff"]);
  const OUT_D = hex("#26121b");
  const OUT_L = hex("#6e2228");
  const WHITE = hex("#ffffff");
  const GOLD = hex("#ffe670");
  const CYAN = hex("#7be3ff");
  const SKY = hex("#3aa3ff");

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }

  // Horizontal 3/4 red cylindrical Bluetooth speaker oriented like ref (front face pointing right-front)
  const backCx = 44, backCy = 84;
  const frontCx = 104, frontCy = 89;
  const rx = 26, ry = 35;

  // Rubberized stabilization feet underneath
  for (const [fx, fy] of [[48, 117], [91, 121]]) {
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (Math.abs(dx) <= 10 - Math.max(0, dy - 2) && dy >= -3 && dy <= 4) {
          setL(fx + dx, fy + dy, pick(DARK, 0.55 - dy * 0.1 - dx * 0.015, fx + dx, fy + dy, 0.15));
        }
      }
    }
  }
  commit(OUT_D, hex("#3a4259"));

  // Main cylindrical body with woven crimson acoustic fabric mesh texture
  for (let y = 44; y <= 128; y++) {
    for (let x = 14; x <= 132; x++) {
      // Parametric cylinder test along axis from backCx,backCy to frontCx,frontCy
      const dx = frontCx - backCx, dy = frontCy - backCy;
      const len2 = dx * dx + dy * dy;
      let s = ((x - backCx) * dx + (y - backCy) * dy) / len2;
      s = clamp(s, 0, 1);
      const acx = backCx + dx * s;
      const acy = backCy + dy * s;
      const ex = (x - acx) / rx;
      const ey = (y - acy) / ry;
      const d = ex * ex + ey * ey;
      if (d <= 1 && s >= 0 && s <= 1) {
        // Compute cylindrical normal roughly perpendicular to axis
        const ny = ey;
        const nz = Math.sqrt(Math.max(0, 1 - ny * ny));
        const nx = (s < 0.05 ? -0.3 : s > 0.95 ? 0.3 : 0);
        // Authentic acoustic cross-weave fabric texture
        const uTex = Math.floor(s * 60 + ey * 10);
        const vTex = Math.floor(ey * 28 - s * 14);
        const weave = ((uTex + vTex) & 1) === 0 ? -0.10 : ((uTex - vTex) & 1) === 0 ? 0.05 : 0.0;
        const micro = (hash2(x, y) - 0.5) * 0.06;
        let t = 0.25 + (-0.58 * ny + 0.58 * nz - 0.15 * nx) * 0.58 + weave + micro;
        // Soft glossy cylindrical top highlight band
        if (ny < -0.45 && ny > -0.78 && s > 0.08 && s < 0.88) t += 0.18;
        // Subtle seam darkening near endcaps
        if (s < 0.12 || s > 0.88) t -= 0.12;
        setL(x, y, pick(RED_FAB, t, x, y, 0.15));
      }
    }
  }
  // Raised silicone control icons on top spine (+, bar, -)
  for (let i = 0; i < 3; i++) {
    const bx = 57 + i * 13;
    const by = 52 + i * 1.2;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if ((i === 1 && Math.abs(dy) <= 1 && Math.abs(dx) <= 3) ||
            (i !== 1 && (Math.abs(dy) <= 1 && Math.abs(dx) <= 3)) ||
            (i === 0 && Math.abs(dx) <= 1 && Math.abs(dy) <= 2)) {
          setL(Math.round(bx + dx), Math.round(by + dy), dy < 0 ? WHITE : hex("#ffd5c2"));
        }
      }
    }
  }
  // Subtle left matte cap ring seam
  for (let y = 44; y <= 128; y++) {
    for (let x = 14; x <= 46; x++) {
      const ex = (x - backCx) / rx, ey = (y - backCy) / ry;
      const d = ex * ex + ey * ey;
      if (d <= 1 && ex < -0.66) {
        setL(x, y, pick(DARK, 0.5 - ey * 0.35, x, y, 0.15));
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Right recessed dark circular speaker housing bezel
  for (let dy = -ry; dy <= ry; dy++) {
    for (let dx = -rx; dx <= rx; dx++) {
      const u = dx / rx, v = dy / ry;
      const d = u * u + v * v;
      if (d <= 1) {
        const x = frontCx + dx, y = frontCy + dy;
        let t = 0.45 - u * 0.25 - v * 0.38;
        if (d > 0.78) {
          setL(x, y, pick(DARK, t, x, y, 0.14));
        } else if (d > 0.64) {
          // Brushed gunmetal step ring
          setL(x, y, pick(METAL, 0.58 - u * 0.25 - v * 0.45, x, y, 0.14));
        } else {
          // Dark acoustic cavity well (cone animated on top)
          setL(x, y, pick(DARK, 0.15 + (1 - d) * 0.15, x, y, 0.1));
        }
      }
    }
  }
  commit(OUT_D, hex("#5e6a87"));

  // Small white LED power indicator dot on rim bottom-left of face
  base[(frontCy + 28) * N + frontCx - 11] = hex("#7dffca");
  base[(frontCy + 28) * N + frontCx - 10] = WHITE;
  base[(frontCy + 29) * N + frontCx - 11] = hex("#2dd4bf");

  // Save crisp static glossy highlight on upper-left red fabric edge
  for (let x = 44; x <= 90; x++) {
    const y = Math.round(54 + (x - 44) * 0.08);
    if (hash2(x, y) > 0.3) base[y * N + x] = RED_FAB[6];
  }

  function drawRing(cxp, cyp, rrx, rry, col, edgeC) {
    const steps = 64;
    for (let s = 0; s < steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      const x = Math.round(cxp + Math.cos(a) * rrx);
      const y = Math.round(cyp + Math.sin(a) * rry);
      if (x >= 3 && x < N - 3 && y >= 3 && y < N - 3) {
        if (edgeC) {
          if (out[y * N + x + 1] === 0) out[y * N + x + 1] = edgeC;
        }
        out[y * N + x] = col;
        out[y * N + x - 1] = col;
      }
    }
  }

  function spark(cxp, cyp, r) {
    for (let d = -r; d <= r; d++) {
      if (cxp + d >= 2 && cxp + d < N - 2) out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : GOLD;
      if (cyp + d >= 2 && cyp + d < N - 2) out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : GOLD;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = f / 24;
    // Energetic bass beat pulse (2 thumps per 24-frame loop)
    const beat = Math.pow(Math.max(0, Math.sin(ph * Math.PI * 4)), 3);
    const shiftX = beat > 0.5 ? 1 : 0;

    out.fill(0);
    if (shiftX === 0) {
      out.set(base);
    } else {
      // Subtle bass vibration pushing front end right by 1px
      for (let y = 0; y < N; y++) {
        out.set(base.subarray(y * N, y * N + 85), y * N);
        out.set(base.subarray(y * N + 84, y * N + N - 1), y * N + 85);
      }
    }

    // Animated pulsing cobalt/cyan bass woofer cone inside front housing
    const pulseScale = 1 + beat * 0.09;
    const fcx = frontCx + shiftX;
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const u = dx / (19.5 * pulseScale);
        const v = dy / (26 * pulseScale);
        const d = u * u + v * v;
        if (d <= 0.72) {
          const x = fcx + dx, y = frontCy + dy;
          if (d < 0.14) {
            // Glowing dust cap dome pulsing warm amber-white on beat
            out[y * N + x] = beat > 0.45 ? (d < 0.05 ? WHITE : GOLD) : pick(CONE, 0.9 - d * 2.5, x, y, 0.15);
          } else if (d < 0.24) {
            out[y * N + x] = beat > 0.45 ? hex("#ff884d") : hex("#1a2238");
          } else {
            const nz = Math.sqrt(Math.max(0, 1 - d));
            const ridge = Math.sin(Math.sqrt(d) * 28) * 0.12;
            const ct = 0.22 + nz * 0.55 - u * 0.25 - v * 0.35 + ridge + beat * 0.18;
            out[y * N + x] = pick(CONE, ct, x, y, 0.18);
          }
        }
      }
    }

    // Expanding crisp sound wave rings radiating rightward out from the cone
    for (let w = 0; w < 2; w++) {
      const p = (ph * 2 + w * 0.5) % 1;
      const ox = fcx + 12 + p * 26;
      const rrx = 4 + p * 8;
      const rry = 11 + p * 20;
      if (ox + rrx < N - 6) {
        const col = p < 0.35 ? WHITE : p < 0.7 ? CYAN : SKY;
        drawRing(ox, frontCy, rrx, rry, col, hex("#164a96"));
      }
    }

    // Tiny joyful golden sparkles dancing above top-right corner
    const t1 = f % 12;
    if (t1 < 6) spark(136, 48, [0, 1, 2, 3, 2, 1][t1]);
    const t2 = (f + 6) % 12;
    if (t2 < 6) spark(146, 62, [0, 1, 2, 1, 0, 0][t2]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_portable_speaker_hi;
},
function(){
const dev_webcam_clip_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const BODY = R(["#121524", "#1d2338", "#2b334f", "#3e4869", "#59668c", "#7f8eb8"]);
  const RUBBER = R(["#10121e", "#191d2e", "#262d45", "#3a4363"]);
  const RING = R(["#262c42", "#3e4866", "#5e6c91", "#8a9ac2", "#c2d0eb", "#ffffff"]);
  const LENS = R(["#08182e", "#0e2e52", "#145382", "#1c80b3", "#3cb8e0", "#8ae8ff", "#e0fbff"]);
  const OUT_D = hex("#0c0f1a");
  const OUT_L = hex("#3e496b");
  const WHITE = hex("#ffffff");
  const LED_G = R(["#0d4f2e", "#198c4d", "#2ed972", "#7effad", "#e6ffed"]);

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }
  function sdRoundBox(u, v, hw, hh, r) {
    const qx = Math.abs(u) - (hw - r), qy = Math.abs(v) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Folded monitor clip base (bottom stand)
  for (let y = 120; y <= 146; y++) {
    for (let x = 42; x <= 122; x++) {
      const u = x - 82, v = y - 134;
      const w = 31 + (y - 120) * 0.35;
      if (sdRoundBox(u, v, w, 10, 4) <= 0) {
        let t = 0.72 - (v + 10) / 22 * 0.55 - u * 0.008;
        if (y === 125 || y === 126) t = 0.88; // top flat lip highlight
        if (y >= 134 && y <= 136 && Math.abs(u) < 28) t = 0.14; // clip fold seam
        if (y > 140) t -= 0.18;
        setL(x, y, pick(RUBBER, t, x, y, 0.16));
      }
    }
  }
  commit(OUT_D, hex("#3d4766"));

  // Hinged neck column connecting base to camera head
  for (let y = 96; y <= 128; y++) {
    for (let x = 66; x <= 98; x++) {
      const hw = 11 + (y - 96) * 0.16;
      const u = (x - 82) / hw;
      if (Math.abs(u) <= 1) {
        let t = 0.35 + Math.cos((u + 0.35) * 1.45) * 0.42;
        if (y < 104) t -= 0.25; // AO under webcam body
        if (y >= 115 && y <= 118) t -= 0.22; // horizontal hinge joint groove
        setL(x, y, pick(BODY, t, x, y, 0.15));
      }
    }
  }
  commit(OUT_D, hex("#303854"));

  // Back thickness silhouette of rounded webcam body (slight right-3/4 depth)
  for (let y = 26; y <= 112; y++) {
    for (let x = 28; x <= 140; x++) {
      const u = x - 86, v = y - 66;
      if (sdRoundBox(u, v, 50, 35, 30) <= 0) {
        const t = 0.25 - (u + 50) / 220 - (v + 35) / 140;
        setL(x, y, pick(BODY, t, x, y, 0.15));
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Main front rounded webcam capsule shell with fine matte stipple grain
  const lcx = 79, lcy = 67;
  for (let y = 24; y <= 112; y++) {
    for (let x = 24; x <= 136; x++) {
      const u = x - 80, v = y - 67;
      const d = sdRoundBox(u, v, 50, 35, 30);
      if (d <= 0) {
        const grain = (hash2(x, y) - 0.5) * 0.06;
        let t = 0.58 - u / 135 - v / 90 + grain;
        if (d > -2.5 && v < -12) t += 0.28; // crisp upper bevel
        if (d > -3.5 && v > 15) t -= 0.25;
        // Front subtle glass plate recess
        if (sdRoundBox(u, v, 42, 28, 25) <= 0) {
          t = 0.28 - u / 180 - v / 120 + (hash2(x >> 1, y >> 1) - 0.5) * 0.04;
          if (v < -25 && Math.abs(u) < 28) t += 0.28;
        }
        setL(x, y, pick(BODY, t, x, y, 0.18));
      }
    }
  }
  // Dual stereo micro-grille perforations on left flank & tiny dimples on right
  for (const [gx, gy] of [[42, 60], [42, 65], [42, 70], [46, 62], [46, 68], [46, 73]]) {
    base[gy * N + gx] = hex("#090b14");
    layer[gy * N + gx] = hex("#090b14");
  }
  commit(OUT_D, OUT_L);

  // Recessed machined concentric lens housing barrel & chamfered rings
  const lensPix = [];
  for (let dy = -29; dy <= 29; dy++) {
    for (let dx = -29; dx <= 29; dx++) {
      const r = Math.hypot(dx, dy);
      const x = lcx + dx, y = lcy + dy;
      if (r <= 27) {
        if (r > 23.5) {
          const t = 0.48 - dx * 0.015 - dy * 0.018;
          setL(x, y, pick(RING, t, x, y, 0.14));
        } else if (r > 20) {
          // Dark lathe-groove bezel
          const g = Math.sin(r * 4.5) * 0.08;
          setL(x, y, pick(BODY, 0.22 + g - dy * 0.008, x, y, 0.14));
        } else if (r > 17.5) {
          const t = 0.62 - dx * 0.02 - dy * 0.025;
          setL(x, y, pick(RING, t, x, y, 0.12));
        } else {
          // Deep multi-element optical sapphire glass dome
          lensPix.push([x, y, dx, dy, r]);
          setL(x, y, LENS[1]);
        }
      }
    }
  }
  commit(OUT_D, hex("#6878a0"));

  // Top glossy rim highlight
  for (let i = 0; i < 36; i++) {
    const x = 60 + i;
    if (base[33 * N + x]) base[33 * N + x] = BODY[5];
  }

  // Right-side recessed active green LED coordinate
  const ledX = 113, ledY = 66;
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5 && d > 3.2) base[(ledY + dy) * N + ledX + dx] = hex("#0a0d17");
    }
  }

  function flare(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      if (cxp + d >= 2 && cxp + d < N - 2) out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : col;
      if (cyp + d >= 2 && cyp + d < N - 2) out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    out.set(base);

    // Rich animated sapphire optical lens with sweeping reflection arc
    const sweep = -20 + ((f * 1.4) % 44);
    for (const [x, y, dx, dy, r] of lensPix) {
      const u = dx / 17.5, v = dy / 17.5;
      const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let t = 0.16 + nz * 0.38 - u * 0.22 - v * 0.28;
      // Inner deep aperture pupil
      if (r < 6.2) {
        out[y * N + x] = r < 2.2 ? hex("#09162b") : r < 4.5 ? hex("#143c69") : hex("#0a1426");
        continue;
      }
      // Curved multi-coat cyan & violet sheen
      if (r > 10 && r < 14 && dx < 0 && dy < 0) t += 0.48;
      if (r > 11 && r < 14.5 && dx > 2 && dy > 2) {
        out[y * N + x] = pick(R(["#2b1e59", "#4f3296", "#8354db"]), 0.5 + u * 0.25, x, y, 0.15);
        continue;
      }
      // Moving diagonal optical glare ribbon
      const band = Math.abs((dx + dy * 0.7) - sweep);
      if (band < 2.8) t += 0.52;
      else if (band < 5.0) t += 0.2;
      out[y * N + x] = pick(LENS, t, x, y, 0.18);
    }

    // Crisp specular glare catchlights inside lens
    for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) out[(lcy - 8 + dy) * N + lcx - 7 + dx] = WHITE;
    }
    out[(lcy + 7) * N + lcx + 7] = LENS[5];
    out[(lcy + 8) * N + lcx + 6] = LENS[5];

    // Tiny crisp white star glint sweeping across lens rim
    const tG = f % 36;
    if (tG >= 8 && tG < 18) flare(lcx - 8, lcy - 9, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][tG - 8], LENS[5]);

    // Pulsing / blinking green active LED indicator
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    const on = pulse > 0.2;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.1) {
          if (!on) out[(ledY + dy) * N + ledX + dx] = d < 1.5 ? LED_G[1] : LED_G[0];
          else out[(ledY + dy) * N + ledX + dx] = d < 1.1 ? WHITE : d < 2.1 ? LED_G[3] : LED_G[2];
        } else if (on && pulse > 0.65 && d <= 4.7 && ((dx + dy) & 1) === 0) {
          out[(ledY + dy) * N + ledX + dx] = LED_G[2];
        }
      }
    }
    if (on && pulse > 0.8) flare(ledX, ledY, 6, LED_G[3]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_webcam_clip_hi;
},
function(){
const dev_game_controller_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const SHELL = R(["#68738f", "#8a96b2", "#adb8cf", "#ccd5e6", "#e4eaf4", "#f4f7fc", "#ffffff"]);
  const DARK = R(["#161b2b", "#222940", "#323b59", "#465278", "#5f6e99", "#8393bf"]);
  const GRIP = R(["#121624", "#1d2236", "#2a314c", "#3b4569"]);
  const DPAD = R(["#282f47", "#3d4766", "#58668a", "#7e8eb5", "#b2c2e0"]);
  const OUT_D = hex("#1b2136");
  const OUT_L = hex("#586587");
  const WHITE = hex("#ffffff");

  const BTN_RAMPS = [
    R(["#184a9e", "#2b7de9", "#69b7ff", "#d4f0ff"]), // Left: Blue
    R(["#9c640c", "#e0a114", "#ffd64a", "#fff9bf"]), // Top: Yellow
    R(["#911c31", "#db334d", "#ff6b7d", "#ffd9df"]), // Right: Red
    R(["#136e3b", "#24b35d", "#63e691", "#d9ffe6"])  // Bottom: Green
  ];

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function sdCap(px, py, ax, ay, bx, by, r) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h) - r;
  }
  function sdBox(px, py, hw, hh, r) {
    const qx = Math.abs(px) - (hw - r), qy = Math.abs(py) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function bodySDF(x, y) {
    const bridge = sdBox(x - 82, y - 66, 36, 20, 15);
    const lBump = Math.hypot(x - 50, y - 64) - 21;
    const rBump = Math.hypot(x - 114, y - 64) - 21;
    const lGrip = sdCap(x, y, 44, 67, 29, 108, 17.5);
    const rGrip = sdCap(x, y, 120, 67, 135, 108, 17.5);
    const d1 = smin(bridge, smin(lBump, rBump, 14), 11);
    const d2 = smin(lGrip, rGrip, 16);
    const d = smin(d1, d2, 12);
    // Slight concave arch at bottom center
    const cut = Math.hypot((x - 82) / 36, (y - 109) / 24) - 1;
    return Math.max(d, -cut * 20);
  }

  // L1 & R1 top shoulder bumpers peeking smoothly above top curve
  for (const side of [-1, 1]) {
    for (let y = 37; y <= 55; y++) {
      for (let x = 28; x <= 136; x++) {
        const bx = 82 + side * 36;
        const d = sdCap(x, y, bx - side * 12, 44, bx + side * 13, 47, 5.5);
        if (d <= 0) {
          let t = 0.72 - (y - 39) * 0.06 - side * 0.08;
          if (y <= 41) t = 0.9;
          setL(x, y, pick(DARK, t, x, y, 0.14));
        }
      }
    }
  }
  commit(OUT_D, hex("#4c587a"));

  // Main ergonomic matte-white sculpted body shell with smooth 3D dome shading
  for (let y = 40; y <= 132; y++) {
    for (let x = 10; x <= 154; x++) {
      const d = bodySDF(x, y);
      if (d <= 0) {
        const nx = (bodySDF(x + 1.5, y) - bodySDF(x - 1.5, y)) / 3;
        const ny = (bodySDF(x, y + 1.5) - bodySDF(x, y - 1.5)) / 3;
        const edge = clamp(-d / 14, 0, 1);
        const nz = Math.sqrt(Math.max(0.05, edge));
        const micro = (hash2(x, y) - 0.5) * 0.025;
        let t = 0.30 + (-nx * 0.25 - ny * 0.42 + nz * 0.58) * 0.68 + micro;
        // Subtle lower-grip cool shadow
        if (y > 88) t -= (y - 88) * 0.008;
        // Crisp ergonomic glossy highlight ridge along upper shoulders
        if (d < -1.5 && d > -5.5 && y < 56 && x > 38 && x < 126) t += 0.2;
        // Dark textured rubber grip inner palm panels
        const inLG = sdCap(x, y, 39, 76, 26, 111, 8.5) <= 0 && d < -1.2;
        const inRG = sdCap(x, y, 125, 76, 138, 111, 8.5) <= 0 && d < -1.2;
        if (inLG || inRG) {
          const diam = ((x + y) & 3) === 0 || ((x - y + 64) & 3) === 0 ? -0.10 : 0.04;
          setL(x, y, pick(GRIP, 0.45 - (y - 76) * 0.01 + diam, x, y, 0.14));
        } else {
          // Subtle recessed curved dark center collar seam
          const inCenter = sdBox(x - 82, y - 61, 18, 12, 8) <= 0;
          if (inCenter) {
            setL(x, y, pick(DARK, 0.28 - (y - 49) * 0.012, x, y, 0.14));
          } else {
            setL(x, y, pick(SHELL, t, x, y, 0.18));
          }
        }
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Subtle recessed circular wells for analog sticks, D-pad & center buttons
  function drawWell(wx, wy, wr) {
    for (let dy = -wr; dy <= wr; dy++) {
      for (let dx = -wr; dx <= wr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= wr) {
          const x = wx + dx, y = wy + dy;
          if (d > wr - 2) base[y * N + x] = dy < 0 ? SHELL[0] : SHELL[6];
          else base[y * N + x] = pick(DARK, 0.12 + d / wr * 0.15, x, y, 0.12);
        }
      }
    }
  }
  drawWell(52, 62, 12); // D-pad well
  drawWell(67, 81, 10); // Left stick well
  drawWell(97, 81, 10); // Right stick well

  // Sculpted D-pad cross on left side
  for (let y = 51; y <= 73; y++) {
    for (let x = 41; x <= 63; x++) {
      const dx = x - 52, dy = y - 62;
      const inCross = (Math.abs(dx) <= 3.6 && Math.abs(dy) <= 9.5) || (Math.abs(dy) <= 3.6 && Math.abs(dx) <= 9.5);
      if (inCross) {
        let t = 0.62 - dx * 0.025 - dy * 0.035;
        if (Math.hypot(dx, dy) < 3) t -= 0.25; // concave center thumb pivot
        if (Math.abs(dy) < 1.2 && Math.abs(dx) > 5.5 && Math.abs(dx) < 8.5) t += 0.25;
        if (Math.abs(dx) < 1.2 && Math.abs(dy) > 5.5 && Math.abs(dy) < 8.5) t += 0.25;
        setL(x, y, pick(DPAD, t, x, y, 0.14));
      }
    }
  }
  commit(OUT_D, hex("#5e6d8f"));

  // Center menu pills + tiny home button
  for (const bx of [72, 92]) {
    for (let dy = -1; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      base[(57 + dy) * N + bx + dx] = dy <= 0 ? SHELL[3] : DARK[1];
    }
  }
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    const d = Math.hypot(dx, dy);
    if (d <= 3.2) base[(64 + dy) * N + 82 + dx] = d < 1.8 ? hex("#9cb0d4") : DARK[2];
  }

  // Right side subtle face button sockets
  const btns = [
    [104, 62], // Blue (left)
    [113, 53], // Yellow (top)
    [122, 62], // Red (right)
    [113, 71]  // Green (bottom)
  ];
  for (const [bx, by] of btns) {
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.5 && d > 4.2) base[(by + dy) * N + bx + dx] = dy < 0 ? SHELL[1] : SHELL[6];
    }
  }

  function drawStick(scx, scy, ox, oy) {
    const kx = scx + ox, ky = scy + oy;
    // Offset cast AO shadow inside well
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      if (Math.hypot(dx, dy) <= 7.5) out[(scy + 2 + dy) * N + scx + 1 + dx] = DARK[0];
    }
    // Rubberized concave mushroom cap with grip ridge ring
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 8) {
          const x = kx + dx, y = ky + dy;
          if (d > 7.1) out[y * N + x] = OUT_D;
          else if (d > 4.9) {
            const ridge = Math.sin(Math.atan2(dy, dx) * 16) * 0.05;
            out[y * N + x] = pick(DARK, 0.52 - dx * 0.04 - dy * 0.05 + ridge, x, y, 0.14);
          } else {
            // Concave thumb dish (opposite lighting!)
            out[y * N + x] = pick(DARK, 0.30 + dx * 0.035 + dy * 0.045, x, y, 0.15);
          }
        }
      }
    }
    out[(ky - 5) * N + kx - 3] = DARK[5];
    out[(ky - 5) * N + kx - 2] = DARK[5];
  }

  function spark(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      if (cxp + d >= 2 && cxp + d < N - 2) out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : col;
      if (cyp + d >= 2 && cyp + d < N - 2) out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    out.set(base);

    // Subtle analog stick lively wiggle
    const sx = Math.round(Math.sin(ph) * 1.4);
    const sy = Math.round(Math.cos(ph * 2) * 0.9);
    drawStick(67, 81, sx, sy);
    drawStick(97, 81, -sx, Math.round(Math.sin(ph) * 1.0));

    // Tiny status LED strip glowing beneath home button
    const ledC = f % 18 < 9 ? hex("#54e6ff") : hex("#9ef5ff");
    for (let x = 77; x <= 87; x++) out[71 * N + x] = Math.abs(x - 82) <= 2 ? WHITE : ledC;

    // 4 glossy colored face buttons popping and glowing in joyful sequence!
    const active = Math.floor(f / 9) % 4;
    const sub = (f % 9) / 9;
    const popAmt = Math.sin(sub * Math.PI);
    for (let i = 0; i < 4; i++) {
      const [bx, by] = btns[i];
      const ramp = BTN_RAMPS[i];
      const isHot = i === active;
      const byOff = isHot && popAmt > 0.35 ? -1 : 0;
      const rBtn = isHot && popAmt > 0.5 ? 5.1 : 4.5;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          const x = bx + dx, y = by + byOff + dy;
          if (d <= rBtn + 0.9 && d > rBtn - 0.1) {
            out[y * N + x] = isHot && popAmt > 0.25 ? ramp[3] : OUT_D;
          } else if (d <= rBtn - 0.1) {
            const nz = Math.sqrt(Math.max(0, 1 - (d / rBtn) * (d / rBtn)));
            let t = 0.22 + nz * 0.58 - dx * 0.05 - dy * 0.06;
            if (isHot) t += popAmt * 0.42;
            out[y * N + x] = pick(ramp, t, x, y, 0.16);
          }
        }
      }
      // Crisp dome specular highlight
      out[(by + byOff - 2) * N + bx - 2] = WHITE;
      out[(by + byOff - 1) * N + bx - 2] = ramp[3];
      if (isHot && popAmt > 0.55) {
        spark(bx + (i === 2 ? 5 : i === 0 ? -5 : 0), by + byOff + (i === 1 ? -5 : i === 3 ? 5 : -4), popAmt > 0.85 ? 4 : 3, ramp[2]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_game_controller_hi;
},
function(){
const dev_mechanical_keyboard_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  function hsv(h, s, v) {
    h = ((h % 1) + 1) % 1;
    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
    let r = 0, g = 0, b = 0;
    if (i === 0) { r = v; g = t; b = p; }
    else if (i === 1) { r = q; g = v; b = p; }
    else if (i === 2) { r = p; g = v; b = t; }
    else if (i === 3) { r = p; g = q; b = v; }
    else if (i === 4) { r = t; g = p; b = v; }
    else { r = v; g = p; b = q; }
    return pack(Math.round(r * 255), Math.round(g * 255), Math.round(b * 255));
  }

  const CASE = R(["#121524", "#1b2033", "#272e47", "#364061", "#4b5882", "#6979a8"]);
  const KEY_TOP = R(["#1b1f30", "#252b42", "#313a57", "#414c70"]);
  const OUT_D = hex("#0c0f1a");
  const OUT_L = hex("#455278");
  const WHITE = hex("#ffffff");

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }
  function quad(xL0, xR0, y0, xL1, xR1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const v = clamp((y - y0) / (y1 - y0), 0, 1);
      const xl = xL0 + (xL1 - xL0) * v;
      const xr = xR0 + (xR1 - xR0) * v;
      for (let x = Math.ceil(xl); x <= Math.floor(xr); x++) {
        const u = (x - xl) / Math.max(1, xr - xl);
        const c = fn(x, y, u, v);
        if (c) setL(x, y, c);
      }
    }
  }

  // Coiled braided USB cable emerging from upper-left back of keyboard (matching ref)
  for (let i = 0; i <= 110; i++) {
    const t = i / 110;
    const sx = 44 + t * 24 - Math.sin(t * 2.5) * 8;
    const sy = 56 - t * 20;
    const ox = sx + Math.sin(t * Math.PI * 10) * 5;
    const oy = sy + Math.cos(t * Math.PI * 10) * 3.5;
    const cxp = Math.round(ox), cyp = Math.round(oy);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) {
          const ct = 0.55 - dy * 0.14 - dx * 0.08 + (((i + dx) & 1) ? 0.08 : -0.06);
          setL(cxp + dx, cyp + dy, pick(CASE, ct, cxp + dx, cyp + dy, 0.15));
        }
      }
    }
  }
  // Small brushed USB connector collar at center-back
  for (let y = 51; y <= 59; y++) for (let x = 40; x <= 49; x++) {
    setL(x, y, pick(CASE, 0.72 - (y - 51) * 0.06, x, y, 0.14));
  }
  commit(OUT_D, OUT_L);

  // Main angled dark anodized aluminum keyboard chassis (top well deck)
  const topY = 58, midY = 114, botY = 132;
  const wellPix = []; // pixels between keys that emit bright RGB underglow!
  quad(22, 141, topY, 12, 151, midY, (x, y, u, v) => {
    const brush = (hash2(x >> 2, y) - 0.5) * 0.05;
    if (u < 0.032 || u > 0.968 || v < 0.06 || v > 0.92) {
      let t = 0.76 - v * 0.25 - Math.abs(u - 0.35) * 0.25 + brush;
      if (v < 0.03 || u < 0.015) t = 0.92;
      if (v > 0.90) t = 0.95;
      return pick(CASE, t, x, y, 0.15);
    }
    wellPix.push(y * N + x);
    return hex("#0f121f");
  });

  // Heavy beveled front anodized aluminum face with glowing translucent RGB diffuser strip!
  const stripPix = [];
  quad(12, 151, midY + 1, 16, 147, botY, (x, y, u, v) => {
    const brush = (hash2(x >> 2, y) - 0.5) * 0.05;
    if (v >= 0.42 && v <= 0.68 && u > 0.03 && u < 0.97) {
      stripPix.push([x, y, u, v]);
      return WHITE;
    }
    let t = 0.55 - v * 0.42 - Math.abs(u - 0.3) * 0.22 + brush;
    if (y === midY + 1) t = 0.92;
    if (v > 0.84) t = 0.14;
    return pick(CASE, t, x, y, 0.15);
  });
  commit(OUT_D, OUT_L);

  // Build crisp 5-row staggered sculpted mechanical keycaps
  const keyMask = new Uint8Array(N * N);
  const keyRows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],       // number row (14u)
    [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6],   // tab row
    [1.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3],      // caps row
    [2.1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.9],         // shift row
    [1.3, 1.3, 1.3, 6.2, 1.3, 1.3, 1.3, 1.0]          // spacebar row
  ];
  const keyCaps = [];
  const rowSpanY = [63, 72.5, 82, 91.5, 101];
  const rowH = [6.8, 6.8, 6.8, 6.8, 6.8];

  for (let r = 0; r < keyRows.length; r++) {
    const widths = keyRows[r];
    let sum = 0;
    for (const w of widths) sum += w;
    const ky0 = Math.round(rowSpanY[r]);
    const ky1 = Math.round(rowSpanY[r] + rowH[r]);
    const vt = (ky0 - topY) / (midY - topY);
    const vb = (ky1 - topY) / (midY - topY);
    const xlT = 22 + (12 - 22) * vt + 5.5, xrT = 141 + (151 - 141) * vt - 5.5;
    const xlB = 22 + (12 - 22) * vb + 5.5, xrB = 141 + (151 - 141) * vb - 5.5;
    let acc = 0;
    for (let c = 0; c < widths.length; c++) {
      const w = widths[c];
      const u0 = acc / sum, u1 = (acc + w) / sum;
      acc += w;
      const x0 = Math.round(xlT + (xrT - xlT) * u0) + 1;
      const x1 = Math.round(xlT + (xrT - xlT) * u1) - 1;
      const xb0 = Math.round(xlB + (xrB - xlB) * u0) + 1;
      const xb1 = Math.round(xlB + (xrB - xlB) * u1) - 1;
      if (x1 <= x0 + 1) continue;
      const midU = (u0 + u1) * 0.5;
      keyCaps.push({ x0, x1, xb0, xb1, ky0, ky1, u: midU, v: r / 4 });
      for (let y = ky0; y <= ky1; y++) {
        const kv = (y - ky0) / Math.max(1, ky1 - ky0);
        const cx0 = Math.round(x0 + (xb0 - x0) * kv);
        const cx1 = Math.round(x1 + (xb1 - x1) * kv);
        for (let x = cx0; x <= cx1; x++) {
          const topFace = y <= ky1 - 2;
          keyMask[y * N + x] = 1;
          if (topFace) {
            const dimple = y > ky0 && y < ky1 - 2 && x > cx0 + 1 && x < cx1 - 1 ? -0.05 : 0;
            let t = 0.62 - kv * 0.25 + dimple;
            if (y === ky0) t = 0.92;
            base[y * N + x] = pick(KEY_TOP, t, x, y, 0.14);
          } else {
            // Front sloped skirt of sculpted keycap
            base[y * N + x] = y === ky1 ? KEY_TOP[0] : KEY_TOP[1];
          }
        }
      }
      // Subtle legend-free center lightbar tick inside top cap face
      const lx0 = Math.round((x0 + x1) * 0.5) - (w > 3 ? 8 : 1);
      const lx1 = Math.round((x0 + x1) * 0.5) + (w > 3 ? 8 : 1);
      for (let x = lx0; x <= lx1; x++) {
        if (x > x0 && x < x1) base[(ky0 + 2) * N + x] = hex("#3e4a6b");
      }
    }
  }

  // Mark which well pixels are directly inside the glowing gap (exclude keycaps!)
  const wellInfo = [];
  for (let k = 0; k < wellPix.length; k++) {
    const i = wellPix[k];
    if (keyMask[i]) continue;
    const x = i % N;
    const y = (i / N) | 0;
    wellInfo.push([i, x / N, y / N]);
  }

  // Precompute 48 smooth rainbow RGB hues for blazing speed
  const rainbow = new Uint32Array(96);
  const rainbowBright = new Uint32Array(96);
  for (let i = 0; i < 96; i++) {
    rainbow[i] = hsv(i / 96, 0.92, 0.98);
    rainbowBright[i] = mix(rainbow[i], WHITE, 0.45);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const shift = Math.round((f / 48) * 96);
    out.set(base);

    // Brilliant flowing left-to-right rainbow underglow shining between all keycaps!
    for (let k = 0; k < wellInfo.length; k++) {
      const [i, u, v] = wellInfo[k];
      const hi = ((Math.floor((u * 92 + v * 18) - shift) % 96) + 96) % 96;
      out[i] = rainbow[hi];
    }

    // Glowing bounced rainbow light onto bottom keycap bevel skirts + subtle top legend bar!
    for (let k = 0; k < keyCaps.length; k++) {
      const kp = keyCaps[k];
      const hi = ((Math.floor((kp.u * 78 + kp.v * 14) - shift) % 96) + 96) % 96;
      const glow = rainbow[hi];
      const hot = rainbowBright[hi];
      // Lower skirt bounced illumination
      for (let x = kp.xb0; x <= kp.xb1; x++) {
        out[kp.ky1 * N + x] = mix(KEY_TOP[0], glow, 0.72);
        if (x > kp.xb0 && x < kp.xb1) out[(kp.ky1 - 1) * N + x] = mix(KEY_TOP[1], hot, 0.35);
      }
      // Subtle top legend-free accent line glowing softly
      const mx = Math.round((kp.x0 + kp.x1) * 0.5);
      const span = kp.x1 - kp.x0 > 18 ? 7 : 1;
      for (let x = mx - span; x <= mx + span; x++) {
        if (x > kp.x0 && x < kp.x1) out[(kp.ky0 + 2) * N + x] = hot;
      }
    }

    // Vivid glowing translucent-look RGB light bar along front aluminum chassis face
    for (let k = 0; k < stripPix.length; k++) {
      const [x, y, u, v] = stripPix[k];
      const hi = ((Math.floor((u * 80) - shift) % 96) + 96) % 96;
      const core = v > 0.50 && v < 0.60;
      out[y * N + x] = core ? rainbowBright[hi] : rainbow[hi];
    }

    // Subtle traveling crisp white specular glint gliding across top row
    const glintX = 24 + ((f * 3) % 120);
    for (let y = 59; y <= 60; y++) {
      for (let x = glintX - 5; x <= glintX + 5; x++) {
        if (x > 22 && x < 141 && base[y * N + x]) {
          out[y * N + x] = mix(out[y * N + x], WHITE, Math.abs(x - glintX) < 3 ? 0.65 : 0.25);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_mechanical_keyboard_hi;
},
function(){
const dev_projector_mini_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const BODY = R(["#6c7894", "#8e9cb8", "#b2bfd6", "#ced8e8", "#e6ecf5", "#f5f8fc", "#ffffff"]);
  const DARK = R(["#161c2e", "#232d47", "#364366", "#4f5f87", "#7082ad"]);
  const METAL = R(["#3c4763", "#5c6a8c", "#8496bd", "#b5c5e3", "#e2ebfa", "#ffffff"]);
  const BEAM = R(["#2978d9", "#4aa8f5", "#7fd0ff", "#b8e8ff", "#e8f8ff", "#ffffff"]);
  const OUT_D = hex("#212940");
  const OUT_L = hex("#68789c");
  const WHITE = hex("#ffffff");
  const MINT = hex("#7dffda");

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }
  function inside(poly, x, y) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function fillPoly(poly, fn) {
    let x0 = N, x1 = 0, y0 = N, y1 = 0;
    for (const [px, py] of poly) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (inside(poly, x, y)) {
          const c = fn(x, y);
          if (c) setL(x, y, c);
        }
      }
    }
  }

  // Dark rubber adjustable tilt feet tucked snugly under projector chassis
  for (const [fx, fy, fw] of [[27, 98, 7], [58, 107, 7], [79, 98, 6]]) {
    for (let y = fy; y <= fy + 6; y++) {
      for (let x = fx - fw; x <= fx + fw; x++) {
        if (Math.hypot((x - fx) / fw, (y - fy - 2.5) / 4.2) <= 1) {
          const ao = y <= fy + 1 ? -0.25 : 0;
          setL(x, y, pick(DARK, 0.50 - (y - fy) * 0.08 - (x - fx) * 0.015 + ao, x, y, 0.14));
        }
      }
    }
  }
  commit(OUT_D, hex("#4c5b80"));

  // Top surface (bright pearl-white matte top with circular focus dial & control pad)
  const topFace = [[16, 65], [50, 56], [89, 64], [55, 76]];
  fillPoly(topFace, (x, y) => {
    const grain = (hash2(x, y) - 0.5) * 0.03;
    let t = 0.88 - (x - 16) / 140 * 0.16 - (y - 56) / 60 * 0.12 + grain;
    if (y < 60 && x > 38) t = 0.96;
    return pick(BODY, t, x, y, 0.16);
  });
  // Near-left side flank (with subtle louvered exhaust cooling grille slots)
  const sideFace = [[16, 65], [55, 76], [55, 110], [16, 98]];
  fillPoly(sideFace, (x, y) => {
    const grain = (hash2(x, y) - 0.5) * 0.03;
    let t = 0.62 - (y - 65) / 55 * 0.34 - (x - 16) / 120 * 0.18 + grain;
    // Recessed cooling vent louvers
    if (x >= 22 && x <= 44 && y >= 81 && y <= 97) {
      const slot = (y - 81) % 4;
      if (slot === 0 || slot === 1) return hex("#1c2438");
      if (slot === 2) return BODY[5];
    }
    return pick(BODY, t, x, y, 0.16);
  });
  // Front-right lens face (slightly cooler shaded vertical panel)
  const frontFace = [[55, 76], [89, 64], [89, 98], [55, 110]];
  fillPoly(frontFace, (x, y) => {
    let t = 0.56 - (y - 64) / 62 * 0.28 + (x - 55) / 120 * 0.08;
    // Subtle corner chamfer bevel highlights along seam x=55
    if (x <= 57) t = 0.84;
    return pick(BODY, t, x, y, 0.16);
  });
  commit(OUT_D, OUT_L);

  // Crisp subtle seam line between top, side & front panels
  for (let i = 0; i <= 34; i++) {
    const y = 76 + i;
    if (base[y * N + 55]) base[y * N + 55] = BODY[6];
    if (base[y * N + 54]) base[y * N + 54] = BODY[2];
  }
  // Top panel tactile focus wheel & power dot
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -10; dx <= 10; dx++) {
      const d = Math.hypot(dx / 10, dy / 5.2);
      if (d <= 1) {
        base[(66 + dy) * N + 54 + dx] = d > 0.78 ? BODY[1] : pick(BODY, 0.75 - dy * 0.06 - dx * 0.02, 54 + dx, 66 + dy, 0.14);
      }
    }
  }
  // Subtle recessed LED dot on top-left corner of front panel
  base[80 * N + 60] = MINT;
  base[80 * N + 61] = WHITE;

  // Recessed dark circular lens barrel facing right-front (elliptical 3/4)
  const lcx = 74, lcy = 84;
  for (let dy = -16; dy <= 16; dy++) {
    for (let dx = -13; dx <= 13; dx++) {
      const u = dx / 11.5, v = dy / 14.5;
      const d = u * u + v * v;
      if (d <= 1) {
        const x = lcx + dx, y = lcy + dy;
        if (d > 0.70) setL(x, y, pick(DARK, 0.45 - u * 0.25 - v * 0.35, x, y, 0.14));
        else if (d > 0.50) setL(x, y, pick(METAL, 0.65 - u * 0.25 - v * 0.45, x, y, 0.12));
        else setL(x, y, BEAM[2]);
      }
    }
  }
  commit(OUT_D, hex("#5c6d91"));

  // Dust mote particles drifting inside conical light beam
  const motes = [];
  for (let i = 0; i < 24; i++) {
    motes.push({
      s0: hash2(i, 3),
      v: (hash2(7, i) - 0.5) * 1.65,
      sp: 1 + (i % 2),
      ph: hash2(i, 19) * Math.PI * 2,
      big: i % 5 === 0
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f * Math.PI * 2 / 36;
    out.set(base);

    // Expanding translucent-look conical pale-blue light beam using crisp Bayer stipple!
    const bx0 = 78, bx1 = 152;
    for (let x = bx0; x <= bx1; x++) {
      const s = (x - bx0) / (bx1 - bx0);
      const cy = lcy - s * 9;
      const halfH = 8 + s * 40;
      for (let y = Math.floor(cy - halfH); y <= Math.ceil(cy + halfH); y++) {
        if (y < 6 || y >= N - 6 || x >= N - 6) continue;
        const v = (y - cy) / halfH;
        const av = Math.abs(v);
        if (av > 1) continue;
        // Soft radial falloff across beam cone + subtle shifting light ray streaks
        const rays = 0.10 * Math.sin(v * 12 + ph) + 0.07 * Math.cos(v * 20 - ph * 2);
        const density = (1 - s * 0.68) * (1 - av * av * 0.85) + rays * (1 - s * 0.38);
        const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
        // Skip overwriting solid projector pixels unless right on lens tip
        const idx = y * N + x;
        if (occ[idx] && x < 88 && Math.hypot((x - lcx) / 11, (y - lcy) / 14) > 0.72) continue;
        if (density > b * 0.94 + 0.05) {
          const ci = clamp(Math.floor(density * BEAM.length), 0, BEAM.length - 1);
          out[idx] = BEAM[ci];
        }
      }
    }

    // Glowing multi-element projector lens iris & bright core
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const u = dx / 8, v = dy / 10;
        const d = u * u + v * v;
        if (d <= 0.82) {
          const x = lcx + dx, y = lcy + dy;
          const t = (1 - d) * 0.95 + pulse * 0.14 - v * 0.12;
          out[y * N + x] = d < 0.22 ? WHITE : pick(BEAM, t, x, y, 0.12);
        }
      }
    }

    // Drifting sparkling dust particles suspended in the projected beam
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const s = (m.s0 + (f * m.sp) / 36) % 1;
      const mx = Math.round(bx0 + 6 + s * (bx1 - bx0 - 12));
      const cy = lcy - s * 10;
      const halfH = 7 + s * 36;
      const my = Math.round(cy + m.v * halfH * 0.52 + Math.sin(ph + m.ph) * 3.5);
      if (mx > 82 && mx < N - 6 && my > 6 && my < N - 6) {
        const tw = Math.sin(ph * 2 + m.ph) > 0.25;
        out[my * N + mx] = tw ? WHITE : BEAM[3];
        if (m.big && tw) {
          out[my * N + mx - 1] = BEAM[3]; out[my * N + mx + 1] = BEAM[3];
          out[(my - 1) * N + mx] = BEAM[3]; out[(my + 1) * N + mx] = BEAM[3];
        }
      }
    }

    // Status LED gentle breathe
    out[80 * N + 60] = pulse > 0.35 ? WHITE : MINT;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_projector_mini_hi;
},
function(){
const street_bus_sign_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const POLE = R(["#56627d", "#7c8aa6", "#a8b5cc", "#cbd5e6", "#e6edf7", "#f7faff", "#ffffff"]);
  const STONE = R(["#2a3040", "#3d465c", "#545f78", "#6f7c99", "#919fb8", "#bac6db"]);
  const BLUE = R(["#0e2b6b", "#17469e", "#2266cc", "#3e8ef0", "#75baff", "#bde0ff"]);
  const RED = R(["#851526", "#bd2438", "#e63b49", "#ff707a"]);
  const SIGN_W = R(["#b5bfd4", "#d6deeb", "#edf2f8", "#ffffff"]);
  const GLASS = R(["#cde0f5", "#e2effc", "#f5fbff", "#ffffff"]);
  const OUT_D = hex("#1d2438");
  const OUT_L = hex("#59688c");
  const WHITE = hex("#ffffff");
  const GOLD = hex("#ffe675");

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }
  function sdRoundBox(u, v, hw, hh, r) {
    const qx = Math.abs(u) - (hw - r), qy = Math.abs(v) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const cx = 82;

  // Heavy sculpted circular concrete/cast-iron pedestal base with aggregate stone texture
  for (let y = 124; y <= 148; y++) {
    for (let x = 50; x <= 114; x++) {
      const dx = (x - cx) / 29;
      const dy = (y - 137) / 10;
      const d = dx * dx + dy * dy;
      if (d <= 1) {
        const sp = (hash2(x, y) - 0.5) * 0.14;
        let t = 0.65 - dy * 0.35 - dx * 0.25 + sp;
        if (y > 140) t -= 0.24; // side lip shade
        setL(x, y, pick(STONE, t, x, y, 0.18));
      }
    }
  }
  // Raised center stone collar around pole foot
  for (let y = 120; y <= 136; y++) {
    for (let x = 66; x <= 98; x++) {
      const dx = (x - cx) / 12;
      const dy = (y - 130) / 5.5;
      if (dx * dx + dy * dy <= 1) {
        const sp = (hash2(x, y) - 0.5) * 0.1;
        setL(x, y, pick(STONE, 0.72 - dy * 0.3 - dx * 0.2 + sp, x, y, 0.16));
      }
    }
  }
  commit(OUT_D, hex("#5e6b85"));

  // Vertical painted white cylindrical steel pole (slight metallic sheen)
  for (let y = 16; y <= 131; y++) {
    for (let x = cx - 4; x <= cx + 4; x++) {
      const u = (x - cx) / 4.2;
      let t = 0.42 + Math.cos((u + 0.35) * 1.45) * 0.52;
      if (y === 68 || y === 69 || y === 83 || y === 117 || y === 118) t -= 0.28; // cast bracket AO
      setL(x, y, pick(POLE, t, x, y, 0.14));
    }
  }
  // Rounded steel top finial cap peeking above circular sign plate
  for (let dy = -3; dy <= 3; dy++) for (let dx = -6; dx <= 6; dx++) {
    if (Math.hypot(dx / 6, dy / 3) <= 1) setL(cx + dx, 18 + dy, pick(POLE, 0.75 - dy * 0.1 - dx * 0.05, cx + dx, 18 + dy, 0.12));
  }
  commit(OUT_D, OUT_L);

  // Mid-pole framed timetable display box (text-free abstract schedule bars!)
  const ttPix = [];
  for (let y = 84; y <= 116; y++) {
    for (let x = 64; x <= 100; x++) {
      const u = x - cx, v = y - 100;
      const d = sdRoundBox(u, v, 17, 15, 2.5);
      if (d <= 0) {
        if (d > -3) {
          // Brushed blue-steel weatherproof outer frame
          setL(x, y, pick(BLUE, 0.62 - u * 0.015 - v * 0.02, x, y, 0.14));
        } else {
          // Timetable inner display sheet
          let c = pick(GLASS, 0.72 - v * 0.012, x, y, 0.12);
          if (v < -6 && Math.abs(u) < 12) c = RED[2]; // header accent stripe
          else if (v >= -3 && v <= 10 && Math.abs(u) < 12) {
            const row = (v + 3) % 4;
            if (row === 0 || row === 1) {
              if (u < -4) c = BLUE[2];
              else if (u >= -2 && u <= 4) c = hex("#45b87c");
              else if (u >= 6) c = hex("#e6a22e");
            }
          }
          setL(x, y, c);
          ttPix.push([x, y]);
        }
      }
    }
  }
  // Tiny bracket clamps around pole
  for (const by of [83, 117]) for (let x = cx - 6; x <= cx + 6; x++) setL(x, by, POLE[1]);
  commit(OUT_D, OUT_L);

  // Large iconic round Japanese bus stop sign plate at top (center 82,46, radius 26)
  const scx = 82, scy = 46, sr = 26;
  const signPix = [];
  // Subtle right-side steel edge thickness backing
  for (let dy = -sr; dy <= sr; dy++) {
    for (let dx = -sr; dx <= sr; dx++) {
      if (dx * dx + dy * dy <= sr * sr) {
        setL(scx + dx + 3, scy + dy + 1, pick(POLE, 0.35 - dy * 0.01, scx + dx + 3, scy + dy + 1, 0.12));
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Front enameled round sign face
  for (let dy = -sr; dy <= sr; dy++) {
    for (let dx = -sr; dx <= sr; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= sr) {
        const x = scx + dx, y = scy + dy;
        let c = 0;
        if (r > sr - 3.2) {
          // Outer enameled steel white bevel rim with tiny corner bolts
          c = pick(POLE, 0.78 - dx * 0.014 - dy * 0.016, x, y, 0.14);
        } else if (Math.abs(dy) <= 8.2) {
          // Clean central white band with crisp bold vermilion stripes (NO text!)
          c = pick(SIGN_W, 0.72 - dy * 0.015 - dx * 0.008, x, y, 0.12);
          if (Math.abs(dy) >= 5.2 && Math.abs(dy) <= 7.4) c = pick(RED, 0.65 - dx * 0.01, x, y, 0.12);
          // Abstract centered micro bus silhouette emblem (pure icon, zero letters!)
          if (dy >= -3 && dy <= 3 && dx >= -10 && dx <= 10) {
            if (dy >= -2 && dy <= 2 && Math.abs(dx) <= 8) c = BLUE[1];
            if (dy === -1 && ((dx >= -6 && dx <= -3) || (dx >= -1 && dx <= 2) || (dx >= 4 && dx <= 6))) c = hex("#ccebff");
            if (dy === 3 && (Math.abs(dx + 5) <= 1 || Math.abs(dx - 5) <= 1)) c = OUT_D;
          }
        } else {
          // Rich royal blue upper & lower crescents with tiny abstract inner rim arc
          let t = 0.58 - dx * 0.012 - dy * 0.016;
          if (r > sr - 5.2 && r < sr - 4.0) t += 0.25;
          if (dy < -13 && Math.abs(dx) < 8) {
            // Subtle white dot arc motif on upper blue half
            if (Math.abs(Math.hypot(dx, dy + 3) - 14) < 1.2 && ((dx + 8) % 5 < 2)) {
              c = WHITE;
            } else {
              c = pick(BLUE, t, x, y, 0.16);
            }
          } else if (dy > 14 && Math.abs(dx) < 9 && Math.abs(dy - 17) < 1.3) {
            c = hex("#b8d9ff");
          } else {
            c = pick(BLUE, t, x, y, 0.16);
          }
        }
        setL(x, y, c);
        signPix.push([x, y]);
      }
    }
  }
  // Top & bottom mount rivets on outer white rim
  for (const [rx, ry] of [[scx, scy - 23.5], [scx, scy + 23.5], [scx - 23.5, scy], [scx + 23.5, scy]]) {
    setL(Math.round(rx), Math.round(ry), POLE[1]);
  }
  commit(OUT_D, OUT_L);

  function spark(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      if (cxp + d >= 2 && cxp + d < N - 2) out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : col;
      if (cyp + d >= 2 && cyp + d < N - 2) out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : col;
    }
    if (r >= 3) {
      out[(cyp - 1) * N + cxp - 1] = col; out[(cyp - 1) * N + cxp + 1] = col;
      out[(cyp + 1) * N + cxp - 1] = col; out[(cyp + 1) * N + cxp + 1] = col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    out.set(base);

    // Sweeping crisp glossy enamel glint across round bus sign plate
    const band1 = -35 + (f * 3.2);
    for (let k = 0; k < signPix.length; k++) {
      const [x, y] = signPix[k];
      const d = (x - scx) + (y - scy) * 0.72 - band1;
      if ((d > 0 && d < 6) || (d > 9 && d < 12)) {
        const i = y * N + x;
        out[i] = mix(out[i], WHITE, d < 6 ? 0.48 : 0.28);
      }
    }

    // Offset subtle sheen across timetable glass box
    const band2 = -30 + (((f + 10) % 36) * 2.8);
    for (let k = 0; k < ttPix.length; k++) {
      const [x, y] = ttPix[k];
      const d = (x - cx) + (y - 100) * 0.7 - band2;
      if (d > 0 && d < 5) {
        const i = y * N + x;
        out[i] = mix(out[i], WHITE, 0.45);
      }
    }

    // Cheerful crisp sparkle on upper-left rim of round sign
    if (f >= 4 && f < 16) {
      spark(64, 29, [0, 2, 4, 5, 6, 5, 4, 3, 2, 1, 1, 0][f - 4], GOLD);
    }
    const f2 = (f + 18) % 36;
    if (f2 >= 6 && f2 < 14) {
      spark(96, 86, [0, 1, 2, 3, 2, 1, 0, 0][f2 - 6], WHITE);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_bus_sign_hi;
},
function(){
const street_recycle_bin_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const locc = new Uint8Array(N * N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, t, x, y, d) {
    const b = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[Math.floor(clamp(t + b * d, 0, 0.9999) * ramp.length)];
  }
  const R = (a) => a.map(hex);

  const BLUE = R(["#0e2b6b", "#184ca6", "#2672db", "#4a9df5", "#85c7ff", "#c9e8ff"]);
  const GREEN = R(["#0f4d2c", "#197a44", "#28ab5e", "#4fd17b", "#8ee8a8", "#ccffda"]);
  const LEAF = R(["#185923", "#2b8532", "#47b541", "#78d955", "#b7f582", "#e8ffbf"]);
  const BODY = R(["#6f7c99", "#94a2bd", "#b8c4d9", "#d6dfed", "#eaf0f7", "#f8faff", "#ffffff"]);
  const CHROME = R(["#3c4761", "#606f8f", "#8c9cba", "#bccae0", "#e6eef9", "#ffffff"]);
  const BASE = R(["#141826", "#21273d", "#323b59", "#49567d"]);
  const OUT_D = hex("#182036");
  const OUT_L = hex("#5a6a8c");
  const WHITE = hex("#ffffff");
  const GOLD = hex("#ffe675");

  function setL(x, y, c) {
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    const i = y * N + x;
    layer[i] = c; locc[i] = 1;
  }
  function commit(edgeD, edgeL) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (locc[i]) { base[i] = layer[i]; occ[i] = 1; }
        else if (locc[i - 1] || locc[i + 1] || locc[i - N] || locc[i + N]) {
          if (!occ[i]) { base[i] = !locc[i - N] ? edgeL : edgeD; occ[i] = 1; }
        }
      }
    }
    layer.fill(0); locc.fill(0);
  }
  function sdRoundBox(u, v, hw, hh, r) {
    const qx = Math.abs(u) - (hw - r), qy = Math.abs(v) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Heavy dark charcoal steel mounting plinth rail underneath both bins
  for (let y = 128; y <= 144; y++) {
    for (let x = 20; x <= 144; x++) {
      const d = sdRoundBox(x - 82, y - 136, 59, 6.5, 2.5);
      if (d <= 0) {
        let t = 0.55 - (y - 129) * 0.06 - (x - 82) * 0.002;
        if (y === 130 || y === 131) t = 0.85;
        if (y >= 139) t = 0.16;
        setL(x, y, pick(BASE, t, x, y, 0.15));
      }
    }
  }
  commit(OUT_D, hex("#434e6e"));

  const rimPix = [];

  function drawBin(cx, ramp, emblemType) {
    // Side/back depth shadow flank (subtle 3/4 feel toward right)
    for (let y = 40; y <= 130; y++) {
      for (let x = cx - 29; x <= cx + 31; x++) {
        const d = sdRoundBox(x - (cx + 2), y - 85, 26, 43, 8);
        if (d <= 0) {
          setL(x, y, pick(ramp, 0.25 - (y - 42) * 0.003, x, y, 0.14));
        }
      }
    }
    commit(OUT_D, ramp[2]);

    // Clean molded white lower body panel + curved colored top hood
    for (let y = 39; y <= 130; y++) {
      for (let x = cx - 28; x <= cx + 28; x++) {
        const u = x - cx, v = y - 84;
        const d = sdRoundBox(u, v, 25.5, 43, 8.5);
        if (d <= 0) {
          const grain = (hash2(x, y) - 0.5) * 0.03;
          if (y <= 78) {
            // Colored rounded hood
            let t = 0.68 - u * 0.012 - (y - 41) * 0.008 + grain;
            if (y < 46 && u < 14) t += 0.22;
            if (y >= 74) t -= 0.18;
            setL(x, y, pick(ramp, t, x, y, 0.16));
          } else {
            // Molded cool-white front panel with slight colored vertical side trims
            if (Math.abs(u) > 20.5) {
              setL(x, y, pick(ramp, 0.52 - u * 0.015 - (y - 78) * 0.005, x, y, 0.15));
            } else {
              let t = 0.78 - u * 0.008 - (y - 78) * 0.006 + grain;
              if (y <= 82) t -= 0.30; // overhang AO shadow cast by hood!
              // Subtle lower recessed maintenance seam
              if (y === 120) t -= 0.22;
              setL(x, y, pick(BODY, t, x, y, 0.15));
            }
          }
        }
      }
    }

    // Brushed chrome circular drop-in opening ring & dark interior well
    const ocx = cx, ocy = 60;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const r = Math.hypot(dx, dy);
        const x = ocx + dx, y = ocy + dy;
        if (r <= 13.5 && r > 9.6) {
          setL(x, y, pick(CHROME, 0.65 - dx * 0.025 - dy * 0.032, x, y, 0.12));
          rimPix.push([x, y, Math.atan2(dy, dx), emblemType]);
        } else if (r <= 9.6) {
          // Deep shaded chute cavity
          setL(x, y, r < 6 ? hex("#0c1120") : pick(BASE, 0.18 + (dy + 9) * 0.02, x, y, 0.12));
        }
      }
    }

    // Crisp minimalist text-free pictogram emblem on lower white front panel
    const ey = 103;
    if (emblemType === "bottle") {
      // Cute minimalist PET bottle silhouette in blue
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const neck = dy <= -5 && Math.abs(dx) <= 2.2;
          const shoulders = dy > -5 && dy <= -1 && Math.abs(dx) <= 2.2 + (dy + 5) * 0.7;
          const body = dy > -1 && dy <= 9 && Math.abs(dx) <= 4.6;
          if (neck || shoulders || body) {
            const c = dy >= 1 && dy <= 4 ? BODY[5] : ramp[2];
            setL(cx + dx, ey + dy, dx === -3 && body ? ramp[4] : c);
          }
        }
      }
    } else {
      // Crisp eco recycling triangle emblem ring in green
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const r = Math.hypot(dx, dy);
          if (r >= 4.4 && r <= 7.8) {
            const a = ((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2) * 3) % 1;
            if (a > 0.16 && a < 0.88) {
              setL(cx + dx, ey + dy, a > 0.70 ? ramp[3] : ramp[2]);
            }
          }
        }
      }
    }
    commit(OUT_D, OUT_L);
  }

  drawBin(52, BLUE, "bottle");
  drawBin(111, GREEN, "recycle");

  // Draw swaying eco sprout into dynamic buffer per frame
  function drawLeaf(px, py, len, wid, angle, shadeShift) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const Rmax = Math.ceil(len + 4);
    for (let dy = -Rmax; dy <= Rmax; dy++) {
      for (let dx = -Rmax; dx <= Rmax; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u >= 0 && u <= len) {
          const f = u / len;
          const hw = Math.sin(Math.pow(f, 0.72) * Math.PI) * wid;
          if (Math.abs(v) <= hw) {
            const x = Math.round(px + dx), y = Math.round(py + dy);
            if (x >= 4 && x < N - 4 && y >= 4 && y < N - 4) {
              const rib = Math.abs(v) < 0.75 ? 0.22 : 0;
              const edge = Math.abs(v) > hw - 1.1;
              if (edge) {
                out[y * N + x] = LEAF[0];
              } else {
                const t = 0.35 + f * 0.42 - (v / Math.max(1, hw)) * 0.18 + rib + shadeShift;
                out[y * N + x] = pick(LEAF, t, x, y, 0.15);
              }
            }
          }
        }
      }
    }
  }

  function spark(cxp, cyp, r, col) {
    for (let d = -r; d <= r; d++) {
      if (cxp + d >= 2 && cxp + d < N - 2) out[cyp * N + cxp + d] = Math.abs(d) <= 1 ? WHITE : col;
      if (cyp + d >= 2 && cyp + d < N - 2) out[(cyp + d) * N + cxp] = Math.abs(d) <= 1 ? WHITE : col;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    out.set(base);

    // Smoothly circling chrome specular glint around BOTH circular drop-in rims
    const glintAng = ph - Math.PI;
    for (let k = 0; k < rimPix.length; k++) {
      const [x, y, ang, kind] = rimPix[k];
      const off = kind === "bottle" ? 0 : Math.PI * 0.5;
      let d = Math.abs(ang - (glintAng + off));
      if (d > Math.PI) d = Math.PI * 2 - d;
      if (d < 0.42) {
        out[y * N + x] = d < 0.16 ? WHITE : CHROME[4];
      }
    }

    // Cheerful green eco-sprout rising between the two bins, swaying gently in breeze!
    const sway = Math.sin(ph) * 2.8;
    const baseSx = 81.5, baseSy = 43;
    for (let s = 0; s <= 18; s++) {
      const p = s / 18;
      const sx = Math.round(baseSx + sway * p * p);
      const sy = Math.round(baseSy - s * 1.05);
      out[sy * N + sx - 1] = LEAF[0];
      out[sy * N + sx] = LEAF[3];
      out[sy * N + sx + 1] = LEAF[2];
    }
    const tipX = baseSx + sway;
    const tipY = baseSy - 18.5;
    const angSway = Math.sin(ph) * 0.14;
    drawLeaf(tipX, tipY + 1, 16, 6.2, -2.55 + angSway, 0.08);
    drawLeaf(tipX, tipY + 1, 15, 5.8, -0.58 + angSway, -0.02);

    // Subtle crisp eco sparkles near left blue rim & sprout
    if (f < 12) spark(44, 52, [0, 1, 2, 3, 4, 4, 3, 2, 1, 0, 0, 0][f], WHITE);
    const f2 = (f + 22) % 48;
    if (f2 < 12) spark(100, 26, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][f2], GOLD);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_recycle_bin_hi;
}
]);
