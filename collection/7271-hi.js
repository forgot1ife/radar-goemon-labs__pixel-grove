window.pixelBatch("7271-hi",[
function(){
const hippo_wide_jaw_hi = (() => {
  // 大きな臼歯が並ぶカバの顎　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.48) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.52;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          main[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const W = rgb("#fffef9");
  const SKIN = R("#261f2e", "#3b3045", "#544561", "#705d7f", "#8e799e", "#ad99ba", "#c9b7d4", "#e3d6eb");
  const MOUTH = R("#2e0918", "#4d1229", "#731e3d", "#9c3052", "#c44b6d", "#e3728d", "#f79cb0", "#ffc7d4");
  const TONGUE = R("#7a1f3a", "#a63152", "#cc4b6b", "#e86e8a", "#fa96ab", "#ffc2ce");
  const TOOTH = R("#877f94", "#a8a0b5", "#cac2d6", "#e5dfed", "#f5f2f7", "#ffffff");

  function drawTooth(x, y, w, h, upper, roundedTip = false) {
    part(() => {
      rect(x, y, w, h, (pxX, pxY) => {
        if (roundedTip) {
          const tipRow = upper ? (y + h - 1 - pxY) : (pxY - y);
          if (tipRow === 0 && (pxX <= x + 1 || pxX >= x + w - 2)) return 0;
          if (tipRow === 1 && (pxX === x || pxX === x + w - 1)) return 0;
        }
        const u = (pxX - x) / Math.max(1, w - 1);
        const v = (pxY - y) / Math.max(1, h - 1);
        // Rounded ivory enamel shading with gum-line AO & cool right edge
        const gumAO = upper ? (1 - v) : v;
        let l = 0.90 - u * 0.34 - (gumAO < 0.24 ? 0.26 : 0) + (hash2(pxX, pxY) - 0.5) * 0.04;
        if (pxX === x || pxX === x + w - 1) l -= 0.14;
        return pick(TOOTH, l, pxX, pxY, 0.32);
      });
      // Soft rounded biting tip bevel
      const tipY = upper ? y + h - 1 : y;
      seg(x + (roundedTip ? 2 : 1), tipY, x + w - (roundedTip ? 3 : 2), tipY, W);
      px(x + 2, upper ? y + h - 2 : y + 1, W);
      px(x + 3, upper ? y + h - 2 : y + 1, W);
    }, rgb("#635770"), rgb("#362b40"), 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    // Relaxed slow hippo yawn (frame 0 starts wide open & charming!)
    const raw = (1 + Math.cos(ph)) * 0.5;
    const open = Math.pow(raw, 0.85);
    const upperY = Math.round(67 - open * 18);
    const lowerY = Math.round(86 + open * 28);
    const midY = Math.round((upperY + lowerY) * 0.5);
    const mouthH = Math.max(5, lowerY - upperY);

    main.fill(0);

    // Big rounded rose-pink oral cavern receding smoothly into dark plum throat!
    part(() => {
      ell(82, midY, 50.5, Math.max(12, mouthH * 0.56 + 11.5), (x, y, u, v) => {
        const d = u * u + v * v;
        const grain = (snoise(x * 0.25, y * 0.25) - 0.5) * 0.08;
        let l = d * 0.86 + (v < -0.1 ? -0.12 : 0.08) + grain;
        if (d < 0.22) l = 0.08;
        return pick(MOUTH, l, x, y, 0.45);
      });
      // Ribbed curved palatal roof arches visible when mouth yawns wide
      if (open > 0.28) {
        for (let r = 0; r < 3; r++) {
          const ry = upperY + 9 + r * 7;
          seg(62 + r * 5, ry, 102 - r * 5, ry, MOUTH[6], 2);
          seg(64 + r * 5, ry + 2, 100 - r * 5, ry + 2, MOUTH[3], 1);
        }
      }
      // Plump glossy rosy tongue resting & subtly bobbing on floor of wide mouth!
      const tBob = Math.round(Math.sin(ph * 2) * 1.4);
      const ty = lowerY - 7 - Math.round(open * 3.0) + tBob;
      ell(82, ty, 28.5, 11.8, (x, y, u, v) => {
        const groove = Math.exp(-(u * u * 35)) * (v < 0.3 ? -0.22 : 0);
        const wet = Math.exp(-((u + 0.25) ** 2 * 14 + (v + 0.38) ** 2 * 22)) * 0.28;
        return pick(TONGUE, 0.58 - v * 0.36 + groove + wet, x, y, 0.4);
      });
      px(72, ty - 6, W); px(73, ty - 6, W); px(74, ty - 5, TONGUE[5]);
    }, rgb("#571830"), rgb("#290916"), 2);

    // Chunky sculpted upper hippo snout dome & pink gum rim!
    part(() => {
      ell(82, upperY - 9, 53.5, 24.5, (x, y, u, v) => {
        if (v > 0.66) {
          // Soft moist pink inner upper lip gum cushion
          return pick(MOUTH, 0.72 - (v - 0.66) * 0.8 + (hash2(x, y) - 0.5) * 0.08, x, y, 0.38);
        }
        const pore = hash2(x * 2, y * 2) > 0.94 ? -0.14 : 0;
        const hide = (snoise(x * 0.22, y * 0.22) - 0.5) * 0.14;
        const crease = Math.sin(v * 7.5) * 0.04;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = clamp(0.14 + 0.82 * (-0.32 * u - 0.52 * v + 0.66 * z) + hide + pore + crease, 0, 1);
        return pick(SKIN, l, x, y, 0.48);
      });
      // Two plump sculpted curved hippo nostrils angled playfully outward!
      for (const nx of [60, 104]) {
        const dir = nx < 82 ? -1 : 1;
        ell(nx, upperY - 17, 11.2, 8.2, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return pick(SKIN, clamp(0.18 + 0.80 * (-0.28 * u - 0.56 * v + 0.62 * z), 0, 1), x, y, 0.4);
        });
        // Deep curved nostril slit opening + damp specular highlight rim
        seg(nx - dir * 3, upperY - 19, nx + dir * 3.5, upperY - 14, rgb("#1c1121"), 4);
        seg(nx - dir * 4, upperY - 21, nx + dir * 2, upperY - 17, SKIN[7]);
      }
      // Subtle whisker pore dimples & tiny pale sensory bristles flanking snout
      for (const [wx, wy, d] of [[38, -8, -1], [45, -3, -1], [119, -3, 1], [126, -8, 1]]) {
        ell(wx, upperY + wy, 1.5, 1.2, SKIN[1]);
        seg(wx, upperY + wy, wx + d * 4, upperY + wy - 1, SKIN[7]);
      }
    }, rgb("#473a54"), rgb("#211829"), 2);

    // Upper row of chunky square white ivory teeth/molars peeking down
    if (open > 0.08) {
      const th = Math.min(13, Math.round(5 + open * 7.5));
      for (const tx of [51, 66, 90, 105]) {
        drawTooth(tx, upperY + 3, 10, th, true);
      }
      drawTooth(77, upperY + 3, 10, Math.max(4, th - 2), true);
    }

    // Thick rounded lower chin jaw & flanking plump cheek hinges!
    part(() => {
      // Flanking rounded jaw hinge cheeks tying upper & lower jaws seamlessly
      for (const [cx, bias] of [[35, 0.14], [129, -0.14]]) {
        ell(cx, midY, 9.8, Math.max(12, mouthH * 0.44), (x, y, u, v) =>
          pick(SKIN, 0.50 + bias - v * 0.25 - u * 0.18 + (hash2(x, y) - 0.5) * 0.08, x, y, 0.4));
      }
      ell(82, lowerY + 5, 51.0, 21.8, (x, y, u, v) => {
        if (v < -0.58) {
          // Soft pink inner lower gum ridge
          return pick(MOUTH, 0.72 + (v + 0.58) * 0.9, x, y, 0.35);
        }
        const pore = hash2(x * 2, y * 2) > 0.95 ? -0.14 : 0;
        const hide = (snoise(x * 0.24, y * 0.24) - 0.5) * 0.13;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(SKIN, clamp(0.10 + 0.78 * (-0.30 * u - 0.48 * v + 0.62 * z) + hide + pore, 0, 1), x, y, 0.48);
      });
      // Soft chin dimple fold shadow
      seg(64, lowerY + 14, 100, lowerY + 14, SKIN[2], 2);
      seg(69, lowerY + 17, 95, lowerY + 17, SKIN[1], 1);
    }, rgb("#473a54"), rgb("#1f1626"), 2);

    // Iconic lower row of big chunky square ivory molars + two blunt lower tusks!
    const lth = Math.min(16, Math.round(7 + open * 8.0));
    drawTooth(67, lowerY - lth + 2, 12, lth, false, false);
    drawTooth(85, lowerY - lth + 2, 12, lth, false, false);
    const tuskH = lth + (open > 0.3 ? 6 : 1);
    drawTooth(44, lowerY - tuskH + 2, 12, tuskH, false, true);
    drawTooth(108, lowerY - tuskH + 2, 12, tuskH, false, true);

    // Tiny lazy comic exhale puff near max open yawn
    cur = main;
    if (f >= 19 && f <= 31) {
      const t = f - 19;
      const py = Math.round(68 - t * 1.6);
      const pxP = Math.round(133 + t * 1.1);
      ell(pxP, py, t > 8 ? 2 : 3.5, t > 8 ? 2 : 2.8, (x, y, u, v) =>
        v < 0 ? W : rgb("#d6e4f7"));
    }

    // Crisp playful ivory tooth twinkle during closing smirk
    if (f >= 40 && f <= 46) {
      const r = [2, 4, 6, 7, 5, 3, 1][f - 40];
      const tx = 45, ty = lowerY - tuskH + 3;
      for (let k = -r; k <= r; k++) {
        px(tx + k, ty, Math.abs(k) < 2 ? W : TOOTH[4]);
        px(tx, ty + k, Math.abs(k) < 2 ? W : TOOTH[4]);
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hippo_wide_jaw_hi;
},
function(){
const japanese_kane_hand_gong_hi = (() => {
  // 撞木で打つ小さな祭りの摺り鉦　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const gongBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.45) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function partTo(dest, fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.52;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dest[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          dest[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          dest[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const W = rgb("#fffef5");
  const BRASS = R("#2e1a06", "#4f2e0b", "#754712", "#9e6619", "#c78b22", "#e8b433", "#fad65c", "#ffeb94", "#fff8cc");
  const CORD = R("#380811", "#5e101c", "#8f1b29", "#c42c33", "#e84a48", "#ff8270");
  const WOOD = R("#2e170a", "#4d2712", "#733e1d", "#9c592d", "#c4793f", "#e3a464", "#f5cd96");
  const ANTLER = R("#5c4d3e", "#826f5a", "#aa957b", "#ccba9e", "#e6d8c0", "#f7efe0", "#ffffff");
  const GOLD_WAVE = R("#d4981e", "#f7c73d", "#ffe878", "#fff9cc");

  const GX = 70, GY = 92;

  function buildGong() {
    // Braided vermilion festival hanging cord loop tied cleanly from top rim
    partTo(gongBuf, () => {
      for (let a = Math.PI * 0.9; a <= Math.PI * 2.1; a += 0.06) {
        const cx = GX - 2 + Math.cos(a) * 11.5;
        const cy = 34 + Math.sin(a) * 11.5;
        const twist = Math.sin(a * 12) * 0.14;
        ell(cx, cy, 3.2, 3.2, (x, y, u, v) =>
          pick(CORD, 0.58 - Math.sin(a) * 0.25 - v * 0.22 + twist, x, y, 0.35));
      }
      seg(GX - 10, 40, GX - 6, GY - 34, (x, y) => pick(CORD, 0.65 + Math.sin(y * 0.9) * 0.15, x, y), 4.2);
      seg(GX + 6, 40, GX + 8, GY - 34, (x, y) => pick(CORD, 0.48 + Math.sin(y * 0.9) * 0.15, x, y), 4.2);
      // Traditional decorative scarlet knot bead at cord top gather
      ell(GX - 1, 41, 6.8, 4.8, (x, y, u, v) =>
        pick(CORD, 0.62 - v * 0.38 - u * 0.22, x, y, 0.35));
      px(GX - 3, 39, CORD[5]);
      // Side tie cords feeding cleanly through rim holes
      seg(GX - 12, GY - 34, GX - 6, GY - 42, CORD[3], 3.2);
      seg(GX + 10, GY - 34, GX + 6, GY - 42, CORD[2], 3.2);
    }, rgb("#5c131d"), rgb("#2e060d"), 1);

    // Shallow circular hand-forged brass festival gong (surigane)
    partTo(gongBuf, () => {
      // Thick raised cylindrical outer brass rim skirt giving genuine dish depth
      ell(GX, GY + 10, 52.0, 42.2, (x, y, u, v) => {
        const l = 0.45 - u * 0.35 - v * 0.22 + (hash2(x, y) - 0.5) * 0.05;
        return pick(BRASS, l, x, y, 0.38);
      });
      // Wide gleaming flat top flange & concentric spun-lathe shallow inner bowl!
      ell(GX, GY, 52.0, 41.6, (x, y, u, v) => {
        const d = u * u + v * v;
        const r = Math.sqrt(d);
        if (d > 0.77) {
          // Flat outer brass lip catching warm oblique studio sheen
          const sheen = Math.cos(Math.atan2(v, u) + 2.3) * 0.30;
          return pick(BRASS, 0.60 + sheen + (hash2(x, y) - 0.5) * 0.06, x, y, 0.36);
        }
        // Subtle spun-lathe concentric brushed rings inside shallow gong dish!
        const lathe = Math.sin(r * 52) * 0.08 + Math.sin(r * 19) * 0.05;
        const grain = (hash2(x, y) - 0.5) * 0.05;
        let l = 0.50 - 0.26 * u - 0.34 * v + lathe + grain;
        // Crisp recessed inner shadow wall directly below top rim flange
        if (d > 0.60 && v < 0.05) l -= 0.32;
        // Sunlit warm inner bounce glow along lower bowl wall
        if (d > 0.60 && v > 0.12) l += 0.24;
        // Slight central aged bronze hammer-patina sheen
        if (r < 0.22) l += 0.08;
        return pick(BRASS, l, x, y, 0.44);
      });
      // Two drilled dark cord tie holes along top rim flange
      ell(GX - 9, GY - 34, 2.2, 2.0, rgb("#211206"));
      ell(GX + 9, GY - 34, 2.2, 2.0, rgb("#211206"));
      // Red braided cord tips hugging the drilled rim holes
      seg(GX - 10, GY - 36, GX - 8, GY - 34, CORD[4], 2);
      seg(GX + 8, GY - 36, GX + 10, GY - 34, CORD[3], 2);
      // Warm bottom-front rim specular gleam arc
      for (let a = 0.55; a <= 1.65; a += 0.04) {
        px(GX + Math.cos(a) * 47.0, GY + Math.sin(a) * 38.0, BRASS[8]);
        px(GX + Math.cos(a) * 48.0, GY + Math.sin(a) * 38.8, BRASS[6]);
      }
      // Subtle top-left rim highlight arc
      for (let a = Math.PI * 1.1; a <= Math.PI * 1.5; a += 0.04) {
        px(GX + Math.cos(a) * 49.0, GY + Math.sin(a) * 39.2, W);
      }
    }, rgb("#57350e"), rgb("#2b1705"), 2);
  }

  function blitGong(dx) {
    for (let y = 16; y <= 148; y++) {
      const sr = y * N, dr = y * N;
      for (let x = 14; x <= 130; x++) {
        const c = gongBuf[sr + x];
        if (c) {
          const tx = x + dx;
          if (tx >= 7 && tx <= N - 8) main[dr + tx] = c;
        }
      }
    }
  }

  function drawStar(cx, cy, r, midCol, outerCol) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    cur = main;
    for (let k = -r; k <= r; k++) {
      const ad = Math.abs(k);
      px(cx + k, cy, ad >= r - 1 ? outerCol : ad >= r * 0.5 ? midCol : W);
      px(cx, cy + k, ad >= r - 1 ? outerCol : ad >= r * 0.5 ? midCol : W);
    }
    px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W);
    px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W);
    px(cx, cy, W);
  }

  buildGong();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const local = f % 24;
    let swing = 0;
    if (local < 5) swing = 1 - local / 4;
    else if (local === 5) swing = -0.14;
    else if (local < 12) swing = (local - 5) / 7 * 0.8;
    else swing = 0.8 + Math.sin((local - 12) / 12 * Math.PI) * 0.2;

    const hit = (local >= 5 && local <= 6);
    const vib = hit ? (local === 5 ? -2 : 2) : 0;
    const gx = GX + vib;
    const gy = GY;

    main.fill(0);
    blitGong(vib);

    // Expanding concentric fine golden sound-wave ripple rings pulsing across brass dish!
    cur = main;
    if (local >= 5 && local <= 22) {
      const rt = (local - 5) / 17;
      const rx = 8 + rt * 48;
      const ry = 6 + rt * 38;
      const steps = Math.max(48, Math.round(rx * 5.8));
      for (let i = 0; i < steps; i++) {
        if (rt > 0.72 && i % 3 === 0) continue;
        if (rt > 0.45 && i % 7 === 0) continue;
        const a = (i / steps) * Math.PI * 2;
        const pxr = gx + 22 + Math.cos(a) * rx;
        const pyr = gy + 12 + Math.sin(a) * ry;
        px(pxr, pyr, rt < 0.24 ? GOLD_WAVE[3] : rt < 0.56 ? GOLD_WAVE[2] : GOLD_WAVE[1]);
        if (rt < 0.35) px(pxr, pyr + 1, GOLD_WAVE[0]);
      }
      if (rt > 0.22) {
        const rt2 = (rt - 0.22) / 0.78;
        const rx2 = 5 + rt2 * 31;
        const ry2 = 4 + rt2 * 24;
        const st2 = Math.max(28, Math.round(rx2 * 5.2));
        for (let i = 0; i < st2; i++) {
          if (rt2 > 0.68 && i % 2 === 0) continue;
          const a = (i / st2) * Math.PI * 2;
          px(gx + 22 + Math.cos(a) * rx2, gy + 12 + Math.sin(a) * ry2, GOLD_WAVE[2]);
        }
      }
    }

    // Slender lacquered dark-wood festival mallet (shumoku) with cream deer-antler striker head!
    const pivotX = 138, pivotY = 48;
    const headX = gx + 22 + swing * 22;
    const headY = gy + 12 - swing * 29;
    partTo(main, () => {
      // Tapered polished wooden rod with fine wood-grain highlight
      seg(pivotX + 4, pivotY - 4, headX, headY, WOOD[3], 5.2);
      seg(pivotX + 3, pivotY - 6, headX - 1, headY - 2, WOOD[5], 2);
      seg(pivotX + 5, pivotY - 2, headX + 2, headY + 2, WOOD[1], 1.5);
      // Rounded dark-wood grip knob butt cap at top-right
      ell(pivotX + 5, pivotY - 4, 5.5, 5.2, (x, y, u, v) =>
        pick(WOOD, 0.58 - v * 0.38 - u * 0.22, x, y, 0.35));
      px(pivotX + 3, pivotY - 7, WOOD[6]);
      // Subtle gold decorative binding collar near antler tip
      seg(headX + 2, headY - 2, headX + 5, headY - 5, BRASS[6], 4);
      // T-shaped carved cream deer-antler hammer head with organic bone shading!
      const tx = headX - 8.5, ty = headY + 4.0;
      const bx = headX + 7.5, by = headY - 5.0;
      seg(tx, ty, bx, by, (x, y) => pick(ANTLER, 0.72 + (hash2(x, y) - 0.5) * 0.14, x, y), 7.4);
      seg(tx, ty - 2, bx, by - 2, ANTLER[5], 2);
      seg(tx, ty + 2, bx, by + 2, ANTLER[1], 2);
      px(tx, ty, W);
    }, rgb("#472613"), rgb("#241108"), 1);

    // Crisp bright impact spark burst right where deer-antler taps brass inner rim!
    if (hit) {
      drawStar(gx + 19, gy + 10, local === 5 ? 10 : 5, GOLD_WAVE[2], BRASS[4]);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_kane_hand_gong_hi;
},
function(){
const oystercatcher_bird_hi = (() => {
  // 橙のくちばしのミヤコドリ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.45) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.52;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          main[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const W = rgb("#ffffff");
  const BLK = R("#10111f", "#1b1e33", "#292f4d", "#3d466e", "#586694", "#7b8cb8");
  const WHT = R("#8299ba", "#a3b8d6", "#c4d5eb", "#e0ebfa", "#f2f7ff", "#ffffff");
  const BILL = R("#6e1a08", "#9e2b0a", "#cc430e", "#f06218", "#ff8824", "#ffb040", "#ffd670");
  const LEG = R("#6b273a", "#993d54", "#c75e75", "#eb8699", "#ffb3be", "#ffdce2");
  const SAND = R("#a37f56", "#ccab7e", "#ebd0a0", "#fff0cf");

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    // Alert stand + lively brisk double foraging peck ("kotsu-kotsu")!
    let peck = 0, pebble = -1;
    if (f >= 14 && f < 22) {
      peck = Math.sin(((f - 14) / 7) * Math.PI);
      if (f >= 17 && f <= 20) pebble = f - 17;
    } else if (f >= 23 && f < 31) {
      peck = Math.sin(((f - 23) / 7) * Math.PI) * 1.05;
      if (f >= 26 && f <= 29) pebble = f - 26;
    }
    const breathe = Math.round(Math.sin((f / 48) * Math.PI * 2 * 2) * 1.2);
    const blink = (f === 6 || f === 7);
    const bodyDip = Math.round(peck * 8.5);
    const tailLift = Math.round(peck * 7.5);

    main.fill(0);

    // Subtle soft coastal ground contact shadow beneath wading feet
    cur = main;
    for (let y = 134; y <= 141; y++) {
      for (let x = 44; x <= 108; x++) {
        const u = (x - 76) / 32, v = (y - 137.5) / 3.5;
        if (u * u + v * v <= 1 && ((x + y) % 2 === 0 || u * u + v * v < 0.6)) {
          main[y * N + x] = rgb("#525870");
        }
      }
    }

    // Back coral-pink wading leg with scaly joint highlight
    part(() => {
      seg(70, 104, 65, 134, (x, y) => pick(LEG, 0.42 - (y % 4 === 0 ? 0.1 : 0), x, y), 4.6);
      seg(65, 134, 80, 134, LEG[2], 3.4);
      seg(65, 134, 57, 134, LEG[1], 3.2);
    }, rgb("#5e2434"), rgb("#2e101a"), 1);

    // Front coral-pink wading leg
    part(() => {
      seg(82, 102, 82, 135, (x, y) => pick(LEG, 0.66 - (x - 80) * 0.12 - (y % 5 === 0 ? 0.08 : 0), x, y), 5.0);
      // Slight knobby shorebird tibiotarsal knee joint
      ell(82, 118, 3.4, 2.8, (x, y, u, v) => pick(LEG, 0.72 - u * 0.35 - v * 0.25, x, y));
      // 3-toed wading foot planted firmly
      seg(82, 135, 97, 135, LEG[3], 3.8);
      seg(82, 135, 74, 135, LEG[2], 3.2);
      px(95, 133, LEG[5]);
      px(80, 112, LEG[5]); px(80, 124, LEG[5]);
    }, rgb("#6e2a3d"), rgb("#2e101a"), 1);

    // Crisp black tail feathers fanning upward as head dips!
    part(() => {
      poly([
        [43, 87 - tailLift + breathe],
        [18, 76 - tailLift + breathe],
        [21, 88 - tailLift + breathe],
        [45, 99 + breathe]
      ], (x, y) => {
        const barb = ((x + y * 2) % 5 === 0) ? 0.12 : -0.06;
        return pick(BLK, 0.42 - (y - (76 - tailLift)) * 0.015 + barb, x, y, 0.38);
      });
      // Bold white upper tail-covert rump wedge
      poly([
        [46, 84 - tailLift + breathe],
        [33, 81 - tailLift + breathe],
        [41, 92 + breathe]
      ], (x, y) => pick(WHT, 0.85 - (y - 81) * 0.02, x, y, 0.35));
    }, rgb("#2a314f"), rgb("#0e0f1c"), 1);

    // Plump pied shorebird torso: silky snow-white belly + layered glossy blue-black wing!
    part(() => {
      ell(72, 92 + bodyDip * 0.4 + breathe, 32.5, 22.2, (x, y, u, v) => {
        // Organic curved feathered bib boundary dipping slightly across upper breast
        const bibLine = -0.22 + 0.14 * Math.sin(u * 2.4) + (u > 0.35 ? (u - 0.35) * 0.8 : 0);
        const fluff = ((x * 5 + y * 3) % 7 === 0) ? 0.05 : -0.03;
        if (v < bibLine + fluff && u > -0.68) {
          // Glossy blue-black upper mantle feathers
          return pick(BLK, 0.56 - v * 0.3 - u * 0.15 + (hash2(x, y) - 0.5) * 0.08, x, y, 0.38);
        }
        // Soft downy snow-white breast & rounded underbelly
        const down = (hash2(x, Math.floor(y / 2)) - 0.5) * 0.07;
        return pick(WHT, 0.78 - v * 0.62 - u * 0.12 + down, x, y, 0.45);
      });

      // Sweeping glossy blue-black folded wing with individual layered covert feather scales!
      const wingPts = [
        [30, 84 - tailLift * 0.45 + breathe],
        [81, 69 + bodyDip * 0.7 + breathe],
        [94, 82 + bodyDip * 0.7 + breathe],
        [70, 95 + breathe],
        [38, 92 + breathe]
      ];
      poly(wingPts, (x, y) => {
        // Overlapping curved feather-barb shingle texture
        const fRow = Math.sin((y - 68) * 0.85 + Math.sin(x * 0.25) * 1.4);
        const barb = Math.sin((x - y * 1.4) * 0.85) * 0.06;
        const l = clamp(0.46 + (80 - y) * 0.025 + fRow * 0.14 + barb, 0.08, 0.94);
        return pick(BLK, l, x, y, 0.4);
      });
      // Individual sculpted primary feather edge ticks toward wingtip
      for (let i = 0; i < 4; i++) {
        seg(46 + i * 7, 87 + breathe, 35 + i * 7, 85 - tailLift * 0.3 + breathe, BLK[4]);
      }
      // Iconic stark white oystercatcher wingbar stripe!
      seg(41, 87 + breathe, 70, 80 + bodyDip * 0.4 + breathe, WHT[5], 3.8);
      seg(44, 89 + breathe, 66, 84 + bodyDip * 0.4 + breathe, WHT[2], 1.8);
    }, rgb("#2e3554"), rgb("#0e0f1c"), 2);

    // Glossy blue-black curving neck & round alert head dipping swiftly to peck!
    const hx = Math.round(97 + peck * 14);
    const hy = Math.round(56 + peck * 43 + breathe);
    part(() => {
      seg(87, 74 + bodyDip + breathe, hx - 5, hy + 5, BLK[1], 20.0);
      seg(84, 73 + bodyDip + breathe, hx - 8, hy + 2, BLK[3], 8.0);
      // Crisp feathered transition line where black breast meets white belly
      seg(82, 82 + bodyDip + breathe, 93, 88 + bodyDip + breathe, BLK[0], 3);
      // Smooth round glossy head
      ell(hx, hy, 17.5, 15.6, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const barb = (hash2(x, y) - 0.5) * 0.06;
        return pick(BLK, clamp(0.14 + 0.84 * (-0.35 * u - 0.55 * v + 0.65 * z) + barb, 0, 1), x, y, 0.4);
      });
      // Subtle iridescent steel-blue crown feather sheen
      ell(hx - 4, hy - 9, 6.2, 2.6, BLK[5]);
      px(hx - 5, hy - 10, rgb("#a3b4e0"));
    }, rgb("#353e63"), rgb("#0c0d1a"), 2);

    // Iconic long straight vivid tangerine-orange chisel bill!
    const billAngle = -0.05 + peck * 0.86;
    const bx0 = hx + 13;
    const by0 = hy + 1;
    const billLen = 37;
    const bx1 = bx0 + Math.cos(billAngle) * billLen;
    const by1 = by0 + Math.sin(billAngle) * billLen;
    part(() => {
      for (let i = 0; i <= 42; i++) {
        const t = i / 42;
        const cx = bx0 + (bx1 - bx0) * t;
        const cy = by0 + (by1 - by0) * t;
        const rad = 6.2 * (1 - t * 0.72);
        ell(cx, cy, rad, rad, (x, y, u, v) => {
          const grain = (hash2(x, y) - 0.5) * 0.05;
          let l = 0.68 - v * 0.46 - t * 0.14 + grain;
          if (t > 0.78) l += 0.18; // bright pale amber chisel tip
          if (v < -0.45 && t < 0.7) l += 0.18; // glossy top ridge sheen
          return pick(BILL, l, x, y, 0.36);
        });
      }
      // Subtle crisp dark beak cutting seam
      seg(bx0 + 2, by0 + 1, bx1 - 4, by1 + 0.4, BILL[0], 1);
      // Tiny nostril slit near orange bill base
      seg(bx0 + 5, by0 - 2, bx0 + 10, by0 - 1.5, BILL[0], 1);
      px(bx0 + 4, by0 - 4, W);
    }, rgb("#78260c"), rgb("#3d0e04"), 1);

    // Striking vermilion-red eye ring framing sharp dark pupil & gleam (or brief blink)
    if (blink) {
      seg(hx + 2, hy - 3, hx + 10, hy - 3, rgb("#ff7340"), 2);
    } else {
      ell(hx + 6, hy - 3.5, 4.8, 4.8, (x, y, u, v) =>
        Math.hypot(u, v) < 0.6 ? rgb("#120a14") : rgb("#ff4726"));
      px(hx + 4, hy - 5, W); px(hx + 5, hy - 5, W);
      px(hx + 7, hy - 2, rgb("#ff9c7a"));
    }

    // Crisp bouncing tiny sand pebbles kicked up right where the orange bill taps!
    cur = main;
    if (pebble >= 0) {
      const ix = 132, iy = 131;
      for (let i = 0; i < 3; i++) {
        const pxX = ix + (i === 0 ? -pebble * 3 : i === 1 ? pebble * 2.5 : pebble * 1.2);
        const pyY = iy - Math.round(Math.sin((pebble + i * 0.4) * 0.9) * (6 + i * 2));
        ell(pxX, pyY, 1.5, 1.3, i % 2 === 0 ? SAND[2] : SAND[1]);
        if (pebble <= 1) px(ix, iy, W);
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oystercatcher_bird_hi;
},
function(){
const glowing_calcite_basin_hi = (() => {
  // 青い水が満ちる鍾乳石の段皿　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const stoneBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.48) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function partTo(dest, fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.52;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dest[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          dest[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          dest[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const W = rgb("#ffffff");
  const STONE = R("#382a26", "#544038", "#735a4c", "#947864", "#b59a82", "#d1bba3", "#e8d8c3", "#f7ede0", "#fff9f0");
  const WATER = R("#063c52", "#095b75", "#0d7f9c", "#14a6bf", "#2bcad4", "#63e4eb", "#a6f6fa", "#dcffff");

  const POOLS = [
    { cx: 82, cy: 108, rx: 57, ry: 22.0, skirt: 22, seed: 3 },
    { cx: 102, cy: 73, rx: 41, ry: 17.5, skirt: 20, seed: 2 },
    { cx: 58, cy: 41, rx: 36, ry: 16.0, skirt: 20, seed: 1 }
  ];

  // Pre-build static carved travertine stone plinth, fluted calcite drapery skirts & wavy cream rims
  function buildStone() {
    // Damp shadowed mineral travertine plinth grounding the tiered terrace pools
    partTo(stoneBuf, () => {
      ell(82, 121, 55, 22, (x, y, u, v) => {
        const rock = (snoise(x * 0.18, y * 0.28) - 0.5) * 0.16;
        return pick(STONE, 0.36 - v * 0.28 - u * 0.15 + rock, x, y, 0.45);
      });
    }, rgb("#47352e"), rgb("#241916"), 2);

    for (const p of POOLS) {
      partTo(stoneBuf, () => {
        // Hanging scalloped stalactite fluted calcite drapery skirt beneath basin rim!
        for (let dx = -p.rx; dx <= p.rx; dx++) {
          const u = dx / p.rx;
          if (Math.abs(u) > 1) continue;
          const rimY = p.cy + Math.sqrt(1 - u * u) * p.ry;
          const rib = Math.sin(dx * 0.30 + p.seed) * 4.5 + Math.cos(dx * 0.72 + p.seed * 2) * 1.8;
          const drop = p.skirt * (0.60 + 0.40 * Math.sqrt(1 - u * u)) + Math.round(rib);
          for (let y = Math.floor(rimY - 1); y <= Math.floor(rimY + drop); y++) {
            const depth = clamp((y - rimY) / Math.max(1, drop), 0, 1);
            const ridge = Math.sin(dx * 0.30 + p.seed);
            const strata = Math.sin(y * 0.45 + ridge) * 0.08;
            const grit = (hash2(p.cx + dx, y) - 0.5) * 0.10;
            let l = 0.62 - depth * 0.52 + ridge * 0.18 + strata + grit;
            if (depth < 0.16) l += 0.28; // creamy mineral overflow crust!
            if (u > 0.45) l -= 0.18;
            px(p.cx + dx, y, pick(STONE, l, p.cx + dx, y, 0.48));
          }
        }
        // Wavy rounded creamy-ivory calcified rim lip wall framing pool cavity
        ell(p.cx, p.cy, p.rx, p.ry, (x, y, u, v) => {
          const d = u * u + v * v;
          const waveRim = Math.sin(Math.atan2(v, u) * 7 + p.seed) * 0.04;
          const grit = (hash2(x, y) - 0.5) * 0.08;
          if (d + waveRim > 0.74) {
            return pick(STONE, 0.88 - v * 0.24 - u * 0.14 + grit, x, y, 0.38);
          }
          return WATER[0];
        });
      }, rgb("#634d42"), rgb("#291e1a"), 2);
    }
  }

  function drawWaterPool(p, f) {
    cur = main;
    for (let y = Math.floor(p.cy - p.ry * 0.9); y <= Math.ceil(p.cy + p.ry * 0.9); y++) {
      for (let x = Math.floor(p.cx - p.rx * 0.9); x <= Math.ceil(p.cx + p.rx * 0.9); x++) {
        const u = (x - p.cx) / p.rx;
        const v = (y - p.cy) / p.ry;
        const waveRim = Math.sin(Math.atan2(v, u) * 7 + p.seed) * 0.04;
        const d = u * u + v * v;
        if (d + waveRim > 0.74) continue;
        // Luminous crystal-clear glowing turquoise mineral pool with soft animated caustics!
        const r = Math.sqrt(d);
        const ripple = Math.sin(u * 6.0 + f * 0.26 + p.seed) * 0.12 +
                       Math.cos(v * 7.0 - f * 0.22 + p.seed * 2) * 0.09;
        let l = 0.94 - r * 0.78 + ripple;
        if (r > 0.76 && v < -0.1) l -= 0.36; // recessed dark inner shadow wall under upper rim!
        if (r > 0.74 && v > 0.25) l += 0.14;
        main[y * N + x] = pick(WATER, l, x, y, 0.45);
      }
    }
    // Delicate shimmering mineral caustic bands sweeping gently inside pool
    for (let i = -Math.floor(p.rx * 0.52); i <= Math.floor(p.rx * 0.52); i += 2) {
      const u = i / p.rx;
      const wy = Math.round(p.cy + Math.sin(u * 4.2 + f * 0.22 + p.seed) * (p.ry * 0.26));
      if (((i + f) % 7 + 7) % 7 < 2) {
        px(p.cx + i, wy, WATER[7]);
        px(p.cx + i + 1, wy, WATER[6]);
      }
    }
    // Sparkling mineral water glints
    const gp = (f + p.seed * 13) % 16;
    if (gp < 6) {
      const gx = p.cx + ((p.seed * 19) % 17) - 8;
      const gy = p.cy - 2 + (p.seed % 5);
      px(gx, gy, W);
      if (gp === 2 || gp === 3) {
        px(gx - 1, gy, WATER[7]); px(gx + 1, gy, WATER[7]);
        px(gx, gy - 1, WATER[7]); px(gx, gy + 1, WATER[7]);
      }
    }
  }

  function drawStream(x0, y0, y1, w, f, seed) {
    cur = main;
    for (let y = y0; y <= y1; y++) {
      const sway = Math.round(Math.sin(y * 0.18 - f * 0.45 + seed) * 0.9);
      for (let dx = 0; dx < w; dx++) {
        const streak = (y - Math.floor(f * 1.4) + dx * 4 + seed * 7 + 192) % 9;
        const c = streak < 2 ? W : streak < 5 ? WATER[6] : dx === w - 1 ? WATER[3] : WATER[4];
        px(x0 + dx + sway, y, c);
      }
    }
    // Expanding frothy white splash foam ring where cascading ribbon lands!
    const sp = (f + seed * 11) % 14;
    const rr = 3.5 + sp * 0.72;
    const steps = Math.max(14, Math.round(rr * 4.5));
    for (let i = 0; i < steps; i++) {
      if (sp > 9 && i % 2 === 0) continue;
      const a = (i / steps) * Math.PI * 2;
      px(x0 + w * 0.5 + Math.cos(a) * rr, y1 + Math.sin(a) * rr * 0.48, sp < 5 ? W : WATER[6]);
    }
  }

  buildStone();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(stoneBuf);

    // Draw animated glowing turquoise water surfaces inside all 3 tiered pools
    for (const p of POOLS) drawWaterPool(p, f);

    // Four silky cascading turquoise-white water streams linking upper -> middle -> lower!
    drawStream(74, 52, 72, 5, f, 1);
    drawStream(56, 56, 99, 6, f, 2);
    drawStream(97, 87, 107, 6, f, 3);
    drawStream(116, 85, 102, 4, f, 4);

    // Tiny glistening droplets falling off the lowest sculpted calcite rim
    cur = main;
    for (const [dx, off, period] of [[62, 0, 12], [106, 5, 11], [84, 9, 13]]) {
      const t = (f + off) % period;
      if (t < 8) {
        const dy = Math.round(132 + t * 2.2);
        if (dy <= 148) {
          px(dx, dy, t < 3 ? W : WATER[6]);
          px(dx, dy - 1, WATER[5]);
        }
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glowing_calcite_basin_hi;
},
function(){
const wooden_quilt_ladder_rack_hi = (() => {
  // 布を掛けるはしご型キルト掛け　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const rackBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.46) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function partTo(dest, fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.52;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dest[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          dest[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          dest[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const WOOD = R("#422a19", "#634025", "#855934", "#a87648", "#c79660", "#e0b67e", "#f0d2a3", "#fbf0d4");
  const RED_Q = R("#3d0b16", "#661423", "#911f2d", "#bd2d35", "#de4747", "#f27266", "#ffa591");
  const BLU_Q = R("#0e1a3d", "#1a2f63", "#26488f", "#3666ba", "#5289de", "#80b4f5", "#bae0ff");
  const CREAM = R("#9e8a70", "#bfa98b", "#d9c6a7", "#eddfc4", "#f8f0df", "#fffaf0");

  function woodGrain(x, y, base) {
    // Authentic elongated natural birch/oak wood grain fibers
    const fiber = Math.sin(x * 0.72 + snoise(x * 0.14, y * 0.05) * 4.2) * 0.08;
    const micro = (hash2(x, Math.floor(y / 3)) - 0.5) * 0.05;
    return pick(WOOD, base + fiber + micro, x, y, 0.38);
  }

  function buildRack() {
    // Soft grounded floor contact shadows under tapered pale-wood ladder feet
    for (const fx of [36, 128]) {
      for (let y = 140; y <= 145; y++) {
        for (let x = fx - 12; x <= fx + 12; x++) {
          const u = (x - fx) / 12, v = (y - 142.5) / 2.6;
          if (u * u + v * v <= 1 && ((x + y) % 2 === 0 || u * u + v * v < 0.58)) {
            rackBuf[y * N + x] = rgb("#3b3340");
          }
        }
      }
    }

    // Tapered pale-wood A-frame leaning blanket ladder side rails
    partTo(rackBuf, () => {
      for (let y = 18; y <= 142; y++) {
        const u = (y - 18) / 124;
        const lx = 53 - u * 17;
        const rx = 111 + u * 17;
        for (let dx = -5; dx <= 5; dx++) {
          const nu = dx / 5;
          const sheen = 0.68 - nu * 0.42;
          px(lx + dx, y, woodGrain(Math.round(lx + dx), y, sheen));
          px(rx + dx, y, woodGrain(Math.round(rx + dx), y, sheen - 0.10));
        }
        // Bright sunlit left chamfer bevel edge
        px(lx - 5, y, WOOD[7]);
        px(rx - 5, y, WOOD[6]);
      }
      // Subtle organic wood knots along rails
      ell(42, 108, 2.2, 3.6, WOOD[2]);
      ell(118, 66, 2.0, 3.2, WOOD[2]);
    }, rgb("#5c3d24"), rgb("#2e1c10"), 2);

    // Four cylindrical horizontal pale-wood rungs with recessed peg end dowels!
    const rungs = [
      { y: 40, x0: 51, x1: 113 },
      { y: 69, x0: 47, x1: 117 },
      { y: 98, x0: 42, x1: 122 },
      { y: 126, x0: 38, x1: 126 }
    ];
    for (const r of rungs) {
      partTo(rackBuf, () => {
        rect(r.x0, r.y, r.x1 - r.x0 + 1, 7, (x, y) => {
          const v = (y - r.y) / 6;
          const grain = Math.sin(y * 1.1 + snoise(x * 0.08, y * 0.4) * 3.0) * 0.07;
          return pick(WOOD, 0.88 - v * 0.72 + grain, x, y, 0.35);
        });
        seg(r.x0, r.y, r.x1, r.y, WOOD[7]);
        // Small wooden end dowel pegs locking rungs into side rails
        ell(r.x0 - 2, r.y + 3, 1.8, 1.8, WOOD[1]);
        ell(r.x1 + 2, r.y + 3, 1.8, 1.8, WOOD[1]);
      }, rgb("#5c3d24"), rgb("#2e1c10"), 1);
    }
  }

  function drawQuilt(x0, y0, w, h, ramp, outT, outB, sway, backDrop) {
    // Cozy back layer peeking behind rung when swaying
    partTo(main, () => {
      for (let dy = 0; dy < backDrop; dy++) {
        const u = dy / Math.max(1, backDrop);
        const shift = Math.round(Math.sin(u * 1.8) * sway * 1.8);
        for (let dx = 2; dx < w - 2; dx++) {
          const weave = ((dx + dy) % 2 === 0) ? 0.04 : -0.04;
          px(x0 + dx + shift, y0 + dy + 3, pick(ramp, 0.16 - u * 0.08 + weave, x0 + dx, y0 + dy));
        }
      }
    }, outT, outB, 1);

    // Front softly draped calico patchwork quilt fluttering gently in indoor breeze!
    partTo(main, () => {
      for (let dy = 0; dy <= h; dy++) {
        const u = dy / h;
        const shift = Math.sin(u * 1.95) * sway * 5.8 + (u * u) * sway * 3.0;
        const fold = Math.round(Math.sin(u * Math.PI) * 2.4);
        for (let dx = 0; dx < w; dx++) {
          // Soft rounded quilt corners at lower hem
          if (dy >= h - 1 && (dx < 2 || dx > w - 3)) continue;
          const sx = Math.round(x0 + dx + shift + fold);
          const sy = y0 + dy;
          // Distinct 11x11 calico patchwork squares alternating color & warm cream!
          const pxIdx = Math.floor(dx / 11);
          const pyIdx = Math.floor((dy + 2) / 11);
          const inX = dx % 11;
          const inY = (dy + 2) % 11;
          const isCream = (pxIdx + pyIdx) % 2 === 1;
          // Authentic cotton-linen warp/weft woven micro-texture + soft drape shading
          const weave = ((dx % 2 === 0) ? 0.03 : -0.03) + ((dy % 2 === 0) ? 0.02 : -0.02);
          const drape = Math.sin(dx * 0.24 + u * 2.2) * 0.08;
          const topRoll = dy <= 3 ? (3 - dy) * 0.09 : 0;
          const botSh = u > 0.78 ? -(u - 0.78) * 0.85 : 0;
          const rightSh = dx > w - 7 ? -0.14 : 0;

          let col;
          if (dy >= h - 4) {
            // Double-stitched cloth binding hem along quilt bottom
            col = pick(ramp, 0.30 + weave + drape, sx, sy, 0.35);
          } else if (isCream) {
            let cl = 0.72 + weave + drape + topRoll + botSh * 0.7 + rightSh;
            // Tiny delicate calico diamond flower motif centered inside cream square!
            if (Math.abs(inX - 5) + Math.abs(inY - 5) <= 2 && !(inX === 5 && inY === 5)) {
              col = pick(ramp, 0.62, sx, sy, 0.25);
            } else if (inX === 5 && inY === 5) {
              col = CREAM[5];
            } else {
              col = pick(CREAM, cl, sx, sy, 0.4);
            }
          } else {
            let rl = 0.56 + weave + drape + topRoll + botSh + rightSh;
            if (dx < 10 && u < 0.55) rl += 0.14;
            col = pick(ramp, rl, sx, sy, 0.42);
          }
          // Crisp dashed hand-quilting stitch lines tracing patch seams!
          if ((inX === 0 && dy % 4 < 2) || (inY === 0 && dx % 4 < 2)) {
            col = isCream ? ramp[2] : CREAM[3];
          }
          px(sx, sy, col);
        }
      }
      // Sunlit rounded crest across top cloth fold draping over wooden rung
      seg(x0 + 2, y0, x0 + w - 3, y0, ramp[6], 1);
      seg(x0 + 3, y0 + 1, x0 + w - 4, y0 + 1, CREAM[4], 1);
    }, outT, outB, 1);
  }

  buildRack();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const swayR = Math.sin(ph);
    const swayB = Math.sin(ph - 1.15);

    main.set(rackBuf);

    // Subtle soft ambient occlusion drop-shadows cast by hanging quilts onto wooden rungs/rails
    cur = main;
    for (const [qx, qy, qw] of [[49, 89, 44], [73, 122, 45]]) {
      for (let sy = qy; sy <= qy + 5; sy++) {
        for (let sx = qx + 2; sx <= qx + qw - 1; sx++) {
          const idx = sy * N + sx;
          if (rackBuf[idx] && (sy < qy + 3 || (sx + sy) % 2 === 0)) {
            main[idx] = WOOD[1];
          }
        }
      }
    }

    // Upper-left cozy RED calico patchwork quilt draped warmly over rung 1
    drawQuilt(49, 38, 44, 51, RED_Q, rgb("#591121"), rgb("#29050e"), swayR, 34);

    // Lower-right cozy BLUE calico patchwork quilt draped warmly over rung 2
    drawQuilt(73, 67, 45, 55, BLU_Q, rgb("#1c3366"), rgb("#0a132b"), swayB, 36);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_quilt_ladder_rack_hi;
},
function(){
const squeaky_rubber_octopus_hi = (() => {
  // ぴゅっと鳴る桃色のお風呂タコ　12fps・48コマ
  const N = 164, P = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const zbuf = new Float32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function smoothstep(a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  // Hue-shifted glossy pink bath-rubber ramp (deep plum shadow -> electric magenta -> coral pink -> creamy rose)
  const PINK = R("#5e143d", "#871b4f", "#b52862", "#da3f78", "#f15a91", "#ff77ab", "#ff96bf", "#ffb6d4", "#ffd5e6", "#fff1f6");
  const SUCKER = R("#a33a62", "#d45e8a", "#f78ab0", "#ffb9cf", "#ffe2ec");
  const CHEEK = R("#e84276", "#ff6896", "#ff92b3");
  const EYE = R("#14091b", "#22122e", "#38224a");
  const BUBBLE = R("#8abce0", "#b6dcf5", "#dff2ff", "#ffffff");
  const OUT_D = hex("#320d26"), OUT_M = hex("#5b193d"), OUT_L = hex("#8a2b59");
  const OUT_BUB = hex("#4c7ea8");
  const WHITE = hex("#fffcfe");

  // Paint a soft spherical / capsule tentacle onto buf with depth
  function drawEllipsoid(cx, cy, rx, ry, ramp, zBase, specPow = 0.35) {
    const x0 = Math.max(8, Math.floor(cx - rx - 1)), x1 = Math.min(N - 9, Math.ceil(cx + rx + 1));
    const y0 = Math.max(12, Math.floor(cy - ry - 1)), y1 = Math.min(N - 9, Math.ceil(cy + ry + 1));
    const invRx = 1 / rx, invRy = 1 / ry;
    const dScale = Math.min(rx, ry) * 0.5;
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) * invRy;
      const vv = v * v;
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) * invRx;
        const rr = u * u + vv;
        if (rr > 1) continue;
        const z = Math.sqrt(1 - rr);
        const depth = zBase + z * dScale;
        const idx = row + x;
        if (depth < zbuf[idx]) continue;
        zbuf[idx] = depth;
        const ndl = clamp(-0.46 * u - 0.58 * v + 0.67 * z, 0, 1);
        const sp = clamp(-0.34 * u - 0.45 * v + 0.82 * z, 0, 1);
        const sp2 = sp * sp;
        const spec = sp2 * sp2 * sp2 * specPow * 0.9;
        const rim = v > 0.55 ? (v - 0.55) * 1.4 * (1 - z) * 0.35 : 0;
        const l = 0.11 + ndl * 0.72 + spec + rim;
        if (l > 0.96 && spec > 0.22) buf[idx] = WHITE;
        else buf[idx] = pick(ramp, l, x, y, 0.30);
      }
    }
  }

  // Draw curved tentacle segment chain with suction cups underneath (fast 7-step sweep)
  function drawTentacle(pts, r0, r1, z0, z1, suckers) {
    const steps = 6;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const mt = 1 - t;
      const cx = mt * mt * pts[0] + 2 * mt * t * pts[2] + t * t * pts[4];
      const cy = mt * mt * pts[1] + 2 * mt * t * pts[3] + t * t * pts[5];
      const r = r0 + (r1 - r0) * Math.sqrt(t);
      const z = z0 + (z1 - z0) * t;
      drawEllipsoid(cx, cy, r * 1.08, r * 0.94, PINK, z, 0.40);
      if (suckers && (s === 3 || s === 5)) {
        const sr = Math.max(2.6, r * 0.42);
        const sy = cy + r * 0.50;
        const sx = cx + (pts[4] > 82 ? -r * 0.08 : r * 0.08);
        drawEllipsoid(sx, sy, sr * 1.15, sr * 0.72, SUCKER, z + r * 0.32, 0.12);
        const dx0 = Math.round(sx), dy0 = Math.round(sy + 0.5);
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
          if (Math.abs(ox) + Math.abs(oy) <= 1) {
            const idx = (dy0 + oy) * N + (dx0 + ox);
            if (zbuf[idx] <= z + r * 0.85) buf[idx] = PINK[1];
          }
        }
      }
    }
  }

  // Tight bounding-box internal crease pass (fast!)
  function applyDepthCreases() {
    for (let y = 26; y < 145; y++) {
      const row = y * N;
      for (let x = 10; x < 154; x++) {
        const i = row + x;
        const z = zbuf[i];
        if (z <= -90) continue;
        const zR = zbuf[i + 1], zD = zbuf[i + N];
        const minN = Math.min(zbuf[i - 1], zR, zbuf[i - N], zD);
        if (z - minN > 14.5 && minN > -90) {
          buf[i] = (zD < z - 14.5 || zR < z - 14.5) ? OUT_D : OUT_M;
        }
      }
    }
  }

  function renderBubble(cx, cy, r) {
    const x0 = Math.max(8, Math.floor(cx - r - 2)), x1 = Math.min(N - 9, Math.ceil(cx + r + 2));
    const y0 = Math.max(10, Math.floor(cy - r - 2)), y1 = Math.min(N - 9, Math.ceil(cy + r + 2));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / r;
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / r;
        const rr = u * u + v * v;
        if (rr > 1) {
          // Outline check directly without full-buffer tmp scan!
          if (Math.hypot((x - cx) / (r + 1.1), (y - cy) / (r + 1.1)) <= 1.0 && !buf[row + x]) {
            buf[row + x] = OUT_BUB;
          }
          continue;
        }
        const rim = Math.sqrt(rr);
        let col;
        if (u < -0.18 && v < -0.18 && rim < 0.72 && Math.hypot(u + 0.34, v + 0.34) < 0.36) col = BUBBLE[3];
        else if (rim > 0.76) col = (u + v > 0.1) ? BUBBLE[0] : BUBBLE[3];
        else col = pick(BUBBLE, 0.35 + (0.65 - rim * 0.5) - 0.25 * (u + v), x, y, 0.3);
        buf[row + x] = col;
      }
    }
  }

  const mask = new Uint8Array(N * N);

  // Bake ultra-smooth 28-step curled rubber tentacles once at init for silky visuals & blazing <1ms frames!
  const tentBuf = new Uint32Array(N * N);
  const tentZ = new Float32Array(N * N);
  buf.fill(0);
  zbuf.fill(-100);
  function bakeTentacle(pts, r0, r1, z0, z1) {
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, mt = 1 - t;
      const cx = mt * mt * pts[0] + 2 * mt * t * pts[2] + t * t * pts[4];
      const cy = mt * mt * pts[1] + 2 * mt * t * pts[3] + t * t * pts[5];
      const r = r0 + (r1 - r0) * Math.sqrt(t);
      const z = z0 + (z1 - z0) * t;
      drawEllipsoid(cx, cy, r * 1.08, r * 0.94, PINK, z, 0.40);
      if (s === 13 || s === 20 || s === 25) {
        const sr = Math.max(2.6, r * 0.42);
        const sy = cy + r * 0.50;
        const sx = cx + (pts[4] > 82 ? -r * 0.08 : r * 0.08);
        drawEllipsoid(sx, sy, sr * 1.15, sr * 0.72, SUCKER, z + r * 0.32, 0.12);
        const dx0 = Math.round(sx), dy0 = Math.round(sy + 0.5);
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
          if (Math.abs(ox) + Math.abs(oy) <= 1) {
            const idx = (dy0 + oy) * N + (dx0 + ox);
            if (zbuf[idx] <= z + r * 0.85) buf[idx] = PINK[1];
          }
        }
      }
    }
  }
  bakeTentacle([58, 92, 34, 92, 22, 108], 11.5, 9.2, -18, -8);
  bakeTentacle([106, 92, 130, 92, 142, 108], 11.5, 9.2, -18, -8);
  bakeTentacle([62, 95, 32, 106, 26, 126], 13.0, 10.6, -2, 8);
  bakeTentacle([102, 95, 132, 106, 138, 126], 13.0, 10.6, -2, 8);
  bakeTentacle([70, 97, 48, 114, 44, 135], 13.2, 11.0, 12, 22);
  bakeTentacle([94, 97, 116, 114, 120, 135], 13.2, 11.0, 12, 22);
  bakeTentacle([77, 98, 68, 119, 65, 136], 12.2, 10.2, 26, 36);
  bakeTentacle([87, 98, 96, 119, 99, 136], 12.2, 10.2, 26, 36);
  applyDepthCreases();
  tentBuf.set(buf);

  const drops = [
    { ph: 0.04, bx: 48, by: 36, dx: -12, dy: -11, r: 5.4 },
    { ph: 0.12, bx: 118, by: 35, dx: 13, dy: -10, r: 5.0 },
    { ph: 0.22, bx: 82, by: 29, dx: 2, dy: -8, r: 4.2 },
    { ph: 0.38, bx: 34, by: 70, dx: -14, dy: -12, r: 4.6 },
    { ph: 0.56, bx: 132, by: 66, dx: 12, dy: -13, r: 5.0 },
    { ph: 0.72, bx: 60, by: 31, dx: -8, dy: -8, r: 3.8 }
  ];

  function renderOctopus(t) {
    // Smooth squeeze cycle: gentle idle -> plump squish down -> bouncy pop back!
    const w = t / P * Math.PI * 2;
    const sqPulse = Math.max(0, Math.sin(w)) * Math.max(0, Math.sin(w)) * (0.6 + 0.4 * Math.sin(w * 2 - 0.6));
    const stretch = -Math.sin(w) * 0.035;
    const sq = sqPulse * 0.15 + stretch;
    const sway = Math.sin(w) * 1.8;

    const headRx = 41.5 * (1 + sq * 0.55);
    const headRy = 38.0 * (1 - sq * 0.85);
    const headCx = 82 + sway * 0.35;
    const headCy = 66 + sq * 36;

    // Copy pre-baked velvety curled tentacles directly (no per-frame zbuf!)
    buf.fill(0);
    const tyOff = Math.round(sq * 12);
    for (let y = 78; y <= 148; y++) {
      const sy = y - tyOff;
      if (sy < 76 || sy > 150) continue;
      buf.set(tentBuf.subarray(sy * N + 8, sy * N + 156), y * N + 8);
    }

    // Sculpted plump rubber dome head strictly in front of tentacles!
    const hx0 = Math.max(8, Math.floor(headCx - headRx - 3)), hx1 = Math.min(N - 9, Math.ceil(headCx + headRx + 3));
    const hy0 = Math.max(12, Math.floor(headCy - headRy - 3)), hy1 = Math.min(N - 9, Math.ceil(headCy + headRy + 3));
    const invHeadRx = 1 / headRx, invHeadRy = 1 / headRy;
    for (let y = hy0; y <= hy1; y++) {
      const vRaw = (y - headCy) * invHeadRy;
      const invWiden = 1 / (1 + 0.10 * smoothstep(-0.2, 0.85, vRaw));
      const row = y * N;
      const isTop = vRaw < 0;
      const isDentBand = vRaw < -0.15;
      const isDipBand = vRaw < -0.35;
      for (let x = hx0; x <= hx1; x++) {
        const u = (x - headCx) * invHeadRx * invWiden;
        const uu = u * u;
        if (uu > 1) continue;
        const dentExp = isTop && sqPulse > 0.01 ? Math.exp(-uu * 3.8) : 0;
        const v = vRaw + (isTop ? sqPulse * 0.24 * dentExp : 0);
        const rr = uu + v * v;
        if (rr > 1) continue;
        const z = Math.sqrt(1 - rr);
        const idx = row + x;

        const dentSlope = isDentBand ? sqPulse * 0.85 * dentExp : 0;
        const nu = u * 0.92;
        const nv = v * 0.92 + dentSlope * (vRaw < -0.5 ? 0.5 : -0.35);
        const invN = 1 / (Math.sqrt(nu * nu + nv * nv + z * z) || 1);
        const nx = nu * invN, ny = nv * invN, nz = z * invN;

        const ndl = clamp(-0.44 * nx - 0.56 * ny + 0.70 * nz, 0, 1);
        const rimBounce = ny > 0.45 ? clamp((ny - 0.45) * 1.15, 0, 1) * (1 - nz * 0.8) * 0.26 : 0;
        const duS = (u + 0.36) * 1.25, dvS = (v + 0.42) * 1.8;
        const sDist2 = duS * duS + dvS * dvS;
        const sBand = sDist2 < 0.2025 ? smoothstep(0.45, 0.08, Math.sqrt(sDist2)) * (0.48 + 0.35 * (1 - sqPulse)) : 0;
        const sDot = (u < 0 && v < -0.35 && ((u + 0.14) * (u + 0.14) * 4.84 + (v + 0.58) * (v + 0.58) * 7.84 < 0.048)) ? 0.55 : 0;
        const sRight = (u > 0.2 && v < 0) ? smoothstep(0.32, 0.05, Math.hypot((u - 0.48) * 2.1, (v + 0.36) * 1.6)) * 0.28 : 0;
        const dipAO = isDipBand ? sqPulse * 0.24 * dentExp : 0;
        const l = 0.16 + ndl * 0.64 + rimBounce + sBand * 0.45 + sDot + sRight - dipAO;
        if (sDist2 < 0.0256 && u < -0.22 && v < -0.26) buf[idx] = WHITE;
        else if (u < -0.35 && v < 0 && ((u + 0.56) * (u + 0.56) * 5.76 + (v + 0.18) * (v + 0.18) * 3.61 < 0.04)) buf[idx] = PINK[9];
        else buf[idx] = pick(PINK, l, x, y, 0.28);
      }
    }

    // Rosy soft blush ovals on cheeks
    const faceY = headCy + 14 + sq * 8;
    for (const side of [-1, 1]) {
      const bx = headCx + side * 24.5, by = faceY + 4.5;
      for (let y = Math.floor(by - 6); y <= Math.ceil(by + 6); y++) {
        for (let x = Math.floor(bx - 9); x <= Math.ceil(bx + 9); x++) {
          const d = Math.hypot((x - bx) / 8.5, (y - by) / 5.2);
          if (d < 1) {
            const idx = y * N + x;
            if (d < 0.55) buf[idx] = CHEEK[1];
            else if (bd(x, y) > (d - 0.55) * 1.2) buf[idx] = CHEEK[2];
          }
        }
      }
    }

    // Cute tiny O-shaped squeaker mouth nozzle protruding slightly
    const mx = Math.round(headCx), my = Math.round(faceY + 5.5);
    for (let y = my - 5; y <= my + 5; y++) {
      const mv = (y - my) / 5.2;
      for (let x = mx - 6; x <= mx + 6; x++) {
        const mu = (x - mx) / 6.2;
        const rr = mu * mu + mv * mv;
        if (rr > 1) continue;
        const z = Math.sqrt(1 - rr);
        buf[y * N + x] = pick(PINK, 0.14 + clamp(-0.46 * mu - 0.58 * mv + 0.67 * z, 0, 1) * 0.72, x, y, 0.24);
      }
    }
    for (let y = my - 3; y <= my + 3; y++) {
      for (let x = mx - 3; x <= mx + 3; x++) {
        if ((x - mx) * (x - mx) + (y - my) * (y - my) <= 8.5) {
          buf[y * N + x] = (y < my ? OUT_M : OUT_D);
        }
      }
    }

    // Big adorable round glossy eyes with double sparkles
    const blink = (t >= 34 && t <= 36);
    for (const side of [-1, 1]) {
      const ex = headCx + side * 14.5;
      const ey = faceY - 5.5;
      if (blink) {
        for (let ox = -8; ox <= 8; ox++) {
          const arcY = Math.round(ey + 2 - (1 - (ox / 8) * (ox / 8)) * 3);
          for (let oy = 0; oy < 3; oy++) {
            buf[(arcY + oy) * N + Math.round(ex + ox)] = OUT_D;
          }
        }
      } else {
        for (let y = Math.floor(ey - 11); y <= Math.ceil(ey + 11); y++) {
          for (let x = Math.floor(ex - 10); x <= Math.ceil(ex + 10); x++) {
            const u = (x - ex) / 8.8, v = (y - ey) / 9.8;
            const d = u * u + v * v;
            if (d > 1.18) continue;
            const idx = y * N + x;
            if (d > 0.96) { buf[idx] = OUT_M; continue; }
            let col = EYE[0];
            if (v > 0.28 && d < 0.72) col = EYE[2];
            else if (v > 0.05 && u > -0.3) col = EYE[1];
            // Soft rosy bottom bounce crescent in eye
            if (v > 0.56 && Math.abs(u) < 0.55) col = hex("#4e2c52");
            // Big upper-left crisp white gleam
            if (Math.hypot((u + 0.34) * 1.1, (v + 0.36) * 1.0) < 0.34) col = WHITE;
            // Small lower-right secondary gleam
            if (Math.hypot((u - 0.34) * 1.4, (v - 0.30) * 1.4) < 0.19) col = hex("#ffdff0");
            buf[idx] = col;
          }
        }
      }
    }

    // External selective colored outline (tight fast bounds)
    mask.fill(0, 18 * N, 152 * N);
    for (let y = 18; y < 150; y++) {
      const row = y * N;
      for (let x = 8; x < 156; x++) {
        if (buf[row + x]) mask[row + x] = 1;
      }
    }
    for (let y = 18; y < 150; y++) {
      const row = y * N;
      for (let x = 8; x < 156; x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          const upLeft = (mask[i + 1] || mask[i + N]) && !mask[i - 1] && !mask[i - N];
          const botRight = (mask[i - 1] || mask[i - N]);
          buf[i] = upLeft && y < 74 ? OUT_L : botRight && (y > 92 || x > 92) ? OUT_D : OUT_M;
        }
      }
    }
    // Thicker firm dark shadow underline at very bottom contacts
    for (let y = 110; y < 152; y++) {
      const row = y * N;
      for (let x = 8; x < 156; x++) {
        const i = row + x;
        if (!mask[i] && mask[i - N] && !mask[i + N]) {
          buf[i] = OUT_D;
        }
      }
    }

    // Cute popping white water-pearl droplets / bath bubbles reacting to the squeeze!
    for (const d of drops) {
      let u = (t / P - d.ph);
      u = ((u % 1) + 1) % 1;
      if (u < 0.42) {
        const p = u / 0.42;
        const arc = Math.sin(p * Math.PI);
        const rad = d.r * (0.45 + 0.65 * Math.min(1, p * 3.0)) * (1 - smoothstep(0.75, 1, p));
        if (rad >= 1.5) {
          const cx = d.bx + d.dx * p;
          const cy = d.by + d.dy * Math.sin(p * Math.PI * 0.78) - arc * 4;
          renderBubble(cx, cy, rad);
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  }

  return function(frame = 0) {
    return renderOctopus(((frame % P) + P) % P);
  };
})();
return squeaky_rubber_octopus_hi;
},
function(){
const stone_ice_cellar_mound_hi = (() => {
  // 草屋根の半地下石造り氷貯蔵庫　12fps・48コマ
  const N = 164, P = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.34) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Rich natural hue-shifted palettes
  const GRASS = R("#1a3822", "#244f2c", "#326b36", "#45883e", "#5fa343", "#81bf4d", "#a6d85b", "#ccf076");
  const SOIL = R("#281a14", "#3d281c", "#563826", "#704b34");
  const STONE = R("#2f3844", "#465261", "#606e7d", "#7b8997", "#97a4b0", "#b4bfc9", "#d2dce4");
  const MOSS = R("#294d26", "#3d6e2e", "#5a9238", "#7db648");
  const WOOD = R("#2b1710", "#472617", "#69391f", "#8a4d28", "#ab6635", "#c88248", "#dea062");
  const IRON = R("#1d2330", "#303a4d", "#48556c", "#6c7c96", "#9fb0c8");
  const MIST = R("#7eb3cf", "#a8d2ea", "#cde9f7", "#eaf8ff", "#ffffff");
  const OUT_D = hex("#182120"), OUT_M = hex("#2d3a34"), OUT_L = hex("#3e5b38");
  const OUT_MIST = hex("#6b9ec2");

  // Bake static cellar mound into base[]
  const cx = 82, groundY = 132;

  function pxBase(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    base[y * N + x] = col;
    occ[y * N + x] = 1;
  }

  // 1) Ventilation stone chimney (upper right behind/emerging from dome)
  const chX = 112, chW = 24, chTop = 28, chBot = 78;
  for (let y = chTop; y <= chBot; y++) {
    const flare = (y < chTop + 10 ? 3 : 0);
    for (let x = chX - chW / 2 - flare; x <= chX + chW / 2 + flare; x++) {
      const dx = (x - chX) / (chW / 2 + flare);
      const n = vnoise(x * 0.25, y * 0.25);
      const fine = hash2(x, y);
      let l = 0.56 - dx * 0.34 + (n - 0.5) * 0.26 + (fine - 0.5) * 0.08;
      if (y === chTop + 10) l -= 0.28; // cap underside shadow
      // Masonry joint lines
      const row = Math.floor((y - chTop) / 9);
      const off = (row % 2) * 6;
      const inHoriz = (y - chTop) % 9 === 0 && y > chTop + 10;
      const inVert = (Math.floor(x + off) % 12 === 0) && y > chTop + 10;
      let col;
      if (inHoriz || inVert) col = STONE[0];
      else if (y > chTop + 10 && y < chTop + 19 && dx > 0.1 && n > 0.48) col = pick(MOSS, 0.45 + n * 0.3, x, y);
      else col = pick(STONE, l, x, y, 0.32);
      pxBase(x, y, col);
    }
  }
  // Chimney recessed dark flue rim
  for (let x = chX - 7; x <= chX + 7; x++) {
    pxBase(x, chTop + 1, STONE[0]);
    pxBase(x, chTop + 2, hex("#19202a"));
    pxBase(x, chTop + 3, hex("#131820"));
  }
  // Chimney stone cap lip bevel
  for (let x = chX - 15; x <= chX + 15; x++) {
    if (x < chX + 10) pxBase(x, chTop, STONE[6]);
  }

  // 2) Rounded grass-turf earth mound dome
  for (let y = 44; y <= groundY; y++) {
    for (let x = 16; x <= 148; x++) {
      const dx = (x - cx) / 62;
      const dy = (y - groundY) / 80;
      const d = Math.hypot(dx, dy);
      const bump = (vnoise(x * 0.14, y * 0.14) - 0.5) * 0.09 + (vnoise(x * 0.35, y * 0.35) - 0.5) * 0.04;
      if (d + bump > 1.0) continue;
      // Flatten underside base softly
      if (y > groundY - 4 && Math.abs(x - cx) > 58) continue;

      const light = clamp(0.62 - dx * 0.34 - (dy + 0.5) * 0.48, 0, 1);
      const nz = vnoise(x * 0.19, y * 0.19);
      const fine = hash2(x, y);
      // Organic blade striations
      const blade = Math.sin((x + Math.sin(y * 0.18) * 3) * 0.9) * 0.5 + 0.5;
      let col;
      // Earthy exposed soil band along very bottom turf edges
      if (y > groundY - 12 && Math.abs(x - cx) > 40) {
        const sl = 0.35 + light * 0.45 + (nz - 0.5) * 0.28;
        col = pick(SOIL, sl, x, y, 0.3);
      } else {
        let gl = light * 0.78 + (nz - 0.45) * 0.36 + (blade - 0.5) * 0.14 + (fine - 0.5) * 0.06;
        // Bright crown highlights & shadowed lower rim
        if (d > 0.86 && dy < -0.25) gl += 0.16;
        if (d > 0.88 && dx > 0.15) gl -= 0.18;
        col = pick(GRASS, gl, x, y, 0.36);
        // Tiny golden-cream wildflower/clover specks on sunlit left slope
        if (dx < 0.25 && dy < -0.28 && hash2(x >> 1, y >> 1) > 0.985 && (x & 1) === 0 && (y & 1) === 0) {
          col = hash2(x + 7, y) > 0.5 ? hex("#fff4a8") : hex("#ffdfee");
        }
      }
      pxBase(x, y, col);
    }
  }

  // Tufted lush grass blades overhanging top edge and stone arch crest
  for (let i = -38; i <= 38; i++) {
    const t = i / 38;
    const gx = Math.round(cx + t * 57);
    const baseArc = groundY - Math.sqrt(Math.max(0, 1 - t * t)) * 77;
    const len = 3 + Math.floor(hash2(i * 11, 3) * 6);
    const tilt = Math.round(t * 2);
    for (let k = 0; k < len; k++) {
      const col = GRASS[clamp(Math.floor(4 + (1 - Math.abs(t)) * 2.5 - t * 1.4 - k * 0.2), 2, 7)];
      pxBase(gx + Math.round(tilt * k / len), baseArc - k, col);
    }
  }

  // 3) Thick recessed semicircular stone retaining wall & individual carved arch voussoirs
  const archCx = cx, archCy = 104, rIn = 27.5, rOut = 43.5;
  // Base wall shoulder stones flanking door below arch springline
  for (let y = archCy; y <= groundY; y++) {
    for (let x = archCx - 46; x <= archCx + 46; x++) {
      const dx = Math.abs(x - archCx);
      if (dx < rIn) continue;
      if (dx > 43 + (vnoise(x * 0.2, y * 0.2) - 0.5) * 4) continue;
      const side = x < archCx ? -1 : 1;
      const row = Math.floor((y - archCy) / 9);
      const localY = (y - archCy) % 9;
      const stoneIdx = row * 2 + (dx > 35 ? 1 : 0);
      const tone = (hash2(stoneIdx, side + 5) - 0.5) * 0.18;
      const pit = (vnoise(x * 0.35, y * 0.35) - 0.5) * 0.22;
      let col;
      if (localY === 0 || (Math.abs(dx - 35) < 0.7)) {
        col = hash2(x, y) > 0.72 ? MOSS[1] : STONE[0];
      } else {
        const edgeBevel = localY === 1 ? 0.16 : localY === 8 ? -0.18 : 0;
        let l = 0.50 - side * 0.12 + tone + pit + edgeBevel;
        if (dx < rIn + 3) l -= 0.16;
        col = pick(STONE, l, x, y, 0.32);
        if (dx > 38 && y < archCy + 10 && hash2(x * 3, y) > 0.65) col = pick(MOSS, 0.5 + pit, x, y);
      }
      pxBase(x, y, col);
    }
  }
  // Carved radial stone arch voussoirs (11 wedge stones + top keystone)
  const N_VOUS = 11;
  for (let y = archCy - rOut - 3; y <= archCy + 1; y++) {
    for (let x = archCx - rOut - 3; x <= archCx + rOut + 3; x++) {
      const dx = x - archCx, dy = y - archCy;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(-dy, -dx); // 0=left, PI=right
      if (ang < -0.02 || ang > Math.PI + 0.02) continue;
      const slot = ang / Math.PI * N_VOUS;
      const sIdx = clamp(Math.floor(slot), 0, N_VOUS - 1);
      const isKey = (sIdx === 5);
      const rMax = rOut + (isKey ? 3.5 : 0) + (hash2(sIdx, 9) - 0.5) * 2.2;
      const rMin = rIn - (isKey ? 1.5 : 0);
      if (r < rMin || r > rMax) continue;
      const frac = slot - sIdx;
      const seam = Math.min(frac, 1 - frac) * r * (Math.PI / N_VOUS);
      const pit = (vnoise(x * 0.32, y * 0.32) - 0.5) * 0.24;
      const tone = (hash2(sIdx, 17) - 0.5) * 0.16;
      let col;
      if (seam < 0.85 || r < rMin + 1.0) {
        col = hash2(x, y) > 0.68 ? MOSS[0] : STONE[0];
      } else {
        const keyLight = 0.64 - (dx / rOut) * 0.26 - (dy / rOut) * 0.18;
        const bevel = (r > rMax - 2.3 ? 0.18 : r < rMin + 3.0 ? -0.16 : 0) + (frac < 0.16 ? 0.10 : frac > 0.84 ? -0.14 : 0);
        col = pick(STONE, keyLight + tone + pit + bevel, x, y, 0.3);
        // Lush moss tufts clinging to upper-left arch stones
        if (r > rMax - 5.5 && vnoise(x * 0.28, y * 0.28) > 0.60) {
          col = pick(MOSS, 0.45 + (0.6 - dx / rOut) * 0.35, x, y, 0.3);
        }
      }
      pxBase(x, y, col);
    }
  }
  // Overhanging turf brow tufts framing the stone arch
  for (let i = -24; i <= 24; i++) {
    const t = i / 24;
    const bx = archCx + t * 44;
    const by = archCy - Math.sqrt(Math.max(0, 1 - t * t)) * 44 - 1;
    const h = 2 + Math.floor(hash2(i * 7, 21) * 4);
    if (Math.abs(i) > 3 && Math.abs(i) < 21) {
      for (let k = 0; k < h; k++) {
        pxBase(bx, by + k - 1, GRASS[clamp(3 + Math.floor((1 - t) * 1.5), 1, 6)]);
      }
    }
  }

  // 4) Recessed shadow + sturdy vertical-plank oak cellar door
  for (let y = archCy - 27; y <= groundY - 6; y++) {
    for (let x = archCx - 26; x <= archCx + 26; x++) {
      const dx = x - archCx, dy = y - archCy;
      if (dy < 0 && Math.hypot(dx, dy) > 26.5) continue;
      // Dark recess shadow inside stone doorway frame
      const inGap = Math.hypot(dx, dy) > 24.5 && dy < 0 || Math.abs(dx) > 24.5;
      if (inGap || y === groundY - 6) {
        pxBase(x, y, hex("#131d28"));
        continue;
      }
      const plankW = 9.8;
      const pIdx = Math.floor((dx + 25) / plankW);
      const localX = ((dx + 25) % plankW + plankW) % plankW;
      const pTone = (hash2(pIdx, 41) - 0.5) * 0.16;
      const grain = Math.sin((y * 0.16 + hash2(pIdx, 13) * 12) + Math.sin(x * 0.9) * 0.6) * 0.08
                  + (vnoise(x * 0.7, y * 0.12) - 0.5) * 0.18;
      // Top shadow under recessed arch
      const archDist = dy < 0 ? 25 - Math.hypot(dx, dy) : 25 - Math.abs(dx);
      const ao = clamp(archDist / 8, 0, 1);
      if (localX < 1.0) {
        pxBase(x, y, WOOD[0]);
      } else {
        let l = 0.42 + pTone + grain + (localX < 2.2 ? 0.09 : localX > plankW - 1.4 ? -0.14 : 0);
        l *= (0.42 + 0.58 * ao);
        // Subtle frosty pale-blue bounce at very bottom seam near leaking cold air
        if (y > groundY - 14 && (x + y) % 2 === 0 && hash2(x, y) > 0.58) {
          pxBase(x, y, pick(MIST, 0.25 + (y - (groundY - 14)) * 0.08, x, y));
        } else {
          pxBase(x, y, pick(WOOD, l, x, y, 0.28));
        }
      }
    }
  }
  // Forged iron hinge straps across wooden door
  for (const hy of [98, 118]) {
    const xEnd = archCx + (hy === 98 ? 11 : 13);
    for (let y = hy - 2; y <= hy + 3; y++) {
      for (let x = archCx - 24; x <= xEnd; x++) {
        const edge = (y === hy - 2 || y === hy + 3 || x === xEnd);
        const l = y === hy - 1 ? 0.72 : y === hy + 2 ? 0.18 : 0.44 + (hash2(x, y) - 0.5) * 0.15;
        pxBase(x, y, edge ? IRON[0] : pick(IRON, l, x, y, 0.2));
      }
    }
    // Iron strap rivets
    for (const rx of [archCx - 20, archCx - 8, xEnd - 4]) {
      pxBase(rx, hy, IRON[4]);
      pxBase(rx + 1, hy + 1, IRON[1]);
    }
  }
  // Iron ring door handle on right side
  const hX = archCx + 15, hY = 109;
  for (let y = hY - 5; y <= hY + 6; y++) {
    for (let x = hX - 5; x <= hX + 5; x++) {
      const d = Math.hypot(x - hX, y - (hY + 1));
      if (d >= 3.0 && d <= 5.0) pxBase(x, y, (y < hY && x < hX + 1) ? IRON[4] : IRON[1]);
    }
  }
  for (let y = hY - 4; y <= hY - 1; y++) for (let x = hX - 2; x <= hX + 2; x++) pxBase(x, y, y === hY - 3 ? IRON[3] : IRON[0]);

  // 5) Wide dressed granite threshold step & grassy base skirt
  for (let y = groundY - 5; y <= groundY + 4; y++) {
    for (let x = archCx - 30; x <= archCx + 30; x++) {
      const top = y < groundY - 2;
      const n = vnoise(x * 0.3, y * 0.3);
      let l = top ? 0.76 - (x - archCx) * 0.004 : 0.34 + (n - 0.5) * 0.22;
      if (y === groundY - 2) l = 0.85;
      if (y === groundY + 4) l = 0.14;
      pxBase(x, y, pick(STONE, l, x, y, 0.28));
    }
  }
  // Soft rounded turf apron extending wide on both sides of the mound
  for (let y = groundY - 4; y <= groundY + 6; y++) {
    for (let x = 14; x <= 150; x++) {
      if (Math.abs(x - archCx) < 30 && y <= groundY + 4) continue;
      const edgeFade = 1 - Math.abs(x - cx) / 70;
      if (edgeFade <= 0) continue;
      if (y > groundY + 3 + edgeFade * 3) continue;
      const n = vnoise(x * 0.25, y * 0.25);
      const l = y < groundY ? 0.62 - (x - cx) * 0.003 + n * 0.2 : 0.24 + n * 0.18;
      pxBase(x, y, pick(GRASS, l, x, y, 0.3));
    }
  }

  // Selective colored outline around the whole cellar silhouette
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        base[i] = y > groundY - 8 ? OUT_D : (y < 64 && x < 92) ? OUT_L : OUT_M;
      }
    }
  }
  // Bottom solid grounding line
  for (let y = groundY; y < N - 2; y++) {
    for (let x = 4; x < N - 4; x++) {
      const i = y * N + x;
      if (!occ[i] && occ[i - N]) base[i] = OUT_D;
    }
  }

  // Helper: draw opaque Bayer-dithered chilly mist puff
  function drawMistPuff(cx, cy, rx, ry, density, withRim) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const d = Math.hypot(u, v);
        if (d > 1.0) continue;
        const solid = (1 - d) * density;
        const idx = y * N + x;
        if (solid > 0.38 || (solid > 0.08 && bd(x, y) + 0.5 < solid * 1.4)) {
          const l = clamp(0.28 + (1 - d) * 0.58 - v * 0.25 - u * 0.14, 0, 1);
          buf[idx] = pick(MIST, l, x, y, 0.35);
          if (withRim) tmp[idx] = 1;
        }
      }
    }
  }

  // Chilly drifting particles configuration
  const doorPuffs = [
    { ph: 0.00, sx: 88, sy: 125, dx: 26, dy: -7, rx: 14, ry: 9 },
    { ph: 0.18, sx: 78, sy: 126, dx: -16, dy: -5, rx: 12, ry: 8 },
    { ph: 0.34, sx: 94, sy: 122, dx: 28, dy: -10, rx: 16, ry: 10 },
    { ph: 0.52, sx: 84, sy: 127, dx: 18, dy: -4, rx: 13, ry: 8 },
    { ph: 0.68, sx: 98, sy: 124, dx: 24, dy: -9, rx: 15, ry: 9 },
    { ph: 0.84, sx: 72, sy: 126, dx: -18, dy: -6, rx: 10, ry: 7 }
  ];
  const chPuffs = [
    { ph: 0.00, dx: 5, dy: -17, r: 5.5 },
    { ph: 0.33, dx: 9, dy: -19, r: 6.2 },
    { ph: 0.66, dx: 3, dy: -16, r: 4.8 }
  ];

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf.set(base);
    tmp.fill(0);

    // Subtle rising chimney cool air puffs (keeps safe margin >= 10px from top)
    for (const c of chPuffs) {
      let u = ((t / P - c.ph) % 1 + 1) % 1;
      const rad = c.r * Math.sin(u * Math.PI);
      if (rad > 1.4) {
        drawMistPuff(chX + c.dx * u + Math.sin(u * Math.PI * 2) * 2, chTop - 2 + c.dy * u, rad * 1.2, rad * 0.9, 0.92, true);
      }
    }

    // Lush rolling icy mist leaking out of door gaps and resting across stone step
    const pulse = 0.5 + 0.5 * Math.sin(t / P * Math.PI * 2);
    // Persistent cool threshold cloud base
    drawMistPuff(92, 126, 16 + pulse * 3, 9.5, 0.96, true);
    drawMistPuff(107, 127, 11 + pulse * 2, 7.5, 0.90, true);
    drawMistPuff(72, 127, 10, 6.2, 0.72, false);

    for (const d of doorPuffs) {
      let u = ((t / P - d.ph) % 1 + 1) % 1;
      const s = Math.sin(u * Math.PI);
      if (s < 0.15) continue;
      const cxP = d.sx + d.dx * u;
      const cyP = d.sy + d.dy * u - Math.sin(u * Math.PI * 2) * 1.5;
      drawMistPuff(cxP, cyP, d.rx * (0.65 + 0.45 * s), d.ry * (0.65 + 0.4 * s), 0.88 * s, true);
    }

    // Delicate icy-blue outer rim under solid mist billow edges for crisp readability
    for (let y = 12; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if ((tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) && !occ[i]) {
          buf[i] = OUT_MIST;
        }
      }
    }

    // Tiny glittering frost/ice motes drifting right out from the doorway
    for (let k = 0; k < 5; k++) {
      const u = ((t / P + k * 0.21) % 1 + 1) % 1;
      const mx = Math.round(78 + k * 8 + Math.sin(u * Math.PI * 2) * 5 + u * 18);
      const my = Math.round(122 - u * 14 - (k % 2) * 4);
      if (mx > 8 && mx < N - 8 && my > 12 && my < N - 8) {
        buf[my * N + mx] = MIST[4];
        if (u > 0.2 && u < 0.7) {
          buf[my * N + mx - 1] = MIST[2];
          buf[my * N + mx + 1] = MIST[2];
          buf[(my - 1) * N + mx] = MIST[3];
          buf[(my + 1) * N + mx] = MIST[2];
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return stone_ice_cellar_mound_hi;
},
function(){
const ski_wax_iron_brush_hi = (() => {
  // 滑走面を整えるスキーワックス具　12fps・45コマ
  const N = 164, P = 45;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);
  const buf = new Uint32Array(N * N);
  const ironBuf = new Uint32Array(N * N);
  const ironMask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Palettes
  const RED = R("#4d0d1d", "#7d1324", "#ad1c2c", "#d62934", "#f0413c", "#ff6852", "#ff987d", "#ffcab8");
  const STEEL = R("#1e2536", "#313b52", "#4b5770", "#6c7a94", "#98a7c0", "#cbd7ea", "#f0f6ff");
  const WOOD = R("#382012", "#59321b", "#7c4926", "#9f6233", "#be7f46", "#d99f62", "#f0c28a");
  const BRISTLE = R("#211618", "#362524", "#503932", "#6c5042", "#8a6853");
  const WAX = R("#6d8cab", "#95b5d4", "#bfd7ed", "#dcedfa", "#f2f8ff", "#ffffff");
  const SPARK = R("#2b8be0", "#55b8f7", "#9ee3ff", "#e8fbff", "#ffffff");
  const OUT_D = hex("#201522"), OUT_M = hex("#3f2732"), OUT_L = hex("#6b3b43");

  // Polygon fill helper writing into chosen target buffer & mask
  function fillPoly(dst, msk, pts, shader) {
    let minY = N, maxY = 0;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    minY = Math.max(4, Math.floor(minY));
    maxY = Math.min(N - 5, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(4, Math.ceil(xs[i]));
        const x1 = Math.min(N - 5, Math.floor(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const idx = y * N + x;
          dst[idx] = shader(x, y);
          msk[idx] = 1;
        }
      }
    }
  }

  function addOutline(dst, msk, dark = OUT_D, mid = OUT_M, light = OUT_L) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (msk[i]) continue;
        if (msk[i - 1] || msk[i + 1] || msk[i - N] || msk[i + N]) {
          dst[i] = y > 96 || x > 110 ? dark : y < 50 ? light : mid;
        }
      }
    }
  }

  // ===== 1. Bake wooden horsehair brush (front-left) into base =====
  const brTop = [[22, 92], [72, 83], [98, 97], [46, 108]];
  const brFront = [[22, 92], [46, 108], [46, 121], [22, 104]];
  const brRight = [[46, 108], [98, 97], [98, 110], [46, 121]];
  // Dense dark horsehair bristles hanging straight down below wooden block
  const bristlesFront = [[25, 104], [47, 121], [47, 138], [26, 122]];
  const bristlesRight = [[47, 121], [96, 110], [96, 129], [47, 138]];

  fillPoly(base, baseMask, bristlesFront, (x, y) => {
    const strand = hash2(x, 7);
    const wave = Math.sin(x * 1.45 + y * 0.08) * 0.5 + 0.5;
    const tipFade = clamp((y - 105) / 30, 0, 1);
    const col = pick(BRISTLE, 0.28 + wave * 0.36 + (strand - 0.5) * 0.22 - tipFade * 0.16, x, y, 0.22);
    return (y > 120 + (x - 25) * 0.72 && hash2(x * 3, y) > 0.65) ? 0 : col;
  });
  fillPoly(base, baseMask, bristlesRight, (x, y) => {
    const strand = hash2(x, 19);
    const wave = Math.sin(x * 1.65) * 0.5 + 0.5;
    const depth = (y - 114) / 22;
    const col = pick(BRISTLE, 0.18 + wave * 0.38 + (strand - 0.5) * 0.26 - depth * 0.22, x, y, 0.2);
    // Clean individual bristle tips along bottom edge
    if (y > 126 + (96 - x) * 0.18 && (x & 1) === 0 && hash2(x, y) > 0.45) return 0;
    return col;
  });
  // Clean stray zeroed gaps from baseMask so outline hugs bristles nicely
  for (let i = 0; i < N * N; i++) if (baseMask[i] && !base[i]) baseMask[i] = 0;

  fillPoly(base, baseMask, brTop, (x, y) => {
    const g = Math.sin((x * 0.14 - y * 0.32) + vnoise(x * 0.08, y * 0.08) * 4.5);
    const n = (vnoise(x * 0.24, y * 0.24) - 0.5) * 0.16;
    let l = 0.68 + g * 0.11 + n - (x - 32) * 0.0022;
    // Slight dark bevel shadow right under iron hovering above brush
    if (x > 42 && y < 94) l -= 0.12;
    return pick(WOOD, l, x, y, 0.28);
  });
  fillPoly(base, baseMask, brFront, (x, y) => {
    const g = Math.sin((x * 0.12 + y * 0.42) + vnoise(x * 0.14, y * 0.14) * 3.0);
    let l = 0.48 + g * 0.11;
    if (y < 97 + (x - 22) * 0.65) l += 0.14;
    if (y > 100 + (x - 22) * 0.68) l -= 0.16;
    return pick(WOOD, l, x, y, 0.26);
  });
  fillPoly(base, baseMask, brRight, (x, y) => {
    const g = Math.sin((x * 0.08 + y * 0.48) + vnoise(x * 0.14, y * 0.14) * 2.8);
    let l = 0.28 + g * 0.10 + (y < 107 - (x - 46) * 0.18 ? 0.12 : 0);
    if (x > 94) l -= 0.10;
    return pick(WOOD, l, x, y, 0.26);
  });
  // Crisp highlight & seam along brush wood bevel
  for (let x = 23; x <= 46; x++) {
    const y = Math.round(92 + (x - 22) * 16 / 24);
    base[y * N + x] = WOOD[6];
  }
  for (let x = 46; x <= 97; x++) {
    const y = Math.round(108 - (x - 46) * 11 / 52);
    base[y * N + x] = WOOD[5];
  }

  // ===== 2. Bake chamfered white solid wax block (front-right) into base =====
  const wxTop = [[102, 99], [126, 94], [142, 103], [116, 110]];
  const wxLeft = [[102, 99], [116, 110], [116, 134], [102, 122]];
  const wxRight = [[116, 110], [142, 103], [140, 126], [116, 134]];
  fillPoly(base, baseMask, wxTop, (x, y) => {
    const n = (vnoise(x * 0.25, y * 0.25) - 0.5) * 0.14;
    let l = 0.90 + n - (y - 94) * 0.008;
    if (x > 110 && x < 126 && y < 102) l = 1.0;
    return pick(WAX, l, x, y, 0.24);
  });
  fillPoly(base, baseMask, wxLeft, (x, y) => {
    const n = (vnoise(x * 0.22, y * 0.22) - 0.5) * 0.12;
    const scrape = (Math.sin(y * 0.7 + x * 0.4) > 0.75) ? 0.10 : 0;
    let l = 0.62 + n + scrape - (y - 102) * 0.006;
    if (x === 115) l = 0.96; // sharp vertical sunlit wax ridge
    return pick(WAX, l, x, y, 0.28);
  });
  fillPoly(base, baseMask, wxRight, (x, y) => {
    const n = (vnoise(x * 0.22, y * 0.22) - 0.5) * 0.14;
    let l = 0.28 + n - (x - 116) * 0.005 + (y < 114 ? 0.16 : 0);
    if (y > 125) l -= 0.12;
    return pick(WAX, l, x, y, 0.30);
  });
  // Chamfer bright rim on wax block edges
  for (let x = 116; x <= 141; x++) {
    const y = Math.round(110 - (x - 116) * 7 / 26);
    base[y * N + x] = WAX[5];
  }
  addOutline(base, baseMask, OUT_D, OUT_M, OUT_L);

  // ===== 3. Bake gliding red compact waxing iron into ironBuf =====
  // Thick metal soleplate facing left with tapered ski-iron prow
  const sole = [[34, 70], [45, 76], [118, 76], [123, 72], [118, 69], [46, 69]];
  fillPoly(ironBuf, ironMask, sole, (x, y) => {
    const shine = Math.sin((x - 42) * 0.11) * 0.25;
    let l = 0.46 + shine - (y - 69) * 0.09;
    if (y === 70 || y === 71) l += 0.22;
    return pick(STEEL, l, x, y, 0.25);
  });
  // Sculpted curved dark handle arch gap + chunky matte grip
  const gripTop = [[60, 32], [108, 30], [119, 39], [116, 48], [108, 43], [67, 43], [58, 52]];
  fillPoly(ironBuf, ironMask, gripTop, (x, y) => {
    const dy = (y - 30) / 22;
    return pick(STEEL, 0.58 - dy * 0.34 + (x < 75 ? 0.12 : 0), x, y, 0.25);
  });
  // Red sculpted aerodynamic hood body
  const hood = [[34, 69], [49, 54], [64, 48], [104, 46], [120, 50], [125, 62], [122, 70], [44, 70]];
  fillPoly(ironBuf, ironMask, hood, (x, y) => {
    const u = (x - 78) / 46, v = (y - 57) / 14;
    let l = 0.62 - u * 0.14 - v * 0.34 + (vnoise(x * 0.2, y * 0.2) - 0.5) * 0.06;
    // Crisp curved enameled specular streak along upper red flank
    const streak = Math.abs(y - (53 + Math.max(0, 62 - x) * 0.48));
    if (streak < 2.2 && x > 44 && x < 108) l += 0.36;
    if (y > 65) l -= 0.22;
    return pick(RED, l, x, y, 0.24);
  });
  // Upper-rear red handle cap
  const redCap = [[64, 27], [105, 25], [114, 31], [112, 37], [68, 37], [60, 34]];
  fillPoly(ironBuf, ironMask, redCap, (x, y) => {
    let l = 0.72 - (y - 25) * 0.045 - (x - 70) * 0.004;
    if (y <= 28 && x > 68 && x < 104) l = 0.96;
    return pick(RED, l, x, y, 0.22);
  });
  // White/silver temperature dial knob tucked inside handle arch
  for (let y = 41; y <= 49; y++) {
    for (let x = 76; x <= 91; x++) {
      const d = Math.hypot((x - 83.5) / 7.5, (y - 45) / 3.8);
      if (d <= 1.0) {
        ironBuf[y * N + x] = (x % 3 === 0 ? STEEL[3] : STEEL[y < 45 ? 6 : 4]);
        ironMask[y * N + x] = 1;
      }
    }
  }
  // Tiny sculpted rear red power cord grommet boot pointing upper-right
  const boot = [[116, 48], [128, 40], [132, 44], [122, 54]];
  fillPoly(ironBuf, ironMask, boot, (x, y) => pick(STEEL, 0.46 - (y - 42) * 0.04, x, y, 0.2));
  // Dark side cooling vent slits on rear red flank
  for (let k = 0; k < 4; k++) {
    const vx = 97 + k * 4.5;
    for (let y = 55; y <= 63; y++) {
      const x = Math.round(vx + (y - 55) * 0.3);
      ironBuf[y * N + x] = RED[0];
    }
  }
  // Power indicator amber jewel pip on front shoulder
  for (let y = 55; y <= 58; y++) for (let x = 67; x <= 71; x++) {
    ironBuf[y * N + x] = (x === 68 && y === 56) ? hex("#fff4c4") : hex("#ffae2b");
  }
  // Outline iron cleanly
  addOutline(ironBuf, ironMask, OUT_D, OUT_M, OUT_L);

  function drawSnowSparkle(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      const t = 1 - Math.abs(i) / (r + 0.5);
      const col = t > 0.65 ? SPARK[4] : t > 0.32 ? SPARK[2] : SPARK[1];
      if (cx + i > 4 && cx + i < N - 5) buf[cy * N + cx + i] = col;
      if (cy + i > 4 && cy + i < N - 5) buf[(cy + i) * N + cx] = col;
    }
    if (r >= 5) {
      const d = Math.round(r * 0.46);
      for (let i = -d; i <= d; i++) {
        buf[(cy + i) * N + (cx + i)] = SPARK[2];
        buf[(cy + i) * N + (cx - i)] = SPARK[2];
      }
      // Subtle crisp blue edge dots flanking center for visibility on bright surfaces
      buf[(cy - 1) * N + (cx - 1)] = SPARK[3];
      buf[(cy + 1) * N + (cx + 1)] = SPARK[3];
      buf[(cy - 1) * N + (cx + 1)] = SPARK[3];
      buf[(cy + 1) * N + (cx - 1)] = SPARK[3];
      buf[cy * N + cx] = SPARK[4];
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;
    buf.set(base);

    // Subtle soft shadow projected by iron hovering above wooden brush
    const ix = Math.round(Math.sin(w) * 7.5);
    const iy = Math.round(-Math.abs(Math.sin(w)) * 2.2);

    // Composite moving iron
    for (let y = 18; y <= 84; y++) {
      const dy = y + iy;
      if (dy < 4 || dy >= N - 4) continue;
      for (let x = 28; x <= 136; x++) {
        const col = ironBuf[y * N + x];
        if (!col) continue;
        const dx = x + ix;
        if (dx >= 4 && dx < N - 4) buf[dy * N + dx] = col;
      }
    }

    // Crisp snowflake crystal sparkles trailing the smooth waxing pass!
    const sparks = [
      { cx: 122, cy: 76, r: 9.5, ph: 0.0 },
      { cx: 30, cy: 74, r: 8.0, ph: 0.32 },
      { cx: 48, cy: 40, r: 6.5, ph: 0.56 },
      { cx: 132, cy: 58, r: 5.5, ph: 0.16 },
      { cx: 102, cy: 84, r: 4.5, ph: 0.78 }
    ];
    for (const s of sparks) {
      const u = ((t / P - s.ph) % 1 + 1) % 1;
      const glow = Math.sin(u * Math.PI);
      if (glow > 0.25) {
        drawSnowSparkle(s.cx + Math.cos(u * Math.PI) * 3, s.cy - u * 6, s.r * glow);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ski_wax_iron_brush_hi;
},
function(){
const amoeboid_pseudopod_hi = (() => {
  // 形を変えて進むアメーバ細胞　12fps・48コマ
  const N = 164, P = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const distField = new Float32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Translucent aqua ectoplasm + crisp white inner membrane + rich cobalt-indigo nucleus
  const CYTO = R("#5fa2d9", "#7cbbe8", "#9fd0f2", "#bde1f8", "#d7eefc", "#eef8ff", "#ffffff");
  const NUC = R("#0f2454", "#1b3a7c", "#2b59a8", "#4881d1", "#7ab2f0", "#bfe0ff", "#ffffff");
  const VAC = R("#88c4ea", "#bce1f7", "#e8f6ff", "#ffffff");
  const OUT_D = hex("#183254"), OUT_M = hex("#264d78"), OUT_L = hex("#3f6fa1");
  const MEMBRANE = hex("#f7fcff");

  // Subtle internal cytoplasmic organelles fixed relative to cell center
  const granules = [];
  for (let i = 0; i < 42; i++) {
    const ang = hash2(i, 5) * Math.PI * 2;
    const rad = 16 + hash2(i, 11) * 32;
    granules.push({
      ax: Math.cos(ang) * rad,
      ay: Math.sin(ang) * rad * 0.72,
      r: hash2(i, 17) > 0.75 ? 2.4 : 1.5,
      ph: hash2(i, 23) * Math.PI * 2,
      bright: hash2(i, 29) > 0.55
    });
  }
  const vacuoles = [
    { ax: -26, ay: 6, r: 6.5, ph: 0.4 },
    { ax: 28, ay: -14, r: 5.5, ph: 2.1 },
    { ax: 14, ay: 22, r: 4.8, ph: 3.9 },
    { ax: -14, ay: -22, r: 4.2, ph: 5.0 }
  ];

  // Smooth metaball field -> organic undulating pseudopod lobes!
  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;

    buf.fill(0);
    mask.fill(0);

    const crawlX = Math.sin(w) * 6.5;
    const crawlY = Math.cos(w * 2) * 2.2;
    const cx = 82 + crawlX * 0.42;
    const cy = 83 + crawlY * 0.42;

    // Precompute blob coords as flat arrays for fast inner loop!
    const bx0 = cx - 1, by0 = cy + 2, br0 = 22.5 * 22.5;
    const bx1 = cx - 34 - Math.sin(w) * 9, by1 = cy + 6 + Math.cos(w) * 5, br1 = Math.pow(19.5 + Math.sin(w) * 2.8, 2);
    const bx2 = cx + 31 + Math.sin(w) * 8, by2 = cy - 18 + Math.sin(w * 2) * 4, br2 = Math.pow(18.0 - Math.sin(w) * 2.2, 2);
    const bx3 = cx - 12 + Math.cos(w) * 7, by3 = cy - 29 - Math.sin(w) * 3, br3 = Math.pow(17.5 + Math.cos(w) * 2.2, 2);
    const bx4 = cx + 10 - Math.cos(w) * 8, by4 = cy + 31 + Math.sin(w) * 3, br4 = Math.pow(18.0 - Math.cos(w) * 1.8, 2);
    const bx5 = cx + 32 + Math.cos(w) * 7, by5 = cy + 16 + Math.cos(w) * 5, br5 = Math.pow(15.8 + Math.sin(w + 1.2) * 2.4, 2);
    const bx6 = cx - 22 + Math.sin(w + 1.8) * 5, by6 = cy - 14 + Math.sin(w) * 3, br6 = Math.pow(12.2 + Math.cos(w + 1.5) * 1.8, 2);

    const xMin = 16, xMax = 148, yMin = 16, yMax = 148;
    const THRESH = 1.28;

    for (let y = yMin; y <= yMax; y++) {
      const row = y * N;
      const dy0 = (y - by0) * (y - by0) + 1;
      const dy1 = (y - by1) * (y - by1) + 1;
      const dy2 = (y - by2) * (y - by2) + 1;
      const dy3 = (y - by3) * (y - by3) + 1;
      const dy4 = (y - by4) * (y - by4) + 1;
      const dy5 = (y - by5) * (y - by5) + 1;
      const dy6 = (y - by6) * (y - by6) + 1;
      for (let x = xMin; x <= xMax; x++) {
        const f = br0 / ((x - bx0) * (x - bx0) + dy0)
                + br1 / ((x - bx1) * (x - bx1) + dy1)
                + br2 / ((x - bx2) * (x - bx2) + dy2)
                + br3 / ((x - bx3) * (x - bx3) + dy3)
                + br4 / ((x - bx4) * (x - bx4) + dy4)
                + br5 / ((x - bx5) * (x - bx5) + dy5)
                + br6 / ((x - bx6) * (x - bx6) + dy6);
        const i = row + x;
        distField[i] = f;
        if (f >= THRESH) mask[i] = 1;
      }
    }

    // Nucleus position gently bobbing inside cytoplasm
    const nx = cx - 4 + Math.sin(w + 0.5) * 5.2;
    const ny = cy + 2 + Math.cos(w + 0.3) * 3.8;
    const nRad = 13.8;

    // Color interior cytoplasm with rich translucent layering & bright white inner ectoplasm rim
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const f = distField[i];
        // Crisp bright white plasma membrane band just inside outer silhouette
        if (f < THRESH + 0.18) {
          buf[i] = MEMBRANE;
          continue;
        }
        // Soft aqua outer halo ectoplasm -> cool deeper blue interior center
        const depth = clamp((f - (THRESH + 0.18)) / 1.65, 0, 1);
        const litDir = ((x - cx) * -0.45 + (y - cy) * -0.55) / 56;
        // Soft cellular texture speckle
        const spec = (hash2(x, y) - 0.5) * 0.05;
        let l = 0.64 - depth * 0.36 + litDir * 0.20 + spec;
        if (f < THRESH + 0.36) l += 0.24; // luminous gelatinous double-edge!
        buf[i] = pick(CYTO, l, x, y, 0.34);
      }
    }

    // Tiny pale drifting cytoplasmic granules inside deep area
    for (const g of granules) {
      const gx = Math.round(cx + g.ax + Math.sin(w + g.ph) * 4.5);
      const gy = Math.round(cy + g.ay + Math.cos(w + g.ph) * 3.5);
      const i = gy * N + gx;
      if (gx < xMin || gx > xMax || gy < yMin || gy > yMax) continue;
      if (distField[i] < THRESH + 0.38) continue;
      const col = g.bright ? CYTO[5] : CYTO[0];
      buf[i] = col;
      if (g.r > 2.0) {
        buf[i + 1] = g.bright ? CYTO[4] : CYTO[1];
        buf[i + N] = g.bright ? CYTO[4] : CYTO[1];
      }
    }

    // Translucent pulsing contractile vacuoles (tiny bubble rings)
    for (const v of vacuoles) {
      const vx = cx + v.ax + Math.sin(w + v.ph) * 4.0;
      const vy = cy + v.ay + Math.cos(w + v.ph) * 3.0;
      const vr = v.r * (0.85 + 0.18 * Math.sin(w * 2 + v.ph));
      for (let y = Math.floor(vy - vr - 1); y <= Math.ceil(vy + vr + 1); y++) {
        for (let x = Math.floor(vx - vr - 1); x <= Math.ceil(vx + vr + 1); x++) {
          const i = y * N + x;
          if (!mask[i] || distField[i] < THRESH + 0.34) continue;
          const u = (x - vx) / vr, q = (y - vy) / vr;
          const d = Math.hypot(u, q);
          if (d > 1.0) continue;
          if (d > 0.78) buf[i] = (u + q < 0) ? VAC[3] : VAC[0];
          else if (Math.hypot(u + 0.35, q + 0.35) < 0.32) buf[i] = VAC[3];
          else buf[i] = pick(VAC, 0.45 - u * 0.25 - q * 0.25, x, y, 0.25);
        }
      }
    }

    // Dark soft ambient shadow ring directly beneath the glossy nucleus
    for (let y = Math.floor(ny - nRad - 5); y <= Math.ceil(ny + nRad + 6); y++) {
      for (let x = Math.floor(nx - nRad - 5); x <= Math.ceil(nx + nRad + 6); x++) {
        const d = Math.hypot(x - nx - 2, y - ny - 3);
        const i = y * N + x;
        if (d > nRad - 1 && d < nRad + 4.5 && mask[i] && distField[i] > THRESH + 0.24) {
          buf[i] = pick(CYTO, 0.12 + (d - nRad) * 0.08, x, y, 0.35);
        }
      }
    }

    // Deep glossy indigo-cobalt spherical nucleus with crisp double highlights
    for (let y = Math.floor(ny - nRad - 2); y <= Math.ceil(ny + nRad + 2); y++) {
      for (let x = Math.floor(nx - nRad - 2); x <= Math.ceil(nx + nRad + 2); x++) {
        const u = (x - nx) / nRad, v = (y - ny) / nRad;
        const rr = u * u + v * v;
        if (rr > 1.18) continue;
        const i = y * N + x;
        if (rr > 0.96) { buf[i] = OUT_D; continue; }
        const z = Math.sqrt(1 - rr);
        const ndl = clamp(-0.45 * u - 0.56 * v + 0.69 * z, 0, 1);
        const rim = clamp((v - 0.38) * 1.4, 0, 1) * (1 - z) * 0.45;
        let l = 0.08 + ndl * 0.68 + rim;
        if (Math.hypot(u + 0.35, v + 0.36) < 0.27) buf[i] = NUC[6];
        else if (Math.hypot(u - 0.36, v - 0.32) < 0.14) buf[i] = NUC[5];
        else buf[i] = pick(NUC, l, x, y, 0.30);
      }
    }

    // Crisp outer selective colored outline wrapping the amoeba membrane
    for (let y = yMin - 2; y <= yMax + 2; y++) {
      for (let x = xMin - 2; x <= xMax + 2; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          buf[i] = (y > cy + 16 || x > cx + 22) ? OUT_D : (y < cy - 16 && x < cx) ? OUT_L : OUT_M;
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return amoeboid_pseudopod_hi;
},
function(){
const violin_luthier_craft_hi = (() => {
  // バイオリンの板を削る弦楽器職人　12fps・48コマ
  const N = 164, P = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseMask = new Uint8Array(N * N);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (...h) => h.map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bd = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(clamp(l, 0, 0.9999) * ramp.length + bd(x, y) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Palettes
  const HAIR = R("#26120c", "#401f13", "#5f301b", "#834624", "#a86131", "#cc8247");
  const SKIN = R("#b85f54", "#da836e", "#f0a689", "#fcc4a4", "#ffdcc2", "#fff0e2");
  const CHEEK = R("#e8637a", "#ff8498", "#ffa9b7");
  const SHIRT = R("#808ea6", "#a8b6cc", "#cdd8e8", "#e8eff8", "#f9fbff", "#ffffff");
  const APRON = R("#2b1912", "#45291c", "#643c27", "#845234", "#a56c44", "#c38959");
  const PANTS = R("#1a1622", "#2d2838", "#433d52", "#5c556e");
  const VIOLIN = R("#57250c", "#7c3712", "#a8501a", "#d16f22", "#eb9332", "#f9ba4d", "#ffe07e", "#fff6ba");
  const BRASS = R("#613b14", "#99601b", "#cf8e28", "#f2bd48", "#ffe68a", "#fffad0");
  const OUT_D = hex("#26151c"), OUT_M = hex("#452725"), OUT_L = hex("#6c4132");

  // Paint helper directly onto base[] with baseMask
  function ellip(dst, msk, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
        const u = (x - cx) / rx;
        if (u * u + v * v > 1) continue;
        const i = y * N + x;
        const col = fn(x, y, u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v)));
        if (col) { dst[i] = col; if (msk) msk[i] = 1; }
      }
    }
  }
  function rrect(dst, msk, x0, y0, x1, y1, r, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
        const qx = Math.max(0, x0 + r - x, x - (x1 - r));
        const qy = Math.max(0, y0 + r - y, y - (y1 - r));
        if (qx * qx + qy * qy > r * r) continue;
        const i = y * N + x;
        const col = fn(x, y);
        if (col) { dst[i] = col; if (msk) msk[i] = 1; }
      }
    }
  }
  function capsule(dst, msk, x0, y0, x1, y1, r, fn) {
    const vx = x1 - x0, vy = y1 - y0, len2 = vx * vx + vy * vy || 1;
    const bx0 = Math.floor(Math.min(x0, x1) - r - 1), bx1 = Math.ceil(Math.max(x0, x1) + r + 1);
    const by0 = Math.floor(Math.min(y0, y1) - r - 1), by1 = Math.ceil(Math.max(y0, y1) + r + 1);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) continue;
        const t = clamp(((x - x0) * vx + (y - y0) * vy) / len2, 0, 1);
        const px = x0 + vx * t, py = y0 + vy * t;
        const d = Math.hypot(x - px, y - py);
        if (d > r) continue;
        const i = y * N + x;
        const col = fn(x, y, t, d / r);
        if (col) { dst[i] = col; if (msk) msk[i] = 1; }
      }
    }
  }

  // ===== Bake charming artisan luthier standing facing front-right =====
  const cx = 74;

  // Boots
  for (const bx of [cx - 17, cx + 17]) {
    ellip(base, baseMask, bx, 134, 12.5, 7.5, (x, y, u, v, z) =>
      pick(PANTS, 0.25 + (-0.3 * u - 0.5 * v + 0.6 * z) * 0.65, x, y, 0.25));
  }
  // Trousers lower hem
  rrect(base, baseMask, cx - 26, 118, cx + 26, 131, 4, (x, y) => {
    const gap = Math.abs(x - cx) < 2 && y > 122;
    return gap ? 0 : pick(PANTS, 0.35 - (x - cx) * 0.008 + (y < 122 ? -0.15 : 0.08), x, y, 0.25);
  });

  // Puffed white linen shirt sleeves (left & right shoulders)
  ellip(base, baseMask, cx - 30, 86, 15.5, 14.5, (x, y, u, v, z) => {
    const fold = Math.sin(v * 5 + u * 2) * 0.06;
    return pick(SHIRT, 0.36 + (-0.42 * u - 0.5 * v + 0.65 * z) * 0.62 + fold, x, y, 0.28);
  });
  ellip(base, baseMask, cx + 27, 84, 14.5, 13.5, (x, y, u, v, z) =>
    pick(SHIRT, 0.28 + (-0.4 * u - 0.5 * v + 0.6 * z) * 0.58, x, y, 0.28));

  // Shirt upper torso collar area
  rrect(base, baseMask, cx - 25, 71, cx + 24, 92, 8, (x, y) => {
    const weave = ((x + y) & 1) * 0.03;
    return pick(SHIRT, 0.62 - (x - cx) * 0.007 - (y - 71) * 0.01 + weave, x, y, 0.25);
  });

  // Long saddle-brown artisan leather apron (bib, flared skirt, woven fabric grain & straps)
  for (let y = 74; y <= 125; y++) {
    const t = clamp((y - 74) / 51, 0, 1);
    const hw = y < 90 ? 19 : 20 + Math.pow((y - 90) / 35, 0.8) * 10;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const n = (vnoise(x * 0.24, y * 0.24) - 0.5) * 0.14;
      const fold = Math.sin(u * 4.5) * 0.08 * t;
      let l = 0.52 - u * 0.18 + fold + n - t * 0.10;
      if (y === 124 || y === 125) l -= 0.18;
      // Subtle stitched seam lines
      if (Math.abs(Math.abs(u) - 0.86) < 0.06 && (y & 3) < 2) l += 0.18;
      base[y * N + x] = pick(APRON, l, x, y, 0.30);
      baseMask[y * N + x] = 1;
    }
  }
  // Leather shoulder straps + tiny gleaming brass buckles
  for (const side of [-1, 1]) {
    capsule(base, baseMask, cx + side * 14, 71, cx + side * 14, 80, 3.2, (x, y) =>
      pick(APRON, 0.42 - side * 0.1, x, y, 0.2));
    rrect(base, baseMask, cx + side * 14 - 3, 76, cx + side * 14 + 3, 81, 1, (x, y) =>
      pick(BRASS, 0.72 - (y - 76) * 0.1, x, y, 0.15));
  }
  // Apron waist tie & front pocket flap
  for (let x = cx - 22; x <= cx + 22; x++) {
    base[92 * N + x] = APRON[1];
    base[93 * N + x] = APRON[4];
    base[94 * N + x] = APRON[2];
  }
  // Left forearm & hand cradling violin bottom
  ellip(base, baseMask, cx - 28, 100, 7.5, 6.8, (x, y, u, v, z) =>
    pick(SKIN, 0.38 + (-0.35 * u - 0.48 * v + 0.7 * z) * 0.62, x, y, 0.25));

  // ===== Head, hair, rosy smiling face =====
  // Back hair bulk framing neck
  ellip(base, baseMask, cx, 49, 28.5, 25.5, (x, y, u, v, z) => {
    const strand = Math.sin((u * 9 + v * 3)) * 0.08;
    return pick(HAIR, 0.25 + (-0.42 * u - 0.55 * v + 0.62 * z) * 0.58 + strand, x, y, 0.30);
  });
  // Warm plump face oval
  ellip(base, baseMask, cx, 55, 23.0, 20.5, (x, y, u, v, z) => {
    const ndl = clamp(-0.42 * u - 0.52 * v + 0.72 * z, 0, 1);
    return pick(SKIN, 0.24 + ndl * 0.72, x, y, 0.24);
  });
  // Adorable rounded ears
  for (const side of [-1, 1]) {
    ellip(base, baseMask, cx + side * 23, 56, 4.8, 6.0, (x, y, u, v, z) =>
      pick(SKIN, 0.32 + z * 0.42, x, y, 0.25));
  }
  // Sculpted parted bangs & tousled artisan hair locks on top
  const locks = [
    [cx - 12, 34, 15, 11], [cx + 8, 33, 17, 11.5], [cx - 22, 42, 10, 11], [cx + 21, 41, 11, 11]
  ];
  for (const [lx, ly, rx, ry] of locks) {
    ellip(base, baseMask, lx, ly, rx, ry, (x, y, u, v, z) => {
      const wave = Math.sin(u * 6 - v * 2) * 0.12;
      const sheen = Math.abs(v + 0.28) < 0.24 && u < 0.35 ? 0.26 : 0;
      return pick(HAIR, 0.34 + (-0.38 * u - 0.5 * v + 0.65 * z) * 0.52 + wave + sheen, x, y, 0.28);
    });
  }
  // Soft pink blush cheeks
  for (const side of [-1, 1]) {
    ellip(base, null, cx + side * 13.5, 61.5, 6.0, 3.8, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      return d < 0.55 ? CHEEK[1] : bd(x, y) > (d - 0.55) * 0.8 ? CHEEK[2] : 0;
    });
  }
  // Warm cheerful eyes + smile (integer coords strictly!)
  for (const side of [-1, 1]) {
    const ex = Math.round(cx + side * 9.5), ey = 54;
    for (let y = ey - 4; y <= ey + 4; y++) for (let x = ex - 3; x <= ex + 3; x++) {
      if ((x - ex) * (x - ex) * 1.5 + (y - ey) * (y - ey) <= 13.0) base[y * N + x] = OUT_D;
    }
    base[(ey - 2) * N + (ex - 1)] = hex("#ffffff");
    base[(ey - 1) * N + (ex - 1)] = hex("#ffffff");
    base[(ey + 2) * N + (ex + 1)] = hex("#6b4a5e");
  }
  // Cute tiny rounded nose shadow dot + happy smile curve
  base[59 * N + cx] = SKIN[1];
  base[59 * N + cx + 1] = SKIN[1];
  for (let ox = -5; ox <= 5; ox++) {
    const sy = Math.round(64 - (ox * ox) * 0.08);
    base[sy * N + cx + ox] = hex("#96383a");
    if (Math.abs(ox) < 4) base[(sy + 1) * N + cx + ox] = hex("#c85a58");
  }

  // ===== Unfinished gleaming golden spruce violin body angled up-right! =====
  // Neck & scroll extending up-right toward (130, 74)
  capsule(base, baseMask, cx + 18, 95, 126, 73, 4.6, (x, y, t, r) =>
    pick(VIOLIN, 0.42 - r * 0.25 + (y < 85 ? 0.14 : -0.06), x, y, 0.22));
  // Pegbox scroll curl
  ellip(base, baseMask, 130, 72, 7.2, 6.2, (x, y, u, v, z) => {
    const swirl = Math.sin(Math.atan2(v, u) + Math.hypot(u, v) * 6);
    return pick(VIOLIN, 0.46 + z * 0.34 + swirl * 0.12, x, y, 0.22);
  });
  // Dark carved ebony fingerboard tongue hint
  capsule(base, baseMask, cx + 14, 96, 118, 76, 2.2, (x, y, t, r) =>
    pick(PANTS, 0.22 + (1 - r) * 0.26, x, y, 0.18));
  // Violin body tilted along axis from (76, 116) -> (108, 97)
  const vCx = 86, vCy = 109, cosA = Math.cos(-0.56), sinA = Math.sin(-0.56);
  for (let y = 80; y <= 140; y++) {
    for (let x = 52; x <= 126; x++) {
      const dx = x - vCx, dy = y - vCy;
      const u = dx * cosA + dy * sinA; // length axis (-26..+26)
      const v = -dx * sinA + dy * cosA; // width axis
      // Classic hourglass figure-8 violin silhouette
      const lowBout = Math.exp(-Math.pow((u + 12) / 14.5, 2)) * 18.2;
      const upBout = Math.exp(-Math.pow((u - 13) / 13.5, 2)) * 14.8;
      const waistPinch = Math.exp(-Math.pow(u / 6.5, 2)) * 6.0;
      const hw = Math.max(lowBout, upBout) - waistPinch * 0.55;
      if (Math.abs(u) > 25.5 || Math.abs(v) > hw) continue;
      // Add side rib thickness depth slightly downward
      const arch = Math.sqrt(Math.max(0, 1 - Math.pow(v / Math.max(1, hw), 2)));
      const grain = Math.sin(v * 1.1 + vnoise(x * 0.18, y * 0.18) * 1.4) * 0.08;
      const fl = 0.26 + arch * 0.44 + grain - (v > 0 ? 0.12 : -0.10);
      // Purfling border inset line
      const rim = hw - Math.abs(v);
      let col;
      if (rim < 1.2) col = VIOLIN[0];
      else if (rim < 2.2) col = VIOLIN[1];
      else col = pick(VIOLIN, fl, x, y, 0.26);
      base[y * N + x] = col;
      baseMask[y * N + x] = 1;
      // Lower wooden side rib wall giving solid 3D body depth
      for (let k = 1; k <= 5; k++) {
        if (y + k < N - 4 && !baseMask[(y + k) * N + x]) {
          base[(y + k) * N + x] = pick(VIOLIN, 0.14 + (k < 3 ? 0.16 : 0) + (x < 85 ? 0.08 : -0.06), x, y + k, 0.2);
          baseMask[(y + k) * N + x] = 1;
        }
      }
    }
  }
  // Pencil f-hole marks on arched spruce belly
  for (const s of [-1, 1]) {
    for (let k = -6; k <= 6; k++) {
      const fx = Math.round(vCx + k * cosA - (s * 7 + Math.sin(k * 0.4) * 1.5) * sinA);
      const fy = Math.round(vCy + k * sinA + (s * 7 + Math.sin(k * 0.4) * 1.5) * cosA);
      base[fy * N + fx] = VIOLIN[0];
    }
  }

  // Soft selective outline around baked artisan + violin
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (baseMask[i]) continue;
      if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - N] || baseMask[i + N]) {
        base[i] = y > 98 || x > 106 ? OUT_D : y < 52 ? OUT_L : OUT_M;
      }
    }
  }

  function drawPlaneAndHand(px, py, gleamPhase) {
    tmp.fill(0);
    // Tiny gleaming thumb plane (丸かんな) body angled with violin
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const u = dx * cosA + dy * sinA;
        const v = -dx * sinA + dy * cosA;
        if (Math.abs(u) > 9.5 || Math.abs(v) > 5.0) continue;
        const x = Math.round(px + dx), y = Math.round(py + dy);
        let col = v < -1.2 ? BRASS[4] : v > 2.2 ? BRASS[1] : pick(BRASS, 0.56 - u * 0.02, x, y, 0.2);
        if (Math.abs(u) < 1.5 && v > -2 && v < 2) col = hex("#dceaff"); // protruding steel blade gleam
        tmp[y * N + x] = col;
      }
    }
    // Hand fingers gripping thumb plane warmly
    for (let y = Math.floor(py - 9); y <= Math.ceil(py + 6); y++) {
      for (let x = Math.floor(px - 6); x <= Math.ceil(px + 9); x++) {
        const d = Math.hypot((x - (px + 2)) / 7.2, (y - (py - 2)) / 6.2);
        if (d <= 1) {
          tmp[y * N + x] = pick(SKIN, 0.42 + (1 - d) * 0.45 - (y - py) * 0.04, x, y, 0.22);
        }
      }
    }
    // Outline thumb plane + hand cleanly and stamp onto buf
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          buf[i] = OUT_D;
        }
      }
    }
    // Specular wood sheen streak passing softly across freshly planed violin spruce
    const shineX = Math.round(vCx - 14 + gleamPhase * 28);
    const shineY = Math.round(vCy + 7 - gleamPhase * 15);
    for (let k = -8; k <= 8; k++) {
      const x = Math.round(shineX - k * 0.4), y = Math.round(shineY - k * 0.7);
      if (baseMask[y * N + x] && Math.abs(x - vCx) < 18) {
        buf[y * N + x] = VIOLIN[7];
        buf[y * N + x + 1] = VIOLIN[6];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const w = t / P * Math.PI * 2;
    buf.set(base);

    // Gentle gliding thumb plane pass along violin arch!
    const slide = Math.sin(w) * 10.5;
    const gx = vCx + slide * cosA;
    const gy = vCy + slide * sinA - 3.5;
    drawPlaneAndHand(gx, gy, (Math.sin(w) + 1) * 0.5);

    // Cute tiny curled golden wood-shaving sparks popping upward off the plane
    for (let k = 0; k < 4; k++) {
      const u = ((t / P + k * 0.25) % 1 + 1) % 1;
      if (u > 0.65) continue;
      const p = u / 0.65;
      const sx = Math.round(gx - 4 - p * 12 + (k % 2) * 5);
      const sy = Math.round(gy - 6 - Math.sin(p * Math.PI) * (9 + k * 2));
      if (sx > 6 && sx < N - 6 && sy > 6 && sy < N - 6) {
        buf[sy * N + sx] = VIOLIN[7];
        buf[sy * N + sx + 1] = VIOLIN[6];
        buf[(sy + 1) * N + sx] = VIOLIN[5];
        if (k % 2 === 0) buf[(sy + 1) * N + sx - 1] = VIOLIN[4];
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return violin_luthier_craft_hi;
}
]);
