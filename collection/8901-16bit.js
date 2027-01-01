window.pixelBatch("8901-16bit",[
function(){
const ui_lock_secure_16bit = (() => {
  // セキュリティ鍵 16bit (48コマ)
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const C = {
    K: hex("#1d1629"),
    B0: hex("#122659"),
    B1: hex("#1f408f"),
    B2: hex("#2d63c4"),
    B3: hex("#4989ea"),
    B4: hex("#7cc0ff"),
    B5: hex("#d2efff"),
    W: hex("#fffdf5"),
    M0: hex("#394669"),
    M1: hex("#5f74a3"),
    M2: hex("#98afd8"),
    M3: hex("#d5e5ff"),
    G0: hex("#6e3112"),
    G1: hex("#a85218"),
    G2: hex("#dc8920"),
    G3: hex("#f7bd34"),
    G4: hex("#ffe36e"),
    G5: hex("#fff6c2"),
    S0: hex("#5a6782"),
    S1: hex("#8d9ebd"),
    S2: hex("#c4d2eb"),
    S3: hex("#eef5ff"),
    KH: hex("#2b1921"),
  };

  function shieldHalfWidth(y, pad) {
    if (y < 9 + pad || y > 58 - pad) return -1;
    if (y <= 15 + pad) {
      const t = (y - (9 + pad)) / Math.max(1, 6);
      return Math.round((18 + 7 * t) - pad * 0.85);
    }
    if (y <= 32) {
      const t = (y - 15) / 17;
      return Math.round(25 - 1.5 * t - pad);
    }
    const t = (y - 32) / Math.max(1, 26 - pad);
    if (t >= 1) return 0;
    return Math.round(Math.max(0, (23.5 - pad) * Math.pow(1 - t, 0.72)));
  }

  function shieldTopY(x, pad) {
    const dx = Math.abs(x - 34);
    const maxW = 24 - pad;
    if (dx > maxW) return 999;
    if (dx < 8) return Math.round(8 + pad + dx * 0.28);
    return Math.round(10.2 + pad + (dx - 8) * 0.14);
  }

  function setPx(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function stampOutline(src, dst, edge) {
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) {
          dst[i] = edge;
        }
      }
    }
  }

  function drawStar(x, y, r, col) {
    setPx(buf, x, y, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      setPx(buf, x - k, y, c);
      setPx(buf, x + k, y, c);
      setPx(buf, x, y - k, c);
      setPx(buf, x, y + k, c);
    }
    if (r >= 3) {
      setPx(buf, x - 1, y - 1, col);
      setPx(buf, x + 1, y - 1, col);
      setPx(buf, x - 1, y + 1, col);
      setPx(buf, x + 1, y + 1, col);
    }
  }

  function drawShieldBase(sweep) {
    tmp.fill(0);
    // Outer metallic bezel
    for (let y = 7; y <= 59; y++) {
      const hw = shieldHalfWidth(y, 0);
      if (hw < 0) continue;
      for (let x = 34 - hw; x <= 34 + hw; x++) {
        if (y < shieldTopY(x, 0)) continue;
        const left = x < 34;
        let col = C.M1;
        if (y < 14) col = left ? C.M3 : C.M2;
        else if (x < 22) col = C.M2;
        else if (x > 46) col = C.M0;
        else if (y > 46) col = C.M0;
        else col = left ? C.M2 : C.M1;
        if (x === 34 - hw && y < 44) col = C.M3;
        if (x === 34 + hw && y > 16) col = C.M0;
        if (y === shieldTopY(x, 0) && x < 48) col = C.M3;
        setPx(tmp, x, y, col);
      }
    }
    stampOutline(tmp, buf, C.K);

    // Extra dark inner bevel lip + blue enamel face
    for (let y = 11; y <= 56; y++) {
      const hwOuter = shieldHalfWidth(y, 4);
      if (hwOuter < 0) continue;
      for (let x = 34 - hwOuter; x <= 34 + hwOuter; x++) {
        const ty = shieldTopY(x, 4);
        if (y < ty) continue;
        const edgeSide = x === 34 - hwOuter || x === 34 + hwOuter || y === ty;
        if (edgeSide) {
          setPx(buf, x, y, y < 22 && x < 36 ? C.B0 : C.K);
          continue;
        }
        // Subtle heraldic split + diagonal shading
        const rightSide = x >= 34;
        const dTop = (y - 12) / 44;
        const dX = (x - 14) / 40;
        const light = 1 - (dTop * 0.52 + dX * 0.38);
        let col;
        if (rightSide) {
          col = light > 0.62 ? C.B2 : light > 0.36 ? C.B1 : C.B0;
        } else {
          col = light > 0.72 ? C.B4 : light > 0.45 ? C.B3 : light > 0.24 ? C.B2 : C.B1;
        }
        // Inner vertical highlight ridge near top-left edge
        if (x === 34 - hwOuter + 2 && y > 14 && y < 38) col = C.B4;
        if (x === 34 + hwOuter - 2 && y > 18 && y < 44) col = C.B0;
        // Thin center crease
        if (x === 34 && y > 12 && y < 53) col = rightSide ? C.B1 : C.B2;

        // Subtle diamond embossing on corners
        if ((y === 15 || y === 16) && x >= 16 && x <= 52 && (x % 2 === 0)) {
          col = x < 34 ? C.B3 : C.B1;
        }

        // Diagonal glossy sheen sweep across blue shield
        const band = x + y * 0.85 - sweep;
        if (band >= -4 && band <= 4) {
          col = Math.abs(band) <= 1.2 ? C.B5 : C.B4;
        } else if (band > 7 && band <= 9) {
          col = C.B4;
        }

        setPx(buf, x, y, col);
      }
    }

    // Small steel rivets on the metallic shield rim
    const rivets = [
      [14, 15], [54, 15], [13, 30], [55, 30], [34, 55]
    ];
    for (const [rx, ry] of rivets) {
      setPx(buf, rx - 1, ry - 1, C.M0);
      setPx(buf, rx, ry - 1, C.M3);
      setPx(buf, rx - 1, ry, C.M2);
      setPx(buf, rx, ry, C.M0);
      setPx(buf, rx + 1, ry, C.K);
      setPx(buf, rx, ry + 1, C.K);
    }

    // Drop shadow behind padlock on shield
    for (let y = 31; y <= 49; y++) {
      for (let x = 25; x <= 45; x++) {
        if (y === 49 && (x < 27 || x > 43)) continue;
        setPx(buf, x, y, C.B0);
      }
    }
  }

  function drawPadlock(f) {
    // Steel shackle
    tmp.fill(0);
    for (let y = 17; y <= 32; y++) {
      for (let x = 25; x <= 43; x++) {
        const dx = x - 34;
        if (y < 26) {
          const dy = y - 26;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r < 4.7 || r > 8.6) continue;
          let col = C.S1;
          if (r > 7.1) col = dx < 0 ? C.S3 : C.S0;
          else if (r < 5.8) col = dx < 0 ? C.S0 : C.S2;
          else if (dx < 0 && y < 23) col = C.S3;
          else if (dx < -2) col = C.S2;
          else if (dx > 2) col = C.S1;
          else col = C.S2;
          setPx(tmp, x, y, col);
        } else {
          if (Math.abs(dx) >= 4.9 && Math.abs(dx) <= 8.5) {
            const left = dx < 0;
            const edge = Math.abs(Math.abs(dx) - 6.7);
            let col = C.S1;
            if (left) col = edge > 1 ? C.S2 : C.S3;
            else col = dx > 6.7 ? C.S0 : C.S2;
            if (y === 31) col = C.S0;
            setPx(tmp, x, y, col);
          }
        }
      }
    }
    stampOutline(tmp, buf, C.K);

    // Golden padlock body
    tmp.fill(0);
    const x0 = 23, x1 = 45, y0 = 30, y1 = 47;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((y === y0 || y === y1) && (x === x0 || x === x1)) continue;
        if (y === y0 + 1 && (x === x0 || x === x1) && false) continue;
        const innerX = x >= x0 + 2 && x <= x1 - 2;
        const innerY = y >= y0 + 2 && y <= y1 - 2;
        let col = C.G3;
        if (y === y0 || (y === y0 + 1 && innerX)) col = x < 39 ? C.G4 : C.G3;
        if (y === y0 && x >= 26 && x <= 38) col = C.G5;
        else if (y === y1) col = C.G0;
        else if (y === y1 - 1) col = C.G1;
        else if (x === x0 || x === x0 + 1) col = y < 41 ? C.G4 : C.G2;
        else if (x === x1 || x === x1 - 1) col = y < 34 ? C.G2 : C.G0;
        else if (innerX && innerY) {
          // Subtle horizontal brushed gold bands
          if (y >= 42) col = C.G1;
          else if (y >= 39) col = C.G2;
          else if (x < 29 && y < 36) col = C.G4;
          else col = (y % 4 === 0 && x > 28) ? C.G2 : C.G3;
        }
        // Subtle gleam pulse crossing the gold lock body
        const gl = x + y * 0.6 - ((f % 48) * 2.4 - 6);
        if (gl > 44 && gl < 48 && y > y0 && y < y1 - 1) {
          col = col === C.G0 || col === C.G1 ? C.G3 : C.G5;
        }
        setPx(tmp, x, y, col);
      }
    }
    stampOutline(tmp, buf, C.K);

    // Side recessed grip ridges on lock
    for (const ry of [35, 38, 41]) {
      setPx(buf, 25, ry, C.G1);
      setPx(buf, 43, ry, C.G0);
    }

    // Beveled keyhole
    for (let y = 34; y <= 43; y++) {
      for (let x = 31; x <= 37; x++) {
        const dx = x - 34, dy = y - 37;
        if (y <= 39 && dx * dx + dy * dy <= 7) {
          setPx(buf, x, y, C.KH);
        } else if (y >= 39 && y <= 43 && Math.abs(dx) <= 1) {
          setPx(buf, x, y, C.KH);
        }
      }
    }
    // Warm inner keyhole highlight rim (bottom-right rim catches top-left light)
    setPx(buf, 34, 34, C.G1);
    setPx(buf, 32, 35, C.G1);
    setPx(buf, 36, 39, C.G4);
    setPx(buf, 36, 41, C.G4);
    setPx(buf, 36, 42, C.G4);
    setPx(buf, 34, 44, C.G4);
    setPx(buf, 33, 36, C.G0);
    setPx(buf, 35, 36, C.G0);
    // Tiny lock gleam on keyhole top rim
    if (f >= 20 && f <= 26) {
      setPx(buf, 33, 35, C.W);
    }
  }

  function render(f) {
    buf.fill(0);
    const sweep = -10 + (f / 48) * 145;
    drawShieldBase(sweep);
    drawPadlock(f);

    // Corner sparkles synced with light sweep
    const t1 = (f + 4) % 48;
    if (t1 < 10) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][t1];
      if (r > 0) drawStar(52, 18, r, C.B5);
    }
    const t2 = (f + 28) % 48;
    if (t2 < 9) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0, 0][t2];
      if (r > 0) drawStar(26, 33, r, C.G5);
    }
    const t3 = (f + 38) % 48;
    if (t3 < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][t3];
      if (r > 0) drawStar(17, 41, r, C.B4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ui_lock_secure_16bit;
},
function(){
const ui_dark_mode_moon_16bit = (() => {
  // ダークモード 16bit (48コマ)
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const view = new Uint32Array(img.data.buffer);
  const grid = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const c32 = (h) => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const K = c32("#181326");
  const RING = [c32("#2a325c"), c32("#45548c"), c32("#788cc7"), c32("#b8cbf0"), c32("#eef5ff")];
  const SKY = [c32("#121736"), c32("#19214a"), c32("#232f63"), c32("#2f407d")];
  const MOON = [c32("#c4731d"), c32("#ea9e28"), c32("#ffcb3e"), c32("#ffe875"), c32("#fffad1")];
  const CRAT = c32("#d98b21");
  const STAR = [c32("#f0a82e"), c32("#ffe063"), c32("#fffbe0")];
  const DUST = [c32("#4f61a3"), c32("#8fa4db"), c32("#d8e4ff")];

  const CX = 34, CY = 34;

  function plot(arr, x, y, col) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) arr[y * N + x] = col;
  }

  function mergeLayer(edge) {
    for (let y = 2; y < N - 2; y++) {
      const r = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = r + x;
        if (layer[i]) grid[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) grid[i] = edge;
      }
    }
    layer.fill(0);
  }

  function drawBadge(f) {
    // Outer ring with metallic bevel
    for (let y = 7; y <= 61; y++) {
      for (let x = 7; x <= 61; x++) {
        const dx = x - CX, dy = y - CY;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 26.8) continue;
        const l = (-0.58 * dx - 0.68 * dy) / 26.8;
        if (d >= 22.8) {
          let ri = l > 0.55 ? 4 : l > 0.15 ? 3 : l > -0.25 ? 2 : l > -0.6 ? 1 : 0;
          if (d >= 25.5 && l < 0.2) ri = Math.max(0, ri - 1);
          if (d < 23.6 && l > 0.1) ri = Math.max(0, ri - 1);
          plot(layer, x, y, RING[ri]);
        } else {
          // Deep navy night sky with soft off-center glow around moon
          const mDist = Math.sqrt((dx + 3) * (dx + 3) + (dy - 1) * (dy - 1));
          const pulse = Math.sin(f * Math.PI / 24) * 1.4;
          let si = 0;
          if (mDist < 12.5 + pulse) si = 3;
          else if (mDist < 17.5 + pulse) si = 2;
          else if (mDist < 22 + pulse) si = 1;
          else si = 0;
          // Crisp dark inner shadow ring at top-left where bezel casts shadow
          if (d > 20.6 && dx + dy < 0) si = 0;
          else if (d > 21.4) si = 0;
          // Subtle Bayer pixel scatter at sky band transitions
          const bayer = ((x & 1) * 2 + ((x ^ y) & 1)) * 0.6;
          if (si > 0 && si < 3 && Math.abs(mDist - (si === 2 ? 17.5 : 12.5)) < 1.3 && bayer > 1.0) {
            si -= 1;
          }
          plot(layer, x, y, SKY[si]);
        }
      }
    }
    mergeLayer(K);

    // Subtle dark seam between ring and night sky
    for (let y = 10; y <= 58; y++) {
      for (let x = 10; x <= 58; x++) {
        const dx = x - CX, dy = y - CY;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d >= 22.0 && d < 22.9) plot(grid, x, y, K);
      }
    }

    // Subtle tiny cardinal studs on bezel rim
    const studs = [[34, 9], [34, 59], [9, 34], [59, 34]];
    for (const [sx, sy] of studs) {
      plot(grid, sx, sy, RING[4]);
      plot(grid, sx + 1, sy, RING[0]);
      plot(grid, sx, sy + 1, RING[0]);
    }
  }

  function drawBgDots(f) {
    const dots = [
      [21, 21, 0], [45, 47, 16], [33, 50, 28], [49, 25, 10],
      [22, 46, 36], [39, 17, 22]
    ];
    for (const [x, y, ph] of dots) {
      const t = (f + ph) % 48;
      const bright = t < 10 ? 2 : t < 24 ? 1 : 0;
      plot(grid, x, y, DUST[bright]);
      if (t >= 3 && t <= 6) {
        plot(grid, x - 1, y, DUST[0]);
        plot(grid, x + 1, y, DUST[0]);
        plot(grid, x, y - 1, DUST[0]);
        plot(grid, x, y + 1, DUST[0]);
      }
    }
  }

  function drawMoon(f) {
    const theta = Math.sin(f * Math.PI * 2 / 48) * 0.2 - 0.16;
    const bob = Math.round(Math.sin(f * Math.PI * 2 / 48) * 1.2);
    const ca = Math.cos(theta), sa = Math.sin(theta);
    const mx = 31.5, my = 34.5 + bob;
    const R = 13.8;
    const cutX = 6.2, cutY = -2.8, cutR = 11.4;

    for (let y = 17; y <= 52; y++) {
      for (let x = 14; x <= 49; x++) {
        const rx = (x - mx) * ca + (y - my) * sa;
        const ry = -(x - mx) * sa + (y - my) * ca;
        const dMain = Math.sqrt(rx * rx + ry * ry);
        if (dMain > R) continue;
        const dCut = Math.sqrt((rx - cutX) * (rx - cutX) + (ry - cutY) * (ry - cutY));
        if (dCut < cutR) continue;

        // Shading across crescent volume
        const edgeOuter = R - dMain;
        const edgeInner = dCut - cutR;
        const light = (-0.52 * (x - mx) - 0.65 * (y - my)) / R + 0.35;
        let mi = 2;
        if (edgeInner < 1.8) mi = ry > 2 ? 0 : 1;
        else if (edgeOuter < 1.5 && rx < 0 && ry < 6) mi = 4;
        else if (edgeOuter < 2.2 && ry > 5) mi = 0;
        else if (light > 0.72) mi = 4;
        else if (light > 0.42) mi = 3;
        else if (light > 0.08) mi = 2;
        else if (light > -0.25) mi = 1;
        else mi = 0;

        // Cute gentle crater dimples on the lower-left belly of the crescent
        const c1 = Math.hypot(rx + 6.5, ry - 4.2);
        const c2 = Math.hypot(rx + 1.8, ry - 8.6);
        const c3 = Math.hypot(rx + 8.6, ry + 1.2);
        if (c1 < 1.9 && c1 > 0.7) mi = Math.min(mi, 1);
        else if (c1 <= 0.7) mi = 1;
        if (c2 < 1.3) mi = Math.min(mi, 1);
        if (c3 < 1.0 && edgeOuter > 1.8) mi = Math.min(mi, 1);

        plot(layer, x, y, c1 < 1.5 && c1 > 0.8 ? CRAT : MOON[mi]);
      }
    }
    mergeLayer(K);
  }

  function drawTwinkleStar(cx, cy, r, tipCol) {
    // Soft outlined four-point star gem
    plot(layer, cx, cy, STAR[2]);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? tipCol : i === r - 1 ? STAR[1] : STAR[2];
      plot(layer, cx - i, cy, col);
      plot(layer, cx + i, cy, col);
      plot(layer, cx, cy - i, col);
      plot(layer, cx, cy + i, col);
    }
    if (r >= 3) {
      plot(layer, cx - 1, cy - 1, STAR[1]);
      plot(layer, cx + 1, cy - 1, STAR[1]);
      plot(layer, cx - 1, cy + 1, STAR[1]);
      plot(layer, cx + 1, cy + 1, STAR[1]);
    }
    if (r >= 5) {
      plot(layer, cx - 2, cy - 1, STAR[0]);
      plot(layer, cx + 2, cy - 1, STAR[0]);
      plot(layer, cx - 1, cy - 2, STAR[0]);
      plot(layer, cx + 1, cy - 2, STAR[0]);
      plot(layer, cx - 2, cy + 1, STAR[0]);
      plot(layer, cx + 2, cy + 1, STAR[0]);
      plot(layer, cx - 1, cy + 2, STAR[0]);
      plot(layer, cx + 1, cy + 2, STAR[0]);
    }
    mergeLayer(K);
  }

  function renderFrame(f) {
    grid.fill(0);
    layer.fill(0);
    drawBadge(f);
    drawBgDots(f);
    drawMoon(f);

    // Two primary stars twinkling smoothly in opposite phases
    const s1 = Math.sin(f * Math.PI * 2 / 48);
    const s2 = Math.sin((f + 24) * Math.PI * 2 / 48);
    const r1 = s1 > 0.55 ? 5 : s1 > -0.1 ? 4 : 3;
    const r2 = s2 > 0.5 ? 4 : s2 > -0.15 ? 3 : 2;
    drawTwinkleStar(44, 24, r1, r1 >= 5 ? STAR[2] : STAR[0]);
    drawTwinkleStar(42, 39, r2, r2 >= 4 ? STAR[2] : STAR[0]);

    // Tiny soft sparkle rim along upper-left edge of medallion
    if (f % 48 < 18) {
      const idx = f % 48;
      const sx = 17 + Math.round(idx * 0.5);
      const sy = 15 - Math.round(Math.sin(idx / 18 * Math.PI) * 3);
      plot(grid, sx, sy, RING[4]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(f);
    view.set(grid);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_dark_mode_moon_16bit;
},
function(){
const gui_party_badge_16bit = (() => {
  // パーティ編成 16bit (48コマ)
  const W = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = W;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(W, W);
  const dst = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W);
  const buf = new Uint32Array(W * W);

  const P = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const COL = {
    K: P("#1f162b"),
    G0: P("#6c3214"), G1: P("#a85618"), G2: P("#df9424"), G3: P("#ffcb3e"), G4: P("#fff09c"), G5: P("#fffbe0"),
    B0: P("#10224f"), B1: P("#1d3e8a"), B2: P("#2d63c4"), B3: P("#4c91ec"), B4: P("#89c9ff"),
    S0: P("#0e1a3a"), S1: P("#1a2f63"), S2: P("#29498f"),
    A0: P("#7ad7ff"), A1: P("#d8f6ff"),
    E0: P("#fff19e"), E1: P("#ffdf55"),
  };

  function put(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < W - 2 && y < W - 2) arr[y * W + x] = c;
  }

  function flushLayer(edge) {
    for (let y = 2; y < W - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (buf[i]) main[i] = buf[i];
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - W] || buf[i + W])) main[i] = edge;
      }
    }
    buf.fill(0);
  }

  function crestHalf(y, inset) {
    if (y < 9 + inset || y > 58 - inset) return -1;
    if (y <= 15) {
      const flared = 24 + (y <= 12 ? 2 : 1) - Math.abs(y - 11) * 0.4;
      return Math.round(flared - inset);
    }
    if (y <= 34) {
      const t = (y - 15) / 19;
      return Math.round(24 - 1.5 * t - inset);
    }
    const t = (y - 34) / Math.max(1, 24 - inset);
    if (t >= 1) return 0;
    return Math.round(Math.max(0, (22.5 - inset) * Math.pow(1 - t, 0.78)));
  }

  function crestTop(x, inset) {
    const dx = Math.abs(x - 34);
    if (dx > 27 - inset) return 999;
    if (dx <= 10) return Math.round(8 + inset + dx * 0.18);
    if (dx <= 20) return Math.round(9.8 + inset + (dx - 10) * 0.08);
    return Math.round(10.6 + inset - (dx - 20) * 0.25);
  }

  function drawCrest() {
    // Ornate gold outer frame
    for (let y = 7; y <= 59; y++) {
      const hw = crestHalf(y, 0);
      if (hw < 0) continue;
      for (let x = 34 - hw; x <= 34 + hw; x++) {
        const ty = crestTop(x, 0);
        if (y < ty) continue;
        const dx = x - 34;
        let col = COL.G2;
        if (y < 14) col = dx < 12 ? COL.G3 : COL.G2;
        if (y === ty && dx < 16) col = COL.G4;
        else if (y === ty + 1 && dx < 8) col = COL.G4;
        else if (x === 34 - hw && y < 44) col = COL.G4;
        else if (x === 34 + hw && y > 16) col = COL.G0;
        else if (y > 46) col = dx < 0 ? COL.G1 : COL.G0;
        else if (dx > 18) col = COL.G1;
        else if (dx < -18) col = COL.G3;
        put(buf, x, y, col);
      }
    }
    flushLayer(COL.K);

    // Royal blue inner shield face
    for (let y = 12; y <= 55; y++) {
      const hw = crestHalf(y, 4);
      if (hw < 0) continue;
      for (let x = 34 - hw; x <= 34 + hw; x++) {
        const ty = crestTop(x, 4);
        if (y < ty) continue;
        if (x === 34 - hw || x === 34 + hw || y === ty) {
          put(buf, x, y, COL.K);
          continue;
        }
        const light = 1 - ((y - 12) / 42) * 0.65 - (x - 14) / 44 * 0.25;
        let col = light > 0.72 ? COL.B4 : light > 0.48 ? COL.B3 : light > 0.26 ? COL.B2 : COL.B1;
        // Soft radial halo behind center hero
        const dd = Math.hypot(x - 34, y - 30);
        if (dd < 12) col = COL.B3;
        if (dd < 7) col = COL.B4;
        // Subtle bevel inner crease
        if (x === 34 - hw + 1 && y < 40) col = COL.B4;
        if (x === 34 + hw - 1 && y > 18) col = COL.B0;
        put(buf, x, y, col);
      }
    }

    // Small gold filigree crest pin at top center
    for (let y = 6; y <= 12; y++) {
      const hw = y === 6 ? 1 : y === 7 ? 3 : y <= 9 ? 4 : 3;
      for (let x = 34 - hw; x <= 34 + hw; x++) {
        put(buf, x, y, y <= 8 && x <= 34 ? COL.G4 : x > 35 ? COL.G1 : COL.G3);
      }
    }
    flushLayer(COL.K);
    // Corner studs on shoulders
    for (const [rx, ry] of [[12, 13], [56, 13], [34, 55]]) {
      put(main, rx, ry, COL.G5);
      put(main, rx + 1, ry, COL.G1);
      put(main, rx, ry + 1, COL.G0);
    }
  }

  function paintMember(cx, cy, scale, isCenter, glowAmt) {
    // Draw rounded RPG adventurer silhouette (head + shoulders/cape)
    const hr = Math.round(5.4 * scale);
    const sw = Math.round(8.2 * scale);
    const sh = Math.round(11.5 * scale);
    for (let y = cy - hr - 2; y <= cy + sh + 5; y++) {
      for (let x = cx - sw - 2; x <= cx + sw + 2; x++) {
        // Clip safely to inner blue shield
        const hw = crestHalf(y, 5);
        if (hw < 0 || Math.abs(x - 34) > hw || y <= crestTop(x, 5)) continue;
        const hx = x - cx, hy = y - cy;
        const inHead = hx * hx + hy * hy <= hr * hr;
        const by = y - (cy + hr + 1);
        let inBody = false;
        if (by >= 0 && by <= sh) {
          const bw = sw * Math.sin(Math.min(1, (by + 2) / (sh + 2)) * Math.PI * 0.65);
          inBody = Math.abs(hx) <= bw;
        }
        // Little cape spike for center leader
        if (isCenter && by >= 3 && by <= sh + 2 && Math.abs(hx) <= sw * 0.95 && Math.abs(hx) > sw * 0.4 && by > 7) {
          inBody = true;
        }
        // Side tuft / plume cue for left/right silhouettes
        const inPlume = !isCenter && cx < 34 && hx >= -hr - 2 && hx <= -hr + 1 && hy >= -3 && hy <= 1;
        const inHood = !isCenter && cx > 34 && hx >= hr - 1 && hx <= hr + 2 && hy >= -2 && hy <= 1;
        if (!inHead && !inBody && !inPlume && !inHood) continue;

        let col = isCenter ? COL.S1 : COL.S0;
        if (y < cy + 1 && x < cx + 2) col = isCenter ? COL.S2 : COL.S1;
        if (glowAmt > 0.55) col = COL.A0;
        else if (glowAmt > 0.25 && (hx < 1 || by < 2)) col = COL.B3;
        put(buf, x, y, col);
      }
    }
    const edgeCol = glowAmt > 0.65 ? COL.A1 : glowAmt > 0.25 ? COL.A0 : COL.K;
    flushLayer(edgeCol);
  }

  function drawStarEmblem(cx, cy, R, f) {
    const pulse = Math.sin(f * Math.PI * 2 / 48);
    const rr = R + (pulse > 0.55 ? 0.8 : pulse < -0.55 ? -0.3 : 0);
    const inner = rr * 0.44;
    for (let y = Math.floor(cy - rr - 1); y <= Math.ceil(cy + rr + 1); y++) {
      for (let x = Math.floor(cx - rr - 1); x <= Math.ceil(cx + rr + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const ang = Math.atan2(dy, dx) + Math.PI / 2;
        const sector = ((ang % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
        const half = Math.PI / 5;
        const t = Math.abs(sector - half) / half;
        const maxR = inner + (rr - inner) * Math.pow(t, 1.35);
        const d = Math.hypot(dx, dy);
        if (d > maxR) continue;
        // Faceted 3D gold star
        const sectorIdx = Math.floor((((ang + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 5)));
        let col = (sectorIdx % 2 === 0) ? COL.G3 : COL.G2;
        if (dy < -1 && dx < 2) col = (sectorIdx % 2 === 0) ? COL.G4 : COL.G3;
        if (dy > 2) col = (sectorIdx % 2 === 0) ? COL.G2 : COL.G1;
        if (d < 2.2) col = pulse > 0.2 ? COL.G5 : COL.G4;
        put(buf, x, y, col);
      }
    }
    flushLayer(COL.K);
    // Specular twinkle on top star tip
    if (f % 24 < 6) {
      const r = [0, 1, 2, 2, 1, 0][f % 24];
      put(main, cx, cy - 8, COL.G5);
      for (let k = 1; k <= r; k++) {
        put(main, cx - k, cy - 8, COL.E0);
        put(main, cx + k, cy - 8, COL.E0);
        put(main, cx, cy - 8 - k, COL.E0);
        put(main, cx, cy - 8 + k, COL.E0);
      }
    }
  }

  function render(f) {
    main.fill(0);
    buf.fill(0);
    drawCrest();

    // Sequential glow waves across Left -> Center -> Right party members
    const gL = Math.max(0, Math.sin(((f - 0) / 48) * Math.PI * 2));
    const gC = Math.max(0, Math.sin(((f - 16) / 48) * Math.PI * 2));
    const gR = Math.max(0, Math.sin(((f - 32) / 48) * Math.PI * 2));

    paintMember(22, 27, 0.85, false, gL);
    paintMember(46, 27, 0.85, false, gR);
    paintMember(34, 24, 1.0, true, gC);

    // Central golden badge star
    drawStarEmblem(34, 41, 10.5, f);

    // Bottom floating mini spark dots
    const t = f % 48;
    if (t >= 10 && t <= 16) {
      put(main, 19, 19, COL.A1);
      put(main, 18, 19, COL.A0);
      put(main, 20, 19, COL.A0);
      put(main, 19, 18, COL.A0);
      put(main, 19, 20, COL.A0);
    }
    if (t >= 34 && t <= 40) {
      put(main, 49, 20, COL.G5);
      put(main, 48, 20, COL.G3);
      put(main, 50, 20, COL.G3);
      put(main, 49, 19, COL.G3);
      put(main, 49, 21, COL.G3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    dst.set(main);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_party_badge_16bit;
},
function(){
const gui_guild_emblem_16bit = (() => {
  // ギルド紋章 16bit (36コマ)
  const S = 72;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const frameOut = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const part = new Uint32Array(S * S);

  const hx = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = hx("#22121f");
  const WOOD = [hx("#452116"), hx("#6e3620"), hx("#9b522c"), hx("#c47a44")];
  const BRASS = [hx("#632f11"), hx("#9c5416"), hx("#d98b24"), hx("#ffcb3e"), hx("#fff1a0"), hx("#fffce0")];
  const CLOTH = [hx("#470b1a"), hx("#6e1427"), hx("#991c2f"), hx("#c92a38"), hx("#e8484f")];
  const STEEL = [hx("#444f6b"), hx("#7686ab"), hx("#b0c0de"), hx("#ebf3ff")];
  const RUBY = [hx("#780e2b"), hx("#d62845"), hx("#ff8ca0")];

  function px(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function commit(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (part[i]) base[i] = part[i];
        else if (edge && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) base[i] = edge;
      }
    }
    part.fill(0);
  }

  function swayAt(y, f) {
    if (y <= 18) return 0;
    const flex = (y - 18) / 42;
    return Math.sin(f * Math.PI * 2 / 36 - y * 0.14) * 3.1 * flex * flex;
  }

  function drawBanner(f) {
    // Hanging brass cord at top
    for (let i = 0; i <= 14; i++) {
      const y = 7 + Math.round(i <= 7 ? (7 - i) * 0.9 : (i - 7) * 0.9);
      const x = 22 + i * 2;
      px(part, x, y, BRASS[3]);
      px(part, x + 1, y, BRASS[2]);
    }
    commit(K);

    // Velvet crimson banner with flowing folds & gold braided border
    for (let y = 16; y <= 58; y++) {
      const wave = swayAt(y, f);
      const half = y < 44 ? 19 : Math.round(19 - (y - 44) * 0.12);
      const cx = 36 + wave;
      for (let u = -half; u <= half; u++) {
        const x = Math.round(cx + u);
        // Swallowtail notched bottom shape
        const notchDepth = Math.abs(u) < 10 ? (10 - Math.abs(u)) * 0.9 : (Math.abs(u) - 10) * 0.45;
        if (y > 54 - notchDepth && Math.abs(u) < 14) continue;
        if (y > 58 - Math.max(0, 18 - Math.abs(u)) * 0.35 && Math.abs(u) >= 14) continue;

        const onBorder = Math.abs(u) >= half - 2 || y <= 18 ||
          (y > 51 - notchDepth && Math.abs(u) < 14) ||
          (y > 55 - Math.max(0, 18 - Math.abs(u)) * 0.35 && Math.abs(u) >= 14);

        if (onBorder) {
          let bi = 3;
          if (Math.abs(u) === half || y === 18) bi = 1;
          else if (u < -8 && y < 38) bi = 4;
          else if (u > 10) bi = 2;
          px(part, x, y, BRASS[bi]);
        } else {
          // Cloth fold shade influenced by wave slope
          const fold = Math.sin(u * 0.32 - f * Math.PI * 2 / 36 + y * 0.08);
          const vLight = 1 - (y - 16) / 48;
          let ci = 2;
          if (vLight > 0.72 && fold > -0.2) ci = 3;
          if (vLight > 0.8 && fold > 0.5) ci = 4;
          if (fold < -0.35) ci = Math.max(0, ci - 1);
          if (fold < -0.75 || y > 48) ci = Math.min(ci, 1);
          if (y > 50 && fold < -0.2) ci = 0;
          // Dark shadow directly under crossbar
          if (y === 19 || y === 20) ci = Math.min(ci, 1);
          // Subtle inner gold stitch line
          if (Math.abs(u) === half - 4 && y % 2 === 0 && y < 48) {
            px(part, x, y, BRASS[2]);
            continue;
          }
          px(part, x, y, CLOTH[ci]);
        }
      }
    }
    commit(K);

    // Three swinging golden tassels along bottom tips
    const tips = [[-16, 56], [0, 44], [16, 56]];
    for (const [u, by] of tips) {
      const tx = Math.round(36 + u + swayAt(by + 4, f));
      const swing = Math.round(Math.sin(f * Math.PI * 2 / 36 - u * 0.1) * 1.1);
      for (let k = 0; k < 5; k++) {
        const xx = tx + (k >= 3 ? swing : 0);
        const yy = by + k;
        if (k === 0) {
          px(part, xx - 1, yy, BRASS[2]);
          px(part, xx, yy, BRASS[4]);
          px(part, xx + 1, yy, BRASS[1]);
        } else {
          px(part, xx - 1, yy, BRASS[2]);
          px(part, xx, yy, BRASS[3]);
          px(part, xx + 1, yy, BRASS[1]);
        }
      }
    }
    commit(K);
  }

  function drawCrossbar() {
    // Wooden horizontal rod
    for (let x = 14; x <= 58; x++) {
      px(part, x, 13, WOOD[3]);
      px(part, x, 14, WOOD[2]);
      px(part, x, 15, WOOD[1]);
      px(part, x, 16, WOOD[0]);
    }
    // Gold end finials + mounting rings
    for (const fx of [11, 59]) {
      for (let y = 11; y <= 18; y++) {
        for (let x = fx - 1; x <= fx + 2; x++) {
          if ((y === 11 || y === 18) && (x === fx - 1 || x === fx + 2)) continue;
          const top = y <= 13 && x <= fx + 1;
          px(part, x, y, top ? BRASS[4] : y >= 17 ? BRASS[0] : x >= fx + 1 ? BRASS[2] : BRASS[3]);
        }
      }
    }
    for (const rx of [21, 50]) {
      for (let y = 12; y <= 17; y++) {
        px(part, rx, y, y < 14 ? BRASS[4] : BRASS[2]);
        px(part, rx + 1, y, BRASS[1]);
      }
    }
    commit(K);
    // Top center ring loop
    for (let y = 6; y <= 9; y++) {
      for (let x = 34; x <= 37; x++) {
        if (y > 6 && y < 9 && x > 34 && x < 37) continue;
        px(part, x, y, y === 6 ? BRASS[4] : BRASS[2]);
      }
    }
    commit(K);
  }

  function drawFeatherAndSword(f) {
    const cxShift = swayAt(35, f) * 0.65;
    const gleamPos = ((f % 36) / 36) * 32 - 8;

    // Crossed Golden Feather (upper-left to lower-right)
    for (let t = -15; t <= 14; t++) {
      const fx = 36 + cxShift + t * 0.74;
      const fy = 35 + t * 0.74;
      const width = t < -4 ? 5.6 * (1 - (-4 - t) / 12) : t > 8 ? 2.6 : 5.8 - (t + 4) * 0.16;
      const nx = 0.707, ny = -0.707;
      for (let w = -width; w <= width; w++) {
        // Crisp feather barb notches
        if (Math.abs(w) > width - 1.3 && Math.floor(t + 20) % 4 === 0 && t < 7) continue;
        const x = Math.round(fx + nx * w);
        const y = Math.round(fy + ny * w);
        if (t > 9) {
          px(part, x, y, BRASS[2]);
          continue;
        }
        let col;
        if (Math.abs(w) < 0.85) col = BRASS[5]; // crisp bright ivory quill shaft
        else if (w > 0) col = Math.abs(w) > width - 1.4 ? BRASS[5] : BRASS[4];
        else col = Math.abs(w) > width - 1.4 ? BRASS[2] : BRASS[3];
        // Passing shimmer on feather
        if (Math.abs(t - gleamPos + 4) < 1.8) col = w >= 0 ? BRASS[5] : BRASS[4];
        px(part, x, y, col);
      }
    }
    commit(K);

    // Crossed Steel Sword (upper-right tip to lower-left pommel)
    for (let t = -15; t <= 15; t++) {
      const sx = 36 + cxShift + t * 0.75;
      const sy = 35 - t * 0.75;
      const nx = 0.707, ny = 0.707;
      if (t >= -4) {
        // Blade
        const bw = t > 11 ? 3.2 * (1 - (t - 11) / 4.2) : 2.3;
        for (let w = -bw; w <= bw; w++) {
          const x = Math.round(sx + nx * w);
          const y = Math.round(sy + ny * w);
          let col = w < 0 ? STEEL[3] : w > 0.6 ? STEEL[0] : STEEL[2];
          if (Math.abs(w) < 0.5 && t < 11) col = STEEL[1]; // fuller groove
          if (Math.abs(t - gleamPos) < 1.6) col = STEEL[3];
          px(part, x, y, col);
        }
      } else if (t >= -6 && t < -4) {
        // Hilt grip
        for (let w = -1.2; w <= 1.2; w++) {
          px(part, Math.round(sx + nx * w), Math.round(sy + ny * w), WOOD[1]);
        }
      } else if (t < -6 && t >= -12) {
        for (let w = -1.2; w <= 1.2; w++) {
          const col = Math.floor(t) % 2 === 0 ? WOOD[2] : WOOD[0];
          px(part, Math.round(sx + nx * w), Math.round(sy + ny * w), col);
        }
      } else {
        // Ruby-set gold pommel
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) + Math.abs(dy) > 3) continue;
            const c = Math.abs(dx) <= 1 && Math.abs(dy) <= 1 ? (dx < 0 || dy < 0 ? RUBY[2] : RUBY[1]) : BRASS[3];
            px(part, Math.round(sx + dx), Math.round(sy + dy), c);
          }
        }
      }
    }
    // Ornate Brass Crossguard at t = -4.5
    const gx = 36 + cxShift - 4.5 * 0.75;
    const gy = 35 + 4.5 * 0.75;
    for (let w = -6; w <= 6; w++) {
      const x = Math.round(gx + 0.707 * w);
      const y = Math.round(gy + 0.707 * w);
      const tip = Math.abs(w) >= 5;
      px(part, x, y, tip ? BRASS[4] : BRASS[3]);
      px(part, x, y + 1, BRASS[1]);
      px(part, x - 1, y, w < 0 ? BRASS[4] : BRASS[2]);
    }
    commit(K);

    // Small gleam sparkle near blade tip
    if (f >= 18 && f <= 26) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0][f - 18];
      const tx = Math.round(47 + cxShift), ty = 24;
      px(base, tx, ty, STEEL[3]);
      for (let k = 1; k <= r; k++) {
        px(base, tx - k, ty, BRASS[4]);
        px(base, tx + k, ty, BRASS[4]);
        px(base, tx, ty - k, BRASS[4]);
        px(base, tx, ty + k, BRASS[4]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    base.fill(0);
    part.fill(0);
    drawBanner(f);
    drawCrossbar();
    drawFeatherAndSword(f);
    frameOut.set(base);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_guild_emblem_16bit;
},
function(){
const gui_save_crystal_16bit = (() => {
  // セーブの結晶 16bit (48コマ)
  const S = 72;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);

  const rgb = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = rgb("#171329");
  const STONE = [rgb("#232842"), rgb("#394366"), rgb("#596894"), rgb("#8799c4")];
  const GOLD = [rgb("#6e3914"), rgb("#ab631e"), rgb("#e09c2b"), rgb("#ffd452")];
  const CRY = [rgb("#0f2b66"), rgb("#194ca8"), rgb("#297be0"), rgb("#52b7ff"), rgb("#9ce5ff"), rgb("#ecfbff")];
  const GLOW = [rgb("#256bd1"), rgb("#59c7ff"), rgb("#c7f7ff")];

  function put(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function applyLayer(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (scratch[i]) scene[i] = scratch[i];
        else if (edge && (scratch[i - 1] || scratch[i + 1] || scratch[i - S] || scratch[i + S])) scene[i] = edge;
      }
    }
    scratch.fill(0);
  }

  function drawRing(cy, rx, ry, backOnly, frontOnly, bright) {
    const col = bright ? GLOW[2] : GLOW[1];
    const edge = GLOW[0];
    const steps = 64;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const sa = Math.sin(a);
      if (backOnly && sa > 0) continue;
      if (frontOnly && sa <= 0) continue;
      const x = Math.round(36 + Math.cos(a) * rx);
      const y = Math.round(cy + sa * ry);
      put(scene, x, y, sa < -0.2 ? edge : col);
      if (bright && sa > -0.2) put(scene, x, y + 1, edge);
    }
  }

  function drawPedestal(f) {
    const glowBeat = Math.sin(f * Math.PI * 2 / 48) > 0.1;
    // Lower stone plinth
    for (let y = 50; y <= 63; y++) {
      const hw = y <= 53 ? 21 : y <= 58 ? 19 : 22;
      const ry = y <= 53 ? 6.0 : y <= 58 ? 5.2 : 5.8;
      const baseY = y <= 53 ? 52 : y <= 58 ? 57 : 60;
      for (let x = 36 - hw; x <= 36 + hw; x++) {
        const dx = (x - 36) / hw;
        const dy = (y - baseY) / ry;
        if (dx * dx + dy * dy > 1.05) continue;
        let col = STONE[1];
        if (y <= 51) {
          col = dx < -0.2 ? STONE[3] : dx < 0.4 ? STONE[2] : STONE[1];
        } else if (y === 52 || y === 53) {
          col = dx < -0.45 ? STONE[2] : dx > 0.4 ? STONE[0] : STONE[1];
        } else if (y <= 58) {
          col = dx < -0.35 ? STONE[2] : dx > 0.35 ? STONE[0] : STONE[1];
          // Golden rune stripe across waist
          if (y === 55 || y === 56) {
            col = Math.abs(x - 36) % 6 < 3 ? (glowBeat ? GLOW[2] : GLOW[1]) : GOLD[dx < 0 ? 2 : 1];
          }
        } else {
          col = dx < -0.3 ? STONE[2] : dx > 0.3 ? STONE[0] : STONE[1];
          if (y === 60) col = GOLD[dx < 0 ? 3 : 1];
        }
        put(scratch, x, y, col);
      }
    }
    applyLayer(K);

    // Top recessed oval well + glowing cyan pool reflection
    for (let y = 47; y <= 54; y++) {
      for (let x = 21; x <= 51; x++) {
        const dx = (x - 36) / 14.5;
        const dy = (y - 50.5) / 3.4;
        const d = dx * dx + dy * dy;
        if (d > 1) continue;
        let col = STONE[0];
        if (d < 0.62) col = glowBeat ? GLOW[1] : GLOW[0];
        if (d < 0.25) col = GLOW[2];
        put(scene, x, y, col);
      }
    }
    // Small brass corner brackets on plinth
    for (const bx of [21, 51]) {
      put(scene, bx, 53, GOLD[2]);
      put(scene, bx, 54, GOLD[1]);
      put(scene, bx, 59, GOLD[3]);
      put(scene, bx, 60, GOLD[0]);
    }
  }

  function fillTri(ax, ay, bx, by, cx, cy, col) {
    const x0 = Math.floor(Math.min(ax, bx, cx));
    const x1 = Math.ceil(Math.max(ax, bx, cx));
    const y0 = Math.floor(Math.min(ay, by, cy));
    const y1 = Math.ceil(Math.max(ay, by, cy));
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 0.01) return;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const w0 = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / area;
        const w1 = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 >= -0.02 && w1 >= -0.02 && w2 >= -0.02) {
          put(scratch, x, y, col);
        }
      }
    }
  }

  function drawCrystal(f) {
    const bob = Math.sin(f * Math.PI * 2 / 48) * 2.6;
    const spin = (f / 48) * Math.PI * 0.5; // 4-fold symmetric crystal loops seamlessly!
    const cy = 28 + bob;
    const topY = cy - 19;
    const botY = cy + 17;
    const midY = cy - 1;
    const R = 14.5;

    // 4 equatorial vertices rotating smoothly in 3D projection
    const verts = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + i * (Math.PI / 2);
      verts.push({
        x: 36 + Math.cos(a) * R,
        y: midY + Math.sin(a) * 4.4,
        z: Math.sin(a),
        nx: Math.cos(a + Math.PI / 4),
        nz: Math.sin(a + Math.PI / 4),
      });
    }

    // Draw front-facing upper & lower triangular facets
    for (let i = 0; i < 4; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % 4];
      // Keep front-facing facets (equatorial edge facing viewer: positive z average)
      if ((a.z + b.z) <= 0.01) continue;
      // Draw front facets ordered left-to-right; bright top-left light
      const mx = (a.x + b.x) * 0.5 - 36;
      const topLight = -0.58 * (mx / R) + 0.62;
      const botLight = -0.52 * (mx / R) + 0.16;
      const ti = Math.max(0, Math.min(5, Math.floor(topLight * 5.2)));
      const bi = Math.max(0, Math.min(4, Math.floor(botLight * 4.5)));

      fillTri(36, topY, a.x, a.y, b.x, b.y, CRY[ti]);
      fillTri(36, botY, b.x, b.y, a.x, a.y, CRY[bi]);

      // Bright ridge gleam between a and b along spine
      const ridgeSteps = 18;
      for (let s = 0; s <= ridgeSteps; s++) {
        const t = s / ridgeSteps;
        const rx = Math.round(36 + (a.x - 36) * t);
        const ry = Math.round(topY + (a.y - topY) * t);
        if (s > 1 && s < ridgeSteps) put(scratch, rx, ry, CRY[5]);
        const rx2 = Math.round(36 + (a.x - 36) * t);
        const ry2 = Math.round(botY + (a.y - botY) * t);
        if (s > 3 && s < ridgeSteps - 2) put(scratch, rx2, ry2, CRY[3]);
      }
      // Subtle specular horizontal highlight on equatorial rim
      for (let s = 0; s <= 12; s++) {
        const t = s / 12;
        const ex = Math.round(a.x + (b.x - a.x) * t);
        const ey = Math.round(a.y + (b.y - a.y) * t);
        put(scratch, ex, ey, mx < 2 ? CRY[5] : CRY[4]);
      }
    }

    // Crisp bright inner core sparkle
    const corePulse = (f % 16 < 8) ? 2 : 1;
    put(scratch, 35, Math.round(cy - 3), CRY[5]);
    put(scratch, 36, Math.round(cy - 3), CRY[5]);
    if (corePulse === 2) {
      put(scratch, 35, Math.round(cy - 4), CRY[4]);
      put(scratch, 36, Math.round(cy - 2), CRY[4]);
    }
    applyLayer(K);
  }

  function drawOrbitMotes(f, front) {
    for (let i = 0; i < 4; i++) {
      const a = (f / 48) * Math.PI * 2 + i * (Math.PI / 2);
      const sa = Math.sin(a);
      if (front ? sa <= 0 : sa > 0) continue;
      const mx = Math.round(36 + Math.cos(a) * (19 + (i % 2) * 3));
      const my = Math.round(30 + sa * 5 + Math.sin(a * 2 + f * 0.1) * 4);
      const big = sa > 0.35 || i === 0;
      put(scene, mx, my, CRY[5]);
      if (big) {
        put(scene, mx - 1, my, GLOW[1]);
        put(scene, mx + 1, my, GLOW[1]);
        put(scene, mx, my - 1, GLOW[1]);
        put(scene, mx, my + 1, GLOW[1]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    scratch.fill(0);

    // Expanding light ring wave around pedestal/crystal
    const waveT = (f % 24) / 24;
    const rx = 14 + waveT * 13;
    const ry = 4 + waveT * 3.5;
    const ringY = 47 - waveT * 9;

    drawPedestal(f);
    drawRing(ringY, rx, ry, true, false, waveT < 0.55);
    drawOrbitMotes(f, false);
    drawCrystal(f);
    drawRing(ringY, rx, ry, false, true, waveT < 0.55);
    drawOrbitMotes(f, true);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_save_crystal_16bit;
},
function(){
const gui_shop_coin_16bit = (() => {
  // お店アイコン 16bit (36コマ)
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const h32 = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = h32("#241521");
  const WOOD = [h32("#4d2514"), h32("#7d3e1e"), h32("#b05e2e"), h32("#d98b4e")];
  const RED = [h32("#6b1420"), h32("#a81e2b"), h32("#de3538"), h32("#ff695e")];
  const CRM = [h32("#a39382"), h32("#d6c9b8"), h32("#f5eee0"), h32("#fffdf7")];
  const GOLD = [h32("#6e310c"), h32("#ad5512"), h32("#e3901e"), h32("#ffc836"), h32("#ffeb7d"), h32("#fffbe0")];
  const SHAD = h32("#301e2b");

  function set(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawAwning(bounceY, flapWave) {
    const topY = 11 + bounceY;
    const slopeBot = 24 + bounceY;
    const stripeCount = 6;

    // Slight cast shadow below canopy
    for (let y = slopeBot + 1; y <= slopeBot + 5; y++) {
      for (let x = 11; x <= 57; x++) {
        if (y === slopeBot + 5 && (x < 13 || x > 55)) continue;
        set(main, x, y, SHAD);
      }
    }

    // Sloped red-and-cream striped canopy body
    for (let y = topY + 2; y <= slopeBot; y++) {
      const t = (y - (topY + 2)) / Math.max(1, slopeBot - (topY + 2));
      const half = Math.round(21 + t * 5.2);
      for (let x = 34 - half; x <= 34 + half; x++) {
        const u = (x - (34 - half)) / (half * 2 + 1);
        const sIdx = Math.min(stripeCount - 1, Math.floor(u * stripeCount));
        const isRed = sIdx % 2 === 0;
        const ramp = isRed ? RED : CRM;
        // Slight fabric puff shading within each stripe
        const localU = (u * stripeCount) - sIdx;
        const puff = Math.sin(localU * Math.PI);
        let ri = t < 0.25 ? 2 : t < 0.72 ? 3 : 2;
        if (puff < 0.22) ri = Math.max(0, ri - 1);
        if (t < 0.14) ri = Math.min(3, ri);
        if (x > 34 + half - 3) ri = Math.max(0, ri - 1);
        if (y === slopeBot) ri = Math.max(0, ri - 1);
        set(tmp, x, y, ramp[ri]);
      }
    }

    // Scalloped front valance flaps
    const flapW = 52 / stripeCount;
    for (let s = 0; s < stripeCount; s++) {
      const xStart = Math.round(8 + s * flapW);
      const xEnd = Math.round(8 + (s + 1) * flapW) - (s < stripeCount - 1 ? 0 : 0);
      const cx = (xStart + xEnd) * 0.5;
      const hw = Math.max(1, (xEnd - xStart) * 0.5);
      const isRed = s % 2 === 0;
      const ramp = isRed ? RED : CRM;
      const sway = Math.round(Math.sin(flapWave + s * 0.8) * 0.7);
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - cx) / hw;
        const curve = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 4.5);
        for (let y = slopeBot + 1; y <= slopeBot + 2 + curve + sway; y++) {
          const isBottom = y >= slopeBot + 1 + curve + sway;
          let ri = isBottom ? 0 : y <= slopeBot + 2 ? 1 : Math.abs(u) < 0.5 ? 2 : 1;
          if (!isBottom && y === slopeBot + 3 && Math.abs(u) < 0.65) ri = 3;
          set(tmp, x, y, ramp[ri]);
        }
      }
    }
    flush(K);

    // Top wooden mounting beam with gold corner finials
    for (let x = 10; x <= 58; x++) {
      set(tmp, x, topY - 1, WOOD[3]);
      set(tmp, x, topY, WOOD[2]);
      set(tmp, x, topY + 1, WOOD[1]);
      set(tmp, x, topY + 2, WOOD[0]);
    }
    for (const fx of [9, 58]) {
      for (let y = topY - 2; y <= topY + 3; y++) {
        set(tmp, fx, y, y <= topY ? GOLD[4] : GOLD[2]);
        set(tmp, fx + (fx < 34 ? -1 : 1), y, y <= topY ? GOLD[3] : GOLD[1]);
      }
    }
    flush(K);
  }

  function drawCoin(f) {
    // Smooth spinning gold coin with visible rim thickness
    const angle = (f / 36) * Math.PI * 2;
    const ca = Math.cos(angle);
    const faceW = Math.max(2.2, Math.abs(ca) * 14.0);
    const rimDir = ca >= 0 ? 1 : -1;
    const thick = (1 - Math.abs(ca)) * 5.2 + 1.8;
    const bob = Math.round(Math.sin(angle * 2) * 1.4);
    const cy = 46 + bob;
    const ry = 14.0;
    const cx = 34;

    // Ground ellipse shadow below coin
    for (let x = Math.round(cx - faceW * 0.8); x <= Math.round(cx + faceW * 0.8); x++) {
      set(main, x, 61, SHAD);
      if (Math.abs(x - cx) < faceW * 0.55) set(main, x, 62, SHAD);
    }

    // Thick bronze-gold extruded coin edge
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1) continue;
      const sx = Math.sqrt(1 - dy * dy);
      const edgeW = faceW * sx;
      const xStart = Math.round(cx - edgeW + (rimDir > 0 ? 0 : -thick));
      const xEnd = Math.round(cx + edgeW + (rimDir > 0 ? thick : 0));
      for (let x = xStart; x <= xEnd; x++) {
        // Ridged milled edge notches
        const ridge = ((y - cy) % 3 === 0) ? 1 : 0;
        let gi = dy < -0.55 ? 3 : dy < 0.2 ? 2 : dy < 0.65 ? 1 : 0;
        if (ridge && gi > 0 && gi < 3) gi -= 1;
        set(tmp, x, y, GOLD[gi]);
      }
    }

    // Front face of the coin
    const faceCX = cx - rimDir * thick * 0.35;
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (dy * dy > 1) continue;
      const edgeW = Math.max(1.2, faceW * Math.sqrt(1 - dy * dy));
      for (let x = Math.round(faceCX - edgeW); x <= Math.round(faceCX + edgeW); x++) {
        const dx = (x - faceCX) / edgeW;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r > 1.02) continue;

        let gi = 3;
        if (r > 0.78) {
          // Raised outer gold coin rim
          gi = (-dx - dy) > 0.25 ? 4 : (dx + dy) > 0.35 ? 1 : 3;
          if (r > 0.92 && (-dx - dy) > 0.45) gi = 5;
        } else if (r > 0.68) {
          // Recessed inner rim groove
          gi = (-dx - dy) > 0 ? 1 : 2;
        } else {
          // Polished inner field with diamond/star emboss
          const ax = Math.abs(dx), ay = Math.abs(dy);
          const inDiamond = (ax * 0.95 + ay * 0.75) < 0.46;
          const inCore = (ax * 1.1 + ay * 0.9) < 0.22;
          if (inDiamond && Math.abs(faceW) > 5.0) {
            gi = inCore ? (dy < 0 ? 5 : 4) : (dx < 0 && dy < 0.15 ? 4 : dy > 0.1 ? 1 : 2);
          } else {
            const gleam = dx * 0.6 + dy * 0.7;
            gi = gleam < -0.35 ? 4 : gleam < 0.3 ? 3 : 2;
          }
          // Specular sweeping flash across face when facing viewer
          const sweep = (x - faceCX) * 0.7 + (y - cy) * 0.5 + (f % 18) * 1.6 - 14;
          if (Math.abs(ca) > 0.6 && Math.abs(sweep) < 2.2) gi = 5;
        }
        set(tmp, x, y, GOLD[gi]);
      }
    }
    flush(K);
  }

  function drawSpark(x, y, r) {
    set(main, x, y, GOLD[5]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GOLD[3] : GOLD[5];
      set(main, x - k, y, c);
      set(main, x + k, y, c);
      set(main, x, y - k, c);
      set(main, x, y + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    tmp.fill(0);

    const bounceY = Math.round(Math.sin(f * Math.PI * 2 / 18) * 1.2);
    const flapWave = f * Math.PI * 2 / 18;
    drawAwning(bounceY, flapWave);
    drawCoin(f);

    // Cheerful sparkles beside coin
    const s1 = f % 18;
    if (s1 < 7) drawSpark(14, 39, [0, 1, 2, 3, 2, 1, 0][s1]);
    const s2 = (f + 9) % 18;
    if (s2 < 7) drawSpark(53, 35, [0, 1, 2, 3, 2, 1, 0][s2]);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_shop_coin_16bit;
},
function(){
const gui_inn_bed_16bit = (() => {
  // 宿屋アイコン 16bit (48コマ)
  const N = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const dst = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const sub = new Uint32Array(N * N);

  const px32 = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = px32("#1e1629");
  const WOOD = [px32("#3d1f16"), px32("#66341f"), px32("#944f2c"), px32("#c47644")];
  const BRASS = [px32("#8a4e16"), px32("#d99426"), px32("#ffdb59")];
  const SHEET = [px32("#9eb0cf"), px32("#cfdcf0"), px32("#eef4ff"), px32("#ffffff")];
  const QUILT = [px32("#18326e"), px32("#264fa3"), px32("#3d75d9"), px32("#6aa6f5"), px32("#a8d6ff")];
  const MOON = [px32("#cc801e"), px32("#f7be38"), px32("#ffe875"), px32("#fffbe0")];
  const MOTE = [px32("#78cfff"), px32("#ffe885"), px32("#ffffff")];
  const SHADOW = px32("#2c2540");

  function dot(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) arr[y * N + x] = c;
  }

  function blend(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (sub[i]) layer[i] = sub[i];
        else if (edge && (sub[i - 1] || sub[i + 1] || sub[i - N] || sub[i + N])) layer[i] = edge;
      }
    }
    sub.fill(0);
  }

  function fillBox(x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) dot(sub, x, y, c);
      }
    }
  }

  function drawBed(breath) {
    // Soft grounded shadow under bed
    for (let y = 52; y <= 59; y++) {
      const pad = y === 52 || y === 59 ? 4 : 1;
      for (let x = 10 + pad; x <= 58 - pad; x++) {
        dot(layer, x, y, SHADOW);
      }
    }

    // Wooden headboard (left/back side)
    fillBox(9, 25, 19, 53, (x, y) => {
      // Decorative rounded top arch
      if (y < 29 && Math.abs(x - 14) > (y - 25) * 1.4 + 2) return 0;
      if (x <= 11 || x >= 17) {
        return y < 30 ? WOOD[3] : x <= 10 ? WOOD[3] : WOOD[1];
      }
      if (y < 29) return WOOD[2];
      return (x === 14) ? WOOD[1] : y > 47 ? WOOD[0] : WOOD[2];
    });
    // Left headboard post with brass knob finial
    fillBox(8, 22, 12, 55, (x, y) => {
      if (y <= 25) {
        if ((x === 8 || x === 12) && y === 22) return 0;
        return y <= 23 && x <= 10 ? BRASS[2] : y >= 25 ? BRASS[0] : BRASS[1];
      }
      if (y >= 52) return WOOD[0];
      return x === 8 ? WOOD[3] : x === 12 ? WOOD[0] : WOOD[2];
    });
    blend(K);

    // Bed wooden mattress base frame + rear legs
    fillBox(13, 46, 56, 53, (x, y) => {
      if (y === 46) return WOOD[3];
      if (y <= 49) return x < 35 ? WOOD[2] : WOOD[1];
      if (y === 52 || y === 53) {
        if ((x > 16 && x < 49)) return 0;
        return x < 35 ? WOOD[1] : WOOD[0];
      }
      return WOOD[0];
    });
    blend(K);

    // Plump mattress edge visible under folded cuff
    fillBox(14, 39, 56, 46, (x, y) => {
      if (y === 39) return SHEET[3];
      if (y <= 42) return SHEET[2];
      if (y <= 44) return SHEET[1];
      return SHEET[0];
    });
    blend(K);

    // Fluffy white pillow leaning against headboard
    for (let y = 29; y <= 41; y++) {
      for (let x = 12; x <= 29; x++) {
        const dx = (x - 20.5) / 8.8;
        const dy = (y - 35.0) / 5.9;
        // Soft pinched square pillow silhouette
        const boxD = Math.pow(Math.abs(dx), 2.5) + Math.pow(Math.abs(dy), 2.3);
        if (boxD > 1.0) continue;
        let si = 2;
        if (dy < -0.25 && dx < 0.35) si = 3;
        else if (dy > 0.45 || dx > 0.65) si = 0;
        else if (dy > 0.15) si = 1;
        // Cozy pillow dimple crease
        if (Math.hypot(dx - 0.05, dy - 0.05) < 0.32 && dy > -0.1) si = Math.min(si, 1);
        dot(sub, x, y, SHEET[si]);
      }
    }
    blend(K);

    // Folded white crisp top sheet cuff overlapping blue comforter
    fillBox(26, 33 - breath, 33, 47, (x, y) => {
      if (y > 46 - (x > 29 ? 1 : 0)) return 0;
      const top = y < 36 - breath;
      if (top) return x < 30 ? SHEET[3] : SHEET[2];
      if (x === 26 || x === 27) return SHEET[1];
      if (y > 43) return SHEET[0];
      return x === 33 ? SHEET[0] : SHEET[2];
    });
    blend(K);

    // Plush royal-blue quilted blanket/comforter with gentle breathing puff
    for (let y = 32 - breath; y <= 48; y++) {
      for (let x = 31; x <= 57; x++) {
        // Rounded puffy top ridge
        const rx = (x - 44) / 14;
        const topCurve = 33 - breath + Math.max(0, (Math.abs(x - 43) - 8) * 0.35);
        if (y < topCurve) continue;
        if (x > 55 && y < topCurve + 2) continue;
        const overhang = y >= 40;
        let qi = 2;
        if (!overhang) {
          const topLight = 1 - (y - topCurve) / 9 - Math.max(0, rx) * 0.25;
          qi = topLight > 0.72 ? 4 : topLight > 0.45 ? 3 : topLight > 0.2 ? 2 : 1;
          // Cozy quilted diamond stitch lines
          const d1 = Math.abs(((x + y) % 8) - 4);
          const d2 = Math.abs(((x - y + 64) % 8) - 4);
          if ((d1 === 0 || d2 === 0) && y > topCurve + 1 && x > 33 && x < 54) {
            qi = Math.max(1, qi - 1);
          }
          if (Math.abs(x - 39) < 2 && y === Math.round(topCurve + 2)) qi = 4;
        } else {
          // Vertical side drape with soft folds
          const fold = Math.sin((x - 31) * 0.55);
          qi = y > 45 ? 0 : y > 42 ? (fold > 0.2 ? 1 : 0) : (fold > 0 ? 2 : 1);
        }
        dot(sub, x, y, QUILT[qi]);
      }
    }
    blend(K);

    // Shorter wooden footboard on the right with brass caps
    fillBox(53, 35, 59, 55, (x, y) => {
      if (y <= 38) {
        if ((x === 53 || x === 59) && y === 35) return 0;
        return y <= 36 && x <= 56 ? BRASS[2] : y >= 38 ? BRASS[0] : BRASS[1];
      }
      if (y >= 52 && x > 54 && x < 58) return WOOD[0];
      if (y >= 52) return WOOD[0];
      return x === 53 ? WOOD[3] : x === 59 ? WOOD[0] : WOOD[2];
    });
    blend(K);
  }

  function drawCrescent(f) {
    const bob = Math.sin(f * Math.PI * 2 / 48) * 1.8;
    const tilt = Math.sin(f * Math.PI * 2 / 48) * 0.14;
    const cx = 44, cy = 17 + bob;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let y = 6; y <= 29; y++) {
      for (let x = 33; x <= 56; x++) {
        const rx = (x - cx) * ca + (y - cy) * sa;
        const ry = -(x - cx) * sa + (y - cy) * ca;
        const d1 = Math.hypot(rx, ry);
        const d2 = Math.hypot(rx - 4.0, ry - 1.6);
        if (d1 > 8.6 || d2 < 7.2) continue;
        let mi = 1;
        if (d1 > 7.1 && rx < 0 && ry < 3) mi = 3;
        else if (ry < -1 && rx < 1) mi = 2;
        else if (d2 < 8.4 || ry > 4.5) mi = 0;
        dot(sub, x, y, MOON[mi]);
      }
    }
    blend(K);
  }

  function drawRestMotes(f) {
    const motes = [
      { x: 25, y0: 27, h: 16, ph: 0, col: 0 },
      { x: 32, y0: 24, h: 15, ph: 16, col: 1 },
      { x: 54, y0: 29, h: 17, ph: 30, col: 1 },
      { x: 20, y0: 20, h: 11, ph: 40, col: 2 },
    ];
    for (const m of motes) {
      const t = ((f + m.ph) % 48) / 48;
      const y = Math.round(m.y0 - t * m.h);
      const x = Math.round(m.x + Math.sin(t * Math.PI * 2 + m.ph) * 2.0);
      if (y < 6 || y > 58) continue;
      if (t < 0.1 || t > 0.88) {
        dot(layer, x, y, MOTE[m.col]);
      } else {
        dot(layer, x, y, MOTE[2]);
        if (t > 0.28 && t < 0.65) {
          dot(layer, x - 1, y, MOTE[m.col]);
          dot(layer, x + 1, y, MOTE[m.col]);
          dot(layer, x, y - 1, MOTE[m.col]);
          dot(layer, x, y + 1, MOTE[m.col]);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    layer.fill(0);
    sub.fill(0);

    const breath = Math.sin(f * Math.PI * 2 / 48) > 0.3 ? 1 : 0;
    drawBed(breath);
    drawCrescent(f);
    drawRestMotes(f);

    dst.set(layer);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_inn_bed_16bit;
},
function(){
const gui_blacksmith_anvil_16bit = (() => {
  // 鍛冶屋アイコン 16bit (24コマ)
  const S = 72;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hx = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = hx("#181421");
  const IRON = [hx("#1d202e"), hx("#31384f"), hx("#4d597a"), hx("#7687b0"), hx("#b0c4e8"), hx("#eef5ff")];
  const WOOD = [hx("#472315"), hx("#733b20"), hx("#a65b2e"), hx("#d4864a")];
  const WRAP = [hx("#331b18"), hx("#633329")];
  const BRASS = [hx("#945016"), hx("#e09b29"), hx("#ffdb63")];
  const SPARK = [hx("#ff5d17"), hx("#ff9f1c"), hx("#ffe45e"), hx("#fffbe6")];
  const FLOOR = hx("#2a2333");

  function set(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function merge(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) main[i] = buf[i];
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) main[i] = edge;
      }
    }
    buf.fill(0);
  }

  function drawAnvil(hitGlow) {
    // Contact shadow below anvil
    for (let y = 59; y <= 62; y++) {
      const p = y === 62 ? 5 : 2;
      for (let x = 19 + p; x <= 57 - p; x++) set(main, x, y, FLOOR);
    }

    // Main forged dark-iron anvil body (horn left, waist center, heel right)
    for (let y = 34; y <= 60; y++) {
      for (let x = 10; x <= 62; x++) {
        let inside = false;
        let col = IRON[1];

        if (y <= 41) {
          // Flat heavy anvil face + tapered horn extending left
          if (x >= 24 && x <= 60) {
            // Slight bevel cut under right heel
            if (x > 55 && y > 39 && (x - 55) + (y - 39) > 5) continue;
            inside = true;
            if (y === 34) col = x < 48 ? IRON[5] : IRON[4];
            else if (y === 35) col = x < 44 ? IRON[4] : IRON[3];
            else if (y <= 37) col = x < 34 ? IRON[3] : x > 54 ? IRON[1] : IRON[2];
            else if (y <= 40) col = x < 30 ? IRON[2] : IRON[1];
            else col = IRON[0];
            // Hardy hole on right heel
            if (y === 35 && x >= 52 && x <= 54) col = K;
            // Warm glow reflection right where hammer hits
            if (hitGlow && y <= 36 && x >= 31 && x <= 44) {
              col = y === 34 ? SPARK[3] : SPARK[2];
            }
          } else if (x >= 10 && x < 24) {
            // Tapered conical left horn
            const t = (24 - x) / 14;
            const hy0 = 34 + t * 2.8;
            const hy1 = 42 - t * 4.2;
            if (y >= hy0 && y <= hy1) {
              inside = true;
              const u = (y - hy0) / Math.max(1, hy1 - hy0);
              col = u < 0.25 ? IRON[4] : u < 0.55 ? IRON[2] : u < 0.8 ? IRON[1] : IRON[0];
              if (hitGlow && x > 18 && u < 0.3) col = IRON[5];
            }
          }
        } else if (y <= 52) {
          // Curved waist column
          const t = (y - 42) / 10;
          const squeeze = Math.sin(t * Math.PI) * 5.5;
          const xl = 27 + squeeze;
          const xr = 52 - squeeze * 0.9;
          if (x >= xl && x <= xr) {
            inside = true;
            const u = (x - xl) / (xr - xl);
            col = u < 0.16 ? IRON[3] : u < 0.38 ? IRON[2] : u < 0.72 ? IRON[1] : IRON[0];
            if (y <= 43) col = IRON[0]; // shadow under face ledge
          }
        } else {
          // Wide flared stepped base feet with arched gap in center
          const t = (y - 52) / 8;
          const xl = 22 - t * 3;
          const xr = 55 + t * 3;
          if (x >= xl && x <= xr) {
            // Cute center arch cutout at bottom
            const inArch = y >= 57 && x >= 34 && x <= 43 && (y > 57 || Math.abs(x - 38.5) < 3.5);
            if (!inArch) {
              inside = true;
              if (y === 53) col = x < 42 ? IRON[3] : IRON[2];
              else if (y === 54) col = x < 34 ? IRON[2] : IRON[1];
              else if (y >= 59) col = IRON[0];
              else col = x < 28 ? IRON[2] : x > 49 ? IRON[0] : IRON[1];
            }
          }
        }

        if (inside) set(buf, x, y, col);
      }
    }
    merge(K);

    // Subtle hammered glint spots on anvil face
    set(main, 26, 36, IRON[4]);
    set(main, 27, 36, IRON[3]);
    set(main, 46, 37, IRON[3]);
  }

  function drawHammer(angle) {
    // Pivot near lower-right grip end so hammer arcs cleanly onto anvil face!
    const px = 55, py = 33;
    const ca = Math.cos(angle), sa = Math.sin(angle);

    // Draw wooden handle along local -X axis from pivot
    for (let u = -28; u <= 2; u++) {
      for (let v = -2.2; v <= 2.2; v += 0.5) {
        const x = Math.round(px + u * ca - v * sa);
        const y = Math.round(py + u * sa + v * ca);
        let col = v < -0.5 ? WOOD[3] : v < 0.8 ? WOOD[2] : v < 1.5 ? WOOD[1] : WOOD[0];
        // Leather grip stripes near handle butt
        if (u > -8 && u < 0) {
          col = (Math.floor(u) % 2 === 0) ? WRAP[1] : WRAP[0];
        }
        set(buf, x, y, col);
      }
    }
    // Small brass pommel cap at handle end
    for (let v = -2.3; v <= 2.3; v += 0.5) {
      set(buf, Math.round(px + 2.5 * ca - v * sa), Math.round(py + 2.5 * sa + v * ca), v < 0 ? BRASS[2] : BRASS[1]);
    }

    // Forged steel hammer head centered near u = -23 along local Y axis
    const hu = -23;
    for (let du = -5.2; du <= 5.2; du += 0.5) {
      for (let dv = -9.5; dv <= 9.5; dv += 0.5) {
        // Taper top/back peen slightly, flat chunky striking face on bottom (+dv)
        const edgeCut = Math.abs(dv) > 7.5 && Math.abs(du) > 4.2;
        if (edgeCut) continue;
        const u = hu + du;
        const v = dv;
        const x = Math.round(px + u * ca - v * sa);
        const y = Math.round(py + u * sa + v * ca);
        let col = IRON[2];
        if (du < -3.0) col = dv < 2 ? IRON[5] : IRON[3];
        else if (du < 0.5) col = dv < -4 ? IRON[4] : dv < 5 ? IRON[2] : IRON[1];
        else if (du < 3.2) col = IRON[1];
        else col = IRON[0];
        // Metallic striking face highlight
        if (dv > 7.5) col = du < 0 ? IRON[4] : IRON[2];
        // Brass top collar where handle emerges
        if (dv < -8.0 && Math.abs(du) < 2.2) col = BRASS[2];
        if (Math.abs(du) < 1.2 && Math.abs(dv) < 1.6) col = BRASS[1];
        set(buf, x, y, col);
      }
    }
    merge(K);
  }

  function drawSparks(f) {
    // Emit sparks on strike frames (hit at f=10 and f=22? One crisp double-hit loop!)
    const hits = [8, 20];
    for (const h of hits) {
      const age = (f - h + 24) % 24;
      if (age >= 9) continue;
      // Impact flash right at strike point
      if (age <= 2) {
        const r = age === 0 ? 5 : age === 1 ? 3 : 2;
        const ix = 37, iy = 33;
        set(main, ix, iy, SPARK[3]);
        for (let k = 1; k <= r; k++) {
          const c = k <= 2 ? SPARK[3] : k === 3 ? SPARK[2] : SPARK[1];
          set(main, ix - k, iy, c);
          set(main, ix + k, iy, c);
          set(main, ix, iy - k, c);
          if (k < 3) {
            set(main, ix - k, iy - k, SPARK[2]);
            set(main, ix + k, iy - k, SPARK[2]);
          }
        }
      }
      // Flying spark droplets arcing outward with gravity
      const jets = [
        { vx: -3.2, vy: -3.6 },
        { vx: -2.0, vy: -4.4 },
        { vx: 2.3, vy: -4.0 },
        { vx: 3.4, vy: -2.9 },
        { vx: -1.1, vy: -2.7 },
        { vx: 1.4, vy: -3.1 },
      ];
      for (let i = 0; i < jets.length; i++) {
        const j = jets[i];
        const t = age + 0.5;
        const sx = Math.round(37 + j.vx * t * 0.92);
        const sy = Math.round(32 + j.vy * t + 0.55 * t * t);
        if (sx < 4 || sx > S - 5 || sy < 4 || sy > S - 5) continue;
        const ci = age < 2 ? 3 : age < 4 ? 2 : age < 6 ? 1 : 0;
        set(main, sx, sy, SPARK[ci]);
        if (age < 4 && (i % 2 === 0)) {
          set(main, sx - Math.sign(j.vx), sy + 1, SPARK[Math.max(0, ci - 1)]);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    buf.fill(0);

    // 2 energetic hammer strikes per 24-frame loop (raised diagonal at frame 0!)
    const subF = f % 12;
    const angles = [
      0.46, 0.54, 0.58, 0.48, 0.20, -0.06, -0.26, -0.14, 0.04, 0.16, 0.28, 0.38
    ];
    const angle = angles[subF];
    const hitGlow = subF === 6 || subF === 7;

    drawAnvil(hitGlow);
    drawHammer(angle);
    drawSparks(f);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_blacksmith_anvil_16bit;
},
function(){
const gui_quest_exclam_16bit = (() => {
  // クエスト発生印 16bit (36コマ)
  const N = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const dst = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  const c = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = c("#261518");
  const GOLD = [c("#783210"), c("#b55814"), c("#e6911e"), c("#ffc933"), c("#ffea7a"), c("#fffbe3")];
  const RING = [c("#a65e14"), c("#e89f24"), c("#ffdd57"), c("#fff6bd")];

  function put(arr, x, y, col) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) arr[y * N + x] = col;
  }

  function flush(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) scene[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) scene[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawHaloRing(f) {
    const wave = Math.sin(f * Math.PI * 2 / 36);
    const outerR = 24.5 + wave * 1.4;
    const innerR = outerR - 3.6;

    // Warm golden halo ring behind exclamation mark
    for (let y = 6; y <= 62; y++) {
      for (let x = 6; x <= 62; x++) {
        const dx = x - 34, dy = y - 34;
        const d = Math.hypot(dx, dy);
        if (d < innerR || d > outerR) continue;
        // Cute segmented dash gaps around ring? No, crisp glowing solid ring with cardinal diamonds
        const ang = Math.atan2(dy, dx);
        const l = (-0.5 * dx - 0.65 * dy) / outerR;
        let ri = l > 0.45 ? 3 : l > 0.05 ? 2 : l > -0.35 ? 1 : 0;
        if (d > outerR - 1.1 && l < 0) ri = 0;
        if (d < innerR + 1.0 && l > 0.1) ri = 3;
        // Subtle animated bright pulse beads spinning along ring
        const pAng = ((ang - f * Math.PI * 2 / 36) % (Math.PI / 2) + Math.PI / 2) % (Math.PI / 2);
        if (pAng < 0.25) ri = 3;
        put(tmp, x, y, RING[ri]);
      }
    }
    flush(K);
  }

  function drawExclam(f, dy, sx, sy) {
    const cx = 34;
    const topY = 12 + dy;
    const botY = 40 + dy;
    const cyMid = (topY + botY) * 0.5;
    const gleam = ((f % 36) / 36) * 52 - 8;

    // 3D extruded shadow side (shifted +2, +2)
    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      const t = (y - topY) / Math.max(1, botY - topY);
      const hw = (9.0 - t * 3.8) * sx;
      for (let x = Math.round(cx - hw + 2.2); x <= Math.round(cx + hw + 2.4); x++) {
        put(tmp, x, y + 2, GOLD[0]);
      }
    }

    // Main faceted golden exclamation pillar
    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      const t = (y - topY) / Math.max(1, botY - topY);
      // Softly round top corners
      let hw = (9.0 - t * 3.8) * sx;
      if (y < topY + 2.5) hw -= (topY + 2.5 - y) * 1.1;
      if (y > botY - 1.5) hw -= (y - (botY - 1.5)) * 0.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = (x - cx) / Math.max(1, hw);
        let gi = 3;
        // Faceted chamfered bevel along all edges
        if (Math.abs(dx) > 0.72) gi = dx < 0 ? 4 : 1;
        else if (y <= topY + 2) gi = 5;
        else if (y >= botY - 2) gi = 1;
        else if (dx < -0.15 && t < 0.55) gi = 4;
        else if (dx > 0.28) gi = 2;
        else gi = 3;
        // Travelling bright gleam
        const gl = (x - cx) * 0.9 + (y - cyMid) * 0.75 + 20;
        if (Math.abs(gl - gleam) < 3.4 && gi >= 2) gi = 5;
        else if (Math.abs(gl - gleam) < 5.5 && gi >= 2) gi = Math.max(gi, 4);
        put(tmp, x, y, GOLD[gi]);
      }
    }

    // Chunky bottom dot (rounded gem) with 3D underside
    const dotCY = Math.round(50 + dy * 0.7);
    const dotR = 6.2 * sx;
    const dotRY = 6.0 * sy;
    for (let y = Math.round(dotCY - dotRY); y <= Math.round(dotCY + dotRY + 2); y++) {
      for (let x = Math.round(cx - dotR); x <= Math.round(cx + dotR + 2); x++) {
        const sd = Math.hypot((x - (cx + 1.8)) / dotR, (y - (dotCY + 1.8)) / dotRY);
        if (sd <= 1.0) put(tmp, x, y, GOLD[0]);
      }
    }
    for (let y = Math.round(dotCY - dotRY); y <= Math.round(dotCY + dotRY); y++) {
      for (let x = Math.round(cx - dotR); x <= Math.round(cx + dotR); x++) {
        const dx = (x - cx) / dotR, dy2 = (y - dotCY) / dotRY;
        const d = Math.hypot(dx, dy2);
        if (d > 1.0) continue;
        let gi = 3;
        if (d > 0.72) gi = (-dx - dy2) > 0.25 ? 4 : 1;
        else if (dx < -0.1 && dy2 < -0.1) gi = 5;
        else if (dx < 0.25 && dy2 < 0.25) gi = 4;
        else if (dy2 > 0.4) gi = 2;
        put(tmp, x, y, GOLD[gi]);
      }
    }
    flush(K);
  }

  function star(x, y, r) {
    if (r < 1) return;
    put(tmp, x, y, GOLD[5]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? GOLD[3] : GOLD[5];
      put(tmp, x - k, y, col);
      put(tmp, x + k, y, col);
      put(tmp, x, y - k, col);
      put(tmp, x, y + k, col);
    }
    flush(K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    scene.fill(0);
    tmp.fill(0);

    // Lively bouncy hop every 36 frames
    const t = f / 36;
    let dy = 0, sx = 1, sy = 1;
    if (t < 0.14) {
      const u = t / 0.14;
      dy = Math.sin(u * Math.PI) * 2.5;
      sx = 1 + Math.sin(u * Math.PI) * 0.12;
      sy = 1 - Math.sin(u * Math.PI) * 0.1;
    } else if (t < 0.48) {
      const u = (t - 0.14) / 0.34;
      dy = -Math.sin(u * Math.PI) * 4.5;
      sx = 1 - Math.sin(u * Math.PI) * 0.06;
      sy = 1 + Math.sin(u * Math.PI) * 0.07;
    } else {
      dy = Math.sin((t - 0.48) / 0.52 * Math.PI * 2) * 1.4;
    }

    drawHaloRing(f);
    drawExclam(f, dy, sx, sy);

    const a1 = f % 18;
    if (a1 < 8) star(53, 16, [0, 1, 2, 3, 3, 2, 1, 0][a1]);
    const a2 = (f + 9) % 18;
    if (a2 < 8) star(14, 24, [0, 1, 2, 2, 3, 2, 1, 0][a2]);
    const a3 = (f + 13) % 18;
    if (a3 < 7) star(52, 48, [0, 1, 2, 2, 1, 1, 0][a3]);

    dst.set(scene);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_quest_exclam_16bit;
},
function(){
const gui_quest_question_16bit = (() => {
  // クエスト報告印 16bit (48コマ)
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const field = new Uint32Array(S * S);
  const brush = new Uint32Array(S * S);

  const hx = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = hx("#28161a");
  const G = [hx("#6e2f0e"), hx("#a85214"), hx("#e08f1d"), hx("#ffc733"), hx("#ffe978"), hx("#fffbe3")];
  const GLOW = [hx("#9c5812"), hx("#e09f24"), hx("#ffe261"), hx("#fff8c7")];

  function put(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function stamp(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (brush[i]) field[i] = brush[i];
        else if (edge && (brush[i - 1] || brush[i + 1] || brush[i - S] || brush[i + S])) field[i] = edge;
      }
    }
    brush.fill(0);
  }

  // Smooth thick capsule-spine question mark distance function
  function buildSpine(dy) {
    const pts = [];
    // Upper hook arc from left curl around top right down to neck
    const cx = 34, cy = 22 + dy;
    const rx = 12.2, ry = 10.6;
    for (let i = 0; i <= 26; i++) {
      const a = Math.PI * 1.12 - (i / 26) * (Math.PI * 1.54);
      pts.push({
        x: cx + Math.cos(a) * rx,
        y: cy - Math.sin(a) * ry,
        r: i < 4 ? 5.2 + i * 0.15 : 5.7
      });
    }
    // Smooth curve into vertical stem
    const stem = [
      [42, 29 + dy, 5.6],
      [37.5, 32.5 + dy, 5.5],
      [34.5, 35.5 + dy, 5.4],
      [34, 39.5 + dy, 5.2],
      [34, 41.5 + dy, 5.0],
    ];
    for (const [x, y, r] of stem) pts.push({ x, y, r });
    return pts;
  }

  // Precompute signed distance & normal field at dy = 0 once at init for fast frames
  const spine0 = buildSpine(0);
  const Q_X0 = 14, Q_X1 = 55, Q_Y0 = 7, Q_Y1 = 49;
  const QW = Q_X1 - Q_X0 + 1;
  const QH = Q_Y1 - Q_Y0 + 1;
  const qDist = new Float32Array(QW * QH);
  const qNx = new Float32Array(QW * QH);
  const qNy = new Float32Array(QW * QH);
  for (let y = Q_Y0; y <= Q_Y1; y++) {
    for (let x = Q_X0; x <= Q_X1; x++) {
      let best = 999, bnx = 0, bny = 0;
      for (let i = 0; i < spine0.length; i++) {
        const p = spine0[i];
        const dx = x - p.x, dy0 = y - p.y;
        const d = Math.hypot(dx, dy0) - p.r;
        if (d < best) {
          best = d;
          bnx = dx / p.r;
          bny = dy0 / p.r;
        }
      }
      const idx = (y - Q_Y0) * QW + (x - Q_X0);
      qDist[idx] = best;
      qNx[idx] = bnx;
      qNy[idx] = bny;
    }
  }

  function sampleField(x, y) {
    if (x < Q_X0 || x > Q_X1 || y < Q_Y0 || y > Q_Y1) return -1;
    return (y - Q_Y0) * QW + (x - Q_X0);
  }

  function drawBackHalo(f, dy) {
    // Crisp glowing golden halo ellipse underneath the floating mark
    const cy = 57 + Math.round(dy * 0.2);
    const pulse = Math.sin(f * Math.PI * 2 / 48) * 1.4;
    const rx = 16.5 + pulse;
    const ry = 3.6 + pulse * 0.2;
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const x = Math.round(34 + Math.cos(a) * rx);
      const y = Math.round(cy + Math.sin(a) * ry);
      const wave = Math.sin(a + f * Math.PI * 2 / 48);
      if (wave > 0.1) put(field, x, y, wave > 0.55 ? GLOW[3] : GLOW[2]);
      else put(field, x, y, GLOW[1]);
    }
  }

  function drawQuestionMark(f, dy) {
    const oy = Math.round(dy);
    const gleam = ((f % 48) / 48) * 76 - 14;

    // Extruded bronze 3D side/back thickness (+2, +2)
    for (let y = Q_Y0; y <= Q_Y1; y++) {
      for (let x = Q_X0; x <= Q_X1; x++) {
        const idx = sampleField(x, y);
        if (qDist[idx] <= 0.15) {
          put(brush, x + 2, y + 2 + oy, G[0]);
        }
      }
    }
    // Front golden beveled face
    for (let y = Q_Y0; y <= Q_Y1; y++) {
      for (let x = Q_X0; x <= Q_X1; x++) {
        const idx = sampleField(x, y);
        const d = qDist[idx];
        if (d > 0.05) continue;
        const l = -0.52 * qNx[idx] - 0.62 * qNy[idx] + 0.22;
        let gi = l > 0.62 ? 5 : l > 0.35 ? 4 : l > 0.0 ? 3 : l > -0.3 ? 2 : 1;
        if (d > -1.35) gi = l > 0.12 ? 4 : 1;
        const band = x * 0.72 + (y + oy) * 0.85 - 24;
        if (Math.abs(band - gleam) < 3.0 && gi >= 2) gi = 5;
        else if (Math.abs(band - gleam) < 5.0 && gi >= 2) gi = Math.max(gi, 4);
        put(brush, x, y + oy, G[gi]);
      }
    }

    // Chunky faceted round dot at bottom
    const dotY = Math.round(52.5 + oy);
    const dotR = 5.6;
    for (let y = Math.round(dotY - dotR); y <= Math.round(dotY + dotR + 3); y++) {
      for (let x = Math.round(34 - dotR); x <= Math.round(34 + dotR + 3); x++) {
        const d = Math.hypot((x - 36.4) / dotR, (y - (dotY + 2.5)) / dotR);
        if (d <= 1.0) put(brush, x, y, G[0]);
      }
    }
    for (let y = Math.round(dotY - dotR); y <= Math.round(dotY + dotR); y++) {
      for (let x = Math.round(34 - dotR); x <= Math.round(34 + dotR); x++) {
        const dx = (x - 34) / dotR, dy2 = (y - dotY) / dotR;
        const d = Math.hypot(dx, dy2);
        if (d > 1.0) continue;
        let gi = 3;
        if (d > 0.72) gi = (-dx - dy2) > 0.25 ? 4 : 1;
        else if (dx < -0.15 && dy2 < -0.15) gi = 5;
        else if (dx < 0.25 && dy2 < 0.25) gi = 4;
        else if (dy2 > 0.35) gi = 2;
        put(brush, x, y, G[gi]);
      }
    }
    stamp(K);
  }

  function drawStar(x, y, r) {
    if (r < 1) return;
    put(brush, x, y, G[5]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? G[3] : G[5];
      put(brush, x - k, y, col);
      put(brush, x + k, y, col);
      put(brush, x, y - k, col);
      put(brush, x, y + k, col);
    }
    stamp(K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    field.fill(0);
    brush.fill(0);

    const dy = Math.sin(f * Math.PI * 2 / 48) * 1.8;
    drawBackHalo(f, dy);
    drawQuestionMark(f, dy);

    const s1 = f % 24;
    if (s1 < 10) drawStar(52, 17, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][s1]);
    const s2 = (f + 12) % 24;
    if (s2 < 9) drawStar(15, 36, [0, 1, 2, 3, 2, 2, 1, 0, 0][s2]);
    const s3 = (f + 18) % 24;
    if (s3 < 7) drawStar(48, 49, [0, 1, 2, 2, 1, 1, 0][s3]);

    out.set(field);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_quest_question_16bit;
}
]);
