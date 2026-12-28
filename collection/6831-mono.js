window.pixelBatch("6831-mono",[
function(){
const stone_herb_greenhouse_mono = (() => {
  // ガラス屋根の小さな石造り温室 1-bit木版調 12fps・48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) dest[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { dest[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function line(x0, y0, x1, y1, v, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) tset(x, y, v);
      else {
        const p = Math.ceil(rad);
        for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) tset(x + dx, y + dy, v);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(4, Math.floor(minY)), y1 = Math.min(S - 5, Math.ceil(maxY));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ay = pts[j][1], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(pts[j][0] + (sy - ay) * (pts[i][0] - pts[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(4, Math.round(xs[k])), xb = Math.min(S - 5, Math.round(xs[k + 1]));
        for (let x = xa; x <= xb; x++) tset(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) tset(x, y, fn(x, y, u, v));
      }
    }
  }
  function stoneBlock(x, y, w, h, seed) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (i === 0 || j === 0 || i === w - 1 || j === h - 1) { tset(x + i, y + j, 2); continue; }
        if (i === 1 && j === 1) { tset(x + i, y + j, 1); continue; }
        if (j === 1 && i < w - 2) { tset(x + i, y + j, 1); continue; }
        const shade = 0.28 + (i / w) * 0.26 + (j / h) * 0.22 + (((seed * 17) % 5) - 2) * 0.06;
        tset(x + i, y + j, bayer(x + i, y + j, clamp(shade, 0.08, 0.85)) ? 2 : 1);
      }
    }
  }

  // Pre-bake foreground static frame mullions + stone base + front door + ground tufts!
  const fg = new Uint8Array(S * S);

  // Subtle grass tufts grounding the stone base
  const tufts = [[20, 132], [130, 126], [112, 132], [41, 134]];
  for (let i = 0; i < tufts.length; i++) {
    const [gx, gy] = tufts[i];
    line(gx, gy, gx - 3, gy - 5, 2, 2.0);
    line(gx + 2, gy, gx + 3, gy - 7, 1, 2.0);
    line(gx + 4, gy, gx + 7, gy - 4, 2, 2.0);
  }
  commit(fg, 1.5);

  // Crisp white-painted wrought-iron glass mullions & ridge cresting
  const vFront = [22, 39, 71, 88];
  for (let i = 0; i < vFront.length; i++) {
    const mx = vFront[i];
    line(mx, (mx === 22 || mx === 88) ? 70 : 51, mx, 105, 1, 4.2);
  }
  line(55, 32, 55, 70, 1, 4.2); // gable center mullion
  line(22, 70, 88, 70, 1, 4.2);
  line(22, 87, 88, 87, 1, 3.0);
  line(22, 103, 88, 103, 1, 4.2);

  // Side wall mullions
  line(103, 68, 103, 101, 1, 4.0);
  line(119, 66, 119, 98, 1, 4.0);
  line(135, 64, 135, 95, 1, 4.2);
  line(88, 70, 135, 64, 1, 4.0);
  line(88, 87, 135, 79, 1, 2.8);
  line(88, 103, 135, 95, 1, 4.0);

  // Roof sloped mullions
  line(55, 32, 22, 70, 1, 4.4);
  line(55, 32, 88, 70, 1, 4.4);
  line(71, 30, 105, 68, 1, 3.2);
  line(88, 29, 121, 66, 1, 3.2);
  line(104, 27, 136, 64, 1, 4.4);

  // Decorative cresting spikes along roof ridge
  line(55, 30, 104, 25, 1, 4.5);
  for (let rx = 57; rx <= 102; rx += 11) {
    const ry = 30 - (rx - 55) * 0.1;
    line(rx, ry - 6, rx, ry - 1, 1, 2.6);
  }
  line(55, 23, 55, 29, 1, 3.0);
  commit(fg, 2.0);

  // Low sturdy cobblestone base wall wrapping front & right shaded side
  fillPoly([[19, 105], [90, 105], [90, 133], [19, 133]], () => 2);
  stoneBlock(19, 105, 17, 10, 1); stoneBlock(36, 105, 13, 10, 2);
  stoneBlock(63, 105, 15, 10, 3); stoneBlock(78, 105, 12, 10, 4);
  stoneBlock(19, 115, 12, 9, 5);  stoneBlock(31, 115, 18, 9, 6);
  stoneBlock(63, 115, 12, 9, 7);  stoneBlock(75, 115, 15, 9, 8);
  stoneBlock(19, 124, 19, 9, 9);  stoneBlock(38, 124, 11, 9, 10);
  stoneBlock(63, 124, 14, 9, 11); stoneBlock(77, 124, 13, 9, 12);

  // Shaded right side stone wall sloping upward slightly
  fillPoly([[90, 105], [135, 95], [135, 121], [90, 133]], (x, y) => {
    const shift = Math.floor((x - 90) * 0.22);
    const row = Math.floor((y - 95 + shift) / 9);
    const col = Math.floor((x - 90 + row * 7) / 14);
    const mortar = ((y - 95 + shift) % 9 === 0) || ((x - 90 + row * 7) % 14 === 0);
    if (mortar) return 2;
    const dens = clamp(0.46 + (x - 90) * 0.005 + (((row * 7 + col * 11) % 3) - 1) * 0.08, 0.26, 0.85);
    return bayer(x, y, dens) ? 2 : 1;
  });
  // Crisp stone top cap ledge
  line(19, 103, 90, 103, 1, 2.5);
  line(90, 103, 135, 93, 1, 2.5);
  commit(fg, 2.6);

  // Cute white-framed arched front glass door with brass knob & stone doorstep
  fillPoly([[46, 73], [64, 73], [64, 130], [46, 130]], () => 1);
  fillPoly([[50, 77], [60, 77], [60, 106], [50, 106]], (x, y) => bayer(x, y, 0.30) ? 2 : 1);
  // Leaf silhouette peeking through door pane
  oval(54, 99, 3.8, 3.8, () => 2);
  oval(56, 94, 2.5, 2.5, () => 2);
  line(50, 91, 60, 91, 1, 2.4);
  // Lower door wood panel
  fillPoly([[50, 111], [60, 111], [60, 125], [50, 125]], (x, y) => bayer(x, y, y < 115 ? 0.2 : 0.45) ? 2 : 1);
  // Doorknob highlight
  oval(61, 109, 2.0, 2.0, () => 2);
  tset(61, 108, 1);
  // Stone doorstep
  fillPoly([[43, 128], [67, 128], [70, 134], [40, 134]], (x, y) => y <= 130 ? 1 : (bayer(x, y, 0.45) ? 2 : 1));
  commit(fg, 2.2);

  function plantCluster(cx, cy, r, sway, seed) {
    oval(cx + sway, cy, r, r * 0.84, (x, y, u, v) => {
      const leafTex = Math.sin(x * 0.45 + seed) * 0.16;
      const dens = clamp(0.44 + u * 0.22 + v * 0.34 + leafTex, 0.22, 0.90);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Bright sunlit upper-left foliage dabs
    oval(cx + sway - r * 0.32, cy - r * 0.28, r * 0.28, r * 0.22, () => 1);
  }

  function sparkle(cx, cy, r) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(d) === 1 && Math.abs(i) === r + 1) continue;
        tset(x0 + i, y0 + d, 2);
        tset(x0 + d, y0 + i, 2);
      }
    }
    for (let i = -r; i <= r; i++) { tset(x0 + i, y0, 1); tset(x0, y0 + i, 1); }
    commit(grid, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = (f / 48) * TAU;
    const sway = Math.sin(a) * 1.9;
    const sheen = -24 + (f / 48) * 145;
    grid.fill(0);

    // Translucent glass backdrops with subtle horizontal sheen bands
    fillPoly([[88, 70], [135, 64], [135, 95], [88, 105]], (x, y) => {
      const g = (y - 64) / 41;
      return bayer(x, y, 0.08 + g * 0.16) ? 2 : 1;
    });
    fillPoly([[22, 70], [55, 32], [88, 70], [88, 105], [22, 105]], (x, y) => {
      return bayer(x, y, y < 56 ? 0.02 : y < 80 ? 0.08 : 0.14) ? 2 : 1;
    });
    fillPoly([[55, 32], [104, 27], [136, 64], [88, 70]], (x, y) => {
      const d = (x + y * 0.7) - (sheen + 64);
      if (Math.abs(d) < 6.0) return 1;
      if (Math.abs(d) < 11.0 && ((x + y) & 1) === 0) return 1;
      return bayer(x, y, 0.10 + (y - 27) * 0.004) ? 2 : 1;
    });
    commit(grid, 2.2);

    // Lush swaying interior herbs & potted flowers seen clearly through the glass!
    plantCluster(33, 91, 13.5, sway, 1);
    plantCluster(50, 76, 12.2, -sway * 0.8, 2);
    plantCluster(76, 88, 13.0, sway, 3);
    plantCluster(105, 84, 15.8, sway * 0.9, 4);
    plantCluster(123, 79, 12.5, -sway * 0.7, 5);
    plantCluster(59, 57, 10.2, sway * 0.6, 6);
    // Tiny pots on interior shelf
    const pots = [[33, 100], [74, 98], [103, 93], [119, 90]];
    for (let i = 0; i < pots.length; i++) {
      const [px, py] = pots[i];
      fillPoly([[px - 5, py], [px + 5, py], [px + 3, py + 5], [px - 3, py + 5]],
        (x) => x < px ? 1 : 2);
    }
    // Crisp white flower blossoms peeking inside
    const flowers = [[34, 81], [105, 72], [75, 78], [122, 71]];
    for (let i = 0; i < flowers.length; i++) {
      const fx = flowers[i][0] + sway * 0.5, fy = flowers[i][1];
      oval(fx, fy, 3.0, 3.0, () => 1);
      tset(fx, fy, 2);
    }
    commit(grid, 1.8);

    // Animated diagonal sheen streak across front glass panes
    for (let y = 39; y < 103; y++) {
      for (let x = 25; x < 86; x++) {
        if (y < 70 && Math.abs(x - 55) > (y - 32) * 0.85) continue;
        const d = (x + y * 0.65) - (sheen + 42);
        if (d > 0 && d < 5.0) grid[y * S + x] = 1;
      }
    }

    // Stamp pre-baked crisp mullions, cobblestone walls, front door & doorstep
    for (let i = 0; i < S * S; i++) {
      if (fg[i]) grid[i] = fg[i];
    }

    // Sun sparkle twinkle on sunlit roof peak
    const sk = (f + 6) % 48;
    if (sk < 12) {
      const sr = [0, 3, 5, 7, 5, 3, 0, 0, 2, 4, 2, 0][sk];
      if (sr >= 2) sparkle(80, 32, sr);
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_herb_greenhouse_mono;
},
function(){
const winged_silver_buckler_mono = (() => {
  // 銀翼模様の軽量ナイトヘルム 1-bit木版調 12fps・36コマ（右向き3/4）
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function line(x0, y0, x1, y1, v, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) tset(x, y, v);
      else {
        const p = Math.ceil(rad);
        for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) tset(x + dx, y + dy, v);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(4, Math.floor(minY)), y1 = Math.min(S - 5, Math.ceil(maxY));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ay = pts[j][1], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(pts[j][0] + (sy - ay) * (pts[i][0] - pts[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(4, Math.round(xs[k])), xb = Math.min(S - 5, Math.round(xs[k + 1]));
        for (let x = xa; x <= xb; x++) tset(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d = u * u + v * v;
        if (d <= 1) tset(x, y, fn(x, y, u, v, d));
      }
    }
  }
  function feather(x0, y0, x1, y1, w, shadeOff) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const R = w + 2;
    const xA = Math.max(4, Math.floor(Math.min(x0, x1) - R)), xB = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + R));
    const yA = Math.max(4, Math.floor(Math.min(y0, y1) - R)), yB = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + R));
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const rad = w * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.94);
        if (ex * ex + ey * ey <= rad * rad) {
          // Delicate barb-line engraving on crisp white feathered wing
          const barb = Math.abs(Math.sin(t * 20 + ey * 0.35)) > 0.92 && ey > 0.8 ? 0.32 : 0;
          const dens = clamp(0.06 + t * 0.14 + (ey / (w || 1)) * 0.22 + shadeOff + barb, 0.0, 0.72);
          tset(x, y, bayer(x, y, dens) ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * TAU;
    const bob = Math.round(Math.sin(a) * 1.6);
    const wingWave = Math.sin(a) * 3.2;
    const gleamX = 44 + (f / 36) * 102;
    grid.fill(0);

    // Far-side wing peeking behind crown
    feather(86, 52 + bob, 110, 22 + bob + wingWave * 0.6, 8.8, 0.18);
    feather(91, 60 + bob, 117, 36 + bob + wingWave * 0.6, 7.6, 0.26);
    line(92, 46 + bob, 108, 25 + bob + wingWave * 0.6, 1, 1.8);
    commit(2.4);

    // Flared steel neck guard (gorget) + dark hollow throat shadow
    fillPoly([
      [38, 104 + bob], [112, 106 + bob], [122, 125 + bob],
      [88, 132 + bob], [45, 130 + bob], [29, 121 + bob]
    ], (x, y) => {
      const u = (x - 32) / 88;
      const dens = clamp(0.24 + Math.abs(u - 0.34) * 0.72 + (y - (106 + bob)) * 0.012, 0.08, 0.90);
      return bayer(x, y, dens) ? 2 : 1;
    });
    oval(84, 123 + bob, 26, 8.2, () => 2);
    line(34, 121 + bob, 86, 129 + bob, 1, 2.2);
    commit(2.6);

    // Main polished silver domed helmet shell (facing 3/4 right)
    oval(81, 74 + bob, 40, 41, (x, y, u, v, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      const lit = Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z);
      const streak = Math.abs((x - gleamX) + (y - 68) * 0.55) < 5.2 ? 0.55 : 0;
      if (streak > 0.4 && lit > 0.25) return 1;
      const cross = (lit < 0.32 && ((x + y) % 5 === 0)) ? 0.20 : 0;
      const dens = clamp(0.76 - lit * 0.78 - streak * 0.3 + cross, 0.04, 0.92);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Central raised steel crest ridge
    fillPoly([
      [62, 34 + bob], [84, 29 + bob], [103, 40 + bob], [114, 62 + bob],
      [107, 64 + bob], [95, 45 + bob], [79, 36 + bob], [60, 38 + bob]
    ], (x, y) => (y < 43 + bob ? 1 : (bayer(x, y, 0.35) ? 2 : 1)));
    // Crisp specular curved band on left dome
    line(58, 50 + bob, 50, 76 + bob, 1, 4.2);
    // Riveted brow accents
    const rivets = [[55, 69], [72, 66], [91, 66], [108, 69]];
    for (let i = 0; i < rivets.length; i++) {
      oval(rivets[i][0], rivets[i][1] + bob, 2.6, 2.6, (x, y, u, v) => v < 0 ? 1 : 2);
    }
    commit(2.8);

    // Articulated pointed knight visor beak + eye slit + breather vents
    fillPoly([
      [67, 71 + bob], [119, 69 + bob], [136, 86 + bob],
      [121, 109 + bob], [88, 118 + bob], [65, 99 + bob]
    ], (x, y) => {
      const sweep = (f / 36) * 88;
      const onGleam = Math.abs((x - 65) + (y - (71 + bob)) * 0.55 - sweep) < 6.4 && y <= 92 + bob;
      if (onGleam) return 1;
      const edgeBand = Math.abs((y - (69 + bob)) - (x - 119) * 0.9) < 4.5 && x > 112;
      if (edgeBand) return 1;
      const dens = clamp(0.28 + (y - (71 + bob)) * 0.008 - (x > 108 ? 0.14 : 0), 0.08, 0.65);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Shaded lower chin bevel beneath visor ridge
    fillPoly([[72, 95 + bob], [136, 86 + bob], [121, 109 + bob], [88, 118 + bob]], (x, y) => {
      const hatch = ((x - y) % 4 === 0) ? 0.24 : 0;
      const dens = clamp(0.56 + (y - (95 + bob)) * 0.012 + hatch, 0.34, 0.94);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Razor white highlight line across beak ridge
    line(76, 91 + bob, 132, 85 + bob, 1, 2.4);
    // Sharp solid black visor eye slit with bright brow trim
    fillPoly([[84, 76 + bob], [121, 76 + bob], [126, 82 + bob], [84, 82 + bob]], () => 2);
    line(84, 74 + bob, 121, 74 + bob, 1, 2.2);
    // Diagonal breather vent slots carved in visor cheek
    for (let i = 0; i < 4; i++) {
      const vx = 97 + i * 7, vy = 95 + i * 1.2 + bob;
      line(vx, vy, vx, vy + 7, 2, 2.2);
      line(vx + 2, vy + 1, vx + 2, vy + 6, 1, 1.0);
    }
    // Side hinge rivet
    oval(70, 88 + bob, 2.8, 2.8, (x, y, u, v) => v < 0 ? 1 : 2);
    commit(2.8);

    // Prominent sculpted white feathered side wing ornament!
    feather(62, 83 + bob, 24, 78 + bob + wingWave * 0.4, 7.6, 0.14);
    feather(59, 76 + bob, 20, 62 + bob + wingWave * 0.7, 8.4, 0.06);
    feather(62, 69 + bob, 22, 43 + bob + wingWave, 9.2, 0.0);
    feather(66, 64 + bob, 36, 26 + bob + wingWave * 1.1, 9.6, -0.04);
    // Crisp dark feather separation quills + bright sunlit ridges
    line(48, 76 + bob, 28, 74 + bob + wingWave * 0.4, 2, 1.4);
    line(50, 69 + bob, 27, 60 + bob + wingWave * 0.7, 2, 1.4);
    line(54, 62 + bob, 31, 44 + bob + wingWave, 2, 1.4);
    line(62, 66 + bob, 36, 30 + bob + wingWave * 1.1, 1, 2.2);
    // Decorative wing clasp medallion at root
    oval(64, 78 + bob, 7.5, 7.5, (x, y, u, v) => {
      const d = u * u + v * v;
      if (d > 0.65) return v < 0 ? 1 : 2;
      return (u + v < -0.1) ? 1 : (bayer(x, y, 0.4) ? 2 : 1);
    });
    commit(2.8);

    // Racing metallic visor glint sparkle
    if (f >= 4 && f <= 20) {
      const t = (f - 4) / 16;
      const sx = Math.round(81 + t * 50);
      const sy = Math.round(74 + Math.sin(t * Math.PI) * 11 + bob);
      const r = (t > 0.2 && t < 0.8) ? 7 : 5;
      for (let i = -r - 1; i <= r + 1; i++) {
        for (let d = -1; d <= 1; d++) {
          if (Math.abs(d) === 1 && Math.abs(i) === r + 1) continue;
          tset(sx + i, sy + d, 2);
          tset(sx + d, sy + i, 2);
        }
      }
      for (let i = -r; i <= r; i++) { tset(sx + i, sy, 1); tset(sx, sy + i, 1); }
      commit(0);
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return winged_silver_buckler_mono;
},
function(){
const wooden_loom_shuttle_mono = (() => {
  // 赤い糸が巻かれた機織りシャトル 1-bit木版調 12fps・36コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function line(x0, y0, x1, y1, v, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) tset(x, y, v);
      else {
        const p = Math.ceil(rad);
        for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) tset(x + dx, y + dy, v);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) tset(x, y, fn(x, y, u, v));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * TAU;
    const gx = Math.round(Math.sin(a) * 6.5);
    const gy = Math.round(Math.sin(a * 2) * 1.8);
    const cx = 78 + gx, cy = 62 + gy;
    const gleam = (f / 36) * 112 - 56;
    grid.fill(0);

    // Flowing red yarn thread emerging from brass side eyelet in a wide silky S-wave
    const ex = cx - 9, ey = cy + 14;
    let ox = ex, oy = ey;
    for (let i = 1; i <= 60; i++) {
      const t = i / 60;
      const tx = clamp(ex - Math.sin(t * Math.PI * 1.45) * 26 + t * 42 - gx * t * 0.9, 26, 128);
      const ty = Math.min(128, ey + Math.pow(t, 0.85) * 54 + Math.sin(t * TAU - a) * (6.0 * (0.3 + t * 0.7)));
      const sheen = Math.sin(t * 14 - a * 2) > 0.35;
      line(ox, oy, tx, ty, sheen ? 1 : 2, 4.4);
      if (!sheen && i % 2 === 0) line(ox, oy - 1, tx, ty - 1, 1, 1.4);
      ox = tx; oy = ty;
    }
    commit(2.2);

    // Delicate trailing upper silk wisp behind opposite side
    let wx0 = cx + 23, wy0 = cy - 9;
    for (let i = 1; i <= 18; i++) {
      const t = i / 18;
      const wx = Math.min(138, cx + 23 + Math.sin(t * Math.PI) * 12 + t * 14);
      const wy = Math.max(18, cy - 9 - t * 23 + Math.sin(t * 5 - a) * 4.0);
      line(wx0, wy0, wx, wy, i % 3 === 0 ? 1 : 2, 2.0);
      wx0 = wx; wy0 = wy;
    }
    commit(1.5);

    // Swift horizontal weaving speed dashes
    const vel = Math.cos(a);
    if (Math.abs(vel) > 0.32) {
      const dir = vel > 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        const sy = cy - 16 + i * 16;
        const lx = cx + dir * (58 + (i % 2) * 4);
        const len = 10 + ((i + Math.floor(f / 3)) % 3) * 3;
        if (lx >= 14 && lx <= 142 && lx + dir * len >= 14 && lx + dir * len <= 142) {
          line(lx, sy, lx + dir * len, sy, 1, 2.0);
          commit(1.6);
        }
      }
    }

    // Polished boat-shaped wooden shuttle hull (tilted subtly diagonally)
    const tilt = -0.14;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const halfL = 55, maxW = 24;
    for (let lx = -halfL; lx <= halfL; lx += 0.7) {
      const u = Math.abs(lx) / halfL;
      const hw = maxW * Math.pow(Math.max(0, 1 - u * u), 0.72);
      for (let ly = -hw; ly <= hw; ly += 0.7) {
        const v = ly / (hw || 1);
        const x = cx + lx * ct - ly * st;
        const y = cy + lx * st + ly * ct;
        // Deep hollow cavity around bobbin
        if (Math.abs(lx) < 29 && Math.abs(ly) < 13.8 && (lx * lx / 840 + ly * ly / 190) < 1) {
          tset(x, y, 2);
          continue;
        }
        // Gleaming pointed metal nose tips at both ends
        if (Math.abs(lx) > halfL - 11.5) {
          const dens = clamp(0.18 + v * 0.42 + (lx > 0 ? 0.12 : -0.05), 0.04, 0.85);
          tset(x, y, bayer(Math.round(x), Math.round(y), dens) ? 2 : 1);
          continue;
        }
        // Classic lengthwise wood-grain engraving lines
        const grainWave = Math.sin(lx * 0.09 + ly * 0.52);
        const spec = Math.abs(lx - gleam) < 6 && ly < -5;
        if (spec) { tset(x, y, 1); continue; }
        if (Math.abs(grainWave) > 0.88 && v > -0.3) { tset(x, y, 2); continue; }
        const dens = clamp(0.22 + v * 0.42 + u * 0.12, 0.05, 0.85);
        tset(x, y, bayer(Math.round(x), Math.round(y), dens) ? 2 : 1);
      }
    }
    // Crisp bright sunlit upper wooden rim specular
    for (let lx = -38; lx <= 38; lx += 0.8) {
      const u = Math.abs(lx) / halfL;
      const ly = -maxW * Math.pow(Math.max(0, 1 - u * u), 0.72) + 3.0;
      tset(cx + lx * ct - ly * st, cy + lx * st + ly * ct, 1);
      tset(cx + lx * ct - (ly + 1) * st, cy + lx * st + (ly + 1) * ct, 1);
    }
    // Side brass eyelet ring where thread feeds out
    oval(cx - 11, cy + 17, 4.8, 4.8, (x, y, u, v) => v < 0 ? 1 : 2);
    oval(cx - 11, cy + 17, 1.8, 1.8, () => 2);
    commit(2.8);

    // Steel spindle bar inside hollow
    line(cx - 26, cy + 3.6, cx + 26, cy - 3.6, 1, 2.2);
    commit(1.2);

    // Plump tightly wound red thread bobbin/pirn nestled cleanly inside cavity!
    for (let lx = -22; lx <= 22; lx += 0.65) {
      const u = Math.abs(lx) / 22;
      const hw = 11.2 * (0.45 + 0.55 * Math.sqrt(Math.max(0, 1 - u * u * 0.85)));
      for (let ly = -hw; ly <= hw; ly += 0.65) {
        const v = ly / (hw || 1);
        const x = cx + lx * ct - ly * st;
        const y = cy + lx * st + ly * ct;
        // Curved silky yarn windings tilted slightly diagonally so it reads as soft spun thread
        const wrap = Math.sin(lx * 0.82 + ly * 0.34 + a * 0.5);
        const topGloss = (v > -0.58 && v < -0.18 && wrap > 0.15);
        if (topGloss) { tset(x, y, 1); continue; }
        const groove = wrap < -0.72 && Math.abs(v) < 0.85;
        if (groove) { tset(x, y, 2); continue; }
        const dens = clamp(0.42 + v * 0.38 + u * 0.16 + (wrap < 0 ? 0.10 : -0.06), 0.16, 0.90);
        tset(x, y, bayer(Math.round(x), Math.round(y), dens) ? 2 : 1);
      }
    }
    // Bobbin collar end caps
    line(cx - 23, cy - 1, cx - 23, cy + 8, 1, 2.6);
    line(cx + 23, cy - 8, cx + 23, cy + 1, 1, 2.6);
    commit(2.4);

    // Sharp twinkle sparkle on metal shuttle nose tip
    const sk = (f + 3) % 36;
    if (sk < 10) {
      const r = [0, 3, 5, 6, 5, 3, 2, 1, 0, 0][sk];
      if (r >= 2) {
        const tx = Math.round(cx + 50), ty = Math.round(cy - 9);
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let d = -1; d <= 1; d++) {
            if (Math.abs(d) === 1 && Math.abs(i) === r + 1) continue;
            tset(tx + i, ty + d, 2); tset(tx + d, ty + i, 2);
          }
        }
        for (let i = -r; i <= r; i++) { tset(tx + i, ty, 1); tset(tx, ty + i, 1); }
        commit(0);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_loom_shuttle_mono;
},
function(){
const ink_bottle_gremlin_mono = (() => {
  // 青いインク瓶から出る小悪魔魔物 1-bit木版調 12fps・36コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function line(x0, y0, x1, y1, v, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) tset(x, y, v);
      else {
        const p = Math.ceil(rad);
        for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) tset(x + dx, y + dy, v);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(4, Math.floor(minY)), y1 = Math.min(S - 5, Math.ceil(maxY));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ay = pts[j][1], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(pts[j][0] + (sy - ay) * (pts[i][0] - pts[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(4, Math.round(xs[k])), xb = Math.min(S - 5, Math.round(xs[k + 1]));
        for (let x = xa; x <= xb; x++) tset(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d = u * u + v * v;
        if (d <= 1) tset(x, y, fn(x, y, u, v, d));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * TAU;
    const bounce = Math.abs(Math.sin(a));
    const hop = Math.round(bounce * 5.8);
    const sx = 1 + (0.5 - bounce) * 0.14;
    const sy = 1 - (0.5 - bounce) * 0.14;
    const flap = Math.sin(a * 4) * 7.2;
    const cx = 77;
    grid.fill(0);

    // Popped-off angled wooden cork beside bottle base
    fillPoly([[114, 114], [128, 109], [133, 123], [119, 128]], (x, y) => {
      const dens = clamp(0.16 + (y - 109) * 0.028 + (x - 114) * 0.014, 0.08, 0.85);
      return bayer(x, y, dens) ? 2 : 1;
    });
    line(116, 115, 126, 111, 1, 1.8);
    tset(119, 119, 2); tset(126, 117, 2);
    commit(2.6);

    // Scalloped bat wings sprouting from gremlin shoulders (mid-tone hatched so they contrast the dark body)
    for (const side of [-1, 1]) {
      const wx = cx + side * 18, wy = 64 - hop;
      fillPoly([
        [wx, wy],
        [wx + side * 24, wy - 15 + flap],
        [wx + side * 30, wy - 2 + flap * 0.9],
        [wx + side * 23, wy + 5 + flap * 0.5],
        [wx + side * 21, wy + 13 + flap * 0.3],
        [wx + side * 12, wy + 7],
        [wx, wy + 12]
      ], (x, y) => {
        const hatch = ((x + y * side) % 4 === 0) ? 0.25 : 0;
        const dens = clamp(0.28 + (y - (wy - 8)) * 0.018 + hatch, 0.14, 0.78);
        return bayer(x, y, dens) ? 2 : 1;
      });
      line(wx + side * 4, wy, wx + side * 22, wy - 10 + flap, 1, 2.0);
      commit(2.6);
    }

    // Teardrop glossy ink gremlin emerging & stretching smoothly from bottle neck
    const headY = 59 - hop;
    fillPoly([
      [cx - 14, 87], [cx + 14, 87],
      [cx + 21 * sx, headY + 14], [cx - 21 * sx, headY + 14]
    ], (x, y) => bayer(x, y, clamp(0.72 + (x - cx) * 0.015, 0.45, 0.95)) ? 2 : 1);

    oval(cx, headY, 26 * sx, 26.5 * sy, (x, y, u, v, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      const lit = Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
      const dens = clamp(0.92 - lit * 0.52, 0.42, 0.98);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Crown ink droplet tuft
    fillPoly([
      [cx - 6, headY - 21 * sy], [cx, headY - 34 * sy], [cx + 7, headY - 21 * sy]
    ], (x, y) => bayer(x, y, x < cx ? 0.48 : 0.90) ? 2 : 1);
    // Two mischievous curled horns flanking tuft
    fillPoly([
      [cx - 22 * sx, headY - 12 * sy], [cx - 32 * sx, headY - 27 * sy], [cx - 14 * sx, headY - 20 * sy]
    ], (x, y) => (x < cx - 22 * sx ? 1 : 2));
    fillPoly([
      [cx + 21 * sx, headY - 12 * sy], [cx + 32 * sx, headY - 27 * sy], [cx + 13 * sx, headY - 20 * sy]
    ], (x, y) => bayer(x, y, x < cx + 21 * sx ? 0.62 : 0.95) ? 2 : 1);
    // Glossy liquid white crescent highlight on upper-left cheek/forehead
    line(cx - 17 * sx, headY - 6, cx - 12 * sx, headY - 16 * sy, 1, 4.4);
    oval(cx - 14 * sx, headY + 2, 2.2, 2.2, () => 1);
    // Mischievous glowing pure white eyes (blink briefly at f=18..19)
    if (f === 18 || f === 19) {
      line(cx - 14, headY + 2, cx - 6, headY + 5, 1, 2.5);
      line(cx + 6, headY + 5, cx + 14, headY + 2, 1, 2.5);
    } else {
      fillPoly([[cx - 16, headY - 2], [cx - 5, headY + 2], [cx - 7, headY + 10], [cx - 16, headY + 5]], () => 1);
      fillPoly([[cx + 16, headY - 2], [cx + 5, headY + 2], [cx + 7, headY + 10], [cx + 16, headY + 5]], () => 1);
      tset(cx - 11, headY + 3, 2); tset(cx + 11, headY + 3, 2);
    }
    // Cheeky grin with two tiny white fangs
    line(cx - 11, headY + 14, cx + 11, headY + 14, 1, 2.0);
    line(cx - 7, headY + 15, cx - 6, headY + 19, 1, 2.0);
    line(cx + 7, headY + 15, cx + 6, headY + 19, 1, 2.0);
    commit(2.6);

    // Chunky round faceted glass inkwell bottle at bottom!
    oval(cx, 110, 39.5, 24.5, (x, y, u, v) => {
      const dens = clamp(0.10 + u * 0.22 + v * 0.16, 0.02, 0.56);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Deep sloshing liquid ink inside lower 70% of glass bottle
    oval(cx, 113.5, 33.8, 19.0, (x, y, u, v) => {
      if (y < 99.5 + Math.sin(a * 2 + u * 2.5) * 1.9) {
        return bayer(x, y, clamp(0.08 + u * 0.16, 0.0, 0.35)) ? 2 : 1;
      }
      const wave = Math.sin(x * 0.18 - a * 2) * 0.08;
      return bayer(x, y, clamp(0.62 + u * 0.24 + v * 0.22 + wave, 0.38, 0.96)) ? 2 : 1;
    });
    // Glossy glass reflection arcs
    line(cx - 28, 98, cx - 23, 111, 1, 4.4);
    tset(cx - 25, 93, 1); tset(cx - 26, 94, 1);
    line(cx + 28, 102, cx + 25, 117, 1, 2.2);
    // Thick bottom glass refraction base
    oval(cx, 128.5, 26, 5.2, (x, y, u) => u < 0 ? 1 : (bayer(x, y, 0.6) ? 2 : 1));
    commit(2.8);

    // Tilted cream parchment label on front of inkwell
    fillPoly([[cx - 21, 110], [cx + 9, 105], [cx + 12, 121], [cx - 18, 126]], (x, y) => {
      return bayer(x, y, clamp(0.02 + (y - 105) * 0.012, 0, 0.25)) ? 2 : 1;
    });
    line(cx - 14, 114, cx + 5, 111, 2, 1.8);
    line(cx - 12, 119, cx + 1, 117.5, 2, 1.4);
    commit(2.2);

    // Banded collar & flared glass mouth rim + overflowing ink drip
    fillPoly([[cx - 21, 82], [cx + 21, 82], [cx + 23, 91], [cx - 23, 91]], (x, y) => {
      if (y <= 84) return 1;
      return bayer(x, y, x < cx ? 0.30 : 0.72) ? 2 : 1;
    });
    oval(cx, 80, 24.5, 7.0, (x, y, u, v) => v < 0 ? 1 : (bayer(x, y, 0.35) ? 2 : 1));
    oval(cx, 80, 17.6, 4.2, () => 2);
    // Ink overflow drip over lip
    fillPoly([[cx + 9, 82], [cx + 14, 82], [cx + 14, 94 + Math.round(bounce * 2)], [cx + 9, 92]], () => 2);
    line(cx + 11, 85, cx + 11, 90, 1, 1.5);
    commit(2.6);

    // 3 flying glossy ink droplets arcing cleanly clear of wings
    const drops = [[28, 36, -1, 0], [128, 38, 1, 12], [26, 82, -1, 24]];
    for (let i = 0; i < drops.length; i++) {
      const [bx, by, dir, delay] = drops[i];
      const t = ((f - delay) % 36 + 36) % 36 / 36;
      if (t > 0.72) continue;
      const dx = bx + dir * t * 5.0;
      const dy = by - Math.sin((t / 0.72) * Math.PI) * 9.5 + t * 8.5;
      if (dx >= 14 && dx <= S - 14 && dy >= 14 && dy <= S - 14) {
        oval(dx, dy, 4.2, 5.2, (x, y, u, v) => (v < -0.2 && u < 0.2) ? 1 : 2);
        commit(2.0);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ink_bottle_gremlin_mono;
},
function(){
const clockmaker_loupe_elder_mono = (() => {
  // 片眼鏡の優しい老時計職人 1-bit木版調 12fps・48コマ（正面やや右向き）
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function line(x0, y0, x1, y1, v, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) tset(x, y, v);
      else {
        const p = Math.ceil(rad);
        for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) tset(x + dx, y + dy, v);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(4, Math.floor(minY)), y1 = Math.min(S - 5, Math.ceil(maxY));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ay = pts[j][1], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(pts[j][0] + (sy - ay) * (pts[i][0] - pts[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(4, Math.round(xs[k])), xb = Math.min(S - 5, Math.round(xs[k + 1]));
        for (let x = xa; x <= xb; x++) tset(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d = u * u + v * v;
        if (d <= 1) tset(x, y, fn(x, y, u, v, d));
      }
    }
  }

  function drawGear(cx, cy, rOuter, rInner, teeth, rot) {
    for (let y = Math.floor(cy - rOuter - 2); y <= Math.ceil(cy + rOuter + 2); y++) {
      for (let x = Math.floor(cx - rOuter - 2); x <= Math.ceil(cx + rOuter + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > rOuter || dist < 4.5) continue;
        const ang = Math.atan2(dy, dx) - rot;
        const tooth = Math.cos(ang * teeth) > 0.2;
        if (dist > rInner && !tooth) continue;
        // Open spoked cutout inside ring
        if (dist < rInner - 5.2 && dist > 7.4) {
          if (Math.abs(Math.sin(ang * 2)) >= 0.34) continue;
        }
        const dens = clamp(0.14 + (dx / rOuter) * 0.28 + (dy / rOuter) * 0.26, 0.0, 0.72);
        tset(x, y, bayer(x, y, dens) ? 2 : 1);
      }
    }
    oval(cx - 5, cy - 7, 2.2, 2.2, () => 1);
    commit(2.4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = (f / 48) * TAU;
    const bob = Math.round(Math.sin(a * 2) * 1.6);
    const nod = Math.round(Math.sin(a) * 1.4);
    const cx = 66;
    grid.fill(0);

    // Sturdy craftsman boots
    oval(cx - 14, 129, 12, 7, (x, y, u, v) => v < 0 ? (bayer(x, y, 0.45) ? 2 : 1) : 2);
    oval(cx + 14, 129, 12.6, 7, (x, y, u, v) => v < 0 ? (bayer(x, y, 0.45) ? 2 : 1) : 2);
    commit(2.6);

    // Torso: cream rolled sleeve + dark hatched vest + leather apron with watch chain
    fillPoly([
      [cx - 25, 89 + bob], [cx - 37, 101 + bob], [cx - 30, 113 + bob], [cx - 16, 103 + bob]
    ], (x, y) => bayer(x, y, y < 101 + bob ? 0.02 : 0.22) ? 2 : 1);
    fillPoly([
      [cx - 28, 87 + bob], [cx + 28, 87 + bob], [cx + 32, 124 + bob], [cx - 32, 124 + bob]
    ], (x, y) => {
      const hatch = ((x + y) % 4 === 0) ? 0.22 : 0;
      return bayer(x, y, clamp(0.45 + (x - cx) * 0.008 + hatch, 0.28, 0.90)) ? 2 : 1;
    });
    // Leather work apron over vest
    fillPoly([
      [cx - 19, 94 + bob], [cx + 19, 94 + bob], [cx + 23, 124 + bob], [cx - 23, 124 + bob]
    ], (x, y) => {
      const dens = clamp(0.24 + (x - cx) * 0.012 + (y - 96) * 0.006, 0.12, 0.78);
      return bayer(x, y, dens) ? 2 : 1;
    });
    line(cx - 14, 111 + bob, cx + 5, 111 + bob, 2, 2.0); // pocket lip
    line(cx - 7, 104 + bob, cx + 14, 106 + bob, 1, 2.2); // bright brass pocket-watch chain
    oval(cx + 21, 99 + bob, 2.0, 2.0, () => 1); // vest buttons
    oval(cx + 21, 108 + bob, 2.0, 2.0, () => 1);
    commit(2.8);

    // Right rolled cream sleeve reaching cheerfully toward gear
    fillPoly([
      [cx + 23, 92 + bob], [cx + 42, 99 + bob], [cx + 44, 108 + bob], [cx + 21, 106 + bob]
    ], (x, y) => bayer(x, y, y < 99 + bob ? 0.02 : 0.24) ? 2 : 1);
    commit(2.4);

    // Elder head (gentle warm face facing 3/4 right!)
    const hy = 57 + bob + nod;
    // White fluffy side hair tufts
    oval(cx - 28, hy + 2, 12, 16.5, (x, y, u, v) => bayer(x, y, clamp(0.06 + v * 0.16, 0, 0.32)) ? 2 : 1);
    oval(cx + 25, hy + 4, 10, 12.5, (x, y, u, v) => bayer(x, y, clamp(0.14 + v * 0.20, 0, 0.42)) ? 2 : 1);
    // Face sphere (clean snowy paper white with delicate shadow stipple on right cheek)
    oval(cx + 2, hy + 2, 28, 26.2, (x, y, u, v, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      const lit = Math.max(0, -0.4 * u - 0.5 * v + 0.7 * z);
      const dens = clamp(0.24 - lit * 0.28, 0.0, 0.32);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Gentle arched smiling left eye + warm twinkling right eye
    if (f >= 20 && f <= 23) {
      line(cx - 7, hy + 2, cx + 2, hy + 2, 2, 2.2);
      line(cx + 14, hy + 2, cx + 23, hy + 2, 2, 2.2);
    } else {
      line(cx - 7, hy + 2, cx - 2, hy - 2, 2, 2.4);
      line(cx - 2, hy - 2, cx + 2, hy + 2, 2, 2.4);
      oval(cx + 17, hy + 1, 3.0, 3.2, () => 2);
      tset(cx + 16, hy, 1);
    }
    // Cute rounded nose
    oval(cx + 10.5, hy + 5.5, 5.2, 4.0, (x, y, u, v) => (v > 0.35 ? 2 : (bayer(x, y, 0.08) ? 2 : 1)));
    // Bushy white eyebrows framed by subtle ink strokes
    line(cx - 11, hy - 7, cx + 3, hy - 9, 2, 4.4);
    line(cx - 10, hy - 7.5, cx + 2, hy - 9.5, 1, 2.4);
    line(cx + 11, hy - 9, cx + 25, hy - 7, 2, 4.4);
    line(cx + 12, hy - 9.5, cx + 24, hy - 7.5, 1, 2.4);
    commit(2.6);

    // Big fluffy white mustache & full gentle beard with curved ink hair lines
    oval(cx + 7, hy + 28, 25.5, 16.5, (x, y, u, v) => {
      const wave = Math.abs(Math.sin(x * 0.35)) > 0.90 && v > -0.1;
      if (wave) return 2;
      const dens = clamp(0.02 + v * 0.20 + Math.abs(u) * 0.12, 0.0, 0.42);
      return bayer(x, y, dens) ? 2 : 1;
    });
    oval(cx - 2, hy + 14, 12.2, 5.8, (x, y, u, v) => v > 0.62 ? 2 : 1);
    oval(cx + 18, hy + 14, 11.0, 5.4, (x, y, u, v) => v > 0.62 ? 2 : 1);
    line(cx + 6, hy + 18, cx + 13, hy + 18, 2, 1.8); // gentle warm smile
    commit(2.6);

    // Dark brown craftsman cap + forehead strap + prominent brass magnifying LOUPE!
    fillPoly([
      [cx - 30, hy - 14], [cx - 18, hy - 32], [cx + 12, hy - 34],
      [cx + 28, hy - 23], [cx + 32, hy - 11], [cx - 30, hy - 9]
    ], (x, y) => {
      const hatch = ((x - y) % 5 === 0) ? 0.22 : 0;
      const dens = clamp(0.46 + (x - cx) * 0.008 + (y - (hy - 32)) * 0.008 + hatch, 0.24, 0.90);
      return bayer(x, y, dens) ? 2 : 1;
    });
    line(cx - 29, hy - 13, cx + 30, hy - 13, 2, 5.0);
    line(cx - 27, hy - 13, cx + 28, hy - 13, 1, 1.8);
    // Prominent jeweler's magnifying loupe tilted clearly on forehead with crisp bezel ring
    oval(cx + 16, hy - 21, 12.6, 11.6, (x, y, u, v, d) => {
      if (d > 0.72) return v < -0.15 ? 1 : 2; // crisp dark/bright rim border
      if (d > 0.50) return v < -0.1 ? 1 : (u > 0.2 ? 2 : (bayer(x, y, 0.48) ? 2 : 1));
      if (Math.abs(u + v + 0.35) < 0.26) return 1; // crisp diagonal glass gleam
      return bayer(x, y, clamp(0.38 + u * 0.20 + v * 0.20, 0.20, 0.72)) ? 2 : 1;
    });
    commit(2.8);

    // Rotating spoked pocket-watch gear held proudly in hand!
    drawGear(110, 96 + bob, 23.5, 17.5, 8, a * 2);

    // Cute warm elder hand cradling bottom edge of gear
    oval(cx + 39, 103 + bob, 8.2, 7.0, (x, y, u, v) => (v > 0.3 ? (bayer(x, y, 0.35) ? 2 : 1) : 1));
    commit(2.4);

    // Staggered black-halo sparkles on gear & loupe lens
    const sk = f % 48;
    if (sk < 10) {
      const sr = [0, 3, 5, 5, 3, 2, 1, 0, 0, 0][sk];
      if (sr >= 2) {
        const sx = 124, sy = 77 + bob;
        for (let i = -sr - 1; i <= sr + 1; i++) {
          for (let d = -1; d <= 1; d++) {
            if (Math.abs(d) === 1 && Math.abs(i) === sr + 1) continue;
            tset(sx + i, sy + d, 2); tset(sx + d, sy + i, 2);
          }
        }
        for (let i = -sr; i <= sr; i++) { tset(sx + i, sy, 1); tset(sx, sy + i, 1); }
        commit(0);
      }
    }
    if (sk >= 24 && sk < 34) {
      const sx = cx + 21, sy = 29 + bob + nod;
      for (let i = -4; i <= 4; i++) { tset(sx + i, sy, 2); tset(sx, sy + i, 2); }
      for (let i = -3; i <= 3; i++) { tset(sx + i, sy, 1); tset(sx, sy + i, 1); }
      commit(0);
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockmaker_loupe_elder_mono;
},
function(){
const filter_funnel_sort_ui_mono = (() => {
  // 粒を仕分ける青いフィルターUI 1-bit木版調 12fps・48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d = u * u + v * v;
        if (d <= 1) tset(x, y, fn(x, y, u, v, d));
      }
    }
  }

  function orb(cx, cy, r, kind) {
    oval(cx, cy, r, r, (x, y, u, v) => {
      if (u + v < -0.58) return 1; // crisp bright specular
      if (kind === 0) return (u + v > 0.35 || bayer(x, y, 0.78)) ? 2 : 1; // dark bead
      if (kind === 1) return ((y & 3) === 0 && u + v > -0.2) ? 2 : 1; // light striped bead
      if (kind === 2) return bayer(x, y, clamp(0.42 + u * 0.28 + v * 0.28, 0.14, 0.85)) ? 2 : 1; // stippled mid
      return (u + v > 0.75 || ((x - y) % 5 === 0 && u > 0)) ? 2 : 1; // crisp glossy white
    });
    commit(2.2);
  }

  const beads = [
    [-28, 3, 0],
    [-8, 15, 1],
    [13, 27, 2],
    [30, 39, 3]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const cx = 78;
    const pulse = Math.pow(Math.max(0, Math.sin((f / 48) * TAU * 4)), 3) * 1.8;
    const bob = Math.round(pulse * 0.6);
    grid.fill(0);

    // Distinct patterned beads falling & arcing cleanly above wide funnel mouth
    for (let i = 0; i < beads.length; i++) {
      const [sxOff, delay, kind] = beads[i];
      const t = ((f - delay) % 48 + 48) % 48 / 48;
      if (t > 0.62) continue;
      const u = t / 0.62;
      const ease = u * u;
      const bx = cx + sxOff * (1 - ease * 0.62);
      const by = 21 + u * 30;
      const r = u > 0.84 ? 4.8 : 6.4;
      if (by < 50) orb(bx, by, r, kind);
    }

    // Back dark deep cross-hatched hollow inside opening of funnel bowl
    oval(cx, 53 + bob, 47 + pulse, 14.5, (x, y, u, v) => {
      const cross = ((x + y) % 4 === 0 || (x - y) % 5 === 0) ? 0.28 : 0;
      return bayer(x, y, clamp(v < -0.1 ? 0.88 : 0.64 + cross, 0.50, 0.98)) ? 2 : 1;
    });
    commit(2.6);

    // Beads dipping inside funnel rim right before sorting
    for (let i = 0; i < beads.length; i++) {
      const [sxOff, delay, kind] = beads[i];
      const t = ((f - delay) % 48 + 48) % 48 / 48;
      if (t > 0.62 && t < 0.78) {
        const u = (t - 0.62) / 0.16;
        const bx = cx + sxOff * 0.38 * (1 - u);
        const by = 50 + u * 6.5;
        orb(bx, by, 5.2 - u * 1.8, kind);
      }
    }

    // Plump rounded blue funnel cone body & narrow vertical spout
    const topY = 53 + bob, coneEnd = 92 + bob, spoutEnd = 117 + bob;
    for (let y = coneEnd - 2; y <= spoutEnd; y++) {
      const hw = 10.5 + (y === spoutEnd ? -3.0 : y === spoutEnd - 1 ? -1.4 : 0) + pulse * 0.4;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        const spec = Math.abs(u + 0.38) < 0.26;
        if (spec) { tset(x, y, 1); continue; }
        const hatch = (u > 0.25 && ((x + y) % 4 === 0)) ? 0.22 : 0;
        const dens = clamp(0.42 + u * 0.42 + hatch, 0.14, 0.94);
        tset(x, y, bayer(x, y, dens) ? 2 : 1);
      }
    }
    for (let y = topY; y <= coneEnd; y++) {
      const t = (y - topY) / (coneEnd - topY);
      const hw = 10.8 + (38 + pulse * 0.8) * Math.pow(1 - t, 1.48);
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / (hw || 1);
        // Sweeping specular white curved reflection band down left side
        if (u > -0.66 && u < -0.44 && y > topY + 12) { tset(x, y, 1); continue; }
        const rimShade = t < 0.12 ? 0.14 : 0;
        const cross = (u > 0.34 && ((x - y) % 5 === 0)) ? 0.22 : 0;
        const dens = clamp(0.38 + u * 0.46 + t * 0.14 + rimShade + cross, 0.06, 0.95);
        tset(x, y, bayer(x, y, dens) ? 2 : 1);
      }
    }
    // Thick rounded mouth rim lip
    oval(cx, 53 + bob, 50.5 + pulse, 16.6, (x, y, u, v, d) => {
      if (d < 0.72 && v < 0.25) return 2;
      if (v > 0.2 && u < -0.1) return 1;
      const dens = clamp(0.14 + u * 0.30 + v * 0.22, 0.02, 0.72);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Deep recessed hollow bowl opening inside thick rim
    oval(cx, 52.5 + bob, 41.8 + pulse * 0.8, 10.2, (x, y, u, v) => {
      if (v < -0.15) return 2;
      const cross = ((x + y) % 3 === 0) ? 0.24 : 0;
      return bayer(x, y, clamp(0.64 - v * 0.2 + cross, 0.45, 0.96)) ? 2 : 1;
    });
    // Spout lip rim highlight
    for (let x = cx - 7; x <= cx + 7; x++) {
      tset(x, spoutEnd - 2, x < cx + 1 ? 1 : 2);
    }
    commit(2.8);

    // Freshly sorted glowing white orb emerging & dropping from spout every 24f
    const ot = ((f + 8) % 24) / 24;
    if (ot < 0.88) {
      const oy = Math.min(130, 119 + bob + ot * 12.5);
      const r = ot < 0.2 ? 4.2 + ot * 18 : ot > 0.72 ? 7.4 - (ot - 0.72) * 18 : 7.4;
      oval(cx, oy, r, r, (x, y, u, v, d) => {
        if (d > 0.76 && u + v > 0.25) return 2;
        if (d > 0.65 && bayer(x, y, 0.22)) return 2;
        return 1;
      });
      commit(2.2);

      // Orbiting diamond glint sparkle around sorted luminous bead
      if (ot > 0.16 && ot < 0.78) {
        const sr = Math.round(Math.sin(((ot - 0.16) / 0.62) * Math.PI) * 5.2);
        if (sr >= 2) {
          const sx = cx + 14, sy = Math.round(oy - 2);
          for (let i = -sr - 1; i <= sr + 1; i++) {
            for (let d = -1; d <= 1; d++) {
              if (Math.abs(d) === 1 && Math.abs(i) === sr + 1) continue;
              tset(sx + i, sy + d, 2); tset(sx + d, sy + i, 2);
            }
          }
          for (let i = -sr; i <= sr; i++) { tset(sx + i, sy, 1); tset(sx, sy + i, 1); }
          commit(0);
        }
        tset(cx - 14, Math.round(oy), 1);
        commit(1.6);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return filter_funnel_sort_ui_mono;
},
function(){
const quokka_smiling_leaf_mono = (() => {
  // 笑顔で葉っぱを持つクオッカ 1-bit木版調 12fps・36コマ（正面やや右向き）
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function line(x0, y0, x1, y1, v, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) tset(x, y, v);
      else {
        const p = Math.ceil(rad);
        for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) tset(x + dx, y + dy, v);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(4, Math.floor(minY)), y1 = Math.min(S - 5, Math.ceil(maxY));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ay = pts[j][1], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(pts[j][0] + (sy - ay) * (pts[i][0] - pts[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(4, Math.round(xs[k])), xb = Math.min(S - 5, Math.round(xs[k + 1]));
        for (let x = xa; x <= xb; x++) tset(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d = u * u + v * v;
        if (d <= 1) tset(x, y, fn(x, y, u, v, d));
      }
    }
  }

  function furTone(x, y, u, v, d) {
    const z = Math.sqrt(Math.max(0, 1 - d));
    const lit = Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
    const tuft = ((x + Math.round(Math.sin(y * 0.4) * 2)) % 6 === 0 && (y % 4 === 0)) ? 0.22 : 0;
    const dens = clamp(0.60 - lit * 0.52 + tuft, 0.08, 0.88);
    return bayer(x, y, dens) ? 2 : 1;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const a = (f / 36) * TAU;
    const bounce = Math.abs(Math.sin(a * 2));
    const hop = Math.round(bounce * 6.8);
    const wave = Math.sin(a * 2) * 4.8;
    const earWig = Math.sin(a * 2) * 1.8;
    const cx = 78;
    grid.fill(0);

    // Tiny rounded tail peeking behind left hip
    fillPoly([
      [cx - 22, 114 - hop], [cx - 48, 119 - hop + wave * 0.4],
      [cx - 46, 126 - hop + wave * 0.4], [cx - 20, 124 - hop]
    ], (x, y) => bayer(x, y, y < 119 - hop ? 0.45 : 0.78) ? 2 : 1);
    commit(2.4);

    // Chubby little feet
    oval(cx - 16, 129 - Math.round(bounce * 3), 11.5, 6.5, (x, y, u, v) => bayer(x, y, v < 0 ? 0.25 : 0.62) ? 2 : 1);
    oval(cx + 18, 129 - Math.round(bounce * 3), 12.2, 6.5, (x, y, u, v) => bayer(x, y, v < 0 ? 0.25 : 0.62) ? 2 : 1);
    commit(2.6);

    // Plump pear-shaped body + snowy cream tummy patch
    oval(cx, 110 - hop, 31, 23.5, furTone);
    oval(cx + 3.5, 113.5 - hop, 19, 14.8, (x, y, u, v) => bayer(x, y, clamp(0.02 + v * 0.14 + u * 0.08, 0, 0.24)) ? 2 : 1);
    commit(2.8);

    // Raised arm curves clearly framing cheeks up toward the leaf overhead
    line(cx - 29, 97 - hop, cx - 38, 76 - hop, 1, 7.2);
    line(cx - 38, 76 - hop, cx - 33, 56 - hop, 1, 6.2);
    line(cx + 29, 97 - hop, cx + 38, 76 - hop, 1, 7.2);
    line(cx + 38, 76 - hop, cx + 33, 56 - hop, 1, 6.2);
    commit(2.6);

    // Round fuzzy ears framing crown
    oval(cx - 28, 59 - hop + earWig * 0.5, 11.5, 12.0, (x, y, u, v, d) => furTone(x, y, u, v, d));
    oval(cx - 27.5, 60 - hop + earWig * 0.5, 6.2, 6.6, (x, y, u, v) => bayer(x, y, v < 0 ? 0.0 : 0.24) ? 2 : 1);
    commit(2.6);
    oval(cx + 29, 60 - hop - earWig * 0.5, 11.0, 11.5, (x, y, u, v, d) => furTone(x, y, u, v, d));
    oval(cx + 28.5, 61 - hop - earWig * 0.5, 5.8, 6.2, (x, y, u, v) => bayer(x, y, v < 0 ? 0.08 : 0.34) ? 2 : 1);
    commit(2.6);

    // Signature big round chubby quokka head & joyful smile!
    const hy = 75 - hop;
    oval(cx, hy, 35, 29, furTone);
    // Cute forehead fur tuft
    fillPoly([[cx - 6, hy - 27], [cx - 2, hy - 32], [cx + 4, hy - 27]], () => 1);
    // Soft snowy white muzzle & cheek pillows
    oval(cx + 3.5, hy + 10.5, 26, 14.2, (x, y, u, v) => bayer(x, y, clamp(0.0 + v * 0.14 + Math.abs(u) * 0.06, 0, 0.22)) ? 2 : 1);
    // Delicate cheek stipple rosettes framing smile
    oval(cx - 19, hy + 6, 7.2, 4.4, (x, y) => ((x + y) & 1) === 0 ? 1 : (bayer(x, y, 0.22) ? 2 : 1));
    oval(cx + 24, hy + 5.5, 6.8, 4.2, (x, y) => ((x + y) & 1) === 0 ? 1 : (bayer(x, y, 0.22) ? 2 : 1));
    // Sparkling dark round eyes (brief joyful squint blink at f=16..19)
    if (f >= 16 && f <= 19) {
      line(cx - 16, hy - 2, cx - 11.5, hy - 7, 2, 2.6); line(cx - 11.5, hy - 7, cx - 7, hy - 2, 2, 2.6);
      line(cx + 11.5, hy - 2, cx + 16, hy - 7, 2, 2.6); line(cx + 16, hy - 7, cx + 20.5, hy - 2, 2, 2.6);
    } else {
      oval(cx - 12, hy - 3.5, 4.8, 5.2, () => 2);
      oval(cx + 16.5, hy - 3.5, 4.8, 5.2, () => 2);
      oval(cx - 13.5, hy - 5.2, 1.5, 1.5, () => 1);
      oval(cx + 15.0, hy - 5.2, 1.5, 1.5, () => 1);
    }
    // Adorable glossy button nose
    oval(cx + 3.5, hy + 3.8, 6.2, 4.4, () => 2);
    tset(cx + 1.5, hy + 2.2, 1); tset(cx + 2.5, hy + 2.2, 1);
    // Iconic wide joyful UPWARD-CURVING quokka grin!
    line(cx - 14, hy + 9, cx - 7, hy + 14.2, 2, 2.5);
    line(cx - 7, hy + 14.2, cx + 3.5, hy + 9.6, 2, 2.5);
    line(cx + 3.5, hy + 9.6, cx + 14, hy + 14.2, 2, 2.5);
    line(cx + 14, hy + 14.2, cx + 21, hy + 8.8, 2, 2.5);
    tset(cx - 15.5, hy + 7.2, 2); tset(cx + 22, hy + 7.2, 2);
    // Cute little smile dimple tongue curve
    oval(cx + 3.5, hy + 15.2, 3.0, 2.0, (x, y) => bayer(x, y, 0.45) ? 2 : 1);
    commit(2.8);

    // Rich dark engraved green leaf lifted joyfully overhead!
    const leafX = cx + 1.2 + wave * 1.8;
    const leafY = 33 - hop;
    line(leafX, leafY + 7, leafX - 1.2, leafY + 22, 2, 3.0);
    commit(0);
    fillPoly([
      [leafX, leafY + 8],
      [leafX - 18, leafY + 1],
      [leafX - 21, leafY - 9.5],
      [leafX - 9.2, leafY - 16.5],
      [leafX + 5.0, leafY - 14.2],
      [leafX + 20.5, leafY - 4.6],
      [leafX + 17.5, leafY + 5.8]
    ], (x, y) => {
      const hatch = ((x + y) % 4 === 0) ? 0.24 : 0;
      const dens = clamp(0.46 + (y - (leafY - 14)) * 0.012 + (x - leafX) * 0.008 + hatch, 0.24, 0.90);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Crisp white center vein & side ribs
    line(leafX, leafY + 6, leafX - 2.2, leafY - 12, 1, 2.2);
    line(leafX - 2, leafY - 2, leafX - 11.5, leafY - 7, 1, 1.5);
    line(leafX, leafY - 2, leafX + 11.5, leafY - 4.5, 1, 1.5);
    commit(2.6);

    // Both cute fluffy paws gripping the leaf stem together right above center forehead!
    oval(leafX - 8.2, leafY + 15.5, 7.0, 6.2, (x, y, u, v) => bayer(x, y, v < 0 ? 0.08 : 0.42) ? 2 : 1);
    oval(leafX + 7.8, leafY + 15.5, 7.0, 6.2, (x, y, u, v) => bayer(x, y, v < 0 ? 0.08 : 0.42) ? 2 : 1);
    commit(2.6);

    // Two joyful black-haloed happy sparkles near the raised leaf
    const sk = f % 36;
    if (sk < 10) {
      const r = [0, 3, 5, 5, 3, 2, 3, 4, 2, 0][sk];
      if (r >= 2) {
        const sx = 122, sy = 34 - hop;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let d = -1; d <= 1; d++) {
            if (Math.abs(d) === 1 && Math.abs(i) === r + 1) continue;
            tset(sx + i, sy + d, 2); tset(sx + d, sy + i, 2);
          }
        }
        for (let i = -r; i <= r; i++) { tset(sx + i, sy, 1); tset(sx, sy + i, 1); }
        commit(0);
      }
    }
    if (sk >= 18 && sk < 28) {
      const sx = 32, sy = 39 - hop;
      for (let i = -4; i <= 4; i++) { tset(sx + i, sy, 2); tset(sx, sy + i, 2); }
      for (let i = -3; i <= 3; i++) { tset(sx + i, sy, 1); tset(sx, sy + i, 1); }
      commit(0);
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quokka_smiling_leaf_mono;
},
function(){
const golden_churros_cup_mono = (() => {
  // シナモン香る星型チュロスカップ 1-bit木版調 12fps・48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) tset(x, y, fn(x, y, u, v));
      }
    }
  }

  function drawChurro(x0, y0, x1, y1, hw, seed) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const ux = -dy / len, uy = dx / len;
    for (let s = 0; s <= len; s += 0.65) {
      const cx = x0 + dx * (s / len), cy = y0 + dy * (s / len);
      for (let r = -hw; r <= hw; r += 0.65) {
        const u = r / hw;
        // Bold deep star-fluted crispy dough ridges with white sugar crystal glints!
        const flute = Math.cos(u * Math.PI * 2.5);
        const px = Math.round(cx + ux * r), py = Math.round(cy + uy * r);
        const sug = ((Math.round(s * 0.9 + r * 1.4 + seed * 7) % 17) === 0 && flute > -0.15);
        if (sug) { tset(px, py, 1); continue; }
        if (flute < -0.58) { tset(px, py, 2); continue; }
        const dens = clamp(0.32 + u * 0.28 - flute * 0.30, 0.04, 0.88);
        tset(px, py, bayer(px, py, dens) ? 2 : 1);
      }
    }
    // Scalloped 5-point star cut cross-section on exposed top tip
    for (let dy2 = -hw - 2; dy2 <= hw + 2; dy2++) {
      for (let dx2 = -hw - 2; dx2 <= hw + 2; dx2++) {
        const dist = Math.hypot(dx2, dy2 * 1.35);
        const ang = Math.atan2(dy2 * 1.35, dx2);
        const starR = hw * (0.76 + 0.26 * Math.cos(ang * 5));
        if (dist <= starR) {
          if (dist < starR * 0.45) tset(x0 + dx2, y0 + dy2, 1);
          else if (dist > starR * 0.80) tset(x0 + dx2, y0 + dy2, 2);
          else tset(x0 + dx2, y0 + dy2, bayer(Math.round(x0 + dx2), Math.round(y0 + dy2), 0.28) ? 2 : 1);
        }
      }
    }
    commit(2.6);
  }

  function steamWisp(bx, by, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const phase = (k - Math.floor(f * 0.9) + seed * 14 + 96) % 32;
      if (phase >= 18) continue;
      const sx = bx + Math.sin(k * 0.22 - f * TAU / 48 + seed * 2) * 4.5;
      const sy = by - k;
      if (sy >= 14 && sy <= 140) {
        tset(sx, sy, 1);
        tset(sx + 1, sy, 1);
        tset(sx + 2, sy, 1);
      }
    }
    commit(1.6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const cx = 78;
    grid.fill(0);

    // Rising sweet warm white steam wisps with crisp ink outlines
    steamWisp(55, 42, 24, f, 0);
    steamWisp(78, 35, 22, f, 1);
    steamWisp(103, 42, 24, f, 2);

    // Three golden star-fluted fried churros fanned wider apart
    drawChurro(39, 48, 62, 90, 10.2, 1);
    drawChurro(117, 48, 94, 90, 10.2, 2);
    drawChurro(78, 37, 78, 90, 10.6, 3);

    // Dark inner rim hollow of cup peeking behind churros
    oval(cx, 84, 39.5, 9.6, () => 2);
    commit(2.4);

    // Tapered cheerful red-and-cream striped snack paper cup!
    const topY = 83, botY = 131;
    for (let y = topY; y <= botY; y++) {
      const t = (y - topY) / (botY - topY);
      const hw = 39 - t * 12;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        const whiteStripe = Math.abs(u) < 0.16 || (Math.abs(u) > 0.48 && Math.abs(u) < 0.72);
        if (whiteStripe) {
          const dens = clamp(0.02 + u * 0.18 + t * 0.12, 0.0, 0.38);
          tset(x, y, bayer(x, y, dens) ? 2 : 1);
        } else {
          // Rich dark engraved red stripes with horizontal woodcut shading lines
          const hatch = (y % 4 === 0 && u > 0.15) ? 0.22 : 0;
          const dens = clamp(0.56 + u * 0.28 + t * 0.14 + hatch, 0.36, 0.96);
          tset(x, y, bayer(x, y, dens) ? 2 : 1);
        }
      }
    }
    // Crisp white rolled paper lip rim across top front of cup
    for (let x = cx - 41; x <= cx + 41; x++) {
      const u = (x - cx) / 41;
      const y = topY + Math.round(u * u * -3.2);
      tset(x, y, 1); tset(x, y + 1, 1); tset(x, y + 2, u < 0.25 ? 1 : 2);
      tset(x, y + 3, 2);
    }
    // Cute curved white highlight on left side of paper cup
    for (let y = 90; y <= 124; y++) {
      const t = (y - topY) / (botY - topY);
      const hw = 39 - t * 12;
      tset(Math.round(cx - hw * 0.74), y, 1);
      tset(Math.round(cx - hw * 0.74) + 1, y, 1);
    }
    commit(2.8);

    // Cute crisp star sticker emblem badge on front center of cup
    oval(cx, 107, 10.2, 9.4, () => 2);
    oval(cx, 107, 8.2, 7.6, (x, y, u, v) => (v > 0.45 && bayer(x, y, 0.35)) ? 2 : 1);
    // Tiny inner 5-point star mark
    tset(cx, 103, 2); tset(cx, 104, 2); tset(cx, 105, 2);
    tset(cx - 3, 106, 2); tset(cx + 3, 106, 2); tset(cx - 2, 107, 2); tset(cx + 2, 107, 2);
    tset(cx - 2, 109, 2); tset(cx + 2, 109, 2); tset(cx, 106, 2);
    commit(1.6);

    // Staggered black-haloed sparkling sugar crystals twinkling on churros
    const sparks = [[41, 57, 0], [74, 48, 16], [112, 55, 32], [82, 69, 8], [55, 71, 24]];
    for (let i = 0; i < sparks.length; i++) {
      const [sx, sy, delay] = sparks[i];
      const age = ((f - delay) % 48 + 48) % 48;
      if (age < 10) {
        const sr = [0, 3, 5, 5, 3, 2, 1, 0, 0, 0][age];
        if (sr >= 2) {
          for (let j = -sr - 1; j <= sr + 1; j++) {
            for (let d = -1; d <= 1; d++) {
              if (Math.abs(d) === 1 && Math.abs(j) === sr + 1) continue;
              tset(sx + j, sy + d, 2); tset(sx + d, sy + j, 2);
            }
          }
          for (let j = -sr; j <= sr; j++) { tset(sx + j, sy, 1); tset(sx, sy + j, 1); }
          commit(0);
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_churros_cup_mono;
},
function(){
const snapping_finger_beat_mono = (() => {
  // リズムを刻む指パッチン手元 1-bit木版調 12fps・36コマ（左下の手首から右上へ指を鳴らす）
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function line(x0, y0, x1, y1, v, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) tset(x, y, v);
      else {
        const p = Math.ceil(rad);
        for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) tset(x + dx, y + dy, v);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(4, Math.floor(minY)), y1 = Math.min(S - 5, Math.ceil(maxY));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ay = pts[j][1], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(pts[j][0] + (sy - ay) * (pts[i][0] - pts[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(4, Math.round(xs[k])), xb = Math.min(S - 5, Math.round(xs[k + 1]));
        for (let x = xa; x <= xb; x++) tset(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) tset(x, y, fn(x, y, u, v));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, shadeOff) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const xA = Math.max(4, Math.floor(Math.min(x0, x1) - R)), xB = Math.min(S - 5, Math.ceil(Math.max(x0, x1) + R));
    const yA = Math.max(4, Math.floor(Math.min(y0, y1) - R)), yB = Math.min(S - 5, Math.ceil(Math.max(y0, y1) + R));
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const u = ex / w, v = ey / w;
          const hatch = (v > 0.35 && ((x + y) % 4 === 0)) ? 0.22 : 0;
          const dens = clamp(0.08 + u * 0.16 + v * 0.34 + shadeOff + hatch, 0.0, 0.85);
          tset(x, y, bayer(x, y, dens) ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const b = (f + 7) % 18;
    let snapT = 0, kick = 0;
    if (b >= 6 && b <= 11) {
      snapT = 1 - Math.max(0, (b - 8) / 4) * 0.25;
      kick = Math.round(Math.sin((b - 6) / 6 * Math.PI) * 3.2);
    } else if (b > 11) {
      snapT = 1 - (b - 11) / 7;
    } else {
      snapT = (b / 6) * 0.12;
    }
    const rx = Math.round(-kick * 0.6), ry = Math.round(kick * 0.6);
    grid.fill(0);

    // Stylish wrist cuff sleeve entering cleanly from lower-left
    fillPoly([
      [23, 110 + ry], [51, 85 + ry], [71, 108 + ry], [42, 131 + ry]
    ], (x, y) => {
      const hatch = ((x + y) % 4 === 0) ? 0.24 : 0;
      const dens = clamp(0.46 + (y - 90) * 0.012 + hatch, 0.28, 0.94);
      return bayer(x, y, dens) ? 2 : 1;
    });
    // Crisp white dress shirt inner cuff peeking
    line(48, 87 + ry, 69, 108 + ry, 1, 4.6);
    // Cuff button
    oval(44, 117 + ry, 3.6, 3.6, () => 1);
    tset(44, 117 + ry, 2);
    commit(2.8);

    // Wrist & plump expressive palm core
    cap(51 + rx, 101 + ry, 78 + rx, 80 + ry, 14.2, 19.6, 0.04);
    oval(80 + rx, 80 + ry, 19.2, 17.5, (x, y, u, v) => {
      const hatch = (v > 0.36 && ((x - y) % 4 === 0)) ? 0.22 : 0;
      return bayer(x, y, clamp(0.08 + u * 0.18 + v * 0.30 + hatch, 0.0, 0.80)) ? 2 : 1;
    });
    // Curved engraved palm crease lines
    line(73 + rx, 83 + ry, 87 + rx, 87 + ry, 2, 1.8);
    line(72 + rx, 88 + ry, 81 + rx, 91 + ry, 2, 1.4);
    commit(2.8);

    // Tucked curled pinky & ring fingers
    cap(90 + rx, 90 + ry, 101 + rx, 103 + ry, 6.5, 5.4, 0.18);
    cap(80 + rx, 99 + ry, 90 + rx, 110 + ry, 5.8, 4.6, 0.26);
    commit(2.6);

    // Extended relaxed index finger pointing gracefully upper-right
    cap(80 + rx, 66 + ry, 103 + rx, 51 + ry, 7.4, 5.5, -0.02);
    cap(103 + rx, 51 + ry, 119 + rx, 44 + ry, 5.3, 4.4, -0.04);
    oval(119 + rx, 42 + ry, 2.2, 1.6, () => 1); // fingernail glint
    commit(2.6);

    // Middle finger sweeping swiftly downward into palm heel on snap!
    const mTipX = (112 - snapT * 23) + rx;
    const mTipY = (62 + snapT * 25) + ry;
    const mMidX = (101 - snapT * 7) + rx;
    const mMidY = (67 + snapT * 9) + ry;
    cap(85 + rx, 73 + ry, mMidX, mMidY, 7.6, 6.5, 0.02);
    cap(mMidX, mMidY, mTipX, mTipY, 6.2, 5.1, 0.02);
    oval(mTipX, mTipY - 2, 2.0, 1.5, () => 1);
    commit(2.6);

    // Opposed thumb rising cleanly forward against middle finger base
    const tx = 94 + rx + snapT * 8.0;
    const ty = 67 + ry - snapT * 4.2;
    cap(69 + rx, 76 + ry, 80 + rx, 69 + ry, 8.8, 7.2, -0.04);
    cap(80 + rx, 69 + ry, tx, ty, 7.0, 5.8, -0.06);
    oval(tx, ty - 2, 2.2, 1.8, () => 1);
    commit(2.6);

    // Crisp black-outlined white radial rhythm beat lines & impact flash star!
    if (b >= 6 && b <= 15) {
      const u = (b - 6) / 9;
      const cx = 101, cy = 55;
      const angles = [-2.25, -1.52, -0.78, -0.05, 0.72, -2.95];
      for (let i = 0; i < angles.length; i++) {
        const ang = angles[i];
        const r0 = 15.5 + u * 12;
        const r1 = r0 + (1 - u * 0.55) * (i % 2 === 0 ? 15.5 : 10.5);
        const x0 = cx + Math.cos(ang) * r0, y0 = cy + Math.sin(ang) * r0;
        const x1 = cx + Math.cos(ang) * r1, y1 = cy + Math.sin(ang) * r1;
        line(x0, y0, x1, y1, 1, (u < 0.35 && i % 2 === 0) ? 4.0 : 2.6);
      }
      if (b >= 6 && b <= 9) {
        const sr = [7, 10, 6, 3][b - 6];
        for (let i = -sr; i <= sr; i++) {
          tset(cx + i, cy, 1); tset(cx, cy + i, 1);
        }
        oval(cx, cy, sr * 0.30, sr * 0.30, () => 1);
      }
      commit(2.0);

      // Little crisp popping beat spark dots drifting outward
      if (b >= 7 && b <= 14) {
        const d = (b - 7) * 2.5;
        oval(115 + d, 30 - d * 0.5, 2.2, 2.2, () => 1);
        oval(126 + d * 0.7, 57, 2.0, 2.0, () => 1);
        oval(87 - d * 0.7, 30 - d * 0.4, 2.0, 2.0, () => 1);
        commit(1.8);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snapping_finger_beat_mono;
},
function(){
const warm_water_bottle_knit_mono = (() => {
  // ニットカバー付きの赤い湯たんぽ 1-bit木版調 12fps・48コマ
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;

  const bm = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y, d) => bm[y & 3][x & 3] < d * 16;

  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function tset(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi >= S - 4 || yi >= S - 4) return;
    tmp[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(r) {
    if (bx1 < bx0) return;
    const pad = Math.ceil(r);
    const r2 = r * r + 0.35;
    const xA = Math.max(4, bx0 - pad), xB = Math.min(S - 5, bx1 + pad);
    const yA = Math.max(4, by0 - pad), yB = Math.min(S - 5, by1 + pad);
    if (r > 0) {
      for (let y = by0; y <= by1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -pad; dy <= pad; dy++) {
            const ny = y + dy;
            if (ny < 4 || ny >= S - 4) continue;
            for (let dx = -pad; dx <= pad; dx++) {
              if (dx * dx + dy * dy > r2) continue;
              const nx = x + dx;
              if (nx < 4 || nx >= S - 4) continue;
              const ni = ny * S + nx;
              if (!tmp[ni]) grid[ni] = 2;
            }
          }
        }
      }
    }
    for (let y = yA; y <= yB; y++) {
      const row = y * S;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) { grid[i] = tmp[i]; tmp[i] = 0; }
      }
    }
    bx0 = by0 = S; bx1 = by1 = 0;
  }
  function line(x0, y0, x1, y1, v, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1.2) tset(x, y, v);
      else {
        const p = Math.ceil(rad);
        for (let dy = -p; dy <= p; dy++) for (let dx = -p; dx <= p; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) tset(x + dx, y + dy, v);
        }
      }
    }
  }
  function fillPoly(pts, fn) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(4, Math.floor(minY)), y1 = Math.min(S - 5, Math.ceil(maxY));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ay = pts[j][1], by = pts[i][1];
        if ((ay <= sy) !== (by <= sy)) xs.push(pts[j][0] + (sy - ay) * (pts[i][0] - pts[j][0]) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(4, Math.round(xs[k])), xb = Math.min(S - 5, Math.round(xs[k + 1]));
        for (let x = xa; x <= xb; x++) tset(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) tset(x, y, fn(x, y, u, v));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = (f / 48) * TAU;
    const puff = Math.sin(a * 2) * 1.4;
    const cx = 78;
    grid.fill(0);

    // Tiny rubber bottom tab peeking beneath knit bottle cover
    fillPoly([[cx - 9, 126], [cx + 9, 126], [cx + 7, 132], [cx - 7, 132]], (x) => x < cx ? 1 : 2);
    tset(cx, 129, 2);
    commit(2.4);

    // Flared white-rimmed rubber funnel mouth collar peeking behind stopper
    fillPoly([[cx - 21, 39], [cx + 21, 39], [cx + 16, 57], [cx - 16, 57]], (x, y) => {
      const u = (x - cx) / 21;
      return bayer(x, y, clamp(0.06 + u * 0.24 + (y - 39) * 0.012, 0.0, 0.56)) ? 2 : 1;
    });
    oval(cx, 40, 21, 5.8, (x, y, u, v) => v < 0 ? 1 : (bayer(x, y, 0.22) ? 2 : 1));
    commit(2.6);

    // Ribbed ivory screw stopper/plug cap
    for (let y = 25; y <= 48; y++) {
      const hw = y <= 32 ? 11.2 : 9.8;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        const rib = (y >= 27 && y <= 31 && ((Math.abs(x - cx) % 4) === 1)) ? 0.52 : 0;
        const dens = clamp(0.02 + u * 0.24 + (y - 25) * 0.008 + rib, 0.0, 0.85);
        tset(x, y, bayer(x, y, dens) ? 2 : 1);
      }
    }
    oval(cx, 25.5, 10.6, 3.2, (x, y, u) => u < 0.25 ? 1 : (bayer(x, y, 0.35) ? 2 : 1));
    commit(2.6);

    // Plump cozy hot water bottle wrapped in cable-knit sweater cover!
    const cy = 94;
    const rx = 41.5 + puff * 1.4, ry = 36.5 - puff * 0.6;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = Math.pow(Math.abs(u), 2.8) + Math.pow(Math.abs(v), 2.8);
        if (d > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d * 0.85));
        const colX = x - cx, rowY = y - cy;
        const lit = Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
        let knit = 0;
        if (Math.abs(colX) < 12.5) {
          // Sculpted vertical center cable-knit braid twist!
          const twist = Math.sin(rowY * 0.37 + Math.abs(colX) * 0.34);
          if (Math.abs(colX) < 2.0 && Math.abs(twist) < 0.3) knit = 0.42;
          else knit = twist > 0.32 ? -0.28 : twist < -0.52 ? 0.34 : 0.04;
        } else {
          // Clean vertical ribbed sweater columns
          const colMod = Math.abs(colX) % 9;
          if (colMod === 0 || colMod === 1) knit = 0.36; // deep rib groove
          else if (colMod === 4 || colMod === 5) knit = -0.14; // rounded rib ridge
          // Subtle diagonal V-stitch notch
          if (colMod > 1 && colMod < 8 && ((Math.abs(colX) + rowY) % 8 === 0)) knit += 0.16;
        }
        const dens = clamp(0.68 - lit * 0.60 + knit, 0.04, 0.94);
        tset(x, y, bayer(x, y, dens) ? 2 : 1);
      }
    }
    // Crisp curved highlight arc on upper-left plush curve
    line(cx - 28, 71, cx - 34, 87, 1, 2.4);
    // Ribbed bottom hem trim band
    for (let x = cx - 28; x <= cx + 28; x++) {
      const rib = (Math.abs(x - cx) % 4) < 2;
      tset(x, 123, rib ? 2 : 1);
      tset(x, 124, rib ? 2 : 1);
      tset(x, 125, rib ? 2 : 1);
    }
    commit(2.8);

    // Thick folded ribbed turtleneck knit collar hugging neck!
    for (let y = 48; y <= 62; y++) {
      const hw = 23.5 + (y - 48) * 1.0;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        const rib = (Math.abs(x - cx) % 7) < 2 ? 0.38 : -0.06;
        const dens = clamp(0.50 + u * 0.24 + (y - 48) * 0.015 + rib, 0.20, 0.94);
        tset(x, y, bayer(x, y, dens) ? 2 : 1);
      }
    }
    commit(2.6);
    // Cozy snowy-white knitted drawstring ribbon bow popping crisply over dark collar!
    line(cx - 23, 60, cx + 23, 60, 1, 3.6);
    oval(cx - 9.2, 63.5, 7.0, 4.6, (x, y, u, v) => (v > 0.55 && bayer(x, y, 0.40)) ? 2 : 1);
    oval(cx + 9.2, 63.5, 7.0, 4.6, (x, y, u, v) => (v > 0.55 && bayer(x, y, 0.40)) ? 2 : 1);
    oval(cx, 62.5, 3.0, 3.0, () => 1);
    line(cx - 2, 65, cx - 7, 76, 1, 3.2);
    line(cx + 2, 65, cx + 7, 76, 1, 3.2);
    commit(2.0);

    // 5 cozy rising warm steam puffs with crisp ink outlines
    const puffs = [
      [32, 69, 38, 5.2],
      [124, 66, 10, 5.4],
      [39, 46, 20, 4.4],
      [117, 44, 32, 4.8],
      [78, 29, 18, 3.8]
    ];
    for (let i = 0; i < puffs.length; i++) {
      const [bx, by, delay, maxR] = puffs[i];
      const t = ((f - delay) % 48 + 48) % 48 / 48;
      if (t > 0.72) continue;
      const u = t / 0.72;
      const sx = bx + Math.sin(u * TAU + delay) * 4.2;
      const sy = by - u * 19;
      const r = maxR * Math.sin(u * Math.PI);
      if (sy >= 12 && sy <= 140 && r > 1.6) {
        oval(sx, sy, r, r * 0.9, (x, y, ux, vy) => (vy > 0.55 && bayer(x, y, 0.35)) ? 2 : 1);
        commit(1.8);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return warm_water_bottle_knit_mono;
}
]);
