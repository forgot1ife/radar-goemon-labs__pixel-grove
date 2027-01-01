window.pixelBatch("8801-16bit",[
function(){
const food_salmon_onigiri_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const rgbCache = {};
  function toU32(hex) {
    if (!hex) return 0;
    let v = rgbCache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgbCache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }

  function makeBuf() { return new Array(S * S).fill(null); }
  function put(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function poly(b, pts, fn) {
    let minY = S, maxY = 0, minX = S, maxX = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(b, x, y, typeof fn === "string" ? fn : fn(x, y));
      }
    }
  }
  function ell(b, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function stampOutline(dst, src, color, thick) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        let hit = false;
        for (let d = 1; d <= thick; d++) {
          if (src[i - d] || src[i + d] || src[i - d * S] || src[i + d * S]) { hit = true; break; }
        }
        if (hit) dst[i] = color;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  function hash(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  const riceRamp = ["#b5ac9f", "#cfc7bb", "#e6dfd3", "#f7f3ea", "#fffdf7"];
  const noriRamp = ["#121c18", "#1b2b24", "#294035", "#3d5949", "#587863"];
  const salmonRamp = ["#8f2820", "#be3e2e", "#e36044", "#f78361", "#ffaa88", "#ffd6bd"];

  const base = makeBuf();

  // Contact shadow plate-free grounding ellipse
  const shadow = makeBuf();
  ell(shadow, 34, 59, 23, 3.2, (x, y, u, v) => (u * u + v * v < 0.55 ? "#493d54" : "#6c5f78"));
  for (let i = 0; i < S * S; i++) if (shadow[i]) base[i] = shadow[i];

  // Plump rounded-triangle onigiri rice body
  const rice = makeBuf();
  function inRice(x, y) {
    // 3-corner rounded triangle with slight side bulge
    const cx = 34, cy = 40;
    const t = (y - 17) / 40; // 0 top .. 1 bottom
    if (t < 0 || t > 1) return false;
    const halfW = 6 + 21 * Math.pow(Math.min(1, t * 1.12), 0.78);
    // Round bottom corners smoothly
    const botTrim = t > 0.8 ? (t - 0.8) / 0.2 : 0;
    const w = halfW * (1 - 0.22 * botTrim * botTrim);
    // Round top crown
    const topDome = y < 23 ? (23 - y) / 6 : 0;
    const effW = w * Math.sqrt(Math.max(0, 1 - topDome * topDome * 0.45));
    return Math.abs(x - cx) <= effW;
  }
  for (let y = 16; y <= 59; y++) {
    for (let x = 8; x <= 60; x++) {
      if (!inRice(x, y)) continue;
      // 3D depth shading: right side slightly angled back
      const nx = (x - 31) / 24;
      const ny = (y - 31) / 24;
      let lum = 0.62 - 0.42 * nx - 0.28 * ny;
      // Subtle grain bumps
      const g = hash(Math.floor(x / 2) * 2 + (y & 2), Math.floor(y / 2));
      if (g > 0.72) lum += 0.14;
      else if (g < 0.2) lum -= 0.13;
      // Extra warm edge shadow near bottom
      if (y > 51) lum -= (y - 51) * 0.04;
      // Side dimple separation on right cheek
      if (x > 46) lum -= (x - 46) * 0.03;
      const idx = Math.max(0, Math.min(4, Math.floor(lum * 5)));
      put(rice, x, y, riceRamp[idx]);
    }
  }
  // Sculpted rice grain highlights on exposed upper flanks
  for (const [gx, gy] of [[24, 30], [27, 27], [22, 34], [40, 29], [43, 33], [19, 39], [46, 38], [26, 34], [39, 34], [15, 48], [52, 49]]) {
    put(rice, gx, gy, "#fffdf7");
    put(rice, gx + 1, gy, "#f7f3ea");
    put(rice, gx, gy + 1, "#cfc7bb");
  }
  stampOutline(base, rice, K, 1);

  // Inner outline groove where nori meets rice
  const nori = makeBuf();
  const noriMask = makeBuf();
  for (let y = 34; y <= 58; y++) {
    const wave = Math.round(Math.sin((y - 34) * 0.22) * 0.5);
    const leftEdge = 20 - Math.min(7, Math.floor((y - 34) * 0.3)) + wave;
    const rightEdge = 48 + Math.min(7, Math.floor((y - 34) * 0.3)) + wave;
    // Slight curved dip across front top edge
    const topY = 35 + Math.round(Math.pow((34 - 34) / 14, 2));
    for (let x = leftEdge; x <= rightEdge; x++) {
      const arch = Math.round(Math.pow((x - 34) / 18, 2) * 2.2);
      if (y < topY + arch) continue;
      if (!inRice(x, y) && y < 56) continue;
      if (y >= 57 && Math.abs(x - 34) > 20) continue;
      put(noriMask, x, y, "1");
      const nx = (x - 30) / 22;
      const ny = (y - 44) / 16;
      let lum = 0.52 - 0.34 * nx - 0.2 * ny;
      // Crispy roasted nori horizontal fiber streaks
      const fiber = hash(x, Math.floor(y / 2));
      const weave = (x + y * 3) % 7 === 0 ? -0.1 : 0;
      lum += (fiber - 0.5) * 0.22 + weave;
      // Top folded crisp lip highlight
      if (y === topY + arch) lum += 0.25;
      if (y === 56 || y === 57) lum -= 0.28;
      // Slight rounded fold shadow near bottom sides
      if (Math.abs(x - 34) > 15) lum -= 0.14;
      const idx = Math.max(0, Math.min(4, Math.floor(lum * 5)));
      put(nori, x, y, noriRamp[idx]);
    }
  }
  // Nori roasted dark seam specks
  for (let i = 0; i < 18; i++) {
    const sx = 20 + Math.floor(hash(i, 3) * 28);
    const sy = 38 + Math.floor(hash(i, 9) * 16);
    if (noriMask[sy * S + sx]) put(nori, sx, sy, i % 3 === 0 ? "#0e1713" : "#3d5949");
  }
  stampOutline(base, nori, "#100c14", 1);

  // Smoothly leave narrow rounded rice corners visible outside bottom nori edges
  for (let y = 49; y <= 57; y++) {
    for (let x = 11; x <= 57; x++) {
      if (!inRice(x, y)) continue;
      const dx = Math.abs(x - 34);
      if (dx > 15 + (57 - y) * 0.25 && y > 49) {
        const l = (x < 34 ? 0.72 : 0.54) - (y - 49) * 0.04;
        put(base, x, y, riceRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))]);
        put(noriMask, x, y, null);
      }
    }
  }

  // Recessed shadow pocket at peak for flaky grilled salmon
  const recess = makeBuf();
  ell(recess, 34, 24, 10.5, 6.2, "#8c7f73");
  for (let i = 0; i < S * S; i++) if (recess[i]) base[i] = recess[i];

  // Generous mound of flaky grilled salmon perched on top
  const salmon = makeBuf();
  poly(salmon, [
    [24, 26], [23, 21], [27, 17], [31, 15], [37, 16], [42, 19],
    [45, 24], [43, 28], [38, 30], [31, 30], [26, 29]
  ], (x, y) => {
    const nx = (x - 32) / 11;
    const ny = (y - 21) / 8;
    // Flaky diagonal striations
    const flake = Math.sin((x * 0.65 + y * 0.9)) * 0.16 + Math.sin((x * 1.4 - y * 0.5)) * 0.08;
    let lum = 0.62 - 0.28 * nx - 0.3 * ny + flake;
    // Crispy charred orange-brown edges
    if (y > 27 || x > 42) lum -= 0.16;
    return salmonRamp[Math.max(0, Math.min(5, Math.floor(lum * 6)))];
  });
  // Extra loose salmon flakes hugging the rice
  for (const [fx, fy, c] of [
    [26, 24, "#ffd6bd"], [27, 25, "#ffaa88"], [29, 21, "#fff0e6"], [33, 18, "#ffd6bd"],
    [34, 19, "#ffaa88"], [37, 22, "#f78361"], [38, 23, "#ffd6bd"], [32, 26, "#be3e2e"],
    [35, 26, "#8f2820"], [39, 27, "#8f2820"], [41, 22, "#be3e2e"], [28, 27, "#be3e2e"],
    [30, 17, "#fff0e6"], [31, 17, "#ffd6bd"], [35, 20, "#be3e2e"], [43, 25, "#5c1b16"],
    [25, 27, "#5c1b16"], [36, 17, "#5c1b16"]
  ]) put(salmon, fx, fy, c);
  stampOutline(base, salmon, "#3a1214", 1);

  // Outer silhouette safety outline in classic plum-dark
  const solid = makeBuf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#493d54" && base[i] !== "#6c5f78") solid[i] = "1";
  const finalBase = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) finalBase[i] = toU32(base[i]);
  const outlineCol = toU32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) finalBase[i] = outlineCol;
    }
  }

  // Animated nori pixels lookup
  const noriCoords = [];
  for (let y = 34; y <= 57; y++) {
    for (let x = 12; x <= 56; x++) {
      if (noriMask[y * S + x]) noriCoords.push([x, y, base[y * S + x]]);
    }
  }

  const steamEdge = toU32("#9d95ba");
  const steamCore = toU32("#f7f9ff");
  const sheenA = toU32("#6f997e");
  const sheenB = toU32("#b5dbb8");
  const glintW = toU32("#ffffff");
  const glintY = toU32("#ffe88a");

  function drawSteam(buf, x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + phase * 5) % 14 >= 9) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.45 - f * Math.PI / 24 + phase) * 2.1);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!buf[idx]) buf[idx] = steamEdge;
      }
    }
    for (const [sx, sy] of pts) buf[sy * S + sx] = steamCore;
  }

  function star(buf, x, y, r, col) {
    if (r < 0) return;
    buf[y * S + x] = glintW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : glintW;
      buf[y * S + x - k] = c;
      buf[y * S + x + k] = c;
      buf[(y - k) * S + x] = c;
      buf[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(finalBase);

    // Glossy sheen sweep across roasted nori
    const sweep = (f % 24) * 2.6 - 10;
    for (const [x, y] of noriCoords) {
      const d = (x - 18) + (y - 38) * 0.7 - sweep;
      if (d >= 0 && d < 2.2) out[y * S + x] = sheenB;
      else if (d >= 2.2 && d < 4.4) out[y * S + x] = sheenA;
    }

    // Subtle salmon warm oil twinkle + rising steam
    const t1 = (f - 6 + 48) % 48;
    if (t1 < 8) star(out, 31, 18, [0, 1, 2, 2, 1, 1, 0, 0][t1], glintY);
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 8) star(out, 41, 44, [0, 1, 2, 3, 2, 1, 0, 0][t2], glintY);

    // Rising cozy steam curls (stay well inside top margin y >= 5)
    drawSteam(out, 21, 19, 12, f, 0);
    drawSteam(out, 35, 13, 8, f, 2);
    drawSteam(out, 47, 21, 12, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_salmon_onigiri_16bit;
},
function(){
const food_tuna_mayo_onigiri_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function hsh(x, y) {
    const s = Math.sin(x * 91.7 + y * 241.3) * 19483.23;
    return s - Math.floor(s);
  }
  function layer(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const riceRamp = ["#b2a99c", "#cdc5b8", "#e8e1d5", "#f7f3eb", "#fffef8"];
  const noriRamp = ["#0e1217", "#192028", "#26323c", "#3a4a57", "#526878"];
  const mayoRamp = ["#c9bba2", "#e3d6bc", "#f5ebd4", "#fdf8ea", "#ffffff"];
  const tunaRamp = ["#9e6c54", "#bd876c", "#dba688", "#efc2a6"];

  const base = buf();
  ell(base, 34, 59, 25, 3.3, (x, y, u, v) => (u * u + v * v < 0.5 ? "#463b52" : "#6b5f78"));

  // Slightly wider plump convenience-style wrapped onigiri with exposed rice shoulders
  function inBody(x, y) {
    const t = (y - 18) / 39;
    if (t < 0 || t > 1) return false;
    const hw = 7 + 23 * Math.pow(Math.min(1, t * 1.15), 0.72);
    const roundBot = t > 0.82 ? (t - 0.82) / 0.18 : 0;
    const w = hw * (1 - 0.25 * roundBot * roundBot);
    const topRound = y < 23 ? (23 - y) / 5 : 0;
    return Math.abs(x - 34) <= w * Math.sqrt(Math.max(0, 1 - topRound * topRound * 0.4));
  }

  const rice = buf();
  for (let y = 18; y <= 58; y++) {
    for (let x = 6; x <= 62; x++) {
      if (!inBody(x, y)) continue;
      const nx = (x - 31) / 26, ny = (y - 31) / 22;
      let lum = 0.68 - 0.36 * nx - 0.25 * ny;
      const g = hsh(Math.floor(x / 2), Math.floor((y + (x & 2)) / 2));
      lum += g > 0.72 ? 0.14 : g < 0.2 ? -0.14 : 0;
      px(rice, x, y, riceRamp[Math.max(0, Math.min(4, Math.floor(lum * 5)))]);
    }
  }
  for (const [gx, gy] of [[22, 27], [25, 23], [43, 25], [46, 29], [16, 42], [51, 43]]) {
    px(rice, gx, gy, "#fffef8"); px(rice, gx + 1, gy + 1, "#cdc5b8");
  }
  layer(base, rice, K);

  // High glossy black-charcoal nori wrapping lower 3/4 with V-pocket opening at top
  const nori = buf();
  const noriMask = buf();
  for (let y = 26; y <= 58; y++) {
    for (let x = 6; x <= 62; x++) {
      if (!inBody(x, y)) continue;
      const dx = Math.abs(x - 34);
      // Exposed rice corners at top-left/right and curved V-opening for tuna mayo
      if (y < 36 && dx > 14 + (y - 26) * 0.6) continue;
      if (y < 36 && dx < 11 - (y - 26) * 0.35) continue;
      // Slight rounded corners at the bottom left/right so tiny white tips peek out
      if (y > 49 && dx > 21 - (y - 49) * 0.45) continue;
      putNori: {
        noriMask[y * S + x] = "1";
        const nx = (x - 30) / 24, ny = (y - 42) / 16;
        let lum = 0.5 - 0.32 * nx - 0.16 * ny;
        const grain = hsh(x, Math.floor(y / 2));
        lum += (grain - 0.5) * 0.18;
        if ((x + y * 2) % 9 === 0) lum -= 0.08;
        // Crisp folded horizontal ridge highlights near bottom seam
        if (y === 55) lum += 0.18;
        if (y === 56 || y === 57) lum -= 0.25;
        if (y === 36 && dx < 11) lum += 0.22;
        px(nori, x, y, noriRamp[Math.max(0, Math.min(4, Math.floor(lum * 5)))]);
      }
    }
  }
  layer(base, nori, "#0d0b14");

  // White pocket rim under the tuna-mayo bulge
  const innerRim = buf();
  ell(innerRim, 34, 30, 12.5, 4.5, "#d8cfbe");
  for (let i = 0; i < S * S; i++) if (innerRim[i]) base[i] = innerRim[i];

  // Outer plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#463b52" && base[i] !== "#6b5f78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const noriPixels = [];
  for (let y = 26; y <= 57; y++) {
    for (let x = 8; x <= 60; x++) {
      if (noriMask[y * S + x]) noriPixels.push([x, y]);
    }
  }

  // Draw creamy plump tuna mayo dollop (animatable jiggle!)
  function drawTunaMayo(target, dy, sq) {
    const tmp = buf();
    const rx = 12.2 + sq * 0.6;
    const ry = 8.4 - sq * 0.4;
    const cy = 24 + dy;
    // Lower creamy bulge + upper swirled peak
    ell(tmp, 34, cy + 2.5, rx, ry * 0.72, (x, y, u, v) => {
      const l = 0.62 - 0.3 * u - 0.32 * v + (hsh(x, y) - 0.5) * 0.08;
      return mayoRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
    });
    ell(tmp, 33, cy - 1.5, rx * 0.76, ry * 0.76, (x, y, u, v) => {
      const l = 0.68 - 0.28 * u - 0.34 * v;
      return mayoRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
    });
    ell(tmp, 34, cy - 6, 4.6, 3.2, (x, y, u, v) => {
      const l = 0.74 - 0.25 * u - 0.35 * v;
      return mayoRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
    });
    // Shredded rosy-tan tuna chunks nestled inside the creamy mayo
    const chunks = [
      [28, cy + 3, 2.8, 1.8], [38, cy + 4, 3.0, 1.9], [31, cy - 1, 2.4, 1.5],
      [36, cy - 3, 2.3, 1.6], [33, cy + 5, 2.2, 1.3], [41, cy + 1, 2.0, 1.4],
      [26, cy + 0, 1.9, 1.3]
    ];
    for (const [cx, cy2, crx, cry] of chunks) {
      ell(tmp, cx, cy2, crx, cry, (x, y, u, v) => {
        const l = 0.55 - 0.3 * u - 0.3 * v;
        return tunaRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      });
    }
    // Tiny cracked black pepper + vivid green scallion micro-flecks
    px(tmp, 30, cy + 2, "#382e2a");
    px(tmp, 35, cy + 1, "#382e2a");
    px(tmp, 33, cy - 4, "#4b9644");
    px(tmp, 34, cy - 4, "#74c45c");
    px(tmp, 39, cy + 2, "#4b9644");
    // Glossy creamy specular highlight
    px(tmp, 31, cy - 6, "#ffffff");
    px(tmp, 30, cy - 5, "#ffffff");
    px(tmp, 29, cy - 4, "#fdf8ea");
    px(tmp, 25, cy + 2, "#ffffff");
    px(tmp, 26, cy + 1, "#ffffff");

    // Stamp with dark warm outline onto target
    for (let y = 10; y <= 38; y++) {
      for (let x = 18; x <= 50; x++) {
        const i = y * S + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) target[i] = K32;
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) target[i] = u32(tmp[i]);
  }

  const sEdge = u32("#9991b8"), sCore = u32("#f7f8ff");
  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.42 - f * Math.PI / 24 + ph) * 2.0);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 2 === 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!target[(sy + dy) * S + (sx + dx)]) target[(sy + dy) * S + (sx + dx)] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  const glW = u32("#ffffff"), glY = u32("#ffe885");
  const sh1 = u32("#6c8294"), sh2 = u32("#b4cbd9");

  function star(target, x, y, r) {
    if (r < 0) return;
    target[y * S + x] = glW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? glY : glW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Subtle sheen band sweeping diagonally across dark nori
    const sw = (f % 24) * 2.8 - 12;
    for (const [x, y] of noriPixels) {
      const d = (x - 14) * 0.8 + (y - 30) * 0.7 - sw;
      if (d >= 0 && d < 2.1) out[y * S + x] = sh2;
      else if (d >= 2.1 && d < 4.2) out[y * S + x] = sh1;
    }

    // Creamy tuna mayo gentle jiggle/bounce
    const wave = Math.sin(f * Math.PI / 12);
    const dy = wave > 0.55 ? -1 : 0;
    const sq = wave > 0.2 ? 0 : wave < -0.5 ? 1 : 0;
    drawTunaMayo(out, dy, sq);

    // Glints & cozy rising steam
    const tA = (f - 10 + 48) % 48;
    if (tA < 8) star(out, 28, 17 + dy, [0, 1, 2, 3, 2, 1, 0, 0][tA]);
    const tB = (f - 32 + 48) % 48;
    if (tB < 7) star(out, 45, 45, [0, 1, 2, 2, 1, 0, 0][tB]);

    steam(out, 19, 24, 13, f, 0);
    steam(out, 49, 25, 13, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tuna_mayo_onigiri_16bit;
},
function(){
const food_fried_karaage_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function hsh(x, y) {
    const s = Math.sin(x * 131.7 + y * 297.1) * 32419.7;
    return s - Math.floor(s);
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const plateRim = ["#8d9fb5", "#bac8d6", "#dee6ee", "#f4f7fa", "#ffffff"];
  const cobalt = "#2c4c84";
  const fryRamp = ["#592710", "#874118", "#ba6420", "#e38f2e", "#f7be4a", "#ffe78f"];
  const cabRamp = ["#285e2a", "#448a3a", "#74bd50", "#b2e37d"];
  const lemRamp = ["#c98810", "#ebaf1e", "#ffd43c", "#fff080", "#fff9cc"];

  const base = buf();
  ell(base, 34, 58, 25, 3.8, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5f7a"));

  // Small Japanese ceramic dish with cobalt-indigo rim accent
  const plate = buf();
  ell(plate, 34, 46, 26, 12.5, (x, y, u, v) => {
    const l = 0.58 - 0.25 * u - 0.45 * v;
    return plateRim[Math.max(0, Math.min(4, Math.floor(l * 5)))];
  });
  // Underside curve foot shading
  ell(plate, 34, 44, 26, 11.2, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.84) return (Math.round(x * 0.4 + y * 0.3) % 3 === 0 ? cobalt : "#dee6ee");
    if (d > 0.72) return "#b3c2d1";
    const l = 0.72 - 0.2 * u - 0.18 * v;
    return plateRim[Math.max(0, Math.min(4, Math.floor(l * 5)))];
  });
  // Soft contact shadows under cabbage & karaage on plate
  ell(plate, 31, 44, 17, 6.2, "#8f9cae");
  ell(plate, 45, 47, 8, 3.8, "#94a0b0");
  stamp(base, plate, K);

  // Shredded green cabbage mound tucked at back-left
  const cab = buf();
  ell(cab, 20, 34, 11, 7.5, (x, y, u, v) => {
    const rib = Math.sin(x * 0.9 - y * 0.7) * 0.25;
    const l = 0.52 - 0.25 * u - 0.32 * v + rib;
    return cabRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
  });
  ell(cab, 15, 37, 6, 4.5, (x, y, u, v) => cabRamp[Math.max(0, Math.min(3, Math.floor((0.6 - 0.3 * v + Math.sin(x + y) * 0.2) * 4)))]);
  stamp(base, cab, "#1b3d20");

  // Helper to sculpt bumpy craggy crispy karaage piece
  function drawKaraage(cx, cy, rx, ry, seed) {
    const k = buf();
    const bumps = [];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + seed * 0.7;
      bumps.push([
        cx + Math.cos(ang) * rx * (0.65 + hsh(i, seed) * 0.28),
        cy + Math.sin(ang) * ry * (0.65 + hsh(seed, i) * 0.28),
        3.2 + hsh(i + 5, seed) * 2.2
      ]);
    }
    for (let y = Math.floor(cy - ry - 5); y <= Math.ceil(cy + ry + 5); y++) {
      for (let x = Math.floor(cx - rx - 5); x <= Math.ceil(cx + rx + 5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        let hit = u * u + v * v <= 1;
        if (!hit) {
          for (const [bx, by, br] of bumps) {
            if ((x - bx) * (x - bx) + (y - by) * (y - by) <= br * br) { hit = true; break; }
          }
        }
        if (!hit) continue;
        // Crispy craggy batter noise + directional shading
        const ridge = Math.sin((x + seed * 3) * 0.75) * Math.cos((y - seed) * 0.85) * 0.22;
        const crack = hsh(x + seed * 7, y) - 0.5;
        let lum = 0.58 - 0.32 * u - 0.38 * v + ridge + crack * 0.24;
        // Crisp darker crevices along bottom edge
        if (v > 0.55) lum -= 0.16;
        // Hot golden ridge highlights
        if (u < 0.1 && v < 0.1 && crack > 0.22) lum += 0.2;
        px(k, x, y, fryRamp[Math.max(0, Math.min(5, Math.floor(lum * 6)))]);
      }
    }
    // Hand-placed crunchy batter nubs
    for (let i = 0; i < 6; i++) {
      const gx = Math.round(cx + (hsh(i, seed + 11) - 0.5) * rx * 1.4);
      const gy = Math.round(cy + (hsh(seed + 13, i) - 0.55) * ry * 1.2);
      px(k, gx, gy, "#ffe78f");
      px(k, gx + 1, gy + 1, "#592710");
    }
    stamp(base, k, "#3b170b");
  }

  // Three piled pieces: back-left, back-right, hero front-center
  drawKaraage(27, 29, 9.5, 7.6, 1);
  drawKaraage(40, 32, 9.2, 7.4, 2);
  drawKaraage(31, 41, 10.6, 8.2, 3);

  // Bright yellow wedge of fresh lemon perched front-right
  const lem = buf();
  for (let y = 37; y <= 50; y++) {
    for (let x = 39; x <= 54; x++) {
      const dx = x - 46.5, dy = y - 40.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dy < -1 || dist > 8.6) continue;
      // Rotate wedge slightly downward-right
      if (dx * 0.25 + dy < -0.5) continue;
      if (dist > 6.8) {
        // Bright lemon rind
        px(lem, x, y, dy > 5 ? "#c98810" : "#ebaf1e");
      } else if (dist > 5.7) {
        // White pith ring
        px(lem, x, y, "#fff7df");
      } else {
        // Citrus pulp segments
        const ang = Math.atan2(dy, dx);
        const seg = Math.abs(Math.sin(ang * 4.5));
        if (seg < 0.16 && dist > 1.2) px(lem, x, y, "#fff9cc");
        else {
          const l = 0.65 - dist * 0.04 + seg * 0.18;
          px(lem, x, y, lemRamp[Math.max(1, Math.min(4, Math.floor(l * 5)))]);
        }
      }
    }
  }
  stamp(base, lem, "#42270d");

  // Clean dark outer silhouette outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5f7a") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const glW = u32("#ffffff"), glY = u32("#ffea82"), glL = u32("#d8f6ff");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.45 - f * Math.PI / 24 + ph) * 2.0);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  function star(target, x, y, r, col) {
    if (r < 0) return;
    target[y * S + x] = glW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : glW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Glistening lemon juice droplet pulsing & sparkling on wedge rim
    const lt = f % 24;
    if (lt < 18) {
      const dropY = 47 + Math.min(3, Math.floor(lt / 6));
      const dropCol = lt < 12 ? glL : glY;
      out[(dropY - 1) * S + 49] = u32("#3f2e3a");
      out[dropY * S + 49] = dropCol;
      if (lt < 10) out[(dropY + 1) * S + 49] = glW;
    }

    // Crisp hot karaage oil sparkles
    const tA = (f - 4 + 48) % 48;
    if (tA < 8) star(out, 27, 25, [0, 1, 2, 2, 1, 1, 0, 0][tA], glY);
    const tB = (f - 26 + 48) % 48;
    if (tB < 8) star(out, 36, 39, [0, 1, 2, 3, 2, 1, 0, 0][tB], glY);
    const tC = (f - 16 + 48) % 48;
    if (tC < 7) star(out, 51, 41, [0, 1, 2, 2, 1, 0, 0][tC], glL);

    // Warm rising steam curls
    steam(out, 24, 21, 13, f, 0);
    steam(out, 36, 22, 14, f, 2);
    steam(out, 46, 25, 11, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_karaage_16bit;
},
function(){
const food_ginger_pork_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function hsh(x, y) {
    const s = Math.sin(x * 73.1 + y * 191.9) * 28471.3;
    return s - Math.floor(s);
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const plateRamp = ["#9aa8ba", "#c2ced9", "#e4ebf2", "#f7f9fc", "#ffffff"];
  const cabRamp = ["#357330", "#5ca842", "#94d466", "#d2f0a8"];
  const tomRamp = ["#751420", "#b8242c", "#e8443c", "#ff7f68", "#ffc2b5"];
  const porkRamp = ["#42170e", "#6e2918", "#a1431e", "#d46c2c", "#f09c46", "#ffd482"];
  const fatRamp = ["#c99878", "#e8c4a5", "#fae5cf"];
  const onionRamp = ["#804e20", "#bd8138", "#e6b868", "#fae0a2"];

  const base = buf();
  ell(base, 34, 57, 26, 4.0, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Wide white diner plate
  const plate = buf();
  ell(plate, 34, 44, 27, 13.5, (x, y, u, v) => {
    const l = 0.55 - 0.22 * u - 0.45 * v;
    return plateRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
  });
  ell(plate, 34, 42, 27, 12.2, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.8) return v > 0.3 ? "#c2ced9" : "#f7f9fc";
    if (d > 0.72) return "#b0becf";
    return plateRamp[Math.max(2, Math.min(4, Math.floor((0.75 - 0.15 * u - 0.2 * v) * 5)))];
  });
  // Glossy ginger-soy sauce pool beneath pork slices
  ell(plate, 38, 43, 15.5, 6.8, (x, y, u, v) => {
    const d = u * u + v * v;
    return d < 0.5 ? "#521d0e" : "#80341a";
  });
  stamp(base, plate, K);

  // Shredded cabbage mound back-left
  const cab = buf();
  ell(cab, 21, 33, 12.5, 8.8, (x, y, u, v) => {
    const strand = Math.sin((x * 0.75 + y * 0.95)) * 0.28 + Math.cos(x * 1.1 - y * 0.4) * 0.14;
    const l = 0.5 - 0.25 * u - 0.32 * v + strand;
    return cabRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
  });
  stamp(base, cab, "#1d4020");

  // Glossy bright red cherry tomato nestled front-left
  const tom = buf();
  ell(tom, 19, 44, 6.0, 5.4, (x, y, u, v) => {
    const l = 0.58 - 0.36 * u - 0.4 * v;
    return tomRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
  });
  px(tom, 17, 41, "#ffffff"); px(tom, 18, 41, "#ffc2b5"); px(tom, 16, 42, "#ff7f68");
  // Cute green calyx star
  for (const [cx, cy] of [[19, 39], [18, 40], [20, 40], [17, 39], [21, 39], [19, 38]]) {
    px(tom, cx, cy, cy === 38 ? "#5ca842" : "#2e6b2c");
  }
  stamp(base, tom, "#3a0e18");

  // Caramelized sautéed onion ribbons
  const on = buf();
  ell(on, 36, 30, 12, 4.2, (x, y, u, v) => {
    const rib = Math.sin(x * 0.65 - y * 0.9) * 0.22;
    return onionRamp[Math.max(0, Math.min(3, Math.floor((0.55 - 0.2 * u + rib) * 4)))];
  }, 0.2);
  stamp(base, on, "#42210e");

  // Three overlapping glazed pork loin slices
  const glazeCoords = [];
  function porkSlice(cx, cy, rx, ry, ang, seed) {
    const p = buf();
    ell(p, cx, cy, rx, ry, (x, y, u, v) => {
      // Curved fat ribbon along upper edge
      const fatBand = v < -0.52 + Math.sin(u * 3 + seed) * 0.1;
      const marble = Math.sin((x + y * 0.8 + seed * 3) * 0.7) * 0.15;
      const n = (hsh(x, y + seed) - 0.5) * 0.16;
      if (fatBand) {
        const fl = 0.68 - 0.28 * u - 0.3 * v;
        return fatRamp[Math.max(0, Math.min(2, Math.floor(fl * 3)))];
      }
      let lum = 0.56 - 0.34 * u - 0.32 * v + marble + n;
      // Seared caramelized dark border
      if (u * u + v * v > 0.74 && u > -0.2) lum -= 0.26;
      if (u * u + v * v < 0.35 && lum > 0.42) glazeCoords.push([x, y]);
      return porkRamp[Math.max(0, Math.min(5, Math.floor(lum * 6)))];
    }, ang);
    stamp(base, p, "#30110c");
  }

  porkSlice(34, 33, 12.2, 6.2, -0.35, 1);
  porkSlice(43, 38, 12.4, 6.2, -0.22, 2);
  porkSlice(36, 44, 13.0, 6.0, -0.14, 3);

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const sEdge = u32("#968eb5"), sCore = u32("#f7f9ff");
  const shGold = u32("#ffe49e"), shHot = u32("#fff8dc"), glW = u32("#ffffff"), glY = u32("#ffe37d");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 5) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.45 - f * Math.PI / 24 + ph) * 2.1);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  function star(target, x, y, r) {
    if (r < 0) return;
    target[y * S + x] = glW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? glY : glW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Sweeping teriyaki glaze shimmer across pork loin
    const sw = (f % 24) * 2.2 - 8;
    for (const [x, y] of glazeCoords) {
      const d = (x - 26) + (y - 30) * 0.8 - sw;
      if (d >= 0 && d < 1.6) out[y * S + x] = shHot;
      else if (d >= 1.6 && d < 3.4) out[y * S + x] = shGold;
    }

    const tA = (f - 8 + 48) % 48;
    if (tA < 8) star(out, 39, 36, [0, 1, 2, 3, 2, 1, 0, 0][tA]);
    const tB = (f - 30 + 48) % 48;
    if (tB < 7) star(out, 17, 41, [0, 1, 2, 2, 1, 0, 0][tB]);

    steam(out, 27, 25, 13, f, 0);
    steam(out, 39, 27, 14, f, 2);
    steam(out, 49, 30, 11, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_ginger_pork_16bit;
},
function(){
const food_pork_miso_soup_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const lacRamp = ["#120c14", "#211626", "#38273e", "#594361", "#7a6382"];
  const rimRed = ["#66141d", "#9e2026", "#d13b34", "#f06854"];
  const brothRamp = ["#593319", "#7d4c26", "#a66d3b", "#c99259", "#deb37e"];

  const base = buf();
  ell(base, 34, 59, 17, 3.0, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Pedestal foot ring of classic lacquerware bowl
  const foot = buf();
  for (let y = 52; y <= 58; y++) {
    const hw = 11.5 + (y - 52) * 0.15;
    for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
      const nx = (x - 34) / hw;
      const lum = 0.45 - 0.35 * nx - (y === 52 ? 0.25 : 0);
      px(foot, x, y, lacRamp[Math.max(0, Math.min(4, Math.floor(lum * 5)))]);
    }
  }
  stamp(base, foot, K);

  // Curved deep black lacquerware bowl body
  const bowl = buf();
  for (let y = 28; y <= 54; y++) {
    const t = (y - 28) / 26;
    const hw = 24.5 * Math.sqrt(Math.max(0.22, 1 - Math.pow(t, 2.05) * 0.8));
    for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
      const nx = (x - 34) / hw;
      let lum = 0.42 - 0.35 * nx - 0.12 * t;
      // Sleek vertical glossy lacquer highlight arc on left cheek
      if (nx > -0.7 && nx < -0.45 && t > 0.15 && t < 0.72) lum += 0.45;
      // Curved gold lacquer accent band following the bowl contour
      const bandY = Math.round(43 + 4.0 * Math.sqrt(Math.max(0, 1 - nx * nx)));
      if (y === bandY && Math.abs(nx) < 0.92) { px(bowl, x, y, nx > 0.3 ? "#8c5c1e" : "#dba03d"); continue; }
      px(bowl, x, y, lacRamp[Math.max(0, Math.min(4, Math.floor(lum * 5)))]);
    }
  }
  // Vermilion red inner rim visible at top ellipse
  ell(bowl, 34, 30, 24.2, 9.6, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.82) return v < 0 ? "#d13b34" : "#9e2026";
    if (d > 0.72) return "#66141d";
    return brothRamp[Math.max(0, Math.min(4, Math.floor((0.55 - 0.15 * u - 0.25 * v) * 5)))];
  });
  // Thin bright red lacquer edge highlight
  ell(bowl, 34, 30, 24.5, 9.9, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.9 && d <= 1) return v < -0.1 ? "#f06854" : "#9e2026";
    return null;
  });
  stamp(base, bowl, K);

  // Hearty tonjiru ingredients sculpted cleanly in the broth
  const ing = buf();
  // Quarter-moon daikon radish slices
  function daikon(cx, cy, r, ang) {
    ell(ing, cx, cy, r, r * 0.72, (x, y, u, v) => {
      if (v > 0.18) return null;
      return u < -0.2 ? "#fff9ed" : "#dfd2bd";
    }, ang);
  }
  daikon(24, 30, 5.8, -0.3);
  daikon(44, 32, 5.2, 0.4);

  // Bright orange fan-cut carrot slices
  function carrot(cx, cy, rx, ry, ang) {
    ell(ing, cx, cy, rx, ry, (x, y, u, v) => {
      const l = 0.65 - 0.3 * u - 0.35 * v;
      return l > 0.68 ? "#ffae61" : l > 0.4 ? "#ed7226" : "#b54116";
    }, ang);
  }
  carrot(33, 27, 4.6, 3.2, 0.2);
  carrot(21, 34, 3.6, 2.5, -0.5);
  carrot(41, 28, 3.5, 2.4, 0.3);

  // Earthy brown burdock (gobou) ribbons
  ell(ing, 29, 34, 4.2, 1.8, (x, y, u) => (u < 0 ? "#8a5e40" : "#543522"), -0.4);
  ell(ing, 39, 35, 3.8, 1.7, (x, y, u) => (u < 0 ? "#a17252" : "#5c3923"), 0.35);

  // Tender curled pork slices
  ell(ing, 35, 31, 5.2, 2.8, (x, y, u, v) => (v < -0.25 ? "#e6a796" : u > 0.3 ? "#803e34" : "#bf6f5e"), -0.25);
  ell(ing, 27, 31, 3.8, 2.1, (x, y, u, v) => (v < -0.15 ? "#f2c2b2" : "#9c4f42"), 0.3);

  stamp(base, ing, "#3d1e14");

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const gDark = u32("#235728"), gMid = u32("#4ea140"), gLight = u32("#9ae070"), gHole = u32("#d8f5c1");
  const oilC = u32("#f0cc8b"), oilW = u32("#fff7df");
  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");

  function negi(target, x, y) {
    // Crisp hollow ring of sliced green onion
    for (const [dx, dy] of [[-1, 0], [0, -1], [1, -1], [2, 0], [1, 1], [0, 1]]) {
      target[(y + dy) * S + (x + dx)] = dy < 0 ? gLight : gMid;
    }
    target[y * S + x] = gHole;
    target[y * S + x + 1] = gDark;
  }

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.42 - f * Math.PI / 24 + ph) * 2.2);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 2 === 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Floating green negi rings gently bobbing
    const bob1 = Math.round(Math.sin(f * Math.PI / 12));
    const bob2 = Math.round(Math.sin(f * Math.PI / 12 + 2.1));
    const bob3 = Math.round(Math.sin(f * Math.PI / 12 + 4.2));
    negi(out, 29, 27 + (bob1 > 0 ? 1 : 0));
    negi(out, 36, 33 + (bob2 > 0 ? 1 : 0));
    negi(out, 45, 29 + (bob3 > 0 ? 1 : 0));
    negi(out, 22, 32 + (bob2 < 0 ? 1 : 0));

    // Glistening broth oil droplets gently pulsing
    const p = f % 24;
    out[29 * S + 18] = p < 12 ? oilW : oilC;
    out[34 * S + 34] = p >= 8 && p < 20 ? oilW : oilC;
    out[31 * S + 49] = p >= 14 ? oilW : oilC;

    // Cozy rising steam curls
    steam(out, 22, 23, 15, f, 0);
    steam(out, 34, 21, 16, f, 2);
    steam(out, 45, 23, 14, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_pork_miso_soup_16bit;
},
function(){
const food_chicken_nanban_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function hsh(x, y) {
    const s = Math.sin(x * 113.3 + y * 271.7) * 38127.4;
    return s - Math.floor(s);
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const plateRamp = ["#8e9cb0", "#bac7d4", "#dfe6ee", "#f5f8fc", "#ffffff"];
  const leafRamp = ["#28612b", "#46913a", "#78c250", "#b8e882"];
  const glazeRamp = ["#542410", "#873e16", "#bd621f", "#e68e2e", "#fab94d", "#ffe394"];
  const tartarRamp = ["#c9c0b0", "#e3dbcb", "#f5f0e6", "#fdfbf5", "#ffffff"];

  const base = buf();
  ell(base, 34, 57, 26, 3.8, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Oval glazed ceramic plate with subtle teal-sage rim band
  const plate = buf();
  ell(plate, 34, 45, 27, 13.0, (x, y, u, v) => {
    const l = 0.54 - 0.24 * u - 0.44 * v;
    return plateRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
  });
  ell(plate, 34, 43, 27, 11.8, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.87) return "#4a8272";
    if (d > 0.78) return "#dfe6ee";
    if (d > 0.7) return "#b3c0cf";
    return plateRamp[Math.max(2, Math.min(4, Math.floor((0.76 - 0.14 * u - 0.18 * v) * 5)))];
  });
  // Sweet vinegar glaze puddle beneath chicken
  ell(plate, 35, 44, 17, 6.6, "#783214");
  stamp(base, plate, K);

  // Ruffled crisp lettuce bed sticking out left & right behind chicken
  const letLeaf = buf();
  for (const [lx, ly, rx, ry, a] of [
    [17, 36, 7.5, 5.2, -0.4], [24, 30, 8.2, 5.5, -0.15],
    [48, 36, 7.0, 4.8, 0.35], [40, 31, 7.5, 4.8, 0.2]
  ]) {
    ell(letLeaf, lx, ly, rx, ry, (x, y, u, v) => {
      const ruffle = Math.sin(Math.atan2(v, u) * 5) * 0.18;
      const l = 0.55 - 0.28 * u - 0.3 * v + ruffle;
      return leafRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
    }, a);
  }
  stamp(base, letLeaf, "#1b3b20");

  // Plump glazed fried chicken cutlet mound (sliced ridge lines hinting tender meat)
  const chick = buf();
  ell(chick, 34, 39, 17.5, 9.8, (x, y, u, v) => {
    const bumps = Math.sin(x * 0.55) * Math.cos(y * 0.65) * 0.16;
    const cut = (Math.abs(x - 27) < 0.7 || Math.abs(x - 36) < 0.7 || Math.abs(x - 44) < 0.7) && v > -0.2 ? -0.22 : 0;
    const n = (hsh(x, y) - 0.5) * 0.16;
    let lum = 0.55 - 0.28 * u - 0.36 * v + bumps + cut + n;
    if (v > 0.55) lum -= 0.18;
    return glazeRamp[Math.max(0, Math.min(5, Math.floor(lum * 6)))];
  });
  // Crispy golden lower underside edge highlights
  for (const [cx, cy] of [[21, 43], [29, 46], [39, 46], [47, 42]]) {
    px(chick, cx, cy, "#fab94d"); px(chick, cx + 1, cy + 1, "#542410");
  }
  stamp(base, chick, "#36150a");

  // Thick draped creamy white tartar sauce with organic dripping lobes
  const tartar = buf();
  const tartarCoords = [];
  function blob(cx, cy, rx, ry) {
    ell(tartar, cx, cy, rx, ry, (x, y, u, v) => {
      const l = 0.68 - 0.26 * u - 0.34 * v + (hsh(x, y) - 0.5) * 0.08;
      if (v < 0.1) tartarCoords.push([x, y]);
      return tartarRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
    });
  }
  blob(33, 33, 14.5, 6.4);
  blob(24, 37, 4.4, 3.8);
  blob(32, 39, 3.8, 4.2);
  blob(41, 38, 4.2, 3.9);
  blob(47, 35, 3.2, 3.0);

  // Sunny chopped boiled egg yolks inside the tartar
  for (const [ex, ey] of [[27, 32], [35, 30], [41, 33], [31, 37], [38, 36], [23, 36]]) {
    px(tartar, ex, ey, "#f5be2c");
    px(tartar, ex + 1, ey, "#ffe46e");
    px(tartar, ex, ey + 1, "#d4941c");
  }
  // Tiny vivid green chopped parsley flecks
  for (const [gx, gy] of [[29, 31], [34, 34], [39, 31], [32, 38], [26, 35], [43, 34], [36, 35]]) {
    px(tartar, gx, gy, "#2d702c");
    px(tartar, gx + 1, gy, "#5bb344");
  }
  // Subtle crisp white highlight
  px(tartar, 28, 29, "#ffffff"); px(tartar, 29, 29, "#ffffff"); px(tartar, 27, 30, "#ffffff");
  stamp(base, tartar, "#54474a");

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const shW = u32("#ffffff"), shC = u32("#fff5d4"), glY = u32("#ffe780");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.44 - f * Math.PI / 24 + ph) * 2.1);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  function star(target, x, y, r) {
    if (r < 0) return;
    target[y * S + x] = shW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? glY : shW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Glossy tartar sauce sheen wave + subtle animated drip bead
    const sw = (f % 24) * 2.2 - 10;
    for (const [x, y] of tartarCoords) {
      const d = (x - 21) + (y - 30) * 0.6 - sw;
      if (d >= 0 && d < 1.8) out[y * S + x] = shW;
      else if (d >= 1.8 && d < 3.2) out[y * S + x] = shC;
    }

    const dripY = 42 + Math.floor(Math.sin(f * Math.PI / 24) * 0.9 + 0.5);
    out[(dripY - 1) * S + 32] = u32("#54474a");
    out[dripY * S + 32] = shW;

    const tA = (f - 6 + 48) % 48;
    if (tA < 8) star(out, 30, 30, [0, 1, 2, 3, 2, 1, 0, 0][tA]);
    const tB = (f - 30 + 48) % 48;
    if (tB < 7) star(out, 46, 39, [0, 1, 2, 2, 1, 0, 0][tB]);

    steam(out, 23, 24, 14, f, 0);
    steam(out, 35, 22, 15, f, 2);
    steam(out, 46, 25, 13, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_chicken_nanban_16bit;
},
function(){
const food_mackerel_miso_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function poly(b, pts, fn) {
    let minY = S, maxY = 0, minX = S, maxX = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(b, x, y, typeof fn === "string" ? fn : fn(x, y));
      }
    }
  }
  function ell(b, cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function seg(b, x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(b, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const dishRamp = ["#1c2938", "#30465e", "#4b6885", "#7a95b0"];
  const dishIn = ["#b0bcc9", "#d4dde6", "#eef2f6"];
  const misoRamp = ["#2e1209", "#542210", "#823818", "#b35824", "#db7e38"];
  const skinRamp = ["#243242", "#3b526b", "#64819c", "#9ab5cc", "#d0e1ed"];
  const fleshRamp = ["#8a5438", "#bd8158", "#e0b084", "#f5d4ad"];

  const base = buf();
  ell(base, 34, 57, 25, 3.6, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Deep slate-indigo Japanese oval-rectangular stoneware dish
  const dish = buf();
  ell(dish, 34, 44, 26.5, 13.0, (x, y, u, v) => {
    const l = 0.52 - 0.25 * u - 0.42 * v;
    return dishRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
  });
  ell(dish, 34, 41.5, 25.5, 11.2, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.85) return v < 0 ? "#4b6885" : "#30465e";
    if (d > 0.72) return dishIn[0];
    return dishIn[v < 0 ? 2 : 1];
  });
  // Thick glossy caramel-amber miso sauce pool
  const poolCoords = [];
  ell(dish, 34, 42, 20.5, 8.2, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d < 0.72 && v > 0.05) poolCoords.push([x, y]);
    const l = 0.58 - 0.3 * d - 0.15 * u;
    return misoRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
  });
  stamp(base, dish, K);

  // Thick flaky side flesh of mackerel fillet (saba)
  const fillet = buf();
  poly(fillet, [
    [13, 41], [15, 35], [26, 29], [44, 29], [54, 34], [55, 42],
    [48, 46], [28, 47], [16, 45]
  ], (x, y) => {
    const l = 0.55 - (y - 34) * 0.035 - (x - 28) * 0.01;
    return fleshRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
  });
  // Silvery-blue dorsal skin draped over the top with iconic diagonal tiger stripes
  const skinCoords = [];
  poly(fillet, [
    [14, 37], [19, 31], [31, 27], [46, 28], [54, 33], [52, 39],
    [40, 41], [24, 41], [15, 39]
  ], (x, y) => {
    // Mackerel wavy tiger stripes angled diagonally
    const stripe = Math.sin((x + y * 1.15) * 0.72 + Math.sin(y * 0.55) * 1.1);
    let lum = 0.62 - (x - 26) * 0.014 - (y - 29) * 0.035;
    if (stripe > 0.38) lum -= 0.36;
    if (y < 32 && stripe <= 0.38) skinCoords.push([x, y]);
    return skinRamp[Math.max(0, Math.min(4, Math.floor(lum * 5)))];
  });
  // Classic Japanese X-score cuts glistening with caramel miso glaze
  seg(fillet, 27, 29, 41, 39, "#3b170b");
  seg(fillet, 28, 29, 42, 38, "#b35824");
  seg(fillet, 41, 29, 27, 39, "#3b170b");
  seg(fillet, 42, 29, 28, 38, "#db7e38");
  stamp(base, fillet, "#261414");

  // Glossy amber miso glaze pools dripping down side of fillet
  for (const [mx, my, len] of [[21, 38, 6], [28, 39, 5], [35, 39, 7], [44, 38, 6]]) {
    for (let k = 0; k < len; k++) {
      px(base, mx, my + k, k === len - 1 ? "#f0a050" : "#542210");
      px(base, mx + 1, my + k, k === 0 ? "#823818" : "#b35824");
    }
  }

  // Fine curled white scallion threads (shiraga negi) + needle golden ginger (harishoga)
  for (const [gx, gy, dx, dy, col] of [
    [29, 25, 36, 30, "#ffffff"], [31, 24, 39, 28, "#e6efe6"], [34, 24, 27, 30, "#ffffff"],
    [35, 25, 41, 29, "#f5faf5"], [27, 27, 37, 27, "#f0d46a"], [30, 29, 39, 26, "#fae88e"],
    [32, 30, 38, 31, "#e6c252"]
  ]) seg(base, gx, gy, dx, dy, col);

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const shAmber = u32("#f7be60"), shWhite = u32("#fff7db"), glW = u32("#ffffff");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.44 - f * Math.PI / 24 + ph) * 2.0);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  function star(target, x, y, r) {
    if (r < 0) return;
    target[y * S + x] = glW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? shAmber : glW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Rich glossy miso glaze sweep across sauce pool and fish skin
    const sw = (f % 24) * 2.4 - 10;
    for (const [x, y] of poolCoords) {
      const d = (x - 16) + (y - 42) * 0.6 - sw;
      if (d >= 0 && d < 1.8) out[y * S + x] = shWhite;
      else if (d >= 1.8 && d < 3.6) out[y * S + x] = shAmber;
    }
    for (const [x, y] of skinCoords) {
      const d = (x - 18) + (y - 28) * 0.6 - sw;
      if (d >= 0 && d < 1.4) out[y * S + x] = shWhite;
    }

    const tA = (f - 6 + 48) % 48;
    if (tA < 8) star(out, 24, 34, [0, 1, 2, 2, 1, 1, 0, 0][tA]);
    const tB = (f - 28 + 48) % 48;
    if (tB < 8) star(out, 46, 44, [0, 1, 2, 3, 2, 1, 0, 0][tB]);

    steam(out, 22, 24, 14, f, 0);
    steam(out, 36, 21, 14, f, 2);
    steam(out, 48, 26, 13, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_mackerel_miso_16bit;
},
function(){
const food_fried_horse_mackerel_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function poly(b, pts, fn) {
    let minY = S, maxY = 0, minX = S, maxX = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(b, x, y, typeof fn === "string" ? fn : fn(x, y));
      }
    }
  }
  function ell(b, cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function hsh(x, y) {
    const s = Math.sin(x * 137.5 + y * 289.1) * 41231.9;
    return s - Math.floor(s);
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const plateRamp = ["#95a4b8", "#c2ced9", "#e6ecf2", "#f7fafc", "#ffffff"];
  const cabRamp = ["#2e662b", "#4f963d", "#88cc5a", "#cbf09c"];
  const pankoRamp = ["#592a10", "#8c461a", "#c46e22", "#eb9e34", "#ffd166", "#fff2a8"];
  const tailRamp = ["#3a2118", "#5c3626", "#875136", "#b3734d"];
  const sauceRamp = ["#26100e", "#451c16", "#6b2e21", "#994836"];

  const base = buf();
  ell(base, 34, 57, 25, 3.8, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Crisp round white diner plate
  const plate = buf();
  ell(plate, 34, 45, 26.5, 12.6, (x, y, u, v) => {
    const l = 0.56 - 0.24 * u - 0.42 * v;
    return plateRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
  });
  ell(plate, 34, 43, 26.5, 11.4, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.8) return v < 0 ? "#ffffff" : "#c2ced9";
    if (d > 0.72) return "#b3c0cf";
    return plateRamp[Math.max(2, Math.min(4, Math.floor((0.75 - 0.14 * u - 0.18 * v) * 5)))];
  });
  ell(plate, 30, 44, 14, 5.2, "#9ca9b8");
  stamp(base, plate, K);

  // Shredded fresh cabbage mound back-left
  const cab = buf();
  ell(cab, 20, 33, 11.5, 7.6, (x, y, u, v) => {
    const rib = Math.sin((x + y * 0.9) * 0.9) * 0.26;
    return cabRamp[Math.max(0, Math.min(3, Math.floor((0.55 - 0.25 * u - 0.3 * v + rib) * 4)))];
  });
  stamp(base, cab, "#1d3d1e");

  // Little round ceramic sauce dish perched front-right with glossy dark tonkatsu sauce
  const sDish = buf();
  ell(sDish, 49, 46, 7.6, 5.0, (x, y, u, v) => (v > 0.2 ? "#6e5c6b" : "#9c8999"));
  ell(sDish, 49, 44.5, 7.6, 4.4, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.76) return "#d9cfd6";
    const l = 0.45 - 0.2 * u - 0.28 * v;
    return sauceRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
  });
  px(sDish, 46, 43.5, "#f0b89e"); px(sDish, 47, 43.5, "#994836");
  stamp(base, sDish, K);

  // Proud fanned crispy horse mackerel tailfin sticking up-right
  const tail = buf();
  poly(tail, [
    [40, 35], [47, 25], [53, 21], [50, 29], [56, 30], [51, 35], [44, 38]
  ], (x, y) => {
    const rib = Math.sin((y - 28) * 1.4 - (x - 44) * 0.5) * 0.22;
    const l = 0.5 - (x - 45) * 0.03 + rib;
    return tailRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
  });
  stamp(base, tail, "#2e1612");

  // Iconic butterflied heart-shaped ajifry body coated in rough crunchy panko flakes
  const fish = buf();
  poly(fish, [
    [13, 39], [16, 33], [26, 28], [36, 31], [44, 35],
    [43, 39], [36, 44], [25, 48], [15, 46], [12, 42]
  ], (x, y) => {
    // Directional crispy panko ridge shading
    const flake = (hsh(x, y) - 0.5) * 0.34;
    const ridge = Math.sin(x * 0.7 - y * 0.5) * 0.14;
    let lum = 0.62 - (x - 24) * 0.015 - (y - 34) * 0.035 + flake + ridge;
    if (y > 43) lum -= 0.18;
    // Slight central butterflied seam depression
    if (Math.abs((y - 39) + (x - 26) * 0.15) < 1.2 && x < 38) lum -= 0.15;
    return pankoRamp[Math.max(0, Math.min(5, Math.floor(lum * 6)))];
  });
  // Crisp protruding panko breadcrumb flecks along perimeter & top crest
  for (const [bx, by, c] of [
    [20, 31, "#fff2a8"], [25, 29, "#ffd166"], [31, 32, "#fff2a8"], [18, 37, "#ffd166"],
    [29, 36, "#ffd166"], [35, 34, "#eb9e34"], [22, 43, "#eb9e34"], [27, 41, "#fff2a8"],
    [16, 43, "#8c461a"], [33, 42, "#592a10"], [38, 39, "#592a10"], [40, 35, "#ffd166"]
  ]) px(fish, bx, by, c);
  stamp(base, fish, "#3a190a");

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const glW = u32("#ffffff"), glY = u32("#ffe87d");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.45 - f * Math.PI / 24 + ph) * 2.0);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  function star(target, x, y, r) {
    if (r < 0) return;
    target[y * S + x] = glW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? glY : glW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Subtle shimmer on crispy panko crest and sauce dish
    const tA = (f - 4 + 48) % 48;
    if (tA < 8) star(out, 23, 33, [0, 1, 2, 3, 2, 1, 0, 0][tA]);
    const tB = (f - 24 + 48) % 48;
    if (tB < 7) star(out, 36, 36, [0, 1, 2, 2, 1, 0, 0][tB]);
    const tC = (f - 36 + 48) % 48;
    if (tC < 6) star(out, 47, 43, [0, 1, 2, 1, 0, 0][tC]);

    steam(out, 20, 24, 13, f, 0);
    steam(out, 32, 23, 14, f, 2);
    steam(out, 42, 25, 11, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_horse_mackerel_16bit;
},
function(){
const food_peperoncino_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function arcRibbon(b, cx, cy, rx, ry, a0, a1, r, ramp) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const px0 = cx + Math.cos(a) * rx;
      const py0 = cy + Math.sin(a) * ry;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.3) continue;
          const l = 0.55 - dy * 0.25 - dx * 0.1;
          px(b, px0 + dx, py0 + dy, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))]);
        }
      }
    }
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const bowlRamp = ["#8f9fb5", "#bcc9d6", "#e0e7ef", "#f5f8fc", "#ffffff"];
  const pastaRamp = ["#7d5214", "#b57f22", "#e0b038", "#f7d463", "#fff0a6"];
  const garlicRamp = ["#8a4b1c", "#c98338", "#edc36e", "#fff0b8"];
  const chiliRamp = ["#6b0f18", "#b81d22", "#f04434", "#ff967d"];
  const parsley = ["#1f5425", "#43943a", "#7fd15e"];

  const base = buf();
  ell(base, 34, 57, 23, 3.6, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Wide shallow white rimmed pasta bowl
  const bowl = buf();
  ell(bowl, 34, 46, 26.5, 11.2, (x, y, u, v) => {
    const l = 0.52 - 0.25 * u - 0.4 * v;
    return bowlRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
  });
  ell(bowl, 34, 42, 26.8, 11.0, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.72) return v > 0.2 ? "#c2ced9" : "#f5f8fc";
    if (d > 0.62) return "#a8b7c9";
    // Golden olive oil sheen inside bowl well
    return d < 0.45 ? "#c99628" : "#dce3ea";
  });
  stamp(base, bowl, K);

  // Twirled nest of olive-oil spaghetti ribbons layered back to front
  const pasta = buf();
  const oilCoords = [];
  ell(pasta, 34, 38, 18.0, 9.6, "#664010");
  // Back coils
  arcRibbon(pasta, 34, 36, 15.0, 7.6, Math.PI, Math.PI * 2, 1.8, pastaRamp);
  arcRibbon(pasta, 33, 33, 12.2, 6.2, Math.PI * 0.9, Math.PI * 2.1, 1.9, pastaRamp);
  // Crisp crevice lines separating strands
  arcRibbon(pasta, 34, 38, 14.5, 7.2, 0.1, Math.PI - 0.1, 1.9, pastaRamp);
  arcRibbon(pasta, 35, 35, 11.0, 5.4, -0.2, Math.PI + 0.2, 1.8, pastaRamp);
  arcRibbon(pasta, 33, 32, 8.2, 4.2, -0.5, Math.PI * 1.4, 1.9, pastaRamp);
  arcRibbon(pasta, 34, 29, 5.8, 2.9, 0.3, Math.PI * 2.2, 1.8, pastaRamp);
  // S-curved trailing strand highlight
  arcRibbon(pasta, 28, 39, 9.0, 3.8, 0.2, 2.6, 1.4, ["#b57f22", "#e0b038", "#f7d463", "#fff0a6"]);
  arcRibbon(pasta, 40, 37, 8.5, 3.8, -0.8, 1.7, 1.4, ["#b57f22", "#e0b038", "#f7d463", "#fff0a6"]);
  for (let y = 26; y <= 44; y++) {
    for (let x = 20; x <= 48; x++) {
      if (pasta[y * S + x] === "#fff0a6" || pasta[y * S + x] === "#f7d463") oilCoords.push([x, y]);
    }
  }
  stamp(base, pasta, "#42260c");

  // Toasted golden sliced garlic chips
  const top = buf();
  for (const [gx, gy, rx, ry, ang] of [
    [25, 32, 3.8, 2.4, -0.4], [41, 35, 3.6, 2.2, 0.5], [34, 28, 3.2, 2.0, -0.2]
  ]) {
    ell(top, gx, gy, rx, ry, (x, y, u, v) => {
      const d = u * u + v * v;
      if (d > 0.65) return garlicRamp[0];
      return d > 0.3 ? garlicRamp[2] : garlicRamp[3];
    }, ang);
  }
  // Vivid red sliced chili pepper rings & small curved chili tip
  for (const [cx, cy] of [[29, 36], [39, 31], [32, 41]]) {
    ell(top, cx, cy, 2.8, 2.0, (x, y, u, v) => {
      const d = u * u + v * v;
      if (d < 0.25) return "#ffe08c"; // chili seed!
      return v < 0 ? chiliRamp[2] : chiliRamp[1];
    });
    px(top, cx - 1, cy - 1, chiliRamp[3]);
  }
  // Fresh chopped green parsley flecks sprinkled over top
  for (const [px0, py0] of [
    [27, 29], [36, 27], [43, 32], [23, 37], [34, 34], [45, 38], [30, 32], [38, 39]
  ]) {
    px(top, px0, py0, parsley[0]);
    px(top, px0 + 1, py0, parsley[1]);
    px(top, px0, py0 - 1, parsley[2]);
  }
  stamp(base, top, "#3a1514");

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const glW = u32("#ffffff"), glGold = u32("#fff3ab");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.44 - f * Math.PI / 24 + ph) * 2.1);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  function star(target, x, y, r) {
    if (r < 0) return;
    target[y * S + x] = glW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? glGold : glW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Olive oil glistening wave rippling along the pasta coils
    const sw = (f % 24) * 2.2 - 10;
    for (const [x, y] of oilCoords) {
      const d = (x - 21) + (y - 29) * 0.7 - sw;
      if (d >= 0 && d < 1.5) out[y * S + x] = glW;
      else if (d >= 1.5 && d < 2.8) out[y * S + x] = glGold;
    }

    const tA = (f - 6 + 48) % 48;
    if (tA < 8) star(out, 27, 30, [0, 1, 2, 2, 1, 1, 0, 0][tA]);
    const tB = (f - 28 + 48) % 48;
    if (tB < 8) star(out, 41, 34, [0, 1, 2, 3, 2, 1, 0, 0][tB]);

    steam(out, 23, 23, 14, f, 0);
    steam(out, 34, 21, 15, f, 2);
    steam(out, 45, 24, 13, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_peperoncino_16bit;
},
function(){
const food_bolognese_pasta_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function coil(b, cx, cy, rx, ry, a0, a1, r, ramp) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x0 = cx + Math.cos(a) * rx, y0 = cy + Math.sin(a) * ry;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.3) continue;
          const l = 0.56 - dy * 0.25 - dx * 0.08;
          px(b, x0 + dx, y0 + dy, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))]);
        }
      }
    }
  }
  function hsh(x, y) {
    const s = Math.sin(x * 89.3 + y * 211.7) * 29317.1;
    return s - Math.floor(s);
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const bowlRamp = ["#9e948a", "#c9bfb2", "#ebe3d5", "#faf6ee", "#ffffff"];
  const stripe = "#b56a38";
  const pastaRamp = ["#996d28", "#cc9c42", "#f0c869", "#ffe89e"];
  const sauceRamp = ["#3b1214", "#661e1b", "#962e20", "#c9482c", "#e87246"];
  const basilRamp = ["#184723", "#2d7536", "#56b04d", "#9ee07e"];

  const base = buf();
  ell(base, 34, 57, 23, 3.6, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Warm cream rimmed pasta plate with terracotta accent stripe
  const bowl = buf();
  ell(bowl, 34, 46, 26.5, 11.4, (x, y, u, v) => {
    const l = 0.52 - 0.24 * u - 0.4 * v;
    return bowlRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
  });
  ell(bowl, 34, 42, 26.8, 11.2, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.87) return v > 0.2 ? "#c9bfb2" : "#faf6ee";
    if (d > 0.78) return stripe;
    if (d > 0.65) return bowlRamp[2];
    return "#b8ae9f";
  });
  stamp(base, bowl, K);

  // Al-dente twirled golden pasta bed framing the sauce
  const pasta = buf();
  ell(pasta, 34, 39, 18.8, 9.6, "#78511a");
  coil(pasta, 34, 37, 16.0, 7.6, Math.PI, Math.PI * 2, 1.9, pastaRamp);
  coil(pasta, 34, 40, 15.8, 7.4, 0, Math.PI, 2.0, pastaRamp);
  coil(pasta, 34, 38, 13.0, 5.8, -0.3, Math.PI + 0.3, 1.8, pastaRamp);
  coil(pasta, 30, 42, 7.5, 2.8, 0.2, 2.7, 1.5, pastaRamp);
  coil(pasta, 39, 41, 7.5, 2.8, -0.1, 2.5, 1.5, pastaRamp);
  stamp(base, pasta, "#472b0f");

  // Chunky rich deep red-brown Bolognese meat sauce dome
  const sauce = buf();
  const sauceCoords = [];
  ell(sauce, 34, 34, 13.2, 8.2, (x, y, u, v) => {
    const meat = Math.sin(x * 0.9 + y * 0.7) * Math.cos(x * 0.6 - y * 0.95) * 0.24;
    const n = (hsh(x, y) - 0.5) * 0.2;
    let lum = 0.55 - 0.26 * u - 0.32 * v + meat + n;
    if (v > 0.55) lum -= 0.16;
    if (v < 0.05 && lum > 0.58) sauceCoords.push([x, y]);
    return sauceRamp[Math.max(0, Math.min(4, Math.floor(lum * 5)))];
  });
  // Lower saucy drips spilling over pasta
  ell(sauce, 26, 39, 3.8, 2.4, sauceRamp[2]);
  ell(sauce, 36, 40, 4.4, 2.6, sauceRamp[1]);
  ell(sauce, 42, 38, 3.2, 2.2, sauceRamp[2]);
  // Savory ground meat morsels & tiny tomato bits
  for (const [mx, my, c] of [
    [29, 32, "#3b1214"], [30, 31, "#962e20"], [36, 33, "#3b1214"], [38, 32, "#e87246"],
    [25, 35, "#3b1214"], [33, 37, "#661e1b"], [41, 35, "#661e1b"], [31, 35, "#c9482c"]
  ]) px(sauce, mx, my, c);
  // Grated parmesan cheese speckles dusted across sauce
  for (const [cx, cy] of [
    [27, 31], [32, 29], [37, 31], [30, 34], [35, 35], [40, 33], [28, 37], [34, 38], [39, 36], [33, 32]
  ]) {
    px(sauce, cx, cy, "#fff7df");
    px(sauce, cx + 1, cy + 1, "#e6d4a8");
  }
  stamp(base, sauce, "#2b0c10");

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  // Dynamic fresh basil leaf pair gently swaying in warm steam
  function drawBasil(target, sway) {
    const bl = buf();
    ell(bl, 31 + sway, 24, 4.4, 2.5, (x, y, u, v) => {
      if (Math.abs(v) < 0.16 && u > -0.6 && u < 0.6) return basilRamp[3];
      return basilRamp[Math.max(0, Math.min(3, Math.floor((0.6 - 0.3 * u - 0.3 * v) * 4)))];
    }, -0.45);
    ell(bl, 38 + sway, 24, 4.2, 2.4, (x, y, u, v) => {
      if (Math.abs(v) < 0.16 && u > -0.6 && u < 0.6) return basilRamp[3];
      return basilRamp[Math.max(0, Math.min(3, Math.floor((0.55 + 0.2 * u - 0.3 * v) * 4)))];
    }, 0.4);
    px(bl, 34, 26, basilRamp[0]);
    px(bl, 34, 25, basilRamp[1]);
    for (let y = 19; y <= 29; y++) {
      for (let x = 24; x <= 45; x++) {
        const i = y * S + x;
        if (bl[i]) continue;
        if (bl[i - 1] || bl[i + 1] || bl[i - S] || bl[i + S]) target[i] = u32("#102916");
      }
    }
    for (let i = 0; i < S * S; i++) if (bl[i]) target[i] = u32(bl[i]);
  }

  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const glW = u32("#ffffff"), glWarm = u32("#ffccb3");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.44 - f * Math.PI / 24 + ph) * 2.1);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  function star(target, x, y, r) {
    if (r < 0) return;
    target[y * S + x] = glW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? glWarm : glW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Rich sauce gleam shimmer
    const sw = (f % 24) * 2.0 - 8;
    for (const [x, y] of sauceCoords) {
      const d = (x - 24) + (y - 29) * 0.5 - sw;
      if (d >= 0 && d < 1.6) out[y * S + x] = glWarm;
    }

    const sway = Math.round(Math.sin(f * Math.PI / 24) * 0.85);
    drawBasil(out, sway);

    const tA = (f - 10 + 48) % 48;
    if (tA < 8) star(out, 28, 32, [0, 1, 2, 2, 1, 1, 0, 0][tA]);
    const tB = (f - 32 + 48) % 48;
    if (tB < 7) star(out, 42, 35, [0, 1, 2, 2, 1, 0, 0][tB]);

    steam(out, 23, 22, 14, f, 0);
    steam(out, 34, 19, 13, f, 2);
    steam(out, 45, 24, 13, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_bolognese_pasta_16bit;
}
]);
