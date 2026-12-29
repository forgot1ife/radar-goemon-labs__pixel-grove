window.pixelBatch("7231-hi",[
function(){
const microfilm_reader_box_hi = (() => {
  // 画面に映すレトロなマイクロ読取機　12fps・36コマ
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const dyn = new Uint32Array(N * N);
  const dynOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.55) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }
  function put(buf, occ, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    const i = y * N + x;
    buf[i] = c; occ[i] = 1;
  }
  function fillPoly(buf, occ, pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(8, Math.floor(y0)); y1 = Math.min(N - 9, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i])), x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function fillDisk(buf, occ, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const dxMax = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - dxMax); x <= Math.ceil(cx + dxMax); x++) {
        put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function fillRect(buf, occ, x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function drawLine(buf, occ, x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      if (w <= 1) put(buf, occ, x, y, c);
      else fillDisk(buf, occ, x, y, w * 0.5, w * 0.5, c);
    }
  }
  function addOutline(buf, occ, dark, mid, light, splitY) {
    const tmp = new Uint32Array(buf);
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          tmp[i] = y > splitY ? dark : y < 44 ? light : mid;
        }
      }
    }
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (!tmp[i] && y > splitY + 8 && occ[i - N] && !occ[i + N]) tmp[i] = dark;
      }
    }
    buf.set(tmp);
  }

  // Palettes: 7-9 tone warm vintage ABS cream, brushed taupe side panels, teal-cyan phosphor screen, dark slate reels, brass/amber accents
  const OUT_D = hex("#261a24");
  const OUT_M = hex("#473530");
  const OUT_L = hex("#6c5848");
  const CREAM = ramp("#524235", "#6e5a48", "#8f7a62", "#b09a7e", "#ccba9e", "#e0d1b6", "#efe5cd", "#faf3e3", "#fffaf0");
  const TAUPE = ramp("#3b2f28", "#504036", "#675447", "#7f6a58", "#97826d", "#b09b84");
  const CHASSIS = ramp("#1d1924", "#2d2836", "#40394a", "#585164", "#726c80", "#908ba0");
  const BEZEL = ramp("#24202c", "#35303f", "#4a4457", "#635c73", "#7e7891");
  const SCREEN = ramp("#0a1d24", "#102d38", "#18424f", "#245d6c", "#357e8e", "#4ea3b0", "#76c8cf", "#a8e6e6", "#d8f9f5");
  const REEL = ramp("#14131e", "#222130", "#333347", "#484a62", "#616680", "#7f87a3", "#a3adc7");
  const BRASS = ramp("#5a3b14", "#8a5c1d", "#bd8328", "#e2ad3b", "#f7cf62", "#fff0a8");
  const RED_BTN = ramp("#661d1c", "#a3312b", "#d95043", "#f7836e");
  const BLU_BTN = ramp("#193866", "#2b5e9c", "#478cd1", "#85c1f5");
  const GRN_LED = ramp("#1e5932", "#349451", "#61d47b", "#b9ffd0");
  const AMB_LED = ramp("#6e430f", "#b8741c", "#f2ae35", "#ffe999");

  // Build static retro microfilm reader housing
  // 1. Rear recessed shadow under feet
  fillRect(base, baseOcc, 22, 140, 120, 8, (x, y) => {
    const edge = x < 34 || x > 129;
    return edge ? CHASSIS[0] : CHASSIS[1];
  });
  // Rubber feet
  fillRect(base, baseOcc, 22, 141, 18, 8, (x, y) => y > 145 ? CHASSIS[0] : CHASSIS[1]);
  fillRect(base, baseOcc, 124, 141, 18, 8, (x, y) => y > 145 ? CHASSIS[0] : CHASSIS[1]);

  // 2. Main lower cabinet base (beveled trapezoid)
  fillPoly(base, baseOcc, [[16,120],[22,94],[142,94],[148,120],[146,143],[18,143]], (x, y) => {
    const g = (hash2(x, y) - 0.5) * 0.08;
    const tx = (x - 82) / 68;
    let l = 0.58 - tx * 0.16 - (y - 94) * 0.004 + g;
    if (y > 136) l -= (y - 136) * 0.05;
    if (x > 128) l -= 0.14;
    return pick(CREAM, l, x, y);
  });

  // Side recessed taupe casing + cooling louver vents on right & left flanks
  fillPoly(base, baseOcc, [[132,36],[143,48],[148,120],[146,138],[132,135]], (x, y) => {
    const g = (hash2(x, y) - 0.5) * 0.09;
    return pick(TAUPE, 0.58 - (x - 132) * 0.028 - (y - 40) * 0.003 + g, x, y);
  });
  for (let vy = 56; vy <= 104; vy += 6) {
    drawLine(base, baseOcc, 136, vy, 144, vy + 3, TAUPE[0], 2);
    drawLine(base, baseOcc, 136, vy + 2, 144, vy + 5, TAUPE[4], 1);
  }
  fillPoly(base, baseOcc, [[20,48],[32,36],[32,135],[18,138],[16,120]], (x, y) => {
    const g = (hash2(x, y) - 0.5) * 0.08;
    return pick(TAUPE, 0.72 - (y - 40) * 0.003 + g, x, y);
  });
  for (let vy = 60; vy <= 96; vy += 6) {
    drawLine(base, baseOcc, 20, vy + 3, 28, vy, TAUPE[1], 2);
    drawLine(base, baseOcc, 20, vy + 5, 28, vy + 2, TAUPE[5], 1);
  }

  // 3. Upper angled hood shell (cream ABS plastic with molded rim and top specular)
  fillPoly(base, baseOcc, [[30,19],[134,19],[143,39],[136,102],[28,102],[21,39]], (x, y) => {
    const g = (hash2(x, y) - 0.5) * 0.07;
    const dx = (x - 74) / 70;
    const dy = (y - 26) / 78;
    let l = 0.76 - dx * 0.14 - dy * 0.24 + g;
    if (y < 25) l += 0.15; // crisp top bevel catchlight
    if (y > 95) l -= 0.16; // shadow ledge above console
    return pick(CREAM, l, x, y);
  });
  // Slight hood seam line & molded side ribs
  drawLine(base, baseOcc, 30, 26, 134, 26, CREAM[8], 1);
  drawLine(base, baseOcc, 23, 39, 141, 39, CREAM[2], 1);
  drawLine(base, baseOcc, 28, 102, 136, 102, CREAM[1], 2);
  // Subtle rounded top vent slots
  for (let vx = 48; vx <= 116; vx += 8) {
    fillRect(base, baseOcc, vx, 21, 5, 2, CREAM[2]);
    fillRect(base, baseOcc, vx, 23, 5, 1, CREAM[8]);
  }
  // Right-side focus knob peeking out
  fillRect(base, baseOcc, 143, 62, 6, 18, (x, y) => pick(CHASSIS, 0.35 + 0.45 * Math.sin((y - 62) / 18 * Math.PI), x, y));
  for (let ky = 64; ky <= 78; ky += 3) drawLine(base, baseOcc, 144, ky, 148, ky, CHASSIS[0], 1);

  // 4. Recessed dark hood cavity around angled glass viewing screen
  fillPoly(base, baseOcc, [[32,33],[132,33],[136,41],[131,94],[33,94],[28,41]], (x, y) => {
    const shade = 0.18 + (x < 40 ? 0.22 : 0) + (y > 88 ? 0.30 : 0) + (y < 40 ? -0.08 : 0);
    return pick(BEZEL, shade + (hash2(x, y) - 0.5) * 0.06, x, y);
  });
  // Inner lip highlights (top-dark overhang, bottom-lit shelf)
  drawLine(base, baseOcc, 33, 34, 131, 34, BEZEL[0], 2);
  drawLine(base, baseOcc, 34, 93, 130, 93, CREAM[5], 1);
  // Side glare hoods inside box
  fillPoly(base, baseOcc, [[30,36],[40,42],[40,89],[33,92]], BEZEL[1]);
  fillPoly(base, baseOcc, [[134,36],[124,42],[124,89],[131,92]], BEZEL[0]);
  // Subtle recessed inner bevel frame around glass
  fillRect(base, baseOcc, 37, 40, 90, 50, CHASSIS[0]);

  // 5. Lower front control console bay (dark anodized aluminum deck)
  fillPoly(base, baseOcc, [[22,107],[142,107],[145,138],[19,138]], (x, y) => {
    const g = (hash2(x, y) - 0.5) * 0.07;
    const brush = (hash2(Math.floor(x / 6), y) - 0.5) * 0.05;
    return pick(CHASSIS, 0.30 + (y - 107) * 0.008 + brush + g, x, y);
  });
  // Cream upper overhang rim + lower lip trim
  drawLine(base, baseOcc, 22, 105, 142, 105, CREAM[6], 2);
  drawLine(base, baseOcc, 22, 108, 142, 108, CHASSIS[5], 1);
  drawLine(base, baseOcc, 20, 138, 144, 138, CREAM[4], 2);

  // Small center silver badge plate & dial ticks (zero letters)
  fillRect(base, baseOcc, 62, 111, 40, 12, (x, y) => pick(BEZEL, 0.30 + (y - 111) * 0.03, x, y));
  fillRect(base, baseOcc, 64, 113, 36, 8, (x, y) => pick(SCREEN, 0.12 + (x === 82 ? 0.25 : 0), x, y));
  // Illuminated red hairline cursor & scale ticks on mini index gauge
  for (let tx = 67; tx <= 97; tx += 5) {
    drawLine(base, baseOcc, tx, 115, tx, 119, SCREEN[5], 1);
  }
  drawLine(base, baseOcc, 81, 113, 81, 120, RED_BTN[2], 1);

  // Center control buttons: red stop/rewind, amber power, blue advance, green lamp
  const drawBtn = (bx, by, bw, bh, r) => {
    fillRect(base, baseOcc, bx - 1, by - 1, bw + 2, bh + 2, CHASSIS[0]);
    fillRect(base, baseOcc, bx, by, bw, bh, (x, y) => {
      const ly = (y - by) / bh;
      return pick(r, 0.90 - ly * 0.72, x, y);
    });
    drawLine(base, baseOcc, bx, by, bx + bw - 1, by, r[r.length - 1], 1);
  };
  drawBtn(64, 126, 9, 8, RED_BTN);
  drawBtn(77, 126, 10, 8, AMB_LED);
  drawBtn(91, 126, 9, 8, BLU_BTN);

  // Tiny center film slot gate with brass rollers
  fillRect(base, baseOcc, 58, 102, 48, 5, CHASSIS[0]);
  fillRect(base, baseOcc, 62, 103, 40, 2, (x, y) => pick(BRASS, 0.55 + Math.sin(x * 0.4) * 0.25, x, y));

  // Brass corner screws on hood cheeks
  for (const [sx, sy] of [[31, 47], [133, 47], [31, 88], [133, 88]]) {
    fillDisk(base, baseOcc, sx, sy, 2, 2, (x, y) => x < sx ? BRASS[4] : BRASS[1]);
    put(base, baseOcc, sx, sy, BRASS[0]);
  }

  // Selective outer outline around static body
  addOutline(base, baseOcc, OUT_D, OUT_M, OUT_L, 100);

  // Subtle decorative indicator dots on front console
  const STATIC_SNAP = new Uint32Array(base);
  const STATIC_OCC = new Uint8Array(baseOcc);

  // Helper to render one detailed spinning microfilm reel
  function drawReel(cx, cy, r, ang) {
    // Dark recessed well shadow beneath reel
    fillDisk(dyn, dynOcc, cx, cy + 2, r + 2, r + 2, CHASSIS[0]);
    // Outer metallic flange rim
    fillDisk(dyn, dynOcc, cx, cy, r, r, (x, y) => {
      const dx = (x - cx) / r, dy = (y - cy) / r;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.88) {
        return pick(REEL, 0.35 - dx * 0.25 - dy * 0.32 + 0.16 * Math.cos(ang), x, y);
      }
      // Glossy wound brown-black microfilm coil ring inside flange
      if (dist > 0.68 && dist <= 0.88) {
        const ring = Math.sin(dist * 34) * 0.10;
        const spec = Math.max(0, Math.cos(Math.atan2(dy, dx) + 0.85)) * 0.26;
        return pick(TAUPE, 0.18 + ring + spec, x, y);
      }
      // Rotating spoke disc
      const a = Math.atan2(dy, dx) - ang;
      const spoke = ((a * 3 / (Math.PI * 2)) % 1 + 1) % 1;
      const isHole = dist > 0.30 && dist < 0.68 && spoke > 0.22 && spoke < 0.72;
      if (isHole) {
        return dist < 0.45 ? CREAM[1] : CHASSIS[1]; // glimpse of console/film behind cutout!
      }
      const l = 0.56 - dx * 0.26 - dy * 0.34 + 0.14 * Math.sin(a * 3);
      return pick(REEL, l, x, y);
    });
    // Crisp specular edge highlight along upper-left rim
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI * 0.88 + i * 0.06;
      put(dyn, dynOcc, cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), REEL[6]);
    }
    // Rotating brass center spindle hub & mounting pin
    fillDisk(dyn, dynOcc, cx, cy, 5.5, 5.5, (x, y) => {
      const dx = (x - cx) / 5.5, dy = (y - cy) / 5.5;
      return pick(BRASS, 0.62 - dx * 0.28 - dy * 0.32, x, y);
    });
    const px = Math.round(cx + Math.cos(ang) * 3.2);
    const py = Math.round(cy + Math.sin(ang) * 3.2);
    put(dyn, dynOcc, px, py, BRASS[0]);
    put(dyn, dynOcc, Math.round(cx - Math.cos(ang) * 3.2), Math.round(cy - Math.sin(ang) * 3.2), BRASS[5]);
    put(dyn, dynOcc, cx, cy, CHASSIS[0]);

    // Selective dark crisp rim around reel edge
    for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
      for (let x = Math.floor(cx - r - 2); x <= Math.ceil(cx + r + 2); x++) {
        const i = y * N + x;
        if (dynOcc[i]) continue;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r + 1.1 && d >= r - 0.1) put(dyn, dynOcc, x, y, OUT_D);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ang = p * Math.PI * 2 * 2; // smooth 2 full revolutions per 36-frame loop

    out.set(STATIC_SNAP);
    dyn.fill(0);
    dynOcc.fill(0);

    // 1. Animated glowing microfilm screen content (scrolling luminous microfiche rows + center column divider + scan beam + diagonal glass glare)
    const scroll = p * 36;
    const scanY = 43 + ((p * 2) % 1) * 44;
    for (let y = 42; y <= 88; y++) {
      const sy = y + scroll;
      const rowBand = Math.floor(sy / 4);
      const inRow = (sy % 4) < 2.2;
      const scanDist = Math.abs(y - scanY);
      const scanGlow = scanDist < 4.5 ? (1 - scanDist / 4.5) * 0.36 : 0;
      for (let x = 39; x <= 125; x++) {
        const nx = (x - 82) / 44, ny = (y - 65) / 24;
        const vig = 1 - (nx * nx * 0.24 + ny * ny * 0.30);
        let l = 0.22 + vig * 0.28 + scanGlow;

        // Vertical microfiche page gutter divider
        if (x === 81 || x === 82) l = 0.10;
        else if (inRow && x > 43 && x < 121 && Math.abs(x - 81.5) > 3) {
          const isLeft = x < 80;
          const cell = Math.floor((isLeft ? x - 44 : x - 85) / 5);
          const h = hash2(cell + (isLeft ? 3 : 19), rowBand % 9);
          if (h > 0.22 && (x % 5 !== 4 || h > 0.65)) {
            l += 0.36 + (h > 0.72 ? 0.16 : 0);
          }
          // Subtle warm microfiche page header bar every 9 rows
          if ((rowBand % 9) === 0 && h > 0.12) l += 0.18;
        }
        // Subtle horizontal CRT scanline ripple
        if ((y & 1) === 0) l -= 0.04;
        // Diagonal crisp glass reflection streak gliding across left side
        const glarePos = (x - 42) * 0.72 + (y - 42);
        if (glarePos > 14 && glarePos < 25) l += 0.22;
        else if (glarePos > 29 && glarePos < 34) l += 0.12;
        // Inner top hood shadow on glass
        if (y < 46) l -= (46 - y) * 0.06;
        if (x < 42 || x > 122) l -= 0.10;

        out[y * N + x] = pick(SCREEN, l, x, y, 0.48);
      }
    }
    // Pulsing green status LED beside index badge
    const pulseLed = 0.6 + 0.4 * Math.sin(p * Math.PI * 4);
    fillDisk(dyn, dynOcc, 107, 117, 2.2, 2.2, pulseLed > 0.75 ? GRN_LED[3] : pulseLed > 0.4 ? GRN_LED[2] : GRN_LED[1]);
    // Tiny warm glow flicker inside center index gauge cursor
    if (Math.sin(p * Math.PI * 6) > 0.1) {
      put(dyn, dynOcc, 81, 116, RED_BTN[3]);
      put(dyn, dynOcc, 81, 117, RED_BTN[3]);
    }

    // Trailing amber film ribbon running smoothly from left reel across center gate to right reel
    const sway = Math.round(Math.sin(p * Math.PI * 2) * 1);
    drawLine(dyn, dynOcc, 52, 113, 66, 105 + sway, BRASS[1], 3);
    drawLine(dyn, dynOcc, 52, 113, 66, 105 + sway, BRASS[4], 1);
    drawLine(dyn, dynOcc, 98, 105 - sway, 112, 113, BRASS[1], 3);
    drawLine(dyn, dynOcc, 98, 105 - sway, 112, 113, BRASS[4], 1);

    // 2. Twin large glossy spinning black film reels at front lower-left & lower-right
    drawReel(44, 126, 18.5, ang);
    drawReel(120, 126, 18.5, ang * 0.999999 + 0.65);

    // Composite dyn over static out
    for (let i = 0; i < N * N; i++) {
      if (dynOcc[i]) out[i] = dyn[i];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return microfilm_reader_box_hi;
},
function(){
const azure_tide_crescent_fx_hi = (() => {
  // 白波を巻き上げる青い潮流の弧　12fps・32コマ
  const N = 164;
  const PERIOD = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.52) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }

  // Deep marine cobalt to turquoise, pale aqua, frost mist & crisp sea-foam white
  const OUT_D = hex("#102045");
  const OUT_M = hex("#1b3f7a");
  const OUT_L = hex("#3e7ec2");
  const WATER = ramp(
    "#0c1e4a", "#123470", "#174e99", "#1e6ec0",
    "#2892db", "#46baef", "#78d9f7", "#b5efff", "#e0fbff", "#ffffff"
  );
  const FOAM = ramp("#5abce3", "#9ce3f7", "#d4f7ff", "#f0fcff", "#ffffff");

  // Fast parametric sweeping C-crescent spine (curls deeply from lower-left upward, arching boldly over top to whipping right crest!)
  const SPINE_N = 64;
  const spX = new Float32Array(SPINE_N);
  const spY = new Float32Array(SPINE_N);
  const spR = new Float32Array(SPINE_N);
  const spNx = new Float32Array(SPINE_N);
  const spNy = new Float32Array(SPINE_N);
  for (let i = 0; i < SPINE_N; i++) {
    const u = i / (SPINE_N - 1);
    const ang = 3.68 - u * 3.55;
    const rx = 46 - u * 4 + Math.sin(u * Math.PI) * 4;
    const ry = 42 + Math.sin(u * Math.PI) * 3;
    spX[i] = 81 + Math.cos(ang) * rx;
    spY[i] = 87 - Math.sin(ang) * ry;
    const env = Math.sin(Math.pow(u, 0.78) * Math.PI);
    spR[i] = 2.4 + 21.5 * env;
  }
  for (let i = 0; i < SPINE_N; i++) {
    const a = Math.max(0, i - 1), b = Math.min(SPINE_N - 1, i + 1);
    const tx = spX[b] - spX[a], ty = spY[b] - spY[a];
    const len = Math.hypot(tx, ty) || 1;
    // Outward normal pointing toward outer upper arc
    spNx[i] = ty / len;
    spNy[i] = -tx / len;
  }

  // Orbiting spray pearls leaping dynamically outward from upper crest & whipping right tip
  const drops = [];
  for (let i = 0; i < 20; i++) {
    drops.push({
      uBase: 0.28 + (i / 20) * 0.70,
      spd: 1 + (i % 3),
      phase: (i * 0.31) % 1,
      drift: 4 + (i % 5) * 2.8,
      rad: 1.4 + (i % 4) * 0.75,
      side: i % 6 === 0 ? -0.35 : 1.0
    });
  }

  function put(x, y, c) {
    if (x < 12 || y < 12 || x > N - 13 || y > N - 13) return;
    const i = y * N + x;
    out[i] = c; occ[i] = 1;
  }
  function disk(cx, cy, r, fn) {
    const ix0 = Math.max(12, Math.floor(cx - r)), ix1 = Math.min(N - 13, Math.ceil(cx + r));
    const iy0 = Math.max(12, Math.floor(cy - r)), iy1 = Math.min(N - 13, Math.ceil(cy + r));
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) put(x, y, fn(x, y, d / r));
      }
    }
  }

  // Stamp precomputed wave ribbon cross-sections using a stamp buffer so each pixel is shaded only once (< 1.5ms/frame!)
  const stamp = new Uint16Array(N * N);
  const stampSide = new Float32Array(N * N);

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const phase = p * Math.PI * 2;
    const bobX = Math.sin(phase) * 2.0;
    const bobY = Math.cos(phase) * 1.8;

    out.fill(0);
    occ.fill(0);
    stamp.fill(0);

    // 1. Mark active crescent pixels in single ultra-fast pass (~0.4ms)
    for (let i = 0; i < SPINE_N; i++) {
      const u = i / (SPINE_N - 1);
      const surge = Math.sin(u * 10 - phase * 2) * 1.6 + Math.cos(u * 6 + phase) * 0.9;
      const sx = spX[i] + spNx[i] * surge + bobX;
      const sy = spY[i] + spNy[i] * surge + bobY;
      const rr = spR[i] + (u > 0.35 ? Math.sin(u * 24 - phase * 2) * 1.2 : 0);
      const r2 = rr * rr;
      const nx = spNx[i], ny = spNy[i];
      const invR = 1 / (rr + 0.01);

      const ix0 = Math.max(13, Math.floor(sx - rr));
      const ix1 = Math.min(N - 14, Math.ceil(sx + rr));
      const iy0 = Math.max(13, Math.floor(sy - rr));
      const iy1 = Math.min(N - 14, Math.ceil(sy + rr));
      for (let y = iy0; y <= iy1; y++) {
        const dy = y - sy, dy2 = dy * dy;
        const row = y * N;
        for (let x = ix0; x <= ix1; x++) {
          const dx = x - sx;
          if (dx * dx + dy2 <= r2) {
            const idx = row + x;
            stamp[idx] = i + 1;
            stampSide[idx] = (dx * nx + dy * ny) * invR;
          }
        }
      }
    }

    // 2. Shade every occupied water pixel ONCE with deep cobalt-to-aqua bands & lacy crest highlights
    for (let y = 13; y < N - 13; y++) {
      const row = y * N;
      for (let x = 13; x < N - 13; x++) {
        const idx = row + x;
        const s = stamp[idx];
        if (!s) continue;
        const u = (s - 1) / (SPINE_N - 1);
        const side = stampSide[idx];
        const flowU = u - p;
        const streak = Math.sin(side * 12 + u * 22 - phase * 2) * 0.5 + 0.5;
        const ridge = Math.sin(side * 7.5 - u * 18 + phase * 2) * 0.5 + 0.5;
        let val;
        if (side < -0.52) val = 0.05 + (side + 1.0) * 0.32 + ridge * 0.08;
        else if (side < 0.14) val = 0.22 + (side + 0.52) * 0.44 + streak * 0.14;
        else if (side < 0.62) val = 0.50 + (side - 0.14) * 0.48 + ridge * 0.16;
        else val = 0.78 + (side - 0.62) * 0.52 + streak * 0.14;
        if (u > 0.80) val += (u - 0.80) * 1.45;
        if (u < 0.14) val += (0.14 - u) * 0.95;
        if (Math.sin(flowU * Math.PI * 6 + side * 4.5) > 0.74 && side > -0.32) val += 0.24;
        if (Math.cos(flowU * Math.PI * 10 - side * 6.0) > 0.82 && side > 0.16) val += 0.26;
        if (hash2(Math.floor((x - flowU * 22) / 3), Math.floor(y / 3)) > 0.91 && side > -0.20) val += 0.32;
        out[idx] = pick(WATER, val, x, y, 0.52);
        occ[idx] = 1;
      }
    }

    // 3. Sculpt lively frothy crest curls peeking along the upper wave back & breaking tip
    for (let i = 24; i < SPINE_N - 2; i += 3) {
      const u = i / (SPINE_N - 1);
      const waveOff = Math.sin(u * 14 - phase * 2) * 2.0;
      const fx = spX[i] + spNx[i] * (spR[i] * 0.74 + waveOff) + bobX;
      const fy = spY[i] + spNy[i] * (spR[i] * 0.74 + waveOff) + bobY;
      const fr = (2.4 + 4.0 * Math.sin(u * Math.PI)) * (0.85 + 0.20 * Math.sin(i * 1.7 + phase * 2));
      disk(fx, fy, fr, (x, y, d) => {
        const lit = (y - fy) / fr < 0.15 ? 0.94 : 0.48 - d * 0.28;
        return pick(FOAM, lit, x, y, 0.38);
      });
    }

    // 4. Flying burst droplets & sparkling spray pearls scattering outward from crest
    for (const dr of drops) {
      const life = (p * dr.spd + dr.phase) % 1;
      const u = clamp(dr.uBase + life * 0.10, 0.12, 0.97);
      const idx = Math.floor(u * (SPINE_N - 1));
      const dist = spR[idx] + 2.5 + life * dr.drift * 1.25;
      const dx = spX[idx] + spNx[idx] * dist * dr.side + Math.cos(phase + idx * 0.3) * 1.8 + bobX;
      const dy = spY[idx] + spNy[idx] * dist * dr.side + life * life * 5 + bobY;
      const r = dr.rad * Math.sin(life * Math.PI) * 1.25 + 0.75;
      if (r < 1.05) continue;
      disk(dx, dy, r, (x, y, d) => (d < 0.55 ? WATER[9] : pick(FOAM, 0.85 - d * 0.55, x, y, 0.3)));
    }

    // 5. Selective marine outline (firm dark navy on shadow belly, mid blue on flanks, airy cerulean along bright foam)
    for (let y = 12; y < N - 12; y++) {
      const row = y * N;
      for (let x = 12; x < N - 12; x++) {
        const i = row + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          const nb = out[i - 1] || out[i + 1] || out[i - N] || out[i + N];
          const b = (nb >>> 16) & 255;
          out[i] = b > 235 && y < 96 ? OUT_L : y > 96 || x < 44 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return azure_tide_crescent_fx_hi;
},
function(){
const wooden_kubb_king_play_hi = (() => {
  // 木の王様を倒す北欧クッブ遊び　12fps・36コマ
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const dyn = new Uint32Array(N * N);
  const dynOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.52) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }
  function put(buf, occ, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    const i = y * N + x; buf[i] = c; occ[i] = 1;
  }
  function fillPoly(buf, occ, pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(8, Math.floor(y0)); y1 = Math.min(N - 9, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i])), x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function fillOval(buf, occ, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function drawLine(buf, occ, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(buf, occ, x, y, c);
      else fillOval(buf, occ, x, y, w * 0.5, w * 0.5, c);
    }
  }
  function outlineBuf(buf, occ, dark, mid, light, splitY) {
    const snap = new Uint32Array(buf);
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          snap[i] = y > splitY ? dark : y < 52 ? light : mid;
        }
      }
    }
    buf.set(snap);
  }

  // Rich tactile Nordic wood, moss lawn, soil, royal crimson collar & warm gold crown ramps
  const OUT_D = hex("#22161f");
  const OUT_M = hex("#453022");
  const OUT_L = hex("#7a552a");
  const BIRCH = ramp("#664c32", "#876743", "#a98558", "#c8a472", "#e0c28e", "#f2dcb0", "#faf0cf", "#fff9e5");
  const BATON = ramp("#4a2915", "#703f20", "#9c5e2e", "#c78547", "#e3ad68", "#f7d594", "#ffefc2");
  const RED = ramp("#52151f", "#7d1f2b", "#ad2e36", "#d94645", "#f57667");
  const GOLD = ramp("#6e4314", "#9e661c", "#cf9127", "#f2bc3f", "#ffe073", "#fff5be");
  const GRASS = ramp("#1d3b1e", "#2b5927", "#3f7a32", "#599c3c", "#7aba4c", "#a3d665", "#cce88c");
  const SOIL = ramp("#2b1c15", "#40291c", "#593b25", "#755033", "#946a46");

  // Helper to draw a textured 3D birch block with end-grain rings, vertical wood grain & chamfered bevel
  function drawBlock(buf, occ, cx, botY, hw, depth, h, isKing, rotDeg) {
    const rad = rotDeg * Math.PI / 180;
    const cs = Math.cos(rad), sn = Math.sin(rad);
    const xf = (lx, ly) => [cx + lx * cs - (ly - botY) * sn, botY + lx * sn + (ly - botY) * cs];

    const topY = botY - h;
    // Front face (bright pale birch)
    const fPts = [xf(-hw, topY), xf(hw * 0.25, topY + depth), xf(hw * 0.25, botY + depth), xf(-hw, botY)];
    fillPoly(buf, occ, fPts, (x, y) => {
      // Transform back to local block coords for crisp wood grain
      const rx = (x - cx) * cs + (y - botY) * sn;
      const ry = -(x - cx) * sn + (y - botY) * cs + botY;
      const u = (rx + hw) / (hw * 1.25);
      const grain = Math.sin(rx * 0.72 + Math.sin(ry * 0.08) * 1.5) * 0.09 + (hash2(Math.floor(rx / 2), Math.floor(ry / 4)) - 0.5) * 0.06;
      const knot = Math.exp(-((rx + 4) * (rx + 4) + (ry - (botY - h * 0.38)) * (ry - (botY - h * 0.38))) / 18) * 0.22;
      let v = 0.72 - u * 0.14 + grain - knot;
      if (ry > botY - 5) v -= 0.18; // AO near grass
      if (isKing && ry < topY + 26 && ry > topY + 13) {
        return pick(RED, 0.74 - u * 0.25 + grain * 0.6, x, y);
      }
      return pick(BIRCH, v, x, y);
    });

    // Right shaded side face
    const rPts = [xf(hw * 0.25, topY + depth), xf(hw, topY), xf(hw, botY - depth * 0.15), xf(hw * 0.25, botY + depth)];
    fillPoly(buf, occ, rPts, (x, y) => {
      const rx = (x - cx) * cs + (y - botY) * sn;
      const ry = -(x - cx) * sn + (y - botY) * cs + botY;
      const grain = Math.sin(rx * 0.8 + Math.cos(ry * 0.09) * 1.2) * 0.08 + (hash2(x, y) - 0.5) * 0.06;
      let v = 0.42 - (rx / hw) * 0.12 + grain;
      if (ry > botY - 5) v -= 0.16;
      if (isKing && ry < topY + 26 && ry > topY + 13) {
        return pick(RED, 0.42 + grain * 0.6, x, y);
      }
      return pick(BIRCH, v, x, y);
    });

    // Subtle crisp vertical edge catchlight along front corner ridge
    const cTop = xf(hw * 0.25, topY + depth);
    const cBot = xf(hw * 0.25, botY + depth);
    drawLine(buf, occ, cTop[0], cTop[1], cBot[0], cBot[1], isKing ? BIRCH[6] : BIRCH[7], 1);

    // Top cut face showing growth rings
    const tPts = [xf(-hw, topY), xf(-hw * 0.18, topY - depth), xf(hw, topY), xf(hw * 0.25, topY + depth)];
    fillPoly(buf, occ, tPts, (x, y) => {
      const rx = (x - cx) * cs + (y - botY) * sn;
      const ry = -(x - cx) * sn + (y - botY) * cs + botY;
      const d = Math.hypot(rx * 0.9, (ry - topY) * 2.1);
      const ring = Math.sin(d * 1.15) * 0.10;
      const speck = (hash2(x, y) - 0.5) * 0.08;
      if (isKing) return pick(GOLD, 0.72 + ring + speck, x, y);
      return pick(BIRCH, 0.84 + ring + speck, x, y);
    });

    // If King: ornate carved notched wooden crown battlements & gold trim collar
    if (isKing) {
      const bandTop = xf(-hw - 1, topY + 13), bandR = xf(hw + 1, topY + 13);
      drawLine(buf, occ, bandTop[0], bandTop[1] + 2, xf(hw * 0.25, topY + depth + 13)[0], xf(hw * 0.25, topY + depth + 13)[1] + 2, GOLD[4], 2);
      drawLine(buf, occ, xf(hw * 0.25, topY + depth + 13)[0], xf(hw * 0.25, topY + depth + 13)[1] + 2, bandR[0], bandR[1] + 2, GOLD[2], 2);
      // Four carved crown peaks around rim
      const peaks = [
        [[-hw, topY], [-hw * 0.55, topY - 14], [-hw * 0.12, topY - 2], [hw * 0.25, topY + depth]],
        [[hw * 0.25, topY + depth], [hw * 0.62, topY - 12], [hw, topY], [hw * 0.82, topY + 10]]
      ];
      fillPoly(buf, occ, [xf(-hw, topY + 13), xf(-hw, topY - 1), xf(-hw * 0.66, topY - 16), xf(-hw * 0.30, topY - 3), xf(-hw * 0.05, topY - 14), xf(hw * 0.25, topY + depth - 1), xf(hw * 0.25, topY + depth + 13)], (x, y) => {
        const ry = -(x - cx) * sn + (y - botY) * cs + botY;
        const g = (hash2(x, y) - 0.5) * 0.08;
        return pick(GOLD, 0.82 - (ry - topY) * 0.02 + g, x, y);
      });
      fillPoly(buf, occ, [xf(hw * 0.25, topY + depth + 13), xf(hw * 0.25, topY + depth - 1), xf(hw * 0.56, topY - 14), xf(hw * 0.78, topY - 3), xf(hw, topY - 12), xf(hw, topY + 13)], (x, y) => {
        const ry = -(x - cx) * sn + (y - botY) * cs + botY;
        return pick(GOLD, 0.54 - (ry - topY) * 0.018 + (hash2(x, y) - 0.5) * 0.08, x, y);
      });
      // Crimson jeweled stud on front crown band
      const gem = xf(-hw * 0.38, topY + 19);
      fillOval(buf, occ, gem[0], gem[1], 3.2, 3.2, RED[3]);
      put(buf, occ, gem[0] - 1, gem[1] - 1, GOLD[5]);
      // Side trim peaks
      void peaks;
    }
  }

  // Build static mossy Nordic lawn island with layered soil wall, pebble specks & side kubb blocks
  // Earthy soil skirt
  fillOval(base, baseOcc, 82, 128, 57, 20, (x, y) => {
    const g = (hash2(x, y) - 0.5) * 0.14;
    const strata = Math.sin(y * 0.6 + x * 0.08) * 0.08;
    const d = Math.hypot((x - 82) / 57, (y - 128) / 20);
    return pick(SOIL, 0.58 - d * 0.22 - (y - 122) * 0.02 + strata + g, x, y);
  });
  // Tiny embedded stones in soil rim
  for (const [sx, sy] of [[42, 134], [64, 141], [96, 142], [119, 136], [80, 143]]) {
    fillOval(base, baseOcc, sx, sy, 3.5, 2, (x, y) => y < sy ? BIRCH[4] : SOIL[1]);
  }
  // Lush overhanging grass carpet
  fillOval(base, baseOcc, 82, 118, 59, 21, (x, y) => {
    const dx = (x - 82) / 59, dy = (y - 118) / 21;
    const blade = hash2(Math.floor(x / 2), Math.floor(y / 3));
    let v = 0.64 - dx * 0.12 - dy * 0.20 + (blade - 0.5) * 0.22;
    // Soft ambient occlusion cast shadows beneath the three wooden blocks
    const dL = Math.hypot((x - 43) / 14, (y - 115) / 7);
    const dR = Math.hypot((x - 121) / 14, (y - 115) / 7);
    const dC = Math.hypot((x - 82) / 18, (y - 118) / 9);
    if (dL < 1.05 || dR < 1.05 || dC < 1.05) v -= 0.30;
    return pick(GRASS, v, x, y, 0.65);
  });
  // Tufted grass blades around perimeter edge
  for (let gx = 28; gx <= 136; gx += 6) {
    const gh = 3 + Math.floor(hash2(gx, 9) * 5);
    const edgeY = 126 + Math.sqrt(Math.max(0, 1 - ((gx - 82) / 59) ** 2)) * 12;
    drawLine(base, baseOcc, gx, edgeY - 2, gx + (gx < 82 ? -2 : 2), edgeY + gh - 3, GRASS[2], 1);
    drawLine(base, baseOcc, gx + 1, edgeY - 3, gx + 2, edgeY + gh - 5, GRASS[4], 1);
  }
  // Tiny sunlit lawn daisies/clover specks
  for (const [fx, fy] of [[56, 126], [108, 128], [67, 132], [93, 125]]) {
    put(base, baseOcc, fx, fy, GRASS[6]);
    put(base, baseOcc, fx + 1, fy, BIRCH[7]);
  }

  // Left & right shorter static birch Kubb blocks
  drawBlock(base, baseOcc, 44, 114, 13, 5, 42, false, -1);
  drawBlock(base, baseOcc, 120, 114, 13, 5, 42, false, 1);
  outlineBuf(base, baseOcc, OUT_D, OUT_M, OUT_L, 126);

  const STATIC_SNAP = new Uint32Array(base);
  const STATIC_OCC = new Uint8Array(baseOcc);

  // Turned wooden throwing baton helper (spins around its center)
  function drawBaton(cx, cy, len, rad, ang) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const hl = len * 0.5;
    for (let u = -hl; u <= hl; u += 0.7) {
      // Taper slightly at rounded chamfered tips
      const endT = Math.abs(u) / hl;
      const rr = endT > 0.85 ? rad * Math.sqrt(Math.max(0.05, 1 - ((endT - 0.85) / 0.15) ** 2)) : rad;
      for (let v = -rr; v <= rr; v += 0.7) {
        const x = Math.round(cx + u * cs - v * sn);
        const y = Math.round(cy + u * sn + v * cs);
        const shade = 0.62 - (v / rad) * 0.42 + Math.sin(u * 0.45) * 0.08 + (hash2(x, y) - 0.5) * 0.07;
        // Dark red painted grip stripe near baton ends
        const isStripe = Math.abs(Math.abs(u) - hl * 0.58) < 2.2;
        put(dyn, dynOcc, x, y, isStripe ? pick(RED, shade, x, y) : pick(BATON, shade, x, y));
      }
    }
    // End-grain center spot on leading tip
    const tx = Math.round(cx + hl * cs * 0.92), ty = Math.round(cy + hl * sn * 0.92);
    put(dyn, dynOcc, tx, ty, BIRCH[7]);
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    // King sways/rocks gently right after baton taps it at p ~ 0.35
    const hitEnv = p > 0.25 ? Math.exp(-(p - 0.25) * 6.5) * Math.sin((p - 0.25) * Math.PI * 6) : 0;
    const kingTilt = hitEnv * 9.5;

    // Baton arcs smoothly from lower-left foreground up toward the King, bounces slightly & loops cleanly
    const bx = 26 + Math.sin(p * Math.PI) * 52 + (p > 0.5 ? (p - 0.5) * 6 : 0);
    const by = 84 - Math.sin(p * Math.PI) * 34 + Math.cos(p * Math.PI * 2) * 4;
    const bAng = p * Math.PI * 4 - 0.55;

    out.set(STATIC_SNAP);
    dyn.fill(0);
    dynOcc.fill(0);

    // 1. Tall central King block (drawn on dynamic layer so it rocks smoothly with crisp outline)
    drawBlock(dyn, dynOcc, 82, 118, 17, 6.5, 80, true, kingTilt);

    // 2. Impact sparks/wood-chip dust popping near King's upper edge around bounce phase
    if (p > 0.24 && p < 0.52) {
      const k = (p - 0.24) / 0.28;
      const spread = 6 + k * 22;
      for (let i = 0; i < 6; i++) {
        const a = -2.4 + i * 0.65;
        const sx = 72 + Math.cos(a) * spread;
        const sy = 56 + Math.sin(a) * spread * 0.7 + k * k * 8;
        if (k < 0.85) {
          fillOval(dyn, dynOcc, sx, sy, 2.2 - k * 1.4, 2.2 - k * 1.4, i % 2 === 0 ? GOLD[5] : BIRCH[7]);
        }
      }
      // Subtle impact speed arcs
      if (k < 0.55) {
        drawLine(dyn, dynOcc, 58 - k * 8, 42 - k * 4, 65 - k * 8, 47 - k * 4, GOLD[5], 1.5);
        drawLine(dyn, dynOcc, 55 - k * 8, 52, 63 - k * 8, 53, BIRCH[7], 1.5);
      }
    }

    // 3. Flying spinning baton
    drawBaton(bx, by, 44, 6.2, bAng);

    // Outline dynamic layer (King + baton) so they pop cleanly over background blocks
    outlineBuf(dyn, dynOcc, OUT_D, OUT_M, OUT_L, 112);

    // Composite dynamic sprites over static lawn/kubbs
    for (let i = 0; i < N * N; i++) {
      if (dyn[i]) out[i] = dyn[i];
    }

    // Tiny front grass blades overlapping base of King so it sits grounded in the lawn
    for (let gx = 68; gx <= 96; gx += 5) {
      const gh = 3 + (gx % 3);
      for (let j = 0; j < gh; j++) {
        out[(119 + j - Math.floor(gh * 0.5)) * N + gx] = j < 2 ? GRASS[5] : GRASS[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_kubb_king_play_hi;
},
function(){
const hospital_wristband_hi = (() => {
  // バーコード柄の入院リストバンド　12fps・32コマ
  const N = 164;
  const PERIOD = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.5) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }

  // Clean medical vinyl white, soft cool inner shadow, sky-blue snap clasp, charcoal barcode bars (zero letters!)
  const OUT_D = hex("#1f263b");
  const OUT_M = hex("#455b7a");
  const OUT_L = hex("#7a95b8");
  const BAND = ramp("#5f748f", "#7f94b0", "#a2b5ce", "#c3d2e6", "#dbe6f5", "#ecf3fc", "#f6faff", "#ffffff");
  const INNER = ramp("#4a5f7a", "#687f9c", "#8aa2bf", "#aec2db", "#cddbef");
  const CLASP = ramp("#0e3261", "#184f91", "#2570bd", "#3a94e0", "#6bbcf5", "#a8e0ff", "#e0f6ff");
  const BAR = ramp("#0f1526", "#1d273d", "#33425e");
  const SHEEN = hex("#ffffff");

  // Barcode stripe pattern (strictly stripes, zero letters)
  const barcode = [
    1,1,0,1,0,0,1,1,1,0,1,0,1,1,0,0,1,0,1,1,0,1,1,1,0,1,0,0,1,0,1,1,0,1,0,1,1,1,0,0,1,1
  ];

  // 3D ring projection helper using yaw/pitch tilt
  const R = 59;
  const H = 20; // half-band height (40px tall vinyl strap)

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ph = p * Math.PI * 2;
    const roll = -0.34 + Math.sin(ph) * 0.08; // iconic diagonal tilt matching 16bit
    const tilt = 0.48 + Math.cos(ph) * 0.06;
    const sheenU = -1.2 + ((p * 2.8) % 2.8); // sweeping sterile light band along front vinyl

    out.fill(0);
    occ.fill(0);
    const zbuf = new Float32Array(N * N);
    zbuf.fill(-999);

    const cr = Math.cos(roll), sr = Math.sin(roll);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const cx = 82, cy = 83;

    // Sample parametric cylindrical band densely for crisp hole-free 3D vinyl loop
    const STEPS = 300;
    const VSTEPS = 88;
    for (let i = 0; i < STEPS; i++) {
      const a = (i / STEPS) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Clasp sits on lower-left front edge around angle 2.55..3.08
      const claspDelta = Math.abs(Math.atan2(Math.sin(a - 2.84), Math.cos(a - 2.84)));
      const isClasp = claspDelta < 0.25;
      const isBarcodeZone = a > 0.16 && a < 1.98;
      const rr = isClasp ? R + 3.2 : R + Math.sin(a * 2) * 1.4; // subtle natural flexible strap ovalness

      for (let j = 0; j <= VSTEPS; j++) {
        const vn = (j / VSTEPS) * 2 - 1; // -1 top edge .. +1 bottom edge
        const y0 = vn * (isClasp ? H * 1.08 : H);
        const x0 = ca * rr;
        const z0 = sa * rr;

        // Apply pitch (tilt around X) then roll (around Z)
        const y1 = y0 * ct - z0 * st;
        const z1 = y0 * st + z0 * ct;
        const sx = Math.round(cx + x0 * cr - y1 * sr);
        const sy = Math.round(cy + x0 * sr + y1 * cr);
        if (sx < 10 || sy < 10 || sx > N - 11 || sy > N - 11) continue;

        const idx = sy * N + sx;
        if (z1 < zbuf[idx]) continue;
        zbuf[idx] = z1;
        occ[idx] = 1;

        const isOuter = sa * ct >= -0.05; // outward facing vs inner visible surface
        const grain = (hash2(sx, sy) - 0.5) * 0.03;

        if (isClasp) {
          // Molded glossy sky-blue hospital snap clip with center button & seam groove
          const lit = 0.52 - vn * 0.24 + (ca * -0.3) + (sa * 0.25);
          if (Math.abs(vn) > 0.86) {
            out[idx] = pick(CLASP, lit - 0.22, sx, sy);
          } else if (claspDelta < 0.10 && Math.abs(vn) < 0.38) {
            // Recessed round snap dome button
            const dBtn = Math.hypot(claspDelta / 0.10, vn / 0.38);
            if (dBtn > 0.82 && dBtn < 1.0) out[idx] = CLASP[0];
            else out[idx] = pick(CLASP, 0.72 - dBtn * 0.32 + (vn < -0.1 ? 0.2 : 0), sx, sy);
          } else if (Math.abs(claspDelta - 0.18) < 0.025) {
            out[idx] = CLASP[1]; // hinge seam ridge
          } else {
            // Soft diagonal plastic specular
            const spec = (vn < -0.25 && vn > -0.62) ? 0.24 : 0;
            out[idx] = pick(CLASP, lit + spec, sx, sy);
          }
          continue;
        }

        // Soft vinyl seam ribbing along top & bottom edges of band
        const isEdgeSeam = Math.abs(vn) > 0.88;
        const isInnerRim = Math.abs(vn) > 0.72 && Math.abs(vn) <= 0.88;
        if (!isOuter) {
          // Shaded cool blue-grey interior surface visible through the loop
          let v = 0.35 + (ca * -0.28) - vn * 0.22 + grain;
          if (isEdgeSeam) v += 0.16;
          // Faint blue trim line along upper inner rim
          out[idx] = pick(INNER, v, sx, sy);
          continue;
        }

        // Outer glossy pure-white band face
        let v = 0.74 - vn * 0.16 - ca * 0.16 + sa * 0.12 + grain;
        if (isEdgeSeam) v += 0.14;
        else if (isInnerRim && vn > 0) v -= 0.14;

        // Subtle pale-blue medical trim border lines along top & bottom edges
        const isTrim = Math.abs(Math.abs(vn) - 0.78) < 0.05;
        if (isTrim) {
          out[idx] = pick(CLASP, 0.68 - ca * 0.18, sx, sy);
          continue;
        }

        // Crisp curved barcode vertical stripes across front-right panel (strictly stripes, zero letters)
        if (isBarcodeZone && Math.abs(vn) < 0.48) {
          const bU = (a - 0.16) / (1.98 - 0.16);
          const bIdx = Math.min(barcode.length - 1, Math.floor(bU * barcode.length));
          // Pale quiet zone margins before & after barcode
          if (barcode[bIdx] === 1 && Math.abs(vn) < 0.40) {
            out[idx] = pick(BAR, 0.25 + (vn < -0.15 ? 0.25 : 0) + (ca > 0.2 ? 0.12 : 0), sx, sy, 0.2);
            continue;
          }
          // Subtle white laminated label pad behind barcode
          if (bU > 0.0 && bU < 1.0 && Math.abs(vn) < 0.46) v = Math.min(0.99, v + 0.12);
        }

        // Sweeping sterile glossy specular band sliding smoothly around outer vinyl loop
        const bandDist = Math.abs((a - 1.1) - sheenU);
        if (bandDist < 0.22 && sa > -0.1) {
          const gloss = 1 - bandDist / 0.22;
          out[idx] = gloss > 0.55 ? SHEEN : pick(BAND, v + 0.28 * gloss, sx, sy, 0.35);
          continue;
        }
        // Secondary thinner plastic glint
        if (bandDist > 0.28 && bandDist < 0.35 && sa > 0.1) {
          out[idx] = SHEEN;
          continue;
        }

        out[idx] = pick(BAND, v, sx, sy, 0.45);
      }
    }

    // Selective medical slate/navy outline (softer along bright upper edge, darker on lower underside)
    const snap = new Uint32Array(out);
    for (let y = 9; y < N - 9; y++) {
      for (let x = 9; x < N - 9; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          snap[i] = y > 96 ? OUT_D : y < 56 ? OUT_L : OUT_M;
        }
      }
    }
    // Crisp firm bottom thickening on lower arc
    for (let y = 90; y < N - 9; y++) {
      for (let x = 9; x < N - 9; x++) {
        const i = y * N + x;
        if (!snap[i] && occ[i - N] && !occ[i + N]) snap[i] = OUT_D;
      }
    }
    out.set(snap);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hospital_wristband_hi;
},
function(){
const street_shoe_scraper_iron_hi = (() => {
  // 玄関脇の古い鉄製泥落とし器　12fps・36コマ
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.55) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }
  function put(buf, occ, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    const i = y * N + x; buf[i] = c; occ[i] = 1;
  }
  function fillRect(buf, occ, x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function fillDisk(buf, occ, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function drawLine(buf, occ, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      fillDisk(buf, occ, x, y, w * 0.5, w * 0.5, c);
    }
  }
  function outline(buf, occ, dark, mid, light, splitY) {
    const snap = new Uint32Array(buf);
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          snap[i] = y > splitY ? dark : y < 52 ? light : mid;
        }
      }
    }
    buf.set(snap);
  }

  // Aged granite plinth, mossy corner tufts, wrought charcoal-blue iron scrollwork, warm rust & brass bolts, bright sand grit
  const OUT_D = hex("#181520");
  const OUT_M = hex("#2e3040");
  const OUT_L = hex("#52576e");
  const STONE = ramp("#313442", "#474b5c", "#62677a", "#7f8599", "#9da3b8", "#bcc2d4", "#d9deed", "#edf0f7");
  const IRON = ramp("#141521", "#222436", "#33374f", "#484e6b", "#626b8c", "#818cb0", "#a6b2d4", "#d1dcf5");
  const RUST = ramp("#4a2217", "#733720", "#9e532b", "#c4753d");
  const BRASS = ramp("#593d18", "#8f6422", "#c79434", "#f0c859", "#fff0a6");
  const MOSS = ramp("#274023", "#3e6632", "#5d8c43", "#88b55d");
  const SAND = ramp("#664424", "#916332", "#bd8a48", "#e3b76b", "#f7dc99", "#fff3cc");

  // 1. Heavy chiseled granite stone base plinth (beveled top tray + dark front face + weathered chips & speckles)
  // Top deck surface
  fillRect(base, baseOcc, 20, 96, 124, 15, (x, y) => {
    const sp = hash2(x, y);
    const mott = hash2(Math.floor(x / 5), Math.floor(y / 3));
    let v = 0.72 - (y - 96) * 0.016 + (mott - 0.5) * 0.14 + (sp - 0.5) * 0.12;
    if (x > 134 || y > 107) v -= 0.16;
    if (y < 99) v += 0.14; // bright front-top bevel edge
    if (sp > 0.96) return STONE[7];
    if (sp < 0.03) return STONE[1];
    return pick(STONE, v, x, y);
  });
  // Shallow mud-catching recess basin inside stone top
  fillRect(base, baseOcc, 36, 99, 92, 10, (x, y) => {
    const sp = (hash2(x, y) - 0.5) * 0.14;
    let v = 0.28 + (y - 99) * 0.025 + sp;
    if (y < 102) v -= 0.12;
    return pick(STONE, v, x, y);
  });
  // Settled sandy soil pile inside recess basin
  for (let x = 40; x <= 124; x++) {
    const h = 3.0 + Math.sin((x - 40) * 0.09) * 1.3 + Math.cos((x - 60) * 0.22) * 0.8;
    for (let y = Math.round(109 - h); y <= 108; y++) {
      put(base, baseOcc, x, y, pick(SAND, 0.32 + (109 - y) * 0.13 + (hash2(x, y) - 0.5) * 0.22, x, y));
    }
  }
  // Vertical front slab face of granite plinth
  fillRect(base, baseOcc, 20, 111, 124, 27, (x, y) => {
    const sp = hash2(x, y);
    const chip = hash2(Math.floor(x / 6), Math.floor(y / 4));
    let v = 0.48 - (y - 111) * 0.011 - (x - 22) * 0.001 + (chip - 0.5) * 0.14 + (sp - 0.5) * 0.12;
    // Bevel catchlight lip along top edge
    if (y < 113) v += 0.24;
    if (y > 134) v -= 0.18;
    // Subtle carved hairline crack
    if (Math.abs(x - 108 - (y - 116) * 0.25) < 0.7 && y > 114 && y < 130) return STONE[1];
    if (Math.abs(x - 49 + (y - 122) * 0.2) < 0.6 && y > 121 && y < 134) return STONE[1];
    // Scattered subtle moss creeping on lower corners
    if ((x < 36 || x > 128) && y > 129 && chip > 0.58) {
      return pick(MOSS, 0.45 + (sp - 0.5) * 0.35, x, y);
    }
    return pick(STONE, v, x, y);
  });
  // Top highlight corner specks
  for (const [cx, cy] of [[22, 98], [26, 98], [138, 100]]) put(base, baseOcc, cx, cy, STONE[7]);

  // 2. Ornate scrolled wrought-iron side uprights (symmetric left & right S-scroll finials)
  function drawScrollCheek(side) {
    const bx = 82 + side * 42; // 40 left, 124 right
    // Heavy mounting foot flange seated in granite
    fillRect(base, baseOcc, bx - 10, 96, 20, 7, (x, y) => pick(IRON, 0.35 + (y < 99 ? 0.28 : -0.1), x, y));
    // Brass anchor bolt heads on mounting foot
    for (const dx of [-6, 6]) {
      fillDisk(base, baseOcc, bx + dx, 98, 2.2, 1.8, (x, y) => x < bx + dx ? BRASS[4] : BRASS[1]);
    }
    // Thick vertical forged upright pillar
    fillRect(base, baseOcc, bx - 6, 48, 12, 50, (x, y) => {
      const u = (x - (bx - 6)) / 12;
      const hammer = (hash2(Math.floor(x / 2), Math.floor(y / 3)) - 0.5) * 0.14;
      let v = 0.25 + 0.52 * Math.sin(u * Math.PI) + hammer;
      if (u < 0.25 && side < 0) v += 0.14;
      if (y > 88) v -= 0.16;
      const isRust = hash2(x, Math.floor(y / 2)) > 0.90 && y > 78;
      return isRust ? pick(RUST, v, x, y) : pick(IRON, v, x, y);
    });
    // Flared spiral scroll crest curving gracefully outward at top
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const ang = -Math.PI * 0.55 + u * Math.PI * 2.05;
      const rr = 12.5 * (1 - u * 0.72);
      const sx = bx + side * 3 + Math.cos(ang) * rr * side;
      const sy = 43 + Math.sin(ang) * rr;
      const w = 5.0 - u * 2.4;
      fillDisk(base, baseOcc, sx, sy, w, w, (x, y) => {
        const d = Math.hypot(x - sx, y - sy) / w;
        const v = 0.76 - d * 0.45 - (y - sy) / (w * 2) * 0.25;
        return pick(IRON, v, x, y);
      });
    }
    // Small curled lower buttress bracket on outer side
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const sx = bx + side * (4 + Math.sin(u * Math.PI * 0.85) * 11);
      const sy = 76 + u * 21;
      fillDisk(base, baseOcc, sx, sy, 3.2 - u * 0.5, 3.2 - u * 0.5, (x, y) => {
        return pick(IRON, 0.62 - (y - sy) * 0.12 - (x - sx) * side * 0.08, x, y);
      });
    }
    // Brass rivet caps near blade mounting slots
    for (const ry of [58, 72]) {
      fillDisk(base, baseOcc, bx, ry, 2.5, 2.5, (x, y) => pick(BRASS, 0.72 - (y - ry) * 0.16, x, y));
      put(base, baseOcc, bx - 1, ry - 1, BRASS[4]);
    }
    // Forged highlight streak along inner face
    drawLine(base, baseOcc, bx - 3, 46, bx - 3, 92, IRON[5], 1);
  }
  drawScrollCheek(-1);
  drawScrollCheek(1);

  // 3. Heavy central forged iron mud-scraping blade spanning between scroll cheeks
  fillRect(base, baseOcc, 40, 55, 84, 22, (x, y) => {
    const hammer = (hash2(Math.floor(x / 3), Math.floor(y / 2)) - 0.5) * 0.12;
    const ny = (y - 55) / 22;
    let v;
    if (ny < 0.20) {
      // Sharp honed steel top scraping edge catching sky sheen!
      v = 0.88 - ny * 0.8 + hammer * 0.6;
    } else if (ny < 0.45) {
      v = 0.56 - (ny - 0.20) * 0.8 + hammer;
    } else if (ny < 0.75) {
      v = 0.28 + Math.sin(x * 0.06) * 0.08 + hammer;
    } else {
      v = 0.16 + hammer * 0.6;
    }
    // Subtle aged bronze/rust specks tucked along blade corners
    if ((x < 46 || x > 118) && ny > 0.55 && hash2(x, y) > 0.74) {
      return pick(RUST, 0.45 + hammer, x, y);
    }
    // Metallic wear marks from scraped boots across the center top lip
    if (x > 54 && x < 110 && ny < 0.26 && hash2(Math.floor(x / 2), y) > 0.6) v += 0.18;
    return pick(IRON, v, x, y);
  });
  // Top crisp steel highlight edge & beveled bottom rim
  drawLine(base, baseOcc, 42, 56, 122, 56, IRON[7], 1);
  drawLine(base, baseOcc, 42, 58, 122, 58, IRON[5], 1);
  drawLine(base, baseOcc, 42, 76, 122, 76, IRON[0], 1);

  // Secondary lower stabilizer rail rod
  fillRect(base, baseOcc, 40, 82, 84, 7, (x, y) => {
    const ny = (y - 82) / 7;
    return pick(IRON, 0.68 - Math.abs(ny - 0.3) * 0.9 + (hash2(x, y) - 0.5) * 0.1, x, y);
  });
  drawLine(base, baseOcc, 42, 83, 122, 83, IRON[5], 1);

  // Ground shadow tucked cleanly along outer base edge
  fillRect(base, baseOcc, 18, 138, 128, 3, (x, y) => x < 24 || x > 140 ? STONE[1] : STONE[0]);

  outline(base, baseOcc, OUT_D, OUT_M, OUT_L, 122);
  const STATIC_SNAP = new Uint32Array(base);

  // Animated falling sand/grit particles briskly brushing off the honed blade edge
  const grains = [];
  for (let i = 0; i < 28; i++) {
    grains.push({
      xBase: 40 + (i * 29) % 86,
      phase: (i * 0.173) % 1,
      spd: 1 + (i % 3),
      vx: (i % 2 === 0 ? -1 : 1) * (1.5 + (i % 4) * 1.2),
      sz: i % 5 === 0 ? 2 : 1,
      bright: i % 3
    });
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    out.set(STATIC_SNAP);

    // Subtle crisp metallic sweep glint glinting along top honed scraping blade
    const glintX = 38 + ((p * 2) % 1) * 90;
    for (let dx = -6; dx <= 6; dx++) {
      const gx = Math.round(glintX + dx);
      if (gx >= 36 && gx <= 128 && Math.abs(dx) < 5) {
        out[56 * N + gx] = hex("#ffffff");
        if (Math.abs(dx) < 3) out[57 * N + gx] = IRON[7];
      }
    }

    // Falling golden-brown sand & grit flecks tumbling gracefully from blade lip down onto granite tray
    for (const g of grains) {
      const life = (p * g.spd + g.phase) % 1;
      const x = Math.round(g.xBase + g.vx * life + Math.sin(life * 8 + g.phase * 12) * 1.2);
      const y = Math.round(54 + life * life * 55);
      if (y < 52 || y > 109 || x < 34 || x > 130) continue;
      // Avoid occluding top solid blade lip early so particles appear neatly in front of edge
      const col = life < 0.25 ? SAND[5] : g.bright === 0 ? SAND[4] : g.bright === 1 ? SAND[3] : SAND[2];
      out[y * N + x] = col;
      if (g.sz === 2 && x + 1 < 131 && y + 1 < 110) {
        out[y * N + x + 1] = SAND[3];
        out[(y + 1) * N + x] = SAND[1];
      }
    }

    // Tiny dust puff sparkle leaping right as grains hit the tray pile
    for (let k = 0; k < 5; k++) {
      const life = (p * 3 + k * 0.21) % 1;
      if (life < 0.45) {
        const px = 46 + k * 18 + Math.round(Math.sin(life * 10 + k) * 4);
        const py = 107 - Math.round(Math.sin(life / 0.45 * Math.PI) * 5);
        out[py * N + px] = life < 0.22 ? SAND[5] : SAND[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_shoe_scraper_iron_hi;
},
function(){
const iced_coffee_jelly_cream_hi = (() => {
  // 珈琲ゼリーと生クリームの杯　12fps・32コマ
  const N = 164;
  const PERIOD = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const dyn = new Uint32Array(N * N);
  const dynOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.52) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }
  function put(buf, occ, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10 || !c) return;
    const i = y * N + x; buf[i] = c; occ[i] = 1;
  }
  function fillDisk(buf, occ, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function fillPoly(buf, occ, pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(9, Math.floor(y0)); y1 = Math.min(N - 10, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(9, Math.ceil(xs[i])), x1 = Math.min(N - 10, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function outline(buf, occ, dark, mid, light, splitY) {
    const snap = new Uint32Array(buf);
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          snap[i] = y > splitY ? dark : y < 52 ? light : mid;
        }
      }
    }
    buf.set(snap);
  }

  // Clear ice-blue goblet glass, deep dark glossy espresso cubes with warm honey-amber rim light, fluffy whipped cream & coffee bean
  const OUT_D = hex("#1f1520");
  const OUT_M = hex("#3e4c63");
  const OUT_L = hex("#6b7f9c");
  const GLASS = ramp("#2e4661", "#48698c", "#6c93b8", "#97bddb", "#c4e0f5", "#e6f5ff", "#ffffff");
  const JELLY = ramp("#0f070a", "#1c0d10", "#301616", "#4d231b", "#733722", "#9e542f", "#c97d42", "#ebb068", "#ffe4ab");
  const CREAM = ramp("#8f8696", "#b3abba", "#cfc9d4", "#e6e2e8", "#f4f2f7", "#fbfafd", "#ffffff");
  const BEAN = ramp("#1f0f0f", "#381c19", "#5c2e22", "#874a31", "#bd764a");

  // Compute glass goblet silhouette width by y
  function bowlHalfW(y) {
    if (y < 52 || y > 118) return 0;
    const t = (y - 52) / 66;
    if (t < 0.25) return 38 + Math.sin(t / 0.25 * Math.PI * 0.5) * 4;
    const u = (t - 0.25) / 0.75;
    return 42 * Math.sqrt(Math.max(0.02, 1 - u * u * 0.86));
  }

  // 1. Static stemmed clear glass goblet pedestal & foot
  // Wide circular base foot with refraction rim
  fillDisk(base, baseOcc, 82, 141, 31, 9, (x, y) => {
    const dx = (x - 82) / 31, dy = (y - 141) / 9;
    const d = Math.hypot(dx, dy);
    let v = 0.52 - dx * 0.28 - dy * 0.25;
    if (d > 0.78 && dy > 0) v = 0.20;
    if (d > 0.62 && d < 0.82 && dy < 0.1) v = 0.88;
    if (Math.abs(dx + 0.35) < 0.14 && dy < 0) v = 0.96;
    return pick(GLASS, v, x, y);
  });
  fillDisk(base, baseOcc, 82, 138, 28, 7, (x, y) => {
    const dx = (x - 82) / 28, dy = (y - 138) / 7;
    let v = 0.66 - dx * 0.20 - dy * 0.22;
    if (Math.hypot(dx, dy) < 0.38) v = 0.36;
    if (dx < -0.25 && dy < 0.15) v += 0.24;
    return pick(GLASS, v, x, y);
  });
  // Thick sculpted faceted goblet stem + collar bead
  for (let y = 114; y <= 137; y++) {
    const u = (y - 114) / 23;
    const collar = Math.exp(-(((u - 0.34) * 10) ** 2)) * 3.8;
    const hw = 7.5 + Math.abs(u - 0.5) * 4.5 + collar;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const nx = (x - 82) / hw;
      let v = 0.60 - Math.abs(nx + 0.25) * 0.65;
      if (nx < -0.52 && nx > -0.82) v = 0.96; // crisp vertical glass stem highlight!
      if (nx > 0.52) v = 0.22;
      if (y < 119) v -= 0.16; // shadow right under bowl cup
      put(base, baseOcc, x, y, pick(GLASS, v, x, y));
    }
  }
  // Curved thick clear glass cup back wall & flared rim
  for (let y = 50; y <= 118; y++) {
    const hw = bowlHalfW(y);
    if (hw < 1) continue;
    for (let x = Math.round(82 - hw - 3); x <= Math.round(82 + hw + 3); x++) {
      const nx = (x - 82) / (hw + 3);
      if (Math.abs(nx) > 1) continue;
      const isEdge = Math.abs(nx) > 0.85;
      let v = isEdge ? (nx < 0 ? 0.86 : 0.38) : 0.28 + (1 - Math.abs(nx)) * 0.18;
      if (y < 54 && Math.abs(nx) < 0.98) v = 0.88 - Math.abs(nx) * 0.25;
      put(base, baseOcc, x, y, pick(GLASS, v, x, y));
    }
  }
  const BOWL_SNAP = new Uint32Array(base);

  // Draw one glossy 3D tilted espresso jelly cube with amber inner rim translucency
  function drawCube(buf, occ, cx, cy, sz, rot, shadeShift) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pt = (lx, ly) => [cx + lx * cs - ly * sn, cy + lx * sn + ly * cs];
    const h = sz * 0.52;
    const face = [pt(-h, -h), pt(h, -h), pt(h, h), pt(-h, h)];
    fillPoly(buf, occ, face, (x, y) => {
      const rx = ((x - cx) * cs + (y - cy) * sn) / h;
      const ry = (-(x - cx) * sn + (y - cy) * cs) / h;
      const edge = Math.max(Math.abs(rx), Math.abs(ry));
      let v = 0.14 + shadeShift + (rx < 0 && ry < 0 ? 0.14 : -0.04);
      // Warm translucent honey-amber glow along lit gelatin facets & corners!
      if (edge > 0.68) v += (edge - 0.68) * 1.45 * (ry > 0.1 || rx > 0.2 ? 1.0 : 0.6);
      if (edge > 0.88) v = Math.min(0.95, v + 0.25);
      // Dark interior crisp gelatin core
      if (Math.hypot(rx, ry) < 0.52) v = 0.06 + shadeShift * 0.4;
      // Sharp white-amber specular wedge near top-left face corner
      if (rx > -0.82 && rx < -0.20 && ry > -0.82 && ry < -0.35) v = 0.88;
      return pick(JELLY, v, x, y, 0.36);
    });
  }

  // Fluffy swirled whipped cream rosette dome generator
  function drawCream(buf, occ, swayX, bobY) {
    // Cream body tiers curving into piped soft-serve peak
    const tiers = [
      { cx: 82 + swayX * 0.3, cy: 50 + bobY, rx: 38, ry: 13 },
      { cx: 81 + swayX * 0.5, cy: 42 + bobY, rx: 31, ry: 12 },
      { cx: 82 + swayX * 0.7, cy: 33 + bobY, rx: 22, ry: 10 },
      { cx: 83 + swayX * 0.9, cy: 25 + bobY, rx: 13, ry: 8 },
      { cx: 84 + swayX * 1.1, cy: 19 + bobY, rx: 6, ry: 5.5 }
    ];
    for (const tr of tiers) {
      fillDisk(buf, occ, tr.cx, tr.cy, tr.rx, tr.ry, (x, y) => {
        const dx = (x - tr.cx) / tr.rx, dy = (y - tr.cy) / tr.ry;
        // Ribbed fluted piping nozzle ridges curving around whipped cream swirl
        const flute = Math.sin(dx * 11 + dy * 2.5) * 0.14;
        const lit = 0.78 - dx * 0.26 - dy * 0.30 + flute + (hash2(x, y) - 0.5) * 0.04;
        return pick(CREAM, lit, x, y, 0.45);
      });
    }
    // Lush glossy white rim curl highlights along top-left cream folds
    for (const tr of tiers.slice(0, 4)) {
      fillDisk(buf, occ, tr.cx - tr.rx * 0.28, tr.cy - tr.ry * 0.35, tr.rx * 0.32, tr.ry * 0.28, CREAM[6]);
    }
    // Creamy melted ribbons dripping gently down over dark espresso cubes inside glass!
    const drips = [
      { x: 54, len: 22, w: 6 },
      { x: 67, len: 31, w: 7 },
      { x: 82, len: 24, w: 6.5 },
      { x: 96, len: 28, w: 7 },
      { x: 109, len: 19, w: 5.5 }
    ];
    for (const dr of drips) {
      const dx = dr.x + swayX * 0.25;
      const dy0 = 51 + bobY;
      for (let y = dy0; y <= dy0 + dr.len; y++) {
        const u = (y - dy0) / dr.len;
        const hw = dr.w * (1 - u * 0.22 + (u > 0.78 ? Math.sin((u - 0.78) / 0.22 * Math.PI) * 0.38 : 0)) * 0.65;
        for (let x = Math.round(dx - hw); x <= Math.round(dx + hw); x++) {
          const nx = (x - dx) / hw;
          let v = 0.84 - nx * 0.22 - u * 0.24;
          if (u > 0.85) v -= 0.16;
          put(buf, occ, x, y, pick(CREAM, v, x, y, 0.4));
        }
      }
      // Wet glossy drop highlight at bottom tip
      put(buf, occ, dx - 1, dy0 + dr.len - 2, CREAM[6]);
    }
    // Garnish: tiny dark roasted glossy coffee bean perched snugly on cream flank
    const bx = 94 + swayX * 0.85, by = 33 + bobY;
    fillDisk(buf, occ, bx, by, 7.5, 5.2, (x, y) => {
      const dx = (x - bx) / 7.5, dy = (y - by) / 5.2;
      // S-curved coffee bean center crease
      if (Math.abs(dy - Math.sin(dx * 2.1) * 0.22) < 0.16 && Math.abs(dx) < 0.82) return BEAN[0];
      let v = 0.62 - dx * 0.24 - dy * 0.36;
      if (dx < -0.15 && dy < -0.20) v = 0.96;
      return pick(BEAN, v, x, y, 0.35);
    });
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ph = p * Math.PI * 2;
    // Elastic glossy pudding/jelly jiggle!
    const jigX = Math.sin(ph * 2) * 2.2;
    const jigY = Math.cos(ph * 2) * 1.4;
    const creamSway = Math.sin(ph * 2 - 0.5) * 2.4;

    out.set(BOWL_SNAP);
    dyn.fill(0);
    dynOcc.fill(0);

    // 1. Fill interior glass with rich dark espresso pool & layered tilted glossy jelly cubes
    for (let y = 55; y <= 114; y++) {
      const hw = bowlHalfW(y) - 3;
      if (hw <= 0) continue;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const nx = (x - 82) / hw;
        const ny = (y - 55) / 59;
        // Deep dark liquid coffee base showing rich amber glow near bottom thick glass
        let v = 0.12 + (ny > 0.72 ? (ny - 0.72) * 1.1 : 0) + (1 - Math.abs(nx)) * 0.08;
        put(dyn, dynOcc, x, y, pick(JELLY, v, x, y, 0.42));
      }
    }

    // Layered glossy tilted espresso cubes gently wobbling inside goblet
    const cubes = [
      { cx: 70 + jigX * 0.4, cy: 100 + jigY * 0.3, sz: 22, rot: -0.25 + jigX * 0.02, sh: 0.16 },
      { cx: 95 + jigX * 0.5, cy: 98 + jigY * 0.4, sz: 21, rot: 0.32 - jigX * 0.02, sh: 0.22 },
      { cx: 82 + jigX * 0.6, cy: 92 + jigY * 0.5, sz: 22, rot: 0.08 + jigX * 0.025, sh: 0.10 },
      { cx: 61 + jigX * 0.8, cy: 79 + jigY * 0.6, sz: 24, rot: 0.22 + jigX * 0.03, sh: 0.26 },
      { cx: 102 + jigX * 0.8, cy: 77 + jigY * 0.7, sz: 23, rot: -0.28 + jigX * 0.03, sh: 0.18 },
      { cx: 80 + jigX * 0.9, cy: 75 + jigY * 0.8, sz: 25, rot: -0.14 - jigX * 0.025, sh: 0.28 },
      { cx: 66 + jigX * 1.0, cy: 64 + jigY * 0.9, sz: 20, rot: -0.35 + jigX * 0.03, sh: 0.32 },
      { cx: 98 + jigX * 1.0, cy: 63 + jigY * 0.9, sz: 21, rot: 0.25 + jigX * 0.03, sh: 0.24 }
    ];
    for (const c of cubes) drawCube(dyn, dynOcc, c.cx, c.cy, c.sz, c.rot, c.sh);

    // Mask cubes cleanly inside bowl glass walls
    for (let y = 55; y <= 115; y++) {
      const hw = bowlHalfW(y) - 2.5;
      for (let x = 36; x <= 128; x++) {
        if (Math.abs(x - 82) > hw) {
          const i = y * N + x;
          dyn[i] = 0; dynOcc[i] = 0;
        }
      }
    }

    // 2. Whipped cream mound + flowing cream drips + coffee bean garnish
    drawCream(dyn, dynOcc, creamSway, jigY * 0.85);

    // Composite cream & jelly onto glass goblet
    for (let i = 0; i < N * N; i++) {
      if (dynOcc[i]) {
        out[i] = dyn[i];
        baseOcc[i] = 1;
      }
    }

    // 3. Crisp clear front glass specular highlights & condensation beads glinting over jelly
    const glOff = Math.sin(ph) * 1.2;
    for (let y = 58; y <= 110; y++) {
      const hw = bowlHalfW(y);
      if (hw < 8) continue;
      // Wide icy curved primary reflection band on left curve
      const rx1 = Math.round(82 - hw * 0.72 + glOff);
      out[y * N + rx1] = GLASS[6];
      out[y * N + rx1 + 1] = GLASS[5];
      if (y > 64 && y < 102 && (y % 2 === 0)) out[y * N + rx1 + 2] = GLASS[4];
      // Thinner crisp secondary rim streak on far right edge
      const rx2 = Math.round(82 + hw * 0.78);
      if (y > 62 && y < 106) {
        out[y * N + rx2] = GLASS[5];
        if (y > 70 && y < 96) out[y * N + rx2 - 1] = GLASS[3];
      }
    }
    // Delicate glass condensation dew droplets on exterior bowl wall
    for (const [dx, dy] of [[54, 88], [58, 97], [108, 84], [103, 102]]) {
      out[dy * N + dx] = GLASS[6];
      out[(dy + 1) * N + dx] = GLASS[4];
    }
    // Subtle front glass rim arc glint
    for (let x = 48; x <= 116; x++) {
      const ny = Math.round(52 + Math.sin(((x - 48) / 68) * Math.PI) * 5);
      if (x < 68 || x > 98) {
        out[ny * N + x] = GLASS[5];
      }
    }

    // Selective glass/espresso outline around combined goblet & whipped cream silhouette
    const occAll = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) if (out[i]) occAll[i] = 1;
    outline(out, occAll, OUT_D, OUT_M, OUT_L, 114);

    // Tiny glossy sparkle twinkling on the dark jelly crest
    const sp = Math.sin(ph * 2);
    if (sp > 0.35) {
      const sx = 68, sy = 76;
      const r = sp > 0.72 ? 4 : 2;
      for (let d = -r; d <= r; d++) {
        out[sy * N + (sx + d)] = GLASS[6];
        out[(sy + d) * N + sx] = GLASS[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_coffee_jelly_cream_hi;
},
function(){
const floating_duck_coop_hut_hi = (() => {
  // 池に浮かぶ三角屋根のアヒル小屋　12fps・42コマ
  const N = 164;
  const PERIOD = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hutBuf = new Uint32Array(N * N);
  const hutOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.52) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }
  function put(buf, occ, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10 || !c) return;
    const i = y * N + x; buf[i] = c; occ[i] = 1;
  }
  function fillRect(buf, occ, x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function fillDisk(buf, occ, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function fillPoly(buf, occ, pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(9, Math.floor(y0)); y1 = Math.min(N - 10, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(9, Math.ceil(xs[i])), x1 = Math.min(N - 10, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function drawLine(buf, occ, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(buf, occ, x, y, c);
      else fillDisk(buf, occ, x, y, w * 0.5, w * 0.5, c);
    }
  }

  // Rich coastal blue pond, weathered pine log raft, cornflower painted wooden plank coop, scalloped red shingle gable roof, glowing warm porthole
  const OUT_D = hex("#1d1626");
  const OUT_M = hex("#36304a");
  const OUT_L = hex("#61453e");
  const WATER = ramp("#0f335c", "#164e85", "#1f71b0", "#3195cf", "#5abde6", "#99def7", "#d4f5ff", "#ffffff");
  const LOG = ramp("#3b2112", "#5c351c", "#824e28", "#ab6c3b", "#cf9155", "#e8ba7f", "#f7ddb2");
  const ROPE = ramp("#664e2c", "#967642", "#c7a363", "#edd193");
  const WALL = ramp("#1d3b66", "#2b558c", "#3e73b3", "#5893d4", "#7eb4ed", "#b3d6f7", "#e0f1ff");
  const TRIM = ramp("#7d7882", "#aba5b0", "#d4cfd9", "#f2f0f5", "#ffffff");
  const ROOF = ramp("#4a131a", "#751d24", "#a32a2c", "#cc3f39", "#e85d4f", "#f78874", "#ffbfb0");
  const DOOR = ramp("#0f0f1c", "#1a192b", "#29263d");
  const GLOW = ramp("#8c5616", "#cf8824", "#f7c245", "#ffe47d", "#fff8c9");

  // Build static duck coop house + lashed log raft into hutBuf so it bobs smoothly as one buoyant unit!
  // 1. Weathered lashed pine log raft deck
  for (let i = 0; i < 8; i++) {
    const lx = 34 + i * 13.5;
    const ly = 113 + (i % 2) * 1.2;
    // Cylinder log front end showing concentric rings
    fillDisk(hutBuf, hutOcc, lx, ly + 4, 7.2, 7.2, (x, y) => {
      const dx = (x - lx) / 7.2, dy = (y - (ly + 4)) / 7.2;
      const d = Math.hypot(dx, dy);
      const ring = Math.sin(d * 10.5) * 0.12;
      return pick(LOG, 0.70 - dy * 0.20 + ring + (hash2(x, y) - 0.5) * 0.08, x, y);
    });
    // Horizontal plank deck surface fading behind log ends
    fillRect(hutBuf, hutOcc, lx - 6, ly - 10, 13, 14, (x, y) => {
      const gr = Math.sin(y * 0.7 + i) * 0.10 + (hash2(x, y) - 0.5) * 0.08;
      return pick(LOG, 0.60 - (x - (lx - 6)) / 13 * 0.20 + gr, x, y);
    });
  }
  // Hemp cross-beam ropes binding logs together
  for (const ry of [106, 111]) {
    drawLine(hutBuf, hutOcc, 29, ry, 135, ry, ROPE[1], 2.5);
    drawLine(hutBuf, hutOcc, 29, ry - 1, 135, ry - 1, ROPE[3], 1);
  }
  // Twin vertical rope lashings around outer logs
  for (const rx of [40, 124]) {
    fillRect(hutBuf, hutOcc, rx - 2, 102, 4, 15, (x, y) => pick(ROPE, 0.45 + Math.sin(y * 1.3) * 0.35, x, y));
  }

  // 2. Right shaded side wall of the duck coop (vertical blue clapboard planks)
  fillPoly(hutBuf, hutOcc, [[86, 62], [122, 66], [122, 108], [86, 108]], (x, y) => {
    const seam = ((x - 86) % 7 === 0);
    const grain = (hash2(Math.floor(x / 2), y) - 0.5) * 0.07;
    let v = seam ? 0.14 : 0.34 - (x - 86) * 0.004 + grain;
    if (y < 71) v -= 0.16; // eave overhang shadow
    if (y > 103) v -= 0.10; // AO on raft
    return pick(WALL, v, x, y);
  });
  // Round brass-trimmed porthole opening on right side wall glowing warmly inside!
  fillDisk(hutBuf, hutOcc, 105, 86, 8.5, 8.5, (x, y) => {
    const d = Math.hypot(x - 105, y - 86);
    if (d > 6.5) return pick(TRIM, 0.65 - (y - 86) * 0.04, x, y);
    return pick(GLOW, 0.90 - (d / 6.5) * 0.48, x, y);
  });
  drawLine(hutBuf, hutOcc, 99, 86, 111, 86, TRIM[1], 1);
  drawLine(hutBuf, hutOcc, 105, 80, 105, 92, TRIM[1], 1);

  // 3. Front sunlit gable wall (cornflower blue vertical boards + white corner trims)
  fillPoly(hutBuf, hutOcc, [[40, 68], [64, 38], [88, 68], [88, 108], [40, 108]], (x, y) => {
    const seam = ((x - 40) % 6 === 0);
    const grain = (hash2(x, Math.floor(y / 3)) - 0.5) * 0.07;
    let v = seam ? 0.25 : 0.68 - (x - 40) * 0.004 - (y - 40) * 0.002 + grain;
    if (y > 102) v -= 0.14;
    return pick(WALL, v, x, y);
  });
  // Small white-framed attic diamond/round vent below roof peak
  fillDisk(hutBuf, hutOcc, 64, 57, 5, 5, TRIM[3]);
  fillDisk(hutBuf, hutOcc, 64, 57, 3, 3, GLOW[3]);
  // Crisp white vertical corner molding posts
  fillRect(hutBuf, hutOcc, 39, 68, 4, 40, (x, y) => pick(TRIM, 0.85 - (x - 39) * 0.12, x, y));
  fillRect(hutBuf, hutOcc, 85, 68, 4, 40, (x, y) => pick(TRIM, 0.55 - (x - 85) * 0.10, x, y));
  // Dark arched duck entrance doorway with wooden frame & tiny descending ramp!
  fillDisk(hutBuf, hutOcc, 64, 86, 11, 10, TRIM[4]);
  fillRect(hutBuf, hutOcc, 53, 86, 22, 22, TRIM[3]);
  fillDisk(hutBuf, hutOcc, 64, 87, 8.5, 8.2, DOOR[1]);
  fillRect(hutBuf, hutOcc, 55.5, 87, 17, 21, (x, y) => pick(DOOR, 0.15 + (y - 87) * 0.015, x, y));
  // Cozy slanted pine duck boarding ramp with grip cleats
  fillPoly(hutBuf, hutOcc, [[53, 106], [75, 106], [78, 121], [50, 121]], (x, y) => {
    const cleat = ((y - 106) % 4 === 0);
    return cleat ? LOG[1] : pick(LOG, 0.72 - (y - 106) * 0.016, x, y);
  });

  // 4. Steep Scandinavian red shingle gabled roof with scalloped tiles & ridge cap
  // Right sunlit-angled shingle roof plane
  fillPoly(hutBuf, hutOcc, [[64, 30], [107, 29], [131, 69], [86, 70]], (x, y) => {
    const ty = (y - 30) / 40;
    const row = Math.floor((y - 30) / 7);
    const txOff = (row & 1) * 4;
    const shingleX = ((x + txOff) % 9) / 9;
    const shingleY = ((y - 30) % 7) / 7;
    const isBottomLip = shingleY > 0.76;
    const isSideSeam = shingleX < 0.14;
    const grain = (hash2(Math.floor(x / 2), row) - 0.5) * 0.12;
    let v = 0.62 - ty * 0.22 - (x - 64) * 0.002 + grain;
    if (isBottomLip) v -= 0.30;
    else if (shingleY < 0.22) v += 0.14;
    if (isSideSeam) v -= 0.18;
    return pick(ROOF, v, x, y);
  });
  // Left overhanging gable eave fascia board (crisp white & red trim)
  drawLine(hutBuf, hutOcc, 34, 70, 64, 30, ROOF[0], 7);
  drawLine(hutBuf, hutOcc, 34, 68, 64, 29, ROOF[4], 4);
  drawLine(hutBuf, hutOcc, 35, 69, 64, 31, TRIM[4], 2);
  drawLine(hutBuf, hutOcc, 64, 30, 88, 70, ROOF[0], 6);
  drawLine(hutBuf, hutOcc, 64, 29, 88, 68, ROOF[5], 3);
  drawLine(hutBuf, hutOcc, 64, 31, 87, 69, TRIM[3], 1.5);
  // Roof peak ridge beam cap
  drawLine(hutBuf, hutOcc, 63, 29, 108, 28, ROOF[2], 4.5);
  drawLine(hutBuf, hutOcc, 63, 28, 108, 27, ROOF[6], 2);
  // Cute wooden golden duck-head finial weathervane perched atop front gable apex!
  fillDisk(hutBuf, hutOcc, 64, 23, 2.2, 5.5, GLOW[3]);
  fillDisk(hutBuf, hutOcc, 65, 19, 3.8, 3.4, GLOW[4]);
  fillPoly(hutBuf, hutOcc, [[68, 19], [73, 21], [68, 22]], ROOF[4]); // tiny beak
  put(hutBuf, hutOcc, 66, 18, DOOR[0]); // tiny eye

  // Selective outline around static floating hut + raft unit
  const snapHut = new Uint32Array(hutBuf);
  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const i = y * N + x;
      if (hutOcc[i]) continue;
      if (hutOcc[i - 1] || hutOcc[i + 1] || hutOcc[i - N] || hutOcc[i + N]) {
        snapHut[i] = y > 100 ? OUT_D : y < 44 ? OUT_L : OUT_M;
      }
    }
  }
  hutBuf.set(snapHut);

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ph = p * Math.PI * 2;
    const bobY = Math.round(Math.sin(ph) * 2.5);
    const swayX = Math.round(Math.cos(ph) * 1.0);

    out.fill(0);
    const occAll = new Uint8Array(N * N);

    // 1. Expanding elliptical blue pond water patch with lively concentric ripple rings
    const wcx = 82, wcy = 123, wrx = 65, wry = 22;
    for (let y = Math.floor(wcy - wry - 1); y <= Math.ceil(wcy + wry + 1); y++) {
      for (let x = Math.floor(wcx - wrx - 1); x <= Math.ceil(wcx + wrx + 1); x++) {
        const dx = (x - wcx) / wrx, dy = (y - wcy) / wry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        // Double expanding wave ripple rings radiating cleanly outward from raft edge
        const r1 = (d * 2.4 - p * 2.0) % 1;
        const ring = Math.exp(-((((r1 + 1) % 1) - 0.5) ** 2) * 45);
        const wave = Math.sin(x * 0.16 + ph * 2) * 0.08 + Math.cos(y * 0.36 - ph) * 0.06;
        let v = 0.24 + (1 - d) * 0.22 + ring * 0.42 + wave;
        // Crisp dark reflection shadow directly under floating raft
        if (Math.abs(dx) < 0.72 && dy < 0.12 && dy > -0.45) v -= 0.22;
        // White sparkling rim foam along outer pond edge
        if (d > 0.90) v = 0.72 + Math.sin(x * 0.24 + ph * 2) * 0.2;
        const idx = y * N + x;
        out[idx] = pick(WATER, v, x, y, 0.48);
        occAll[idx] = 1;
      }
    }
    // Pond crisp marine outline
    for (let y = 100; y < 149; y++) {
      for (let x = 14; x < 150; x++) {
        const i = y * N + x;
        if (occAll[i]) continue;
        if (occAll[i - 1] || occAll[i + 1] || occAll[i - N] || occAll[i + N]) {
          out[i] = y > 128 ? OUT_D : WATER[0];
        }
      }
    }

    // 2. Composite floating bobbing duck coop hut + raft onto rippling pond
    for (let y = 9; y < N - 9; y++) {
      const dstY = y + bobY;
      if (dstY < 9 || dstY >= N - 9) continue;
      for (let x = 9; x < N - 9; x++) {
        const col = hutBuf[y * N + x];
        if (!col) continue;
        const dstX = x + swayX;
        if (dstX < 9 || dstX >= N - 9) continue;
        // Clip bottom dipping raft logs smoothly behind front lapping water line!
        if (dstY > 126 + bobY * 0.35 && hutOcc[y * N + x]) continue;
        out[dstY * N + dstX] = col;
      }
    }

    // 3. Animated foreground lapping white water wavelets splashing gently against front logs
    for (let x = 31; x <= 133; x += 2) {
      const ly = Math.round(123 + Math.sin(x * 0.18 + ph * 2) * 1.8 + Math.cos(x * 0.08 - ph) * 1.0);
      out[ly * N + x] = WATER[7];
      out[ly * N + x + 1] = WATER[6];
      if ((x % 6) === 0) out[(ly + 1) * N + x] = WATER[5];
    }

    // 4. Subtle twinkling sun sparkles skipping across blue pond surface
    for (let s = 0; s < 5; s++) {
      const life = (p * 2 + s * 0.21) % 1;
      if (life < 0.4) {
        const sx = 28 + s * 26 + (s % 2) * 4;
        const sy = 128 + (s % 3) * 4;
        out[sy * N + sx] = WATER[7];
        if (life > 0.12 && life < 0.28) {
          out[sy * N + sx - 1] = WATER[6];
          out[sy * N + sx + 1] = WATER[6];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_duck_coop_hut_hi;
},
function(){
const chalk_pastel_grater_hi = (() => {
  // パステルを粉にする小さな削り網　12fps・36コマ
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const dyn = new Uint32Array(N * N);
  const dynOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.5) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }
  function put(buf, occ, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10 || !c) return;
    const i = y * N + x; buf[i] = c; occ[i] = 1;
  }
  function fillRect(buf, occ, x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function fillDisk(buf, occ, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function fillPoly(buf, occ, pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(9, Math.floor(y0)); y1 = Math.min(N - 10, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(9, Math.ceil(xs[i])), x1 = Math.min(N - 10, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function outline(buf, occ, dark, mid, light, splitY) {
    const snap = new Uint32Array(buf);
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          snap[i] = y > splitY ? dark : y < 56 ? light : mid;
        }
      }
    }
    buf.set(snap);
  }

  // Painted cherry-red wooden mitered frame, silver woven fine cross-hatch grating mesh, soft rose-pink chalk pastel stick with paper band, fluffy powder mound
  const OUT_D = hex("#261420");
  const OUT_M = hex("#52242c");
  const OUT_L = hex("#8a444d");
  const WOOD = ramp("#4a111b", "#6e1a24", "#992831", "#c43a3e", "#e35c56", "#f7887a", "#ffbab0");
  const MESH = ramp("#242938", "#3e465c", "#616c87", "#8894b0", "#b3bdd4", "#dbe3f2", "#f5f8ff");
  const BRASS = ramp("#5e3e14", "#9c6b22", "#d9a236", "#ffe07d");
  const PINK = ramp("#7d2b47", "#ab4163", "#d46384", "#eb89a4", "#f7b2c3", "#ffd6df", "#fff0f3");
  const PAPER = ramp("#948c8a", "#bfb7b2", "#ded8d3", "#f2eee9", "#fffdf9");

  // 1. Static crimson-red wooden grater box frame in crisp elevated 3/4 view
  // Side deep vertical wooden wall facing front
  fillPoly(base, baseOcc, [[19, 64], [145, 64], [145, 81], [19, 81]], (x, y) => {
    const gr = Math.sin(x * 0.08 + Math.sin(y * 0.5) * 0.4) * 0.08 + (hash2(x, Math.floor(y / 2)) - 0.5) * 0.08;
    let v = 0.36 - (y - 64) * 0.014 + gr;
    if (y < 67) v += 0.22; // front bevel catchlight edge
    return pick(WOOD, v, x, y);
  });
  // Recessed dark mitered underside tray shadow lip
  fillRect(base, baseOcc, 25, 79, 114, 4, WOOD[0]);

  // Top mitered horizontal frame border surrounding the recessed wire screen
  fillPoly(base, baseOcc, [[28, 39], [136, 39], [145, 64], [19, 64]], (x, y) => {
    const gr = Math.sin(y * 0.45 + x * 0.04) * 0.08 + (hash2(Math.floor(x / 3), y) - 0.5) * 0.08;
    let v = 0.72 - (y - 39) * 0.008 - (x - 82) * 0.001 + gr;
    if (y < 43) v += 0.16;
    return pick(WOOD, v, x, y);
  });

  // Inner carved wooden recess well wall dropping down to silver wire mesh
  fillPoly(base, baseOcc, [[36, 44], [128, 44], [134, 59], [30, 59]], (x, y) => {
    return pick(WOOD, y < 48 ? 0.12 : 0.26, x, y);
  });

  // Brass corner miter reinforcement pin studs
  for (const [bx, by] of [[31, 42], [133, 42], [25, 61], [139, 61]]) {
    fillDisk(base, baseOcc, bx, by, 2.2, 1.8, (x, y) => x < bx ? BRASS[3] : BRASS[1]);
  }

  // Silver woven fine cross-hatch grating mesh stretched tightly across frame opening
  fillPoly(base, baseOcc, [[34, 46], [130, 46], [133, 59], [31, 59]], (x, y) => {
    const d1 = (x + y * 1.4) % 5;
    const d2 = ((x - y * 1.4) % 5 + 5) % 5;
    const wire = d1 < 1.35 || d2 < 1.35;
    if (!wire) {
      // Dark open hole beneath wire mesh showing slight warm shadow
      return MESH[0];
    }
    const spec = Math.max(0, 1 - Math.abs((x - 82) / 50)) * 0.24;
    const weave = d1 < 1.35 ? 0.72 : 0.54;
    return pick(MESH, weave + spec + (hash2(x, y) - 0.5) * 0.08, x, y);
  });
  // Slight side bevel shadow casting onto wire mesh interior edges
  for (let y = 46; y <= 59; y++) {
    put(base, baseOcc, 34, y, MESH[1]);
    put(base, baseOcc, 130, y, MESH[1]);
  }

  outline(base, baseOcc, OUT_D, OUT_M, OUT_L, 76);
  const STATIC_FRAME = new Uint32Array(base);
  const STATIC_OCC = new Uint8Array(baseOcc);

  // Falling pale-pink chalk powder particle table
  const dust = [];
  for (let i = 0; i < 48; i++) {
    dust.push({
      xBase: 50 + (i * 19) % 66,
      phase: (i * 0.167) % 1,
      spd: 1 + (i % 3),
      sway: 2.5 + (i % 4) * 1.6,
      big: i % 3 === 0
    });
  }

  // Draw chunky chalk pastel cylinder lying diagonally across the silver mesh
  function drawPastel(offX, offY) {
    const cx = 84 + offX, cy = 41 + offY;
    const ang = -0.52; // tilted lower-left to upper-right
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 52, rad = 12.2;
    const hl = len * 0.5;
    for (let u = -hl; u <= hl; u += 0.65) {
      const endShade = u < -hl + 5 ? -0.15 : 0;
      for (let v = -rad; v <= rad; v += 0.65) {
        const x = Math.round(cx + u * cs - v * sn);
        const y = Math.round(cy + u * sn + v * cs);
        const nv = v / rad;
        const grain = (hash2(x, y) - 0.5) * 0.16; // velvety dry chalky pastel texture!
        let l = 0.72 - nv * 0.42 + grain + endShade;
        // Creamy torn paper wrapper band around upper-right section (zero letters)
        if (u > -3 && u < 14) {
          const tear = Math.sin(v * 0.9) * 1.4;
          if (u > -2 + tear && u < 13 - tear * 0.5) {
            put(dyn, dynOcc, x, y, pick(PAPER, 0.76 - nv * 0.34 + grain * 0.3, x, y));
            continue;
          }
        }
        put(dyn, dynOcc, x, y, pick(PINK, l, x, y));
      }
    }
    // Flat circular chalk end-face pointing lower-left where it grates!
    const ex = cx - hl * cs, ey = cy - hl * sn;
    fillDisk(dyn, dynOcc, ex, ey, 6.5, rad * 0.9, (x, y) => {
      const g = (hash2(x, y) - 0.5) * 0.18;
      return pick(PINK, 0.56 - (y - ey) * 0.03 + g, x, y);
    });
    // Opposite rounded upper-right butt end
    const rx = cx + hl * cs, ry = cy + hl * sn;
    fillDisk(dyn, dynOcc, rx, ry, 6.0, rad * 0.88, (x, y) => {
      return pick(PINK, 0.84 - (y - ry) * 0.03 + (hash2(x, y) - 0.5) * 0.14, x, y);
    });
    // Soft white chalky streak rubbed onto mesh right beneath stick!
    for (let dx = -12; dx <= 16; dx += 2) {
      put(dyn, dynOcc, 76 + offX * 0.4 + dx, 54 + (dx % 3), PINK[5]);
    }
    // Outline pastel stick cleanly
    const snap = new Uint32Array(dyn);
    for (let y = 10; y < 74; y++) {
      for (let x = 24; x < 142; x++) {
        const i = y * N + x;
        if (dynOcc[i]) continue;
        if (dynOcc[i - 1] || dynOcc[i + 1] || dynOcc[i - N] || dynOcc[i + N]) {
          snap[i] = y > 48 ? OUT_M : OUT_L;
        }
      }
    }
    dyn.set(snap);
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ph = p * Math.PI * 2;
    const rubX = Math.sin(ph * 2) * 14;
    const rubY = -Math.sin(ph * 2) * 3.5;

    out.set(STATIC_FRAME);
    dyn.fill(0);
    dynOcc.fill(0);

    // 1. Growing/breathing fluffy rose-pink chalk powder mound gathered below on table surface
    const moundGrow = 1.0 + Math.sin(ph * 2) * 0.06;
    const mBaseY = 141;
    for (let x = 36; x <= 128; x++) {
      const nx = (x - 82) / 46;
      if (Math.abs(nx) > 1) continue;
      const h = (1 - nx * nx) ** 1.4 * 24 * moundGrow;
      const edgeNoise = (hash2(x, 3) - 0.5) * 1.8;
      for (let y = Math.round(mBaseY - h + edgeNoise); y <= mBaseY + 3; y++) {
        const u = (mBaseY - y) / Math.max(1, h);
        const grain = (hash2(x, y) - 0.5) * 0.24; // delicate fluffy chalky speckle texture!
        let v = 0.52 + u * 0.36 - nx * 0.14 + grain;
        if (y > mBaseY - 1) v -= 0.22;
        if (u > 0.85) v = 0.94;
        out[y * N + x] = pick(PINK, v, x, y);
      }
    }
    // Crisp soft outline along powder pile bottom shadow & crest
    for (let x = 35; x <= 129; x++) {
      const nx = (x - 82) / 46;
      const h = Math.max(0, (1 - nx * nx) ** 1.4 * 24 * moundGrow);
      const topY = Math.round(mBaseY - h);
      if (Math.abs(nx) < 0.98) {
        out[(topY - 1) * N + x] = OUT_L;
        out[(mBaseY + 4) * N + x] = OUT_M;
      }
    }

    // 2. Falling drifting pale-pink chalk powder motes raining gently beneath the wire grating
    for (const d of dust) {
      const life = (p * d.spd + d.phase) % 1;
      const x = Math.round(d.xBase + rubX * 0.25 * (1 - life) + Math.sin(life * 7 + d.phase * 10) * d.sway);
      const y = Math.round(82 + life * 55);
      if (y > mBaseY - 3 || x < 28 || x > 136) continue;
      const col = life < 0.35 ? PINK[6] : life < 0.7 ? PINK[5] : PINK[4];
      out[y * N + x] = col;
      out[y * N + x + 1] = life < 0.5 ? PINK[5] : PINK[3];
      if (d.big) {
        out[(y + 1) * N + x] = PINK[4];
        out[(y + 1) * N + x + 1] = PINK[2];
        out[(y - 1) * N + x] = PINK[6];
      }
    }

    // 3. Draw reciprocating pastel chalk stick gliding atop silver mesh
    drawPastel(rubX, rubY);
    for (let i = 0; i < N * N; i++) {
      if (dyn[i]) out[i] = dyn[i];
    }

    // Tiny motion burst dust puff where stick grates against cross-hatch mesh
    const puffX = Math.round(74 + rubX * 0.72);
    for (let k = 0; k < 4; k++) {
      const px = puffX + (k - 1.5) * 5;
      const py = 50 + Math.round(Math.sin(ph * 4 + k * 1.4) * 3);
      out[py * N + Math.round(px)] = PINK[6];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chalk_pastel_grater_hi;
},
function(){
const seaweed_harvester_fisher_hi = (() => {
  // 熊手で海藻を集める海辺の漁師　12fps・36コマ
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const dyn = new Uint32Array(N * N);
  const dynOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.5) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }
  function put(buf, occ, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10 || !c) return;
    const i = y * N + x; buf[i] = c; occ[i] = 1;
  }
  function fillDisk(buf, occ, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function fillPoly(buf, occ, pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(9, Math.floor(y0)); y1 = Math.min(N - 10, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(9, Math.ceil(xs[i])), x1 = Math.min(N - 10, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function drawLine(buf, occ, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(buf, occ, x, y, c);
      else fillDisk(buf, occ, x, y, w * 0.5, w * 0.5, c);
    }
  }
  function outline(buf, occ, dark, mid, light, splitY) {
    const snap = new Uint32Array(buf);
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          snap[i] = y > splitY ? dark : y < 56 ? light : mid;
        }
      }
    }
    buf.set(snap);
  }

  // Cheerful coastal seaweed harvester: bright glossy yellow rain slicker & sou'wester hat, rosy smiling face, sturdy cobalt rubber boots, long wooden rake pulling rich emerald-kelp seaweed fronds in shallow blue coastal water!
  const OUT_D = hex("#1b1726");
  const OUT_M = hex("#3e2e2a");
  const OUT_L = hex("#6b4a2b");
  const SLICKER = ramp("#66370b", "#995711", "#cc7e1b", "#eba926", "#ffd042", "#ffea82", "#fff8c4");
  const SKIN = ramp("#a35845", "#c9765e", "#e89c80", "#fabfa5", "#ffe0cc", "#fff2e8");
  const BLUSH = hex("#f28279");
  const HAIR = ramp("#241512", "#3d241c", "#5e3828", "#85523b");
  const BOOT = ramp("#11284a", "#19437d", "#2668b3", "#4091e0", "#7ac0f7", "#c7e8ff");
  const WOOD = ramp("#422512", "#693b1c", "#96592d", "#c27f48", "#e3aa6e");
  const IRON = ramp("#222533", "#3e455c", "#66708c", "#97a3bf");
  const KELP = ramp("#0a2e1d", "#114d2c", "#1d733e", "#339c4e", "#5bc263", "#94e082", "#cff7b7");
  const WATER = ramp("#154b7a", "#2072b0", "#3da3db", "#82d4f5", "#d4f5ff", "#ffffff");
  const EYE = hex("#1e1624");

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ph = p * Math.PI * 2;
    // Steady rhythmic pulling stroke!
    const pull = Math.sin(ph); // -1 reach forward right .. +1 pull back left
    const bodyLean = pull * -3.5;
    const armShiftX = pull * -9.5;
    const armShiftY = pull * -2.0;

    out.fill(0);
    dyn.fill(0);
    dynOcc.fill(0);

    // 1. Shallow rippled blue coastal water oval beneath boots & seaweed pile
    const wOcc = new Uint8Array(N * N);
    for (let y = 114; y <= 148; y++) {
      for (let x = 22; x <= 142; x++) {
        const dx = (x - 82) / 59, dy = (y - 131) / 16;
        const d = Math.hypot(dx, dy);
        if (d > 1) continue;
        const ripple = Math.sin(d * 10 - ph * 2) * 0.14;
        let v = 0.25 + (1 - d) * 0.34 + ripple;
        if (d > 0.88) v = 0.82;
        if (x > 36 && x < 78 && y > 120 && y < 134) v -= 0.24; // boot reflection shadow
        put(out, wOcc, x, y, pick(WATER, v, x, y));
      }
    }
    outline(out, wOcc, OUT_D, WATER[0], WATER[1], 136);

    // 2. Sturdy cobalt-blue fisherman rubber boots planted firmly
    const fx = 56;
    // Back boot
    fillPoly(dyn, dynOcc, [[fx - 6, 102], [fx + 9, 102], [fx + 10, 128], [fx + 21, 130], [fx + 22, 136], [fx - 6, 136]], (x, y) => {
      return pick(BOOT, 0.32 - (y - 102) * 0.005 + (x < fx + 2 ? 0.12 : 0), x, y);
    });
    // Front boot (treaded white sole + glossy vinyl shin highlight)
    fillPoly(dyn, dynOcc, [[fx - 18, 104], [fx - 2, 104], [fx - 1, 130], [fx + 12, 132], [fx + 13, 138], [fx - 19, 138]], (x, y) => {
      if (y > 134) return WATER[4]; // pale rubber sole rim
      const shine = x < fx - 12 && x > fx - 17 ? 0.32 : 0;
      return pick(BOOT, 0.56 - (x - (fx - 18)) * 0.015 + shine, x, y);
    });
    // Wet cuff fold rims
    fillDisk(dyn, dynOcc, fx - 10, 105, 9, 3, BOOT[4]);
    fillDisk(dyn, dynOcc, fx + 2, 103, 8, 2.8, BOOT[3]);

    // 3. Bright yellow waterproof hooded rain slicker body & fluttering hem
    const bx = fx - 2 + bodyLean;
    fillPoly(dyn, dynOcc, [[bx - 21, 66], [bx + 17, 66], [bx + 23, 110], [bx - 24, 111]], (x, y) => {
      const nx = (x - bx) / 24;
      const ny = (y - 66) / 45;
      const fold = Math.sin(nx * 5.2 + pull * 0.8) * 0.09;
      let v = 0.68 - nx * 0.28 - ny * 0.10 + fold;
      if (Math.abs(nx - 0.18) < 0.08) v -= 0.22; // front storm placket seam
      if (y > 106) v += 0.12;
      return pick(SLICKER, v, x, y);
    });
    // Shiny brass storm snap buttons running down yellow placket
    for (const by of [76, 86, 96, 105]) {
      fillDisk(dyn, dynOcc, bx + 4, by, 2.1, 2.1, (x, y) => x < bx + 4 ? SLICKER[6] : SLICKER[1]);
    }
    // Lower pocket flap detail
    fillPoly(dyn, dynOcc, [[bx - 16, 90], [bx - 2, 90], [bx - 3, 98], [bx - 15, 98]], (x, y) => pick(SLICKER, y < 93 ? 0.82 : 0.42, x, y));

    // Cozy warm turtleneck collar tucked neatly above yellow slicker
    fillDisk(dyn, dynOcc, bx + 1, 66, 13, 6, (x, y) => pick(BOOT, 0.35 - (y - 66) * 0.05, x, y));

    // 4. Cheerful weathered face peeking under iconic yellow sou'wester hat!
    const hx = bx + 2, hy = 52;
    fillDisk(dyn, dynOcc, hx, hy, 17, 15.5, (x, y) => {
      const dx = (x - hx) / 17, dy = (y - hy) / 15.5;
      return pick(SKIN, 0.72 - dx * 0.22 - dy * 0.16, x, y);
    });
    // Subtle rounded nose bump
    fillDisk(dyn, dynOcc, hx + 6.5, hy + 2.5, 3.0, 2.4, (x, y) => y < hy + 2.5 ? SKIN[4] : SKIN[1]);
    // Cozy warm chestnut sideburn & brow hair peeks
    fillDisk(dyn, dynOcc, hx - 12, hy + 2, 6, 8, (x, y) => pick(HAIR, 0.50 - (y - hy) * 0.04, x, y));
    // Rosy wind-flushed cheek glow
    fillDisk(dyn, dynOcc, hx - 2, hy + 5, 4.2, 2.6, BLUSH);
    fillDisk(dyn, dynOcc, hx + 11, hy + 4, 3.6, 2.4, BLUSH);
    // Sparkling smiling eyes & cheerful curved grin
    fillDisk(dyn, dynOcc, hx + 1, hy - 1, 2.4, 3.0, EYE);
    put(dyn, dynOcc, hx, hy - 2, hex("#ffffff"));
    fillDisk(dyn, dynOcc, hx + 10, hy - 1, 2.2, 2.8, EYE);
    put(dyn, dynOcc, hx + 9, hy - 2, hex("#ffffff"));
    drawLine(dyn, dynOcc, hx + 3, hy + 7, hx + 8, hy + 8, hex("#7d2e28"), 1.5);
    drawLine(dyn, dynOcc, hx + 8, hy + 8, hx + 11, hy + 6, hex("#7d2e28"), 1.5);

    // Classic glossy yellow sou'wester rounded dome rain hat + wide curving brim flap!
    fillDisk(dyn, dynOcc, hx - 1, hy - 11, 18.5, 16, (x, y) => {
      if (y > hy - 4) return 0;
      const dx = (x - hx) / 18.5, dy = (y - (hy - 11)) / 16;
      const seam = Math.abs(dx - 0.1) < 0.08 ? -0.14 : 0;
      let v = 0.72 - dx * 0.28 - dy * 0.34 + seam;
      if (dy < -0.5 && dx < 0.2) v += 0.22; // glossy vinyl dome highlight
      return pick(SLICKER, v, x, y);
    });
    // Wide flared sweeping rain brim curving gently over ears and back collar
    fillPoly(dyn, dynOcc, [[hx - 28, hy - 1], [hx - 18, hy - 9], [hx + 18, hy - 10], [hx + 27, hy - 5], [hx + 16, hy - 2], [hx - 14, hy + 2]], (x, y) => {
      const dx = (x - hx) / 27;
      let v = 0.66 - dx * 0.24 - (y - (hy - 6)) * 0.04;
      if (y < hy - 6) v += 0.20;
      return pick(SLICKER, v, x, y);
    });
    drawLine(dyn, dynOcc, hx - 27, hy - 1, hx + 26, hy - 5, SLICKER[2], 2.5);
    drawLine(dyn, dynOcc, hx - 25, hy - 3, hx + 23, hy - 7, SLICKER[6], 1.2);
    // Hat band tie chinstrap
    drawLine(dyn, dynOcc, hx - 11, hy + 4, hx + 2, hy + 15, SLICKER[1], 1.5);

    // 5. Long varnished wooden seaweed rake pole + curved forged iron tines pulling briskly!
    const handX = bx + 11 + armShiftX * 0.55;
    const handY = 82 + armShiftY;
    const rakeX = 114 + armShiftX;
    const rakeY = 115 + armShiftY * 0.5;
    const poleTailX = handX - 28;
    const poleTailY = handY - 14;
    drawLine(dyn, dynOcc, poleTailX, poleTailY, rakeX, rakeY, WOOD[0], 7);
    drawLine(dyn, dynOcc, poleTailX, poleTailY, rakeX, rakeY, WOOD[3], 4.5);
    drawLine(dyn, dynOcc, poleTailX, poleTailY - 1, rakeX, rakeY - 1, WOOD[4], 1.8);

    // Curved forged iron rake head crossbar & four curved teeth biting into seaweed
    drawLine(dyn, dynOcc, rakeX - 6, rakeY + 4, rakeX + 10, rakeY - 6, IRON[1], 4.5);
    drawLine(dyn, dynOcc, rakeX - 6, rakeY + 3, rakeX + 10, rakeY - 7, IRON[3], 1.5);
    for (let k = 0; k < 4; k++) {
      const tx = rakeX - 4 + k * 4.5;
      const ty = rakeY + 2 - k * 2.5;
      drawLine(dyn, dynOcc, tx, ty, tx + 2, ty + 14, IRON[1], 2.5);
      put(dyn, dynOcc, tx + 1, ty + 4, IRON[3]);
    }

    // Yellow slicker sleeve arm & warm gripping glove hands holding pole
    drawLine(dyn, dynOcc, bx - 6, 74, handX - 10, handY - 3, SLICKER[3], 11);
    drawLine(dyn, dynOcc, bx - 6, 72, handX - 10, handY - 5, SLICKER[5], 4);
    fillDisk(dyn, dynOcc, handX - 11, handY - 3, 5.2, 4.8, (x, y) => pick(SKIN, 0.72 - (y - handY) * 0.08, x, y));
    fillDisk(dyn, dynOcc, handX + 12, handY + 7, 5.0, 4.8, (x, y) => pick(SKIN, 0.65 - (y - handY) * 0.08, x, y));

    // 6. Lush glistening emerald & kelp-green ribbon fronds of freshly harvested swaying seaweed!
    const swX = rakeX + 3;
    const swY = 126;
    for (let i = 0; i < 8; i++) {
      const fan = -0.95 + i * 0.28;
      const sway = Math.sin(ph * 2 + i * 0.85) * 4.5;
      const fx0 = swX - 8 + i * 2.5;
      const fy0 = swY + 2;
      for (let s = 0; s <= 24; s++) {
        const u = s / 24;
        const wiggle = Math.sin(u * 9.5 + ph * 2 + i) * 3.8 * u;
        const sx = fx0 + Math.sin(fan) * u * 22 + wiggle + sway * u * 0.4;
        const sy = fy0 - Math.cos(fan * 0.5) * u * (24 + (i % 3) * 5) + u * u * 16;
        const r = (2.8 + (i % 2) * 0.6) * (1 - u * 0.62) + 0.9;
        fillDisk(dyn, dynOcc, sx, sy, r, r, (x, y) => {
          const lit = 0.58 - (y - sy) / (r + 0.1) * 0.30 + Math.sin(u * 10) * 0.16;
          return pick(KELP, lit, x, y);
        });
      }
    }
    // Glossy wet sea-dew highlights on seaweed ribbon crests
    for (let i = 0; i < 7; i++) {
      const hx2 = swX - 11 + i * 4.5 + Math.sin(ph * 2 + i) * 1.5;
      const hy2 = swY - 6 + (i % 3) * 5;
      put(dyn, dynOcc, hx2, hy2, KELP[6]);
      put(dyn, dynOcc, hx2 + 1, hy2, KELP[5]);
    }
    // Dripping ocean water beads flicking off swaying seaweed rake
    for (let d = 0; d < 5; d++) {
      const life = (p * 2 + d * 0.2) % 1;
      const dx = swX - 8 + d * 6 + Math.round(pull * -3);
      const dy = Math.round(108 + life * 24);
      if (dy < 134) put(dyn, dynOcc, dx, dy, life < 0.4 ? WATER[5] : WATER[3]);
    }

    outline(dyn, dynOcc, OUT_D, OUT_M, OUT_L, 122);
    for (let i = 0; i < N * N; i++) {
      if (dyn[i]) out[i] = dyn[i];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return seaweed_harvester_fisher_hi;
},
function(){
const old_bookbindery_loft_hi = (() => {
  // 高い書棚が連なる古い製本工房　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.52) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }

  // Warm beveled rounded-square loft vignette bounds: 13..150 (138x138 -> 84.1% occ, 13px margin all sides!)
  const X0 = 13, X1 = 150, Y0 = 13, Y1 = 150, RAD = 12;
  function inRoundedFrame(x, y) {
    const rx = Math.max(X0 + RAD - x, 0, x - (X1 - RAD));
    const ry = Math.max(Y0 + RAD - y, 0, y - (Y1 - RAD));
    return Math.hypot(rx, ry) <= RAD;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < X0 || y < Y0 || x > X1 || y > Y1 || !inRoundedFrame(x, y) || !c) return;
    const i = y * N + x; base[i] = c; baseOcc[i] = 1;
  }
  function fillRect(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) put(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }

  // Palettes: cozy dark walnut shelves, cedar loft beams, golden sunlight casement, multi-colored leather-bound antique books, cream paper signatures, brass press
  const OUT_D = hex("#1f141a");
  const OUT_M = hex("#3d251d");
  const WOOD = ramp("#1f1210", "#331e18", "#4a2c20", "#663d2b", "#875338", "#ab7048", "#cf935f", "#ecc08c");
  const FLOOR = ramp("#1a0f0e", "#2b1915", "#40251c", "#593626", "#784b33", "#9e6945", "#c7915c");
  const WALL = ramp("#2e1f1c", "#422c24", "#5c3e30", "#7d5840", "#a67b56");
  const SUN = ramp("#b87c2b", "#e3aa46", "#f7ce6a", "#ffe99e", "#fff7d1", "#ffffff");
  const PAPER = ramp("#a3947a", "#c9ba9d", "#e6dac0", "#f5eedc", "#fffcf2");
  const BRASS = ramp("#5e3c14", "#996620", "#cf9630", "#f5c852", "#ffed9e");
  const BOOKS = [
    ramp("#3b121b", "#661d29", "#942f3a", "#bd4a52"), // burgundy leather
    ramp("#112e21", "#1d4f37", "#2e7550", "#4b9e6d"), // forest green
    ramp("#142240", "#203866", "#315491", "#4b79bd"), // midnight navy
    ramp("#4a2d10", "#784b1a", "#ad7128", "#d99d43"), // honey ochre
    ramp("#3d2c28", "#61473e", "#8a6859", "#b5927f"), // warm calfskin
    ramp("#4f4634", "#7a6e54", "#a89878", "#d1c29f")  // vellum parchment
  ];

  // 1. Cozy aged plaster back wall & wooden floorboards
  fillRect(X0, Y0, X1 - X0 + 1, 114, (x, y) => {
    const gr = (hash2(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 0.14;
    const warm = Math.max(0, 1 - Math.hypot((x - 122) / 56, (y - 68) / 52));
    return pick(WALL, 0.25 + warm * 0.55 + gr, x, y);
  });
  // Wide planked oak loft floor
  fillRect(X0, 118, X1 - X0 + 1, 34, (x, y) => {
    const plank = ((y - 118) % 6 === 0);
    const seamX = (((x + (Math.floor((y - 118) / 6) * 29)) % 44) === 0);
    const gr = (hash2(Math.floor(x / 4), y) - 0.5) * 0.12;
    const lightPool = Math.max(0, 1 - Math.hypot((x - 88) / 48, (y - 132) / 22));
    let v = (plank || seamX ? 0.12 : 0.36) + lightPool * 0.42 + gr;
    return pick(FLOOR, v, x, y);
  });

  // 2. Exposed heavy timber ceiling beams & rafters
  fillRect(X0, Y0, X1 - X0 + 1, 12, (x, y) => {
    const gr = Math.sin(x * 0.08 + y * 0.4) * 0.08;
    return pick(WOOD, 0.32 - (y - Y0) * 0.02 + gr, x, y);
  });
  for (const bx of [26, 60, 96, 130]) {
    fillRect(bx, Y0, 9, 18, (x, y) => pick(WOOD, x < bx + 3 ? 0.50 : 0.22, x, y));
  }

  // 3. Tall floor-to-ceiling wooden bookcases packed with richly textured antique leather volumes (left & center)
  const shelfX0 = 19, shelfX1 = 92;
  const shelfYs = [24, 43, 62, 81, 100, 119];
  // Back recessed walnut panel
  fillRect(shelfX0, 22, shelfX1 - shelfX0, 98, (x, y) => pick(WOOD, 0.12 + (hash2(x, y) - 0.5) * 0.05, x, y));
  // Shelves & crammed books with gold-leaf spine bands
  for (let s = 0; s < shelfYs.length - 1; s++) {
    const syTop = shelfYs[s] + 4;
    const syBot = shelfYs[s + 1];
    let bx = shelfX0 + 3;
    let bIdx = s * 17;
    while (bx < shelfX1 - 6) {
      bIdx++;
      const bw = 4 + Math.floor(hash2(bIdx, s + 3) * 4.5);
      const bh = 12 + Math.floor(hash2(bIdx, s + 9) * 3.5);
      if (bx + bw > shelfX1 - 2) break;
      const pal = BOOKS[Math.floor(hash2(bIdx * 3, s * 7) * BOOKS.length)];
      const tilt = hash2(bIdx, s + 21) > 0.88 && bx < shelfX1 - 12 ? 1 : 0;
      const topY = syBot - bh;
      fillRect(bx, topY, bw, bh, (x, y) => {
        const u = (x - bx) / Math.max(1, bw - 1);
        const lit = 0.65 - u * 0.42 + (hash2(x, y) - 0.5) * 0.08;
        // Raised gold-leaf spine ribs!
        if ((y === topY + 3 || y === syBot - 4) && bw >= 4) return BRASS[3];
        if (tilt && y > topY + 2 && x === bx + 1) return pal[3];
        return pick(pal, lit, x, y);
      });
      bx += bw + (hash2(bIdx, s) > 0.8 ? 1 : 0);
    }
    // Horizontal plank shelf edge lip catching warm loft rim-light
    fillRect(shelfX0, shelfYs[s], shelfX1 - shelfX0, 4, (x, y) => {
      return pick(WOOD, y === shelfYs[s] ? 0.64 : y === shelfYs[s] + 1 ? 0.44 : 0.22, x, y);
    });
  }
  // Vertical bookcase dividers & outer pilasters
  for (const vx of [shelfX0 - 2, 54, shelfX1]) {
    fillRect(vx, 22, 4, 98, (x, y) => pick(WOOD, x === vx ? 0.58 : x === vx + 3 ? 0.16 : 0.36, x, y));
  }
  // Bottom solid plinth lip
  fillRect(shelfX0 - 2, 118, shelfX1 - shelfX0 + 6, 5, (x, y) => pick(WOOD, y < 120 ? 0.54 : 0.20, x, y));

  // Rolling wooden library ladder leaning quietly against tall bookshelves!
  for (let y = 26; y <= 122; y++) {
    const lx = Math.round(78 - (y - 26) * 0.12);
    put(lx, y, WOOD[5]); put(lx + 1, y, WOOD[3]);
    put(lx + 10, y, WOOD[5]); put(lx + 11, y, WOOD[2]);
    if ((y - 30) % 10 === 0 && y < 118) {
      fillRect(lx + 1, y, 10, 2, (xx, yy) => yy === y ? WOOD[6] : WOOD[2]);
    }
  }

  // 4. Tall sunlit arched multipane loft casement on the right wall
  const wx0 = 104, wx1 = 143, wy0 = 32, wy1 = 86;
  fillRect(wx0 - 2, wy0 - 2, wx1 - wx0 + 4, wy1 - wy0 + 4, WOOD[2]);
  for (let y = wy0; y <= wy1; y++) {
    for (let x = wx0; x <= wx1; x++) {
      // Soft arched top mask
      if (y < wy0 + 18) {
        const dx = (x - (wx0 + wx1) * 0.5) / 19.5;
        const dy = (y - (wy0 + 18)) / 18;
        if (dx * dx + dy * dy > 1) continue;
      }
      const isMullion = (x === 123 || x === 124 || y === 55 || y === 56 || y === 70 || y === 71);
      if (isMullion) {
        put(x, y, WOOD[1]);
      } else {
        const glow = 0.72 + (1 - (y - wy0) / (wy1 - wy0)) * 0.26;
        put(x, y, pick(SUN, glow, x, y));
      }
    }
  }
  // Wooden sill shelf catching hot golden highlight
  fillRect(wx0 - 4, wy1 + 1, wx1 - wx0 + 8, 5, (x, y) => pick(WOOD, y < wy1 + 3 ? 0.78 : 0.28, x, y));

  // 5. Warm bookbinder's workbench beneath sunlit casement with brass screw press, stacked paper & open book
  // Bench heavy legs
  fillRect(98, 99, 6, 30, (x, y) => pick(WOOD, x < 100 ? 0.56 : 0.22, x, y));
  fillRect(136, 99, 6, 30, (x, y) => pick(WOOD, x < 138 ? 0.50 : 0.18, x, y));
  // Lower shelf holding rolled leather hides & parchment
  fillRect(102, 118, 36, 3, WOOD[3]);
  fillRect(107, 113, 18, 5, (x, y) => pick(BOOKS[0], y < 115 ? 0.65 : 0.25, x, y));
  // Bench tabletop glowing warmly from sunbeam
  fillRect(93, 94, 54, 7, (x, y) => pick(WOOD, y < 96 ? 0.88 : y < 99 ? 0.54 : 0.24, x, y));
  // Classic antique brass bookbinding screw press perched on right end of bench
  fillRect(126, 86, 17, 8, (x, y) => pick(BRASS, 0.35 + (x < 134 ? 0.2 : 0), x, y));
  fillRect(128, 76, 3, 12, BRASS[3]);
  fillRect(138, 76, 3, 12, BRASS[2]);
  fillRect(126, 75, 17, 3, BRASS[4]);
  fillRect(133, 66, 3, 14, BRASS[4]);
  fillRect(127, 66, 15, 2, BRASS[4]);
  // Stacked crisp folded paper signatures beside press
  fillRect(107, 88, 16, 6, (x, y) => (y % 2 === 0) ? PAPER[3] : PAPER[1]);
  // Open cream book lying flat right in the golden sun puddle!
  fillRect(96, 90, 14, 4, (x, y) => x === 103 ? WOOD[2] : y === 90 ? PAPER[4] : PAPER[2]);
  // Small turned wooden stool tucked cleanly near front center-left
  fillRect(79, 112, 16, 4, (x, y) => pick(WOOD, y === 112 ? 0.72 : 0.36, x, y));
  fillRect(81, 116, 3, 13, WOOD[3]);
  fillRect(90, 116, 3, 13, WOOD[1]);
  fillRect(82, 122, 10, 2, WOOD[2]);

  // Crisp rounded vignette wooden border frame + dark selective outer outline
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!inRoundedFrame(x, y)) continue;
      // Thin inner beveled frame edge (2px thickness)
      const isBorder = !inRoundedFrame(x - 2, y) || !inRoundedFrame(x + 2, y) || !inRoundedFrame(x, y - 2) || !inRoundedFrame(x, y + 2);
      const isEdge = !inRoundedFrame(x - 1, y) || !inRoundedFrame(x + 1, y) || !inRoundedFrame(x, y - 1) || !inRoundedFrame(x, y + 1);
      if (isEdge) base[y * N + x] = y > 90 ? OUT_D : OUT_M;
      else if (isBorder) base[y * N + x] = y < 40 ? WOOD[6] : WOOD[2];
    }
  }
  const STATIC_ROOM = new Uint32Array(base);

  // Floating golden dust motes lazily rising & shimmering inside diagonal sunbeam
  const motes = [];
  for (let i = 0; i < 26; i++) {
    motes.push({
      u: hash2(i, 11),
      v: hash2(i, 23),
      spd: 1 + (i % 2),
      ph: hash2(i, 37) * Math.PI * 2,
      bright: i % 3 === 0
    });
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ph = p * Math.PI * 2;
    out.set(STATIC_ROOM);

    // 1. Diagonal warm volumetric golden sunlight shafts slanting cleanly from tall casement onto workbench & oak floor!
    const pulse = 0.90 + Math.sin(ph) * 0.10;
    for (let y = 34; y <= 144; y++) {
      const drop = (y - 34) / 110;
      const beamL = 104 - drop * 66;
      const beamR = 142 - drop * 44;
      for (let x = Math.max(X0 + 3, Math.floor(beamL)); x <= Math.min(X1 - 3, Math.ceil(beamR)); x++) {
        if (!inRoundedFrame(x, y)) continue;
        // Soft Bayer checkerboard translucent sunlight tint (strictly alpha=255!)
        const edge = Math.min((x - beamL) / 8, (beamR - x) / 8, 1);
        const mask = edge * pulse * (1 - drop * 0.35);
        // Subtle pane mullion shadow stripe running diagonally inside beam
        const stripe = Math.abs((x - (beamL + beamR) * 0.5)) < 2.2 ? 0.45 : 1.0;
        const dVal = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
        if (dVal < mask * stripe * 0.36) {
          out[y * N + x] = dVal < mask * stripe * 0.14 ? SUN[4] : SUN[2];
        }
      }
    }

    // 2. Drifting sparkling golden dust motes dancing inside the sunbeam
    for (const m of motes) {
      const drop = (m.v + p * 0.5 * m.spd) % 1;
      const beamL = 104 - drop * 66;
      const beamR = 142 - drop * 44;
      const mx = Math.round(beamL + m.u * (beamR - beamL) + Math.sin(ph * 2 + m.ph) * 3.5);
      const my = Math.round(38 + drop * 96);
      if (mx <= X0 + 3 || mx >= X1 - 3 || my <= Y0 + 3 || my >= Y1 - 3 || !inRoundedFrame(mx, my)) continue;
      const tw = 0.5 + 0.5 * Math.sin(ph * 2 + m.ph);
      if (tw > 0.35) {
        out[my * N + mx] = m.bright || tw > 0.78 ? SUN[5] : SUN[3];
        if (m.bright && tw > 0.85 && mx + 1 < X1 - 2) {
          out[my * N + mx + 1] = SUN[3];
          out[(my - 1) * N + mx] = SUN[3];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return old_bookbindery_loft_hi;
}
]);
