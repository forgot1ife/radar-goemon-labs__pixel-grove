window.pixelBatch("6881-hi",[
function(){
const wooden_peg_doll_knight_hi = (() => {
  // 小さな木製こけし騎士人形　12fps・36コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const INK_D = hx("#241513");
  const INK_M = hx("#40241e");
  const INK_L = hx("#693b2e");

  // Turned birch wood ramp (9 stops)
  const WOOD = [
    hx("#7d502e"), hx("#99673d"), hx("#b5804f"), hx("#cc9a66"), hx("#deb27d"),
    hx("#ebc795"), hx("#f4d9ad"), hx("#fae9c8"), hx("#fff5de")
  ];
  const BLADE = [hx("#614326"), hx("#855e37"), hx("#ab7f4f"), hx("#cfa36d"), hx("#e8c48d"), hx("#f7e0b5")];
  // Painted brushed steel helmet & chainmail (8 stops)
  const STEEL = [
    hx("#2a3447"), hx("#3e4c63"), hx("#586982"), hx("#7688a3"),
    hx("#98abc4"), hx("#bdcbe0"), hx("#dfe8f5"), hx("#f5f9ff")
  ];
  const RED = [
    hx("#4a0e17"), hx("#701723"), hx("#992230"), hx("#bf323d"),
    hx("#de484d"), hx("#f26b68"), hx("#ff9991"), hx("#ffc7c2")
  ];
  const GOLD = [hx("#69460e"), hx("#9c6d1b"), hx("#c9942a"), hx("#ebbc46"), hx("#ffe078"), hx("#fff5bd")];
  const TUNIC = [hx("#162847"), hx("#223d69"), hx("#32578f"), hx("#4573b3"), hx("#6394d1"), hx("#91baf0")];
  const BELT = [hx("#331c0d"), hx("#52311b"), hx("#754829")];
  const CHEEK = hx("#f59387");
  const EYE = hx("#241717");
  const SWOOSH = [hx("#f7e499"), hx("#ffffff")];

  function packLayer(buf) {
    const list = [];
    for (let y = 0; y < SIZE; y++) {
      const r = y * SIZE;
      for (let x = 0; x < SIZE; x++) {
        if (buf[r + x]) list.push(x, y, buf[r + x]);
      }
    }
    return new Uint32Array(list);
  }

  function blitPacked(p, dx, dy) {
    const sx = Math.round(dx), sy = Math.round(dy);
    for (let i = 0; i < p.length; i += 3) {
      const nx = p[i] + sx, ny = p[i + 1] + sy;
      if (nx >= 4 && nx < SIZE - 4 && ny >= 4 && ny < SIZE - 4) workBuf[ny * SIZE + nx] = p[i + 2];
    }
  }

  // Pre-bake body + kokeshi head centered at cx=78, baseY=136 (moves smoothly during hop!)
  const CX = 78, BASE_Y = 136;
  const bodyBuf = new Uint32Array(SIZE * SIZE);
  const bodyTop = BASE_Y - 54;
  for (let y = bodyTop; y <= BASE_Y; y++) {
    const v = (y - bodyTop) / 54;
    const hw = 18.8 + Math.sin(v * Math.PI * 0.68) * 8.6;
    for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
      const u = (x - CX) / hw;
      const b = BAYER[y & 3][x & 3] / 16;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      const woodRing = (snoise(u * 3.0, v * 12.0) - 0.5) * 0.14;
      let col;
      if (v < 0.24) {
        // Painted silver chainmail collar with tiny interlocked link rings
        const ring = Math.sin((x + ((y & 3) < 2 ? 2 : 0)) * 1.45) * Math.sin(y * 1.45);
        const val = 0.28 + nz * 0.44 - u * 0.24 + (ring > 0.25 ? 0.16 : ring < -0.35 ? -0.18 : 0);
        col = rampPick(STEEL, val, b);
      } else if (v >= 0.44 && v <= 0.55) {
        // Painted leather belt & bright gold center buckle
        if (Math.abs(x - CX) <= 5.5) {
          const isHole = Math.abs(x - CX) <= 2 && v > 0.47 && v < 0.52;
          col = isHole ? BELT[0] : rampPick(GOLD, 0.72 - u * 0.4 - (v - 0.49) * 2.0, b);
        } else {
          col = BELT[nz > 0.72 && u < 0.1 ? 2 : nz < 0.45 ? 0 : 1];
        }
      } else if (v < 0.80) {
        // Hand-lacquered royal blue tunic skirt with subtle wood sheen & gold vertical trim
        if (Math.abs(u) < 0.14 && v > 0.55) {
          col = rampPick(GOLD, 0.48 + nz * 0.36 - u * 0.3, b);
        } else {
          let val = 0.26 + nz * 0.48 - u * 0.26 + woodRing * 0.35;
          if (u > -0.62 && u < -0.30) val += 0.18;
          if (v > 0.76) val -= 0.12;
          col = rampPick(TUNIC, val, b);
        }
      } else {
        // Natural turned birch wooden peg base with warm horizontal lathe grain
        let val = 0.34 + nz * 0.44 - u * 0.24 + woodRing;
        if (y === BASE_Y) val -= 0.28;
        col = rampPick(WOOD, val, b);
      }
      bodyBuf[y * SIZE + x] = col;
    }
  }
  // Rounded wooden foot rim
  for (let y = BASE_Y - 4; y <= BASE_Y + 5; y++) {
    for (let x = CX - 25; x <= CX + 25; x++) {
      const u = (x - CX) / 24.2, v = (y - BASE_Y) / 4.8;
      if (u * u + v * v <= 1 && v >= 0) {
        bodyBuf[y * SIZE + x] = rampPick(WOOD, 0.36 - u * 0.24 - v * 0.26, BAYER[y & 3][x & 3] / 16);
      }
    }
  }

  // Plump oversized spherical wooden kokeshi head + painted brushed-steel helmet
  const HX0 = CX, HY0 = bodyTop - 20;
  for (let y = HY0 - 27; y <= HY0 + 27; y++) {
    for (let x = HX0 - 27; x <= HX0 + 27; x++) {
      const u = (x - HX0) / 26.2, v = (y - HY0) / 25.0;
      const d2 = u * u + v * v;
      if (d2 > 1) continue;
      const nz = Math.sqrt(1 - d2);
      const b = BAYER[y & 3][x & 3] / 16;
      const helmLine = -0.08 + Math.abs(u) * 0.14;
      if (v < helmLine) {
        // Painted brushed steel helmet dome with crisp specular band & visor rim
        const lit = -0.45 * u - 0.50 * v + 0.72 * nz;
        const brush = (snoise(x * 0.28, y * 1.1) - 0.5) * 0.08;
        let val = 0.18 + lit * 0.72 + brush;
        if (v > helmLine - 0.14) val = 0.88 - Math.abs(u) * 0.25;
        if (u > -0.56 && u < -0.22 && v < -0.25 && v > -0.78) val += 0.22;
        bodyBuf[y * SIZE + x] = rampPick(STEEL, val, b);
      } else {
        // Warm turned birch wooden face with delicate grain
        const lit = -0.38 * u - 0.32 * v + 0.74 * nz;
        const wGrain = (snoise(x * 0.14, y * 0.55) - 0.5) * 0.10;
        let val = 0.26 + lit * 0.68 + wGrain;
        if (v < helmLine + 0.06) val -= 0.22; // crisp shadow cast under visor rim
        bodyBuf[y * SIZE + x] = rampPick(WOOD, val, b);
      }
    }
  }
  // Helmet noseguard & gleaming brass rivets
  for (let dy = -3; dy <= 3; dy++) {
    bodyBuf[(HY0 + dy) * SIZE + HX0] = STEEL[7];
    bodyBuf[(HY0 + dy) * SIZE + HX0 - 1] = STEEL[6];
    bodyBuf[(HY0 + dy) * SIZE + HX0 + 1] = STEEL[4];
  }
  for (const rx of [HX0 - 16, HX0 + 16]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 3.5) bodyBuf[(HY0 - 5 + dy) * SIZE + (rx + dx)] = GOLD[dy < 0 ? 4 : 2];
      }
    }
  }
  // Rosy kokeshi cheeks, glossy dot eyes, & gentle happy smile
  for (const sx of [-12.5, 12.5]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if ((dx / 4.8) ** 2 + (dy / 2.8) ** 2 <= 1) {
          bodyBuf[Math.round(HY0 + 9.5 + dy) * SIZE + Math.round(HX0 + sx + dx)] = CHEEK;
        }
      }
    }
  }
  for (const sx of [-8.2, 8.2]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if ((dx / 2.6) ** 2 + (dy / 3.0) ** 2 <= 1) {
          bodyBuf[Math.round(HY0 + 5.6 + dy) * SIZE + Math.round(HX0 + sx + dx)] = (dx === -1 && dy === -1) ? STEEL[7] : EYE;
        }
      }
    }
  }
  for (let dx = -3; dx <= 3; dx++) {
    const sy = Math.round(HY0 + 13.5 - (dx * dx) * 0.14);
    bodyBuf[sy * SIZE + (HX0 + dx)] = EYE;
  }
  const pBody = packLayer(bodyBuf);

  // Pre-bake cute red heater shield with bright gold cross & border
  const shieldBuf = new Uint32Array(SIZE * SIZE);
  const SH_X = CX - 27, SH_Y = bodyTop + 28;
  for (let dy = -14; dy <= 16; dy++) {
    const v = (dy + 14) / 30;
    const hw = v < 0.45 ? 14.0 : 14.0 * Math.max(0, 1 - Math.pow((v - 0.45) / 0.58, 1.55));
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const b = BAYER[(SH_Y + dy) & 3][(SH_X + dx) & 3] / 16;
      const isEdge = Math.abs(dx) >= hw - 2.3 || dy <= -12;
      const isCross = Math.abs(dx) <= 2.1 || Math.abs(dy + 1) <= 2.1;
      if (isEdge) {
        shieldBuf[(SH_Y + dy) * SIZE + (SH_X + dx)] = rampPick(GOLD, 0.58 - dx * 0.025 - dy * 0.015, b);
      } else if (isCross) {
        shieldBuf[(SH_Y + dy) * SIZE + (SH_X + dx)] = rampPick(GOLD, 0.78 - dx * 0.02 - dy * 0.01, b);
      } else {
        const val = 0.52 - dx * 0.028 - dy * 0.022;
        shieldBuf[(SH_Y + dy) * SIZE + (SH_X + dx)] = rampPick(RED, val, b);
      }
    }
  }
  const pShield = packLayer(shieldBuf);

  function drawCapsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SIZE - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SIZE - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          workBuf[y * SIZE + x] = fn(t, side, x, y);
        }
      }
    }
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < SIZE - 4 && yi >= 4 && yi < SIZE - 4) workBuf[yi * SIZE + xi] = col;
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        if (outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE]) {
          workBuf[i] = y > 122 ? INK_D : y < 44 ? INK_L : INK_M;
        }
      }
    }
  }

  return function(frame = 0) {
    workBuf.fill(0);
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const hop = Math.max(0, Math.sin(ph));
    const lift = Math.round(hop * 9.5);
    const crouch = (t >= 31 || t <= 3) ? 2 : 0;
    const dy = -lift + crouch;
    const swing = -1.15 + Math.sin(ph - 0.5) * 0.95;
    const plumeBob = Math.sin(ph - 0.9) * 4.6;

    // 1. Turned wooden body + painted steel helm + kokeshi face
    blitPacked(pBody, 0, dy);

    // 2. Waving red horsehair crest plume mounted in gold bracket on helmet top
    const px0 = HX0, py0 = HY0 + dy - 24;
    drawCapsule(px0 - 4, py0, px0 + 4, py0, 4.0, (_tt, s, x, y) => rampPick(GOLD, 0.72 - s * 0.35, BAYER[y & 3][x & 3] / 16));
    drawCapsule(px0, py0 - 2, px0 - 11 - plumeBob, py0 - 10 + Math.abs(plumeBob) * 0.6, 6.2, (tt, side, x, y) => {
      const feather = Math.sin(tt * 14.0 + side * 4.0) * 0.08;
      return rampPick(RED, 0.56 - side * 0.36 - tt * 0.14 + feather, BAYER[y & 3][x & 3] / 16);
    });
    drawCapsule(px0 - 9 - plumeBob, py0 - 8, px0 - 21 - plumeBob, py0 - 1, 4.5, (tt, side, x, y) => {
      return rampPick(RED, 0.44 - side * 0.30 - tt * 0.22, BAYER[y & 3][x & 3] / 16);
    });

    // 3. Energetic wooden broadsword swinging on the right
    const shX = CX + 22, shY = bodyTop + 23 + dy;
    const cs = Math.cos(swing), sn = Math.sin(swing);
    // Wooden grip
    drawCapsule(shX, shY, shX + cs * 9, shY + sn * 9, 4.2, (_tt, s) => s < 0 ? BLADE[2] : BLADE[0]);
    // Wide beveled wooden sword blade
    drawCapsule(shX + cs * 10, shY + sn * 10, shX + cs * 33, shY + sn * 33, 5.2, (tt, side, x, y) => {
      const ridge = Math.abs(side) < 0.20 ? 0.18 : 0;
      return rampPick(BLADE, 0.52 - side * 0.38 + ridge - tt * 0.05, BAYER[y & 3][x & 3] / 16);
    });
    // Crossguard
    const gx = -sn * 9.5, gy = cs * 9.5;
    drawCapsule(shX + cs * 9.5 - gx, shY + sn * 9.5 - gy, shX + cs * 9.5 + gx, shY + sn * 9.5 + gy, 3.2, (_tt, s) => s < 0 ? GOLD[4] : GOLD[1]);

    // Clean swing swoosh trail arc (stays safely right of head!)
    if (t >= 8 && t <= 22) {
      const sa0 = Math.max(-1.05, swing - 0.68);
      const sa1 = Math.min(0.65, swing - 0.08);
      for (let i = 0; i <= 26; i++) {
        const a = sa0 + (sa1 - sa0) * (i / 26);
        const rx = shX + Math.cos(a) * 38;
        const ry = shY + Math.sin(a) * 38;
        if (rx > HX0 + 26) {
          const col = i > 13 ? SWOOSH[1] : SWOOSH[0];
          pset(rx, ry, col);
          pset(rx + 1, ry, col);
        }
      }
    }

    // 4. Heater shield held proudly on left side
    blitPacked(pShield, 0, dy - (hop > 0.4 ? 2 : 0));

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return wooden_peg_doll_knight_hi;
},
function(){
const stained_glass_butterfly_hi = (() => {
  // ステンドグラスの青い蝶オーナメント　12fps・48コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const LEAD_D = hx("#12151f");
  const LEAD_M = hx("#1d2233");
  const LEAD_HI = hx("#3d465e");
  const BODY = [hx("#1d2230"), hx("#363e52"), hx("#58637d"), hx("#8c9bb8"), hx("#cdd8ed")];
  const BRASS = [hx("#634712"), hx("#a67c24"), hx("#e3bd56"), hx("#fff0a6")];

  // Translucent cathedral stained-glass ramps
  const GLASS_COBALT = [hx("#0d2563"), hx("#163d8c"), hx("#2059ba"), hx("#3278de"), hx("#5c9ef5"), hx("#9cd0ff"), hx("#e6f8ff")];
  const GLASS_CYAN = [hx("#0e497a"), hx("#176aa6"), hx("#2492d1"), hx("#3dbaf0"), hx("#70dcff"), hx("#b0f2ff"), hx("#f0fcff")];
  const GLASS_VIOLET = [hx("#282173"), hx("#3f35a1"), hx("#5c52d1"), hx("#837cf0"), hx("#b5b0ff"), hx("#e6e4ff")];
  const SPARKS = [hx("#ff9ee3"), hx("#ffe77a"), hx("#8fffc8"), hx("#8ae4ff"), hx("#cdb3ff"), hx("#ffffff")];
  const SPARK_OUT = hx("#2475c9");

  const CX = 82, CY = 78;

  function drawLeadLine(x0, y0, x1, y1, r, col) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const ri = Math.ceil(r);
    const r2 = r * r + 0.25;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const px = Math.round(x0 + (x1 - x0) * u);
      const py = Math.round(y0 + (y1 - y0) * u);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) {
            const tx = px + dx, ty = py + dy;
            if (tx >= 4 && tx < SIZE - 4 && ty >= 4 && ty < SIZE - 4) workBuf[ty * SIZE + tx] = col;
          }
        }
      }
    }
  }

  function drawDisc(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(SIZE - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(SIZE - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const col = fn(u, v, x, y);
          if (col) workBuf[y * SIZE + x] = col;
        }
      }
    }
  }

  function drawWing(side, fold, glintPos) {
    // Upper arched stained-glass forewing with cathedral glass ripples & bold raised lead cames
    const fRX = 33.0 - fold * 5.6;
    const fRY = 25.5;
    for (let dy = -38; dy <= 24; dy++) {
      for (let dx = 4; dx <= 64; dx++) {
        const x = CX + side * dx;
        const y = CY + dy;
        if (x < 6 || x >= SIZE - 6 || y < 6 || y >= SIZE - 6) continue;
        const nx = (dx - 29.5) / fRX;
        const ny = (dy + 9.0 - (dx - 23) * -0.24 + fold * 3.4) / fRY;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;

        const diag1 = dx * 0.55 + dy;
        const diag2 = dx - dy * 1.25;
        const edgeDist = 1.0 - d2;
        const c1 = Math.abs(diag1 - 10.5);
        const c2 = Math.abs(diag1 - 26.0);
        const c3 = Math.abs(diag2 - 33.0);
        const onLead = edgeDist < 0.14 || c1 < 1.65 || c2 < 1.65 || c3 < 1.65;
        if (onLead) {
          // Raised solder bevel highlight along upper edge of lead cames
          workBuf[y * SIZE + x] = (ny < -0.5 || c1 < 0.65 && diag1 < 10.5) ? LEAD_HI : LEAD_M;
          continue;
        }
        // Rippled cathedral stained-glass texture + sweeping luminous sunlight band
        const b = BAYER[y & 3][x & 3] / 16;
        const ripple = (snoise(dx * 0.24, dy * 0.24) - 0.5) * 0.22 + (snoise(dx * 0.6, dy * 0.6) - 0.5) * 0.08;
        const sDist = Math.abs((dx * 0.72 - dy * 0.48) - glintPos);
        const sheen = sDist < 6.8 ? (1 - sDist / 6.8) * 0.58 : 0;
        // Subtle darker solder meniscus shadow hugging lead cames
        const nearLead = Math.min(c1, c2, c3, edgeDist * 16.0);
        const meniscus = nearLead < 3.5 ? -0.18 * (1 - nearLead / 3.5) : 0;

        let ramp = GLASS_COBALT;
        if (dx > 41 && dy >= -9) ramp = GLASS_VIOLET;
        else if (diag1 < 10.5 || (diag1 < 26.0 && dx < 28)) ramp = GLASS_CYAN;
        const val = 0.52 + ripple + sheen + meniscus - (edgeDist < 0.24 ? 0.12 : 0);
        workBuf[y * SIZE + x] = rampPick(ramp, val, b);
      }
    }

    // Lower rounded scalloped hindwing
    const hRX = 22.5 - fold * 3.8;
    const hRY = 21.5;
    for (let dy = 6; dy <= 52; dy++) {
      for (let dx = 4; dx <= 48; dx++) {
        const x = CX + side * dx;
        const y = CY + dy;
        if (x < 6 || x >= SIZE - 6 || y < 6 || y >= SIZE - 6) continue;
        const nx = (dx - 22.0) / hRX;
        const ny = (dy - 27.5 - fold * 2.6) / hRY;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;

        const edgeDist = 1.0 - d2;
        const c1 = Math.abs(dx - 22.0);
        const c2 = Math.abs(dy - 27.5);
        if (edgeDist < 0.15 || c1 < 1.5 || c2 < 1.5) {
          workBuf[y * SIZE + x] = (ny < -0.5) ? LEAD_HI : LEAD_M;
          continue;
        }
        const b = BAYER[y & 3][x & 3] / 16;
        const ripple = (snoise(dx * 0.28, dy * 0.28) - 0.5) * 0.22;
        const sDist = Math.abs((dx * 0.8 + dy * 0.3) - glintPos * 0.9);
        const sheen = sDist < 6.0 ? (1 - sDist / 6.0) * 0.52 : 0;
        const nearLead = Math.min(c1, c2, edgeDist * 14.0);
        const meniscus = nearLead < 3.2 ? -0.18 * (1 - nearLead / 3.2) : 0;
        let ramp = GLASS_COBALT;
        if (dx < 22 && dy < 27.5) ramp = GLASS_CYAN;
        else if (dx < 22 && dy >= 27.5) ramp = GLASS_CYAN;
        else if (dx >= 22 && dy >= 27.5) ramp = GLASS_VIOLET;
        workBuf[y * SIZE + x] = rampPick(ramp, 0.54 + ripple + sheen + meniscus, b);
      }
    }
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < SIZE - 4 && yi >= 4 && yi < SIZE - 4) workBuf[yi * SIZE + xi] = col;
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        const nc = outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE];
        if (!nc) continue;
        let isSpark = false;
        for (let k = 0; k < SPARKS.length; k++) if (nc === SPARKS[k]) { isSpark = true; break; }
        workBuf[i] = isSpark ? SPARK_OUT : LEAD_D;
      }
    }
  }

  return function(frame = 0) {
    workBuf.fill(0);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const flap = Math.sin(ph) * 0.5 + 0.5;
    const glintPos = 6 + (t / 48) * 62;

    // 1. Delicate brass hanging ring & ornament wire at top
    drawDisc(CX, 27, 6.8, 6.8, (u, v) => {
      const d = Math.hypot(u, v);
      if (d < 0.48) return 0;
      return BRASS[v < -0.2 ? 3 : u < 0 ? 2 : 0];
    });
    drawLeadLine(CX, 32, CX, 53, 1.3, BRASS[2]);
    drawLeadLine(CX - 1, 33, CX - 1, 52, 0.5, BRASS[3]);

    // 2. Symmetrical leaded stained-glass butterfly wings
    drawWing(-1, flap * 0.72, glintPos);
    drawWing(1, flap * 0.72, glintPos);

    // 3. Curled dark-iron filigree antennae tipped with brass beads
    drawLeadLine(CX - 2, 53, CX - 12, 39, 1.1, LEAD_M);
    drawLeadLine(CX - 12, 39, CX - 17, 35, 1.0, LEAD_M);
    drawLeadLine(CX + 2, 53, CX + 12, 39, 1.1, LEAD_M);
    drawLeadLine(CX + 12, 39, CX + 17, 35, 1.0, LEAD_M);
    drawDisc(CX - 18, 36, 2.9, 2.9, (_u, v) => v < 0 ? BRASS[3] : BRASS[1]);
    drawDisc(CX + 18, 36, 2.9, 2.9, (_u, v) => v < 0 ? BRASS[3] : BRASS[1]);

    // 4. Segmented leaded bronze-iron body with solder joint collars
    drawDisc(CX, 57, 6.4, 6.4, (u, v, x, y) => rampPick(BODY, 0.45 - u * 0.35 - v * 0.25, BAYER[y & 3][x & 3] / 16));
    drawDisc(CX, 73, 7.2, 12.0, (u, v, x, y) => rampPick(BODY, 0.42 - u * 0.38 - v * 0.15, BAYER[y & 3][x & 3] / 16));
    drawDisc(CX, 99, 5.2, 14.5, (u, v, x, y) => rampPick(BODY, 0.44 - u * 0.38 - v * 0.12, BAYER[y & 3][x & 3] / 16));
    for (const sy of [67, 76, 86, 95, 105]) {
      drawLeadLine(CX - 4, sy, CX + 4, sy, 1.0, LEAD_D);
    }

    // 5. Iridescent prism light motes drifting down off fluttering stained glass
    for (let i = 0; i < 6; i++) {
      const mp = (t / 48 + i * 0.17) % 1;
      if (mp > 0.90) continue;
      const side = (i % 2 === 0) ? -1 : 1;
      const sx = CX + side * (25 + (i % 3) * 14 + Math.sin(mp * Math.PI * 2 + i) * 7);
      const sy = 92 + mp * 44;
      const col = SPARKS[(i + Math.floor(t / 12)) % 5];
      pset(sx, sy, col);
      pset(sx + 1, sy, col);
      if (mp > 0.22 && mp < 0.65) {
        pset(sx - 2, sy, col); pset(sx + 2, sy, col);
        pset(sx, sy - 2, col); pset(sx, sy + 2, col);
        pset(sx, sy, SPARKS[5]);
      }
    }

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return stained_glass_butterfly_hi;
},
function(){
const leather_cricket_ball_hi = (() => {
  // 白い縫い目の深紅クリケット球　12fps・36コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Rich 10-stop glossy lacquered crimson leather ramp
  const RED = [
    hx("#2b050d"), hx("#420814"), hx("#5c0d1c"), hx("#7a1224"), hx("#99192b"),
    hx("#b82436"), hx("#d43642"), hx("#e85358"), hx("#f7807c"), hx("#ffb5ab")
  ];
  const SPEC = hx("#fff2f0");
  const INK_D = hx("#24060d");
  const INK_M = hx("#400d18");
  const SEAM_DARK = hx("#33060f");
  const SEAM_LINE = hx("#e8ddd0");
  const STITCH = hx("#fffef7");
  const STITCH_MID = hx("#ded1bf");
  const STITCH_SH = hx("#b8a790");
  const MOTION = hx("#ffd1cc");

  // Pre-compute unit-sphere local pixel grid (radius 57px -> diameter 114px + 15px bounce = 129px, ~79% occ!)
  const R = 57.0;
  const RI = Math.ceil(R);
  const sphereData = [];
  const TILT = 0.45;
  const COST = Math.cos(TILT), SINT = Math.sin(TILT);
  for (let dy = -RI; dy <= RI; dy++) {
    for (let dx = -RI; dx <= RI; dx++) {
      const u = dx / R, v = dy / R;
      const r2 = u * u + v * v;
      if (r2 > 1.0) continue;
      const nz = Math.sqrt(1 - r2);
      // Pre-apply tilt around Z
      const tx = u * COST - v * SINT;
      const ty = u * SINT + v * COST;
      // Pre-compute lighting scalars anchored to upper-left studio key light
      const diff = -0.45 * u - 0.50 * v + 0.74 * nz;
      const rim = Math.max(0, 1 - nz);
      const specSpot = Math.hypot(u + 0.36, v + 0.38);
      const bounce = r2 > 0.72 && u + v > 0.4 ? (r2 - 0.72) * 0.65 : 0;
      sphereData.push(dx, dy, tx, ty, nz, diff, rim, specSpot, bounce);
    }
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        if (outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE]) {
          workBuf[i] = y > 92 ? INK_D : INK_M;
        }
      }
    }
  }

  return function(frame = 0) {
    workBuf.fill(0);
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const hop = Math.abs(Math.sin(ph));
    const cx = 82;
    const cy = Math.round(88 - hop * 14.5);

    const spin = ph * 2;
    const cosS = Math.cos(spin), sinS = Math.sin(spin);

    for (let i = 0; i < sphereData.length; i += 9) {
      const dx = sphereData[i], dy = sphereData[i + 1];
      const tx = sphereData[i + 2], ty = sphereData[i + 3], tz = sphereData[i + 4];
      const diff = sphereData[i + 5], rim = sphereData[i + 6];
      const specSpot = sphereData[i + 7], bounce = sphereData[i + 8];
      const px = cx + dx, py = cy + dy;

      // Rotate normal into spinning local leather coordinate frame
      const rx = tx * cosS + tz * sinS;
      const ry = ty;
      const rz = -tx * sinS + tz * cosS;

      const dSeam = Math.abs(rx);
      const b = BAYER[py & 3][px & 3] / 16;

      let col;
      if (dSeam < 0.026) {
        // Recessed dark leather equator seam groove
        col = SEAM_DARK;
      } else if (dSeam < 0.145) {
        // Raised double parallel rows of plump cream-white leather stitches
        const lon = Math.atan2(ry, rz);
        const stitchWave = Math.sin(lon * 28.0);
        const outerRow = Math.abs(dSeam - 0.092) < 0.026;
        const innerRow = Math.abs(dSeam - 0.050) < 0.015;
        if (outerRow && stitchWave > -0.18) {
          // 3D shaded cotton twine stitch highlight vs pinhole shadow
          col = (stitchWave > 0.65 && diff > 0.12) ? STITCH : diff > 0.08 ? STITCH_MID : STITCH_SH;
        } else if (outerRow && stitchWave < -0.45) {
          col = SEAM_DARK; // crisp needle pinhole indentation
        } else if (innerRow) {
          col = diff > 0.2 ? SEAM_LINE : STITCH_SH;
        } else {
          // Stitched crimson leather collar strip
          const val = clamp(0.28 + diff * 0.62 + bounce, 0, 1);
          col = RED[clamp(Math.floor(val * 9), 0, 9)];
        }
      } else {
        // Glossy deep-crimson leather with fine pebble grain rotating cleanly WITH the ball!
        const gx = Math.floor(rx * 22 + 100);
        const gy = Math.floor(ry * 22 + Math.atan2(rx, rz) * 8 + 100);
        const pebble = (hash2(gx, gy) - 0.5) * 0.09;
        if (specSpot < 0.14) {
          col = SPEC;
        } else if (specSpot < 0.23) {
          col = RED[9];
        } else {
          let val = 0.24 + diff * 0.68 + pebble + bounce;
          if (rim > 0.72) val -= (rim - 0.72) * 0.45;
          const ri = clamp(Math.floor(val * 9 + (b - 0.5) * 0.42), 0, 9);
          col = RED[ri];
        }
      }
      workBuf[py * SIZE + px] = col;
    }

    // Subtle crisp bounce arc ticks beneath ball when airborne
    if (hop > 0.42) {
      for (let dx = -22; dx <= 22; dx += 4) {
        if (Math.abs(dx) <= 5) continue;
        const y = Math.round(145 - Math.abs(dx) * 0.14);
        workBuf[y * SIZE + (cx + dx)] = MOTION;
        workBuf[y * SIZE + (cx + dx + 1)] = MOTION;
      }
    }

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return leather_cricket_ball_hi;
},
function(){
const brass_pocket_trumpet_hi = (() => {
  // ころんと可愛いミニトランペット　12fps・36コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function rampPick(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.42), 0, r.length - 1)];
  }

  const INK_D = hx("#291608");
  const INK_M = hx("#472810");
  const NOTE_INK = hx("#221e38");
  // Polished golden lacquered brass ramp (10 stops)
  const BRASS = [
    hx("#3b2106"), hx("#59340a"), hx("#7d4d12"), hx("#a66b1b"), hx("#cc8c27"),
    hx("#e8ad38"), hx("#f7cb52"), hx("#ffe278"), hx("#fff0a8"), hx("#fff9d4")
  ];
  const BELL_IN = [hx("#1f1004"), hx("#381f08"), hx("#573310"), hx("#7a4b19"), hx("#a66c28")];
  const PEARL = [hx("#aebfd4"), hx("#d2deed"), hx("#eef5fc"), hx("#ffffff")];
  const SILVER = [hx("#59677d"), hx("#8696ad"), hx("#b8c7db"), hx("#e3edf7"), hx("#ffffff")];
  const NOTES = [hx("#ff75a6"), hx("#54d4ff"), hx("#ffde5c")];
  const WHITE = hx("#ffffff");

  function drawCapsule(buf, x0, y0, x1, y1, r, fn) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(SIZE - 5, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(SIZE - 5, Math.ceil(Math.max(y0, y1) + r + 1));
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(l2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(x - qx, y - qy);
        if (d <= r) {
          const side = ((x - qx) * -dy + (y - qy) * dx) / (len * Math.max(0.4, r));
          const col = fn(t, side, x, y);
          if (col) buf[y * SIZE + x] = col;
        }
      }
    }
  }

  function drawDisc(buf, cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(SIZE - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(SIZE - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const col = fn(u, v, x, y);
          if (col) buf[y * SIZE + x] = col;
        }
      }
    }
  }

  // Record static brass horn pixels so sweeping glint moves effortlessly across bell & tubing!
  const brassBody = new Uint32Array(SIZE * SIZE);
  const brassVal = new Float32Array(SIZE * SIZE);
  const brassKind = new Uint8Array(SIZE * SIZE); // 0=empty, 1=brass, 2=direct color

  function setBrass(x, y, val) {
    if (x < 4 || x >= SIZE - 4 || y < 4 || y >= SIZE - 4) return;
    const i = y * SIZE + x;
    brassKind[i] = 1;
    brassVal[i] = clamp(val, 0, 1);
  }
  function setFixed(x, y, col) {
    if (x < 4 || x >= SIZE - 4 || y < 4 || y >= SIZE - 4) return;
    const i = y * SIZE + x;
    brassKind[i] = 2;
    brassBody[i] = col;
  }

  function bakePipeLoop(cx, cy, rx, ry, r) {
    const steps = 160;
    for (let s = 0; s <= steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      const rr = Math.ceil(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const v = dy / r;
            setBrass(Math.round(px + dx), Math.round(py + dy), 0.50 - v * 0.44 + (v > -0.68 && v < -0.28 ? 0.24 : 0));
          }
        }
      }
    }
  }

  // 1. Compact coiled double lower pocket-trumpet tubing loops
  bakePipeLoop(72, 102, 31.0, 21.5, 6.8);
  bakePipeLoop(78, 88, 27.5, 14.2, 6.2);

  // 2. Left leadpipe & tapered silver-plated mouthpiece
  drawCapsule(brassBody, 22, 78, 52, 78, 5.0, (_t, side, x, y) => {
    setBrass(x, y, 0.54 - side * 0.44 + (side < -0.3 ? 0.2 : 0));
    return 0;
  });
  drawCapsule(brassBody, 17, 78, 28, 78, 7.2, (_t, side, x, y) => {
    const val = 0.54 - side * 0.42;
    setFixed(x, y, rampPick(SILVER, val, BAYER[y & 3][x & 3] / 16));
    return 0;
  });
  drawDisc(brassBody, 17, 78, 3.6, 7.2, (_u, _v, x, y) => { setFixed(x, y, BELL_IN[0]); return 0; });

  // 3. Flared golden brass bell sweeping right & slightly upward (bell rim reaches ~141, ~82% occ)
  for (let dx = 0; dx <= 49; dx++) {
    const u = dx / 49;
    const hw = 7.0 + Math.pow(u, 2.2) * 26.2;
    const x = 80 + dx;
    const cy = 78 - u * 10.5;
    for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
      const v = dy / Math.max(1, hw);
      const val = 0.54 - v * 0.46 + (v > -0.62 && v < -0.25 ? 0.16 : 0) - (dy > hw - 3.5 ? 0.28 : 0);
      setBrass(x, Math.round(cy + dy), val);
    }
  }
  // Deep warm inner bell throat facing slightly forward-right
  drawDisc(brassBody, 129, 67.5, 10.4, 32.0, (u, v, x, y) => {
    const r = Math.hypot(u, v);
    if (r > 0.85) {
      setBrass(x, y, 0.80 - v * 0.22);
    } else {
      const val = 0.40 + u * 0.42 - Math.abs(v) * 0.12;
      setFixed(x, y, rampPick(BELL_IN, val, BAYER[y & 3][x & 3] / 16));
    }
    return 0;
  });

  // 4. Three chunky vertical piston valve casings (static barrels; animated silver stems & pearl caps!)
  for (let i = 0; i < 3; i++) {
    const vx = 58 + i * 15;
    for (let y = 69; y <= 114; y++) {
      for (let dx = -5; dx <= 5; dx++) {
        const u = dx / 5;
        let val = 0.46 - u * 0.42;
        if (dx === -2 || dx === -1) val += 0.28;
        if (y <= 71 || y >= 111) val -= 0.18;
        setBrass(vx + dx, y, val);
      }
    }
    // Turned valve bottom cap
    drawDisc(brassBody, vx, 115, 6.2, 3.2, (u, v, x, y) => {
      setBrass(x, y, 0.34 - u * 0.28 - v * 0.22);
      return 0;
    });
  }
  // Spit valve lever under coiled tubing
  drawCapsule(brassBody, 96, 107, 108, 114, 2.4, (_t, s, x, y) => { setBrass(x, y, 0.44 - s * 0.3); return 0; });

  const pHorn = [];
  for (let y = 0; y < SIZE; y++) {
    const row = y * SIZE;
    for (let x = 0; x < SIZE; x++) {
      const k = brassKind[row + x];
      if (k) pHorn.push(x, y, k, k === 1 ? brassVal[row + x] : brassBody[row + x]);
    }
  }

  function drawNote(cx, cy, col) {
    drawDisc(workBuf, cx, cy, 5.2, 3.8, () => col);
    for (let dy = 0; dy <= 16; dy++) {
      const y = Math.round(cy - dy);
      workBuf[y * SIZE + Math.round(cx + 4)] = col;
      workBuf[y * SIZE + Math.round(cx + 5)] = col;
    }
    for (let k = 0; k < 6; k++) {
      const fx = Math.round(cx + 5 + k);
      const fy = Math.round(cy - 15 + k * 1.1);
      workBuf[fy * SIZE + fx] = col;
      workBuf[(fy + 1) * SIZE + fx] = col;
      workBuf[(fy + 2) * SIZE + fx] = col;
    }
    workBuf[Math.round(cy - 1.5) * SIZE + Math.round(cx - 1.5)] = WHITE;
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        const nc = outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE];
        if (!nc) continue;
        if (nc === NOTES[0] || nc === NOTES[1] || nc === NOTES[2]) workBuf[i] = NOTE_INK;
        else workBuf[i] = y > 108 ? INK_D : INK_M;
      }
    }
  }

  return function(frame = 0) {
    workBuf.fill(0);
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const sheenX = 28 + (t / 36) * 110;

    // 1. Static horn with smooth sweeping golden metallic glint
    for (let i = 0; i < pHorn.length; i += 4) {
      const x = pHorn[i], y = pHorn[i + 1], k = pHorn[i + 2];
      if (k === 2) {
        workBuf[y * SIZE + x] = pHorn[i + 3];
      } else {
        let val = pHorn[i + 3];
        const dx = Math.abs(x - sheenX);
        if (dx < 8.5 && val > 0.36) val += (1 - dx / 8.5) * 0.32;
        workBuf[y * SIZE + x] = rampPick(BRASS, val, BAYER[y & 3][x & 3] / 16);
      }
    }

    // 2. Three animated silver piston stems & pearl-white finger buttons
    for (let i = 0; i < 3; i++) {
      const vx = 58 + i * 15;
      const pPhase = (t - i * 12 + 36) % 36;
      const press = pPhase < 10 ? Math.sin((pPhase / 10) * Math.PI) * 8.6 : 0;
      const stemTop = Math.round(54 + press);
      for (let y = stemTop; y < 69; y++) {
        workBuf[y * SIZE + vx - 2] = SILVER[1];
        workBuf[y * SIZE + vx - 1] = SILVER[3];
        workBuf[y * SIZE + vx] = SILVER[4];
        workBuf[y * SIZE + vx + 1] = SILVER[2];
      }
      drawDisc(workBuf, vx, stemTop, 6.4, 3.4, (u, v) => PEARL[clamp(Math.floor((0.68 - v * 0.45 - u * 0.18) * 3.8), 0, 3)]);
    }

    // 3. Joyful floating musical eighth notes escaping from bell mouth
    for (let k = 0; k < 2; k++) {
      const np = ((t / 36) + k * 0.5) % 1;
      if (np < 0.85) {
        const nx = 123 + np * 13;
        const ny = 56 - np * 21 + Math.sin(np * Math.PI * 2 + ph) * 3.2;
        if (nx <= 142 && ny >= 24) {
          drawNote(nx, ny, NOTES[(k + Math.floor(t / 18)) % 3]);
        }
      }
    }

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return brass_pocket_trumpet_hi;
},
function(){
const polished_tiger_eye_gem_hi = (() => {
  // 金茶の帯が走るタイガーアイ原石　12fps・48コマ
  const SIZE = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameImg = ctx.createImageData(SIZE, SIZE);
  const outBuf = new Uint32Array(frameImg.data.buffer);
  const workBuf = new Uint32Array(SIZE * SIZE);
  const outSrc = new Uint32Array(SIZE * SIZE);

  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Lush 11-stop espresso mahogany -> bronze -> amber ochre -> honey gold -> silky cream ramp
  const RAMP = [
    hx("#1f0d05"), hx("#331708"), hx("#4c230c"), hx("#693311"), hx("#874616"),
    hx("#a85e1b"), hx("#c97c21"), hx("#e39d2b"), hx("#f5bf45"), hx("#ffdc6e"), hx("#fff7c7")
  ];
  const INK_D = hx("#1c0c05");
  const INK_M = hx("#361a0c");
  const WHITE = hx("#ffffff");

  // Pre-compute organic tumbled cabochon mask, silky mineral striations, and 3D lighting scalars
  const stoneData = [];
  const CX = 82, CY = 84;
  const RX = 61.5, RY = 49.0;

  for (let y = 26; y <= 142; y++) {
    for (let x = 14; x <= 150; x++) {
      const u = (x - CX) / RX;
      const v = (y - CY) / RY;
      const ru = u * 0.96 + v * 0.16;
      const rv = -u * 0.18 + v * 0.98;
      const squash = rv > 0.35 ? 1 + (rv - 0.35) * 0.45 : 1;
      const warp = Math.sin(u * 2.2) * 0.06 - Math.cos(v * 2.5) * 0.04;
      if (ru * ru + (rv * squash) * (rv * squash) + warp > 0.98) continue;

      const r2 = Math.min(0.99, u * u * 0.92 + v * v * 0.95);
      const nz = Math.sqrt(1 - r2);
      // Silky fibrous diagonal tiger's-eye mineral strata with fine directional shimmer noise
      const fCoord = v * 9.5 + u * 2.6 + Math.sin(u * 3.8 + v * 1.4) * 0.65;
      const strata = Math.sin(fCoord * 2.4) * 0.5 + 0.5;
      const fine = Math.sin(fCoord * 10.5 + u * 4.5) * 0.14 + (snoise(u * 6.0, v * 34.0) - 0.5) * 0.16;
      const lit = -0.35 * u - 0.42 * v + 0.62 * nz;
      const rimBounce = r2 > 0.76 && u + v > 0.48 ? 0.16 : 0;
      const baseVal = lit * 0.40 + strata * 0.40 + fine + rimBounce;
      const bandAxis = u * 0.85 - v * 0.42;
      const isGloss = (Math.abs((u + 0.34) * 0.72 + (v + 0.42) * 0.68) < 0.056 && u > -0.56 && u < -0.18 && v < -0.24) ? 1 : 0;
      const isDot = Math.hypot(u + 0.48, v + 0.30) < 0.052 ? 1 : 0;
      const flag = isDot ? 2 : isGloss ? 1 : 0;
      const darkBand = strata < 0.32 ? 1 : 0;
      const b = BAYER[y & 3][x & 3] / 16;
      stoneData.push(x, y, baseVal, bandAxis, flag, darkBand, b);
    }
  }

  function pset(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && xi < SIZE - 4 && yi >= 4 && yi < SIZE - 4) workBuf[yi * SIZE + xi] = col;
  }

  function sparkle(cx, cy, r, col, core) {
    for (let d = -r; d <= r; d++) {
      pset(cx + d, cy, col);
      pset(cx, cy + d, col);
    }
    pset(cx, cy, core);
  }

  function finishOutline() {
    outSrc.set(workBuf);
    for (let y = 3; y < SIZE - 3; y++) {
      const row = y * SIZE;
      for (let x = 3; x < SIZE - 3; x++) {
        const i = row + x;
        if (outSrc[i]) continue;
        if (outSrc[i - 1] || outSrc[i + 1] || outSrc[i - SIZE] || outSrc[i + SIZE]) {
          workBuf[i] = y > 96 ? INK_D : INK_M;
        }
      }
    }
  }

  return function(frame = 0) {
    workBuf.fill(0);
    const t = ((frame | 0) % 48 + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const bandPos = Math.sin(ph) * 0.72;
    const bandPos2 = -0.75 + Math.cos(ph) * 0.45;

    for (let i = 0; i < stoneData.length; i += 7) {
      const x = stoneData[i], y = stoneData[i + 1];
      const flag = stoneData[i + 4];
      if (flag === 2) { workBuf[y * SIZE + x] = WHITE; continue; }
      if (flag === 1) { workBuf[y * SIZE + x] = RAMP[10]; continue; }

      const baseVal = stoneData[i + 2];
      const bandAxis = stoneData[i + 3];
      const darkBand = stoneData[i + 5];
      const b = stoneData[i + 6];

      const d1 = bandAxis - bandPos;
      const chat = Math.exp(-d1 * d1 * 38.0);
      const d2 = bandAxis - bandPos2;
      const sec = Math.exp(-d2 * d2 * 48.0) * 0.36;

      let val = baseVal + chat * 0.68 + sec;
      if (darkBand && chat < 0.35) val -= 0.24;

      workBuf[y * SIZE + x] = RAMP[clamp(Math.floor(val * 10.2 + (b - 0.5) * 0.42), 0, 10)];
    }

    // Crisp luminous glints blinking as the golden cat's-eye band glides over crown
    if (bandPos > -0.25 && bandPos < 0.25) {
      sparkle(57 + bandPos * 22, 57, 4, RAMP[10], WHITE);
    }
    if (bandPos > 0.35) {
      sparkle(110, 68, 3, RAMP[9], WHITE);
    }
    if (bandPos < -0.35) {
      sparkle(41, 95, 3, RAMP[9], WHITE);
    }

    finishOutline();
    outBuf.set(workBuf);
    ctx.putImageData(frameImg, 0, 0);
    return canvas;
  };
})();
return polished_tiger_eye_gem_hi;
},
function(){
const woven_straw_whisk_broom_hi = (() => {
  // 卓上わらほうき（赤い組紐巻き） 12fps・32コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const STRAW = [
    hex("#3e230c"), hex("#5c3513"), hex("#7d4d1b"), hex("#a16824"),
    hex("#c4862f"), hex("#dca340"), hex("#edbe58"), hex("#f7d678"),
    hex("#ffea9e"), hex("#fff6cc")
  ];
  const RED = [
    hex("#360711"), hex("#590e1c"), hex("#7d1727"), hex("#a62131"),
    hex("#cc323c"), hex("#e64d4e"), hex("#f57367"), hex("#ff9e8e"),
    hex("#ffc9bd")
  ];
  const GOLD = [
    hex("#59320e"), hex("#8c5518"), hex("#bd7c24"), hex("#e6ad3a"),
    hex("#fad564"), hex("#fff2a8")
  ];
  const SPARK = [hex("#c9821e"), hex("#f2be38"), hex("#ffe575"), hex("#fffbe0")];
  const OUT_STRAW_D = hex("#26140c");
  const OUT_STRAW_L = hex("#593218");
  const OUT_RED_D = hex("#2b0610");
  const OUT_RED_L = hex("#591020");
  const OUT_SPARK = hex("#6b3e0d");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pickRamp(ramp, val, dither) {
    const idx = clamp(Math.floor(val * (ramp.length - 1) + (dither - 0.5) * 0.45), 0, ramp.length - 1);
    return ramp[idx];
  }

  // Pre-bake local broom color + material tag LUT so each frame only transforms & stamps swiftly
  const lMinX = -56, lMaxX = 56, lMinY = -18, lMaxY = 112;
  const lutW = lMaxX - lMinX + 1;
  const lutH = lMaxY - lMinY + 1;
  const lutCol = new Uint32Array(lutW * lutH);
  const lutMat = new Uint8Array(lutW * lutH); // 1=straw, 2=red, 3=gold, 4=spark

  // Pre-bake hanging crimson cord loop & braided handle + woven straw whisk fan in local coords
  const fanLen = 104;
  for (let ly = lMinY; ly <= lMaxY; ly++) {
    for (let lx = lMinX; lx <= lMaxX; lx++) {
      const li = (ly - lMinY) * lutW + (lx - lMinX);
      const dit = bayer[Math.abs(ly) & 3][Math.abs(lx) & 3] / 16;

      // Top hanging braided red cord loop (above ly = 0)
      if (ly < 2) {
        const ldx = lx / 9.2;
        const ldy = (ly + 7.5) / 7.8;
        const lr = Math.hypot(ldx, ldy);
        if (lr >= 0.60 && lr <= 1.04) {
          const twist = Math.sin(Math.atan2(ldy, ldx) * 14 + lr * 5);
          const shade = clamp(0.55 - ldx * 0.25 - ldy * 0.28 + twist * 0.14 - Math.abs(lr - 0.80) * 1.4, 0, 1);
          lutCol[li] = pickRamp(RED, shade, dit);
          lutMat[li] = 2;
          continue;
        }
      }

      if (ly < 0 || ly > fanLen) continue;

      // Width profile: rounded grip handle (0..40) transitioning smoothly into flared fan (40..104)
      let hw;
      if (ly < 20) {
        hw = 9.8 + Math.sin((ly / 20) * Math.PI) * 1.8;
      } else if (ly < 40) {
        const g = (ly - 20) / 20;
        hw = 9.8 + g * g * 3.4;
      } else {
        const f = (ly - 40) / 64;
        hw = 13.2 + Math.pow(f, 0.89) * 35.5;
      }

      // Natural scalloped layered bristle tips along bottom
      let tipCut = 102.0;
      if (ly > 90) {
        const u0 = lx / Math.max(1, hw);
        const arch = (1 - u0 * u0) * 3.4;
        const bundleTufts = Math.sin(u0 * 32) * 1.9 + Math.cos(u0 * 67 + 1.1) * 1.1 + Math.sin(u0 * 119) * 0.6;
        tipCut = 97.6 + arch + bundleTufts;
      }
      if (Math.abs(lx) > hw || ly > tipCut) continue;

      const u = lx / Math.max(1, hw);
      const fine = smoothNoise(lx * 0.35 + 11, ly * 0.24 - 4);
      const micro = hash2(lx + 100, ly + 100);

      if (ly < 6.4) {
        // Cut golden straw stalks protruding neatly atop binding
        const stalk = Math.sin(lx * 1.85 + Math.sin(ly * 0.4) * 0.3);
        const cutRing = Math.abs(ly - 1.2) < 1.3;
        let val = 0.56 - u * 0.26 + stalk * 0.16 + (fine - 0.5) * 0.12;
        if (cutRing) val += 0.14;
        if (ly > 5.0) val -= 0.24;
        lutCol[li] = pickRamp(STRAW, val, dit);
        lutMat[li] = 1;
      } else if (ly < 40.5) {
        // Crimson diamond-plaited cord handle binding
        const cordRow = (ly - 6.4) / 5.1;
        const rowFrac = cordRow - Math.floor(cordRow);
        const rowBump = Math.sin(rowFrac * Math.PI);
        const diagA = Math.abs((((lx + ly * 1.18 + 80) % 9.6) + 9.6) % 9.6 - 4.8);
        const diagB = Math.abs((((lx - ly * 1.18 + 80) % 9.6) + 9.6) % 9.6 - 4.8);
        const onStrandA = diagA < 1.9;
        const onStrandB = diagB < 1.9;
        const isWeave = onStrandA || onStrandB;
        const weaveCrease = (!onStrandA && diagA < 2.55) || (!onStrandB && diagB < 2.55);

        if (ly > 32.2 && ly < 36.6 && Math.abs(lx) < hw * 0.92) {
          // Decorative golden braided cinch ring near waist
          const ringRidge = Math.sin(((ly - 32.2) / 4.4) * Math.PI);
          const plait = Math.sin(lx * 1.35 + (ly > 34.4 ? 1.4 : 0));
          const val = 0.45 - u * 0.38 + ringRidge * 0.22 + plait * 0.14;
          lutCol[li] = pickRamp(GOLD, val, dit);
          lutMat[li] = 3;
        } else if (ly > 24.0 && ly < 31.4 && !isWeave && Math.abs(u) < 0.72) {
          // Golden straw fibers peeking through open criss-cross diamond lattice
          const stalk = Math.sin(lx * 2.1);
          const val = 0.34 - u * 0.24 + stalk * 0.14 + (micro - 0.5) * 0.08;
          lutCol[li] = pickRamp(STRAW, val, dit);
          lutMat[li] = 1;
        } else {
          // Rounded cylindrical braided crimson silk cord shading
          const cyl = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
          let val = 0.34 + cyl * 0.28 - u * 0.28 + (rowBump - 0.45) * 0.22;
          if (isWeave) val += 0.10;
          if (onStrandA && onStrandB) val += 0.08;
          if (weaveCrease && !isWeave) val -= 0.18;
          if (ly > 36.6 && ly < 38.0) val -= 0.22;
          if (ly > 39.2) val -= 0.25;
          val += (micro - 0.5) * 0.05;
          lutCol[li] = pickRamp(RED, val, dit);
          lutMat[li] = 2;
        }
      } else {
        // Flaring woven golden straw whisk fan with two arched crimson stitched bands
        const f = (ly - 40.5) / 63.5;
        const curve1 = 56.5 + u * u * 4.4;
        const curve2 = 73.2 + u * u * 6.0;
        const d1 = Math.abs(ly - curve1);
        const d2 = Math.abs(ly - curve2);

        const stitchSeg1 = Math.cos(u * 23.0);
        const stitchSeg2 = Math.cos(u * 30.0 + 0.65);
        const onStitch1 = d1 < 2.55 && stitchSeg1 > -0.32;
        const onStitch2 = d2 < 2.45 && stitchSeg2 > -0.28;
        const cordBridge1 = d1 < 1.1 && !onStitch1;
        const cordBridge2 = d2 < 1.0 && !onStitch2;

        if (onStitch1 || onStitch2) {
          const dd = onStitch1 ? d1 / 2.55 : d2 / 2.45;
          const seg = onStitch1 ? stitchSeg1 : stitchSeg2;
          const bump = Math.sqrt(Math.max(0, 1 - dd * dd));
          const val = 0.46 - u * 0.28 + bump * 0.24 + (seg - 0.2) * 0.14 + (micro - 0.5) * 0.04;
          lutCol[li] = pickRamp(RED, val, dit);
          lutMat[li] = 2;
        } else if (cordBridge1 || cordBridge2) {
          // Recessed crimson tie running between over-stitches
          lutCol[li] = pickRamp(RED, 0.20 - u * 0.14, dit);
          lutMat[li] = 2;
        } else {
          // Natural individual golden straw stalks fanning smoothly outward
          const stalkFreq = 19.5;
          const sCoord = u * stalkFreq;
          const bundleIdx = Math.floor((sCoord + 40) * 0.5);
          const bundleTint = (hash2(bundleIdx, 17) - 0.5) * 0.14;
          const rib = Math.sin(sCoord * Math.PI);
          const fiber = Math.sin(sCoord * Math.PI * 2.7 + ly * 0.09);
          const groove = Math.abs(Math.sin(sCoord * Math.PI * 0.5));
          const edgeAO = Math.min(1, d1 / 5.2, d2 / 5.0);
          const neckAO = f < 0.08 ? 0.68 + f * 4.0 : 1.0;
          const tipAO = ly > tipCut - 6.0 ? clamp((tipCut - ly) / 6.0, 0.25, 1) : 1.0;

          let val = 0.55 - u * 0.26 + (1 - f) * 0.14 + rib * 0.16 + fiber * 0.06 + bundleTint;
          // Darker separation between main stitched tufts
          if (groove < 0.13 && f > 0.10) val -= 0.24;
          // Crisp warm sunlit stalk sheen on left-center curve
          if (u < 0.1 && rib > 0.65 && f > 0.12 && f < 0.85) val += 0.11;
          // Tiny warm straw speckle
          if (micro > 0.90) val -= 0.09;
          // Ambient occlusion below binding seams & near tips
          if (edgeAO < 1.0) val -= (1 - edgeAO) * 0.24;
          if (neckAO < 1.0) val -= (1 - neckAO) * 0.22;
          if (tipAO < 1.0 && rib < 0.2) val -= (1 - tipAO) * 0.22;

          lutCol[li] = pickRamp(STRAW, val, dit);
          lutMat[li] = 1;
        }
      }
    }
  }

  const matBuf = new Uint8Array(size * size);
  const colBuf = new Uint32Array(size * size);

  function psetSpark(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const idx = yi * size + xi;
    colBuf[idx] = col;
    matBuf[idx] = 4;
  }

  function drawStar(cx, cy, r, edgeCol, midCol, coreCol) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      const ad = Math.abs(d);
      const c = ad === 0 ? coreCol : (ad === 1 ? midCol : edgeCol);
      psetSpark(xi + d, yi, c);
      psetSpark(xi, yi + d, c);
    }
    if (r >= 3) {
      psetSpark(xi - 1, yi - 1, midCol);
      psetSpark(xi + 1, yi - 1, midCol);
      psetSpark(xi - 1, yi + 1, midCol);
      psetSpark(xi + 1, yi + 1, midCol);
      psetSpark(xi - 2, yi - 1, edgeCol);
      psetSpark(xi + 2, yi - 1, edgeCol);
      psetSpark(xi - 1, yi - 2, edgeCol);
      psetSpark(xi + 1, yi - 2, edgeCol);
    } else if (r >= 2) {
      psetSpark(xi - 1, yi - 1, edgeCol);
      psetSpark(xi + 1, yi - 1, edgeCol);
      psetSpark(xi - 1, yi + 1, edgeCol);
      psetSpark(xi + 1, yi + 1, edgeCol);
    }
  }

  const dustDefs = [
    { s0: 0, side: 1, ox: 42, oy: 120 },
    { s0: 9, side: 1, ox: 56, oy: 112 },
    { s0: 16, side: -1, ox: 122, oy: 120 },
    { s0: 23, side: -1, ox: 108, oy: 110 },
    { s0: 4, side: -1, ox: 126, oy: 130 },
    { s0: 19, side: 1, ox: 36, oy: 110 },
    { s0: 12, side: 1, ox: 48, oy: 132 }
  ];

  return function(frame = 0) {
    colBuf.fill(0);
    matBuf.fill(0);
    data.fill(0);

    const t = frame % 32;
    const ph = (t / 32) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.22;
    const vel = Math.cos(ph);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px = 82, py = 35;

    // Tight inverse-mapped rasterization of the pre-baked whisk broom with bristle flex lag
    for (let y = 14; y <= 148; y++) {
      const dy = y + 0.5 - py;
      const row = y * size;
      for (let x = 14; x <= 150; x++) {
        const dx = x + 0.5 - px;
        let lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (ly < lMinY || ly > lMaxY) continue;
        if (ly > 39) {
          const flex = (ly - 39) / 65;
          lx -= vel * flex * flex * 8.6;
        }
        const ix = Math.round(lx);
        const iy = Math.round(ly);
        if (ix < lMinX || ix > lMaxX || iy < lMinY || iy > lMaxY) continue;
        const li = (iy - lMinY) * lutW + (ix - lMinX);
        const col = lutCol[li];
        if (col) {
          colBuf[row + x] = col;
          matBuf[row + x] = lutMat[li];
        }
      }
    }

    // Sweeping stardust sparkles brushed off both flanks of the bristle fan
    for (let i = 0; i < dustDefs.length; i++) {
      const d = dustDefs[i];
      const age = (t + d.s0) % 16;
      if (age < 11) {
        const life = age / 11;
        const sx = d.ox - d.side * life * 22;
        const sy = d.oy - Math.sin(life * Math.PI) * 12 - life * 5;
        if (age >= 2 && age <= 5) {
          drawStar(sx, sy, 4, SPARK[0], SPARK[2], SPARK[3]);
        } else if (age === 1 || age === 6 || age === 7) {
          drawStar(sx, sy, 2, SPARK[1], SPARK[2], SPARK[3]);
        } else {
          psetSpark(sx, sy, age < 9 ? SPARK[2] : SPARK[1]);
          psetSpark(sx + 1, sy, SPARK[0]);
        }
      }
    }

    // Selective tinted outline (lighter on top-left lit rim, firmer on bottom-right shade)
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const m = matBuf[i - 1] || matBuf[i + 1] || matBuf[i - size] || matBuf[i + size];
        if (m) {
          const isLit = (x < 84 && y < 95);
          if (m === 4) data[i] = OUT_SPARK;
          else if (m === 2) data[i] = isLit ? OUT_RED_L : OUT_RED_D;
          else data[i] = isLit ? OUT_STRAW_L : OUT_STRAW_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_straw_whisk_broom_hi;
},
function(){
const golden_shield_dome_fx_hi = (() => {
  // 六角網目の黄金バリア球 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const GOLD = [
    hex("#4d1f05"), hex("#783409"), hex("#a34e0d"), hex("#cc7112"),
    hex("#ea971a"), hex("#faba28"), hex("#ffd449"), hex("#ffe97f"),
    hex("#fff6b8"), hex("#fffff0")
  ];
  const OUT_D = hex("#381504");
  const OUT_M = hex("#612a08");
  const OUT_STAR = hex("#7d3e0c");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  // Axial pointy-top hexagonal lattice distance to closest cell boundary edge
  function hexLatticeDist(px, py, rad) {
    const s3 = 1.7320508;
    const q = (s3 / 3 * px - py / 3) / rad;
    const r = (2 / 3 * py) / rad;
    const s = -q - r;
    let rq = Math.round(q), rr = Math.round(r), rs = Math.round(s);
    const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs;
    else if (dr > ds) rr = -rq - rs;
    const hcx = rad * s3 * (rq + rr * 0.5);
    const hcy = rad * 1.5 * rr;
    const lx = Math.abs(px - hcx);
    const ly = Math.abs(py - hcy);
    const dVert = rad * 0.8660254 - lx;
    const dDiag = rad * 0.8660254 - (lx * 0.5 + ly * 0.8660254);
    const edge = Math.min(dVert, dDiag);
    const corner = Math.min(
      Math.hypot(lx - rad * 0.8660254, ly - rad * 0.5),
      Math.hypot(lx, ly - rad)
    );
    return { edge, corner };
  }

  // Pre-bake spherical geometry + hexagonal lattice distances for blazing per-frame speed
  const cx = 82, cy = 82, baseR = 57.5;
  const maxR = 60.5;
  const x0 = Math.floor(cx - maxR), x1 = Math.ceil(cx + maxR);
  const y0 = Math.floor(cy - maxR), y1 = Math.ceil(cy + maxR);
  const pxArr = [];
  const pyArr = [];
  const nrArr = [];
  const nxArr = [];
  const nyArr = [];
  const lightArr = [];
  const hexEdgeArr = [];
  const hexCornerArr = [];
  const ditArr = [];

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) continue;
      const nr = dist / baseR;
      const nx = dx / baseR;
      const ny = dy / baseR;
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nr * nr)));
      // Spherical warp bends flat honeycomb organically around dome curvature
      const warp = 1 / (0.64 + 0.40 * nz);
      const { edge, corner } = hexLatticeDist(dx * warp, dy * warp, 18.8);
      const light = -0.44 * nx - 0.54 * ny + 0.68 * nz;
      pxArr.push(x);
      pyArr.push(y);
      nrArr.push(nr);
      nxArr.push(nx);
      nyArr.push(ny);
      lightArr.push(light);
      hexEdgeArr.push(edge);
      hexCornerArr.push(corner);
      ditArr.push(bayer[y & 3][x & 3] / 16);
    }
  }
  const nPix = pxArr.length;

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size); // 1=dome, 2=star

  function rampAt(v, d) {
    return GOLD[clamp(Math.floor(v * 9 + (d - 0.5) * 0.42), 0, 9)];
  }
  function psetStar(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    colBuf[i] = col;
    tagBuf[i] = 2;
  }
  function drawStar(sx, sy, r, outer, mid, core) {
    const xi = Math.round(sx), yi = Math.round(sy);
    for (let d = -r; d <= r; d++) {
      const ad = Math.abs(d);
      const c = ad === 0 ? core : (ad <= 1 ? mid : outer);
      psetStar(xi + d, yi, c);
      psetStar(xi, yi + d, c);
    }
    if (r >= 4) {
      psetStar(xi - 1, yi - 1, mid);
      psetStar(xi + 1, yi - 1, mid);
      psetStar(xi - 1, yi + 1, mid);
      psetStar(xi + 1, yi + 1, mid);
      psetStar(xi - 2, yi - 1, outer);
      psetStar(xi + 2, yi - 1, outer);
      psetStar(xi - 2, yi + 1, outer);
      psetStar(xi + 2, yi + 1, outer);
      psetStar(xi - 1, yi - 2, outer);
      psetStar(xi + 1, yi - 2, outer);
      psetStar(xi - 1, yi + 2, outer);
      psetStar(xi + 1, yi + 2, outer);
    } else if (r >= 2) {
      psetStar(xi - 1, yi - 1, outer);
      psetStar(xi + 1, yi - 1, outer);
      psetStar(xi - 1, yi + 1, outer);
      psetStar(xi + 1, yi + 1, outer);
    }
  }

  const motes = [
    { ox: -24, phase: 0.16 },
    { ox: 19, phase: 0.52 },
    { ox: -7, phase: 0.80 },
    { ox: 34, phase: 0.10 },
    { ox: -36, phase: 0.44 }
  ];

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const pulseScale = 1.0 + Math.sin(ph) * 0.022;
    // Energized barrier ripple sweeps smoothly bottom-to-top
    const wavePos = ((t + 16) % 36) / 36;
    const waveY = 1.24 - wavePos * 2.48;

    for (let k = 0; k < nPix; k++) {
      const nr = nrArr[k] / pulseScale;
      if (nr > 1.0) continue;
      const x = pxArr[k];
      const y = pyArr[k];
      const i = y * size + x;
      const nx = nxArr[k];
      const ny = nyArr[k];
      const light = lightArr[k];
      const edge = hexEdgeArr[k];
      const corner = hexCornerArr[k];
      const dit = ditArr[k];

      const waveDelta = Math.abs(ny - waveY);
      const inWave = waveDelta < 0.27;
      const waveBoost = inWave ? Math.pow(1 - waveDelta / 0.27, 1.4) : 0;

      // Double-walled crisp spherical barrier containment rim
      if (nr >= 0.892) {
        if (nr >= 0.962) {
          colBuf[i] = rampAt(0.28 + light * 0.34 + waveBoost * 0.50, dit);
        } else if (nr >= 0.922) {
          colBuf[i] = rampAt(0.56 + light * 0.30 + waveBoost * 0.38, dit);
        } else {
          // Recessed inner rim groove for sculptural glass thickness
          colBuf[i] = rampAt(0.38 + light * 0.26 + waveBoost * 0.44, dit);
        }
        tagBuf[i] = 1;
        continue;
      }

      // Crisp hexagonal lattice struts with raised glowing central ridge + energized vertex nodes
      const baseW = nr > 0.62 ? 3.2 : 2.55;
      const strutW = baseW + waveBoost * 1.35;
      if (edge < strutW) {
        const coreRatio = 1 - edge / strutW;
        let v = 0.28 + light * 0.32 + coreRatio * 0.40 + waveBoost * 0.46;
        if (coreRatio > 0.66 && light > 0.0) v += 0.16;
        if (corner < 4.4) v += (1 - corner / 4.4) * (0.28 + waveBoost * 0.35);
        colBuf[i] = rampAt(v, dit);
        tagBuf[i] = 1;
        continue;
      }

      // Glowing vertex nodes popping beyond struts where hexagons meet
      if (corner < 3.6 + waveBoost * 2.2) {
        const cv = 1 - corner / (3.6 + waveBoost * 2.2);
        colBuf[i] = rampAt(0.58 + cv * 0.35 + waveBoost * 0.35, dit);
        tagBuf[i] = 1;
        continue;
      }

      // Secondary energized wave echo & translucent-style crisp dithered interior Fresnel glow
      const check = ((x + y) & 1) === 0;
      const check4 = ((x + y) % 3 === 0) && ((x - y + 200) % 2 === 0);
      if (inWave && edge < strutW + 2.4 && ((x + y) & 1) === 0) {
        colBuf[i] = rampAt(0.42 + waveBoost * 0.38 + light * 0.12, dit);
        tagBuf[i] = 1;
      } else if (inWave && waveDelta < 0.085 && check4) {
        colBuf[i] = rampAt(0.72 + waveBoost * 0.24, dit);
        tagBuf[i] = 1;
      } else if (nr > 0.72 && check4 && (edge < 8.5 || ((x * 3 + y) % 5 === 0))) {
        colBuf[i] = rampAt(0.24 + (nr - 0.72) * 1.1 + light * 0.28, dit);
        tagBuf[i] = 1;
      } else if (nr > 0.56 && nr < 0.77 && nx < -0.22 && ny < -0.20) {
        // Glossy curved upper-left dome specular arc inside cells
        const arc = Math.abs(Math.hypot(nx + 0.08, ny + 0.08) - 0.62);
        if (arc < 0.055 && (arc < 0.028 || check)) {
          colBuf[i] = GOLD[arc < 0.026 ? 9 : 8];
          tagBuf[i] = 1;
        }
      }
    }

    // Orbiting outer hex node energy sparkles
    const curR = baseR * pulseScale;
    for (let k = 0; k < 6; k++) {
      const a = ph + (k / 6) * Math.PI * 2;
      const sx = cx + Math.cos(a) * (curR + 5.8);
      const sy = cy + Math.sin(a) * (curR + 5.2);
      const big = ((k + Math.floor(t / 6)) % 3) === 0;
      drawStar(sx, sy, big ? 5 : 3, GOLD[5], GOLD[7], GOLD[9]);
    }

    // Floating energy motes ascending inside dome
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mp = (wavePos + m.phase) % 1;
      const my = cy + 44 - mp * 88;
      const mx = cx + m.ox + Math.sin(mp * Math.PI * 2 + i * 1.3) * 5.2;
      if (Math.hypot(mx - cx, my - cy) < curR - 9) {
        const sr = (mp > 0.25 && mp < 0.75) ? 3 : 1;
        drawStar(mx, my, sr, GOLD[6], GOLD[8], GOLD[9]);
      }
    }

    // Selective warm amber outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const tg = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size];
        if (tg) {
          if (tg === 2) data[i] = OUT_STAR;
          else data[i] = (x < 86 && y < 86) ? OUT_M : OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_shield_dome_fx_hi;
},
function(){
const locked_chest_key_ui_hi = (() => {
  // 鍵穴が光る宝箱アイコンUI 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const WOOD = [
    hex("#2d0a12"), hex("#471019"), hex("#631823"), hex("#82222c"),
    hex("#a32c33"), hex("#c2393d"), hex("#db4e49"), hex("#ed6b5c"),
    hex("#f7927e")
  ];
  const GOLD = [
    hex("#3e1f06"), hex("#61330a"), hex("#874a0e"), hex("#ad6614"),
    hex("#cf851a"), hex("#e8a825"), hex("#f7c83e"), hex("#ffdf68"),
    hex("#fff09c"), hex("#ffffe8")
  ];
  const KEY_DARK = hex("#16080f");
  const OUT_DARK = hex("#1f0c14");
  const OUT_GOLD = hex("#592f0a");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  // Pre-bake ornate crimson wood & hammered brass treasure chest (shifts rigidly on shake frames)
  const chestCol = new Uint32Array(size * size);
  const chestTag = new Uint8Array(size * size); // 1=chest, 2=keyhole center marker

  const x0 = 23, x1 = 141;
  const w = x1 - x0;
  const lidTop = 34, seamY = 80, botY = 134;
  const lx = 82, ly = 83;

  function drawRivet(cx, cy, rad) {
    const xA = Math.floor(cx - rad - 1), xB = Math.ceil(cx + rad + 1);
    const yA = Math.floor(cy - rad - 1), yB = Math.ceil(cy + rad + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const u = (x + 0.5 - cx) / rad;
        const v = (y + 0.5 - cy) / rad;
        const rr = u * u + v * v;
        if (rr > 1.25) continue;
        const idx = y * size + x;
        if (rr > 1.0) {
          if (v > 0.1) chestCol[idx] = GOLD[0];
          continue;
        }
        const light = 0.56 - u * 0.36 - v * 0.42;
        chestCol[idx] = ramp(GOLD, light, bayer[y & 3][x & 3] / 16);
        chestTag[idx] = 1;
      }
    }
  }

  // 1. Forged brass side ring handles (bracket + dangling thick curved ring)
  for (const side of [-1, 1]) {
    const bx = side < 0 ? x0 + 1 : x1 - 1;
    for (let y = seamY + 13; y <= seamY + 33; y++) {
      for (let x = bx - 6; x <= bx + 6; x++) {
        const d = Math.hypot((x - (bx + side * 2)) / 5.5, (y - (seamY + 23)) / 10.5);
        if (d >= 0.48 && d <= 1.05 && (side < 0 ? x <= bx + 1 : x >= bx - 1)) {
          const idx = y * size + x;
          const v = 0.52 - ((y - (seamY + 23)) / 12) * 0.30 - (side > 0 ? 0.14 : 0);
          chestCol[idx] = ramp(GOLD, v, bayer[y & 3][x & 3] / 16);
          chestTag[idx] = 1;
        }
      }
    }
    // Handle mount lug
    for (let y = seamY + 10; y <= seamY + 19; y++) {
      for (let x = bx - 3; x <= bx + 3; x++) {
        if (side < 0 ? x > bx : x < bx) continue;
        const idx = y * size + x;
        chestCol[idx] = GOLD[y < seamY + 13 ? 7 : 3];
        chestTag[idx] = 1;
      }
    }
  }

  // 2. Arched domed crimson mahogany lid with beveled gold straps
  for (let y = lidTop; y < seamY; y++) {
    const v = (y - lidTop) / (seamY - lidTop);
    const inset = Math.round(Math.pow(1 - v, 2.15) * 11.5);
    for (let x = x0 + inset; x < x1 - inset; x++) {
      const u = (x - x0) / w;
      const idx = y * size + x;
      const dit = bayer[y & 3][x & 3] / 16;
      const isLeftBand = x < x0 + inset + 13;
      const isRightBand = x >= x1 - inset - 13;
      const isCenterBand = x >= 72 && x < 92;
      const isTopRim = y < lidTop + 7;
      const isSeamRim = y >= seamY - 7;

      if (isLeftBand || isRightBand || isCenterBand || isTopRim || isSeamRim) {
        // Hammered chamfered antique brass strap
        const grain = smoothNoise(x * 0.22, y * 0.22);
        let l = 0.62 - v * 0.26 - (u - 0.30) * 0.34 + (grain - 0.5) * 0.11;
        // Edge chamfers along strap borders
        if (x === x0 + inset || x === x1 - inset - 1 || y === seamY - 1) l = 0.12;
        else if ((isLeftBand && x === x0 + inset + 12) || (isRightBand && x === x1 - inset - 13)) l = 0.18;
        else if (isCenterBand && (x === 72 || x === 91)) l = 0.16;
        else if (isCenterBand && x === 74) l += 0.18;
        else if (isLeftBand && x === x0 + inset + 2) l += 0.16;
        else if (y === lidTop + 1 || y === lidTop + 2) l = 0.88 - u * 0.22;
        else if (y === seamY - 6 && !isLeftBand && !isRightBand && !isCenterBand) l += 0.16;
        else if (y === seamY - 2) l = 0.18;
        chestCol[idx] = ramp(GOLD, l, dit);
      } else {
        // Domed lacquered crimson mahogany planks with organic wood grain
        const plank = Math.floor((y - lidTop) / 11);
        const pLocal = (y - lidTop) % 11;
        const seam = pLocal === 0 && y > lidTop + 8;
        const bevel = pLocal === 1 && y > lidTop + 8;
        const woodWave = smoothNoise(x * 0.085 + plank * 3.1, y * 0.42 + smoothNoise(x * 0.14, y * 0.14) * 1.6);
        let l = 0.58 - v * 0.28 - (u - 0.28) * 0.28 + (woodWave - 0.5) * 0.20 + (plank === 1 ? 0.07 : 0);
        if (seam) l = 0.05;
        else if (bevel) l += 0.12;
        if (y === seamY - 8) l -= 0.18;
        chestCol[idx] = ramp(WOOD, l, dit);
      }
      chestTag[idx] = 1;
    }
  }

  // 3. Sturdy rectangular chest body below seam
  for (let y = seamY; y < botY; y++) {
    const v = (y - seamY) / (botY - seamY);
    const botInset = y >= botY - 4 ? (y - (botY - 4)) : 0;
    for (let x = x0 + 2 + botInset; x < x1 - 2 - botInset; x++) {
      const u = (x - x0) / w;
      const idx = y * size + x;
      const dit = bayer[y & 3][x & 3] / 16;
      const isLeftBand = x < x0 + 15;
      const isRightBand = x >= x1 - 15;
      const isTopRim = y < seamY + 7;
      const isBotRim = y >= botY - 9;

      if (isLeftBand || isRightBand || isTopRim || isBotRim) {
        const grain = smoothNoise(x * 0.2, y * 0.2 + 7);
        let l = 0.50 - v * 0.24 - (u - 0.30) * 0.30 + (grain - 0.5) * 0.10;
        if (y === seamY) l = 0.06;
        else if (y === seamY + 1 || y === seamY + 2) l = 0.78 - u * 0.24;
        else if (y >= botY - 3 || x === x0 + 2 + botInset || x === x1 - 3 - botInset) l = 0.10;
        else if (isLeftBand && x === x0 + 14) l = 0.18;
        else if (isRightBand && x === x1 - 15) l = 0.14;
        else if (isBotRim && y === botY - 9) l += 0.14;
        chestCol[idx] = ramp(GOLD, l, dit);
      } else {
        const pLocal = (y - seamY - 7) % 13;
        const seam = pLocal === 0 && y > seamY + 10;
        const woodWave = smoothNoise(x * 0.08 + 4, y * 0.45 + smoothNoise(x * 0.12, y * 0.18) * 1.4);
        let l = 0.46 - v * 0.26 - (u - 0.32) * 0.22 + (woodWave - 0.5) * 0.20;
        if (y < seamY + 11) l -= (seamY + 11 - y) * 0.065; // deep cast lid lip AO
        if (seam) l = 0.05;
        else if (pLocal === 1 && y > seamY + 10) l += 0.10;
        if (x < x0 + 18 || x >= x1 - 18) l -= 0.10;
        chestCol[idx] = ramp(WOOD, l, dit);
      }
      chestTag[idx] = 1;
    }
  }

  // Brass domed rivets lining corner straps
  const rivetPositions = [
    [x0 + 9, lidTop + 18], [x0 + 8, lidTop + 34],
    [x1 - 9, lidTop + 18], [x1 - 8, lidTop + 34],
    [x0 + 8.5, seamY + 17], [x0 + 8.5, seamY + 33], [x0 + 8.5, botY - 12],
    [x1 - 8.5, seamY + 17], [x1 - 8.5, seamY + 33], [x1 - 8.5, botY - 12],
    [82, lidTop + 16]
  ];
  for (const [rx, ry] of rivetPositions) drawRivet(rx, ry, 2.7);

  // 4. Proud central scalloped gold escutcheon lock plate
  for (let y = ly - 19; y <= ly + 22; y++) {
    for (let x = lx - 18; x <= lx + 18; x++) {
      const dx = x + 0.5 - lx;
      const dy = y + 0.5 - ly;
      const inCircle = (dx * dx + dy * dy) <= 17.2 * 17.2;
      const inShield = dy >= 0 && Math.abs(dx) <= 14.2 && dy <= 21.0 - (Math.abs(dx) > 10 ? (Math.abs(dx) - 10) * 0.8 : 0);
      if (!inCircle && !inShield) continue;
      const idx = y * size + x;
      const dit = bayer[y & 3][x & 3] / 16;
      const bevelOuter = (inCircle && (dx * dx + dy * dy) > 14.2 * 14.2) ||
        (inShield && !inCircle && (Math.abs(dx) > 11.4 || dy > 18.0));
      let l = 0.68 - (dx / 18) * 0.28 - (dy / 22) * 0.34;
      if (bevelOuter) {
        l = dy > 2 || dx > 2 ? 0.14 : 0.86;
      } else {
        const innerStep = Math.hypot(dx, dy) > 11.2 && Math.hypot(dx, dy) < 12.6;
        if (innerStep) l -= 0.16;
      }
      chestCol[idx] = ramp(GOLD, l, dit);
      chestTag[idx] = 1;
    }
  }
  drawRivet(lx - 9.5, ly + 15.5, 2.1);
  drawRivet(lx + 9.5, ly + 15.5, 2.1);

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size); // 1=chest, 2=glow/spark

  function psetFX(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    colBuf[i] = col;
    tagBuf[i] = 2;
  }
  function drawStar(sx, sy, r, outer, mid, core) {
    const xi = Math.round(sx), yi = Math.round(sy);
    for (let d = -r; d <= r; d++) {
      const ad = Math.abs(d);
      const c = ad === 0 ? core : (ad <= 1 ? mid : outer);
      psetFX(xi + d, yi, c);
      psetFX(xi, yi + d, c);
    }
    if (r >= 3) {
      psetFX(xi - 1, yi - 1, mid);
      psetFX(xi + 1, yi - 1, mid);
      psetFX(xi - 1, yi + 1, mid);
      psetFX(xi + 1, yi + 1, mid);
    }
  }

  const sparkles = [
    { x: 40, y: 24, o: 0 },
    { x: 125, y: 26, o: 9 },
    { x: 82, y: 18, o: 18 },
    { x: 136, y: 60, o: 27 }
  ];

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    let sx = 0, sy = 0;
    let glow = 0.72 + 0.28 * Math.sin((t / 36) * Math.PI * 2);
    if (t >= 3 && t <= 11) {
      sx = (t % 2 === 0 ? 1 : -1) * (t === 7 ? 4 : 2);
      sy = (t === 5 || t === 7 || t === 9) ? -2 : 0;
      glow = 1.0;
    } else if (t >= 21 && t <= 27) {
      sx = (t % 2 === 0 ? -2 : 2);
      sy = (t === 24) ? -2 : 0;
      glow = 0.96;
    } else if (t <= 1 || t === 35) {
      glow = 1.0;
    }

    // Stamp pre-baked chest shifted by shake offset
    for (let y = 26; y <= 140; y++) {
      const dy = y + sy;
      if (dy < 4 || dy >= size - 4) continue;
      const srcRow = y * size;
      const dstRow = dy * size;
      for (let x = 14; x <= 150; x++) {
        const col = chestCol[srcRow + x];
        if (col) {
          colBuf[dstRow + x + sx] = col;
          tagBuf[dstRow + x + sx] = 1;
        }
      }
    }

    // Crisp dark keyhole framed by warm leaking golden light halo
    const kx = lx + sx, ky = ly + sy;
    const haloR = glow > 0.9 ? 9.2 : 7.6;
    for (let y = Math.floor(ky - 10); y <= Math.ceil(ky + 16); y++) {
      for (let x = Math.floor(kx - 10); x <= Math.ceil(kx + 10); x++) {
        const dRound = Math.hypot(x + 0.5 - kx, y + 0.5 - (ky - 1));
        const inSlotOuter = y >= ky + 2 && y <= ky + 14 && Math.abs(x + 0.5 - kx) <= 5.4;
        if (dRound <= haloR || inSlotOuter) {
          colBuf[y * size + x] = glow > 0.88 ? GOLD[9] : GOLD[7];
        }
        const inHole = dRound <= 4.3 || (y >= ky + 2 && y <= ky + 11.5 && Math.abs(x + 0.5 - kx) <= 2.4);
        if (inHole) {
          colBuf[y * size + x] = KEY_DARK;
        }
      }
    }
    if (glow > 0.90) {
      // Glowing spark pinprick deep inside keyhole chamber
      colBuf[(ky - 1) * size + kx] = GOLD[9];
      colBuf[(ky - 1) * size + kx - 1] = GOLD[8];
      colBuf[ky * size + kx] = GOLD[7];
    }

    // Radiant golden burst rays shooting outward around the keyhole
    const burstPhase = t % 18;
    if (burstPhase < 12) {
      const f = Math.sin((burstPhase / 12) * Math.PI);
      const maxLen = Math.round(16 + f * (glow > 0.92 ? 15 : 8));
      const dirs = [
        [1, 0, 1], [-1, 0, 1], [0, -1, 0.92], [0, 1, 0.92],
        [0.71, -0.71, 0.78], [-0.71, -0.71, 0.78], [0.71, 0.71, 0.74], [-0.71, 0.71, 0.74]
      ];
      for (const [dx, dy, scaleL] of dirs) {
        if (scaleL < 0.9 && f < 0.35) continue;
        const rLen = Math.round(maxLen * scaleL);
        for (let d = 10; d <= rLen; d++) {
          const rx = kx + dx * d;
          const ry = ky + dy * d;
          const rc = d < rLen * 0.62 ? GOLD[9] : (d < rLen * 0.85 ? GOLD[8] : GOLD[6]);
          psetFX(rx, ry, rc);
          if (d < rLen * 0.75) {
            psetFX(rx - dy * 0.9, ry + dx * 0.9, rc);
          }
        }
      }
    }

    // Floating twinkling golden stars above chest
    for (const sp of sparkles) {
      const a = (t + sp.o) % 18;
      if (a < 8) {
        drawStar(sp.x, sp.y - (a >> 1), (a >= 2 && a <= 5) ? 4 : 2, GOLD[6], GOLD[8], GOLD[9]);
      }
    }

    // Selective outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const tg = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size];
        if (tg) data[i] = tg === 2 ? OUT_GOLD : OUT_DARK;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return locked_chest_key_ui_hi;
},
function(){
const wooden_river_ferry_hi = (() => {
  // 赤い屋根の小さな川渡し船（右向き） 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const WOOD = [
    hex("#29130a"), hex("#472312"), hex("#66341c"), hex("#874825"),
    hex("#a85e30"), hex("#c7783e"), hex("#de9554"), hex("#f0b575"),
    hex("#fad4a0")
  ];
  const RED = [
    hex("#360911"), hex("#5c111d"), hex("#851a27"), hex("#b02731"),
    hex("#d43a3e"), hex("#ea554c"), hex("#f77867"), hex("#ffa694")
  ];
  const CREAM = [
    hex("#9c8a72"), hex("#bfb097"), hex("#ded1ba"), hex("#f2e7d2"),
    hex("#fff8eb")
  ];
  const WATER = [
    hex("#0e3259"), hex("#154b80"), hex("#1f68a6"), hex("#2e88c9"),
    hex("#4eabdf"), hex("#78cbf0"), hex("#a8e3fa"), hex("#daf4ff"),
    hex("#ffffff")
  ];
  const GOLD = [hex("#5e360c"), hex("#a36619"), hex("#e3a830"), hex("#ffd859"), hex("#fff8c7")];
  const OUT_BOAT = hex("#22121a");
  const OUT_WATER = hex("#0f2b4d");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  // Pre-bake static wooden ferry superstructure + hull around base waterline by=96
  const baseBy = 96;
  const boatCol = new Uint32Array(size * size);
  const boatTag = new Uint8Array(size * size); // 1=boat

  function pB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    boatCol[yi * size + xi] = col;
    boatTag[yi * size + xi] = 1;
  }
  function rectB(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        pB(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function lineB(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const cx = x0 + (x1 - x0) * f;
      const cy = y0 + (y1 - y0) * f;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          if (Math.hypot(ox, oy) <= r) {
            pB(cx + ox, cy + oy, typeof fn === "function" ? fn(ox, oy, f) : fn);
          }
        }
      }
    }
  }

  // 1. Rear wooden benches & rudder tiller at stern (left side)
  rectB(44, baseBy - 12, 68, 7, (x, y) => {
    const l = y < baseBy - 9 ? 0.62 : 0.25;
    return ramp(WOOD, l + (smoothNoise(x * 0.14, y * 0.4) - 0.5) * 0.14, bayer[y & 3][x & 3] / 16);
  });
  // Tiller handle angled gracefully at stern
  lineB(30, baseBy + 4, 46, baseBy - 11, 2.5, (ox, oy) => ramp(WOOD, 0.56 - oy * 0.15 - ox * 0.08, 0.5));
  lineB(27, baseBy + 5, 31, baseBy + 3, 2.8, GOLD[2]);

  // 2. Turned wooden canopy posts
  for (const px of [49, 77, 105]) {
    rectB(px, baseBy - 46, 5, 44, (x, y) => {
      const u = (x - px) / 4;
      const shade = 0.62 - u * 0.48 + (y < baseBy - 38 ? -0.14 : 0);
      return ramp(WOOD, shade, bayer[y & 3][x & 3] / 16);
    });
    // Small brass collar band at top of each post
    rectB(px - 1, baseBy - 37, 7, 2, GOLD[3]);
  }

  // 3. Wooden deck safety railings & stanchions
  for (let rx = 38; rx <= 122; rx += 13) {
    rectB(rx, baseBy - 13, 4, 15, (x, y) => ramp(WOOD, 0.55 - ((x - rx) / 4) * 0.36, bayer[y & 3][x & 3] / 16));
  }
  rectB(34, baseBy - 17, 94, 5, (x, y) => {
    const dy = y - (baseBy - 17);
    const l = dy === 0 ? 0.78 : (dy === 1 ? 0.62 : (dy >= 4 ? 0.14 : 0.42));
    return ramp(WOOD, l + (smoothNoise(x * 0.12, y * 0.5) - 0.5) * 0.10, bayer[y & 3][x & 3] / 16);
  });

  // 4. Striped cheerful red-and-cream canvas awning canopy with subtle woven texture & scalloped valance
  const roofY = baseBy - 58;
  for (let y = roofY; y <= roofY + 23; y++) {
    const v = (y - roofY) / 23;
    const spread = Math.round(v * 9.5);
    const xL = 44 - spread;
    const xR = 112 + spread;
    for (let x = xL; x <= xR; x++) {
      // Scalloped curved valance along lower awning edge
      if (y >= roofY + 18) {
        const local = ((x - xL) % 13) / 13;
        const arch = Math.sin(local * Math.PI);
        if ((y - (roofY + 18)) > arch * 5.2) continue;
      }
      const stripeW = 13.0;
      const sx = (x - 40) / stripeW;
      const isRed = (Math.floor(sx) & 1) === 0;
      const edgeU = Math.abs(sx - Math.floor(sx) - 0.5);
      // Slight woven canvas warp/weft grain + gentle arch curve
      const weave = ((x & 1) ^ (y & 1)) ? 0.03 : -0.03;
      const sag = Math.sin(edgeU * Math.PI) * 0.04;
      const u = (x - xL) / Math.max(1, xR - xL);
      let l = 0.72 - v * 0.34 - (u - 0.25) * 0.18 + weave + sag;
      if (y < roofY + 3) l += 0.16;
      if (y >= roofY + 17) l -= 0.16;
      if (y >= roofY + 21) l -= 0.14;
      pB(x, y, ramp(isRed ? RED : CREAM, l, bayer[y & 3][x & 3] / 16));
    }
  }
  // Ornate brass roof ridge crest bar + bow mast pole
  rectB(44, roofY - 3, 69, 4, (x, y) => {
    const l = y === roofY - 3 ? 0.86 : (y === roofY - 2 ? 0.66 : 0.32);
    return ramp(GOLD, l - Math.abs(x - 68) * 0.004, 0.5);
  });
  // Mast pole rising from left-top roof peak for fluttering triangular pennant
  rectB(45, roofY - 16, 3, 15, (x) => x === 45 ? WOOD[6] : (x === 46 ? WOOD[4] : WOOD[1]));
  lineB(46, roofY - 17, 46, roofY - 17, 2.2, GOLD[4]);

  // 5. Curved planked wooden river ferry hull (facing RIGHT!)
  for (let y = baseBy; y <= baseBy + 25; y++) {
    const v = (y - baseBy) / 25;
    const leftIn = Math.round(v * v * 11.0);
    const rightIn = Math.round(Math.pow(v, 1.52) * 23.0);
    const xl = 24 + leftIn;
    const xr = 142 - rightIn;
    for (let x = xl; x <= xr; x++) {
      const u = (x - xl) / Math.max(1, xr - xl);
      const dit = bayer[y & 3][x & 3] / 16;
      const plankIdx = Math.floor((y - baseBy) / 6);
      const pLoc = (y - baseBy) % 6;
      if (y < baseBy + 2) {
        // Beveled upper oak gunwale rail
        pB(x, y, ramp(WOOD, 0.72 + u * 0.14 - (y - baseBy) * 0.14, dit));
      } else if (y >= baseBy + 2 && y <= baseBy + 5) {
        // Festive crimson hull trim stripe!
        const l = 0.58 + u * 0.16 - ((y - (baseBy + 2)) / 3) * 0.16;
        pB(x, y, ramp(RED, l, dit));
      } else {
        const grain = smoothNoise(x * 0.075 + plankIdx * 4.2, y * 0.38);
        let l = 0.52 + u * 0.18 - v * 0.36 + (grain - 0.5) * 0.16;
        if (pLoc === 0 && y > baseBy + 6) l = 0.08;
        else if (pLoc === 1 && y > baseBy + 6) l += 0.10;
        // Bronze nail rivets along plank seams
        if (pLoc === 3 && ((x + plankIdx * 11) % 24 === 5) && x > xl + 5 && x < xr - 5) {
          l = 0.06;
        }
        pB(x, y, ramp(WOOD, l, dit));
      }
    }
  }
  // Curved golden bow figurehead ornament on right prow!
  lineB(139, baseBy - 2, 144, baseBy - 5, 2.8, (ox, oy) => ramp(GOLD, 0.72 - oy * 0.12 - ox * 0.06, 0.5));
  lineB(143, baseBy - 5, 143, baseBy - 5, 1.4, GOLD[4]);

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size); // 1=boat, 2=water

  function pF(x, y, col, tg) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    colBuf[i] = col;
    tagBuf[i] = tg;
  }

  return function(frame = 0) {
    colBuf.fill(0);
    tagBuf.fill(0);
    data.fill(0);

    const t = frame % 36;
    const ph = (t / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 3.0);
    const by = baseBy + bob;

    // 1. Stamp pre-baked boat with gentle bob
    for (let y = 18; y <= 130; y++) {
      const dy = y + bob;
      if (dy < 4 || dy >= size - 4) continue;
      const srcRow = y * size;
      const dstRow = dy * size;
      for (let x = 18; x <= 148; x++) {
        const col = boatCol[srcRow + x];
        if (col) {
          colBuf[dstRow + x] = col;
          tagBuf[dstRow + x] = 1;
        }
      }
    }

    // 2. Fluttering triangular crimson bow pennant streaming left from mast peak
    const pTopY = by - 58 - 14;
    for (let fx = 0; fx < 20; fx++) {
      const f = fx / 19;
      const wave = Math.sin(ph * 2 - fx * 0.42) * (1.2 + f * 2.2);
      const half = (1 - f) * 5.2;
      for (let fy = -half; fy <= half; fy++) {
        const v = (fy + half) / Math.max(0.5, half * 2);
        const l = 0.72 - v * 0.36 + Math.sin(ph * 2 - fx * 0.5) * 0.12;
        pF(44 - fx, pTopY + fy + wave, ramp(RED, l, 0.5), 1);
      }
    }

    // 3. Warm glowing brass lantern hanging beneath bow eaves
    const lx = 115, ly = by - 32;
    for (let y = ly - 7; y <= ly - 4; y++) pF(lx, y, WOOD[1], 1);
    const lGlow = 0.8 + 0.2 * Math.sin(ph * 2);
    for (let y = ly - 3; y <= ly + 4; y++) {
      for (let x = lx - 3; x <= lx + 3; x++) {
        const border = x === lx - 3 || x === lx + 3 || y === ly - 3 || y === ly + 4;
        if (border) pF(x, y, GOLD[y === ly - 3 ? 2 : 1], 1);
        else pF(x, y, (x === lx && y === ly && lGlow > 0.85) ? GOLD[4] : GOLD[3], 1);
      }
    }

    // 4. Sculpted cerulean river water ribbon & lively curling white stern wake
    const wyTop = by + 20;
    for (let x = 15; x <= 149; x++) {
      const waveH = Math.sin(x * 0.16 - ph * 2) * 2.8 + Math.cos(x * 0.08 + ph) * 1.1;
      const ySurf = Math.round(wyTop + waveH);
      const botWave = Math.round(wyTop + 17.5 + Math.sin(x * 0.13 + ph) * 2.0);
      const taper = Math.min(x - 15, 149 - x);
      const effBot = taper < 14 ? ySurf + Math.max(4, Math.round(taper * 1.25)) : botWave;
      for (let y = ySurf; y <= effBot; y++) {
        const d = y - ySurf;
        const depth = d / Math.max(1, effBot - ySurf);
        const dit = bayer[y & 3][x & 3] / 16;
        let col;
        if (x < 50 && d <= 5 && Math.sin(x * 0.29 + ph * 3) > -0.25) {
          col = d <= 1 ? WATER[8] : (d <= 3 ? WATER[7] : WATER[5]);
        } else if (x >= 126 && d <= 4) {
          col = d <= 1 ? WATER[8] : WATER[6];
        } else if (d === 0) {
          col = WATER[6];
        } else {
          const shimmer = Math.sin(x * 0.22 + d * 0.5 + ph * 2.2) > 0.58 && d > 2 && d < 10;
          const v = shimmer ? 0.78 : (0.58 - depth * 0.54 + Math.cos(x * 0.14 - ph * 2) * 0.06);
          col = ramp(WATER, v, dit);
        }
        pF(x, y, col, 2);
      }
    }

    // Hopping crisp white wake foam puffs trailing stern (left) & bow splash droplets (right)
    for (let k = 0; k < 4; k++) {
      const age = (t + k * 9) % 36;
      const prog = age / 36;
      const fx = 34 - prog * 19;
      const fy = wyTop - 2 - Math.sin(prog * Math.PI) * 6.5;
      if (fx >= 12 && age < 26) {
        const rr = age < 14 ? 2.4 : 1.5;
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (Math.hypot(ox, oy) <= rr) {
              pF(fx + ox, fy + oy, oy < 0 ? WATER[8] : WATER[6], 2);
            }
          }
        }
      }
    }
    const bowDrop = (t % 18) / 18;
    pF(138 + bowDrop * 7, wyTop - 2 - Math.sin(bowDrop * Math.PI) * 5.5, WATER[8], 2);
    pF(139 + bowDrop * 7, wyTop - 2 - Math.sin(bowDrop * Math.PI) * 5.5, WATER[7], 2);

    // Selective outline: deep navy around water, warm plum-charcoal around ferry
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        const tg = tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size];
        if (tg) data[i] = tg === 2 ? OUT_WATER : OUT_BOAT;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_river_ferry_hi;
},
function(){
const stone_millstone_well_hi = (() => {
  // 風車羽根が付いた小さな汲み上げ塔 12fps・36コマ
  const size = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const STONE = [
    hex("#26222f"), hex("#3c3747"), hex("#544e61"), hex("#6f687c"),
    hex("#8c8499"), hex("#a8a1b5"), hex("#c4bdd1"), hex("#ded9e8")
  ];
  const WOOD = [
    hex("#2b150b"), hex("#4a2614"), hex("#6b3b1e"), hex("#8f542a"),
    hex("#b3713b"), hex("#cf8f50"), hex("#e6b072"), hex("#f5ce98")
  ];
  const STEEL = [
    hex("#222d3d"), hex("#3a4b61"), hex("#566d85"), hex("#768fa8"),
    hex("#9ab2c9"), hex("#c0d4e6"), hex("#e2effa"), hex("#f7fbff")
  ];
  const TAIL = [hex("#4d1018"), hex("#801e26"), hex("#b53136"), hex("#df544c"), hex("#f78577"), hex("#f5ebd6")];
  const WATER = [hex("#134273"), hex("#2168ab"), hex("#4298db"), hex("#86d2fa"), hex("#e8f9ff")];
  const MOSS = [hex("#173b1f"), hex("#2b612b"), hex("#498c39"), hex("#74b84d"), hex("#a8de76")];
  const OUT_D = hex("#1f1724");

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function ramp(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.4), 0, r.length - 1)];
  }

  // Pre-bake static wooden A-frame trestle, stone cobble well base, moss & side spout
  const bgCol = new Uint32Array(size * size);
  const bgTag = new Uint8Array(size * size); // 1=solid

  function pS(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    bgCol[yi * size + xi] = col;
    bgTag[yi * size + xi] = 1;
  }
  function rectS(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        pS(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function beamS(x0, y0, x1, y1, rad, shadeOff) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const dx = x1 - x0, dy = y1 - y0, ln = Math.hypot(dx, dy) || 1;
    const nx = -dy / ln, ny = dx / ln;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const cx = x0 + dx * f, cy = y0 + dy * f;
      for (let oy = -Math.ceil(rad + 1); oy <= Math.ceil(rad + 1); oy++) {
        for (let ox = -Math.ceil(rad + 1); ox <= Math.ceil(rad + 1); ox++) {
          const proj = Math.abs(ox * dx / ln + oy * dy / ln);
          const side = ox * nx + oy * ny;
          if (Math.abs(side) <= rad && proj <= 1.2) {
            const grain = smoothNoise((cx + ox) * 0.16, (cy + oy) * 0.16 + f * 3);
            const v = 0.50 + shadeOff - (side / rad) * 0.34 + (grain - 0.5) * 0.14;
            pS(cx + ox, cy + oy, ramp(WOOD, v, bayer[(Math.round(cy + oy)) & 3][(Math.round(cx + ox)) & 3] / 16));
          }
        }
      }
    }
  }

  // Timber A-frame tower back legs & cross bracing
  beamS(60, 108, 74, 56, 2.8, -0.18);
  beamS(104, 108, 90, 56, 2.8, -0.22);
  beamS(62, 103, 98, 82, 1.8, -0.10);
  beamS(102, 103, 66, 82, 1.8, -0.12);
  beamS(68, 79, 93, 63, 1.7, -0.10);
  beamS(96, 79, 71, 63, 1.7, -0.12);
  // Horizontal platform collar decks
  rectS(61, 80, 42, 5, (x, y) => ramp(WOOD, y === 80 ? 0.72 : (y === 84 ? 0.16 : 0.45), 0.5));
  rectS(69, 54, 26, 7, (x, y) => ramp(WOOD, y === 54 ? 0.76 : (y === 60 ? 0.18 : 0.48), 0.5));
  // Sturdy front main timber legs
  beamS(53, 113, 72, 56, 3.6, 0.10);
  beamS(111, 113, 92, 56, 3.6, -0.02);

  // Iron bolted corner gussets at collar joints
  for (const [bx, by] of [[63, 82], [100, 82], [72, 57], [92, 57]]) {
    rectS(bx - 2, by - 2, 4, 4, (x, y) => STEEL[x === bx - 2 && y === by - 2 ? 6 : 2]);
  }

  // Cobblestone masonry well base
  const baseCx = 82, baseTop = 109, baseBot = 144;
  for (let y = baseTop + 4; y <= baseBot; y++) {
    const v = (y - (baseTop + 4)) / (baseBot - (baseTop + 4));
    const hw = 43 - Math.round(Math.pow(v - 0.5, 2) * 8);
    const rowH = 9;
    const rowIdx = Math.floor((y - baseTop) / rowH);
    const rLoc = (y - baseTop) % rowH;
    for (let x = baseCx - hw; x <= baseCx + hw; x++) {
      const u = (x - baseCx) / hw;
      const shiftX = (rowIdx & 1) * 9;
      const brickW = 18;
      const cIdx = Math.floor((x + 200 + shiftX) / brickW);
      const cLoc = (x + 200 + shiftX) % brickW;
      const mortar = rLoc <= 1 || cLoc <= 1;
      const dit = bayer[y & 3][x & 3] / 16;
      if (mortar) {
        pS(x, y, STONE[0]);
      } else {
        const brickTint = (hash2(cIdx, rowIdx) - 0.5) * 0.22;
        const speckle = smoothNoise(x * 0.28, y * 0.28);
        let l = 0.52 - u * 0.30 - v * 0.22 + brickTint + (speckle - 0.5) * 0.16;
        if (rLoc === 2) l += 0.14;
        if (rLoc === rowH - 1) l -= 0.16;
        if (cLoc === 2) l += 0.08;
        if (cLoc === brickW - 1) l -= 0.14;
        if (y < baseTop + 9) l -= 0.12; // AO under coping overhang
        pS(x, y, ramp(STONE, l, dit));
      }
    }
  }
  // Thick curved bevelled coping rim along stone well mouth
  for (let x = baseCx - 45; x <= baseCx + 45; x++) {
    const u = (x - baseCx) / 45;
    if (Math.abs(u) < 0.72) continue;
    for (let y = baseTop - 1; y <= baseTop + 5; y++) {
      const dy = y - (baseTop - 1);
      const l = dy === 0 ? 0.88 : (dy <= 2 ? 0.68 - u * 0.24 : (dy === 5 ? 0.12 : 0.42 - u * 0.18));
      pS(x, y, ramp(STONE, l, bayer[y & 3][x & 3] / 16));
    }
  }
  rectS(baseCx - 45, baseTop + 5, 91, 2, STONE[0]);

  // Lush moss clusters draping down left flank of stone base
  const mossPuffs = [
    [baseCx - 35, baseTop + 12, 7.5, 5.2],
    [baseCx - 29, baseTop + 15, 5.5, 4.2],
    [baseCx - 38, baseTop + 19, 4.5, 6.0],
    [baseCx - 24, baseTop + 11, 4.2, 3.0],
    [baseCx + 27, baseTop + 13, 5.0, 3.8]
  ];
  for (const [mx, my, rx, ry] of mossPuffs) {
    for (let y = Math.floor(my - ry); y <= Math.ceil(my + ry); y++) {
      for (let x = Math.floor(mx - rx); x <= Math.ceil(mx + rx); x++) {
        const u = (x - mx) / rx, v = (y - my) / ry;
        if (u * u + v * v <= 1) {
          const tex = smoothNoise(x * 0.4, y * 0.4);
          pS(x, y, ramp(MOSS, 0.56 - u * 0.22 - v * 0.34 + (tex - 0.5) * 0.24, 0.5));
        }
      }
    }
  }

  // Side wooden water spout jutting right
  rectS(112, baseTop + 9, 24, 7, (x, y) => {
    const dy = y - (baseTop + 9);
    const l = dy === 0 ? 0.80 : (dy <= 2 ? 0.58 : (dy >= 6 ? 0.14 : 0.38));
    return ramp(WOOD, l + (smoothNoise(x * 0.15, y * 0.4) - 0.5) * 0.1, 0.5);
  });
  // Small dark spout bore opening on right tip
  rectS(134, baseTop + 11, 2, 3, WATER[0]);

  const colBuf = new Uint32Array(size * size);
  const tagBuf = new Uint8Array(size * size);

  function pF(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    colBuf[yi * size + xi] = col;
    tagBuf[yi * size + xi] = 1;
  }
  function polyF(pts, fn) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        const px = i + 0.5, py = j + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) pF(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function lineF(x0, y0, x1, y1, r, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          if (Math.hypot(ox, oy) <= r) pF(cx + ox, cy + oy, col);
        }
      }
    }
  }

  return function(frame = 0) {
    colBuf.set(bgCol);
    tagBuf.set(bgTag);
    data.fill(0);

    const t = frame % 36;
    const spin = (t / 36) * Math.PI * 2;
    const pumpY = Math.round(Math.sin(spin) * 3.0);
    const tailNod = Math.sin(spin * 2) * 1.4;

    // 1. Directional crimson rudder tail vane with cream stripe behind wind wheel hub
    polyF([[84, 48], [131, 31 + tailNod], [136, 51 + tailNod], [125, 57 + tailNod], [84, 56]], (x, y) => {
      if (y > 41 + tailNod && y < 44 + tailNod && x > 98) return TAIL[5];
      return ramp(TAIL.slice(0, 5), 0.72 - (y - 31) * 0.022 - (x - 84) * 0.004, 0.5);
    });
    lineF(84, 52, 130, 48 + tailNod, 1.5, WOOD[1]);

    // 2. Central vertical steel pump pipe & reciprocating rod
    for (let y = 52; y < baseTop + 7; y++) {
      for (let x = 79; x <= 85; x++) {
        const u = (x - 79) / 6;
        pF(x, y, ramp(STEEL, 0.24 + (1 - Math.abs(u - 0.35)) * 0.44, 0.5));
      }
    }
    for (let y = 52 + pumpY; y < baseTop + 6; y++) {
      pF(81, y, STEEL[6]);
      pF(82, y, STEEL[7]);
    }

    // 3. Shimmering water pool inside upper stone well rim
    for (let y = baseTop - 1; y <= baseTop + 6; y++) {
      for (let x = baseCx - 31; x <= baseCx + 31; x++) {
        const dx = (x - baseCx) / 31, dy = (y - (baseTop + 2.5)) / 5.5;
        if (dx * dx + dy * dy <= 1) {
          const rip = Math.sin((x - baseCx) * 0.28 - spin * 3) > 0.48;
          pF(x, y, rip ? WATER[3] : (dx < 0 ? WATER[2] : WATER[1]));
        }
      }
    }

    // 4. Sparkling trickling water stream & drops falling from right spout
    const dropA = (t % 18) / 18;
    const dropB = ((t + 9) % 18) / 18;
    for (let k = 0; k < 5; k++) pF(136, baseTop + 12 + k, k < 2 ? WATER[4] : WATER[2]);
    lineF(136, baseTop + 16 + dropA * 18, 136, baseTop + 18 + dropA * 18, 1.5, WATER[3]);
    pF(136, baseTop + 16 + dropA * 18, WATER[4]);
    lineF(138, baseTop + 16 + dropB * 15, 138, baseTop + 17 + dropB * 15, 1.1, WATER[2]);

    // 5. Spinning 12-blade brushed silver wind wheel centered at (77, 49)
    const wx = 77, wy = 49, wr = 32.5;
    for (let k = 0; k < 12; k++) {
      const a = spin + (k / 12) * Math.PI * 2;
      const a2 = a + 0.36;
      const ca1 = Math.cos(a), sa1 = Math.sin(a);
      const ca2 = Math.cos(a2), sa2 = Math.sin(a2);
      const caM = Math.cos(a + 0.16), saM = Math.sin(a + 0.16);
      const l = clamp(0.54 - 0.34 * caM - 0.38 * saM, 0.14, 0.96);
      const bCol = ramp(STEEL, l, 0.5);
      polyF([
        [wx + ca1 * 8.5, wy + sa1 * 8.5],
        [wx + Math.cos(a - 0.05) * wr, wy + Math.sin(a - 0.05) * wr],
        [wx + ca2 * wr, wy + sa2 * wr],
        [wx + Math.cos(a2 - 0.07) * 9.5, wy + Math.sin(a2 - 0.07) * 9.5]
      ], bCol);
      lineF(wx + ca1 * 9, wy + sa1 * 9, wx + ca1 * (wr - 1), wy + sa1 * (wr - 1), 0.7, STEEL[0]);
      lineF(wx + ca2 * 9, wy + sa2 * 9, wx + ca2 * (wr - 1), wy + sa2 * (wr - 1), 0.6, STEEL[Math.min(7, Math.floor(l * 7) + 1)]);
    }
    // Concentric riveted outer & inner steel reinforcement hoops
    for (let s = 0; s < 130; s++) {
      const a = (s / 130) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const rc = (ca + sa < -0.2) ? STEEL[6] : STEEL[2];
      pF(wx + ca * (wr - 0.5), wy + sa * (wr - 0.5), rc);
      pF(wx + ca * (wr - 1.5), wy + sa * (wr - 1.5), STEEL[1]);
      pF(wx + ca * 19.0, wy + sa * 19.0, STEEL[0]);
      pF(wx + ca * 20.0, wy + sa * 20.0, (ca + sa < 0) ? STEEL[5] : STEEL[3]);
    }
    // Gleaming central gear hub cap
    for (let y = Math.floor(wy - 9); y <= Math.ceil(wy + 9); y++) {
      for (let x = Math.floor(wx - 9); x <= Math.ceil(wx + 9); x++) {
        const u = (x + 0.5 - wx) / 8.5, v = (y + 0.5 - wy) / 8.5;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.76) pF(x, y, STEEL[0]);
        else pF(x, y, ramp(STEEL, 0.62 - u * 0.30 - v * 0.36, bayer[y & 3][x & 3] / 16));
      }
    }
    pF(wx - 2, wy - 2, STEEL[7]);
    pF(wx - 1, wy - 2, STEEL[7]);

    // Selective dark slate-plum outline
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (colBuf[i]) {
          data[i] = colBuf[i];
          continue;
        }
        if (tagBuf[i - 1] || tagBuf[i + 1] || tagBuf[i - size] || tagBuf[i + size]) {
          data[i] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_millstone_well_hi;
}
]);
