window.pixelBatch("7021-hi",[
function(){
const braille_refresh_display_hi = (() => {
  // 点字ディスプレイ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.55) {
    const idx = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // Rich cool gunmetal, brushed aluminum bezel, matte charcoal tray, ivory tactile pins
  const chassis = R("#1a1e29", "#242a38", "#30384b", "#3d475e", "#4b5772", "#5c6987", "#6f7f9f", "#8798b8", "#a4b4d1", "#c5d2e8");
  const alu = R("#2d3444", "#424c62", "#5b6782", "#7885a1", "#98a6c1", "#bac7dd", "#dce4f2", "#f4f7fc");
  const keyCap = R("#1b202b", "#282f3f", "#3a4459", "#4f5b75", "#697795", "#8a98b6", "#b6c3dc", "#e2e9f5");
  const pinRamp = R("#4c566d", "#6d7891", "#919cb5", "#b6c0d6", "#d4dced", "#e8eef7", "#f5f8fd", "#ffffff");
  const ledOff = R("#152c26", "#1e4b3c", "#2d7b5a");
  const ledOn = R("#1d5a42", "#2ea36e", "#56d892", "#9ff5c4", "#e6fff0");
  const outDark = hex("#11141d");
  const outMid = hex("#222838");
  const outRim = hex("#384259");

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    base[y * N + x] = c;
    occ[y * N + x] = 1;
  }

  function fillQuad(pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const c = fn(x, y);
          if (c) setPx(x, y, c);
        }
      }
    }
  }

  function roundRect(x0, y0, w, h, r, fn) {
    for (let y = Math.floor(y0); y < Math.ceil(y0 + h); y++) {
      for (let x = Math.floor(x0); x < Math.ceil(x0 + w); x++) {
        const cx = clamp(x, x0 + r, x0 + w - 1 - r);
        const cy = clamp(y, y0 + r, y0 + h - 1 - r);
        if (Math.hypot(x - cx, y - cy) <= r + 0.25) {
          const c = fn(x, y);
          if (c) setPx(x, y, c);
        }
      }
    }
  }

  // Coiled/arched USB handle cord looping behind top edge
  function drawCord() {
    const steps = 180;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = 52 + u * 60 + Math.sin(u * Math.PI * 3) * 1.4;
      const y = 48 - Math.pow(Math.sin(u * Math.PI), 0.78) * 18 + Math.cos(u * Math.PI * 2) * 2.2;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.9) {
            const px = Math.round(x + dx), py = Math.round(y + dy);
            const lit = clamp(0.62 - dy * 0.16 - dx * 0.08 - (d / 3) * 0.22 + (Math.sin(i * 0.55) * 0.08), 0, 1);
            setPx(px, py, pick(chassis, lit, px, py, 0.35));
          }
        }
      }
    }
    // Plug collars on left and right where cord joins back edge
    for (const bx of [52, 112]) {
      roundRect(bx - 4, 44, 9, 8, 2, (x, y) => {
        const v = 0.25 + (1 - (x - (bx - 4)) / 9) * 0.35 + (y < 47 ? 0.2 : -0.1);
        return pick(alu, v, x, y, 0.3);
      });
    }
  }
  drawCord();

  // Four rubberized base feet under front and sides
  for (const [fx, fy, fw, fh] of [[24, 120, 18, 8], [122, 120, 18, 8], [46, 121, 10, 6], [108, 121, 10, 6]]) {
    roundRect(fx, fy, fw, fh, 2, (x, y) => {
      const v = 0.14 + (1 - (y - fy) / fh) * 0.22 + (x - fx < fw * 0.5 ? 0.06 : -0.05);
      return pick(chassis, v, x, y, 0.3);
    });
  }

  // Main angled perspective top housing (trapezoid tapering slightly at back)
  fillQuad([[24, 49], [140, 49], [149, 107], [15, 107]], (x, y) => {
    const ty = (y - 49) / 58;
    const hw = 58 + ty * 9;
    const tx = (x - (82 - hw)) / (hw * 2);
    const grain = (hash2(x, y) - 0.5) * 0.055;
    let v = 0.58 - ty * 0.24 - tx * 0.16 + grain;
    // Bevel highlight near top back edge and side flanks
    if (ty < 0.07) v += 0.20;
    if (tx < 0.05) v += 0.14;
    if (tx > 0.94) v -= 0.15;
    if (ty > 0.92) v += 0.09;
    // Side palm rest subtle sheen
    if (tx < 0.11 || tx > 0.89) {
      return pick(alu, clamp(v * 0.95 + 0.06, 0, 1), x, y, 0.45);
    }
    return pick(chassis, v, x, y, 0.45);
  });

  // Top metallic trim bar behind key area
  fillQuad([[27, 52], [137, 52], [138, 57], [26, 57]], (x, y) => {
    const tx = (x - 26) / 112;
    const ty = (y - 52) / 5;
    const brush = (hash2(Math.floor(x / 3), y) - 0.5) * 0.07;
    return pick(alu, 0.72 - ty * 0.32 - tx * 0.18 + brush, x, y, 0.35);
  });

  // Recessed matte dark instrument deck holding Perkins keys & braille cells
  fillQuad([[30, 58], [134, 58], [139, 98], [25, 98]], (x, y) => {
    const ty = (y - 58) / 40;
    const tx = (x - 28) / 108;
    let v = 0.18 + ty * 0.10 - tx * 0.06 + (hash2(x, y) - 0.5) * 0.04;
    if (ty < 0.08) v -= 0.11; // top lip shadow
    if (tx < 0.03) v -= 0.08;
    if (ty > 0.92) v += 0.10;
    return pick(chassis, v, x, y, 0.4);
  });

  // Side sculpted cheeks (slightly raised glossy shoulders)
  fillQuad([[18, 51], [27, 52], [23, 104], [14, 103]], (x, y) => {
    const ty = (y - 51) / 53;
    const tx = (x - 16) / 10;
    return pick(chassis, 0.70 - ty * 0.28 + (tx < 0.5 ? 0.10 : -0.10), x, y, 0.35);
  });
  fillQuad([[137, 52], [146, 51], [150, 103], [141, 104]], (x, y) => {
    const ty = (y - 51) / 53;
    const tx = (x - 137) / 10;
    return pick(chassis, 0.48 - ty * 0.26 - tx * 0.12, x, y, 0.35);
  });

  // Front vertical beveled face of display unit
  fillQuad([[14, 105], [150, 105], [147, 121], [17, 121]], (x, y) => {
    const ty = (y - 105) / 16;
    const tx = (x - 14) / 136;
    const brush = (hash2(Math.floor(x / 4), y) - 0.5) * 0.05;
    let v = 0.42 - ty * 0.24 - tx * 0.10 + brush;
    if (ty < 0.16) v += 0.26;
    if (ty > 0.80) v -= 0.16;
    return pick(chassis, v, x, y, 0.4);
  });

  // Front sculpted wrist-rest / port slot lip details
  roundRect(26, 111, 22, 6, 1, (x, y) => pick(chassis, y < 113 ? 0.08 : 0.20, x, y, 0.2));
  roundRect(116, 111, 22, 6, 1, (x, y) => pick(chassis, y < 113 ? 0.08 : 0.20, x, y, 0.2));
  // Subtle recessed USB port cavity on left front corner
  roundRect(30, 113, 10, 3, 0, (x, y) => y === 113 ? hex("#0b0e14") : hex("#252d3c"));
  // Recessed thumb-pan buttons on front edge flanking center LED
  for (const bx of [54, 65, 89, 100]) {
    roundRect(bx, 110, 9, 6, 1, (x, y) => {
      const ty = (y - 110) / 6;
      return pick(alu, 0.52 - ty * 0.26 - ((x - bx) / 9) * 0.10, x, y, 0.3);
    });
  }
  // Tiny horizontal ventilation grooves on upper cheeks
  for (let gx = 0; gx < 3; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      setPx(20 + gx, 62 + gy * 7, hex("#161a24"));
      setPx(20 + gx, 63 + gy * 7, hex("#4a556e"));
      setPx(141 + gx, 62 + gy * 7, hex("#161a24"));
      setPx(141 + gx, 63 + gy * 7, hex("#3c465c"));
    }
  }

  // Perkins-style ergonomic input keys (top row curving slightly above braille strip)
  const keyRows = [
    { x: 34, y: 60, w: 12, h: 7 }, { x: 48, y: 60, w: 12, h: 7 },
    { x: 62, y: 60, w: 12, h: 7 }, { x: 76, y: 60, w: 12, h: 7 },
    { x: 90, y: 60, w: 12, h: 7 }, { x: 104, y: 60, w: 12, h: 7 },
    { x: 118, y: 60, w: 12, h: 7 }
  ];
  for (const k of keyRows) {
    // Key socket shadow
    roundRect(k.x - 1, k.y - 1, k.w + 2, k.h + 3, 1, () => hex("#12151e"));
    // Raised beveled keycap
    roundRect(k.x, k.y, k.w, k.h, 1, (x, y) => {
      const ty = (y - k.y) / k.h;
      const tx = (x - k.x) / k.w;
      let v = 0.68 - ty * 0.40 - tx * 0.14;
      if (ty < 0.22) v += 0.22;
      if (ty > 0.78) v -= 0.18;
      return pick(keyCap, v, x, y, 0.35);
    });
  }

  // Small silver cursor-routing buttons directly above each braille cell
  const cellCount = 12;
  const cellX = (i) => 30 + i * 8.7;
  for (let i = 0; i < cellCount; i++) {
    const cx = Math.round(cellX(i));
    roundRect(cx + 1, 70, 5, 4, 1, (x, y) => {
      const ty = (y - 70) / 4;
      return pick(alu, 0.70 - ty * 0.40, x, y, 0.25);
    });
    // Dark recessed braille cell block housing 2x4 tactile pin holes
    roundRect(cx, 76, 7, 19, 1, (x, y) => {
      const ty = (y - 76) / 19;
      return pick(chassis, 0.08 + ty * 0.08 + (x === cx ? 0.04 : 0), x, y, 0.2);
    });
    // Separator ridge between adjacent cells
    if (i < cellCount - 1) {
      for (let y = 76; y < 95; y++) setPx(cx + 7, y, hex("#323a4c"));
    }
  }

  // Crisp selective outer border around the static base silhouette
  const sprite = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) {
        sprite[i] = base[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        sprite[i] = y > 110 ? outDark : y < 52 ? outRim : outMid;
      }
    }
  }
  // Subtle underside grounding shadow line
  for (let y = 120; y < 130; y++) {
    for (let x = 18; x < 146; x++) {
      const i = y * N + x;
      if (!sprite[i] && y > 121 && (occ[i - N] || occ[i - 2 * N])) {
        sprite[i] = outDark;
      }
    }
  }

  // Realistic Braille pin wave pattern (2 cols x 4 rows per cell = 12 cells)
  const patterns = [
    [1,0,1,0,1,1,0,0], [1,1,0,1,0,0,0,0], [0,1,1,1,1,0,0,0], [1,0,1,1,0,1,0,0],
    [1,1,1,0,0,1,0,0], [0,1,1,0,1,1,0,0], [1,0,0,1,1,1,0,0], [1,1,1,1,0,0,0,0],
    [0,1,0,1,1,1,0,0], [1,0,1,1,1,0,0,0], [1,1,0,1,1,0,0,0], [0,1,1,1,0,1,0,0]
  ];

  function drawPin(buf, px, py, lift) {
    // Deep machined socket recess hole
    const sock = hex("#0b0e16");
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const x = px + dx, y = py + dy;
        if (x >= 0 && x < N && y >= 0 && y < N) buf[y * N + x] = sock;
      }
    }
    if (lift <= 0.42) {
      // Lowered pin sits dimly recessed so raised dots form unmistakable ripples
      buf[py * N + px] = pinRamp[0];
      return;
    }
    const h = Math.round(((lift - 0.35) / 0.65) * 3.8);
    if (h >= 1) {
      buf[(py + 1) * N + px + 1] = hex("#080b11");
    }
    for (let s = 0; s < h; s++) {
      const sy = py - s;
      buf[sy * N + px - 1] = pinRamp[1];
      buf[sy * N + px] = pinRamp[3];
      buf[sy * N + px + 1] = pinRamp[0];
    }
    const ty = py - h;
    buf[(ty - 1) * N + px] = pinRamp[7];
    buf[ty * N + px - 1] = pinRamp[6];
    buf[ty * N + px] = pinRamp[7];
    buf[ty * N + px + 1] = pinRamp[2];
    if (h >= 2) buf[(ty + 1) * N + px] = pinRamp[4];
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.set(sprite);

    // Animate pins rippling smoothly left-to-right across the 12 tactile cells
    for (let i = 0; i < cellCount; i++) {
      const cx = Math.round(cellX(i));
      const pat = patterns[i];
      const wave = 0.5 + 0.5 * Math.sin(phase * 2 - i * 0.55);
      const pulse = Math.pow(wave, 1.35);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 2; c++) {
          const baseActive = pat[r * 2 + c];
          const py = 78 + r * 4;
          const px = cx + 2 + c * 3;
          const local = clamp((baseActive ? 0.55 : 0.08) + 0.65 * Math.sin(phase * 2 - i * 0.52 - r * 0.25) * (baseActive ? 0.72 : 0.48), 0, 1);
          const lift = Math.max(baseActive ? 0.28 + pulse * 0.72 : local * 0.85, 0);
          drawPin(out, px, py, lift);
        }
      }
    }

    // Center green status LED pulsing gently on front panel
    const glow = 0.5 + 0.5 * Math.sin(phase * 2);
    const lx = 81, ly = 113;
    const ledSet = glow > 0.35 ? ledOn : ledOff;
    for (let dy = -1; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx / 2.2, dy / 1.8);
        if (d <= 1.05) {
          const v = clamp(glow * 0.7 + (1 - d) * 0.45, 0, 1);
          out[(ly + dy) * N + (lx + dx)] = ledSet[clamp(Math.floor(v * ledSet.length), 0, ledSet.length - 1)];
        }
      }
    }
    if (glow > 0.55) out[(ly - 1) * N + lx - 1] = ledOn[4];

    // Subtle specular glint sweeping across the brushed aluminum bezel bar (y=53..55)
    const sweepX = Math.round(30 + ((t / 48) * 124));
    for (let dx = -8; dx <= 8; dx++) {
      const gx = sweepX + dx;
      if (gx >= 28 && gx <= 136) {
        const k = 1 - Math.abs(dx) / 9;
        if (k > 0.35) {
          const idx = 53 * N + gx;
          if (k > 0.72) out[idx] = alu[7];
          else out[idx] = alu[6];
          out[54 * N + gx] = k > 0.65 ? alu[6] : alu[5];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return braille_refresh_display_hi;
},
function(){
const monk_strap_dress_shoe_hi = (() => {
  // 銀バックルの革モンク靴　12fps・42コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v)
         + hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Deep glossy chestnut-espresso leather with warm amber highlights & tan interior
  const leather = R("#220e10", "#341614", "#492017", "#612c1b", "#7a3b20", "#954d27", "#b26331", "#cc7c40", "#e2995a", "#f1bc85", "#fae0bc");
  const lining = R("#402116", "#663722", "#8f5433", "#b87a4e", "#dba371", "#f0c99a");
  const sole = R("#160f13", "#24191e", "#342429", "#4a3335", "#654742", "#876152", "#aa8268");
  const silver = R("#262f3e", "#434f64", "#687690", "#8e9eb7", "#b6c4da", "#d8e2f0", "#eef3fa", "#ffffff");
  const outD = hex("#1b0b0c");
  const outM = hex("#3a1914");

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const maskToe = new Uint8Array(N * N); // pixels eligible for mirror-shine sweep
  const maskBuckle = new Uint8Array(N * N);

  function setPx(x, y, c, toe = 0, bk = 0) {
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    const i = y * N + x;
    base[i] = c; occ[i] = 1;
    maskToe[i] = toe;
    maskBuckle[i] = bk;
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) fn(x, y);
      }
    }
  }

  // Grounding contact shadow strip tucked neatly under heel and forefoot sole
  for (let y = 117; y <= 124; y++) {
    for (let x = 18; x <= 146; x++) {
      if (x > 55 && x < 72 && y > 120) continue; // open subtle arch lift
      const d = Math.hypot((x - 82) / 64, (y - 120) / 3.4);
      if (d <= 0.96) setPx(x, y, hex("#1a0e13"));
    }
  }

  // 1. Dark stacked leather heel + forefoot rubber/leather sole profile
  const solePts = [
    [22, 100], [54, 101], [63, 106], [85, 109], [116, 109],
    [141, 104], [147, 107], [143, 113], [122, 118], [82, 118],
    [60, 111], [54, 118], [21, 118], [19, 108]
  ];
  poly(solePts, (x, y) => {
    // Stacked horizontal heel grain layers on left heel block
    const isHeel = x < 55;
    const layer = isHeel ? ((y % 3 === 0) ? -0.16 : 0.08) : 0;
    const ty = (y - 101) / 18;
    const topRim = y <= 104 || (x > 64 && x < 140 && y <= 111) ? 0.24 : 0;
    let v = 0.34 - ty * 0.22 + layer + topRim + (hash2(x, y) - 0.5) * 0.06;
    // Fine tan welt stitching dash line right along upper edge of sole
    if (y === (isHeel ? 102 : Math.round(108 + (x < 85 ? (x - 63) * 0.12 : 0) - (x > 116 ? (x - 116) * 0.15 : 0))) && (x % 4 < 2) && x > 24 && x < 142) {
      setPx(x, y, sole[6]);
      return;
    }
    setPx(x, y, pick(sole, v, x, y, 0.4));
  });

  // 2. Interior warm tan leather collar lining visible inside ankle opening
  const openPts = [[27, 46], [42, 43], [59, 48], [72, 54], [61, 65], [38, 62], [25, 54]];
  poly(openPts, (x, y) => {
    const tx = (x - 25) / 47;
    const ty = (y - 43) / 22;
    const v = 0.72 - tx * 0.36 - ty * 0.42 + (hash2(x, y) - 0.5) * 0.06;
    setPx(x, y, pick(lining, v, x, y, 0.45));
  });

  // 3. Main sculpted leather upper (sleek refined silhouette with extended chisel toe)
  const upperPts = [
    [22, 101], [20, 82], [22, 62], [27, 47], [34, 52], [43, 59],
    [54, 62], [65, 56], [72, 51], [79, 54], [95, 64], [116, 75],
    [135, 82], [146, 88], [150, 96], [147, 106], [137, 109],
    [114, 111], [82, 111], [58, 105], [53, 102]
  ];
  poly(upperPts, (x, y) => {
    const nx = (x - 20) / 128;
    const ny = (y - 45) / 66;
    const pore = (hash2(x, y) - 0.5) * 0.05 + (snoise(x * 0.14, y * 0.14) - 0.5) * 0.09;

    // 3D cylindrical volume shading across quarter -> vamp -> rounded toe dome
    let light = 0.42 + (1 - ny) * 0.36 - nx * 0.08 + pore;

    // Rich curved highlight ridge along upper vamp slope & rounded heel curve
    const heelCup = Math.hypot((x - 32) / 20, (y - 84) / 24);
    if (heelCup < 1.0) light += (1 - heelCup) * 0.16;

    // Mirror-shined toe cap bulge!
    const toeD = Math.hypot((x - 126) / 24, (y - 91) / 17);
    let isToe = 0;
    if (x > 100 && y > 74) {
      isToe = toeD < 1.05 ? 1 : 0;
      light += Math.max(0, 1 - toeD) * 0.28;
      // Mirror gloss sharp top band on rounded toe dome
      if (y > 80 && y < 94 && x > 110 && x < 142) {
        const band = Math.exp(-Math.pow(((y - 87) + (x - 124) * 0.24) / 3.5, 2));
        light += band * 0.26;
      }
      // Deep bounce shadow along bottom toe curve right above welt
      if (y > 99) light -= 0.24 * ((y - 99) / 10);
    }

    // Subtle organic instep crease folds behind the toe cap
    if (x > 84 && x < 114 && y > 70 && y < 98) {
      const crease = Math.sin((x - y * 0.65) * 0.52);
      light += crease * 0.055;
    }

    // Collar rim highlight edge
    if (x < 68 && Math.abs(y - (49 + (x - 30) * 0.26)) < 3.5) {
      light += 0.16;
    }

    // Deep quarter panel seam curve separating heel counter from vamp
    const seamY = 58 + Math.pow((x - 24) / 48, 1.4) * 44;
    if (x > 22 && x < 76 && Math.abs(y - seamY) < 1.2) light -= 0.28;
    if (x > 22 && x < 76 && Math.abs(y - (seamY - 2)) < 0.9 && (x % 4 < 2)) light += 0.22;

    // Curved toe-cap seam stitch
    const toeSeamX = 104 + Math.sin((y - 76) * 0.09) * 8;
    if (y > 71 && y < 109 && Math.abs(x - toeSeamX) < 1.0) light -= 0.28;
    if (y > 71 && y < 109 && Math.abs(x - (toeSeamX - 2)) < 0.8 && (y % 4 < 2)) light += 0.20;

    // Slight AO under welt and strap
    if (y > 103) light -= 0.14;
    setPx(x, y, pick(leather, light, x, y, 0.48), isToe, 0);
  });

  // 4. Broad Monk Strap sweeping diagonally across the instep
  const strapPts = [[54, 62], [83, 52], [99, 64], [95, 79], [68, 86], [53, 76]];
  // Soft drop shadow cast by strap onto shoe quarter
  poly(strapPts.map(p => [p[0] + 1, p[1] + 4]), (x, y) => {
    const i = y * N + x;
    if (occ[i]) setPx(x, y, leather[0], 0, 0);
  });
  poly(strapPts, (x, y) => {
    const ty = (y - 54) / 30;
    const tx = (x - 54) / 44;
    let v = 0.56 - ty * 0.22 + tx * 0.10 + (hash2(x, y) - 0.5) * 0.04;
    // Rounded beveled leather edges along strap borders
    if (y < 60 || (x < 60 && y < 74)) v += 0.18;
    if (y > 80) v -= 0.22;
    // Neat double row of top-edge stitching along strap
    if (Math.abs((y - 56) - (x - 82) * 0.58) < 1.0 && ((x + y) % 4 < 2) && x > 78) v += 0.24;
    // Punched strap holes on right pointed tab
    for (const hx of [89, 93]) {
      if (Math.hypot(x - hx, y - 70) < 1.4) v = 0.05;
    }
    setPx(x, y, pick(leather, v, x, y, 0.4), 0, 0);
  });

  // 5. Gleaming brushed Silver / Chrome rectangular monk buckle with center prong
  const bkPts = [[64, 64], [83, 62], [86, 80], [67, 82]];
  // Dark metallic shadow under buckle
  poly(bkPts.map(p => [p[0] + 1, p[1] + 2]), (x, y) => {
    if (occ[y * N + x]) setPx(x, y, leather[0], 0, 0);
  });
  poly(bkPts, (x, y) => {
    const u = (x - 64) / 22;
    const v = (y - 62) / 20;
    // Hollow inner frame cutout showing leather strap passing through
    if (u > 0.24 && u < 0.76 && v > 0.22 && v < 0.78) {
      // Center chrome prong bar across middle
      if (Math.abs(v - 0.48) < 0.09) {
        const pv = 0.55 + (1 - u) * 0.35 - Math.abs(v - 0.46) * 1.4;
        setPx(x, y, pick(silver, pv, x, y, 0.25), 0, 1);
      }
      return;
    }
    // Chamfered brushed silver metallic bevel around frame
    let sv = 0.62 - u * 0.28 - v * 0.25 + (hash2(x, Math.floor(y / 2)) - 0.5) * 0.05;
    if (v < 0.20 || u < 0.20) sv += 0.28;
    if (v > 0.80 || u > 0.82) sv -= 0.16;
    setPx(x, y, pick(silver, sv, x, y, 0.32), 0, 1);
  });

  // Crisp selective colored outline
  const sprite = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) {
        sprite[i] = base[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        sprite[i] = y > 96 || x > 130 ? outD : outM;
      }
    }
  }

  function sparkle(buf, cx, cy, r) {
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) < r * 0.45 ? silver[7] : silver[5];
      if (cx + i >= 0 && cx + i < N) buf[cy * N + cx + i] = c;
      if (cy + i >= 0 && cy + i < N) buf[(cy + i) * N + cx] = c;
    }
    if (r >= 4) {
      buf[(cy - 1) * N + cx - 1] = silver[6];
      buf[(cy + 1) * N + cx + 1] = silver[6];
      buf[(cy - 1) * N + cx + 1] = silver[6];
      buf[(cy + 1) * N + cx - 1] = silver[6];
    }
  }

  return function(frame = 0) {
    const t = ((frame % 42) + 42) % 42;
    out.set(sprite);

    // Subtle mirror-gloss band sliding cleanly across the toe box & upper leather
    const sweepPos = 58 + (t / 42) * 116; // sweeps from buckle toward tip
    for (let y = 60; y <= 107; y++) {
      for (let x = 62; x <= 146; x++) {
        const i = y * N + x;
        if (!maskToe[i] && !maskBuckle[i]) continue;
        const diag = x + (y - 84) * 0.62;
        const dist = Math.abs(diag - sweepPos);
        if (maskToe[i] && dist < 8.5) {
          if (dist < 2.2) out[i] = leather[10];
          else if (dist < 4.8) out[i] = leather[9];
          else if (bayer(x, y) < 0.62) out[i] = leather[8];
        } else if (maskBuckle[i] && dist < 7.0) {
          if (dist < 2.5) out[i] = silver[7];
          else if (dist < 5.0) out[i] = silver[6];
        }
      }
    }

    // Crisp twinkle glint on buckle corner when sheen passes
    const bkGlint = Math.max(0, 1 - Math.abs(t - 6) / 5);
    if (bkGlint > 0.15) sparkle(out, 69, 66, Math.round(bkGlint * 6));

    // Secondary crisp mirror twinkle on toe dome tip when sheen arrives
    const toeGlint = Math.max(0, 1 - Math.abs(t - 26) / 6);
    if (toeGlint > 0.15) sparkle(out, 129, 86, Math.round(toeGlint * 7));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return monk_strap_dress_shoe_hi;
},
function(){
const shamisen_bachi_plectrum_hi = (() => {
  // 銀杏型の白い三味線ばち　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Polished ivory blade, warm tortoiseshell/rosewood butt cap, braided crimson silk cord
  const ivory = R("#82674d", "#9f8162", "#ba9d7e", "#d2b99b", "#e4d2b8", "#f0e5d1", "#f8f1e4", "#fcf8ef", "#ffffff");
  const bevel = R("#5c4432", "#7a5c44", "#9e7b5e", "#bf9d7b", "#dab995");
  const horn = R("#1a0e10", "#301616", "#4d221b", "#703423", "#964f30", "#bd7042", "#da9460");
  const silk = R("#450c18", "#6f1121", "#9b172b", "#c52037", "#e3394c", "#f4626c", "#fc9d9d");
  const outD = hex("#241412");
  const outL = hex("#593e2e");

  function halfWidth(v) {
    const u = clamp((v + 58) / 114, 0, 1);
    return 11 + Math.pow(1 - u, 1.85) * 44;
  }

  // Precompute upright bachi sprite once (fast rotation per frame -> <0.45ms!)
  const cx0 = 82, cy0 = 84;
  const src = new Uint32Array(N * N);
  const sOcc = new Uint8Array(N * N);
  const sBlade = new Uint8Array(N * N);

  for (let y = 16; y < N - 16; y++) {
    for (let x = 16; x < N - 16; x++) {
      const u = x - cx0;
      const v = y - cy0;
      const topEdge = -58 + Math.pow(u / 56, 2) * 5;
      const botEdge = 56 - Math.pow(u / 13.5, 2) * 2.5;
      const hw = halfWidth(v);

      const inFront = (v >= topEdge && v <= botEdge && Math.abs(u) <= hw);
      const uB = u - 4.2, vB = v - 3.8;
      const hwB = halfWidth(vB);
      const inSide = (!inFront && vB >= (-58 + Math.pow(uB / 56, 2) * 5) && vB <= (56 - Math.pow(uB / 13.5, 2) * 2.5) && Math.abs(uB) <= hwB);

      let inTassel = false;
      if (!inFront && !inSide && v > 27 && v < 46 && u > hw - 1 && u < hw + 15) {
        const td1 = Math.abs((u - hw) - (v - 29) * 0.85);
        const td2 = Math.abs((u - hw) - (v - 35) * 1.12);
        if ((td1 < 2.5 && u - hw < 13) || (td2 < 2.2 && u - hw < 10)) inTassel = true;
      }

      if (!inFront && !inSide && !inTassel) continue;
      const i = y * N + x;
      sOcc[i] = 1;

      if (inTassel) {
        src[i] = pick(silk, 0.45 + (36 - v) * 0.04 + (u - hw) * 0.02, x, y, 0.3);
        continue;
      }
      if (inSide) {
        if (vB > 41) src[i] = pick(horn, 0.16 + (uB > 0 ? 0.08 : 0.18), x, y, 0.3);
        else if (vB > 25 && vB < 40) src[i] = pick(silk, 0.18 + Math.sin((vB - 25) * 1.9) * 0.14, x, y, 0.3);
        else src[i] = pick(bevel, clamp(0.36 - (vB + 58) / 145 + (uB < 0 ? 0.28 : -0.05), 0, 1), x, y, 0.4);
        continue;
      }
      if (v > 40) {
        const mottle = Math.sin(u * 0.45 + v * 0.3) * 0.18 + (hash2(Math.floor(u), Math.floor(v / 2)) - 0.5) * 0.22;
        src[i] = pick(horn, 0.50 - (u / hw) * 0.28 + mottle + (v < 43 ? 0.16 : -0.08), x, y, 0.42);
      } else if (v > 25) {
        const ridge = 0.5 + 0.5 * Math.sin(((v - 25) / 15) * Math.PI * 5);
        const cyl = 0.22 + ridge * 0.46 - (u / hw) * 0.24 + Math.sin(u * 0.9 + v * 1.3) * 0.08;
        src[i] = (u < -hw * 0.3 && ridge > 0.85) ? silk[6] : pick(silk, cyl, x, y, 0.35);
      } else {
        const grain = Math.sin(u * 0.42 + v * 0.06) * 0.035 + (hash2(Math.floor(u), Math.floor(v / 3)) - 0.5) * 0.035;
        const uN = u / (hw || 1);
        const vN = (v - topEdge) / 86;
        let lv = 0.72 - uN * 0.22 - vN * 0.26 + grain;
        if (v - topEdge < 6.5) lv += 0.26 * (1 - (v - topEdge) / 6.5);
        if (v > 14) lv -= 0.16 * ((v - 14) / 12);
        lv += Math.exp(-Math.pow((uN + 0.35) / 0.38, 2)) * 0.11;
        src[i] = pick(ivory, lv, x, y, 0.42);
        sBlade[i] = 1;
      }
    }
  }

  // Selective colored outline baked straight onto upright sprite!
  const sprite = new Uint32Array(N * N);
  const bMask = new Uint8Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (sOcc[i]) {
        sprite[i] = src[i];
        bMask[i] = sBlade[i];
        continue;
      }
      if (sOcc[i - 1] || sOcc[i + 1] || sOcc[i - N] || sOcc[i + N]) {
        sprite[i] = y > 96 || x > 98 ? outD : outL;
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) < r * 0.45 ? ivory[8] : ivory[6];
      if (cx + i >= 2 && cx + i < N - 2) out[cy * N + cx + i] = c;
      if (cy + i >= 2 && cy + i < N - 2) out[(cy + i) * N + cx] = c;
    }
    if (r >= 4) {
      out[(cy - 1) * N + cx - 1] = ivory[7];
      out[(cy + 1) * N + cx + 1] = ivory[7];
      out[(cy - 1) * N + cx + 1] = ivory[7];
      out[(cy + 1) * N + cx - 1] = ivory[7];
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = (t / 48) * Math.PI * 2;
    const angle = -0.56 + Math.sin(p) * 0.14 + Math.sin(p * 2) * 0.04;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const sheenPos = -78 + (t / 48) * 164;
    const ox = 82, oy = 84;

    out.fill(0);
    // Tight bounding-box nearest-neighbor rotation (~0.35ms!)
    for (let y = 14; y < N - 14; y++) {
      const dy = y - oy;
      const row = y * N;
      for (let x = 14; x < N - 14; x++) {
        const dx = x - ox;
        const sx = Math.round(cx0 + dx * ca + dy * sa);
        const sy = Math.round(cy0 - dx * sa + dy * ca);
        if (sx < 14 || sx >= N - 14 || sy < 14 || sy >= N - 14) continue;
        const si = sy * N + sx;
        const c = sprite[si];
        if (!c) continue;
        if (bMask[si]) {
          const u = sx - cx0, v = sy - cy0;
          const bd = Math.abs(u * 0.85 + v * 0.52 - sheenPos);
          if (bd < 4.2) { out[row + x] = ivory[8]; continue; }
          if (bd < 8.5 && bayer(x, y) > bd / 9) { out[row + x] = ivory[7]; continue; }
        }
        out[row + x] = c;
      }
    }

    const g1 = Math.max(0, 1 - Math.abs(t - 18) / 6);
    if (g1 > 0.15) sparkle(Math.round(92 + Math.sin(p) * 6), Math.round(28 - Math.sin(p) * 4), Math.round(g1 * 8));
    const g2 = Math.max(0, 1 - Math.abs(t - 38) / 5);
    if (g2 > 0.15) sparkle(Math.round(28 + Math.sin(p) * 4), Math.round(62 + Math.sin(p) * 5), Math.round(g2 * 6));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shamisen_bachi_plectrum_hi;
},
function(){
const volcanic_pumice_raft_hi = (() => {
  // 海面に漂う軽石の浮き床　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v)
         + hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Volcanic pumice stone ramp & choppy cerulean ocean ramp
  const pumice = R("#2d313d", "#454b58", "#5f6572", "#797e8b", "#9296a1", "#abafb8", "#c2c5cc", "#d8dadf", "#eceef2", "#f7f8fb");
  const water = R("#0f2c5c", "#174382", "#1f5da6", "#2e7bc9", "#469ce0", "#6ec0f2", "#a5defc", "#e4f7ff");
  const outSea = hex("#0a1f42");
  const outStone = hex("#262b38");

  // Precompute vesicular pumice stones individually with crisp irregular pores & pits!
  const rocksDef = [
    { cx: 79, cy: 76, rx: 32, ry: 25, ph: 0.0, amp: 2.8, seed: 11 }, // hero back-center rock
    { cx: 44, cy: 84, rx: 22, ry: 17, ph: 1.1, amp: 3.1, seed: 23 }, // left large cluster
    { cx: 118, cy: 86, rx: 22, ry: 17, ph: 2.2, amp: 2.7, seed: 37 }, // right large cluster
    { cx: 30, cy: 96, rx: 14, ry: 11, ph: 3.1, amp: 3.4, seed: 53 }, // far-left stone
    { cx: 132, cy: 99, rx: 13, ry: 10, ph: 4.0, amp: 3.2, seed: 67 }, // far-right stone
    { cx: 61, cy: 104, rx: 18, ry: 14, ph: 4.9, amp: 3.0, seed: 83 }, // front-left bobber
    { cx: 101, cy: 107, rx: 14, ry: 10, ph: 5.5, amp: 3.3, seed: 97 } // front-right pebble
  ];

  // Generate organic lumpy boulder sprites with realistic vesicular pits
  const rockSprites = rocksDef.map((rk) => {
    const w = Math.ceil(rk.rx * 2 + 8);
    const h = Math.ceil(rk.ry * 2 + 8);
    const ox = Math.floor(w / 2), oy = Math.floor(h / 2);
    const buf = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);

    // Deterministic pit positions inside rock face
    const pits = [];
    const numPits = Math.round(rk.rx * rk.ry / 28) + 5;
    for (let p = 0; p < numPits; p++) {
      const a = hash2(rk.seed + p, 19) * Math.PI * 2;
      const dist = Math.sqrt(hash2(rk.seed + p, 41)) * 0.78;
      pits.push({
        x: Math.cos(a) * rk.rx * dist,
        y: Math.sin(a) * rk.ry * dist * 0.9,
        r: 1.3 + hash2(rk.seed + p, 73) * (rk.rx > 20 ? 3.2 : 1.9)
      });
    }

    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const dx = x - ox, dy = y - oy;
        const n1 = snoise((dx + rk.seed * 7) * 0.09, (dy + rk.seed * 3) * 0.09);
        const n2 = snoise((dx + rk.seed * 13) * 0.22, (dy + rk.seed * 5) * 0.22);
        const warp = 0.86 + n1 * 0.24 + (n2 - 0.5) * 0.12;
        const d = Math.hypot(dx / (rk.rx * warp), dy / (rk.ry * warp));
        if (d > 1.0) continue;

        const nx = dx / rk.rx;
        const ny = dy / rk.ry;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
        // Top-left studio light + micro vesicular bumpy texture
        let light = 0.22 + 0.68 * Math.max(0, -0.45 * nx - 0.58 * ny + 0.68 * nz) + (n2 - 0.5) * 0.16;

        // Wet darkened waterline near rock bottom
        if (ny > 0.55) light -= (ny - 0.55) * 0.72;
        // Subtle porous micro-stipple across pumice surface
        if (hash2(x + rk.seed * 3, y + rk.seed * 11) > 0.80) light -= 0.16;

        // Carve crisp shaded vesicular volcanic holes
        for (const pit of pits) {
          const pd = Math.hypot(dx - pit.x, dy - pit.y) / pit.r;
          if (pd < 0.92) {
            // Deep pore interior dark shadow on upper-left wall, lighter lower lip
            if (dx < pit.x + pit.r * 0.15 && dy < pit.y + pit.r * 0.15) light = 0.06;
            else light = Math.min(light, 0.24);
          } else if (pd < 1.28 && dy > pit.y) {
            light += 0.14;
          }
        }

        buf[y * w + x] = pick(pumice, light, x, y, 0.45);
        occ[y * w + x] = 1;
      }
    }

    // Selective dark slate outline around rock silhouette
    const finalBuf = new Uint32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (occ[i]) {
          finalBuf[i] = buf[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - w] || occ[i + w]) {
          finalBuf[i] = y > oy + 2 ? outStone : pumice[1];
        }
      }
    }
    return { rk, w, h, ox, oy, buf: finalBuf };
  });

  // Sort back-to-front by base Y
  rockSprites.sort((a, b) => a.rk.cy - b.rk.cy);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.fill(0);

    // 1. Choppy elliptical deep-blue ocean raft pad under the floating stones
    const wx = 82, wy = 104, rx = 68, ry = 22;
    for (let y = Math.floor(wy - ry - 4); y <= Math.ceil(wy + ry + 5); y++) {
      for (let x = Math.floor(wx - rx - 4); x <= Math.ceil(wx + rx + 4); x++) {
        const edgeWobble = Math.sin(x * 0.16 + phase * 2) * 1.4 + Math.cos(x * 0.09 - phase) * 1.2;
        const d = Math.hypot((x - wx) / (rx + edgeWobble), (y - wy) / (ry + Math.sin(x * 0.11 + phase) * 1.0));
        if (d > 1.05) continue;
        if (d > 0.99) {
          out[y * N + x] = outSea;
          continue;
        }
        // Rich rippling water surface waves + crisp white foam streaks
        const ripple = Math.sin(d * 18 - phase * 2) * 0.28 + Math.sin(x * 0.19 - y * 0.25 + phase) * 0.20;
        let wv = 0.28 + (1 - d) * 0.34 + ripple;
        if (d > 0.87) wv -= 0.18;
        else if (Math.abs(Math.sin(d * 14 - phase * 2)) > 0.92) wv += 0.24;
        // Little sparkling water glint crests in front
        if (y > 106 && Math.sin(x * 0.33 + phase * 2) > 0.94 && (x & 1) === 0) wv = 0.96;
        out[y * N + x] = pick(water, wv, x, y, 0.55);
      }
    }

    // 2. Render floating bobbing pumice rocks + expanding white foam waterline rings
    for (const sp of rockSprites) {
      const bob = Math.round(Math.sin(phase + sp.rk.ph) * sp.rk.amp);
      const cx = sp.rk.cx;
      const cy = sp.rk.cy + bob;

      // Dynamic expanding waterline foam ring wrapping beneath each rock
      const ringGrow = ((t / 48) + sp.rk.ph / (Math.PI * 2)) % 1;
      const rRx = sp.rk.rx * (0.95 + ringGrow * 0.26);
      const rRy = Math.max(5, sp.rk.ry * 0.36 * (0.92 + ringGrow * 0.30));
      const ry0 = sp.rk.cy + Math.round(sp.rk.ry * 0.72);
      for (let ang = 0; ang < 72; ang++) {
        const a = (ang / 72) * Math.PI * 2;
        if (Math.sin(a) < -0.15) continue; // front half visible
        const fx = Math.round(cx + Math.cos(a) * rRx);
        const fy = Math.round(ry0 + Math.sin(a) * rRy);
        if (fx >= 2 && fx < N - 2 && fy >= 2 && fy < N - 2 && out[fy * N + fx]) {
          out[fy * N + fx] = ringGrow < 0.45 ? water[7] : water[6];
        }
      }

      // Stamp precomputed rock sprite
      const xStart = cx - sp.ox;
      const yStart = cy - sp.oy;
      for (let sy = 0; sy < sp.h; sy++) {
        const dy = yStart + sy;
        if (dy < 2 || dy >= N - 2) continue;
        for (let sx = 0; sx < sp.w; sx++) {
          const c = sp.buf[sy * sp.w + sx];
          if (!c) continue;
          const dx = xStart + sx;
          if (dx >= 2 && dx < N - 2) out[dy * N + dx] = c;
        }
      }
    }

    // Extra crisp bright splash droplets / sea spray flecks gently hopping along rim
    for (let k = 0; k < 4; k++) {
      const f = ((t + k * 12) % 48) / 48;
      if (f < 0.4) {
        const p = f / 0.4;
        const sx = Math.round([38, 76, 110, 128][k] + (k % 2 ? 1 : -1) * p * 5);
        const sy = Math.round(108 - Math.sin(p * Math.PI) * 9);
        out[sy * N + sx] = water[7];
        if (sy + 1 < N - 2) out[(sy + 1) * N + sx] = water[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_pumice_raft_hi;
},
function(){
const historic_horse_trough_hi = (() => {
  // 石造りのレトロな馬の水飲み槽　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v)
         + hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.52) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Carved historic granite stone, subtle moss patina, aged brass spout, clear blue water
  const stone = R("#282c36", "#3d424e", "#535866", "#6c717e", "#858a96", "#9da2ad", "#b4b9c2", "#c8ccd4", "#dce0e7", "#eef1f5");
  const moss = R("#2e3c2e", "#46593f", "#647a54", "#82986b");
  const brass = R("#3d2812", "#614118", "#885d22", "#ae7b2e", "#d19b41", "#ecc064", "#f9de8e", "#fff4c9");
  const water = R("#14426b", "#1d5d8e", "#2b7fb8", "#47a3db", "#78c8f2", "#b3e5fc", "#ecfbff");
  const outD = hex("#1f232c");
  const outM = hex("#3a3f4a");

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    base[y * N + x] = c; occ[y * N + x] = 1;
  }

  function stoneShade(x, y, baseVal, mossy = 0) {
    const sp = (hash2(x, y) - 0.5) * 0.08 + (snoise(x * 0.16, y * 0.16) - 0.5) * 0.14;
    const val = baseVal + sp;
    if (mossy > 0.1 && snoise(x * 0.22 + 5, y * 0.22 - 3) > 1.0 - mossy) {
      return pick(moss, clamp(val * 0.85, 0, 1), x, y, 0.45);
    }
    return pick(stone, val, x, y, 0.48);
  }

  function rect(x0, y0, w, h, fn) {
    for (let y = Math.floor(y0); y < Math.ceil(y0 + h); y++) {
      for (let x = Math.floor(x0); x < Math.ceil(x0 + w); x++) {
        const c = fn(x, y);
        if (c) setPx(x, y, c);
      }
    }
  }

  // 1. Arched stone fountain post rising behind left side of trough
  for (let y = 30; y <= 68; y++) {
    for (let x = 23; x <= 57; x++) {
      // Domed finial top curve
      const topDy = y - 42;
      const dx = x - 40;
      if (y < 42 && Math.hypot(dx / 15, topDy / 12) > 1.0) continue;
      // Stepped cornice collar at y=44..48
      if (y >= 44 && y <= 48 && Math.abs(dx) > 17) continue;
      if (y > 48 && Math.abs(dx) > 15) continue;
      let v = 0.62 - (dx / 16) * 0.24 - ((y - 30) / 38) * 0.18;
      if (y >= 44 && y <= 46) v += 0.16;
      if (y === 48) v -= 0.18;
      setPx(x, y, stoneShade(x, y, v, y > 58 ? 0.35 : 0.15));
    }
  }
  // Recessed round medallion behind brass spout mount
  for (let y = 48; y <= 64; y++) {
    for (let x = 32; x <= 48; x++) {
      const d = Math.hypot(x - 40, y - 56);
      if (d < 7.2) {
        const v = d > 5.4 ? 0.28 : 0.56 - ((y - 56) / 14) * 0.22;
        setPx(x, y, stoneShade(x, y, v));
      }
    }
  }

  // 2. Stepped wide stone plinth base at bottom
  rect(18, 126, 128, 9, (x, y) => {
    const ty = (y - 126) / 9;
    let v = 0.42 - ty * 0.22 - ((x - 18) / 128) * 0.12;
    if (y === 126) v += 0.20;
    return stoneShade(x, y, v, 0.42);
  });
  rect(21, 120, 122, 6, (x, y) => {
    const ty = (y - 120) / 6;
    return stoneShade(x, y, 0.48 - ty * 0.24 - ((x - 21) / 122) * 0.10, 0.32);
  });

  // 3. Main trough stone basin body front wall
  rect(23, 74, 118, 46, (x, y) => {
    const ty = (y - 74) / 46;
    const tx = (x - 23) / 118;
    let v = 0.56 - ty * 0.26 - tx * 0.14;
    if (y < 78) v -= 0.18; // AO directly under overhanging molded lip
    if (y > 114) v -= 0.12;
    return stoneShade(x, y, v, ty > 0.72 ? 0.32 : 0.08);
  });

  // Carved recessed rectangular panel on front stone face with beveled frame
  rect(34, 83, 96, 30, (x, y) => {
    const l = x - 34, r = 129 - x, t = y - 83, b = 112 - y;
    const minD = Math.min(l, r, t, b);
    let v = 0.46 - ((y - 83) / 30) * 0.16 - ((x - 34) / 96) * 0.10;
    if (minD < 3) {
      if (t < 3 || l < 3) v = 0.22; // inner top/left bevel shadow
      else v = 0.68; // inner bottom/right bevel catching light
    }
    return stoneShade(x, y, v, t > 24 ? 0.25 : 0);
  });
  // Decorative carved stone rosette medallion in center of recessed panel
  for (let y = 89; y <= 107; y++) {
    for (let x = 73; x <= 91; x++) {
      const dx = x - 82, dy = y - 98;
      const d = Math.hypot(dx, dy);
      if (d > 8.8) continue;
      const ang = Math.atan2(dy, dx);
      const petal = Math.sin(ang * 8) * 1.4;
      let v = 0.54 - dy * 0.025 - dx * 0.015;
      if (d > 6.8 + petal * 0.3) v = 0.26;
      else if (d < 2.6) v = 0.68 - dy * 0.05;
      else if (Math.abs(Math.sin(ang * 4)) < 0.22) v -= 0.16;
      setPx(x, y, stoneShade(x, y, v));
    }
  }
  // Small corner rivet-fluted stone bosses flanking rosette
  for (const [bx, by] of [[42, 98], [122, 98]]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.8) setPx(bx + dx, by + dy, stoneShade(bx + dx, by + dy, d > 2.8 ? 0.28 : 0.64 - dy * 0.06));
      }
    }
  }

  // 4. Overhanging molded top granite rim framing a wider visible turquoise water basin
  rect(17, 68, 130, 8, (x, y) => {
    const ty = (y - 68) / 8;
    const tx = (x - 17) / 130;
    let v = 0.72 - ty * 0.28 - tx * 0.12;
    if (y === 68 || y === 69) v += 0.22;
    if (y === 75) v -= 0.26;
    return stoneShade(x, y, v);
  });
  // Back top perspective rim edge
  rect(23, 54, 118, 7, (x, y) => {
    const ty = (y - 54) / 7;
    return stoneShade(x, y, 0.76 - ty * 0.20 - ((x - 23) / 118) * 0.10);
  });
  // Left and right rim shoulders connecting back to front
  rect(17, 54, 11, 15, (x, y) => stoneShade(x, y, 0.78 - ((y - 54) / 15) * 0.18));
  rect(136, 54, 11, 15, (x, y) => stoneShade(x, y, 0.54 - ((y - 54) / 15) * 0.20));

  // Interior dark stone back wall visible just above waterline
  rect(28, 60, 108, 3, (x, y) => stoneShade(x, y, 0.22));

  // 5. Ornate curved aged-brass fountain spout projecting from left stone medallion over the water
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const sx = 41 + u * 23;
    const sy = 56 - Math.sin(u * Math.PI * 0.85) * 6.5 + u * u * 5.0;
    const rad = i < 6 ? 4.4 : i > 34 ? 2.6 : 2.8 + (1 - u) * 0.6;
    for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        if (Math.hypot(dx, dy) <= rad) {
          const lit = clamp(0.68 - dy * 0.22 - dx * 0.08 - u * 0.10, 0, 1);
          setPx(Math.round(sx + dx), Math.round(sy + dy), pick(brass, lit, Math.round(sx + dx), Math.round(sy + dy), 0.35));
        }
      }
    }
  }
  // Tiny decorative brass cross-valve tap handle on top of spout
  rect(47, 45, 3, 7, (x, y) => pick(brass, 0.75 - ((x - 47) / 3) * 0.4, x, y, 0.2));
  rect(42, 43, 13, 3, (x, y) => pick(brass, 0.82 - ((y - 43) / 3) * 0.35, x, y, 0.2));

  // Selective colored outline around granite silhouette
  const sprite = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) {
        sprite[i] = base[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        sprite[i] = y > 118 || x > 142 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.set(sprite);

    // 1. Animate clear rippling blue water pool inside the wider trough mouth (x=28..135, y=61..68)
    for (let y = 61; y <= 68; y++) {
      for (let x = 28; x <= 135; x++) {
        const dist = Math.abs(x - 64);
        const ripple = Math.sin(dist * 0.52 - phase * 2) * 0.34 + Math.cos(x * 0.21 + y * 0.7 - phase) * 0.18;
        let wv = 0.44 + ((68 - y) / 8) * 0.24 + ripple;
        if (y === 61) wv -= 0.24; // inner wall AO
        if (dist < 4 && Math.sin(phase * 4) > 0.2) wv += 0.34;
        if (ripple > 0.36) wv += 0.30;
        out[y * N + x] = pick(water, wv, x, y, 0.45);
      }
    }

    // 2. Crisp falling water stream/droplets from spout mouth (64, 58 -> 64, 67)
    for (let k = 0; k < 5; k++) {
      const f = ((t + k * 9.6) % 48) / 48;
      const dy = Math.round(57 + f * f * 10.5);
      if (dy <= 66) {
        out[dy * N + 64] = water[6];
        out[dy * N + 65] = water[5];
        if (f > 0.22) out[(dy - 1) * N + 64] = water[4];
      }
      if (f > 0.84) {
        out[65 * N + 63] = water[6];
        out[65 * N + 65] = water[6];
        out[64 * N + 64] = water[6];
      }
    }
    // Delicate shimmering specular stream thread hanging down from spout
    for (let sy = 58; sy <= 66; sy++) {
      if ((sy + Math.floor(t / 2)) % 3 !== 0) {
        out[sy * N + 64] = (sy % 2 === 0) ? water[6] : water[4];
      }
    }

    // 3. Expanding concentric splash ring glints on water surface
    for (let k = 0; k < 2; k++) {
      const rPhase = ((t + k * 24) % 48) / 48;
      const rx = Math.round(3 + rPhase * 22);
      const lx = 64 - rx, rxPos = 64 + rx;
      if (lx >= 29 && lx <= 134) out[66 * N + lx] = rPhase < 0.5 ? water[6] : water[5];
      if (rxPos >= 29 && rxPos <= 134) out[66 * N + rxPos] = rPhase < 0.5 ? water[6] : water[5];
    }

    // Subtle brass spout sheen glint pulsing along top curve
    const glintX = 46 + Math.round(Math.sin(phase) * 5 + 5);
    out[51 * N + glintX] = brass[7];
    out[52 * N + glintX] = brass[6];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return historic_horse_trough_hi;
},
function(){
const violet_mirror_shatter_fx_hi = (() => {
  // 紫水晶の鏡面が砕ける空間光　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const crystal = R("#1e0a36", "#321259", "#4a1d82", "#6829ad", "#893dd4", "#aa5cf2", "#c88aff", "#e2bdff", "#f4e6ff", "#ffffff");
  const edgeGlow = R("#5c1f9c", "#9c4fe8", "#d29eff", "#f7ebff", "#ffffff");
  const coreRamp = R("#6a24b5", "#aa5cf5", "#dab0ff", "#f2e0ff", "#ffffff");
  const outDark = hex("#18062c");

  // Precompute individual crisp faceted mirror shard sprites ONCE (ultra fast ~0.4ms/frame!)
  const defs = [
    { ang: -2.62, r0: 28, out: 14, spin: -0.18, pts: [[-14,-15], [14,-10], [16,8], [-2,14], [-14,2]] },
    { ang: -1.78, r0: 30, out: 15, spin:  0.16, pts: [[-11,-17], [10,-13], [14,7], [-6,14], [-15,1]] },
    { ang: -0.92, r0: 29, out: 13, spin: -0.18, pts: [[-13,-12], [13,-16], [17,4], [4,13], [-10,10]] },
    { ang: -0.14, r0: 31, out: 14, spin:  0.20, pts: [[-12,-10], [17,-13], [19,8], [2,14], [-13,4]] },
    { ang:  0.68, r0: 30, out: 14, spin: -0.16, pts: [[-10,-12], [15,-8], [16,13], [-6,16], [-13,1]] },
    { ang:  1.48, r0: 30, out: 15, spin:  0.15, pts: [[-14,-11], [10,-14], [14,14], [-8,16], [-17,-1]] },
    { ang:  2.26, r0: 29, out: 14, spin: -0.20, pts: [[-13,-13], [13,-10], [15,10], [-4,16], [-18,3]] },
    { ang:  3.02, r0: 30, out: 13, spin:  0.18, pts: [[-17,-10], [12,-14], [14,7], [-4,15], [-15,6]] }
  ];

  function bakeShard(pts, seed) {
    const S = 48;
    const h = 24;
    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) {
      const ly = y - h;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= ly && b[1] > ly) || (b[1] <= ly && a[1] > ly)) {
          xs.push(a[0] + (ly - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(2, Math.ceil(xs[i] + h));
        const xb = Math.min(S - 3, Math.floor(xs[i + 1] + h));
        for (let x = xa; x <= xb; x++) {
          const lx = x - h;
          let minD = 999, nearE = 0;
          for (let e = 0; e < pts.length; e++) {
            const p1 = pts[e], p2 = pts[(e + 1) % pts.length];
            const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
            const l2 = dx * dx + dy * dy || 1;
            const pr = clamp(((lx - p1[0]) * dx + (ly - p1[1]) * dy) / l2, 0, 1);
            const d = Math.hypot(lx - (p1[0] + pr * dx), ly - (p1[1] + pr * dy));
            if (d < minD) { minD = d; nearE = e; }
          }
          const facet = ((lx * 0.6 - ly * 0.5) / 22) * 0.34 + (nearE % 2 ? -0.10 : 0.12);
          let v = 0.44 + facet + (seed % 3 - 1) * 0.06;
          // Crisp mirror specular diagonal reflection band baked right onto shard!
          if (Math.abs(lx * 0.72 + ly * 0.68 - 2) < 3.6) v += 0.42;
          else if (Math.abs(lx * 0.72 + ly * 0.68 + 6) < 1.8) v += 0.22;
          if (lx * 0.25 + ly * 0.85 > 5 && minD > 3) v -= 0.20;
          const col = minD < 1.8
            ? (nearE < 2 ? edgeGlow[4] : edgeGlow[2])
            : minD < 3.3
              ? pick(crystal, v + (nearE < 2 ? 0.24 : -0.22), x, y, 0.3)
              : pick(crystal, v, x, y, 0.45);
          buf[y * S + x] = col;
          occ[y * S + x] = 1;
        }
      }
    }
    const finalBuf = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (occ[i]) { finalBuf[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) finalBuf[i] = outDark;
      }
    }
    return { S, h, buf: finalBuf };
  }

  const shardSprites = defs.map((d, i) => ({
    ...d,
    sp: bakeShard(d.pts, i)
  }));

  const splinters = [
    { ang: -2.20, r0: 44, out: 18 }, { ang: -1.35, r0: 46, out: 17 },
    { ang: -0.52, r0: 45, out: 19 }, { ang:  0.28, r0: 47, out: 18 },
    { ang:  1.10, r0: 45, out: 19 }, { ang:  1.88, r0: 44, out: 17 },
    { ang:  2.65, r0: 46, out: 18 }
  ];

  // Precompute static central star-flash distance/angle field for 64x64 box!
  const CS = 68, CH = 34;
  const cDist = new Float32Array(CS * CS);
  const cAng = new Float32Array(CS * CS);
  for (let y = 0; y < CS; y++) {
    for (let x = 0; x < CS; x++) {
      const dx = x - CH, dy = y - CH;
      cDist[y * CS + x] = Math.hypot(dx, dy);
      cAng[y * CS + x] = Math.atan2(dy, dx);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const u = t / 48;
    const burst = Math.pow(0.5 - 0.5 * Math.cos(u * Math.PI * 2), 0.72);
    const flash = Math.pow(Math.max(0, Math.sin(u * Math.PI * 2 - 0.2)), 2.2) * 0.55 + (1 - burst) * 0.45;

    out.fill(0);

    // 1. Stamp precomputed sharp crystal shards radially outward with subtle rotation!
    for (let i = 0; i < shardSprites.length; i++) {
      const sh = shardSprites[i];
      const rad = sh.r0 + sh.out * burst;
      const cx = 82 + Math.cos(sh.ang) * rad;
      const cy = 82 + Math.sin(sh.ang) * rad;
      const rot = sh.spin * burst;
      const ca = Math.cos(rot), sa = Math.sin(rot);
      const S = sh.sp.S, h = sh.sp.h, buf = sh.sp.buf;
      const y0 = Math.max(3, Math.floor(cy - h));
      const y1 = Math.min(N - 4, Math.ceil(cy + h));
      const x0 = Math.max(3, Math.floor(cx - h));
      const x1 = Math.min(N - 4, Math.ceil(cx + h));
      for (let y = y0; y <= y1; y++) {
        const dy = y - cy;
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          const sx = Math.round(h + dx * ca + dy * sa);
          const sy = Math.round(h - dx * sa + dy * ca);
          if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
            const c = buf[sy * S + sx];
            if (c) out[row + x] = c;
          }
        }
      }
    }

    // 2. Crisp flying diamond crystal splinters shooting outward!
    for (let i = 0; i < splinters.length; i++) {
      const sp = splinters[i];
      const rad = sp.r0 + sp.out * burst;
      const cx = Math.round(82 + Math.cos(sp.ang) * rad);
      const cy = Math.round(82 + Math.sin(sp.ang) * rad);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const md = Math.abs(dx) + Math.abs(dy);
          const px = cx + dx, py = cy + dy;
          if (px < 4 || py < 4 || px >= N - 4 || py >= N - 4) continue;
          if (md <= 2) out[py * N + px] = md === 0 ? crystal[9] : crystal[7];
          else if (md === 3) out[py * N + px] = crystal[4];
          else if (md === 4 && (Math.abs(dx) === 0 || Math.abs(dy) === 0)) out[py * N + px] = outDark;
        }
      }
    }

    // 3. Fast pre-indexed central blinding star-flash bursting through crystal gaps!
    const coreR = 13 + flash * 9;
    const baseX = 82 - CH, baseY = 82 - CH;
    for (let sy = 0; sy < CS; sy++) {
      const dy = baseY + sy;
      if (dy < 3 || dy >= N - 3) continue;
      const sRow = sy * CS;
      const dRow = dy * N;
      for (let sx = 0; sx < CS; sx++) {
        const d = cDist[sRow + sx];
        if (d > 33) continue;
        const a = cAng[sRow + sx];
        const r4 = Math.pow(Math.max(0, Math.cos(a * 4 + u * 1.57)), 8);
        const reach = coreR + r4 * (11 + flash * 12);
        if (d <= reach) {
          const norm = 1 - d / (reach + 0.01);
          if (norm > 0.14 || d < coreR * 0.85) {
            out[dRow + baseX + sx] = pick(coreRamp, clamp(norm * 1.15 + (d < 7 ? 0.5 : 0), 0, 1), baseX + sx, dy, 0.35);
          }
        }
      }
    }

    // Razor-sharp center cross ray!
    const spLen = Math.round(16 + flash * 16);
    for (let k = -spLen; k <= spLen; k++) {
      const c = Math.abs(k) < spLen * 0.6 ? crystal[9] : crystal[7];
      out[82 * N + 82 + k] = c;
      out[(82 + k) * N + 82] = c;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return violet_mirror_shatter_fx_hi;
},
function(){
const wooden_ball_drop_tree_hi = (() => {
  // 葉っぱを玉が転がる木製ツリー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.48) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Warm hardwood trunk/base + vivid painted beechwood rainbow leaf ramps
  const wood = R("#381f14", "#542e1c", "#744226", "#965a34", "#b87645", "#d49860", "#eab982", "#f6d7ac");
  const leafRamps = [
    R("#5a1812", "#8f2718", "#c43f22", "#e86333", "#f89359", "#fcc28e"), // warm vermilion-orange
    R("#5e3c0e", "#946112", "#c98b1a", "#edb42a", "#fbd45a", "#ffedb0"), // honey gold
    R("#163e22", "#226334", "#328d48", "#4cb85e", "#7dd67c", "#b8f0a8"), // emerald green
    R("#11345c", "#195291", "#2575c4", "#409ce6", "#76c4f6", "#bce6fd"), // cerulean blue
    R("#2a1b54", "#452c87", "#6644b8", "#8c66de", "#b695f2", "#dfcefc"), // royal violet
    R("#124242", "#1c6a64", "#29968c", "#45bfb0", "#7ee0d2", "#c0f5ec")  // jade teal
  ];
  const ballRed = R("#520e1e", "#87192f", "#bf283e", "#e64a58", "#fa8385", "#ffd6d2");
  const ballGold = R("#59320a", "#94570d", "#cf8414", "#f2b426", "#ffe064", "#fff8cb");
  const outD = hex("#24120c");
  const outM = hex("#452517");

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    base[y * N + x] = c; occ[y * N + x] = 1;
  }

  // 1. Turned wooden base saucer dish (y=118..141, wider & taller for ~80% occupancy)
  for (let y = 117; y <= 141; y++) {
    for (let x = 22; x <= 142; x++) {
      const dx = (x - 82) / 57;
      const dyRim = (y - 129) / 11;
      const dyTop = (y - 124) / 8.8;
      if (y >= 124 && Math.hypot(dx, dyRim) <= 1.0) {
        const grain = Math.sin(y * 0.8 + Math.sin(x * 0.08) * 1.6) * 0.08;
        const v = 0.44 - ((y - 124) / 17) * 0.28 - dx * 0.16 + grain;
        setPx(x, y, pick(wood, v, x, y, 0.42));
      } else if (Math.hypot(dx, dyTop) <= 1.0) {
        const d = Math.hypot(dx, dyTop);
        const grain = Math.sin(dx * 12 + d * 4) * 0.05;
        let v = d > 0.84 ? 0.72 - dx * 0.14 : 0.48 - dyTop * 0.12 - dx * 0.10 + grain;
        if (d > 0.72 && d <= 0.84) v -= 0.18;
        setPx(x, y, pick(wood, v, x, y, 0.45));
      }
    }
  }

  // 2. Central tapered hardwood trunk pole rising up to y=20
  for (let y = 22; y <= 126; y++) {
    const hw = 4.4 + ((y - 22) / 104) * 3.2;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const grain = (hash2(Math.floor(x), Math.floor(y / 3)) - 0.5) * 0.08;
      let v = 0.58 - u * 0.34 - ((y - 22) / 150) * 0.10 + grain;
      if (u < -0.55) v += 0.12;
      if (y > 120) v -= 0.18;
      setPx(x, y, pick(wood, v, x, y, 0.42));
    }
  }
  // Turned wooden ball finial perched atop trunk
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.8) {
        const nz = Math.sqrt(Math.max(0, 1 - (d / 6) * (d / 6)));
        const lit = 0.25 + 0.72 * Math.max(0, -0.45 * (dx / 6) - 0.55 * (dy / 6) + 0.7 * nz);
        setPx(82 + dx, 19 + dy, pick(wood, lit, 82 + dx, 19 + dy, 0.35));
      }
    }
  }

  // 3. Sleek gracefully tapered spiral painted wooden leaf paddles!
  const leaves = [
    { side:  1, y: 34, len: 26, wid: 6.5, ramp: leafRamps[0], slope:  0.19 },
    { side: -1, y: 46, len: 31, wid: 7.2, ramp: leafRamps[1], slope:  0.18 },
    { side:  1, y: 59, len: 36, wid: 7.8, ramp: leafRamps[2], slope:  0.17 },
    { side: -1, y: 73, len: 41, wid: 8.4, ramp: leafRamps[3], slope:  0.16 },
    { side:  1, y: 88, len: 46, wid: 8.8, ramp: leafRamps[4], slope:  0.15 },
    { side: -1, y: 102, len: 51, wid: 9.2, ramp: leafRamps[5], slope: 0.14 },
    { side:  1, y: 113, len: 55, wid: 8.6, ramp: leafRamps[0], slope: 0.12 }
  ];

  for (const lf of leaves) {
    // Draw thick beveled underside wood edge first, then painted top leaf slope!
    for (let u = 0; u <= lf.len; u++) {
      const t = u / lf.len;
      const x = 82 + lf.side * (5 + u);
      const yMid = lf.y + u * lf.slope - Math.sin(t * Math.PI) * 3.5;
      const hw = Math.max(1.5, Math.sin(Math.pow(t, 0.7) * Math.PI) * lf.wid);
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw + 4); dy++) {
        const y = Math.round(yMid + dy);
        const grain = (hash2(Math.floor(x / 2), y) - 0.5) * 0.08;
        if (dy > hw - 1.2) {
          // Painted lower edge / bevel thickness
          const v = 0.16 + (dy < hw + 1.5 ? 0.18 : 0) + (lf.side < 0 ? 0.08 : -0.05) + grain;
          setPx(x, y, pick(lf.ramp, v, x, y, 0.35));
        } else {
          // Smooth curved painted leaf surface + delicate dark central leaf vein groove
          let v = 0.66 - (dy / (hw + 1)) * 0.24 - t * 0.12 + (lf.side < 0 ? 0.06 : -0.04) + grain;
          if (Math.abs(dy) < 0.9 && t > 0.12 && t < 0.85) v -= 0.18;
          if (dy < -hw + 2.2) v += 0.20;
          setPx(x, y, pick(lf.ramp, v, x, y, 0.42));
        }
      }
    }
    // Small contact shadow painted onto trunk immediately beneath each leaf mount
    for (let sy = lf.y + 4; sy <= lf.y + 8; sy++) {
      for (let sx = 76; sx <= 88; sx++) {
        if (occ[sy * N + sx] && Math.abs(sx - 82) <= 5) {
          setPx(sx, sy, wood[1]);
        }
      }
    }
  }

  // Selective warm umber outline around base silhouette
  const sprite = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) {
        sprite[i] = base[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        sprite[i] = y > 110 ? outD : outM;
      }
    }
  }

  // Precompute continuous rolling path of marbles cascading leaf-to-leaf down into tray
  const pathPts = [];
  for (let i = 0; i < leaves.length; i++) {
    const lf = leaves[i];
    // Roll along top slope of leaf from trunk out to tip
    for (let s = 0; s <= 5; s++) {
      const u = (s / 5) * (lf.len - 2);
      const t = u / lf.len;
      const x = 82 + lf.side * (7 + u);
      const y = lf.y + u * lf.slope - Math.sin(t * Math.PI) * 3.5 - 6;
      pathPts.push([x, y]);
    }
    // Quick hop curve off the leaf tip to the next leaf on opposite side
    if (i < leaves.length - 1) {
      const nxt = leaves[i + 1];
      const last = pathPts[pathPts.length - 1];
      const dstX = 82 + nxt.side * 9;
      const dstY = nxt.y - 6;
      for (let s = 1; s <= 2; s++) {
        const f = s / 3;
        pathPts.push([last[0] + (dstX - last[0]) * f, last[1] + (dstY - last[1]) * f - Math.sin(f * Math.PI) * 3]);
      }
    }
  }
  // Roll gently around front saucer rim before fading into recycle loop
  const lastLeaf = pathPts[pathPts.length - 1];
  for (let s = 1; s <= 6; s++) {
    const f = s / 6;
    pathPts.push([lastLeaf[0] - f * 82, 125 + Math.sin(f * Math.PI) * 5]);
  }

  function drawMarble(cx, cy, r, ramp) {
    cx = Math.round(cx); cy = Math.round(cy);
    // Ground contact shadow pixel underneath
    for (let dx = -3; dx <= 3; dx++) {
      const sy = cy + r;
      if (sy >= 0 && sy < N && cx + dx >= 0 && cx + dx < N) {
        if (out[sy * N + cx + dx]) out[sy * N + cx + dx] = outD;
      }
    }
    // 1px dark rim + shaded sphere
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        const x = cx + dx, y = cy + dy;
        if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) continue;
        if (d <= r) {
          const nz = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r)));
          const lit = clamp(0.18 + 0.80 * Math.max(0, -0.45 * (dx / r) - 0.55 * (dy / r) + 0.72 * nz), 0, 1);
          out[y * N + x] = pick(ramp, lit, x, y, 0.35);
          if (dx === -2 && dy === -2) out[y * N + x] = ramp[5];
        } else if (d <= r + 0.85) {
          out[y * N + x] = outD;
        }
      }
    }
  }

  function samplePath(u) {
    const idx = u * (pathPts.length - 1);
    const i0 = Math.floor(idx);
    const i1 = Math.min(pathPts.length - 1, i0 + 1);
    const f = idx - i0;
    return [
      pathPts[i0][0] + (pathPts[i1][0] - pathPts[i0][0]) * f,
      pathPts[i0][1] + (pathPts[i1][1] - pathPts[i0][1]) * f
    ];
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(sprite);

    const u1 = (t / 48) % 1;
    const u2 = ((t + 24) / 48) % 1;
    const p1 = samplePath(u1);
    const p2 = samplePath(u2);

    // Draw higher marble first, lower marble in front
    if (p1[1] < p2[1]) {
      drawMarble(p1[0], p1[1], 5, ballRed);
      drawMarble(p2[0], p2[1], 5, ballGold);
    } else {
      drawMarble(p2[0], p2[1], 5, ballGold);
      drawMarble(p1[0], p1[1], 5, ballRed);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_ball_drop_tree_hi;
},
function(){
const compass_needle_imp_hi = (() => {
  // 方位盤を抱えた真鍮の小鬼　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Charming cobalt imp skin, deep indigo wings, ivory-gold horns, rich aged brass compass
  const skin = R("#1a224d", "#263675", "#354fa0", "#496dc4", "#6490e3", "#8cb5f5", "#bfd9fc");
  const wing = R("#151936", "#232a57", "#36407d", "#4f5ca3", "#707ec2");
  const horn = R("#4d331f", "#7d5837", "#ae8252", "#d8b075", "#f2d6a0", "#fff0ce");
  const brass = R("#2d1b0a", "#4f3011", "#764a17", "#9e6820", "#c4882b", "#e3ad45", "#f2cb68", "#fce49b");
  const dial = R("#877456", "#ab9676", "#c9b798", "#dfd0b4", "#efe5cf", "#faf4e6");
  const eyeGold = R("#87440f", "#d68215", "#ffcb2e", "#fff296");
  const redNeedle = R("#5e0d1a", "#9e1928", "#d92b37", "#f56363");
  const silNeedle = R("#394457", "#697994", "#a4b3cc", "#dfe7f5", "#ffffff");
  const outD = hex("#121329");
  const outB = hex("#2d1b0c");

  const tmp = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    tmp[y * N + x] = c; occ[y * N + x] = 1;
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          setPx(x, y, fn(x, y, u, v, z));
        }
      }
    }
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          setPx(x, y, fn(x, y));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    // Playful bouncy hop!
    const hop = Math.round(Math.abs(Math.sin(phase * 2)) * 6);
    const flap = Math.sin(phase * 4) * 5;
    const tailWag = Math.sin(phase * 2) * 5;
    // Frantic needle spinning searching for north, briefly quivering!
    const needleAng = phase * 3 + Math.sin(phase * 6) * 0.48;

    const by = -hop;
    tmp.fill(0); occ.fill(0);

    // 1. Larger expressive bat wings behind imp shoulders
    for (const s of [-1, 1]) {
      const pts = [
        [82 + s * 18, 68 + by],
        [82 + s * 54, 48 + by + flap],
        [82 + s * 48, 72 + by + flap * 0.6],
        [82 + s * 37, 67 + by + flap * 0.4],
        [82 + s * 33, 84 + by],
        [82 + s * 18, 86 + by]
      ];
      poly(pts, (x, y) => {
        const dx = Math.abs(x - 82);
        const rib = Math.abs(((y - (64 + by)) * 1.1) - (dx - 18) * 0.35) < 1.8 ? 0.20 : 0;
        const v = 0.28 + (1 - dx / 56) * 0.45 + (y < 66 + by ? 0.14 : -0.10) + rib;
        return pick(wing, v, x, y, 0.45);
      });
    }

    // 2. Curly cobalt tail with tiny spade tip peeking out right side
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const tx = 100 + u * 26 + Math.sin(u * 4.5) * 4;
      const ty = 114 + by - Math.pow(u, 1.3) * 18 + tailWag * u;
      oval(tx, ty, 3.2 - u * 1.1, 3.2 - u * 1.1, (x, y, ux, vy, z) => pick(skin, 0.25 + z * 0.5 - vy * 0.2, x, y, 0.3));
    }
    const stx = 126, sty = 96 + by + tailWag;
    poly([[stx - 4, sty + 4], [stx + 4, sty - 6], [stx + 6, sty + 6]], (x, y) => pick(skin, 0.55 - (y - sty) * 0.04, x, y, 0.35));

    // 3. Cute chunky imp feet firmly under compass (spreading subtly on hop)
    for (const s of [-1, 1]) {
      const fx = 82 + s * (16 + hop * 0.4);
      const fy = 126 + Math.round(by * 0.6);
      oval(fx, fy, 11, 7.5, (x, y, u, v, z) => {
        let l = 0.18 + 0.72 * Math.max(0, -0.4 * u - 0.5 * v + 0.7 * z);
        if (v > 0.5) l -= 0.18;
        return pick(skin, l, x, y, 0.4);
      });
      // Cute white-blue toe claws
      for (const cx of [-4, 0, 4]) {
        setPx(fx + cx, fy + 6, skin[6]);
      }
    }

    // 4. Plump torso & stubby shoulders
    oval(82, 87 + by, 26, 25, (x, y, u, v, z) => {
      const l = 0.15 + 0.72 * Math.max(0, -0.45 * u - 0.5 * v + 0.72 * z);
      return pick(skin, l, x, y, 0.45);
    });

    // 5. Pointed expressive goblin/imp ears flanking head
    for (const s of [-1, 1]) {
      const earPts = [
        [82 + s * 21, 44 + by],
        [82 + s * 52, 36 + by + flap * 0.2],
        [82 + s * 43, 53 + by],
        [82 + s * 22, 57 + by]
      ];
      poly(earPts, (x, y) => {
        const inner = (y > 44 + by && y < 53 + by && Math.abs(x - 82) > 25 && Math.abs(x - 82) < 44);
        if (inner) return pick(wing, 0.55 - (y - (44 + by)) * 0.04, x, y, 0.35);
        return pick(skin, 0.55 - (y - (38 + by)) * 0.025 + (s < 0 ? 0.12 : -0.06), x, y, 0.4);
      });
    }

    // 6. Big expressive round imp head + hair tuft + mischievous grin
    oval(82, 52 + by, 26, 22, (x, y, u, v, z) => {
      const micro = (hash2(x, y) - 0.5) * 0.04;
      let l = 0.20 + 0.78 * Math.max(0, -0.42 * u - 0.56 * v + 0.72 * z) + micro;
      // Soft darker ridge shading above brows
      if (v > -0.15 && v < 0.05 && Math.abs(u) < 0.65) l -= 0.14;
      return pick(skin, l, x, y, 0.45);
    });
    // Cute little messy dark-cobalt tuft on forehead
    poly([[77, 31 + by], [82, 22 + by], [88, 30 + by], [84, 34 + by]], (x, y) => pick(skin, 0.45 - (y - 22) * 0.02, x, y, 0.35));

    // Curved ivory-gold demon horns on crown
    for (const s of [-1, 1]) {
      const hPts = [
        [82 + s * 10, 34 + by],
        [82 + s * 20, 21 + by],
        [82 + s * 22, 35 + by]
      ];
      poly(hPts, (x, y) => {
        const ty = (y - (21 + by)) / 14;
        const rib = (y % 4 === 0) ? -0.16 : 0.06;
        return pick(horn, 0.78 - ty * 0.35 + rib + (s < 0 ? 0.08 : -0.06), x, y, 0.35);
      });
    }

    // Glowing mischievous golden eyes with crisp vertical slit pupils!
    for (const s of [-1, 1]) {
      const ex = 82 + s * 10.5, ey = 51 + by;
      oval(ex, ey, 6.2, 6.8, (x, y, u, v) => {
        // Slit pupil + white sparkle
        if (Math.abs(u) < 0.24 && Math.abs(v) < 0.62) return hex("#141226");
        if (Math.abs(x - (ex - 2)) <= 1 && Math.abs(y - (ey - 2)) <= 1) return hex("#ffffff");
        return pick(eyeGold, 0.85 - v * 0.35 - Math.abs(u) * 0.2, x, y, 0.25);
      });
      // Expressive tilted furrowed brow line
      for (let k = -5; k <= 5; k++) {
        setPx(ex + k, ey - 7 + Math.round(k * -s * 0.25), outD);
        setPx(ex + k, ey - 6 + Math.round(k * -s * 0.25), skin[0]);
      }
    }
    // Cute tiny grinning mouth peeking just above compass top rim
    for (let k = -7; k <= 7; k++) {
      const my = 63 + by + Math.round((k * k) * 0.04);
      setPx(82 + k, my, outD);
      if (Math.abs(k) === 4) setPx(82 + k, my - 1, dial[5]); // tiny cute fang peek!
    }

    // 7. Giant Round Brushed Brass Compass Shield hugged in front of belly!
    const ccx = 82, ccy = 96 + by;
    const outerR = 32;
    // Soft ambient shadow cast onto imp belly
    oval(ccx, ccy + 3, outerR + 1, outerR, () => skin[0]);

    // Ornate compass hanging crown ring on top bezel (just peeks below chin)
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      const rx = ccx + Math.cos(ang) * 6;
      const ry = ccy - outerR - 2 + Math.sin(ang) * 4;
      setPx(rx, ry, pick(brass, 0.58 - Math.sin(ang) * 0.25, rx, ry, 0.2));
    }

    // Brass case bezel & recessed cream parchment dial
    for (let y = ccy - outerR; y <= ccy + outerR; y++) {
      for (let x = ccx - outerR; x <= ccx + outerR; x++) {
        const dx = x - ccx, dy = y - ccy;
        const d = Math.hypot(dx, dy);
        if (d > outerR) continue;
        if (d >= outerR - 6.5) {
          // Multi-stop brushed aged-brass bezel ring with beveled inner lip
          const ang = Math.atan2(dy, dx);
          let bv = 0.55 - (dx / outerR) * 0.28 - (dy / outerR) * 0.28 + Math.sin(ang * 2 - 0.8) * 0.14;
          if (Math.abs(d - (outerR - 6.5)) < 1.2) bv -= 0.26; // recessed step lip
          if (Math.abs(d - (outerR - 2.2)) < 1.2) bv += 0.22; // bright crown rim
          setPx(x, y, pick(brass, bv, x, y, 0.38));
        } else {
          // Recessed parchment compass dial face with fine 8-point compass rose star
          let dv = 0.82 - (dx / 24) * 0.16 - (dy / 24) * 0.18;
          if (d > outerR - 9.0) dv -= 0.24; // rim AO shadow inside bezel
          // Subtle compass rose cardinal/ordinal wedges
          const ang = Math.atan2(dy, dx);
          const star4 = Math.abs(Math.sin(ang * 2));
          if (d > 4 && d < 18 && star4 < 0.14) dv -= 0.24;
          if (d > 19 && d < 22 && Math.abs(Math.sin(ang * 8)) < 0.15) dv = 0.22; // fine degree tick marks!
          // Crisp opaque glass dome curved specular reflection arc in top-left
          if (dx < -2 && dy < -2 && d > 13 && d < 18.5 && Math.abs(dx + dy * 0.9) < 18) {
            dv = 1.0;
          }
          setPx(x, y, pick(dial, dv, x, y, 0.32));
        }
      }
    }
    // Brass rivets around the bezel rim
    for (let r = 0; r < 8; r++) {
      const a = (r / 8) * Math.PI * 2;
      const rx = Math.round(ccx + Math.cos(a) * (outerR - 3.3));
      const ry = Math.round(ccy + Math.sin(a) * (outerR - 3.3));
      setPx(rx, ry, brass[7]);
      setPx(rx + 1, ry + 1, brass[0]);
    }

    // Spinning glossy Red (North) / Silver (South) diamond compass needle!
    const ca = Math.cos(needleAng), sa = Math.sin(needleAng);
    const nLen = 20, nWid = 4.6;
    const redTip = [
      [ccx + ca * nLen, ccy + sa * nLen],
      [ccx - sa * nWid, ccy + ca * nWid],
      [ccx + sa * nWid, ccy - ca * nWid]
    ];
    const silTip = [
      [ccx - ca * nLen, ccy - sa * nLen],
      [ccx - sa * nWid, ccy + ca * nWid],
      [ccx + sa * nWid, ccy - ca * nWid]
    ];
    // Cast needle shadow slightly down-right on dial
    poly(redTip.map(p => [p[0] + 1, p[1] + 2]), () => dial[1]);
    poly(silTip.map(p => [p[0] + 1, p[1] + 2]), () => dial[1]);
    poly(redTip, (x, y) => {
      const side = (x - ccx) * -sa + (y - ccy) * ca;
      return side > 0 ? redNeedle[2] : redNeedle[1];
    });
    poly(silTip, (x, y) => {
      const side = (x - ccx) * -sa + (y - ccy) * ca;
      return side > 0 ? silNeedle[3] : silNeedle[1];
    });
    // Center brass pivot pin jewel
    oval(ccx, ccy, 3.2, 3.2, (x, y, u, v, z) => pick(brass, 0.35 + z * 0.65, x, y, 0.2));

    // 8. Cute cobalt clawed hands gripping left & right rims of the brass compass!
    for (const s of [-1, 1]) {
      const hx = ccx + s * (outerR - 1);
      const hy = ccy + 1;
      oval(hx, hy, 7.5, 6.5, (x, y, u, v, z) => {
        return pick(skin, 0.25 + 0.72 * Math.max(0, -0.4 * u - 0.5 * v + 0.7 * z), x, y, 0.35);
      });
      // Tiny curled fingers gripping front bezel edge
      for (const fy of [-3, 0, 3]) {
        setPx(hx - s * 4, hy + fy, skin[5]);
        setPx(hx - s * 5, hy + fy, outD);
      }
    }

    // Selective dark-indigo/bronze outline around whole sprite
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) {
          out[i] = tmp[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          const nearCompass = Math.hypot(x - ccx, y - ccy) < outerR + 3;
          out[i] = nearCompass ? outB : outD;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return compass_needle_imp_hi;
},
function(){
const biohazard_specimen_bag_hi = (() => {
  // 検体を運ぶ密封ジッパー袋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.42) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Strictly opaque high-bit plastic sheen, cobalt screw cap, glass tube, emerald liquid, red zipper, amber warning tag
  const bagBg = R("#8ab0c9", "#a9cde2", "#c6e1f2", "#dceef9", "#eef7fd", "#ffffff");
  const seam = R("#557a96", "#769cb8", "#9ec0d9", "#cae3f2", "#edf7fc");
  const zipRed = R("#590e1c", "#96182c", "#d1273b", "#f04f5c", "#ff9199", "#ffe0e3");
  const capBlue = R("#0f2c59", "#17468a", "#2267bd", "#3a8ee6", "#74bbfa", "#bfe2ff");
  const glass = R("#5d849c", "#83aec4", "#b0d3e5", "#d8ecf5", "#f2fafe", "#ffffff");
  const liq = R("#084038", "#0e6656", "#18947b", "#2ac29e", "#5ce3be", "#aef7e2");
  const label = R("#a8b6bd", "#c9d4d9", "#e6ecef", "#f7f9fa", "#ffffff");
  const tagYel = R("#824e0c", "#c27d10", "#eba818", "#ffd038", "#ffe880");
  const outD = hex("#1b2d3e");
  const outM = hex("#3b5c78");

  // Render crisp specimen bag rotated gently around pivot (82, 34) hanging from top seam
  const tmp = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    const sway = Math.sin(phase) * 0.058; // delicate careful carrying sway
    const zipGlint = 42 + ((t / 48) * 90);
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const px0 = 82, py0 = 32;

    tmp.fill(0); occ.fill(0);

    for (let y = 12; y < N - 12; y++) {
      for (let x = 22; x < N - 22; x++) {
        // Inverse transform into upright bag-local coords (u in -44..44, v in -12..112)
        const dx = x - px0, dy = y - py0;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;

        // Bag silhouette: rounded lower corners, slight flared grip top
        const hw = v < 6 ? 43 : 42;
        const top = -10;
        const bot = 112;
        const cr = 9;
        let inBag = (Math.abs(u) <= hw && v >= top && v <= bot);
        if (inBag && v > bot - cr && Math.abs(u) > hw - cr) {
          if (Math.hypot(Math.abs(u) - (hw - cr), v - (bot - cr)) > cr) inBag = false;
        }
        if (inBag && v < top + 4 && Math.abs(u) > hw - 4) {
          if (Math.hypot(Math.abs(u) - (hw - 4), v - (top + 4)) > 4) inBag = false;
        }
        if (!inBag) continue;

        const idx = y * N + x;
        occ[idx] = 1;

        const edgeX = hw - Math.abs(u);
        const edgeBot = bot - v;

        // 1. Heat-sealed side margins & bottom gusset rim
        if (edgeX < 4.5 || edgeBot < 4.5 || v < top + 3) {
          const rib = (edgeX < 4.5 && Math.floor(v / 3) % 2 === 0) ? -0.14 : 0.08;
          const sv = 0.55 - (u / hw) * 0.22 - (v / bot) * 0.16 + rib;
          tmp[idx] = pick(seam, sv, x, y, 0.35);
          continue;
        }

        // 2. Interlocking Red Zipper Track running cleanly across upper bag (v=13..20)
        if (v >= 13 && v <= 19) {
          const ridge = v < 15 ? 0.65 : v > 17 ? 0.22 : 0.45;
          let rv = ridge - (u / hw) * 0.14;
          const gd = Math.abs((u + 42) - (zipGlint - 42));
          if (gd < 8) rv += (1 - gd / 8) * 0.65;
          tmp[idx] = pick(zipRed, rv, x, y, 0.25);
          continue;
        }

        // Default opaque pale-blue plastic interior backing
        let bgVal = 0.62 - (v / bot) * 0.18 - (u / hw) * 0.10;
        let col = pick(bagBg, bgVal, x, y, 0.4);

        // Hanging punch-hole oval at center of top grip tab
        if (v > -4 && v < 4 && Math.hypot(u / 8, (v - 0) / 3) < 1.0) {
          occ[idx] = 0;
          continue;
        }

        // 3. Tilted glass test tube inside bag (local rotated around (-4, 62) by +16 deg)
        const tx = (u + 4) * 0.96 + (v - 62) * 0.28;
        const ty = -(u + 4) * 0.28 + (v - 62) * 0.96;
        const tw = 12.5;
        // Tube goes from ty=-38 (blue ribbed cap top) to ty=+38 (rounded glass base)
        if (Math.abs(tx) <= tw + 2 && ty >= -40 && ty <= 40) {
          if (ty < -24) {
            // Ribbed blue screw cap!
            if (Math.abs(tx) <= tw + 1.5) {
              const rib = Math.sin(tx * 1.45) * 0.14;
              const cv = 0.56 - (tx / (tw + 2)) * 0.34 + rib + (ty < -36 ? 0.22 : 0);
              col = pick(capBlue, cv, x, y, 0.35);
            }
          } else {
            // Glass cylinder + rounded bottom bulb
            const inCyl = (ty <= 26 && Math.abs(tx) <= tw);
            const inBot = (ty > 26 && Math.hypot(tx / tw, (ty - 26) / tw) <= 1.0);
            if (inCyl || inBot) {
              // Subtle sloshing green liquid meniscus
              const slosh = Math.sin(phase) * 2.2;
              const liqTop = -4 + (tx / tw) * slosh;
              if (ty > liqTop) {
                // Emerald-teal specimen liquid!
                let lv = 0.45 - (tx / tw) * 0.32 - ((ty + 4) / 48) * 0.18;
                if (Math.abs(ty - liqTop) < 2.2) lv += 0.36; // bright meniscus curve
                if (tx < -tw * 0.4 && ty < 22) lv += 0.18; // glass left rim bounce
                // Tiny crisp floating specimen bubble
                if (Math.hypot(tx + 3, ty - (12 - (t % 20) * 0.6)) < 1.8) lv = 0.95;
                col = pick(liq, lv, x, y, 0.4);
              } else {
                // Crisp clear glass upper tube interior with pale-cyan sheen
                const gv = 0.72 - (tx / tw) * 0.28 + (tx < -tw * 0.45 ? 0.16 : 0);
                col = pick(glass, gv, x, y, 0.32);
              }
              // White specimen paper label glued mid-tube (ty=-16..-1) with barcode dashes
              if (ty >= -17 && ty <= -2 && Math.abs(tx) <= tw - 0.5) {
                let lv = 0.85 - (tx / tw) * 0.26;
                // Crisp dark horizontal stripe & mini barcode bars
                if (ty > -13 && ty < -11 && Math.abs(tx) < 8) lv = 0.15;
                if (ty > -9 && ty < -5 && Math.abs(tx) < 9 && (Math.floor(tx + 12) % 3 === 0)) lv = 0.20;
                col = pick(label, lv, x, y, 0.25);
              }
              // Bright vertical opaque glass specular streak running down left side of tube!
              if (tx > -tw + 2 && tx < -tw + 5.2 && ty > -22 && ty < 29) {
                col = glass[5];
              }
              // Dark tube glass outline edge for crystal separation inside the clear bag
              if (Math.abs(tx) > tw - 1.3 || (ty > 26 && Math.hypot(tx / tw, (ty - 26) / tw) > 0.88)) {
                col = outM;
              }
            }
          }
        }

        // 4. Yellow biohazard warning pocket tag in bottom-right corner with crisp pixel trefoil!
        if (u >= 6 && u <= 33 && v >= 74 && v <= 101) {
          const border = (u < 7.5 || u > 31.5 || v < 75.5 || v > 99.5);
          if (border) {
            col = outD;
          } else {
            let yv = 0.68 - ((v - 74) / 28) * 0.20 - ((u - 6) / 28) * 0.12;
            // Minimal geometric biohazard trefoil emblem in dark plum-black
            const lx = u - 19.5, ly = v - 87.5;
            const d0 = Math.hypot(lx, ly);
            let isSym = false;
            for (let k = 0; k < 3; k++) {
              const a = -Math.PI / 2 + k * (Math.PI * 2 / 3);
              const px = Math.cos(a) * 4.2, py = Math.sin(a) * 4.2;
              const dr = Math.hypot(lx - px, ly - py);
              if (dr > 2.2 && dr < 4.5) isSym = true;
            }
            if (d0 < 2.2) isSym = false;
            col = isSym ? outD : pick(tagYel, yv, x, y, 0.3);
          }
        }

        // 5. Crisp opaque plastic glare streaks sweeping diagonally over the bag front!
        const streak1 = Math.abs((u - v * 0.55) + 32);
        const streak2 = Math.abs((u - v * 0.55) + 18);
        if (v > 22 && v < 106) {
          if (streak1 < 2.6 && (bayer(x, y) > 0.25)) col = glass[5];
          else if (streak2 < 1.3 && (bayer(x, y) > 0.45)) col = glass[4];
          // Fine white corner highlight reflection curves
          if (edgeX > 5 && edgeX < 7 && v > 26 && v < 96 && u < 0) col = glass[5];
        }

        tmp[idx] = col;
      }
    }

    // Selective crisp slate-blue outer outline
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) {
          out[i] = tmp[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 96 || x > 108 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return biohazard_specimen_bag_hi;
},
function(){
const boxing_speed_bag_hi = (() => {
  // 軽快に弾む革のスピードバッグ　12fps・18コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Rich stitched crimson leather, dark walnut drum platform, brushed chrome swivel
  const leather = R("#380a16", "#590f1d", "#7e1624", "#a61f2b", "#cf2e35", "#e84948", "#f77368", "#fca494", "#ffd6cc");
  const wood = R("#2d180e", "#4a2716", "#6b3b20", "#8e5430", "#b37345", "#d49862", "#ecc08c", "#fae0b9");
  const steel = R("#283140", "#46546b", "#6e7f99", "#98a8bf", "#c4d0e0", "#e6edf5", "#ffffff");
  const outD = hex("#210b0e");
  const outW = hex("#24140d");

  // Precompute static wooden drum platform + mounting plate
  const board = new Uint32Array(N * N);
  const bOcc = new Uint8Array(N * N);

  function setB(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    board[y * N + x] = c; bOcc[y * N + x] = 1;
  }

  // Hardwood circular rebound drum viewed from slightly below (center 82, 42)
  for (let y = 20; y <= 60; y++) {
    for (let x = 16; x <= 148; x++) {
      const dx = (x - 82) / 62;
      const dyTop = (y - 38) / 14;
      const dyBot = (y - 44) / 14;
      const inTop = Math.hypot(dx, dyTop) <= 1.0;
      const inRim = y >= 38 && y <= 46 && Math.abs(dx) <= 1.0 && Math.hypot(dx, dyBot) <= 1.02;
      if (inTop) {
        const ring = Math.sin(Math.hypot(dx * 5, dyTop * 12) * 1.4) * 0.06;
        let v = 0.64 - dyTop * 0.16 - dx * 0.16 + ring + (hash2(x, y) - 0.5) * 0.05;
        if (Math.hypot(dx, dyTop) > 0.88) v += 0.16;
        setB(x, y, pick(wood, v, x, y, 0.42));
      } else if (inRim) {
        const v = 0.34 - ((y - 38) / 9) * 0.22 - dx * 0.14 + (hash2(x, Math.floor(y / 2)) - 0.5) * 0.06;
        setB(x, y, pick(wood, v, x, y, 0.38));
      }
    }
  }
  // Underside brushed steel circular swivel mount bracket + 4 bolt studs
  for (let dy = -6; dy <= 7; dy++) {
    for (let dx = -16; dx <= 16; dx++) {
      const d = Math.hypot(dx / 15, dy / 5.8);
      if (d <= 1.0) {
        const v = 0.58 - (dx / 16) * 0.26 - (dy / 6) * 0.22;
        setB(82 + dx, 48 + dy, pick(steel, v, 82 + dx, 48 + dy, 0.32));
      }
    }
  }
  for (const bx of [72, 92]) {
    setB(bx, 48, steel[6]); setB(bx + 1, 49, steel[0]);
  }
  // Swivel steel link shaft dipping down to pivot (82, 57)
  for (let y = 51; y <= 59; y++) {
    for (let x = 79; x <= 85; x++) {
      setB(x, y, pick(steel, 0.65 - ((x - 79) / 6) * 0.45, x, y, 0.25));
    }
  }

  // Selective outline on static wooden drum
  const boardOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (bOcc[i]) {
        boardOut[i] = board[i];
        continue;
      }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - N] || bOcc[i + N]) {
        boardOut[i] = outW;
      }
    }
  }

  const tmp = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  return function(frame = 0) {
    const t = ((frame % 18) + 18) % 18;
    const phase = (t / 18) * Math.PI * 2;
    // Snappy punch-rebound pendulum swinging rhythmically left-right against drum!
    const swing = Math.sin(phase) * 0.50;
    const bounceImpact = Math.pow(Math.abs(Math.sin(phase)), 6);
    const squash = 1.0 + bounceImpact * 0.09;
    const stretch = 1.0 - bounceImpact * 0.05;

    const px0 = 82, py0 = 56;
    const ca = Math.cos(swing), sa = Math.sin(swing);
    const specShift = Math.sin(phase) * 0.14;

    tmp.fill(0); occ.fill(0);

    // Render plump pear-shaped red leather speed bag swinging from swivel (82, 56)
    for (let y = 54; y < N - 10; y++) {
      for (let x = 20; x < N - 20; x++) {
        const dx = x - px0, dy = y - py0;
        const u = (dx * ca + dy * sa) / squash;
        const v = (-dx * sa + dy * ca) / stretch;
        if (v < 0 || v > 80) continue;

        // Classic plump rounded boxing speed bag pear silhouette!
        const tV = v / 78;
        let hw = 0;
        if (tV < 0.15) {
          hw = 6.5 + (tV / 0.15) * 2.0; // leather suspension collar neck
        } else {
          const b = (tV - 0.15) / 0.85;
          // Fuller bulbous lower belly rounding cleanly at the bottom dome!
          hw = Math.sin(Math.pow(b, 0.62) * Math.PI) * 32 + Math.pow(1 - b, 2) * 8.0;
          if (b > 0.7) {
            const cap = (1 - b) / 0.3;
            hw = Math.max(hw, Math.sqrt(Math.max(0, cap)) * 22);
          }
        }
        if (Math.abs(u) > hw) continue;

        const i = y * N + x;
        occ[i] = 1;

        // Hanging top leather eyelet tab & dark collar seam
        if (tV < 0.14) {
          const uv = 0.48 - (u / hw) * 0.28 + (v % 4 === 0 ? -0.14 : 0.05);
          tmp[i] = pick(leather, uv, x, y, 0.35);
          continue;
        }

        // 3D plump bulbous lighting + subtle leather grain + vertical stitched panel seams!
        const uN = u / (hw || 1);
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, uN * uN)));
        const grain = (hash2(x, y) - 0.5) * 0.055;
        let lv = 0.16 + 0.74 * Math.max(0, -0.48 * uN - 0.28 * (tV - 0.45) + 0.70 * z) + grain;

        // Crisp glossy crescent specular highlight shifting subtly across left-upper cheek
        const specD = Math.hypot((uN + 0.36 + specShift * 0.45) / 0.28, (tV - 0.48) / 0.24);
        if (specD < 1.0) lv += (1 - specD) * 0.38;

        // Curved vertical stitched leather seam panels dividing pear into rich 3D lobes
        const seam1 = Math.abs(uN - 0.35);
        const seam2 = Math.abs(uN + 0.35);
        if ((seam1 < 0.05 || seam2 < 0.05) && tV > 0.18 && tV < 0.94) {
          lv -= 0.24;
          if (Math.floor(v / 3) % 2 === 0 && (seam1 < 0.025 || seam2 < 0.025)) lv += 0.32;
        }
        // Dark collar lace band at neck waist
        if (tV >= 0.14 && tV < 0.18) lv -= 0.28;
        // Soft bounce shadow along very bottom tip
        if (tV > 0.88) lv -= (tV - 0.88) * 1.4;

        tmp[i] = pick(leather, lv, x, y, 0.45);
      }
    }

    out.set(boardOut);

    // Stamp bag with selective warm dark-crimson outline
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) {
          out[i] = tmp[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = outD;
        }
      }
    }

    // Subtle crisp dynamic impact spark arcs near the wooden drum rim when bag rebounds!
    if (bounceImpact > 0.35) {
      const side = swing > 0 ? 1 : -1;
      const sx = 82 + side * 34;
      const sy = 57;
      for (let k = 0; k < 3; k++) {
        const a = side * (0.25 + k * 0.38);
        for (let r = 4; r <= 10; r++) {
          const ix = Math.round(sx + Math.cos(a) * r * side);
          const iy = Math.round(sy + Math.sin(a) * r * 0.8);
          if (ix >= 4 && ix < N - 4 && iy >= 4 && iy < N - 4) {
            out[iy * N + ix] = r < 7 ? steel[6] : wood[7];
          }
        }
      }
    }

    // Crisp kinetic motion swooshes sweeping around bottom sides during fast pass through center
    const speed = Math.abs(Math.cos(phase));
    if (speed > 0.65) {
      const dir = Math.cos(phase) > 0 ? -1 : 1;
      for (let k = 0; k < 2; k++) {
        const ry = 94 + k * 14;
        const xBase = 82 + dir * (36 + k * 4);
        for (let s = 0; s < 10 - k * 2; s++) {
          const mx = xBase + dir * s;
          if (mx >= 4 && mx < N - 4) out[ry * N + mx] = s < 5 ? steel[6] : steel[5];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return boxing_speed_bag_hi;
}
]);
