window.pixelBatch("9091-mono",[
function(){
const body_open_hand_mono = (() => {
  // 開いた手のひら 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  function capsule(x, y, x0, y0, x1, y1, r0, r1) {
    const ax = x1 - x0, ay = y1 - y0;
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1), 0, 1);
    const r = r0 + (r1 - r0) * t;
    return Math.hypot(x - (x0 + ax * t), y - (y0 + ay * t)) - r;
  }

  function handSDF(x, y) {
    let d = capsule(x, y, 79, 98, 79, 112, 27, 21);
    d = smin(d, Math.hypot((x - 63) / 18, (y - 101) / 16) * 16 - 16, 6);
    d = smin(d, capsule(x, y, 79, 116, 79, 130, 19, 16), 5);
    d = smin(d, capsule(x, y, 56, 98, 37, 74, 10.5, 8.2), 6);
    d = smin(d, capsule(x, y, 62, 74, 54, 34, 8.6, 7.2), 4.5);
    d = smin(d, capsule(x, y, 76, 70, 76, 22, 8.8, 7.4), 4.5);
    d = smin(d, capsule(x, y, 91, 74, 98, 32, 8.4, 7.0), 4.5);
    d = smin(d, capsule(x, y, 103, 86, 116, 54, 7.6, 6.2), 4.5);
    return d;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Pre-bake hand state map: 0=empty, 1=ink line/border, 2..17=density level (0..15)
  const stateMap = new Uint8Array(N * N);
  for (let y = 10; y < N - 10; y++) {
    for (let x = 16; x < N - 16; x++) {
      const d = handSDF(x, y);
      if (d > 0) continue;
      const idx = y * N + x;
      const rimW = y > 118 ? 3.2 : 2.6;
      if (d > -rimW) {
        stateMap[idx] = 1;
        continue;
      }
      const cLife = Math.abs(Math.hypot(x - 48, y - 110) - 27) < 0.9 && x > 60 && x < 76 && y > 88 && y < 118;
      const cHead = distSeg(x, y, 60, 88, 92, 92) < 0.85;
      const cHeart = distSeg(x, y, 74, 80, 102, 82) < 0.85;
      const cWrist = Math.abs(y - 121) < 0.85 && Math.abs(x - 79) < 15;
      const cKnuckle =
        (distSeg(x, y, 55, 52, 62, 51) < 0.75) ||
        (distSeg(x, y, 72, 46, 80, 46) < 0.75) ||
        (distSeg(x, y, 90, 52, 97, 53) < 0.75) ||
        (distSeg(x, y, 105, 68, 112, 70) < 0.75) ||
        (distSeg(x, y, 43, 84, 50, 80) < 0.75);
      if (cLife || cHead || cHeart || cWrist || cKnuckle) {
        stateMap[idx] = 1;
        continue;
      }
      const gx = handSDF(x + 1.5, y) - handSDF(x - 1.5, y);
      const gy = handSDF(x, y + 1.5) - handSDF(x, y - 1.5);
      const gLen = Math.hypot(gx, gy) || 1;
      const nx = gx / gLen, ny = gy / gLen;
      const lit = clamp(0.68 - nx * 0.42 - ny * 0.25 + (x < 78 ? 0.1 : -0.1), 0, 1);
      const palmGlow = Math.hypot(x - 77, y - 98) < 14 ? 0.16 : 0;
      const thumbCrease = Math.hypot(x - 61, y - 88) < 7.5 ? 0.26 : 0;
      const wristShade = y > 121 ? 0.26 : 0;
      const dens = clamp((1 - lit) * 0.72 + thumbCrease + wristShade - palmGlow, 0.04, 0.72);
      stateMap[idx] = 2 + Math.round(dens * 15);
    }
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const ang = Math.sin(ph) * 0.21;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const PX = 78, PY = 132;
    buf.fill(0);

    for (let y = 10; y < N - 12; y++) {
      const dy = y - PY;
      const baseLx = dy * sa + 78.5;
      const baseLy = dy * ca + 132.5;
      const row = y * N;
      const bRow = (y & 3) * 4;
      for (let x = 14; x < N - 14; x++) {
        const dx = x - PX;
        const lx = (dx * ca + baseLx) | 0;
        const ly = (-dx * sa + baseLy) | 0;
        if (lx < 0 || ly < 0 || lx >= N || ly >= N) continue;
        const st = stateMap[ly * N + lx];
        if (!st) continue;
        if (st === 1) buf[row + x] = 1;
        else buf[row + x] = (BM[bRow + (x & 3)] < st - 2) ? 1 : 2;
      }
    }

    const waveAmt = Math.abs(Math.sin(ph));
    if (waveAmt > 0.45) {
      const side = Math.sin(ph) > 0 ? 1 : -1;
      for (let arcIdx = 0; arcIdx < 2; arcIdx++) {
        const rad = 52 + arcIdx * 7;
        for (let k = -8; k <= 8; k++) {
          const a = -Math.PI * 0.5 + side * 0.58 + k * 0.036;
          dot(PX + Math.cos(a) * (rad + 20), PY + Math.sin(a) * (rad + 40), 1);
        }
      }
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_open_hand_mono;
},
function(){
const body_white_tooth_mono = (() => {
  // ピカピカの歯 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  function capsule(x, y, x0, y0, x1, y1, r0, r1) {
    const ax = x1 - x0, ay = y1 - y0;
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1), 0, 1);
    const r = r0 + (r1 - r0) * t;
    return Math.hypot(x - (x0 + ax * t), y - (y0 + ay * t)) - r;
  }

  // Iconic plump smiling molar tooth with TWO unmistakable rounded roots!
  function toothSDF(x, y) {
    // Broad soft double-cusp crown
    const cuspL = Math.hypot((x - 53) / 30, (y - 49) / 28) * 28 - 28;
    const cuspR = Math.hypot((x - 103) / 30, (y - 49) / 28) * 28 - 28;
    let dCrown = smin(cuspL, cuspR, 12);
    // Taper smoothly down the upper cheek sides to waist
    const midL = capsule(x, y, 42, 54, 48, 86, 17, 16);
    const midR = capsule(x, y, 114, 54, 108, 86, 17, 16);
    const centerFill = capsule(x, y, 78, 52, 78, 78, 30, 26);
    dCrown = smin(dCrown, Math.min(centerFill, smin(midL, midR, 6)), 7);
    // Subtle scalloped valley dip between upper cusps
    const topDip = Math.hypot((x - 78) / 15, (y - 16) / 12) * 12 - 12;
    dCrown = Math.max(dCrown, -topDip - 2.0);

    // Two distinct sturdy tapered roots with crisp arched gap between them!
    const rootL = capsule(x, y, 54, 82, 52, 129, 20, 11);
    const rootR = capsule(x, y, 102, 82, 104, 129, 20, 11);
    let d = smin(dCrown, Math.min(rootL, rootR), 4.0);
    // Carve unmistakable clean archway between the two roots
    const cleft = capsule(x, y, 78, 104, 78, 146, 10.5, 13.5);
    d = Math.max(d, -cleft - 0.6);
    return d;
  }

  for (let y = 14; y < N - 12; y++) {
    for (let x = 16; x < N - 16; x++) {
      const d = toothSDF(x, y);
      if (d > 0) continue;
      const idx = y * N + x;

      // Bold crisp ink silhouette (slightly thicker along undersides & root arch)
      const rimW = (y > 96 || (Math.abs(x - 78) < 15 && y > 92)) ? 3.5 : 3.0;
      if (d > -rimW) {
        base[idx] = 1;
        continue;
      }

      // Delicate smile-like crown dimple contour curve near top cusp saddle
      if (y > 33 && y < 48 && Math.abs(x - 78) < 18) {
        const arcY = 40 - Math.pow((x - 78) / 18, 2) * 4.5;
        if (Math.abs(y - arcY) < 0.9) {
          base[idx] = 1;
          continue;
        }
      }

      // Pure porcelain shading: vast luminous white face + crisp glossy enamel rim & cool right stipple!
      const gx = toothSDF(x + 2, y) - toothSDF(x - 2, y);
      const gy = toothSDF(x, y + 2) - toothSDF(x, y - 2);
      const gLen = Math.hypot(gx, gy) || 1;
      const nx = gx / gLen, ny = gy / gLen;

      // Glossy specular pill highlights on left cusp
      const hlL = Math.hypot((x - 42) / 7.5, (y - 52) / 17) < 1.0;
      const hlDot = Math.hypot(x - 43, y - 78) < 3.6;
      if (hlL || hlDot) {
        base[idx] = 2;
        continue;
      }

      const rightSh = clamp((x - 84) / 40, 0, 1) * 0.34;
      const rimSh = clamp(nx * 0.30 + ny * 0.24, 0, 0.36);
      const rootSh = y > 98 ? clamp((y - 98) / 36, 0, 1) * 0.24 : 0;
      const valleySh = Math.hypot((x - 78) / 17, (y - 32) / 11) < 1 ? 0.14 : 0;
      // Subtle cool rim inside right side of left root so twin roots feel super 3D!
      const innerRootSh = (x > 60 && x < 72 && y > 95) ? 0.28 : 0;

      const dens = clamp(rightSh + rimSh * 0.55 + rootSh + valleySh + innerRootSh - 0.14, 0, 0.56);
      base[idx] = bayer(x, y) < dens ? 1 : 2;
    }
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    dot(cx - r - 2, cy, 1); dot(cx + r + 2, cy, 1);
    dot(cx, cy - r - 2, 1); dot(cx, cy + r + 2, 1);
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) dot(cx + i, cy + j, 1);
      }
    }
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
    if (r >= 4) {
      dot(cx - 1, cy - 1, 2); dot(cx + 1, cy - 1, 2);
      dot(cx - 1, cy + 1, 2); dot(cx + 1, cy + 1, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const stars = [
    [40, 42, 0, 10.0],
    [110, 56, 15, 8.2],
    [54, 114, 30, 7.2]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);

    const sheenPos = -44 + f * 4.0;
    for (let y = 26; y < 98; y++) {
      for (let x = 24; x < 128; x++) {
        const idx = y * N + x;
        if (base[idx] === 1 && y < 96 && bayer(x, y) < 0.72) {
          if (Math.abs((x - 78) + (y - 60) * 0.7 - sheenPos) < 4.5 && x > 30 && x < 122) {
            buf[idx] = 2;
          }
        }
      }
    }

    for (const [sx, sy, lag, maxR] of stars) {
      const p = pulse((f - lag + 48) % 48, 0, 5, 9, 16);
      const r = Math.round(maxR * p);
      if (r >= 2) sparkle(sx, sy, r);
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_white_tooth_mono;
},
function(){
const body_brain_idea_mono = (() => {
  // ひらめく脳 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  const LOBES = [
    [-19, -20, 18], [-32, -8, 17], [-34, 10, 16], [-23, 22, 16], [-11, 18, 15],
    [-15, -4, 18], [-12, -25, 13]
  ];

  function brainSDF(lx, ly) {
    const ax = Math.abs(lx);
    let d = 999;
    for (const [cx, cy, r] of LOBES) {
      d = smin(d, Math.hypot(ax + cx, ly - cy) - r, 5.5);
    }
    const cleftTop = Math.hypot(lx / 5.5, (ly + 36) / 12) * 5.5 - 5.5;
    const cleftBot = Math.hypot(lx / 5.5, (ly - 36) / 11) * 5.5 - 5.5;
    d = Math.max(d, -cleftTop - 0.5);
    d = Math.max(d, -cleftBot - 0.5);
    const stem = Math.max(Math.abs(lx) - 8.5, Math.max(ly - 42, 24 - ly));
    return smin(d, stem, 2.0);
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function sulcusDist(ax, ly) {
    const curves = [
      [[8, -22], [18, -20], [22, -12]],
      [[10, -8], [22, -6], [30, 0]],
      [[16, 4], [27, 8], [24, 18]],
      [[8, 12], [15, 16], [19, 25]],
      [[24, -18], [32, -14], [36, -6]],
      [[14, -28], [13, -15]],
      [[26, 2], [35, 6]]
    ];
    let md = 999;
    for (const c of curves) {
      for (let i = 1; i < c.length; i++) {
        const d = distSeg(ax, ly, c[i - 1][0], c[i - 1][1], c[i][0], c[i][1]);
        if (d < md) md = d;
      }
    }
    return md;
  }

  // Pre-bake brain template (0=empty, 1=ink, 2=white, 3..18=bayer threshold 0..15, 19=stem hatch)
  const TW = 112, TH = 98;
  const OX = 22, OY = 44;
  const brainMap = new Uint8Array(TW * TH);
  for (let j = 0; j < TH; j++) {
    const ly = (OY + j) - 92;
    for (let i = 0; i < TW; i++) {
      const lx = (OX + i) - 78;
      const d = brainSDF(lx, ly);
      if (d > 0) continue;
      const ti = j * TW + i;
      const rimW = ly > 20 ? 3.1 : 2.6;
      if (d > -rimW || (Math.abs(lx) < 1.55 && ly < 29)) {
        brainMap[ti] = 1;
        continue;
      }
      const sd = sulcusDist(Math.abs(lx), ly);
      if (sd < 1.45 && ly < 28) {
        brainMap[ti] = 1;
        continue;
      }
      if (ly > 29) {
        brainMap[ti] = lx < 3 ? 19 : 1;
        continue;
      }
      if (ly < -12 && sd > 4.2 && sd < 6.5) {
        brainMap[ti] = 2;
        continue;
      }
      const foldShade = sd < 4.5 ? (1 - sd / 4.5) * 0.28 : 0;
      const rimShade = clamp((ly + 18) / 48, 0, 1) * 0.28 + clamp(Math.abs(lx) / 48, 0, 1) * 0.14;
      const centerCrease = Math.abs(lx) < 6.0 ? (1 - Math.abs(lx) / 6.0) * 0.26 : 0;
      const topGlow = (ly < -14 && lx < 22 && lx > -26) ? -0.14 : 0;
      const dens = clamp(0.12 + rimShade + foldShade + centerCrease + topGlow, 0.04, 0.72);
      brainMap[ti] = 3 + Math.round(dens * 15);
    }
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function thickLine(x0, y0, x1, y1, r, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const ri = Math.ceil(r), r2 = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r2) dot(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawIdeaStar(cx, cy, r, pulseAmt) {
    const R = Math.round(r * (0.85 + pulseAmt * 0.25));
    const sqR = Math.sqrt(R + 0.5);
    for (let y = cy - R - 3; y <= cy + R + 3; y++) {
      const sdy = Math.sqrt(Math.abs(y - cy));
      for (let x = cx - R - 3; x <= cx + R + 3; x++) {
        const s = (Math.sqrt(Math.abs(x - cx)) + sdy) / sqR;
        if (s <= 1.24) {
          dot(x, y, s > 0.98 ? 1 : (s > 0.72 && (x > cx || y > cy) && bayer(x, y) < 0.35 ? 1 : 2));
        }
      }
    }
    const rayLen = Math.round(5 + pulseAmt * 5);
    const rayGap = R + 4;
    for (let i = 0; i < 8; i++) {
      if (i % 2 === 0 && i !== 2) continue;
      const a = -Math.PI * 0.5 + i * Math.PI / 4;
      const x0 = cx + Math.cos(a) * rayGap, y0 = cy + Math.sin(a) * rayGap;
      const x1 = cx + Math.cos(a) * (rayGap + rayLen), y1 = cy + Math.sin(a) * (rayGap + rayLen);
      if (y0 > 8 && y1 > 8 && y1 < cy + 16) thickLine(x0, y0, x1, y1, 1.3, 1);
    }
  }

  function sparkleMini(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const swell = 1.0 + Math.sin(ph) * 0.045;
    const invS = 1 / swell;
    const ideaPulse = 0.5 + 0.5 * Math.sin(ph * 2 - 0.6);
    buf.fill(0);

    for (let y = 40; y < 146; y++) {
      const sj = Math.round(92 + (y - 92) * invS - OY);
      if (sj < 0 || sj >= TH) continue;
      const sRow = sj * TW;
      const dRow = y * N;
      const bRow = (y & 3) * 4;
      for (let x = 20; x < 136; x++) {
        const si = Math.round(78 + (x - 78) * invS - OX);
        if (si < 0 || si >= TW) continue;
        const st = brainMap[sRow + si];
        if (!st) continue;
        if (st === 1) buf[dRow + x] = 1;
        else if (st === 2) buf[dRow + x] = 2;
        else if (st === 19) buf[dRow + x] = ((x + y) % 3 === 0) ? 2 : 1;
        else buf[dRow + x] = (BM[bRow + (x & 3)] < st - 3) ? 1 : 2;
      }
    }

    drawIdeaStar(78, 34, 15, ideaPulse);

    const r1 = Math.round(5.0 * pulse(f, 0, 5, 9, 15));
    if (r1 >= 2) sparkleMini(38, 34, r1);
    const r2 = Math.round(4.6 * pulse(f, 16, 21, 25, 31));
    if (r2 >= 2) sparkleMini(118, 36, r2);
    const r3 = Math.round(4.2 * pulse(f, 32, 37, 40, 46));
    if (r3 >= 2) sparkleMini(106, 20, r3);

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_brain_idea_mono;
},
function(){
const body_lungs_breath_mono = (() => {
  // 深呼吸の肺 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  function capsule(x, y, x0, y0, x1, y1, r0, r1) {
    const ax = x1 - x0, ay = y1 - y0;
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay || 1), 0, 1);
    const r = r0 + (r1 - r0) * t;
    return Math.hypot(x - (x0 + ax * t), y - (y0 + ay * t)) - r;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Pre-bake trachea static layer!
  const tracheaLayer = new Uint8Array(N * N);
  for (let y = 18; y < 86; y++) {
    for (let x = 44; x < 112; x++) {
      const dMain = Math.abs(x - 78) - 7.8;
      const dLeft = capsule(x, y, 78, 57, 57, 74, 6.2, 5.2);
      const dRight = capsule(x, y, 78, 57, 99, 74, 6.2, 5.2);
      const d = smin(Math.max(dMain, Math.max(21 - y, y - 59)), smin(dLeft, dRight, 3), 3.5);
      if (d > 0) continue;
      const idx = y * N + x;
      if (d > -2.3 || y < 23 || (y < 58 && Math.abs(x - 78) < 6.0 && (y % 6 === 0))) {
        tracheaLayer[idx] = 1;
        continue;
      }
      const vn = (x - 78) / 7.8;
      tracheaLayer[idx] = vn < -0.15 ? 2 : (bayer(x, y) < (0.28 + vn * 0.42) ? 1 : 2);
    }
  }

  // Pre-bake single symmetric lung lobe template in local (ox: -36..38, oy: -48..50)
  const LW = 76, LH = 98;
  const LOX = -36, LOY = -48;
  const lobeMap = new Uint8Array(LW * LH); // 0=empty, 1=ink, 2=white, 3..18=bayer, 19=lower hatch
  for (let j = 0; j < LH; j++) {
    const oy = LOY + j;
    for (let i = 0; i < LW; i++) {
      const ox = LOX + i;
      let d = capsule(ox, oy, -7, -26, 8, 22, 16, 22);
      const baseCut = Math.hypot((ox + 2) / 36, (oy - 54) / 24) * 24 - 24;
      d = smin(d, Math.hypot((ox + 10) / 13, (oy - 14) / 18) * 13 - 13, 6);
      d = Math.max(d, -baseCut - 1.5);
      if (d > 0) continue;

      const li = j * LW + i;
      const sx = ox + 36;
      const rimW = oy > 16 ? 3.2 : 2.6;
      if (d > -rimW || distSeg(sx, oy, 16, -2, 46, 8) < 0.95) {
        lobeMap[li] = 1;
        continue;
      }
      if (distSeg(sx, oy, 22, -14, 34, -8) < 0.72 || distSeg(sx, oy, 28, -11, 36, 12) < 0.72) {
        lobeMap[li] = 1;
        continue;
      }
      if (Math.hypot((sx - 27) / 9, (oy + 16) / 14) < 1.0) {
        lobeMap[li] = 2;
        continue;
      }
      const light = clamp(0.72 - (sx - 26) / 48 * 0.35 - oy / 68 * 0.38, 0, 1);
      if (light > 0.62) lobeMap[li] = 3 + 2;
      else if (light > 0.34) lobeMap[li] = 3 + Math.round((0.28 + (0.62 - light) * 1.1) * 15);
      else lobeMap[li] = oy > 16 ? 19 : 3 + 11;
    }
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const breath = 0.5 + 0.5 * Math.sin(ph - 0.8);
    const sc = 1.0 + breath * 0.14;
    const invS = 1 / sc;
    const shiftX = 36 + breath * 3.5;
    const shiftY = 90 + breath * 2.5;

    buf.set(tracheaLayer);

    for (let y = 34; y < 144; y++) {
      const sj = Math.round((y - shiftY) * invS - LOY);
      if (sj < 0 || sj >= LH) continue;
      const sRow = sj * LW;
      const dRow = y * N;
      const bRow = (y & 3) * 4;
      for (const side of [-1, 1]) {
        const xStart = side < 0 ? 12 : 78;
        const xEnd = side < 0 ? 78 : 144;
        for (let x = xStart; x < xEnd; x++) {
          const sx = (x - 78) * side;
          const si = Math.round((sx - shiftX) * invS - LOX);
          if (si < 0 || si >= LW) continue;
          const st = lobeMap[sRow + si];
          if (!st) continue;
          if (st === 1) buf[dRow + x] = 1;
          else if (st === 2) buf[dRow + x] = 2;
          else if (st === 19) buf[dRow + x] = (((x + y) % 3 === 0) && BM[bRow + (x & 3)] < 12) ? 2 : 1;
          else buf[dRow + x] = BM[bRow + (x & 3)] < st - 3 ? 1 : 2;
        }
      }
    }

    const airShift = Math.round(breath * 4);
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        dot(78 + side * (5 + k * 1.4), 16 - airShift - k * 1.2, 1);
      }
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_lungs_breath_mono;
},
function(){
const body_footprint_pair_mono = (() => {
  // 素足の足跡 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  function ellDist(x, y, cx, cy, rx, ry) {
    return (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1.0) * Math.min(rx, ry);
  }

  // Pre-bake single canonical footprint template (local lx: -24..32, ly: -50..48)
  const FW = 58, FH = 100;
  const FOX = -24, FOY = -50;
  const footMap = new Uint8Array(FW * FH); // 0=empty, 1=ink, 2..17=bayer density (0..15)
  const toes = [
    [-11.5, -36, 7.6, 10.2],
    [1.2, -37.5, 5.2, 7.8],
    [10.8, -33.5, 4.6, 6.8],
    [18.2, -26.5, 4.0, 5.8],
    [23.2, -17.5, 3.4, 4.9]
  ];
  for (let j = 0; j < FH; j++) {
    const ly = FOY + j;
    for (let i = 0; i < FW; i++) {
      const lx = FOX + i;
      const ball = ellDist(lx, ly, 3.5, -10.5, 19.5, 17.5);
      const outerMid = ellDist(lx, ly, 9.5, 9.0, 11.5, 18.0);
      const heel = ellDist(lx, ly, 1.5, 29.0, 14.0, 15.0);
      let dSole = smin(smin(ball, outerMid, 6), heel, 6);
      const archCut = ellDist(lx, ly, -19.0, 12.0, 15.5, 16.5);
      dSole = Math.max(dSole, -archCut - 1.2);

      let dToe = 999;
      let hitToe = null;
      for (const t of toes) {
        const td = ellDist(lx, ly, t[0], t[1], t[2], t[3]);
        if (td < dToe) { dToe = td; hitToe = t; }
      }
      const d = Math.min(dSole, dToe);
      if (d > 0) continue;

      const fi = j * FW + i;
      if (d > -2.6) { footMap[fi] = 1; continue; }

      let dens = 0.3;
      if (dToe < dSole && hitToe) {
        const [tx, ty, rx, ry] = hitToe;
        const hl = Math.hypot((lx - (tx - 1.2)) / (rx * 0.55), (ly - (ty - 1.5)) / (ry * 0.55)) < 1;
        dens = hl ? 0.08 : clamp(0.28 + ((ly - ty) / ry) * 0.25, 0.08, 0.62);
      } else {
        const ballHL = Math.hypot((lx - 2) / 9, (ly + 11) / 8) < 1;
        const heelHL = Math.hypot((lx - 1) / 6.5, (ly - 29) / 7) < 1;
        dens = (ballHL || heelHL) ? 0.14 : (dSole > -6.5 ? 0.52 : clamp(0.32 + (ly / 90) * 0.2, 0.12, 0.62));
      }
      footMap[fi] = 2 + Math.round(dens * 15);
    }
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
  }

  function drawFoot(cx, cy, side, ang, sc, liftPop) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const invS = 1 / sc;
    const R = Math.ceil(56 * sc);
    const y0 = Math.max(8, Math.floor(cy - R));
    const y1 = Math.min(N - 9, Math.ceil(cy + R));
    const x0 = Math.max(8, Math.floor(cx - R));
    const x1 = Math.min(N - 9, Math.ceil(cx + R));
    const brightShift = Math.round(liftPop * 2.2);

    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * invS;
      const dRow = y * N;
      const bRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * invS;
        const si = Math.round((dx * ca + dy * sa) * side - FOX);
        const sj = Math.round((-dx * sa + dy * ca) - FOY);
        if (si < 0 || si >= FW || sj < 0 || sj >= FH) continue;
        const st = footMap[sj * FW + si];
        if (!st) continue;
        if (st === 1) buf[dRow + x] = 1;
        else {
          const thr = Math.max(0, st - 2 - brightShift);
          buf[dRow + x] = BM[bRow + (x & 3)] < thr ? 1 : 2;
        }
      }
    }
  }

  function pulse(t, center, width) {
    const d = Math.abs(t - center);
    if (d >= width) return 0;
    const u = 1 - d / width;
    return u * u * (3 - 2 * u);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const popL = pulse(f, 12, 10);
    const popR = pulse(f, 36, 10);
    buf.fill(0);

    if (popL > 0.15 && popL < 0.7) {
      for (let i = -8; i <= 8; i += 4) dot(50 + i, 122, 1);
    }
    if (popR > 0.15 && popR < 0.7) {
      for (let i = -8; i <= 8; i += 4) dot(106 + i, 134, 1);
    }

    drawFoot(50, 74 - Math.round(popL * 5), -1, -0.18, 1.0 + popL * 0.075, popL);
    drawFoot(106, 86 - Math.round(popR * 5), 1, 0.18, 1.0 + popR * 0.075, popR);

    if (popL > 0.25) sparkle(30, 32, Math.round(popL * 6));
    if (popR > 0.25) sparkle(128, 44, Math.round(popR * 6));

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_footprint_pair_mono;
},
function(){
const sci_test_tube_rack_mono = (() => {
  // 試験管立て 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function fillRectBorder(x0, y0, x1, y1, fillFn, border = 2) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x < x0 + border || x > x1 - border || y < y0 + border || y > y1 - border) {
          buf[y * N + x] = 1;
        } else {
          buf[y * N + x] = fillFn(x, y);
        }
      }
    }
  }

  // Tube centers & distinct 1-bit liquid tones (red, blue, green feel!)
  const TUBES = [
    { cx: 48, liqTop: 74, mode: 0, phase: 0 },
    { cx: 78, liqTop: 68, mode: 1, phase: 1.9 },
    { cx: 108, liqTop: 78, mode: 2, phase: 3.7 }
  ];

  function drawTubeBubble(cx, cy, r) {
    for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
      for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.0) dot(cx + dx, cy + dy, d > r - 0.15 ? 1 : 2);
      }
    }
  }

  function drawTube(t, f, ph) {
    const cx = t.cx;
    const hw = 10.5;
    const topY = 26, botY = 114;

    // 1) Glass body (y: topY..botY with hemispherical bottom!)
    for (let y = topY; y <= botY + hw + 2; y++) {
      for (let x = Math.floor(cx - hw - 4); x <= Math.ceil(cx + hw + 4); x++) {
        const dx = x - cx;
        let inside = false;
        let distRim = 0;

        if (y <= botY) {
          if (Math.abs(dx) <= hw) {
            inside = true;
            distRim = hw - Math.abs(dx);
          }
        } else {
          const dy = y - botY;
          const r = Math.hypot(dx, dy);
          if (r <= hw) {
            inside = true;
            distRim = hw - r;
          }
        }

        if (!inside) continue;
        const idx = y * N + x;

        // Bold glass rim outline
        if (distRim < 2.0) {
          buf[idx] = 1;
          continue;
        }

        // Dynamic sloshing meniscus height!
        const surfY = t.liqTop + Math.sin(ph * 2 + t.phase + dx * 0.25) * 1.6;

        if (y >= surfY) {
          // Bright crisp meniscus ellipse rim!
          if (Math.abs(y - surfY) < 2.2) {
            buf[idx] = 2;
            continue;
          }
          if (Math.abs(y - surfY) < 3.4 && distRim > 2.2) {
            buf[idx] = 1;
            continue;
          }
          // Vertical crisp specular glass reflection stripe right down left side!
          if (dx >= -6.8 && dx <= -3.8 && y < botY + 2) {
            buf[idx] = 2;
            continue;
          }
          // Subtle right edge reflection
          if (dx >= 6.4 && dx <= 7.6 && bayer(x, y) < 0.72) {
            buf[idx] = 2;
            continue;
          }

          // Three distinct liquid textures (red / blue / green!)
          const un = (dx + hw) / (hw * 2);
          if (t.mode === 0) {
            // Left tube (red): rich dark cross-hatch liquid
            const h = ((x + y) % 3 === 0) && bayer(x, y) < 0.65;
            buf[idx] = (h && un < 0.65) || bayer(x, y) < 0.14 ? 2 : 1;
          } else if (t.mode === 1) {
            // Center tube (blue): bright luminous Bayer stipple gradient
            const dens = 0.26 + un * 0.34;
            buf[idx] = bayer(x, y) < dens ? 1 : 2;
          } else {
            // Right tube (green): crisp diagonal woodcut stripes
            const stripe = ((x - y + 400) % 4 === 0);
            buf[idx] = stripe || bayer(x, y) < 0.28 + un * 0.25 ? 1 : 2;
          }
        } else {
          // Empty upper glass tube with glossy vertical highlight!
          if (dx >= -6.8 && dx <= -3.8) {
            buf[idx] = 2;
          } else if (dx >= 5.2 && dx <= 7.8) {
            buf[idx] = bayer(x, y) < 0.22 ? 1 : 2;
          } else {
            buf[idx] = bayer(x, y) < 0.06 ? 1 : 2;
          }
        }
      }
    }

    // 2) Flared rolled glass lip rim at very top of tube
    for (let y = topY - 4; y <= topY + 2; y++) {
      for (let x = Math.floor(cx - hw - 4); x <= Math.ceil(cx + hw + 4); x++) {
        const dx = x - cx;
        const d = Math.hypot(dx / (hw + 3.2), (y - (topY - 1)) / 3.4);
        if (d <= 1.0) {
          buf[y * N + x] = (d > 0.62 || (y > topY && Math.abs(dx) < hw)) ? 1 : 2;
        }
      }
    }

    // 3) Rising lively bubbles inside each liquid!
    const travel = (botY + 3) - (t.liqTop + 4);
    for (let b = 0; b < 3; b++) {
      const p = ((f / 48) + t.phase * 0.17 + b * 0.33) % 1.0;
      const by = (botY + 2) - p * travel;
      const bx = cx + Math.sin(p * Math.PI * 4 + b * 2) * 3.8;
      if (by > t.liqTop + 2) {
        drawTubeBubble(bx, by, b === 0 ? 2.4 : 1.7);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    buf.fill(0);

    // 1) Back upper wood cross-bar behind tubes (gives crisp 3D pass-through!)
    fillRectBorder(22, 46, 134, 53, (x, y) => {
      const grain = (y % 4 === 0) && bayer(x, y) < 0.7;
      return grain ? 1 : (bayer(x, y) < 0.42 ? 1 : 2);
    }, 2);

    // 2) Back vertical edge of wooden base plate
    fillRectBorder(20, 114, 136, 122, (x, y) => bayer(x, y) < 0.36 ? 1 : 2, 2);

    // 3) Three upright glass test tubes with distinct liquids & rising bubbles
    for (const t of TUBES) drawTube(t, f, ph);

    // 4) Front wooden side pillars overlapping outer frame
    for (const [x0, x1] of [[22, 31], [125, 134]]) {
      fillRectBorder(x0, 44, x1, 123, (x, y) => {
        const grain = (x - x0) === 4 && (y % 9 < 5);
        const rightSide = x > (x0 + x1) * 0.5;
        if (grain) return 1;
        return bayer(x, y) < (rightSide ? 0.52 : 0.22) ? 1 : 2;
      }, 2);
    }

    // 5) Front upper wooden crossbar gripping across the front of all 3 tubes!
    fillRectBorder(18, 50, 138, 60, (x, y) => {
      if (y === 52) return 2; // bright sunlit bevel lip
      const grain = (y === 56 && x > 28 && x < 126 && (x % 14 > 2));
      if (grain) return 1;
      return bayer(x, y) < (y > 55 ? 0.48 : 0.18) ? 1 : 2;
    }, 2);

    // 6) Sturdy wooden bottom base board!
    fillRectBorder(18, 122, 138, 133, (x, y) => {
      if (y === 124) return 2;
      const hatch = ((x + y) % 4 === 0) && y > 127;
      if (hatch) return 1;
      return bayer(x, y) < (y > 127 ? 0.58 : 0.28) ? 1 : 2;
    }, 2);

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_test_tube_rack_mono;
},
function(){
const sci_glass_beaker_mono = (() => {
  // 青いビーカー 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function bubble(cx, cy, r) {
    for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
      for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.0) dot(cx + dx, cy + dy, d > r - 0.15 ? 1 : 2);
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const CX = 80;
  const HW = 40;
  const TOP_Y = 30;
  const BOT_Y = 123;
  const LIQ_Y = 64;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    buf.fill(0);

    // 1) Cylindrical beaker glass wall & rounded 3/4 bottom
    for (let y = TOP_Y; y <= BOT_Y + 13; y++) {
      for (let x = 24; x <= 130; x++) {
        const dx = x - CX;
        // Left-side flared pouring spout near the very top!
        let spout = 0;
        if (y < TOP_Y + 14 && dx < -HW + 4) {
          spout = (1 - (y - TOP_Y) / 14) * 14;
        }
        const hwLeft = HW + spout;
        const hwRight = HW + (y < TOP_Y + 6 ? 3.5 : 0);

        // Gently rounded elliptical base floor
        const botEdge = BOT_Y + Math.sqrt(Math.max(0, 1 - Math.pow(dx / HW, 2))) * 11;
        if (y > botEdge) continue;
        if (dx < -hwLeft || dx > hwRight) continue;

        const distRim = Math.min(dx + hwLeft, hwRight - dx);
        const distBot = botEdge - y;
        const idx = y * N + x;

        // Bold outer glass contour
        if (distRim < 2.6 || distBot < 2.8) {
          buf[idx] = 1;
          continue;
        }

        // Back mouth opening ellipse shadow rim
        const mouthD = Math.hypot(dx / (HW + 1), (y - (TOP_Y + 2)) / 8.5);
        if (y < TOP_Y + 11 && mouthD <= 1.0 && Math.abs(mouthD - 1.0) < 0.22) {
          buf[idx] = 1;
          continue;
        }

        // Thick glass floor refraction band at very bottom
        if (distBot < 7.8) {
          buf[idx] = (distBot < 5.0 && Math.abs(dx) < 28) ? 2 : (bayer(x, y) < 0.35 ? 1 : 2);
          continue;
        }

        // Dynamic sloshing liquid surface meniscus!
        const wave = Math.sin(ph + dx * 0.085) * 2.4 + Math.cos(ph * 2 - dx * 0.05) * 0.9;
        const surfCenter = LIQ_Y + wave;
        const ellRim = Math.sqrt(Math.max(0, 1 - Math.pow(dx / (HW - 2.6), 2))) * 6.5;
        const topSurfY = surfCenter - ellRim;
        const frontSurfY = surfCenter + ellRim;

        // Specular crisp white glass reflection band down left side
        const hlMain = dx >= -27 && dx <= -18 && y > TOP_Y + 8 && y < BOT_Y + 2;
        const hlThin = dx >= -13 && dx <= -11 && y > TOP_Y + 12 && y < BOT_Y - 2;
        const hlRight = dx >= 29 && dx <= 32 && y > TOP_Y + 12 && y < BOT_Y - 4;

        if (y >= topSurfY && y <= frontSurfY) {
          // Shimmering elliptical top liquid meniscus surface!
          const mDist = Math.hypot(dx / (HW - 2.8), (y - surfCenter) / 6.5);
          if (mDist > 0.85 && mDist <= 1.06) {
            buf[idx] = y > surfCenter ? 2 : 1; // crisp dark back rim, bright white front lip!
          } else if (hlMain || hlThin) {
            buf[idx] = 2;
          } else {
            buf[idx] = bayer(x, y) < 0.24 ? 1 : 2; // airy bright top liquid plane
          }
        } else if (y > frontSurfY) {
          // Main rich blue-feeling experiment liquid volume!
          if (hlMain || hlThin) {
            buf[idx] = 2;
          } else if (hlRight && bayer(x, y) < 0.78) {
            buf[idx] = 2;
          } else {
            const un = clamp((dx + HW) / (HW * 2), 0, 1);
            const vn = clamp((y - frontSurfY) / (BOT_Y - frontSurfY), 0, 1);
            const dens = 0.28 + un * 0.42 + vn * 0.14;
            // Subtle crisp horizontal wave hatching texture near deep right shadow
            const hLine = (y % 4 === 0) && un > 0.62;
            buf[idx] = (hLine || bayer(x, y) < dens) ? 1 : 2;
          }
        } else {
          // Clear empty glass neck above liquid
          if (hlMain || hlThin) {
            buf[idx] = 2;
          } else {
            const edgeTint = distRim < 8.5 ? 0.22 : 0.04;
            buf[idx] = bayer(x, y) < edgeTint ? 1 : 2;
          }
        }
      }
    }

    // 2) Crisp front & back rolled lip rim along top elliptical mouth (y=TOP_Y)
    for (let y = TOP_Y - 10; y <= TOP_Y + 12; y++) {
      for (let x = 24; x <= 128; x++) {
        const dx = x - CX;
        const spoutOff = dx < -HW + 10 ? clamp((-HW + 10 - dx) / 14, 0, 1) * 11 : 0;
        const d = Math.hypot((dx + spoutOff * 0.2) / (HW + 3.5 + spoutOff * 0.3), (y - TOP_Y) / 8.8);
        if (d > 0.76 && d <= 1.06) {
          buf[y * N + x] = (d > 0.91 || d < 0.82) ? 1 : 2;
        }
      }
    }

    // 3) Crisp graduation measurement tick lines on right-front glass (no numbers/text!)
    const ticks = [
      [54, 18], [66, 11], [78, 18], [90, 11], [102, 18], [114, 11]
    ];
    for (const [ty, len] of ticks) {
      for (let x = CX + 10; x < CX + 10 + len; x++) {
        if (x < CX + HW - 5) {
          dot(x, ty, 1);
          dot(x, ty + 1, 2);
        }
      }
    }

    // 4) Rising lively bubbles drifting upward through the liquid!
    const bSpecs = [
      [-12, 0.0, 3.2],
      [6, 0.25, 2.4],
      [-2, 0.52, 2.8],
      [14, 0.78, 2.0]
    ];
    for (const [bxOff, lag, br] of bSpecs) {
      const p = ((f / 48) + lag) % 1.0;
      const by = (BOT_Y - 3) - p * (BOT_Y - LIQ_Y - 6);
      const bx = CX + bxOff + Math.sin(p * Math.PI * 3 + lag * 5) * 3.5;
      bubble(bx, by, br);
    }

    // 5) Crisp highlight sparkle gleaming on glass wall
    const sp1 = Math.round(5.4 * pulse(f, 8, 13, 17, 23));
    if (sp1 >= 2) sparkle(CX - 22, 48, sp1);
    const sp2 = Math.round(4.4 * pulse(f, 28, 33, 37, 43));
    if (sp2 >= 2) sparkle(CX - 18, 92, sp2);

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_glass_beaker_mono;
},
function(){
const sci_pipette_petri_mono = (() => {
  // スポイトとシャーレ 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
  }

  const CX = 78;
  const DISH_CY = 114;
  const DISH_RX = 54, DISH_RY = 18;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Droplet cycle (48 frames):
    // 0..16: rubber bulb squeezes gently while teardrop swells at tip
    // 16..27: droplet falls straight down under gravity into dish surface
    // 27..47: splash crown + two expanding concentric ripples across liquid!
    const squeeze = f < 16 ? Math.sin(f / 16 * Math.PI) * 1.4 : 0;
    const dropFall = f >= 16 && f <= 27;
    const rippleAge = f >= 27 ? (f - 27) / 21 : -1;

    // 1) Shallow 3/4 glass petri dish filled with shimmering liquid!
    for (let y = 90; y <= 142; y++) {
      for (let x = 18; x <= 138; x++) {
        const dx = x - CX;
        const dTop = Math.hypot(dx / DISH_RX, (y - DISH_CY) / DISH_RY);
        const dBot = Math.hypot(dx / DISH_RX, (y - (DISH_CY + 10)) / DISH_RY);
        const inWall = Math.abs(dx) <= DISH_RX && y >= DISH_CY && y <= DISH_CY + 10;
        const idx = y * N + x;

        if (dTop <= 1.0) {
          // Outer rim glass lip of petri dish
          if (dTop > 0.90) {
            buf[idx] = 1;
            continue;
          }
          if (dTop > 0.80) {
            buf[idx] = y < DISH_CY ? 2 : (bayer(x, y) < 0.25 ? 1 : 2);
            continue;
          }

          // Expanding concentric impact ripples!
          let inRipple = false;
          if (rippleAge >= 0) {
            const r1 = rippleAge * 44;
            const r2 = Math.max(0, (rippleAge - 0.24) * 44);
            const rEll = Math.hypot(dx / 1.0, (y - (DISH_CY + 1)) / 0.34);
            if (Math.abs(rEll - r1) < 2.2 && rippleAge < 0.92) inRipple = true;
            if (r2 > 2 && Math.abs(rEll - r2) < 1.8 && rippleAge < 0.96) inRipple = true;
          }

          if (inRipple) {
            buf[idx] = 2; // crisp luminous white ripple crest!
            continue;
          }
          // Thin dark trailing trough just inside ripple ring for maximum 1-bit pop
          if (rippleAge >= 0) {
            const r1 = rippleAge * 44;
            const rEll = Math.hypot(dx / 1.0, (y - (DISH_CY + 1)) / 0.34);
            if (rEll < r1 - 2.0 && rEll > r1 - 4.0 && rippleAge < 0.85) {
              buf[idx] = 1;
              continue;
            }
          }

          // Liquid pool shading: smooth glowing Bayer tone (blue experimental pool!)
          const un = (dx + DISH_RX) / (DISH_RX * 2);
          const vn = (y - (DISH_CY - DISH_RY)) / (DISH_RY * 2);
          // Soft specular curve highlight on left-front pool
          const hl = Math.hypot((dx + 22) / 14, (y - (DISH_CY + 3)) / 4.2) < 1.0;
          if (hl) buf[idx] = 2;
          else buf[idx] = bayer(x, y) < clamp(0.18 + un * 0.28 + vn * 0.24, 0.14, 0.68) ? 1 : 2;
        } else if (inWall || dBot <= 1.0) {
          // Raised cylindrical glass sidewall rim!
          if (dBot > 0.90 || Math.abs(dx) > DISH_RX - 2.6) {
            buf[idx] = 1;
          } else {
            const hl = dx >= -38 && dx <= -24;
            buf[idx] = hl ? 2 : (bayer(x, y) < (0.42 + (y - DISH_CY) * 0.03) ? 1 : 2);
          }
        }
      }
    }

    // 2) Crisp tiny splash crown right when droplet hits surface (f=27..33)!
    if (f >= 27 && f <= 33) {
      const k = (f - 27) / 6;
      const crownH = Math.sin(k * Math.PI) * 10;
      const crownW = 6 + k * 10;
      for (const side of [-1, 1]) {
        const sx = CX + side * crownW;
        const sy = DISH_CY + 1 - crownH;
        dot(sx, sy - 1, 1); dot(sx, sy + 1, 1); dot(sx - 1, sy, 1); dot(sx + 1, sy, 1);
        dot(sx, sy, 2);
      }
    }

    // 3) Falling/swelling teardrop droplet!
    let dropY = -1, dropR = 0;
    if (f < 16) {
      dropR = 1.6 + (f / 16) * 3.8;
      dropY = 76 + (f / 16) * 4.5;
    } else if (dropFall) {
      const u = (f - 16) / 11;
      dropY = 80 + u * u * (DISH_CY - 80);
      dropR = 5.0;
    }
    if (dropY > 0) {
      for (let y = Math.floor(dropY - dropR * 1.9); y <= Math.ceil(dropY + dropR + 2); y++) {
        for (let x = Math.floor(CX - dropR - 2); x <= Math.ceil(CX + dropR + 2); x++) {
          const dx = x - CX, dy = y - dropY;
          const tail = dy < 0 ? Math.max(0.25, 1 + dy / (dropR * 1.9)) : 1;
          const d = Math.hypot(dx / tail, dy / (dy < 0 ? 1.55 : 1.0));
          if (d <= dropR + 1.4 && dy > -dropR * 1.7) {
            if (d > dropR - 0.1) dot(x, y, 1);
            else dot(x, y, (dx < -0.5 && dy < 1.5) ? 2 : (bayer(x, y) < 0.45 ? 1 : 2));
          }
        }
      }
    }

    // 4) Upright glass dropper pipette centered straight above dish!
    // Rubber squeeze bulb (y: 16..42)
    for (let y = 16; y <= 45; y++) {
      for (let x = 62; x <= 94; x++) {
        const dx = x - CX;
        let hw = 0;
        if (y <= 35) {
          hw = Math.sqrt(Math.max(0, 1 - Math.pow((y - 28) / 12.5, 2))) * (12.5 - squeeze);
        } else {
          hw = 7.5 + (y > 41 ? 2.8 : 0);
        }
        if (Math.abs(dx) <= hw) {
          const distR = hw - Math.abs(dx);
          const idx = y * N + x;
          if (distR < 2.2 || y < 18.2 || y === 41 || y >= 44) {
            buf[idx] = 1;
          } else {
            // Glossy red-feeling rubber bulb highlight + engraved shade
            const hl = Math.hypot((dx + 4.5) / 3.4, (y - 24) / 5.2) < 1.0;
            if (hl) buf[idx] = 2;
            else {
              const un = (dx + hw) / (hw * 2);
              const cross = ((x + y) % 3 === 0);
              buf[idx] = (cross && un < 0.65) || bayer(x, y) < 0.18 ? 2 : 1;
            }
          }
        }
      }
    }

    // Clear tapered glass pipette shaft (y: 45..76) containing blue liquid!
    for (let y = 45; y <= 76; y++) {
      const hw = y < 60 ? 6.2 : 6.2 - ((y - 60) / 16) * 4.0;
      for (let x = Math.floor(CX - hw - 2); x <= Math.ceil(CX + hw + 2); x++) {
        const dx = x - CX;
        if (Math.abs(dx) <= hw) {
          const distR = hw - Math.abs(dx);
          const idx = y * N + x;
          if (distR < 1.8 || y >= 75) {
            buf[idx] = 1;
          } else if (dx < -1.2 && dx > -3.8 && y < 70) {
            buf[idx] = 2; // crisp vertical glass highlight
          } else if (y >= 54) {
            buf[idx] = bayer(x, y) < (0.35 + (dx / hw) * 0.25) ? 1 : 2;
          } else {
            buf[idx] = 2;
          }
        }
      }
    }

    // Subtle sparkle on pipette bulb & dish liquid
    if (f >= 30 && f <= 44) {
      const sp = Math.round(Math.sin((f - 30) / 14 * Math.PI) * 5);
      if (sp >= 2) sparkle(CX + 26, DISH_CY - 2, sp);
    }

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_pipette_petri_mono;
},
function(){
const sci_prism_rainbow_mono = (() => {
  // 光のプリズム 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  // Crisp 3D equilateral glass prism vertices
  const APEX = [64, 34];
  const LEFT = [28, 118];
  const RIGHT = [92, 118];
  const SIDE_TOP = [74, 38];
  const SIDE_BOT = [104, 108];

  const frontTri = [APEX, RIGHT, LEFT];
  const sideQuad = [APEX, SIDE_TOP, SIDE_BOT, RIGHT];

  // Spectrum band textures (7 distinct shimmering 1-bit patterns!)
  function spectrumTone(band, x, y, wave) {
    const shimmer = wave > 0.52;
    switch (band) {
      case 0: // Red: bold diagonal hatch
        return (((x + y) % 3) === 0 || shimmer) ? 2 : 1;
      case 1: // Orange: sparse bright stipple
        return bayer(x, y) < (shimmer ? 0.08 : 0.24) ? 1 : 2;
      case 2: // Yellow: radiant pure white!
        return (bayer(x, y) < 0.06 && !shimmer) ? 1 : 2;
      case 3: // Green: crisp checker/weave mid-tone
        return (((x + y) % 4 === 0) || ((x - y + 400) % 4 === 0)) ? 1 : 2;
      case 4: // Cyan: light horizontal shimmer rays
        return (y % 3 === 0 && !shimmer) ? 1 : 2;
      case 5: // Blue: medium dense stipple
        return bayer(x, y) < (shimmer ? 0.36 : 0.56) ? 1 : 2;
      default: // Violet: deep woodcut stipple with white twinkle glint
        return (((x - y + 400) % 3 === 0 && shimmer) || bayer(x, y) < 0.26) ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    buf.fill(0);

    // 1) Incoming white light beam angling up-right from bottom-left into left face!
    const inPoly = [[12, 104], [48, 72], [53, 81], [15, 117]];
    for (let y = 66; y <= 122; y++) {
      for (let x = 10; x <= 56; x++) {
        if (pointInPoly(x, y, inPoly)) {
          const dEdge = Math.min(
            distSeg(x, y, 12, 104, 48, 72),
            distSeg(x, y, 15, 117, 53, 81)
          );
          if (dEdge < 1.55) buf[y * N + x] = 1;
          else buf[y * N + x] = 2;
        }
      }
    }

    // 2) Outgoing 7-band rainbow light fan streaming right from prism!
    for (let y = 38; y <= 132; y++) {
      for (let x = 76; x <= 144; x++) {
        const t = clamp((x - 78) / 64, 0, 1);
        const topY = 66 - t * 20;
        const botY = 92 + t * 28;
        if (y < topY || y > botY) continue;

        const v = (y - topY) / (botY - topY); // 0..1 across 7 rainbow bands
        const bandF = v * 7;
        const band = clamp(Math.floor(bandF), 0, 6);
        const bandFrac = bandF - band;

        const idx = y * N + x;
        // Thin dark outer contour framing top & bottom of spectrum fan
        if (y < topY + 1.8 || y > botY - 1.8) {
          if (bayer(x, y) < 0.85 - t * 0.25) buf[idx] = 1;
          continue;
        }
        // Subtle 1px dark separator tick near start so all 7 bands pop clearly
        if (bandFrac < 0.08 && t < 0.72) {
          buf[idx] = 1;
          continue;
        }
        // Traveling luminous light wave pulsing outward along the rays!
        const w = 0.5 + 0.5 * Math.sin(t * 10 - ph * 2 + band * 0.65);
        buf[idx] = spectrumTone(band, x, y, w);
      }
    }

    // 3) 3D Glass prism back-right bevel side facet
    for (let y = 32; y <= 122; y++) {
      for (let x = 62; x <= 108; x++) {
        if (!pointInPoly(x, y, sideQuad)) continue;
        const dRim = Math.min(
          distSeg(x, y, APEX[0], APEX[1], SIDE_TOP[0], SIDE_TOP[1]),
          distSeg(x, y, SIDE_TOP[0], SIDE_TOP[1], SIDE_BOT[0], SIDE_BOT[1]),
          distSeg(x, y, SIDE_BOT[0], SIDE_BOT[1], RIGHT[0], RIGHT[1])
        );
        if (dRim < 2.2) buf[y * N + x] = 1;
        else {
          // Subtle refracted horizontal streaks passing through side glass
          const stripe = (y % 4 === 0);
          buf[y * N + x] = (stripe && y > 60 && y < 98) ? 2 : (bayer(x, y) < 0.45 ? 1 : 2);
        }
      }
    }

    // 4) Front equilateral glass prism triangle with internal rainbow dispersion fan!
    for (let y = 30; y <= 124; y++) {
      for (let x = 24; x <= 96; x++) {
        if (!pointInPoly(x, y, frontTri)) continue;
        const dL = distSeg(x, y, APEX[0], APEX[1], LEFT[0], LEFT[1]);
        const dR = distSeg(x, y, APEX[0], APEX[1], RIGHT[0], RIGHT[1]);
        const dB = distSeg(x, y, LEFT[0], LEFT[1], RIGHT[0], RIGHT[1]);
        const dMin = Math.min(dL, dR, dB);
        const idx = y * N + x;

        // Crisp dark ink border framing glass prism edges
        if (dMin < 2.6) {
          buf[idx] = 1;
          continue;
        }
        // Luminous white inner bevel gleam along left sunlit glass edge!
        if (dL < 6.0 || (dB < 5.5 && y > 108)) {
          buf[idx] = 2;
          continue;
        }

        // Internal refracted white-to-rainbow fan connecting entry to exit edge
        const disp = [[46, 75], [78, 66], [85, 92], [50, 82]];
        if (pointInPoly(x, y, disp)) {
          const u = clamp((x - 46) / 36, 0, 1);
          buf[idx] = bayer(x, y) < (u * 0.25) ? 1 : 2;
          continue;
        }

        // Delicate glossy glass diagonal reflection & subtle stippled interior
        const diagGloss = Math.abs((x - 56) + (y - 68) * 0.6) < 4.5 && y < 104;
        if (diagGloss) {
          buf[idx] = 2;
        } else {
          const dens = clamp(0.12 + (y - 40) / 140 * 0.24, 0.08, 0.36);
          buf[idx] = bayer(x, y) < dens ? 1 : 2;
        }
      }
    }

    // 5) Crisp twinkling diamond sparkles inside the prism & across the spectrum fan!
    const r1 = Math.round(6.0 * pulse(f, 0, 5, 9, 15));
    if (r1 >= 2) sparkle(112, 68, r1);
    const r2 = Math.round(5.0 * pulse(f, 16, 21, 25, 31));
    if (r2 >= 2) sparkle(128, 92, r2);
    const r3 = Math.round(4.6 * pulse(f, 32, 37, 40, 46));
    if (r3 >= 2) sparkle(64, 54, r3);

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_prism_rainbow_mono;
},
function(){
const sci_dna_helix_mono = (() => {
  // DNA二重らせん 1bit 12fps 48コマ
  const N = 156;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  const CX = 78, CY = 78;
  const TILT = 0.56;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);
  const HALF_LEN = 54;
  const RADIUS = 21;

  function stampSolid(sx, sy, z, r, col) {
    const r2 = r * r;
    const xi0 = Math.max(5, Math.floor(sx - r));
    const xi1 = Math.min(N - 6, Math.ceil(sx + r));
    const yi0 = Math.max(5, Math.floor(sy - r));
    const yi1 = Math.min(N - 6, Math.ceil(sy + r));
    for (let y = yi0; y <= yi1; y++) {
      const dy = y - sy;
      const dy2 = dy * dy;
      const row = y * N;
      for (let x = xi0; x <= xi1; x++) {
        const dx = x - sx;
        if (dx * dx + dy2 <= r2) {
          const idx = row + x;
          if (z > zbuf[idx]) {
            zbuf[idx] = z;
            buf[idx] = col;
          }
        }
      }
    }
  }

  function stampStrand(sx, sy, z, r, isA) {
    const rOut = r + 1.85;
    const rOut2 = rOut * rOut;
    const rIn2 = r * r;
    const xi0 = Math.max(5, Math.floor(sx - rOut));
    const xi1 = Math.min(N - 6, Math.ceil(sx + rOut));
    const yi0 = Math.max(5, Math.floor(sy - rOut));
    const yi1 = Math.min(N - 6, Math.ceil(sy + rOut));
    const zEdge = z - 4.0;
    for (let y = yi0; y <= yi1; y++) {
      const dy = y - sy;
      const dy2 = dy * dy;
      const row = y * N;
      for (let x = xi0; x <= xi1; x++) {
        const dx = x - sx;
        const d2 = dx * dx + dy2;
        if (d2 > rOut2) continue;
        const idx = row + x;
        if (d2 <= rIn2) {
          if (z > zbuf[idx]) {
            zbuf[idx] = z;
            const rim = (dx + dy) / r;
            if (isA) {
              // Strand A (blue-feeling): crisp engraved diagonal white hatch + bright specular crest!
              if (rim < -0.45) buf[idx] = 2;
              else if (z < -5) buf[idx] = ((x + y) % 3 === 0) ? 2 : 1;
              else buf[idx] = (((x + y) % 3 !== 0) && bayer(x, y) > 0.25) ? 2 : 1;
            } else {
              // Strand B (red-feeling): bright airy paper-white ribbon with dotted shadow rim!
              if (z < -5) buf[idx] = bayer(x, y) < 0.48 ? 1 : 2;
              else if (rim > 0.38) buf[idx] = bayer(x, y) < 0.38 ? 1 : 2;
              else buf[idx] = 2;
            }
          }
        } else if (zEdge > zbuf[idx]) {
          zbuf[idx] = zEdge;
          buf[idx] = 1;
        }
      }
    }
  }

  function dot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(cx + i, cy - 1, 1); dot(cx + i, cy + 1, 1);
      dot(cx - 1, cy + i, 1); dot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(cx + i, cy, 2); dot(cx, cy + i, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const spin = f * Math.PI * 2 / 48;
    buf.fill(0);
    zbuf.fill(-999);

    // 1) Crisp open base-pair ladder rungs (9 well-spaced rungs!)
    const RUNG_COUNT = 9;
    for (let k = 0; k < RUNG_COUNT; k++) {
      const v = -HALF_LEN + 8 + k * ((HALF_LEN * 2 - 16) / (RUNG_COUNT - 1));
      const ang = v * 0.064 + spin;
      const uA = Math.sin(ang) * RADIUS;
      const zA = Math.cos(ang) * RADIUS;
      const uB = -uA, zB = -zA;
      const evenPair = (k & 1) === 0;

      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const u = uA + (uB - uA) * t;
        const z = zA + (zB - zA) * t - 2.5;
        const sx = CX + u * CT - v * ST;
        const sy = CY + u * ST + v * CT;

        stampSolid(sx, sy, z - 2.6, 3.8, 1);
        const isMid = Math.abs(t - 0.5) < 0.09;
        const leftHalf = t < 0.5;
        const fill = isMid
          ? 1
          : evenPair
            ? (leftHalf ? 2 : (((k + i) & 1) === 0 ? 1 : 2))
            : (leftHalf ? 1 : 2);
        stampSolid(sx, sy, z, 2.2, fill);
      }
    }

    // 2) Graceful slim double-helix backbone ribbons with open breathing space!
    const SEG = 72;
    for (let i = 0; i <= SEG; i++) {
      const v = -HALF_LEN + (i / SEG) * (HALF_LEN * 2);
      const ang = v * 0.064 + spin;
      const s = Math.sin(ang), c = Math.cos(ang);

      const uA = s * RADIUS, zA = c * RADIUS;
      const ax = CX + uA * CT - v * ST;
      const ay = CY + uA * ST + v * CT;
      stampStrand(ax, ay, zA, 4.9 + c * 0.9, true);

      const uB = -uA, zB = -zA;
      const bx = CX + uB * CT - v * ST;
      const by = CY + uB * ST + v * CT;
      stampStrand(bx, by, zB, 4.9 - c * 0.9, false);
    }

    // 3) Floating diamond sparkles hugging twist crests
    const r1 = Math.round(5.2 * pulse(f, 4, 9, 13, 19));
    if (r1 >= 2) sparkle(110, 44, r1);
    const r2 = Math.round(4.6 * pulse(f, 22, 27, 31, 37));
    if (r2 >= 2) sparkle(44, 110, r2);
    const r3 = Math.round(4.0 * pulse(f, 36, 40, 43, 47));
    if (r3 >= 2) sparkle(62, 38, r3);

    for (let i = 0; i < N * N; i++) {
      out[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_dna_helix_mono;
}
]);
