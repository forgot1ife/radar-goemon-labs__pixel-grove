window.pixelBatch("9191-hi",[
function(){
const ui_trash_restore_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const backBuf = new Uint32Array(DIM * DIM);
  const frontBuf = new Uint32Array(DIM * DIM);
  const animBuf = new Uint32Array(DIM * DIM);
  const layer = new Uint32Array(DIM * DIM);

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function makeRamp(list) { return list.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(ramp, lum, x, y, amt = 0.24) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const idx = Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + b * amt + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && iy >= 4 && ix < DIM - 4 && iy < DIM - 4) layer[iy * DIM + ix] = c;
  }
  function commit(dest, darkC, midC, lightC) {
    const tmp = new Uint32Array(DIM * DIM);
    for (let y = 2; y < DIM - 2; y++) {
      const row = y * DIM;
      for (let x = 2; x < DIM - 2; x++) {
        const i = row + x;
        if (layer[i]) { tmp[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - DIM] || layer[i + DIM]) {
          tmp[i] = (layer[i - DIM] && !layer[i + DIM]) ? darkC : (layer[i + DIM] && !layer[i - DIM]) ? lightC : midC;
        }
      }
    }
    for (let i = 0; i < DIM * DIM; i++) if (tmp[i]) dest[i] = tmp[i];
    layer.fill(0);
  }

  const METAL = makeRamp(["#1c2230", "#303a4f", "#4b5770", "#6e7e9c", "#97a7c4", "#c2d0e6", "#e4edfa", "#f7faff"]);
  const GREEN = makeRamp(["#09301c", "#115430", "#1b7d42", "#2ca855", "#52d46c", "#95f092", "#e0ffdc"]);
  const OUT_MD = rgb("#1a1f2c"), OUT_MM = rgb("#323c52"), OUT_ML = rgb("#566480");
  const OUT_GD = rgb("#082b18"), OUT_GM = rgb("#134d2c"), OUT_GL = rgb("#287843");
  const WHITE = rgb("#ffffff");

  const cx = 82;

  function buildStatic() {
    // 1. Dark recessed oval interior mouth of metallic trash bin
    for (let y = 58; y <= 80; y++) {
      for (let x = cx - 42; x <= cx + 42; x++) {
        const d = ((x - cx) / 40) ** 2 + ((y - 69) / 10.2) ** 2;
        if (d <= 1) plot(x, y, y < 65 ? METAL[0] : METAL[1]);
      }
    }
    commit(backBuf, OUT_MD, OUT_MM, OUT_ML);

    // 2. Front metallic rim collar + tapered fluted trash bin body
    for (let y = 63; y <= 81; y++) {
      for (let x = cx - 46; x <= cx + 46; x++) {
        const dx = x - cx, dy = y - 69;
        if ((dx / 46) ** 2 + (dy / 11.6) ** 2 > 1 || dy < 0.5) continue;
        const u = dx / 46;
        let l = 0.68 - u * 0.28 - dy * 0.018;
        if (dy < 4.5) l += 0.16;
        l += (valueNoise(x * 0.28, y * 0.14) - 0.5) * 0.06;
        plot(x, y, dither(METAL, l, x, y, 0.22));
      }
    }
    const yTop = 75, yBot = 138;
    for (let y = yTop; y <= yBot; y++) {
      const ty = (y - yTop) / (yBot - yTop);
      const hw = 41.5 - ty * 10.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (y > yBot - 7 && Math.abs(dx) > hw - 3.6) continue;
        const u = dx / hw;
        let l = 0.56 - u * 0.34 - ty * 0.16;
        // Brushed vertical grain
        l += (valueNoise(dx * 0.45, y * 0.08) - 0.5) * 0.055;
        // Three deep sculpted vertical fluted bin ribs
        const ribScale = 1 - ty * 0.18;
        for (const rc of [-15.8 * ribScale, 0, 15.8 * ribScale]) {
          const rd = dx - rc;
          if (y >= 88 && y <= 126) {
            if (Math.abs(rd) < 3.8) l -= 0.26 * (1 - Math.abs(rd) / 5.2);
            else if (rd >= 3.8 && rd < 6.8) l += 0.18;
            else if (rd <= -3.8 && rd > -5.5) l -= 0.08;
          }
        }
        if (y < yTop + 6.0) l -= (1 - (y - yTop) / 6.0) * 0.22;
        if (y >= yBot - 3) l -= 0.2;
        plot(cx + dx, y, dither(METAL, l, cx + dx, y, 0.24));
      }
    }
    // Crisp top bevel bar across front lip
    for (let dx = -42; dx <= 42; dx++) {
      frontBuf[75 * DIM + cx + dx] = dx < 6 ? METAL[6] : METAL[4];
      frontBuf[76 * DIM + cx + dx] = dx < 6 ? METAL[5] : METAL[3];
    }
    commit(frontBuf, OUT_MD, OUT_MM, OUT_ML);
  }

  function stampSparkle(dest, cx0, cy0, r, col) {
    if (r < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? col : WHITE;
      if (x0 + k > 2 && x0 + k < DIM - 2) dest[y0 * DIM + x0 + k] = c;
      if (y0 + k > 2 && y0 + k < DIM - 2) dest[(y0 + k) * DIM + x0] = c;
    }
    if (r >= 5) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) dest[(y0 + dy) * DIM + x0 + dx] = (dx && dy) ? col : WHITE;
    }
  }

  buildStatic();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (f / LOOP) * Math.PI * 2;
    animBuf.set(backBuf);

    // Glossy emerald-green counter-clockwise restore arrow emerging cleanly from bin mouth
    const spin = Math.sin(ph) * 0.16;
    const rise = Math.round(Math.sin(ph) * 3.0);
    const acx = 84, acy = 58 - rise;
    const aRad = 29.5;
    const aStart = 0.42 + spin;
    const aEnd = -Math.PI * 0.92 + spin;
    const sweepPos = (f % 24) / 24;

    layer.fill(0);
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const a = aStart + (aEnd - aStart) * u;
      const pxC = acx + Math.cos(a) * aRad;
      const pyC = acy + Math.sin(a) * aRad;
      if (pyC > 74 && pxC > 82) continue;
      const hw = 7.8 - (1 - u) * 1.2;
      for (let dr = -hw; dr <= hw; dr += 0.5) {
        const xx = Math.round(pxC + Math.cos(a) * dr);
        const yy = Math.round(pyC + Math.sin(a) * dr);
        let l = 0.52 + (dr > 0.8 ? 0.22 : dr < -2.4 ? -0.18 : 0) - (yy - acy) * 0.006;
        if (Math.abs(u - sweepPos) < 0.14) l += 0.30;
        plot(xx, yy, dither(GREEN, l, xx, yy, 0.2));
      }
    }
    // Bold crisp triangular arrowhead pointing down-left
    const tipX = acx + Math.cos(aEnd) * aRad;
    const tipY = acy + Math.sin(aEnd) * aRad;
    const hAng = aEnd - Math.PI * 0.5;
    const fx = Math.cos(hAng), fy = Math.sin(hAng);
    const rx = -fy, ry = fx;
    for (let s = -9.5; s <= 17.5; s += 0.5) {
      const half = Math.max(0, (17.5 - s) * 0.72);
      for (let w = -half; w <= half; w += 0.5) {
        const xx = Math.round(tipX + fx * s + rx * w);
        const yy = Math.round(tipY + fy * s + ry * w);
        let l = 0.58 - (s / 22) * 0.1 + (w < -2.5 ? 0.18 : w > 4.5 ? -0.16 : 0);
        if (Math.abs(1 - sweepPos) < 0.24) l += 0.24;
        plot(xx, yy, dither(GREEN, l, xx, yy, 0.2));
      }
    }
    commit(animBuf, OUT_GD, OUT_GM, OUT_GL);

    // Front metallic bin body overlaps arrow stem emerging from inside
    for (let i = 0; i < DIM * DIM; i++) if (frontBuf[i]) animBuf[i] = frontBuf[i];

    // Twinkling sparkles beside the green restore arrow
    const s1 = (f - 5 + LOOP) % LOOP;
    if (s1 < 10) stampSparkle(animBuf, 45, 31, [0, 2, 4, 7, 6, 4, 2, 1, 0, 0][s1], GREEN[5]);
    const s2 = (f - 26 + LOOP) % LOOP;
    if (s2 < 9) stampSparkle(animBuf, 117, 29, [0, 2, 4, 5, 4, 2, 1, 0, 0][s2], GREEN[5]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_trash_restore_hi;
},
function(){
const ui_download_done_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const trayBuf = new Uint32Array(DIM * DIM);
  const animBuf = new Uint32Array(DIM * DIM);
  const layer = new Uint32Array(DIM * DIM);

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function makeRamp(list) { return list.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(ramp, lum, x, y, amt = 0.24) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const idx = Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + b * amt + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function roundBox(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(0, x0 + r - x, x - (x1 - r));
    const dy = Math.max(0, y0 + r - y, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && iy >= 4 && ix < DIM - 4 && iy < DIM - 4) layer[iy * DIM + ix] = c;
  }
  function commit(dest, darkC, midC, lightC) {
    const tmp = new Uint32Array(DIM * DIM);
    for (let y = 2; y < DIM - 2; y++) {
      const row = y * DIM;
      for (let x = 2; x < DIM - 2; x++) {
        const i = row + x;
        if (layer[i]) { tmp[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - DIM] || layer[i + DIM]) {
          tmp[i] = (layer[i - DIM] && !layer[i + DIM]) ? darkC : (layer[i + DIM] && !layer[i - DIM]) ? lightC : midC;
        }
      }
    }
    for (let i = 0; i < DIM * DIM; i++) if (tmp[i]) dest[i] = tmp[i];
    layer.fill(0);
  }
  function thickSeg(x0, y0, x1, y1, r, col) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r2 = r * r;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + (x1 - x0) * (i / steps);
      const cy = y0 + (y1 - y0) * (i / steps);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r2) plot(Math.round(cx + dx), Math.round(cy + dy), col);
        }
      }
    }
  }

  const BLUE = makeRamp(["#0e2859", "#164087", "#2261b8", "#3488e0", "#64baff", "#ade3ff", "#e6f7ff"]);
  const GREEN = makeRamp(["#09301c", "#115430", "#1b7d42", "#2ca855", "#52d46c", "#95f092", "#e0ffdc"]);
  const GOLD = rgb("#fff09c");
  const OUT_BD = rgb("#0d2247"), OUT_BM = rgb("#1a3a70"), OUT_BL = rgb("#325fa3");
  const OUT_GD = rgb("#082b18"), OUT_GM = rgb("#134d2c"), OUT_GL = rgb("#287843");
  const WHITE = rgb("#ffffff");

  function buildTray() {
    // Inner dark recessed trough behind badge
    for (let y = 94; y <= 122; y++) {
      for (let x = 31; x <= 133; x++) plot(x, y, y < 105 ? BLUE[0] : BLUE[1]);
    }
    // Chunky beveled royal-blue U-shaped inbox tray
    for (let y = 90; y <= 140; y++) {
      for (let x = 22; x <= 142; x++) {
        if (!roundBox(x, y, 22, 90, 142, 140, 10)) continue;
        if (y >= 90 && y <= 112 && x >= 41 && x <= 123) continue;
        const u = (x - 22) / 120;
        const v = (y - 90) / 50;
        let l = 0.68 - u * 0.24 - v * 0.28;
        l += (valueNoise(x * 0.14, y * 0.14) - 0.5) * 0.035;
        if (y <= 95 && (x < 41 || x > 123)) l = 0.9 - u * 0.14;
        if (y >= 112 && y <= 115 && x >= 41 && x <= 123) l = 0.92 - u * 0.2;
        if (y >= 133) l -= 0.2;
        plot(x, y, dither(BLUE, l, x, y, 0.22));
      }
    }
    commit(trayBuf, OUT_BD, OUT_BM, OUT_BL);
  }

  function stampSparkle(dest, cx0, cy0, r, col) {
    if (r < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? col : WHITE;
      if (x0 + k > 2 && x0 + k < DIM - 2) dest[y0 * DIM + x0 + k] = c;
      if (y0 + k > 2 && y0 + k < DIM - 2) dest[(y0 + k) * DIM + x0] = c;
    }
    if (r >= 5) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) dest[(y0 + dy) * DIM + x0 + dx] = (dx && dy) ? col : WHITE;
    }
  }

  buildTray();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const t = f % 24;
    const pop = t < 10 ? Math.sin((t / 10) * Math.PI) : 0;
    const bScale = 1 + pop * 0.1;
    const bDrop = Math.round(pop * -8.0);

    animBuf.set(trayBuf);

    // Subtle bounce glow reflected along center of tray lip
    if (pop > 0.2) {
      for (let y = 113; y <= 122; y++) {
        for (let x = 55; x <= 109; x++) {
          const i = y * DIM + x;
          if (animBuf[i] && Math.abs(x - 82) < 27 - (y - 113)) animBuf[i] = y < 116 ? BLUE[5] : BLUE[4];
        }
      }
    }

    // Vibrant emerald-green glossy completion circle badge + thick white checkmark
    const bcx = 82, bcy = 65 + bDrop;
    const br = 38.2 * bScale;
    const sweep = f < 22 ? f * 5.2 - 52 : 999;
    layer.fill(0);
    for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
      for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
        const dx = x - bcx, dy = y - bcy;
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        const u = dx / br, v = dy / br;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        let l = 0.22 - 0.28 * u - 0.30 * v + 0.44 * z + (pop > 0.4 ? 0.08 : 0);
        if (d > br - 4.8 && (u > 0.12 || v > 0.12)) l -= 0.22;
        if (d > br - 9.0 && d < br - 4.0 && u < -0.22 && v < -0.22) l = 0.78;
        if (Math.abs((dx + dy) - sweep) < 5.2) l = Math.min(0.76, l + 0.18);
        plot(x, y, dither(GREEN, Math.min(0.78, l), x, y, 0.22));
      }
    }
    // Dark emerald recessed shadow + chunky raised white checkmark
    thickSeg(bcx - 17 * bScale, bcy + 3.6 * bScale + 3.0, bcx - 4.8 * bScale, bcy + 15.8 * bScale + 3.0, 7.2 * bScale, GREEN[0]);
    thickSeg(bcx - 4.8 * bScale, bcy + 15.8 * bScale + 3.0, bcx + 19.2 * bScale, bcy - 11.4 * bScale + 3.0, 7.2 * bScale, GREEN[0]);
    thickSeg(bcx - 17 * bScale, bcy + 2.0 * bScale, bcx - 4.8 * bScale, bcy + 14.0 * bScale, 5.6 * bScale, WHITE);
    thickSeg(bcx - 4.8 * bScale, bcy + 14.0 * bScale, bcx + 19.2 * bScale, bcy - 13.0 * bScale, 5.6 * bScale, WHITE);
    commit(animBuf, OUT_GD, OUT_GM, OUT_GL);

    // Joyful celebratory sparkles around checkmark medallion
    const s1 = (f - 3 + LOOP) % LOOP;
    if (s1 < 11) stampSparkle(animBuf, 34, 36, [0, 2, 5, 8, 7, 5, 3, 2, 1, 0, 0][s1], GREEN[5]);
    const s2 = (f - 7 + LOOP) % LOOP;
    if (s2 < 11) stampSparkle(animBuf, 130, 34, [0, 2, 5, 7, 8, 6, 4, 2, 1, 0, 0][s2], GOLD);
    const s3 = (f - 28 + LOOP) % LOOP;
    if (s3 < 9) stampSparkle(animBuf, 133, 70, [0, 2, 4, 6, 4, 2, 1, 0, 0][s3], BLUE[5]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_download_done_hi;
},
function(){
const ui_upload_progress_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const cloudBuf = new Uint32Array(DIM * DIM);
  const cloudMask = new Uint8Array(DIM * DIM);
  const animBuf = new Uint32Array(DIM * DIM);
  const layer = new Uint32Array(DIM * DIM);

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function makeRamp(list) { return list.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(ramp, lum, x, y, amt = 0.24) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const idx = Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + b * amt + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && iy >= 4 && ix < DIM - 4 && iy < DIM - 4) layer[iy * DIM + ix] = c;
  }
  function commit(dest, darkC, midC, lightC) {
    const tmp = new Uint32Array(DIM * DIM);
    for (let y = 2; y < DIM - 2; y++) {
      const row = y * DIM;
      for (let x = 2; x < DIM - 2; x++) {
        const i = row + x;
        if (layer[i]) { tmp[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - DIM] || layer[i + DIM]) {
          tmp[i] = (layer[i - DIM] && !layer[i + DIM]) ? darkC : (layer[i + DIM] && !layer[i - DIM]) ? lightC : midC;
        }
      }
    }
    for (let i = 0; i < DIM * DIM; i++) if (tmp[i]) dest[i] = tmp[i];
    layer.fill(0);
  }

  const BLUE = makeRamp(["#0f2d61", "#174696", "#2268bf", "#388ee3", "#68bfff", "#aee3ff", "#e8f8ff"]);
  const ARROW = makeRamp(["#8bb8e0", "#c2def7", "#e8f4ff", "#ffffff"]);
  const OUT_BD = rgb("#0d2247"), OUT_BM = rgb("#1b3f7a"), OUT_BL = rgb("#3264ad");

  function inCloud(x, y) {
    const p1 = ((x - 77) / 35.0) ** 2 + ((y - 63) / 32.5) ** 2 <= 1;
    const p2 = ((x - 46) / 24.5) ** 2 + ((y - 84) / 24.0) ** 2 <= 1;
    const p3 = ((x - 114) / 25.0) ** 2 + ((y - 82) / 25.2) ** 2 <= 1;
    const p4 = ((x - 101) / 22.0) ** 2 + ((y - 60) / 21.0) ** 2 <= 1;
    const base = x >= 42 && x <= 118 && y >= 77 && y <= 108;
    return p1 || p2 || p3 || p4 || base;
  }

  function buildCloud() {
    for (let y = 24; y <= 114; y++) {
      for (let x = 18; x <= 145; x++) {
        if (!inCloud(x, y)) continue;
        const v = (y - 31) / 77;
        const u = (x - 82) / 62;
        let l = 0.72 - v * 0.42 - u * 0.14;
        l += (valueNoise(x * 0.1, y * 0.1) - 0.5) * 0.05;
        // Sunlit rounded puff crown arcs
        const dTop = Math.hypot(x - 67, y - 50);
        const dLeft = Math.hypot(x - 39, y - 77);
        const dRight = Math.hypot(x - 98, y - 52);
        if (dTop < 23 && y < 56) l = 0.94;
        if (dLeft < 15 && y < 78) l = 0.88;
        if (dRight < 13 && y < 56) l = 0.84;
        if (y >= 96) l -= 0.22;
        if (y >= 103) l -= 0.14;
        plot(x, y, dither(BLUE, l, x, y, 0.26));
        cloudMask[y * DIM + x] = 1;
      }
    }
    commit(cloudBuf, OUT_BD, OUT_BM, OUT_BL);
  }

  buildCloud();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (f / LOOP) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.8);
    const p1 = (f % 24) / 24;
    const p2 = ((f + 12) % 24) / 24;
    const bandY = 112 - p1 * 85;

    animBuf.fill(0);
    for (let y = 18; y < DIM - 28; y++) {
      const srcY = y - bob;
      if (srcY < 14 || srcY >= DIM - 20) continue;
      const sRow = srcY * DIM, dRow = y * DIM;
      for (let x = 14; x < DIM - 14; x++) {
        let c = cloudBuf[sRow + x];
        if (!c) continue;
        if (cloudMask[sRow + x] && Math.abs(srcY - bandY) < 6.0) {
          const bDist = Math.abs(srcY - bandY);
          if (bDist < 2.2 || (((x + srcY) & 1) === 0 && bDist < 4.8)) c = BLUE[5];
        }
        animBuf[dRow + x] = c;
      }
    }

    // Trailing rising upload pips beneath cloud center
    layer.fill(0);
    const py1 = Math.round(136 - p1 * 43);
    const py2 = Math.round(136 - p2 * 43);
    for (const py of [py1, py2]) {
      if (py > 106 && py < 138) {
        for (let dy = 0; dy < 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) plot(82 + dx, py + dy, dy < 2 ? BLUE[6] : BLUE[4]);
        }
      }
    }
    // Side upload indicator pips blinking gently
    if (f % 24 < 16) {
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 5; dx++) plot(52 + dx, 120 + dy, dy < 2 ? BLUE[5] : BLUE[3]);
    }
    if ((f + 8) % 24 < 16) {
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 5; dx++) plot(107 + dx, 120 + dy, dy < 2 ? BLUE[5] : BLUE[3]);
    }
    commit(animBuf, OUT_BD, OUT_BM, OUT_BL);

    // Smoothly ascending chunky crisp white upward arrow entering cloud center
    const tipY = 55 + bob + Math.round(31 - p1 * 34);
    layer.fill(0);
    for (let dy = 0; dy <= 24; dy++) {
      const yy = tipY + dy;
      if (yy > 136 || yy < 32) continue;
      const hw = dy * 0.92;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const col = dy < 7 ? ARROW[3] : dx > hw * 0.4 ? ARROW[0] : dy > 19 ? ARROW[1] : ARROW[2];
        plot(82 + dx, yy, col);
      }
    }
    for (let dy = 24; dy <= 52; dy++) {
      const yy = tipY + dy;
      if (yy > 136 || yy < 32) continue;
      for (let dx = -9; dx <= 9; dx++) {
        const col = dx < 4 ? ARROW[3] : dx < 8 ? ARROW[2] : ARROW[0];
        plot(82 + dx, yy, col);
      }
    }
    commit(animBuf, OUT_BD, BLUE[0], BLUE[1]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_upload_progress_hi;
},
function(){
const ui_link_copy_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const backBuf = new Uint32Array(DIM * DIM);
  const animBuf = new Uint32Array(DIM * DIM);
  const layer = new Uint32Array(DIM * DIM);

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function makeRamp(list) { return list.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(ramp, lum, x, y, amt = 0.22) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const idx = Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + b * amt + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function roundBox(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(0, x0 + r - x, x - (x1 - r));
    const dy = Math.max(0, y0 + r - y, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && iy >= 4 && ix < DIM - 4 && iy < DIM - 4) layer[iy * DIM + ix] = c;
  }
  function commit(dest, darkC, midC, lightC) {
    const tmp = new Uint32Array(DIM * DIM);
    for (let y = 2; y < DIM - 2; y++) {
      const row = y * DIM;
      for (let x = 2; x < DIM - 2; x++) {
        const i = row + x;
        if (layer[i]) { tmp[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - DIM] || layer[i + DIM]) {
          tmp[i] = (layer[i - DIM] && !layer[i + DIM]) ? darkC : (layer[i + DIM] && !layer[i - DIM]) ? lightC : midC;
        }
      }
    }
    for (let i = 0; i < DIM * DIM; i++) if (tmp[i]) dest[i] = tmp[i];
    layer.fill(0);
  }

  const PAPER = makeRamp(["#5b6d8c", "#8396b5", "#adbdd4", "#d0dce8", "#eaf1f8", "#f7faff", "#ffffff"]);
  const BLUE = makeRamp(["#0f2d61", "#184794", "#2468bf", "#3c91e5", "#6fc4ff", "#b8e8ff", "#eefaff"]);
  const STEEL = makeRamp(["#1f293d", "#334361", "#52668a", "#788fb5", "#a4b9db", "#d1e0f5", "#f5f9ff"]);
  const OUT_PD = rgb("#324159"), OUT_PM = rgb("#526685"), OUT_PL = rgb("#788ead");
  const OUT_BD = rgb("#0d2247"), OUT_BM = rgb("#1b3f7a"), OUT_BL = rgb("#3264ad");
  const GOLD = rgb("#fff09e"), WHITE = rgb("#ffffff");

  function buildBack() {
    // Rear pale-slate rounded document sheet
    for (let y = 22; y <= 111; y++) {
      for (let x = 22; x <= 94; x++) {
        if (!roundBox(x, y, 22, 22, 94, 111, 8)) continue;
        let l = 0.72 - ((x - 22) / 72) * 0.16 - ((y - 22) / 89) * 0.18;
        l += (valueNoise(x * 0.25, y * 0.25) - 0.5) * 0.035;
        if (y <= 27) l += 0.16;
        plot(x, y, dither(PAPER, l, x, y, 0.22));
      }
    }
    // Subtle decorative rear lines
    for (let dy = 0; dy < 3; dy++) {
      for (let x = 34; x <= 72; x++) plot(x, 38 + dy, PAPER[0]);
      for (let x = 34; x <= 62; x++) plot(x, 50 + dy, PAPER[1]);
    }
    commit(backBuf, OUT_PD, OUT_PM, OUT_PL);
  }

  function drawLink(lcx, lcy, ramp, glintPos, darkC, midC, lightC) {
    const inv = Math.SQRT1_2;
    layer.fill(0);
    for (let y = lcy - 34; y <= lcy + 34; y++) {
      for (let x = lcx - 34; x <= lcx + 34; x++) {
        const dx = x - lcx, dy = y - lcy;
        const u = (dx - dy) * inv;
        const v = (dx + dy) * inv;
        const qx = Math.max(0, Math.abs(u) - 10.8);
        const dist = Math.hypot(qx, v);
        if (dist > 15.2 || dist < 7.2) continue;
        let l = 0.58 - (v / 15.2) * 0.28 - (u / 24) * 0.15;
        if (dist > 9.4 && dist < 12.8 && v < 0) l += 0.22;
        const g = Math.abs((u + v) - glintPos);
        if (g < 5.0) l = 1.0;
        plot(x, y, dither(ramp, l, x, y, 0.2));
      }
    }
    commit(animBuf, darkC, midC, lightC);
  }

  function stampSparkle(dest, cx0, cy0, r, col) {
    if (r < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? col : WHITE;
      if (x0 + k > 2 && x0 + k < DIM - 2) dest[y0 * DIM + x0 + k] = c;
      if (y0 + k > 2 && y0 + k < DIM - 2) dest[(y0 + k) * DIM + x0] = c;
    }
    if (r >= 5) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) dest[(y0 + dy) * DIM + x0 + dx] = (dx && dy) ? col : WHITE;
    }
  }

  buildBack();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const t = f % 24;
    const pop = t < 9 ? Math.sin((t / 9) * Math.PI) : 0;
    const fx = Math.round(pop * 5.0);
    const fy = Math.round(pop * -5.0);

    animBuf.set(backBuf);

    // Front crisp white sheet popping elastically up-right
    layer.fill(0);
    const x0 = 41 + fx, y0 = 38 + fy, x1 = 113 + fx, y1 = 127 + fy;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!roundBox(x, y, x0, y0, x1, y1, 8)) continue;
        let l = 0.94 - ((x - x0) / 72) * 0.12 - ((y - y0) / 89) * 0.18;
        l += (valueNoise(x * 0.25, y * 0.25) - 0.5) * 0.03;
        if (y <= y0 + 3) l = 1.0;
        if (y >= y1 - 5) l -= 0.18;
        plot(x, y, dither(PAPER, l, x, y, 0.2));
      }
    }
    // Blue rounded header accent bar & clean layout bars (no text)
    for (let y = y0 + 12; y <= y0 + 22; y++) {
      for (let x = x0 + 12; x <= x1 - 17; x++) {
        plot(x, y, y <= y0 + 14 ? BLUE[4] : BLUE[3]);
      }
    }
    for (const [ry, w] of [[34, 44], [46, 34], [58, 40]]) {
      for (let dy = 0; dy < 5; dy++) {
        for (let x = x0 + 12; x <= x0 + 12 + w; x++) plot(x, y0 + ry + dy, dy < 2 ? PAPER[2] : PAPER[0]);
      }
    }
    commit(animBuf, OUT_PD, OUT_PM, OUT_PL);

    // Two interlocking beveled chain links overlapping bottom-right
    const gPos = f < 26 ? -34 + f * 3.4 : 999;
    drawLink(118, 94, BLUE, gPos, OUT_BD, OUT_BM, OUT_BL);
    drawLink(99, 113, STEEL, gPos - 12, OUT_PD, OUT_PM, OUT_PL);

    // Crisp glinting sparkles on chain links
    const s1 = (f - 10 + LOOP) % LOOP;
    if (s1 < 10) stampSparkle(animBuf, 130, 80, [0, 2, 4, 7, 6, 4, 2, 1, 0, 0][s1], BLUE[5]);
    const s2 = (f - 28 + LOOP) % LOOP;
    if (s2 < 9) stampSparkle(animBuf, 87, 123, [0, 2, 4, 5, 4, 2, 1, 0, 0][s2], GOLD);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_link_copy_hi;
},
function(){
const ui_filter_clear_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const animBuf = new Uint32Array(DIM * DIM);
  const layer = new Uint32Array(DIM * DIM);

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function makeRamp(list) { return list.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(ramp, lum, x, y, amt = 0.24) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const idx = Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + b * amt + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && iy >= 4 && ix < DIM - 4 && iy < DIM - 4) layer[iy * DIM + ix] = c;
  }
  function commit(dest, darkC, midC, lightC) {
    const tmp = new Uint32Array(DIM * DIM);
    for (let y = 2; y < DIM - 2; y++) {
      const row = y * DIM;
      for (let x = 2; x < DIM - 2; x++) {
        const i = row + x;
        if (layer[i]) { tmp[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - DIM] || layer[i + DIM]) {
          tmp[i] = (layer[i - DIM] && !layer[i + DIM]) ? darkC : (layer[i + DIM] && !layer[i - DIM]) ? lightC : midC;
        }
      }
    }
    for (let i = 0; i < DIM * DIM; i++) if (tmp[i]) dest[i] = tmp[i];
    layer.fill(0);
  }
  function thickSeg(x0, y0, x1, y1, r, col) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r2 = r * r;
    for (let i = 0; i <= steps; i++) {
      const cx = x0 + (x1 - x0) * (i / steps);
      const cy = y0 + (y1 - y0) * (i / steps);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r2) plot(Math.round(cx + dx), Math.round(cy + dy), col);
        }
      }
    }
  }

  const BLUE = makeRamp(["#0e2859", "#174291", "#2466bd", "#388ee3", "#68bfff", "#aee3ff", "#e8f8ff"]);
  const RED = makeRamp(["#380a16", "#661222", "#9e1e2c", "#d6323a", "#f55c56", "#ff9e8f", "#ffe1db"]);
  const OUT_BD = rgb("#0d2247"), OUT_BM = rgb("#1a3a70"), OUT_BL = rgb("#325fa3");
  const OUT_RD = rgb("#2e0914"), OUT_RM = rgb("#56121e"), OUT_RL = rgb("#82282d");
  const WHITE = rgb("#ffffff");

  const fcx = 72, fcy = 75;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (f / LOOP) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.088;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const badgeScale = 0.96 + pulse * 0.12;

    animBuf.fill(0);

    // 1. Glossy royal-blue funnel tilted gently
    layer.fill(0);
    for (let y = 18; y <= 145; y++) {
      for (let x = 14; x <= 136; x++) {
        const rx = x - fcx, ry = y - fcy;
        const lx = rx * cosT + ry * sinT + fcx;
        const ly = -rx * sinT + ry * cosT + fcy;
        if (ly < 26 || ly > 135) continue;

        let hw = 0;
        if (ly <= 43) hw = 49.5;
        else if (ly <= 94) {
          const tt = (ly - 43) / 51;
          hw = 49.5 * (1 - tt) + 11.6 * tt;
        } else {
          if (ly > 123 + (lx - (fcx - 11.6)) * 0.55) continue;
          hw = 11.6;
        }
        const dx = lx - fcx;
        if (Math.abs(dx) > hw) continue;
        if (ly < 34 && Math.abs(dx) > 43.2 && (ly - 34) ** 2 + (Math.abs(dx) - 43.2) ** 2 > 49) continue;

        // Inner dark recessed oval mouth
        if (ly >= 26 && ly <= 40 && (dx / 43.5) ** 2 + ((ly - 33.2) / 6.3) ** 2 <= 1) {
          const ml = 0.16 + ((ly - 26.8) / 13.5) * 0.14;
          plot(x, y, dither(BLUE, ml, x, y, 0.18));
          continue;
        }

        const u = dx / (hw || 1);
        let l = 0.56 - u * 0.36;
        l += (valueNoise(lx * 0.14, ly * 0.14) - 0.5) * 0.04;
        if (ly >= 40 && ly <= 45) l += 0.22;
        if (u > -0.68 && u < -0.36 && ly > 44 && ly < 116) l = 0.9;
        if (ly > 45 && ly < 50) l -= 0.16;
        if (ly > 94 && u > 0.45) l -= 0.22;
        plot(x, y, dither(BLUE, l, x, y, 0.22));
      }
    }
    commit(animBuf, OUT_BD, OUT_BM, OUT_BL);

    // 2. Pulsing crimson-red circular clear badge with thick white X mark
    const bcx = 116, bcy = 111;
    const br = 25.5 * badgeScale;
    layer.fill(0);
    for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
      for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
        const dx = x - bcx, dy = y - bcy;
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        const u = dx / br, v = dy / br;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        let l = 0.24 - 0.28 * u - 0.30 * v + 0.44 * z + pulse * 0.10;
        if (d > br - 3.8 && (u > 0.12 || v > 0.12)) l -= 0.22;
        if (d > br - 7.4 && d < br - 3.4 && u < -0.22 && v < -0.22) l = 0.78;
        plot(x, y, dither(RED, Math.min(0.78, l), x, y, 0.2));
      }
    }
    const arm = 10.2 * badgeScale;
    thickSeg(bcx - arm, bcy - arm + 2.8, bcx + arm, bcy + arm + 2.8, 4.8 * badgeScale, RED[0]);
    thickSeg(bcx + arm, bcy - arm + 2.8, bcx - arm, bcy + arm + 2.8, 4.8 * badgeScale, RED[0]);
    thickSeg(bcx - arm, bcy - arm, bcx + arm, bcy + arm, 3.4 * badgeScale, WHITE);
    thickSeg(bcx + arm, bcy - arm, bcx - arm, bcy + arm, 3.4 * badgeScale, WHITE);
    commit(animBuf, OUT_RD, OUT_RM, OUT_RL);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_filter_clear_hi;
},
function(){
const ui_calendar_add_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(DIM * DIM);
  const animBuf = new Uint32Array(DIM * DIM);
  const layer = new Uint32Array(DIM * DIM);

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function makeRamp(list) { return list.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(ramp, lum, x, y, amt = 0.22) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const idx = Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + b * amt + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function roundBox(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(0, x0 + r - x, x - (x1 - r));
    const dy = Math.max(0, y0 + r - y, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && iy >= 4 && ix < DIM - 4 && iy < DIM - 4) layer[iy * DIM + ix] = c;
  }
  function commit(dest, darkC, midC, lightC) {
    const tmp = new Uint32Array(DIM * DIM);
    for (let y = 2; y < DIM - 2; y++) {
      const row = y * DIM;
      for (let x = 2; x < DIM - 2; x++) {
        const i = row + x;
        if (layer[i]) { tmp[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - DIM] || layer[i + DIM]) {
          tmp[i] = (layer[i - DIM] && !layer[i + DIM]) ? darkC : (layer[i + DIM] && !layer[i - DIM]) ? lightC : midC;
        }
      }
    }
    for (let i = 0; i < DIM * DIM; i++) if (tmp[i]) dest[i] = tmp[i];
    layer.fill(0);
  }

  const RED = makeRamp(["#3d0b19", "#691423", "#9c222e", "#cf363c", "#f25852", "#ff9687"]);
  const PAPER = makeRamp(["#5b6d8c", "#8396b5", "#b0c1d9", "#d6e2f0", "#eef4fc", "#ffffff"]);
  const STEEL = makeRamp(["#222a3d", "#3c4a66", "#647696", "#9eb2d1", "#d4e2f5", "#f5faff"]);
  const GREEN = makeRamp(["#09301c", "#115430", "#1b7d42", "#2ca855", "#52d46c", "#95f092", "#e0ffdc"]);
  const SKY = makeRamp(["#2e6eb8", "#74b8f7", "#bfe3ff"]);
  const OUT_PD = rgb("#324159"), OUT_PM = rgb("#526685"), OUT_PL = rgb("#788ead");
  const OUT_GD = rgb("#082b18"), OUT_GM = rgb("#134d2c"), OUT_GL = rgb("#287843");
  const OUT_SD = rgb("#1a2233"), OUT_SM = rgb("#324059");
  const WHITE = rgb("#ffffff");

  const x0 = 24, x1 = 123, y0 = 34, y1 = 133;

  function buildBase() {
    // Rounded white desk calendar card with coral-red glossy header bar
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!roundBox(x, y, x0, y0, x1, y1, 10)) continue;
        const u = (x - x0) / (x1 - x0);
        if (y <= y0 + 26) {
          const v = (y - y0) / 26;
          let l = 0.78 - v * 0.34 - u * 0.16;
          if (y <= y0 + 5) l = 0.94 - u * 0.18;
          if (y === y0 + 26) l -= 0.22;
          plot(x, y, dither(RED, l, x, y, 0.22));
        } else {
          const v = (y - (y0 + 26)) / (y1 - (y0 + 26));
          let l = 0.94 - u * 0.12 - v * 0.2;
          l += (valueNoise(x * 0.22, y * 0.22) - 0.5) * 0.03;
          if (y <= y0 + 32) l -= 0.14;
          if (y >= y1 - 6) l -= 0.2;
          plot(x, y, dither(PAPER, l, x, y, 0.2));
        }
      }
    }
    commit(baseBuf, OUT_PD, OUT_PM, OUT_PL);

    // Two shiny brushed-steel spiral binder rings seated in dark holes
    for (const rcx of [48, 99]) {
      layer.fill(0);
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 34) baseBuf[(46 + dy) * DIM + rcx + dx] = RED[0];
      }
      for (let y = 22; y <= 46; y++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (y <= 24 && Math.abs(dx) >= 4) continue;
          let l = 0.72 - dx * 0.07 - (y - 22) * 0.015;
          if (y <= 27 && dx <= 0) l = 0.96;
          plot(rcx + dx, y, dither(STEEL, l, rcx + dx, y, 0.16));
        }
      }
      commit(baseBuf, OUT_SD, OUT_SM, OUT_PL);
    }
  }

  function stampSparkle(dest, cx0, cy0, r, col) {
    if (r < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? col : WHITE;
      if (x0 + k > 2 && x0 + k < DIM - 2) dest[y0 * DIM + x0 + k] = c;
      if (y0 + k > 2 && y0 + k < DIM - 2) dest[(y0 + k) * DIM + x0] = c;
    }
    if (r >= 5) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) dest[(y0 + dy) * DIM + x0 + dx] = (dx && dy) ? col : WHITE;
    }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const t = f % 24;
    const pop = t < 9 ? Math.sin((t / 9) * Math.PI) : 0;
    const bScale = 1 + pop * 0.13;
    const bLift = Math.round(pop * -5.2);

    animBuf.set(baseBuf);

    // Clean text-free date grid squares with gentle active highlight stepping across row 2
    const activeIdx = Math.floor(f / 12) % 4;
    const gx0 = x0 + 12, gy0 = y0 + 41;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const sx = gx0 + col * 19, sy = gy0 + row * 17;
        const isLit = row === 1 && col === activeIdx;
        for (let dy = 0; dy < 12; dy++) {
          for (let dx = 0; dx < 14; dx++) {
            if ((dx < 2 || dx > 11) && (dy < 2 || dy > 9)) continue;
            let c = dy < 3 ? PAPER[3] : dy > 9 ? PAPER[0] : PAPER[1];
            if (row === 0 && col === 0) c = dy < 4 ? RED[4] : RED[3];
            else if (isLit) c = dy < 4 ? SKY[2] : dy > 8 ? SKY[0] : SKY[1];
            animBuf[(sy + dy) * DIM + sx + dx] = c;
          }
        }
      }
    }

    // Soft dithered cast shadow behind emerald add badge
    const bcx = 118, bcy = 116 + bLift;
    const br = 25.5 * bScale;
    for (let y = Math.floor(bcy - br); y <= Math.ceil(bcy + br + 5); y++) {
      for (let x = Math.floor(bcx - br); x <= Math.ceil(bcx + br); x++) {
        const sd = Math.hypot(x - (bcx - 3), y - (bcy + 3));
        if (sd <= br + 2.5 && x >= x0 && x <= x1 && y >= y0 && y <= y1) {
          if (y <= y0 + 26) animBuf[y * DIM + x] = RED[0];
          else if (sd <= br - 0.5 || (((x + y) & 1) === 0)) animBuf[y * DIM + x] = PAPER[1];
        }
      }
    }

    // Glossy emerald-green round `+` badge bouncing bottom-right
    layer.fill(0);
    for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
      for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
        const dx = x - bcx, dy = y - bcy;
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        const u = dx / br, v = dy / br;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        let l = 0.22 - 0.28 * u - 0.30 * v + 0.44 * z + (pop > 0.4 ? 0.08 : 0);
        if (d > br - 4.0 && (u > 0.1 || v > 0.1)) l -= 0.22;
        if (d > br - 7.4 && d < br - 3.2 && u < -0.2 && v < -0.2) l = 0.78;
        plot(x, y, dither(GREEN, Math.min(0.78, l), x, y, 0.2));
      }
    }
    const arm = Math.round(12.2 * bScale);
    const th = 5;
    for (let dy = -arm - 1; dy <= arm + 1; dy++) for (let dx = -th - 1; dx <= th + 1; dx++) plot(bcx + dx, bcy + dy + 2, GREEN[0]);
    for (let dx = -arm - 1; dx <= arm + 1; dx++) for (let dy = -th - 1; dy <= th + 1; dy++) plot(bcx + dx, bcy + dy + 2, GREEN[0]);
    for (let dy = -arm; dy <= arm; dy++) for (let dx = -th; dx <= th; dx++) plot(bcx + dx, bcy + dy, WHITE);
    for (let dx = -arm; dx <= arm; dx++) for (let dy = -th; dy <= th; dy++) plot(bcx + dx, bcy + dy, WHITE);
    commit(animBuf, OUT_GD, OUT_GM, OUT_GL);

    // Crisp sparkle near bouncing badge
    const s1 = (f - 4 + LOOP) % LOOP;
    if (s1 < 10) stampSparkle(animBuf, 136, 86, [0, 2, 4, 7, 6, 4, 2, 1, 0, 0][s1], GREEN[5]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_calendar_add_hi;
},
function(){
const ui_user_add_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const userBuf = new Uint32Array(DIM * DIM);
  const animBuf = new Uint32Array(DIM * DIM);
  const layer = new Uint32Array(DIM * DIM);

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function makeRamp(list) { return list.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(ramp, lum, x, y, amt = 0.24) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const idx = Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + b * amt + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && iy >= 4 && ix < DIM - 4 && iy < DIM - 4) layer[iy * DIM + ix] = c;
  }
  function commit(dest, darkC, midC, lightC) {
    const tmp = new Uint32Array(DIM * DIM);
    for (let y = 2; y < DIM - 2; y++) {
      const row = y * DIM;
      for (let x = 2; x < DIM - 2; x++) {
        const i = row + x;
        if (layer[i]) { tmp[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - DIM] || layer[i + DIM]) {
          tmp[i] = (layer[i - DIM] && !layer[i + DIM]) ? darkC : (layer[i + DIM] && !layer[i - DIM]) ? lightC : midC;
        }
      }
    }
    for (let i = 0; i < DIM * DIM; i++) if (tmp[i]) dest[i] = tmp[i];
    layer.fill(0);
  }

  const BLUE = makeRamp(["#0e2859", "#174291", "#2466bd", "#388ee3", "#68bfff", "#aee3ff", "#e8f8ff"]);
  const GREEN = makeRamp(["#09301c", "#115430", "#1b7d42", "#2ca855", "#52d46c", "#95f092", "#e0ffdc"]);
  const OUT_BD = rgb("#0d2247"), OUT_BM = rgb("#1a3a70"), OUT_BL = rgb("#325fa3");
  const OUT_GD = rgb("#082b18"), OUT_GM = rgb("#134d2c"), OUT_GL = rgb("#287843");
  const WHITE = rgb("#ffffff");

  function buildUser() {
    const ucx = 65;
    // Broad domed royal-blue shoulders/torso
    const syTop = 87, syBot = 138;
    const rx = 44.0, ry = 41.5;
    for (let y = syTop; y <= syBot; y++) {
      for (let x = ucx - 46; x <= ucx + 46; x++) {
        const dx = x - ucx, dy = y - (syBot - 10);
        const inDome = dy <= 0 ? (dx / rx) ** 2 + (dy / ry) ** 2 <= 1 : Math.abs(dx) <= rx - (dy > 5 ? 5.2 : 1.5);
        if (!inDome) continue;
        const u = dx / rx;
        const v = (y - syTop) / (syBot - syTop);
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + ((y - syBot) / ry) ** 2 * 0.5)));
        let l = 0.25 - u * 0.34 - v * 0.26 + z * 0.52;
        l += (valueNoise(x * 0.14, y * 0.14) - 0.5) * 0.035;
        if (u > -0.78 && u < -0.25 && v > 0.14 && v < 0.45) l = 0.88;
        if (y < syTop + 12 && Math.abs(dx) < 20) l -= 0.24;
        if (y >= syBot - 5) l -= 0.2;
        plot(x, y, dither(BLUE, l, x, y, 0.24));
      }
    }
    commit(userBuf, OUT_BD, OUT_BM, OUT_BL);

    // Glossy spherical head
    const hcx = ucx, hcy = 53, hr = 27.6;
    for (let y = Math.floor(hcy - hr - 1); y <= Math.ceil(hcy + hr + 1); y++) {
      for (let x = Math.floor(hcx - hr - 1); x <= Math.ceil(hcx + hr + 1); x++) {
        const dx = x - hcx, dy = y - hcy;
        const d = Math.hypot(dx, dy);
        if (d > hr) continue;
        const u = dx / hr, v = dy / hr;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        let l = 0.26 - 0.36 * u - 0.40 * v + 0.56 * z;
        if (d > hr - 9.5 && d < hr - 4.2 && u < -0.15 && v < -0.15) l = 0.94;
        if (u > -0.58 && u < -0.34 && v > -0.56 && v < -0.32) l = 1.0;
        plot(x, y, dither(BLUE, l, x, y, 0.22));
      }
    }
    commit(userBuf, OUT_BD, OUT_BM, OUT_BL);
  }

  function stampSparkle(dest, cx0, cy0, r, col) {
    if (r < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? col : WHITE;
      if (x0 + k > 2 && x0 + k < DIM - 2) dest[y0 * DIM + x0 + k] = c;
      if (y0 + k > 2 && y0 + k < DIM - 2) dest[(y0 + k) * DIM + x0] = c;
    }
    if (r >= 5) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) dest[(y0 + dy) * DIM + x0 + dx] = (dx && dy) ? col : WHITE;
    }
  }

  buildUser();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (f / LOOP) * Math.PI * 2;
    const t = f % 24;
    const pop = t < 9 ? Math.sin((t / 9) * Math.PI) : 0;
    const plusLift = Math.round(pop * -7.2);
    const bodyBob = Math.round(Math.sin(ph) * 2.0);
    animBuf.fill(0);

    for (let y = 18; y < DIM - 16; y++) {
      const srcY = y - bodyBob;
      if (srcY < 16 || srcY >= DIM - 16) continue;
      const sRow = srcY * DIM, dRow = y * DIM;
      for (let x = 14; x < 120; x++) {
        const c = userBuf[sRow + x];
        if (c) animBuf[dRow + x] = c;
      }
    }

    // Bold standalone rounded emerald-green `+` symbol bouncing on right
    const pcx = 123, pcy = 80 + plusLift;
    const arm = 22.0, halfT = 7.8;
    const sweep = f < 22 ? f * 3.4 - 34 : 999;
    layer.fill(0);
    for (let y = pcy - arm; y <= pcy + arm; y++) {
      for (let x = pcx - arm; x <= pcx + arm; x++) {
        const dx = x - pcx, dy = y - pcy;
        const inV = Math.abs(dx) <= halfT && Math.abs(dy) <= arm;
        const inH = Math.abs(dy) <= halfT && Math.abs(dx) <= arm;
        if (!inV && !inH) continue;
        if (Math.abs(dx) > arm - 2.5 && Math.abs(dy) > halfT - 2.2) continue;
        if (Math.abs(dy) > arm - 2.5 && Math.abs(dx) > halfT - 2.2) continue;

        let l = 0.62 - (dy / arm) * 0.24 - (dx / arm) * 0.18;
        if (dy <= -arm + 3.6 || (Math.abs(dx) > halfT && dy <= -halfT + 3.0)) l = 0.94;
        if (dy >= arm - 3.6 || (Math.abs(dx) > halfT && dy >= halfT - 3.0)) l -= 0.22;
        if (pop > 0.3 || Math.abs((dx + dy) - (sweep - 14)) < 7.2) l = Math.min(1, l + 0.24);
        plot(x, y, dither(GREEN, l, x, y, 0.2));
      }
    }
    commit(animBuf, OUT_GD, OUT_GM, OUT_GL);

    // Crisp sparkles celebrating adding a friend
    const s1 = (f - 4 + LOOP) % LOOP;
    if (s1 < 10) stampSparkle(animBuf, 138, 48, [0, 2, 4, 7, 6, 4, 2, 1, 0, 0][s1], GREEN[5]);
    const s2 = (f - 28 + LOOP) % LOOP;
    if (s2 < 9) stampSparkle(animBuf, 104, 44, [0, 2, 4, 5, 4, 2, 1, 0, 0][s2], BLUE[5]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_user_add_hi;
},
function(){
const ui_user_group_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const animBuf = new Uint32Array(DIM * DIM);
  const layer = new Uint32Array(DIM * DIM);

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function makeRamp(list) { return list.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(ramp, lum, x, y, amt = 0.24) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const idx = Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + b * amt + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && iy >= 4 && ix < DIM - 4 && iy < DIM - 4) layer[iy * DIM + ix] = c;
  }
  function commit(dest, darkC, midC, lightC) {
    const tmp = new Uint32Array(DIM * DIM);
    for (let y = 2; y < DIM - 2; y++) {
      const row = y * DIM;
      for (let x = 2; x < DIM - 2; x++) {
        const i = row + x;
        if (layer[i]) { tmp[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - DIM] || layer[i + DIM]) {
          tmp[i] = (layer[i - DIM] && !layer[i + DIM]) ? darkC : (layer[i + DIM] && !layer[i - DIM]) ? lightC : midC;
        }
      }
    }
    for (let i = 0; i < DIM * DIM; i++) if (tmp[i]) dest[i] = tmp[i];
    layer.fill(0);
  }

  const BLUE = makeRamp(["#0e2859", "#174291", "#2466bd", "#388ee3", "#68bfff", "#aee3ff", "#e8f8ff"]);
  const CYAN = makeRamp(["#0e3b59", "#186287", "#268eb8", "#47bde0", "#82dff7", "#c4f5ff", "#efffff"]);
  const OUT_BD = rgb("#0d2247"), OUT_BM = rgb("#1a3a70"), OUT_BL = rgb("#325fa3");
  const OUT_CD = rgb("#0d2c42"), OUT_CM = rgb("#1a4d6e"), OUT_CL = rgb("#367aa3");
  const WHITE = rgb("#ffffff");

  function drawMember(cx, headY, headR, bodyTop, bodyBot, bodyRX, ramp, glow, dC, mC, lC) {
    layer.fill(0);
    const ry = bodyBot - bodyTop - 6.0;
    for (let y = bodyTop; y <= bodyBot; y++) {
      for (let x = cx - Math.ceil(bodyRX) - 1; x <= cx + Math.ceil(bodyRX) + 1; x++) {
        const dx = x - cx, dy = y - (bodyBot - 7);
        const inDome = dy <= 0 ? (dx / bodyRX) ** 2 + (dy / ry) ** 2 <= 1 : Math.abs(dx) <= bodyRX - (dy > 2 ? 4.2 : 1.0);
        if (!inDome) continue;
        const u = dx / bodyRX;
        const v = (y - bodyTop) / (bodyBot - bodyTop);
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + ((y - bodyBot) / ry) ** 2 * 0.45)));
        let l = 0.25 - u * 0.34 - v * 0.24 + z * 0.50 + glow * 0.24;
        if (u > -0.76 && u < -0.25 && v > 0.14 && v < 0.44) l = Math.min(1, 0.86 + glow * 0.12);
        if (y < bodyTop + 10 && Math.abs(dx) < headR * 0.72) l -= 0.24;
        if (y >= bodyBot - 3) l -= 0.18;
        plot(x, y, dither(ramp, l, x, y, 0.22));
      }
    }
    commit(animBuf, dC, mC, lC);

    layer.fill(0);
    for (let y = Math.floor(headY - headR - 1); y <= Math.ceil(headY + headR + 1); y++) {
      for (let x = Math.floor(cx - headR - 1); x <= Math.ceil(cx + headR + 1); x++) {
        const dx = x - cx, dy = y - headY;
        const d = Math.hypot(dx, dy);
        if (d > headR) continue;
        const u = dx / headR, v = dy / headR;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        let l = 0.26 - 0.38 * u - 0.40 * v + 0.54 * z + glow * 0.24;
        if (d > headR - 8.0 && d < headR - 3.6 && u < -0.15 && v < -0.15) l = 0.94;
        if (u > -0.58 && u < -0.3 && v > -0.55 && v < -0.28) l = 1.0;
        plot(x, y, dither(ramp, l, x, y, 0.2));
      }
    }
    commit(animBuf, dC, mC, lC);
  }

  function stampSparkle(dest, cx0, cy0, r, col) {
    if (r < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? col : WHITE;
      if (x0 + k > 2 && x0 + k < DIM - 2) dest[y0 * DIM + x0 + k] = c;
      if (y0 + k > 2 && y0 + k < DIM - 2) dest[(y0 + k) * DIM + x0] = c;
    }
    if (r >= 5) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) dest[(y0 + dy) * DIM + x0 + dx] = (dx && dy) ? col : WHITE;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const pulseAt = (cF) => {
      const d = Math.min(Math.abs(f - cF), LOOP - Math.abs(f - cF));
      return d < 9 ? Math.cos((d / 9) * Math.PI * 0.5) : 0;
    };
    const gL = pulseAt(8), gC = pulseAt(22), gR = pulseAt(36);
    const bL = Math.round(gL * -4.2), bC = Math.round(gC * -5.2), bR = Math.round(gR * -4.2);

    animBuf.fill(0);

    // Flanking cyan sky-blue team members
    drawMember(43, 68 + bL, 18.4, 92 + bL, 128 + bL, 25.6, CYAN, gL, OUT_CD, OUT_CM, OUT_CL);
    drawMember(121, 68 + bR, 18.4, 92 + bR, 128 + bR, 25.6, CYAN, gR, OUT_CD, OUT_CM, OUT_CL);
    // Center royal-blue leader silhouette in foreground
    drawMember(82, 53 + bC, 23.6, 82 + bC, 135 + bC, 35.0, BLUE, gC, OUT_BD, OUT_BM, OUT_BL);

    // Sequential sparkles traveling left -> center -> right above the team
    const sL = (f - 4 + LOOP) % LOOP;
    if (sL < 9) stampSparkle(animBuf, 39, 41, [0, 2, 4, 6, 4, 2, 1, 0, 0][sL], CYAN[5]);
    const sC = (f - 18 + LOOP) % LOOP;
    if (sC < 10) stampSparkle(animBuf, 82, 24, [0, 2, 4, 7, 6, 4, 2, 1, 0, 0][sC], BLUE[5]);
    const sR = (f - 32 + LOOP) % LOOP;
    if (sR < 9) stampSparkle(animBuf, 125, 41, [0, 2, 4, 6, 4, 2, 1, 0, 0][sR], CYAN[5]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_user_group_hi;
},
function(){
const ui_volume_high_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const animBuf = new Uint32Array(DIM * DIM);
  const layer = new Uint32Array(DIM * DIM);

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function makeRamp(list) { return list.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(ramp, lum, x, y, amt = 0.22) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const idx = Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + b * amt + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function roundBox(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(0, x0 + r - x, x - (x1 - r));
    const dy = Math.max(0, y0 + r - y, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && iy >= 4 && ix < DIM - 4 && iy < DIM - 4) layer[iy * DIM + ix] = c;
  }
  function commit(dest, darkC, midC, lightC) {
    const tmp = new Uint32Array(DIM * DIM);
    for (let y = 2; y < DIM - 2; y++) {
      const row = y * DIM;
      for (let x = 2; x < DIM - 2; x++) {
        const i = row + x;
        if (layer[i]) { tmp[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - DIM] || layer[i + DIM]) {
          tmp[i] = (layer[i - DIM] && !layer[i + DIM]) ? darkC : (layer[i + DIM] && !layer[i - DIM]) ? lightC : midC;
        }
      }
    }
    for (let i = 0; i < DIM * DIM; i++) if (tmp[i]) dest[i] = tmp[i];
    layer.fill(0);
  }

  const NAVY = makeRamp(["#101830", "#1a284f", "#2a3e73", "#405c9c", "#6485c7", "#9bb8eb", "#dceaff"]);
  const WAVE = makeRamp(["#0f316b", "#184f9e", "#2674c9", "#42a4f5", "#82d4ff", "#c4f0ff", "#f2fcff"]);
  const OUT_ND = rgb("#0d1326"), OUT_NM = rgb("#1e2d52"), OUT_NL = rgb("#3b5285");
  const OUT_BD = rgb("#0d2247"), OUT_BM = rgb("#1b3f7a"), OUT_BL = rgb("#3264ad");

  const waves = [
    { r: 20.5, halfAng: 0.88, thick: 5.5, peak: 4 },
    { r: 38.6, halfAng: 0.96, thick: 5.8, peak: 10 },
    { r: 56.6, halfAng: 1.00, thick: 6.0, peak: 16 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const t = f % 24;
    const kick = t >= 2 && t <= 6 ? 2 : 0;

    animBuf.fill(0);

    // 1. Deep-navy beveled speaker cabinet + flared cone horn
    layer.fill(0);
    const bx0 = 19 - kick, bx1 = 46 - kick, by0 = 58, by1 = 106;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (!roundBox(x, y, bx0, by0, bx1, by1, 7)) continue;
        const v = (y - by0) / (by1 - by0);
        const u = (x - bx0) / (bx1 - bx0);
        let l = 0.68 - v * 0.42 - u * 0.14;
        if (y <= by0 + 4) l = 0.88;
        if (y >= by1 - 4) l -= 0.18;
        plot(x, y, dither(NAVY, l, x, y, 0.22));
      }
    }
    const cx0 = 43, cx1 = 80 + kick;
    for (let x = cx0; x <= cx1; x++) {
      const u = (x - cx0) / (cx1 - cx0);
      const top = 58 - u * 26.5;
      const bot = 106 + u * 26.5;
      for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
        const v = (y - top) / (bot - top || 1);
        let l = 0.72 - v * 0.46 - u * 0.08;
        if (y <= top + 5.5) l = 0.94 - u * 0.1;
        if (y >= bot - 5.5) l -= 0.22;
        if (x >= cx1 - 5) l = v < 0.38 ? 0.88 : v < 0.74 ? 0.56 : 0.28;
        if (kick && x >= cx1 - 7) l += 0.12;
        plot(x, y, dither(NAVY, l, x, y, 0.22));
      }
    }
    commit(animBuf, OUT_ND, OUT_NM, OUT_NL);

    // 2. Three sequential glowing blue-cyan sound-wave arcs (inner -> middle -> outer)
    const acx = 82, acy = 82;
    for (const w of waves) {
      const dT = Math.min(Math.abs(t - w.peak), 24 - Math.abs(t - w.peak));
      const lit = dT < 6 ? Math.cos((dT / 6) * Math.PI * 0.5) : 0;
      const push = Math.round(lit * 2.6);
      layer.fill(0);
      const steps = Math.max(40, Math.ceil(w.r * w.halfAng * 3.5));
      for (let i = 0; i <= steps; i++) {
        const a = -w.halfAng + (i / steps) * (w.halfAng * 2);
        const xC = acx + push + Math.cos(a) * w.r;
        const yC = acy + Math.sin(a) * w.r;
        const cap = Math.min(i, steps - i);
        const eff = cap < 5 ? (cap / 5) * w.thick : w.thick;
        for (let dr = -eff; dr <= eff; dr += 0.5) {
          const xx = Math.round(xC + Math.cos(a) * dr);
          const yy = Math.round(yC + Math.sin(a) * dr);
          const l = 0.44 + lit * 0.44 + (a < 0 ? 0.14 : -0.14) - (dr < 0 ? 0.06 : -0.12);
          plot(xx, yy, dither(WAVE, l, xx, yy, 0.2));
        }
      }
      commit(animBuf, OUT_BD, OUT_BM, OUT_BL);
    }

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_volume_high_hi;
},
function(){
const ui_volume_low_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const spkBuf = new Uint32Array(DIM * DIM);
  const animBuf = new Uint32Array(DIM * DIM);
  const layer = new Uint32Array(DIM * DIM);

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function makeRamp(list) { return list.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(ramp, lum, x, y, amt = 0.22) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const idx = Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + b * amt + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function roundBox(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(0, x0 + r - x, x - (x1 - r));
    const dy = Math.max(0, y0 + r - y, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && iy >= 4 && ix < DIM - 4 && iy < DIM - 4) layer[iy * DIM + ix] = c;
  }
  function commit(dest, darkC, midC, lightC) {
    const tmp = new Uint32Array(DIM * DIM);
    for (let y = 2; y < DIM - 2; y++) {
      const row = y * DIM;
      for (let x = 2; x < DIM - 2; x++) {
        const i = row + x;
        if (layer[i]) { tmp[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - DIM] || layer[i + DIM]) {
          tmp[i] = (layer[i - DIM] && !layer[i + DIM]) ? darkC : (layer[i + DIM] && !layer[i - DIM]) ? lightC : midC;
        }
      }
    }
    for (let i = 0; i < DIM * DIM; i++) if (tmp[i]) dest[i] = tmp[i];
    layer.fill(0);
  }

  const NAVY = makeRamp(["#101830", "#1a284f", "#2a3e73", "#405c9c", "#6485c7", "#9bb8eb", "#dceaff"]);
  const WAVE = makeRamp(["#0f316b", "#184f9e", "#2674c9", "#42a4f5", "#82d4ff", "#c4f0ff", "#f2fcff"]);
  const OUT_ND = rgb("#0d1326"), OUT_NM = rgb("#1e2d52"), OUT_NL = rgb("#3b5285");
  const OUT_BD = rgb("#0d2247"), OUT_BM = rgb("#1b3f7a"), OUT_BL = rgb("#3264ad");

  function buildSpeaker() {
    const bx0 = 22, bx1 = 56, by0 = 53, by1 = 111;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (!roundBox(x, y, bx0, by0, bx1, by1, 8)) continue;
        const v = (y - by0) / (by1 - by0);
        const u = (x - bx0) / (bx1 - bx0);
        let l = 0.68 - v * 0.42 - u * 0.14;
        if (y <= by0 + 4) l = 0.88;
        if (y >= by1 - 4) l -= 0.18;
        plot(x, y, dither(NAVY, l, x, y, 0.22));
      }
    }
    const cx0 = 53, cx1 = 100;
    for (let x = cx0; x <= cx1; x++) {
      const u = (x - cx0) / (cx1 - cx0);
      const top = 53 - u * 31.5;
      const bot = 111 + u * 31.5;
      for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
        const v = (y - top) / (bot - top || 1);
        let l = 0.72 - v * 0.46 - u * 0.08;
        if (y <= top + 6) l = 0.94 - u * 0.1;
        if (y >= bot - 6) l -= 0.22;
        if (x >= cx1 - 5) l = v < 0.38 ? 0.86 : v < 0.74 ? 0.56 : 0.28;
        plot(x, y, dither(NAVY, l, x, y, 0.22));
      }
    }
    commit(spkBuf, OUT_ND, OUT_NM, OUT_NL);
  }

  buildSpeaker();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (f / LOOP) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const waveShift = Math.round(pulse * 3.8);

    animBuf.set(spkBuf);

    // Single modest rounded sky-blue sound-wave arc gently breathing
    const acx = 103 + waveShift, acy = 82;
    const r = 27.6 + pulse * 2.4;
    const halfAng = 0.78 + pulse * 0.06;
    const thick = 6.2;
    const steps = 64;
    layer.fill(0);
    for (let i = 0; i <= steps; i++) {
      const a = -halfAng + (i / steps) * (halfAng * 2);
      const xC = acx + Math.cos(a) * r;
      const yC = acy + Math.sin(a) * r;
      const cap = Math.min(i, steps - i);
      const eff = cap < 5 ? (cap / 5) * thick : thick;
      for (let dr = -eff; dr <= eff; dr += 0.5) {
        const xx = Math.round(xC + Math.cos(a) * dr);
        const yy = Math.round(yC + Math.sin(a) * dr);
        const l = 0.48 + pulse * 0.36 + (a < 0 ? 0.12 : -0.14) - (dr < 0 ? 0.06 : -0.12);
        plot(xx, yy, dither(WAVE, l, xx, yy, 0.2));
      }
    }
    commit(animBuf, OUT_BD, OUT_BM, OUT_BL);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_volume_low_hi;
}
]);
