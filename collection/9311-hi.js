window.pixelBatch("9311-hi",[
function(){
const stat_notebook_spiral_hi = (() => {
  // リングノート 12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt) {
    const t = clamp(v + bayer(x, y) * amt, 0, 0.9999);
    return ramp[Math.floor(t * ramp.length)];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  const COVER = ["#14244e", "#1c3670", "#274c98", "#3568bf", "#4b84d8", "#6ca4ea", "#9cc7f7", "#cce4ff"].map(hex);
  const PAPER = ["#8a92aa", "#b6bece", "#dce1ec", "#eff2f8", "#fffefb"].map(hex);
  const LABEL = ["#7d8aa4", "#c8d0e0", "#f2f4fa", "#fffef8"].map(hex);
  const GOLD = ["#8a6018", "#c8942a", "#f0c850", "#fff0a0"].map(hex);
  const METAL = ["#263042", "#4b5a74", "#7c8fa8", "#b4c5d8", "#e2edf8", "#ffffff"].map(hex);
  const RULE = hex("#a4bee2");
  const OUT_D = hex("#0f1932"), OUT_M = hex("#1d2f58"), OUT_L = hex("#36508a");

  function bookcloth(x, y) {
    const w = (((x % 2) === 0) !== ((y % 2) === 0)) ? 0.022 : -0.022;
    return w + (vnoise(x * 0.25, y * 0.25) - 0.5) * 0.05;
  }

  // Build static back cover, stacked pages, spine cover, label, and metal rings
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const coverMask = new Uint8Array(N * N);

  // Back cover shadow thickness on right & bottom
  for (let y = 26; y <= 145; y++) {
    for (let x = 35; x <= 139; x++) {
      const inBack = (x >= 35 && x <= 138 && y >= 26 && y <= 144) &&
        !(x > 132 && y > 138 && Math.hypot(x - 132, y - 138) > 6.5) &&
        !(x > 132 && y < 32 && Math.hypot(x - 132, y - 32) > 6.5);
      if (!inBack) continue;
      base[y * N + x] = pick(COVER, 0.14 + (x < 130 ? 0.06 : 0), x, y, 0.04);
      occ[y * N + x] = 1;
    }
  }

  // Stacked cream-white page block visible at right & bottom edge
  for (let y = 24; y <= 141; y++) {
    for (let x = 36; x <= 135; x++) {
      const ok = !(x > 130 && y > 136 && Math.hypot(x - 130, y - 136) > 5.5) &&
        !(x > 130 && y < 29 && Math.hypot(x - 130, y - 29) > 5.5);
      if (!ok) continue;
      let l = 0.78 - (y - 128) * 0.025;
      if (x > 127) l = 0.62 + ((x % 2 === 0) ? 0.14 : -0.10);
      if (y > 132) l = 0.56 + ((y % 2 === 0) ? 0.16 : -0.10);
      base[y * N + x] = pick(PAPER, l, x, y, 0.05);
      occ[y * N + x] = 1;
    }
  }

  // Blue hardcover front board (cut top-right triangle cleanly for dynamic curl)
  const coverPoly = [[35, 19], [126, 19], [131, 24], [131, 129], [126, 134], [35, 134]];
  for (let y = 18; y <= 136; y++) {
    for (let x = 33; x <= 133; x++) {
      if (!inside(coverPoly, x + 0.5, y + 0.5)) continue;
      const nx = (x - 35) / 96;
      const ny = (y - 19) / 115;
      let l = 0.64 - nx * 0.24 - ny * 0.16;
      // Subtle molded vertical spine crease near left
      if (x >= 46 && x <= 49) l -= 0.18;
      else if (x === 50) l += 0.14;
      // Lit bevel along top & left rim
      if (y <= 21) l += 0.16;
      if (x <= 37) l += 0.08;
      if (y >= 131 || x >= 128) l -= 0.18;
      l += bookcloth(x, y);
      const i = y * N + x;
      base[i] = pick(COVER, l, x, y, 0.075);
      occ[i] = 1;
      coverMask[i] = 1;
    }
  }

  // Subtle decorative blind-debossed frame stripe on front cover
  for (let y = 26; y <= 127; y++) {
    for (let x = 55; x <= 122; x++) {
      if (y === 26 || y === 127 || x === 55 || x === 122) {
        if (x > 108 && y < 40) continue;
        base[y * N + x] = (x === 55 || y === 26) ? COVER[1] : COVER[4];
      }
    }
  }

  // Crisp blank ivory title label on upper-right cover (no text)
  for (let y = 41; y <= 63; y++) {
    for (let x = 66; x <= 116; x++) {
      const i = y * N + x;
      if (y === 41 || y === 63 || x === 66 || x === 116) {
        base[i] = LABEL[0];
      } else if (y === 56 || y === 57) {
        base[i] = GOLD[y === 56 ? 2 : 1];
      } else {
        const l = 0.88 - (y - 42) * 0.01 - (x - 66) * 0.002 + (hash(x, y) - 0.5) * 0.03;
        base[i] = pick(LABEL, l, x, y, 0.04);
      }
    }
  }
  // Label drop shadow
  for (let y = 43; y <= 65; y++) base[y * N + 117] = COVER[1];
  for (let x = 68; x <= 117; x++) base[64 * N + x] = COVER[1];

  // 10 Punched holes & brushed steel spiral wire coils down left spine
  for (let k = 0; k < 10; k++) {
    const cy = 26 + k * 11;
    // Punched hole inside blue cover
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy * 1.15) <= 2.9) {
          base[(cy + dy) * N + (41 + dx)] = OUT_D;
        }
      }
    }
    // Curved double-loop metallic spiral ring wrapping from x=21..41
    for (let a = 0; a <= 48; a++) {
      const t = a / 48;
      const rx = 20 + t * 22;
      const ry = cy - Math.sin(t * Math.PI) * 3.8 + (t - 0.5) * 2.0;
      for (let w = -2; w <= 2; w++) {
        const px = Math.round(rx), py = Math.round(ry + w);
        const l = 0.62 - Math.abs(w) * 0.24 + (w === -1 ? 0.25 : 0) + Math.sin(t * Math.PI) * 0.24;
        const i = py * N + px;
        base[i] = pick(METAL, l, px, py, 0.05);
        occ[i] = 1;
        coverMask[i] = 0;
      }
    }
  }

  // Selective outline around notebook
  const ol = [];
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        ol.push(i, (y > 110 || x > 120 || occ[i - N]) ? OUT_D : y < 32 ? OUT_L : OUT_M);
      }
    }
  }
  for (let k = 0; k < ol.length; k += 2) { base[ol[k]] = ol[k + 1]; occ[ol[k]] = 1; }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.set(base);

    // Subtle sheen gliding diagonally across blue hardcover
    const sheenPos = 24 + (f / FRAMES) * 180;
    for (let y = 20; y < 133; y++) {
      for (let x = 48; x < 130; x++) {
        const i = y * N + x;
        if (!coverMask[i]) continue;
        const d = Math.abs((x + y * 0.72) - sheenPos);
        if (d < 4.5 && base[i] !== LABEL[0] && base[i] !== LABEL[2] && base[i] !== LABEL[3]) {
          if (d < 1.8) out[i] = COVER[7];
          else out[i] = COVER[6];
        }
      }
    }

    // Animated curling top-right cover corner revealing crisp ruled paper underneath
    const curl = 8 + Math.round((Math.sin(ph) * 0.5 + 0.5) * 11);
    const xCut = 131 - curl;
    const yCut = 19 + curl;
    for (let y = 19; y <= yCut + 2; y++) {
      for (let x = xCut - 2; x <= 131; x++) {
        if (x + (19 - y) >= xCut && (x - xCut) + (y - yCut) > 0) {
          // Ruled white page exposed underneath
          const onRule = ((y - 23) % 7 === 0);
          out[y * N + x] = onRule ? RULE : PAPER[4];
        }
      }
    }
    // Folded-back corner flap triangle (warm gold-tinted inside cover!)
    const flapPoly = [[xCut, 19], [131, yCut], [xCut - 2, yCut + 2]];
    for (let y = 18; y <= yCut + 4; y++) {
      for (let x = xCut - 4; x <= 132; x++) {
        if (inside(flapPoly, x + 0.5, y + 0.5)) {
          const dDiag = Math.abs((x - xCut) - (y - 19));
          out[y * N + x] = dDiag < 1.5 ? GOLD[3] : pick(GOLD, 0.56 + (x - xCut) * 0.015, x, y, 0.05);
        } else if (x > xCut - 2 && y > 19 && Math.abs((x - xCut) + (y - yCut)) < 1.5) {
          out[y * N + x] = COVER[0];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_notebook_spiral_hi;
},
function(){
const stat_crayon_box_hi = (() => {
  // クレヨン箱 12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt) {
    const t = clamp(v + bayer(x, y) * amt, 0, 0.9999);
    return ramp[Math.floor(t * ramp.length)];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  const BOX_Y = ["#6e4210", "#a66418", "#d68e1e", "#f2b82a", "#ffd44c", "#ffe884"].map(hex);
  const BOX_IN = ["#3b240c", "#583612", "#784c18"].map(hex);
  const STRIPE = ["#821e1a", "#c43426", "#eb583c", "#ff8462"].map(hex);
  const BAND_INK = hex("#1b1926");
  const OUT_D = hex("#2c180a"), OUT_M = hex("#4c2c12"), OUT_L = hex("#7a4a1e");

  const CRAYONS = [
    ["#58121e", "#9a1d28", "#d63038", "#f25852", "#ff9e8e"].map(hex), // red
    ["#64220a", "#a84414", "#de6c1c", "#f59632", "#ffcb7c"].map(hex), // orange
    ["#6e4a0c", "#b07c14", "#e4b224", "#fbd84c", "#fff3a0"].map(hex), // yellow
    ["#123c22", "#1c6c38", "#2fa04c", "#58c66c", "#a4e8a4"].map(hex), // green
    ["#102658", "#1a4696", "#2a6ed0", "#549ef0", "#9cd0ff"].map(hex), // blue
    ["#2e1650", "#522888", "#7c42bc", "#a66cde", "#d4aef5"].map(hex)  // purple
  ];

  function cardboard(x, y) {
    return (vnoise(x * 0.35, y * 0.35) - 0.5) * 0.065 + (hash(x, y) - 0.5) * 0.04;
  }

  function drawCrayon(cx, topY, ramp) {
    const botY = 122;
    const hw = 9.0;
    const tipH = 21;
    for (let y = Math.round(topY); y <= botY; y++) {
      const dy = y - topY;
      let w = hw;
      let isTip = false;
      if (dy < tipH) {
        isTip = true;
        w = 1.8 + (dy / tipH) * (hw - 1.8);
      }
      for (let x = Math.floor(cx - w - 1); x <= Math.ceil(cx + w + 1); x++) {
        if (x < 4 || x >= N - 4 || y < 4 || y >= N - 4) continue;
        const u = (x - cx) / w;
        if (Math.abs(u) > 1.0) {
          if (Math.abs(u) <= 1.13) out[y * N + x] = ramp[0];
          continue;
        }
        // Cylindrical wax shading + crisp specular stripe on left-center
        let l = 0.62 - u * 0.28 - Math.abs(u) * 0.14;
        if (u > -0.52 && u < -0.18) l += 0.22;
        if (isTip) {
          // Slightly sharper conical facet sheen
          l += 0.08 + (hash(x, y) - 0.5) * 0.04;
          if (dy < 3) l += 0.12;
          out[y * N + x] = pick(ramp, l, x, y, 0.05);
        } else {
          // Paper wrapper sleeve below collar line (y >= topY + 28)
          const wrY = dy - tipH;
          if (wrY >= 7 && wrY <= 58) {
            // Subtle darker paper wrapper with two crisp horizontal ink bands
            if (wrY <= 11 || wrY >= 54 || (wrY >= 14 && wrY <= 16) || (wrY >= 49 && wrY <= 51)) {
              out[y * N + x] = u > 0.3 ? OUT_D : BAND_INK;
            } else {
              // Subtle lighter wrapper tint + classic oval stamp mark
              const ov = Math.hypot(u / 0.58, (wrY - 32.5) / 8.5);
              if (ov < 1.0) l = ov > 0.72 ? 0.18 : 0.74 - u * 0.2;
              else l += 0.08 + (hash(x, y) - 0.5) * 0.03;
              out[y * N + x] = pick(ramp, l, x, y, 0.05);
            }
          } else {
            out[y * N + x] = pick(ramp, l, x, y, 0.05);
          }
          if (wrY === 0 || wrY === 6) out[y * N + x] = ramp[0];
        }
      }
    }
    // Thin top outline on rounded crayon tip
    const ty = Math.round(topY) - 1;
    for (let x = Math.round(cx - 2); x <= Math.round(cx + 2); x++) out[ty * N + x] = ramp[0];
  }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    // 1. Cardboard box back wall & right-side inner gusset
    const backWall = [[23, 62], [131, 62], [139, 54], [142, 134], [131, 141], [23, 141]];
    const occ = new Uint8Array(N * N);
    const colBuf = new Uint32Array(N * N);

    for (let y = 52; y <= 143; y++) {
      for (let x = 21; x <= 144; x++) {
        if (!inside(backWall, x + 0.5, y + 0.5)) continue;
        const isSide = x > 130;
        let l = isSide ? 0.42 - (y - 54) * 0.002 : 0.34 + (y < 72 ? 0.12 : 0);
        l += cardboard(x, y);
        const i = y * N + x;
        colBuf[i] = isSide ? pick(BOX_Y, l, x, y, 0.06) : pick(BOX_IN, l, x, y, 0.06);
        occ[i] = 1;
      }
    }
    // Outline back wall first
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = colBuf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = (y > 100 || x > 130) ? OUT_D : OUT_M;
      }
    }

    // 2. Six colorful crayons waving left-to-right!
    for (let c = 0; c < 6; c++) {
      const cx = 33.5 + c * 17.5;
      const bounce = Math.sin(ph - c * 0.72) * 7.5;
      drawCrayon(cx, 30 - bounce, CRAYONS[c]);
    }

    // 3. Front sunny-yellow cardboard box lip with wavy red stripe (no text)
    const frontOcc = new Uint8Array(N * N);
    const frontBuf = new Uint32Array(N * N);
    for (let y = 66; y <= 141; y++) {
      for (let x = 23; x <= 131; x++) {
        // Gentle curved scallop dip across front cutout opening
        const u = (x - 77) / 54;
        const rimY = 74 + (1 - u * u) * 14;
        if (y < rimY) continue;
        let l = 0.72 - u * 0.18 - (y - 74) * 0.004 + cardboard(x, y);
        // Top thick folded cardboard edge highlight
        let col;
        if (y < rimY + 2.8) {
          col = pick(BOX_Y, l + 0.22, x, y, 0.04);
        } else if (y < rimY + 5.2) {
          col = pick(BOX_Y, l - 0.16, x, y, 0.04);
        } else if (Math.abs(y - (107 + Math.sin(u * Math.PI * 3.5) * 4.2)) < 4.5) {
          col = pick(STRIPE, 0.68 - u * 0.18 + cardboard(x, y) * 0.6, x, y, 0.05);
        } else if (y >= 119 && y <= 122) {
          col = pick(STRIPE, 0.56 - u * 0.16, x, y, 0.05);
        } else {
          if (y > 134) l -= 0.14;
          col = pick(BOX_Y, l, x, y, 0.06);
        }
        const i = y * N + x;
        frontBuf[i] = col;
        frontOcc[i] = 1;
      }
    }
    // Right perspective box face overlapping cleanly
    for (let y = 55; y <= 141; y++) {
      for (let x = 131; x <= 141; x++) {
        const t = (x - 131) / 10;
        if (y < 74 - t * 18 || y > 141 - t * 7) continue;
        let l = 0.42 - t * 0.14 - (y - 60) * 0.002 + cardboard(x, y);
        const i = y * N + x;
        frontBuf[i] = pick(BOX_Y, l, x, y, 0.06);
        frontOcc[i] = 1;
      }
    }
    // Composite front box with crisp dark selective border
    for (let y = 52; y < N - 2; y++) {
      for (let x = 18; x < N - 2; x++) {
        const i = y * N + x;
        if (frontOcc[i]) {
          out[i] = frontBuf[i];
        } else if (frontOcc[i - 1] || frontOcc[i + 1] || frontOcc[i - N] || frontOcc[i + N]) {
          out[i] = (y > 120 || x > 134) ? OUT_D : y < 86 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_crayon_box_hi;
},
function(){
const stat_scissors_blue_hi = (() => {
  // 青い工作ばさみ 12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt) {
    const t = clamp(v + bayer(x, y) * amt, 0, 0.9999);
    return ramp[Math.floor(t * ramp.length)];
  }

  const STEEL = ["#323f54", "#50607a", "#788aa4", "#a4b6cc", "#cddae8", "#edf4fc", "#ffffff"].map(hex);
  const PLASTIC = ["#102658", "#183c88", "#2458bc", "#3b7be0", "#64a4f5", "#9ed0ff"].map(hex);
  const BRASS = ["#5a3e16", "#9a6c24", "#d6a43e", "#ffe084", "#fff6d0"].map(hex);
  const OUT_D = hex("#101b36"), OUT_M = hex("#1e3462");

  // Pivot sits cleanly at (78, 84) in native 164px space, blades pointing upper-right
  const PIVOT_X = 78, PIVOT_Y = 84;
  const BASE_ANG = -0.68; // diagonal toward top-right

  function drawHalf(isTop, angle) {
    const ca = Math.cos(-angle), sa = Math.sin(-angle);
    const localBuf = new Uint32Array(N * N);
    const occ = new Uint8Array(N * N);

    // Define half in blade-local coords: pivot = (0,0), blade points +u, handle extends -u
    const minY = 12, maxY = N - 12, minX = 12, maxX = N - 12;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - PIVOT_X, dy = y - PIVOT_Y;
        const u = dx * ca - dy * sa;
        const v = dx * sa + dy * ca;

        let drawn = 0;

        // Brushed stainless-steel blade (u: -10 .. +74)
        if (u >= -10 && u <= 74) {
          const t = clamp((u + 10) / 84, 0, 1);
          const edgeV = isTop ? 0.5 : -0.5;
          const backV = isTop ? -(11.5 - t * 6.5) : (11.5 - t * 6.5);
          const vMin = Math.min(edgeV, backV);
          const vMax = Math.max(edgeV, backV);
          // Safely rounded safety tip cap
          const tipCap = u > 66 ? Math.hypot((u - 66) / 8.0, (v - (vMin + vMax) * 0.5) / ((vMax - vMin) * 0.5)) <= 1.0 : true;
          if (v >= vMin && v <= vMax && tipCap) {
            const frac = (v - vMin) / ((vMax - vMin) || 1);
            const brush = (Math.sin(v * 2.2) * 0.04 + (hash(Math.round(u), Math.round(v)) - 0.5) * 0.03);
            // Cutting bevel bright razor highlight near inner edge
            const nearEdge = isTop ? frac > 0.72 : frac < 0.28;
            let l = (isTop ? 0.74 - frac * 0.16 : 0.48 + frac * 0.14) + brush;
            if (nearEdge) l += 0.22;
            if (u < 6) l -= 0.10;
            drawn = pick(STEEL, l, x, y, 0.055);
          }
        }

        // Ergonomic molded royal-blue plastic handle ring & stem
        if (!drawn && u <= 2 && u >= -78) {
          // Neck stem connecting pivot to handle loop
          const stemY = isTop ? -10 - (clamp(-u / 28, 0, 1)) * 6 : 10 + (clamp(-u / 28, 0, 1)) * 6;
          if (u >= -30 && Math.abs(v - stemY) <= 5.8) {
            const s = (v - stemY) / 5.8;
            let l = 0.66 - s * 0.28 - (isTop ? -0.08 : 0.06);
            if (s < -0.45 && s > -0.78) l += 0.16;
            drawn = pick(PLASTIC, l, x, y, 0.055);
          }
          // Rounded oval finger loop
          const cx = isTop ? -45 : -51;
          const cy = isTop ? -19 : 21;
          const rx = isTop ? 20 : 25;
          const ry = isTop ? 15.5 : 16.5;
          const irx = rx - 8.4, iry = ry - 8.4;
          const outer = Math.hypot((u - cx) / rx, (v - cy) / ry);
          const inner = Math.hypot((u - cx) / irx, (v - cy) / iry);
          if (outer <= 1.0 && inner >= 1.0) {
            const ringT = (outer - inner * 0.52);
            let l = 0.66 - ((v - cy) / ry) * 0.24 - ((u - cx) / rx) * 0.12;
            if (outer > 0.86 || inner < 1.15) l -= 0.22;
            else if (v < cy && u < cx + 6) l += 0.16;
            if (Math.abs(ringT - 0.5) < 0.12 && v < cy) l += 0.08;
            drawn = pick(PLASTIC, l, x, y, 0.055);
          }
        }

        if (drawn) {
          const i = y * N + x;
          localBuf[i] = drawn;
          occ[i] = 1;
        }
      }
    }

    // Blit with crisp selective outline
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = localBuf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = (y > 90 || occ[i - N]) ? OUT_D : OUT_M;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    // Two crisp cheerful snips per 48-frame cycle
    const snip = Math.pow(Math.abs(Math.sin(ph)), 1.25) * 0.34;
    const wobble = Math.sin(ph) * 0.025;
    drawHalf(false, BASE_ANG + snip + wobble);
    drawHalf(true, BASE_ANG - snip + wobble);

    // Polished central pivot rivet screw cap
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        const x = PIVOT_X + dx, y = PIVOT_Y + dy;
        if (d <= 5.4) {
          let l = 0.72 - dx * 0.1 - dy * 0.12;
          if (Math.abs(dx - dy) < 1.1 && d < 3.4) l = 0.22; // screw slot
          else if (d > 4.2) l -= 0.28;
          else if (dx === -2 && dy === -2) l = 0.98;
          out[y * N + x] = pick(BRASS, l, x, y, 0.04);
        } else if (d <= 6.5) {
          out[y * N + x] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_scissors_blue_hi;
},
function(){
const stat_stapler_red_hi = (() => {
  // 赤いホッチキス 12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt) {
    const t = clamp(v + bayer(x, y) * amt, 0, 0.9999);
    return ramp[Math.floor(t * ramp.length)];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  const RED = ["#440a16", "#6d121c", "#9c1e24", "#c82f30", "#e84a44", "#f87668", "#ffb8aa", "#ffe8e2"].map(hex);
  const CHROME = ["#323c4e", "#56647a", "#8496ae", "#b6c6d8", "#e2edf8", "#ffffff"].map(hex);
  const BASE_D = ["#141622", "#242838", "#3a4056", "#58607a"].map(hex);
  const OUT_D = hex("#220c14"), OUT_M = hex("#461822");

  // Rear hinge pivot around (120, 100)
  const PIVOT_X = 120, PIVOT_Y = 98;

  const basePad = [
    [18, 108], [136, 108], [142, 114], [142, 126],
    [136, 130], [22, 130], [16, 124], [16, 114]
  ];
  const anvil = [[28, 101], [62, 101], [66, 108], [24, 108]];
  const rearPillar = [[110, 74], [134, 74], [140, 112], [108, 112]];

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    // Quick realistic stapler press & springy return twice per loop
    const raw = Math.max(0, Math.sin(ph));
    const press = Math.pow(raw, 3.2) * 0.24; // rotates lever downward around rear hinge
    const gleamPos = 22 + (f / FRAMES) * 120;

    const occ = new Uint8Array(N * N);
    const colBuf = new Uint32Array(N * N);

    // 1. Dark weighted rubberized bottom base + red side chassis
    for (let y = 104; y <= 132; y++) {
      for (let x = 14; x <= 144; x++) {
        if (!inside(basePad, x + 0.5, y + 0.5)) continue;
        const i = y * N + x;
        if (y >= 119) {
          // Non-slip dark rubberized foot pad
          const grip = ((x % 6 === 0) && y > 125) ? -0.15 : 0;
          colBuf[i] = pick(BASE_D, 0.52 - (y - 119) * 0.045 - (x > 120 ? 0.14 : 0) + grip, x, y, 0.05);
        } else {
          let l = 0.62 - (y - 108) * 0.032 - (x - 20) * 0.0022;
          if (y <= 110) l += 0.16;
          if (y === 118) l -= 0.22;
          colBuf[i] = pick(RED, l, x, y, 0.06);
        }
        occ[i] = 1;
      }
    }

    // 2. Chrome crimping anvil plate on front base
    for (let y = 99; y <= 109; y++) {
      for (let x = 22; x <= 68; x++) {
        if (!inside(anvil, x + 0.5, y + 0.5)) continue;
        let l = 0.72 - (y - 101) * 0.05 + (Math.abs(x - 42) < 3 && y < 104 ? -0.35 : 0);
        if (Math.abs(x - gleamPos) < 4) l += 0.24;
        const i = y * N + x;
        colBuf[i] = pick(CHROME, l, x, y, 0.05);
        occ[i] = 1;
      }
    }

    // 3. Rear hinge upright bracket
    for (let y = 72; y <= 114; y++) {
      for (let x = 106; x <= 142; x++) {
        if (!inside(rearPillar, x + 0.5, y + 0.5)) continue;
        let l = 0.44 - (x - 108) * 0.01 - (y - 74) * 0.004;
        if (x < 114) l += 0.14;
        const i = y * N + x;
        colBuf[i] = pick(RED, l, x, y, 0.06);
        occ[i] = 1;
      }
    }

    // 4. Brushed steel inner staple magazine channel (rotates slightly with lever)
    const ca = Math.cos(press * 0.55), sa = Math.sin(press * 0.55);
    const ca2 = Math.cos(press), sa2 = Math.sin(press);
    for (let y = 52; y <= 118; y++) {
      for (let x = 16; x <= 138; x++) {
        const dx = x - PIVOT_X, dy = y - PIVOT_Y;
        // Magazine local coords (points left along -u)
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u >= -94 && u <= 2 && v >= -16 && v <= -4) {
          let l = 0.64 + (v + 16) * -0.025 + (hash(Math.round(u), Math.round(v)) - 0.5) * 0.04;
          if (Math.abs(u + 48 - (f / FRAMES) * 32) < 5) l += 0.22;
          // Visible staple bar striations inside channel
          if (v > -11 && v < -6 && (Math.round(u) % 2 === 0)) l -= 0.18;
          const i = y * N + x;
          colBuf[i] = pick(CHROME, l, x, y, 0.05);
          occ[i] = 1;
        }
      }
    }

    // 5. Sleek curved enameled red top lever cap (pivots smoothly downward on press!)
    for (let y = 26; y <= 108; y++) {
      for (let x = 14; x <= 146; x++) {
        const dx = x - PIVOT_X, dy = y - PIVOT_Y;
        const u = dx * ca2 + dy * sa2;
        const v = -dx * sa2 + dy * ca2;
        // Tapered ergonomic rounded silhouette extending u: -98 .. +18
        if (u < -98 || u > 18) continue;
        const topV = -34 - Math.sin(clamp((u + 98) / 116, 0, 1) * Math.PI) * 14 + (u < -72 ? (-72 - u) * 0.55 : 0);
        const botV = -14 - (u < -82 ? (-82 - u) * 0.25 : 0);
        if (v < topV || v > botV) continue;
        // Rounded front nose cap
        if (u < -88 && Math.hypot((u + 88) / 10, (v - (topV + botV) * 0.5) / ((botV - topV) * 0.5)) > 1.0) continue;

        const frac = (v - topV) / ((botV - topV) || 1);
        let l = 0.72 - frac * 0.36 - (u + 50) * 0.0022;
        // High-gloss curved enamel specular band across upper brow
        if (frac > 0.16 && frac < 0.30 && u > -86 && u < 8) l += 0.28;
        if (frac > 0.19 && frac < 0.24 && u > -76 && u < -12) l = 0.98;
        // Crisp underside rim shadow
        if (frac > 0.85) l -= 0.18;
        // Subtle recessed front staple exit notch
        if (u < -90 && frac > 0.65) l -= 0.25;
        const i = y * N + x;
        colBuf[i] = pick(RED, l, x, y, 0.06);
        occ[i] = 1;
      }
    }

    // Hinge chrome rivet pin
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.6) {
          colBuf[(PIVOT_Y + dy) * N + (PIVOT_X + dx)] = pick(CHROME, 0.78 - dx * 0.14 - dy * 0.14, dx, dy, 0.04);
          occ[(PIVOT_Y + dy) * N + (PIVOT_X + dx)] = 1;
        }
      }
    }

    // Crisp selective dark-maroon outline
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = colBuf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = (y > 106 || occ[i - N]) ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_stapler_red_hi;
},
function(){
const stat_pen_case_zip_hi = (() => {
  // ファスナー筆箱 12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt) {
    const t = clamp(v + bayer(x, y) * amt, 0, 0.9999);
    return ramp[Math.floor(t * ramp.length)];
  }
  function dSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  const POUCH = ["#1e4068", "#2d5c8c", "#427db0", "#5da0cf", "#82c2e6", "#b2def6", "#dff2ff"].map(hex);
  const INTERIOR = ["#141b2c", "#222e46", "#354464"].map(hex);
  const METAL = ["#2c3648", "#54647a", "#8698b0", "#c0d0e0", "#f0f7ff", "#ffffff"].map(hex);
  const PENCIL_Y = ["#784c0c", "#b87a14", "#e8ae22", "#ffd646", "#fff09c"].map(hex);
  const WOOD = ["#6e4422", "#b47c48", "#dfb07e", "#f6d8b4"].map(hex);
  const ERASER = ["#7c2b3e", "#c6586e", "#f28da0", "#ffc8d2"].map(hex);
  const PEN_R = ["#500f1b", "#8a1b28", "#c82d38", "#ee5452", "#ff9e92"].map(hex);
  const OUT_D = hex("#142642"), OUT_M = hex("#26446c"), OUT_L = hex("#3f699e");

  function oxford(x, y) {
    const w = (((x % 3) === 0) !== ((y % 3) === 0)) ? -0.025 : 0.022;
    return w + (vnoise(x * 0.25, y * 0.25) - 0.5) * 0.05;
  }

  function drawPenOrPencil(buf, occ, x0, y0, x1, y1, r, isPencil) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let y = Math.floor(Math.min(y0, y1) - r - 3); y <= Math.ceil(Math.max(y0, y1) + r + 3); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 3); x <= Math.ceil(Math.max(x0, x1) + r + 3); x++) {
        if (x < 4 || x >= N - 4 || y < 4 || y >= N - 4) continue;
        const px = x - x0, py = y - y0;
        const along = (px * dx + py * dy) / len;
        const across = px * nx + py * ny;
        if (along < -2 || along > len + 2) continue;
        let maxR = r;
        let col = 0;
        const u = across / r;
        if (isPencil) {
          if (along < 17) {
            // Sharpened cedar wood tip with dark graphite point sticking upward
            const ct = clamp(along / 17, 0, 1);
            maxR = r * ct;
            if (Math.abs(across) > maxR) continue;
            col = along < 5.5 ? hex("#232734") : pick(WOOD, 0.74 - u * 0.22 + (hash(x, y) - 0.5) * 0.05, x, y, 0.04);
          } else {
            // Faceted hex yellow barrel
            if (Math.abs(across) > r) continue;
            const facet = u < -0.34 ? 0.18 : u > 0.34 ? -0.22 : 0.0;
            col = pick(PENCIL_Y, 0.66 - u * 0.12 + facet, x, y, 0.04);
          }
        } else {
          // Glossy red gel pen with dome cap & sleek silver clip
          if (along < 10) maxR = r * Math.sqrt(Math.max(0, 1 - ((10 - along) / 11) ** 2));
          if (Math.abs(across) > maxR) continue;
          let l = 0.68 - u * 0.28;
          if (u > -0.45 && u < -0.18) l += 0.24;
          col = pick(PEN_R, l, x, y, 0.05);
          if (along > 12 && along < 42 && Math.abs(across + r * 0.45) < 1.6) {
            col = pick(METAL, 0.85, x, y, 0.03);
          }
        }
        const i = y * N + x;
        buf[i] = col;
        occ[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    const occ = new Uint8Array(N * N);
    const colBuf = new Uint32Array(N * N);

    // 1. Back rim of pouch opening & dark interior pocket
    for (let y = 52; y <= 130; y++) {
      for (let x = 22; x <= 142; x++) {
        const nx = (x - 82) / 58;
        const ny = (y - 94) / 36;
        const boxD = Math.pow(Math.abs(nx), 4.2) + Math.pow(Math.abs(ny), 3.6);
        if (boxD > 1.0 && !(y >= 62 && y <= 122 && Math.abs(nx) <= 0.96)) continue;
        if (y < 59) continue;
        const i = y * N + x;
        if (y < 76) {
          colBuf[i] = pick(INTERIOR, 0.36 - (y - 58) * 0.015, x, y, 0.05);
        } else {
          colBuf[i] = pick(POUCH, 0.5, x, y, 0.04);
        }
        occ[i] = 1;
      }
    }

    // 2. Pencils poking out cheerfully from right side opening
    const peek = Math.sin(ph) * 2.4;
    const penBuf = new Uint32Array(N * N);
    const penOcc = new Uint8Array(N * N);
    drawPenOrPencil(penBuf, penOcc, 102, 27 - peek, 82, 92, 6.2, true);
    drawPenOrPencil(penBuf, penOcc, 124, 34 + peek * 0.8, 96, 94, 5.8, false);
    // Blit pens with crisp selective outline
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (penOcc[i]) {
          colBuf[i] = penBuf[i];
          occ[i] = 1;
        } else if (penOcc[i - 1] || penOcc[i + 1] || penOcc[i - N] || penOcc[i + N]) {
          colBuf[i] = OUT_D;
          occ[i] = 1;
        }
      }
    }

    // 3. Plump front sky-blue woven canvas pouch body (with curved side gussets & stitched top lip)
    for (let y = 66; y <= 134; y++) {
      for (let x = 20; x <= 144; x++) {
        const nx = (x - 82) / 60;
        const ny = (y - 102) / 31;
        const r = Math.pow(Math.abs(nx), 4.0) + Math.pow(Math.abs(ny), 3.4);
        if (r > 1.0) continue;
        // Slight open dip exposing pens on the right half
        const openDip = x > 68 ? Math.sin(clamp((x - 68) / 70, 0, 1) * Math.PI) * 7.5 : 0;
        if (y < 69 + openDip) continue;

        let l = 0.66 - nx * 0.22 - ny * 0.20 - Math.abs(nx) * 0.10 + oxford(x, y);
        // Sculpted side gusset seams
        if (Math.abs(Math.abs(nx) - 0.84) < 0.025) l -= 0.18;
        // Bottom plump highlight bounce
        if (ny > 0.72) l -= 0.14;
        // Stitched upper zipper seam edge
        if (y < 75 + openDip) {
          l += (y < 72 + openDip ? 0.14 : -0.14);
        }
        const i = y * N + x;
        colBuf[i] = pick(POUCH, l, x, y, 0.075);
        occ[i] = 1;
      }
    }

    // Individual metallic interlocking zipper teeth along top rim
    const gleamX = 28 + (f / FRAMES) * 112;
    for (let x = 27; x <= 136; x += 4) {
      const openDip = x > 68 ? Math.sin(clamp((x - 68) / 70, 0, 1) * Math.PI) * 7.5 : 0;
      const zy = Math.round(70 + openDip);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = 0; dx <= 1; dx++) {
          const l = 0.72 + (Math.abs(x - gleamX) < 10 ? 0.25 : 0);
          colBuf[(zy + dy) * N + (x + dx)] = pick(METAL, l - dy * 0.18, x, zy + dy, 0.04);
        }
      }
    }

    // 4. Crisp selective outline around entire pouch
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = colBuf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = (y > 106 || occ[i - N]) ? OUT_D : y < 60 ? OUT_L : OUT_M;
        }
      }
    }

    // 5. Swinging metallic zipper slider & pull tab (pendulum!)
    const swing = Math.sin(ph) * 0.26;
    const sx0 = 70, sy0 = 71;
    // Slider housing
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        out[(sy0 + dy) * N + (sx0 + dx)] = (Math.abs(dx) === 5 || Math.abs(dy) === 4) ? OUT_D : pick(METAL, 0.72 - dx * 0.08 - dy * 0.08, dx, dy, 0.04);
      }
    }
    // Hanging sleek silver pull tab with teardrop hole
    const tx = sx0 + Math.sin(swing) * 16;
    const ty = sy0 + Math.cos(swing) * 16;
    for (let y = sy0 + 2; y <= Math.round(ty + 6); y++) {
      for (let x = Math.round(sx0 - 12); x <= Math.round(sx0 + 12); x++) {
        const seg = dSeg(x, y, sx0, sy0 + 3, tx, ty);
        const w = 2.4 + seg.t * 1.5;
        if (seg.d <= w) {
          const isHole = seg.t > 0.65 && seg.d < 1.3;
          if (isHole) out[y * N + x] = POUCH[1];
          else out[y * N + x] = pick(METAL, 0.74 - seg.d * 0.08, x, y, 0.04);
        } else if (seg.d <= w + 1.0) {
          out[y * N + x] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_pen_case_zip_hi;
},
function(){
const stat_whiteboard_mini_hi = (() => {
  // ミニホワイトボード 12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt) {
    const t = clamp(v + bayer(x, y) * amt, 0, 0.9999);
    return ramp[Math.floor(t * ramp.length)];
  }

  const FRAME = ["#384256", "#58667c", "#7e8ea4", "#a8b8cc", "#d2deea", "#eef4fa", "#ffffff"].map(hex);
  const BOARD = ["#c4d0e2", "#dae3f0", "#ebf0f8", "#f6f9fd", "#ffffff"].map(hex);
  const LEG = ["#1e2638", "#344058", "#50607c", "#7486a2"].map(hex);
  const ER_WOOD = ["#5e2e14", "#985024", "#d07c38", "#eda45a"].map(hex);
  const ER_FELT = ["#1a1e2a", "#303648", "#485068"].map(hex);
  const MARKER_B = ["#12306e", "#1d52a8", "#307ae0", "#68b0ff"].map(hex);
  const MARKER_W = ["#909eb4", "#ccd6e4", "#eef4fa", "#ffffff"].map(hex);
  const OUT_D = hex("#182034"), OUT_M = hex("#2e3c58"), OUT_L = hex("#526688");

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const boardMask = new Uint8Array(N * N);

  // 1. Sturdy dark stand legs & rubberized feet (under tray)
  for (let y = 114; y <= 140; y++) {
    for (let x = 26; x <= 138; x++) {
      // Vertical struts at x=36..44 and x=120..128
      const inStrut = (x >= 36 && x <= 44 && y <= 132) || (x >= 120 && x <= 128 && y <= 132);
      // Angled horizontal stabilizer bars at y=130..136
      const inFootL = (x >= 24 && x <= 56 && y >= 128 && y <= 136);
      const inFootR = (x >= 108 && x <= 140 && y >= 128 && y <= 136);
      // Horizontal lower brace bar connecting feet
      const inBrace = (x >= 44 && x <= 120 && y >= 120 && y <= 126);
      // Rounded rubber end caps
      const inCap = Math.hypot(x - 27, y - 134) <= 5 || Math.hypot(x - 53, y - 134) <= 5 ||
        Math.hypot(x - 111, y - 134) <= 5 || Math.hypot(x - 137, y - 134) <= 5;
      if (!inStrut && !inFootL && !inFootR && !inBrace && !inCap) continue;
      let l = 0.56 - (y - 114) * 0.015;
      if (inCap) l = 0.30 + (y < 133 ? 0.14 : -0.06);
      else if (inBrace && y >= 124) l -= 0.18;
      else if (inStrut && x >= 42) l -= 0.18;
      const i = y * N + x;
      base[i] = pick(LEG, l, x, y, 0.05);
      occ[i] = 1;
    }
  }

  // 2. Rounded brushed-aluminum outer frame (x=22..142, y=26..118)
  for (let y = 26; y <= 116; y++) {
    for (let x = 22; x <= 142; x++) {
      const rCorner = 9;
      const cx = x < 22 + rCorner ? 22 + rCorner : x > 142 - rCorner ? 142 - rCorner : x;
      const cy = y < 26 + rCorner ? 26 + rCorner : y > 116 - rCorner ? 116 - rCorner : y;
      if (Math.hypot(x - cx, y - cy) > rCorner) continue;

      const isInner = x >= 31 && x <= 133 && y >= 35 && y <= 105;
      const i = y * N + x;
      if (isInner) {
        // Glossy porcelain enameled writing surface (no text!)
        const nx = (x - 31) / 102, ny = (y - 35) / 70;
        let l = 0.90 - nx * 0.08 - ny * 0.12;
        // Subtle recessed inner frame cast shadow along top and left edges
        if (y < 39) l -= (39 - y) * 0.09;
        if (x < 35) l -= (35 - x) * 0.08;
        if (y > 103) l -= 0.05;
        base[i] = pick(BOARD, l, x, y, 0.045);
        boardMask[i] = 1;
      } else {
        // Brushed aluminum frame bevel
        const brush = (Math.sin(y * 1.4) * 0.025 + (hash(x, y) - 0.5) * 0.025);
        let l = 0.68 - (x - 22) * 0.002 - (y - 26) * 0.003 + brush;
        if (y <= 29 || x <= 25) l += 0.18;
        if (y >= 112 || x >= 138) l -= 0.22;
        // Inner dark bezel lip
        if (x === 30 || y === 34) l = 0.28;
        if (x === 134 || y === 106) l = 0.85;
        // Mitered corner cap shading
        if ((x < 33 || x > 131) && (y < 37 || y > 105)) l -= 0.10;
        base[i] = pick(FRAME, l, x, y, 0.05);
      }
      occ[i] = 1;
    }
  }

  // 3. Projecting aluminum marker tray ledge (x=18..146, y=106..118)
  for (let y = 106; y <= 118; y++) {
    for (let x = 18; x <= 146; x++) {
      if (y === 106 && (x < 20 || x > 144)) continue;
      if (y === 118 && (x < 20 || x > 144)) continue;
      let l = 0.72 - (y - 106) * 0.042 - (x - 18) * 0.0015;
      if (y === 107 || y === 108) l = 0.94;
      if (y >= 115) l -= 0.20;
      const i = y * N + x;
      base[i] = pick(FRAME, l, x, y, 0.045);
      occ[i] = 1;
    }
  }

  // 4. Mini chalkboard-style eraser resting on left side of tray
  for (let y = 97; y <= 108; y++) {
    for (let x = 39; x <= 68; x++) {
      const i = y * N + x;
      if (y >= 103) {
        // Dark felt wipe pad
        const fGrain = (hash(x, y) - 0.5) * 0.12;
        base[i] = pick(ER_FELT, 0.52 - (y - 103) * 0.05 + fGrain, x, y, 0.06);
      } else {
        // Warm orange-wood grip handle
        const grain = Math.sin(x * 0.3 + y * 0.6) * 0.05;
        let l = 0.68 - (x - 39) * 0.008 - (y - 97) * 0.04 + grain;
        if (y === 97) l += 0.16;
        base[i] = pick(ER_WOOD, l, x, y, 0.05);
      }
      occ[i] = 1;
    }
  }

  // 5. Dry-erase blue marker pen resting on right side of tray
  for (let y = 100; y <= 107; y++) {
    for (let x = 78; x <= 125; x++) {
      const ny = (y - 103.5) / 3.5;
      const isCap = x <= 96;
      const isEnd = x >= 122;
      let l = 0.72 - ny * 0.34 - Math.abs(ny) * 0.10;
      if (y === 101) l += 0.18;
      const i = y * N + x;
      if (isCap || isEnd) base[i] = pick(MARKER_B, l, x, y, 0.05);
      else base[i] = pick(MARKER_W, l + 0.08, x, y, 0.04);
      occ[i] = 1;
    }
  }

  // Crisp selective outline
  const ol = [];
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        ol.push(i, (y > 114 || occ[i - N]) ? OUT_D : y < 38 ? OUT_L : OUT_M);
      }
    }
  }
  for (let k = 0; k < ol.length; k += 2) { base[ol[k]] = ol[k + 1]; occ[ol[k]] = 1; }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    out.set(base);

    // Smooth glossy diagonal reflection band sweeping across enameled whiteboard surface
    const sweep = 10 + (f / FRAMES) * 200;
    for (let y = 35; y <= 105; y++) {
      for (let x = 31; x <= 133; x++) {
        const i = y * N + x;
        if (!boardMask[i]) continue;
        const p = x + y * 0.65;
        const d1 = Math.abs(p - sweep);
        const d2 = Math.abs(p - (sweep - 14));
        if (d1 < 5.5) out[i] = BOARD[4];
        else if (d1 < 9.5) out[i] = BOARD[3];
        else if (d2 < 3.0) out[i] = BOARD[4];
      }
    }

    // Subtle tiny sheen flash across blue marker cap
    const mp = 78 + (f / FRAMES) * 48;
    for (let y = 101; y <= 103; y++) {
      const mx = Math.round(mp);
      if (mx >= 79 && mx <= 95) out[y * N + mx] = MARKER_W[3];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_whiteboard_mini_hi;
},
function(){
const stat_memo_pad_ring_hi = (() => {
  // 卓上メモ帳 12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt) {
    const t = clamp(v + bayer(x, y) * amt, 0, 0.9999);
    return ramp[Math.floor(t * ramp.length)];
  }

  const COVER = ["#4c101e", "#781828", "#aa2432", "#d23a42", "#ee5f5e", "#ff9088"].map(hex);
  const PAPER = ["#a4aec2", "#c8d0df", "#e4e8f2", "#f4f6fb", "#fffefb"].map(hex);
  const PAPER_WARM = ["#c8c2b4", "#e4dece", "#f5f0e2", "#fffaf0"].map(hex);
  const RULE = hex("#9bb8e2");
  const MARGIN = hex("#ec9ca4");
  const METAL = ["#2a3448", "#506078", "#8496ae", "#bfd0e2", "#f2f8ff", "#ffffff"].map(hex);
  const PENCIL_Y = ["#784c0c", "#b87814", "#e6ac20", "#ffd646", "#fff09c"].map(hex);
  const WOOD = ["#6a4020", "#aa7240", "#d8a472", "#f4d4ae"].map(hex);
  const ERASER = ["#7c283e", "#c8566e", "#f48ea2", "#ffc6d0"].map(hex);
  const LEAD = hex("#262a38");
  const OUT_D = hex("#26101c"), OUT_M = hex("#4c1e2e"), OUT_L = hex("#763042");

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  // 1. Sturdy red hardcover backing board (x=28..118, y=24..141)
  for (let y = 24; y <= 141; y++) {
    for (let x = 28; x <= 118; x++) {
      const r = 6;
      const cx = x < 28 + r ? 28 + r : x > 118 - r ? 118 - r : x;
      const cy = y < 24 + r ? 24 + r : y > 141 - r ? 141 - r : y;
      if (Math.hypot(x - cx, y - cy) > r) continue;
      let l = 0.62 - (x - 28) * 0.0028 - (y - 24) * 0.002 + ((x + y) & 1 ? 0.015 : -0.015);
      if (x < 33 || y < 29) l += 0.14;
      if (x > 112 || y > 136) l -= 0.18;
      base[y * N + x] = pick(COVER, l, x, y, 0.06);
      occ[y * N + x] = 1;
    }
  }

  // 2. Stacked memo pages underneath (y=31..136, x=35..112)
  for (let y = 31; y <= 136; y++) {
    for (let x = 35; x <= 112; x++) {
      const i = y * N + x;
      if (y > 130) {
        // Thick visible paper deck strata along bottom edge
        base[i] = pick(PAPER, 0.56 + ((y % 2 === 0) ? 0.18 : -0.14), x, y, 0.04);
      } else if (x > 108) {
        base[i] = pick(PAPER, 0.60 + ((x % 2 === 0) ? 0.16 : -0.12), x, y, 0.04);
      } else {
        let l = 0.88 - (y - 31) * 0.001 - (x - 35) * 0.001 + (hash(x, y) - 0.5) * 0.025;
        base[i] = pick(PAPER_WARM, l, x, y, 0.04);
        if ((y - 44) % 10 === 0 && y > 40 && y < 126 && x > 40 && x < 104) base[i] = RULE;
      }
      occ[i] = 1;
    }
  }

  // 3. Punched binding holes along top & metallic double-wire spiral rings
  for (let k = 0; k < 8; k++) {
    const cx = 41 + k * 9.5;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) base[Math.round(35 + dy) * N + Math.round(cx + dx)] = OUT_D;
      }
    }
    // Arched chrome ring coil looping over top edge
    for (let a = 0; a <= 42; a++) {
      const t = a / 42;
      const rx = cx + (t - 0.5) * 2.5;
      const ry = 17 + t * 19;
      for (let w = -2; w <= 2; w++) {
        const px = Math.round(rx + w), py = Math.round(ry);
        const l = 0.68 - Math.abs(w) * 0.22 + (w === -1 ? 0.25 : 0) + Math.sin(t * Math.PI) * 0.20;
        base[py * N + px] = pick(METAL, l, px, py, 0.04);
        occ[py * N + px] = 1;
      }
    }
  }

  // Selective outline around memo pad base
  const ol = [];
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        ol.push(i, (y > 106 || occ[i - N]) ? OUT_D : y < 34 ? OUT_L : OUT_M);
      }
    }
  }
  for (let k = 0; k < ol.length; k += 2) { base[ol[k]] = ol[k + 1]; occ[ol[k]] = 1; }

  function drawPencil(cx, cy, angle) {
    const ca = Math.cos(-angle), sa = Math.sin(-angle);
    const pOcc = new Uint8Array(N * N);
    const pBuf = new Uint32Array(N * N);
    const r = 7.4;
    for (let y = 48; y <= 152; y++) {
      for (let x = 84; x <= 154; x++) {
        const dx = x - cx, dy = y - cy;
        const along = dx * ca - dy * sa; // -42 (eraser) .. +40 (tip)
        const across = dx * sa + dy * ca;
        if (along < -44 || along > 38) continue;
        const u = across / r;
        let maxR = r;
        let col = 0;
        if (along < -33) {
          maxR = r * 0.92;
          if (along < -39) maxR *= Math.sqrt(Math.max(0, 1 - ((-39 - along) / 5.5) ** 2));
          if (Math.abs(across) > maxR) continue;
          col = pick(ERASER, 0.72 - u * 0.28, x, y, 0.04);
        } else if (along < -22) {
          if (Math.abs(across) > r) continue;
          const rib = (Math.round(along) % 3 === 0) ? -0.16 : 0.10;
          col = pick(METAL, 0.70 - u * 0.24 + rib, x, y, 0.04);
        } else if (along < 17) {
          if (Math.abs(across) > r) continue;
          const facet = u < -0.34 ? 0.18 : u > 0.34 ? -0.22 : 0.0;
          col = pick(PENCIL_Y, 0.66 - u * 0.12 + facet, x, y, 0.04);
        } else {
          // Conical shaved cedar wood + graphite point
          const coneT = (along - 17) / 21;
          maxR = r * (1 - coneT);
          if (Math.abs(across) > maxR) continue;
          if (coneT > 0.68) col = LEAD;
          else col = pick(WOOD, 0.72 - u * 0.22 + (hash(x, y) - 0.5) * 0.06, x, y, 0.04);
        }
        const i = y * N + x;
        pBuf[i] = col;
        pOcc[i] = 1;
      }
    }
    for (let y = 46; y < 154; y++) {
      for (let x = 82; x < 156; x++) {
        const i = y * N + x;
        if (pOcc[i]) out[i] = pBuf[i];
        else if (pOcc[i - 1] || pOcc[i + 1] || pOcc[i - N] || pOcc[i + N]) out[i] = OUT_D;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.set(base);

    // Animated top ruled memo page gently fluttering upward from bottom-right corner
    const flip = Math.max(0, Math.sin(ph)) * 18;
    const topY = 38;
    const botY = 128 - flip * 0.9;
    const skewX = flip * 0.48;

    // Soft cast shadow falling onto lower page deck beneath curling sheet
    if (flip > 1.5) {
      for (let y = Math.round(botY); y <= Math.min(130, Math.round(botY + 5 + flip * 0.35)); y++) {
        for (let x = 36; x <= 108; x++) {
          out[y * N + x] = PAPER[0];
        }
      }
    }
    // Front curling sheet
    for (let y = topY; y <= Math.round(botY); y++) {
      const ty = (y - topY) / Math.max(1, botY - topY);
      const liftX = skewX * ty * ty;
      const shadeDrop = ty * (flip / 18) * 0.14;
      for (let x = Math.round(35 + liftX * 0.35); x <= Math.round(108 + liftX); x++) {
        if (x < 4 || x >= N - 4) continue;
        let l = 0.94 - shadeDrop - (x - 35) * 0.0012;
        // Subtle fold crease highlight near lower curve
        if (ty > 0.85 && flip > 2) l += 0.05;
        let col = pick(PAPER, l, x, y, 0.04);
        // Clean red margin line & crisp blue rules (no text!)
        const lx = x - liftX * 0.35;
        if (Math.abs(lx - 45) < 0.7 && y > 40) col = MARGIN;
        else if ((y - 44) % 10 === 0 && y > 42 && y < botY - 4) col = RULE;
        // Thin border on flipped sheet edges
        if (x === Math.round(108 + liftX) || y === Math.round(botY)) col = PAPER[1];
        out[y * N + x] = col;
      }
    }

    // Re-draw lower front tips of the metal rings over the top page edge
    for (let k = 0; k < 8; k++) {
      const cx = 41 + k * 9.5;
      for (let y = 26; y <= 37; y++) {
        for (let w = -2; w <= 2; w++) {
          const px = Math.round(cx + w);
          out[y * N + px] = pick(METAL, 0.70 - Math.abs(w) * 0.22 + (w === -1 ? 0.24 : 0), px, y, 0.04);
        }
      }
    }

    // Playfully tilted chunky yellow pencil at bottom-right
    const pBob = Math.sin(ph + 1.2) * 2.2;
    drawPencil(120, 106 + pBob, 1.98 + Math.sin(ph) * 0.035);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_memo_pad_ring_hi;
},
function(){
const stat_stamp_seal_hi = (() => {
  // 木のスタンプ 12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt) {
    const t = clamp(v + bayer(x, y) * amt, 0, 0.9999);
    return ramp[Math.floor(t * ramp.length)];
  }

  const WOOD = ["#4a2514", "#6e3b1f", "#92542c", "#b6723e", "#d4945a", "#eab47c", "#f9d6a6"].map(hex);
  const RUBBER = ["#5c1420", "#8c1e2b", "#bc2e38", "#e24c4e", "#fa7c72"].map(hex);
  const INK = ["#821628", "#be2836", "#e6464e", "#ff7c76"].map(hex);
  const SPARK_W = hex("#fff8e8"), SPARK_G = hex("#ffd46a");
  const OUT_D = hex("#2a140c"), OUT_M = hex("#4c2818"), OUT_L = hex("#7a4626");

  function woodGrain(x, y) {
    const ring = Math.sin((y * 0.42 + vnoise(x * 0.14, y * 0.25) * 4.5));
    return ring * 0.065 + (vnoise(x * 0.09, y * 0.5) - 0.5) * 0.05;
  }

  // Pre-render the turned beechwood stamp with vulcanized red rubber die
  const SW = 104, SH = 108;
  const stampBuf = new Uint32Array(SW * SH);
  const stampOcc = new Uint8Array(SW * SH);

  for (let y = 6; y < SH - 4; y++) {
    for (let x = 6; x < SW - 6; x++) {
      const cx = 52;
      const dx = x - cx;
      let drawn = 0;

      // 1. Rounded turned wood knob handle (y: 8..44)
      if (y <= 54) {
        const knobD = Math.hypot(dx / 21.5, (y - 25) / 18.0);
        // Smooth lathe-turned tapered waist neck connecting knob to base (y: 34..60)
        let neckW = 10.5;
        if (y >= 34 && y <= 60) {
          const nt = (y - 34) / 26;
          neckW = 10.0 + Math.pow(Math.abs(nt - 0.42) * 1.9, 1.8) * 12.0;
        }
        if (knobD <= 1.0) {
          const nx = dx / 21.5, ny = (y - 25) / 18.0;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let l = 0.28 + Math.max(0, -0.45 * nx - 0.55 * ny + 0.72 * nz) * 0.78 + woodGrain(x, y);
          // Lathe-turned glossy polish gleam
          if (nx < -0.1 && nx > -0.55 && ny < -0.15 && ny > -0.65) l += 0.14;
          drawn = pick(WOOD, l, x, y, 0.065);
        } else if (y >= 34 && y <= 60 && Math.abs(dx) <= neckW) {
          const nx = dx / neckW;
          let l = 0.62 - nx * 0.28 - Math.abs(nx) * 0.16 + woodGrain(x, y);
          if (y < 43) l -= (43 - y) * 0.025; // cast shadow beneath knob
          drawn = pick(WOOD, l, x, y, 0.065);
        }
      }

      // 2. Wide flared wooden base mount block (y: 56..90)
      if (!drawn && y >= 55 && y <= 90) {
        const bt = (y - 55) / 35;
        const hw = bt < 0.25 ? 25 + bt * 58 : 40.5 + (bt - 0.25) * 2.0;
        const curveY = 55 + (dx * dx) / 260;
        if (y >= curveY && Math.abs(dx) <= hw) {
          const nx = dx / hw;
          let l = bt < 0.28
            ? 0.80 - nx * 0.22 - bt * 0.35 // sunlit sloped bevel top shoulder
            : 0.62 - nx * 0.26 - (bt - 0.28) * 0.24; // vertical block face
          if (bt < 0.28 && Math.abs(y - (64 + (dx * dx) / 680)) < 1.3) l += 0.10;
          l += woodGrain(x * 0.8, y * 1.4);
          // Cast shadow right below handle neck
          if (y < 63 && Math.abs(dx) < 16) l -= (1 - Math.abs(dx) / 16) * 0.20;
          drawn = pick(WOOD, l, x, y, 0.065);
        }
      }

      // 3. Red vulcanized rubber stamp die pad beneath base (y: 90..100)
      if (!drawn && y >= 90 && y <= 100) {
        const hw = 42.5 - (y > 96 ? (y - 96) * 1.2 : 0);
        if (Math.abs(dx) <= hw) {
          const nx = dx / hw;
          let l = 0.66 - nx * 0.26 - (y - 90) * 0.05;
          if (y === 90) l -= 0.18;
          if (y === 94) l += 0.12;
          drawn = pick(RUBBER, l, x, y, 0.05);
        }
      }

      if (drawn) {
        const i = y * SW + x;
        stampBuf[i] = drawn;
        stampOcc[i] = 1;
      }
    }
  }
  const ol = [];
  for (let y = 1; y < SH - 1; y++) {
    for (let x = 1; x < SW - 1; x++) {
      const i = y * SW + x;
      if (stampOcc[i]) continue;
      if (stampOcc[i - 1] || stampOcc[i + 1] || stampOcc[i - SW] || stampOcc[i + SW]) {
        ol.push(i, (y > 82 || stampOcc[i - SW]) ? OUT_D : y < 28 ? OUT_L : OUT_M);
      }
    }
  }
  for (let k = 0; k < ol.length; k += 2) { stampBuf[ol[k]] = ol[k + 1]; stampOcc[ol[k]] = 1; }

  // Crisp freshly stamped crimson five-point star mark on bottom-right
  function drawStarMark(cx, cy, rx, ry, pulse) {
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        if (x < 4 || x >= N - 4 || y < 4 || y >= N - 4) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const ang = Math.atan2(ny, nx) + Math.PI * 0.5;
        const sector = (((ang / (Math.PI * 2)) * 5) % 1 + 1) % 1;
        const starR = 0.44 + Math.abs(sector - 0.5) * 1.12;
        const d = Math.hypot(nx, ny);
        if (d <= starR) {
          const grain = (hash(x, y) - 0.5) * 0.14;
          const l = clamp(0.62 - d * 0.25 + pulse * 0.25 + grain, 0.05, 0.99);
          out[y * N + x] = pick(INK, l, x, y, 0.06);
        }
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const x = Math.round(cx), y = Math.round(cy), ir = Math.round(r);
    for (let d = -ir; d <= ir; d++) {
      if (x + d > 2 && x + d < N - 3 && y > 2 && y < N - 3) out[y * N + x + d] = Math.abs(d) <= 1 ? SPARK_W : SPARK_G;
      if (x > 2 && x < N - 3 && y + d > 2 && y + d < N - 3) out[(y + d) * N + x] = Math.abs(d) <= 1 ? SPARK_W : SPARK_G;
    }
  }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    // 1. Freshly stamped crimson star impression sitting near bottom-right
    const starGlow = Math.max(0, Math.sin(ph - 0.5));
    drawStarMark(110, 126, 26, 13, starGlow);

    // 2. Cheerful playful stamp hop & gentle tilt
    const hop = Math.max(0, Math.sin(ph)) * 12.0;
    const ox = 20;
    const oy = Math.round(22 - hop);
    for (let sy = 0; sy < SH; sy++) {
      const y = oy + sy;
      if (y < 2 || y >= N - 2) continue;
      for (let sx = 0; sx < SW; sx++) {
        const x = ox + sx;
        if (x < 2 || x >= N - 2) continue;
        const c = stampBuf[sy * SW + sx];
        if (c) out[y * N + x] = c;
      }
    }

    // Crisp glints around the freshly stamped red star
    sparkle(138, 120, starGlow * 5.2);
    sparkle(92, 138, Math.max(0, Math.sin(ph * 2 + 1.2)) * 4.0);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_stamp_seal_hi;
},
function(){
const stat_compass_draw_hi = (() => {
  // 学習用コンパス 12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt) {
    const t = clamp(v + bayer(x, y) * amt, 0, 0.9999);
    return ramp[Math.floor(t * ramp.length)];
  }
  function dSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t, sx: ax + dx * t, sy: ay + dy * t };
  }

  const STEEL = ["#303d52", "#52647e", "#7e92ac", "#aec0d4", "#d6e2ee", "#f2f8ff", "#ffffff"].map(hex);
  const BLUE = ["#102a60", "#1a469a", "#2a6cd0", "#549ef2", "#9ad0ff"].map(hex);
  const PENCIL_Y = ["#784c0c", "#b87814", "#e6ae22", "#ffd646", "#fff09c"].map(hex);
  const WOOD = ["#6e4422", "#b07644", "#dcb080", "#f4d6b4"].map(hex);
  const ERASER = ["#7c283e", "#c8566e", "#f48ea2", "#ffc6d0"].map(hex);
  const BRASS = ["#5a3e16", "#9a6c24", "#d6a43e", "#ffe084"].map(hex);
  const ARC_DOT = [hex("#6cb2f2"), hex("#a4d4ff")];
  const OUT_D = hex("#141c32"), OUT_M = hex("#263858");

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    // Subtle rocking circle-drawing motion
    const spread = Math.sin(ph) * 0.08;
    const headX = 78 + Math.sin(ph) * 2.5, headY = 44;
    const leftTipX = 50 - spread * 24, leftTipY = 132;
    const rightTipX = 112 + spread * 28, rightTipY = 131;

    // 1. Crisp circular dotted arc drawn cleanly beneath compass pencil tip
    const arcProg = (f / FRAMES);
    for (let k = 0; k <= 24; k++) {
      const a = 0.25 + k * 0.11;
      const px = Math.round(leftTipX + (k / 24) * (rightTipX - leftTipX + 18) - 8);
      const tNorm = (k / 24) - 0.5;
      const py = Math.round(134 + (1 - 4 * tNorm * tNorm) * 11.5);
      if (px > 20 && px < 144 && py > 120 && py < 150) {
        const show = Math.sin((a - arcProg * Math.PI * 2)) > -0.15;
        if (show) {
          out[py * N + px] = ARC_DOT[k & 1];
          out[py * N + px + 1] = ARC_DOT[0];
        }
      }
    }

    const occ = new Uint8Array(N * N);
    const colBuf = new Uint32Array(N * N);

    // 2. Curved metal adjustment bow strut between legs (y ~ 82)
    const midLX = headX + (leftTipX - headX) * 0.48, midLY = headY + (leftTipY - headY) * 0.48;
    const midRX = headX + (rightTipX - headX) * 0.48, midRY = headY + (rightTipY - headY) * 0.48;
    for (let y = 78; y <= 94; y++) {
      for (let x = 52; x <= 112; x++) {
        const s = dSeg(x, y, midLX, midLY, midRX, midRY + 2);
        if (s.d <= 3.0) {
          colBuf[y * N + x] = pick(STEEL, 0.56 - (y - midLY) * 0.08, x, y, 0.04);
          occ[y * N + x] = 1;
        }
      }
    }

    // 3. Left brushed stainless leg tapering to sharp steel needle point
    for (let y = 38; y <= 138; y++) {
      for (let x = 36; x <= 90; x++) {
        const s = dSeg(x, y, headX - 4, headY + 4, leftTipX + 2, leftTipY - 12);
        const w = 6.8 * (1 - s.t * 0.58);
        if (s.d <= w) {
          const brush = (hash(Math.round(s.t * 40), x) - 0.5) * 0.04;
          const side = (x - s.sx) / w;
          let l = 0.68 - side * 0.30 + brush;
          if (side < -0.5) l += 0.14;
          colBuf[y * N + x] = pick(STEEL, l, x, y, 0.05);
          occ[y * N + x] = 1;
        }
        // Sharp metal needle tip
        const ns = dSeg(x, y, leftTipX + 2, leftTipY - 12, leftTipX, leftTipY + 4);
        if (ns.d <= 2.4 * (1 - ns.t * 0.85)) {
          colBuf[y * N + x] = pick(STEEL, 0.82 - ns.t * 0.28, x, y, 0.03);
          occ[y * N + x] = 1;
        }
      }
    }

    // 4. Right steel leg + clamped short yellow wooden pencil
    for (let y = 38; y <= 122; y++) {
      for (let x = 70; x <= 120; x++) {
        const s = dSeg(x, y, headX + 4, headY + 4, rightTipX - 6, rightTipY - 34);
        const w = 6.8 * (1 - s.t * 0.42);
        if (s.d <= w) {
          const side = (x - s.sx) / w;
          colBuf[y * N + x] = pick(STEEL, 0.60 - side * 0.30, x, y, 0.05);
          occ[y * N + x] = 1;
        }
      }
    }

    // Short yellow hex pencil clamped to right leg (tilts nicely with right leg)
    const pTopX = rightTipX - 24, pTopY = 66;
    for (let y = 58; y <= 138; y++) {
      for (let x = 78; x <= 130; x++) {
        const s = dSeg(x, y, pTopX, pTopY, rightTipX, rightTipY);
        const len = Math.hypot(rightTipX - pTopX, rightTipY - pTopY);
        const along = s.t * len;
        const side = ((x - pTopX) * (rightTipY - pTopY) - (y - pTopY) * (rightTipX - pTopX)) / len;
        const u = side / 5.4;
        if (s.d <= 5.6 && s.t >= 0 && s.t <= 1) {
          if (along < 9) {
            colBuf[y * N + x] = pick(ERASER, 0.72 - u * 0.26, x, y, 0.04);
          } else if (along < 16) {
            const rib = (Math.round(along) % 3 === 0) ? -0.15 : 0.1;
            colBuf[y * N + x] = pick(STEEL, 0.68 - u * 0.24 + rib, x, y, 0.04);
          } else if (along < len - 15) {
            const facet = u < -0.32 ? 0.18 : u > 0.32 ? -0.22 : 0;
            colBuf[y * N + x] = pick(PENCIL_Y, 0.66 - u * 0.12 + facet, x, y, 0.04);
          } else {
            const coneT = (along - (len - 15)) / 15;
            if (Math.abs(side) > 5.4 * (1 - coneT)) continue;
            colBuf[y * N + x] = coneT > 0.70 ? OUT_D : pick(WOOD, 0.74 - u * 0.20, x, y, 0.04);
          }
          occ[y * N + x] = 1;
        }
      }
    }

    // Blue plastic clamp collar holding the pencil on right leg
    const clX = rightTipX - 11, clY = 98;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (Math.abs(dx) <= 9 && Math.abs(dy) <= 5) {
          colBuf[(clY + dy) * N + Math.round(clX + dx)] = pick(BLUE, 0.66 - dy * 0.06 - dx * 0.02, dx, dy, 0.04);
          occ[(clY + dy) * N + Math.round(clX + dx)] = 1;
        }
      }
    }
    // Small brass thumbscrew protruding right of clamp
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = 10; dx <= 15; dx++) {
        colBuf[(clY + dy) * N + Math.round(clX + dx)] = pick(BRASS, 0.72 - dy * 0.14, dx, dy, 0.04);
        occ[(clY + dy) * N + Math.round(clX + dx)] = 1;
      }
    }

    // 5. Blue molded knurled top handle knob & rounded pivot gear housing
    for (let y = 18; y <= 58; y++) {
      for (let x = 62; x <= 96; x++) {
        const dx = x - headX;
        // Top knurled handle stem (y: 19..38)
        if (y >= 19 && y <= 38 && Math.abs(dx) <= 4.8) {
          const rib = ((y % 2 === 0) ? 0.08 : -0.06);
          colBuf[y * N + x] = pick(BLUE, 0.68 - dx * 0.08 + rib, x, y, 0.04);
          occ[y * N + x] = 1;
        }
        // Rounded pivot gear head disk
        const d = Math.hypot(dx / 12.2, (y - headY) / 11.4);
        if (d <= 1.0) {
          let l = 0.68 - (dx / 12) * 0.24 - ((y - headY) / 11) * 0.24;
          if (d < 0.34) {
            colBuf[y * N + x] = pick(STEEL, 0.80 - dx * 0.08 - (y - headY) * 0.08, x, y, 0.04);
          } else {
            if (d > 0.82) l -= 0.16;
            colBuf[y * N + x] = pick(BLUE, l, x, y, 0.05);
          }
          occ[y * N + x] = 1;
        }
      }
    }

    // Selective crisp outline
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = colBuf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = (y > 96 || occ[i - N]) ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_compass_draw_hi;
},
function(){
const stat_book_stand_hi = (() => {
  // 青いブックエンド 12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt) {
    const t = clamp(v + bayer(x, y) * amt, 0, 0.9999);
    return ramp[Math.floor(t * ramp.length)];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  const METAL_B = ["#102658", "#183b84", "#2456b8", "#3b7be0", "#68a8f6", "#a4d4ff"].map(hex);
  const BOOK_R = ["#4a101e", "#7a1a28", "#aa2836", "#d2424a", "#ee6c6c", "#ff9e96"].map(hex);
  const BOOK_Y = ["#5e3e0c", "#986614", "#cc921e", "#f0be38", "#ffe06e", "#fff2a8"].map(hex);
  const BOOK_G = ["#103828", "#185a3d", "#268052", "#3da66c", "#6ec890", "#a6e6ba"].map(hex);
  const GOLD = ["#7a5010", "#b87e1c", "#eab438", "#ffe47c", "#fff8c8"].map(hex);
  const PAGES = ["#a49c8c", "#cfc6b4", "#ebe2ce", "#faf4e6"].map(hex);
  const RIBBON = ["#6a0e1a", "#aa1e2b", "#de3a42", "#ff726a"].map(hex);
  const OUT_D = hex("#101b36"), OUT_M = hex("#1f345e"), OUT_L = hex("#3a5a96");

  function drawBook(occ, colBuf, xBotL, yBot, w, h, tilt, ramp, bandYs, hasPlate, hasRibbon, ribbonSway) {
    // Draw angled hardcover spine with rounded top/bottom hubs, cloth weave, gold foil bands & top fanned pages
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let v = -8; v <= h + 2; v++) {
      for (let u = -2; u <= w + 10; u++) {
        const px = Math.round(xBotL + u * ca + (h - v) * sa);
        const py = Math.round(yBot - (h - v) * ca + u * sa);
        if (px < 4 || px >= N - 4 || py < 4 || py >= N - 4) continue;
        if (v < 0) {
          // Subtle top fanned cream pages peeking
          if (u >= 2 && u <= w - 1 && v >= -4) {
            colBuf[py * N + px] = pick(PAGES, 0.72 + ((u % 2) ? 0.14 : -0.10), px, py, 0.04);
            occ[py * N + px] = 1;
          }
          continue;
        }
        if (u >= 0 && u < w && v >= 0 && v <= h) {
          const nu = (u / w) * 2 - 1;
          let l = 0.64 - nu * 0.22 - Math.abs(nu) * 0.14 + (((px + py) & 1) ? 0.018 : -0.018);
          // Raised horizontal spine cords / ridges & double gold foil bands
          let isGold = false;
          for (const by of bandYs) {
            if (Math.abs(v - by) < 1.4 || Math.abs(v - (by + 4.2)) < 1.1) { isGold = true; l += (v < by ? 0.16 : -0.06); }
            else if (Math.abs(v - (by + 5.8)) < 0.9) l -= 0.22;
          }
          // Subtle blank cream/gold spine plate near upper-middle
          if (hasPlate && u > 5 && u < w - 5 && v > 22 && v < 40) {
            const pEdge = u === 6 || u === w - 6 || v === 23 || v === 39;
            colBuf[py * N + px] = pEdge ? GOLD[1] : pick(PAGES, 0.88 - nu * 0.1, px, py, 0.03);
          } else {
            // Subtle vertical edge hinge groove
            if (u === 2 || u === w - 3) l -= 0.20;
            if (v < 3 || v > h - 3) l -= 0.16;
            colBuf[py * N + px] = isGold ? pick(GOLD, l + 0.14, px, py, 0.04) : pick(ramp, l, px, py, 0.06);
          }
          occ[py * N + px] = 1;
        } else if (u >= w && u <= w + 5 && v >= 3 && v <= h - 1) {
          // Subtle shaded side board cover edge peeking right
          colBuf[py * N + px] = pick(ramp, 0.24 - (u - w) * 0.02, px, py, 0.04);
          occ[py * N + px] = 1;
        }
      }
    }
    if (hasRibbon) {
      // Draping red silk bookmark ribbon peeking out the top of middle book
      const rx0 = Math.round(xBotL + w * 0.52 + h * sa);
      const ry0 = Math.round(yBot - h * ca);
      for (let t = 0; t <= 16; t++) {
        const rx = rx0 - t * 0.35 + ribbonSway * (t / 16) * (t / 16);
        const ry = ry0 - 6 + t * 0.7;
        for (let dx = -2; dx <= 2; dx++) {
          const px = Math.round(rx + dx), py = Math.round(ry);
          if (px > 4 && px < N - 4 && py > 4 && py < N - 4) {
            colBuf[py * N + px] = pick(RIBBON, 0.72 - dx * 0.14 - t * 0.015, px, py, 0.04);
            occ[py * N + px] = 1;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    const occ = new Uint8Array(N * N);
    const colBuf = new Uint32Array(N * N);

    // 1. Subtle cozy rhythmic lean/sway of the 3 hardcover books
    const lean = Math.sin(ph) * 0.022;
    const ribSw = Math.sin(ph + 0.6) * 4.5;

    // Book 1: crimson leaning slightly right against yellow book
    drawBook(occ, colBuf, 28, 128, 22, 92, -0.14 + lean, BOOK_R, [14, 74], false, false, 0);
    // Book 2: tall warm gold-ochre hardcover with silk ribbon bookmark
    drawBook(occ, colBuf, 54, 128, 24, 102, -0.04 + lean * 0.7, BOOK_Y, [16, 48, 84], true, true, ribSw);
    // Book 3: forest emerald hardcover resting upright against metal bookend
    drawBook(occ, colBuf, 83, 128, 23, 96, 0.0 + lean * 0.4, BOOK_G, [15, 78], true, false, 0);

    // 2. Sturdy royal-blue L-shaped painted metal bookend (bottom plate + right upright support + perspective back flange)
    const sheenY = 24 + (f / FRAMES) * 120;
    const sideBack = [[111, 40], [134, 34], [138, 120], [138, 131], [116, 136], [111, 128]];
    for (let y = 32; y <= 138; y++) {
      for (let x = 108; x <= 142; x++) {
        if (!inside(sideBack, x + 0.5, y + 0.5)) continue;
        const isTop = y < 41 && x >= 111 && x <= 135;
        let l = isTop ? 0.80 : 0.42 - (x - 111) * 0.01 - (y - 38) * 0.002;
        // Ribbed horizontal stamping grooves on side face for realism
        if (x > 115 && x < 134 && (y === 68 || y === 88 || y === 108)) l -= 0.14;
        if (Math.abs((y + x * 0.5) - (sheenY + 60)) < 6) l += 0.24;
        colBuf[y * N + x] = pick(METAL_B, l, x, y, 0.05);
        occ[y * N + x] = 1;
      }
    }
    // Front vertical bookend plate lip
    for (let y = 40; y <= 136; y++) {
      for (let x = 108; x <= 116; x++) {
        let l = 0.68 - (x - 108) * 0.045 - (y - 40) * 0.002;
        if (x <= 110) l += 0.16;
        if (Math.abs(y - sheenY) < 6) l += 0.26;
        colBuf[y * N + x] = pick(METAL_B, l, x, y, 0.05);
        occ[y * N + x] = 1;
      }
    }
    // Heavy flat bottom base lip sliding cleanly underneath the 3 books
    for (let y = 128; y <= 137; y++) {
      for (let x = 22; x <= 138; x++) {
        if (y === 137 && (x < 24 || x > 136)) continue;
        let l = 0.68 - (y - 128) * 0.048 - (x - 22) * 0.0022;
        if (y === 128 || y === 129) l = 0.88;
        if (y >= 135) l -= 0.18;
        if (Math.abs(x - sheenY) < 7) l += 0.22;
        colBuf[y * N + x] = pick(METAL_B, l, x, y, 0.045);
        occ[y * N + x] = 1;
      }
    }

    // Crisp selective colored outline
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = colBuf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = (y > 108 || occ[i - N]) ? OUT_D : y < 44 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_book_stand_hi;
}
]);
