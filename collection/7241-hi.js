window.pixelBatch("7241-hi",[
function(){
const paper_star_moravian_hi = (() => {
  // 星が尖る白い立体星ランタン　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const facetIdx = new Int16Array(N * N);
  const coreDist = new Float32Array(N * N);
  const litArr = new Float32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.5) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }

  // Crisp pure white origami washi paper cool shadows blending warmly into glowing golden-amber interior candle radiance!
  const OUT_COOL = hex("#3c465c");
  const OUT_MID = hex("#61677a");
  const OUT_WARM = hex("#966e38");
  const PAPER = ramp("#6f809c", "#95a5bd", "#b9c7da", "#d5dfeb", "#e9eff7", "#f6f9fd", "#ffffff");
  const WARM = ramp("#b57c33", "#d49c46", "#eab95e", "#f7d47c", "#ffe7a3", "#fff4c9", "#fffced");
  const BRASS = ramp("#5e3f16", "#996924", "#d9a23b", "#ffe382");

  // Precompute true 3D Moravian geometric star geometry (14 pyramid spikes radiating from a central core: 6 axial + 8 diagonal!)
  const cx = 82, cy = 83;
  const spikes = [
    // Cardinal long crisp points (N, S, E, W)
    { tip: [82, 22], baseR: 21, zBias: 0.25 },
    { tip: [82, 146], baseR: 21, zBias: 0.25 },
    { tip: [20, 83], baseR: 21, zBias: 0.25 },
    { tip: [144, 83], baseR: 21, zBias: 0.25 },
    // Diagonal medium-long angled spikes
    { tip: [38, 39], baseR: 19, zBias: 0.55 },
    { tip: [126, 39], baseR: 19, zBias: 0.55 },
    { tip: [38, 127], baseR: 19, zBias: 0.55 },
    { tip: [126, 127], baseR: 19, zBias: 0.55 },
    // Four smaller foreground secondary points projecting outward for genuine 3D faceted depth!
    { tip: [56, 56], baseR: 17, zBias: 0.90 },
    { tip: [108, 56], baseR: 17, zBias: 0.90 },
    { tip: [56, 110], baseR: 17, zBias: 0.90 },
    { tip: [108, 110], baseR: 17, zBias: 0.90 },
    // Center prominent front-pointing 4-faceted star pyramid
    { tip: [82, 83], baseR: 33, zBias: 1.50, isFront: true }
  ];

  // Rasterize crisp 3D triangular folded paper facets into cached arrays for instant zero-lag frame animation!
  facetIdx.fill(-1);
  const zBuf = new Float32Array(N * N);
  zBuf.fill(-999);

  function fillTri(ax, ay, bx, by, px, py, zVal, light, fid) {
    const x0 = Math.max(10, Math.floor(Math.min(ax, bx, px)));
    const x1 = Math.min(N - 11, Math.ceil(Math.max(ax, bx, px)));
    const y0 = Math.max(10, Math.floor(Math.min(ay, by, py)));
    const y1 = Math.min(N - 11, Math.ceil(Math.max(ay, by, py)));
    const den = (by - py) * (ax - px) + (px - bx) * (ay - py);
    if (Math.abs(den) < 0.001) return;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const w1 = ((by - py) * (x - px) + (px - bx) * (y - py)) / den;
        const w2 = ((py - ay) * (x - px) + (ax - px) * (y - py)) / den;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.002 || w2 < -0.002 || w3 < -0.002) continue;
        const i = y * N + x;
        const zv = zVal + w3 * 0.4;
        if (zv < zBuf[i]) continue;
        zBuf[i] = zv;
        facetIdx[i] = fid;
        litArr[i] = light;
        occ[i] = 1;
        coreDist[i] = Math.hypot(x - cx, y - cy);
      }
    }
  }

  let fCounter = 0;
  // Back & outer cardinal/diagonal radiating paper pyramids
  for (const sp of spikes) {
    if (sp.isFront) {
      // Iconic raised 4-corner central diamond pyramid projecting straight toward viewer
      const r = sp.baseR;
      const pts = [
        [cx, cy - r], [cx + r * 0.65, cy - r * 0.65],
        [cx + r, cy], [cx + r * 0.65, cy + r * 0.65],
        [cx, cy + r], [cx - r * 0.65, cy + r * 0.65],
        [cx - r, cy], [cx - r * 0.65, cy - r * 0.65]
      ];
      for (let k = 0; k < 8; k++) {
        const a = pts[k], b = pts[(k + 1) % 8];
        const mx = (a[0] + b[0]) * 0.5 - cx;
        const my = (a[1] + b[1]) * 0.5 - cy;
        const l = clamp(0.68 - (mx * 0.014 + my * 0.018), 0.14, 0.99);
        fillTri(a[0], a[1], b[0], b[1], cx, cy, 1.5, l, fCounter++);
      }
      continue;
    }
    const dx = sp.tip[0] - cx, dy = sp.tip[1] - cy;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const midX = cx + dx * 0.25, midY = cy + dy * 0.25;
    const b1x = midX + nx * sp.baseR, b1y = midY + ny * sp.baseR;
    const b2x = midX - nx * sp.baseR, b2y = midY - ny * sp.baseR;
    // Left/upper bright folded facet & right/lower cool shaded facet along crisp central crease ridge!
    const f1Light = clamp(0.66 - (ny * -0.25 + nx * 0.28) + (dy < 0 ? 0.14 : -0.10), 0.18, 0.98);
    const f2Light = clamp(0.32 + (ny * -0.20 - nx * 0.22) + (dx < 0 ? 0.12 : -0.14), 0.10, 0.78);
    fillTri(b1x, b1y, midX, midY, sp.tip[0], sp.tip[1], sp.zBias, f1Light, fCounter++);
    fillTri(midX, midY, b2x, b2y, sp.tip[0], sp.tip[1], sp.zBias, f2Light, fCounter++);
  }

  // Tiny ornate golden brass hanger cap & loop at top tip
  const hanger = [];
  for (let y = 14; y <= 25; y++) {
    for (let x = 76; x <= 88; x++) {
      const d = Math.hypot(x - 82, y - 18.5);
      if (d >= 2.2 && d <= 4.1 && y <= 22) hanger.push([x, y, y < 18 ? BRASS[3] : BRASS[2]]);
      if (Math.abs(x - 82) <= 2 && y >= 21 && y <= 24) hanger.push([x, y, x < 82 ? BRASS[3] : BRASS[1]]);
    }
  }

  // Precompute selective outline pixels around star silhouette
  const outlineMask = new Uint32Array(N * N);
  for (let y = 11; y < N - 11; y++) {
    for (let x = 11; x < N - 11; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outlineMask[i] = y > 98 || x > 110 ? OUT_COOL : y < 56 ? OUT_WARM : OUT_MID;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ph = p * Math.PI * 2;
    // Gentle warm candlelight glow pulsing smoothly inside the folded white paper lantern!
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const flicker = 0.92 + 0.08 * Math.sin(ph * 3 + 0.7);
    const glowRad = (34 + pulse * 26) * flicker;

    out.fill(0);

    for (let y = 11; y < N - 11; y++) {
      for (let x = 11; x < N - 11; x++) {
        const i = y * N + x;
        if (outlineMask[i]) {
          // Softly tint inner-lit warm outline along brightest glow peak
          out[i] = outlineMask[i];
          continue;
        }
        if (!occ[i]) continue;

        const d = coreDist[i];
        const fid = facetIdx[i];
        // Crisp 1px paper crease highlight along triangle seam edges where facet ID switches
        const isCrease = (facetIdx[i - 1] !== fid && occ[i - 1]) || (facetIdx[i - N] !== fid && occ[i - N]);
        // Subtle handmade fibrous mulberry paper noise texture
        const fiber = (hash2(x, y) - 0.5) * 0.06 + (hash2(Math.floor(x / 3), Math.floor(y / 2)) - 0.5) * 0.04;
        const glow = clamp((1 - d / glowRad) ** 1.45 * (0.45 + 0.55 * pulse) * flicker, 0, 1);

        let col;
        if (glow > 0.34) {
          // Warm glowing golden interior radiance soaking gently through thin white paper!
          const l = clamp(litArr[i] * 0.52 + glow * 0.58 + fiber, 0, 0.99);
          col = pick(WARM, l, x, y, 0.55);
        } else {
          // Crisp pure snowy white folded paper showing cool blue-grey facet planes
          const l = clamp(litArr[i] + glow * 0.35 + fiber, 0, 0.99);
          col = pick(PAPER, l, x, y, 0.52);
        }
        if (isCrease) {
          col = glow > 0.40 ? WARM[6] : PAPER[6];
        }
        out[i] = col;
      }
    }

    // Draw golden brass hanger ring at apex
    for (const [hx, hy, hc] of hanger) out[hy * N + hx] = hc;

    // Delicate floating golden sparkle rays radiating near center peaks at glow zenith
    if (pulse > 0.45) {
      const k = (pulse - 0.45) / 0.55;
      const len = Math.round(4 + k * 7);
      for (const [sx, sy] of [[112, 34], [48, 130], [136, 108], [30, 52]]) {
        out[sy * N + sx] = WARM[6];
        for (let r = 1; r <= Math.floor(len * 0.5); r++) {
          if (sx - r > 10 && sx + r < N - 10) {
            out[sy * N + sx - r] = WARM[4];
            out[sy * N + sx + r] = WARM[4];
          }
          if (sy - r > 10 && sy + r < N - 10) {
            out[(sy - r) * N + sx] = WARM[4];
            out[(sy + r) * N + sx] = WARM[4];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_star_moravian_hi;
},
function(){
const white_birch_bark_curl_hi = (() => {
  // くるりと捲れる白樺の樹皮片　12fps・36コマ
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const dyn = new Uint32Array(N * N);
  const dynOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.52) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }
  function put(buf, occ, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10 || !c) return;
    const i = y * N + x; buf[i] = c; occ[i] = 1;
  }
  function fillDisk(buf, occ, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function outline(buf, occ, dark, mid, light, splitY) {
    const snap = new Uint32Array(buf);
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          snap[i] = y > splitY ? dark : y < 58 ? light : mid;
        }
      }
    }
    buf.set(snap);
  }

  // Chalky papery white birch outer bark, horizontal charcoal lenticel knots, warm terracotta-orange inner cambium bark, creamy cut heartwood with growth rings, tiny sage moss patch
  const OUT_D = hex("#1f1721");
  const OUT_M = hex("#453d47");
  const OUT_L = hex("#7a8294");
  const BARK = ramp("#667285", "#8995a8", "#adb7c7", "#cbd3de", "#e2e7ee", "#f1f4f8", "#fcfdff");
  const LENTICEL = ramp("#1d171c", "#382c2c", "#594540", "#7d6359");
  const INNER = ramp("#5e2214", "#8c371c", "#b85026", "#de7237", "#f59d56", "#ffc685", "#ffe5ba");
  const WOOD = ramp("#7d5f42", "#a8835b", "#ccb083", "#e6d2ab", "#f7ecd2", "#fff8e8");
  const MOSS = ramp("#274724", "#3d6b30", "#609441", "#8cc25d");

  // 1. Static diagonal chunky white birch log running lower-left -> upper-right
  const cx = 75, cy = 83;
  const ang = -0.72; // ~-41 deg diagonal matching 16bit orientation
  const cs = Math.cos(ang), sn = Math.sin(ang);
  const halfLen = 58, rad = 35;

  // Sweep cylindrical body slices along axis
  for (let u = -halfLen; u <= halfLen; u += 0.55) {
    for (let v = -rad; v <= rad; v += 0.55) {
      const x = Math.round(cx + u * cs - v * sn);
      const y = Math.round(cy + u * sn + v * cs);
      const nv = v / rad;
      // Round bottom butt end smoothly at lower-left
      if (u < -halfLen + 11) {
        const capD = Math.hypot((u + halfLen - 11) / 11, nv);
        if (capD > 1.0) continue;
      }

      // Exposed warm apricot-orange inner cambium wood strip where bark peels away near center-right!
      const isPeeled = u > -10 && u < 20 && nv > 0.08 && nv < 0.88;
      if (isPeeled) {
        const fiber = Math.sin(u * 0.9) * 0.08 + (hash2(x, y) - 0.5) * 0.09;
        put(base, baseOcc, x, y, pick(INNER, 0.56 - nv * 0.25 + fiber, x, y));
        continue;
      }

      // Subtle papery white birch grain texture & rounded cylinder shading
      const pGrain = (hash2(Math.floor(u / 3), Math.floor(v / 2)) - 0.5) * 0.09 + (hash2(x, y) - 0.5) * 0.05;
      let lit = 0.78 - nv * 0.48 - Math.abs(nv + 0.35) * 0.14 + pGrain;

      // Iconic horizontal dark charcoal-brown birch lenticel dashes & bark eye knots!
      const band = Math.sin(u * 0.44 + Math.sin(v * 0.14) * 1.4);
      const dash = hash2(Math.floor(u / 7), Math.floor((v + 40) / 3));
      if (band > 0.80 && dash > 0.45 && Math.abs(nv) < 0.85) {
        put(base, baseOcc, x, y, pick(LENTICEL, 0.24 + (dash - 0.45) * 0.8 + (nv < -0.2 ? 0.18 : 0), x, y));
        continue;
      }
      // Signature dark diamond eye-knot markings
      const k1 = Math.hypot((u + 24) / 7, (v + 6) / 3.5);
      const k2 = Math.hypot((u - 30) / 6, (v + 12) / 3.2);
      if (k1 < 1.0 || k2 < 1.0) {
        put(base, baseOcc, x, y, pick(LENTICEL, k1 < 0.55 || k2 < 0.55 ? 0.1 : 0.48, x, y));
        continue;
      }
      // Delicate sage-green forest lichen moss tuft near lower-left bark
      const mDist = Math.hypot((u + 34) / 8, (v - 14) / 7);
      if (mDist < 1.0 && hash2(x, y) > 0.30) {
        put(base, baseOcc, x, y, pick(MOSS, 0.58 - mDist * 0.3 + (hash2(x, y) - 0.5) * 0.25, x, y));
        continue;
      }

      put(base, baseOcc, x, y, pick(BARK, lit, x, y));
    }
  }

  // 2. Oval cut end-grain cross-section face on upper-right showing concentric growth rings & pith cracks
  const ex = cx + halfLen * cs, ey = cy + halfLen * sn;
  fillDisk(base, baseOcc, ex, ey, 25, 31, (x, y) => {
    const dx = (x - ex) / 25, dy = (y - ey) / 31;
    const d = Math.hypot(dx, dy);
    // Crisp dark bark rim framing cut face
    if (d > 0.90) return pick(BARK, 0.65 - dy * 0.3, x, y);
    if (d > 0.84) return pick(INNER, 0.42 - dy * 0.2, x, y);
    // Concentric seasonal wood growth rings + radial drying check crack
    const ring = Math.sin(d * 24 + hash2(Math.floor(x / 5), Math.floor(y / 5)) * 0.4) * 0.11;
    const sp = (hash2(x, y) - 0.5) * 0.08;
    let v = 0.78 - d * 0.18 + ring + sp;
    if (d < 0.16) v = 0.32; // warm heartwood pith knot
    if (dx > 0.02 && Math.abs(dy - dx * 0.2) < 0.05 && d < 0.78) v = 0.18; // drying crack
    return pick(WOOD, v, x, y);
  });

  outline(base, baseOcc, OUT_D, OUT_M, OUT_L, 102);
  const STATIC_LOG = new Uint32Array(base);

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ph = p * Math.PI * 2;
    // Gentle breeze flutter rippling through the curled papery birch bark ribbon!
    const flutter = Math.sin(ph) * 4.5;
    const curlTight = Math.cos(ph) * 2.0;

    out.set(STATIC_LOG);
    dyn.fill(0);
    dynOcc.fill(0);

    // Sculpt gracefully spiraling peeling bark ribbon curling off log flank toward lower-right
    const anchorX = 96, anchorY = 90;
    const STEPS = 60;
    for (let i = 0; i <= STEPS; i++) {
      const u = i / STEPS;
      // Ribbon sweeps outward then curls inward in a crisp spiral scroll!
      const theta = -0.30 + u * 2.95;
      const dist = u * (27 + curlTight * 0.5) + Math.sin(u * Math.PI) * 11;
      const rx = anchorX + Math.cos(theta) * dist + u * u * (22 + flutter);
      const ry = anchorY + Math.sin(theta) * dist * 0.85 + u * (15 - flutter * 0.6);
      const ribbonW = 14.5 * (1 - u * 0.40);
      const isOuter = u > 0.65;

      for (let w = -ribbonW; w <= ribbonW; w += 0.8) {
        const px = Math.round(rx + Math.sin(theta) * w * 0.42);
        const py = Math.round(ry - Math.cos(theta) * w * 0.85);
        const grain = (hash2(px, py) - 0.5) * 0.12;
        if (isOuter && Math.abs(w) > ribbonW * 0.2) {
          // Outer peeling side shows bright chalky white birch + tiny lenticel fleck
          put(dyn, dynOcc, px, py, pick(BARK, 0.84 - (w / ribbonW) * 0.25 + grain, px, py));
        } else {
          // Inner curved underside glows vivid warm terracotta-apricot!
          const l = 0.68 - Math.abs(w / ribbonW) * 0.28 + Math.sin(u * 4) * 0.12 + grain;
          put(dyn, dynOcc, px, py, pick(INNER, l, px, py));
        }
      }
      // Crisp papery white rolled rim curl at very tip
      if (u > 0.90) {
        fillDisk(dyn, dynOcc, rx, ry, 5.2, 5.2, (x, y) => {
          return pick(BARK, 0.88 - Math.hypot(x - rx, y - ry) * 0.08, x, y);
        });
      }
    }

    // Selective crisp outline around fluttering bark ribbon
    outline(dyn, dynOcc, OUT_D, OUT_M, OUT_L, 114);

    for (let i = 0; i < N * N; i++) {
      if (dyn[i]) out[i] = dyn[i];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return white_birch_bark_curl_hi;
},
function(){
const silk_sleep_bonnet_hi = (() => {
  // 艶やかな桃色のシルクおやすみ帽　12fps・36コマ
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.48) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10 || !c) return;
    const i = y * N + x; out[i] = c; occ[i] = 1;
  }
  function fillDisk(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        put(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }

  // Lustrous peach-pink mulberry silk satin ramp, deeper dusty rose shadow pleats, soft satin ribbon bow & cream-white sheen
  const OUT_D = hex("#2e1626");
  const OUT_M = hex("#612e42");
  const OUT_L = hex("#965466");
  const SILK = ramp("#572436", "#7a364a", "#a34d60", "#c96a7a", "#e38f99", "#f5b5b9", "#ffd7d6", "#ffedea", "#ffffff");
  const BOW = ramp("#661f38", "#943250", "#c44d6d", "#e6738c", "#f7a6b4", "#ffd6dd", "#fff0f2");
  const LINING = ramp("#3b1a29", "#5c2b3d", "#804054", "#a85c6e");

  // Precompute static crown geometry & pleat fields so each frame renders silky shimmer in < 0.7ms!
  const cx = 82, cy = 67, baseRx = 56, baseRy = 49;
  const domeCountMax = 14000;
  const dX = new Int16Array(domeCountMax);
  const dY = new Int16Array(domeCountMax);
  const dBase = new Float32Array(domeCountMax);
  const dAng = new Float32Array(domeCountMax);
  const dZone = new Float32Array(domeCountMax);
  let domeLen = 0;

  for (let y = Math.floor(cy - baseRy - 3); y <= 107; y++) {
    const dy = (y - cy) / baseRy;
    for (let x = Math.floor(cx - baseRx - 3); x <= Math.ceil(cx + baseRx + 3); x++) {
      const dx = (x - cx) / baseRx;
      const rad = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const lobe = 1.0 + Math.cos(ang * 7) * 0.025 + Math.sin(dx * 5) * 0.02;
      if (rad > lobe || y > 106 + Math.sin(dx * 3) * 2) continue;

      const pleatU = dx * 1.15 * (1 - clamp(dy, -1, 1) * 0.25);
      const pleat = Math.sin(pleatU * 9.5 + Math.sin(dy * 2.5) * 0.65);
      const crease = Math.pow(Math.max(0, -pleat), 1.8) * 0.28;
      const ridge = Math.pow(Math.max(0, pleat), 1.4) * 0.22;
      const weave = ((x + y) & 1) ? 0.015 : -0.015;
      let v = 0.64 - dx * 0.16 - dy * 0.22 + ridge - crease + weave;
      if (y > 96) v -= (y - 96) * 0.032;

      dX[domeLen] = x;
      dY[domeLen] = y;
      dBase[domeLen] = v;
      dAng[domeLen] = ang;
      dZone[domeLen] = Math.exp(-(((rad - 0.58) * 4.2) ** 2)) * 0.44;
      domeLen++;
    }
  }

  // Precompute static lining pixels
  const baseLining = new Uint32Array(N * N);
  const liningOcc = new Uint8Array(N * N);
  for (let y = 104; y <= 132; y++) {
    const dy = (y - 118) / 14;
    if (Math.abs(dy) > 1) continue;
    const sx = 40 * Math.sqrt(1 - dy * dy);
    for (let x = Math.floor(82 - sx); x <= Math.ceil(82 + sx); x++) {
      const dx = (x - 82) / 40;
      const i = y * N + x;
      baseLining[i] = pick(LINING, 0.28 - dy * 0.35 + (dx < 0 ? 0.12 : -0.08), x, y);
      liningOcc[i] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ph = p * Math.PI * 2;
    const breathY = Math.round(Math.sin(ph) * -1.4);
    const sheenCenter = -1.95 - (-0.75 + Math.sin(ph) * 0.42) * 0.45;

    out.fill(0);
    occ.fill(0);

    // 1. Dark inner silk lining cavity
    for (let y = 104; y <= 132; y++) {
      const row = y * N;
      for (let x = 40; x <= 124; x++) {
        const i = row + x;
        if (liningOcc[i]) { out[i] = baseLining[i]; occ[i] = 1; }
      }
    }

    // 2. Plump silk bonnet crown with smoothly gliding anisotropic satin sheen
    for (let k = 0; k < domeLen; k++) {
      const x = dX[k], y = dY[k] + breathY;
      const sd = Math.abs(dAng[k] - sheenCenter);
      const glint = sd < 0.85 ? (1 - sd / 0.85) * dZone[k] : 0;
      const i = y * N + x;
      out[i] = pick(SILK, dBase[k] + glint, x, y);
      occ[i] = 1;
    }

    // 3. Dense ruffled elastic cuff band arching across front rim
    for (let x = 35; x <= 129; x++) {
      const u = (x - 82) / 47;
      if (Math.abs(u) > 1) continue;
      const archY = 109 - Math.sqrt(Math.max(0, 1 - u * u)) * 9 + Math.sin(ph + u * 2) * 0.8;
      const ruffle = Math.sin((x - 35) * 0.58) * 2.2;
      for (let dy = -9; dy <= 10 + ruffle; dy++) {
        const py = Math.round(archY + dy);
        const gather = Math.sin(x * 0.72 + dy * 0.12) * 0.18;
        let v = 0.62 - Math.abs(dy + 1) * 0.045 - u * 0.14 + gather;
        if (dy > 6 + ruffle) v = 0.88;
        put(x, py, pick(SILK, v, x, py));
      }
      put(x, Math.round(archY - 1), SILK[2]);
      put(x, Math.round(archY + 3), SILK[2]);
    }

    // 4. Plush satin rose-pink ribbon bow tied prettily at lower front-left with trailing tails
    const bx = 67, by = 114 + Math.round(Math.sin(ph) * 0.8);
    for (const dir of [-1, 1]) {
      for (let s = 0; s <= 24; s++) {
        const v = s / 24;
        const tx = bx + dir * (4 + v * 13) + Math.sin(ph + v * 3) * (dir * 1.4);
        const ty = by + 4 + v * 21;
        const hw = 4.5 + v * 1.5;
        for (let dx = -hw; dx <= hw; dx++) {
          if (v > 0.82 && Math.abs(dx) < (v - 0.82) * 22) continue;
          const l = 0.68 - Math.abs(dx) / hw * 0.25 - v * 0.18 + (dx < -1 ? 0.16 : 0);
          put(tx + dx, ty, pick(BOW, l, tx + dx, ty));
        }
      }
      const lx = bx + dir * 13, ly = by - 1;
      fillDisk(lx, ly, 12, 8.2, (x, y) => {
        const dx = (x - lx) / 12, dy = (y - ly) / 8.2;
        const fold = Math.abs(dy + 0.1) < 0.22 && Math.abs(dx) < 0.65 ? -0.35 : 0;
        const gloss = dy < -0.25 ? 0.28 : 0;
        return pick(BOW, 0.62 - dx * dir * 0.16 - dy * 0.20 + fold + gloss, x, y);
      });
    }
    fillDisk(bx, by, 5.5, 5.2, (x, y) => {
      const dx = (x - bx) / 5.5, dy = (y - by) / 5.2;
      return pick(BOW, 0.72 - dx * 0.22 - dy * 0.28 + (dx < 0 && dy < 0 ? 0.2 : 0), x, y);
    });

    // 5. Selective satin outline in single tight bounding pass
    for (let y = 14; y < 146; y++) {
      const row = y * N;
      for (let x = 22; x < 142; x++) {
        const i = row + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 102 ? OUT_D : y < 48 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return silk_sleep_bonnet_hi;
},
function(){
const electric_panini_press_hi = (() => {
  // 波型鉄板のパニーニプレス機　12fps・36コマ
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const lid = new Uint32Array(N * N);
  const lidOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.5) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }
  function put(buf, occ, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10 || !c) return;
    const i = y * N + x; buf[i] = c; occ[i] = 1;
  }
  function fillRect(buf, occ, x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function fillDisk(buf, occ, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function fillPoly(buf, occ, pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.max(9, Math.floor(y0)); y1 = Math.min(N - 10, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(9, Math.ceil(xs[i])), x1 = Math.min(N - 10, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function outline(buf, occ, dark, mid, light, splitY) {
    const snap = new Uint32Array(buf);
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          snap[i] = y > splitY ? dark : y < 56 ? light : mid;
        }
      }
    }
    buf.set(snap);
  }

  // Brushed stainless steel housing, dark cast-iron ribbed grill plates, golden striped panini sandwich, melted cheddar, crisp lettuce, juicy tomato, fluffy white steam puffs!
  const OUT_D = hex("#1d1a26");
  const OUT_M = hex("#363d52");
  const OUT_L = hex("#5c6882");
  const STEEL = ramp("#282f40", "#424b61", "#636e87", "#8894b0", "#aeb9d1", "#d4dced", "#edf2fa", "#ffffff");
  const IRON = ramp("#10111a", "#1e202e", "#303447", "#474d66", "#646c8a");
  const BREAD = ramp("#52260e", "#874316", "#bd6a26", "#e3983e", "#f7c463", "#ffe49e");
  const CHEESE = ramp("#ad5a0c", "#e38c17", "#ffbd2e", "#ffe36e", "#fff7b8");
  const LETTUCE = ramp("#1f5926", "#358734", "#5bb849", "#94de6b", "#ccf5a4");
  const TOMATO = ramp("#6e1819", "#a82924", "#de4638", "#f77a65");
  const GREEN_LED = ramp("#1c5933", "#38a85c", "#7ef29d");
  const RED_LED = ramp("#661d1c", "#c93832", "#ff7d6e");
  const STEAM = ramp("#b8c8db", "#dce8f5", "#f2f8ff", "#ffffff");

  // 1. Static lower base chassis, dark rubber feet, indicator console & ridged iron grill plate + sizzling panini sandwich!
  // Feet
  fillRect(base, baseOcc, 34, 134, 16, 7, IRON[0]);
  fillRect(base, baseOcc, 114, 134, 16, 7, IRON[0]);
  // Lower brushed steel angled console body
  fillPoly(base, baseOcc, [[28, 102], [136, 102], [140, 135], [24, 135]], (x, y) => {
    const brush = (hash2(Math.floor(x / 5), y) - 0.5) * 0.06;
    let v = 0.58 - (y - 102) * 0.011 - (x - 82) * 0.001 + brush;
    if (y < 106) v += 0.22; // front specular lip
    if (y > 128) v -= 0.18;
    return pick(STEEL, v, x, y);
  });
  // Dark front indicator bezel panel holding 3 status lamps (red power, green ready, amber heat)
  fillRect(base, baseOcc, 52, 114, 60, 14, (x, y) => pick(IRON, 0.24 + (y - 114) * 0.02, x, y));
  fillDisk(base, baseOcc, 64, 121, 4.2, 4.2, (x, y) => y < 120 ? RED_LED[2] : RED_LED[1]);
  put(base, baseOcc, 63, 119, hex("#ffffff"));
  fillDisk(base, baseOcc, 82, 121, 4.2, 4.2, (x, y) => y < 120 ? GREEN_LED[2] : GREEN_LED[1]);
  put(base, baseOcc, 81, 119, hex("#ffffff"));
  fillDisk(base, baseOcc, 100, 121, 4.2, 4.2, (x, y) => y < 120 ? CHEESE[3] : CHEESE[1]);
  put(base, baseOcc, 99, 119, hex("#ffffff"));
  // Lower ribbed dark cast-iron grill plate
  fillPoly(base, baseOcc, [[30, 94], [134, 94], [138, 104], [26, 104]], (x, y) => {
    const rib = ((x - 30) % 7 < 3);
    return pick(IRON, rib ? 0.56 : 0.14, x, y);
  });

  // Toasted golden panini sandwich sandwiched warmly in the grill gap!
  // Lower crusty bread slab with char stripes
  fillPoly(base, baseOcc, [[40, 90], [124, 90], [127, 98], [37, 98]], (x, y) => {
    const charStripe = ((x - 42) % 10 < 2.2) && y < 93;
    const crumb = (hash2(x, y) - 0.5) * 0.12;
    return charStripe ? BREAD[0] : pick(BREAD, 0.62 - (y - 90) * 0.04 + crumb, x, y);
  });
  // Crisp ruffled green lettuce edge & juicy red tomato slices
  for (let x = 38; x <= 125; x++) {
    const wave = Math.sin(x * 0.45) * 2.1;
    fillRect(base, baseOcc, x, Math.round(86 + wave), 2, 5, pick(LETTUCE, 0.62 + wave * 0.1, x, 88));
  }
  fillRect(base, baseOcc, 45, 83, 28, 4, (x, y) => pick(TOMATO, 0.66 - (y - 83) * 0.12, x, y));
  fillRect(base, baseOcc, 89, 83, 26, 4, (x, y) => pick(TOMATO, 0.66 - (y - 83) * 0.12, x, y));
  // Gooey melted cheddar cheese dripping over the crisp bread crust!
  for (let x = 44; x <= 120; x++) {
    const drip = (x === 58 || x === 82 || x === 108) ? 8 : Math.abs(Math.sin(x * 0.25)) * 4;
    for (let y = 80; y <= Math.round(84 + drip); y++) {
      put(base, baseOcc, x, y, pick(CHEESE, 0.78 - (y - 80) * 0.05, x, y));
    }
  }
  // Upper toasted crusty artisan bread slice
  fillPoly(base, baseOcc, [[42, 74], [122, 74], [125, 82], [39, 82]], (x, y) => {
    const charStripe = ((x - 42) % 10 < 2.2) && y > 78;
    const crumb = (hash2(x, y) - 0.5) * 0.12;
    return charStripe ? BREAD[0] : pick(BREAD, 0.78 - (y - 74) * 0.05 + crumb, x, y);
  });

  // Side rear hinge blocks peeking left & right behind lid seam
  fillRect(base, baseOcc, 28, 66, 9, 28, (x, y) => pick(IRON, 0.35 + (x < 32 ? 0.2 : 0), x, y));
  fillRect(base, baseOcc, 127, 66, 9, 28, (x, y) => pick(IRON, 0.35 + (x < 131 ? 0.2 : 0), x, y));

  outline(base, baseOcc, OUT_D, OUT_M, OUT_L, 120);
  const STATIC_BASE = new Uint32Array(base);

  // 2. Heavy hinged stainless-steel upper clamshell press lid + ribbed black cool-touch front handle
  fillPoly(lid, lidOcc, [[36, 30], [128, 30], [136, 65], [28, 65]], (x, y) => {
    const brush = (hash2(Math.floor(x / 6), y) - 0.5) * 0.06;
    const ny = (y - 30) / 35;
    // Diagonal sleek brushed stainless specular sweep
    const sheen = Math.exp(-((((x - 62) * 0.7 + (y - 44)) / 24) ** 2)) * 0.26;
    let v = 0.76 - ny * 0.30 + sheen + brush;
    if (y < 34) v += 0.18;
    return pick(STEEL, v, x, y);
  });
  // Recessed parallel ventilation flutes across stainless top hood
  for (let fx = 46; fx <= 116; fx += 14) {
    fillRect(lid, lidOcc, fx, 36, 4, 18, STEEL[1]);
    fillRect(lid, lidOcc, fx + 4, 36, 2, 18, STEEL[6]);
  }
  // Upper dark cast-iron ribbed grill lip peeking beneath stainless lid
  fillPoly(lid, lidOcc, [[28, 65], [136, 65], [138, 76], [26, 76]], (x, y) => {
    const rib = ((x - 28) % 7 < 3);
    return pick(IRON, rib ? 0.48 : 0.14, x, y);
  });
  // Wide dark heat-resistant ribbed handle bar mounted across front edge
  fillRect(lid, lidOcc, 34, 59, 96, 12, (x, y) => {
    const ny = (y - 59) / 12;
    const grip = ((x - 34) % 6 === 0) ? -0.08 : 0;
    return pick(IRON, 0.72 - Math.abs(ny - 0.28) * 0.75 + grip, x, y);
  });
  // Stainless steel mounting brackets holding handle bar
  fillRect(lid, lidOcc, 32, 54, 10, 14, (x, y) => pick(STEEL, 0.62 - (y - 54) * 0.03, x, y));
  fillRect(lid, lidOcc, 122, 54, 10, 14, (x, y) => pick(STEEL, 0.56 - (y - 54) * 0.03, x, y));

  outline(lid, lidOcc, OUT_D, OUT_M, OUT_L, 72);

  // Horizontal side steam puffs jetting briskly left & right out of the hot grill seam!
  const puffs = [
    { side: -1, ph: 0.00, yOff: -3 },
    { side: -1, ph: 0.35, yOff: 2 },
    { side: -1, ph: 0.70, yOff: -1 },
    { side: 1, ph: 0.18, yOff: -2 },
    { side: 1, ph: 0.52, yOff: 3 },
    { side: 1, ph: 0.85, yOff: 0 }
  ];

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ph = p * Math.PI * 2;
    // Gentle breathing clamshell press motion squeezing panini & pulsing steam!
    const liftY = Math.round(Math.sin(ph * 2) * 2.5 - 1);

    out.set(STATIC_BASE);

    // Composite upper stainless clamshell lid at animated lift height
    for (let y = 9; y < N - 9; y++) {
      const dstY = y + liftY;
      if (dstY < 9 || dstY >= N - 9) continue;
      for (let x = 9; x < N - 9; x++) {
        const col = lid[y * N + x];
        if (col) out[dstY * N + x] = col;
      }
    }

    // Crisp horizontal white puffs of savory panini steam blowing outward left & right!
    for (const pf of puffs) {
      const life = (p * (pf.side < 0 ? 1 : 2) + pf.ph) % 1;
      const sx = 82 + pf.side * (50 + life * 16);
      const sy = 80 + pf.yOff - life * 7 + Math.sin(life * 7 + pf.ph * 8) * 2.2;
      const r = (3.8 + life * 3.8) * Math.sin(life * Math.PI);
      if (r < 1.2) continue;
      const ix0 = Math.max(10, Math.floor(sx - r)), ix1 = Math.min(N - 11, Math.ceil(sx + r));
      const iy0 = Math.max(10, Math.floor(sy - r)), iy1 = Math.min(N - 11, Math.ceil(sy + r));
      for (let y = iy0; y <= iy1; y++) {
        for (let x = ix0; x <= ix1; x++) {
          const d = Math.hypot(x - sx, y - sy) / r;
          if (d > 1.0) continue;
          const bVal = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
          if (life > 0.65 && bVal < (life - 0.65) * 2.2) continue; // airy dissipation via clean Bayer dither!
          out[y * N + x] = d < 0.45 ? STEAM[3] : d < 0.78 ? STEAM[2] : STEAM[1];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_panini_press_hi;
},
function(){
const wooden_clapper_bones_hi = (() => {
  // 指に挟んで鳴らす木製ボーンズ　12fps・36コマ
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const dyn = new Uint32Array(N * N);
  const dynOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(r, v, x, y, amt = 0.5) {
    const idx = Math.floor(clamp(v + dither(x, y) * (amt / r.length), 0, 0.999) * r.length);
    return r[idx];
  }
  function put(buf, occ, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10 || !c) return;
    const i = y * N + x; buf[i] = c; occ[i] = 1;
  }
  function fillDisk(buf, occ, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        put(buf, occ, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function drawLine(buf, occ, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(buf, occ, x, y, c);
      else fillDisk(buf, occ, x, y, w * 0.5, w * 0.5, c);
    }
  }
  function outline(buf, occ, dark, mid, light, splitY) {
    const snap = new Uint32Array(buf);
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          snap[i] = y > splitY ? dark : y < 56 ? light : mid;
        }
      }
    }
    buf.set(snap);
  }

  // Deep glossy lacquered rosewood (紫檀) staves, subtle flowing wood grain ribbons, inlaid brass dots, golden/coral lively rhythm snap arcs!
  const OUT_D = hex("#1c0d18");
  const OUT_M = hex("#3d1c2b");
  const OUT_L = hex("#6b3643");
  const WOOD = ramp("#240c17", "#3d1626", "#5e2234", "#823242", "#ab4a52", "#cf6e6b", "#eba293", "#ffd8c9", "#fff2ea");
  const GOLD = ramp("#9e6018", "#db9628", "#ffcb4a", "#fff2a8", "#ffffff");
  const CORAL = ramp("#a33638", "#e8645a", "#ffa191");

  // Draw one smoothly arched, bevel-carved lacquered rosewood rhythm bone slat
  function drawBone(cx, cy, tilt, bowDir) {
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const halfL = 57;
    const STEPS = 180;
    for (let i = 0; i <= STEPS; i++) {
      const u = (i / STEPS) * 2 - 1; // -1 bottom tip .. +1 top tip
      const lu = u * halfL;
      // Graceful curved bow arc
      const bow = bowDir * (1 - u * u) * 14.5;
      // Smoothly tapered slat width (slightly flared glossy ends, slim waist)
      const hw = 10.5 * (0.72 + 0.34 * Math.sin((1 - Math.abs(u)) * Math.PI * 0.65) + 0.22 * u * u);
      const endRound = Math.abs(u) > 0.88 ? Math.sqrt(Math.max(0.02, 1 - ((Math.abs(u) - 0.88) / 0.12) ** 2)) : 1.0;
      const effW = hw * endRound;

      for (let w = -effW; w <= effW; w += 0.62) {
        const lx = bow + w;
        const ly = lu;
        const x = Math.round(cx + lx * cs - ly * sn);
        const y = Math.round(cy + lx * sn + ly * cs);

        const nw = w / Math.max(0.5, hw);
        // Longitudinal flowing rosewood lacquer grain streaks curving along bow!
        const grain = Math.sin(w * 0.92 + Math.sin(u * 4.5) * 1.1) * 0.11 + (hash2(Math.floor(u * 16), Math.floor(w * 1.5)) - 0.5) * 0.06;
        // Rounded convex upper bevel face + thick shadow underside
        let v = 0.56 - (nw * bowDir) * 0.26 - u * 0.16 + grain;
        // High-gloss curved French-polish lacquer specular ribbon gliding along upper crown!
        if (Math.abs(nw + bowDir * 0.42) < 0.20 && Math.abs(u) < 0.84) {
          v += 0.30;
          if (Math.abs(nw + bowDir * 0.42) < 0.09) v = 0.94;
        }
        // Subtle darker rim thickness edge on far underside
        if (nw * bowDir > 0.72) v -= 0.22;
        put(dyn, dynOcc, x, y, pick(WOOD, v, x, y, 0.46));
      }
    }
    // Delicate carved inlaid golden brass dot markers near top & lower grip shoulders
    for (const uDot of [-0.58, 0.58]) {
      const lu = uDot * halfL;
      const bow = bowDir * (1 - uDot * uDot) * 14.5;
      const dx = cx + bow * cs - lu * sn;
      const dy = cy + bow * sn + lu * cs;
      fillDisk(dyn, dynOcc, dx, dy, 2.4, 2.4, (x, y) => x < dx ? GOLD[3] : GOLD[1]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % PERIOD) + PERIOD) % PERIOD;
    const p = t / PERIOD;
    const ph = p * Math.PI * 2;
    // Lively rhythmic double-clack cycle (clacks briskly twice every 36 frames!)
    const beat = (p * 2) % 1;
    // Fast crisp snap together right around beat=0.28, springy open rebound
    let gap, angOpen;
    if (beat < 0.28) {
      const k = beat / 0.28;
      gap = 26 - k * k * 14;
      angOpen = 0.34 - k * 0.26;
    } else {
      const k = (beat - 0.28) / 0.72;
      gap = 12 + Math.sin(k * Math.PI * 0.85) * 16;
      angOpen = 0.08 + Math.sin(k * Math.PI * 0.85) * 0.30;
    }

    out.fill(0);
    dyn.fill(0);
    dynOcc.fill(0);

    // Draw pair of curved lacquered rosewood rhythm bones bowing gracefully toward each other
    const swayX = Math.sin(ph) * 2.2;
    const cx = 82 + swayX, cy = 83;
    drawBone(cx - gap, cy + 2, -angOpen - 0.16, -1);
    drawBone(cx + gap, cy - 2, angOpen - 0.16, 1);

    outline(dyn, dynOcc, OUT_D, OUT_M, OUT_L, 108);
    out.set(dyn);

    // Crisp lively golden & coral curved rhythm shockwave arcs snapping cleanly outward right after each clack!
    if (beat >= 0.24 && beat < 0.76) {
      const k = (beat - 0.24) / 0.52;
      const arcR = 14 + k * 28;
      const alphaSim = 1 - k;
      // Top radiating sound burst arcs
      const drawArc = (acx, acy, a0, a1, rr, col) => {
        const steps = 16;
        for (let s = 0; s <= steps; s++) {
          if (k > 0.55 && (s & 1) === 1) continue; // crisp fade-out dash break
          const a = a0 + (a1 - a0) * (s / steps);
          const x = Math.round(acx + Math.cos(a) * rr);
          const y = Math.round(acy + Math.sin(a) * rr);
          if (x > 10 && x < N - 10 && y > 10 && y < N - 10) {
            out[y * N + x] = col;
            if (alphaSim > 0.55) out[(y + 1) * N + x] = GOLD[2];
          }
        }
      };
      const colMain = k < 0.35 ? GOLD[4] : k < 0.7 ? GOLD[2] : CORAL[2];
      drawArc(82, 42, -2.55, -0.58, arcR * 0.65, colMain);
      drawArc(82, 126, 0.58, 2.55, arcR * 0.62, k < 0.4 ? GOLD[3] : CORAL[1]);
      // Energetic diagonal staccato rhythm ticks snapping left & right near impact waist
      if (k < 0.55) {
        for (const [dx, dy, ux, uy] of [[-14, -8, -1, -0.45], [14, -8, 1, -0.45], [-16, 8, -1, 0.4], [16, 8, 1, 0.4]]) {
          const sx = 82 + dx + ux * k * 22;
          const sy = 83 + dy + uy * k * 22;
          drawLine(out, dynOcc, sx, sy, sx + ux * 7, sy + uy * 7, k < 0.25 ? GOLD[4] : CORAL[2], 2);
        }
      }
      // Small bright twinkle stars popping above clack apex
      if (k < 0.42) {
        for (const [sx, sy] of [[82, 24], [64, 34], [100, 32]]) {
          const r = k < 0.2 ? 3 : 2;
          for (let d = -r; d <= r; d++) {
            out[sy * N + (sx + d)] = GOLD[4];
            out[(sy + d) * N + sx] = GOLD[4];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_clapper_bones_hi;
},
function(){
const terraced_stone_wall_pad_hi = (() => {
  // 野面積みの古い石垣テラス 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const tempEdge = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) {
    return noise(x, y) * 0.56 + noise(x * 2.13 + 7.1, y * 2.13 - 3.4) * 0.29 + noise(x * 4.7 - 2.3, y * 4.7 + 5.2) * 0.15;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.55) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#211a26");
  const OUT_M = rgb("#383142");
  const OUT_L = rgb("#565366");
  const OUT_G = rgb("#243d22");
  const OUT_F = rgb("#5c3a12");
  const MORTAR = R("#1a1521", "#241d2b", "#2f2735", "#3b303a");
  const SOIL = R("#291c1a", "#3c2823", "#52382e");
  const STONE_COOL = R("#2e3040", "#3f4357", "#53586e", "#6a7087", "#838aa1", "#9fa6ba", "#bec5d6", "#dce2ed");
  const STONE_WARM = R("#382f36", "#4d4248", "#64585c", "#7d7174", "#968a8b", "#b2a7a6", "#cdc5c2", "#e6e0dc");
  const STONE_SLATE = R("#2a343d", "#3a4954", "#4d5f6b", "#647885", "#7d929e", "#9ab0ba", "#b9cbd1", "#d9e6e8");
  const CAP_RAMP = R("#363545", "#4b4b5c", "#636475", "#7d7f91", "#989bad", "#b5b8c9", "#d2d6e3", "#edf0f7");
  const MOSS = R("#1f3a21", "#2d542b", "#407035", "#5a8f3e", "#7aae49", "#9ecc5e", "#c3e67c");
  const TURF = R("#1d3d23", "#2b592c", "#3f7535", "#59943e", "#7ab547", "#a0d455", "#c8eb73", "#e6fa9b");
  const PETAL = R("#9e520e", "#c97412", "#eb9c1e", "#ffbd2c", "#ffd84d", "#ffed85", "#fff9c9");
  const CENTER = R("#5e2210", "#8c3515", "#bf4e1c", "#e67428");
  const STEM = R("#2a5424", "#3f7832", "#62a140", "#8ec957");
  const POLLEN = rgb("#fff4a3");
  const DEW = rgb("#f6fbff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edgeFn, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(5, bx0 - thick), xB = Math.min(N - 6, bx1 + thick);
    const yA = Math.max(5, by0 - thick), yB = Math.min(N - 6, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit && edgeFn) {
          main[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function fillPoly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.03;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const ax = Math.round(xs[i]), bx = Math.round(xs[i + 1]);
        for (let x = ax; x <= bx; x++) px(x, y, fn(x, y));
      }
    }
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(x + dx, y + dy, c);
      }
    }
  }

  function minEdgeDist(pts, x, y) {
    let best = 999;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len2 = dx * dx + dy * dy || 1;
      const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / len2, 0, 1);
      const d = Math.hypot(x - (a[0] + dx * t), y - (a[1] + dy * t));
      if (d < best) best = d;
    }
    return best;
  }

  function drawStone(pts, ramp, seed, opts = {}) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const isCap = !!opts.cap;
    const aoTop = opts.aoTop || 0;
    const moss = opts.moss || 0;
    const crack = !!opts.crack;

    part(() => {
      fillPoly(pts, (x, y) => {
        const u = (x - x0) / w, v = (y - y0) / h;
        const ed = minEdgeDist(pts, x, y);
        const bevel = clamp(ed / (isCap ? 4.8 : 4.2), 0, 1);
        const nCoarse = fbm(x * 0.11 + seed * 3.7, y * 0.11 + seed * 1.9);
        const nFine = hash2(x + seed * 17, y + seed * 31);
        // Faceted rock plane normal approximation from top-left light
        let lit = 0.56 - (u - 0.5) * 0.28 - (v - 0.5) * 0.44 + (nCoarse - 0.5) * 0.26;
        // Chiseled edge bevel catches top-left highlight & darkens lower-right undercut
        if (ed < 4.4) {
          if (v < 0.36 && u < 0.82) lit += (1 - bevel) * 0.28;
          else if (u < 0.24 && v < 0.72) lit += (1 - bevel) * 0.14;
          else if (v > 0.65 || u > 0.78) lit -= (1 - bevel) * 0.30;
        }
        if (aoTop && y < y0 + aoTop) {
          lit -= (1 - (y - y0) / aoTop) * 0.26;
        }
        // Subtle quartz/mineral grain speckles
        if (nFine > 0.945 && lit > 0.32) lit += 0.18;
        else if (nFine < 0.065) lit -= 0.16;
        // Dark pitted rock strata pores
        if (nCoarse < 0.24) lit -= 0.14;
        let col = pick(ramp, lit, x, y, 0.48);

        // Creeping moss velvet hugging upper-left stone ledges
        if (moss > 0 && v < 0.42 && ed < 7.2) {
          const mN = fbm(x * 0.22 + seed * 5.3, y * 0.24 - seed * 2.1);
          const mMask = (1 - v / 0.42) * 0.62 + mN * 0.58 + (moss - 0.5) * 0.25 - (u > 0.72 ? 0.38 : 0);
          if (mMask > 0.74) {
            const mLit = 0.68 - v * 0.75 + (mN - 0.5) * 0.45 + (nFine - 0.5) * 0.2;
            col = pick(MOSS, mLit, x, y, 0.45);
          }
        }
        return col;
      });

      // Hand-chiseled hairline rock cleavage crack with lit opposite rim
      if (crack && w >= 18 && h >= 14) {
        let kx = cx + (hash2(seed, 5) - 0.5) * w * 0.26;
        let ky = y0 + h * 0.24;
        const steps = Math.floor(h * 0.52);
        for (let s = 0; s < steps; s++) {
          const jx = (hash2(seed * 13 + s, 7) - 0.42) * 1.4;
          kx += jx; ky += 0.9;
          if (minEdgeDist(pts, kx, ky) < 2.2) break;
          px(kx, ky, ramp[0]);
          px(kx + 1, ky, ramp[1]);
          px(kx - 1, ky - 0.5, ramp[Math.min(ramp.length - 1, 6)]);
        }
      }

      // Crisp micro-chipped upper-left highlight ridge
      if (isCap) {
        seg(x0 + 3, y0 + 2, x1 - 4, y0 + 2, ramp[6]);
        px(x0 + 4, y0 + 2, ramp[7]);
        px(x0 + 5, y0 + 2, ramp[7]);
      } else if (w >= 14) {
        px(x0 + 4, y0 + 3, ramp[7]);
        px(x0 + 5, y0 + 3, ramp[7]);
        px(x0 + 6, y0 + 3, ramp[6]);
      }
    }, (x, y) => (y > y0 + h * 0.55 || x > x0 + w * 0.72) ? OUT_D : OUT_M, 1);
  }

  function buildStaticWall() {
    main.fill(0);
    // Slightly tapered dry-stone foundation body mortar silhouette
    part(() => {
      fillPoly([
        [20, 56], [144, 56], [148, 134], [144, 140], [20, 140], [16, 134]
      ], (x, y) => {
        const n = fbm(x * 0.18, y * 0.18);
        if (y > 130) return pick(SOIL, 0.25 + n * 0.45, x, y, 0.4);
        return pick(MORTAR, 0.18 + n * 0.42, x, y, 0.4);
      });
    }, OUT_D, 1);

    // Course 4 — massive base foundation boulders (heavy grounded masonry!)
    drawStone([[16,114],[34,111],[43,119],[41,139],[18,139],[15,127]], STONE_COOL, 11, { moss: 0.2, crack: true });
    drawStone([[42,115],[59,113],[64,124],[60,139],[41,139]], STONE_SLATE, 12, { moss: 0.45 });
    drawStone([[63,110],[96,112],[101,125],[95,139],[62,139],[59,126]], STONE_WARM, 13, { crack: true });
    drawStone([[99,116],[119,114],[123,128],[119,139],[98,139]], STONE_COOL, 14, { moss: 0.3 });
    drawStone([[121,109],[146,110],[149,126],[145,139],[121,139]], STONE_SLATE, 15, { moss: 0.5, crack: true });

    // Course 3 — varied mid-lower natural rocks
    drawStone([[17,91],[31,89],[36,102],[34,113],[18,113],[16,102]], STONE_WARM, 21, { moss: 0.55 });
    drawStone([[34,92],[62,90],[67,104],[61,114],[35,112]], STONE_SLATE, 22, { crack: true });
    drawStone([[65,88],[81,90],[80,108],[65,109]], STONE_COOL, 23, { moss: 0.25 });
    drawStone([[81,86],[112,89],[116,104],[106,115],[81,110]], STONE_COOL, 24, { crack: true, moss: 0.6 });
    drawStone([[115,90],[135,88],[139,104],[135,111],[116,113]], STONE_WARM, 25, { moss: 0.35 });
    drawStone([[136,89],[146,90],[148,108],[137,109]], STONE_SLATE, 26);

    // Wedge chinking stones tucked tightly between boulders (tsumeishi!)
    drawStone([[57,104],[68,104],[67,114],[56,114]], STONE_WARM, 41);
    drawStone([[109,106],[120,106],[119,115],[108,114]], STONE_SLATE, 42);
    drawStone([[28,85],[39,85],[37,93],[27,92]], STONE_COOL, 43);
    drawStone([[75,104],[85,104],[85,112],[74,112]], STONE_WARM, 44);
    drawStone([[128,82],[138,83],[137,90],[127,90]], STONE_COOL, 45);

    // Course 2 — upper tightly interlocked rocks with cast shadow AO below capstones
    drawStone([[18,65],[39,65],[42,84],[33,90],[18,88]], STONE_SLATE, 31, { aoTop: 9, moss: 0.65, crack: true });
    drawStone([[41,66],[60,65],[64,86],[42,89]], STONE_WARM, 32, { aoTop: 8 });
    drawStone([[62,64],[94,65],[98,82],[78,88],[62,85]], STONE_COOL, 33, { aoTop: 10, moss: 0.55, crack: true });
    drawStone([[97,67],[114,66],[116,85],[98,86]], STONE_SLATE, 34, { aoTop: 8 });
    drawStone([[116,65],[144,65],[146,85],[138,88],[116,86]], STONE_WARM, 35, { aoTop: 9, moss: 0.5, crack: true });

    // Overhanging beveled terrace flagstones across the top!
    drawStone([[14,50],[49,49],[54,60],[47,67],[16,67],[13,59]], CAP_RAMP, 51, { cap: true, crack: true });
    drawStone([[51,49],[102,49],[107,60],[100,67],[51,66]], CAP_RAMP, 52, { cap: true, crack: true });
    drawStone([[104,49],[147,49],[150,59],[145,67],[104,66]], CAP_RAMP, 53, { cap: true });

    // Thick lush mossy turf blanket draping organically over top terrace flagstones
    part(() => {
      const top = [];
      for (let x = 18; x <= 145; x += 4) {
        const lift = x < 28 ? (28 - x) * 0.45 : x > 135 ? (x - 135) * 0.45 : 0;
        const bump = Math.sin(x * 0.09) * 1.4 + (noise(x * 0.17, 1.3) - 0.5) * 2.2;
        top.push([x, 38 + lift + bump]);
      }
      const bot = [];
      for (let x = 145; x >= 18; x -= 4) {
        const dip = Math.sin(x * 0.16 + 0.7) * 3.8 + (noise(x * 0.25, 4.1) - 0.35) * 6.5;
        bot.push([x, 54 + dip]);
      }
      fillPoly(top.concat(bot), (x, y) => {
        const n = fbm(x * 0.16, y * 0.22);
        const h = hash2(x, y);
        let topY = 39 + (x < 28 ? (28 - x) * 0.42 : x > 135 ? (x - 135) * 0.42 : 0) + Math.sin(x * 0.09) * 1.2;
        const t = clamp((y - topY) / 16, 0, 1);
        let lit = 0.88 - t * 0.68 + (n - 0.5) * 0.32;
        // Individual blade tips catching sunlight near top edge
        if (t < 0.22 && h > 0.45) lit += 0.14;
        if (t > 0.72) lit -= 0.16;
        // Tiny embedded flat pebble chips on terrace top
        if (t > 0.28 && t < 0.58) {
          if (Math.hypot((x - 62) / 4.2, (y - 45) / 2.0) < 1) return pick(CAP_RAMP, 0.72 - (y - 43) * 0.12, x, y, 0.3);
          if (Math.hypot((x - 110) / 5.0, (y - 46) / 2.2) < 1) return pick(CAP_RAMP, 0.76 - (y - 44) * 0.12, x, y, 0.3);
        }
        return pick(TURF, lit, x, y, 0.5);
      });
      // Sunlit grass fringe highlights
      for (let x = 22; x <= 140; x += 3) {
        const h = hash2(x, 88);
        const gy = 39 + Math.round(Math.sin(x * 0.09) * 1.2);
        if (h > 0.3) {
          px(x, gy, TURF[7]);
          px(x, gy + 1, TURF[6]);
        }
      }
    }, (x, y) => y < 44 ? OUT_G : OUT_D, 1);

    // Rich dark soil/moss pockets where flowers sprout out of wall crevices
    const pockets = [[42, 87], [105, 108], [72, 66], [116, 86]];
    for (const [px0, py0] of pockets) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx / 16 + dy * dy / 9 <= 1) {
            const x = px0 + dx, y = py0 + dy;
            main[y * N + x] = dy < 0 ? MOSS[2 + ((dx + dy) & 1)] : SOIL[0];
          }
        }
      }
    }

    // Extra firm contact shadow along bottom stone edge
    for (let x = 18; x <= 146; x++) {
      for (let y = 138; y <= 141; y++) {
        if (main[y * N + x] && !main[(y + 1) * N + x]) main[y * N + x] = OUT_D;
      }
    }

    baseBuf.set(main);
    for (let i = 0; i < N * N; i++) baseOcc[i] = main[i] ? 1 : 0;
  }

  buildStaticWall();

  function drawTuft(bx, by, h, sway, lean) {
    part(() => {
      const blades = [[-3, -0.4, h - 2], [0, 0.1, h + 1], [3, 0.5, h - 1]];
      for (const [ox, lf, bh] of blades) {
        for (let k = 0; k <= bh; k++) {
          const t = k / bh;
          const x = bx + ox + (sway * t * t) + lf * k * 0.45 + lean * t;
          const y = by - k;
          const col = t > 0.72 ? TURF[7] : t > 0.4 ? TURF[5] : TURF[2];
          px(x, y, col);
          if (k < bh * 0.55) px(x + 1, y, t > 0.25 ? TURF[4] : TURF[1]);
        }
      }
    }, OUT_G, 1);
  }

  function drawFlower(bx, by, stemH, sway, scale = 1, droop = 0) {
    const tx = bx + sway;
    const ty = by - stemH;
    part(() => {
      // Gently curved leafy stem
      const steps = Math.max(8, Math.round(stemH * 1.4));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = bx + sway * t * t + Math.sin(t * Math.PI) * droop;
        const y = by - stemH * t;
        px(x, y, t > 0.5 ? STEM[2] : STEM[1]);
        px(x + 1, y, STEM[0]);
      }
      // Two little pointed side leaves halfway up
      const mx = bx + sway * 0.28 + droop * 0.6;
      const my = by - stemH * 0.42;
      seg(mx, my, mx - 4 * scale, my - 2 * scale, STEM[2], 1);
      px(mx - 5 * scale, my - 2 * scale, STEM[3]);
      px(mx - 3 * scale, my - 1 * scale, STEM[0]);
      seg(mx + 1, my + 1, mx + 4 * scale, my - 1 * scale, STEM[1], 1);
      px(mx + 5 * scale, my - 2 * scale, STEM[3]);

      // 5 rounded overlapping golden-yellow wildflower petals
      const pr = 3.2 * scale;
      for (let p = 0; p < 5; p++) {
        const ang = -Math.PI * 0.5 + (p / 5) * Math.PI * 2 + sway * 0.04;
        const cx = tx + Math.cos(ang) * (3.6 * scale);
        const cy = ty + Math.sin(ang) * (3.2 * scale);
        for (let dy = -Math.ceil(pr); dy <= Math.ceil(pr); dy++) {
          for (let dx = -Math.ceil(pr); dx <= Math.ceil(pr); dx++) {
            const u = dx / pr, v = dy / pr;
            const d = u * u + v * v;
            if (d > 1) continue;
            const lit = 0.72 - 0.35 * ((cx + dx - tx) / (6 * scale)) - 0.42 * ((cy + dy - ty) / (6 * scale)) + (1 - d) * 0.18;
            px(cx + dx, cy + dy, pick(PETAL, lit, cx + dx, cy + dy, 0.35));
          }
        }
        // Bright petal tip catchlight
        if (Math.sin(ang) < 0.2) px(cx - 1, cy - 1, PETAL[6]);
      }
      // Rich warm amber-orange pollen center disc
      const cr = 2.0 * scale;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= cr * cr) {
            px(tx + dx, ty + dy, dx + dy < 0 ? CENTER[3] : (dx + dy > 1 ? CENTER[0] : CENTER[2]));
          }
        }
      }
      px(tx - 0.5, ty - 0.5, PETAL[5]);
    }, (x, y) => y < ty + 4 ? OUT_F : OUT_G, 1);
  }

  function drawBud(bx, by, sway, scale = 1) {
    const tx = bx + sway, ty = by - 9 * scale;
    part(() => {
      seg(bx, by, tx, ty, STEM[1], 1);
      px(tx, ty - 1, PETAL[6]);
      px(tx - 1, ty, PETAL[4]); px(tx + 1, ty, PETAL[3]);
      px(tx, ty + 1, PETAL[1]);
      px(tx - 1, ty + 2, STEM[2]); px(tx + 1, ty + 2, STEM[0]);
    }, OUT_F, 1);
  }

  function drawIvy(sway) {
    part(() => {
      const pts = [[25, 55], [23 + sway * 0.3, 62], [26 + sway * 0.6, 69], [23 + sway, 76], [25 + sway * 1.2, 82]];
      for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], STEM[0], 1);
      for (let i = 1; i < pts.length; i++) {
        const [lx, ly] = pts[i];
        const side = i & 1 ? -1 : 1;
        px(lx + side, ly, TURF[4]);
        px(lx + side * 2, ly + 1, TURF[5]);
        px(lx + side * 3, ly, TURF[6]);
        px(lx + side * 2, ly + 2, TURF[2]);
      }
    }, OUT_G, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.set(baseBuf);

    const sw1 = Math.sin(a) * 4.2;
    const sw2 = Math.sin(a + 1.3) * 3.8;
    const sw3 = Math.sin(a + 2.5) * 3.2;
    const sw4 = Math.sin(a + 0.6) * 3.6;

    // Top turf grass tufts waving gently in breeze
    drawTuft(33, 41, 10, sw1 * 0.7, -1);
    drawTuft(84, 39, 11, sw2 * 0.75, 0);
    drawTuft(125, 40, 9, sw3 * 0.7, 1);

    // Creeping ivy vine hanging from left flagstone overhang
    drawIvy(sw1 * 0.6);

    // Yellow wildflowers atop terrace & peeking out of dry-stone crevices!
    drawFlower(55, 41, 16, sw2, 1.12, -1);
    drawBud(64, 41, sw3 * 0.8, 0.9);
    drawFlower(42, 87, 14, sw1 * 1.1, 1.05, 1.5);
    drawBud(72, 66, sw2 * 0.9, 0.95);
    drawFlower(105, 108, 15, sw4 * 1.1, 1.08, -1.2);
    drawFlower(114, 109, 10, sw3 * 1.0, 0.82, 1.2);
    drawBud(118, 86, sw1 * 0.9, 0.85);

    // Drifting golden pollen motes (cleanly looping inside safe margin)
    const motes = [
      [42 + Math.sin(a + 0.4) * 9 + (f / 48) * 28, 76 - ((f + 5) % 48) * 0.82, POLLEN],
      [112 + Math.sin(a + 2.1) * 8 - (f / 48) * 22, 96 - ((f + 21) % 48) * 0.95, PETAL[6]],
      [84 + Math.cos(a + 1.2) * 10, 48 - ((f + 35) % 48) * 0.45, POLLEN]
    ];
    for (const [mx, my, col] of motes) {
      const ix = Math.round(mx), iy = Math.round(my);
      if (ix > 14 && ix < N - 14 && iy > 14 && iy < N - 14) {
        main[iy * N + ix] = col;
        if (ix + 1 < N - 14) main[iy * N + ix + 1] = PETAL[4];
      }
    }

    // Subtle sunlit dew sparkle on central capstone flagstone
    if (f >= 14 && f <= 23) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][f - 14];
      const gx = 88, gy = 54;
      main[gy * N + gx] = DEW;
      for (let k = 1; k <= r; k++) {
        const c = k === r ? CAP_RAMP[6] : DEW;
        main[gy * N + gx - k] = c; main[gy * N + gx + k] = c;
        main[(gy - k) * N + gx] = c; main[(gy + k) * N + gx] = c;
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terraced_stone_wall_pad_hi;
},
function(){
const floating_lighthouse_ship_hi = (() => {
  // 赤い船体に灯台塔を載せた灯船 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const shipBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#1b1322");
  const OUT_R = rgb("#47131d");
  const OUT_W = rgb("#2b364a");
  const OUT_S = rgb("#122645");
  const RED = R("#4f0e1a", "#751422", "#9e1c29", "#c92731", "#e63c3a", "#f75e4d", "#ff8870", "#ffb39e");
  const WHITE = R("#6d8099", "#8da0b8", "#adc0d4", "#cddbe8", "#e3edf5", "#f2f7fc", "#ffffff");
  const NAVY = R("#142238", "#1e324f", "#2a4569");
  const DECK = R("#522f1f", "#73442a", "#995f3a", "#bd7f4f", "#dba36e");
  const IRON = R("#1f2530", "#323b4a", "#4b576b", "#6c7a91", "#98a7bd");
  const BRASS = R("#5e3c10", "#8c5c16", "#bd8322", "#e3ab36", "#ffd35e", "#fff09e");
  const GLASS = R("#19405e", "#265d82", "#3e86ad", "#6cbde0", "#a6e7f7", "#e6fbff");
  const BEAM = R("#d47514", "#ed9a1f", "#ffc638", "#ffe46b", "#fff5a8", "#fffde8");
  const SEA = R("#0e2b54", "#154073", "#1d5894", "#2874b5", "#3b94d4", "#64b8eb", "#9cdbf7", "#d9f5ff");
  const FOAM = rgb("#f4fbff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function fillPoly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.03;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - thick); y <= Math.min(N - 7, by1 + thick); y++) {
      for (let x = Math.max(6, bx0 - thick); x <= Math.min(N - 7, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildStaticShip() {
    main.fill(0);
    const cx = 82, deckY = 101;

    // Wheelhouse cabin (left aft deck)
    part(() => {
      rect(cx - 41, deckY - 21, 29, 21, (x, y, i, j) => {
        let lit = 0.72 - (i / 29) * 0.62 - (j / 21) * 0.14;
        if (j < 2) lit -= 0.18; // roof eaves shadow
        if (i % 7 === 0) lit -= 0.08; // vertical siding seam
        return pick(WHITE, lit, x, y, 0.45);
      });
      // Red sloped cabin roof
      fillPoly([[cx - 44, deckY - 21], [cx - 10, deckY - 21], [cx - 12, deckY - 25], [cx - 41, deckY - 25]], (x, y) => {
        return pick(RED, 0.68 - ((x - (cx - 44)) / 34) * 0.42 - ((y - (deckY - 25)) / 5) * 0.25, x, y, 0.4);
      });
      // Smokestack funnel behind wheelhouse
      rect(cx - 32, deckY - 36, 9, 12, (x, y, i) => pick(RED, 0.72 - (i / 9) * 0.58, x, y, 0.4));
      rect(cx - 33, deckY - 38, 11, 3, (x, y, i) => pick(IRON, 0.7 - (i / 11) * 0.5, x, y, 0.35));
      rect(cx - 32, deckY - 32, 9, 2, IRON[0]);
      // Glazed cabin windows with mullions & reflections
      for (const wx of [cx - 37, cx - 26]) {
        rect(wx, deckY - 16, 8, 8, IRON[1]);
        rect(wx + 1, deckY - 15, 6, 6, (x, y, i, j) => pick(GLASS, 0.78 - i * 0.09 - j * 0.08, x, y, 0.35));
        px(wx + 2, deckY - 14, GLASS[5]); px(wx + 3, deckY - 14, GLASS[5]); px(wx + 2, deckY - 13, GLASS[4]);
      }
      // Small orange-white lifebuoy ring hung on cabin side
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d >= 1.6 && d <= 3.1) px(cx - 16 + dx, deckY - 6 + dy, (dx * dy > 0) ? RED[4] : WHITE[6]);
      }
    }, OUT_W, 1);

    // Bow mast pole (right deck)
    part(() => {
      rect(cx + 31, deckY - 34, 3, 34, (x, y, i) => pick(WHITE, 0.8 - i * 0.25, x, y, 0.3));
      rect(cx + 27, deckY - 24, 11, 2, IRON[2]);
      // Stay rigging cable down to bow
      seg(cx + 33, deckY - 30, cx + 53, deckY - 4, IRON[2], 1);
      // Small brass mast finial ball
      rect(cx + 31, deckY - 37, 3, 3, BRASS[4]);
      px(cx + 31, deckY - 37, BRASS[5]);
    }, OUT_W, 1);

    // Tall central tapered white lighthouse tower
    part(() => {
      const topY = deckY - 52;
      fillPoly([[cx - 18, deckY + 2], [cx + 18, deckY + 2], [cx + 11, topY], [cx - 11, topY]], (x, y) => {
        const t = (y - topY) / (deckY - topY);
        const hw = 11 + t * 7;
        const u = (x - cx) / hw; // -1 left .. +1 right
        let lit = 0.62 - u * 0.44 + (u < -0.45 && u > -0.78 ? 0.16 : 0);
        // Subtle gallery cast shadow under top platform
        if (y < topY + 6) lit -= (1 - (y - topY) / 6) * 0.30;
        // Horizontal plate seam ribs
        if (Math.abs(y - (deckY - 14)) < 0.6 || Math.abs(y - (deckY - 38)) < 0.6) lit -= 0.16;
        // Subtle vertical rivet line
        if (Math.abs(u - 0.12) < 0.04 && (y % 4 === 0)) lit -= 0.14;
        // Bright red center beacon stripe band!
        if (y >= deckY - 31 && y <= deckY - 21) {
          let rLit = 0.58 - u * 0.45 + (y === deckY - 31 ? 0.18 : y === deckY - 21 ? -0.18 : 0);
          return pick(RED, rLit, x, y, 0.45);
        }
        return pick(WHITE, lit, x, y, 0.45);
      });
      // Arched recessed porthole slits down tower center
      for (const py of [deckY - 43, deckY - 10]) {
        rect(cx - 3, py - 3, 6, 8, IRON[1]);
        rect(cx - 2, py - 2, 4, 6, (x, y, i, j) => pick(GLASS, 0.85 - i * 0.14 - j * 0.09, x, y, 0.3));
        px(cx - 2, py - 2, GLASS[5]);
      }
      // Subtle vertical steel ladder rungs up side of tower
      for (let ry = topY + 8; ry <= deckY - 4; ry += 5) {
        seg(cx + 8, ry, cx + 11, ry, IRON[2], 1);
      }
      seg(cx + 8, topY + 6, cx + 8, deckY - 2, IRON[1], 1);
      seg(cx + 11, topY + 6, cx + 11, deckY - 2, IRON[1], 1);
    }, OUT_W, 1);

    // Steel lantern gallery deck & wrought iron railing
    part(() => {
      rect(cx - 19, deckY - 56, 38, 5, (x, y, i, j) => {
        if (j === 0) return WHITE[5];
        if (j >= 3) return IRON[0];
        return pick(IRON, 0.72 - (i / 38) * 0.45, x, y, 0.3);
      });
      // Brackets beneath gallery
      for (const ox of [-14, -6, 6, 14]) {
        seg(cx + ox, deckY - 51, cx + ox * 0.72, deckY - 47, IRON[1], 2);
      }
      // Crisp balustrade railing stanchions & top rail
      for (const ox of [-18, -11, -4, 4, 11, 18]) {
        rect(cx + ox, deckY - 63, 2, 7, IRON[ox < 0 ? 3 : 1]);
      }
      rect(cx - 18, deckY - 63, 38, 2, (x, y, i) => pick(IRON, 0.75 - (i / 38) * 0.45, x, y, 0.3));
    }, OUT_D, 1);

    // Lantern glass enclosure housing (Fresnel prism glow drawn per frame!)
    part(() => {
      rect(cx - 10, deckY - 73, 20, 17, (x, y, i, j) => {
        const u = (i - 10) / 10;
        let lit = 0.55 - Math.abs(u) * 0.25 + (1 - j / 17) * 0.15;
        return pick(BEAM, lit, x, y, 0.4);
      });
      // Crisp dark iron mullions across glass drum
      for (const mx of [cx - 10, cx - 5, cx + 4, cx + 9]) {
        rect(mx, deckY - 73, 2, 17, IRON[1]);
      }
      seg(cx - 10, deckY - 65, cx + 10, deckY - 65, IRON[1], 1);
    }, OUT_D, 1);

    // Curved red copper dome cupola & gleaming brass weather-vane finial
    part(() => {
      fillPoly([
        [cx - 14, deckY - 73], [cx + 14, deckY - 73],
        [cx + 12, deckY - 78], [cx + 7, deckY - 82],
        [cx + 2, deckY - 84], [cx - 2, deckY - 84],
        [cx - 7, deckY - 82], [cx - 12, deckY - 78]
      ], (x, y) => {
        const u = (x - cx) / 14;
        const v = (y - (deckY - 84)) / 11;
        let lit = 0.74 - u * 0.42 - v * 0.28;
        if (Math.abs(u + 0.35) < 0.16 && v > 0.18 && v < 0.78) lit += 0.22;
        return pick(RED, lit, x, y, 0.4);
      });
      // Roof drip lip rim
      rect(cx - 15, deckY - 74, 30, 2, IRON[1]);
      // Brass cupola ball & lightning spike
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7.5) px(cx + dx, deckY - 86 + dy, pick(BRASS, 0.78 - dx * 0.15 - dy * 0.15, cx + dx, deckY - 86 + dy, 0.25));
      }
      seg(cx, deckY - 89, cx, deckY - 93, BRASS[5], 1);
      px(cx, deckY - 88, BRASS[5]);
    }, OUT_R, 1);

    // Bright red riveted steel lightship hull (classic curved sheer profile!)
    part(() => {
      const hull = [
        [cx - 56, deckY + 1], [cx - 26, deckY + 5], [cx + 24, deckY + 5], [cx + 62, deckY - 3],
        [cx + 56, deckY + 14], [cx + 46, deckY + 29], [cx - 42, deckY + 29], [cx - 51, deckY + 16]
      ];
      fillPoly(hull, (x, y) => {
        const tY = (y - deckY) / 30;
        const uX = (x - cx) / 60;
        // Classic horizontal red steel plating shading
        let lit = 0.62 - tY * 0.42 - uX * 0.18;
        if (tY < 0.16) lit += 0.24;
        // Riveted horizontal hull seam bands
        if (y === deckY + 14 || y === deckY + 21) lit -= 0.18;
        // Subtle vertical plate seams & salt streaks
        if (((x + 12) % 18 === 0) && tY > 0.18 && tY < 0.72) lit -= 0.12;
        if (hash2(x, y) > 0.96 && tY > 0.68) lit -= 0.18;
        // Crisp dark navy anti-fouling lower waterline boot
        if (y >= deckY + 24) {
          return pick(NAVY, 0.65 - (y - (deckY + 24)) * 0.15 - uX * 0.15, x, y, 0.35);
        }
        // Subtle white rubbing strake trim strip
        if (y === deckY + 10 || y === deckY + 11) {
          return pick(WHITE, 0.78 - uX * 0.24 - (y - deckY - 10) * 0.25, x, y, 0.3);
        }
        return pick(RED, lit, x, y, 0.5);
      });
      // Planked teak wooden gunwale deck cap running bow to stern
      fillPoly([[cx - 55, deckY - 1], [cx + 61, deckY - 5], [cx + 62, deckY - 2], [cx - 55, deckY + 2]], (x, y) => {
        return pick(DECK, 0.74 - ((x - cx) / 110) * 0.3 - ((y - deckY) * 0.14), x, y, 0.35);
      });
      // Bold crisp white painted hull emblem bars ("LIGHTSHIP" stripe identity!)
      for (const ox of [-24, -17, -10, -3, 10, 17, 24]) {
        rect(cx + ox, deckY + 15, 4, 6, (x, y, i, j) => j < 1 ? WHITE[6] : WHITE[4]);
      }
      // Three brass-bezel illuminated portholes
      for (const ox of [-38, 3, 39]) {
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 4.3 && d > 2.4) px(cx + ox + dx, deckY + 17 + dy, pick(BRASS, 0.65 - dx * 0.12 - dy * 0.12, cx + ox + dx, deckY + 17 + dy, 0.3));
          else if (d <= 2.4) px(cx + ox + dx, deckY + 17 + dy, dx + dy < 0 ? BEAM[5] : BEAM[2]);
        }
      }
      // Hanging steel bow anchor on right side
      rect(cx + 49, deckY + 8, 3, 12, IRON[1]);
      seg(cx + 46, deckY + 17, cx + 54, deckY + 17, IRON[2], 2);
      px(cx + 45, deckY + 15, IRON[3]); px(cx + 55, deckY + 15, IRON[3]);
      px(cx + 49, deckY + 9, IRON[4]);
    }, (x, y) => y > deckY + 20 ? OUT_D : OUT_R, 1);

    shipBuf.set(main);
  }

  buildStaticShip();

  function drawBeam(cx, cy, dir, reach, spreadMax, phase) {
    for (let d = 9; d <= reach; d++) {
      const t = (d - 9) / Math.max(1, reach - 9);
      const sp = 3 + t * spreadMax;
      const x = Math.round(cx + dir * d);
      const yLift = -Math.round(d * 0.05);
      for (let dy = -Math.ceil(sp); dy <= Math.ceil(sp); dy++) {
        const ad = Math.abs(dy) / sp;
        const y = cy + dy + yLift;
        if (x < 8 || x >= N - 8 || y < 8 || y >= N - 8) continue;
        // Clean ordered-dither light falloff with ZERO alpha blending!
        const intensity = (1 - t * 0.72) * (1 - ad * ad * 0.78);
        if (intensity < 0.18) continue;
        if (intensity < 0.44 && bayer(x, y) > (intensity - 0.18) / 0.26) continue;
        let col = pick(BEAM, intensity * 1.15, x, y, 0.45);
        if (d < 20 && ad < 0.45) col = BEAM[5];
        // Subtle shimmering ray line inside cone
        if (Math.abs(Math.sin(ad * 5.2 + phase)) > 0.92 && t < 0.75) col = BEAM[4];
        main[y * N + x] = col;
      }
    }
  }

  function blitShip(dx, dy) {
    for (let y = 10; y < N - 14; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= N) continue;
      const src = sy * N, dst = y * N;
      for (let x = 10; x < N - 10; x++) {
        const sx = x - dx;
        const c = shipBuf[src + sx];
        if (c) main[dst + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = f * Math.PI * 2 / 48;
    main.fill(0);

    const bob = Math.round(Math.sin(ang * 2) * 3.2);
    const sway = Math.round(Math.sin(ang) * 2.0);
    const cx = 82 + sway, ly = 101 + bob - 65;

    const sweep = Math.cos(ang);
    const strength = Math.abs(sweep);
    const reachL = sweep < -0.12 ? Math.round(22 + strength * 44) : Math.round(14 + (1 - strength) * 10);
    const reachR = sweep > 0.12 ? Math.round(22 + strength * 44) : Math.round(14 + (1 - strength) * 10);

    if (Math.sin(ang) < 0) {
      if (reachL > 14) drawBeam(cx, ly, -1, reachL, 16, ang);
      if (reachR > 14) drawBeam(cx, ly, 1, reachR, 16, ang);
    }

    blitShip(sway, bob);

    // Animated red mast pennant fluttering smoothly at bow!
    cur = main;
    const px0 = 82 + sway + 34, py0 = 101 + bob - 35;
    for (let k = 0; k < 13; k++) {
      const wave = Math.round(Math.sin(ang * 2 - k * 0.55) * 1.4);
      const h = Math.max(1, Math.round(3.6 - k * 0.25));
      for (let j = 0; j < h; j++) {
        px(px0 + k, py0 + j + wave, j === 0 ? RED[5] : RED[3]);
      }
    }

    // Rotating bright hotspot inside Fresnel lantern glass room
    const hx = cx + Math.round(Math.sin(ang) * 5.2);
    for (let dy = -6; dy <= 6; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx / 5, dy / 6);
      if (d <= 1 && Math.abs(hx + dx - cx) < 9) {
        const y = ly + dy, x = hx + dx;
        if (main[y * N + x] !== IRON[1]) {
          main[y * N + x] = d < 0.45 ? BEAM[5] : d < 0.78 ? BEAM[4] : BEAM[3];
        }
      }
    }

    // Front-sweeping beams
    if (Math.sin(ang) >= 0) {
      if (reachL > 14) drawBeam(cx, ly, -1, reachL, 16, ang);
      if (reachR > 14) drawBeam(cx, ly, 1, reachR, 16, ang);
    }

    // Crisp beacon star flare when lantern aims directly sideways/front
    if (strength > 0.68) {
      const r = Math.round(4 + (strength - 0.68) * 18);
      main[ly * N + hx] = BEAM[5];
      for (let k = 1; k <= r; k++) {
        const c = k < r * 0.55 ? BEAM[5] : BEAM[4];
        px(hx - k, ly, c); px(hx + k, ly, c);
        if (k <= Math.ceil(r * 0.6)) { px(hx, ly - k, c); px(hx, ly + k, c); }
      }
    }

    // Rolling layered ocean sea band across hull waterline (y:123..146)
    part(() => {
      for (let x = 14; x <= 150; x++) {
        const edgeFade = clamp(Math.min((x - 13) / 14, (151 - x) / 14), 0, 1);
        const h1 = Math.sin(x * 0.13 + ang) * 4.4;
        const h2 = Math.sin(x * 0.08 - ang * 2) * 2.2;
        const top = Math.round(126 + (h1 + h2) * edgeFade);
        const bot = Math.round(145 + Math.sin(x * 0.06 + ang) * 2.0 - (1 - edgeFade) * 7);
        for (let y = top; y <= bot; y++) {
          const depth = (y - top) / Math.max(1, bot - top);
          let col;
          if (y <= top + 1 && (h1 > 1.2 || hash2(x, Math.floor(f / 4)) > 0.72)) col = FOAM;
          else if (y <= top + 2) col = SEA[6];
          else {
            let lit = 0.72 - depth * 0.72;
            // Bright animated wave crest streaks
            if (((x + Math.round(f * 1.4)) % 19) < 6 && depth > 0.25 && depth < 0.42) lit += 0.22;
            if (((x - Math.round(f * 0.9) + 200) % 27) < 5 && depth > 0.58 && depth < 0.74) lit += 0.16;
            // Soft dark hull reflection directly beneath red hull
            if (x > cx - 44 && x < cx + 44 && depth < 0.35 && bayer(x, y) > 0.65) lit -= 0.22;
            col = pick(SEA, lit, x, y, 0.45);
          }
          px(x, y, col);
        }
      }
    }, OUT_S, 1);

    // Extra crisp bow & stern wave splash curls
    for (const [bx, ph] of [[30, 0.6], [134, 2.5]]) {
      const sy = 123 + Math.round(Math.sin(ang * 2 + ph) * 2.8);
      px(bx - 1, sy, FOAM); px(bx, sy, FOAM); px(bx + 1, sy, FOAM); px(bx + 2, sy + 1, SEA[6]);
      px(bx - 2, sy + 1, SEA[7]); px(bx + 3, sy - 1, FOAM);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_lighthouse_ship_hi;
},
function(){
const wooden_camera_kaleido_hi = (() => {
  // 覗くと虹色の木製レンズカメラ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#2b1914");
  const OUT_M = rgb("#52321f");
  const OUT_L = rgb("#7d4f2f");
  const BIRCH = R("#6e4124", "#8c5630", "#ab6e40", "#c78952", "#dba46b", "#ecc089", "#f6d8aa", "#fff0cf");
  const WALNUT = R("#291612", "#3e221b", "#543025", "#6e4030", "#8a543d", "#a66d50");
  const RED = R("#5e0d1a", "#8a1524", "#ba2031", "#e03140", "#f75964", "#ff8c91", "#ffc4c4");
  const SILVER = R("#455061", "#65748a", "#8998ad", "#b1bfd1", "#d4dfed", "#eef4fc", "#ffffff");
  const BRASS = R("#543610", "#7d5318", "#a87420", "#cf9830", "#ebc04d", "#ffdf78", "#fff5b8");
  const STRAP_A = R("#a34e37", "#d17352", "#f0a07c");
  const STRAP_B = R("#d4b487", "#f0d7ae", "#fff3d9");
  const SAPPHIRE = R("#0e1a4a", "#182e78", "#2346a8", "#3268cf", "#4a91eb", "#70bfff", "#a6e4ff", "#e8fbff");
  const RAINBOW = R("#ff4064", "#ff8c26", "#ffe33d", "#3de078", "#2cd4f2", "#4778ff", "#9b4dff", "#ff5cc4");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function roundRect(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = i < r ? r - i : i >= w - r ? i - (w - r - 1) : 0;
      const dy = j < r ? r - j : j >= h - r ? j - (h - r - 1) : 0;
      if (dx * dx + dy * dy <= r * r + 0.5) px(x + i, y + j, fn(x + i, y + j, i, j));
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function part(fn, edge = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildStaticCamera() {
    main.fill(0);
    // Braided linen strap lugs & brass D-rings on left/right sides
    for (const side of [-1, 1]) {
      const bx = side < 0 ? 15 : 140;
      part(() => {
        for (let j = 0; j < 18; j++) {
          for (let i = 0; i < 8; i++) {
            const weave = ((i + j) >> 2) & 1;
            const sh = 1 - Math.abs(i - 3.5) / 5;
            const col = weave ? pick(STRAP_A, sh, bx + i, 78 + j, 0.35) : pick(STRAP_B, sh, bx + i, 78 + j, 0.35);
            px(bx + i, 78 + j, col);
          }
        }
        roundRect(side < 0 ? 20 : 135, 74, 9, 6, 2, (x, y, i, j) => pick(BRASS, 0.72 - j * 0.1 - (side > 0 ? 0.2 : 0), x, y, 0.3));
        roundRect(side < 0 ? 20 : 135, 92, 9, 6, 2, (x, y, i, j) => pick(BRASS, 0.72 - j * 0.1 - (side > 0 ? 0.2 : 0), x, y, 0.3));
      }, OUT_M, 1);
    }

    // Viewfinder prism cap (top right)
    part(() => {
      roundRect(96, 39, 36, 17, 5, (x, y, i, j) => {
        const gr = Math.sin(j * 0.8 + noise(i * 0.12, j * 0.25) * 1.4);
        let lit = 0.78 - j * 0.025 - (i / 36) * 0.25 + gr * 0.06;
        if (j < 2) lit += 0.16;
        return pick(BIRCH, lit, x, y, 0.4);
      });
      roundRect(104, 44, 21, 9, 2, (x, y, i, j) => pick(SILVER, 0.65 - j * 0.06 - i * 0.015, x, y, 0.3));
      roundRect(107, 46, 15, 5, 1, (x, y, i, j) => pick(SAPPHIRE, 0.4 + (1 - i / 15) * 0.4 - j * 0.05, x, y, 0.3));
      px(109, 47, WHT); px(110, 47, WHT);
    }, (x, y) => y < 44 ? OUT_L : OUT_D, 1);

    // Main chunky birch wooden camera body (114 x 82, x:25..139, y:53..135)
    part(() => {
      roundRect(25, 53, 114, 82, 12, (x, y, i, j) => {
        // Organic horizontal birch grain + subtle wood knot whorl on left lower wood!
        const knotD = Math.hypot((i - 18) * 0.7, j - 65);
        const knotWarp = Math.exp(-(knotD * knotD) / 85) * 5.2;
        const gPhase = (j + Math.sin(i * 0.045 + j * 0.03) * 3.8 + noise(i * 0.06, j * 0.18) * 2.2 + knotWarp) * 0.28;
        const gRing = Math.abs((gPhase - Math.floor(gPhase)) - 0.5) * 2;
        let lit = 0.66 - (j / 82) * 0.24 - (i / 114) * 0.18 + (gRing - 0.5) * 0.16;
        // Soft chamfered top & bottom rounded body bevels
        if (j < 5) lit += (5 - j) * 0.055;
        if (j > 75) lit -= (j - 75) * 0.048;
        if (i < 5) lit += (5 - i) * 0.038;
        if (i > 108) lit -= (i - 108) * 0.042;
        if (knotD < 5.5) lit -= (1 - knotD / 5.5) * 0.28;
        // Fine dark birch pore flecks
        if (hash2(x, y) > 0.96) lit -= 0.14;
        return pick(BIRCH, lit, x, y, 0.45);
      });

      // Rich walnut decorative wrap grip band across middle (y: 80..108)
      for (let y = 80; y <= 108; y++) {
        const j = y - 80;
        for (let x = 25; x <= 138; x++) {
          if (!temp[y * N + x]) continue;
          const g = noise(x * 0.22, y * 0.09);
          let lit = 0.58 - (x - 25) / 114 * 0.26 + (g - 0.5) * 0.22;
          if (j === 0 || j === 1) lit += 0.24; // top chamfer lip
          if (j === 27 || j === 28) lit -= 0.26; // bottom bevel shadow
          if (x > 130) lit -= 0.2;
          px(x, y, pick(WALNUT, lit, x, y, 0.45));
        }
      }
      // Crisp dark AO shadow line hugging directly under walnut band
      for (let x = 27; x <= 136; x++) px(x, 109, BIRCH[1]);

      // Brass countersunk slotted corner screws
      for (const [sx, sy] of [[34, 62], [129, 62], [34, 125], [129, 125]]) {
        oval(sx, sy, 3.3, 3.3, (x, y, u, v) => pick(BRASS, 0.65 - u * 0.35 - v * 0.35, x, y, 0.25));
        for (let k = -2; k <= 2; k++) px(sx + k, sy - k * 0.4, BRASS[0]);
        px(sx - 1, sy - 1, BRASS[6]);
      }

      // Recessed brushed-aluminum flash pane (upper right)
      roundRect(111, 61, 20, 15, 3, (x, y, i, j) => {
        if (i === 0 || j === 0 || i === 19 || j === 14) return SILVER[1];
        const stripe = ((i + j) % 3 === 0) ? 0.08 : 0;
        return pick(SILVER, 0.72 - (i / 20) * 0.32 - (j / 15) * 0.14 + stripe, x, y, 0.3);
      });
      px(114, 64, WHT); px(115, 64, WHT); px(116, 64, WHT); px(114, 65, WHT); px(114, 66, SILVER[5]);

      // Subtle turned brass lens cast shadow onto body below-right
      oval(84, 97, 36, 36, (x, y, u, v, d) => {
        const idx = y * N + x;
        if (!temp[idx] || d > 1) return 0;
        return (u + v > 0.2 && y > 100) ? WALNUT[0] : 0;
      });
    }, (x, y) => y < 60 ? OUT_L : y > 125 ? OUT_D : OUT_M, 1);

    // Outer stepped turned brass lens barrel & knurled walnut ring (center 80, 94)
    const cx = 80, cy = 94;
    part(() => {
      oval(cx, cy, 34, 34, (x, y, u, v) => {
        const ang = Math.atan2(v, u);
        const rim = Math.hypot(u, v);
        let lit = 0.60 - u * 0.34 - v * 0.42;
        if (rim > 0.89 && rim < 0.96) lit += 0.18;
        // Subtle knurled radial grip grooves on outer rim
        if (rim > 0.80 && rim < 0.90) lit += Math.sin(ang * 36) * 0.12;
        if (rim > 0.96) lit -= 0.25;
        return pick(BRASS, lit, x, y, 0.38);
      });
      oval(cx, cy, 29, 29, (x, y, u, v) => {
        const rim = Math.hypot(u, v);
        const lit = 0.56 - u * 0.30 - v * 0.35 + (rim > 0.92 ? -0.15 : 0);
        return pick(WALNUT, lit, x, y, 0.35);
      });
      oval(cx, cy, 25, 25, (x, y, u, v) => pick(BRASS, 0.45 + u * 0.32 + v * 0.35, x, y, 0.3));
      oval(cx, cy, 23, 23, OUT_D);
    }, OUT_D, 1);

    bodyBuf.set(main);
  }

  buildStaticCamera();

  function sparkle(x, y, r, cCore, cTip) {
    if (r <= 0) return;
    px(x, y, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? cTip : cCore;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(bodyBuf);
    cur = main;

    // Smooth shutter button press curve (frames 8..22)
    let press = 0;
    if (f >= 8 && f < 13) press = Math.round(((f - 8) / 4) * 7);
    else if (f >= 13 && f < 17) press = 7;
    else if (f >= 17 && f < 22) press = Math.round(((21 - f) / 4) * 7);

    const rainbowOn = (f >= 11 && f <= 36);
    const spinShift = f * 0.28;

    // Shutter collar & glossy red bakelite press button (top left)
    part(() => {
      roundRect(35, 48, 30, 8, 2, (x, y, i, j) => pick(SILVER, 0.78 - (i / 30) * 0.55 - (j > 5 ? 0.25 : 0), x, y, 0.3));
      const bh = 15 - press;
      const by = 34 + press;
      roundRect(38, by, 24, bh, 5, (x, y, i, j) => {
        let lit = 0.76 - (i / 24) * 0.42 - (j / Math.max(1, bh)) * 0.34;
        if (j <= 2 && i >= 3 && i <= 14) lit += 0.25;
        return pick(RED, lit, x, y, 0.4);
      });
      if (bh > 5) {
        px(42, by + 2, WHT); px(43, by + 2, WHT); px(44, by + 2, WHT);
      }
    }, OUT_D, 1);

    // Small tally indicator LED next to lens
    const ledLit = press > 0;
    oval(42, 65, 3.2, 3.2, (x, y, u, v) => {
      if (ledLit) return Math.hypot(u, v) < 0.45 ? WHT : RED[4];
      return u + v < 0 ? RED[3] : RED[0];
    });

    // Hero faceted kaleidoscope sapphire jewel lens (radius 22!)
    const cx = 80, cy = 94, rMax = 21.5;
    for (let y = Math.floor(cy - rMax); y <= Math.ceil(cy + rMax); y++) {
      for (let x = Math.floor(cx - rMax); x <= Math.ceil(cx + rMax); x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > rMax) continue;
        const ang = Math.atan2(dy, dx);
        const facetN = 12;
        const sect = ((ang + Math.PI) / (Math.PI * 2)) * facetN;
        const si = Math.floor(sect);
        const sf = sect - si; // position inside triangle facet
        let col;
        if (rainbowOn) {
          const rot = Math.floor(si + spinShift + (dist > 14 ? 2 : 0) + (dist < 8.5 ? 4 : 0));
          const base = RAINBOW[((rot % 8) + 8) % 8];
          // Crisp bright edge reflection lines between faceted jewel triangles
          if (sf < 0.09 || Math.abs(dist - 8.5) < 0.7 || Math.abs(dist - 15.2) < 0.6) col = WHT;
          else if (dist < 3.4) col = (f % 4 < 2) ? WHT : RAINBOW[(rot + 1) & 7];
          else col = base;
        } else {
          // Deep luminous faceted sapphire jewel resting state
          const idleTilt = Math.sin(f * Math.PI * 2 / 48) * 0.16;
          const lum = 0.56 - (dx / rMax) * 0.28 - (dy / rMax) * 0.34 +
                      Math.cos((si / facetN) * Math.PI * 4 + idleTilt) * 0.22 +
                      (dist < 8.5 ? 0.16 : dist > 16 ? -0.18 : 0);
          col = pick(SAPPHIRE, lum, x, y, 0.35);
          if (Math.abs(dist - 8.5) < 0.55 || (sf < 0.08 && dist > 8.5)) {
            col = dx + dy < 0 ? SAPPHIRE[7] : SAPPHIRE[1];
          }
          if (dist < 4.5 && dx + dy < -1) col = SAPPHIRE[6];
        }
        main[y * N + x] = col;
      }
    }
    // Crisp jewel specular catchlights (always anchored top-left!)
    for (const [gx, gy] of [[-9,-9],[-8,-9],[-7,-9],[-10,-8],[-9,-8],[-8,-8],[-10,-7],[-9,-7]]) {
      main[(cy + gy) * N + (cx + gx)] = WHT;
    }
    oval(cx + 8, cy + 9, 2.2, 2.2, rainbowOn ? WHT : SAPPHIRE[6]);

    // Shutter click flash & rainbow prismatic star sparkles!
    if (f >= 12 && f <= 20) {
      const s = [2, 5, 7, 8, 6, 5, 3, 2, 0][f - 12];
      sparkle(50, 27, Math.min(5, s), WHT, RAINBOW[2]);
      sparkle(121, 68, s, WHT, RAINBOW[4]);
    }
    if (rainbowOn) {
      const idx = Math.floor(f / 2) & 7;
      const t1 = (f - 11) % 12;
      if (t1 < 8) sparkle(44, 118, [0, 2, 4, 5, 4, 2, 1, 0][t1], WHT, RAINBOW[(idx + 2) & 7]);
      const t2 = (f - 16 + 24) % 12;
      if (t2 < 8) sparkle(116, 116, [0, 2, 4, 6, 4, 3, 1, 0][t2], WHT, RAINBOW[(idx + 5) & 7]);
      const t3 = (f - 13) % 10;
      if (t3 < 6) sparkle(60, 74, [0, 2, 4, 4, 2, 0][t3], WHT, RAINBOW[idx]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_camera_kaleido_hi;
},
function(){
const glass_curio_vitrine_hi = (() => {
  // 縦長ガラス扉の陳列ショーケース 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#212838");
  const OUT_M = rgb("#465369");
  const WOOD = R("#6d7b91", "#8896ad", "#a6b4c9", "#c2cee0", "#dae3f0", "#edf2fa", "#f8fbff", "#ffffff");
  const BACK = R("#2c3c4f", "#3a4d63", "#4b6178", "#5e768f", "#738da6");
  const GLASS_EDGE = R("#3d8ca3", "#64b8cc", "#9ee0f0", "#d4f7ff");
  const SHEEN_1 = rgb("#e3faff");
  const SHEEN_2 = rgb("#ffffff");
  const BRASS = R("#5e3c10", "#8f601a", "#c48c27", "#e8b93c", "#ffdf70", "#fff4b0");
  const RUBY = R("#540c1f", "#8a1532", "#c42348", "#ed4266", "#ff809b", "#ffc7d4");
  const BLUE = R("#162c63", "#21448c", "#3066bf", "#4e8ef0", "#87bdff", "#cfe7ff");
  const AMBER = R("#632f0c", "#964a12", "#cc721d", "#ed9d34", "#ffcc66", "#fff0a8");
  const TEAL = R("#144d4c", "#1f6e6b", "#2f948e", "#54bdb4", "#9ee0d7");
  const PINK = R("#db638a", "#f58eb0", "#ffc4d6");
  const LEAF = R("#2c6632", "#479447", "#7cc263");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function part(fn, edge = OUT_D, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawCurios() {
    // --- SHELF 1 (top, resting on y = 55) ---
    // Gold trophy cup (left)
    rect(55, 51, 14, 4, (x, y, i, j) => pick(BRASS, 0.72 - i / 18 - j * 0.14, x, y, 0.3));
    rect(59, 44, 6, 7, (x, y, i) => pick(BRASS, 0.75 - i * 0.11, x, y, 0.3));
    oval(62, 37, 8.5, 7.5, (x, y, u, v) => pick(BRASS, 0.62 - u * 0.35 - v * 0.25, x, y, 0.35));
    rect(52, 34, 3, 7, BRASS[3]); rect(69, 34, 3, 7, BRASS[1]);
    px(58, 34, WHT); px(59, 34, BRASS[5]); px(58, 35, BRASS[5]);
    // Blue porcelain vase with cherry blossom sprig (center-right)
    oval(88, 46, 7.5, 8.5, (x, y, u, v) => {
      let lit = 0.65 - u * 0.42 - v * 0.2;
      if (Math.abs(v) < 0.28 && Math.abs(u) < 0.65) lit += 0.2; // painted band motif
      return pick(BLUE, lit, x, y, 0.35);
    });
    rect(85, 34, 6, 6, (x, y, i) => pick(BLUE, 0.72 - i * 0.11, x, y, 0.3));
    rect(84, 33, 8, 2, BLUE[4]);
    px(88, 32, LEAF[0]); px(89, 29, LEAF[1]); px(87, 30, LEAF[2]);
    for (const [fx, fy] of [[85,27],[91,26],[88,25],[93,30]]) {
      px(fx, fy, PINK[1]); px(fx - 1, fy, PINK[0]); px(fx, fy - 1, PINK[2]);
    }
    px(88, 26, WHT);

    // --- SHELF 2 (middle, resting on y = 84) ---
    // Amber glass apothecary bottle (left)
    rect(53, 68, 12, 16, (x, y, i, j) => pick(AMBER, 0.76 - i * 0.058 - (j > 13 ? 0.2 : 0), x, y, 0.35));
    rect(56, 63, 6, 5, (x, y, i) => pick(AMBER, 0.65 - i * 0.1, x, y, 0.3));
    rect(55, 60, 8, 3, (x, y, i) => pick(WOOD, 0.72 - i * 0.08, x, y, 0.3));
    rect(55, 70, 2, 9, AMBER[5]); px(55, 70, WHT);
    // Radiant cut ruby gem on gilded stand (center)
    rect(72, 81, 13, 3, (x, y, i) => pick(BRASS, 0.7 - i * 0.05, x, y, 0.3));
    rect(77, 76, 3, 5, BRASS[2]);
    for (let dy = -6; dy <= 5; dy++) {
      const hw = dy < 0 ? 5.5 + dy * 0.45 : 5.5 - dy * 0.9;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const lit = 0.68 - dx * 0.08 - dy * 0.09 + (Math.abs(dx) < 2 && dy < 0 ? 0.2 : 0);
        px(78.5 + dx, 71 + dy, pick(RUBY, lit, 78 + dx, 71 + dy, 0.35));
      }
    }
    px(77, 67, WHT); px(76, 68, RUBY[5]);
    // Gilded oval cameo frame (right)
    oval(96, 73, 6, 9, (x, y, u, v, d) => {
      if (d > 0.56) return pick(BRASS, 0.65 - u * 0.3 - v * 0.3, x, y, 0.3);
      return pick(WOOD, 0.75 - u * 0.15 - v * 0.2, x, y, 0.3);
    });
    oval(96, 72, 2.2, 3.0, WOOD[2]);
    px(95, 69, WHT);

    // --- SHELF 3 (bottom, resting on y = 113) ---
    // Stacked antique books with gold spine bands (left)
    rect(50, 108, 22, 5, (x, y, i, j) => pick(TEAL, 0.7 - i * 0.02 - j * 0.08, x, y, 0.3));
    rect(54, 108, 1, 5, BRASS[4]); rect(66, 108, 1, 5, BRASS[4]);
    rect(52, 103, 19, 5, (x, y, i, j) => pick(RUBY, 0.68 - i * 0.02 - j * 0.08, x, y, 0.3));
    rect(56, 103, 1, 5, BRASS[4]); rect(65, 103, 1, 5, BRASS[4]);
    rect(54, 98, 16, 5, (x, y, i, j) => pick(BLUE, 0.72 - i * 0.02 - j * 0.08, x, y, 0.3));
    // Pearl orb globe on brass tripod pedestal (center-right)
    rect(78, 110, 11, 3, (x, y, i) => pick(BRASS, 0.65 - i * 0.05, x, y, 0.3));
    oval(83.5, 103, 7, 7, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(WOOD, 0.18 + 0.82 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z), x, y, 0.35);
    });
    px(81, 100, WHT); px(82, 100, WHT); px(81, 101, WHT);
    // Miniature brass carriage clock (far right)
    rect(94, 100, 9, 13, (x, y, i, j) => pick(BRASS, 0.74 - i * 0.07 - j * 0.03, x, y, 0.3));
    oval(98.5, 105.5, 3, 3, WHT);
    px(98, 105, OUT_D); px(99, 105, OUT_D); px(98, 104, OUT_D);
    rect(96, 98, 5, 2, BRASS[3]);
  }

  function buildStaticVitrine() {
    main.fill(0);
    // 3/4 Right depth wall panel (x: 109..126)
    part(() => {
      for (let y = 26; y <= 136; y++) {
        for (let x = 109; x <= 126; x++) {
          const depth = x - 109;
          const dy = Math.round(depth * 0.38);
          const py = y - dy;
          if (py < 18 || py > 138) continue;
          let c = pick(WOOD, 0.55 - depth * 0.022 + (hash2(x, y) > 0.92 ? -0.05 : 0), x, py, 0.4);
          // Side glass pane strip peeking cool interior slate
          if (x >= 113 && x <= 121 && y >= 33 && y <= 114) {
            c = x < 118 ? pick(BACK, 0.35 + (x - 113) * 0.07, x, py, 0.35) : GLASS_EDGE[1];
          }
          px(x, py, c);
        }
      }
      // Side rear bracket foot
      rect(114, 128, 11, 14, (x, y, i, j) => pick(WOOD, 0.48 - i * 0.03 - j * 0.02, x, y, 0.35));
    }, OUT_D, 1);

    // Main front white painted wood cabinet & interior shelves
    part(() => {
      // Interior velvet-slate painted back wall (x: 45..107, y: 27..115)
      rect(45, 27, 62, 88, (x, y, i, j) => {
        const u = Math.abs(i - 31) / 31;
        let lit = 0.72 - u * 0.46 - (j < 8 ? (8 - j) * 0.05 : 0);
        if (hash2(x, y) > 0.94) lit -= 0.06;
        return pick(BACK, lit, x, y, 0.4);
      });

      // Place tiny richly detailed curios on 3 shelves
      drawCurios();

      // Three crisp crystal-clear glass shelves cutting cleanly across front!
      for (const sy of [54, 83, 112]) {
        rect(45, sy, 62, 2, (x, y, i) => i % 16 < 5 ? GLASS_EDGE[3] : GLASS_EDGE[2]);
        rect(45, sy + 2, 62, 2, (x, y, i) => i % 19 < 4 ? GLASS_EDGE[1] : GLASS_EDGE[0]);
      }

      // Left molded front stile frame (x: 38..46)
      rect(38, 25, 8, 113, (x, y, i, j) => {
        const brush = hash2(Math.floor(x / 1), Math.floor(y / 6)) * 0.04;
        return pick(WOOD, 0.88 - i * 0.06 + (i === 0 ? 0.1 : 0) + brush, x, y, 0.35);
      });
      // Right molded front stile frame (x: 105..112)
      rect(105, 25, 8, 113, (x, y, i) => pick(WOOD, 0.68 - i * 0.075, x, y, 0.35));

      // Lower solid wooden skirt & recessed drawer (y: 115..137)
      rect(38, 115, 75, 22, (x, y, i, j) => {
        let lit = 0.78 - (j / 22) * 0.25 - (i / 75) * 0.18;
        if (j <= 2) lit += 0.18;
        if (j >= 19) lit -= 0.18;
        return pick(WOOD, lit, x, y, 0.35);
      });
      rect(46, 120, 58, 11, (x, y, i, j) => {
        if (j === 0 || i === 0) return WOOD[2];
        if (j === 10 || i === 57) return WOOD[6];
        return pick(WOOD, 0.72 - (i / 58) * 0.15, x, y, 0.35);
      });
      // Brass drawer pull bar knob
      oval(75, 125.5, 4.5, 3, (x, y, u, v) => pick(BRASS, 0.72 - u * 0.35 - v * 0.35, x, y, 0.25));
      px(74, 124, WHT);

      // Ornate carved bracket feet (left & right corners)
      rect(36, 137, 15, 11, (x, y, i, j) => pick(WOOD, 0.80 - i * 0.03 - j * 0.03, x, y, 0.35));
      rect(99, 137, 15, 11, (x, y, i, j) => pick(WOOD, 0.62 - i * 0.04 - j * 0.03, x, y, 0.35));

      // Ornate stepped crown cornice molding across top!
      rect(32, 16, 86, 5, (x, y, i, j) => pick(WOOD, 0.96 - (i / 86) * 0.22 - j * 0.06, x, y, 0.3));
      rect(35, 21, 80, 4, (x, y, i, j) => pick(WOOD, 0.84 - (i / 80) * 0.24 - j * 0.08, x, y, 0.3));
      rect(38, 25, 75, 3, (x, y, i, j) => pick(WOOD, 0.62 - j * 0.14 - (i / 75) * 0.18, x, y, 0.3));
      // Right depth crown wrap
      rect(115, 14, 14, 5, (x, y, i) => pick(WOOD, 0.56 - i * 0.03, x, y, 0.3));
      rect(114, 19, 12, 4, (x, y, i) => pick(WOOD, 0.44 - i * 0.03, x, y, 0.3));

      // Tiny antique brass door hinges (left rail) & knob handle (right rail)
      for (const hy of [38, 96]) {
        rect(45, hy, 3, 7, (x, y, i) => pick(BRASS, 0.72 - i * 0.16, x, y, 0.25));
      }
      rect(101, 69, 4, 8, (x, y, i, j) => pick(BRASS, 0.75 - i * 0.15 - j * 0.05, x, y, 0.25));
      px(102, 70, WHT);
    }, (x, y) => y < 22 ? OUT_M : OUT_D, 1);

    baseBuf.set(main);
  }

  buildStaticVitrine();

  function sparkle(x, y, r, col) {
    if (r <= 0) return;
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? col : WHT;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(baseBuf);
    cur = main;

    // Permanent delicate upper-left glass corner sheen line
    for (let k = 0; k < 10; k++) {
      main[(37 - k) * N + (48 + k)] = SHEEN_1;
    }

    // Sweeping diagonal white glass gloss streaks sliding across pane (x:46..104, y:28..113)!
    const sweep = f < 40 ? 10 + (f / 39) * 145 : 999;
    for (let y = 28; y <= 113; y++) {
      for (let x = 46; x <= 104; x++) {
        const diag = (x - 46) + (y - 28) * 0.85;
        const d = diag - sweep;
        if (d >= 0 && d < 6.5) {
          if (d > 1.2 && d < 4.5 || bayer(x, y) < 0.72) main[y * N + x] = SHEEN_2;
        } else if (d >= -4.8 && d < 0 && bayer(x, y) < 0.55) {
          main[y * N + x] = SHEEN_1;
        } else if (d >= 11 && d < 14.2 && bayer(x, y) < 0.65) {
          main[y * N + x] = SHEEN_1;
        }
      }
    }

    // Crisp glints popping on glass, ruby gem, and gold trophy rim as sheen passes
    if (f >= 10 && f <= 18) sparkle(57, 36, [0, 2, 4, 5, 4, 2, 1, 0, 0][f - 10], GLASS_EDGE[2]);
    if (f >= 20 && f <= 28) sparkle(79, 68, [0, 2, 4, 5, 4, 3, 1, 0, 0][f - 20], RUBY[4]);
    if (f >= 30 && f <= 37) sparkle(85, 101, [0, 2, 3, 4, 3, 2, 0, 0][f - 30], WOOD[6]);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_curio_vitrine_hi;
},
function(){
const camel_double_hump_hi = (() => {
  // ふっくら並んだラクダのこぶ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) +
           hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  function fbm(x, y) {
    return noise(x, y) * 0.58 + noise(x * 2.2 + 4.1, y * 2.2 - 1.9) * 0.28 + noise(x * 4.5 - 3.0, y * 4.5 + 2.7) * 0.14;
  }
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_D = rgb("#3b2113");
  const OUT_M = rgb("#613920");
  const OUT_L = rgb("#8a5733");
  const FUR = R("#542d16", "#734222", "#945a2f", "#b3733e", "#cc8f52", "#e0ac6a", "#f0c784", "#fae0ab", "#fff2cf");
  const WOOL = R("#4d2914", "#6b3c1f", "#8a522b", "#a86b3a", "#c4884f", "#dba365", "#edc080");
  const BELLY = R("#a37c52", "#c7a373", "#e3c596", "#f5e0ba");
  const DUST_L = rgb("#edd39c");
  const DUST_H = rgb("#fff0c9");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edgeFn, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - thick); y <= Math.min(N - 6, by1 + thick); y++) {
      for (let x = Math.max(5, bx0 - thick); x <= Math.min(N - 6, bx1 + thick); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edgeFn(x, y);
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute smooth fur texture maps once for fast per-frame rendering
  const clumpTab = new Float32Array(N * N);
  const strandTab = new Float32Array(N * N);
  const fineTab = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      clumpTab[i] = (fbm(x * 0.10, y * 0.14) - 0.5) * 0.24;
      strandTab[i] = (noise(x * 0.42, y * 0.15 + Math.sin(x * 0.24) * 0.6) - 0.5) * 0.18;
      fineTab[i] = (hash2(x, y) - 0.5) * 0.08;
    }
  }

  function furShade(x, y, lit, ramp = FUR, grainDir = 0.24) {
    const ix = clamp(Math.round(x), 0, N - 1);
    const iy = clamp(Math.round(y), 0, N - 1);
    const k = iy * N + ix;
    const v = lit + clumpTab[k] + strandTab[k] + fineTab[k];
    return pick(ramp, v, ix, iy, 0.5);
  }

  function drawWoolLock(cx, cy, rx, ry, sway, bias) {
    for (let y = Math.ceil(cy - ry - 2); y <= Math.floor(cy + ry + 2); y++) {
      for (let x = Math.ceil(cx - rx - 3); x <= Math.floor(cx + rx + 3); x++) {
        const vNorm = (y - cy) / ry;
        const off = sway * clamp(1 - (vNorm + 1) * 0.4, 0, 1);
        const u = (x - cx - off) / rx;
        const scallop = Math.sin(Math.atan2(vNorm, u) * 5) * 0.11;
        const d = u * u + vNorm * vNorm;
        if (d > 1 + scallop) continue;
        const lit = 0.54 - 0.36 * u - 0.46 * vNorm + bias + 0.18 * Math.sqrt(Math.max(0, 1 - d));
        px(x, y, furShade(x, y, lit, WOOL, 0.36));
      }
    }
  }

  function drawSideWisp(bx, by, len, sway, dir) {
    for (let k = 0; k <= len; k++) {
      const t = k / len;
      const fx = bx + sway * t * t + dir * t * 1.8;
      const fy = by + k;
      const w = Math.max(1, Math.round((1 - t * 0.68) * 3.8));
      for (let i = 0; i < w; i++) {
        const lit = 0.62 - t * 0.32 - (i / Math.max(1, w)) * 0.22 + (dir < 0 ? 0.08 : -0.06);
        px(fx + i * dir, fy, pick(FUR, lit, fx + i * dir, fy, 0.35));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.fill(0);

    // Out-of-phase walking camel bounce!
    const bobA = Math.sin(a * 2) * 3.8;
    const bobB = Math.sin(a * 2 - 1.15) * 4.0;
    const swayA = Math.sin(a * 2 - 0.4) * 3.8;
    const swayB = Math.sin(a * 2 - 1.55) * 4.2;
    const baseBob = Math.round((bobA + bobB) * 0.35);

    const h1x = 58 + Math.round(swayA * 0.45), h1y = 69 + Math.round(bobA);
    const h2x = 109 + Math.round(swayB * 0.45), h2y = 77 + Math.round(bobB);

    part(() => {
      const h1y14 = h1y + 14, h2y12 = h2y + 12;
      const top106 = 106 + baseBob, bot114 = 114 + baseBob, mid78 = 78 + baseBob;
      const valley104 = 104 + baseBob;
      // Precompute flank arch envelope per x column to avoid sqrt per pixel
      const xStart = 16, xEnd = 148;
      const archTop = new Int16Array(N);
      const archBot = new Int16Array(N);
      for (let x = xStart; x <= xEnd; x++) {
        const nx = (x - 82) / 64.5;
        if (Math.abs(nx) <= 1.0) {
          const arch = Math.sqrt(Math.max(0, 1 - nx * nx));
          archTop[x] = (top106 - arch * 27) | 0;
          archBot[x] = (bot114 + arch * 14.5) | 0;
        } else {
          archTop[x] = 999; archBot[x] = -1;
        }
      }
      const invRx1 = 1 / 30.5, invRy1 = 1 / 33.5;
      const invRx2 = 1 / 26.5, invRy2 = 1 / 27.5;
      // Sweeping plump double-hump body rendered with fast direct writes
      const yMin = Math.max(20, Math.min(h1y - 20, h2y - 16));
      const yMax = Math.min(N - 8, bot114 + 16);
      if (yMin < by0) by0 = yMin;
      if (yMax > by1) by1 = yMax;
      if (xStart < bx0) bx0 = xStart;
      if (xEnd > bx1) bx1 = xEnd;
      const rampLen = FUR.length;
      const bellyLen = BELLY.length;
      for (let y = yMin; y <= yMax; y++) {
        const v1 = (y - h1y14) * invRy1, v12 = v1 * v1;
        const v2 = (y - h2y12) * invRy2, v22 = v2 * v2;
        const bodyV = (y - mid78) * 0.0196;
        const row = y * N;
        const byRow = (y & 3) * 4;
        const valleyY = y < valley104;
        for (let x = xStart; x <= xEnd; x++) {
          const u1 = (x - h1x) * invRx1, d1 = u1 * u1 + v12;
          const u2 = (x - h2x) * invRx2, d2 = u2 * u2 + v22;
          const btTop = archTop[x], btBot = archBot[x];
          const inBody = (y >= btTop && y <= btBot);
          if (d1 > 1.0 && d2 > 1.0 && !inBody) continue;

          const idx = row + x;
          let lit = 0.56 - bodyV * 0.42;
          if (d1 < 1.0) {
            const z1 = Math.sqrt(1 - d1);
            const dot1 = -0.38 * u1 - 0.50 * v1 + 0.68 * z1;
            const l1 = dot1 > 0 ? 0.22 + 0.72 * dot1 : 0.22;
            if (l1 > lit) lit = l1;
            if (d1 > 0.72 && u1 < -0.25 && v1 < -0.1) lit += 0.14;
          }
          if (d2 < 1.0) {
            const z2 = Math.sqrt(1 - d2);
            const dot2 = -0.36 * u2 - 0.48 * v2 + 0.65 * z2;
            const l2 = (dot2 > 0 ? 0.18 + 0.68 * dot2 : 0.18) * 0.94;
            if (l2 > lit) lit = l2;
            if (d2 > 0.72 && u2 < -0.2 && v2 < -0.1) lit += 0.11;
          }
          if (valleyY) {
            const vx = x - 86;
            const v2d = vx * vx;
            if (v2d < 225) lit -= (1 - v2d / 225) * 0.34;
          }
          const dth = ((BAYER[byRow + (x & 3)] + 0.5) * 0.0625 - 0.5) * 0.5;
          const tex = clumpTab[idx] + strandTab[idx] + fineTab[idx];
          if (inBody && y >= btBot - 12 && x >= 26 && x <= 138) {
            const bt = (y - (btBot - 12)) * 0.0833;
            const blend = bt * bt * (3 - 2 * bt);
            if ((BAYER[byRow + (x & 3)] + 0.5) * 0.0625 < blend * 1.15 - 0.08 + clumpTab[idx] * 1.6) {
              const bLit = 0.72 - bt * 0.42 - (x > 108 ? 0.14 : 0) + (x < 42 ? 0.06 : 0) + tex;
              const bi = Math.floor((bLit < 0 ? 0 : bLit > 0.999 ? 0.999 : bLit) * bellyLen + dth);
              temp[idx] = BELLY[bi < 0 ? 0 : bi >= bellyLen ? bellyLen - 1 : bi];
              continue;
            }
          }
          if (x > 124) lit -= (x - 124) * 0.012;
          const v = lit + tex;
          const fi = Math.floor((v < 0 ? 0 : v > 0.999 ? 0.999 : v) * rampLen + dth);
          temp[idx] = FUR[fi < 0 ? 0 : fi >= rampLen ? rampLen - 1 : fi];
        }
      }

      // Soft curved anatomical shadow crease nestled between the two humps
      for (let k = 0; k < 17; k++) {
        const t = k / 16;
        const cx0 = 84 + t * 3.0;
        const y = 84 + baseBob + k;
        px(cx0, y, t < 0.7 ? FUR[1] : FUR[2]);
        px(cx0 + 1, y, FUR[2]);
        if (k < 10) px(cx0 - 1, y, FUR[0]);
      }

      // Lush shaggy blended camel-wool crown tufts hugging both domes
      drawWoolLock(h1x - 8, h1y - 12, 11.2, 6.8, swayA * 0.9, 0.08);
      drawWoolLock(h1x + 7, h1y - 12, 10.6, 6.4, swayA * 1.0, -0.14);
      drawWoolLock(h1x, h1y - 17, 9.2, 5.6, swayA * 1.25, 0.04);
      drawWoolLock(h2x - 6, h2y - 10, 9.6, 6.0, swayB * 0.9, 0.06);
      drawWoolLock(h2x + 6, h2y - 10, 9.2, 5.8, swayB * 1.0, -0.14);
      drawWoolLock(h2x, h2y - 14, 8.0, 4.8, swayB * 1.25, 0.02);

      // Flowing side fur wisps swaying gracefully with walking gait
      drawSideWisp(33, 94 + Math.round(bobA * 0.5), 14, swayA * 1.1, -1);
      drawSideWisp(46, 82 + Math.round(bobA * 0.8), 13, swayA * 1.2, -1);
      drawSideWisp(68, 86 + Math.round(bobA * 0.8), 12, swayA * 1.1, 1);
      drawSideWisp(97, 94 + Math.round(bobB * 0.7), 12, swayB * 1.1, -1);
      drawSideWisp(114, 91 + Math.round(bobB * 0.8), 14, swayB * 1.2, 1);
      drawSideWisp(128, 100 + Math.round(bobB * 0.6), 12, swayB * 1.0, 1);

      // Fine stray windblown wool curls above crowns
      px(h1x - 10 + Math.round(swayA), h1y - 24, WOOL[5]);
      px(h1x + Math.round(swayA * 1.3), h1y - 27, WOOL[4]);
      px(h1x + 8 + Math.round(swayA), h1y - 24, WOOL[2]);
      px(h2x - 7 + Math.round(swayB), h2y - 21, WOOL[5]);
      px(h2x + Math.round(swayB * 1.3), h2y - 24, WOOL[4]);
    }, (x, y) => y > 110 ? OUT_D : y < 65 ? OUT_L : OUT_M, 1);

    // Subtle floating desert dust flecks below belly
    const d1x = 44 + Math.round((f / 48) * 44);
    if (f % 24 < 17 && d1x < 138) {
      main[134 * N + d1x] = DUST_H; main[134 * N + d1x + 1] = DUST_L;
    }
    const d2x = 114 - Math.round(((f + 24) % 48) / 48 * 38);
    if ((f + 12) % 24 < 15 && d2x > 26) {
      main[137 * N + d2x] = DUST_L; main[137 * N + d2x + 1] = DUST_H;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return camel_double_hump_hi;
}
]);
