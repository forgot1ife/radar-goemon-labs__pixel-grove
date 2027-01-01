window.pixelBatch("9351-hi",[
function(){
const mat_coal_chunks_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const coalRamp = buildRamp([
    "#0c0d14", "#151824", "#202436", "#2f354d",
    "#424a69", "#5c688c", "#8292b8", "#b9c8e6", "#eef4ff"
  ], 20);
  const outDark = hex("#090910");
  const outMid = hex("#1b1f30");
  const outLit = hex("#3b4361");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.62);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }
  function inside(poly, x, y) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const chunkId = new Uint8Array(N * N);
  const glossMask = new Uint8Array(N * N); // bright fracture faces catch sharp animated white gleam!

  function drawCoalChunk(cid, facetList) {
    const tmpBuf = new Uint32Array(N * N);
    const tmpOcc = new Uint8Array(N * N);
    const tmpFace = new Uint8Array(N * N);
    const tmpGloss = new Uint8Array(N * N);

    for (let fi = 0; fi < facetList.length; fi++) {
      const f = facetList[fi];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (const [px, py] of f.p) {
        if (px < x0) x0 = px; if (px > x1) x1 = px;
        if (py < y0) y0 = py; if (py > y1) y1 = py;
      }
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
          if (!inside(f.p, x, y)) continue;
          const i = y * N + x;
          // Conchoidal rippled fracture bands + dusty anthracite sheen
          const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
          const ripple = f.gloss ? Math.sin(Math.hypot(x - cx + 6, y - cy + 4) * 0.42) * 0.05 : 0;
          const dust = (noise(x * 0.3 + cid * 5, y * 0.3) - 0.5) * 0.09;
          const grain = hash(x + fi, y + cid) > 0.94 ? 0.08 : hash(x, y * 2) < 0.05 ? -0.08 : 0;
          tmpBuf[i] = pick(coalRamp, clamp(f.l + ripple + dust + grain, 0.02, 0.96), x, y, 0.6);
          tmpOcc[i] = 1;
          tmpFace[i] = fi + 1;
          if (f.gloss) tmpGloss[i] = 1;
        }
      }
    }

    // Crisp bright anthracite cleavage ridge lines between facets
    for (let y = 20; y < 144; y++) {
      for (let x = 14; x < 150; x++) {
        const i = y * N + x;
        const tf = tmpFace[i];
        if (!tf) continue;
        if ((tmpFace[i - 1] && tmpFace[i - 1] !== tf) || (tmpFace[i - N] && tmpFace[i - N] !== tf)) {
          tmpBuf[i] = mix(tmpBuf[i], hex("#9aa8cc"), 0.52);
        } else if ((tmpFace[i + 1] && tmpFace[i + 1] !== tf) || (tmpFace[i + N] && tmpFace[i + N] !== tf)) {
          tmpBuf[i] = mix(tmpBuf[i], hex("#090a12"), 0.55);
        }
      }
    }

    // Contact shadow & crisp dark seam separation over previously drawn chunks
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (!tmpOcc[i] && occ[i] && (tmpOcc[i - 1] || tmpOcc[i + 1] || tmpOcc[i - N] || tmpOcc[i + N])) {
          fb[i] = outDark;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmpOcc[i]) {
        fb[i] = tmpBuf[i];
        occ[i] = 1;
        chunkId[i] = cid;
        glossMask[i] = tmpGloss[i];
      }
    }
  }

  // 1. Rear tall chunk (top center)
  drawCoalChunk(1, [
    { p: [[56,42],[82,26],[106,36],[108,66],[74,70],[54,60]], l: 0.56, gloss: true },
    { p: [[46,68],[56,42],[74,70],[64,98],[42,92]], l: 0.34, gloss: false },
    { p: [[74,70],[108,66],[122,82],[100,104],[64,98]], l: 0.22, gloss: false },
    { p: [[106,36],[124,52],[122,82],[108,66]], l: 0.16, gloss: false }
  ]);

  // 2. Front-left sturdy faceted chunk
  drawCoalChunk(2, [
    { p: [[24,80],[46,66],[72,78],[68,104],[38,110],[20,96]], l: 0.52, gloss: true },
    { p: [[20,96],[38,110],[40,132],[24,124],[18,108]], l: 0.28, gloss: false },
    { p: [[38,110],[68,104],[84,120],[72,136],[40,132]], l: 0.18, gloss: false },
    { p: [[72,78],[86,96],[84,120],[68,104]], l: 0.12, gloss: false }
  ]);

  // 3. Front-right gleaming anthracite chunk
  drawCoalChunk(3, [
    { p: [[88,88],[114,72],[138,88],[132,110],[104,116],[84,104]], l: 0.50, gloss: true },
    { p: [[84,104],[104,116],[100,138],[78,128],[78,112]], l: 0.24, gloss: false },
    { p: [[104,116],[132,110],[144,122],[128,136],[100,138]], l: 0.16, gloss: false },
    { p: [[138,88],[146,104],[144,122],[132,110]], l: 0.22, gloss: false }
  ]);

  // Subtle coal grit specks scattered tightly near base edges inside silhouette
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    const row = y * N;
    for (let x = 1; x < N - 1; x++) {
      const i = row + x;
      if (occ[i]) {
        outlined[i] = fb[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outlined[i] = y > 118 ? outDark : y < 48 ? outLit : outMid;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    const row = y * N;
    for (let x = 2; x < N - 2; x++) {
      const i = row + x;
      if (!outlined[i] && y > 112 && occ[i - N] && !occ[i + N]) outlined[i] = outDark;
    }
  }

  function drawStar(x, y, r) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? hex("#99c2ff") : hex("#ffffff");
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlined);

    // Sharp icy-white glassy sheen sweeping across the black anthracite fracture planes!
    const sweep = 10 + (f / 48) * 240;
    for (let y = 26; y < 140; y++) {
      const row = y * N;
      for (let x = 18; x < 146; x++) {
        const i = row + x;
        if (!glossMask[i]) continue;
        const offset = (chunkId[i] - 1) * 18;
        const d = Math.abs((x * 0.78 + y * 0.85) - (sweep - offset));
        if (d < 5.5) {
          const k = Math.pow(1 - d / 5.5, 1.4) * 0.88;
          out[i] = mix(out[i], hex("#ffffff"), k);
        }
      }
    }

    // Crisp razor-edge sparkles popping as the gleam hits each chunk
    const p1 = f >= 8 && f <= 18 ? Math.sin(((f - 8) / 10) * Math.PI) : 0;
    if (p1 > 0.25) drawStar(82, 33, Math.round(p1 * 6));
    const p2 = f >= 18 && f <= 28 ? Math.sin(((f - 18) / 10) * Math.PI) : 0;
    if (p2 > 0.25) drawStar(46, 74, Math.round(p2 * 5));
    const p3 = f >= 29 && f <= 39 ? Math.sin(((f - 29) / 10) * Math.PI) : 0;
    if (p3 > 0.25) drawStar(114, 78, Math.round(p3 * 6));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_coal_chunks_hi;
},
function(){
const mat_honeycomb_piece_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const waxRamp = buildRamp([
    "#3d1706", "#662809", "#913f0d", "#bc5e12",
    "#de831b", "#f4ac30", "#ffd15c", "#ffea99"
  ], 18);
  const honeyRamp = buildRamp([
    "#4f1b05", "#8a3107", "#c4510a", "#eb7a12",
    "#ffa821", "#ffcf4d", "#ffea8f", "#fffbe0"
  ], 20);
  const outDark = hex("#321204");
  const outMid = hex("#612809");
  const outLit = hex("#9c4b11");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.58);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Signed distance to a flat-topped/pointy hexagon compressed vertically for 3/4 view!
  function hexDist(dx, dy) {
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    return Math.max(ax * 0.866025 + ay * 0.5, ay);
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const honeyMask = new Uint8Array(N * N);

  // Arrange organic cluster of honeycomb hexagonal cells (pointy-top perspective squished Y*0.72!)
  const cellR = 14.5;
  const cells = [];
  const rows = [
    { y: 44, xs: [60, 84, 108] },
    { y: 60, xs: [48, 72, 96, 120] },
    { y: 76, xs: [36, 60, 84, 108, 132] },
    { y: 92, xs: [48, 72, 96, 120] },
    { y: 106, xs: [60, 84, 108] }
  ];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].xs.length; c++) {
      const cx = rows[r].xs[c], cy = rows[r].y;
      const full = hash(r * 7 + c, 13) > 0.20;
      const brim = hash(c, r * 11) > 0.42;
      cells.push({ cx, cy, full, brim, idx: r * 5 + c });
    }
  }

  const slabDepth = 20; // thick golden beeswax side wall depth!

  // 1. Extrude thick honeycomb wax side walls underneath bottom-front hex rims
  for (let d = slabDepth; d >= 1; d--) {
    const shad = 0.22 + (1 - d / slabDepth) * 0.34;
    for (const c of cells) {
      const cy = c.cy + d;
      for (let y = Math.floor(cy - cellR); y <= Math.ceil(cy + cellR); y++) {
        for (let x = Math.floor(c.cx - cellR); x <= Math.ceil(c.cx + cellR); x++) {
          const hd = hexDist(x - c.cx, (y - cy) / 0.72);
          if (hd > cellR - 0.3) continue;
          const i = y * N + x;
          // Faceted vertical wax side wall shading matching honeycomb geometry!
          const ang = x - c.cx;
          const wallL = shad + (ang < -4 ? 0.14 : ang > 5 ? -0.14 : 0.04);
          const grain = Math.sin(d * 0.65) * 0.04 + (hash(x, y) - 0.5) * 0.05;
          fb[i] = pick(waxRamp, clamp(wallL + grain, 0.06, 0.85), x, y, 0.55);
          occ[i] = 1;
        }
      }
    }
  }

  // 2. Crisp hexagonal wax cells & brimming domed amber honey pools on top face!
  for (const c of cells) {
    for (let y = Math.floor(c.cy - cellR); y <= Math.ceil(c.cy + cellR); y++) {
      for (let x = Math.floor(c.cx - cellR); x <= Math.ceil(c.cx + cellR); x++) {
        const dx = x - c.cx;
        const dy = (y - c.cy) / 0.72;
        const hd = hexDist(dx, dy);
        if (hd > cellR - 0.2) continue;
        const i = y * N + x;
        occ[i] = 1;

        const wallEdge = cellR - 2.9;
        if (hd >= wallEdge) {
          // Raised glossy sculpted golden beeswax rim!
          const u = (hd - wallEdge) / 2.9;
          const ridge = Math.sin(u * Math.PI);
          let l = 0.54 + ridge * 0.30 - (dx / cellR) * 0.12 - (dy / cellR) * 0.16;
          if (dy < -cellR * 0.35 && dx < 0) l += 0.12;
          fb[i] = pick(waxRamp, clamp(l, 0.18, 0.99), x, y, 0.45);
        } else if (c.full) {
          // Brimming translucent golden liquid honey meniscus filling the hex cell!
          const n = hd / wallEdge;
          const dome = Math.sqrt(Math.max(0, 1 - n * n * 0.65));
          let hl = (c.brim ? 0.52 : 0.42) + dome * 0.28 + (dy / wallEdge) * 0.22 + (dx / wallEdge) * 0.08;
          // Recessed darker amber inner lip cast by upper-left wax cell wall
          if (dy < -wallEdge * 0.38) hl -= 0.24;
          if (dx < -wallEdge * 0.45 && dy < wallEdge * 0.1) hl -= 0.16;
          // Bright crisp golden meniscus glint crescent along lower-right liquid edge
          if (dy > wallEdge * 0.35 && dx > 0 && n > 0.55) hl += 0.20;
          fb[i] = pick(honeyRamp, clamp(hl, 0.08, 0.99), x, y, 0.5);
          honeyMask[i] = 1;
        } else {
          // Partially empty recessed dark-amber wax cavity showing interior wall depth
          let wl = 0.14 + (dy / wallEdge) * 0.22 + (dx / wallEdge) * 0.14;
          if (hd > wallEdge * 0.62 && dy > 0) wl += 0.12;
          fb[i] = pick(honeyRamp, clamp(wl, 0.04, 0.62), x, y, 0.55);
        }
      }
    }
    // Pinpoint crisp specular bubble dot inside brimming honey cells
    if (c.full && c.brim) {
      const gx = Math.round(c.cx + 3), gy = Math.round(c.cy + 2);
      fb[gy * N + gx] = hex("#fffbe0");
      fb[gy * N + gx + 1] = hex("#ffea8f");
    }
  }

  // 3. Glossy golden honey pooling & dripping from front-center lower comb lip!
  function drawStaticDripPuddle(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const z = Math.sqrt(1 - d);
        let l = 0.44 + z * 0.36 - 0.22 * u - 0.26 * v;
        if (-0.35 * u - 0.48 * v + 0.8 * z > 0.90) l += 0.28;
        fb[y * N + x] = pick(honeyRamp, clamp(l, 0.12, 0.99), x, y, 0.42);
        occ[y * N + x] = 1;
        honeyMask[y * N + x] = 2;
      }
    }
  }
  drawStaticDripPuddle(60, 120, 8.5, 5.5);
  drawStaticDripPuddle(96, 118, 12, 6.2);
  // Thick honey lip glaze on bottom-front edge under main drip cell
  for (let x = 78; x <= 108; x++) {
    const wave = Math.sin((x - 78) / 30 * Math.PI) * 7.5;
    for (let y = 108; y <= 116 + wave; y++) {
      const i = y * N + x;
      const t = (y - 108) / (8 + wave);
      fb[i] = pick(honeyRamp, clamp(0.62 - Math.abs((x - 93) / 18) * 0.22 + t * 0.12, 0.20, 0.98), x, y, 0.4);
      occ[i] = 1;
      honeyMask[i] = 2;
    }
  }

  function renderHangingDrop(targetBuf, targetOcc, cx, topY, stretch) {
    // Plump teardrop golden honey bead hanging & pulsing from (93, 120)
    const dropLen = 14 + stretch * 8;
    const bulgY = topY + dropLen * 0.68;
    const radMax = 6.2 - stretch * 0.8;
    for (let y = Math.floor(topY); y <= Math.ceil(topY + dropLen + 2); y++) {
      const t = clamp((y - topY) / dropLen, 0, 1);
      const halfW = t < 0.68
        ? (2.6 + (radMax - 2.6) * Math.pow(t / 0.68, 1.3))
        : radMax * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.68) / 0.32, 2)));
      if (halfW < 0.4) continue;
      for (let x = Math.floor(cx - halfW - 1); x <= Math.ceil(cx + halfW + 1); x++) {
        const u = (x - cx) / halfW;
        if (Math.abs(u) > 1) continue;
        if (y >= N - 5) continue;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let l = 0.42 + z * 0.38 - u * 0.26 + (t - 0.5) * 0.22;
        // Bright liquid honey specular bead near upper-left bulge
        if (u > -0.68 && u < -0.15 && t > 0.42 && t < 0.78) l += 0.34;
        targetBuf[y * N + x] = pick(honeyRamp, clamp(l, 0.14, 0.99), x, y, 0.38);
        targetOcc[y * N + x] = 1;
      }
    }
  }

  function drawStar(x, y, r) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? hex("#ffea8f") : hex("#ffffff");
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = c;
    }
  }

  const dynFb = new Uint32Array(N * N);
  const dynOcc = new Uint8Array(N * N);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const stretch = 0.5 + 0.5 * Math.sin(ph - 0.5);

    dynFb.set(fb);
    dynOcc.set(occ);

    // Animated glistening plump honey drop stretching softly on the lower edge!
    renderHangingDrop(dynFb, dynOcc, 93, 120, stretch);

    // Final crisp selective amber-brown outline
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (dynOcc[i]) {
          out[i] = dynFb[i];
          continue;
        }
        if (dynOcc[i - 1] || dynOcc[i + 1] || dynOcc[i - N] || dynOcc[i + N]) {
          out[i] = y > 106 ? outDark : y < 48 ? outLit : outMid;
        }
      }
    }
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (!out[i] && y > 96 && dynOcc[i - N] && !dynOcc[i + N]) out[i] = outDark;
      }
    }

    // Subtle syrup gleam rolling slowly across brimming top honey pools
    const sweep = 24 + (f / 48) * 185;
    for (let y = 32; y < 120; y++) {
      const row = y * N;
      for (let x = 20; x < 146; x++) {
        const i = row + x;
        if (honeyMask[i] === 1) {
          const d = Math.abs((x * 0.8 + y * 0.72) - sweep);
          if (d < 6) out[i] = mix(out[i], hex("#fffbe0"), (1 - d / 6) * 0.36);
        }
      }
    }

    // Sparkling glint right on the hanging honey drop and one upper honey pool
    const dp = Math.max(0, Math.sin(ph - 0.1));
    if (dp > 0.35) {
      drawStar(90, Math.round(126 + stretch * 6), Math.round(dp * 5));
    }
    const cp = Math.max(0, Math.sin(ph - 2.6));
    if (cp > 0.45) {
      drawStar(75, 62, Math.round(cp * 4));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_honeycomb_piece_hi;
},
function(){
const inst_acoustic_violin_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const woodRamp = buildRamp([
    "#2b0c07", "#52170d", "#7e2512", "#aa3d19",
    "#d05c25", "#eb8438", "#f9b360", "#ffdfa2"
  ], 18);
  const ebonyRamp = buildRamp(["#110f1a", "#1e1b2c", "#322e47", "#4d4768"], 10);
  const bowWoodRamp = buildRamp(["#38160c", "#6e2a14", "#a84a21", "#db7a3d"], 10);
  const hairRamp = buildRamp(["#c7beaf", "#e8e0d2", "#fffaf0"], 6);
  const bridgeCol = hex("#e5bc84");
  const silverCol = hex("#e3edf8");
  const outDark = hex("#220a07");
  const outMid = hex("#45160e");
  const outLit = hex("#6e2715");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.55);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Build static violin in local canonical upright coordinates (s along neck/body axis, w across width),
  // transformed diagonally at -44 deg from bottom-left to top-right!
  const cx = 76, cy = 88;
  const ang = -0.785; // pointing toward upper-right
  const ca = Math.cos(ang), sa = Math.sin(ang);

  function violinHalfWidth(s) {
    // Classic continuous sculpted hourglass figure-8 body (s in [-48..+44])
    if (s < -48 || s > 44) return 0;
    // Two plump smoothly joined bouts with an unbroken narrow C-bout waist (~14px half-width!)
    const base = 24.0 * Math.exp(-Math.pow((s + 4) / 39.0, 2));
    const lower = 18.0 * Math.exp(-Math.pow((s + 22) / 18.5, 2));
    const upper = 13.0 * Math.exp(-Math.pow((s - 24) / 15.5, 2));
    const waistCarve = 10.5 * Math.exp(-Math.pow((s - 4) / 8.8, 2));
    let env = Math.max(12.5, base + lower * 0.58 + upper * 0.55 - waistCarve);
    // Smooth rounded end caps at heel & neck joint
    if (s < -38) env *= Math.sqrt(Math.max(0, 1 - Math.pow((-38 - s) / 10.0, 2)));
    if (s > 34) env *= Math.sqrt(Math.max(0, 1 - Math.pow((s - 34) / 10.0, 2)));
    return Math.max(0, env);
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function toLocal(x, y) {
    const dx = x - cx, dy = y - cy;
    // axis s points up-right (x+, y-), axis w perpendicular (down-right / up-left)
    const s = dx * ca + dy * sa; // actually (-dy*sa + dx*ca) — wait:
    const w = -dx * sa + dy * ca;
    return [s, w];
  }

  // Wait: if ang = -0.785, ca=+0.707, sa=-0.707 -> axis s=(dx+dy? no, dx*0.7 - dy*0.7).
  // Let's write explicit clean basis vectors:
  const ux = 0.7071, uy = -0.7071; // up-right along neck
  const vx = 0.7071, vy = 0.7071;  // down-right across violin belly

  function putLine(buf, mask, s0, w0, s1, w1, col, rad) {
    const steps = Math.max(1, Math.ceil(Math.hypot(s1 - s0, w1 - w0) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const s = s0 + (s1 - s0) * t, w = w0 + (w1 - w0) * t;
      const px = cx + s * ux + w * vx;
      const py = cy + s * uy + w * vy;
      const rr = Math.ceil(rad);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.35) {
            const x = Math.round(px + dx), y = Math.round(py + dy);
            if (x > 3 && y > 3 && x < N - 4 && y < N - 4) {
              buf[y * N + x] = col;
              mask[y * N + x] = 1;
            }
          }
        }
      }
    }
  }

  // 1. Thick curved wooden violin rib sides (extruded down-right for luscious 3D body depth!)
  for (let d = 9; d >= 1; d--) {
    for (let y = 20; y < 154; y++) {
      for (let x = 14; x < 142; x++) {
        const dx = x - (cx + d * 0.55), dy = y - (cy + d * 0.85);
        const s = dx * ux + dy * uy;
        const w = dx * vx + dy * vy;
        const hw = violinHalfWidth(s);
        if (hw < 1 || Math.abs(w) > hw) continue;
        const i = y * N + x;
        const sideL = 0.22 + (1 - d / 9) * 0.16 + (w < 0 ? 0.12 : -0.06);
        fb[i] = pick(woodRamp, clamp(sideL, 0.05, 0.65), x, y, 0.5);
        occ[i] = 1;
      }
    }
  }

  // 2. Arched varnished sunburst flamed-maple top soundboard belly
  for (let y = 18; y < 152; y++) {
    for (let x = 12; x < 144; x++) {
      const dx = x - cx, dy = y - cy;
      const s = dx * ux + dy * uy;
      const w = dx * vx + dy * vy;
      const hw = violinHalfWidth(s);
      if (hw < 1 || Math.abs(w) > hw) continue;
      const i = y * N + x;
      const n = Math.abs(w) / hw;
      const arch = Math.sqrt(Math.max(0, 1 - n * n * 0.82));
      // Warm amber sunburst bright center fading to rich dark-cherry rim!
      const flame = Math.sin(s * 0.58) * 0.045;
      let l = 0.28 + arch * 0.50 - n * 0.14 - (w / Math.max(1, hw)) * 0.12 + flame;
      // Classic glossy double-varnish specular curve along left bout shoulder
      if (w < -hw * 0.28 && w > -hw * 0.68 && (Math.abs(s + 18) < 12 || Math.abs(s - 22) < 9)) {
        l += 0.18;
      }
      // Subtle dark inlaid purfling border running inside the violin edge
      if (n > 0.84 && n < 0.92) {
        fb[i] = hex("#260c07");
      } else {
        fb[i] = pick(woodRamp, clamp(l, 0.08, 0.99), x, y, 0.55);
      }
      occ[i] = 1;
    }
  }

  const tmpMask = new Uint8Array(N * N);

  // 3. Neck, carved ebony pegbox, 4 tuning pegs, scrolled volute & elongated fingerboard
  for (let y = 10; y < 120; y++) {
    for (let x = 40; x < 156; x++) {
      const dx = x - cx, dy = y - cy;
      const s = dx * ux + dy * uy;
      const w = dx * vx + dy * vy;
      // Neck + scroll wood base (s: 36..80)
      if (s >= 38 && s <= 79) {
        const hw = s < 64 ? 4.8 : s < 71 ? 4.2 : 5.6 - Math.abs(s - 75) * 0.5;
        if (Math.abs(w) <= hw) {
          const i = y * N + x;
          let l = 0.52 - (w / hw) * 0.28;
          if (s >= 63 && s < 72 && Math.abs(w) < 2.2) l = 0.12; // pegbox slot
          fb[i] = pick(woodRamp, clamp(l, 0.06, 0.95), x, y, 0.5);
          occ[i] = 1;
        }
      }
      // Sculpted curled scroll volute spiral at very tip (s: ~77)
      const sd = Math.hypot(s - 76.5, w - 0.5);
      if (sd < 5.6 && s > 70) {
        const i = y * N + x;
        const spiral = Math.sin(sd * 1.4) * 0.16;
        fb[i] = pick(woodRamp, clamp(0.48 + spiral - w * 0.06, 0.12, 0.95), x, y, 0.45);
        occ[i] = 1;
      }
      // Ebony fingerboard (s: 12..62)
      if (s >= 12 && s <= 62) {
        const hw = 6.2 - ((s - 12) / 50) * 2.2;
        if (Math.abs(w) <= hw) {
          const i = y * N + x;
          const l = 0.38 - (w / hw) * 0.28;
          fb[i] = pick(ebonyRamp, clamp(l, 0.08, 0.96), x, y, 0.4);
          occ[i] = 1;
        }
      }
    }
  }
  // 4 ebony tuning pegs protruding left & right of pegbox
  putLine(fb, tmpMask, 66, -4, 66, -11, ebonyRamp[4], 1.7);
  putLine(fb, tmpMask, 71, -4, 71, -10.5, ebonyRamp[4], 1.7);
  putLine(fb, tmpMask, 65, 4, 65, 11, ebonyRamp[2], 1.7);
  putLine(fb, tmpMask, 70, 4, 70, 10.5, ebonyRamp[2], 1.7);
  for (let i = 0; i < N * N; i++) if (tmpMask[i]) occ[i] = 1;
  // Scroll curl accent dot
  const scX = Math.round(cx + 76.5 * ux + 0.5 * vx);
  const scY = Math.round(cy + 76.5 * uy + 0.5 * vy);
  fb[scY * N + scX] = hex("#260c07");

  // 4. Classic twin sculpted dark f-holes flanking the bridge!
  for (const sgn of [-1, 1]) {
    putLine(fb, tmpMask, -12, sgn * 10.5, -10, sgn * 13.5, hex("#1a0705"), 1.6);
    putLine(fb, tmpMask, -10, sgn * 13.5, -1, sgn * 11.2, hex("#1a0705"), 1.2);
    putLine(fb, tmpMask, -1, sgn * 11.2, 6, sgn * 9.0, hex("#1a0705"), 1.2);
    putLine(fb, tmpMask, 6, sgn * 9.0, 9, sgn * 11.8, hex("#1a0705"), 1.5);
  }
  // Ebony chinrest nestled lower-left
  for (let y = 92; y < 145; y++) {
    for (let x = 26; x < 78; x++) {
      const dx = x - cx, dy = y - cy;
      const s = dx * ux + dy * uy, w = dx * vx + dy * vy;
      const d = Math.hypot((s + 35) / 11, (w + 11.5) / 9);
      if (d <= 1) {
        const l = 0.25 + (1 - d) * 0.45 - (w + 11.5) * 0.025;
        fb[y * N + x] = pick(ebonyRamp, clamp(l, 0.05, 0.92), x, y, 0.45);
        occ[y * N + x] = 1;
      }
    }
  }
  // Ebony tailpiece trapezoid at bottom end + endpin button
  for (let y = 85; y < 148; y++) {
    for (let x = 32; x < 84; x++) {
      const dx = x - cx, dy = y - cy;
      const s = dx * ux + dy * uy, w = dx * vx + dy * vy;
      if (s >= -43 && s <= -16) {
        const hw = 2.6 + ((s + 43) / 27) * 3.8;
        if (Math.abs(w) <= hw) {
          fb[y * N + x] = pick(ebonyRamp, clamp(0.45 - (w / hw) * 0.28, 0.08, 0.95), x, y, 0.4);
          occ[y * N + x] = 1;
        }
      }
    }
  }
  // Carved cream-maple bridge positioned between f-holes
  putLine(fb, tmpMask, -5, -8.5, -5, 8.5, bridgeCol, 1.5);
  // 4 gleaming silver strings stretching from tailpiece -> bridge -> nut
  for (const wOff of [-2.4, -0.8, 0.8, 2.4]) {
    putLine(fb, tmpMask, -17, wOff * 1.15, -5, wOff, silverCol, 0.45);
    putLine(fb, tmpMask, -5, wOff, 61, wOff * 0.82, silverCol, 0.45);
  }
  // Tiny brass fine-tuner dots at tailpiece crest
  for (const wOff of [-2.4, -0.8, 0.8, 2.4]) {
    const px = Math.round(cx - 18.5 * ux + wOff * 1.2 * vx);
    const py = Math.round(cy - 18.5 * uy + wOff * 1.2 * vy);
    fb[py * N + px] = hex("#ffd45c");
  }

  // Prepare outlined static violin base
  const vOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    const row = y * N;
    for (let x = 1; x < N - 1; x++) {
      const i = row + x;
      if (occ[i]) { vOut[i] = fb[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        vOut[i] = y > 108 ? outDark : y < 56 ? outLit : outMid;
      }
    }
  }

  function drawBow(slide, lift) {
    // Elegant wooden violin bow sweeping gracefully almost horizontally across the strings!
    const bowBuf = new Uint32Array(N * N);
    const bowOcc = new Uint8Array(N * N);
    const sPos = -2 + slide * 6;
    const x0 = 20 + slide * 8, y0 = 78 - slide * 1.5 - lift;
    const x1 = 144 + slide * 4, y1 = 112 + slide * 1.2 - lift;
    // White horsehair ribbon
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = x0 + (x1 - x0) * t;
      const by = y0 + (y1 - y0) * t;
      // Horsehair ribbon sits 4px below stick
      const hx = Math.round(bx - 1.2);
      const hy = Math.round(by + 4.4);
      if (hx > 3 && hy > 3 && hx < N - 4 && hy < N - 4) {
        bowBuf[hy * N + hx] = hairRamp[1];
        bowBuf[(hy + 1) * N + hx] = hairRamp[0];
        bowOcc[hy * N + hx] = 1;
        bowOcc[(hy + 1) * N + hx] = 1;
      }
      // Subtle graceful inward camber of pernambuco wood stick
      const camber = Math.sin(t * Math.PI) * 2.2;
      const sx = bx;
      const sy = by + camber;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.hypot(dx, dy) > 1.7) continue;
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          if (px > 3 && py > 3 && px < N - 4 && py < N - 4) {
            bowBuf[py * N + px] = pick(bowWoodRamp, clamp(0.68 - dy * 0.25, 0.12, 0.96), px, py, 0.4);
            bowOcc[py * N + px] = 1;
          }
        }
      }
    }
    // Ebony frog block & brass tightening screw button at right grip end of bow
    for (let t = 0.0; t <= 0.10; t += 0.01) {
      const px = Math.round(x1 - (x1 - x0) * t);
      const py = Math.round(y1 - (y1 - y0) * t + 3);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          bowBuf[(py + dy) * N + px + dx] = t < 0.025 ? hex("#ffd25e") : ebonyRamp[dy < 0 ? 5 : 2];
          bowOcc[(py + dy) * N + px + dx] = 1;
        }
      }
    }
    // Pointed ivory bow tip at left end
    for (let dy = 0; dy <= 5; dy++) {
      bowBuf[(Math.round(y0) + dy) * N + Math.round(x0)] = hex("#fff6dc");
      bowOcc[(Math.round(y0) + dy) * N + Math.round(x0)] = 1;
    }

    // Composite bow cleanly with crisp 1px dark rim over violin
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (bowOcc[i]) {
          out[i] = bowBuf[i];
        } else if (bowOcc[i - 1] || bowOcc[i + 1] || bowOcc[i - N] || bowOcc[i + N]) {
          out[i] = outDark;
        }
      }
    }
  }

  function drawStar(x, y, r) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? hex("#ffdf8a") : hex("#ffffff");
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.set(vOut);

    // Smooth bowing stroke sliding across the strings!
    const slide = Math.sin(ph);
    const lift = Math.abs(Math.cos(ph)) * 1.0;
    drawBow(slide, lift);

    // Warm golden rosin/note glint twinkling right where bow meets strings
    const sp = Math.max(0, Math.sin(ph * 2 - 0.4));
    if (sp > 0.35) {
      drawStar(76 + slide * 4, 88 - slide * 2, Math.round(sp * 5));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_acoustic_violin_hi;
},
function(){
const inst_silver_trumpet_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  // Polished metallic silver ramp with cool sky reflections!
  const silverRamp = buildRamp([
    "#262d42", "#434f6e", "#69789c", "#95a7c9",
    "#c2d1e8", "#e4eef8", "#f6faff", "#ffffff"
  ], 20);
  const pearlCol = hex("#f0f5ff");
  const throatCol = hex("#181f33");
  const outDark = hex("#1c2233");
  const outMid = hex("#3b4661");
  const outLit = hex("#657396");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.55);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Metallic tubular cylinder reflection curve (bright sky top, dark horizon band, soft ground bounce!)
  function chromeShade(v) {
    if (v < -0.25) return 0.96 - (v + 0.25) * -0.45;
    if (v < 0.15) return 0.48 - Math.abs(v - 0.02) * 0.6;
    if (v < 0.62) return 0.22 + (v - 0.15) * 0.55;
    return 0.46 - (v - 0.62) * 0.55;
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const metalMask = new Uint8Array(N * N);

  function drawTube(x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.ceil(len * 2.5);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      const r = r0 + (r1 - r0) * t;
      const span = Math.ceil(r) + 1;
      for (let k = -span; k <= span; k++) {
        const w = k / r;
        if (Math.abs(w) > 1) continue;
        const px = Math.round(cx + nx * k);
        const py = Math.round(cy + ny * k);
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        const l = chromeShade(w * 0.95);
        fb[py * N + px] = pick(silverRamp, clamp(l, 0.08, 0.99), px, py, 0.45);
        occ[py * N + px] = 1;
        metalMask[py * N + px] = 1;
      }
    }
  }

  function drawCurveTube(pts, rFn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const t0 = i / (pts.length - 1);
      const t1 = (i + 1) / (pts.length - 1);
      drawTube(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rFn(t0), rFn(t1));
    }
  }

  // Main angled trumpet basis tilted upward-right (-36 deg)
  const ux = 0.809, uy = -0.588; // forward toward bell
  const vx = 0.588, vy = 0.809;  // downward perpendicular (valve bottom direction)
  const ox = 66, oy = 96;
  function P(s, w) { return [ox + s * ux + w * vx, oy + s * uy + w * vy]; }

  // 1. Rear tuning slide U-loop arching back-left behind mouthpiece
  drawCurveTube([
    P(-18, -10), P(-29, -8), P(-35, 0), P(-33, 9), P(-24, 13), P(-8, 13), P(20, 12)
  ], () => 5.0);

  // 2. Second valve side loop tubing tucked behind valves
  drawCurveTube([P(10, 11), P(2, 22), P(14, 26), P(22, 13)], () => 4.4);

  // 3. Three upright gleaming cylindrical piston valve casings!
  for (const vs of [2, 15, 28]) {
    // Bottom valve cap
    const [bx, by] = P(vs, 21);
    const [tx, ty] = P(vs, -21);
    drawTube(bx, by, tx, ty, 5.4, 5.4);
    // Raised threaded cap collars top & bottom
    const [c1a, c1b] = P(vs, 18), [c2a, c2b] = P(vs, 23);
    drawTube(c1a, c1b, c2a, c2b, 6.2, 5.8);
    const [t1a, t1b] = P(vs, -16), [t2a, t2b] = P(vs, -19);
    drawTube(t1a, t1b, t2a, t2b, 6.2, 6.0);
    // Slender plunger stem + mother-of-pearl finger button!
    const [sa, sb] = P(vs, -19), [pa, pb] = P(vs, -26);
    drawTube(sa, sb, pa, pb, 2.3, 2.3);
    const [btX, btY] = P(vs, -27);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx / 4, dy / 3) <= 1) {
          const px = Math.round(btX + dx), py = Math.round(btY + dy);
          fb[py * N + px] = dy < 0 ? hex("#ffffff") : pearlCol;
          occ[py * N + px] = 1;
        }
      }
    }
  }

  // Pinky finger hook loop behind 3rd valve
  drawCurveTube([P(-9, -11), P(-13, -18), P(-7, -21), P(-2, -16)], () => 2.1);

  // 4. Lower leadpipe connecting conical mouthpiece -> valve cluster
  const [mp0x, mp0y] = P(-48, 12), [mp1x, mp1y] = P(-36, 12);
  drawTube(mp0x, mp0y, mp1x, mp1y, 6.4, 3.2); // flared mouthpiece cup!
  const [lp1x, lp1y] = P(-36, 12), [lp2x, lp2y] = P(32, 12);
  drawTube(lp1x, lp1y, lp2x, lp2y, 3.5, 4.8);
  // Crisp front slide loop curving around right bottom
  drawCurveTube([P(32, 12), P(44, 10), P(47, 2), P(42, -7), P(28, -10)], () => 4.6);

  // 5. Sweeping wide flared silver trumpet BELL cone pointing proudly upper-right!
  const [bs0x, bs0y] = P(-20, -10), [bs1x, bs1y] = P(56, -10);
  drawTube(bs0x, bs0y, bs1x, bs1y, 4.8, 30.0);
  // Wait: make the bell curve flare exponentially like a real brass trumpet!
  const bellSteps = 80;
  for (let i = 0; i <= bellSteps; i++) {
    const t = i / bellSteps;
    const s = -18 + t * 76;
    const r = 4.6 + Math.pow(t, 3.2) * 28.5;
    const [bx, by] = P(s, -10);
    const span = Math.ceil(r) + 1;
    for (let k = -span; k <= span; k++) {
      const w = k / r;
      if (Math.abs(w) > 1) continue;
      const px = Math.round(bx + vx * k);
      const py = Math.round(by + vy * k);
      if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
      const l = chromeShade(w * 0.96 - (t > 0.7 ? 0.14 : 0));
      fb[py * N + px] = pick(silverRamp, clamp(l, 0.08, 0.99), px, py, 0.42);
      occ[py * N + px] = 1;
      metalMask[py * N + px] = 1;
    }
  }

  // Deep dramatic dark bell interior opening ellipse + gleaming rolled silver lip!
  const [bellCx, bellCy] = P(59, -10);
  const bellRx = 14.5, bellRy = 32.5;
  for (let y = Math.floor(bellCy - bellRy - 4); y <= Math.ceil(bellCy + bellRy + 4); y++) {
    for (let x = Math.floor(bellCx - bellRy - 4); x <= Math.ceil(bellCx + bellRy + 4); x++) {
      const dx = x - bellCx, dy = y - bellCy;
      const u = (dx * ux + dy * uy) / bellRx;
      const v = (dx * vx + dy * vy) / bellRy;
      const d = u * u + v * v;
      if (d > 1.08) continue;
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
      if (d >= 0.80) {
        // Rolled silver flare lip rim
        const l = 0.68 - 0.34 * v + 0.18 * u;
        fb[y * N + x] = pick(silverRamp, clamp(l, 0.25, 0.99), x, y, 0.4);
        occ[y * N + x] = 1;
        metalMask[y * N + x] = 1;
      } else {
        // Dark hollow trumpet horn cavity spiraling into bright silver inner flare reflection
        const depth = Math.sqrt(Math.max(0, 1 - d / 0.80));
        const col = depth > 0.48 ? throatCol : mix(hex("#35415e"), throatCol, depth / 0.48);
        fb[y * N + x] = u > 0 ? mix(col, hex("#8296ba"), (1 - depth) * 0.48) : col;
        occ[y * N + x] = 1;
      }
    }
  }

  // Re-stamp crisp outer mouthpiece rim circle
  const [mpx, mpy] = P(-49, 12);
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const u = (dx * ux + dy * uy) / 3.5;
      const v = (dx * vx + dy * vy) / 6.5;
      if (u * u + v * v <= 1) {
        fb[Math.round(mpy + dy) * N + Math.round(mpx + dx)] = u * u + v * v < 0.35 ? throatCol : silverRamp[16];
        occ[Math.round(mpy + dy) * N + Math.round(mpx + dx)] = 1;
      }
    }
  }

  // Crisp selective silhouette outline
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    const row = y * N;
    for (let x = 1; x < N - 1; x++) {
      const i = row + x;
      if (occ[i]) { outlined[i] = fb[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outlined[i] = y > 102 ? outDark : y < 56 ? outLit : outMid;
      }
    }
  }

  // Musical fanfare star particles bursting outward from bell opening!
  const notes = [
    { off: 0, dx: 20, dy: -22, col: hex("#ffe066"), sz: 4 },
    { off: 12, dx: 28, dy: -4, col: hex("#99e6ff"), sz: 5 },
    { off: 24, dx: 12, dy: -32, col: hex("#b8ecff"), sz: 3 },
    { off: 36, dx: 26, dy: -16, col: hex("#fff099"), sz: 4 },
    { off: 18, dx: 22, dy: 8, col: hex("#cceeff"), sz: 3 },
    { off: 6, dx: 16, dy: -14, col: hex("#ffffff"), sz: 2 }
  ];

  function drawStar(x, y, r, col) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? col : hex("#ffffff");
      if (cx + k > 3 && cx + k < N - 4 && cy > 3 && cy < N - 4) out[cy * N + cx + k] = c;
      if (cy + k > 3 && cy + k < N - 4 && cx > 3 && cx < N - 4) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlined);

    // Metallic silver gleam sweeping smoothly along the flared bell & leadpipe
    const sweep = 20 + (f / 48) * 185;
    for (let y = 16; y < 146; y++) {
      const row = y * N;
      for (let x = 16; x < 146; x++) {
        const i = row + x;
        if (!metalMask[i]) continue;
        const d = Math.abs((x * 0.85 - y * 0.35) - (sweep - 60));
        if (d < 7) out[i] = mix(out[i], hex("#ffffff"), (1 - d / 7) * 0.55);
      }
    }

    // Sparkle star fanfare popping joyously out of the trumpet bell!
    for (const n of notes) {
      const t = ((f + n.off) % 24) / 24;
      const sx = bellCx + 4 + n.dx * t;
      const sy = bellCy - 4 + n.dy * t;
      const env = Math.sin(t * Math.PI);
      const r = Math.round(env * n.sz);
      if (r >= 1) drawStar(sx, sy, r, n.col);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_silver_trumpet_hi;
},
function(){
const inst_blue_harmonica_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const blueRamp = buildRamp([
    "#0a1942", "#123073", "#1a4fa6", "#2772cc",
    "#4799eb", "#7ec2f7", "#c4e7ff", "#f0f9ff"
  ], 18);
  const chromeRamp = buildRamp([
    "#2e3852", "#4e5e80", "#7689ad", "#a4b8d6",
    "#cedced", "#eaf2fa", "#ffffff"
  ], 16);
  const holeDark = hex("#0f1526");
  const outDark = hex("#101b38");
  const outMid = hex("#1f376e");
  const outLit = hex("#4574ba");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.55);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Oriented 3D rounded blues harmonica tilted diagonally (-25 deg) so all 10 gleaming holes shine brightly!
  const cx = 82, cy = 83;
  const ax = 58, ay = -26; // long length axis -> upper-right
  const bx = 13, by = 24;  // depth axis -> down-right (front mouthpiece face!)
  const hz = 16;           // half thickness
  const det = ax * by - bx * ay;

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const combMask = new Uint8Array(N * N); // front silver mouthpiece & holes!
  const coverMask = new Uint8Array(N * N);

  for (let sy = 22; sy < N - 22; sy++) {
    for (let sx = 12; sx < N - 12; sx++) {
      const dx = sx - cx, dy = sy - cy;
      let hit = false, tu = 0, tv = 0, tw = 0;
      for (let step = 0; step <= 26; step++) {
        const w = 1.15 - step * 0.092;
        const rhsY = dy + w * hz;
        const u = (dx * by - bx * rhsY) / det;
        const v = (ax * rhsY - dx * ay) / det;
        if (Math.abs(u) > 1.06 || Math.abs(v) > 1.08) continue;
        // Rounded curved cover dome profile tapering softly at left & right ends
        const dome = 1 - 0.22 * u * u;
        const qx = Math.max(Math.abs(u) - 0.90, 0);
        const qy = Math.max(Math.abs(v) - 0.85, 0);
        const qz = Math.max(Math.abs(w) - 0.72 * dome, 0);
        const sdf = Math.hypot(qx * 1.4, qy * 1.2, qz * 1.0) +
                    Math.min(Math.max(Math.abs(u) - 0.90, Math.abs(v) - 0.85, Math.abs(w) - 0.72 * dome), 0) - 0.14;
        if (sdf <= 0) {
          let lo = w, hi = w + 0.092;
          for (let k = 0; k < 4; k++) {
            const mid = (lo + hi) * 0.5;
            const rY = dy + mid * hz;
            const mu = (dx * by - bx * rY) / det;
            const mv = (ax * rY - dx * ay) / det;
            const md = 1 - 0.22 * mu * mu;
            const mqx = Math.max(Math.abs(mu) - 0.90, 0);
            const mqy = Math.max(Math.abs(mv) - 0.85, 0);
            const mqz = Math.max(Math.abs(mid) - 0.72 * md, 0);
            const ms = Math.hypot(mqx * 1.4, mqy * 1.2, mqz * 1.0) +
                       Math.min(Math.max(Math.abs(mu) - 0.90, Math.abs(mv) - 0.85, Math.abs(mid) - 0.72 * md), 0) - 0.14;
            if (ms <= 0) lo = mid; else hi = mid;
          }
          const fY = dy + lo * hz;
          tu = (dx * by - bx * fY) / det;
          tv = (ax * fY - dx * ay) / det;
          tw = lo;
          hit = true;
          break;
        }
      }
      if (!hit) continue;
      const i = sy * N + sx;
      occ[i] = 1;

      if (tv > 0.72) {
        // FRONT EXPOSED SILVER MOUTHPIECE PLATE WITH 10 DISTINCT SQUARE HOLES!
        const uNorm = (tu + 0.86) / 1.72; // 0..1 spanning 10 holes
        const inHoleBand = Math.abs(tw) < 0.34 && uNorm >= 0.0 && uNorm <= 1.0;
        const cellPos = uNorm * 10;
        const cellFrac = cellPos - Math.floor(cellPos);
        const isHole = inHoleBand && cellFrac > 0.16 && cellFrac < 0.84;

        if (isHole) {
          // Dark deep square blow-chamber with subtle warm brass inner reed edge gleam!
          const rim = tw > 0.18 || cellFrac > 0.74;
          fb[i] = rim ? hex("#2b3654") : holeDark;
        } else {
          // Gleaming brushed metallic silver comb separator bars & top/bottom lips
          let l = 0.56 + tw * 0.28 - tu * 0.10;
          if (Math.abs(tw) < 0.42 && !isHole) l += 0.14;
          if (tw < -0.45) l -= 0.16;
          fb[i] = pick(chromeRamp, clamp(l, 0.18, 0.99), sx, sy, 0.45);
          combMask[i] = 1;
        }
      } else if (tu < -0.88 || tu > 0.88) {
        // Rounded curved chrome side wing caps
        const l = 0.48 + tw * 0.28 - (tu > 0 ? 0.18 : -0.10);
        fb[i] = pick(chromeRamp, clamp(l, 0.15, 0.96), sx, sy, 0.5);
        combMask[i] = 1;
      } else {
        // GLOSSY ENAMELED COBALT-BLUE METAL COVER PLATE!
        let l = 0.34 + tw * 0.30 - tv * 0.18 - tu * 0.06;
        // Curved embossed cover ridge along top crest
        if (Math.abs(tv + 0.10) < 0.24 && Math.abs(tu) < 0.72) {
          l += 0.13 * (1 - Math.abs(tv + 0.10) / 0.24);
        }
        // Subtle brushed horizontal specular streak
        if (tv > -0.60 && tv < -0.40) l += 0.16;
        // Engraved classic subtle double-stripe band flanking cover center
        if (Math.abs(Math.abs(tv + 0.08) - 0.32) < 0.045 && Math.abs(tu) < 0.78) {
          fb[i] = chromeRamp[12];
          coverMask[i] = 1;
          continue;
        }
        // Tiny gleaming chrome cover-plate mounting screws on left & right wings!
        for (const su of [-0.80, 0.80]) {
          const sd = Math.hypot((tu - su) * 5.2, (tv - 0.12) * 3.8);
          if (sd < 0.55) {
            fb[i] = sd < 0.18 ? hex("#1f2c4d") : chromeRamp[13];
            coverMask[i] = 1;
            break;
          }
        }
        if (coverMask[i]) continue;
        // Rear curved rim shadow edge
        if (tv < -0.78) l -= 0.14;
        // Crisp chrome front bezel directly bordering mouthpiece plate
        if (tv > 0.60) {
          fb[i] = pick(chromeRamp, clamp(0.62 + tw * 0.25, 0.25, 0.99), sx, sy, 0.45);
          combMask[i] = 1;
        } else {
          fb[i] = pick(blueRamp, clamp(l, 0.08, 0.99), sx, sy, 0.62);
          coverMask[i] = 1;
        }
      }
    }
  }

  // Build crisp selective silhouette outline once
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    const row = y * N;
    for (let x = 1; x < N - 1; x++) {
      const i = row + x;
      if (occ[i]) { outlined[i] = fb[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outlined[i] = y > 96 ? outDark : y < 60 ? outLit : outMid;
      }
    }
  }

  function drawStar(x, y, r) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? hex("#99e0ff") : hex("#ffffff");
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = c;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlined);

    // Smooth metallic sheen gliding smoothly back and forth across the 10-hole silver mouthpiece!
    const t = f / 48;
    const sweepPos = 18 + (0.5 - 0.5 * Math.cos(t * Math.PI * 2)) * 124;
    for (let y = 32; y < 134; y++) {
      const row = y * N;
      for (let x = 14; x < 150; x++) {
        const i = row + x;
        if (!combMask[i] && !coverMask[i]) continue;
        const d = Math.abs((x * 0.90 - y * 0.42) - (sweepPos - 36));
        if (d < 8) {
          const boost = combMask[i] ? 0.65 : 0.34;
          out[i] = mix(out[i], hex("#ffffff"), (1 - d / 8) * boost);
        }
      }
    }

    // Sparkle star sliding gently along the blue cover crest
    const p = Math.sin(t * Math.PI * 2);
    if (Math.abs(p) > 0.55) {
      drawStar(p > 0 ? 116 : 48, p > 0 ? 52 : 76, Math.round((Math.abs(p) - 0.45) * 9));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_blue_harmonica_hi;
},
function(){
const inst_red_maracas_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const redRamp = buildRamp([
    "#3d0814", "#6e1020", "#a61c2a", "#d43339",
    "#f05b54", "#ff9285", "#ffd1c7", "#fff5f2"
  ], 18);
  const yellowRamp = buildRamp(["#73440a", "#bd7e16", "#ebba28", "#ffdf5c", "#fff6a8"], 10);
  const greenRamp = buildRamp(["#0f3822", "#1b6138", "#2d944e", "#58c46c", "#9ee6a2"], 10);
  const woodRamp = buildRamp(["#26100a", "#4a1f12", "#73341d", "#9e4e2a", "#c97442", "#e6a06c"], 12);
  const outDark = hex("#290b10");
  const outMid = hex("#52151e");
  const outLit = hex("#85252d");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.55);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Pre-render one canonical upright gorgeous maraca sprite (68x112), then rotate cleanly per frame!
  const mW = 68, mH = 112;
  const mBuf = new Uint32Array(mW * mH);
  const mOcc = new Uint8Array(mW * mH);
  const mcx = 34;

  // Handle (y: 58..105)
  for (let y = 58; y <= 105; y++) {
    const t = (y - 58) / 47;
    const halfW = t < 0.14 ? 6.8 - t * 6.5 :
                  t < 0.84 ? 5.8 + Math.sin(t * Math.PI) * 1.0 :
                  5.8 + 2.0 * Math.sin(((t - 0.84) / 0.16) * Math.PI);
    for (let x = Math.floor(mcx - halfW); x <= Math.ceil(mcx + halfW); x++) {
      const u = (x - mcx) / halfW;
      if (Math.abs(u) > 1) continue;
      if (y > 100) {
        const vv = (y - 100) / 5;
        if (u * u + vv * vv > 1) continue;
      }
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      let l = 0.40 + 0.36 * z - 0.28 * u + Math.sin(y * 0.45) * 0.03;
      if (y < 65) {
        const ring = y < 61 ? greenRamp : yellowRamp;
        mBuf[y * mW + x] = pick(ring, clamp(l + 0.16, 0.15, 0.96), x, y, 0.45);
      } else {
        mBuf[y * mW + x] = pick(woodRamp, clamp(l, 0.08, 0.95), x, y, 0.55);
      }
      mOcc[y * mW + x] = 1;
    }
  }

  // Plump painted gourd head (center y: 34, rx: 23.5, ry: 27)
  for (let y = 6; y <= 65; y++) {
    const v = (y - 34) / 28;
    if (Math.abs(v) > 1) continue;
    const taper = 1 - 0.16 * clamp(v, 0, 1) - 0.10 * Math.pow(clamp(v, 0, 1), 2);
    const rxAt = 23.5 * Math.sqrt(Math.max(0, 1 - v * v)) * taper;
    if (rxAt < 0.8) continue;
    for (let x = Math.floor(mcx - rxAt); x <= Math.ceil(mcx + rxAt); x++) {
      const u = (x - mcx) / rxAt;
      if (Math.abs(u) > 1) continue;
      const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u * 0.9 + v * v * 0.85)));
      let l = 0.40 - 0.34 * u - 0.36 * v + 0.36 * z;
      const gl = Math.hypot((u + 0.38) / 0.34, (v + 0.38) / 0.28);
      if (gl < 1) l += (1 - gl) * 0.44;
      const zig = Math.sin(u * Math.PI * 3.8) * 0.07;
      const bandV = v - zig - 0.08;
      if (bandV > -0.22 && bandV < -0.02) {
        mBuf[y * mW + x] = pick(yellowRamp, clamp(l + 0.08, 0.15, 0.98), x, y, 0.45);
      } else if (bandV >= -0.02 && bandV < 0.19) {
        mBuf[y * mW + x] = pick(greenRamp, clamp(l + 0.04, 0.12, 0.96), x, y, 0.45);
      } else if (Math.abs(bandV + 0.25) < 0.045 || Math.abs(bandV - 0.22) < 0.045) {
        const dot = Math.cos(u * Math.PI * 5.0) > 0.35;
        mBuf[y * mW + x] = dot ? hex("#fff4a3") : pick(redRamp, clamp(l, 0.08, 0.99), x, y, 0.5);
      } else {
        mBuf[y * mW + x] = pick(redRamp, clamp(l, 0.06, 0.99), x, y, 0.58);
      }
      mOcc[y * mW + x] = 1;
    }
  }

  function blitMaraca(targetBuf, targetOcc, pivotX, pivotY, angle, maskId, mArr) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const pivSrcX = mcx, pivSrcY = 102;
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const dx = x - pivotX, dy = y - pivotY;
        const sx = Math.round(pivSrcX + dx * ca + dy * sa);
        const sy = Math.round(pivSrcY - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= mW || sy >= mH) continue;
        const si = sy * mW + sx;
        if (!mOcc[si]) continue;
        const di = y * N + x;
        // Internal crisp seam outline when foreground maraca overlaps background one
        if (targetOcc[di] && mArr[di] !== maskId) {
          targetBuf[di] = mBuf[si];
        } else {
          targetBuf[di] = mBuf[si];
        }
        targetOcc[di] = 1;
        mArr[di] = maskId;
      }
    }
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const owner = new Uint8Array(N * N);

  function drawMotionArc(cx, cy, rad, a0, a1, col) {
    for (let i = 0; i <= 14; i++) {
      const a = a0 + (a1 - a0) * (i / 14);
      const px = Math.round(cx + Math.cos(a) * rad);
      const py = Math.round(cy + Math.sin(a) * rad);
      if (px > 4 && py > 4 && px < N - 5 && py < N - 5) {
        out[py * N + px] = col;
        out[py * N + px + 1] = col;
      }
    }
  }

  function drawStar(x, y, r) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? hex("#ffe066") : hex("#ffffff");
      if (cx + k > 3 && cx + k < N - 4 && cy > 3 && cy < N - 4) out[cy * N + cx + k] = c;
      if (cy + k > 3 && cy + k < N - 4 && cx > 3 && cx < N - 4) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    fb.fill(0); occ.fill(0); owner.fill(0);

    // Lively alternating shaka-shaka rhythm (2 smooth expressive shakes per 48 frames!)
    const shakeL = Math.sin(ph * 2) * 0.16;
    const shakeR = Math.sin(ph * 2 + Math.PI + 0.35) * 0.16;
    const bobL = Math.max(0, Math.sin(ph * 2)) * -4.5;
    const bobR = Math.max(0, Math.sin(ph * 2 + Math.PI + 0.35)) * -4.5;

    // 1. Back-right maraca (angled neatly outward right)
    blitMaraca(fb, occ, 75, 132 + bobR, -0.44 + shakeR, 1, owner);

    // 2. Front-left maraca (angled outward left, crossing cleanly in front!)
    const frontMask = new Uint8Array(N * N);
    const frontBuf = new Uint32Array(N * N);
    blitMaraca(frontBuf, frontMask, 89, 133 + bobL, 0.44 + shakeL, 2, new Uint8Array(N * N));
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (!frontMask[i] && owner[i] === 1 && (frontMask[i - 1] || frontMask[i + 1] || frontMask[i - N] || frontMask[i + N])) {
          fb[i] = outDark;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (frontMask[i]) { fb[i] = frontBuf[i]; occ[i] = 1; owner[i] = 2; }
    }

    // Final selective outline
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (occ[i]) { out[i] = fb[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 106 ? outDark : y < 52 ? outLit : outMid;
        }
      }
    }
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (!out[i] && y > 96 && occ[i - N] && !occ[i + N]) out[i] = outDark;
      }
    }

    // Joyful fiesta shake motion arcs & yellow rhythm sparkles!
    const peakL = Math.sin(ph * 2);
    if (peakL > 0.45) {
      drawMotionArc(42, 48, 28, 2.3, 3.25, hex("#ffdf66"));
      drawStar(31, 35, Math.round(peakL * 4.5));
    }
    if (peakL < -0.45) {
      drawMotionArc(122, 46, 28, -0.1, 0.80, hex("#ffdf66"));
      drawStar(133, 34, Math.round((-peakL) * 4.5));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_red_maracas_hi;
},
function(){
const inst_silver_triangle_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const silverRamp = buildRamp([
    "#262d42", "#465373", "#6e80a3", "#9fb2cf",
    "#cfe0f2", "#edf4fc", "#ffffff"
  ], 18);
  const blueRamp = buildRamp([
    "#0f2254", "#1b3f94", "#2e6bd1", "#5ba0f2", "#a3d1ff"
  ], 12);
  const outDark = hex("#1b2133");
  const outMid = hex("#3a4561");
  const outLit = hex("#657499");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.48);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  function drawMetalBar(buf, occ, x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.ceil(len * 2.5);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      const span = Math.ceil(r) + 1;
      for (let dyi = -span; dyi <= span; dyi++) {
        for (let dxi = -span; dxi <= span; dxi++) {
          const d = Math.hypot(dxi, dyi);
          if (d > r) continue;
          const px = Math.round(cx + dxi), py = Math.round(cy + dyi);
          if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
          const w = (dxi * nx + dyi * ny) / r;
          // Brushed metallic steel cylindrical reflection gradient
          let l = 0.56 - w * 0.42 - (dyi / r) * 0.20 + (dxi < 0 ? 0.12 : -0.05);
          if (Math.abs(w + 0.35) < 0.25) l += 0.28;
          buf[py * N + px] = pick(ramp, clamp(l, 0.10, 0.99), px, py, 0.45);
          occ[py * N + px] = 1;
        }
      }
    }
  }

  function drawCordLoop(buf, occ) {
    // Braided cobalt-blue hanging cord loop knotted at top apex (70, 44)
    const cx = 70, cy = 27, rx = 7.5, ry = 13.5;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      const braid = Math.sin(i * 1.45) * 0.14;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.6) continue;
          const x = Math.round(px + dx), y = Math.round(py + dy);
          if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
          const l = 0.46 + (1 - d / 2.6) * 0.34 - dx * 0.10 - dy * 0.10 + braid;
          buf[y * N + x] = pick(blueRamp, clamp(l, 0.12, 0.98), x, y, 0.4);
          occ[y * N + x] = 1;
        }
      }
    }
    // Tight blue knot wrap clasping the top vertex
    drawMetalBar(buf, occ, 66, 39, 74, 39, 3.6, blueRamp);
  }

  // Draw crisp equilateral steel triangle with classic acoustic gap at bottom-right corner!
  function drawTriangle(buf, occ, vibX, vibY) {
    const ax = 70 + vibX, ay = 44 + vibY;     // top apex
    const bx = 26 + vibX, by = 130 + vibY;    // bottom-left bend
    const cx = 114 + vibX, cy = 130 + vibY;   // bottom-right open gap corner!
    const rBar = 4.6;

    // 1. Braided blue hanging loop
    drawCordLoop(buf, occ);
    // 2. Left bar (apex -> bottom-left rounded bend)
    drawMetalBar(buf, occ, ax, ay, bx, by, rBar, silverRamp);
    // 3. Bottom bar stopping cleanly 12px short of bottom-right corner!
    drawMetalBar(buf, occ, bx, by, cx - 12, cy, rBar, silverRamp);
    // 4. Right bar stopping cleanly 12px short above bottom-right corner!
    drawMetalBar(buf, occ, ax, ay, cx - 5, cy - 12, rBar, silverRamp);
    // Crisp dark circular cut-end caps facing the acoustic open gap
    for (const [ex, ey] of [[cx - 12, cy], [cx - 5, cy - 12]]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) <= 2.9) {
            buf[Math.round(ey + dy) * N + Math.round(ex + dx)] = silverRamp[6];
          }
        }
      }
    }
  }

  function drawBeater(buf, occ, tipX, tipY, endX, endY) {
    // Slender steel striker wand with ergonomic blue rubber grip handle!
    drawMetalBar(buf, occ, tipX, tipY, endX, endY, 2.7, silverRamp);
    // Blue grip sleeve covering upper/outer 42% of shaft
    const gx0 = tipX + (endX - tipX) * 0.56;
    const gy0 = tipY + (endY - tipY) * 0.56;
    drawMetalBar(buf, occ, gx0, gy0, endX, endY, 4.1, blueRamp);
  }

  function drawRippleRing(cx, cy, rad, col) {
    const steps = Math.max(24, Math.ceil(rad * 6));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = Math.round(cx + Math.cos(a) * rad);
      const py = Math.round(cy + Math.sin(a) * rad);
      if (px > 4 && py > 4 && px < N - 5 && py < N - 5) {
        out[py * N + px] = col;
      }
    }
  }

  function drawStar(x, y, r) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.5 ? hex("#99e0ff") : hex("#ffffff");
      if (cx + k > 3 && cx + k < N - 4 && cy > 3 && cy < N - 4) out[cy * N + cx + k] = c;
      if (cy + k > 3 && cy + k < N - 4 && cx > 3 && cx < N - 4) out[(cy + k) * N + cx] = c;
    }
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const triBuf = new Uint32Array(N * N);
  const triOcc = new Uint8Array(N * N);
  drawTriangle(triBuf, triOcc, 0, 0);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    // Two resonant "ting!" strikes every 24 frames!
    const t = f % 24;
    let swing = 0;
    if (t < 4) swing = t / 4;
    else if (t < 11) swing = 1 - (t - 4) / 7;

    // Gentle acoustic metallic ring tremor right after impact
    const ringShift = (t >= 4 && t <= 16) ? Math.round(Math.sin((t - 4) * 2.4) * Math.exp(-(t - 4) * 0.25) * 1.8) : 0;

    fb.fill(0); occ.fill(0);
    for (let y = 10; y < 142; y++) {
      const row = y * N;
      for (let x = 18; x < 126; x++) {
        if (triOcc[row + x]) {
          fb[row + x + ringShift] = triBuf[row + x];
          occ[row + x + ringShift] = 1;
        }
      }
    }

    // Striker wand pivoted near upper-right edge, tapping right bar cleanly at (92, 86)!
    const tipX = 112 - swing * 18;
    const tipY = 81 + swing * 6;
    const endX = 142 - swing * 3;
    const endY = 58 + swing * 2;
    drawBeater(fb, occ, tipX, tipY, endX, endY);

    // Final crisp selective outline (tight bounding box)
    out.fill(0);
    for (let y = 10; y < 142; y++) {
      const row = y * N;
      for (let x = 16; x < 150; x++) {
        const i = row + x;
        if (occ[i]) { out[i] = fb[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 112 ? outDark : y < 48 ? outLit : outMid;
        }
      }
    }

    // Expanding luminous silver acoustic sound ripples radiating from strike point (93, 88)!
    if (t >= 4 && t <= 20) {
      const rt = (t - 4) / 16;
      const r1 = 6 + rt * 32;
      drawRippleRing(93, 88, r1, rt < 0.5 ? hex("#ffffff") : hex("#b5e2ff"));
      if (t >= 7) {
        const rt2 = (t - 7) / 16;
        drawRippleRing(93, 88, 4 + rt2 * 24, hex("#8fd0ff"));
      }
      if (t <= 10) {
        const sp = 1 - (t - 4) / 6;
        drawStar(93, 88, Math.round(sp * 9));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_silver_triangle_hi;
},
function(){
const inst_wooden_recorder_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const ivoryRamp = buildRamp([
    "#5c4d42", "#877363", "#b5a08c", "#d9c8b4",
    "#efe3d3", "#faf4eb", "#ffffff"
  ], 16);
  const woodRamp = buildRamp([
    "#29110a", "#4f2213", "#7a391e", "#a6552c",
    "#cc7741", "#e89e64", "#f7c694"
  ], 16);
  const holeDark = hex("#1c0a06");
  const outDark = hex("#26120b");
  const outMid = hex("#4d2a1b");
  const outLit = hex("#7d4f33");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.55);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Oriented diagonally from foot-joint lower-left (-74) to mouthpiece tip upper-right (+74)!
  const cx = 80, cy = 84;
  const ux = 0.7071, uy = -0.7071; // toward mouthpiece upper-right
  const vx = 0.7071, vy = 0.7071;  // perpendicular down-right

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function tubeHalfWidth(s) {
    // s in [-74 .. +72]
    if (s < -74 || s > 72) return 0;
    if (s > 54) {
      // Tapered beaked soprano recorder mouthpiece!
      return 10.6 - ((s - 54) / 18) * 5.2;
    }
    if (s > 36 && s <= 54) return 10.8; // head joint
    if (s > 28 && s <= 36) return 12.6; // turned ivory head decorative joint collar!
    if (s > -40 && s <= 28) return 9.6; // slender mid barrel
    if (s > -48 && s <= -40) return 12.2; // foot joint collar ring
    // Flared wooden/ivory foot bell
    const ft = (-48 - s) / 26;
    return 10.2 + Math.pow(ft, 1.4) * 3.8;
  }

  // Rasterize recorder barrel & ornate turned joints
  for (let y = 14; y < 152; y++) {
    for (let x = 14; x < 152; x++) {
      const dx = x - cx, dy = y - cy;
      const s = dx * ux + dy * uy;
      const w = dx * vx + dy * vy;
      const hw = tubeHalfWidth(s);
      if (hw < 0.5 || Math.abs(w) > hw) continue;
      // Soft rounded foot/mouthpiece end ellipses
      if (s < -71) {
        const u = (s + 71) / 3, v = w / hw;
        if (u * u + v * v > 1) continue;
      }
      if (s > 69) {
        const u = (s - 69) / 3, v = w / hw;
        if (u * u + v * v > 1) continue;
      }

      const i = y * N + x;
      occ[i] = 1;
      const nw = w / hw;
      const z = Math.sqrt(Math.max(0, 1 - nw * nw));
      // Satin cylindrical sheen band along top-left flank
      let l = 0.42 + 0.36 * z - 0.34 * nw;
      if (nw > -0.66 && nw < -0.22) l += 0.16;

      // Iconic two-tone cream-ivory & warm honey-wood sections!
      const isIvory = (s > 28) || (s > -48 && s <= -40) || (s < -65);
      // Subtle groove shadow lines flanking decorative turned ivory collar rings
      if ((Math.abs(s - 36) < 1.3) || (Math.abs(s - 28) < 1.3) ||
          (Math.abs(s + 40) < 1.3) || (Math.abs(s + 48) < 1.3) ||
          (Math.abs(s + 65) < 1.1)) {
        l -= 0.28;
      }
      // Subtle dark inner wood bore visible right at open foot bell bottom
      if (s < -70.5 && Math.abs(w) < 6.5) {
        fb[i] = holeDark;
        continue;
      }
      // Dark mouthpiece airway slit at very tip
      if (s > 69.5 && Math.abs(w) < 3.4) {
        fb[i] = holeDark;
        continue;
      }
      // Fine satin wood grain lengthwise striations on wood body
      if (!isIvory) l += Math.sin(w * 2.1 + s * 0.08) * 0.04;
      fb[i] = pick(isIvory ? ivoryRamp : woodRamp, clamp(l, 0.08, 0.99), x, y, 0.48);
    }
  }

  // Sculpted dark labium windway opening (sound hole!) on upper ivory head joint (s: 42..50)
  for (let y = 30; y < 78; y++) {
    for (let x = 90; x < 140; x++) {
      const dx = x - cx, dy = y - cy;
      const s = dx * ux + dy * uy;
      const w = dx * vx + dy * vy;
      if (s >= 41 && s <= 51 && Math.abs(w) <= 3.6) {
        // Beveled ivory ramp on front edge of labium opening
        fb[y * N + x] = s < 44.5 ? ivoryRamp[4] : holeDark;
      }
    }
  }

  // 7 crisp recessed dark tone holes aligned along barrel (last one twin-hole style!)
  const holes = [
    { s: 18, r: 2.8 },
    { s: 8, r: 2.8 },
    { s: -2, r: 2.8 },
    { s: -12, r: 2.6 },
    { s: -22, r: 2.9 },
    { s: -32, r: 2.9 },
    { s: -54, r: 2.3, twin: true }
  ];
  for (const h of holes) {
    const offsets = h.twin ? [-2.1, 2.1] : [0];
    for (const wo of offsets) {
      const hx = cx + h.s * ux + wo * vx;
      const hy = cy + h.s * uy + wo * vy;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          const px = Math.round(hx + dx), py = Math.round(hy + dy);
          if (d <= h.r) {
            fb[py * N + px] = d > h.r - 0.8 && dy > 0 ? hex("#542815") : holeDark;
          } else if (d <= h.r + 0.9 && (dx + dy > 0.5)) {
            // Subtle lit lower rim chamfer catching overhead light
            fb[py * N + px] = mix(fb[py * N + px], hex("#ffebd2"), 0.35);
          }
        }
      }
    }
  }

  // Crisp selective silhouette outline
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    const row = y * N;
    for (let x = 1; x < N - 1; x++) {
      const i = row + x;
      if (occ[i]) { outlined[i] = fb[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        outlined[i] = y > 106 ? outDark : y < 56 ? outLit : outMid;
      }
    }
  }

  // Gentle floating musical light orbs rising from the windway opening!
  const motes = [
    { x0: 111, y0: 46, off: 0, h: 28, sz: 3, col: hex("#fff7d6") },
    { x0: 118, y0: 42, off: 16, h: 26, sz: 2, col: hex("#e8f4ff") },
    { x0: 105, y0: 50, off: 32, h: 30, sz: 3, col: hex("#ffffff") },
    { x0: 124, y0: 46, off: 24, h: 24, sz: 2, col: hex("#fff0d4") }
  ];

  function drawStar(x, y, r, col) {
    const cx0 = Math.round(x), cy0 = Math.round(y), len = Math.round(r);
    if (cx0 < 5 || cy0 < 5 || cx0 > N - 6 || cy0 > N - 6) return;
    if (len <= 1) {
      out[cy0 * N + cx0] = hex("#ffffff");
      return;
    }
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > 1 ? col : hex("#ffffff");
      out[cy0 * N + cx0 + k] = c;
      out[(cy0 + k) * N + cx0] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(outlined);

    // Subtle soft glossy sheen gliding slowly along the wooden barrel
    const sweep = 20 + (f / 48) * 185;
    for (let y = 18; y < 148; y++) {
      const row = y * N;
      for (let x = 18; x < 148; x++) {
        const i = row + x;
        if (!occ[i]) continue;
        const d = Math.abs((x * 0.72 - y * 0.68) - (sweep - 108));
        if (d < 6) out[i] = mix(out[i], hex("#fff8e8"), (1 - d / 6) * 0.28);
      }
    }

    // Soft white musical light motes rising from the labium windway
    for (const m of motes) {
      const t = ((f + m.off) % 48) / 48;
      const mx = m.x0 + Math.sin(t * Math.PI * 2 + m.off) * 5;
      const my = m.y0 - t * m.h;
      const env = Math.sin(t * Math.PI);
      const r = Math.round(env * m.sz);
      if (r >= 1) drawStar(mx, my, r, m.col);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_wooden_recorder_hi;
},
function(){
const inst_red_accordion_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const redRamp = buildRamp([
    "#380714", "#660e20", "#9c1928", "#cc3138",
    "#ec5c5b", "#ff9691", "#ffd2cc", "#fff2f0"
  ], 18);
  const bellowRamp = buildRamp([
    "#3c3f59", "#656b8c", "#97a0bd", "#c6cde0",
    "#e5eaf5", "#f7f9fd", "#ffffff"
  ], 14);
  const chromeRamp = buildRamp([
    "#2f3852", "#59688c", "#8c9ec2", "#c4d3e8", "#f2f7fd", "#ffffff"
  ], 12);
  const ebonyRamp = buildRamp(["#0f0f1a", "#1e1f30", "#343652", "#4e5273"], 8);
  const ivoryWhite = hex("#fcfbff");
  const ivorySide = hex("#d2d6e8");
  const outDark = hex("#260812");
  const outMid = hex("#4f1220");
  const outLit = hex("#7d2130");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.55);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function fillRoundBox(x0, y0, x1, y1, rad, ramp, isRed) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        // Rounded corner SDF
        const cx = clamp(x, x0 + rad, x1 - rad);
        const cy = clamp(y, y0 + rad, y1 - rad);
        const d = Math.hypot(x - cx, y - cy);
        if (d > rad) continue;
        const u = (x - (x0 + x1) * 0.5) / ((x1 - x0) * 0.5);
        const v = (y - (y0 + y1) * 0.5) / ((y1 - y0) * 0.5);
        let l = 0.56 - u * 0.22 - v * 0.24;
        // Glossy celluloid bevel rim highlights on rounded red lacquer boxes!
        if (isRed) {
          if (d > rad - 2.5 && v < 0) l += 0.22;
          if (v < -0.78 && Math.abs(u) < 0.85) l += 0.16;
          if (v > 0.72) l -= 0.18;
          // Crisp vertical specular lacquer reflection strip
          if (u > -0.72 && u < -0.45 && Math.abs(v) < 0.82) l += 0.18;
        }
        fb[y * N + x] = pick(ramp, clamp(l, 0.08, 0.99), x, y, 0.5);
        occ[y * N + x] = 1;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    // Breathing bellows expansion! (-7px squeezed to +8px full lush inhale!)
    const expand = Math.round(Math.sin(ph) * 8);

    fb.fill(0); occ.fill(0);

    const bHalfW = 24 + expand; // central bellows half-width!
    const bX0 = 82 - bHalfW;
    const bX1 = 82 + bHalfW;
    const boxY0 = 38, boxY1 = 126;

    // 1. Central pleated WHITE accordion bellows (7 crisp deep triangular accordion pleats!)
    const pleats = 7;
    const pW = (bX1 - bX0) / pleats;
    for (let y = boxY0 + 3; y <= boxY1 - 3; y++) {
      const v = (y - (boxY0 + 3)) / (boxY1 - boxY0 - 6);
      for (let x = bX0; x <= bX1; x++) {
        const u = (x - bX0) / pW;
        const frac = u - Math.floor(u); // 0..1 within one V-pleat
        const slope = frac < 0.5 ? (frac * 2) : ((1 - frac) * 2); // 0 valley -> 1 bright ridge!
        let l = 0.18 + slope * 0.72 - v * 0.18;
        // Crisp dark inner shadow strip inside every deep valley groove!
        if (frac < 0.08 || frac > 0.92) l = 0.08;
        // Subtle metallic silver corner gusset plates capping top & bottom of each pleat fold!
        if ((v < 0.07 || v > 0.93) && frac > 0.30 && frac < 0.70) {
          fb[y * N + x] = pick(chromeRamp, clamp(0.65 + (frac - 0.5) * 0.4, 0.2, 0.98), x, y, 0.4);
        } else {
          // Subtle crimson lining strip visible inside recessed inner pleat corners when expanded!
          if (expand > 1 && (frac < 0.14 || frac > 0.86) && v > 0.1 && v < 0.9) {
            fb[y * N + x] = mix(pick(bellowRamp, l, x, y, 0.45), hex("#cc3138"), 0.42);
          } else {
            fb[y * N + x] = pick(bellowRamp, clamp(l, 0.04, 0.99), x, y, 0.48);
          }
        }
        occ[y * N + x] = 1;
      }
    }

    // 2. Left crimson-red TREBLE housing + full crisp piano keyboard!
    const lx0 = bX0 - 38;
    const lx1 = bX0;
    fillRoundBox(lx0, boxY0, lx1, boxY1, 7, redRamp, true);
    // Chrome edge trim frame bar where left housing clasps bellows
    for (let y = boxY0 + 2; y <= boxY1 - 2; y++) {
      for (let x = lx1 - 3; x <= lx1; x++) {
        fb[y * N + x] = pick(chromeRamp, 0.62 - ((y - boxY0) / 88) * 0.25, x, y, 0.4);
      }
    }
    // Decorative chrome treble grille vents on outer left edge
    for (let gy = boxY0 + 14; gy <= boxY1 - 14; gy += 9) {
      for (let gx = lx0 + 4; gx <= lx0 + 12; gx++) {
        fb[gy * N + gx] = hex("#260812");
        fb[(gy + 1) * N + gx] = hex("#260812");
        fb[(gy + 2) * N + gx] = chromeRamp[8];
      }
    }
    // Vertical row of 9 crisp white ivory piano keys (facing front!)
    const keyX0 = lx0 + 15, keyX1 = lx1 - 6;
    const keyH = 8;
    const keyTop = boxY0 + 8;
    for (let k = 0; k < 9; k++) {
      const ky0 = keyTop + k * keyH;
      for (let y = ky0; y < ky0 + keyH - 1; y++) {
        for (let x = keyX0; x <= keyX1; x++) {
          const isEdge = x === keyX0 || x === keyX1 || y === ky0 + keyH - 2;
          fb[y * N + x] = isEdge ? ivorySide : ivoryWhite;
        }
      }
      // Dark crisp separator groove between piano keys
      for (let x = keyX0; x <= keyX1; x++) fb[(ky0 + keyH - 1) * N + x] = hex("#383a54");
    }
    // Authentic raised black piano sharp/flat keys (grouped 2-3-2!)
    for (const k of [0, 1, 3, 4, 5, 7]) {
      const ky = keyTop + k * keyH + 5;
      for (let y = ky; y < ky + 5; y++) {
        for (let x = keyX0; x <= keyX0 + 9; x++) {
          const topHi = y === ky && x < keyX0 + 8;
          fb[y * N + x] = topHi ? ebonyRamp[5] : ebonyRamp[y === ky + 4 ? 0 : 2];
        }
      }
    }

    // 3. Right crimson-red BASS housing + neat rows of pearl chord buttons!
    const rx0 = bX1;
    const rx1 = bX1 + 36;
    fillRoundBox(rx0, boxY0, rx1, boxY1, 7, redRamp, true);
    // Chrome edge trim frame bar where right housing clasps bellows
    for (let y = boxY0 + 2; y <= boxY1 - 2; y++) {
      for (let x = rx0; x <= rx0 + 3; x++) {
        fb[y * N + x] = pick(chromeRamp, 0.68 - ((y - boxY0) / 88) * 0.25, x, y, 0.4);
      }
    }
    // Two vertical columns of gleaming round pearl-white bass chord buttons!
    for (const bxOff of [14, 24]) {
      for (let k = 0; k < 6; k++) {
        const bcx = rx0 + bxOff;
        const bcy = boxY0 + 17 + k * 11;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= 2.6) {
              fb[(bcy + dy) * N + bcx + dx] = d < 1.2 && dx <= 0 && dy <= 0 ? hex("#ffffff") : ivorySide;
            } else if (d <= 3.3) {
              fb[(bcy + dy) * N + bcx + dx] = hex("#380714");
            }
          }
        }
      }
    }

    // Top & bottom glossy chrome snap-strap clasps binding the bellows closed!
    for (const sy of [boxY0 + 1, boxY1 - 6]) {
      for (let y = sy; y <= sy + 5; y++) {
        for (let x = lx1 - 6; x <= lx1 + 6; x++) {
          fb[y * N + x] = pick(ebonyRamp, y === sy ? 0.8 : 0.2, x, y, 0.3);
          occ[y * N + x] = 1;
        }
        for (let x = rx0 - 6; x <= rx0 + 6; x++) {
          fb[y * N + x] = pick(ebonyRamp, y === sy ? 0.8 : 0.2, x, y, 0.3);
          occ[y * N + x] = 1;
        }
      }
      // Shiny silver snap studs
      fb[(sy + 2) * N + lx1 - 2] = chromeRamp[11];
      fb[(sy + 2) * N + rx0 + 2] = chromeRamp[11];
    }

    // Final crisp selective silhouette outline
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (occ[i]) { out[i] = fb[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 114 ? outDark : y < 48 ? outLit : outMid;
        }
      }
    }
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (!out[i] && y > 112 && occ[i - N] && !occ[i + N]) out[i] = outDark;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_red_accordion_hi;
},
function(){
const inst_brass_cymbals_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(r + ((b & 255) - r) * t)) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16)) >>> 0;
  }
  function buildRamp(stops, steps) {
    const src = stops.map(hex);
    const arr = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      arr[i] = mix(src[k], src[k + 1], p - k);
    }
    return arr;
  }

  const brassRamp = buildRamp([
    "#3a1c06", "#66340a", "#995410", "#c97a18",
    "#eaa324", "#ffd04b", "#ffea8c", "#fff9d4", "#ffffff"
  ], 20);
  const leatherRamp = buildRamp(["#26100a", "#4d2115", "#7a3824", "#a8563a"], 10);
  const outDark = hex("#2e1505");
  const outMid = hex("#5c2e0a");
  const outLit = hex("#965614");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, x, y, dAmt) {
    const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (dAmt || 0.5);
    const i = clamp(Math.floor(v * (ramp.length - 1) + d), 0, ramp.length - 1);
    return ramp[i];
  }

  // Draw one angled orchestral crash cymbal with lathe-turn concentric grooves, bowtie sheen, raised bell cup & leather grip strap!
  function drawCymbal(buf, occ, cx, cy, side, tiltOff) {
    // side: -1 left cymbal (face tilted slightly right/front), +1 right cymbal (tilted left/front)
    const rx = 25, ry = 55;
    const bellCx = cx + side * -3;
    const bellCy = cy;

    // 1. Rear brass thickness rim (gives genuine forged metal dish depth!)
    const backX = cx + side * 4;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(backX - rx - 1); x <= Math.ceil(backX + rx + 1); x++) {
        const u = (x - backX) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        buf[y * N + x] = pick(brassRamp, clamp(0.18 + (1 - v) * 0.22, 0.06, 0.55), x, y, 0.45);
        occ[y * N + x] = 1;
      }
    }

    // 2. Main lathe-turned golden brass cymbal dish face!
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const r = Math.sqrt(d);
        const ang = Math.atan2(v, u);

        // Authentic concentric lathe-turn tonal grooves!
        const lathe = Math.sin(r * 44) * 0.055;
        // Signature anisotropic radial BOWTIE specular reflection sheen fanning out from center cup!
        const bowtie = Math.pow(Math.cos(ang * 2 + side * 0.55 - tiltOff), 2);
        let l = 0.30 + bowtie * 0.52 - v * 0.16 - u * side * 0.14 + lathe;

        // Crisp bright rolled brass lip highlight around outer rim
        if (r > 0.90) l += 0.14;
        // Slight recessed dark valley ring right around base of central bell cup
        if (r > 0.24 && r < 0.34) l -= 0.26;
        // Raised domed central brass bell cup!
        const bu = (x - bellCx) / 10, bv = (y - bellCy) / 19;
        const bd = bu * bu + bv * bv;
        if (bd < 1) {
          const bz = Math.sqrt(1 - bd);
          l = 0.36 + bz * 0.42 - bu * 0.22 - bv * 0.28;
          if (-0.3 * bu - 0.4 * bv + 0.85 * bz > 0.90) l += 0.32;
        }
        buf[y * N + x] = pick(brassRamp, clamp(l, 0.08, 0.99), x, y, 0.5);
        occ[y * N + x] = 1;
      }
    }

    // 3. Sleek brass mounting collar & warm brown leather grommet seam centered on bell cup!
    for (let y = bellCy - 6; y <= bellCy + 6; y++) {
      for (let x = bellCx - 3; x <= bellCx + 3; x++) {
        const u = (x - bellCx) / 2.2, v = (y - bellCy) / 4.8;
        const d = u * u + v * v;
        if (d <= 1) {
          buf[y * N + x] = d < 0.25 ? hex("#5c2814") : pick(leatherRamp, clamp(0.55 - v * 0.25 - u * 0.2, 0.20, 0.90), x, y, 0.35);
        }
      }
    }
    // Outer curved dark-leather finger grip loop peeking cleanly from back rim side of each cymbal!
    const strapCx = cx + side * -12;
    const strapCy = cy;
    for (let i = 0; i < 40; i++) {
      const a = -1.2 + (i / 39) * 2.4;
      const sx = strapCx + Math.cos(a) * side * 12;
      const sy = strapCy + Math.sin(a) * 16;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) > 2.3) continue;
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          if (Math.abs(px - bellCx) < 6 && Math.abs(py - bellCy) < 10) continue;
          // Draw behind rim visually only on exterior side
          if (side < 0 ? px < cx - 10 : px > cx + 10) {
            buf[py * N + px] = pick(leatherRamp, clamp(0.55 - dy * 0.15, 0.12, 0.92), px, py, 0.4);
            occ[py * N + px] = 1;
          }
        }
      }
    }
  }

  function drawStar(x, y, r, col) {
    if (r <= 0) return;
    const cx = Math.round(x), cy = Math.round(y), len = Math.round(r);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) > len * 0.45 ? col : hex("#ffffff");
      if (cx + k > 3 && cx + k < N - 4 && cy > 3 && cy < N - 4) out[cy * N + cx + k] = c;
      if (cy + k > 3 && cy + k < N - 4 && cx > 3 && cx < N - 4) out[(cy + k) * N + cx] = c;
    }
    if (len >= 4) {
      const dLen = Math.round(len * 0.55);
      for (let k = -dLen; k <= dLen; k++) {
        const c = Math.abs(k) > 1 ? col : hex("#ffffff");
        if (cx + k > 3 && cx + k < N - 4 && cy + k > 3 && cy + k < N - 4) out[(cy + k) * N + cx + k] = c;
        if (cx + k > 3 && cx + k < N - 4 && cy - k > 3 && cy - k < N - 4) out[(cy - k) * N + cx + k] = c;
      }
    }
  }

  const fb = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    // Energetic orchestral CRASH rhythm twice every 48 frames (every 24 frames)!
    const t = f % 24;
    // Gap between cymbal centers: pulls apart slightly (anticipation), SLAMS together at t=8, bounces apart!
    let gap;
    if (t < 6) gap = 22 + Math.sin((t / 6) * Math.PI * 0.5) * 14; // pull apart wide (22 -> 36)
    else if (t < 8) gap = 36 - ((t - 6) / 2) * 20; // fast crash slam (36 -> 16 edge-touch!)
    else if (t < 15) gap = 16 + Math.sin(((t - 8) / 7) * Math.PI * 0.5) * 12; // bouncy recoil
    else gap = 28 - ((t - 15) / 9) * 6; // settle smoothly to 22!

    const tilt = Math.sin((t / 24) * Math.PI * 2) * 0.16;
    const bob = (t >= 8 && t <= 11) ? -3 : 0;

    fb.fill(0); occ.fill(0);

    // Draw right cymbal first, then left cymbal with crisp contact seam outline!
    drawCymbal(fb, occ, 82 + gap, 82 + bob, 1, -tilt);
    const lBuf = new Uint32Array(N * N);
    const lOcc = new Uint8Array(N * N);
    drawCymbal(lBuf, lOcc, 82 - gap, 82 + bob, -1, tilt);
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (!lOcc[i] && occ[i] && (lOcc[i - 1] || lOcc[i + 1] || lOcc[i - N] || lOcc[i + N])) {
          fb[i] = outDark;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (lOcc[i]) { fb[i] = lBuf[i]; occ[i] = 1; }
    }

    // Final crisp selective outline
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (occ[i]) { out[i] = fb[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 118 ? outDark : y < 44 ? outLit : outMid;
        }
      }
    }

    // Brilliant golden-white crash flash & sparkling sonic rings bursting right at seam impact (t=8..14)!
    if (t >= 8 && t <= 15) {
      const p = 1 - (t - 8) / 7;
      drawStar(82, 82 + bob, Math.round(p * 14), hex("#ffdf5c"));
      drawStar(82, 40 + bob, Math.round(p * 6), hex("#fff2a8"));
      drawStar(82, 124 + bob, Math.round(p * 6), hex("#fff2a8"));
      // Expanding golden crash glint streaks horizontally
      if (t >= 9 && t <= 13) {
        const st = t - 8;
        drawStar(82 - 12 - st * 4, 62 - st * 3, Math.round(p * 5), hex("#ffea8c"));
        drawStar(82 + 12 + st * 4, 102 + st * 3, Math.round(p * 5), hex("#ffea8c"));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_brass_cymbals_hi;
}
]);
