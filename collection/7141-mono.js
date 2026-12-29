window.pixelBatch("7141-mono",[
function(){
const waxed_linen_thread_cake_mono = (() => {
  // 革縫い用の蝋引き麻糸巻き　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }

  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin), y1 = Math.min(N - 4, yMax);
    const x0 = Math.max(3, xMin), x1 = Math.min(N - 4, xMax);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const val = layer[idx];
        if (!val) continue;
        main[idx] = val;
        if (r > 0 && (!layer[idx - 1] || !layer[idx + 1] || !layer[idx - N] || !layer[idx + N])) {
          for (let k = 0; k < offs.length; k++) {
            const ni = (y + offs[k][1]) * N + (x + offs[k][0]);
            if (!layer[ni]) main[ni] = edgeCol;
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function stroke(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) plot(x, y, c);
      else {
        const rr = Math.ceil(rad);
        for (let dy = -rr; dy <= rr; dy++) {
          for (let dx = -rr; dx <= rr; dx++) {
            if (dx * dx + dy * dy <= rad * rad + 0.35) plot(x + dx, y + dy, c);
          }
        }
      }
    }
  }

  function glint(cx, cy, r, halo) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    if (halo) {
      for (let i = -r - 1; i <= r + 1; i++) {
        plot(cx + i, cy, BLACK);
        plot(cx, cy + i, BLACK);
        if (Math.abs(i) <= Math.floor(r * 0.55)) {
          plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
          plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
        }
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 3) plot(cx + dx, cy + dy, BLACK);
        }
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx - 1, cy - 1, WHITE); plot(cx + 1, cy - 1, WHITE);
    plot(cx - 1, cy + 1, WHITE); plot(cx + 1, cy + 1, WHITE);
  }

  // Precompute static ground shadow & wound cylinder pixel tables for crisp fast frames
  const cx = 76, cyTop = 53, wallH = 51;
  const rx = 55, ry = 26;
  const hrx = 21.5, hry = 10.2;

  const baseBuf = new Uint32Array(N * N);
  const sidePx = [];
  const topPx = [];
  const tierPx = [];

  (function prebuild() {
    // Ground woodcut horizontal shadow
    stamp(() => {
      for (let y = 117; y <= 139; y++) {
        for (let x = 22; x <= 132; x++) {
          const u = (x - 76) / 53.5;
          const v = (y - 128) / 10.5;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          if (d2 < 0.62 && (y % 2 === 0)) plot(x, y, BLACK);
          else if (d2 >= 0.62 && ((y % 3 === 0) && ((x + y) % 2 === 0))) plot(x, y, BLACK);
        }
      }
    }, 0, 0);

    // Static silhouette outline + inner core drawn once into baseBuf
    stamp(() => {
      for (let y = cyTop; y <= cyTop + wallH + ry + 1; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const u = (x - cx) / rx;
          if (Math.abs(u) > 1) continue;
          const arcDrop = Math.sqrt(1 - u * u) * ry;
          const yStart = cyTop + arcDrop - 0.6;
          const yEnd = cyTop + wallH + arcDrop;
          if (y < yStart || y > yEnd) continue;
          const v = (y - (cyTop + arcDrop)) / wallH;
          const ang = Math.atan2(arcDrop / ry, u);
          const wave1 = Math.sin(ang * 13 + v * 12.2);
          const wave2 = Math.sin(ang * 26 - v * 7.0);
          let lum = 0.56 - 0.34 * u - 0.16 * v + wave1 * 0.22 + wave2 * 0.06;
          if (v > 0.85) lum -= (v - 0.85) * 1.9;
          if (v < 0.06) lum += 0.14;
          const fixed = (yEnd - y < 2.2) ? 2 : (yEnd - y < 4.2 && u < 0.55) ? 1 : 0;
          const groove = Math.abs(wave1 + 0.88) < 0.16;
          const hatch = u > 0.62 && ((x - Math.round(v * 3)) % 3 === 0);
          const thr = bayer(x, y);
          sidePx.push(y * N + x, ang, lum, thr, fixed, (groove ? 1 : 0) | (hatch ? 2 : 0));
          plot(x, y, WHITE);
        }
      }
      for (let y = cyTop - ry; y <= cyTop + ry; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const u = (x - cx) / rx;
          const v = (y - cyTop) / ry;
          const r2 = u * u + v * v;
          if (r2 > 1) continue;
          const hu = (x - cx) / hrx;
          const hv = (y - cyTop) / hry;
          if (hu * hu + hv * hv < 1) continue;
          const rad = Math.sqrt(r2);
          const ang = Math.atan2(v, u);
          const s1 = Math.sin(ang * 12 + rad * 16.5);
          const s2 = Math.sin(ang * 12 - rad * 16.5);
          const groove = Math.min(Math.abs(s1 + 0.8), Math.abs(s2 + 0.8));
          const strand = Math.max(s1, s2);
          let lum = 0.72 - 0.16 * u - 0.14 * v;
          if (rad > 0.88) lum -= (rad - 0.88) * 2.2;
          else if (rad < 0.48) lum -= (0.48 - rad) * 1.4;
          else lum += 0.10;
          lum += strand * 0.20;
          const flags = (groove < 0.12 && (u > -0.25 || v > 0.1 || bayer(x, y) > 0.28) ? 1 : 0)
            | (v > 0.65 && rad > 0.90 && rad < 0.97 && u < 0.35 ? 2 : 0);
          topPx.push(y * N + x, ang, lum, bayer(x, y), flags);
          plot(x, y, WHITE);
        }
      }
      for (let y = cyTop - hry; y <= cyTop + hry; y++) {
        for (let x = cx - hrx; x <= cx + hrx; x++) {
          const hu = (x - cx) / hrx;
          const hv = (y - cyTop) / hry;
          if (hu * hu + hv * hv >= 1) continue;
          const edge = Math.sqrt(Math.max(0, 1 - hu * hu));
          if (hv < -0.10 + (1 - edge) * 0.32) {
            const rib = (Math.floor((x - cx) / 3) + Math.floor(y / 5)) & 1;
            const dark = hu > 0.22 ? (bayer(x, y) < 0.72) : (rib ? bayer(x, y) < 0.52 : bayer(x, y) < 0.32);
            plot(x, y, dark ? BLACK : WHITE);
          } else {
            const rimDot = hv < 0.25 && ((x + y) % 5 === 0) && hu < 0.25;
            plot(x, y, rimDot ? WHITE : BLACK);
          }
        }
      }
      for (let i = 0; i <= 72; i++) {
        const a = i / 72 * Math.PI * 2;
        const ix = cx + Math.cos(a) * hrx;
        const iy = cyTop + Math.sin(a) * hry;
        plot(ix, iy, BLACK);
        plot(ix + Math.cos(a), iy + Math.sin(a), Math.sin(a) > 0.15 ? WHITE : BLACK);
      }
    }, BLACK, 3);

    for (let tier = 1; tier <= 5; tier++) {
      const dyOff = tier * 8.6;
      for (let x = cx - rx + 2; x <= cx + rx - 2; x++) {
        const u = (x - cx) / rx;
        const arcDrop = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const yy = Math.round(cyTop + arcDrop + dyOff);
        const yyHi = Math.round(cyTop + arcDrop + dyOff - 1.5);
        const yy1 = Math.round(cyTop + arcDrop + dyOff - 1);
        const yy2 = Math.round(cyTop + arcDrop + dyOff - 2);
        const ang = Math.atan2(arcDrop / ry, u);
        const drawDark = ((x + tier * 5) % 9) !== 0 ? 1 : 0;
        const drawHi = (u < 0.25 && ((x + tier * 2) % 4) !== 0) ? 1 : 0;
        const drawEven = (x & 1) === 0 ? 1 : 0;
        tierPx.push(yy * N + x, yyHi * N + x, yy1 * N + x, yy2 * N + x, ang, drawDark | (drawHi << 1) | (drawEven << 2));
      }
    }
    baseBuf.set(main);
  })();

  function angDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d);
  }

  function drawScene(t) {
    const ph = t / P * Math.PI * 2;
    const glossA = ph - 1.15;
    main.set(baseBuf);

    // Update side wall shading with fast orbiting waxed gloss band
    for (let i = 0; i < sidePx.length; i += 6) {
      const idx = sidePx[i];
      const ang = sidePx[i + 1];
      let lum = sidePx[i + 2];
      const thr = sidePx[i + 3];
      const fixed = sidePx[i + 4];
      const flags = sidePx[i + 5];
      if (fixed) {
        main[idx] = fixed === 2 ? BLACK : WHITE;
        continue;
      }
      const da = angDiff(ang, glossA);
      const band = da < 0.48 ? 1 - da / 0.48 : 0;
      lum += band * band * 0.58;
      let isBlack = thr > lum * 1.05;
      if ((flags & 1) && band < 0.45) isBlack = true;
      if ((flags & 2) && band < 0.25) isBlack = true;
      main[idx] = isBlack ? BLACK : WHITE;
    }

    // Crisp horizontal cord tier seam arcs
    for (let i = 0; i < tierPx.length; i += 6) {
      const da = angDiff(tierPx[i + 4], glossA);
      const f = tierPx[i + 5];
      if (da > 0.34) {
        if (f & 1) main[tierPx[i]] = BLACK;
        if (f & 2) main[tierPx[i + 1]] = WHITE;
      } else {
        main[tierPx[i + 2]] = WHITE;
        if (da < 0.18 && (f & 4)) main[tierPx[i + 3]] = WHITE;
      }
    }

    // Update top rounded face with diamond criss-cross shading + orbiting gloss
    for (let i = 0; i < topPx.length; i += 5) {
      const da = angDiff(topPx[i + 1], glossA);
      const gloss = da < 0.46 ? 1 - da / 0.46 : 0;
      const lum = topPx[i + 2] + gloss * gloss * 0.55;
      let isBlack = topPx[i + 3] > lum * 1.12;
      const f = topPx[i + 4];
      if ((f & 1) && gloss < 0.42) isBlack = true;
      if (f & 2) isBlack = false;
      main[topPx[i]] = isBlack ? BLACK : WHITE;
    }

    // Loose waxed thread tail sweeping gracefully from lower right with gentle sway
    const sway = Math.sin(ph) * 3.2;
    stamp(() => {
      const pts = [
        [113, 101],
        [123, 107 + sway * 0.3],
        [133, 115 + sway * 0.6],
        [137, 125 + sway * 0.8],
        [129, 134 + sway * 0.5],
        [111, 136]
      ];
      for (let i = 1; i < pts.length; i++) {
        const x0 = pts[i - 1][0], y0 = pts[i - 1][1];
        const x1 = pts[i][0], y1 = pts[i][1];
        const n = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
        for (let k = 0; k <= n; k++) {
          const sx = x0 + (x1 - x0) * k / n;
          const sy = y0 + (y1 - y0) * k / n;
          // Crisp thick white cord body with ink twist ticks
          stroke(sx, sy, sx, sy, WHITE, 4);
          if (((k + i * 3) % 5) === 0) {
            plot(sx, sy + 1, BLACK);
            plot(sx + 1, sy, BLACK);
          }
          plot(sx, sy + 2, BLACK);
        }
      }
      // Crisp bright tip glint
      plot(110, 135, WHITE);
      plot(111, 135, WHITE);
    }, BLACK, 2);

    // Travelling sharp sparkle stars orbiting along the waxed gloss band
    const s1x = cx + Math.cos(glossA) * 39;
    const s1y = cyTop + Math.sin(glossA) * 19.5;
    const p1 = Math.sin(ph * 2);
    if (p1 > 0.12) {
      glint(s1x, s1y, Math.round(3 + p1 * 5), true);
    }

    const s2a = glossA + 0.38;
    if (Math.sin(s2a) > 0.18) {
      const s2x = cx + Math.cos(s2a) * 43;
      const s2y = cyTop + Math.sin(s2a) * 21.5 + 23;
      const p2 = Math.sin(ph * 2 + 1.5);
      if (p2 > 0.22) glint(s2x, s2y, Math.round(2 + p2 * 4), true);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waxed_linen_thread_cake_mono;
},
function(){
const wrist_splint_brace_mono = (() => {
  // 手首を固定する紺色サポーター　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }

  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin), y1 = Math.min(N - 4, yMax);
    const x0 = Math.max(3, xMin), x1 = Math.min(N - 4, xMax);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const val = layer[idx];
        if (!val) continue;
        main[idx] = val;
        if (r > 0 && (!layer[idx - 1] || !layer[idx + 1] || !layer[idx - N] || !layer[idx + N])) {
          for (let k = 0; k < offs.length; k++) {
            const ni = (y + offs[k][1]) * N + (x + offs[k][0]);
            if (!layer[ni]) main[ni] = edgeCol;
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function smoothPulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, P - d);
    if (d > width) return 0;
    return 0.5 + 0.5 * Math.cos(d / width * Math.PI);
  }

  function glint(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
      if (Math.abs(i) <= Math.floor(r * 0.5)) {
        plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
        plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
      }
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 3) plot(cx + dx, cy + dy, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx - 1, cy - 1, WHITE); plot(cx + 1, cy + 1, WHITE);
  }

  // Precompute static inner palm opening, thumb backing, and row pinch Gaussian tables
  const staticInner = new Uint32Array(N * N);
  const g1 = new Float32Array(N);
  const g2 = new Float32Array(N);
  const baseHalf = new Float32Array(N);
  const curveTab = new Float32Array(N);
  const bayerTab = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    const u = (y - 75) / 52;
    baseHalf[y] = 33.5 + 11.8 * (u * u) - (y < 55 ? 1.2 : 0);
    curveTab[y] = (y < 50 ? 2.2 : 5.4) * (1 - (y - 26) / 104 * 0.12);
    g1[y] = Math.exp(-Math.pow((y - 68) / 9.5, 2));
    g2[y] = Math.exp(-Math.pow((y - 103) / 10.2, 2));
    for (let x = 0; x < N; x++) bayerTab[y * N + x] = bayer(x, y);
  }
  const cx = 77;
  stamp(() => {
    for (let y = 16; y <= 39; y++) {
      for (let x = 35; x <= 120; x++) {
        const u = (x - (cx + 1.5)) / 41.0;
        const v = (y - 26.5) / 10.2;
        if (u * u + v * v <= 1) {
          const lightLine = v < -0.22 && ((y % 3 === 0) && u < 0.25 && bayerTab[y * N + x] > 0.45);
          plot(x, y, lightLine ? WHITE : BLACK);
        }
      }
    }
    for (let y = 34; y <= 55; y++) {
      for (let x = 99; x <= 122; x++) {
        const u = (x - 110.5) / 9.8;
        const v = (y - 44.5) / 9.4;
        if (u * u + v * v <= 1) plot(x, y, BLACK);
      }
    }
  }, BLACK, 3);
  staticInner.set(main);

  // Precompute thumb cutout piping pixels
  const thumbPipe = [];
  for (let i = 0; i <= 56; i++) {
    const a = i / 56 * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const px0 = 109.5 + ca * 9.8, py0 = 44.2 + sa * 9.5;
    thumbPipe.push(
      Math.round(px0), Math.round(py0), sa < 0.15 ? WHITE : BLACK,
      Math.round(px0 + ca * 1.2), Math.round(py0 + sa * 1.2), sa < 0.15 ? WHITE : BLACK,
      Math.round(px0 + ca * 2.2), Math.round(py0 + sa * 2.2), BLACK
    );
  }

  function drawScene(t) {
    const ph = t / P * Math.PI * 2;
    const sq1 = smoothPulse(t, 12, 9);
    const sq2 = smoothPulse(t, 28, 9);
    const cinch = Math.max(sq1, sq2);
    main.set(staticInner);

    function cuffHalfW(y) {
      const iy = y | 0;
      return baseHalf[iy] - g1[iy] * sq1 * 5.0 - g2[iy] * sq2 * 5.0;
    }

    // Main breathable dark-navy neoprene cuff body
    stamp(() => {
      for (let y = 26; y <= 130; y++) {
        const hw = baseHalf[y] - g1[y] * sq1 * 5.0 - g2[y] * sq2 * 5.0;
        const invHw = 1 / hw;
        const curveY = curveTab[y];
        const yBaseLum = 0.12 * (1 - (y - 26) / 104) - (g1[y] * sq1 + g2[y] * sq2) * 0.18;
        const inVentY = (y >= 38 && y <= 55) || (y >= 82 && y <= 92);
        const row = y * N;
        const rowOff = Math.floor((y - 36) / 8) & 1 ? 4 : 0;
        const ryIn = (y - 36) % 8;
        const stitchDash = (y % 6) < 4;
        const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
        const isWrinkle1 = sq1 > 0.35 && y >= 58 && y <= 60;
        const isWrinkle2 = sq2 > 0.35 && y >= 93 && y <= 95;
        const tv = (y - 44.2) / 9.1;
        const tv2 = tv * tv;
        const stayY = y > 35 && y < 118;

        for (let x = x0; x <= x1; x++) {
          const u = (x - cx) * invHw;
          if (u < -1 || u > 1) continue;
          const drop = Math.sqrt(1 - u * u) * curveY;
          if (y < 25.5 + drop * 0.9 || y > 124.0 + drop * 0.96) continue;

          const tu = (x - 109.5) / 9.4;
          const td2 = tu * tu + tv2;
          if (td2 < 0.88) continue;

          let lum = 0.56 - 0.58 * u + yBaseLum;
          if (stayY && u > -0.37 && u < -0.11) lum += 0.28;

          const thr = bayerTab[row + x];
          let isBlack = thr > lum * 0.92;
          if (u > 0.15 && ((x + y) % 3 === 0) && thr < 0.65) isBlack = true;
          if (u > 0.68 && (x % 4 !== 0 || y % 2 !== 0)) isBlack = true;

          if (inVentY && u > -0.78 && u < 0.78 && td2 > 1.45) {
            const rxIn = ((x - 20 + rowOff) % 8 + 8) % 8;
            const dx = rxIn - 3.5, dy = ryIn - 3.5;
            const hd2 = dx * dx + dy * dy;
            if (hd2 < 3.8) isBlack = true;
            else if (hd2 < 8.1 && ryIn >= 4 && u < 0.45) isBlack = false;
          }

          const nearTop = y <= 30.0 + drop * 0.9;
          const nearBot = y >= 120.2 + drop * 0.96;
          if (nearTop || nearBot) {
            isBlack = (u > 0.35 && ((x & 1) === 0)) || (y === Math.ceil(25.5 + drop * 0.9) || y === Math.floor(124.0 + drop * 0.96));
            if (nearTop && y <= 28.5 + drop * 0.9 && u < 0.45) isBlack = false;
            if (nearBot && y >= 120.5 + drop * 0.96 && y <= 122.5 + drop * 0.96 && u < 0.4) isBlack = false;
          }

          if (stayY && (x === 63 || x === 79)) isBlack = stitchDash ? (u >= 0) : (u < 0);
          if ((isWrinkle1 || isWrinkle2) && (u < -0.35 || u > 0.35) && (x & 3) < 2) isBlack = true;

          plot(x, y, isBlack ? BLACK : WHITE);
        }
      }

      for (let i = 0; i < thumbPipe.length; i += 3) {
        plot(thumbPipe[i], thumbPipe[i + 1], thumbPipe[i + 2]);
      }
    }, BLACK, 3);

    // Helper for angled Velcro fastening straps + chrome D-ring buckles
    function drawStrap(yMid, sq, buckleLeft) {
      const hw = cuffHalfW(yMid) + 3.0;
      const pull = Math.round(sq * 5.0);
      stamp(() => {
        for (let dy = -7; dy <= 7; dy++) {
          for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
            const u = (x - cx) / (hw + 1);
            if (Math.abs(u) > 1) continue;
            const curve = Math.sqrt(Math.max(0, 1 - u * u)) * 5.0;
            const yy = Math.round(yMid + dy + curve);
            const onVelcro = buckleLeft ? (u > -0.25 && u < 0.68) : (u < 0.25 && u > -0.68);
            let lum = 0.70 - 0.42 * u - (dy >= 6 ? 0.42 : dy <= -6 ? -0.18 : 0);
            if (sq > 0.2 && Math.abs(dy) <= 1) lum += sq * 0.20;

            let isBlack = bayer(x, yy) > lum;
            // Contrasting stitched borders top and bottom of Velcro strap
            if (Math.abs(dy) === 5) {
              isBlack = ((x + (buckleLeft ? 0 : 2)) % 4) < 2;
            }
            if (dy === 7 || dy === -7) isBlack = true;
            // Distinct fuzzy hook-and-loop stipple pattern across overlap tab
            if (onVelcro && Math.abs(dy) <= 3) {
              isBlack = ((x + yy) % 2 === 0) && (sq < 0.78 || (x % 3 === 0));
              if (u > 0.35 && buckleLeft && bayer(x, yy) < 0.45) isBlack = true;
              if (u < -0.35 && !buckleLeft && bayer(x, yy) < 0.45) isBlack = true;
            }
            plot(x, yy, isBlack ? BLACK : WHITE);
          }
        }
        // Sliding crisp white overlapping tongue tip edge moving inward when cinched
        const tx = buckleLeft ? (cx + 22 - pull) : (cx - 22 + pull);
        for (let dy = -6; dy <= 6; dy++) {
          const u = (tx - cx) / (hw + 1);
          const curve = Math.sqrt(Math.max(0, 1 - u * u)) * 5.0;
          const yy = yMid + dy + curve;
          plot(tx, yy, WHITE);
          plot(tx + (buckleLeft ? 1 : -1), yy, WHITE);
          plot(tx + (buckleLeft ? 2 : -2), yy, BLACK);
          plot(tx + (buckleLeft ? 3 : -3), yy, BLACK);
        }
      }, BLACK, 2);

      // Sculpted metallic D-ring buckle anchored at strap edge
      const bx = Math.round(buckleLeft ? (cx - hw + 3) : (cx + hw - 5));
      const bu = (bx - cx) / (hw + 1);
      const by = Math.round(yMid + Math.sqrt(Math.max(0, 1 - bu * bu)) * 5.0);
      const sheenY = Math.round(Math.sin(ph + (buckleLeft ? 0 : Math.PI)) * 6.5);
      stamp(() => {
        for (let dy = -10; dy <= 10; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const onOuter = Math.abs(dx) >= 3 || Math.abs(dy) >= 8 || (dx === 0 && Math.abs(dy) <= 8);
            if (!onOuter) continue;
            const hit = Math.abs(dy - sheenY) <= 2.2;
            const isLight = hit || dy < -4 || (sq > 0.45 && Math.abs(dx) === 4) || (dx < 0 && dy < 4);
            plot(bx + dx, by + dy, isLight ? WHITE : BLACK);
          }
        }
      }, BLACK, 2);
    }

    drawStrap(66, sq1, true);
    drawStrap(101, sq2, false);

    // Lock-in crisp highlight sparkle stars when straps cinch tightly
    if (sq1 > 0.50) glint(40, 66, sq1 > 0.82 ? 7 : 4);
    if (sq2 > 0.50) glint(114, 102, sq2 > 0.82 ? 7 : 4);
    if (cinch > 0.68) glint(72, 41, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wrist_splint_brace_mono;
},
function(){
const roll_top_wooden_desk_mono = (() => {
  // 蛇腹ふたが閉まる書斎デスク　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function box(x, y, w, h, c) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        plot(x + dx, y + dy, typeof c === "function" ? c(x + dx, y + dy) : c);
      }
    }
  }
  function hSeg(x0, x1, y, c) {
    for (let x = x0; x <= x1; x++) plot(x, y, c);
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin - r), y1 = Math.min(N - 4, yMax + r);
    const x0 = Math.max(3, xMin - r), x1 = Math.min(N - 4, xMax + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (layer[idx]) {
          main[idx] = layer[idx];
          continue;
        }
        if (r > 0) {
          for (let k = 0; k < offs.length; k++) {
            if (layer[(y + offs[k][1]) * N + (x + offs[k][0])]) {
              main[idx] = edgeCol;
              break;
            }
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function woodTone(x, y, lum) {
    const grain = Math.sin(y * 0.65 + Math.sin(x * 0.08 + y * 0.14) * 2.2);
    let l = lum + grain * 0.09;
    if (grain < -0.78 && lum < 0.72) return BLACK;
    return bayer(x, y) < l ? WHITE : BLACK;
  }

  function drawScene(t) {
    let closeAmt = 0;
    if (t >= 8 && t < 20) {
      closeAmt = 0.5 - 0.5 * Math.cos((t - 8) / 12 * Math.PI);
    } else if (t >= 20 && t < 29) {
      closeAmt = 1;
    } else if (t >= 29 && t < 41) {
      closeAmt = 0.5 + 0.5 * Math.cos((t - 29) / 12 * Math.PI);
    }
    const moving = (t >= 8 && t < 20) || (t >= 29 && t < 41);
    const rattle = moving ? ((t & 1) ? 1 : -1) : 0;
    const shutterBottom = Math.round(51 + closeAmt * 25 + rattle);

    // Subtle woodblock hatched floor contact shadow
    stamp(() => {
      box(16, 132, 124, 6, (x, y) => (y % 2 === 0 || (x + y) % 3 === 0) ? BLACK : 0);
      box(22, 130, 112, 2, (x, y) => (x & 1) === 0 ? BLACK : 0);
    }, 0, 0);

    // Knee-hole recessed back modesty panel
    stamp(() => {
      box(52, 90, 52, 37, (x, y) => {
        if (x % 12 === 0 || x % 12 === 1) return BLACK;
        return (y % 2 === 0 && (x % 3 === 0)) ? WHITE : BLACK;
      });
    }, BLACK, 2);

    // Top roll-top cabinet shell, cheeks, and detailed interior pigeonholes
    stamp(() => {
      // Crown molding top rail
      box(30, 20, 96, 2, WHITE);
      box(26, 22, 104, 8, (x, y) => {
        if (y <= 23) return WHITE;
        if (y === 29) return BLACK;
        return woodTone(x, y, 0.78 - (x - 26) / 260);
      });
      hSeg(26, 129, 25, WHITE);
      hSeg(26, 129, 28, BLACK);

      // Left cheek wall (sunlit outer bevel)
      box(24, 30, 9, 48, (x, y) => {
        if (x <= 25) return WHITE;
        if (x === 32) return BLACK;
        return woodTone(x, y, 0.68);
      });
      // Right cheek wall (darker shaded side)
      box(123, 30, 9, 48, (x, y) => {
        if (x >= 130) return BLACK;
        if (x === 123) return WHITE;
        return woodTone(x, y, 0.34);
      });

      // Recessed dark interior alcove behind shutter
      box(33, 30, 90, 48, BLACK);

      // Interior wooden pigeonhole shelving
      box(35, 48, 86, 4, (x, y) => y === 48 ? WHITE : (y === 51 ? BLACK : woodTone(x, y, 0.55)));
      box(35, 63, 86, 3, (x, y) => y === 63 ? WHITE : BLACK);
      for (const vx of [55, 78, 101]) {
        box(vx, 50, 4, 28, (x, y) => x === vx ? WHITE : (x === vx + 3 ? BLACK : woodTone(x, y, 0.35)));
      }
      // Small props neatly placed in cubbies
      // Left: two tiny upright antique books
      box(39, 55, 5, 8, (x, y) => x === 39 ? WHITE : (y === 57 || y === 61 ? WHITE : BLACK));
      box(46, 53, 6, 10, (x, y) => x === 46 ? WHITE : (y === 56 ? WHITE : woodTone(x, y, 0.45)));
      // Center-left: rolled parchment letter
      box(61, 57, 13, 6, (x, y) => (y <= 58 || (y <= 60 && x < 72)) ? WHITE : BLACK);
      plot(72, 59, BLACK); plot(72, 60, BLACK);
      // Center-right: miniature inkwell & quill feather
      box(87, 57, 7, 6, (x, y) => (x === 88 && y <= 60) ? WHITE : BLACK);
      box(89, 55, 3, 2, WHITE);
      // Right: neat envelope stack
      box(107, 57, 12, 6, WHITE);
      hSeg(108, 118, 59, BLACK);
      hSeg(107, 118, 62, BLACK);
      // Writing blotter pad with crisp white note sheet
      box(41, 70, 74, 8, (x, y) => (y === 71 || (x >= 45 && x <= 57 && y >= 72 && y <= 75)) ? WHITE : ((x + y) % 2 === 0 ? WHITE : BLACK));
    }, BLACK, 3);

    // Animated curved slatted wooden tambour shutter
    stamp(() => {
      for (let y = 30; y <= shutterBottom; y++) {
        const local = (y - 30) % 6;
        const isSeam = local === 5;
        const isHi = local === 0 || local === 1;
        const curveShade = y < 41 ? 0.16 : y < 56 ? 0.0 : -0.14;
        for (let x = 33; x <= 122; x++) {
          const edgeShade = (x < 38 || x > 117) ? -0.18 : 0;
          if (isSeam) {
            plot(x, y, BLACK);
          } else if (isHi) {
            const c = (local === 0 && (x < 118)) ? WHITE : woodTone(x, y, 0.84 + curveShade + edgeShade);
            plot(x, y, c);
          } else {
            plot(x, y, woodTone(x, y, 0.56 + curveShade + edgeShade - (x - 33) / 300));
          }
        }
      }
      // Heavy lower lock rail of tambour shutter
      box(33, shutterBottom - 3, 90, 6, (x, y) => {
        if (y === shutterBottom - 3) return WHITE;
        if (y >= shutterBottom + 1) return BLACK;
        return woodTone(x, y, 0.62);
      });
      // Center brass lock escutcheon plate & keyhole
      box(71, shutterBottom - 3, 14, 6, (x, y) => {
        if (y === shutterBottom - 3 || (y === shutterBottom - 2 && x <= 79)) return WHITE;
        if (y === shutterBottom + 2) return BLACK;
        return ((x + y) % 2 === 0) ? WHITE : BLACK;
      });
      box(76, shutterBottom - 1, 4, 3, BLACK);
    }, BLACK, 2);

    // Wide sturdy overhanging writing tabletop slab
    stamp(() => {
      box(16, 78, 124, 9, (x, y) => {
        if (y <= 79) return WHITE;
        if (y === 80 && x < 126) return WHITE;
        if (y >= 85) return BLACK;
        return woodTone(x, y, 0.72 - (x - 16) / 350);
      });
    }, BLACK, 3);

    // Left and right drawer pedestals
    function drawPedestal(x0, sunlit) {
      stamp(() => {
        box(x0, 87, 36, 42, (x, y) => woodTone(x, y, sunlit ? 0.54 : 0.30));
        // Outer vertical beveled stiles
        box(x0, 87, 4, 42, (x, y) => x <= x0 + 1 ? (sunlit ? WHITE : woodTone(x, y, 0.55)) : woodTone(x, y, sunlit ? 0.68 : 0.42));
        box(x0 + 32, 87, 4, 42, (x, y) => x >= x0 + 34 ? BLACK : woodTone(x, y, 0.25));
        // 3 stacked drawers with crisp recessed moldings & cup handles
        for (let d = 0; d < 3; d++) {
          const dy = 89 + d * 13;
          box(x0 + 4, dy, 28, 11, (x, y) => {
            if (y === dy) return sunlit ? WHITE : woodTone(x, y, 0.68);
            if (y === dy + 10) return BLACK;
            if (x === x0 + 4) return sunlit ? WHITE : woodTone(x, y, 0.55);
            if (x === x0 + 31) return BLACK;
            return woodTone(x, y, sunlit ? 0.72 - d * 0.05 : 0.38 - d * 0.04);
          });
          // Inner frame engraving line
          hSeg(x0 + 6, x0 + 29, dy + 2, BLACK);
          hSeg(x0 + 6, x0 + 29, dy + 8, BLACK);
          // Metallic brass cup pull handle
          box(x0 + 13, dy + 4, 10, 4, BLACK);
          hSeg(x0 + 14, x0 + 21, dy + 4, WHITE);
          if (sunlit && d === 0) hSeg(x0 + 14, x0 + 18, dy + 5, WHITE);
        }
        // Bottom stepped plinth base foot
        box(x0 - 2, 129, 40, 5, (x, y) => y === 129 ? WHITE : (y >= 132 ? BLACK : woodTone(x, y, 0.44)));
      }, BLACK, 3);
    }

    drawPedestal(20, true);
    drawPedestal(100, false);

    // Central narrow under-desktop drawer above knee-hole
    stamp(() => {
      box(56, 87, 44, 11, (x, y) => {
        if (y === 87) return WHITE;
        if (y === 97) return BLACK;
        return woodTone(x, y, 0.56);
      });
      box(74, 91, 8, 4, BLACK);
      hSeg(75, 80, 91, WHITE);
      plot(75, 92, WHITE);
    }, BLACK, 2);

    // Subtle travelling specular glints on metal pulls and lock plate
    const glintPos = 30 + (t % 48) * 2;
    if (t < 8 || t >= 41) {
      hSeg(72 + ((t % 6) < 3 ? 1 : 3), 75 + ((t % 6) < 3 ? 1 : 3), shutterBottom - 2, WHITE);
    }
    if (t >= 21 && t <= 26) {
      box(73, shutterBottom - 5, 2, 5, WHITE);
      box(71, shutterBottom - 3, 6, 1, WHITE);
    }
    if (glintPos >= 33 && glintPos <= 42) plot(glintPos, 93, WHITE);
    if (glintPos >= 113 && glintPos <= 122) plot(glintPos, 106, WHITE);
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roll_top_wooden_desk_mono;
},
function(){
const electric_candle_warmer_mono = (() => {
  // 香りを溶かすキャンドル照明器　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function box(x, y, w, h, c) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) plot(x + dx, y + dy, c);
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin - r), y1 = Math.min(N - 4, yMax + r);
    const x0 = Math.max(3, xMin - r), x1 = Math.min(N - 4, xMax + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (layer[idx]) {
          main[idx] = layer[idx];
          continue;
        }
        if (r > 0) {
          for (let k = 0; k < offs.length; k++) {
            if (layer[(y + offs[k][1]) * N + (x + offs[k][0])]) {
              main[idx] = edgeCol;
              break;
            }
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function glint(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
      if (Math.abs(i) <= Math.floor(r * 0.5)) {
        plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
        plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx - 1, cy - 1, WHITE); plot(cx + 1, cy + 1, WHITE);
  }

  function drawScene(t) {
    const ph = t / P * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // Weighted glossy black round tabletop base with warm reflected light pool
    stamp(() => {
      for (let y = 113; y <= 137; y++) {
        for (let x = 28; x <= 130; x++) {
          const u = (x - 79) / 49.5;
          const v = (y - 122) / 9.5;
          if (u * u + v * v <= 1 && y <= 125) {
            const dist = Math.hypot((x - 86) / 26, (y - 121) / 7);
            const lit = dist < 0.72 + glow * 0.14
              ? bayer(x, y) > 0.25
              : (u < -0.58 && v < 0.1 && (x + y) % 2 === 0);
            plot(x, y, lit ? WHITE : BLACK);
          } else if (y > 122 && y <= 134 && Math.abs(u) <= 1) {
            const drop = Math.sqrt(Math.max(0, 1 - u * u)) * 8.6;
            if (y <= 124 + drop) {
              // Crisp white specular curve along lower left metal rim
              const edgeHi = y <= 126 + drop * 0.9 && u < -0.15 && (y % 2 === 0 || u < -0.45);
              plot(x, y, edgeHi ? WHITE : BLACK);
            }
          }
        }
      }
      // Dimmer rotary knob on front-left of base
      box(40, 118, 9, 6, BLACK);
      box(41, 119, 6, 2, WHITE);
    }, BLACK, 3);

    // Graceful arched black enamel lamp stem with bold crisp white rim highlight
    stamp(() => {
      const steps = 80;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        let sx, sy;
        if (s < 0.46) {
          const u = s / 0.46;
          sx = 41 - Math.sin(u * Math.PI * 0.5) * 2.8;
          sy = 117 - u * 61;
        } else {
          const u = (s - 0.46) / 0.54;
          const ang = Math.PI + u * Math.PI * 0.95;
          sx = 62.5 + Math.cos(ang) * 23.5;
          sy = 51 + Math.sin(ang) * 27.5;
        }
        // Thick glossy black tube
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            if (dx * dx + dy * dy <= 16.5) plot(sx + dx, sy + dy, BLACK);
          }
        }
        // Continuous crisp white specular edge highlight
        plot(sx - 2, sy - 2, WHITE);
        plot(sx - 1, sy - 2, WHITE);
      }
      // Brass collar mounting nut near base
      box(36, 108, 12, 6, WHITE);
      box(36, 112, 12, 2, BLACK);
      box(44, 108, 4, 6, BLACK);
    }, BLACK, 3);

    // Thick clear glass candle jar sitting on base beneath lamp
    stamp(() => {
      for (let y = 87; y <= 122; y++) {
        for (let x = 66; x <= 109; x++) {
          if (y >= 117 && (x <= 67 || x >= 108)) continue;
          if (y >= 119 && (x <= 69 || x >= 106)) continue;
          const leftWall = x <= 69;
          const rightWall = x >= 106;
          if (y >= 94 && y <= 115) {
            let lum = 0.72 - (x - 87.5) / 52 - (y - 94) / 62;
            if (glow > 0.3 && y <= 104) lum += glow * 0.25;
            let isBlack = bayer(x, y) > lum;

            // Minimalist cream-white paper label band framed by thin ink borders (zero text)
            if (y >= 100 && y <= 112 && x >= 74 && x <= 101) {
              isBlack = (y === 100 || y === 112 || x === 74 || x === 101);
              if (y === 105 && x >= 80 && x <= 95 && ((x & 1) === 0)) isBlack = true;
              if (y === 107 && x >= 83 && x <= 92) isBlack = true;
            }
            if (leftWall) isBlack = x === 66;
            else if (rightWall) isBlack = x >= 107;
            plot(x, y, isBlack ? BLACK : WHITE);
          } else if (y > 115) {
            // Heavy glass base bottom refraction
            const brightBand = y >= 116 && y <= 118 && Math.abs(x - 87.5) < 16;
            plot(x, y, brightBand || (x === 68 || x === 69) ? WHITE : BLACK);
          } else {
            // Clear upper glass rim area
            plot(x, y, leftWall || rightWall || ((x + y) % 4 === 0) ? WHITE : BLACK);
          }
        }
      }
      // Melted glossy white wax pool surface
      for (let y = 84; y <= 94; y++) {
        for (let x = 66; x <= 109; x++) {
          const u = (x - 87.5) / 20.8;
          const v = (y - 89.2) / 5.0;
          if (u * u + v * v <= 1) {
            const d = Math.hypot(u, v);
            const isBlack = d > 0.78 && bayer(x, y) < 0.45 && glow < 0.65;
            plot(x, y, isBlack ? BLACK : WHITE);
          }
        }
      }
      // Crisp rim outline + tiny centered black wick
      for (let i = 0; i <= 54; i++) {
        const a = Math.PI * i / 54;
        plot(87.5 + Math.cos(a) * 20.6, 89.0 + Math.sin(a) * 4.8, BLACK);
      }
      box(86, 85, 3, 5, BLACK);
      // Tall crisp specular glass reflection stripe down left wall
      box(72, 91, 2, 24, WHITE);
      plot(74, 93, WHITE); plot(74, 94, WHITE);
    }, BLACK, 3);

    // Two graceful curling white aroma ribbons rising cleanly from melted wax
    function aromaCurl(bx, seed, phaseOff) {
      stamp(() => {
        for (let k = 0; k < 32; k++) {
          const life = (k - Math.floor(t * 0.65) + seed * 9 + 320) % 32;
          if (life >= 19) continue;
          const sx = bx + Math.sin(k * 0.34 - ph * 2 + phaseOff) * 4.8;
          const sy = 83 - k;
          if (sy <= 54) continue;
          plot(sx, sy, WHITE);
          plot(sx + 1, sy, WHITE);
          if (life >= 4 && life <= 14) plot(sx + 2, sy, WHITE);
        }
      }, BLACK, 1);
    }
    aromaCurl(77, 0, 0);
    aromaCurl(98, 1, 2.3);

    // Flared black bell-shaped warmer lampshade overhanging candle
    stamp(() => {
      // Top cylindrical neck cap
      box(79, 21, 17, 7, BLACK);
      box(82, 21, 4, 7, WHITE);
      box(81, 19, 13, 3, BLACK);
      box(83, 19, 5, 2, WHITE);

      // Dome shade body (glossy black enamel with bold white left reflection slash!)
      for (let y = 28; y <= 55; y++) {
        const u = (y - 28) / 27;
        const hw = 9.5 + Math.pow(u, 0.78) * 23.0;
        for (let x = Math.floor(87.5 - hw); x <= Math.ceil(87.5 + hw); x++) {
          const nu = (x - 87.5) / hw;
          // Bold crisp curved specular shine stripe characteristic of woodcut enamel
          const stripe1 = nu > -0.74 && nu < -0.46 && y > 31 && y < 52;
          const stripe2 = nu > -0.34 && nu < -0.26 && y > 34 && y < 50 && ((x + y) & 1) === 0;
          plot(x, y, stripe1 || stripe2 ? WHITE : BLACK);
        }
      }
      // Bright luminous white underside rim ellipse glowing with bulb warmth
      for (let y = 51; y <= 61; y++) {
        for (let x = 56; x <= 119; x++) {
          const u = (x - 87.5) / 29.5;
          const v = (y - 56) / 5.0;
          const d2 = u * u + v * v;
          if (d2 <= 1) {
            const dark = d2 > 0.86 || (d2 > 0.65 && glow < 0.45 && bayer(x, y) < 0.45);
            plot(x, y, dark ? BLACK : WHITE);
          }
        }
      }
      // Peeking glowing white bulb dome inside shade
      for (let y = 56; y <= 66; y++) {
        for (let x = 79; x <= 96; x++) {
          const u = (x - 87.5) / 7.5;
          const v = (y - 58.8) / 6.4;
          if (u * u + v * v <= 1) {
            plot(x, y, WHITE);
          }
        }
      }
    }, BLACK, 3);

    // Subtle floating warm light beam sparkles flanking bulb
    const r = glow > 0.55 ? 5 : 3;
    if (glow > 0.18) {
      glint(67, 72, r);
      glint(108, 70, r);
    }
    const yDot = 69 + (t % 12 < 6 ? 2 : 0);
    box(86, yDot, 3, 3, WHITE);
    plot(85, yDot + 1, BLACK); plot(89, yDot + 1, BLACK);
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_candle_warmer_mono;
},
function(){
const moonstone_moth_grub_mono = (() => {
  // 月光を纏う真珠色の小さな星芋虫　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function box(x, y, w, h, c) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) plot(x + dx, y + dy, c);
  }
  function stroke(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) plot(x, y, c);
      else {
        const rr = Math.ceil(rad);
        for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) plot(x + dx, y + dy, c);
        }
      }
    }
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin), y1 = Math.min(N - 4, yMax);
    const x0 = Math.max(3, xMin), x1 = Math.min(N - 4, xMax);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const val = layer[idx];
        if (!val) continue;
        main[idx] = val;
        if (r > 0 && (!layer[idx - 1] || !layer[idx + 1] || !layer[idx - N] || !layer[idx + N])) {
          for (let k = 0; k < offs.length; k++) {
            const ni = (y + offs[k][1]) * N + (x + offs[k][0]);
            if (!layer[ni]) main[ni] = edgeCol;
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function pearlOrb(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        let lum = 0.25 + 0.85 * Math.max(0, -0.45 * u - 0.56 * v + 0.68 * z);
        // Opalescent crisp moonstone white bounce along lower belly edge
        if (v > 0.45 && u > -0.35 && d2 > 0.62 && d2 < 0.88) lum += 0.35;
        // Clean glossy specular highlight oval on upper-left cheek
        const bright = Math.hypot(u + 0.30, v + 0.32) < 0.28;
        const isBlack = !bright && (bayer(x, y) > lum * 1.18);
        plot(x, y, isBlack ? BLACK : WHITE);
      }
    }
  }

  function glint(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
      if (Math.abs(i) <= Math.floor(r * 0.45)) {
        plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
        plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 3) plot(cx + dx, cy + dy, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx - 1, cy - 1, WHITE); plot(cx + 1, cy + 1, WHITE);
  }

  function drawScene(t) {
    const ph = t / P * Math.PI * 2;
    const arch = 0.5 + 0.5 * Math.sin(ph);
    const groundY = 114;

    const segs = [
      { x: 26 + arch * 11, y: 103 - arch * 2, rx: 11.5, ry: 10.5 },
      { x: 44 + arch * 10, y: 98 - arch * 12, rx: 14.5, ry: 13.5 },
      { x: 63 + arch * 6, y: 96 - arch * 24, rx: 16.5, ry: 15.5 },
      { x: 83 + arch * 0, y: 96 - arch * 22, rx: 17.0, ry: 16.0 },
      { x: 103 - arch * 5, y: 98 - arch * 9, rx: 15.5, ry: 14.5 },
      { x: 119 - arch * 9, y: 90 - arch * 5, rx: 18.8, ry: 17.5 }
    ];

    // Hatched ground contact shadow contracting smoothly with worm arch
    stamp(() => {
      const sx0 = Math.round(segs[0].x - 5);
      const sx1 = Math.round(segs[5].x + 8);
      const scx = (sx0 + sx1) * 0.5;
      const srx = (sx1 - sx0) * 0.5;
      for (let y = groundY + 3; y <= groundY + 13; y++) {
        for (let x = sx0; x <= sx1; x++) {
          const u = (x - scx) / srx, v = (y - (groundY + 8)) / 5.0;
          if (u * u + v * v <= 1 && (y % 2 === 0 || (x + y) % 3 === 0)) plot(x, y, BLACK);
        }
      }
    }, 0, 0);

    // Cute stubby prolegs beneath tail and front thorax
    stamp(() => {
      const feet = [
        [segs[0].x + 2, segs[0].y + 8],
        [segs[1].x, segs[1].y + 11],
        [segs[4].x - 2, segs[4].y + 12],
        [segs[5].x - 6, segs[5].y + 14]
      ];
      for (const [fx, fy] of feet) {
        box(fx - 3, fy, 6, 7, BLACK);
        box(fx - 2, fy + 1, 2, 4, WHITE);
      }
    }, BLACK, 2);

    // Draw overlapping pearlescent segments back-to-front
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      stamp(() => {
        pearlOrb(s.x, s.y, s.rx, s.ry);
        // Glowing crescent tail bud on segment 0
        if (i === 0) {
          stroke(s.x - 10, s.y - 2, s.x - 14, s.y - 6, WHITE, 3);
        }
        // Expressive cute face on plump head (segment 5)
        if (i === 5) {
          const hx = Math.round(s.x), hy = Math.round(s.y);
          // Delicate stippled cheek blush ticks
          plot(hx + 5, hy + 5, BLACK); plot(hx + 7, hy + 4, BLACK);
          plot(hx + 9, hy + 5, BLACK); plot(hx + 11, hy + 4, BLACK);
          // Big sparkling dark eye (gentle blink frames 38..40)
          const blink = t >= 38 && t <= 40;
          if (blink) {
            stroke(hx + 4, hy - 2, hx + 12, hy - 2, BLACK, 2);
          } else {
            for (let dy = -5; dy <= 5; dy++) for (let dx = -4; dx <= 4; dx++) {
              if (dx * dx / 18 + dy * dy / 27 <= 1) plot(hx + 8 + dx, hy - 4 + dy, BLACK);
            }
            box(hx + 6, hy - 6, 3, 3, WHITE);
            plot(hx + 10, hy - 1, WHITE);
          }
          // Tiny curved happy mouth smile
          stroke(hx + 13, hy + 3, hx + 16, hy + 1, BLACK, 2);
        }
      }, BLACK, 3);

      // Twinkling dorsal star crest hovering crisply above segments 1..4
      if (i >= 1 && i <= 4) {
        const w = Math.sin(ph * 2 - i * 1.15);
        glint(s.x - 1, s.y - s.ry - 6, w > 0.35 ? 6 : 4);
      }
    }

    // Paired curled moon-antennae with glowing star-tips on head
    const h = segs[5];
    const sway = Math.sin(ph + 0.6) * 3.0;
    stamp(() => {
      const a1 = [
        [h.x - 3, h.y - 16], [h.x - 3, h.y - 25],
        [h.x + 2 + sway, h.y - 31], [h.x + 7 + sway, h.y - 29]
      ];
      const a2 = [
        [h.x + 6, h.y - 14], [h.x + 11, h.y - 23],
        [h.x + 16 + sway, h.y - 27]
      ];
      for (const pts of [a1, a2]) {
        for (let i = 1; i < pts.length; i++) {
          stroke(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], WHITE, 3);
        }
        const tip = pts[pts.length - 1];
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9.5) plot(tip[0] + dx, tip[1] + dy, WHITE);
        }
      }
    }, BLACK, 2);

    // Floating moon-dust sparkles drifting gently above arched back
    const sp1 = Math.sin(ph * 2);
    if (sp1 > 0.12) glint(50, 44 - Math.round(arch * 7), sp1 > 0.62 ? 7 : 5);
    const sp2 = Math.sin(ph * 2 + 2.1);
    if (sp2 > 0.18) glint(94, 34 - Math.round((1 - arch) * 5), sp2 > 0.65 ? 5 : 3);
    const sp3 = Math.sin(ph * 2 + 4.2);
    if (sp3 > 0.22) glint(31, 66, 4);
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moonstone_moth_grub_mono;
},
function(){
const solar_eclipse_model_mono = (() => {
  // 影が重なる日食の軌道実験　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function box(x, y, w, h, c) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) {
      plot(x + dx, y + dy, typeof c === "function" ? c(x + dx, y + dy) : c);
    }
  }
  function stroke(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) plot(x, y, c);
      else {
        const rr = Math.ceil(rad);
        for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) plot(x + dx, y + dy, c);
        }
      }
    }
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin), y1 = Math.min(N - 4, yMax);
    const x0 = Math.max(3, xMin), x1 = Math.min(N - 4, xMax);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const val = layer[idx];
        if (!val) continue;
        main[idx] = val;
        if (r > 0 && (!layer[idx - 1] || !layer[idx + 1] || !layer[idx - N] || !layer[idx + N])) {
          for (let k = 0; k < offs.length; k++) {
            const ni = (y + offs[k][1]) * N + (x + offs[k][0]);
            if (!layer[ni]) main[ni] = edgeCol;
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function glint(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  function drawScene(t) {
    const ph = t / P * Math.PI * 2;
    const baseY = 115;
    const sweep = Math.sin(ph);
    const moonX = 78 + sweep * 5.0;
    const moonY = 65 + sweep * 8.5;
    const aligned = Math.abs(sweep);
    const shadowOn = Math.max(0, 1 - aligned / 0.52);

    // Subtle hatched bench contact shadow
    stamp(() => {
      box(20, baseY + 16, 116, 4, (x, y) => (y % 2 === 0 || (x & 1) === 0) ? BLACK : 0);
    }, 0, 0);

    // Sturdy wooden apparatus base plank with woodgrain hatching & rail groove
    stamp(() => {
      box(19, baseY, 118, 15, (x, y) => {
        if (y <= baseY + 1) return WHITE;
        if (y >= baseY + 12) return BLACK;
        const grain = Math.sin(y * 0.9 + Math.sin(x * 0.08) * 1.4);
        if (grain < -0.68 && y > baseY + 3) return BLACK;
        return bayer(x, y) < (y < baseY + 6 ? 0.72 : 0.42) ? WHITE : BLACK;
      });
      // Corner metal end-caps with rivet studs
      box(16, baseY + 1, 7, 13, (x, y) => x <= 18 && y <= baseY + 7 ? WHITE : BLACK);
      box(133, baseY + 1, 7, 13, (x, y) => x <= 135 && y <= baseY + 7 ? WHITE : BLACK);
      // Recessed central grooved sliding rail track
      box(57, baseY + 3, 42, 5, BLACK);
      box(59, baseY + 4, 38, 2, (x, y) => ((x & 3) === 0) ? WHITE : BLACK);
      // Small decorative brass plaque studs
      box(31, baseY + 5, 5, 5, WHITE);
      box(32, baseY + 6, 3, 3, BLACK);
      box(120, baseY + 5, 5, 5, WHITE);
      box(121, baseY + 6, 3, 3, BLACK);
    }, BLACK, 3);

    // Vertical metal support rods for Sun (left) and Earth (right)
    stamp(() => {
      // Left Sun stand & bulb socket collar
      box(34, 85, 7, 30, (x, y) => x <= 36 ? WHITE : BLACK);
      box(28, 111, 19, 4, (x, y) => y === 111 ? WHITE : BLACK);
      box(30, 82, 15, 6, (x, y) => (y <= 83 && x < 40) ? WHITE : BLACK);

      // Right Earth stand & curved meridian arc cradling Earth
      box(112, 89, 7, 26, (x, y) => x <= 114 ? WHITE : BLACK);
      box(106, 111, 19, 4, (x, y) => y === 111 ? WHITE : BLACK);
      for (let i = 0; i <= 32; i++) {
        const a = Math.PI * (0.26 + i / 32 * 0.50);
        const ax = 115 + Math.cos(a) * 26.5;
        const ay = 65 + Math.sin(a) * 26.5;
        box(ax - 1, ay - 1, 3, 3, i % 4 === 0 ? WHITE : BLACK);
      }
    }, BLACK, 2);

    // Dotted crisp solar ray beams fanning toward Moon & Earth
    const rayShift = (t % 12) / 12;
    stamp(() => {
      for (let i = -1; i <= 1; i++) {
        const y0 = 65 + i * 7;
        const y1 = 65 + i * 10;
        const maxX = shadowOn > 0.3 && i === 0 ? moonX - 12 : 95;
        for (let x = 57; x <= maxX; x += 6) {
          const yy = y0 + (y1 - y0) * (x - 57) / 42;
          const off = Math.round(rayShift * 6);
          box(x + off, yy, 3, 2, WHITE);
        }
      }
    }, BLACK, 1);

    // Left: Bright glowing Sun lamp sphere + rotating sharp glare spikes
    const scx = 37.5, scy = 65, sr = 19.5;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    stamp(() => {
      for (let y = Math.floor(scy - sr); y <= Math.ceil(scy + sr); y++) {
        for (let x = Math.floor(scx - sr); x <= Math.ceil(scx + sr); x++) {
          const u = (x - scx) / sr, v = (y - scy) / sr;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const d = Math.sqrt(d2);
          // Radiant white center with delicate engraved outer corona stipple
          const bright = d < 0.72 + pulse * 0.08 + u * 0.12 - v * 0.08;
          const rimStipple = !bright && bayer(x, y) < (1.0 - d * 0.65);
          plot(x, y, (bright || rimStipple) ? WHITE : BLACK);
        }
      }
    }, BLACK, 3);

    // Crisp tapered radial solar glare rays (rotating slowly)
    stamp(() => {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + ph * 0.25;
        const len = 26 + ((i & 1) ? 1.5 : 4.5) + Math.sin(ph * 2 + i) * 1.8;
        stroke(
          scx + Math.cos(a) * 22.5, scy + Math.sin(a) * 22.5,
          scx + Math.cos(a) * len, scy + Math.sin(a) * len,
          WHITE, (i & 1) ? 2 : 3
        );
      }
    }, BLACK, 1);

    // Right: Earth globe strongly lit from left Sun lamp + sliding Moon eclipse shadow!
    const ecx = 115, ecy = 65, er = 23.0;
    const shadowY = 65 + sweep * 18.0;
    const shadowR = 8.4 + shadowOn * 1.4;
    stamp(() => {
      for (let y = Math.floor(ecy - er); y <= Math.ceil(ecy + er); y++) {
        for (let x = Math.floor(ecx - er); x <= Math.ceil(ecx + er); x++) {
          const u = (x - ecx) / er, v = (y - ecy) / er;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          const lum = -0.82 * u + 0.54 * z - 0.10 * v;

          const land1 = Math.hypot(u + 0.16, v + 0.18) < 0.42 && Math.sin(u * 9 + v * 5) > -0.35;
          const land2 = Math.hypot(u - 0.26, v - 0.24) < 0.36 && Math.cos(u * 7 - v * 6) > -0.28;
          const polar = v < -0.78 || v > 0.82;

          let isBlack;
          if (polar) {
            isBlack = lum < 0.0;
          } else if (land1 || land2) {
            // Continents: hatched ink outline/fill distinguishing clearly from ocean
            const hatch = ((x + y) % 3 === 0) || bayer(x, y) > lum * 1.15;
            isBlack = lum < 0.12 ? true : (lum < 0.52 ? hatch : ((x + y) % 5 === 0));
          } else {
            // Ocean: airy wave dashes on lit side, stark black ink on night hemisphere
            const wave = (y % 4 === 0) && ((x + y) % 7 < 3);
            isBlack = lum < 0.05 ? true : (lum < 0.38 ? (bayer(x, y) > lum * 1.5 || wave) : (wave && lum < 0.60));
          }

          // Subtle crisp white cloud ribbon on lit side
          if (!polar && v > -0.52 && v < -0.36 && u > -0.58 && u < 0.22 && lum > 0.15) {
            if (Math.sin(u * 10) > -0.2) isBlack = false;
          }

          // Crisp Moon eclipse umbra oval surrounded by a sunlit white penumbra contrast band!
          if (shadowOn > 0.02) {
            const su = (x - (ecx - 5.2)) / (shadowR * (0.4 + 0.6 * shadowOn));
            const sv = (y - shadowY) / (shadowR * 0.90);
            const sd = su * su + sv * sv;
            if (sd < 0.62 && lum > -0.15) isBlack = true;
            else if (sd < 1.15 && lum > -0.10) isBlack = bayer(x, y) > 0.58;
          }

          plot(x, y, isBlack ? BLACK : WHITE);
        }
      }
      // Crisp bright white crescent highlight hugging sunward left edge of Earth
      for (let i = -18; i <= 18; i++) {
        const a = Math.PI + i * 0.055;
        if (shadowOn > 0.65 && Math.abs(i) < 5) continue;
        plot(ecx + Math.cos(a) * (er - 1.5), ecy + Math.sin(a) * (er - 1.5), WHITE);
      }
    }, BLACK, 3);

    // Center: Small gray cratered Moon sphere on sliding brass carriage
    stamp(() => {
      const mx = Math.round(moonX), my = Math.round(moonY);
      box(mx - 2, my + 8, 5, baseY + 2 - (my + 8), (x, y) => x < mx ? WHITE : BLACK);
      box(mx - 7, baseY - 1, 14, 7, (x, y) => y <= baseY + 1 && x < mx + 3 ? WHITE : BLACK);
    }, BLACK, 2);

    const mr = 12.0;
    stamp(() => {
      for (let y = Math.floor(moonY - mr); y <= Math.ceil(moonY + mr); y++) {
        for (let x = Math.floor(moonX - mr); x <= Math.ceil(moonX + mr); x++) {
          const u = (x - moonX) / mr, v = (y - moonY) / mr;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          let lum = -0.82 * u + 0.44 * z - 0.12 * v;
          // Distinct lunar craters
          if (Math.hypot(u - 0.12, v + 0.25) < 0.22) lum -= 0.30;
          if (Math.hypot(u + 0.25, v - 0.30) < 0.18) lum -= 0.28;
          let isBlack = bayer(x, y) > lum * 1.15;
          if (u < -0.74 && z > 0.15) isBlack = false;
          plot(x, y, isBlack ? BLACK : WHITE);
        }
      }
    }, BLACK, 3);

    // Subtle eclipse peak glint on edge of Earth when total eclipse aligns
    if (shadowOn > 0.78) {
      glint(ecx - 22, ecy - 2, 5);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solar_eclipse_model_mono;
},
function(){
const obsidian_eclipse_buckler_mono = (() => {
  // 日食の輪が輝く黒曜の小円盾　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin), y1 = Math.min(N - 4, yMax);
    const x0 = Math.max(3, xMin), x1 = Math.min(N - 4, xMax);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const val = layer[idx];
        if (!val) continue;
        main[idx] = val;
        if (r > 0 && (!layer[idx - 1] || !layer[idx + 1] || !layer[idx - N] || !layer[idx + N])) {
          for (let k = 0; k < offs.length; k++) {
            const ni = (y + offs[k][1]) * N + (x + offs[k][0]);
            if (!layer[ni]) main[ni] = edgeCol;
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function glint(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
      if (Math.abs(i) <= Math.floor(r * 0.5)) {
        plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
        plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 3) plot(cx + dx, cy + dy, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
    plot(cx - 1, cy - 1, WHITE); plot(cx + 1, cy + 1, WHITE);
  }

  // Precompute static shield layers & per-pixel lookup tables for crisp fast frames
  const cx = 76, cy = 76;
  const rx = 50, ry = 53;
  const baseBuf = new Uint32Array(N * N);
  const ringPx = [];
  const discPx = [];
  const innerRimPx = [];
  const bossPx = [];
  const bossTopPx = [];

  (function prebuild() {
    // 3D forged rim side wall
    stamp(() => {
      for (let y = 14; y <= 142; y++) {
        for (let x = 18; x <= 140; x++) {
          const u = (x - (cx + 5.2)) / (rx + 2.2);
          const v = (y - (cy + 4.8)) / (ry + 1.4);
          if (u * u + v * v <= 1) {
            const stripe = (u > 0.45 || v > 0.55) ? ((x + y) % 5 === 0) : ((x + y) % 3 === 0);
            plot(x, y, stripe ? WHITE : BLACK);
          }
        }
      }
    }, BLACK, 3);

    // Outer corona ring mask & outline stamped once
    stamp(() => {
      for (let y = 11; y <= 143; y++) {
        for (let x = 11; x <= 143; x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const r = Math.hypot(u, v);
          const ang = Math.atan2(v, u);
          const flare = Math.pow(Math.max(0, Math.cos(ang * 6)), 4) * 0.14;
          if (r > 1.02 + flare || r < 0.72) continue;
          let lum = 0.62 - 0.30 * u - 0.30 * v;
          if (r > 0.80 && r < 0.94) lum += 0.25;
          else if (r <= 0.80) lum -= 0.25;
          const flags = (Math.abs(r - 0.87) < 0.015 ? 1 : 0) | (r > 1.0 ? 2 : 0);
          ringPx.push(y * N + x, ang, lum, bayer(x, y), flags);
          plot(x, y, WHITE);
        }
      }
    }, BLACK, 3);

    // Obsidian face disc mask & outline stamped once
    stamp(() => {
      for (let y = 24; y <= 128; y++) {
        for (let x = 25; x <= 127; x++) {
          const u = (x - cx) / (rx * 0.77);
          const v = (y - cy) / (ry * 0.77);
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const r = Math.sqrt(d2);
          const ang = Math.atan2(v, u);
          const sectorPos = ((ang + Math.PI) / (Math.PI * 2)) * 8;
          const facetEdge = Math.abs(sectorPos - Math.round(sectorPos)) < 0.045 && r > 0.44 && r < 0.94;
          const oddFacet = (Math.floor(sectorPos) & 1) === 1;
          const flags = (r > 0.80 ? 1 : 0)
            | (facetEdge && (oddFacet || r < 0.75) ? 2 : 0)
            | (oddFacet && r > 0.45 && ((x - y) % 5 === 0) && bayer(x, y) < 0.35 ? 4 : 0);
          discPx.push(y * N + x, ang, u * 0.72 + v * 0.69, u < 0.65 && v < 0.65 ? 1 : 0, bayer(x, y), flags);
          plot(x, y, BLACK);
        }
      }
    }, BLACK, 3);

    for (let i = 0; i < 120; i++) {
      const a = i / 120 * Math.PI * 2;
      const ix = Math.round(cx + Math.cos(a) * rx * 0.72);
      const iy = Math.round(cy + Math.sin(a) * ry * 0.72);
      innerRimPx.push(iy * N + ix, a, i & 1);
    }

    // Raised central obsidian boss dome stamped once into bossTopPx layer so it sits atop discPx
    const saveDisc = main.slice();
    main.fill(0);
    stamp(() => {
      const brx = 17, bry = 18.2;
      for (let y = cy - 20; y <= cy + 20; y++) {
        for (let x = cx - 20; x <= cx + 20; x++) {
          const u = (x - cx) / brx, v = (y - cy) / bry;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const ang = Math.atan2(v, u);
          if (d2 > 0.68) {
            bossPx.push(y * N + x, ang, bayer(x, y) < 0.62 ? 1 : 0);
            plot(x, y, WHITE);
          } else {
            const spec = Math.hypot(u + 0.32, v + 0.34) < 0.28 && Math.hypot(u + 0.16, v + 0.18) > 0.20;
            plot(x, y, spec ? WHITE : BLACK);
          }
        }
      }
      plot(cx - 5, cy - 6, WHITE);
      plot(cx - 6, cy - 5, WHITE);
      plot(cx - 7, cy - 4, WHITE);
    }, BLACK, 3);
    for (let i = 0; i < main.length; i++) {
      if (main[i]) bossTopPx.push(i, main[i]);
    }
    main.set(saveDisc);

    baseBuf.set(main);
  })();

  function drawScene(t) {
    const ph = t / P * Math.PI * 2;
    const flashA = ph - Math.PI * 0.5;
    const shift = Math.sin(ph) * 0.14;
    main.set(baseBuf);

    // Outer corona ring with blazing racing comet flash
    for (let i = 0; i < ringPx.length; i += 5) {
      const ang = ringPx[i + 1];
      let d = flashA - ang;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      const da = d < 0 ? -d : d;
      const comet = da < 0.62 ? 1 - da / 0.62 : 0;
      const trail = (d > 0 && d < 1.25) ? (1 - d / 1.25) * 0.55 : 0;
      let lum = ringPx[i + 2] + comet * comet * 0.85 + trail * 0.58;
      const f = ringPx[i + 4];
      if ((f & 2) && comet > 0.18) lum += 0.35;
      let isBlack = ringPx[i + 3] > lum;
      if ((f & 1) && comet < 0.35) isBlack = true;
      main[ringPx[i]] = isBlack ? BLACK : WHITE;
    }

    // 4 cardinal sculpted diamond rivet studs
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5;
      const rxp = cx + Math.cos(a) * rx * 0.88;
      const ryp = cy + Math.sin(a) * ry * 0.88;
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const md = Math.abs(dx) + Math.abs(dy);
        if (md === 4) plot(rxp + dx, ryp + dy, BLACK);
        else if (md < 4) plot(rxp + dx, ryp + dy, (dx + dy <= 0) ? WHITE : BLACK);
      }
    }

    // Obsidian face disc with sliding diagonal glass reflection & eclipse rim light
    for (let i = 0; i < discPx.length; i += 6) {
      const ang = discPx[i + 1];
      let d = ang - flashA;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      const da = d < 0 ? -d : d;
      const f = discPx[i + 5];
      if ((f & 1) && da < 0.72) {
        main[discPx[i]] = WHITE;
        continue;
      }
      const diag = discPx[i + 2] - shift;
      const slashMain = Math.abs(diag + 0.30) < 0.12 && discPx[i + 3];
      if (slashMain) {
        main[discPx[i]] = discPx[i + 4] > 0.85 ? BLACK : WHITE;
        continue;
      }
      if (Math.abs(diag - 0.31) < 0.045 || (f & 6)) {
        main[discPx[i]] = WHITE;
        continue;
      }
      main[discPx[i]] = BLACK;
    }

    for (let i = 0; i < innerRimPx.length; i += 3) {
      let d = innerRimPx[i + 1] - flashA;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      const da = d < 0 ? -d : d;
      main[innerRimPx[i]] = (da < 1.1 || innerRimPx[i + 2] === 0) ? WHITE : BLACK;
    }

    for (let i = 0; i < bossTopPx.length; i += 2) {
      main[bossTopPx[i]] = bossTopPx[i + 1];
    }
    for (let i = 0; i < bossPx.length; i += 3) {
      let d = bossPx[i + 1] - flashA;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      const da = d < 0 ? -d : d;
      main[bossPx[i]] = (da < 1.4 || bossPx[i + 2]) ? WHITE : BLACK;
    }

    // Blazing 4-point flash star riding right along outer golden eclipse ring
    const fx = cx + Math.cos(flashA) * rx * 0.91;
    const fy = cy + Math.sin(flashA) * ry * 0.91;
    glint(fx, fy, 10);
    // Secondary trailing diamond sparkle
    const ta = flashA - 0.56;
    glint(cx + Math.cos(ta) * rx * 0.91, cy + Math.sin(ta) * ry * 0.91, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return obsidian_eclipse_buckler_mono;
},
function(){
const akashi_egg_dumplings_mono = (() => {
  // 斜め下駄に並ぶ出汁の明石焼き　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function box(x, y, w, h, c) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) {
      plot(x + dx, y + dy, typeof c === "function" ? c(x + dx, y + dy) : c);
    }
  }
  function fillPoly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          plot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin), y1 = Math.min(N - 4, yMax);
    const x0 = Math.max(3, xMin), x1 = Math.min(N - 4, xMax);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const val = layer[idx];
        if (!val) continue;
        main[idx] = val;
        if (r > 0 && (!layer[idx - 1] || !layer[idx + 1] || !layer[idx - N] || !layer[idx + N])) {
          for (let k = 0; k < offs.length; k++) {
            const ni = (y + offs[k][1]) * N + (x + offs[k][0]);
            if (!layer[ni]) main[ni] = edgeCol;
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function drawScene(t) {
    const ph = t / P * Math.PI * 2;

    // Ground woodcut hatched shadow beneath geta board & dipping bowl
    stamp(() => {
      box(18, 129, 86, 8, (x, y) => (y % 2 === 0 || (x + y) % 3 === 0) ? BLACK : 0);
      box(98, 131, 42, 8, (x, y) => (y % 2 === 0 || (x & 1) === 0) ? BLACK : 0);
    }, 0, 0);

    // Classic slanted lacquered wooden geta serving board (left taller leg, right shorter leg)
    stamp(() => {
      // Back tall wooden leg
      box(23, 94, 14, 34, (x, y) => x <= 26 ? WHITE : ((x + y) % 3 === 0 ? WHITE : BLACK));
      // Front short wooden leg
      box(84, 110, 14, 20, (x, y) => x <= 87 ? WHITE : BLACK);

      // Slanted top wooden plank surface
      fillPoly([[16, 66], [83, 45], [115, 79], [36, 110]], (x, y) => {
        const u = (x - 16) / 99;
        const grain = ((x + y * 2) % 11 === 0);
        if (y < 54 || (x < 32 && y < 78)) return WHITE;
        if (grain) return BLACK;
        return bayer(x, y) < (0.70 - u * 0.25) ? WHITE : BLACK;
      });
      // Thick beveled left & front lacquer sides
      fillPoly([[16, 66], [36, 110], [36, 119], [16, 77]], (x, y) => (y % 3 === 0 ? WHITE : BLACK));
      fillPoly([[36, 110], [115, 79], [115, 88], [36, 119]], (x, y) => (y % 4 === 0 && x < 78 ? WHITE : BLACK));
      // Crisp bright lacquer specular ridge line along upper front edge
      for (let i = 0; i <= 79; i++) {
        const lx = 36 + i;
        const ly = 110 - i * 31 / 79;
        plot(lx, ly, WHITE);
        plot(lx, ly + 1, WHITE);
      }
    }, BLACK, 3);

    // 6 fluffy golden-white Akashiyaki egg balls (2 neat rows x 3 on slanted plank)
    const balls = [
      { x: 41, y: 61, s: 0.0 },
      { x: 61, y: 54, s: 0.9 },
      { x: 82, y: 49, s: 1.8 },
      { x: 52, y: 82, s: 2.6 },
      { x: 73, y: 75, s: 3.5 },
      { x: 94, y: 68, s: 4.4 }
    ];
    for (const b of balls) {
      const wob = Math.sin(ph * 2 + b.s);
      const rx = 12.2 + wob * 1.1;
      const ry = 10.6 - wob * 1.0;
      const cy = b.y + wob * 1.1;
      stamp(() => {
        for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
          for (let x = Math.floor(b.x - rx - 1); x <= Math.ceil(b.x + rx + 1); x++) {
            const u = (x - b.x) / rx, v = (y - cy) / ry;
            const d2 = u * u + v * v;
            if (d2 > 1) continue;
            const z = Math.sqrt(1 - d2);
            let lum = 0.28 + 0.85 * Math.max(0, -0.45 * u - 0.56 * v + 0.65 * z);
            // Soft toasted shadow crescent along bottom curve
            if (v > 0.52) lum -= 0.25;
            const spec = Math.hypot(u + 0.30 - wob * 0.07, v + 0.34) < 0.26;
            const isBlack = !spec && bayer(x, y) > lum * 1.15;
            plot(x, y, isBlack ? BLACK : WHITE);
          }
        }
      }, BLACK, 3);
    }

    // Small indigo ceramic dashi dipping bowl (front-right)
    stamp(() => {
      const bx = 114, by = 102;
      // Curved ceramic exterior wall (bold woodcut vertical shading!)
      for (let y = by; y <= by + 29; y++) {
        const v = (y - by) / 29;
        const hw = 25.5 - Math.pow(v, 1.45) * 9.5;
        for (let x = Math.floor(bx - hw); x <= Math.ceil(bx + hw); x++) {
          const u = (x - bx) / hw;
          // Crisp ceramic reflection band on sunlit left side + dark ink right side
          let isBlack;
          if (u > -0.78 && u < -0.52 && y > by + 4 && y < by + 23) isBlack = false;
          else if (u < -0.22) isBlack = bayer(x, y) > 0.45;
          else isBlack = bayer(x, y) > 0.14;
          // Clean white decorative horizontal band near bowl foot
          if (y === by + 22 || y === by + 23) isBlack = u > 0.05;
          // Subtle vertical handmade pottery rib ticks
          if (((x - bx) % 5 === 0) && u > -0.3 && u < 0.55 && y < by + 21) isBlack = true;
          plot(x, y, isBlack ? BLACK : WHITE);
        }
      }
      // Foot ring base
      box(bx - 12, by + 29, 24, 5, (x, y) => x < bx - 4 && y < by + 32 ? WHITE : BLACK);

      // Angled open oval rim revealing gently rippling hot dashi broth
      for (let y = by - 11; y <= by + 10; y++) {
        for (let x = bx - 25; x <= bx + 25; x++) {
          const u = (x - bx) / 24.5, v = (y - by) / 9.8;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          if (d2 > 0.72) {
            plot(x, y, v < 0 ? BLACK : WHITE);
          } else {
            // Rippling translucent broth surface (airy horizontal wave dashes)
            const rip = Math.sin(u * 7 + ph * 2);
            const dark = rip < -0.25 && ((x + y) % 2 === 0);
            plot(x, y, dark ? BLACK : WHITE);
          }
        }
      }
      // Floating crisp chopped green-onion (negi) rings in dashi broth!
      const bob = Math.sin(ph) * 1.4;
      const negis = [
        [bx - 7, by + bob],
        [bx + 4, by - 1.5 - bob * 0.6],
        [bx + 12, by + 1.5 + bob * 0.5]
      ];
      for (const [nx, ny] of negis) {
        box(nx - 2, ny - 2, 5, 5, BLACK);
        box(nx - 1, ny - 1, 3, 3, WHITE);
        plot(nx, ny, BLACK);
      }
    }, BLACK, 3);

    // 3 curling crisp white steam ribbons framed with delicate black ink outlines
    function steamCurl(bx, yBase, h, seed) {
      stamp(() => {
        for (let k = 0; k < h; k++) {
          const cyc = (k - Math.floor(t * 0.7) + seed * 8 + 96) % 24;
          if (cyc >= 17) continue;
          const sx = bx + Math.sin(k * 0.24 - ph * 2 + seed) * 4.5;
          const sy = yBase - k;
          if (sy < 15) continue;
          const w = cyc < 13 ? 3 : 2;
          for (let dx = 0; dx < w; dx++) plot(sx + dx, sy, WHITE);
        }
      }, BLACK, 1);
    }
    steamCurl(48, 41, 25, 0);
    steamCurl(77, 36, 20, 1);
    steamCurl(114, 86, 30, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return akashi_egg_dumplings_mono;
},
function(){
const linen_drawstring_bread_bag_mono = (() => {
  // 口紐をキュッと絞るリネン保存袋　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function box(x, y, w, h, c) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) plot(x + dx, y + dy, c);
  }
  function stroke(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) plot(x, y, c);
      else {
        const rr = Math.ceil(rad);
        for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) plot(x + dx, y + dy, c);
        }
      }
    }
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin - r), y1 = Math.min(N - 4, yMax + r);
    const x0 = Math.max(3, xMin - r), x1 = Math.min(N - 4, xMax + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * N + x;
        if (layer[idx]) {
          main[idx] = layer[idx];
          continue;
        }
        if (r > 0) {
          for (let k = 0; k < offs.length; k++) {
            if (layer[(y + offs[k][1]) * N + (x + offs[k][0])]) {
              main[idx] = edgeCol;
              break;
            }
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function drawScene(t) {
    const ph = t / P * Math.PI * 2;
    const cinch = 0.5 - 0.5 * Math.cos(ph);
    const sway = Math.sin(ph) * 3.2;
    const cx = 78;
    const neckY = 53;
    const neckHalf = 26.5 - cinch * 6.5;

    // Hatched ground contact shadow
    stamp(() => {
      for (let y = 130; y <= 140; y++) {
        for (let x = 32; x <= 124; x++) {
          const u = (x - cx) / 44.5, v = (y - 135) / 5.5;
          if (u * u + v * v <= 1 && (y % 2 === 0 || (x + y) % 3 === 0)) plot(x, y, BLACK);
        }
      }
    }, 0, 0);

    // Dark recessed interior mouth opening behind front ruffle collar
    stamp(() => {
      for (let y = 20; y <= neckY; y++) {
        const v = (y - 20) / (neckY - 20);
        const hw = (neckHalf + 16.5 * (1 - v)) + Math.sin(v * 3.1) * 2.5;
        for (let x = Math.floor(cx - hw + sway * (1 - v)); x <= Math.ceil(cx + hw + sway * (1 - v)); x++) {
          const u = (x - (cx + sway * (1 - v))) / hw;
          if (v < 0.35 + 0.12 * Math.sin(u * 10)) continue;
          const hatch = v < 0.68 && ((x + y) % 3 === 0);
          plot(x, y, hatch ? WHITE : BLACK);
        }
      }
    }, BLACK, 3);

    // Main plump unbleached linen bread bag body + blooming scalloped top ruffle
    stamp(() => {
      for (let y = neckY; y <= 133; y++) {
        const v = (y - neckY) / (133 - neckY);
        let hw;
        if (v < 0.25) hw = neckHalf + (v / 0.25) * (43.0 - neckHalf);
        else if (v < 0.80) hw = 43.0 + Math.sin((v - 0.25) / 0.55 * Math.PI) * (4.0 + cinch * 2.2);
        else hw = 43.0 - Math.pow((v - 0.80) / 0.20, 1.5) * 9.5;

        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (Math.abs(u) > 1) continue;
          const z = Math.sqrt(1 - u * u);
          if (v > 0.90 && y > 126 + z * 7.2) continue;

          // Warm bright left sunlit linen with gather pleat folds fanning below drawstring
          let lum = 0.44 + 0.62 * Math.max(0, -0.46 * u + 0.68 * z - 0.22 * v);
          if (v < 0.48) {
            const pleat = Math.sin(u * 11.5) * (1 - v / 0.48) * (0.20 + cinch * 0.16);
            lum += pleat;
          }
          // Subtle rustic woven linen canvas crosshatch texture
          const weft = ((y % 4 === 0) && ((x + y) % 2 === 0)) || ((x % 6 === 0) && (y % 2 === 0) && u > 0.05);
          let isBlack = bayer(x, y) > lum * 1.08;
          if (weft && lum < 0.82 && lum > 0.35 && bayer(x, y) > 0.35) isBlack = true;
          // Crisp dark gathering pleat creases
          if (v < 0.42 && Math.abs(Math.sin(u * 11.5) + 0.92) < 0.14 && (v > 0.06)) isBlack = true;
          // Vertical stitched side seams
          if (Math.abs(u) > 0.88 && (y % 6 < 3)) isBlack = true;
          plot(x, y, isBlack ? BLACK : WHITE);
        }
      }

      // Blooming pleated ruffle collar above drawstring neck
      for (let y = 20; y <= neckY + 2; y++) {
        const v = (y - 20) / (neckY + 2 - 20);
        const flare = (1 - v) * (19.5 + cinch * 3.2);
        const hw = neckHalf + flare;
        const ox = sway * (1 - v);
        for (let x = Math.floor(cx - hw + ox); x <= Math.ceil(cx + hw + ox); x++) {
          const u = (x - (cx + ox)) / hw;
          const waveTop = Math.sin(u * 10 + ph * 0.5) * 3.2 + Math.cos(u * 5) * 1.8;
          if (y < 26 + waveTop) continue;
          const pleat = Math.sin(u * 11.0);
          let lum = 0.72 - 0.25 * u + pleat * 0.28 - v * 0.18;
          let isBlack = bayer(x, y) > lum * 1.12;
          if (Math.abs(pleat + 0.85) < 0.15 && v > 0.2) isBlack = true;
          plot(x, y, isBlack ? BLACK : WHITE);
        }
      }
    }, BLACK, 3);

    // Embroidered golden-ochre wheat ear motif centered cleanly on front belly
    const wy = 96 + Math.round(cinch * 1.5);
    stamp(() => {
      // Gently curved stalk
      stroke(72, wy + 16, 83, wy - 15, WHITE, 3);
      stroke(72, wy + 16, 83, wy - 15, BLACK, 1);
      // Paired plump embroidered wheat kernels along stalk
      for (let i = 0; i < 4; i++) {
        const kx = 74.5 + i * 2.4;
        const ky = wy + 8.5 - i * 6.5;
        // Left grain kernel
        for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 2; dx++) {
          if (dx * dx / 9 + dy * dy / 5 <= 1) plot(kx - 5 + dx, ky + dy, WHITE);
        }
        // Right grain kernel
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 3; dx++) {
          if (dx * dx / 9 + dy * dy / 5 <= 1) plot(kx + 4 + dx, ky - 2 + dy, WHITE);
        }
      }
      // Top wheat awns / whiskers
      stroke(83, wy - 15, 86, wy - 22, BLACK, 1);
      stroke(82, wy - 14, 77, wy - 21, BLACK, 1);
    }, BLACK, 2);

    // Bold braided cotton drawstring cord collar + knotted side pull loops!
    const pullX = Math.round(cinch * 6.0);
    stamp(() => {
      for (let x = Math.floor(cx - neckHalf - 1); x <= Math.ceil(cx + neckHalf + 1); x++) {
        const u = (x - cx) / (neckHalf + 1);
        const curve = Math.sqrt(Math.max(0, 1 - u * u)) * 4.5;
        const yy = neckY + curve;
        const twist = ((x + Math.round(cinch * 4)) % 6) < 2;
        plot(x, yy - 2, WHITE);
        plot(x, yy - 1, twist ? BLACK : WHITE);
        plot(x, yy, twist ? WHITE : BLACK);
        plot(x, yy + 1, BLACK);
        plot(x, yy + 2, BLACK);
      }
      // Center chunky knot bun
      for (let dy = -4; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        if (dx * dx / 25 + dy * dy / 22 <= 1) {
          plot(cx + dx, neckY + 4 + dy, (dx + dy < -1 || (dx === 0 && dy === 0)) ? WHITE : BLACK);
        }
      }

      // Left pull cord loop & swaying knotted tail
      const lxEnd = cx - neckHalf - 10 - pullX;
      const lyEnd = neckY + 19 + cinch * 4.5 + sway * 1.4;
      stroke(cx - neckHalf, neckY + 1, lxEnd, neckY + 8, BLACK, 5);
      stroke(cx - neckHalf, neckY, lxEnd, neckY + 7, WHITE, 2);
      stroke(lxEnd, neckY + 8, lxEnd + 5, lyEnd, BLACK, 5);
      stroke(lxEnd, neckY + 7, lxEnd + 4, lyEnd, WHITE, 2);
      box(lxEnd + 3, lyEnd - 1, 5, 5, WHITE);

      // Right pull cord loop & swaying knotted tail
      const rxEnd = cx + neckHalf + 10 + pullX;
      const ryEnd = neckY + 19 + cinch * 4.5 - sway * 1.4;
      stroke(cx + neckHalf, neckY + 1, rxEnd, neckY + 8, BLACK, 5);
      stroke(cx + neckHalf, neckY, rxEnd, neckY + 7, WHITE, 2);
      stroke(rxEnd, neckY + 8, rxEnd - 5, ryEnd, BLACK, 5);
      stroke(rxEnd, neckY + 7, rxEnd - 4, ryEnd, WHITE, 2);
      box(rxEnd - 7, ryEnd - 1, 5, 5, WHITE);

      // Delicate dangling center bow ends
      stroke(cx - 2, neckY + 9, cx - 7 + sway, neckY + 25, BLACK, 4);
      stroke(cx - 2, neckY + 8, cx - 7 + sway, neckY + 24, WHITE, 1);
      stroke(cx + 2, neckY + 9, cx + 7 + sway, neckY + 23, BLACK, 4);
      stroke(cx + 2, neckY + 8, cx + 7 + sway, neckY + 22, WHITE, 1);
    }, BLACK, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return linen_drawstring_bread_bag_mono;
},
function(){
const weather_season_wheel_ui_mono = (() => {
  // 四季が巡る丸い季節ダイヤルUI　12fps・48コマ
  const N = 156;
  const P = 48;
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, xMin = N, yMin = N, xMax = 0, yMax = 0;

  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || iy < 6 || ix > N - 7 || iy > N - 7 || !c) return;
    cur[iy * N + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function stroke(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) plot(x, y, c);
      else {
        const rr = Math.ceil(rad);
        for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) plot(x + dx, y + dy, c);
        }
      }
    }
  }
  function stamp(draw, edgeCol = BLACK, radius = 3) {
    cur = layer;
    xMin = yMin = N;
    xMax = yMax = 0;
    draw();
    cur = main;
    if (xMax < xMin) return;
    const r = edgeCol ? radius : 0;
    const r2 = r * r + 0.7;
    const offs = [];
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= r2) offs.push([dx, dy]);
      }
    }
    const y0 = Math.max(3, yMin), y1 = Math.min(N - 4, yMax);
    const x0 = Math.max(3, xMin), x1 = Math.min(N - 4, xMax);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const val = layer[idx];
        if (!val) continue;
        main[idx] = val;
        if (r > 0 && (!layer[idx - 1] || !layer[idx + 1] || !layer[idx - N] || !layer[idx + N])) {
          for (let k = 0; k < offs.length; k++) {
            const ni = (y + offs[k][1]) * N + (x + offs[k][0]);
            if (!layer[ni]) main[ni] = edgeCol;
          }
        }
      }
    }
    for (let y = Math.max(0, yMin); y <= Math.min(N - 1, yMax); y++) {
      layer.fill(0, y * N + Math.max(0, xMin), y * N + Math.min(N, xMax + 1));
    }
  }

  function glint(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  function pointerAngle(t) {
    const q = Math.floor(t / 12);
    const local = t % 12;
    let frac = 0;
    if (local >= 7) {
      const u = (local - 7) / 5;
      frac = u < 0.8 ? (0.5 - 0.5 * Math.cos(u / 0.8 * Math.PI)) * 1.07 : 1.07 - (u - 0.8) / 0.2 * 0.07;
    }
    return (-Math.PI * 0.75) + (q + frac) * (Math.PI * 0.5);
  }

  function drawScene(t) {
    const cx = 78, cy = 77;
    const outerR = 57.5, innerR = 46.5;
    const activeQ = Math.floor(((t + 2) % P) / 12);
    const pAng = pointerAngle(t);

    // Offset drop shadow beneath circular bezel frame
    stamp(() => {
      for (let y = 22; y <= 142; y++) {
        for (let x = 20; x <= 138; x++) {
          const d = Math.hypot(x - cx, y - (cy + 5.5));
          if (d <= outerR + 1.5 && ((x + y) % 2 === 0)) plot(x, y, BLACK);
        }
      }
    }, 0, 0);

    // Ornate metallic circular bezel frame
    stamp(() => {
      for (let y = 17; y <= 138; y++) {
        for (let x = 18; x <= 138; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d > outerR || d < innerR - 0.5) continue;
          const u = dx / outerR, v = dy / outerR;
          let lum = 0.62 - 0.38 * u - 0.38 * v;
          if (d > innerR + 3.0 && d < outerR - 2.8) lum += 0.26;
          else if (d <= innerR + 2.4) lum -= 0.22;
          let isBlack = bayer(x, y) > lum;
          if (Math.abs(d - (innerR + 2.6)) < 0.8 || Math.abs(d - (outerR - 2.8)) < 0.8) isBlack = true;
          plot(x, y, isBlack ? BLACK : WHITE);
        }
      }
      // 4 cardinal jewel rivet studs
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5;
        const sx = cx + Math.cos(a) * 52.0;
        const sy = cy + Math.sin(a) * 52.0;
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.8) continue;
          plot(sx + dx, sy + dy, (d < 2.2 && dx + dy <= 1) ? WHITE : BLACK);
        }
      }
    }, BLACK, 3);

    // Four seasonal quadrant sectors with distinct textures & glowing active state!
    for (let y = cy - 47; y <= cy + 47; y++) {
      for (let x = cx - 47; x <= cx + 47; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= innerR) continue;
        // Bold ornate crosshair divider bars separating seasons
        if (Math.abs(dx) <= 3 || Math.abs(dy) <= 3) {
          const core = Math.abs(dx) <= 1 || Math.abs(dy) <= 1;
          main[y * N + x] = core ? WHITE : BLACK;
          continue;
        }
        const q = dx < 0 ? (dy < 0 ? 0 : 3) : (dy < 0 ? 1 : 2);
        const lit = q === activeQ;
        let isBlack;
        if (lit) {
          // Active quadrant lights up crisp bright white with delicate outer glow frame!
          isBlack = d > innerR - 4.5 && d < innerR - 3.0 ? false : (d < innerR * 0.82 ? false : ((x + y) % 5 === 0));
        } else {
          // Inactive quadrants display distinct engraved woodblock patterns per season
          if (q === 0) isBlack = bayer(x, y) < 0.62; // Spring soft stipple
          else if (q === 1) isBlack = ((x + y) % 3 !== 0); // Summer diagonal rays
          else if (q === 2) isBlack = ((x % 2 === 0) || (y % 2 === 0)); // Autumn crosshatch
          else isBlack = (y % 2 === 0) || bayer(x, y) < 0.55; // Winter horizontal frost lines
        }
        main[y * N + x] = isBlack ? BLACK : WHITE;
      }
    }

    // Crisp seasonal emblems inside each quadrant (bold black-on-white when active, white-on-dark when inactive!)
    // 0: TL Spring — 5-petal sakura blossom
    {
      const sx = 55, sy = 54;
      const lit = activeQ === 0;
      const fg = lit ? BLACK : WHITE;
      const bg = lit ? WHITE : BLACK;
      stamp(() => {
        for (let i = 0; i < 5; i++) {
          const a = i * Math.PI * 2 / 5 - Math.PI * 0.5;
          const px0 = sx + Math.cos(a) * 7.2;
          const py0 = sy + Math.sin(a) * 7.2;
          for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
            if (dx * dx + dy * dy <= 16.5) plot(px0 + dx, py0 + dy, fg);
          }
        }
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9.5) plot(sx + dx, sy + dy, bg);
        }
      }, bg, lit ? 0 : 1);
    }

    // 1: TR Summer — radiant sun disc with 8 sharp rays
    {
      const sx = 101, sy = 54;
      const lit = activeQ === 1;
      const fg = lit ? BLACK : WHITE;
      const bg = lit ? WHITE : BLACK;
      stamp(() => {
        for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
          if (dx * dx + dy * dy <= 34) plot(sx + dx, sy + dy, fg);
        }
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          stroke(sx + Math.cos(a) * 8.2, sy + Math.sin(a) * 8.2, sx + Math.cos(a) * 12.2, sy + Math.sin(a) * 12.2, fg, 2);
        }
      }, bg, lit ? 0 : 1);
    }

    // 2: BR Autumn — crisp lobed maple leaf
    {
      const sx = 101, sy = 101;
      const lit = activeQ === 2;
      const fg = lit ? BLACK : WHITE;
      const bg = lit ? WHITE : BLACK;
      stamp(() => {
        stroke(sx, sy + 2, sx, sy + 11, fg, 2);
        stroke(sx, sy - 11, sx, sy + 4, fg, 5);
        stroke(sx - 10, sy - 3, sx + 10, sy - 3, fg, 4);
        stroke(sx - 8, sy - 6, sx, sy + 2, fg, 4);
        stroke(sx + 8, sy - 6, sx, sy + 2, fg, 4);
        stroke(sx - 6, sy + 4, sx, sy + 1, fg, 3);
        stroke(sx + 6, sy + 4, sx, sy + 1, fg, 3);
        stroke(sx, sy - 6, sx, sy + 3, bg, 1);
      }, bg, lit ? 0 : 1);
    }

    // 3: BL Winter — symmetrical 6-branch snow crystal
    {
      const sx = 55, sy = 101;
      const lit = activeQ === 3;
      const fg = lit ? BLACK : WHITE;
      const bg = lit ? WHITE : BLACK;
      stamp(() => {
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          const ca = Math.cos(a), sa = Math.sin(a);
          stroke(sx, sy, sx + ca * 11, sy + sa * 11, fg, 2);
          // Crisp tiny side chevron barbs on each crystal arm
          const mx = sx + ca * 6.5, my = sy + sa * 6.5;
          stroke(mx, my, mx + Math.cos(a + 0.7) * 4, my + Math.sin(a + 0.7) * 4, fg, 1);
          stroke(mx, my, mx + Math.cos(a - 0.7) * 4, my + Math.sin(a - 0.7) * 4, fg, 1);
        }
        plot(sx, sy, bg);
      }, bg, lit ? 0 : 1);
    }

    // Sleek sculpted rotating compass pointer needle + central dome hub boss
    stamp(() => {
      const tipX = cx + Math.cos(pAng) * 39.0;
      const tipY = cy + Math.sin(pAng) * 39.0;
      const sx = -Math.sin(pAng) * 4.8;
      const sy = Math.cos(pAng) * 4.8;
      stroke(cx + sx, cy + sy, tipX, tipY, WHITE, 3);
      stroke(cx - sx, cy - sy, tipX, tipY, BLACK, 3);
      stroke(cx, cy, tipX, tipY, WHITE, 1);

      // Ornate central hub boss cap
      for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.8) continue;
        if (d < 3.6) plot(cx + dx, cy + dy, WHITE);
        else plot(cx + dx, cy + dy, (dx + dy < 0 || d > 7.8) ? WHITE : BLACK);
      }
      plot(cx - 2, cy - 2, WHITE);
    }, BLACK, 2);

    // Subtle crisp sparkle popping at corner of active season quadrant
    const sparkLoc = [[45, 43], [111, 43], [111, 112], [45, 112]][activeQ];
    const localT = (t + 2) % 12;
    if (localT < 7) {
      glint(sparkLoc[0], sparkLoc[1], localT < 3 ? 6 : 3);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % P) + P) % P);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return weather_season_wheel_ui_mono;
}
]);
