window.pixelBatch("9481-mono",[
function(){
const tool_wooden_barrel_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const baseSrc = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper
  const src = new Uint8Array(N);
  const rot = new Uint8Array(N);
  const hoopFlag = new Uint8Array(N);
  const hoopShift = new Float32Array(N);
  const hoopBase = new Uint8Array(N);
  const hoopBay = new Float32Array(N);

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function halfW(y) {
    const t = (y - 23) / 113;
    return 41.5 + 14.5 * Math.sin(clamp(t, 0, 1) * Math.PI);
  }

  function buildBaseBarrel() {
    baseSrc.fill(0);
    hoopFlag.fill(0);
    const cx = 78;
    const yTop = 23;
    const yBot = 136;
    const topRx = 42.5;
    const topRy = 16.5;
    const botRy = 14.0;

    // Curved oak staves body
    for (let y = yTop; y <= yBot; y++) {
      const hw = halfW(y);
      const t = (y - yTop) / (yBot - yTop);
      const bulge = Math.sin(t * Math.PI);
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1) continue;
        const botY = (yBot - botRy) + botRy * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botY + 0.4) continue;

        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        const light = clamp(0.14 + 0.72 * (-0.52 * u + 0.64 * nz + 0.16 * bulge - 0.14 * t), 0, 1);

        // 7 curved oak staves
        const ang = Math.asin(clamp(u, -1, 1));
        const staveF = ((ang / (Math.PI * 0.5)) + 1) * 3.5;
        const si = Math.min(6, Math.floor(staveF));
        const sf = staveF - si;
        const toneBias = ((si * 3 + 1) % 3 - 1) * 0.05;

        const inkD = 1 - clamp(light + toneBias, 0, 1);
        const bv = bayer(x, y);
        let c = bv < inkD * 0.92 ? 1 : 2;

        // Vertical woodcut engraving grain lines on mid/shadow staves
        if (u > 0.25 && (x % 4 === 0) && bv < inkD + 0.18) {
          c = 1;
        }
        if (u > 0.62 && (((x + y) % 5) === 0)) {
          c = 1;
        }
        // Subtle dashed oak grain streaks following stave curvature
        const gx = Math.floor(sf * 7);
        const gy = Math.floor((y + si * 11) / 3);
        const h = hash2(gx + si * 13, gy);
        if (h > 0.87 && sf > 0.14 && sf < 0.86) c = 1;
        else if (h < 0.1 && u < -0.1 && sf > 0.18 && sf < 0.82) c = 2;

        // Deep stave seam grooves with crisp left lit bevel
        if ((sf < 0.095 || sf > 0.905) && Math.abs(u) < 0.94) {
          c = 1;
        } else if (sf >= 0.095 && sf < 0.17 && u < 0.35 && Math.abs(u) < 0.9) {
          c = 2;
        }

        // Shadow directly beneath upper rim lip
        const lipY = yTop + topRy + topRy * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > lipY && y <= lipY + 4.8) {
          c = 1;
        } else if (y > lipY + 4.8 && y <= lipY + 7.5 && (bv < 0.55 || (y & 1) === 0)) {
          c = 1;
        }
        // Lower rounded bottom bevel darkness
        if (y > botY - 4.2 && u > -0.65) c = 1;
        else if (y > botY - 7.0 && bv < 0.58) c = 1;
        if (u > 0.9 || u < -0.94) c = 1;

        baseSrc[y * S + x] = c;
      }
    }

    // Two heavy forged iron hoops wrapping the curved barrel
    const hoops = [
      { yc: 56, h: 12.5, arch: 9.0, shift: 0 },
      { yc: 102, h: 12.5, arch: 10.6, shift: 0.24 }
    ];
    for (const hp of hoops) {
      for (let dy = -12; dy <= 20; dy++) {
        const y = Math.round(hp.yc + dy);
        if (y < 2 || y >= S - 2) continue;
        const hw = halfW(y) + 2.2;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (Math.abs(u) > 1) continue;
          const sag = hp.arch * Math.sqrt(Math.max(0, 1 - u * u));
          const y0 = hp.yc - hp.h * 0.5 + sag - hp.arch * 0.55;
          const y1 = y0 + hp.h;
          if (y < y0 - 0.2 || y > y1 + 0.2) continue;

          const ry = (y - y0) / hp.h;
          const idx = y * S + x;
          const bv = bayer(x, y);
          let c = 1;
          if (y < y0 + 1.5 || y > y1 - 1.5) {
            c = 1;
            hoopFlag[idx] = 0;
          } else if (ry < 0.24 && u < 0.55) {
            c = bv < (u > 0.15 ? 0.5 : 0.12) ? 1 : 2;
            hoopFlag[idx] = 0;
          } else {
            if (u < -0.25 && u > -0.62 && ry > 0.25 && ry < 0.58) {
              c = bv < 0.45 ? 1 : 2;
            } else if (u < 0.1 && ry > 0.3 && ry < 0.5 && ((x + y) & 3) === 0) {
              c = 2;
            }
            hoopFlag[idx] = 1;
            hoopShift[idx] = u * 1.15 + hp.shift;
            hoopBase[idx] = c;
            hoopBay[idx] = bv;
          }
          baseSrc[idx] = c;
        }
      }
      // Drop shadow under each iron hoop onto the oak staves
      const hwS = halfW(hp.yc + 8) + 1.0;
      for (let x = Math.ceil(cx - hwS); x <= Math.floor(cx + hwS); x++) {
        const u = (x - cx) / hwS;
        if (Math.abs(u) > 0.96) continue;
        const sag = hp.arch * Math.sqrt(Math.max(0, 1 - u * u));
        const ys = Math.round(hp.yc + hp.h * 0.5 + sag - hp.arch * 0.55) + 1;
        for (let k = 0; k < 3; k++) {
          const yy = ys + k;
          if (yy >= 0 && yy < S) {
            const idx = yy * S + x;
            if (baseSrc[idx] && (k < 2 || bayer(x, yy) < 0.65)) {
              baseSrc[idx] = 1;
              hoopFlag[idx] = 0;
            }
          }
        }
      }
      // Forged round iron rivets on each hoop
      for (const ru of [-0.66, -0.18, 0.32, 0.75]) {
        const hwR = halfW(hp.yc) + 1.2;
        const rx = Math.round(cx + ru * hwR);
        const ry = Math.round(hp.yc + hp.arch * Math.sqrt(Math.max(0, 1 - ru * ru)) - hp.arch * 0.55);
        for (let j = -3; j <= 3; j++) {
          for (let i = -3; i <= 3; i++) {
            const d2 = i * i + j * j;
            if (d2 > 9) continue;
            const idx = (ry + j) * S + (rx + i);
            hoopFlag[idx] = 0;
            if (d2 > 4.6) baseSrc[idx] = 1;
            else baseSrc[idx] = (i + j <= 0) ? 2 : 1;
          }
        }
      }
    }

    // Cork bung stopper on front middle stave
    const bx = 84, by = 80;
    for (let j = -7; j <= 7; j++) {
      for (let i = -7; i <= 7; i++) {
        const d2 = i * i + j * j;
        if (d2 > 49) continue;
        const bv = bayer(bx + i, by + j);
        let c = 2;
        if (d2 > 28) c = 1;
        else if (i + j > 2.5) c = bv < 0.72 ? 1 : 2;
        else if (i + j > -1 && bv < 0.25) c = 1;
        const idx = (by + j) * S + (bx + i);
        baseSrc[idx] = c;
        hoopFlag[idx] = 0;
      }
    }
    baseSrc[(by - 2) * S + (bx - 2)] = 2;

    // Oval recessed top wooden lid
    const lidCy = yTop + topRy;
    for (let y = Math.floor(lidCy - topRy - 2); y <= Math.ceil(lidCy + topRy + 2); y++) {
      for (let x = Math.floor(cx - topRx - 2); x <= Math.ceil(cx + topRx + 2); x++) {
        const u = (x - cx) / topRx;
        const v = (y - lidCy) / topRy;
        const d = u * u + v * v;
        if (d > 1.0) continue;

        let c = 2;
        if (d > 0.74) {
          const l = -0.5 * u - 0.5 * v + 0.6;
          c = bayer(x, y) < (1 - clamp(l, 0, 1)) * 0.65 ? 1 : 2;
          if (d > 0.90) c = 1;
        } else if (d > 0.63 && v < 0.3) {
          c = 1;
        } else {
          const plankF = (y - (lidCy - topRy)) / 7.2;
          const pi = Math.floor(plankF);
          const pf = plankF - pi;
          if (pf < 0.20 && pi > 0) c = 1;
          else {
            const shade = clamp(0.18 + 0.26 * u + 0.16 * v + (pi & 1 ? 0.08 : -0.05), 0, 0.7);
            c = bayer(x, y) < shade ? 1 : 2;
            if (hash2(x >> 2, y) > 0.93) c = 1;
          }
        }
        const idx = y * S + x;
        baseSrc[idx] = c;
        hoopFlag[idx] = 0;
      }
    }
    // Small top cork plug on recessed lid
    for (let j = -3; j <= 3; j++) {
      for (let i = -5; i <= 5; i++) {
        const d = (i * i) / 22 + (j * j) / 9;
        if (d > 1) continue;
        const idx = (Math.round(lidCy) - 2 + j) * S + (cx - 12 + i);
        baseSrc[idx] = (d > 0.6 || j > 1) ? 1 : 2;
        hoopFlag[idx] = 0;
      }
    }
  }

  buildBaseBarrel();
  src.set(baseSrc);

  // Compact list of sheen-responsive hoop pixels and barrel bounding box
  let hCount = 0;
  let bMinX = S, bMinY = S, bMaxX = 0, bMaxY = 0;
  for (let y = 2; y < S - 2; y++) {
    const row = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = row + x;
      if (baseSrc[i]) {
        if (x < bMinX) bMinX = x;
        if (x > bMaxX) bMaxX = x;
        if (y < bMinY) bMinY = y;
        if (y > bMaxY) bMaxY = y;
      }
      if (hoopFlag[i]) hCount++;
    }
  }
  const hIdx = new Int32Array(hCount);
  const hSh = new Float32Array(hCount);
  const hBs = new Uint8Array(hCount);
  const hBy = new Float32Array(hCount);
  for (let i = 0, k = 0; i < N; i++) {
    if (hoopFlag[i]) {
      hIdx[k] = i;
      hSh[k] = hoopShift[i];
      hBs[k] = hoopBase[i];
      hBy[k] = hoopBay[i];
      k++;
    }
  }

  const offs = [];
  for (let oy = -2; oy <= 2; oy++) {
    for (let ox = -2; ox <= 2; ox++) {
      if (ox * ox + oy * oy <= 5 && (ox || oy)) offs.push(oy * S + ox);
    }
  }
  const offLen = offs.length;

  function putDot(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) {
      out[y * S + x] = c === 2 ? PAPER : INK;
    }
  }

  function drawSparkle(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      putDot(x + i, y - 1, 1); putDot(x + i, y + 1, 1);
      putDot(x - 1, y + i, 1); putDot(x + 1, y + i, 1);
    }
    putDot(x - r - 2, y, 1); putDot(x + r + 2, y, 1);
    putDot(x, y - r - 2, 1); putDot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { putDot(x + i, y, 2); putDot(x, y + i, 2); }
    if (r > 3) {
      putDot(x - 1, y - 1, 2); putDot(x + 1, y - 1, 2);
      putDot(x - 1, y + 1, 2); putDot(x + 1, y + 1, 2);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    const angle = Math.sin(ph) * 0.085;
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 4.5);
    const rawShine = -1.6 + (t / 24) * 3.2;
    const shine = rawShine > 1.7 ? -9 : rawShine;

    // Update only sheen-responsive iron hoop pixels
    for (let k = 0; k < hCount; k++) {
      const dShine = hSh[k] - shine;
      const ad = dShine < 0 ? -dShine : dShine;
      if (ad < 0.10) src[hIdx[k]] = 2;
      else if (ad < 0.20) src[hIdx[k]] = hBy[k] < 0.35 ? 1 : 2;
      else src[hIdx[k]] = hBs[k];
    }

    rot.fill(0);
    out.fill(0);

    const px = 78, py = 132;
    const cyP = py - bounce;
    const cf = Math.cos(angle), sf = Math.sin(angle);
    const ca = Math.cos(-angle), sa = Math.sin(-angle);

    // Tight rotated destination bounding box
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    const xs = [bMinX - px, bMaxX - px];
    const ys = [bMinY - py, bMaxY - py];
    for (let yi = 0; yi < 2; yi++) {
      for (let xi = 0; xi < 2; xi++) {
        const dx = xs[xi], dy = ys[yi];
        const rx = px + dx * cf - dy * sf;
        const ry = cyP + dx * sf + dy * cf;
        if (rx < x0) x0 = rx;
        if (rx > x1) x1 = rx;
        if (ry < y0) y0 = ry;
        if (ry > y1) y1 = ry;
      }
    }
    const rx0 = Math.max(4, Math.floor(x0) - 2);
    const rx1 = Math.min(S - 5, Math.ceil(x1) + 2);
    const ry0 = Math.max(4, Math.floor(y0) - 2);
    const ry1 = Math.min(S - 5, Math.ceil(y1) + 2);

    // Incremental inverse rotation sampling + direct color write
    let rowFx = px + (rx0 - px) * ca - (ry0 - cyP) * sa + 0.5;
    let rowFy = py + (rx0 - px) * sa + (ry0 - cyP) * ca + 0.5;
    for (let y = ry0; y <= ry1; y++) {
      let fx = rowFx;
      let fy = rowFy;
      const row = y * S;
      for (let x = rx0; x <= rx1; x++) {
        const sx = fx | 0;
        const sy = fy | 0;
        if (sx >= bMinX && sx <= bMaxX && sy >= bMinY && sy <= bMaxY) {
          const v = src[sy * S + sx];
          if (v) {
            const idx = row + x;
            rot[idx] = v;
            out[idx] = v === 2 ? PAPER : INK;
          }
        }
        fx += ca;
        fy += sa;
      }
      rowFx -= sa;
      rowFy += ca;
    }

    // Crisp 2.5px hand-inked outer contour (boundary-only tight box pass)
    for (let y = ry0; y <= ry1; y++) {
      const row = y * S;
      for (let x = rx0; x <= rx1; x++) {
        const i = row + x;
        if (!rot[i]) continue;
        if (rot[i - 1] && rot[i + 1] && rot[i - S] && rot[i + S]) continue;
        for (let k = 0; k < offLen; k++) {
          const j = i + offs[k];
          if (!rot[j]) out[j] = INK;
        }
      }
    }

    // Twinkling glints along iron hoops
    if (t >= 7 && t <= 14) {
      drawSparkle(56, 57 - bounce, [0, 2, 4, 6, 5, 3, 2, 0][t - 7]);
    }
    if (t >= 19 && t <= 26) {
      drawSparkle(100, 103 - bounce, [0, 2, 4, 6, 5, 3, 2, 0][t - 19]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wooden_barrel_mono;
},
function(){
const tool_wooden_crate_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) buf[y * S + x] = c;
  }
  function poly(pts, fn) {
    let y0 = S, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.05;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = fn(x, y);
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      for (let oy = -h; oy <= h; oy++) for (let ox = -h; ox <= h; ox++) px(x + ox, y + oy, c);
    }
  }
  function nail(cx, cy, bright) {
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const d2 = i * i + j * j;
        if (d2 > 9) continue;
        if (d2 > 4.5) px(cx + i, cy + j, 1);
        else px(cx + i, cy + j, (bright || i + j <= -1) ? 2 : 1);
      }
    }
  }
  function sparkle(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1);
      px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1);
    px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) {
      px(x - 1, y - 1, 2); px(x + 1, y - 1, 2);
      px(x - 1, y + 1, 2); px(x + 1, y + 1, 2);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    buf.fill(0);

    // Lively light bounce with crisp landing squash
    let dy = 0, sq = 0;
    if (t >= 2 && t < 6) { dy = 2; sq = 2; }
    else if (t >= 6 && t < 11) { dy = -5; sq = -2; }
    else if (t >= 11 && t < 15) { dy = -7; sq = -2; }
    else if (t >= 15 && t < 19) { dy = -2; sq = 0; }
    else if (t >= 19 && t < 23) { dy = 2; sq = 2; }

    const TL = [52 - sq, 26 + dy];
    const TR = [132 + sq, 33 + dy];
    const FL = [18 - sq, 52 + dy];
    const FM = [98 + sq, 61 + dy];
    const BL = [22 - sq, 129 + Math.max(0, dy)];
    const BM = [98 + sq, 138 + Math.max(0, dy)];
    const BR = [130 + sq, 108 + Math.max(0, dy)];

    const sweep = -28 + t * 5.8;

    // 1. TOP FACE: bright snowy wood slats with recessed inner frame
    poly([TL, TR, FM, FL], (x, y) => {
      const u = (x - FL[0]) / (TR[0] - FL[0]);
      const dTop = y - (TL[1] + (x - TL[0]) * (TR[1] - TL[1]) / (TR[0] - TL[0]));
      const dBot = (FL[1] + (x - FL[0]) * (FM[1] - FL[1]) / (FM[0] - FL[0])) - y;
      const dL = (x - FL[0]) * (TL[1] - FL[1]) - (y - FL[1]) * (TL[0] - FL[0]);
      const dR = (x - FM[0]) * (TR[1] - FM[1]) - (y - FM[1]) * (TR[0] - FM[0]);
      const rim = dTop < 7.8 || dBot < 7.4 || Math.abs(dL) < 280 || Math.abs(dR) < 280;
      if (rim) {
        if (dTop > 6.5 && dTop < 8.1 && Math.abs(dL) > 220 && Math.abs(dR) > 220) return 1;
        if (dBot > 6.0 && dBot < 7.6 && Math.abs(dL) > 220 && Math.abs(dR) > 220) return 1;
        let dens = u > 0.7 ? 0.14 : 0.04;
        if (hash2(x >> 2, y) > 0.94) dens += 0.5;
        return bayer(x, y) < dens ? 1 : 2;
      }
      const slatF = (y - (TL[1] + 5) - (x - TL[0]) * 0.085) / 8.5;
      const si = Math.floor(slatF);
      const sf = slatF - si;
      if (sf < 0.22) return 1;
      let dens = (si % 2 === 0 ? 0.06 : 0.14) + (u > 0.65 ? 0.08 : 0);
      if (hash2(x >> 2, y) > 0.91 && sf > 0.3 && sf < 0.85) return 1;
      return bayer(x, y) < dens ? 1 : 2;
    });
    seg(FL[0] + 13, FL[1] - 2, TL[0] + 9, TL[1] + 7, 1, 2);
    seg(TL[0] + 9, TL[1] + 7, TR[0] - 13, TR[1] + 6, 1, 2);

    // 2. FRONT FACE: balanced light-mid woodcut planks + diagonal brace + chunky rails
    poly([FL, FM, BM, BL], (x, y) => {
      const fx = (x - FL[0]) / (FM[0] - FL[0]);
      const yTop = FL[1] + fx * (FM[1] - FL[1]);
      const yBot = BL[1] + fx * (BM[1] - BL[1]);
      const fy = (y - yTop) / (yBot - yTop || 1);
      const pF = fy * 5;
      const pi = Math.floor(pF);
      const pf = pF - pi;
      if (pf < 0.16 && pi > 0) return 1;
      let dens = (pi & 1 ? 0.26 : 0.18) + fx * 0.16 + fy * 0.12;
      if (hash2(x >> 2, y + pi * 5) > 0.88) dens += 0.38;
      // Woodcut subtle horizontal engraving lines on lower planks
      if (fy > 0.68 && (y % 4 === 0) && bayer(x, y) < 0.48) return 1;
      return bayer(x, y) < dens ? 1 : 2;
    });

    // Diagonal cross-brace (\) on front face with cast ink shadow underneath
    for (let x = FL[0] + 8; x <= FM[0] - 8; x++) {
      const fx = (x - FL[0]) / (FM[0] - FL[0]);
      const yTop = FL[1] + fx * (FM[1] - FL[1]);
      const yBot = BL[1] + fx * (BM[1] - BL[1]);
      const yc = yTop + 9 + fx * ((yBot - yTop) - 18);
      for (let y = Math.round(yc - 9); y <= Math.round(yc + 14); y++) {
        if (y < yTop + 9 || y > yBot - 9) continue;
        const d = y - yc;
        if (d > 8.2) { if (d < 12.2 || bayer(x, y) < 0.5) px(x, y, 1); continue; }
        if (d < -6.8 || d > 6.4) { px(x, y, 1); continue; }
        if (d < -3.8) { px(x, y, 2); continue; }
        const grain = hash2(Math.floor((x + y) / 4), Math.floor(d)) > 0.86;
        const dens = d > 3.2 ? 0.36 : 0.12 + fx * 0.14;
        px(x, y, (grain || bayer(x, y) < dens) ? 1 : 2);
      }
    }

    // Front perimeter wooden frame rails
    poly([FL, FM, BM, BL], (x, y) => {
      const fx = (x - FL[0]) / (FM[0] - FL[0]);
      const yTop = FL[1] + fx * (FM[1] - FL[1]);
      const yBot = BL[1] + fx * (BM[1] - BL[1]);
      const xL = FL[0] + (BL[0] - FL[0]) * ((y - yTop) / (yBot - yTop || 1));
      const xR = FM[0] + (BM[0] - FM[0]) * ((y - yTop) / (yBot - yTop || 1));
      const inT = y < yTop + 11.2, inB = y > yBot - 11.2;
      const inL = x < xL + 11.2, inR = x > xR - 11.2;
      if (!inT && !inB && !inL && !inR) return 0;
      const seam = (inT && y >= yTop + 9.2) || (inB && y <= yBot - 9.2) ||
                   (inL && x >= xL + 9.2) || (inR && x <= xR - 9.2);
      const corner = (inT && inL) || (inT && inR) || (inB && inL) || (inB && inR);
      if (seam && !corner) return 1;
      if (inT && y < yTop + 3.2) return 2;
      if (inL && x < xL + 3.2) return 2;
      if (inB && y > yBot - 3.0) return 1;
      let dens = inT ? 0.08 : inL ? 0.1 : inR ? 0.24 : 0.34;
      if (hash2(x >> 2, y) > 0.9) dens += 0.35;
      return bayer(x, y) < dens ? 1 : 2;
    });

    // 3. RIGHT SIDE FACE: deep classic woodcut cross-hatch shadow
    poly([FM, TR, BR, BM], (x, y) => {
      const sx = (x - FM[0]) / (TR[0] - FM[0]);
      const yTop = FM[1] + sx * (TR[1] - FM[1]);
      const yBot = BM[1] + sx * (BR[1] - BM[1]);
      const sy = (y - yTop) / (yBot - yTop || 1);
      const pF = sy * 5;
      const pi = Math.floor(pF);
      if (pF - pi < 0.18 && pi > 0) return 1;
      const hatch = ((x + y) % 3 === 0) || (sy > 0.65 && (y % 2 === 0));
      return (hatch || bayer(x, y) < 0.48 + sy * 0.22) ? 1 : 2;
    });
    // Side diagonal brace (/)
    for (let x = FM[0] + 5; x <= TR[0] - 5; x++) {
      const sx = (x - FM[0]) / (TR[0] - FM[0]);
      const yTop = FM[1] + sx * (TR[1] - FM[1]);
      const yBot = BM[1] + sx * (BR[1] - BM[1]);
      const yc = yBot - 9 - sx * ((yBot - yTop) - 18);
      for (let y = Math.round(yc - 7); y <= Math.round(yc + 9); y++) {
        if (y < yTop + 9 || y > yBot - 9) continue;
        const d = y - yc;
        if (d < -5.8 || d > 5.8) { px(x, y, 1); continue; }
        if (d < -2.2) px(x, y, bayer(x, y) < 0.28 ? 1 : 2);
        else px(x, y, bayer(x, y) < 0.56 ? 1 : 2);
      }
    }
    // Side frame rails
    poly([FM, TR, BR, BM], (x, y) => {
      const sx = (x - FM[0]) / (TR[0] - FM[0]);
      const yTop = FM[1] + sx * (TR[1] - FM[1]);
      const yBot = BM[1] + sx * (BR[1] - BM[1]);
      const sy = (y - yTop) / (yBot - yTop || 1);
      if (sx > 0.21 && sx < 0.79 && sy > 0.13 && sy < 0.87) return 0;
      if (sx > 0.16 && sx < 0.84 && sy > 0.10 && sy < 0.90) return 1;
      if (sx < 0.16) return bayer(x, y) < 0.28 ? 1 : 2;
      if (sy < 0.12) return bayer(x, y) < 0.34 ? 1 : 2;
      return bayer(x, y) < 0.68 ? 1 : 2;
    });

    // Crisp corner creases & sweeping white specular highlight along front-top and ridge
    seg(FL[0], FL[1], FM[0], FM[1], 1, 2);
    seg(FM[0], FM[1], TR[0], TR[1], 1, 2);
    seg(FM[0], FM[1], BM[0], BM[1], 1, 2);
    for (let x = FL[0] + 2; x <= FM[0] - 2; x++) {
      const fx = (x - FL[0]) / (FM[0] - FL[0]);
      const ye = Math.round(FL[1] + fx * (FM[1] - FL[1]));
      const d = Math.abs((x - FL[0]) - sweep);
      if (d < 11) {
        px(x, ye - 2, 2); px(x, ye - 1, 2); px(x, ye, 2);
        if (d < 6) px(x, ye + 1, 2);
      } else {
        px(x, ye - 2, 2);
      }
    }
    for (let y = FM[1] + 2; y <= BM[1] - 2; y++) {
      const d = Math.abs((y - FM[1]) - (sweep - 58));
      if (d < 10) {
        px(FM[0] - 2, y, 2); px(FM[0] - 1, y, 2);
        if (d < 5) px(FM[0] - 3, y, 2);
      }
    }

    // Iron corner nails
    const ns = t >= 12 && t <= 18;
    nail(FL[0] + 6, FL[1] + 5, ns);
    nail(FM[0] - 6, FM[1] + 5, ns);
    nail(BL[0] + 6, BL[1] - 5, false);
    nail(BM[0] - 6, BM[1] - 6, false);
    nail(FM[0] + 6, FM[1] + 6, false);
    nail(TR[0] - 7, TR[1] + 6, false);
    nail(BR[0] - 6, BR[1] - 7, false);

    // Crisp outer black contour
    out.fill(0);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) { out[i] = buf[i] === 2 ? PAPER : INK; continue; }
        let edge = false;
        for (let oy = -2; oy <= 2 && !edge; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 5 && buf[(y + oy) * S + (x + ox)]) { edge = true; break; }
          }
        }
        if (edge) out[i] = INK;
      }
    }

    // Glint sparkles on wood corners
    if (t >= 11 && t <= 19) {
      const r = [0, 2, 4, 6, 8, 6, 4, 2, 0][t - 11];
      if (r >= 2) {
        buf.fill(0);
        sparkle(FM[0], FM[1], r);
        for (let i = 0; i < N; i++) if (buf[i]) out[i] = buf[i] === 2 ? PAPER : INK;
      }
    }
    if (t >= 2 && t <= 8) {
      const r = [0, 2, 4, 4, 2, 0, 0][t - 2];
      if (r >= 2) {
        buf.fill(0);
        sparkle(FL[0] + 2, FL[1], r);
        for (let i = 0; i < N; i++) if (buf[i]) out[i] = buf[i] === 2 ? PAPER : INK;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wooden_crate_mono;
},
function(){
const tool_fishing_rod_wood_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N); // 0=none, 1=ink, 2=paper
  const topLayer = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) arr[y * S + x] = c;
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r) {
          const c = typeof fn === "function" ? fn(dx, dy, r, d2) : fn;
          if (c) px(arr, x, y, c);
        }
      }
    }
  }
  function seg(arr, x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      disc(arr, x, y, r, fn);
    }
  }
  const outlineCache = {};
  function getOffs(lw) {
    if (outlineCache[lw]) return outlineCache[lw];
    const a = [];
    for (let oy = -lw; oy <= lw; oy++) for (let ox = -lw; ox <= lw; ox++) {
      if (ox * ox + oy * oy <= lw * lw + 1 && (ox || oy)) a.push(oy * S + ox);
    }
    return (outlineCache[lw] = a);
  }
  function composite(layer, lw = 2) {
    const offs = getOffs(lw);
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = row + x;
        if (!layer[i]) continue;
        if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
        for (let k = 0; k < offs.length; k++) {
          const j = i + offs[k];
          if (!layer[j]) out[j] = INK;
        }
      }
    }
    for (let i = 0; i < N; i++) {
      const v = layer[i];
      if (v) out[i] = v === 2 ? PAPER : INK;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    base.fill(0);
    topLayer.fill(0);
    out.fill(0);

    // Lively fish-bite bobber tug cycle
    let dip = 0;
    let sway = Math.sin(ph) * 2.5;
    let ripple = 0;
    if (t >= 10 && t < 14) { dip = [2, 7, 12, 9][t - 10]; ripple = 1; }
    else if (t >= 14 && t < 18) { dip = [4, 0, -3, 0][t - 14]; ripple = 2; }
    else if (t >= 20 && t < 24) { dip = [4, 9, 7, 2][t - 20]; ripple = 1; }
    else if (t >= 24 && t < 28) { dip = [-2, 0, 2, 0][t - 24]; ripple = 2; }
    else dip = Math.round(Math.sin(ph * 2) * 1.8);

    const bend = 2.0 + dip * 1.8;
    const p0x = 26, p0y = 128;
    const p1x = 56, p1y = 38 + bend * 1.1;
    const p2x = 120 + Math.round(sway * 0.4), p2y = 28 + bend * 2.1;

    function rodPt(u) {
      const m = 1 - u;
      return [
        m * m * p0x + 2 * m * u * p1x + u * u * p2x,
        m * m * p0y + 2 * m * u * p1y + u * u * p2y
      ];
    }

    // Cork grip pommel end cap
    disc(base, p0x - 2, p0y + 2, 7.2, (dx, dy) => (dx + dy > 2.5 ? 1 : bayer(dx + 50, dy + 50) < 0.28 ? 1 : 2));

    // Curved fishing rod shaft with cork grip + silk wrapping bands
    const guides = [0.42, 0.64, 0.82, 0.99];
    const guidePts = [];
    for (let i = 0; i <= 160; i++) {
      const u = i / 160;
      const [rx, ry] = rodPt(u);
      const r = u < 0.24 ? 7.4 : Math.max(2.3, 6.4 - u * 4.0);
      disc(base, rx, ry, r, (dx, dy) => {
        const l = -0.6 * dx - 0.7 * dy;
        const ix = Math.round(rx + dx), iy = Math.round(ry + dy);
        if (u < 0.24) {
          // Speckled cork grip texture
          if (l < -2.2) return 1;
          return (hash2(ix >> 1, iy >> 1) > 0.78 || bayer(ix, iy) < (l < 0 ? 0.36 : 0.1)) ? 1 : 2;
        }
        if ((u >= 0.24 && u <= 0.295) || (u >= 0.40 && u <= 0.435) || (u >= 0.625 && u <= 0.66)) {
          // Dark silk whipping wraps
          return (l > 1.2 && (iy & 1) === 0) ? 2 : 1;
        }
        // Tapered wooden rod shaft with crisp lit upper edge
        return l > 0.4 ? 2 : (bayer(ix, iy) < 0.55 || l < -1.5 ? 1 : 2);
      });
    }

    // Metal line guide rings beneath the rod
    for (let gi = 0; gi < guides.length; gi++) {
      const [gx, gy] = rodPt(guides[gi]);
      const gxx = Math.round(gx + (gi === 3 ? 2 : 0));
      const gyy = Math.round(gy + (gi === 3 ? 5 : 7));
      guidePts.push([gxx, gyy]);
      disc(base, gxx, gyy, 3.6, (dx, dy) => (dx * dx + dy * dy < 3.5 ? 2 : 1));
    }

    // Spinning reel housing mounted beneath upper cork grip
    const [rlX, rlY] = rodPt(0.28);
    const rx = Math.round(rlX + 19);
    const ry = Math.round(rlY + 21);
    seg(base, rlX + 2, rlY + 2, rx - 5, ry - 9, 3.0, (dx, dy) => (dx + dy < 0 ? 2 : 1));
    // Reel body
    disc(base, rx, ry, 14.5, (dx, dy, r) => {
      const d = Math.hypot(dx, dy);
      if (d > r - 2.2) return (dx + dy < -3) ? 2 : 1;
      const z = Math.sqrt(Math.max(0, 1 - d * d / (r * r)));
      const l = -0.45 * dx / r - 0.55 * dy / r + 0.65 * z;
      if (Math.hypot(dx + 4.5, dy + 4.5) < 3.2) return 2;
      return bayer(rx + dx, ry + dy) < (1 - l * 0.9) ? 1 : 2;
    });
    // Spool cylinder lip & wrapped white line
    for (let y = ry - 6; y <= ry + 6; y++) {
      px(base, rx + 7, y, (y & 1) === 0 ? 2 : 1);
      px(base, rx + 8, y, 2);
      px(base, rx + 9, y, 2);
      px(base, rx + 10, y, 1);
      px(base, rx + 11, y, y < ry ? 2 : 1);
      px(base, rx + 12, y, 1);
    }
    // Rotating silver bail crank handle
    const kx = Math.round(rx + Math.cos(ph) * 10.5);
    const ky = Math.round(ry + Math.sin(ph) * 10.5);
    seg(base, rx, ry, kx, ky, 1.8, 2);
    disc(base, rx, ry, 3.2, (dx, dy) => (dx + dy < 0 ? 2 : 1));
    disc(base, kx, ky, 4.0, (dx, dy) => (dx + dy < 0 ? 2 : 1));

    composite(base, 2);

    // Crisp fishing line: white core with thin black edge so it stands out on any bg
    const bobX = Math.round(p2x + sway);
    const bobY = Math.round(101 + dip);
    const linePts = [
      [rx + 10, ry - 8],
      guidePts[0], guidePts[1], guidePts[2], guidePts[3],
      [bobX, bobY - 27]
    ];
    for (let s = 1; s < linePts.length; s++) {
      const [x0, y0] = linePts[s - 1], [x1, y1] = linePts[s];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const lx = Math.round(x0 + (x1 - x0) * i / n);
        const ly = Math.round(y0 + (y1 - y0) * i / n);
        if (lx < 4 || ly < 4 || lx >= S - 4 || ly >= S - 4) continue;
        const idx = ly * S + lx;
        if (base[idx]) continue;
        if (!base[idx + 1] && !out[idx + 1]) out[idx + 1] = INK;
        out[idx] = PAPER;
      }
    }

    // Classic plump two-tone bobber float (ink-dark top + snowy white bottom)
    for (let y = bobY - 27; y <= bobY - 16; y++) {
      px(topLayer, bobX, y, y < bobY - 22 ? 2 : 1);
      px(topLayer, bobX + 1, y, 1);
      px(topLayer, bobX - 1, y, y < bobY - 22 ? 2 : 1);
    }
    px(topLayer, bobX, bobY + 18, 2);
    px(topLayer, bobX, bobY + 19, 1);
    px(topLayer, bobX, bobY + 20, 1);

    const br = 17.5;
    for (let y = Math.floor(bobY - br); y <= Math.ceil(bobY + br); y++) {
      for (let x = Math.floor(bobX - br); x <= Math.ceil(bobX + br); x++) {
        const dx = x - bobX, dy = y - bobY;
        const d2 = dx * dx + dy * dy;
        if (d2 > br * br) continue;
        const nx = dx / br, ny = dy / br;
        const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const light = -0.45 * nx - 0.55 * ny + 0.65 * z;
        let c = 2;
        if (dy < 0.8) {
          // Dark glossy upper half with bold curved white specular pill
          const spec = Math.hypot(nx + 0.42, ny + 0.44);
          if (spec < 0.16) c = 2;
          else if (spec < 0.25 && ny < -0.15) c = bayer(x, y) < 0.2 ? 1 : 2;
          else if (dy > -2.0) c = 1;
          else c = bayer(x, y) < (0.88 - light * 0.25) ? 1 : 2;
        } else {
          // Bright snowy bottom half with soft Bayer underside crescent
          const dens = Math.max(0, (0.55 - light) * 1.15);
          c = bayer(x, y) < dens ? 1 : 2;
        }
        px(topLayer, x, y, c);
      }
    }
    composite(topLayer, 2);

    // Water ripple arcs & droplets on fish tug!
    if (ripple > 0) {
      const rw = ripple === 1 ? 22 : 28;
      const ry0 = bobY + 10;
      for (let dx = -rw; dx <= rw; dx++) {
        const adx = Math.abs(dx);
        if (adx < 17) continue;
        const yy = Math.round(ry0 + (adx - 17) * 0.42);
        const xx = bobX + dx;
        if (xx >= 5 && xx < S - 5 && yy >= 5 && yy < S - 6) {
          out[yy * S + xx] = INK;
          out[(yy + 1) * S + xx] = PAPER;
          out[(yy + 2) * S + xx] = INK;
        }
      }
      const lift = ripple === 1 ? -10 : -18;
      for (const sx of [-22, 22]) {
        const bx = bobX + sx, by = bobY + lift;
        if (bx >= 6 && bx < S - 6 && by >= 6 && by < S - 6) {
          for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
            const d2 = i * i + j * j;
            if (d2 <= 5) out[(by + j) * S + (bx + i)] = d2 <= 1 ? PAPER : INK;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_fishing_rod_wood_mono;
},
function(){
const tool_hammer_wood_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const tpl = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) arr[y * S + x] = c;
  }

  // Bake crisp upright carpenter's hammer at native 156px resolution
  (function bakeHammer() {
    const cx = 78;
    // 1. Ergonomic wooden handle with ribbed grip sleeve
    for (let y = 30; y <= 138; y++) {
      const t = (y - 30) / 108;
      let hw = 8.4 + (t > 0.56 ? (t - 0.56) * 9.8 : Math.sin(t * Math.PI) * -1.0);
      if (y > 130) hw -= (y - 130) * 2.1;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1) continue;
        // Dark leather lower grip band with raised ribs
        if (y >= 104 && y <= 128) {
          const rib = ((y - 104) % 6) < 2;
          if (rib) px(tpl, x, y, u < -0.35 ? 2 : 1);
          else px(tpl, x, y, (u < -0.2 && bayer(x, y) < 0.45) ? 2 : 1);
          continue;
        }
        // Woodcut oak shading + fine vertical grain dashes
        const dens = Math.max(0, (u + 0.55) * 0.55);
        let c = bayer(x, y) < dens ? 1 : 2;
        if (u < -0.58) c = 2;
        if (u > 0.78) c = 1;
        if ((x === cx - 3 && (y % 13) < 6) || (x === cx + 3 && ((y + 5) % 15) < 6)) c = 1;
        if (hash2(x >> 1, y >> 2) > 0.94 && u > -0.4 && u < 0.5) c = 1;
        px(tpl, x, y, c);
      }
    }
    // Metal collar ferrule just under the forged head
    for (let y = 55; y <= 61; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        if (y === 55 || y === 61) px(tpl, x, y, 1);
        else px(tpl, x, y, x < cx - 1 ? 2 : (bayer(x, y) < 0.62 ? 1 : 2));
      }
    }

    // 2. Heavy forged iron striking bell & neck (left)
    for (let y = 28; y <= 58; y++) {
      const dy = y - 43;
      for (let x = 31; x <= 57; x++) {
        let halfH = 10.5;
        if (x <= 41) halfH = 14.5;
        else if (x <= 48) halfH = 10.5;
        else halfH = 8.2;
        if (Math.abs(dy) > halfH) continue;
        const v = (dy + halfH) / (halfH * 2);
        let c = 1;
        if (x <= 34) c = v < 0.5 ? 2 : 1; // beveled bright strike face
        else if (v < 0.24) c = 2;
        else if (v < 0.42) c = bayer(x, y) < 0.35 ? 1 : 2;
        else if (v < 0.68) c = bayer(x, y) < 0.72 ? 1 : 2;
        if (x === 41 || x === 48) c = 1;
        px(tpl, x, y, c);
      }
    }

    // 3. Center forged eye cheek block
    for (let y = 28; y <= 58; y++) {
      const dy = y - 43;
      for (let x = 57; x <= 96; x++) {
        const halfH = (x >= 64 && x <= 90) ? 14.2 : 10.6;
        if (Math.abs(dy) > halfH) continue;
        const v = (dy + halfH) / (halfH * 2);
        let c = 1;
        if (v < 0.22) c = 2;
        else if (v < 0.42) c = bayer(x, y) < 0.45 ? 1 : 2;
        else if (v < 0.75) c = bayer(x, y) < 0.78 ? 1 : 2;
        // Raised flat cheek panel
        if (x >= 66 && x <= 88 && Math.abs(dy) <= 6) {
          if (Math.abs(dy) === 6) c = dy < 0 ? 2 : 1;
          else if (Math.abs(dy) === 5 && dy < 0) c = 2;
          else c = bayer(x, y) < 0.62 ? 1 : 2;
        }
        px(tpl, x, y, c);
      }
    }
    // Small brass-style top wedge peeking at eye
    for (let x = cx - 5; x <= cx + 5; x++) {
      px(tpl, x, 28, x < cx + 2 ? 2 : 1);
      px(tpl, x, 29, x < cx + 3 ? 2 : 1);
    }

    // 4. Gracefully curved split nail-puller claw (right)
    for (let x = 92; x <= 128; x++) {
      const u = (x - 92) / 36;
      const ym = 41.0 + u * u * 26.0;
      const hh = 10.2 * (1 - u * 0.70);
      for (let y = Math.floor(ym - hh); y <= Math.ceil(ym + hh); y++) {
        const v = (y - (ym - hh)) / (hh * 2 || 1);
        // Split claw V-notch line separating prongs
        if (u > 0.52 && Math.abs(v - 0.5) < 0.14) { px(tpl, x, y, 1); continue; }
        let c = 1;
        if (v < 0.28) c = 2;
        else if (v < 0.52) c = bayer(x, y) < 0.42 ? 1 : 2;
        else c = bayer(x, y) < 0.80 ? 1 : 2;
        if (u > 0.82 && v < 0.45) c = 2;
        px(tpl, x, y, c);
      }
    }

    // Clean inner ink seam under hammer head
    for (let x = 67; x <= 89; x++) { px(tpl, x, 55, 1); px(tpl, x, 56, 1); }
  })();

  function burst(cx, cy, big) {
    const rays = [[-1, -0.7], [-1.1, 0], [-0.9, 0.8], [-0.2, -1.0], [0.2, 1.0]];
    for (const [rx, ry] of rays) {
      const len = big ? 13 : 8;
      for (let k = 3; k <= len; k++) {
        const x = Math.round(cx + rx * k);
        const y = Math.round(cy + ry * k);
        if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) {
          out[y * S + x] = PAPER;
          out[(y - 1) * S + x] = INK;
          out[(y + 1) * S + x] = INK;
          out[y * S + (x - 1)] = INK;
          out[y * S + (x + 1)] = INK;
          out[y * S + x] = PAPER;
        }
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    buf.fill(0);
    out.fill(0);

    // Double "ton-ton" light tapping swing sequence
    const seq = [
      0, 0.08, 0.14, -0.02, -0.22, -0.25, -0.12, 0.02,
      0.08, 0.15, -0.02, -0.23, -0.26, -0.10, 0, 0.04,
      0.05, 0.03, 0.01, -0.01, -0.02, -0.02, -0.01, 0
    ];
    const angle = -0.36 + seq[t];
    const pivX = 78, pivY = 120;
    const dstX = 99, dstY = 122;
    const ca = Math.cos(-angle), sa = Math.sin(-angle);

    for (let y = 4; y < S - 4; y++) {
      const dy = y - dstY;
      for (let x = 4; x < S - 4; x++) {
        const dx = x - dstX;
        const sx = Math.round(pivX + dx * ca - dy * sa);
        const sy = Math.round(pivY + dx * sa + dy * ca);
        if (sx >= 3 && sy >= 3 && sx < S - 3 && sy < S - 3) {
          const v = tpl[sy * S + sx];
          if (v) buf[y * S + x] = v;
        }
      }
    }

    // Crisp outer ink outline
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) { out[i] = buf[i] === 2 ? PAPER : INK; continue; }
        let edge = false;
        for (let oy = -2; oy <= 2 && !edge; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 5 && buf[(y + oy) * S + (x + ox)]) { edge = true; break; }
          }
        }
        if (edge) out[i] = INK;
      }
    }

    if (t === 4 || t === 5 || t === 11 || t === 12) {
      burst(22, 86, t === 4 || t === 11);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_hammer_wood_mono;
},
function(){
const tool_wrench_silver_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const tpl = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper, 3=channel_mid
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function px(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) arr[y * S + x] = c;
  }

  // Bake native 156px horizontal double-ended forged wrench
  (function bakeWrench() {
    const cy = 78;
    // Central I-beam shaft
    for (let x = 40; x <= 116; x++) {
      const hh = 11.2;
      for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++) {
        const v = (y - (cy - hh)) / (hh * 2);
        let c = 2;
        if (v < 0.24) c = 2;
        else if (v < 0.34) c = 1;
        else if (v < 0.66) c = (x >= 47 && x <= 109) ? 3 : 2;
        else if (v < 0.76) c = 1;
        else c = 1;
        px(tpl, x, y, c);
      }
    }

    function jaw(cx, rOut, rIn, openAng, slotW) {
      const ca = Math.cos(openAng), sa = Math.sin(openAng);
      for (let y = Math.floor(cy - rOut - 2); y <= Math.ceil(cy + rOut + 2); y++) {
        for (let x = Math.floor(cx - rOut - 2); x <= Math.ceil(cx + rOut + 2); x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx * 0.94, dy);
          if (d > rOut) continue;
          const proj = dx * ca + dy * sa;
          const perp = -dx * sa + dy * ca;
          if (proj > -rIn * 0.52 && Math.abs(perp) < slotW) continue;

          let c = 2;
          const l = -0.4 * dx / rOut - 0.7 * dy / rOut + 0.5;
          if (d > rOut - 3.0 && dy < -2) c = 2;
          else if (d > rOut - 3.2 && dy > 4) c = 1;
          else c = bayer(x, y) < (0.68 - l * 0.55) ? 1 : 2;
          if (Math.abs(Math.abs(perp) - slotW) < 2.2 && proj > -rIn * 0.55) {
            c = perp < 0 ? 1 : 2;
          }
          px(tpl, x, y, c);
        }
      }
    }

    jaw(31, 24.8, 12.2, Math.PI + 0.28, 10.2);
    jaw(125, 22.4, 10.6, 0.28, 8.9);

    // Smooth forged neck fillets
    for (let x = 40; x <= 54; x++) {
      const h = 11.2 + (54 - x) * 1.1;
      for (let y = Math.round(cy - h); y <= Math.round(cy + h); y++) {
        const v = (y - (cy - h)) / (h * 2);
        if (Math.abs(v - 0.5) < 0.16 && x >= 47) continue;
        px(tpl, x, y, v < 0.25 ? 2 : v > 0.78 ? 1 : (bayer(x, y) < 0.3 ? 1 : 2));
      }
    }
    for (let x = 102; x <= 116; x++) {
      const h = 11.2 + (x - 102) * 1.1;
      for (let y = Math.round(cy - h); y <= Math.round(cy + h); y++) {
        const v = (y - (cy - h)) / (h * 2);
        if (Math.abs(v - 0.5) < 0.16 && x <= 109) continue;
        px(tpl, x, y, v < 0.25 ? 2 : v > 0.78 ? 1 : (bayer(x, y) < 0.3 ? 1 : 2));
      }
    }
  })();

  function sparkle(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(buf, x + i, y - 1, 1); px(buf, x + i, y + 1, 1);
      px(buf, x - 1, y + i, 1); px(buf, x + 1, y + i, 1);
    }
    px(buf, x - r - 2, y, 1); px(buf, x + r + 2, y, 1);
    px(buf, x, y - r - 2, 1); px(buf, x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(buf, x + i, y, 2); px(buf, x, y + i, 2); }
    if (r > 3) {
      px(buf, x - 1, y - 1, 2); px(buf, x + 1, y - 1, 2);
      px(buf, x - 1, y + 1, 2); px(buf, x + 1, y + 1, 2);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    buf.fill(0);
    out.fill(0);

    const angle = -0.78 + Math.sin(ph) * 0.13;
    const bob = Math.round(Math.sin(ph * 2) * 2.5);
    const cx = 78, cy = 78;
    const shine = -74 + t * 5.6;
    const ca = Math.cos(-angle), sa = Math.sin(-angle);

    for (let y = 4; y < S - 4; y++) {
      const dy = y - (cy + bob);
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const rx = dx * ca - dy * sa;
        const ry = dx * sa + dy * ca;
        const sx = Math.round(cx + rx);
        const sy = Math.round(cy + ry);
        if (sx >= 3 && sy >= 3 && sx < S - 3 && sy < S - 3) {
          let v = tpl[sy * S + sx];
          if (!v) continue;
          const dist = Math.abs(rx + ry * 0.25 - shine);
          if (v === 3) {
            // Engraved recessed shaft channel with crisp diagonal hatch lines
            v = dist < 11 ? 2 : (((sx + sy) % 4 === 0 || bayer(sx, sy) < 0.42) ? 1 : 2);
          } else if (dist < 6.5) {
            v = 2;
          } else if (dist < 11 && bayer(sx, sy) < 0.22) {
            v = 2;
          }
          buf[y * S + x] = v;
        }
      }
    }

    // Crisp outer contour
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) { out[i] = buf[i] === 2 ? PAPER : INK; continue; }
        let edge = false;
        for (let oy = -2; oy <= 2 && !edge; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 5 && buf[(y + oy) * S + (x + ox)]) { edge = true; break; }
          }
        }
        if (edge) out[i] = INK;
      }
    }

    // Sparkles at jaw corners
    if (t >= 2 && t <= 9) {
      const r = [0, 2, 4, 7, 6, 4, 2, 0][t - 2];
      if (r >= 2) {
        buf.fill(0);
        sparkle(42, 119 + bob, r);
        for (let i = 0; i < N; i++) if (buf[i]) out[i] = buf[i] === 2 ? PAPER : INK;
      }
    }
    if (t >= 18 && t <= 25) {
      const r = [0, 2, 4, 7, 6, 4, 2, 0][t - 18];
      if (r >= 2) {
        buf.fill(0);
        sparkle(113, 35 + bob, r);
        for (let i = 0; i < N; i++) if (buf[i]) out[i] = buf[i] === 2 ? PAPER : INK;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wrench_silver_mono;
},
function(){
const tool_screwdriver_red_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) buf[y * S + x] = c;
  }
  function sparkle(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1);
      px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1);
    px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    buf.fill(0);
    out.fill(0);

    const ox = 78, oy = 78;
    const ca = Math.cos(0.785), sa = Math.sin(0.785);
    const bob = Math.round(Math.sin(ph * 2) * 1.4);

    for (let y = 5; y < S - 5; y++) {
      for (let x = 5; x < S - 5; x++) {
        const dx = x - ox;
        const dy = y - (oy + bob);
        const u = dx * ca - dy * sa; // along shaft from butt (-) to tip (+)
        const v = dx * sa + dy * ca; // perpendicular

        // 1. Fluted ergonomic molded handle: rich dark halftone grip with rotating flutes
        if (u >= -72 && u <= -9) {
          let r;
          if (u < -60) {
            const tt = (u + 72) / 12;
            r = 17.5 * Math.sqrt(Math.max(0, tt * (2 - tt)));
          } else if (u < -51) r = 17.5;
          else if (u < -25) r = 17.5 - ((u + 51) / 26) * 1.0;
          else if (u < -18) r = 16.5 - Math.sin(((u + 25) / 7) * Math.PI) * 3.2;
          else r = 18.2 * Math.sqrt(Math.max(0, 1 - Math.pow((u + 16) / 10, 2) * 0.45));
          if (Math.abs(v) > r) continue;

          const nv = v / (r || 1);
          const nz = Math.sqrt(Math.max(0, 1 - nv * nv));
          const theta = Math.asin(clamp(nv, -1, 1)) + ph;
          const inFlute = u >= -57 && u <= -24;
          const groove = inFlute ? Math.cos(theta * 5.0) : 0;

          // Rubberized dark bolster trim band
          if (u >= -23.5 && u <= -18.5) {
            const dens = 0.65 + nv * 0.35;
            px(x, y, bayer(x, y) < dens ? 1 : 2);
            continue;
          }
          if (Math.abs(u + 58.5) < 1.2) { px(x, y, 1); continue; }

          // Molded dark grip tone (dense cross/Bayer shading + crisp white glossy highlight band!)
          let light = 0.38 - 0.36 * nv + 0.24 * nz;
          if (inFlute) {
            if (groove < -0.42) light -= 0.45;
            else if (groove < -0.15) light -= 0.22;
            else if (groove > 0.52) light += 0.20;
          }
          const spec = Math.abs(Math.sin(theta - 0.58));
          if (spec < 0.14 && nv < 0.25 && groove >= -0.35) {
            px(x, y, 2);
            continue;
          }
          if (inFlute && groove < -0.55) { px(x, y, 1); continue; }
          px(x, y, bayer(x, y) < clamp(1 - light, 0.12, 0.96) ? 1 : 2);
          continue;
        }

        // 2. Chrome ferrule collar ring
        if (u > -9 && u <= -1) {
          const r = 8.8 - (u + 9) * 0.35;
          if (Math.abs(v) > r) continue;
          const nv = v / (r || 1);
          px(x, y, nv < -0.25 ? 2 : (bayer(x, y) < (0.45 + nv * 0.45) ? 1 : 2));
          continue;
        }

        // 3. Long silver steel cylindrical shaft with rotating sheen
        if (u > -1 && u <= 54) {
          const r = 6.0;
          if (Math.abs(v) > r) continue;
          const nv = v / r;
          const wave = Math.sin(nv * 2.2 + ph * 2.0);
          let c = nv < -0.15 ? 2 : (nv > 0.48 ? 1 : (bayer(x, y) < 0.32 ? 1 : 2));
          if (wave > 0.72 && nv < 0.45) c = 2;
          else if (wave < -0.78 && nv > -0.1) c = 1;
          px(x, y, c);
          continue;
        }

        // 4. Sculpted rotating Phillips cross (+) tip
        if (u > 54 && u <= 77) {
          const tt = (u - 54) / 23;
          const r = 6.8 * (1 - tt * 0.72);
          if (Math.abs(v) > r) continue;
          const nv = v / (r || 1);
          const rot = Math.cos(nv * 3.0 + ph * 2.0);
          let c = 2;
          if (u > 72.5) c = nv < 0 ? 2 : 1;
          else if (Math.abs(nv) < 0.38 && rot > -0.25) c = 1;
          else if (rot < -0.5) c = 1;
          else c = nv < 0 ? 2 : (bayer(x, y) < 0.58 ? 1 : 2);
          px(x, y, c);
        }
      }
    }

    // Crisp outer ink outline
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) { out[i] = buf[i] === 2 ? PAPER : INK; continue; }
        let edge = false;
        for (let oy = -2; oy <= 2 && !edge; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 5 && buf[(y + oy) * S + (x + ox)]) { edge = true; break; }
          }
        }
        if (edge) out[i] = INK;
      }
    }

    // Tip & shaft metal glints
    if (t >= 4 && t <= 11) {
      const r = [0, 2, 4, 7, 5, 3, 2, 0][t - 4];
      if (r >= 2) {
        buf.fill(0);
        sparkle(128, 25 + bob, r);
        for (let i = 0; i < N; i++) if (buf[i]) out[i] = buf[i] === 2 ? PAPER : INK;
      }
    }
    if (t >= 19 && t <= 26) {
      const r = [0, 2, 4, 6, 4, 2, 0, 0][t - 19];
      if (r >= 2) {
        buf.fill(0);
        sparkle(101, 49 + bob, r);
        for (let i = 0; i < N; i++) if (buf[i]) out[i] = buf[i] === 2 ? PAPER : INK;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_screwdriver_red_mono;
},
function(){
const tool_paint_bucket_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const can = new Uint8Array(N);
  const brush = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function px(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) arr[y * S + x] = c;
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) {
          const c = typeof fn === "function" ? fn(dx, dy) : fn;
          if (c) px(arr, x, y, c);
        }
      }
    }
  }
  const outlineCache = {};
  function getOffs(lw) {
    if (outlineCache[lw]) return outlineCache[lw];
    const a = [];
    for (let oy = -lw; oy <= lw; oy++) for (let ox = -lw; ox <= lw; ox++) {
      if (ox * ox + oy * oy <= lw * lw + 1 && (ox || oy)) a.push(oy * S + ox);
    }
    return (outlineCache[lw] = a);
  }
  function composite(layer, lw = 2) {
    const offs = getOffs(lw);
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = row + x;
        if (!layer[i]) continue;
        if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
        for (let k = 0; k < offs.length; k++) {
          const j = i + offs[k];
          if (!layer[j]) out[j] = INK;
        }
      }
    }
    for (let i = 0; i < N; i++) {
      const v = layer[i];
      if (v) out[i] = v === 2 ? PAPER : INK;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    can.fill(0);
    brush.fill(0);
    out.fill(0);

    const cx = 61, yTop = 48, yBot = 131;
    const rx = 42.0, ry = 14.5;

    // 1. Cylindrical silver tin can with crisp metallic reflection columns & stamped ribs
    for (let y = yTop; y <= yBot; y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) continue;
        const yMax = (yBot - ry * 0.72) + ry * 0.72 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > yMax + 0.5) continue;

        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let l = -0.48 * u + 0.65 * nz;
        if (u >= -0.58 && u <= -0.32) l += 0.35; // gleaming chrome highlight band
        if (u >= -0.18 && u <= -0.04) l -= 0.18;
        if (u >= 0.42 && u <= 0.56) l += 0.16;

        const yRim = yTop + ry + ry * Math.sqrt(Math.max(0, 1 - u * u));
        let c = bayer(x, y) < (0.85 - l * 0.85) ? 1 : 2;
        if (u >= -0.54 && u <= -0.34) c = 2;
        if (u > 0.85) c = 1;
        // Raised horizontal stamping ribs
        if (Math.abs(y - (yRim + 5)) < 1.6 || Math.abs(y - (yMax - 7)) < 1.6) {
          c = (y < yRim + 5 || y < yMax - 7) ? 2 : 1;
        }
        if (y > yMax - 3.0) c = 1;
        px(can, x, y, c);
      }
    }

    // Thick steel lip rim
    for (let y = Math.floor(yTop - ry - 2); y <= Math.ceil(yTop + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const u = (x - cx) / (rx + 1.2);
        const v = (y - yTop) / (ry + 0.9);
        const d = u * u + v * v;
        if (d > 1 || d <= 0.72) continue;
        px(can, x, y, (u < 0.2 && v < 0.4) || (u < -0.5) ? 2 : (bayer(x, y) < 0.72 ? 1 : 2));
      }
    }

    // 2. Brimming glossy dark-ink liquid paint inside top ellipse
    for (let y = Math.floor(yTop - ry); y <= Math.ceil(yTop + ry); y++) {
      for (let x = Math.floor(cx - rx + 2); x <= Math.ceil(cx + rx - 2); x++) {
        const u = (x - cx) / (rx - 2.4);
        const v = (y - yTop) / (ry - 2.0);
        const d = u * u + v * v;
        if (d > 1) continue;
        const w = Math.sin(u * 4.5 + ph * 2.0) * 0.14;
        let c = bayer(x, y) < (0.78 - 0.18 * w + 0.12 * v) ? 1 : 2;
        if (d < 0.65 && u > -0.68 && u < 0.12 && v > -0.58 && v < -0.1) c = 2;
        if (u > -0.5 && u < 0.05 && v > -0.45 && v < -0.25 && ((x + y) & 1) === 0) c = 2;
        px(can, x, y, c);
      }
    }

    // Thick overflowing glossy paint drips cascading down front silver wall
    const stretch = Math.sin(ph) * 5.0;
    const drips = [
      { ox: -23, w: 9.8, len: 24 + Math.sin(ph + 1.0) * 2.8 },
      { ox: -2, w: 11.4, len: 43 + stretch },
      { ox: 18, w: 9.6, len: 32 - Math.sin(ph + 0.5) * 3.4 },
      { ox: 32, w: 6.4, len: 17 + Math.sin(ph + 2.0) * 2.0 }
    ];
    for (let x = Math.floor(cx - rx + 2); x <= Math.floor(cx + rx - 2); x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 0.94) continue;
      const yRim = yTop + ry * Math.sqrt(Math.max(0, 1 - u * u)) - 2;
      let dBot = yRim + 7 + Math.sin(u * 6.0) * 1.8;
      let dc = 0;
      for (const dr of drips) {
        const dx = (x - (cx + dr.ox)) / dr.w;
        if (Math.abs(dx) < 1) {
          const lobe = Math.sqrt(Math.max(0, 1 - dx * dx)) * dr.len;
          if (yRim + lobe > dBot) { dBot = yRim + lobe; dc = dx; }
        }
      }
      for (let y = Math.floor(yRim); y <= Math.ceil(dBot); y++) {
        const ry2 = (y - yRim) / (dBot - yRim || 1);
        let c = 1;
        if (ry2 > 0.90 || dc > 0.65 || dc < -0.78) c = 1;
        else if (dc < -0.22 && dc > -0.58 && ry2 > 0.14 && ry2 < 0.72) c = 2; // crisp wet gloss streak
        else if (bayer(x, y) < 0.72 + ry2 * 0.2) c = 1;
        else c = 2;
        px(can, x, y, c);
      }
      // Crisp drop shadow directly under drip
      for (let k = 1; k <= 3; k++) {
        const sy = Math.ceil(dBot) + k;
        if (sy <= yBot - 6) px(can, x, sy, 1);
      }
    }

    // Detached falling glossy paint droplet ("potari!")
    if (t >= 10 && t <= 26) {
      const p = (t - 10) / 16;
      const dy = Math.round(103 + p * 19);
      const dx = cx - 2;
      if (dy <= yBot - 5) {
        disc(can, dx, dy, 4.0, (ix, iy) => (ix < -0.5 && iy < -0.5 ? 2 : 1));
        px(can, dx, dy - 5, 1);
      }
    }

    // Wire bail handle hanging gracefully across lower front
    for (let i = 0; i <= 110; i++) {
      const a = Math.PI * (i / 110);
      if (a <= 0.1 || a >= Math.PI - 0.1) continue;
      const hx = cx - Math.cos(a) * (rx + 4.2);
      const hy = yTop + 10 + Math.sin(a) * 44;
      px(can, hx, hy - 1, 1);
      px(can, hx, hy, 2);
      px(can, hx, hy + 1, 1);
      px(can, hx, hy + 2, 1);
    }
    disc(can, cx - 42, yTop + 10, 4.6, (dx, dy) => (dx + dy < 0 ? 2 : 1));
    disc(can, cx + 42, yTop + 10, 4.6, (dx, dy) => (dx + dy < 0 ? 2 : 1));

    // 3. DIY Paintbrush resting on the right
    const tilt = Math.sin(ph) * 0.04;
    const pivX = 120, pivY = 129;
    const ca = Math.cos(-tilt), sa = Math.sin(-tilt);
    for (let y = 16; y <= 138; y++) {
      for (let x = 92; x <= 148; x++) {
        const dx = x - pivX, dy = y - pivY;
        const u = pivY + dx * sa + dy * ca;
        const v = (pivX + dx * ca - dy * sa) - (128 - (u - 16) * 0.16);

        // Wooden/colored handle with round hanging hole
        if (u >= 17 && u <= 83) {
          let w = 6.2;
          if (u < 32) w = 7.4 * Math.sqrt(Math.max(0, (u - 16) / 16));
          else if (u < 55) w = 7.4 - (u - 32) * 0.28;
          else if (u < 69) w = 4.6 + (u - 55) * 1.04;
          else w = 10.8;
          if (Math.abs(v) > w) continue;
          if (Math.hypot(v, u - 28) < 2.6) continue; // hanging hole
          const nv = v / (w || 1);
          px(brush, x, y, nv < -0.35 ? 2 : (bayer(x, y) < (0.62 + nv * 0.35) ? 1 : 2));
          continue;
        }
        // Silver ferrule collar with stamped ridges
        if (u > 83 && u <= 99) {
          const w = 11.2 + (u - 83) * 0.18;
          if (Math.abs(v) > w) continue;
          const nv = v / w;
          const ridge = Math.abs(u - 88.5) < 1.3 || Math.abs(u - 94.5) < 1.3;
          px(brush, x, y, ridge ? 1 : (nv < -0.15 ? 2 : (bayer(x, y) < 0.45 ? 1 : 2)));
          continue;
        }
        // Flared bristles heavily dipped in dark wet paint!
        if (u > 99 && u <= 135) {
          const bt = (u - 99) / 36;
          const w = 12.0 + bt * 4.5;
          if (Math.abs(v) > w) continue;
          if (u > 135 - Math.abs(Math.sin(v * 0.62)) * 3.6) continue;
          const strand = Math.sin(v * 1.15);
          const dip = 114 + Math.sin(v * 0.5) * 3.2;
          if (u < dip) {
            px(brush, x, y, (strand < -0.58 || bayer(x, y) < 0.14) ? 1 : 2);
          } else {
            const gloss = v > -7.5 && v < -3.2 && u >= 119 && u <= 125;
            px(brush, x, y, (gloss) ? 2 : (strand > 0.72 && u < 129 && bayer(x, y) < 0.5) ? 2 : 1);
          }
        }
      }
    }

    composite(can, 2);
    composite(brush, 2);

    // Specular wet twinkle star on paint brim
    if (t >= 2 && t <= 9) {
      const r = [0, 2, 4, 5, 3, 2, 0, 0][t - 2];
      if (r >= 2) {
        const sx = 54, sy = 45;
        for (let i = -r - 1; i <= r + 1; i++) {
          if (sy - 1 >= 0) out[(sy - 1) * S + (sx + i)] = INK;
          if (sy + 1 < S) out[(sy + 1) * S + (sx + i)] = INK;
          if (sx - 1 >= 0) out[(sy + i) * S + (sx - 1)] = INK;
          if (sx + 1 < S) out[(sy + i) * S + (sx + 1)] = INK;
        }
        for (let i = -r; i <= r; i++) { out[sy * S + (sx + i)] = PAPER; out[(sy + i) * S + sx] = PAPER; }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_paint_bucket_mono;
},
function(){
const tool_feather_quill_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const quill = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function px(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) arr[y * S + x] = c;
  }
  const offs = [];
  for (let oy = -2; oy <= 2; oy++) {
    for (let ox = -2; ox <= 2; ox++) {
      if (ox * ox + oy * oy <= 5 && (ox || oy)) offs.push(oy * S + ox);
    }
  }
  const offLen = offs.length;

  function composite(layer, y0, y1, x0, x1) {
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const v = layer[i];
        if (!v) continue;
        out[i] = v === 2 ? PAPER : INK;
        if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
        for (let k = 0; k < offLen; k++) {
          const j = i + offs[k];
          if (!layer[j]) out[j] = INK;
        }
      }
    }
  }

  // Precompute bottle base layer (with clear glass interior and static collar/walls)
  const bottleOut = new Uint32Array(N);
  const cx = 56, yBot = 135;
  {
    const baseB = new Uint8Array(N);
    for (let y = 64; y <= yBot; y++) {
      let hw;
      if (y < 73) hw = y < 68 ? 19.0 : 14.8;
      else if (y < 85) hw = 14.8 + (y - 73) * ((36.2 - 14.8) / 12);
      else if (y < 128) hw = 36.2;
      else hw = 36.2 - (y - 128) * 1.6;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1) continue;
        if (y >= 64 && y <= 71) {
          if (y === 64 || y === 71) px(baseB, x, y, 1);
          else px(baseB, x, y, u < -0.15 ? 2 : (bayer(x, y) < 0.48 + u * 0.35 ? 1 : 2));
          continue;
        }
        const thickWall = Math.abs(u) > 0.78 || y >= 126 || (y >= 73 && y <= 84 && Math.abs(u) > 0.65);
        if (thickWall) {
          let dens = 0.08;
          if (u > 0.78) dens = 0.35;
          if (y >= 126) dens = 0.55;
          if (y >= 73 && y <= 82 && u < -0.3) dens = 0.0;
          px(baseB, x, y, bayer(x, y) < dens ? 1 : 2);
        } else {
          px(baseB, x, y, (u > 0.55 && bayer(x, y) < 0.14) ? 1 : 2);
        }
      }
    }
    for (let y = 85; y <= 126; y++) {
      px(baseB, cx - 28, y, 1);
      px(baseB, cx + 28, y, 1);
      if (y >= 89 && y <= 120 && y !== 104) {
        px(baseB, cx - 23, y, 2);
        px(baseB, cx - 22, y, 2);
        px(baseB, cx - 21, y, 2);
      }
    }
    px(baseB, cx - 25, 80, 2); px(baseB, cx - 24, 79, 2);
    // Stamp static bottle with outline into bottleOut
    for (let y = 62; y <= 138; y++) {
      const row = y * S;
      for (let x = 18; x <= 95; x++) {
        const i = row + x;
        const v = baseB[i];
        if (!v) continue;
        bottleOut[i] = v === 2 ? PAPER : INK;
        if (baseB[i - 1] && baseB[i + 1] && baseB[i - S] && baseB[i + S]) continue;
        for (let k = 0; k < offLen; k++) {
          const j = i + offs[k];
          if (!baseB[j]) bottleOut[j] = INK;
        }
      }
    }
  }

  // Precompute quill envelope curves (u = 16/260..1)
  const Q_N = 260;
  const qBaseX = new Float32Array(Q_N + 1);
  const qBaseY = new Float32Array(Q_N + 1);
  const qU2 = new Float32Array(Q_N + 1);
  const qU3 = new Float32Array(Q_N + 1);
  const qWTop = new Float32Array(Q_N + 1);
  const qWBot = new Float32Array(Q_N + 1);
  for (let i = 0; i <= Q_N; i++) {
    const u = i / Q_N;
    qU2[i] = u * u;
    qU3[i] = u * u * u;
    qBaseX[i] = 56.5 + u * 74.0;
    qBaseY[i] = 68.0 - u * 48.0 - Math.sin(u * Math.PI * 0.85) * 16.0;
    if (u >= 0.24) {
      const bu = (u - 0.24) / 0.76;
      const env = Math.sin(Math.pow(bu, 0.68) * Math.PI);
      let wt = env * 25.5;
      let wb = env * 19.5;
      if (Math.abs(bu - 0.28) < 0.032 || Math.abs(bu - 0.62) < 0.028) wb *= 0.56;
      if (Math.abs(bu - 0.45) < 0.026) wt *= 0.62;
      if (Math.abs(bu - 0.76) < 0.022) wt *= 0.68;
      qWTop[i] = wt;
      qWBot[i] = wb;
    }
  }
  const qSX = new Float32Array(Q_N + 1);
  const qSY = new Float32Array(Q_N + 1);

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const sway = Math.sin(ph) * 5.4;
    const tipLag = Math.sin(ph - 0.85) * 6.0;
    const dyCoeff = -Math.sin(ph) * 1.6;
    const slosh = Math.sin(ph - 0.5) * 2.2;
    quill.fill(0);
    out.set(bottleOut);

    // Update only the sloshing ink liquid inside bottle interior (y = 94..125)
    const hw = 36.2;
    const xStart = Math.floor(cx - 28.236);
    const xEnd = Math.ceil(cx + 28.236);
    for (let x = xStart; x <= xEnd; x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 0.78) continue;
      const inkLevel = 97.5 + slosh * u;
      const y0 = Math.max(94, Math.ceil(inkLevel));
      for (let y = y0; y < 126; y++) {
        let c;
        if (y < inkLevel + 3.2) {
          c = (y < inkLevel + 1.6 && u < 0.35) ? 2 : (bayer(x, y) < 0.45 ? 1 : 2);
        } else {
          const nibX = cx + 4 - (y - 83) * 0.28;
          if (Math.abs(x - nibX) < 1.6 && y < 118) {
            c = 2;
          } else {
            const depth = (y - inkLevel) / (126 - inkLevel);
            const dens = depth > 0.45 ? 0.94 : (u < -0.42 ? 0.62 : 0.85);
            c = bayer(x, y) < dens ? 1 : 2;
          }
        }
        out[y * S + x] = c === 2 ? PAPER : INK;
      }
    }
    // Re-stamp vertical beveled facet edge creases & white glass glare bar inside ink zone
    for (let y = 94; y <= 125; y++) {
      out[y * S + (cx - 28)] = INK;
      out[y * S + (cx + 28)] = INK;
      if (y <= 120 && y !== 104) {
        const row = y * S;
        out[row + (cx - 23)] = PAPER;
        out[row + (cx - 22)] = PAPER;
        out[row + (cx - 21)] = PAPER;
      }
    }

    // 2. Graceful snowy-white bird feather quill emerging diagonally from bottle neck
    for (let i = 0; i <= Q_N; i++) {
      const u2 = qU2[i];
      qSX[i] = qBaseX[i] + (sway * u2 + tipLag * qU3[i]) * 0.72;
      qSY[i] = qBaseY[i] + dyCoeff * u2;
    }

    for (let i = 16; i <= Q_N; i++) {
      const wTop = qWTop[i];
      const wBot = qWBot[i];
      if (wTop === 0 && wBot === 0) continue;
      const sx = qSX[i], sy = qSY[i];
      const i2 = i < Q_N ? i + 1 : i;
      const i1 = i < Q_N ? i : i - 1;
      const tx = qSX[i2] - qSX[i1], ty = qSY[i2] - qSY[i1];
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len, ny = tx / len;
      const uPhase = (i / Q_N) * 66.0;
      const notNearTip = (i / Q_N) < 0.9;

      for (let d = -wBot; d <= wTop; d += 0.6) {
        const qx = Math.round(sx + nx * d);
        const qy = Math.round(sy + ny * d);
        if (qx < 4 || qy < 4 || qx >= S - 4 || qy >= S - 4) continue;
        const ad = d >= 0 ? d / (wTop || 1) : -d / (wBot || 1);
        const barb = Math.sin(uPhase - ad * 12.5) > 0.72;
        let c = 2;
        if (d > 0) {
          c = (barb && ad > 0.18 && ad < 0.92 && notNearTip) ? 1 : 2;
        } else {
          const dens = 0.22 + ad * 0.26;
          c = (barb && ad > 0.2) || bayer(qx, qy) < dens ? 1 : 2;
        }
        quill[qy * S + qx] = c;
      }
    }

    // Crisp central curved feather rachis (shaft)
    for (let i = 0; i <= Q_N; i++) {
      const u = i / Q_N;
      const sx = qSX[i], sy = qSY[i];
      const col = u < 0.09 ? 1 : (u < 0.24 ? 2 : 1);
      px(quill, sx, sy, col);
      if (u < 0.35) {
        px(quill, sx + 1, sy, 1);
        px(quill, sx, sy + 1, 1);
      } else {
        px(quill, sx, sy + 1, 1);
      }
    }

    composite(quill, 4, 80, 46, S - 5);

    // Re-stamp front collar lip so quill unmistakably dips INSIDE the bottle neck
    for (let x = cx - 15; x <= cx + 15; x++) {
      const u = (x - cx) / 15;
      out[69 * S + x] = u < 0.2 ? PAPER : INK;
      out[70 * S + x] = u < 0.0 ? PAPER : INK;
      out[71 * S + x] = INK;
      out[72 * S + x] = INK;
    }

    // Twinkling glints near feather crest & bottle shoulder
    if (t >= 8 && t <= 15) {
      const r = [0, 2, 4, 5, 3, 2, 0, 0][t - 8];
      if (r >= 2) {
        const sx = 109, sy = 21;
        for (let i = -r; i <= r; i++) {
          out[(sy - 1) * S + (sx + i)] = INK; out[(sy + 1) * S + (sx + i)] = INK;
          out[(sy + i) * S + (sx - 1)] = INK; out[(sy + i) * S + (sx + 1)] = INK;
        }
        for (let i = -r; i <= r; i++) { out[sy * S + (sx + i)] = PAPER; out[(sy + i) * S + sx] = PAPER; }
      }
    }
    if (t >= 22 && t <= 28) {
      const r = [0, 2, 4, 3, 2, 0, 0][t - 22];
      if (r >= 2) {
        const sx = 30, sy = 83;
        for (let i = -r; i <= r; i++) {
          out[(sy - 1) * S + (sx + i)] = INK; out[(sy + 1) * S + (sx + i)] = INK;
          out[(sy + i) * S + (sx - 1)] = INK; out[(sy + i) * S + (sx + 1)] = INK;
        }
        for (let i = -r; i <= r; i++) { out[sy * S + (sx + i)] = PAPER; out[(sy + i) * S + sx] = PAPER; }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_feather_quill_mono;
},
function(){
const ui_home_solid_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const body = new Uint8Array(N);
  const roof = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function px(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) arr[y * S + x] = c;
  }
  function composite(layer, lw = 2) {
    const offs = [];
    for (let oy = -lw; oy <= lw; oy++) {
      for (let ox = -lw; ox <= lw; ox++) {
        if (ox * ox + oy * oy <= lw * lw + 1 && (ox || oy)) offs.push(oy * S + ox);
      }
    }
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = row + x;
        if (!layer[i]) continue;
        if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
        for (let k = 0; k < offs.length; k++) {
          const j = i + offs[k];
          if (!layer[j]) out[j] = INK;
        }
      }
    }
    for (let i = 0; i < N; i++) {
      const v = layer[i];
      if (v) out[i] = v === 2 ? PAPER : INK;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    body.fill(0);
    roof.fill(0);
    out.fill(0);

    const popSeq = [
      0, 0, -2, -5, -7, -5, -2, 0, 2, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
    ];
    const rdy = popSeq[t];
    const wsq = rdy === 2 ? 2 : 0;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    const cx = 78;

    // 1. Rounded cream-white cottage walls & slate stone plinth base
    const wTop = 62 + wsq, wBot = 132;
    const wL = 37 - wsq, wR = 119 + wsq;
    for (let y = wTop; y <= wBot; y++) {
      for (let x = wL; x <= wR; x++) {
        if (y > wBot - 5 && (x === wL || x === wR || (y > wBot - 2 && (x <= wL + 3 || x >= wR - 3)))) continue;
        const u = (x - wL) / (wR - wL);
        if (y >= 121) {
          // Stone plinth base with woodcut hatch
          const dens = y === 121 ? 0.2 : y >= 129 ? 0.92 : (0.55 + u * 0.25);
          px(body, x, y, bayer(x, y) < dens ? 1 : 2);
          continue;
        }
        // Deep eaves cast shadow band under roof
        if (y < wTop + 10) {
          px(body, x, y, y < wTop + 5 ? 1 : (bayer(x, y) < 0.55 ? 1 : 2));
          continue;
        }
        let dens = u < 0.2 ? 0.0 : u < 0.72 ? 0.05 : u < 0.88 ? 0.18 : 0.34;
        if (y > 112 && u > 0.65) dens += 0.25;
        // Subtle horizontal masonry block lines on side edges
        if ((y === 94 || y === 108) && (x < wL + 12 || x > wR - 12)) dens = 0.9;
        px(body, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }

    // 2. Centered chunky arched wooden door with warmly glowing cross-pane glass!
    const winCy = 97 + wsq;
    for (let y = 85 + wsq; y <= 127; y++) {
      for (let x = cx - 14; x <= cx + 14; x++) {
        const dx = x - cx, dy = y - (99 + wsq);
        if (dy < 0 && dx * dx + dy * dy > 196) continue;
        const onFrame = (dy < 0 && dx * dx + dy * dy > 132) || Math.abs(dx) >= 12;
        if (onFrame) {
          px(body, x, y, (dx < 0 && bayer(x, y) < 0.35) ? 2 : 1);
          continue;
        }
        let dens = 0.42 + (dx / 14) * 0.22;
        if (dx === 0 && y > 107 + wsq) dens = 1.0;
        if (y >= 124) dens = 1.0;
        px(body, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }
    // Door knob & stone doorstep
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      if (i * i + j * j <= 4) px(body, cx + 7 + i, 113 + wsq + j, (i + j <= 0) ? 2 : 1);
    }
    for (let x = cx - 16; x <= cx + 16; x++) {
      px(body, x, 128, 1);
      px(body, x, 129, x < cx + 6 ? 2 : 1);
      px(body, x, 130, x < cx + 2 ? 2 : 1);
      px(body, x, 131, 1);
    }

    // Glowing rounded glass pane inside the door
    for (let dy = -7; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.abs(dx) >= 6 && (dy <= -6 || dy >= 4)) continue;
        if (Math.abs(dx) <= 0.5 || dy === -1) {
          px(body, cx + dx, winCy + dy, 1);
        } else {
          // Bright snowy pane glow pulsing with Bayer soft rim when dimmer
          const c = glow > 0.45 ? 2 : (bayer(cx + dx, winCy + dy) < 0.22 ? 1 : 2);
          px(body, cx + dx, winCy + dy, c);
        }
      }
    }

    // 3. Little rounded chimney on right roof slope
    for (let y = 29 + rdy; y <= 55 + rdy; y++) {
      for (let x = 97; x <= 113; x++) {
        const cap = y <= 35 + rdy;
        let dens = cap ? (x < 105 ? 0.1 : 0.5) : (x < 102 ? 0.25 : x < 108 ? 0.65 : 0.9);
        if (y === 36 + rdy) dens = 1.0;
        px(roof, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }

    // 4. Plump rounded triangular gable roof (distinct dark shingle woodcut tone!)
    for (let y = 21 + rdy; y <= 76 + rdy; y++) {
      const ry = y - (21 + rdy);
      let hw;
      if (ry < 7) hw = 7.0 + ry * 4.5;
      else if (ry < 48) hw = 16.0 + (ry - 5) * 0.87;
      else hw = 54.0;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const dx = x - cx, adx = Math.abs(dx);
        const botLim = ry > 46 ? 75 + rdy - Math.max(0, (adx - 42) * 0.45) : 999;
        if (y > botLim) continue;
        if (y > 70 + rdy && adx < 42) continue;

        let dens = 0.25;
        if (ry <= 3) dens = 0.04;
        else if (dx < 0) dens = adx > hw - 6 ? 0.06 : 0.34;
        else if (dx <= 2.5) dens = 0.08; // ridge crest
        else dens = adx > hw - 6.5 ? 0.92 : (0.68 + (ry / 55) * 0.16);

        // Horizontal stylized shingle course lines
        const course = (ry + 2) % 11;
        if (course < 2 && ry >= 11 && ry <= 48) dens = 0.95;
        else if (course === 2 && ry >= 12 && ry <= 49 && dx < 0) dens = 0.04;
        // Bold curved eaves rim lip
        if (y >= 67 + rdy && y <= 73 + rdy) {
          dens = y <= 69 + rdy ? (dx < 4 ? 0.05 : 0.35) : (dx < 0 ? 0.72 : 0.95);
        }
        px(roof, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }
    // Crisp glossy specular pill highlight on left roof slope
    for (let k = 0; k < 15; k++) {
      const sx = Math.round(69 - k * 2.55), sy = Math.round(35 + rdy + k * 2.9);
      for (let ox = -1; ox <= 2; ox++) for (let oy = 0; oy <= 1; oy++) px(roof, sx + ox, sy + oy, 2);
    }

    composite(body, 3);
    composite(roof, 3);

    // Subtle warm twinkle above door pane at peak glow
    if (glow > 0.78) {
      const sx = cx - 9, sy = 80 + wsq;
      for (let i = -4; i <= 4; i++) {
        out[(sy - 1) * S + (sx + i)] = INK; out[(sy + 1) * S + (sx + i)] = INK;
        out[(sy + i) * S + (sx - 1)] = INK; out[(sy + i) * S + (sx + 1)] = INK;
      }
      for (let i = -3; i <= 3; i++) { out[sy * S + (sx + i)] = PAPER; out[(sy + i) * S + sx] = PAPER; }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_home_solid_mono;
},
function(){
const ui_settings_sliders_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const tracks = new Uint8Array(N);
  const knobs = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function px(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) arr[y * S + x] = c;
  }
  const outlineCache = {};
  function getOffs(lw) {
    if (outlineCache[lw]) return outlineCache[lw];
    const a = [];
    for (let oy = -lw; oy <= lw; oy++) for (let ox = -lw; ox <= lw; ox++) {
      if (ox * ox + oy * oy <= lw * lw + 1 && (ox || oy)) a.push(oy * S + ox);
    }
    return (outlineCache[lw] = a);
  }
  function composite(layer, lw = 2) {
    const offs = getOffs(lw);
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = row + x;
        if (!layer[i]) continue;
        if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
        for (let k = 0; k < offs.length; k++) {
          const j = i + offs[k];
          if (!layer[j]) out[j] = INK;
        }
      }
    }
    for (let i = 0; i < N; i++) {
      const v = layer[i];
      if (v) out[i] = v === 2 ? PAPER : INK;
    }
  }

  function drawTrack(cy, knobX) {
    const x0 = 30, x1 = 126, r = 9.8;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      const dy = y - cy;
      for (let x = Math.floor(x0 - r); x <= Math.ceil(x1 + r); x++) {
        const dx = x < x0 ? x - x0 : x > x1 ? x - x1 : 0;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        // Recessed outer pill bevel rim
        if (d > r - 2.6) {
          px(tracks, x, y, dy < 0 ? 1 : 2);
          continue;
        }
        // Left of knob = active halftone striped track; right = bright recessed groove
        if (x <= knobX) {
          const stripe = ((x - y) & 7) < 2;
          const dens = dy < -3 ? 0.85 : (stripe ? 0.35 : 0.68);
          px(tracks, x, y, bayer(x, y) < dens ? 1 : 2);
        } else {
          const dens = dy < -3.5 ? 0.45 : dy < 2.5 ? 0.08 : 0.0;
          px(tracks, x, y, bayer(x, y) < dens ? 1 : 2);
        }
      }
    }
  }

  function drawKnob(cx, cy, sheen) {
    const r = 16.0;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        // Outer metallic bevel ring
        if (d > r - 3.4) {
          const c = (dx + dy < -5) ? 2 : (dx + dy > 7 ? 1 : (bayer(x, y) < 0.35 ? 1 : 2));
          px(knobs, x, y, c);
          continue;
        }
        // Tactile spherical knob shaded in crisp Bayer halftone
        const ri = r - 3.4;
        const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / (ri * ri)));
        const l = -0.45 * dx / ri - 0.55 * dy / ri + 0.68 * z;
        if (Math.hypot(dx + 5.0, dy + 5.0) < 3.5) { px(knobs, x, y, 2); continue; }
        let dens = 0.88 - l * 0.86;
        if (sheen > 0.7 && Math.abs(dx + dy) < 2.5 && d < 9) dens -= 0.28;
        if (d > ri - 1.5 && dx + dy > 0) dens = 0.96;
        px(knobs, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    tracks.fill(0);
    knobs.fill(0);
    out.fill(0);

    const rows = [
      { y: 39, x: 60 + Math.sin(ph) * 26.5, s: Math.sin(ph) },
      { y: 78, x: 96 + Math.sin(ph + 2.15) * 26.5, s: Math.sin(ph + 2.15) },
      { y: 117, x: 72 + Math.sin(ph + 4.25) * 26.5, s: Math.sin(ph + 4.25) }
    ];
    for (const r of rows) {
      drawTrack(r.y, r.x);
      drawKnob(r.x, r.y, Math.abs(r.s));
    }

    composite(tracks, 3);
    composite(knobs, 3);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_settings_sliders_mono;
}
]);
