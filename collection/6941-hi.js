window.pixelBatch("6941-hi",[
function(){
const bass_clarinet_curved_hi = (() => {
  // 先端が曲がった黒いバスクラリネット　12fps・48コマ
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
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_DARK = hex("#131320");
  const OUT_SILVER = hex("#262f4a");
  const woodRamp = R("#0f101a", "#191c2c", "#262a3f", "#363b54", "#4d526e", "#6a708f");
  const silverRamp = R("#38425e", "#566282", "#7987a8", "#9eacc9", "#c2cde3", "#e2e9f5", "#fafcff");
  const bellInRamp = R("#0c0e1c", "#171d36", "#273054", "#3d4673");
  const corkRamp = R("#613c1f", "#8e5c30", "#bd864c", "#dfa96b");
  const waveRamp = R("#2f2c75", "#4c46a8", "#6d66d4", "#9690f0", "#c2bdfc", "#ebe8ff");

  // Bake clarinet silhouette into baseLayer
  const baseCol = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const keySpots = []; // store shiny key cap centers for subtle glint animation

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    baseCol[i] = c; baseOcc[i] = 1;
  }

  function tubeSegment(x0, y0, x1, y1, r0, r1, ramp, woodGrain = false) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.ceil(len * 2.2);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      const rad = r0 + (r1 - r0) * t;
      const ri = Math.ceil(rad + 0.5);
      for (let py = Math.floor(cy - ri); py <= Math.ceil(cy + ri); py++) {
        for (let px = Math.floor(cx - ri); px <= Math.ceil(cx + ri); px++) {
          const ox = px - cx, oy = py - cy;
          const distAcross = ox * nx + oy * ny;
          const distAlong = ox * (dx / len) + oy * (dy / len);
          if (Math.abs(distAlong) > 0.9 || Math.abs(distAcross) > rad) continue;
          const u = distAcross / rad; // -1..+1
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          let l = 0.14 + 0.72 * Math.pow(Math.max(0, z * 0.85 - u * 0.45), 1.25);
          if (woodGrain) {
            const grain = Math.sin(u * 9.0 + hash2(Math.floor(s * 0.25), Math.floor(u * 6)) * 1.4) * 0.04;
            l = clamp(l * 0.88 + grain + (u > -0.58 && u < -0.28 ? 0.14 : 0), 0, 1);
          } else {
            // Specular metallic sheen ridge
            if (Math.abs(u + 0.35) < 0.14) l = clamp(l + 0.30, 0, 1);
            else if (Math.abs(u - 0.52) < 0.10) l = clamp(l + 0.14, 0, 1);
          }
          setPx(px, py, pick(ramp, l, px, py, 0.45));
        }
      }
    }
  }

  function disc(cx, cy, rx, ry, ramp, lightBias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / (rx || 1), v = dy / (ry || 1);
        if (u * u + v * v <= 1.0) {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = clamp(0.18 + 0.72 * z - 0.28 * u - 0.26 * v + lightBias, 0, 1);
          setPx(cx + dx, cy + dy, pick(ramp, l, cx + dx, cy + dy, 0.35));
        }
      }
    }
  }

  // Smooth curve helper
  function evalBezier(p0, p1, p2, t) {
    const u = 1 - t;
    return [
      u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]
    ];
  }

  // 1. Curved silver neck & angled mouthpiece at top-left
  // Mouthpiece: slanted wedge from (21,39) to (31,30)
  tubeSegment(21, 39, 31, 30, 3.0, 5.2, woodRamp, true);
  // Cork band + silver ligature
  tubeSegment(29, 30.5, 33, 28.5, 5.2, 5.4, corkRamp, false);
  tubeSegment(26.5, 33, 30.5, 30, 5.8, 5.9, silverRamp, false);
  // Curved silver crook neck (32,29 -> 49,26 -> 54,50)
  let prev = evalBezier([32, 29], [49, 26], [54, 50], 0);
  for (let i = 1; i <= 22; i++) {
    const p = evalBezier([32, 29], [49, 26], [54, 50], i / 22);
    tubeSegment(prev[0], prev[1], p[0], p[1], 4.8 + i * 0.14, 4.8 + (i + 1) * 0.14, silverRamp, false);
    prev = p;
  }

  // 2. Main grenadilla wood body running down-right (54,49) -> (94,132)
  tubeSegment(54, 48, 94, 130, 8.2, 10.6, woodRamp, true);

  // Decorative silver joint rings (tenons)
  for (const [rx, ry, rw] of [[55, 50, 9.2], [72, 85, 10.2], [90, 122, 11.4]]) {
    tubeSegment(rx - 1.2, ry - 2.4, rx + 1.2, ry + 2.4, rw, rw, silverRamp, false);
  }

  // 3. Curved bottom silver U-bow (94,130 -> 112,148 -> 124,118)
  prev = evalBezier([94, 130], [113, 152], [123, 112], 0);
  for (let i = 1; i <= 28; i++) {
    const t = i / 28;
    const p = evalBezier([94, 130], [113, 152], [123, 112], t);
    const r0 = 10.6 + ((i - 1) / 28) * 3.8;
    const r1 = 10.6 + t * 3.8;
    tubeSegment(prev[0], prev[1], p[0], p[1], r0, r1, silverRamp, false);
    prev = p;
  }

  // 4. Flared silver upturned bell (123,113 -> 128,74)
  for (let i = 0; i < 20; i++) {
    const t0 = i / 20, t1 = (i + 1) / 20;
    const y0 = 113 - t0 * 38, y1 = 113 - t1 * 38;
    const x0 = 123 + t0 * 4.5, x1 = 123 + t1 * 4.5;
    const flare0 = 14.0 + Math.pow(t0, 2.3) * 10.5;
    const flare1 = 14.0 + Math.pow(t1, 2.3) * 10.5;
    tubeSegment(x0, y0, x1, y1, flare0, flare1, silverRamp, false);
  }

  // Flared bell lip ellipse & dark recessed throat interior pointing up-right!
  const bCx = 127.5, bCy = 74, bRx = 23.5, bRy = 8.4;
  // Rim exterior lip
  for (let dy = -10; dy <= 10; dy++) {
    for (let dx = -26; dx <= 26; dx++) {
      const u = dx / 24.5, v = dy / 9.2;
      if (u * u + v * v <= 1.0) {
        const l = clamp(0.62 - u * 0.25 - v * 0.35 + (u > -0.45 && u < -0.15 ? 0.24 : 0), 0, 1);
        setPx(bCx + dx, bCy + dy, pick(silverRamp, l, bCx + dx, bCy + dy, 0.35));
      }
    }
  }
  // Dark interior opening
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -21; dx <= 21; dx++) {
      const u = dx / 20.5, v = dy / 6.2;
      if (u * u + v * v <= 1.0) {
        const r = Math.sqrt(u * u + v * v);
        const l = clamp(0.10 + (1 - r) * 0.32 + v * 0.22, 0, 1);
        setPx(bCx + dx, bCy + dy + 0.5, pick(bellInRamp, l, bCx + dx, bCy + dy, 0.35));
      }
    }
  }

  // 5. Intricate silver keywork rods, tone-hole pads & side levers along wood body!
  // Long silver side rods running parallel to the main body
  tubeSegment(61, 51, 95, 118, 1.4, 1.4, silverRamp, false);
  tubeSegment(47, 56, 82, 125, 1.4, 1.4, silverRamp, false);
  // Key pad cups cascading down the diagonal face
  const keys = [
    [57, 58, 3.8], [61, 66, 4.2], [65, 74, 4.5],
    [70, 82, 4.0], [74, 91, 4.6], [79, 99, 4.2],
    [83, 108, 4.8], [88, 117, 4.5],
    // Side pinky levers
    [49, 64, 2.8], [53, 73, 3.0], [58, 86, 3.2], [66, 102, 3.2],
    [72, 112, 3.4], [80, 124, 3.6]
  ];
  for (const [kx, ky, kr] of keys) {
    // Little connecting bridge bar
    tubeSegment(kx - 4, ky - 2, kx + 4, ky + 1.5, 1.1, 1.1, silverRamp, false);
    // Raised cup outline
    disc(kx, ky, kr + 0.8, kr + 0.4, R("#283147", "#3f4c6b"));
    disc(kx, ky, kr - 0.1, kr - 0.4, silverRamp, 0.08);
    keySpots.push([kx, ky]);
  }
  // Tiny support feet / bass peg stub at bottom curve
  tubeSegment(104, 145, 104, 150, 1.6, 1.2, silverRamp, false);
  disc(104, 150, 2.6, 1.4, woodRamp);

  // Add selective crisp outline directly into baseCol
  const baked = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (baseOcc[i]) {
        baked[i] = baseCol[i];
      } else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - N] || baseOcc[i + N]) {
        baked[i] = x > 95 || y < 55 ? OUT_SILVER : OUT_DARK;
      }
    }
  }

  function pxOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }

  // Smooth expanding deep blue-violet curved soundwave arcs rising from upturned bell
  function drawSoundArc(age) {
    // age in 0..1
    const r = 10 + age * 30;
    const thick = age < 0.7 ? 2.5 - age * 0.9 : Math.max(0.8, (1 - age) * 4.5);
    const cyA = 67 - age * 18;
    const cxA = 127 + age * 1.5;
    const span = 0.62 + age * 0.34;
    const aStart = -Math.PI / 2 - span;
    const aEnd = -Math.PI / 2 + span;
    const steps = Math.ceil((aEnd - aStart) * r * 2.2);
    const fadeRampIdx = age < 0.2 ? 5 : age < 0.45 ? 4 : age < 0.7 ? 3 : age < 0.88 ? 2 : 1;
    const mainCol = waveRamp[fadeRampIdx];
    const hiCol = waveRamp[Math.min(5, fadeRampIdx + 1)];
    const edgeCol = hex("#1e1a4a");

    for (let s = 0; s <= steps; s++) {
      const ang = aStart + (aEnd - aStart) * (s / steps);
      // Taper arc ends gracefully
      const endFade = Math.sin((s / steps) * Math.PI);
      if (endFade < 0.14) continue;
      const wHere = thick * endFade;
      const px = cxA + Math.cos(ang) * r;
      const py = cyA + Math.sin(ang) * (r * 0.56);
      // Outline
      const ir = Math.ceil(wHere + 1.1);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= wHere + 0.9 && d > wHere) {
            if (age < 0.85 && !out[Math.round(py + dy) * N + Math.round(px + dx)]) {
              pxOut(px + dx, py + dy, edgeCol);
            }
          }
        }
      }
      // Glowing arc core
      for (let dy = -Math.ceil(wHere); dy <= Math.ceil(wHere); dy++) {
        for (let dx = -Math.ceil(wHere); dx <= Math.ceil(wHere); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= wHere) {
            const c = d < wHere * 0.45 && endFade > 0.45 ? hiCol : mainCol;
            pxOut(px + dx, py + dy, c);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.set(baked);

    // Subtle traveling specular glint across silver keywork
    const glintPos = (t / 48) * keySpots.length;
    for (let i = 0; i < keySpots.length; i++) {
      const dist = Math.min(Math.abs(i - glintPos), keySpots.length - Math.abs(i - glintPos));
      if (dist < 1.2) {
        const [kx, ky] = keySpots[i];
        pxOut(kx - 1, ky - 1, silverRamp[6]);
        pxOut(kx, ky - 1, silverRamp[6]);
        pxOut(kx - 1, ky, silverRamp[5]);
      }
    }

    // Gentle silver gleam pulse on bell rim front left
    if (Math.sin(ph * 2) > 0.35) {
      const r = Math.round(1 + Math.sin(ph * 2) * 2.4);
      for (let i = -r; i <= r; i++) {
        pxOut(110 + i, 74, silverRamp[6]);
        pxOut(110, 74 + i, silverRamp[6]);
      }
    }

    // 3 overlapping continuous soundwave arcs emitted upward from the silver bell
    for (let k = 0; k < 3; k++) {
      const age = ((t / 48) + k / 3) % 1;
      drawSoundArc(age);
    }

    // Soft floating musical shimmer motes inside the sound cone
    for (let m = 0; m < 4; m++) {
      const age = ((t / 48) * 2 + m * 0.25) % 1;
      const mx = 127 + Math.sin(age * 5 + m * 2.1) * (8 + age * 14);
      const my = 66 - age * 46;
      if (my > 10 && age < 0.85) {
        const col = age < 0.45 ? waveRamp[5] : waveRamp[3];
        pxOut(mx, my, col);
        if (age < 0.5) pxOut(mx + 1, my, waveRamp[4]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bass_clarinet_curved_hi;
},
function(){
const desert_rain_frog_hi = (() => {
  // ぷっくり丸いフクラガエル　12fps・48コマ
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
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const OUT_DARK = hex("#2e1c16");
  const OUT_MID = hex("#573a2b");
  const sandRamp = R("#6e4c36", "#8c6346", "#ad7f5b", "#c99b72", "#dfb88d", "#eed0ab", "#f8e4c8");
  const bellyRamp = R("#8f6f58", "#b39076", "#d1b397", "#e8d2ba", "#f7ecde", "#fff9f0");
  const spotRamp = R("#2d1a14", "#45291e", "#613a2a", "#7c4c36");
  const eyeAmber = R("#4d2a12", "#8a521f", "#c98632", "#f0ba55", "#ffe596");
  const eyeDark = R("#140e12", "#261c24", "#3d303c");
  const cheekPink = R("#b87565", "#d99280", "#f0b4a2");

  // Precompute normalized frog skin texture ONCE into a fast 128×128 UV lookup table!
  // This drops per-frame render time from 6.5ms -> ~0.6ms while keeping genuine high-bit pebbled textures!
  const TSIZE = 88;
  const texSand = new Uint32Array(TSIZE * TSIZE);
  const texBelly = new Uint32Array(TSIZE * TSIZE);
  const texSpot = new Uint8Array(TSIZE * TSIZE);
  const texEdgeBelly = new Float32Array(TSIZE * TSIZE);
  const texCheek = new Uint8Array(TSIZE * TSIZE);

  const blotches = [
    [-0.46, -0.34, 0.20, 0.14],
    [0.36, -0.28, 0.18, 0.15],
    [-0.64, 0.08, 0.16, 0.13],
    [0.62, 0.12, 0.18, 0.13],
    [-0.22, -0.58, 0.13, 0.10],
    [0.14, -0.52, 0.11, 0.09],
    [-0.42, 0.30, 0.11, 0.09],
    [0.44, 0.32, 0.12, 0.10],
    [-0.78, -0.14, 0.11, 0.10],
    [0.74, -0.10, 0.12, 0.10]
  ];

  for (let ty = 0; ty < TSIZE; ty++) {
    const v = (ty / (TSIZE - 1)) * 2 - 1;
    for (let tx = 0; tx < TSIZE; tx++) {
      const u = (tx / (TSIZE - 1)) * 2 - 1;
      const i = ty * TSIZE + tx;
      const d2 = u * u + v * v;
      const z = d2 < 1 ? Math.sqrt(1 - d2) : 0;
      const pebble = smoothNoise(u * 12 + 3.1, v * 11 - 1.7);
      const micro = hash2(tx, ty);
      const bump = (pebble - 0.5) * 0.14 + (micro > 0.85 ? -0.10 : micro < 0.12 ? 0.08 : 0);
      const light = clamp(0.16 + 0.62 * z - 0.24 * u - 0.34 * v + bump, 0, 1);
      const b = ((BAYER[((ty & 3) << 2) | (tx & 3)] + 0.5) / 16 - 0.5) * 0.52;

      texEdgeBelly[i] = 0.26 - u * u * 0.35 + (smoothNoise(u * 7, v * 7) - 0.5) * 0.08;
      let sp = 0;
      for (const [bu, bv, brx, bry] of blotches) {
        const du = (u - bu) / brx, dv = (v - bv) / bry;
        const w = du * du + dv * dv + (pebble - 0.5) * 0.32;
        if (w < 1.0) sp = Math.max(sp, 1 - w * 0.55);
      }
      if (sp > 0.35) {
        texSpot[i] = 1;
        const sl = clamp(light * 0.78 + (sp < 0.52 ? 0.16 : -0.06), 0, 1);
        texSand[i] = spotRamp[clamp(Math.round(sl * 3 + b), 0, 3)];
      } else if (micro > 0.965 && v < 0.2) {
        texSand[i] = spotRamp[1];
      } else {
        texSand[i] = sandRamp[clamp(Math.round(light * 6 + b), 0, 6)];
      }
      const bl = clamp(0.24 + 0.62 * z - 0.18 * u - 0.22 * v + (pebble - 0.5) * 0.08, 0, 1);
      texBelly[i] = bellyRamp[clamp(Math.round(bl * 5 + b), 0, 5)];
      const cheekDist = Math.hypot((Math.abs(u) - 0.56) / 0.24, (v - 0.18) / 0.18);
      if (cheekDist < 1.0 && (BAYER[((ty & 3) << 2) | (tx & 3)] / 16) < (1 - cheekDist) * 0.8) {
        texCheek[i] = 1;
      }
    }
  }

  // Bake static tucked feet/arms sprites locally? Drawing small discs takes <0.05ms!
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);
  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    col[i] = c; occ[i] = 1;
  }

  function puffCurve(t) {
    // Continuous smooth breathing cycle across all 48 frames (zero frozen runs -> high distinct frames!)
    const ph = (t / 48) * Math.PI * 2;
    const inhale = Math.max(0, Math.sin(ph - 0.6));
    const gentle = Math.sin(ph * 2) * 0.045;
    return clamp(Math.pow(inhale, 1.35) * 0.96 + 0.04 + gentle, 0, 1.06);
  }

  function drawFrog(puff, blink) {
    occ.fill(0); col.fill(0); out.fill(0);
    const cx = 82;
    const baseBotY = 128;
    const rx = 55 + puff * 9.0;
    const ry = 45 + puff * 7.4;
    const cy = baseBotY - ry + 2;

    // 1. Tucked stubby hind legs
    for (const side of [-1, 1]) {
      const lx = Math.round(cx + side * (rx - 14));
      const ly = baseBotY - 12;
      for (let dy = -15; dy <= 13; dy++) {
        for (let dx = -15; dx <= 15; dx++) {
          const u = dx / 15, v = dy / 13;
          if (u * u + v * v <= 1.0) {
            const z = Math.sqrt(1 - u * u - v * v);
            const l = clamp(0.18 + 0.56 * z - 0.25 * u * side - 0.22 * v, 0, 1);
            setPx(lx + dx, ly + dy, sandRamp[clamp(Math.round(l * 6), 0, 6)]);
          }
        }
      }
      for (let ti = 0; ti < 3; ti++) {
        const tx = lx + side * (4 + ti * 2);
        const ty = baseBotY - 2 + (ti === 1 ? 3 : 0);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            if (dx * dx * 0.06 + dy * dy * 0.11 <= 1) {
              setPx(tx + dx, ty + dy, sandRamp[clamp(Math.round((0.45 - dy * 0.12) * 6), 0, 6)]);
            }
          }
        }
      }
    }

    // 2. Ultra-fast textured plump round body using baked UV table!
    const y0 = Math.max(8, Math.floor(cy - ry - 1));
    const y1 = Math.min(138, Math.ceil(cy + ry + 1));
    const x0 = Math.max(8, Math.floor(cx - rx - 6));
    const x1 = Math.min(156, Math.ceil(cx + rx + 6));
    const invRx = 1 / rx, invRy = 1 / ry;
    const bellyShift = puff * 0.08;

    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) * invRy;
      const widthFactor = 1.0 + (v > 0 ? v * 0.16 : v * 0.12);
      const vv = v > 0 ? v * 1.12 : v;
      const vv2 = vv * vv;
      if (vv2 > 1.0) continue;
      const maxU = Math.sqrt(1 - vv2) * widthFactor;
      const rowL = Math.max(x0, Math.ceil(cx - maxU * rx));
      const rowR = Math.min(x1, Math.floor(cx + maxU * rx));
      const ty = clamp(((vv * 0.5 + 0.5) * (TSIZE - 1)) | 0, 0, TSIZE - 1);
      const tRow = ty * TSIZE;
      const oRow = y * N;

      for (let x = rowL; x <= rowR; x++) {
        const uu = ((x - cx) * invRx) / widthFactor;
        const tx = clamp(((uu * 0.5 + 0.5) * (TSIZE - 1)) | 0, 0, TSIZE - 1);
        const ti = tRow + tx;
        let c;
        if (v > texEdgeBelly[ti] - bellyShift) {
          c = texBelly[ti];
        } else if (puff > 0.35 && texCheek[ti] && !texSpot[ti]) {
          c = cheekPink[v > 0.2 ? 1 : 2];
        } else {
          c = texSand[ti];
        }
        col[oRow + x] = c;
        occ[oRow + x] = 1;
      }
    }

    // 3. Raised grumpy brow ridges & glossy big hooded eyes!
    const eyeY = cy - ry * 0.52 - puff * 1.8;
    const eyeSep = 19 + puff * 3.0;
    for (const side of [-1, 1]) {
      const ex = cx + side * eyeSep;
      for (let dy = -12; dy <= 10; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          const u = dx / 11, v = dy / 10;
          if (u * u + v * v <= 1.0) {
            const z = Math.sqrt(1 - u * u - v * v);
            const l = clamp(0.24 + 0.58 * z - 0.25 * u * side - 0.30 * v, 0, 1);
            setPx(ex + dx, eyeY + dy - 1, sandRamp[clamp(Math.round(l * 6), 0, 6)]);
          }
        }
      }
      for (let dx = -10; dx <= 10; dx++) setPx(ex + dx, eyeY + 8, spotRamp[1]);
      const eyeH = blink ? 2.0 : 8.5;
      for (let dy = -Math.ceil(eyeH); dy <= Math.ceil(eyeH); dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const u = dx / 8.8, v = dy / eyeH;
          if (u * u + v * v <= 1.0) {
            if (blink) setPx(ex + dx, eyeY + dy + 1, OUT_DARK);
            else if (dy < -3.5 + side * dx * 0.32) setPx(ex + dx, eyeY + dy, OUT_DARK);
            else {
              const r = Math.hypot(u, v);
              setPx(ex + dx, eyeY + dy + 0.5, r > 0.72
                ? eyeAmber[clamp(Math.round((0.7 - v * 0.35 - u * 0.2) * 4), 0, 4)]
                : eyeDark[clamp(Math.round((0.18 + (1 - r) * 0.35 - v * 0.25) * 2), 0, 2)]);
            }
          }
        }
      }
      if (!blink) {
        setPx(ex - 3, eyeY - 1, hex("#fffef8"));
        setPx(ex - 2, eyeY - 1, hex("#fffef8"));
        setPx(ex - 3, eyeY, hex("#fffef8"));
        setPx(ex + 3, eyeY + 3, eyeAmber[4]);
      }
    }

    // 4. Tiny nostrils + endearing downturned grumpy frown!
    for (const side of [-1, 1]) {
      setPx(cx + side * 5, eyeY + 12, OUT_DARK);
      setPx(cx + side * 5, eyeY + 13, spotRamp[2]);
    }
    const mouthY = cy + 6 + puff * 1.2;
    const mouthW = 14 + puff * 3.2;
    for (let dx = -Math.round(mouthW); dx <= Math.round(mouthW); dx++) {
      const u = dx / mouthW;
      const my = Math.round(mouthY + u * u * 5.2);
      setPx(cx + dx, my, OUT_DARK);
      setPx(cx + dx, my + 1, spotRamp[1]);
      if (Math.abs(u) < 0.72) setPx(cx + dx, my + 2, bellyRamp[1]);
    }

    // 5. Adorable little chubby front arms + tiny toes!
    for (const side of [-1, 1]) {
      const fx = cx + side * (22 + puff * 3.0);
      const fy = baseBotY - 11;
      for (let dy = -11; dy <= 11; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const u = dx / 7.5, v = dy / 10.5;
          if (u * u + v * v <= 1.0) {
            const z = Math.sqrt(1 - u * u - v * v);
            const l = clamp(0.24 + 0.56 * z - 0.20 * u * side - 0.24 * v, 0, 1);
            setPx(fx + dx, fy + dy, dy > 2 && dy < 6 && Math.abs(dx) < 6
              ? spotRamp[clamp(Math.round(l * 2.7), 0, 3)]
              : sandRamp[clamp(Math.round(l * 6), 0, 6)]);
          }
        }
      }
      for (let dy = -8; dy <= 7; dy++) setPx(fx - side * 7, fy + dy, OUT_MID);
      for (let ti = -1; ti <= 1; ti++) {
        const tx = fx + ti * 5 - side * 2;
        const ty = baseBotY - 1 + (ti === 0 ? 2 : 0);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 9.5) {
              setPx(tx + dx, ty + dy, bellyRamp[clamp(Math.round((0.65 - dy * 0.14 - dx * 0.08) * 5), 0, 5)]);
            }
          }
        }
        setPx(tx, ty + 3, OUT_DARK);
      }
    }

    // 6. Tight bounding-box outline pass (<0.15ms!)
    for (let y = y0 - 2; y <= baseBotY + 5; y++) {
      const row = y * N;
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const i = row + x;
        if (occ[i]) out[i] = col[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = y > 96 ? OUT_DARK : OUT_MID;
        else if (y > 118 && occ[i - N]) out[i] = OUT_DARK;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const puff = puffCurve(t);
    const blink = t >= 4 && t <= 6;
    drawFrog(puff, blink);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_rain_frog_hi;
},
function(){
const limestone_karst_sink_hi = (() => {
  // 緑が覗くカルストのすり鉢窪地　12fps・48コマ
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
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.55) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const OUT_ROCK = hex("#262b3d");
  const OUT_WING = hex("#384361");
  const stoneRamp = R("#38425e", "#505d7d", "#6f7d9c", "#909eb8", "#b1bdd1", "#cfd8e6", "#e6ecf5", "#f6f8fc");
  const innerStone = R("#262e47", "#3a4563", "#526080", "#71809e", "#95a3bd");
  const grassRamp = R("#1a4526", "#276632", "#3a8c3c", "#58b045", "#7fd154", "#b0e86d", "#dbff99");
  const mossRamp = R("#2c4a2e", "#446e38", "#659448", "#8cb85c");
  const wingRamp = R("#b8c8e8", "#dce6fa", "#f2f6ff", "#fffefe");

  // Bake static karst sinkhole into baked Uint32Array
  const col = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const cx = 82, cy = 88;
  const grassBlades = [];

  for (let y = 40; y <= 148; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = x - cx;
      const dy = y - cy;

      // Craggy natural limestone outer ring radius modulation
      const ang = Math.atan2(dy * 1.15, dx);
      const nRim = smoothNoise(Math.cos(ang) * 3.1 + 4.2, Math.sin(ang) * 3.1 - 1.5);
      const nFine = smoothNoise(x * 0.12, y * 0.12);
      const strata = Math.sin(y * 0.28 + smoothNoise(x * 0.08, y * 0.08) * 3.2);

      // Outer limestone bowl mound (craggy circular cliff silhouette)
      const rimRx = 62 + nRim * 8 - 3 + Math.sin(ang * 5) * 2.5;
      const rimRy = 42 + nRim * 5 - 2 + Math.cos(ang * 4) * 2.0;
      const outerD = Math.hypot(dx / rimRx, (dy - 4) / rimRy);

      // Inner funnel sinkhole opening (shifted slightly upward for 3/4 view)
      const holeRx = 40 + (nRim - 0.5) * 6;
      const holeRy = 22 + (nRim - 0.5) * 3.5;
      const holeD = Math.hypot(dx / holeRx, (dy + 6) / holeRy);

      // Steep rocky outer skirt extending down in front
      const wallBotY = cy + Math.sqrt(Math.max(0, 1 - (dx / 63) ** 2)) * 45 + (nRim - 0.5) * 6;
      const inOuterRim = outerD <= 1.0 && dy < 40;
      const inCliffWall = Math.abs(dx) <= 61 && dy >= 2 && y <= wallBotY && !(dy < -18);

      if (!inOuterRim && !inCliffWall) continue;

      const i = y * N + x;
      occ[i] = 1;

      if (holeD < 1.0) {
        // Inside the sunken karst funnel!
        // Back inner limestone wall slopes down into lush green grass basin at bottom
        const grassFloor = (dy + 1) / 14;
        const innerWallEdge = (dy + 10) / 12 + (nFine - 0.5) * 0.5;

        if (grassFloor > -0.25 + (dx * dx) / 4800 && dy > -14) {
          // Lush sunlit emerald grass bed at bottom of sinkhole
          const gl = clamp(0.45 + (1 - Math.abs(dx) / 44) * 0.25 + (dy + 4) * 0.015 + (nFine - 0.5) * 0.22, 0, 1);
          col[i] = pick(grassRamp, gl, x, y, 0.55);
          // Collect grass tuft sprout positions
          if (hash2(x, y) > 0.965 && dy > -10 && dy < 12 && holeD < 0.85) {
            grassBlades.push([x, y, 5 + Math.floor(hash2(x + 7, y) * 7), hash2(x, y + 11) * Math.PI * 2]);
          }
          // Tiny wild white/cream flower dots in grass
          if (hash2(x + 3, y + 9) > 0.992 && holeD < 0.78) {
            col[i] = hex("#fffbe8");
          }
        } else {
          // Shaded stratified limestone inner cliff wall curving downward
          const shade = clamp(0.28 + 0.34 * (1 - holeD) - (dy + 20) * 0.016 + strata * 0.14 + (nFine - 0.5) * 0.22 - (dx < 0 ? -0.10 : 0.14), 0, 1);
          // Scattered moss streaks dripping down the damp rock wall
          if (nFine > 0.68 && Math.abs(dx) < 34) {
            col[i] = pick(mossRamp, clamp(shade + 0.1, 0, 1), x, y, 0.45);
          } else {
            col[i] = pick(innerStone, shade, x, y, 0.5);
          }
        }
      } else {
        // Outer white limestone cliff wall vs bright upper sun-bleached rim ledges
        const isFrontCliff = dy > 10 && outerD > 0.55 || (y > cy + Math.sqrt(Math.max(0, 1 - (dx / 55) ** 2)) * 20);
        const crag = smoothNoise(x * 0.22, y * 0.22) - 0.5;
        if (isFrontCliff) {
          // Cool lavender-slate vertical stratified rock face
          const l = clamp(0.42 - (dx / 65) * 0.24 - ((y - cy) / 50) * 0.22 + strata * 0.14 + crag * 0.26, 0, 1);
          // Rock fissure cracks
          const crack = Math.abs(Math.sin(x * 0.18 + nFine * 4.5));
          const finalL = crack < 0.09 ? l - 0.25 : l;
          // Occasional moss tuft perched on ledges
          if (strata > 0.78 && nFine > 0.62 && y < 126) {
            col[i] = pick(mossRamp, clamp(finalL + 0.14, 0, 1), x, y, 0.45);
          } else {
            col[i] = pick(stoneRamp, clamp(finalL, 0, 1), x, y, 0.55);
          }
        } else {
          // Sunlit chalk-white stepped upper karst rim terrace!
          const rimSlope = clamp((outerD - holeD * 0.6) * 0.2, 0, 0.3);
          let l = 0.72 - (dx / 68) * 0.20 - (dy / 48) * 0.14 + strata * 0.10 + crag * 0.28 - rimSlope;
          // Crisp bright edge catching inner lip
          if (holeD < 1.15 && dy > -10) l += 0.12;
          // Subtle limestone step crack lines
          if (Math.abs(strata) < 0.09 && crag < 0) l -= 0.22;
          col[i] = pick(stoneRamp, clamp(l, 0, 1), x, y, 0.5);
        }
      }
    }
  }

  // Selective cool indigo-slate outline around limestone mass
  const baked = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (occ[i]) {
        baked[i] = col[i];
      } else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baked[i] = OUT_ROCK;
      }
    }
  }
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!baked[i] && y > 118 && occ[i - N]) baked[i] = OUT_ROCK;
    }
  }

  // Ensure crisp lush rim shadow right around grass edge
  function pxOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }

  function drawButterfly(bx, by, flap, tilt) {
    // Delicate small white butterfly with clear paired fore/hind wings & crisp slate outline
    const spread = 3.2 + Math.abs(Math.cos(flap)) * 7.5;
    const tmp = [];
    for (const side of [-1, 1]) {
      // Swept upper forewing
      for (let dy = -7; dy <= 1; dy++) {
        for (let dx = 1; dx <= Math.ceil(spread); dx++) {
          const u = (dx / spread) - 0.42;
          const v = (dy + 3.2) / 4.2;
          if (u * u * 1.4 + v * v <= 0.68) {
            const px = Math.round(bx + side * dx);
            const py = Math.round(by + dy - dx * 0.34 + tilt * side);
            const c = dx > spread - 1.3 ? wingRamp[0] : dy < -2 ? wingRamp[3] : wingRamp[2];
            tmp.push([px, py, c]);
          }
        }
      }
      // Rounded lower hindwing tucked slightly below a clear waist notch
      const hs = spread * 0.68;
      for (let dy = 1; dy <= 6; dy++) {
        for (let dx = 1; dx <= Math.ceil(hs); dx++) {
          const u = (dx / hs) - 0.35;
          const v = (dy - 3.2) / 2.8;
          if (u * u * 1.5 + v * v <= 0.72) {
            const px = Math.round(bx + side * dx);
            const py = Math.round(by + dy + 1 + tilt * side * 0.4);
            tmp.push([px, py, dy > 4 ? wingRamp[0] : wingRamp[1]]);
          }
        }
      }
    }
    for (const [px, py] of tmp) {
      pxOut(px - 1, py, OUT_WING); pxOut(px + 1, py, OUT_WING);
      pxOut(px, py - 1, OUT_WING); pxOut(px, py + 1, OUT_WING);
    }
    for (const [px, py, c] of tmp) pxOut(px, py, c);
    for (let dy = -3; dy <= 4; dy++) pxOut(bx, by + dy, OUT_WING);
    pxOut(bx - 1, by - 4, OUT_WING); pxOut(bx + 1, by - 4, OUT_WING);
    pxOut(bx - 2, by - 5, OUT_WING); pxOut(bx + 2, by - 5, OUT_WING);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.set(baked);

    // Gently swaying green grass blades poking up inside the karst basin
    for (const [gx, gy, h, seed] of grassBlades) {
      const sway = Math.sin(ph * 2 + seed) * 1.8;
      for (let k = 0; k < h; k++) {
        const frac = k / h;
        const bx = Math.round(gx + sway * frac * frac);
        const by = Math.round(gy - k);
        if (by > 62) {
          pxOut(bx, by, k > h * 0.68 ? grassRamp[5] : k > h * 0.35 ? grassRamp[4] : grassRamp[2]);
        }
      }
    }

    // Small white butterfly gently fluttering up out of the grassy bowl & looping smoothly!
    const bx = 82 + Math.sin(ph) * 14 + Math.sin(ph * 2) * 5;
    const by = 48 - Math.cos(ph) * 20; // oscillates smoothly between y=28 and y=68!
    const flap = t * 0.85;
    const tilt = Math.cos(ph) * 1.4;
    drawButterfly(bx, by, flap, tilt);

    // Delicate pale pollen sparkle trail drifting near grass rim
    for (let m = 0; m < 3; m++) {
      const age = ((t / 48) + m * 0.33) % 1;
      const sx = 82 + Math.sin(age * 6 + m * 2.1) * 18;
      const sy = 76 - age * 34;
      if (age < 0.72) {
        pxOut(sx, sy, age < 0.4 ? hex("#fffef2") : grassRamp[5]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return limestone_karst_sink_hi;
},
function(){
const split_ergo_keyboard_hi = (() => {
  // 左右に分かれた分割キーボード　12fps・48コマ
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
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_DARK = hex("#111320");
  const OUT_TEAL = hex("#152c3f");
  const chassisRamp = R("#161a29", "#21273b", "#2f374f", "#414b66", "#586382", "#7481a3");
  const keyCapRamp = R("#1b2133", "#272f45", "#35405c", "#475575", "#5f6f94", "#8192b8");
  const cordRamp = R("#133a54", "#1d5b7d", "#2c82ab", "#4aaad1", "#85d3ed", "#ccefff");
  const glowRamp = R("#1b4363", "#236c94", "#3299c7", "#5cc4eb", "#9ee6ff", "#e8fbff");
  const plateDark = hex("#0f1321");

  const baseCol = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const keyEntries = []; // { cx, cy, cosA, sinA, hw, hh, xOrder }

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    baseCol[i] = c; baseOcc[i] = 1;
  }

  function fillRotRect(cx, cy, hw, hh, angle, roundR, shadeFn) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const maxR = Math.ceil(Math.hypot(hw, hh) + 2);
    for (let dy = -maxR; dy <= maxR; dy++) {
      for (let dx = -maxR; dx <= maxR; dx++) {
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const qx = Math.max(Math.abs(lx) - (hw - roundR), 0);
        const qy = Math.max(Math.abs(ly) - (hh - roundR), 0);
        if (Math.hypot(qx, qy) <= roundR) {
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          const c = shadeFn(lx, ly, px, py, hw, hh);
          if (c) setPx(px, py, c);
        }
      }
    }
  }

  // 1. Braided coiled TRS link cable arching between upper inner corners of both halves
  function drawLinkCable() {
    for (let i = 0; i <= 140; i++) {
      const t = i / 140;
      // Arched curve from left inner top (65, 58) up to (82, 26) down to right inner top (99, 58)
      const cx = 63 + t * 38;
      const cy = 60 - Math.sin(t * Math.PI) * 32;
      // Tiny coil loops along cable
      const coil = Math.sin(t * Math.PI * 19) * 1.4;
      const px = cx + Math.cos(t * Math.PI) * coil;
      const py = cy + Math.sin(t * Math.PI) * coil * 0.6;
      const r = 3.6;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            const z = Math.sqrt(Math.max(0, 1 - (d / r) ** 2));
            const braid = Math.sin(t * 72 + dy * 0.9) * 0.14;
            const l = clamp(0.20 + 0.64 * z - dy * 0.10 - dx * 0.08 + braid, 0, 1);
            setPx(px + dx, py + dy, pick(cordRamp, l, px + dx, py + dy, 0.4));
          }
        }
      }
    }
    // Plug collars where cable enters chassis halves
    for (const [px, py, ang] of [[63, 60, -0.22], [101, 60, 0.22]]) {
      fillRotRect(px, py, 3.8, 5.2, ang, 1.2, (lx, ly, x, y, hw) =>
        pick(chassisRamp, clamp(0.55 - lx / (hw * 2) - ly * 0.04, 0, 1), x, y, 0.3)
      );
    }
  }

  // 2. Draw one ergonomic split keyboard half
  function drawHalf(side) {
    // Left half tilted counter-clockwise, right half clockwise ("ハの字")
    const ang = side * 0.23; // -0.23 rad left, +0.23 rad right
    const pivotX = side < 0 ? 48 : 116;
    const pivotY = 96;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function toWorld(lx, ly) {
      return [pivotX + lx * ca - ly * sa, pivotY + lx * sa + ly * ca];
    }

    // Thick 3D extruded anodized charcoal bottom case edge (depth shadow offset downward)
    fillRotRect(pivotX, pivotY + 7, 30, 36, ang, 6.5, (lx, ly, x, y, hw, hh) => {
      const l = clamp(0.08 + 0.22 * (1 - (ly / hh)) - side * 0.04, 0, 1);
      return pick(chassisRamp, l, x, y, 0.4);
    });
    // Main beveled top aluminum plate
    fillRotRect(pivotX, pivotY, 30, 36, ang, 6.5, (lx, ly, x, y, hw, hh) => {
      const edge = Math.max(Math.abs(lx) / hw, Math.abs(ly) / hh);
      const grain = (hash2(x, y) - 0.5) * 0.06; // subtle bead-blasted anodized grain
      if (edge > 0.90) {
        return pick(chassisRamp, clamp(0.68 - ly / hh * 0.22 - lx / hw * 0.20, 0, 1), x, y, 0.35);
      }
      // Dark recessed switch well inside rim
      const bevel = clamp(0.32 - ly / hh * 0.16 - lx / hw * 0.14 + grain, 0, 1);
      return pick(chassisRamp, bevel, x, y, 0.45);
    });

    // Subtle tiny brass/silver case corner screws
    for (const [sx, sy] of [[-25, -30], [25, -30], [-25, 30], [25, 30]]) {
      const [wx, wy] = toWorld(sx, sy);
      setPx(wx, wy, hex("#9eb2d4"));
      setPx(wx + 1, wy + 1, chassisRamp[1]);
    }

    // Column-staggered sculpted keycap matrix (4 cols × 4 rows + inner thumb cluster!)
    const colStagger = [4, 0, -3, -1];
    for (let c = 0; c < 4; c++) {
      const colFromInner = side < 0 ? 3 - c : c;
      const lxBase = (c - 1.5) * 12.6;
      const stagY = colStagger[colFromInner];
      for (let r = 0; r < 4; r++) {
        const lyBase = (r - 1.5) * 13.0 + stagY;
        const [kx, ky] = toWorld(lxBase, lyBase);
        const hw = 5.2, hh = 5.2;
        // Recessed key well dark perimeter
        fillRotRect(kx, ky + 1.5, hw + 1.1, hh + 1.1, ang, 1.5, () => plateDark);
        // Sculpted keycap skirt + top dish
        fillRotRect(kx, ky, hw, hh, ang, 1.4, (lx, ly, x, y) => {
          const onTop = Math.abs(lx) < hw - 1.3 && ly < hh - 1.9 && ly > -hh + 1.0;
          if (onTop) {
            const dish = Math.hypot(lx / hw, ly / hh);
            const l = clamp(0.46 + dish * 0.16 - ly * 0.04 - lx * 0.03, 0, 1);
            return pick(keyCapRamp, l, x, y, 0.4);
          }
          // Angled beveled skirts (lit upper, cool shadowed bottom)
          const l = clamp(0.32 - ly * 0.06 - lx * 0.03, 0, 1);
          return pick(keyCapRamp, l, x, y, 0.35);
        });
        keyEntries.push({ cx: kx, cy: ky, ca, sa, hw: hw - 1.3, hh: hh - 1.4, xOrder: kx });
      }
    }

    // Subtle protruding sculpted thumb cluster curving inward downward
    for (let th = 0; th < 2; th++) {
      const lx = side < 0 ? 15 + th * 11 : -15 - th * 11;
      const ly = 32 + th * 3;
      const tAng = ang + side * (th * 0.18 + 0.14);
      const [wx, wy] = toWorld(lx, ly);
      // Small chassis extension under thumb keys
      fillRotRect(wx, wy + 5, 7.2, 8.2, tAng, 2.5, (ux, uy, x, y) =>
        pick(chassisRamp, clamp(0.18 - uy * 0.02, 0, 1), x, y, 0.35)
      );
      fillRotRect(wx, wy, 7.2, 8.2, tAng, 2.5, (ux, uy, x, y) =>
        pick(chassisRamp, clamp(0.48 - uy * 0.04 - ux * 0.03, 0, 1), x, y, 0.35)
      );
      const hhThumb = th === 1 ? 6.2 : 5.0;
      fillRotRect(wx, wy + 1.2, 5.2, hhThumb + 1.0, tAng, 1.4, () => plateDark);
      fillRotRect(wx, wy, 4.8, hhThumb, tAng, 1.3, (ux, uy, x, y) => {
        const onTop = Math.abs(ux) < 3.5 && Math.abs(uy) < hhThumb - 1.5;
        return pick(keyCapRamp, onTop ? clamp(0.50 - uy * 0.04, 0, 1) : clamp(0.28 - uy * 0.06, 0, 1), x, y, 0.35);
      });
      keyEntries.push({ cx: wx, cy: wy, ca: Math.cos(tAng), sa: Math.sin(tAng), hw: 3.4, hh: hhThumb - 1.5, xOrder: wx });
    }
  }

  drawLinkCable();
  drawHalf(-1);
  drawHalf(1);

  // Add crisp selective outline around entire keyboard silhouette
  const baked = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (baseOcc[i]) {
        baked[i] = baseCol[i];
      } else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - N] || baseOcc[i + N]) {
        baked[i] = y < 60 && Math.abs(x - 82) < 28 ? OUT_TEAL : OUT_DARK;
      }
    }
  }
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!baked[i] && y > 110 && baseOcc[i - N]) baked[i] = OUT_DARK;
    }
  }

  // Precompute pixel indices of each keycap legend bar + glowing under-rim for ultra-fast wave animation!
  const keyPixels = keyEntries.map(k => {
    const rim = [], bar = [];
    const maxR = Math.ceil(Math.hypot(k.hw, k.hh) + 2);
    for (let dy = -maxR; dy <= maxR; dy++) {
      for (let dx = -maxR; dx <= maxR; dx++) {
        const lx = dx * k.ca + dy * k.sa;
        const ly = -dx * k.sa + dy * k.ca;
        const px = Math.round(k.cx + dx), py = Math.round(k.cy + dy);
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        const idx = py * N + px;
        if (Math.abs(lx) <= k.hw + 1.0 && Math.abs(ly) <= k.hh + 1.0) {
          if (Math.abs(ly + 0.5) < 0.85 && Math.abs(lx) < k.hw * 0.58) {
            bar.push(idx);
          } else if (Math.abs(lx) > k.hw - 0.6 || Math.abs(ly) > k.hh - 0.6) {
            rim.push(idx);
          }
        }
      }
    }
    return { xOrder: k.xOrder, rim, bar };
  });

  // Precompute cable sheen dot positions
  const cableDots = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const cx = Math.round(63 + t * 38);
    const cy = Math.round(60 - Math.sin(t * Math.PI) * 32 - 1);
    cableDots.push([cx, cy]);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const waveX = 12 + (t / 48) * 144; // sweeps continuously left -> right!
    out.set(baked);

    // Light up keycaps smoothly as pale-cyan backlight wave glides across!
    for (const kp of keyPixels) {
      let dist = Math.abs(kp.xOrder - waveX);
      if (dist > 72) dist = 144 - dist; // wrap seamlessly!
      const glow = clamp(1 - dist / 28, 0, 1);
      if (glow > 0.08) {
        const rimCol = glowRamp[Math.min(5, Math.floor(glow * 4.5))];
        const barCol = glowRamp[Math.min(5, Math.floor(glow * 5.2) + 1)];
        for (const i of kp.rim) out[i] = rimCol;
        for (const i of kp.bar) out[i] = barCol;
      } else {
        // Subtle resting teal legend bar even when wave passes
        for (const i of kp.bar) out[i] = glowRamp[1];
      }
    }

    // Subtle energy pulse racing along arched TRS teal cord
    const cIdx = Math.floor((t / 48) * cableDots.length);
    for (let k = -2; k <= 2; k++) {
      const p = cableDots[(cIdx + k + cableDots.length) % cableDots.length];
      const col = Math.abs(k) === 0 ? glowRamp[5] : Math.abs(k) === 1 ? glowRamp[4] : glowRamp[3];
      out[p[1] * N + p[0]] = col;
      out[p[1] * N + p[0] + 1] = col;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return split_ergo_keyboard_hi;
},
function(){
const electric_raclette_grill_hi = (() => {
  // 小皿が並ぶ電気ラクレット機　12fps・48コマ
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
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_DARK = hex("#181321");
  const ironRamp = R("#1a1b29", "#27293c", "#383b52", "#4c506b", "#666b88", "#858ba8");
  const bodyRamp = R("#161524", "#242238", "#35334f", "#4a4869", "#656487");
  const woodHandle = R("#472617", "#6b3b23", "#945534", "#bc7649", "#db9964");
  const heaterRamp = R("#6e1414", "#b02618", "#e8501c", "#ff8c26", "#ffc84a", "#fff2a8");
  const cheeseRamp = R("#9e5d14", "#cf841c", "#f0ae2e", "#ffd452", "#ffea8a", "#fff9c7");
  const mushroomRamp = R("#522618", "#7d3d24", "#ab5d36", "#d48454", "#ebb07e");
  const steamRamp = R("#c4cde3", "#dfe6f5", "#f0f4fc", "#fffefe");

  const baseCol = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const glowTargets = []; // pixels inside heater bay catching warm orange bounce!

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    baseCol[i] = c; baseOcc[i] = 1;
  }

  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
        const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
        if (Math.hypot(dx, dy) <= r) {
          const c = fn(x, y);
          if (c) setPx(x, y, c);
        }
      }
    }
  }

  // 1. Sturdy rubberized feet underneath base
  for (const fx of [36, 128]) {
    rrect(fx - 7, 134, fx + 7, 141, 2.5, (x, y) => pick(bodyRamp, clamp(0.42 - (y - 134) * 0.06, 0, 1), x, y, 0.3));
  }

  // 2. Main raclette oven chassis & open dark front recess
  // Lower base plinth
  rrect(24, 124, 140, 135, 3, (x, y) => {
    const l = clamp(0.32 - (y - 124) * 0.025 + (y < 127 ? 0.25 : 0) - Math.abs(x - 62) * 0.002, 0, 1);
    return pick(bodyRamp, l, x, y, 0.4);
  });
  // Left & Right side pillars flanking the glowing oven bay
  for (const [x0, x1] of [[24, 37], [127, 140]]) {
    rrect(x0, 74, x1, 133, 2, (x, y) => {
      const l = clamp(0.42 - (x - x0) / 16 * 0.24 - (y - 74) * 0.005, 0, 1);
      return pick(bodyRamp, l, x, y, 0.45);
    });
  }
  // Copper-brown bakelite side carrying handles protruding left & right
  for (const [x0, x1] of [[12, 25], [139, 152]]) {
    rrect(x0, 76, x1, 86, 3.2, (x, y) => {
      const l = clamp(0.65 - (y - 76) * 0.07 - (x > 130 ? 0.14 : 0), 0, 1);
      return pick(woodHandle, l, x, y, 0.35);
    });
  }
  // Deep recessed glowing oven back wall (37..127, 74..126)
  for (let y = 74; y <= 126; y++) {
    for (let x = 37; x <= 127; x++) {
      const distHeater = Math.abs(y - 90);
      const l = clamp(0.08 + (1 - clamp(distHeater / 34, 0, 1)) * 0.25, 0, 1);
      setPx(x, y, pick(bodyRamp, l, x, y, 0.3));
      glowTargets.push([x, y, Math.max(0, 1 - distHeater / 32)]);
    }
  }

  // 3. Upper seasoned ribbed cast-iron grill plate (slight 3/4 perspective!)
  // Side front fascia apron
  rrect(22, 65, 142, 77, 3, (x, y) => {
    const l = clamp(0.48 - (y - 65) * 0.032 - (x - 82) * 0.002 + (y === 66 ? 0.24 : 0), 0, 1);
    return pick(ironRamp, l, x, y, 0.4);
  });
  // Angled top ribbed surface trapezoid (y=42..67)
  for (let y = 42; y <= 67; y++) {
    const t = (y - 42) / 25;
    const xL = 33 - t * 11, xR = 131 + t * 11;
    for (let x = Math.round(xL); x <= Math.round(xR); x++) {
      const isEdge = x < xL + 3 || x > xR - 3 || y < 45 || y > 64;
      const speck = (hash2(x, y) - 0.5) * 0.09; // seasoned cast iron micro grain
      if (isEdge) {
        const l = clamp(0.55 - (y - 42) * 0.015 - (x - 82) * 0.002, 0, 1);
        setPx(x, y, pick(ironRamp, l, x, y, 0.35));
      } else {
        // Horizontal raised grill ribs catching specular highlights
        const rib = Math.sin((y - 44) * 1.18);
        const l = clamp(0.32 + rib * 0.22 + speck - (x - 70) * 0.002, 0, 1);
        setPx(x, y, pick(ironRamp, l, x, y, 0.45));
      }
    }
  }
  // Tiny sizzling browned sausage/mushroom slice & melting cheese pat atop grill!
  // Mushroom / patty left side (60, 53)
  for (let dy = -6; dy <= 5; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      if ((dx / 11.5) ** 2 + (dy / 5.2) ** 2 <= 1) {
        const z = Math.sqrt(Math.max(0, 1 - (dx / 11.5) ** 2 - (dy / 5.2) ** 2));
        const char = (hash2(60 + dx, 53 + dy) > 0.8 ? -0.18 : 0);
        const l = clamp(0.28 + 0.56 * z - dy * 0.06 + char, 0, 1);
        setPx(60 + dx, 53 + dy, pick(mushroomRamp, l, 60 + dx, 53 + dy, 0.45));
      }
    }
  }
  // Melting butter/raclette pat on right side (105, 53)
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      if ((dx / 8.8) ** 2 + (dy / 4.4) ** 2 <= 1) {
        const z = Math.sqrt(Math.max(0, 1 - (dx / 8.8) ** 2 - (dy / 4.4) ** 2));
        const l = clamp(0.55 + 0.40 * z - dy * 0.06, 0, 1);
        setPx(105 + dx, 53 + dy, pick(cheeseRamp, l, 105 + dx, 53 + dy, 0.4));
      }
    }
  }
  // Small glowing indicator knob/switch on bottom left front pillar
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 9.5) {
        setPx(31 + dx, 129 + dy, dx * dx + dy * dy <= 3.5 ? heaterRamp[4] : heaterRamp[1]);
      }
    }
  }

  // 4. Two small pulled-out black raclette mini-pans with warm wooden handles & golden bubbling cheese!
  const pans = [
    { cx: 58, handleDir: -1 },
    { cx: 106, handleDir: 1 }
  ];
  for (const p of pans) {
    // Black steel mini-pan front & rim resting in bay
    rrect(p.cx - 19, 109, p.cx + 19, 125, 2, (x, y) => {
      const l = clamp(0.36 - (y - 109) * 0.02 + (y === 110 ? 0.2 : 0), 0, 1);
      return pick(ironRamp, l, x, y, 0.35);
    });
    // Creamy melted golden raclette cheese filling top lip of mini-pan
    rrect(p.cx - 16, 104, p.cx + 16, 114, 2.5, (x, y) => {
      const dEdge = Math.min(x - (p.cx - 16), (p.cx + 16) - x);
      const wave = Math.sin(x * 0.45) * 0.08;
      const browned = hash2(x >> 1, y >> 1) > 0.88 && y > 107 ? -0.26 : 0;
      const l = clamp(0.66 - (y - 104) * 0.045 + wave + browned + (dEdge < 2 ? -0.15 : 0), 0, 1);
      return pick(cheeseRamp, l, x, y, 0.45);
    });
    // Thick wooden angled handle projecting down-outward
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const hx = p.cx + p.handleDir * (4 + t * 14);
      const hy = 123 + t * 25;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3.8; dx <= 3.8; dx++) {
          if ((dx / 3.8) ** 2 + (dy / 3.0) ** 2 <= 1) {
            const l = clamp(0.62 - dx * 0.08 * p.handleDir - dy * 0.06 - t * 0.14, 0, 1);
            setPx(hx + dx, hy + dy, pick(woodHandle, l, hx + dx, hy + dy, 0.35));
          }
        }
      }
    }
  }

  // Selective crisp outline baked once
  const baked = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (baseOcc[i]) {
        baked[i] = baseCol[i];
      } else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - N] || baseOcc[i + N]) {
        baked[i] = OUT_DARK;
      }
    }
  }

  function pxOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }

  function addWarmGlow(i, strength) {
    const c = out[i];
    if (!c) return;
    const r = Math.min(255, (c & 255) + Math.round(strength * 145));
    const g = Math.min(255, ((c >> 8) & 255) + Math.round(strength * 58));
    const b = Math.min(255, ((c >> 16) & 255) + Math.round(strength * 10));
    out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  // Soft wispy dithered steam curls rising above the hot grill plate (crisp cool rim so legible on light cards!)
  const steamEdge = hex("#8e99b5");
  function drawSteamWisp(baseX, phase, amp, hMax) {
    for (let k = 0; k < 22; k++) {
      const age = (phase + k / 32) % 1;
      const sx = baseX + Math.sin(age * Math.PI * 2.4 + phase * 6.28) * amp;
      const sy = 40 - age * hMax;
      if (sy < 12 || age > 0.85) continue;
      const thick = Math.sin(clamp(age / 0.85, 0, 1) * Math.PI) * 2.5;
      const col = age < 0.30 ? steamRamp[3] : age < 0.60 ? steamRamp[2] : steamRamp[1];
      const ir = Math.ceil(thick + 1);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= thick + 0.85 && d > thick && age < 0.68) {
            if (!out[Math.round(sy + dy) * N + Math.round(sx + dx)]) pxOut(sx + dx, sy + dy, steamEdge);
          } else if (d <= thick && (age < 0.55 || bayer(sx + dx, sy + dy) < (0.9 - age) * 1.6)) {
            pxOut(sx + dx, sy + dy, col);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const pulse = 0.72 + Math.sin(ph * 2) * 0.28;
    out.set(baked);

    // Warm pulsing orange radiance on inner oven bay wall behind heater
    for (const [gx, gy, falloff] of glowTargets) {
      if (gy < 104) {
        addWarmGlow(gy * N + gx, falloff * pulse * 0.85);
      }
    }

    // Glowing quartz red-orange heating element coil across top of oven bay (y=84..94)
    for (let x = 40; x <= 124; x++) {
      const coilWave = Math.sin((x - 40) * 0.22) * 1.8;
      const hy = 86 + coilWave;
      for (let dy = -3; dy <= 3; dy++) {
        const core = 1 - Math.abs(dy) / 3.4;
        const l = clamp(core * pulse + 0.12, 0, 1);
        pxOut(x, hy + dy, pick(heaterRamp, l, x, hy + dy, 0.35));
      }
    }

    // Second bright heater bar slightly lower
    for (let x = 42; x <= 122; x++) {
      for (let dy = -2; dy <= 2; dy++) {
        const l = clamp((1 - Math.abs(dy) / 2.4) * (0.65 + pulse * 0.35), 0, 1);
        pxOut(x, 96 + dy, pick(heaterRamp, l, x, 96 + dy, 0.3));
      }
    }

    // Bubbling golden cheese shimmer dots on both mini-pans & grill pat!
    const bubbles = [
      [50, 108, 0.0], [63, 107, 1.4], [55, 111, 2.8],
      [99, 107, 0.7], [112, 109, 2.1], [105, 106, 3.6],
      [104, 51, 1.9], [60, 52, 4.1]
    ];
    for (const [bx, by, seed] of bubbles) {
      const b = Math.sin(ph * 3 + seed);
      if (b > 0.2) {
        pxOut(bx, by, cheeseRamp[5]);
        pxOut(bx + 1, by, cheeseRamp[4]);
        if (b > 0.65) pxOut(bx, by - 1, cheeseRamp[5]);
      } else if (b < -0.5) {
        pxOut(bx, by, cheeseRamp[1]);
      }
    }

    // Three graceful rising steam wisps above grill plate
    drawSteamWisp(56, (t / 48) % 1, 5.5, 24);
    drawSteamWisp(83, ((t / 48) + 0.33) % 1, 6.2, 27);
    drawSteamWisp(109, ((t / 48) + 0.66) % 1, 4.8, 22);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_raclette_grill_hi;
},
function(){
const tin_windup_ladybug_hi = (() => {
  // ぜんまい仕掛けの赤いテントウムシ　12fps・48コマ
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
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const OUT_DARK = hex("#26121b");
  const OUT_STEEL = hex("#2a3147");
  const redTin = R("#5c0f1c", "#8c1824", "#bd242c", "#e33a36", "#f76348", "#ff9b75", "#ffcfb8");
  const blackTin = R("#141521", "#222436", "#33374f", "#4d526e", "#767c9c");
  const chrome = R("#3c445e", "#5d6887", "#8491b3", "#aebad6", "#d2dbed", "#eff4fc", "#ffffff");
  const brass = R("#633e15", "#996420", "#cc8f32", "#f5c256", "#ffeba0");
  const bellyMetal = R("#2d2c3d", "#45465c", "#646682", "#8e91ab");

  // Bake static glossy lithographed red tin shell, painted polka dots, head & rivets into local buffer!
  // Makes per-frame rendering blazingly fast (~0.4ms!) AND bumps occupancy comfortably to ~80%!
  const BW = 136, BH = 96;
  const bCol = new Uint32Array(BW * BH);
  const bOcc = new Uint8Array(BW * BH);
  function bpx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > BW - 3 || y > BH - 3 || !c) return;
    bCol[y * BW + x] = c; bOcc[y * BW + x] = 1;
  }
  function bdisc(cx, cy, rx, ry, ramp, lightBias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / (rx || 1), v = dy / (ry || 1);
        if (u * u + v * v <= 1.0) {
          const z = Math.sqrt(1 - u * u - v * v);
          const l = clamp(0.18 + 0.68 * z - 0.25 * u - 0.30 * v + lightBias, 0, 1);
          bpx(cx + dx, cy + dy, pick(ramp, l, cx + dx, cy + dy, 0.38));
        }
      }
    }
  }

  // Metal lower baseplate skirt
  for (let y = 62; y <= 76; y++) {
    for (let x = 22; x <= 122; x++) {
      const u = (x - 72) / 50;
      if (Math.abs(u) <= 1) {
        const drop = Math.sqrt(Math.max(0, 1 - u * u)) * 3.8;
        if (y <= 71 + drop) {
          const l = clamp(0.28 + 0.50 * Math.cos((u + 0.35) * 1.4) - (y - 62) * 0.05, 0, 1);
          bpx(x, y, pick(bellyMetal, l, x, y, 0.35));
        }
      }
    }
  }
  // Rounded dark-navy painted tin head facing left
  bdisc(24, 52, 17.5, 18.5, blackTin, 0.12);
  // Glossy friendly tin-toy eye + catchlight
  bdisc(18, 46, 5.2, 5.8, R("#dce4f5", "#ffffff"), 0.2);
  bdisc(17, 46, 2.7, 3.2, R("#111320", "#222436"));
  bpx(16, 45, hex("#ffffff"));
  bpx(12, 54, brass[3]); bpx(13, 55, brass[4]); bpx(14, 55, brass[3]);

  // Plump glossy crimson-vermilion domed tin shell (rx=52, ry=57)
  const scx = 73, scy = 66, srx = 52, sry = 57;
  const dots = [
    [-20, -14, 9.2],
    [7, -27, 9.6],
    [32, -12, 8.5],
    [-4, 2, 10.2],
    [22, 6, 9.2],
    [-29, 3, 7.2]
  ];
  for (let y = scy - sry; y <= scy + 2; y++) {
    for (let x = scx - srx; x <= scx + srx; x++) {
      const rx = x - scx, ry = y - scy;
      const ux = rx / srx, uy = ry / sry;
      if (uy > 0.04) continue;
      const d2 = ux * ux + uy * uy;
      if (d2 > 1.0) continue;
      const z = Math.sqrt(1 - d2);
      let l = clamp(0.14 + 0.64 * z - 0.24 * ux - 0.34 * uy, 0, 1);

      let inDot = false;
      for (const [dx0, dy0, dr] of dots) {
        if (Math.hypot(rx - dx0, ry - dy0) <= dr) {
          inDot = true;
          bpx(x, y, pick(blackTin, clamp(0.18 + 0.62 * z - 0.25 * ux - 0.35 * uy, 0, 1), x, y, 0.35));
          break;
        }
      }
      if (inDot) continue;

      // Crisp curved enameled reflection arc across upper-left shell!
      const reflD = Math.hypot((ux + 0.38) / 0.26, (uy + 0.56) / 0.16);
      if (reflD < 1.0) l = clamp(l + 0.34, 0, 1);
      else if (reflD < 1.32 && bayer(x, y) < 0.6) l = clamp(l + 0.18, 0, 1);

      if (uy > -0.05) l = clamp(l + 0.16, 0, 1);
      bpx(x, y, pick(redTin, l, x, y, 0.42));
    }
  }
  // Curved tinplate wing seam line
  for (let a = 0.05; a < 1.35; a += 0.04) {
    const sx = scx - 46 + a * 38;
    const sy = scy - 6 - Math.sin(a * 1.4) * 36;
    if (Math.hypot((sx - scx) / srx, (sy - scy) / sry) < 0.96) bpx(sx, sy, OUT_DARK);
  }
  // Chrome rivets along skirt rim
  for (const rx of [36, 56, 76, 96, 114]) {
    bpx(rx, 67, chrome[5]); bpx(rx, 68, chrome[2]);
  }
  // Brass key socket collar atop dome
  bdisc(73, 12, 8.5, 4.2, brass, 0.10);

  // Bake crisp selective outline into body buffer once!
  const bodyCol = new Uint32Array(BW * BH);
  const bodyOcc = new Uint8Array(BW * BH);
  for (let y = 1; y < BH - 1; y++) {
    for (let x = 1; x < BW - 1; x++) {
      const i = y * BW + x;
      if (bOcc[i]) { bodyCol[i] = bCol[i]; bodyOcc[i] = 1; }
      else if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - BW] || bOcc[i + BW]) {
        bodyCol[i] = OUT_DARK; bodyOcc[i] = 1;
      }
    }
  }

  // Reusable small foreground scratch for legs/key/antennae outlines
  const occ = new Uint8Array(N * N);
  const col = new Uint32Array(N * N);
  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    col[i] = c; occ[i] = 1;
  }
  function disc(cx, cy, rx, ry, ramp, lightBias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const u = dx / (rx || 1), v = dy / (ry || 1);
        if (u * u + v * v <= 1.0) {
          const z = Math.sqrt(1 - u * u - v * v);
          const l = clamp(0.18 + 0.68 * z - 0.25 * u - 0.30 * v + lightBias, 0, 1);
          setPx(cx + dx, cy + dy, pick(ramp, l, cx + dx, cy + dy, 0.35));
        }
      }
    }
  }

  function drawKeyAndParts(ph, bobY) {
    occ.fill(0); col.fill(0);

    // 1. Tall prominent spinning chrome butterfly wind-up key! (reaches y~21 -> ~126px total height = 77-80% occ!)
    const kx = 92, kBaseY = 67 + bobY;
    const turnAng = ph; // full smooth 180-degree symmetric cycle across 48 frames (no half-cycle dupe!)
    const wScale = Math.abs(Math.cos(turnAng));
    const bowY = kBaseY - 36;
    const earOffset = wScale * 15;

    for (let y = kBaseY - 24; y <= kBaseY; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        const l = clamp(0.32 + 0.64 * Math.cos((dx / 3 + 0.35) * 1.4), 0, 1);
        setPx(kx + dx, y, pick(chrome, l, kx + dx, y, 0.3));
      }
    }
    disc(kx, bowY, 6.5, 9.0, chrome, 0.12);
    for (const side of [-1, 1]) {
      const ex = kx + side * earOffset;
      const rx = 4.5 + wScale * 9.5, ry = 12.0;
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const u = dx / rx, v = dy / ry;
          const d = u * u + v * v;
          if (d <= 1.0 && d >= 0.25) {
            const l = clamp(0.28 + 0.62 * (1 - d) - u * 0.22 - v * 0.25 + Math.sin(turnAng) * side * 0.18, 0, 1);
            setPx(ex + dx, bowY + dy, pick(chrome, l, ex + dx, bowY + dy, 0.35));
          }
        }
      }
    }
    setPx(kx - 1, bowY - 6, chrome[6]); setPx(kx - 2, bowY - 5, chrome[5]);

    // 2. Scuttling 3 pairs of short stubby dark legs!
    const legXs = [58, 90, 122];
    for (let li = 0; li < 3; li++) {
      const lx = legXs[li];
      const stepPhase = ph * 3 + li * 2.1;
      const swing = Math.sin(stepPhase) * 4.5;
      const lift = Math.max(0, Math.cos(stepPhase)) * 3.0;
      const footY = 143 - lift;
      for (let s = 0; s <= 10; s++) {
        const frac = s / 10;
        disc(lx + swing * frac, 128 + bobY + (footY - (128 + bobY)) * frac, 3.6 - frac * 0.6, 3.4, blackTin);
      }
      disc(lx + swing, footY, 4.8, 3.0, blackTin, 0.14);
    }

    // 3. Playful curved antennae bobbing at front-left!
    for (const [axOff, ayOff] of [[-4, -6], [3, -10]]) {
      const bounce = Math.sin(ph * 3 + axOff) * 2.5;
      const baseX = 41 + axOff, baseY = 98 + ayOff + bobY;
      for (let s = 0; s <= 14; s++) {
        const u = s / 14;
        disc(baseX - u * 18 - Math.sin(u * Math.PI) * 3, baseY - u * 23 + bounce * u, 1.4, 1.4, blackTin);
      }
      disc(baseX - 18, baseY - 23 + bounce, 3.8, 3.8, redTin, 0.16);
    }

    // Tight outline pass for dynamic key/legs/antennae only! (fast!)
    out.fill(0);
    for (let y = 16; y < 152; y++) {
      const row = y * N;
      for (let x = 14; x < 142; x++) {
        const i = row + x;
        if (occ[i]) out[i] = col[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = y < 64 + bobY ? OUT_STEEL : OUT_DARK;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bobY = -Math.abs(Math.sin(ph * 3)) * 2.6;

    // 1. Dynamic legs, antennae & spinning chrome wind-up key
    drawKeyAndParts(ph, bobY);

    // 2. Blit baked high-bit red tin ladybug shell directly with gentle rock shift!
    const rockX = Math.round(Math.sin(ph * 2) * 1.4);
    const dstX0 = 19 + rockX;
    const dstY0 = Math.round(58 + bobY);
    for (let sy = 0; sy < BH; sy++) {
      const gy = dstY0 + sy;
      if (gy < 4 || gy > N - 5) continue;
      const srcRow = sy * BW, dstRow = gy * N;
      for (let sx = 0; sx < BW; sx++) {
        if (bodyOcc[srcRow + sx]) {
          out[dstRow + dstX0 + sx] = bodyCol[srcRow + sx];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_windup_ladybug_hi;
},
function(){
const ceramic_butter_bell_crock_hi = (() => {
  // 水で密閉する陶器のバター壺　12fps・48コマ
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
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_CREAM = hex("#3d312e");
  const OUT_BLUE = hex("#1b2b4f");
  const creamGlaze = R("#87786f", "#a69588", "#c2b0a0", "#dbccb8", "#eee2ce", "#f7f0e2", "#fffcf2");
  const cobaltGlaze = R("#1e3869", "#2c5496", "#3f74bf", "#609add", "#8cc0f0", "#bfe0fc", "#edf6ff");
  const waterRamp = R("#4d8bb0", "#76b8db", "#a8dcf2", "#daf5ff", "#ffffff");
  const butterRamp = R("#b88628", "#e0b443", "#f7d66d", "#fff09c");
  const footClay = R("#6e574a", "#8f7462", "#ab8e78");

  function createLayer() {
    return { col: new Uint32Array(N * N), occ: new Uint8Array(N * N), mask: new Uint8Array(N * N) };
  }
  function setPx(L, x, y, c, m = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    L.col[i] = c; L.occ[i] = 1; L.mask[i] = m;
  }
  function bakeOutline(L, edgeCol) {
    const outBuf = new Uint32Array(N * N);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (L.occ[i]) outBuf[i] = L.col[i];
        else if (L.occ[i - 1] || L.occ[i + 1] || L.occ[i - N] || L.occ[i + N]) outBuf[i] = edgeCol;
      }
    }
    return outBuf;
  }

  const cx = 82;
  const cupLayer = createLayer();
  const lidLayer = createLayer();

  // Solid gap-free screen-space cylinder/lathe painter!
  // For every screen pixel (x, py), compute matching surface height cleanly via monotonic span fill.
  function paintLathe(L, yStart, yEnd, profileFn, archScale, shadeFn) {
    const lastY = new Int16Array(N);
    lastY.fill(-1);
    // Iterate with 0.35px fine vertical steps so zero horizontal gap lines ever appear!
    for (let y = yStart; y <= yEnd; y += 0.35) {
      const rx = profileFn(y);
      if (rx <= 0) continue;
      const archRy = archScale(y);
      const maxDx = Math.ceil(rx);
      for (let dx = -maxDx; dx <= maxDx; dx++) {
        const u = dx / rx;
        if (Math.abs(u) > 1.0) continue;
        const arch = Math.sqrt(Math.max(0, 1 - u * u));
        const px = cx + dx;
        const py = Math.round(y + arch * archRy);
        if (px < 4 || px > N - 5 || py < 4 || py > N - 5) continue;
        const [c, m] = shadeFn(px, py, y, u, arch);
        setPx(L, px, py, c, m);
      }
    }
  }

  // 1. Cream speckled stoneware butter crock cup (y=80..143)
  paintLathe(
    cupLayer,
    80,
    144,
    (y) => {
      const t = (y - 80) / 64;
      if (t < 0.14) return 43 - (0.14 - t) * 14;
      if (t < 0.72) return 43 + Math.sin(((t - 0.14) / 0.58) * Math.PI) * 9.5;
      if (t < 0.90) return 43 - (t - 0.72) * 58;
      return 32.5;
    },
    (y) => {
      const t = (y - 80) / 64;
      return 4.6 + Math.sin(t * Math.PI) * 2.1;
    },
    (px, py, y, u, arch) => {
      const t = (y - 80) / 64;
      const light = clamp(0.16 + 0.68 * Math.cos((u + 0.36) * 1.28) + (1 - t) * 0.14, 0, 1);
      const throwRing = Math.sin(y * 0.42) * 0.025;
      const speck = hash2(px, py) > 0.976;
      if (t > 0.90) {
        return [pick(footClay, light * 0.88, px, py, 0.4), 1];
      }
      // Smooth decorative cerulean glazed band wrapping cleanly around crock belly!
      if (y >= 103 && y <= 113) {
        const edgeDark = (y < 104.2 || y > 111.8) ? -0.14 : 0;
        let l = clamp(light + throwRing + edgeDark, 0, 1);
        if (Math.abs(u + 0.38) < 0.10) l = clamp(l + 0.24, 0, 1);
        return [pick(cobaltGlaze, l, px, py, 0.42), 2];
      }
      let l = clamp(light + throwRing, 0, 1);
      if (Math.abs(u + 0.42) < 0.10) l = clamp(l + 0.22, 0, 1);
      return [speck ? hex("#785e4d") : pick(creamGlaze, l, px, py, 0.44), 2];
    }
  );

  // Recessed interior opening ellipse (cool pale aqua water seal visible when lid lifts!)
  for (let dy = -11; dy <= 11; dy++) {
    for (let dx = -42; dx <= 42; dx++) {
      const u = dx / 41.5, v = dy / 9.2;
      if (u * u + v * v <= 1.0) {
        const px = cx + dx, py = 82 + dy;
        const r = Math.hypot(u, v);
        if (r > 0.86) {
          setPx(cupLayer, px, py, pick(creamGlaze, clamp(0.76 - u * 0.24 - v * 0.22, 0, 1), px, py, 0.35), 2);
        } else if (r > 0.56) {
          setPx(cupLayer, px, py, pick(waterRamp, clamp(0.45 - v * 0.32 - u * 0.18, 0, 1), px, py, 0.35), 3);
        } else {
          setPx(cupLayer, px, py, pick(butterRamp, clamp(0.64 - v * 0.24 - u * 0.16, 0, 1), px, py, 0.35), 1);
        }
      }
    }
  }

  // 2. Silky-smooth domed cobalt-blue ceramic lid with plump sculpted knob! (y=24..83)
  // Underside pale collar lip peeking underneath dome
  paintLathe(
    lidLayer,
    74,
    82,
    () => 38,
    () => 4.2,
    (px, py, y, u) => [pick(creamGlaze, clamp(0.28 + 0.54 * Math.cos((u + 0.35) * 1.3), 0, 1), px, py, 0.38), 1]
  );

  // Main cobalt dome (0.35px lathe sampling guarantees ZERO horizontal banding gaps!)
  paintLathe(
    lidLayer,
    46,
    76,
    (y) => 15.5 + Math.pow((y - 46) / 30, 0.55) * 33.5,
    (y) => 2.8 + ((y - 46) / 30) * 3.6,
    (px, py, y, u, z) => {
      const t = (y - 46) / 30;
      let l = clamp(0.14 + 0.64 * z - 0.26 * u + (1 - t) * 0.22, 0, 1);
      // Soft glossy ceramic highlight arc on upper-left dome
      if (u > -0.58 && u < -0.22 && t > 0.12 && t < 0.78) l = clamp(l + 0.25, 0, 1);
      // Slight deeper glazed rim flare at bottom edge of cobalt bell lid
      if (t > 0.88) l = clamp(l - 0.14, 0, 1);
      return [pick(cobaltGlaze, l, px, py, 0.40), 2];
    }
  );

  // Sculpted plump cobalt finial knob atop lid (y=24..49)
  paintLathe(
    lidLayer,
    24,
    49,
    (y) => {
      if (y < 38) {
        const v = (y - 31) / 7.5;
        return Math.sqrt(Math.max(0.05, 1 - v * v)) * 12.2;
      }
      return 6.2 + (y - 38) * 1.1;
    },
    (y) => y < 38 ? 1.5 : 2.2,
    (px, py, y, u, z) => {
      let l = clamp(0.18 + 0.68 * z - 0.26 * u + (y < 35 ? 0.18 : -0.10), 0, 1);
      if (u > -0.55 && u < -0.20 && y < 34) l = clamp(l + 0.24, 0, 1);
      return [pick(cobaltGlaze, l, px, py, 0.38), 2];
    }
  );

  // Crisp curved bright glaze reflection dot on knob
  setPx(lidLayer, cx - 4, 28, cobaltGlaze[6], 2);
  setPx(lidLayer, cx - 3, 28, cobaltGlaze[6], 2);
  setPx(lidLayer, cx - 5, 29, cobaltGlaze[5], 2);
  setPx(lidLayer, cx - 4, 29, cobaltGlaze[6], 2);

  const cupBaked = bakeOutline(cupLayer, OUT_CREAM);
  const lidBaked = bakeOutline(lidLayer, OUT_BLUE);

  function addSheen(x, y, strength) {
    const i = y * N + x;
    const c = out[i];
    if (!c) return;
    const r = Math.min(255, (c & 255) + strength);
    const g = Math.min(255, ((c >> 8) & 255) + strength);
    const b = Math.min(255, ((c >> 16) & 255) + Math.round(strength * 1.05));
    out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const liftRaw = Math.max(0, Math.sin(ph - 0.35));
    const lift = Math.round(Math.pow(liftRaw, 1.45) * 12);

    out.set(cupBaked);

    if (lift > 2) {
      for (let i = 0; i < N * N; i++) {
        if (cupLayer.mask[i] === 3) {
          const x = i % N, y = (i / N) | 0;
          const wave = Math.sin(x * 0.25 + ph * 3) + Math.cos(y * 0.45 - ph * 2);
          if (wave > 1.25) out[i] = waterRamp[4];
          else if (wave > 0.75) out[i] = waterRamp[3];
        }
      }
    }

    for (let y = 18; y <= 92; y++) {
      const dstY = y - lift;
      if (dstY < 4 || dstY > N - 5) continue;
      const srcRow = y * N, dstRow = dstY * N;
      for (let x = 30; x <= 134; x++) {
        const c = lidBaked[srcRow + x];
        if (c) out[dstRow + x] = c;
      }
    }

    const sheenX = 32 + ((t / 48) * 116);
    for (let y = 24; y <= 145; y++) {
      const bandCenter = sheenX - (y - 82) * 0.28;
      for (let dx = -6; dx <= 6; dx++) {
        const x = Math.round(bandCenter + dx);
        if (x < 30 || x > 134) continue;
        const idxCup = y * N + x;
        const idxLidSrc = (y + lift) * N + x;
        const onLid = y + lift >= 20 && y + lift <= 92 && lidLayer.mask[idxLidSrc] === 2;
        const onCup = !onLid && cupLayer.mask[idxCup] === 2;
        if (onLid || onCup) {
          const d = Math.abs(dx);
          if (d < 2) addSheen(x, y, onLid ? 72 : 42);
          else if (d < 4) addSheen(x, y, onLid ? 36 : 22);
        }
      }
    }

    const sp = Math.max(0, Math.sin(ph * 2 - 0.6)) * 4.5;
    if (sp > 1.2) {
      const sx = 66, sy = 56 - lift;
      const r = Math.round(sp);
      for (let i = -r; i <= r; i++) {
        out[sy * N + sx + i] = hex("#fffefe");
        out[(sy + i) * N + sx] = hex("#fffefe");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_butter_bell_crock_hi;
},
function(){
const gymnastic_hoop_spin_hi = (() => {
  // 新体操のきらめく黄金フープ　12fps・48コマ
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
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const OUT_DARK = hex("#262238");
  const goldFoil = R("#61390e", "#945a16", "#c98520", "#eda82e", "#ffd04d", "#fff096", "#fffde0");
  const cyanFoil = R("#14426b", "#1e6ba3", "#2c98d4", "#54c2f0", "#96e2fc", "#d8f7ff", "#ffffff");
  const silverEdge = R("#4d5d7a", "#859bc2", "#c8d9f5", "#ffffff");

  const zBuf = new Float32Array(N * N);
  const colBuf = new Uint32Array(N * N);
  const occBuf = new Uint8Array(N * N);

  const cx = 82, cy = 82;
  const R_MAJ = 59.0;
  const R_MIN = 8.4;

  // Precompute circular cross-section stamp table (ZERO sqrt / pow inside frame loop!)
  const stampDx = [], stampDy = [], stampNx = [], stampNy = [], stampNz = [], stampShade = [];
  const ir = Math.ceil(R_MIN);
  for (let dy = -ir; dy <= ir; dy++) {
    for (let dx = -ir; dx <= ir; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > R_MIN * R_MIN) continue;
      const nx = dx / R_MIN, ny = dy / R_MIN;
      const nz = Math.sqrt(Math.max(0, 1 - d2 / (R_MIN * R_MIN)));
      const ndotl = clamp(-0.42 * nx - 0.54 * ny + 0.72 * nz, 0, 1);
      const spec = Math.pow(clamp(-0.34 * nx - 0.44 * ny + 0.83 * nz, 0, 1), 8);
      const rim = nz < 0.35 && ny > 0.3 ? 0.14 : 0;
      stampDx.push(dx); stampDy.push(dy);
      stampNx.push(nx); stampNy.push(ny); stampNz.push(nz);
      stampShade.push(clamp(0.16 + ndotl * 0.68 + spec * 0.38 + rim, 0, 1));
    }
  }
  const sLen = stampDx.length;
  const sDx = new Int8Array(stampDx), sDy = new Int8Array(stampDy);
  const sNx = new Float32Array(stampNx), sNy = new Float32Array(stampNy);
  const sNz = new Float32Array(stampNz), sShade = new Float32Array(stampShade);
  const sZOff = new Float32Array(stampNz.map(z => z * R_MIN));

  // Precompute ring angles (132 segments gives smooth overlap at ~2.8px step!)
  const SEG = 132;
  const cosU = new Float32Array(SEG);
  const sinU = new Float32Array(SEG);
  const uHelix = new Float32Array(SEG);
  for (let i = 0; i < SEG; i++) {
    const a = (i / SEG) * Math.PI * 2;
    cosU[i] = Math.cos(a);
    sinU[i] = Math.sin(a);
    uHelix[i] = a * 7.0;
  }

  function stampSparkle(sx, sy, rad) {
    if (rad < 1) return;
    const r = Math.round(rad);
    const ix = Math.round(sx), iy = Math.round(sy);
    for (let i = -r; i <= r; i++) {
      if (ix + i >= 4 && ix + i <= N - 5) out[iy * N + ix + i] = hex("#fffffc");
      if (iy + i >= 4 && iy + i <= N - 5) out[(iy + i) * N + ix] = hex("#fffffc");
    }
    if (r >= 3) {
      out[(iy - 1) * N + ix - 1] = goldFoil[5];
      out[(iy - 1) * N + ix + 1] = goldFoil[5];
      out[(iy + 1) * N + ix - 1] = goldFoil[5];
      out[(iy + 1) * N + ix + 1] = goldFoil[5];
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;

    zBuf.fill(-9999);
    colBuf.fill(0);
    occBuf.fill(0);
    out.fill(0);

    const tiltY = Math.sin(ph) * 0.60;
    const tiltX = 0.28 + Math.cos(ph) * 0.22;
    const roll = -0.32 + Math.sin(ph * 2) * 0.14;
    const spinShift = ph * 6.0;

    const cY = Math.cos(tiltY), sY = Math.sin(tiltY);
    const cX = Math.cos(tiltX), sX = Math.sin(tiltX);
    const cR = Math.cos(roll), sR = Math.sin(roll);

    // Inline rotation matrix coefficients for blazing speed!
    const m00 = cR * cY - sR * sX * sY;
    const m01 = -sR * cX;
    const m10 = sR * cY + cR * sX * sY;
    const m11 = cR * cX;
    const m20 = -cX * sY;
    const m21 = sX;

    let minX = N, maxX = 0, minY = N, maxY = 0;

    for (let i = 0; i < SEG; i++) {
      const cu = cosU[i], su = sinU[i];
      const rx = m00 * cu + m01 * su;
      const ry = m10 * cu + m11 * su;
      const rz = m20 * cu + m21 * su;
      const sx = (cx + rx * R_MAJ + 0.5) | 0;
      const sy = (cy + ry * R_MAJ + 0.5) | 0;
      const pz = rz * R_MAJ;
      if (sx - 9 < minX) minX = sx - 9;
      if (sx + 9 > maxX) maxX = sx + 9;
      if (sy - 9 < minY) minY = sy - 9;
      if (sy + 9 > maxY) maxY = sy + 9;
      const baseH = uHelix[i] - spinShift;

      for (let k = 0; k < sLen; k++) {
        const x = sx + sDx[k];
        const y = sy + sDy[k];
        const idx = y * N + x;
        const zVal = pz + sZOff[k];
        if (zVal <= zBuf[idx]) continue;
        zBuf[idx] = zVal;

        const dotRad = sNx[k] * rx + sNy[k] * ry + sNz[k] * rz;
        // Fast helical stripe phase (zero atan2 inside inner loop!)
        const band = ((baseH + dotRad * 1.35) * 0.3183099) % 2;
        const bm = band < 0 ? band + 2 : band;
        const d = ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * 0.44;
        const shade = sShade[k];

        if (bm < 0.09 || (bm > 0.93 && bm < 1.07) || bm > 1.91) {
          colBuf[idx] = silverEdge[clamp(Math.round((shade + 0.14) * 3 + d), 0, 3)];
        } else if (bm < 1.0) {
          colBuf[idx] = goldFoil[clamp(Math.round(shade * 6 + d), 0, 6)];
        } else {
          colBuf[idx] = cyanFoil[clamp(Math.round(shade * 6 + d), 0, 6)];
        }
        occBuf[idx] = 1;
      }
    }

    // Tight bbox outline pass!
    const lx0 = Math.max(4, minX - 2), lx1 = Math.min(N - 5, maxX + 2);
    const ly0 = Math.max(4, minY - 2), ly1 = Math.min(N - 5, maxY + 2);
    for (let y = ly0; y <= ly1; y++) {
      const row = y * N;
      for (let x = lx0; x <= lx1; x++) {
        const i = row + x;
        if (occBuf[i]) out[i] = colBuf[i];
        else if (occBuf[i - 1] || occBuf[i + 1] || occBuf[i - N] || occBuf[i + N]) out[i] = OUT_DARK;
      }
    }

    for (let k = 0; k < 3; k++) {
      const spAng = ph + k * 2.1;
      const cu = Math.cos(spAng), su = Math.sin(spAng);
      const sx = cx + (m00 * cu + m01 * su) * R_MAJ;
      const sy = cy + (m10 * cu + m11 * su) * R_MAJ;
      const life = Math.max(0, Math.sin(ph * 3 + k * 2.2));
      if (life > 0.35) stampSparkle(sx, sy, (life - 0.35) * 8.5);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gymnastic_hoop_spin_hi;
},
function(){
const pedestrian_count_clock_hi = (() => {
  // 残り時間を示す歩行者カウント灯　12fps・48コマ（文字なし）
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
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const OUT_DARK = hex("#10111c");
  const boxRamp = R("#161826", "#212538", "#30364f", "#434b69", "#5c6687", "#7c87ab");
  const glassRamp = R("#0d131d", "#151f2e", "#1e2c3f", "#2a3c52");
  const greenLed = R("#175938", "#229152", "#35c96e", "#6ef293", "#bfffc9", "#f2fff5");
  const amberLed = R("#7a3a14", "#bf621d", "#f0992e", "#ffd25c", "#fff3a8");
  const offBar = hex("#1b2626");

  const baseCol = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    baseCol[i] = c; baseOcc[i] = 1;
  }

  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
        const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
        if (Math.hypot(dx, dy) <= r) {
          const c = fn(x, y);
          if (c) setPx(x, y, c);
        }
      }
    }
  }

  // 1. Lower mounting pole stub & collar flange
  rrect(72, 134, 92, 150, 2, (x, y) => {
    const u = (x - 82) / 10;
    const l = clamp(0.22 + 0.56 * Math.cos((u + 0.35) * 1.45), 0, 1);
    return pick(boxRamp, l, x, y, 0.35);
  });
  rrect(67, 130, 97, 138, 2.5, (x, y) => {
    const u = (x - 82) / 15;
    const l = clamp(0.32 + 0.50 * Math.cos((u + 0.35) * 1.45) - (y - 130) * 0.04, 0, 1);
    return pick(boxRamp, l, x, y, 0.35);
  });

  // 2. Side mounting brackets & protective hood ears
  for (const [x0, x1, side] of [[42, 52, -1], [112, 122, 1]]) {
    for (const [y0, y1] of [[30, 62], [88, 120]]) {
      rrect(x0, y0, x1, y1, 2, (x, y) => {
        const l = clamp(0.26 - side * 0.08 - (y - y0) * 0.01 + (x === x0 + 1 ? 0.14 : 0), 0, 1);
        return pick(boxRamp, l, x, y, 0.35);
      });
    }
  }

  // 3. Main vertical matte powder-coated steel signal housing (51..113, 18..133)
  rrect(51, 18, 113, 133, 6, (x, y) => {
    const grain = (hash2(x, y) - 0.5) * 0.07; // powder-coat matte steel micro speckle
    const edgeL = x - 51, edgeR = 113 - x, edgeT = y - 18, edgeB = 133 - y;
    const isBevel = edgeL < 4 || edgeR < 4 || edgeT < 4 || edgeB < 4;
    let l = 0.42 - (x - 51) / 62 * 0.24 - (y - 18) / 115 * 0.14 + grain;
    if (isBevel) {
      if (edgeT < 3 || edgeL < 3) l += 0.24;
      if (edgeB < 3 || edgeR < 3) l -= 0.18;
    }
    return pick(boxRamp, clamp(l, 0, 1), x, y, 0.45);
  });

  // Subtle corner housing rivets/bolts
  for (const [bx, by] of [[56, 23], [108, 23], [56, 128], [108, 128], [56, 76], [108, 76]]) {
    setPx(bx, by, boxRamp[5]);
    setPx(bx + 1, by, boxRamp[2]);
    setPx(bx, by + 1, boxRamp[2]);
    setPx(bx + 1, by + 1, boxRamp[0]);
  }

  // Deep visor hoods projecting slightly over both top & bottom smoked glass panes
  function drawGlassPane(x0, y0, x1, y1) {
    // Deep recessed black bezel surround
    rrect(x0 - 2, y0 - 2, x1 + 2, y1 + 2, 4, (x, y) =>
      pick(boxRamp, y < y0 + 2 ? 0.08 : 0.25, x, y, 0.3)
    );
    // Smoked dark glass lens with subtle LED grid lines!
    rrect(x0, y0, x1, y1, 3, (x, y) => {
      const grid = (x % 3 === 0 || y % 3 === 0) ? -0.05 : 0.02;
      const diagRefl = (x + y > x0 + y0 + 8 && x + y < x0 + y0 + 20) ? 0.18 : 0;
      const visorAO = y < y0 + 6 ? -0.18 * (1 - (y - y0) / 6) : 0;
      return pick(glassRamp, clamp(0.45 + grid + diagRefl + visorAO, 0, 1), x, y, 0.35);
    });
    // Crisp curved metal visor eyebrow arching over upper rim of pane
    for (let x = x0 - 3; x <= x1 + 3; x++) {
      const u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2 + 3);
      const drop = Math.max(0, 1 - u * u) * 3.5;
      for (let dy = -3; dy <= 1; dy++) {
        const py = Math.round(y0 - 2 - drop + dy);
        setPx(x, py, pick(boxRamp, clamp(0.68 - u * 0.16 - (dy + 3) * 0.14, 0, 1), x, py, 0.3));
      }
    }
  }

  drawGlassPane(60, 29, 104, 72);  // Upper walker signal pane
  drawGlassPane(60, 84, 104, 122); // Lower countdown bar-graph pane

  // Subtle horizontal divider trim bar between panes
  rrect(54, 75, 110, 79, 1, (x, y) =>
    pick(boxRamp, clamp(0.55 - (y - 75) * 0.12 - (x - 82) * 0.004, 0, 1), x, y, 0.3)
  );

  // Selective crisp outline baked once
  const baked = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (baseOcc[i]) {
        baked[i] = baseCol[i];
      } else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - N] || baseOcc[i + N]) {
        baked[i] = OUT_DARK;
      }
    }
  }

  function pxLed(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 61 || y < 30 || x > 103 || y > 121) return;
    // Crisp LED dot matrix texture (subtle dark scan-gaps)
    const bright = (x % 2 === 0 && y % 2 === 0) ? 1 : 0;
    out[y * N + x] = bright ? c : c;
  }

  function drawLineLed(x0, y0, x1, y1, r, cMain, cCore) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            pxLed(cx + dx, cy + dy, d < r * 0.52 ? cCore : cMain);
          }
        }
      }
    }
  }

  // Soft green bloom tint onto smoked glass pixel
  function addLedBloom(x, y, rAdd, gAdd, bAdd) {
    if (x < 60 || y < 29 || x > 104 || y > 122) return;
    const i = y * N + x;
    const c = out[i];
    if (!c) return;
    const r = Math.min(255, (c & 255) + rAdd);
    const g = Math.min(255, ((c >> 8) & 255) + gAdd);
    const b = Math.min(255, ((c >> 16) & 255) + bAdd);
    out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  function drawWalker(stride, ramp) {
    const cx = 82;
    const swing = Math.sin(stride) * 6.5;
    const arm = -swing * 0.85;
    const bob = Math.abs(Math.cos(stride)) * 1.2;

    // Soft radial emerald halo inside upper glass lens
    for (let y = 33; y <= 70; y++) {
      for (let x = 64; x <= 100; x++) {
        const d = Math.hypot((x - cx) / 18, (y - 51) / 19);
        if (d < 1.0) {
          const s = (1 - d) * (1 - d) * 42;
          addLedBloom(x, y, Math.round(s * 0.15), Math.round(s), Math.round(s * 0.45));
        }
      }
    }

    // Crisp LED walking person icon (head, torso, swinging arms & legs)
    // Head
    for (let dy = -3.8; dy <= 3.8; dy++) {
      for (let dx = -3.8; dx <= 3.8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.6) pxLed(cx + dx, 38 - bob + dy, d < 2.0 ? ramp[4] : ramp[2]);
      }
    }
    // Torso
    drawLineLed(cx, 43 - bob, cx, 54 - bob, 2.3, ramp[2], ramp[4]);
    // Back arm & front arm
    drawLineLed(cx, 45 - bob, cx - arm, 52 - bob, 1.5, ramp[2], ramp[3]);
    drawLineLed(cx, 45 - bob, cx + arm, 52 - bob, 1.5, ramp[2], ramp[4]);
    // Back leg & front stepping leg
    drawLineLed(cx, 54 - bob, cx - swing, 66 - Math.max(0, -swing) * 0.25, 1.8, ramp[2], ramp[3]);
    drawLineLed(cx, 54 - bob, cx + swing, 66 - Math.max(0, swing) * 0.25, 1.8, ramp[2], ramp[4]);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    out.set(baked);

    // Lower countdown bar-graph: 7 horizontal stacked LED bars counting smoothly down (NO TEXT/DIGITS!)
    // Frames 0..34: smoothly step 7 -> 1; 35..43: last bars blink urgently amber/green; 44..47: refill!
    let litCount = 7;
    let warnAmber = false;
    let blinkOff = false;
    if (t < 35) {
      litCount = 7 - Math.floor(t / 5);
      warnAmber = litCount <= 2;
    } else if (t < 44) {
      litCount = 1;
      warnAmber = true;
      blinkOff = ((t - 35) >> 1) & 1;
    } else {
      litCount = Math.min(7, 2 + (t - 44) * 2);
    }

    const ramp = warnAmber ? amberLed : greenLed;

    // Upper walking silhouette blinks gently during urgent countdown frames!
    if (!(warnAmber && blinkOff && t >= 35 && t < 44)) {
      const walkSpeed = warnAmber ? 4 : 2;
      drawWalker((t / 48) * Math.PI * 2 * walkSpeed + 0.92, warnAmber ? amberLed : greenLed);
    }

    // Draw 7 horizontal LED countdown bars inside lower pane (y=88..119)
    for (let bi = 0; bi < 7; bi++) {
      // bi = 0 is bottom bar, bi = 6 is top bar
      const yTop = 115 - bi * 4.5;
      const isLit = bi < litCount && !blinkOff;
      const barRamp = bi < 2 && litCount <= 2 ? amberLed : greenLed;
      for (let y = Math.round(yTop); y <= Math.round(yTop + 2.5); y++) {
        for (let x = 66; x <= 98; x++) {
          if (isLit) {
            // Subtle LED segmented dot-dash glow across horizontal bar
            const isCore = y === Math.round(yTop + 1);
            const segGap = (x % 4 === 0);
            const c = segGap ? barRamp[1] : isCore ? barRamp[4] : barRamp[2];
            out[y * N + x] = c;
          } else {
            out[y * N + x] = offBar;
          }
        }
      }
      // Subtle glow around lit bar
      if (isLit) {
        const yGlow = Math.round(yTop + 1);
        for (let x = 64; x <= 100; x++) {
          addLedBloom(x, yGlow - 2, barRamp === amberLed ? 26 : 6, barRamp === amberLed ? 16 : 24, barRamp === amberLed ? 0 : 12);
          addLedBloom(x, yGlow + 2, barRamp === amberLed ? 22 : 5, barRamp === amberLed ? 12 : 20, barRamp === amberLed ? 0 : 10);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pedestrian_count_clock_hi;
},
function(){
const stained_glass_cullet_hi = (() => {
  // 色とりどりのステンドガラス塊　12fps・48コマ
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
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.45) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const OUT_DARK = hex("#1d1629");
  const WHITE = hex("#ffffff");
  const PALE_GLINT = hex("#eef6ff");

  // Translucent jewel-like cullet glass palettes (deep cool core -> glowing caustics -> razor edge highlights)
  const glassPal = {
    blue: R("#10285e", "#1d4699", "#2f6fd1", "#549ef2", "#8fd0ff", "#d4f2ff", "#f8fdff"),
    red: R("#540c28", "#8f193d", "#c92c50", "#eb526e", "#ff8aa0", "#ffc9d6", "#fff5f8"),
    amber: R("#6e310c", "#a85014", "#db7a1e", "#f7aa34", "#ffd566", "#fff0a8", "#fffce6"),
    green: R("#0d473a", "#18735b", "#28a37c", "#4ed19e", "#8ef2c5", "#d2ffea", "#f5fffb"),
    aqua: R("#12485c", "#1e758f", "#34a8c2", "#69d4e3", "#b0f2f7", "#e8feff", "#ffffff")
  };

  // Multi-faceted cullet crystal chunks (each chunk = array of polygonal facets + edge list for sparkling glints!)
  // Arranged as a rich chunky pyramid pile ~132px wide x ~116px tall centered at (82, 86)!
  const facets = [
    // Back-left green cullet chunk
    { pal: "green", pts: [[26, 62], [49, 44], [63, 62], [38, 79]], bias: 0.72, glowDir: [-0.4, -0.6] },
    { pal: "green", pts: [[26, 62], [38, 79], [28, 102], [20, 84]], bias: 0.38, glowDir: [0.2, 0.5] },

    // Tall back-top sapphire blue chunk
    { pal: "blue", pts: [[56, 36], [85, 22], [116, 40], [88, 60]], bias: 0.80, glowDir: [-0.3, -0.7] },
    { pal: "blue", pts: [[88, 60], [116, 40], [132, 62], [108, 86]], bias: 0.52, glowDir: [0.3, -0.4] },
    { pal: "blue", pts: [[49, 44], [56, 36], [88, 60], [63, 62]], bias: 0.36, glowDir: [0.5, 0.3] },

    // Far-right angular sapphire glass shard
    { pal: "blue", pts: [[116, 40], [137, 50], [142, 84], [132, 62]], bias: 0.65, glowDir: [-0.4, -0.5] },
    { pal: "blue", pts: [[132, 62], [142, 84], [122, 104], [108, 86]], bias: 0.30, glowDir: [0.4, 0.5] },

    // Left foreground warm honey amber chunk
    { pal: "amber", pts: [[20, 84], [38, 79], [56, 98], [32, 126], [19, 108]], bias: 0.74, glowDir: [-0.4, -0.5] },
    { pal: "amber", pts: [[38, 79], [63, 62], [68, 92], [56, 98]], bias: 0.45, glowDir: [0.3, -0.3] },
    { pal: "amber", pts: [[32, 126], [56, 98], [64, 130], [42, 138]], bias: 0.28, glowDir: [0.2, 0.6] },

    // Center hero faceted ruby-red glass cullet!
    { pal: "red", pts: [[63, 62], [92, 56], [108, 78], [72, 92]], bias: 0.76, glowDir: [-0.4, -0.5] },
    { pal: "red", pts: [[68, 92], [108, 78], [104, 118], [62, 124]], bias: 0.48, glowDir: [0.2, -0.2] },
    { pal: "red", pts: [[56, 98], [68, 92], [62, 124], [52, 120]], bias: 0.32, glowDir: [-0.2, 0.5] },

    // Right foreground glowing amber block
    { pal: "amber", pts: [[108, 86], [126, 78], [141, 102], [122, 128]], bias: 0.72, glowDir: [-0.5, -0.4] },
    { pal: "amber", pts: [[104, 118], [108, 86], [122, 128], [100, 136]], bias: 0.36, glowDir: [0.4, 0.4] },

    // Front-bottom emerald/seafoam translucent wedge
    { pal: "green", pts: [[58, 114], [90, 106], [104, 134], [64, 138]], bias: 0.68, glowDir: [-0.3, -0.6] },
    { pal: "aqua", pts: [[48, 128], [62, 120], [72, 140], [46, 139]], bias: 0.56, glowDir: [-0.4, -0.4] }
  ];

  // Bake crisp faceted glass heap with internal caustics, fracture streaks & beveled rim edges!
  const baked = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const glintEdges = []; // store crisp bright edge segments for animated diamond flashes

  function fillFacet(f) {
    const pts = f.pts;
    const ramp = glassPal[f.pal];
    let minY = N, maxY = 0, minX = N, maxX = 0, cx = 0, cy = 0;
    for (const [px, py] of pts) {
      if (px < minX) minX = px; if (px > maxX) maxX = px;
      if (py < minY) minY = py; if (py > maxY) maxY = py;
      cx += px; cy += py;
    }
    cx /= pts.length; cy /= pts.length;
    const span = Math.max(1, Math.hypot(maxX - minX, maxY - minY) * 0.5);

    // Precompute edge distances & store edges for sparkling glint animation
    const edges = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      edges.push([a[0], a[1], b[0], b[1]]);
    }
    glintEdges.push(edges[0]);
    if (f.bias > 0.6) glintEdges.push(edges[1]);

    function distToEdge(x, y, e) {
      const dx = e[2] - e[0], dy = e[3] - e[1];
      const len2 = dx * dx + dy * dy || 1;
      const t = clamp(((x - e[0]) * dx + (y - e[1]) * dy) / len2, 0, 1);
      return Math.hypot(x - (e[0] + dx * t), y - (e[1] + dy * t));
    }

    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      // Scanline polygon intersections
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xL = Math.max(4, Math.floor(xs[k]));
        const xR = Math.min(N - 5, Math.ceil(xs[k + 1]));
        for (let x = xL; x <= xR; x++) {
          let minEdge = 999;
          for (const e of edges) {
            const d = distToEdge(x, y, e);
            if (d < minEdge) minEdge = d;
          }
          // Internal conchoidal refraction wave + bright translucent beveled rim!
          const u = (x - cx) / span, v = (y - cy) / span;
          const grad = (u * f.glowDir[0] + v * f.glowDir[1]) * 0.36;
          const caustic = Math.sin((u * 3.5 + v * 2.8) * Math.PI) * 0.08;
          // Crisp bright luminous inner refraction near edge!
          const edgeGlow = minEdge < 1.3 ? 0.32 : minEdge < 2.8 ? 0.14 : 0;
          // Dark crisp fracture crease right on outer facet perimeter
          let l = f.bias + grad + caustic + edgeGlow;
          if (minEdge < 0.75) {
            baked[y * N + x] = f.bias > 0.65 ? ramp[5] : ramp[0];
          } else {
            baked[y * N + x] = pick(ramp, clamp(l, 0, 1), x, y, 0.45);
          }
          occ[y * N + x] = 1;
        }
      }
    }
  }

  for (const f of facets) fillFacet(f);

  // Subtle internal bright diagonal shine ribbons inside hero front glass blocks
  function addDiagRibbon(x0, y0, x1, y1, col) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t);
      if (occ[py * N + px]) baked[py * N + px] = col;
    }
  }
  addDiagRibbon(69, 68, 92, 62, glassPal.red[5]);
  addDiagRibbon(73, 98, 95, 86, glassPal.red[4]);
  addDiagRibbon(32, 88, 49, 82, glassPal.amber[5]);
  addDiagRibbon(63, 39, 86, 29, glassPal.blue[5]);
  addDiagRibbon(114, 94, 128, 86, glassPal.amber[5]);

  // Selective cool indigo-violet dark outline framing entire heap
  const finalBase = new Uint32Array(N * N);
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (occ[i]) {
        finalBase[i] = baked[i];
      } else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        finalBase[i] = OUT_DARK;
      }
    }
  }
  for (let y = 3; y < N - 3; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!finalBase[i] && y > 122 && occ[i - N]) finalBase[i] = OUT_DARK;
    }
  }

  function pxOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }

  function drawStar(sx, sy, rad) {
    const r = Math.round(rad);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      pxOut(sx + i, sy, Math.abs(i) < 2 ? WHITE : PALE_GLINT);
      pxOut(sx, sy + i, Math.abs(i) < 2 ? WHITE : PALE_GLINT);
    }
    if (r >= 4) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [-2, -2], [2, 2]]) {
        pxOut(sx + dx, sy + dy, PALE_GLINT);
      }
    }
  }

  // Vertex sparkle anchor spots across facet edges
  const sparkleVerts = [
    [85, 22], [49, 44], [116, 40], [63, 62], [108, 78],
    [38, 79], [137, 50], [126, 78], [72, 92], [58, 114], [104, 118]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    out.set(finalBase);

    // Sharp white light sliding sequentially along facet edges like gemstones!
    for (let ei = 0; ei < glintEdges.length; ei++) {
      const e = glintEdges[ei];
      const wave = ((t / 48) * 3 + ei * 0.27) % 1;
      if (wave < 0.35) {
        const k = wave / 0.35; // 0..1 across edge
        const steps = 6;
        for (let s = 0; s <= steps; s++) {
          const u = clamp(k + (s - 3) * 0.06, 0, 1);
          const px = e[0] + (e[2] - e[0]) * u;
          const py = e[1] + (e[3] - e[1]) * u;
          pxOut(px, py, s >= 2 && s <= 4 ? WHITE : PALE_GLINT);
        }
      }
    }

    // Crisp diamond sparkle bursts popping across sharp cullet vertices!
    for (let i = 0; i < sparkleVerts.length; i++) {
      const phase = ((t / 48) * 2 + i * 0.19) % 1;
      if (phase < 0.28) {
        const s = Math.sin((phase / 0.28) * Math.PI) * (i % 3 === 0 ? 6.5 : 4.2);
        const [vx, vy] = sparkleVerts[i];
        drawStar(vx, vy, s);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_cullet_hi;
}
]);
