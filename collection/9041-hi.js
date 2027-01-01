window.pixelBatch("9041-hi",[
function(){
const deco_potted_succulent_hi = (() => {
  // 多肉植物の鉢 164pxハイビット・12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const v = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
    }
    return c;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = clamp(t, 0, 1);
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return pack(Math.round(ar + (br - ar) * t), Math.round(ag + (bg - ag) * t), Math.round(ab + (bb - ab) * t));
  }
  function makeRamp(hexes) { return hexes.map(rgb); }
  function sample(ramp, t, d) {
    const pos = clamp(t, 0, 1) * (ramp.length - 1) + d;
    const idx = clamp(Math.floor(pos + 0.5), 0, ramp.length - 1);
    return ramp[idx];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const POT_OUT = rgb("#3b1716");
  const POT_OUT_L = rgb("#692a1e");
  const LEAF_OUT = rgb("#16312d");
  const LEAF_OUT_D = rgb("#1f2030");
  const TIP_OUT = rgb("#6b2238");

  const POT = makeRamp(["#58211b", "#772d20", "#9c3f26", "#bd5430", "#d86e3f", "#ea8a53", "#f6aa71", "#ffd0a1"]);
  const PATINA = makeRamp(["#b07d65", "#d2b098", "#ebd5c2", "#faf0e4"]);
  const BAND = makeRamp(["#9d6d56", "#cfa582", "#edd5b4", "#fff0d6"]);
  const SOIL = makeRamp(["#211414", "#33201b", "#472e25", "#5f3f31"]);
  const PEB = makeRamp(["#6e5e54", "#968375", "#c4b2a1", "#e6d8c8"]);

  const L_BACK = makeRamp(["#1b3d3c", "#24524b", "#336c5b", "#48896a", "#65a87a", "#88c48c"]);
  const L_MID = makeRamp(["#234f46", "#316b58", "#488d6a", "#68b07b", "#8ed08f", "#bae8a4", "#dcf8be"]);
  const L_TOP = makeRamp(["#2f6652", "#478866", "#66ac77", "#8ecf8d", "#b8e8a2", "#d9f7be", "#f2ffdc"]);
  const BLUSH = makeRamp(["#9c3554", "#c74e6c", "#e67388", "#f79fac", "#ffd0d4"]);
  const DEW = rgb("#f6fffb");
  const SPARK_W = rgb("#ffffff");
  const SPARK_G = rgb("#fff0a8");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function resetBox() { bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) {
      arr[y * N + x] = c;
      if (arr === tmp) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }

  function flush(target, edgeLight, edgeDark, blushEdge) {
    if (bx1 < bx0) return;
    const xA = Math.max(3, bx0 - 1), xB = Math.min(N - 4, bx1 + 1);
    const yA = Math.max(3, by0 - 1), yB = Math.min(N - 4, by1 + 1);
    const b2 = blushEdge ? BLUSH[2] : 0;
    for (let y = yA; y <= yB; y++) {
      const row = y * N;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) {
          target[i] = tmp[i];
        } else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const nearRight = tmp[i - 1] && !tmp[i + 1];
          const nearBot = tmp[i - N] && !tmp[i + N];
          let ec = (nearRight || nearBot) ? edgeDark : edgeLight;
          if (b2 && (tmp[i - 1] === b2 || tmp[i + 1] === b2 || tmp[i - N] === b2 || tmp[i + N] === b2)) {
            ec = blushEdge;
          }
          target[i] = ec;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    resetBox();
  }

  // Bake static terracotta pot + saucer + pebbled soil into potLayer
  const potLayer = new Uint32Array(N * N);
  function buildPot() {
    // Grounded saucer
    tmp.fill(0);
    for (let y = 132; y <= 148; y++) {
      const t = (y - 132) / 16;
      const rx = 47 - Math.pow(t, 1.35) * 7.5;
      const cx = 82;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const rim = y < 136 ? Math.sin(Math.acos(clamp(nx, -1, 1))) * 3.2 + (y - 134) : 1;
        if (y < 135 && rim < 0) continue;
        const clayG = (noise(x * 0.25, y * 0.45) - 0.5) * 0.14;
        const wheel = Math.sin(y * 0.9) * 0.03;
        let l = 0.56 - nx * 0.46 - t * 0.28 + clayG + wheel;
        if (y <= 135) l += 0.20;
        if (y === 136) l -= 0.18;
        if (y >= 145) l -= 0.22;
        if (hash2(x, y) > 0.96) l += 0.10;
        setP(tmp, x, y, sample(POT, l, bayer(x, y) * 0.35));
      }
    }
    flush(potLayer, POT_OUT_L, POT_OUT, 0);

    // Tapered body
    tmp.fill(0);
    for (let y = 96; y <= 137; y++) {
      const t = (y - 96) / 41;
      const rx = 44.5 - t * 10.2;
      for (let x = Math.ceil(82 - rx); x <= Math.floor(82 + rx); x++) {
        const nx = (x - 82) / rx;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        const clayN = (noise(x * 0.18, y * 0.22) - 0.5) * 0.12;
        const grain = (hash2(x, y) - 0.5) * 0.08;
        const wheel = Math.sin(y * 0.72 + noise(x * 0.08, y * 0.08) * 1.4) * 0.04;
        let l = 0.16 + 0.68 * clamp(-0.56 * nx - 0.18 * t + 0.78 * nz, 0, 1) + clayN + grain + wheel;
        if (nx > 0.52 && t < 0.75) l += (nx - 0.52) * 0.22; // warm bounce light on right edge
        // Deep cast shadow right below rolled lip
        if (y < 103) l -= 0.34 * (1 - (y - 96) / 7);
        // Subtle saucer AO near base
        if (y > 132) l -= 0.20 * ((y - 132) / 5);
        // Subtle chalky mineral patina patches
        const pat = noise(x * 0.11 + 5, y * 0.13 - 2);
        let col;
        if (pat > 0.77 && t > 0.45 && nx < 0.35 && Math.abs(y - 117) > 6) {
          col = sample(PATINA, l * 0.8 + 0.12, bayer(x, y) * 0.4);
        } else {
          col = sample(POT, l, bayer(x, y) * 0.36);
        }
        // Decorative painted geometric band curving across the pot
        const arch = Math.cos(nx * 1.12) * 3.2;
        const by = y - (116 + arch);
        if (Math.abs(by) < 3.6 && Math.abs(nx) < 0.96) {
          const wave = Math.sin(nx * Math.PI * 6.5) * 1.4;
          const bL = 0.2 + 0.78 * clamp(-0.5 * nx + 0.72 * nz, 0, 1);
          if (Math.abs(by) > 2.6 || Math.abs(by - wave) < 0.85) {
            col = sample(BAND, bL - 0.12 + grain, bayer(x, y) * 0.25);
          } else {
            col = sample(POT, l - 0.18, bayer(x, y) * 0.2);
          }
        }
        setP(tmp, x, y, col);
      }
    }
    flush(potLayer, POT_OUT_L, POT_OUT, 0);

    // Rolled thick terracotta rim lip
    tmp.fill(0);
    for (let y = 76; y <= 99; y++) {
      const t = (y - 76) / 23;
      const rx = 52.5 - Math.max(0, t - 0.2) * 3.2;
      for (let x = Math.ceil(82 - rx); x <= Math.floor(82 + rx); x++) {
        const nx = (x - 82) / rx;
        const nyTop = (y - 83) / 10.5;
        if (y < 86 && nx * nx + nyTop * nyTop > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        const clayN = (noise(x * 0.2, y * 0.24) - 0.5) * 0.1;
        let l = 0.18 + 0.66 * clamp(-0.52 * nx + 0.76 * nz, 0, 1) - (t - 0.45) * 0.34 + clayN;
        if (y >= 88 && y <= 91 && nx < 0.25) l += 0.14;
        if (y >= 97) l -= 0.26;
        // Tiny warm ceramic glint near upper-left lip
        if (y >= 87 && y <= 89 && nx > -0.68 && nx < -0.34) l += 0.16;
        setP(tmp, x, y, sample(POT, l, bayer(x, y) * 0.32));
      }
    }
    // Inner soil cavity + beveled back wall rim
    for (let y = 71; y <= 91; y++) {
      for (let x = 31; x <= 133; x++) {
        const u = (x - 82) / 51.0;
        const v = (y - 81.5) / 10.8;
        const d = u * u + v * v;
        if (d > 1) continue;
        const soilD = u * u + ((y - 82.8) / 8.1) ** 2;
        if (soilD <= 0.88) {
          const g = noise(x * 0.38, y * 0.38);
          const sp = hash2(x * 3, y * 7);
          let c;
          if (sp > 0.90) {
            c = sample(PEB, 0.35 + g * 0.55 - u * 0.2, 0);
          } else {
            c = sample(SOIL, 0.25 + g * 0.6 - u * 0.12 - (soilD > 0.7 ? 0.2 : 0), bayer(x, y) * 0.2);
          }
          setP(tmp, x, y, c);
        } else {
          const rl = 0.66 - u * 0.36 - v * 0.22 + (noise(x * 0.25, y * 0.25) - 0.5) * 0.1;
          setP(tmp, x, y, sample(POT, rl, bayer(x, y) * 0.25));
        }
      }
    }
    // Crisp dark crease under front lip curve
    for (let x = 34; x <= 130; x++) {
      const u = (x - 82) / 48;
      const ly = Math.round(90.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.5);
      setP(tmp, x, ly + 8, POT_OUT);
    }
    flush(potLayer, POT_OUT_L, POT_OUT, 0);
    // Subtle dark inner lip line separating soil from rim
    for (let x = 36; x <= 128; x++) {
      const u = (x - 82) / 46;
      const ry = Math.round(88 + (1 - u * u) * 3.1);
      if (potLayer[ry * N + x]) potLayer[ry * N + x] = rgb("#4e1e19");
    }
  }
  buildPot();

  function drawLeaf(cx, cy, ang, len, wid, ramp, edgeL, edgeD, blush) {
    resetBox();
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const maxR = Math.ceil(len + wid + 3);
    for (let dy = -maxR; dy <= maxR; dy++) {
      for (let dx = -maxR; dx <= maxR; dx++) {
        const px = dx * ca + dy * sa;
        const py = -dx * sa + dy * ca;
        if (px < -2 || px > len + 1) continue;
        const u = clamp(px / len, 0, 1);
        const arch = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.68)), 0.78);
        const swell = 0.62 + 0.58 * (1 - Math.abs(u - 0.62));
        const hw = wid * arch * swell;
        if (Math.abs(py) > hw) continue;
        const v = hw > 0.2 ? py / hw : 0;
        const keel = Math.max(0, 1 - Math.abs(v) * 1.45);
        const bulge = Math.sqrt(Math.max(0, 1 - v * v));
        const nx = v * -sa * 0.78 + (u - 0.42) * ca * 0.42;
        const ny = v * ca * 0.78 + (u - 0.42) * sa * 0.42;
        const farina = (noise((cx + dx) * 0.28, (cy + dy) * 0.28) - 0.5) * 0.1;
        let l = 0.24 + 0.52 * bulge - 0.30 * nx - 0.34 * ny + 0.16 * u + 0.08 * keel + farina;
        if (u < 0.24) l -= (0.24 - u) * 0.9;
        const onEdge = Math.abs(v) > 0.72 && u > 0.2 && u < 0.85;
        if (onEdge && ny < 0.25) l += 0.18;
        let col;
        if (blush && u > 0.78) {
          const bt = clamp((u - 0.78) / 0.22 - Math.abs(v) * 0.28, 0, 1);
          if (bt > 0.15) {
            col = mix(sample(ramp, l, 0), sample(BLUSH, 0.28 + l * 0.58, 0), bt * 0.88);
          } else {
            col = sample(ramp, l, bayer(Math.round(cx + dx), Math.round(cy + dy)) * 0.3);
          }
        } else {
          col = sample(ramp, l, bayer(Math.round(cx + dx), Math.round(cy + dy)) * 0.32);
        }
        if (u > 0.28 && u < 0.76 && Math.abs(v + 0.56) < 0.15 && bulge > 0.4 && ny < 0.2) {
          col = ramp[ramp.length - 1];
        }
        setP(tmp, Math.round(cx + dx), Math.round(cy + dy), col);
      }
    }
    flush(buf, edgeL, edgeD, blush ? TIP_OUT : 0);
  }

  function drawDew(x, y, phase) {
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, DEW);
    setP(buf, x + 1, y, L_TOP[6]);
    setP(buf, x, y + 1, L_TOP[5]);
    setP(buf, x + 1, y + 1, L_MID[3]);
    if (phase) {
      setP(buf, x - 1, y, SPARK_W);
      setP(buf, x, y - 1, SPARK_W);
    }
  }

  function drawSpark(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, SPARK_W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.55 ? SPARK_G : SPARK_W;
      setP(buf, x - k, y, c);
      setP(buf, x + k, y, c);
      setP(buf, x, y - k, c);
      setP(buf, x, y + k, c);
    }
    if (r >= 4) {
      setP(buf, x - 1, y - 1, SPARK_W); setP(buf, x + 1, y - 1, SPARK_W);
      setP(buf, x - 1, y + 1, SPARK_W); setP(buf, x + 1, y + 1, SPARK_W);
    }
  }

  // Leaf descriptors
  const BACK = [
    { a: -2.90, l: 48, w: 15.0, b: true },
    { a: -2.42, l: 45, w: 15.6, b: true },
    { a: -1.94, l: 43, w: 14.8, b: true },
    { a: -1.56, l: 44, w: 14.2, b: true },
    { a: -1.16, l: 43, w: 14.8, b: true },
    { a: -0.70, l: 45, w: 15.6, b: true },
    { a: -0.22, l: 48, w: 15.0, b: true }
  ];
  const MID = [
    { a: -2.68, l: 38, w: 14.2, b: true },
    { a: -2.14, l: 37, w: 13.8, b: true },
    { a: -1.62, l: 36, w: 13.6, b: true },
    { a: -1.04, l: 37, w: 13.8, b: true },
    { a: -0.46, l: 38, w: 14.2, b: true },
    { a: 2.48, l: 35, w: 14.6, b: true },
    { a: 1.98, l: 32, w: 13.4, b: true },
    { a: 1.18, l: 32, w: 13.4, b: true },
    { a: 0.66, l: 35, w: 14.6, b: true }
  ];
  const INNER = [
    { a: -2.30, l: 25, w: 10.6, b: true },
    { a: -1.57, l: 24, w: 10.2, b: true },
    { a: -0.82, l: 25, w: 10.6, b: true },
    { a: 2.66, l: 22, w: 10.2, b: false },
    { a: 2.02, l: 20, w: 9.2, b: false },
    { a: 1.12, l: 20, w: 9.2, b: false },
    { a: 0.48, l: 22, w: 10.2, b: false }
  ];

  // Soft cast shadow under rosette onto soil/pot lip
  function drawRosetteShadow() {
    for (let y = 78; y <= 98; y++) {
      for (let x = 40; x <= 124; x++) {
        const d = ((x - 82) / 38) ** 2 + ((y - 83) / 10) ** 2;
        if (d < 1 && buf[y * N + x]) {
          if (hash2(x, y) > d * 0.65) {
            const c = buf[y * N + x];
            buf[y * N + x] = mix(c, rgb("#251116"), 0.36);
          }
        }
      }
    }
  }

  // Pre-bake static rosette tiers once for crisp 60fps-grade speed (<0.5ms/frame)
  const backLayer = new Uint32Array(N * N);
  const midLayer = new Uint32Array(N * N);
  const innerLayer = new Uint32Array(N * N);
  function blitTier(target, ox, oy) {
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let y = 8; y < 108; y++) {
      const sy = y - dy;
      if (sy < 4 || sy >= N - 4) continue;
      const dRow = y * N, sRow = sy * N;
      for (let x = 14; x < 150; x++) {
        const sx = x - dx;
        if (sx < 4 || sx >= N - 4) continue;
        const c = target[sRow + sx];
        if (c) buf[dRow + x] = c;
      }
    }
  }
  function buildTiers() {
    const saveFlush = (dest) => {
      dest.set(buf);
      buf.fill(0);
    };
    buf.fill(0);
    for (const lf of BACK) drawLeaf(82, 72, lf.a, lf.l, lf.w, L_BACK, LEAF_OUT, LEAF_OUT_D, lf.b);
    drawLeaf(76, 76, 2.78, 41, 15.2, L_BACK, LEAF_OUT, LEAF_OUT_D, true);
    drawLeaf(88, 76, 0.36, 41, 15.2, L_BACK, LEAF_OUT, LEAF_OUT_D, true);
    saveFlush(backLayer);

    for (const lf of MID) drawLeaf(82, 68, lf.a, lf.l, lf.w, L_MID, LEAF_OUT, LEAF_OUT_D, lf.b);
    drawLeaf(82, 70, 1.57, 30, 13.6, L_MID, LEAF_OUT, LEAF_OUT_D, true);
    saveFlush(midLayer);

    for (const lf of INNER) drawLeaf(82, 63, lf.a, lf.l, lf.w, L_TOP, LEAF_OUT, LEAF_OUT, lf.b);
    drawLeaf(82, 62, -1.95, 14, 6.2, L_TOP, LEAF_OUT, LEAF_OUT, false);
    drawLeaf(82, 62, -1.18, 14, 6.2, L_TOP, LEAF_OUT, LEAF_OUT, false);
    drawLeaf(82, 61, 1.57, 13, 5.8, L_TOP, LEAF_OUT, LEAF_OUT, false);
    saveFlush(innerLayer);
  }
  buildTiers();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const swayX = Math.sin(t) * 2.1;
    const bob = Math.sin(t * 2) * 1.1;

    buf.set(potLayer);
    drawRosetteShadow();
    blitTier(backLayer, swayX * 0.45, bob * 0.4);
    blitTier(midLayer, swayX * 0.85, bob * 0.75);
    blitTier(innerLayer, swayX * 1.2, bob);

    const dp = f % 24;
    drawDew(52 + swayX * 0.85, 56 + bob * 0.7, dp < 6);
    drawDew(110 + swayX * 0.85, 52 + bob * 0.7, dp >= 12 && dp < 18);
    drawDew(80 + swayX * 1.2, 62 + bob, dp >= 6 && dp < 11);

    const s1 = (f + 4) % 48;
    if (s1 < 12) drawSpark(44, 28, [0, 1, 2, 4, 5, 4, 3, 2, 2, 1, 1, 0][s1]);
    const s2 = (f + 22) % 48;
    if (s2 < 12) drawSpark(122, 32, [0, 1, 2, 3, 5, 4, 3, 2, 1, 1, 0, 0][s2]);
    const s3 = (f + 36) % 48;
    if (s3 < 10) drawSpark(86, 20, [0, 1, 2, 4, 3, 2, 1, 1, 0, 0][s3]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_potted_succulent_hi;
},
function(){
const deco_glass_vase_rose_hi = (() => {
  // 一輪挿しのバラ 164pxハイビット・12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const G_OUT = rgb("#21344d");
  const G_OUT_L = rgb("#466a8f");
  const R_OUT = rgb("#32081a");
  const R_OUT_L = rgb("#64122a");
  const L_OUT = rgb("#132b24");
  const L_OUT_L = rgb("#23503c");

  const ROSE = ["#3d071b", "#640c25", "#8f132e", "#bc1e3a", "#df354a", "#f55c63", "#ff8d88", "#ffc2b9", "#ffe8e2"].map(rgb);
  const STEM = ["#153c2b", "#20593c", "#327c4e", "#4da362", "#75c97a", "#ace89a"].map(rgb);
  const GLASS = ["#3d597b", "#5c7fa3", "#84abc9", "#b3d5ea", "#daf0fc", "#f0faff", "#ffffff"].map(rgb);
  const WATER = ["#20567e", "#3179a6", "#4fa0c7", "#7cc6e3", "#b8e6f7", "#e8fbff"].map(rgb);
  const SUB_STEM = ["#174649", "#24665d", "#398a73"].map(rgb);
  const W = rgb("#ffffff");
  const GOLD = rgb("#fff4b8");

  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function flush(edgeL, edgeD) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const darkSide = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          buf[i] = darkSide ? edgeD : edgeL;
        }
      }
    }
    tmp.fill(0);
  }

  function disc(arr, cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) setP(arr, x, y, fn(u, v, d, x, y));
      }
    }
  }

  function drawRoseLeaf(ax, ay, angle, len, wid) {
    tmp.fill(0);
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const r = Math.ceil(len + wid + 4);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const p = dx * ca + dy * sa;
        const q = -dx * sa + dy * ca;
        if (p < -1 || p > len) continue;
        const u = clamp(p / len, 0, 1);
        const serr = 1 + 0.11 * Math.sin(u * Math.PI * 10);
        const hw = wid * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.78)), 0.85) * serr;
        if (Math.abs(q) > hw) continue;
        const v = hw > 0.2 ? q / hw : 0;
        const veinMain = Math.abs(q) < 0.9 && u < 0.9;
        const veinSide = Math.abs(Math.sin((u - Math.abs(v) * 0.25) * 18)) > 0.92 && Math.abs(v) > 0.15 && u > 0.1 && u < 0.85;
        let l = 0.48 - v * 0.26 + u * 0.14 + (noise(dx * 0.3, dy * 0.3) - 0.5) * 0.08;
        if (veinMain) l -= 0.24;
        else if (veinSide) l -= 0.12;
        if (v < -0.58 && u > 0.2 && u < 0.78) l += 0.20;
        if (u > 0.86) l += 0.14;
        setP(tmp, Math.round(ax + dx), Math.round(ay + dy), sample(STEM, l, bayer(Math.round(ax + dx), Math.round(ay + dy)) * 0.3));
      }
    }
    flush(L_OUT_L, L_OUT);
  }

  function drawPetal(cx, cy, rx, ry, rot, bias, rimLit) {
    tmp.fill(0);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry) + 3);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const px = dx * ca + dy * sa;
        const py = -dx * sa + dy * ca;
        const u = px / rx, v = py / ry;
        const ruff = 0.06 * Math.sin(Math.atan2(v, u) * 5 + bias * 3);
        const d = u * u + v * v;
        if (d > 1 + ruff) continue;
        const tex = (noise((cx + dx) * 0.25, (cy + dy) * 0.25) - 0.5) * 0.09;
        const vein = Math.sin(Math.atan2(v, u) * 14) * 0.025 * Math.sqrt(d);
        let l = 0.42 + bias * 0.12 - v * 0.20 - u * 0.14 - d * 0.16 + tex + vein;
        // Curled velvet rim catches bright coral-pink light
        if (d > 0.68 && v < 0.18 && rimLit) {
          l += (d - 0.68) * 1.15;
        }
        if (d > 0.86 && v < -0.15 && u < 0.35 && rimLit) {
          l = 0.94;
        }
        setP(tmp, Math.round(cx + dx), Math.round(cy + dy), sample(ROSE, l, bayer(Math.round(cx + dx), Math.round(cy + dy)) * 0.32));
      }
    }
    flush(R_OUT_L, R_OUT);
  }

  function drawRoseHead(cx, cy, sway) {
    // Sepals peeking cleanly under blossom
    tmp.fill(0);
    for (const ang of [2.65, 2.08, 1.48, 0.96, 0.48]) {
      for (let k = 0; k <= 24; k++) {
        const u = k / 24;
        const w = (1 - u * 0.88) * 5.2;
        const sx = cx + Math.cos(ang) * (10 + k * 0.9);
        const sy = cy + 12 + Math.sin(ang) * (6 + k * 0.62);
        disc(tmp, sx, sy, w, w * 0.82, (_, v) => sample(STEM, 0.34 + u * 0.36 - v * 0.14, 0));
      }
    }
    flush(L_OUT_L, L_OUT);

    // Outer scalloped velvet petals
    drawPetal(cx - 17 + sway * 0.15, cy - 3, 15, 17, -0.35, -0.3, true);
    drawPetal(cx + 17 + sway * 0.15, cy - 3, 15, 17, 0.35, -0.7, true);
    drawPetal(cx - 11 + sway * 0.2, cy - 14, 15, 13, -0.2, 0.6, true);
    drawPetal(cx + 11 + sway * 0.2, cy - 14, 15, 13, 0.2, 0.1, true);
    drawPetal(cx + sway * 0.22, cy - 16, 14, 12, 0, 0.4, true);

    // Lower cradling front petals
    drawPetal(cx - 10 + sway * 0.3, cy + 7, 15, 13, -0.18, 0.2, true);
    drawPetal(cx + 10 + sway * 0.3, cy + 7, 15, 13, 0.18, -0.2, true);
    drawPetal(cx + sway * 0.32, cy + 10, 14, 11, 0, 0.0, true);

    // Sculpted layered spiral rose core
    tmp.fill(0);
    disc(tmp, cx + sway * 0.38, cy - 3, 15.5, 12.8, (u, v, d, x, y) => {
      const r = Math.hypot(u, v);
      const ang = Math.atan2(v, u);
      // Natural logarithmic rose petal spiral folds
      const spiral = Math.sin(r * 13.5 - ang * 2.0 + Math.sin(ang * 3) * 0.4);
      const curl = Math.pow(clamp(spiral * 0.5 + 0.5, 0, 1), 1.25);
      let l = 0.08 + curl * 0.72 - v * 0.14 - u * 0.08 + (1 - r) * 0.06;
      if (r < 0.22) l = 0.04; // deep velvet core crevice
      if (spiral > 0.85 && v < 0.25 && r > 0.25) l += 0.18;
      if (r > 0.84 && v < 0.1) l = Math.max(l, 0.82);
      return sample(ROSE, l, bayer(x, y) * 0.28);
    });
    flush(R_OUT_L, R_OUT);

    // Delicate sunlit petal edge glints
    for (const [gx, gy, c] of [
      [-10, -8, ROSE[8]], [-9, -9, ROSE[8]], [-8, -9, ROSE[7]],
      [4, -10, ROSE[7]], [5, -9, ROSE[7]], [-3, 7, ROSE[7]], [-2, 8, ROSE[6]],
      [-23, -11, ROSE[8]], [-24, -10, ROSE[7]], [-24, -9, ROSE[6]]
    ]) setP(buf, Math.round(cx + gx + sway * 0.3), Math.round(cy + gy), c);
  }

  function vaseHalfW(y) {
    if (y <= 76) return 20.5 - (y - 70) * 1.15;
    if (y <= 97) return 13.6 - Math.sin(((y - 76) / 21) * Math.PI * 0.78) * 1.7;
    if (y <= 142) {
      const u = (y - 97) / 45;
      return 12.6 + Math.pow(Math.sin(u * Math.PI * 0.80 + 0.08), 0.85) * 24.8;
    }
    return Math.max(0, 27.0 - (y - 142) * 1.9);
  }

  // Pre-bake rose blossom and leaf sprays for fast silky animation (<0.6ms/frame)
  const roseSprite = new Uint32Array(N * N);
  const leafSprite = new Uint32Array(N * N);
  function blitLayer(src, ox, oy, y0, y1) {
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let y = y0; y <= y1; y++) {
      const sy = y - dy;
      if (sy < 4 || sy >= N - 4) continue;
      const dR = y * N, sR = sy * N;
      for (let x = 20; x <= 144; x++) {
        const sx = x - dx;
        if (sx < 4 || sx >= N - 4) continue;
        const c = src[sR + sx];
        if (c) buf[dR + x] = c;
      }
    }
  }
  function buildFloral() {
    buf.fill(0);
    drawRoseLeaf(78, 63, -2.58, 38, 12.0);
    drawRoseLeaf(86, 59, -0.52, 36, 11.4);
    drawRoseLeaf(79, 68, -2.92, 22, 7.2);
    leafSprite.set(buf);
    buf.fill(0);
    drawRoseHead(82, 37, 0);
    roseSprite.set(buf);
    buf.fill(0);
  }
  buildFloral();

  function drawSpark(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.5 ? GOLD : W;
      setP(buf, x - k, y, c); setP(buf, x + k, y, c);
      setP(buf, x, y - k, c); setP(buf, x, y + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const sway = Math.sin(t) * 4.2;
    buf.fill(0);

    // Upper rose stem from blossom head down to vase lip
    tmp.fill(0);
    for (let y = 42; y <= 76; y++) {
      const k = clamp((76 - y) / 34, 0, 1);
      const sx = 82 + sway * k * 0.85;
      for (let ox = -3; ox <= 3; ox++) {
        const l = 0.48 - ox * 0.14 + (ox === -1 ? 0.18 : 0);
        setP(tmp, Math.round(sx + ox), y, sample(STEM, l, 0));
      }
    }
    // Two small sculpted rose thorns
    const th1 = Math.round(82 + sway * 0.52);
    for (let k = 0; k < 5; k++) {
      setP(tmp, th1 - 3 - k, 58 - Math.floor(k * 0.5), STEM[1]);
      setP(tmp, th1 - 3 - k, 59 - Math.floor(k * 0.5), STEM[0]);
    }
    const th2 = Math.round(82 + sway * 0.25);
    for (let k = 0; k < 4; k++) {
      setP(tmp, th2 + 3 + k, 66 - Math.floor(k * 0.4), STEM[1]);
      setP(tmp, th2 + 3 + k, 67 - Math.floor(k * 0.4), STEM[0]);
    }
    flush(L_OUT_L, L_OUT);

    // Stamp swaying arching serrated rose leaves
    blitLayer(leafSprite, sway * 0.45, Math.sin(t * 2) * 0.4, 34, 86);

    // Glass vase body with interior stem, aqua water, refracted stem, caustics & vertical highlights
    tmp.fill(0);
    for (let y = 70; y <= 148; y++) {
      const hw = vaseHalfW(y);
      for (let x = Math.ceil(82 - hw); x <= Math.floor(82 + hw); x++) {
        const u = (x - 82) / (hw || 1);
        const au = Math.abs(u);
        const waterY = 109 + Math.sin(u * 4.5 + t * 2) * 1.4;
        const inWater = y >= waterY;
        let col;
        if (y >= 142) {
          // Thick refractive glass base lens
          const baseL = 0.56 - u * 0.24 - ((y - 142) / 6) * 0.28 + (au < 0.45 && y === 143 ? 0.26 : 0);
          col = sample(GLASS, baseL, bayer(x, y) * 0.2);
        } else if (au > 0.88) {
          // Thick outer glass wall
          const wallL = u < 0 ? 0.62 + (1 - au) * 1.6 : 0.28 + (1 - au) * 0.8;
          col = sample(GLASS, wallL, 0);
        } else if (inWater) {
          // Water refracted stem shifted slightly right & bent in perspective
          const rx = 85.5 + (y - 109) * 0.28;
          const distS = Math.abs(x - rx);
          if (distS <= 3.0 && y <= 140) {
            col = sample(SUB_STEM, 0.55 - (x - rx) * 0.16, 0);
          } else {
            const dyW = (y - 109) / 33;
            const caustic = Math.sin(u * 7.5 + t * 2) * 0.5 + 0.5;
            let wl = 0.68 - dyW * 0.36 - u * 0.20 + (y > 136 ? caustic * 0.18 : 0);
            if (Math.abs(y - waterY) < 2.2) wl += 0.24;
            if (au > 0.72 && u > 0) wl -= 0.12;
            col = sample(WATER, wl, bayer(x, y) * 0.26);
          }
        } else {
          // Hollow neck/shoulder showing inner green stem behind tinted glass
          const innerSx = 82 + sway * clamp((76 - y) / 30, -0.1, 0.25);
          if (Math.abs(x - innerSx) <= 2.9 && y >= 75) {
            const st = 0.55 - (x - innerSx) * 0.14;
            col = sample(STEM, st - 0.1, 0);
          } else {
            const gl = 0.72 - u * 0.24 - au * 0.18;
            col = sample(GLASS, gl, bayer(x, y) * 0.18);
          }
        }
        setP(tmp, x, y, col);
      }
    }

    // Crisp shimmering water meniscus ellipse
    for (let x = 58; x <= 106; x++) {
      const u = (x - 82) / 24;
      if (Math.abs(u) > 0.94) continue;
      const my = Math.round(109 + Math.sin(u * Math.PI * 1.4 + t * 2) * 1.4);
      const backY = Math.round(107 - Math.sqrt(Math.max(0, 1 - u * u)) * 2.5);
      setP(tmp, x, backY, WATER[3]);
      setP(tmp, x, my, (Math.abs(u + Math.sin(t) * 0.3) < 0.18 || (x + f) % 13 === 0) ? W : WATER[5]);
      setP(tmp, x, my + 1, WATER[4]);
    }

    // Animated micro-bubbles rising inside water
    for (let b = 0; b < 4; b++) {
      const ph = ((f * 0.8 + b * 12) % 36) / 36;
      const bx = Math.round(74 + b * 6 + Math.sin(ph * Math.PI * 2 + b) * 2.2);
      const by = Math.round(138 - ph * 26);
      setP(tmp, bx, by, W);
      setP(tmp, bx + 1, by, WATER[5]);
    }

    // Glossy curved studio reflection highlights left & right
    for (let y = 78; y <= 140; y++) {
      const hw = vaseHalfW(y);
      const lx = Math.round(82 - hw * 0.65);
      if (y % 18 !== 11 && y % 18 !== 12) {
        setP(tmp, lx, y, W);
        setP(tmp, lx + 1, y, y >= 111 && y <= 136 ? W : GLASS[5]);
        if (y >= 115 && y <= 133) setP(tmp, lx + 2, y, GLASS[5]);
      }
      const rx = Math.round(82 + hw * 0.72);
      if (y >= 114 && y <= 136) {
        setP(tmp, rx, y, GLASS[5]);
        setP(tmp, rx - 1, y, GLASS[4]);
      }
    }

    // Flared thick glass upper lip rim
    for (let x = 61; x <= 103; x++) {
      const u = (x - 82) / 21;
      if (Math.abs(u) > 1) continue;
      const curve = Math.sqrt(Math.max(0, 1 - u * u));
      const fy = Math.round(72.5 + curve * 3.8);
      const by = Math.round(72.5 - curve * 3.0);
      setP(tmp, x, by, u < 0 ? W : GLASS[3]);
      setP(tmp, x, fy - 1, u < -0.1 ? W : GLASS[4]);
      setP(tmp, x, fy, u < 0.2 ? GLASS[4] : GLASS[2]);
      setP(tmp, x, fy + 1, GLASS[1]);
    }
    flush(G_OUT_L, G_OUT);

    // Sculpted crimson rose blossom resting on swaying stem
    blitLayer(roseSprite, sway * 0.85, Math.sin(t * 2) * 0.6, 8, 68);

    // Delicate water shimmer dots + sparkles
    const s1 = (f + 6) % 48;
    if (s1 < 12) drawSpark(118, 28, [0, 1, 2, 4, 5, 4, 3, 2, 2, 1, 1, 0][s1]);
    const s2 = (f + 26) % 48;
    if (s2 < 12) drawSpark(48, 114, [0, 1, 2, 3, 5, 4, 3, 2, 1, 1, 0, 0][s2]);
    const s3 = (f + 38) % 48;
    if (s3 < 10) drawSpark(112, 126, [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][s3]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_glass_vase_rose_hi;
},
function(){
const deco_candle_jar_hi = (() => {
  // アロマキャンドル 164pxハイビット・12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const J_OUT = rgb("#2b1c2d");
  const J_OUT_L = rgb("#5d485e");
  const WAX = ["#a68569", "#c2a17f", "#dab995", "#eccfa9", "#f8e4c3", "#fff3dc", "#fffaf0"].map(rgb);
  const POOL = ["#db7e32", "#f2a44b", "#ffc86b", "#ffe396", "#fff4c9", "#fffce8"].map(rgb);
  const GLASS = ["#425270", "#657b9c", "#8ea5c2", "#bccfe3", "#e2edf7", "#f5faff", "#ffffff"].map(rgb);
  const G_WARM = ["#8e604c", "#ba835f", "#e3af78", "#fad49b", "#ffefc4"].map(rgb);
  const LBL = ["#ae9173", "#cbb18f", "#e3cda8", "#f2e2c4", "#fbf0da"].map(rgb);
  const GOLD = ["#8a5f24", "#c2913e", "#e8c068", "#fff0a8"].map(rgb);
  const SAGE = ["#2c5740", "#467a54", "#6ea66e", "#9ed08c"].map(rgb);
  const FLAME = ["#9c220f", "#d64816", "#f57c18", "#ffae24", "#ffd94a", "#fff38c", "#fffee8"].map(rgb);
  const HALO = [rgb("#ffb845"), rgb("#ffd975"), rgb("#fff0b3")];
  const WICK = rgb("#2a1714");
  const EMBER = rgb("#ff7726");

  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function flush(edgeL, edgeD) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          buf[i] = dark ? edgeD : edgeL;
        }
      }
    }
    tmp.fill(0);
  }

  function jarHalfW(y) {
    if (y < 71) return 40.5;
    if (y < 82) return 40.5 + (y - 71) * 1.15;
    if (y < 126) return 53.1 + Math.sin(((y - 82) / 44) * Math.PI) * 3.0;
    return Math.max(0, 53.1 - Math.pow((y - 126) / 22, 1.75) * 13.5);
  }

  function drawJar(glow) {
    tmp.fill(0);
    for (let y = 65; y <= 148; y++) {
      const hw = jarHalfW(y);
      for (let x = Math.ceil(82 - hw); x <= Math.floor(82 + hw); x++) {
        const u = (x - 82) / (hw || 1);
        const au = Math.abs(u);
        let c;
        if (y >= 136) {
          // Thick refractive glass bottom lens catching warm inner bounce
          const lens = Math.sin(clamp((y - 136) / 12, 0, 1) * Math.PI);
          if (y === 136 || y === 137) c = au < 0.7 ? sample(G_WARM, 0.75 - au * 0.4, 0) : GLASS[3];
          else if (y <= 143) c = sample(GLASS, 0.48 - u * 0.25 + lens * 0.14, bayer(x, y) * 0.25);
          else c = sample(GLASS, 0.25 - u * 0.15, bayer(x, y) * 0.2);
        } else if (au > 0.89) {
          // Thick glass side walls illuminated warmly near top wax pool
          const warm = y < 104 ? (1 - (y - 65) / 39) * (0.6 + 0.4 * glow) : 0;
          const ramp = warm > 0.3 ? G_WARM : GLASS;
          const wl = u < 0 ? 0.68 : 0.24;
          c = sample(ramp, wl + (1 - au) * 1.4, 0);
        } else if (y < 78) {
          // Back hollow glass above wax top rim
          c = sample(G_WARM, 0.62 - u * 0.32 + glow * 0.15, bayer(x, y) * 0.2);
        } else {
          // Subsurface glowing soy wax cylinder
          const dy = (y - 78) / 58;
          const tex = (noise(x * 0.15, y * 0.15) - 0.5) * 0.08;
          const sub = Math.pow(1 - dy, 1.4) * (0.35 + glow * 0.16);
          let l = 0.56 - dy * 0.34 - u * 0.24 + sub + tex;
          if (au > 0.75 && u > 0) l += 0.08;
          if (y < 92 && au < 0.65) l += (1 - au / 0.65) * 0.24 * (1 - (y - 78) / 14);
          c = sample(WAX, l, bayer(x, y) * 0.3);
        }
        setP(tmp, x, y, c);
      }
    }

    // Concave melted golden wax pool ellipse
    for (let y = 65; y <= 87; y++) {
      for (let x = 44; x <= 120; x++) {
        const u = (x - 82) / 37.5;
        const v = (y - 75.5) / 10.2;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (d < 0.64) {
          const p = (1 - d / 0.64) * 0.78 + 0.18 + glow * 0.14;
          setP(tmp, x, y, sample(POOL, p, bayer(x, y) * 0.25));
        } else {
          const edgeL = 0.85 - u * 0.16 + (d < 0.74 ? 0.12 : 0);
          setP(tmp, x, y, sample(WAX, edgeL, bayer(x, y) * 0.18));
        }
      }
    }

    // Woven botanical cotton label wrapping curved front
    for (let y = 101; y <= 130; y++) {
      for (let x = 51; x <= 113; x++) {
        const u = (x - 82) / 31;
        const curve = Math.cos(u * 1.15) * 2.8;
        const ly = Math.round(y + curve);
        if (ly < 103 || ly > 130) continue;
        const fiber = (noise(x * 0.8, y * 0.25) - 0.5) * 0.08 + ((x & 1) === (y & 1) ? 0.02 : -0.02);
        const isBorder = ly === 103 || ly === 130 || x === 51 || x === 113;
        const isGoldRule = (ly === 105 || ly === 128) && x > 53 && x < 111;
        if (isBorder) setP(tmp, x, ly, LBL[0]);
        else if (isGoldRule || ((x === 53 || x === 111) && ly > 105 && ly < 128)) setP(tmp, x, ly, sample(GOLD, 0.55 - u * 0.3, 0));
        else setP(tmp, x, ly, sample(LBL, 0.68 - u * 0.25 + fiber, bayer(x, ly) * 0.18));
      }
    }
    // Delicate botanical eucalyptus sprig motif + fine print accents on label
    for (let k = 0; k <= 15; k++) {
      const sy = 111 + k;
      const sx = Math.round(82 + Math.sin(k * 0.32) * 0.9);
      setP(tmp, sx, sy, SAGE[0]);
    }
    for (const [lx, ly, rx, ry, col] of [
      [78, 113, 3.0, 1.8, SAGE[2]], [86, 114, 3.0, 1.8, SAGE[1]],
      [77, 118, 3.3, 1.9, SAGE[2]], [87, 119, 3.3, 1.9, SAGE[1]],
      [78, 123, 2.5, 1.5, SAGE[3]], [85, 123, 2.5, 1.5, SAGE[1]]
    ]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1) setP(tmp, Math.round(lx + dx), Math.round(ly + dy), col);
        }
      }
    }
    for (let i = 0; i < 9; i++) {
      setP(tmp, 60 + i, 118, LBL[0]);
      setP(tmp, 95 + i, 118, LBL[0]);
    }
    setP(tmp, 64, 121, LBL[1]); setP(tmp, 66, 121, LBL[1]);
    setP(tmp, 98, 121, LBL[1]); setP(tmp, 100, 121, LBL[1]);

    // Thick rolled glass upper rim ellipse
    for (let x = 40; x <= 124; x++) {
      const u = (x - 82) / 42;
      if (Math.abs(u) > 1) continue;
      const arch = Math.sqrt(Math.max(0, 1 - u * u));
      const fy = Math.round(71.5 + arch * 11.2);
      const by = Math.round(71.5 - arch * 8.6);
      setP(tmp, x, by, u < 0 ? GLASS[5] : GLASS[2]);
      setP(tmp, x, by + 1, u < 0 ? GLASS[4] : GLASS[1]);
      setP(tmp, x, fy - 1, u < 0.05 ? GLASS[6] : GLASS[4]);
      setP(tmp, x, fy, u < 0.2 ? GLASS[5] : GLASS[3]);
      setP(tmp, x, fy + 1, GLASS[1]);
    }

    // Crisp vertical studio specular reflections curving along glass belly
    for (let y = 84; y <= 135; y++) {
      const hw = jarHalfW(y);
      const lx = Math.round(82 - hw * 0.78);
      if (y < 109 || y > 113) {
        setP(tmp, lx, y, GLASS[6]);
        setP(tmp, lx + 1, y, GLASS[6]);
        if (y < 99 || y > 125) setP(tmp, lx + 2, y, GLASS[5]);
      }
      const rx = Math.round(82 + hw * 0.80);
      if (y >= 92 && y <= 124) {
        setP(tmp, rx, y, GLASS[5]);
        setP(tmp, rx - 1, y, GLASS[4]);
      }
    }
    flush(J_OUT_L, J_OUT);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const t = (f / 36) * Math.PI * 2;
    const flick = Math.sin(t) * 0.65 + Math.sin(t * 3 + 0.7) * 0.35;
    const glow = 0.5 + 0.5 * Math.sin(t * 2 + 0.3);
    buf.fill(0);

    // Strictly opaque soft concentric stippled warm halo around the golden flame
    const haloR = 31 + glow * 7;
    const fcy = 48;
    for (let y = 14; y <= 82; y++) {
      for (let x = 44; x <= 120; x++) {
        const d = Math.hypot((x - 82) * 0.96, y - fcy);
        if (d < 13 || d > haloR) continue;
        const norm = (d - 13) / (haloR - 13);
        const h = hash2(x * 3, y * 5);
        if (norm < 0.44 && h > norm * 1.7 + 0.16 && ((x + y) & 1) === 0) {
          setP(buf, x, y, HALO[2]);
        } else if (norm < 0.74 && h > norm * 1.15 + 0.18 && ((x ^ y) & 1) === 1) {
          setP(buf, x, y, HALO[1]);
        } else if (h > 0.78 + norm * 0.18) {
          setP(buf, x, y, HALO[0]);
        }
      }
    }

    // Floating golden light motes gently rising beside aura
    for (let m = 0; m < 3; m++) {
      const ph = ((f + m * 12) % 36) / 36;
      const mx = Math.round(m === 0 ? 44 + Math.sin(t + 1) * 4 : m === 1 ? 120 + Math.cos(t) * 4 : 58 + Math.sin(t * 2) * 3);
      const my = Math.round(60 - ph * 34);
      const sz = ph > 0.25 && ph < 0.65 ? 1 : 0;
      const mc = ph < 0.45 ? HALO[2] : HALO[0];
      setP(buf, mx, my, mc);
      if (sz) {
        setP(buf, mx - 1, my, HALO[0]); setP(buf, mx + 1, my, HALO[0]);
        setP(buf, mx, my - 1, HALO[0]); setP(buf, mx, my + 1, HALO[0]);
      }
    }

    drawJar(glow);

    // Braided dark cotton wick with tiny glowing ember
    for (let wy = 66; wy <= 75; wy++) {
      setP(buf, 81, wy, wy < 68 ? EMBER : WICK);
      setP(buf, 82, wy, WICK);
      setP(buf, 83, wy, wy === 75 ? POOL[0] : WICK);
    }

    // Tall sculptural teardrop candle flame bending organically with draft
    const fH = 38 + Math.round(Math.sin(t * 2) * 3.5);
    const baseY = 67;
    for (let j = 0; j <= fH; j++) {
      const v = j / fH;
      const bend = flick * 6.2 * v * v;
      const halfW = 12.2 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.56)), 0.85) * (1 - 0.14 * v);
      const cx = 82 + bend;
      const y = baseY - j;
      for (let x = Math.floor(cx - halfW - 1); x <= Math.ceil(cx + halfW + 1); x++) {
        const d = Math.abs(x - cx) / (halfW || 1);
        if (d > 1) continue;
        let fi;
        if (v < 0.16 && d < 0.52) fi = 0; // blue/crimson combustion base
        else if (d < 0.36 && v > 0.14 && v < 0.58) fi = 6; // white-hot core
        else if (d < 0.56 && v > 0.10 && v < 0.72) fi = 5;
        else if (d < 0.72 && v < 0.82) fi = 4;
        else if (d < 0.86) fi = 3;
        else if (d < 0.95) fi = 2;
        else fi = 1;
        setP(buf, x, y, FLAME[fi]);
      }
    }
    // Crisp ember flame tip pixel
    setP(buf, Math.round(82 + flick * 6.2), baseY - fH - 1, FLAME[2]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_candle_jar_hi;
},
function(){
const mat_wood_log_bundle_hi = (() => {
  // 丸太の束 164pxハイビット・12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#241412");
  const K_L = rgb("#47271c");
  const BARK = ["#2b1610", "#422318", "#5f3420", "#7e492a", "#9c6036", "#bc7c4a", "#d69c65"].map(rgb);
  const WOOD = ["#6e3e1e", "#945a2b", "#ba7d3e", "#d9a259", "#ecc57a", "#f9e0a2", "#fff4cf"].map(rgb);
  const RING_D = rgb("#69391c");
  const RING_M = rgb("#8f542a");
  const MOSS = ["#2c5234", "#447842", "#6ea657"].map(rgb);
  const ROPE = ["#4f3217", "#734c22", "#9c6e32", "#c4944a", "#e4bc6e", "#f7dca0", "#fff3cc"].map(rgb);
  const W = rgb("#ffffff");
  const SPARK = rgb("#fff0a8");

  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function flush(target, edgeL, edgeD) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    tmp.fill(0);
  }

  // Record front cut-face centers to apply animated sunlight sheen smoothly
  const faces = [];

  function drawLog(fx, fy, dx, dy, r, stub, mossSpot, seed) {
    faces.push({ fx, fy, r, seed });
    tmp.fill(0);
    const steps = 36;
    for (let s = steps; s >= 0; s--) {
      const t = s / steps;
      const cx = fx + dx * t;
      const cy = fy + dy * t;
      const R = Math.ceil(r + 2);
      for (let oy = -R; oy <= R; oy++) {
        for (let ox = -R; ox <= R; ox++) {
          const ang = Math.atan2(oy, ox);
          const wobble = 1 + 0.03 * Math.sin(ang * 5 + seed * 2);
          const d = Math.hypot(ox / (r * wobble), oy / (r * 1.05 * wobble));
          if (d > 1 || (s < steps && s > 0 && d < 0.88)) continue;
          const nx = ox / r, ny = oy / r;
          const ridgeN = noise(ang * 3.8 + seed * 3.1, t * 4.5 + seed);
          const fissure = Math.sin(ang * 11 + ridgeN * 2.2);
          let l = 0.56 - nx * 0.24 - ny * 0.34 - t * 0.14 + (ridgeN - 0.5) * 0.22;
          if (fissure < -0.58) l -= 0.32;
          else if (fissure > 0.52) l += 0.10;
          let col = sample(BARK, l, bayer(Math.round(cx + ox), Math.round(cy + oy)) * 0.28);
          if (mossSpot && t > 0.28 && t < 0.62 && ny < -0.55 && ridgeN > 0.66) {
            col = sample(MOSS, 0.45 + ridgeN * 0.35 - ny * 0.12, 0);
          }
          setP(tmp, Math.round(cx + ox), Math.round(cy + oy), col);
        }
      }
    }

    // Cut branch stub sticking out of top log
    if (stub) {
      const sx = fx + dx * 0.62;
      const sy = fy + dy * 0.62 - r * 0.94;
      for (let k = 0; k < 14; k++) {
        const w = 5.6 - k * 0.12;
        for (let ox = -Math.ceil(w); ox <= Math.ceil(w); ox++) {
          const l = 0.55 - ox / w * 0.38;
          setP(tmp, Math.round(sx + ox), Math.round(sy - k), sample(BARK, l, 0));
        }
      }
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -5; ox <= 5; ox++) {
          if ((ox / 5) ** 2 + (oy / 2.8) ** 2 <= 1) {
            setP(tmp, Math.round(sx + ox), Math.round(sy - 13 + oy), Math.hypot(ox, oy) < 1.8 ? RING_D : WOOD[4]);
          }
        }
      }
    }

    // Irregular bark rim collar around freshly sawn cut end-face
    const R = Math.ceil(r + 2);
    for (let oy = -R; oy <= R; oy++) {
      for (let ox = -R; ox <= R; ox++) {
        const ang = Math.atan2(oy, ox);
        const wobble = 1 + 0.03 * Math.sin(ang * 5 + seed * 2);
        const d = Math.hypot(ox / (r * wobble), oy / (r * 1.05 * wobble));
        if (d <= 1.05 && d > 0.91) {
          setP(tmp, Math.round(fx + ox), Math.round(fy + oy), BARK[ox + oy < 0 ? 2 : 0]);
        } else if (d <= 0.91) {
          // Heartwood end-grain with warped annual growth rings & subtle seasoning cracks
          const ringWarp = d + (noise(ox * 0.16 + seed * 5, oy * 0.16 - seed * 3) - 0.5) * 0.12;
          const phase = ringWarp * 4.4;
          const frac = phase - Math.floor(phase);
          const seam = Math.min(frac, 1 - frac);
          const grain = (hash2(Math.round(fx + ox), Math.round(fy + oy)) - 0.5) * 0.08;
          let l = 0.68 - (ox / r) * 0.12 - (oy / r) * 0.22 + grain;
          if (d > 0.78) l += 0.12; // pale sapwood edge
          if (d < 0.22) l -= 0.16; // rich dark heartwood pith
          let col;
          if (seam < 0.085 && d > 0.14 && d < 0.85) col = d < 0.5 ? RING_D : RING_M;
          else if (d < 0.08) col = RING_D;
          else col = sample(WOOD, l, bayer(Math.round(fx + ox), Math.round(fy + oy)) * 0.25);
          // Natural radial split crack
          const crackAng = seed === 1 ? 0.42 : seed === 2 ? -0.68 : 0.95;
          const angDiff = Math.abs(Math.atan2(Math.sin(ang - crackAng), Math.cos(ang - crackAng)));
          if (angDiff < 0.045 && d > 0.1 && d < 0.72) col = BARK[0];
          setP(tmp, Math.round(fx + ox), Math.round(fy + oy), col);
        }
      }
    }
    flush(baseLayer, K_L, K);
  }

  function buildBase() {
    baseLayer.fill(0);
    // Back-bottom log
    drawLog(48, 114, 62, -30, 23.5, false, true, 1);
    // Front-bottom log
    drawLog(82, 122, 54, -26, 23.5, false, false, 2);
    // Top cradled log with branch stub
    drawLog(61, 78, 58, -28, 23.5, true, true, 3);
  }
  buildBase();

  // Twisted double hemp twine loops + swaying knot tails
  function drawRope(sway) {
    tmp.fill(0);
    // Double twisted hemp twine loops wrapped snugly back along the bark waist (clear of front cut faces!)
    const cx = 109, cy = 79, tilt = 0.42;
    for (const shift of [-6.0, 4.5]) {
      for (let i = -72; i <= 72; i++) {
        const a = (i / 72) * Math.PI;
        if (Math.sin(a) < -0.52) continue;
        const lx = Math.sin(a) * 32 * 0.58;
        const ly = Math.cos(a) * 40.5;
        const bx = cx + shift + lx * Math.cos(tilt) - ly * Math.sin(tilt);
        const by = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
        const twist = Math.sin(i * 0.72 + shift) * 0.5 + 0.5;
        for (let w = -3; w <= 3; w++) {
          const ridge = 1 - Math.abs(w) / 3.4;
          const l = 0.26 + ridge * 0.42 + twist * 0.22 - (by - 48) / 140;
          setP(tmp, Math.round(bx + w), Math.round(by), sample(ROPE, l, bayer(Math.round(bx + w), Math.round(by)) * 0.2));
          setP(tmp, Math.round(bx + w), Math.round(by + 1), sample(ROPE, l - 0.14, 0));
        }
      }
    }
    // Overhand hemp rope knot neatly seated atop right bark waist
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 6.5, dy / 5.5);
        if (d <= 1) {
          const strand = Math.sin((dx - dy) * 0.85) * 0.18;
          const l = 0.62 - dx * 0.04 - dy * 0.05 + strand;
          setP(tmp, 121 + dx, 46 + dy, sample(ROPE, l, bayer(dx + 121, dy + 46) * 0.2));
        }
      }
    }
    // Swaying twine tails with tiny frayed ends
    for (let k = 0; k <= 18; k++) {
      const u = k / 18;
      const x1 = 115 - k * 0.8 + sway * u * 3.2;
      const y1 = 44 - k * 0.35 + Math.sin(u * 3.6) * 2.5;
      for (let w = -1; w <= 1; w++) setP(tmp, Math.round(x1), Math.round(y1 + w), ROPE[clamp(4 - Math.abs(w), 1, 5)]);

      const x2 = 126 + k * 0.82 + sway * u * 2.6;
      const y2 = 47 - k * 0.15 + Math.cos(u * 3.1) * 2.5;
      for (let w = -1; w <= 1; w++) setP(tmp, Math.round(x2), Math.round(y2 + w), ROPE[clamp(3 - Math.abs(w), 0, 4)]);
    }
    setP(tmp, Math.round(100 + sway * 3.2), Math.round(37), ROPE[5]);
    setP(tmp, Math.round(141 + sway * 2.6), Math.round(44), ROPE[4]);
    flush(buf, K_L, K);
  }

  function drawSpark(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.5 ? SPARK : W;
      setP(buf, x - k, y, c); setP(buf, x + k, y, c);
      setP(buf, x, y - k, c); setP(buf, x, y + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const baseLoop = (f / 36) * Math.PI * 2;
    const fShift = Math.sin(baseLoop) * 0.8;
    // Slight breathing tension pulse in the swaying knot
    const sway = Math.sin(baseLoop) * 2.2 + fShift * 0.2;
    const sweep = (f / 36) * 130 - 65;

    buf.set(baseLayer);

    // Subtle animated sunlight sheen smoothly gliding across cut heartwood faces
    for (const fc of faces) {
      const offset = sweep + (fc.seed - 2) * 18;
      const r = fc.r - 3;
      for (let oy = -r; oy <= r; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if (Math.hypot(ox, oy) > r) continue;
          const diag = ox + oy * 0.72 - offset;
          if (Math.abs(diag) < 5.5) {
            const i = Math.round(fc.fy + oy) * N + Math.round(fc.fx + ox);
            if (buf[i] && buf[i] !== BARK[0] && buf[i] !== RING_D) {
              buf[i] = Math.abs(diag) < 2.2 ? WOOD[6] : WOOD[5];
            }
          }
        }
      }
    }

    drawRope(sway);

    // Fresh cut sparkle gleams
    const s1 = (f + 4) % 36;
    if (s1 < 10) drawSpark(49, 68, [0, 1, 2, 4, 5, 3, 2, 1, 1, 0][s1]);
    const s2 = (f + 20) % 36;
    if (s2 < 10) drawSpark(96, 114, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][s2]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_wood_log_bundle_hi;
},
function(){
const mat_stone_brick_stack_hi = (() => {
  // 石材ブロック 164pxハイビット・12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const stackLayer = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#1f1e30");
  const K_L = rgb("#464d68");
  const TOP = ["#8895ad", "#9eabc4", "#b5c2d9", "#cbd7eb", "#e0eaf7", "#f2f7ff"].map(rgb);
  const FRONT = ["#4b5369", "#5f6982", "#75819b", "#8e9bb5", "#a9b6cf", "#c7d4e8"].map(rgb);
  const SIDE = ["#272b3d", "#353b52", "#474f6b", "#5c6682"].map(rgb);
  const MOSS = ["#244a32", "#3a7043", "#5e9956", "#8cc76d", "#c2eb96"].map(rgb);
  const W = rgb("#ffffff");
  const CY = rgb("#dcf5ff");

  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function flush(target, edgeL, edgeD) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    tmp.fill(0);
  }

  function fillQuad(pts, fn) {
    let minY = N, maxY = 0;
    for (const q of pts) { minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > sy) !== (b[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          setP(tmp, x, y, fn(x, y));
        }
      }
    }
  }

  const ridges = [];

  function drawBrick(x, y, w, h, d, seed, mossTuft) {
    tmp.fill(0);
    const dx = Math.round(d * 0.72);
    const dy = Math.round(d * 0.50);
    ridges.push({ x, y, w, dx, dy });

    const pTop = [[x, y], [x + dx, y - dy], [x + w + dx, y - dy], [x + w, y]];
    const pFront = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const pSide = [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]];

    fillQuad(pTop, (px, py) => {
      const u = (px - x) / (w + dx);
      const v = (y - py) / (dy || 1);
      const gran = (noise(px * 0.24 + seed * 7, py * 0.24) - 0.5) * 0.22;
      const mica = hash2(px * 3 + seed, py * 5) > 0.94 ? 0.18 : hash2(px * 7, py * 3 + seed) < 0.06 ? -0.18 : 0;
      let l = 0.68 - u * 0.28 + (v < 0.18 ? 0.22 : 0) + gran + mica;
      if (px - x < 3) l += 0.12;
      return sample(TOP, l, bayer(px, py) * 0.28);
    });

    fillQuad(pFront, (px, py) => {
      const u = (px - x) / w;
      const v = (py - y) / h;
      const gran = (noise(px * 0.22 + seed * 11, py * 0.22 - seed * 3) - 0.5) * 0.22;
      const sp = hash2(px * 5, py * 11 + seed);
      const speck = sp > 0.94 ? 0.15 : sp < 0.07 ? -0.20 : 0;
      let l = 0.64 - u * 0.22 - v * 0.28 + gran + speck;
      // Sculpted chisel bevels catching light left/top, deep shadow right/bottom
      if (py - y <= 2) l = 0.88 - u * 0.18;
      else if (px - x <= 2 && py < y + h - 3) l += 0.22;
      else if (px > x + w - 4) l -= 0.22;
      if (py > y + h - 4) l -= 0.24;
      // Subtle chiselled tooling strokes
      if (Math.abs((px + py * 0.5) % 9) < 0.8 && gran > 0) l -= 0.08;
      return sample(FRONT, l, bayer(px, py) * 0.30);
    });

    fillQuad(pSide, (px, py) => {
      const u = (px - (x + w)) / (dx || 1);
      const v = (py - y + u * dy) / h;
      const gran = (noise(px * 0.24, py * 0.24 + seed * 9) - 0.5) * 0.20;
      const sp = hash2(px + seed, py * 3);
      let l = 0.58 - u * 0.16 - v * 0.32 + gran + (sp > 0.95 ? 0.14 : sp < 0.07 ? -0.18 : 0);
      if (v < 0.08) l += 0.22;
      return sample(SIDE, l, bayer(px, py) * 0.26);
    });

    // Crisp weathered cracks & tiny chipped stone notches
    const cracks = seed === 1
      ? [[12, 8], [13, 9], [14, 11], [16, 12], [17, 14], [17, 16]]
      : seed === 2
        ? [[w - 14, 18], [w - 12, 20], [w - 10, 22], [w - 9, 25]]
        : [[33, 3], [32, 6], [30, 8], [30, 11], [31, 13]];
    for (const [cx, cy] of cracks) {
      setP(tmp, x + cx, y + cy, SIDE[0]);
      setP(tmp, x + cx + 1, y + cy, FRONT[0]);
      setP(tmp, x + cx, y + cy + 1, FRONT[5]);
    }
    // Crisp bright front-top bevel edge
    for (let i = 1; i < w; i++) setP(tmp, x + i, y, TOP[5]);
    // Diagonal bevel edge along left-top slope
    for (let k = 0; k <= dy; k++) setP(tmp, x + Math.round((k / dy) * dx), y - k, TOP[4]);
    // Vertical seam edge separating front and shadowed side
    for (let j = 1; j < h; j++) setP(tmp, x + w, y + j, j < 6 ? TOP[4] : FRONT[1]);

    // Tactile moss clusters nestled on lower weathered corner
    if (mossTuft) {
      for (let my = -8; my <= 2; my++) {
        for (let mx = -2; mx <= 16; mx++) {
          const d = Math.hypot((mx - 4) / 10, (my + 2) / 5.8);
          if (d < 1.0 && noise((x + mx) * 0.45, (y + h + my) * 0.45) > d * 0.55) {
            const ml = 0.72 - (my + 8) * 0.06 - mx * 0.015;
            setP(tmp, x + mx, y + h + my - 2, sample(MOSS, ml, bayer(x + mx, y + h + my) * 0.25));
          }
        }
      }
    }
    flush(stackLayer, K_L, K);
  }

  function buildStack() {
    stackLayer.fill(0);
    // Two sturdy lower ashlar blocks
    drawBrick(19, 102, 52, 35, 31, 1, true);
    drawBrick(76, 102, 52, 35, 31, 2, false);
    // Subtle contoured AO shadow tucked gently beneath the top block's footprint
    for (let y = 92; y <= 101; y++) {
      for (let x = 44; x <= 122; x++) {
        const i = y * N + x;
        const c = stackLayer[i];
        if (!c || c === K || c === K_L) continue;
        const dRight = x - 114;
        if (dRight > 0 && dRight > (100 - y) * 0.9) continue;
        const edgeFade = y === 101 ? 0.5 : y === 100 ? 0.72 : 1.0;
        if (bayer(x, y) + 0.5 < edgeFade) {
          stackLayer[i] = y < 97 ? SIDE[0] : (y < 99 ? FRONT[0] : FRONT[1]);
        }
      }
    }
    // Top block centered in balanced pyramid (no moss hanging into air)
    drawBrick(48, 60, 52, 35, 31, 3, false);
  }
  buildStack();

  function drawSpark(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.5 ? CY : W;
      setP(buf, x - k, y, c); setP(buf, x + k, y, c);
      setP(buf, x, y - k, c); setP(buf, x, y + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sweep = (f / 48) * 185 - 24;
    buf.set(stackLayer);

    // Crisp moving highlight sheen gliding across chiseled block bevels
    for (const r of ridges) {
      for (let i = 1; i < r.w; i++) {
        const px = r.x + i;
        const dist = Math.abs(px - sweep);
        if (dist < 10) {
          buf[r.y * N + px] = dist < 4.5 ? W : CY;
          if (dist < 4.5) buf[(r.y + 1) * N + px] = CY;
        }
      }
      for (let k = 0; k <= r.dy; k++) {
        const bx = r.x + Math.round((k / r.dy) * r.dx);
        const by = r.y - k;
        if (Math.abs(bx - sweep) < 8) buf[by * N + bx] = W;
      }
    }

    // Quartz corner sparkle glints
    const s1 = (f + 4) % 48;
    if (s1 < 12) drawSpark(48, 60, [0, 1, 2, 4, 5, 4, 3, 2, 1, 1, 0, 0][s1]);
    const s2 = (f + 22) % 48;
    if (s2 < 12) drawSpark(100, 60, [0, 1, 2, 4, 4, 3, 2, 2, 1, 0, 0, 0][s2]);
    const s3 = (f + 36) % 48;
    if (s3 < 10) drawSpark(22, 102, [0, 1, 2, 3, 4, 2, 1, 1, 0, 0][s3]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_stone_brick_stack_hi;
},
function(){
const mat_iron_ingot_bar_hi = (() => {
  // 鉄のインゴット 164pxハイビット・12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const faceMask = new Uint8Array(N * N); // 1=top, 2=front, 3=end
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#1b1c2e");
  const K_L = rgb("#3f4966");
  const TOP = ["#66738f", "#7f8eab", "#9baac4", "#b8c7de", "#d4e0f2", "#ecf3fc", "#ffffff"].map(rgb);
  const FRONT = ["#353d54", "#495470", "#5f6c8a", "#7887a6", "#95a5c2", "#bccbe3", "#e6f0fc"].map(rgb);
  const END = ["#1e2336", "#2c344c", "#3e4866", "#546080", "#7382a3"].map(rgb);
  const W = rgb("#ffffff");
  const ICE = rgb("#d8eeff");

  function setP(arr, x, y, c, m) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) {
      arr[y * N + x] = c;
      if (m) faceMask[y * N + x] = m;
    }
  }
  function polyFill(pts, fn, m) {
    let lo = N, hi = 0;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.02;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          setP(tmp, x, y, fn(x, y), m);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      setP(tmp, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), fn(i / n), 0);
    }
  }

  // Heroic 3/4 trapezoidal forged iron bar
  const bBL = [19, 106], bBM = [63, 136], bBR = [146, 82];
  const tTL = [38, 72], tTM = [70, 96], tTR = [131, 56], tTB = [101, 38];

  function buildBase() {
    tmp.fill(0);
    // Long sloped front cast face
    polyFill([tTL, tTM, bBM, bBL], (x, y) => {
      const u = (x - 19) / 51;
      const v = (y - 72) / 64;
      const brush = (noise(x * 0.45 + y * 0.25, y * 0.14) - 0.5) * 0.14;
      const pit = hash2(x * 3, y * 7) < 0.04 ? -0.18 : 0;
      let l = 0.72 - v * 0.42 - u * 0.10 + brush + pit;
      if (v < 0.06) l += 0.18;
      if (v > 0.90) l -= 0.18;
      return sample(FRONT, l, bayer(x, y) * 0.26);
    }, 2);

    // Shadowed right end sloped face
    polyFill([tTM, tTR, bBR, bBM], (x, y) => {
      const u = (x - 63) / 83;
      const v = (y - 56) / 80;
      const brush = (noise(x * 0.18, y * 0.38) - 0.5) * 0.16;
      const pit = hash2(x * 5, y * 3) < 0.04 ? -0.16 : 0;
      let l = 0.68 - v * 0.40 - u * 0.16 + brush + pit;
      return sample(END, l, bayer(x, y) * 0.26);
    }, 3);

    // Top flat cast plateau with brushed steel reflection
    polyFill([tTB, tTR, tTM, tTL], (x, y) => {
      const u = (x - 38) / 93;
      const v = (y - 38) / 58;
      const brush = (noise((x - y * 0.6) * 0.08, (x + y) * 0.35) - 0.5) * 0.12;
      let l = 0.78 - u * 0.30 - v * 0.12 + brush;
      if (u < 0.15) l += 0.12;
      return sample(TOP, l, bayer(x, y) * 0.24);
    }, 1);

    // Recessed foundry stamp rectangle + tiny embossed anvil sigil
    const sA = [66, 70], sB = [99, 49], sC = [110, 58], sD = [78, 79];
    polyFill([sA, sB, sC, sD], (x, y) => {
      const d = (x + y * 0.5) % 9;
      return sample(FRONT, 0.30 + (d < 2 ? 0.06 : 0) + (noise(x * 0.4, y * 0.4) - 0.5) * 0.1, 0);
    }, 1);
    line(sA[0], sA[1], sB[0], sB[1], () => END[0]);
    line(sA[0], sA[1], sD[0], sD[1], () => END[0]);
    line(sB[0], sB[1], sC[0], sC[1], () => TOP[4]);
    line(sD[0], sD[1], sC[0], sC[1], () => TOP[3]);
    // Forged mark inside recess
    for (const [mx, my, c] of [
      [85, 64, TOP[3]], [86, 63, TOP[4]], [87, 62, TOP[4]], [88, 62, TOP[3]],
      [89, 63, TOP[3]], [87, 64, TOP[2]], [88, 64, TOP[2]], [89, 65, TOP[2]],
      [86, 65, TOP[1]], [91, 61, TOP[3]], [92, 60, TOP[4]]
    ]) setP(tmp, mx, my, c, 1);

    // Subtle forged surface hammer dents / corner edge nicks
    for (const [dx, dy] of [[42, 99], [43, 99], [43, 100], [118, 94], [119, 95]]) {
      setP(tmp, dx, dy, END[0], 0);
      setP(tmp, dx, dy + 1, FRONT[5], 0);
    }

    // Crisp forged bevel highlights & edge seams
    line(tTB[0], tTB[1], tTL[0], tTL[1], () => TOP[6]);
    line(tTL[0], tTL[1], tTM[0], tTM[1], () => TOP[5]);
    line(tTB[0], tTB[1], tTR[0], tTR[1], () => TOP[4]);
    line(tTM[0], tTM[1], tTR[0], tTR[1], () => TOP[3]);
    line(tTM[0], tTM[1], bBM[0], bBM[1], () => FRONT[5]);
    line(bBL[0], bBL[1], bBM[0], bBM[1], () => END[0]);
    line(bBM[0], bBM[1], bBR[0], bBR[1], () => END[0]);
    setP(tmp, tTL[0], tTL[1], W, 0);
    setP(tmp, tTM[0], tTM[1], W, 0);

    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) baseLayer[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          baseLayer[i] = dark ? K : K_L;
        }
      }
    }
    tmp.fill(0);
  }
  buildBase();

  function drawSpark(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, W, 0);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.5 ? ICE : W;
      setP(buf, x - k, y, c, 0); setP(buf, x + k, y, c, 0);
      setP(buf, x, y - k, c, 0); setP(buf, x, y + k, c, 0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const sweep = (f / 36) * 215 - 24;
    buf.set(baseLayer);

    // Smooth bright specular steel sheen gliding diagonally across all 3 planes
    for (let y = 36; y <= 136; y++) {
      const row = y * N;
      const yTerm = y * 0.48;
      for (let x = 18; x <= 146; x++) {
        const i = row + x;
        const m = faceMask[i];
        if (!m) continue;
        const d = Math.abs((x + yTerm) - sweep);
        if (d < 13) {
          if (m === 1) buf[i] = d < 5.5 ? W : TOP[5];
          else if (m === 2) buf[i] = d < 5.0 ? W : (d < 9.5 ? FRONT[6] : FRONT[5]);
          else buf[i] = d < 4.0 ? FRONT[6] : END[4];
        }
      }
    }

    const p1 = (f + 2) % 36;
    if (p1 < 10) drawSpark(38, 72, [0, 1, 2, 4, 5, 4, 3, 2, 1, 0][p1]);
    const p2 = (f + 18) % 36;
    if (p2 < 10) drawSpark(131, 56, [0, 1, 2, 4, 4, 3, 2, 1, 1, 0][p2]);
    const p3 = (f + 28) % 36;
    if (p3 < 8) drawSpark(70, 96, [0, 1, 2, 3, 2, 1, 0, 0][p3]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_iron_ingot_bar_hi;
},
function(){
const mat_copper_ingot_bar_hi = (() => {
  // 銅のインゴット 164pxハイビット・12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const faceMask = new Uint8Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#2b1214");
  const K_L = rgb("#642a1f");
  const TOP = ["#b35026", "#cf6b35", "#e68a4b", "#f7ac6b", "#ffd099", "#ffebd0", "#fffcf2"].map(rgb);
  const FRONT = ["#692418", "#8e341e", "#b54927", "#d96734", "#f28e50", "#ffbd80", "#ffe8c4"].map(rgb);
  const END = ["#3b1315", "#571e1a", "#782b1f", "#9e3f27", "#c76038"].map(rgb);
  const VERDIGRIS = ["#2f6158", "#4d917d", "#80c4a6"].map(rgb);
  const W = rgb("#fffef5");
  const GL = rgb("#ffe89c");

  function setP(arr, x, y, c, m) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) {
      arr[y * N + x] = c;
      if (m) faceMask[y * N + x] = m;
    }
  }
  function polyFill(pts, fn, m) {
    let lo = N, hi = 0;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.02;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          setP(tmp, x, y, fn(x, y), m);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      setP(tmp, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), fn(i / n), 0);
    }
  }

  // Opposite-tilted broad copper ingot sloping down-right
  const bBL = [19, 82], bBM = [104, 136], bBR = [145, 106];
  const tTL = [38, 53], tTM = [97, 94], tTR = [126, 70], tTB = [68, 38];

  function buildBase() {
    tmp.fill(0);
    // Broad luminous warm left-front copper slope
    polyFill([tTL, tTM, bBM, bBL], (x, y) => {
      const u = (x - 19) / 85;
      const v = (y - 53) / 83;
      const ripple = Math.sin((x * 0.14 - y * 0.22) + noise(x * 0.1, y * 0.1) * 1.6) * 0.05;
      const brush = (noise(x * 0.2, y * 0.4) - 0.5) * 0.12;
      let l = 0.78 - v * 0.46 - u * 0.14 + ripple + brush;
      if (v < 0.07) l += 0.18;
      if (hash2(x * 3, y * 5) < 0.04) l -= 0.12;
      return sample(FRONT, l, bayer(x, y) * 0.26);
    }, 2);

    // Rich plum-copper shadowed right end face
    polyFill([tTM, tTR, bBR, bBM], (x, y) => {
      const v = (y - 70) / 66;
      const brush = (noise(x * 0.35, y * 0.18) - 0.5) * 0.12;
      return sample(END, 0.72 - v * 0.44 + brush, bayer(x, y) * 0.26);
    }, 3);

    // Top burnished copper plateau
    polyFill([tTB, tTR, tTM, tTL], (x, y) => {
      const u = (x - 38) / 88;
      const v = (y - 38) / 56;
      const brush = (noise((x + y * 0.5) * 0.08, (y - x * 0.3) * 0.35) - 0.5) * 0.12;
      return sample(TOP, 0.80 - u * 0.28 - v * 0.14 + brush, bayer(x, y) * 0.22);
    }, 1);

    // Twin raised embossed smelter ridges across top face
    for (const shift of [0, 17]) {
      const ax = 58 + shift, ay = 58 + Math.round(shift * 0.56);
      line(ax, ay, ax + 24, ay - 14, () => END[1]);
      line(ax, ay + 1, ax + 24, ay - 13, () => END[0]);
      line(ax, ay + 2, ax + 24, ay - 12, () => TOP[5]);
      line(ax, ay + 3, ax + 24, ay - 11, () => TOP[4]);
    }

    // Authentic subtle verdigris patina flecks nestled along lower corners
    for (const [px, py, c] of [
      [27, 84, VERDIGRIS[0]], [28, 85, VERDIGRIS[1]], [29, 86, VERDIGRIS[0]],
      [28, 86, VERDIGRIS[2]], [30, 87, VERDIGRIS[0]], [31, 86, VERDIGRIS[1]],
      [133, 107, VERDIGRIS[0]], [132, 108, VERDIGRIS[1]], [131, 109, VERDIGRIS[0]],
      [134, 108, VERDIGRIS[0]]
    ]) setP(tmp, px, py, c, 0);

    // Warm crisp specular bevel ridges
    line(tTB[0], tTB[1], tTL[0], tTL[1], () => W);
    line(tTL[0], tTL[1], tTM[0], tTM[1], () => TOP[6]);
    line(tTB[0], tTB[1], tTR[0], tTR[1], () => TOP[4]);
    line(tTM[0], tTM[1], tTR[0], tTR[1], () => TOP[3]);
    line(tTM[0], tTM[1], bBM[0], bBM[1], () => FRONT[5]);
    line(bBL[0], bBL[1], bBM[0], bBM[1], () => END[0]);
    line(bBM[0], bBM[1], bBR[0], bBR[1], () => END[0]);
    setP(tmp, tTL[0], tTL[1], W, 0);
    setP(tmp, tTM[0], tTM[1], W, 0);

    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) baseLayer[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          baseLayer[i] = dark ? K : K_L;
        }
      }
    }
    tmp.fill(0);
  }
  buildBase();

  function drawSpark(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, W, 0);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.5 ? GL : W;
      setP(buf, x - k, y, c, 0); setP(buf, x + k, y, c, 0);
      setP(buf, x, y - k, c, 0); setP(buf, x, y + k, c, 0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const sweep = 165 - (f / 36) * 210;
    buf.set(baseLayer);

    // Warm copper gleaming reflection ribbon gliding right-to-left
    for (let y = 36; y <= 136; y++) {
      const row = y * N;
      const yTerm = -y * 0.45;
      for (let x = 18; x <= 146; x++) {
        const i = row + x;
        const m = faceMask[i];
        if (!m) continue;
        const d = Math.abs((x + yTerm) - sweep);
        if (d < 14) {
          if (m === 1) buf[i] = d < 6.0 ? W : TOP[5];
          else if (m === 2) buf[i] = d < 5.0 ? W : (d < 10 ? FRONT[6] : FRONT[5]);
          else buf[i] = d < 4.5 ? FRONT[5] : END[4];
        }
      }
    }

    const g1 = (f + 6) % 36;
    if (g1 < 10) drawSpark(97, 94, [0, 1, 2, 4, 5, 4, 3, 2, 1, 0][g1]);
    const g2 = (f + 22) % 36;
    if (g2 < 10) drawSpark(68, 38, [0, 1, 2, 4, 3, 2, 1, 1, 0, 0][g2]);
    const g3 = (f + 32) % 36;
    if (g3 < 8) drawSpark(38, 53, [0, 1, 2, 3, 2, 1, 0, 0][g3]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_copper_ingot_bar_hi;
},
function(){
const mat_cotton_boll_hi = (() => {
  // ふわふわ綿花 164pxハイビット・12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#2c2030");
  const K_L = rgb("#5d4b63");
  const STEM = ["#301b14", "#4f2d1e", "#74462c", "#9c6640", "#c48d5e"].map(rgb);
  const POD = ["#2e1812", "#4e2b1d", "#75442b", "#9e633e", "#c98b5a", "#e6b685"].map(rgb);
  const FLUFF = ["#8a96b8", "#a8b4d1", "#c5d0e6", "#dde4f3", "#f0f4fc", "#f9fbff", "#ffffff"].map(rgb);
  const CREASE = rgb("#646c8c");
  const W = rgb("#ffffff");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) {
      arr[y * N + x] = c;
      if (arr === tmp) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function flush(target, edgeL, edgeD) {
    if (bx1 < bx0) return;
    const xA = Math.max(3, bx0 - 1), xB = Math.min(N - 4, bx1 + 1);
    const yA = Math.max(3, by0 - 1), yB = Math.min(N - 4, by1 + 1);
    for (let y = yA; y <= yB; y++) {
      const row = y * N;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function puffLobe(cx, cy, r, seed) {
    const R = Math.ceil(r * 1.16);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const ang = Math.atan2(dy, dx);
        // Fluffy irregular scalloped cotton cloud contour + fibrous bumps
        const sc = 1 + 0.065 * Math.sin(ang * 6 + seed * 2.1) + 0.04 * Math.sin(ang * 11 + seed);
        const d = Math.hypot(dx, dy) / (r * sc);
        if (d > 1) continue;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
        const fiber = (noise(dx * 0.28 + seed * 4, dy * 0.28 - seed * 2) - 0.5) * 0.14;
        let l = 0.42 - nx * 0.30 - ny * 0.36 + nz * 0.46 + fiber;
        if (d > 0.85 && ny > 0.1) l -= 0.16;
        if (d > 0.80 && ny < -0.2) l += 0.14;
        setP(tmp, Math.round(cx + dx), Math.round(cy + dy), sample(FLUFF, l, bayer(Math.round(cx + dx), Math.round(cy + dy)) * 0.28));
      }
    }
  }

  function drawBract(bx, by, angle, len, wid, darkBack) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const R = Math.ceil(len + wid + 4);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const p = dx * ca + dy * sa;
        const q = -dx * sa + dy * ca;
        if (p < -1 || p > len) continue;
        const u = clamp(p / len, 0, 1);
        const curl = Math.sin(u * Math.PI) * 6.0 * (angle < -1.57 ? -1 : 1);
        const hw = wid * Math.pow(1 - u, 0.72) * Math.sin(Math.pow(u, 0.42) * Math.PI * 0.86);
        if (Math.abs(q - curl) > hw + 0.6) continue;
        const v = (q - curl) / (hw + 0.6);
        const bark = (noise(dx * 0.3, dy * 0.3) - 0.5) * 0.14;
        let l = darkBack ? 0.26 - v * 0.18 + u * 0.12 : 0.56 - v * 0.28 + u * 0.14 + bark;
        if (Math.abs(v) < 0.15 && u > 0.15) l -= 0.24; // raised central woody calyx keel
        if (Math.abs(v) > 0.78 && !darkBack) l += 0.14; // dry pale edge
        setP(tmp, Math.round(bx + dx), Math.round(by + dy), sample(POD, l, bayer(Math.round(bx + dx), Math.round(by + dy)) * 0.26));
      }
    }
    flush(buf, K_L, K);
  }

  // Pre-bake base woody stem + back calyx + plush cotton crown + front calyx into layers!
  const stemLayer = new Uint32Array(N * N);
  const fluffLayer = new Uint32Array(N * N);
  const frontPodLayer = new Uint32Array(N * N);

  function buildLayers() {
    // Sturdy curved woody twig stem
    buf.fill(0);
    for (let y = 108; y <= 146; y++) {
      const k = (y - 108) / 38;
      const sx = 82 + Math.sin(k * 1.45) * 10;
      const w = 6.2 - k * 1.1;
      for (let ox = -Math.ceil(w); ox <= Math.ceil(w); ox++) {
        const l = 0.58 - (ox / w) * 0.36 + (noise(sx + ox, y * 0.3) - 0.5) * 0.14;
        setP(tmp, Math.round(sx + ox), y, sample(STEM, l, bayer(Math.round(sx + ox), y) * 0.2));
      }
    }
    flush(buf, K_L, K);
    drawBract(82, 112, -2.55, 56, 15.0, true);
    drawBract(82, 112, -0.58, 56, 15.0, true);
    stemLayer.set(buf);

    // Billowy cotton crown with soft internal lobe folds
    buf.fill(0);
    puffLobe(48, 72, 29, 1);
    puffLobe(116, 72, 29, 2);
    puffLobe(82, 46, 30, 3);
    puffLobe(66, 56, 25, 4);
    puffLobe(98, 56, 25, 5);
    puffLobe(82, 82, 31, 6);
    flush(buf, K_L, K);

    // Soft cool-lavender internal separation contours between plump cotton lobes
    puffLobe(52, 74, 21.5, 1.4);
    flush(buf, CREASE, CREASE);
    puffLobe(112, 74, 21.5, 2.4);
    flush(buf, CREASE, CREASE);
    puffLobe(82, 57, 25.5, 3.4);
    flush(buf, CREASE, CREASE);

    // Fine sunlit fluffy wisps along crown rims
    for (const [wx, wy] of [
      [73, 21], [75, 20], [77, 20], [79, 19], [81, 19], [83, 20], [85, 20],
      [35, 56], [36, 54], [38, 53], [122, 50], [124, 51], [126, 53],
      [62, 40], [64, 39], [66, 39]
    ]) {
      for (let d = 0; d < 3; d++) setP(buf, wx + d, wy, W);
    }
    fluffLayer.set(buf);

    // Front cracked woody calyx sepals cradling the fluffy boll
    buf.fill(0);
    drawBract(82, 117, -2.16, 48, 13.8, false);
    drawBract(82, 117, -0.98, 48, 13.8, false);
    drawBract(82, 119, -1.57, 32, 12.0, false);
    frontPodLayer.set(buf);
    buf.fill(0);
  }
  buildLayers();

  function blit(src, ox, oy) {
    const dx = Math.round(ox), dy = Math.round(oy);
    for (let y = 12; y <= 148; y++) {
      const sy = y - dy;
      if (sy < 4 || sy >= N - 4) continue;
      const dR = y * N, sR = sy * N;
      for (let x = 14; x <= 150; x++) {
        const sx = x - dx;
        if (sx < 4 || sx >= N - 4) continue;
        const c = src[sR + sx];
        if (c) buf[dR + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const sway = Math.sin(t) * 2.8;
    const bob = Math.sin(t * 2) * 1.4;

    buf.set(stemLayer);
    blit(fluffLayer, sway, bob);
    blit(frontPodLayer, sway * 0.25, 0);

    // Soft floating stray cotton fuzz wisps drifting delicately away
    for (let i = 0; i < 3; i++) {
      const p = (f + i * 16) % 48;
      if (p < 30) {
        const u = p / 30;
        const wx = Math.round((i === 0 ? 32 : i === 1 ? 132 : 98) + Math.sin(u * Math.PI * 2 + i) * 7);
        const wy = Math.round((i === 2 ? 32 : 46) - u * 22);
        const c = u < 0.7 ? W : FLUFF[3];
        setP(buf, wx, wy, c);
        setP(buf, wx + 1, wy, FLUFF[4]);
        if (u > 0.2 && u < 0.75) {
          setP(buf, wx, wy + 1, FLUFF[5]);
          setP(buf, wx - 1, wy, FLUFF[4]);
        }
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_cotton_boll_hi;
},
function(){
const mat_leather_roll_hi = (() => {
  // 革のロール 164pxハイビット・12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const sheenMask = new Uint8Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#241317");
  const K_L = rgb("#52281e");
  const HIDE = ["#3d1c14", "#5c2b1c", "#824026", "#a85a31", "#cc7943", "#e89e64", "#fac68d", "#ffe4bc"].map(rgb);
  const SUEDE = ["#4a2719", "#754227", "#a6683c", "#d0925c", "#ebba82", "#fae0ae"].map(rgb);
  const STITCH = rgb("#fbe09c");
  const STRAP = ["#2e1a15", "#4a2e23", "#704834", "#9c6b4b", "#c4946c"].map(rgb);
  const BRASS = ["#5e3610", "#995e1a", "#cf912b", "#f0c654", "#fff4ab"].map(rgb);
  const W = rgb("#ffffff");

  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function flush(target, edgeL, edgeD) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    tmp.fill(0);
  }

  const x0 = 49, y0 = 58, x1 = 115, y1 = 102;
  const rx = 28.5, ry = 35.5;
  const mx = Math.round(x0 + (x1 - x0) * 0.34);
  const my = Math.round(y0 + (y1 - y0) * 0.34);
  const bx = mx + 26, by = my + 6;

  function buildBase() {
    baseLayer.fill(0);
    tmp.fill(0);
    // Cylindrical glossy saddle-leather hide roll
    const steps = 68;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const R = Math.ceil(ry + 1);
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -30; dx <= 30; dx++) {
          const d2 = (dx / rx) ** 2 + (dy / ry) ** 2;
          if (d2 > 1 || (s > 0 && s < steps && d2 < 0.85)) continue;
          const nx = dx / rx, ny = dy / ry;
          const nz = Math.sqrt(Math.max(0, 1 - d2));
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          const peb = (noise(px * 0.55, py * 0.55) - 0.5) * 0.14;
          const grain = (hash2(px * 3, py * 5) - 0.5) * 0.06;
          let l = 0.42 - ny * 0.46 - nx * 0.22 + nz * 0.32 + peb + grain;
          setP(tmp, px, py, sample(HIDE, l, bayer(px, py) * 0.26));
          if (ny < -0.35 && ny > -0.78 && u > 0.06 && u < 0.94 && px >= 4 && py >= 4 && px < N - 4 && py < N - 4) {
            sheenMask[py * N + px] = s + 1;
          }
        }
      }
    }

    // Curled overlapping hide flap seam + dashed cream-gold saddle stitching
    for (let s = 4; s < steps - 12; s++) {
      const u = s / steps;
      const fx = Math.round(x0 + (x1 - x0) * u - 8.5);
      const fy = Math.round(y0 + (y1 - y0) * u + 21);
      setP(tmp, fx, fy + 2, HIDE[0]);
      setP(tmp, fx, fy + 1, HIDE[1]);
      setP(tmp, fx, fy, HIDE[3]);
      if ((s % 7) < 4) {
        setP(tmp, fx, fy - 4, STITCH);
        setP(tmp, fx, fy - 3, HIDE[5]);
      } else {
        setP(tmp, fx, fy - 4, HIDE[0]);
      }
    }

    // Rich Archimedean spiral coil cross-section on lower-right cut end
    for (let dy = -38; dy <= 38; dy++) {
      for (let dx = -30; dx <= 30; dx++) {
        const u = dx / rx, v = dy / ry;
        const r = Math.hypot(u, v);
        if (r > 1.03) continue;
        const px = x1 + dx, py = y1 + dy;
        if (r > 0.93) {
          setP(tmp, px, py, HIDE[u + v < 0 ? 2 : 0]);
          continue;
        }
        if (r < 0.12) {
          setP(tmp, px, py, K);
          continue;
        }
        const a = Math.atan2(v, u);
        const raw = (r * 3.8 + a / (Math.PI * 2)) % 1;
        const sp = raw < 0 ? raw + 1 : raw;
        const tex = (noise(px * 0.4, py * 0.4) - 0.5) * 0.14;
        if (sp < 0.20) setP(tmp, px, py, HIDE[0]);
        else if (sp < 0.36) setP(tmp, px, py, sample(HIDE, 0.38 - v * 0.16 + tex, 0));
        else if (sp < 0.80) setP(tmp, px, py, sample(SUEDE, 0.62 - v * 0.22 - u * 0.10 + tex, bayer(px, py) * 0.24));
        else setP(tmp, px, py, SUEDE[5]);
        if (px >= 4 && py >= 4 && px < N - 4 && py < N - 4) sheenMask[py * N + px] = 0;
      }
    }
    flush(baseLayer, K_L, K);

  // Wrapped dark bridle-leather cinch strap hugging the exact cylinder cross-section cleanly
    tmp.fill(0);
    // Cylinder direction faces toward (+dx=+66, +dy=+44); wrap arc faces toward lower-left -> top-right front side
    for (let i = 0; i <= 140; i++) {
      const th = -1.62 + (i / 140) * 3.82; // hugs outer curve seamlessly from top-left edge over front to bottom-right edge
      const px0 = mx + Math.cos(th) * (rx + 0.5);
      const py0 = my + Math.sin(th) * (ry + 0.5);
      const uT = Math.cos(th), vT = Math.sin(th);
      // Slight cast shadow edge hugging left side of strap
      for (let w = -5; w <= 5; w++) {
        const sx = Math.round(px0 + w * 0.85);
        const sy = Math.round(py0 - w * 0.52);
        const l = 0.72 - (w + 5) / 10 * 0.58 - uT * 0.14 - vT * 0.12;
        setP(tmp, sx, sy, sample(STRAP, l, 0));
      }
      if ((i % 12) < 5 && i > 10 && i < 128) {
        setP(tmp, Math.round(px0), Math.round(py0), STITCH);
      }
    }

    // Gleaming sculpted brass buckle clasp seated right on the front strap curve
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const edge = Math.abs(dx) >= 6 || Math.abs(dy) >= 7;
        if (edge) {
          const l = 0.74 - dx * 0.045 - dy * 0.045;
          setP(tmp, bx + dx, by + dy, sample(BRASS, l, 0));
        } else if (Math.abs(dy) <= 1 && dx >= -5 && dx <= 4) {
          setP(tmp, bx + dx, by + dy, BRASS[dy < 0 ? 4 : 2]);
        }
      }
    }
    setP(tmp, bx - 6, by - 7, W);
    setP(tmp, bx - 5, by - 7, BRASS[4]);
    flush(baseLayer, K_L, K);
  }
  buildBase();

  function drawStrapTail(sway) {
    tmp.fill(0);
    for (let k = 0; k <= 34; k++) {
      const u = k / 34;
      const tx = bx - 2 - k * 0.25 + sway * u * 3.8 + Math.sin(u * 2.2) * 1.5;
      const ty = by + 9 + k * 1.55;
      const w = 3.2 - (u > 0.84 ? (u - 0.84) * 16 : 0);
      for (let ox = -Math.ceil(w); ox <= Math.ceil(w); ox++) {
        const l = 0.68 - (ox + w) / (2 * w + 0.2) * 0.50;
        setP(tmp, Math.round(tx + ox), Math.round(ty), sample(STRAP, l, 0));
      }
      if (k === 10 || k === 18 || k === 26) setP(tmp, Math.round(tx), Math.round(ty), K);
    }
    const yLo = Math.max(4, by + 7), yHi = Math.min(N - 4, by + 68);
    const xLo = Math.max(4, bx - 26), xHi = Math.min(N - 4, bx + 20);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) buf[i] = K;
      }
    }
    for (let y = yLo; y <= yHi; y++) tmp.fill(0, y * N + xLo, y * N + xHi + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const sway = Math.sin(t) * 1.4;
    const gleamS = (f / 48) * 100 - 16;

    buf.set(baseLayer);

    // Subtle sweeping glossy sheen sliding along the tanned leather roll
    for (let y = 26; y <= 104; y++) {
      const row = y * N;
      for (let x = 22; x <= 136; x++) {
        const sm = sheenMask[row + x];
        if (!sm) continue;
        const d = Math.abs((sm - 1) - gleamS);
        if (d < 8.5) {
          buf[row + x] = d < 3.5 ? HIDE[7] : HIDE[6];
        }
      }
    }

    drawStrapTail(sway);

    // Crisp buckle sparkle glint
    const sp = (f + 10) % 48;
    if (sp < 10) {
      const r = [0, 1, 2, 4, 3, 2, 1, 1, 0, 0][sp];
      const sx = bx - 5, sy = by - 5;
      setP(buf, sx, sy, W);
      for (let k = 1; k <= r; k++) {
        const c = k > r * 0.5 ? BRASS[4] : W;
        setP(buf, sx - k, sy, c); setP(buf, sx + k, sy, c);
        setP(buf, sx, sy - k, c); setP(buf, sx, sy + k, c);
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_leather_roll_hi;
},
function(){
const mat_glass_bottle_empty_hi = (() => {
  // 空のガラス瓶 164pxハイビット・12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#1f2840");
  const K_L = rgb("#46698c");
  const CORK = ["#4f2a15", "#754120", "#9e5e2e", "#c48044", "#e3a464", "#f5c88c"].map(rgb);
  const CORK_IN = ["#6b6069", "#8c7d78", "#a89789"].map(rgb);
  const GLASS = ["#355b82", "#517ea6", "#74a3c7", "#9ec9e3", "#c8e6f5", "#e6f5fc", "#f5fcff", "#ffffff"].map(rgb);
  const W = rgb("#ffffff");
  const CY = rgb("#ccf2ff");

  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function flush(target, edgeL, edgeD) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    tmp.fill(0);
  }

  function buildCorkAndNeck() {
    baseLayer.fill(0);
    tmp.fill(0);
    // Tapered natural porous cork stopper
    for (let y = 18; y <= 50; y++) {
      const t = (y - 18) / 32;
      const hw = 18.2 - t * 3.8;
      for (let x = Math.ceil(82 - hw); x <= Math.floor(82 + hw); x++) {
        const u = (x - 82) / hw;
        const pore = hash2(x * 7, y * 13) < 0.08 ? -0.32 : (noise(x * 0.35, y * 0.35) - 0.5) * 0.16;
        let l = 0.62 - u * 0.34 - t * 0.12 + pore;
        if (y < 23) l += 0.16;
        setP(tmp, x, y, sample(CORK, l, bayer(x, y) * 0.24));
      }
    }
    // Rounded cork crown ellipse
    for (let y = 14; y <= 23; y++) {
      for (let x = 64; x <= 100; x++) {
        const u = (x - 82) / 17.5, v = (y - 18.5) / 4.2;
        if (u * u + v * v <= 1) {
          const l = 0.72 - u * 0.24 - v * 0.18 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.12;
          setP(tmp, x, y, sample(CORK, l, 0));
        }
      }
    }
    flush(baseLayer, rgb("#5c331b"), K);

    // Flared glass lip collar + cylinder neck (lower cork faintly visible inside glass)
    tmp.fill(0);
    for (let y = 38; y <= 72; y++) {
      const hw = y < 46 ? 21.8 : 16.0;
      for (let x = Math.ceil(82 - hw); x <= Math.floor(82 + hw); x++) {
        const u = (x - 82) / hw;
        const au = Math.abs(u);
        if (au > 0.80) {
          setP(tmp, x, y, sample(GLASS, u < 0 ? 0.32 : 0.08, 0));
        } else if (y >= 46 && y <= 53) {
          // Cork bottom faintly visible through thick pale aqua neck glass
          const l = 0.64 - u * 0.36;
          setP(tmp, x, y, sample(CORK_IN, l, bayer(x, y) * 0.2));
        } else if (y <= 45) {
          const gl = 0.78 - u * 0.28 - (y === 45 ? 0.32 : 0) + (y === 40 ? 0.22 : 0);
          setP(tmp, x, y, sample(GLASS, gl, 0));
        } else {
          const gl = 0.74 - u * 0.24 - au * 0.16;
          setP(tmp, x, y, sample(GLASS, gl, bayer(x, y) * 0.2));
        }
      }
    }
    // Crisp rolled neck rim highlight
    for (let x = 62; x <= 102; x++) {
      const u = (x - 82) / 20;
      setP(tmp, x, 39, u < 0.1 ? W : GLASS[5]);
      setP(tmp, x, 40, u < 0.3 ? GLASS[6] : GLASS[4]);
      setP(tmp, x, 45, u < -0.2 ? GLASS[2] : GLASS[0]);
    }
    // Vertical neck reflection ribbon
    for (let y = 47; y <= 70; y++) {
      setP(tmp, 72, y, W);
      setP(tmp, 73, y, GLASS[6]);
    }
    flush(baseLayer, K_L, K);
  }
  buildCorkAndNeck();

  function drawSpark(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.5 ? CY : W;
      setP(buf, x - k, y, c); setP(buf, x + k, y, c);
      setP(buf, x, y - k, c); setP(buf, x, y + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const sweep = Math.sin(t) * 0.18;

    buf.set(baseLayer);
    tmp.fill(0);

    // Crystal-clear bulbous empty glass belly with hollow bottom meniscus & moving specular arcs
    const cy = 106, rx = 47.5, ry = 41.5;
    for (let y = 63; y <= 148; y++) {
      for (let x = 33; x <= 131; x++) {
        const u = (x - 82) / rx;
        const v = (y - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 > 1) continue;
        const r = Math.sqrt(r2);
        const ang = Math.atan2(v, u);
        let col;

        if (r > 0.90) {
          col = sample(GLASS, u + v < -0.15 ? 0.30 : 0.08, 0);
        } else if (r > 0.80) {
          col = sample(GLASS, u < 0.05 && v < 0.25 ? 0.48 : 0.22, bayer(x, y) * 0.18);
        } else {
          const hollowL = 0.72 - v * 0.18 - u * 0.08 - r * 0.06;
          col = sample(GLASS, hollowL, bayer(x, y) * 0.22);
          // Inner curved base refraction rim implying hollow empty glass
          const floor = Math.abs(v - (0.58 - u * u * 0.22));
          if (floor < 0.075 && Math.abs(u) < 0.68) col = sample(GLASS, 0.25 + floor * 2.2, 0);
          if (Math.abs(v - (0.50 - u * u * 0.19)) < 0.035 && Math.abs(u) < 0.56) col = GLASS[6];
        }

        // Bold sweeping upper-left curved reflection ribbon
        const dA1 = Math.abs(ang - (-2.38 + sweep));
        if (r > 0.57 && r < 0.76 && dA1 < 0.48) col = W;
        else if (r > 0.52 && r < 0.81 && dA1 < 0.55 && r < 0.89) col = GLASS[6];

        // Pinpoint secondary glint below main highlight arc
        if (Math.hypot(x - 50, y - 116) < 3.4) col = W;

        // Soft curved bounce rim reflection on lower-right curve
        const dA2 = Math.abs(ang - (0.72 + sweep * 0.55));
        if (r > 0.64 && r < 0.75 && dA2 < 0.36) col = GLASS[6];
        else if (r > 0.60 && r < 0.79 && dA2 < 0.42 && r < 0.88) col = GLASS[5];

        setP(tmp, x, y, col);
      }
    }
    // Smooth shoulder reflection joining neck to belly
    for (let k = 0; k < 7; k++) {
      setP(tmp, 71 - Math.floor(k * 0.4), 63 + k, W);
      setP(tmp, 72 - Math.floor(k * 0.4), 63 + k, GLASS[6]);
    }
    flush(buf, K_L, K);

    const s1 = (f + 4) % 48;
    if (s1 < 12) drawSpark(49, 77, [0, 1, 2, 4, 5, 4, 3, 2, 1, 1, 0, 0][s1]);
    const s2 = (f + 26) % 48;
    if (s2 < 12) drawSpark(114, 126, [0, 1, 2, 4, 4, 3, 2, 2, 1, 0, 0, 0][s2]);
    const s3 = (f + 16) % 48;
    if (s3 < 10) drawSpark(102, 42, [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][s3]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_glass_bottle_empty_hi;
}
]);
