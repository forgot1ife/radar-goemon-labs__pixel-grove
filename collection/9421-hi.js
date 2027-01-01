window.pixelBatch("9421-hi",[
function(){
const drink_berry_lassi_hi = (() => {
  // いちごラッシー　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const drops = [];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return function (t, d) {
      let u = t + (d || 0);
      if (u < 0) u = 0;
      if (u > 1) u = 1;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 3) / 3);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) {
    return (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  }

  function makeLayer() {
    return new Uint32Array(N * N);
  }
  function px(buf, x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowDark, thickBottom) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (src[i]) continue;
        const hit = src[i - 1] || src[i + 1] || src[i - N] || src[i + N];
        if (hit) {
          if (shadowDark && dst[i] && !(thickBottom && src[i - N])) {
            dst[i] = mix(dst[i], edgeCol, 0.72);
          } else {
            dst[i] = edgeCol;
          }
        } else if (thickBottom && src[i - N] && !src[i + N]) {
          if (!dst[i]) dst[i] = mix(edgeCol, hex("#231228"), 0.28);
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (src[i]) dst[i] = src[i];
    }
  }
  function drawPoly(buf, pts, fn) {
    let minY = N, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const x0 = pts[j][0], y0 = pts[j][1], x1 = pts[i][0], y1 = pts[i][1];
        if ((y0 <= y + 0.5 && y1 > y + 0.5) || (y1 <= y + 0.5 && y0 > y + 0.5)) {
          xs.push(x0 + ((y + 0.5 - y0) * (x1 - x0)) / (y1 - y0));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k] - 0.5), xb = Math.floor(xs[k + 1] - 0.5);
        for (let x = xa; x <= xb; x++) {
          const c = fn(x, y);
          if (c) px(buf, x, y, c);
        }
      }
    }
  }

  const rMilk = ramp(["#b9b4d4", "#ddd9eb", "#f4eff5", "#fff9f8", "#ffffff"]);
  const rPink = ramp(["#9c1b4a", "#cf2f5e", "#ee597c", "#ff91aa", "#ffc4d4"]);
  const rBerry = ramp(["#470b2b", "#7c1138", "#b51e42", "#dd364e", "#f75e6c", "#ff9fa6"]);
  const rGlass = ramp(["#3f4c70", "#667aa3", "#98b1d6", "#cee2f5", "#f2fbff"]);
  const rStrawW = ramp(["#c8b5cb", "#eadde9", "#fff7fa", "#ffffff"]);
  const rStrawP = ramp(["#9c224a", "#d63b64", "#f56c8a", "#ffa8bd"]);
  const rMint = ramp(["#154836", "#236c45", "#3ea056", "#74cb68", "#bce894"]);
  const rStrawb = ramp(["#5a0c2a", "#9e1432", "#d8293e", "#f54c54", "#ff8e80"]);
  const rSeed = hex("#ffe082");
  const rDarkRim = hex("#2f203b");
  const rMintEdge = hex("#113327");
  const rBerryEdge = hex("#451028");
  const rStrawEdge = hex("#5f1938");
  const white = hex("#ffffff");
  const creamHi = hex("#fff5f7");

  const cx = 80;
  function halfW(y) {
    const t = Math.max(0, Math.min(1, (y - 44) / 100));
    return 37.5 - Math.pow(t, 0.9) * 11.5;
  }

  // Straw back segment going into the glass
  const strawL = makeLayer();
  const sdx = 0.255, sdy = -0.967;
  const snx = 0.967, sny = 0.255;
  const sx0 = 93, sy0 = 62;
  for (let y = 11; y <= 62; y++) {
    for (let x = 86; x <= 122; x++) {
      const rx = x - sx0, ry = y - sy0;
      const along = rx * sdx + ry * sdy;
      const across = rx * snx + ry * sny;
      if (along < 0 || along > 48 || Math.abs(across) > 4.6) continue;
      const u = (across + 4.6) / 9.2;
      const cyl = 0.22 + 0.78 * Math.sin(u * Math.PI);
      const stripe = ((along + across * 1.15) % 10 + 10) % 10;
      let t = cyl * 0.9 - (u > 0.72 ? 0.22 : 0) + bayer(x, y);
      if (Math.abs(across + 1.4) < 0.85) t += 0.28;
      if (along > 46.2) {
        const bore = Math.hypot(across * 1.0, (along - 46.5) * 1.6);
        px(strawL, x, y, bore < 2.8 ? hex("#6f324a") : mix(rStrawW(0.9), white, 0.4));
      } else {
        px(strawL, x, y, stripe < 4.5 ? rStrawP(t) : rStrawW(t));
      }
    }
  }
  // Cut elliptical opening on straw top
  for (let y = 12; y <= 20; y++) {
    for (let x = 98; x <= 112; x++) {
      const rx = x - sx0, ry = y - sy0;
      const along = rx * sdx + ry * sdy;
      const across = rx * snx + ry * sny;
      if (along >= 45.2 && along <= 48.2 && Math.abs(across) <= 4.3) {
        const inner = Math.hypot(across / 2.6, (along - 46.6) / 1.1);
        px(strawL, x, y, inner < 1 ? hex("#5b253c") : hex("#ffedf4"));
      }
    }
  }

  // Left back mint leaf
  function buildMintLeaf(buf, ox, oy, ang, len, wid, bend) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 8; y < 90; y++) {
      for (let x = 22; x < 102; x++) {
        const dx = x - ox, dy = y - oy;
        const u = dx * ca + dy * sa;
        const v0 = -dx * sa + dy * ca;
        if (u < 0 || u > len) continue;
        const f = u / len;
        const v = v0 - bend * f * f;
        const serrate = 1 + 0.14 * Math.sin(f * Math.PI * 10) * Math.sin(f * Math.PI);
        const w = wid * Math.pow(Math.sin(f * Math.PI), 0.72) * serrate;
        if (Math.abs(v) > w) continue;
        const edgeDist = 1 - Math.abs(v) / (w || 1);
        const veinCenter = Math.abs(v) < 0.75;
        const sideVein = Math.abs(((f * 6.5 - Math.abs(v) * 0.16) % 1 + 1) % 1 - 0.5) < 0.1 && Math.abs(v) > 1.2;
        let t = 0.38 + 0.44 * (1 - f * 0.35) + (v < 0 ? 0.2 : -0.18) + (edgeDist < 0.25 ? -0.12 : 0.08);
        if (veinCenter) t -= 0.22;
        else if (sideVein) t -= 0.14;
        else if (v < 0 && edgeDist > 0.35) t += 0.12 * noise(x * 0.3, y * 0.3);
        px(buf, x, y, rMint(t, bayer(x, y) * 0.8));
      }
    }
  }

  const mintBack = makeLayer();
  buildMintLeaf(mintBack, 61, 47, -2.18, 30, 9.5, 4.5);
  buildMintLeaf(mintBack, 62, 47, -1.52, 26, 8.2, -3.5);

  // Back glass rim ellipse
  const glassBack = makeLayer();
  for (let y = 34; y <= 54; y++) {
    for (let x = 38; x <= 122; x++) {
      const dx = (x - cx) / 38, dy = (y - 44.5) / 8.8;
      const d = dx * dx + dy * dy;
      if (d <= 1.0 && d >= 0.72) {
        const light = 0.55 - dx * 0.35 + (dy < 0 ? 0.2 : -0.2);
        px(glassBack, x, y, rGlass(light));
      } else if (d < 0.72) {
        px(glassBack, x, y, mix(hex("#d8e6f5"), hex("#eef5fc"), 0.5 - dy * 0.4));
      }
    }
  }

  // Main glass body + layered liquid base (we also re-shade shimmer inside render)
  const glassBody = makeLayer();
  const liqMask = new Uint8Array(N * N);
  const liqType = new Float32Array(N * N); // 0 = white, 1 = deep berry
  const liqU = new Float32Array(N * N);

  for (let y = 44; y <= 145; y++) {
    const hw = halfW(y);
    const inBottom = y >= 129;
    const isFoot = y >= 133;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1) continue;
      // Round bottom corners softly
      if (y > 136) {
        const cr = (y - 136) / 9;
        const limit = 1 - cr * cr * 0.22;
        if (Math.abs(u) > limit) continue;
      }
      // Curved bottom lip
      const botCurve = 142.5 + (1 - u * u) * 2.5;
      if (y > botCurve) continue;

      const idx = y * N + x;
      const glassWall = Math.abs(u) > 0.89 || (y > 128 && y <= botCurve);
      if (isFoot || (inBottom && y > 130)) {
        // Thick crystal glass base catching berry tint
        const depth = (y - 129) / 16;
        const cyl = 0.28 + 0.72 * Math.sqrt(Math.max(0, 1 - u * u));
        const glintBand = Math.abs(u + 0.54) < 0.13 ? 0.42 : Math.abs(u - 0.62) < 0.08 ? 0.24 : 0;
        let col = rGlass(0.24 + cyl * 0.45 - depth * 0.28 + glintBand, bayer(x, y));
        if (y < 136 && Math.abs(u) < 0.84) col = mix(col, rBerry(0.55 - depth * 0.3), 0.52);
        else if (y >= 136 && y < 141 && Math.abs(u) < 0.72) col = mix(col, rPink(0.45), 0.26);
        if (Math.abs(u + 0.76) < 0.06 && y < 141) col = white;
        px(glassBody, x, y, col);
        continue;
      }

      // Inside meniscus curve near top
      const topDy = (y - 46) / 6.2;
      const topRimDist = u * u + topDy * topDy;
      if (y < 48 && topRimDist > 1.0 && Math.abs(u) <= 1.0) continue;

      if (glassWall) {
        let t = 0.36 + (1 - Math.abs(u)) * 0.35 + (u < 0 ? 0.24 : -0.14);
        if (Math.abs(u + 0.94) < 0.03) t = 0.96;
        if (Math.abs(u - 0.94) < 0.035) t = 0.55;
        px(glassBody, x, y, rGlass(t, bayer(x, y) * 0.5));
        continue;
      }

      // Liquid pixel! Mark for shimmer animation + paint initial state
      const yNorm = (y - 48) / 81; // 0 top .. 1 bottom
      const n1 = noise(x * 0.075 + 1.3, y * 0.095 - 0.7);
      const n2 = noise(x * 0.16 - 2.4, y * 0.12 + 3.1);
      const swirl = Math.sin(u * 4.2 + yNorm * 7.8 + n1 * 3.8) * 0.14
        + Math.sin(u * -2.8 + yNorm * 11.2 + n2 * 2.5) * 0.07;
      const berryBoundary = 0.54 + Math.sin(u * 2.4 - 0.6) * 0.08 + (n1 - 0.5) * 0.22;
      let berryAmt = Math.max(0, Math.min(1, (yNorm - berryBoundary + swirl + 0.14) / 0.28));
      // Swirled blush streaks ascending into white lassi
      const streak = noise(x * 0.09 + yNorm * 1.6, y * 0.045);
      if (yNorm > 0.22 && yNorm < 0.68 && streak > 0.63) {
        berryAmt = Math.max(berryAmt, (streak - 0.63) * 1.6 * (yNorm - 0.15));
      }
      // Subtle berry marbling ribbon on right & left walls
      const wallRibbon = Math.sin(yNorm * 13 + u * 2.2) * 0.5 + 0.5;
      if (yNorm > 0.3 && Math.abs(u) > 0.62 && wallRibbon > 0.72) {
        berryAmt = Math.max(berryAmt, 0.48);
      }

      liqMask[idx] = 1;
      liqType[idx] = berryAmt;
      liqU[idx] = u;
      px(glassBody, x, y, shadeLiquid(x, y, u, yNorm, berryAmt));
    }
  }

  function shadeLiquid(x, y, u, yNorm, berryAmt) {
    const cyl = Math.sqrt(Math.max(0, 1 - u * u));
    const lit = 0.32 + cyl * 0.48 + (u < -0.1 ? 0.18 : -0.15) - yNorm * 0.12;
    const d = bayer(x, y);
    let col;
    if (berryAmt < 0.26) {
      col = rMilk(lit + 0.12, d);
      if (berryAmt > 0.09) col = mix(col, rPink(0.68 + lit * 0.2), (berryAmt - 0.09) * 3.0);
    } else if (berryAmt < 0.62) {
      const k = (berryAmt - 0.26) / 0.36;
      col = mix(rPink(lit + 0.05, d), rBerry(lit + 0.08, d), k);
    } else {
      col = rBerry(lit - 0.06 - (berryAmt - 0.62) * 0.22, d);
    }
    // Tiny strawberry seeds inside deep berry lower layer
    if (berryAmt > 0.72 && hash(x, y) > 0.992 && yNorm > 0.56) col = hex("#ffcb8a");
    // Frothy cream top edge near meniscus
    if (y < 54 && Math.abs(u) < 0.9) {
      const froth = noise(x * 0.35, y * 0.45);
      if (y < 50 + froth * 3) col = mix(col, white, 0.75);
    }
    return col;
  }

  // Frothy lassi top oval
  const topFoam = makeLayer();
  for (let y = 39; y <= 55; y++) {
    for (let x = 44; x <= 116; x++) {
      const dx = (x - cx) / 34.5, dy = (y - 46.2) / 6.2;
      const d = dx * dx + dy * dy;
      if (d > 1) continue;
      const n = noise(x * 0.22, y * 0.3);
      const pinkSwirl = Math.sin(dx * 5.2 + dy * 4.5 + n * 2.8) > 0.52 && d < 0.72;
      const edgeRing = d > 0.84;
      let col = pinkSwirl ? rPink(0.68 + (dy < 0 ? 0.14 : -0.06)) : rMilk(0.72 + (1 - d) * 0.26 - dy * 0.14, bayer(x, y) * 0.7);
      if (edgeRing) col = mix(col, rGlass(0.86), 0.35);
      if (hash(x, y) > 0.96 && d < 0.85) col = white;
      px(topFoam, x, y, col);
    }
  }

  // Front glass rim lip
  const rimFront = makeLayer();
  for (let y = 42; y <= 56; y++) {
    for (let x = 40; x <= 120; x++) {
      const dx = (x - cx) / 37.8, dy = (y - 45.2) / 7.8;
      const d = dx * dx + dy * dy;
      if (dy >= -0.08 && d >= 0.78 && d <= 1.04) {
        const spec = Math.abs(dx + 0.55) < 0.18 || Math.abs(dx) < 0.1;
        px(rimFront, x, y, spec ? white : rGlass(0.78 - dx * 0.2));
      }
    }
  }

  // Front mint leaf curling over rim
  const mintFront = makeLayer();
  buildMintLeaf(mintFront, 64, 49, -2.55, 29, 9.5, -5.0);

  // Garnish: detailed strawberry perched on right rim
  const berryLayer = makeLayer();
  const bx = 113, by = 40;
  for (let y = 24; y <= 58; y++) {
    for (let x = 96; x <= 130; x++) {
      const ux = (x - bx) * 0.9 + (y - by) * 0.44;
      const uy = -(x - bx) * 0.44 + (y - by) * 0.9;
      const v = uy / 13.5; // -1 tip .. +1 top
      if (v < -1.08 || v > 1.04) continue;
      const taper = 1 - Math.pow(Math.max(0, (0.25 - v) / 1.33), 1.45) * 0.78;
      const w = 12.2 * Math.sqrt(Math.max(0, 1 - v * v * 0.9)) * taper;
      if (Math.abs(ux) > w) continue;
      const u = ux / (w || 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.42));
      let lit = 0.28 + 0.62 * z - 0.24 * u - 0.16 * v;
      if (u < -0.25 && v > -0.2 && v < 0.65) lit += 0.18;
      let col = rStrawb(lit, bayer(x, y));
      // Subtle dimpled golden achenes arranged in staggered rows
      const sr = (v + 1) * 5.2;
      const rowI = Math.floor(sr);
      const sc = (ux / 4.2) + (rowI & 1) * 0.5;
      const fd = Math.hypot((sc - Math.round(sc)) * 1.15, (sr - Math.floor(sr) - 0.5) * 1.0);
      if (fd < 0.23 && v > -0.92 && v < 0.72 && Math.abs(u) < 0.88) {
        col = fd < 0.11 ? rSeed : hex("#8a152a");
      }
      // Glossy wet highlight oval
      if (Math.hypot((ux + 4.4) / 2.2, (uy - 2.2) / 3.8) < 1) col = mix(col, creamHi, 0.85);
      px(berryLayer, x, y, col);
    }
  }
  // Strawberry leafy calyx crown
  const calyxPts = [
    [118, 28], [108, 29], [102, 32], [109, 34], [106, 40],
    [114, 36], [116, 43], [120, 36], [126, 38], [122, 32], [127, 29]
  ];
  drawPoly(berryLayer, calyxPts, (x, y) => {
    const lit = 0.45 + (120 - x) * 0.018 + (35 - y) * 0.025;
    return rMint(lit, bayer(x, y) * 0.6);
  });

  // Static glass vertical highlights
  const highlights = [];
  for (let y = 51; y <= 130; y++) {
    const hw = halfW(y);
    const lx1 = Math.round(cx - hw * 0.72);
    const lx2 = Math.round(cx - hw * 0.56);
    const rx1 = Math.round(cx + hw * 0.72);
    highlights.push([lx1, y, 2, white]);
    if (y < 120 && (y < 86 || y > 96)) highlights.push([lx2, y, 1, hex("#e3f2ff")]);
    if (y > 56 && y < 124 && y % 2 === 0) highlights.push([rx1, y, 1, hex("#ffdbe6")]);
  }

  // Condensation droplets positions
  const dropDefs = [
    [49, 64, 2.2, 0], [52, 85, 1.8, 12], [46, 102, 2.5, 24], [61, 74, 1.6, 30],
    [98, 67, 2.0, 6], [104, 92, 2.4, 18], [94, 114, 1.8, 36], [70, 108, 1.7, 42],
    [84, 79, 1.5, 15], [63, 122, 2.1, 28], [109, 77, 1.6, 8]
  ];
  for (let i = 0; i < dropDefs.length; i++) drops.push(dropDefs[i]);

  // Compose static layers into base
  stamp(base, strawL, rStrawEdge, false, false);
  stamp(base, glassBack, rDarkRim, false, false);
  stamp(base, mintBack, rMintEdge, true, false);
  stamp(base, glassBody, rDarkRim, false, true);
  stamp(base, topFoam, hex("#a889a8"), false, false);
  stamp(base, rimFront, rDarkRim, false, false);
  stamp(base, mintFront, rMintEdge, true, false);
  stamp(base, berryLayer, rBerryEdge, true, false);

  function drawSparkle(x, y, sz, col) {
    if (sz <= 0) return;
    const xi = Math.round(x), yi = Math.round(y);
    px(out, xi, yi, white);
    for (let k = 1; k <= sz; k++) {
      const c = k === sz ? col : white;
      px(out, xi - k, yi, c);
      px(out, xi + k, yi, c);
      px(out, xi, yi - k, c);
      px(out, xi, yi + k, c);
    }
    if (sz >= 2) {
      px(out, xi - 1, yi - 1, col);
      px(out, xi + 1, yi - 1, col);
      px(out, xi - 1, yi + 1, col);
      px(out, xi + 1, yi + 1, col);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.set(base);

    // Subtle shimmering wave sweeping across layered berry-yogurt drink
    const wavePos = Math.sin(ph) * 0.25;
    for (let y = 52; y < 129; y++) {
      const yNorm = (y - 48) / 81;
      const row = y * N;
      const sweep = Math.sin(yNorm * 10 - ph * 2) * 0.5 + 0.5;
      const shimmerY = Math.abs(yNorm - (0.52 + wavePos)) < 0.06;
      for (let x = 44; x < 116; x++) {
        const idx = row + x;
        if (!liqMask[idx]) continue;
        const bAmt = liqType[idx];
        const u = liqU[idx];
        // Slight luminous pulsing along the pink marble layer boundary
        if ((bAmt > 0.2 && bAmt < 0.72) && (shimmerY || (sweep > 0.88 && Math.abs(u + Math.sin(ph) * 0.4) < 0.22))) {
          const boost = shimmerY ? 0.28 : 0.18;
          out[idx] = mix(out[idx], white, boost * (1 - Math.abs(u) * 0.5));
        }
      }
    }

    // Crisp curving glass highlights (behind condensation)
    for (let i = 0; i < highlights.length; i++) {
      const h = highlights[i];
      const swayX = Math.round(Math.sin(ph) * (h[1] < 90 ? 0.6 : 0.0));
      for (let w = 0; w < h[2]; w++) {
        const xi = h[0] + w + swayX, yi = h[1];
        if (xi > 42 && xi < 118 && out[yi * N + xi]) {
          out[yi * N + xi] = mix(out[yi * N + xi], h[3], w === 0 ? 0.82 : 0.48);
        }
      }
    }

    // Animated diagonal glaze sweeping over strawberry & glass
    const sweepX = 48 + ((f * 2.2) % 72);
    for (let y = 58; y < 126; y++) {
      const xs = Math.round(sweepX - (y - 90) * 0.28);
      if (xs > 48 && xs < 112 && liqMask[y * N + xs]) {
        out[y * N + xs] = mix(out[y * N + xs], white, 0.35);
      }
    }

    // Condensation droplets with soft shadow + crisp white highlight dot
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      const cycle = ((f + d[3]) % P) / P;
      const slide = i % 4 === 0 ? Math.round(Math.pow(cycle, 1.5) * 6) : 0;
      const dx = d[0], dy = d[1] + slide, r = d[2];
      for (let oy = -Math.ceil(r) - 1; oy <= Math.ceil(r) + 1; oy++) {
        for (let ox = -Math.ceil(r) - 1; ox <= Math.ceil(r) + 1; ox++) {
          const dist = Math.hypot(ox / r, oy / (r * 1.18));
          const pxX = dx + ox, pxY = dy + oy;
          if (pxX < 40 || pxX > 122 || pxY < 50 || pxY > 136) continue;
          const cur = out[pxY * N + pxX];
          if (!cur) continue;
          if (dist <= 1.0) {
            let c = mix(cur, hex("#d8f3ff"), 0.42);
            if (oy > r * 0.4) c = mix(c, white, 0.55);
            if (ox < -r * 0.15 && oy < -r * 0.15) c = white;
            out[pxY * N + pxX] = c;
          } else if (dist <= 1.38 && oy > 0) {
            out[pxY * N + pxX] = mix(cur, hex("#2f203b"), 0.35);
          }
        }
      }
    }

    // Sparkling accents around glass and berry
    const sp = [
      [0, 38, 66, hex("#ffd6e7")],
      [12, 126, 56, hex("#ffe4f0")],
      [22, 60, 86, hex("#fff6cc")],
      [34, 114, 102, hex("#d8f6ff")]
    ];
    for (let i = 0; i < sp.length; i++) {
      const s = sp[i];
      const t = (f - s[0] + P) % P;
      if (t < 10) drawSparkle(s[1], s[2], [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][t], s[3]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_berry_lassi_hi;
},
function(){
const drink_spinach_smoothie_hi = (() => {
  // ほうれん草スムージー　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 3) / 3);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  const makeLayer = () => new Uint32Array(N * N);
  function px(buf, x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBottom) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.72) : edgeCol;
        } else if (thickBottom && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = mix(edgeCol, hex("#0f241c"), 0.35);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }

  const rGreen = ramp(["#0b2c24", "#154b35", "#247440", "#42a44c", "#74cb5b", "#b2e884"]);
  const rGlass = ramp(["#294542", "#4e7874", "#86b4ad", "#c5e4df", "#f0fffd"]);
  const rIce = ramp(["#5a9a98", "#8bd0cc", "#c4f0ea", "#e8fffc", "#ffffff"]);
  const rStrawG = ramp(["#154c33", "#2b8048", "#54b85e", "#9ce688"]);
  const rStrawW = ramp(["#b7c9be", "#ddece3", "#f6fcf7", "#ffffff"]);
  const rKiwiSkin = ramp(["#472a1c", "#6f442a", "#99653c", "#be8958"]);
  const rKiwiFlesh = ramp(["#1e5a2c", "#3e943c", "#72c64c", "#a9e368", "#d7f59c"]);
  const rKiwiCore = ramp(["#c8d89a", "#e4f0c2", "#f6fce0"]);
  const white = hex("#ffffff");
  const edgeDark = hex("#18302b");

  const cx = 82;
  const halfW = (y) => 35 - Math.max(0, (y - 48) / 96) * 5.2;

  // Green striped straw tilted right
  const strawL = makeLayer();
  const sdx = 0.31, sdy = -0.95;
  const snx = 0.95, sny = 0.31;
  const sx0 = 96, sy0 = 60;
  for (let y = 12; y <= 62; y++) {
    for (let x = 90; x <= 128; x++) {
      const rx = x - sx0, ry = y - sy0;
      const along = rx * sdx + ry * sdy;
      const across = rx * snx + ry * sny;
      if (along < 0 || along > 46 || Math.abs(across) > 4.6) continue;
      const u = (across + 4.6) / 9.2;
      const cyl = 0.22 + 0.78 * Math.sin(u * Math.PI);
      const stripe = ((along + across * 1.1) % 10 + 10) % 10;
      let t = cyl * 0.9 - (u > 0.7 ? 0.2 : 0) + bayer(x, y);
      if (Math.abs(across + 1.5) < 0.85) t += 0.28;
      if (along > 44.2) {
        const bore = Math.hypot(across / 2.7, (along - 45.1) / 1.1);
        px(strawL, x, y, bore < 1 ? hex("#1c4a32") : hex("#effcf2"));
      } else {
        px(strawL, x, y, stripe < 4.8 ? rStrawG(t) : rStrawW(t));
      }
    }
  }

  // Back glass rim
  const glassBack = makeLayer();
  for (let y = 40; y <= 58; y++) {
    for (let x = 44; x <= 120; x++) {
      const dx = (x - cx) / 35, dy = (y - 49) / 7.8;
      const d = dx * dx + dy * dy;
      if (d <= 1.0 && d >= 0.74) px(glassBack, x, y, rGlass(0.55 - dx * 0.35 + (dy < 0 ? 0.2 : -0.15)));
      else if (d < 0.74) px(glassBack, x, y, hex("#c8e3dc"));
    }
  }

  // Thick green glass + rich textured spinach smoothie
  const body = makeLayer();
  const liqMask = new Uint8Array(N * N);
  for (let y = 49; y <= 145; y++) {
    const hw = halfW(y);
    const inFoot = y >= 131;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1) continue;
      if (y > 136) {
        const cr = (y - 136) / 9;
        if (Math.abs(u) > 1 - cr * cr * 0.2) continue;
      }
      const bot = 142.2 + (1 - u * u) * 2.4;
      if (y > bot) continue;
      if (y < 52 && u * u + ((y - 50) / 6.5) ** 2 > 1.0) continue;

      if (inFoot) {
        const depth = (y - 131) / 14;
        const cyl = 0.28 + 0.72 * Math.sqrt(Math.max(0, 1 - u * u));
        const hi = Math.abs(u + 0.56) < 0.14 ? 0.42 : Math.abs(u - 0.62) < 0.08 ? 0.2 : 0;
        let col = rGlass(0.26 + cyl * 0.42 - depth * 0.24 + hi, bayer(x, y));
        if (y < 137 && Math.abs(u) < 0.85) col = mix(col, rGreen(0.45 - depth * 0.2), 0.55);
        if (Math.abs(u + 0.78) < 0.05 && y < 141) col = white;
        px(body, x, y, col);
        continue;
      }

      if (Math.abs(u) > 0.89) {
        let t = 0.34 + (1 - Math.abs(u)) * 0.4 + (u < 0 ? 0.26 : -0.16);
        if (Math.abs(u + 0.94) < 0.03) t = 0.98;
        px(body, x, y, rGlass(t, bayer(x, y) * 0.4));
        continue;
      }

      const idx = y * N + x;
      liqMask[idx] = 1;
      const yn = (y - 51) / 80;
      const cyl = Math.sqrt(Math.max(0, 1 - u * u));
      const n1 = noise(x * 0.14, y * 0.14);
      const n2 = noise(x * 0.36 + 7, y * 0.36 - 3);
      const swirl = Math.sin(u * 3.8 + yn * 8 + n1 * 3.2) * 0.12;
      let t = 0.3 + cyl * 0.42 + (u < -0.15 ? 0.14 : -0.1) - yn * 0.22 + swirl;
      // Fibrous dark spinach flecks + bright kiwi/apple highlights
      if (n2 > 0.78 && hash(x, y) > 0.45) t -= 0.24;
      else if (n2 < 0.2 && hash(x + 9, y) > 0.55) t += 0.24;
      if (hash(x, y) > 0.982) t -= 0.34;
      px(body, x, y, rGreen(t, bayer(x, y)));
    }
  }

  // Smooth domed frothy surface ellipse
  const topFoam = makeLayer();
  for (let y = 44; y <= 60; y++) {
    for (let x = 48; x <= 116; x++) {
      const dx = (x - cx) / 31.2, dy = (y - 51.2) / 6.0;
      const d = dx * dx + dy * dy;
      if (d > 1) continue;
      const n = noise(x * 0.28, y * 0.34);
      let t = 0.62 + (1 - d) * 0.26 - dy * 0.15 + (n - 0.5) * 0.22;
      if (hash(x, y) > 0.94 && d < 0.8) t += 0.22;
      px(topFoam, x, y, rGreen(t, bayer(x, y) * 0.6));
    }
  }

  // Front glass rim lip
  const rimFront = makeLayer();
  for (let y = 48; y <= 60; y++) {
    for (let x = 45; x <= 119; x++) {
      const dx = (x - cx) / 35, dy = (y - 49.5) / 7.2;
      const d = dx * dx + dy * dy;
      if (dy >= -0.06 && d >= 0.78 && d <= 1.03) {
        px(rimFront, x, y, Math.abs(dx + 0.5) < 0.18 ? white : rGlass(0.75 - dx * 0.2));
      }
    }
  }

  // Detailed kiwi slice perched on left rim
  const kiwi = makeLayer();
  const kx = 48, ky = 48, kr = 19.5;
  for (let y = 26; y <= 70; y++) {
    for (let x = 26; x <= 70; x++) {
      const dx = x - kx, dy = (y - ky) * 1.05;
      const dist = Math.hypot(dx, dy);
      if (dist > kr + 0.5) continue;
      const ang = Math.atan2(dy, dx);
      const rough = (noise(ang * 5 + 3, 2) - 0.5) * 1.1;
      const rn = dist / (kr + rough * 0.4);
      if (rn > 1.0) continue;
      if (rn > 0.87) {
        const fuzz = noise(x * 0.9, y * 0.9);
        px(kiwi, x, y, rKiwiSkin(0.45 + (dx < 0 ? 0.25 : -0.2) + (fuzz - 0.5) * 0.4));
      } else if (rn < 0.29 + Math.sin(ang * 13) * 0.04) {
        px(kiwi, x, y, rKiwiCore(0.78 - rn * 0.8 + (dy < 0 ? 0.15 : -0.1)));
      } else {
        const ray = Math.abs(Math.sin(ang * 11.5)) ** 2.4;
        const seedRing = rn > 0.34 && rn < 0.54;
        const sAng = ((ang / (Math.PI * 2) * 14) % 1 + 1) % 1 - 0.5;
        const sRad = rn - 0.44;
        const isSeed = seedRing && Math.hypot(sAng * 1.45, sRad * 7.8) < 0.34;
        if (isSeed) {
          px(kiwi, x, y, sRad < -0.02 ? hex("#182214") : hex("#2f3c22"));
        } else {
          let t = 0.58 - rn * 0.36 + (1 - ray) * 0.28 + (dx < -4 && dy < -4 ? 0.12 : 0);
          if (hash(x, y) > 0.94 && rn > 0.5) t += 0.16;
          px(kiwi, x, y, rKiwiFlesh(t, bayer(x, y) * 0.7));
        }
      }
    }
  }
  // Tiny glossy sheen dots on kiwi
  px(kiwi, 42, 41, white); px(kiwi, 43, 41, white); px(kiwi, 42, 42, hex("#e8ffd6"));

  stamp(base, strawL, hex("#163d28"), false, false);
  stamp(base, glassBack, edgeDark, false, false);
  stamp(base, body, edgeDark, false, true);
  stamp(base, topFoam, hex("#1d4d32"), false, false);
  stamp(base, rimFront, edgeDark, false, false);
  stamp(base, kiwi, hex("#3a2216"), true, false);

  // Build beveled ice cube helper (drawn dynamically per frame as they bob!)
  function drawIceCube(cxI, cyI, sz, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pad = Math.ceil(sz * 1.35);
    for (let oy = -pad; oy <= pad; oy++) {
      for (let ox = -pad; ox <= pad; ox++) {
        const lx = ox * ca + oy * sa;
        const ly = -ox * sa + oy * ca;
        const rx = Math.abs(lx) - (sz - 3);
        const ry = Math.abs(ly) - (sz - 3);
        const d = Math.hypot(Math.max(rx, 0), Math.max(ry, 0)) + Math.min(Math.max(rx, ry), 0) - 3;
        const xi = Math.round(cxI + ox), yi = Math.round(cyI + oy);
        if (d > 1.0 || xi < 52 || xi > 111 || yi < 44 || yi > 88) continue;
        const idx = yi * N + xi;
        if (d > 0) {
          if (out[idx]) out[idx] = mix(out[idx], hex("#1b4d48"), 0.55);
          continue;
        }
        const bevel = Math.min(-d / 4, 1);
        const hiFace = lx + ly < -sz * 0.2;
        let t = 0.42 + bevel * 0.26 + (hiFace ? 0.24 : -0.18);
        if (Math.abs(lx + sz * 0.4) < 1.1 && Math.abs(ly) < sz * 0.7) t = 0.96;
        if (Math.abs(ly + sz * 0.48) < 1.1 && Math.abs(lx) < sz * 0.65) t = 0.98;
        if (d > -1.3) t = hiFace ? 0.94 : 0.25;
        const c = rIce(t, bayer(xi, yi) * 0.6);
        out[idx] = out[idx] && d > -sz * 0.55 ? mix(out[idx], c, 0.74) : c;
      }
    }
  }

  const dropDefs = [
    [56, 76, 2.0, 0], [58, 98, 2.3, 18], [67, 118, 1.8, 30], [74, 88, 1.6, 6],
    [98, 82, 2.1, 14], [104, 108, 2.2, 26], [89, 121, 1.7, 38], [107, 68, 1.6, 44]
  ];

  function drawSparkle(x, y, sz, col) {
    if (sz <= 0) return;
    const xi = Math.round(x), yi = Math.round(y);
    px(out, xi, yi, white);
    for (let k = 1; k <= sz; k++) {
      const c = k === sz ? col : white;
      px(out, xi - k, yi, c); px(out, xi + k, yi, c);
      px(out, xi, yi - k, c); px(out, xi, yi + k, c);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.set(base);

    // Subtle green smoothie blend pulse
    const bandY = 66 + Math.sin(ph) * 26 + 26;
    for (let y = 55; y < 130; y++) {
      const row = y * N;
      const glow = Math.abs(y - bandY) < 7;
      for (let x = 50; x < 114; x++) {
        const idx = row + x;
        if (!liqMask[idx]) continue;
        if (glow && (x + y) % 2 === 0) out[idx] = mix(out[idx], hex("#b6f092"), 0.16);
      }
    }

    // Bobbing translucent ice cubes near top meniscus
    drawIceCube(75, 59 + Math.round(Math.sin(ph) * 2.0), 8.2, -0.22 + Math.sin(ph) * 0.08);
    drawIceCube(92, 62 + Math.round(Math.sin(ph + 2.1) * 1.8), 7.6, 0.28 + Math.cos(ph) * 0.07);

    // Vertical curved glass sheen over liquid & ice
    for (let y = 56; y <= 130; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.72);
      const rx = Math.round(cx + hw * 0.74);
      if (out[y * N + lx]) out[y * N + lx] = mix(out[y * N + lx], white, 0.78);
      if (out[y * N + lx + 1]) out[y * N + lx + 1] = mix(out[y * N + lx + 1], hex("#d8fff0"), 0.62);
      if (y % 2 === 0 && out[y * N + rx]) out[y * N + rx] = mix(out[y * N + rx], hex("#c5f2e6"), 0.45);
    }

    // Condensation droplets with highlight & sliding drop
    for (let i = 0; i < dropDefs.length; i++) {
      const d = dropDefs[i];
      const slide = i % 3 === 0 ? Math.round((((f + d[3]) % P) / P) ** 1.5 * 6) : 0;
      const dx = d[0], dy = d[1] + slide, r = d[2];
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const dist = Math.hypot(ox / r, oy / (r * 1.18));
          const xi = dx + ox, yi = dy + oy;
          const cur = out[yi * N + xi];
          if (!cur) continue;
          if (dist <= 1) {
            let c = mix(cur, hex("#ccfff2"), 0.45);
            if (oy > r * 0.4) c = mix(c, white, 0.52);
            if (ox < 0 && oy < 0) c = white;
            out[yi * N + xi] = c;
          } else if (dist <= 1.38 && oy > 0) {
            out[yi * N + xi] = mix(cur, hex("#0e2b20"), 0.4);
          }
        }
      }
    }

    // Crisp sparkles
    const sp = [
      [4, 42, 34, hex("#e8ffd6")],
      [18, 118, 66, hex("#d4fff5")],
      [30, 56, 94, hex("#fff8cc")],
      [40, 102, 112, hex("#c8f5d8")]
    ];
    for (let i = 0; i < sp.length; i++) {
      const s = sp[i];
      const t = (f - s[0] + P) % P;
      if (t < 10) drawSparkle(s[1], s[2], [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][t], s[3]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_spinach_smoothie_hi;
},
function(){
const drink_veggie_juice_hi = (() => {
  // 野菜ミックスジュース　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 3) / 3);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  const makeLayer = () => new Uint32Array(N * N);
  function px(buf, x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBottom) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.72) : edgeCol;
        } else if (thickBottom && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = mix(edgeCol, hex("#2c1824"), 0.3);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }

  const rJuice = ramp(["#9c2c10", "#d04b14", "#ee6f18", "#ff9628", "#ffc154", "#ffe494"]);
  const rCarrot = ramp(["#7e240e", "#c43f14", "#ea6118", "#ff8828", "#ffb356"]);
  const rLeaf = ramp(["#15482b", "#267238", "#48a642", "#7cd45b", "#baf088"]);
  const rGlass = ramp(["#3f435c", "#6c7894", "#a0b4cb", "#d4e6f2", "#f6fcff"]);
  const rStrawO = ramp(["#9e3214", "#dc5620", "#f87d34", "#ffb068"]);
  const rStrawW = ramp(["#ccbcb4", "#eedfd6", "#fff6f0", "#ffffff"]);
  const white = hex("#ffffff");
  const edgeGlass = hex("#322036");

  const cx = 82;
  const halfW = (y) => 35 - Math.max(0, (y - 48) / 96) * 7.2;

  // Bent striped orange straw coming out top-right
  const strawL = makeLayer();
  const sdx = 0.28, sdy = -0.96, snx = 0.96, sny = 0.28;
  const sx0 = 93, sy0 = 60;
  for (let y = 14; y <= 60; y++) {
    for (let x = 86; x <= 116; x++) {
      const rx = x - sx0, ry = y - sy0;
      const along = rx * sdx + ry * sdy;
      const across = rx * snx + ry * sny;
      if (along < 0 || along > 38 || Math.abs(across) > 4.4) continue;
      const u = (across + 4.4) / 8.8;
      const cyl = 0.25 + 0.75 * Math.sin(u * Math.PI);
      const stripe = ((along + across * 1.1) % 9.5 + 9.5) % 9.5;
      let t = cyl * 0.9 - (u > 0.72 ? 0.2 : 0) + bayer(x, y);
      if (Math.abs(across + 1.3) < 0.8) t += 0.28;
      px(strawL, x, y, stripe < 4.5 ? rStrawO(t) : rStrawW(t));
    }
  }
  // Horizontal bent tip pointing right
  for (let y = 16; y <= 32; y++) {
    for (let x = 97; x <= 127; x++) {
      const dx = x - 102, dy = y - 24;
      const along = dx * 0.96 + dy * 0.28;
      const across = -dx * 0.28 + dy * 0.96;
      if (along < -3 || along > 24 || Math.abs(across) > 4.4) continue;
      const u = (across + 4.4) / 8.8;
      const cyl = 0.25 + 0.75 * Math.sin(u * Math.PI);
      const stripe = ((along + across * 1.1 + 38) % 9.5 + 9.5) % 9.5;
      let t = cyl * 0.9 + bayer(x, y);
      if (across < -1.0 && across > -2.5) t += 0.26;
      if (along > 22.0) {
        const bore = Math.hypot(across / 2.6, (along - 22.8) / 1.1);
        px(strawL, x, y, bore < 1 ? hex("#6c2a1a") : hex("#fff5ee"));
      } else {
        px(strawL, x, y, stripe < 4.5 ? rStrawO(t) : rStrawW(t));
      }
    }
  }

  // Back glass rim
  const glassBack = makeLayer();
  for (let y = 40; y <= 58; y++) {
    for (let x = 44; x <= 120; x++) {
      const dx = (x - cx) / 35, dy = (y - 49) / 7.5;
      const d = dx * dx + dy * dy;
      if (d <= 1.0 && d >= 0.74) px(glassBack, x, y, rGlass(0.55 - dx * 0.35 + (dy < 0 ? 0.2 : -0.15)));
      else if (d < 0.74) px(glassBack, x, y, hex("#fce7cf"));
    }
  }

  // Glass + vibrant orange vegetable juice
  const body = makeLayer();
  const liqMask = new Uint8Array(N * N);
  for (let y = 49; y <= 145; y++) {
    const hw = halfW(y);
    const inFoot = y >= 131;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1) continue;
      if (y > 136) {
        const cr = (y - 136) / 9;
        if (Math.abs(u) > 1 - cr * cr * 0.22) continue;
      }
      const bot = 142.2 + (1 - u * u) * 2.4;
      if (y > bot) continue;
      if (y < 52 && u * u + ((y - 50) / 6.2) ** 2 > 1.0) continue;

      if (inFoot) {
        const depth = (y - 131) / 14;
        const cyl = 0.28 + 0.72 * Math.sqrt(Math.max(0, 1 - u * u));
        const hi = Math.abs(u + 0.56) < 0.13 ? 0.42 : Math.abs(u - 0.62) < 0.08 ? 0.22 : 0;
        let col = rGlass(0.26 + cyl * 0.42 - depth * 0.22 + hi, bayer(x, y));
        if (y < 137 && Math.abs(u) < 0.84) col = mix(col, rJuice(0.55 - depth * 0.2), 0.56);
        if (Math.abs(u + 0.76) < 0.05 && y < 141) col = white;
        px(body, x, y, col);
        continue;
      }

      if (Math.abs(u) > 0.89) {
        let t = 0.36 + (1 - Math.abs(u)) * 0.38 + (u < 0 ? 0.24 : -0.14);
        if (Math.abs(u + 0.94) < 0.03) t = 0.96;
        px(body, x, y, rGlass(t, bayer(x, y) * 0.4));
        continue;
      }

      const idx = y * N + x;
      liqMask[idx] = 1;
      const yn = (y - 51) / 80;
      const cyl = Math.sqrt(Math.max(0, 1 - u * u));
      const n1 = noise(x * 0.14, y * 0.14);
      const n2 = noise(x * 0.32 + 5, y * 0.28 - 4);
      let t = 0.34 + cyl * 0.4 + (u < -0.12 ? 0.16 : -0.1) - yn * 0.24 + (n1 - 0.5) * 0.14;
      // Rich veggie pulp specks
      if (n2 > 0.74 && hash(x, y) > 0.5) t += 0.2;
      else if (n2 < 0.22 && hash(x + 3, y) > 0.6) t -= 0.18;
      if (hash(x, y) > 0.985) t = 0.94;
      px(body, x, y, rJuice(t, bayer(x, y)));
    }
  }

  // Juice top surface
  const topSurface = makeLayer();
  for (let y = 44; y <= 60; y++) {
    for (let x = 48; x <= 116; x++) {
      const dx = (x - cx) / 31.2, dy = (y - 50.8) / 5.8;
      const d = dx * dx + dy * dy;
      if (d > 1) continue;
      const n = noise(x * 0.25, y * 0.3);
      let t = 0.72 + (1 - d) * 0.22 - dy * 0.14 + (n - 0.5) * 0.14;
      if (d > 0.85) t += 0.12;
      px(topSurface, x, y, rJuice(t, bayer(x, y) * 0.5));
    }
  }

  // Front glass rim
  const rimFront = makeLayer();
  for (let y = 48; y <= 60; y++) {
    for (let x = 45; x <= 119; x++) {
      const dx = (x - cx) / 35, dy = (y - 49.4) / 7.2;
      const d = dx * dx + dy * dy;
      if (dy >= -0.06 && d >= 0.78 && d <= 1.03) {
        px(rimFront, x, y, Math.abs(dx + 0.5) < 0.18 ? white : rGlass(0.76 - dx * 0.2));
      }
    }
  }

  // Charming mini carrot perched on left glass rim (with horizontal root ridges!)
  const carrot = makeLayer();
  const cax = 49, cay = 51;
  const cdx = 0.24, cdy = 0.97;
  const cnx = 0.97, cny = -0.24;
  for (let y = 26; y <= 78; y++) {
    for (let x = 28; x <= 68; x++) {
      const rx = x - cax, ry = y - cay;
      const along = rx * cdx + ry * cdy; // -14 top .. +22 tip
      const across = rx * cnx + ry * cny;
      if (along < -15 || along > 22) continue;
      const f = (along + 15) / 37;
      const w = 9.2 * Math.pow(Math.max(0, 1 - Math.pow(f, 1.35)), 0.65) * (f < 0.12 ? 0.65 + f * 3.0 : 1);
      if (Math.abs(across) > w) continue;
      const u = across / (w || 1);
      const cyl = Math.sqrt(Math.max(0, 1 - u * u));
      let t = 0.26 + cyl * 0.58 - u * 0.22 - f * 0.12;
      // Realistic carrot horizontal creases
      const ridge = Math.sin(along * 0.95 + Math.abs(u) * 0.6) > 0.85 && Math.abs(u) < 0.8 && f > 0.15 && f < 0.85;
      if (ridge && hash(Math.floor(along), Math.floor(across / 2)) > 0.45) t -= 0.28;
      if (u < -0.35 && u > -0.62 && f > 0.18 && f < 0.72) t += 0.18;
      px(carrot, x, y, rCarrot(t, bayer(x, y) * 0.6));
    }
  }

  // Static assembly (fronds animate subtly on top of base)
  stamp(base, strawL, hex("#682214"), false, false);
  stamp(base, glassBack, edgeGlass, false, false);
  stamp(base, body, edgeGlass, false, true);
  stamp(base, topSurface, hex("#9c3e12"), false, false);
  stamp(base, rimFront, edgeGlass, false, false);
  stamp(base, carrot, hex("#591c12"), true, false);

  function drawFronds(sway) {
    const tmp = makeLayer();
    const stems = [
      [-1.92 + sway * 0.06, 23, 5.2],
      [-1.52 + sway * 0.08, 25, 6.0],
      [-1.12 + sway * 0.05, 19, 4.8]
    ];
    for (let s = 0; s < stems.length; s++) {
      const ang = stems[s][0], len = stems[s][1], wid = stems[s][2];
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let d = 0; d <= len; d += 0.5) {
        const f = d / len;
        const bx = 46 + ca * d, by = 37 + sa * d;
        const lw = wid * Math.sin(f * Math.PI) * (1 + 0.35 * Math.sin(f * Math.PI * 6));
        for (let v = -lw; v <= lw; v += 0.5) {
          const lx = bx - sa * v, ly = by + ca * v;
          if (Math.abs(v) < 0.75 && f < 0.85) {
            px(tmp, lx, ly, rLeaf(0.45));
          } else if (Math.abs(v) < lw) {
            px(tmp, lx, ly, rLeaf(0.35 + f * 0.42 + (v < 0 ? 0.14 : -0.14)));
          }
        }
      }
    }
    stamp(out, tmp, hex("#11331c"), true, false);
  }

  const dropDefs = [
    [55, 78, 2.0, 4], [61, 102, 2.2, 16], [70, 122, 1.8, 32],
    [95, 74, 1.7, 10], [103, 98, 2.3, 22], [90, 117, 1.8, 38], [67, 88, 1.5, 44]
  ];

  function drawSparkle(x, y, sz, col) {
    if (sz <= 0) return;
    const xi = Math.round(x), yi = Math.round(y);
    px(out, xi, yi, white);
    for (let k = 1; k <= sz; k++) {
      const c = k === sz ? col : white;
      px(out, xi - k, yi, c); px(out, xi + k, yi, c);
      px(out, xi, yi - k, c); px(out, xi, yi + k, c);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.set(base);

    // Subtle sunlit juice sway / warm shimmer wave
    for (let y = 55; y < 130; y++) {
      const yn = (y - 51) / 80;
      const wave = Math.sin(yn * 9 - ph * 2);
      const row = y * N;
      if (wave > 0.72) {
        for (let x = 50; x < 114; x++) {
          const idx = row + x;
          if (!liqMask[idx]) continue;
          const u = (x - cx) / 30;
          if (Math.abs(u + Math.sin(ph) * 0.25) < 0.35) {
            out[idx] = mix(out[idx], hex("#fff2b2"), 0.22);
          }
        }
      }
    }

    // Glass vertical highlight ribbons
    for (let y = 56; y <= 130; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.7);
      const lx2 = Math.round(cx - hw * 0.54);
      const rx = Math.round(cx + hw * 0.74);
      if (out[y * N + lx]) out[y * N + lx] = mix(out[y * N + lx], white, 0.84);
      if (out[y * N + lx + 1]) out[y * N + lx + 1] = mix(out[y * N + lx + 1], hex("#fff7e0"), 0.65);
      if (y > 62 && y < 118 && out[y * N + lx2]) out[y * N + lx2] = mix(out[y * N + lx2], white, 0.45);
      if (y % 2 === 0 && out[y * N + rx]) out[y * N + rx] = mix(out[y * N + rx], hex("#ffe6c8"), 0.48);
    }

    // Gently swaying carrot fronds on top
    drawFronds(Math.sin(ph));

    // Condensation droplets
    for (let i = 0; i < dropDefs.length; i++) {
      const d = dropDefs[i];
      const slide = i % 3 === 0 ? Math.round((((f + d[3]) % P) / P) ** 1.4 * 5) : 0;
      const dx = d[0], dy = d[1] + slide, r = d[2];
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const dist = Math.hypot(ox / r, oy / (r * 1.15));
          const xi = dx + ox, yi = dy + oy;
          const cur = out[yi * N + xi];
          if (!cur) continue;
          if (dist <= 1) {
            let c = mix(cur, hex("#fff5e6"), 0.42);
            if (oy > r * 0.4) c = mix(c, white, 0.52);
            if (ox < 0 && oy < 0) c = white;
            out[yi * N + xi] = c;
          } else if (dist <= 1.38 && oy > 0) {
            out[yi * N + xi] = mix(cur, hex("#4a1b0e"), 0.35);
          }
        }
      }
    }

    const sp = [
      [2, 122, 60, hex("#fff0b0")],
      [14, 52, 92, hex("#ffe3c0")],
      [26, 110, 108, hex("#fff8d6")],
      [38, 70, 68, hex("#ffffff")]
    ];
    for (let i = 0; i < sp.length; i++) {
      const s = sp[i];
      const t = (f - s[0] + P) % P;
      if (t < 10) drawSparkle(s[1], s[2], [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][t], s[3]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_veggie_juice_hi;
},
function(){
const drink_sparkling_water_hi = (() => {
  // 強炭酸水ボトル　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 3) / 3);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  function px(buf, x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }

  const rCap = ramp(["#15427d", "#2466ab", "#4294d8", "#7cc6f5", "#c8ebff"]);
  const rGlass = ramp(["#1c4f82", "#3a7cb3", "#6db4e0", "#a6dcf5", "#dbf4ff", "#ffffff"]);
  const rWater = ramp(["#2c74b0", "#4d9ed4", "#7fc6ed", "#b6e6fc", "#e6f8ff", "#ffffff"]);
  const white = hex("#ffffff");
  const edgeBlue = hex("#183254");
  const cx = 82;

  function bottleHalfW(y) {
    if (y < 15 || y > 147) return 0;
    if (y < 29) return 10.8; // ridged cap
    if (y < 34) return 12.2; // neck collar ring
    if (y < 41) return 10.0; // neck glass
    if (y < 60) {
      // Smooth curved shoulder flare
      const t = (y - 41) / 19;
      return 10.0 + Math.pow(Math.sin(t * Math.PI * 0.5), 0.72) * 14.5;
    }
    if (y < 138) {
      // Subtle molded waist grooves for realistic slim sparkling bottle
      let w = 24.5;
      if (y > 76 && y < 104) {
        const g = Math.sin(((y - 76) / 28) * Math.PI);
        w -= g * 2.2;
      }
      if (y === 68 || y === 72 || y === 116 || y === 120 || y === 124) w -= 0.7;
      return w;
    }
    const t = (y - 138) / 9;
    return 24.5 - t * t * 6.0;
  }

  const body = new Uint32Array(N * N);
  const waterMask = new Uint8Array(N * N);

  for (let y = 15; y <= 147; y++) {
    const hw = bottleHalfW(y);
    if (hw <= 0) continue;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1) continue;
      // Gently rounded cap top & petaloid base curves
      if (y < 18 && Math.abs(u) > 0.85 + (y - 15) * 0.05) continue;
      if (y > 143) {
        const petal = Math.abs(Math.sin(u * Math.PI * 1.5)) * 2.0;
        if (y > 145.5 + petal * 0.8 - u * u * 2.2) continue;
      }

      if (y < 29) {
        // Textured blue screw cap with vertical grip ridges
        const cyl = Math.sqrt(Math.max(0, 1 - u * u));
        const ridge = Math.sin((u * 11) * Math.PI) > 0.35 ? 0.14 : -0.1;
        let t = 0.28 + cyl * 0.56 - u * 0.2 + (y > 25 ? -0.16 : 0) + (y < 18 ? 0.18 : 0) + ridge * 0.7;
        px(body, x, y, rCap(t, bayer(x, y) * 0.6));
      } else if (y < 34) {
        // Tamper-evident collar ring
        const cyl = Math.sqrt(Math.max(0, 1 - u * u));
        let t = 0.22 + cyl * 0.52 - u * 0.16 + (y === 31 ? 0.24 : -0.12);
        px(body, x, y, rCap(t, bayer(x, y) * 0.5));
      } else if (y < 49) {
        // Clear airy glass neck & upper shoulder above waterline
        const cyl = Math.sqrt(Math.max(0, 1 - u * u));
        let t = 0.52 + (1 - cyl) * 0.15 + (u < -0.2 ? 0.3 : -0.18);
        if (Math.abs(u + 0.58) < 0.14) t = 0.96;
        if (Math.abs(u) > 0.85) t = 0.3;
        px(body, x, y, rGlass(t, bayer(x, y) * 0.5));
      } else {
        // Water-filled sparkling body (y >= 49)
        const idx = y * N + x;
        waterMask[idx] = 1;
        const yn = (y - 49) / 96;
        const cyl = Math.sqrt(Math.max(0, 1 - u * u));
        let t = 0.38 + cyl * 0.38 + (u < -0.15 ? 0.2 : -0.16) - yn * 0.22;
        // Molded horizontal reflection grooves
        if (y === 68 || y === 72 || y === 116 || y === 120 || y === 124) t -= 0.2;
        if (y === 69 || y === 73 || y === 117 || y === 121 || y === 125) t += 0.22;
        // Refracted thick crystal petal base
        if (y >= 134) {
          const baseDepth = (y - 134) / 13;
          t = 0.22 + Math.abs(Math.sin(u * Math.PI * 1.8)) * 0.42 - baseDepth * 0.18 + (u < -0.4 ? 0.24 : 0);
        }
        // Dark refracted side edges
        if (Math.abs(u) > 0.86) t = u < 0 ? 0.48 : 0.2;
        else if (Math.abs(u) > 0.78 && u < 0) t += 0.25;
        px(body, x, y, rWater(t, bayer(x, y) * 0.7));
      }
    }
  }

  // Selective outline around bottle
  for (let y = 2; y < N - 2; y++) {
    const row = y * N;
    for (let x = 2; x < N - 2; x++) {
      const i = row + x;
      if (body[i]) continue;
      if (body[i - 1] || body[i + 1] || body[i - N] || body[i + N]) {
        base[i] = y < 34 ? hex("#122a4e") : edgeBlue;
      }
    }
  }
  for (let i = 0; i < N * N; i++) if (body[i]) base[i] = body[i];

  // Crisp rising carbonation bubble seeds
  const bubbles = [];
  for (let i = 0; i < 42; i++) {
    const lane = (hash(i, 3) - 0.5) * 34;
    const speed = 1.0 + Math.floor(hash(i, 7) * 3); // integer cycle multiple per 48f
    const phase = hash(i, 11);
    const radius = i % 9 === 0 ? 2.1 : i % 3 === 0 ? 1.4 : 0.85;
    bubbles.push({ lane, speed, phase, radius, sway: hash(i, 17) * Math.PI * 2 });
  }

  // External water droplets glistening snugly on bottle glass
  const drops = [
    [65, 68, 1.7], [99, 73, 1.8], [66, 102, 1.8], [98, 109, 1.7], [68, 127, 1.6]
  ];

  function drawSparkle(x, y, sz, col) {
    if (sz <= 0) return;
    const xi = Math.round(x), yi = Math.round(y);
    px(out, xi, yi, white);
    for (let k = 1; k <= sz; k++) {
      const c = k === sz ? col : white;
      px(out, xi - k, yi, c); px(out, xi + k, yi, c);
      px(out, xi, yi - k, c); px(out, xi, yi + k, c);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.set(base);

    // Subtle animated meniscus wave line at top of water (y ≈ 49)
    for (let x = 66; x <= 98; x++) {
      const u = (x - cx) / 16;
      const my = Math.round(49.5 + Math.sin(u * 3.8 + ph * 2) * 1.1);
      if (out[my * N + x]) out[my * N + x] = white;
      if (out[(my + 1) * N + x]) out[(my + 1) * N + x] = hex("#c8f0ff");
    }

    // Energetic fizzing bubbles surging upward inside the bottle!
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const prog = ((f / P) * b.speed + b.phase) % 1;
      const by = 138 - prog * 86;
      const hw = bottleHalfW(by) - 3.8;
      if (hw <= 3) continue;
      const bx = cx + Math.max(-hw, Math.min(hw, b.lane * (hw / 19) + Math.sin(prog * 14 + b.sway) * 1.8));
      const xi = Math.round(bx), yi = Math.round(by);
      if (b.radius < 1.1) {
        if (waterMask[yi * N + xi]) out[yi * N + xi] = white;
      } else if (b.radius < 1.7) {
        if (waterMask[yi * N + xi]) out[yi * N + xi] = white;
        if (waterMask[(yi + 1) * N + xi]) out[(yi + 1) * N + xi] = hex("#c8efff");
        if (waterMask[yi * N + xi + 1]) out[yi * N + xi + 1] = hex("#6cbbe8");
      } else {
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const d = Math.hypot(ox, oy);
            if (d > 2.2) continue;
            const idx = (yi + oy) * N + (xi + ox);
            if (!waterMask[idx]) continue;
            if (ox <= -1 && oy <= -1) out[idx] = white;
            else if (d > 1.45) out[idx] = hex("#2f82c2");
            else out[idx] = hex("#dcf6ff");
          }
        }
      }
    }

    // Crisp glossy specular PET reflection ribbons over water
    for (let y = 42; y <= 140; y++) {
      const hw = bottleHalfW(y);
      const lx1 = Math.round(cx - hw * 0.62);
      const lx2 = Math.round(cx - hw * 0.42);
      const rx1 = Math.round(cx + hw * 0.68);
      if (out[y * N + lx1]) out[y * N + lx1] = mix(out[y * N + lx1], white, 0.88);
      if (out[y * N + lx1 + 1]) out[y * N + lx1 + 1] = mix(out[y * N + lx1 + 1], white, 0.72);
      if (y > 60 && y < 126 && (y < 90 || y > 98) && out[y * N + lx2]) {
        out[y * N + lx2] = mix(out[y * N + lx2], hex("#ebfaff"), 0.55);
      }
      if (y > 58 && y < 130 && out[y * N + rx1]) {
        out[y * N + rx1] = mix(out[y * N + rx1], hex("#d2f0ff"), 0.5);
      }
    }

    // Animated diagonal sheen sweeping down bottle
    const syMid = 46 + ((f * 2.2) % 98);
    for (let k = -3; k <= 3; k++) {
      const yy = Math.round(syMid + k);
      if (yy < 50 || yy > 136) continue;
      for (let x = 62; x <= 102; x++) {
        if (Math.abs((x - cx) * 0.35 + k) < 1.2 && waterMask[yy * N + x]) {
          out[yy * N + x] = mix(out[yy * N + x], white, 0.32);
        }
      }
    }

    // External droplets
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      const dx = d[0], dy = d[1], r = d[2];
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const dist = Math.hypot(ox / r, oy / (r * 1.15));
          const xi = dx + ox, yi = dy + oy;
          if (dist <= 1) out[yi * N + xi] = ox < 0 && oy < 0 ? white : hex("#a4dcf8");
          else if (dist <= 1.4 && oy > 0 && !out[yi * N + xi]) out[yi * N + xi] = hex("#366ea6");
        }
      }
    }

    // Subtle crisp floating mist sparkles around sparkling bottle
    const sp = [
      [0, 50, 58, hex("#bfeaff")],
      [12, 114, 48, hex("#e6faff")],
      [24, 112, 92, hex("#b8e6ff")],
      [36, 48, 116, hex("#ffffff")]
    ];
    for (let i = 0; i < sp.length; i++) {
      const s = sp[i];
      const t = (f - s[0] + P) % P;
      if (t < 10) drawSparkle(s[1], s[2], [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][t], s[3]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_sparkling_water_hi;
},
function(){
const drink_apple_cider_hi = (() => {
  // アップルサイダー　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 3) / 3);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  const makeLayer = () => new Uint32Array(N * N);
  function px(buf, x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBottom) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.7) : edgeCol;
        } else if (thickBottom && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = mix(edgeCol, hex("#261522"), 0.35);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }

  const rCider = ramp(["#5a1d0d", "#923912", "#c86214", "#ea8f1c", "#ffbe3e", "#ffe686"]);
  const rGlass = ramp(["#3f3548", "#6d6980", "#9ea6bd", "#d2dce8", "#f7fcff"]);
  const rIce = ramp(["#9c6424", "#d69a3c", "#f7cf70", "#ffedb0", "#ffffff"]);
  const rApplePeel = ramp(["#580c1c", "#981a28", "#d42e32", "#f2584c"]);
  const rAppleFlesh = ramp(["#c8b07c", "#eadca8", "#fcf4d4", "#fffff0"]);
  const white = hex("#ffffff");
  const edgeGlass = hex("#2e1c26");
  const cx = 82;
  const halfW = (y) => 38 - Math.max(0, (y - 48) / 96) * 7.2;

  // Back fanned crimson-rimmed apple slices peeking boldly above rim
  const apples = makeLayer();
  function drawAppleSlice(ox, oy, rad, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = oy - rad - 3; y <= oy + rad + 3; y++) {
      for (let x = ox - rad - 3; x <= ox + rad + 3; x++) {
        const dx = x - ox, dy = y - oy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (ly > 5.0) continue;
        const d = Math.hypot(lx / rad, ly / (rad * 0.94));
        if (d > 1.0) continue;
        if (d > 0.84) {
          const lit = 0.48 - lx / rad * 0.3 + (ly < 0 ? 0.22 : -0.1);
          px(apples, x, y, rApplePeel(lit, bayer(x, y) * 0.5));
        } else {
          let t = 0.72 + (1 - d) * 0.22 - lx / rad * 0.08;
          if (d > 0.74) t -= 0.14;
          const pip = Math.hypot(Math.abs(lx) - 4.0, ly + 6.2);
          if (pip < 1.8) px(apples, x, y, hex("#4a2416"));
          else px(apples, x, y, rAppleFlesh(t, bayer(x, y) * 0.6));
        }
      }
    }
  }
  drawAppleSlice(66, 44, 24, -0.48);
  drawAppleSlice(98, 43, 25, 0.38);

  // Back glass rim
  const glassBack = makeLayer();
  for (let y = 41; y <= 58; y++) {
    for (let x = 42; x <= 122; x++) {
      const dx = (x - cx) / 38, dy = (y - 49.5) / 7.8;
      const d = dx * dx + dy * dy;
      if (d <= 1.0 && d >= 0.74) px(glassBack, x, y, rGlass(0.55 - dx * 0.32 + (dy < 0 ? 0.18 : -0.15)));
      else if (d < 0.74) px(glassBack, x, y, hex("#fce7b8"));
    }
  }

  // Heavy tumbler body + glowing amber sparkling apple cider (with curved inner floor!)
  const body = makeLayer();
  const liqMask = new Uint8Array(N * N);
  for (let y = 49; y <= 146; y++) {
    const hw = halfW(y);
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1) continue;
      if (y > 136) {
        const cr = (y - 136) / 10;
        if (Math.abs(u) > 1 - cr * cr * 0.22) continue;
      }
      const bot = 143.0 + (1 - u * u) * 2.6;
      if (y > bot) continue;
      if (y < 53 && u * u + ((y - 51) / 6.2) ** 2 > 1.0) continue;

      const innerFloorY = 128.5 + (1 - u * u) * 5.0;
      const inFoot = y >= innerFloorY;
      if (inFoot) {
        const depth = (y - innerFloorY) / 14;
        const cyl = 0.28 + 0.72 * Math.sqrt(Math.max(0, 1 - u * u));
        const hi = Math.abs(u + 0.56) < 0.13 ? 0.44 : Math.abs(u - 0.62) < 0.08 ? 0.22 : 0;
        let col = rGlass(0.24 + cyl * 0.42 - depth * 0.2 + hi, bayer(x, y));
        if (y < innerFloorY + 6.5 && Math.abs(u) < 0.86) col = mix(col, rCider(0.56 - depth * 0.24), 0.65);
        if (Math.abs(u + 0.76) < 0.05 && y < 141) col = white;
        px(body, x, y, col);
        continue;
      }

      if (Math.abs(u) > 0.89) {
        let t = 0.36 + (1 - Math.abs(u)) * 0.4 + (u < 0 ? 0.24 : -0.14);
        if (Math.abs(u + 0.94) < 0.03) t = 0.96;
        px(body, x, y, rGlass(t, bayer(x, y) * 0.4));
        continue;
      }

      const idx = y * N + x;
      liqMask[idx] = 1;
      const yn = (y - 50) / 80;
      const cyl = Math.sqrt(Math.max(0, 1 - u * u));
      let t = 0.32 + cyl * 0.46 + (u < -0.15 ? 0.16 : -0.12) - yn * 0.24;
      if (y < 59) t += (59 - y) * 0.025; // bright honey glow near surface
      const n = noise(x * 0.12, y * 0.12);
      t += (n - 0.5) * 0.08;
      px(body, x, y, rCider(t, bayer(x, y)));
    }
  }

  // Sparkling amber meniscus foam surface
  const topFoam = makeLayer();
  for (let y = 44; y <= 60; y++) {
    for (let x = 46; x <= 118; x++) {
      const dx = (x - cx) / 34, dy = (y - 51.5) / 5.8;
      const d = dx * dx + dy * dy;
      if (d > 1) continue;
      const n = noise(x * 0.36, y * 0.42);
      const isFroth = d > 0.72 || n > 0.62;
      px(topFoam, x, y, isFroth ? (n > 0.78 ? white : hex("#fff0b8")) : rCider(0.76 - dy * 0.12));
    }
  }

  // Front glass rim lip
  const rimFront = makeLayer();
  for (let y = 48; y <= 60; y++) {
    for (let x = 42; x <= 122; x++) {
      const dx = (x - cx) / 38, dy = (y - 50) / 7.2;
      const d = dx * dx + dy * dy;
      if (dy >= -0.06 && d >= 0.78 && d <= 1.03) {
        px(rimFront, x, y, Math.abs(dx + 0.48) < 0.18 ? white : rGlass(0.76 - dx * 0.2));
      }
    }
  }

  stamp(base, apples, hex("#4c121b"), false, false);
  stamp(base, glassBack, edgeGlass, false, false);
  stamp(base, body, edgeGlass, false, true);
  stamp(base, topFoam, hex("#a8621c"), false, false);
  stamp(base, rimFront, edgeGlass, false, false);

  function drawIceCube(cxI, cyI, sz, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pad = Math.ceil(sz * 1.4);
    for (let oy = -pad; oy <= pad; oy++) {
      for (let ox = -pad; ox <= pad; ox++) {
        const lx = ox * ca + oy * sa;
        const ly = -ox * sa + oy * ca;
        const rx = Math.abs(lx) - (sz - 3);
        const ry = Math.abs(ly) - (sz - 3);
        const d = Math.hypot(Math.max(rx, 0), Math.max(ry, 0)) + Math.min(Math.max(rx, ry), 0) - 3;
        const xi = Math.round(cxI + ox), yi = Math.round(cyI + oy);
        if (d > 1 || xi < 50 || xi > 114 || yi < 44 || yi > 96) continue;
        const idx = yi * N + xi;
        if (!liqMask[idx] && yi > 56) continue;
        if (d > 0) {
          if (out[idx]) out[idx] = mix(out[idx], hex("#6e3610"), 0.52);
          continue;
        }
        const hi = lx + ly < -sz * 0.22;
        let t = 0.4 + Math.min(-d / 4, 1) * 0.24 + (hi ? 0.28 : -0.18);
        if (Math.abs(lx + sz * 0.44) < 1.1 && Math.abs(ly) < sz * 0.72) t = 0.96;
        if (Math.abs(ly + sz * 0.46) < 1.1 && Math.abs(lx) < sz * 0.65) t = 0.98;
        const c = rIce(t, bayer(xi, yi) * 0.6);
        out[idx] = out[idx] ? mix(out[idx], c, 0.72) : c;
      }
    }
  }

  // Lively golden-white carbonation bubbles
  const bubbles = [];
  for (let i = 0; i < 48; i++) {
    bubbles.push({
      lane: (hash(i, 5) - 0.5) * 48,
      speed: 1 + Math.floor(hash(i, 9) * 2),
      phase: hash(i, 13),
      r: i % 8 === 0 ? 2.1 : i % 3 === 0 ? 1.4 : 0.85,
      sway: hash(i, 21) * Math.PI * 2
    });
  }

  const dropDefs = [
    [53, 82, 2.0], [108, 86, 2.1], [62, 114, 1.8], [100, 116, 1.9], [78, 96, 1.5]
  ];

  function drawSparkle(x, y, sz, col) {
    if (sz <= 0) return;
    const xi = Math.round(x), yi = Math.round(y);
    px(out, xi, yi, white);
    for (let k = 1; k <= sz; k++) {
      const c = k === sz ? col : white;
      px(out, xi - k, yi, c); px(out, xi + k, yi, c);
      px(out, xi, yi - k, c); px(out, xi, yi + k, c);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.set(base);

    // Floating refracting amber ice cubes
    drawIceCube(71, 66 + Math.round(Math.sin(ph) * 2.0), 8.6, -0.2 + Math.sin(ph) * 0.08);
    drawIceCube(95, 76 + Math.round(Math.sin(ph + 2.2) * 2.2), 8.2, 0.34 + Math.cos(ph) * 0.07);

    // Energetic sparkling cider bubbles rushing up & popping at top meniscus!
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const prog = ((f / P) * b.speed + b.phase) % 1;
      const by = 128 - prog * 76;
      const hw = halfW(by) - 4.8;
      const bx = cx + Math.max(-hw, Math.min(hw, b.lane * (hw / 25) + Math.sin(prog * 12 + b.sway) * 1.9));
      const xi = Math.round(bx), yi = Math.round(by);
      if (prog > 0.93) {
        // Tiny popping fizz speck right above the meniscus!
        const popY = Math.round(48 - (prog - 0.93) * 45);
        px(out, xi, popY, white);
        if (i % 3 === 0) { px(out, xi - 1, popY + 1, hex("#fff2b0")); px(out, xi + 1, popY + 1, hex("#fff2b0")); }
        continue;
      }
      if (b.r < 1.1) {
        if (liqMask[yi * N + xi]) out[yi * N + xi] = hex("#fff6cc");
      } else if (b.r < 1.7) {
        if (liqMask[yi * N + xi]) out[yi * N + xi] = white;
        if (liqMask[(yi + 1) * N + xi]) out[(yi + 1) * N + xi] = hex("#ffe082");
      } else {
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const d = Math.hypot(ox, oy);
            if (d > 2.1) continue;
            const idx = (yi + oy) * N + (xi + ox);
            if (!liqMask[idx]) continue;
            if (ox <= -1 && oy <= -1) out[idx] = white;
            else if (d > 1.35) out[idx] = hex("#b05612");
            else out[idx] = hex("#ffeca8");
          }
        }
      }
    }

    // Crisp curving glass highlights
    for (let y = 55; y <= 130; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.72);
      const rx = Math.round(cx + hw * 0.74);
      if (out[y * N + lx]) out[y * N + lx] = mix(out[y * N + lx], white, 0.85);
      if (out[y * N + lx + 1]) out[y * N + lx + 1] = mix(out[y * N + lx + 1], hex("#fff6db"), 0.6);
      if (y % 2 === 0 && out[y * N + rx]) out[y * N + rx] = mix(out[y * N + rx], hex("#ffe0aa"), 0.45);
    }

    // External glistening droplets
    for (let i = 0; i < dropDefs.length; i++) {
      const d = dropDefs[i];
      const dx = d[0], dy = d[1], r = d[2];
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const dist = Math.hypot(ox / r, oy / (r * 1.15));
          const cur = out[(dy + oy) * N + (dx + ox)];
          if (!cur) continue;
          if (dist <= 1) out[(dy + oy) * N + (dx + ox)] = ox < 0 && oy < 0 ? white : mix(cur, hex("#fff5d8"), 0.45);
          else if (dist <= 1.38 && oy > 0) out[(dy + oy) * N + (dx + ox)] = mix(cur, hex("#52220d"), 0.35);
        }
      }
    }

    const sp = [
      [0, 120, 56, hex("#ffe488")],
      [16, 46, 86, hex("#fff4c8")],
      [32, 114, 108, hex("#ffdc7a")]
    ];
    for (let i = 0; i < sp.length; i++) {
      const s = sp[i];
      const t = (f - s[0] + P) % P;
      if (t < 10) drawSparkle(s[1], s[2], [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][t], s[3]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_apple_cider_hi;
},
function(){
const ani_beagle_dog_hi = (() => {
  // ビーグル犬　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const tailLayer = new Uint32Array(N * N);
  const earLayer = new Uint32Array(N * N);
  const headLayer = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  const furTex = (x, y) => (noise(x * 0.42 + y * 0.18, y * 0.65) - 0.5) * 0.22 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;

  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.72) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = mix(edgeCol, hex("#1a0e18"), 0.35);
        } else if (shadowOver && dst[i] && (src[i - N * 2 - 1] || src[i - N * 2])) {
          dst[i] = mix(dst[i], edgeCol, 0.28);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.42 + 0.56 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.72 * nz) + (ny > 0.5 && d > 0.65 ? 0.08 : 0);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.36 + 0.62 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
        const c = colFn(x, y, lit, s, nx, ny);
        if (c) px(buf, x, y, c);
      }
    }
  }

  const rTan = ramp(["#5a2614", "#8a411d", "#ba652c", "#e08d42", "#f5b66c", "#ffe0a8"]);
  const rBlack = ramp(["#151420", "#242235", "#38354e", "#524f6e", "#767294"]);
  const rWhite = ramp(["#9b9bb5", "#c8c5d9", "#e8e3ea", "#f9f3ee", "#fffdf9"]);
  const rCollar = ramp(["#5a1226", "#981e30", "#cf323c", "#f25f58"]);
  const rBrass = ramp(["#6e4312", "#b87a1c", "#e8b43c", "#fff098"]);
  const rNose = ramp(["#14111c", "#2b2738", "#4d4862", "#8e8aa6"]);
  const rTongue = ramp(["#8a2a42", "#d44b66", "#ff849a"]);
  const edge = hex("#2a1926");
  const white = hex("#fffdf9");

  // Back hind leg (behind torso, cool shadow)
  work.fill(0);
  cap(work, 84, 118, 92, 134, 11, 8, (x, y, l) => rTan(l * 0.62, furTex(x, y) * 0.6));
  ell(work, 83, 137, 9, 5.5, 0.1, (x, y, l) => rWhite(l * 0.78, bayer(x, y)));
  stamp(bodyBuf, work, edge, false, false);

  // Back far foreleg
  work.fill(0);
  cap(work, 56, 98, 53, 135, 7.5, 5.8, (x, y, l, s) => s < 0.25 ? rTan(l * 0.7) : rWhite(l * 0.78, furTex(x, y) * 0.5));
  ell(work, 48, 137, 7.8, 5.0, 0, (x, y, l) => rWhite(l * 0.82, bayer(x, y)));
  stamp(bodyBuf, work, edge, false, false);

  // Plump seated torso with crisp beagle tricolor markings (chest white, back black saddle, lower haunch tan!)
  work.fill(0);
  ell(work, 82, 102, 26, 26, -0.32, (x, y, l, u, v) => {
    const f = furTex(x, y) + bayer(x, y) * 0.8;
    // White chest & front ruff
    if (x < 71 + Math.sin(y * 0.18) * 3.5 && y > 74) return rWhite(l + 0.08, f);
    // Iconic jet-black beagle saddle covering upper back & mid flank
    if (y < 110 + Math.sin((x - 75) * 0.12) * 8 && x > 69 + (y - 78) * 0.15) return rBlack(l - 0.06, f);
    return rTan(l, f);
  });
  // Seated haunch / rounded rear hip
  ell(work, 95, 118, 22, 19, 0.15, (x, y, l) => {
    const f = furTex(x, y) + bayer(x, y) * 0.8;
    const saddleEdge = y < 109 + (x - 85) * 0.22 + noise(x * 0.16, y * 0.16) * 5;
    return saddleEdge ? rBlack(l - 0.05, f) : rTan(l, f);
  });
  // Soft chest white ruff tufts
  ell(work, 60, 88, 12, 15, 0.18, (x, y, l) => rWhite(l + 0.12, furTex(x, y) * 0.9));
  stamp(bodyBuf, work, edge, true, true);

  // Front near foreleg (white stocking + tan shoulder)
  work.fill(0);
  cap(work, 66, 94, 63, 136, 9.2, 6.8, (x, y, l, s) => {
    const f = furTex(x, y) * 0.7 + bayer(x, y) * 0.6;
    if (s < 0.34 + noise(x * 0.3, y * 0.2) * 0.1) return rTan(l + 0.04, f);
    return rWhite(l + 0.08, f);
  });
  // Paws with delicate toe lines
  ell(work, 58, 138, 8.8, 5.2, 0.05, (x, y, l) => {
    if (y > 136 && (Math.abs(x - 53) < 0.7 || Math.abs(x - 57) < 0.7)) return hex("#76687f");
    return rWhite(l + 0.1, bayer(x, y));
  });
  stamp(bodyBuf, work, edge, true, true);

  // Near hind thigh & white paw
  work.fill(0);
  ell(work, 98, 125, 16, 13, -0.15, (x, y, l) => rTan(l + 0.05, furTex(x, y) * 0.8));
  ell(work, 87, 138, 9.2, 5.2, 0.04, (x, y, l) => {
    if (y > 136 && (Math.abs(x - 82) < 0.7 || Math.abs(x - 86) < 0.7)) return hex("#76687f");
    return rWhite(l + 0.08, bayer(x, y));
  });
  stamp(bodyBuf, work, edge, true, true);

  // Red leather collar wrapping neck + gleaming brass ID tag
  work.fill(0);
  cap(work, 51, 74, 77, 81, 4.6, 4.4, (x, y, l) => rCollar(l + 0.06, bayer(x, y) * 0.5));
  ell(work, 54, 83, 4.4, 4.6, 0, (x, y, l) => rBrass(l + 0.15, bayer(x, y) * 0.4));
  px(work, 53, 81, white);
  stamp(bodyBuf, work, hex("#3c101b"), true, false);

  // Pre-build expressive beagle head on headLayer (subtle bobbing/sniffing in frame loop!)
  work.fill(0);
  // Cranium dome (warm tan with crisp white forehead blaze!)
  ell(work, 60, 52, 20, 19, -0.12, (x, y, l) => {
    const f = furTex(x, y) + bayer(x, y) * 0.8;
    const blaze = Math.abs(x - (49 + (y - 52) * 0.12)) < (y < 52 ? 3.5 : 5.8);
    if (blaze && y > 38) return rWhite(l + 0.14, f);
    if (y < 46 && x > 58 && noise(x * 0.25, y * 0.25) > 0.72) return rTan(l - 0.18, f);
    return rTan(l + 0.06, f);
  });
  // Soft rounded cheek
  ell(work, 56, 62, 13, 10, 0.2, (x, y, l) => {
    return x < 54 + noise(x * 0.3, y * 0.3) * 3 ? rWhite(l + 0.12, bayer(x, y) * 0.6) : rTan(l + 0.04, furTex(x, y) * 0.7);
  });
  // Long squared beagle muzzle (white!) + lower chin
  cap(work, 46, 56, 31, 61, 10.5, 7.6, (x, y, l, s) => {
    if (s < 0.2 && y < 56) return rTan(l + 0.06, bayer(x, y) * 0.5);
    return rWhite(l + 0.12, bayer(x, y) * 0.6);
  });
  // Smiling dark lip curve + happy tiny pink tongue tucked cleanly inside!
  for (let x = 29; x <= 48; x++) {
    const my = Math.round(64.5 + Math.sin((x - 32) * 0.22) * 2.0);
    px(work, x, my, edge);
    px(work, x, my + 1, hex("#4c2832"));
  }
  ell(work, 36, 66, 3.0, 2.8, -0.25, (x, y, l) => rTongue(l + 0.12));
  // Glossy nose (slightly raised damp leather highlight)
  ell(work, 27, 57, 4.8, 3.8, -0.1, (x, y, l) => rNose(l + (x < 26 && y < 56 ? 0.3 : -0.1)));
  px(work, 25, 55, white);
  px(work, 26, 55, hex("#c8c6da"));
  stamp(headLayer, work, edge, true, false);

  // Separate velvety drooping long hound ear (sways subtly with head!)
  work.fill(0);
  cap(work, 67, 41, 79, 73, 9.2, 11.4, (x, y, l, s, nx) => {
    const f = furTex(x, y) * 0.8 + bayer(x, y) * 0.7;
    let lit = l + (nx < -0.2 ? 0.12 : -0.14);
    if (s > 0.82) lit -= 0.14;
    if (Math.abs(nx - 0.15) < 0.18 && s > 0.25 && s < 0.85) lit -= 0.12;
    return rTan(lit - 0.08, f);
  });
  ell(work, 78, 72, 10.5, 9, 0.25, (x, y, l) => rTan(l - 0.1, furTex(x, y) * 0.8));
  stamp(earLayer, work, edge, true, false);

  // Pre-build cheerful white-tipped beagle tail clearly extending right & up!
  work.fill(0);
  for (let t = 0; t <= 1; t += 0.02) {
    const tx = 109 + t * 23 + Math.sin(t * 2.2) * 5;
    const ty = 110 - t * 44;
    const r = 6.8 - t * 1.6;
    ell(work, tx, ty, r, r, 0, (x, y, l) => {
      const f = furTex(x, y) * 0.8;
      if (t > 0.48) return rWhite(l + 0.12, f);
      if (t > 0.24) return rTan(l + 0.06, f);
      return rBlack(l, f);
    });
  }
  stamp(tailLayer, work, edge, false, false);

  function composite(src, ox, oy) {
    for (let y = 3; y < N - 3; y++) {
      const dy = y + oy;
      if (dy < 3 || dy >= N - 3) continue;
      const sRow = y * N, dRow = dy * N;
      for (let x = 3; x < N - 3; x++) {
        const c = src[sRow + x];
        if (!c) continue;
        const dx = x + ox;
        if (dx >= 3 && dx < N - 3) out[dRow + dx] = c;
      }
    }
  }

  function compositeWagTail(wag) {
    const pivotX = 112, pivotY = 112;
    const ca = Math.cos(wag), sa = Math.sin(wag);
    for (let y = 55; y <= 128; y++) {
      for (let x = 98; x <= 148; x++) {
        const dx = x - pivotX, dy = y - pivotY;
        const sx = Math.round(pivotX + dx * ca + dy * sa);
        const sy = Math.round(pivotY - dx * sa + dy * ca);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const c = tailLayer[sy * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }
  }

  function drawEye(ox, oy, shut) {
    const ex = 49 + ox, ey = 51 + oy;
    if (shut) {
      for (let k = -4; k <= 4; k++) {
        const yy = Math.round(ey + 1 + (k * k) * 0.07);
        px(out, ex + k, yy, edge);
        px(out, ex + k, yy + 1, hex("#4a2820"));
      }
      return;
    }
    ell(out, ex, ey, 4.4, 4.8, -0.05, (x, y) => {
      const dx = (x - ex) / 4.4, dy = (y - ey) / 4.8;
      if (dy < -0.58) return edge;
      if (dx * dx + dy * dy > 0.72) return hex("#3b201c");
      if (dy > 0.35) return hex("#8c4a1c");
      return hex("#181018");
    });
    px(out, ex - 1, ey - 2, white);
    px(out, ex, ey - 2, white);
    px(out, ex - 1, ey - 1, white);
    px(out, ex + 1, ey + 2, hex("#ffd6a8"));
    // Friendly raised tan eyebrow dot
    ell(out, ex + 2, ey - 7, 3.0, 1.8, -0.25, () => hex("#f5bc78"));
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Energetic double-beat tail wag!
    const wag = Math.sin(ph * 4) * 0.24 + Math.sin(ph * 2) * 0.06;
    compositeWagTail(wag);
    for (let i = 0; i < N * N; i++) if (bodyBuf[i]) out[i] = bodyBuf[i];

    // Subtle sniffing head bob & nose twitch
    const sniff = Math.max(0, Math.sin(ph * 3)) > 0.65 ? -1 : 0;
    const hy = Math.round(Math.sin(ph * 2) * 1.1) + sniff;
    const hx = Math.round(Math.sin(ph) * 0.6);
    composite(headLayer, hx, hy);

    // Expressive eye blink (briefly closes around frame 18 & 40)
    const shut = (f >= 18 && f <= 20) || (f === 40);
    drawEye(hx, hy, shut);

    // Velvety drooping ear swinging slightly behind head motion
    const earSwing = Math.round(Math.sin(ph * 2 - 0.5) * 1.4);
    composite(earLayer, hx + earSwing, hy);

    // Subtle joyful wag accent marks near tail tip at peak swings
    const wagAbs = Math.abs(Math.sin(ph * 4));
    if (wagAbs > 0.82) {
      const side = Math.sin(ph * 4) > 0 ? 1 : -1;
      const mx = 136 + side * 4;
      px(out, mx, 74, hex("#ffe49e"));
      px(out, mx + side, 72, hex("#ffcf70"));
      px(out, mx + side * 2, 78, hex("#ffe49e"));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_beagle_dog_hi;
},
function(){
const ani_american_shorthair_hi = (() => {
  // アメショ猫　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const tailLayer = new Uint32Array(N * N);
  const headLayer = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  const furTex = (x, y) => (noise(x * 0.48, y * 0.6) - 0.5) * 0.2;

  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.7) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = mix(edgeCol, hex("#121420"), 0.35);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.42 + 0.56 * Math.max(0, -0.42 * nx - 0.52 * ny + 0.74 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.38 + 0.6 * Math.max(0, -0.42 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, s);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function tri(buf, p0, p1, p2, colFn) {
    const minX = Math.floor(Math.min(p0[0], p1[0], p2[0]));
    const maxX = Math.ceil(Math.max(p0[0], p1[0], p2[0]));
    const minY = Math.floor(Math.min(p0[1], p1[1], p2[1]));
    const maxY = Math.ceil(Math.max(p0[1], p1[1], p2[1]));
    const d = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1]);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const a = ((p1[1] - p2[1]) * (x - p2[0]) + (p2[0] - p1[0]) * (y - p2[1])) / d;
        const b = ((p2[1] - p0[1]) * (x - p2[0]) + (p0[0] - p2[0]) * (y - p2[1])) / d;
        const c = 1 - a - b;
        if (a >= 0 && b >= 0 && c >= 0) {
          const col = colFn(x, y, a, b, c);
          if (col) px(buf, x, y, col);
        }
      }
    }
  }

  const rSilver = ramp(["#586075", "#838ba0", "#aeb4c4", "#d6dae3", "#f4f5f8"]);
  const rStripe = ramp(["#151722", "#26293a", "#3d4259", "#5c627c"]);
  const rPink = ramp(["#9c5068", "#d47c92", "#f2acb8", "#ffd4db"]);
  const rEmerald = ramp(["#124228", "#248046", "#4cc25e", "#9ef08c"]);
  const edge = hex("#1b1d2b");
  const white = hex("#ffffff");

  // Long banded tabby tail curving gracefully on the right
  work.fill(0);
  for (let t = 0; t <= 1; t += 0.015) {
    const tx = 104 + Math.sin(t * 2.2) * 20 + t * 8;
    const ty = 128 - t * 62;
    const r = 7.4 - t * 1.4;
    const band = Math.sin(t * 28) > 0.25 || t > 0.88;
    ell(work, tx, ty, r, r, 0, (x, y, l) => {
      const f = furTex(x, y) * 0.7;
      return band ? rStripe(l - 0.05, f) : rSilver(l + 0.04, f);
    });
  }
  stamp(tailLayer, work, edge, false, false);

  // Seated body with bold classic tabby swirl on right haunch + crisp silver chest necklaces
  work.fill(0);
  ell(work, 84, 108, 25, 29, -0.06, (x, y, l, u, v) => {
    const f = furTex(x, y) + bayer(x, y) * 0.7;
    // Fluffy white-silver bib on chest
    if (x < 85 && y < 110 && Math.abs(x - 71) < 12) {
      const necklace = Math.abs(y - (88 + (x - 71) * (x - 71) * 0.05)) < 2.1 ||
        Math.abs(y - (97 + (x - 71) * (x - 71) * 0.04)) < 1.8;
      if (necklace) return rStripe(l - 0.05, f);
      return rSilver(l + 0.16, f);
    }
    // Iconic American Shorthair bullseye swirl whorl on the flank!
    const sd = Math.hypot((x - 95) * 0.88, (y - 115) * 1.05);
    const ring = Math.sin(sd * 0.78) > 0.28 && sd < 22;
    if (ring || (sd < 4.5)) return rStripe(l - 0.04, f);
    return rSilver(l + 0.04, f);
  });
  // Seated front chest puff
  ell(work, 72, 102, 14, 19, 0.06, (x, y, l) => {
    const n = Math.abs(y - (89 + (x - 72) * (x - 72) * 0.06)) < 1.8 ||
      Math.abs(y - (99 + (x - 72) * (x - 72) * 0.05)) < 1.6;
    return n && x > 62 && x < 82 ? rStripe(l, bayer(x, y) * 0.5) : rSilver(l + 0.18, furTex(x, y) * 0.7);
  });
  stamp(bodyBuf, work, edge, true, true);

  // Two neat tapered tabby front legs & plush paws (soft curved leg bands)
  for (const [lx, lean] of [[63, -2], [79, 2]]) {
    work.fill(0);
    cap(work, lx, 102, lx + lean * 0.4, 136, 7.8, 5.8, (x, y, l, s) => {
      const curve = s + (x - lx) * 0.015;
      const band = (curve > 0.2 && curve < 0.31) || (curve > 0.46 && curve < 0.56) || (curve > 0.72 && curve < 0.8);
      return band ? rStripe(l + 0.04, furTex(x, y) * 0.7) : rSilver(l + 0.12, furTex(x, y) * 0.7);
    });
    ell(work, lx + lean * 0.4 - 1, 138, 7.6, 4.9, 0, (x, y, l) => {
      if (y > 136 && (Math.abs(x - (lx + lean * 0.4 - 4)) < 0.7 || Math.abs(x - (lx + lean * 0.4)) < 0.7)) return hex("#404659");
      return rSilver(l + 0.2, bayer(x, y) * 0.5);
    });
    stamp(bodyBuf, work, edge, true, true);
  }
  // Hind rounded foot tucked on right side
  work.fill(0);
  ell(work, 101, 134, 10, 7.2, 0.1, (x, y, l) => rSilver(l + 0.08, furTex(x, y) * 0.7));
  stamp(bodyBuf, work, edge, true, true);

  // Head with crisp ears, classic "M" forehead tabby mark, cheek lines & plush white muzzle
  work.fill(0);
  // Left & right alert ears with warmer soft pink inner triangles
  tri(work, [47, 25], [44, 52], [66, 40], (x, y, a, b, c) => {
    if (b > 0.22 && c > 0.2 && a < 0.8) return rPink(0.55 + a * 0.35, bayer(x, y) * 0.5);
    return a > 0.62 ? rStripe(0.35) : rSilver(0.55 + c * 0.25, furTex(x, y) * 0.6);
  });
  tri(work, [97, 24], [79, 40], [101, 52], (x, y, a, b, c) => {
    if (b > 0.2 && c > 0.22 && a < 0.8) return rPink(0.5 + a * 0.35, bayer(x, y) * 0.5);
    return a > 0.6 ? rStripe(0.32) : rSilver(0.45 + b * 0.25, furTex(x, y) * 0.6);
  });
  // Round plush face
  ell(work, 72, 60, 26, 22, 0, (x, y, l, u, v) => {
    const f = furTex(x, y) + bayer(x, y) * 0.7;
    // Soft white-silver chin / muzzle pads
    const muzzle = Math.hypot((x - 71) / 11, (y - 68) / 8) < 1;
    if (muzzle) return rSilver(l + 0.22, f * 0.5);
    // Crisp forehead tabby "M" stripes!
    if (y > 39 && y < 56 && Math.abs(x - 72) < 16) {
      const m1 = Math.abs(x - (72 + Math.sin((y - 40) * 0.14) * 0)) < 1.8 && y < 53;
      const m2 = Math.abs(Math.abs(x - 72) - (5.8 + (y - 42) * 0.22)) < 2.0;
      const m3 = Math.abs(Math.abs(x - 72) - (12.2 + (y - 44) * 0.18)) < 1.9;
      if (m1 || m2 || m3) return rStripe(l - 0.05, f);
    }
    // Iconic horizontal tabby cheek mascara lines
    if (Math.abs(x - 72) > 12 && y > 57 && y < 72) {
      const ch1 = Math.abs(y - (61 + (Math.abs(x - 72) - 12) * 0.22)) < 1.6;
      const ch2 = Math.abs(y - (67 + (Math.abs(x - 72) - 12) * 0.18)) < 1.6;
      if (ch1 || ch2) return rStripe(l - 0.04, f);
    }
    return rSilver(l + 0.08, f);
  });
  // Delicate cheek fur tufts
  tri(work, [42, 63], [52, 57], [51, 69], (x, y) => rSilver(0.75, furTex(x, y) * 0.5));
  tri(work, [102, 63], [92, 57], [93, 69], (x, y) => rSilver(0.6, furTex(x, y) * 0.5));
  // Cute pink triangle nose & neat w-mouth
  tri(work, [67, 65], [75, 65], [71, 69], (x, y) => rPink(0.58 + (69 - y) * 0.08));
  px(work, 71, 70, edge);
  for (let k = 1; k <= 5; k++) {
    const yy = Math.round(70 + (k < 4 ? k * 0.7 : 2.1 - (k - 3) * 0.5));
    px(work, 71 - k, yy, edge);
    px(work, 71 + k, yy, edge);
  }
  stamp(headLayer, work, edge, true, false);

  function drawEmeraldEye(cxE, cyE, ox, oy, blink) {
    const ex = cxE + ox, ey = cyE + oy;
    if (blink > 0.5) {
      for (let k = -6; k <= 6; k++) {
        const yy = Math.round(ey + 1 + (k * k) * 0.045);
        px(out, ex + k, yy, edge);
        px(out, ex + k, yy + 1, hex("#3c4054"));
      }
      return;
    }
    const ry = blink > 0 ? 3.5 : 6.4;
    ell(out, ex, ey, 6.2, ry, 0, (x, y) => {
      const u = (x - ex) / 6.2, v = (y - ey) / ry;
      const d = u * u + v * v;
      if (d > 0.78) return hex("#192820");
      if (Math.abs(u) < 0.24 && Math.abs(v) < 0.72) return hex("#10121a");
      return rEmerald(0.45 + v * 0.45 - d * 0.15, bayer(x, y) * 0.4);
    });
    // Crisp dark eyeliner & twin glossy catchlights
    px(out, ex - 2, ey - 2, white); px(out, ex - 1, ey - 2, white);
    px(out, ex - 2, ey - 1, white); px(out, ex - 1, ey - 1, hex("#e8fff0"));
    px(out, ex + 2, ey + 2, hex("#d4ffde"));
  }

  function drawWhiskers(ox, oy, tw) {
    for (let s = -1; s <= 1; s += 2) {
      for (let i = 0; i < 3; i++) {
        const y0 = 67 + i * 3 + oy;
        const x0 = 71 + s * 11 + ox;
        const len = 18 + (i === 1 ? 4 : 0);
        const slope = (i - 1) * 0.16 + tw * 0.03 * s;
        for (let k = 0; k < len; k++) {
          px(out, x0 + s * k, y0 + k * slope, k > 12 ? hex("#a8b0c4") : hex("#f6f7fa"));
        }
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Lazy graceful tabby tail sway
    const sway = Math.sin(ph) * 0.16;
    const pxP = 104, pyP = 128;
    const ca = Math.cos(sway), sa = Math.sin(sway);
    for (let y = 48; y <= 146; y++) {
      for (let x = 90; x <= 148; x++) {
        const dx = x - pxP, dy = y - pyP;
        const sx = Math.round(pxP + dx * ca + dy * sa);
        const sy = Math.round(pyP - dx * sa + dy * ca);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const c = tailLayer[sy * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }

    // Body
    for (let i = 0; i < N * N; i++) if (bodyBuf[i]) out[i] = bodyBuf[i];

    // Subtle breathing head bob
    const hy = Math.round(Math.sin(ph * 2) * 0.9);
    for (let y = 18; y < 95; y++) {
      const dy = y + hy;
      for (let x = 35; x < 110; x++) {
        const c = headLayer[y * N + x];
        if (c) out[dy * N + x] = c;
      }
    }

    // Smooth feline blink (half-close → closed → half-close → open!)
    let blink = 0;
    if (f === 20 || f === 24) blink = 0.35;
    else if (f >= 21 && f <= 23) blink = 1;
    drawEmeraldEye(60, 58, 0, hy, blink);
    drawEmeraldEye(82, 58, 0, hy, blink);
    drawWhiskers(0, hy, Math.sin(ph * 3));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_american_shorthair_hi;
},
function(){
const ani_munchkin_cat_hi = (() => {
  // マンチカン猫　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const tailLayer = new Uint32Array(N * N);
  const pawL = new Uint32Array(N * N);
  const pawR = new Uint32Array(N * N);
  const headLayer = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  const furTex = (x, y) => (noise(x * 0.46, y * 0.56) - 0.5) * 0.2;

  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.66) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = mix(edgeCol, hex("#2b171b"), 0.3);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.44 + 0.54 * Math.max(0, -0.4 * nx - 0.52 * ny + 0.74 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.42 + 0.56 * Math.max(0, -0.4 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, s);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function tri(buf, p0, p1, p2, colFn) {
    const minX = Math.floor(Math.min(p0[0], p1[0], p2[0]));
    const maxX = Math.ceil(Math.max(p0[0], p1[0], p2[0]));
    const minY = Math.floor(Math.min(p0[1], p1[1], p2[1]));
    const maxY = Math.ceil(Math.max(p0[1], p1[1], p2[1]));
    const d = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1]);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const a = ((p1[1] - p2[1]) * (x - p2[0]) + (p2[0] - p1[0]) * (y - p2[1])) / d;
        const b = ((p2[1] - p0[1]) * (x - p2[0]) + (p0[0] - p2[0]) * (y - p2[1])) / d;
        const c = 1 - a - b;
        if (a >= 0 && b >= 0 && c >= 0) {
          const col = colFn(x, y, a, b, c);
          if (col) px(buf, x, y, col);
        }
      }
    }
  }

  const rCream = ramp(["#8c6854", "#b89274", "#dfb896", "#f5ddc4", "#fff6eb"]);
  const rApricot = ramp(["#5a3022", "#8f5438", "#bc7c50", "#dda676", "#f2cca0"]);
  const rPink = ramp(["#963e58", "#cc6b82", "#ee9fb0", "#ffd2dc"]);
  const rEye = ramp(["#200e14", "#542216", "#9a5220", "#dc9440"]);
  const edge = hex("#361b1c");
  const white = hex("#fffdf9");

  // Fluffy plumed munchkin tail curling on right
  work.fill(0);
    for (let t = 0; t <= 1; t += 0.02) {
      const tx = 96 + Math.sin(t * 2.0) * 20 + t * 11;
      const ty = 122 - t * 48;
      const r = 8.2 + Math.sin(t * Math.PI) * 5.2;
      ell(work, tx, ty, r, r, 0, (x, y, l) => {
        const f = furTex(x, y) * 0.9;
        return t > 0.72 || Math.sin(t * 14) > 0.45 ? rCream(l + 0.06, f) : rApricot(l + 0.02, f);
      });
    }
  stamp(tailLayer, work, edge, false, false);

  // Upright plump pear-shaped body + short stubby hind legs
  work.fill(0);
  ell(work, 64, 136, 9.5, 6.2, -0.05, (x, y, l) => rCream(l + 0.1, bayer(x, y) * 0.5));
  ell(work, 88, 136, 9.5, 6.2, 0.05, (x, y, l) => rCream(l + 0.1, bayer(x, y) * 0.5));
  ell(work, 76, 110, 23, 27, 0, (x, y, l, u) => {
    const f = furTex(x, y) + bayer(x, y) * 0.7;
    if (Math.abs(u) > 0.52) return rApricot(l + 0.04, f);
    return rCream(l + 0.12, f);
  });
  // Soft fluffy chest cloud
  ell(work, 76, 96, 15, 13, 0, (x, y, l) => rCream(l + 0.2, furTex(x, y) * 0.8));
  stamp(bodyBuf, work, edge, true, true);

  // Short stubby munchkin forepaws with rosy toe beans!
  function buildPaw(buf, cxP, cyP, side) {
    work.fill(0);
    cap(work, cxP + side * 4, cyP + 10, cxP, cyP, 6.2, 5.6, (x, y, l, s) => s < 0.35 ? rApricot(l + 0.04, bayer(x, y) * 0.5) : rCream(l + 0.18, bayer(x, y) * 0.5));
    // Cute tiny toe-bean pads
    ell(work, cxP, cyP + 2, 2.6, 2.0, 0, () => rPink(0.62));
    px(work, cxP - 2.4, cyP - 1.2, rPink(0.7));
    px(work, cxP, cyP - 2.1, rPink(0.72));
    px(work, cxP + 2.4, cyP - 1.2, rPink(0.7));
    stamp(buf, work, edge, true, false);
  }
  buildPaw(pawL, 61, 98, -1);
  buildPaw(pawR, 91, 98, 1);

  // Fluffy broad round munchkin head with apricot ears & cap patches
  work.fill(0);
  tri(work, [47, 25], [45, 53], [67, 42], (x, y, a, b, c) => {
    if (b > 0.24 && c > 0.22 && a < 0.78) return rPink(0.45 + a * 0.45, bayer(x, y) * 0.5);
    return rApricot(0.45 + a * 0.35, furTex(x, y) * 0.6);
  });
  tri(work, [105, 25], [85, 42], [107, 53], (x, y, a, b, c) => {
    if (b > 0.22 && c > 0.22 && a < 0.78) return rPink(0.4 + a * 0.45, bayer(x, y) * 0.5);
    return rApricot(0.4 + a * 0.35, furTex(x, y) * 0.6);
  });
  ell(work, 76, 61, 28, 23, 0, (x, y, l, u, v) => {
    const f = furTex(x, y) + bayer(x, y) * 0.7;
    // Soft toasted apricot crown / cheek framing around cream center blaze
    const blaze = Math.abs(x - 76) < (y < 54 ? 6.5 : 14);
    if (!blaze && (y < 64 || Math.abs(u) > 0.72)) return rApricot(l + 0.04, f);
    // Warm rosy cheek blushes
    if (Math.hypot(Math.abs(x - 76) - 16, y - 66) < 4.8) return mix(rCream(l + 0.1), hex("#ff9ab2"), 0.42);
    return rCream(l + 0.16, f);
  });
  // Soft cheek floof
  tri(work, [44, 65], [56, 59], [55, 72], (x, y) => rCream(0.75, furTex(x, y) * 0.6));
  tri(work, [108, 65], [96, 59], [97, 72], (x, y) => rCream(0.65, furTex(x, y) * 0.6));
  // Tiny pink heart nose & sweet w-smile
  ell(work, 76, 66, 2.8, 2.0, 0, () => rPink(0.65));
  for (let k = -4; k <= 4; k++) {
    px(work, 76 + k, 70 + (Math.abs(k) > 0 && Math.abs(k) < 4 ? 1 : 0), edge);
  }
  stamp(headLayer, work, edge, true, false);

  function drawCuteEye(cxE, cyE, oy, shut) {
    const ex = cxE, ey = cyE + oy;
    if (shut) {
      for (let k = -5; k <= 5; k++) px(out, ex + k, Math.round(ey + 1 + (k * k) * 0.05), edge);
      return;
    }
    ell(out, ex, ey, 6.2, 6.8, 0, (x, y) => {
      const u = (x - ex) / 6.2, v = (y - ey) / 6.8;
      const d = u * u + v * v;
      if (d > 0.8) return hex("#241216");
      return rEye(0.2 + v * 0.72, bayer(x, y) * 0.35);
    });
    // Twin huge anime-free natural glossy catchlights
    px(out, ex - 2, ey - 3, white); px(out, ex - 1, ey - 3, white);
    px(out, ex - 2, ey - 2, white); px(out, ex - 1, ey - 2, white);
    px(out, ex + 2, ey + 2, hex("#ffe4b8"));
    px(out, ex + 1, ey + 3, hex("#ffd696"));
  }

  function composite(src, ox, oy) {
    for (let y = 3; y < N - 3; y++) {
      const dy = y + oy;
      if (dy < 3 || dy >= N - 3) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = src[y * N + x];
        if (c && x + ox >= 3 && x + ox < N - 3) out[dy * N + x + ox] = c;
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Swaying fluffy tail
    const sway = Math.sin(ph * 2) * 0.14;
    const pxP = 96, pyP = 122;
    const ca = Math.cos(sway), sa = Math.sin(sway);
    for (let y = 52; y <= 140; y++) {
      for (let x = 85; x <= 148; x++) {
        const dx = x - pxP, dy = y - pyP;
        const sx = Math.round(pxP + dx * ca + dy * sa);
        const sy = Math.round(pyP - dx * sa + dy * ca);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const c = tailLayer[sy * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }

    for (let i = 0; i < N * N; i++) if (bodyBuf[i]) out[i] = bodyBuf[i];

    // Playful alternating bobbing of the short stubby forepaws!
    const bobL = Math.round(Math.sin(ph * 4) * 3.8);
    const bobR = Math.round(Math.sin(ph * 4 + Math.PI) * 3.8);
    composite(pawL, 0, bobL);
    composite(pawR, 0, bobR);

    // Gentle cheerful head bob
    const hy = Math.round(Math.sin(ph * 2) * 1.3);
    composite(headLayer, 0, hy);

    const shut = f >= 22 && f <= 24;
    drawCuteEye(63, 59, hy, shut);
    drawCuteEye(89, 59, hy, shut);

    // Delicate fine whiskers
    for (const s of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        for (let k = 0; k < 12; k++) {
          px(out, 76 + s * (22 + k), 66 + hy + i * 3 + k * i * 0.14, k > 8 ? hex("#ccb09c") : hex("#fff9f2"));
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_munchkin_cat_hi;
},
function(){
const ani_golden_hamster_hi = (() => {
  // ゴールデンハムスター　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const handsBuf = new Uint32Array(N * N);
  const seedBuf = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  const furTex = (x, y) => (noise(x * 0.44, y * 0.56) - 0.5) * 0.22;

  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.7) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = mix(edgeCol, hex("#2b1518"), 0.32);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.42 + 0.56 * Math.max(0, -0.44 * nx - 0.52 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }

  const rGold = ramp(["#6e3418", "#aa581e", "#d6822b", "#f0aa48", "#ffd47e"]);
  const rCream = ramp(["#a89890", "#d4c5b8", "#eee2d5", "#fcf5eb", "#ffffff"]);
  const rPink = ramp(["#a24a62", "#d67b92", "#f5b0c0", "#ffdbe4"]);
  const rSeedDark = ramp(["#16151c", "#2c2a36", "#4b4858"]);
  const rSeedLite = ramp(["#969088", "#c8c2b8", "#eee8dc"]);
  const edge = hex("#3d1f1d");
  const white = hex("#ffffff");

  // Rounded translucent pink mouse-like hamster ears
  work.fill(0);
  ell(work, 58, 36, 12.5, 12, -0.32, (x, y, l, u, v) => {
    const inner = Math.hypot(u * 1.15, (v - 0.1) * 1.1) < 0.72;
    return inner ? rPink(l + 0.05, bayer(x, y) * 0.5) : rGold(l - 0.1, furTex(x, y) * 0.6);
  });
  ell(work, 108, 36, 12, 11.5, 0.35, (x, y, l, u, v) => {
    const inner = Math.hypot(u * 1.15, (v - 0.1) * 1.1) < 0.72;
    return inner ? rPink(l - 0.02, bayer(x, y) * 0.5) : rGold(l - 0.18, furTex(x, y) * 0.6);
  });
  stamp(bodyBuf, work, edge, false, false);

  // Cute stubby pink hind feet peeking underneath
  work.fill(0);
  ell(work, 58, 136, 11, 6.2, 0.12, (x, y, l) => rPink(l + 0.08, bayer(x, y) * 0.5));
  ell(work, 102, 136, 11, 6.2, -0.12, (x, y, l) => rPink(l + 0.05, bayer(x, y) * 0.5));
  stamp(bodyBuf, work, edge, false, true);

  // Plump golden Syrian hamster body & stuffed creamy cheeks!
  work.fill(0);
  ell(work, 84, 96, 44, 41, 0.06, (x, y, l, u, v) => {
    const f = furTex(x, y) + bayer(x, y) * 0.8;
    // Soft snowy-cream belly & chest sweeping up into right/left cheek pouches
    const bellyEdge = x < 84 + Math.sin((y - 68) * 0.09) * 11 - (y > 110 ? 0 : 6) && y > 62;
    const rightFlank = x > 92 + (y - 80) * 0.12 && y > 56;
    if (bellyEdge && !rightFlank) return rCream(l + 0.12, f * 0.65);
    return rGold(l + 0.04, f);
  });
  // Round hamster head blending smoothly into plump body
  ell(work, 78, 62, 34, 29, -0.05, (x, y, l, u, v) => {
    const f = furTex(x, y) + bayer(x, y) * 0.8;
    // Creamy puffy cheeks & muzzle mask
    const cheekL = Math.hypot((x - 53) / 16, (y - 69) / 13) < 1;
    const cheekR = Math.hypot((x - 95) / 15, (y - 69) / 13) < 1;
    const snout = Math.hypot((x - 73) / 16, (y - 69) / 12) < 1;
    if (cheekL || cheekR || snout) {
      if (Math.hypot(x - 53, y - 70) < 6.5 || Math.hypot(x - 94, y - 70) < 6.5) {
        return mix(rCream(l + 0.14), hex("#ff9ab2"), 0.32);
      }
      return rCream(l + 0.12, f * 0.6);
    }
    return rGold(l + 0.06, f);
  });
  // Tiny fluffy tail nub peeking on right
  ell(work, 128, 120, 7.5, 6.8, 0, (x, y, l) => rCream(l + 0.1, bayer(x, y) * 0.5));
  stamp(bodyBuf, work, edge, true, true);

  // Striped sunflower seed held upright in front of chest!
  work.fill(0);
  ell(work, 72, 92, 6.8, 14.5, -0.18, (x, y, l, u, v) => {
    const taper = 1 - Math.max(0, -v) * 0.45;
    if (Math.abs(u) > taper) return 0;
    const stripe = Math.abs(Math.sin((u * 3.8 + v * 0.4) * Math.PI)) > 0.55;
    return stripe ? rSeedLite(l + 0.1) : rSeedDark(l);
  });
  stamp(seedBuf, work, hex("#191722"), true, false);

  // Tiny pink paws gripping either side of the sunflower seed
  work.fill(0);
  ell(work, 61, 89, 7.4, 5.2, -0.25, (x, y, l) => rPink(l + 0.16, bayer(x, y) * 0.5));
  ell(work, 83, 91, 7.4, 5.2, 0.25, (x, y, l) => rPink(l + 0.12, bayer(x, y) * 0.5));
  stamp(handsBuf, work, hex("#4f202c"), true, false);

  function composite(src, ox, oy) {
    for (let y = 3; y < N - 3; y++) {
      const dy = y + oy;
      if (dy < 3 || dy >= N - 3) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = src[y * N + x];
        if (c && x + ox >= 3 && x + ox < N - 3) out[dy * N + x + ox] = c;
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Base hamster body
    out.set(bodyBuf);

    // Subtle cheek-munch puff + glossy dark button eyes
    const munch = Math.sin(ph * 6);
    const blink = (f >= 28 && f <= 29);
    for (const [ex, ey] of [[57, 56], [89, 56]]) {
      if (blink) {
        for (let k = -4; k <= 4; k++) px(out, ex + k, ey, edge);
      } else {
        ell(out, ex, ey, 5.4, 5.8, 0, () => hex("#18111c"));
        px(out, ex - 2, ey - 2, white); px(out, ex - 1, ey - 2, white);
        px(out, ex - 2, ey - 1, white);
        px(out, ex + 2, ey + 2, hex("#ffd6bc"));
      }
    }

    // Twitching cute pink nose & tiny mouth
    const ny = Math.round(munch * 0.8);
    ell(out, 72, 66 + ny, 3.2, 2.2, 0, () => rPink(0.75));
    for (let k = -4; k <= 4; k++) {
      px(out, 72 + k, 70 + ny + (Math.abs(k) === 2 ? 1 : 0), edge);
    }

    // Fine whiskers gently twitching
    const tw = Math.sin(ph * 6) * 0.8;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        for (let k = 0; k < 14; k++) {
          px(out, 72 + s * (16 + k), 67 + ny + (i - 1) * 3 + Math.round((k / 14) * tw), k > 9 ? hex("#c8b8ac") : hex("#fff9f2"));
        }
      }
    }

    // Nibbling paws moving sunflower seed smoothly!
    const seedY = Math.round(munch * 1.4);
    const seedX = Math.round(Math.sin(ph * 3) * 0.8);
    composite(seedBuf, seedX, seedY);
    composite(handsBuf, seedX, Math.round(munch * 1.1));

    // Tiny golden crumb speck flying off occasionally while munching
    if (f % 12 >= 3 && f % 12 <= 7) {
      const k = (f % 12) - 3;
      px(out, 66 - k * 2, 76 + k * k, hex("#e8c882"));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_golden_hamster_hi;
},
function(){
const ani_netherland_dwarf_hi = (() => {
  // 白うさぎの子　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const earBack = new Uint32Array(N * N);
  const earFront = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const v = parseInt(h.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return pack(
      Math.round(ar + ((b & 255) - ar) * k),
      Math.round(ag + ((b >> 8 & 255) - ag) * k),
      Math.round(ab + ((b >> 16 & 255) - ab) * k)
    );
  }
  function ramp(list) {
    const cols = list.map(hex);
    return (t, d) => {
      let u = t + (d || 0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = u * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(p));
      return mix(cols[i], cols[i + 1], Math.round((p - i) * 2) / 2);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * 0.14;
  const furTex = (x, y) => (noise(x * 0.42, y * 0.52) - 0.5) * 0.18;

  function px(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi > 2 && yi > 2 && xi < N - 3 && yi < N - 3) buf[yi * N + xi] = c;
  }
  function stamp(dst, src, edgeCol, shadowOver, thickBot) {
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          dst[i] = shadowOver && dst[i] ? mix(dst[i], edgeCol, 0.65) : edgeCol;
        } else if (thickBot && src[i - N] && !src[i + N] && !dst[i]) {
          dst[i] = mix(edgeCol, hex("#3c3054"), 0.25);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (src[i]) dst[i] = src[i];
  }
  function ell(buf, cx, cy, rx, ry, ang, colFn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.44 + 0.54 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, u, v);
        if (c) px(buf, x, y, c);
      }
    }
  }
  function cap(buf, x0, y0, x1, y1, r0, r1, colFn) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.ceil(Math.max(r0, r1)) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = 0.44 + 0.54 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.72 * nz);
        const c = colFn(x, y, lit, s);
        if (c) px(buf, x, y, c);
      }
    }
  }

  // Luminous snowy-white fur with cool lavender-pearl shadows!
  const rWhite = ramp(["#9694bd", "#bcbcd9", "#dedde9", "#f2f1f7", "#ffffff"]);
  const rPink = ramp(["#b56080", "#de8da8", "#f7becf", "#ffe3eb"]);
  const rRuby = ramp(["#470c24", "#981632", "#dc2844", "#ff7288"]);
  const edge = hex("#4c4666");
  const white = hex("#ffffff");

  // Cute short rounded upright ears (signature Netherland Dwarf proportion!)
  work.fill(0);
  cap(work, 60, 56, 56, 30, 8.2, 6.2, (x, y, l, s) => {
    const inner = Math.abs((x - (59 - s * 2))) < 3.6 && s > 0.16 && s < 0.88;
    return inner ? rPink(0.45 + s * 0.3, bayer(x, y) * 0.4) : rWhite(l * 0.88, furTex(x, y) * 0.5);
  });
  stamp(earBack, work, edge, false, false);

  work.fill(0);
  cap(work, 74, 58, 72, 28, 8.8, 6.8, (x, y, l, s) => {
    const inner = Math.abs((x - (72 - s * 1.5))) < 4.2 && s > 0.14 && s < 0.88;
    return inner ? rPink(0.5 + s * 0.35, bayer(x, y) * 0.4) : rWhite(l + 0.06, furTex(x, y) * 0.5);
  });
  stamp(earFront, work, edge, true, false);

  // Fluffy powder-puff cotton tail
  work.fill(0);
  ell(work, 120, 114, 12, 12, 0, (x, y, l) => rWhite(l + 0.1, furTex(x, y)));
  ell(work, 126, 108, 7.5, 7, 0, (x, y, l) => rWhite(l + 0.16, bayer(x, y) * 0.5));
  ell(work, 125, 119, 6.5, 6.5, 0, (x, y, l) => rWhite(l + 0.04, bayer(x, y) * 0.5));
  stamp(base, work, edge, false, false);

  // Soft tucked bunny body
  work.fill(0);
  ell(work, 91, 108, 30, 27, -0.18, (x, y, l) => rWhite(l + 0.04, furTex(x, y) + bayer(x, y) * 0.7));
  // Soft rounded haunch thigh
  ell(work, 96, 118, 22, 18, 0.1, (x, y, l) => rWhite(l + 0.02, furTex(x, y) * 0.8));
  stamp(base, work, edge, true, true);

  // Neat front & long hind bunny paws
  work.fill(0);
  cap(work, 64, 118, 56, 134, 6.5, 5.2, (x, y, l) => rWhite(l + 0.08, bayer(x, y) * 0.5));
  ell(work, 53, 135, 7.2, 4.4, 0, (x, y, l) => rWhite(l + 0.14, bayer(x, y) * 0.4));
  ell(work, 78, 135, 14.5, 6.0, 0.05, (x, y, l) => rWhite(l + 0.12, bayer(x, y) * 0.5));
  stamp(base, work, edge, true, true);

  // Big plush round Netherland Dwarf head (flat cute cheek profile!)
  work.fill(0);
  ell(work, 64, 77, 27, 24, -0.1, (x, y, l) => {
    const f = furTex(x, y) * 0.8 + bayer(x, y) * 0.7;
    if (Math.hypot(x - 62, y - 87) < 6.5) return mix(rWhite(l + 0.1), hex("#ffb0c8"), 0.25);
    return rWhite(l + 0.08, f);
  });
  // Soft puffy white cheek & stubby snout
  ell(work, 43, 81, 9.5, 8.2, 0, (x, y, l) => rWhite(l + 0.16, bayer(x, y) * 0.5));
  stamp(base, work, edge, true, false);

  function composite(src, ox, oy) {
    for (let y = 3; y < N - 3; y++) {
      const dy = y + oy;
      if (dy < 3 || dy >= N - 3) continue;
      for (let x = 3; x < N - 3; x++) {
        const c = src[y * N + x];
        if (c && x + ox >= 3 && x + ox < N - 3) out[dy * N + x + ox] = c;
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    out.fill(0);

    // Lively short hop cycle (rest → crouch → spring hop arc → soft landing squash!)
    let hopY = 0;
    if (f >= 6 && f <= 18) {
      const t = (f - 6) / 12;
      hopY = -Math.round(Math.sin(t * Math.PI) * 14);
    } else if (f >= 30 && f <= 40) {
      const t = (f - 30) / 10;
      hopY = -Math.round(Math.sin(t * Math.PI) * 9);
    } else if (f === 4 || f === 5 || f === 19 || f === 20) {
      hopY = 2; // subtle squash settle
    }

    // Back ear lags 1px behind hop
    const earLag = hopY < -4 ? 2 : hopY > 0 ? -1 : 0;
    composite(earBack, earLag, hopY + (hopY < -4 ? 1 : 0));
    composite(base, 0, hopY);
    composite(earFront, earLag, hopY);

    // Bright ruby-red gem eye with twin catchlights & occasional blink
    const shut = (f >= 24 && f <= 26);
    const ex = 51, ey = 75 + hopY;
    if (shut) {
      for (let k = -4; k <= 4; k++) px(out, ex + k, ey, edge);
    } else {
      ell(out, ex, ey, 5.2, 5.8, -0.06, (x, y) => {
        const u = (x - ex) / 5.2, v = (y - ey) / 5.8;
        const d = u * u + v * v;
        if (d > 0.78) return hex("#3b0e20");
        return rRuby(0.28 + v * 0.58, bayer(x, y) * 0.4);
      });
      px(out, ex - 2, ey - 2, white); px(out, ex - 1, ey - 2, white);
      px(out, ex - 2, ey - 1, white);
      px(out, ex + 2, ey + 2, hex("#ffc4d2"));
    }

    // Twitching cute pink Y-nose
    const twitch = Math.sin(ph * 6) > 0.65 ? -1 : 0;
    px(out, 36, 80 + hopY + twitch, rPink(0.65));
    px(out, 37, 80 + hopY + twitch, rPink(0.8));
    px(out, 37, 81 + hopY + twitch, rPink(0.55));
    px(out, 38, 82 + hopY, edge);

    // Long delicate rabbit whiskers twitching crisply!
    for (let i = 0; i < 3; i++) {
      const slope = (i - 1) * 0.22 + twitch * 0.08;
      for (let k = 0; k < 14; k++) {
        const wx = 41 - k;
        const wy = 82 + hopY + (i - 1) * 2 + Math.round(k * slope);
        if (wx > 8) px(out, wx, wy, k > 8 ? hex("#9c96bd") : hex("#5c5678"));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_netherland_dwarf_hi;
}
]);
