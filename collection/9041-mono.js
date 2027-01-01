window.pixelBatch("9041-mono",[
function(){
const deco_potted_succulent_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N); // 0=clear, 1=black, 2=white
  const tmp = new Uint8Array(N * N);
  const msk = new Uint8Array(N * N);
  const potBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function polyFill(buf, pts, shadeFn, x0, y0, x1, y1) {
    const ya = Math.max(5, Math.floor(y0));
    const yb = Math.min(N - 6, Math.ceil(y1));
    const xa = Math.max(5, Math.floor(x0));
    const xb = Math.min(N - 6, Math.ceil(x1));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= y + 0.01) !== (by <= y + 0.01)) {
          xs.push(ax + (y + 0.01 - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const la = Math.max(xa, Math.ceil(xs[i]));
        const lb = Math.min(xb, Math.floor(xs[i + 1]));
        for (let x = la; x <= lb; x++) {
          const v = shadeFn(x, y);
          if (v) buf[y * N + x] = v;
        }
      }
    }
  }

  function commitWithOutline(dst, src, x0, y0, x1, y1, lw) {
    const xa = Math.max(5, x0 - lw - 1);
    const xb = Math.min(N - 6, x1 + lw + 1);
    const ya = Math.max(5, y0 - lw - 1);
    const yb = Math.min(N - 6, y1 + lw + 1);
    const r2 = lw * lw + 0.35;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          const row = ny * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && src[row + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.6) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function bakePot() {
    // Saucer base at bottom (y=127..143)
    const sauX0 = 33, sauX1 = 123;
    tmp.fill(0);
    for (let y = 127; y <= 143; y++) {
      const v = (y - 127) / 16;
      const half = 42 - v * 9 + (v < 0.25 ? v * 8 : 0);
      for (let x = Math.round(78 - half); x <= Math.round(78 + half); x++) {
        const u = (x - (78 - half)) / (half * 2);
        const lit = 0.85 - u * 0.72 - v * 0.25;
        let col = 2;
        if (v > 0.76 || u > 0.76) {
          col = bayer(x, y) < (0.85 - lit) ? 1 : 2;
        } else if (u < 0.16 && v > 0.15 && v < 0.65) {
          col = 2;
        } else if (v < 0.2) {
          col = u > 0.35 && ((x + y) % 3 === 0) ? 1 : 2;
        } else if (bayer(x, y) < clamp((0.68 - lit) * 0.88)) {
          col = 1;
        }
        tmp[y * N + x] = col;
      }
    }
    commitWithOutline(potBuf, tmp, sauX0 - 2, 125, sauX1 + 2, 145, 2);

    // Tapered terracotta pot body (y=96..132)
    tmp.fill(0);
    for (let y = 96; y <= 132; y++) {
      const v = (y - 96) / 36;
      const half = 36 - v * 7.5;
      for (let x = Math.round(78 - half); x <= Math.round(78 + half); x++) {
        const u = (x - (78 - half)) / (half * 2);
        // Upper lip cast shadow
        const lipShadow = v < 0.24 ? (0.24 - v) * 2.7 : 0;
        // Cylindrical clay shading
        let shade = clamp(0.08 + u * 0.62 + v * 0.14 + lipShadow);
        // Bright left vertical rim glint
        if (u > 0.08 && u < 0.20 && v > 0.22 && v < 0.88) shade = 0.0;
        // Subtle clay turning rings
        const ring = Math.sin(v * Math.PI * 5);
        if (ring > 0.85 && u > 0.28) shade += 0.18;
        // Engraving curve hatch on shadow side
        let isK = bayer(x, y) < shade * 0.92;
        if (u > 0.56 && (y % 4 === 0) && u > 0.64) isK = true;
        if (u > 0.72 && ((x + y) % 3 === 0)) isK = true;
        if (u > 0.86 && v > 0.12) isK = true;
        // Terracotta speckles
        if (!isK && u > 0.22 && hash(x >> 1, y >> 1) > 0.94) isK = true;
        // Crisp light top bounce above saucer
        if (v > 0.90 && u < 0.52) isK = false;
        tmp[y * N + x] = isK ? 1 : 2;
      }
    }
    commitWithOutline(potBuf, tmp, 38, 94, 118, 134, 3);

    // Thick rolled rim collar (y=75..98)
    tmp.fill(0);
    for (let y = 75; y <= 98; y++) {
      const v = (y - 75) / 23;
      const arch = Math.sin(v * Math.PI);
      const half = 43.5 - Math.abs(v - 0.35) * 4.2;
      for (let x = Math.round(78 - half); x <= Math.round(78 + half); x++) {
        const u = (x - (78 - half)) / (half * 2);
        const curveY = Math.round(3.5 * Math.sin(u * Math.PI));
        const yy = y + (v > 0.45 ? curveY : Math.round(curveY * 0.5));
        if (yy < 73 || yy > 103) continue;
        let shade = clamp(0.06 + u * 0.58 + (v > 0.62 ? 0.34 : 0) - (v < 0.24 ? 0.18 : 0));
        // Clean highlight band along left bevel
        if (v > 0.10 && v < 0.38 && u > 0.05 && u < 0.46) shade = 0.0;
        let isK = bayer(x, yy) < shade * 0.95;
        if (u > 0.64 && yy % 3 === 0) isK = true;
        if (u > 0.80 && arch > 0.2) isK = true;
        if (v > 0.84 && u > 0.25) isK = true;
        tmp[yy * N + x] = isK ? 1 : 2;
      }
    }
    commitWithOutline(potBuf, tmp, 30, 70, 126, 105, 3);

    // Dark soil mound peeking behind rim
    for (let y = 66; y <= 84; y++) {
      for (let x = 40; x <= 116; x++) {
        const dx = (x - 78) / 38;
        const dy = (y - 78) / 10;
        if (dx * dx + dy * dy <= 1.0) {
          const v = hash(x, y);
          potBuf[y * N + x] = v < 0.72 ? 1 : 2;
        }
      }
    }
    // Clean upper front bevel edge of rim over soil
    for (let x = 38; x <= 118; x++) {
      const u = (x - 38) / 80;
      const ey = Math.round(77 + Math.sin(u * Math.PI) * 3.8);
      line(potBuf, x, ey, x, ey + 1, 1, 0.7);
      if (u > 0.05 && u < 0.55) potBuf[(ey + 2) * N + x] = 2;
    }

    // Crisp white specular sheen highlight along upper-left bevel of rim
    line(potBuf, 44, 80, 68, 80, 2, 1.3);
    line(potBuf, 47, 83, 62, 83, 2, 0.9);
    // Small decorative terracotta stamp dent & hairline crack on front pot
    line(potBuf, 96, 106, 98, 113, 1, 0.6);
    line(potBuf, 98, 113, 95, 118, 1, 0.6);
  }

  // Draw one fleshy plump rosette leaf pointing outward at angle ang
  function drawLeaf(dst, cx, cy, ang, len, wid, tipDark, tintBias, glintPhase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const tx = cx + ca * len;
    const ty = cy + sa * len;
    // Build almond-shaped fleshy petal contour
    const pts = [];
    const segs = 12;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * wid * (0.85 + 0.25 * (1 - t));
      pts.push([cx + ca * len * t + nx * w, cy + sa * len * t + ny * w]);
    }
    for (let i = segs; i >= 0; i--) {
      const t = i / segs;
      const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * wid * (0.85 + 0.25 * (1 - t));
      pts.push([cx + ca * len * t - nx * w, cy + sa * len * t - ny * w]);
    }
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    const ix0 = Math.max(5, Math.floor(x0));
    const ix1 = Math.min(N - 6, Math.ceil(x1));
    const iy0 = Math.max(5, Math.floor(y0));
    const iy1 = Math.min(N - 6, Math.ceil(y1));

    // Clear entire tmp buffer cleanly so rotated leaf tips never leave stale pixels
    tmp.fill(0);

    polyFill(tmp, pts, (x, y) => {
      const rx = x - cx, ry = y - cy;
      const along = clamp((rx * ca + ry * sa) / len);
      const across = (rx * nx + ry * ny) / (wid || 1);
      // Light hits from top-left (-0.6, -0.8)
      const light = (-0.62 * ca - 0.78 * sa) * 0.25 + 0.65 - across * 0.22 * (sa >= 0 ? 1 : -1);
      // Darker fleshy base tucked into rosette heart
      let shade = clamp(tintBias + (1 - along) * 0.42 + (1 - light) * 0.24);
      // Dark rounded succulent leaf tip blush (classic red-tipped rosette look in 1-bit!)
      if (along > 0.78 && tipDark) {
        shade += (along - 0.78) * 2.4;
      }
      // Subtle center crease line along plump leaf belly
      if (Math.abs(across) < 0.08 && along > 0.12 && along < 0.72) {
        shade += 0.12;
      }
      // Crisp bright dew highlight ribbon sweeping softly near leaf margin
      if (along > 0.35 && along < 0.86 && Math.abs(across + 0.46) < 0.18) {
        shade = 0.0;
      }
      if (glintPhase > 0.5 && along > 0.55 && along < 0.90 && Math.abs(across - 0.15) < 0.25) {
        return 2;
      }
      // Woodcut hatching toward dark base for tactile engraving richness
      if (along < 0.32 && shade > 0.48 && ((x + y) % 3 === 0)) return 1;
      return bayer(x, y) < shade ? 1 : 2;
    }, ix0, iy0, ix1, iy1);

    // Highlight crisp pointed tip dot
    if (tipDark) {
      put(tmp, tx, ty, 1);
    }

    commitWithOutline(dst, tmp, ix0 - 1, iy0 - 1, ix1 + 1, iy1 + 1, 2);
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    put(dst, x - r - 2, y, 1);
    put(dst, x + r + 2, y, 1);
    put(dst, x, y - r - 2, 1);
    put(dst, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
    if (r >= 4) {
      put(dst, x - 1, y - 1, 2);
      put(dst, x + 1, y - 1, 2);
      put(dst, x - 1, y + 1, 2);
      put(dst, x + 1, y + 1, 2);
    }
  }

  function drawDew(dst, x, y, on) {
    const cx = Math.round(x), cy = Math.round(y);
    put(dst, cx, cy - 1, 1);
    put(dst, cx - 1, cy, 1);
    put(dst, cx + 1, cy, 1);
    put(dst, cx, cy + 1, 1);
    put(dst, cx, cy, on ? 2 : 1);
  }

  bakePot();

  // Pre-build leaf definitions in back-to-front rosette order
  const backLeaves = [
    { ang: -Math.PI * 0.88, len: 39, wid: 12.5, tip: true, bias: 0.28, sway: 1.0 },
    { ang: -Math.PI * 0.67, len: 41, wid: 13.5, tip: true, bias: 0.16, sway: 0.9 },
    { ang: -Math.PI * 0.49, len: 43, wid: 13.5, tip: true, bias: 0.10, sway: 0.8 },
    { ang: -Math.PI * 0.30, len: 41, wid: 13.0, tip: true, bias: 0.20, sway: 0.9 },
    { ang: -Math.PI * 0.12, len: 39, wid: 12.5, tip: true, bias: 0.34, sway: 1.0 }
  ];
  const midLeaves = [
    { ang: -Math.PI * 0.95, len: 44, wid: 12.0, tip: true, bias: 0.22, sway: 1.2 },
    { ang: -Math.PI * 0.77, len: 34, wid: 13.0, tip: true, bias: 0.10, sway: 0.9 },
    { ang: -Math.PI * 0.58, len: 33, wid: 13.0, tip: true, bias: 0.06, sway: 0.8 },
    { ang: -Math.PI * 0.38, len: 34, wid: 13.0, tip: true, bias: 0.12, sway: 0.9 },
    { ang: -Math.PI * 0.21, len: 36, wid: 12.0, tip: true, bias: 0.24, sway: 1.1 },
    { ang: -Math.PI * 0.03, len: 43, wid: 11.5, tip: true, bias: 0.32, sway: 1.2 }
  ];
  const frontLeaves = [
    { ang: Math.PI * 0.92, len: 37, wid: 10.5, tip: true, bias: 0.18, sway: 1.0 },
    { ang: Math.PI * 0.76, len: 29, wid: 11.5, tip: true, bias: 0.12, sway: 0.7 },
    { ang: Math.PI * 0.59, len: 25, wid: 11.5, tip: true, bias: 0.08, sway: 0.5 },
    { ang: Math.PI * 0.40, len: 25, wid: 11.5, tip: true, bias: 0.14, sway: 0.5 },
    { ang: Math.PI * 0.22, len: 29, wid: 11.5, tip: true, bias: 0.20, sway: 0.7 },
    { ang: Math.PI * 0.08, len: 37, wid: 10.5, tip: true, bias: 0.28, sway: 1.0 }
  ];
  const coreLeaves = [
    { ang: -Math.PI * 0.78, len: 20, wid: 9.0, tip: true, bias: 0.04, sway: 0.5 },
    { ang: -Math.PI * 0.50, len: 22, wid: 9.5, tip: true, bias: 0.02, sway: 0.4 },
    { ang: -Math.PI * 0.22, len: 20, wid: 9.0, tip: true, bias: 0.08, sway: 0.5 },
    { ang: Math.PI * 0.70, len: 14, wid: 8.5, tip: false, bias: 0.06, sway: 0.3 },
    { ang: Math.PI * 0.30, len: 14, wid: 8.5, tip: false, bias: 0.12, sway: 0.3 }
  ];

  // Clear tmp buffer safely once before drawing dynamic frames
  msk.fill(0);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const breeze = Math.sin(ph) * 0.045;
    const breathe = Math.sin(ph * 2) * 0.7;

    main.set(potBuf);

    // Draw back foliage directly into tmp foliage buffer first so front leaves hug cleanly
    const cx = 78 + Math.sin(ph) * 1.1;
    const cy = 66 + breathe;

    for (let i = 0; i < backLeaves.length; i++) {
      const L = backLeaves[i];
      const glint = Math.sin(ph - i * 0.9);
      drawLeaf(main, cx, cy, L.ang + breeze * L.sway, L.len, L.wid, L.tip, L.bias, glint);
    }
    for (let i = 0; i < midLeaves.length; i++) {
      const L = midLeaves[i];
      const glint = Math.sin(ph - i * 0.8 + 1.2);
      drawLeaf(main, cx, cy + 2, L.ang + breeze * L.sway * 1.15, L.len, L.wid, L.tip, L.bias, glint);
    }
    for (let i = 0; i < frontLeaves.length; i++) {
      const L = frontLeaves[i];
      const glint = Math.sin(ph - i * 0.7 + 2.4);
      drawLeaf(main, cx, cy + 4, L.ang + breeze * L.sway * 0.7, L.len, L.wid, L.tip, L.bias, glint);
    }
    for (let i = 0; i < coreLeaves.length; i++) {
      const L = coreLeaves[i];
      const glint = Math.sin(ph * 2 - i * 1.1);
      drawLeaf(main, cx, cy + 1, L.ang + breeze * L.sway * 0.6, L.len, L.wid, L.tip, L.bias, glint);
    }

    // Center bud nub
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 25 && d > 12) put(main, cx + dx, cy + 1 + dy, 1);
        else if (d <= 12) put(main, cx + dx, cy + 1 + dy, dy < 0 || dx < 0 ? 2 : 1);
      }
    }

    // Sparkling dew drops along left leaf edges
    drawDew(main, cx - 28 + breeze * 18, 43 + breathe, (f % 24) < 16);
    drawDew(main, cx + 22 + breeze * 16, 48 + breathe, ((f + 12) % 24) < 14);

    // Subtle animated sparkles floating around rosette rim
    const s1 = Math.max(0, Math.sin(ph));
    const s2 = Math.max(0, Math.sin(ph + Math.PI * 0.75));
    const s3 = Math.max(0, Math.sin(ph + Math.PI * 1.4));
    if (s1 > 0.25) drawSparkle(main, 33, 27 - Math.round(s1 * 3), Math.round(s1 * 6));
    if (s2 > 0.30) drawSparkle(main, 123, 33 - Math.round(s2 * 2), Math.round(s2 * 5));
    if (s3 > 0.35) drawSparkle(main, 52, 20, Math.round(s3 * 4));

    // Crisp horizontal highlight glints dancing on upper front rim
    const gx = 46 + Math.round((Math.sin(ph) * 0.5 + 0.5) * 28);
    line(main, gx, 80, gx + 7, 80, 2, 0.7);

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_potted_succulent_mono;
},
function(){
const deco_glass_vase_rose_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const vaseBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, x0, y0, x1, y1, lw) {
    const xa = Math.max(5, x0 - lw - 1);
    const xb = Math.min(N - 6, x1 + lw + 1);
    const ya = Math.max(5, y0 - lw - 1);
    const yb = Math.min(N - 6, y1 + lw + 1);
    const r2 = lw * lw + 0.35;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          const row = ny * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && src[row + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function polyFill(buf, pts, shadeFn, x0, y0, x1, y1) {
    const ya = Math.max(5, Math.floor(y0));
    const yb = Math.min(N - 6, Math.ceil(y1));
    const xa = Math.max(5, Math.floor(x0));
    const xb = Math.min(N - 6, Math.ceil(x1));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= y + 0.01) !== (by <= y + 0.01)) {
          xs.push(ax + (y + 0.01 - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const la = Math.max(xa, Math.ceil(xs[i]));
        const lb = Math.min(xb, Math.floor(xs[i + 1]));
        for (let x = la; x <= lb; x++) {
          const v = shadeFn(x, y);
          if (v) buf[y * N + x] = v;
        }
      }
    }
  }

  function vaseHalfWidth(y) {
    if (y < 74) return 0;
    if (y <= 82) return 15 - (y - 74) * 0.52;
    if (y <= 98) return 10.8 - Math.sin(((y - 82) / 16) * Math.PI) * 1.4;
    if (y <= 136) {
      const t = (y - 98) / 38;
      return 10.8 + Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92) * 16.5;
    }
    if (y <= 144) {
      const t = (y - 136) / 8;
      return 21.5 - t * 3.5;
    }
    return 0;
  }

  function bakeVase() {
    // Glass silhouette + interior reflections
    tmp.fill(0);
    for (let y = 74; y <= 144; y++) {
      const hw = vaseHalfWidth(y);
      const water = y >= 106;
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
        const u = (x - (78 - hw)) / (hw * 2);
        let col = 2;
        if (!water) {
          // Clear airy glass neck with dark rim refraction edges
          if (u < 0.08 || u > 0.92) col = 1;
          else if (u > 0.78 && bayer(x, y) < 0.42) col = 1;
          else if (u > 0.66 && y < 98 && (y % 4 === 0)) col = 1;
          else if (u < 0.28 && u > 0.14) col = 2;
          else if (bayer(x, y) < 0.05) col = 1;
        } else {
          // Water section: crisp engraving tone shift + refracted dark bottom glass
          const wv = (y - 106) / 38;
          let shade = 0.14 + u * 0.28 + wv * 0.22;
          if (u < 0.10 || u > 0.90) shade = 0.62;
          // Bright curved glass specular streak on left belly
          if (u > 0.16 && u < 0.27 && wv > 0.12 && wv < 0.78) shade = 0.0;
          // Secondary crisp right rim reflection
          if (u > 0.80 && u < 0.86 && wv > 0.20 && wv < 0.72) shade = 0.0;
          // Thick glass bottom base band
          if (y >= 134) {
            shade = y >= 140 ? 0.82 : 0.48 + u * 0.25;
            if (u > 0.18 && u < 0.44 && y >= 136 && y <= 139) shade = 0.0;
          }
          col = bayer(x, y) < shade ? 1 : 2;
          // Crisp horizontal curved refraction hatching in deeper water
          if (wv > 0.35 && wv < 0.82 && u > 0.60 && u < 0.82 && y % 3 === 0) col = 1;
        }
        tmp[y * N + x] = col;
      }
    }
    commitWithOutline(vaseBuf, tmp, 48, 72, 108, 146, 3);

    // Flared top glass lip ellipse (y=70..78)
    tmp.fill(0);
    for (let y = 70; y <= 78; y++) {
      for (let x = 60; x <= 96; x++) {
        const dx = (x - 78) / 17.5;
        const dy = (y - 74) / 4.2;
        const d = dx * dx + dy * dy;
        if (d <= 1.0 && d >= 0.45) tmp[y * N + x] = 2;
        else if (d < 0.45) tmp[y * N + x] = bayer(x, y) < 0.38 ? 1 : 2;
      }
    }
    commitWithOutline(vaseBuf, tmp, 58, 68, 98, 80, 2);

    // Inner glass bottom curved line
    for (let x = 60; x <= 96; x++) {
      const u = (x - 60) / 36;
      const by = Math.round(135 + Math.sin(u * Math.PI) * 3.0);
      put(vaseBuf, x, by, 1);
      put(vaseBuf, x, by + 1, u > 0.15 && u < 0.55 ? 2 : 1);
    }

    // Thick base rim highlight
    line(vaseBuf, 63, 140, 74, 142, 2, 0.7);
  }

  function drawRosePetal(dst, cx, cy, ang, rx, ry, shadeBase, highlightEdge) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pts = [];
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      // Gently ruffled top edge of each rose petal
      const ruffle = 1.0 + Math.sin(t * 3 + ang) * 0.08 + (Math.sin(t) > 0.3 ? 0.08 : 0);
      const lx = Math.cos(t) * rx * ruffle;
      const ly = Math.sin(t) * ry * ruffle;
      pts.push([cx + lx * ca - ly * sa, cy + lx * sa + ly * ca]);
    }
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    const ix0 = Math.max(5, Math.floor(x0));
    const ix1 = Math.min(N - 6, Math.ceil(x1));
    const iy0 = Math.max(5, Math.floor(y0));
    const iy1 = Math.min(N - 6, Math.ceil(y1));
    tmp.fill(0);
    polyFill(tmp, pts, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const lx = (dx * ca + dy * sa) / (rx || 1);
      const ly = (-dx * sa + dy * ca) / (ry || 1);
      const d = Math.hypot(lx, ly);
      let s = shadeBase + (1 - d) * 0.22 + ly * 0.20 + lx * 0.14;
      // Crisp bright highlight lip on upper-outer curve of rose petal
      if (highlightEdge && ly < -0.25 && d > 0.62) return 2;
      if (d > 0.78 && ly < 0 && highlightEdge) s -= 0.40;
      // Classic engraving curve hatching on velvety rose petals
      if (s > 0.56 && ((Math.round(lx * 7 + ly * 5)) & 1) === 0 && d < 0.75) return 1;
      return bayer(x, y) < clamp(s) ? 1 : 2;
    }, ix0, iy0, ix1, iy1);

    commitWithOutline(dst, tmp, ix0, iy0, ix1, iy1, 2);
  }

  function drawRoseLeaf(dst, x0, y0, x1, y1, wid) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const pts = [];
    const segs = 12;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const tooth = (i > 1 && i < segs && (i % 2 === 0)) ? 2.1 : 0;
      const w = Math.sin(Math.pow(t, 0.75) * Math.PI) * wid + tooth;
      pts.push([x0 + ux * len * t + nx * w, y0 + uy * len * t + ny * w]);
    }
    for (let i = segs; i >= 0; i--) {
      const t = i / segs;
      const tooth = (i > 1 && i < segs && (i % 2 === 0)) ? 2.1 : 0;
      const w = Math.sin(Math.pow(t, 0.75) * Math.PI) * wid + tooth;
      pts.push([x0 + ux * len * t - nx * w, y0 + uy * len * t - ny * w]);
    }
    let ax0 = N, ay0 = N, ax1 = 0, ay1 = 0;
    for (const p of pts) {
      if (p[0] < ax0) ax0 = p[0];
      if (p[0] > ax1) ax1 = p[0];
      if (p[1] < ay0) ay0 = p[1];
      if (p[1] > ay1) ay1 = p[1];
    }
    const ix0 = Math.max(5, Math.floor(ax0));
    const ix1 = Math.min(N - 6, Math.ceil(ax1));
    const iy0 = Math.max(5, Math.floor(ay0));
    const iy1 = Math.min(N - 6, Math.ceil(ay1));
    tmp.fill(0);
    polyFill(tmp, pts, (x, y) => {
      const rx = x - x0, ry = y - y0;
      const t = clamp((rx * ux + ry * uy) / len);
      const side = (rx * nx + ry * ny) / (wid || 1);
      if (Math.abs(side) < 0.14) return 2; // crisp center vein
      const shade = side > 0 ? 0.60 - t * 0.14 : 0.30 + t * 0.15;
      if (Math.abs(Math.sin(t * Math.PI * 5 - Math.abs(side) * 2.2)) > 0.90) return 1;
      return bayer(x, y) < shade ? 1 : 2;
    }, ix0, iy0, ix1, iy1);
    commitWithOutline(dst, tmp, ix0, iy0, ix1, iy1, 2);
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    put(dst, x - r - 2, y, 1);
    put(dst, x + r + 2, y, 1);
    put(dst, x, y - r - 2, 1);
    put(dst, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  bakeVase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.3;
    const bob = Math.sin(ph * 2) * 0.8;

    main.set(vaseBuf);

    // Draw stem inside clear glass (refracted horizontal jog below water at y=106!)
    const stemTopX = 78 + sway * 0.7;
    // Upper stem segment above rim (behind rim lip, visible from y=55..73)
    line(main, stemTopX, 55, 78 + sway * 0.25, 73, 1, 2.7);
    line(main, stemTopX - 1, 56, 77 + sway * 0.25, 72, 2, 0.7);
    // Stem inside air neck
    line(main, 78 + sway * 0.2, 76, 79, 105, 1, 2.2);
    // Refracted stem underwater
    line(main, 82, 107, 73, 134, 1, 2.4);
    line(main, 81, 109, 74, 130, 2, 0.6);

    // Animated water surface ellipse with shimmering horizontal ripple glint
    const wy = 106;
    const whw = vaseHalfWidth(wy) - 2;
    for (let y = wy - 3; y <= wy + 3; y++) {
      for (let x = Math.round(78 - whw); x <= Math.round(78 + whw); x++) {
        const dx = (x - 78) / whw;
        const dy = (y - wy) / 3.0;
        const d = dx * dx + dy * dy;
        if (d <= 1.0 && d >= 0.55) main[y * N + x] = 1;
        else if (d < 0.55) {
          const wave = Math.sin(x * 0.45 - ph * 2);
          main[y * N + x] = wave > -0.1 ? 2 : 1;
        }
      }
    }
    // Crisp dark stem piercing water surface
    line(main, 78, 102, 79, 108, 1, 2.0);

    // Tiny animated shimmer bar sliding across water surface
    const rShift = Math.round(Math.sin(ph) * 5);
    line(main, 70 + rShift, 108, 76 + rShift, 108, 2, 0.7);
    line(main, 72 - rShift, 113, 81 - rShift, 113, 2, 0.7);

    // Front glass specular vertical sheen
    const glintShift = Math.round(Math.sin(ph * 2) * 1.2);
    line(main, 63 + glintShift, 111, 61 + glintShift, 128, 2, 1.3);
    line(main, 65 + glintShift, 113, 64 + glintShift, 122, 2, 0.8);

    // Rose head anchor sways smoothly above vase neck
    const rx = 78 + sway;
    const ry = 37 + bob;

    // Two serrated flanking green leaves under rose collar
    drawRoseLeaf(main, rx - 5, ry + 21, rx - 28, ry + 27 + sway * 0.3, 8.2);
    drawRoseLeaf(main, rx + 5, ry + 21, rx + 27, ry + 25 - sway * 0.3, 8.2);
    // Pointed calyx sepals cradling rose bottom
    line(main, rx - 10, ry + 18, rx - 17, ry + 27, 1, 2.0);
    line(main, rx + 10, ry + 18, rx + 17, ry + 27, 1, 2.0);

    // Rose petals layered outer-to-inner for classic velvety 1-bit spiral
    drawRosePetal(main, rx - 14, ry + 3, -0.5, 13, 16, 0.44, true);
    drawRosePetal(main, rx + 14, ry + 3, 0.5, 13, 16, 0.52, true);
    drawRosePetal(main, rx - 7, ry - 11, -0.25, 15, 12, 0.34, true);
    drawRosePetal(main, rx + 8, ry - 10, 0.25, 14, 12, 0.42, true);
    drawRosePetal(main, rx, ry + 10, 0.0, 17, 12, 0.48, true);
    // Mid cup petals
    drawRosePetal(main, rx - 9, ry + 1, -0.6, 11, 12, 0.36, true);
    drawRosePetal(main, rx + 9, ry + 2, 0.6, 11, 11, 0.46, true);
    drawRosePetal(main, rx, ry - 6, 0.08, 12, 9, 0.28, true);
    // Inner tight velvet swirl
    drawRosePetal(main, rx - 2, ry + 1, -0.35, 8.5, 7.5, 0.42, true);
    drawRosePetal(main, rx + 1.5, ry - 1, 0.25, 6.0, 5.2, 0.24, true);
    // Crisp dark spiral center heart
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) put(main, rx + dx, ry - 1 + dy, 1);
      }
    }
    put(main, rx - 1, ry - 2, 2);

    // Subtle crisp thorn near top neck
    put(main, 75, 66, 1);
    put(main, 74, 65, 1);

    // Animated light sparkles dancing around glass belly & rose petals
    const sp1 = Math.max(0, Math.sin(ph));
    const sp2 = Math.max(0, Math.sin(ph + Math.PI * 0.66));
    const sp3 = Math.max(0, Math.sin(ph + Math.PI * 1.33));
    if (sp1 > 0.28) drawSparkle(main, 46, 31, Math.round(sp1 * 6));
    if (sp2 > 0.28) drawSparkle(main, 112, 108, Math.round(sp2 * 5));
    if (sp3 > 0.32) drawSparkle(main, 108, 43, Math.round(sp3 * 4));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_glass_vase_rose_mono;
},
function(){
const deco_candle_jar_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const jarBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, x0, y0, x1, y1, lw) {
    const xa = Math.max(5, x0 - lw - 1);
    const xb = Math.min(N - 6, x1 + lw + 1);
    const ya = Math.max(5, y0 - lw - 1);
    const yb = Math.min(N - 6, y1 + lw + 1);
    const r2 = lw * lw + 0.35;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          const row = ny * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && src[row + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function jarHalfWidth(y) {
    if (y < 66 || y > 141) return 0;
    if (y <= 78) {
      const t = (y - 66) / 12;
      return 34 + Math.sin(t * Math.PI * 0.5) * 14;
    }
    if (y <= 128) {
      const t = (y - 78) / 50;
      return 48 + Math.sin(t * Math.PI) * 5.2;
    }
    const t = (y - 128) / 13;
    return 48 - t * t * 14;
  }

  function bakeJar() {
    // Main round glass jar + warm creamy wax body
    tmp.fill(0);
    for (let y = 66; y <= 141; y++) {
      const hw = jarHalfWidth(y);
      const curveBase = Math.round(Math.max(0, y - 122) * 0.15);
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
        const u = (x - (78 - hw)) / (hw * 2);
        const v = (y - 66) / 75;
        // Creamy wax glows bright near top, softly shaded right & bottom through glass
        let shade = 0.04 + u * 0.34 + v * 0.24;
        // Thick right glass refraction band
        if (u > 0.80) shade += 0.30;
        if (u < 0.08) shade = 0.45;
        // Crisp bright white vertical glass reflection on left belly
        if (u > 0.13 && u < 0.23 && v > 0.18 && v < 0.80) shade = 0.0;
        // Secondary thinner reflection right edge
        if (u > 0.85 && u < 0.90 && v > 0.28 && v < 0.72) shade = 0.0;
        // Thick bottom glass foot band
        if (y >= 130 + curveBase) {
          shade = 0.55 + u * 0.32;
          if (u > 0.16 && u < 0.45 && y >= 132 && y <= 136) shade = 0.0;
        }
        let col = bayer(x, y) < clamp(shade) ? 1 : 2;
        if (u > 0.74 && u < 0.84 && y > 82 && y < 126 && y % 3 === 0) col = 1;
        tmp[y * N + x] = col;
      }
    }
    commitWithOutline(jarBuf, tmp, 22, 64, 134, 143, 3);

    // Top wide glass jar opening & melted wax pool ellipse
    tmp.fill(0);
    for (let y = 58; y <= 84; y++) {
      for (let x = 35; x <= 121; x++) {
        const dx = (x - 78) / 41;
        const dy = (y - 71) / 11.5;
        const d = dx * dx + dy * dy;
        if (d <= 1.0 && d >= 0.80) tmp[y * N + x] = 2; // thick glass rim edge
        else if (d < 0.80) {
          // Creamy melted wax surface radiating bright white outward from flame center
          const wd = Math.hypot((x - 78) / 36, (y - 72) / 9.5);
          tmp[y * N + x] = wd < 0.52 ? 2 : (bayer(x, y) < (wd - 0.52) * 0.55 ? 1 : 2);
        }
      }
    }
    commitWithOutline(jarBuf, tmp, 33, 56, 123, 86, 2);

    // Inner glass rim contour line
    for (let x = 41; x <= 115; x++) {
      const dx = (x - 78) / 37;
      if (Math.abs(dx) <= 1) {
        const ys = Math.round(71 + Math.sqrt(1 - dx * dx) * 9.5);
        put(jarBuf, x, ys, 1);
      }
    }

    // Front minimalist paper label with neat double ink border & leaf emblem
    const lx0 = 51, lx1 = 105, ly0 = 96, ly1 = 123;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        if (x === lx0 || x === lx1 || y === ly0 || y === ly1) jarBuf[y * N + x] = 1;
        else if (x === lx0 + 2 || x === lx1 - 2 || y === ly0 + 2 || y === ly1 - 2) {
          jarBuf[y * N + x] = (x + y) % 2 === 0 ? 1 : 2;
        } else {
          jarBuf[y * N + x] = 2;
        }
      }
    }
    // Cast subtle right shadow behind paper label
    line(jarBuf, lx1 + 1, ly0 + 2, lx1 + 1, ly1 + 1, 1, 0.5);
    line(jarBuf, lx0 + 2, ly1 + 1, lx1 + 1, ly1 + 1, 1, 0.5);
    // Tiny minimal botanical sprig icon centered on label
    line(jarBuf, 78, 102, 78, 117, 1, 0.6);
    line(jarBuf, 78, 108, 72, 104, 1, 0.8);
    line(jarBuf, 78, 108, 84, 104, 1, 0.8);
    line(jarBuf, 78, 113, 73, 110, 1, 0.6);
    line(jarBuf, 78, 113, 83, 110, 1, 0.6);
    // Clean minimal accent rules flanking emblem
    line(jarBuf, 59, 109, 67, 109, 1, 0.4);
    line(jarBuf, 89, 109, 97, 109, 1, 0.4);

    // Subtle glass thickness horizontal bottom highlight
    line(jarBuf, 44, 134, 62, 136, 2, 0.8);
  }

  function drawFlame(dst, cx, cyBase, lean, stretch) {
    const h = 34 * stretch;
    const wBase = 10.5;
    const ix0 = Math.floor(cx - 18), ix1 = Math.ceil(cx + 18);
    const iy0 = Math.max(8, Math.floor(cyBase - h - 4)), iy1 = Math.ceil(cyBase + 4);
    for (let y = iy0 - 1; y <= iy1 + 1; y++) {
      tmp.fill(0, y * N + Math.max(0, ix0 - 1), y * N + Math.min(N, ix1 + 2));
    }
    for (let y = iy0; y <= iy1; y++) {
      const t = (cyBase - y) / h; // 0=base, 1=tip
      if (t < 0 || t > 1) continue;
      // Graceful teardrop profile tapering to a curved flickering tip
      const half = wBase * Math.sin(Math.pow(t, 0.62) * Math.PI) * (1 - t * 0.25);
      const centerX = cx + lean * Math.pow(t, 1.55) * 8.5;
      for (let x = Math.round(centerX - half); x <= Math.round(centerX + half); x++) {
        const dx = Math.abs(x - centerX) / (half || 1);
        // Pure crisp white flame core surrounded by light stipple glow ring
        let col = 2;
        if (dx > 0.72 && t < 0.55 && bayer(x, y) < 0.42) col = 1;
        else if (t < 0.14 && dx < 0.45) col = 1; // dark base around wick
        tmp[y * N + x] = col;
      }
    }
    commitWithOutline(dst, tmp, ix0, iy0, ix1, iy1, 2);

    // Dark braided wick anchored in melted wax pool
    line(dst, 78, cyBase + 4, 78 + lean * 0.8, cyBase - 5, 1, 1.4);
  }

  function drawHaloRing(dst, cx, cy, rx, ry, phase, density) {
    const steps = Math.max(24, Math.round(Math.max(rx, ry) * 4.5));
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      // Open broken delicate stipple arc so the aura feels warm and airy
      if (Math.sin(ang * 5 + phase) < -0.15) continue;
      if (ang > Math.PI * 0.18 && ang < Math.PI * 0.82) continue; // keep clear above jar rim
      const x = Math.round(cx + Math.cos(ang) * rx);
      const y = Math.round(cy + Math.sin(ang) * ry);
      if (density > 0.55) {
        put(dst, x, y, 1);
        if ((i & 3) === 0) put(dst, x + 1, y, 2);
      } else if ((i & 1) === 0) {
        put(dst, x, y, 1);
      }
    }
  }

  function drawSpark(dst, cx, cy, r) {
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 1);
      put(dst, x, y + i, 1);
    }
    if (r >= 3) {
      for (let i = -r + 1; i <= r - 1; i++) {
        put(dst, x + i, y, 2);
        put(dst, x, y + i, 2);
      }
      put(dst, x - r - 1, y, 1);
      put(dst, x + r + 1, y, 1);
      put(dst, x, y - r - 1, 1);
      put(dst, x, y + r + 1, 1);
    }
  }

  bakeJar();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;

    main.set(jarBuf);

    // Expanding warm concentric dashed aura rings around candle flame
    const rPulse1 = (f / 48) % 1;
    const rPulse2 = ((f + 24) / 48) % 1;
    drawHaloRing(main, 78, 49, 19 + rPulse1 * 21, 19 + rPulse1 * 18, ph, 1 - rPulse1);
    drawHaloRing(main, 78, 49, 19 + rPulse2 * 21, 19 + rPulse2 * 18, -ph, 1 - rPulse2);

    // Shimmering melted wax glow glint oscillating softly on rim
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    if (glow > 0.35) {
      line(main, 52, 74, 52 + Math.round(glow * 12), 74, 2, 0.9);
      line(main, 94 - Math.round(glow * 8), 74, 102, 74, 2, 0.8);
    }

    // Gentle candle flame dance
    const lean = Math.sin(ph) * 0.65 + Math.sin(ph * 3) * 0.25;
    const stretch = 0.92 + Math.sin(ph * 2) * 0.10 + Math.cos(ph * 3) * 0.04;
    drawFlame(main, 78, 69, lean, stretch);

    // Floating warm spark flecks ascending gently above flame
    const e1t = (f / 48) % 1;
    const e2t = ((f + 22) / 48) % 1;
    const e1y = 32 - e1t * 16;
    const e2y = 36 - e2t * 18;
    if (e1t < 0.78) drawSpark(main, 62 + Math.sin(e1t * Math.PI * 3) * 5, e1y, e1t < 0.45 ? 3 : 2);
    if (e2t < 0.78) drawSpark(main, 96 - Math.sin(e2t * Math.PI * 3) * 4, e2y, e2t < 0.45 ? 2 : 1);

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_candle_jar_mono;
},
function(){
const mat_wood_log_bundle_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const bundleBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, x0, y0, x1, y1, lw) {
    const xa = Math.max(5, x0 - lw - 1);
    const xb = Math.min(N - 6, x1 + lw + 1);
    const ya = Math.max(5, y0 - lw - 1);
    const yb = Math.min(N - 6, y1 + lw + 1);
    const r2 = lw * lw + 0.35;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          const row = ny * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && src[row + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Draw an angled cylindrical log from front cut face (fx,fy) back-right by (dx,dy)
  function drawLog(dst, fx, fy, dx, dy, rx, ry, seed) {
    const steps = Math.ceil(Math.hypot(dx, dy) * 1.3);
    const minX = Math.floor(Math.min(fx, fx + dx) - rx - 4);
    const maxX = Math.ceil(Math.max(fx, fx + dx) + rx + 4);
    const minY = Math.floor(Math.min(fy, fy + dy) - ry - 4);
    const maxY = Math.ceil(Math.max(fy, fy + dy) + ry + 4);
    tmp.fill(0);

    // Bark body sweep from back to front
    for (let s = steps; s >= 0; s--) {
      const t = s / steps;
      const cx = fx + dx * t;
      const cy = fy + dy * t;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const ux = (x - cx) / rx;
          const uy = (y - cy) / ry;
          if (ux * ux + uy * uy <= 1.0) {
            // Cylindrical bark lighting: bright crest upper-left, dark underside
            const ridge = Math.sin(uy * 11.0 + t * 5.2 + seed) * 0.5 + 0.5;
            const coarse = hash(Math.floor(x / 3 + t * 2), Math.floor(y / 2)) > 0.72 ? 0.14 : 0;
            let shade = clamp(0.28 + uy * 0.54 + ux * 0.18 + (ridge > 0.72 ? 0.25 : -0.05) + coarse);
            if (uy < -0.58 && t < 0.85) shade -= 0.18;
            if (uy > 0.45) shade += 0.26;
            const col = bayer(x, y) < clamp(shade) ? 1 : 2;
            tmp[y * N + x] = col;
          }
        }
      }
    }
    commitWithOutline(dst, tmp, minX, minY, maxX, maxY, 3);

    // Bold front cut end face showing crisp concentric wood rings
    tmp.fill(0);
    for (let y = Math.floor(fy - ry); y <= Math.ceil(fy + ry); y++) {
      for (let x = Math.floor(fx - rx); x <= Math.ceil(fx + rx); x++) {
        const ux = (x - fx) / rx;
        const uy = (y - fy) / ry;
        const r = Math.hypot(ux, uy);
        if (r <= 1.0) {
          if (r > 0.86) {
            // Dark rough bark rim around cut face
            tmp[y * N + x] = hash(x, y) > 0.28 ? 1 : 2;
          } else {
            // Bright creamy sunlit end-grain disc with crisp hand-wobbled growth rings
            const wob = Math.sin(Math.atan2(uy, ux) * 3 + seed) * 0.04;
            const rr = r + wob;
            const isRing = (Math.abs((rr * 5.2) - Math.round(rr * 5.2)) < 0.14) && r > 0.09;
            // Subtle radial drying crack lines
            const ang = Math.atan2(uy, ux);
            const isCrack = Math.abs(ang - (0.6 + seed * 0.4)) < 0.06 && r > 0.08 && r < 0.72;
            if (isRing || isCrack || r < 0.09) tmp[y * N + x] = 1;
            else tmp[y * N + x] = bayer(x, y) < (r * 0.18) ? 1 : 2;
          }
        }
      }
    }
    commitWithOutline(dst, tmp, Math.floor(fx - rx - 2), Math.floor(fy - ry - 2), Math.ceil(fx + rx + 2), Math.ceil(fy + ry + 2), 2);
  }

  function bakeBundle() {
    // Draw back-right bottom log first, then left bottom log, then top log
    drawLog(bundleBuf, 78, 108, 44, -21, 21, 22, 1.3);
    drawLog(bundleBuf, 44, 102, 46, -21, 21, 22, 2.7);
    drawLog(bundleBuf, 59, 68, 47, -21, 21, 22, 4.1);

    // Subtle deep shadow tuck beneath top log between base logs
    for (let y = 84; y <= 98; y++) {
      for (let x = 52; x <= 78; x++) {
        if (bundleBuf[y * N + x] && Math.hypot((x - 63) / 14, (y - 90) / 7) < 0.9) {
          if (bayer(x, y) < 0.55) bundleBuf[y * N + x] = 1;
        }
      }
    }

    // Thick twisted hemp rope hugging snugly around the entire mid-bundle waist
    const ropePts = [
      [58, 43], [79, 39], [91, 47], [97, 61], [98, 79],
      [94, 98], [84, 114], [70, 121]
    ];
    tmp.fill(0);
    for (let rIdx = 0; rIdx < 2; rIdx++) {
      const off = rIdx * 7;
      for (let i = 0; i < ropePts.length - 1; i++) {
        const ax = ropePts[i][0] + off, ay = ropePts[i][1] + rIdx * 2;
        const bx = ropePts[i + 1][0] + off, by = ropePts[i + 1][1] + rIdx * 2;
        const steps = 20;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = ax + (bx - ax) * t;
          const cy = ay + (by - ay) * t;
          // Braided white-and-black diagonal twist along hemp rope
          const braid = ((s + rIdx * 3) % 4 < 2) ? 2 : 1;
          for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
              if (dx * dx + dy * dy <= 7.5) {
                put(tmp, cx + dx, cy + dy, (dx + dy < 0 ? 2 : braid));
              }
            }
          }
        }
      }
    }
    commitWithOutline(bundleBuf, tmp, 52, 34, 126, 126, 2);

    // Big tied hemp knot nestled cleanly on top crest
    tmp.fill(0);
    for (let y = 30; y <= 46; y++) {
      for (let x = 66; x <= 90; x++) {
        const dx = (x - 78) / 11;
        const dy = (y - 38) / 7;
        if (dx * dx + dy * dy <= 1.0) {
          const twist = Math.sin(dx * 5 + dy * 4);
          tmp[y * N + x] = twist > -0.15 ? 2 : 1;
        }
      }
    }
    commitWithOutline(bundleBuf, tmp, 62, 26, 94, 50, 2);
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  bakeBundle();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.5;

    main.set(bundleBuf);

    // Animated loose twisted hemp rope tails gently swaying from the knot
    const t1x = 80, t1y = 43;
    const t1ex = 74 + sway, t1ey = 64;
    const t2ex = 90 + sway * 0.85, t2ey = 61;

    tmp.fill(0);
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const x1 = t1x + (t1ex - t1x) * t + Math.sin(t * Math.PI) * (sway * 0.35);
      const y1 = t1y + (t1ey - t1y) * t;
      const x2 = t1x + 4 + (t2ex - t1x - 4) * t + Math.sin(t * Math.PI) * (sway * 0.3);
      const y2 = t1y + (t2ey - t1y) * t;
      const c = (s % 4 < 2) ? 2 : 1;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) {
            put(tmp, x1 + dx, y1 + dy, dx < 0 ? 2 : c);
            put(tmp, x2 + dx, y2 + dy, dx < 0 ? 2 : c);
          }
        }
      }
    }
    commitWithOutline(main, tmp, 66, 39, 102, 70, 2);

    // Clean bright woodcut sheen sparkles glinting off bright cut log ends
    const s1 = Math.max(0, Math.sin(ph));
    const s2 = Math.max(0, Math.sin(ph + Math.PI * 0.7));
    const s3 = Math.max(0, Math.sin(ph + Math.PI * 1.4));
    if (s1 > 0.32) drawSparkle(main, 51, 59, Math.round(s1 * 6));
    if (s2 > 0.34) drawSparkle(main, 37, 94, Math.round(s2 * 5));
    if (s3 > 0.36) drawSparkle(main, 72, 101, Math.round(s3 * 4));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_wood_log_bundle_mono;
},
function(){
const mat_stone_brick_stack_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const stackBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function polyFill(buf, pts, shadeFn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    const ya = Math.max(5, Math.floor(y0));
    const yb = Math.min(N - 6, Math.ceil(y1));
    const xa = Math.max(5, Math.floor(x0));
    const xb = Math.min(N - 6, Math.ceil(x1));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= y + 0.01) !== (by <= y + 0.01)) {
          xs.push(ax + (y + 0.01 - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const la = Math.max(xa, Math.ceil(xs[i]));
        const lb = Math.min(xb, Math.floor(xs[i + 1]));
        for (let x = la; x <= lb; x++) {
          const v = shadeFn(x, y);
          if (v) buf[y * N + x] = v;
        }
      }
    }
  }

  function commitWithOutline(dst, src, x0, y0, x1, y1, lw) {
    const xa = Math.max(5, x0 - lw - 1);
    const xb = Math.min(N - 6, x1 + lw + 1);
    const ya = Math.max(5, y0 - lw - 1);
    const yb = Math.min(N - 6, y1 + lw + 1);
    const r2 = lw * lw + 0.35;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          const row = ny * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && src[row + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Dressed 3/4 ashlar stone block with crisp chiseled bevels & distinct 3-plane 1-bit tones
  function drawStoneBlock(dst, x, y, w, h, dx, dy, seed) {
    const top = [[x, y], [x + dx, y - dy], [x + w + dx, y - dy], [x + w, y]];
    const front = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const side = [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]];

    tmp.fill(0);

    // Top face: bright snowy cut stone with subtle chisel pockmarks
    polyFill(tmp, top, (px, py) => {
      const n = hash(px >> 1, py >> 1);
      if (n > 0.94 && px > x + 4 && px < x + w + dx - 4) return 1;
      return bayer(px, py) < 0.08 ? 1 : 2;
    });

    // Front face: balanced cool stippled mid-tone stone
    polyFill(tmp, front, (px, py) => {
      const u = (px - x) / w;
      const v = (py - y) / h;
      let shade = 0.22 + v * 0.14 + u * 0.08;
      // Subtle chiseled border bevel lighting
      if (v < 0.08) shade = 0.0;
      if (u < 0.05) shade = 0.0;
      if (v > 0.88) shade += 0.25;
      if (u > 0.90) shade += 0.14;
      const n = hash(px >> 1, py >> 1);
      if (n > 0.92 && v > 0.15 && v < 0.85) shade += 0.35;
      return bayer(px, py) < clamp(shade) ? 1 : 2;
    });

    // Right side face: deeper cross-hatched stone shade
    polyFill(tmp, side, (px, py) => {
      const u = (px - (x + w)) / (dx || 1);
      const v = (py - (y - u * dy)) / h;
      let shade = 0.50 + u * 0.16 + v * 0.18;
      if (hash(px >> 1, py >> 1) > 0.90) shade += 0.20;
      const cross = ((px + py) % 4 === 0) || (u > 0.5 && (px - py) % 4 === 0);
      if (cross && shade > 0.54) return 1;
      return bayer(px, py) < clamp(shade) ? 1 : 2;
    });

    commitWithOutline(dst, tmp, x - 3, y - dy - 3, x + w + dx + 3, y + h + 3, 3);

    // Crisp interior facet dividing lines with sharp bright bevel highlight edges
    line(dst, x + 2, y + 1, x + w - 2, y + 1, 1, 0.8);
    line(dst, x + 2, y + 3, x + w - 2, y + 3, 2, 0.8);
    line(dst, x + w, y + 1, x + w, y + h - 1, 1, 0.9);
    line(dst, x + w - 2, y + 3, x + w - 2, y + h - 3, 2, 0.7);
    line(dst, x + w, y, x + w + dx, y - dy, 1, 0.8);

    // Subtle hairline stone fracture notches unique per block
    if (seed === 1) {
      line(dst, x + 12, y + 11, x + 18, y + 16, 1, 0.5);
      line(dst, x + 18, y + 16, x + 16, y + 22, 1, 0.5);
      line(dst, x + 13, y + 10, x + 19, y + 15, 2, 0.4);
    } else if (seed === 2) {
      line(dst, x + 36, y + 28, x + 41, y + 23, 1, 0.5);
      line(dst, x + 41, y + 23, x + 46, y + 25, 1, 0.5);
    } else {
      line(dst, x + 16, y + 6, x + 21, y + 12, 1, 0.5);
      line(dst, x + 21, y + 12, x + 20, y + 18, 1, 0.5);
      // Small corner chip notch
      put(dst, x + 1, y + 1, 1);
      put(dst, x + 42, y - 5, 1);
    }
  }

  function bakeStack() {
    // Grounded contact shadow bar on stone base bottom
    drawStoneBlock(stackBuf, 19, 89, 53, 35, 17, 13, 1);
    drawStoneBlock(stackBuf, 73, 89, 53, 35, 17, 13, 2);
    // Cast dark shadow band from top block onto top faces of bottom pair
    for (let y = 76; y <= 88; y++) {
      for (let x = 44; x <= 118; x++) {
        if (stackBuf[y * N + x] && y > 78 && x > 50 && x < 114) {
          if (bayer(x, y) < 0.72) stackBuf[y * N + x] = 1;
        }
      }
    }
    drawStoneBlock(stackBuf, 44, 48, 53, 35, 17, 13, 3);
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    put(dst, x - r - 2, y, 1);
    put(dst, x + r + 2, y, 1);
    put(dst, x, y - r - 2, 1);
    put(dst, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  bakeStack();

  // Sheen stripe helpers along each block's chiseled top-front ridge
  function sheen(dst, x0, y0, len, phase) {
    if (phase < 0 || phase > 1) return;
    const s = Math.round(phase * (len + 12)) - 6;
    const a = Math.max(0, s);
    const b = Math.min(len, s + 10);
    if (b <= a) return;
    for (let i = a; i <= b; i++) {
      const px = x0 + i;
      put(dst, px, y0 - 1, 2);
      put(dst, px, y0, 2);
      put(dst, px, y0 + 1, 2);
      put(dst, px, y0 + 2, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(stackBuf);

    // Sleek traveling chamfer sheen across blocks in staggered cadence
    sheen(main, 46, 51, 48, (f - 2) / 14);
    sheen(main, 21, 92, 48, (f - 18) / 14);
    sheen(main, 75, 92, 48, (f - 30) / 14);

    // Diagonal crisp white sheen ribbon sweeping softly across top block face
    const band = (f - 4) * 3.8 - 14;
    for (let y = 37; y <= 46; y++) {
      for (let x = 47; x <= 110; x++) {
        const dx = x - (46 + band + (46 - y) * 1.1);
        if (dx >= 0 && dx <= 5 && stackBuf[y * N + x] === 1) {
          // Invert dark chiseled specks cleanly only along sweep glint
          if (y > 37 && y < 46) main[y * N + x] = 2;
        }
      }
    }

    // Corner sparkles twinkling cleanly
    const s1 = Math.max(0, Math.sin(ph));
    const s2 = Math.max(0, Math.sin(ph + Math.PI * 0.72));
    const s3 = Math.max(0, Math.sin(ph + Math.PI * 1.44));
    if (s1 > 0.25) drawSparkle(main, 46, 47, Math.round(s1 * 6));
    if (s2 > 0.28) drawSparkle(main, 125, 89, Math.round(s2 * 5));
    if (s3 > 0.30) drawSparkle(main, 22, 89, Math.round(s3 * 5));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_stone_brick_stack_mono;
},
function(){
const mat_iron_ingot_bar_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const barBuf = new Uint8Array(N * N);
  const faceMask = new Uint8Array(N * N); // 1=top, 2=leftSlope, 3=frontEnd

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function polyFill(buf, pts, shadeFn, maskId) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    const ya = Math.max(5, Math.floor(y0));
    const yb = Math.min(N - 6, Math.ceil(y1));
    const xa = Math.max(5, Math.floor(x0));
    const xb = Math.min(N - 6, Math.ceil(x1));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= y + 0.01) !== (by <= y + 0.01)) {
          xs.push(ax + (y + 0.01 - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const la = Math.max(xa, Math.ceil(xs[i]));
        const lb = Math.min(xb, Math.floor(xs[i + 1]));
        for (let x = la; x <= lb; x++) {
          const v = shadeFn(x, y);
          if (v) {
            buf[y * N + x] = v;
            if (maskId) faceMask[y * N + x] = maskId;
          }
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function bakeIngot() {
    // Diagonal cast trapezoidal iron bar angled lower-left to upper-right
    // Top flat cast face
    const TFL = [37, 81];
    const TFR = [57, 94];
    const TBR = [120, 50];
    const TBL = [99, 37];
    // Flared base footprint
    const BFL = [16, 102];
    const BFR = [47, 121];
    const BBR = [139, 59];

    // Left visible trapezoidal wall (actually front-left bevel facing viewer)
    const frontLeft = [TFL, TFR, BFR, BFL];
    // Right long visible sloping wall
    const frontRight = [TFR, TBR, BBR, BFR];
    const topFace = [TBL, TBR, TFR, TFL];

    tmp.fill(0);

    // Top face: cool cast steel (light-mid Bayer sheen)
    polyFill(tmp, topFace, (x, y) => {
      const t = clamp(((x - 37) * 0.72 + (81 - y) * 0.56) / 72);
      const shade = 0.22 + (1 - t) * 0.14 + Math.sin(t * Math.PI * 2) * 0.04;
      return bayer(x, y) < shade ? 1 : 2;
    }, 1);

    // Front-left bevel face: crisp bright-lit steel plane
    polyFill(tmp, frontLeft, (x, y) => {
      const v = clamp((y - 81) / 36);
      const u = clamp((x - 16) / 40);
      let shade = 0.34 + v * 0.22 + u * 0.12;
      if ((y + x) % 5 === 0 && v > 0.35) shade += 0.25;
      return bayer(x, y) < clamp(shade) ? 1 : 2;
    }, 2);

    // Right long sloping wall: deep engraved iron steel shadow
    polyFill(tmp, frontRight, (x, y) => {
      const u = clamp((x - 47) / 92);
      const v = clamp((y - (94 - u * 44)) / 27);
      let shade = 0.56 + v * 0.18 + u * 0.08;
      if ((x + y) % 3 === 0) shade += 0.16;
      if (v > 0.45 && (x - y) % 4 === 0) return 1;
      return bayer(x, y) < clamp(shade) ? 1 : 2;
    }, 3);

    commitWithOutline(barBuf, tmp, 3);

    // Crisp recessed blacksmith forge stamp diamond/rectangle on top face
    const stamp = [[68, 66], [85, 54], [93, 59], [76, 71]];
    polyFill(barBuf, stamp, (x, y) => bayer(x, y) < 0.62 ? 1 : 2, 0);
    line(barBuf, 68, 66, 85, 54, 1, 0.9);
    line(barBuf, 68, 66, 76, 71, 1, 0.9);
    line(barBuf, 76, 71, 93, 59, 2, 0.8);
    line(barBuf, 85, 54, 93, 59, 2, 0.8);
    // Tiny hammer glyph dot inside forge stamp
    line(barBuf, 77, 63, 83, 59, 2, 0.6);

    // Crisp metallic white ridge highlights along upper cast chamfers
    line(barBuf, TBL[0] + 1, TBL[1] + 2, TFL[0] + 2, TFL[1], 2, 1.3);
    line(barBuf, TFL[0] + 1, TFL[1] + 1, TFR[0] - 1, TFR[1] + 1, 2, 1.4);
    line(barBuf, TFR[0] + 1, TFR[1], TBR[0] - 2, TBR[1] + 1, 2, 1.3);
    // Dark razor edge separations directly under white ridges
    line(barBuf, TFL[0], TFL[1] - 1, TFR[0], TFR[1] - 1, 1, 0.8);
    line(barBuf, TFR[0], TFR[1] + 2, BFR[0], BFR[1] - 1, 1, 1.1);
    line(barBuf, TFR[0] + 1, TFR[1] - 1, TBR[0], TBR[1] - 1, 1, 0.8);
    // Reflected light bounce hugging lower-left bottom edge
    line(barBuf, 20, 102, 44, 117, 2, 0.8);
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    put(dst, x - r - 2, y, 1);
    put(dst, x + r + 2, y, 1);
    put(dst, x, y - r - 2, 1);
    put(dst, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  bakeIngot();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    main.set(barBuf);

    // Smooth metallic white sheen ribbon sweeping across ingot top & right slope
    const sweep = (f / 36) * 165 - 24;
    for (let y = 37; y <= 122; y++) {
      for (let x = 18; x <= 138; x++) {
        const i = y * N + x;
        const fm = faceMask[i];
        if (!fm) continue;
        const proj = x + (y - 70) * 0.52;
        const dist = proj - sweep;
        if (fm === 1 && ((dist >= 0 && dist <= 9) || (dist >= 13 && dist <= 15))) {
          main[i] = 2;
        } else if (fm === 2 && dist >= -2 && dist <= 7) {
          main[i] = 2;
        } else if (fm === 3 && dist >= -5 && dist <= 3) {
          main[i] = dist >= -2 && dist <= 1 ? 2 : (bayer(x, y) < 0.25 ? 1 : 2);
        }
      }
    }

    // Crisp forged corner diamond glints
    const s1 = Math.max(0, Math.sin(ph));
    const s2 = Math.max(0, Math.sin(ph + Math.PI * 0.85));
    const s3 = Math.max(0, Math.sin(ph + Math.PI * 1.45));
    if (s1 > 0.26) drawSparkle(main, 57, 94, Math.round(s1 * 6));
    if (s2 > 0.30) drawSparkle(main, 118, 50, Math.round(s2 * 5));
    if (s3 > 0.34) drawSparkle(main, 99, 37, Math.round(s3 * 4));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_iron_ingot_bar_mono;
},
function(){
const mat_copper_ingot_bar_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const barBuf = new Uint8Array(N * N);
  const faceMask = new Uint8Array(N * N); // 1=top, 2=leftSlope, 3=frontEnd

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function polyFill(buf, pts, shadeFn, maskId) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    const ya = Math.max(5, Math.floor(y0));
    const yb = Math.min(N - 6, Math.ceil(y1));
    const xa = Math.max(5, Math.floor(x0));
    const xb = Math.min(N - 6, Math.ceil(x1));
    for (let y = ya; y <= yb; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[j][0], ay = pts[j][1];
        const bx = pts[i][0], by = pts[i][1];
        if ((ay <= y + 0.01) !== (by <= y + 0.01)) {
          xs.push(ax + (y + 0.01 - ay) * (bx - ax) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const la = Math.max(xa, Math.ceil(xs[i]));
        const lb = Math.min(xb, Math.floor(xs[i + 1]));
        for (let x = la; x <= lb; x++) {
          const v = shadeFn(x, y);
          if (v) {
            buf[y * N + x] = v;
            if (maskId) faceMask[y * N + x] = maskId;
          }
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function bakeCopper() {
    // Diagonal copper bar tilted opposite way (upper-left to lower-right)
    const TBL = [55, 37];
    const TBR = [119, 82];
    const TFR = [99, 96];
    const TFL = [34, 51];

    const BBL = [17, 62]; // back-left base visible? Actually left long side drops to bottom-left
    const BFL = [18, 72];
    const BFR = [108, 121];
    const BBR = [138, 102];

    const topFace = [TBL, TBR, TFR, TFL];
    const leftSlope = [TFL, TFR, BFR, BFL];
    const rightEnd = [TFR, TBR, BBR, BFR];

    tmp.fill(0);

    // Top face: gleaming warm copper (bright snowy white with light lustrous stipple)
    polyFill(tmp, topFace, (x, y) => {
      const u = clamp(((x - 34) * 0.72 + (y - 51) * 0.45) / 70);
      const shade = 0.08 + u * 0.14;
      // Fine parallel horizontal luster texture lines
      if (shade > 0.14 && ((x - y) % 6 === 0) && bayer(x, y) < 0.25) return 1;
      return bayer(x, y) < shade ? 1 : 2;
    }, 1);

    // Broad front-left sloping copper wall: rich warm engraving hatching
    polyFill(tmp, leftSlope, (x, y) => {
      const u = clamp((x - 18) / 90);
      const v = clamp((y - (51 + u * 45)) / 24);
      let shade = 0.40 + u * 0.16 + v * 0.16;
      if (u < 0.35 && v < 0.35) shade = 0.12;
      if ((x - y) % 4 === 0 && v > 0.28) shade += 0.18;
      return bayer(x, y) < clamp(shade) ? 1 : 2;
    }, 2);

    // Right end trapezoidal face: bold dark burnished copper shadow
    polyFill(tmp, rightEnd, (x, y) => {
      const u = clamp((x - 99) / 39);
      const v = clamp((y - (82 + (1 - u) * 14)) / 25);
      let shade = 0.68 + v * 0.16 + u * 0.10;
      if ((x + y) % 3 === 0 || (x - y) % 4 === 0) shade += 0.12;
      return bayer(x, y) < clamp(shade) ? 1 : 2;
    }, 3);

    // Tiny far-left base flare bevel corner
    polyFill(tmp, [TFL, BFL, [18, 63], BBL], () => 2, 0);

    commitWithOutline(barBuf, tmp, 3);

    // Signature twin parallel stamped foundry grooves across top copper face
    line(barBuf, 52, 47, 68, 57, 1, 2.0);
    line(barBuf, 55, 46, 70, 55, 2, 0.8);
    line(barBuf, 64, 41, 80, 51, 1, 2.0);
    line(barBuf, 67, 40, 82, 49, 2, 0.8);

    // Razor-sharp gleaming chamfer edge highlights separating all three facets
    line(barBuf, TFL[0] + 1, TFL[1] + 1, TFR[0] - 1, TFR[1] + 1, 2, 1.5);
    line(barBuf, TFR[0] + 1, TFR[1] + 1, BFR[0] - 1, BFR[1] - 1, 2, 0.9);
    line(barBuf, TFR[0] + 1, TFR[1], TBR[0] - 2, TBR[1] + 1, 2, 1.2);
    line(barBuf, TFL[0], TFL[1] - 1, TFR[0], TFR[1] - 1, 1, 0.9);
    line(barBuf, TFR[0] + 1, TFR[1] + 2, BFR[0], BFR[1] - 1, 1, 1.1);
    line(barBuf, TFR[0] + 1, TFR[1] - 1, TBR[0], TBR[1] - 1, 1, 0.8);

    // Crisp rim reflection along lower-right corner base
    line(barBuf, 111, 118, 134, 103, 2, 0.7);
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    put(dst, x - r - 2, y, 1);
    put(dst, x + r + 2, y, 1);
    put(dst, x, y - r - 2, 1);
    put(dst, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  bakeCopper();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    main.set(barBuf);

    // Opposite sweeping bright copper glint wave across side & top planes
    const sweep = 148 - (f / 36) * 168;
    for (let y = 36; y <= 122; y++) {
      for (let x = 16; x <= 139; x++) {
        const i = y * N + x;
        const fm = faceMask[i];
        if (!fm) continue;
        const proj = x - (y - 70) * 0.48;
        const d = proj - sweep;
        if (fm === 2 && ((d >= 0 && d <= 8) || (d >= 12 && d <= 14))) {
          main[i] = 2;
        } else if (fm === 1 && d >= -2 && d <= 6) {
          main[i] = 2;
        } else if (fm === 3 && d >= -3 && d <= 3) {
          main[i] = d >= -1 && d <= 1 ? 2 : 1;
        }
      }
    }

    // Gleaming copper corner spark bursts
    const s1 = Math.max(0, Math.sin(ph));
    const s2 = Math.max(0, Math.sin(ph + Math.PI * 0.68));
    const s3 = Math.max(0, Math.sin(ph + Math.PI * 1.38));
    if (s1 > 0.24) drawSparkle(main, 35, 51, Math.round(s1 * 6));
    if (s2 > 0.28) drawSparkle(main, 99, 95, Math.round(s2 * 6));
    if (s3 > 0.34) drawSparkle(main, 118, 82, Math.round(s3 * 4));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_copper_ingot_bar_mono;
},
function(){
const mat_cotton_boll_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const stemBuf = new Uint8Array(N * N);
  const puffFrames = [];

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, x0, y0, x1, y1, lw) {
    const xa = Math.max(5, x0 - lw - 1);
    const xb = Math.min(N - 6, x1 + lw + 1);
    const ya = Math.max(5, y0 - lw - 1);
    const yb = Math.min(N - 6, y1 + lw + 1);
    const r2 = lw * lw + 0.35;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  // Paint a soft billowy cotton puff directly into an aggregate cloud layer
  function paintLobe(buf, cx, cy, rx, ry, bottomDark, drawCrease) {
    const ix0 = Math.max(6, Math.floor(cx - rx - 3));
    const ix1 = Math.min(N - 7, Math.ceil(cx + rx + 3));
    const iy0 = Math.max(6, Math.floor(cy - ry - 3));
    const iy1 = Math.min(N - 7, Math.ceil(cy + ry + 3));
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const ang = Math.atan2(dy, dx);
        const fluff = 1.0 + Math.sin(ang * 5) * 0.04 + Math.cos(ang * 3) * 0.025;
        const r = Math.hypot(dx, dy) / fluff;
        if (r <= 1.0) {
          let shade = 0.0;
          const under = dy * 0.72 + dx * 0.30;
          if (under > 0.38 && r > 0.42) {
            shade = (under - 0.38) * bottomDark + (r - 0.42) * 0.14;
          }
          if (dy < -0.10 && dx < 0.25) shade = 0.0;
          let col = bayer(x, y) < clamp(shade) ? 1 : 2;
          // Crisp delicate single-pixel crease only along lower-inner contour of front puffs!
          if (drawCrease && r > 0.90 && dy > 0.15) col = 1;
          buf[y * N + x] = col;
        }
      }
    }
  }

  function drawBract(dst, bx, by, tx, ty, wid, curveBias) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const ix0 = Math.max(6, Math.floor(Math.min(bx, tx) - wid - 9));
    const ix1 = Math.min(N - 7, Math.ceil(Math.max(bx, tx) + wid + 9));
    const iy0 = Math.max(6, Math.floor(Math.min(by, ty) - wid - 9));
    const iy1 = Math.min(N - 7, Math.ceil(Math.max(by, ty) + wid + 9));
    tmp.fill(0);
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const rx = x - bx, ry = y - by;
        const t = (rx * ux + ry * uy) / len;
        if (t < 0 || t > 1) continue;
        const curve = Math.sin(t * Math.PI) * curveBias;
        const side = (rx * nx + ry * ny) - curve;
        const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * wid;
        if (Math.abs(side) <= w) {
          let shade = 0.68 - (1 - t) * 0.14 + (side > 0 ? 0.14 : -0.10);
          if (Math.abs(side) < 1.3 && t < 0.78) {
            tmp[y * N + x] = 2; // crisp dried husk ridge vein
          } else {
            if ((x + y) % 3 === 0 && shade > 0.56) tmp[y * N + x] = 1;
            else tmp[y * N + x] = bayer(x, y) < clamp(shade) ? 1 : 2;
          }
        }
      }
    }
    commitWithOutline(dst, tmp, ix0, iy0, ix1, iy1, 2);
  }

  function bakeStaticStemAndPoses() {
    // 1. Woody curved twig stem below calyx
    tmp.fill(0);
    for (let s = 0; s <= 38; s++) {
      const t = s / 38;
      const cx = 78 + Math.sin(t * Math.PI * 1.1) * 4.8;
      const cy = 104 + t * 36;
      const rad = 5.4 - t * 0.8;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (dx * dx + dy * dy <= rad * rad) {
            const c = dx < -1 ? 2 : (bayer(Math.round(cx + dx), Math.round(cy + dy)) < 0.72 ? 1 : 2);
            put(tmp, cx + dx, cy + dy, c);
          }
        }
      }
    }
    commitWithOutline(stemBuf, tmp, 66, 98, 92, 146, 2);
    line(stemBuf, 78, 114, 79, 122, 2, 0.5);
    line(stemBuf, 81, 127, 80, 134, 2, 0.5);

    // 2. Pre-bake 5 smooth sway positions of the snowy cotton cloud + crisp dried sepal husks!
    const swayPos = [-2.0, -1.0, 0.0, 1.0, 2.0];
    for (let p = 0; p < swayPos.length; p++) {
      const sway = swayPos[p];
      const bob = Math.abs(sway) * -0.45;
      const buf = new Uint8Array(stemBuf);

      // Back dried bracts behind white cloud
      drawBract(buf, 78, 107, 36, 80 + bob * 0.3, 8.8, -6);
      drawBract(buf, 78, 107, 120, 81 + bob * 0.3, 8.8, 6);

      // Unified snowy cotton boll silhouette (single crisp bold outline wrapping all lobes!)
      tmp.fill(0);
      paintLobe(tmp, 52 + sway * 0.85, 67 + bob, 26, 24, 0.42, false);
      paintLobe(tmp, 104 + sway * 0.85, 69 + bob, 26, 24, 0.50, false);
      paintLobe(tmp, 78 + sway, 46 + bob, 28, 25, 0.32, false);
      paintLobe(tmp, 63 + sway * 0.9, 80 + bob * 0.6, 20, 17, 0.44, false);
      paintLobe(tmp, 95 + sway * 0.9, 82 + bob * 0.6, 20, 17, 0.52, false);
      paintLobe(tmp, 78 + sway, 66 + bob * 0.8, 22, 20, 0.34, false);
      commitWithOutline(buf, tmp, 20, 16, 136, 106, 3);

      // Gentle hand-engraved interior puff crease arcs separating snowy cotton clusters!
      for (let i = 0; i <= 16; i++) {
        const a = 0.25 + (i / 16) * 2.1;
        put(buf, 78 + sway + Math.cos(a) * 19, 64 + bob + Math.sin(a) * 15, (i % 5 !== 0) ? 1 : 2);
      }
      for (let i = 0; i <= 12; i++) {
        const a = -0.5 + (i / 12) * 1.4;
        put(buf, 54 + sway * 0.85 + Math.cos(a) * 17, 67 + bob + Math.sin(a) * 16, (i % 4 !== 0) ? 1 : 2);
      }
      for (let i = 0; i <= 12; i++) {
        const a = 1.7 + (i / 12) * 1.4;
        put(buf, 102 + sway * 0.85 + Math.cos(a) * 17, 69 + bob + Math.sin(a) * 16, (i % 4 !== 0) ? 1 : 2);
      }
      line(buf, 68 + sway, 33 + bob, 71 + sway, 39 + bob, 1, 0.5);
      line(buf, 89 + sway, 40 + bob, 92 + sway, 46 + bob, 1, 0.5);

      // Foreground curled dark dried brown calyx bracts hugging bottom of snowy puffs
      drawBract(buf, 78, 109, 49, 86, 9.6, 6);
      drawBract(buf, 78, 109, 107, 86, 9.6, -6);
      drawBract(buf, 78, 111, 77, 88, 8.6, 1.5);

      puffFrames.push(buf);
    }
  }

  function drawWisp(dst, x, y, r) {
    const cx = Math.round(x), cy = Math.round(y);
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= r * r) put(dst, cx + dx, cy + dy, 2);
        else if (d <= (r + 1.2) * (r + 1.2)) put(dst, cx + dx, cy + dy, 1);
      }
    }
  }

  bakeStaticStemAndPoses();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const poseIdx = Math.max(0, Math.min(4, Math.round(Math.sin(ph) * 2 + 2)));
    main.set(puffFrames[poseIdx]);

    // Delicate floating cotton fluff wisps drifting gently upward in breeze
    const w1t = (f / 48) % 1;
    const w2t = ((f + 24) / 48) % 1;
    drawWisp(main, 29 + Math.sin(w1t * Math.PI * 2) * 5, 56 - w1t * 34, w1t < 0.72 ? 3 : 2);
    drawWisp(main, 126 - Math.sin(w2t * Math.PI * 2) * 5, 62 - w2t * 34, w2t < 0.72 ? 2 : 1);

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_cotton_boll_mono;
},
function(){
const mat_leather_roll_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const rollBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, lw) {
    const r2 = lw * lw + 0.35;
    for (let y = 5; y <= N - 6; y++) {
      for (let x = 5; x <= N - 6; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function bakeRoll() {
    // Diagonal rolled tanned leather hide from upper-left (47, 56) to lower-right (105, 92)
    const ax = 46, ay = 55;
    const dx = 61, dy = 38;
    const rx = 27, ry = 28;
    const steps = 90;

    tmp.fill(0);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = ax + dx * t;
      const cy = ay + dy * t;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const ux = (x - cx) / rx;
          const uy = (y - cy) / ry;
          if (ux * ux + uy * uy <= 1.0) {
            // Cylindrical tanned leather shading
            const normal = uy * 0.72 - ux * 0.42;
            let shade = clamp(0.24 + normal * 0.56);
            // Glossy bright leather crest streak along upper surface
            if (normal > -0.62 && normal < -0.34) shade = 0.0;
            // Subtle natural hide grain pores
            if (hash(x >> 1, y >> 1) > 0.90 && shade > 0.1) shade += 0.18;
            // Dark engraving cross-hatch along bottom shadow curve
            if (normal > 0.35 && ((x + y) % 3 === 0)) shade += 0.20;
            put(tmp, x, y, bayer(x, y) < clamp(shade) ? 1 : 2);
          }
        }
      }
    }
    commitWithOutline(rollBuf, tmp, 3);

    // Subtle curled leather outer edge flap along top-left roll end
    line(rollBuf, 28, 72, 46, 84, 1, 1.3);

    // Gorgeous crisp tight spiral cross-section on open front-right face
    const ex = ax + dx, ey = ay + dy;
    tmp.fill(0);
    for (let y = Math.floor(ey - ry); y <= Math.ceil(ey + ry); y++) {
      for (let x = Math.floor(ex - rx); x <= Math.ceil(ex + rx); x++) {
        const ux = (x - ex) / rx;
        const uy = (y - ey) / ry;
        const r = Math.hypot(ux, uy);
        if (r <= 1.0) {
          const ang = Math.atan2(uy, ux);
          // Continuous spiral curve of rolled leather thickness!
          const sp = ((r * 3.8) + ang / (Math.PI * 2)) % 1;
          const isEdge = (sp < 0.23) || r > 0.90 || r < 0.12;
          if (isEdge) {
            tmp[y * N + x] = 1;
          } else {
            // Crisp creamy pale leather cross-section band between dark spiral turns
            const sTone = r < 0.28 ? 0.55 : 0.18 + r * 0.12;
            tmp[y * N + x] = bayer(x, y) < sTone ? 1 : 2;
          }
        }
      }
    }
    commitWithOutline(rollBuf, tmp, 2);

    // Thick strapped leather binding belt around middle waist
    tmp.fill(0);
    for (let i = -28; i <= 26; i++) {
      const t = i / 28;
      const bx = 76 + t * 18;
      const by = 72 - t * 23;
      const shade = 0.72 + (t > 0.2 ? 0.16 : -0.15);
      for (let w = -4; w <= 4; w++) {
        const px = bx + w * 0.85;
        const py = by + w * 0.55;
        const isStitch = Math.abs(w) === 3 && ((Math.abs(i) % 4) < 2);
        let col = bayer(Math.round(px), Math.round(py)) < shade ? 1 : 2;
        if (isStitch) col = 2; // crisp white saddle stitching!
        if (Math.abs(w) <= 1 && t < -0.15) col = 2;
        put(tmp, px, py, col);
      }
    }
    commitWithOutline(rollBuf, tmp, 2);

    // Rectangular engraved metal belt buckle at upper front side
    const bx0 = 70, by0 = 71, bx1 = 86, by1 = 87;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const border = x <= bx0 + 3 || x >= bx1 - 3 || y <= by0 + 3 || y >= by1 - 3;
        if (border) {
          const isRim = x === bx0 || x === bx1 || y === by0 || y === by1;
          rollBuf[y * N + x] = isRim ? 1 : 2;
        }
      }
    }
    // Buckle center prong bar
    line(rollBuf, 73, 79, 85, 79, 1, 1.5);
    line(rollBuf, 74, 78, 83, 78, 2, 0.5);
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  bakeRoll();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const flutter = Math.sin(ph) * 4.0;

    main.set(rollBuf);

    // Loose curved leather strap tail fluttering softly past the buckle
    tmp.fill(0);
    for (let s = 0; s <= 22; s++) {
      const t = s / 22;
      const sx = 79 + t * 14 + Math.sin(t * Math.PI) * flutter * 0.5;
      const sy = 67 - t * 24 + t * t * (6 + flutter * 0.8);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7.5) {
            put(tmp, sx + dx, sy + dy, (dx + dy < -1 ? 2 : (bayer(Math.round(sx + dx), Math.round(sy + dy)) < 0.72 ? 1 : 2)));
          }
        }
      }
    }
    commitWithOutline(main, tmp, 2);

    // Subtle animated white sheen sliding gently along the rounded leather crest
    const shOff = Math.round(Math.sin(ph) * 14);
    for (let k = 0; k < 14; k++) {
      const lx = 46 + k + shOff;
      const ly = 36 + k * 0.62 + shOff * 0.62;
      put(main, lx, ly, 2);
      put(main, lx, ly + 1, 2);
    }

    // Crisp metal buckle glints
    const s1 = Math.max(0, Math.sin(ph));
    const s2 = Math.max(0, Math.sin(ph + Math.PI * 0.9));
    if (s1 > 0.30) drawSparkle(main, 72, 72, Math.round(s1 * 5));
    if (s2 > 0.36) drawSparkle(main, 49, 39, Math.round(s2 * 4));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_leather_roll_mono;
},
function(){
const mat_glass_bottle_empty_mono = (() => {
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  const flaskBuf = new Uint8Array(N * N);

  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 5 || xi > N - 6 || yi < 5 || yi > N - 6) return;
    buf[yi * N + xi] = v;
  }

  function line(buf, x0, y0, x1, y1, v, r = 0.7) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const rr = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) put(buf, cx + dx, cy + dy, v);
        }
      }
    }
  }

  function commitWithOutline(dst, src, x0, y0, x1, y1, lw) {
    const xa = Math.max(5, x0 - lw - 1);
    const xb = Math.min(N - 6, x1 + lw + 1);
    const ya = Math.max(5, y0 - lw - 1);
    const yb = Math.min(N - 6, y1 + lw + 1);
    const r2 = lw * lw + 0.35;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (src[i]) {
          dst[i] = src[i];
          continue;
        }
        let hit = false;
        for (let dy = -lw; dy <= lw && !hit; dy++) {
          const row = (y + dy) * N;
          for (let dx = -lw; dx <= lw; dx++) {
            if (dx * dx + dy * dy <= r2 && src[row + x + dx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[i] = 1;
      }
    }
  }

  function bakeFlask() {
    // Tapered porous cork stopper tucked inside glass neck
    tmp.fill(0);
    for (let y = 17; y <= 46; y++) {
      const v = (y - 17) / 29;
      const hw = 16.5 - v * 2.5;
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
        const u = (x - (78 - hw)) / (hw * 2);
        let shade = 0.26 + u * 0.44 + v * 0.14;
        // Porous stippled cork texture
        const pore = hash(x >> 1, y >> 1);
        if (pore > 0.80) shade += 0.34;
        else if (pore < 0.14) shade -= 0.20;
        if (u < 0.24 && v < 0.72) shade -= 0.16;
        if (y < 23 && u < 0.6) shade = 0.08;
        tmp[y * N + x] = bayer(x, y) < clamp(shade) ? 1 : 2;
      }
    }
    commitWithOutline(flaskBuf, tmp, 58, 14, 98, 50, 3);
    // Cork top ellipse crease
    for (let x = 62; x <= 94; x++) {
      const dx = (x - 78) / 16;
      const cy = Math.round(21 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 3.5);
      put(flaskBuf, x, cy, 1);
    }

    // Straight crystal glass neck (y=43..65)
    tmp.fill(0);
    for (let y = 43; y <= 65; y++) {
      const hw = 17.5 + (y > 58 ? (y - 58) * 1.1 : 0);
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
        const u = (x - (78 - hw)) / (hw * 2);
        let col = 2;
        if (u < 0.12) col = 1;
        else if (u > 0.80) col = bayer(x, y) < 0.65 ? 1 : 2;
        else if (u > 0.64 && y % 3 === 0) col = 1;
        tmp[y * N + x] = col;
      }
    }
    commitWithOutline(flaskBuf, tmp, 54, 40, 102, 68, 3);

    // Classic thick rolled glass flask collar lip
    tmp.fill(0);
    for (let y = 39; y <= 49; y++) {
      const v = (y - 39) / 10;
      const hw = 24.5 - Math.abs(v - 0.5) * 4.2;
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
        const u = (x - (78 - hw)) / (hw * 2);
        let col = 2;
        if (v > 0.66 || u > 0.72) col = bayer(x, y) < 0.52 ? 1 : 2;
        if (u > 0.08 && u < 0.36 && v > 0.18 && v < 0.62) col = 2;
        tmp[y * N + x] = col;
      }
    }
    commitWithOutline(flaskBuf, tmp, 50, 36, 106, 52, 3);

    // Round bulbous crystal-clear empty flask body (centered at 78, 99, R=41)
    tmp.fill(0);
    const cx = 78, cy = 99, R = 41.5;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = (x - cx) / R;
        const dy = (y - cy) / R;
        const r = Math.hypot(dx, dy);
        if (r <= 1.0) {
          let shade = 0.02;
          // Crisp engraving inner wall thickness crescent along right & lower rim
          if (r > 0.78 && (dx > -0.15 || dy > 0.25)) {
            shade = 0.26 + (r - 0.78) * 2.2 + Math.max(0, dx * 0.25 + dy * 0.22);
          }
          // Subtle soft floor curvature shade inside bottom-center
          if (r > 0.62 && dy > 0.58) shade += (dy - 0.58) * 0.85;
          // Fine rim shadow hugging bottom-left outer wall
          if (r > 0.89 && dx < 0) shade = 0.32;
          // Keep interior crystal-clear snowy white!
          let col = bayer(x, y) < clamp(shade) ? 1 : 2;
          // Crisp delicate woodcut hatching lines in bottom-right glass wall thickness
          if (r > 0.82 && r < 0.96 && dx > 0.15 && dy > 0.05 && ((x + y) % 3 === 0)) col = 1;
          tmp[y * N + x] = col;
        }
      }
    }
    commitWithOutline(flaskBuf, tmp, 32, 53, 124, 145, 3);

    // Clean bright double-bent glass reflection arc on upper-left belly
    for (let s = 0; s <= 26; s++) {
      const ang = Math.PI * 0.88 + (s / 26) * Math.PI * 0.44;
      const hx = cx + Math.cos(ang) * 31;
      const hy = cy + Math.sin(ang) * 31;
      // Thin dark ink outline framing white specular sheen inside clear glass
      line(flaskBuf, hx, hy, hx, hy, 1, 3.2);
    }
    for (let s = 0; s <= 24; s++) {
      const ang = Math.PI * 0.90 + (s / 24) * Math.PI * 0.40;
      const hx = cx + Math.cos(ang) * 31;
      const hy = cy + Math.sin(ang) * 31;
      line(flaskBuf, hx, hy, hx, hy, 2, 2.0);
    }

    // Small crisp secondary bright pill reflection near lower-right curve
    for (let s = 0; s <= 9; s++) {
      const ang = Math.PI * 0.14 + (s / 9) * Math.PI * 0.16;
      const hx = cx + Math.cos(ang) * 32;
      const hy = cy + Math.sin(ang) * 32;
      put(flaskBuf, hx, hy, 2);
      put(flaskBuf, hx - 1, hy, 2);
      put(flaskBuf, hx, hy - 1, 2);
    }

    // Small bright circular dot sparkle below left reflection arc
    line(flaskBuf, 52, 118, 52, 118, 2, 2.0);
    put(flaskBuf, 52, 121, 1);

    // Curved inner base ellipse tick marks emphasizing empty round glass depth
    for (let x = 58; x <= 98; x++) {
      const dx = (x - 78) / 20;
      if (Math.abs(dx) <= 1) {
        const ey = Math.round(126 + Math.sqrt(1 - dx * dx) * 4.5);
        if (x % 3 !== 0) put(flaskBuf, x, ey, 1);
      }
    }
  }

  function drawSparkle(dst, cx, cy, r) {
    if (r < 2) return;
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      put(dst, x + i, y - 1, 1);
      put(dst, x + i, y + 1, 1);
      put(dst, x - 1, y + i, 1);
      put(dst, x + 1, y + i, 1);
    }
    put(dst, x - r - 2, y, 1);
    put(dst, x + r + 2, y, 1);
    put(dst, x, y - r - 2, 1);
    put(dst, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      put(dst, x + i, y, 2);
      put(dst, x, y + i, 2);
    }
  }

  bakeFlask();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(flaskBuf);

    // Crisp traveling light-sweep streak crossing the rounded empty glass belly
    const sweepX = 48 + (f / 48) * 74;
    for (let y = 66; y <= 130; y++) {
      for (let x = Math.floor(sweepX - 5); x <= Math.ceil(sweepX + 5); x++) {
        const dx = (x - 78) / 37;
        const dy = (y - 99) / 37;
        if (dx * dx + dy * dy <= 0.90) {
          const d = (x + (y - 99) * 0.48) - sweepX;
          if (Math.abs(d) <= 2.2) {
            // Crisp dark-bordered flash glints softly along transparent glass interior
            if (Math.abs(d) <= 1.2) main[y * N + x] = 2;
          }
        }
      }
    }

    // Animated diamond sparkles glinting on upper-left arc, collar rim & right belly
    const s1 = Math.max(0, Math.sin(ph));
    const s2 = Math.max(0, Math.sin(ph + Math.PI * 0.65));
    const s3 = Math.max(0, Math.sin(ph + Math.PI * 1.32));
    if (s1 > 0.25) drawSparkle(main, 52, 74, Math.round(s1 * 6));
    if (s2 > 0.30) drawSparkle(main, 108, 105, Math.round(s2 * 5));
    if (s3 > 0.32) drawSparkle(main, 60, 44, Math.round(s3 * 4));

    for (let i = 0; i < N * N; i++) {
      const v = main[i];
      out[i] = v === 2 ? W : v === 1 ? K : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_glass_bottle_empty_mono;
}
]);
