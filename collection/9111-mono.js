window.pixelBatch("9111-mono",[
function(){
const food_old_fashioned_donut_mono = (() => {
  // オールドファッション 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function buildDonut() {
    const cx = 78, cy = 78, rx = 56, ry = 46, irx = 20, iry = 15.5;

    // Thick toasted underside skirt (gives chunky 3/4 ring volume)
    for (let y = 36; y <= 136; y++) {
      for (let x = 18; x <= 138; x++) {
        const u = (x - cx) / rx, v = (y - (cy + 10)) / ry;
        const r = Math.hypot(u, v);
        const iu = (x - cx) / irx, iv = (y - (cy + 10)) / iry;
        const ir = Math.hypot(iu, iv);
        const ang = Math.atan2(v, u);
        const petal = Math.abs(Math.sin(ang * 4.5)) * 0.055;
        if (r > 1 + petal || ir < 1) continue;
        // Exposed underside shaded darker on right, crunchy stippled golden on left
        const isChocoSide = (x - cx) > Math.sin((y - cy) * 0.09) * 8;
        const dens = isChocoSide ? 0.88 : (0.58 + Math.max(0, v) * 0.25);
        layer[y * S + x] = (bayer(x, y) < dens || (v > 0.3 && (x + y) % 3 === 0)) ? 1 : 2;
      }
    }
    flushLayer(base, 2.7);

    // Main top torus body: left = cracked golden dough, right = glossy dipped dark chocolate
    for (let y = 26; y <= 128; y++) {
      for (let x = 18; x <= 138; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r = Math.hypot(u, v);
        const iu = (x - cx) / irx, iv = (y - cy) / iry;
        const ir = Math.hypot(iu, iv);
        const ang = Math.atan2(v, u);
        // Classic crunchy old-fashioned radial lobe notches on dough edge
        const isRight = (x - cx) > (v > 0 ? 4 : -6) + Math.sin(v * 5.2) * 7.5;
        const petal = isRight ? 0.02 : (Math.sin(ang * 9) * 0.045 + Math.cos(ang * 5) * 0.025);
        if (r > 1 + petal || ir < 1) continue;

        // Torus radial position (0 at hole rim, 1 at outer edge)
        const tr = clamp((r - 0.36) / 0.64, 0, 1);

        if (isRight) {
          // Glossy dark chocolate glaze with dramatic curved white reflection ribbons!
          const shineArc1 = tr > 0.28 && tr < 0.46 && ang > -1.25 && ang < 0.48;
          const shineArc2 = tr > 0.50 && tr < 0.60 && ang > 0.65 && ang < 1.12;
          const rimLight = tr > 0.84 && tr < 0.91 && ang > -0.2 && ang < 1.1 && (x % 3 !== 0);
          if (shineArc1 || shineArc2 || rimLight) {
            layer[y * S + x] = 2;
          } else {
            // Very dark woodcut chocolate (rich specular contrast!)
            const dens = 0.84 + tr * 0.12;
            layer[y * S + x] = (bayer(x, y) < dens) ? 1 : 2;
          }
        } else {
          // Crunchy cracked golden old-fashioned dough!
          const crackWave = Math.sin(ang * 10.5 + tr * 1.4);
          const crack = Math.abs(crackWave) < 0.13 && tr > 0.18 && tr < 0.92;
          // Raised donut crown ring highlight
          const crown = tr > 0.26 && tr < 0.62 && v < 0.35;
          let dens = crown ? 0.10 + (1 - Math.abs(tr - 0.44) * 2) * 0.06 : (0.34 + Math.pow(Math.abs(tr - 0.45) * 2, 1.4) * 0.36);
          if (v > 0.2) dens += 0.14;
          const h = hash(Math.floor(x / 3), Math.floor(y / 3));
          if (h > 0.86) dens += 0.22;
          if (crack) layer[y * S + x] = 1;
          else layer[y * S + x] = bayer(x, y) < clamp(dens, 0.03, 0.90) ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.7);

    // Crisp scalloped drip seam line separating chocolate glaze from dough
    for (let y = 32; y <= 125; y++) {
      const v = (y - cy) / ry;
      const sx = cx + (v > 0 ? 4 : -6) + Math.sin(v * 5.2) * 7.5;
      const u = (sx - cx) / rx;
      const r = Math.hypot(u, v);
      const ir = Math.hypot((sx - cx) / irx, (y - cy) / iry);
      if (r <= 1.02 && ir >= 0.98) {
        for (let k = -1; k <= 1; k++) put(base, sx + k, y, 1);
        put(base, sx + 2, y, 2); // crisp tiny white edge pop on chocolate border
      }
    }

    // Crisp inner ring shadow inside center hole
    for (let y = cy - 16; y <= cy + 16; y++) {
      for (let x = cx - 21; x <= cx + 21; x++) {
        const iu = (x - cx) / irx, iv = (y - cy) / iry;
        const ir = Math.hypot(iu, iv);
        if (ir < 1 && ir > 0.84) put(base, x, y, 1);
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildDonut();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.fill(0);
    const ox = Math.round(Math.sin(f * Math.PI / 24) * 1.4);
    const oy = Math.round(Math.cos(f * Math.PI / 24) * 1.2);
    for (let y = 22; y < 140; y++) {
      const ty = y + oy;
      if (ty < 4 || ty >= S - 4) continue;
      for (let x = 14; x < 142; x++) {
        const tx = x + ox;
        if (tx < 4 || tx >= S - 4) continue;
        const v = base[y * S + x];
        if (v) grid[ty * S + tx] = v;
      }
    }
    const stars = [[106 + ox, 54 + oy, 4, 5], [118 + ox, 92 + oy, 22, 4], [48 + ox, 62 + oy, 36, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_old_fashioned_donut_mono;
},
function(){
const food_apple_danish_mono = (() => {
  // アップルデニッシュ 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function inDiamond(x, y, cx, cy, hw, hh) {
    return Math.abs(x - cx) / hw + Math.abs(y - cy) / hh <= 1;
  }

  function buildDanish() {
    const cx = 78, cy = 78, hw = 58, hh = 34, sideH = 26;

    // Stacked flaky puff pastry left & right walls
    for (let y = cy; y <= cy + hh + sideH; y++) {
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = x - cx;
        const slopeTop = cy + hh * (1 - Math.abs(dx) / hw);
        const slopeBot = slopeTop + sideH;
        if (y < slopeTop || y > slopeBot) continue;
        const ly = y - slopeTop;
        // Laminated crisp horizontal puff-pastry layers
        const layerWave = Math.sin(ly * 1.15);
        const isCrevice = layerWave < -0.58;
        const isRight = dx > 0;
        if (isCrevice) {
          layer[y * S + x] = 1;
        } else {
          const baseDens = isRight ? 0.56 : 0.24;
          const bump = layerWave > 0.45 ? -0.14 : 0.08;
          layer[y * S + x] = bayer(x, y) < clamp(baseDens + bump + ly / sideH * 0.16, 0.04, 0.90) ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.7);

    // Subtle crisp vertical seam at front diamond corner
    for (let y = cy + hh; y <= cy + hh + sideH; y++) {
      put(base, cx, y, 1);
      put(base, cx - 1, y, 2); // sunlit corner bevel
    }

    // Golden toasted top diamond rim
    for (let y = cy - hh; y <= cy + hh; y++) {
      for (let x = cx - hw; x <= cx + hw; x++) {
        if (!inDiamond(x, y, cx, cy, hw, hh)) continue;
        const dist = Math.abs(x - cx) / hw + Math.abs(y - cy) / hh;
        const h = hash(Math.floor(x / 3), Math.floor(y / 3));
        if (dist > 0.62) {
          // Outer golden crust border frame with delicate crumb specks
          let dens = 0.18 + (x > cx ? 0.14 : 0) + (y > cy ? 0.14 : 0);
          if (dist > 0.90) dens += 0.24;
          if (h > 0.86) dens += 0.22;
          layer[y * S + x] = bayer(x, y) < clamp(dens, 0.04, 0.86) ? 1 : 2;
        } else {
          // Recessed pale creamy custard well inside danish
          const rimSh = dist > 0.54 ? 0.48 : 0.05;
          layer[y * S + x] = bayer(x, y) < rimSh ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.5);

    // Crisp inner rim edge line around custard well
    for (let y = cy - hh; y <= cy + hh; y++) {
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dist = Math.abs(x - cx) / hw + Math.abs(y - cy) / hh;
        if (Math.abs(dist - 0.62) < 0.024) put(base, x, y, 1);
      }
    }

    // Fan of 5 overlapping glossy stewed apple slices crowning center!
    const slices = [
      [58, 76, 15, 19, -0.62],
      [68, 71, 15, 20, -0.34],
      [79, 68, 15, 20, -0.04],
      [90, 71, 15, 19, 0.26],
      [99, 77, 14, 18, 0.56]
    ];
    for (const [sx, sy, rx, ry, ang] of slices) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let y = Math.floor(sy - ry - 3); y <= Math.ceil(sy + ry + 3); y++) {
        for (let x = Math.floor(sx - rx - 3); x <= Math.ceil(sx + rx + 3); x++) {
          const dx = x - sx, dy = y - sy;
          const u = (dx * ca + dy * sa) / rx;
          const v = (-dx * sa + dy * ca) / ry;
          const r = Math.hypot(u, v);
          if (r > 1 || v > 0.44) continue;
          // Curved apple slice peel edge (rich dark band along top rim)
          if (r > 0.78 && v < 0.08) {
            layer[y * S + x] = (r > 0.88 && v < -0.24 && ((x + y) % 2 === 0)) ? 2 : 1;
          } else {
            // Glossy honeyed stewed apple flesh with delicate radial curve hatch
            const spec = u < -0.18 && v < -0.28 && r < 0.62;
            const curveLine = Math.abs(r - 0.54) < 0.05 && v < 0.12;
            const dens = spec ? 0.0 : (0.18 + Math.max(0, v + 0.3) * 0.34 + Math.max(0, u) * 0.16);
            layer[y * S + x] = (curveLine || bayer(x, y) < dens) ? 1 : 2;
          }
        }
      }
      flushLayer(base, 1.9);
    }

    // Tiny glossy mint/syrup leaf accent peeking behind top slice
    for (let y = 44; y <= 55; y++) {
      for (let x = 74; x <= 84; x++) {
        const u = (x - 79) / 5, v = (y - 49.5) / 5.5;
        if (Math.hypot(u, v) <= 1) layer[y * S + x] = bayer(x, y) < 0.62 ? 1 : 2;
      }
    }
    flushLayer(base, 1.4);

    // Subtle crisp powdered sugar specks sprinkled on danish rim corners
    const sugars = [[35, 78], [41, 74], [47, 86], [110, 74], [118, 79], [107, 87], [78, 102], [68, 96]];
    for (const [qx, qy] of sugars) {
      put(base, qx, qy, 2);
      put(base, qx + 1, qy, 2);
    }
  }

  function drawSheen(f) {
    const t = f % 36;
    if (t >= 18) return;
    const sweep = (t - 4) * 4.5;
    for (let y = 51; y <= 84; y++) {
      for (let x = 48; x <= 108; x++) {
        const band = (x - 52) * 0.8 + (y - 54) - sweep;
        if (band > -2.5 && band < 2.5 && base[y * S + x] === 1 && ((x + y) % 2 === 0)) {
          if (base[y * S + x - 3] && base[y * S + x + 3] && base[(y - 3) * S + x] && base[(y + 3) * S + x]) {
            put(grid, x, y, 2);
          }
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildDanish();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawSheen(f);
    const stars = [[75, 57, 4, 5], [96, 70, 22, 4], [58, 72, 34, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_apple_danish_mono;
},
function(){
const food_teriyaki_burger_mono = (() => {
  // てりやきバーガー 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function bakeSprite(fn) {
    const tmp = new Uint8Array(N);
    fn(tmp);
    const idxs = [], vals = [];
    for (let i = 0; i < N; i++) {
      if (tmp[i]) { idxs.push(i); vals.push(tmp[i]); }
    }
    return { i: Int32Array.from(idxs), v: Uint8Array.from(vals) };
  }

  function blit(sp, dy) {
    const shift = dy * S;
    const idxs = sp.i, vals = sp.v;
    for (let k = 0; k < idxs.length; k++) {
      const ti = idxs[k] + shift;
      if (ti >= S * 3 && ti < N - S * 3) grid[ti] = vals[k];
    }
  }

  const botBun = bakeSprite(dst => {
    for (let y = 109; y <= 132; y++) {
      const t = (y - 109) / 23;
      const hw = 49 - Math.pow(t, 2.5) * 10;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        let dens = 0.16 + t * 0.44 + Math.max(0, u) * 0.18;
        if (t < 0.24) dens = 0.04;
        if (t > 0.72) dens += 0.14;
        layer[y * S + x] = bayer(x, y) < clamp(dens, 0.02, 0.86) ? 1 : 2;
      }
    }
    flushLayer(dst, 2.7);
  });

  const patty = bakeSprite(dst => {
    const yTop = 88;
    const drips = [[46, 114, 5.5], [68, 118, 6.2], [93, 116, 5.8], [112, 111, 5.0]];
    for (let y = yTop; y <= 120; y++) {
      for (let x = 25; x <= 131; x++) {
        const u = (x - 78) / 52;
        let inside = y >= yTop && y <= yTop + 21 && Math.abs(u) <= 1 - Math.pow((y - (yTop + 10.5)) / 14, 4) * 0.15;
        for (const [dx, dby, w] of drips) {
          const du = (x - dx) / w;
          if (Math.abs(du) <= 1 && y >= yTop + 12) {
            const bot = dby - (1 - Math.sqrt(Math.max(0, 1 - du * du))) * w * 0.7;
            if (y <= bot) inside = true;
          }
        }
        if (!inside) continue;

        const spec1 = y >= yTop + 4 && y <= yTop + 7 && x >= 42 && x <= 64;
        const spec2 = y >= yTop + 5 && y <= yTop + 8 && x >= 83 && x <= 97;
        let specDrip = false;
        for (const [dx, dby] of drips) {
          if (Math.hypot((x - dx + 1.2) / 1.8, (y - (dby - 4.2)) / 2.6) < 1) specDrip = true;
        }
        if (spec1 || spec2 || specDrip) { layer[y * S + x] = 2; continue; }

        const h = hash(Math.floor(x / 2), Math.floor(y / 2));
        const dens = 0.76 + (y - yTop) / 28 * 0.16;
        layer[y * S + x] = (bayer(x, y) < dens || h > 0.85) ? 1 : 2;
      }
    }
    flushLayer(dst, 2.5);
  });

  const lettuce = bakeSprite(dst => {
    for (let y = 69; y <= 94; y++) {
      for (let x = 19; x <= 137; x++) {
        const u = (x - 78) / 58;
        if (Math.abs(u) > 1) continue;
        const top = 73 + Math.sin(u * 5.2) * 2.5;
        const bot = 87 + Math.sin(u * 13.5 + 0.6) * 5.5 + (1 - u * u) * 2.5;
        if (y < top || y > bot) continue;
        const frac = (y - top) / (bot - top || 1);
        let dens = 0.08 + Math.max(0, frac - 0.35) * 0.44 + Math.max(0, u) * 0.12;
        if (frac < 0.30) dens = 0.0;
        const crease = Math.abs(Math.sin(u * 13.5 + 0.6)) < 0.14 && frac > 0.35;
        layer[y * S + x] = (crease || bayer(x, y) < clamp(dens, 0, 0.80)) ? 1 : 2;
      }
    }
    flushLayer(dst, 2.2);
  });

  const mayo = bakeSprite(dst => {
    for (let y = 65; y <= 80; y++) {
      for (let x = 28; x <= 128; x++) {
        const u = (x - 78) / 48;
        const wave = Math.sin(u * 9.5) * 3.0;
        const top = 67;
        const bot = 75 + wave;
        if (y < top || y > bot) continue;
        const sh = y > bot - 2.2 ? 0.22 : 0.0;
        layer[y * S + x] = bayer(x, y) < sh ? 1 : 2;
      }
    }
    flushLayer(dst, 1.9);
  });

  const topBun = bakeSprite(dst => {
    const cx = 78, cy = 69, rx = 52, ry = 43;
    for (let y = 24; y <= 72; y++) {
      for (let x = 24; x <= 132; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (v > 0.05 || Math.hypot(u, v) > 1) continue;
        const r = Math.hypot(u + 0.18, v + 0.44);
        // Lighter fluffy golden top bun so sesame seeds read cleanly
        let dens = 0.04 + Math.pow(Math.max(0, r - 0.24), 1.45) * 0.50 + Math.max(0, u) * 0.14;
        if (r < 0.32) dens = 0.0;
        if (v > -0.10) dens += 0.18;
        layer[y * S + x] = bayer(x, y) < clamp(dens, 0, 0.78) ? 1 : 2;
      }
    }
    flushLayer(dst, 2.7);

    const seeds = [
      [56, 40], [72, 34], [91, 37], [105, 45],
      [44, 52], [62, 49], [79, 46], [96, 51], [112, 56],
      [52, 60], [70, 58], [88, 59], [104, 62]
    ];
    for (const [sx, sy] of seeds) {
      for (let j = -2; j <= 2; j++) {
        for (let i = -3; i <= 3; i++) {
          if (i * i / 7 + j * j / 3.5 <= 1) put(layer, sx + i, sy + j, 2);
        }
      }
      flushLayer(dst, 1.3);
    }
  });

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.fill(0);
    const bounce = Math.sin(f * Math.PI / 24);
    const pDy = Math.round(bounce * 0.8);
    const lDy = Math.round(bounce * 1.4);
    const bDy = Math.round(bounce * 2.2);

    blit(botBun, 0);
    blit(patty, pDy);
    blit(lettuce, lDy);
    blit(mayo, lDy);
    blit(topBun, bDy);

    const stars = [[62, 96 + pDy, 4, 5], [96, 98 + pDy, 24, 4], [118, 36 + bDy, 36, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }

    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_teriyaki_burger_mono;
},
function(){
const food_oyakodon_egg_mono = (() => {
  // とろとろ親子煮 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function buildSkillet() {
    // Classic upright angled oyakodon-nabe iron handle extending upper-right
    const pts = [[113, 86], [123, 68], [134, 42], [142, 42]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      for (let t = 0; t <= 24; t++) {
        const k = t / 24;
        const px = ax + (bx - ax) * k, py = ay + (by - ay) * k;
        const ed = disc(i === 2 ? 3.0 : 3.6);
        for (let m = 0; m < ed.length; m++) {
          const ex = Math.round(px + ed[m][0]), ey = Math.round(py + ed[m][1]);
          if (ex >= 3 && ex < S - 3 && ey >= 3 && ey < S - 3) {
            // Crisp specular strip along upper-left iron handle
            layer[ey * S + ex] = ed[m][0] < -1.0 && ed[m][1] < 0 ? 2 : 1;
          }
        }
      }
    }
    flushLayer(base, 2.0);

    // Matte-black iron rounded skillet belly
    for (let y = 84; y <= 132; y++) {
      const t = (y - 84) / 48;
      const hw = 53 * Math.pow(1 - t * 0.65, 0.48);
      for (let x = Math.floor(70 - hw); x <= Math.ceil(70 + hw); x++) {
        const u = (x - 70) / hw;
        let val = 1;
        // Bold curved cast-iron reflection strip on left & subtle stipple sheen on right
        if (u > -0.78 && u < -0.58 && t > 0.14 && t < 0.72) val = bayer(x, y) < 0.15 ? 1 : 2;
        else if (u > -0.54 && u < -0.34 && t > 0.18 && t < 0.68) val = bayer(x, y) < 0.54 + t * 0.2 ? 1 : 2;
        else if (u > 0.46 && u < 0.72 && t > 0.2 && t < 0.65) val = bayer(x, y) < 0.76 ? 1 : 2;
        else if (bayer(x, y) > 0.90) val = 2;
        layer[y * S + x] = val;
      }
    }
    flushLayer(base, 2.6);

    // Iron skillet rim ring with crisp white lip separator
    for (let y = 59; y <= 109; y++) {
      const v = (y - 84) / 25;
      for (let x = 16; x <= 124; x++) {
        const u = (x - 70) / 54;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.86) {
          layer[y * S + x] = (r > 0.90 && r < 0.95 && v < 0.5) ? 2 : 1;
        } else {
          layer[y * S + x] = 2;
        }
      }
    }
    flushLayer(base, 2.2);
  }

  function drawEggAndToppings(bob) {
    const ph = bob * Math.PI * 2;
    const b1 = Math.round(Math.sin(ph) * 1.1);
    const b2 = Math.round(Math.cos(ph) * 1.0);

    // Runny soft-set golden egg with generous snowy marbled egg-white swirls!
    for (let y = 62; y <= 105; y++) {
      const v = (y - 84) / 21.5;
      for (let x = 23; x <= 117; x++) {
        const u = (x - 70) / 47;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        const wobble = Math.sin(u * 5.2 + v * 3.8 + ph);
        const isWhite = (Math.hypot(u + 0.48, v - 0.10) < 0.30 + wobble * 0.05) ||
                        (Math.hypot(u - 0.40, v - 0.28) < 0.28 - wobble * 0.04) ||
                        (Math.hypot(u + 0.08, v + 0.40) < 0.26 + wobble * 0.04) ||
                        (Math.abs(Math.sin(u * 3.8 - v * 2.8)) < 0.12 && r < 0.8);
        if (isWhite) {
          layer[y * S + x] = bayer(x, y) < 0.04 ? 1 : 2;
        } else {
          let dens = 0.24 + Math.max(0, r - 0.60) * 0.44 + Math.max(0, wobble * 0.08);
          if (r > 0.88) dens = 0.60;
          layer[y * S + x] = bayer(x, y) < clamp(dens, 0.08, 0.88) ? 1 : 2;
        }
      }
    }
    flushLayer(grid, 1.8);

    // Organic tender simmered chicken chunks nestled together
    const chicken = [[52, 87 + b1, 13.0, 8.8, -0.2], [87, 89 + b2, 11.5, 8.2, 0.25]];
    for (const [cx, cy, rx, ry, ang] of chicken) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
          const dx = x - cx, dy = y - cy;
          const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
          const lump = Math.sin(Math.atan2(v, u) * 3) * 0.10;
          if (Math.hypot(u, v) > 1 + lump) continue;
          const h = hash(Math.floor(x / 2), Math.floor(y / 2));
          let dens = 0.44 + Math.max(0, v) * 0.28 + Math.max(0, u) * 0.14;
          if (h > 0.80) dens += 0.24;
          layer[y * S + x] = bayer(x, y) < clamp(dens, 0.14, 0.90) ? 1 : 2;
        }
      }
      flushLayer(grid, 2.0);
    }

    // Crisp bold trefoil mitsuba sprig (three clear diamond leaflets!)
    const leafCenterX = 70, leafCenterY = 79 + b1;
    const petals = [-2.35, -1.56, -0.74];
    for (const ang of petals) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let u = 0; u <= 20; u += 0.5) {
        const t = u / 20;
        const hw = Math.sin(Math.pow(t, 0.65) * Math.PI) * 7.2;
        for (let v = -hw; v <= hw; v += 0.5) {
          const x = Math.round(leafCenterX + u * ca - v * sa);
          const y = Math.round(leafCenterY + u * sa + v * ca);
          if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) continue;
          const mid = Math.abs(v) < 0.95 && t < 0.85;
          layer[y * S + x] = mid ? 2 : (bayer(x, y) < 0.72 ? 1 : 2);
        }
      }
    }
    flushLayer(grid, 1.9);
  }

  function drawSteam(f) {
    const plumes = [
      [46, 54, 34, 0, 1.0],
      [70, 50, 34, 16, 1.1],
      [94, 54, 32, 32, 0.95]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.1 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.0 - f * Math.PI / 12 + phase) * (3.9 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.3 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildSkillet();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawEggAndToppings(f / 48);
    drawSteam(f);
    const stars = [[42, 79, 6, 4], [94, 75, 24, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_oyakodon_egg_mono;
},
function(){
const food_wakame_soup_mono = (() => {
  // わかめスープ 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function buildBowl() {
    // Sturdy raised black lacquer foot (高台)
    for (let y = 121; y <= 135; y++) {
      const t = (y - 121) / 14;
      const hw = 28 - t * 2.5;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        layer[y * S + x] = (u > -0.78 && u < -0.52 && t < 0.72) ? 2 : 1;
      }
    }
    flushLayer(base, 2.3);

    // Classic rounded Japanese black lacquer soup bowl (お椀)
    for (let y = 78; y <= 125; y++) {
      const t = (y - 78) / 47;
      const hw = 57 * Math.pow(1 - t * 0.78, 0.45);
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        let val = 1;
        // Elegant lacquerware specular vertical reflection band + woodcut right sheen
        if (u > -0.78 && u < -0.58 && t > 0.14 && t < 0.76) val = bayer(x, y) < 0.10 ? 1 : 2;
        else if (u > -0.54 && u < -0.34 && t > 0.18 && t < 0.70) val = bayer(x, y) < 0.56 + t * 0.22 ? 1 : 2;
        else if (u > 0.48 && u < 0.74 && t > 0.22 && t < 0.65) val = bayer(x, y) < 0.74 ? 1 : 2;
        else if (t > 0.80 && t < 0.86 && u > -0.75 && u < 0.75 && (x % 2 === 0)) val = 2; // foot rim catchlight
        layer[y * S + x] = val;
      }
    }
    flushLayer(base, 2.5);

    // Lacquerware rim with crisp bright white inner lip ring
    for (let y = 55; y <= 103; y++) {
      const v = (y - 79) / 24;
      for (let x = 21; x <= 135; x++) {
        const u = (x - 78) / 57;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.87) {
          layer[y * S + x] = (r > 0.90 && r < 0.95 && v < 0.52) ? 2 : 1;
        } else {
          layer[y * S + x] = 2;
        }
      }
    }
    flushLayer(base, 2.1);
  }

  function drawSoup(bob) {
    const ph = bob * Math.PI * 2;
    const sway = Math.sin(ph);

    // Clear golden savory wakame soup surface with gentle ripples
    for (let y = 59; y <= 99; y++) {
      const v = (y - 79) / 20;
      for (let x = 29; x <= 127; x++) {
        const u = (x - 78) / 49;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        let dens = 0.14 + Math.max(0, r - 0.58) * 0.42;
        const rip = Math.sin(r * 15 - ph);
        if (r > 0.25 && r < 0.88 && rip > 0.78) dens = 0.36;
        layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
      }
    }
    flushLayer(grid, 1.8);

    // Flowing wavy dark green wakame seaweed ribbons undulating in broth
    const ribbons = [
      [[40, 75], [58, 69 + sway * 2], [75, 81 - sway * 2], 5.6],
      [[64, 88], [84, 77 + sway * 2.5], [107, 82 - sway * 2], 6.0],
      [[50, 86], [64, 93 - sway * 1.5], [82, 89 + sway * 1.5], 4.8],
      [[82, 68], [97, 72 + sway * 2], [114, 76 - sway * 1.5], 5.2]
    ];
    for (const [p0, p1, p2, w] of ribbons) {
      for (let i = 0; i <= 26; i++) {
        const t = i / 26, m = 1 - t;
        const x = m*m*p0[0] + 2*m*t*p1[0] + t*t*p2[0];
        const y = m*m*p0[1] + 2*m*t*p1[1] + t*t*p2[1];
        const rw = w * Math.sin(t * Math.PI * 0.85 + 0.2);
        const wd = disc(Math.max(1.5, rw));
        for (let k = 0; k < wd.length; k++) {
          const px = Math.round(x + wd[k][0]), py = Math.round(y + wd[k][1]);
          if (px >= 4 && px < S - 4 && py >= 4 && py < S - 4) {
            const hi = wd[k][1] < -rw * 0.35 && ((px + py) % 2 === 0);
            layer[py * S + px] = hi ? 2 : 1;
          }
        }
      }
      flushLayer(grid, 1.3, 2);
    }

    // Crisp chopped scallion O-rings (negi) floating on surface
    const negis = [[49, 80 + Math.round(sway)], [90, 86 - Math.round(sway)], [74, 71 + Math.round(sway)]];
    for (const [nx, ny] of negis) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const r = Math.hypot(dx / 4, dy / 3);
          if (r <= 1) put(grid, nx + dx, ny + dy, r > 0.55 ? 1 : 2);
        }
      }
    }

    // Crisp white toasted sesame seeds
    const seeds = [[62, 74], [81, 80], [99, 73], [58, 86], [108, 82], [77, 92]];
    for (const [sx, sy] of seeds) {
      const yy = sy + Math.round(sway * ((sx % 2) ? 1 : -1) * 0.8);
      put(grid, sx, yy, 2); put(grid, sx + 1, yy, 2);
      put(grid, sx, yy - 1, 1); put(grid, sx + 1, yy + 1, 1);
    }
  }

  function drawSteam(f) {
    const plumes = [
      [54, 52, 34, 4, 1.0],
      [79, 49, 36, 20, 1.1],
      [104, 52, 32, 36, 0.9]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.1 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.0 - f * Math.PI / 12 + phase) * (4.0 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.3 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildBowl();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawSoup(f / 48);
    drawSteam(f);
    const stars = [[42, 95, 6, 4], [96, 76, 26, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_wakame_soup_mono;
},
function(){
const drink_barley_tea_mono = (() => {
  // 冷たい麦茶 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function halfWidthAt(y) {
    const t = clamp((y - 25) / 106, 0, 1);
    return 37 - t * 8;
  }

  function buildGlassBase() {
    // Tall tapered clear glass body silhouette (outer outline)
    for (let y = 22; y <= 135; y++) {
      const hw = halfWidthAt(y);
      const botRound = y > 127 ? Math.pow((y - 127) / 8, 2) * 8 : 0;
      const effW = Math.max(4, hw - botRound);
      for (let x = Math.floor(78 - effW); x <= Math.ceil(78 + effW); x++) {
        const u = (x - 78) / effW;
        if (y > 121) {
          // Heavy clear refractive glass base slab
          const ref = (u > -0.68 && u < -0.25) || (u > 0.35 && u < 0.62 && y < 130);
          layer[y * S + x] = ref ? 2 : (bayer(x, y) < 0.32 + Math.abs(u) * 0.4 ? 1 : 2);
        } else if (y < 36) {
          // Clear glass rim neck above tea line
          layer[y * S + x] = bayer(x, y) < 0.08 + Math.abs(u) * 0.25 ? 1 : 2;
        } else {
          // Rich amber barley tea filling glass interior (glowing center, rich dark edges)
          const sideWall = Math.abs(u) > 0.87;
          if (sideWall) {
            layer[y * S + x] = u < 0 ? 2 : (bayer(x, y) < 0.35 ? 1 : 2);
          } else {
            const dens = clamp(0.46 + Math.pow(Math.abs(u), 1.5) * 0.40 + (y - 36) / 140 * 0.14, 0.34, 0.90);
            layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
          }
        }
      }
    }
    flushLayer(base, 2.7);

    // Clear elliptical upper glass mouth rim
    for (let y = 16; y <= 34; y++) {
      const v = (y - 25) / 9;
      for (let x = 40; x <= 116; x++) {
        const u = (x - 78) / 37;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.84) layer[y * S + x] = (v < 0.35) ? 2 : 1;
        else layer[y * S + x] = bayer(x, y) < 0.06 ? 1 : 2;
      }
    }
    flushLayer(base, 2.2);

    // Crisp dark elliptical base thickness seam
    for (let x = 51; x <= 105; x++) {
      const u = (x - 78) / 27;
      const yLine = Math.round(122 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.5);
      put(base, x, yLine, 1);
      put(base, x, yLine - 1, 2);
    }
  }

  function drawIceCube(cx, cy, sz, ang, submerged) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(sz * 1.45);
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / sz;
        const v = (-dx * sa + dy * ca) / sz;
        if (Math.pow(Math.abs(u), 3.4) + Math.pow(Math.abs(v), 3.4) > 1) continue;
        // Faceted crystalline ice cube: snowy top-left, cool subtle stipple side
        const diag = u + v;
        if (submerged) {
          const dens = diag < -0.25 ? 0.14 : (diag < 0.35 ? 0.34 : 0.50);
          layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
        } else {
          const dens = diag < -0.15 ? 0.0 : (diag < 0.45 ? 0.16 : 0.30);
          layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
        }
      }
    }
    flushLayer(grid, 1.9);
  }

  function drawGlassSpecularAndDew(f) {
    // Crisp continuous vertical specular reflection strips on glass exterior
    for (let y = 32; y <= 122; y++) {
      const hw = halfWidthAt(y);
      const lx = Math.round(78 - hw * 0.72);
      const rx = Math.round(78 + hw * 0.68);
      if (y % 9 !== 0) {
        put(grid, lx, y, 2); put(grid, lx + 1, y, 2); put(grid, lx + 2, y, 2);
        put(grid, lx - 1, y, 1);
      }
      if (y % 4 !== 0 && y > 44 && y < 114) {
        put(grid, rx, y, 2);
      }
    }

    // Crisp condensation dew drops glistening along outer glass wall
    const drops = [
      [51, 56, 3.0, 0],
      [101, 68, 3.2, 16],
      [63, 88, 2.6, 30],
      [96, 101, 2.8, 10],
      [55, 108, 2.4, 24]
    ];
    for (const [dx, dy, r, phase] of drops) {
      const slide = ((f + phase) % 48) < 20 ? ((f + phase) % 48) * 0.25 : 0;
      const cy = dy + slide;
      const ed = disc(r + 1.0);
      for (let k = 0; k < ed.length; k++) put(grid, dx + ed[k][0], cy + ed[k][1], 1);
      const wd = disc(r - 0.5);
      for (let k = 0; k < wd.length; k++) put(grid, dx + wd[k][0], cy + wd[k][1], 2);
      put(grid, dx - 1, cy - 1, 2);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildGlassBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    grid.set(base);

    // Subtle dark tea meniscus line
    for (let x = 44; x <= 112; x++) {
      const u = (x - 78) / 34;
      const my = Math.round(42 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.5 + Math.sin(u * 4 + ph) * 0.7);
      put(grid, x, my, 1);
    }

    // Bobbing crystalline ice cubes layered from bottom to surface
    const b1 = Math.sin(ph) * 1.8;
    const b2 = Math.cos(ph) * 1.8;
    drawIceCube(82, 103 + b1 * 0.6, 11.5, 0.25 + Math.sin(ph) * 0.05, true);
    drawIceCube(65, 89 + b2 * 0.8, 12.0, -0.32 + Math.cos(ph) * 0.05, true);
    drawIceCube(90, 74 - b1 * 0.7, 11.8, 0.18 - Math.sin(ph) * 0.05, true);
    drawIceCube(64, 46 + b1, 13.0, -0.22 + Math.sin(ph) * 0.06, false);
    drawIceCube(90, 44 + b2, 12.5, 0.30 + Math.cos(ph) * 0.06, false);

    drawGlassSpecularAndDew(f);

    const stars = [[53, 44, 6, 4], [108, 60, 26, 4], [34, 40, 16, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }

    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_barley_tea_mono;
},
function(){
const drink_roasted_tea_cup_mono = (() => {
  // 熱いほうじ茶 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function buildYunomi() {
    // Sturdy unglazed pottery foot ring (高台)
    for (let y = 123; y <= 135; y++) {
      const t = (y - 123) / 12;
      const hw = 27 - t * 2;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        layer[y * S + x] = bayer(x, y) < 0.64 + u * 0.24 ? 1 : 2;
      }
    }
    flushLayer(base, 2.4);

    // Warm rustic stoneware yunomi body with hand-thrown wheel ridges & iron speckles
    for (let y = 62; y <= 127; y++) {
      const t = (y - 62) / 65;
      const belly = Math.sin(t * Math.PI * 0.85) * 4.5;
      const hw = 45 - Math.pow(t, 1.8) * 14 + belly;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        // Horizontal pottery wheel-throwing groove rings
        const ridge = Math.sin(y * 0.65) * 0.08;
        // Earthy speckled clay glaze: sunlit left side, rich crosshatched shadow right side
        let dens = 0.28 + Math.max(0, u + 0.12) * 0.50 + t * 0.18 + ridge;
        // Bright warm glaze shoulder reflection on left
        if (u > -0.78 && u < -0.45 && t > 0.16 && t < 0.72) dens -= 0.18;
        // Darker toasted iron glaze band near bottom foot
        if (t > 0.74) dens += 0.22;
        // Rustic stoneware iron flecks
        const fh = hash(Math.floor(x / 2), Math.floor(y / 2));
        if (fh > 0.90) dens = 0.96;
        layer[y * S + x] = bayer(x, y) < clamp(dens, 0.05, 0.96) ? 1 : 2;
      }
    }
    flushLayer(base, 2.7);

    // Thick hand-thrown ceramic rim ellipse
    for (let y = 47; y <= 78; y++) {
      const v = (y - 62.5) / 15.5;
      for (let x = 32; x <= 124; x++) {
        const u = (x - 78) / 46;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.84) {
          layer[y * S + x] = (v < 0.35 && r < 0.94) ? 2 : (bayer(x, y) < 0.65 ? 1 : 2);
        } else {
          layer[y * S + x] = 2;
        }
      }
    }
    flushLayer(base, 2.2);
  }

  function drawTea(bob) {
    const ph = bob * Math.PI * 2;
    // Deep warm roasted brown houjicha tea surface with glowing center arc
    for (let y = 50; y <= 75; y++) {
      const v = (y - 62.5) / 12.5;
      for (let x = 38; x <= 118; x++) {
        const u = (x - 78) / 39;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        const rip = Math.sin(r * 13 - ph);
        let dens = 0.70 + Math.max(0, r - 0.45) * 0.28 + Math.max(0, v) * 0.10;
        if (u > -0.6 && u < -0.1 && v < 0.25 && v > -0.45) dens = 0.22; // warm sheen
        if (r > 0.3 && r < 0.85 && rip > 0.82) dens = 0.25;
        layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
      }
    }
    flushLayer(grid, 1.8);
  }

  function drawSteam(f) {
    const plumes = [
      [58, 49, 32, 0, 1.0],
      [79, 46, 33, 18, 1.15],
      [99, 49, 30, 34, 0.9]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.1 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.0 - f * Math.PI / 12 + phase) * (4.1 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.4 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildYunomi();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawTea(f / 48);
    drawSteam(f);
    const stars = [[62, 58, 6, 4], [94, 64, 28, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_roasted_tea_cup_mono;
},
function(){
const drink_genmaicha_cup_mono = (() => {
  // 玄米茶の湯呑み 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function buildPorcelainCup() {
    // Neat glazed porcelain foot ring
    for (let y = 123; y <= 135; y++) {
      const t = (y - 123) / 12;
      const hw = 26 - t * 2;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        layer[y * S + x] = bayer(x, y) < 0.22 + Math.max(0, u) * 0.35 + t * 0.2 ? 1 : 2;
      }
    }
    flushLayer(base, 2.3);

    // Sleek white porcelain teacup with classic Japanese blue-dash decorative band
    for (let y = 63; y <= 127; y++) {
      const t = (y - 63) / 64;
      const hw = 43 - Math.pow(t, 1.9) * 14 + Math.sin(t * Math.PI * 0.8) * 2.5;
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        const curveY = t + (1 - u * u) * 0.04;
        // Delicate curved ceramic shading (bright sunlit left, subtle right hatching)
        let dens = 0.04 + Math.max(0, u + 0.1) * 0.34 + t * 0.16;
        if (u < -0.58 && u > -0.82) dens = 0.0;
        let c = bayer(x, y) < clamp(dens, 0, 0.72) ? 1 : 2;

        // Traditional geometric horizontal band around mid-cup
        if (curveY > 0.38 && curveY < 0.42) c = 1;
        else if (curveY > 0.60 && curveY < 0.64) c = 1;
        else if (curveY >= 0.46 && curveY <= 0.56) {
          const pat = ((Math.floor((x - 78 + 44) / 6)) & 1) === 0;
          const slot = ((x - 78 + 44) % 6);
          if (pat && slot >= 1 && slot <= 4) c = 1;
        }
        // Subtle fine stripe near bottom
        if (curveY > 0.78 && curveY < 0.81) c = 1;
        layer[y * S + x] = c;
      }
    }
    flushLayer(base, 2.6);

    // Clean bright porcelain rim ellipse
    for (let y = 49; y <= 78; y++) {
      const v = (y - 63.5) / 14.5;
      for (let x = 34; x <= 122; x++) {
        const u = (x - 78) / 44;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.86) layer[y * S + x] = (v > 0.4 && bayer(x, y) < 0.25) ? 1 : 2;
        else layer[y * S + x] = 2;
      }
    }
    flushLayer(base, 2.1);
  }

  function drawTeaAndRice(bob) {
    const ph = bob * Math.PI * 2;
    const drift = Math.sin(ph) * 1.4;

    // Pale luminous genmaicha green-gold tea surface
    for (let y = 52; y <= 75; y++) {
      const v = (y - 63.5) / 11.5;
      for (let x = 40; x <= 116; x++) {
        const u = (x - 78) / 38;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        const rip = Math.sin(r * 14 - ph);
        let dens = 0.22 + Math.max(0, r - 0.52) * 0.28 + Math.max(0, -v) * 0.08;
        if (r > 0.3 && r < 0.84 && rip > 0.82) dens = 0.44;
        layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
      }
    }
    flushLayer(grid, 1.8);

    // Floating toasted puffed brown-rice grains (genmai) with bright cream hearts!
    const grains = [
      [63 + drift, 62, 3.6, 2.3],
      [79 - drift * 0.7, 67, 4.0, 2.6],
      [94 + drift * 0.5, 61, 3.4, 2.2],
      [72 - drift * 0.5, 58, 3.0, 2.0],
      [85 + drift * 0.8, 63, 2.8, 1.9]
    ];
    for (const [gx, gy, rx, ry] of grains) {
      for (let y = Math.floor(gy - ry); y <= Math.ceil(gy + ry); y++) {
        for (let x = Math.floor(gx - rx); x <= Math.ceil(gx + rx); x++) {
          const u = (x - gx) / rx, v = (y - gy) / ry;
          if (u * u + v * v <= 1) {
            layer[y * S + x] = (Math.hypot(u, v) < 0.55) ? 2 : 1;
          }
        }
      }
      flushLayer(grid, 1.0);
    }
  }

  function drawSteam(f) {
    const plumes = [
      [60, 48, 31, 4, 0.95],
      [80, 45, 32, 20, 1.1],
      [99, 49, 29, 34, 0.9]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.1 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.0 - f * Math.PI / 12 + phase) * (3.9 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.3 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildPorcelainCup();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawTeaAndRice(f / 48);
    drawSteam(f);
    const stars = [[62, 60, 8, 4], [96, 65, 30, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_genmaicha_cup_mono;
},
function(){
const drink_jasmine_tea_pot_mono = (() => {
  // ジャスミン茶 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function buildGlassCup() {
    // Graceful curved transparent glass C-handle on right
    const hcx = 104, hcy = 96;
    for (let y = 71; y <= 121; y++) {
      for (let x = 100; x <= 134; x++) {
        const u = (x - hcx) / 27, v = (y - hcy) / 23;
        const r = Math.hypot(u, v);
        if (r > 1 || r < 0.66 || u < 0) continue;
        // Shiny clear glass core with dark rim outline
        layer[y * S + x] = (r > 0.77 && r < 0.90 && v < 0.35) ? 2 : (bayer(x, y) < 0.25 ? 1 : 2);
      }
    }
    flushLayer(base, 2.3);

    // Clear glass cup thick bottom foot
    for (let y = 123; y <= 134; y++) {
      const t = (y - 123) / 11;
      const hw = 25 - t * 2;
      for (let x = Math.floor(67 - hw); x <= Math.ceil(67 + hw); x++) {
        const u = (x - 67) / hw;
        layer[y * S + x] = (u > -0.7 && u < -0.25) ? 2 : (bayer(x, y) < 0.22 + Math.abs(u) * 0.35 ? 1 : 2);
      }
    }
    flushLayer(base, 2.3);

    // Rounded glass teacup body filled with translucent golden jasmine tea
    for (let y = 66; y <= 126; y++) {
      const t = (y - 66) / 60;
      const hw = 43 - Math.pow(t, 1.85) * 18;
      for (let x = Math.floor(67 - hw); x <= Math.ceil(67 + hw); x++) {
        const u = (x - 67) / hw;
        const sideGlass = Math.abs(u) > 0.85;
        if (y > 117) {
          // Refractive thick clear glass bottom
          layer[y * S + x] = (u > -0.6 && u < 0.2) ? 2 : (bayer(x, y) < 0.24 ? 1 : 2);
        } else if (sideGlass) {
          layer[y * S + x] = u < 0 ? 2 : (bayer(x, y) < 0.22 ? 1 : 2);
        } else {
          // Luminous golden jasmine tea: bright glowing heart, warm stippled edges
          let dens = 0.24 + Math.pow(Math.abs(u), 1.6) * 0.32 + t * 0.14;
          if (u > -0.66 && u < -0.44 && t > 0.12 && t < 0.78) dens = 0.0; // crisp vertical glass highlight
          layer[y * S + x] = bayer(x, y) < clamp(dens, 0, 0.78) ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.6);

    // Clear thin glass mouth rim ellipse
    for (let y = 51; y <= 82; y++) {
      const v = (y - 66.5) / 15.5;
      for (let x = 23; x <= 111; x++) {
        const u = (x - 67) / 44;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.88) layer[y * S + x] = (v < 0.4) ? 2 : 1;
        else layer[y * S + x] = 2;
      }
    }
    flushLayer(base, 2.1);
  }

  function drawJasmineBlossom(cx, cy, rot, scale) {
    // Crisp 5-petal white floating jasmine flower with delicate ink rim
    for (let y = Math.floor(cy - 10 * scale); y <= Math.ceil(cy + 10 * scale); y++) {
      for (let x = Math.floor(cx - 10 * scale); x <= Math.ceil(cx + 10 * scale); x++) {
        const dx = (x - cx) / scale, dy = (y - cy) / (scale * 0.72);
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx) - rot;
        const petal = 4.2 + Math.cos(ang * 5) * 3.1;
        if (r <= petal) {
          layer[y * S + x] = r < 1.8 ? 1 : 2;
        }
      }
    }
    flushLayer(grid, 1.5);
  }

  function drawTeaSurface(bob) {
    const ph = bob * Math.PI * 2;
    const sway = Math.sin(ph);

    // Golden tea meniscus ellipse with soft concentric ripples
    for (let y = 54; y <= 79; y++) {
      const v = (y - 66.5) / 12.5;
      for (let x = 29; x <= 105; x++) {
        const u = (x - 67) / 38;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        const rip = Math.sin(r * 14 - ph);
        let dens = 0.20 + Math.max(0, r - 0.55) * 0.28;
        if (r > 0.3 && r < 0.88 && rip > 0.82) dens = 0.42;
        layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
      }
    }
    flushLayer(grid, 1.7);

    // Pair of fragrant floating white jasmine flowers gently spinning & bobbing
    drawJasmineBlossom(54 + sway * 1.8, 65 - Math.cos(ph) * 0.8, ph * 0.4, 1.15);
    drawJasmineBlossom(81 - sway * 1.5, 69 + Math.cos(ph) * 0.8, -ph * 0.3 + 0.6, 0.92);
  }

  function drawSteam(f) {
    const plumes = [
      [50, 50, 31, 0, 0.95],
      [69, 46, 32, 16, 1.05],
      [88, 50, 29, 32, 0.9]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.1 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.0 - f * Math.PI / 12 + phase) * (3.9 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.3 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildGlassCup();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawTeaSurface(f / 48);
    drawSteam(f);
    const stars = [[42, 92, 6, 4], [94, 62, 26, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_jasmine_tea_pot_mono;
},
function(){
const drink_rooibos_tea_mono = (() => {
  // ルイボスティー 1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const layer = new Uint8Array(N);
  const base = new Uint8Array(N);

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function put(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi <= S - 4 && yi >= 3 && yi <= S - 4) buf[yi * S + xi] = v;
  }

  const discs = new Map();
  const disc = r => {
    const k = Math.round(r * 4);
    if (!discs.has(k)) {
      const pts = [], ri = Math.ceil(k / 4), rad = k / 4;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) pts.push([dx, dy]);
        }
      }
      discs.set(k, pts);
    }
    return discs.get(k);
  };

  function flushLayer(dst, edgeR, edgeVal = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        if (layer[row + x]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return;
    if (edgeR > 0) {
      const ed = disc(edgeR);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < ed.length; k++) {
            const nx = x + ed[k][0], ny = y + ed[k][1];
            if (nx >= 3 && nx <= S - 4 && ny >= 3 && ny <= S - 4 && !layer[ny * S + nx]) dst[ny * S + nx] = edgeVal;
          }
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const v = layer[row + x];
        if (v) { dst[row + x] = v; layer[row + x] = 0; }
      }
    }
  }

  function buildMug() {
    // Sturdy thick glass C-handle on right
    const hcx = 104, hcy = 96;
    for (let y = 69; y <= 123; y++) {
      for (let x = 100; x <= 135; x++) {
        const u = (x - hcx) / 28, v = (y - hcy) / 25;
        const r = Math.hypot(u, v);
        if (r > 1 || r < 0.62 || u < 0) continue;
        layer[y * S + x] = (r > 0.74 && r < 0.88 && v < 0.45) ? 2 : (bayer(x, y) < 0.24 ? 1 : 2);
      }
    }
    flushLayer(base, 2.4);

    // Classic thick straight-sided glass mug filled with deep ruby rooibos tea
    for (let y = 60; y <= 134; y++) {
      const t = (y - 60) / 74;
      const botRound = y > 124 ? Math.pow((y - 124) / 10, 2) * 11 : 0;
      const hw = Math.max(8, 39 - botRound);
      for (let x = Math.floor(67 - hw); x <= Math.ceil(67 + hw); x++) {
        const u = (x - 67) / hw;
        if (y > 120) {
          // Heavy clear refractive glass base slab
          const ref = (u > -0.72 && u < -0.22) || (u > 0.34 && u < 0.60 && y < 129);
          layer[y * S + x] = ref ? 2 : (bayer(x, y) < 0.28 + Math.abs(u) * 0.38 ? 1 : 2);
        } else if (Math.abs(u) > 0.86) {
          // Crisp clear outer glass wall strips framing the ruby tea
          layer[y * S + x] = u < 0 ? 2 : (bayer(x, y) < 0.26 ? 1 : 2);
        } else {
          // Deep ruby-red rooibos tea: jewel-like glowing heart, rich crosshatched sides!
          const edgeDark = Math.pow(Math.abs(u), 1.45);
          let dens = clamp(0.46 + edgeDark * 0.46 + Math.abs(t - 0.42) * 0.14, 0.42, 0.94);
          // Crisp bright backlit glass reflection ribbons inside wall
          if (u > -0.72 && u < -0.52 && t > 0.08 && t < 0.78) dens = 0.0;
          else if (u > 0.56 && u < 0.68 && t > 0.16 && t < 0.70 && (y % 3 !== 0)) dens = 0.14;
          const hatch = edgeDark > 0.58 && ((x + y) % 3 === 0);
          layer[y * S + x] = (hatch || bayer(x, y) < dens) ? 1 : 2;
        }
      }
    }
    flushLayer(base, 2.7);

    // Thick clear glass mouth rim ellipse
    for (let y = 48; y <= 74; y++) {
      const v = (y - 61) / 13;
      for (let x = 27; x <= 107; x++) {
        const u = (x - 67) / 40;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        if (r > 0.86) layer[y * S + x] = (v < 0.4) ? 2 : 1;
        else layer[y * S + x] = 2;
      }
    }
    flushLayer(base, 2.2);

    // Crisp glass bottom seam line
    for (let x = 35; x <= 99; x++) {
      const u = (x - 67) / 32;
      const yLine = Math.round(121 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.0);
      put(base, x, yLine, 1);
      put(base, x, yLine - 1, 2);
    }
  }

  function drawRubySurface(bob) {
    const ph = bob * Math.PI * 2;
    for (let y = 51; y <= 71; y++) {
      const v = (y - 61) / 10;
      for (let x = 33; x <= 101; x++) {
        const u = (x - 67) / 34;
        const r = Math.hypot(u, v);
        if (r > 1) continue;
        const rip = Math.sin(r * 13 - ph);
        let dens = 0.62 + Math.max(0, r - 0.5) * 0.28;
        if (u > -0.58 && u < -0.15 && v < 0.25 && v > -0.45) dens = 0.14;
        if (r > 0.25 && r < 0.86 && rip > 0.82) dens = 0.22;
        layer[y * S + x] = bayer(x, y) < dens ? 1 : 2;
      }
    }
    flushLayer(grid, 1.8);
  }

  function drawSheen(f) {
    const t = f % 36;
    if (t >= 18) return;
    const sweep = (t - 4) * 4.2;
    for (let y = 72; y <= 116; y++) {
      for (let x = 40; x <= 92; x++) {
        const band = (x - 42) + (y - 72) * 0.35 - sweep;
        if (band > -2.5 && band < 2.5 && ((x + y) % 2 === 0)) {
          put(grid, x, y, 2);
        }
      }
    }
  }

  function drawSteam(f) {
    const plumes = [
      [49, 48, 31, 4, 0.95],
      [68, 44, 31, 20, 1.1],
      [87, 48, 29, 36, 0.9]
    ];
    for (const [ox, oy, h, phase, sc] of plumes) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const cy = oy - s * h;
        const flow = ((s * 2.1 - f / 24 + phase / 48) % 1 + 1) % 1;
        if (cy < 15 || flow > 0.72) continue;
        const cx = ox + Math.sin(s * 6.0 - f * Math.PI / 12 + phase) * (3.9 * sc);
        const r = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.3 * sc + 0.9;
        pts.push([cx, cy, r]);
      }
      for (const [cx, cy, r] of pts) {
        const ed = disc(r + 1.45);
        for (let k = 0; k < ed.length; k++) put(layer, cx + ed[k][0], cy + ed[k][1], 1);
      }
      for (const [cx, cy, r] of pts) {
        const wd = disc(Math.max(0.5, r));
        for (let k = 0; k < wd.length; k++) put(layer, cx + wd[k][0], cy + wd[k][1], 2);
      }
      flushLayer(grid, 0);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(grid, cx + i, cy - 1, 1); put(grid, cx + i, cy + 1, 1);
      put(grid, cx - 1, cy + i, 1); put(grid, cx + 1, cy + i, 1);
    }
    put(grid, cx - r - 2, cy, 1); put(grid, cx + r + 2, cy, 1);
    put(grid, cx, cy - r - 2, 1); put(grid, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(grid, cx + i, cy, 2); put(grid, cx, cy + i, 2); }
  }

  buildMug();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);
    drawSheen(f);
    drawRubySurface(f / 48);
    drawSteam(f);
    const stars = [[45, 86, 6, 4], [84, 58, 24, 4]];
    for (const [sx, sy, lag, mr] of stars) {
      const t = (f - lag + 48) % 48;
      if (t < 10) sparkle(sx, sy, Math.round(mr * Math.sin(t / 10 * Math.PI)));
    }
    for (let i = 0; i < N; i++) out[i] = grid[i] === 2 ? PAPER : grid[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_rooibos_tea_mono;
}
]);
