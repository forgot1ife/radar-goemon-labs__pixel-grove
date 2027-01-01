window.pixelBatch("9411-mono",[
function(){
const food_katsu_curry_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const put = (x, y, c) => {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) grid[yi * S + xi] = c;
  };
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw), rr = lw * lw + 0.35, offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
    }
    const edges = [];
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S])) edges.push([x, y]);
      }
    }
    for (let k = 0; k < edges.length; k++) {
      const ex = edges[k][0], ey = edges[k][1];
      for (let j = 0; j < offsets.length; j++) {
        const tx = ex + offsets[j][0], ty = ey + offsets[j][1];
        if (tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && !mask[ty * S + tx]) grid[ty * S + tx] = 1;
      }
    }
    for (let y = 3; y <= S - 4; y++) {
      const r = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = r + x;
        if (mask[i]) { grid[i] = fn(x, y); mask[i] = 0; }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r), rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // Cast shadow under wide oval plate
    for (let y = 124; y <= 140; y++) {
      for (let x = 22; x <= 134; x++) {
        const d = Math.hypot((x - 78) / 53, (y - 131) / 8);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // Wide oval porcelain curry plate with decorative rim border
    for (let y = 68; y <= 135; y++) {
      for (let x = 13; x <= 143; x++) {
        const dTop = Math.hypot((x - 78) / 63.5, (y - 98) / 27.5);
        const dBot = Math.hypot((x - 78) / 60.5, (y - 106) / 24.5);
        if (dTop <= 1.0 || dBot <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const dTop = Math.hypot((x - 78) / 62, (y - 98) / 26.5);
      if (dTop <= 1.0) {
        // Classic narrow cobalt decorative stripe near outer lip
        if (dTop > 0.87 && dTop < 0.94) return ((x + y) % 4 === 0) ? 2 : 1;
        return 2;
      }
      // Underside plate foot rim shadow
      return tone(clamp(0.28 + (y - 115) * 0.025, 0.20, 0.68), x, y);
    });

    // Inner recessed plate contour
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      put(Math.round(78 + Math.cos(a) * 53), Math.round(98 + Math.sin(a) * 21.5), 1);
    }

    // Left fluffy mound of steamed white rice
    for (let y = 68; y <= 119; y++) {
      for (let x = 24; x <= 90; x++) {
        const d = Math.hypot((x - 56) / 30.5, (y - 95) / 20.0);
        const grain = Math.sin(x * 0.55 + y * 0.35) * 0.04;
        if (d + grain <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.0, (x, y) => {
      const ny = (y - 95) / 20;
      // Clean snowy rice with soft tiny grain texture arcs
      let d = ny > 0.35 ? (ny - 0.35) * 0.28 : 0;
      if ((x % 7 === 0 && y % 5 === 0) || (x % 7 === 3 && y % 5 === 2)) d = Math.max(d, 0.55);
      return tone(clamp(d, 0, 0.55), x, y);
    });

    // Right rich glossy dark Japanese curry roux pool wrapping around rice
    for (let y = 76; y <= 122; y++) {
      for (let x = 50; x <= 132; x++) {
        const dPlate = Math.hypot((x - 78) / 52, (y - 98) / 21.0);
        const dRice = Math.hypot((x - 53) / 26.5, (y - 93) / 18.0);
        const wave = Math.sin(y * 0.35) * 2.5;
        if (dPlate <= 1.0 && (x > 64 + wave || y > 106) && dRice > 0.72) {
          mask[y * S + x] = 1;
        }
      }
    }
    commitMask(1.7, (x, y) => {
      // Rich dark glossy curry roux (dense woodcut ink + subtle submerged veggie bumps)
      const veg = Math.hypot((x - 109) / 7, (y - 106) / 5);
      if (veg <= 1.0) return tone(0.68, x, y);
      const spec = Math.abs(Math.hypot((x - 102) / 18, (y - 100) / 8) - 0.75);
      if (spec < 0.08 && y > 100 && x < 118) return 2;
      return tone(clamp(0.88 + ((x + y) % 5 === 0 ? 0.06 : 0), 0.80, 0.98), x, y);
    });

    // Red fukujinzuke pickles tucked in front-left corner of plate
    const pickles = [[44, 108], [50, 111], [56, 112], [47, 114], [40, 111], [53, 107]];
    for (const [px, py] of pickles) {
      disc(px, py, 3.6, 1);
      disc(px, py, 2.2, bayer(px, py) < 0.4 ? 1 : 2);
      put(px - 1, py - 1, 2);
    }

    // Hero centerpiece: diagonal sliced crispy tonkatsu pork cutlet
    const katsuPts = [[48, 86], [96, 61], [116, 74], [68, 99]];
    const cutSidePts = [[48, 86], [68, 99], [68, 109], [48, 96]];
    const frontSidePts = [[68, 99], [116, 74], [116, 86], [68, 109]];

    // Left end-cut meat thickness face
    for (let y = 84; y <= 112; y++) {
      for (let x = 45; x <= 71; x++) {
        if (inPoly(x, y, cutSidePts)) mask[y * S + x] = 1;
      }
    }
    commitMask(2.0, (x, y) => tone(clamp(0.24 + (y - 90) * 0.015, 0.14, 0.56), x, y));

    // Front vertical sliced tender pork face showing juicy meat strips between panko edges
    for (let y = 72; y <= 112; y++) {
      for (let x = 66; x <= 119; x++) {
        if (inPoly(x, y, frontSidePts)) mask[y * S + x] = 1;
      }
    }
    commitMask(2.0, (x, y) => {
      const localX = x - 68;
      // Clean juicy slice dividers every 9.5px
      if (Math.floor(localX % 9.5) === 0) return 1;
      // Crisp lower browned crust band
      if (y > 106 - localX * 0.46) return tone(0.70, x, y);
      return tone(clamp(0.16 + hash(x, y) * 0.14, 0.08, 0.36), x, y);
    });

    // Top bumpy crispy panko-crusted tonkatsu roof
    for (let y = 58; y <= 102; y++) {
      for (let x = 46; x <= 118; x++) {
        if (inPoly(x, y, katsuPts)) mask[y * S + x] = 1;
      }
    }
    commitMask(2.1, (x, y) => {
      // Rough crunchy fried panko grain
      const crumb = hash(Math.floor(x / 3), Math.floor(y / 3));
      const t = ((x - 48) * 0.8 + (y - 86) * 0.4) / 42;
      // Crisp dark slice cut seams matching front face!
      const along = ((x - 48) * 0.90 - (y - 86) * 0.45);
      if (along > 6 && along < 52 && Math.floor(along % 9.5) === 0) return 1;
      let d = 0.42 + (y - 68) * 0.008 - clamp(0.15 - t * 0.05, 0, 0.15);
      if (crumb > 0.74) d -= 0.28;
      else if (crumb < 0.22) d += 0.28;
      return tone(clamp(d, 0.08, 0.90), x, y);
    });

    // Crisp cut divider notch lines on top face angled cleanly
    for (let s = 1; s <= 4; s++) {
      const sx = 48 + s * 9.6;
      const sy = 86 - s * 5.0;
      line(sx, sy, sx + 20, sy + 13, 0.9, 1);
    }

    // Subtle drizzle of dark tonkatsu sauce accent over half the slices
    for (let s = 0; s < 3; s++) {
      line(75 + s * 9, 73 - s * 2, 85 + s * 9, 82 - s * 2, 1.3, 1);
    }

    baseGrid.set(grid);
  }

  function drawSteam(cx, baseY, height, phase, sway) {
    const pts = [];
    for (let k = 0; k <= 26; k++) {
      const t = k / 26;
      const sc = (t - phase) % 1;
      const s = sc < 0 ? sc + 1 : sc;
      if (s > 0.72) continue;
      const a = s / 0.72;
      const y = baseY - s * height;
      if (y < 14) continue;
      const x = cx + Math.sin(s * Math.PI * 2.8 - phase * Math.PI * 2 + sway) * 5.0;
      const r = a < 0.18 ? 1.4 + a * 8 : a < 0.65 ? 3.0 - (a - 0.18) * 1.4 : 2.3 - (a - 0.65) * 4.2;
      pts.push([Math.round(x), Math.round(y), Math.max(0.8, r)]);
    }
    for (let i = 0; i < pts.length; i++) disc(pts[i][0], pts[i][1], pts[i][2] + 1.4, 1);
    for (let i = 0; i < pts.length; i++) disc(pts[i][0], pts[i][1], pts[i][2], 2);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1); put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1); put(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.set(baseGrid);

    // Gloss sheen shimmer gliding along curry pool
    const gx = 78 + Math.round(Math.sin(p * Math.PI * 2) * 10);
    line(gx + 10, 108, gx + 17, 106, 0.9, 2);

    drawSteam(52, 62, 34, p, 0.0);
    drawSteam(78, 56, 36, (p + 0.34) % 1, 2.0);
    drawSteam(104, 58, 33, (p + 0.67) % 1, 4.0);

    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(126, 62, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(28, 66, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_katsu_curry_mono;
},
function(){
const food_doria_shrimp_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const put = (x, y, c) => {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) grid[yi * S + xi] = c;
  };
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw), rr = lw * lw + 0.35, offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
    }
    const edges = [];
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S])) edges.push([x, y]);
      }
    }
    for (let k = 0; k < edges.length; k++) {
      const ex = edges[k][0], ey = edges[k][1];
      for (let j = 0; j < offsets.length; j++) {
        const tx = ex + offsets[j][0], ty = ey + offsets[j][1];
        if (tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && !mask[ty * S + tx]) grid[ty * S + tx] = 1;
      }
    }
    for (let y = 3; y <= S - 4; y++) {
      const r = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = r + x;
        if (mask[i]) { grid[i] = fn(x, y); mask[i] = 0; }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r), rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  function drawShrimp(cx, cy, flip) {
    for (let y = cy - 11; y <= cy + 11; y++) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        const tx = (x - cx) * flip;
        const ty = y - cy;
        const outer = Math.hypot((tx + 0.5) / 9.5, ty / 7.5);
        const hole = Math.hypot((tx + 3.0) / 4.5, (ty - 1.5) / 4.0);
        if (outer <= 1.0 && hole > 0.72) mask[y * S + x] = 1;
      }
    }
    commitMask(1.6, (x, y) => {
      const tx = (x - cx) * flip;
      const ty = y - cy;
      const stripe = Math.floor((tx + ty * 0.6 + 20) / 4.2) % 2;
      return stripe === 0 ? tone(0.56, x, y) : 2;
    });
  }

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // Cast shadow under baking dish
    for (let y = 123; y <= 138; y++) {
      for (let x = 28; x <= 128; x++) {
        const d = Math.hypot((x - 78) / 47, (y - 129) / 7);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.70) put(x, y, 1);
      }
    }

    // Twin protruding ceramic ear handles left & right
    for (const hx of [19, 137]) {
      for (let y = 80; y <= 98; y++) {
        for (let x = hx - 9; x <= hx + 9; x++) {
          if (Math.hypot((x - hx) / 8.5, (y - 89) / 6.5) <= 1.0) mask[y * S + x] = 1;
        }
      }
      commitMask(2.2, (x, y) => tone(clamp(0.45 + (y - 86) * 0.04, 0.25, 0.80), x, y));
    }

    // Ceramic gratin dish outer body with decorative striped wall band
    for (let y = 80; y <= 129; y++) {
      const t = (y - 80) / 49;
      const halfW = 55 - Math.pow(t, 1.9) * 14;
      const bot = 114 + Math.sqrt(Math.max(0, 1 - Math.pow((0) / 41, 2))) * 11;
      for (let x = 20; x <= 136; x++) {
        const u = (x - 78) / (halfW || 1);
        const maxY = 116 + Math.sqrt(Math.max(0, 1 - u * u)) * 10;
        if (Math.abs(x - 78) <= halfW && y <= maxY && y <= bot + 4) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const t = (y - 80) / 49;
      const halfW = 55 - Math.pow(t, 1.9) * 14;
      const u = (x - 78) / (halfW || 1);
      const curveY = y - Math.sqrt(Math.max(0, 1 - u * u)) * 10;
      // Distinct warm striped rim band (classic red/terracotta gratin dish)
      if (curveY >= 96 && curveY <= 104) return tone(0.68, x, y);
      if (Math.abs(curveY - 95) < 1.1 || Math.abs(curveY - 105) < 1.1) return 1;
      let d = clamp((u + 0.35) * 0.28, 0, 0.42);
      if (u < -0.58 && u > -0.78) return 2;
      if (y > 118) d += (y - 118) * 0.025;
      return tone(clamp(d, 0, 0.68), x, y);
    });

    // Rim oval lip
    for (let y = 60; y <= 112; y++) {
      for (let x = 21; x <= 135; x++) {
        if (Math.hypot((x - 78) / 56.5, (y - 86) / 24.5) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      if (Math.hypot((x - 78) / 49.5, (y - 86) / 19.5) <= 1.0) return 2;
      return tone(y > 86 ? 0.24 : 0.12, x, y);
    });
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      put(Math.round(78 + Math.cos(a) * 49.5), Math.round(86 + Math.sin(a) * 19.5), 1);
    }

    // Creamy baked white sauce + broiled golden cheese blister crust
    for (let y = 67; y <= 105; y++) {
      for (let x = 29; x <= 127; x++) {
        const d = Math.hypot((x - 78) / 48.5, (y - 86) / 18.5);
        if (d <= 1.0) {
          const patch = hash(Math.floor(x / 5), Math.floor(y / 4));
          let dark = 0.08 + clamp(d * 0.36, 0, 0.48);
          // Broiled blister patches (kogeme) around outer edge
          if (d > 0.56 && patch > 0.62) dark += 0.36;
          else if (patch > 0.85) dark += 0.28;
          // Pale bright bubbling pool center
          if (d < 0.48 && y > 82) dark *= 0.45;
          put(x, y, tone(clamp(dark, 0, 0.92), x, y));
        }
      }
    }

    // Subtle saffron rice mound crest peeking warm right in center-bottom
    for (let y = 89; y <= 102; y++) {
      for (let x = 66; x <= 90; x++) {
        if (Math.hypot((x - 78) / 11.5, (y - 95) / 6.0) <= 1.0) {
          const grain = (x + y * 2) % 5 === 0 ? 0.32 : 0.12;
          put(x, y, tone(grain, x, y));
        }
      }
    }

    // Two curled tender shrimp peeking right and left
    drawShrimp(63, 81, 1);
    drawShrimp(93, 81, -1);

    // Two plump creamy scallops with faint ridges
    for (const [sx, sy] of [[49, 91], [107, 91]]) {
      disc(sx, sy, 6.2, 1);
      disc(sx, sy, 4.6, 2);
      line(sx - 3, sy - 1, sx + 2, sy - 1, 0.6, 1);
      put(sx + 1, sy + 2, 1);
    }

    // Crisp broiled blister flecks & parsley garnish dots
    for (const [px, py] of [[78, 86], [74, 89], [82, 84], [79, 77]]) {
      disc(px, py, 1.8, 1);
    }

    baseGrid.set(grid);
  }

  function drawSteam(cx, baseY, height, phase, sway) {
    const pts = [];
    for (let k = 0; k <= 26; k++) {
      const t = k / 26;
      const sc = (t - phase) % 1;
      const s = sc < 0 ? sc + 1 : sc;
      if (s > 0.72) continue;
      const a = s / 0.72;
      const y = baseY - s * height;
      if (y < 14) continue;
      const x = cx + Math.sin(s * Math.PI * 2.8 - phase * Math.PI * 2 + sway) * 5.0;
      const r = a < 0.18 ? 1.4 + a * 8 : a < 0.65 ? 3.0 - (a - 0.18) * 1.4 : 2.3 - (a - 0.65) * 4.2;
      pts.push([Math.round(x), Math.round(y), Math.max(0.8, r)]);
    }
    for (let i = 0; i < pts.length; i++) disc(pts[i][0], pts[i][1], pts[i][2] + 1.4, 1);
    for (let i = 0; i < pts.length; i++) disc(pts[i][0], pts[i][1], pts[i][2], 2);
  }

  function drawBubble(cx, cy, t) {
    if (t < 0 || t > 1) return;
    const r = Math.round(3.6 * Math.sin(t * Math.PI));
    if (r >= 1) {
      disc(cx, cy, r + 1.0, 1);
      disc(cx, cy, r, 2);
      if (r >= 2) put(cx - 1, cy - 1, 2);
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1); put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1); put(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.set(baseGrid);

    // Sizzling bubbling cheese domes pulsing around rim
    drawBubble(78, 93, ((p * 2) % 1));
    drawBubble(54, 83, ((p * 2 + 0.35) % 1));
    drawBubble(102, 84, ((p * 2 + 0.7) % 1));

    drawSteam(52, 58, 34, p, 0.2);
    drawSteam(78, 55, 36, (p + 0.34) % 1, 2.2);
    drawSteam(104, 58, 33, (p + 0.67) % 1, 4.2);

    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(128, 56, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(28, 58, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_doria_shrimp_mono;
},
function(){
const food_strawberry_waffle_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const put = (x, y, c) => {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) grid[yi * S + xi] = c;
  };
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw), rr = lw * lw + 0.35, offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
    }
    const edges = [];
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S])) edges.push([x, y]);
      }
    }
    for (let k = 0; k < edges.length; k++) {
      const ex = edges[k][0], ey = edges[k][1];
      for (let j = 0; j < offsets.length; j++) {
        const tx = ex + offsets[j][0], ty = ey + offsets[j][1];
        if (tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && !mask[ty * S + tx]) grid[ty * S + tx] = 1;
      }
    }
    for (let y = 3; y <= S - 4; y++) {
      const r = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = r + x;
        if (mask[i]) { grid[i] = fn(x, y); mask[i] = 0; }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r), rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  function drawStrawberry(cx, cy, rx, ry) {
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 3);
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = (y - (cy - ry)) / (ry * 2);
        if (t < 0 || t > 1) continue;
        // Heart-tapered berry silhouette (wide shoulder, plump pointed tip)
        const width = rx * Math.sin(Math.pow(clamp(t, 0, 1), 0.72) * Math.PI * 0.94);
        if (Math.abs(x - cx) <= width && x >= 4 && y >= 4 && x <= S - 5 && y <= S - 5) {
          mask[y * S + x] = 1;
        }
      }
    }
    commitMask(2.0, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      // Rich berry mid-dark cross-hatch tone with gleaming top-left highlight arc
      let d = 0.60 + clamp((u * 0.22 + v * 0.24), 0, 0.30);
      if (u < -0.26 && u > -0.62 && v > -0.45 && v < 0.12) d = 0.0;
      return tone(clamp(d, 0.0, 0.90), x, y);
    });
    // Crisp bright pale seed specks neatly staggered across berry
    const seeds = [
      [-0.4, 0.12], [0.0, -0.08], [0.42, -0.08], [-0.18, 0.42], [0.24, 0.36],
      [0.0, 0.68], [0.28, -0.40], [-0.32, -0.38]
    ];
    for (const [su, sv] of seeds) {
      const sx = Math.round(cx + su * rx * 0.85);
      const sy = Math.round(cy + sv * ry * 0.85);
      put(sx, sy, 2);
      put(sx, sy + 1, 2);
    }
    // Crisp green leafy calyx crown hugging berry shoulder
    for (let k = -2; k <= 2; k++) {
      const lx = cx + k * (rx * 0.34);
      const ly = cy - ry + Math.abs(k) * 1.4;
      line(cx, cy - ry - 2, lx, ly + 4.5, 2.2, 1);
      line(cx, cy - ry - 1.5, lx, ly + 3.6, 1.1, k === 0 ? 2 : bayer(Math.round(lx), Math.round(ly)) > 0.35 ? 2 : 1);
    }
    // Tiny curved stem
    line(cx, cy - ry - 2, cx + 1, cy - ry - 6, 1.1, 1);
  }

  function drawMintLeaf(cx, cy, ang, len) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -len; dy <= len; dy++) {
      for (let dx = -len; dx <= len; dx++) {
        const u = (dx * ca + dy * sa) / len;
        const v = (-dx * sa + dy * ca) / (len * 0.42);
        const taper = Math.sin(Math.pow(clamp(u, 0, 1), 0.78) * Math.PI);
        if (u >= 0.02 && u <= 0.98 && Math.abs(v) <= taper) {
          const tx = Math.round(cx + dx), ty = Math.round(cy + dy);
          if (tx >= 4 && ty >= 4 && tx <= S - 5 && ty <= S - 5) mask[ty * S + tx] = 1;
        }
      }
    }
    commitMask(1.6, (x, y) => ((x + y) % 4 === 0 ? 1 : 2));
    line(cx + ca * 2, cy + sa * 2, cx + ca * len * 0.85, cy + sa * len * 0.85, 0.7, 1);
  }

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // Soft cast shadow under scalloped dessert plate
    for (let y = 126; y <= 141; y++) {
      for (let x = 22; x <= 134; x++) {
        const d = Math.hypot((x - 78) / 53, (y - 133) / 7);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.70) put(x, y, 1);
      }
    }

    // Wide elegant porcelain dessert plate
    for (let y = 92; y <= 136; y++) {
      for (let x = 14; x <= 142; x++) {
        const dTop = Math.hypot((x - 78) / 62, (y - 110) / 21.5);
        const dBot = Math.hypot((x - 78) / 59, (y - 117) / 18.0);
        if (dTop <= 1.0 || dBot <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      const dTop = Math.hypot((x - 78) / 60, (y - 110) / 20.5);
      if (dTop <= 1.0) {
        if (dTop > 0.88 && dTop < 0.94) return tone(0.45, x, y);
        return 2;
      }
      return tone(clamp(0.28 + (y - 122) * 0.025, 0.22, 0.65), x, y);
    });

    // Crisp thick golden Belgian waffle block with deep recessed grid pockets
    for (let y = 76; y <= 122; y++) {
      for (let x = 26; x <= 130; x++) {
        const dx = (x - 78) / 50;
        const topEdge = 77 + Math.sin(x * 0.2) * 1.0;
        const botEdge = 117 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 4;
        if (y >= topEdge && y <= botEdge && Math.abs(x - 78) <= 49 - (y > 106 ? (y - 106) * 0.3 : 0)) {
          mask[y * S + x] = 1;
        }
      }
    }
    commitMask(2.3, (x, y) => {
      // Deep waffle pocket grid on front vertical wall & angled top shelf
      if (y < 97) {
        const gx = ((x - 32) % 13 + 13) % 13;
        const gy = ((y - 80) % 8 + 8) % 8;
        if (gx >= 2 && gx <= 9 && gy >= 2 && gy <= 5) return tone(0.76, x, y);
        return tone(0.16, x, y);
      }
      // Thick toasted waffle front wall with recessed dark golden grid pockets
      const wx = ((x - 32) % 13 + 13) % 13;
      const wy = ((y - 99) % 12 + 12) % 12;
      if (wx >= 2 && wx <= 9 && wy >= 2 && wy <= 8) return tone(0.84, x, y);
      return tone(clamp(0.32 + (y - 97) * 0.015, 0.26, 0.60), x, y);
    });

    // Generous fluffy mound of piped white whipped cream behind strawberries
    for (let y = 26; y <= 88; y++) {
      for (let x = 30; x <= 126; x++) {
        const dBase = Math.hypot((x - 78) / 43, (y - 77) / 14);
        const dMid = Math.hypot((x - 78) / 28, (y - 60) / 18);
        const dTop = Math.hypot((x - 78) / 16, (y - 44) / 16);
        const dPeak = Math.hypot((x - 78) / 7, (y - 31) / 8);
        const lobe = Math.sin(x * 0.28) * 0.08;
        if (Math.min(dBase, dMid, dTop, dPeak) + lobe <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.1, (x, y) => {
      // Soft delicate cream swirl shadows + pure snowy white crests
      const nx = (x - 78) / 40;
      const rib = Math.sin((x - 78) * 0.35 + (y - 60) * 0.14);
      let d = 0.0 + clamp(nx * 0.16, 0, 0.22);
      if (rib < -0.55 && y > 40) d += 0.22;
      if (y > 79) d += 0.14;
      return tone(clamp(d, 0, 0.44), x, y);
    });

    // Crisp scalloped whipped cream swirl creases
    line(58, 70, 68, 52, 0.8, 1);
    line(98, 70, 88, 52, 0.8, 1);
    line(72, 42, 78, 30, 0.7, 1);

    // Fresh mint leaves tucked gracefully behind left & right berries
    drawMintLeaf(51, 63, -2.45, 17);
    drawMintLeaf(105, 63, -0.68, 17);

    // Three plump glossy strawberries crowning the whipped cream
    drawStrawberry(55, 76, 12.5, 13.5);
    drawStrawberry(101, 76, 12.5, 13.5);
    drawStrawberry(78, 66, 14.5, 15.5);

    baseGrid.set(grid);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1); put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1); put(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.set(baseGrid);

    // Subtle soft bobbing sheen glint across cream crown & berries
    const glow = Math.sin(p * Math.PI * 2);
    if (glow > 0.0) {
      disc(71, 61, 1.8, 2);
      disc(49, 71, 1.4, 2);
      disc(95, 71, 1.4, 2);
    }

    // Sequential celebratory sparkles popping outside the dessert silhouette
    const t1 = (f + 42) % 48;
    if (t1 < 12) drawSparkle(78, 20, Math.round(5 * Math.sin(t1 / 12 * Math.PI)));
    const t2 = (f + 16) % 48;
    if (t2 < 12) drawSparkle(36, 48, Math.round(5 * Math.sin(t2 / 12 * Math.PI)));
    const t3 = (f + 29) % 48;
    if (t3 < 12) drawSparkle(120, 48, Math.round(5 * Math.sin(t3 / 12 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_strawberry_waffle_mono;
},
function(){
const food_choco_muffin_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const put = (x, y, c) => {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) grid[yi * S + xi] = c;
  };
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw), rr = lw * lw + 0.35, offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
    }
    const edges = [];
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S])) edges.push([x, y]);
      }
    }
    for (let k = 0; k < edges.length; k++) {
      const ex = edges[k][0], ey = edges[k][1];
      for (let j = 0; j < offsets.length; j++) {
        const tx = ex + offsets[j][0], ty = ey + offsets[j][1];
        if (tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && !mask[ty * S + tx]) grid[ty * S + tx] = 1;
      }
    }
    for (let y = 3; y <= S - 4; y++) {
      const r = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = r + x;
        if (mask[i]) { grid[i] = fn(x, y); mask[i] = 0; }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r), rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  function drawChocChunk(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -ry - 2; dy <= ry + 2; dy++) {
      for (let dx = -rx - 2; dx <= rx + 2; dx++) {
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (Math.max(Math.abs(u), Math.abs(v)) <= 1.0) mask[(cy + dy) * S + (cx + dx)] = 1;
      }
    }
    commitMask(1.8, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx;
      const v = (-dx * sa + dy * ca) / ry;
      // Stark dark chocolate block with crisp bright bevel edge so chunks POP against cocoa dome
      if (Math.abs(v + 0.72) < 0.24 || Math.abs(u + 0.72) < 0.22) return 2;
      return 1;
    });
  }

  const muffinGrid = new Uint8Array(N);

  function buildMuffin() {
    grid.fill(0);

    // 1. Pleated bakery paper liner cup (flared accordion folds)
    for (let y = 92; y <= 137; y++) {
      const t = (y - 92) / 45;
      const halfW = 43 - t * 11.5;
      for (let x = 32; x <= 124; x++) {
        const u = (x - 78) / (halfW || 1);
        const botCurve = 132 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.2;
        if (Math.abs(x - 78) <= halfW && y <= botCurve) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      const t = (y - 92) / 45;
      const halfW = 43 - t * 11.5;
      const u = (x - 78) / (halfW || 1);
      // Bold perspective accordion pleats radiating down the liner
      const pleatPhase = u * 6.5;
      const groove = Math.sin(pleatPhase * Math.PI);
      const ridge = Math.abs(pleatPhase - Math.round(pleatPhase)) < 0.1;
      if (ridge) return 1;
      let d = groove > 0 ? 0.14 : 0.44;
      if (u > 0.3) d += 0.18;
      if (y > 125) d += 0.14;
      return tone(clamp(d, 0.06, 0.85), x, y);
    });

    // 2. Plump mushrooming dark cocoa baked muffin dome
    for (let y = 40; y <= 98; y++) {
      for (let x = 26; x <= 130; x++) {
        const dx = (x - 78) / 48.0;
        const dy = (y - 78) / (y < 78 ? 36.5 : 19.0);
        const swell = Math.sin(x * 0.22 + y * 0.14) * 0.045;
        const muffinTop = Math.hypot(dx, dy) + swell;
        const overhang = (y >= 80 && y <= 96) ? Math.sin(x * 0.34) * 2.5 : 0;
        if (muffinTop <= 1.0 && y <= 94 + overhang) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const nx = (x - 78) / 48;
      const ny = (y - 70) / 36;
      const crumb = hash(Math.floor(x / 3), Math.floor(y / 3));
      // Warm rich cocoa muffin dome balanced at 54-72% so solid black chocolate chunks & white sugar POP!
      let d = 0.56 + clamp(nx * 0.16 + ny * 0.18, -0.16, 0.20);
      if (crumb > 0.76) d -= 0.22;
      else if (crumb < 0.22) d += 0.16;
      const crack = Math.abs(Math.sin(x * 0.18 - y * 0.25) * Math.cos(x * 0.09));
      if (crack < 0.05 && y < 78) d = 0.90;
      return tone(clamp(d, 0.30, 0.90), x, y);
    });

    // Crisp dark jagged rim under dome overhang
    for (let x = 32; x <= 124; x++) {
      const oy = 94 + Math.sin(x * 0.34) * 2.5;
      disc(x, oy, 1.3, 1);
    }

    // 3. Generous chunky dark chocolate chips scattered asymmetrically across the dome
    drawChocChunk(64, 54, 5.2, 4.4, -0.35);
    drawChocChunk(86, 51, 5.8, 4.8, 0.30);
    drawChocChunk(50, 69, 5.6, 4.6, -0.45);
    drawChocChunk(75, 67, 5.8, 4.8, 0.15);
    drawChocChunk(104, 64, 5.5, 4.6, 0.42);
    drawChocChunk(61, 82, 4.8, 4.0, 0.25);
    drawChocChunk(93, 79, 5.6, 4.6, -0.25);
    drawChocChunk(114, 79, 4.4, 3.8, 0.45);

    // 4. Delicate snowy powdered sugar dusting sprinkled across the crown!
    for (let i = 0; i < 65; i++) {
      const rx = hash(i * 17, 31) - 0.5;
      const ry = hash(i * 23, 71);
      const sx = Math.round(78 + rx * 68);
      const sy = Math.round(45 + ry * 32);
      if (Math.hypot((sx - 78) / 40, (sy - 72) / 28) < 0.92) {
        put(sx, sy, 2);
        if (i % 4 === 0) put(sx + 1, sy, 2);
      }
    }

    muffinGrid.set(grid);
  }

  function blitMuffinShifted(dy) {
    for (let y = 38; y <= 139; y++) {
      const sy = y - dy;
      if (sy < 3 || sy > S - 4) continue;
      for (let x = 22; x <= 134; x++) {
        const v = muffinGrid[sy * S + x];
        if (v) grid[y * S + x] = v;
      }
    }
  }

  function drawSteam(cx, baseY, height, phase, sway) {
    const pts = [];
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      const sc = (t - phase) % 1;
      const s = sc < 0 ? sc + 1 : sc;
      if (s > 0.72) continue;
      const a = s / 0.72;
      const y = baseY - s * height;
      if (y < 14) continue;
      const x = cx + Math.sin(s * Math.PI * 2.8 - phase * Math.PI * 2 + sway) * 4.2;
      const r = a < 0.2 ? 1.3 + a * 7 : a < 0.65 ? 2.6 - (a - 0.2) * 1.2 : 2.0 - (a - 0.65) * 3.5;
      pts.push([Math.round(x), Math.round(y), Math.max(0.8, r)]);
    }
    for (let i = 0; i < pts.length; i++) disc(pts[i][0], pts[i][1], pts[i][2] + 1.3, 1);
    for (let i = 0; i < pts.length; i++) disc(pts[i][0], pts[i][1], pts[i][2], 2);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1); put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1); put(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
  }

  buildMuffin();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.fill(0);

    // Ground shadow pulsing lightly under warm buoyant freshly baked bounce
    const bounce = Math.round(Math.sin(p * Math.PI * 2) * 1.4);
    for (let y = 132; y <= 141; y++) {
      for (let x = 42; x <= 114; x++) {
        const d = Math.hypot((x - 78) / (33 - bounce * 2), (y - 137) / 4.2);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.68) put(x, y, 1);
      }
    }

    blitMuffinShifted(bounce);

    // Delicate rising bakery aroma wisps
    drawSteam(62, 38 + bounce, 24, p, 0.2);
    drawSteam(94, 38 + bounce, 24, (p + 0.5) % 1, 2.8);

    // Gleaming sparkles positioned outside the dome silhouette at frame 0
    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(36, 46 + bounce, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(121, 48 + bounce, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_choco_muffin_mono;
},
function(){
const food_pudding_a_la_mode_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const put = (x, y, c) => {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) grid[yi * S + xi] = c;
  };
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw), rr = lw * lw + 0.35, offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
    }
    const edges = [];
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S])) edges.push([x, y]);
      }
    }
    for (let k = 0; k < edges.length; k++) {
      const ex = edges[k][0], ey = edges[k][1];
      for (let j = 0; j < offsets.length; j++) {
        const tx = ex + offsets[j][0], ty = ey + offsets[j][1];
        if (tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && !mask[ty * S + tx]) grid[ty * S + tx] = 1;
      }
    }
    for (let y = 3; y <= S - 4; y++) {
      const r = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = r + x;
        if (mask[i]) { grid[i] = fn(x, y); mask[i] = 0; }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r), rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  const dishGrid = new Uint8Array(N);

  function buildDish() {
    grid.fill(0);

    // 1. Cast shadow under pedestal foot
    for (let y = 132; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const d = Math.hypot((x - 78) / 31, (y - 137) / 4.2);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // 2. Retro silver footed base & slender metallic stem
    for (let y = 123; y <= 136; y++) {
      for (let x = 49; x <= 107; x++) {
        if (Math.hypot((x - 78) / 27.5, (y - 131) / 5.2) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.2, (x, y) => {
      const u = (x - 78) / 27.5;
      // High-contrast chrome reflection bars
      if (u > -0.68 && u < -0.35) return 2;
      if (u > 0.25 && u < 0.72) return 1;
      return tone(0.45, x, y);
    });
    for (let y = 113; y <= 128; y++) {
      for (let x = 67; x <= 89; x++) {
        if (Math.abs(x - 78) <= 8.5 + (y > 122 ? (y - 122) * 1.4 : 0)) mask[y * S + x] = 1;
      }
    }
    commitMask(2.1, (x, y) => (x < 76 ? 2 : tone(0.75, x, y)));

    // 3. Wide retro silver footed boat dish
    for (let y = 84; y <= 118; y++) {
      for (let x = 14; x <= 142; x++) {
        const dTop = Math.hypot((x - 78) / 62, (y - 98) / 14.5);
        const dBot = Math.hypot((x - 78) / 58, (y - 104) / 13.5);
        if (dTop <= 1.0 || dBot <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      const dTop = Math.hypot((x - 78) / 59, (y - 98) / 13.2);
      if (dTop <= 1.0) return tone(0.08, x, y);
      // Shiny metallic underside band
      const u = (x - 78) / 60;
      if (u > -0.78 && u < -0.45) return 2;
      if (u > 0.18 && u < 0.42) return tone(0.76, x, y);
      return tone(clamp(0.32 + u * 0.25, 0.20, 0.70), x, y);
    });

    // Rim lip crisp double ring
    for (let a = 0.08; a <= Math.PI - 0.08; a += 0.025) {
      put(Math.round(78 + Math.cos(a) * 58), Math.round(99 + Math.sin(a) * 13.2), 1);
    }

    // 4. Right side fruit: cantaloupe melon slice (crescent wedge with net rind)
    for (let y = 66; y <= 96; y++) {
      for (let x = 86; x <= 132; x++) {
        const d = Math.hypot((x - 109) / 20.5, (y - 80) / 14.0);
        if (d <= 1.0 && y >= 72 + Math.sin((x - 86) * 0.08) * 1.6) mask[y * S + x] = 1;
      }
    }
    commitMask(2.0, (x, y) => {
      const d = Math.hypot((x - 109) / 20.5, (y - 80) / 14.0);
      // Distinct crisp net-patterned cantaloupe rind curving underneath
      if (d > 0.66 && y > 78) return ((x + y) % 4 === 0 || (x - y) % 4 === 0) ? 1 : 2;
      if (Math.abs(d - 0.66) < 0.07 && y > 77) return 1;
      return tone(0.10, x, y);
    });

    // Two plump glossy mandarin orange wedges tucked in front-right
    for (const [ox, oy] of [[96, 98], [112, 95]]) {
      for (let y = oy - 9; y <= oy + 9; y++) {
        for (let x = ox - 10; x <= ox + 10; x++) {
          if (Math.hypot((x - ox) / 8.5, (y - oy) / 6.5) <= 1.0) mask[y * S + x] = 1;
        }
      }
      commitMask(1.7, (x, y) => {
        if ((x - ox) % 4 === 0) return 1;
        return tone(y > oy ? 0.36 : 0.14, x, y);
      });
    }

    // 5. Left side whipped cream rosette flanking pudding
    for (let y = 80; y <= 104; y++) {
      for (let x = 42; x <= 70; x++) {
        const d = Math.hypot((x - 56) / 11.5, (y - 94) / 9.0);
        const lobe = Math.sin(Math.atan2(y - 94, x - 56) * 5) * 0.12;
        if (d + lobe <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(1.8, (x, y) => tone(y > 95 ? 0.22 : 0.0, x, y));

    // Caramel puddle pooling around base of pudding
    for (let y = 94; y <= 106; y++) {
      for (let x = 36; x <= 104; x++) {
        if (Math.hypot((x - 71) / 30, (y - 100) / 5.2) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(1.5, (x, y) => {
      if (y === 99 && x > 50 && x < 72 && (x % 6 < 3)) return 2;
      return tone(0.92, x, y);
    });

    dishGrid.set(grid);
  }

  function drawPuddingAndCherry(sheerX) {
    // Tall classic custard pudding trapezoid with gentle purupuru shear sway!
    for (let y = 46; y <= 98; y++) {
      const t = (y - 46) / 52;
      const halfW = 18.5 + t * 10.5;
      const shiftX = (1 - t) * sheerX;
      for (let x = 42; x <= 106; x++) {
        const cx = 71 + shiftX;
        if (Math.abs(x - cx) <= halfW) mask[y * S + x] = 1;
      }
    }
    commitMask(2.2, (x, y) => {
      const t = (y - 46) / 52;
      const halfW = 18.5 + t * 10.5;
      const cx = 71 + (1 - t) * sheerX;
      const u = (x - cx) / (halfW || 1);
      // Caramel cap dripping in rounded glossy lobes across top of pudding
      const drip = 59 + Math.sin((u + 0.3) * 5.2) * 5.5 + Math.cos(u * 2.8) * 3.0;
      if (y <= drip) {
        if (u > -0.7 && u < -0.45 && y < 56) return 2;
        return 1;
      }
      // Silky airy custard shading + crisp left vertical specular gleam
      if (u > -0.75 && u < -0.58 && y > 65 && y < 92) return 2;
      return tone(clamp(0.06 + (u + 0.3) * 0.22 + (y > 88 ? 0.14 : 0), 0, 0.44), x, y);
    });

    const topX = 71 + sheerX;
    // Whipped cream rosette atop pudding
    disc(topX, 42, 7.8, 1);
    disc(topX - 4, 44, 5.2, 1);
    disc(topX + 4, 44, 5.2, 1);
    disc(topX, 42, 5.8, 2);
    disc(topX - 4, 44, 3.4, 2);
    disc(topX + 4, 44, 3.4, 2);

    // Glossy maraschino cherry perched proudly atop cream with sweeping stem!
    const chX = topX + 1.5;
    const chY = 33;
    line(chX + 1, chY - 5, chX + 11, chY - 17, 1.3, 1);
    disc(chX, chY, 7.6, 1);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 34) {
          const u = dx / 6, v = dy / 6;
          if (u < -0.2 && v < -0.1 && Math.hypot(dx + 2.5, dy + 2.5) < 2.3) put(Math.round(chX + dx), Math.round(chY + dy), 2);
          else put(Math.round(chX + dx), Math.round(chY + dy), tone(0.76 + (u + v) * 0.16, Math.round(chX + dx), Math.round(chY + dy)));
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1); put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1); put(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
  }

  buildDish();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.set(dishGrid);

    // Classic kissaten pudding purupuru wobble!
    const wobble = Math.sin(p * Math.PI * 4) * 2.2;
    drawPuddingAndCherry(wobble);

    // Retro sparkles kept cleanly outside the pudding silhouette on frame 0
    const t1 = (f + 40) % 48;
    if (t1 < 12) drawSparkle(34, 46, Math.round(5 * Math.sin(t1 / 12 * Math.PI)));
    const t2 = (f + 20) % 48;
    if (t2 < 12) drawSparkle(114, 40, Math.round(5 * Math.sin(t2 / 12 * Math.PI)));
    const t3 = (f + 32) % 48;
    if (t3 < 10) drawSparkle(24, 90, Math.round(4 * Math.sin(t3 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_pudding_a_la_mode_mono;
},
function(){
const drink_oolong_tea_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const put = (x, y, c) => {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) grid[yi * S + xi] = c;
  };
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw), rr = lw * lw + 0.35, offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
    }
    const edges = [];
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S])) edges.push([x, y]);
      }
    }
    for (let k = 0; k < edges.length; k++) {
      const ex = edges[k][0], ey = edges[k][1];
      for (let j = 0; j < offsets.length; j++) {
        const tx = ex + offsets[j][0], ty = ey + offsets[j][1];
        if (tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && !mask[ty * S + tx]) grid[ty * S + tx] = 1;
      }
    }
    for (let y = 3; y <= S - 4; y++) {
      const r = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = r + x;
        if (mask[i]) { grid[i] = fn(x, y); mask[i] = 0; }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r), rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  function drawIceCube(cx, cy, s, rot, submerged) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -s - 2; dy <= s + 2; dy++) {
      for (let dx = -s - 2; dx <= s + 2; dx++) {
        const u = (dx * ca + dy * sa) / s;
        const v = (-dx * sa + dy * ca) / s;
        if (Math.max(Math.abs(u), Math.abs(v)) <= 1.0) {
          const tx = Math.round(cx + dx), ty = Math.round(cy + dy);
          if (tx >= 4 && ty >= 4 && tx <= S - 5 && ty <= S - 5) mask[ty * S + tx] = 1;
        }
      }
    }
    commitMask(1.6, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / s;
      const v = (-dx * sa + dy * ca) / s;
      if (submerged) {
        if (v < -0.25) return tone(0.18, x, y);
        if (u < 0.0) return tone(0.32, x, y);
        return tone(0.46, x, y);
      }
      // Crisp bright faceted translucent ice cube
      if (v < -0.3) return 2;
      if (u < -0.15) return tone(0.14, x, y);
      return tone(0.36, x, y);
    });
    // Crisp internal bevel reflection lines
    line(cx - s * 0.55 * ca, cy - s * 0.55 * sa, cx + s * 0.25 * ca, cy + s * 0.25 * sa, 0.7, 2);
  }

  function drawDroplet(cx, cy, r) {
    disc(cx, cy, r + 1.0, 1);
    disc(cx, cy, r, 2);
    put(cx - 1, cy - 1, 2);
    put(cx + 1, cy + 1, 1);
  }

  const glassWall = new Uint8Array(N);

  function halfWidthAt(y) {
    const t = clamp((y - 24) / 112, 0, 1);
    return 33 - t * 6.5;
  }

  function buildGlassBase() {
    grid.fill(0);

    // Ground cast shadow under tall tumbler
    for (let y = 132; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const d = Math.hypot((x - 78) / 31, (y - 137) / 4.2);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // Outer glass silhouette + heavy refracting base
    for (let y = 24; y <= 136; y++) {
      const hw = halfWidthAt(y);
      for (let x = 40; x <= 116; x++) {
        const u = (x - 78) / hw;
        const botCurve = 132 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.5;
        if (Math.abs(x - 78) <= hw && y <= botCurve) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      const hw = halfWidthAt(y);
      const u = (x - 78) / hw;
      if (y > 125) {
        // Thick heavy crystal base with refraction highlight stripe
        if (Math.abs(y - 129) < 1.3 && Math.abs(u) < 0.72) return 2;
        return tone(clamp(0.45 + Math.abs(u) * 0.28, 0.30, 0.85), x, y);
      }
      // Subtle empty clear top glass band above tea
      return tone(clamp(0.06 + Math.abs(u) * 0.14, 0, 0.36), x, y);
    });

    // Rim oval opening
    for (let y = 15; y <= 35; y++) {
      for (let x = 44; x <= 112; x++) {
        if (Math.hypot((x - 78) / 33.5, (y - 25) / 8.8) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.1, (x, y) => {
      if (Math.hypot((x - 78) / 29.5, (y - 25) / 6.2) <= 1.0) return tone(0.12, x, y);
      return 2;
    });
    for (let a = 0; a < Math.PI * 2; a += 0.03) {
      put(Math.round(78 + Math.cos(a) * 29.5), Math.round(25 + Math.sin(a) * 6.2), 1);
    }

    glassWall.set(grid);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1); put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1); put(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
  }

  buildGlassBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.set(glassWall);

    // Rich amber oolong tea interior (darker warm mid-tone gradient)
    const wave = Math.sin(p * Math.PI * 2) * 1.4;
    for (let y = 40; y <= 125; y++) {
      const hw = halfWidthAt(y) - 3.6;
      const t = (y - 40) / 85;
      for (let x = 46; x <= 110; x++) {
        if (Math.abs(x - 78) > hw) continue;
        const u = (x - 78) / (hw || 1);
        const surfY = 44 + Math.sin(u * 3.0 + p * Math.PI * 2) * 1.3 + wave * 0.4;
        if (y < surfY) continue;
        // Distinct deeper amber oolong density (46-78%)
        let d = 0.48 + t * 0.24 + Math.abs(u) * 0.14;
        if (y < surfY + 2.5) d = 0.20;
        put(x, y, tone(clamp(d, 0.18, 0.88), x, y));
      }
    }

    // Crisp darker liquid surface oval meniscus
    for (let a = 0; a < Math.PI * 2; a += 0.03) {
      put(Math.round(78 + Math.cos(a) * 28.5), Math.round(44 + Math.sin(a) * 5.2), 1);
    }

    // Floating & submerged tilted ice cubes gently bobbing out of phase
    const bob1 = Math.sin(p * Math.PI * 2) * 1.8;
    const bob2 = Math.sin(p * Math.PI * 2 + 2.1) * 1.6;
    const bob3 = Math.sin(p * Math.PI * 2 + 4.2) * 1.2;
    drawIceCube(67, 89 + bob3, 9.5, -0.22, true);
    drawIceCube(86, 102 - bob3, 9.5, 0.28, true);
    drawIceCube(66, 54 + bob1, 10.5, 0.18, false);
    drawIceCube(89, 58 + bob2, 10.0, -0.26, false);

    // Tall sleek vertical glass specular highlight ribbon down left side
    for (let y = 34; y <= 122; y++) {
      const gx = Math.round(78 - halfWidthAt(y) * 0.68);
      put(gx, y, 2);
      put(gx + 1, y, 2);
      if (y % 2 === 0) put(gx + 2, y, 2);
    }

    // Crisp glistening condensation droplets along glass walls
    drawDroplet(55, 72, 2.0);
    drawDroplet(101, 68, 2.2);
    drawDroplet(97, 88, 1.8);
    drawDroplet(61, 106, 2.0);
    drawDroplet(103, 112, 1.8);

    // Sparkling droplets & icy highlights kept outside the glass contour on frame 0
    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(34, 48, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(120, 62, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_oolong_tea_mono;
},
function(){
const drink_green_tea_iced_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const put = (x, y, c) => {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) grid[yi * S + xi] = c;
  };
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw), rr = lw * lw + 0.35, offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
    }
    const edges = [];
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S])) edges.push([x, y]);
      }
    }
    for (let k = 0; k < edges.length; k++) {
      const ex = edges[k][0], ey = edges[k][1];
      for (let j = 0; j < offsets.length; j++) {
        const tx = ex + offsets[j][0], ty = ey + offsets[j][1];
        if (tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && !mask[ty * S + tx]) grid[ty * S + tx] = 1;
      }
    }
    for (let y = 3; y <= S - 4; y++) {
      const r = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = r + x;
        if (mask[i]) { grid[i] = fn(x, y); mask[i] = 0; }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r), rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  function drawIceCube(cx, cy, s, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -s - 2; dy <= s + 2; dy++) {
      for (let dx = -s - 2; dx <= s + 2; dx++) {
        const u = (dx * ca + dy * sa) / s;
        const v = (-dx * sa + dy * ca) / s;
        if (Math.max(Math.abs(u), Math.abs(v)) <= 1.0) {
          const tx = Math.round(cx + dx), ty = Math.round(cy + dy);
          if (tx >= 4 && ty >= 4 && tx <= S - 5 && ty <= S - 5) mask[ty * S + tx] = 1;
        }
      }
    }
    commitMask(1.6, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / s;
      const v = (-dx * sa + dy * ca) / s;
      if (v < -0.32 || u < -0.45) return 2;
      if (u > 0.35 && v > 0.25) return tone(0.28, x, y);
      return tone(0.10, x, y);
    });
    line(cx - s * 0.45, cy - s * 0.45, cx + s * 0.15, cy - s * 0.45, 0.7, 2);
  }

  function drawDroplet(cx, cy, r) {
    disc(cx, cy, r + 1.0, 1);
    disc(cx, cy, r, 2);
    put(cx - 1, cy - 1, 2);
  }

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // Woven circular wooden/rattan coaster beneath glass
    for (let y = 114; y <= 139; y++) {
      for (let x = 32; x <= 124; x++) {
        const dTop = Math.hypot((x - 78) / 43.5, (y - 125) / 11.5);
        const dBot = Math.hypot((x - 78) / 43.5, (y - 129) / 10.5);
        if (dTop <= 1.0 || dBot <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.2, (x, y) => {
      const dTop = Math.hypot((x - 78) / 42, (y - 125) / 10.5);
      // Coaster cross-hatch woven texture
      const weave = ((x + y * 2) % 6 === 0 || (x - y * 2) % 6 === 0);
      if (dTop > 0.94) return tone(0.76, x, y);
      return weave ? 1 : tone(0.32, x, y);
    });

    // Shorter wider clear glass tumbler
    for (let y = 34; y <= 128; y++) {
      const t = (y - 34) / 94;
      const hw = 36 - t * 2.5 - (t > 0.85 ? (t - 0.85) * 28 : 0);
      for (let x = 38; x <= 118; x++) {
        const u = (x - 78) / (hw || 1);
        const bot = 122 + Math.sqrt(Math.max(0, 1 - u * u)) * 6.5;
        if (Math.abs(x - 78) <= hw && y <= bot) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const t = (y - 34) / 94;
      const hw = 36 - t * 2.5;
      const u = (x - 78) / hw;
      if (y > 116) {
        if (Math.abs(y - 121) < 1.3 && Math.abs(u) < 0.72) return 2;
        return tone(clamp(0.42 + Math.abs(u) * 0.25, 0.28, 0.80), x, y);
      }
      return tone(clamp(0.03 + Math.abs(u) * 0.12, 0, 0.24), x, y);
    });

    // Rim oval opening
    for (let y = 25; y <= 46; y++) {
      for (let x = 41; x <= 115; x++) {
        if (Math.hypot((x - 78) / 36.2, (y - 35) / 10.2) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.1, (x, y) => {
      if (Math.hypot((x - 78) / 32, (y - 35) / 7.5) <= 1.0) return tone(0.08, x, y);
      return 2;
    });
    for (let a = 0; a < Math.PI * 2; a += 0.03) {
      put(Math.round(78 + Math.cos(a) * 32), Math.round(35 + Math.sin(a) * 7.5), 1);
    }

    baseGrid.set(grid);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1); put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1); put(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.set(baseGrid);

    // Bright refreshing clear green tea (light airy delicate 14-38% diagonal hatching)
    const wave = Math.sin(p * Math.PI * 2) * 1.4;
    for (let y = 47; y <= 116; y++) {
      const t = (y - 34) / 94;
      const hw = 36 - t * 2.5 - 3.8;
      const vt = (y - 47) / 69;
      for (let x = 44; x <= 112; x++) {
        if (Math.abs(x - 78) > hw) continue;
        const u = (x - 78) / (hw || 1);
        const surfY = 51 + Math.sin(u * 2.8 + p * Math.PI * 2) * 1.4 + wave * 0.4;
        if (y < surfY) continue;
        let d = 0.16 + vt * 0.20 + Math.abs(u) * 0.10;
        // Delicate diagonal light tea shimmer lines
        if ((x + y) % 8 === 0 && vt < 0.72) d += 0.14;
        if (y < surfY + 2.5) d = 0.04;
        put(x, y, tone(clamp(d, 0.04, 0.62), x, y));
      }
    }

    // Crisp liquid surface meniscus arc
    for (let a = 0; a < Math.PI * 2; a += 0.03) {
      put(Math.round(78 + Math.cos(a) * 31.5), Math.round(51 + Math.sin(a) * 6.4), 1);
    }

    // Three bright plump floating ice cubes gently bobbing out of phase
    const b1 = Math.sin(p * Math.PI * 2) * 1.8;
    const b2 = Math.sin(p * Math.PI * 2 + 2.2) * 1.7;
    const b3 = Math.sin(p * Math.PI * 2 + 4.3) * 1.5;
    drawIceCube(75, 92 + b3, 10.5, 0.22);
    drawIceCube(65, 66 + b1, 11.5, -0.18);
    drawIceCube(91, 69 + b2, 10.5, 0.26);

    // Sleek vertical white glass reflection ribbon
    for (let y = 42; y <= 114; y++) {
      put(52, y, 2);
      put(53, y, 2);
      if (y % 2 === 0) put(54, y, 2);
    }

    // Fresh icy condensation droplets
    drawDroplet(56, 78, 2.0);
    drawDroplet(103, 72, 2.1);
    drawDroplet(99, 98, 1.9);
    drawDroplet(59, 104, 1.8);

    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(32, 56, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(124, 62, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_green_tea_iced_mono;
},
function(){
const drink_milk_tea_cup_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const put = (x, y, c) => {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) grid[yi * S + xi] = c;
  };
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw), rr = lw * lw + 0.35, offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
    }
    const edges = [];
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S])) edges.push([x, y]);
      }
    }
    for (let k = 0; k < edges.length; k++) {
      const ex = edges[k][0], ey = edges[k][1];
      for (let j = 0; j < offsets.length; j++) {
        const tx = ex + offsets[j][0], ty = ey + offsets[j][1];
        if (tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && !mask[ty * S + tx]) grid[ty * S + tx] = 1;
      }
    }
    for (let y = 3; y <= S - 4; y++) {
      const r = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = r + x;
        if (mask[i]) { grid[i] = fn(x, y); mask[i] = 0; }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r), rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  function drawBlossom(cx, cy, size) {
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
      disc(cx + Math.cos(a) * size * 0.85, cy + Math.sin(a) * size * 0.85, size * 0.56, 1);
    }
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
      disc(cx + Math.cos(a) * size * 0.85, cy + Math.sin(a) * size * 0.85, size * 0.34, 2);
    }
    disc(cx, cy, size * 0.28, 1);
    put(Math.round(cx), Math.round(cy), 2);
  }

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // Ground cast shadow under wide saucer
    for (let y = 128; y <= 141; y++) {
      for (let x = 22; x <= 134; x++) {
        const d = Math.hypot((x - 78) / 53, (y - 135) / 6.0);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // Matching wide white porcelain saucer with fine accent ring
    for (let y = 96; y <= 138; y++) {
      for (let x = 16; x <= 140; x++) {
        const dTop = Math.hypot((x - 78) / 60, (y - 115) / 18.5);
        const dBot = Math.hypot((x - 78) / 56, (y - 121) / 16.0);
        if (dTop <= 1.0 || dBot <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      const dTop = Math.hypot((x - 78) / 58.5, (y - 115) / 17.5);
      if (dTop <= 1.0) {
        if (dTop > 0.86 && dTop < 0.93) return tone(0.55, x, y);
        return tone(dTop < 0.56 ? 0.16 : 0.0, x, y);
      }
      return tone(clamp(0.32 + (y - 125) * 0.025, 0.24, 0.72), x, y);
    });

    // Slender gleaming metal teaspoon resting across front-right saucer
    line(82, 121, 118, 127, 2.2, 1);
    line(82, 121, 118, 127, 1.0, 2);
    disc(120, 127, 4.4, 1);
    disc(120, 127, 2.6, 2);

    // Graceful curved teacup handle extending right
    for (let y = 66; y <= 107; y++) {
      for (let x = 104; x <= 136; x++) {
        const dOut = Math.hypot((x - 114) / 17.5, (y - 86) / 15.5);
        const dIn = Math.hypot((x - 113) / 9.5, (y - 86) / 9.0);
        if (dOut <= 1.0 && dIn > 0.85) mask[y * S + x] = 1;
      }
    }
    commitMask(2.1, (x, y) => (y < 84 ? 2 : tone(0.45, x, y)));

    // Rounded porcelain teacup body
    for (let y = 58; y <= 121; y++) {
      const t = (y - 58) / 63;
      const halfW = 41.5 * Math.sqrt(Math.max(0.18, 1 - Math.pow(t, 2.2) * 0.78));
      for (let x = 30; x <= 120; x++) {
        if (Math.abs(x - 74) <= halfW) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const t = (y - 58) / 63;
      const halfW = 41.5 * Math.sqrt(Math.max(0.18, 1 - Math.pow(t, 2.2) * 0.78));
      const u = (x - 74) / (halfW || 1);
      const curveY = y - Math.sqrt(Math.max(0, 1 - u * u)) * 8;
      // Thin gold/dark decorative rim accent line
      if (Math.abs(curveY - 72) < 1.1) return tone(0.65, x, y);
      if (Math.abs(curveY - 109) < 1.1) return tone(0.65, x, y);
      let d = clamp((u + 0.35) * 0.34, 0, 0.50);
      if (u < -0.58 && u > -0.78 && curveY > 75 && curveY < 107) return 2;
      if (y > 106) d += (y - 106) * 0.018;
      return tone(clamp(d, 0, 0.72), x, y);
    });

    // Charming twin floral blossom motif painted across porcelain cup face
    drawBlossom(62, 92, 5.8);
    drawBlossom(88, 90, 5.2);
    line(70, 96, 75, 99, 0.7, 1);
    line(79, 94, 83, 92, 0.7, 1);
    disc(51, 86, 1.4, 1);
    disc(99, 97, 1.4, 1);

    // Oval cup rim opening
    for (let y = 44; y <= 76; y++) {
      for (let x = 31; x <= 117; x++) {
        if (Math.hypot((x - 74) / 42.0, (y - 60) / 14.5) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.2, (x, y) => {
      if (Math.hypot((x - 74) / 37.5, (y - 60) / 11.4) <= 1.0) return 2;
      return tone(y > 60 ? 0.24 : 0.08, x, y);
    });
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      put(Math.round(74 + Math.cos(a) * 37.5), Math.round(60 + Math.sin(a) * 11.4), 1);
    }

    // Creamy smooth warm milk tea filling cup mouth
    for (let y = 49; y <= 71; y++) {
      for (let x = 37; x <= 111; x++) {
        const d = Math.hypot((x - 74) / 36.5, (y - 60) / 10.6);
        if (d <= 1.0) {
          let dark = 0.28 + (d > 0.82 ? 0.16 : 0) + (y < 54 ? 0.10 : 0);
          put(x, y, tone(clamp(dark, 0.18, 0.62), x, y));
        }
      }
    }

    baseGrid.set(grid);
  }

  function drawSteam(cx, baseY, height, phase, sway) {
    const pts = [];
    for (let k = 0; k <= 26; k++) {
      const t = k / 26;
      const sc = (t - phase) % 1;
      const s = sc < 0 ? sc + 1 : sc;
      if (s > 0.72) continue;
      const a = s / 0.72;
      const y = baseY - s * height;
      if (y < 12) continue;
      const x = cx + Math.sin(s * Math.PI * 2.8 - phase * Math.PI * 2 + sway) * 5.0;
      const r = a < 0.18 ? 1.4 + a * 8 : a < 0.65 ? 3.0 - (a - 0.18) * 1.4 : 2.3 - (a - 0.65) * 4.2;
      pts.push([Math.round(x), Math.round(y), Math.max(0.8, r)]);
    }
    for (let i = 0; i < pts.length; i++) disc(pts[i][0], pts[i][1], pts[i][2] + 1.4, 1);
    for (let i = 0; i < pts.length; i++) disc(pts[i][0], pts[i][1], pts[i][2], 2);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1); put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1); put(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.set(baseGrid);

    // Subtle concentric shimmering ripple arc on creamy milk tea surface
    const rScale = 0.45 + 0.45 * ((p * 2) % 1);
    for (let a = 0.4; a < Math.PI - 0.4; a += 0.08) {
      put(Math.round(74 + Math.cos(a) * 26 * rScale), Math.round(60 + Math.sin(a) * 7 * rScale), 2);
    }

    drawSteam(56, 46, 30, p, 0.0);
    drawSteam(76, 44, 32, (p + 0.34) % 1, 2.0);
    drawSteam(94, 46, 29, (p + 0.67) % 1, 4.0);

    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(26, 62, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(130, 56, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_milk_tea_cup_mono;
},
function(){
const drink_iced_milk_tea_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const put = (x, y, c) => {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) grid[yi * S + xi] = c;
  };
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw), rr = lw * lw + 0.35, offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
    }
    const edges = [];
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S])) edges.push([x, y]);
      }
    }
    for (let k = 0; k < edges.length; k++) {
      const ex = edges[k][0], ey = edges[k][1];
      for (let j = 0; j < offsets.length; j++) {
        const tx = ex + offsets[j][0], ty = ey + offsets[j][1];
        if (tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && !mask[ty * S + tx]) grid[ty * S + tx] = 1;
      }
    }
    for (let y = 3; y <= S - 4; y++) {
      const r = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = r + x;
        if (mask[i]) { grid[i] = fn(x, y); mask[i] = 0; }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r), rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  function drawIceCube(cx, cy, s, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -s - 2; dy <= s + 2; dy++) {
      for (let dx = -s - 2; dx <= s + 2; dx++) {
        const u = (dx * ca + dy * sa) / s;
        const v = (-dx * sa + dy * ca) / s;
        if (Math.max(Math.abs(u), Math.abs(v)) <= 1.0) {
          const tx = Math.round(cx + dx), ty = Math.round(cy + dy);
          if (tx >= 4 && ty >= 4 && tx <= S - 5 && ty <= S - 5) mask[ty * S + tx] = 1;
        }
      }
    }
    commitMask(1.6, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / s;
      const v = (-dx * sa + dy * ca) / s;
      if (v < -0.3) return 2;
      if (u < -0.15) return tone(0.16, x, y);
      return tone(0.36, x, y);
    });
  }

  function drawDroplet(cx, cy, r) {
    disc(cx, cy, r + 1.0, 1);
    disc(cx, cy, r, 2);
    put(cx - 1, cy - 1, 2);
  }

  const baseGrid = new Uint8Array(N);

  function halfWidthAt(y) {
    const t = clamp((y - 38) / 98, 0, 1);
    return 33 - t * 6.0;
  }

  function buildBase() {
    grid.fill(0);

    // 1. Jaunty candy-striped straw rising diagonally behind glass rim
    line(82, 42, 95, 16, 4.6, 1);
    for (let k = 0; k < 28; k++) {
      const t = k / 28;
      const sx = 82 + t * 13;
      const sy = 42 - t * 26;
      const stripe = (Math.floor(k / 3) % 2 === 0);
      disc(sx, sy, 2.7, stripe ? 2 : 1);
    }
    // Crisp white rim opening of top of straw
    disc(95, 16, 3.0, 1);
    disc(95, 16, 1.5, 2);

    // 2. Ground cast shadow under tall cafe glass
    for (let y = 132; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const d = Math.hypot((x - 78) / 31, (y - 137) / 4.2);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // 3. Tall sleek cafe glass body + thick rounded bottom
    for (let y = 38; y <= 136; y++) {
      const hw = halfWidthAt(y);
      for (let x = 40; x <= 116; x++) {
        const u = (x - 78) / hw;
        const bot = 131 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.0;
        if (Math.abs(x - 78) <= hw && y <= bot) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      const hw = halfWidthAt(y);
      const u = (x - 78) / hw;
      if (y > 124) {
        if (Math.abs(y - 129) < 1.3 && Math.abs(u) < 0.72) return 2;
        return tone(clamp(0.42 + Math.abs(u) * 0.28, 0.28, 0.82), x, y);
      }
      return tone(clamp(0.05 + Math.abs(u) * 0.12, 0, 0.28), x, y);
    });

    // Rim oval lip
    for (let y = 29; y <= 49; y++) {
      for (let x = 44; x <= 112; x++) {
        if (Math.hypot((x - 78) / 33.5, (y - 39) / 8.8) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.1, (x, y) => {
      if (Math.hypot((x - 78) / 29.5, (y - 39) / 6.2) <= 1.0) return tone(0.10, x, y);
      return 2;
    });
    // Re-draw straw segment crossing inside oval opening
    line(82, 42, 85, 35, 3.8, 1);
    line(82, 42, 85, 35, 2.0, 2);

    for (let a = 0; a < Math.PI * 2; a += 0.03) {
      put(Math.round(78 + Math.cos(a) * 29.5), Math.round(39 + Math.sin(a) * 6.2), 1);
    }

    baseGrid.set(grid);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1); put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1); put(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.set(baseGrid);

    // Gorgeous swirling marble strata (dark black tea top mixing into bright creamy milk!)
    const phase = p * Math.PI * 2;
    for (let y = 52; y <= 124; y++) {
      const hw = halfWidthAt(y) - 3.6;
      const vt = (y - 52) / 72;
      for (let x = 46; x <= 110; x++) {
        if (Math.abs(x - 78) > hw) continue;
        const u = (x - 78) / (hw || 1);
        const surfY = 56 + Math.sin(u * 2.8 + phase) * 1.2;
        if (y < surfY) continue;
        const swirl = Math.sin(u * 3.6 + vt * 5.0 + phase * 0.5) * 0.16;
        // Dark rich tea on top, creamy pale milk at bottom with swirling marble ribbons!
        let d = (1 - vt) * 0.68 + 0.10 + swirl;
        if (vt > 0.68) d *= 0.45;
        if (y < surfY + 2.5) d = 0.25;
        put(x, y, tone(clamp(d, 0.04, 0.88), x, y));
      }
    }

    // Crisp liquid meniscus
    for (let a = 0; a < Math.PI * 2; a += 0.03) {
      put(Math.round(78 + Math.cos(a) * 28.0), Math.round(56 + Math.sin(a) * 5.2), 1);
    }

    // Bobbing translucent ice cubes
    const b1 = Math.sin(phase) * 1.6;
    const b2 = Math.sin(phase + 2.2) * 1.5;
    drawIceCube(69, 98 - b1, 9.5, -0.2);
    drawIceCube(85, 84 + b2, 9.0, 0.25);
    drawIceCube(67, 65 + b1, 10.5, 0.18);
    drawIceCube(89, 68 + b2, 9.5, -0.28);

    // Tall sleek vertical glass specular stripe
    for (let y = 46; y <= 122; y++) {
      const gx = Math.round(78 - halfWidthAt(y) * 0.68);
      put(gx, y, 2);
      put(gx + 1, y, 2);
    }

    // Crisp iced condensation droplets
    drawDroplet(55, 82, 2.0);
    drawDroplet(101, 78, 2.2);
    drawDroplet(97, 106, 1.9);
    drawDroplet(59, 112, 1.8);

    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(34, 58, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(122, 68, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_milk_tea_mono;
},
function(){
const drink_cocoa_iced_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N);
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const put = (x, y, c) => {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) grid[yi * S + xi] = c;
  };
  const tone = (d, x, y) => (bayer(x, y) < d ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw), rr = lw * lw + 0.35, offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
    }
    const edges = [];
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S])) edges.push([x, y]);
      }
    }
    for (let k = 0; k < edges.length; k++) {
      const ex = edges[k][0], ey = edges[k][1];
      for (let j = 0; j < offsets.length; j++) {
        const tx = ex + offsets[j][0], ty = ey + offsets[j][1];
        if (tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && !mask[ty * S + tx]) grid[ty * S + tx] = 1;
      }
    }
    for (let y = 3; y <= S - 4; y++) {
      const r = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = r + x;
        if (mask[i]) { grid[i] = fn(x, y); mask[i] = 0; }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r), rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  function drawIceCube(cx, cy, s, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -s - 2; dy <= s + 2; dy++) {
      for (let dx = -s - 2; dx <= s + 2; dx++) {
        const u = (dx * ca + dy * sa) / s;
        const v = (-dx * sa + dy * ca) / s;
        if (Math.max(Math.abs(u), Math.abs(v)) <= 1.0) {
          const tx = Math.round(cx + dx), ty = Math.round(cy + dy);
          if (tx >= 4 && ty >= 4 && tx <= S - 5 && ty <= S - 5) mask[ty * S + tx] = 1;
        }
      }
    }
    commitMask(1.6, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / s;
      const v = (-dx * sa + dy * ca) / s;
      if (v < -0.25) return tone(0.18, x, y);
      if (u < -0.1) return tone(0.36, x, y);
      return tone(0.56, x, y);
    });
  }

  function drawDroplet(cx, cy, r) {
    disc(cx, cy, r + 1.0, 1);
    disc(cx, cy, r, 2);
    put(cx - 1, cy - 1, 2);
  }

  const baseGrid = new Uint8Array(N);

  function halfWidthAt(y) {
    const t = clamp((y - 54) / 82, 0, 1);
    return 36 - t * 6.5;
  }

  function buildBase() {
    grid.fill(0);

    // Ground cast shadow under stout cocoa glass
    for (let y = 132; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const d = Math.hypot((x - 78) / 32, (y - 137) / 4.2);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // Sturdy glass tumbler body + thick base
    for (let y = 54; y <= 136; y++) {
      const hw = halfWidthAt(y);
      for (let x = 38; x <= 118; x++) {
        const u = (x - 78) / hw;
        const bot = 131 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.0;
        if (Math.abs(x - 78) <= hw && y <= bot) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const hw = halfWidthAt(y);
      const u = (x - 78) / hw;
      if (y > 124) {
        if (Math.abs(y - 129) < 1.3 && Math.abs(u) < 0.72) return 2;
        return tone(clamp(0.45 + Math.abs(u) * 0.28, 0.30, 0.84), x, y);
      }
      return 2;
    });

    baseGrid.set(grid);
  }

  function drawWhippedCreamCrown() {
    // Tall sculpted mountain of fluffy bright paper-white whipped cream!
    for (let y = 14; y <= 65; y++) {
      for (let x = 40; x <= 116; x++) {
        const d1 = Math.hypot((x - 78) / 34.5, (y - 54) / 11.5);
        const d2 = Math.hypot((x - 78) / 25.5, (y - 40) / 12.0);
        const d3 = Math.hypot((x - 78) / 15.5, (y - 28) / 10.5);
        const d4 = Math.hypot((x - 78) / 7.5, (y - 19) / 7.5);
        const flute = Math.sin(x * 0.32) * 0.06;
        if (Math.min(d1, d2, d3, d4) + flute <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.2, (x, y) => {
      const nx = (x - 78) / 32;
      const rib = Math.sin((x - 78) * 0.35 + y * 0.14);
      let d = clamp(nx * 0.16, 0, 0.22);
      if (rib < -0.58 && y > 26) d += 0.22;
      if (y > 57) d += 0.16;
      return tone(clamp(d, 0, 0.44), x, y);
    });

    // Crisp fluted swirl crease ridges
    line(54, 49, 68, 35, 0.9, 1);
    line(102, 49, 88, 35, 0.9, 1);

    // Rich dark chocolate sauce drizzle winding across whipped cream!
    line(58, 38, 72, 42, 1.8, 1);
    line(72, 42, 92, 35, 1.8, 1);
    line(66, 26, 84, 24, 1.5, 1);
    line(50, 52, 68, 56, 1.7, 1);
    line(86, 54, 102, 50, 1.6, 1);

    // Delicate cocoa powder dusting dots across top crown!
    for (let i = 0; i < 42; i++) {
      const sx = Math.round(78 + (hash(i * 19, 11) - 0.5) * 44);
      const sy = Math.round(20 + hash(i * 29, 23) * 32);
      if (Math.hypot((sx - 78) / 26, (sy - 40) / 22) < 0.9 && grid[sy * S + sx] === 2) {
        put(sx, sy, 1);
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 1); put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1); put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1); put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1); put(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(cx + i, cy, 2); put(cx, cy + i, 2); }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    const phase = p * Math.PI * 2;
    grid.set(baseGrid);

    // Deep velvety dark iced chocolate cocoa filling glass!
    for (let y = 58; y <= 124; y++) {
      const hw = halfWidthAt(y) - 3.8;
      const vt = (y - 58) / 66;
      for (let x = 42; x <= 114; x++) {
        if (Math.abs(x - 78) > hw) continue;
        const u = (x - 78) / (hw || 1);
        let d = 0.78 + vt * 0.14 + Math.abs(u) * 0.08;
        put(x, y, tone(clamp(d, 0.72, 0.98), x, y));
      }
    }

    // Crisp pale frosted ice cubes bobbing starkly inside rich dark cocoa!
    const b1 = Math.sin(phase) * 1.6;
    const b2 = Math.sin(phase + 2.1) * 1.6;
    const b3 = Math.sin(phase + 4.2) * 1.4;
    drawIceCube(65, 76 + b1, 9.5, -0.22);
    drawIceCube(92, 86 + b2, 9.5, 0.25);
    drawIceCube(72, 106 + b3, 10.0, 0.16);

    // Tall sleek white glass specular reflection ribbon down left flank
    for (let y = 62; y <= 122; y++) {
      const gx = Math.round(78 - halfWidthAt(y) * 0.70);
      put(gx, y, 2);
      put(gx + 1, y, 2);
    }

    // Frosted condensation water droplets
    drawDroplet(56, 94, 2.0);
    drawDroplet(103, 72, 2.1);
    drawDroplet(101, 106, 1.9);

    // Whipped cream crown sitting snugly atop glass rim
    drawWhippedCreamCrown();

    // Sparkling glints positioned outside the cream peak & glass at frame 0
    const t1 = (f + 40) % 48;
    if (t1 < 11) drawSparkle(40, 32, Math.round(4 * Math.sin(t1 / 11 * Math.PI)));
    const t2 = (f + 18) % 48;
    if (t2 < 11) drawSparkle(118, 34, Math.round(4 * Math.sin(t2 / 11 * Math.PI)));
    const t3 = (f + 32) % 48;
    if (t3 < 10) drawSparkle(124, 72, Math.round(4 * Math.sin(t3 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_cocoa_iced_mono;
}
]);
