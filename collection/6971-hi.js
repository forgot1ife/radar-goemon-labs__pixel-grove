window.pixelBatch("6971-hi",[
function(){
const wooden_fife_flute_hi = (() => {
  // 行進用の細い木製横笛ファイフ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const rose = R("#260f1a", "#3d1820", "#5b2223", "#7d3128", "#a14632", "#c26444", "#de8a62", "#f0b48a", "#fae0bc");
  const brass = R("#3d2214", "#633818", "#8f561e", "#bd7e28", "#e3ad38", "#f7d15c", "#ffefa8", "#fffce0");
  const holeDark = hex("#140812");
  const noteW = R("#94a3c4", "#c5d2e8", "#e8effa", "#ffffff");
  const noteGold = R("#c99422", "#f5cf52", "#fff5b8");
  const outWood = hex("#1d0c16"), outNote = hex("#1e294a");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  function pick(ramp, v, x, y, d = 0.34) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(buf, outC) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { buf[i] = tmpBuf[i]; continue; }
        if (!buf[i] && (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N])) buf[i] = outC;
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Diagonal fife axis: lower-left (22,135) -> upper-right (142,45)
  const ax = 22, ay = 134, bx = 142, by = 46;
  const dx = bx - ax, dy = by - ay;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux; // upper-left facing normal
  const rad = 10.2;

  for (let s = 0; s <= len * 2.2; s++) {
    const along = s / 2.2;
    const u = along / len;
    const cx = ax + ux * along, cy = ay + uy * along;
    const isBrass = u < 0.085 || u > 0.915 || (u > 0.49 && u < 0.545);
    const r = rad + (isBrass ? 1.1 : 0) - u * 0.4;
    for (let p = -Math.ceil(r + 1); p <= Math.ceil(r + 1); p += 0.5) {
      if (Math.abs(p) > r) continue;
      const v = p / r; // -1 bottom-right..+1 top-left
      const z = Math.sqrt(Math.max(0, 1 - v * v));
      const px = Math.round(cx + nx * p), py = Math.round(cy + ny * p);
      if (isBrass) {
        let l = 0.14 + 0.80 * clamp(0.62 * z + 0.34 * v, 0, 1);
        if (Math.abs(v - 0.38) < 0.18) l += 0.22;
        if (Math.abs(u - 0.085) < 0.01 || Math.abs(u - 0.915) < 0.01) l -= 0.18;
        setTmp(px, py, pick(brass, clamp(l, 0.06, 0.99), px, py, 0.28));
      } else {
        // Swirling figured rosewood grain streaks running along barrel axis!
        const warp = snoise(along * 0.09, p * 0.18) * 1.4;
        const grain = Math.sin(p * 0.72 + warp * 2.2) * 0.12 + (snoise(along * 0.2, p * 0.4) - 0.5) * 0.10;
        let l = 0.24 + 0.56 * z + 0.24 * v + grain;
        // Glossy polished hardwood highlight streak along upper-left curve
        if (v > 0.32 && v < 0.52) l += 0.22 * (1 - Math.abs(v - 0.42) / 0.10);
        setTmp(px, py, pick(rose, clamp(l, 0.04, 0.98), px, py, 0.32));
      }
    }
  }
  commit(baseBuf, outWood);

  // Dark bore opening at lower-left end cap + chamfered finger tone holes (6 + embouchure!)
  const holes = [
    { u: 0.20, r: 3.6, oval: 1.45 }, // larger oval embouchure blow-hole
    { u: 0.36, r: 2.9, oval: 1.0 },
    { u: 0.44, r: 2.9, oval: 1.0 },
    { u: 0.61, r: 2.9, oval: 1.0 },
    { u: 0.69, r: 2.9, oval: 1.0 },
    { u: 0.77, r: 2.9, oval: 1.0 },
    { u: 0.85, r: 2.8, oval: 1.0 }
  ];
  for (const h of holes) {
    const hcx = ax + ux * (len * h.u) + nx * 1.8;
    const hcy = ay + uy * (len * h.u) + ny * 1.8;
    for (let oy = -6; oy <= 6; oy++) {
      for (let ox = -6; ox <= 6; ox++) {
        const a = ox * ux + oy * uy;
        const p = ox * nx + oy * ny;
        const d = Math.hypot(a / (h.r * h.oval), p / h.r);
        const idx = (Math.round(hcy) + oy) * N + (Math.round(hcx) + ox);
        if (d < 0.92) baseBuf[idx] = holeDark;
        else if (d < 1.25) baseBuf[idx] = p < 0 ? rose[7] : rose[1];
      }
    }
  }

  // Draw floating crisp beamed eighth-note / single eighth-note!
  function drawNote(cx, cy, double, scale) {
    if (scale <= 0.1) return;
    const drawHead = (hx, hy) => {
      for (let oy = -5; oy <= 5; oy++) for (let ox = -6; ox <= 6; ox++) {
        const d = Math.hypot((ox * 0.8 + oy * 0.4) / 4.2, (-ox * 0.3 + oy * 0.9) / 3.0);
        if (d <= scale) setTmp(hx + ox, hy + oy, pick(noteW, clamp(0.88 - (ox + oy) * 0.08, 0.2, 0.99), hx + ox, hy + oy, 0.2));
      }
    };
    const h1x = Math.round(cx), h1y = Math.round(cy);
    drawHead(h1x, h1y);
    const stemH = Math.round(18 * scale);
    for (let y = 0; y <= stemH; y++) {
      setTmp(h1x + 3, h1y - y, noteW[3]);
      setTmp(h1x + 2, h1y - y, noteW[2]);
    }
    if (double) {
      const h2x = Math.round(cx + 12 * scale), h2y = Math.round(cy - 3 * scale);
      drawHead(h2x, h2y);
      for (let y = 0; y <= stemH; y++) {
        setTmp(h2x + 3, h2y - y, noteW[3]);
        setTmp(h2x + 2, h2y - y, noteW[2]);
      }
      // Connecting top beam bar
      for (let x = 2; x <= Math.round(12 * scale) + 3; x++) {
        const byBeam = Math.round(h1y - stemH - (x / (12 * scale)) * 3 * scale);
        for (let t = 0; t < 3; t++) setTmp(h1x + x, byBeam + t, noteW[t === 0 ? 3 : 2]);
      }
    } else {
      // Curving flag tail
      for (let i = 0; i <= 9; i++) {
        const u = i / 9;
        const fx = h1x + 3 + Math.round(u * 7 * scale);
        const fy = h1y - stemH + Math.round(u * u * 11 * scale);
        setTmp(fx, fy, noteW[3]); setTmp(fx, fy + 1, noteW[2]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    frameBuf.set(baseBuf);

    // Subtle metallic sheen sweeping along brass ferrules & rosewood curve
    const glintU = (phase * 1.3) % 1.0;
    const gx = Math.round(ax + ux * len * glintU + nx * 5.0);
    const gy = Math.round(ay + uy * len * glintU + ny * 5.0);
    if (gx > 10 && gx < N - 10 && gy > 10 && gy < N - 10) {
      for (let i = -3; i <= 3; i++) {
        if (Math.abs(i) <= 2) {
          frameBuf[gy * N + gx + i] = brass[7];
          frameBuf[(gy + i) * N + gx] = brass[7];
        }
      }
    }

    // Two joyful musical notes rising & dancing off the upper-right flute mouth!
    const p1 = phase;
    const n1x = 96 + Math.sin(p1 * Math.PI * 2) * 5;
    const n1y = 48 - p1 * 18;
    const n1s = 0.85 + 0.15 * Math.sin(p1 * Math.PI * 2);
    drawNote(n1x, n1y, true, n1s);
    commit(frameBuf, outNote);

    const p2 = (phase + 0.45) % 1.0;
    const n2x = 64 + Math.cos(p2 * Math.PI * 2) * 5;
    const n2y = 66 - p2 * 16;
    drawNote(n2x, n2y, false, 0.72 + 0.18 * Math.sin(p2 * Math.PI * 2));
    commit(frameBuf, outNote);

    // Tiny golden musical twinkle specks near notes
    for (const [tx, ty, off] of [[116, 26, 0.1], [82, 34, 0.55], [130, 38, 0.8]]) {
      const sp = (phase + off) % 1.0;
      if (sp < 0.35) {
        const s = 1 - Math.abs(sp - 0.175) / 0.175;
        const r = Math.round(s * 3);
        for (let i = -r; i <= r; i++) {
          frameBuf[ty * N + tx + i] = noteGold[r > 1 ? 2 : 1];
          frameBuf[(ty + i) * N + tx] = noteGold[r > 1 ? 2 : 1];
        }
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_fife_flute_hi;
},
function(){
const river_cobble_ford_pad_hi = (() => {
  // 丸石が敷き詰まる浅瀬の渡河床　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const waterMask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const water = R("#1a4f78", "#266f9e", "#3a94c2", "#5eb8de", "#91d6f0", "#c9edfa", "#f2fbff", "#ffffff");
  const stoneG = R("#303442", "#4b5163", "#6d7487", "#959dad", "#c1c7d4", "#e6eaf0");
  const stoneB = R("#3b2f2e", "#594842", "#7d6759", "#a68e7b", "#ccb6a2", "#ebdccb");
  const stoneW = R("#5e6473", "#858c9c", "#adb4c2", "#cfd5e0", "#ebeef2", "#fffefa");
  const earth = R("#2d1f21", "#4a332b", "#6b4a38", "#8f674b", "#b38764");
  const outWater = hex("#18324f"), outEarth = hex("#1a1116");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  function pick(ramp, v, x, y, d = 0.36) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Smooth rounded river stepping tile (x=18..146, y=28..140)
  const x0 = 18, x1 = 146, y0 = 28, y1 = 126, rad = 22;
  function inPad(x, y, topY = y0, botY = y1) {
    if (x < x0 || x > x1 || y < topY || y > botY) return false;
    let dx = 0, dy = 0;
    if (x < x0 + rad) dx = x0 + rad - x;
    else if (x > x1 - rad) dx = x - (x1 - rad);
    if (y < topY + rad) dy = topY + rad - y;
    else if (y > botY - rad) dy = y - (botY - rad);
    return dx * dx + dy * dy <= rad * rad;
  }

  // Smooth polished river cobbles arranged naturally for crossing ford
  const cobbles = [
    { cx: 48, cy: 52, rx: 14, ry: 9.5, ramp: stoneB },
    { cx: 88, cy: 48, rx: 13, ry: 8.5, ramp: stoneG },
    { cx: 120, cy: 62, rx: 12, ry: 8.5, ramp: stoneW },
    { cx: 64, cy: 74, rx: 15, ry: 10.0, ramp: stoneW },
    { cx: 99, cy: 78, rx: 13, ry: 9.0, ramp: stoneG },
    { cx: 41, cy: 89, rx: 13, ry: 9.0, ramp: stoneG },
    { cx: 74, cy: 103, rx: 16, ry: 10.5, ramp: stoneB },
    { cx: 112, cy: 102, rx: 14, ry: 9.5, ramp: stoneW }
  ];

  // 1. Thick earthen submerged riverbed strata wall underneath pad (y=108..140)
  for (let y = 110; y <= 141; y++) {
    for (let x = x0; x <= x1; x++) {
      if (inPad(x, y, 102, 140)) {
        const strata = snoise(x * 0.16, y * 0.42);
        const l = 0.56 - (y - 110) * 0.016 + (strata - 0.5) * 0.34;
        baseBuf[y * N + x] = pick(earth, clamp(l, 0.06, 0.92), x, y, 0.38);
      }
    }
  }
  // 2. Water top mask
  const waterPx = [];
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (!inPad(x, y)) continue;
      const idx = y * N + x;
      waterMask[idx] = 1;
      waterPx.push(x, y);
    }
  }
  // Crisp outer hue-shifted outline around entire river slab
  for (let y = y0 - 1; y <= 142; y++) {
    for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (waterMask[i] || baseBuf[i]) continue;
      if (waterMask[i - 1] || waterMask[i + 1] || waterMask[i - N] || waterMask[i + N] ||
          baseBuf[i - 1] || baseBuf[i + 1] || baseBuf[i - N] || baseBuf[i + N]) {
        baseBuf[i] = y > 120 ? outEarth : outWater;
      }
    }
  }

  // Pre-bake static cobble stone pixels & foam halo lookup lists for fast frames
  const stoneIdx = [], stoneCol = [], cobbleMask = new Uint8Array(N * N);
  const foamIdx = [], foamAng = [], foamThr = [], foamRim = [], foamShadIdx = [];
  for (const c of cobbles) {
    for (let y = Math.floor(c.cy - c.ry - 3); y <= Math.ceil(c.cy + c.ry + 4); y++) {
      for (let x = Math.floor(c.cx - c.rx - 5); x <= Math.ceil(c.cx + c.rx + 4); x++) {
        if (x < x0 + 2 || x > x1 - 2 || y < y0 + 2 || y > y1 - 2) continue;
        const u = (x - c.cx) / c.rx, v = (y - c.cy) / c.ry;
        const rr = u * u + v * v;
        const idx = y * N + x;
        if (!waterMask[idx]) continue;
        if (rr <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - rr));
          const grain = (snoise(x * 0.32, y * 0.32) - 0.5) * 0.12;
          let l = 0.22 + 0.68 * clamp(-0.42 * u - 0.54 * v + 0.72 * z, 0, 1) + grain;
          if (v > 0.42) l -= 0.20;
          if (Math.hypot(u + 0.30, v + 0.32) < 0.24) l += 0.26;
          baseBuf[idx] = pick(c.ramp, clamp(l, 0.05, 0.99), x, y, 0.32);
          cobbleMask[idx] = 1;
          stoneIdx.push(idx);
          stoneCol.push(baseBuf[idx]);
        } else if (rr <= 1.62) {
          if (u < 0.35 && bayer(x, y) < (1.62 - rr) * 1.4) {
            foamIdx.push(idx);
            foamAng.push(Math.atan2(v, u) * 3.0 + c.cx);
            foamThr.push(rr < 1.24 ? water[7] : water[6]);
          } else if (v > 0.15 && rr < 1.32 && bayer(x, y) < 0.55) {
            foamShadIdx.push(idx);
          }
        }
      }
    }
  }
  const wLen = waterPx.length >> 1;
  const wIdxArr = new Int32Array(wLen);
  const wXArr = new Int16Array(wLen);
  const wYArr = new Int16Array(wLen);
  const wBaseL = new Float32Array(wLen);
  const wBayOff = new Float32Array(wLen);
  const wSinY = new Float32Array(wLen);
  const wPhase2 = new Float32Array(wLen);
  let wCount = 0;
  for (let k = 0; k < waterPx.length; k += 2) {
    const x = waterPx[k], y = waterPx[k + 1];
    const idx = y * N + x;
    if (cobbleMask[idx]) continue;
    wIdxArr[wCount] = idx;
    wXArr[wCount] = x;
    wYArr[wCount] = y;
    wBaseL[wCount] = 0.28 + (1 - (y - y0) / (y1 - y0)) * 0.16 + (y < y0 + 4 ? 0.20 : 0);
    wBayOff[wCount] = (bayer(x, y) - 0.5) * 0.38;
    wSinY[wCount] = Math.sin(y * 0.16) * 2.1;
    wPhase2[wCount] = -y * 0.11;
    wCount++;
  }
  // Precompute 256-entry sin lookup for fast water caustics
  const SIN_N = 256, SIN_LUT = new Float32Array(SIN_N), TWO_PI = Math.PI * 2;
  for (let i = 0; i < SIN_N; i++) SIN_LUT[i] = Math.sin(i / SIN_N * TWO_PI);
  const S_SCALE = SIN_N / TWO_PI;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const scroll = phase * TWO_PI;
    const shiftX = phase * 28;
    frameBuf.set(baseBuf);

    // 1. Flowing shallow turquoise river water with shimmering caustics (cobbles stay baked!)
    for (let i = 0; i < wCount; i++) {
      const sx = wXArr[i] - shiftX;
      const a1 = ((sx * 0.14 + wSinY[i]) * S_SCALE) & 255;
      const a2 = ((sx * 0.22 + wPhase2[i] + scroll + 1.5708) * S_SCALE) & 255;
      const c = SIN_LUT[a1] * 0.5 + SIN_LUT[a2] * 0.5 + 0.35;
      const cc = c <= 0 ? 0 : c >= 1 ? 1 : c * c;
      let l = wBaseL[i] + cc * 0.42;
      if (l < 0.08) l = 0.08; else if (l > 0.96) l = 0.96;
      const ri = Math.floor(l * 7 + wBayOff[i]);
      frameBuf[wIdxArr[i]] = water[ri < 0 ? 0 : ri > 7 ? 7 : ri];
    }

    // 2. Submerged refraction shadow & animated white riffle foam around cobbles
    for (let i = 0; i < foamShadIdx.length; i++) {
      const idx = foamShadIdx[i];
      if (!cobbleMask[idx]) frameBuf[idx] = water[0];
    }
    const sc2 = scroll * 2;
    for (let i = 0; i < foamIdx.length; i++) {
      const idx = foamIdx[i];
      if (!cobbleMask[idx] && SIN_LUT[((foamAng[i] + sc2) * S_SCALE) & 255] > 0.05) {
        frameBuf[idx] = foamThr[i];
      }
    }

    // 3. Crisp flowing white foam streaks drifting across shallow channels
    for (const [fx0, fy, fLen, off] of [[24, 62, 16, 0.0], [52, 87, 14, 0.32], [28, 114, 18, 0.65], [82, 64, 12, 0.80]]) {
      const p = (phase + off) % 1.0;
      const sx = Math.round(fx0 + p * 84);
      for (let i = 0; i < fLen; i++) {
        const px = sx + i;
        const py = Math.round(fy + Math.sin(i * 0.45 + scroll) * 1.2);
        const idx = py * N + px;
        if (px > x0 + 4 && px < x1 - 4 && waterMask[idx] && !cobbleMask[idx]) {
          const cur = frameBuf[idx];
          if (cur === water[0] || cur === water[1] || cur === water[2] || cur === water[3] || cur === water[4]) {
            frameBuf[idx] = i > 2 && i < fLen - 3 ? water[7] : water[5];
          }
        }
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return river_cobble_ford_pad_hi;
},
function(){
const harbor_dredger_barge_hi = (() => {
  // 海底をさらう小さな浚渫作業船　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const hullRed = R("#3d1222", "#691d2b", "#962932", "#bf3938", "#de574a", "#f5856c");
  const steel = R("#262b3d", "#3d465e", "#5b6782", "#818fa8", "#adb9cc", "#dce3ed");
  const cabinW = R("#8792ab", "#b4bdd1", "#d6ddeb", "#eef2f7", "#ffffff");
  const winBlue = R("#1e3866", "#2f5d9c", "#508fd1", "#8cc6f2", "#e3f5ff");
  const yellow = R("#5e3614", "#8f5414", "#bd7916", "#e0a224", "#f7cc3e", "#ffea82");
  const wave = R("#132b54", "#1d467d", "#2c6ba6", "#4696cc", "#74c1e8", "#bce7fa", "#f2fbff");
  const beacon = R("#a34712", "#f59d2a", "#fff2a8");
  const outDark = hex("#181626"), outWave = hex("#102242");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  function pick(ramp, v, x, y, d = 0.34) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(outC = outDark) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { frameBuf[i] = tmpBuf[i]; continue; }
        if (!frameBuf[i] && (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N])) frameBuf[i] = outC;
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }
  function rectFn(x0, y0, x1, y1, fn) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) setTmp(x, y, fn(x, y));
    }
  }
  function line(x0, y0, x1, y1, r, ramp) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
        if (Math.hypot(ox, oy) <= r) {
          setTmp(Math.round(px + ox), Math.round(py + oy), pick(ramp, clamp(0.68 - ox * 0.14 - oy * 0.18, 0.12, 0.96), Math.round(px + ox), Math.round(py + oy), 0.28));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const waveAng = phase * Math.PI * 2;
    const bobY = Math.round(Math.sin(waveAng) * 2.8);
    const boomRaise = Math.sin(waveAng) * 0.16; // crane boom gently lifts & lowers!
    frameBuf.fill(0);

    // 1. Wheelhouse deck cabin, mast, roof overhang & amber beacon (left deck)
    const cabY = 58 + bobY;
    // Mast pole + radar crossbar
    rectFn(42, 26 + bobY, 44, cabY, (x, y) => pick(steel, 0.65 - (x - 42) * 0.15, x, y, 0.2));
    rectFn(35, 36 + bobY, 51, 38 + bobY, (x, y) => pick(steel, 0.72, x, y, 0.2));
    // Pulsing masthead amber beacon
    const bp = 0.5 + 0.5 * Math.sin(waveAng * 2);
    for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
      if (ox * ox + oy * oy <= 7) setTmp(43 + ox, 25 + bobY + oy, beacon[bp > 0.6 ? 2 : bp > 0.3 ? 1 : 0]);
    }
    commit();

    // Main white marine wheelhouse
    rectFn(29, cabY, 63, 102 + bobY, (x, y) => {
      const ly = y - cabY, lx = x - 29;
      if (ly < 4) return pick(steel, 0.42 + (3 - ly) * 0.14, x, y, 0.25); // roof cap
      // Bridge glass cabin band
      if (ly >= 10 && ly <= 24 && lx >= 4 && lx <= 29) {
        if (lx === 16 || lx === 17) return cabinW[2];
        const glare = Math.abs((lx - 10) + (ly - 10) * 0.6) < 3 ? 0.35 : 0;
        return pick(winBlue, clamp(0.42 - (ly - 10) * 0.02 + glare, 0.1, 0.98), x, y, 0.26);
      }
      const rust = (snoise(x * 0.25, y * 0.25) - 0.5) * 0.08;
      return pick(cabinW, clamp(0.84 - (lx / 34) * 0.26 - (ly > 36 ? 0.18 : 0) + rust, 0.15, 0.98), x, y, 0.30);
    });
    commit();

    // 2. Safety-yellow crane pedestal & pivoting steel lattice boom arm + dangling clamshell dredging bucket!
    const pivX = 78, pivY = 92 + bobY;
    rectFn(67, 81 + bobY, 89, 103 + bobY, (x, y) => {
      const l = 0.72 - (y - (81 + bobY)) * 0.015 - (x - 67) * 0.012;
      if (x >= 72 && x <= 84 && y >= 85 + bobY && y <= 93 + bobY) return pick(winBlue, 0.52, x, y, 0.22);
      return pick(yellow, clamp(l, 0.14, 0.96), x, y, 0.30);
    });
    commit();

    const boomAng = -0.62 - boomRaise;
    const tipX = pivX + Math.cos(boomAng) * 56;
    const tipY = pivY + Math.sin(boomAng) * 56;
    // Twin yellow truss boom chords + diagonal lattice struts
    line(pivX, pivY - 5, tipX, tipY - 3, 2.4, yellow);
    line(pivX + 4, pivY + 3, tipX, tipY + 3, 2.2, yellow);
    for (let s = 1; s <= 5; s++) {
      const u = s / 6;
      const ux1 = pivX + (tipX - pivX) * u, uy1 = pivY + (tipY - pivY) * u;
      line(ux1, uy1 - 3, ux1 + 4, uy1 + 3, 1.0, yellow);
    }
    commit();

    // Cable & heavy steel dredging clamshell bucket descending/rising smoothly!
    const cableLen = 30 + (1 - Math.sin(waveAng)) * 8;
    const bkX = Math.round(tipX), bkY = Math.round(tipY + cableLen);
    line(tipX, tipY + 3, bkX, bkY - 4, 0.9, steel);
    const jawOpen = 0.35 + 0.35 * (0.5 + 0.5 * Math.cos(waveAng));
    for (const dir of [-1, 1]) {
      const jPts = [
        [bkX + dir * 2, bkY - 5],
        [bkX + dir * (11 + jawOpen * 5), bkY + 4],
        [bkX + dir * (8 + jawOpen * 3), bkY + 13],
        [bkX + dir * 2, bkY + 10]
      ];
      line(jPts[0][0], jPts[0][1], jPts[1][0], jPts[1][1], 2.2, steel);
      line(jPts[1][0], jPts[1][1], jPts[2][0], jPts[2][1], 2.8, steel);
      line(jPts[2][0], jPts[2][1], jPts[3][0], jPts[3][1], 2.4, steel);
    }
    commit();

    // 3. Riveted crimson-red steel barge hull (x=20..124, y=100..128)
    for (let y = 100 + bobY; y <= 126 + bobY; y++) {
      const ly = y - (100 + bobY);
      const xL = 20 + Math.max(0, ly - 16) * 0.6;
      const xR = 120 - Math.max(0, ly - 16) * 0.4 + (ly < 4 ? 3 : 0);
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let col;
        if (ly < 3) col = steel[4]; // gunwale deck rail lip
        else if (ly > 18) col = pick(steel, clamp(0.28 - (ly - 18) * 0.025, 0.05, 0.55), x, y, 0.28); // lower dark hull band
        else {
          const rivet = (ly === 6 || ly === 15) && (x % 10 === 0) ? -0.22 : 0;
          const seam = x % 24 === 0 ? -0.14 : 0;
          const l = 0.68 - ly * 0.022 - (x - 20) * 0.002 + rivet + seam + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.08;
          col = pick(hullRed, clamp(l, 0.08, 0.96), x, y, 0.34);
        }
        setTmp(x, y, col);
      }
    }
    // Rubber fender bumpers along side hull
    for (const fx of [36, 62, 88, 108]) {
      rectFn(fx, 105 + bobY, fx + 4, 117 + bobY, (x, y) => pick(steel, 0.16 + (fx === x ? 0.12 : 0), x, y, 0.2));
    }
    commit();

    // Small circular white-rimmed hull porthole
    for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
      const d = Math.hypot(ox, oy);
      if (d < 2.2) frameBuf[(111 + bobY + oy) * N + (48 + ox)] = winBlue[2];
      else if (d < 3.4) frameBuf[(111 + bobY + oy) * N + (48 + ox)] = cabinW[4];
    }

    // 4. Rolling scalloped deep-blue-to-foam harbor waves across bottom edge!
    for (let x = 16; x <= 148; x++) {
      const wTop = 123 + Math.sin(x * 0.12 - waveAng) * 3.8 + Math.cos(x * 0.23 + waveAng) * 1.4;
      const wBot = 144 - Math.pow(Math.max(0, Math.abs(x - 82) - 56) / 14, 2) * 10;
      const yTop = Math.round(wTop), yBot = Math.round(wBot);
      for (let y = yTop; y <= yBot; y++) {
        const d = y - yTop;
        let l = 0.78 - (d / Math.max(1, yBot - yTop)) * 0.68;
        // White spray foam crest along wave peak
        if (d <= 2) l = d === 0 ? 0.99 : 0.84;
        else if (Math.sin(x * 0.16 + y * 0.24 - waveAng) > 0.74 && d < 9) l += 0.26;
        const idx = y * N + x;
        frameBuf[idx] = pick(wave, clamp(l, 0.04, 0.99), x, y, 0.36);
      }
      if (yTop - 1 > 4 && frameBuf[(yTop - 1) * N + x] === 0) frameBuf[(yTop - 1) * N + x] = outWave;
      if (yBot + 1 < N - 4) frameBuf[(yBot + 1) * N + x] = outWave;
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_dredger_barge_hi;
},
function(){
const wooden_stacking_rainbow_hi = (() => {
  // 七色アーチの木製虹積み木　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const arcs = [
    { rx: 63, ry: 67, thick: 9.2, ramp: R("#541422", "#85212a", "#b53332", "#db4d40", "#f2745c", "#ffaa8a") },
    { rx: 54, ry: 58, thick: 9.0, ramp: R("#592214", "#8c3b18", "#bf5b1c", "#e67e28", "#faa843", "#ffd678") },
    { rx: 45, ry: 49, thick: 8.8, ramp: R("#5e3e12", "#916615", "#c4941a", "#e8c02c", "#fae058", "#fff59e") },
    { rx: 36, ry: 40, thick: 8.5, ramp: R("#1c3d24", "#2c6131", "#418c3d", "#63b54e", "#8fd669", "#c8f09c") },
    { rx: 27, ry: 31, thick: 8.2, ramp: R("#142f4f", "#1e4b7a", "#2b6fa8", "#4898d4", "#7ac0ed", "#bae4fa") },
    { rx: 18, ry: 22, thick: 7.8, ramp: R("#191e4a", "#253070", "#35499e", "#506bc9", "#7c96ed", "#b8c7fa") },
    { rx: 9.5, ry: 12.5, thick: 9.8, ramp: R("#34184a", "#522570", "#76389c", "#9e57c4", "#c484e3", "#e6bef7") }
  ];
  const outDark = hex("#261821");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  function pick(ramp, v, x, y, d = 0.34) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Pre-bake each individual stained wooden arch sprite + bounding box for ultra-fast blitting!
  const cx = 79, baseY = 128, depX = 6, depY = -4;
  const sprites = arcs.map((a, idx) => {
    const isViolet = idx === 6;
    const rxO = a.rx, ryO = a.ry;
    const rxI = Math.max(0, a.rx - a.thick), ryI = Math.max(0, a.ry - a.thick);
    tmpBuf.fill(0);
    let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

    for (let y = baseY - ryO - 6; y <= baseY + 4; y++) {
      for (let x = cx - rxO - 2; x <= cx + rxO + depX + 2; x++) {
        const dx = x - (cx + depX), dy = y - (baseY + depY);
        if (dy > 4) continue;
        const dO = Math.hypot(dx / rxO, dy / ryO);
        const dI = isViolet ? 2.0 : Math.hypot(dx / rxI, dy / ryI);
        if (dO <= 1.0 && dI >= 1.0) {
          const wood = (snoise(x * 0.14, y * 0.42) - 0.5) * 0.18;
          const shade = 0.24 + (dx < 0 ? 0.12 : -0.06) + wood;
          tmpBuf[y * N + x] = pick(a.ramp, clamp(shade, 0.04, 0.56), x, y, 0.34);
          if (x < bx0) bx0 = x;
          if (x > bx1) bx1 = x;
          if (y < by0) by0 = y;
          if (y > by1) by1 = y;
        }
      }
    }
    for (let y = baseY - ryO - 2; y <= baseY + 2; y++) {
      for (let x = cx - rxO - 2; x <= cx + rxO + 2; x++) {
        const dx = x - cx, dy = y - baseY;
        if (dy > 1) continue;
        const dO = Math.hypot(dx / rxO, dy / ryO);
        const dI = isViolet ? 2.0 : Math.hypot(dx / rxI, dy / ryI);
        if (dO <= 1.0 && dI >= 1.0) {
          const warp = snoise(x * 0.08, y * 0.20) * 2.2;
          const grain = Math.sin(y * 0.65 + warp) * 0.12 + (snoise(x * 0.28, y * 0.45) - 0.5) * 0.10;
          const rim = dO > 0.90 && dy < 0 ? 0.24 : (!isViolet && dI < 1.12 ? -0.18 : 0);
          const l = 0.62 - (dx / rxO) * 0.18 - (dy / ryO) * 0.16 + grain + rim;
          tmpBuf[y * N + x] = pick(a.ramp, clamp(l, 0.12, 0.98), x, y, 0.34);
          if (x < bx0) bx0 = x;
          if (x > bx1) bx1 = x;
          if (y < by0) by0 = y;
          if (y > by1) by1 = y;
        }
      }
    }
    // Extract tight sprite buffer with 1px dark hue-shifted outline
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const pixels = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        const p = (y - y0) * w + (x - x0);
        if (tmpBuf[i]) { pixels[p] = tmpBuf[i]; continue; }
        if (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N]) pixels[p] = outDark;
      }
    }
    return { x0, y0, w, h, pixels };
  });

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    frameBuf.fill(0);

    for (let i = 0; i < sprites.length; i++) {
      const wavePos = ((phase - i * 0.085) % 1 + 1) % 1;
      const lift = wavePos < 0.42 ? Math.round(Math.sin((wavePos / 0.42) * Math.PI) * (9.5 + (6 - i) * 1.4)) : 0;
      const sp = sprites[i];
      for (let sy = 0; sy < sp.h; sy++) {
        const dy = sp.y0 + sy - lift;
        if (dy < 4 || dy >= N - 4) continue;
        const srcRow = sy * sp.w;
        const dstRow = dy * N + sp.x0;
        for (let sx = 0; sx < sp.w; sx++) {
          const c = sp.pixels[srcRow + sx];
          if (c) frameBuf[dstRow + sx] = c;
        }
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_stacking_rainbow_hi;
},
function(){
const pet_fountain_bowl_post_hi = (() => {
  // 低い水皿が付いた犬用水飲み柱　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const frameBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(hex); }

  const ironG = R("#10211c", "#18362a", "#24523b", "#357050", "#4d9168", "#70b587", "#9cd4aa");
  const chrome = R("#383f52", "#5a637a", "#828ca3", "#adb7cc", "#d8e0ed", "#f7f9fc", "#ffffff");
  const stone = R("#2d2c38", "#484757", "#686675", "#8c8996", "#b5b2bd", "#dcd9e0");
  const water = R("#21548a", "#3278bd", "#52a3de", "#88ccf5", "#c4ebff", "#f2fbff", "#ffffff");
  const outGreen = hex("#0c1a16"), outMetal = hex("#222838");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  function pick(ramp, v, x, y, d = 0.34) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setTmp(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || iy < 5 || ix > N - 6 || iy > N - 6) return;
    tmpBuf[iy * N + ix] = c;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }
  function commit(buf, outC) {
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { buf[i] = tmpBuf[i]; continue; }
        if (!buf[i] && (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N])) buf[i] = outC;
      }
    }
    for (let y = by0; y <= by1; y++) tmpBuf.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 1. Stone / slate park curb plinth base supporting column & pet bowl (x=28..142, y=126..145)
  for (let y = 122; y <= 146; y++) {
    for (let x = 28; x <= 142; x++) {
      const u = (x - 85) / 56, v = (y - 134) / 11;
      if (u * u + v * v <= 1.0) {
        const grain = (snoise(x * 0.28, y * 0.35) - 0.5) * 0.22;
        let l = 0.56 - v * 0.26 - u * 0.12 + grain;
        if (y > 137) l -= 0.18;
        setTmp(x, y, pick(stone, clamp(l, 0.06, 0.92), x, y, 0.38));
      }
    }
  }
  commit(baseBuf, outMetal);

  // 2. Vintage fluted dark-green cast-iron water fountain post! (cx=58, y=18..134)
  const pcx = 58;
  for (let y = 36; y <= 134; y++) {
    let hw = 11.5;
    if (y >= 36 && y <= 46) hw = 14.5 - Math.abs(y - 41) * 0.35; // upper cap collar
    else if (y >= 64 && y <= 71) hw = 13.5 - Math.abs(y - 67.5) * 0.4; // mid band collar
    else if (y >= 112 && y <= 122) hw = 13.8 + (y - 112) * 0.22; // stepped base flare
    else if (y > 122) hw = 16.0 + (y - 122) * 0.38;
    for (let x = Math.floor(pcx - hw); x <= Math.ceil(pcx + hw); x++) {
      const u = (x - pcx) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      // Fluted vertical cast-iron ribs along shaft!
      const flute = (y > 47 && y < 112 && (y < 64 || y > 71)) ? Math.sin(u * Math.PI * 3.5) * 0.14 : 0;
      const ironNoise = (snoise(x * 0.32, y * 0.32) - 0.5) * 0.08;
      let l = 0.20 + 0.62 * z - 0.28 * u + flute + ironNoise;
      if (y === 41 || y === 67 || y === 116) l += 0.14;
      setTmp(x, y, pick(ironG, clamp(l, 0.04, 0.98), x, y, 0.34));
    }
  }
  // Decorative vintage bronze/brass collar plaque accent on cast-iron post
  for (let y = 78; y <= 90; y++) {
    for (let x = pcx - 7; x <= pcx + 7; x++) {
      const border = x === pcx - 7 || x === pcx + 7 || y === 78 || y === 90;
      setTmp(x, y, border ? hex("#5c3a1d") : y < 83 ? hex("#d9a84a") : hex("#9c6c29"));
    }
  }
  // Ornate domed cast-iron finial crown (y=16..37)
  for (let y = 16; y <= 37; y++) {
    const uMax = y < 22 ? 4.2 + (y - 16) * 0.4 : Math.sqrt(Math.max(0, 1 - ((y - 36) / 16) ** 2)) * 13.8;
    for (let x = Math.floor(pcx - uMax); x <= Math.ceil(pcx + uMax); x++) {
      const u = (x - pcx) / Math.max(1, uMax);
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const l = 0.22 + 0.68 * z - 0.26 * u + (y < 23 ? 0.14 : 0);
      setTmp(x, y, pick(ironG, clamp(l, 0.06, 0.98), x, y, 0.32));
    }
  }
  commit(baseBuf, outGreen);

  // Small brass/chrome side push-button valve cap on left of post
  for (let oy = -4; oy <= 4; oy++) for (let ox = -5; ox <= 2; ox++) {
    if (Math.abs(ox) <= 4 && Math.abs(oy) <= 3) setTmp(43 + ox, 67 + oy, pick(chrome, clamp(0.68 - oy * 0.12 - ox * 0.08, 0.14, 0.98), 43 + ox, 67 + oy, 0.24));
  }
  commit(baseBuf, outMetal);

  // 3. Projecting brushed chrome curved faucet spout (68, 52 -> 104, 62)
  for (let s = 0; s <= 40; s++) {
    const u = s / 40;
    const fx = 68 + u * 35;
    const fy = 52 + (u > 0.72 ? Math.pow((u - 0.72) / 0.28, 2) * 11 : 0);
    const r = u < 0.12 ? 6.0 : 4.2;
    for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
      if (Math.hypot(ox, oy) <= r) {
        const l = 0.20 + 0.74 * (1 - Math.abs(oy) / (r + 0.2)) - oy * 0.09;
        setTmp(Math.round(fx + ox), Math.round(fy + oy), pick(chrome, clamp(l, 0.10, 0.99), Math.round(fx + ox), Math.round(fy + oy), 0.26));
      }
    }
  }
  commit(baseBuf, outMetal);

  // 4. Low polished stainless-steel dog water bowl attached on right side! (cx=106, cy=120, rx=28, ry=11)
  const bcx = 106, bcy = 117;
  // Bowl outer curved stainless shell wall
  for (let y = 115; y <= 135; y++) {
    const v = (y - 115) / 20;
    const hw = 27.5 - v * 3.5;
    for (let x = Math.floor(bcx - hw); x <= Math.ceil(bcx + hw); x++) {
      const u = (x - bcx) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      let l = 0.18 + 0.72 * z - 0.28 * u + (Math.abs(u + 0.42) < 0.16 ? 0.24 : 0);
      if (y > 130) l -= 0.22;
      setTmp(x, y, pick(chrome, clamp(l, 0.06, 0.98), x, y, 0.30));
    }
  }
  // Bowl rolled top steel lip rim
  for (let y = 108; y <= 126; y++) {
    for (let x = bcx - 29; x <= bcx + 29; x++) {
      const dO = Math.hypot((x - bcx) / 28.5, (y - bcy) / 9.8);
      const dI = Math.hypot((x - bcx) / 24.0, (y - bcy) / 7.2);
      if (dO <= 1.0 && dI >= 0.94) {
        const u = (x - bcx) / 28.5, v = (y - bcy) / 9.8;
        setTmp(x, y, pick(chrome, clamp(0.68 - u * 0.26 - v * 0.22, 0.18, 0.99), x, y, 0.24));
      }
    }
  }
  commit(baseBuf, outMetal);

  // Record bowl water surface coordinates for fast animated ripple rendering!
  const waterPx = [];
  for (let y = 109; y <= 125; y++) {
    for (let x = bcx - 24; x <= bcx + 24; x++) {
      const u = (x - bcx) / 23.8, v = (y - bcy) / 7.0;
      const d = Math.hypot(u, v);
      if (d <= 1.0) waterPx.push(x, y, d);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = t / 48;
    const rot = phase * Math.PI * 2;
    frameBuf.set(baseBuf);

    // 1. Expanding cool aqua ripples radiating across stainless pet water bowl!
    for (let k = 0; k < waterPx.length; k += 3) {
      const x = waterPx[k], y = waterPx[k + 1], d = waterPx[k + 2];
      const waveVal = Math.sin(d * 14.5 - rot * 2);
      let l = 0.56 - d * 0.26 + (waveVal > 0.55 ? 0.34 : waveVal * 0.10);
      if (d > 0.88) l = 0.16;
      frameBuf[y * N + x] = pick(water, clamp(l, 0.08, 0.99), x, y, 0.30);
    }

    // 2. Sparkling vertical water stream falling from faucet nozzle (103,64) into bowl center (105,117)!
    for (let y = 62; y <= 117; y++) {
      const u = (y - 62) / 55;
      const sx = 103 + u * 2.5 + Math.sin(u * 6.5 - rot * 2) * 0.8;
      const halfW = 1.6 + Math.sin(u * 10 - rot * 3) * 0.55;
      for (let ox = -Math.ceil(halfW); ox <= Math.ceil(halfW); ox++) {
        const px = Math.round(sx + ox);
        if (px < 5 || px >= N - 5) continue;
        frameBuf[y * N + px] = ox === 0 ? water[6] : ox < 0 ? water[4] : water[2];
      }
    }
    // Animated splash crown droplets hopping where stream meets bowl water!
    for (const [dx, dy, off] of [[-4, -6, 0.0], [5, -7, 0.35], [1, -9, 0.7]]) {
      const dp = (phase * 2 + off) % 1.0;
      const px = Math.round(105 + dx * (0.4 + dp * 1.1));
      const py = Math.round(115 + dy * Math.sin(dp * Math.PI));
      frameBuf[py * N + px] = water[6];
      frameBuf[py * N + px + 1] = water[4];
    }

    // Tiny chrome sparkle pulsing on faucet bend
    if (Math.sin(rot * 2) > 0.55) {
      for (let i = -3; i <= 3; i++) {
        frameBuf[50 * N + 96 + i] = chrome[6];
        frameBuf[(50 + i) * N + 96] = chrome[6];
      }
    }

    screen.set(frameBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pet_fountain_bowl_post_hi;
},
function(){
const spiky_hedgehog_hair_hi = (() => {
  // ツンツン逆立つハリネズミ髪　12fps・47コマ
  const N = 164;
  const P = 47;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const partMask = new Uint8Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  // 11-stop rich dark brownish-black (黒褐色) to warm chestnut-gloss hair ramp
  const R = [
    hex("#130c12"), hex("#1e1217"), hex("#2b191c"), hex("#3a2221"),
    hex("#4d2e27"), hex("#633b2e"), hex("#7c4b37"), hex("#965f44"),
    hex("#b57b58"), hex("#d49e76"), hex("#f2cca8")
  ];
  const outD = hex("#110910"), outM = hex("#261519"), outL = hex("#452724");

  function sampleRamp(t, x, y, d) {
    const idx = clamp(Math.floor(t * (R.length - 1) + (bayer(x, y) - 0.5) * d), 0, R.length - 1);
    return R[idx];
  }

  // Fast precomputed sine LUT for hair strand texture (eliminates per-pixel trig)
  const STRAND_LUT = new Float32Array(64);
  for (let i = 0; i < 64; i++) STRAND_LUT[i] = Math.sin((i / 64) * Math.PI * 2) * 0.08;

  // Ultra-fast segment-wise spike stamper (SEG=4, zero per-pixel trig)
  function stampSpike(bx, by, mx, my, tx, ty, wBase, bias, id, isBack) {
    const SEG = 4;
    let ax = bx, ay = by, hw0 = wBase * 0.88;
    const sheenCenter = 0.30 + 0.08 * Math.sin(id * 1.3);
    const phaseOff = Math.floor(id * 17) & 63;
    for (let i = 0; i < SEG; i++) {
      const s1 = (i + 1) / SEG, u1 = 1 - s1;
      const bx1 = u1 * u1 * bx + 2 * u1 * s1 * mx + s1 * s1 * tx;
      const by1 = u1 * u1 * by + 2 * u1 * s1 * my + s1 * s1 * ty;
      const hw1 = wBase * Math.pow(1 - s1, 0.82) * (0.90 + 0.22 * Math.sin(s1 * Math.PI * 0.85));
      const vx = bx1 - ax, vy = by1 - ay;
      const len2 = vx * vx + vy * vy || 1;
      const invLen = 1 / Math.sqrt(len2);
      const invLen2 = 1 / len2;
      const nx = -vy * invLen, ny = vx * invLen;
      const hwMax = Math.max(hw0, hw1);
      const xLo = Math.max(8, Math.floor(Math.min(ax, bx1) - hwMax - 1));
      const xHi = Math.min(N - 9, Math.ceil(Math.max(ax, bx1) + hwMax + 1));
      const yLo = Math.max(8, Math.floor(Math.min(ay, by1) - hwMax - 1));
      const yHi = Math.min(N - 9, Math.ceil(Math.max(ay, by1) + hwMax + 1));
      const s0 = i / SEG;
      const baseAdd = (isBack ? 0.12 : 0.28) + bias;
      for (let y = yLo; y <= yHi; y++) {
        const row = y * N;
        const dyA = y - ay;
        const bRow = (y & 3) * 4;
        for (let x = xLo; x <= xHi; x++) {
          const px = x - ax;
          let uSeg = (px * vx + dyA * vy) * invLen2;
          if (uSeg < 0) uSeg = 0; else if (uSeg > 1) uSeg = 1;
          const dx = px - vx * uSeg, dy = dyA - vy * uSeg;
          const hw = hw0 + (hw1 - hw0) * uSeg;
          if (dx * dx + dy * dy > hw * hw) continue;
          const side = (dx * nx + dy * ny) / (hw > 0.5 ? hw : 0.5);
          const s = s0 + uSeg * 0.25;
          const strand = STRAND_LUT[(Math.floor((side + 1) * 24) + phaseOff) & 63];
          const sheenD = s > sheenCenter ? s - sheenCenter : sheenCenter - s;
          const sheen = (!isBack && sheenD < 0.14) ? (1 - sheenD * 7.14) * (strand > -0.02 ? 0.34 : 0.08) : 0;
          const rim = !isBack && side < -0.68 && s > 0.2 ? 0.18 : 0;
          const lum = baseAdd + (1 - side * side * 0.55) * 0.22 - side * 0.22 + s * 0.22 + sheen - (s < 0.24 ? (0.24 - s) : 0) + strand + rim - (side > 0.72 ? 0.15 : 0);
          let ri = ((lum * 10 + (BAYER[bRow + (x & 3)] - 7.5) * 0.026)) | 0;
          if (ri < 0) ri = 0; else if (ri > 10) ri = 10;
          const idx = row + x;
          buf[idx] = R[ri];
          partMask[idx] = id;
          occ[idx] = 1;
        }
      }
      ax = bx1; ay = by1; hw0 = hw1;
    }
  }

  // Precompute static hair crown dome core + rich lower shadow core
  const staticBuf = new Uint32Array(N * N);
  const staticMask = new Uint8Array(N * N);
  const staticOcc = new Uint8Array(N * N);
  for (let y = 50; y <= 134; y++) {
    for (let x = 24; x <= 140; x++) {
      const u = (x - 82) / 53, v = (y - 98) / 36;
      if (u * u + v * v > 1.0) continue;
      if (y > 120 + Math.sin(x * 0.28) * 5 + Math.cos(x * 0.62) * 2.5) continue;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const ang = Math.atan2(y - 114, x - 82);
      const flow = Math.sin(ang * 24) * 0.07 + Math.sin(ang * 44) * 0.03;
      const bandV = v + 0.28 + 0.16 * u * u;
      const gloss = Math.exp(-bandV * bandV * 40) * 0.32;
      const grain = (hash2(x, y) - 0.5) * 0.04;
      const lowShade = y > 106 ? -(y - 106) * 0.024 : 0;
      const lum = clamp(0.14 + z * 0.46 - u * 0.16 - v * 0.22 + flow + gloss + grain + lowShade, 0.02, 0.98);
      const idx = y * N + x;
      staticBuf[idx] = sampleRamp(lum, x, y, 0.46);
      staticMask[idx] = 9;
      staticOcc[idx] = 1;
    }
  }

  const backSpikes = [
    [60, 86, 40, 56, 26, 36, 15, -0.06, 1],
    [72, 74, 62, 42, 54, 19, 16, -0.02, 2],
    [84, 70, 85, 36, 86, 14, 17, 0.02, 3],
    [98, 74, 110, 42, 120, 22, 16, -0.01, 4],
    [108, 86, 129, 60, 141, 44, 15, -0.08, 5],
    [48, 102, 28, 88, 17, 76, 14, -0.10, 6],
    [116, 100, 138, 86, 147, 73, 13, -0.11, 7]
  ];
  const frontSpikes = [
    [54, 96, 30, 82, 20, 65, 13, 0.04, 11],
    [64, 88, 42, 62, 33, 41, 14, 0.08, 12],
    [76, 84, 68, 52, 64, 30, 14, 0.12, 13],
    [90, 84, 96, 54, 102, 34, 14, 0.09, 14],
    [102, 90, 122, 68, 134, 52, 13, 0.04, 15],
    [110, 102, 132, 92, 143, 83, 12, -0.03, 16],
    // Dense forward forehead spiky bangs sealing the silhouette cleanly
    [44, 108, 36, 121, 31, 129, 12, -0.01, 21],
    [58, 106, 54, 124, 50, 136, 13, 0.03, 22],
    [73, 106, 72, 126, 74, 139, 13, 0.07, 23],
    [89, 106, 91, 126, 93, 138, 13, 0.03, 24],
    [104, 106, 109, 124, 114, 135, 12, -0.01, 25],
    [118, 108, 125, 120, 132, 128, 11, -0.06, 26]
  ];

  function renderFrame(t) {
    buf.fill(0);
    partMask.fill(0);
    occ.fill(0);
    const ph = (t / P) * Math.PI * 2;
    const gust = Math.sin(ph) * 0.7 + Math.sin(ph * 2 + 0.6) * 0.3;
    const lift = Math.cos(ph) * 1.3;

    for (let i = 0; i < backSpikes.length; i++) {
      const s = backSpikes[i];
      const sw = Math.sin(ph + i * 0.75) * 3.6 + gust * 2.0;
      const sy = Math.cos(ph * 2 + i * 0.9) * 1.8 + lift * 0.5;
      stampSpike(s[0], s[1], s[2] + sw * 0.45, s[3] + sy * 0.4, s[4] + sw, s[5] + sy, s[6], s[7], s[8], true);
    }

    // Blit precomputed static dome core quickly on top of back spikes
    for (let y = 50; y <= 134; y++) {
      const row = y * N;
      for (let x = 24; x <= 140; x++) {
        const i = row + x;
        if (staticOcc[i]) { buf[i] = staticBuf[i]; partMask[i] = 9; occ[i] = 1; }
      }
    }

    for (let i = 0; i < frontSpikes.length; i++) {
      const s = frontSpikes[i];
      const isBang = s[8] >= 21;
      const amp = isBang ? 2.2 : 4.0;
      const sw = Math.sin(ph + i * 0.62 + 0.4) * amp + gust * (isBang ? 0.8 : 1.9);
      const sy = Math.cos(ph * 2 + i * 0.8) * (isBang ? 1.2 : 2.1);
      stampSpike(s[0], s[1], s[2] + sw * 0.5, s[3] + sy * 0.45, s[4] + sw, s[5] + sy, s[6], s[7], s[8], false);
    }

    // Traveling glossy hair-crown highlight band
    const glintX = 52 + (t / P) * 62;
    for (let y = 74; y <= 94; y++) {
      for (let x = 44; x <= 122; x++) {
        const i = y * N + x;
        if (!occ[i] || partMask[i] < 9) continue;
        const dx = (x - glintX) + (y - 84) * 0.6;
        const dy = y - (83 + Math.pow((x - 82) / 36, 2) * 8);
        if (Math.abs(dy) < 2.2 && Math.abs(dx) < 9) {
          buf[i] = Math.abs(dx) < 3.5 && Math.abs(dy) < 1.2 ? R[10] : R[9];
        }
      }
    }

    // Tiny stray flyaway hair tufts bouncing in breeze
    stampSpike(50 + Math.sin(ph + 1) * 3.5, 48, 43, 38, 37 + Math.sin(ph + 1) * 4, 31, 2.2, 0.25, 40, false);
    stampSpike(114 + Math.cos(ph) * 3.5, 50, 121, 41, 127 + Math.cos(ph) * 4, 34, 2.2, 0.25, 41, false);

    // Subtle internal lock crease shadows
    out.fill(0);
    for (let y = 8; y < N - 8; y++) {
      const row = y * N;
      for (let x = 8; x < N - 8; x++) {
        const i = row + x;
        if (occ[i]) {
          const id = partMask[i];
          if (id >= 11 && id <= 26 && ((partMask[i + N] && partMask[i + N] < id) || (partMask[i + 1] && partMask[i + 1] < id))) {
            out[i] = R[1];
          } else {
            out[i] = buf[i];
          }
        } else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 106 || x > 118 ? outD : y < 56 ? outL : outM;
        }
      }
    }
    for (let y = 104; y < N - 8; y++) {
      const row = y * N;
      for (let x = 8; x < N - 8; x++) {
        const i = row + x;
        if (!out[i] && occ[i - N] && !occ[i + N]) out[i] = outD;
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % P) + P) % P);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spiky_hedgehog_hair_hi;
},
function(){
const climbing_quickdraw_clip_hi = (() => {
  // 登攀を支える二連クイックドロー　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const staticLayer = new Uint32Array(N * N);
  const staticOcc = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.4) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const RED = [
    hex("#360b1c"), hex("#541126"), hex("#78172c"), hex("#9e2230"),
    hex("#c43336"), hex("#e34b42"), hex("#f56b58"), hex("#ff8f75"),
    hex("#ffb89c"), hex("#ffe6d8")
  ];
  const BLUE = [
    hex("#0b1836"), hex("#102752"), hex("#153a75"), hex("#1b5299"),
    hex("#266ec2"), hex("#3a8ee0"), hex("#5aaef5"), hex("#84cbff"),
    hex("#b5e3ff"), hex("#eaf8ff")
  ];
  const GOLD = [
    hex("#381f0b"), hex("#593210"), hex("#7c4914"), hex("#a1651b"),
    hex("#c78524"), hex("#e5a532"), hex("#f8c448"), hex("#ffe06e"),
    hex("#fff0a6"), hex("#fffbe0")
  ];
  const STEEL = [
    hex("#1e2433"), hex("#2e374b"), hex("#445066"), hex("#5e6d85"),
    hex("#7c8da6"), hex("#9fb0c8"), hex("#c2d1e4"), hex("#e0eaf5"),
    hex("#ffffff")
  ];
  const DARK_OUT = hex("#1b1322");

  // Fast segment-wise I-beam anodized carabiner renderer
  function polyTube(pts, ramp, gatePart, dstBuf, dstOcc) {
    const total = pts.length - 1;
    for (let i = 0; i < total; i++) {
      const a = pts[i], b = pts[i + 1];
      const vx = b[0] - a[0], vy = b[1] - a[1];
      const len2 = vx * vx + vy * vy || 1;
      const invLen = 1 / Math.sqrt(len2);
      const nx = -vy * invLen, ny = vx * invLen;
      const hwMax = Math.max(a[2], b[2]);
      const xLo = Math.max(4, Math.floor(Math.min(a[0], b[0]) - hwMax - 1));
      const xHi = Math.min(N - 5, Math.ceil(Math.max(a[0], b[0]) + hwMax + 1));
      const yLo = Math.max(4, Math.floor(Math.min(a[1], b[1]) - hwMax - 1));
      const yHi = Math.min(N - 5, Math.ceil(Math.max(a[1], b[1]) + hwMax + 1));
      for (let y = yLo; y <= yHi; y++) {
        for (let x = xLo; x <= xHi; x++) {
          const s = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / len2, 0, 1);
          const cx = a[0] + vx * s, cy = a[1] + vy * s;
          const hw = a[2] + (b[2] - a[2]) * s;
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy > hw * hw) continue;
          const lat = (dx * nx + dy * ny) / hw;
          const edge = Math.abs(lat);
          const iBeam = gatePart ? 0 : (edge < 0.35 ? -0.18 : 0.09);
          const cyl = Math.sqrt(Math.max(0, 1 - lat * lat));
          const rim = edge > 0.72 && lat < 0 ? 0.16 : 0;
          const sh = lat > 0.55 ? -0.20 : 0;
          const lum = clamp(0.20 + cyl * 0.50 - lat * 0.20 + iBeam + rim + sh, 0.02, 0.99);
          const idx = y * N + x;
          dstBuf[idx] = pick(ramp, lum, x, y, 0.36);
          dstOcc[idx] = 1;
        }
      }
    }
  }

  function drawRivet(cx, cy, r, dstBuf, dstOcc) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const idx = y * N + x;
        dstBuf[idx] = d2 > 0.72 ? STEEL[1] : pick(STEEL, clamp(0.45 - dx * 0.35 - dy * 0.35 + (d2 < 0.18 ? 0.25 : 0), 0.1, 0.99), x, y, 0.2);
        dstOcc[idx] = 1;
      }
    }
  }

  // Build STATIC red upper carabiner, blue lower spine, and woven dogbone nylon sling once!
  const redSpine = [
    [69, 65, 5.2], [58, 61, 5.6], [48, 53, 5.8], [43, 42, 5.5],
    [47, 29, 5.8], [58, 21, 6.0], [72, 20, 5.8], [83, 27, 5.4]
  ];
  const redNose = [[83, 27, 5.2], [87, 32, 4.2], [83, 36, 3.5]];
  const redHinge = [[69, 65, 5.0], [74, 63, 4.8]];
  const redGate = [[74, 63, 3.5], [79, 49, 3.4], [84, 34, 3.3]];

  const blueSpine = [
    [94, 95, 5.6], [85, 101, 5.8], [75, 113, 5.8], [74, 126, 6.0],
    [83, 138, 6.2], [97, 143, 6.2], [112, 138, 5.8], [119, 128, 5.2]
  ];
  const blueNose = [[119, 128, 4.8], [123, 123, 3.8], [118, 120, 3.1]];
  const blueHingeBase = [[94, 95, 5.6], [103, 97, 4.8]];

  polyTube(redSpine, RED, false, staticLayer, staticOcc);
  polyTube(redNose, RED, false, staticLayer, staticOcc);
  polyTube(redHinge, RED, false, staticLayer, staticOcc);
  polyTube(redGate, STEEL, true, staticLayer, staticOcc);
  drawRivet(74, 63, 3.2, staticLayer, staticOcc);

  polyTube(blueSpine, BLUE, false, staticLayer, staticOcc);
  polyTube(blueNose, BLUE, false, staticLayer, staticOcc);
  polyTube(blueHingeBase, BLUE, false, staticLayer, staticOcc);
  drawRivet(103, 97, 3.4, staticLayer, staticOcc);

  // Woven yellow nylon dogbone sling with red bar-tack stitching & rubber keeper collar
  {
    const ax = 66, ay = 62, bx = 97, by = 98;
    const vx = bx - ax, vy = by - ay, len = Math.hypot(vx, vy);
    const ux = vx / len, uy = vy / len, nx = -uy, ny = ux;
    for (let y = 50; y <= 112; y++) {
      for (let x = 52; x <= 114; x++) {
        const px = x - ax, py = y - ay;
        const s = (px * ux + py * uy) / len;
        if (s < -0.04 || s > 1.04) continue;
        const lat = px * nx + py * ny;
        const halfW = 10.5 - 3.0 * Math.sin(clamp(s, 0, 1) * Math.PI);
        if (Math.abs(lat) > halfW) continue;
        const normLat = lat / halfW;
        const weave = ((Math.floor(s * 24) + Math.floor(Math.abs(lat) * 1.4)) & 1) ? 0.06 : -0.05;
        const edgeBand = Math.abs(normLat) > 0.72 ? -0.14 : 0;
        const cyl = Math.sqrt(Math.max(0, 1 - normLat * normLat * 0.75));
        const inTack1 = s > 0.14 && s < 0.24 && Math.abs(normLat) < 0.58;
        const inTack2 = s > 0.74 && s < 0.84 && Math.abs(normLat) < 0.58;
        const idx = y * N + x;
        if (inTack1 || inTack2) {
          staticLayer[idx] = ((Math.floor(s * 50) + Math.floor(lat)) & 1) === 0 ? RED[2] : GOLD[3];
        } else if (s > 0.82 && s < 0.99) {
          staticLayer[idx] = pick(STEEL, clamp(0.14 + cyl * 0.34 - normLat * 0.16, 0.02, 0.75), x, y, 0.35);
        } else {
          staticLayer[idx] = pick(GOLD, clamp(0.24 + cyl * 0.44 - normLat * 0.20 + weave + edgeBand, 0.02, 0.99), x, y, 0.4);
        }
        staticOcc[idx] = 1;
      }
    }
  }
  staticLayer[33 * N + 83] = BLUE[0];
  staticLayer[121 * N + 118] = BLUE[0];

  function drawGlint(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      const col = Math.abs(i) < ir * 0.4 ? STEEL[8] : STEEL[7];
      if (cx + i > 3 && cx + i < N - 4) { layer[cy * N + cx + i] = col; occ[cy * N + cx + i] = 1; }
      if (cy + i > 3 && cy + i < N - 4) { layer[(cy + i) * N + cx] = col; occ[(cy + i) * N + cx] = 1; }
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const ph = (t / P) * Math.PI * 2;
    layer.set(staticLayer);
    occ.set(staticOcc);

    // Animate lower bent-gate clicking smoothly open & shut
    let open = 0;
    if (t >= 8 && t < 16) open = Math.sin(((t - 8) / 8) * Math.PI * 0.5);
    else if (t >= 16 && t < 24) open = 1.0;
    else if (t >= 24 && t < 30) open = Math.pow(1 - (t - 24) / 6, 1.8);
    const ang = open * 0.54;
    const hx = 103, hy = 97;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx0 = 119 - hx, ty0 = 121 - hy;
    const mx0 = 108 - hx, my0 = 110 - hy;
    const blueGate = [
      [hx, hy, 3.6],
      [hx + mx0 * ca - my0 * sa, hy + mx0 * sa + my0 * ca, 3.4],
      [hx + tx0 * ca - ty0 * sa, hy + tx0 * sa + ty0 * ca, 3.3]
    ];
    polyTube(blueGate, STEEL, true, layer, occ);
    drawRivet(hx, hy, 3.4, layer, occ);

    // Crisp metallic gleams gliding across rivets & nose snap
    if (t >= 29 && t <= 37) drawGlint(118, 121, (1 - Math.abs(t - 32.5) / 4.2) * 8.5);
    if (t >= 4 && t <= 12) drawGlint(56, 24, (1 - Math.abs(t - 8) / 4.2) * 7.0);
    if (t >= 38 && t <= 45) drawGlint(82, 136, (1 - Math.abs(t - 41.5) / 3.8) * 6.0);

    // Traveling vertical specular band over anodized carabiners
    const sweepY = 20 + (t / P) * 124;
    for (let y = Math.max(18, Math.floor(sweepY - 5)); y <= Math.min(144, Math.ceil(sweepY + 5)); y++) {
      const row = y * N;
      const close = Math.abs(y - sweepY) < 2.0;
      for (let x = 36; x <= 126; x++) {
        if (occ[row + x] && close && ((x + y) & 1) === 0) {
          layer[row + x] = y < 65 ? RED[8] : y > 96 ? BLUE[8] : GOLD[8];
        }
      }
    }

    const bob = Math.round(Math.sin(ph) * 1.4);
    out.fill(0);
    for (let y = 10; y < N - 10; y++) {
      const sy = y - bob;
      const sRow = sy * N, dRow = y * N;
      for (let x = 28; x < 134; x++) {
        const si = sRow + x, di = dRow + x;
        if (occ[si]) out[di] = layer[si];
        else if (occ[si - 1] || occ[si + 1] || occ[si - N] || occ[si + N]) out[di] = DARK_OUT;
      }
    }
    for (let y = 70; y < N - 10; y++) {
      const sy = y - bob;
      const sRow = sy * N, dRow = y * N;
      for (let x = 28; x < 134; x++) {
        const di = dRow + x, si = sRow + x;
        if (!out[di] && occ[si - N] && !occ[si + N]) out[di] = DARK_OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return climbing_quickdraw_clip_hi;
},
function(){
const raw_kyanite_blade_hi = (() => {
  // 深い青の藍晶石ブレード原石　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseIdxBuf = new Int8Array(N * N);
  const faceBuf = new Float32Array(N * N);
  const crystalId = new Uint8Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const KYAN = [
    hex("#0b1230"), hex("#121e4d"), hex("#192c6f"), hex("#1f3e96"),
    hex("#2553bd"), hex("#2e6ce0"), hex("#4388f5"), hex("#65a8ff"),
    hex("#8dc4ff"), hex("#b5ddff"), hex("#dcf0ff"), hex("#f5fcff")
  ];
  const ROCK = [
    hex("#161926"), hex("#222638"), hex("#30364c"), hex("#424961"),
    hex("#565e78"), hex("#6e7791"), hex("#8c95ae"), hex("#b0b9cf")
  ];
  const outD = hex("#0a0e22"), outL = hex("#263b78");

  function pickIdx(len, t, x, y, d = 0.35) {
    return clamp(Math.floor(t * (len - 1) + (bayer(x, y) - 0.5) * d), 0, len - 1);
  }

  function drawBlade(cx, by, len, wLeft, wRight, tilt, tipSkew, id, baseBias) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let y = 10; y < N - 14; y++) {
      for (let x = 12; x < N - 13; x++) {
        const dx = x - cx, dy = by - y;
        const u = dx * ca - dy * sa;
        const v = dx * sa + dy * ca;
        if (v < -4 || v > len) continue;
        // Chiseled sharp angular kyanite termination
        const tipStart = len * 0.72;
        let leftEdge = -wLeft;
        let rightEdge = wRight;
        if (v > tipStart) {
          const f = (v - tipStart) / (len - tipStart);
          leftEdge = -wLeft * (1 - f * (0.96 - tipSkew * 0.25));
          rightEdge = wRight * (1 - f * (0.96 + tipSkew * 0.25));
        }
        if (u < leftEdge || u > rightEdge) continue;
        const fracU = (u - leftEdge) / Math.max(0.5, rightEdge - leftEdge);
        const fracV = v / len;
        let facetBase = 0.42;
        if (fracU < 0.26) facetBase = 0.70;
        else if (fracU < 0.68) facetBase = 0.44;
        else facetBase = 0.20;

        // Strong longitudinal silky fibrous kyanite striations
        const stria1 = Math.sin(u * 2.1 + id * 1.4);
        const stria2 = Math.sin(u * 4.8 - id * 0.8);
        const ridge = (fracU > 0.24 && fracU < 0.28) || (fracU > 0.66 && fracU < 0.70) ? 0.22 : 0;
        // Organic angled irregular fracture ticks (never grid-like!)
        const fNoise = hash2(Math.floor(u * 0.6) + id * 11, Math.floor((v + u * 0.3) * 0.08));
        const crossStep = fNoise > 0.90 ? -0.14 : fNoise < 0.08 ? 0.12 : 0;
        const tipLight = v > tipStart ? 0.20 * ((v - tipStart) / (len - tipStart)) : 0;
        const baseAO = fracV < 0.22 ? (0.22 - fracV) * 1.3 : 0;
        const zoning = (fracV - 0.38) * 0.22 + (fracU < 0.14 ? 0.14 : 0);

        const lum = clamp(facetBase + baseBias + zoning + tipLight - baseAO + stria1 * 0.11 + stria2 * 0.05 + ridge + crossStep, 0.02, 0.96);
        const idx = y * N + x;
        const kIdx = pickIdx(KYAN.length, lum, x, y, 0.34);
        baseBuf[idx] = KYAN[kIdx];
        baseIdxBuf[idx] = kIdx;
        // Diagonal phase preserving vertical facet orientation!
        faceBuf[idx] = fracV + fracU * 0.22 + (fracU < 0.68 ? 0 : 10.0) + (id * 0.17);
        crystalId[idx] = id;
        occ[idx] = 1;
      }
    }
  }

  function drawMatrixRock() {
    const cx = 82, cy = 128;
    for (let y = 104; y <= 148; y++) {
      for (let x = 28; x <= 136; x++) {
        const dx = (x - cx) / 50, dy = (y - cy) / 18;
        const r = dx * dx + dy * dy;
        const lump = Math.sin(x * 0.16) * 0.16 + Math.cos(x * 0.37 + y * 0.22) * 0.10;
        if (r + lump > 1.0) continue;
        const plane = Math.floor((dx + 1.5) * 3.1 + Math.sin(y * 0.28) * 0.7);
        const facet = ((plane * 37) % 10) / 10;
        const noise = (hash2(x, y) - 0.5) * 0.12;
        const lum = clamp(0.18 + (1 - r) * 0.34 - dy * 0.26 - dx * 0.14 + facet * 0.16 + noise, 0.02, 0.92);
        const idx = y * N + x;
        baseBuf[idx] = ROCK[pickIdx(ROCK.length, lum, x, y, 0.48)];
        baseIdxBuf[idx] = -1;
        crystalId[idx] = 9;
        occ[idx] = 1;
      }
    }
  }

  drawBlade(80, 126, 110, 21, 18, 0.01, -0.1, 1, 0.04);
  drawBlade(56, 126, 78, 17, 15, -0.26, 0.15, 2, -0.02);
  drawBlade(110, 127, 84, 15, 16, 0.22, -0.18, 3, -0.07);
  drawBlade(67, 129, 34, 8, 7, -0.45, 0.1, 4, 0.06);
  drawBlade(97, 131, 30, 7, 8, 0.36, -0.2, 5, -0.04);
  drawMatrixRock();

  for (let y = 5; y < N - 5; y++) {
    for (let x = 5; x < N - 5; x++) {
      const i = y * N + x;
      if (!occ[i]) continue;
      const cid = crystalId[i];
      if (cid >= 1 && cid <= 5) {
        if ((crystalId[i + 1] && crystalId[i + 1] !== cid && crystalId[i + 1] < 9) ||
            (crystalId[i + N] && crystalId[i + N] !== cid && crystalId[i + N] < 9)) {
          baseBuf[i] = KYAN[0];
          baseIdxBuf[i] = 0;
        }
        if (crystalId[i + N] === 9) { baseBuf[i] = ROCK[0]; baseIdxBuf[i] = -1; }
      }
    }
  }

  const staticOut = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) staticOut[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticOut[i] = y < 58 && x < 100 ? outL : outD;
      }
    }
  }
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!staticOut[i] && y > 110 && occ[i - N] && !occ[i + N]) staticOut[i] = outD;
    }
  }

  function sparkle(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      const col = Math.abs(i) < ir * 0.4 ? KYAN[11] : KYAN[9];
      if (x + i > 3 && x + i < N - 4) out[y * N + x + i] = col;
      if (y + i > 3 && y + i < N - 4) out[(y + i) * N + x] = col;
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    out.set(staticOut);
    // Silky schiller luster sweeping continuously while preserving vertical striations!
    const sweep = (t / P) * 1.4 - 0.15;
    for (let y = 12; y < 126; y++) {
      const row = y * N;
      for (let x = 22; x < 142; x++) {
        const i = row + x;
        const bIdx = baseIdxBuf[i];
        if (bIdx <= 0) continue;
        const cid = crystalId[i];
        const raw = faceBuf[i];
        const fracV = (raw % 10.0) - cid * 0.17;
        const dist = Math.abs(fracV - sweep);
        if (dist < 0.16) {
          const boost = dist < 0.045 ? (raw >= 10 ? 2 : 4) : dist < 0.10 ? 2 : 1;
          out[i] = KYAN[Math.min(KYAN.length - 1, bIdx + boost)];
        }
      }
    }
    if (t >= 8 && t <= 18) sparkle(74, 24, (1 - Math.abs(t - 13) / 5.2) * 7.5);
    if (t >= 26 && t <= 36) sparkle(44, 55, (1 - Math.abs(t - 31) / 5.2) * 6.0);
    if (t >= 34 && t <= 44) sparkle(116, 48, (1 - Math.abs(t - 39) / 5.2) * 5.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_kyanite_blade_hi;
},
function(){
const wooden_pasta_drying_rack_hi = (() => {
  // 生パスタを干す木製スタンド　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.38) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  // 10-stop pale warm birch/beech wood ramp
  const WOOD = [
    hex("#361f16"), hex("#4d2c1b"), hex("#693d23"), hex("#85522d"),
    hex("#a1693a"), hex("#bd834b"), hex("#d49e62"), hex("#e6b87d"),
    hex("#f2d09e"), hex("#fce6c4")
  ];
  // 9-stop golden egg tagliatelle fresh pasta ramp
  const PASTA = [
    hex("#6b3c0e"), hex("#8f5512"), hex("#b37118"), hex("#d49022"),
    hex("#ecae30"), hex("#fcc844"), hex("#ffdc66"), hex("#ffea90"),
    hex("#fff5c2")
  ];
  const outD = hex("#261510"), outM = hex("#452718");

  function drawEllipseDisc(cx, cy, rx, ry, thick, ramp) {
    // 3D beveled round pedestal base
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry + thick); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        const dyTop = (y - cy) / ry;
        const dyBot = (y - (cy + thick)) / ry;
        const inTop = dx * dx + dyTop * dyTop <= 1.0;
        const inSide = Math.abs(dx) <= 1.0 && y >= cy && dyBot * dyBot + dx * dx <= 1.0 || (Math.abs(dx) <= 1.0 && y >= cy && y <= cy + thick && dx * dx + dyTop * dyTop > 0 && Math.abs(dx) <= Math.sqrt(Math.max(0, 1 - dyBot * dyBot * 0)) );
        if (inTop) {
          const grain = Math.sin((y - cy) * 0.9 + Math.sin(x * 0.08) * 2.1) * 0.08;
          const lum = clamp(0.68 - dx * 0.14 - dyTop * 0.18 + grain - (dx * dx + dyTop * dyTop) * 0.12, 0.1, 0.98);
          const idx = y * N + x;
          layer[idx] = pick(ramp, lum, x, y, 0.35);
          occ[idx] = 1;
        } else if (inSide && (y <= cy + thick || dx * dx + dyBot * dyBot <= 1.0)) {
          const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
          const grain = (hash2(Math.floor(x / 2), y) - 0.5) * 0.06;
          const lum = clamp(0.20 + cyl * 0.34 - dx * 0.22 + grain - (y - cy) / thick * 0.12, 0.02, 0.85);
          const idx = y * N + x;
          layer[idx] = pick(ramp, lum, x, y, 0.4);
          occ[idx] = 1;
        }
      }
    }
  }

  function drawTube(ax, ay, bx, by, r, ramp) {
    const vx = bx - ax, vy = by - ay;
    const len = Math.hypot(vx, vy) || 1;
    const ux = vx / len, uy = vy / len;
    const nx = -uy, ny = ux;
    const minX = Math.max(4, Math.floor(Math.min(ax, bx) - r - 2));
    const maxX = Math.min(N - 5, Math.ceil(Math.max(ax, bx) + r + 2));
    const minY = Math.max(4, Math.floor(Math.min(ay, by) - r - 2));
    const maxY = Math.min(N - 5, Math.ceil(Math.max(ay, by) + r + 2));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x - ax, py = y - ay;
        const proj = px * ux + py * uy;
        const clamped = clamp(proj, 0, len);
        const cx = ax + ux * clamped, cy = ay + uy * clamped;
        const d = Math.hypot(x - cx, y - cy);
        if (d > r) continue;
        const lat = ((x - cx) * nx + (y - cy) * ny) / r;
        const cyl = Math.sqrt(Math.max(0, 1 - lat * lat));
        // Subtle wood fiber grain along length
        const grain = Math.sin(proj * 0.18 + lat * 6.5) * 0.05;
        const lum = clamp(0.24 + cyl * 0.48 - lat * 0.24 + grain, 0.04, 0.98);
        const idx = y * N + x;
        layer[idx] = pick(ramp, lum, x, y, 0.35);
        occ[idx] = 1;
      }
    }
  }

  function drawKnob(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 > 1.0) continue;
        const z = Math.sqrt(1 - r2);
        const lum = clamp(0.18 + z * 0.62 - u * 0.24 - v * 0.28, 0.04, 0.99);
        const idx = y * N + x;
        layer[idx] = pick(ramp, lum, x, y, 0.3);
        occ[idx] = 1;
      }
    }
  }

  // Hanging fresh golden pasta strand ribbon swaying softly along sine curve
  function drawPastaDrape(ax, ay, len, sway, width, phaseSeed, shadeOff) {
    // 3 overlapping ribbons per dowel for lush hanging noodle fullness
    for (let strand = -1; strand <= 1; strand++) {
      const ox = strand * (width * 0.85);
      const sLen = len + strand * 5;
      const w = width * 0.42;
      for (let step = 0; step <= sLen; step++) {
        const f = step / sLen;
        const wave = Math.sin(f * 3.2 - sway) * f * 6.5 + Math.sin(f * 1.7 + phaseSeed) * 1.5;
        const sx = ax + ox + wave;
        const sy = ay + step;
        if (sy < 4 || sy >= N - 5) continue;
        const minX = Math.max(4, Math.floor(sx - w - 1));
        const maxX = Math.min(N - 5, Math.ceil(sx + w + 1));
        for (let x = minX; x <= maxX; x++) {
          const lat = (x - sx) / w;
          if (Math.abs(lat) > 1.0) continue;
          const idx = Math.round(sy) * N + x;
          // Edge crease gives clear ribbon separation between adjacent yellow tagliatelle
          const edge = Math.abs(lat) > 0.72 ? -0.26 : 0;
          const twist = Math.sin(f * 8 + strand * 1.4) * 0.14;
          const lum = clamp(0.56 + shadeOff - lat * 0.22 + twist + edge - f * 0.12, 0.05, 0.98);
          layer[idx] = pick(PASTA, lum, x, Math.round(sy), 0.35);
          occ[idx] = 1;
        }
      }
      // Dark underside fold highlight over the dowel
      drawKnob(ax + ox, ay, w * 1.1, 2.5, PASTA);
    }
  }

  // 8 radial peg arm angles around center top hub (perspective tilted!)
  const hubX = 82, hubY = 42;
  const armAngles = [];
  for (let i = 0; i < 8; i++) {
    armAngles.push((i / 8) * Math.PI * 2 + 0.18);
  }

  function renderFrame(t) {
    layer.fill(0);
    occ.fill(0);
    const ph = (t / P) * Math.PI * 2;
    const breeze = ph;

    // Sort arms back-to-front by sin(angle) so 3D overlapping looks natural
    const sorted = armAngles.map((a, idx) => ({ a, idx, z: Math.sin(a) })).sort((m, n) => m.z - n.z);

    // 1. Back half of radial arms + hanging pasta behind column
    for (const item of sorted) {
      if (item.z >= 0) continue;
      const ex = hubX + Math.cos(item.a) * 52;
      const ey = hubY + Math.sin(item.a) * 18;
      drawTube(hubX, hubY, ex, ey, 3.6, WOOD);
      drawKnob(ex, ey, 4.6, 4.2, WOOD);
      // Hanging pasta drapes on 6 of the 8 arms for balanced visual clarity matching 16bit
      if (item.idx % 4 !== 0) {
        const mx = hubX + Math.cos(item.a) * 32;
        const my = hubY + Math.sin(item.a) * 11;
        drawPastaDrape(mx, my + 2, 58 + (item.idx % 2) * 10, breeze + item.idx * 0.6, 4.2, item.idx, -0.18);
      }
    }

    // 2. Round beveled wooden pedestal base & turned central column
    drawEllipseDisc(82, 128, 34, 12, 8, WOOD);
    drawTube(82, 126, 82, 34, 6.2, WOOD);
    // Decorative lathe-turned collar rings on column
    drawKnob(82, 118, 9.5, 4.8, WOOD);
    drawKnob(82, 46, 11.5, 6.2, WOOD);
    drawKnob(82, 30, 8.8, 7.6, WOOD); // top finial knob

    // 3. Front half of radial arms + pasta draped gracefully over foreground
    for (const item of sorted) {
      if (item.z < 0) continue;
      const ex = hubX + Math.cos(item.a) * 54;
      const ey = hubY + Math.sin(item.a) * 19;
      drawTube(hubX, hubY, ex, ey, 3.8, WOOD);
      drawKnob(ex, ey, 4.8, 4.4, WOOD);
      const mx = hubX + Math.cos(item.a) * 33;
      const my = hubY + Math.sin(item.a) * 12;
      const frontShade = item.z > 0.6 ? 0.10 : 0.04;
      drawPastaDrape(mx, my + 2, 56 + (item.idx % 3) * 8, breeze + item.idx * 0.55, 4.5, item.idx * 1.3, frontShade);
    }

    // Tiny subtle dark contact shadow ellipse on lower base around shaft
    for (let y = 122; y <= 132; y++) {
      for (let x = 70; x <= 94; x++) {
        const dx = (x - 82) / 12, dy = (y - 127) / 4.5;
        if (dx * dx + dy * dy <= 1.0 && occ[y * N + x]) {
          if (Math.abs(x - 82) > 6 || y > 128) layer[y * N + x] = WOOD[1];
        }
      }
    }

    // Selective crisp dark outline
    out.fill(0);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 110 ? outD : outM;
        }
      }
    }
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (!out[i] && y > 124 && occ[i - N] && !occ[i + N]) out[i] = outD;
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % P) + P) % P);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pasta_drying_rack_hi;
},
function(){
const nasal_speculum_tool_hi = (() => {
  // 鼻腔を診察する銀の鼻鏡　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, d = 0.35) {
    return ramp[clamp(Math.floor(t * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }

  const STEEL = [
    hex("#1c2436"), hex("#2a354b"), hex("#3c4b66"), hex("#526482"),
    hex("#6b7f9e"), hex("#889cb8"), hex("#a8bad1"), hex("#c7d6e6"),
    hex("#e0eaf3"), hex("#f2f7fb"), hex("#ffffff")
  ];
  const GOLD_SCREW = [
    hex("#4d3210"), hex("#7c5319"), hex("#b57f2a"), hex("#e3b24b"), hex("#ffe28c")
  ];
  const OUT_D = hex("#182033"), OUT_M = hex("#2e3c57");

  // Fast segment-wise curved arm renderer
  function drawCurvedArm(pts, gleam, innerDark) {
    const total = pts.length - 1;
    for (let i = 0; i < total; i++) {
      const a = pts[i], b = pts[i + 1];
      const vx = b[0] - a[0], vy = b[1] - a[1];
      const len2 = vx * vx + vy * vy || 1;
      const invLen = 1 / Math.sqrt(len2);
      const nx = -vy * invLen, ny = vx * invLen;
      const hwMax = Math.max(a[2], b[2]);
      const xLo = Math.max(4, Math.floor(Math.min(a[0], b[0]) - hwMax - 1));
      const xHi = Math.min(N - 5, Math.ceil(Math.max(a[0], b[0]) + hwMax + 1));
      const yLo = Math.max(4, Math.floor(Math.min(a[1], b[1]) - hwMax - 1));
      const yHi = Math.min(N - 5, Math.ceil(Math.max(a[1], b[1]) + hwMax + 1));
      for (let y = yLo; y <= yHi; y++) {
        const row = y * N;
        for (let x = xLo; x <= xHi; x++) {
          const s = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / len2, 0, 1);
          const cx = a[0] + vx * s, cy = a[1] + vy * s;
          const hw = a[2] + (b[2] - a[2]) * s;
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy > hw * hw) continue;
          const lat = (dx * nx + dy * ny) / hw;
          const cyl = Math.sqrt(Math.max(0, 1 - lat * lat));
          const bs = (i + s) / total;
          const chromeBand = Math.exp(-Math.pow((lat + 0.35) * 3.1, 2)) * 0.35;
          const glint = Math.exp(-Math.pow((bs - gleam) * 6.5, 2)) * 0.32;
          const rim = Math.abs(lat) > 0.72 && lat < 0 ? 0.14 : 0;
          const lum = clamp((innerDark ? 0.18 : 0.32) + cyl * 0.38 - lat * 0.22 + chromeBand + glint + rim, 0.04, 0.99);
          const idx = row + x;
          layer[idx] = pick(STEEL, lum, x, y, 0.3);
          occ[idx] = 1;
        }
      }
    }
  }

  function drawTipBlade(side, openPx, gleam) {
    const baseX = 82 + side * (2.6 + openPx);
    const baseY = 66, tipY = 18;
    const tilt = side * (0.04 + openPx * 0.015);
    for (let y = tipY; y <= baseY; y++) {
      const f = (baseY - y) / (baseY - tipY);
      const cx = baseX + Math.sin(f * Math.PI * 0.6) * side * openPx * 0.75 + f * (side * 25 * tilt);
      const w = 7.2 * (1 - 0.30 * f) * (f > 0.85 ? Math.sqrt(Math.max(0, 1 - Math.pow((f - 0.85) / 0.15, 2))) : 1.0);
      const row = y * N;
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const lat = (x - cx) / Math.max(0.5, w);
        const dirLat = lat * side;
        const sweep = Math.exp(-Math.pow((f - gleam) * 4.5, 2)) * 0.30;
        let lum = 0.42 + dirLat * 0.26 + Math.sqrt(Math.max(0, 1 - lat * lat)) * 0.22 + sweep;
        if (dirLat < -0.5) lum -= 0.22;
        layer[row + x] = pick(STEEL, clamp(lum, 0.06, 0.99), x, y, 0.28);
        occ[row + x] = 1;
      }
    }
  }

  function drawSpring(squeeze) {
    const sPts = [
      [58 + squeeze * 3.5, 114, 2.1],
      [69, 108, 2.0],
      [82, 106, 2.0],
      [95, 108, 2.0],
      [106 - squeeze * 3.5, 114, 2.1]
    ];
    drawCurvedArm(sPts, 0.45, false);
  }

  function drawPivotRivet(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      const row = y * N;
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const u = (x - cx) / r, v = (y - cy) / r;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const idx = row + x;
        if (d2 > 0.72) layer[idx] = STEEL[1];
        else if (d2 > 0.42) layer[idx] = pick(STEEL, clamp(0.55 - u * 0.25 - v * 0.30, 0.2, 0.96), x, y, 0.2);
        else {
          layer[idx] = pick(GOLD_SCREW, clamp(0.45 - u * 0.3 - v * 0.3, 0.08, 0.98), x, y, 0.2);
          if (Math.abs(u + v) < 0.16 && d2 < 0.32) layer[idx] = GOLD_SCREW[0];
        }
        occ[idx] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    layer.fill(0);
    occ.fill(0);
    const ph = (t / P) * Math.PI * 2;
    const squeeze = 0.5 - 0.5 * Math.cos(ph);
    const openPx = squeeze * 6.5;
    const gleam = t / P;
    const sq = squeeze * 6.5;

    const leftHandle = [
      [82, 76, 6.2], [74, 83, 5.8], [60 - sq * 0.3, 94, 5.2],
      [48 - sq * 0.7, 110, 5.0], [44 - sq * 0.9, 127, 4.8],
      [50 - sq, 140, 5.0], [58 - sq, 143, 4.2]
    ];
    const rightHandle = [
      [82, 76, 6.2], [90, 83, 5.8], [104 + sq * 0.3, 94, 5.2],
      [116 + sq * 0.7, 110, 5.0], [120 + sq * 0.9, 127, 4.8],
      [114 + sq, 140, 5.0], [106 + sq, 143, 4.2]
    ];

    drawSpring(squeeze);
    drawCurvedArm(rightHandle, (gleam + 0.35) % 1, true);
    drawCurvedArm(leftHandle, gleam, false);
    drawTipBlade(1, openPx, (gleam + 0.25) % 1);
    drawTipBlade(-1, openPx, gleam);
    drawCurvedArm([[84, 76, 5.4], [82 - openPx * 0.3, 66, 5.6]], gleam, true);
    drawCurvedArm([[80, 76, 5.4], [82 + openPx * 0.3, 66, 5.6]], gleam, false);
    drawPivotRivet(82, 76, 9.6);

    for (const side of [-1, 1]) {
      const gx = 82 + side * (36 + sq * 0.85);
      for (let k = 0; k < 4; k++) {
        const gy = Math.round(118 + k * 4.5);
        for (let dx = -2; dx <= 2; dx++) {
          const ix = Math.round(gx + dx * 0.8);
          if (occ[gy * N + ix]) layer[gy * N + ix] = STEEL[2];
        }
      }
    }

    if (t >= 18 && t <= 28) {
      const sp = Math.round((1 - Math.abs(t - 23) / 5.2) * 7.5);
      const sx = 72 - Math.round(openPx * 0.7), sy = 26;
      for (let i = -sp; i <= sp; i++) {
        if (sx + i > 3 && sx + i < N - 4) { layer[sy * N + sx + i] = STEEL[10]; occ[sy * N + sx + i] = 1; }
        if (sy + i > 3 && sy + i < N - 4) { layer[(sy + i) * N + sx] = STEEL[10]; occ[(sy + i) * N + sx] = 1; }
      }
    }

    out.fill(0);
    for (let y = 12; y < N - 12; y++) {
      const row = y * N;
      for (let x = 26; x < 138; x++) {
        const i = row + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 96 || x > 108 ? OUT_D : OUT_M;
        }
      }
    }
    for (let y = 100; y < N - 12; y++) {
      const row = y * N;
      for (let x = 26; x < 138; x++) {
        const i = row + x;
        if (!out[i] && occ[i - N] && !occ[i + N]) out[i] = OUT_D;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nasal_speculum_tool_hi;
}
]);
