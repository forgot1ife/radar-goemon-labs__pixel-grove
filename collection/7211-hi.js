window.pixelBatch("7211-hi",[
function(){
const throat_lozenge_blister_hi = (() => {
  // のどを潤すハーブトローチシート　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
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
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated foil, clear blister, herbal ink & amber honey lozenge palettes
  const FOIL = R("#323a4e", "#4b556e", "#69758f", "#8a96b0", "#abb7cf", "#cad4e6", "#e4ebf6", "#f7faff", "#ffffff");
  const FOIL_D = rgb("#262d3e"), FOIL_L = rgb("#64708a");
  const DOME = R("#5a708c", "#8aa4be", "#bed6e8", "#e6f4fc");
  const HONEY = R("#4d2208", "#74360c", "#9e4f12", "#c66d18", "#e49022", "#f6b634", "#ffd65c", "#ffeba0", "#fffbe0");
  const HONEY_D = rgb("#461e08"), HONEY_L = rgb("#a6631c");
  const HERB = R("#1b452e", "#2d6d46", "#4ca062", "#88d486");
  const WHT = rgb("#fffdf0");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(8, Math.floor(lo)); hi = Math.min(N - 9, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i]));
        const x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rr = Math.max(rx, ry) + 1;
    const x0 = Math.max(8, Math.floor(cx - rr)), x1 = Math.min(N - 9, Math.ceil(cx + rr));
    const y0 = Math.max(8, Math.floor(cy - rr)), y1 = Math.min(N - 9, Math.ceil(cy + rr));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      px(mx, my, typeof fn === "function" ? fn(mx, my, t) : fn);
      if (r >= 1.2) { px(mx, my + 1, typeof fn === "function" ? fn(mx, my + 1, t) : fn); }
    }
  }
  function part(dst, draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          dst[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Build crisp centered static geometry coordinates (shifted gently at render time!)
  const tl = [40, 22], tr = [143, 39], br = [125, 138], bl = [22, 121];
  const baseBuf = new Uint32Array(N * N);
  const foilMask = new Uint8Array(N * N);

  // Perspective mapping helper for clean embossed borders & perforation line
  function sheetXY(u, v) {
    const tx = tl[0] + (tr[0] - tl[0]) * u;
    const ty = tl[1] + (tr[1] - tl[1]) * u;
    const bx = bl[0] + (br[0] - bl[0]) * u;
    const by = bl[1] + (br[1] - bl[1]) * u;
    return [tx + (bx - tx) * v, ty + (by - ty) * v];
  }

  // Inverse bilinear approximation for UV on quadrilateral
  function drawSheetStatic() {
    // 1. Thick extruded edge rim of blister foil sheet
    part(baseBuf, () => {
      poly([[bl[0], bl[1] + 5], [br[0], br[1] + 5], [tr[0] + 2, tr[1] + 5], [tl[0], tl[1] + 5]], FOIL[0]);
    }, FOIL_D, FOIL_L);

    // 2. Rolled aluminum backing foil with diamond-knurled heat-seal margin & central perforation
    part(baseBuf, () => {
      poly([tl, tr, br, bl], (x, y) => {
        foilMask[y * N + x] = 1;
        // Approximate sheet coordinates
        const vEst = clamp((y - (tl[1] + (x - tl[0]) * 0.165)) / 99, 0, 1);
        const uEst = clamp((x - (tl[0] - vEst * 18)) / 103, 0, 1);
        const brush = (hash2(x, Math.round(y * 0.25)) - 0.5) * 0.045;
        let lum = 0.72 - uEst * 0.24 - vEst * 0.22 + brush;
        // Heat-sealed embossed crosshatch pattern along outer border
        const onMargin = uEst < 0.09 || uEst > 0.91 || vEst < 0.09 || vEst > 0.91;
        if (onMargin) {
          lum -= (((x + y) % 5 === 0) || ((x - y + 400) % 5 === 0)) ? 0.18 : -0.04;
        }
        return pick(FOIL, lum, x, y, 0.42);
      });
      // Bright bevel highlight on cut top-left edges
      seg(tl[0], tl[1], tr[0], tr[1], 1.3, FOIL[8]);
      seg(tl[0], tl[1], bl[0], bl[1], 1.3, FOIL[7]);
      // Crisp dashed central tear perforation line
      for (let i = 1; i < 24; i += 2) {
        const [x0, y0] = sheetXY(i / 24, 0.37);
        const [x1, y1] = sheetXY((i + 0.9) / 24, 0.37);
        seg(x0, y0, x1, y1, 1.0, FOIL[0]);
      }
      for (let i = 1; i < 24; i += 2) {
        const [x0, y0] = sheetXY(i / 24, 0.65);
        const [x1, y1] = sheetXY((i + 0.9) / 24, 0.65);
        seg(x0, y0, x1, y1, 1.0, FOIL[0]);
      }
      // Subtle printed herb leaf icon on bottom-right corner margin
      const [hx, hy] = sheetXY(0.84, 0.92);
      oval(hx, hy, 4.4, 2.2, (x, y, u, v) => pick(HERB, 0.68 - v * 0.35 - u * 0.18, x, y, 0.3), -0.45);
      oval(hx + 4, hy + 1, 3.6, 1.8, (x, y, u, v) => pick(HERB, 0.56 - v * 0.35, x, y, 0.3), 0.35);
      seg(hx - 4, hy + 2, hx + 2, hy - 1, 0.6, HERB[0]);
      // Subtle printed green brand stripe at top edge
      for (let i = 0; i < 12; i++) {
        const [px0, py0] = sheetXY(0.14 + i * 0.025, 0.055);
        baseBuf[Math.round(py0) * N + Math.round(px0)] = HERB[1];
        baseBuf[(Math.round(py0) + 1) * N + Math.round(px0)] = HERB[2];
      }
    }, FOIL_D, FOIL_L);
  }
  drawSheetStatic();

  // Precompute the 6 blister pocket positions in sheet coordinates
  const centers = [];
  const rows = [0.22, 0.51, 0.80];
  const cols = [0.30, 0.70];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      const [cx, cy] = sheetXY(cols[c], rows[r]);
      centers.push([cx, cy, r * 2 + c]);
    }
  }

  // Draw the static cast shadows & plastic flanges for all 6 domes directly into baseBuf
  for (const [cx, cy] of centers) {
    part(baseBuf, () => {
      // Soft contact shadow cast downward-right onto aluminum foil
      oval(cx + 2, cy + 3.5, 16.5, 13.0, FOIL[1]);
      // Raised molded clear blister plastic flange ring
      oval(cx, cy + 1.5, 16.6, 13.2, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.78) return DOME[0];
        return pick(DOME, v < -0.15 ? 0.88 : v > 0.45 ? 0.14 : 0.48 - u * 0.25, x, y, 0.35);
      });
    }, FOIL_D, DOME[2]);
  }

  function sparkle(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) >= r - 1 ? HONEY[6] : WHT;
      if (x + k >= 8 && x + k <= N - 9) main[y * N + (x + k)] = c;
      if (y + k >= 8 && y + k <= N - 9) main[(y + k) * N + x] = c;
    }
  }

  function render(f) {
    main.fill(0);
    const ph = f / PERIOD * Math.PI * 2;
    const swayY = Math.round(Math.sin(ph) * 3.4);
    const swayX = Math.round(Math.sin(ph * 2) * 1.2);
    const foilSheen = (f / PERIOD) * 190 - 28;

    // 1. Copy static sheet + animated traveling foil sheen band
    for (let y = 8; y < N - 8; y++) {
      const sy = y - swayY;
      if (sy < 0 || sy >= N) continue;
      for (let x = 8; x < N - 8; x++) {
        const sx = x - swayX;
        if (sx < 0 || sx >= N) continue;
        const si = sy * N + sx;
        const col = baseBuf[si];
        if (!col) continue;
        if (foilMask[si]) {
          const band = Math.abs((sx - 22) + (sy - 22) * 0.65 - foilSheen);
          if (band < 7) {
            main[y * N + x] = FOIL[band < 3 ? 8 : 7];
            continue;
          }
          if (band < 15 && col !== FOIL[0]) {
            main[y * N + x] = FOIL[6];
            continue;
          }
        }
        main[y * N + x] = col;
      }
    }

    // 2. Render 6 golden honey-herb throat lozenges with clear curved dome reflections
    for (const [bx, by, idx] of centers) {
      const cx = bx + swayX, cy = by + swayY;
      const isHero = (idx === 2);
      const glintShift = isHero ? ((f % 32) / 32 * 28 - 14) : 0;
      part(main, () => {
        oval(cx, cy, 13.4, 10.6, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const key = Math.max(0, -0.44 * u - 0.56 * v + 0.70 * z);
          // Subtle suspended herbal speck flecks inside translucent amber drop
          const fleck = sNoise(x * 0.55 + idx * 7, y * 0.55) > 0.84 && z > 0.35 ? -0.18 : 0;
          // Rich honey caustic glow at bottom right edge
          const caustic = (u > 0.15 && v > 0.15 && z < 0.58) ? 0.20 : 0;
          let lum = 0.14 + 0.82 * key + fleck + caustic;
          if (isHero) {
            const gd = Math.abs((x - cx) + (y - cy) * 0.55 - glintShift);
            if (gd < 2.2) return HONEY[8];
            if (gd < 4.5) lum += 0.28;
          }
          return pick(HONEY, lum, x, y, 0.45);
        });
        // Crisp glossy plastic-over-candy curved highlight streak
        oval(cx - 4.8, cy - 4.2, 4.2, 2.0, (x, y, u, v) => Math.hypot(u, v) < 0.55 ? WHT : DOME[3], -0.42);
        px(cx - 7.8, cy - 1.2, DOME[3]);
      }, HONEY_D, HONEY_L);
    }

    // 3. Warm sparkle stars on the hero lozenge and secondary top-right drop
    const hero = centers[2];
    const t1 = (f + 4) % PERIOD;
    if (t1 < 10) sparkle(hero[0] + swayX - 3, hero[1] + swayY - 4, [0, 2, 4, 6, 5, 3, 2, 1, 0, 0][t1]);
    const alt = centers[1];
    const t2 = (f + 28) % PERIOD;
    if (t2 < 8) sparkle(alt[0] + swayX - 3, alt[1] + swayY - 4, [0, 2, 3, 4, 2, 1, 0, 0][t2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return throat_lozenge_blister_hi;
},
function(){
const brass_page_anchor_hi = (() => {
  // 開いた頁を押さえる錨型文鎮　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated heavy antique solid brass palette (10 tones)
  const BRASS = R("#2d1a07", "#482a0c", "#673f12", "#875718", "#a87120", "#c78e2c", "#e2ad3e", "#f4ca5c", "#ffe28a", "#fff7cc");
  const BRASS_D = rgb("#281606"), BRASS_L = rgb("#885a1c");
  const WHT = rgb("#fffdf0");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(8, Math.floor(lo)); hi = Math.min(N - 9, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i]));
        const x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const rr = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function part(dst, draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          dst[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-render the richly beveled solid-brass anchor paperweight once at init time
  const baseBuf = new Uint32Array(N * N);
  const cx = 82, pivotY = 132;

  function brassTex(x, y, base) {
    // Subtle satin cast brass patina & micro-grain
    const patina = (hash2(x, y) - 0.5) * 0.055;
    return clamp(base + patina, 0, 1);
  }

  part(baseBuf, () => {
    // 1. Top circular mooring ring with twisted-rope notch highlights
    for (let a = 0; a < 96; a++) {
      const ang = a / 96 * Math.PI * 2;
      const rx = cx + Math.cos(ang) * 14.0;
      const ry = 31.0 + Math.sin(ang) * 13.5;
      const twist = Math.sin(ang * 16) * 0.07;
      oval(rx, ry, 4.4, 4.4, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.52 - Math.sin(ang) * 0.24 - Math.cos(ang) * 0.18 + (z - 0.5) * 0.34 + twist;
        return pick(BRASS, brassTex(x, y, l), x, y, 0.42);
      });
    }

    // 2. Heavy tapered faceted central shank with crisp central ridge (shinogi)
    for (let y = 41; y <= 134; y++) {
      const hw = y < 52 ? 10.2 : y > 112 ? 11.4 + (y - 112) * 0.52 : 9.0;
      const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / hw;
        const facet = u < 0 ? 0.74 - Math.abs(u) * 0.24 : 0.44 - u * 0.34;
        // Sharp bright highlight right along the beveled center spine
        const spine = Math.abs(u) < 0.08 ? 0.20 : 0;
        const brush = Math.sin(y * 0.65) * 0.015;
        px(x, y, pick(BRASS, brassTex(x, y, facet + spine + brush), x, y, 0.42));
      }
    }
    // Raised ornamental collar ring beneath mooring shackle
    oval(cx, 46, 12.6, 5.2, (x, y, u, v) => pick(BRASS, brassTex(x, y, 0.70 - u * 0.34 - v * 0.28), x, y, 0.4));
    // Secondary small bevel ring above crossbar stock
    oval(cx, 74, 11.4, 4.4, (x, y, u, v) => pick(BRASS, brassTex(x, y, 0.62 - u * 0.32 - v * 0.28), x, y, 0.4));

    // 3. Horizontal crossbar stock with heavy turned brass ball finials
    for (let x = 42; x <= 122; x++) {
      for (let y = 55; y <= 67; y++) {
        const v = (y - 61) / 6;
        const u = (x - cx) / 40;
        const band = Math.abs(x - cx) === 28 ? 0.14 : Math.abs(x - cx) === 27 ? -0.14 : 0;
        px(x, y, pick(BRASS, brassTex(x, y, 0.62 - v * 0.36 - u * 0.14 + band), x, y, 0.42));
      }
    }
    for (const sx of [40, 124]) {
      oval(sx, 61, 8.8, 8.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const key = Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
        return pick(BRASS, brassTex(x, y, 0.14 + 0.84 * key), x, y, 0.4);
      });
    }

    // 4. Sweeping heavy curved anchor arms (symmetric parabolic arc)
    for (let s = -160; s <= 160; s++) {
      const t = s / 160;
      const ax = cx + t * 50.0;
      const ay = 131.0 - Math.pow(Math.abs(t), 1.95) * 41.0;
      const rad = 10.6 - Math.abs(t) * 2.4;
      oval(ax, ay, rad, rad, (x, y, u, v) => {
        const ridge = Math.abs(v) < 0.24 ? 0.22 : Math.abs(v) < 0.4 ? 0.08 : 0;
        const lum = 0.54 - v * 0.36 - t * 0.16 + ridge;
        return pick(BRASS, brassTex(x, y, lum), x, y, 0.42);
      });
    }

    // 5. Sharp faceted arrow-head flukes on left and right arm tips
    for (const side of [-1, 1]) {
      const tip = [cx + side * 59, 71];
      const out = [cx + side * 62.5, 100];
      const mid = [cx + side * 48, 92];
      const inn = [cx + side * 35, 87];
      poly([tip, out, mid, inn], (x, y) => {
        const t = (y - 71) / 29;
        const bevel = ((x - mid[0]) * side > 0) ? 0.14 : -0.14;
        const lum = (side < 0 ? 0.68 : 0.42) - t * 0.30 + bevel;
        return pick(BRASS, brassTex(x, y, lum), x, y, 0.4);
      });
      // Razor-bright beveled center ridge highlight on each fluke
      const rx0 = tip[0], ry0 = tip[1] + 2;
      const rx1 = mid[0], ry1 = mid[1];
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        baseBuf[Math.round(ry0 + (ry1 - ry0) * u) * N + Math.round(rx0 + (rx1 - rx0) * u)] = BRASS[8];
      }
    }

    // 6. Heavy rounded bottom crown knob (paper-pressing base)
    oval(cx, 138, 11.4, 7.6, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(BRASS, brassTex(x, y, 0.18 + 0.72 * Math.max(0, -0.35 * u - 0.50 * v + 0.72 * z)), x, y, 0.4);
    });
    // Engraved maker crest dot on center crown
    oval(cx, 129, 3.2, 3.2, (x, y, u, v) => Math.hypot(u, v) < 0.45 ? BRASS[8] : BRASS[2]);
  }, BRASS_D, BRASS_L);

  function sparkle(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) >= r - 1 ? BRASS[7] : WHT;
      if (x + k >= 8 && x + k <= N - 9) main[y * N + (x + k)] = c;
      if (y + k >= 8 && y + k <= N - 9) main[(y + k) * N + x] = c;
    }
  }

  function render(f) {
    main.fill(0);
    const ph = f / PERIOD * Math.PI * 2;
    const sway = Math.sin(ph) * 0.042;
    const cs = Math.cos(sway), sn = Math.sin(sway);
    const sheenT = (f / PERIOD) * 76 - 12;

    // Fast clean inverse-rotation sampling from cached solid brass anchor + live dual-arm sheen sweep
    for (let y = 8; y < N - 8; y++) {
      const dy = y - pivotY;
      for (let x = 8; x < N - 8; x++) {
        const dx = x - cx;
        const sx = Math.round(cx + dx * cs + dy * sn);
        const sy = Math.round(pivotY - dx * sn + dy * cs);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        let col = baseBuf[sy * N + sx];
        if (!col) continue;
        if (col !== BRASS_D && col !== BRASS_L) {
          // Smooth metallic sheen gliding outward along both sweeping arms
          const d = Math.abs(Math.abs(sx - cx) - sheenT);
          if (d < 3.0) col = BRASS[9];
          else if (d < 7.0) col = BRASS[8];
        }
        main[y * N + x] = col;
      }
    }

    // Refined glints flashing along left and right arm tips
    function rotPt(px0, py0) {
      const dx = px0 - cx, dy = py0 - pivotY;
      return [cx + dx * cs - dy * sn, pivotY + dx * sn + dy * cs];
    }
    const t1 = (f + 8) % PERIOD;
    if (t1 < 10) {
      const [sx, sy] = rotPt(26, 79);
      sparkle(sx, sy, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][t1]);
    }
    const t2 = (f + 30) % PERIOD;
    if (t2 < 8) {
      const [sx, sy] = rotPt(136, 79);
      sparkle(sx, sy, [0, 2, 3, 4, 2, 1, 0, 0][t2]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_page_anchor_hi;
},
function(){
const cloisonne_floral_egg_hi = (() => {
  // 七宝焼きの花模様エッグ飾り　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.44) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated rich fired-enamel cloisonne palettes
  const LAPIS = R("#080c24", "#0f1844", "#172768", "#223b8e", "#2f54b4", "#4473d6", "#689bea", "#9ec4f8", "#d8ecff");
  const LAPIS_D = rgb("#090b22"), LAPIS_L = rgb("#324c8a");
  const GOLD = R("#38200a", "#5c3610", "#845218", "#ae7320", "#d4982c", "#efbe44", "#ffdc6e", "#fff0a8", "#fffbe4");
  const GOLD_D = rgb("#341c09"), GOLD_L = rgb("#9d6f24");
  const RED = R("#4c0d1c", "#78162a", "#a62436", "#d23844", "#f05e60", "#ff9a92", "#ffd2ca");
  const WHT_P = R("#9490ac", "#bab6cc", "#dad8e8", "#f2f1fa", "#ffffff");
  const JADE = R("#0e3222", "#185034", "#287648", "#44a262", "#78cf84", "#bceca8");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rr = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      if (r <= 0.6) {
        const c = typeof fn === "function" ? fn(Math.round(mx), Math.round(my), t, 0) : fn;
        px(mx, my, c);
      } else {
        const ir = Math.ceil(r);
        for (let k = -ir; k <= ir; k++) {
          const u = k / r;
          if (Math.abs(u) > 1.05) continue;
          const xx = mx + nx * k, yy = my + ny * k;
          const c = typeof fn === "function" ? fn(xx, yy, t, u) : fn;
          if (c) px(xx, yy, c);
        }
      }
    }
  }
  function part(dst, draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          dst[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static master egg & tripod stand + mask buf for shimmering gold cloisonne wirework
  const baseBuf = new Uint32Array(N * N);
  const wireMask = new Uint8Array(N * N);
  const enamelMask = new Uint8Array(N * N);
  const cx = 82;

  function wirePx(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9) return;
    baseBuf[y * N + x] = GOLD[6];
    wireMask[y * N + x] = 1;
  }

  // Tiny ornate 5-petal cloisonne enamel blossom framed in fine gold wire
  function drawCloisonneFlower(fx, fy, scale, isRed) {
    const ramp = isRed ? RED : WHT_P;
    for (let p = 0; p < 5; p++) {
      const a = -Math.PI * 0.5 + p * (Math.PI * 2 / 5);
      const px0 = fx + Math.cos(a) * 6.2 * scale;
      const py0 = fy + Math.sin(a) * 5.8 * scale;
      // Thin gold wire halo enclosing each enamel petal
      oval(px0, py0, 4.3 * scale, 3.6 * scale, (x, y) => {
        wireMask[y * N + x] = 1;
        return GOLD[5];
      }, a);
      oval(px0, py0, 3.2 * scale, 2.5 * scale, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        return pick(ramp, 0.86 - d * 0.42 - v * 0.22 - u * 0.14, x, y, 0.35);
      }, a);
    }
    oval(fx, fy, 2.5 * scale, 2.5 * scale, (x, y) => {
      wireMask[y * N + x] = 1;
      return GOLD[7];
    });
  }

  function drawJadeLeaf(lx, ly, ang, len) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    oval(lx + ca * len * 0.5, ly + sa * len * 0.5, len * 0.62, len * 0.30, (x, y) => {
      wireMask[y * N + x] = 1;
      return GOLD[4];
    }, ang);
    oval(lx + ca * len * 0.5, ly + sa * len * 0.5, len * 0.48, len * 0.20, (x, y, u, v) => {
      return pick(JADE, 0.72 - Math.abs(v) * 0.35 - u * 0.15, x, y, 0.35);
    }, ang);
  }

  // 1. Sculpted antique brass tripod cabriole stand
  part(baseBuf, () => {
    // Center rear leg
    seg(cx, 118, cx, 141, 3.2, (x, y, t, u) => pick(GOLD, 0.48 - u * 0.26, Math.round(x), Math.round(y), 0.35));
    oval(cx, 142, 6.8, 4.2, (x, y, u, v) => pick(GOLD, 0.44 - v * 0.3 - u * 0.18, x, y, 0.35));
    // Left gracefully curved cabriole leg + paw foot
    seg(cx - 14, 114, cx - 29, 130, 3.6, (x, y, t, u) => pick(GOLD, 0.68 - u * 0.30, Math.round(x), Math.round(y), 0.35));
    seg(cx - 29, 130, cx - 37, 142, 3.4, (x, y, t, u) => pick(GOLD, 0.60 - u * 0.28, Math.round(x), Math.round(y), 0.35));
    oval(cx - 37, 143, 6.6, 4.6, (x, y, u, v) => pick(GOLD, 0.68 - v * 0.36 - u * 0.22, x, y, 0.35));
    // Right curved cabriole leg + paw foot
    seg(cx + 14, 114, cx + 29, 130, 3.6, (x, y, t, u) => pick(GOLD, 0.48 - u * 0.28, Math.round(x), Math.round(y), 0.35));
    seg(cx + 29, 130, cx + 37, 142, 3.4, (x, y, t, u) => pick(GOLD, 0.40 - u * 0.26, Math.round(x), Math.round(y), 0.35));
    oval(cx + 37, 143, 6.6, 4.6, (x, y, u, v) => pick(GOLD, 0.50 - v * 0.34 - u * 0.20, x, y, 0.35));
    // Ornate beaded brass cradle ring cradling egg base
    oval(cx, 113, 25.5, 8.8, (x, y, u, v) => {
      const bead = Math.sin(Math.atan2(v, u) * 18) * 0.08;
      return pick(GOLD, 0.72 - u * 0.34 - v * 0.24 + bead, x, y, 0.38);
    });
    oval(cx, 114, 19.6, 5.2, GOLD[0]);
  }, GOLD_D, GOLD_L);

  // 2. Deep lapis-lazuli glazed egg body
  part(baseBuf, () => {
    const cy = 69;
    for (let y = 26; y <= 113; y++) {
      const v = (y - cy) / 43.5;
      const taper = 1.0 + v * 0.24 - v * v * 0.06;
      const hw = 35.6 * taper * Math.sqrt(Math.max(0, 1 - v * v));
      const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / (hw || 1);
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v * 0.82));
        const key = Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z);
        const enamelGrain = (hash2(x, y) - 0.5) * 0.04;
        baseBuf[y * N + x] = pick(LAPIS, 0.12 + 0.80 * key + enamelGrain, x, y, 0.45);
        enamelMask[y * N + x] = 1;
        cur[y * N + x] = baseBuf[y * N + x];
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
    // Delicate top brass finial dome & pearl crown cap
    oval(cx, 23, 7.2, 6.2, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(GOLD, 0.18 + 0.80 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z), x, y, 0.35);
    });
    oval(cx - 2, 21, 1.8, 1.4, WHT);
  }, LAPIS_D, LAPIS_L);

  // 3. Fine filigree gold cloisonne wire bands, scalloped garlands & meridian arches
  for (let x = 46; x <= 118; x++) {
    const u = (x - cx) / 36;
    if (Math.abs(u) > 0.96) continue;
    const curve = (1 - u * u) * 3.5;
    wirePx(x, 73 - curve);
    wirePx(x, 72 - curve);
    const wave = Math.sin(u * Math.PI * 4) * 3.2;
    wirePx(x, 79 - curve + wave);
    wirePx(x, 42 - curve * 0.4);
    if ((x - cx) % 6 === 0) {
      oval(x, 76 - curve, 1.3, 1.3, (ox, oy) => { wireMask[oy * N + ox] = 1; return GOLD[7]; });
    }
  }
  // Meridian scrolling golden arches framing floral panels
  for (let i = 0; i <= 72; i++) {
    const t = i / 72;
    const yy = 34 + t * 72;
    const xxL = cx - Math.sin(t * Math.PI) * 23.5;
    const xxR = cx + Math.sin(t * Math.PI) * 23.5;
    wirePx(xxL, yy); wirePx(xxR, yy);
  }
  // Crown gold beaded collar ring near top
  for (let x = 62; x <= 102; x += 5) {
    oval(x, 38, 1.4, 1.4, (ox, oy) => { wireMask[oy * N + ox] = 1; return GOLD[6]; });
  }

  // 4. Delicate jade enamel leaves & red/white cloisonne blossoms
  drawJadeLeaf(57, 56, -0.5, 9);
  drawJadeLeaf(103, 56, 0.5, 9);
  drawJadeLeaf(68, 88, 2.4, 9);
  drawJadeLeaf(96, 88, 0.7, 9);
  drawJadeLeaf(82, 62, -1.6, 8);
  drawJadeLeaf(55, 94, 2.2, 8);
  drawJadeLeaf(108, 94, 0.9, 8);

  drawCloisonneFlower(cx, 53, 1.05, true);
  drawCloisonneFlower(61, 91, 1.00, true);
  drawCloisonneFlower(103, 91, 1.00, true);
  drawCloisonneFlower(60, 62, 0.88, false);
  drawCloisonneFlower(104, 62, 0.88, false);
  drawCloisonneFlower(cx, 96, 0.94, false);

  // Curved glossy fired-enamel reflection arc on left shoulder
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const rx = 62 - Math.sin(t * 2.1) * 7.5;
    const ry = 40 + t * 24;
    if (enamelMask[Math.round(ry) * N + Math.round(rx)] && !wireMask[Math.round(ry) * N + Math.round(rx)]) {
      baseBuf[Math.round(ry) * N + Math.round(rx)] = LAPIS[8];
      baseBuf[Math.round(ry) * N + Math.round(rx) + 1] = LAPIS[7];
    }
  }
  oval(64, 38, 2.4, 1.8, WHT);

  function sparkle(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) >= r - 1 ? GOLD[7] : WHT;
      if (x + k >= 8 && x + k <= N - 9) main[y * N + (x + k)] = c;
      if (y + k >= 8 && y + k <= N - 9) main[(y + k) * N + x] = c;
    }
  }

  function render(f) {
    main.set(baseBuf);
    const ph = f / PERIOD * Math.PI * 2;
    const glintPos = 32 + (f / PERIOD) * 102;

    // Traveling diagonal sheen lighting up gold cloisonne wires & enamel glaze smoothly
    for (let y = 26; y <= 114; y++) {
      for (let x = 44; x <= 120; x++) {
        const i = y * N + x;
        const d = Math.abs((x - 42) + (y - 26) * 0.45 - glintPos);
        if (wireMask[i]) {
          if (d < 4.5) main[i] = GOLD[8];
          else if (d < 9.5) main[i] = GOLD[7];
        } else if (enamelMask[i] && d < 3.2) {
          const curCol = main[i];
          if (curCol === LAPIS[2] || curCol === LAPIS[3]) main[i] = LAPIS[5];
          else if (curCol === LAPIS[4] || curCol === LAPIS[5]) main[i] = LAPIS[7];
        }
      }
    }

    // Subtle twinkling stars over the ornate cloisonne filigree & finial
    const t1 = (f + 4) % PERIOD;
    if (t1 < 10) sparkle(63, 53, [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][t1]);
    const t2 = (f + 20) % PERIOD;
    if (t2 < 8) sparkle(100, 86, [0, 2, 3, 4, 2, 1, 0, 0][t2]);
    const t3 = (f + 36) % PERIOD;
    if (t3 < 8) sparkle(cx, 22, [0, 1, 3, 4, 2, 1, 0, 0][t3]);
    if (Math.sin(ph) > 0.35) main[141 * N + (cx - 37)] = GOLD[8];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloisonne_floral_egg_hi;
},
function(){
const waxed_canvas_field_coat_hi = (() => {
  // 太畝襟の深緑フィールドコート　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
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
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated waxed olive canvas, wide-wale corduroy & antique brass snap palettes
  const OLIVE = R("#111b13", "#1b291d", "#263a27", "#334d30", "#42613a", "#557845", "#6c9154", "#86ab68", "#a4c682");
  const OLIVE_D = rgb("#0e1710"), OLIVE_L = rgb("#3b5537");
  const CORD = R("#22120c", "#371f14", "#4f2e1d", "#6a4028", "#885636", "#a87148", "#c88f60", "#e2ae7d");
  const CORD_D = rgb("#1e0f0a"), CORD_L = rgb("#7e4f32");
  const BRASS = R("#4e3310", "#82581d", "#b8842d", "#e3b546", "#fae07e", "#fffbe4");
  const STITCH = rgb("#2d422c");

  // Precomputed waxed-canvas twill weave & subtle patina noise
  const waxBuf = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const twill = ((x + y) & 3) === 0 ? 0.032 : ((x + y) & 3) === 2 ? -0.024 : 0;
      const patina = (sNoise(x * 0.08, y * 0.08) - 0.5) * 0.14;
      const grain = (hash2(x, y) - 0.5) * 0.04;
      waxBuf[y * N + x] = twill + patina + grain;
    }
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) {
        const c = typeof fn === "function" ? fn(xx, yy, xx - x0, yy - y0) : fn;
        if (c) px(xx, yy, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    lo = Math.max(8, Math.floor(lo)); hi = Math.min(N - 9, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(8, Math.ceil(xs[i]));
        const x1 = Math.min(N - 9, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const rr = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      px(mx, my, typeof fn === "function" ? fn(mx, my, t) : fn);
      if (r >= 1.2) px(mx + 1, my, typeof fn === "function" ? fn(mx + 1, my, t) : fn);
    }
  }
  function part(draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          main[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Bellows pocket with flap, center pleat, perimeter stitching & brass snap stud
  function drawPocket(x, y, w, h, sway, isGlow) {
    const px0 = Math.round(x + sway);
    // Subtle drop shadow cast beneath pocket flap & bottom
    rect(px0 + 1, y + h, w, 2, OLIVE[0]);
    rect(px0, y + 8, w, h - 8, (xx, yy, i, j) => {
      if (i === 0 || i === w - 1 || j === h - 9) return OLIVE[0];
      if (i === 1 || i === w - 2 || j === h - 10) return STITCH;
      const pleat = Math.abs(i - Math.floor(w * 0.5)) <= 1 ? -0.14 : 0;
      const l = 0.54 - (j / h) * 0.24 - (i / w) * 0.14 + pleat + waxBuf[yy * N + xx];
      return pick(OLIVE, l, xx, yy, 0.48);
    });
    // Flap lid shadowing top of pocket
    rect(px0 - 2, y, w + 4, 9, (xx, yy, i, j) => {
      if (j === 8) return OLIVE[0];
      if (j === 7 && (i % 3 !== 0)) return STITCH;
      const l = (j <= 1 ? 0.72 : j <= 5 ? 0.56 : 0.34) - (i / (w + 4)) * 0.12 + waxBuf[yy * N + xx] * 0.6;
      return pick(OLIVE, l, xx, yy, 0.4);
    });
    // Antique brass snap stud button
    const bx = px0 + Math.floor(w * 0.5), by = y + 4.5;
    oval(bx, by, 2.3, 2.3, (xx, yy, u, v) =>
      pick(BRASS, (isGlow ? 0.85 : 0.52) - u * 0.25 - v * 0.28, xx, yy, 0.3));
    if (isGlow) px(bx - 1, by - 1, BRASS[5]);
  }

  function sparkle(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) >= r - 1 ? BRASS[4] : BRASS[5];
      if (x + k >= 8 && x + k <= N - 9) main[y * N + (x + k)] = c;
      if (y + k >= 8 && y + k <= N - 9) main[(y + k) * N + x] = c;
    }
  }

  function render(f) {
    const ph = f / PERIOD * Math.PI * 2;
    const hemSway = Math.sin(ph) * 4.2;
    const cuffSway = Math.sin(ph - 0.6) * 3.4;
    const gleamRow = Math.floor(((f % 36) / 36) * 6);
    const cx = 82;

    // 1. Left & right waxed raglan sleeves with corduroy-lined turn-back cuffs
    part(() => {
      poly([
        [cx - 34, 41],
        [cx - 58 + cuffSway * 0.6, 87],
        [cx - 60 + cuffSway, 114],
        [cx - 36 + cuffSway * 0.7, 114],
        [cx - 31, 70]
      ], (x, y) => {
        const fold = Math.sin((y - 72) * 0.28) * 0.08 + (y >= 76 && y <= 82 ? 0.14 : 0);
        const l = 0.64 - (y - 41) / 82 * 0.28 - (x - (cx - 60)) / 42 * 0.16 + fold + waxBuf[y * N + x];
        return pick(OLIVE, l, x, y, 0.5);
      });
      // Corduroy turned-back cuff trim (vertical wales!)
      rect(cx - 60 + cuffSway, 106, 24, 8, (x, y, i, j) => {
        const wale = (Math.floor(i / 2) & 1) === 0 ? 0.16 : -0.14;
        return pick(CORD, 0.54 - j * 0.04 + wale, x, y, 0.35);
      });

      poly([
        [cx + 34, 41],
        [cx + 58 + cuffSway * 0.6, 87],
        [cx + 60 + cuffSway, 114],
        [cx + 36 + cuffSway * 0.7, 114],
        [cx + 31, 70]
      ], (x, y) => {
        const fold = Math.sin((y - 74) * 0.26) * 0.08 + (y >= 76 && y <= 82 ? 0.10 : 0);
        const l = 0.46 - (y - 41) / 82 * 0.30 - (x - (cx + 34)) / 42 * 0.14 + fold + waxBuf[y * N + x];
        return pick(OLIVE, l, x, y, 0.5);
      });
      rect(cx + 36 + cuffSway, 106, 24, 8, (x, y, i, j) => {
        const wale = (Math.floor(i / 2) & 1) === 0 ? 0.14 : -0.16;
        return pick(CORD, 0.42 - j * 0.04 + wale, x, y, 0.35);
      });
    }, OLIVE_D, OLIVE_L);

    // 2. Main waxed canvas body panel, raglan shoulder seams & 4 bellows cargo pockets
    part(() => {
      poly([
        [cx - 36, 39],
        [cx + 36, 39],
        [cx + 44 + hemSway, 139],
        [cx + 5 + hemSway * 0.6, 141],
        [cx - 5 + hemSway * 0.6, 141],
        [cx - 44 + hemSway, 139]
      ], (x, y) => {
        const t = (y - 39) / 102;
        const u = (x - cx) / 44;
        // Characteristic oiled-cotton glossy highlight ripples shifting gently
        const sheen = Math.sin(ph + t * 2.5 - u * 1.1) * 0.075;
        const lum = 0.60 - t * 0.30 - u * 0.18 + sheen + waxBuf[y * N + x];
        return pick(OLIVE, lum, x, y, 0.52);
      });
      // Lower double-needle hem stitching & fold shadow
      seg(cx - 42 + hemSway, 134, cx + 42 + hemSway, 134, 0.9, OLIVE[0]);
      for (let xx = -38; xx <= 38; xx += 4) {
        main[136 * N + Math.round(cx + xx + hemSway)] = STITCH;
      }
      // Raglan shoulder seams with faint lit highlights
      seg(cx - 34, 43, cx - 24, 64, 1.0, OLIVE[7]);
      seg(cx - 33, 44, cx - 23, 65, 0.6, OLIVE[1]);
      seg(cx + 34, 43, cx + 24, 64, 0.8, OLIVE[5]);

      // Four generous bellows cargo pockets (2 upper chest + 2 lower hip)
      const pHi = hemSway * 0.25;
      const pLo = hemSway * 0.65;
      drawPocket(cx - 32, 65, 22, 22, pHi, gleamRow === 1);
      drawPocket(cx + 10, 65, 22, 22, pHi, gleamRow === 2);
      drawPocket(cx - 36, 99, 26, 26, pLo, gleamRow === 3);
      drawPocket(cx + 10, 99, 26, 26, pLo, gleamRow === 4);

      // Central storm-flap placket with concealed zipper shadow & 5 brass snap studs
      for (let y = 48; y <= 140; y++) {
        const t = (y - 48) / 92;
        const sx = Math.round(cx + hemSway * t * 0.65);
        for (let dx = -5; dx <= 5; dx++) {
          main[y * N + (sx + dx)] = dx <= -4 ? OLIVE[6] : dx >= 4 ? OLIVE[0] : pick(OLIVE, 0.44 + waxBuf[y * N + sx + dx] * 0.6, sx + dx, y, 0.35);
        }
      }
      const btnYs = [58, 77, 96, 115, 130];
      for (let i = 0; i < btnYs.length; i++) {
        const by = btnYs[i];
        const t = (by - 48) / 92;
        const bx = cx + hemSway * t * 0.65;
        const lit = (i === gleamRow);
        oval(bx, by, 2.7, 2.7, (x, y, u, v) =>
          pick(BRASS, (lit ? 0.88 : 0.50) - u * 0.25 - v * 0.28, x, y, 0.3));
        if (lit) px(bx - 1, by - 1, BRASS[5]);
      }
    }, OLIVE_D, OLIVE_L);

    // 3. Plush wide-wale chocolate-brown corduroy collar & buttoned throat latch
    part(() => {
      // Dark inner collar lining & garment label tab
      poly([[cx - 20, 22], [cx + 20, 22], [cx + 17, 42], [cx - 17, 42]], OLIVE[0]);
      rect(cx - 5, 29, 10, 4, (x, y, i, j) => (j === 1 || j === 2) ? CORD[4] : CORD[1]);
      // Upturned rear collar band with vertical plush wales
      rect(cx - 22, 22, 45, 10, (x, y, i, j) => {
        const phase = (i % 4) / 4;
        const wale = phase < 0.5 ? 0.20 : -0.18;
        return pick(CORD, 0.46 - j * 0.02 + wale, x, y, 0.35);
      });
      // Left wide folded corduroy lapel wing
      poly([[cx - 22, 24], [cx - 34, 37], [cx - 17, 53], [cx - 2, 46], [cx - 10, 29]], (x, y) => {
        const phase = ((Math.round(x + (y - 24) * 0.16) + 200) % 4) / 4;
        const wale = phase < 0.5 ? 0.22 : -0.20;
        const nap = (hash2(x, y) - 0.5) * 0.06;
        return pick(CORD, 0.58 - (y - 24) / 36 * 0.20 + wale + nap, x, y, 0.4);
      });
      // Right wide folded corduroy lapel wing
      poly([[cx + 22, 24], [cx + 34, 37], [cx + 17, 53], [cx + 2, 46], [cx + 10, 29]], (x, y) => {
        const phase = ((Math.round(x - (y - 24) * 0.16) + 200) % 4) / 4;
        const wale = phase < 0.5 ? 0.20 : -0.22;
        const nap = (hash2(x, y) - 0.5) * 0.06;
        return pick(CORD, 0.46 - (y - 24) / 36 * 0.22 + wale + nap, x, y, 0.4);
      });
      // Brass chin-strap snap rivet
      oval(cx + 8, 43, 2.2, 2.2, (x, y, u, v) => pick(BRASS, 0.68 - u * 0.25 - v * 0.25, x, y, 0.3));
    }, CORD_D, CORD_L);

    // 4. Crisp traveling glint star popping onto a brass snap stud
    const tw = (f + 8) % PERIOD;
    if (tw < 8) {
      const sy = 77;
      const sx = cx + hemSway * ((sy - 48) / 92) * 0.65;
      sparkle(sx, sy, [0, 2, 3, 4, 2, 1, 0, 0][tw]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waxed_canvas_field_coat_hi;
},
function(){
const cobbler_stitching_awl_hi = (() => {
  // 太糸を巻いた靴職人の縫い千枚通し　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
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
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l + bayer(x, y) * (d / ramp.length);
    return ramp[clamp(Math.floor(v * ramp.length), 0, ramp.length - 1)];
  }

  // Dedicated lathe-turned walnut, antique brass, forged steel & waxed linen thread palettes
  const WOOD = R("#2d160b", "#482413", "#66351c", "#864926", "#a66033", "#c47a44", "#de995d", "#f0bb81", "#fce0aa");
  const WOOD_D = rgb("#281209"), WOOD_L = rgb("#7e4c2a");
  const BRASS = R("#3e240c", "#643e14", "#8e5c1e", "#ba802a", "#dda63c", "#f3cb5c", "#ffea92", "#fffbe4");
  const BRASS_D = rgb("#341e09"), BRASS_L = rgb("#9d6f24");
  const STEEL = R("#22293b", "#39445b", "#54637d", "#7486a1", "#98aac4", "#becdde", "#e2ebf5", "#ffffff");
  const STEEL_D = rgb("#1c2232"), STEEL_L = rgb("#5e6e88");
  const THREAD = R("#8e889b", "#b2adb9", "#d2cdd6", "#eae6df", "#f7f5f0", "#ffffff");
  const THREAD_D = rgb("#5e586a"), THREAD_L = rgb("#9a94a6");
  const WHT = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const rr = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      if (r <= 0.6) {
        const c = typeof fn === "function" ? fn(Math.round(mx), Math.round(my), t, 0) : fn;
        px(mx, my, c);
      } else {
        const ir = Math.ceil(r);
        for (let k = -ir; k <= ir; k++) {
          const u = k / r;
          if (Math.abs(u) > 1.05) continue;
          const xx = mx + nx * k, yy = my + ny * k;
          const c = typeof fn === "function" ? fn(xx, yy, t, u) : fn;
          if (c) px(xx, yy, c);
        }
      }
    }
  }
  function part(draw, edgeDark, edgeLight) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) {
          main[i] = (nD || nR) && !nU && !nL ? edgeLight : edgeDark;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-rendered static awl body (needle, turned walnut grip, knurled brass chuck, side bobbin flanges)
  // shifted rigidly by (round(dx), round(dy)) per frame for crisp <0.4ms rendering!
  const bodyBuf = new Uint32Array(N * N);
  const needleMask = new Uint8Array(N * N);
  const nBaseX = 71, nBaseY = 82;
  const nTipX = 24, nTipY = 129;
  const sx = 122, sy = 96;

  // 1. Forged diamond-section tapered steel awl needle with elongated eye
  {
    const saved = cur;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    for (let i = 0; i <= 76; i++) {
      const t = i / 76;
      const x = nBaseX + (nTipX - nBaseX) * t;
      const y = nBaseY + (nTipY - nBaseY) * t;
      const r = Math.max(1.1, 6.2 * (1 - t * 0.80));
      oval(x, y, r, r, (px0, py0, u, v) => {
        needleMask[py0 * N + px0] = 1;
        const bevel = Math.abs(u - v) < 0.25 ? 0.18 : 0;
        return pick(STEEL, 0.68 - u * 0.34 - v * 0.30 + bevel, px0, py0, 0.38);
      });
    }
    seg(nBaseX - 2, nBaseY - 2, nTipX + 4, nTipY - 4, 0.7, STEEL[7]);
    oval(nTipX + 12, nTipY - 12, 2.8, 1.5, STEEL_D);
    px(nTipX + 14, nTipY - 14, STEEL[1]);
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (temp[i]) { bodyBuf[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) bodyBuf[i] = (nD || nR) && !nU && !nL ? STEEL_L : STEEL_D;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = saved;
  }

  // 2. Lathe-turned pear-shaped walnut wood handle with smooth axial wood grain & brass chuck
  {
    const saved = cur;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const x = 74 + t * 44;
      const y = 79 - t * 44;
      const rad = 10.2 + Math.sin(Math.pow(t, 0.62) * Math.PI) * 12.6;
      oval(x, y, rad, rad, (px0, py0, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const key = Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z);
        // Natural lathe-turned wood grain curving along the axis of the handle
        const along = (px0 - 74) * 0.71 - (py0 - 79) * 0.71;
        const across = (px0 - 74) * 0.71 + (py0 - 79) * 0.71;
        const grain = Math.sin(across * 0.55 + sNoise(along * 0.08, across * 0.14) * 2.6) * 0.075;
        const pore = hash2(px0, py0) > 0.94 ? -0.09 : 0;
        return pick(WOOD, 0.16 + 0.76 * key + grain + pore, px0, py0, 0.45);
      });
    }
    oval(118, 35, 9.6, 9.6, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(BRASS, 0.18 + 0.78 * Math.max(0, -0.42 * u - 0.52 * v + 0.72 * z), x, y, 0.38);
    });
    oval(115, 32, 2.5, 1.8, BRASS[7]);
    for (let i = 0; i < 14; i++) {
      const x = 67 + i * 1.45;
      const y = 86 - i * 1.45;
      const knurl = i >= 3 && i <= 9 && (i % 2 === 0);
      oval(x, y, 8.2 + i * 0.38, 8.2 + i * 0.38, (px0, py0, u, v) => {
        const stripe = knurl && ((px0 - py0) & 3) === 0 ? -0.18 : 0;
        return pick(BRASS, 0.72 - u * 0.34 - v * 0.30 + stripe, px0, py0, 0.38);
      });
    }
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (temp[i]) { bodyBuf[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) bodyBuf[i] = (nD || nR) && !nU && !nL ? WOOD_L : WOOD_D;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = saved;
  }

  // 3. Static side bobbin mounting arm & hardwood flanges
  const bobbinCoreBuf = new Uint32Array(N * N);
  {
    const saved = cur;
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    seg(89, 75, sx, sy - 14, 3.6, (x, y, t, u) => pick(BRASS, 0.68 - u * 0.32, Math.round(x), Math.round(y), 0.35));
    oval(sx, sy + 14.5, 17.6, 7.8, (x, y, u, v) => {
      const grain = Math.sin(u * 10) * 0.06;
      return pick(WOOD, 0.54 - u * 0.30 - v * 0.24 + grain, x, y, 0.4);
    });
    for (let i = -9; i <= 9; i++) {
      const yy = sy + i * 1.3;
      const ridge = Math.abs(i % 2) === 0;
      oval(sx, yy, 14.2, 5.4, (x, y, u) => {
        const twist = ((x + i) & 3) === 0 ? -0.05 : 0;
        return pick(THREAD, (ridge ? 0.86 : 0.64) - Math.abs(u) * 0.34 + twist, x, y, 0.35);
      });
    }
    oval(sx, sy - 12, 17.6, 7.8, (x, y, u, v) => {
      const grain = Math.sin(u * 10) * 0.06;
      return pick(WOOD, 0.74 - u * 0.28 - v * 0.24 + grain, x, y, 0.4);
    });
    oval(sx, sy - 12, 5.4, 2.7, (x, y, u, v) => pick(BRASS, 0.74 - u * 0.3 - v * 0.25, x, y, 0.3));
    px(sx - 2, sy - 13, BRASS[7]);
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (temp[i]) { bobbinCoreBuf[i] = temp[i]; continue; }
        const nU = temp[i - N], nD = temp[i + N], nL = temp[i - 1], nR = temp[i + 1];
        if (nU || nD || nL || nR) bobbinCoreBuf[i] = (nD || nR) && !nU && !nL ? WOOD_L : WOOD_D;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = saved;
  }

  function blitShifted(src, ox, oy) {
    const ix = Math.round(ox), iy = Math.round(oy);
    for (let y = 10; y < N - 10; y++) {
      const sy0 = y - iy;
      if (sy0 < 8 || sy0 > N - 9) continue;
      const srcRow = sy0 * N, dstRow = y * N;
      for (let x = 10; x < N - 10; x++) {
        const sx0 = x - ix;
        if (sx0 < 8 || sx0 > N - 9) continue;
        const c = src[srcRow + sx0];
        if (c) main[dstRow + x] = c;
      }
    }
  }

  function render(f) {
    const cyc = f % PERIOD;
    let thrust = 0;
    if (cyc < 10) thrust = Math.sin(cyc / 10 * Math.PI * 0.5) * 10.2;
    else if (cyc < 22) thrust = 10.2 - (cyc - 10) / 12 * 10.2;
    else thrust = Math.sin((cyc - 22) / 26 * Math.PI * 2) * 1.6;

    const dx = Math.round(-thrust * 0.65);
    const dy = Math.round(thrust * 0.65);
    const taut = cyc >= 20 && cyc <= 42;
    const sheenT = (f % 24) / 24;

    // 1. Blit cached needle + turned walnut grip + knurled brass chuck
    blitShifted(bodyBuf, dx, dy);

    // 2. Smooth sliding steel polish highlight along needle
    const fx = nBaseX + (nTipX - nBaseX) * sheenT + dx;
    const fy = nBaseY + (nTipY - nBaseY) * sheenT + dy;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      const x = Math.round(fx + i), y = Math.round(fy + j);
      const bx = x - dx, by = y - dy;
      if (bx >= 8 && by >= 8 && bx < N - 8 && by < N - 8 && needleMask[by * N + bx]) {
        main[y * N + x] = STEEL[7];
      }
    }

    // 3. Blit cached bobbin reel shifted smoothly with handle
    blitShifted(bobbinCoreBuf, Math.round(dx * 0.85), Math.round(dy * 0.85));

    // 4. Clean smooth heavy waxed white linen stitch cord pulling slack -> taut
    const bdx = Math.round(dx * 0.85), bdy = Math.round(dy * 0.85);
    const eyeX = nTipX + 12 + dx, eyeY = nTipY - 12 + dy;
    const endX = taut ? 136 : 124;
    const endY = taut ? 138 : 134;
    const slack = taut ? 0 : 9.0;
    part(() => {
      seg(sx - 12 + bdx, sy + 2 + bdy, 74 + dx, 89 + dy, 1.4, (x, y, t, u) => pick(THREAD, 0.84 - u * 0.24, Math.round(x), Math.round(y), 0.25));
      seg(74 + dx, 89 + dy, eyeX, eyeY, 1.0, (x, y, t, u) => pick(THREAD, 0.88 - u * 0.24, Math.round(x), Math.round(y), 0.25));
      for (let i = 0; i <= 96; i++) {
        const t = i / 96;
        const bx = eyeX + (endX - eyeX) * t;
        const by = eyeY + (endY - eyeY) * t + Math.sin(t * Math.PI) * slack;
        px(bx, by, taut ? THREAD[5] : THREAD[4]);
        px(bx, by + 1, THREAD[2]);
      }
      oval(endX, endY, 2.8, 2.8, (x, y, u, v) => pick(THREAD, 0.78 - v * 0.3 - u * 0.2, x, y, 0.3));
    }, THREAD_D, THREAD_L);

    // 5. Crisp glint star at the sharp steel tip when pulling thread taut
    const tipX = nTipX + dx, tipY = nTipY + dy;
    if (cyc >= 26 && cyc <= 36) {
      const r = [0, 2, 4, 5, 4, 3, 2, 1, 0, 0, 0][cyc - 26];
      if (r > 0) {
        const sx0 = Math.round(tipX + 2), sy0 = Math.round(tipY - 2);
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) >= r - 1 ? STEEL[5] : WHT;
          if (sx0 + k >= 8 && sx0 + k <= N - 9) main[sy0 * N + (sx0 + k)] = c;
          if (sy0 + k >= 8 && sy0 + k <= N - 9) main[(sy0 + k) * N + sx0] = c;
        }
      }
    }
    if (cyc >= 8 && cyc <= 14) {
      main[Math.round(tipY + 4) * N + Math.round(tipX - 4)] = STEEL[6];
      main[Math.round(tipY + 8) * N + Math.round(tipX - 2)] = THREAD[4];
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cobbler_stitching_awl_hi;
},
function(){
const chinese_yueqin_lute_hi = (() => {
  // 満月のように丸い中国の月琴　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const work = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    const r = Math.round(ar + (br - ar) * k);
    const g = Math.round(ag + (bg - ag) * k);
    const bl = Math.round(ab + (bb - ab) * k);
    return (0xff000000 | r | (g << 8) | (bl << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  function pick(r, v, x, y, d = 0.35) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const OUT_D = rgb("#2b121c");
  const OUT_M = rgb("#522128");
  const OUT_L = rgb("#7e4532");
  const OUT_RED = rgb("#5a0f1f");
  const WOOD = ramp("#6d4329", "#8c5c39", "#ab774c", "#c89666", "#dfb585", "#eed1a9", "#f6e5c9", "#fbf1df", "#fffaf0");
  const RIM = ramp("#3b1f14", "#57301e", "#76452b", "#965e3b", "#b57a50", "#d49b6c");
  const LACQ = ramp("#3d0714", "#5c0d1e", "#821428", "#aa1f35", "#cf3243", "#eb535c", "#ff7f82", "#ffb8b5");
  const GOLD = ramp("#563208", "#7d4c0e", "#a86d17", "#cf9122", "#ebba38", "#ffdc63", "#fff099", "#fffbd1");
  const ROSE = ramp("#1d1016", "#2f1b22", "#472930", "#613a40", "#7d4f52", "#9e6c69");
  const IVORY = ramp("#b89c78", "#d9c2a0", "#efe0c4", "#fff9ed");
  const STR_C = rgb("#fff0c9");
  const STR_S = rgb("#c9aa7f");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(dst, occDst, edgeD, edgeL = edgeD, thickBottom = false) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 2); y <= Math.min(N - 7, ly1 + 2); y++) {
      for (let x = Math.max(6, lx0 - 2); x <= Math.min(N - 7, lx1 + 2); x++) {
        const i = y * N + x;
        if (layer[i]) {
          dst[i] = layer[i];
          if (occDst) occDst[i] = 1;
        } else if (edgeD) {
          const hit = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          const hitBot = thickBottom && layer[i - N * 2];
          if (hit || hitBot) {
            const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N] && y < 108;
            dst[i] = lit ? edgeL : (y > 106 || layer[i - N] ? edgeD : OUT_M);
            if (occDst) occDst[i] = 1;
          }
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function polyL(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.005, Math.max(lo + 0.005, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  // Build static high-res yueqin body
  const cx = 82, cy = 98;

  // 1) Four carved tuning pegs (left/right staggered)
  const pegs = [
    { y: 27, dir: -1, len: 13 },
    { y: 36, dir: -1, len: 15 },
    { y: 28, dir: 1, len: 15 },
    { y: 37, dir: 1, len: 13 }
  ];
  for (const p of pegs) {
    const x0 = cx + p.dir * 8, x1 = cx + p.dir * (8 + p.len);
    const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
    for (let y = p.y - 2; y <= p.y + 2; y++) {
      for (let x = lo; x <= hi; x++) {
        const v = 0.72 - (y - p.y) * 0.22 + (x === lo + 1 ? 0.08 : 0);
        const grain = (vnoise(x * 0.45, y * 0.9) - 0.5) * 0.14;
        setL(x, y, pick(RIM, v + grain, x, y));
      }
    }
    // Red teardrop finial knob with ivory ring
    setL(x0 + p.dir * 2, p.y - 2, GOLD[4]);
    ovalL(x1 + p.dir * 3, p.y, 4.4, 5.2, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lit = 0.22 + 0.72 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
      if (u * u + v * v > 0.75 && v > 0.3) return LACQ[0];
      return pick(LACQ, lit, x, y, 0.3);
    });
    // Specular jewel dot on peg knob
    ovalL(x1 + p.dir * 3 - 1.3, p.y - 2.1, 1.3, 1.2, LACQ[7]);
    setL(x1 + p.dir * 3 - 1, p.y - 2, W);
    // Decorative gold pin end
    setL(x1 + p.dir * 6, p.y, GOLD[5]);
    commit(baseBuf, baseOcc, OUT_D, OUT_M);
  }

  // 2) Short carved neck & headstock pegbox
  polyL([[cx - 10, 21], [cx + 10, 21], [cx + 8, 56], [cx - 8, 56]], (x, y) => {
    const u = (x - cx) / 10;
    const cyl = Math.sqrt(Math.max(0, 1 - u * u));
    const grain = (vnoise(x * 0.7, y * 0.18) - 0.5) * 0.08;
    if (y < 41) {
      // Crimson-lacquered pegbox cheeks with dark recessed slot
      if (Math.abs(x - cx) <= 2 && y >= 24 && y <= 38) return rgb("#1d070e");
      if (Math.abs(x - cx) === 3 && y >= 24 && y <= 38) return LACQ[1];
      return pick(LACQ, 0.18 + cyl * 0.65 - u * 0.22 + grain, x, y, 0.28);
    }
    return pick(ROSE, 0.2 + cyl * 0.68 - u * 0.24 + grain, x, y, 0.3);
  });
  // Gold crown cap & lotus finial scroll
  ovalL(cx, 22, 10.2, 3.4, (x, y, u, v) => pick(GOLD, 0.56 - u * 0.28 - v * 0.35, x, y, 0.25));
  ovalL(cx, 19, 4.0, 2.8, (x, y, u, v) => {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return pick(GOLD, 0.22 + 0.78 * Math.max(0, -0.4 * u - 0.5 * v + 0.75 * z), x, y, 0.2);
  });
  setL(cx - 1, 18, W);
  // Gold-inlaid nut & ivory frets along upper neck
  for (let x = cx - 8; x <= cx + 8; x++) {
    setL(x, 41, x < cx ? IVORY[3] : IVORY[1]);
    setL(x, 42, IVORY[0]);
  }
  for (const fy of [47, 52]) {
    for (let x = cx - 7; x <= cx + 7; x++) {
      setL(x, fy, pick(GOLD, 0.72 - (x - cx) * 0.04, x, fy, 0.15));
      setL(x, fy + 1, GOLD[1]);
    }
  }
  commit(baseBuf, baseOcc, OUT_D, OUT_L);

  // 3) Side thickness rim of the moon body (lower crescent depth)
  ovalL(cx, cy + 4.5, 45.2, 43.2, (x, y, u, v) => {
    const ang = Math.atan2(v, u);
    const grain = (vnoise(x * 0.35, y * 0.22) - 0.5) * 0.12;
    const l = 0.45 - 0.35 * u - 0.35 * v + 0.1 * Math.cos(ang * 2) + grain;
    return pick(RIM, l, x, y, 0.38);
  });
  // Slight bottom tassel button peg protruding from side rim
  ovalL(cx, cy + 46.2, 5.2, 2.8, (x, y, u, v) => pick(GOLD, 0.65 - u * 0.3 - v * 0.25, x, y, 0.2));
  commit(baseBuf, baseOcc, OUT_D, OUT_M, true);

  // 4) Pale paulownia wood full-moon soundboard
  ovalL(cx, cy, 43.4, 41.6, (x, y, u, v) => {
    const d = Math.hypot(u, v);
    // Realistic vertical fine paulownia wood grain curving slightly around growth center
    const warp = vnoise(x * 0.08, y * 0.045) * 2.4;
    const ring = Math.sin((x + warp) * 0.46) * 0.5 + 0.5;
    const micro = vnoise(x * 0.85, y * 0.22) - 0.5;
    const grain = (ring - 0.5) * 0.095 + micro * 0.07;
    // Soft dome illumination from upper-left
    const z = Math.sqrt(Math.max(0, 1 - d * d));
    let l = 0.34 + 0.56 * Math.max(0, -0.36 * u - 0.38 * v + 0.84 * z) + grain;
    // Subtle satin bevel darkening near outer binding
    if (d > 0.82) l -= (d - 0.82) * 1.15;
    // Crisp specular edge arc on upper-left shoulder
    if (d > 0.72 && d < 0.79 && u < -0.1 && v < -0.1) l += 0.16;
    // Subtle Ambient Occlusion under fingerboard & rosette & bridge
    const rd = Math.hypot((x - cx) / 21.5, (y - (cy - 4)) / 20.5);
    if (rd < 1.12 && rd >= 0.96) l -= 0.16 * (1 - (rd - 0.96) / 0.16);
    if (y > 123 && y < 135 && Math.abs(x - cx) < 22) l -= 0.18;
    // Inlaid purfling rings near perimeter
    if (d > 0.905 && d <= 0.935) return pick(RIM, 0.35 - u * 0.2 - v * 0.2, x, y, 0.2);
    if (d > 0.865 && d <= 0.892) return pick(LACQ, 0.58 - u * 0.25 - v * 0.25, x, y, 0.2);
    if (d > 0.852 && d <= 0.865) return pick(GOLD, 0.7 - u * 0.2 - v * 0.2, x, y, 0.2);
    return pick(WOOD, l, x, y, 0.35);
  });
  // Delicate corner cloud-knot red ink motifs inside the soundboard ring
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * 0.25 + i * Math.PI * 0.5;
    const mx = cx + Math.cos(a) * 28.5, my = cy + Math.sin(a) * 27.2;
    ovalL(mx, my, 2.2, 2.0, mix(LACQ[4], WOOD[4], 0.4));
    setL(mx, my, GOLD[5]);
  }
  commit(baseBuf, baseOcc, OUT_D, OUT_L);

  // 5) Central ornate red-and-gold plum blossom rosette medallion
  const ry = cy - 4;
  // Outer scalloped gold frame
  ovalL(cx, ry, 21.2, 20.2, (x, y, u, v) => {
    const ang = Math.atan2(v, u);
    const d = Math.hypot(u, v);
    const scallop = 0.94 + 0.06 * Math.cos(ang * 16);
    if (d > scallop) return 0;
    const bevel = Math.sin(((d - 0.78) / 0.22) * Math.PI);
    return pick(GOLD, 0.45 + 0.38 * bevel - u * 0.25 - v * 0.22, x, y, 0.28);
  });
  // Deep crimson carved lacquer ring
  ovalL(cx, ry, 17.6, 16.8, (x, y, u, v) => {
    const d = Math.hypot(u, v);
    const swirl = Math.sin(Math.atan2(v, u) * 8 + d * 10) * 0.08;
    const l = 0.56 - u * 0.28 - v * 0.28 + swirl;
    if (d > 0.9) return LACQ[1];
    return pick(LACQ, l, x, y, 0.3);
  });
  // Eight carved plum-blossom petals alternating crimson-enamel and raised gold
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + Math.PI / 8;
    const px = cx + Math.cos(a) * 10.6;
    const py = ry + Math.sin(a) * 10.1;
    ovalL(px, py, 4.4, 4.1, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lit = 0.22 + 0.74 * Math.max(0, -0.45 * u - 0.45 * v + 0.75 * z);
      return k % 2 === 0 ? pick(LACQ, lit + 0.14, x, y, 0.25) : pick(GOLD, lit, x, y, 0.22);
    });
    // Crisp bead highlight in each petal center
    setL(px - 1, py - 1, k % 2 === 0 ? LACQ[7] : GOLD[7]);
    // Thin connecting filigree ray
    segL(cx + Math.cos(a) * 5.8, ry + Math.sin(a) * 5.5, cx + Math.cos(a) * 8.2, ry + Math.sin(a) * 7.8, GOLD[3], 1);
  }
  // Tiny inner lattice soundhole (dark hollow interior + gold rim)
  ovalL(cx, ry, 6.2, 5.8, (x, y, u, v) => {
    const d = Math.hypot(u, v);
    if (d > 0.76) return pick(GOLD, 0.58 - u * 0.3 - v * 0.3, x, y, 0.2);
    if (d < 0.34) return GOLD[4];
    if (Math.abs(u) < 0.15 || Math.abs(v) < 0.15) return LACQ[2];
    return rgb("#1f070d");
  });
  setL(cx - 1, ry - 1, GOLD[6]);
  // Subtle wood-ring inner shadow dot
  commit(baseBuf, baseOcc, OUT_RED, OUT_RED);

  // 6) Upper rosewood fingerboard tongue extending onto soundboard
  polyL([[cx - 8, 53], [cx + 8, 53], [cx + 7.5, 72], [cx - 7.5, 72]], (x, y) => {
    const u = (x - cx) / 8;
    const cyl = Math.sqrt(Math.max(0, 1 - u * u));
    const grain = (vnoise(x * 0.8, y * 0.25) - 0.5) * 0.08;
    return pick(ROSE, 0.2 + cyl * 0.65 - u * 0.25 + grain, x, y, 0.25);
  });
  // Bamboo/ivory inlaid frets on body
  for (const fy of [58, 63, 68]) {
    for (let x = cx - 7; x <= cx + 7; x++) {
      setL(x, fy, pick(GOLD, 0.78 - (x - cx) * 0.04, x, fy, 0.15));
      setL(x, fy + 1, GOLD[1]);
    }
    setL(cx - 5, fy, GOLD[7]);
  }
  commit(baseBuf, baseOcc, OUT_D, OUT_M);

  // 7) Lacquered curved bridge & ivory string saddle
  polyL([
    [cx - 19, 121], [cx + 19, 121],
    [cx + 21, 124], [cx + 17, 130],
    [cx - 17, 130], [cx - 21, 124]
  ], (x, y) => {
    const v = (y - 121) / 9;
    const u = (x - cx) / 21;
    if (y === 121) return LACQ[6];
    if (y === 124 && Math.abs(x - cx) <= 13) return pick(IVORY, 0.85 - u * 0.2, x, y, 0.15);
    if (y === 125 && Math.abs(x - cx) <= 13) return IVORY[0];
    return pick(LACQ, 0.74 - v * 0.58 - u * 0.2, x, y, 0.28);
  });
  // Tiny pearl tie-block dots on bridge
  for (let i = 0; i < 4; i++) {
    const bx = cx - 7.5 + i * 5;
    setL(bx, 127, GOLD[5]);
    setL(bx, 128, GOLD[2]);
  }
  commit(baseBuf, baseOcc, OUT_RED, OUT_RED);

  // 8) Lower silk crimson tassel hanging slightly from peg
  segL(cx, 145, cx, 149, LACQ[4], 2.5);
  ovalL(cx, 146, 2.2, 1.5, GOLD[5]);
  commit(baseBuf, baseOcc, OUT_RED, OUT_RED);

  // Crisp pixel helper for dynamic overlay
  function pxW(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    work[y * N + x] = c;
  }
  function drawNote(nx, ny, size, kind, tintT) {
    const ox = Math.round(nx), oy = Math.round(ny);
    const colMain = mix(LACQ[5], LACQ[6], tintT);
    const colHi = mix(LACQ[6], W, 0.45);
    const colSh = LACQ[2];
    const edge = OUT_RED;
    if (size === 0) {
      // Soft tiny red sound pearl
      setL(ox, oy, colHi);
      setL(ox + 1, oy, colMain);
      setL(ox, oy + 1, colMain);
      setL(ox + 1, oy + 1, colSh);
      commit(work, null, edge, edge);
      return;
    }
    if (kind === 0) {
      ovalL(ox, oy, 4.6, 3.6, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return z > 0.72 && u < 0 ? colHi : v > 0.45 ? colSh : colMain;
      });
      segL(ox + 3, oy, ox + 3, oy - 13, colMain, 1.8);
      segL(ox + 3, oy - 13, ox + 9, oy - 8, colMain, 2.2);
      segL(ox + 3, oy - 13, ox + 8, oy - 9, colHi, 1);
      commit(work, null, edge, edge);
    } else {
      ovalL(ox - 5, oy + 1, 4.1, 3.2, (x, y, u, v) => v < -0.2 ? colHi : v > 0.4 ? colSh : colMain);
      ovalL(ox + 6, oy - 1, 4.1, 3.2, (x, y, u, v) => v < -0.2 ? colHi : v > 0.4 ? colSh : colMain);
      segL(ox - 2, oy, ox - 2, oy - 12, colMain, 1.8);
      segL(ox + 9, oy - 2, ox + 9, oy - 14, colMain, 1.8);
      segL(ox - 2, oy - 12, ox + 9, oy - 14, colMain, 2.8);
      segL(ox - 2, oy - 13, ox + 9, oy - 15, colHi, 1.0);
      commit(work, null, edge, edge);
    }
  }
  function drawSparkle(sx, sy, r, core, wing) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) < r * 0.45 ? core : wing;
      pxW(sx + k, sy, c);
      pxW(sx, sy + k, c);
    }
    if (r >= 4) {
      for (let d = 1; d <= Math.floor(r * 0.35); d++) {
        pxW(sx - d, sy - d, core);
        pxW(sx + d, sy - d, core);
        pxW(sx - d, sy + d, wing);
        pxW(sx + d, sy + d, wing);
      }
    }
    pxW(sx, sy, W);
  }

  // Note particle origins around the full-moon body
  const notes = [
    { x: 30, y: 112, ph: 0, dx: -4, kind: 0 },
    { x: 134, y: 106, ph: 12, dx: 4, kind: 1 },
    { x: 32, y: 68, ph: 24, dx: -3, kind: 1 },
    { x: 132, y: 66, ph: 36, dx: 4, kind: 0 }
  ];
  const strX = [cx - 7.5, cx - 2.5, cx + 2.5, cx + 7.5];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    work.set(baseBuf);

    // Subtle sway of bottom silk tassel tip
    const sway = Math.round(Math.sin(f * Math.PI / 24) * 1.4);
    for (let k = 0; k < 3; k++) {
      const tx = cx + Math.round(sway * (k / 2));
      pxW(tx - 1, 146 + k, LACQ[3]);
      pxW(tx, 146 + k, LACQ[5]);
      pxW(tx + 1, 146 + k, LACQ[2]);
    }
    pxW(cx + sway, 149, OUT_RED);

    // Four plucked silk-and-steel strings running from nut (y=41) to bridge saddle (y=124)
    const active = Math.floor(f / 12) % 4;
    const sub = f % 12;
    for (let i = 0; i < 4; i++) {
      const isHit = i === active;
      const amp = isHit ? Math.max(0, 2.4 - sub * 0.25) : 0;
      const waveY = isHit && sub < 9 ? 46 + sub * 8.5 : -99;
      for (let y = 41; y <= 123; y++) {
        const t = (y - 41) / 82;
        const env = Math.sin(t * Math.PI);
        const off = isHit && sub < 10 ? Math.sin(sub * 2.1 + t * 2.5) * amp * env : 0;
        const sx = Math.round(strX[i] + off);
        const bright = Math.abs(y - waveY) < 6;
        const col = bright ? W : (isHit && sub < 6 ? GOLD[6] : (i % 2 === 0 ? STR_C : STR_S));
        pxW(sx, y, col);
        if (bright || (isHit && sub < 4)) pxW(sx + 1, y, GOLD[5]);
        else if (i === 0) pxW(sx - 1, y, mix(baseBuf[y * N + sx - 1], rgb("#3d2214"), 0.28));
      }
      // Subtle angled string fan above nut into peg holes
      const pegTargetY = i < 2 ? (i === 0 ? 36 : 27) : (i === 2 ? 28 : 37);
      const pegTargetX = i < 2 ? cx - 6 : cx + 6;
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        pxW(strX[i] + (pegTargetX - strX[i]) * u, 41 + (pegTargetY - 41) * u, STR_S);
      }
    }

    // Sharp sparkling flash right where the active string is plucked
    if (sub < 7) {
      const r = [2, 6, 8, 6, 4, 2, 1][sub];
      const py = 92 + (active % 2 === 0 ? -4 : 5);
      drawSparkle(strX[active], py, r, GOLD[7], LACQ[5]);
    }

    // Soft rising crimson musical notes & sound pearls
    for (const m of notes) {
      const t = (f + m.ph) % 48;
      if (t >= 38) continue;
      const p = t / 38;
      const nx = m.x + Math.sin(p * Math.PI * 2 + m.ph) * 3.5 + m.dx * p * 0.4;
      const ny = m.y - p * 30;
      const sz = t < 6 || t > 30 ? 0 : 1;
      drawNote(nx, ny, sz, m.kind, Math.sin(p * Math.PI));
    }

    // Tiny glowing crimson dust pearls drifting up along sides
    for (let i = 0; i < 8; i++) {
      const t = (f + i * 6) % 48;
      if (t >= 40) continue;
      const p = t / 40;
      const side = i % 2 === 0 ? -1 : 1;
      const mx = cx + side * (46 + (i % 3) * 3 + Math.sin(p * 6.28 + i) * 2);
      const my = 126 - p * 82;
      const col = t < 16 ? LACQ[6] : t < 28 ? LACQ[5] : LACQ[4];
      pxW(mx, my, col);
      pxW(mx + 1, my, col);
      if (t < 24) {
        pxW(mx, my - 1, LACQ[7]);
        pxW(mx + 1, my + 1, LACQ[3]);
      }
    }

    // Delicate curved resonance ripple arcs on left & right shoulders
    const res = Math.sin(f * Math.PI / 6);
    if (res > 0.15) {
      for (let k = -4; k <= 4; k++) {
        const a1 = Math.PI + k * 0.12 - 0.15;
        const a2 = k * 0.12 + 0.1;
        pxW(cx + Math.cos(a1) * 50, cy + Math.sin(a1) * 47, LACQ[6]);
        pxW(cx + Math.cos(a2) * 50, cy + Math.sin(a2) * 47, LACQ[6]);
        if (Math.abs(k) < 3) {
          pxW(cx + Math.cos(a1) * 54, cy + Math.sin(a1) * 51, LACQ[5]);
          pxW(cx + Math.cos(a2) * 54, cy + Math.sin(a2) * 51, LACQ[5]);
        }
      }
    }

    screen.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinese_yueqin_lute_hi;
},
function(){
const rockhopper_penguin_hi = (() => {
  // 黄色い冠羽のイワトビペンギン　12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.34) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const OUT_D = rgb("#17192b");
  const OUT_L = rgb("#324163");
  const OUT_CR = rgb("#704309");
  const OUT_FT = rgb("#692217");
  const NAVY = ramp("#10172b", "#18233d", "#223254", "#2e436e", "#3d578a", "#5371a6", "#7190c2", "#9bb5db");
  const WHITE = ramp("#95aac4", "#b4c6dc", "#cfdceb", "#e4edf5", "#f2f6fb", "#fbfdff", "#ffffff");
  const CREST = ramp("#804908", "#a8670c", "#cf8812", "#eda91c", "#ffca2b", "#ffe14d", "#fff287", "#fffdd1");
  const BEAK = ramp("#61170a", "#8a2610", "#b83c18", "#df5920", "#f57b2f", "#ffa44f", "#ffd085");
  const FOOT = ramp("#6b2419", "#913524", "#b84b32", "#db6a4a", "#f28f6b", "#ffb999");
  const EYE_R = ramp("#4f0714", "#8c1024", "#c71d32", "#ed3447", "#ff6e78", "#ffc2c7");
  const W = rgb("#ffffff");
  const DUST = rgb("#dce7f5");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(edgeD = OUT_D, edgeL = OUT_L) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N];
          main[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function polyL(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.005, Math.max(lo + 0.005, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  function ftex(x, y) {
    return (hash2(x >> 1, y >> 1) - 0.5) * 0.10;
  }

  // Sweeping yellow rockhopper plume crests
  function drawCrestSide(bx, by, dir, lift) {
    const strands = [
      { dy0: 4, ang: 0.24, len: 25, w: 3.5, shade: -0.14 },
      { dy0: 1, ang: -0.12, len: 32, w: 4.1, shade: 0.04 },
      { dy0: -3, ang: -0.48, len: 29, w: 3.8, shade: 0.16 },
      { dy0: -5, ang: -0.74, len: 21, w: 3.0, shade: 0.24 }
    ];
    for (const s of strands) {
      const steps = 12;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const arch = Math.sin(u * Math.PI) * 4.5 + u * (-lift * 1.3);
        const px = bx + dir * (u * s.len);
        const py = by + s.dy0 + Math.sin(s.ang) * (u * s.len) - arch;
        const r = s.w * (1 - u * 0.72);
        ovalL(px, py, Math.max(0.9, r), Math.max(0.8, r * 0.85), (x, y, ox, oy) => {
          return pick(CREST, 0.45 + u * 0.34 - oy * 0.26 + s.shade + ftex(x, y), x, y, 0.25);
        });
      }
      // Crisp bright central feather barb highlight
      segL(
        bx + dir * 4, by + s.dy0 - 1,
        bx + dir * s.len * 0.82, by + s.dy0 + Math.sin(s.ang) * s.len * 0.82 - 2.5 - lift * 0.8,
        CREST[6], 1.0
      );
    }
    commit(OUT_CR, rgb("#9c6b14"));
  }

  function pxM(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }
  function sparkle(cx, cy, r) {
    for (let k = -r; k <= r; k++) {
      pxM(cx + k, cy, Math.abs(k) < r * 0.45 ? W : CREST[5]);
      pxM(cx, cy + k, Math.abs(k) < r * 0.45 ? W : CREST[5]);
    }
    pxM(cx, cy, W);
  }

  function render(f) {
    // 32-frame energetic hop cycle matching 16bit period
    let jumpY = 0, sqX = 1, sqY = 1, flap = 0, footDrop = 0, crestLift = 0;
    if (f < 6) {
      const k = Math.sin((f / 6) * Math.PI);
      sqX = 1 + 0.08 * k;
      sqY = 1 - 0.08 * k;
      jumpY = 2.5 * k;
      flap = -0.58 + k * 0.32;
      crestLift = -1.8 * k;
    } else if (f < 26) {
      const u = (f - 6) / 20;
      const arc = Math.sin(u * Math.PI);
      jumpY = -9.5 * arc;
      sqX = 1 - 0.035 * Math.sin(u * Math.PI * 2) * (1 - u * 0.5);
      sqY = 1 + 0.045 * arc;
      flap = Math.sin(u * Math.PI * 4 - 0.35) * 0.96 + 0.36;
      footDrop = arc * 6.0;
      crestLift = Math.sin(u * Math.PI * 2 + 0.4) * 3.5 + 1.5 * arc;
    } else {
      const k = Math.sin(((f - 26) / 6) * Math.PI);
      sqX = 1 + 0.06 * k;
      sqY = 1 - 0.06 * k;
      jumpY = 2.2 * k;
      flap = -0.45 - 0.25 * k;
      crestLift = -2.0 * k;
    }

    const cx = 82;
    const footBaseY = 132 + Math.round(jumpY);
    const bodyCY = footBaseY - Math.round(39 * sqY);
    const headCY = bodyCY - Math.round(32 * sqY);

    // Subtle motion puffs below feet during takeoff
    if (f >= 6 && f <= 16) {
      const p = (f - 6) / 10;
      for (const side of [-1, 1]) {
        const dx = cx + side * (28 + p * 18);
        const dy = 143 - p * 8;
        ovalL(dx, dy, 4.5 * (1 - p * 0.5), 3.0 * (1 - p * 0.5), p < 0.5 ? WHITE[5] : DUST);
        ovalL(dx - side * 8, dy + 4, 2.5 * (1 - p * 0.4), 1.8 * (1 - p * 0.4), DUST);
      }
      commit(rgb("#91a5bd"), rgb("#b0c4db"));
    }

    // Back tufts of yellow plume crest
    drawCrestSide(cx - 17, headCY - 12, -1, crestLift);
    drawCrestSide(cx + 17, headCY - 12, 1, crestLift);

    // Webbed salmon-orange feet with scale ridges and tiny claws
    for (const side of [-1, 1]) {
      const fx = cx + side * 17;
      const fy = footBaseY + Math.round(footDrop * 0.85);
      polyL([
        [fx - 10, fy - 5],
        [fx + 10, fy - 5],
        [fx + side * 14 + 6, fy + 6],
        [fx + side * 6, fy + 9],
        [fx - side * 6 - 3, fy + 7]
      ], (x, y) => {
        const v = (y - (fy - 5)) / 14;
        const scale = (Math.sin(x * 0.9) * Math.cos(y * 0.9)) * 0.05;
        return pick(FOOT, 0.82 - v * 0.58 - ((x - fx) * side) * 0.015 + scale, x, y, 0.28);
      });
      // Webbed toe crease lines & highlights
      segL(fx - side * 2, fy - 2, fx + side * 2, fy + 7, FOOT[0], 1.2);
      segL(fx + side * 4, fy - 1, fx + side * 11, fy + 6, FOOT[0], 1.2);
      segL(fx - side * 1, fy - 1, fx + side * 1, fy + 4, FOOT[5], 1.0);
      segL(fx + side * 5, fy - 1, fx + side * 9, fy + 3, FOOT[4], 1.0);
      // Tiny dark claws on tips
      setL(fx + side * 14 + 6, fy + 7, OUT_D);
      setL(fx + side * 4, fy + 9, OUT_D);
      setL(fx - side * 5, fy + 7, OUT_D);
      commit(OUT_FT, rgb("#a1402d"));
    }

    // Flapping flippers with sleek overlapping feather rows & pale underside trim
    for (const side of [-1, 1]) {
      const sx = cx + side * Math.round(28 * sqX);
      const sy = bodyCY - 12;
      const ex = sx + side * Math.round(31 * Math.cos(flap * 0.68 - 0.12));
      const ey = sy - Math.round(28 * Math.sin(flap * 0.85 - 0.12));
      const mx = (sx + ex) * 0.5;
      const my = (sy + ey) * 0.5;
      const dx = ex - sx, dy = ey - sy;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * side, ny = (dx / len) * side;
      polyL([
        [sx, sy - 9],
        [mx + nx * 8.5, my + ny * 8.5 - 3],
        [ex, ey],
        [mx - nx * 6.5, my - ny * 6.5 + 8],
        [sx, sy + 16]
      ], (x, y) => {
        const u = ((x - sx) * dx + (y - sy) * dy) / (len * len);
        const sideD = ((x - sx) * nx + (y - sy) * ny) / 9;
        // Tight dense blue-slate scale feathers
        const fTex = ftex(x, y);
        const bar = ((Math.floor(u * 14) & 1) ? 0.03 : -0.03);
        if (sideD < -0.58) return pick(WHITE, 0.72 - u * 0.35 + fTex, x, y, 0.28);
        return pick(NAVY, 0.42 + (1 - u) * 0.28 + sideD * 0.22 + fTex + bar, x, y, 0.34);
      });
      // Sleek cool rim light along leading edge
      segL(sx + side * 3, sy - 6, ex - side * 3, ey - 1, NAVY[6], 1.4);
      commit(OUT_D, OUT_L);
    }

    // Plump penguin torso: textured dark-slate coat + soft downy white belly
    const rx = 32 * sqX, ry = 35 * sqY;
    ovalL(cx, bodyCY, rx, ry, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const fPat = ((y >> 2) & 1) ? 0.025 : -0.02;
      const lit = 0.2 + 0.7 * Math.max(0, -0.45 * u - 0.4 * v + 0.78 * z) + fPat + ftex(x, y);
      return pick(NAVY, lit, x, y, 0.32);
    });
    // Crisp soft-edged downy cream-white belly oval
    const brx = 23 * sqX, bry = 28.5 * sqY;
    ovalL(cx + 2, bodyCY + 5, brx, bry, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const d = Math.hypot(u, v);
      const fluff = ((y >> 2) & 1) ? 0.02 : -0.02;
      let lit = 0.25 + 0.78 * Math.max(0, -0.35 * u - 0.38 * v + 0.86 * z) + fluff + ftex(x, y) * 0.7;
      if (v < -0.68) lit -= (-0.68 - v) * 0.9;
      if (d > 0.86) lit -= (d - 0.86) * 1.3;
      return pick(WHITE, lit, x, y, 0.3);
    });
    // Soft plush chest sheen highlight
    ovalL(cx - 5, bodyCY - 6, 8, 10, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      return d < 0.7 && (BAYER[((y & 3) << 2) | (x & 3)] / 16) > d ? WHITE[6] : 0;
    });
    // Small flared tail tufts at bottom corners
    polyL([[cx - 28, bodyCY + 20], [cx - 35, bodyCY + 26], [cx - 24, bodyCY + 28]], NAVY[1]);
    polyL([[cx + 28, bodyCY + 20], [cx + 35, bodyCY + 26], [cx + 24, bodyCY + 28]], NAVY[0]);
    commit(OUT_D, OUT_L);

    // Round fierce head with spiky crown feathers, white throat edge, yellow eyebrow bars, and bright red irises
    const hrx = 26.5 * sqX, hry = 23.5 * sqY;
    ovalL(cx, headCY, hrx, hry, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lit = 0.22 + 0.72 * Math.max(0, -0.46 * u - 0.52 * v + 0.72 * z) + ftex(x, y);
      return pick(NAVY, lit, x, y, 0.32);
    });
    // Playful spiky rockhopper crown tuft
    polyL([[cx - 9, headCY - 20], [cx - 3, headCY - 28], [cx + 2, headCY - 20]], NAVY[4]);
    polyL([[cx + 1, headCY - 20], [cx + 8, headCY - 26], [cx + 11, headCY - 19]], NAVY[2]);
    polyL([[cx - 15, headCY - 18], [cx - 13, headCY - 24], [cx - 5, headCY - 20]], NAVY[3]);
    // Soft glossy satin sheen on upper forehead
    ovalL(cx - 10, headCY - 13, 8.5, 4.2, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      return d < 0.85 ? (d < 0.4 ? NAVY[7] : NAVY[6]) : 0;
    });
    // Crisp white throat crescent under cheeks
    ovalL(cx + 1, headCY + 15, 18.5, 8.2, (x, y, u, v) => {
      const lit = 0.78 - u * 0.22 - v * 0.38;
      return pick(WHITE, lit, x, y, 0.25);
    });
    // Bright golden eyebrow lines leading out into the yellow crests
    for (const side of [-1, 1]) {
      segL(cx + side * 6, headCY - 10, cx + side * 22, headCY - 14, CREST[4], 4.2);
      segL(cx + side * 8, headCY - 11, cx + side * 22, headCY - 15, CREST[6], 1.6);
      segL(cx + side * 8, headCY - 8, cx + side * 21, headCY - 12, CREST[2], 1.3);
    }
    // Fierce jewel-like crimson-red irises with crisp specular catchlights
    for (const side of [-1, 1]) {
      const ex = cx + side * 12.5;
      const ey = headCY - 2;
      ovalL(ex, ey, 5.8, 6.2, OUT_D);
      ovalL(ex, ey, 4.4, 4.8, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.45) return rgb("#140912");
        const lit = 0.58 + 0.34 * v - 0.14 * u;
        return pick(EYE_R, lit, x, y, 0.2);
      });
      // Fierce subtle upper lid angle
      segL(ex - side * 4, ey - 5, ex + side * 5, ey - 3, NAVY[1], 1.6);
      // Bright glossy catchlight specks
      ovalL(ex - 1.5, ey - 1.8, 1.5, 1.4, W);
      setL(ex + 1.8, ey + 1.8, EYE_R[5]);
    }
    commit(OUT_D, OUT_L);

    // Sturdy ridged coral-orange beak
    const by = headCY + 4;
    polyL([
      [cx - 9, by],
      [cx + 10, by],
      [cx + 4, by + 13],
      [cx - 2, by + 13]
    ], (x, y) => {
      const u = (x - cx) / 10;
      const v = (y - by) / 13;
      const ridge = (y - by < 5 && Math.abs(u) < 0.45) ? 0.18 : 0;
      const lit = 0.8 - v * 0.58 - u * 0.22 + ridge;
      return pick(BEAK, lit, x, y, 0.28);
    });
    // Crisp beak dividing line & nostrils
    segL(cx - 6, by + 6, cx + 7, by + 6, BEAK[0], 1.2);
    segL(cx - 4, by + 7, cx + 5, by + 7, BEAK[5], 0.9);
    setL(cx - 2.5, by + 2.5, BEAK[0]);
    setL(cx + 3.5, by + 2.5, BEAK[0]);
    // Specular ridge sheen on upper bill
    segL(cx - 2, by + 1, cx + 2, by + 1, BEAK[6], 1.2);
    commit(OUT_FT, rgb("#b54822"));

    // Energetic sparkles near peak of hop
    if (f >= 12 && f <= 20) {
      const r = 6 - Math.abs(f - 16);
      if (r >= 2) {
        sparkle(cx - 46, headCY - 22, r);
        sparkle(cx + 47, headCY - 19, Math.max(2, r - 1));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rockhopper_penguin_hi;
},
function(){
const coral_limestone_arch_hi = (() => {
  // 珊瑚石が固まった海辺の穴岩　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const holeMask = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.36) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) {
    return vnoise(x, y) * 0.56 + vnoise(x * 2.1, y * 2.1) * 0.30 + vnoise(x * 4.3, y * 4.3) * 0.14;
  }

  const OUT_D = rgb("#2b1c1c");
  const OUT_M = rgb("#52362a");
  const OUT_L = rgb("#7d5840");
  const ROCK = ramp("#3b2720", "#593b2d", "#7a533e", "#9c6e52", "#be8e6b", "#d9ad87", "#ebd0ab", "#f5e3c6", "#fcf1dc", "#fffaf0");
  const MOSS = ramp("#193828", "#265438", "#3b7548", "#589659", "#82b86d", "#b5db8c");
  const WATER = ramp("#052a36", "#07434d", "#0c6368", "#128783", "#1cb0a0", "#3ed4bd", "#7ef0d8", "#c2fff0", "#effffb");
  const CORAL = ramp("#611d29", "#8f2c3a", "#be434d", "#e36868", "#ff968f", "#ffc9c2");
  const SHELL = ramp("#7d625c", "#b8968a", "#e8cfc0", "#fff4eb");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    layer[y * N + x] = c;
    if (c) {
      if (x < lx0) lx0 = x;
      if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y;
      if (y > ly1) ly1 = y;
    }
  }
  function commit(edgeD = OUT_D, edgeL = OUT_L) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) baseBuf[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N] && y < 110;
          baseBuf[i] = lit ? edgeL : (y > 114 ? edgeD : OUT_M);
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c !== null) setL(x, y, c);
      }
    }
  }
  function polyL(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.005, Math.max(lo + 0.005, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  // Sea arch silhouette spanning ~x=16..148 (132px = 80.5%), y=27..143 (116px)
  const archPts = [
    [17, 134], [16, 114], [22, 92], [20, 74], [30, 56], [46, 48],
    [60, 31], [84, 28], [105, 36], [116, 49], [132, 57], [142, 81],
    [146, 106], [148, 128], [141, 140], [118, 144], [82, 144], [42, 142]
  ];

  // Central carved tidal hole geometry
  const hcx = 82, hcy = 93, hrx = 31.5, hry = 26.5;
  function inHole(x, y) {
    const dx = (x - hcx) / hrx;
    const dy = (y - hcy) / hry;
    const ang = Math.atan2(dy, dx);
    const wob = Math.sin(ang * 3 + 0.55) * 0.08 + Math.sin(ang * 5 - 0.8) * 0.03;
    return (dx * dx + dy * dy) / (1 + wob);
  }

  // Static porous coral pores
  const pores = [
    [54, 54, 4.4], [69, 43, 3.2], [93, 39, 4.2], [106, 54, 3.4],
    [39, 71, 4.8], [45, 93, 3.0], [33, 109, 4.6], [48, 121, 3.2],
    [119, 74, 4.8], [129, 93, 3.4], [118, 109, 4.4], [134, 117, 3.0],
    [63, 66, 2.8], [101, 66, 2.8], [28, 93, 2.6], [83, 36, 2.8],
    [40, 84, 2.2], [127, 83, 2.4], [25, 119, 2.6], [138, 103, 2.5],
    [76, 51, 2.2], [98, 48, 2.0], [56, 44, 2.2], [115, 62, 2.2]
  ];

  // 1) Main coral limestone rock mass with sedimentary strata, grit, pits, and mossy tide band
  polyL(archPts, (x, y) => {
    const u = (x - 82) / 68, v = (y - 84) / 60;
    const n1 = fbm(x * 0.09, y * 0.09);
    const n2 = fbm(x * 0.24 + 5, y * 0.24 - 3);
    // Horizontal fossil sedimentary banding
    const strata = Math.sin(y * 0.28 + n1 * 4.5 + Math.sin(x * 0.08) * 1.6) * 0.1;
    const grit = (n2 - 0.5) * 0.22;
    const fine = (hash2(x, y) - 0.5) * 0.06;
    let l = 0.68 - u * 0.26 - v * 0.34 + strata + grit + fine;
    // Sunlit warm cream upper terrace ridges
    if (y < 52 && x > 50 && x < 104) l += 0.16 * (1 - (y - 28) / 26);
    if (x < 48 && y < 74) l += 0.08;
    // Deeper overhang shadow around upper arch crest & base
    if (y > 128) l -= 0.18 * ((y - 128) / 16);
    // Dark crevice cracks
    if (Math.abs(n1 - 0.51) < 0.015 && y > 48 && y < 126) l -= 0.26;
    // Wet olive moss speckles near tide line on left & right pillars
    const mossLine = 123 + Math.sin(x * 0.14) * 3.5 + (n2 - 0.5) * 5;
    if (y > mossLine && (x < 54 || x > 110)) {
      const mAmt = (y - mossLine) / 12;
      if (mAmt > 0.2 && n2 > 0.34) return pick(MOSS, 0.72 - mAmt * 0.38 - u * 0.2 + grit * 0.4, x, y, 0.32);
    }
    return pick(ROCK, l, x, y, 0.38);
  });

  // Warm sunlit crest patches
  ovalL(68, 36, 14, 5, (x, y, u, v) => Math.hypot(u, v) < 0.85 ? pick(ROCK, 0.96 - Math.hypot(u, v) * 0.22, x, y, 0.25) : null);
  ovalL(92, 34, 10, 3.8, (x, y, u, v) => Math.hypot(u, v) < 0.85 ? pick(ROCK, 0.9 - Math.hypot(u, v) * 0.22, x, y, 0.25) : null);
  ovalL(35, 62, 9, 4, (x, y, u, v) => Math.hypot(u, v) < 0.8 ? pick(ROCK, 0.9 - Math.hypot(u, v) * 0.2, x, y, 0.25) : null);

  // Carved porous coral cavities (dark recessed pit + sunlit lower lip rim)
  for (const [px, py, r] of pores) {
    ovalL(px, py, r, r * 0.84, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d > 1) return null;
      if (v > 0.5 && d > 0.65) return ROCK[7];
      if (v < -0.35 && d > 0.5) return ROCK[1];
      return pick(ROCK, 0.08 + d * 0.22 + (v > 0 ? v * 0.35 : 0), x, y, 0.3);
    });
  }

  // Cut out the central arch hole cleanly
  for (let y = 60; y <= 128; y++) {
    for (let x = 44; x <= 120; x++) {
      if (inHole(x, y) < 1.0) {
        layer[y * N + x] = 0;
        holeMask[y * N + x] = 1;
      }
    }
  }
  commit(OUT_D, OUT_L);

  // Re-ensure inner arch upper/left bevel edge reads nicely thick & dimensional
  for (let y = 60; y <= 128; y++) {
    for (let x = 44; x <= 120; x++) {
      const d = inHole(x, y);
      if (holeMask[y * N + x]) {
        const dx = (x - hcx) / hrx;
        const dy = (y - hcy) / hry;
        // Inner rocky arch depth wall visible along top-left rim (leaves center transparent!)
        if (d > 0.72 && (dy < -0.22 || dx < -0.52 || dx > 0.68)) {
          const n = (fbm(x * 0.18, y * 0.18) - 0.5) * 0.14;
          const rimCol = d > 0.90 ? OUT_D : pick(ROCK, (dx < 0 && dy < 0 ? 0.16 : 0.36) + n, x, y, 0.3);
          baseBuf[y * N + x] = rimCol;
          holeMask[y * N + x] = 0;
        } else {
          baseBuf[y * N + x] = 0;
        }
      }
    }
  }

  // 2) Foreground rocky tide ledge cradling bottom of the arch pool
  polyL([
    [35, 125], [53, 115], [72, 120], [95, 118], [116, 120], [134, 128],
    [130, 141], [82, 144], [40, 140]
  ], (x, y) => {
    const n = fbm(x * 0.16 + 2, y * 0.16);
    if (y < 123 + Math.sin(x * 0.25) * 2.2) {
      return pick(MOSS, 0.85 - (y - 115) * 0.05 + (n - 0.5) * 0.2, x, y, 0.3);
    }
    const l = 0.62 - (y - 122) * 0.025 - (x - 82) * 0.004 + (n - 0.5) * 0.2;
    return pick(ROCK, l, x, y, 0.35);
  });
  // Small pit details & cute fossil spiral shell on ledge
  ovalL(58, 129, 3.0, 2.2, ROCK[1]);
  ovalL(108, 131, 3.4, 2.4, ROCK[0]);
  ovalL(91, 134, 2.4, 2.0, ROCK[1]);
  ovalL(68, 125, 4.2, 3.6, (x, y, u, v) => {
    const ang = Math.atan2(v, u);
    const r = Math.hypot(u, v);
    const spiral = Math.sin(r * 14 - ang) * 0.22;
    return pick(SHELL, 0.72 - u * 0.25 - v * 0.2 + spiral, x, y, 0.25);
  });
  commit(OUT_D, OUT_M);

  // 3) Branching rose-pink sea coral tufts clinging to the rock shoulders
  function drawCoral(bx, by, branches) {
    for (const br of branches) {
      segL(bx + br[0], by + br[1], bx + br[2], by + br[3], (x, y, t) => {
        return pick(CORAL, 0.36 + t * 0.56, x, y, 0.22);
      }, br[4]);
      ovalL(bx + br[2], by + br[3], br[4] * 0.62, br[4] * 0.62, CORAL[4]);
      setL(bx + br[2] - 0.5, by + br[3] - 0.5, CORAL[5]);
    }
    commit(OUT_D, rgb("#6b2630"));
  }
  drawCoral(116, 46, [
    [0, 4, 2, -10, 4.2], [1, -4, -6, -13, 3.4], [2, -4, 10, -14, 3.6],
    [7, -10, 14, -18, 2.6], [-4, -9, -9, -18, 2.4]
  ]);
  drawCoral(42, 54, [
    [0, 3, -4, -10, 4.0], [-2, -3, -11, -11, 3.2], [-2, -4, 4, -13, 2.8],
    [-8, -8, -14, -16, 2.4]
  ]);
  // Tiny barnacles on left flank
  for (const [bx, by] of [[24, 117], [28, 121], [139, 125]]) {
    ovalL(bx, by, 2.6, 2.0, SHELL[2]);
    setL(bx, by - 0.5, SHELL[0]);
  }
  commit(OUT_D, OUT_M);

  function pxW(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    work[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    work.set(baseBuf);

    // Animated glistening emerald tidal water inside the arch hole
    for (let y = 78; y <= 122; y++) {
      for (let x = 50; x <= 114; x++) {
        const i = y * N + x;
        if (!holeMask[i]) continue;
        const surf = 99.5 + Math.sin(x * 0.14 + ph) * 3.4 + Math.cos(x * 0.08 - ph * 2) * 1.6;
        if (y < surf) continue;
        const dy = y - surf;
        const dep = dy / 22;
        // Caustic light network dancing gently underwater
        const c1 = Math.sin(x * 0.25 - ph * 2 + y * 0.22);
        const c2 = Math.cos(x * 0.19 + ph + y * 0.3);
        const caustic = (c1 + c2) * 0.5;
        let col;
        if (dy < 1.8) {
          col = (x + Math.round(f * 0.4)) % 5 === 0 ? W : WATER[8];
        } else if (dy < 4.0) {
          col = caustic > 0.35 ? WATER[8] : WATER[6];
        } else {
          let l = 0.88 - dep * 0.72 + caustic * 0.16;
          if (x < 62 || x > 102) l -= 0.14;
          col = pick(WATER, l, x, y, 0.3);
          if (caustic > 0.78 && dep < 0.7) col = WATER[7];
          if (caustic > 0.90 && dep < 0.45) col = W;
        }
        work[i] = col;
      }
    }

    // Sparkling surface glints & gentle rising tide droplets
    const gx = 72 + Math.round(Math.sin(ph) * 11);
    const gy = Math.round(99.5 + Math.sin(gx * 0.14 + ph) * 3.4);
    for (let k = -2; k <= 2; k++) pxW(gx + k, gy, Math.abs(k) < 2 ? W : WATER[7]);
    pxW(gx, gy - 1, WATER[8]); pxW(gx, gy + 1, WATER[7]);

    const gx2 = 93 + Math.round(Math.cos(ph) * 8);
    const gy2 = Math.round(99.5 + Math.sin(gx2 * 0.14 + ph) * 3.4);
    pxW(gx2, gy2, W); pxW(gx2 + 1, gy2, WATER[8]);

    // Delicate splash droplets popping up inside the arch air space
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      if (t >= 20) continue;
      const p = t / 20;
      const dx = 68 + i * 14 + Math.sin(p * Math.PI + i) * 4;
      const dy = 97 - Math.sin(p * Math.PI) * 14;
      if (holeMask[Math.round(dy) * N + Math.round(dx)]) {
        pxW(dx, dy, WATER[8]);
        if (p > 0.2 && p < 0.8) pxW(dx, dy - 1, W);
      }
    }

    screen.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_limestone_arch_hi;
},
function(){
const electric_boot_hose_dryer_hi = (() => {
  // 二股ノズルの長靴用温風乾燥機　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const bodyBuf = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.3) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_D = rgb("#211f2b");
  const OUT_M = rgb("#3f3a47");
  const OUT_L = rgb("#69626b");
  const OUT_BL = rgb("#13284f");
  const CREAM = ramp("#6e6050", "#8f7e69", "#b3a28c", "#cfc1ad", "#e4dac9", "#f2ece0", "#faf6ee", "#ffffff");
  const BLUE = ramp("#0e2145", "#163569", "#214f94", "#306ec2", "#478ee0", "#73b2f2", "#a8d6ff", "#e0f2ff");
  const WARM = ramp("#8f290a", "#c44214", "#e8651e", "#ff912b", "#ffbc47", "#ffe27a", "#fff7c7");
  const DARK = ramp("#1f1a1f", "#332c33", "#4a414a", "#635863", "#857885");
  const METAL = ramp("#5b6673", "#8593a3", "#b4c2d1", "#e1ebf5", "#ffffff");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(dst, edgeD = OUT_D, edgeL = OUT_L) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N] && y < 126;
          dst[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function rrectL(x0, y0, w, h, rad, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < rad && j < rad) ok = (i - rad + 0.5) ** 2 + (j - rad + 0.5) ** 2 <= rad * rad;
        else if (i >= w - rad && j < rad) ok = (i - (w - rad - 0.5)) ** 2 + (j - rad + 0.5) ** 2 <= rad * rad;
        else if (i < rad && j >= h - rad) ok = (i - rad + 0.5) ** 2 + (j - (h - rad - 0.5)) ** 2 <= rad * rad;
        else if (i >= w - rad && j >= h - rad) ok = (i - (w - rad - 0.5)) ** 2 + (j - (h - rad - 0.5)) ** 2 <= rad * rad;
        if (ok) {
          const c = typeof fn === "function" ? fn(x0 + i, y0 + j, i / w, j / h) : fn;
          if (c) setL(x0 + i, y0 + j, c);
        }
      }
    }
  }

  // Build static cream dryer body (x=42..122, y=92..141, feet down to 146)
  const bx = 42, by = 92, bw = 80, bh = 50;

  // Rubber anti-slip feet
  rrectL(bx + 8, by + bh - 4, 15, 8, 3, (x, y, u, v) => pick(DARK, 0.65 - v * 0.45 - u * 0.15, x, y, 0.2));
  rrectL(bx + bw - 23, by + bh - 4, 15, 8, 3, (x, y, u, v) => pick(DARK, 0.62 - v * 0.45 - u * 0.2, x, y, 0.2));
  commit(bodyBuf, OUT_D, OUT_M);

  // Curved top carrying handle arch
  for (let i = 0; i <= 40; i++) {
    const a = Math.PI + (i / 40) * Math.PI;
    const hx = 82 + Math.cos(a) * 14.5;
    const hy = 93 + Math.sin(a) * 9.5;
    ovalL(hx, hy, 3.6, 3.4, (x, y, u, v) => pick(CREAM, 0.72 - u * 0.22 - v * 0.35, x, y, 0.2));
  }
  commit(bodyBuf, OUT_D, OUT_L);

  // Main appliance rounded cream casing with soft satin matte grain
  rrectL(bx, by, bw, bh, 12, (x, y, u, v) => {
    const grain = (hash2(x, y) - 0.5) * 0.045;
    let l = 0.86 - u * 0.26 - v * 0.36 + grain;
    // Soft molded top rim highlight
    if (v < 0.1 && u > 0.12 && u < 0.88) l += 0.14;
    if (v > 0.86) l -= (v - 0.86) * 1.4;
    // Subtle molded shadow under top hose collars
    if (v < 0.18 && (Math.abs(x - 60) < 13 || Math.abs(x - 104) < 13)) l -= 0.15;
    return pick(CREAM, l, x, y, 0.3);
  });
  // Soft top glossy bevel line
  for (let x = bx + 12; x <= bx + bw - 12; x++) {
    setL(x, by + 2, W);
    setL(x, by + 3, CREAM[6]);
  }
  // Recessed front control panel bezel
  rrectL(bx + 7, by + 11, bw - 14, 30, 6, (x, y, u, v) => {
    if (v < 0.08) return CREAM[2];
    if (v > 0.92) return CREAM[6];
    return pick(CREAM, 0.62 - u * 0.1 - v * 0.14, x, y, 0.24);
  });
  rrectL(bx + 9, by + 13, bw - 18, 26, 5, (x, y, u, v) => {
    const grain = (hash2(x, y) - 0.5) * 0.035;
    return pick(CREAM, 0.78 - u * 0.12 - v * 0.14 + grain, x, y, 0.22);
  });
  // Horizontal molded air intake louvers (deep dark inner cavities)
  for (let s = 0; s < 5; s++) {
    const ly = by + 17 + s * 4;
    rrectL(bx + 13, ly, 24, 2, 1, DARK[0]);
    for (let x = bx + 13; x <= bx + 36; x++) {
      setL(x, ly + 2, CREAM[6]);
      setL(x, ly - 1, CREAM[3]);
    }
  }
  // Chrome rim & blue center rotary timer dial (right side)
  const dcx = bx + 51, dcy = by + 27;
  for (let k = -4; k <= 4; k++) {
    const a = -Math.PI * 0.5 + k * 0.55;
    setL(dcx + Math.cos(a) * 11, dcy + Math.sin(a) * 11, DARK[2]);
  }
  ovalL(dcx, dcy, 8.8, 8.8, (x, y, u, v) => {
    const d = Math.hypot(u, v);
    if (d > 0.76) return pick(METAL, 0.78 - u * 0.35 - v * 0.35, x, y, 0.2);
    return pick(BLUE, 0.65 - u * 0.28 - v * 0.28, x, y, 0.22);
  });
  ovalL(dcx - 2, dcy - 2, 2.2, 1.8, BLUE[7]);
  // Two sturdy blue base hose collars on top of casing
  for (const cx of [60, 104]) {
    ovalL(cx, by + 1.5, 11.5, 5.2, (x, y, u, v) => pick(BLUE, 0.62 - u * 0.28 - v * 0.3, x, y, 0.25));
    ovalL(cx, by + 0.5, 8.4, 3.2, BLUE[0]);
  }
  commit(bodyBuf, OUT_D, OUT_L);

  function drawHose(p0, p1, p2, sway) {
    const steps = 22;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const it = 1 - t;
      const x = it * it * p0[0] + 2 * it * t * (p1[0] + sway) + t * t * p2[0];
      const y = it * it * p0[1] + 2 * it * t * p1[1] + t * t * p2[1];
      const isRib = (s % 2 === 0);
      const rad = isRib ? 10.2 : 8.4;
      ovalL(x, y, rad, rad * 0.88, (px, py, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const sheen = (Math.abs(u + 0.38) < 0.2 && isRib) ? 0.22 : 0;
        const baseL = isRib ? 0.58 : 0.26;
        return pick(BLUE, baseL + 0.38 * z - u * 0.24 - v * 0.16 + sheen, px, py, 0.28);
      });
    }
    // Flared nozzle boot-tip at top
    const nx = p2[0], ny = p2[1];
    ovalL(nx, ny, 13.0, 6.8, (px, py, u, v) => {
      const l = 0.65 - u * 0.26 - v * 0.35;
      return pick(BLUE, l, px, py, 0.25);
    });
    // Glowing warm amber outlet rim inside nozzle mouth
    ovalL(nx, ny - 1.5, 9.4, 3.6, (px, py, u, v) => pick(WARM, 0.72 - Math.abs(u) * 0.35 - v * 0.25, px, py, 0.2));
    ovalL(nx, ny - 1.5, 5.2, 2.0, WARM[6]);
    commit(main, OUT_BL, rgb("#2e5896"));
  }

  function pxM(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }

  function drawWarmStream(cx, cy, f, seed) {
    // Soft flowing orange-amber warm breeze ribbons rising from nozzle mouths (y=52 -> y=17)
    for (let strand = -1; strand <= 1; strand++) {
      const off = (f + seed * 8 + (strand + 1) * 8) % 24;
      const p = off / 24;
      const segLen = strand === 0 ? 22 : 17;
      const yStart = cy - 4 - p * 16;
      for (let k = 0; k < segLen; k++) {
        const u = k / segLen;
        if (p > 0.75 && u > 0.7) continue;
        const sway = Math.sin(u * 4.2 - f * Math.PI / 12 + strand * 1.35) * (3.2 + u * 2.2);
        const wx = cx + strand * (8.5 + p * 3.8) + sway;
        const wy = yStart - k * 1.35;
        if (wy < 15 || wy > cy) continue;
        const col = u < 0.24 ? WARM[6] : u < 0.56 ? WARM[5] : u < 0.82 ? WARM[3] : WARM[2];
        pxM(wx, wy, col);
        pxM(wx + 1, wy, u < 0.4 ? WARM[5] : WARM[3]);
        if (strand === 0 && u > 0.08 && u < 0.75) {
          pxM(wx - 1, wy, WARM[4]);
          pxM(wx, wy + 1, col);
        }
      }
    }
    // Small curling warm air highlight curls higher up for steady vertical span
    for (let i = 0; i < 2; i++) {
      const t = (f + seed * 12 + i * 24) % 48;
      if (t >= 34) continue;
      const p = t / 34;
      const sx = cx + (i === 0 ? -7 : 7) + Math.sin(p * 6.28 + seed) * 3;
      const sy = cy - 10 - p * 27;
      pxM(sx, sy, WARM[6]);
      pxM(sx + 1, sy, WARM[5]);
      pxM(sx, sy - 1, WARM[4]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 12;
    const ledOn = Math.sin(ph) > -0.2;
    main.fill(0);

    // Rising warm wind ribbons behind/above nozzles
    drawWarmStream(44, 52, f, 0);
    drawWarmStream(120, 52, f, 1);

    // Twin flexible ribbed blue hoses with subtle pulsing air sway
    drawHose([60, 91], [37, 78], [44, 56], Math.sin(ph) * 1.8);
    drawHose([104, 91], [127, 78], [120, 56], -Math.sin(ph + 1.1) * 1.8);

    // Composite cached cream body
    for (let i = 0; i < N * N; i++) {
      if (bodyBuf[i]) main[i] = bodyBuf[i];
    }

    // Animated dial pointer needle
    const dcx = bx + 51, dcy = by + 27;
    const ang = -1.1 + Math.sin(f * Math.PI / 24) * 0.25;
    for (let r = 0; r <= 6; r++) {
      pxM(dcx + Math.cos(ang) * r, dcy + Math.sin(ang) * r, r > 3 ? WARM[5] : W);
    }

    // Warm glowing power indicator LED jewel
    const lx = bx + 61, ly = by + 16;
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= 5) {
          pxM(lx + i, ly + j, ledOn ? (i <= 0 && j <= 0 ? WARM[6] : WARM[4]) : WARM[1]);
        }
      }
    }
    if (ledOn) {
      pxM(lx - 1, ly - 1, W);
      pxM(lx + 3, ly, WARM[3]);
      pxM(lx - 3, ly, WARM[3]);
      pxM(lx, ly - 3, WARM[3]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_boot_hose_dryer_hi;
},
function(){
const tin_windup_penguin_ski_hi = (() => {
  // スキーを滑るブリキのペンギン　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...arr) { return arr.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.28) {
    const b = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d;
    const f = (v < 0 ? 0 : v > 1 ? 1 : v) * (r.length - 1) + b;
    const i = f < 0 ? 0 : f >= r.length - 1 ? r.length - 1 : Math.round(f);
    return r[i];
  }

  const OUT_D = rgb("#16172b");
  const OUT_BL = rgb("#142b52");
  const OUT_SC = rgb("#52101c");
  const OUT_GD = rgb("#5e3b09");
  const TIN = ramp("#0a1838", "#10285c", "#193e85", "#2459ad", "#3878cf", "#5b9be8", "#8ec4ff", "#c9e6ff", "#f2f9ff");
  const WHITE = ramp("#8fa4bd", "#b3c4d9", "#d2e0ed", "#eaf2f8", "#f7fbff", "#ffffff");
  const SCARF = ramp("#4a0915", "#751424", "#a82030", "#d4333e", "#f05454", "#ff877d", "#ffc7be");
  const SKI = ramp("#6e4708", "#9c6b0e", "#c99416", "#ebbd24", "#ffdc45", "#fff082", "#fffbd1");
  const GOLD = ramp("#523007", "#7d4d0e", "#ad7117", "#d99a24", "#f7c443", "#ffe478", "#fff7bd");
  const BEAK = ramp("#691c08", "#993112", "#c94d1b", "#eb7228", "#ff9e4a", "#ffd08a");
  const W = rgb("#ffffff");

  function setL(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    layer[y * N + x] = c;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function commit(edgeD = OUT_D, edgeL = OUT_BL) {
    if (lx1 < lx0) return;
    for (let y = Math.max(6, ly0 - 1); y <= Math.min(N - 7, ly1 + 1); y++) {
      for (let x = Math.max(6, lx0 - 1); x <= Math.min(N - 7, lx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const lit = (layer[i + N] || layer[i + 1]) && !layer[i - N] && y < 118;
          main[i] = lit ? edgeL : edgeD;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) layer.fill(0, y * N + lx0, y * N + lx1 + 1);
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function ovalL(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1.0) continue;
      const sx = rx * Math.sqrt(1 - dy * dy);
      for (let x = Math.floor(cx - sx); x <= Math.ceil(cx + sx); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, dy) : fn;
        if (c) setL(x, y, c);
      }
    }
  }
  function polyL(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.005, Math.max(lo + 0.005, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) setL(x, y, c);
        }
      }
    }
  }
  function segL(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1.1) setL(x, y, typeof fn === "function" ? fn(x, y, t) : fn);
      else ovalL(x, y, w * 0.5, w * 0.5, (px, py) => typeof fn === "function" ? fn(px, py, t) : fn);
    }
  }

  function drawSki(xOff, yBase, isBack) {
    const x0 = 28 + xOff, y0 = yBase;
    polyL([
      [x0, y0 + 4],
      [x0 + 82, y0 + 4],
      [x0 + 99, y0 - 11],
      [x0 + 104, y0 - 6],
      [x0 + 85, y0 + 11],
      [x0, y0 + 11]
    ], (x, y) => {
      const v = (y - y0) / 11;
      if (y >= y0 + 9) return isBack ? SKI[0] : SKI[1];
      if (y <= y0 + 5 && x < x0 + 83) return isBack ? SKI[3] : SKI[5];
      return pick(SKI, (isBack ? 0.48 : 0.72) - v * 0.35, x, y, 0.25);
    });
    // Painted racing stripe along side of ski
    segL(x0 + 4, y0 + 7, x0 + 82, y0 + 7, isBack ? SCARF[1] : SCARF[3], 1.4);
    segL(x0 + 84, y0 + 3, x0 + 98, y0 - 9, SKI[6], 1.4);
    // Tinplate boot binding clip & brass rivets
    polyL([[x0 + 40, y0 - 1], [x0 + 62, y0 - 1], [x0 + 62, y0 + 5], [x0 + 40, y0 + 5]], (x, y) => {
      return y === y0 - 1 ? TIN[6] : TIN[isBack ? 1 : 2];
    });
    setL(x0 + 43, y0 + 2, GOLD[5]);
    setL(x0 + 59, y0 + 2, GOLD[5]);
    commit(OUT_GD, rgb("#9c7212"));
  }

  function pxM(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }

  function render(f) {
    const ph = f * Math.PI / 12; // 24-frame smooth stride cycle
    const stride = Math.sin(ph);
    const bob = Math.abs(Math.cos(ph)) * 3.2;
    const keyRot = Math.cos(f * Math.PI / 8); // Smooth 3D turning windup key

    const backX = Math.round(-stride * 9);
    const frontX = Math.round(stride * 9);

    // Back ski & tin ankle strut
    drawSki(backX + 4, 124, true);
    polyL([[81 + backX, 112 - bob], [91 + backX, 112 - bob], [90 + backX, 128], [80 + backX, 128]], (x, y) => {
      return pick(BEAK, 0.35 - (x - 81 - backX) * 0.03, x, y, 0.2);
    });
    commit(OUT_D, OUT_D);

    // Spinning brass butterfly windup key mounted on back
    const kx = 54, ky = Math.round(88 - bob);
    segL(kx + 2, ky, kx - 13, ky, (x, y) => pick(GOLD, 0.72 - (y - ky) * 0.14, x, y, 0.2), 5.2);
    ovalL(kx - 1, ky, 3.6, 5.2, GOLD[3]);
    const wingR = Math.max(3.5, Math.abs(keyRot) * 13.5);
    for (const side of [-1, 1]) {
      const wy = ky + side * wingR * 0.78;
      ovalL(kx - 20, wy, 7.6, Math.max(3.2, wingR * 0.76), (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (wingR > 6.5 && d < 0.44) return 0; // Authentic cutout hole!
        return pick(GOLD, 0.68 - u * 0.24 - v * 0.32, x, y, 0.24);
      });
      if (wingR > 4.5) setL(kx - 23, wy - 1.5, GOLD[6]);
    }
    setL(kx - 9, ky - 1.5, GOLD[6]);
    commit(OUT_GD, rgb("#a87019"));

    // Fluttering red knit scarf tail trailing behind
    const w1 = Math.sin(ph * 1.5) * 5.2;
    const w2 = Math.cos(ph * 1.5) * 4.4;
    const my = Math.round(62 - bob);
    polyL([
      [74, my], [48, my + 3 + w1 * 0.4], [24, my + 7 + w1],
      [27, my + 17 + w1], [50, my + 13 + w2 * 0.3], [74, my + 11]
    ], (x, y) => {
      const v = (y - my - w1 * 0.3) / 14;
      const rib = ((x + Math.round(y * 0.35)) & 1) ? 0.05 : -0.04;
      const stripe = ((x - my) % 14 < 5 && (x - my) % 14 >= 0);
      if (stripe) return pick(WHITE, 0.85 - v * 0.26 + rib, x, y, 0.22);
      return pick(SCARF, 0.78 - v * 0.42 + rib, x, y, 0.28);
    });
    // Knit fringe tassels along tail edge
    for (let i = 0; i < 4; i++) {
      const fy = my + 8 + w1 + i * 2.8;
      segL(24, fy, 17, fy + (i - 1.5) * 1.1, i % 2 === 0 ? SCARF[4] : WHITE[4], 1.6);
    }
    commit(OUT_SC, rgb("#9c2232"));

    // Glossy enameled royal-blue tinplate penguin torso
    const cx = 85, cy = Math.round(88 - bob);
    ovalL(cx, cy, 29, 30, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.22 + 0.66 * Math.max(0, -0.45 * u - 0.38 * v + 0.8 * z);
      // Enamel specular sheen strip on back shoulder
      if (u < -0.25 && u > -0.68 && v < -0.1 && v > -0.65) l += 0.28;
      return pick(TIN, l, x, y, 0.26);
    });
    // Lithographed ivory belly panel with soft painted bevel
    ovalL(cx + 11, cy + 3, 15.8, 22.8, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.34 + 0.68 * Math.max(0, -0.35 * u - 0.32 * v + 0.88 * z);
      if (Math.hypot(u, v) > 0.88) l -= 0.22;
      return pick(WHITE, l, x, y, 0.26);
    });
    // Stamped tinplate seam flange line & polished brass rivets
    segL(cx - 6, cy - 26, cx - 6, cy + 26, TIN[0], 1.2);
    segL(cx - 5, cy - 25, cx - 5, cy + 25, TIN[5], 0.9);
    for (const ry of [-15, 0, 14]) {
      ovalL(cx - 10, cy + ry, 2.0, 2.0, GOLD[4]);
      setL(cx - 10.5, cy + ry - 0.5, W);
    }
    // Curved crisp enamel highlight stroke
    segL(cx - 19, cy - 12, cx - 12, cy - 21, TIN[8], 2.0);
    setL(cx - 21, cy - 8, TIN[7]);
    commit(OUT_D, OUT_BL);

    // Glossy penguin head facing right
    const hx = 90, hy = Math.round(48 - bob);
    ovalL(hx, hy, 23, 21, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(TIN, 0.24 + 0.68 * Math.max(0, -0.42 * u - 0.5 * v + 0.76 * z), x, y, 0.26);
    });
    // Rounded glossy cheek patch
    ovalL(hx + 8, hy + 4, 11.4, 10.4, (x, y, u, v) => pick(WHITE, 0.86 - u * 0.24 - v * 0.34, x, y, 0.24));
    // Cute enamel button eye with bright crisp gloss glint
    ovalL(hx + 10.5, hy - 1, 4.8, 5.2, OUT_D);
    ovalL(hx + 10.5, hy - 1, 3.8, 4.2, rgb("#121a2e"));
    ovalL(hx + 9.2, hy - 2.6, 1.8, 1.8, W);
    setL(hx + 12.2, hy + 1.5, TIN[6]);
    // Strong tinplate forehead shine
    ovalL(hx - 7.5, hy - 10.5, 7.5, 3.4, (x, y, u, v) => Math.hypot(u, v) < 0.7 ? W : TIN[7]);
    commit(OUT_D, OUT_BL);

    // Sturdy painted orange tinplate beak
    polyL([
      [hx + 17, hy + 1],
      [hx + 40, hy + 9],
      [hx + 17, hy + 15]
    ], (x, y) => {
      const v = (y - (hy + 1)) / 14;
      return pick(BEAK, 0.86 - v * 0.65, x, y, 0.22);
    });
    segL(hx + 19, hy + 9, hx + 36, hy + 9, BEAK[0], 1.2);
    segL(hx + 19, hy + 4, hx + 31, hy + 7, BEAK[5], 1.1);
    commit(OUT_D, rgb("#9c4016"));

    // Cozy ribbed knit scarf collar
    ovalL(86, cy - 23, 25.5, 7.8, (x, y, u, v) => {
      const stripe = ((x - 58) % 12 < 4);
      const rib = (x & 1) ? 0.05 : -0.04;
      if (stripe) return pick(WHITE, 0.82 - v * 0.35 + rib, x, y, 0.2);
      return pick(SCARF, 0.76 - v * 0.42 - u * 0.14 + rib, x, y, 0.26);
    });
    commit(OUT_SC, rgb("#a82c38"));

    // Foreground articulated tin wing holding sleek ski pole
    const fx = 81, fy = Math.round(76 - bob);
    const swing = Math.round(stride * 8);
    // Silver ski pole & brass snow basket
    segL(fx - 5 - swing, fy + 10, 34 - swing, 128, (x, y) => {
      return x % 2 === 0 ? WHITE[5] : WHITE[2];
    }, 2.4);
    ovalL(38 - swing, 123, 7.2, 2.5, GOLD[3]);
    ovalL(34 - swing, 128, 1.5, 1.8, OUT_D);
    // Wing flapper with golden brass rivet pivot
    polyL([
      [fx, fy - 3],
      [fx - 19 + swing * 0.45, fy + 22],
      [fx - 4, fy + 26],
      [fx + 10, fy + 9]
    ], (x, y) => {
      const v = (y - fy) / 26;
      return pick(TIN, 0.82 - v * 0.46, x, y, 0.25);
    });
    ovalL(fx + 1, fy + 3, 3.0, 3.0, GOLD[5]);
    setL(fx, fy + 2, W);
    segL(fx - 12 + swing * 0.45, fy + 12, fx - 4 + swing * 0.4, fy + 5, TIN[8], 1.5);
    commit(OUT_D, OUT_BL);

    // Foreground leg strut & sunny yellow ski
    polyL([[77 + frontX, 114 - bob], [87 + frontX, 114 - bob], [86 + frontX, 134], [76 + frontX, 134]], (x, y) => {
      return pick(BEAK, 0.68 - (x - 77 - frontX) * 0.04, x, y, 0.22);
    });
    commit(OUT_D, rgb("#9c4016"));
    drawSki(frontX - 2, 130, false);

    // Crisp trailing sparkling snow puffs kicked up behind skis
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 3) % 12;
      if (t >= 9) continue;
      const p = t / 9;
      const sx = 24 - p * 11 + i * 3;
      const sy = 136 - p * 16 - (i & 1) * 5;
      pxM(sx, sy, W);
      pxM(sx + 1, sy, WHITE[3]);
      if (p < 0.5) {
        pxM(sx, sy - 1, WHITE[4]);
        pxM(sx - 1, sy, WHITE[2]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_windup_penguin_ski_hi;
}
]);
