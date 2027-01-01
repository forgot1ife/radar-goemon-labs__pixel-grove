window.pixelBatch("9181-hi",[
function(){
const tool_tent_pack_hi = (() => {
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
  function dither(ramp, lum, x, y, amt = 0.34) {
    const b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const idx = Math.floor(clamp(lum, 0, 1) * (ramp.length - 1) + b * amt + 0.5);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function setOutline(dest, src, darkCol, midCol, lightCol, thick = 1) {
    for (let y = 2; y < DIM - 2; y++) {
      const row = y * DIM;
      for (let x = 2; x < DIM - 2; x++) {
        const i = row + x;
        if (src[i]) { dest[i] = src[i]; continue; }
        let hit = false;
        let hitTop = false;
        if (src[i - 1] || src[i + 1] || src[i - DIM] || src[i + DIM]) {
          hit = true;
          hitTop = !!src[i + DIM] && !src[i - DIM];
        } else if (thick > 1) {
          if (src[i - 2] || src[i + 2] || src[i - DIM * 2] || src[i + DIM * 2] ||
              src[i - DIM - 1] || src[i - DIM + 1] || src[i + DIM - 1] || src[i + DIM + 1]) {
            hit = true;
            hitTop = false;
          }
        }
        if (hit) {
          const nearBottom = src[i - DIM] && !src[i + DIM];
          dest[i] = nearBottom ? darkCol : hitTop ? lightCol : midCol;
        }
      }
    }
  }
  function commitLayer(dest, darkCol, midCol, lightCol, thick = 1) {
    const tmp = new Uint32Array(DIM * DIM);
    setOutline(tmp, layer, darkCol, midCol, lightCol, thick);
    for (let i = 0; i < DIM * DIM; i++) if (tmp[i]) dest[i] = tmp[i];
    layer.fill(0);
  }
  function plot(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix >= 4 && iy >= 4 && ix < DIM - 4 && iy < DIM - 4) layer[iy * DIM + ix] = c;
  }

  // Olive-forest canvas, warm cream lining, saddle leather, antique brass, steel stakes
  const CANVAS = makeRamp(["#132a1d", "#1c3b27", "#275234", "#366c3e", "#4b8747", "#6aa554", "#8ec067", "#b5d986", "#d8ecad"]);
  const LINING = makeRamp(["#5d4d39", "#7c674c", "#9e8562", "#bea47c", "#d9c298", "#ecdbb6", "#f8eed3"]);
  const LEATHER = makeRamp(["#2b130a", "#452012", "#622f1a", "#834222", "#a55a2e", "#c67841", "#e0995d", "#f1bc84"]);
  const BRASS = makeRamp(["#3c1e07", "#60330b", "#8a4f12", "#b7741c", "#de9f29", "#f6c949", "#ffe680", "#fff7c8"]);
  const STEEL = makeRamp(["#1f2533", "#343e54", "#4f5e7a", "#7284a3", "#9fb2cf", "#cbdaf0", "#f0f7ff"]);
  const STITCH = rgb("#eed8ad");
  const WHITE = rgb("#fffef5");
  const OUT_D = rgb("#1e1218"), OUT_M = rgb("#321f1c"), OUT_L = rgb("#523a2c");
  const OUT_LD = rgb("#28120c"), OUT_LM = rgb("#472013"), OUT_LL = rgb("#693720");
  const OUT_BD = rgb("#361a08"), OUT_BM = rgb("#5c310d");

  const cx = 82, cy = 91;
  const tilt = -0.145;
  const ca = Math.cos(tilt), sa = Math.sin(tilt);
  const bodyHalfLen = 43.5, radX = 23.5, radY = 34.5;

  function toUV(x, y) {
    const dx = x - cx, dy = y - cy;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  }
  function weaveTex(u, v) {
    const warp = Math.sin(u * 2.1) * 0.5 + 0.5;
    const weft = Math.sin(v * 2.1) * 0.5 + 0.5;
    const cross = ((Math.floor(u * 0.7) + Math.floor(v * 0.7)) & 1) ? warp : weft;
    return (cross - 0.5) * 0.085;
  }

  // Build static tent pack sprite into baseBuf
  function buildBase() {
    // 1. Rear steel tent stakes peeking behind top edge
    for (let s = -54; s <= 46; s += 0.5) {
      const x0 = 80 + s * 0.96, y0 = 49 - s * 0.145;
      for (let d = -3.4; d <= 3.4; d += 0.5) {
        const px = Math.round(x0 - d * 0.145), py = Math.round(y0 - d * 0.98);
        const nl = 0.56 - d * 0.14 + (valueNoise(px * 0.3, py * 0.3) - 0.5) * 0.08;
        plot(px, py, s > 39 ? dither(BRASS, nl + 0.08, px, py, 0.2) : dither(STEEL, nl, px, py, 0.2));
      }
    }
    // Pointed stake tip on left
    for (let i = 0; i < 8; i++) {
      const x0 = 28 - i, y0 = 57 + i * 0.16;
      const hw = Math.max(0.4, 3.2 - i * 0.42);
      for (let d = -hw; d <= hw; d += 0.5) {
        plot(x0, y0 + d, dither(STEEL, 0.72 - d * 0.16, x0 | 0, (y0 + d) | 0, 0.15));
      }
    }
    commitLayer(baseBuf, OUT_D, OUT_M, OUT_L, 1);

    // 2. Arched leather carry handle with stitched center grip pad
    for (let t = 0; t <= 160; t++) {
      const ang = Math.PI + (t / 160) * Math.PI;
      const hx = 82 + Math.cos(ang) * 31.5;
      const hy = 58 + Math.sin(ang) * 26.5;
      const isPad = ang > Math.PI * 1.35 && ang < Math.PI * 1.65;
      const hw = isPad ? 5.8 : 3.7;
      for (let r = -hw; r <= hw; r += 0.5) {
        const px = Math.round(hx + Math.cos(ang) * r);
        const py = Math.round(hy + Math.sin(ang) * r);
        let l = 0.55 - r * 0.1 + (py < 36 ? 0.18 : -0.06);
        l += (valueNoise(px * 0.25, py * 0.25) - 0.5) * 0.09;
        if (Math.abs(Math.abs(r) - (hw - 1.3)) < 0.45 && (t % 5 === 0)) {
          plot(px, py, STITCH);
        } else {
          plot(px, py, dither(LEATHER, l, px, py, 0.25));
        }
      }
    }
    // Wrap seam bands on handle pad ends
    for (const ang of [Math.PI * 1.36, Math.PI * 1.64]) {
      const hx = 82 + Math.cos(ang) * 31.5;
      const hy = 58 + Math.sin(ang) * 26.5;
      for (let r = -5.5; r <= 5.5; r += 0.5) {
        plot(hx + Math.cos(ang) * r, hy + Math.sin(ang) * r, LEATHER[1]);
        plot(hx + Math.cos(ang) * r + 1, hy + Math.sin(ang) * r, BRASS[5]);
      }
    }
    commitLayer(baseBuf, OUT_LD, OUT_LM, OUT_LL, 1);

    // 3. Main rolled olive-green canvas tent cylinder
    for (let y = 34; y < 142; y++) {
      for (let x = 14; x < 150; x++) {
        const [u, v] = toUV(x, y);
        const duR = (u - bodyHalfLen) / (radX * 0.78);
        const dvR = v / radY;
        const duL = (u + bodyHalfLen) / radX;
        const dvL = v / radY;
        const inCyl = u >= -bodyHalfLen && u <= bodyHalfLen && Math.abs(v) <= radY;
        const inR = duR * duR + dvR * dvR <= 1;
        const inL = duL * duL + dvL * dvL <= 1;
        if (!inCyl && !inR && !inL) continue;

        const nv = clamp(v / radY, -1, 1);
        const nz = Math.sqrt(Math.max(0, 1 - nv * nv));
        let l = 0.31 - 0.48 * nv + 0.44 * nz - (u / 110) * 0.11;
        // Organic fabric wrinkles & broad cloth rolls
        const n = valueNoise(u * 0.08 + 3.1, v * 0.11 - 1.4);
        l += (n - 0.5) * 0.11;
        l += Math.sin(u * 0.16 + n * 2.2) * 0.045;
        // Cinch compression troughs around straps at u = -22 and +22
        const dS1 = Math.abs(u + 22);
        const dS2 = Math.abs(u - 22);
        const dMin = Math.min(dS1, dS2);
        if (dMin < 8.5) l -= (1 - dMin / 8.5) * 0.16;
        else if (dMin < 14.5) l += Math.sin((dMin - 8.5) / 6 * Math.PI) * 0.085;
        // Micro canvas weave
        l += weaveTex(u, v);
        // Right rounded cap seam fold
        if (inR && u > bodyHalfLen) {
          const r2 = duR * duR + dvR * dvR;
          if (Math.abs(r2 - 0.56) < 0.09) l -= 0.22;
          else if (Math.abs(r2 - 0.46) < 0.06) l += 0.1;
          l -= 0.08;
        }
        // Subtle lower rim shadow
        if (nv > 0.72) l -= (nv - 0.72) * 0.42;
        // Front reinforcement stitched hem
        let c = dither(CANVAS, l, x, y, 0.32);
        if (Math.abs(v - 15) < 0.8 && u > -40 && u < 41) {
          c = ((Math.floor(u + 60) % 5) < 2) ? CANVAS[8] : CANVAS[0];
        }
        if (Math.abs(v + 24) < 0.8 && u > -40 && u < 41) {
          c = ((Math.floor(u + 60) % 5) < 2) ? CANVAS[7] : CANVAS[1];
        }
        // Sewn corner pocket patch between straps
        if (Math.abs(u) <= 10.5 && v >= 6 && v <= 26) {
          if (Math.abs(u) > 9.3 || v > 24.8 || v < 7.2) {
            c = v < 7.5 ? CANVAS[6] : CANVAS[0];
          } else {
            const pl = 0.56 - (v - 16) * 0.02 + weaveTex(u * 1.1, v * 1.1);
            c = dither(CANVAS, pl, x, y, 0.26);
          }
        }
        plot(x, y, c);
      }
    }
    // Small brass snap button on pocket patch
    for (let y = 104; y <= 112; y++) {
      for (let x = 78; x <= 86; x++) {
        const d = Math.hypot(x - 82, y - 108);
        if (d <= 3.6) plot(x, y, dither(BRASS, 0.72 - (x - 82) * 0.08 - (y - 108) * 0.1, x, y, 0.16));
        else if (d <= 4.4) plot(x, y, CANVAS[0]);
      }
    }
    commitLayer(baseBuf, OUT_D, OUT_M, rgb("#2e4b30"), 1);

    // 4. Left spiral rolled cloth end-face (alternating cream lining & green canvas folds)
    const cxL = cx - bodyHalfLen * ca, cyL = cy - bodyHalfLen * sa;
    for (let y = 44; y < 140; y++) {
      for (let x = 12; x < 74; x++) {
        const dx = x - cxL, dy = y - cyL;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const rr = Math.hypot(u / radX, v / radY);
        if (rr > 1.0) continue;
        const ang = Math.atan2(v / radY, u / radX);
        const warp = valueNoise(u * 0.2, v * 0.2) * 0.06;
        const sp = ((rr * 3.8 + (ang + Math.PI) / (Math.PI * 2) + warp) % 1 + 1) % 1;
        let l = 0.64 - 0.3 * (v / radY) - rr * 0.18 + weaveTex(u * 0.9, v * 0.9);
        let c;
        if (rr > 0.87) {
          c = dither(CANVAS, l - 0.08, x, y, 0.26);
          if (rr < 0.91) c = CANVAS[1];
        } else if (rr < 0.20) {
          // Hollow dark core + peeking silver tent pole ferrule
          const pr = rr / 0.20;
          if (pr < 0.62) {
            c = dither(STEEL, 0.78 - (u + v) * 0.06, x, y, 0.2);
          } else {
            c = CANVAS[0];
          }
        } else if (sp < 0.44) {
          const ridge = Math.sin((sp / 0.44) * Math.PI);
          c = dither(LINING, l + 0.05 + ridge * 0.14, x, y, 0.28);
        } else {
          const ridge = Math.sin(((sp - 0.44) / 0.56) * Math.PI);
          c = dither(CANVAS, l - 0.12 + ridge * 0.12, x, y, 0.28);
        }
        if (rr >= 0.20 && rr <= 0.87 && (sp < 0.07 || Math.abs(sp - 0.44) < 0.065)) {
          c = sp < 0.07 ? CANVAS[0] : LINING[0];
        }
        plot(x, y, c);
      }
    }
    commitLayer(baseBuf, OUT_D, OUT_M, OUT_L, 1);

    // 5. Two thick brown saddle-leather straps wrapping cleanly around the roll
    const strapUs = [-22, 22];
    for (const su of strapUs) {
      for (let y = 40; y < 144; y++) {
        for (let x = 36; x < 130; x++) {
          const [u, v] = toUV(x, y);
          if (Math.abs(u - su) > 6.6 || Math.abs(v) > radY + 1.8) continue;
          const nv = v / (radY + 1.8);
          const nz = Math.sqrt(Math.max(0, 1 - nv * nv));
          let l = 0.28 - 0.50 * nv + 0.45 * nz + (valueNoise(u * 0.35, v * 0.25) - 0.5) * 0.12;
          const edgeD = 6.6 - Math.abs(u - su);
          if (edgeD < 1.8) l -= 0.18;
          if (Math.abs(u - su + 3.2) < 0.7 && v < 12) l += 0.14;
          let c = dither(LEATHER, l, x, y, 0.26);
          // Saddle stitching dots along both margins
          if (Math.abs(Math.abs(u - su) - 4.4) < 0.55 && ((Math.floor(v + 60) % 5) < 2)) {
            c = STITCH;
          }
          // Punched belt holes below buckle
          if (v > 14 && v < 30 && Math.abs(u - su) < 1.4) {
            const hy = ((v - 14) % 6.5);
            if (Math.hypot(u - su, hy - 3.0) < 1.45) c = LEATHER[0];
          }
          plot(x, y, c);
        }
      }
      // Top antique brass D-ring anchor loop
      const tx = cx + su * ca + (radY + 3) * sa;
      const ty = cy + su * sa - (radY + 3) * ca;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx * 0.95, dy);
          if (d >= 2.8 && d <= 5.2) {
            const bl = 0.68 - dy * 0.08 - dx * 0.05;
            plot(tx + dx, ty + dy, dither(BRASS, bl, (tx + dx) | 0, (ty + dy) | 0, 0.16));
          }
        }
      }
      commitLayer(baseBuf, OUT_LD, OUT_LM, OUT_LL, 1);

      // Chunky beveled brass roller buckle on front face
      const bx = Math.round(cx + su * ca - 2 * sa);
      const by = Math.round(cy + su * sa + 2 * ca);
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const adx = Math.abs(dx), ady = Math.abs(dy);
          if (adx > 9.5 || ady > 9.5) continue;
          if (adx > 7.5 && ady > 7.5 && (adx - 7.5) ** 2 + (ady - 7.5) ** 2 > 4.2) continue;
          const isOuter = adx >= 5.2 || ady >= 5.8;
          const isProng = adx <= 1.3 && ady <= 6.2;
          if (!isOuter && !isProng) continue;
          let bl = 0.66 - dy * 0.045 - dx * 0.032;
          if (isOuter && (adx >= 8.2 || ady >= 8.4)) bl -= 0.18;
          if (isOuter && dy < -5.8 && dx < 4) bl += 0.18;
          if (isProng) bl = dx <= 0 ? 0.85 : 0.35;
          plot(bx + dx, by + dy, dither(BRASS, bl, bx + dx, by + dy, 0.18));
        }
      }
      plot(bx - 7, by - 7, WHITE);
      plot(bx - 6, by - 7, BRASS[7]);
      commitLayer(baseBuf, OUT_BD, OUT_BM, OUT_LL, 1);
    }

    // Subtle ground contact rim under pack (transparent background, crisp edge only)
    for (let y = 2; y < DIM - 2; y++) {
      for (let x = 2; x < DIM - 2; x++) {
        const i = y * DIM + x;
        if (!baseBuf[i]) continue;
        if (y > 116 && !baseBuf[i + DIM]) {
          // darken lowest row edges slightly for grounded silhouette
          const c = baseBuf[i];
          const r = (c & 255) * 0.82 | 0;
          const g = ((c >> 8) & 255) * 0.82 | 0;
          const b = ((c >> 16) & 255) * 0.82 | 0;
          baseBuf[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
        }
      }
    }
  }

  function stampSparkle(dest, cx0, cy0, r, col) {
    if (r < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.55 ? col : WHITE;
      if (x0 + k > 2 && x0 + k < DIM - 2) dest[y0 * DIM + x0 + k] = c;
      if (y0 + k > 2 && y0 + k < DIM - 2) dest[(y0 + k) * DIM + x0] = c;
    }
    if (r >= 4) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          dest[(y0 + dy) * DIM + x0 + dx] = (dx && dy) ? col : WHITE;
        }
      }
    }
    // Crisp dark rim dots around center
    for (let k = -r - 1; k <= r + 1; k++) {
      const tx = x0 + k;
      if (tx <= 2 || tx >= DIM - 2) continue;
      if (!dest[(y0 - 1) * DIM + tx] && Math.abs(k) >= 2 && Math.abs(k) <= r) dest[(y0 - 1) * DIM + tx] = OUT_BD;
      if (!dest[(y0 + 1) * DIM + tx] && Math.abs(k) >= 2 && Math.abs(k) <= r) dest[(y0 + 1) * DIM + tx] = OUT_BD;
    }
  }

  buildBase();
  const buckleCenters = [-22, 22].map(su => [
    Math.round(cx + su * ca - 2 * sa),
    Math.round(cy + su * sa + 2 * ca)
  ]);

  // Pre-bake base sprite bounds for fast row-by-row copy with slight bounce/squash
  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (f / LOOP) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph * 2) * -4.2);
    const squash = Math.max(0, Math.sin(ph * 2 - Math.PI * 0.5)) * 0.028;
    const sx = 1 + squash;
    const sy = 1 - squash * 1.15;

    animBuf.fill(0);
    // Copy scaled/bounced base tent pack with integer nearest sampling
    const pivX = 82, pivY = 122;
    for (let y = 12; y < DIM - 12; y++) {
      const srcY = Math.round(pivY + (y - (pivY + bounce)) / sy);
      if (srcY < 10 || srcY >= DIM - 10) continue;
      const sRow = srcY * DIM, dRow = y * DIM;
      for (let x = 10; x < DIM - 10; x++) {
        const srcX = Math.round(pivX + (x - pivX) / sx);
        if (srcX >= 10 && srcX < DIM - 10) {
          const c = baseBuf[sRow + srcX];
          if (c) animBuf[dRow + x] = c;
        }
      }
    }

    // Swinging loose leather strap tail under right buckle
    const sway = Math.sin(ph) * 4.5;
    const tx0 = Math.round(cx + 22 * ca - (radY - 1) * sa);
    const ty0 = Math.round(cy + 22 * sa + (radY - 1) * ca + bounce);
    layer.fill(0);
    for (let j = 0; j <= 16; j++) {
      const fJ = j / 16;
      const px0 = tx0 + fJ * 3.5 + sway * fJ * fJ;
      const py0 = ty0 + j;
      const hw = j > 13 ? 3.5 - (j - 13) * 0.9 : 3.5;
      for (let dx = -hw; dx <= hw; dx += 0.5) {
        const ix = Math.round(px0 + dx), iy = Math.round(py0);
        const l = 0.54 - (dx / 4) * 0.24 - fJ * 0.16;
        plot(ix, iy, dither(LEATHER, l, ix, iy, 0.2));
      }
    }
    commitLayer(animBuf, OUT_LD, OUT_LM, OUT_LL, 1);

    // Sweeping specular glint across both brass buckles
    const sweep = (f / 26) * 28 - 14;
    if (f < 28) {
      for (let i = 0; i < 2; i++) {
        const [bx0, by0] = buckleCenters[i];
        const bx = bx0, by = by0 + bounce;
        const off = i * 6;
        for (let dy = -9; dy <= 9; dy++) {
          for (let dx = -9; dx <= 9; dx++) {
            const adx = Math.abs(dx), ady = Math.abs(dy);
            if (adx < 5 && ady < 5 && adx > 1) continue;
            if (Math.abs((dx + dy) - (sweep - off)) < 2.2) {
              const p = (by + dy) * DIM + (bx + dx);
              if (animBuf[p] && animBuf[p] !== OUT_BD && animBuf[p] !== OUT_BM) {
                animBuf[p] = Math.abs((dx + dy) - (sweep - off)) < 1.0 ? WHITE : BRASS[7];
              }
            }
          }
        }
      }
    }

    // Crisp buckle sparkle stars
    const s1 = (f - 6 + LOOP) % LOOP;
    if (s1 < 10) stampSparkle(animBuf, buckleCenters[0][0] - 4, buckleCenters[0][1] - 6 + bounce, [0, 2, 4, 7, 8, 6, 4, 2, 1, 0][s1], BRASS[6]);
    const s2 = (f - 22 + LOOP) % LOOP;
    if (s2 < 10) stampSparkle(animBuf, buckleCenters[1][0] + 4, buckleCenters[1][1] - 5 + bounce, [0, 2, 4, 6, 7, 5, 3, 2, 1, 0][s2], BRASS[6]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_tent_pack_hi;
},
function(){
const tool_iron_shovel_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(DIM * DIM);
  const bladeMask = new Uint8Array(DIM * DIM);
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
  function dither(ramp, lum, x, y, amt = 0.3) {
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

  const STEEL = makeRamp(["#1b2130", "#2a3347", "#3f4d68", "#5a6c8c", "#7a90b3", "#a2b7d4", "#cce0f5", "#edf6ff", "#ffffff"]);
  const WOOD = makeRamp(["#2e160c", "#4b2513", "#6b381b", "#8d4e24", "#b26932", "#d18a4a", "#e8b071", "#f6d49f"]);
  const RED = makeRamp(["#380a16", "#5c1120", "#871b27", "#b5282e", "#dc413e", "#f46854", "#ff997d", "#ffd0bc"]);
  const BRASS = makeRamp(["#422108", "#703c0d", "#a66218", "#d99324", "#f8c844", "#fff09c"]);
  const WHITE = rgb("#ffffff");
  const OUT_SD = rgb("#1a1f2c"), OUT_SM = rgb("#2b3347"), OUT_SL = rgb("#4b5873");
  const OUT_WD = rgb("#26120a"), OUT_WM = rgb("#422112"), OUT_WL = rgb("#643920");
  const OUT_RD = rgb("#2e0914"), OUT_RM = rgb("#56121e"), OUT_RL = rgb("#7e282d");

  const cx = 82, cy = 82;
  const inv = Math.SQRT1_2;
  function toUV(x, y) {
    const dx = x - cx, dy = y - cy;
    // u runs from bottom-left blade tip (-80) to top-right grip end (+80)
    return [(dx - dy) * inv, (dx + dy) * inv];
  }

  function buildBase() {
    // 1. Forged steel spade blade with bevel edge, central spine, rolled shoulder lips, hammered dimples
    for (let y = 40; y < 156; y++) {
      for (let x = 10; x < 120; x++) {
        const [u, v] = toUV(x, y);
        if (u < -77.5 || u > -6.0) continue;
        let hw = 0;
        if (u >= -26.0) {
          const tt = (-u - 6.0) / 20.0;
          hw = 23.0 + tt * 5.2;
          // Rolled footrest top lip
          if (u > -13.5 && Math.abs(v) > 8.2) hw = 27.5;
        } else {
          const tt = (u + 77.5) / 51.5;
          hw = 28.2 * Math.pow(Math.max(0, tt), 0.62);
        }
        if (Math.abs(v) > hw) continue;
        const edgeDist = hw - Math.abs(v);
        // Two angled forged facets meeting along crisp center ridge
        let l = v < 0 ? 0.62 + 0.14 * (1 - Math.abs(v) / (hw || 1)) : 0.34 - 0.11 * (Math.abs(v) / (hw || 1));
        // Forged shoulder bend contour & underside fold
        if (u > -16.5) l = v < 0 ? 0.72 - (u + 16.5) * 0.015 : 0.24;
        if (u > -13.2 && u < -6.8 && Math.abs(v) > 9.5) {
          l = v < 0 ? 0.88 : 0.16;
          if (u < -11.4) l -= 0.18;
        }
        // Bright honed bevel edge
        if (edgeDist < 5.0 && u < -20) {
          l = v < 0 ? 0.84 + (5 - edgeDist) * 0.025 : 0.64 + (5 - edgeDist) * 0.025;
        }
        // Hammered metal micro texture
        const h1 = valueNoise(u * 0.32 + 5.2, v * 0.32 - 2.1);
        const h2 = hash2(x, y);
        if (u < -20 && edgeDist > 5.5) {
          l += (h1 - 0.5) * 0.16;
          if (h2 > 0.96) l += 0.1;
          else if (h2 < 0.04) l -= 0.1;
        }
        // Crisp forged scratches across working edge
        if (Math.abs(u + 42 - v * 0.45) < 0.6 && v > 5 && v < 14) l += 0.16;
        if (Math.abs(u + 52 + v * 0.25) < 0.6 && v < -6 && v > -15) l -= 0.14;
        let c = dither(STEEL, l, x, y, 0.28);
        // Sharp spine crease
        if (u < -14 && u > -70) {
          if (Math.abs(v - 1.1) < 0.7) c = STEEL[0];
          else if (Math.abs(v + 1.1) < 0.7) c = STEEL[7];
        }
        // Razor tip glint
        if (u < -71 && Math.abs(v) < 2.1) c = STEEL[8];
        plot(x, y, c);
        bladeMask[y * DIM + x] = 1;
      }
    }
    commit(baseBuf, OUT_SD, OUT_SM, OUT_SL);

    // 2. Turned ash-wood shaft handle with organic wood grain
    for (let y = 26; y < 126; y++) {
      for (let x = 44; x < 140; x++) {
        const [u, v] = toUV(x, y);
        if (u < -2 || u > 46.5 || Math.abs(v) > 6.5) continue;
        const nv = v / 6.5;
        let l = 0.58 - nv * 0.36;
        // Flowing wood grain rings along shaft length
        const grain = Math.sin(nv * 7.5 + valueNoise(u * 0.12, nv * 1.4) * 3.8);
        l += grain * 0.08;
        if (nv < -0.58) l += 0.14;
        if (nv > 0.62) l -= 0.14;
        // Tiny knot near mid shaft
        const kd = Math.hypot((u - 25) * 0.45, v - 1.5);
        if (kd < 2.2) l -= (1 - kd / 2.2) * 0.28;
        plot(x, y, dither(WOOD, l, x, y, 0.24));
      }
    }
    commit(baseBuf, OUT_WD, OUT_WM, OUT_WL);

    // 3. Forged iron socket neck sleeve with brass rivets
    for (let y = 60; y < 120; y++) {
      for (let x = 48; x < 108; x++) {
        const [u, v] = toUV(x, y);
        if (u < -16.5 || u > 12.0) continue;
        const hw = u < -5 ? 8.8 + (-5 - u) * 0.35 : 8.1;
        if (Math.abs(v) > hw) continue;
        const nv = v / hw;
        let l = 0.56 - nv * 0.38 + (valueNoise(u * 0.28, v * 0.28) - 0.5) * 0.1;
        if (u > 9.5) l -= 0.18;
        if (nv < -0.45) l += 0.16;
        // Pressed collar lip rings
        if (Math.abs(u - 6.5) < 1.0 || Math.abs(u + 4.5) < 1.0) l -= 0.15;
        if (Math.abs(u - 7.8) < 0.8 || Math.abs(u + 3.2) < 0.8) l += 0.14;
        plot(x, y, dither(STEEL, l, x, y, 0.22));
      }
    }
    // Two domed brass rivets
    for (const ru of [-6.0, 4.5]) {
      const rx = Math.round(cx + ru * inv);
      const ry = Math.round(cy - ru * inv);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.7) plot(rx + dx, ry + dy, dither(BRASS, 0.72 - dx * 0.12 - dy * 0.12, rx + dx, ry + dy, 0.15));
          else if (d <= 3.5) plot(rx + dx, ry + dy, STEEL[0]);
        }
      }
    }
    commit(baseBuf, OUT_SD, OUT_SM, OUT_SL);

    // 4. Brass lower cuff ferrule + sculpted glossy red D-grip handle
    for (let y = 12; y < 80; y++) {
      for (let x = 86; x < 156; x++) {
        const [u, v] = toUV(x, y);
        // Brass collar cuff
        if (u >= 39.5 && u <= 46.8 && Math.abs(v) <= 8.5) {
          const nv = v / 8.5;
          let l = 0.62 - nv * 0.36;
          if (u > 44.5) l -= 0.15;
          if (u < 41.2) l += 0.14;
          plot(x, y, dither(BRASS, l, x, y, 0.18));
        }
      }
    }
    commit(baseBuf, OUT_WD, OUT_WM, OUT_WL);

    for (let y = 10; y < 74; y++) {
      for (let x = 90; x < 156; x++) {
        const [u, v] = toUV(x, y);
        const inBase = u >= 45.5 && u <= 54.5 && Math.abs(v) <= 18.8;
        const armL = u >= 50.0 && u <= 71.5 && Math.abs(v + 15.2) <= 5.4;
        const armR = u >= 50.0 && u <= 71.5 && Math.abs(v - 15.2) <= 5.4;
        const topBar = u >= 64.5 && u <= 76.5 && Math.abs(v) <= 19.6;
        if (!inBase && !armL && !armR && !topBar) continue;
        // Round outer corners smoothly
        if (u > 70.5 && Math.abs(v) > 13.8 && Math.hypot(u - 70.5, Math.abs(v) - 13.8) > 6.0) continue;
        if (u < 50.5 && Math.abs(v) > 13.5 && Math.hypot(50.5 - u, Math.abs(v) - 13.5) > 5.3) continue;
        // Hollow inner opening for the gloved hand
        if (u > 54.2 && u < 64.8 && Math.abs(v) < 10.6) {
          if (Math.hypot(Math.max(0, Math.abs(u - 59.5) - 2.3), Math.max(0, Math.abs(v) - 7.8)) < 3.1) continue;
        }
        let l = 0.54 - (v / 22) * 0.32 + (u - 58) * 0.014;
        // Glossy top handle highlight bar
        if (u >= 67.5 && u <= 73.5 && Math.abs(v) <= 15.5) l += 0.16;
        if (u > 73.5 && Math.abs(v) < 16) l = v < 0 ? 0.9 : 0.62;
        // Inner hole bevel shadow
        if (u > 53 && u < 66 && Math.abs(v) < 12.2) l -= 0.14;
        // Molded anti-slip grip grooves on top crossbar
        if (u > 66 && u < 75 && (Math.abs(v) < 1.2 || Math.abs(Math.abs(v) - 6.8) < 0.95)) l -= 0.14;
        // Subtle painted enamel wear glint
        if (u > 72 && u < 74 && v > -12 && v < -2) l = 0.92;
        plot(x, y, dither(RED, l, x, y, 0.24));
      }
    }
    // Small brass cross-pin rivet in handle base
    const gx = Math.round(cx + 50.0 * inv);
    const gy = Math.round(cy - 50.0 * inv);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.1) plot(gx + dx, gy + dy, dither(BRASS, 0.72 - dx * 0.16 - dy * 0.16, gx + dx, gy + dy, 0.1));
      }
    }
    commit(baseBuf, OUT_RD, OUT_RM, OUT_RL);
  }

  function stampSparkle(dest, x0, y0, r, col) {
    if (r < 1) return;
    const cx0 = Math.round(x0), cy0 = Math.round(y0);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? col : WHITE;
      if (cx0 + k > 2 && cx0 + k < DIM - 2) dest[cy0 * DIM + cx0 + k] = c;
      if (cy0 + k > 2 && cy0 + k < DIM - 2) dest[(cy0 + k) * DIM + cx0] = c;
    }
    if (r >= 5) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) dest[(cy0 + dy) * DIM + cx0 + dx] = (dx && dy) ? col : WHITE;
      const d = Math.round(r * 0.42);
      for (let s = -d; s <= d; s++) {
        dest[(cy0 + s) * DIM + cx0 + s] = col;
        dest[(cy0 - s) * DIM + cx0 + s] = col;
      }
    }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const bob = Math.round(Math.sin((f / LOOP) * Math.PI * 2) * 2.5);
    animBuf.fill(0);

    // Subtle sheen band sweeping cleanly down the steel blade toward tip
    const sheenActive = f < 24;
    const bandPos = -6 - f * 3.5;

    for (let y = 12; y < DIM - 12; y++) {
      const srcY = y - bob;
      if (srcY < 6 || srcY >= DIM - 6) continue;
      const sRow = srcY * DIM, dRow = y * DIM;
      for (let x = 10; x < DIM - 10; x++) {
        let c = baseBuf[sRow + x];
        if (!c) continue;
        if (sheenActive && bladeMask[sRow + x]) {
          const [u, v] = toUV(x, srcY);
          const d = Math.abs((u + v * 0.42) - bandPos);
          if (d < 6.0) c = d < 2.8 ? WHITE : STEEL[7];
        }
        animBuf[dRow + x] = c;
      }
    }

    // Crisp tip sparkle right as sheen hits blade tip
    const s1 = (f - 19 + LOOP) % LOOP;
    if (s1 < 11) stampSparkle(animBuf, 28, 136 + bob, [0, 2, 5, 8, 9, 7, 5, 3, 2, 1, 0][s1], STEEL[6]);
    const s2 = (f - 7 + LOOP) % LOOP;
    if (s2 < 9) stampSparkle(animBuf, 64, 96 + bob, [0, 2, 4, 5, 4, 2, 1, 0, 0][s2], BRASS[5]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_iron_shovel_hi;
},
function(){
const tool_wood_bucket_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const frontBuf = new Uint32Array(DIM * DIM);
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
  function dither(ramp, lum, x, y, amt = 0.3) {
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

  const WOOD = makeRamp(["#28130b", "#402011", "#5c3018", "#7b4420", "#9e5d2b", "#bf7a3c", "#da9b56", "#ecc07c", "#f9dfa8"]);
  const IRON = makeRamp(["#181c28", "#272f42", "#3b4761", "#556485", "#7688ab", "#a0b2cf", "#cbdaf0", "#f0f7ff"]);
  const WATER = makeRamp(["#0c2e5c", "#134785", "#1c68b3", "#2b8cdb", "#4cb4f5", "#7fd4ff", "#b8ecff", "#e8fbff", "#ffffff"]);
  const OUT_WD = rgb("#21110c"), OUT_WM = rgb("#3b2016"), OUT_WL = rgb("#5d3822");
  const OUT_ID = rgb("#161924"), OUT_IM = rgb("#2b3347"), OUT_IL = rgb("#4c5975");
  const WHITE = rgb("#ffffff");

  const cx = 82, topY = 63, botY = 131;
  const rTop = 47.0, rBot = 35.5;
  const ryTop = 18.2, ryBot = 13.0;
  const wR = rTop - 5.8, wRy = ryTop - 3.8;

  function buildStatic() {
    // 1. Iron bail handle arching gracefully above bucket + turned oak grip
    for (let i = 0; i <= 220; i++) {
      const a = Math.PI + (i / 220) * Math.PI;
      const hx = cx + Math.cos(a) * 48.0;
      const hy = 62 + Math.sin(a) * 40.5;
      for (let dr = -3.0; dr <= 3.0; dr += 0.5) {
        const px = Math.round(hx + Math.cos(a) * dr);
        const py = Math.round(hy + Math.sin(a) * dr);
        let l = 0.54 - dr * 0.14 + (a < Math.PI * 1.6 ? 0.14 : -0.14);
        plot(px, py, dither(IRON, l, px, py, 0.2));
      }
    }
    commit(backBuf, OUT_ID, OUT_IM, OUT_IL);

    // Turned wooden cylindrical handgrip centered at top of handle
    for (let y = 16; y <= 29; y++) {
      for (let x = 65; x <= 99; x++) {
        const ny = (y - 22.5) / 6.5;
        const nx = (x - 82) / 17;
        if (Math.abs(nx) > 0.92 && Math.hypot((Math.abs(nx) - 0.92) * 8, ny * 2.5) > 2.6) continue;
        let l = 0.62 - ny * 0.34 - nx * 0.1 + Math.sin(ny * 6 + nx * 1.5) * 0.06;
        if (Math.abs(x - 67) < 1.2 || Math.abs(x - 97) < 1.2) l -= 0.22;
        plot(x, y, dither(WOOD, l, x, y, 0.22));
      }
    }
    commit(backBuf, OUT_WD, OUT_WM, OUT_WL);

    // 2. Dark wet interior back wall of oak staves behind water
    for (let y = topY - 19; y <= topY + 12; y++) {
      for (let x = cx - 44; x <= cx + 44; x++) {
        const dx = x - cx, dy = y - topY;
        if ((dx / wR) ** 2 + (dy / wRy) ** 2 > 1) continue;
        const sp = (dx + wR) / 13.5;
        const frac = sp - Math.floor(sp);
        let l = 0.22 + (Math.floor(sp) % 2) * 0.06 + (dx > 0 ? 0.12 : -0.04);
        l += (valueNoise(x * 0.25, y * 0.09) - 0.5) * 0.09;
        if (dy < -9) l += 0.09;
        let c = dither(WOOD, l, x, y, 0.24);
        if (frac < 0.11) c = WOOD[0];
        plot(x, y, c);
      }
    }
    commit(backBuf, OUT_WD, OUT_WM, OUT_WL);

    // 3. Front outer rim lip & tapering oak stave barrel wall
    for (let y = topY - 20; y <= topY + 21; y++) {
      for (let x = cx - 49; x <= cx + 49; x++) {
        const dx = x - cx, dy = y - topY;
        const rOut = (dx / rTop) ** 2 + (dy / ryTop) ** 2;
        const rIn = (dx / wR) ** 2 + (dy / wRy) ** 2;
        if (rOut <= 1 && rIn >= 1) {
          let l = 0.66 - (dx / rTop) * 0.22 - (dy / ryTop) * 0.14;
          l += (valueNoise(x * 0.2, y * 0.3) - 0.5) * 0.08;
          // Stave end-grain tick marks across top rim
          const ang = Math.atan2(dy / ryTop, dx / rTop);
          const sPos = ((ang / Math.PI) * 5 + 10) % 1;
          if (sPos < 0.07) l -= 0.28;
          plot(x, y, dither(WOOD, l, x, y, 0.22));
        }
      }
    }

    // Main barrel body with 9 vertical curved oak staves, wood grain, knots, bevels
    for (let y = topY; y <= botY + 14; y++) {
      const ty = clamp((y - topY) / (botY - topY), 0, 1);
      const r = rTop + (rBot - rTop) * ty;
      const ry = ryTop + (ryBot - ryTop) * ty;
      for (let x = cx - Math.ceil(r); x <= cx + Math.ceil(r); x++) {
        const dx = x - cx;
        if (Math.abs(dx) > r) continue;
        const curve = Math.sqrt(Math.max(0, 1 - (dx / r) ** 2)) * ry;
        if (y < topY + curve * 0.96 || y > botY + curve) continue;

        const ang = Math.asin(clamp(dx / r, -1, 1));
        const stavePos = (ang / (Math.PI * 0.5) + 1) * 4.5;
        const staveIdx = Math.floor(stavePos);
        const frac = stavePos - staveIdx;
        const tint = ((staveIdx * 5 + 2) % 3 - 1) * 0.055;

        let l = 0.56 - Math.sin(ang + 0.35) * 0.33 - ty * 0.14 + tint;
        // Flowing wood grain streaks + subtle plank knot
        const gn = valueNoise(frac * 3.5 + staveIdx * 4.7, y * 0.085);
        l += Math.sin(gn * 9.0 + frac * 4.0) * 0.055;
        if (staveIdx === 3 && Math.hypot((frac - 0.55) * 5.0, (y - 96) * 0.26) < 2.2) l -= 0.24;
        if (staveIdx === 6 && Math.hypot((frac - 0.42) * 5.0, (y - 114) * 0.26) < 2.0) l -= 0.2;
        // Under-rim lip shadow & bottom bevel
        if (y < topY + curve + 4.5) l -= (1 - (y - (topY + curve)) / 4.5) * 0.18;
        if (y > botY + curve - 4.0) l -= 0.16;

        let c = dither(WOOD, l, x, y, 0.28);
        if (frac < 0.085 || (staveIdx === 8 && frac > 0.94)) c = WOOD[0];
        else if (frac < 0.16 && dx < 18) c = dither(WOOD, l + 0.14, x, y, 0.15);
        else if (frac > 0.88 && dx > -18) c = dither(WOOD, l - 0.12, x, y, 0.15);
        plot(x, y, c);
      }
    }
    commit(frontBuf, OUT_WD, OUT_WM, OUT_WL);

    // 4. Two curved riveted forged iron hoops with brushed metal highlights
    const hoops = [{ y0: 82, h: 10 }, { y0: 112, h: 10 }];
    for (const hp of hoops) {
      for (let y = hp.y0; y <= hp.y0 + 24; y++) {
        const ty = clamp((y - topY) / (botY - topY), 0, 1);
        const r = rTop + (rBot - rTop) * ty + 1.8;
        const ry = ryTop + (ryBot - ryTop) * ty;
        for (let x = cx - Math.ceil(r); x <= cx + Math.ceil(r); x++) {
          const dx = x - cx;
          if (Math.abs(dx) > r) continue;
          const curve = Math.sqrt(Math.max(0, 1 - (dx / r) ** 2)) * ry;
          const rel = y - (hp.y0 + curve * 0.85);
          if (rel < 0 || rel >= hp.h) continue;
          const ang = Math.asin(clamp(dx / r, -1, 1));
          let l = 0.56 - Math.sin(ang + 0.42) * 0.34;
          l += (valueNoise(x * 0.22, rel * 0.6) - 0.5) * 0.1;
          if (rel < 2.1) l += 0.2;
          else if (rel >= hp.h - 2.2) l -= 0.22;
          plot(x, y, dither(IRON, l, x, y, 0.22));
        }
      }
      // Domed rivets around front of hoop
      for (const rxOff of [-28, -11, 8, 25]) {
        const ty = clamp((hp.y0 + 4 - topY) / (botY - topY), 0, 1);
        const r = rTop + (rBot - rTop) * ty;
        const ry = ryTop + (ryBot - ryTop) * ty;
        if (Math.abs(rxOff) > r - 3) continue;
        const curve = Math.sqrt(Math.max(0, 1 - (rxOff / r) ** 2)) * ry;
        const ryC = Math.round(hp.y0 + curve * 0.85 + 4.5);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= 2.3) plot(cx + rxOff + dx, ryC + dy, dither(IRON, 0.82 - dx * 0.16 - dy * 0.16, cx + rxOff + dx, ryC + dy, 0.1));
            else if (d <= 3.1) plot(cx + rxOff + dx, ryC + dy, IRON[0]);
          }
        }
      }
    }

    // Side forged iron lug ears holding bail handle
    for (const side of [-1, 1]) {
      const ex = cx + side * 46;
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -2; dx <= 5; dx++) {
          if (Math.abs(dy) > 6 && dx > 3) continue;
          const xx = ex + side * dx, yy = 63 + dy;
          let l = 0.54 - dy * 0.045 - dx * 0.05;
          if (dy < -4) l += 0.18;
          plot(xx, yy, dither(IRON, l, xx, yy, 0.16));
        }
      }
      // Lug pin head
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) plot(ex + side * 2 + dx, 62 + dy, dx < 0 && dy < 0 ? IRON[7] : IRON[4]);
        }
      }
    }
    commit(frontBuf, OUT_ID, OUT_IM, OUT_IL);
  }

  function stampSparkle(dest, cx0, cy0, r, col) {
    if (r < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? col : WHITE;
      if (x0 + k > 2 && x0 + k < DIM - 2) dest[y0 * DIM + x0 + k] = c;
      if (y0 + k > 2 && y0 + k < DIM - 2) dest[(y0 + k) * DIM + x0] = c;
    }
    if (r >= 4) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) dest[(y0 + dy) * DIM + x0 + dx] = (dx && dy) ? col : WHITE;
    }
  }

  buildStatic();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (f / LOOP) * Math.PI * 2;
    animBuf.set(backBuf);

    // Sloshing translucent clear-blue water ellipse inside rim
    const yLo = Math.floor(topY - wRy), yHi = Math.ceil(topY + wRy);
    const xLo = Math.floor(cx - wR), xHi = Math.ceil(cx + wR);
    for (let y = yLo; y <= yHi; y++) {
      const row = y * DIM;
      for (let x = xLo; x <= xHi; x++) {
        const dx = x - cx, dy = y - topY;
        const rr = (dx / wR) ** 2 + (dy / wRy) ** 2;
        if (rr > 1) continue;
        const w1 = Math.sin(dx * 0.145 - ph * 2);
        const w2 = Math.cos(dy * 0.30 + ph * 2 + dx * 0.05);
        const slosh = Math.sin(ph * 2) * 2.4;
        const depth = (dy - slosh) / wRy;
        let l = 0.44 + 0.16 * w1 + 0.11 * w2 - depth * 0.08;
        // Soft concentric ripple expanding outward
        const ripR = Math.hypot(dx * 0.72, dy * 1.68);
        const ripP = (ripR - (f / LOOP) * 26 + 52) % 18;
        if (ripP < 2.2 && ripR < 28) l += (1 - ripP / 2.2) * 0.34;
        // Bright curved meniscus & front highlight reflection
        if (rr > 0.68 && rr < 0.94 && dy > 0 && dx < 12 && w1 > -0.25) l = 0.86;
        if (dy > 5.0 && rr > 0.78) l = 0.93;
        animBuf[row + x] = dither(WATER, l, x, y, 0.28);
      }
    }

    // Crisp glinting wave crest dots
    const sx1 = Math.round(cx - 12 + Math.sin(ph * 2) * 7);
    const sx2 = Math.round(cx + 15 - Math.cos(ph * 2) * 6);
    for (let k = 0; k < 4; k++) animBuf[(topY + 2) * DIM + sx1 + k] = k < 3 ? WHITE : WATER[6];
    for (let k = 0; k < 3; k++) animBuf[(topY - 2) * DIM + sx2 + k] = WATER[7];

    // Overlay front rim & wooden stave barrel wall
    for (let i = 0; i < DIM * DIM; i++) {
      if (frontBuf[i]) animBuf[i] = frontBuf[i];
    }

    // Bouncing clear splash droplet arcing gently above water
    const dropT = (f % 24) / 24;
    if (dropT > 0.1 && dropT < 0.9) {
      const side = f < 24 ? -1 : 1;
      const dxC = Math.round(cx + side * (16 + (dropT - 0.5) * 9));
      const dyC = Math.round(topY - 5 - Math.sin(dropT * Math.PI) * 14);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx / 2.2, dy / 3.0);
          if (d <= 1) animBuf[(dyC + dy) * DIM + dxC + dx] = dy < 0 ? WHITE : WATER[6];
          else if (d <= 1.38) animBuf[(dyC + dy) * DIM + dxC + dx] = WATER[1];
        }
      }
    }

    // Water surface sparkles
    const s1 = (f - 4 + LOOP) % LOOP;
    if (s1 < 10) stampSparkle(animBuf, 63, 59, [0, 2, 4, 7, 6, 4, 2, 1, 0, 0][s1], WATER[7]);
    const s2 = (f - 28 + LOOP) % LOOP;
    if (s2 < 10) stampSparkle(animBuf, 102, 57, [0, 2, 4, 6, 7, 5, 3, 1, 0, 0][s2], WATER[7]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wood_bucket_hi;
},
function(){
const tool_oil_can_red_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(DIM * DIM);
  const spoutMask = new Uint8Array(DIM * DIM);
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
  function dither(ramp, lum, x, y, amt = 0.28) {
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

  const RED = makeRamp(["#300712", "#520d1a", "#7c1420", "#aa1d28", "#d43032", "#ef5141", "#ff7e5d", "#ffb296", "#ffe1cf"]);
  const BRASS = makeRamp(["#3b1e07", "#61350b", "#8f5213", "#bf781b", "#e3a629", "#f9cf4c", "#ffea8a", "#fff9cf"]);
  const OIL = makeRamp(["#632d00", "#9e5100", "#d9820a", "#f8b81e", "#ffe359", "#fff9c2"]);
  const OUT_RD = rgb("#260812"), OUT_RM = rgb("#4c121a"), OUT_RL = rgb("#752626");
  const OUT_BD = rgb("#331907"), OUT_BM = rgb("#5e330d"), OUT_BL = rgb("#8a541a");
  const WHITE = rgb("#ffffff");

  const cx = 69, cy = 113;
  const sx0 = 75, sy0 = 78, sx1 = 136, sy1 = 31;
  const sdx = sx1 - sx0, sdy = sy1 - sy0, sLen = sdx * sdx + sdy * sdy;

  function buildBase() {
    // 1. Curved antique brass finger-loop handle on left
    for (let i = 0; i <= 140; i++) {
      const ang = Math.PI * 0.45 + (i / 140) * Math.PI * 1.15;
      const hx = 39 + Math.cos(ang) * 18.8;
      const hy = 111 + Math.sin(ang) * 23.0;
      for (let r = -4.5; r <= 4.5; r += 0.5) {
        const px = Math.round(hx + Math.cos(ang) * r);
        const py = Math.round(hy + Math.sin(ang) * r);
        let l = 0.58 - r * 0.1 + Math.sin(ang) * -0.14;
        if (Math.abs(r) > 3.2) l -= 0.16;
        plot(px, py, dither(BRASS, l, px, py, 0.2));
      }
    }
    commit(baseBuf, OUT_BD, OUT_BM, OUT_BL);

    // 2. Long tapering machined brass spout nozzle sweeping up-right
    for (let y = 22; y < 94; y++) {
      for (let x = 68; x < 145; x++) {
        const tt = ((x - sx0) * sdx + (y - sy0) * sdy) / sLen;
        if (tt < -0.05 || tt > 1.0) continue;
        const px0 = sx0 + tt * sdx, py0 = sy0 + tt * sdy;
        const dist = Math.hypot(x - px0, y - py0);
        const rad = 10.2 * (1 - tt) + 2.8 * tt;
        if (dist > rad) continue;
        const nx = (x - px0) / (rad || 1);
        const ny = (y - py0) / (rad || 1);
        let l = 0.56 - nx * 0.34 - ny * 0.32;
        l += (valueNoise(tt * 14, dist * 0.3) - 0.5) * 0.06;
        // Subtle ferrule collar rings near base and tip
        if (tt > 0.06 && tt < 0.12) l += 0.15;
        if (tt > 0.90 && tt < 0.96) l -= 0.18;
        plot(x, y, dither(BRASS, l, x, y, 0.22));
        spoutMask[y * DIM + x] = 1;
      }
    }
    commit(baseBuf, OUT_BD, OUT_BM, OUT_BL);

    // 3. Glossy red enameled round-domed oiler body
    const rx = 43.5, ry = 35.0, flatBot = 23.0;
    for (let y = 71; y < 146; y++) {
      for (let x = 22; x < 118; x++) {
        const dx = x - cx, dy = y - cy;
        if (dy > flatBot) continue;
        if (dy < 0 && (dx / rx) ** 2 + (dy / ry) ** 2 > 1) continue;
        if (dy >= 0 && Math.abs(dx) > rx + dy * 0.09) continue;

        const u = dx / rx;
        const v = Math.min(1, dy / ry);
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v * 0.65)));
        let l = 0.28 - 0.40 * u - 0.42 * v + 0.48 * z;
        l += (valueNoise(x * 0.15, y * 0.15) - 0.5) * 0.04;

        // Curved studio specular enamel highlight on upper-left shoulder
        const arcD = Math.hypot(u + 0.08, v + 0.05);
        if (u > -0.74 && u < -0.16 && v > -0.82 && v < -0.06 && arcD > 0.50 && arcD < 0.78) {
          l = arcD > 0.56 && arcD < 0.72 ? 0.96 : 0.84;
        }
        if (u > -0.68 && u < -0.46 && v > 0.08 && v < 0.25) l = 0.9;
        // Soft warm bounce reflection on right flank
        if (dy > 8 && dx > 10 && dx < 38) l += 0.13;
        // Crisp rolled lip seam & recessed shadow groove
        if (dy > flatBot - 7.0 && dy <= flatBot - 4.5) l -= 0.24;
        if (dy > flatBot - 4.5 && dy <= flatBot - 2.0) l += 0.10;
        if (dy > flatBot - 2.0) l -= 0.18;
        plot(x, y, dither(RED, l, x, y, 0.26));
      }
    }
    // Decorative brass bottom base plate rim
    for (let dy = 0; dy < 5; dy++) {
      for (let x = cx - 47; x <= cx + 47; x++) {
        const u = (x - cx) / 47;
        const l = (dy < 2 ? 0.68 : 0.34) - u * 0.28;
        plot(x, cy + flatBot + dy, dither(BRASS, l, x, cy + flatBot + dy, 0.18));
      }
    }
    // Tiny side rivets on lower red flange
    for (const rxOff of [-28, 28]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) {
            plot(cx + rxOff + dx, cy + 12 + dy, dx < 0 && dy < 0 ? RED[7] : RED[1]);
          }
        }
      }
    }
    commit(baseBuf, OUT_RD, OUT_RM, OUT_RL);

    // 4. Knurled threaded brass hex collar nut on top of dome
    const nx0 = cx - 13, ny0 = 67;
    for (let y = ny0; y <= ny0 + 15; y++) {
      for (let x = nx0; x <= nx0 + 27; x++) {
        const u = (x - (nx0 + 13.5)) / 13.5;
        const v = (y - ny0) / 15;
        let l = 0.66 - u * 0.32 - v * 0.16;
        // Crisp knurled vertical flutes
        if ((x - nx0) % 4 === 0) l -= 0.22;
        else if ((x - nx0) % 4 === 1) l += 0.12;
        if (y <= ny0 + 2) l += 0.18;
        if (y >= ny0 + 13) l -= 0.18;
        plot(x, y, dither(BRASS, l, x, y, 0.18));
      }
    }
    // Stepped upper washer ring around nozzle root
    for (let y = ny0 - 4; y < ny0; y++) {
      for (let x = cx - 8; x <= cx + 12; x++) {
        const u = (x - cx) / 12;
        plot(x, y, dither(BRASS, 0.72 - u * 0.3, x, y, 0.15));
      }
    }
    commit(baseBuf, OUT_BD, OUT_BM, OUT_BL);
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
    const ph = (f / LOOP) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.0);
    animBuf.fill(0);

    const sheenOn = f < 22;
    const sheenT = f / 22;

    for (let y = 16; y < DIM - 12; y++) {
      const srcY = y - bob;
      if (srcY < 10 || srcY >= DIM - 10) continue;
      const sRow = srcY * DIM, dRow = y * DIM;
      for (let x = 12; x < DIM - 12; x++) {
        let c = baseBuf[sRow + x];
        if (!c) continue;
        if (sheenOn && spoutMask[sRow + x]) {
          const tt = ((x - sx0) * sdx + (srcY - sy0) * sdy) / sLen;
          const d = Math.abs(tt - sheenT);
          if (d < 0.085) c = d < 0.04 ? WHITE : BRASS[7];
        }
        animBuf[dRow + x] = c;
      }
    }

    // Swelling, gleaming, falling golden oil drop clinging to spout tip
    const dropScale = f < 34 ? 0.6 + Math.sin((f / 34) * Math.PI) * 0.6 : 0.55;
    const fallY = f >= 32 && f < 46 ? (f - 32) * 1.45 : 0;
    layer.fill(0);
    if (f < 44) {
      const dxC = 140.5, dyC = 36.0 + bob + fallY;
      const rxD = 6.2 * dropScale, ryD = 8.4 * dropScale;
      for (let y = Math.floor(dyC - ryD - 1); y <= Math.ceil(dyC + ryD + 1); y++) {
        for (let x = Math.floor(dxC - rxD - 1); x <= Math.ceil(dxC + rxD + 1); x++) {
          const u = (x - dxC) / (rxD || 1);
          const v = (y - dyC) / (ryD || 1);
          const pinch = v < 0 ? 1 + v * 0.62 : 1;
          if ((u / Math.max(0.24, pinch)) ** 2 + v * v > 1) continue;
          let l = 0.62 - u * 0.36 - v * 0.24;
          if (u > -0.58 && u < -0.1 && v > -0.45 && v < 0.15) l = 0.96;
          plot(x, y, dither(OIL, l, x, y, 0.2));
        }
      }
      plot(Math.round(dxC - rxD * 0.32), Math.round(dyC - ryD * 0.22), WHITE);
    }
    // Fresh tiny bead forming after previous drop falls
    if (f >= 35) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) plot(138 + dx, 33 + bob + dy, dy < 0 ? OIL[5] : OIL[3]);
        }
      }
    }
    commit(animBuf, OUT_BD, OUT_BM, OUT_BL);

    // Crisp sparkles on golden oil drop & enamel reflection
    const s1 = (f - 14 + LOOP) % LOOP;
    if (s1 < 11) stampSparkle(animBuf, 140, 35 + bob, [0, 2, 5, 7, 9, 7, 5, 3, 2, 1, 0][s1], OIL[4]);
    const s2 = (f - 28 + LOOP) % LOOP;
    if (s2 < 9) stampSparkle(animBuf, 50, 96 + bob, [0, 2, 4, 5, 4, 2, 1, 0, 0][s2], RED[7]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_oil_can_red_hi;
},
function(){
const tool_magnifying_classic_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(DIM * DIM);
  const lensMask = new Uint8Array(DIM * DIM);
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
  function dither(ramp, lum, x, y, amt = 0.28) {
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

  const BRASS = makeRamp(["#381d06", "#5e320b", "#8a4f13", "#b8741c", "#dfa32a", "#f7cc4c", "#ffe787", "#fff7c8"]);
  const WOOD = makeRamp(["#2b120b", "#472112", "#693419", "#8c4923", "#b06530", "#cf8748", "#e8b06d", "#f5d39a"]);
  const GLASS = makeRamp(["#2e5582", "#477ab0", "#699ed1", "#91c2eb", "#badff7", "#dcf0ff", "#f2faff", "#ffffff"]);
  const OUT_BD = rgb("#331a08"), OUT_BM = rgb("#593210"), OUT_BL = rgb("#825320");
  const OUT_WD = rgb("#24100b"), OUT_WM = rgb("#422012"), OUT_WL = rgb("#64351d");
  const WHITE = rgb("#ffffff");

  const lcx = 64, lcy = 64;
  const rOut = 45.2, rIn = 34.4;
  const inv = Math.SQRT1_2;

  function buildBase() {
    // 1. Turned wooden handle extending diagonally down-right with brass pommel cap
    for (let y = 84; y < 154; y++) {
      for (let x = 84; x < 154; x++) {
        const dx = x - 96, dy = y - 96;
        const u = (dx + dy) * inv;
        const v = (dx - dy) * inv;
        if (u < -1 || u > 60.5) continue;
        let hw = 7.6 + Math.sin(clamp(u / 56, 0, 1) * Math.PI * 0.92) * 3.8;
        if (u > 54.0) hw *= Math.sqrt(Math.max(0, 1 - ((u - 54.0) / 7.2) ** 2));
        if (Math.abs(v) > hw) continue;
        const nv = v / (hw || 1);
        if (u > 49.5) {
          let bl = 0.64 - nv * 0.36;
          if (u < 52.0) bl += 0.12;
          plot(x, y, dither(BRASS, bl, x, y, 0.2));
        } else {
          let wl = 0.56 - nv * 0.36;
          const g = Math.sin(nv * 8.0 + valueNoise(u * 0.11, nv * 1.5) * 3.6);
          wl += g * 0.09;
          if (nv < -0.58) wl += 0.14;
          if (nv > 0.6) wl -= 0.14;
          plot(x, y, dither(WOOD, wl, x, y, 0.24));
        }
      }
    }
    commit(baseBuf, OUT_WD, OUT_WM, OUT_WL);

    // Decorative brass ferrule collar joining ring bezel to handle
    for (let y = 82; y < 118; y++) {
      for (let x = 82; x < 118; x++) {
        const dx = x - 96, dy = y - 96;
        const u = (dx + dy) * inv;
        const v = (dx - dy) * inv;
        if (u >= -4.5 && u <= 9.0 && Math.abs(v) <= 9.8) {
          const nv = v / 9.8;
          let bl = 0.66 - nv * 0.36;
          if (Math.abs(u - 3.5) < 1.1) bl -= 0.18;
          if (Math.abs(u + 1.5) < 1.0) bl += 0.14;
          if (u > 6.8) bl -= 0.16;
          plot(x, y, dither(BRASS, bl, x, y, 0.18));
        }
      }
    }
    commit(baseBuf, OUT_BD, OUT_BM, OUT_BL);

    // 2. Stepped circular antique brass bezel frame
    for (let y = 14; y < 114; y++) {
      for (let x = 14; x < 114; x++) {
        const dx = x - lcx, dy = y - lcy;
        const d = Math.hypot(dx, dy);
        if (d > rOut || d < rIn - 1.6) continue;
        const ang = Math.atan2(dy, dx);
        const rt = (d - rIn) / (rOut - rIn);
        const rimLit = Math.cos(ang + Math.PI * 0.75);
        let bl = 0.56 + rimLit * 0.27 + Math.sin(rt * Math.PI) * 0.16;
        bl += (valueNoise(x * 0.2, y * 0.2) - 0.5) * 0.05;
        // Beveled concentric brass ridge rings
        if (rt < 0.16 || rt > 0.86) bl -= 0.18;
        if (Math.abs(rt - 0.52) < 0.08) bl += 0.14;
        if (Math.abs(rt - 0.44) < 0.05) bl -= 0.12;
        plot(x, y, dither(BRASS, bl, x, y, 0.22));
      }
    }
    // Small crisp gold rim gleam dots top-left
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx + dy) <= 1) plot(lcx - 27 + dx, lcy - 28 + dy, WHITE);
    }
    // Brass screw rivet on ferrule mount
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const dd = Math.hypot(dx, dy);
      if (dd <= 2.4) plot(93 + dx, 93 + dy, dither(BRASS, 0.78 - dx * 0.16 - dy * 0.16, 93 + dx, 93 + dy, 0.1));
      else if (dd <= 3.1) plot(93 + dx, 93 + dy, BRASS[0]);
    }
    commit(baseBuf, OUT_BD, OUT_BM, OUT_BL);

    // 3. Convex clear-sky crystal lens base (animated ray sweeps over lensMask)
    for (let y = 26; y < 104; y++) {
      for (let x = 26; x < 104; x++) {
        const dx = x - lcx, dy = y - lcy;
        const d = Math.hypot(dx, dy);
        if (d > rIn - 0.8) continue;
        const u = dx / rIn, v = dy / rIn;
        let gl = 0.56 - u * 0.14 - v * 0.14;
        // Fresnel darkening along upper rim cast shadow
        if (d > rIn - 6.0) gl -= ((d - (rIn - 6.0)) / 6.0) * 0.22;
        // Lower-right bright caustic lens glow crescent
        if (d > rIn - 10.5 && d < rIn - 3.0 && u > 0.08 && v > 0.08) gl = 0.86;
        // Crisp curved upper-left permanent glass specular arc
        if (d > rIn - 11.5 && d < rIn - 6.2 && u < -0.18 && v < -0.12) gl = 0.96;
        // Inner contact shadow against brass bezel
        let c = dither(GLASS, gl, x, y, 0.26);
        if (d > rIn - 3.2 && u < 0.22 && v < 0.22) c = GLASS[0];
        baseBuf[y * DIM + x] = c;
        lensMask[y * DIM + x] = 1;
      }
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
    const bob = Math.round(Math.sin((f / LOOP) * Math.PI * 2) * 2.5);
    animBuf.fill(0);

    const beamOn = f < 28;
    const beamPos = -60 + f * 4.7;

    for (let y = 12; y < DIM - 10; y++) {
      const srcY = y - bob;
      if (srcY < 8 || srcY >= DIM - 8) continue;
      const sRow = srcY * DIM, dRow = y * DIM;
      for (let x = 10; x < DIM - 10; x++) {
        let c = baseBuf[sRow + x];
        if (!c) continue;
        if (beamOn && lensMask[sRow + x]) {
          const diag = (x - lcx) + (srcY - lcy) * 0.82;
          const d1 = Math.abs(diag - beamPos);
          const d2 = Math.abs(diag - (beamPos - 18.0));
          if (d1 < 7.2) c = d1 < 4.2 ? WHITE : GLASS[6];
          else if (d2 < 3.6) c = GLASS[6];
        }
        animBuf[dRow + x] = c;
      }
    }

    // Crisp glinting specular stars across glass & brass rim
    const s1 = (f - 10 + LOOP) % LOOP;
    if (s1 < 11) stampSparkle(animBuf, 46, 42 + bob, [0, 2, 5, 8, 9, 7, 5, 3, 2, 1, 0][s1], GLASS[5]);
    const s2 = (f - 22 + LOOP) % LOOP;
    if (s2 < 9) stampSparkle(animBuf, 84, 76 + bob, [0, 2, 4, 6, 4, 2, 1, 0, 0][s2], BRASS[6]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_magnifying_classic_hi;
},
function(){
const tool_hourglass_gold_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(DIM * DIM);
  const capBuf = new Uint32Array(DIM * DIM);
  const glassBackBuf = new Uint32Array(DIM * DIM);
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
  function dither(ramp, lum, x, y, amt = 0.28) {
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

  const BRASS = makeRamp(["#381c06", "#5e310a", "#8a4f13", "#b8741c", "#dfa329", "#f7cb4a", "#ffe685", "#fff7c8"]);
  const GLASS = makeRamp(["#284b73", "#4273a6", "#689fd1", "#96c7ed", "#c2e4fa", "#e6f5ff", "#ffffff"]);
  const SAND = makeRamp(["#5e2d08", "#8f4b0e", "#bf7318", "#e5a324", "#f8c93d", "#ffe36e", "#fff7be"]);
  const OUT_BD = rgb("#331a08"), OUT_BM = rgb("#593210"), OUT_BL = rgb("#825320");
  const OUT_GD = rgb("#213959"), OUT_GM = rgb("#375a82"), OUT_GL = rgb("#5b84b0");
  const WHITE = rgb("#ffffff");

  const cx = 82;
  const bulbTop = 36, bulbBot = 128, waistY = 82;
  function bulbHW(y) {
    const dy = Math.abs(y - waistY);
    if (dy > 46) return 0;
    const t = dy / 46;
    if (t < 0.22) return 5.8 + t * 12.2;
    const u = (t - 0.22) / 0.78;
    return 8.5 + Math.sin(u * Math.PI * 0.62) * 25.5;
  }

  function buildStatic() {
    // 1. Two ornate turned brass side pillars
    for (const side of [-1, 1]) {
      const pcx = cx + side * 41;
      for (let y = 34; y <= 130; y++) {
        let hw = 4.8;
        const dMid = Math.abs(y - waistY);
        if (dMid < 7.5) hw = 8.0 - dMid * 0.42;
        else if (Math.abs(y - 44) < 4.5 || Math.abs(y - 120) < 4.5) hw = 6.5;
        else if (Math.abs(y - 52) < 2 || Math.abs(y - 112) < 2) hw = 5.6;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const nx = dx / hw;
          let l = 0.58 - nx * 0.36;
          if (dMid < 3.0) l += 0.16;
          if (Math.abs(dMid - 6.0) < 1.0) l -= 0.2;
          l += (valueNoise((pcx + dx) * 0.3, y * 0.12) - 0.5) * 0.06;
          plot(pcx + dx, y, dither(BRASS, l, pcx + dx, y, 0.22));
        }
      }
    }
    commit(baseBuf, OUT_BD, OUT_BM, OUT_BL);

    // 2. Outer glass contour + crystal base backdrop
    for (let y = bulbTop; y <= bulbBot; y++) {
      const hw = bulbHW(y);
      for (let x = cx - Math.ceil(hw); x <= cx + Math.ceil(hw); x++) {
        const dx = x - cx;
        if (Math.abs(dx) > hw) continue;
        const u = dx / (hw || 1);
        let gl = 0.54 - u * 0.22;
        if (Math.abs(u) > 0.72) gl -= 0.16;
        if (Math.abs(y - waistY) < 4) gl -= 0.12;
        plot(x, y, dither(GLASS, gl, x, y, 0.24));
      }
    }
    commit(glassBackBuf, OUT_GD, OUT_GM, OUT_GL);

    // 3. Ornate stepped brass top cap & bottom base plate
    const drawCap = (y0, isTop) => {
      for (let dy = 0; dy < 17; dy++) {
        const y = y0 + dy;
        let hw = 50.5;
        if (isTop) {
          if (dy < 2) hw = 37 + dy * 4;
          else if (dy < 5) hw = 46;
          else if (dy >= 14) hw = 44;
        } else {
          if (dy < 3) hw = 44;
          else if (dy < 12) hw = 46 + Math.floor((dy - 3) * 0.45);
          else if (dy >= 15) hw = 50;
        }
        for (let dx = -hw; dx <= hw; dx++) {
          const u = dx / hw;
          let l = 0.64 - u * 0.28 - (dy / 16) * 0.22;
          if (dy >= 4 && dy <= 6) l += 0.20;
          if (dy >= 10 && dy <= 12) l -= 0.16;
          if (Math.abs(dx) > hw - 3) l -= 0.14;
          plot(cx + dx, y, dither(BRASS, l, cx + dx, y, 0.22));
        }
      }
      // Corner finials above/below side pillars
      for (const side of [-1, 1]) {
        const fx = cx + side * 41;
        const fy = isTop ? y0 - 2 : y0 + 18;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx / 4.2, dy / 2.2) <= 1) {
            plot(fx + dx, fy + dy, dither(BRASS, 0.68 - dx * 0.08 - dy * 0.14, fx + dx, fy + dy, 0.15));
          }
        }
      }
    };
    drawCap(21, true);
    drawCap(126, false);
    commit(capBuf, OUT_BD, OUT_BM, OUT_BL);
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
    animBuf.set(baseBuf);

    // Draw crystal glass background
    for (let i = 0; i < DIM * DIM; i++) if (glassBackBuf[i]) animBuf[i] = glassBackBuf[i];

    // Animate golden sand inside upper chamber, waist stream, and lower sunlit mound
    const upperDip = Math.sin(ph) * 1.2;
    const lowerShift = Math.sin(ph * 2) * 0.9;
    const sheenWave = (f % 24) * 2.2;
    for (let y = bulbTop + 1; y <= bulbBot - 1; y++) {
      const hw = bulbHW(y);
      const innerHW = hw - 2.6;
      const row = y * DIM;
      for (let x = cx - Math.ceil(hw); x <= cx + Math.ceil(hw); x++) {
        const dx = x - cx;
        if (Math.abs(dx) > hw) continue;
        const u = dx / (hw || 1);
        let c = animBuf[row + x];

        // Upper bulb golden sand (y: 53..82)
        if (y >= 52 && y <= waistY && Math.abs(dx) <= innerHW) {
          const topSurf = 54 + Math.max(0, 8.2 - Math.abs(dx) * 0.54) + upperDip;
          if (y >= topSurf) {
            let sl = 0.62 - u * 0.24 - (y - topSurf) * 0.015;
            if (y <= topSurf + 2.5) sl += 0.24;
            const spark = hash2(x, y + Math.floor(f / 3) * 5);
            if (spark > 0.965) sl += 0.22;
            c = dither(SAND, sl, x, y, 0.28);
          }
        }
        // Continuous falling golden stream from waist (y: 82..106)
        if (y >= waistY && y <= 107 && Math.abs(dx) <= 1.7) {
          const gr = ((y - f * 2) % 6 + 6) % 6;
          c = gr < 2 ? SAND[6] : gr < 4 ? SAND[4] : SAND[3];
        }
        // Tiny sparkling stray falling sand grains beside main stream
        if (y >= 86 && y <= 106) {
          const d1 = 86 + ((f * 3.1) % 20);
          const d2 = 86 + (((f + 12) * 3.1) % 20);
          if (Math.abs(y - d1) < 1.2 && Math.abs(dx + 3) < 1.0) c = SAND[6];
          if (Math.abs(y - d2) < 1.2 && Math.abs(dx - 3) < 1.0) c = SAND[5];
        }
        // Lower chamber sunlit golden sand mound (y: 98..126)
        if (y >= 97 && y <= bulbBot - 2 && Math.abs(dx) <= innerHW) {
          const pileH = Math.max(0, 26.2 - Math.abs(dx) * 0.66 - lowerShift);
          const pileTop = bulbBot - 1 - pileH;
          if (y >= pileTop) {
            let sl = 0.60 - u * 0.25 - (y - pileTop) * 0.013;
            if (y <= pileTop + 3.2) sl += 0.24;
            if (Math.abs(((y - pileTop) * 1.9 + Math.abs(dx)) - sheenWave) < 2.8) sl += 0.24;
            const spark = hash2(x * 3, y * 5 + Math.floor(f / 4));
            if (spark > 0.97) sl += 0.2;
            c = dither(SAND, sl, x, y, 0.28);
          }
        }
        // Crisp glass reflection arc & Fresnel edge along both bulbs
        if (u > -0.78 && u < -0.48 && y >= 42 && y <= 122 && Math.abs(y - waistY) > 5) {
          c = (u > -0.68 && u < -0.58 && (y < 70 || y > 96)) ? WHITE : GLASS[5];
        }
        if (u > 0.80 && y > 40 && y < 124) c = GLASS[0];
        animBuf[row + x] = c;
      }
    }

    // Pinching brass waist collar ring at y = 80..84
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const u = dx / 10;
        const l = (dy === -1 ? 0.78 : dy === 2 ? 0.34 : 0.62) - u * 0.26;
        animBuf[(waistY + dy) * DIM + cx + dx] = dither(BRASS, l, cx + dx, waistY + dy, 0.16);
      }
    }

    // Overlay stepped brass top/bottom plates with gentle traveling sheen
    const sheenX = cx - 54 + ((f * 3.8) % 116);
    for (let i = 0; i < DIM * DIM; i++) {
      if (!capBuf[i]) continue;
      let c = capBuf[i];
      const x = i % DIM, y = (i / DIM) | 0;
      if (((y >= 24 && y <= 31) || (y >= 129 && y <= 135)) && Math.abs(x - sheenX) < 5.5 && c !== OUT_BD && c !== OUT_BM) {
        c = Math.abs(x - sheenX) < 2.2 ? WHITE : BRASS[7];
      }
      animBuf[i] = c;
    }

    // Sparkling stars around golden sand mound & brass plate
    const s1 = (f - 6 + LOOP) % LOOP;
    if (s1 < 10) stampSparkle(animBuf, 82, 104, [0, 2, 4, 7, 6, 4, 2, 1, 0, 0][s1], SAND[6]);
    const s2 = (f - 24 + LOOP) % LOOP;
    if (s2 < 10) stampSparkle(animBuf, 65, 62, [0, 2, 4, 6, 7, 5, 3, 1, 0, 0][s2], SAND[6]);
    const s3 = (f - 36 + LOOP) % LOOP;
    if (s3 < 9) stampSparkle(animBuf, 116, 28, [0, 2, 4, 5, 4, 2, 1, 0, 0][s3], BRASS[6]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_hourglass_gold_hi;
},
function(){
const tool_old_book_red_hi = (() => {
  const DIM = 164;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(DIM * DIM);
  const goldMask = new Uint8Array(DIM * DIM);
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
  function dither(ramp, lum, x, y, amt = 0.28) {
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

  const LEATHER = makeRamp(["#2b0914", "#470f1d", "#661524", "#871e2a", "#aa2a33", "#cc3b3c", "#e85c51", "#f88b78", "#ffc2b2"]);
  const GOLD = makeRamp(["#3d2007", "#66380b", "#945714", "#c27f1d", "#e5ad2d", "#f9d252", "#ffea8f", "#fff9d1"]);
  const PAPER = makeRamp(["#756752", "#96856a", "#b8a688", "#d6c5a7", "#ebe0c7", "#f7f0dc", "#fffaf0"]);
  const RIBBON = makeRamp(["#541c08", "#87330e", "#bd5116", "#e87822", "#fca83d", "#ffd873"]);
  const OUT_RD = rgb("#260812"), OUT_RM = rgb("#47121e"), OUT_RL = rgb("#6b222c");
  const OUT_PD = rgb("#4a3b2a"), OUT_PM = rgb("#6e5c45");
  const WHITE = rgb("#ffffff");

  const sx0 = 31, xSpineR = 54, xCoverR = 131, xPageR = 126;
  const yTop = 24, yBot = 120;
  const yPageTop = 122, yPageBot = 137;

  function buildBase() {
    // 1. Back cover bottom lip & curved back spine edge peeking beneath pages
    for (let y = yPageBot - 2; y <= yPageBot + 5; y++) {
      for (let x = sx0 + 4; x <= xCoverR; x++) {
        const l = y < yPageBot + 2 ? 0.30 : 0.14;
        plot(x, y, dither(LEATHER, l, x, y, 0.22));
      }
    }
    for (let y = yBot; y <= yPageBot + 5; y++) {
      for (let x = sx0; x <= xSpineR - 2; x++) {
        const u = (x - sx0) / (xSpineR - sx0);
        plot(x, y, dither(LEATHER, 0.18 + u * 0.2, x, y, 0.2));
      }
    }
    commit(baseBuf, OUT_RD, OUT_RM, OUT_RL);

    // 2. Thick cream stacked parchment page block with fine horizontal page striations
    for (let y = yPageTop; y <= yPageBot; y++) {
      for (let x = xSpineR - 7; x <= xPageR; x++) {
        const isCurve = x < xSpineR + 5;
        const stripe = ((y & 1) === 0) ? 0.84 : 0.56;
        let l = stripe - (isCurve ? 0.2 : 0) - ((y - yPageTop) / 16) * 0.24;
        l += (valueNoise(x * 0.22, y * 0.6) - 0.5) * 0.08;
        if (y === yPageTop) l -= 0.2;
        if (x > xPageR - 4) l -= 0.16;
        plot(x, y, dither(PAPER, l, x, y, 0.22));
      }
    }
    commit(baseBuf, OUT_PD, OUT_PM, OUT_PM);

    // 3. Rounded leather spine on left with raised embossed gold binding bands
    for (let y = yTop; y <= yBot + 10; y++) {
      for (let x = sx0; x <= xSpineR; x++) {
        const u = (x - sx0) / (xSpineR - sx0);
        const isBand = [yTop + 14, yTop + 38, yTop + 62, yTop + 86].some(by => Math.abs(y - by) <= 3.0);
        if (isBand) {
          const l = 0.52 + Math.sin(u * Math.PI) * 0.36;
          plot(x, y, dither(GOLD, l, x, y, 0.18));
          goldMask[y * DIM + x] = 1;
        } else {
          let l = 0.26 + Math.sin(u * Math.PI) * 0.44 - ((y - yTop) / 110) * 0.18;
          l += (valueNoise(x * 0.35, y * 0.35) - 0.5) * 0.09;
          plot(x, y, dither(LEATHER, l, x, y, 0.26));
        }
      }
    }
    commit(baseBuf, OUT_RD, OUT_RM, OUT_RL);

    // 4. Deep crimson pebbled-leather front cover with gold border, corner mounts & center ruby crest
    const ccx = (xSpineR + xCoverR) * 0.5 + 2;
    const ccy = (yTop + yBot) * 0.5;
    for (let y = yTop; y <= yBot; y++) {
      for (let x = xSpineR; x <= xCoverR; x++) {
        const u = (x - xSpineR) / (xCoverR - xSpineR);
        const v = (y - yTop) / (yBot - yTop);
        // Subtle domed leather bevel + pebbled grain
        let l = 0.64 - u * 0.26 - v * 0.24;
        const grain = valueNoise(x * 0.45, y * 0.45);
        l += (grain - 0.5) * 0.11;
        if (hash2(x, y) > 0.96) l -= 0.08;
        // Spine hinge groove along left edge of front board
        if (u < 0.075) l -= 0.24;
        else if (u < 0.13) l += 0.11;
        if (y < yTop + 3 || x < xSpineR + 2) l += 0.08;
        if (y > yBot - 3 || x > xCoverR - 3) l -= 0.14;

        let c = dither(LEATHER, l, x, y, 0.28);

        // Blind-tooled gold double border frame
        const inOuterF = (
          (Math.abs(x - (xSpineR + 12)) <= 1.2 || Math.abs(x - (xCoverR - 10)) <= 1.2) && y >= yTop + 10 && y <= yBot - 10
        ) || (
          (Math.abs(y - (yTop + 10)) <= 1.2 || Math.abs(y - (yBot - 10)) <= 1.2) && x >= xSpineR + 12 && x <= xCoverR - 10
        );
        if (inOuterF) {
          c = dither(GOLD, 0.68 - u * 0.22 - v * 0.14, x, y, 0.18);
          goldMask[y * DIM + x] = 1;
        }
        // Subtle inner fine stitched border line
        const inInnerF = (
          (Math.abs(x - (xSpineR + 16)) < 0.7 || Math.abs(x - (xCoverR - 14)) < 0.7) && y >= yTop + 14 && y <= yBot - 14
        ) || (
          (Math.abs(y - (yTop + 14)) < 0.7 || Math.abs(y - (yBot - 14)) < 0.7) && x >= xSpineR + 16 && x <= xCoverR - 14
        );
        if (inInnerF && (((x + y) & 3) < 2)) c = GOLD[2];

        // Ornate riveted gold corner protector mounts (top-right & bottom-right)
        const trD = (xCoverR - x) + (y - yTop);
        const brD = (xCoverR - x) + (yBot - y);
        if (trD <= 20 || brD <= 20) {
          const isEdge = trD === 20 || brD === 20 || trD === 19 || brD === 19;
          const isRivet1 = Math.hypot(x - (xCoverR - 6), y - (yTop + 6)) < 2.2;
          const isRivet2 = Math.hypot(x - (xCoverR - 6), y - (yBot - 6)) < 2.2;
          if (isEdge) c = GOLD[1];
          else if (isRivet1 || isRivet2) c = GOLD[7];
          else {
            const gl = 0.72 - (trD <= 20 ? 0 : 0.16) + (valueNoise(x * 0.2, y * 0.2) - 0.5) * 0.08;
            c = dither(GOLD, gl, x, y, 0.18);
            goldMask[y * DIM + x] = 1;
          }
        }

        // Central embossed gold diamond-compass emblem & faceted crimson ruby
        const dx = Math.abs(x - ccx), dy = Math.abs(y - ccy);
        const md = dx + dy * 0.85;
        if (md <= 21.0 && md >= 12.6) {
          const gl = 0.70 - (x - ccx) * 0.015 - (y - ccy) * 0.012;
          c = dither(GOLD, gl, x, y, 0.18);
          if (md > 19.6 || md < 13.8) c = GOLD[1];
          goldMask[y * DIM + x] = 1;
        } else if (md < 12.6) {
          const rl = 0.78 - (x - ccx) * 0.04 - (y - ccy) * 0.04;
          c = dither(LEATHER, rl, x, y, 0.18);
          // Faceted inner highlight on ruby diamond
          if (x < ccx && y < ccy && md < 8.5) c = LEATHER[8];
          if (dx <= 2.4 && dy <= 2.4) c = GOLD[6];
        }
        plot(x, y, c);
      }
    }
    // Small gold spine corner caps on top-left & bottom-left
    for (const isTop of [true, false]) {
      for (let dy = 0; dy <= 8; dy++) {
        for (let dx = 0; dx <= 8 - dy; dx++) {
          const yy = isTop ? yTop + dy : yBot - dy;
          plot(sx0 + dx, yy, dy < 2 ? GOLD[6] : GOLD[4]);
        }
      }
    }
    commit(baseBuf, OUT_RD, OUT_RM, OUT_RL);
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
    const ph = (f / LOOP) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.0);
    animBuf.fill(0);

    const shine = f * 4.5 - 32;
    for (let y = 14; y < DIM - 12; y++) {
      const srcY = y - bob;
      if (srcY < 10 || srcY >= DIM - 10) continue;
      const sRow = srcY * DIM, dRow = y * DIM;
      for (let x = 16; x < DIM - 16; x++) {
        let c = baseBuf[sRow + x];
        if (!c) continue;
        if (goldMask[sRow + x] && Math.abs((x + srcY) - (shine + 115)) < 8.0) {
          c = Math.abs((x + srcY) - (shine + 115)) < 3.4 ? WHITE : GOLD[7];
        }
        animBuf[dRow + x] = c;
      }
    }

    // Flowing swallowtail silk bookmark ribbon swaying gracefully in the breeze
    layer.fill(0);
    const rxBase = 90;
    for (let j = 0; j <= 24; j++) {
      const yy = yPageBot - 9 + bob + j;
      const sway = Math.sin(ph + j * 0.22) * (j * 0.36);
      const rcx = rxBase + sway;
      const notch = j > 17 ? (j - 17) * 0.92 : 0;
      for (let dx = -7; dx <= 7; dx++) {
        if (notch > 0 && Math.abs(dx) < notch) continue;
        const l = 0.65 - Math.abs(dx) * 0.052 - j * 0.012 + Math.sin(ph + j * 0.35) * 0.08;
        plot(Math.round(rcx + dx), yy, dither(RIBBON, l, (rcx + dx) | 0, yy, 0.22));
      }
    }
    commit(animBuf, OUT_RD, OUT_RM, OUT_RL);

    // Sparkles on central emblem & gold corner mount
    const s1 = (f - 10 + LOOP) % LOOP;
    if (s1 < 10) stampSparkle(animBuf, 94, 72 + bob, [0, 2, 4, 7, 6, 4, 2, 1, 0, 0][s1], GOLD[6]);
    const s2 = (f - 28 + LOOP) % LOOP;
    if (s2 < 9) stampSparkle(animBuf, 125, 31 + bob, [0, 2, 4, 6, 4, 2, 1, 0, 0][s2], GOLD[6]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_old_book_red_hi;
},
function(){
const tool_iron_bell_hi = (() => {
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
  function dither(ramp, lum, x, y, amt = 0.26) {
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

  const BRASS = makeRamp(["#381c06", "#5c300a", "#8a4e12", "#b8741c", "#dfa32a", "#f7cb4a", "#ffe687", "#fff8cc", "#ffffff"]);
  const IRON = makeRamp(["#11131d", "#1d2030", "#2f344a", "#484f6b", "#667091", "#8d98ba", "#c0cbe6"]);
  const CHROME = makeRamp(["#222938", "#3b465c", "#5e6e8a", "#8a9cb8", "#bdd0eb", "#e8f3ff", "#ffffff"]);
  const CRIMSON = makeRamp(["#590e1c", "#9e1c2b", "#d93c42"]);
  const OUT_BD = rgb("#331a08"), OUT_BM = rgb("#593210"), OUT_BL = rgb("#825320");
  const OUT_ID = rgb("#10121c"), OUT_IM = rgb("#262b3d"), OUT_IL = rgb("#464d69");
  const WHITE = rgb("#ffffff");

  function buildBase() {
    // Static dark cast-iron stepped circular pedestal base + decorative crimson ring
    for (let y = 123; y <= 143; y++) {
      let hw = 52;
      if (y === 123) hw = 48;
      else if (y === 124) hw = 50;
      else if (y >= 130 && y <= 138) hw = 55;
      else if (y >= 139 && y <= 141) hw = 52;
      else if (y >= 142) hw = 47;
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / hw;
        let l = 0.56 - u * 0.34 - (y - 123) * 0.018;
        l += (valueNoise((82 + dx) * 0.25, y * 0.3) - 0.5) * 0.06;
        if (y === 125 || y === 126 || y === 131 || y === 132) l += 0.22;
        if (y >= 139) l -= 0.16;
        plot(82 + dx, y, dither(IRON, l, 82 + dx, y, 0.22));
      }
    }
    // Thin decorative crimson accent ring seated between base and dome
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = -46; dx <= 46; dx++) {
        plot(82 + dx, 120 + dy, dx < 10 ? (dy === 0 ? CRIMSON[2] : CRIMSON[1]) : CRIMSON[0]);
      }
    }
    commit(baseBuf, OUT_ID, OUT_IM, OUT_IL);
  }

  function drawArc(cx0, cy0, r, a0, a1, thick, col, rimCol) {
    const steps = Math.max(24, Math.ceil(Math.abs(a1 - a0) * r * 2.5));
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      const cap = Math.min(i, steps - i);
      const hw = cap < 4 ? (cap / 4) * thick : thick;
      for (let dr = -hw; dr <= hw; dr += 0.5) {
        const px = Math.round(cx0 + Math.cos(a) * (r + dr));
        const py = Math.round(cy0 + Math.sin(a) * (r + dr));
        plot(px, py, Math.abs(dr) < hw * 0.45 ? WHITE : dr < 0 ? col : rimCol);
      }
    }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const t = f % 24;
    const pressed = (t >= 2 && t <= 5) ? 9 : (t === 1 || t === 6 ? 4 : 0);
    const shake = (t >= 4 && t <= 11) ? [0, 3, -3, 2, -2, 1, -1, 0][t - 4] : 0;
    const squashY = (t >= 3 && t <= 5) ? 2.5 : 0;
    const flash = (t >= 4 && t <= 7) ? 0.14 : 0;
    const cx = 82 + shake;

    animBuf.set(baseBuf);

    // 1. Plump golden brass resonant dome
    const domeBaseY = 119;
    const rx = 47.2 + squashY * 0.9;
    const ry = 49.5 - squashY * 1.4;
    layer.fill(0);
    for (let y = 63; y <= domeBaseY; y++) {
      const dy = y - domeBaseY;
      const v = dy / ry;
      if (v < -1) continue;
      const hw = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / rx;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v * 0.85)));
        let l = 0.24 - 0.35 * u - 0.36 * v + 0.56 * z + flash;
        // Curved bright studio reflection crescent upper-left
        const rSpot = Math.hypot((u + 0.36) * 0.95, (v + 0.54) * 1.15);
        if (rSpot < 0.30 && u < -0.10 && v < -0.18) {
          l = Math.max(l, rSpot < 0.14 ? 0.98 : 0.98 - ((rSpot - 0.14) / 0.16) * 0.24);
        }
        // Smooth warm brass bounce band along lower skirt
        const band = Math.max(0, 1 - Math.abs(v + 0.13) / 0.14);
        l += band * band * 0.14;
        if (y >= domeBaseY - 4) l -= (1 - (domeBaseY - y) / 4) * 0.22;
        l += (valueNoise(dx * 0.2, y * 0.2) - 0.5) * 0.04;
        plot(cx + dx, y, dither(BRASS, l, cx + dx, y, 0.26));
      }
    }
    // Turned steel screw collar flange at apex of dome
    for (let dy = 0; dy < 5; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const u = dx / 12;
        const l = (dy < 2 ? 0.72 : 0.42) - u * 0.28;
        plot(cx + dx, 68 + Math.round(squashY) + dy, dither(CHROME, l, cx + dx, 68 + dy, 0.16));
      }
    }
    commit(animBuf, OUT_BD, OUT_BM, OUT_BL);

    // 2. Chrome plunger stem + rounded mushroom push button
    layer.fill(0);
    const pyTop = 46 + pressed;
    for (let y = pyTop + 11; y <= 70 + Math.round(squashY); y++) {
      for (let dx = -4; dx <= 4; dx++) {
        const l = 0.64 - (dx / 4) * 0.36;
        plot(cx + dx, y, dither(CHROME, l, cx + dx, y, 0.16));
      }
    }
    for (let y = pyTop; y <= pyTop + 12; y++) {
      const nv = (y - (pyTop + 6)) / 6.5;
      const hw = Math.sqrt(Math.max(0, 1 - nv * nv)) * 15.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / 15.8;
        let l = 0.68 - u * 0.34 - (y - pyTop) * 0.032;
        if (y >= pyTop + 2 && y <= pyTop + 4 && dx >= -8 && dx <= 0) l = 0.98;
        plot(cx + dx, y, dither(CHROME, l, cx + dx, y, 0.18));
      }
    }
    commit(animBuf, OUT_ID, OUT_IM, OUT_IL);

    // 3. Expanding golden chime sound-wave arcs radiating symmetrically above dome shoulder
    const w1 = t - 3;
    if (w1 >= 0 && w1 <= 15) {
      layer.fill(0);
      const r1 = 41 + w1 * 1.3;
      const th1 = w1 < 9 ? 3.8 : 2.2;
      drawArc(82, 82, r1, Math.PI * 1.12, Math.PI * 1.43, th1, BRASS[6], BRASS[4]);
      drawArc(82, 82, r1, -Math.PI * 0.43, -Math.PI * 0.12, th1, BRASS[6], BRASS[4]);
      commit(animBuf, OUT_BD, OUT_BM, OUT_BL);
    }
    const w2 = t - 8;
    if (w2 >= 0 && w2 <= 13) {
      layer.fill(0);
      const r2 = 41 + w2 * 1.25;
      drawArc(82, 82, r2, Math.PI * 1.16, Math.PI * 1.38, 2.8, BRASS[5], BRASS[3]);
      drawArc(82, 82, r2, -Math.PI * 0.38, -Math.PI * 0.16, 2.8, BRASS[5], BRASS[3]);
      commit(animBuf, OUT_BD, OUT_BM, OUT_BL);
    }

    // Crisp chime star pop directly above button
    if (t >= 4 && t <= 12) {
      const sr = [2, 5, 7, 9, 8, 5, 4, 2, 0][t - 4];
      if (sr > 0) {
        const yS = 29;
        for (let k = -sr; k <= sr; k++) {
          const c = Math.abs(k) > sr * 0.5 ? BRASS[6] : WHITE;
          animBuf[yS * DIM + 82 + k] = c;
          animBuf[(yS + k) * DIM + 82] = c;
        }
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          animBuf[(yS + dy) * DIM + 82 + dx] = (dx && dy) ? BRASS[6] : WHITE;
        }
      }
    }

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_iron_bell_hi;
},
function(){
const ui_folder_new_hi = (() => {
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

  const GOLD = makeRamp(["#522b07", "#854b0c", "#b87114", "#e39b1d", "#f8c033", "#ffde66", "#fff1a3", "#fffbe0"]);
  const PAPER = makeRamp(["#6e809e", "#9eb1cc", "#cad7e8", "#e8effa", "#f8fbff", "#ffffff"]);
  const GREEN = makeRamp(["#09301c", "#115430", "#1b7d42", "#2ca855", "#52d46c", "#95f092", "#ddffd9"]);
  const OUT_YD = rgb("#402106"), OUT_YM = rgb("#6b3c0e"), OUT_YL = rgb("#995c1a");
  const OUT_PD = rgb("#3b4a63"), OUT_PM = rgb("#5e7291");
  const OUT_GD = rgb("#082b18"), OUT_GM = rgb("#134d2c"), OUT_GL = rgb("#287843");
  const WHITE = rgb("#ffffff");

  function buildBack() {
    // Static rear yellow folder body + rounded top-left index tab
    for (let y = 28; y <= 130; y++) {
      for (let x = 22; x <= 128; x++) {
        const inTab = roundBox(x, y, 22, 31, 70, 62, 10);
        const inMain = roundBox(x, y, 22, 46, 128, 129, 10);
        if (!inTab && !inMain) continue;
        let l = 0.50 - ((y - 31) / 98) * 0.24 - ((x - 22) / 106) * 0.08;
        l += (valueNoise(x * 0.14, y * 0.18) - 0.5) * 0.035;
        if (y <= 35 && x < 64) l = 0.85;
        if (y >= 47 && y <= 51 && x >= 66) l = 0.78;
        plot(x, y, dither(GOLD, l, x, y, 0.24));
      }
    }
    // Deep recessed interior cavity behind document
    for (let y = 51; y <= 76; y++) {
      for (let x = 28; x <= 122; x++) plot(x, y, GOLD[0]);
    }
    commit(backBuf, OUT_YD, OUT_YM, OUT_YL);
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
    const ph = (f / LOOP) * Math.PI * 2;
    const openAmt = Math.sin(ph - 0.5) * 0.5 + 0.5;
    const openPx = Math.round(openAmt * 7);
    const paperLift = Math.round(openAmt * 8);
    const popCycle = f % 24;
    const badgePop = popCycle < 8 ? Math.sin((popCycle / 8) * Math.PI) : 0;
    const badgeScale = 1 + badgePop * 0.13;
    const badgeLift = Math.round(badgePop * -5.2);

    animBuf.set(backBuf);

    // 1. Crisp white document sheet peeking out of folder (zero text)
    layer.fill(0);
    const pyTop = 43 - paperLift;
    for (let y = pyTop; y <= 92; y++) {
      for (let x = 34; x <= 116; x++) {
        if (!roundBox(x, y, 34, pyTop, 116, 94, 5)) continue;
        let l = 0.88 - (x - 34) * 0.002 - (y - pyTop) * 0.004;
        if (y <= pyTop + 2) l = 1.0;
        plot(x, y, dither(PAPER, l, x, y, 0.18));
      }
    }
    // Decorative clean abstract bars (no text)
    for (let dy = 0; dy < 3; dy++) {
      for (let x = 44; x <= 90; x++) plot(x, pyTop + 9 + dy, PAPER[0]);
      for (let x = 44; x <= 104; x++) plot(x, pyTop + 17 + dy, PAPER[1]);
    }
    commit(animBuf, OUT_PD, OUT_PM, OUT_PM);

    // 2. Glossy golden-amber front folder flap tilting forward gently
    layer.fill(0);
    const flapTop = 60 + openPx;
    const flapSkew = openPx * 0.85;
    const sheenPos = f < 26 ? f * 6.0 + 20 : 999;
    for (let y = flapTop; y <= 130; y++) {
      const ty = (y - flapTop) / (130 - flapTop || 1);
      const xSpread = Math.round((1 - ty) * flapSkew);
      const lx0 = 22 - xSpread, lx1 = 128 + xSpread;
      for (let x = lx0; x <= lx1; x++) {
        if (!roundBox(x, y, lx0, flapTop, lx1, 130, 10)) continue;
        const u = (x - lx0) / (lx1 - lx0 || 1);
        let l = 0.72 - u * 0.22 - ty * 0.26;
        l += (valueNoise(x * 0.14, y * 0.16) - 0.5) * 0.035;
        // Glossy chamfered top lip highlight
        if (y <= flapTop + 3) l = 0.96 - u * 0.16;
        else if (y <= flapTop + 6) l += 0.1;
        // Lower embossed seam crease
        if (y >= 115 && y <= 117) l -= 0.18;
        else if (y >= 118 && y <= 120) l += 0.14;
        if (y >= 126) l -= 0.2;
        if (Math.abs((x + y * 0.65) - sheenPos) < 7.0) l = Math.min(1, l + 0.26);
        plot(x, y, dither(GOLD, l, x, y, 0.24));
      }
    }
    // Recessed cast shadow behind green badge on folder face
    const bcx = 118, bcy = 116 + badgeLift;
    const br = 25.5 * badgeScale;
    for (let y = Math.floor(bcy - br); y <= Math.ceil(bcy + br + 4); y++) {
      for (let x = Math.floor(bcx - br); x <= Math.ceil(bcx + br + 2); x++) {
        if (Math.hypot(x - (bcx - 2), y - (bcy + 3)) <= br + 1.5 && y >= flapTop + 2 && x >= 22 && x <= 128) {
          const cur = layer[y * DIM + x];
          if (cur) layer[y * DIM + x] = GOLD[0];
        }
      }
    }
    commit(animBuf, OUT_YD, OUT_YM, OUT_YL);

    // 3. Glossy emerald-green circular NEW `+` badge bouncing at bottom-right
    layer.fill(0);
    for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
      for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
        const dx = x - bcx, dy = y - bcy;
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        const u = dx / br, v = dy / br;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
        let l = 0.22 - 0.28 * u - 0.30 * v + 0.44 * z + (badgePop > 0.4 ? 0.08 : 0);
        if (d > br - 4.0 && (u > 0.1 || v > 0.1)) l -= 0.22;
        if (d > br - 7.5 && d < br - 3.2 && u < -0.2 && v < -0.2) l = 0.78;
        plot(x, y, dither(GREEN, Math.min(0.78, l), x, y, 0.22));
      }
    }
    // Crisp dark emerald drop shadow + thick white raised `+` mark
    const arm = Math.round(12.2 * badgeScale);
    const th = 5;
    for (let dy = -arm - 1; dy <= arm + 1; dy++) for (let dx = -th - 1; dx <= th + 1; dx++) plot(bcx + dx, bcy + dy + 2, GREEN[0]);
    for (let dx = -arm - 1; dx <= arm + 1; dx++) for (let dy = -th - 1; dy <= th + 1; dy++) plot(bcx + dx, bcy + dy + 2, GREEN[0]);
    for (let dy = -arm; dy <= arm; dy++) for (let dx = -th; dx <= th; dx++) plot(bcx + dx, bcy + dy, WHITE);
    for (let dx = -arm; dx <= arm; dx++) for (let dy = -th; dy <= th; dy++) plot(bcx + dx, bcy + dy, WHITE);
    commit(animBuf, OUT_GD, OUT_GM, OUT_GL);

    // Cheerful popping sparkles
    const s1 = (f - 3 + LOOP) % LOOP;
    if (s1 < 10) stampSparkle(animBuf, 137, 89, [0, 2, 4, 7, 6, 4, 2, 1, 0, 0][s1], GREEN[5]);
    const s2 = (f - 27 + LOOP) % LOOP;
    if (s2 < 9) stampSparkle(animBuf, 34, 24, [0, 2, 4, 5, 4, 2, 1, 0, 0][s2], GOLD[6]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_folder_new_hi;
},
function(){
const ui_file_pdf_doc_hi = (() => {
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

  const PAPER = makeRamp(["#576987", "#7d92b0", "#a6b9d1", "#cbd8e8", "#e6eef7", "#f5f9ff", "#ffffff"]);
  const BLUE = makeRamp(["#0f2d61", "#184694", "#2468bf", "#388ee3", "#68bfff", "#aee3ff", "#e8f8ff"]);
  const LINE = makeRamp(["#5e7494", "#849ab8", "#aebfd6", "#d0dce8"]);
  const OUT_PD = rgb("#324159"), OUT_PM = rgb("#526685"), OUT_PL = rgb("#788ead");
  const WHITE = rgb("#ffffff");

  const x0 = 31, x1 = 131, y0 = 22, y1 = 140, fold = 31;

  function buildBase() {
    // Crisp white rounded sheet with top-right dog-ear cut corner & paper micro-grain
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x > x1 - fold && y < y0 + fold && (x - (x1 - fold)) > (y - y0)) continue;
        if (x < x0 + 7 && y < y0 + 7 && (x0 + 7 - x) ** 2 + (y0 + 7 - y) ** 2 > 50) continue;
        if (x < x0 + 7 && y > y1 - 7 && (x0 + 7 - x) ** 2 + (y - (y1 - 7)) ** 2 > 50) continue;
        if (x > x1 - 7 && y > y1 - 7 && (x - (x1 - 7)) ** 2 + (y - (y1 - 7)) ** 2 > 50) continue;

        const u = (x - x0) / (x1 - x0);
        const v = (y - y0) / (y1 - y0);
        let l = 0.94 - u * 0.14 - v * 0.18;
        l += (valueNoise(x * 0.28, y * 0.28) - 0.5) * 0.035;
        if (y >= y1 - 6) l -= 0.18;
        else if (y >= y1 - 3) l -= 0.1;
        if (x >= x1 - 5) l -= 0.1;
        // Soft cast shadow beneath dog-ear fold corner
        if (x >= x1 - fold - 3 && x <= x1 && y >= y0 + fold && y <= y0 + fold + 10) {
          l -= 0.28 * (1 - (y - (y0 + fold)) / 10);
        }
        plot(x, y, dither(PAPER, l, x, y, 0.22));
      }
    }
    // Small rounded blue accent square dot beside lower bar (no text)
    for (let dy = 0; dy < 12; dy++) {
      for (let dx = 0; dx < 12; dx++) {
        if ((dx < 2 || dx > 9) && (dy < 2 || dy > 9)) continue;
        plot(x1 - 26 + dx, y0 + 94 + dy, dither(BLUE, 0.68 - dy * 0.03 - dx * 0.02, dx, dy, 0.16));
      }
    }
    commit(baseBuf, OUT_PD, OUT_PM, OUT_PL);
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

  const bars = [
    { y: y0 + 53, w: 72 },
    { y: y0 + 67, w: 62 },
    { y: y0 + 81, w: 72 },
    { y: y0 + 96, w: 46 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const bob = Math.round(Math.sin((f / LOOP) * Math.PI * 2) * 2.5);
    animBuf.fill(0);

    for (let y = 14; y < DIM - 12; y++) {
      const srcY = y - bob;
      if (srcY < 10 || srcY >= DIM - 10) continue;
      const sRow = srcY * DIM, dRow = y * DIM;
      for (let x = 20; x < DIM - 20; x++) {
        const c = baseBuf[sRow + x];
        if (c) animBuf[dRow + x] = c;
      }
    }

    // Blue rounded header band with sweeping specular highlight
    const sweep = f < 18 ? x0 + 10 + f * 4.5 : 999;
    for (let y = y0 + 24; y <= y0 + 39; y++) {
      const v = (y - (y0 + 24)) / 15;
      for (let x = x0 + 12; x <= x1 - 38; x++) {
        if ((x <= x0 + 14 || x >= x1 - 40) && (y === y0 + 24 || y === y0 + 39)) continue;
        let l = 0.66 - v * 0.28;
        if (y <= y0 + 26) l += 0.16;
        if (Math.abs(x - sweep) < 6.0) l = 0.94;
        animBuf[(y + bob) * DIM + x] = dither(BLUE, Math.max(0.24, l), x, y, 0.18);
      }
    }

    // Cascading glowing layout bars top -> bottom (zero text)
    for (let b = 0; b < bars.length; b++) {
      const bar = bars[b];
      const ph = (f - b * 7 + LOOP) % LOOP;
      const lit = ph < 13;
      const glowX = x0 + 12 + (ph / 13) * bar.w;
      for (let dy = 0; dy < 7; dy++) {
        const yy = bar.y + bob + dy;
        for (let x = x0 + 12; x <= x0 + 12 + bar.w; x++) {
          let c;
          if (lit) {
            const dist = Math.abs(x - glowX);
            c = dist < 10 ? (dy < 2 ? BLUE[5] : BLUE[4]) : (dy < 2 ? BLUE[3] : dy > 4 ? BLUE[1] : BLUE[2]);
          } else {
            c = dy < 2 ? LINE[2] : dy < 5 ? LINE[1] : LINE[0];
          }
          animBuf[yy * DIM + x] = c;
        }
      }
    }

    // Folded dog-ear triangular flap at top-right with diagonal specular gleam
    layer.fill(0);
    const fx0 = x1 - fold, fy1 = y0 + fold;
    const glint = f >= 18 && f < 34 ? f - 18 : -20;
    for (let y = y0; y <= fy1; y++) {
      for (let x = fx0; x <= x1; x++) {
        if ((x - fx0) > (y - y0)) continue;
        let l = 0.64 + (x - fx0) * 0.006 + (fy1 - y) * 0.01;
        if (Math.abs((x - fx0) - (y - y0)) <= 2.5) l = 0.96;
        if (y >= fy1 - 2) l = 0.4;
        if (glint >= 0 && Math.abs((x + y) - (fx0 + fy1 - 14 + glint * 2.4)) < 5.0) l = 1.0;
        plot(x, y + bob, dither(PAPER, l, x, y, 0.18));
      }
    }
    commit(animBuf, OUT_PD, OUT_PM, OUT_PL);

    // Crisp sparkle on folded dog-ear corner
    const s1 = (f - 22 + LOOP) % LOOP;
    if (s1 < 10) stampSparkle(animBuf, 114, 36 + bob, [0, 2, 4, 7, 8, 6, 4, 2, 1, 0][s1], BLUE[5]);

    out.set(animBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_file_pdf_doc_hi;
}
]);
