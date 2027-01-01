window.pixelBatch("9301-hi",[
function(){
const cloth_polo_shirt_hi = (() => {
  // 青いポロシャツ 12fps・48コマ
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
  function distToSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function distPolyEdge(pts, x, y) {
    let m = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const d = distToSeg(x, y, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (d < m) m = d;
    }
    return m;
  }

  const BLUE = ["#122452", "#19336d", "#22468e", "#2d5eb0", "#3d79cc", "#5394df", "#72b0ee", "#98ccfa", "#c2e2ff"].map(hex);
  const INNER = ["#0d193a", "#142754", "#1d3870", "#294d90", "#3864ac"].map(hex);
  const WHITE = ["#7d8ca8", "#b4c1d8", "#dce4f2", "#f2f6ff", "#ffffff"].map(hex);
  const OUT_D = hex("#0f1a38"), OUT_M = hex("#182b57"), OUT_L = hex("#264380");

  // Pique knit micro-texture
  function pique(x, y) {
    const cell = ((x + y) & 1) === 0 ? 0.032 : -0.028;
    const micro = (((x & 3) === 0) && ((y & 3) === 2)) ? -0.045 : (((x & 3) === 2) && ((y & 3) === 0)) ? 0.03 : 0;
    const warp = (vnoise(x * 0.14, y * 0.14) - 0.5) * 0.06;
    return cell + micro + warp;
  }
  function knitRib(x, y, diag) {
    const u = diag ? (x * 0.72 + y * 0.68) : x;
    return Math.sin(u * 1.65) * 0.065 + (vnoise(x * 0.25, y * 0.25) - 0.5) * 0.03;
  }

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const zone = new Uint8Array(N * N); // 1 body, 2 sleeveL, 3 sleeveR, 4 collar

  function outlineLayer(buf, mask, outD, outM, outL, yLit) {
    const idxList = [];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          let c = outM;
          if (y > 106 || x > 118 || (mask[i - N] && !mask[i + N])) c = outD;
          else if (y < yLit && x < 108 && (mask[i + N] || mask[i + 1])) c = outL;
          idxList.push(i, c);
        }
      }
    }
    for (let k = 0; k < idxList.length; k += 2) {
      buf[idxList[k]] = idxList[k + 1];
      mask[idxList[k]] = 1;
    }
  }

  function paintPoly(pts, shadeFn, zId) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(4, Math.floor(x0));
    y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(N - 5, Math.ceil(x1));
    y1 = Math.min(N - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(pts, x + 0.5, y + 0.5)) continue;
        const c = shadeFn(x, y);
        if (!c) continue;
        const i = y * N + x;
        base[i] = c;
        occ[i] = 1;
        if (zId) zone[i] = zId;
      }
    }
  }

  // Geometry in native 164x164 space
  const backHem = [[52, 134], [112, 134], [112, 138], [52, 138]];
  const body = [
    [54, 24], [70, 21], [94, 21], [110, 24],
    [125, 32], [119, 68], [117, 102], [119, 133],
    [114, 136], [111, 134], [108, 137],
    [56, 137], [51, 134], [47, 136], [43, 132], [47, 98], [45, 68], [39, 32]
  ];
  const sleeveL = [
    [54, 24], [39, 32], [23, 56], [19, 68], [21, 74], [43, 83], [48, 80], [49, 63]
  ];
  const sleeveR = [
    [110, 24], [125, 32], [141, 56], [145, 68], [143, 74], [121, 83], [116, 80], [115, 63]
  ];
  const neckBack = [
    [56, 23], [67, 19], [82, 18], [97, 19], [108, 23], [103, 39], [82, 46], [61, 39]
  ];
  const placket = [[75, 41], [89, 41], [89, 77], [75, 77]];
  const collarL = [[57, 23], [65, 29], [79, 42], [68, 49], [52, 36], [53, 27]];
  const collarR = [[107, 23], [99, 29], [85, 42], [96, 49], [112, 36], [111, 27]];

  // 1. Inside back collar & back neck shadow
  paintPoly(backHem, (x, y) => {
    const l = 0.25 + (1 - (x - 44) / 74) * 0.16 + pique(x, y);
    return pick(INNER, l, x, y, 0.08);
  }, 1);

  // 2. Left & right sleeves with ribbed cuff bands & armpit folds
  paintPoly(sleeveL, (x, y) => {
    const dEdge = distPolyEdge(sleeveL, x, y);
    const along = (x - 20) * 0.72 + (y - 68) * -0.69;
    const isCuff = distToSeg(x, y, 20, 72, 43, 82) < 9.5;
    let l = 0.62 - (y - 26) * 0.0055 - Math.max(0, 46 - x) * 0.003;
    // Upper shoulder highlight
    if (y < 48 && x > 28) l += 0.18 * (1 - (y - 26) / 22);
    // Diagonal drape crease from shoulder toward inner cuff
    l += Math.sin((x * 0.22 - y * 0.28) + 0.5) * 0.08;
    if (x > 40 && y > 54) l -= 0.18;
    if (isCuff) {
      l = 0.48 + (42 - x) * 0.005 + knitRib(x, y, true) - (distToSeg(x, y, 20, 72, 43, 82) < 2.2 ? 0.14 : 0);
      if (Math.abs(distToSeg(x, y, 20, 72, 43, 82) - 9.2) < 1.1) l -= 0.16;
    } else {
      l += pique(x, y);
    }
    if (dEdge < 1.8 && y < 56) l += 0.1;
    if (along > 32 && y > 62) l -= 0.1;
    // Dark inner opening shadow near sleeve tip underside
    if (distToSeg(x, y, 22, 74, 42, 82) < 2.8) l -= 0.18;
    return pick(BLUE, l, x, y, 0.075);
  }, 2);

  paintPoly(sleeveR, (x, y) => {
    const isCuff = distToSeg(x, y, 144, 72, 121, 82) < 9.5;
    let l = 0.46 - (y - 26) * 0.0055 - (x - 114) * 0.005;
    if (y < 46 && x < 134) l += 0.14 * (1 - (y - 26) / 20);
    l += Math.sin((-x * 0.22 - y * 0.28) + 1.2) * 0.075;
    if (x < 124 && y > 54) l -= 0.17;
    if (isCuff) {
      l = 0.34 - (x - 122) * 0.004 + knitRib(x, y, true);
      if (Math.abs(distToSeg(x, y, 144, 72, 121, 82) - 9.2) < 1.1) l -= 0.14;
    } else {
      l += pique(x, y);
    }
    if (distToSeg(x, y, 142, 74, 122, 82) < 2.8) l -= 0.16;
    return pick(BLUE, l, x, y, 0.075);
  }, 3);

  // 3. Main torso with sculpted shoulder slope, drape folds, bottom stitched hem, and side vents
  paintPoly(body, (x, y) => {
    const nx = (x - 82) / 38;
    const ny = (y - 22) / 118;
    // Cylinder base lighting from top-left
    let l = 0.64 - nx * 0.24 - ny * 0.24 - Math.abs(nx) * 0.14;
    // Gentle sunlit chest swell
    const chest = Math.exp(-((x - 71) ** 2 / 580 + (y - 54) ** 2 / 460));
    l += chest * 0.16;
    // Soft vertical drape folds emerging under chest and toward hem
    const foldWave = Math.sin(nx * 9.5 + Math.sin(ny * 4.5) * 0.8 + 0.4) * (0.045 + 0.08 * clamp(ny - 0.15, 0, 1));
    l += foldWave;
    // Armhole fold shadow on both sides
    const armL = Math.exp(-((x - 49) ** 2 / 36 + (y - 66) ** 2 / 260));
    const armR = Math.exp(-((x - 115) ** 2 / 44 + (y - 66) ** 2 / 280));
    l -= (armL * 0.26 + armR * 0.30);
    // Cast shadow from collar flaps
    if (y > 38 && y < 56 && x > 50 && x < 114) {
      const dcL = distToSeg(x, y, 52, 36, 79, 44);
      const dcR = distToSeg(x, y, 112, 36, 85, 44);
      if (dcL < 6.5 && y > 37) l -= (1 - dcL / 6.5) * 0.24;
      if (dcR < 6.5 && y > 37) l -= (1 - dcR / 6.5) * 0.26;
    }
    // Bottom double-stitched hem
    if (y >= 131) {
      if (y === 131 || y === 132) l -= 0.14;
      else if (y === 133) l += 0.07;
      else if (y === 134 && (x % 3 === 0)) l -= 0.11;
      if (y > 136) l -= 0.16;
    }
    // Side vent notches
    if (y >= 127 && (x <= 50 || x >= 112)) {
      if (Math.abs(x - 49) < 1.2 || Math.abs(x - 113) < 1.2) l -= 0.28;
    }
    // Shoulder seam highlight & stitch
    if (y < 36 && (Math.abs(distToSeg(x, y, 42, 32, 55, 24)) < 1.4 || Math.abs(distToSeg(x, y, 122, 32, 109, 24)) < 1.4)) {
      l += 0.08;
    }
    // Armhole seam line
    const segArmL = distToSeg(x, y, 54, 24, 46, 79);
    const segArmR = distToSeg(x, y, 110, 24, 118, 79);
    if (Math.abs(segArmL - 1.2) < 1.0) l -= 0.16;
    if (Math.abs(segArmR - 1.2) < 1.0) l -= 0.18;
    if (Math.abs(segArmL - 2.6) < 0.8) l += 0.07;
    l += pique(x, y);
    return pick(BLUE, l, x, y, 0.075);
  }, 1);

  // Subtle embroidered chest crest (wearer's left / viewer's right)
  const crest = [[98, 56], [103, 56], [104, 60], [100.5, 63.5], [97, 60]];
  for (let y = 55; y <= 65; y++) {
    for (let x = 96; x <= 106; x++) {
      if (inside(crest, x + 0.5, y + 0.5)) {
        const isEdge = distPolyEdge(crest, x + 0.5, y + 0.5) < 1.0;
        base[y * N + x] = isEdge ? WHITE[1] : (x + y < 160 ? WHITE[4] : WHITE[2]);
      } else if (inside(crest, x - 0.5, y - 0.5)) {
        base[y * N + x] = BLUE[1];
      }
    }
  }

  // 4. Inner neckband with subtle size tag
  paintPoly(neckBack, (x, y) => {
    const ny = (y - 18) / 28;
    let l = 0.34 - (x - 62) * 0.004 + ny * 0.16 + knitRib(x, y, false) * 0.6;
    if (y > 26 && y < 32 && x >= 76 && x <= 88) {
      return (x === 76 || x === 88 || y === 27 || y === 31) ? WHITE[1] : (y === 29 && x > 78 && x < 86 ? BLUE[4] : WHITE[3]);
    }
    if (y > 35) l -= 0.18;
    return pick(INNER, l, x, y, 0.07);
  }, 4);

  // 5. Front placket with stitched border & pearlescent buttons
  paintPoly(placket, (x, y) => {
    let l = 0.56 - (x - 75) * 0.011 - (y - 42) * 0.003;
    if (x === 75 || x === 88) l = 0.16;
    else if (x === 76) l = 0.72;
    else if (x === 77 && (y % 3 === 0)) l -= 0.08;
    else if (x === 86 && (y % 3 === 0)) l -= 0.10;
    else if (x === 87) l -= 0.16;
    if (y === 76) l = 0.18;
    if (y === 74 && x > 76 && x < 87) l -= 0.08; // horizontal box stitch
    if (x > 82 && y > 43 && y < 74) l -= 0.05;
    l += pique(x, y) * 0.6;
    return pick(BLUE, l, x, y, 0.06);
  }, 1);

  // Placket drop shadow to right and bottom
  for (let y = 43; y <= 78; y++) {
    for (let x = 89; x <= 91; x++) {
      if (occ[y * N + x]) base[y * N + x] = BLUE[x === 89 ? 1 : 2];
    }
  }
  for (let x = 76; x <= 90; x++) {
    if (occ[77 * N + x]) base[77 * N + x] = BLUE[1];
    if (occ[78 * N + x]) base[78 * N + x] = BLUE[2];
  }

  // Two crisp pearl buttons
  for (const by of [53, 66]) {
    const bx = 82;
    for (let y = by - 4; y <= by + 4; y++) {
      for (let x = bx - 4; x <= bx + 4; x++) {
        const d = Math.hypot(x - bx, y - by);
        if (d <= 3.7) {
          let l = 0.78 - (x - bx) * 0.11 - (y - by) * 0.12;
          if (d > 2.8) l -= 0.25;
          if (d < 1.1 && ((x === bx - 1 && y === by) || (x === bx + 1 && y === by))) l = 0.18;
          if (x === bx - 1 && y === by - 1) l = 0.98;
          base[y * N + x] = pick(WHITE, l, x, y, 0.04);
        } else if (d <= 4.7 && x >= bx && y >= by) {
          base[y * N + x] = BLUE[1];
        }
      }
    }
  }

  // 6. Sculpted folded collar flaps (with knitted edge ridge & crisp shadow crease)
  paintPoly(collarL, (x, y) => {
    const dEdge = distPolyEdge(collarL, x + 0.5, y + 0.5);
    let l = 0.72 - (y - 23) * 0.008 - (x - 53) * 0.005 + knitRib(x, y, true) * 0.7;
    if (dEdge < 2.2) l -= 0.14;
    if (distToSeg(x, y, 52, 35, 68, 48) < 2.2) l -= 0.12;
    if (distToSeg(x, y, 56, 25, 76, 40) < 3.0) l += 0.15;
    if (y > 41 && x > 65) l -= 0.18;
    return pick(BLUE, l, x, y, 0.07);
  }, 4);
  paintPoly(collarR, (x, y) => {
    const dEdge = distPolyEdge(collarR, x + 0.5, y + 0.5);
    let l = 0.60 - (y - 23) * 0.008 - (x - 86) * 0.006 + knitRib(x, y, true) * 0.7;
    if (dEdge < 2.2) l -= 0.16;
    if (distToSeg(x, y, 112, 35, 96, 48) < 2.2) l -= 0.14;
    if (distToSeg(x, y, 108, 25, 88, 40) < 3.0) l += 0.12;
    if (y > 41 && x < 98) l -= 0.16;
    return pick(BLUE, l, x, y, 0.07);
  }, 4);

  // Subtle crisp collar underside crease lines
  for (let i = 0; i <= 26; i++) {
    const lx = Math.round(52 + i * 0.62), ly = Math.round(37 + i * 0.48);
    if (lx > 5 && ly < N - 5) base[ly * N + lx] = OUT_D;
    const rx = Math.round(112 - i * 0.62), ry = Math.round(37 + i * 0.48);
    if (rx < N - 5 && ry < N - 5) base[ry * N + rx] = OUT_D;
  }

  // Selective colored outline around full polo silhouette
  outlineLayer(base, occ, OUT_D, OUT_M, OUT_L, 52);

  // Subtle 1px bottom shadow reinforce (read-only pass over occ)
  const extraBot = [];
  for (let y = 136; y < 142; y++) {
    for (let x = 42; x < 122; x++) {
      const i = y * N + x;
      if (!occ[i] && occ[i - N] && !occ[i + N]) extraBot.push(i);
    }
  }
  for (const i of extraBot) { base[i] = OUT_D; occ[i] = 1; }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    // Gentle diagonal breeze wave across hem, cuffs, and subtle bob
    const bob = Math.round(Math.sin(ph) * 1.4);
    for (let y = 6; y < N - 6; y++) {
      const hemF = clamp((y - 76) / 64, 0, 1);
      const sleeveF = y > 40 && y < 90 ? Math.sin((y - 40) / 50 * Math.PI) : 0;
      const swayX = Math.sin(ph - y * 0.055) * (3.6 * hemF * hemF);
      const breath = Math.sin(ph * 2 - 0.5) * 0.7;

      for (let x = 6; x < N - 6; x++) {
        let sx = x - swayX;
        let sy = y - bob;

        // Collar tip & sleeve hem ripple
        if (y < 54 && y > 28) {
          const tipL = Math.exp(-((x - 66) ** 2 / 140 + (y - 46) ** 2 / 48));
          const tipR = Math.exp(-((x - 98) ** 2 / 140 + (y - 46) ** 2 / 48));
          sy -= (tipL * Math.sin(ph + 0.6) + tipR * Math.sin(ph + 1.2)) * 1.5;
        }
        if (x < 46 && sleeveF > 0) {
          const fL = clamp((46 - x) / 26, 0, 1);
          sy -= Math.sin(ph - x * 0.09) * 2.1 * fL * sleeveF;
          sx -= Math.sin(ph + 0.4) * 1.1 * fL * sleeveF;
        } else if (x > 118 && sleeveF > 0) {
          const fR = clamp((x - 118) / 26, 0, 1);
          sy -= Math.sin(ph - x * 0.09 + 0.7) * 2.1 * fR * sleeveF;
          sx += Math.sin(ph + 0.8) * 1.1 * fR * sleeveF;
        }
        // Subtle billowing curve along bottom edge
        if (y > 96) {
          sy -= Math.sin(ph * 2 - x * 0.075) * 1.4 * hemF + breath * hemF;
        }

        const ix = Math.round(sx);
        const iy = Math.round(sy);
        if (ix >= 2 && ix < N - 2 && iy >= 2 && iy < N - 2) {
          const c = base[iy * N + ix];
          if (c) out[y * N + x] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_polo_shirt_hi;
},
function(){
const cloth_pleated_skirt_hi = (() => {
  // チェックのスカート 12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  }
  function scaleCol(rgb, m) {
    // Cool shift in dark shadows, slight warm lift in light
    const r = rgb[0] * m + (m < 0.7 ? -6 * (0.7 - m) : 8 * (m - 0.7));
    const g = rgb[1] * m;
    const b = rgb[2] * m + (m < 0.7 ? 14 * (0.7 - m) : 4 * (m - 0.7));
    return pack(r, g, b);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  // Base tartan RGB colors
  const NAVY = [24, 38, 78];
  const RED = [192, 34, 48];
  const RED_DEEP = [132, 22, 42];
  const GOLD = [235, 186, 62];
  const CREAM = [244, 234, 206];
  const DARK_LINING = [18, 22, 44];
  const OUT_D = hex("#12152c"), OUT_M = hex("#262244"), OUT_L = hex("#3d3664");

  // Pre-packed base tartan RGB lookup table (P x P) for zero inner-loop allocation
  const TARTAN_P = 34;
  const tartanR = new Uint8Array(TARTAN_P * TARTAN_P);
  const tartanG = new Uint8Array(TARTAN_P * TARTAN_P);
  const tartanB = new Uint8Array(TARTAN_P * TARTAN_P);
  for (let mv = 0; mv < TARTAN_P; mv++) {
    const vRed = mv >= 8 && mv < 22;
    const vRedThin = (mv >= 3 && mv < 5) || (mv >= 25 && mv < 27);
    const vGold = mv >= 14 && mv < 16;
    const vWhite = mv >= 30 && mv < 31;
    for (let mu = 0; mu < TARTAN_P; mu++) {
      const uRed = mu >= 8 && mu < 22;
      const uRedThin = (mu >= 3 && mu < 5) || (mu >= 25 && mu < 27);
      const uGold = mu >= 14 && mu < 16;
      const uWhite = mu >= 30 && mu < 31;
      let col = NAVY;
      if (uRed && vRed) col = RED;
      else if (uRed || vRed) col = RED_DEEP;
      if (uRedThin && vRedThin) col = RED;
      else if ((uRedThin || vRedThin) && col === NAVY) col = RED_DEEP;
      if (uGold && vGold) col = [250, 214, 102];
      else if (uGold || vGold) col = GOLD;
      if (uWhite && vWhite) col = [255, 248, 226];
      else if (uWhite || vWhite) col = CREAM;
      const idx = mv * TARTAN_P + mu;
      tartanR[idx] = col[0];
      tartanG[idx] = col[1];
      tartanB[idx] = col[2];
    }
  }
  function tartanPacked(u, v, x, y, shadeQ) {
    const mu = ((u | 0) % TARTAN_P + TARTAN_P) % TARTAN_P;
    const mv = ((v | 0) % TARTAN_P + TARTAN_P) % TARTAN_P;
    const idx = mv * TARTAN_P + mu;
    const twill = (((x + y) & 3) < 2) ? 1.03 : 0.96;
    const m = shadeQ * twill;
    const darkShift = m < 0.7 ? (0.7 - m) : 0;
    const lightShift = m >= 0.7 ? (m - 0.7) : 0;
    const r = clamp((tartanR[idx] * m - 6 * darkShift + 8 * lightShift) | 0, 0, 255);
    const g = clamp((tartanG[idx] * m) | 0, 0, 255);
    const b = clamp((tartanB[idx] * m + 14 * darkShift + 4 * lightShift) | 0, 0, 255);
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  // Geometry parameters: 7 sculptural knife pleats fanning downward
  const NUM_PLEATS = 7;
  const TOP_Y = 23;
  const WAIST_BOT_Y = 44;
  const HEM_BASE_Y = 136;

  // Pre-allocate reusable per-frame scratch buffers
  const occ = new Uint8Array(N * N);
  const colBuf = new Uint32Array(N * N);

  function renderFrame(frame) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);
    occ.fill(0);

    // Subtle overall float and breeze wave parameters
    const bob = Math.sin(ph) * 1.4;

    // 1. Back waistband inside edge peek (shows depth of ring)
    const yTopA = Math.round(TOP_Y - 3 + bob);
    const yTopB = Math.round(TOP_Y + 6 + bob);
    for (let y = yTopA; y <= yTopB; y++) {
      const t = (y - (TOP_Y - 3 + bob)) / 9;
      const halfW = 36 + t * 2;
      const dy = (y - (TOP_Y + 2 + bob)) / 5.5;
      for (let x = Math.round(82 - halfW); x <= Math.round(82 + halfW); x++) {
        const dx = (x - 82) / 37;
        if (dx * dx + dy * dy > 1.04) continue;
        const lum = 0.43 + (1 - Math.abs(x - 82) / 40) * 0.12;
        const i = y * N + x;
        colBuf[i] = scaleCol(NAVY, lum);
        occ[i] = 1;
      }
    }

    // 2. Underskirt dark shadow lining visible along scalloped gaps beneath pleats
    for (let y = 108; y <= 145; y++) {
      const ty = (y - WAIST_BOT_Y - bob) / (HEM_BASE_Y - WAIST_BOT_Y);
      if (ty < 0.65) continue;
      const hw = 37 + ty * 25.5;
      const cx = 82 + Math.sin(ph - ty * 2.1) * 4.2 * ty * ty;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        if (x < 4 || x >= N - 4) continue;
        const u = (x - cx) / hw;
        const backHem = HEM_BASE_Y + bob + 4.5 - Math.abs(u) * 3.8 + Math.sin(ph + u * 3.1) * 2.1;
        if (y <= backHem && y >= backHem - 13) {
          const i = y * N + x;
          colBuf[i] = scaleCol(DARK_LINING, 0.55 - u * 0.15 + (((x + y) & 1) ? 0.04 : -0.04));
          occ[i] = 1;
        }
      }
    }

    // 3. Sculptural knife pleats with warped plaid texture & dynamic breeze billowing
    const yStart = Math.round(WAIST_BOT_Y + bob - 2);
    for (let y = yStart; y <= 145; y++) {
      const rawT = (y - (WAIST_BOT_Y + bob)) / (HEM_BASE_Y - WAIST_BOT_Y);
      if (rawT < -0.04 || rawT > 1.08) continue;
      const t = clamp(rawT, 0, 1.08);
      const flare = t * (0.94 + 0.06 * t);
      const hw = 37 + flare * 28.5;
      const invHw = 1 / hw;
      const cx = 82 + Math.sin(ph - t * 2.2) * (5.2 * flare);
      const xa = Math.max(4, Math.floor(cx - hw));
      const xb = Math.min(N - 5, Math.ceil(cx + hw));
      const rowOff = y * N;
      const waistAO = t < 0.09 ? (0.68 + t * 3.55) : 1;
      const baseTexV = t * 92;
      const phTerm = ph - t * 1.4;
      const bayRow = (y & 3) << 2;

      for (let x = xa; x <= xb; x++) {
        const u = (x - cx) * invHw;
        if (u < -1 || u > 1) continue;
        const pf = (u + 1) * 3.5;
        const pIdx = pf | 0;
        const pLoc = pf - pIdx;
        const pleatPhase = phTerm + pIdx * 0.52;
        const pleatLift = Math.sin(pleatPhase) * 2.6 * flare;
        const hemCurve = HEM_BASE_Y + bob + 2.5 - u * u * 7.2
          + (pLoc < 0.72 ? (pLoc - 0.36) * 2.6 : -2.2) + pleatLift;
        if (y > hemCurve) continue;

        const isFold = pLoc >= 0.74;
        const ridge = isFold
          ? 0.24 + (1 - pLoc) * 0.54
          : 0.68 + Math.sin(pLoc * 4.245) * 0.26 - pLoc * 0.14;
        let shade = ridge * (1.06 - u * 0.22 - t * 0.08) * waistAO;
        shade += Math.sin(pleatPhase + 0.5) * 0.07 * flare;
        if (pLoc > 0.695 && pLoc < 0.785) shade *= 0.52;
        else if (pLoc > 0.02 && pLoc < 0.09) shade += 0.12;
        if (y > hemCurve - 1.5) shade *= 0.72;
        else if (y > hemCurve - 4.2 && y <= hemCurve - 2.2 && ((x & 3) !== 0)) shade *= 0.88;

        const texU = pIdx * 16.5 + (isFold ? 10.5 + (pLoc - 0.74) * 14 : pLoc * 14.5) + u * 5.0;
        const texV = baseTexV + (isFold ? 4 : 0) - pleatLift * 0.5;
        const bay = (B4[bayRow | (x & 3)] + 0.5) * 0.0625 - 0.5;
        const q = Math.round(clamp(shade + bay * 0.055, 0.22, 1.24) * 10) * 0.1;
        const i = rowOff + x;
        colBuf[i] = tartanPacked(texU, texV, x, y, q);
        occ[i] = 1;
      }
    }

    // 4. Sculpted fitted waistband with plaid band, stitching & tiny brass button
    const wbA = Math.round(TOP_Y + bob), wbB = Math.round(WAIST_BOT_Y + bob);
    for (let y = wbA; y <= wbB; y++) {
      const ty = (y - (TOP_Y + bob)) / (WAIST_BOT_Y - TOP_Y);
      const halfW = 36 + ty * 2.2;
      const rowOff = y * N;
      const bayRow = (y & 3) << 2;
      for (let x = Math.round(82 - halfW); x <= Math.round(82 + halfW); x++) {
        const u = (x - 82) / halfW;
        const curveOff = (1 - u * u) * 3.0;
        if (y < TOP_Y + bob + curveOff * 0.55 || y > WAIST_BOT_Y + bob + curveOff * 0.75) continue;
        let shade = 0.96 - u * 0.24 - Math.abs(u) * 0.14;
        if (ty < 0.14) shade += 0.12;
        if (ty > 0.84) shade *= 0.76;
        if ((Math.abs(ty - 0.18) < 0.055 || Math.abs(ty - 0.80) < 0.055) && ((x & 3) < 2)) shade *= 0.74;
        if (Math.abs(u) < 0.03) shade *= 0.88;
        const bd = Math.hypot(x - 95, y - (TOP_Y + bob + 11));
        const i = rowOff + x;
        if (bd <= 2.6) {
          colBuf[i] = bd < 1.2 ? hex("#fff0a8") : hex("#b88224");
        } else {
          const bay = (B4[bayRow | (x & 3)] + 0.5) * 0.0625 - 0.5;
          const q = Math.round(clamp(shade + bay * 0.05, 0.25, 1.22) * 10) * 0.1;
          colBuf[i] = tartanPacked(u * 56 + 18, ty * 24 + 5, x, y, q);
        }
        occ[i] = 1;
      }
    }

    // 5. Selective colored outline & subtle underside thickness
    for (let y = 16; y < 148; y++) {
      const rowOff = y * N;
      for (let x = 10; x < N - 10; x++) {
        const i = rowOff + x;
        if (occ[i]) { out[i] = colBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = (y > 106 || x > 116 || occ[i - N]) ? OUT_D : y < 38 ? OUT_L : OUT_M;
        }
      }
    }
    for (let y = 110; y < 148; y++) {
      const rowOff = y * N;
      for (let x = 16; x < N - 16; x++) {
        const i = rowOff + x;
        if (!out[i] && occ[i - N] && !occ[i + N]) out[i] = OUT_D;
      }
    }
  }

  return function(frame = 0) {
    renderFrame(frame);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_pleated_skirt_hi;
},
function(){
const cloth_trench_coat_hi = (() => {
  // ベージュのコート 12fps・48コマ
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
  function dSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function dEdge(pts, x, y) {
    let m = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const d = dSeg(x, y, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (d < m) m = d;
    }
    return m;
  }

  const BEIGE = ["#3e2b1d", "#553b27", "#6f4f35", "#8a6646", "#a67e58", "#bf986f", "#d5b288", "#e8cb9f", "#f5e1be"].map(hex);
  const LINING = ["#2d1f16", "#422e21", "#5c402d", "#74523b"].map(hex);
  const HORN = ["#1a100c", "#321f16", "#4f3324", "#744e36", "#a37a58"].map(hex);
  const BRASS = ["#5a3812", "#8e5c1c", "#c68e2e", "#e8bc52", "#fff0a8"].map(hex);
  const OUT_D = hex("#261810"), OUT_M = hex("#3e2a1b"), OUT_L = hex("#5c4029");

  function gabardine(x, y) {
    const twill = (((x + y) % 3) === 0 ? -0.025 : 0.018);
    const n = (vnoise(x * 0.16, y * 0.16) - 0.5) * 0.055;
    return twill + n;
  }

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const tailLayer = new Uint32Array(N * N);
  const tailOcc = new Uint8Array(N * N);

  function fillPoly(buf, mask, pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(N - 5, Math.ceil(x1)); y1 = Math.min(N - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(pts, x + 0.5, y + 0.5)) continue;
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        buf[i] = c;
        mask[i] = 1;
      }
    }
  }
  function drawButton(buf, cx, cy, r) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 2); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 2); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) {
          let l = 0.62 - (x - cx) * 0.14 - (y - cy) * 0.16;
          if (d > r - 0.9) l -= 0.25;
          if (x === Math.round(cx - 1) && y === Math.round(cy - 1)) l = 0.96;
          if ((x === Math.round(cx) && Math.abs(y - cy) < 1.2)) l = 0.22;
          buf[y * N + x] = pick(HORN, l, x, y, 0.04);
        } else if (d <= r + 1.1 && x >= cx - 0.5 && y >= cy - 0.5) {
          buf[y * N + x] = BEIGE[1];
        }
      }
    }
  }

  // Geometry in native 164x164 space
  const backHem = [[46, 134], [118, 134], [122, 146], [42, 146]];
  const sleeveL = [[50, 26], [33, 40], [27, 94], [26, 108], [46, 111], [49, 76], [53, 52]];
  const sleeveR = [[114, 26], [131, 40], [137, 94], [138, 108], [118, 111], [115, 76], [111, 52]];
  const torso = [
    [52, 24], [67, 17], [97, 17], [112, 24],
    [116, 48], [114, 72], [118, 96], [124, 140],
    [114, 145], [82, 147], [48, 145], [40, 140], [46, 96], [50, 72], [48, 48]
  ];
  const neckIn = [[64, 18], [82, 15], [100, 18], [97, 36], [82, 48], [67, 36]];
  const lapelL = [[63, 18], [72, 24], [81, 49], [68, 56], [62, 46], [56, 36], [60, 25]];
  const lapelR = [[101, 18], [92, 24], [83, 49], [96, 56], [102, 46], [108, 36], [104, 25]];
  const collarStand = [[61, 18], [82, 14], [103, 18], [99, 25], [82, 23], [65, 25]];
  const gunFlap = [[88, 25], [113, 30], [116, 50], [92, 53], [88, 46]];
  const epL = [[49, 28], [61, 21], [63, 27], [51, 34]];
  const epR = [[115, 28], [103, 21], [101, 27], [113, 34]];

  // 1. Back inner skirt peek
  fillPoly(base, occ, backHem, (x, y) => {
    const l = 0.28 + (1 - Math.abs(x - 82) / 42) * 0.16 + gabardine(x, y);
    return pick(LINING, l, x, y, 0.08);
  });

  // 2. Sleeves with gathered cuff straps
  fillPoly(base, occ, sleeveL, (x, y) => {
    const nx = (x - 37) / 14;
    let l = 0.62 - nx * 0.14 - (y - 28) * 0.0028 + Math.sin(y * 0.18 + x * 0.08) * 0.055;
    if (y < 52 && x < 44) l += 0.12;
    if (x > 44) l -= 0.16;
    // Elbow crease shadow
    if (y > 68 && y < 79) l -= Math.exp(-((y - 73) ** 2) / 14) * 0.16;
    // Cuff strap band near y=94..101
    if (y >= 94 && y <= 101) {
      l = 0.64 - nx * 0.16 + (y === 94 || y === 101 ? -0.18 : y === 95 ? 0.1 : 0);
      if (x >= 31 && x <= 36 && y >= 95 && y <= 100) {
        return (x === 31 || x === 36 || y === 95 || y === 100) ? BRASS[3] : BEIGE[3];
      }
    } else if (y > 101) {
      l -= 0.08;
    }
    l += gabardine(x, y);
    return pick(BEIGE, l, x, y, 0.075);
  });

  fillPoly(base, occ, sleeveR, (x, y) => {
    const nx = (x - 127) / 14;
    let l = 0.44 - nx * 0.14 - (y - 28) * 0.0028 + Math.sin(y * 0.18 - x * 0.08) * 0.055;
    if (x < 120) l -= 0.18;
    if (y > 68 && y < 79) l -= Math.exp(-((y - 73) ** 2) / 14) * 0.16;
    if (y >= 94 && y <= 101) {
      l = 0.48 - nx * 0.14 + (y === 94 || y === 101 ? -0.18 : y === 95 ? 0.1 : 0);
      if (x >= 127 && x <= 132 && y >= 95 && y <= 100) {
        return (x === 127 || x === 132 || y === 95 || y === 100) ? BRASS[2] : BEIGE[2];
      }
    } else if (y > 101) {
      l -= 0.09;
    }
    l += gabardine(x, y);
    return pick(BEIGE, l, x, y, 0.075);
  });

  // 3. Main coat body with center overlap placket, waist gathers, welt pockets & deep hem folds
  fillPoly(base, occ, torso, (x, y) => {
    const nx = (x - 82) / 38;
    const ny = (y - 18) / 130;
    let l = 0.62 - nx * 0.22 - ny * 0.14 - Math.abs(nx) * 0.13;
    // Soft drape pleats emerging below the waist belt (y > 76)
    if (y > 74) {
      const ft = clamp((y - 74) / 70, 0, 1);
      l += Math.sin(nx * 10.5 + 0.6) * (0.04 + 0.10 * ft);
      // Center-front coat overlap seam shadow
      const seamX = 82 + (y - 74) * 0.04;
      if (x > seamX && x < seamX + 2.4) l -= 0.26;
      else if (x >= seamX - 1.5 && x <= seamX) l += 0.07;
    } else {
      // Upper chest double-breasted front panel edge
      if (x > 82 && x < 84) l -= 0.16;
      // Waist cinch compression creases
      if (y > 60 && y < 74) l += Math.sin((x - 52) * 0.42) * 0.08 * ((y - 60) / 14);
    }
    // Cast shadow beneath waist belt
    if (y >= 77 && y <= 83) l -= (1 - (y - 77) / 6) * 0.24;
    if (y >= 64 && y <= 68) l -= 0.12;
    // Side body shadow adjacent to arms
    if (y > 38 && y < 104 && (x < 53 || x > 111)) l -= 0.14;
    // Lower skirt bottom hem stitch & dark edge
    if (y > 139) l -= 0.12;
    if (Math.abs(y - 140) < 1.2 && ((x & 3) < 2)) l -= 0.09;
    // Slanted hip welt pockets
    const pL = dSeg(x, y, 52, 92, 66, 108);
    const pR = dSeg(x, y, 112, 92, 98, 108);
    if (pL < 2.2) l = (y < 100 && pL < 1.2) ? 0.22 : l - 0.16;
    if (pR < 2.2) l = (y < 100 && pR < 1.2) ? 0.20 : l - 0.18;
    // Left-side belt flap drop shadow
    if (x > 63 && x < 80 && y > 80 && y < 118) {
      l -= 0.08 * Math.exp(-((x - 71) ** 2 / 70));
    }
    l += gabardine(x, y);
    return pick(BEIGE, l, x, y, 0.075);
  });

  // 4. Inner lining neck cavity
  fillPoly(base, occ, neckIn, (x, y) => {
    let l = 0.28 + (1 - Math.abs(x - 82) / 18) * 0.18 + (x < 82 ? 0.06 : -0.05);
    if (y > 26 && y < 32 && x >= 76 && x <= 88) {
      return (y === 27 || y === 31 || x === 76 || x === 88) ? BEIGE[4] : BEIGE[6];
    }
    return pick(LINING, l, x, y, 0.07);
  });

  // 5. Right shoulder storm/gun flap
  fillPoly(base, occ, gunFlap, (x, y) => {
    const de = dEdge(gunFlap, x, y);
    let l = 0.56 - (x - 88) * 0.008 - (y - 25) * 0.005 + gabardine(x, y);
    if (de < 2.0) l -= 0.14;
    if (y > 49) l -= 0.14;
    return pick(BEIGE, l, x, y, 0.07);
  });
  for (let y = 51; y <= 55; y++) {
    for (let x = 90; x <= 115; x++) {
      if (occ[y * N + x]) base[y * N + x] = BEIGE[2];
    }
  }

  // 6. Standing collar & notched lapels
  fillPoly(base, occ, collarStand, (x, y) => {
    let l = 0.68 - (x - 62) * 0.005 + gabardine(x, y);
    if (dEdge(collarStand, x, y) < 1.6) l -= 0.14;
    return pick(BEIGE, l, x, y, 0.07);
  });
  fillPoly(base, occ, lapelL, (x, y) => {
    const de = dEdge(lapelL, x, y);
    let l = 0.74 - (x - 56) * 0.005 - (y - 18) * 0.004 + gabardine(x, y);
    if (de < 1.7) l -= 0.16;
    if (dSeg(x, y, 60, 25, 79, 48) < 2.5) l += 0.12;
    return pick(BEIGE, l, x, y, 0.07);
  });
  fillPoly(base, occ, lapelR, (x, y) => {
    const de = dEdge(lapelR, x, y);
    let l = 0.58 - (x - 84) * 0.005 - (y - 18) * 0.004 + gabardine(x, y);
    if (de < 1.7) l -= 0.16;
    if (dSeg(x, y, 104, 25, 85, 48) < 2.5) l += 0.10;
    return pick(BEIGE, l, x, y, 0.07);
  });
  // Epaulettes with tiny buttons
  fillPoly(base, occ, epL, (x, y) => pick(BEIGE, 0.70 - dSeg(x, y, 49, 28, 61, 21) * 0.02 + gabardine(x, y), x, y, 0.06));
  fillPoly(base, occ, epR, (x, y) => pick(BEIGE, 0.54 - dSeg(x, y, 115, 28, 103, 21) * 0.02 + gabardine(x, y), x, y, 0.06));
  drawButton(base, 59, 26, 2.2);
  drawButton(base, 105, 26, 2.2);

  // Double-breasted horn buttons (2 columns x 3 rows)
  for (const by of [54, 66, 89]) {
    drawButton(base, 72, by, 3.2);
    drawButton(base, 92, by, 3.2);
  }
  drawButton(base, 72, 102, 3.2);
  drawButton(base, 92, 102, 3.2);

  // 7. Waist belt with stitched rows, belt loops & beveled brass buckle
  for (let y = 69; y <= 78; y++) {
    for (let x = 47; x <= 117; x++) {
      const droop = Math.round(Math.sin((x - 47) / 70 * Math.PI) * 2.2);
      const yy = y + droop;
      if (yy < 6 || yy >= N - 6) continue;
      let l = 0.68 - (x - 47) / 70 * 0.24;
      if (y === 69 || y === 78) l -= 0.22;
      else if (y === 70 || y === 71) l += 0.12;
      if ((y === 71 || y === 76) && ((x & 3) < 2)) l -= 0.08;
      // Belt loops
      if (Math.abs(x - 56) < 2 || Math.abs(x - 108) < 2) l -= 0.10;
      l += gabardine(x, yy);
      base[yy * N + x] = pick(BEIGE, l, x, yy, 0.07);
      occ[yy * N + x] = 1;
    }
  }
  // Ornate beveled square brass buckle
  for (let y = 69; y <= 82; y++) {
    for (let x = 75; x <= 89; x++) {
      const isBorder = x <= 77 || x >= 87 || y <= 71 || y >= 80;
      const isProng = Math.abs(x - 82) <= 1 && y >= 72 && y <= 79;
      if (isBorder) {
        let l = 0.80 - (x - 75) * 0.025 - (y - 69) * 0.025;
        if (x === 75 || y === 69) l = 0.96;
        if (x === 89 || y === 82) l = 0.25;
        base[y * N + x] = pick(BRASS, l, x, y, 0.04);
      } else if (isProng) {
        base[y * N + x] = x === 81 ? BRASS[4] : BRASS[2];
      } else {
        base[y * N + x] = BEIGE[x < 81 ? 3 : 2];
      }
      occ[y * N + x] = 1;
    }
  }

  // 8. Hanging knotted belt sash tails (animated separately so they flutter!)
  const tailA = [[74, 78], [67, 86], [62, 114], [70, 121], [75, 92], [80, 79]];
  const tailB = [[78, 80], [74, 96], [73, 126], [82, 129], [83, 98], [84, 80]];
  fillPoly(tailLayer, tailOcc, tailA, (x, y) => {
    const de = dEdge(tailA, x, y);
    let l = 0.68 - (y - 78) * 0.004 - (x - 62) * 0.006 + gabardine(x, y);
    if (de < 1.5) l -= 0.16;
    return pick(BEIGE, l, x, y, 0.06);
  });
  fillPoly(tailLayer, tailOcc, tailB, (x, y) => {
    const de = dEdge(tailB, x, y);
    let l = 0.56 - (y - 80) * 0.004 - (x - 73) * 0.006 + gabardine(x, y);
    if (de < 1.5) l -= 0.18;
    return pick(BEIGE, l, x, y, 0.06);
  });

  // Selective outlines on base and tail layers
  function applyOutline(buf, mask) {
    const list = [];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          list.push(i, (y > 106 || x > 118 || mask[i - N]) ? OUT_D : y < 38 ? OUT_L : OUT_M);
        }
      }
    }
    for (let k = 0; k < list.length; k += 2) {
      buf[list[k]] = list[k + 1];
      mask[list[k]] = 1;
    }
  }
  applyOutline(base, occ);
  applyOutline(tailLayer, tailOcc);

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    const bob = Math.round(Math.sin(ph) * 1.2);
    // Base coat with breezy flared lower hem wave
    for (let y = 6; y < N - 6; y++) {
      const ft = clamp((y - 80) / 66, 0, 1);
      const sway = Math.sin(ph - y * 0.05) * (4.4 * ft * ft);
      for (let x = 6; x < N - 6; x++) {
        let sx = x - sway;
        let sy = y - bob;
        if (y > 108) sy -= Math.sin(ph * 2 - x * 0.07) * 1.6 * ft;
        const ix = Math.round(sx), iy = Math.round(sy);
        if (ix >= 2 && ix < N - 2 && iy >= 2 && iy < N - 2) {
          const c = base[iy * N + ix];
          if (c) out[y * N + x] = c;
        }
      }
    }
    // Floating belt sash tails flutter more briskly
    for (let y = 76; y < 138; y++) {
      const t = clamp((y - 78) / 52, 0, 1);
      const flutter = Math.sin(ph + 0.55 - t * 2.2) * (6.2 * t * t);
      const lift = Math.cos(ph - t * 1.6) * (1.8 * t);
      for (let x = 52; x < 96; x++) {
        const ix = Math.round(x - flutter);
        const iy = Math.round(y - bob - lift);
        if (ix >= 2 && ix < N - 2 && iy >= 2 && iy < N - 2) {
          const c = tailLayer[iy * N + ix];
          if (c) out[y * N + x] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_trench_coat_hi;
},
function(){
const cloth_pajamas_blue_hi = (() => {
  // 水色のパジャマ 12fps・48コマ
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
  function dSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function dEdge(pts, x, y) {
    let m = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const d = dSeg(x, y, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (d < m) m = d;
    }
    return m;
  }

  const SKY = ["#3c5f94", "#4f77ad", "#6591c6", "#7eace0", "#9bc4f0", "#b8daf8", "#d5ecff", "#edf7ff"].map(hex);
  const PIPE = ["#8ba5c9", "#bdd0ea", "#e2eeff", "#ffffff"].map(hex);
  const STAR_W = hex("#ffffff"), STAR_G = hex("#fff5b8"), STAR_B = hex("#cfe8ff");
  const OUT_D = hex("#263d66"), OUT_M = hex("#3a598e"), OUT_L = hex("#587db8");

  function flannel(x, y) {
    const w = ((x % 2 === 0) !== (y % 2 === 0)) ? 0.02 : -0.015;
    return w + (vnoise(x * 0.22, y * 0.22) - 0.5) * 0.05;
  }

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const starPositions = [
    [60, 56, 3.6], [104, 62, 3.8], [67, 79, 3.1], [98, 86, 3.4], [58, 92, 2.7],
    [34, 58, 3.0], [130, 62, 3.0], [32, 78, 2.5], [132, 82, 2.5],
    [64, 118, 3.2], [99, 122, 3.2], [69, 134, 2.6], [94, 134, 2.4]
  ];

  function paint(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    x0 = Math.max(4, Math.floor(x0)); y0 = Math.max(4, Math.floor(y0));
    x1 = Math.min(N - 5, Math.ceil(x1)); y1 = Math.min(N - 5, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(pts, x + 0.5, y + 0.5)) continue;
        const c = fn(x, y);
        if (!c) continue;
        const i = y * N + x;
        base[i] = c;
        occ[i] = 1;
      }
    }
  }

  function stampStar(buf, cx, cy, r, colMain, colSoft) {
    const ir = Math.ceil(r + 1);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const ax = Math.abs(dx), ay = Math.abs(dy);
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 4 || x >= N - 4 || y < 4 || y >= N - 4 || !occ[y * N + x]) continue;
        if (ax + ay <= 1.2 || (ax === 0 && ay <= r) || (ay === 0 && ax <= r)) {
          buf[y * N + x] = (ax + ay < r * 0.65) ? colMain : colSoft;
        }
      }
    }
  }

  // Pants drawn first underneath the pajama top
  const pantsL = [[53, 96], [82, 96], [80, 144], [52, 144]];
  const pantsR = [[82, 96], [111, 96], [112, 144], [84, 144]];
  paint(pantsL, (x, y) => {
    const nx = (x - 67) / 14;
    let l = 0.56 - nx * 0.16 - (y - 96) * 0.002 + Math.sin(x * 0.25) * 0.04;
    if (y < 105) l -= (1 - (y - 96) / 9) * 0.26;
    if (y >= 134 && y <= 136) return pick(PIPE, 0.72 - nx * 0.1, x, y, 0.04);
    if (y > 136) l += 0.06;
    l += flannel(x, y);
    return pick(SKY, l, x, y, 0.075);
  });
  paint(pantsR, (x, y) => {
    const nx = (x - 97) / 14;
    let l = 0.44 - nx * 0.18 - (y - 96) * 0.002 + Math.sin(x * 0.25 + 1) * 0.04;
    if (y < 105) l -= (1 - (y - 96) / 9) * 0.28;
    if (y >= 134 && y <= 136) return pick(PIPE, 0.58 - nx * 0.12, x, y, 0.04);
    if (y > 136) l += 0.04;
    l += flannel(x, y);
    return pick(SKY, l, x, y, 0.075);
  });
  // Dark shadowed crotch gap reinforcement
  for (let y = 103; y <= 144; y++) {
    const i = y * N + 82;
    if (occ[i]) { base[i] = OUT_D; base[i - 1] = SKY[0]; base[i + 1] = SKY[0]; }
  }

  // Sleeves with crisp white piping at cuffs
  const sleeveL = [[52, 26], [35, 36], [20, 74], [19, 89], [37, 94], [51, 61]];
  const sleeveR = [[112, 26], [129, 36], [144, 74], [145, 89], [127, 94], [113, 61]];
  paint(sleeveL, (x, y) => {
    const dc = dSeg(x, y, 20, 88, 37, 93);
    let l = 0.66 - (y - 26) * 0.0038 + Math.sin((x + y) * 0.16) * 0.055;
    if (x > 42 && y > 54) l -= 0.16;
    if (Math.abs(dc - 7.5) < 1.3) return pick(PIPE, 0.78, x, y, 0.04);
    if (dc < 7.5) l -= 0.04;
    l += flannel(x, y);
    return pick(SKY, l, x, y, 0.075);
  });
  paint(sleeveR, (x, y) => {
    const dc = dSeg(x, y, 144, 88, 127, 93);
    let l = 0.50 - (y - 26) * 0.0038 + Math.sin((-x + y) * 0.16) * 0.055;
    if (x < 122 && y > 54) l -= 0.18;
    if (Math.abs(dc - 7.5) < 1.3) return pick(PIPE, 0.62, x, y, 0.04);
    if (dc < 7.5) l -= 0.05;
    l += flannel(x, y);
    return pick(SKY, l, x, y, 0.075);
  });

  // Main pajama shirt torso with rounded camp collar & chest pocket
  const shirt = [
    [52, 25], [68, 19], [96, 19], [112, 25],
    [114, 58], [116, 98], [98, 102], [82, 101], [66, 102], [48, 98], [50, 58]
  ];
  paint(shirt, (x, y) => {
    const nx = (x - 82) / 34;
    const ny = (y - 20) / 82;
    let l = 0.66 - nx * 0.22 - ny * 0.14 - Math.abs(nx) * 0.10;
    l += Math.sin(nx * 8.5 + ny * 2.1) * 0.055;
    if (y > 96) {
      if (y >= 98 && y <= 100) return pick(PIPE, 0.72 - nx * 0.16, x, y, 0.04);
      l -= 0.09;
    }
    // Soft armhole creases
    if (y < 64 && (x < 54 || x > 110)) l -= 0.16;
    // White piped placket down center front
    if (Math.abs(x - 82) <= 4.2 && y >= 40) {
      if (Math.abs(x - 78) < 1.0 || Math.abs(x - 86) < 1.0) return pick(PIPE, 0.78 - (x - 78) * 0.03, x, y, 0.03);
      l = 0.64 - (x - 78) * 0.025 + flannel(x, y) * 0.6;
    }
    // Chest patch pocket on viewer's right
    if (x >= 91 && x <= 106 && y >= 55 && y <= 71) {
      if (y <= 57) return pick(PIPE, 0.76, x, y, 0.03);
      if (x === 91 || x === 106 || y === 71) return SKY[1];
      l = 0.56 - (x - 91) * 0.012 + flannel(x, y);
    }
    l += flannel(x, y);
    return pick(SKY, l, x, y, 0.075);
  });

  // Inner neck back & rounded camp collar flaps with white piping
  const neckBack = [[64, 21], [82, 18], [100, 21], [95, 34], [82, 42], [69, 34]];
  paint(neckBack, (x, y) => pick(SKY, 0.28 + (1 - Math.abs(x - 82) / 18) * 0.12 + flannel(x, y), x, y, 0.06));
  const collarL = [[57, 24], [67, 19], [81, 41], [67, 46], [55, 37], [55, 29]];
  const collarR = [[107, 24], [97, 19], [83, 41], [97, 46], [109, 37], [109, 29]];
  paint(collarL, (x, y) => {
    const de = dEdge(collarL, x, y);
    if (de < 1.8) return pick(PIPE, 0.85, x, y, 0.04);
    return pick(SKY, 0.78 - (y - 20) * 0.006 + flannel(x, y), x, y, 0.06);
  });
  paint(collarR, (x, y) => {
    const de = dEdge(collarR, x, y);
    if (de < 1.8) return pick(PIPE, 0.74, x, y, 0.04);
    return pick(SKY, 0.66 - (y - 20) * 0.006 + flannel(x, y), x, y, 0.06);
  });

  // Small white pajama buttons
  for (const by of [48, 61, 74, 87]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.7) base[(by + dy) * N + (82 + dx)] = d < 1.4 && dx <= 0 && dy <= 0 ? PIPE[3] : d > 2.0 ? PIPE[0] : PIPE[2];
        else if (d <= 3.6 && dx >= 0 && dy >= 0) base[(by + dy) * N + (82 + dx)] = SKY[1];
      }
    }
  }

  // Stamp static star pattern onto fabric (shimmered dynamically per frame)
  for (const [sx, sy, sr] of starPositions) stampStar(base, sx, sy, sr, STAR_W, STAR_B);

  // Selective colored outline
  const ol = [];
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        ol.push(i, (y > 106 || x > 116 || occ[i - N]) ? OUT_D : y < 44 ? OUT_L : OUT_M);
      }
    }
  }
  for (let k = 0; k < ol.length; k += 2) { base[ol[k]] = ol[k + 1]; occ[ol[k]] = 1; }

  function sparkle(cx, cy, r, col) {
    if (r < 1) return;
    const x = Math.round(cx), y = Math.round(cy), ir = Math.round(r);
    for (let d = -ir; d <= ir; d++) {
      if (x + d > 1 && x + d < N - 2 && y > 1 && y < N - 2) out[y * N + x + d] = Math.abs(d) <= 1 ? STAR_W : col;
      if (x > 1 && x < N - 2 && y + d > 1 && y + d < N - 2) out[(y + d) * N + x] = Math.abs(d) <= 1 ? STAR_W : col;
    }
  }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    const bob = Math.round(Math.sin(ph) * 1.8);
    for (let y = 6; y < N - 6; y++) {
      const ft = clamp((y - 54) / 90, 0, 1);
      const sway = Math.sin(ph - y * 0.045) * (3.2 * ft);
      for (let x = 6; x < N - 6; x++) {
        let sx = x - sway;
        let sy = y - bob;
        if (x < 48) sy -= Math.sin(ph + 0.5) * 2.0 * clamp((48 - x) / 28, 0, 1);
        if (x > 116) sy -= Math.sin(ph + 1.2) * 2.0 * clamp((x - 116) / 28, 0, 1);
        const ix = Math.round(sx), iy = Math.round(sy);
        if (ix >= 2 && ix < N - 2 && iy >= 2 && iy < N - 2) {
          const c = base[iy * N + ix];
          if (c) out[y * N + x] = c;
        }
      }
    }

    // Soft twinkle on printed stars and two dreamy sparkles outside silhouette
    const p1 = Math.max(0, Math.sin(ph * 2));
    const p2 = Math.max(0, Math.sin(ph * 2 + 2.1));
    const p3 = Math.max(0, Math.sin(ph * 2 + 4.2));
    sparkle(26, 36 + bob, p1 * 5.2, STAR_G);
    sparkle(136, 40 + bob, p2 * 4.5, STAR_G);
    sparkle(60, 56 + bob, p3 * 4.0, STAR_G);
    sparkle(99, 122 + bob, p1 * 3.8, STAR_G);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_pajamas_blue_hi;
},
function(){
const cloth_swim_trunks_hi = (() => {
  // 海パン水着 12fps・48コマ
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
  function dSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const OCEAN = ["#0b3c6c", "#0f5490", "#1472b2", "#1e93ce", "#37b2e6", "#64cef5", "#9be4ff"].map(hex);
  const FOAM = ["#7ccae8", "#b4e7fb", "#ddf5ff", "#ffffff"].map(hex);
  const CORD = ["#6e1524", "#a81f2c", "#d8333a", "#f25852", "#ff8e7e"].map(hex);
  const EYELET = [hex("#243146"), hex("#6e84a0"), hex("#c8dcf0")];
  const OUT_D = hex("#092448"), OUT_M = hex("#113c6e"), OUT_L = hex("#1e629c");

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const trunks = [
    [34, 30], [82, 27], [130, 30],
    [138, 66], [146, 128], [94, 136],
    [82, 98],
    [70, 136], [18, 128], [26, 66]
  ];

  // Layered rolling wave stripes across shorts
  function wavePattern(x, y) {
    const u = (x - 82) / 62;
    const w1 = 70 + Math.sin(u * 4.1 + 0.6) * 8.5 + Math.cos(u * 8.2) * 2.2;
    const w2 = 96 + Math.sin(u * 4.4 - 0.8) * 9.5 + Math.cos(u * 7.6) * 2.4;
    const w3 = 119 + Math.sin(u * 4.0 + 1.4) * 7.5;
    if (Math.abs(y - w1) < 5.4 && y < w1 + 2.8) return 2;
    if (Math.abs(y - w1 - 4.0) < 2.1) return 1;
    if (Math.abs(y - w2) < 6.0 && y < w2 + 3.2) return 2;
    if (Math.abs(y - w2 - 4.5) < 2.2) return 1;
    if (Math.abs(y - w3) < 4.5 && y < w3 + 2.2) return 2;
    // Foam bubbles
    const n = vnoise(x * 0.35, y * 0.35);
    if (n > 0.78 && Math.min(Math.abs(y - w1), Math.abs(y - w2)) < 11) return 2;
    return 0;
  }

  for (let y = 24; y <= 140; y++) {
    for (let x = 14; x <= 150; x++) {
      if (!inside(trunks, x + 0.5, y + 0.5)) continue;
      const nx = (x - 82) / 64;
      const ny = (y - 30) / 106;
      // Cylindrical dual-leg shading
      const legCenter = x < 82 ? 50 : 114;
      const lx = (x - legCenter) / 30;
      let l = 0.62 - lx * 0.16 - nx * 0.18 - ny * 0.14;
      // Soft nylon folds radiating from crotch
      l += Math.sin(Math.atan2(y - 98, x - 82) * 10 + 0.4) * 0.05;
      // Deep inner-thigh crease shadow rising from notch
      if (y > 68 && Math.abs(x - 82) < 12) l -= (1 - Math.abs(x - 82) / 12) * 0.24 * clamp((y - 68) / 28, 0, 1);

      // Gathered elastic waistband (top ~18px)
      const bandBot = 46 + (1 - nx * nx) * 2.5;
      let col;
      if (y <= bandBot) {
        const gather = Math.sin((x - 82) * 0.85) * 0.12 + (vnoise(x * 0.18, y * 0.35) - 0.5) * 0.06;
        let bl = 0.64 - nx * 0.22 + gather;
        if (y < 34) bl += 0.1;
        if (Math.abs(y - bandBot + 2) < 1.3 && ((x & 3) < 2)) bl -= 0.12;
        if (y > bandBot - 2) bl -= 0.18;
        col = pick(OCEAN, bl, x, y, 0.07);
      } else {
        // Under-band cast shadow
        if (y < bandBot + 5) l -= (1 - (y - bandBot) / 5) * 0.22;
        // Side curved white athletic piping
        const pL = dSeg(x, y, 36, 48, 22, 128);
        const pR = dSeg(x, y, 128, 48, 142, 128);
        const wp = wavePattern(x, y);
        const nylon = ((x + y) & 1 ? 0.015 : -0.015) + (vnoise(x * 0.25, y * 0.25) - 0.5) * 0.04;
        if (pL < 2.2 || pR < 2.2 || y > 130 && (x < 71 || x > 93)) {
          col = pick(FOAM, clamp(0.68 - nx * 0.24 + nylon, 0, 1), x, y, 0.05);
        } else if (wp === 2) {
          col = pick(FOAM, clamp(0.76 - nx * 0.20 + l * 0.22 + nylon, 0.25, 1), x, y, 0.06);
        } else if (wp === 1) {
          col = pick(OCEAN, l + 0.20 + nylon, x, y, 0.07);
        } else {
          col = pick(OCEAN, l + nylon, x, y, 0.075);
        }
      }
      base[y * N + x] = col;
      occ[y * N + x] = 1;
    }
  }

  // Two metal eyelets at center waistband
  for (const ex of [75, 89]) {
    const ey = 40;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        const i = (ey + dy) * N + (ex + dx);
        if (d <= 1.6) base[i] = EYELET[0];
        else if (d <= 3.3) base[i] = dx + dy < 0 ? EYELET[2] : EYELET[1];
        else if (d <= 4.3 && dx > 0 && dy > 0) base[i] = OCEAN[0];
      }
    }
  }

  // Back dark interior hem edge at top opening
  for (let x = 35; x <= 129; x++) {
    const topY = Math.round(30 - Math.sin((x - 35) / 94 * Math.PI) * 5.0);
    for (let y = topY; y < 34; y++) {
      if (!occ[y * N + x]) {
        base[y * N + x] = y === topY ? OUT_L : OCEAN[0];
        occ[y * N + x] = 1;
      }
    }
  }

  // Selective outline around trunks
  const ol = [];
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        ol.push(i, (y > 100 || x > 124 || occ[i - N]) ? OUT_D : y < 44 ? OUT_L : OUT_M);
      }
    }
  }
  for (let k = 0; k < ol.length; k += 2) { base[ol[k]] = ol[k + 1]; occ[ol[k]] = 1; }

  function drawCord(pts, w) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
        for (let dy = -Math.ceil(w + 1); dy <= Math.ceil(w + 1); dy++) {
          for (let dx = -Math.ceil(w + 1); dx <= Math.ceil(w + 1); dx++) {
            const x = Math.round(cx + dx), y = Math.round(cy + dy);
            if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) continue;
            const d = Math.hypot(dx, dy);
            if (d <= w) {
              const braid = Math.sin((s * 8 + k * 0.45) * 1.1) * 0.14;
              const l = 0.68 - dx * 0.12 - dy * 0.10 + braid;
              out[y * N + x] = pick(CORD, l, x, y, 0.05);
            } else if (d <= w + 1.0 && out[y * N + x]) {
              out[y * N + x] = CORD[0];
            }
          }
        }
      }
    }
    // White/silver aglet tip
    const [ex, ey] = pts[pts.length - 1];
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 1.8) out[Math.round(ey + dy) * N + Math.round(ex + dx)] = FOAM[dx < 0 ? 3 : 1];
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    const bob = Math.round(Math.sin(ph) * 1.5);
    // Shorts sway in sea breeze with subtle nylon sheen traveling across thigh
    const sheenX = 30 + (f / FRAMES) * 116;
    for (let y = 6; y < N - 6; y++) {
      const ft = clamp((y - 44) / 92, 0, 1);
      const sway = Math.sin(ph - y * 0.055) * (3.8 * ft * ft);
      for (let x = 6; x < N - 6; x++) {
        const ix = Math.round(x - sway);
        const iy = Math.round(y - bob);
        if (ix >= 2 && ix < N - 2 && iy >= 2 && iy < N - 2) {
          let c = base[iy * N + ix];
          if (c) {
            if (iy > 46 && Math.abs((x - sheenX) + (y - 80) * 0.45) < 4.5 && c !== OUT_D && c !== OUT_M) {
              if (c === OCEAN[2]) c = OCEAN[4];
              else if (c === OCEAN[3]) c = OCEAN[5];
              else if (c === OCEAN[4]) c = OCEAN[6];
            }
            out[y * N + x] = c;
          }
        }
      }
    }

    // Animated coral-red braided drawstring bow & fluttering tails
    const swL = Math.sin(ph + 0.4) * 5.2;
    const swR = Math.sin(ph + 1.1) * 6.0;
    const knotX = 82, knotY = 41 + bob;
    drawCord([[75, 40 + bob], [79, 41 + bob], [82, knotY]], 2.1);
    drawCord([[89, 40 + bob], [85, 41 + bob], [82, knotY]], 2.1);
    // Fluttering left & right tails
    drawCord([[knotX, knotY], [77 + swL * 0.3, 55 + bob], [74 + swL * 0.7, 70 + bob], [72 + swL, 84 + bob]], 2.1);
    drawCord([[knotX, knotY], [88 + swR * 0.3, 56 + bob], [93 + swR * 0.7, 72 + bob], [96 + swR, 88 + bob]], 2.1);
    // Center bow knot highlight
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 1.2, dy);
        if (d <= 2.9) out[(knotY + dy) * N + (knotX + dx)] = pick(CORD, 0.72 - dx * 0.08 - dy * 0.14, knotX + dx, knotY + dy, 0.05);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_swim_trunks_hi;
},
function(){
const cloth_socks_striped_hi = (() => {
  // 縞模様の靴下 12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (clamp(Math.round(b), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(r), 0, 255)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function shadeCol(rgb, m) {
    const r = rgb[0] * m + (m < 0.7 ? -6 * (0.7 - m) : 8 * (m - 0.7));
    const g = rgb[1] * m;
    const b = rgb[2] * m + (m < 0.7 ? 12 * (0.7 - m) : 4 * (m - 0.7));
    return pack(r, g, b);
  }

  const RED = [212, 44, 56];
  const CREAM = [248, 240, 224];
  const NAVY = [32, 54, 108];
  const INNER = [48, 30, 56];
  const OUT_D = hex("#181934"), OUT_M = hex("#2e2444"), OUT_L = hex("#523656");
  const SPARK_G = hex("#ffe86a"), SPARK_W = hex("#ffffff");

  function dSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t, nx: px - (ax + dx * t), ny: py - (ay + dy * t) };
  }

  function makeSock() {
    // Native local canvas 90x120 for one crew sock (toe pointing bottom-left)
    const SW = 92, SH = 118;
    const buf = new Uint32Array(SW * SH);
    const occ = new Uint8Array(SW * SH);

    for (let y = 8; y < SH - 8; y++) {
      for (let x = 6; x < SW - 6; x++) {
        // Vertical ankle shaft: (56, 20) -> (56, 72), radius ~16.5
        const leg = dSeg(x, y, 56, 21, 56, 76);
        // Angled foot: (56, 76) -> (26, 94), slightly tapered
        const foot = dSeg(x, y, 54, 76, 24, 94);
        const legR = 16.5 - (leg.t < 0.2 ? 0.5 : 0) + Math.sin(leg.t * Math.PI) * 0.8;
        const footR = 16.2 - foot.t * 1.4;
        const inLeg = leg.d <= legR && y >= 15;
        const inFoot = foot.d <= footR;
        // Rounded heel bulge on bottom-right
        const heelD = Math.hypot((x - 58) / 14.5, (y - 83) / 13.8);
        const inHeel = heelD <= 1.0 && (x >= 44 || y >= 78);

        if (!inLeg && !inFoot && !inHeel) continue;

        // Cylindrical lighting & soft thickness
        let light = 0.78;
        let isCuff = false;
        let stripeRGB = CREAM;

        if (y < 23 && Math.hypot((x - 56) / 16.5, (y - 19) / 5.2) <= 1.0) {
          // Dark hollow opening at top
          const i = y * SW + x;
          buf[i] = shadeCol(INNER, 0.72 + (x - 40) * -0.01 + ((y & 1) ? 0.04 : -0.04));
          occ[i] = 1;
          continue;
        }

        // Ribbed cuff top edge
        if (y < 38 && inLeg) {
          isCuff = true;
          const rib = Math.sin((x - 40) * 1.35) * 0.14;
          const nx = (x - 56) / legR;
          light = 0.96 - nx * 0.28 + rib;
          if (y < 26) stripeRGB = RED;
          else if (y < 31) stripeRGB = CREAM;
          else if (y < 35) stripeRGB = NAVY;
          else stripeRGB = CREAM;
        } else if (Math.hypot((x - 24) / 15.2, (y - 94) / 14.8) <= 0.96 && x < 34) {
          // Reinforced red toe cap
          const d = Math.hypot((x - 24) / 15.2, (y - 94) / 14.8);
          stripeRGB = RED;
          light = 1.02 - ((x - 18) / 24) * 0.14 - ((y - 86) / 26) * 0.34 - (d > 0.78 ? 0.14 : 0);
          if (Math.abs(d - 0.94) < 0.07) light -= 0.18;
        } else if (Math.hypot((x - 61) / 12.2, (y - 84) / 11.4) <= 1.0) {
          // Reinforced red heel patch
          stripeRGB = RED;
          light = 0.86 - ((x - 56) / 18) * 0.28 - ((y - 78) / 20) * 0.28;
          if (Math.abs(Math.hypot((x - 61) / 12.2, (y - 84) / 11.4) - 0.94) < 0.08) light -= 0.18;
        } else if (inLeg && y < 74) {
          // Striped vertical shaft wrapping slightly around cylinder
          const nx = (x - 56) / legR;
          const curveY = y + Math.sqrt(Math.max(0, 1 - nx * nx)) * 2.2;
          const band = Math.floor((curveY - 38) / 8.5);
          if (band === 0) stripeRGB = CREAM;
          else if (band === 1) stripeRGB = RED;
          else if (band === 2) stripeRGB = NAVY;
          else if (band === 3) stripeRGB = CREAM;
          else stripeRGB = RED;
          light = 1.0 - nx * 0.28 - Math.abs(nx) * 0.12;
          // Subtle ankle wrinkle right above heel
          if (y > 60 && y < 72) light += Math.sin(y * 0.85) * 0.07;
        } else {
          // Striped foot tube cleanly perpendicular to foot axis
          const s = foot.t;
          const v = (foot.nx * 0.52 + foot.ny * 0.85) / footR;
          if (s < 0.28) stripeRGB = CREAM;
          else if (s < 0.55) stripeRGB = NAVY;
          else if (s < 0.82) stripeRGB = CREAM;
          else stripeRGB = RED;
          light = 0.96 - v * 0.30 - Math.abs(v) * 0.08;
        }

        // Knit yarn micro-texture
        if (!isCuff) {
          const knit = (((x + y) & 1) === 0 ? 0.032 : -0.028) + (hash(x, y) - 0.5) * 0.04;
          light += knit;
        }
        // Dark seam shadow where leg meets cuff
        if (y === 38) light -= 0.14;
        const q = Math.round(clamp(light + bayer(x, y) * 0.06, 0.32, 1.18) * 10) / 10;
        const i = y * SW + x;
        buf[i] = shadeCol(stripeRGB, q);
        occ[i] = 1;
      }
    }

    // Selective colored outline
    const ol = [];
    for (let y = 1; y < SH - 1; y++) {
      for (let x = 1; x < SW - 1; x++) {
        const i = y * SW + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SW] || occ[i + SW]) {
          ol.push(i, (y > 80 || occ[i - SW]) ? OUT_D : y < 34 ? OUT_L : OUT_M);
        }
      }
    }
    for (let k = 0; k < ol.length; k += 2) { buf[ol[k]] = ol[k + 1]; occ[ol[k]] = 1; }
    return { w: SW, h: SH, buf };
  }

  const sock = makeSock();

  function blitRotated(src, cx, cy, angle, ox, oy) {
    const ca = Math.cos(-angle), sa = Math.sin(-angle);
    const halfW = src.w * 0.5, halfH = src.h * 0.5;
    for (let dy = -66; dy <= 66; dy++) {
      const y = Math.round(oy + dy);
      if (y < 4 || y >= N - 4) continue;
      for (let dx = -56; dx <= 56; dx++) {
        const x = Math.round(ox + dx);
        if (x < 4 || x >= N - 4) continue;
        const sx = Math.round(dx * ca - dy * sa + halfW);
        const sy = Math.round(dx * sa + dy * ca + halfH);
        if (sx >= 0 && sx < src.w && sy >= 0 && sy < src.h) {
          const c = src.buf[sy * src.w + sx];
          if (c) out[y * N + x] = c;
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

    // Back-left sock hops & taps toe happily
    const hopL = Math.max(0, Math.sin(ph)) * 5.5;
    const angL = Math.sin(ph) * 0.14 - 0.08;
    // Right sock alternates slightly out of phase
    const hopR = Math.max(0, Math.sin(ph + Math.PI)) * 5.5;
    const angR = Math.sin(ph + Math.PI) * 0.14 + 0.06;

    blitRotated(sock, 46, 59, angL, 58, 86 - Math.round(hopL));
    blitRotated(sock, 46, 59, angR, 108, 76 - Math.round(hopR));

    sparkle(30, 32, Math.max(0, Math.sin(ph * 2 + 0.5)) * 5.5);
    sparkle(136, 128, Math.max(0, Math.sin(ph * 2 + 3.2)) * 4.8);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_socks_striped_hi;
},
function(){
const cloth_leather_loafers_hi = (() => {
  // 茶色のローファー 12fps・48コマ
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
  function dSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const LEATHER = ["#2c150c", "#421f12", "#5d2d19", "#7b3d22", "#99502c", "#b5693c", "#cf8856", "#e5ad7e", "#f7d4b2"].map(hex);
  const SOLE = ["#180d0b", "#2a1612", "#41241c", "#5b3629"].map(hex);
  const LINER = ["#44261a", "#6e4229", "#9e6842", "#c89060"].map(hex);
  const WELT_ST = hex("#d89a5a");
  const SPEC = [hex("#ffe8d2"), hex("#ffffff")];
  const OUT_D = hex("#1b0d09"), OUT_M = hex("#321910"), OUT_L = hex("#522a1b");

  function pebble(x, y) {
    return (vnoise(x * 0.42, y * 0.42) - 0.5) * 0.065 + (hash(x, y) - 0.5) * 0.03;
  }

  // Render a single polished penny loafer into local buffer (toe pointing right)
  function buildLoafer() {
    const LW = 112, LH = 72;
    const buf = new Uint32Array(LW * LH);
    const occ = new Uint8Array(LW * LH);
    const gleamMask = new Uint8Array(LW * LH); // 1 = glossy upper surface

    // Silhouette polygons in local space
    const upper = [
      [11, 20], [26, 17], [38, 22], [53, 18], [67, 17],
      [79, 25], [96, 33], [103, 41], [102, 48],
      [10, 48], [8, 35]
    ];
    const sole = [
      [8, 46], [103, 46], [104, 52], [99, 55],
      [51, 55], [44, 52], [41, 57], [11, 57], [7, 53]
    ];
    const opening = [
      [13, 19], [28, 16], [42, 23], [52, 21], [48, 32], [28, 34], [14, 28]
    ];
    const strap = [[50, 21], [63, 18], [67, 36], [56, 42], [49, 34]];

    // 1. Dark stacked sole & heel block with Goodyear welt stitching
    for (let y = 44; y <= 60; y++) {
      for (let x = 5; x <= 106; x++) {
        if (!inside(sole, x + 0.5, y + 0.5)) continue;
        let l = 0.56 - (y - 46) * 0.045 - (x > 96 ? 0.14 : 0);
        if (y === 47 || y === 48) {
          // Top leather welt ledge
          l = 0.72 + ((x % 4 === 0) ? 0.1 : -0.05);
          buf[y * LW + x] = (x % 4 === 1 && y === 47) ? WELT_ST : pick(SOLE, l, x, y, 0.05);
        } else {
          // Stacked horizontal heel grain
          if (x < 42 && y >= 50) l += (y % 2 === 0 ? 0.08 : -0.08);
          if (y >= 54) l -= 0.18;
          buf[y * LW + x] = pick(SOLE, l, x, y, 0.05);
        }
        occ[y * LW + x] = 1;
      }
    }

    // 2. Sculpted upper leather vamp, quarter, & rounded moccasin toe
    for (let y = 14; y <= 50; y++) {
      for (let x = 6; x <= 106; x++) {
        if (!inside(upper, x + 0.5, y + 0.5)) continue;
        const nx = (x - 56) / 48;
        const ny = (y - 18) / 30;
        let l = 0.56 - ny * 0.34 - Math.max(0, nx - 0.15) * 0.25 + pebble(x, y);
        // Sculpted plump toe box curve highlight
        const toeHill = Math.exp(-((x - 82) ** 2 / 260 + (y - 31) ** 2 / 64));
        l += toeHill * 0.32;
        // Side quarter counter curve
        const heelHill = Math.exp(-((x - 24) ** 2 / 200 + (y - 33) ** 2 / 80));
        l += heelHill * 0.18;
        // Raised moccasin seam ridge wrapping around toe apron
        const apronD = dSeg(x, y, 56, 29, 86, 33);
        if (Math.abs(apronD - 1.2) < 1.1 && x > 54 && x < 92) {
          l += 0.12;
          if (Math.round(x) % 4 === 0 && y < 35) l -= 0.30;
        }
        if (y > 41) l -= (y - 41) * 0.04;
        // Heel back seam stitch
        if (Math.abs(x - 16) < 1.1 && y > 26 && y < 44 && (y % 3 === 0)) l -= 0.2;
        // Glossy upper zone for animated specular glide
        if (x > 46 && x < 98 && y > 21 && y < 42) gleamMask[y * LW + x] = 1;
        else if (x > 14 && x < 42 && y > 28 && y < 41) gleamMask[y * LW + x] = 1;

        const i = y * LW + x;
        buf[i] = pick(LEATHER, l, x, y, 0.065);
        occ[i] = 1;
      }
    }

    // 3. Dark padded interior collar & warm tan sockliner
    for (let y = 14; y <= 36; y++) {
      for (let x = 11; x <= 54; x++) {
        if (!inside(opening, x + 0.5, y + 0.5)) continue;
        let l = 0.22 + (y - 18) * 0.025 + ((x > 18 && x < 42 && y > 26) ? 0.24 : 0);
        if (dSeg(x, y, 13, 19, 28, 16) < 1.6 || dSeg(x, y, 28, 16, 42, 23) < 1.6) l += 0.26;
        const i = y * LW + x;
        buf[i] = pick(LINER, l, x, y, 0.06);
        occ[i] = 1;
        gleamMask[i] = 0;
      }
    }

    // 4. Classic penny strap with diamond cutout across instep
    for (let y = 17; y <= 44; y++) {
      for (let x = 47; x <= 70; x++) {
        if (!inside(strap, x + 0.5, y + 0.5)) continue;
        const dHole = Math.abs(x - 58.5) * 0.72 + Math.abs(y - 29.5) * 0.85;
        let l = 0.68 - (y - 20) * 0.015 - (x - 54) * 0.01 + pebble(x, y);
        if (dHole < 3.6) {
          buf[y * LW + x] = dHole < 2.2 ? LEATHER[0] : LEATHER[1];
        } else {
          if (Math.abs(x - 51) < 1 || Math.abs(x - 65) < 1) l -= 0.14;
          buf[y * LW + x] = pick(LEATHER, l, x, y, 0.055);
          gleamMask[y * LW + x] = 1;
        }
        occ[y * LW + x] = 1;
      }
    }
    // Static crisp leather sheen arc on toe box
    for (let i = 0; i < 14; i++) {
      const sx = 72 + i, sy = Math.round(28 + i * 0.32 + Math.sin(i * 0.3) * 1.2);
      if (occ[sy * LW + sx]) buf[sy * LW + sx] = LEATHER[7];
      if (i > 2 && i < 10 && occ[(sy - 1) * LW + sx]) buf[(sy - 1) * LW + sx] = LEATHER[8];
    }

    // Selective dark espresso outline
    const ol = [];
    for (let y = 1; y < LH - 1; y++) {
      for (let x = 1; x < LW - 1; x++) {
        const i = y * LW + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - LW] || occ[i + LW]) {
          ol.push(i, (y > 46 || occ[i - LW]) ? OUT_D : y < 24 ? OUT_L : OUT_M);
        }
      }
    }
    for (let k = 0; k < ol.length; k += 2) { buf[ol[k]] = ol[k + 1]; occ[ol[k]] = 1; }

    return { w: LW, h: LH, buf, gleamMask };
  }

  const shoe = buildLoafer();

  function blitShoe(ox, oy, sweepX) {
    for (let sy = 0; sy < shoe.h; sy++) {
      const y = oy + sy;
      if (y < 2 || y >= N - 2) continue;
      for (let sx = 0; sx < shoe.w; sx++) {
        const x = ox + sx;
        if (x < 2 || x >= N - 2) continue;
        const si = sy * shoe.w + sx;
        let c = shoe.buf[si];
        if (!c) continue;
        if (shoe.gleamMask[si]) {
          const band = Math.abs((sx + sy * 0.65) - sweepX);
          if (band < 2.2) c = SPEC[1];
          else if (band < 4.8) c = SPEC[0];
          else if (band < 7.0) c = LEATHER[8];
        }
        out[y * N + x] = c;
      }
    }
  }

  function glint(cx, cy, r) {
    if (r < 1) return;
    const x = Math.round(cx), y = Math.round(cy), ir = Math.round(r);
    for (let d = -ir; d <= ir; d++) {
      if (x + d > 2 && x + d < N - 3 && y > 2 && y < N - 3) out[y * N + x + d] = Math.abs(d) <= 1 ? SPEC[1] : SPEC[0];
      if (x > 2 && x < N - 3 && y + d > 2 && y + d < N - 3) out[(y + d) * N + x] = Math.abs(d) <= 1 ? SPEC[1] : SPEC[0];
    }
  }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    // Subtle gentle poise bob so both shoes stay grounded yet alive
    const bob1 = Math.round(Math.sin(ph) * 1.3);
    const bob2 = Math.round(Math.sin(ph + 1.4) * 1.3);
    const sweep1 = -20 + ((f + 12) % FRAMES) / FRAMES * 180;
    const sweep2 = -20 + f / FRAMES * 180;

    // Back-left shoe, then front-right shoe overlapping cleanly
    blitShoe(14, 34 + bob1, sweep1);
    blitShoe(38, 66 + bob2, sweep2);

    // Crisp glint star flashes on toe cap peak shine
    const g1 = Math.max(0, Math.sin(ph * 2 - 1.2));
    const g2 = Math.max(0, Math.sin(ph * 2 - 2.6));
    if (g1 > 0.35) glint(124, 96 + bob2, g1 * 6.5);
    if (g2 > 0.45) glint(98, 64 + bob1, g2 * 5.0);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_leather_loafers_hi;
},
function(){
const cloth_blue_sandals_hi = (() => {
  // 青いスポーツサンダル 12fps・48コマ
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

  const STRAP = ["#0f2c6c", "#16449e", "#205ec4", "#327be0", "#559ef5", "#86c2ff"].map(hex);
  const SOLE_W = ["#8c98b0", "#b8c4d8", "#dde4f0", "#f2f6ff", "#ffffff"].map(hex);
  const TREAD = ["#121c34", "#223254", "#374c74"].map(hex);
  const FOOTBED = ["#162244", "#223664", "#345088", "#486aa8"].map(hex);
  const BUCKLE = ["#1b2232", "#3a455a", "#6e7e98", "#bacae0"].map(hex);
  const DROP = [hex("#52c4ff"), hex("#a4e6ff"), hex("#ffffff")];
  const OUT_D = hex("#0f1934"), OUT_M = hex("#1d3262"), OUT_L = hex("#32589e");

  function webbing(x, y) {
    return ((x % 3 === 0) !== (y % 3 === 0) ? -0.065 : 0.04) + (hash(x, y) - 0.5) * 0.03;
  }

  function buildSandal() {
    const SW = 112, SH = 68;
    const buf = new Uint32Array(SW * SH);
    const occ = new Uint8Array(SW * SH);

    const sole = [
      [8, 40], [26, 40], [50, 42], [96, 41], [105, 44], [103, 52],
      [88, 56], [30, 56], [10, 52], [6, 46]
    ];
    const footbed = [[10, 39], [95, 39], [102, 42], [96, 44], [12, 43]];
    const heelStrap = [[11, 14], [22, 13], [27, 40], [16, 41]];
    const ankleStrap = [[18, 22], [58, 18], [59, 26], [19, 30]];
    const diagStrap = [[25, 16], [42, 18], [64, 42], [52, 43]];
    const toeStrap = [[67, 25], [81, 25], [89, 43], [73, 44]];
    const heelBack = [[22, 30], [45, 29], [46, 36], [23, 37]];

    function drawPoly(pts, fn) {
      let x0 = SW, y0 = SH, x1 = 0, y1 = 0;
      for (const p of pts) {
        x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
        y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      }
      for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(SH - 3, Math.ceil(y1)); y++) {
        for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(SW - 3, Math.ceil(x1)); x++) {
          if (!inside(pts, x + 0.5, y + 0.5)) continue;
          const c = fn(x, y);
          if (c) { buf[y * SW + x] = c; occ[y * SW + x] = 1; }
        }
      }
    }

    // Back straps behind footbed edge
    drawPoly(heelBack, (x, y) => pick(STRAP, 0.34 + webbing(x, y), x, y, 0.05));
    drawPoly(ankleStrap, (x, y) => {
      let l = 0.56 - (y - 18) * 0.02 + webbing(x, y);
      if (y === 19 || y === 25) l -= 0.14;
      return pick(STRAP, l, x, y, 0.06);
    });

    // Dark waffle textured contoured footbed
    drawPoly(footbed, (x, y) => {
      const dimple = (((x + y) % 4 === 0) ? -0.10 : 0.05);
      return pick(FOOTBED, 0.58 - (x - 10) * 0.002 + dimple, x, y, 0.06);
    });

    // Thick sporty white cushioned EVA sole + dark grip rubber outsole
    drawPoly(sole, (x, y) => {
      const isTread = y >= 52 || (x > 96 && y >= 50) || (x < 14 && y >= 50);
      if (isTread) {
        const notch = ((x % 7) < 2 && y >= 54) ? -0.25 : 0.0;
        return pick(TREAD, 0.52 - (x - 50) * 0.003 + notch, x, y, 0.05);
      }
      let l = 0.86 - (y - 41) * 0.036 - (x > 80 ? (x - 80) * 0.005 : 0);
      // Midsole sculpted groove contour
      if (y === 47 || (y === 46 && x > 45 && x < 85)) l -= 0.22;
      else if (y === 45) l += 0.10;
      if (y < 42) l = 0.96;
      return pick(SOLE_W, l, x, y, 0.05);
    });

    // Vertical front straps with webbing texture & stitched rails
    drawPoly(heelStrap, (x, y) => {
      let l = 0.64 - (x - 14) * 0.02 + webbing(x, y);
      if (x === 14 || x === 24) l -= 0.16;
      return pick(STRAP, l, x, y, 0.06);
    });
    drawPoly(diagStrap, (x, y) => {
      let l = 0.70 - (y - 18) * 0.012 + webbing(x, y);
      return pick(STRAP, l, x, y, 0.06);
    });
    drawPoly(toeStrap, (x, y) => {
      let l = 0.72 - (y - 25) * 0.014 - (x - 70) * 0.008 + webbing(x, y);
      if (x >= 72 && x <= 78 && y >= 29 && y <= 33) {
        // Metallic strap keeper ring
        return (x === 72 || x === 78 || y === 29 || y === 33) ? BUCKLE[3] : BUCKLE[0];
      }
      return pick(STRAP, l, x, y, 0.06);
    });

    // Dark molded buckle tab at ankle intersection
    for (let y = 20; y <= 28; y++) {
      for (let x = 23; x <= 33; x++) {
        const edge = x === 23 || x === 33 || y === 20 || y === 28;
        buf[y * SW + x] = edge ? BUCKLE[0] : (x < 28 && y < 24 ? BUCKLE[2] : BUCKLE[1]);
        occ[y * SW + x] = 1;
      }
    }

    // Crisp selective navy outline
    const ol = [];
    for (let y = 1; y < SH - 1; y++) {
      for (let x = 1; x < SW - 1; x++) {
        const i = y * SW + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - SW] || occ[i + SW]) {
          ol.push(i, (y > 46 || occ[i - SW]) ? OUT_D : y < 26 ? OUT_L : OUT_M);
        }
      }
    }
    for (let k = 0; k < ol.length; k += 2) { buf[ol[k]] = ol[k + 1]; occ[ol[k]] = 1; }
    return { w: SW, h: SH, buf };
  }

  const sandal = buildSandal();

  function blitTilt(src, ox, oy, ang) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const hw = src.w * 0.5, hh = src.h * 0.5;
    for (let dy = -42; dy <= 42; dy++) {
      const y = Math.round(oy + dy);
      if (y < 3 || y >= N - 3) continue;
      for (let dx = -62; dx <= 62; dx++) {
        const x = Math.round(ox + dx);
        if (x < 3 || x >= N - 3) continue;
        const sx = Math.round(dx * ca - dy * sa + hw);
        const sy = Math.round(dx * sa + dy * ca + hh);
        if (sx >= 0 && sx < src.w && sy >= 0 && sy < src.h) {
          const c = src.buf[sy * src.w + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }
  }

  function droplet(cx, cy, s) {
    if (s <= 0.1) return;
    const x = Math.round(cx), y = Math.round(cy);
    const r = Math.max(1.2, 3.2 * s);
    for (let dy = -Math.ceil(r * 1.4); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const w = dy < 0 ? r * (1 + dy / (r * 1.45)) : r;
        if (Math.abs(dx) <= w && Math.hypot(dx, dy > 0 ? dy : dy * 0.4) <= r) {
          const px = x + dx, py = y + dy;
          if (px > 2 && px < N - 3 && py > 2 && py < N - 3) {
            out[py * N + px] = (dx < 0 && dy <= 0) ? DROP[2] : (dy < 0 ? DROP[1] : DROP[0]);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    // Alternating playful hop & toe tilt
    const liftL = Math.max(0, Math.sin(ph)) * 6.0;
    const liftR = Math.max(0, Math.sin(ph + Math.PI)) * 6.0;
    blitTilt(sandal, 66, 62 - Math.round(liftL), -0.05 + Math.sin(ph) * 0.08);
    blitTilt(sandal, 94, 102 - Math.round(liftR), 0.03 + Math.sin(ph + Math.PI) * 0.08);

    // Shimmering summer water droplets popping around sandals
    const d1 = ((f % 24) / 24);
    const d2 = (((f + 12) % 24) / 24);
    droplet(142, 74 - Math.sin(d1 * Math.PI) * 14, Math.sin(d1 * Math.PI));
    droplet(24, 96 - Math.sin(d2 * Math.PI) * 12, Math.sin(d2 * Math.PI));
    droplet(132, 38 - Math.sin(d2 * Math.PI) * 8, Math.sin(d2 * Math.PI) * 0.72);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_blue_sandals_hi;
},
function(){
const cloth_sun_hat_hi = (() => {
  // 白い日よけ帽 12fps・48コマ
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

  // Cool periwinkle-tinted white fabric ramp so hat looks sunlit and airy
  const WHITE = ["#717fa0", "#8e9dbe", "#adbcd8", "#cbd6eb", "#e2e8f4", "#f2f5fc", "#ffffff"].map(hex);
  const UNDER = ["#4b5878", "#627196", "#7c8cb2", "#9ba9c9"].map(hex);
  const RIBBON = ["#1e649c", "#2d84c4", "#48a6e2", "#72c4f5", "#a4deff", "#d4f2ff"].map(hex);
  const OUT_D = hex("#364262"), OUT_M = hex("#526186"), OUT_L = hex("#7a8ab0");

  function linen(x, y) {
    return ((x % 2 === 0) !== (y % 2 === 0) ? 0.022 : -0.022) + (vnoise(x * 0.25, y * 0.25) - 0.5) * 0.045;
  }

  const occ = new Uint8Array(N * N);
  const colBuf = new Uint32Array(N * N);

  function renderFrame(frame) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);
    occ.fill(0);

    const bob = Math.sin(ph) * 1.8;
    const cx = 82, cy = 96 + bob;

    // 1. Wide floppy scalloped brim (3/4 angled ellipse with concentric stitching & breeze wave)
    for (let y = 56; y <= 146; y++) {
      const rowOff = y * N;
      const dyRaw = y - cy;
      const dyNorm = dyRaw / 28;
      for (let x = 10; x <= 154; x++) {
        const dx = (x - cx) / 68;
        if (dx * dx + dyNorm * dyNorm > 1.38) continue;
        const ang = Math.atan2(dyNorm, dx);
        const wave = Math.sin(ang * 3 + ph) * 3.8 + Math.cos(ang * 5 - ph) * 1.4;
        const dvy = (dyRaw - wave * 0.55) / 26.5;
        const r2 = dx * dx + dvy * dvy;
        if (r2 > 1.06) continue;
        const rNorm = Math.sqrt(r2);

        const isUnder = dyRaw > 14 + Math.sin(ang * 2) * 2.5 && rNorm > 0.72;
        const i = rowOff + x;
        if (isUnder) {
          let l = 0.52 - (rNorm - 0.72) * 0.45 + Math.cos(ang - 0.5) * 0.14 + linen(x, y);
          colBuf[i] = pick(UNDER, l, x, y, 0.06);
        } else {
          const stitch = (Math.abs((rNorm * 16) % 2 - 1) < 0.14 && ((x + y) % 3 === 0)) ? -0.075 : 0;
          const fold = Math.sin(ang * 3 + ph + 0.4) * 0.15;
          let l = 0.80 - dx * 0.20 - (dyRaw / 30) * 0.14 + fold + stitch + linen(x, y);
          if (rNorm < 0.62) l -= (0.62 - rNorm) * 0.85;
          if (rNorm > 0.94) l += 0.08;
          colBuf[i] = pick(WHITE, l, x, y, 0.065);
        }
        occ[i] = 1;
      }
    }

    // 2. Sculpted rounded domed crown (classic lower soft sun-hat proportion)
    const crownX = 80, crownY = 85 + bob;
    for (let y = 40; y <= 98; y++) {
      for (let x = 40; x <= 120; x++) {
        const nx = (x - crownX) / 36.5;
        const ny = (y - crownY) / 36.0;
        if (y > crownY + 11 - nx * nx * 2) continue;
        // Soft flattened classic boater-dome sun-hat profile
        const r = Math.hypot(nx * 1.0, ny * (ny < 0 ? 1.05 : 1.0));
        if (r > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - r * r));
        let l = 0.36 + Math.max(0, -0.45 * nx - 0.55 * ny + 0.72 * nz) * 0.72;
        l += linen(x, y) * 1.2;
        // Soft crown pinch dimple across top
        const dimp = Math.exp(-((nx - 0.08) ** 2 / 0.24 + (ny + 0.72) ** 2 / 0.09));
        l -= dimp * 0.10;
        // Dark crisp crease right above ribbon band
        if (y > crownY + 6) l -= 0.16;
        const i = y * N + x;
        colBuf[i] = pick(WHITE, l, x, y, 0.065);
        occ[i] = 1;
      }
    }

    // 3. Sky-blue satin ribbon band encircling base of crown
    for (let y = 60; y <= 106; y++) {
      for (let x = 41; x <= 119; x++) {
        const nx = (x - crownX) / 36.8;
        if (Math.abs(nx) > 1.0) continue;
        const curveY = crownY + 3 + (1 - nx * nx) * 8.2;
        const dist = y - curveY;
        if (dist < -5.2 || dist > 6.4) continue;
        const sheen = Math.exp(-((nx + 0.42) ** 2 / 0.14)) * 0.30;
        let l = 0.62 - nx * 0.24 - Math.abs(dist) * 0.04 + sheen;
        if (dist < -4.2 || dist > 5.4) l -= 0.24;
        if (Math.abs(dist + 0.8) < 1.0 && nx < 0.2) l += 0.12;
        const i = y * N + x;
        colBuf[i] = pick(RIBBON, l, x, y, 0.055);
        occ[i] = 1;
      }
    }

    // 4. Plump double-loop satin bow on right side with fluttering tails
    const sway1 = Math.sin(ph - 0.6) * 4.5;
    const sway2 = Math.sin(ph - 1.3) * 5.8;
    const tailL = [
      [101, 90 + bob], [94 + sway1 * 0.5, 108 + bob],
      [90 + sway1, 126 + bob], [99 + sway1, 128 + bob], [104 + sway1 * 0.5, 109 + bob], [107, 90 + bob]
    ];
    const tailR = [
      [106, 90 + bob], [116 + sway2 * 0.5, 107 + bob],
      [124 + sway2, 124 + bob], [134 + sway2, 120 + bob], [123 + sway2 * 0.5, 102 + bob], [112, 88 + bob]
    ];
    const loopL = [[82, 74 + bob], [94, 71 + bob], [104, 83 + bob], [98, 92 + bob], [82, 87 + bob]];
    const loopR = [[106, 81 + bob], [124, 72 + bob], [132, 81 + bob], [124, 91 + bob], [107, 90 + bob]];

    function drawRibPoly(pts, baseL, isTail) {
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (const p of pts) {
        x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
        y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      }
      for (let y = Math.max(3, Math.floor(y0)); y <= Math.min(N - 4, Math.ceil(y1)); y++) {
        for (let x = Math.max(3, Math.floor(x0)); x <= Math.min(N - 4, Math.ceil(x1)); x++) {
          if (!inside(pts, x + 0.5, y + 0.5)) continue;
          let l = baseL + Math.sin((x - x0) * 0.28 + (y - y0) * 0.22) * 0.14;
          if (!inside(pts, x - 1, y - 1)) l += 0.18;
          else if (!inside(pts, x + 1, y + 1)) l -= 0.22;
          if (isTail && y > y1 - 8) l -= 0.08;
          const i = y * N + x;
          colBuf[i] = pick(RIBBON, l, x, y, 0.05);
          occ[i] = 1;
        }
      }
    }
    drawRibPoly(tailL, 0.58, true);
    drawRibPoly(tailR, 0.50, true);
    drawRibPoly(loopL, 0.68, false);
    drawRibPoly(loopR, 0.60, false);

    // Center plump satin knot
    const kx = 104, ky = 84 + bob;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 1.05, dy / 1.05);
        if (d <= 5.5) {
          const i = Math.round(ky + dy) * N + Math.round(kx + dx);
          colBuf[i] = pick(RIBBON, 0.72 - dx * 0.07 - dy * 0.08 - (d > 4.2 ? 0.2 : 0), kx + dx, ky + dy, 0.05);
          occ[i] = 1;
        }
      }
    }

    // Selective periwinkle outline
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) { out[i] = colBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = (y > 106 || occ[i - N]) ? OUT_D : y < 52 ? OUT_L : OUT_M;
        }
      }
    }
  }

  return function(frame = 0) {
    renderFrame(frame);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_sun_hat_hi;
},
function(){
const cloth_apron_green_hi = (() => {
  // 緑のエプロン 12fps・48コマ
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
  function dSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function dEdge(pts, x, y) {
    let m = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const d = dSeg(x, y, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (d < m) m = d;
    }
    return m;
  }

  const GREEN = ["#113624", "#184f32", "#226c40", "#2f8c4e", "#46ae61", "#6acc79", "#98e29b", "#c8f2c2"].map(hex);
  const COTTON = ["#8696a4", "#b4c2ce", "#dbe4ea", "#eff4f8", "#ffffff"].map(hex);
  const STITCH = hex("#d8f2d0");
  const OUT_D = hex("#0f261b"), OUT_M = hex("#1b422d"), OUT_L = hex("#2e6642");

  function canvasWeave(x, y) {
    const t = (((x + y) % 3) === 0 ? -0.025 : 0.018) + (x % 2 === 0 ? 0.012 : -0.012);
    return t + (vnoise(x * 0.2, y * 0.2) - 0.5) * 0.055;
  }

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  // Curved white cotton neck strap rising cleanly above the bib
  for (let y = 16; y <= 50; y++) {
    for (let x = 58; x <= 106; x++) {
      const u = (x - 82) / 18;
      const v = (y - 44) / 26;
      const d = Math.hypot(u, v);
      if (d >= 0.72 && d <= 1.05) {
        const l = 0.74 - u * 0.16 - (d > 0.94 ? 0.2 : d < 0.8 ? -0.1 : 0) + canvasWeave(x, y) * 0.5;
        base[y * N + x] = pick(COTTON, l, x, y, 0.05);
        occ[y * N + x] = 1;
      }
    }
  }

  // Sculpted green apron body (bib curving outward around armpits into flared lower skirt)
  const apron = [
    [60, 44], [104, 44],
    [106, 62], [116, 74], [122, 108], [126, 139],
    [108, 144], [82, 141], [56, 144], [38, 139],
    [42, 108], [48, 74], [58, 62]
  ];
  for (let y = 42; y <= 146; y++) {
    for (let x = 35; x <= 129; x++) {
      if (!inside(apron, x + 0.5, y + 0.5)) continue;
      const nx = (x - 82) / 42;
      const ny = (y - 44) / 98;
      let l = 0.64 - nx * 0.22 - ny * 0.14 - Math.abs(nx) * 0.12;
      // Soft cloth billows emerging down the skirt
      if (y > 70) {
        const ft = clamp((y - 70) / 72, 0, 1);
        l += Math.sin(nx * 8.5 + 0.4) * (0.04 + 0.11 * ft);
      }
      // Waist gathering creases
      if (y > 68 && y < 86) l -= Math.exp(-((y - 74) ** 2 / 14)) * 0.12;
      // Bib top seam & side trim hem stitching
      const de = dEdge(apron, x + 0.5, y + 0.5);
      if (de < 1.8 && y < 140) l -= 0.14;
      if (y > 46 && y < 139 && Math.abs(de - 4.0) < 0.7 && ((x + y) % 4 < 2)) {
        base[y * N + x] = STITCH;
        occ[y * N + x] = 1;
        continue;
      }
      if (y > 136) l -= 0.10;
      l += canvasWeave(x, y);
      base[y * N + x] = pick(GREEN, l, x, y, 0.075);
      occ[y * N + x] = 1;
    }
  }

  // Front generous divided patch pocket with subtle rounded bottom & bartacks
  const pocket = [[58, 92], [106, 92], [106, 118], [98, 125], [66, 125], [58, 118]];
  for (let y = 90; y <= 128; y++) {
    for (let x = 56; x <= 108; x++) {
      if (!inside(pocket, x + 0.5, y + 0.5)) continue;
      let l = 0.62 - (x - 82) / 56 * 0.24 - (y - 92) * 0.004 + canvasWeave(x, y);
      // Pocket folded top lip
      if (y <= 95) l += 0.12;
      if (y === 96) l -= 0.16;
      // Center divider double stitch
      if (Math.abs(x - 82) <= 0.7 && y > 95 && y < 123 && (y % 3 < 2)) {
        base[y * N + x] = STITCH;
        continue;
      }
      if (x === 58 || x === 106 || y === 125 || dEdge(pocket, x + 0.5, y + 0.5) < 1.2) l -= 0.22;
      base[y * N + x] = pick(GREEN, l, x, y, 0.07);
    }
  }
  // Subtle cast shadow below pocket
  for (let y = 124; y <= 128; y++) {
    for (let x = 60; x <= 107; x++) {
      if (!inside(pocket, x + 0.5, y + 0.5) && occ[y * N + x] && inside(pocket, x - 1, y - 3)) {
        base[y * N + x] = GREEN[1];
      }
    }
  }

  // Selective outline on base apron
  const ol = [];
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        ol.push(i, (y > 102 || occ[i - N]) ? OUT_D : y < 56 ? OUT_L : OUT_M);
      }
    }
  }
  for (let k = 0; k < ol.length; k += 2) { base[ol[k]] = ol[k + 1]; occ[ol[k]] = 1; }

  function drawTie(pts, w) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
        for (let dy = -Math.ceil(w + 1.5); dy <= Math.ceil(w + 1.5); dy++) {
          for (let dx = -Math.ceil(w + 1.5); dx <= Math.ceil(w + 1.5); dx++) {
            const x = Math.round(cx + dx), y = Math.round(cy + dy);
            if (x < 3 || x >= N - 3 || y < 3 || y >= N - 3) continue;
            const d = Math.hypot(dx, dy);
            if (d <= w) out[y * N + x] = pick(COTTON, 0.78 - dx * 0.1 - dy * 0.1, x, y, 0.04);
            else if (d <= w + 1.1 && !out[y * N + x]) out[y * N + x] = OUT_M;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
    const ph = f * Math.PI * 2 / FRAMES;
    out.fill(0);

    const bob = Math.round(Math.sin(ph) * 1.4);
    for (let y = 6; y < N - 6; y++) {
      const ft = clamp((y - 72) / 70, 0, 1);
      const sway = Math.sin(ph - y * 0.048) * (4.2 * ft * ft);
      for (let x = 6; x < N - 6; x++) {
        let sx = x - sway;
        let sy = y - bob;
        if (y > 110) sy -= Math.sin(ph * 2 - x * 0.08) * 1.6 * ft;
        const ix = Math.round(sx), iy = Math.round(sy);
        if (ix >= 2 && ix < N - 2 && iy >= 2 && iy < N - 2) {
          const c = base[iy * N + ix];
          if (c) out[y * N + x] = c;
        }
      }
    }

    // Animated white waist tie ribbons fluttering from left and right waist sides
    const swL = Math.sin(ph + 0.3) * 5.2;
    const swR = Math.sin(ph + 1.4) * 5.2;
    drawTie([[49, 75 + bob], [33, 82 + bob], [25 + swL * 0.5, 98 + bob], [21 + swL, 115 + bob]], 3.2);
    drawTie([[115, 75 + bob], [131, 82 + bob], [139 + swR * 0.5, 98 + bob], [143 + swR, 115 + bob]], 3.2);
    // Cute little knotted side gathers where waist ties attach
    for (const kx of [49, 115]) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx / 1.0, dy / 1.2) <= 3.3) {
            out[(75 + bob + dy) * N + (kx + dx)] = pick(COTTON, 0.78 - dx * 0.08 - dy * 0.08, kx + dx, dy, 0.04);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_apron_green_hi;
}
]);
