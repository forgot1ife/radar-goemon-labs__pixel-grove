window.pixelBatch("8871-hi",[
function(){
const equip_leather_armor_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.2) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_LEATH = ["#26120e", "#422017", "#633320", "#874a2b", "#ad653b", "#d08852", "#ebae74", "#f9d2a2"].map(hex);
  const R_DARK = ["#1c0e0c", "#331a13", "#4f2a1d", "#6e3d28", "#8f5538", "#b3744d"].map(hex);
  const R_TUNIC = ["#1c2121", "#2d3834", "#435249", "#5c6e61"].map(hex);
  const R_BRASS = ["#3b200c", "#663a15", "#995e1d", "#cc882a", "#edb545", "#ffde78", "#fff6c2"].map(hex);
  const C_OUT = hex("#1f1216");
  const C_STITCH = hex("#d9b484");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
  }
  function flush(edge = C_OUT, shadowMul = 0) {
    for (let y = 3; y < DIM - 3; y++) {
      const r = y * DIM;
      for (let x = 3; x < DIM - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
        else if (shadowMul && (tmp[i - DIM * 2] || tmp[i - DIM * 2 - 2])) {
          const c = buf[i];
          if (c) {
            const cr = c & 255, cg = (c >> 8) & 255, cb = (c >> 16) & 255;
            buf[i] = (0xff000000 | ((cb * shadowMul) | 0) << 16 | ((cg * shadowMul) | 0) << 8 | ((cr * shadowMul) | 0)) >>> 0;
          }
        }
      }
    }
    tmp.fill(0);
  }

  function drawBuckle(bx, by, w, h, shine) {
    for (let dy = -h; dy <= h; dy++) {
      for (let dx = -w; dx <= w; dx++) {
        const edge = Math.abs(dx) >= w - 2 || Math.abs(dy) >= h - 2;
        if (!edge) { setP(bx + dx, by + dy, R_DARK[0]); continue; }
        let l = 0.45 - 0.36 * (dx / w) - 0.42 * (dy / h);
        if (shine && Math.abs(dx + dy) < 3.5) l = 0.96;
        setP(bx + dx, by + dy, pick(R_BRASS, clamp(l, 0, 1), bx + dx, by + dy));
      }
    }
    for (let dx = 0; dx <= 3; dx++) setP(bx + dx, by, shine ? C_WH : R_BRASS[4]);
    setP(bx + 1, by + 1, R_BRASS[1]);
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_BRASS[5] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  const baseBuf = new Uint32Array(DIM * DIM);
  (() => {
    const cx = 82, cy = 83;
    for (let dy = -54; dy <= -32; dy++) {
      for (let dx = -29; dx <= 29; dx++) {
        if ((dx * dx) / 841 + ((dy + 38) * (dy + 38)) / 210 <= 1) {
          const weave = ((Math.abs(dx) + Math.abs(dy)) & 1) * 0.08;
          setP(cx + dx, cy + dy, pick(R_TUNIC, clamp(0.18 + (dy + 54) / 22 * 0.4 + weave, 0, 1), dx, dy));
        }
      }
    }
    for (const s of [-1, 1]) {
      for (let dy = -29; dy <= -4; dy++) for (let dx = -12; dx <= 12; dx++) {
        if (dx * dx + dy * dy <= 145) setP(cx + s * 41 + dx, cy + dy, R_TUNIC[0]);
      }
    }
    flush();

    for (let dy = 27; dy <= 55; dy++) {
      const t = (dy - 27) / 28, hw = 35 + t * 13;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const flapGap = Math.abs(Math.abs(dx) - 16) < 1.8 || (Math.abs(dx) < 1.6 && dy > 34);
        const dropCurve = Math.cos(u * Math.PI * 0.5) * 5.2;
        if (dy > 49 + dropCurve) continue;
        let l = 0.46 - 0.3 * u - 0.22 * t + (noise(dx * 0.25, dy * 0.25) - 0.5) * 0.1;
        if (dy < 33) l -= (33 - dy) * 0.04;
        let col = flapGap ? C_OUT : pick(R_LEATH, clamp(l, 0, 1), dx, dy, 0.22);
        if (!flapGap && Math.abs(dy - (44 + Math.round(dropCurve * 0.72))) < 0.7 && (Math.abs(dx) % 5 < 2)) col = C_STITCH;
        setP(cx + dx, cy + dy, col);
      }
    }
    flush();

    for (let dy = -46; dy <= 32; dy++) {
      const t = (dy + 46) / 78;
      let hw;
      if (t < 0.25) hw = 35 + (t / 0.25) * 11;
      else if (t < 0.5) hw = 46 - ((t - 0.25) / 0.25) * 8.5;
      else hw = 37.5 - ((t - 0.5) / 0.5) * 2.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (dy < -32 && Math.abs(dx) < 21 - (dy + 46) * 0.9) continue;
        if (dy < -7 && dy > -34 && Math.abs(dx) > hw - 3.6 - Math.sin(((dy + 34) / 27) * Math.PI) * 5.0) continue;
        const u = dx / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.72));
        let l = 0.22 + 0.52 * z - 0.28 * u - 0.22 * (t - 0.3);
        l += (noise(dx * 0.24, dy * 0.24) - 0.5) * 0.1 + (hash(dx, dy) - 0.5) * 0.04;
        const p1 = Math.abs(dy + 10 - Math.abs(dx) * 0.24);
        const p2 = Math.abs(dy - 7 - Math.abs(dx) * 0.2);
        if (p1 < 1.8 || p2 < 1.8) l -= 0.26;
        else if (p1 < 3.6 && dy < -10 + Math.abs(dx) * 0.24) l += 0.14;
        if (Math.abs(dx) < 2.2 && dy > -34) l += dx < 0 ? 0.08 : -0.16;
        let col = pick(R_LEATH, clamp(l, 0, 1), dx, dy, 0.22);
        if (Math.abs(u) > 0.77 && Math.abs(u) < 0.85 && (dy % 5 < 2) && dy > -24) col = C_STITCH;
        if (dy > -36 && dy < -15 && Math.abs(dx) < 5.0) col = (Math.abs(dy % 6 - 2) < 1.2) ? C_STITCH : R_DARK[0];
        setP(cx + dx, cy + dy, col);
      }
    }
    for (let dx = -36; dx <= 36; dx++) {
      for (let dy = 20; dy <= 29; dy++) {
        let l = 0.48 - (dx / 36) * 0.24 - ((dy - 24.5) / 5.5) * 0.28;
        if (dy === 20 || dy === 29) l -= 0.22;
        setP(cx + dx, cy + dy, pick(R_DARK, clamp(l, 0, 1), dx, dy, 0.18));
      }
    }
    for (let i = -34; i <= 26; i++) {
      const sy = i - 2, sx = -22 + (i + 34) * 0.72;
      for (let k = -5; k <= 5; k++) {
        let l = 0.48 - (k / 5) * 0.28;
        if (Math.abs(k) === 5) l -= 0.18;
        setP(cx + sx + k, cy + sy, pick(R_DARK, clamp(l, 0, 1), sx + k, sy, 0.18));
      }
    }
    drawBuckle(cx - 5, cy + 24, 9, 6, false);
    drawBuckle(cx - 12, cy - 19, 7, 5, false);
    flush();

    for (const side of [-1, 1]) {
      const px = cx + side * 40, py = cy - 30;
      for (let dy = -17; dy <= 19; dy++) {
        for (let dx = -19; dx <= 19; dx++) {
          const d2 = (dx * dx) / 361 + (dy * dy) / 320;
          if (d2 > 1) continue;
          const u = dx / 19, v = dy / 18;
          const z = Math.sqrt(1 - d2);
          let l = 0.2 + 0.56 * z - 0.3 * (u + side * 0.2) - 0.38 * v;
          l += (noise((px + dx) * 0.24, (py + dy) * 0.24) - 0.5) * 0.08;
          if (Math.abs(dy - 3) < 1.8 || Math.abs(dy + 6) < 1.8) l -= 0.22;
          setP(px + dx, py + dy, pick(R_LEATH, clamp(l, 0, 1), px + dx, py + dy, 0.22));
        }
      }
      for (const [rx, ry] of [[-side * 3, -7], [side * 4, 2], [side * 9, 10]]) {
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          setP(px + rx + i, py + ry + j, i <= 0 && j <= 0 ? R_BRASS[5] : i > 0 && j > 0 ? R_BRASS[0] : R_BRASS[3]);
        }
      }
    }
    flush(C_OUT, 0.72);
    baseBuf.set(buf);
  })();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const bob = Math.round(Math.sin(ph) * 3.6);
    for (let y = 26; y < 142; y++) {
      const ty = y + bob;
      if (ty < 4 || ty >= DIM - 4) continue;
      const sr = y * DIM, dr = ty * DIM;
      for (let x = 20; x < 144; x++) {
        const c = baseBuf[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // Animated gleaming brass buckle flashes
    if (f >= 6 && f <= 16) {
      drawBuckle(77, 107 + bob, 9, 6, true);
      for (let y = 100 + bob; y <= 114 + bob; y++) {
        for (let x = 67; x <= 87; x++) {
          const c = tmp[y * DIM + x];
          if (c) { buf[y * DIM + x] = c; tmp[y * DIM + x] = 0; }
        }
      }
    }
    if (f >= 24 && f <= 36) {
      drawBuckle(70, 64 + bob, 7, 5, true);
      for (let y = 58 + bob; y <= 70 + bob; y++) {
        for (let x = 62; x <= 78; x++) {
          const c = tmp[y * DIM + x];
          if (c) { buf[y * DIM + x] = c; tmp[y * DIM + x] = 0; }
        }
      }
    }

    const t1 = (f + 4) % 48, t2 = (f + 26) % 48;
    if (t1 < 10) sparkle(72, 104 + bob, [1, 2, 4, 6, 7, 5, 3, 2, 1, 0][t1]);
    if (t2 < 9) sparkle(67, 61 + bob, [1, 2, 4, 5, 4, 3, 2, 1, 0][t2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_leather_armor_hi;
},
function(){
const equip_steel_helm_hi = (() => {
  const DIM = 164;
  const N = DIM * DIM;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N);
  const kindMap = new Uint8Array(N);
  const lumMap = new Float32Array(N);

  function packHex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi);
    const b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1);
    const d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const R_STEEL = [
    "#182133", "#26334a", "#384b69", "#4f6587",
    "#6d85a8", "#93accf", "#c4d8f0", "#f2f8ff"
  ].map(packHex);
  const R_SILVER = [
    "#354154", "#556680", "#7c90ad", "#a7bcd6",
    "#d8e7f7", "#ffffff"
  ].map(packHex);
  const R_BRASS = [
    "#3c210b", "#6e3f14", "#a36820", "#d69c35",
    "#f7d269", "#fff4b8"
  ].map(packHex);
  const R_LINER = [
    "#0d0a14", "#1b1628", "#2d243c", "#423654", "#58486b"
  ].map(packHex);

  const C_EDGE_DARK = packHex("#171422");
  const C_EDGE_LIT = packHex("#242f47");
  const C_WHITE = packHex("#ffffff");

  function sampleRamp(ramp, lum, dither) {
    const idx = Math.round(lum * (ramp.length - 1) + dither);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  const CX = 82;
  const CY = 85;
  const FACE_CX = -6;
  const R_MAP = [null, R_STEEL, R_SILVER, R_BRASS];

  const tmpCol = new Uint32Array(N);
  const tmpKind = new Uint8Array(N);
  const tmpLum = new Float32Array(N);

  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function setLayerPx(x, y, col, kind, lum) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 8 || iy < 8 || ix > DIM - 9 || iy > DIM - 9) return;
    const i = iy * DIM + ix;
    tmpCol[i] = col;
    tmpKind[i] = kind;
    tmpLum[i] = lum;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }

  function flushLayer(shadowBelowRight, edgeTintLit) {
    if (bx1 >= bx0) {
      const y0 = Math.max(7, by0 - 2);
      const y1 = Math.min(DIM - 8, by1 + 3);
      const x0 = Math.max(7, bx0 - 2);
      const x1 = Math.min(DIM - 8, bx1 + 3);
      for (let y = y0; y <= y1; y++) {
        const r = y * DIM;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (tmpCol[i]) {
            baseBuf[i] = tmpCol[i];
            kindMap[i] = tmpKind[i];
            lumMap[i] = tmpLum[i];
            continue;
          }
          const nL = tmpCol[i - 1];
          const nR = tmpCol[i + 1];
          const nU = tmpCol[i - DIM];
          const nD = tmpCol[i + DIM];
          if (nL || nR || nU || nD) {
            const isLitCorner = edgeTintLit && baseBuf[i] === 0 && (nD || nR) && !nU && !nL && y < CY - 8 && x < CX + 12;
            baseBuf[i] = isLitCorner ? C_EDGE_LIT : C_EDGE_DARK;
            kindMap[i] = 0;
          } else if (shadowBelowRight && baseBuf[i]) {
            if (tmpCol[i - DIM * 2] || tmpCol[i - DIM * 2 - 2] || tmpCol[i - DIM - 2] || tmpCol[i - 2]) {
              const c = baseBuf[i];
              const cr = ((c & 255) * 0.68) | 0;
              const cg = (((c >> 8) & 255) * 0.68) | 0;
              const cb = (((c >> 16) & 255) * 0.72) | 0;
              baseBuf[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
              kindMap[i] = 0;
            }
          }
        }
      }
      for (let y = by0; y <= by1; y++) {
        const s = y * DIM + bx0;
        const e = y * DIM + bx1 + 1;
        tmpCol.fill(0, s, e);
        tmpKind.fill(0, s, e);
      }
    }
    bx0 = DIM; by0 = DIM; bx1 = 0; by1 = 0;
  }

  function browYAt(dx) {
    const u = (dx - FACE_CX) / 53;
    return 4.2 + (dx - FACE_CX) * 0.048 + Math.cos(clamp(u, -1, 1) * 1.48) * 3.8;
  }

  function stampRivet(rx, ry, radius, ramp, baseShade) {
    const r2max = radius * radius;
    const inner2 = (radius - 0.8) * (radius - 0.8);
    const rCeil = Math.ceil(radius + 0.5);
    const kind = ramp === R_BRASS ? 3 : 2;
    for (let j = -rCeil; j <= rCeil; j++) {
      for (let i = -rCeil; i <= rCeil; i++) {
        const d2 = i * i + j * j;
        if (d2 > r2max) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2 / r2max));
        const nx = i / radius;
        const ny = j / radius;
        const l = clamp(baseShade + 0.50 * z - 0.36 * nx - 0.36 * ny, 0, 1);
        const isSpec = i <= -0.5 && j <= -0.5;
        const dith = ((B4[((ry + j) & 3) * 4 + ((rx + i) & 3)] + 0.5) / 16 - 0.5) * 0.16;
        const col = isSpec ? C_WHITE : d2 > inner2 && nx + ny > 0.25 ? C_EDGE_DARK : sampleRamp(ramp, l, dith);
        setLayerPx(CX + rx + i, CY + ry + j, col, isSpec ? 0 : kind, l);
      }
    }
  }

  // Layer 1: Hollow helmet interior with subtle quilted gambeson lining
  for (let dy = 1; dy <= 52; dy++) {
    for (let dx = -47; dx <= 47; dx++) {
      const rx = (dx - 1) / 44.5;
      const ry = (dy - 8) / 42.5;
      if (rx * rx + ry * ry > 1) continue;
      let l;
      if (dy > 24) {
        const fade = clamp((dy - 24) / 26, 0, 1);
        const quiltA = Math.abs((((dx + dy) % 10) + 10) % 10 - 5) / 5;
        const quiltB = Math.abs((((dx - dy) % 10) + 10) % 10 - 5) / 5;
        const puff = Math.min(quiltA, quiltB);
        const stitch = puff < 0.18 ? -0.14 : 0.10 * puff;
        const bounce = clamp(1 - Math.abs(dx - 8) / 34, 0, 1);
        l = 0.12 + fade * (0.34 + 0.26 * bounce) + stitch * fade;
      } else {
        l = 0.05 + (dy / 24) * 0.07;
      }
      l += (hash2(dx, dy) - 0.5) * 0.04;
      const dith = ((B4[(dy & 3) * 4 + (dx & 3)] + 0.5) / 16 - 0.5) * 0.22;
      setLayerPx(CX + dx, CY + dy, sampleRamp(R_LINER, clamp(l, 0, 1), dith), 0, 0);
    }
  }
  flushLayer(false, false);

  // Layer 2: Flared forged steel cheek plates & sweeping rear neck guard
  for (let dy = -6; dy <= 57; dy++) {
    const t = clamp((dy + 6) / 63, 0, 1);
    const hwL = 47.5 + t * 5.0;
    const hwR = 47.5 + t * 13.8;
    const openLeft = -35.5 + Math.pow(clamp((dy - 14) / 36, 0, 1), 1.8) * 16;
    const openRight = 23.0 + Math.sin(clamp((dy - 6) / 42, 0, 1) * 1.45) * 4.5;
    for (let dx = -Math.ceil(hwL); dx <= Math.ceil(hwR); dx++) {
      const u = dx < 0 ? dx / hwL : dx / hwR;
      const sideArch = 50.5 + (dx > 0 ? 4.2 : -1.5) * Math.sin(clamp(u, -1, 1) * 1.15);
      const flareBot = sideArch - Math.pow(Math.max(0, Math.abs(u) - 0.62) / 0.38, 2.0) * 8.5;
      if (dy > flareBot) continue;
      if (dy > 5 && dx > openLeft && dx < openRight) continue;
      if (dx <= -19 && dy > 38.5) {
        const taper = (dx + 35.5) / 16.5;
        if (dy > 42.5 - Math.max(0, taper) * 4.0) continue;
      }

      const z = Math.sqrt(Math.max(0, 1 - u * u * 0.78));
      const tex = (vnoise(dx * 0.09, dy * 0.52) - 0.5) * 0.08 + (vnoise(dx * 0.23 + 11.4, dy * 0.23 - 3.7) - 0.5) * 0.06;
      let l = 0.14 + 0.50 * z - 0.34 * u - 0.16 * t + tex;
      if (u > 0.52 && z < 0.85) l += 0.16 * ((u - 0.52) / 0.48);
      if (dy < 10) l -= (10 - dy) * 0.025;

      const dith = ((B4[(dy & 3) * 4 + (dx & 3)] + 0.5) / 16 - 0.5) * 0.20;
      const distOpenL = Math.abs(dx - openLeft);
      const distOpenR = Math.abs(dx - openRight);
      let kind = 1;
      let col;

      if (dy >= flareBot - 6.0) {
        const trimT = (flareBot - dy) / 6.0;
        let sl = 0.44 - 0.34 * u + (trimT > 0.68 ? 0.18 : trimT < 0.26 ? -0.22 : 0.06);
        if (u > 0.6) sl += 0.12;
        if (trimT > 0.86) {
          col = R_STEEL[0];
          kind = 0;
        } else {
          l = clamp(sl, 0, 1);
          col = sampleRamp(R_SILVER, l, dith * 0.8);
          kind = 2;
        }
      } else if (dy > 6 && (distOpenL < 2.2 || distOpenR < 2.6)) {
        l = clamp(distOpenR < 2.6 ? 0.62 - (distOpenR / 2.6) * 0.18 : 0.28 + (distOpenL / 2.2) * 0.14, 0, 1);
        col = sampleRamp(R_STEEL, l, dith * 0.6);
      } else {
        l = clamp(l, 0, 1);
        col = sampleRamp(R_STEEL, l, dith);
      }

      setLayerPx(CX + dx, CY + dy, col, kind, l);
    }
  }
  stampRivet(-42, 35, 2.0, R_SILVER, 0.36);
  stampRivet(37, 45, 2.4, R_SILVER, 0.30);
  stampRivet(50, 41, 2.3, R_SILVER, 0.26);
  flushLayer(false, true);

  // Layer 3: Domed brushed steel crown bowl + forged ridge strap + riveted silver brow band
  for (let dy = -56; dy <= 14; dy++) {
    const v = (dy + 3.5) / 56.5;
    const taper = v < 0 ? 1 + v * 0.10 : 1;
    const invTaper2 = 1 / (taper * taper);
    const strapX = FACE_CX + (dy + 26) * 0.045;
    for (let dx = -54; dx <= 54; dx++) {
      const u = dx / 50.8;
      if (u * u * invTaper2 + v * v > 1) continue;
      const browY = browYAt(dx);
      if (dy > browY) continue;

      const z = Math.sqrt(Math.max(0, 1 - u * u * 0.88 - v * v * 0.88));
      const tex = (vnoise(dx * 0.075, dy * 0.48 + 4.1) - 0.5) * 0.075 + (vnoise(dx * 0.21 - 7.2, dy * 0.21 + 2.9) - 0.5) * 0.065;
      let l = 0.08 + 0.58 * z - 0.34 * u - 0.42 * v + tex;
      if (u > 0.32 && v < 0.05 && u * u + v * v > 0.52) l += 0.18;
      const specDist = Math.hypot(u + 0.34, v + 0.44);
      if (specDist < 0.34) l += (1 - specDist / 0.34) * 0.22;

      const dStrap = Math.abs(dx - strapX);
      if (dy <= browY - 8.5 && dStrap <= 4.4) {
        if (dStrap > 3.2 && dx > strapX) {
          l = 0.10;
        } else {
          l = 0.50 - ((dx - strapX) / 4.4) * 0.28 - Math.max(0, v) * 0.10 + tex * 0.4;
          if (dx < strapX - 1.2 && dy < -6) l += 0.16;
        }
      } else if (dy <= browY - 8.5 && dStrap > 4.4 && dStrap < 6.4 && dx > strapX) {
        l -= 0.16;
      }

      const dith = ((B4[(dy & 3) * 4 + (dx & 3)] + 0.5) / 16 - 0.5) * 0.20;
      let kind = 1;
      let col;

      if (dy > browY - 9.2) {
        const bandT = (browY - dy) / 9.2;
        if (bandT > 0.88) {
          col = R_STEEL[0];
          kind = 0;
        } else if (bandT < 0.16) {
          col = C_EDGE_DARK;
          kind = 0;
        } else {
          let sl = 0.44 - 0.34 * u;
          if (bandT > 0.68) sl += 0.20;
          else if (bandT < 0.32) sl -= 0.20;
          else sl += (vnoise(dx * 0.09, dy * 0.65) - 0.5) * 0.05;
          if (u > 0.55) sl += 0.14;
          l = clamp(sl, 0, 1);
          col = sampleRamp(R_SILVER, l, dith * 0.85);
          kind = 2;
        }
      } else {
        l = clamp(l, 0, 1);
        col = sampleRamp(R_STEEL, l, dith);
      }

      setLayerPx(CX + dx, CY + dy, col, kind, l);
    }
  }

  for (const sy of [-38, -22]) {
    stampRivet(Math.round(FACE_CX + (sy + 26) * 0.045), sy, 2.0, R_SILVER, 0.40);
  }
  for (const rx of [-39, -23, 13, 29]) {
    stampRivet(rx, browYAt(rx) - 4.7, 2.8, R_SILVER, 0.34);
  }

  // Symmetric stepped brass collar & rounded crest finial
  for (let dy = -56; dy <= -50; dy++) {
    const hw = dy < -53 ? 7.6 : 10.2;
    for (let dx = FACE_CX - 11; dx <= FACE_CX + 11; dx++) {
      const rx = dx - FACE_CX;
      if (Math.abs(rx) > hw) continue;
      const u = rx / hw;
      const l = clamp(0.46 - 0.38 * u + (dy === -55 ? 0.14 : dy === -50 ? -0.20 : 0), 0, 1);
      const dith = ((B4[(dy & 3) * 4 + (dx & 3)] + 0.5) / 16 - 0.5) * 0.15;
      setLayerPx(CX + dx, CY + dy, sampleRamp(R_BRASS, l, dith), 3, l);
    }
  }
  for (let dy = -68; dy <= -54; dy++) {
    for (let dx = FACE_CX - 8; dx <= FACE_CX + 8; dx++) {
      const rx = (dx - FACE_CX) / 6.8;
      const ry = (dy + 60.8) / 6.4;
      const d2 = rx * rx + ry * ry;
      if (d2 > 1) continue;
      const z = Math.sqrt(Math.max(0, 1 - d2));
      const l = clamp(0.20 + 0.66 * z - 0.34 * rx - 0.36 * ry, 0, 1);
      const isSpec = rx < -0.18 && ry < -0.18 && d2 < 0.38;
      const dith = ((B4[(dy & 3) * 4 + (dx & 3)] + 0.5) / 16 - 0.5) * 0.16;
      const col = isSpec ? C_WHITE : sampleRamp(R_BRASS, l, dith);
      setLayerPx(CX + dx, CY + dy, col, isSpec ? 0 : 3, l);
    }
  }
  flushLayer(true, true);

  // Layer 4: Sculpted solid steel nasal guard with central bevel ridge & brass mounting stud
  for (let dy = -1; dy <= 43; dy++) {
    const hw = dy < 8 ? 9.8 - (dy + 1) * 0.30 : dy > 35 ? 7.0 + Math.sin(clamp((dy - 35) / 8, 0, 1) * Math.PI * 0.72) * 1.4 - (dy > 40 ? (dy - 40) * 1.5 : 0) : 7.0;
    if (hw < 1.2) continue;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const u = dx / hw;
      const absU = Math.abs(u);
      let l = u < 0 ? 0.58 - absU * 0.24 : 0.34 - absU * 0.24;
      if (Math.abs(u + 0.08) < 0.16) l += 0.18;
      if (u < -0.72) l += 0.12;
      if (dy > 37) l -= (dy - 37) * 0.05;
      l = clamp(l + (vnoise(dx * 0.18, dy * 0.35 + 9.1) - 0.5) * 0.05, 0, 1);
      const dith = ((B4[(dy & 3) * 4 + (dx & 3)] + 0.5) / 16 - 0.5) * 0.16;
      setLayerPx(CX + FACE_CX + dx, CY + dy, sampleRamp(R_STEEL, l, dith), 1, l);
    }
  }
  stampRivet(FACE_CX, 3.0, 3.2, R_BRASS, 0.36);
  flushLayer(true, false);

  // Spatial buckets sorted along curved diagonal sweep axis
  const P_MIN = -88;
  const P_MAX = 88;
  const P_LEN = P_MAX - P_MIN + 1;
  const counts = new Int32Array(P_LEN);
  let metalTotal = 0;

  for (let y = 10; y < DIM - 10; y++) {
    const dy = y - CY;
    const row = y * DIM;
    const curve = (dy + 12) * (dy + 12) * 0.0024;
    for (let x = 10; x < DIM - 10; x++) {
      const i = row + x;
      if (!kindMap[i]) continue;
      const proj = (x - CX) + dy * 0.50 + curve;
      const b = clamp(Math.round(proj) - P_MIN, 0, P_LEN - 1);
      counts[b]++;
      metalTotal++;
    }
  }

  const bucketStart = new Int32Array(P_LEN);
  const bucketEnd = new Int32Array(P_LEN);
  const cursor = new Int32Array(P_LEN);
  let acc = 0;
  for (let b = 0; b < P_LEN; b++) {
    bucketStart[b] = acc;
    cursor[b] = acc;
    acc += counts[b];
    bucketEnd[b] = acc;
  }

  const mIdx = new Int32Array(metalTotal);
  const mKind = new Uint8Array(metalTotal);
  const mLum = new Float32Array(metalTotal);
  const mProj = new Float32Array(metalTotal);
  const mDith = new Float32Array(metalTotal);

  for (let y = 10; y < DIM - 10; y++) {
    const dy = y - CY;
    const row = y * DIM;
    const curve = (dy + 12) * (dy + 12) * 0.0024;
    for (let x = 10; x < DIM - 10; x++) {
      const i = row + x;
      const k = kindMap[i];
      if (!k) continue;
      const proj = (x - CX) + dy * 0.50 + curve;
      const b = clamp(Math.round(proj) - P_MIN, 0, P_LEN - 1);
      const pos = cursor[b]++;
      mIdx[pos] = i;
      mKind[pos] = k;
      mLum[pos] = lumMap[i];
      mProj[pos] = proj;
      mDith[pos] = ((B4[(dy & 3) * 4 + ((x - CX) & 3)] + 0.5) / 16 - 0.5) * (k === 2 ? 0.16 : 0.20);
    }
  }

  function drawSparkle(dst, sx, sy, arm) {
    if (arm < 1) return;
    const ix = Math.round(sx);
    const iy = Math.round(sy);
    if (ix < 5 || iy < 5 || ix > DIM - 6 || iy > DIM - 6) return;
    if (arm >= 4) {
      dst[(iy - 1) * DIM + ix - 1] = R_STEEL[4];
      dst[(iy - 1) * DIM + ix + 1] = R_STEEL[4];
      dst[(iy + 1) * DIM + ix - 1] = R_STEEL[4];
      dst[(iy + 1) * DIM + ix + 1] = R_STEEL[4];
    }
    dst[iy * DIM + ix] = C_WHITE;
    if (arm >= 3) {
      dst[iy * DIM + ix - 1] = C_WHITE;
      dst[iy * DIM + ix + 1] = C_WHITE;
      dst[(iy - 1) * DIM + ix] = C_WHITE;
      dst[(iy + 1) * DIM + ix] = C_WHITE;
    }
    for (let k = 2; k <= arm; k++) {
      const c = k > arm * 0.56 ? R_STEEL[4] : C_WHITE;
      dst[iy * DIM + ix - k] = c;
      dst[iy * DIM + ix + k] = c;
      dst[(iy - k) * DIM + ix] = c;
      dst[(iy + k) * DIM + ix] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.4);

    out.fill(0);
    if (bob >= 0) {
      out.set(baseBuf.subarray(0, N - bob * DIM), bob * DIM);
    } else {
      out.set(baseBuf.subarray(-bob * DIM, N), 0);
    }

    if (f <= 35) {
      const sheenPos = -84 + (f / 35) * 168;
      const bandW = 10.5;
      const b0 = clamp(Math.floor(sheenPos - bandW) - P_MIN, 0, P_LEN - 1);
      const b1 = clamp(Math.ceil(sheenPos + bandW) - P_MIN, 0, P_LEN - 1);
      const shift = bob * DIM;
      for (let b = b0; b <= b1; b++) {
        const s = bucketStart[b];
        const e = bucketEnd[b];
        for (let p = s; p < e; p++) {
          const d = Math.abs(mProj[p] - sheenPos);
          if (d >= bandW) continue;
          const k = mKind[p];
          let col;
          if (d < 3.4 && k <= 2) {
            col = C_WHITE;
          } else {
            const t = 1 - d / bandW;
            const boost = t * Math.sqrt(t) * (k === 3 ? 0.34 : 0.50);
            col = sampleRamp(R_MAP[k], clamp(mLum[p] + boost, 0, 1), mDith[p]);
          }
          out[mIdx[p] + shift] = col;
        }
      }
    }

    if (f >= 9 && f <= 18) {
      drawSparkle(out, CX - 24, CY - 36 + bob, [1, 3, 5, 7, 8, 6, 4, 2, 1, 0][f - 9]);
    }
    if (f >= 23 && f <= 30) {
      drawSparkle(out, CX + 14, CY + 2 + bob, [1, 2, 4, 5, 4, 2, 1, 0][f - 23]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_steel_helm_hi;
},
function(){
const equip_mage_hat_blue_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.22) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }

  const R_BLUE = ["#0d112e", "#162052", "#20337d", "#2e4ca6", "#426cd1", "#6591ed", "#94b8fc", "#c9dcff"].map(hex);
  const R_GOLD = ["#4d2b0d", "#804c17", "#b57421", "#e0a231", "#f8c94d", "#ffe782", "#fff8c7"].map(hex);
  const R_IN = ["#090b1f", "#12183b"].map(hex);
  const C_OUT = hex("#111026");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge = C_OUT, shadowMul = 0) {
    if (bx1 < bx0) return;
    const x0 = bx0 > 4 ? bx0 - 2 : 3;
    const x1 = bx1 < DIM - 5 ? bx1 + 2 : DIM - 4;
    const y0 = by0 > 4 ? by0 - 2 : 3;
    const y1 = by1 < DIM - 5 ? by1 + 2 : DIM - 4;
    for (let y = y0; y <= y1; y++) {
      const r = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
        else if (shadowMul && (tmp[i - DIM * 2] || tmp[i - DIM * 2 - 2])) {
          const c = buf[i];
          if (c) {
            const cr = c & 255, cg = (c >> 8) & 255, cb = (c >> 16) & 255;
            buf[i] = (0xff000000 | ((cb * shadowMul) | 0) << 16 | ((cg * shadowMul) | 0) << 8 | ((cr * shadowMul) | 0)) >>> 0;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
    bx0 = by0 = DIM; bx1 = by1 = 0;
  }

  function star5(cx, cy, r, glow) {
    for (let dy = -Math.ceil(r + 2); dy <= Math.ceil(r + 2); dy++) {
      for (let dx = -Math.ceil(r + 2); dx <= Math.ceil(r + 2); dx++) {
        const ang = Math.atan2(dy, dx) + Math.PI * 0.5;
        const d = Math.hypot(dx, dy);
        const sec = ((ang % (Math.PI * 0.4)) + Math.PI * 0.4) % (Math.PI * 0.4);
        const tri = Math.abs(sec - Math.PI * 0.2) / (Math.PI * 0.2);
        const bound = r * (0.46 + tri * 0.56);
        if (d <= bound) {
          let l = 0.52 - 0.04 * dx - 0.04 * dy + (1 - d / bound) * 0.28 + glow * 0.2;
          let col = pick(R_GOLD, clamp(l, 0, 1), cx + dx, cy + dy, 0.16);
          if (d < 2.2 && glow > 0.35) col = C_WH;
          setP(cx + dx, cy + dy, col);
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_GOLD[5] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); bx0 = by0 = DIM; bx1 = by1 = 0;

    const sway = Math.sin(ph) * 9.0;
    const bob = Math.round(Math.sin(ph * 2) * 2.2);
    const glow = 0.5 + 0.5 * Math.sin(ph * 2 + 0.5);
    const cx = 80, brimY = 111 + bob;

    // 1. Wide undulating velvet cloth brim with twill weave & gold trim
    const brimRx = 64, brimRy = 25.5;
    for (let dy = -Math.ceil(brimRy); dy <= Math.ceil(brimRy + 5); dy++) {
      for (let dx = -Math.ceil(brimRx); dx <= Math.ceil(brimRx); dx++) {
        const u = dx / brimRx;
        const wave = Math.sin(u * 2.5 - 0.3) * 3.4;
        const v = (dy - wave) / brimRy;
        if (u * u + v * v > 1) continue;
        if (u * u + (v + 0.14) * (v + 0.14) < 0.25 && dy > 5) {
          setP(cx + dx, brimY + dy, R_IN[0]);
          continue;
        }
        const edge = u * u + v * v > 0.81;
        const twill = ((Math.abs(dx + dy) % 3) === 0 ? 0.04 : -0.02);
        let l = 0.42 - 0.34 * u - 0.36 * v + Math.cos(u * 5.0 + 0.4) * 0.09 + twill;
        if (edge && v > 0.18 && u < 0.3) l += 0.16;
        if (edge && v > 0.3 && u > 0.38) l -= 0.18;
        let col = pick(R_BLUE, clamp(l, 0, 1), dx, dy, 0.24);
        if (dy > brimRy - 3.6 + wave) col = R_IN[1];
        setP(cx + dx, brimY + dy, col);
      }
    }
    // Ornate gold embroidery trim dashed stitch lining brim
    for (let a = 0; a < 180; a++) {
      const ang = (a / 180) * Math.PI * 2;
      const dx = Math.cos(ang) * (brimRx - 6.2);
      const u = dx / brimRx;
      const wave = Math.sin(u * 2.5 - 0.3) * 3.4;
      const dy = Math.sin(ang) * (brimRy - 4.4) + wave;
      if (dy > -8.5) {
        const isHi = a % 4 === 0;
        setP(cx + dx, brimY + dy, isHi ? R_GOLD[5] : R_GOLD[3]);
        setP(cx + dx, brimY + dy + 1, R_GOLD[2]);
      }
    }
    flush();

    // 2. Curved drooping wizard hat cone swaying gracefully to the right
    const coneH = 85;
    for (let j = 0; j <= coneH; j += 0.72) {
      const t = j / coneH;
      const hw = 40.0 * Math.pow(1 - t, 0.92) + (t < 0.2 ? (0.2 - t) * 11.0 : 0);
      const bendX = Math.pow(t, 2.02) * (49 + sway);
      const bendY = -t * coneH + Math.pow(Math.max(0, t - 0.54) / 0.46, 2.0) * (25 + sway * 0.4);
      const scx = cx - 5 + bendX;
      const scy = brimY + 2 + bendY;
      const crease = Math.abs(t - 0.46) < 0.055 || Math.abs(t - 0.72) < 0.044;
      for (let w = -hw; w <= hw; w += 0.75) {
        const u = w / (hw || 1);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        const twill = (((Math.round(scx + w) + Math.round(scy)) % 3) === 0 ? 0.035 : -0.02);
        let l = 0.18 + 0.56 * z - 0.34 * u + t * 0.14 + twill;
        if (crease) l -= 0.22;
        if (Math.abs(u - 0.25) < 0.12 && t > 0.2 && t < 0.78) l -= 0.09;
        let col = pick(R_BLUE, clamp(l, 0, 1), scx + w, scy, 0.24);
        // Sculpted satin gold ribbon band around cone base
        if (t >= 0.065 && t <= 0.22) {
          let gl = 0.2 + 0.56 * z - 0.36 * u;
          if (t < 0.095 || t > 0.19) gl -= 0.2;
          else if (Math.abs(t - 0.13) < 0.02) gl += 0.12;
          col = pick(R_GOLD, clamp(gl, 0, 1), scx + w, scy, 0.18);
        }
        setP(scx + w, scy + u * u * 3.4, col);
      }
    }
    const tipX = cx - 5 + 49 + sway, tipY = brimY + 2 - coneH + 25 + sway * 0.4;
    setP(tipX, tipY, R_BLUE[4]); setP(tipX + 1, tipY + 1, R_BLUE[2]);
    flush(C_OUT, 0.74);

    // 3. Prominent beveled golden 5-point star buckle on hatband
    const stX = cx - 3, stY = brimY - 10;
    star5(stX, stY, 14.0, glow);
    flush(hex("#3d220c"));

    // 4. Shimmering sparkles around star buckle & bent tip
    const sp1 = (f + 2) % 24;
    if (sp1 < 9) sparkle(stX + 5, stY - 5, [1, 2, 5, 7, 6, 4, 2, 1, 0][sp1]);
    const sp2 = (f + 14) % 48;
    if (sp2 < 8) sparkle(tipX - 5, tipY - 7, [1, 2, 4, 5, 4, 3, 1, 0][sp2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_mage_hat_blue_hi;
},
function(){
const equip_travel_boots_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.22) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_LEATH = ["#26120e", "#422017", "#633320", "#874a2b", "#ad653b", "#d18953", "#ebb076", "#f9d4a6"].map(hex);
  const R_SUEDE = ["#472814", "#6b4020", "#915d30", "#b87e45", "#d9a566", "#f2cca0"].map(hex);
  const R_SOLE = ["#170e0f", "#291a19", "#402c27", "#5c4239"].map(hex);
  const R_BRASS = ["#45260d", "#784918", "#b37422", "#e3a938", "#fbd468", "#fff6bd"].map(hex);
  const R_IN = ["#140a0c", "#261515"].map(hex);
  const C_OUT = hex("#1f1317");
  const C_STITCH = hex("#e0bc8d");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
  }
  function flush(edge = C_OUT) {
    for (let y = 3; y < DIM - 3; y++) {
      const r = y * DIM;
      for (let x = 3; x < DIM - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawBoot(ox, oy, darker, glintOn) {
    const shadeShift = darker ? -0.15 : 0;

    // 1. Dark inner ankle lining
    for (let dy = -46; dy <= -35; dy++) {
      for (let dx = -24; dx <= 10; dx++) {
        if (((dx + 7) * (dx + 7)) / 289 + ((dy + 41) * (dy + 41)) / 33 <= 1) {
          setP(ox + dx, oy + dy, dy < -41 ? R_IN[0] : R_IN[1]);
        }
      }
    }

    // 2. Vertical creased boot shaft
    for (let dy = -29; dy <= 25; dy++) {
      const t = (dy + 29) / 54;
      const lx = -25.5 + t * 3.0, rx = 10.5 + t * 3.4;
      for (let dx = Math.floor(lx); dx <= Math.ceil(rx); dx++) {
        const u = ((dx - lx) / (rx - lx)) * 2 - 1;
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.72));
        let l = 0.22 + 0.5 * z - 0.34 * u + shadeShift;
        l += (noise((ox + dx) * 0.22, (oy + dy) * 0.22) - 0.5) * 0.09;
        // Ankle leather fold creases
        if (dy > 2 && dy < 17 && Math.abs(Math.sin(dy * 0.48)) < 0.32) l -= 0.2;
        if (dy < -19) l -= (-19 - dy) * 0.025;
        setP(ox + dx, oy + dy, pick(R_LEATH, clamp(l, 0, 1), dx, dy, 0.22));
      }
    }

    // 3. Sturdy rounded front toe box facing right
    for (let dy = 5; dy <= 37; dy++) {
      const t = (dy - 5) / 32;
      const tx = 33.0 - Math.pow(Math.max(0, 0.36 - t) / 0.36, 1.5) * 14.5;
      for (let dx = -23; dx <= tx; dx++) {
        const toeCurve = ((dx - 22) * (dx - 22)) / 180 + ((dy - 27) * (dy - 27)) / 145;
        if (dx > 21 && dy < 28 && toeCurve > 1.1) continue;
        if (dx > 30 && dy > 33) continue;
        const u = (dx + 23) / 56, v = (dy - 5) / 32;
        let l = 0.58 - v * 0.42 + (u > 0.25 && u < 0.78 ? 0.24 : -0.1) + shadeShift;
        l += (noise((ox + dx) * 0.22, (oy + dy) * 0.22) - 0.5) * 0.08;
        // Leather toe cap seam line
        if (dx > 9 && dx < 30 && Math.abs(dx - 13.5 - (dy - 19) * 0.36) < 1.8) l -= 0.28;
        // Crisp rounded glossy highlight on toe cap vamp
        if (!darker && Math.hypot((dx - 21) / 6.5, (dy - 17) / 3.8) < 1.0) l = 0.92;
        let col = pick(R_LEATH, clamp(l, 0, 1), dx, dy, 0.22);
        // Stitched toe welt accent
        if (dy === 32 && dx > -19 && dx < 29 && (Math.abs(dx) % 5 < 2)) col = C_STITCH;
        setP(ox + dx, oy + dy, col);
      }
    }

    // 4. Chunky treaded sole with heel block
    for (let dx = -24; dx <= 34; dx++) {
      const inArch = dx > -5 && dx < 5;
      const yTop = 34, yBot = inArch ? 40 : dx <= -5 ? 46 : 44;
      for (let dy = yTop; dy <= yBot; dy++) {
        if (dy >= 43 && dx > 7 && dx < 30 && (dx % 7 === 0 || dx % 7 === 1)) continue;
        let l = dy <= yTop + 1 ? 0.9 : dy >= yBot - 2 ? 0.12 : 0.45 - (dx / 60) * 0.2;
        setP(ox + dx, oy + dy, pick(R_SOLE, clamp(l, 0, 1), dx, dy));
      }
    }

    // 5. Leather ankle strap + gleaming brass buckle
    for (let dx = -24; dx <= 15; dx++) {
      for (let dy = 5; dy <= 11; dy++) {
        let l = 0.44 - (dx / 38) * 0.22 - ((dy - 8) / 3) * 0.2;
        if (dy === 5 || dy === 11) l -= 0.2;
        setP(ox + dx, oy + dy, pick(R_LEATH, clamp(l + shadeShift, 0, 1), dx, dy));
      }
    }
    const bx = ox + 3, by = oy + 8;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) >= 4 || Math.abs(dy) >= 4) {
          let l = 0.48 - 0.35 * (dx / 5) - 0.4 * (dy / 5);
          if (glintOn) l = 0.95;
          setP(bx + dx, by + dy, pick(R_BRASS, clamp(l, 0, 1), dx, dy));
        } else {
          setP(bx + dx, by + dy, R_LEATH[0]);
        }
      }
    }
    setP(bx, by, glintOn ? C_WH : R_BRASS[4]);
    setP(bx + 1, by, R_BRASS[3]);

    // 6. Folded brushed tan suede cuff collar wrapping around boot top
    for (let dy = -39; dy <= -20; dy++) {
      for (let dx = -29; dx <= 15; dx++) {
        const u = (dx + 7) / 22;
        const yBot = -22 + Math.cos(u * Math.PI * 0.5) * 3.4;
        const yTop = -40 + Math.cos(u * Math.PI * 0.5) * 2.8;
        if (dy < yTop || dy > yBot) continue;
        let l = 0.52 - 0.34 * u - (dy + 31) * 0.02 + shadeShift;
        l += (noise((ox + dx) * 0.35, (oy + dy) * 0.35) - 0.5) * 0.14;
        if (dy >= yBot - 2.4) l -= 0.25;
        let col = pick(R_SUEDE, clamp(l, 0, 1), dx, dy, 0.26);
        if (Math.abs(dy - (yBot - 5)) < 0.7 && (Math.abs(dx) % 5 < 2)) col = C_STITCH;
        setP(ox + dx, oy + dy, col);
      }
    }

    flush();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); tmp.fill(0);

    const b1 = Math.max(0, Math.sin(ph * 2)) * 9.5;
    const b2 = Math.max(0, Math.sin(ph * 2 + Math.PI)) * 9.5;

    // Back boot (slightly right & higher)
    drawBoot(101, 83 - b2, true, f >= 28 && f <= 34);
    // Front boot (slightly left & lower)
    drawBoot(59, 95 - b1, false, f >= 6 && f <= 12);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_travel_boots_hi;
},
function(){
const equip_silver_ring_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.16) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }

  const R_SILVER = ["#29344c", "#455470", "#687a99", "#8fa2c0", "#b6c7de", "#dae6f5", "#f2f7ff", "#ffffff"].map(hex);
  const R_GEM = ["#082c61", "#0e4ea3", "#197ad4", "#38aef5", "#7cd6ff", "#c4f3ff", "#ffffff"].map(hex);
  const C_OUT = hex("#1b172b");
  const C_OUT_G = hex("#112247");
  const C_IN_EDGE = hex("#21293d");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge = C_OUT) {
    if (bx1 < bx0) return;
    const x0 = bx0 > 4 ? bx0 - 1 : 3;
    const x1 = bx1 < DIM - 5 ? bx1 + 1 : DIM - 4;
    const y0 = by0 > 4 ? by0 - 1 : 3;
    const y1 = by1 < DIM - 5 ? by1 + 1 : DIM - 4;
    for (let y = y0; y <= y1; y++) {
      const r = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
    bx0 = by0 = DIM; bx1 = by1 = 0;
  }

  function sparkle(cx, cy, r, tint) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? tint : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  // Pre-render static silver ring band, cathedral setting & aquamarine jewel once at init
  const baseBuf = new Uint32Array(DIM * DIM);
  const bandPts = []; // [{idx, ang, l}]
  const gemPts = [];  // [{idx, glowCol}]
  (() => {
    const cx = 82, cy = 91, outRx = 54, outRy = 44, inRx = 35.5, inRy = 27.5;
    for (let dy = -outRy; dy <= outRy; dy++) for (let dx = -outRx; dx <= outRx; dx++) {
      const dOut = (dx * dx) / (outRx * outRx) + ((dy + 3.5) * (dy + 3.5)) / (outRy * outRy);
      const dIn = (dx * dx) / (inRx * inRx) + ((dy + 3.5) * (dy + 3.5)) / (inRy * inRy);
      if (dOut <= 1 && dIn >= 1 && dy < 10) {
        const u = dx / outRx;
        setP(cx + dx, cy + dy, pick(R_SILVER, clamp(0.32 - u * 0.25 + Math.sin(u * 4.5 + 0.5) * 0.08, 0, 1), dx, dy));
      }
    }
    for (let dy = -outRy - 5; dy <= outRy + 10; dy++) for (let dx = -outRx - 2; dx <= outRx + 2; dx++) {
      const extraThick = Math.max(0, dy / outRy) * 6.8;
      const rxA = outRx + 1.2, ryA = outRy + extraThick;
      const dOut = (dx * dx) / (rxA * rxA) + ((dy - extraThick * 0.5) * (dy - extraThick * 0.5)) / (ryA * ryA);
      const dIn = (dx * dx) / (inRx * inRx) + ((dy + 4.2) * (dy + 4.2)) / (inRy * inRy);
      if (dOut > 1 || dIn < 1) continue;
      const u = dx / outRx, v = dy / outRy, ang = Math.atan2(v, u);
      const radial = clamp((Math.sqrt(dOut) - Math.sqrt(dIn) * 0.65) / 0.4, 0, 1);
      let l = 0.22 + Math.sin(radial * Math.PI) * 0.44 - 0.3 * u - 0.32 * v + Math.sin(ang * 3.0 + 0.8) * 0.08;
      if (dy > 27 && u > -0.4 && u < 0.35 && dOut > 0.72) l += 0.22;
      if (dIn < 1.18 && dy < 0) l -= 0.22;
      if (dIn < 1.18 && dy > 5) l += 0.2;
      setP(cx + dx, cy + dy, pick(R_SILVER, clamp(l, 0, 1), dx, dy, 0.14));
      bandPts.push({ x: cx + dx, y: cy + dy, ang, l });
    }
    for (let dx = -42; dx <= 42; dx++) {
      const y = Math.round(cy + Math.sqrt(Math.max(0, 1 - (dx * dx) / 2916)) * 50.8);
      if (Math.abs(dx) < 39) setP(cx + dx, y, dx < -5 ? R_SILVER[1] : C_IN_EDGE);
    }
    flush();

    const gx = cx, gy = cy - 39;
    for (let dy = -5; dy <= 22; dy++) {
      const hw = dy < 7 ? 18.5 : 18.5 - (dy - 7) * 1.26;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / (hw || 1);
        let l = 0.56 - 0.38 * u + (dy > 12 ? 0.14 : -0.05);
        if (Math.abs(Math.abs(u) - 0.65) < 0.1 && dy < 14) l -= 0.2;
        setP(gx + dx, gy + dy, pick(R_SILVER, clamp(l, 0, 1), dx, dy));
      }
    }
    flush();

    const gR = 18.2;
    for (let dy = -19; dy <= 17; dy++) for (let dx = -19; dx <= 19; dx++) {
      const adx = Math.abs(dx), ady = Math.abs(dy);
      if (adx + ady > 24.8 || adx > gR || ady > gR - 1) continue;
      const u = dx / gR, v = dy / gR, table = adx <= 7.8 && ady <= 7.0;
      let l = 0.4;
      if (table) {
        l = v < -0.1 ? 0.86 : u < 0 ? 0.66 : 0.48;
        if (dx >= -5 && dx <= -1 && dy >= -5 && dy <= -1) l = 1.0;
      } else {
        const ang = Math.atan2(v, u);
        if (ang < -Math.PI * 0.55 && ang > -Math.PI * 0.95) l = 0.85;
        else if (ang < -0.1 && ang >= -Math.PI * 0.55) l = 0.68;
        else if (ang >= -0.1 && ang < 1.1) l = 0.44;
        else if (ang >= 1.1 && ang < 2.2) l = 0.26;
        else l = 0.48;
        if (adx + ady > 21.5) l += dy > 3.5 ? -0.18 : 0.18;
        if (Math.abs(adx - 7.8) < 1.0 || Math.abs(ady - 7.0) < 1.0) l = 0.94;
        if (dx < -7 && dy > 4) l = 0.1;
        if (dx > 8 && dy > 2) l = 0.08;
      }
      setP(gx + dx, gy + dy, pick(R_GEM, clamp(l, 0, 1), dx, dy, 0.12));
      if ((table && v < -0.1) || (dy < 0 && Math.abs(dx + dy) < 4)) gemPts.push({ x: gx + dx, y: gy + dy, hi: Math.abs(dx + dy) < 4 });
    }
    for (const [px, py] of [[-12, -12], [12, -12], [-12, 10], [12, 10]]) {
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= 5.2) setP(gx + px + i, gy + py + j, px < 0 && i <= 0 ? C_WH : px > 0 && i > 0 ? R_SILVER[2] : R_SILVER[5]);
      }
    }
    flush(C_OUT_G);
    baseBuf.set(buf);
  })();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const bob = Math.round(Math.sin(ph) * 3.4);
    for (let y = 30; y < 148; y++) {
      const ty = y + bob;
      if (ty < 4 || ty >= DIM - 4) continue;
      const sr = y * DIM, dr = ty * DIM;
      for (let x = 24; x < 140; x++) {
        const c = baseBuf[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    if (f < 24) {
      const bandAng = (f / 24) * Math.PI * 2;
      for (let k = 0; k < bandPts.length; k++) {
        const p = bandPts[k];
        let da = Math.abs(p.ang - bandAng);
        if (da > Math.PI) da = Math.PI * 2 - da;
        if (da < 0.46) {
          const nl = clamp(p.l + (1 - da / 0.46) * 0.44, 0, 1);
          buf[(p.y + bob) * DIM + p.x] = pick(R_SILVER, nl, p.x, p.y, 0.14);
        }
      }
    } else if (f < 46) {
      const gemPulse = 0.5 + 0.5 * Math.sin(((f - 22) / 24) * Math.PI);
      if (gemPulse > 0.45) {
        for (let k = 0; k < gemPts.length; k++) {
          const g = gemPts[k];
          if (gemPulse > 0.68 && g.hi) buf[(g.y + bob) * DIM + g.x] = C_WH;
          else if (gemPulse > 0.55) buf[(g.y + bob) * DIM + g.x] = R_GEM[5];
        }
      }
    }

    const cx = 82, cy = 91 + bob, gx = cx, gy = cy - 39;
    if (f >= 6 && f < 17) sparkle(cx - 41, cy + 17, [1, 3, 5, 7, 9, 7, 5, 3, 2, 1, 0][f - 6], R_SILVER[4]);
    if (f >= 28 && f < 40) sparkle(gx - 7, gy - 10, [1, 3, 6, 9, 11, 9, 7, 5, 3, 2, 1, 0][f - 28], R_GEM[4]);
    if (f >= 40 && f < 47) sparkle(cx + 36, cy + 24, [1, 2, 4, 5, 4, 2, 1][f - 40], R_SILVER[4]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_silver_ring_hi;
},
function(){
const equip_hero_cape_red_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.22) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }

  const R_RED = ["#300814", "#540e1d", "#7d1727", "#ab2130", "#d4343b", "#f05651", "#ff8473", "#ffb8a6"].map(hex);
  const R_IN = ["#240610", "#420b1a", "#631325"].map(hex);
  const R_GOLD = ["#4a2a0b", "#7d4a15", "#b57420", "#e3a634", "#f9cf5a", "#ffeb8f", "#fff9cc"].map(hex);
  const C_OUT = hex("#240e17");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge = C_OUT, shadowMul = 0) {
    if (bx1 < bx0) return;
    const x0 = bx0 > 4 ? bx0 - 2 : 3;
    const x1 = bx1 < DIM - 5 ? bx1 + 2 : DIM - 4;
    const y0 = by0 > 4 ? by0 - 2 : 3;
    const y1 = by1 < DIM - 5 ? by1 + 2 : DIM - 4;
    for (let y = y0; y <= y1; y++) {
      const r = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
        else if (shadowMul && (tmp[i - DIM * 2] || tmp[i - DIM * 2 - 2])) {
          const c = buf[i];
          if (c) {
            const cr = c & 255, cg = (c >> 8) & 255, cb = (c >> 16) & 255;
            buf[i] = (0xff000000 | ((cb * shadowMul) | 0) << 16 | ((cg * shadowMul) | 0) << 8 | ((cr * shadowMul) | 0)) >>> 0;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
    bx0 = by0 = DIM; bx1 = by1 = 0;
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_GOLD[5] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  const collarBuf = new Uint32Array(DIM * 42);
  (() => {
    const cx = 74, topY = 33;
    for (let dy = -12; dy <= 12; dy++) {
      const hw = 35 + (dy + 12) * 0.95;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw, droop = Math.cos(u * Math.PI * 0.5) * 5.8;
        if (dy > 6.5 + droop || dy < -3.5 + Math.cos(u * Math.PI * 0.6) * 5.2) continue;
        const l = 0.52 - 0.32 * u - (dy + 7) * 0.032;
        setP(cx + dx, topY + dy, dy > 4.2 + droop ? pick(R_GOLD, clamp(0.55 - u * 0.32, 0, 1), dx, dy) : pick(R_RED, clamp(l, 0, 1), dx, dy, 0.22));
      }
    }
    flush(C_OUT, 0.72);
    for (let i = 0; i <= 56; i++) {
      const t = i / 56, x = cx - 24 + t * 48, y = topY + 5 + Math.sin(t * Math.PI) * 12.5;
      const bead = Math.sin(t * Math.PI * 10);
      setP(x, y - 1, bead > 0.2 ? R_GOLD[5] : R_GOLD[3]);
      setP(x, y, bead > 0 ? R_GOLD[4] : R_GOLD[2]);
      setP(x, y + 1, R_GOLD[1]);
    }
    for (const sx of [-26, 26]) {
      const bx = cx + sx, by = topY + 5;
      for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 80) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2 / 80));
        if (d2 < 24) setP(bx + dx, by + dy, pick(R_RED, clamp(0.45 + z * 0.45 - (dx / 5) * 0.2 - (dy / 5) * 0.2, 0, 1), dx, dy));
        else setP(bx + dx, by + dy, pick(R_GOLD, clamp(0.25 + 0.58 * z - 0.34 * (dx / 9) - 0.4 * (dy / 9), 0, 1), dx, dy));
      }
    }
    flush();
    for (let y = 18; y < 60; y++) {
      collarBuf.set(buf.subarray(y * DIM, y * DIM + DIM), (y - 18) * DIM);
    }
    buf.fill(0);
  })();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); bx0 = by0 = DIM; bx1 = by1 = 0;

    const cx = 74, topY = 33, botY = 136;
    const H = botY - topY;
    const rLen = R_RED.length - 1, gLen = R_GOLD.length - 1;

    // 1. Dark crimson inner cape lining peeking behind edges
    for (let dy = 0; dy <= H + 7; dy++) {
      const t = dy / H;
      const wind = Math.pow(t, 1.32) * (17 + Math.sin(ph - t * 2.4) * 12.5);
      const lx = cx - 25 - t * 18 + wind * 0.45;
      const rx = cx + 28 + t * 28 + wind * 0.85;
      const span = rx - lx || 1;
      const m1 = Math.min(1, t * 2);
      const y = topY + dy;
      const row = y * DIM;
      for (let x = Math.floor(lx); x <= Math.ceil(rx); x++) {
        const u = (x - lx) / span;
        const maxD = H - 2 + Math.sin(u * 9.424778 - ph + 0.8) * 5.2 * m1 + 4.8;
        if (dy > maxD) continue;
        tmp[row + x] = dy > maxD - 5
          ? R_GOLD[clamp(Math.round((0.25 + 0.1 * (1 - u)) * gLen), 0, gLen)]
          : (t > 0.72 || u < 0.08 || u > 0.92) ? R_IN[0] : R_IN[1];
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
    flush();

    // 2. Main billowing crimson velvet cape with sculpted folds & ornate gold brocade border
    for (let dy = 0; dy <= H + 4; dy++) {
      const t = dy / H;
      const wind = Math.pow(t, 1.25) * (18 + Math.sin(ph - t * 2.8) * 13.5);
      const lx = cx - 29 - Math.pow(t, 0.95) * 21.5 + wind * 0.35;
      const rx = cx + 28 + Math.pow(t, 0.9) * 30.5 + wind * 0.82;
      const span = rx - lx || 1;
      const hAmp1 = 7.2 * Math.pow(t, 1.1), hAmp2 = 2.4 * t;
      const phOff = ph * (0.4 + t * 0.6) + t * 1.4;
      const tSh = t < 0.14 ? (0.14 - t) * 1.5 : 0;
      const y = topY + dy;
      const row = y * DIM;
      for (let x = Math.floor(lx); x <= Math.ceil(rx); x++) {
        const u = (x - lx) / span;
        const maxDy = H - 5.2 + Math.sin(u * 7.85398 - ph) * hAmp1 + Math.sin(u * 14.13717 + ph) * hAmp2;
        if (dy > maxDy) continue;
        const fp = u * 10.0531 - phOff;
        const fold = Math.sin(fp), foldSlope = Math.cos(fp);
        const distHem = maxDy - dy;
        const onSide = u < 0.062 || u > 0.938;
        const bd = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.22;
        let col;
        if (distHem < 8.8 || (onSide && t > 0.12)) {
          let gl = 0.42 + fold * 0.34 - u * 0.16;
          if (distHem < 2.2 || distHem > 6.8) gl -= 0.18;
          else if (!onSide && Math.abs(((x * 0.32) % 4) - 2) + Math.abs(distHem - 4.4) < 1.35) gl += 0.2;
          col = R_GOLD[clamp(Math.round(clamp(gl, 0, 1) * gLen + bd * 0.8), 0, gLen)];
        } else {
          const nap = ((x + y) & 1) === 0 ? 0.025 : -0.02;
          let l = 0.42 - u * 0.24 - t * 0.12 + fold * 0.28 + foldSlope * 0.18 + nap - tSh;
          if (fold > 0.7 && u < 0.75) l += 0.12;
          col = R_RED[clamp(Math.round(clamp(l, 0, 1) * rLen + bd), 0, rLen)];
        }
        tmp[row + x] = col;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
    flush();

    // Stamp pre-rendered collar mantle, golden chain & jeweled clasps
    for (let ly = 0; ly < 42; ly++) {
      const dstRow = (ly + 18) * DIM, srcRow = ly * DIM;
      for (let x = 32; x < 118; x++) {
        const c = collarBuf[srcRow + x];
        if (c) buf[dstRow + x] = c;
      }
    }
    if (f >= 10 && f <= 20) {
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 >= 24 && d2 <= 62 && dx < 2 && dy < 2) buf[(topY + 5 + dy) * DIM + (cx - 26 + dx)] = R_GOLD[6];
      }
    }

    if (f >= 10 && f < 19) sparkle(cx - 28, topY + 2, [1, 3, 5, 7, 6, 4, 2, 1, 0][f - 10]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_hero_cape_red_hi;
},
function(){
const tool_red_potion_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.2) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_CORK = ["#361a0e", "#593019", "#824b27", "#ab6c3b", "#d1935a", "#edc088"].map(hex);
  const R_TWINE = ["#3d2616", "#694528", "#996c41", "#c79964", "#e8c48d"].map(hex);
  const R_GLASS = ["#384a66", "#5c7596", "#8ca6c7", "#bcd4ed", "#dfeeff", "#f5fbff", "#ffffff"].map(hex);
  const R_RED = ["#3b0518", "#69091f", "#9e0f27", "#cc1b2e", "#ed343e", "#ff6866", "#ffaaa3", "#ffe0dc"].map(hex);
  const C_OUT = hex("#221226");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
  }
  function flush(edge = C_OUT) {
    for (let y = 3; y < DIM - 3; y++) {
      const r = y * DIM;
      for (let x = 3; x < DIM - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function sparkle(cx, cy, r, tint) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? tint : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); tmp.fill(0);

    const bob = Math.round(Math.sin(ph) * 2.2);
    const cx = 82, cy = 99 + bob;
    const rad = 46.0;

    // 1. Porous natural cork stopper with beveled top crown
    for (let dy = -77; dy <= -49; dy++) {
      const t = (dy + 77) / 28;
      const hw = 18.2 - t * 2.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85));
        let l = 0.24 + 0.54 * z - 0.32 * u;
        if (dy < -71) l += 0.16;
        // Organic cork pitting pores
        const pore = noise(dx * 0.58 + 5, dy * 0.58 - 2);
        if (pore > 0.72 && dy > -73) l -= 0.34;
        else if (pore < 0.22 && dy > -73) l += 0.1;
        setP(cx + dx, cy + dy, pick(R_CORK, clamp(l, 0, 1), dx, dy, 0.26));
      }
    }
    flush();

    // 2. Flared glass neck & lip cylinder
    for (let dy = -59; dy <= -36; dy++) {
      const isLip = dy < -51;
      const hw = isLip ? 23.5 : 17.6;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        let l = isLip
          ? (dy <= -57 ? 0.85 : 0.45 - 0.32 * u + (Math.abs(u + 0.4) < 0.15 ? 0.35 : 0))
          : (0.48 - 0.28 * u + (u < -0.5 && u > -0.78 ? 0.44 : 0) + (Math.abs(u) < 0.18 ? 0.18 : 0));
        if (dy === -51) l -= 0.25;
        setP(cx + dx, cy + dy, pick(R_GLASS, clamp(l, 0, 1), dx, dy, 0.16));
      }
    }

    // 3. Spherical crystal-clear glass flask & vibrant sloshing ruby healing potion
    const sloshY = -9.2;
    const tilt = Math.sin(ph) * 0.14;
    for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > rad * rad) continue;
        const u = dx / rad, v = dy / rad;
        const d = Math.sqrt(d2) / rad;

        // Thick outer refracted glass wall
        if (d > 0.865) {
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          let l = 0.48 - 0.32 * u - 0.38 * v + z * 0.24;
          // Bright rim refraction catchlight along bottom curve
          if (v > 0.72 && Math.abs(u + 0.08) < 0.56) l = 0.76;
          if (d < 0.9 && u < -0.25 && v < -0.2) l = 0.96;
          setP(cx + dx, cy + dy, pick(R_GLASS, clamp(l, 0, 1), dx, dy, 0.14));
          continue;
        }

        const wave = Math.sin(u * 3.5 - ph * 2.0) * 2.8 + dx * tilt;
        const surf = sloshY + wave;

        if (dy < surf) {
          // Clear airy upper glass dome interior
          let l = 0.56 - 0.26 * u - 0.16 * v;
          if (u < -0.3 && v < -0.1) l += 0.24;
          if (u > 0.4) l -= 0.22;
          // Arched glossy white glass highlight on upper-left shoulder
          if (d > 0.56 && d < 0.78 && u < -0.28 && v < -0.14) l = 1.0;
          if (d > 0.68 && d < 0.78 && u > 0.38 && v < -0.2) l = 0.9;
          setP(cx + dx, cy + dy, pick(R_GLASS, clamp(l, 0, 1), dx, dy, 0.16));
        } else if (dy < surf + 5.8) {
          // Glowing warm meniscus ellipse surface
          let l = 0.76 - 0.22 * u;
          if (dy < surf + 2.2 && u < 0.2) l = 0.92;
          setP(cx + dx, cy + dy, pick(R_RED, clamp(l, 0, 1), dx, dy, 0.16));
        } else {
          // Rich glowing ruby-red healing elixir volume
          const depth = (dy - surf) / (rad - surf);
          const coreGlow = 1 - Math.hypot(u + 0.24, v - 0.14) * 1.12;
          let l = 0.42 + Math.max(0, coreGlow) * 0.48 - depth * 0.24 - u * 0.16;
          // Internal dark rim refraction shadow right inside glass edge
          if (d > 0.78 && (u > 0.2 || v > 0.4)) l -= 0.22;
          // Bright luminous caustic pool bouncing near bottom-left curve
          if (d > 0.66 && d < 0.8 && u < -0.18 && v > 0.32) l += 0.34;
          let col = pick(R_RED, clamp(l, 0, 1), dx, dy, 0.2);
          // Crisp curved white glass reflection streak cutting across liquid
          if (d > 0.63 && d < 0.77 && u < -0.44 && v > -0.12 && v < 0.36) col = C_WH;
          // Secondary crisp glint dot on right wall
          if (d > 0.72 && d < 0.79 && u > 0.56 && v > 0.1 && v < 0.28) col = R_GLASS[5];
          setP(cx + dx, cy + dy, col);
        }
      }
    }

    // Crisp rising spherical bubbles inside ruby elixir
    const bubbles = [
      { off: 0, dx: -13, r: 4.8 },
      { off: 14, dx: 11, r: 3.8 },
      { off: 26, dx: -2, r: 3.2 },
      { off: 38, dx: 17, r: 2.5 }
    ];
    for (const b of bubbles) {
      const t = ((f + b.off) % 48) / 48;
      const by = cy + 32 - t * 40;
      const bx = cx + b.dx + Math.sin(t * Math.PI * 2 + b.off) * 3.4;
      if (by > cy + sloshY + 3.5 && by < cy + 35) {
        const rr = b.r;
        for (let j = -Math.ceil(rr); j <= Math.ceil(rr); j++) {
          for (let i = -Math.ceil(rr); i <= Math.ceil(rr); i++) {
            const d2 = i * i + j * j;
            if (d2 > rr * rr) continue;
            const rim = Math.sqrt(d2) / rr;
            let col = rim > 0.68 ? R_RED[6] : R_RED[5];
            if (i < -rr * 0.15 && j < -rr * 0.15) col = C_WH;
            else if (i > rr * 0.25 && j > rr * 0.25) col = R_RED[3];
            setP(bx + i, by + j, col);
          }
        }
      }
    }
    flush();

    // 4. Braided hemp twine collar & dangling swaying rope ends
    for (let dx = -19; dx <= 19; dx++) {
      for (let dy = -48; dy <= -41; dy++) {
        const braid = Math.sin(dx * 0.65 + (dy & 1) * 1.4);
        let l = 0.52 - (dx / 19) * 0.3 + braid * 0.14;
        if (dy === -45) l -= 0.2;
        setP(cx + dx, cy + dy, pick(R_TWINE, clamp(l, 0, 1), dx, dy));
      }
    }
    // Twine knot & tails
    for (let j = -46; j <= -42; j++) for (let i = 18; i <= 23; i++) {
      setP(cx + i, cy + j, pick(R_TWINE, 0.55 - (i - 18) * 0.08 - (j + 44) * 0.08, i, j));
    }
    const tailSway = Math.sin(ph) * 2.4;
    for (let j = 0; j < 15; j++) {
      const sx = cx + 22 + (j > 6 ? 2.5 : 0) + tailSway * (j / 14);
      setP(sx, cy - 42 + j, pick(R_TWINE, 0.65 - (j % 3) * 0.14, sx, j));
      setP(sx + 1, cy - 42 + j, R_TWINE[1]);
      if (j < 11) {
        setP(cx + 26 + j * 1.35 + tailSway * 0.5, cy - 42 + j, R_TWINE[3]);
        setP(cx + 27 + j * 1.35 + tailSway * 0.5, cy - 42 + j, R_TWINE[1]);
      }
    }
    flush();

    // 5. Crisp rising healing sparkles around glass flask
    const sp1 = (f + 4) % 24;
    if (sp1 < 9) sparkle(cx - 20, cy - 3, [1, 2, 4, 6, 5, 4, 2, 1, 0][sp1], R_RED[5]);
    const sp2 = (f + 18) % 48;
    if (sp2 < 10) sparkle(cx + 29, cy - 34 - sp2 * 1.4, [1, 2, 4, 5, 4, 3, 2, 1, 1, 0][sp2], R_RED[5]);
    const sp3 = (f + 34) % 48;
    if (sp3 < 9) sparkle(cx - 33, cy - 29 - sp3 * 1.2, [1, 2, 4, 4, 3, 2, 1, 1, 0][sp3], R_RED[6]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_red_potion_hi;
},
function(){
const tool_blue_potion_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.16) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }

  const R_STOP = ["#332033", "#593d4f", "#8a6670", "#bd9996", "#e8d2cb", "#ffffff"].map(hex);
  const R_GOLD = ["#4a2c0c", "#825418", "#bd8628", "#edb947", "#ffea8a", "#fffad1"].map(hex);
  const R_GLASS = ["#324a73", "#5878a8", "#8cb0d9", "#c0dcf5", "#e6f5ff", "#ffffff"].map(hex);
  const R_BLUE = ["#071447", "#0c287d", "#134ab8", "#1d78e0", "#45b0fa", "#94e3ff", "#dcf9ff", "#ffffff"].map(hex);
  const C_OUT = hex("#14122b");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
  }
  function flush(edge = C_OUT) {
    for (let y = 3; y < DIM - 3; y++) {
      const r = y * DIM;
      for (let x = 3; x < DIM - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_BLUE[4] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); tmp.fill(0);

    const bob = Math.round(Math.sin(ph) * 2.2);
    const cx = 82, cy = 96 + bob;
    const D = 49.0;

    // 1. Ornate pointed diamond crystal stopper
    for (let dy = -77; dy <= -51; dy++) {
      const t = (dy + 77) / 26;
      const hw = t < 0.42 ? 3.5 + t * 33.5 : 17.6 - (t - 0.42) * 8.4;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / (hw || 1);
        let l = u < -0.22 ? 0.86 : u < 0.28 ? 0.56 : 0.22;
        if (Math.abs(u + 0.15) < 0.1) l = 0.96;
        setP(cx + dx, cy + dy, pick(R_STOP, clamp(l, 0, 1), dx, dy));
      }
    }
    flush();

    // 2. Flared glass neck & ornate gold ring collar
    for (let dy = -52; dy <= -36; dy++) {
      const hw = dy < -46 ? 20.0 : 15.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        if (dy >= -46 && dy <= -41) {
          let gl = 0.52 - 0.34 * u + (dy === -45 ? 0.18 : dy === -41 ? -0.18 : 0);
          setP(cx + dx, cy + dy, pick(R_GOLD, clamp(gl, 0, 1), dx, dy));
        } else {
          let l = 0.52 - 0.32 * u + (u < -0.35 && u > -0.68 ? 0.34 : 0);
          setP(cx + dx, cy + dy, pick(R_GLASS, clamp(l, 0, 1), dx, dy));
        }
      }
    }

    // 3. Faceted diamond-cut glass flask & glowing blue mana elixir
    const surfBase = -7.2;
    const tilt = Math.sin(ph + 0.4) * 0.14;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2.0);
    for (let dy = -D; dy <= D; dy++) {
      for (let dx = -D; dx <= D; dx++) {
        const m = Math.abs(dx) * 0.96 + Math.abs(dy) * 1.02;
        if (m > D || dy > 43) continue;
        const isWall = m > D - 6.4 || dy > 38.5;
        const u = dx / D;

        if (isWall) {
          let l = 0.42;
          if (dx < 0 && dy < 0) l = 0.88;
          else if (dx >= 0 && dy < 0) l = 0.62;
          else if (dx < 0 && dy >= 0) l = 0.58;
          else l = 0.24;
          if (Math.abs(m - D) < 2.6 && dx < 0 && dy < 0) l = 1.0;
          setP(cx + dx, cy + dy, pick(R_GLASS, clamp(l, 0, 1), dx, dy, 0.12));
          continue;
        }

        const wave = Math.sin(u * 4.2 + ph * 2.0) * 3.1 + dx * tilt;
        const surf = surfBase + wave;
        const isFacetLine = Math.abs(Math.abs(dx) - 21) < 1.4 || Math.abs(dx) < 1.1;

        if (dy < surf) {
          let l = dx < -10 ? 0.82 : dx > 15 ? 0.22 : dx > 4 ? 0.4 : 0.6;
          if (isFacetLine && dx < 0) l = 1.0;
          setP(cx + dx, cy + dy, pick(R_GLASS, clamp(l, 0, 1), dx, dy, 0.14));
        } else if (dy < surf + 5.6) {
          let l = 0.82 - 0.2 * u + pulse * 0.12;
          setP(cx + dx, cy + dy, pick(R_BLUE, clamp(l, 0, 1), dx, dy, 0.14));
        } else {
          // Prismatic glowing sapphire mana liquid with sharp cut bevel facets
          const core = 1 - Math.hypot(u + 0.15, (dy - 10) / 34) * 1.12 + pulse * 0.14;
          let l = 0.34 + Math.max(0, core) * 0.52 - u * 0.14 - Math.max(0, (dy - 24) / 28) * 0.22;
          if (dx > -29 && dx < -20 && dy < 12) l += 0.22;
          if (isFacetLine && dx < 2) l = dy > 27 ? 0.52 : 0.88;
          if (isFacetLine && dx > 10) l = 0.12;
          let col = pick(R_BLUE, clamp(l, 0, 1), dx, dy, 0.16);
          // Crisp diagonal white glass sheen cutting across upper-left diamond face
          if (dx >= -32 && dx <= -18 && Math.abs(dx + dy + 26) < 4.8) col = C_WH;
          setP(cx + dx, cy + dy, col);
        }
      }
    }

    // Floating tiny mana bubbles rising through potion
    const bubs = [
      { off: 0, dx: -8.5, r: 3.4 },
      { off: 16, dx: 9.5, r: 2.8 },
      { off: 32, dx: 1.5, r: 2.4 }
    ];
    for (const b of bubs) {
      const t = ((f + b.off) % 48) / 48;
      const by = cy + 31 - t * 35;
      const bx = cx + b.dx + Math.sin(t * Math.PI * 2) * 2.8;
      if (by > cy + surfBase + 4.5) {
        const rr = b.r;
        for (let j = -Math.ceil(rr); j <= Math.ceil(rr); j++) for (let i = -Math.ceil(rr); i <= Math.ceil(rr); i++) {
          if (i * i + j * j <= rr * rr) setP(bx + i, by + j, i < 0 && j < 0 ? C_WH : R_BLUE[5]);
        }
      }
    }
    flush();

    // 4. Mystical sparkles flickering around crystal corners & liquid
    const s1 = (f + 2) % 24;
    if (s1 < 9) sparkle(cx - 29, cy - 7, [1, 3, 5, 7, 5, 3, 2, 1, 0][s1]);
    const s2 = (f + 14) % 48;
    if (s2 < 9) sparkle(cx + 36, cy - 29, [1, 2, 4, 5, 4, 3, 2, 1, 0][s2]);
    const s3 = (f + 36) % 48;
    if (s3 < 9) sparkle(cx - 39, cy - 36, [1, 2, 4, 4, 3, 2, 1, 1, 0][s3]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_blue_potion_hi;
},
function(){
const tool_green_potion_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.2) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_CORK = ["#361c0f", "#5e331b", "#8a522a", "#b5763f", "#dba065", "#f2cb96"].map(hex);
  const R_TWINE = ["#402918", "#6e4b2d", "#a17548", "#cfa36e", "#edd09f"].map(hex);
  const R_GLASS = ["#344d4d", "#5c807c", "#8fb5ad", "#c2ded8", "#e8f7f3", "#ffffff"].map(hex);
  const R_GREEN = ["#092e1d", "#0f5432", "#178244", "#27b558", "#5ce078", "#a8f7b0", "#e3ffe4", "#ffffff"].map(hex);
  const R_LEAF = ["#143d1a", "#266e2a", "#45a638", "#7ed64d", "#c2f279", "#ebffb8"].map(hex);
  const C_OUT = hex("#141e18");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
  }
  function flush(edge = C_OUT) {
    for (let y = 3; y < DIM - 3; y++) {
      const r = y * DIM;
      for (let x = 3; x < DIM - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawLeaf(x0, y0, ang, len, wid) {
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;
    for (let i = 0; i <= len * 2; i++) {
      const t = i / (len * 2);
      const w = Math.sin(t * Math.PI) * wid;
      for (let s = -w; s <= w; s += 0.5) {
        let l = s < 0 ? 0.62 + t * 0.14 : 0.25 + (1 - t) * 0.08;
        if (Math.abs(s) < 0.85) l = 0.84;
        else if (Math.abs(Math.sin(t * 16 + Math.abs(s) * 0.45)) < 0.2) l -= 0.16;
        setP(x0 + ux * t * len + nx * s, y0 + uy * t * len + ny * s, pick(R_LEAF, clamp(l, 0, 1), x0 + t * len, y0 + s));
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_GREEN[5] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); tmp.fill(0);

    const bob = Math.round(Math.sin(ph) * 2.0);
    const cx = 78, baseY = 144 + bob;

    // 1. Slender porous cork stopper
    for (let dy = -121; dy <= -96; dy++) {
      const t = (dy + 121) / 25;
      const hw = 15.2 - t * 2.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85));
        let l = 0.28 + 0.52 * z - 0.3 * u;
        if (dy < -116) l += 0.16;
        const pore = noise(dx * 0.55 + 3, dy * 0.55);
        if (pore > 0.72 && dy > -117) l -= 0.3;
        setP(cx + dx, baseY + dy, pick(R_CORK, clamp(l, 0, 1), dx, dy, 0.24));
      }
    }
    flush();

    // 2. Tall slender pear/teardrop apothecary antidote flask
    const surfY = -42.5;
    const waveTilt = Math.sin(ph) * 0.1;
    function halfW(dy) {
      if (dy < -97) return 18.8;
      if (dy < -62) return 13.0;
      if (dy < -25) {
        const t = (dy + 62) / 37;
        return 13.0 + t * t * 25.0;
      }
      const t = (dy + 25) / 25;
      return 38.0 - Math.pow(t, 2.2) * 11.5;
    }

    for (let dy = -105; dy <= 0; dy++) {
      const hw = halfW(dy);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const isWall = Math.abs(dx) >= hw - 5.2 || dy <= -100 || dy >= -5.2;
        if (isWall) {
          let l = 0.48 - 0.32 * u;
          if (dy <= -100) l = 0.85;
          else if (u < -0.45) l = 0.88;
          else if (u > 0.55) l = 0.22;
          if (dy >= -5.2 && u < 0.25) l = 0.65;
          setP(cx + dx, baseY + dy, pick(R_GLASS, clamp(l, 0, 1), dx, dy, 0.14));
          continue;
        }
        const wave = Math.sin(u * 3.0 - ph * 2.0) * 2.5 + dx * waveTilt;
        const sY = surfY + wave;
        if (dy < sY) {
          let l = u < -0.35 ? 0.78 : u > 0.45 ? 0.22 : u > 0.15 ? 0.38 : 0.58;
          if (u < -0.46 && u > -0.78 && dy > -90 && dy < -47) l = 1.0;
          setP(cx + dx, baseY + dy, pick(R_GLASS, clamp(l, 0, 1), dx, dy, 0.14));
        } else if (dy < sY + 5.2) {
          setP(cx + dx, baseY + dy, pick(R_GREEN, clamp(0.84 - u * 0.18, 0, 1), dx, dy, 0.14));
        } else {
          // Luminous emerald green antidote elixir
          const core = 1 - Math.hypot(u + 0.2, (dy + 22) / 28) * 0.82;
          let l = 0.38 + Math.max(0, core) * 0.46 - Math.max(0, (dy + 12) / 14) * 0.28 - u * 0.14;
          if (u < -0.18 && dy > -14 && dy < -6) l += 0.24;
          let col = pick(R_GREEN, clamp(l, 0, 1), dx, dy, 0.18);
          // Crisp curved white reflection highlight on lower-left bulb glass
          if (u < -0.48 && u > -0.76 && dy > -36 && dy < -14) col = C_WH;
          setP(cx + dx, baseY + dy, col);
        }
      }
    }

    // Crisp pure bubbles rising from bottom bulb straight up into clear tall neck
    const bubs = [
      { off: 0, dx: -8.5, r: 4.2, maxH: 56 },
      { off: 14, dx: 7.5, r: 3.4, maxH: 64 },
      { off: 28, dx: -2.5, r: 3.6, maxH: 76 },
      { off: 38, dx: 11.5, r: 2.6, maxH: 46 }
    ];
    for (const b of bubs) {
      const t = ((f + b.off) % 48) / 48;
      const by = -9.5 - t * b.maxH;
      const bx = cx + b.dx + Math.sin(t * Math.PI * 2 + b.off) * 3.0;
      if (by < -45 && Math.abs(bx - cx) > 7.2) continue;
      const rr = b.r;
      for (let j = -Math.ceil(rr); j <= Math.ceil(rr); j++) for (let i = -Math.ceil(rr); i <= Math.ceil(rr); i++) {
        if (i * i + j * j <= rr * rr) {
          let col = by < surfY + 2 ? (i < 0 && j < 0 ? C_WH : R_GREEN[5]) : (i < 0 && j < 0 ? C_WH : R_GREEN[4]);
          setP(bx + i, baseY + by + j, col);
        }
      }
    }
    flush();

    // 3. Hemp twine wrap + pair of fresh veined sprouting emerald leaves
    for (let dx = -15; dx <= 15; dx++) {
      for (let dy = -78; dy <= -73; dy++) {
        const braid = Math.sin(dx * 0.7 + dy * 1.1);
        setP(cx + dx, baseY + dy, pick(R_TWINE, clamp(0.5 - (dx / 15) * 0.28 + braid * 0.14, 0, 1), dx, dy));
      }
    }
    flush();

    const sway = Math.sin(ph) * 0.14;
    drawLeaf(cx + 12, baseY - 75, -0.35 + sway, 32, 9.4);
    drawLeaf(cx + 12, baseY - 72, 0.44 + sway * 1.2, 23, 7.2);
    flush(hex("#182b18"));

    // 4. Clean emerald sparkles
    const sp1 = (f + 6) % 24;
    if (sp1 < 9) sparkle(cx - 22, baseY - 30, [1, 2, 4, 6, 5, 4, 2, 1, 0][sp1]);
    const sp2 = (f + 30) % 48;
    if (sp2 < 9) sparkle(cx + 25, baseY - 98, [1, 2, 4, 5, 4, 3, 2, 1, 0][sp2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_green_potion_hi;
},
function(){
const tool_gold_key_hi = (() => {
  const DIM = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const tmp = new Uint32Array(DIM * DIM);
  let bx0 = DIM, by0 = DIM, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.16) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + bayer(x, y) * d), 0, ramp.length - 1)];
  }

  const R_GOLD = ["#3d1e0a", "#693910", "#995a18", "#c78522", "#ebb438", "#fbd663", "#fff09e", "#ffffde"].map(hex);
  const R_RUBY = ["#4a0b1e", "#8f1930", "#d43344", "#ff7a7a", "#ffd4cf"].map(hex);
  const C_OUT = hex("#261510");
  const C_WH = hex("#ffffff");

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5) return;
    tmp[y * DIM + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge = C_OUT) {
    if (bx1 < bx0) return;
    const x0 = bx0 > 4 ? bx0 - 1 : 3;
    const x1 = bx1 < DIM - 5 ? bx1 + 1 : DIM - 4;
    const y0 = by0 > 4 ? by0 - 1 : 3;
    const y1 = by1 < DIM - 5 ? by1 + 1 : DIM - 4;
    for (let y = y0; y <= y1; y++) {
      const r = y * DIM;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - DIM] || tmp[i + DIM]) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * DIM + bx0, y * DIM + bx1 + 1);
    bx0 = by0 = DIM; bx1 = by1 = 0;
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const ix = Math.round(cx), iy = Math.round(cy);
    const put = (x, y, c) => {
      if (x > 4 && y > 4 && x < DIM - 5 && y < DIM - 5) buf[y * DIM + x] = c;
    };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(ix + dx, iy + dy, C_WH);
    for (let k = 2; k <= r; k++) {
      const c = k > r * 0.6 ? R_GOLD[5] : C_WH;
      put(ix - k, iy, c); put(ix + k, iy, c); put(ix, iy - k, c); put(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0); bx0 = by0 = DIM; bx1 = by1 = 0;

    const sway = Math.sin(ph) * 0.06;
    const bob = Math.round(Math.sin(ph * 2) * 2.6);
    const cx = 82, cy = 82 + bob;
    const ang = -0.785398 + sway;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = uy, ny = -ux;
    const sheenS = f < 30 ? -58 + (f / 30) * 136 : -220;

    // 1. Turned solid golden key shaft with beaded ornamental collars
    for (let s = -20; s <= 68; s += 0.68) {
      const isCollar = (s > -16 && s < -7.5) || (s > 21 && s < 27.5);
      const hw = isCollar ? 10.4 : s > 63 ? 5.0 : 6.4;
      for (let w = -hw; w <= hw; w += 0.68) {
        const u = w / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let l = 0.24 + 0.46 * z + 0.34 * u;
        if (isCollar) {
          l += 0.12;
          if (Math.abs(s + 11.7) < 1.2 || Math.abs(s - 24.2) < 1.0) l += 0.16;
        }
        const dS = Math.abs(s - sheenS);
        if (dS < 6.0) l += (1 - dS / 6.0) * 0.45;
        setP(cx + ux * s + nx * w, cy + uy * s + ny * w, pick(R_GOLD, clamp(l, 0, 1), s, w));
      }
    }

    // 2. Intricate stepped golden bit teeth projecting down-right near tip
    for (let s = 34; s <= 65.5; s += 0.68) {
      let depth = 0;
      if (s < 44) depth = 29.5;
      else if (s < 51) depth = 15.2;
      else if (s < 56) depth = 23.0;
      else depth = 31.2;

      for (let d = 3.5; d <= depth; d += 0.68) {
        const w = -d;
        let l = 0.68 - (d / 31.2) * 0.52 + (s > 53 ? 0.14 : 0);
        if (d > depth - 3.6) l -= 0.18;
        if (Math.abs(d - 10) < 1.4 && s > 36 && s < 63) l -= 0.16;
        const dS = Math.abs(s - sheenS);
        if (dS < 6.0) l += (1 - dS / 6.0) * 0.42;
        setP(cx + ux * s + nx * w, cy + uy * s + ny * w, pick(R_GOLD, clamp(l, 0, 1), s, w));
      }
    }

    // 3. Ornate hollow circular filigree bow handle with open cross windows & finials
    const bs = -43.0;
    const bR = 32.0, inR = 18.2;
    for (let ds = -39; ds <= 39; ds += 0.68) {
      for (let w = -39; w <= 39; w += 0.68) {
        const d2 = ds * ds + w * w;
        if (d2 > 1540) continue;
        const d = Math.sqrt(d2);
        const inRim = d <= bR && d >= inR;
        const fin1 = !inRim && d > bR && ((ds + bR) * (ds + bR) + w * w <= 52);
        const fin2 = !inRim && d > bR && (ds * ds + (w - bR) * (w - bR) <= 38.5);
        const fin3 = !inRim && d > bR && (ds * ds + (w + bR) * (w + bR) <= 38.5);
        const inCross = d < inR + 2.5 && (Math.abs(ds) < 3.4 || Math.abs(w) < 3.4);
        const centerHub = d <= 8.2;
        if (!inRim && !fin1 && !fin2 && !fin3 && !inCross && !centerHub) continue;

        let l = 0.44 + (w / bR) * 0.36 - (ds / bR) * 0.18;
        if (inRim) {
          const mid = (d - inR) / (bR - inR);
          l += Math.sin(mid * Math.PI) * 0.24;
          // Delicate filigree groove engraved along outer ring
          if (Math.abs(mid - 0.5) < 0.08) l -= 0.18;
        }
        if (fin1 || fin2 || fin3) l += 0.16;
        if (d > inR - 0.6 && d < inR + 3.4 && w < 0) l -= 0.2;
        const dS = Math.abs(bs + ds - sheenS);
        if (dS < 7.0) l += (1 - dS / 7.0) * 0.46;

        let col;
        if (d <= 4.4) {
          // Tiny faceted ruby cabochon accent set in bow center
          const rl = 0.48 + (w / 4.4) * 0.3 - (ds / 4.4) * 0.22;
          col = (ds < -1 && w > 1) ? C_WH : pick(R_RUBY, clamp(rl, 0, 1), ds, w, 0.14);
        } else {
          col = pick(R_GOLD, clamp(l, 0, 1), ds, w);
        }
        setP(cx + ux * (bs + ds) + nx * w, cy + uy * (bs + ds) + ny * w, col);
      }
    }
    flush();

    // 4. Crisp golden star sparkles blinking around bow, shaft, and bit teeth
    const s1 = (f + 4) % 24;
    if (s1 < 9) sparkle(cx + ux * -58 + nx * 19, cy + uy * -58 + ny * 19, [1, 3, 5, 7, 5, 3, 2, 1, 0][s1]);
    const s2 = (f + 16) % 48;
    if (s2 < 9) sparkle(cx + ux * 54 + nx * -24, cy + uy * 54 + ny * -24, [1, 3, 5, 7, 6, 4, 2, 1, 0][s2]);
    const s3 = (f + 36) % 48;
    if (s3 < 8) sparkle(cx + ux * 24 + nx * 12, cy + uy * 24 + ny * 12, [1, 2, 4, 5, 4, 2, 1, 0][s3]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_gold_key_hi;
}
]);
