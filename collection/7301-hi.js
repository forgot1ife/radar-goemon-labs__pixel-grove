window.pixelBatch("7301-hi",[
function(){
const brass_cable_stripper_hi = (() => {
  // 被覆を剥く赤いワイヤーストリッパー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.5) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  const outD = hex("#1f121a");
  const outRed = hex("#3d0c14");
  const rRed = R("#54111c", "#851822", "#b82527", "#de3f33", "#f56a54", "#ffa28c");
  const rSteel = R("#283042", "#404d66", "#60718f", "#8799b5", "#b2c2d9", "#dbe6f2", "#ffffff");
  const rBrass = R("#4d2810", "#824916", "#bd7621", "#e8a832", "#ffda6b", "#fff5b8");
  const rCopper = R("#5c2210", "#9e4418", "#db712a", "#ffa85c");

  const pivX = 82, pivY = 74;

  function drawHalfTool(side, openAng) {
    // side: -1 left half, +1 right half
    const a = side * openAng;
    const ca = Math.cos(a), sa = Math.sin(a);
    // Transform local tool coordinates into canvas rotating around pivot
    function toWorld(lx, ly) {
      return [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    }

    // 1. Curved red ergonomic rubber handle extending downward (ly = 12..70)
    for (let ly = 12; ly <= 70; ly++) {
      const t = (ly - 12) / 58;
      // Curved outward bow + ergonomic flared finger stop near ly=18
      const bow = side * (11.5 + Math.sin(t * Math.PI * 0.86) * 8.5 + (t < 0.16 ? 4.5 * (1 - t / 0.16) : 0));
      const hw = 7.8 + Math.sin(t * Math.PI * 0.9) * 2.2 - (t > 0.88 ? (t - 0.88) * 32 : 0);
      for (let off = -Math.ceil(hw); off <= Math.ceil(hw); off++) {
        const lx = bow + off;
        const [wx, wy] = toWorld(lx, ly);
        const px = Math.round(wx), py = Math.round(wy);
        if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
        const nx = off / (hw + 0.1);
        const grip = (ly > 24 && ly < 64 && (ly % 5 === 0)) ? -0.18 : 0;
        const l = clamp(0.58 - nx * 0.36 - side * 0.08 + grip + (t < 0.1 ? 0.12 : 0), 0, 1);
        buf[py * N + px] = pick(rRed, l, px, py, 0.45);
        tag[py * N + px] = 2;
      }
    }

    // 2. Brushed steel jaw blade extending upward (ly = -52..14)
    for (let ly = -52; ly <= 14; ly++) {
      const t = clamp((-ly) / 52, 0, 1);
      const innerEdge = side * (1.5 + t * 2.2);
      const outerEdge = side * (14.5 - Math.pow(t, 1.4) * 5.2);
      const xMin = Math.min(innerEdge, outerEdge), xMax = Math.max(innerEdge, outerEdge);
      for (let lx = Math.floor(xMin); lx <= Math.ceil(xMax); lx++) {
        // Semicircular wire-gauge stripping notches along inner edge!
        const inNotch =
          Math.hypot(lx - innerEdge, ly + 18) < 4.5 ||
          Math.hypot(lx - innerEdge, ly + 31) < 3.6 ||
          Math.hypot(lx - innerEdge, ly + 42) < 2.8;
        if (inNotch) continue;
        const [wx, wy] = toWorld(lx, ly);
        const px = Math.round(wx), py = Math.round(wy);
        if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
        const wNorm = (lx - innerEdge) / (outerEdge - innerEdge + 0.01);
        const brush = (hash2(0, ly) - 0.5) * 0.12;
        const bevel = wNorm < 0.25 ? 0.24 : (wNorm > 0.85 ? -0.18 : 0);
        const l = clamp(0.56 - side * 0.14 + bevel + brush + t * 0.12, 0, 1);
        buf[py * N + px] = pick(rSteel, l, px, py, 0.45);
        tag[py * N + px] = 1;
      }
    }
  }

  function drawWireSegment(x0, x1, cy, coreOnly, yShift = 0) {
    for (let x = Math.round(x0); x <= Math.round(x1); x++) {
      for (let dy = -3.8; dy <= 3.8; dy += 0.7) {
        const y = Math.round(cy + dy + yShift);
        if (x < 4 || x > N - 5 || y < 4 || y > N - 5) continue;
        if (coreOnly && Math.abs(dy) > 1.8) continue;
        const r = coreOnly ? rCopper : rRed;
        const l = clamp(0.68 - dy * (coreOnly ? 0.24 : 0.16), 0, 1);
        buf[y * N + x] = pick(r, l, x, y, 0.35);
        tag[y * N + x] = coreOnly ? 3 : 2;
      }
    }
  }

  function render(t) {
    buf.fill(0);
    tag.fill(0);
    const p = t / 48;
    // Two brisk snip cycles with lively rebound flex across 48 frames
    const cycle = (p * 2) % 1;
    const snip = cycle < 0.24 ? 1 - Math.sin((cycle / 0.24) * Math.PI) : 0;
    const flex = 0.03 * Math.sin(p * Math.PI * 6);
    const openAng = Math.max(0.03, 0.05 + 0.19 * (cycle < 0.24 ? snip : Math.min(1, (cycle - 0.24) / 0.28)) + flex);

    // Horizontal red cable behind jaws (exposed copper core center!)
    drawWireSegment(32, 66, 48, false);
    drawWireSegment(98, 132, 48, false);
    drawWireSegment(64, 100, 48, true);

    // Draw both tool halves around central pivot
    drawHalfTool(-1, openAng);
    drawHalfTool(1, openAng);

    // Center brushed brass pivot medallion bolt
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.2) continue;
        const px = pivX + dx, py = pivY + dy;
        const isRing = d > 7.8;
        const l = clamp((isRing ? 0.42 : 0.72) - dx * 0.04 - dy * 0.045, 0, 1);
        buf[py * N + px] = pick(rBrass, l, px, py, 0.4);
        // Slotted screw line
        if (!isRing && Math.abs(dx - dy * 0.6) < 1.2 && d < 6.2) buf[py * N + px] = rBrass[0];
        tag[py * N + px] = 3;
      }
    }

    // Popping red wire insulation jacket scraps arcing away briskly on snip!
    if (cycle >= 0.1 && cycle < 0.85) {
      const f = (cycle - 0.1) / 0.75;
      for (const sgn of [-1, 1]) {
        const cx = pivX + sgn * (18 + f * 30);
        const cy = 46 - Math.sin(f * Math.PI) * 24 + f * 12;
        const ang = sgn * f * 2.8;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let lx = -5; lx <= 5; lx++) {
          for (let ly = -3; ly <= 3; ly++) {
            const px = Math.round(cx + lx * ca - ly * sa);
            const py = Math.round(cy + lx * sa + ly * ca);
            if (px < 6 || px > N - 7 || py < 6 || py > N - 7) continue;
            buf[py * N + px] = pick(rRed, clamp(0.68 - ly * 0.18, 0, 1), px, py, 0.35);
            tag[py * N + px] = 2;
          }
        }
      }
    }

    // Little crisp metallic glint at jaw snip point
    if (cycle > 0.08 && cycle < 0.24) {
      const gx = pivX, gy = 48;
      for (let r = -6; r <= 6; r++) {
        buf[gy * N + gx + r] = rSteel[6];
        buf[(gy + r) * N + gx] = rSteel[6];
        tag[gy * N + gx + r] = 4;
        tag[(gy + r) * N + gx] = 4;
      }
    }

    // Selective crisp colored outlines
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        const n2 = buf[i - 2] || buf[i + 2] || buf[i - 2 * N] || buf[i + 2 * N];
        if (n1 || (n2 && y > 100)) {
          const tg = tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N];
          if (tg === 4) continue;
          out[i] = tg === 2 ? outRed : outD;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_cable_stripper_hi;
},
function(){
const wooden_gears_board_toy_hi = (() => {
  // 噛み合って回る虹色歯車ボード　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const staticBoard = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.5) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  const outWood = hex("#2e1c11");
  const rBirch = R("#7a5130", "#a67549", "#c99b6a", "#e0bc8b", "#f0d7ae", "#faf0d4");
  const rRed = R("#5e1620", "#8f212b", "#c43536", "#e65b4c", "#f78d79", "#ffc2b3");
  const rYel = R("#70470f", "#a87018", "#db9f24", "#f5c73b", "#ffe16b", "#fff4b0");
  const rGrn = R("#1a472a", "#266e38", "#3b9c43", "#60c453", "#8de372", "#c8f7b0");
  const rBlu = R("#162c63", "#1e4494", "#2e68c4", "#4d91e3", "#7cb8f7", "#bae0ff");
  const rPeg = R("#5c3a21", "#8c5c36", "#ba8758", "#deb583", "#f7dca8");

  // Rounded plywood base board (x: 19..145, y: 24..140, thickness down to 146)
  function inBoard(x, y, yShift = 0) {
    const lx0 = 20, lx1 = 144, ly0 = 24 + yShift, ly1 = 136 + yShift, r = 18;
    if (x < lx0 || x > lx1 || y < ly0 || y > ly1) return false;
    const cx = clamp(x, lx0 + r, lx1 - r);
    const cy = clamp(y, ly0 + r, ly1 - r);
    return Math.hypot(x - cx, y - cy) <= r;
  }

  for (let y = 20; y <= 148; y++) {
    for (let x = 16; x <= 148; x++) {
      const idx = y * N + x;
      if (inBoard(x, y, 0)) {
        // Warm horizontal birch plywood wood-grain texture
        const wave = Math.sin(y * 0.34 + snoise(x * 0.05, y * 0.14) * 4.5);
        const grain = wave * 0.12 + (hash2(x, y) - 0.5) * 0.05;
        const bevel = !inBoard(x, y - 3, 0) ? 0.16 : (!inBoard(x, y + 3, 0) ? -0.18 : 0);
        staticBoard[idx] = pick(rBirch, clamp(0.68 + grain + bevel - (y - 24) * 0.0012, 0, 1), x, y, 0.55);
      } else if (inBoard(x, y, 7)) {
        // Side thickness edge beneath top wooden face
        staticBoard[idx] = pick(rBirch, clamp(0.24 - (y - 128) * 0.015, 0, 1), x, y, 0.45);
      }
    }
  }
  // 4 corner brass/steel mounting screws on wooden board
  for (const [sx, sy] of [[31, 35], [133, 35], [31, 125], [133, 125]]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) > 2.8) continue;
        staticBoard[(sy + dy) * N + (sx + dx)] = (dx + dy === 0) ? rPeg[0] : (dx < 0 && dy < 0 ? rPeg[4] : rPeg[2]);
      }
    }
  }

  // 4 mechanically meshed rainbow wooden gears!
  // Equal tooth pitch -> exact proportional radii & exact 1-tooth advance per 48 frames!
  const gears = [
    { cx: 56, cy: 61, rOut: 25, rIn: 19, teeth: 10, dir: 1, ramp: rRed, ph: 0.0 },
    { cx: 79, cy: 89, rOut: 20.5, rIn: 15, teeth: 8, dir: -1, ramp: rYel, ph: 0.35 },
    { cx: 106, cy: 64, rOut: 25, rIn: 19, teeth: 10, dir: 1, ramp: rGrn, ph: 0.2 },
    { cx: 112, cy: 105, rOut: 20.5, rIn: 15, teeth: 8, dir: -1, ramp: rBlu, ph: 0.1 }
  ];

  // Pre-outline static rounded birch plywood base board once at init!
  const outlinedBoard = new Uint32Array(N * N);
  for (let y = 18; y <= 150; y++) {
    for (let x = 14; x <= 150; x++) {
      const i = y * N + x;
      if (staticBoard[i]) outlinedBoard[i] = staticBoard[i];
      else if (staticBoard[i - 1] || staticBoard[i + 1] || staticBoard[i - N] || staticBoard[i + N] || (y > 125 && staticBoard[i - 2 * N])) {
        outlinedBoard[i] = outWood;
      }
    }
  }

  function drawGear(g, p) {
    // Advance exactly 1 full tooth pitch per loop for crisp seamless interlocking!
    const rot = g.ph + g.dir * p * ((Math.PI * 2) / g.teeth);
    const rMax = g.rOut + 0.5;
    const rMax2 = rMax * rMax;
    const rHole2 = 11.56;
    const hr = g.rIn * 0.56;
    const holeCos = [Math.cos(rot), Math.cos(rot + Math.PI * 0.5), Math.cos(rot + Math.PI), Math.cos(rot + Math.PI * 1.5)];
    const holeSin = [Math.sin(rot), Math.sin(rot + Math.PI * 0.5), Math.sin(rot + Math.PI), Math.sin(rot + Math.PI * 1.5)];
    const y0 = Math.floor(g.cy - g.rOut - 1), y1 = Math.ceil(g.cy + g.rOut + 5);
    const x0 = Math.floor(g.cx - g.rOut - 1), x1 = Math.ceil(g.cx + g.rOut + 4);
    const invR = 1 / g.rOut;
    const span = (g.rOut - g.rIn) / 0.4;

    // 1. Cast shadow + side thickness in one fast pass (squared-distance early outs!)
    for (let y = y0 + 3; y <= y1; y++) {
      const dySh = y - (g.cy + 4), dySd = y - (g.cy + 3);
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dxSh = x - (g.cx + 2), dxSd = x - g.cx;
        const d2Sh = dxSh * dxSh + dySh * dySh;
        if (d2Sh <= rMax2 && buf[row + x]) {
          const a = Math.atan2(dySh, dxSh) - rot;
          const rad = Math.cos(a * g.teeth) > 0.05 ? g.rOut : g.rIn;
          if (d2Sh <= rad * rad) buf[row + x] = rBirch[0];
        }
        const d2Sd = dxSd * dxSd + dySd * dySd;
        if (d2Sd <= rMax2) {
          const a = Math.atan2(dySd, dxSd) - rot;
          const w = Math.cos(a * g.teeth);
          const rad = w > 0.2 ? g.rOut : (w > -0.2 ? g.rIn + (w + 0.2) * span : g.rIn);
          if (d2Sd <= rad * rad) buf[row + x] = g.ramp[0];
        }
      }
    }
    // 2. Painted wooden gear top face
    for (let y = y0; y <= y1 - 4; y++) {
      const dy = y - g.cy;
      const dy2 = dy * dy;
      const row = y * N;
      for (let x = x0; x <= x1 - 3; x++) {
        const dx = x - g.cx;
        const d2 = dx * dx + dy2;
        if (d2 > rMax2) continue;
        const a = Math.atan2(dy, dx) - rot;
        const w = Math.cos(a * g.teeth);
        const rad = w > 0.2 ? g.rOut : (w > -0.2 ? g.rIn + (w + 0.2) * span : g.rIn);
        if (d2 > rad * rad) continue;
        // 4 small cute decorative round cutouts spinning inside gear web
        let inHole = false;
        for (let k = 0; k < 4; k++) {
          const hx = dx - holeCos[k] * hr, hy = dy - holeSin[k] * hr;
          if (hx * hx + hy * hy < rHole2) { inHole = true; break; }
        }
        if (inHole) continue;
        const d = Math.sqrt(d2);
        const groove = (Math.abs(d - g.rIn * 0.82) < 1.3) ? -0.18 : 0;
        const rim = d > rad - 2 ? 0.16 : 0;
        const grain = (hash2(x >> 1, y) - 0.5) * 0.06;
        const l = clamp(0.64 - dx * invR * 0.30 - dy * invR * 0.34 + groove + rim + grain, 0, 1);
        buf[row + x] = pick(g.ramp, l, x, y, 0.48);
      }
    }
    // Natural beech center dowel pin
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.6) continue;
        buf[(g.cy + dy) * N + (g.cx + dx)] = d > 3.6 ? rPeg[0] : pick(rPeg, clamp(0.76 - dx * 0.08 - dy * 0.09, 0, 1), g.cx + dx, g.cy + dy, 0.35);
      }
    }
  }

  function render(t) {
    buf.set(outlinedBoard);
    const p = t / 48;
    for (const g of gears) drawGear(g, p);
    out.set(buf);
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_gears_board_toy_hi;
},
function(){
const cloud_whale_calf_hi = (() => {
  // 綿雲を潮に吹く小さな空クジラ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.55) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  const outWhale = hex("#182f4f");
  const outCloud = hex("#6178a3");
  const rSkin = R("#2d5f94", "#4080bd", "#5fa7e0", "#87c9f5", "#b3e1fc", "#d9f3ff", "#f2fbff");
  const rBelly = R("#8db1d6", "#b8d2eb", "#dcebf7", "#f2f8fc", "#ffffff");
  const rCloud = R("#8ca4c9", "#b0c4de", "#d1dff0", "#e9f1f9", "#ffffff");
  const cheekPink = R("#ff96ae", "#ffb5c6");
  const eyeDark = hex("#141b2e");
  const white = hex("#ffffff");

  function drawPuff(px0, py0, r, shadeBias = 0) {
    if (r < 2) return;
    const ir = Math.ceil(r);
    const r2 = r * r;
    const invR = 1 / r;
    for (let dy = -ir; dy <= ir; dy++) {
      const py = Math.round(py0 + dy);
      if (py < 4 || py > N - 5) continue;
      const dy2 = dy * dy;
      const row = py * N;
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy2;
        if (d2 > r2) continue;
        const px = Math.round(px0 + dx);
        if (px < 4 || px > N - 5) continue;
        const d = Math.sqrt(d2) * invR;
        const lit = clamp(0.84 - dx * invR * 0.20 - dy * invR * 0.45 - d * 0.14 + shadeBias, 0, 1);
        buf[row + px] = pick(rCloud, lit, px, py, 0.55);
        tag[row + px] = 2;
      }
    }
  }

  function render(t) {
    buf.fill(0, 10 * N, 148 * N);
    tag.fill(0, 10 * N, 148 * N);
    const p = t / 48;
    const ang = p * Math.PI * 2;
    const bobY = Math.sin(ang) * 4.2;
    const finFlap = Math.sin(ang + 0.5) * 0.28;
    const tailWag = Math.cos(ang) * 5.2;

    // 1. Puffy cotton-cloud spout billowing up from blowhole (56, 70+bobY)
    const blowX = 56, blowY = 69 + bobY;
    for (let i = 0; i < 6; i++) {
      const fp = (p + i / 6) % 1;
      const py = blowY - fp * 42;
      const px = blowX + Math.sin(fp * Math.PI * 2 + i * 0.7) * 5.5 + fp * 11;
      const pr = 4.5 + Math.sin(fp * Math.PI) * 11.5;
      drawPuff(px, py, pr, fp < 0.3 ? 0.08 : 0);
      if (pr > 9) {
        drawPuff(px - pr * 0.55, py + pr * 0.18, pr * 0.62, -0.05);
        drawPuff(px + pr * 0.55, py + pr * 0.12, pr * 0.58, 0.05);
      }
    }

    // 2. Curved sweeping tail stalk + forked heart-shaped sky-whale tail fluke!
    const bx = 64, by = 101 + bobY;
    for (let s = 0; s <= 46; s += 2) {
      const u = s / 46;
      const tx = 86 + s * 0.92;
      const ty = by + Math.pow(u, 1.35) * (-10 + tailWag * 0.75) - Math.sin(u * Math.PI) * 2;
      const rad = 20 * (1 - u * 0.72);
      const rx = rad * 0.65 + 0.5;
      const iry = Math.ceil(rad), irx = Math.ceil(rx);
      const invRx = 1 / rx, invRy = 1 / (rad + 0.1);
      for (let dy = -iry; dy <= iry; dy++) {
        const py = Math.round(ty + dy);
        if (py < 4 || py > N - 5) continue;
        const ny = dy * invRy, ny2 = ny * ny;
        const row = py * N;
        for (let dx = -irx; dx <= irx; dx++) {
          const nx = dx * invRx;
          if (nx * nx + ny2 > 1) continue;
          const px = Math.round(tx + dx);
          if (px < 4 || px > N - 5) continue;
          const l = clamp(0.72 - ny * 0.45 - u * 0.15, 0, 1);
          buf[row + px] = pick(rSkin, l, px, py, 0.5);
          tag[row + px] = 1;
        }
      }
    }
    // Forked fluke tips waving softly
    const tipX = 129, tipY = by - 9 + tailWag * 0.78;
    for (const dir of [-1, 1]) {
      for (let s = 0; s <= 16; s += 2) {
        const u = s / 16;
        const fx = tipX + s * 0.85;
        const fy = tipY + dir * (3 + u * 11) + tailWag * 0.25;
        const fr = 6.2 * Math.sin(Math.pow(1 - u * 0.5, 0.8) * Math.PI * 0.75);
        const fr2 = fr * fr;
        const ifr = Math.ceil(fr);
        for (let dy = -ifr; dy <= ifr; dy++) {
          const py = Math.round(fy + dy);
          if (py < 4 || py > N - 5) continue;
          const dy2 = dy * dy;
          const row = py * N;
          for (let dx = -ifr; dx <= ifr; dx++) {
            if (dx * dx + dy2 > fr2) continue;
            const px = Math.round(fx + dx);
            if (px < 4 || px > N - 5) continue;
            buf[row + px] = pick(rSkin, clamp(0.68 - dy * 0.08 - dir * 0.08, 0, 1), px, py, 0.45);
            tag[row + px] = 1;
          }
        }
      }
    }

    // 3. Plump adorable sky-whale main rounded body facing LEFT
    const yB0 = Math.floor(by - 34), yB1 = Math.ceil(by + 30);
    const xB0 = Math.floor(bx - 40), xB1 = Math.ceil(bx + 46);
    for (let y = yB0; y <= yB1; y++) {
      const ny = (y - by) / 31;
      const ny2 = ny * ny;
      const row = y * N;
      for (let x = xB0; x <= xB1; x++) {
        const nx = (x - bx) / (x < bx ? 38 : 45);
        const d2 = nx * nx + ny2;
        if (d2 > 1) continue;
        const d = Math.sqrt(d2);
        const idx = row + x;
        const bellyCurve = 0.28 - (x - bx) * 0.006 - Math.pow(Math.max(0, -nx), 2) * 0.28;
        if (ny > bellyCurve && nx < 0.75) {
          // Cream-white ribbed belly!
          const rib = ((x - bx) % 7 === 0) ? -0.14 : 0;
          const bl = clamp(0.84 - (ny - bellyCurve) * 0.75 + rib, 0, 1);
          buf[idx] = pick(rBelly, bl, x, y, 0.45);
        } else {
          // Glossy pastel sky-blue whale skin with sunlit top sheen
          const sheen = (ny > -0.82 && ny < -0.52 && nx > -0.55 && nx < 0.35) ? 0.22 : 0;
          const sl = clamp(0.68 - ny * 0.48 - nx * 0.16 - d * 0.12 + sheen, 0, 1);
          buf[idx] = pick(rSkin, sl, x, y, 0.52);
        }
        tag[idx] = 1;
      }
    }

    // 4. Tiny cute smiling mouth & rosy blush cheek & glossy eye
    const eyeX = bx - 18, eyeY = by + 4;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.6) buf[(eyeY + dy) * N + (eyeX + dx)] = eyeDark;
      }
    }
    buf[(eyeY - 1) * N + (eyeX - 1)] = white;
    buf[(eyeY - 2) * N + (eyeX - 1)] = white;
    buf[(eyeY + 1) * N + (eyeX + 1)] = rSkin[5];

    // Rosy oval cheek
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 5.5, dy / 3);
        if (d <= 1) buf[(eyeY + 7 + dy) * N + (eyeX + 10 + dx)] = d < 0.6 ? cheekPink[0] : cheekPink[1];
      }
    }
    // Gentle curved smiling crease
    for (let i = 0; i <= 16; i++) {
      const mx = bx - 35 + i;
      const my = Math.round(by + 11 + Math.sin((i / 16) * Math.PI) * 3.5);
      buf[my * N + mx] = outWhale;
    }

    // 5. Flapping rounded pectoral flipper on near side
    const fpx = bx + 9, fpy = by + 16;
    const ca = Math.cos(0.45 + finFlap), sa = Math.sin(0.45 + finFlap);
    for (let s = 0; s <= 22; s++) {
      const u = s / 22;
      const half = 8.5 * Math.sin(Math.pow(u, 0.72) * Math.PI);
      for (let w = -half; w <= half; w += 0.7) {
        const wx = fpx + s * ca - w * sa;
        const wy = fpy + s * sa + w * ca;
        const px = Math.round(wx), py = Math.round(wy);
        if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
        const l = clamp(0.68 - (w / (half + 0.1)) * 0.32 - u * 0.18, 0, 1);
        buf[py * N + px] = pick(rSkin, l, px, py, 0.45);
        tag[py * N + px] = 1;
      }
    }

    // Tiny blowhole dimple right where cloud spout rises
    for (let dx = -3; dx <= 3; dx++) {
      buf[Math.round(by - 28) * N + (bx - 8 + dx)] = outWhale;
    }

    // Selective crisp colored outlines (tight bbox scan!)
    out.fill(0, 0, 10 * N);
    out.fill(0, 149 * N);
    for (let y = 10; y <= 148; y++) {
      const row = y * N;
      out.fill(0, row, row + 16);
      out.fill(0, row + 153, row + N);
      for (let x = 16; x <= 152; x++) {
        const i = row + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        const n2 = buf[i - 2] || buf[i + 2] || buf[i - 2 * N] || buf[i + 2 * N];
        if (n1 || (n2 && y > 96 && tag[i - 2 * N] === 1)) {
          const tg = tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N];
          out[i] = tg === 2 ? outCloud : outWhale;
        } else {
          out[i] = 0;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloud_whale_calf_hi;
},
function(){
const medical_penlight_hi = (() => {
  // 瞳孔を確認する銀のペンライト　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.55) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  const outMetal = hex("#182030");
  const rSilver = R("#38445c", "#586782", "#7e91ab", "#a8bad1", "#cfdceb", "#edf4fa", "#ffffff");
  const rRed = R("#5e131e", "#991f2a", "#db393b", "#ff7066");
  const rBeam = R("#a3dbf2", "#c4ecfa", "#e0f7ff", "#f2fcff", "#ffffff");
  const rLens = R("#7ec9e8", "#bfeaf7", "#ffffff");

  // Diagonal axis pointing down-right at +45° from tail cap (28, 28) -> lens (90, 90) -> beam end (140, 140)
  const ux = Math.SQRT1_2, uy = Math.SQRT1_2;
  const vx = -uy, vy = ux;
  const ox = 28, oy = 28; // origin at tail click cap

  function render(t) {
    buf.fill(0);
    tag.fill(0);
    const p = t / 48;
    const ang = p * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ang * 2);

    // 1. Crisp conical pupil-exam light beam projected down-right! (strict binary alpha 0/255!)
    const beamLen = 68 + pulse * 6;
    const startS = 84;
    for (let y = 78; y <= 148; y++) {
      for (let x = 78; x <= 148; x++) {
        const dx = x - ox, dy = y - oy;
        const s = dx * ux + dy * uy;
        const w = dx * vx + dy * vy;
        if (s < startS || s > startS + beamLen) continue;
        const fs = (s - startS) / beamLen; // 0..1 along beam
        const halfW = 7.5 + fs * 27;
        const fw = Math.abs(w) / halfW;
        if (fw > 1) continue;
        // Soft Bayer-dithered beam edge dissipation (no semi-transparent alpha needed!)
        const intensity = clamp((1 - fs * 0.62) * (1 - fw * fw * 0.72) + pulse * 0.14, 0, 1);
        const fadeEdge = (1 - fs) * (1 - Math.pow(fw, 2.8));
        if (bayer(x, y) > fadeEdge * 1.45) continue;
        buf[y * N + x] = pick(rBeam, intensity, x, y, 0.7);
        tag[y * N + x] = 3;
      }
    }
    // Tiny sparkling exam motes floating gently inside light cone
    for (let i = 0; i < 6; i++) {
      const fp = (p + i * 0.17) % 1;
      const ms = startS + 14 + fp * 44;
      const mw = Math.sin(fp * Math.PI * 3 + i * 2.1) * (4 + fp * 14);
      const mx = Math.round(ox + ms * ux + mw * vx);
      const my = Math.round(oy + ms * uy + mw * vy);
      if (mx > 6 && mx < N - 7 && my > 6 && my < N - 7) {
        buf[my * N + mx] = rBeam[4];
        tag[my * N + mx] = 3;
      }
    }

    // 2. Cylindrical brushed-silver aluminum penlight body (s: 0..84)
    for (let y = 16; y <= 104; y++) {
      for (let x = 16; x <= 104; x++) {
        const dx = x - ox, dy = y - oy;
        const s = dx * ux + dy * uy;
        const w = dx * vx + dy * vy;
        if (s < -2 || s > 86) continue;
        // Tail rounded push cap, slim mid barrel, subtle flared bezel head
        let hw = 9.5;
        if (s < 4) hw = Math.max(0, 7.5 * Math.sqrt(Math.max(0, 1 - Math.pow((4 - s) / 6, 2))));
        else if (s > 72 && s <= 81) hw = 10.6;
        else if (s > 81) hw = 10.6 - (s - 81) * 0.65;
        if (Math.abs(w) > hw) continue;
        const nw = w / (hw + 0.01);
        const idx = y * N + x;

        if (s >= 64 && s <= 69) {
          // Signature medical red indicator collar ring
          buf[idx] = pick(rRed, clamp(0.68 - nw * 0.45, 0, 1), x, y, 0.45);
        } else if (s > 80) {
          // Glowing glass emitter lens dome
          buf[idx] = pick(rLens, clamp(0.82 - Math.abs(nw) * 0.35 + pulse * 0.16, 0, 1), x, y, 0.4);
        } else {
          // Specular cylindrical brushed silver barrel sheen!
          let l = 0.56 - nw * 0.42;
          if (nw > -0.58 && nw < -0.22) l += 0.36; // sharp longitudinal chrome reflection
          if (nw > 0.48) l -= 0.14;
          // Precision machined knurled grip bands near mid-tail
          if (s > 40 && s < 61 && Math.floor(s) % 4 === 0) l -= 0.18;
          // Dark bevel collar grooves
          if (Math.abs(s - 10) < 1 || Math.abs(s - 72) < 1) l -= 0.25;
          buf[idx] = pick(rSilver, clamp(l, 0, 1), x, y, 0.48);
        }
        tag[idx] = 1;
      }
    }

    // 3. Curved silver pocket clip running along upper-right barrel side (s: 12..54, w: -14..-10)
    for (let y = 16; y <= 84; y++) {
      for (let x = 22; x <= 90; x++) {
        const dx = x - ox, dy = y - oy;
        const s = dx * ux + dy * uy;
        const w = dx * vx + dy * vy;
        if (s < 11 || s > 56) continue;
        // Shadow cast onto barrel beneath clip
        if (s > 13 && s < 53 && w > -10 && w < -7.2 && buf[y * N + x]) {
          buf[y * N + x] = rSilver[0];
          continue;
        }
        const clipW = s < 16 ? -11 - (s - 11) * 0.6 : (s > 51 ? -14 + (s - 51) * 0.8 : -14.2);
        if (Math.abs(w - clipW) <= 2.3) {
          buf[y * N + x] = pick(rSilver, clamp(0.76 - (w - clipW) * 0.16, 0, 1), x, y, 0.4);
          tag[y * N + x] = 1;
        }
      }
    }

    // Crisp bright sparkle cross directly at the glowing tip bulb
    const lx = Math.round(ox + 85 * ux);
    const ly = Math.round(oy + 85 * uy);
    const sr = Math.round(5 + pulse * 3);
    for (let k = -sr; k <= sr; k++) {
      buf[ly * N + lx + k] = rBeam[4];
      buf[(ly + k) * N + lx] = rBeam[4];
      tag[ly * N + lx + k] = 3;
      tag[(ly + k) * N + lx] = 3;
    }

    // Selective crisp colored outlines
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n1) {
          const tg = tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N];
          if (tg === 3) continue; // glowing light cone stays crisp and borderless!
          out[i] = outMetal;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return medical_penlight_hi;
},
function(){
const chaos_magnet_pendulum_hi = (() => {
  // 磁石の上で踊るカオス振り子　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.5) {
    const idx = Math.floor(clamp(t, 0, 0.9999) * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  const outWood = hex("#26140e");
  const rBase = R("#2e1812", "#4c271b", "#6e3c28", "#915538", "#b5744e", "#d69a6c");
  const rFrame = R("#4d2712", "#78421b", "#a66428", "#cf8c3c", "#ebba5e", "#fae08f");
  const rRed = R("#5e1420", "#99212c", "#d63c3a", "#f56b58", "#ffab96");
  const rGrn = R("#14422a", "#1f6b3a", "#329c46", "#5ec95b", "#a0f08b");
  const rBlu = R("#14285c", "#1e4491", "#2e6ec9", "#54a0ed", "#9cd2ff");
  const rSteel = R("#242b3d", "#404d66", "#667896", "#94a8c4", "#c7d6e8", "#eef5fc", "#ffffff");
  const rBrass = R("#593210", "#945a1a", "#cf8d29", "#f7c94c", "#fff09e");
  const sparkCol = hex("#fff5b8");

  const cx = 82;
  const magnets = [
    { x: 54, y: 118, ramp: rRed },
    { x: 82, y: 103, ramp: rGrn },
    { x: 110, y: 118, ramp: rBlu }
  ];

  // Precompute static wooden pedestal base + 3 colored magnets + rear A-frame shadow
  const staticBuf = new Uint32Array(N * N);
  const staticTag = new Uint8Array(N * N);

  // Dark elliptical walnut pedestal slab (x: 28..136, y: 90..146)
  for (let y = 90; y <= 148; y++) {
    for (let x = 26; x <= 138; x++) {
      const dx = (x - cx) / 52;
      const dyTop = (y - 114) / 23;
      const dyRim = (y - 122) / 23;
      if (Math.hypot(dx, dyTop) <= 1) {
        const grain = Math.sin(x * 0.14 + y * 0.25) * 0.08 + (hash2(x, y) - 0.5) * 0.05;
        const l = clamp(0.60 - dx * 0.22 - dyTop * 0.24 + grain, 0, 1);
        staticBuf[y * N + x] = pick(rBase, l, x, y, 0.55);
        staticTag[y * N + x] = 1;
      } else if (Math.hypot(dx, dyRim) <= 1 && y > 114) {
        const sideL = clamp(0.26 - dx * 0.14 - (y - 120) * 0.015, 0, 1);
        staticBuf[y * N + x] = pick(rBase, sideL, x, y, 0.45);
        staticTag[y * N + x] = 1;
      }
    }
  }
  // Draw three plump glossy disk magnets on pedestal surface
  for (const m of magnets) {
    // Contact shadow
    for (let dy = -9; dy <= 11; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        if (Math.hypot(dx / 15, (dy - 3) / 8) <= 1) {
          staticBuf[(m.y + dy) * N + (m.x + dx)] = rBase[0];
        }
      }
    }
    // Thick cylindrical side skirt
    for (let dy = 0; dy <= 8; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        if (Math.hypot(dx / 14.5, (dy - 2) / 7.5) <= 1) {
          staticBuf[(m.y + dy) * N + (m.x + dx)] = pick(m.ramp, clamp(0.24 - dx * 0.02, 0, 1), m.x + dx, m.y + dy, 0.4);
        }
      }
    }
    // Domed glossy top disk cap
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx / 14.5, dy / 7.5);
        if (d > 1) continue;
        const hl = clamp(0.72 - (dx / 14.5) * 0.34 - (dy / 7.5) * 0.36 + (d < 0.25 ? -0.18 : 0), 0, 1);
        staticBuf[(m.y + dy - 2) * N + (m.x + dx)] = pick(m.ramp, hl, m.x + dx, m.y + dy, 0.45);
      }
    }
  }

  // Inverted V-shaped oak gantry struts rising to apex pin at (82, 26)
  function drawStrut(x0, y0, x1, y1, hw) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const sx = x0 + (x1 - x0) * f;
      const sy = y0 + (y1 - y0) * f;
      for (let w = -hw; w <= hw; w += 0.6) {
        const px = Math.round(sx + w);
        const py = Math.round(sy);
        if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
        const l = clamp(0.62 - (w / hw) * 0.36 + (f < 0.15 ? 0.12 : 0), 0, 1);
        buf[py * N + px] = pick(rFrame, l, px, py, 0.45);
        tag[py * N + px] = 1;
      }
    }
  }

  function render(t) {
    buf.set(staticBuf);
    tag.set(staticTag);
    const p = t / 48;
    const ang = p * Math.PI * 2;

    // 1. Rear A-frame honey-oak gantry legs flanking base (behind hanging bob slightly left/right)
    drawStrut(82, 28, 39, 118, 5.2);
    drawStrut(82, 28, 125, 118, 5.2);

    // Sculpted brass apex pivot cap
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx / 9.5, dy / 8);
        if (d > 1) continue;
        buf[(28 + dy) * N + (cx + dx)] = pick(rBrass, clamp(0.76 - dx * 0.05 - dy * 0.06, 0, 1), cx + dx, 28 + dy, 0.4);
        tag[(28 + dy) * N + (cx + dx)] = 1;
      }
    }

    // 2. Chaotic Lissajous-inspired periodic bob swing attracted playfully by the 3 magnets!
    const bobX = cx + Math.sin(ang * 2) * 28 + Math.sin(ang * 3 + 0.8) * 12;
    const bobY = 92 + Math.cos(ang * 3) * 10 + Math.abs(Math.sin(ang * 2)) * 10;

    // Magnetic glow pulse spark on whichever magnet is currently nearest bob
    let bestD = 999, bestM = magnets[0];
    for (const m of magnets) {
      const dm = Math.hypot(bobX - m.x, bobY - m.y);
      if (dm < bestD) { bestD = dm; bestM = m; }
    }
    if (bestD < 32) {
      const midX = Math.round((bobX + bestM.x) * 0.5);
      const midY = Math.round((bobY + bestM.y) * 0.5);
      const sr = Math.round((1 - bestD / 32) * 5);
      for (let k = -sr; k <= sr; k++) {
        buf[midY * N + midX + k] = sparkCol;
        buf[(midY + k) * N + midX] = sparkCol;
        tag[midY * N + midX + k] = 3;
        tag[(midY + k) * N + midX] = 3;
      }
    }

    // Slender silver suspension rod/chain from apex (82, 30) to bob
    const rodSteps = Math.ceil(Math.hypot(bobX - cx, bobY - 30));
    for (let i = 0; i <= rodSteps; i++) {
      const f = i / rodSteps;
      const rx = Math.round(cx + (bobX - cx) * f);
      const ry = Math.round(30 + (bobY - 30) * f);
      buf[ry * N + rx] = rSteel[5];
      buf[ry * N + rx + 1] = rSteel[2];
      tag[ry * N + rx] = 2;
      tag[ry * N + rx + 1] = 2;
    }

    // Plump mirror-chrome steel pendulum sphere bob (r=12px) with sky horizon sheen
    const bobR = 12;
    for (let dy = -bobR; dy <= bobR; dy++) {
      for (let dx = -bobR; dx <= bobR; dx++) {
        const d = Math.hypot(dx, dy) / bobR;
        if (d > 1) continue;
        const px = Math.round(bobX + dx), py = Math.round(bobY + dy);
        if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
        const nx = dx / bobR, ny = dy / bobR;
        let l = 0.58 - nx * 0.36 - ny * 0.44 - d * 0.12;
        if (Math.hypot(nx + 0.38, ny + 0.42) < 0.30) l = 0.99; // razor crisp specular pearl dot
        if (ny > 0.32 && d > 0.65) l += 0.16; // soft warm wood bounce reflection below
        buf[py * N + px] = pick(rSteel, clamp(l, 0, 1), px, py, 0.45);
        tag[py * N + px] = 2;
      }
    }

    // Soft cast shadow under swinging bob projected onto wooden pedestal
    const shX = bobX, shY = 114 + (bobX - cx) * 0.08;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (Math.hypot(dx / 10, dy / 4) <= 1) {
          const px = Math.round(shX + dx), py = Math.round(shY + dy);
          if (buf[py * N + px] === staticBuf[py * N + px] && staticTag[py * N + px] === 1 && ((px + py) & 1) === 0) {
            buf[py * N + px] = rBase[0];
          }
        }
      }
    }

    // Selective crisp colored outlines
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) {
          out[i] = buf[i];
          continue;
        }
        const n1 = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        const n2 = buf[i - 2] || buf[i + 2] || buf[i - 2 * N] || buf[i + 2 * N];
        if (n1 || (n2 && y > 118)) {
          const tg = tag[i - 1] || tag[i + 1] || tag[i - N] || tag[i + N];
          if (tg === 3) continue;
          out[i] = tg === 2 ? rSteel[0] : outWood;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chaos_magnet_pendulum_hi;
},
function(){
const cycling_water_bidon_hi = (() => {
  // 自転車ケージの競技用ボトル　12fps・24コマ
  const N = 164;
  const PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticUnit = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.55) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes: vibrant cobalt-sky cycling bidon, crisp graphic stripe, dark anodized black aluminum cage
  const BLUE = R("#0b2358", "#123b84", "#1b58b4", "#2776d9", "#3c97f2", "#62baff", "#98dcff", "#d4f2ff");
  const BAND = R("#7a8da6", "#a8bbd1", "#d4e1ee", "#eef5fc", "#ffffff");
  const STRIPE = R("#6e2308", "#a83e0c", "#de6414", "#f78e28", "#ffbb58", "#ffe09a");
  const CAP = R("#0f1526", "#1a2540", "#29395e", "#3d5482", "#5f78a8", "#91a9d4");
  const NOZ = R("#1f4e7a", "#3c83b8", "#6cc2eb", "#a9e8ff", "#e8fbff");
  const ALUM = R("#0c0e17", "#161a28", "#242a3d", "#363f59", "#4f5a7a", "#717f9e", "#a4b2cf");
  const WATER = R("#1c64b0", "#3896e0", "#70ccff", "#bcecff", "#f0fcff");
  const EDGE_D = rgb("#090b14");
  const EDGE_B = rgb("#0d1e42");
  const EDGE_W = rgb("#21538a");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1, litEdge = 0) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) {
          dst[i] = litEdge && (y < (by0 + by1) * 0.45 && x < (bx0 + bx1) * 0.55) ? litEdge : edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  const cx = 82, cy = 91;
  const ANG = 0.24;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  function toLocal(x, y) {
    const dx = x - (cx + 2), dy = y - (cy - 2);
    return [dx * CA + dy * SA, -dx * SA + dy * CA];
  }

  function drawTube(ax, ay, bx, by, r, ramp, isFront) {
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const x0 = Math.max(5, Math.floor(Math.min(ax, bx) - r - 2));
    const x1 = Math.min(N - 6, Math.ceil(Math.max(ax, bx) + r + 2));
    const y0 = Math.max(5, Math.floor(Math.min(ay, by) - r - 2));
    const y1 = Math.min(N - 6, Math.ceil(Math.max(ay, by) + r + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x - ax, py = y - ay;
        const proj = clamp((px * dx + py * dy) / (len * len), 0, 1);
        const qx = ax + dx * proj, qy = ay + dy * proj;
        const d = Math.hypot(x - qx, y - qy);
        if (d > r) continue;
        const side = ((x - qx) * nx + (y - qy) * ny) / r;
        const z = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r)));
        const brush = (snoise(proj * 10, side * 3) - 0.5) * 0.12;
        let l = 0.16 + 0.58 * Math.max(0, -side * 0.65 + z * 0.72) + (isFront ? 0.12 : -0.10) + brush;
        if (Math.abs(side) < 0.25 && z > 0.85) l += 0.14;
        if (proj < 0.08 || proj > 0.92) l -= 0.10;
        putTmp(x, y, pick(ramp, l, x, y, 0.42));
      }
    }
  }

  // Bake static bottle + sleek anodized black aluminum cage once at init (<4ms) so frames run in <0.2ms!
  (function bakeUnit() {
    // 1. Back cage spine & cradle wing
    drawTube(cx - 34, cy + 29, cx - 20, cy - 30, 4.2, ALUM, false);
    drawTube(cx - 34, cy + 29, cx + 10, cy + 46, 3.9, ALUM, false);
    drawTube(cx + 10, cy + 46, cx + 30, cy + 22, 4.0, ALUM, false);
    for (const [mx, my] of [[cx - 31, cy + 12], [cx - 25, cy - 15]]) {
      for (let y = Math.round(my - 6); y <= Math.round(my + 6); y++) {
        for (let x = Math.round(mx - 5); x <= Math.round(mx + 5); x++) {
          const d = Math.hypot(x - mx, y - my);
          if (d <= 4.8) putTmp(x, y, pick(ALUM, d < 1.8 ? 0.1 : 0.48 - (x - mx) * 0.08 - (y - my) * 0.06, x, y, 0.35));
        }
      }
    }
    flushTo(staticUnit, EDGE_D, 2);

    // 2. Vibrant cobalt-blue cycling bidon body with athletic band
    for (let y = 24; y < 146; y++) {
      for (let x = 32; x < 138; x++) {
        const [u, v] = toLocal(x, y);
        let hw = 0, zone = 0;
        if (v >= -44 && v <= 44) {
          if (v < -25) {
            const s = (v + 44) / 19;
            hw = 17 + 12 * Math.pow(Math.sin(s * Math.PI * 0.5), 0.72);
            zone = 1;
          } else if (v < 34) {
            const waist = Math.exp(-Math.pow((v + 9) / 10, 2)) * 2.5;
            hw = 29 - waist;
            zone = 1;
          } else {
            const s = (v - 34) / 10;
            hw = 29 * Math.sqrt(Math.max(0.05, 1 - s * s * 0.55));
            zone = 1;
          }
        }
        if (v >= -51 && v <= -31) {
          const chw = v < -44 ? 22.8 - Math.max(0, (-48 - v) * 1.1) : 25.8;
          if (Math.abs(u) <= chw) { hw = chw; zone = 2; }
        }
        if (v >= -63 && v < -50) {
          const tNoz = (v + 63) / 13;
          const nhw = v < -58 ? 6.5 + tNoz * 1.8 : 7.8;
          if (Math.abs(u) <= nhw) { hw = nhw; zone = 3; }
        }
        if (!zone || Math.abs(u) > hw) continue;

        const nx = clamp(u / Math.max(1, hw), -1, 1);
        const z = Math.sqrt(Math.max(0, 1 - nx * nx));
        let diff = 0.24 + 0.62 * Math.max(0, -nx * 0.58 + z * 0.78);
        if (nx > 0.76) diff += 0.16 * ((nx - 0.76) / 0.24);
        const micro = (snoise(u * 0.35, v * 0.35) - 0.5) * 0.05;

        if (zone === 1) {
          const spec = Math.exp(-Math.pow((nx + 0.44) / 0.13, 2)) * 0.44;
          const spec2 = Math.exp(-Math.pow((nx + 0.21) / 0.06, 2)) * 0.22;
          let col;
          if (v > -2 && v < 12) {
            const stripeCurve = v - nx * 2.4;
            if (stripeCurve > 5.5 && stripeCurve < 10.5) {
              col = pick(STRIPE, diff + spec * 0.45 + micro, x, y, 0.48);
            } else {
              col = pick(BAND, diff * 0.94 + spec * 0.35 + micro, x, y, 0.42);
            }
          } else if (v > -17 && v < -14) {
            col = pick(BLUE, diff - 0.22 + spec * 0.2, x, y, 0.4);
          } else {
            let sh = 0;
            if (v < -28 && v >= -32) sh = -0.22;
            if (v > 32) sh = -0.16 * ((v - 32) / 12);
            const rib = (v > -22 && v < -19) ? 0.08 : 0;
            col = pick(BLUE, diff + spec + spec2 + sh + rib + micro, x, y, 0.52);
          }
          if (Math.abs(v + 2) < 0.7 || Math.abs(v - 12) < 0.7) col = BLUE[1];
          putTmp(x, y, col);
        } else if (zone === 2) {
          const knurl = v > -43 && v < -33 ? Math.sin(Math.asin(clamp(nx, -0.99, 0.99)) * 20) * 0.11 : 0;
          let cl = 0.22 + 0.58 * Math.max(0, -nx * 0.55 + z * 0.72) + knurl + micro;
          if (v < -44) cl += 0.10;
          if (v > -34) cl -= 0.16;
          if (Math.abs(v + 44) < 0.9) cl -= 0.24;
          putTmp(x, y, pick(CAP, cl, x, y, 0.42));
        } else {
          let nl = 0.32 + 0.58 * Math.max(0, -nx * 0.45 + z * 0.85);
          if (v < -61) nl += 0.14;
          if (Math.abs(v + 56) < 1.0) nl -= 0.25;
          putTmp(x, y, pick(NOZ, nl, x, y, 0.32));
        }
      }
    }
    flushTo(staticUnit, EDGE_B, 2, EDGE_W);

    // 3. Sleek slim anodized black aluminum front rails (keeps the vivid blue racing stripe wide open!)
    const lowerPts = [
      [cx - 32, cy + 29],
      [cx - 10, cy + 40],
      [cx + 14, cy + 47],
      [cx + 29, cy + 37]
    ];
    for (let i = 0; i < lowerPts.length - 1; i++) {
      drawTube(lowerPts[i][0], lowerPts[i][1], lowerPts[i + 1][0], lowerPts[i + 1][1], 3.7, ALUM, true);
    }
    // Lower side arm cradling right hip cleanly below stripe!
    drawTube(cx - 26, cy + 22, cx + 10, cy + 26, 3.3, ALUM, true);
    drawTube(cx + 10, cy + 26, cx + 31, cy + 16, 3.4, ALUM, true);
    // Side vertical stay hugging left edge
    drawTube(cx - 29, cy + 29, cx - 22, cy - 16, 3.6, ALUM, true);
    // Minimal sleek top-right retention hook tab (does not cover center stripe!)
    drawTube(cx - 23, cy - 14, cx - 7, cy - 10, 3.0, ALUM, true);
    drawTube(cx + 26, cy + 14, cx + 31, cy - 4, 3.2, ALUM, true);
    // Crisp silver hex mounting bolts
    for (const [bx, byp] of [[cx - 28, cy + 13], [cx - 23, cy - 13], [cx + 29, cy + 15]]) {
      for (let y = Math.round(byp - 2.5); y <= Math.round(byp + 2.5); y++) {
        for (let x = Math.round(bx - 2.5); x <= Math.round(bx + 2.5); x++) {
          const d = Math.hypot(x - bx, y - byp);
          if (d <= 2.3) putTmp(x, y, pick(BAND, d < 0.9 ? 0.15 : 0.78 - (x - bx) * 0.15 - (y - byp) * 0.15, x, y, 0.25));
        }
      }
    }
    flushTo(staticUnit, EDGE_D, 2);
  })();

  function renderFrame(t) {
    const bounce = t >= 2 && t <= 12 ? Math.round(Math.sin((t - 2) / 10 * Math.PI) * 1.6) : 0;
    // Fast blit of baked bottle+cage shifted by subtle elastic hop
    const yStart = Math.max(4, 16 + bounce), yEnd = Math.min(N - 5, 149 + bounce);
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y - bounce;
      if (sy < 0 || sy >= N) continue;
      const dstRow = y * N, srcRow = sy * N;
      for (let x = 30; x <= 136; x++) {
        const c = staticUnit[srcRow + x];
        if (c) buf[dstRow + x] = c;
      }
    }

    const p = t / PERIOD;
    const nozX = cx + 18, nozY = cy + bounce - 61;

    // Crisp playful water splash bursting from bite nozzle & settling smoothly!
    if (t >= 1 && t <= 16) {
      const s = clamp((t - 1) / 15, 0, 1);
      const hx = nozX + s * 14 - s * s * 6;
      const hy = nozY - Math.sin(s * Math.PI) * 18;
      const rMain = 4.5 - Math.abs(s - 0.35) * 2.8;
      for (let y = Math.round(hy - 8); y <= Math.round(hy + 11); y++) {
        for (let x = Math.round(hx - 7); x <= Math.round(hx + 7); x++) {
          const dx = x - hx, dy = (y - hy) * 0.78;
          const d = Math.hypot(dx, dy);
          if (d <= rMain) {
            putTmp(x, y, pick(WATER, 0.28 + 0.72 * Math.max(0, 1 - Math.hypot(dx + 1.2, dy + 1.2) / (rMain * 1.15)), x, y, 0.32));
          }
        }
      }
      if (s > 0.2) {
        const s2 = clamp(s - 0.22, 0, 1);
        const dx2 = nozX + s2 * 10 - s2 * s2 * 3;
        const dy2 = nozY - Math.sin(s2 * Math.PI) * 11;
        for (let y = Math.round(dy2 - 3); y <= Math.round(dy2 + 3); y++) {
          for (let x = Math.round(dx2 - 3); x <= Math.round(dx2 + 3); x++) {
            const d = Math.hypot(x - dx2, y - dy2);
            if (d <= 2.8) putTmp(x, y, pick(WATER, 0.85 - d * 0.2, x, y, 0.25));
          }
        }
      }
      if (t >= 2 && t <= 13) {
        const s3 = clamp((t - 2) / 11, 0, 1);
        const bx3 = nozX - s3 * 9;
        const by3 = nozY - Math.sin(s3 * Math.PI) * 12;
        for (let y = Math.round(by3 - 3); y <= Math.round(by3 + 3); y++) {
          for (let x = Math.round(bx3 - 3); x <= Math.round(bx3 + 3); x++) {
            const d = Math.hypot(x - bx3, y - by3);
            if (d <= 2.4 - s3 * 0.6) putTmp(x, y, pick(WATER, 0.9 - d * 0.22, x, y, 0.2));
          }
        }
      }
    } else {
      const beadR = 2.9 + Math.sin(p * Math.PI * 4) * 0.45;
      for (let y = Math.round(nozY - 5); y <= Math.round(nozY + 4); y++) {
        for (let x = Math.round(nozX - 4); x <= Math.round(nozX + 4); x++) {
          const d = Math.hypot(x - nozX, y - (nozY - 1));
          if (d <= beadR) putTmp(x, y, pick(WATER, 0.92 - Math.hypot(x - nozX + 1, y - nozY + 2) * 0.2, x, y, 0.25));
        }
      }
    }
    flushTo(buf, EDGE_W, 1);

    // Subtle sparkle glint drifting along glossy shoulder highlight
    const gx = Math.round(cx + 12 + Math.sin(p * Math.PI * 2) * 3);
    const gy = Math.round(cy + bounce - 37);
    if (buf[gy * N + gx]) {
      buf[gy * N + gx] = BAND[4];
      buf[gy * N + gx + 1] = BAND[4];
    }
    if (t >= 4 && t <= 11) {
      const sp = Math.sin((t - 4) / 7 * Math.PI);
      const sx = Math.round(nozX + 16), sy = Math.round(nozY - 17);
      const rad = Math.round(1 + sp * 3.5);
      for (let k = -rad; k <= rad; k++) {
        if (sx + k > 5 && sx + k < N - 6) buf[sy * N + sx + k] = WATER[4];
        if (sy + k > 5 && sy + k < N - 6) buf[(sy + k) * N + sx] = WATER[4];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cycling_water_bidon_hi;
},
function(){
const porcelain_slip_pitcher_hi = (() => {
  // 磁器土の真っ白な泥漿ピッチャー　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticBuf = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes: celadon-slate glazed stoneware, warm unglazed terracotta base, creamy glossy porcelain slip
  const GLAZE = R("#1e2d3f", "#2f465d", "#45637d", "#60839d", "#81a3ba", "#a9c5d6", "#cfe3ee", "#edf6fa");
  const CLAY = R("#4d3020", "#6e462f", "#926042", "#b37c59", "#cd9974", "#e3b794");
  const SLIP = R("#97a8c2", "#b6c5dc", "#d1dceb", "#e5edf6", "#f3f7fc", "#ffffff");
  const EDGE_D = rgb("#161d2e");
  const EDGE_S = rgb("#4f617f");
  const EDGE_C = rgb("#301d15");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1, litEdge = 0) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) {
          dst[i] = litEdge && y < (by0 + by1) * 0.45 && x < (bx0 + bx1) * 0.55 ? litEdge : edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Pitcher profile helper
  const cx = 71, rimY = 44, botY = 136;
  function pitcherHalfW(y) {
    const t = clamp((y - rimY) / (botY - rimY), 0, 1);
    if (t < 0.16) {
      // Flared collar rim
      return 34 - Math.sin(t / 0.16 * Math.PI * 0.65) * 4.5;
    }
    // Rounded potbelly ceramic shape
    const s = (t - 0.16) / 0.84;
    return 29.5 + Math.sin(Math.pow(s, 0.88) * Math.PI * 0.92) * 16.5 - Math.pow(s, 3.0) * 15;
  }

  // Pre-render static ceramic pitcher (handle + body + spout lip + glaze crackle/wheel rings)
  (function bakeStatic() {
    // 1. Chunky curved handle on the left
    const hSteps = 120;
    for (let i = 0; i <= hSteps; i++) {
      const s = i / hSteps;
      const ang = -Math.PI * 0.48 + s * Math.PI * 1.02;
      const hx = 43 - Math.cos(ang) * 19.5 - Math.sin(s * Math.PI) * 3.5;
      const hy = 79 + Math.sin(ang) * 29.5;
      const rad = 7.4 - Math.abs(s - 0.45) * 1.8;
      for (let y = Math.round(hy - rad - 1); y <= Math.round(hy + rad + 1); y++) {
        for (let x = Math.round(hx - rad - 1); x <= Math.round(hx + rad + 1); x++) {
          const dx = (x - hx) / rad, dy = (y - hy) / rad;
          const d = Math.hypot(dx, dy);
          if (d > 1.0) continue;
          // Carve hollow center slightly by skipping far inside
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const lit = 0.24 + 0.64 * Math.max(0, -dx * 0.48 - dy * 0.50 + z * 0.72);
          const glazeWave = (snoise(x * 0.22, y * 0.22) - 0.5) * 0.1;
          putTmp(x, y, pick(GLAZE, lit + glazeWave, x, y, 0.45));
        }
      }
    }
    flushTo(staticBuf, EDGE_D, 2);

    // 2. Main ceramic pitcher body + rounded lip spout on right
    for (let y = 34; y <= 140; y++) {
      const hw = pitcherHalfW(y);
      const t = (y - rimY) / (botY - rimY);
      // Rounded pouring spout flare on upper-right (y=40..66)
      let extraR = 0;
      if (y >= 36 && y <= 66) {
        const sp = 1 - Math.abs((y - 49) / 14);
        if (sp > 0) extraR = Math.pow(sp, 1.35) * 15.5;
      }
      const xMin = Math.round(cx - hw);
      const xMax = Math.round(cx + hw + extraR);
      if (y < rimY) continue;
      for (let x = xMin; x <= xMax; x++) {
        // Bottom elliptical curvature
        if (y > 128) {
          const dy = (y - 128) / 8.5;
          const dx = (x - cx) / (hw + 0.5);
          if (dx * dx + dy * dy > 1.0) continue;
        }
        const nx = clamp((x - cx) / (hw + extraR * 0.55), -1.0, 1.0);
        const z = Math.sqrt(Math.max(0, 1 - nx * nx));
        // Pottery wheel horizontal throwing ridges + subtle speckle glaze
        const wheel = Math.sin(y * 0.52) * 0.032 + Math.sin(y * 0.19) * 0.025;
        const speckle = hash(x, y) > 0.965 ? -0.14 : 0;
        const dripEdge = 114 + Math.sin(nx * 5.2 + 0.8) * 3.8 + snoise(x * 0.15, 3.2) * 4.5;
        const isGlaze = y < dripEdge;

        let l = 0.18 + 0.62 * Math.max(0, -nx * 0.55 + z * 0.72) + wheel + speckle;
        if (nx > 0.72) l += 0.18 * ((nx - 0.72) / 0.28); // soft bounce rim
        if (y > 120) l -= 0.12 * ((y - 120) / 18);
        // Glossy vertical studio reflection ribbon on left-belly of glazed body
        const spec = Math.exp(-Math.pow((nx + 0.45) / 0.13, 2)) * (t > 0.18 && t < 0.76 ? 0.34 : 0.18);
        // Fine hairline glaze dip shadow directly below drip edge
        if (isGlaze) {
          const distEdge = dripEdge - y;
          if (distEdge < 2.2) l += 0.12; // thick pooled glaze bead!
          // Subtle inner glaze shadow under flared rim
          if (y < 57 && y > 47) l -= 0.14 * (1 - (y - 47) / 10);
          putTmp(x, y, pick(GLAZE, l + spec, x, y, 0.55));
        } else {
          // Raw unglazed stoneware clay base with warm sandy grain
          const clayGrain = (snoise(x * 0.42, y * 0.42) - 0.5) * 0.16;
          const underGlaze = y - dripEdge < 2.5 ? -0.22 : 0;
          putTmp(x, y, pick(CLAY, 0.22 + 0.62 * Math.max(0, -nx * 0.55 + z * 0.72) + clayGrain + underGlaze, x, y, 0.5));
        }
      }
    }
    flushTo(staticBuf, EDGE_D, 2);

    // Subtle deep inner pitcher throat behind white slip
    for (let y = 37; y <= 50; y++) {
      for (let x = 40; x <= 104; x++) {
        const dx = (x - cx) / 31.5, dy = (y - 43.5) / 7.5;
        if (dx * dx + dy * dy <= 1.0) {
          staticBuf[y * N + x] = pick(GLAZE, 0.12 + dx * 0.12 + (y - 37) * 0.03, x, y, 0.4);
        }
      }
    }
  })();

  function renderDynamic(t) {
    buf.set(staticBuf);
    const p = t / PERIOD;
    const wave = Math.sin(p * Math.PI * 2);
    const wave2 = Math.cos(p * Math.PI * 4);

    // 1. Creamy glossy white porcelain slip overflowing top mouth & swirling subtly
    const cx = 71;
    for (let y = 33; y <= 63; y++) {
      for (let x = 38; x <= 118; x++) {
        const dx = (x - cx) / 33.5;
        const dy = (y - 43.5 + Math.sin(dx * 3.8 + p * Math.PI * 2) * 1.4) / 8.8;
        const inMouth = dx * dx + dy * dy <= 1.0 && x <= 106;
        // Over-lip glossy meniscus pouring right toward spout
        const spDist = (x - 102) / 14;
        const spY = 44.5 + Math.pow(clamp((x - 86) / 28, 0, 1), 1.6) * 8.5 + wave * 0.8;
        const inSpoutLip = x >= 85 && x <= 115 && y >= spY - 4.2 && y <= spY + 4.8 + (1 - Math.abs(spDist)) * 2.5;
        if (!inMouth && !inSpoutLip) continue;
        // Gentle swirl ripple inside pitcher mouth
        const ring = Math.sin(Math.hypot(dx * 1.4, dy * 1.8) * 6.5 - p * Math.PI * 4) * 0.14;
        const l = clamp(0.66 - dy * 0.28 - dx * 0.16 + ring, 0.2, 1.0);
        putTmp(x, y, pick(SLIP, l, x, y, 0.45));
      }
    }

    // 2. Viscous glossy white slip pouring stream curling over the right spout edge
    const streamBulge = Math.sin(p * Math.PI * 2) * 1.8;
    for (let i = 0; i <= 42; i++) {
      const s = i / 42;
      const sx = 109 + Math.sin(s * Math.PI * 0.65) * 9.5;
      const sy = 45 + s * (23 + streamBulge * 0.7);
      const r = (6.6 - s * 1.4) + Math.sin(s * Math.PI * 2.2 - p * Math.PI * 2) * 1.4;
      for (let y = Math.round(sy - r - 1); y <= Math.round(sy + r + 1); y++) {
        for (let x = Math.round(sx - r - 1); x <= Math.round(sx + r + 1); x++) {
          const dx = (x - sx) / r, dy = (y - sy) / r;
          const d = Math.hypot(dx, dy);
          if (d > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const lit = 0.42 + 0.54 * Math.max(0, -dx * 0.55 - dy * 0.35 + z * 0.78);
          putTmp(x, y, pick(SLIP, lit, x, y, 0.35));
        }
      }
    }

    // 3. Slow stretching pendant droplet falling gracefully into puddle!
    let dropY, dropRX, dropRY, stretch = 0;
    if (p < 0.52) {
      // Growing & sagging below stream tip
      const k = p / 0.52;
      dropY = 67 + k * k * 14;
      dropRX = 4.6 + Math.sin(k * Math.PI * 0.5) * 2.6;
      dropRY = 5.2 + k * 7.8;
      stretch = k;
    } else if (p < 0.76) {
      // Detaches & accelerates down to the puddle!
      const k = (p - 0.52) / 0.24;
      dropY = 81 + k * k * 48;
      dropRX = 6.2 - k * 0.8;
      dropRY = 9.5 + Math.sin(k * Math.PI) * 3.5;
      // Thin trailing filament immediately after snap
      if (k < 0.35) {
        for (let fy = 68; fy < dropY - dropRY * 0.6; fy++) {
          const fw = Math.max(1.2, 2.8 - (fy - 68) * 0.14);
          for (let fx = Math.round(118 - fw); fx <= Math.round(118 + fw); fx++) {
            putTmp(fx, fy, pick(SLIP, 0.78 - (fx - 118) * 0.12, fx, fy, 0.25));
          }
        }
      }
    } else {
      // Splash crown merges softly into puddle!
      dropY = -100;
    }
    if (dropY > 0) {
      const dropX = 118;
      for (let y = Math.round(dropY - dropRY - 2); y <= Math.round(dropY + dropRY + 2); y++) {
        for (let x = Math.round(dropX - dropRX - 2); x <= Math.round(dropX + dropRX + 2); x++) {
          const v = (y - dropY) / dropRY;
          const taper = v < 0 ? 1 + v * (0.42 + stretch * 0.25) : 1 - v * 0.08;
          const u = (x - dropX) / Math.max(1.2, dropRX * Math.max(0.28, taper));
          const d = Math.hypot(u, v);
          if (d > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const lit = 0.45 + 0.56 * Math.max(0, -u * 0.5 - v * 0.4 + z * 0.78);
          putTmp(x, y, pick(SLIP, lit, x, y, 0.35));
        }
      }
    }
    // Delicate thin gloss ribbon down outer shoulder beside stream
    flushTo(buf, EDGE_S, 1);

    // 4. Thick glossy white slip puddle on tabletop at lower right with expanding concentric ripple
    const podCX = 115, podCY = 135;
    const rippleK = p >= 0.72 ? (p - 0.72) / 0.28 : p < 0.25 ? (p + 0.28) / 0.53 : -1;
    const podPulse = rippleK >= 0 && rippleK < 1 ? Math.sin(rippleK * Math.PI) * 3.0 : 0;
    const rx = 28 + podPulse, ry = 10.5 + podPulse * 0.35;
    for (let y = Math.round(podCY - ry - 3); y <= Math.round(podCY + ry + 3); y++) {
      for (let x = Math.round(podCX - rx - 3); x <= Math.round(podCX + rx + 3); x++) {
        const u = (x - podCX) / rx, v = (y - podCY) / ry;
        const wob = Math.sin(Math.atan2(v, u) * 3 + 0.7) * 0.06;
        const d = Math.hypot(u, v) + wob;
        if (d > 1.0) continue;
        // Creamy plump thickness shading + expanding ripple ring
        let l = 0.58 + 0.28 * Math.max(0, 1 - d * 0.8) - v * 0.22;
        if (d > 0.82) l -= 0.25 * ((d - 0.82) / 0.18);
        if (rippleK >= 0 && rippleK < 1) {
          const rDist = Math.abs(d - rippleK * 0.92);
          if (rDist < 0.14) l += 0.26 * (1 - rDist / 0.14) * (1 - rippleK * 0.5);
        }
        // Glossy crescent highlight
        if (u < -0.15 && u > -0.68 && v < -0.15 && v > -0.62) l += 0.24;
        putTmp(x, y, pick(SLIP, l, x, y, 0.4));
      }
    }
    // Tiny splash bead pop on impact (p=0.76..0.88)
    if (p >= 0.76 && p <= 0.90) {
      const s = (p - 0.76) / 0.14;
      for (const side of [-1, 1]) {
        const bx = podCX + side * (8 + s * 14);
        const by = podCY - 4 - Math.sin(s * Math.PI) * 11;
        for (let y = Math.round(by - 3); y <= Math.round(by + 3); y++) {
          for (let x = Math.round(bx - 3); x <= Math.round(bx + 3); x++) {
            if (Math.hypot(x - bx, y - by) <= 2.3) putTmp(x, y, pick(SLIP, 0.9, x, y, 0.2));
          }
        }
      }
    }
    flushTo(buf, EDGE_S, 1);

    // Subtle tiny specular gleam atop the pouring meniscus
    const glY = Math.round(41 + wave2 * 0.6);
    if (buf[glY * N + 60]) {
      buf[glY * N + 59] = SLIP[5];
      buf[glY * N + 60] = SLIP[5];
      buf[glY * N + 61] = SLIP[5];
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderDynamic(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_slip_pitcher_hi;
},
function(){
const jade_ribbon_chakram_hi = (() => {
  // 翡翠輪と赤い房の舞踏戦輪　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes: translucent carved emerald jade, antique gold clasps, braided crimson silk
  const JADE = R("#0b2e2e", "#104c45", "#176f5c", "#219675", "#35bc8d", "#5cdba9", "#92f0c5", "#cbfbe4", "#effff8");
  const GOLD = R("#4d2c10", "#7c4c18", "#ae7522", "#d9a238", "#f2c85c", "#ffe38f", "#fff6cc");
  const SILK = R("#380a16", "#641022", "#94192e", "#c22436", "#e63c46", "#f7635f", "#ff9a8a");
  const EDGE_J = rgb("#082422");
  const EDGE_R = rgb("#330a18");
  const SPARK = rgb("#d8fff0");
  const SPARK_G = rgb("#fff4b8");

  // Pre-bake carved emerald-jade ring sprite ONCE so per-frame rotation is blazing fast (<0.5ms)!
  const RS = 112, RC = 56, outerR = 50, innerR = 30;
  const ringBuf = new Uint32Array(RS * RS);
  (function bakeRing() {
    const midR = (outerR + innerR) * 0.5, tubeR = (outerR - innerR) * 0.5;
    const occ = new Uint8Array(RS * RS);
    for (let y = 2; y < RS - 2; y++) {
      for (let x = 2; x < RS - 2; x++) {
        const dx = x - RC, dy = y - RC;
        const r = Math.hypot(dx, dy);
        if (r < innerR || r > outerR) continue;
        occ[y * RS + x] = 1;
        const ang = Math.atan2(dy, dx);
        const tr = (r - midR) / tubeR;
        const z = Math.sqrt(Math.max(0, 1 - tr * tr));

        // 4 evenly-spaced carved antique gold collar clasps
        const normMod = (((ang + Math.PI) / (Math.PI * 0.5)) % 1 + 1) % 1;
        const distCollar = Math.min(normMod, 1 - normMod);
        const isCollar = distCollar < 0.092;

        if (isCollar) {
          let gl = 0.30 + z * 0.52 + (tr > 0.65 ? 0.12 : 0);
          if (Math.abs(distCollar - 0.092) < 0.018) gl -= 0.28;
          if (Math.abs(tr) < 0.18 && distCollar < 0.045) gl -= 0.24;
          else if (Math.abs(tr) < 0.34 && distCollar < 0.028) gl += 0.22;
          ringBuf[y * RS + x] = pick(GOLD, gl, x, y, 0.42);
        } else {
          const vx = dx * 0.095, vy = dy * 0.095;
          const marble = snoise(vx + 4.1, vy - 2.3) * 0.65 + snoise(vx * 2.3, vy * 2.3) * 0.35;
          const vein = Math.pow(Math.abs(Math.sin(vx * 1.4 + marble * 4.5)), 6.0) * 0.26;
          const blade = tr > 0.70 ? 0.20 * ((tr - 0.70) / 0.30) : 0;
          const innerRim = tr < -0.76 ? 0.14 : 0;
          const l = 0.18 + z * 0.48 + marble * 0.18 + vein + blade + innerRim;
          ringBuf[y * RS + x] = pick(JADE, l, x, y, 0.52);
        }
      }
    }
    for (let y = 1; y < RS - 1; y++) {
      for (let x = 1; x < RS - 1; x++) {
        const i = y * RS + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - RS] || occ[i + RS]) {
          ringBuf[i] = EDGE_J;
        }
      }
    }
  })();

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flush(edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Distinct tapered curved silk ribbon pennant flushed individually so forked tails separate cleanly!
  function drawRibbonTail(pts, maxW, phase, brightShift) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const dLen = Math.hypot(dx, dy) || 1;
      const steps = Math.max(1, Math.ceil(dLen * 1.4));
      const nx = -dy / dLen, ny = dx / dLen;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const s = (i + f) / (pts.length - 1);
        const cx = a[0] + dx * f, cy = a[1] + dy * f;
        // Graceful flowing ribbon width tapering cleanly to a sharp silk flutter tip
        const w = maxW * (0.45 + Math.sin(s * Math.PI * 0.85) * 0.65) * (s > 0.72 ? (1 - (s - 0.72) / 0.28) * 0.88 + 0.12 : 1);
        const span = Math.ceil(w + 1);
        for (let o = -span; o <= span; o++) {
          const u = o / Math.max(0.7, w);
          if (Math.abs(u) > 1.0) continue;
          const x = Math.round(cx + nx * o);
          const y = Math.round(cy + ny * o);
          const fold = Math.sin(s * 9.5 - phase) * 0.24;
          const centerCrease = 1 - Math.abs(u);
          let l = 0.24 + centerCrease * 0.44 + fold - u * 0.22 + brightShift;
          if (Math.abs(u) > 0.75) l += 0.15;
          putTmp(x, y, pick(SILK, l, x, y, 0.42));
        }
      }
    }
    flush(EDGE_R, 1);
  }

  function renderFrame(t) {
    const p = t / PERIOD;
    const spin = p * Math.PI * 2;
    const cx = 71, cy = 71;
    const ca = Math.cos(spin), sa = Math.sin(spin);

    // 1. Blit spinning pre-baked carved emerald jade ring with real-time directional sheen overlay!
    for (let dy = -53; dy <= 53; dy++) {
      const ty = cy + dy;
      if (ty < 4 || ty > N - 5) continue;
      for (let dx = -53; dx <= 53; dx++) {
        const sx = Math.round(RC + dx * ca + dy * sa);
        const sy = Math.round(RC - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= RS || sy >= RS) continue;
        const c = ringBuf[sy * RS + sx];
        if (!c) continue;
        const tx = cx + dx;
        if (tx < 4 || tx > N - 5) continue;
        // Directional fixed studio top-left specular gleam so spinning wheel looks genuinely glossy!
        if (c !== EDGE_J && dx < -10 && dy < -10) {
          const r = Math.hypot(dx, dy);
          if (r > 35 && r < 46 && (dx + dy) < -44) {
            buf[ty * N + tx] = pick(JADE, 0.84, tx, ty, 0.35);
            continue;
          }
        }
        buf[ty * N + tx] = c;
      }
    }

    // 2. Two clearly separated graceful forked crimson silk ribbon tails streaming outward!
    const kx = 100 + Math.sin(spin * 2) * 1.1;
    const ky = 99 + Math.cos(spin * 2) * 0.9;

    // Lower steep-dropping tail (distinctly forked downward!)
    const tailLow = [];
    for (let i = 0; i <= 10; i++) {
      const s = i / 10;
      const sx = kx - 1 + s * 16 + Math.sin(spin - s * 4.2 + 1.2) * (1.5 + s * 7.5);
      const sy = ky + 5 + s * 42 + Math.cos(spin * 2 - s * 3.0) * (1.0 + s * 2.0);
      tailLow.push([sx, sy]);
    }
    drawRibbonTail(tailLow, 6.2, spin + 1.2, -0.06);

    // Upper sweeping horizontal-right tail (clearly separated with gap between the two tails!)
    const tailHigh = [];
    for (let i = 0; i <= 10; i++) {
      const s = i / 10;
      const sx = kx + 6 + s * 40 + Math.sin(spin - s * 3.8) * (1.2 + s * 4.0);
      const sy = ky - 1 + s * 14 + Math.cos(spin - s * 4.0) * (1.6 + s * 8.5);
      tailHigh.push([sx, sy]);
    }
    drawRibbonTail(tailHigh, 6.8, spin, 0.08);

    // Tied braided crimson silk knot & antique gold clasp bead binding the ring
    for (let y = Math.round(ky - 9); y <= Math.round(ky + 9); y++) {
      for (let x = Math.round(kx - 10); x <= Math.round(kx + 9); x++) {
        const dx = (x - kx) / 8.5, dy = (y - ky) / 7.5;
        const rot = dx * 0.72 - dy * 0.68;
        const perp = dx * 0.68 + dy * 0.72;
        if (Math.abs(rot) <= 0.92 && Math.abs(perp) <= 0.78) {
          const braid = Math.sin(rot * 13 + Math.abs(perp) * 6) * 0.14;
          putTmp(x, y, pick(SILK, 0.36 + 0.56 * Math.max(0, 1 - Math.hypot(rot + 0.25, perp + 0.2) * 0.85) + braid, x, y, 0.38));
        }
      }
    }
    for (let y = Math.round(ky - 4); y <= Math.round(ky + 4); y++) {
      for (let x = Math.round(kx - 2); x <= Math.round(kx + 6); x++) {
        const d = Math.hypot(x - (kx + 2), y - ky);
        if (d <= 3.4) putTmp(x, y, pick(GOLD, 0.92 - d * 0.18, x, y, 0.25));
      }
    }
    flush(EDGE_R, 2);

    // 3. Delicate spinning jade-mint sparkles floating around wheel edge!
    const sparks = [
      { bx: 34, by: 25, ph: 0.0, g: false },
      { bx: 122, by: 46, ph: 0.33, g: false },
      { bx: 26, by: 98, ph: 0.62, g: true },
      { bx: 94, by: 20, ph: 0.80, g: true }
    ];
    for (const sp of sparks) {
      const k = Math.max(0, Math.sin(((p + sp.ph) % 1) * Math.PI * 2));
      if (k < 0.28) continue;
      const sx = Math.round(sp.bx + Math.sin(spin + sp.ph * 6) * 2);
      const sy = Math.round(sp.by + Math.cos(spin + sp.ph * 6) * 2);
      const rad = Math.round(1 + (k - 0.28) * 6.0);
      const col = sp.g ? SPARK_G : SPARK;
      for (let i = -rad; i <= rad; i++) {
        if (sx + i > 4 && sx + i < N - 5) buf[sy * N + sx + i] = col;
        if (sy + i > 4 && sy + i < N - 5) buf[(sy + i) * N + sx] = col;
      }
      if (rad >= 3) {
        buf[(sy - 1) * N + sx - 1] = col;
        buf[(sy - 1) * N + sx + 1] = col;
        buf[(sy + 1) * N + sx - 1] = col;
        buf[(sy + 1) * N + sx + 1] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jade_ribbon_chakram_hi;
},
function(){
const tin_can_pyramid_toss_hi = (() => {
  // 積み上げた空き缶倒しゲーム　12fps・42コマ
  const N = 164;
  const PERIOD = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticShelf = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Palettes
  const WOOD = R("#2d130f", "#4c2216", "#6e341e", "#8f4a27", "#b06636", "#ce894e");
  const TIN = R("#40485c", "#647088", "#8d9bb4", "#b7c4d8", "#d8e2f0", "#f4f8ff");
  const RED = R("#4a0e1f", "#7d1629", "#b32436", "#df3e47", "#f5685d", "#ff9e8a");
  const BLUE = R("#0e2554", "#173d82", "#225db2", "#3484d9", "#5caaf2", "#9bd2ff");
  const YEL = R("#61320d", "#945412", "#c9801a", "#edab28", "#ffce47", "#ffeb8a");
  const STRIPE = R("#7a8599", "#a8b4c7", "#d3dde8", "#edf2f7", "#ffffff");
  const BALL = R("#420b18", "#781326", "#b52130", "#e63c42", "#ff6d63", "#ffaa96", "#ffe2d8");
  const EDGE_D = rgb("#1a101b");
  const EDGE_W = rgb("#24110e");
  const SPARK = rgb("#fff4b2");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Pre-render mahogany carnival shelf plank (y = 128..141, x = 24..148)
  (function bakeShelf() {
    for (let y = 127; y <= 141; y++) {
      for (let x = 25; x <= 149; x++) {
        if (y === 127 && (x < 28 || x > 146)) continue;
        if (y === 141 && (x < 27 || x > 147)) continue;
        const grain = snoise(x * 0.08, y * 0.72) * 0.28 + Math.sin(y * 0.9 + snoise(x * 0.05, y * 0.2) * 3) * 0.1;
        let l = 0.62 - (y - 127) / 14 * 0.42 + grain;
        if (y <= 130) l += 0.22; // warm lit tabletop bevel
        if (y >= 138) l -= 0.18;
        // Grounded contact shadow beneath the 3 bottom cans
        if (y <= 131 && x > 42 && x < 132) l -= 0.16;
        putTmp(x, y, pick(WOOD, l, x, y, 0.5));
      }
    }
    flushTo(staticShelf, EDGE_W, 2);
  })();

  // Draw one ribbed painted tin can centered at (cx, cy) with rotation ang
  function drawCan(cx, cy, ramp, ang) {
    const hw = 13.8, hh = 15.8;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(Math.hypot(hw, hh) + 4);
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > hw + 0.5 || Math.abs(v) > hh + 3.2) continue;
        const nx = clamp(u / hw, -1, 1);
        const z = Math.sqrt(Math.max(0, 1 - nx * nx));
        // Elliptical top lid & bottom rim
        const topRim = v < -hh + 1.5;
        const botRim = v > hh - 2.6;
        if (v < -hh) {
          const ly = (v + hh) / 3.0;
          if (nx * nx + ly * ly > 1.0) continue;
          // Recessed brushed tin lid with concentric groove
          const ld = Math.hypot(nx * 0.9, ly);
          const groove = Math.abs(ld - 0.65) < 0.14 ? -0.22 : 0;
          putTmp(x, y, pick(TIN, 0.58 - ly * 0.18 - nx * 0.18 + groove, x, y, 0.35));
          continue;
        }
        if (v > hh) {
          const ly = (v - hh) / 2.2;
          if (nx * nx + ly * ly > 1.0) continue;
        }
        // Lighting along cylinder + specular band + slight right bounce rim
        let l = 0.22 + 0.62 * Math.max(0, -nx * 0.55 + z * 0.78);
        if (nx > 0.75) l += 0.15;
        const spec = Math.exp(-Math.pow((nx + 0.42) / 0.15, 2)) * 0.32;
        if (topRim || botRim) {
          putTmp(x, y, pick(TIN, l + spec * 0.6 + (topRim ? 0.08 : -0.06), x, y, 0.4));
        } else {
          // Horizontal label ribbing ridges + bright carnival white band with emblem bar
          const rib = Math.sin(v * 0.95) * 0.06;
          if (v > -5.5 && v < 4.5 && nx > -0.82 && nx < 0.85) {
            const labelTone = (v > -2.0 && v < 1.2) ? pick(ramp, l + spec * 0.4, x, y, 0.4) : pick(STRIPE, l * 0.92 + spec * 0.35, x, y, 0.35);
            putTmp(x, y, labelTone);
          } else {
            putTmp(x, y, pick(ramp, l + spec + rib, x, y, 0.5));
          }
        }
      }
    }
    flushTo(buf, EDGE_D, 2);
  }

  function renderFrame(t) {
    buf.set(staticShelf);
    const p = t / PERIOD;
    // Impact timeline: ball approaches (0..10), hits middle-left blue can at t=11, rebounds left (11..28), pauses & loops cleanly
    const hit = t >= 10 && t <= 34;
    const shake = hit ? Math.exp(-(t - 10) * 0.14) * Math.sin((t - 10) * 1.45) : 0;
    const pop = t >= 10 && t <= 24 ? Math.sin((t - 10) / 14 * Math.PI) : 0;

    // 6-can 3-2-1 pyramid matching 16bit exact color layout!
    // Bottom row: Red (left), Yellow (center), Blue (right)
    drawCan(57 + shake * 0.6, 110, RED, shake * 0.03);
    drawCan(87 + shake * 0.4, 110, YEL, -shake * 0.02);
    drawCan(117 + shake * 0.8, 110, BLUE, shake * 0.04);
    // Middle row: Blue (left - direct hit target!), Red (right)
    drawCan(72 + Math.max(0, shake) * 4.5 + pop * 3.5, 76 - pop * 3.0, BLUE, shake * 0.16 + pop * 0.12);
    drawCan(102 + shake * 2.8 + pop * 2.0, 76 - pop * 1.2, RED, shake * 0.10);
    // Top can: Yellow (rattles & hops enthusiastically!)
    drawCan(87 + shake * 6.5 + pop * 1.2, 42 - pop * 7.5, YEL, shake * 0.24 - pop * 0.14);

    // Glossy red rubber toss ball coming from left side!
    let ballX = 28, ballY = 74;
    if (t < 10) {
      const k = t / 10;
      ballX = 24 + Math.pow(k, 1.35) * 28;
      ballY = 82 - Math.sin(k * Math.PI * 0.72) * 16;
    } else if (t < 28) {
      const k = (t - 10) / 18;
      ballX = 52 - Math.sin(k * Math.PI * 0.6) * 28 - k * 4;
      ballY = 72 + k * 24 - Math.sin(k * Math.PI) * 18;
    } else {
      const k = (t - 28) / 14;
      ballX = 20 + k * 4;
      ballY = 96 - Math.sin(k * Math.PI * 0.5) * 14;
    }
    const br = 12.2;
    for (let y = Math.round(ballY - br - 1); y <= Math.round(ballY + br + 1); y++) {
      for (let x = Math.round(ballX - br - 1); x <= Math.round(ballX + br + 1); x++) {
        const dx = (x - ballX) / br, dy = (y - ballY) / br;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - d * d));
        const spec = Math.pow(Math.max(0, -dx * 0.52 - dy * 0.58 + z * 0.64), 10) * 0.55;
        const lit = 0.22 + 0.62 * Math.max(0, -dx * 0.55 - dy * 0.58 + z * 0.74) + spec;
        putTmp(x, y, pick(BALL, lit, x, y, 0.45));
      }
    }
    flushTo(buf, EDGE_D, 2);

    // Crisp cartoon impact starburst right on contact (t=10..15)
    if (t >= 10 && t <= 15) {
      const sp = 1 - (t - 10) / 5;
      const sx = 58, sy = 71;
      for (let a = 0; a < 6; a++) {
        const ang = a * Math.PI / 3 + 0.3;
        const len = Math.round(4 + sp * 9);
        for (let r = 2; r <= len; r++) {
          const px = Math.round(sx + Math.cos(ang) * r);
          const py = Math.round(sy + Math.sin(ang) * r);
          if (px > 5 && px < N - 6 && py > 5 && py < N - 6) buf[py * N + px] = SPARK;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_can_pyramid_toss_hi;
},
function(){
const relic_socket_slot_ui_hi = (() => {
  // 遺物を嵌める三連宝石ソケットUI　12fps・46コマ
  const N = 164;
  const PERIOD = 46;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticPlate = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = clamp(l, 0, 1) * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0);
    return ramp[clamp(Math.floor(v + 0.5), 0, ramp.length - 1)];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Palettes
  const STEEL = R("#141a2b", "#24304a", "#3a4a6a", "#586b8e", "#7d93b5", "#a9bdd9", "#d4e2f2", "#f2f7ff");
  const RUBY = R("#38061c", "#680c2c", "#9e1438", "#cf2648", "#f24c5c", "#ff8484", "#ffc8c4", "#fff4f2");
  const SAPPH = R("#071c4a", "#0e347a", "#1856b0", "#267ce0", "#49a6fa", "#84ceff", "#c4ecff", "#f2fbff");
  const GOLD = R("#4d2c0b", "#824d12", "#ba771c", "#e8a82c", "#ffcf48", "#ffea8f", "#fffbe0");
  const WELL = R("#090d17", "#121a2a", "#1d283e", "#2d3b57");
  const EDGE_D = rgb("#0d1222");
  const EDGE_G = rgb("#52330e");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function putTmp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    tmp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function flushTo(dst, edge, thick = 1) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - thick), y0 = Math.max(4, by0 - thick);
    const x1 = Math.min(N - 5, bx1 + thick), y1 = Math.min(N - 5, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Signed distance to ornate relic socket bar with 4 diamond spire prongs!
  function plateDist(x, y) {
    const cx = 82, cy = 89;
    const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
    // Rounded chamfered central bezel rectangle (half 58 x 23)
    const bx = Math.max(dx - 52, 0), by = Math.max(dy - 17, 0);
    let d = Math.hypot(bx, by) - 6.5;
    if (dx + dy - 64 > d) d = Math.min(d, dx + dy - 64);
    // Vertical top & bottom diamond crests
    const vSpire = Math.max(dx * 1.45 + (dy - 21) * 0.85 - 17, dy - 42);
    // Horizontal side spear finials
    const hSpire = Math.max((dx - 56) * 0.8 + dy * 1.25 - 13, dx - 69);
    return Math.min(d, vSpire, hSpire);
  }

  const slotXs = [45, 82, 119];
  const slotY = 89;

  // Bake ornate brushed silver-steel bezel + recessed circular rims + forged corner rivets
  (function bakePlate() {
    for (let y = 40; y <= 138; y++) {
      for (let x = 10; x <= 154; x++) {
        const d = plateDist(x, y);
        if (d > 0) continue;
        // Compute beveled edge normal via finite differences
        const gx = plateDist(x + 1, y) - plateDist(x - 1, y);
        const gy = plateDist(x, y + 1) - plateDist(x, y - 1);
        const gl = Math.hypot(gx, gy) || 1;
        const nx = gx / gl, ny = gy / gl;
        const bevel = clamp((-d) / 6.0, 0, 1);
        const edgeLight = bevel < 1 ? (-nx * 0.58 - ny * 0.72) * (1 - bevel * 0.45) : 0;
        const brushed = (hash(Math.floor(x / 3), y) - 0.5) * 0.06;
        // Subtle metallic vertical sheen
        const plateGrad = 0.56 - (y - 68) / 48 * 0.28 - (x - 82) / 140 * 0.1;
        let l = plateGrad + edgeLight * 0.42 + brushed;
        if (bevel < 0.22 && ny < 0) l += 0.22;
        if (bevel < 0.22 && ny > 0.2) l -= 0.18;
        putTmp(x, y, pick(STEEL, l, x, y, 0.5));
      }
    }
    flushTo(staticPlate, EDGE_D, 2);

    // Engraved dark seam line inside bevel & 4 forged corner studs + side grooves
    for (const [rx, ry] of [[25, 76], [25, 102], [139, 76], [139, 102], [82, 57], [82, 121]]) {
      for (let y = ry - 3; y <= ry + 3; y++) {
        for (let x = rx - 3; x <= rx + 3; x++) {
          const d = Math.hypot(x - rx, y - ry);
          if (d <= 2.6) staticPlate[y * N + x] = pick(STEEL, d < 1.1 ? 0.88 : 0.22 + (rx - x) * 0.12 + (ry - y) * 0.12, x, y, 0.25);
        }
      }
    }

    // Engraved circular socket bezel rims for all 3 slots
    for (let s = 0; s < 3; s++) {
      const sx = slotXs[s];
      for (let y = slotY - 21; y <= slotY + 21; y++) {
        for (let x = sx - 21; x <= sx + 21; x++) {
          const dx = x - sx, dy = y - slotY;
          const r = Math.hypot(dx, dy);
          if (r > 19.5) continue;
          if (r > 15.8) {
            // Chamfered metal ring collar around socket
            const rimL = 0.48 + (dx * 0.55 + dy * 0.72) / 19 * 0.34;
            staticPlate[y * N + x] = pick(STEEL, rimL, x, y, 0.4);
          } else {
            // Recessed dark well interior
            const wellL = 0.14 + (dy / 16) * 0.28 + (dx / 16) * 0.12;
            staticPlate[y * N + x] = pick(WELL, wellL, x, y, 0.35);
          }
        }
      }
    }
  })();

  // Faceted jewel renderer (crown table + star pavilion facets + shifting inner glint!)
  function drawGem(cx, cy, r, ramp, shift) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        // 8-facet crown cut geometry
        const ang = Math.atan2(dy, dx);
        const oct = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8);
        const fAng = (oct + 0.5) * Math.PI / 4 - Math.PI;
        let l;
        if (d < 0.48) {
          // Flat central table facet catching shifting caustic shimmer
          const glint = Math.max(0, Math.cos((dx * 2.1 + dy * 1.4 - shift) * 2.5)) * 0.30;
          l = 0.62 - dx * 0.24 - dy * 0.30 + glint;
        } else {
          // Outer sloped bezel facets contrasting around the ring
          const nx = Math.cos(fAng), ny = Math.sin(fAng);
          const facetLit = -nx * 0.56 - ny * 0.66;
          l = 0.34 + facetLit * 0.36 + (d < 0.62 ? 0.12 : -0.10);
          // Crisp internal bounce glow on lower-right side!
          if (dx > 0.25 && dy > 0.25 && d < 0.88) l += 0.26;
        }
        // Starburst specular highlight on top-left facet
        if (Math.hypot(dx + 0.32, dy + 0.34) < 0.20) l = 0.96;
        else if (Math.hypot(dx + 0.12, dy + 0.48) < 0.10) l = 0.88;
        buf[y * N + x] = pick(ramp, l, x, y, 0.4);
      }
    }
  }

  function renderFrame(t) {
    buf.set(staticPlate);
    const p = t / PERIOD;
    const wave = Math.sin(p * Math.PI * 2);
    const pulseG = 0.5 + 0.5 * Math.sin(p * Math.PI * 2);

    // Left socket: deep glowing ruby
    drawGem(slotXs[0], slotY, 15.2, RUBY, Math.sin(p * Math.PI * 2) * 0.65);
    // Center socket: deep glowing sapphire
    drawGem(slotXs[1], slotY, 15.2, SAPPH, Math.cos(p * Math.PI * 2) * 0.65);

    // Right socket: empty bevelled ring gently pulsing golden inviting relic placement!
    const sx = slotXs[2];
    for (let y = slotY - 21; y <= slotY + 21; y++) {
      for (let x = sx - 21; x <= sx + 21; x++) {
        const dx = x - sx, dy = y - slotY;
        const r = Math.hypot(dx, dy);
        if (r > 15.4 && r <= 19.6) {
          // Animated golden bezel rim halo
          const shimmer = 0.42 + pulseG * 0.48 + Math.sin(Math.atan2(dy, dx) * 2 - p * Math.PI * 4) * 0.14;
          buf[y * N + x] = pick(GOLD, shimmer, x, y, 0.4);
        } else if (r <= 15.4) {
          // Warm pulsing inner well rim bounce
          const innerGlow = Math.pow(r / 15.4, 2.2) * (0.18 + pulseG * 0.34);
          if (innerGlow > 0.20) buf[y * N + x] = pick(GOLD, innerGlow * 0.85, x, y, 0.5);
        }
      }
    }
    // Crisp glowing golden "+" cross rune inside empty socket
    const cw = 3.0, cl = 9.0;
    const plusTone = 0.58 + pulseG * 0.38;
    for (let y = Math.round(slotY - cl); y <= Math.round(slotY + cl); y++) {
      for (let x = Math.round(sx - cl); x <= Math.round(sx + cl); x++) {
        const dx = Math.abs(x - sx), dy = Math.abs(y - slotY);
        if ((dx <= cw && dy <= cl) || (dy <= cw && dx <= cl)) {
          const inner = (dx <= 1.2 && dy <= cl - 1.5) || (dy <= 1.2 && dx <= cl - 1.5);
          buf[y * N + x] = pick(GOLD, inner ? plusTone + 0.12 : plusTone - 0.18, x, y, 0.3);
        }
      }
    }

    // Floating golden indicator diamond bobbing cleanly above right socket!
    const indX = sx;
    const indY = 38 + wave * 6.5;
    for (let y = Math.round(indY - 12); y <= Math.round(indY + 12); y++) {
      for (let x = Math.round(indX - 11); x <= Math.round(indX + 11); x++) {
        const dx = Math.abs(x - indX), dy = Math.abs(y - indY);
        if (dx * 1.1 + dy * 0.92 <= 9.2) {
          const lit = 0.65 - (x - indX) * 0.04 - (y - indY) * 0.05 + pulseG * 0.15;
          putTmp(x, y, pick(GOLD, lit, x, y, 0.35));
        }
      }
    }
    flushTo(buf, EDGE_G, 1);

    // Subtle sparkle glint dancing on ruby/sapphire & floating indicator
    const spPts = [
      [slotXs[0] - 5, slotY - 5, 0.1, RUBY[7]],
      [slotXs[1] - 5, slotY - 5, 0.55, SAPPH[7]],
      [sx + 10, indY - 6, 0.3, GOLD[6]]
    ];
    for (const [gx, gy, ph, col] of spPts) {
      const k = Math.max(0, Math.sin(((p + ph) % 1) * Math.PI * 2));
      if (k < 0.45) continue;
      const rad = Math.round((k - 0.45) * 7.5);
      const rx = Math.round(gx), ry = Math.round(gy);
      for (let i = -rad; i <= rad; i++) {
        if (rx + i > 4 && rx + i < N - 5) buf[ry * N + rx + i] = col;
        if (ry + i > 4 && ry + i < N - 5) buf[(ry + i) * N + rx] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    buf.fill(0);
    tmp.fill(0);
    bx0 = by0 = N; bx1 = by1 = 0;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return relic_socket_slot_ui_hi;
}
]);
