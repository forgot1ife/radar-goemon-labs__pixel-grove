window.pixelBatch("7031-mono",[
function(){
const woven_burlap_roll_mono = (() => {
  // 素朴な茶色の麻布ロール素材　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setB(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) base[yi * S + xi] = v;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }

  // Cast shadow resting beneath wider burlap roll (~80% occupancy!)
  for (let y = 110; y <= 132; y++) {
    for (let x = 14; x <= 142; x++) {
      const r = Math.hypot((x - 78) / 62, (y - 121) / 9.5);
      if (r < 1.0 && bayer(x, y) < (1 - r) * 0.65) setB(x, y, 2);
    }
  }

  // Main cylindrical burlap roll lying horizontally (x: 34..140, cy: 74, ry: 34)
  const cy0 = 74, ry = 34;
  for (let y = 37; y <= 111; y++) {
    for (let x = 34; x <= 144; x++) {
      const rightEdge = 131 + Math.sqrt(Math.max(0, 1 - Math.pow((y - cy0) / ry, 2))) * 10;
      const dy = y - cy0;
      if (Math.abs(dy) > ry || x > rightEdge) continue;

      const u = (x - 36) / 104;
      const v = (dy + ry) / (ry * 2);
      const cylZ = Math.sqrt(Math.max(0, 1 - Math.pow(dy / ry, 2)));

      if (Math.abs(dy) > ry - 2.8 || x > rightEdge - 2.7) {
        setB(x, y, 2); continue;
      }

      // Authentic coarse woven burlap warp-and-weft basket-weave cross-hatching!
      const mappedY = Math.asin(clamp(dy / ry, -0.99, 0.99)) * 24 + 44;
      const cellX = Math.floor(x / 4);
      const cellY = Math.floor(mappedY / 4);
      const lx = x % 4;
      const ly = Math.floor(mappedY) % 4;
      const checker = (cellX + cellY) & 1;
      const groove = checker ? (ly === 0 || lx === 3) : (lx === 0 || ly === 3);

      let tone = 0.14 + Math.pow(v, 1.3) * 0.62 + u * 0.12 - cylZ * 0.10;
      if (v < 0.22) tone -= 0.08;
      if (v > 0.78) tone += 0.16;

      // Tied dark hemp cord band wrapping cylinder around x=72..80
      if (x >= 72 && x <= 80) {
        if (x === 72 || x === 80) setB(x, y, 2);
        else {
          const twist = (((x + y) % 5) === 0);
          setB(x, y, (twist || bayer(x, y) < 0.68 + v * 0.24) ? 2 : 1);
        }
        continue;
      }
      if (x >= 81 && x <= 84) tone += 0.22;
      if (v < 0.09 && !groove) { setB(x, y, 1); continue; }

      const weaveBias = groove ? 0.36 : (checker ? -0.10 : 0.04);
      setB(x, y, bayer(x, y) < clamp(tone + weaveBias, 0.05, 0.94) ? 2 : 1);
    }
  }

  // Left circular spiral coil end face (centered at 37, 74; rx: 21, ry: 34)
  const fCx = 37, fCy = 74, fRx = 21, fRy = 34;
  for (let y = fCy - fRy - 2; y <= fCy + fRy + 2; y++) {
    for (let x = fCx - fRx - 2; x <= fCx + fRx + 2; x++) {
      const u = (x - fCx) / fRx, v = (y - fCy) / fRy;
      const r = Math.hypot(u, v);
      if (r > 1.0) continue;
      if (r > 0.89) { setB(x, y, 2); continue; }

      const ang = Math.atan2(v, u);
      const spCoord = r * 4.5 + (ang / (Math.PI * 2));
      const frac = ((spCoord % 1) + 1) % 1;
      if (r < 0.20) setB(x, y, r < 0.14 ? 2 : (bayer(x, y) < 0.72 ? 2 : 1));
      else if (frac < 0.30) setB(x, y, 2);
      else {
        const shade = 0.18 + (u + v) * 0.22 + (frac > 0.75 ? 0.22 : 0);
        const rawSpeck = ((x * 7 + y * 13) & 7) === 0;
        setB(x, y, (rawSpeck || bayer(x, y) < clamp(shade, 0.06, 0.84)) ? 2 : 1);
      }
    }
  }

  function drawFlapAndFringe(sway) {
    // Unrolled lower burlap sheet extending beneath cylinder toward right
    for (let y = 102; y <= 117; y++) {
      const v = (y - 102) / 15;
      const shift = Math.round(v * sway);
      const x0 = 34 + shift;
      const x1 = 131 - Math.round(v * 2) + shift;
      for (let x = x0; x <= x1; x++) {
        if (x < x0 + 2 || x > x1 - 2 || y === 117) { px(x, y, K); continue; }
        const cell = ((Math.floor(x / 4) + Math.floor(y / 4)) & 1);
        const groove = cell ? (y % 4 === 0) : (x % 4 === 0);
        const dens = 0.26 + v * 0.24 + (groove ? 0.34 : 0);
        px(x, y, bayer(x, y) < clamp(dens, 0.08, 0.92) ? K : W);
      }
    }
    // Rustic fringe threads dangling off lower hem
    for (let x = 36; x <= 128; x += 4) {
      const tLen = 5 + ((x * 7) % 5);
      const tSway = Math.round(sway * (0.6 + ((x % 3) * 0.2)));
      for (let dy = 0; dy <= tLen; dy++) {
        const fx = x + Math.round((dy / tLen) * tSway);
        const fy = 117 + dy;
        px(fx - 1, fy, K); px(fx, fy, dy % 2 === 0 ? W : K); px(fx + 1, fy, K);
      }
    }
    // Curling loose end tongue on right front curve
    for (let dy = 0; dy <= 16; dy++) {
      const v = dy / 16;
      const rx0 = 96 + Math.round(v * 6 + sway * v * 0.5);
      const rx1 = 113 + Math.round(v * 3 + sway * v * 0.5);
      for (let x = rx0; x <= rx1; x++) {
        const y = 90 + dy;
        if (x === rx0 || x === rx1 || dy === 16) px(x, y, K);
        else {
          const groove = ((x % 4 === 0) || (y % 4 === 0));
          px(x, y, groove || bayer(x, y) < 0.24 + v * 0.25 ? K : W);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    drawFlapAndFringe(Math.sin(phase) * 2.4);
    for (let i = 0; i < 2; i++) {
      const p = ((t / 48) + i * 0.5) % 1;
      const mx = Math.round(28 + i * 94 + Math.sin(p * Math.PI * 2) * 5);
      const my = Math.round(50 - p * 18 + i * 24);
      if (Math.sin(p * Math.PI) > 0.35) {
        px(mx - 1, my, K); px(mx + 1, my, K); px(mx, my - 1, K); px(mx, my + 1, K); px(mx, my, W);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_burlap_roll_mono;
},
function(){
const frost_feather_quiver_mono = (() => {
  // 雪羽根の矢が収まる青い矢筒　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setB(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) base[yi * S + xi] = v;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }

  // Diagonal quiver frame: closed toe bottom-left -> open mouth + 4 lush white feathers top-right!
  const pivX = 76, pivY = 82;
  const ang = 0.65; // +0.65 rad rotates local -Y (mouth) UP-RIGHT & +Y (toe) DOWN-LEFT!
  const ca = Math.cos(-ang), sa = Math.sin(-ang);

  function toLocal(x, y) {
    const dx = x - pivX, dy = y - pivY;
    return [dx * ca - dy * sa, dx * sa + dy * ca];
  }

  // 1. Subtle decorative carrying strap loop arching behind left side
  for (let y = 52; y <= 118; y++) {
    for (let x = 22; x <= 76; x++) {
      const [lx, ly] = toLocal(x, y);
      if (lx < -17 && lx > -31 && ly > -12 && ly < 36) {
        const d = Math.hypot((lx + 18) / 11, (ly - 12) / 22);
        if (d > 0.65 && d < 1.0) {
          setB(x, y, (d > 0.90 || d < 0.73) ? 2 : (bayer(x, y) < 0.55 ? 2 : 1));
        }
      }
    }
  }

  // 2. Draw 4 plush white fanning feathered arrow fletchings emerging cleanly from quiver mouth!
  const arrows = [
    { offX: -14, tilt: -0.28, len: 42, w: 9.0 },
    { offX: -4,  tilt: -0.09, len: 46, w: 9.6 },
    { offX: 5,   tilt: 0.10,  len: 44, w: 9.4 },
    { offX: 14,  tilt: 0.28,  len: 40, w: 9.0 }
  ];

  // Iterate full upper-right quadrant so ZERO feathers ever clip!
  for (const ar of arrows) {
    const aCa = Math.cos(-ar.tilt), aSa = Math.sin(-ar.tilt);
    for (let y = 10; y <= 90; y++) {
      for (let x = 58; x <= 146; x++) {
        const [lx0, ly0] = toLocal(x, y);
        const ax0 = lx0 - ar.offX;
        const ay0 = ly0 + 18; // anchor near quiver mouth (ly=-18)
        const fx = ax0 * aCa - ay0 * aSa;
        const fy = ax0 * aSa + ay0 * aCa;
        if (fy >= 0 || fy < -ar.len) continue;
        const u = (-fy) / ar.len; // 0 mouth -> 1 feathery tip
        const halfW = ar.w * Math.sin(Math.pow(u, 0.55) * Math.PI * 0.92);
        const afx = Math.abs(fx);
        if (afx > halfW) continue;

        if (afx > halfW - 1.9 || u > 0.94) { setB(x, y, 2); continue; }
        if (afx < 1.15) { setB(x, y, fx > 0 ? 2 : 1); continue; }
        const barb = ((Math.round(-fy + afx * 1.4)) % 5 === 0) && afx > 2.0;
        const shade = fx > 2.0 ? 0.22 : 0.03;
        setB(x, y, (barb || bayer(x, y) < shade) ? 2 : 1);
      }
    }
  }

  // 3. Main icy leather quiver cylinder with dark cuffs & crisp white 6-point snowflake!
  for (let y = 26; y <= 144; y++) {
    for (let x = 18; x <= 126; x++) {
      const [lx, ly] = toLocal(x, y);
      if (ly < -22 || ly > 59) continue;

      const v = (ly + 22) / 81;
      const halfW = v < 0.85 ? (22.5 - v * 7.5) : (16.1 * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.85) / 0.15, 2))));
      const ax = Math.abs(lx);
      if (ax > halfW) continue;

      if (ax > halfW - 2.6 || ly < -19.5 || v > 0.96) { setB(x, y, 2); continue; }
      const u = lx / Math.max(1, halfW);

      // Mouth collar cuff
      if (ly < -11) {
        if (ly > -13.2) setB(x, y, 2);
        else if (u < -0.25) setB(x, y, 1);
        else setB(x, y, bayer(x, y) < 0.28 + (u + 1) * 0.26 ? 2 : 1);
        continue;
      }

      // Dark center emblem cuff band with blazing crisp 6-point white snowflake!
      if (ly >= 4 && ly <= 26) {
        if (ly < 6.2 || ly > 23.8) { setB(x, y, 2); continue; }
        const sx = lx, sy = ly - 15;
        const sr = Math.hypot(sx, sy);
        const sa0 = Math.atan2(sy, sx);
        const isMain = sr <= 8.4 && Math.abs(Math.sin(sa0 * 3)) * sr < 1.15;
        const isBarb = sr >= 4.0 && sr <= 7.0 && Math.abs(Math.sin((sa0 + 0.52) * 3)) < 0.24;
        if (isMain || isBarb || sr < 2.3) setB(x, y, 1);
        else {
          const hatch = ((x + y) % 5 === 0) && u > -0.1;
          setB(x, y, (hatch || bayer(x, y) < 0.72 + u * 0.22) ? 2 : 1);
        }
        continue;
      }

      // Bottom rounded leather toe cap
      if (ly > 40) {
        if (ly < 42.2) setB(x, y, 2);
        else setB(x, y, bayer(x, y) < 0.58 + u * 0.30 ? 2 : 1);
        continue;
      }

      // Smooth frosty icy leather body with crisp upper-left highlight stripe
      let dens = 0.24 + (u + 0.85) * 0.30;
      if (u > -0.68 && u < -0.35) dens = 0.04;
      if (u > 0.45) dens += 0.22;
      if (Math.abs(ax - (halfW - 4.2)) < 0.9 && ((Math.round(ly) & 3) < 2)) dens = 0.95;
      setB(x, y, bayer(x, y) < clamp(dens, 0.02, 0.92) ? 2 : 1);
    }
  }

  // Drifting cold crystalline frost motes around arrow feathers
  const flakes = [
    { x: 128, y: 26, ph: 0.0 },
    { x: 134, y: 58, ph: 1.7 },
    { x: 96,  y: 18, ph: 3.1 },
    { x: 64,  y: 44, ph: 4.4 },
    { x: 46,  y: 96, ph: 2.4 }
  ];
  function drawFlake(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(cx + i, cy - 1, K); px(cx + i, cy + 1, K);
      px(cx - 1, cy + i, K); px(cx + 1, cy + i, K);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
    px(cx - 1, cy, W); px(cx + 1, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.fill(0);

    const bob = Math.round(Math.sin(phase) * 1.4);
    for (let y = 6; y < S - 6; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= S) continue;
      for (let x = 6; x < S - 6; x++) {
        const v = base[sy * S + x];
        if (v) out[y * S + x] = v === 2 ? K : W;
      }
    }

    for (const fl of flakes) {
      const p = Math.sin(phase + fl.ph);
      const fx = fl.x + Math.round(Math.cos(phase + fl.ph) * 4);
      const fy = fl.y - Math.round(p * 6);
      const sz = p > 0.2 ? 4 : (p > -0.35 ? 2 : 1);
      if (sz >= 2) drawFlake(fx, fy, sz);
      else { px(fx, fy, W); px(fx + 1, fy, K); }
    }
    if (Math.sin(phase * 2) > 0.72) drawFlake(67, 91 + bob, 4);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_feather_quiver_mono;
},
function(){
const origami_jumping_frog_mono = (() => {
  // ぴょんと跳ねる折り紙カエル　12fps・36コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }
  function line(ax, ay, bx, by, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * (i / n), y = ay + (by - ay) * (i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); }
    }
  }

  // Ultra-fast scanline polygon fill + crisp ink edge stroke (<0.4ms total per frame!)
  function fillFacet(pts, shadeFn, borderW = 2) {
    let minY = S, maxY = 0;
    for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    const n = pts.length;
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(S - 5, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[j][0] + (y - yj) * (pts[i][0] - pts[j][0]) / (yi - yj));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(4, Math.floor(xs[k])), x1 = Math.min(S - 5, Math.ceil(xs[k + 1]));
        const row = y * S;
        for (let x = x0; x <= x1; x++) out[row + x] = shadeFn(x, y);
      }
    }
    for (let i = 0; i < n; i++) line(pts[i][0], pts[i][1], pts[(i + 1) % n][0], pts[(i + 1) % n][1], K, borderW);
  }

  // Distinct crisp architectural paper-fold tones!
  const paperWhite = (x, y) => (bayer(x, y) < 0.04 ? K : W);
  const paperLight = (x, y) => (bayer(x, y) < 0.18 ? K : W);
  const paperMid   = (x, y) => (((x - y) % 6 === 0) || bayer(x, y) < 0.36 ? K : W);
  const paperShade = (x, y) => (((x + y) % 5 === 0) || bayer(x, y) < 0.62 ? K : W);
  const paperDeep  = (x, y) => (((x + y) % 4 === 0) || bayer(x, y) < 0.78 ? K : W);

  return function(frame = 0) {
    const t = ((frame % 36) + 36) % 36;
    out.fill(0);

    // Smooth bouncy spring jump curve: crouch -> explosive spring leap -> settle
    let jumpY = 0, squash = 0, legStretch = 0;
    if (t >= 6 && t <= 13) {
      squash = Math.sin(((t - 6) / 7) * Math.PI) * 9;
    } else if (t >= 14 && t <= 26) {
      const u = (t - 14) / 12;
      jumpY = -Math.sin(u * Math.PI) * 35;
      legStretch = Math.sin(u * Math.PI);
    } else if (t >= 27 && t <= 33) {
      squash = Math.sin(((t - 27) / 6) * Math.PI) * 5;
    } else {
      // Gentle living paper breath during pause frames
      squash = Math.sin((t / 6) * Math.PI) * 1.2;
    }

    const by = Math.round(jumpY + squash);
    const sx = Math.round(squash * 0.45);

    // Ground cast shadow directly under frog
    const shScale = clamp(1 - Math.abs(jumpY) / 56, 0.36, 1);
    const shRx = 56 * shScale, shRy = 5.5 * shScale;
    for (let y = 116; y <= 130; y++) {
      for (let x = 18; x <= 142; x++) {
        const r = Math.hypot((x - 79) / shRx, (y - 123) / shRy);
        if (r < 1.0 && bayer(x, y) < (1 - r) * 0.62) px(x, y, K);
      }
    }

    // Crisp comic jump motion arcs trailing beneath leap
    if (jumpY < -10) {
      for (const mx of [32, 62, 108]) {
        line(mx, 118, mx - 3, 118 - Math.round(Math.abs(jumpY) * 0.46), K, 1);
      }
    }

    // Key geometric origami vertices (facing RIGHT!)
    const snout   = [132 + sx, 81 + by - Math.round(legStretch * 4)];
    const crown   = [95, 50 + by - Math.round(legStretch * 3)];
    const neck    = [76, 60 + by];
    const rump    = [39, 88 + by + Math.round(legStretch * 6)];
    const bellyF  = [103, 102 + by - Math.round(legStretch * 3)];
    const bellyB  = [56, 108 + by + Math.round(legStretch * 2)];
    const footF   = [119 + Math.round(legStretch * 6), 116 + Math.round(jumpY * 0.85)];
    const kneeB   = [23 - Math.round(legStretch * 10), 91 + by + Math.round(legStretch * 14)];
    const heelB   = [47 - Math.round(legStretch * 8), 115 + Math.round(jumpY * 0.72)];
    const toeB    = [17 - Math.round(legStretch * 11), 116 + Math.round(jumpY * 0.65)];

    fillFacet([[50, 96 + by], [34, 82 + by], [28, 108 + by]], paperDeep, 2);
    fillFacet([[94, 89 + by], [116 + Math.round(legStretch * 4), 102 + Math.round(jumpY * 0.85)], [106, 108 + Math.round(jumpY * 0.85)]], paperShade, 2);
    fillFacet([neck, bellyF, bellyB, rump], paperShade, 2);
    fillFacet([crown, snout, bellyF, neck], paperMid, 2);

    const upperLeg = [rump, [47, 72 + by + Math.round(legStretch * 4)], kneeB, [48, 104 + by + Math.round(legStretch * 6)]];
    const lowerLeg = [kneeB, heelB, [42, 109 + Math.round(jumpY * 0.8)], [24, 96 + by + Math.round(legStretch * 11)]];
    const footPad  = [heelB, toeB, [26, 118 + Math.round(jumpY * 0.65)], [52, 117 + Math.round(jumpY * 0.72)]];
    fillFacet(lowerLeg, paperDeep, 2);
    fillFacet(upperLeg, paperLight, 2);
    fillFacet(footPad, paperMid, 2);

    fillFacet([rump, neck, crown, [76, 86 + by]], paperWhite, 2);
    fillFacet([crown, snout, [88, 78 + by], neck], paperWhite, 2);

    const fLegTop = [[90, 82 + by], [105, 83 + by], [114, 107 + Math.round(jumpY * 0.85)], [102, 105 + Math.round(jumpY * 0.85)]];
    const fFoot   = [[103, 107 + Math.round(jumpY * 0.85)], footF, [123 + Math.round(legStretch * 5), 119 + Math.round(jumpY * 0.85)], [108, 116 + Math.round(jumpY * 0.85)]];
    fillFacet(fLegTop, paperLight, 2);
    fillFacet(fFoot, paperWhite, 2);

    line(crown[0] - 2, crown[1] + 2, snout[0] - 6, snout[1], W, 1);
    line(rump[0] + 5, rump[1] - 2, neck[0], neck[1] + 2, W, 1);

    // Crisp folded eye dot
    const ex = 105, ey = 72 + by;
    px(ex, ey, K); px(ex + 1, ey, K); px(ex, ey + 1, K); px(ex + 1, ey + 1, K);
    px(ex - 1, ey - 1, W);

    if (t >= 13 && t <= 16) {
      const r = 6 - (t - 13);
      for (let i = -r; i <= r; i++) { px(24 + i, 110, K); px(24, 110 + i, K); }
      px(24, 110, W);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return origami_jumping_frog_mono;
},
function(){
const parry_timing_spark_ui_mono = (() => {
  // ジャスト防御の交差盾剣UI　12fps・24コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px0, py0, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px0 - ax) * dx + (py0 - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px0 - (ax + dx * t), py0 - (ay + dy * t));
  }
  function ptInPoly(px0, py0, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py0) !== (yj > py0)) && (px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px0, py0, pts) {
    let d = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px0, py0, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return ptInPoly(px0, py0, pts) ? d : -d;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }

  function bakePoly(buf, pts, fn, edgeW = 2.6) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (const [qx, qy] of pts) {
      if (qx < minX) minX = qx; if (qx > maxX) maxX = qx;
      if (qy < minY) minY = qy; if (qy > maxY) maxY = qy;
    }
    for (let y = Math.max(4, Math.floor(minY) - 1); y <= Math.min(S - 5, Math.ceil(maxY) + 1); y++) {
      for (let x = Math.max(4, Math.floor(minX) - 1); x <= Math.min(S - 5, Math.ceil(maxX) + 1); x++) {
        const d = polyDist(x, y, pts);
        if (d < 0) continue;
        buf[y * S + x] = d < edgeW ? 2 : fn(x, y);
      }
    }
  }

  // 1. Precompute heraldic kite shield buffer (~82% composition width with sword!)
  const shieldBuf = new Uint8Array(S * S);
  const shOuter = [[48, 28], [80, 42], [75, 86], [47, 126], [18, 88], [16, 42]];
  const shLeft  = [[48, 35], [47, 115], [24, 85], [22, 46]];
  const shRight = [[48, 35], [74, 46], [69, 83], [47, 115]];
  bakePoly(shieldBuf, shOuter, (x, y) => bayer(x, y) < (x < 48 ? 0.14 : 0.48) ? 2 : 1, 2.8);
  bakePoly(shieldBuf, shLeft,  (x, y) => bayer(x, y) < 0.24 + (y - 35) * 0.002 ? 2 : 1, 1.8);
  bakePoly(shieldBuf, shRight, (x, y) => (((x + y) % 4 === 0) || bayer(x, y) < 0.68) ? 2 : 1, 1.8);
  for (const [rx, ry] of [[48, 34], [23, 48], [72, 48], [47, 119]]) {
    shieldBuf[ry * S + rx] = 1; shieldBuf[(ry + 1) * S + rx + 1] = 2;
  }

  // 2. Precompute forged diagonal broadsword buffer rising lower-center-right -> upper-right!
  const swordBuf = new Uint8Array(S * S);
  const blade = [[68, 102], [123, 27], [139, 18], [136, 36], [82, 112]];
  const guard = [[54, 96], [92, 115], [87, 123], [49, 104]];
  const grip  = [[67, 112], [77, 117], [62, 136], [52, 131]];
  bakePoly(swordBuf, blade, (x, y) => {
    const dx = x - 75, dy = y - 107;
    const side = dx * (-81) - dy * (59);
    if (Math.abs(side) < 110) return 2;
    return side > 0 ? (bayer(x, y) < 0.06 ? 2 : 1) : (bayer(x, y) < 0.46 ? 2 : 1);
  }, 2.4);
  bakePoly(swordBuf, grip, (x, y) => ((x + y) % 4 === 0 ? 1 : 2), 2.1);
  // Pommel cap
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    const r = Math.hypot(dx, dy);
    if (r <= 5.8) swordBuf[(134 + dy) * S + (56 + dx)] = r > 3.6 ? 2 : (dx < 0 && dy < 0 ? 1 : (bayer(56 + dx, 134 + dy) < 0.45 ? 2 : 1));
  }
  bakePoly(swordBuf, guard, (x, y) => (y < 107 ? 1 : (bayer(x, y) < 0.62 ? 2 : 1)), 2.2);

  // 3. Precompute 4 razor-sharp starburst frames (sleek crisp 4+4 spikes keeping sword & shield readable!)
  function bakeStar(scale) {
    const rad = Math.ceil(32 * scale) + 2;
    const sz = rad * 2 + 1;
    const buf = new Uint8Array(sz * sz);
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        const dx = x - rad, dy = y - rad;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const mainSp = Math.pow(Math.abs(Math.cos(a * 2)), 10.0) * (28 * scale);
        const diagSp = Math.pow(Math.abs(Math.cos(a * 2 - Math.PI * 0.5)), 12.0) * (20 * scale);
        const lim = 7.0 * scale + Math.max(mainSp, diagSp);
        if (r <= lim) {
          buf[y * sz + x] = r > lim - 2.3 ? 2 : 1;
        }
      }
    }
    return { buf, sz, rad };
  }
  const starFrames = [bakeStar(1.06), bakeStar(0.95), bakeStar(0.82), bakeStar(0.72)];

  function blit(src, ox, oy) {
    for (let y = 10; y < S - 10; y++) {
      const dy = y + oy;
      if (dy < 4 || dy >= S - 4) continue;
      const sr = y * S, dr = dy * S;
      for (let x = 10; x < S - 10; x++) {
        const v = src[sr + x];
        if (v) {
          const dx = x + ox;
          if (dx >= 4 && dx < S - 4) out[dr + dx] = v === 2 ? K : W;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    const phase = (t / 24) * Math.PI * 2;
    out.fill(0);

    const punch = Math.pow(Math.max(0, Math.cos(phase * 0.5)), 2.2);
    const recoil = Math.round(punch * 3.0);
    const cx = 80, cy = 76;

    // Expanding dashed shockwave ring
    if (t < 18) {
      const waveR = 25 + (t / 24) * 35;
      for (let a = 0; a < 48; a++) {
        if ((a + t) % 3 === 0) continue;
        const ang = (a / 48) * Math.PI * 2;
        const wx = Math.round(cx + Math.cos(ang) * waveR);
        const wy = Math.round(cy + Math.sin(ang) * waveR);
        px(wx, wy, K);
        if (t < 8) px(wx + 1, wy, W);
      }
    }

    // Blit static shield & sword with crisp recoil punch (ultra fast!)
    blit(shieldBuf, -recoil, Math.round(recoil * 0.4));
    blit(swordBuf, recoil, -Math.round(recoil * 0.5));

    // Blit razor-sharp central parry flash burst
    const st = starFrames[Math.min(3, Math.floor((1 - punch) * 4))];
    const sx0 = cx - st.rad, sy0 = cy - st.rad;
    for (let j = 0; j < st.sz; j++) {
      const row = j * st.sz;
      const dr = (sy0 + j) * S + sx0;
      for (let i = 0; i < st.sz; i++) {
        const v = st.buf[row + i];
        if (v) out[dr + i] = v === 2 ? K : W;
      }
    }

    // Radial flying diamond parry sparks
    const spAngles = [-2.6, -1.8, -0.9, -0.2, 0.7, 1.5, 2.3];
    for (let i = 0; i < spAngles.length; i++) {
      const a = spAngles[i];
      const travel = (t * 2.2 + i * 9) % 28;
      const sx = Math.round(cx + Math.cos(a) * (20 + travel));
      const sy = Math.round(cy + Math.sin(a) * (20 + travel));
      const rad = travel < 16 ? 3 : 2;
      for (let d = -rad; d <= rad; d++) {
        px(sx + d, sy, W); px(sx, sy + d, W);
        px(sx + d, sy - 1, K); px(sx + d, sy + 1, K);
      }
      px(sx, sy, W);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parry_timing_spark_ui_mono;
},
function(){
const wax_seal_bead_jar_mono = (() => {
  // 色とりどりの封蝋ワックス粒瓶　12fps・48コマ
  const S = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function bayer(x, y) { return (BAYER[y & 3][x & 3] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setB(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) base[yi * S + xi] = v;
  }
  function px(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < S - 4 && yi < S - 4) out[yi * S + xi] = c;
  }

  // Deterministic octagon wax seal beads tightly packed inside round glass jar belly!
  // toneType: 0 = bright white/gold bead, 1 = mid Bayer/green bead, 2 = dark hatched/red bead
  const beads = [
    [60, 74, 0], [72, 73, 2], [85, 73, 1], [96, 75, 2],
    [52, 84, 2], [65, 84, 1], [78, 83, 0], [91, 84, 2], [104, 85, 1],
    [48, 96, 1], [60, 95, 2], [73, 95, 1], [86, 95, 0], [99, 96, 2], [109, 97, 0],
    [50, 108, 0], [63, 107, 1], [76, 107, 2], [89, 107, 1], [102, 108, 2],
    [56, 118, 2], [69, 119, 0], [82, 119, 1], [95, 118, 0],
    [64, 127, 1], [77, 127, 2], [90, 127, 1]
  ];

  // Ground contact shadow beneath jar base (kept in base layer around pivot)
  for (let y = 132; y <= 142; y++) {
    for (let x = 44; x <= 112; x++) {
      const r = Math.hypot((x - 78) / 31, (y - 137) / 4.2);
      if (r < 1.0 && bayer(x, y) < (1 - r) * 0.65) setB(x, y, 2);
    }
  }

  // Build crisp apothecary jar silhouette, cork, twine & octagonal beads in canonical local space
  const JAR_SZ = 132;
  const jarBuf = new Uint8Array(JAR_SZ * JAR_SZ); // center (66, 68)
  const jCx = 66, jCy = 70;
  function setJ(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 0 && yi >= 0 && xi < JAR_SZ && yi < JAR_SZ) jarBuf[yi * JAR_SZ + xi] = v;
  }

  // 1. Porous woodcut cork stopper at top (local y: 8..27, x: 47..85)
  for (let y = 8; y <= 27; y++) {
    const w = 18.5 - (y - 8) * 0.14;
    for (let x = Math.floor(jCx - w); x <= Math.ceil(jCx + w); x++) {
      const dx = x - jCx;
      const edge = Math.abs(dx) > w - 2.3 || y < 10.5;
      if (edge) { setJ(x, y, 2); continue; }
      const pore = ((x * 13 + y * 29) % 19 === 0) || ((x * 7 + y * 17) % 23 === 0);
      const tone = 0.22 + (dx + w) / (w * 2) * 0.42;
      setJ(x, y, (pore || bayer(x, y) < tone) ? 2 : 1);
    }
  }

  // 2. Round glass apothecary body & thick neck lip!
  for (let y = 24; y <= 122; y++) {
    for (let x = 22; x <= 110; x++) {
      const dx = x - jCx;
      // Glass neck & flaring rim lip (y: 24..44)
      let inJar = false, edge = false;
      if (y <= 31) {
        if (Math.abs(dx) <= 23.5) {
          inJar = true;
          edge = Math.abs(dx) > 20.8 || y < 26.5 || y > 29.2;
        }
      } else if (y <= 47) {
        const w = 17.5 + (y - 31) * 0.12;
        if (Math.abs(dx) <= w) {
          inJar = true;
          edge = Math.abs(dx) > w - 2.5;
        }
      } else {
        // Plump spherical-squat jar belly centered at (66, 84), rx=41, ry=38
        const u = dx / 41, v = (y - 84) / 38;
        const r = Math.hypot(u, v);
        if (r <= 1.0) {
          inJar = true;
          edge = r > 0.92;
        }
      }
      if (!inJar) continue;
      if (edge) { setJ(x, y, 2); continue; }

      // Glass interior empty upper air / rounded glass thickness base
      const u = dx / 41, v = (y - 84) / 38;
      if (y <= 31) {
        setJ(x, y, (dx < -4 && dx > -16) ? 1 : (bayer(x, y) < 0.25 ? 2 : 1));
      } else if (y <= 47) {
        // Twisted braided twine rope collar wrapped around glass neck!
        if (y >= 34 && y <= 43) {
          const strand = ((Math.round(dx * 0.6 + y * 0.9) % 4) + 4) % 4;
          setJ(x, y, (y === 34 || y === 43 || strand === 0 || bayer(x, y) < 0.45 + u * 0.35) ? 2 : 1);
        } else {
          setJ(x, y, bayer(x, y) < 0.16 + Math.max(0, u) * 0.3 ? 2 : 1);
        }
      } else {
        // Clear airy glass belly interior shading (bright center + stippled right rim!)
        let d = 0.04;
        if (u > 0.62) d = (u - 0.62) * 1.45;
        if (v > 0.78) d = Math.max(d, (v - 0.78) * 1.8);
        setJ(x, y, bayer(x, y) < clamp(d, 0.02, 0.85) ? 2 : 1);
      }
    }
  }

  // 3. Draw crisp octagonal wax-seal beads inside the round jar belly!
  function drawBead(bx, by, toneType) {
    // Convert world coords used in bead table to local jarBuf coords
    const lx = bx - 12, ly = by - 14;
    const rad = 7.4;
    for (let y = Math.floor(ly - rad - 1); y <= Math.ceil(ly + rad + 1); y++) {
      for (let x = Math.floor(lx - rad - 1); x <= Math.ceil(lx + rad + 1); x++) {
        const dx = x - lx, dy = y - ly;
        // Crisp octagon distance!
        const oct = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.707);
        if (oct > rad) continue;
        // Keep inside jar glass wall boundary
        const ju = (x - jCx) / 37.5, jv = (y - 84) / 34.5;
        if (Math.hypot(ju, jv) > 1.0) continue;

        if (oct > rad - 1.7) { setJ(x, y, 2); continue; }
        // Glossy top-left facet highlight on every wax bead!
        if (dx < -1.0 && dy < -1.0 && oct > 1.5 && oct < rad - 2.0) {
          setJ(x, y, 1); continue;
        }
        // Subtle bevel line separating center wax face from chamfered edge
        if (oct > 3.6 && oct < 4.5 && dx > 0 && dy > 0) {
          setJ(x, y, 2); continue;
        }
        // 3 distinct tonal values representing gold (white), green (mid), red (dark)!
        if (toneType === 0) {
          setJ(x, y, bayer(x, y) < (dx + dy > 3 ? 0.25 : 0.04) ? 2 : 1);
        } else if (toneType === 1) {
          setJ(x, y, bayer(x, y) < 0.36 + (dx + dy) * 0.03 ? 2 : 1);
        } else {
          const hatch = ((x + y) % 4 === 0);
          setJ(x, y, (hatch || bayer(x, y) < 0.72 + (dx + dy) * 0.02) ? 2 : 1);
        }
      }
    }
  }
  for (const [bx, by, tt] of beads) drawBead(bx, by, tt);

  // 4. Bold curved specular white glass highlight band over front-left dome!
  for (let y = 56; y <= 108; y++) {
    for (let x = 28; x <= 54; x++) {
      const u = (x - jCx) / 35, v = (y - 84) / 32;
      const r = Math.hypot(u, v);
      if (r > 0.72 && r < 0.90 && u < -0.25 && v < 0.45 && v > -0.68) {
        if (r > 0.75 && r < 0.86) setJ(x, y, 1);
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, K); px(cx + i, cy + 1, K);
      px(cx - 1, cy + i, K); px(cx + 1, cy + i, K);
    }
    for (let i = -r + 1; i <= r - 1; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
    px(cx, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 2 ? K : 0;

    // Gentle charming admiring rock/tilt around bottom base pivot (78, 134)!
    const tilt = Math.sin(phase) * 0.065;
    const ca = Math.cos(-tilt), sa = Math.sin(-tilt);
    const pivX = 78, pivY = 132;
    const bob = Math.round(Math.abs(Math.sin(phase)) * -2);

    for (let y = 10; y <= 140; y++) {
      const dy = y - (pivY + bob);
      for (let x = 22; x <= 134; x++) {
        const dx = x - pivX;
        const rx = dx * ca - dy * sa;
        const ry = dx * sa + dy * ca;
        const jx = Math.round(rx + jCx);
        const jy = Math.round(ry + 118);
        if (jx >= 0 && jx < JAR_SZ && jy >= 0 && jy < JAR_SZ) {
          const v = jarBuf[jy * JAR_SZ + jx];
          if (v) out[y * S + x] = v === 2 ? K : W;
        }
      }
    }

    // Crisp twinkling glints across glossy octagonal wax beads & curved glass rim!
    const r1 = Math.round(6 * Math.pow(Math.max(0, Math.sin(phase)), 2.2));
    if (r1 >= 2) sparkle(50, 74 + bob, r1);
    const r2 = Math.round(5.5 * Math.pow(Math.max(0, Math.sin(phase + 2.1)), 2.4));
    if (r2 >= 2) sparkle(86, 94 + bob, r2);
    const r3 = Math.round(4.5 * Math.pow(Math.max(0, Math.sin(phase + 4.1)), 2.6));
    if (r3 >= 2) sparkle(69, 118 + bob, r3);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wax_seal_bead_jar_mono;
},
function(){
const baker_wire_rack_shelf_mono = (() => {
  // 鉄枠と木板のパン屋飾り棚　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Layer: 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  let t0 = N, t1 = N, t2 = 0, t3 = 0;

  function setBuf(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > N - 4 || yi > N - 4 || !v) return;
    buf[yi * N + xi] = v;
    if (buf === tmp) {
      if (xi < t0) t0 = xi;
      if (yi < t1) t1 = yi;
      if (xi > t2) t2 = xi;
      if (yi > t3) t3 = yi;
    }
  }
  function disk(buf, cx, cy, r, v) {
    const rr = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr) {
          setBuf(buf, x, y, typeof v === "number" ? v : v(x, y));
        }
      }
    }
  }
  function capsule(buf, x0, y0, x1, y1, r, v) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      disk(buf, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, v);
    }
  }
  function curve(buf, pts, r, v) {
    for (let i = 1; i < pts.length; i++) {
      capsule(buf, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, v);
    }
  }
  function bezierPts(p0, p1, p2, p3, steps) {
    const arr = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, mt = 1 - t;
      arr.push([
        mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0],
        mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1]
      ]);
    }
    return arr;
  }
  function commit(edge, thick) {
    if (t2 < t0) return;
    const x0 = Math.max(2, t0 - thick), y0 = Math.max(2, t1 - thick);
    const x1 = Math.min(N - 3, t2 + thick), y1 = Math.min(N - 3, t3 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) base[i] = edge;
      }
    }
    for (let y = t1; y <= t3; y++) tmp.fill(0, y * N + t0, y * N + t2 + 1);
    t0 = t1 = N; t2 = t3 = 0;
  }
  function clearTmp() {
    if (t2 >= t0) {
      for (let y = t1; y <= t3; y++) tmp.fill(0, y * N + t0, y * N + t2 + 1);
    }
    t0 = t1 = N; t2 = t3 = 0;
  }

  // Wood plank shader with horizontal woodgrain, top lit bevel, front rim thickness & nail dots
  function drawShelf(xL, xR, yTop, topH, frontH, shadeBias) {
    clearTmp();
    const flare = 5;
    for (let y = yTop; y <= yTop + topH + frontH; y++) {
      const inTop = y < yTop + topH;
      const uY = inTop ? (y - yTop) / Math.max(1, topH) : (y - yTop - topH) / Math.max(1, frontH);
      const lX = inTop ? Math.round(xL + (1 - uY) * flare) : xL;
      const rX = inTop ? Math.round(xR - (1 - uY) * flare) : xR;
      for (let x = lX; x <= rX; x++) {
        let isBlack = false;
        if (inTop) {
          // Warm sunlit oak plank top face with organic wavy grain
          const wave = Math.sin(x * 0.08 + y * 0.25 + shadeBias * 2.1) * 0.5 +
                       Math.sin(x * 0.031 - y * 0.42) * 0.5;
          const grain = Math.abs(Math.sin((y - yTop) * 0.85 + wave * 1.15));
          let d = 0.09 + uY * 0.14 + shadeBias * 0.05;
          if (x < lX + 10 || x > rX - 10) d += 0.20; // side bracket shadow
          if (y < yTop + 3) d += 0.22; // back shelf shadow edge
          if (grain > 0.90) d += 0.48;
          else if (grain < 0.15) d -= 0.08;
          if (y === yTop + topH - 1) d = 0.0; // crisp sunlit front lip highlight!
          isBlack = bayer(x, y) < d;
        } else {
          // Front vertical thickness lip: stronger woodcut cross-hatching & bevel
          let d = 0.46 + uY * 0.26 + shadeBias * 0.06;
          if (y === yTop + topH) d = 0.88; // crease line separating top & front
          else if (y === yTop + topH + 1) d = 0.18; // bright lip ridge
          else if (y >= yTop + topH + frontH - 1) d = 0.95; // deep bottom edge
          const hline = ((x + y * 2) % 6 === 0) ? 0.18 : 0;
          const plank = Math.sin(x * 0.09 + shadeBias) > 0.78 ? 0.16 : 0;
          if (x < lX + 7 || x > rX - 7) d += 0.18;
          // Recessed brass/iron screw rivets near left/right ends
          const dNL = Math.hypot(x - (lX + 8), y - (yTop + topH + frontH * 0.5));
          const dNR = Math.hypot(x - (rX - 8), y - (yTop + topH + frontH * 0.5));
          if (dNL < 1.3 || dNR < 1.3) isBlack = false;
          else if (dNL < 2.2 || dNR < 2.2) isBlack = true;
          else isBlack = bayer(x, y) < clamp(d + hline + plank, 0, 0.98);
        }
        setBuf(tmp, x, y, isBlack ? 2 : 1);
      }
    }
    // Delicate inner side-grain seam marks on top face
    for (let x = xL + 16; x < xR - 14; x += 22) {
      if (hash2(x, yTop) > 0.45) {
        const yy = yTop + 3 + Math.floor(hash2(x + 9, yTop) * (topH - 6));
        setBuf(tmp, x, yy, 2);
        setBuf(tmp, x + 1, yy, 2);
      }
    }
    commit(2, 2);
  }

  // Wrought-iron metal bar helper: dark ink body with crisp specular highlight line on upper-left
  function ironCurve(pts, r, mirrored) {
    curve(base, pts, r + 1.4, 2);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.max(0.01, Math.hypot(dx, dy));
      // Normal pointing toward top-left light source
      let nx = -dy / len, ny = dx / len;
      if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
      const n = Math.max(1, Math.ceil(len));
      for (let s = 0; s <= n; s++) {
        const t = s / n;
        const px = a[0] + dx * t, py = a[1] + dy * t;
        // Stippled iron body
        for (let oy = -Math.floor(r); oy <= Math.floor(r); oy++) {
          for (let ox = -Math.floor(r); ox <= Math.floor(r); ox++) {
            if (ox * ox + oy * oy <= r * r) {
              const xi = Math.round(px + ox), yi = Math.round(py + oy);
              if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) {
                const sheen = (ox * nx + oy * ny) / Math.max(1, r);
                const d = sheen > 0.35 ? (mirrored ? 0.55 : 0.25) : 0.88;
                base[yi * N + xi] = bayer(xi, yi) < d ? 2 : 1;
              }
            }
          }
        }
        // Crisp 1px white specular highlight along lit side
        const hx = Math.round(px + nx * Math.max(0.8, r - 0.8));
        const hy = Math.round(py + ny * Math.max(0.8, r - 0.8));
        if (hx > 3 && hy > 3 && hx < N - 4 && hy < N - 4 && ((s + (mirrored ? 1 : 0)) % 3 !== 0)) {
          base[hy * N + hx] = 1;
        }
      }
    }
  }

  function mirrorPts(pts) {
    return pts.map(p => [156 - p[0], p[1]]);
  }

  // Soft cast drop shadow beneath the rack base so it feels grounded
  for (let y = 136; y <= 143; y++) {
    for (let x = 22; x <= 134; x++) {
      const dx = (x - 78) / 56, dy = (y - 139.5) / 3.8;
      const d = dx * dx + dy * dy;
      if (d < 1) {
        const dens = (1 - d) * 0.65;
        if (bayer(x, y) < dens) setBuf(base, x, y, 2);
      }
    }
  }

  // Rear dark decorative iron vertical lattice behind the shelves
  ironCurve([[50, 30], [45, 134]], 1.9, false);
  ironCurve([[106, 30], [111, 134]], 1.9, true);
  // Subtle diagonal X lattice behind top & middle gaps
  ironCurve([[48, 36], [78, 56], [108, 36]], 1.5, false);

  // Back crest archway scrollwork (symmetrical filigree frame)
  const archL = bezierPts([78, 17], [56, 17], [38, 30], [34, 52], 22);
  const archR = mirrorPts(archL);
  ironCurve(archL, 2.8, false);
  ironCurve(archR, 2.8, true);

  // Inner arch crown ring
  const innerArchL = bezierPts([78, 25], [60, 26], [46, 36], [43, 52], 18);
  ironCurve(innerArchL, 1.8, false);
  ironCurve(mirrorPts(innerArchL), 1.8, true);

  // Intricate top baroque scrolls curling inward on both sides of the central finial
  const scrollTopL1 = bezierPts([76, 22], [66, 22], [61, 30], [66, 36], 16);
  const scrollTopL2 = bezierPts([66, 36], [70, 39], [74, 34], [70, 30], 10);
  ironCurve(scrollTopL1, 1.7, false);
  ironCurve(scrollTopL2, 1.5, false);
  ironCurve(mirrorPts(scrollTopL1), 1.7, true);
  ironCurve(mirrorPts(scrollTopL2), 1.5, true);

  const scrollSideTopL = bezierPts([61, 24], [48, 25], [47, 40], [56, 40], 16);
  const scrollSideTopL2 = bezierPts([56, 40], [61, 39], [60, 33], [55, 34], 10);
  ironCurve(scrollSideTopL, 1.7, false);
  ironCurve(scrollSideTopL2, 1.4, false);
  ironCurve(mirrorPts(scrollSideTopL), 1.7, true);
  ironCurve(mirrorPts(scrollSideTopL2), 1.4, true);

  // Outer curled ear scrolls flanking top crown
  const earL = bezierPts([44, 28], [32, 24], [29, 37], [38, 41], 14);
  ironCurve(earL, 1.8, false);
  ironCurve(mirrorPts(earL), 1.8, true);

  // Outer sculpted vertical posts flaring out to elegant curved feet
  const postL = bezierPts([35, 48], [31, 74], [27, 108], [22, 134], 24);
  ironCurve(postL, 2.7, false);
  ironCurve(mirrorPts(postL), 2.7, true);

  // Inner curved support uprights
  const postInnerL = bezierPts([40, 52], [38, 78], [36, 108], [33, 130], 20);
  ironCurve(postInnerL, 1.8, false);
  ironCurve(mirrorPts(postInnerL), 1.8, true);

  // Flared cabriole scroll feet resting firmly on floor
  const footL = bezierPts([24, 128], [16, 132], [18, 141], [29, 139], 14);
  const footScrollL = bezierPts([29, 139], [36, 137], [35, 130], [29, 131], 10);
  ironCurve(footL, 2.3, false);
  ironCurve(footScrollL, 1.8, false);
  ironCurve(mirrorPts(footL), 2.3, true);
  ironCurve(mirrorPts(footScrollL), 1.8, true);

  // Side decorative scroll brackets between shelves
  const sideMidL = bezierPts([31, 70], [19, 73], [21, 88], [30, 88], 14);
  const sideLowL = bezierPts([27, 102], [17, 105], [18, 120], [27, 120], 14);
  ironCurve(sideMidL, 1.8, false);
  ironCurve(sideLowL, 1.8, false);
  ironCurve(mirrorPts(sideMidL), 1.8, true);
  ironCurve(mirrorPts(sideLowL), 1.8, true);

  // Cross support iron rails under shelves
  ironCurve([[35, 67], [121, 67]], 2.1, false);
  ironCurve([[31, 98], [125, 98]], 2.2, false);
  ironCurve([[26, 129], [130, 129]], 2.3, false);

  // Central fleur-de-lis crest finial at apex
  clearTmp();
  for (let y = 12; y <= 34; y++) {
    const t = (y - 12) / 22;
    const hw = t < 0.45 ? Math.sin(t / 0.45 * Math.PI) * 4.5 + 1.2 : (1 - t) * 5.2 + 2.0;
    for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
      setBuf(tmp, x, y, x < 78 ? (bayer(x, y) < 0.35 ? 2 : 1) : 2);
    }
  }
  disk(tmp, 78, 15, 2.6, 1);
  disk(tmp, 78, 22, 3.0, (x, y) => x < 78 ? 1 : 2);
  commit(2, 2);

  // Three warm wood plank shelves stacked front-facing
  drawShelf(37, 119, 49, 10, 9, 0.0);   // top shelf
  drawShelf(32, 124, 79, 11, 10, 0.25); // middle shelf
  drawShelf(26, 130, 110, 12, 11, 0.45);// bottom shelf

  // Front iron guard rails & corner bosses clamping the wood shelves
  ironCurve([[37, 50], [37, 68]], 1.9, false);
  ironCurve([[119, 50], [119, 68]], 1.9, true);
  ironCurve([[32, 80], [32, 99]], 2.0, false);
  ironCurve([[124, 80], [124, 99]], 2.0, true);
  ironCurve([[26, 111], [26, 132]], 2.1, false);
  ironCurve([[130, 111], [130, 132]], 2.1, true);

  // Decorative iron bracket curls underneath each shelf front
  const brk1L = bezierPts([37, 68], [46, 68], [49, 77], [41, 78], 12);
  const brk2L = bezierPts([32, 99], [42, 99], [45, 108], [37, 109], 12);
  ironCurve(brk1L, 1.5, false);
  ironCurve(mirrorPts(brk1L), 1.5, true);
  ironCurve(brk2L, 1.5, false);
  ironCurve(mirrorPts(brk2L), 1.5, true);

  // Corner iron rivets on shelf end brackets
  for (const [rx, ry] of [[37, 62], [119, 62], [32, 93], [124, 93], [26, 125], [130, 125]]) {
    disk(base, rx, ry, 2.8, 2);
    disk(base, rx - 0.5, ry - 0.5, 1.3, 1);
  }

  // Bottom decorative iron stretcher bar with center rosette ring
  ironCurve([[35, 135], [68, 135]], 1.7, false);
  ironCurve([[88, 135], [121, 135]], 1.7, true);
  disk(base, 78, 135, 6.2, 2);
  disk(base, 78, 135, 3.6, (x, y) => bayer(x, y) < 0.35 ? 2 : 1);
  disk(base, 78, 135, 1.8, 2);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 1 && yi > 1 && xi < N - 2 && yi < N - 2) out[yi * N + xi] = col;
  }

  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    // Crisp black ink halo around white diamond star
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K);
      plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K);
      plot(cx + 1, cy + i, K);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 3) plot(cx + i, cy + j, K);
      }
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W);
      plot(cx, cy + i, W);
    }
    plot(cx - 1, cy - 1, W);
    plot(cx + 1, cy - 1, W);
    plot(cx - 1, cy + 1, W);
    plot(cx + 1, cy + 1, W);
  }

  function pulse(t, s, p, rel, e) {
    const d = ((t - s) % FRAMES + FRAMES) % FRAMES;
    if (d > e - s) return 0;
    const u = d + s;
    return clamp(Math.min((u - s) / Math.max(0.01, p - s), (e - u) / Math.max(0.01, e - rel)), 0, 1);
  }

  const sparkles = [
    [78, 16, 0, 9, 13, 21],
    [54, 28, 10, 15, 19, 27],
    [102, 28, 22, 27, 31, 39],
    [43, 60, 15, 19, 22, 29],
    [110, 90, 31, 35, 39, 46]
  ];

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }
    // Traveling glint shimmer along the upper wrought-iron arch
    const ang = t / FRAMES * Math.PI * 2;
    const gx = 78 + Math.cos(ang) * 32;
    const gy = 30 - Math.abs(Math.sin(ang)) * 11;
    if (Math.sin(ang * 2) > 0.25) {
      plot(gx, gy, W);
      plot(gx + 1, gy, W);
      plot(gx, gy - 1, W);
    }
    // Crisp white specular flashes sweeping across shelf front bevels
    const sx = 36 + ((t * 3.2) % 88);
    if (sx > 40 && sx < 115) {
      plot(sx, 59, W); plot(sx + 1, 59, W); plot(sx + 2, 59, W);
    }
    const sx2 = 34 + (((t + 20) * 2.8) % 90);
    if (sx2 > 36 && sx2 < 121) {
      plot(sx2, 90, W); plot(sx2 + 1, 90, W); plot(sx2 + 2, 90, W);
    }
    for (const [x, y, s, p, rel, e] of sparkles) {
      const w = pulse(t, s, p, rel, e);
      if (w > 0.1) star(x, y, 2 + Math.round(5.5 * w));
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return baker_wire_rack_shelf_mono;
},
function(){
const singapore_kaya_toast_mono = (() => {
  // 緑のジャムとバターのカヤトースト　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / Math.max(0.001, dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  let t0 = N, t1 = N, t2 = 0, t3 = 0;

  function setTmp(x, y, v) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !v) return;
    tmp[y * N + x] = v;
    if (x < t0) t0 = x;
    if (y < t1) t1 = y;
    if (x > t2) t2 = x;
    if (y > t3) t3 = y;
  }
  function commit(edge, thick) {
    if (t2 < t0) return;
    const x0 = Math.max(2, t0 - thick), y0 = Math.max(2, t1 - thick);
    const x1 = Math.min(N - 3, t2 + thick), y1 = Math.min(N - 3, t3 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) base[i] = edge;
      }
    }
    for (let y = t1; y <= t3; y++) tmp.fill(0, y * N + t0, y * N + t2 + 1);
    t0 = t1 = N; t2 = t3 = 0;
  }
  function fillPoly(pts, shadeFn, thick) {
    let minX = N - 4, maxX = 3, minY = N - 4, maxY = 3;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const x0 = Math.max(3, Math.floor(minX)), x1 = Math.min(N - 4, Math.ceil(maxX));
    const y0 = Math.max(3, Math.floor(minY)), y1 = Math.min(N - 4, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = polyDist(x, y, pts);
        if (d >= 0) setTmp(x, y, shadeFn(x, y, d));
      }
    }
    commit(2, thick);
  }

  // Porous toasted bread texture
  function breadShade(x, y, d, isBack) {
    const hole = hash2(Math.floor(x / 3), Math.floor(y / 3));
    const fine = hash2(x, y);
    let dens = isBack ? 0.34 : 0.14;
    if (d < 4.5) dens += 0.24; // toasted edge darkening
    if (hole > 0.85) dens += 0.45;
    else if (hole > 0.72 && fine > 0.55) dens += 0.25;
    return bayer(x, y) < dens ? 2 : 1;
  }
  // Golden toasted outer crust
  function crustShade(x, y, d, isSide) {
    const g = hash2(x >> 1, y >> 1);
    let dens = isSide ? 0.62 : 0.48;
    const h = ((x + y) % 5 === 0) ? 0.18 : 0;
    if (d < 2.2) dens += 0.18;
    if (g > 0.82) dens -= 0.22;
    return bayer(x, y) < clamp(dens + h, 0.15, 0.92) ? 2 : 1;
  }
  // Dark rich emerald kaya jam strip (distinct dense woodcut band so bright butter pops)
  function kayaShade(x, y) {
    const sheen = Math.sin(x * 0.25 + y * 0.4);
    let dens = 0.78 + sheen * 0.08;
    if (((x - y) & 3) === 0 && sheen > 0.5) dens -= 0.28; // glossy highlight specks
    return bayer(x, y) < dens ? 2 : 1;
  }

  // 1) Round glazed ceramic saucer plate (3/4 perspective oval)
  for (let y = 78; y <= 143; y++) {
    for (let x = 14; x <= 142; x++) {
      const u = (x - 78) / 60, v = (y - 110) / 29;
      const r = Math.hypot(u, v);
      const uFoot = (x - 78) / 48, vFoot = (y - 122) / 18;
      const rFoot = Math.hypot(uFoot, vFoot);
      if (r <= 1.0) {
        let col = 1;
        // Scalloped kopitiam traditional porcelain rim dots
        if (r > 0.84 && r < 0.95) {
          const ang = Math.atan2(v, u);
          const dot = Math.sin(ang * 24) > 0.45 && Math.abs(r - 0.895) < 0.032;
          const ring = Math.abs(r - 0.84) < 0.018;
          if (dot || ring) col = 2;
          else if (bayer(x, y) < 0.14 + v * 0.16) col = 2;
        } else if (r <= 0.84) {
          // Cast toast shadow pooled across center-left of plate
          const sh = Math.hypot((x - 72) / 47, (y - 108) / 17);
          let dens = sh < 1.0 ? 0.28 + (1 - sh) * 0.26 : 0.02;
          if (r > 0.72 && v < 0) dens += 0.12;
          if (r < 0.62 && v > 0.1) dens -= 0.08;
          if (sh < 0.95 && ((x + y * 2) % 6 === 0)) dens += 0.12;
          if (bayer(x, y) < dens) col = 2;
        }
        setTmp(x, y, col);
      } else if (rFoot <= 1.0 && y > 118) {
        // Plate thick curved outer base rim
        let dens = 0.36 + (y - 118) * 0.03;
        if (((x + y) % 5 === 0) && u > -0.2) dens += 0.22;
        if (u < -0.35) dens -= 0.16;
        setTmp(x, y, bayer(x, y) < dens ? 2 : 1);
      }
    }
  }
  commit(2, 2);
  // Crisp outer plate double contour line
  for (let y = 78; y <= 143; y++) {
    for (let x = 14; x <= 142; x++) {
      const r = Math.hypot((x - 78) / 60, (y - 110) / 29);
      if (Math.abs(r - 0.995) < 0.026 && base[y * N + x] === 1) base[y * N + x] = 2;
      if (y > 116 && Math.abs(r - 0.97) < 0.022 && base[y * N + x] === 1) base[y * N + x] = 2;
    }
  }

  // 2) Rear leaning triangle kaya toast half (shifted right-back)
  const backLower = [[72, 92], [116, 46], [134, 86], [82, 108]];
  const backKaya = [[74, 85], [115, 42], [132, 74], [80, 99]];
  const backUpper = [[67, 74], [112, 39], [131, 69], [77, 89]];
  const backCrust = [[108, 39], [115, 39], [136, 76], [130, 82]];

  fillPoly(backLower, (x, y, d) => crustShade(x, y, d, true), 2);
  fillPoly(backKaya, (x, y) => kayaShade(x, y), 2);
  // Small white butter peek on back toast
  fillPoly([[90, 74], [118, 56], [123, 66], [96, 82]], (x, y) => {
    const d = (y - 62) * 0.01;
    return bayer(x, y) < clamp(d, 0, 0.14) ? 2 : 1;
  }, 2);
  fillPoly(backUpper, (x, y, d) => breadShade(x, y, d, true), 2);
  fillPoly(backCrust, (x, y, d) => crustShade(x, y, d, true), 2);

  // Diagonal hatch texture over rear toast cut to separate front toast cleanly
  for (let y = 40; y <= 92; y++) {
    for (let x = 70; x <= 134; x++) {
      if (inPoly(x, y, backUpper) && ((x + y) % 5 === 0) && bayer(x, y) < 0.52) {
        base[y * N + x] = 2;
      }
    }
  }

  // 3) Foreground hero kaya toast triangle sandwich (resting prominently on left-center!)
  // Bottom bread slice lower crust
  const botSliceSide = [[23, 108], [32, 122], [104, 114], [99, 101]];
  fillPoly(botSliceSide, (x, y, d) => crustShade(x, y, d, true), 2);
  const botSliceTop = [[23, 107], [60, 56], [100, 100]];
  fillPoly(botSliceTop, (x, y, d) => breadShade(x, y, d, false), 2);

  // Lush dark kaya jam layer oozing gently across cut edge
  const kayaLayer = [[23, 100], [34, 96], [62, 95], [92, 93], [104, 98], [103, 108], [67, 109], [28, 111]];
  fillPoly(kayaLayer, (x, y) => kayaShade(x, y), 2);
  // Crisp small kaya jam drip hanging near center-left
  fillPoly([[46, 107], [54, 107], [52, 114], [48, 113]], (x, y) => kayaShade(x, y), 2);

  // Thick glossy pale pat of cold salted butter sticking boldly out between slices!
  const butterSide = [[52, 92], [87, 87], [93, 99], [56, 103]];
  const butterTop = [[49, 86], [82, 81], [87, 87], [52, 92]];
  fillPoly(butterSide, (x, y) => {
    // Crisp bright butter face with slight bevel shadow along bottom edge
    let dens = y > 98 ? 0.24 : 0.03;
    if (x > 87) dens += 0.30; // right bevel face of cube
    return bayer(x, y) < dens ? 2 : 1;
  }, 2);
  fillPoly(butterTop, () => 1, 2);

  // Left thick golden crust rim of top slice
  const topCrustL = [[20, 93], [56, 42], [65, 46], [28, 99]];
  fillPoly(topCrustL, (x, y, d) => crustShade(x, y, d, false), 2);

  // Top toasted triangle slice facing viewer (sunlit, crisp pores, dark diagonal grill marks!)
  const topFront = [[27, 98], [62, 46], [101, 86]];
  fillPoly(topFront, (x, y, d) => breadShade(x, y, d, false), 2);
  // Three signature charcoal toast stripe marks for appetizing realism
  for (let s = 0; s < 3; s++) {
    const sy = 64 + s * 11;
    for (let x = 35; x < 92; x++) {
      const y = sy - (x - 62) * 0.24;
      if (inPoly(x, y, topFront) && polyDist(x, y, topFront) > 4) {
        if (bayer(x, y) < 0.42) base[Math.round(y) * N + x] = 2;
        if (bayer(x, y + 1) < 0.25) base[Math.round(y + 1) * N + x] = 2;
      }
    }
  }
  // Crisp toasted rim bevel along top slice right diagonal
  const topBevelR = [[62, 46], [101, 86], [104, 82], [65, 42]];
  fillPoly(topBevelR, (x, y, d) => crustShade(x, y, d, true), 2);

  // Toasted crumb specks scattered playfully on the plate
  const crumbs = [[38, 127, 2], [58, 130, 1.5], [104, 124, 2], [116, 118, 1.5], [125, 108, 1.5]];
  for (const [cx, cy, r] of crumbs) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) base[(cy + dy) * N + (cx + dx)] = 1;
        else if (d <= r + 1.1) base[(cy + dy) * N + (cx + dx)] = 2;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 1 && yi > 1 && xi < N - 2 && yi < N - 2) out[yi * N + xi] = col;
  }

  function drawSteamWisp(x0, y0, phase, h) {
    const steps = h;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sway = Math.sin(u * 5.2 + phase) * (2.5 + u * 4.5);
      const cx = x0 + sway;
      const cy = y0 - i;
      const fade = Math.sin(u * Math.PI);
      const r = fade * 2.2 + 0.5;
      if (cy < 12) continue;
      // Thin black ink contour halo around curling white steam wisp
      const ir = Math.ceil(r + 1.1);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist <= r + 1.0 && dist > r - 0.1 && fade > 0.22) {
            plot(cx + dx, cy + dy, K);
          }
        }
      }
    }
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sway = Math.sin(u * 5.2 + phase) * (2.5 + u * 4.5);
      const cx = x0 + sway;
      const cy = y0 - i;
      const fade = Math.sin(u * Math.PI);
      const r = fade * 2.2 + 0.5;
      if (cy < 12) continue;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) <= r - 0.1 && fade > 0.18) {
            plot(cx + dx, cy + dy, W);
          }
        }
      }
    }
  }

  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx + i, cy + j, K);
      }
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W); plot(cx, cy + i, W);
    }
    plot(cx, cy, W);
  }

  function pulse(t, s, p, rel, e) {
    const d = ((t - s) % FRAMES + FRAMES) % FRAMES;
    if (d > e - s) return 0;
    const u = d + s;
    return clamp(Math.min((u - s) / Math.max(0.01, p - s), (e - u) / Math.max(0.01, e - rel)), 0, 1);
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Three warm curling steam wisps rising gently from the toasted sandwich
    const ph = t / FRAMES * Math.PI * 2;
    drawSteamWisp(48, 39 - ((t * 0.45) % 8), -ph, 21);
    drawSteamWisp(77, 36 - (((t + 16) * 0.45) % 9), -ph + 2.1, 24);
    drawSteamWisp(105, 38 - (((t + 31) * 0.45) % 8), -ph + 4.2, 20);

    // Glossy sparkles on the thick slab of butter and toasted rim
    const w1 = pulse(t, 4, 9, 13, 21);
    if (w1 > 0.1) star(66, 86, 2 + Math.round(5.5 * w1));
    const w2 = pulse(t, 26, 31, 35, 43);
    if (w2 > 0.1) star(81, 93, 2 + Math.round(4.0 * w2));
    const w3 = pulse(t, 14, 18, 22, 29);
    if (w3 > 0.1) star(118, 59, 2 + Math.round(3.5 * w3));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return singapore_kaya_toast_mono;
},
function(){
const clockmaker_gable_shop_mono = (() => {
  // 大きな歯車看板の時計修理店　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / Math.max(0.001, dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  let t0 = N, t1 = N, t2 = 0, t3 = 0;

  function setTmp(x, y, v) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !v) return;
    tmp[y * N + x] = v;
    if (x < t0) t0 = x;
    if (y < t1) t1 = y;
    if (x > t2) t2 = x;
    if (y > t3) t3 = y;
  }
  function commit(edge, thick) {
    if (t2 < t0) return;
    const x0 = Math.max(2, t0 - thick), y0 = Math.max(2, t1 - thick);
    const x1 = Math.min(N - 3, t2 + thick), y1 = Math.min(N - 3, t3 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) base[i] = edge;
      }
    }
    for (let y = t1; y <= t3; y++) tmp.fill(0, y * N + t0, y * N + t2 + 1);
    t0 = t1 = N; t2 = t3 = 0;
  }

  // Ground shadow base
  for (let y = 135; y <= 143; y++) {
    for (let x = 22; x <= 134; x++) {
      const dx = (x - 78) / 56, dy = (y - 139) / 4;
      const d = dx * dx + dy * dy;
      if (d < 1 && bayer(x, y) < (1 - d) * 0.65) base[y * N + x] = 2;
    }
  }

  // 1) Brick chimney rising behind the left roof slope
  for (let y = 26; y <= 60; y++) {
    for (let x = 35; x <= 51; x++) {
      const row = Math.floor((y - 26) / 6);
      const off = (row & 1) ? 4 : 0;
      const mortar = ((y - 26) % 6 === 0) || ((x + off) % 8 === 0);
      let dens = x > 44 ? 0.56 : 0.24;
      if (mortar) dens = 0.92;
      else if (((x + y) % 5 === 0) && x > 41) dens += 0.22;
      setTmp(x, y, bayer(x, y) < dens ? 2 : 1);
    }
  }
  commit(2, 2);
  // Chimney stone crown cap
  for (let y = 22; y <= 27; y++) {
    for (let x = 32; x <= 54; x++) {
      const col = (y === 22 || y === 23) ? 1 : (y === 27 || x > 48 ? 2 : (bayer(x, y) < 0.32 ? 2 : 1));
      setTmp(x, y, col);
    }
  }
  commit(2, 2);

  // 2) Cream stucco front gable wall body
  const wallPoly = [[27, 81], [78, 32], [129, 81], [129, 136], [27, 136]];
  for (let y = 32; y <= 136; y++) {
    for (let x = 27; x <= 129; x++) {
      if (!inPoly(x, y, wallPoly)) continue;
      // Soft plaster stippling & subtle eaves drop shadow
      const roofLineL = 81 - (x - 27) * (49 / 51);
      const roofLineR = 32 + (x - 78) * (49 / 51);
      const underEave = Math.min(y - (x < 78 ? roofLineL : roofLineR), y - 80);
      let dens = 0.04 + (x > 96 ? (x - 96) * 0.008 : 0);
      if (underEave < 9 && y < 95) dens += (9 - underEave) * 0.07;
      if (y > 80 && y < 86) dens += 0.35; // fascia lip cast shadow
      if (hash2(x >> 1, y >> 1) > 0.87 && dens < 0.3) dens += 0.25;
      // Subtle timber corner pilasters
      if (x < 34 || x > 122) dens = 0.56 + ((y % 7 === 0) ? 0.25 : 0);
      // Center horizontal timber tie-beam framing upper gable
      if (y >= 81 && y <= 87 && x > 32 && x < 124) {
        dens = (y === 81 || y === 87) ? 0.96 : (y === 82 ? 0.22 : 0.62);
        if (((x % 14 === 0) && y > 82 && y < 87)) dens = 0.95;
      }
      setTmp(x, y, bayer(x, y) < dens ? 2 : 1);
    }
  }
  commit(2, 2);

  // 3) Stone cobblestone foundation plinth course
  for (let y = 122; y <= 137; y++) {
    for (let x = 25; x <= 131; x++) {
      const row = Math.floor((y - 122) / 7);
      const off = (row & 1) ? 7 : 0;
      const gx = (x + off) % 14;
      const gy = (y - 122) % 7;
      const mortar = gy === 0 || gx === 0 || (gx === 1 && gy === 1);
      const bNoise = hash2(Math.floor((x + off) / 14), row);
      let dens = 0.16 + bNoise * 0.22 + (y - 122) * 0.015;
      if (x > 96) dens += 0.18;
      if (mortar) dens = 0.96;
      else if (gy === 1) dens = 0.0; // crisp sunlit stone top bevel
      setTmp(x, y, bayer(x, y) < dens ? 2 : 1);
    }
  }
  commit(2, 2);

  // 4) Steep pitched gable shingle roof with thick carved bargeboards!
  const roofOuter = [[14, 83], [78, 17], [142, 83], [134, 91], [78, 34], [22, 91]];
  for (let y = 17; y <= 91; y++) {
    for (let x = 14; x <= 142; x++) {
      if (!inPoly(x, y, roofOuter)) continue;
      const dx = Math.abs(x - 78);
      const topY = 17 + dx * (66 / 64);
      const distEdge = y - topY;
      // Rich scalloped terracotta/slate shingle rows
      const rowH = 7;
      const course = Math.floor((y - 17) / rowH);
      const localY = (y - 17) % rowH;
      const stagger = (course & 1) ? 5 : 0;
      const localX = ((x + stagger) % 10 + 10) % 10;
      const arch = Math.sin(localX / 10 * Math.PI) * 1.8;
      const isShadowLine = localY >= rowH - 1.5 - (arch > 1.2 ? 0 : 0.4);
      const isSplit = localX === 0 && localY > 1;
      const isRightSlope = x >= 78;

      let dens = isRightSlope ? 0.56 : 0.26;
      if (hash2(Math.floor((x + stagger) / 10), course) > 0.72) dens += 0.16;
      if (localY < 1.5) dens -= 0.22; // crisp sunlit shingle crest
      if (isRightSlope && ((x + y) % 4 === 0)) dens += 0.15;
      if (distEdge > 11) {
        // Thick fascia bargeboard trim underside
        dens = (distEdge > 13.5 && distEdge < 15.5) ? 0.12 : 0.85;
      } else if (isShadowLine || isSplit) {
        dens = 0.96;
      }
      // Subtle center ridge cap tiles
      if (dx < 4 && y < 38) dens = (y % 4 === 0) ? 0.95 : 0.12;
      setTmp(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
    }
  }
  commit(2, 2);
  // Crisp white ridge trim line running down the left sunlit eaves edge
  for (let i = 0; i < 60; i++) {
    const x = 77 - i, y = 19 + Math.round(i * 1.03);
    if (x > 16 && y < 86) base[y * N + x] = 1;
  }

  // 5) Left glowing mullioned shop casement with sill & flower-shelf ledge
  for (let y = 94; y <= 118; y++) {
    for (let x = 36; x <= 62; x++) {
      const frame = x < 39 || x > 59 || y < 97 || y > 115;
      const mullion = Math.abs(x - 49) <= 1 || Math.abs(y - 106) <= 1;
      if (frame || mullion) {
        setTmp(x, y, (y === 97 || x === 39) ? 1 : 2);
      } else {
        // Warm glowing interior glass with diagonal crisp light slashes
        const diag = Math.abs((x - 40) + (y - 98) - 10) < 1.8 || Math.abs((x - 40) + (y - 98) - 18) < 1.2;
        const paneGlow = diag ? 1 : (bayer(x, y) < 0.24 ? 2 : 1);
        setTmp(x, y, paneGlow);
      }
    }
  }
  commit(2, 2);
  // Casement sill shelf
  for (let y = 117; y <= 121; y++) {
    for (let x = 33; x <= 65; x++) {
      setTmp(x, y, y === 117 ? 1 : (y === 121 ? 2 : (bayer(x, y) < 0.45 ? 2 : 1)));
    }
  }
  commit(2, 1);

  // 6) Right arched studded wooden workshop door
  for (let y = 92; y <= 136; y++) {
    for (let x = 86; x <= 114; x++) {
      const cx = 100, cy = 105;
      if (y < cy && Math.hypot(x - cx, y - cy) > 14.2) continue;
      const distArch = y < cy ? 14.2 - Math.hypot(x - cx, y - cy) : Math.min(x - 86, 114 - x);
      if (distArch < 3.0) {
        // Stone/wood arch doorframe molding
        setTmp(x, y, (distArch > 1.2 && x < 100) ? 1 : (bayer(x, y) < 0.72 ? 2 : 1));
      } else {
        // Rich vertical plank wooden door
        const plankSeam = (x - 86) % 6 === 0;
        let dens = 0.56 + (x - 86) * 0.008;
        if (plankSeam) dens = 0.96;
        else if (((x + y * 3) % 7 === 0)) dens += 0.14;
        // Diamond peephole pane near upper arch
        const dd = Math.abs(x - 100) + Math.abs(y - 106);
        if (dd <= 3.5) setTmp(x, y, dd <= 2.1 ? 1 : 2);
        else setTmp(x, y, bayer(x, y) < dens ? 2 : 1);
      }
    }
  }
  commit(2, 2);
  // Brass doorknob & keyhole plate
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const d = Math.hypot(dx, dy);
      if (d < 1.3) base[(118 + dy) * N + (93 + dx)] = 1;
      else if (d < 2.4) base[(118 + dy) * N + (93 + dx)] = 2;
    }
  }
  // Small stepped front stone stoop
  for (let y = 134; y <= 139; y++) {
    for (let x = 83; x <= 117; x++) {
      setTmp(x, y, y === 134 ? 1 : (y === 139 ? 2 : (bayer(x, y) < 0.45 ? 2 : 1)));
    }
  }
  commit(2, 1);

  // Dark carved mounting bracket shadow directly behind the big rotating gear sign
  const GX = 78, GY = 57;
  for (let y = GY - 23; y <= GY + 23; y++) {
    for (let x = GX - 23; x <= GX + 23; x++) {
      const r = Math.hypot(x - GX, y - GY);
      if (r < 22 && bayer(x, y) < 0.85) base[y * N + x] = 2;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 1 && yi > 1 && xi < N - 2 && yi < N - 2) out[yi * N + xi] = col;
  }

  // Draw the spinning giant brass clockmaker gear sign cleanly with teeth, spokes & engraved bevel!
  function drawGear(cx, cy, ang) {
    const teeth = 8;
    const outerR = 23.0;
    const rootR = 17.2;
    const innerRimR = 11.4;
    const hubR = 5.4;

    for (let dy = -25; dy <= 25; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const x = cx + dx, y = cy + dy;
        const r = Math.hypot(dx, dy);
        if (r > outerR + 2.2) continue;
        const a = Math.atan2(dy, dx) - ang;
        const sec = ((a * teeth / (Math.PI * 2)) % 1 + 1) % 1;
        // Trapezoidal gear tooth profile
        const toothH = (sec > 0.22 && sec < 0.78)
          ? (sec > 0.30 && sec < 0.70 ? 1.0 : clamp(1 - Math.abs(sec - 0.5) / 0.28, 0, 1) * 1.4)
          : 0;
        const maxR = rootR + (outerR - rootR) * clamp(toothH, 0, 1);

        // 4 curved inner spokes between hub and rim
        const spokeSec = ((a * 4 / (Math.PI * 2)) % 1 + 1) % 1;
        const onSpoke = r >= hubR - 0.5 && r <= innerRimR + 1.0 && Math.abs(spokeSec - 0.5) < 0.14;
        const inCutout = r > hubR + 0.6 && r < innerRimR - 0.4 && !onSpoke;

        if (r <= maxR && !inCutout) {
          const nearOut = maxR - r < 2.2 || (r > innerRimR - 0.4 && r < innerRimR + 1.6 && !onSpoke);
          const nearToothSide = r > rootR - 0.4 && (Math.abs(sec - 0.24) < 0.055 || Math.abs(sec - 0.76) < 0.055);
          const nearHub = r < hubR + 1.2 && r > hubR - 0.8;
          if (nearOut || nearToothSide || nearHub) {
            plot(x, y, K);
          } else if (r < 2.1) {
            plot(x, y, dx < 0 && dy < 0 ? W : K);
          } else {
            // Directional metallic brass bevel shading (bright top-left, engraved mid-right)
            const light = (-dx * 0.6 - dy * 0.7) / Math.max(1, r);
            let dens = 0.22 - light * 0.25;
            if (r > rootR - 2.0 && r < rootR) dens += 0.28; // engraved rim ring groove
            if (r > innerRimR + 1.5 && r < innerRimR + 3.0 && light > 0.15) dens = 0.0; // crisp specular ring
            if (onSpoke && Math.abs(spokeSec - 0.5) > 0.09) dens = 1.0;
            plot(x, y, bayer(x, y) < clamp(dens, 0, 1) ? K : W);
          }
        } else if (r <= maxR + 1.7 && !inCutout) {
          // Crisp dark ink outer contour around every rotating tooth
          plot(x, y, K);
        } else if (inCutout) {
          // Show dark recessed shop wall inside spoke cutouts with delicate clockwork line
          const dCut = Math.min(r - hubR, innerRimR - r);
          plot(x, y, dCut < 1.5 ? K : (bayer(x, y) < 0.78 ? K : W));
        }
      }
    }
    // Crisp clock hand accent spinning subtly at center hub
    const hx = cx + Math.cos(ang * 2) * 4;
    const hy = cy + Math.sin(ang * 2) * 4;
    plot(cx, cy, W);
    plot(Math.round((cx + hx) * 0.5), Math.round((cy + hy) * 0.5), W);
  }

  function drawSmoke(t) {
    for (let i = 0; i < 3; i++) {
      const u = ((t / FRAMES) + i / 3) % 1;
      const cx = 43 + Math.sin(u * Math.PI * 2 + i) * 4 + u * 6;
      const cy = 19 - u * 10;
      const r = (1 - u * 0.65) * 4.5 * Math.sin(u * Math.PI);
      if (r < 1.1 || cy < 5) continue;
      for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
        for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r - 0.5) plot(cx + dx, cy + dy, W);
          else if (d <= r + 0.8) plot(cx + dx, cy + dy, K);
        }
      }
    }
  }

  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W); plot(cx, cy + i, W);
    }
    plot(cx, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Smooth constant-speed rotation: exactly 1 full tooth pitch (2π/8 = π/4) -> seamless!
    // Actually 2 tooth pitches (π/2) looks super lively & clearly rotating!
    const ang = (t / FRAMES) * (Math.PI / 2);
    drawGear(GX, GY, ang);

    // Chimney smoke puffs gently drifting up-right
    drawSmoke(t);

    // Crisp glint on sunlit gear tooth edge
    const gP = Math.sin(t / FRAMES * Math.PI * 4);
    if (gP > 0.35) star(GX - 14, GY - 15, 2 + Math.round(4 * (gP - 0.35) / 0.65));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockmaker_gable_shop_mono;
},
function(){
const pendulum_lissajous_sand_mono = (() => {
  // 八の字を描くリサージュ振り子　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  let t0 = N, t1 = N, t2 = 0, t3 = 0;

  function setTmp(x, y, v) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !v) return;
    tmp[y * N + x] = v;
    if (x < t0) t0 = x;
    if (y < t1) t1 = y;
    if (x > t2) t2 = x;
    if (y > t3) t3 = y;
  }
  function commit(edge, thick) {
    if (t2 < t0) return;
    const x0 = Math.max(2, t0 - thick), y0 = Math.max(2, t1 - thick);
    const x1 = Math.min(N - 3, t2 + thick), y1 = Math.min(N - 3, t3 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) base[i] = edge;
      }
    }
    for (let y = t1; y <= t3; y++) tmp.fill(0, y * N + t0, y * N + t2 + 1);
    t0 = t1 = N; t2 = t3 = 0;
  }

  // Precompute Lissajous infinity curve points inside sand dish (cx=78, cy=114)
  const CX = 78, CY = 113;
  const AX = 35, AY = 14;
  const curvePts = [];
  const SAMPLES = 120;
  for (let i = 0; i < SAMPLES; i++) {
    const ph = (i / SAMPLES) * Math.PI * 2;
    curvePts.push([CX + Math.sin(ph) * AX, CY + Math.sin(ph * 2) * AY]);
  }
  function distToLissajous(x, y) {
    let minD = 999;
    for (let i = 0; i < SAMPLES; i++) {
      const d = Math.hypot(x - curvePts[i][0], y - curvePts[i][1]);
      if (d < minD) minD = d;
    }
    return minD;
  }

  // 1) Wooden circular sand dish base (3/4 oval perspective)
  for (let y = 84; y <= 141; y++) {
    for (let x = 16; x <= 140; x++) {
      const dx = (x - 78) / 59, dy = (y - 109) / 25;
      const r = Math.hypot(dx, dy);
      const dxB = (x - 78) / 59, dyB = (y - 117) / 25;
      const rB = Math.hypot(dxB, dyB);
      if (r <= 1.0) {
        if (r > 0.87) {
          // Carved wooden outer rim bevel
          let dens = 0.34 + dx * 0.25 + (dy > 0 ? 0.16 : -0.14);
          if (Math.abs(r - 0.885) < 0.025) dens = 0.96;
          if (dy < -0.25 && Math.abs(r - 0.935) < 0.03) dens = 0.0; // sunlit rim highlight
          setTmp(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
        } else {
          // Rich dark raked sand tray interior so the white glowing figure-8 pops!
          const rake = Math.sin(r * 28) > 0.5 ? 0.08 : -0.05;
          let dens = 0.78 + rake + (dy < -0.2 ? 0.08 : -0.04);
          const dl = distToLissajous(x, y);
          if (dl < 2.2) {
            setTmp(x, y, 1); // crisp etched white sand groove
          } else if (dl < 3.6) {
            setTmp(x, y, 2); // engraved trench shadow border
          } else if (dl < 5.5 && bayer(x, y) < 0.45) {
            setTmp(x, y, 2);
          } else {
            setTmp(x, y, bayer(x, y) < clamp(dens, 0.2, 0.96) ? 2 : 1);
          }
        }
      } else if (rB <= 1.0 && y > 109) {
        // Curved thick mahogany base skirt
        let dens = 0.58 + dx * 0.22 + (y - 114) * 0.015;
        if (((x + y * 2) % 6 === 0)) dens += 0.16;
        if (y > 136) dens = 0.96;
        if (dx < -0.5 && y < 126) dens -= 0.25;
        setTmp(x, y, bayer(x, y) < clamp(dens, 0.1, 0.98) ? 2 : 1);
      }
    }
  }
  commit(2, 2);

  // 2) Two turned wooden vertical support pillars rising from rim
  for (const px of [31, 125]) {
    const isRight = px > 78;
    for (let y = 26; y <= 105; y++) {
      // Decorative lathe collars near top & bottom
      const bulge = (y > 28 && y < 35) || (y > 93 && y < 100) ? 2.0 : 0;
      const hw = 4.2 + bulge;
      for (let x = Math.floor(px - hw); x <= Math.ceil(px + hw); x++) {
        const u = (x - px) / hw;
        let dens = 0.36 + u * 0.32 + (isRight ? 0.10 : 0);
        if (u < -0.4 && u > -0.78) dens = 0.02; // crisp bright specular highlight stripe
        if (y === 31 || y === 96) dens = 0.95; // lathe groove
        if (y === 99) dens = 0.0;
        setTmp(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      }
    }
    commit(2, 2);
  }

  // 3) Top horizontal wooden crossbar spanning pillars
  for (let y = 21; y <= 31; y++) {
    for (let x = 21; x <= 135; x++) {
      const u = (y - 21) / 10;
      let dens = 0.14 + u * 0.56;
      if (y === 22 || y === 23) dens = 0.0; // sunlit cylindrical crest
      if (y > 28) dens = 0.85;
      if (Math.sin(x * 0.14 + y * 0.5) > 0.72 && u > 0.25) dens += 0.22;
      setTmp(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
    }
  }
  commit(2, 2);

  // Brass turned caps at both ends of crossbar + two pivot suspension rings
  for (const bx of [22, 134]) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 3.8, dy / 5.5);
        if (d <= 1.0) setTmp(bx + dx, 26 + dy, dx < -0.5 ? 1 : (bayer(bx + dx, 26 + dy) < 0.72 ? 2 : 1));
      }
    }
    commit(2, 2);
  }
  const PIVOT_L = [49, 32], PIVOT_R = [107, 32];
  for (const [px, py] of [PIVOT_L, PIVOT_R]) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.5 && d >= 1.8) setTmp(px + dx, py + dy, dx < 0 && dy < 0 ? 1 : 2);
        else if (d < 1.8) setTmp(px + dx, py + dy, 1);
      }
    }
    commit(2, 1);
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 1 && yi > 1 && xi < N - 2 && yi < N - 2) out[yi * N + xi] = col;
  }
  function thickLine(x0, y0, x1, y1, col, halo) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    if (halo) {
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) + Math.abs(dy) <= 2) plot(x + dx, y + dy, K);
          }
        }
      }
    }
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      plot(x, y, col);
      plot(x + 1, y, col);
    }
  }

  function drawBob(cx, cy) {
    // Small sculpted brass/crimson plumb bob with sand-nozzle tip & bright specular cut
    // Upper stem collar
    for (let dy = -11; dy <= -6; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        plot(cx + dx, cy + dy, Math.abs(dx) === 2 ? K : (dx < 0 ? W : K));
      }
    }
    // Round heavy bob sphere
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const r = Math.hypot(dx, dy);
        if (r > 8.6) continue;
        if (r > 6.6) plot(cx + dx, cy + dy, K);
        else {
          const light = (-dx * 0.55 - dy * 0.65) / 6.6;
          if (dx >= -4 && dx <= -1 && dy >= -4 && dy <= -1) plot(cx + dx, cy + dy, W);
          else plot(cx + dx, cy + dy, bayer(cx + dx, cy + dy) < (0.62 - light * 0.45) ? K : W);
        }
      }
    }
    // Bottom pouring cone nozzle pointing straight to sand curve
    for (let dy = 7; dy <= 14; dy++) {
      const hw = Math.max(0, (14 - dy) * 0.52);
      for (let dx = -Math.ceil(hw + 1); dx <= Math.ceil(hw + 1); dx++) {
        if (Math.abs(dx) <= hw) plot(cx + dx, cy + dy, dx < 0 ? W : K);
        else plot(cx + dx, cy + dy, K);
      }
    }
  }

  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W); plot(cx, cy + i, W);
    }
    plot(cx, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    const ph = (t / FRAMES) * Math.PI * 2;
    const tipX = CX + Math.sin(ph) * AX;
    const tipY = CY + Math.sin(ph * 2) * AY;

    // Bright glowing trail ribbon chasing behind the swinging pendulum tip along the ∞ track
    for (let back = 1; back <= 22; back++) {
      const p2 = ph - back * 0.095;
      const tx = CX + Math.sin(p2) * AX;
      const ty = CY + Math.sin(p2 * 2) * AY;
      const rad = back < 7 ? 2.6 : back < 14 ? 1.8 : 1.0;
      const ir = Math.ceil(rad);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) <= rad && (back < 13 || bayer(tx + dx, ty + dy) < 0.72)) {
            plot(tx + dx, ty + dy, W);
          }
        }
      }
    }

    // Dynamic Y-shaped suspension cord joining fixed crossbar rings to swinging bead knot
    const bobX = tipX;
    const bobY = tipY - 17;
    const knotX = CX + (tipX - CX) * 0.36;
    const knotY = 58 + (tipY - CY) * 0.14;

    thickLine(PIVOT_L[0], PIVOT_L[1] + 2, knotX, knotY, W, true);
    thickLine(PIVOT_R[0], PIVOT_R[1] + 2, knotX, knotY, W, true);
    thickLine(knotX, knotY, bobX, bobY - 8, W, true);

    // Metallic bead slider at Y junction
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.3) plot(knotX + dx, knotY + dy, dx < 0 && dy < 0 ? W : (bayer(knotX + dx, knotY + dy) < 0.35 ? K : W));
        else if (d <= 3.7) plot(knotX + dx, knotY + dy, K);
      }
    }

    drawBob(Math.round(bobX), Math.round(bobY));

    // Tiny bright sand sparkle right where the nozzle traces the ∞ path
    star(tipX, tipY, 3 + (t % 6 < 3 ? 2 : 0));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pendulum_lissajous_sand_mono;
},
function(){
const marionette_carver_elder_mono = (() => {
  // 木偶の顔を彫る優しい人形職人　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const FRAMES = 48;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0=transparent, 1=white, 2=black
  const base = new Uint8Array(N * N);
  const tmp = new Uint8Array(N * N);
  let t0 = N, t1 = N, t2 = 0, t3 = 0;

  function setBuf(buf, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > N - 4 || yi > N - 4 || !v) return;
    buf[yi * N + xi] = v;
    if (buf === tmp) {
      if (xi < t0) t0 = xi;
      if (yi < t1) t1 = yi;
      if (xi > t2) t2 = xi;
      if (yi > t3) t3 = yi;
    }
  }
  function oval(buf, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          setBuf(buf, x, y, typeof fn === "number" ? fn : fn(x, y, u, v));
        }
      }
    }
  }
  function capsule(buf, x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      oval(buf, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, fn);
    }
  }
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(buf, pts, fn) {
    let minY = N, maxY = 0, minX = N, maxX = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        if (inPoly(x, y, pts)) setBuf(buf, x, y, typeof fn === "number" ? fn : fn(x, y));
      }
    }
  }
  function commit(edge, thick) {
    if (t2 < t0) return;
    const x0 = Math.max(2, t0 - thick), y0 = Math.max(2, t1 - thick);
    const x1 = Math.min(N - 3, t2 + thick), y1 = Math.min(N - 3, t3 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { base[i] = tmp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) base[i] = edge;
      }
    }
    for (let y = t1; y <= t3; y++) tmp.fill(0, y * N + t0, y * N + t2 + 1);
    t0 = t1 = N; t2 = t3 = 0;
  }

  // Manga soft shading helpers
  function skinShade(x, y, u, v) {
    const blush = Math.hypot(Math.abs(u) - 0.56, v - 0.14) < 0.25;
    let d = Math.max(0, u * 0.22 + v * 0.16);
    if (blush) d = Math.max(d, 0.20);
    return bayer(x, y) < d ? 2 : 1;
  }

  // Ground shadow under boots
  oval(base, 81, 138, 44, 5, (x, y, u, v) => bayer(x, y) < (1 - u * u - v * v) * 0.52 ? 2 : 0);

  // 1) Sturdy cuffed workshop boots
  for (const [bx, isR] of [[68, false], [94, true]]) {
    oval(tmp, bx + (isR ? 2 : -2), 131, 12, 8, (x, y, u, v) => {
      if (y > 133) return 2; // sole
      let d = 0.72 + (isR ? 0.12 : 0) + v * 0.18;
      if (u < -0.2 && v < -0.15) d = 0.08; // bright glossy toe cap
      return bayer(x, y) < clamp(d, 0, 1) ? 2 : 1;
    });
    commit(2, 2);
  }

  // 2) Trousers legs
  for (const lx of [69, 93]) {
    poly(tmp, [[lx - 9, 108], [lx + 9, 108], [lx + 9, 128], [lx - 9, 128]], (x, y) => {
      let d = 0.42 + (x > lx ? 0.24 : -0.12);
      if (((x + y) % 5 === 0) && x > lx - 2) d += 0.18;
      return bayer(x, y) < d ? 2 : 1;
    });
    commit(2, 2);
  }

  // 3) Rolled-sleeve white work shirt torso & forearms
  poly(tmp, [[54, 72], [108, 72], [112, 106], [50, 106]], (x, y) => {
    let d = 0.04 + (x > 92 ? 0.16 : 0) + (y > 95 ? 0.12 : 0);
    return bayer(x, y) < d ? 2 : 1;
  });
  commit(2, 2);

  // Left arm holding out the wooden marionette
  capsule(tmp, 55, 80, 42, 89, 8.5, (x, y, u, v) => bayer(x, y) < (0.06 + v * 0.18) ? 2 : 1);
  commit(2, 2);
  // Left forearm & cuff + hand
  capsule(tmp, 43, 88, 39, 92, 6.2, skinShade);
  commit(2, 2);

  // Right arm holding gleaming carving chisel up
  capsule(tmp, 106, 79, 122, 86, 8.5, (x, y, u, v) => bayer(x, y) < (0.12 + v * 0.20 + u * 0.10) ? 2 : 1);
  commit(2, 2);
  // Right hand gripping chisel
  oval(tmp, 124, 83, 6.8, 6.2, skinShade);
  commit(2, 2);

  // 4) Rich dark leather craftsman apron with shoulder straps, stitches & front pocket!
  poly(tmp, [[58, 71], [104, 71], [107, 117], [55, 117]], (x, y) => {
    let d = 0.62 + (x - 81) * 0.008;
    // Vertical crease & diagonal woodcut hatch shading on heavy leather
    if (y > 92 && ((x + y) % 5 === 0)) d += 0.14;
    if (Math.abs(x - 63) < 2 || Math.abs(x - 99) < 2) d = (y % 4 === 0) ? 0.0 : 0.96; // dashed stitching
    if (y === 113 && x > 59 && x < 103) d = (x % 4 === 0) ? 0.0 : 0.96;
    // Apron pocket outline & lighter top bevel
    if (x >= 72 && x <= 90 && y >= 92 && y <= 107) {
      if (y === 92 || y === 93) return 1; // pocket rim highlight
      if (x === 72 || x === 90 || y === 107) return 2;
      if (y === 96 && x > 74 && x < 88 && (x % 3 === 0)) return 1;
    }
    // Crisp specular edge highlight on left curve of apron
    if (x >= 57 && x <= 60 && y > 74 && y < 108) d -= 0.24;
    return bayer(x, y) < clamp(d, 0, 1) ? 2 : 1;
  });
  commit(2, 2);
  // Shoulder bib straps
  for (const [sx0, sx1] of [[65, 67], [95, 97]]) {
    poly(tmp, [[sx0 - 3, 66], [sx0 + 3, 66], [sx1 + 3, 82], [sx1 - 3, 82]], (x, y) => {
      if (y >= 78 && y <= 81 && Math.abs(x - sx1) < 2) return 1; // brass rivet
      return bayer(x, y) < 0.78 ? 2 : 1;
    });
    commit(2, 1);
  }
  // White shirt V-collar peek
  poly(tmp, [[73, 67], [89, 67], [81, 79]], () => 1);
  commit(2, 2);

  // 5) Fluffy white side-hair puffs behind round head
  oval(tmp, 53, 45, 11.5, 14, (x, y, u, v) => bayer(x, y) < Math.max(0, u * 0.12 + v * 0.24) ? 2 : 1);
  oval(tmp, 109, 45, 11.5, 14, (x, y, u, v) => bayer(x, y) < Math.max(0, u * 0.28 + v * 0.26) ? 2 : 1);
  oval(tmp, 81, 31, 28, 17, (x, y, u, v) => bayer(x, y) < Math.max(0, (v + 0.2) * 0.16 + u * 0.14) ? 2 : 1);
  commit(2, 2);
  // Hair tuft ink flicks
  for (let i = 0; i < 4; i++) {
    base[(37 + i * 5) * N + 48] = 2;
    base[(38 + i * 5) * N + 49] = 2;
    base[(37 + i * 5) * N + 114] = 2;
    base[(38 + i * 5) * N + 113] = 2;
  }

  // Ears
  oval(tmp, 56, 51, 5.2, 6.2, skinShade);
  oval(tmp, 106, 51, 5.2, 6.2, skinShade);
  commit(2, 2);

  // Warm elder face sphere
  oval(tmp, 81, 49, 25, 22.5, (x, y, u, v) => {
    let d = Math.max(0, u * 0.18 + v * 0.14);
    if (Math.hypot(Math.abs(u) - 0.54, v - 0.18) < 0.22) d = 0.22; // gentle rosy cheeks
    if (v < -0.55) d = 0.0; // shiny bald forehead highlight
    return bayer(x, y) < d ? 2 : 1;
  });
  commit(2, 3);

  // Eyebrows & spectacles frames
  for (const bx of [68, 94]) {
    oval(base, bx, 40, 7.5, 2.8, (x, y, u, v) => (v > 0.25 ? 2 : (bayer(x, y) < 0.18 ? 2 : 1)));
    // Spec rectangle outline
    for (let y = 44; y <= 53; y++) {
      for (let x = bx - 8; x <= bx + 8; x++) {
        if (x === bx - 8 || x === bx + 8 || y === 44 || y === 53 || y === 45) {
          base[y * N + x] = 2;
        }
      }
    }
    // Subtle spectacle lens glare slash
    base[47 * N + (bx - 5)] = 2;
    base[46 * N + (bx - 4)] = 2;
  }
  // Glasses bridge bar
  for (let x = 76; x <= 86; x++) { base[47 * N + x] = 2; base[48 * N + x] = 2; }

  // Warm bulbous nose
  oval(tmp, 81, 53, 5.5, 4.2, (x, y, u, v) => bayer(x, y) < Math.max(0, v * 0.45 + u * 0.2) ? 2 : 1);
  commit(2, 1);

  // Kindly thick white mustache & beard rounding the chin
  oval(tmp, 81, 66, 17, 9.5, (x, y, u, v) => {
    let d = Math.max(0, v * 0.26 + u * 0.12);
    if (v > 0.4 && ((x % 4 === 0))) d = 0.85;
    return bayer(x, y) < d ? 2 : 1;
  });
  oval(tmp, 73, 59, 9.5, 4.8, (x, y, u, v) => v > 0.65 ? 2 : (bayer(x, y) < 0.12 ? 2 : 1));
  oval(tmp, 89, 59, 9.5, 4.8, (x, y, u, v) => v > 0.65 ? 2 : (bayer(x, y) < 0.12 ? 2 : 1));
  commit(2, 2);

  // Little smiling mouth peek under mustache
  for (let x = 78; x <= 84; x++) {
    base[63 * N + x] = 2;
    if (x > 78 && x < 84) base[64 * N + x] = 2;
  }

  // Static miniature wooden marionette body held up in the elder's left hand (x=28..42, y=64..102)
  oval(tmp, 31, 69, 8.2, 8.2, (x, y, u, v) => bayer(x, y) < Math.max(0, 0.16 + u * 0.28 + v * 0.22) ? 2 : 1);
  commit(2, 2);
  // Puppet cute bead eyes & hair tuft
  base[68 * N + 28] = 2; base[68 * N + 34] = 2;
  base[61 * N + 30] = 2; base[61 * N + 31] = 2; base[62 * N + 32] = 2;
  // Puppet tunic body
  poly(tmp, [[25, 78], [37, 78], [39, 95], [23, 95]], (x, y) => {
    let d = 0.48 + (x > 31 ? 0.18 : 0);
    if (y === 89 || y === 90) return 1; // sash belt
    return bayer(x, y) < d ? 2 : 1;
  });
  commit(2, 2);
  // Puppet dangling wooden legs
  capsule(tmp, 27, 96, 25, 105, 2.5, (x, y) => bayer(x, y) < 0.35 ? 2 : 1);
  capsule(tmp, 35, 96, 37, 105, 2.5, (x, y) => bayer(x, y) < 0.42 ? 2 : 1);
  commit(2, 1);

  // Wooden chisel handle extending from right hand (static base)
  capsule(tmp, 125, 81, 131, 70, 3.2, (x, y) => bayer(x, y) < 0.56 ? 2 : 1);
  commit(2, 2);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 1 && yi > 1 && xi < N - 2 && yi < N - 2) out[yi * N + xi] = col;
  }
  function drawDynCapsule(x0, y0, x1, y1, r, shade) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    // First ink outline pass
    for (let i = 0; i <= n; i++) {
      const cx = x0 + (x1 - x0) * i / n, cy = y0 + (y1 - y0) * i / n;
      const ir = Math.ceil(r + 1.5);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) <= r + 1.3) plot(cx + dx, cy + dy, K);
        }
      }
    }
    // Then stippled interior fill
    for (let i = 0; i <= n; i++) {
      const cx = x0 + (x1 - x0) * i / n, cy = y0 + (y1 - y0) * i / n;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) <= r - 0.1) {
            plot(cx + dx, cy + dy, bayer(cx + dx, cy + dy) < shade ? K : W);
          }
        }
      }
    }
  }
  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plot(cx + i, cy - 1, K); plot(cx + i, cy + 1, K);
      plot(cx - 1, cy + i, K); plot(cx + 1, cy + i, K);
    }
    for (let i = -ir; i <= ir; i++) {
      plot(cx + i, cy, W); plot(cx, cy + i, W);
    }
    plot(cx, cy, W);
  }

  return function(frame = 0) {
    const t = ((frame % FRAMES) + FRAMES) % FRAMES;
    for (let i = 0; i < N * N; i++) {
      const v = base[i];
      out[i] = v === 2 ? K : v === 1 ? W : 0;
    }

    // Kindly smiling eye blink animation
    const blink = (t >= 34 && t <= 39);
    for (const bx of [68, 94]) {
      if (blink) {
        // Gentle curved closed smiling eye arc
        for (let dx = -4; dx <= 4; dx++) {
          const y = 49 + (dx * dx < 6 ? 0 : 1);
          plot(bx + dx, y, K);
          plot(bx + dx, y + 1, K);
        }
      } else {
        // Happy squinting inverted-U arch eyes
        for (let dx = -4; dx <= 4; dx++) {
          const y = 49 - (dx * dx < 5 ? 2 : dx * dx < 12 ? 1 : 0);
          plot(bx + dx, y, K);
          plot(bx + dx, y + 1, K);
        }
      }
    }

    // Animated marionette arms: elder gently waves/tests the wooden doll's jointed arm!
    const swing = Math.sin((t / FRAMES) * Math.PI * 2);
    const lArmX = 16 + Math.sin(swing * 0.9) * 2.5;
    const lArmY = 74 - swing * 7.5;
    drawDynCapsule(24, 80, lArmX, lArmY, 2.2, 0.25);

    const rArmX = 43;
    const rArmY = 77 + swing * 4.0;
    drawDynCapsule(37, 80, rArmX, rArmY, 2.2, 0.35);

    // Gleaming silver carving chisel blade angling gently with glint
    const tilt = Math.sin((t / FRAMES) * Math.PI * 2) * 2.2;
    drawDynCapsule(131, 69, 137 + tilt * 0.6, 56 + tilt, 2.0, 0.08);
    // Crisp specular edge down the chisel blade
    for (let i = 0; i < 10; i++) {
      const u = i / 10;
      plot(131 + (6 + tilt * 0.6) * u - 1, 68 + (-12 + tilt) * u, W);
    }

    // Warm cheerful sparkle star beside the chisel blade tip
    const sPulse = Math.max(0, Math.sin((t / FRAMES) * Math.PI * 2 - 0.8));
    if (sPulse > 0.25) star(136, 48, 2 + Math.round(5 * sPulse));

    // Tiny motion ticks near the waving puppet hand when raised highest
    if (Math.abs(swing) > 0.65) {
      const my = Math.round(lArmY) - 4;
      plot(13, my, K); plot(14, my - 1, K);
      plot(12, my + 4, K); plot(13, my + 3, K);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marionette_carver_elder_mono;
}
]);
