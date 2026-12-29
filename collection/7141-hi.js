window.pixelBatch("7141-hi",[
function(){
const waxed_linen_thread_cake_hi = (() => {
  // 革縫い用の蝋引き麻糸巻き　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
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
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const WAX = R(
    "#331b04", "#4f2c07", "#70400a", "#94570f", "#ba7316",
    "#de921f", "#f2b22c", "#fad046", "#ffe775", "#fff5a8", "#fffce0"
  );
  const CORE = R("#21120b", "#382014", "#543220", "#734730", "#966144", "#b8825e");
  const OUT_D = rgb("#2b170b");
  const OUT_M = rgb("#522e0d");
  const OUT_L = rgb("#825018");
  const SHADOW = rgb("#241926");
  const SHADOW2 = rgb("#332333");
  const WHITE = rgb("#fffef5");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function part(draw, outFn, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outFn) {
          const edgeCol = typeof outFn === "function" ? outFn(x, y, hit) : outFn;
          if (edgeCol) main[i] = edgeCol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, cEdge, cCore) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.max(1, r >> 1) ? cCore : cEdge;
      px(cx + i, cy, col);
      px(cx, cy + i, col);
    }
    if (r >= 4) {
      px(cx - 1, cy - 1, cCore); px(cx + 1, cy - 1, cCore);
      px(cx - 1, cy + 1, cCore); px(cx + 1, cy + 1, cCore);
      px(cx - 2, cy - 2, cEdge); px(cx + 2, cy - 2, cEdge);
      px(cx - 2, cy + 2, cEdge); px(cx + 2, cy + 2, cEdge);
    }
  }

  // Precompute static geometry parameters & per-pixel surface attributes for ultra-fast animation
  const cx = 80, cyTop = 58, bodyH = 52;
  const rx = 59, ry = 28.5;
  const hrx = 23.5, hry = 11.4;

  // Store static pixel attributes: type (0=empty,1=side,2=top,3=core,4=outline), baseLight, angle, rad
  const kind = new Uint8Array(N * N);
  const baseL = new Float32Array(N * N);
  const angBuf = new Float32Array(N * N);
  const staticCore = new Uint32Array(N * N);
  const staticShadow = new Uint32Array(N * N);

  // Soft opaque contact shadow oval anchored underneath cylinder
  for (let y = 122; y <= 146; y++) {
    for (let x = 22; x <= 140; x++) {
      const u = (x - 81) / 57, v = (y - 134) / 11.2;
      const d = u * u + v * v;
      if (d <= 1) {
        staticShadow[y * N + x] = d < 0.72 ? SHADOW : (bayer(x, y) > (d - 0.72) * 3.2 ? SHADOW2 : 0);
      }
    }
  }

  // Precompute cake silhouette mask + normal/cord lighting
  const cakeMask = new Uint8Array(N * N);
  for (let y = cyTop - 32; y <= cyTop + bodyH + 34; y++) {
    for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
      const dx = x - cx;
      const u = dx / rx;
      if (Math.abs(u) > 1.005) continue;
      const arc = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
      // Side wall region
      if (y >= cyTop + arc * 0.92 && y <= cyTop + bodyH + arc) {
        const i = y * N + x;
        const v = clamp((y - (cyTop + arc)) / bodyH, 0, 1);
        const ang = Math.atan2(arc / ry, u);
        // Sculpted criss-cross diagonal waxed linen cord windings
        const sA = ang * 16 + v * 13.5;
        const sB = ang * 16 - v * 13.5;
        const w1 = Math.sin(sA);
        const w2 = Math.sin(sB);
        const twist = Math.sin((ang * 16 + v * 13.5) * 3.2) * 0.045;
        const topStrand = Math.max(w1, w2);
        const ridge = Math.pow(clamp((topStrand + 1) * 0.5, 0, 1), 0.75);
        // Horizontal stacked coil rings with plump cord bevels
        const coilPos = (v * 9.5 + 0.14 * Math.sin(ang * 4.0)) % 1;
        const coil = Math.sin(coilPos * Math.PI);
        const groove = Math.min(coilPos, 1 - coilPos);
        const nFine = snoise(x * 0.25, y * 0.25) - 0.5;

        let l = 0.22 + 0.44 * clamp(0.58 - 0.62 * u, 0, 1) - 0.14 * v;
        l += (ridge - 0.5) * 0.28 + (coil - 0.5) * 0.18 + twist + nFine * 0.06;
        if (groove < 0.12) l -= (0.12 - groove) * 1.45;
        if (v > 0.87) l -= (v - 0.87) * 1.65;
        if (v < 0.09) l += (0.09 - v) * 0.95;
        // Soft bounce light on lower-right curve
        if (u > 0.48 && v > 0.58) l += 0.06 * (1 - (u - 0.48));
        // Slight bulge silhouettes on outer sides matching stacked cord coils
        if (Math.abs(u) > 0.97 && groove < 0.16) continue;

        cakeMask[i] = 1;
        kind[i] = 1;
        baseL[i] = l;
        angBuf[i] = ang;
      }
    }
  }

  // Top face overwrites overlapping top shoulder seamlessly
  for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
    for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
      const u = (x - cx) / rx;
      const v = (y - cyTop) / ry;
      const r2 = u * u + v * v;
      if (r2 > 1.0) continue;
      const i = y * N + x;
      const hu = (x - cx) / hrx;
      const hv = (y - cyTop) / hry;
      const hr2 = hu * hu + hv * hv;
      if (hr2 < 1.0) {
        // Inner cardboard core tube depth wall + recessed dark bore
        cakeMask[i] = 1;
        kind[i] = 3;
        const depth = Math.sqrt(Math.max(0, 1 - hu * hu));
        if (hv < -0.10 + (1 - depth) * 0.25) {
          // Inside curved kraft cardboard wall facing viewer
          const spiral = Math.sin((y - cyTop) * 0.85 + hu * 2.4);
          const fiber = (hash2(x, y) - 0.5) * 0.12;
          let cl = 0.46 - 0.18 * hu + (hv < -0.65 ? 0.14 : -0.06) + spiral * 0.09 + fiber;
          staticCore[i] = pick(CORE, cl, x, y, 0.5);
        } else if (hv < 0.18 + (1 - depth) * 0.18) {
          // Thin upper exposed cardboard rim ring lip
          const rimNoise = (snoise(x * 0.4, y * 0.4) - 0.5) * 0.14;
          staticCore[i] = pick(CORE, 0.22 - 0.1 * hu + rimNoise, x, y, 0.4);
        } else {
          // Deep shaded hollow core bottom cavity
          staticCore[i] = hv > 0.72 ? CORE[1] : CORE[0];
        }
        continue;
      }

      const rad = Math.sqrt(r2);
      const ang = Math.atan2(v, u);
      // Intricate spiral diamond cross-winding texture across top donut face
      const p1 = Math.sin(ang * 14 + rad * 22);
      const p2 = Math.sin(ang * 14 - rad * 22);
      const strand = Math.max(p1, p2);
      const strandGroove = Math.min(Math.abs(p1), Math.abs(p2));
      const twist = Math.sin((ang * 14 + rad * 22) * 3.0) * 0.04;
      const nTex = snoise(x * 0.22, y * 0.22) - 0.5;

      let l = 0.56 - 0.18 * u - 0.13 * v;
      // Plump pillowy shoulder rounding across top crown
      if (rad > 0.84) l -= (rad - 0.84) * 1.95;
      else if (rad < 0.50) l -= (0.50 - rad) * 1.75;
      else l += 0.09 * Math.sin((rad - 0.50) / 0.34 * Math.PI);
      l += strand * 0.17 + twist + nTex * 0.05;
      if (strand < -0.58 || strandGroove < 0.08) l -= 0.11;
      // Tiny highlight bevel around inner cardboard hole opening
      if (hr2 >= 1.0 && hr2 < 1.24) {
        l = hv > 0.15 ? 0.78 - 0.16 * hu : 0.28 - 0.12 * hu;
      }

      cakeMask[i] = 1;
      kind[i] = 2;
      baseL[i] = l;
      angBuf[i] = ang;
    }
  }

  // Selective colored outline around precomputed cake silhouette
  const cakeOut = new Uint32Array(N * N);
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const i = y * N + x;
      if (cakeMask[i]) continue;
      let near = 0;
      for (let dy = -2; dy <= 2 && !near; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4 && cakeMask[(y + dy) * N + (x + dx)]) { near = 1; break; }
        }
      }
      if (near) {
        cakeOut[i] = (y > 116 || x > 128) ? OUT_D : (y < 46 && x < 92) ? OUT_L : OUT_M;
      }
    }
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const glossA = ph - 1.15;

    // 1. Opaque grounded contact shadow
    for (let i = 0; i < N * N; i++) {
      if (staticShadow[i]) main[i] = staticShadow[i];
    }

    // 2. Main wound waxed-linen thread cake with live orbiting silky sheen
    for (let y = 24; y < 144; y++) {
      const row = y * N;
      for (let x = 16; x < 144; x++) {
        const i = row + x;
        const k = kind[i];
        if (!k) {
          if (cakeOut[i]) main[i] = cakeOut[i];
          continue;
        }
        if (k === 3) { main[i] = staticCore[i]; continue; }
        const ang = angBuf[i];
        let da = Math.abs(Math.atan2(Math.sin(ang - glossA), Math.cos(ang - glossA)));
        const band = Math.max(0, 1 - da / (k === 2 ? 0.48 : 0.56));
        const sheen = band * band * (k === 2 ? 0.42 : 0.34);
        // Secondary subtle counter-reflection on waxed surface
        let da2 = Math.abs(Math.atan2(Math.sin(ang - (glossA + Math.PI * 0.85)), Math.cos(ang - (glossA + Math.PI * 0.85))));
        const rimBounce = Math.max(0, 1 - da2 / 0.45) * 0.09;
        const l = baseL[i] + sheen + rimBounce;
        main[i] = pick(WAX, l, x, y, 0.52);
      }
    }

    // 3. Soft cardboard tube inner lip bevel glint
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * (0.08 + i / 40 * 0.84);
      const rxp = Math.round(cx + Math.cos(a) * (hrx + 1.0));
      const ryp = Math.round(cyTop + Math.sin(a) * (hry + 0.9));
      const da = Math.abs(Math.atan2(Math.sin(a - glossA), Math.cos(a - glossA)));
      main[ryp * N + rxp] = da < 0.5 ? WAX[10] : WAX[8];
    }

    // 4. Sculpted plied loose waxed thread tail curling smoothly out lower-right
    const sway = Math.sin(ph) * 2.8;
    part(() => {
      const pts = [
        [120, 108],
        [129, 114 + sway * 0.3],
        [139, 120 + sway * 0.65],
        [145, 128 + sway * 0.95],
        [142, 136 + sway * 0.6],
        [131, 141 + sway * 0.25],
        [116, 142]
      ];
      for (let s = 0; s < pts.length - 1; s++) {
        const x0 = pts[s][0], y0 = pts[s][1];
        const x1 = pts[s + 1][0], y1 = pts[s + 1][1];
        const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
        const tx = x1 - x0, ty = y1 - y0;
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;
        for (let k = 0; k <= steps; k++) {
          const f = k / steps;
          const sx = x0 + tx * f;
          const sy = y0 + ty * f;
          const twist = Math.sin((s + f) * 14.0);
          for (let w = -3; w <= 3; w++) {
            const bx = sx + nx * w;
            const by = sy + ny * w;
            const profile = 1 - Math.abs(w) / 3.4;
            let l = 0.26 + 0.52 * profile - (w > 0 ? 0.16 : -0.14) + twist * 0.12 - s * 0.03;
            if (s === 0 && f < 0.2) l -= 0.16;
            px(bx, by, pick(WAX, l, bx, by, 0.38));
          }
        }
      }
      // Crisp diagonal cut waxed tip with bright sheen
      px(114, 142, WAX[9]);
      px(115, 141, WHITE);
      px(115, 143, WAX[4]);
    }, (x, y) => y > 132 ? OUT_D : OUT_M, 2);

    // 5. Crisp waxed highlight sparkle stars riding the orbiting sheen
    const s1x = cx + Math.cos(glossA) * 42;
    const s1y = cyTop + Math.sin(glossA) * 20.5;
    const p1 = Math.sin(ph * 2 + 0.3);
    if (p1 > 0.12) star(s1x, s1y, Math.round(2 + p1 * 5), WAX[8], WHITE);

    const s2a = glossA + 0.18;
    if (Math.sin(s2a) > 0.12) {
      const s2x = cx + Math.cos(s2a) * 46;
      const s2y = cyTop + Math.sin(s2a) * 22.5 + 24;
      const p2 = Math.sin(ph * 2 + 1.9);
      if (p2 > 0.2) star(s2x, s2y, Math.round(2 + p2 * 4), WAX[7], WHITE);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waxed_linen_thread_cake_hi;
},
function(){
const wrist_splint_brace_hi = (() => {
  // 手首を固定する紺色サポーター　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const NAVY = R(
    "#0f172e", "#172547", "#203463", "#2b4582", "#3a59a1",
    "#4d70bd", "#688cd4", "#89abeb", "#b0cbf5"
  );
  const INNER = R("#090d1f", "#101836", "#1a2852");
  const VELCRO = R("#141b2e", "#1f2a45", "#2d3b5e", "#3d507a", "#526896", "#7087b5");
  const STEEL = R("#2d374d", "#485675", "#6a7b9e", "#95a7c9", "#c2d1eb", "#eaf2ff", "#ffffff");
  const TRIM = R("#5a7199", "#8199bf", "#b0c7e6", "#dcedff");
  const OUT_D = rgb("#101426");
  const OUT_M = rgb("#1b2645");
  const OUT_L = rgb("#324775");
  const STITCH = rgb("#7e96bd");
  const STITCH_D = rgb("#131d36");
  const WHITE = rgb("#f7fbff");

  function pick(ramp, v, x, y, d = 0.5) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, outFn, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outFn) {
          const edge = typeof outFn === "function" ? outFn(x, y) : outFn;
          if (edge) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r >> 1) ? c2 : c1;
      px(cx + i, cy, c);
      px(cx, cy + i, c);
    }
  }
  function smoothPulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, P - d);
    if (d > width) return 0;
    return 0.5 + 0.5 * Math.cos(d / width * Math.PI);
  }

  function art(t) {
    const sq1 = smoothPulse(t, 12, 10);
    const sq2 = smoothPulse(t, 29, 10);
    const cinch = Math.max(sq1, sq2);
    const ph = t / P * Math.PI * 2;
    const cx = 80;
    const topY = 26, botY = 140;

    function cuffHalfW(y) {
      const u = (y - 78) / 56; // narrow wrist near y=70, wider palm/forearm
      let w = 36.5 + 13.0 * u * u - (y < 52 ? 1.8 : 0);
      const pinch1 = Math.exp(-Math.pow((y - 72) / 10.5, 2)) * sq1 * 5.2;
      const pinch2 = Math.exp(-Math.pow((y - 109) / 11.0, 2)) * sq2 * 5.2;
      return w - pinch1 - pinch2;
    }

    // 1. Subtle recessed ground oval shadow underneath cuff
    part(() => {
      for (let y = 136; y <= 148; y++) {
        for (let x = 36; x <= 126; x++) {
          const u = (x - cx) / 43, v = (y - 142) / 5.5;
          if (u * u + v * v <= 1) px(x, y, rgb("#191e2e"));
        }
      }
    }, 0, 0);

    // 2. Back inner sleeve lining visible at top palm opening & thumb hole
    part(() => {
      for (let y = 16; y <= 40; y++) {
        for (let x = 36; x <= 128; x++) {
          const u = (x - (cx + 1)) / 44.5;
          const v = (y - 28.0) / 11.2;
          if (u * u + v * v <= 1) {
            const l = 0.25 + 0.55 * clamp(-v + 0.2 - Math.abs(u) * 0.25, 0, 1);
            px(x, y, pick(INNER, l, x, y, 0.35));
          }
        }
      }
      // Contoured inner lining behind thumb cutout on upper-right edge
      for (let y = 34; y <= 60; y++) {
        for (let x = 104; x <= 131; x++) {
          const u = (x - 117.5) / 11.5, v = (y - 47.0) / 10.8;
          if (u * u + v * v <= 1) px(x, y, INNER[v < 0 ? 1 : 0]);
        }
      }
    }, OUT_D, 2);

    // 3. Main breathable navy neoprene wrist cuff body with micro-weave & vent perforations
    part(() => {
      for (let y = topY; y <= botY; y++) {
        const hw = cuffHalfW(y);
        const curveY = (y < 54 ? 3.5 : 6.4) * (1 - (y - topY) / (botY - topY) * 0.14);
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (Math.abs(u) > 1) continue;
          const drop = Math.sqrt(Math.max(0, 1 - u * u)) * curveY;
          if (y < topY + drop * 0.85) continue;
          if (y > 134 + drop * 0.95) continue;

          // Contoured thumb saddle cutout hole
          const tu = (x - 115.5) / 10.2, tv = (y - 46.5) / 10.0;
          const td = tu * tu + tv * tv;
          if (td < 0.92) continue;

          // 3D cylindrical lighting with gentle top-left specular & cinch dimples
          const z = Math.sqrt(1 - u * u);
          let l = 0.24 + 0.56 * Math.max(0, -0.48 * u + 0.68 * z) + 0.12 * (1 - (y - topY) / 114);
          const d1 = Math.exp(-Math.pow((y - 72) / 11, 2)) * sq1;
          const d2 = Math.exp(-Math.pow((y - 109) / 11, 2)) * sq2;
          l -= (d1 + d2) * 0.18;
          // Raised internal palmar stay rib channel running vertically center-left
          if (Math.abs(u + 0.22) < 0.15 && y > 36 && y < 130) {
            const rib = Math.cos((u + 0.22) / 0.15 * Math.PI * 0.5);
            l += rib * 0.16;
          }
          // Soft woven neoprene micro-grain fabric texture
          const weave = (((x + y) & 1) === 0 ? 0.025 : -0.025) + (hash2(x >> 1, y >> 1) - 0.5) * 0.035;
          let col = pick(NAVY, l + weave, x, y, 0.5);

          // Recessed breathable circular air-vent perforations in staggered rows!
          const inVent = ((y >= 40 && y <= 60) || (y >= 85 && y <= 96)) && Math.abs(u) < 0.78 && td > 1.85;
          if (inVent) {
            const row = Math.floor((y - 40) / 9);
            const vy = (y - 40) % 9 - 4;
            const ox = (row & 1) ? 4.5 : 0;
            const vx = (((x - 16 + ox) % 9) + 9) % 9 - 4;
            const vd = vx * vx + vy * vy;
            if (vd <= 3.6) col = NAVY[0];
            else if (vd <= 6.2) col = (vy > 0 && vx > -1) ? NAVY[Math.min(8, Math.floor((l + 0.26) * 8))] : NAVY[1];
          }

          // Top & bottom beveled gray-blue neoprene piping trim edge
          const nearTop = y - (topY + drop * 0.85);
          const nearBot = (134 + drop * 0.95) - y;
          if (nearTop < 4.2 || nearBot < 4.2) {
            const tl = 0.52 - 0.42 * u + (nearTop < 1.8 || nearBot > 2.6 ? 0.22 : -0.16);
            col = pick(TRIM, tl, x, y, 0.3);
          }

          // Double-row stitched seams flanking the internal rigid stay channel
          if ((Math.abs(x - 67) <= 0 || Math.abs(x - 84) <= 0) && y > 36 && y < 129) {
            const m = y % 6;
            if (m < 3) col = u < 0 ? STITCH : NAVY[5];
            else if (m === 3) col = STITCH_D;
          }
          // Soft dark contact crease right underneath each Velcro strap edge
          if ((y >= 78 && y <= 82) || (y >= 115 && y <= 119)) {
            col = NAVY[Math.max(0, Math.floor(l * 5) - 1)];
          }

          px(x, y, col);
        }
      }

      // Contoured piped rim framing the thumb opening
      for (let i = 0; i < 64; i++) {
        const a = i / 64 * Math.PI * 2;
        const rxp = 115.5 + Math.cos(a) * 10.6;
        const ryp = 46.5 + Math.sin(a) * 10.3;
        const tl = Math.sin(a) < 0 ? 0.78 : 0.3;
        px(rxp, ryp, pick(TRIM, tl, rxp, ryp, 0.2));
        px(rxp + Math.cos(a), ryp + Math.sin(a), pick(TRIM, tl - 0.16, rxp, ryp, 0.2));
      }
    }, (x, y) => (y > 118 || x > 118) ? OUT_D : (y < 42 && x < 72) ? OUT_L : OUT_M, 2);

    // 4. Sculpted overlapping Velcro fastening straps + brushed-steel D-ring buckles
    function drawStrap(yMid, sq, buckleLeft) {
      const hw = cuffHalfW(yMid) + 2.8;
      const pull = Math.round(sq * 5.0);
      part(() => {
        for (let dy = -8; dy <= 8; dy++) {
          const y = yMid + dy;
          for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
            const u = (x - cx) / (hw + 1);
            if (Math.abs(u) > 1) continue;
            const curve = Math.sqrt(Math.max(0, 1 - u * u)) * 5.2;
            const yy = Math.round(y + curve);
            const z = Math.sqrt(1 - u * u);
            const isTab = buckleLeft ? (u > -0.28 && u < 0.72) : (u < 0.28 && u > -0.72);
            let l = 0.28 + 0.45 * z - 0.26 * u + (dy < -4 ? 0.16 : dy > 4 ? -0.24 : 0);
            if (sq > 0.15 && Math.abs(dy) <= 3) l += sq * 0.18;
            // Subtle fuzzy hook-and-loop stipple texture on Velcro patch zone
            if (isTab && Math.abs(dy) <= 4) {
              l += (hash2(x, yy) - 0.5) * 0.24 - 0.08;
            }
            let col = pick(VELCRO, l, x, yy, 0.45);
            // Crisp stitched border rails along top and bottom edge of strap
            if (Math.abs(dy) === 6 && ((x + (buckleLeft ? 0 : 2)) % 4 < 2)) {
              col = l > 0.4 ? TRIM[2] : TRIM[0];
            }
            px(x, yy, col);
          }
        }
        // Highlighted rounded Velcro pull tongue sliding tightly across during cinch
        const tx = buckleLeft ? (cx + 26 - pull) : (cx - 26 + pull);
        const side = buckleLeft ? 1 : -1;
        for (let dy = -7; dy <= 7; dy++) {
          const u = (tx - cx) / (hw + 1);
          const curve = Math.sqrt(Math.max(0, 1 - u * u)) * 5.2;
          const yy = Math.round(yMid + dy + curve);
          px(tx, yy, TRIM[3]);
          px(tx + side, yy, TRIM[2]);
          px(tx + side * 2, yy, VELCRO[1]);
          px(tx + side * 3, yy, VELCRO[0]);
        }
        // Cute ribbed rubber grip ridges on tongue tip
        for (let dy = -4; dy <= 4; dy += 2) {
          const u = (tx - cx) / (hw + 1);
          const curve = Math.sqrt(Math.max(0, 1 - u * u)) * 5.2;
          px(tx - side * 2, Math.round(yMid + dy + curve), TRIM[1]);
        }
      }, OUT_D, 2);

      // Sturdy brushed steel D-ring buckle anchored firmly on opposite side
      const bx = Math.round(buckleLeft ? (cx - hw + 3.5) : (cx + hw - 6.5));
      const bu = (bx - cx) / (hw + 1);
      const bCurve = Math.sqrt(Math.max(0, 1 - bu * bu)) * 5.2;
      const by = Math.round(yMid + bCurve);
      const sheenY = Math.sin(ph + (buckleLeft ? 0 : Math.PI)) * 8.0;
      part(() => {
        for (let j = -10; j <= 10; j++) {
          for (let i = -5; i <= 5; i++) {
            const onOuter = Math.abs(i) >= 3 || Math.abs(j) >= 8 || Math.abs(i) <= 0;
            const corner = Math.abs(i) >= 4 && Math.abs(j) >= 9;
            if (!onOuter || corner) continue;
            const sheen = Math.max(0, 1 - Math.abs(j - sheenY) / 3.8);
            let l = 0.56 - 0.18 * (i / 5) - 0.16 * (j / 10) + sheen * 0.42 + sq * 0.15;
            px(bx + i, by + j, pick(STEEL, l, bx + i, by + j, 0.3));
          }
        }
      }, OUT_D, 2);
    }

    drawStrap(71, sq1, true);
    drawStrap(108, sq2, false);

    // 5. Crisp lock-in sparkle stars winking on the buckles when cinched tight
    if (sq1 > 0.5) star(42, 72, Math.round(3 + sq1 * 4), TRIM[2], WHITE);
    if (sq2 > 0.5) star(120, 109, Math.round(3 + sq2 * 4), TRIM[2], WHITE);
    if (cinch > 0.68) star(77, 45, 5, NAVY[7], WHITE);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wrist_splint_brace_hi;
},
function(){
const roll_top_wooden_desk_hi = (() => {
  // 蛇腹ふたが閉まる書斎デスク　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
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
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const WOOD = R(
    "#261108", "#3d1c0d", "#592b14", "#753b1b", "#944f24",
    "#b06530", "#cc7e41", "#e39b59", "#f2ba7a", "#fce0ad"
  );
  const BRASS = R("#4f330a", "#7d5212", "#b37c20", "#deaa38", "#f7d45c", "#fff09c", "#fffce0");
  const CAV = R("#140906", "#21100a", "#33190f");
  const FELT = R("#133829", "#1d543d", "#2c7555", "#439970");
  const PAPER = R("#ad9d84", "#d1c4a9", "#ebe2cc", "#fcf8ee");
  const BOOK = R("#4f1c20", "#7d2930", "#ad3c44");
  const INK = R("#1c2745", "#2c3f6e", "#5271a8");
  const OUT_D = rgb("#210f09");
  const OUT_M = rgb("#3f1e10");
  const SHADOW = rgb("#20141c");

  function pick(ramp, v, x, y, d = 0.45) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function woodGrain(x, y, horiz, seed) {
    const u = horiz ? x * 0.045 : y * 0.055;
    const v = horiz ? y * 0.32 : x * 0.32;
    const n = snoise(u + seed, v * 0.35);
    return Math.sin(v * 2.2 + n * 4.5) * 0.06 + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.04;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(draw, outCol = OUT_D, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outCol) {
          main[i] = typeof outCol === "function" ? outCol(x, y) : outCol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-render the static desk frame + interior pigeonholes + pedestals once at init!
  const staticBuf = new Uint32Array(N * N);
  const shutterMask = new Uint8Array(N * N);
  {
    main.fill(0);
    // Floor contact shadow strip
    part(() => {
      rect(14, 139, 136, 6, SHADOW);
      rect(20, 137, 124, 2, SHADOW);
    }, 0, 0);

    // Recessed knee-hole paneled back modesty wall
    part(() => {
      rect(52, 92, 60, 44, (x, y) => {
        const panel = ((x - 56) % 18);
        let l = 0.25 + (panel === 0 ? -0.15 : panel === 1 ? 0.12 : 0) + woodGrain(x, y, false, 3);
        if (y < 103) l -= 0.16;
        return pick(WOOD, l, x, y, 0.4);
      });
    }, OUT_D, 1);

    // Upper roll-top cabinet shell, curved side cheeks, interior alcove & props
    part(() => {
      // Ornate stepped antique crown molding top
      rect(27, 20, 110, 4, (x, y) => pick(WOOD, 0.62 - (y - 20) * 0.08 + woodGrain(x, y, true, 1), x, y));
      rect(23, 24, 118, 9, (x, y) => {
        let l = 0.72 - (y - 24) * 0.065 + woodGrain(x, y, true, 2);
        if (y === 24) l += 0.18;
        if (y === 32) l -= 0.24;
        if (x > 130) l -= 0.14;
        return pick(WOOD, l, x, y);
      });
      // Left and right solid curved cheek side walls
      for (let y = 33; y <= 84; y++) {
        for (let i = 0; i < 10; i++) {
          const lx = 23 + i, rx = 131 + i;
          const lc = pick(WOOD, 0.62 - i * 0.035 + woodGrain(lx, y, false, 4), lx, y);
          const rc = pick(WOOD, 0.44 - i * 0.03 + woodGrain(rx, y, false, 5), rx, y);
          px(lx, y, lc);
          px(rx, y, rc);
        }
      }
      // Deep warm dark interior cavity
      rect(33, 33, 98, 51, (x, y) => {
        const d = (y - 33) / 51;
        return pick(CAV, 0.15 + d * 0.55, x, y, 0.4);
      });
      // Upper pigeonhole shelf & dividers
      rect(34, 52, 96, 4, (x, y) => pick(WOOD, 0.55 - (y - 52) * 0.12 + woodGrain(x, y, true, 6), x, y));
      rect(34, 67, 96, 3, (x, y) => pick(WOOD, 0.52 - (y - 67) * 0.14 + woodGrain(x, y, true, 7), x, y));
      for (const vx of [57, 81, 105]) {
        rect(vx, 55, 3, 29, (x, y) => pick(WOOD, 0.52 - (x - vx) * 0.14, x, y));
      }
      // Interior miniature props peeking beneath tambour!
      // Cubby 1: vintage leather books leaning slightly
      rect(39, 57, 4, 10, (x, y) => pick(BOOK, 0.85 - (x - 39) * 0.25, x, y, 0.2));
      rect(44, 56, 5, 11, (x, y) => pick(FELT, 0.78 - (x - 44) * 0.18, x, y, 0.2));
      rect(50, 58, 4, 9, (x, y) => pick(BRASS, 0.65 - (x - 50) * 0.18, x, y, 0.2));
      // Cubby 2: neatly rolled parchment letter scroll tied with crimson band
      rect(63, 61, 14, 6, (x, y) => pick(PAPER, 0.82 - Math.abs(y - 63) * 0.18, x, y, 0.2));
      rect(69, 61, 2, 6, BOOK[1]);
      // Cubby 3: glass inkwell with brass cap & delicate white feather quill
      rect(88, 61, 7, 6, (x, y) => pick(INK, 0.78 - (x - 88) * 0.12 - (y - 61) * 0.08, x, y, 0.2));
      rect(90, 59, 3, 2, BRASS[4]);
      for (let i = 0; i < 8; i++) {
        px(94 + i * 0.7, 59 - i, i > 2 ? PAPER[3] : PAPER[2]);
        if (i > 2) px(95 + i * 0.7, 59 - i, PAPER[1]);
      }
      // Cubby 4: stacked letters / envelopes
      rect(111, 61, 15, 6, (x, y) => pick(PAPER, (y === 61 || y === 64) ? 0.95 : 0.65, x, y, 0.2));
      rect(117, 62, 3, 2, BOOK[2]); // red wax seal dot

      // Lower writing surface: green leather desk blotter pad with gold corner accents
      rect(35, 76, 94, 8, (x, y) => pick(WOOD, 0.45 - (y - 76) * 0.05, x, y));
      rect(44, 77, 76, 7, (x, y) => pick(FELT, 0.72 - Math.abs(x - 76) * 0.005 - (y - 77) * 0.08, x, y, 0.35));
      rect(44, 77, 4, 2, BRASS[4]); rect(116, 77, 4, 2, BRASS[4]);
      rect(47, 78, 12, 4, PAPER[3]); // note sheet waiting on desk
      rect(49, 79, 8, 1, PAPER[0]);
    }, (x, y) => y < 32 ? OUT_M : OUT_D, 2);

    // Wide sturdy overhanging writing tabletop ledge
    part(() => {
      rect(12, 83, 140, 10, (x, y) => {
        let l = 0.78 - (y - 83) * 0.068 + woodGrain(x, y, true, 9);
        if (y === 83) l = 0.92;
        if (y === 84) l = 0.80;
        if (y === 91) l = 0.24;
        if (y === 92) l = 0.12;
        if (x > 138) l -= 0.12;
        return pick(WOOD, l, x, y);
      });
    }, OUT_D, 2);

    // Sculpted left & right 3-drawer pedestals with raised bevel frames & brass cup pulls
    function drawPedestal(x0, lightSide) {
      part(() => {
        rect(x0, 93, 40, 46, (x, y) => {
          let l = (lightSide ? 0.50 : 0.38) - ((x - x0) / 40) * 0.14 + woodGrain(x, y, false, x0);
          if (x < x0 + 4) l += 0.12;
          if (x >= x0 + 36) l -= 0.18;
          return pick(WOOD, l, x, y);
        });
        for (let d = 0; d < 3; d++) {
          const dy = 96 + d * 13;
          // Recessed outer drawer gap
          rect(x0 + 4, dy, 32, 11, WOOD[0]);
          // Raised beveled drawer front panel
          rect(x0 + 5, dy + 1, 30, 9, (x, y) => {
            let l = (lightSide ? 0.62 : 0.50) - d * 0.04 + woodGrain(x, y, true, d * 7 + x0);
            if (y === dy + 1) l += 0.18;
            if (y === dy + 9) l -= 0.22;
            if (x === x0 + 5) l += 0.10;
            if (x === x0 + 34) l -= 0.14;
            return pick(WOOD, l, x, y);
          });
          // Carved inner rectangle molding line
          rect(x0 + 8, dy + 3, 24, 1, WOOD[2]);
          rect(x0 + 8, dy + 7, 24, 1, WOOD[6]);
          // Ornate brass cup-pull handle
          rect(x0 + 15, dy + 3, 10, 5, (x, y) => {
            const u = (x - (x0 + 20)) / 5, v = (y - (dy + 5.5)) / 2.5;
            if (u * u + v * v > 1.2) return WOOD[3];
            return pick(BRASS, 0.72 - u * 0.22 - v * 0.28, x, y, 0.25);
          });
          px(x0 + 19, dy + 6, BRASS[0]); px(x0 + 20, dy + 6, BRASS[0]);
        }
        // Sturdy molded antique plinth feet base
        rect(x0 - 2, 136, 44, 6, (x, y) => {
          let l = 0.45 - (y - 136) * 0.07 + woodGrain(x, y, true, 21);
          if (y === 136) l += 0.18;
          return pick(WOOD, l, x, y);
        });
      }, OUT_D, 2);
    }
    drawPedestal(17, true);
    drawPedestal(107, false);

    // Central narrow under-desktop utility drawer above knee-hole
    part(() => {
      rect(57, 93, 50, 12, (x, y) => {
        let l = 0.56 - (y - 93) * 0.03 + woodGrain(x, y, true, 30);
        if (y === 93 || y === 94) l += 0.15;
        if (y >= 103) l -= 0.24;
        return pick(WOOD, l, x, y);
      });
      rect(76, 97, 12, 4, (x, y) => pick(BRASS, 0.78 - (y - 97) * 0.18 - Math.abs(x - 81) * 0.04, x, y, 0.2));
      px(81, 99, BRASS[0]); px(82, 99, BRASS[0]);
    }, OUT_D, 2);

    staticBuf.set(main);
  }

  function drawBrassSpark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, Math.abs(i) <= 1 ? BRASS[6] : BRASS[4]);
      px(cx, cy + i, Math.abs(i) <= 1 ? BRASS[6] : BRASS[4]);
    }
  }

  function art(t) {
    main.set(staticBuf);

    // Smooth open -> rattle down -> closed hold -> rattle up loop
    let closeAmt = 0;
    if (t >= 8 && t < 21) {
      const u = (t - 8) / 13;
      closeAmt = 0.5 - 0.5 * Math.cos(u * Math.PI);
    } else if (t >= 21 && t < 29) {
      closeAmt = 1;
    } else if (t >= 29 && t < 42) {
      const u = (t - 29) / 13;
      closeAmt = 0.5 + 0.5 * Math.cos(u * Math.PI);
    }
    const moving = (t >= 8 && t < 21) || (t >= 29 && t < 42);
    const rattle = moving ? ((t & 1) ? 1 : -1) : 0;
    const shutterBottom = Math.round(52 + closeAmt * 28 + rattle);

    // Animated slatted wooden tambour shutter descending over alcove!
    part(() => {
      const slatH = 6;
      for (let y = 33; y <= shutterBottom; y++) {
        // Slat rhythm gently scrolls down with tambour movement
        const sy = (y - shutterBottom + 300) % slatH;
        const slatIdx = Math.floor((y - shutterBottom + 300) / slatH);
        const curveLight = 0.22 * (1 - (y - 33) / 48); // top curved crown catches warm lamp light
        const profile = sy === 0 ? -0.34 : sy === 1 ? 0.20 : sy === 2 ? 0.14 : sy === 3 ? 0.02 : sy === 4 ? -0.10 : -0.22;
        for (let x = 33; x <= 130; x++) {
          const edgeShadow = (x < 38 ? (38 - x) * 0.04 : x > 125 ? (x - 125) * 0.05 : 0);
          const l = 0.48 + curveLight + profile - edgeShadow + woodGrain(x, y + slatIdx * 11, true, 40 + slatIdx);
          px(x, y, pick(WOOD, l, x, y, 0.35));
        }
      }
      // Thick molded bottom pull bar rail
      rect(33, shutterBottom - 3, 98, 6, (x, y) => {
        const dy = y - (shutterBottom - 3);
        let l = 0.65 - dy * 0.10 + woodGrain(x, y, true, 99);
        if (dy === 0) l += 0.22;
        if (dy === 5) l -= 0.24;
        return pick(WOOD, l, x, y, 0.35);
      });
      // Ornate central brass lock escutcheon plate & recessed handle grip
      rect(74, shutterBottom - 3, 16, 6, (x, y) => {
        const l = 0.72 - Math.abs(x - 81.5) * 0.03 - (y - (shutterBottom - 3)) * 0.08;
        return pick(BRASS, l, x, y, 0.25);
      });
      // Tiny dark keyhole silhouette
      rect(81, shutterBottom - 1, 2, 2, CAV[0]);
      px(81, shutterBottom + 1, CAV[0]); px(82, shutterBottom + 1, CAV[0]);
    }, OUT_D, 1);

    // Subtle moving gleam across drawer brass handles & tambour lock
    const gleamT = (t % 48);
    if (gleamT < 10 || gleamT > 38) {
      cur = main;
      drawBrassSpark(78, shutterBottom - 2, 3);
    }
    if (t >= 22 && t <= 27) {
      cur = main;
      drawBrassSpark(84, shutterBottom - 3, 4);
    }
    if (gleamT >= 14 && gleamT <= 22) {
      cur = main;
      drawBrassSpark(36, 100, 3);
    }
    if (gleamT >= 30 && gleamT <= 38) {
      cur = main;
      drawBrassSpark(126, 114, 3);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roll_top_wooden_desk_hi;
},
function(){
const electric_candle_warmer_hi = (() => {
  // 香りを溶かすキャンドル照明器　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const METAL = R("#14121f", "#1f1d30", "#2f2c45", "#433f61", "#5a557d", "#7973a1", "#a39dc7");
  const WALNUT = R("#26150f", "#402318", "#613624", "#874e33", "#ad6c45");
  const BRASS = R("#613c0e", "#945f18", "#c98924", "#f0b63a", "#ffdc6b", "#fff5b5", "#fffef0");
  const GLASS = R("#526485", "#7a90b5", "#a8bedc", "#d2e3f5", "#edf5ff", "#ffffff");
  const WAX = R("#8f5830", "#b87849", "#d99c68", "#f0be8c", "#fad9b4", "#fff0dc");
  const LABEL = R("#752f29", "#a3463c", "#d4c3aa", "#ede2cd", "#faf4e8");
  const AROMA = R("#9c8ab5", "#cfbfd9", "#f5e8d5", "#fffaf0");
  const OUT_D = rgb("#12101c");
  const OUT_M = rgb("#2b2640");
  const WHITE = rgb("#fffdf5");

  function pick(ramp, v, x, y, d = 0.5) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function part(draw, outCol = OUT_D, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outCol) main[i] = typeof outCol === "function" ? outCol(x, y) : outCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r >> 1) ? c2 : c1;
      px(cx + i, cy, c); px(cx, cy + i, c);
    }
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // 1. Weighted rounded wood-trimmed matte-black tabletop base with pulsing amber light pool
    part(() => {
      for (let y = 123; y <= 148; y++) {
        for (let x = 28; x <= 142; x++) {
          const u = (x - 85) / 56;
          if (Math.abs(u) > 1) continue;
          const v = (y - 131.5) / 10.6;
          const topD = u * u + v * v;
          if (y <= 134 && topD <= 1) {
            // Top elliptical surface with warm glowing golden reflection under candle
            const dist = Math.hypot((x - 94) / 28, (y - 130) / 8.0);
            const gPool = clamp(1.0 - dist / (1.0 + glow * 0.14), 0, 1);
            if (gPool > 0.16) {
              px(x, y, gPool > 0.6 ? pick(BRASS, 0.35 + gPool * 0.4, x, y, 0.4) : pick(WALNUT, 0.4 + gPool * 0.55, x, y, 0.4));
            } else {
              px(x, y, pick(METAL, 0.38 - u * 0.22 - v * 0.14, x, y, 0.4));
            }
          } else if (y > 131.5) {
            const botDrop = Math.sqrt(Math.max(0, 1 - u * u)) * 9.8;
            if (y <= 137.0 + botDrop) {
              // Walnut wood collar skirt inset along lower bevel
              if (y >= 133 + botDrop * 0.45 && y <= 136 + botDrop * 0.72) {
                px(x, y, pick(WALNUT, 0.62 - u * 0.45 + (hash2(x, y >> 1) - 0.5) * 0.08, x, y, 0.4));
              } else {
                px(x, y, pick(METAL, 0.24 - u * 0.26, x, y, 0.35));
              }
            }
          }
        }
      }
      // Sculpted rotary brass dimmer knob on front-left of base
      for (let y = 128; y <= 136; y++) {
        for (let x = 40; x <= 51; x++) {
          const u = (x - 45.5) / 5.2, v = (y - 132) / 3.8;
          if (u * u + v * v <= 1) {
            const knurl = ((x + y) & 1) ? 0.08 : -0.06;
            px(x, y, pick(BRASS, 0.62 - u * 0.25 - v * 0.28 + knurl, x, y, 0.25));
          }
        }
      }
    }, OUT_D, 2);

    // 2. Graceful arched matte-black gooseneck lamp arm with brass mounting collar
    part(() => {
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        let ax, ay;
        if (s < 0.46) {
          const u = s / 0.46;
          ax = 42 - Math.sin(u * Math.PI * 0.5) * 2.5;
          ay = 124 - u * 64;
        } else {
          const u = (s - 0.46) / 0.54;
          const ang = Math.PI + u * Math.PI * 0.96;
          ax = 65.5 + Math.cos(ang) * 26.0;
          ay = 57 + Math.sin(ang) * 31.0;
        }
        // Cylindrical metallic tube cross-section
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > 20) continue;
            let l = 0.42 - dx * 0.11 - dy * 0.09;
            // Warm glow rim light reflecting off inner right-underside near bulb!
            if (s > 0.65 && dx > 0 && dy > 0) l += 0.22 * glow;
            px(ax + dx, ay + dy, pick(METAL, l, ax + dx, ay + dy, 0.35));
          }
        }
      }
      // Sculpted brass base collar nut
      rect(36, 117, 13, 8, (x, y) => {
        const u = (x - 42.5) / 6.5;
        return pick(BRASS, 0.58 - u * 0.35 - (y - 117) * 0.04, x, y, 0.3);
      });
    }, (x, y) => y < 56 ? OUT_M : OUT_D, 2);

    // 3. Thick crystal-clear glass jar candle with beeswax, minimalist apothecary label & melted pool
    const jx = 95, jw = 24;
    part(() => {
      for (let y = 92; y <= 132; y++) {
        for (let x = jx - jw; x <= jx + jw; x++) {
          const u = (x - jx) / jw;
          const bottomCurve = y > 123 && (y > 124 + Math.sqrt(Math.max(0, 1 - u * u)) * 7.8);
          if (bottomCurve) continue;
          const distSide = Math.abs(u);
          const isGlassWall = distSide > 0.84;
          const isThickBase = y >= 122 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.8;

          if (isThickBase) {
            let gl = 0.58 - Math.abs(u) * 0.22 - (y - 122) * 0.06;
            if (y === 124 && Math.abs(u) < 0.72) gl = 0.92;
            px(x, y, pick(GLASS, gl, x, y, 0.4));
            continue;
          }
          if (isGlassWall) {
            const gl = u < 0 ? 0.82 - (distSide - 0.84) * 1.2 : 0.32 + (distSide - 0.84) * 0.8;
            px(x, y, pick(GLASS, gl, x, y, 0.35));
            continue;
          }
          if (y < 99) {
            // Clear upper glass rim cavity above wax
            px(x, y, pick(GLASS, 0.52 - u * 0.22, x, y, 0.35));
          } else {
            // Translucent warm amber beeswax fill
            const z = Math.sqrt(Math.max(0, 1 - u * u));
            let wl = 0.36 + 0.42 * z - 0.22 * u - (y - 99) * 0.015;
            if (y < 110) wl += glow * 0.24 * (1 - (y - 99) / 11);
            let col = pick(WAX, wl, x, y, 0.45);

            // Minimalist cream & crimson apothecary label (no text!)
            if (y >= 107 && y <= 121 && Math.abs(x - jx) <= 15) {
              const bx = x - jx, by = y - 107;
              if (by === 0 || by === 14 || Math.abs(bx) === 15) {
                col = LABEL[by === 0 || bx < 0 ? 1 : 0];
              } else if (by === 2 || by === 12 || Math.abs(bx) === 13) {
                col = BRASS[2];
              } else if (by >= 6 && by <= 8 && Math.abs(bx) <= 8) {
                col = Math.abs(bx) <= 2 ? LABEL[1] : LABEL[0]; // ornamental emblem bar
              } else {
                col = pick(LABEL, 0.82 - u * 0.22, x, y, 0.2);
              }
            }
            px(x, y, col);
          }
        }
      }
      // Glossy liquid melted wax surface pool ellipse
      for (let y = 90; y <= 102; y++) {
        for (let x = jx - jw; x <= jx + jw; x++) {
          const u = (x - jx) / (jw - 1), v = (y - 96.5) / 5.2;
          const d2 = u * u + v * v;
          if (d2 <= 1) {
            const d = Math.sqrt(d2);
            let col = d < 0.38 ? BRASS[6] : d < 0.66 ? WAX[5] : d < 0.86 ? pick(WAX, 0.72 + glow * 0.14, x, y, 0.3) : pick(GLASS, 0.88 - v * 0.22, x, y, 0.2);
            px(x, y, col);
          }
        }
      }
      // Front crisp curved glass lip highlight + braided cotton wick
      for (let x = jx - jw + 2; x <= jx + jw - 2; x++) {
        const u = (x - jx) / (jw - 1);
        const drop = Math.sqrt(Math.max(0, 1 - u * u)) * 5.0;
        px(x, 96.5 + drop, u < 0.3 ? WHITE : GLASS[4]);
      }
      rect(jx - 1, 93, 2, 4, METAL[1]); px(jx, 93, METAL[4]);
      // Tall crisp vertical specular glass reflection stripes
      for (let y = 99; y <= 121; y++) {
        px(jx - 17, y, WHITE);
        px(jx - 16, y, y > 103 && y < 118 ? GLASS[4] : GLASS[3]);
        if (y % 2 === 0) px(jx + 18, y, GLASS[4]);
      }
    }, OUT_D, 2);

    // 4. Gently curling warm opaque aroma wisps rising into the light
    function aromaRibbon(bx, seed, phaseOff) {
      for (let k = 0; k < 32; k++) {
        const life = (k - Math.floor(t * 0.66) + seed * 9 + 160) % 32;
        if (life >= 19) continue;
        const sx = Math.round(bx + Math.sin(k * 0.28 - ph * 2 + phaseOff) * 4.8);
        const sy = Math.round(89 - k);
        if (sy <= 61) continue;
        const edge = life < 4 || life > 14;
        const col = edge ? AROMA[0] : (life < 7 || life > 11 ? AROMA[1] : AROMA[2]);
        px(sx, sy, col);
        px(sx + 1, sy, edge ? AROMA[1] : AROMA[3]);
        if (!edge && k < 24) px(sx + 2, sy, WHITE);
      }
    }
    part(() => {
      aromaRibbon(84, 0, 0);
      aromaRibbon(104, 1, 2.4);
    }, 0, 0);

    // 5. Flared matte-black bell lampshade with glowing filament bulb beneath
    part(() => {
      // Top rounded brass neck cap finial + socket
      rect(88, 22, 14, 7, (x, y) => pick(BRASS, 0.72 - (x - 88) * 0.045 - (y - 22) * 0.04, x, y, 0.25));
      rect(86, 28, 18, 4, (x, y) => pick(METAL, 0.68 - (x - 86) * 0.035, x, y, 0.25));
      // Flared dome bell shade
      for (let y = 32; y <= 63; y++) {
        const v = (y - 32) / 31;
        const hw = 10.5 + Math.pow(v, 0.78) * 24.0;
        for (let x = Math.floor(jx - hw); x <= Math.ceil(jx + hw); x++) {
          const u = (x - jx) / hw;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          let l = 0.22 + 0.56 * Math.max(0, -0.55 * u + 0.55 * z) - v * 0.08;
          // Sleek diagonal metallic sheen streak
          if (u > -0.78 && u < -0.34 && v > 0.10 && v < 0.85) l += 0.24;
          if (y >= 61) l -= 0.14;
          px(x, y, pick(METAL, l, x, y, 0.4));
        }
      }
      // Glowing warm gold elliptical underside cavity of the dome shade
      for (let y = 57; y <= 69; y++) {
        for (let x = jx - 34; x <= jx + 34; x++) {
          const u = (x - jx) / 33.2, v = (y - 63.0) / 5.4;
          const d2 = u * u + v * v;
          if (d2 <= 1) {
            const d = Math.sqrt(d2);
            const gVal = clamp(1.08 - d * 0.72 + glow * 0.16, 0, 1);
            px(x, y, d < 0.35 ? WHITE : pick(BRASS, gVal, x, y, 0.35));
          }
        }
      }
      // Glowing warm rounded halogen bulb peeking below rim
      for (let y = 62; y <= 72; y++) {
        for (let x = jx - 8; x <= jx + 8; x++) {
          const u = (x - jx) / 7.5, v = (y - 65.5) / 6.2;
          const d2 = u * u + v * v;
          if (d2 <= 1) {
            px(x, y, d2 < 0.42 || glow > 0.5 ? WHITE : BRASS[5]);
          }
        }
      }
    }, OUT_D, 2);

    // 6. Floating crisp warm golden light sparkle motes beneath lamp shade
    const r = glow > 0.58 ? 4 : 3;
    if (glow > 0.18) {
      star(72, 78, r, BRASS[3], WHITE);
      star(118, 76, r, BRASS[3], WHITE);
    }
    const yd = 76 + (t % 12 < 6 ? 2 : 0);
    star(95, yd, 2, BRASS[4], WHITE);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_candle_warmer_hi;
},
function(){
const moonstone_moth_grub_hi = (() => {
  // 月光を纏う真珠色の小さな星芋虫　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const PEARL = R(
    "#333e70", "#495896", "#6476b8", "#8397d4", "#a4b7e8",
    "#c4d4f5", "#dde8fc", "#f0f6ff", "#ffffff"
  );
  const MINT = R("#76bfb9", "#9de3db", "#c9f7ef");
  const LILAC = R("#9782c9", "#bfabf0", "#e3d6ff");
  const FOOT = R("#3d4a7d", "#5c6da3", "#889cd1");
  const GOLD = R("#b88016", "#e6ab2c", "#ffd654", "#fff2a6", "#ffffff");
  const CHEEK = R("#e88bb8", "#f7a8cf", "#ffcce3");
  const EYE = rgb("#1b1530");
  const EYE_B = rgb("#3f3575");
  const OUT_D = rgb("#1d1a3d");
  const OUT_M = rgb("#323369");
  const OUT_L = rgb("#565c99");
  const SHADOW = rgb("#1f1833");
  const WHITE = rgb("#ffffff");

  function pick(ramp, v, x, y, d = 0.45) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, outFn = OUT_D, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outFn) main[i] = typeof outFn === "function" ? outFn(x, y) : outFn;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pearlSphere(cx, cy, rx, ry, tintRamp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.56 * v + 0.70 * z);
        let col = pick(PEARL, l, x, y, 0.45);
        // Opalescent moonstone mint/lilac iridescent Fresnel belly bounce!
        if (v > 0.28 && u > -0.35 && z > 0.16 && tintRamp) {
          const band = clamp((v - 0.28) * 1.4, 0, 1);
          col = bayer(x, y) < band * 0.85 ? tintRamp[z > 0.55 ? 2 : z > 0.35 ? 1 : 0] : col;
        }
        // Subtle crisp crescent specular glaze on upper-left curve
        if (Math.hypot(u + 0.34, v + 0.36) < 0.28) col = WHITE;
        else if (u < -0.62 && v < 0.05 && d2 < 0.82 && bayer(x, y) > 0.35) col = PEARL[7];
        px(x, y, col);
      }
    }
  }
  function star(cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r >> 1) ? c2 : c1;
      px(cx + i, cy, c);
      px(cx, cy + i, c);
    }
    if (r >= 4) {
      px(cx - 1, cy - 1, c2); px(cx + 1, cy - 1, c2);
      px(cx - 1, cy + 1, c2); px(cx + 1, cy + 1, c2);
    }
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const arch = 0.5 + 0.5 * Math.sin(ph); // cute inchworm stretch & arch wave
    const groundY = 123;

    // 6 plump moonstone pearl segments tail -> head
    const segs = [
      { x: 27 + arch * 12, y: 112 - arch * 2, rx: 12.4, ry: 11.2, tint: LILAC },
      { x: 46 + arch * 10, y: 107 - arch * 13, rx: 15.6, ry: 14.4, tint: MINT },
      { x: 66 + arch * 6,  y: 104 - arch * 27, rx: 18.0, ry: 17.0, tint: LILAC },
      { x: 89 + arch * 0,  y: 104 - arch * 24, rx: 18.4, ry: 17.6, tint: MINT },
      { x: 111 - arch * 5, y: 107 - arch * 9,  rx: 17.0, ry: 16.0, tint: LILAC },
      { x: 129 - arch * 10, y: 97 - arch * 6,  rx: 20.5, ry: 19.0, tint: MINT }
    ];

    // 1. Dynamic contact shadow stretching & shrinking with inchworm step
    part(() => {
      const sx0 = segs[0].x - 7, sx1 = segs[5].x + 10;
      const mid = (sx0 + sx1) * 0.5, hw = (sx1 - sx0) * 0.5;
      for (let y = groundY + 1; y <= groundY + 12; y++) {
        for (let x = Math.floor(sx0); x <= Math.ceil(sx1); x++) {
          const u = (x - mid) / hw, v = (y - (groundY + 6.5)) / 5.2;
          if (u * u + v * v <= 1) px(x, y, SHADOW);
        }
      }
    }, 0, 0);

    // 2. Plump stubby pearl-indigo prolegs anchored cleanly under body
    part(() => {
      const feet = [
        [segs[0].x + 3, segs[0].y + 8],
        [segs[1].x, segs[1].y + 11],
        [segs[4].x - 2, segs[4].y + 13],
        [segs[5].x - 7, segs[5].y + 15]
      ];
      for (const [fx, fy] of feet) {
        for (let dy = -1; dy <= 7; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const u = dx / 4.2, v = (dy - 3) / 4.5;
            if (u * u + v * v <= 1) {
              px(fx + dx, fy + dy, pick(FOOT, 0.7 - u * 0.3 - v * 0.25, fx + dx, fy + dy, 0.3));
            }
          }
        }
      }
    }, OUT_D, 2);

    // 3. Draw overlapping pearlescent segments back-to-front
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      part(() => {
        pearlSphere(s.x, s.y, s.rx, s.ry, s.tint);
        // Cute tiny glowing golden dewdrop spiracle dot on flanks 1..4
        if (i >= 1 && i <= 4) {
          const dx = Math.round(s.x), dy = Math.round(s.y + 3);
          px(dx, dy, GOLD[2]); px(dx - 1, dy - 1, WHITE);
          px(dx + 1, dy, GOLD[1]);
        }
        // Cute glowing star tail bud on segment 0
        if (i === 0) {
          for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
              if (dx * dx + dy * dy <= 7) {
                px(s.x - 13 + dx, s.y - 2 + dy, dx + dy < -1 ? WHITE : GOLD[2]);
              }
            }
          }
        }
        // Adorable expressive head details on segment 5
        if (i === 5) {
          const hx = Math.round(s.x), hy = Math.round(s.y);
          // Soft blushing rosy cheek glow
          for (let dy = -4; dy <= 4; dy++) {
            for (let dx = -6; dx <= 6; dx++) {
              const q = (dx / 6) ** 2 + (dy / 4) ** 2;
              if (q <= 1 && (q < 0.55 || bayer(hx + dx, hy + dy) > (q - 0.55) * 2.0)) {
                px(hx + 7 + dx, hy + 6 + dy, q < 0.42 ? CHEEK[2] : CHEEK[1]);
              }
            }
          }
          // Sparkling large dark eye with gentle blink at frames 38–40
          const blink = t >= 38 && t <= 40;
          if (blink) {
            for (let dx = -5; dx <= 6; dx++) {
              const yOff = Math.round(Math.pow(dx / 6, 2) * 1.6);
              px(hx + 8 + dx, hy - 2 + yOff, EYE);
              px(hx + 8 + dx, hy - 1 + yOff, EYE);
            }
          } else {
            for (let dy = -6; dy <= 6; dy++) {
              for (let dx = -5; dx <= 5; dx++) {
                const d2 = (dx / 5) ** 2 + (dy / 6) ** 2;
                if (d2 <= 1) {
                  let col = dy > 2 && d2 < 0.72 ? EYE_B : EYE;
                  px(hx + 8 + dx, hy - 4 + dy, col);
                }
              }
            }
            // Big crisp anime eye starlight catchlights
            px(hx + 6, hy - 7, WHITE); px(hx + 7, hy - 7, WHITE);
            px(hx + 6, hy - 6, WHITE); px(hx + 7, hy - 6, WHITE);
            px(hx + 10, hy - 2, MINT[2]);
          }
          // Happy tiny curved smile
          px(hx + 14, hy + 3, PEARL[1]);
          px(hx + 15, hy + 3, PEARL[1]);
          px(hx + 16, hy + 2, PEARL[1]);
          px(hx + 17, hy + 1, PEARL[1]);
        }
      }, (x, y) => y < s.y - 4 ? OUT_L : y > s.y + 8 ? OUT_D : OUT_M, 2);

      // Animated twinkling golden dorsal star crest nodules along segments 1..4
      if (i >= 1 && i <= 4) {
        const tw = Math.sin(ph * 2 - i * 1.15);
        const sx = s.x - 1, sy = s.y - s.ry - 3;
        part(() => {
          star(sx, sy, tw > 0.4 ? 5 : tw > -0.1 ? 3 : 2, GOLD[2], WHITE);
        }, OUT_M, 1);
      }
    }

    // 4. Graceful curled moonstone moth antennae tipped with luminous gold pearl orbs
    const h = segs[5];
    const sway = Math.sin(ph + 0.5) * 3.5;
    part(() => {
      const arcs = [
        [[h.x - 2, h.y - 17], [h.x - 4, h.y - 29], [h.x + 2 + sway, h.y - 36], [h.x + 8 + sway, h.y - 33]],
        [[h.x + 7, h.y - 16], [h.x + 12, h.y - 26], [h.x + 18 + sway, h.y - 30]]
      ];
      for (const pts of arcs) {
        for (let i = 0; i < pts.length - 1; i++) {
          const x0 = pts[i][0], y0 = pts[i][1];
          const x1 = pts[i + 1][0], y1 = pts[i + 1][1];
          const n = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) {
            const ax = x0 + (x1 - x0) * k / n, ay = y0 + (y1 - y0) * k / n;
            px(ax, ay, PEARL[6]);
            px(ax + 1, ay + 1, PEARL[4]);
            if (k % 3 === 0) px(ax - 1, ay, PEARL[7]);
          }
        }
        const tip = pts[pts.length - 1];
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 7) {
              px(tip[0] + dx, tip[1] + dy, dx + dy < -1 ? WHITE : GOLD[2]);
            }
          }
        }
      }
    }, OUT_M, 1);

    // 5. Floating moon-dust starlight sparkles above arched back
    const sp1 = Math.sin(ph * 2);
    if (sp1 > 0.1) star(52, 46 - arch * 7, sp1 > 0.6 ? 6 : 4, GOLD[2], WHITE);
    const sp2 = Math.sin(ph * 2 + 2.1);
    if (sp2 > 0.15) star(98, 36 - (1 - arch) * 5, sp2 > 0.65 ? 5 : 3, MINT[1], WHITE);
    const sp3 = Math.sin(ph * 2 + 4.2);
    if (sp3 > 0.2) star(30, 72, 4, LILAC[1], WHITE);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moonstone_moth_grub_hi;
},
function(){
const solar_eclipse_model_hi = (() => {
  // 影が重なる日食の軌道実験　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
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
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const WOOD = R("#21110b", "#381d12", "#542c1a", "#753f24", "#995732", "#ba7344");
  const BRASS = R("#4d320b", "#7a5214", "#ad7720", "#dba135", "#f5cb5b", "#ffeb94", "#fffce0");
  const SUN = R("#b83e09", "#de6412", "#f7921e", "#ffc230", "#ffe66e", "#fff7ba", "#ffffff");
  const MOON = R("#1e2230", "#353c52", "#555e7a", "#7c87a6", "#a8b4d1", "#d6def0", "#fff5cc");
  const OCEAN = R("#0b1c3d", "#133166", "#1e4b91", "#2e6ec2", "#4c95e3", "#7fc0f7", "#bfe3ff");
  const LAND = R("#143d22", "#226634", "#3b8f47", "#66ba5c", "#a3e07b");
  const SH_UMBRA = rgb("#0d1533");
  const SH_UMBRA_LAND = rgb("#0c241d");
  const SH_PEN = rgb("#162854");
  const OUT_D = rgb("#1e131e");
  const OUT_SUN = rgb("#a84010");
  const SHADOW = rgb("#1f1622");
  const WHITE = rgb("#ffffff");

  function pick(ramp, v, x, y, d = 0.45) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, outCol = OUT_D, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outCol) main[i] = outCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute static wooden track base & brass vertical stands
  const baseY = 122;
  const scx = 39, scy = 70, sr = 21.2;
  const ecx = 122, ecy = 70, er = 24.4;
  const staticBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    // Floor contact shadow bar
    part(() => { rect(18, 138, 128, 5, SHADOW); rect(24, 143, 116, 2, SHADOW); }, 0, 0);

    // Classic mahogany apparatus stand with carved bevels, brass caps & slotted rail track
    part(() => {
      rect(20, baseY, 124, 17, (x, y) => {
        const dy = y - baseY;
        const g = Math.sin(y * 0.45 + snoise(x * 0.05, y * 0.25) * 4.0) * 0.06;
        let l = 0.65 - dy * 0.036 + g;
        if (dy === 0 || dy === 1) l += 0.20;
        if (dy >= 14) l -= 0.22;
        return pick(WOOD, l, x, y, 0.4);
      });
      // Ornate brass corner end-caps
      for (const cx0 of [16, 142]) {
        rect(cx0, baseY + 2, 7, 13, (x, y) => pick(BRASS, 0.72 - (y - baseY) * 0.04 - (x - cx0) * 0.04, x, y, 0.3));
      }
      // Recessed sliding track slot channel in center
      rect(62, baseY + 3, 40, 5, WOOD[0]);
      rect(64, baseY + 4, 36, 2, BRASS[1]);
      // Corner brass nameplate rivet studs
      for (const rx of [32, 54, 110, 132]) {
        rect(rx, baseY + 6, 4, 4, (x, y) => pick(BRASS, x === rx && y === baseY + 6 ? 0.92 : 0.45, x, y, 0.2));
      }
    }, OUT_D, 2);

    // Fixed brass pedestal supports for Sun (left) and Earth (right)
    part(() => {
      // Sun stand & lamp socket collar
      rect(36, 91, 6, 31, (x, y) => pick(BRASS, 0.88 - (x - 36) * 0.14, x, y, 0.25));
      rect(29, 117, 20, 5, (x, y) => pick(BRASS, 0.82 - (x - 29) * 0.03 - (y - 117) * 0.08, x, y, 0.25));
      rect(31, 89, 16, 6, (x, y) => pick(BRASS, 0.78 - (x - 31) * 0.04 - (y - 89) * 0.06, x, y, 0.25));
      // Earth stand & curved brass meridian cradle arc
      rect(119, 96, 6, 26, (x, y) => pick(BRASS, 0.88 - (x - 119) * 0.14, x, y, 0.25));
      rect(112, 117, 20, 5, (x, y) => pick(BRASS, 0.82 - (x - 112) * 0.03 - (y - 117) * 0.08, x, y, 0.25));
      for (let i = 0; i <= 50; i++) {
        const a = Math.PI * (0.24 + i / 50 * 0.56);
        const mx = ecx + Math.cos(a) * 28.0;
        const my = ecy + Math.sin(a) * 28.0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          px(mx + dx, my + dy, pick(BRASS, 0.65 - dx * 0.2 - dy * 0.15, mx, my, 0.2));
        }
      }
    }, OUT_D, 2);

    staticBuf.set(main);
  }

  function art(t) {
    main.set(staticBuf);
    const ph = t / P * Math.PI * 2;
    const sweep = Math.sin(ph); // -1..0(total eclipse)..+1
    const moonX = 82 + sweep * 5.0;
    const moonY = 70 + sweep * 9.5;
    const aligned = Math.abs(sweep);
    const shadowOn = clamp(1 - aligned / 0.52, 0, 1);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Animated dotted solar light rays fanning from Sun toward Moon & Earth
    const rayShift = (t % 12) / 12;
    part(() => {
      for (let i = -2; i <= 2; i++) {
        const y0 = scy + i * 5.5;
        const y1 = scy + i * 8.5;
        const maxX = shadowOn > 0.28 && Math.abs(i) <= 1 ? moonX - 11 : 102;
        for (let x = 60; x <= maxX; x += 4) {
          if ((((x - Math.floor(rayShift * 8)) % 8) + 8) % 8 < 4) {
            const ry = y0 + (y1 - y0) * (x - 60) / 42;
            px(x, ry, Math.abs(i) <= 1 ? SUN[4] : SUN[3]);
            if (i === 0) px(x + 1, ry, SUN[5]);
          }
        }
      }
    }, 0, 0);

    // 2. Left: Luminous glowing Sun lamp sphere with solar granulation & flare rays
    part(() => {
      for (let y = Math.floor(scy - sr - 1); y <= Math.ceil(scy + sr + 1); y++) {
        for (let x = Math.floor(scx - sr - 1); x <= Math.ceil(scx + sr + 1); x++) {
          const u = (x - scx) / sr, v = (y - scy) / sr;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const d = Math.sqrt(d2);
          const gran = (snoise(x * 0.22 + ph * 0.5, y * 0.22) - 0.5) * 0.14;
          let l = 1.0 - d * 0.68 + u * 0.12 - v * 0.08 + pulse * 0.06 + gran;
          px(x, y, pick(SUN, l, x, y, 0.42));
        }
      }
    }, OUT_SUN, 2);

    // Radial solar corona flare spikes pulsing around Sun
    cur = main;
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 + ph * 0.25;
      const long = (i & 1) === 0;
      const r0 = sr + 2.4;
      const r1 = sr + (long ? 8.2 : 4.8) + Math.sin(ph * 2 + i) * 1.8;
      line(
        scx + Math.cos(a) * r0, scy + Math.sin(a) * r0,
        scx + Math.cos(a) * r1, scy + Math.sin(a) * r1,
        long ? SUN[5] : SUN[3], long ? 2 : 1
      );
    }

    // 3. Right: Blue Earth globe with organic continents, clouds, polar ice & moving Moon eclipse shadow!
    const shadowY = ecy + sweep * 19.5;
    const shadowR = 10.6 + shadowOn * 2.0;
    part(() => {
      for (let y = Math.floor(ecy - er - 1); y <= Math.ceil(ecy + er + 1); y++) {
        for (let x = Math.floor(ecx - er - 1); x <= Math.ceil(ecx + er + 1); x++) {
          const u = (x - ecx) / er, v = (y - ecy) / er;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          // Strong directional sunlight coming straight from left Sun lamp!
          let l = 0.26 + 0.72 * clamp(-0.80 * u + 0.56 * z - 0.10 * v, -0.35, 1);
          const nLand = snoise(u * 3.8 + 2.1, v * 3.4 + 1.5);
          const nLand2 = snoise(u * 7.2 - 1.3, v * 6.5 + 0.7);
          const landMask = nLand * 0.7 + nLand2 * 0.3;
          const polar = v < -0.80 + nLand2 * 0.08 || v > 0.82 - nLand2 * 0.08;
          const cloudMask = snoise(u * 5.0 + ph * 0.0 + 4.1, v * 9.0 + 0.5) > 0.72 && Math.abs(v) < 0.74;

          let col;
          if (polar) {
            col = l > 0.35 ? WHITE : OCEAN[5];
          } else if (landMask > 0.55) {
            col = pick(LAND, l + (landMask - 0.55) * 0.4, x, y, 0.38);
          } else {
            col = pick(OCEAN, l + (landMask - 0.35) * 0.25, x, y, 0.45);
          }
          if (cloudMask && l > 0.22) col = l > 0.55 ? WHITE : OCEAN[6];

          // Crisp Moon eclipse umbra & Bayer-dithered penumbra gliding across Earth!
          if (shadowOn > 0.02) {
            const su = (x - (ecx - 7.5)) / (shadowR * (0.45 + 0.55 * shadowOn));
            const sv = (y - shadowY) / (shadowR * 0.90);
            const sd = su * su + sv * sv;
            if (sd < 0.56 && l > 0.14) {
              col = landMask > 0.55 && !polar ? SH_UMBRA_LAND : SH_UMBRA;
            } else if (sd < 1.24 && l > 0.14) {
              const pMix = clamp((1.24 - sd) / 0.68, 0, 1);
              if (bayer(x, y) < pMix * 0.78) col = SH_PEN;
            }
          }
          px(x, y, col);
        }
      }
      // Subtle atmospheric bright limb crescent along left sunlit rim
      for (let i = -18; i <= 18; i++) {
        const a = Math.PI + i * 0.055;
        px(ecx + Math.cos(a) * (er - 0.6), ecy + Math.sin(a) * (er - 0.6), OCEAN[6]);
      }
    }, OUT_D, 2);

    // 4. Center: Sliding brass rail carriage + cratered Moon sphere!
    part(() => {
      const mx = Math.round(moonX), my = Math.round(moonY);
      rect(mx - 2, my + 10, 5, baseY + 3 - (my + 10), (x, y) => pick(BRASS, 0.85 - (x - (mx - 2)) * 0.18, x, y, 0.25));
      rect(mx - 7, baseY + 1, 14, 7, (x, y) => pick(BRASS, 0.80 - (y - baseY) * 0.07 - Math.abs(x - mx) * 0.04, x, y, 0.25));
    }, OUT_D, 2);

    const mr = 12.6;
    part(() => {
      for (let y = Math.floor(moonY - mr - 1); y <= Math.ceil(moonY + mr + 1); y++) {
        for (let x = Math.floor(moonX - mr - 1); x <= Math.ceil(moonX + mr + 1); x++) {
          const u = (x - moonX) / mr, v = (y - moonY) / mr;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          let l = 0.24 + 0.68 * clamp(-0.82 * u + 0.45 * z - 0.10 * v, -0.3, 1);
          // Distinct lunar craters with shadowed bowl & lit far rim
          const c1 = Math.hypot(u - 0.14, v + 0.26);
          const c2 = Math.hypot(u + 0.24, v - 0.28);
          const c3 = Math.hypot(u - 0.35, v - 0.32);
          if (c1 < 0.22) l += c1 > 0.16 && u > 0.14 ? 0.14 : -0.22;
          if (c2 < 0.18) l += c2 > 0.13 && u < -0.24 ? 0.12 : -0.20;
          if (c3 < 0.14) l -= 0.16;
          // Subtle maria surface noise
          l += (snoise(u * 5 + 3, v * 5 + 1) - 0.5) * 0.10;
          // Fiery bright warm sunlight crescent rim along left edge facing Sun
          if (u < -0.78 && z > 0.15) px(x, y, SUN[5]);
          else px(x, y, pick(MOON, l, x, y, 0.45));
        }
      }
    }, OUT_D, 2);

    // 5. Crisp peak-eclipse gleam spark on sunlit Earth rim when totally aligned
    if (shadowOn > 0.78) {
      cur = main;
      px(ecx - 24, ecy, WHITE);
      px(ecx - 25, ecy, SUN[4]); px(ecx - 23, ecy, SUN[4]);
      px(ecx - 24, ecy - 1, SUN[4]); px(ecx - 24, ecy + 1, SUN[4]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solar_eclipse_model_hi;
},
function(){
const obsidian_eclipse_buckler_hi = (() => {
  // 日食の輪が輝く黒曜の小円盾　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const OBS = R("#08070f", "#110d1f", "#1d1633", "#2b214a", "#3d2f66", "#564487", "#7863ad", "#a693d9", "#d6cbf2");
  const GOLD = R("#472304", "#703a07", "#9c570c", "#c97914", "#ed9f1f", "#ffc63b", "#ffe375", "#fff7bd", "#ffffff");
  const OUT_D = rgb("#170d17");
  const OUT_G = rgb("#3b2006");
  const SHADOW = rgb("#1b1324");
  const WHITE = rgb("#ffffff");

  function pick(ramp, v, x, y, d = 0.42) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    main[y * N + x] = c;
  }
  function star(cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r >> 1) ? c2 : c1;
      px(cx + i, cy, c);
      px(cx, cy + i, c);
    }
    if (r >= 5) {
      const d = Math.floor(r * 0.45);
      for (let i = -d; i <= d; i++) {
        const c = Math.abs(i) <= 1 ? c2 : c1;
        px(cx + i, cy + i, c);
        px(cx + i, cy - i, c);
      }
    }
  }

  // Precompute static shield layers & dynamic shader pixel maps once at init (<10ms init, <0.4ms/frame!)
  const cx = 80, cy = 80;
  const rx = 52.0, ry = 55.0;
  const baseBuf = new Uint32Array(N * N);
  const coronaIdx = [];
  const coronaAng = [];
  const coronaBase = [];
  const coronaR = [];
  const discIdx = [];
  const discAng = [];
  const discR = [];
  const discU = [];
  const discV = [];
  const discBase = [];
  const ringPts = [];
  const bossIdx = [];
  const bossAng = [];
  const bossD2 = [];

  {
    const ringMask = new Uint8Array(N * N);
    const discMask = new Uint8Array(N * N);
    const bossMask = new Uint8Array(N * N);
    const backMask = new Uint8Array(N * N);

    // 1. Ambient shadow + forged thick back rim
    for (let y = 12; y <= 152; y++) {
      for (let x = 14; x <= 152; x++) {
        const i = y * N + x;
        const us = (x - (cx + 8)) / (rx + 2), vs = (y - (cy + 9)) / (ry + 1);
        if (us * us + vs * vs <= 1) baseBuf[i] = SHADOW;

        const ub = (x - (cx + 5.5)) / (rx + 3.0), vb = (y - (cy + 5.0)) / (ry + 2.0);
        if (Math.hypot(ub, vb) <= 1.04) {
          backMask[i] = 1;
          baseBuf[i] = pick(GOLD, 0.25 - 0.16 * ub - 0.16 * vb, x, y, 0.35);
        }
      }
    }
    // Outline back rim
    for (let y = 10; y < N - 10; y++) for (let x = 10; x < N - 10; x++) {
      const i = y * N + x;
      if (backMask[i]) continue;
      if (backMask[i - 1] || backMask[i + 1] || backMask[i - N] || backMask[i + N] ||
          backMask[i - 2] || backMask[i + 2] || backMask[i - 2 * N] || backMask[i + 2 * N]) {
        baseBuf[i] = OUT_G;
      }
    }

    // 2. Sculpted golden corona ring pixel table
    for (let y = 12; y <= 150; y++) {
      for (let x = 12; x <= 150; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r = Math.hypot(u, v);
        const ang = Math.atan2(v, u);
        const flare = Math.pow(Math.max(0, Math.cos(ang * 6)), 4) * 0.135;
        if (r <= 1.02 + flare && r >= 0.72) {
          const i = y * N + x;
          ringMask[i] = 1;
          let l = 0.42 - 0.24 * u - 0.26 * v;
          if (r > 0.80 && r < 0.94) l += 0.22 * Math.sin((r - 0.80) / 0.14 * Math.PI);
          else if (r <= 0.80) l -= 0.18;
          else if (r > 0.98) l -= 0.12;
          coronaIdx.push(i);
          coronaAng.push(ang);
          coronaBase.push(l);
          coronaR.push(r);
        }
      }
    }
    // Outline corona ring
    for (let y = 10; y < N - 10; y++) for (let x = 10; x < N - 10; x++) {
      const i = y * N + x;
      if (ringMask[i]) continue;
      if (ringMask[i - 1] || ringMask[i + 1] || ringMask[i - N] || ringMask[i + N] ||
          ringMask[i - 2] || ringMask[i + 2] || ringMask[i - 2 * N] || ringMask[i + 2 * N]) {
        baseBuf[i] = OUT_G;
      }
    }

    // 3. Faceted volcanic obsidian disc pixel table
    for (let y = 30; y <= 130; y++) {
      for (let x = 30; x <= 130; x++) {
        const u = (x - cx) / (rx * 0.77), v = (y - cy) / (ry * 0.77);
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const r = Math.sqrt(d2), z = Math.sqrt(1 - d2);
        const ang = Math.atan2(v, u);
        let l = 0.16 + 0.38 * Math.max(0, -0.45 * u - 0.56 * v + 0.54 * z);
        const fAng = ((ang + Math.PI) / (Math.PI * 2)) * 8;
        const facet = Math.floor(fAng);
        const fEdge = Math.min(fAng - facet, 1 - (fAng - facet));
        if (r > 0.42 && r < 0.94) {
          l += (facet & 1) ? 0.085 : -0.065;
          if (fEdge < 0.05) l += 0.12;
        }
        const i = y * N + x;
        discMask[i] = 1;
        discIdx.push(i);
        discAng.push(ang);
        discR.push(r);
        discU.push(u);
        discV.push(v);
        discBase.push(l);
      }
    }
    for (let y = 28; y < 132; y++) for (let x = 28; x < 132; x++) {
      const i = y * N + x;
      if (!discMask[i] && (discMask[i - 1] || discMask[i + 1] || discMask[i - N] || discMask[i + N])) {
        baseBuf[i] = OUT_D;
      }
    }

    // Inner engraved golden hairline circle
    for (let k = 0; k < 128; k++) {
      const a = k / 128 * Math.PI * 2;
      const rxp = Math.round(cx + Math.cos(a) * rx * 0.725);
      const ryp = Math.round(cy + Math.sin(a) * ry * 0.725);
      ringPts.push([ryp * N + rxp, a]);
    }

    // 4. Raised obsidian central moon boss dome + static outline
    const brx = 18.8, bry = 20.0;
    for (let y = cy - 22; y <= cy + 22; y++) {
      for (let x = cx - 22; x <= cx + 22; x++) {
        const u = (x - cx) / brx, v = (y - cy) / bry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const i = y * N + x;
        bossMask[i] = 1;
        if (d2 > 0.72) {
          bossIdx.push(i);
          bossAng.push(Math.atan2(v, u));
          bossD2.push(d2);
        } else {
          const z = Math.sqrt(1 - d2);
          const l = Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
          baseBuf[i] = pick(OBS, 0.12 + l * 0.62, x, y, 0.3);
        }
      }
    }
    for (let y = cy - 24; y <= cy + 24; y++) for (let x = cx - 24; x <= cx + 24; x++) {
      const i = y * N + x;
      if (!bossMask[i] && (bossMask[i - 1] || bossMask[i + 1] || bossMask[i - N] || bossMask[i + N] ||
          bossMask[i - 2] || bossMask[i + 2] || bossMask[i - 2 * N] || bossMask[i + 2 * N])) {
        baseBuf[i] = OUT_D;
      }
    }
    // Crisp obsidian dome specular highlight crescent
    baseBuf[(cy - 6) * N + (cx - 5)] = WHITE;
    baseBuf[(cy - 6) * N + (cx - 6)] = OBS[8];
    baseBuf[(cy - 5) * N + (cx - 5)] = OBS[8];
    baseBuf[(cy - 5) * N + (cx - 7)] = OBS[6];
    baseBuf[(cy - 4) * N + (cx - 6)] = OBS[6];
  }

  function angDist(a, b) {
    let d = Math.abs(a - b);
    if (d > Math.PI) d = Math.PI * 2 - d;
    return d;
  }

  function art(t) {
    main.set(baseBuf);
    const ph = t / P * Math.PI * 2;
    const flashA = ph - Math.PI * 0.5;
    const shift = Math.sin(ph) * 0.14;

    // 1. Live orbiting flash across golden eclipse corona ring
    for (let k = 0; k < coronaIdx.length; k++) {
      const i = coronaIdx[k];
      const ang = coronaAng[k];
      const da = angDist(ang, flashA);
      const comet = Math.max(0, 1 - da / 0.56);
      const trailA = Math.atan2(Math.sin(flashA - ang), Math.cos(flashA - ang));
      const trail = (trailA > 0 && trailA < 1.35) ? (1 - trailA / 1.35) * 0.54 : 0;
      let l = coronaBase[k] + comet * comet * 0.68 + trail * 0.48;
      if (coronaR[k] > 1.0 && comet > 0.18) l += 0.24;
      main[i] = GOLD[clamp(Math.floor(l * 8 + (bayer(i % N, (i / N) | 0) - 0.5) * 0.36), 0, 8)];
    }

    // 4 cardinal diamond stud rivets
    for (let n = 0; n < 4; n++) {
      const a = n * Math.PI * 0.5;
      const rxp = Math.round(cx + Math.cos(a) * rx * 0.87);
      const ryp = Math.round(cy + Math.sin(a) * ry * 0.87);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 3) {
          main[(ryp + dy) * N + (rxp + dx)] = dx + dy < 0 ? GOLD[8] : dx + dy > 1 ? GOLD[1] : GOLD[5];
        }
      }
    }

    // 2. Live sweeping glass reflection & golden rim bounce across obsidian disc
    for (let k = 0; k < discIdx.length; k++) {
      const i = discIdx[k];
      const r = discR[k], ang = discAng[k];
      const da = angDist(ang, flashA);
      if (r > 0.78 && da < 0.78) {
        const gMix = (1 - da / 0.78) * ((r - 0.78) / 0.22);
        main[i] = GOLD[clamp(Math.floor((0.38 + gMix * 0.58) * 8 + (bayer(i % N, (i / N) | 0) - 0.5) * 0.3), 0, 8)];
      } else {
        const diag = discU[k] * 0.72 + discV[k] * 0.69 - shift;
        let l = discBase[k];
        if (Math.abs(diag + 0.28) < 0.12) l += 0.36;
        else if (Math.abs(diag + 0.28) < 0.16) l += 0.12;
        else if (Math.abs(diag - 0.32) < 0.065) l += 0.24;
        main[i] = OBS[clamp(Math.floor(l * 8 + (bayer(i % N, (i / N) | 0) - 0.5) * 0.35), 0, 8)];
      }
    }

    // 3. Engraved inner golden hairline circle & central moon eclipse halo
    for (let k = 0; k < ringPts.length; k++) {
      const [i, a] = ringPts[k];
      const da = angDist(a, flashA);
      main[i] = da < 0.45 ? GOLD[8] : da < 0.95 ? GOLD[5] : GOLD[2];
    }
    for (let k = 0; k < bossIdx.length; k++) {
      const i = bossIdx[k];
      const da = angDist(bossAng[k], flashA);
      if (da < 0.38) main[i] = WHITE;
      else {
        const g = 0.44 + Math.max(0, 1 - da / 1.1) * 0.55;
        main[i] = GOLD[clamp(Math.floor(g * 8), 0, 8)];
      }
    }

    // 4. Orbiting blazing star comet flare perched on outer corona rim!
    const fx = cx + Math.cos(flashA) * rx * 0.92;
    const fy = cy + Math.sin(flashA) * ry * 0.92;
    star(fx, fy, 11, GOLD[6], WHITE);
    const ta = flashA - 0.52;
    star(cx + Math.cos(ta) * rx * 0.92, cy + Math.sin(ta) * ry * 0.92, 6, GOLD[5], GOLD[8]);
  }

  return function(frame = 0) {
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return obsidian_eclipse_buckler_hi;
},
function(){
const akashi_egg_dumplings_hi = (() => {
  // 斜め下駄に並ぶ出汁の明石焼き　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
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
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const LAC = R("#3d0b0d", "#5e1214", "#821a1a", "#a82420", "#cc3528", "#e85038", "#f77754", "#ffaa85");
  const EGG = R("#6e3604", "#944e09", "#bd6d12", "#e0911b", "#f5b62b", "#ffd54f", "#ffe985", "#fff5b8", "#fffce6");
  const BOWL = R("#141b2e", "#202b47", "#30416b", "#455c8f", "#6480b8", "#8faad9", "#bfd1f0");
  const CLAY = R("#705c4d", "#9c8573");
  const DASHI = R("#825414", "#ad7521", "#d49831", "#f0be51", "#fce08b");
  const NEGI = R("#1c5925", "#388f3d", "#6bcf5e", "#b5f59d");
  const STEAM_O = rgb("#8f86ad");
  const STEAM_I = rgb("#f7f9ff");
  const OUT_R = rgb("#300a0e");
  const OUT_E = rgb("#4f2708");
  const OUT_B = rgb("#121729");
  const SHADOW = rgb("#211621");

  function pick(ramp, v, x, y, d = 0.45) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(draw, outCol = OUT_R, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outCol) main[i] = typeof outCol === "function" ? outCol(x, y) : outCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-render slanted vermilion-lacquered wooden geta board & contact shadows once!
  const staticBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    // Ground contact shadows under board legs & bowl
    part(() => {
      rect(18, 134, 92, 9, SHADOW);
      rect(105, 136, 44, 10, SHADOW);
    }, 0, 0);

    // Slanted vermilion-red lacquered wooden geta serving board (left side)
    part(() => {
      // Taller back leg creating classic Akashiyaki slant
      rect(24, 98, 14, 37, (x, y) => pick(LAC, 0.42 - (x - 24) * 0.025, x, y, 0.35));
      // Shorter front leg
      rect(89, 114, 14, 22, (x, y) => pick(LAC, 0.36 - (x - 89) * 0.025, x, y, 0.35));
      // Slanted lacquered top plank surface
      poly([[16, 70], [88, 48], [122, 85], [38, 116]], (x, y) => {
        const u = (x - 16) / 106;
        const grain = Math.sin((x * 0.14 + y * 0.38) + snoise(x * 0.08, y * 0.08) * 3.0) * 0.05;
        let l = 0.68 - u * 0.20 + grain;
        if (y < 60 || (x < 30 && y < 82)) l += 0.18;
        return pick(LAC, l, x, y, 0.4);
      });
      // Thick beveled left-front side apron
      poly([[16, 70], [38, 116], [38, 127], [16, 82]], (x, y) => pick(LAC, 0.38 - (y - 70) * 0.005, x, y, 0.35));
      // Thick beveled right-front side apron
      poly([[38, 116], [122, 85], [122, 95], [38, 127]], (x, y) => {
        const grain = (y & 3) === 0 ? -0.06 : 0;
        return pick(LAC, 0.28 + grain - (x - 38) * 0.001, x, y, 0.35);
      });
      // Gleaming lacquer highlight edge stripe running along front slant
      for (let i = 0; i <= 84; i++) {
        const ex = 38 + i, ey = 116 - i * 31 / 84;
        px(ex, ey, LAC[7]);
        px(ex, ey + 1, LAC[6]);
      }
      for (let i = 0; i <= 22; i++) {
        const ex = 16 + i, ey = 70 + i * 46 / 22;
        px(ex, ey, LAC[6]);
      }
    }, OUT_R, 2);

    staticBuf.set(main);
  }

  function art(t) {
    main.set(staticBuf);
    const ph = t / P * Math.PI * 2;
    const mist = [];

    // 1. Six plump custard-soft golden Akashiyaki egg balls (2 rows × 3) jiggling gently!
    const balls = [
      { x: 42, y: 66, s: 0.0 },
      { x: 64, y: 59, s: 0.9 },
      { x: 86, y: 53, s: 1.8 },
      { x: 55, y: 88, s: 2.6 },
      { x: 78, y: 81, s: 3.5 },
      { x: 100, y: 73, s: 4.4 }
    ];
    for (const b of balls) {
      const wob = Math.sin(ph * 2 + b.s);
      const rx = 13.0 + wob * 1.1;
      const ry = 11.4 - wob * 1.0;
      const cy = b.y + wob * 1.1;
      part(() => {
        for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
          for (let x = Math.floor(b.x - rx - 1); x <= Math.ceil(b.x + rx + 1); x++) {
            const u = (x - b.x) / rx, v = (y - cy) / ry;
            const d2 = u * u + v * v;
            if (d2 > 1) continue;
            const z = Math.sqrt(1 - d2);
            const skin = (snoise(x * 0.28 + b.s, y * 0.28) - 0.5) * 0.14;
            let l = 0.28 + 0.72 * Math.max(0, -0.44 * u - 0.58 * v + 0.65 * z) + skin;
            // Warm lightly seared golden-amber underside cushion
            if (v > 0.45) l -= 0.18;
            // Glistening egg highlight puff shifting subtly during wobble
            if (Math.hypot(u + 0.32 - wob * 0.08, v + 0.34) < 0.26) l = 0.98;
            px(x, y, pick(EGG, l, x, y, 0.38));
          }
        }
      }, OUT_E, 2);
    }

    // 2. Indigo glazed ceramic dashi dipping bowl (front-right) with shimmering amber broth & negi!
    part(() => {
      const bx = 122, by = 109;
      for (let y = by; y <= by + 31; y++) {
        const v = (y - by) / 31;
        const hw = 27.0 - Math.pow(v, 1.48) * 10.5;
        for (let x = Math.floor(bx - hw); x <= Math.ceil(bx + hw); x++) {
          const u = (x - bx) / hw;
          // Subtle hand-thrown horizontal wheel-ridge banding + glaze sheen
          const band = Math.sin(y * 0.75) * 0.05;
          let l = 0.32 + 0.56 * Math.max(0, -0.52 * u + 0.58 * Math.sqrt(1 - u * u)) + band;
          if (y >= by + 23 && y <= by + 26) l -= 0.14; // decorative indigo band stripe
          if (u < -0.55 && u > -0.78 && y > by + 4 && y < by + 24) l += 0.22; // glaze reflection
          px(x, y, pick(BOWL, l, x, y, 0.42));
        }
      }
      // Unglazed warm clay foot ring
      rect(bx - 12, by + 31, 24, 5, (x, y) => pick(CLAY, x < bx ? 0.85 : 0.25, x, y, 0.2));
      // Warm amber dashi broth elliptical surface inside bowl rim
      for (let y = by - 11; y <= by + 10; y++) {
        for (let x = bx - 27; x <= bx + 27; x++) {
          const u = (x - bx) / 26.0, v = (y - by) / 10.2;
          const d2 = u * u + v * v;
          if (d2 > 1) continue;
          if (d2 > 0.74) {
            // Ceramic rounded rim lip
            const rimL = v < 0 ? 0.35 - u * 0.2 : 0.85 - Math.abs(u) * 0.25;
            px(x, y, pick(BOWL, rimL, x, y, 0.28));
          } else {
            // Gentle golden dashi ripple shimmer
            const rip = Math.sin(u * 9.0 + ph * 2) * 0.12 + Math.cos(v * 7.0 - ph * 2) * 0.06;
            const dl = 0.52 + v * 0.22 + rip;
            px(x, y, pick(DASHI, dl, x, y, 0.4));
          }
        }
      }
      // Floating crisp green hollow chopped negi scallion rings!
      const bob = Math.sin(ph) * 1.4;
      const negi = [
        [bx - 8, by + bob],
        [bx + 5, by - 1.5 - bob * 0.7],
        [bx + 12, by + 1.5 + bob * 0.4]
      ];
      for (const [nx, ny] of negi) {
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.9 && d >= 1.1) {
            px(nx + dx, ny + dy, dx + dy < 0 ? NEGI[3] : dy > 1 ? NEGI[0] : NEGI[2]);
          } else if (d < 1.1) {
            px(nx + dx, ny + dy, DASHI[3]);
          }
        }
      }
    }, OUT_B, 2);

    // 3. Softly outlined curling white steam ribbons rising from warm dumplings & dashi bowl
    function steamColumn(x, yBase, h, seed) {
      for (let k = 0; k < h; k++) {
        const cyc = (k - Math.floor(t * 0.58) + seed * 7 + 96) % 24;
        if (cyc >= 14) continue;
        const sx = Math.round(x + Math.sin(k * 0.26 - ph * 2 + seed) * 4.2);
        const sy = Math.round(yBase - k);
        const w = (cyc < 3 || cyc > 11) ? 1 : 2;
        for (let dx = -w + 1; dx <= w; dx++) mist.push([sx + dx, sy]);
      }
    }
    steamColumn(49, 43, 28, 0);
    steamColumn(80, 36, 23, 1);
    steamColumn(122, 93, 32, 2);

    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = mx + dx, ny = my + dy;
        if (nx >= 5 && ny >= 5 && nx <= N - 6 && ny <= N - 6 && !main[ny * N + nx]) {
          main[ny * N + nx] = STEAM_O;
        }
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 5 && my >= 5 && mx <= N - 6 && my <= N - 6) main[my * N + mx] = STEAM_I;
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return akashi_egg_dumplings_hi;
},
function(){
const linen_drawstring_bread_bag_hi = (() => {
  // 口紐をキュッと絞るリネン保存袋　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const LINEN = R(
    "#5c4935", "#755f47", "#91785b", "#ab9272", "#c4ad8b",
    "#dbc6a5", "#ede0c5", "#f7efe0", "#fcf8ee"
  );
  const INNER = R("#302317", "#473524", "#634c36");
  const CORD = R("#2e180b", "#4a2914", "#693c1e", "#8c542c", "#b07040", "#d1935e");
  const WHEAT = R("#7a4d0e", "#a87018", "#d49626", "#f2bd3f", "#ffe073", "#fff5b8");
  const OUT_D = rgb("#332418");
  const OUT_M = rgb("#59412b");
  const SHADOW = rgb("#211820");

  function pick(ramp, v, x, y, d = 0.45) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= (w * 0.55) ** 2) px(x + dx, y + dy, c);
        }
      }
    }
  }
  function part(draw, outCol = OUT_D, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outCol) main[i] = typeof outCol === "function" ? outCol(x, y) : outCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function linenWeave(x, y) {
    // Authentic slub woven natural linen warp & weft irregularity
    const slubX = (hash2(x >> 1, 17) - 0.5) * 0.05;
    const slubY = (hash2(23, y >> 1) - 0.5) * 0.05;
    const grid = (((x & 1) ^ (y & 1)) === 0 ? 0.032 : -0.032);
    return grid + (x % 2 === 0 ? slubX : slubY);
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const cinch = 0.5 - 0.5 * Math.cos(ph); // 0 = relaxed, 1 = cinched tight
    const sway = Math.sin(ph) * 3.4;
    const cx = 82;
    const neckY = 55;
    const neckHalf = 28.0 - cinch * 6.8;

    // 1. Soft opaque ground contact shadow
    part(() => {
      for (let y = 138; y <= 149; y++) {
        for (let x = 35; x <= 129; x++) {
          const u = (x - cx) / 46, v = (y - 143.5) / 5.4;
          if (u * u + v * v <= 1) px(x, y, SHADOW);
        }
      }
    }, 0, 0);

    // 2. Back interior shadowed ruffle lip visible inside pouch mouth
    part(() => {
      for (let y = 21; y <= neckY; y++) {
        const v = (y - 21) / (neckY - 21);
        const hw = (neckHalf + 17.5 * (1 - v)) + Math.sin(v * 3.1) * 2.8;
        const offX = sway * (1 - v);
        for (let x = Math.floor(cx - hw + offX); x <= Math.ceil(cx + hw + offX); x++) {
          const u = (x - (cx + offX)) / hw;
          if (v < 0.34 + 0.12 * Math.sin(u * 10)) continue;
          px(x, y, pick(INNER, 0.85 - v * 0.72, x, y, 0.3));
        }
      }
    }, OUT_D, 2);

    // 3. Plump pear-shaped unbleached linen bread pouch + blooming pleated ruffle collar!
    part(() => {
      for (let y = neckY; y <= 140; y++) {
        const v = (y - neckY) / (140 - neckY);
        let hw;
        if (v < 0.25) hw = neckHalf + (v / 0.25) * (45.2 - neckHalf);
        else if (v < 0.80) hw = 45.2 + Math.sin((v - 0.25) / 0.55 * Math.PI) * (4.4 + cinch * 2.2);
        else hw = 45.2 - Math.pow((v - 0.80) / 0.20, 1.5) * 10.2;

        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (Math.abs(u) > 1) continue;
          const z = Math.sqrt(1 - u * u);
          if (v > 0.90 && y > 132 + z * 8.0) continue;

          // Warm top-left studio light + radial gather folds tightening beneath drawstring!
          let l = 0.26 + 0.58 * Math.max(0, -0.45 * u + 0.66 * z - 0.20 * v);
          if (v < 0.50) {
            const pDepth = 1 - v / 0.50;
            const pleat = Math.sin(u * 12.0) * pDepth * (0.14 + cinch * 0.12);
            l += pleat;
          }
          // Soft dark contact crease right underneath cord collar
          if (v < 0.08) l -= (0.08 - v) * 2.2;
          l += linenWeave(x, y);
          let col = pick(LINEN, l, x, y, 0.42);
          // Delicate stitched vertical side seam dashes
          if (Math.abs(u) > 0.88 && Math.abs(u) < 0.915 && (y % 6 < 3)) col = LINEN[0];
          px(x, y, col);
        }
      }

      // Blooming pleated ruffle collar billowing above cord!
      for (let y = 20; y <= neckY + 2; y++) {
        const v = (y - 20) / (neckY + 2 - 20);
        const flare = (1 - v) * (20.8 + cinch * 3.4);
        const hw = neckHalf + flare;
        const offX = sway * (1 - v);
        for (let x = Math.floor(cx - hw + offX); x <= Math.ceil(cx + hw + offX); x++) {
          const u = (x - (cx + offX)) / hw;
          const waveTop = Math.sin(u * 10.5 + ph * 0.5) * 3.4 + Math.cos(u * 5.2) * 2.0;
          if (y < 27.0 + waveTop) continue;
          const pleat = Math.sin(u * 11.2);
          let l = 0.58 - 0.24 * u + pleat * 0.20 - v * 0.14 + linenWeave(x, y);
          // Delicate stitched hem near scalloped top edge
          if (y < 32.0 + waveTop && ((x % 5) < 2)) l -= 0.16;
          px(x, y, pick(LINEN, l, x, y, 0.36));
        }
      }
    }, (x, y) => y < 52 ? OUT_M : OUT_D, 2);

    // 4. Artisanal golden-ochre satin-stitch embroidered wheat ear emblem centered on belly!
    const wy = 102 + Math.round(cinch * 1.4);
    part(() => {
      // Gently curved embroidered golden stem
      for (let i = 0; i <= 36; i++) {
        const f = i / 36;
        const sx = 74 + f * 15;
        const sy = wy + 18 - f * 35;
        px(sx, sy, WHEAT[0]);
        px(sx + 1, sy, WHEAT[2]);
        px(sx, sy - 1, WHEAT[3]);
      }
      // Paired plump layered wheat grains fanned cleanly along stalk
      for (let i = 0; i < 5; i++) {
        const kx = 77.5 + i * 2.6;
        const ky = wy + 9.5 - i * 6.5;
        // Left satin-stitched grain oval
        for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 2; dx++) {
          const d = ((dx + 1) / 3.4) ** 2 + (dy / 2.2) ** 2;
          if (d <= 1) {
            px(kx - 5 + dx, ky - 2 + dy, pick(WHEAT, 0.85 - d * 0.45 - dy * 0.12, kx + dx, ky + dy, 0.2));
          } else if (dy > 0 && d <= 1.35) {
            px(kx - 5 + dx, ky - 2 + dy, WHEAT[0]);
          }
        }
        // Right satin-stitched grain oval
        for (let dy = -3; dy <= 3; dy++) for (let dx = -2; dx <= 4; dx++) {
          const d = ((dx - 1) / 3.4) ** 2 + (dy / 2.2) ** 2;
          if (d <= 1) {
            px(kx + 4 + dx, ky - 4 + dy, pick(WHEAT, 0.72 - d * 0.45 - dy * 0.10, kx + dx, ky + dy, 0.2));
          } else if (dy > 0 && d <= 1.35) {
            px(kx + 4 + dx, ky - 4 + dy, WHEAT[0]);
          }
        }
      }
      // Delicate top awn whiskers fanning outward
      line(89, wy - 19, 93, wy - 28, WHEAT[4], 1);
      line(87, wy - 18, 86, wy - 27, WHEAT[3], 1);
      line(91, wy - 17, 97, wy - 24, WHEAT[2], 1);
    }, 0, 0);

    // 5. Braided brown cotton drawstring collar + sculpted knot + swaying loops pulling tight!
    const pullX = Math.round(cinch * 6.2);
    part(() => {
      // Braided cord collar hugging pouch waist
      for (let x = Math.floor(cx - neckHalf - 1); x <= Math.ceil(cx + neckHalf + 1); x++) {
        const u = (x - cx) / (neckHalf + 1);
        const curve = Math.sqrt(Math.max(0, 1 - u * u)) * 4.8;
        const yy = neckY + curve;
        const twist = Math.sin((x + cinch * 4) * 0.95);
        for (let dy = -3; dy <= 3; dy++) {
          const l = 0.56 - dy * 0.16 + twist * 0.16 - Math.abs(u) * 0.18;
          px(x, yy + dy, pick(CORD, l, x, yy + dy, 0.28));
        }
      }
      // Central plump square knot bun
      for (let dy = -4; dy <= 5; dy++) for (let dx = -6; dx <= 6; dx++) {
        if ((dx / 6.2) ** 2 + (dy / 4.8) ** 2 <= 1) {
          px(cx + dx, neckY + 5 + dy, pick(CORD, 0.65 - dx * 0.05 - dy * 0.09, cx + dx, neckY + dy, 0.25));
        }
      }

      // Helper to render thick braided hanging loop & knotted end
      function drawTail(x0, y0, x1, y1, x2, y2, lightOff) {
        const segs = [[x0, y0, x1, y1], [x1, y1, x2, y2]];
        for (const [ax, ay, bx, by] of segs) {
          const n = Math.max(4, Math.ceil(Math.hypot(bx - ax, by - ay)));
          for (let i = 0; i <= n; i++) {
            const sx = ax + (bx - ax) * i / n;
            const sy = ay + (by - ay) * i / n;
            const tw = Math.sin(i * 0.85) * 0.14;
            for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
              if (dx * dx + dy * dy <= 5) {
                px(sx + dx, sy + dy, pick(CORD, 0.52 + lightOff - dy * 0.14 + tw, sx + dx, sy + dy, 0.22));
              }
            }
          }
        }
        // Small wrapped cotton aglet bead at tail tip
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7) {
            px(x2 + dx, y2 + dy, pick(CORD, 0.68 + lightOff - dy * 0.16, x2 + dx, y2 + dy, 0.2));
          }
        }
      }
      drawTail(
        cx - neckHalf, neckY + 2,
        cx - neckHalf - 9 - pullX, neckY + 9,
        cx - neckHalf - 4 - pullX, neckY + 24 + cinch * 4 + sway * 0.9,
        0.12
      );
      drawTail(
        cx + neckHalf, neckY + 2,
        cx + neckHalf + 9 + pullX, neckY + 9,
        cx + neckHalf + 4 + pullX, neckY + 24 + cinch * 4 - sway * 0.9,
        -0.06
      );
      // Center dangling bow-knot ends
      drawTail(cx - 2, neckY + 9, cx - 5 + sway * 0.5, neckY + 18, cx - 7 + sway, neckY + 28, 0.10);
      drawTail(cx + 2, neckY + 9, cx + 5 + sway * 0.5, neckY + 17, cx + 8 + sway, neckY + 26, -0.04);
    }, OUT_D, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return linen_drawstring_bread_bag_hi;
},
function(){
const weather_season_wheel_ui_hi = (() => {
  // 四季が巡る丸い季節ダイヤルUI　12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const BZ = R("#38230a", "#5c3b11", "#855819", "#b07822", "#d99d32", "#f5c54f", "#ffe382", "#fff7c4", "#ffffff");
  const SP = R("#752b4b", "#9e3f69", "#c95d8b", "#ed85b0", "#ffbdd7", "#ffe6f0");
  const SU = R("#783e0a", "#a35a0f", "#cf7b15", "#f2a21f", "#ffc940", "#fff09c");
  const AU = R("#591714", "#82251a", "#b33a22", "#de592c", "#f78745", "#ffc88a");
  const WI = R("#1a3459", "#265085", "#3872b5", "#5a9de0", "#8ec9fc", "#d4f0ff");
  const SEASONS = [SP, SU, AU, WI];
  const OUT_D = rgb("#211618");
  const SHADOW = rgb("#1f1622");
  const WHITE = rgb("#ffffff");

  function pick(ramp, v, x, y, d = 0.42) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const r = Math.floor(w * 0.5);
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) px(x + dx, y + dy, c);
        }
      }
    }
  }
  function part(draw, outCol = OUT_D, thick = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(4, by0 - thick); y <= Math.min(N - 5, by1 + thick); y++) {
      for (let x = Math.max(4, bx0 - thick); x <= Math.min(N - 5, bx1 + thick); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = 0;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = k; break; }
        }
        if (hit && outCol) main[i] = outCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r >> 1) ? c2 : c1;
      px(cx + i, cy, c); px(cx, cy + i, c);
    }
  }

  // Smooth step-and-settle compass rotation: 4 seasons × 12 frames = 48 frames
  function pointerAngle(t) {
    const q = Math.floor(t / 12);
    const local = t % 12;
    let frac = 0;
    if (local >= 7) {
      const u = (local - 7) / 5;
      frac = u < 0.78
        ? (0.5 - 0.5 * Math.cos(u / 0.78 * Math.PI)) * 1.07
        : 1.07 - ((u - 0.78) / 0.22) * 0.07;
    }
    return (-Math.PI * 0.75) + (q + frac) * (Math.PI * 0.5);
  }

  const cx = 82, cy = 80;
  const outerR = 62.0, innerR = 50.0;

  // Pre-render the ornate metallic bronze outer bezel & shadow once!
  const bezelBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    part(() => {
      for (let y = 20; y <= 152; y++) {
        for (let x = 16; x <= 148; x++) {
          if (Math.hypot(x - cx, y - (cy + 6)) <= outerR + 1.5) px(x, y, SHADOW);
        }
      }
    }, 0, 0);

    part(() => {
      for (let y = 16; y <= 146; y++) {
        for (let x = 18; x <= 146; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d > outerR || d < innerR - 0.5) continue;
          const u = dx / outerR, v = dy / outerR;
          let l = 0.44 - 0.34 * u - 0.36 * v;
          if (d > innerR + 3.0 && d < outerR - 3.0) {
            l += 0.24 * Math.sin(((d - (innerR + 3)) / (outerR - innerR - 6)) * Math.PI);
          } else if (d <= innerR + 3.0) l -= 0.16;
          else l -= 0.10;
          px(x, y, pick(BZ, l, x, y, 0.38));
        }
      }
      // 12 crisp clockwork tick marks along inner bezel collar
      for (let i = 0; i < 12; i++) {
        if (i % 3 === 0) continue;
        const a = i * Math.PI / 6;
        line(cx + Math.cos(a) * (innerR + 1), cy + Math.sin(a) * (innerR + 1),
             cx + Math.cos(a) * (innerR + 4.5), cy + Math.sin(a) * (innerR + 4.5), BZ[1], 1);
      }
      // 4 cardinal sculpted pearl-gold jewel stud rivets
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5;
        const sx = cx + Math.cos(a) * 56.0, sy = cy + Math.sin(a) * 56.0;
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 4.0) {
            px(sx + dx, sy + dy, d < 1.6 ? WHITE : pick(BZ, 0.72 - dx * 0.10 - dy * 0.12, sx + dx, sy + dy, 0.2));
          }
        }
      }
    }, OUT_D, 2);
    bezelBuf.set(main);
  }

  // Crisp detailed 164px emblems centered in each seasonal quadrant
  function drawSakura(ex, ey, lit) {
    const col = lit ? WHITE : SP[5];
    const shade = lit ? SP[4] : SP[3];
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 - Math.PI * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px0 = -sa, py0 = ca;
      for (let r = 2; r <= 12; r++) {
        const u = r / 12;
        const hw = Math.sin(u * Math.PI) * 5.2;
        for (let w = -hw; w <= hw; w += 0.8) {
          // Delicate classic notched sakura tip
          if (r > 9.5 && Math.abs(w) < 1.6) continue;
          const x = ex + ca * r + px0 * w;
          const y = ey + sa * r + py0 * w;
          main[Math.round(y) * N + Math.round(x)] = Math.abs(w) > hw * 0.65 || r < 4 ? shade : col;
        }
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) main[(ey + dy) * N + (ex + dx)] = BZ[6];
    }
  }

  function drawSun(ex, ey, lit) {
    const core = lit ? WHITE : SU[5];
    const rim = lit ? SU[5] : SU[4];
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.2) main[(ey + dy) * N + (ex + dx)] = d < 4.0 ? core : rim;
    }
    cur = main;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const r1 = (i & 1) === 0 ? 12.6 : 10.6;
      line(ex + Math.cos(a) * 8.0, ey + Math.sin(a) * 8.0,
           ex + Math.cos(a) * r1, ey + Math.sin(a) * r1, core, 2);
    }
  }

  function drawMaple(ex, ey, lit) {
    const col = lit ? WHITE : AU[5];
    const vein = lit ? AU[3] : AU[2];
    const lobes = [-Math.PI * 0.5, -Math.PI * 0.82, -Math.PI * 0.18, Math.PI * 0.86, Math.PI * 0.14];
    const lens = [13.5, 11.0, 11.0, 7.6, 7.6];
    for (let i = 0; i < lobes.length; i++) {
      const a = lobes[i], len = lens[i];
      const ca = Math.cos(a), sa = Math.sin(a);
      const px0 = -sa, py0 = ca;
      for (let r = 0; r <= len; r++) {
        const hw = (1 - r / len) * (i === 0 ? 5.6 : 4.4) + 0.7;
        for (let w = -hw; w <= hw; w += 0.8) {
          const x = Math.round(ex + ca * r + px0 * w);
          const y = Math.round(ey + sa * r + py0 * w);
          main[y * N + x] = Math.abs(w) < 0.7 ? vein : col;
        }
      }
    }
    cur = main;
    line(ex, ey + 2, ex, ey + 11, BZ[3], 2);
  }

  function drawSnowflake(ex, ey, lit) {
    const col = lit ? WHITE : WI[5];
    const mid = lit ? WI[5] : WI[4];
    cur = main;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px0 = -sa, py0 = ca;
      line(ex, ey, ex + ca * 12, ey + sa * 12, col, 2);
      // Two pairs of lacy crystalline branch barbs along each arm
      for (const [dist, bLen] of [[5.5, 3.6], [8.8, 3.2]]) {
        const bx = ex + ca * dist, by = ey + sa * dist;
        line(bx, by, bx + (ca * 0.6 + px0 * 0.8) * bLen, by + (sa * 0.6 + py0 * 0.8) * bLen, mid, 1);
        line(bx, by, bx + (ca * 0.6 - px0 * 0.8) * bLen, by + (sa * 0.6 - py0 * 0.8) * bLen, mid, 1);
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) main[(ey + dy) * N + (ex + dx)] = col;
    }
  }

  function art(t) {
    main.set(bezelBuf);
    const activeQ = Math.floor(((t + 2) % P) / 12);
    const pAng = pointerAngle(t);

    // 1. Four vibrant shaded seasonal quadrant sectors (inactive rich-dim, active radiant!)
    for (let y = cy - 50; y <= cy + 50; y++) {
      for (let x = cx - 50; x <= cx + 50; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d >= innerR) continue;
        // Ornate bronze cross divider bars separating seasons
        if (Math.abs(dx) <= 2 || Math.abs(dy) <= 2) {
          const isCen = Math.abs(dx) <= 1 && Math.abs(dy) <= 1;
          main[y * N + x] = isCen ? (dx === 0 || dy === 0 ? BZ[6] : BZ[4]) : OUT_D;
          continue;
        }
        const q = dx < 0 ? (dy < 0 ? 0 : 3) : (dy < 0 ? 1 : 2);
        const pal = SEASONS[q];
        const isLit = q === activeQ;
        const rn = d / innerR;
        if (isLit) {
          if (rn > 0.90) {
            main[y * N + x] = rn > 0.95 ? WHITE : pal[5];
          } else {
            const v = 0.88 - rn * 0.32 + (bayer(x, y) - 0.5) * 0.08;
            main[y * N + x] = pick(pal, v, x, y, 0.35);
          }
        } else {
          const v = 0.42 - rn * 0.24;
          main[y * N + x] = pick(pal, v, x, y, 0.38);
        }
      }
    }

    // 2. Crisp ornate seasonal emblems positioned neatly toward rim so needle frames them cleanly
    drawSakura(cx - 26, cy - 25, activeQ === 0);
    drawSun(cx + 26, cy - 25, activeQ === 1);
    drawMaple(cx + 26, cy + 25, activeQ === 2);
    drawSnowflake(cx - 26, cy + 25, activeQ === 3);

    // 3. Forged two-tone faceted golden compass needle + domed hub boss
    part(() => {
      const tipX = cx + Math.cos(pAng) * 29.0;
      const tipY = cy + Math.sin(pAng) * 29.0;
      const tailX = cx - Math.cos(pAng) * 14.0;
      const tailY = cy - Math.sin(pAng) * 14.0;
      const sideX = -Math.sin(pAng) * 6.4;
      const sideY = Math.cos(pAng) * 6.4;
      // Draw needle shadow half & lit half cleanly
      line(cx + sideX, cy + sideY, tipX, tipY, BZ[6], 4);
      line(cx - sideX, cy - sideY, tipX, tipY, BZ[3], 4);
      line(cx, cy, tipX, tipY, BZ[8], 2);
      line(cx, cy, tailX, tailY, BZ[4], 3);
      // Central jeweled sculpted brass hub boss
      for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 11.4) {
          const z = Math.sqrt(Math.max(0, 1 - (d / 11.4) ** 2));
          let l = 0.24 + 0.76 * Math.max(0, -0.45 * (dx / 11.4) - 0.55 * (dy / 11.4) + 0.65 * z);
          if (d < 4.5 && dx < 1 && dy < 1) l = 0.99;
          px(cx + dx, cy + dy, pick(BZ, l, cx + dx, cy + dy, 0.3));
        }
      }
    }, OUT_D, 2);

    // 4. Active quadrant twinkling star spark
    const spPos = [[cx - 33, cy - 35], [cx + 33, cy - 35], [cx + 33, cy + 35], [cx - 33, cy + 35]][activeQ];
    const lt = (t + 2) % 12;
    if (lt < 7) {
      cur = main;
      star(spPos[0], spPos[1], lt < 3 ? 6 : 4, BZ[6], WHITE);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return weather_season_wheel_ui_hi;
}
]);
