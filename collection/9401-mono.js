window.pixelBatch("9401-mono",[
function(){
const food_nikuman_mini_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const grid = new Uint8Array(N); // 0 clear, 1 ink, 2 paper
  const mask = new Uint8Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const put = (x, y, c) => {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) grid[yi * S + xi] = c;
  };
  const tone = (darkness, x, y) => (bayer(x, y) < darkness ? 1 : 2);

  function outlineFromMask(r, col) {
    const rr = r * r + 0.35;
    const rn = Math.ceil(r);
    const pts = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= rr) pts.push([dx, dy]);
      }
    }
    const edge = [];
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = row + x;
        if (!mask[i]) continue;
        if (!(mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S])) edge.push([x, y]);
      }
    }
    for (let k = 0; k < edge.length; k++) {
      const ex = edge[k][0], ey = edge[k][1];
      for (let j = 0; j < pts.length; j++) {
        const tx = ex + pts[j][0], ty = ey + pts[j][1];
        if (tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && !mask[ty * S + tx]) {
          grid[ty * S + tx] = col;
        }
      }
    }
  }

  function applyMask(lw, valFn) {
    outlineFromMask(lw, 1);
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (mask[i]) {
          grid[i] = valFn(x, y);
          mask[i] = 0;
        }
      }
    }
  }

  function drawLine(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const rr = r * r + 0.25;
    const rn = Math.ceil(r);
    for (let s = 0; s <= steps; s++) {
      const px = x0 + (x1 - x0) * (s / steps);
      const py = y0 + (y1 - y0) * (s / steps);
      const ix = Math.round(px), iy = Math.round(py);
      for (let dy = -rn; dy <= rn; dy++) {
        for (let dx = -rn; dx <= rn; dx++) {
          if (dx * dx + dy * dy <= rr) put(ix + dx, iy + dy, c);
        }
      }
    }
  }

  function drawDisc(cx, cy, r, c) {
    const rn = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
  }

  // Baked base layer (bun paper sheet + two plump halves + black sesame paste)
  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // 1. Subtle square wax paper base underneath
    for (let y = 114; y <= 141; y++) {
      for (let x = 22; x <= 134; x++) {
        const px = (x - 78) / 54;
        const py = (y - 126) / 14;
        const corner = Math.abs(px) * 0.65 + Math.abs(py) * 0.92;
        if (corner <= 1.0 && y >= 119 + Math.sin(x * 0.24) * 1.4 && y <= 137 + Math.sin(x * 0.16) * 2.0) {
          mask[y * S + x] = 1;
        }
      }
    }
    applyMask(2.0, (x, y) => {
      const under = y > 123 ? clamp((y - 123) / 18, 0, 1) : 0;
      const distCenter = Math.hypot((x - 78) / 48, (y - 125) / 9);
      const cast = distCenter < 1.05 ? 0.58 - distCenter * 0.28 : 0.08;
      const crumple = Math.sin(x * 0.35 + y * 0.22) * 0.06;
      return tone(clamp(cast + under * 0.22 + crumple, 0.02, 0.85), x, y);
    });

    // Folded front edge highlight on paper
    drawLine(32, 134, 72, 137, 0.9, 2);
    drawLine(86, 137, 124, 134, 0.9, 2);

    // 2. Left half of split nikuman
    for (let y = 44; y <= 134; y++) {
      for (let x = 14; x <= 82; x++) {
        // Plump left dome, slightly flattened bottom, split curved cliff on right
        const cy = 96;
        const dx = (x - 58) / 40;
        const dy = (y - cy) / (y < cy ? 47 : 33);
        const swell = Math.sin((y - 46) * 0.055) * 0.06;
        // Pleat bump lobes along top crown
        const ang = Math.atan2(y - 78, x - 56);
        const crown = (y < 68 && x > 28 && x < 76) ? Math.sin(ang * 8.0) * 0.025 : 0;
        const r = Math.hypot(dx, dy) - swell - crown;
        const splitX = 76 - (y < 66 ? (66 - y) * 0.14 : 0) + Math.sin(y * 0.21) * 1.6;
        const flatBot = y <= 127 - Math.max(0, (44 - x) * 0.08) + Math.sin(x * 0.12) * 0.8;
        if (r <= 1.0 && x <= splitX && flatBot) {
          mask[y * S + x] = 1;
        }
      }
    }
    applyMask(2.4, (x, y) => {
      const nx = (x - 50) / 38;
      const ny = (y - 84) / 44;
      const shadeBase = clamp(0.28 * nx + 0.42 * ny - 0.05, 0, 1);
      // Bright airy white bun dome, soft cool Bayer shading on lower-left belly & underside
      let d = 0.0;
      if (y > 110) d += (y - 110) * 0.020;
      if (x < 30) d += (30 - x) * 0.008;
      if (y > 121) d += 0.20;
      if (x > 66 && y > 56) d += (x - 66) * 0.012;
      if (noise(x >> 1, y >> 1) > 0.90 && shadeBase > 0.14) d += 0.09;
      if (x > 26 && x < 54 && y > 56 && y < 78) d = 0;
      return tone(clamp(d, 0, 0.58), x, y);
    });

    // 3. Right half of split nikuman
    for (let y = 43; y <= 134; y++) {
      for (let x = 74; x <= 142; x++) {
        const cy = 96;
        const dx = (x - 98) / 40;
        const dy = (y - cy) / (y < cy ? 47 : 33);
        const swell = Math.sin((y - 46) * 0.055 + 0.6) * 0.06;
        const ang = Math.atan2(y - 78, x - 100);
        const crown = (y < 68 && x > 80 && x < 128) ? Math.sin(ang * 8.0) * 0.025 : 0;
        const r = Math.hypot(dx, dy) - swell - crown;
        const splitX = 80 + (y < 66 ? (66 - y) * 0.14 : 0) - Math.sin(y * 0.21 + 1.0) * 1.6;
        const flatBot = y <= 127 - Math.max(0, (x - 112) * 0.08) + Math.sin(x * 0.12) * 0.8;
        if (r <= 1.0 && x >= splitX && flatBot) {
          mask[y * S + x] = 1;
        }
      }
    }
    applyMask(2.4, (x, y) => {
      let d = 0.03;
      if (y > 104) d += (y - 104) * 0.020;
      if (x > 118) d += (x - 118) * 0.012;
      if (y > 121) d += 0.18;
      if (x < 90 && y > 56) d += (90 - x) * 0.011;
      if (noise(x >> 1, y >> 1) > 0.90 && d > 0.08) d += 0.08;
      if (x > 86 && x < 114 && y > 56 && y < 74) d = 0;
      return tone(clamp(d, 0, 0.62), x, y);
    });

    // Classic nikuman top pleats (crisp tapered ink creases radiating from apex)
    const leftPleats = [
      [[53, 47], [46, 56], [42, 65]],
      [[59, 46], [56, 56], [53, 66]],
      [[65, 48], [64, 57], [63, 65]],
      [[47, 50], [36, 59], [31, 67]]
    ];
    for (const p of leftPleats) {
      drawLine(p[0][0], p[0][1], p[1][0], p[1][1], 1.15, 1);
      drawLine(p[1][0], p[1][1], p[2][0], p[2][1], 0.7, 1);
    }
    const rightPleats = [
      [[96, 47], [98, 57], [99, 65]],
      [[102, 46], [105, 56], [108, 65]],
      [[109, 49], [116, 58], [122, 67]],
      [[89, 50], [88, 58], [87, 65]]
    ];
    for (const p of rightPleats) {
      drawLine(p[0][0], p[0][1], p[1][0], p[1][1], 1.15, 1);
      drawLine(p[1][0], p[1][1], p[2][0], p[2][1], 0.7, 1);
    }

    // 4. Inner torn fluffy dough collar cradling the glossy black sesame filling
    for (let y = 70; y <= 125; y++) {
      for (let x = 44; x <= 112; x++) {
        const dx = (x - 78) / 31;
        const dy = (y - 98) / 25;
        const edgeNoise = Math.sin(y * 0.42 + x * 0.13) * 0.08 + (noise(x >> 1, y >> 1) - 0.5) * 0.1;
        if (Math.hypot(dx, dy) + edgeNoise <= 1.0) {
          mask[y * S + x] = 1;
        }
      }
    }
    applyMask(1.9, (x, y) => {
      // Torn sponge crumb texture in light airy range
      const crumb = noise(x >> 1, y >> 1);
      const cavity = Math.hypot((x - 78) / 24, (y - 98) / 19);
      let d = 0.08 + clamp(cavity * 0.25, 0, 0.25);
      if (crumb > 0.72) d += 0.24;
      else if (crumb < 0.22) d -= 0.1;
      return tone(clamp(d, 0, 0.65), x, y);
    });

    // 5. Split center seam shadow between top dough halves
    drawLine(78, 49, 77, 74, 1.5, 1);
    drawLine(75, 51, 74, 71, 0.7, 2);

    // 6. Lush glossy black sesame paste lobes (kurogoma-an) bursting from both sides
    for (let y = 76; y <= 122; y++) {
      for (let x = 48; x <= 108; x++) {
        const dL = Math.hypot((x - 66) / 15.2, (y - 99) / 18.8);
        const dR = Math.hypot((x - 90) / 15.2, (y - 99) / 18.8);
        const bridge = Math.hypot((x - 78) / 12.0, (y - 101) / 11.0);
        if (Math.min(dL, dR, bridge) <= 1.0) {
          mask[y * S + x] = 1;
        }
      }
    }
    applyMask(1.7, (x, y) => {
      const dL = Math.hypot((x - 65) / 15, (y - 97) / 18);
      const dR = Math.hypot((x - 91) / 15, (y - 97) / 18);
      const dist = Math.min(dL, dR);
      // Clean velvet dark black sesame paste with crisp bold gloss ribbons
      const hL = Math.abs(Math.hypot((x - 64) / 10.5, (y - 97) / 13.5) - 0.72);
      if (x < 63 && y < 96 && y > 84 && hL < 0.16) return 2;
      const hR = Math.abs(Math.hypot((x - 89) / 10.5, (y - 97) / 13.5) - 0.72);
      if (x > 80 && x < 89 && y < 96 && y > 84 && hR < 0.16) return 2;
      if (Math.abs(x - 78) < 1.5 && y < 112 && y > 83) return 1;
      if (noise(x, y) > 0.96 && dist > 0.65 && y < 112) return 2;
      return tone(y > 106 ? 0.97 : 0.92, x, y);
    });

    // Crisp inner specular drops on the glossy black sesame lobes
    drawDisc(60, 86, 1.8, 2);
    drawDisc(85, 86, 1.6, 2);
    drawLine(56, 91, 56, 96, 0.9, 2);
    drawLine(82, 92, 82, 97, 0.9, 2);

    // Subtle crease line under split bridge
    drawLine(67, 118, 76, 121, 0.7, 1);
    drawLine(80, 121, 89, 118, 0.7, 1);

    // Small decorative sesame grains on bottom paper corner
    drawDisc(39, 131, 1.0, 1);
    drawDisc(117, 130, 1.0, 1);
    drawDisc(111, 133, 0.8, 1);

    baseGrid.set(grid);
  }

  function drawSteam(cx, baseY, height, phase, sway) {
    const pts = [];
    for (let k = 0; k <= 28; k++) {
      const t = k / 28;
      const scroll = (t - phase) % 1;
      const s = scroll < 0 ? scroll + 1 : scroll;
      if (s > 0.74) continue;
      const alpha = s / 0.74;
      const y = baseY - s * height;
      if (y < 10) continue;
      const x = cx + Math.sin(s * Math.PI * 3.0 - phase * Math.PI * 2 + sway) * (5.2 * (0.5 + 0.5 * s));
      const r = alpha < 0.16 ? 1.5 + alpha * 10 : alpha < 0.65 ? 3.2 - (alpha - 0.16) * 1.4 : 2.5 - (alpha - 0.65) * 4.5;
      pts.push([Math.round(x), Math.round(y), Math.max(0.8, r)]);
    }
    // Ink halo pass then paper core pass
    for (let i = 0; i < pts.length; i++) drawDisc(pts[i][0], pts[i][1], pts[i][2] + 1.5, 1);
    for (let i = 0; i < pts.length; i++) drawDisc(pts[i][0], pts[i][1], pts[i][2], 2);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(cx + i, cy - 1, 1);
      put(cx + i, cy + 1, 1);
      put(cx - 1, cy + i, 1);
      put(cx + 1, cy + i, 1);
    }
    put(cx - r - 2, cy, 1);
    put(cx + r + 2, cy, 1);
    put(cx, cy - r - 2, 1);
    put(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, 2);
      put(cx, cy + i, 2);
    }
    if (r >= 3) {
      put(cx - 1, cy - 1, 2);
      put(cx + 1, cy - 1, 2);
      put(cx - 1, cy + 1, 2);
      put(cx + 1, cy + 1, 2);
    }
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.set(baseGrid);

    // Rising warm billowing steam ribbons
    drawSteam(50, 41, 29, p, 0.0);
    drawSteam(78, 39, 31, (p + 0.33) % 1, 1.9);
    drawSteam(106, 41, 28, (p + 0.66) % 1, 3.8);

    // Gleaming gloss highlights popping gently around nikuman without blocking sesame center at frame 0
    const tw1 = (f + 42) % 48;
    if (tw1 < 10) {
      const rr = Math.round(5 * Math.sin((tw1 / 10) * Math.PI));
      if (rr >= 2) drawSparkle(24, 54, rr);
    }
    const tw2 = (f + 22) % 48;
    if (tw2 < 10) {
      const rr = Math.round(4 * Math.sin((tw2 / 10) * Math.PI));
      if (rr >= 2) drawSparkle(132, 56, rr);
    }
    // Gentle bun sheen pulse on upper left dome
    const glow = Math.sin(p * Math.PI * 2);
    if (glow > 0.25) {
      drawLine(36, 62, 43, 57, 1.1, 2);
    }

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_nikuman_mini_mono;
},
function(){
const food_corn_cream_croquette_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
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
  const tone = (darkness, x, y) => (bayer(x, y) < darkness ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw);
    const rr = lw * lw + 0.35;
    const offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
      }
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
        if (mask[i]) {
          grid[i] = fn(x, y);
          mask[i] = 0;
        }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
  }

  function drawLine(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  // Bumpy golden panko shader: coarse clustered crumbs with crisp bright crests & dark fried pits
  function pankoTone(x, y, nx, ny) {
    const block = hash(Math.floor(x / 3), Math.floor(y / 3));
    const micro = hash(x, y);
    const lit = clamp(0.55 - nx * 0.22 - ny * 0.42, 0.05, 0.95);
    let d = 0.72 - lit * 0.56;
    if (block > 0.76) d -= 0.26;
    else if (block < 0.20) d += 0.26;
    // Crisp fried speckle clusters
    if ((x + y) % 5 === 0 && micro > 0.55) d += 0.20;
    if (ny > 0.45) d += (ny - 0.45) * 0.45;
    return tone(clamp(d, 0.06, 0.92), x, y);
  }

  function drawKernel(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(1.1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (v > 0.35 || u > 0.5) return tone(0.45, x, y);
      if (v < -0.15 && u < 0.25) return 2;
      return tone(0.14, x, y);
    });
  }

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // 1. Fresh sprig of curly parsley tucked behind top-left half
    const leaves = [
      [33, 62, 10, 8],
      [42, 56, 11, 7],
      [28, 70, 9, 7]
    ];
    for (const [lx, ly, rx, ry] of leaves) {
      for (let y = ly - ry - 2; y <= ly + ry + 2; y++) {
        for (let x = lx - rx - 2; x <= lx + rx + 2; x++) {
          const a = Math.atan2(y - ly, x - lx);
          const serrate = 1.0 + Math.sin(a * 6.0) * 0.16;
          if (Math.hypot((x - lx) / rx, (y - ly) / ry) <= serrate) mask[y * S + x] = 1;
        }
      }
    }
    commitMask(1.8, (x, y) => {
      const h = ((x + y) % 4 === 0) ? 1 : 2;
      return h === 1 || bayer(x, y) < 0.26 ? 1 : 2;
    });
    drawLine(31, 67, 45, 72, 0.7, 1);
    drawLine(38, 60, 46, 70, 0.7, 2);

    // 2. Soft ground cast shadow under croquette halves & cream puddle
    for (let y = 123; y <= 140; y++) {
      for (let x = 22; x <= 134; x++) {
        const d = Math.hypot((x - 78) / 54, (y - 131) / 8);
        if (d <= 1.0) {
          const density = clamp((1 - d) * 0.78, 0.15, 0.78);
          if (bayer(x, y) < density) put(x, y, 1);
        }
      }
    }

    // 3. Left crispy croquette half
    for (let y = 55; y <= 129; y++) {
      for (let x = 14; x <= 74; x++) {
        const dx = (x - 45) / 28;
        const dy = (y - 93) / 31;
        const bump = (hash(x >> 1, y >> 1) - 0.5) * 0.13 + Math.sin(y * 0.35 + x * 0.2) * 0.04;
        const cutRight = 68 - Math.sin(y * 0.23) * 2.5;
        if (Math.hypot(dx, dy) + bump <= 1.0 && x <= cutRight) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      const nx = (x - 45) / 28;
      const ny = (y - 93) / 31;
      // Creamy inner cut rim lip peeking along right border
      if (x > 61 && Math.hypot((x - 47) / 24, (y - 93) / 27) < 1.05) {
        return tone(clamp(0.16 + hash(x, y) * 0.15, 0, 0.45), x, y);
      }
      return pankoTone(x, y, nx, ny);
    });

    // 4. Right crispy croquette half
    for (let y = 55; y <= 129; y++) {
      for (let x = 82; x <= 142; x++) {
        const dx = (x - 111) / 28;
        const dy = (y - 93) / 31;
        const bump = (hash(x >> 1, y >> 1) - 0.5) * 0.13 + Math.cos(y * 0.31 + x * 0.18) * 0.04;
        const cutLeft = 88 + Math.sin(y * 0.23 + 1.2) * 2.5;
        if (Math.hypot(dx, dy) + bump <= 1.0 && x >= cutLeft) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      const nx = (x - 111) / 28;
      const ny = (y - 93) / 31;
      if (x < 95 && Math.hypot((x - 109) / 24, (y - 93) / 27) < 1.05) {
        return tone(clamp(0.16 + hash(x, y) * 0.15, 0, 0.45), x, y);
      }
      return pankoTone(x, y, nx, ny);
    });

    // 5. Molten white cream puddle & bridge oozing generously between halves
    for (let y = 66; y <= 133; y++) {
      for (let x = 36; x <= 120; x++) {
        const bridge = Math.hypot((x - 78) / 20.5, (y - 93) / 25.0);
        const drip1 = Math.hypot((x - 72) / 9.5, (y - 116) / 14.0);
        const drip2 = Math.hypot((x - 86) / 8.0, (y - 114) / 12.0);
        const pool = Math.hypot((x - 78) / 35.0, (y - 125) / 8.5);
        const wave = Math.sin(x * 0.28) * 0.06;
        if (Math.min(bridge, drip1, drip2, pool) + wave <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.1, (x, y) => {
      // Smooth velvety cream white with soft rim shadow tucked inside
      const nearBot = y > 125 ? (y - 125) * 0.032 : 0;
      const nearSide = Math.abs(x - 78) > 13 && y < 115 ? (Math.abs(x - 78) - 13) * 0.025 : 0;
      const fold = (y > 106 && y < 119 && Math.abs(x - 79) < 3) ? 0.18 : 0;
      return tone(clamp(nearBot + nearSide + fold, 0, 0.42), x, y);
    });

    // Smooth bright specular streak lines across oozing cream
    drawLine(70, 77, 67, 102, 1.3, 2);
    drawLine(82, 82, 80, 108, 0.9, 2);

    // 6. Sweet corn kernels bursting out inside cream & spilled on base
    const kernels = [
      [70, 81, 4.4, 3.6],
      [84, 79, 4.2, 3.6],
      [78, 91, 4.8, 3.8],
      [66, 98, 4.3, 3.5],
      [87, 98, 4.3, 3.5],
      [74, 110, 4.4, 3.6],
      [83, 121, 4.2, 3.3],
      [60, 124, 4.0, 3.1],
      [97, 125, 4.0, 3.1]
    ];
    for (const [kx, ky, rx, ry] of kernels) drawKernel(kx, ky, rx, ry);

    // Scattered crunchy panko crumbs flanking base
    const crumbs = [
      [27, 128, 2.0], [33, 132, 1.4], [126, 129, 2.2],
      [120, 133, 1.5], [132, 126, 1.2], [44, 133, 1.3],
      [108, 133, 1.4]
    ];
    for (const [cx, cy, r] of crumbs) {
      disc(cx, cy, r + 1.0, 1);
      disc(cx, cy, r, 2);
      if (r > 1.8) put(Math.round(cx), Math.round(cy + 1), 1);
    }

    baseGrid.set(grid);
  }

  function drawSteam(cx, baseY, height, phase, sway) {
    const pts = [];
    for (let k = 0; k <= 28; k++) {
      const t = k / 28;
      const sc = (t - phase) % 1;
      const s = sc < 0 ? sc + 1 : sc;
      if (s > 0.72) continue;
      const a = s / 0.72;
      const y = baseY - s * height;
      if (y < 12) continue;
      const x = cx + Math.sin(s * Math.PI * 2.8 - phase * Math.PI * 2 + sway) * 5.0;
      const r = a < 0.2 ? 1.4 + a * 8 : a < 0.65 ? 3.0 - (a - 0.2) * 1.4 : 2.3 - (a - 0.65) * 4.2;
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

    // Rising billowing steam from hot split center
    drawSteam(56, 52, 34, p, 0.2);
    drawSteam(78, 56, 38, (p + 0.36) % 1, 2.2);
    drawSteam(102, 52, 33, (p + 0.68) % 1, 4.1);

    // Subtle cream drip stretch pulse
    const ooze = Math.round(Math.sin(p * Math.PI * 2) * 1.4);
    if (ooze > 0) {
      disc(72, 126 + ooze, 3.0, 1);
      disc(72, 126 + ooze, 1.5, 2);
    }

    // Sparkling gloss highlights kept cleanly off the corn kernels on frame 0
    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(128, 56, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 20) % 48;
    if (t2 < 10) drawSparkle(28, 48, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_corn_cream_croquette_mono;
},
function(){
const food_tonpeiyaki_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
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
  const tone = (darkness, x, y) => (bayer(x, y) < darkness ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw);
    const rr = lw * lw + 0.35;
    const offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
      }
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
        if (mask[i]) {
          grid[i] = fn(x, y);
          mask[i] = 0;
        }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // 1. Heavy cast-iron teppan plate outer rim + base
    for (let y = 92; y <= 139; y++) {
      for (let x = 12; x <= 144; x++) {
        const dBot = Math.hypot((x - 78) / 62, (y - 117) / 20);
        const dTop = Math.hypot((x - 78) / 62, (y - 108) / 20);
        if (dBot <= 1.0 || dTop <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const dTop = Math.hypot((x - 78) / 56, (y - 106) / 16.5);
      // Inner flat griddle surface vs thick beveled metal side rim
      if (dTop <= 1.0) {
        const h = ((x - y) % 6 === 0) ? 0.14 : 0;
        const rimGlow = Math.abs(dTop - 0.92) < 0.08 && y > 106 ? -0.35 : 0;
        return tone(clamp(0.76 + h + rimGlow, 0.32, 0.94), x, y);
      }
      // Heavy iron side band with crisp specular horizontal gleam on left
      if (y > 113 && y < 120 && x > 24 && x < 72 && bayer(x, y) > 0.35) return 2;
      if (y > 125 && y < 130 && x > 36 && x < 118) return 1;
      return tone(clamp(0.84 + (y - 112) * 0.012, 0.72, 0.96), x, y);
    });

    // Rim highlight arc along front iron lip
    for (let a = 0.25; a <= 2.85; a += 0.03) {
      const px = 78 + Math.cos(a) * 57;
      const py = 109 + Math.sin(a) * 16.5;
      put(Math.round(px), Math.round(py), bayer(Math.round(px), Math.round(py)) > 0.22 ? 2 : 1);
    }

    // 2. Plump pork slices peeking out under left & right folded omelette ends
    for (let y = 92; y <= 116; y++) {
      for (let x = 22; x <= 46; x++) {
        if (Math.hypot((x - 34) / 11, (y - 103) / 9) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.0, (x, y) => tone(clamp(0.55 + (y - 96) * 0.02 + Math.sin(x * 0.7) * 0.08, 0.35, 0.85), x, y));

    for (let y = 92; y <= 116; y++) {
      for (let x = 110; x <= 134; x++) {
        if (Math.hypot((x - 122) / 11, (y - 103) / 9) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.0, (x, y) => tone(clamp(0.58 + (y - 96) * 0.02 + Math.sin(x * 0.6) * 0.08, 0.35, 0.86), x, y));

    // 3. Soft fluffy rolled yellow egg omelette body
    for (let y = 58; y <= 119; y++) {
      for (let x = 26; x <= 130; x++) {
        const dx = (x - 78) / 48.5;
        const dy = (y - 90) / (y < 90 ? 31.0 : 25.0);
        const bulge = Math.sin(dx * 2.3) * 0.05;
        if (Math.hypot(dx, dy) + bulge <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const nx = (x - 78) / 48;
      const ny = (y - 90) / 28;
      // Airy bright egg with delicate light toasted bottom crease
      let d = 0.06 + clamp((ny + 0.15) * 0.28, 0, 0.34) + clamp(nx * 0.08, 0, 0.12);
      if (y > 106) d += (y - 106) * 0.025;
      // Subtle horizontal pan-seared stripe grain
      if ((y % 7 === 0) && hash(x >> 2, y) > 0.62) d += 0.14;
      if (nx < -0.25 && ny < 0.0) d = 0.0;
      return tone(clamp(d, 0, 0.62), x, y);
    });

    // Folded side crease ticks on omelette edge
    line(36, 98, 45, 102, 0.8, 1);
    line(110, 103, 120, 99, 0.8, 1);

    // 4. Glossy thick dark tonkatsu sauce poured across the curved dome
    for (let y = 60; y <= 107; y++) {
      for (let x = 35; x <= 121; x++) {
        const dx = (x - 78) / 40.5;
        const dripWave = Math.sin(x * 0.26) * 5.2 + Math.cos(x * 0.13) * 3.0;
        const bottomEdge = 92 + dripWave - dx * dx * 12;
        const topEll = Math.hypot((x - 78) / 40.5, (y - 77) / 16.5);
        if (topEll <= 1.0 || (y >= 74 && y <= bottomEdge && Math.abs(x - 78) < 39)) {
          // Clip cleanly within egg silhouette
          const eDx = (x - 78) / 46.5;
          const eDy = (y - 90) / 29.0;
          if (Math.hypot(eDx, eDy) <= 0.99) mask[y * S + x] = 1;
        }
      }
    }
    commitMask(1.7, (x, y) => {
      // Rich glossy dark sauce with wet sheen contour near upper left
      const h = ((x + y * 2) % 7 === 0) ? 0.06 : 0;
      let d = 0.92 + h;
      if (y > 88 && (x + y) % 5 === 0) d = 0.86;
      return tone(clamp(d, 0.82, 0.99), x, y);
    });

    // 5. Crisp bold white mayonnaise lattice strictly clipped inside the dark sauce dome!
    const sauceClip = new Uint8Array(N);
    for (let y = 60; y <= 107; y++) {
      for (let x = 35; x <= 121; x++) {
        const dx = (x - 78) / 39.0;
        const dripWave = Math.sin(x * 0.26) * 4.6 + Math.cos(x * 0.13) * 2.6;
        const bottomEdge = 90 + dripWave - dx * dx * 11;
        const topEll = Math.hypot((x - 78) / 39.0, (y - 77) / 15.0);
        const eDx = (x - 78) / 45.0;
        const eDy = (y - 90) / 27.5;
        if ((topEll <= 1.0 || (y >= 74 && y <= bottomEdge && Math.abs(x - 78) < 37)) && Math.hypot(eDx, eDy) <= 0.98) {
          sauceClip[y * S + x] = 1;
        }
      }
    }
    const drawMayoLine = (x0, y0, x1, y1, r, c) => {
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      const rn = Math.ceil(r), rr = r * r + 0.25;
      for (let i = 0; i <= n; i++) {
        const px = Math.round(x0 + (x1 - x0) * i / n);
        const py = Math.round(y0 + (y1 - y0) * i / n);
        for (let dy = -rn; dy <= rn; dy++) {
          for (let dx = -rn; dx <= rn; dx++) {
            const tx = px + dx, ty = py + dy;
            if (dx * dx + dy * dy <= rr && tx >= 3 && ty >= 3 && tx <= S - 4 && ty <= S - 4 && sauceClip[ty * S + tx]) {
              grid[ty * S + tx] = c;
            }
          }
        }
      }
    };
    for (let pass = 0; pass < 2; pass++) {
      const r = pass === 0 ? 2.6 : 1.45;
      const c = pass === 0 ? 1 : 2;
      for (let k = -2; k <= 2; k++) {
        const bx = 78 + k * 14;
        drawMayoLine(bx - 16, 65, bx + 16, 91, r, c);
        drawMayoLine(bx - 16, 91, bx + 16, 65, r, c);
      }
    }

    // 6. Scattered aromatic aonori (seaweed flakes) clustered across the center dome
    const aonori = [
      [62, 74], [69, 71], [76, 75], [82, 69], [90, 74], [95, 79],
      [67, 81], [74, 83], [81, 80], [88, 83], [72, 67], [86, 68],
      [58, 79], [99, 76], [78, 78], [64, 86], [92, 86]
    ];
    for (const [ax, ay] of aonori) {
      disc(ax, ay, 1.4, 1);
      put(ax + 1, ay + 1, 1);
    }

    baseGrid.set(grid);
  }

  function drawSteam(cx, baseY, height, phase, sway) {
    const pts = [];
    for (let k = 0; k <= 28; k++) {
      const t = k / 28;
      const sc = (t - phase) % 1;
      const s = sc < 0 ? sc + 1 : sc;
      if (s > 0.72) continue;
      const a = s / 0.72;
      const y = baseY - s * height;
      if (y < 12) continue;
      const x = cx + Math.sin(s * Math.PI * 3.0 - phase * Math.PI * 2 + sway) * 5.2;
      const r = a < 0.18 ? 1.5 + a * 8 : a < 0.65 ? 3.1 - (a - 0.18) * 1.4 : 2.4 - (a - 0.65) * 4.4;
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

    // Sweeping wet sheen across dark sauce edge
    const gx = 48 + Math.round(((f % 24) / 24) * 56);
    if (f % 24 < 18) {
      const gy = 92 + Math.round(Math.sin((gx - 48) * 0.08) * 2);
      if (gx > 46 && gx < 104) {
        line(gx - 3, gy - 1, gx + 2, gy + 1, 1.3, 2);
      }
    }

    // Rising billowing teppan steam
    drawSteam(52, 57, 36, p, 0.0);
    drawSteam(78, 53, 38, (p + 0.34) % 1, 2.0);
    drawSteam(104, 57, 35, (p + 0.67) % 1, 4.0);

    // Gloss sparkle on sizzling plate & egg without cluttering mayo lattice on frame 0
    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(31, 68, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(127, 74, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tonpeiyaki_mono;
},
function(){
const food_chawanmushi_shrimp_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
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
  const tone = (darkness, x, y) => (bayer(x, y) < darkness ? 1 : 2);

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw);
    const rr = lw * lw + 0.35;
    const offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
      }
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
        if (mask[i]) {
          grid[i] = fn(x, y);
          mask[i] = 0;
        }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  function drawBlossom(cx, cy, size) {
    // 5-petal sakura/plum blossom in delicate 1-bit ink outline + stippled dot center
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(a) * size * 0.85;
      const py = cy + Math.sin(a) * size * 0.85;
      disc(px, py, size * 0.56, 1);
    }
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(a) * size * 0.85;
      const py = cy + Math.sin(a) * size * 0.85;
      disc(px, py, size * 0.34, 2);
    }
    disc(cx, cy, size * 0.3, 1);
    put(Math.round(cx), Math.round(cy), 2);
  }

  const cupGrid = new Uint8Array(N);

  function buildCup() {
    grid.fill(0);

    // 1. Footed ring (kodai) base shadow
    for (let y = 132; y <= 141; y++) {
      for (let x = 50; x <= 106; x++) {
        const d = Math.hypot((x - 78) / 26, (y - 137) / 4.5);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // 2. Footed ceramic ring
    for (let y = 123; y <= 136; y++) {
      for (let x = 54; x <= 102; x++) {
        const halfW = 21 + (y - 123) * 0.08;
        const botCurve = 130 + Math.sqrt(Math.max(0, 1 - Math.pow((x - 78) / 23, 2))) * 5.2;
        if (Math.abs(x - 78) <= halfW && y <= botCurve) mask[y * S + x] = 1;
      }
    }
    commitMask(2.1, (x, y) => {
      const u = (x - 78) / 22;
      const d = 0.24 + clamp(u * 0.35 + 0.14, 0, 0.52) + (y > 130 ? 0.18 : 0);
      return tone(clamp(d, 0.15, 0.85), x, y);
    });

    // 3. Tapered round porcelain chawanmushi cup body
    for (let y = 55; y <= 128; y++) {
      const t = (y - 55) / 73;
      const halfW = 44 - t * 6.5 - Math.pow(t, 3.0) * 14.5;
      for (let x = 30; x <= 126; x++) {
        if (Math.abs(x - 78) <= halfW) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const t = (y - 55) / 73;
      const halfW = 44 - t * 6.5 - Math.pow(t, 3.0) * 14.5;
      const u = (x - 78) / (halfW || 1);
      // Graceful curved porcelain shadow hugging right side and bottom
      let d = clamp((u + 0.35) * 0.38, 0, 0.56);
      if (u < -0.55) d = 0.0;
      if (y > 110) d += (y - 110) * 0.016;
      // Decorative double indigo ceramic bands near rim & waist
      const rimBand = Math.abs(y - (74 + Math.sqrt(Math.max(0, 1 - u * u)) * 5));
      const lowBand = Math.abs(y - (112 + Math.sqrt(Math.max(0, 1 - u * u)) * 5));
      if (rimBand < 2.2) return ((x + y) % 3 === 0) ? 2 : 1;
      if (Math.abs(rimBand - 4.2) < 0.9) return 1;
      if (lowBand < 2.0) return 1;
      if (Math.abs(lowBand - 3.6) < 0.8) return tone(0.55, x, y);
      // Bright glossy left specular streak on porcelain wall
      if (u > -0.78 && u < -0.60 && y > 68 && y < 109) return 2;
      return tone(clamp(d, 0, 0.72), x, y);
    });

    // Delicate floral motifs painted on the porcelain front face
    drawBlossom(64, 96, 6.2);
    drawBlossom(94, 92, 4.8);
    // Tiny curving stem & dot buds connecting blossoms
    line(72, 102, 78, 106, 0.8, 1);
    line(84, 97, 88, 95, 0.7, 1);
    disc(52, 89, 1.5, 1);
    disc(104, 102, 1.4, 1);
    disc(82, 107, 1.2, 1);

    // 4. Crisp oval rim lip framing custard opening
    for (let y = 39; y <= 75; y++) {
      for (let x = 32; x <= 124; x++) {
        const d = Math.hypot((x - 78) / 45.5, (y - 57) / 16.5);
        if (d <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.2, (x, y) => {
      const d = Math.hypot((x - 78) / 40.5, (y - 57) / 13.0);
      if (d <= 1.0) return 2;
      return tone(y > 57 ? 0.34 : 0.14, x, y);
    });

    // Inner dark rim contour
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const px = 78 + Math.cos(a) * 40.5;
      const py = 57 + Math.sin(a) * 13.0;
      put(Math.round(px), Math.round(py), 1);
    }

    cupGrid.set(grid);
  }

  function drawToppingsAndCustard(wobbleX, wobbleY) {
    // Custard smooth pale surface clipped inside inner rim
    for (let y = 45; y <= 69; y++) {
      for (let x = 38; x <= 118; x++) {
        const d = Math.hypot((x - 78) / 39.5, (y - 57) / 12.2);
        if (d <= 1.0) {
          let dark = 0.06;
          if (y < 51) dark += (51 - y) * 0.032;
          if (x > 96) dark += (x - 96) * 0.01;
          // Silky concentric jiggle ripple ring
          const r = Math.hypot((x - 78 - wobbleX * 0.5) / 30, (y - 58 - wobbleY * 0.5) / 9);
          if (Math.abs(r - 0.78) < 0.06 && (x + y) % 3 !== 0) dark += 0.22;
          put(x, y, tone(clamp(dark, 0, 0.46), x, y));
        }
      }
    }

    const ox = Math.round(wobbleX);
    const oy = Math.round(wobbleY);

    // 1. Shiitake mushroom cap (left) with decorative cross score
    for (let y = 43; y <= 62; y++) {
      for (let x = 48; x <= 74; x++) {
        const d = Math.hypot((x - 61 - ox) / 11.5, (y - 53 - oy) / 8.5);
        if (d <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(1.6, (x, y) => {
      const dx = x - 61 - ox, dy = y - 53 - oy;
      // Crisp bright white star/cross carving on mushroom cap
      if ((Math.abs(dx) < 1.3 && Math.abs(dy) < 4.8) || (Math.abs(dy) < 1.2 && Math.abs(dx) < 4.8)) return 2;
      return tone(clamp(0.76 + dy * 0.025, 0.65, 0.94), x, y);
    });

    // 2. Curved plump boiled shrimp (right) with tail fan & segments
    for (let y = 42; y <= 67; y++) {
      for (let x = 76; x <= 112; x++) {
        const tx = x - 91 - ox, ty = y - 54 - oy;
        const body = Math.hypot((tx - 1) / 11.5, (ty + 1) / 8.0);
        const tail = Math.hypot((tx - 9.5) / 6.0, (ty - 4.0) / 4.5);
        if (body <= 1.0 && Math.hypot((tx + 5) / 6.5, (ty - 1) / 6.0) > 0.72) mask[y * S + x] = 1;
        else if (tail <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(1.6, (x, y) => {
      const tx = x - 91 - ox, ty = y - 54 - oy;
      // Characteristic striped shrimp back bands
      const band = Math.floor((tx + ty * 0.4 + 20) / 4.5) % 2;
      if (tx > 6 && ty > 1) return ((tx + ty) % 3 === 0) ? 1 : 2;
      return band === 0 ? tone(0.56, x, y) : tone(0.14, x, y);
    });

    // 3. Delicate mitsuba trefoil leaf sprig tucked center
    const leaves = [
      [75 + ox, 52 + oy, 5.2, 3.8],
      [81 + ox, 59 + oy, 5.0, 3.6],
      [70 + ox, 61 + oy, 4.6, 3.4]
    ];
    for (const [lx, ly, rx, ry] of leaves) {
      for (let y = ly - 6; y <= ly + 6; y++) {
        for (let x = lx - 7; x <= lx + 7; x++) {
          if (Math.hypot((x - lx) / rx, (y - ly) / ry) <= 1.0) mask[y * S + x] = 1;
        }
      }
    }
    commitMask(1.2, (x, y) => (((x + y) % 3 === 0) ? 1 : 2));
    // Slender crisp stems
    line(76 + ox, 55 + oy, 75 + ox, 64 + oy, 0.7, 1);

    // 4. Tiny pale gingko nut dome highlight
    disc(88 + ox, 63 + oy, 3.2, 1);
    disc(88 + ox, 63 + oy, 1.9, 2);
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
      if (y < 10) continue;
      const x = cx + Math.sin(s * Math.PI * 2.8 - phase * Math.PI * 2 + sway) * 4.5;
      const r = a < 0.2 ? 1.4 + a * 7.5 : a < 0.65 ? 2.8 - (a - 0.2) * 1.3 : 2.1 - (a - 0.65) * 3.8;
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

  buildCup();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.set(cupGrid);

    // Gentle purupuru custard jiggle
    const wX = Math.sin(p * Math.PI * 4) * 1.4;
    const wY = Math.cos(p * Math.PI * 4) * 0.9;
    drawToppingsAndCustard(wX, wY);

    // Rising gentle steam
    drawSteam(56, 38, 28, p, 0.0);
    drawSteam(78, 36, 28, (p + 0.33) % 1, 2.1);
    drawSteam(98, 39, 27, (p + 0.67) % 1, 4.1);

    // Sparkling wet sheen kept cleanly beside the cup rim
    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(126, 46, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 20) % 48;
    if (t2 < 10) drawSparkle(28, 72, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_chawanmushi_shrimp_mono;
},
function(){
const food_tamagoyaki_sweet_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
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
  const tone = (darkness, x, y) => (bayer(x, y) < darkness ? 1 : 2);

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function fillPoly(pts, lw, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, Math.floor(p[0]));
      y0 = Math.min(y0, Math.floor(p[1]));
      x1 = Math.max(x1, Math.ceil(p[0]));
      y1 = Math.max(y1, Math.ceil(p[1]));
    }
    for (let y = Math.max(4, y0); y <= Math.min(S - 5, y1); y++) {
      for (let x = Math.max(4, x0); x <= Math.min(S - 5, x1); x++) {
        if (inPoly(x, y, pts)) mask[y * S + x] = 1;
      }
    }
    commitMask(lw, fn);
  }

  function commitMask(lw, fn) {
    const rn = Math.ceil(lw);
    const rr = lw * lw + 0.35;
    const offsets = [];
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= rr) offsets.push([dx, dy]);
      }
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
        if (mask[i]) {
          grid[i] = fn(x, y);
          mask[i] = 0;
        }
      }
    }
  }

  function disc(cx, cy, r, c) {
    const rn = Math.ceil(r);
    const rr = r * r + 0.25;
    for (let dy = -rn; dy <= rn; dy++) {
      for (let dx = -rn; dx <= rn; dx++) {
        if (dx * dx + dy * dy <= rr) put(Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
  }

  // Draw one isometric thick tamagoyaki block with spiral cut front face
  function drawSlice(ox, oy, w, h, d) {
    const front = [[ox, oy], [ox + w, oy], [ox + w, oy + h], [ox, oy + h]];
    const top = [[ox, oy], [ox + d, oy - d * 0.56], [ox + w + d, oy - d * 0.56], [ox + w, oy]];
    const side = [[ox + w, oy], [ox + w + d, oy - d * 0.56], [ox + w + d, oy + h - d * 0.56], [ox + w, oy + h]];

    // Top browned golden crust
    fillPoly(top, 1.9, (x, y) => {
      const u = (x - ox) / (w + d);
      const grain = hash(x >> 1, y >> 1) > 0.85 ? 0.14 : 0;
      return tone(clamp(0.06 + u * 0.12 + grain, 0, 0.34), x, y);
    });
    // Right side face (warmer medium hatched shadow)
    fillPoly(side, 1.9, (x, y) => {
      const v = (y - (oy - d * 0.56)) / h;
      const hatch = ((x + y) % 5 === 0) ? 0.15 : 0;
      return tone(clamp(0.28 + v * 0.24 + hatch, 0.22, 0.68), x, y);
    });
    // Front cut face (bright egg interior with rolled spiral layers)
    fillPoly(front, 1.9, (x, y) => {
      const v = (y - oy) / h;
      let dark = 0.08 + v * 0.12;
      // Subtle browned edge crust near top & bottom
      if (y - oy < 3.5 || oy + h - y < 3.5) dark += 0.22;
      return tone(clamp(dark, 0, 0.45), x, y);
    });

    // Crisp iconic rectangular rolled spiral line on front cut face
    const inset = 6;
    const xL = ox + inset, xR = ox + w - inset;
    const yT = oy + inset + 1, yB = oy + h - inset;
    line(xL, yB - 2, xL, yT, 0.9, 1);
    line(xL, yT, xR, yT, 0.9, 1);
    line(xR, yT, xR, yB - 3, 0.9, 1);
    line(xR, yB - 3, xL + 6, yB - 3, 0.9, 1);
    line(xL + 6, yB - 3, xL + 6, yT + 7, 0.8, 1);
    line(xL + 6, yT + 7, xR - 7, yT + 7, 0.8, 1);
    line(xR - 7, yT + 7, xR - 7, yB - 10, 0.7, 1);

    // Bright bevel highlight across upper edge of front cut
    line(ox + 2, oy + 2, ox + w - 2, oy + 2, 0.8, 2);
  }

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // 1. Cast shadow under rectangular serving plate
    for (let y = 123; y <= 139; y++) {
      for (let x = 16; x <= 140; x++) {
        if (y >= 126 && x >= 19 + (y - 126) * 0.5 && x <= 137 - (y - 126) * 0.5) {
          if (bayer(x, y) < 0.62) put(x, y, 1);
        }
      }
    }

    // 2. Rectangular Japanese ceramic plate (angled slightly)
    const pOuter = [[15, 96], [34, 78], [140, 78], [140, 114], [122, 130], [15, 130]];
    fillPoly(pOuter, 2.3, (x, y) => {
      if (y > 113) {
        const edge = ((x + y) % 5 === 0) ? 0.16 : 0;
        return tone(clamp(0.32 + (y - 113) * 0.02 + edge, 0.25, 0.68), x, y);
      }
      return tone(clamp(0.05 + (x - 80) * 0.001, 0, 0.18), x, y);
    });
    // Crisp plate rim bevel line
    line(21, 98, 37, 83, 0.9, 1);
    line(37, 83, 134, 83, 0.9, 1);
    line(21, 114, 120, 114, 1.0, 1);
    line(120, 114, 136, 98, 1.0, 1);
    line(21, 120, 120, 120, 0.9, 2);

    // 3. Soft contact shadow beneath the three tamagoyaki blocks
    for (let y = 104; y <= 115; y++) {
      for (let x = 28; x <= 104; x++) {
        if (bayer(x, y) < 0.44) put(x, y, 1);
      }
    }

    // 4. Three overlapping golden tamagoyaki blocks (back-to-front)
    drawSlice(66, 61, 29, 41, 19);
    drawSlice(46, 68, 29, 41, 19);
    drawSlice(26, 76, 29, 41, 19);

    // 5. Fluffy snowy mound of grated daikon radish (daikon oroshi) front right
    for (let y = 84; y <= 115; y++) {
      for (let x = 96; x <= 130; x++) {
        const d1 = Math.hypot((x - 113) / 14.5, (y - 102) / 11.0);
        const d2 = Math.hypot((x - 113) / 9.5, (y - 95) / 8.5);
        const puff = (hash(x >> 1, y >> 1) - 0.5) * 0.16;
        if (Math.min(d1, d2) + puff <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.0, (x, y) => {
      const speck = hash(x, y);
      const ny = (y - 99) / 12;
      let d = 0.04 + clamp(ny * 0.25, 0, 0.30);
      if (speck > 0.86) d += 0.24;
      // Soy sauce gentle glaze cap near top-center (soft organic dimple)
      if (Math.hypot((x - 113) / 5.5, (y - 91) / 3.0) <= 1.0) return tone(0.76, x, y);
      return tone(clamp(d, 0, 0.48), x, y);
    });
    // Tiny soy puddle around base of daikon
    disc(104, 111, 2.5, 1);
    put(103, 110, 2);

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
      const x = cx + Math.sin(s * Math.PI * 2.8 - phase * Math.PI * 2 + sway) * 4.5;
      const r = a < 0.2 ? 1.4 + a * 7.5 : a < 0.65 ? 2.8 - (a - 0.2) * 1.3 : 2.1 - (a - 0.65) * 3.8;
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

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const p = f / 48;
    grid.set(baseGrid);

    // Rising gentle steam from warm fresh-rolled egg
    drawSteam(46, 62, 32, p, 0.2);
    drawSteam(68, 54, 34, (p + 0.35) % 1, 2.2);
    drawSteam(92, 50, 32, (p + 0.7) % 1, 4.1);

    // Soft gleam sparkles kept cleanly outside egg blocks at frame 0
    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(28, 62, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 20) % 48;
    if (t2 < 10) drawSparkle(122, 56, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));
    const t3 = (f + 32) % 48;
    if (t3 < 9) drawSparkle(130, 82, Math.round(3 * Math.sin(t3 / 9 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tamagoyaki_sweet_mono;
},
function(){
const food_shio_ramen_mono = (() => {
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

  function drawChashu(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(1.7, (x, y) => {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      // Outer browned pork rim + meat swirl
      if (d > 0.78) return tone(0.76, x, y);
      const swirl = Math.sin(d * 7.5 + (x - cx) * 0.14);
      if (swirl > 0.45) return tone(0.14, x, y);
      return tone(clamp(0.42 + (y - cy) * 0.02, 0.28, 0.68), x, y);
    });
  }

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // Ground shadow
    for (let y = 131; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const d = Math.hypot((x - 78) / 32, (y - 136) / 4.5);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // Bowl foot (kodai)
    for (let y = 123; y <= 135; y++) {
      for (let x = 52; x <= 104; x++) {
        if (Math.abs(x - 78) <= 23.5 - (y - 123) * 0.1) mask[y * S + x] = 1;
      }
    }
    commitMask(2.2, (x, y) => tone(clamp(0.24 + (x - 62) * 0.012 + (y > 130 ? 0.2 : 0), 0.12, 0.8), x, y));

    // White porcelain ramen bowl with diagonal blue stripe band
    for (let y = 68; y <= 126; y++) {
      const t = (y - 68) / 58;
      const halfW = 58 * Math.sqrt(Math.max(0.08, 1 - Math.pow(t, 1.85) * 0.83));
      for (let x = 18; x <= 138; x++) {
        if (Math.abs(x - 78) <= halfW) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const t = (y - 68) / 58;
      const halfW = 58 * Math.sqrt(Math.max(0.08, 1 - Math.pow(t, 1.85) * 0.83));
      const u = (x - 78) / (halfW || 1);
      const curveY = y - Math.sqrt(Math.max(0, 1 - u * u)) * 12;
      // Classic diagonal-hatched Chinese porcelain rim band
      if (curveY >= 78 && curveY <= 89) {
        const stripe = ((Math.floor((x + y * 0.5) / 5) % 2) === 0);
        if (stripe) return tone(0.76, x, y);
        return tone(0.16, x, y);
      }
      if (Math.abs(curveY - 77) < 1.1 || Math.abs(curveY - 90) < 1.1) return 1;
      if (Math.abs(curveY - 96) < 1.0) return tone(0.65, x, y);
      if (curveY > 113 && curveY < 117) return 1;
      // Clean snowy porcelain shading + left glossy reflection
      let d = clamp((u + 0.3) * 0.34, 0, 0.52);
      if (u < -0.58 && u > -0.78) return 2;
      if (y > 108) d += (y - 108) * 0.018;
      return tone(clamp(d, 0, 0.72), x, y);
    });

    // Rim oval opening
    for (let y = 45; y <= 94; y++) {
      for (let x = 19; x <= 137; x++) {
        if (Math.hypot((x - 78) / 58, (y - 70) / 23) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      const inner = Math.hypot((x - 78) / 52, (y - 70) / 18.5);
      if (inner <= 1.0) return 2;
      return tone(y > 70 ? 0.25 : 0.12, x, y);
    });

    // Inner dark bowl lip contour
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      put(Math.round(78 + Math.cos(a) * 52), Math.round(70 + Math.sin(a) * 18.5), 1);
    }

    // Airy golden-clear shio broth + peeking curly noodles
    for (let y = 52; y <= 88; y++) {
      for (let x = 27; x <= 129; x++) {
        const d = Math.hypot((x - 78) / 51, (y - 70) / 17.5);
        if (d <= 1.0) {
          let dark = 0.10;
          if (y < 59) dark += (59 - y) * 0.032;
          if (d > 0.86) dark += 0.16;
          put(x, y, tone(clamp(dark, 0, 0.50), x, y));
        }
      }
    }

    // Wavy golden ramen noodle strands tucked along front half
    for (let k = 0; k < 5; k++) {
      const baseY = 74 + k * 2.6;
      for (let x = 35; x <= 90; x++) {
        const ny = baseY + Math.sin((x + k * 9) * 0.36) * 2.2;
        if (Math.hypot((x - 78) / 48, (ny - 70) / 16) < 0.96) {
          put(x, Math.round(ny) + 1, 1);
          put(x, Math.round(ny), 2);
        }
      }
    }

    // Menma (seasoned bamboo shoots) back-right
    for (let i = 0; i < 3; i++) {
      const bx = 86 + i * 7, by = 59 + (i % 2) * 2;
      line(bx - 6, by + 3, bx + 9, by - 2, 2.3, 1);
      line(bx - 5, by + 3, bx + 8, by - 2, 1.3, bayer(bx, by) < 0.5 ? 2 : 1);
    }

    // Two overlapping plump chashu pork slices on left
    drawChashu(55, 62, 14, 9);
    drawChashu(47, 67, 13, 8.5);

    // Half ajitama (soft-boiled egg) bottom-right
    for (let y = 60; y <= 84; y++) {
      for (let x = 88; x <= 118; x++) {
        if (Math.hypot((x - 103) / 11.5, (y - 72) / 9.2) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(1.7, (x, y) => {
      const yk = Math.hypot((x - 103) / 6.2, (y - 72) / 5.0);
      if (yk <= 1.0) return tone(clamp(0.28 + (y - 68) * 0.03, 0.20, 0.52), x, y);
      return 2;
    });
    disc(101, 70, 1.6, 2);

    // Narutomaki fishcake slice with crisp ink spiral
    for (let y = 66; y <= 86; y++) {
      for (let x = 70; x <= 93; x++) {
        const a = Math.atan2(y - 76, x - 81.5);
        const frill = 1.0 + Math.sin(a * 10) * 0.08;
        if (Math.hypot((x - 81.5) / 8.8, (y - 76) / 6.8) <= frill) mask[y * S + x] = 1;
      }
    }
    commitMask(1.5, (x, y) => 2);
    for (let t = 0; t < 2.2; t += 0.08) {
      const r = t * 2.2;
      put(Math.round(81.5 + Math.cos(t * 4.5) * r), Math.round(76 + Math.sin(t * 4.5) * r * 0.78), 1);
    }

    // Bright chopped green scallions cluster
    const negi = [[68, 69], [73, 66], [79, 68], [72, 72], [77, 63], [83, 65], [64, 72], [85, 70]];
    for (const [nx, ny] of negi) {
      disc(nx, ny, 3.0, 1);
      disc(nx, ny, 1.7, 2);
      put(nx, ny, 1);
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

    // Subtle broth oil droplet glint pulse
    const ox = Math.round(Math.sin(p * Math.PI * 2) * 2);
    disc(46 + ox, 79, 1.5, 2);
    disc(60 - ox, 81, 1.1, 2);

    drawSteam(50, 46, 30, p, 0.0);
    drawSteam(78, 43, 31, (p + 0.34) % 1, 2.0);
    drawSteam(106, 46, 29, (p + 0.67) % 1, 4.0);

    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(128, 48, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(26, 52, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_shio_ramen_mono;
},
function(){
const food_miso_ramen_mono = (() => {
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

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // Shadow
    for (let y = 131; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const d = Math.hypot((x - 78) / 31, (y - 136) / 4.5);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // Thick dark wooden foot
    for (let y = 123; y <= 135; y++) {
      for (let x = 52; x <= 104; x++) {
        if (Math.abs(x - 78) <= 23.5 - (y - 123) * 0.12) mask[y * S + x] = 1;
      }
    }
    commitMask(2.2, (x, y) => tone(clamp(0.76 + (x - 78) * 0.008, 0.62, 0.94), x, y));

    // Rustic earthy wooden ramen bowl with lighter woodgrain mid band
    for (let y = 68; y <= 126; y++) {
      const t = (y - 68) / 58;
      const halfW = 58 * Math.sqrt(Math.max(0.08, 1 - Math.pow(t, 1.9) * 0.84));
      for (let x = 18; x <= 138; x++) {
        if (Math.abs(x - 78) <= halfW) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const t = (y - 68) / 58;
      const halfW = 58 * Math.sqrt(Math.max(0.08, 1 - Math.pow(t, 1.9) * 0.84));
      const u = (x - 78) / (halfW || 1);
      const curveY = y - Math.sqrt(Math.max(0, 1 - u * u)) * 12;
      const grain = Math.sin(curveY * 0.9 + Math.sin(x * 0.08) * 2.0) * 0.07;
      // Distinct lighter carved wood accent band
      if (curveY >= 86 && curveY <= 97) {
        return tone(clamp(0.30 + clamp(u * 0.28, 0, 0.28) + grain, 0.18, 0.66), x, y);
      }
      if (Math.abs(curveY - 85) < 1.1 || Math.abs(curveY - 98) < 1.1) return 1;
      let d = 0.62 + clamp((u + 0.15) * 0.26, 0, 0.28) + grain;
      if (u < -0.58 && u > -0.78 && curveY > 74 && curveY < 114) d -= 0.34;
      if (y > 106) d += (y - 106) * 0.015;
      return tone(clamp(d, 0.16, 0.94), x, y);
    });

    // Rim lip
    for (let y = 45; y <= 94; y++) {
      for (let x = 19; x <= 137; x++) {
        if (Math.hypot((x - 78) / 58, (y - 70) / 23) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      if (Math.hypot((x - 78) / 52, (y - 70) / 18.5) <= 1.0) return 2;
      return tone(y > 70 ? 0.56 : 0.38, x, y);
    });
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      put(Math.round(78 + Math.cos(a) * 52), Math.round(70 + Math.sin(a) * 18.5), 1);
    }

    // Rich hearty miso broth (balanced warm mid-tone so toppings pop)
    for (let y = 52; y <= 88; y++) {
      for (let x = 27; x <= 129; x++) {
        const d = Math.hypot((x - 78) / 51, (y - 70) / 17.5);
        if (d <= 1.0) {
          let dark = 0.44 + (hash(x >> 1, y >> 1) - 0.5) * 0.08;
          if (y < 59) dark += (59 - y) * 0.025;
          if (d > 0.85) dark += 0.16;
          put(x, y, tone(clamp(dark, 0.28, 0.80), x, y));
        }
      }
    }

    // Tangled thick yellow miso noodles peeking front-left
    for (let k = 0; k < 4; k++) {
      const by = 75 + k * 2.5;
      for (let x = 38; x <= 74; x++) {
        const ny = by + Math.sin((x + k * 11) * 0.4) * 2.0;
        if (Math.hypot((x - 78) / 48, (ny - 70) / 16) < 0.94) {
          put(x, Math.round(ny) + 1, 1);
          put(x, Math.round(ny), 2);
        }
      }
    }

    // Crisp moyashi bean sprout pile tucked back center
    const sprouts = [
      [66, 61, 78, 55], [72, 62, 85, 57], [78, 63, 91, 56],
      [69, 57, 81, 61], [76, 56, 89, 62], [82, 58, 95, 61]
    ];
    for (const [x0, y0, x1, y1] of sprouts) {
      line(x0, y0, x1, y1, 2.0, 1);
      line(x0, y0, x1, y1, 1.0, 2);
    }

    // Plump seared chashu pork slice on left
    for (let y = 51; y <= 74; y++) {
      for (let x = 38; x <= 70; x++) {
        if (Math.hypot((x - 53) / 13.5, (y - 62) / 9.2) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(1.7, (x, y) => {
      const d = Math.hypot((x - 53) / 13.5, (y - 62) / 9.2);
      if (d > 0.78) return tone(0.84, x, y);
      return Math.sin(d * 6.5) > 0.45 ? tone(0.18, x, y) : tone(0.50, x, y);
    });

    // Melting golden square butter pat right in the center
    const bPts = [[66, 66], [83, 63], [88, 70], [71, 73]];
    for (let y = 62; y <= 78; y++) {
      for (let x = 64; x <= 90; x++) {
        if (y >= 64 && y <= 74 && x >= 67 && x <= 86) {
          const sx = x - (y - 64) * 0.15;
          if (sx >= 67 && sx <= 83) mask[y * S + x] = 1;
        }
      }
    }
    commitMask(1.7, (x, y) => {
      if (y > 70) return tone(0.18, x, y);
      return 2;
    });
    // Crisp bevel crease on butter cube
    line(68, 70, 82, 70, 0.7, 1);
    line(82, 70, 85, 65, 0.7, 1);
    // Avoid unused warning for bPts
    put(bPts[0][0], bPts[0][1], 1);

    // Abundant sweet corn kernels scattered on the right half
    const corns = [
      [94, 65], [101, 64], [108, 67], [98, 70], [105, 72], [112, 71],
      [91, 72], [96, 76], [103, 77], [110, 76], [88, 78], [94, 80]
    ];
    for (const [cx, cy] of corns) {
      disc(cx, cy, 3.3, 1);
      disc(cx, cy, 2.1, 2);
      put(cx + 1, cy + 1, 1);
    }

    // Tiny chopped green onion accents tucked beside butter
    for (const [nx, ny] of [[68, 75], [75, 77], [84, 75]]) {
      disc(nx, ny, 2.2, 1);
      disc(nx, ny, 1.0, 2);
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
      const x = cx + Math.sin(s * Math.PI * 2.9 - phase * Math.PI * 2 + sway) * 5.0;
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

    // Subtle melted butter oil halo pulse around the pat
    const pulse = Math.sin(p * Math.PI * 2);
    if (pulse > 0.1) {
      disc(65, 72, 1.8, 2);
      disc(87, 72, 1.4, 2);
    }

    drawSteam(50, 46, 30, p, 0.3);
    drawSteam(78, 43, 31, (p + 0.33) % 1, 2.3);
    drawSteam(106, 46, 29, (p + 0.67) % 1, 4.3);

    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(128, 48, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(26, 54, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_miso_ramen_mono;
},
function(){
const food_tonkotsu_ramen_mono = (() => {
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

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // Shadow
    for (let y = 131; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const d = Math.hypot((x - 78) / 31, (y - 136) / 4.5);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // Footed ring
    for (let y = 123; y <= 135; y++) {
      for (let x = 52; x <= 104; x++) {
        if (Math.abs(x - 78) <= 23.5 - (y - 123) * 0.1) mask[y * S + x] = 1;
      }
    }
    commitMask(2.2, (x, y) => tone(clamp(0.55 + (x - 72) * 0.015, 0.36, 0.90), x, y));

    // Glossy red lacquered ramen bowl (bold rich woodcut cross-hatched mid-dark tone with shiny rim lines)
    for (let y = 68; y <= 126; y++) {
      const t = (y - 68) / 58;
      const halfW = 58 * Math.sqrt(Math.max(0.08, 1 - Math.pow(t, 1.88) * 0.84));
      for (let x = 18; x <= 138; x++) {
        if (Math.abs(x - 78) <= halfW) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const t = (y - 68) / 58;
      const halfW = 58 * Math.sqrt(Math.max(0.08, 1 - Math.pow(t, 1.88) * 0.84));
      const u = (x - 78) / (halfW || 1);
      const curveY = y - Math.sqrt(Math.max(0, 1 - u * u)) * 12;
      if (Math.abs(curveY - 82) < 1.2 || Math.abs(curveY - 87) < 1.2 || Math.abs(curveY - 107) < 1.1) return 2;
      // Sleek bright left specular lacquer streak
      if (u > -0.76 && u < -0.58 && curveY > 75 && curveY < 112) return 2;
      // Classic rich lacquer tone (darker right side, cross-hatch mid-tone)
      const h = ((x - y) % 6 === 0) ? 0.12 : 0;
      return tone(clamp(0.44 + (u + 0.35) * 0.38 + h + (y > 110 ? 0.18 : 0), 0.25, 0.92), x, y);
    });

    // Rim oval
    for (let y = 45; y <= 94; y++) {
      for (let x = 19; x <= 137; x++) {
        if (Math.hypot((x - 78) / 58, (y - 70) / 23) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      if (Math.hypot((x - 78) / 52, (y - 70) / 18.5) <= 1.0) return 2;
      return tone(y > 70 ? 0.50 : 0.30, x, y);
    });
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      put(Math.round(78 + Math.cos(a) * 52), Math.round(70 + Math.sin(a) * 18.5), 1);
    }

    // Creamy snowy-white tonkotsu broth with delicate subtle oil sheen halos
    for (let y = 52; y <= 88; y++) {
      for (let x = 27; x <= 129; x++) {
        const d = Math.hypot((x - 78) / 51, (y - 70) / 17.5);
        if (d <= 1.0) {
          let dark = 0.03;
          if (y < 57) dark += (57 - y) * 0.024;
          if (d > 0.88) dark += 0.12;
          put(x, y, tone(clamp(dark, 0, 0.32), x, y));
        }
      }
    }

    // Straight slender hosomen noodles peeking softly on bottom-left
    for (let k = 0; k < 4; k++) {
      const sy = 76 + k * 2.2;
      line(38, sy, 68, sy + 1, 0.7, 1);
      line(38, sy - 1, 68, sy, 0.7, 2);
    }

    // Two rich overlapping chashu slices upper-left
    for (const [cx, cy] of [[56, 61], [47, 66]]) {
      for (let y = cy - 10; y <= cy + 10; y++) {
        for (let x = cx - 14; x <= cx + 14; x++) {
          if (Math.hypot((x - cx) / 12.5, (y - cy) / 8.5) <= 1.0) mask[y * S + x] = 1;
        }
      }
      commitMask(1.7, (x, y) => {
        const d = Math.hypot((x - cx) / 12.5, (y - cy) / 8.5);
        if (d > 0.78) return tone(0.76, x, y);
        return Math.sin(d * 7.0) > 0.4 ? tone(0.14, x, y) : tone(0.45, x, y);
      });
    }

    // Dark crinkled kikurage (wood-ear mushrooms) cluster upper-right
    for (let y = 52; y <= 69; y++) {
      for (let x = 80; x <= 114; x++) {
        const d = Math.hypot((x - 97) / 14.5, (y - 61) / 7.2);
        const crinkle = (hash(x >> 1, y >> 1) - 0.5) * 0.25 + Math.sin(x * 0.7) * 0.08;
        if (d + crinkle <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(1.6, (x, y) => {
      if ((x + y * 2) % 6 === 0 && hash(x, y) > 0.45) return 2;
      return 1;
    });

    // Bright bold stippled mound of beni-shoga (red pickled ginger) lower-right
    const ginger = [
      [88, 72, 99, 68], [91, 74, 105, 71], [94, 77, 107, 73],
      [98, 70, 108, 76], [85, 76, 98, 79], [95, 79, 106, 77]
    ];
    for (const [x0, y0, x1, y1] of ginger) {
      line(x0, y0, x1, y1, 2.0, 1);
      line(x0, y0, x1, y1, 0.9, bayer(x0, y0) < 0.45 ? 1 : 2);
    }

    // Crisp green scallion rings right at center
    for (const [nx, ny] of [[68, 69], [73, 66], [77, 71], [72, 74], [81, 68], [76, 62]]) {
      disc(nx, ny, 3.0, 1);
      disc(nx, ny, 1.7, 2);
      put(nx, ny, 1);
    }

    // Tiny creamy broth oil droplets floating left-front
    for (const [dx, dy, r] of [[42, 76, 2.0], [58, 80, 1.6], [76, 82, 2.2]]) {
      disc(dx, dy, r, 1);
      disc(dx, dy, r - 0.9, 2);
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

    const sway = Math.round(Math.sin(p * Math.PI * 2) * 1.5);
    disc(46 + sway, 78, 1.4, 1);
    disc(46 + sway, 78, 0.7, 2);

    drawSteam(50, 46, 30, p, 0.4);
    drawSteam(78, 43, 31, (p + 0.34) % 1, 2.4);
    drawSteam(106, 46, 29, (p + 0.67) % 1, 4.4);

    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(128, 48, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(26, 54, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tonkotsu_ramen_mono;
},
function(){
const food_kitsune_udon_mono = (() => {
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

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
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

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // Ground shadow
    for (let y = 131; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const d = Math.hypot((x - 78) / 31, (y - 136) / 4.5);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // Footed ring
    for (let y = 123; y <= 135; y++) {
      for (let x = 52; x <= 104; x++) {
        if (Math.abs(x - 78) <= 23.5 - (y - 123) * 0.1) mask[y * S + x] = 1;
      }
    }
    commitMask(2.2, (x, y) => tone(clamp(0.45 + (x - 72) * 0.012, 0.28, 0.85), x, y));

    // Classic Japanese udon donburi with crisp white diamond lattice band around rim
    for (let y = 68; y <= 126; y++) {
      const t = (y - 68) / 58;
      const halfW = 58 * Math.sqrt(Math.max(0.08, 1 - Math.pow(t, 1.88) * 0.84));
      for (let x = 18; x <= 138; x++) {
        if (Math.abs(x - 78) <= halfW) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const t = (y - 68) / 58;
      const halfW = 58 * Math.sqrt(Math.max(0.08, 1 - Math.pow(t, 1.88) * 0.84));
      const u = (x - 78) / (halfW || 1);
      const curveY = y - Math.sqrt(Math.max(0, 1 - u * u)) * 12;
      // Iconic white diamond/lattice band wrapping upper rim
      if (curveY >= 78 && curveY <= 92) {
        const d1 = ((x + Math.round(curveY)) % 10 + 10) % 10;
        const d2 = ((x - Math.round(curveY)) % 10 + 10) % 10;
        if (d1 < 2 || d2 < 2) return 2;
        return 1;
      }
      if (Math.abs(curveY - 77) < 1.2 || Math.abs(curveY - 93) < 1.2) return 2;
      // Deep indigo lower belly with curved light shading on left
      if (u > -0.78 && u < -0.58 && curveY > 96 && curveY < 116) return 2;
      return tone(clamp(0.42 + (u + 0.35) * 0.32 + (y > 108 ? 0.16 : 0), 0.22, 0.86), x, y);
    });

    // Rim oval
    for (let y = 45; y <= 94; y++) {
      for (let x = 19; x <= 137; x++) {
        if (Math.hypot((x - 78) / 58, (y - 70) / 23) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      if (Math.hypot((x - 78) / 52, (y - 70) / 18.5) <= 1.0) return 2;
      return tone(y > 70 ? 0.45 : 0.24, x, y);
    });
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      put(Math.round(78 + Math.cos(a) * 52), Math.round(70 + Math.sin(a) * 18.5), 1);
    }

    // Clear light dashi broth
    for (let y = 52; y <= 88; y++) {
      for (let x = 27; x <= 129; x++) {
        const d = Math.hypot((x - 78) / 51, (y - 70) / 17.5);
        if (d <= 1.0) {
          let dark = 0.14;
          if (y < 59) dark += (59 - y) * 0.03;
          if (d > 0.86) dark += 0.18;
          put(x, y, tone(clamp(dark, 0, 0.54), x, y));
        }
      }
    }

    // Thick plump snowy-white udon ribbons curling inside bowl
    const udonPaths = [
      [34, 72, 62, 79, 88, 76],
      [42, 78, 74, 83, 108, 78],
      [58, 60, 82, 57, 114, 62],
      [48, 82, 76, 85, 98, 82]
    ];
    for (const p of udonPaths) {
      line(p[0], p[1], p[2], p[3], 3.0, 1);
      line(p[2], p[3], p[4], p[5], 3.0, 1);
    }
    for (const p of udonPaths) {
      line(p[0], p[1], p[2], p[3], 1.7, 2);
      line(p[2], p[3], p[4], p[5], 1.7, 2);
    }

    // Hero topping: huge simmered triangular aburaage (fried tofu pocket)
    const tofu = [[36, 73], [59, 49], [86, 62], [62, 81]];
    for (let y = 46; y <= 84; y++) {
      for (let x = 33; x <= 89; x++) {
        if (inPoly(x, y, tofu)) mask[y * S + x] = 1;
      }
    }
    commitMask(2.0, (x, y) => {
      // Spongy fried golden tofu texture (clustered organic stipples)
      const pore = hash(Math.floor(x / 3), Math.floor(y / 3));
      const lit = clamp(0.68 - (y - 50) * 0.015, 0.15, 0.85);
      let d = 0.72 - lit * 0.42;
      if (pore > 0.76) d += 0.28;
      else if (pore < 0.20) d -= 0.22;
      if (y > 71) d += 0.18;
      return tone(clamp(d, 0.12, 0.90), x, y);
    });
    // Glossy edge glint along top-left fold of aburaage
    line(42, 69, 58, 53, 0.8, 2);

    // Striped pink-and-white kamaboko slice (right side)
    for (let y = 62; y <= 80; y++) {
      for (let x = 81; x <= 112; x++) {
        const dx = (x - 96) / 13.5;
        const dy = (y - 76) / 11.5;
        if (dy <= 0 && dx * dx + dy * dy <= 1.0 && y <= 76) mask[y * S + x] = 1;
      }
    }
    commitMask(1.7, (x, y) => {
      const r = Math.hypot((x - 96) / 13.5, (y - 76) / 11.5);
      if (r > 0.72 && y < 74) return tone(0.45, x, y);
      return 2;
    });
    line(84, 75, 108, 75, 0.8, 1);

    // Chopped green scallions tucked right of tofu
    for (const [nx, ny] of [[86, 61], [92, 58], [97, 62], [89, 65], [103, 60]]) {
      disc(nx, ny, 2.8, 1);
      disc(nx, ny, 1.5, 2);
      put(nx, ny, 1);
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

    const sway = Math.round(Math.sin(p * Math.PI * 2) * 1.6);
    disc(107 + sway, 72, 1.3, 2);

    drawSteam(50, 44, 29, p, 0.2);
    drawSteam(78, 42, 30, (p + 0.34) % 1, 2.2);
    drawSteam(106, 46, 28, (p + 0.67) % 1, 4.2);

    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(128, 48, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(26, 52, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_kitsune_udon_mono;
},
function(){
const food_tempura_soba_mono = (() => {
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

  const baseGrid = new Uint8Array(N);

  function buildBase() {
    grid.fill(0);

    // Shadow
    for (let y = 131; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const d = Math.hypot((x - 78) / 31, (y - 136) / 4.5);
        if (d <= 1.0 && bayer(x, y) < (1 - d) * 0.72) put(x, y, 1);
      }
    }

    // Footed lacquer ring
    for (let y = 123; y <= 135; y++) {
      for (let x = 52; x <= 104; x++) {
        if (Math.abs(x - 78) <= 23.5 - (y - 123) * 0.1) mask[y * S + x] = 1;
      }
    }
    commitMask(2.2, (x, y) => tone(clamp(0.84 + (x - 78) * 0.008, 0.72, 0.96), x, y));

    // Sleek black lacquer soba bowl with bright crisp rim & twin thin horizontal bands
    for (let y = 68; y <= 126; y++) {
      const t = (y - 68) / 58;
      const halfW = 58 * Math.sqrt(Math.max(0.08, 1 - Math.pow(t, 1.9) * 0.84));
      for (let x = 18; x <= 138; x++) {
        if (Math.abs(x - 78) <= halfW) mask[y * S + x] = 1;
      }
    }
    commitMask(2.4, (x, y) => {
      const t = (y - 68) / 58;
      const halfW = 58 * Math.sqrt(Math.max(0.08, 1 - Math.pow(t, 1.9) * 0.84));
      const u = (x - 78) / (halfW || 1);
      const curveY = y - Math.sqrt(Math.max(0, 1 - u * u)) * 12;
      // Twin crisp lacquer vermilion accent rings rendered bright
      if (Math.abs(curveY - 82) < 1.1 || Math.abs(curveY - 102) < 1.2) return 2;
      // Glossy specular sheen band on curved black lacquer left flank
      if (u > -0.78 && u < -0.60 && curveY > 74 && curveY < 116) return bayer(x, y) > 0.25 ? 2 : 1;
      return tone(clamp(0.88 + (u * 0.12), 0.78, 0.98), x, y);
    });

    // Rim lip (bright contrasting white lacquer edge)
    for (let y = 45; y <= 94; y++) {
      for (let x = 19; x <= 137; x++) {
        if (Math.hypot((x - 78) / 58, (y - 70) / 23) <= 1.0) mask[y * S + x] = 1;
      }
    }
    commitMask(2.3, (x, y) => {
      if (Math.hypot((x - 78) / 52, (y - 70) / 18.5) <= 1.0) return 2;
      return tone(y > 70 ? 0.20 : 0.08, x, y);
    });
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      put(Math.round(78 + Math.cos(a) * 52), Math.round(70 + Math.sin(a) * 18.5), 1);
    }

    // Dark rich soba tsuyu broth
    for (let y = 52; y <= 88; y++) {
      for (let x = 27; x <= 129; x++) {
        const d = Math.hypot((x - 78) / 51, (y - 70) / 17.5);
        if (d <= 1.0) {
          let dark = 0.76 + (hash(x >> 1, y >> 1) - 0.5) * 0.08;
          if (y < 59) dark += 0.10;
          put(x, y, tone(clamp(dark, 0.62, 0.95), x, y));
        }
      }
    }

    // Straight slender buckwheat soba noodles curving beneath tempura
    for (let k = 0; k < 5; k++) {
      const ny = 73 + k * 2.5;
      line(34, ny, 108, ny + Math.sin(k) * 1.5, 1.0, tone(0.46, 50, ny));
      line(34, ny - 0.8, 108, ny - 0.8 + Math.sin(k) * 1.5, 0.6, 2);
    }

    // Scallion tuft + yuzu sliver tucked on left edge
    for (const [nx, ny] of [[42, 70], [47, 73], [52, 70], [46, 66]]) {
      disc(nx, ny, 2.7, 1);
      disc(nx, ny, 1.4, 2);
      put(nx, ny, 1);
    }
    // Delicate yuzu peel ribbon
    line(40, 62, 48, 59, 1.8, 1);
    line(40, 62, 48, 59, 0.8, 2);

    // Hero topping: dramatic big crispy shrimp tempura stretching across the bowl!
    // Tail fan sticking jauntily over right rim
    const tailPts = [[113, 57], [130, 48], [135, 58], [126, 67]];
    for (let y = 46; y <= 70; y++) {
      for (let x = 110; x <= 138; x++) {
        const dx = x - 114, dy = y - 59;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        if (dist >= 2 && dist <= 22 && ang > -0.68 && ang < 0.35) {
          mask[y * S + x] = 1;
        }
      }
    }
    commitMask(1.9, (x, y) => (((x + y * 2) % 4 === 0) ? 1 : 2));
    // Crisp tail fin rays
    line(115, 58, 132, 52, 0.7, 1);
    line(115, 59, 133, 58, 0.7, 1);
    line(115, 60, 129, 64, 0.7, 1);
    put(tailPts[0][0], tailPts[0][1], 1);

    // Bumpy golden knobby tempura batter body
    for (let y = 44; y <= 78; y++) {
      for (let x = 38; x <= 122; x++) {
        // Slanted elongated shrimp profile
        const t = clamp((x - 45) / 72, 0, 1);
        const spineY = 66 - t * 9 - Math.sin(t * Math.PI) * 5;
        const halfH = 10.5 * (0.72 + 0.45 * Math.sin(t * Math.PI * 0.9)) + Math.sin(x * 0.7) * 1.4 + (hash(x >> 1, y >> 1) - 0.5) * 2.8;
        if (x >= 42 && x <= 118 && Math.abs(y - spineY) <= halfH) {
          mask[y * S + x] = 1;
        }
      }
    }
    commitMask(2.1, (x, y) => {
      const t = clamp((x - 45) / 72, 0, 1);
      const spineY = 66 - t * 9 - Math.sin(t * Math.PI) * 5;
      const ny = (y - spineY) / 11;
      // Ultra crispy airy tempura batter (knobby bright crests, crisp fried crevices)
      const puff = hash(Math.floor(x / 3), Math.floor(y / 3));
      let d = 0.24 + clamp(ny * 0.38, 0, 0.42);
      if (puff > 0.72) d -= 0.24;
      else if (puff < 0.22) d += 0.28;
      if (y > spineY + 4) d += 0.20;
      return tone(clamp(d, 0.04, 0.88), x, y);
    });

    // Scattered tiny crispy tenkasu batter flakes floating on broth
    for (const [fx, fy] of [[72, 76], [85, 79], [95, 74], [60, 79]]) {
      disc(fx, fy, 1.9, 1);
      disc(fx, fy, 0.9, 2);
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

    // Subtle broth shimmer ripple
    const shimmer = Math.round(Math.sin(p * Math.PI * 2) * 2);
    line(62 + shimmer, 81, 70 + shimmer, 81, 0.7, 2);

    drawSteam(48, 46, 30, p, 0.1);
    drawSteam(76, 43, 31, (p + 0.34) % 1, 2.1);
    drawSteam(104, 44, 30, (p + 0.67) % 1, 4.1);

    const t1 = (f + 40) % 48;
    if (t1 < 10) drawSparkle(26, 50, Math.round(4 * Math.sin(t1 / 10 * Math.PI)));
    const t2 = (f + 22) % 48;
    if (t2 < 10) drawSparkle(131, 44, Math.round(4 * Math.sin(t2 / 10 * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = grid[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tempura_soba_mono;
}
]);
