window.pixelBatch("8961-hi",[
function(){
const terr_coral_reef_lagoon_hi = (() => {
  // サンゴ礁の浅瀬 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const waterMask = new Uint8Array(N * N);
  const hexCache = {};

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(c1, c2, t) {
    const r1 = c1 & 255, g1 = (c1 >>> 8) & 255, b1 = (c1 >>> 16) & 255;
    return pack(
      Math.round(r1 + ((c2 & 255) - r1) * t),
      Math.round(g1 + (((c2 >>> 8) & 255) - g1) * t),
      Math.round(b1 + (((c2 >>> 16) & 255) - b1) * t)
    );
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
  function fbm(x, y) {
    return noise(x, y) * 0.6 + noise(x * 2.1 + 7.3, y * 2.1 - 3.1) * 0.28 + noise(x * 4.3 - 2.4, y * 4.3 + 5.2) * 0.12;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }
  function mkRamp(list) { return list.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const EARTH = mkRamp(["#2f1a1c", "#482924", "#643c2f", "#84533c", "#a7704d", "#c79164", "#dfaf7e"]);
  const SAND = mkRamp(["#9a7750", "#b89566", "#d2b17f", "#e6cc9a", "#f4e1b8", "#fbf0d2", "#fff9e8"]);
  const WATER = mkRamp(["#063242", "#094a5c", "#0e6a7c", "#148d9a", "#1eb0b4", "#3cccca", "#6ee2da", "#a6f2ea", "#d8fcf6"]);
  const GLASS = mkRamp(["#084052", "#0e6878", "#16929c", "#26bcc0", "#5ee0dc", "#a8f6f0"]);
  const PINK = mkRamp(["#4b1029", "#78183d", "#aa2454", "#d83e6e", "#f4648c", "#ff92ae", "#ffc4d2", "#ffe6ec"]);
  const ORNG = mkRamp(["#521a10", "#822b14", "#b44218", "#df641f", "#f68e2e", "#ffb84c", "#ffdc80", "#fff2ba"]);
  const PURP = mkRamp(["#281242", "#441e6d", "#66329a", "#8a4fc0", "#af74de", "#cea0f0", "#e6ccfa"]);
  const GOLD = mkRamp(["#4c2b0a", "#78460e", "#a86814", "#d48e1f", "#f0b434", "#ffd65c", "#ffea98", "#fff7cb"]);
  const KELP = mkRamp(["#0d321f", "#17522c", "#247638", "#3ca046", "#64c658", "#9ae474", "#ccf6a0"]);
  const ROCK = mkRamp(["#2b262e", "#443f48", "#625c64", "#847d82", "#a8a0a0", "#ccc4bc"]);

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function capsule(x0, y0, x1, y1, r0, r1, ramp, shadeBias = 0) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1.5;
    const xa = Math.floor(Math.min(x0, x1) - R), xb = Math.ceil(Math.max(x0, x1) + R);
    const ya = Math.floor(Math.min(y0, y1) - R), yb = Math.ceil(Math.max(y0, y1) + R);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        const r = r0 + (r1 - r0) * s;
        const d2 = (ex * ex + ey * ey) / (r * r);
        if (d2 > 1) continue;
        const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - d2);
        const pore = (hash(x, y) - 0.5) * 0.14;
        const l = clamp(0.22 + 0.72 * Math.max(0, -0.45 * nx - 0.58 * ny + 0.68 * nz) + s * 0.12 + pore + shadeBias, 0, 1);
        px(x, y, pick(ramp, l, x, y, 0.45));
      }
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) {
          dst[i] = layer[i];
        } else if (edgeColor) {
          let hit = false;
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { hit = true; break; }
          }
          if (hit) dst[i] = edgeColor;
        }
      }
    }
  }

  function brainCoral(dst, cx, cy, rx, ry, ramp, ridgeDark, ridgeLight) {
    part(dst, () => {
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) return 0;
        const z = Math.sqrt(1 - d2);
        const warp = fbm(x * 0.13 + cx * 0.3, y * 0.13 + cy * 0.2) * 3.8;
        const maze = Math.sin((x * 0.58 + y * 0.32 + warp) * 1.15);
        const light = clamp(0.18 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z), 0, 1);
        if (maze < -0.58) return ridgeDark;
        if (maze < -0.25) return pick(ramp, light * 0.65, x, y, 0.35);
        if (maze > 0.68 && light > 0.45) return ridgeLight;
        return pick(ramp, light + 0.08 + (hash(x, y) - 0.5) * 0.08, x, y, 0.45);
      });
    }, ramp[0], 1);
  }

  function stagCoral(dst, bx, by, scale, ramp, flip = 1) {
    part(dst, () => {
      const f = flip, s = scale;
      const branches = [
        [0, 0, -2 * f, -10, 3.8, 2.8],
        [-2 * f, -9, -9 * f, -19, 2.9, 1.9],
        [-8 * f, -18, -14 * f, -25, 2.1, 1.4],
        [-8 * f, -17, -6 * f, -26, 2.0, 1.3],
        [-1 * f, -10, 5 * f, -21, 3.0, 2.0],
        [4 * f, -19, 2 * f, -28, 2.1, 1.4],
        [5 * f, -20, 12 * f, -25, 2.0, 1.4],
        [1 * f, -6, 10 * f, -13, 2.6, 1.8],
        [10 * f, -13, 15 * f, -18, 1.9, 1.3],
        [-2 * f, -5, -10 * f, -11, 2.4, 1.7]
      ];
      for (const [x0, y0, x1, y1, r0, r1] of branches) {
        capsule(bx + x0 * s, by + y0 * s, bx + x1 * s, by + y1 * s, r0 * s, r1 * s, ramp, 0.04);
      }
      // Bright pale growing coral polyp tips
      const tips = [[-14 * f, -25], [-6 * f, -26], [2 * f, -28], [12 * f, -25], [15 * f, -18], [-10 * f, -11]];
      for (const [tx, ty] of tips) {
        oval(bx + tx * s, by + ty * s, 1.5 * s, 1.5 * s, ramp[ramp.length - 1]);
      }
    }, ramp[0], 1);
  }

  function tableCoral(dst, cx, cy, rx, ry, ramp) {
    part(dst, () => {
      capsule(cx, cy + 12, cx, cy + 2, 5.2, 4.4, ramp, -0.2);
      oval(cx, cy + 1.5, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy - 1.5) / ry;
        if (u * u + v * v > 1) return 0;
        const rim = Math.hypot(u, v);
        const ripple = Math.sin(rim * 11 + fbm(x * 0.16, y * 0.16) * 2.8) * 0.14;
        const l = clamp(0.18 + (v < 0 ? 0.25 : 0.45) - u * 0.14 + ripple + (rim > 0.85 ? 0.18 : 0), 0, 1);
        return pick(ramp, l * 0.72, x, y, 0.4);
      });
      oval(cx, cy, rx * 0.96, ry * 0.88, (x, y) => {
        const u = (x - cx) / (rx * 0.96), v = (y - cy) / (ry * 0.88);
        if (u * u + v * v > 1) return 0;
        const ang = Math.atan2(v, u), r = Math.hypot(u, v);
        const ridges = Math.sin(r * 16 + Math.sin(ang * 9) * 0.9) * 0.12;
        const bump = (hash(x, y) - 0.5) * 0.14;
        const l = clamp(0.68 - u * 0.22 - v * 0.2 + ridges + bump + (r > 0.82 ? 0.18 : 0), 0, 1);
        return pick(ramp, l, x, y, 0.4);
      });
    }, ramp[0], 1);
  }

  function starfish(dst, cx, cy, r, ang0, ramp) {
    part(dst, () => {
      for (let k = 0; k < 5; k++) {
        const ang = ang0 + k * TAU / 5;
        capsule(cx, cy, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.72, 2.7, 0.9, ramp, k === 1 || k === 2 ? 0.1 : -0.05);
      }
      oval(cx, cy, 2.6, 2.0, ramp[ramp.length - 2]);
      px(cx - 1, cy - 1, ramp[ramp.length - 1]);
    }, ramp[0], 1);
  }

  function drawStatic() {
    // 1. Thick cutaway sandstone & limestone island slab
    const slabOuter = [
      [14, 78], [26, 52], [58, 38], [104, 37], [136, 51], [150, 77],
      [150, 108], [135, 132], [101, 146], [62, 146], [28, 132], [14, 108]
    ];
    part(base, () => {
      poly(slabOuter, (x, y) => {
        const n = fbm(x * 0.08, y * 0.08);
        const strata = Math.sin((y + Math.sin(x * 0.06) * 5 + n * 4) * 0.38);
        const layerTint = strata < -0.55 ? -0.18 : strata > 0.65 ? 0.12 : 0;
        const grain = (hash(x, y) - 0.5) * 0.09;
        const side = clamp(0.68 - (x - 20) / 210 - (y - 76) / 96 + layerTint + grain, 0, 1);
        if (y > 122) return pick(EARTH, side * 0.76, x, y, 0.5);
        // Embedded tiny limestone pebbles along cutaway face
        if (hash(x >> 2, y >> 2) > 0.93 && y > 92 && y < 138) {
          return pick(ROCK, 0.45 + (hash(x, y) - 0.5) * 0.3, x, y, 0.3);
        }
        return pick(EARTH, side, x, y, 0.48);
      });
      // Translucent emerald cutaway water wall pane on the front edge
      const glassWall = [
        [28, 94], [62, 109], [103, 109], [136, 94],
        [136, 114], [103, 130], [62, 130], [28, 114]
      ];
      poly(glassWall, (x, y) => {
        const f = (y - 94) / 36;
        const ripple = Math.sin(x * 0.14 + f * 3) * 0.08;
        const light = clamp(0.84 - f * 0.68 + ripple + (y < 97 ? 0.16 : 0), 0, 1);
        return pick(GLASS, light, x, y, 0.45);
      });
      // Crisp bright horizontal mineral/sand strata lip underneath glass
      for (let x = 28; x <= 136; x++) {
        const bot = x < 62 ? 114 + (x - 28) * 16 / 34 : x > 103 ? 130 - (x - 103) * 16 / 33 : 130;
        const yb = Math.round(bot + Math.sin(x * 0.15) * 0.8);
        px(x, yb, EARTH[6]);
        px(x, yb + 1, EARTH[5]);
        px(x, yb + 2, EARTH[3]);
      }
      // Wet glossy specular reflections on vertical cutaway water pane
      for (const sx of [46, 50, 82, 85, 118]) {
        const top = sx < 62 ? 96 + (sx - 28) * 14 / 34 : sx > 103 ? 109 - (sx - 103) * 14 / 33 : 110;
        for (let dy = 0; dy < 16; dy++) {
          if (dy % 4 < 2) px(sx, Math.round(top + dy), GLASS[5]);
        }
      }
    }, rgb("#261520"), 2);

    // 2. Warm white sandy beach rim & lagoon outer shore
    const sandTop = [
      [14, 78], [26, 52], [58, 38], [104, 37], [136, 51], [150, 77],
      [139, 98], [104, 112], [60, 112], [25, 98]
    ];
    part(base, () => {
      poly(sandTop, (x, y) => {
        const n = fbm(x * 0.11, y * 0.11);
        const ripple = Math.sin(x * 0.15 + y * 0.25 + n * 2.4) * 0.08;
        const grain = (hash(x, y) - 0.5) * 0.08;
        const l = clamp(0.76 - (y - 38) / 145 - (x - 40) / 360 + ripple + grain, 0, 1);
        return pick(SAND, l, x, y, 0.4);
      });
    }, rgb("#6b4c32"), 1);

    // 3. Record crystal emerald lagoon water footprint (for animated caustics & fish)
    const poolPts = [
      [27, 77], [38, 56], [64, 45], [101, 45], [127, 56], [138, 76],
      [129, 94], [100, 105], [64, 105], [35, 94]
    ];
    cur = layer; layer.fill(0);
    poly(poolPts, rgb("#ffffff"));
    for (let i = 0; i < N * N; i++) if (layer[i]) waterMask[i] = 1;
    // Wet darkened sandy shoreline halo just outside the water
    for (let y = 38; y < 115; y++) {
      for (let x = 20; x < 146; x++) {
        const i = y * N + x;
        if (!waterMask[i] && base[i] && (waterMask[i - 2] || waterMask[i + 2] || waterMask[i - N * 2] || waterMask[i + N * 2])) {
          base[i] = mix(base[i], rgb("#8d6f4e"), 0.36);
        }
      }
    }

    // 4. Scallop shell & starfish perched on dry sand rims
    starfish(base, 23, 83, 6.5, 0.4, mkRamp(["#7a1c14", "#b83222", "#e85838", "#ff8c62", "#ffc49c"]));
    starfish(base, 141, 84, 5.2, 1.1, mkRamp(["#782442", "#c04068", "#f07290", "#ffb4c4"]));
    part(base, () => {
      oval(134, 62, 5.5, 4.2, (x, y) => {
        const ang = Math.atan2(y - 65, x - 134);
        const rib = Math.sin(ang * 14) > 0 ? 0.14 : -0.14;
        return pick(SAND, clamp(0.75 + rib, 0, 1), x, y, 0.25);
      });
    }, rgb("#8c6848"), 1);
    part(base, () => {
      oval(28, 63, 4.2, 3.0, mkRamp(["#b07888", "#e8b8c0", "#fff0f0"])[2]);
      px(29, 64, rgb("#b07888"));
      px(27, 62, rgb("#ffffff"));
    }, rgb("#78505e"), 1);
    // Small smooth lagoon rocks along edge
    part(base, () => {
      oval(124, 54, 7.5, 5, (x, y) => {
        const u = (x - 124) / 7.5, v = (y - 54) / 5;
        return pick(ROCK, clamp(0.65 - u * 0.3 - v * 0.35 + (hash(x, y) - 0.5) * 0.1, 0, 1), x, y, 0.35);
      });
    }, ROCK[0], 1);
    part(base, () => {
      oval(42, 52, 6, 4, (x, y) => {
        const u = (x - 42) / 6, v = (y - 52) / 4;
        return pick(ROCK, clamp(0.65 - u * 0.3 - v * 0.35 + (hash(x, y) - 0.5) * 0.1, 0, 1), x, y, 0.35);
      });
    }, ROCK[0], 1);

    // 5. Foreground coral & rock clusters prepared into a separate overlay canvas buffer
    // We split into static back corals (drawn under fish? Wait: corals sit on seafloor or rise above surface)
    // Putting lagoon corals into `coralTop` keeps fish swimming smoothly around & behind foreground reefs!
    const coralBack = new Uint32Array(N * N);
    const coralFront = new Uint32Array(N * N);

    stagCoral(coralBack, 49, 64, 1.05, PINK, -1);
    stagCoral(coralBack, 114, 62, 1.1, ORNG, 1);
    brainCoral(coralBack, 82, 51, 13.5, 9.2, GOLD, GOLD[0], GOLD[7]);
    brainCoral(coralBack, 61, 56, 8.2, 6.2, PURP, PURP[0], PURP[6]);
    brainCoral(coralBack, 102, 55, 7.0, 5.2, PINK, PINK[0], PINK[7]);

    brainCoral(coralFront, 45, 92, 12.2, 8.8, PURP, PURP[0], PURP[6]);
    stagCoral(coralFront, 108, 93, 0.96, PINK, 1);
    brainCoral(coralFront, 123, 94, 9.2, 6.8, ORNG, ORNG[0], ORNG[7]);
    tableCoral(coralFront, 79, 98, 16.5, 6.8, GOLD);

    return { coralBack, coralFront };
  }

  // Soft cast shadows beneath coral groups inside the water
  const { coralBack, coralFront } = drawStatic();

  // Precompute static lagoon water base depth field
  const depthMap = new Float32Array(N * N);
  const sandGlow = new Float32Array(N * N);
  for (let y = 40; y < 110; y++) {
    for (let x = 24; x < 142; x++) {
      const i = y * N + x;
      if (!waterMask[i]) continue;
      const dx = (x - 82) / 56, dy = (y - 75) / 31;
      const dist = Math.hypot(dx, dy);
      // Bright shallow sandy mounds underneath clear emerald water
      const s1 = Math.exp(-(((x - 66) / 18) ** 2 + ((y - 78) / 11) ** 2));
      const s2 = Math.exp(-(((x - 98) / 20) ** 2 + ((y - 73) / 10) ** 2));
      const shallowRim = dist > 0.72 ? (dist - 0.72) * 1.15 : 0;
      depthMap[i] = clamp(0.86 - dist * 0.56 + shallowRim, 0.08, 0.96);
      sandGlow[i] = clamp((s1 + s2) * 0.24, 0, 0.26);
    }
  }

  function drawFish(cx, cy, dir, bodyCol, stripeCol, finCol, tailWag) {
    // Soft translucent-look dark shadow below fish on sandy seafloor
    const shX = Math.round(cx), shY = Math.round(cy + 4);
    for (let j = -2; j <= 2; j++) {
      for (let i = -5; i <= 5; i++) {
        if ((i * i) / 25 + (j * j) / 4 > 1) continue;
        const idx = (shY + j) * N + (shX + i);
        if (waterMask[idx] && out[idx]) out[idx] = mix(out[idx], WATER[0], 0.42);
      }
    }
    const bx = Math.round(cx), by = Math.round(cy);
    for (let j = -3; j <= 3; j++) {
      for (let i = -5; i <= 5; i++) {
        if ((i * i) / 28 + (j * j) / 9 > 1) continue;
        const pxX = bx + i * dir, pxY = by + j;
        const idx = pxY * N + pxX;
        if (!waterMask[idx]) continue;
        let col = bodyCol;
        if (stripeCol && (i === 0 || i === 1 || i === -2)) col = stripeCol;
        if (j === -2 && i > -3 && i < 3) col = mix(col, finCol, 0.55);
        out[idx] = col;
      }
    }
    // Forked wagging tail
    for (let k = 1; k <= 4; k++) {
      const wag = Math.round(tailWag * (k / 4));
      for (let j = -Math.ceil(k * 0.75); j <= Math.ceil(k * 0.75); j++) {
        const pxX = bx - (5 + k) * dir, pxY = by + j + wag;
        const idx = pxY * N + pxX;
        if (waterMask[idx] && (Math.abs(j) >= k * 0.35 || k < 3)) out[idx] = finCol;
      }
    }
  }

  function drawKelp(bx, by, h, ph, a) {
    const c0 = KELP[1], c1 = KELP[3], c2 = KELP[5], cOut = KELP[0];
    for (let j = 0; j < h; j++) {
      const f = j / h;
      const sway = Math.sin(a + ph + f * 3.4) * (2.6 * f + 0.5);
      const x = Math.round(bx + sway), y = by - j;
      const w = Math.max(1, Math.round(2.6 * Math.sin(f * Math.PI * 0.85 + 0.25)));
      for (let dx = -w; dx <= w; dx++) {
        const idx = y * N + (x + dx);
        if (x + dx < 4 || x + dx > N - 5 || y < 4 || y > N - 5) continue;
        if (dx === -w || dx === w) out[idx] = cOut;
        else if (dx < 0 && f > 0.35) out[idx] = c2;
        else if (dx <= 0) out[idx] = c1;
        else out[idx] = c0;
      }
    }
  }

  const GLINTS = [
    [52, 68, 0.2], [74, 58, 1.5], [96, 65, 2.7], [116, 74, 3.8],
    [60, 82, 4.5], [88, 86, 5.4], [106, 80, 0.9], [78, 72, 2.1]
  ];
  const SPARKS = [[92, 69, 4], [58, 74, 18], [80, 84, 32], [114, 71, 41]];

  const fishBodyA = rgb("#083a4c"), fishStripeA = rgb("#166d80"), fishFinA = rgb("#2894a2");
  const fishBodyB = rgb("#0b4658"), fishStripeB = rgb("#f69032"), fishFinB = rgb("#fff0d4");
  const fishBodyC = rgb("#0a3e54"), fishStripeC = rgb("#ffd84c"), fishFinC = rgb("#5cc4d0");
  const glintA = rgb("#e6fffa"), glintB = rgb("#ffffff"), foamC = rgb("#e2fcf8"), foamS = rgb("#9ceee6");

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    out.set(base);

    // Animated clear emerald-turquoise water surface with caustic lattice
    for (let y = 44; y < 107; y++) {
      const sy = y * N;
      const wyA = Math.cos(y * 0.19 - a);
      const wyB = Math.sin(y * 0.13 + a * 2);
      for (let x = 26; x < 139; x++) {
        const i = sy + x;
        if (!waterMask[i]) continue;
        const c1 = Math.sin(x * 0.17 + a + wyA * 1.4);
        const c2 = Math.cos(x * 0.14 - a + wyB * 1.3);
        const caustic = (c1 * c2);
        const ridge = caustic > 0.56 ? (caustic - 0.56) * 0.42 : caustic * 0.08;
        const l = depthMap[i] + sandGlow[i] + ridge;
        out[i] = pick(WATER, clamp(l, 0, 1), x, y, 0.35);
      }
    }

    // Lapping soft white shore foam around inner lagoon perimeter
    for (let k = 0; k < 28; k++) {
      const ang = k * TAU / 28;
      const ph = Math.sin(a * 2 + k * 0.9);
      if (ph < -0.15) continue;
      const fx = Math.round(82 + Math.cos(ang) * (53 + ph * 1.4));
      const fy = Math.round(75 + Math.sin(ang) * (29 + ph * 1.1));
      for (let dx = -1; dx <= 1; dx++) {
        const idx = fy * N + fx + dx;
        if (waterMask[idx]) out[idx] = ph > 0.45 ? foamC : foamS;
      }
    }

    // Gently animated swimming reef fish silhouettes
    drawFish(
      80 + Math.cos(a + 0.4) * 24,
      74 + Math.sin(a + 0.4) * 10,
      -Math.sin(a + 0.4) >= 0 ? 1 : -1,
      fishBodyA, fishStripeA, fishFinA, Math.sin(a * 8) * 1.6
    );
    drawFish(
      88 + Math.cos(a + 2.8) * 20,
      81 + Math.sin(a + 2.8) * 8,
      -Math.sin(a + 2.8) >= 0 ? 1 : -1,
      fishBodyB, fishStripeB, fishFinB, Math.sin(a * 10 + 1.2) * 1.5
    );
    drawFish(
      68 + Math.cos(a * 2 + 1.1) * 12,
      67 + Math.sin(a * 2 + 1.1) * 6,
      -Math.sin(a * 2 + 1.1) >= 0 ? 1 : -1,
      fishBodyC, fishStripeC, fishFinC, Math.sin(a * 12 + 2.1) * 1.4
    );

    // Subtle animated surface wave crest glints over water & fish
    for (const [gx, gy, ph] of GLINTS) {
      const s = Math.sin(a * 2 + ph);
      if (s > 0.15) {
        const sx = Math.round(gx + Math.cos(a + ph) * 3.0);
        const sy = Math.round(gy + Math.sin(a + ph * 1.4) * 0.8);
        const len = s > 0.68 ? 4 : 2;
        for (let dx = -len; dx <= len; dx++) {
          const idx = sy * N + sx + dx;
          if (waterMask[idx]) out[idx] = Math.abs(dx) < 2 ? glintB : glintA;
        }
      }
    }

    // Back reef corals sitting behind middle fish lanes
    for (let i = 0; i < N * N; i++) if (coralBack[i]) out[i] = coralBack[i];

    // Swaying lush green underwater kelp fronds framing lagoon sides
    drawKelp(35, 81, 22, 0.0, a);
    drawKelp(40, 84, 17, 1.3, a);
    drawKelp(126, 80, 21, 2.2, a);
    drawKelp(131, 83, 15, 3.6, a);
    drawKelp(62, 54, 12, 1.0, a);

    // Foreground coral reef shelf overlapping pool front
    for (let i = 0; i < N * N; i++) if (coralFront[i]) out[i] = coralFront[i];

    // Crisp twinkling water crest star sparkles
    for (const [sx, sy, at] of SPARKS) {
      const u = (t - at + 48) % 48;
      if (u < 8) {
        const r = [0, 1, 2, 4, 3, 2, 1, 0][u];
        out[sy * N + sx] = glintB;
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.6 ? glintA : glintB;
          out[sy * N + sx - k] = col;
          out[sy * N + sx + k] = col;
          out[(sy - k) * N + sx] = col;
          out[(sy + k) * N + sx] = col;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_coral_reef_lagoon_hi;
},
function(){
const terr_waterfall_cliff_hi = (() => {
  // 滝の崖 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const poolMask = new Uint8Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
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
  function fbm(x, y) {
    return noise(x, y) * 0.58 + noise(x * 2.05 + 4.1, y * 2.05 - 2.3) * 0.28 + noise(x * 4.2 - 1.9, y * 4.2 + 6.4) * 0.14;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.45) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  const ROCK = mkRamp(["#171824", "#242636", "#35394e", "#4b516b", "#646d8c", "#828dad", "#a4b0cc", "#c6d2e8"]);
  const MOSS = mkRamp(["#0f2d1b", "#184626", "#236432", "#35883d", "#54ae48", "#7ed058", "#afe872", "#d8f89c"]);
  const WATER = mkRamp(["#0e3068", "#164894", "#2068c2", "#348ce0", "#58b4f4", "#8cd8ff", "#c4f0ff", "#e8fbff", "#ffffff"]);
  const WOOD = mkRamp(["#2c1812", "#4a2a1c", "#6e3f28", "#945a38"]);

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, col);
      else oval(x, y, w * 0.5, w * 0.5, col);
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (edgeColor) {
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
              dst[i] = edgeColor; break;
            }
          }
        }
      }
    }
  }

  function pineTree(dst, cx, by, h) {
    part(dst, () => {
      // Trunk with bark highlight
      for (let y = by - 9; y <= by; y++) {
        for (let x = cx - 2; x <= cx + 2; x++) {
          px(x, y, pick(WOOD, clamp(0.65 - (x - cx) * 0.2, 0, 1), x, y, 0.25));
        }
      }
      // Four tiered evergreen needle boughs
      for (let tier = 0; tier < 4; tier++) {
        const ty = by - h + tier * Math.round(h * 0.2);
        const hw = 7 + tier * 3.8;
        const bh = 10 + tier * 1.4;
        poly([[cx, ty], [cx + hw, ty + bh], [cx + hw * 0.45, ty + bh - 1.5], [cx, ty + bh + 1.5], [cx - hw * 0.45, ty + bh - 1.5], [cx - hw, ty + bh]], (x, y) => {
          const needles = (hash(x, y) - 0.5) * 0.16;
          const boughEdge = y > ty + bh - 2.5 ? -0.18 : 0;
          const l = clamp(0.76 - (x - cx) / (hw * 1.8) - (y - ty) / (bh * 2.2) + needles + boughEdge, 0, 1);
          return pick(MOSS, l, x, y, 0.42);
        });
      }
    }, MOSS[0], 1);
  }

  function rockBoulder(dst, cx, cy, rx, ry, mossyTop = true) {
    part(dst, () => {
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) return 0;
        const crag = fbm(x * 0.18 + cx * 0.1, y * 0.18) * 0.26 - 0.1;
        const grain = (hash(x, y) - 0.5) * 0.08;
        if (mossyTop && v < -0.25 + Math.sin(x * 0.4) * 0.18) {
          return pick(MOSS, clamp(0.66 - u * 0.28 - v * 0.35 + grain, 0, 1), x, y, 0.35);
        }
        return pick(ROCK, clamp(0.62 - u * 0.32 - v * 0.38 + crag + grain, 0, 1), x, y, 0.42);
      });
    }, ROCK[0], 1);
  }

  // 1. Lower rocky slab diorama base
  part(base, () => {
    poly([
      [16, 102], [32, 86], [132, 86], [148, 102],
      [146, 124], [122, 141], [82, 149], [42, 141], [18, 124]
    ], (x, y) => {
      const n = fbm(x * 0.09, y * 0.09);
      const strata = Math.sin((y + n * 6) * 0.42) < -0.45 ? -0.16 : 0.06;
      const facet = ((x * 2 + y * 3) % 19) < 5 ? -0.07 : 0.04;
      const l = clamp(0.56 - (x - 24) / 230 - (y - 96) / 86 + strata + facet + (hash(x, y) - 0.5) * 0.08, 0, 1);
      return pick(ROCK, l, x, y, 0.48);
    });
  }, rgb("#151422"), 2);

  // 2. Tall dramatic basalt cliff wall behind waterfall
  part(base, () => {
    poly([
      [21, 47], [42, 31], [122, 31], [143, 47],
      [143, 100], [122, 111], [42, 111], [21, 99]
    ], (x, y) => {
      // Wet darkened stone zone right next to the plunging waterfall
      const wet = Math.exp(-(((x - 82) / 30) ** 2)) * -0.22;
      const n = fbm(x * 0.085, y * 0.065);
      const colCrag = Math.sin(x * 0.24 + n * 3.8) * 0.16;
      const ledge = ((y + Math.round(n * 8)) % 19) < 2 ? -0.18 : ((y + Math.round(n * 8)) % 19) < 4 ? 0.10 : 0;
      const grain = (hash(x, y) - 0.5) * 0.07;
      const l = clamp(0.54 - (x - 28) / 210 - (y - 34) / 145 + colCrag + ledge + wet + grain, 0, 1);
      return pick(ROCK, l, x, y, 0.45);
    });
    // Vertical fracture crevices & bevelled lit ridges
    const cracks = [
      [34, 52, 36, 94], [47, 56, 45, 104], [55, 55, 56, 103],
      [108, 55, 107, 104], [118, 56, 120, 102], [131, 53, 128, 95]
    ];
    for (const [x0, y0, x1, y1] of cracks) {
      line(x0, y0, x1, y1, ROCK[0], 1.5);
      line(x0 - 2, y0 + 1, x1 - 2, y1 - 3, ROCK[5], 1);
    }
  }, rgb("#151422"), 2);

  // 3. Plunge pool mask
  const poolPts = [
    [25, 103], [44, 93], [119, 93], [139, 103],
    [136, 118], [110, 132], [82, 137], [54, 132], [28, 118]
  ];
  cur = layer; layer.fill(0);
  poly(poolPts, rgb("#ffffff"));
  for (let i = 0; i < N * N; i++) if (layer[i]) poolMask[i] = 1;

  // 4. Lush mossy upper cliff plateau & draping vine/moss curtains
  part(base, () => {
    poly([
      [18, 46], [42, 27], [68, 25], [96, 25], [122, 27], [146, 46],
      [142, 59], [119, 66], [103, 59], [61, 59], [45, 66], [22, 59]
    ], (x, y) => {
      const n = fbm(x * 0.14, y * 0.14);
      const blade = (hash(x, y) - 0.5) * 0.12;
      const rim = y > 57 ? -0.14 : 0;
      const l = clamp(0.76 - (x - 24) / 210 - (y - 28) / 76 + (n - 0.5) * 0.2 + blade + rim, 0, 1);
      return pick(MOSS, l, x, y, 0.44);
    });
    // Hanging organic moss drapes cascading down upper rock shelves
    const drapes = [
      [29, 57, 13], [36, 61, 17], [46, 62, 14], [54, 59, 11],
      [109, 59, 12], [118, 63, 18], [129, 60, 15], [136, 56, 12],
      [40, 82, 9], [123, 81, 11]
    ];
    for (const [mx, my, mh] of drapes) {
      for (let j = 0; j < mh; j++) {
        const w = Math.max(1, Math.round(3.2 * (1 - j / (mh + 3)) + Math.sin(j * 0.9) * 0.6));
        for (let dx = -w; dx <= w; dx++) {
          const l = clamp(0.32 + (j < 4 ? 0.25 : 0) - dx * 0.12 + (hash(mx + dx, my + j) - 0.5) * 0.18, 0, 1);
          px(mx + dx, my + j, pick(MOSS, l, mx + dx, my + j, 0.35));
        }
      }
    }
  }, MOSS[0], 1);

  // Tiny cliff-top flowers on mossy grass
  for (const [fx, fy, c] of [[50, 40, "#fff49c"], [53, 42, "#ff92b0"], [110, 41, "#ffffff"], [115, 39, "#ffd84c"], [46, 48, "#ffffff"]]) {
    px(fx, fy, rgb(c)); px(fx + 1, fy, rgb(c)); px(fx, fy + 1, MOSS[6]);
  }

  // Mossy boulders framing waterfall lip
  rockBoulder(base, 57, 56, 7.5, 5.2, true);
  rockBoulder(base, 107, 56, 7.8, 5.4, true);

  // Upper evergreen pines flanking the river head
  pineTree(base, 36, 44, 28);
  pineTree(base, 127, 45, 25);

  // Foreground boulders framing plunge pool (stored in overlay to sit in front of ripples)
  const foreRocks = new Uint32Array(N * N);
  rockBoulder(foreRocks, 34, 114, 11.5, 8.8, true);
  rockBoulder(foreRocks, 130, 113, 10.5, 8.0, true);
  rockBoulder(foreRocks, 45, 123, 6.2, 4.6, false);
  rockBoulder(foreRocks, 118, 122, 5.8, 4.2, false);

  // Precompute upper river mask
  const riverMask = new Uint8Array(N * N);
  cur = layer; layer.fill(0);
  poly([[65, 25], [99, 25], [103, 38], [105, 49], [101, 58], [63, 58], [59, 49], [61, 38]], rgb("#ffffff"));
  for (let i = 0; i < N * N; i++) if (layer[i]) riverMask[i] = 1;

  // Waterfall stream band coordinates
  const wfX0 = 62, wfX1 = 102, wfY0 = 56, wfY1 = 108;
  const colSpeed = new Uint8Array(N);
  const colPhase = new Float32Array(N);
  for (let x = wfX0; x <= wfX1; x++) {
    colSpeed[x] = (x % 5 === 0 || x % 7 === 0) ? 4 : (x % 2 === 0 ? 3 : 2);
    colPhase[x] = hash(x, 19) * 32;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    out.set(base);

    // Animated plunge pool water with concentric rings expanding outward
    for (let y = 92; y < 138; y++) {
      const sy = y * N;
      for (let x = 24; x < 140; x++) {
        const i = sy + x;
        if (!poolMask[i]) continue;
        const d = Math.hypot((x - 82) / 48, (y - 112) / 22);
        const wave = Math.sin(d * 18 - a * 4) * 0.14;
        const shimmer = Math.sin(x * 0.25 + y * 0.35 - a * 2) * 0.06;
        out[i] = pick(WATER, clamp(0.56 - d * 0.34 + wave + shimmer, 0.06, 0.85), x, y, 0.4);
      }
    }

    // Animated upper stream curving gently toward cliff lip
    for (let y = 25; y <= 58; y++) {
      const sy = y * N;
      const riverCenter = 82 + Math.sin(y * 0.13) * 3.5;
      for (let x = 58; x <= 106; x++) {
        const i = sy + x;
        if (!riverMask[i]) continue;
        const edge = Math.abs(x - riverCenter) / 18;
        const flow = ((y - t * 1.4 + 96) % 12) < 4 ? 0.18 : 0;
        const streak = Math.sin(x * 0.45) * 0.06;
        out[i] = pick(WATER, clamp(0.58 - edge * 0.26 + flow + streak, 0.15, 0.96), x, y, 0.35);
      }
    }

    // Main energetic multi-band cascading waterfall curtain
    for (let x = wfX0; x <= wfX1; x++) {
      const edgeDist = Math.min(x - wfX0, wfX1 - x);
      const isEdge = edgeDist <= 2;
      const isCoreStreak = edgeDist === 7 || edgeDist === 13 || edgeDist === 20 || edgeDist === 27 || edgeDist === 33;
      const spd = colSpeed[x];
      const ph0 = colPhase[x];
      for (let y = wfY0; y <= wfY1; y++) {
        // Subtle organic vertical taper & bow at bottom splash
        const fy = (y - wfY0) / (wfY1 - wfY0);
        const mod = ((y - t * spd + Math.round(ph0) + 240) % 24);
        let l = 0.46;
        if (y <= wfY0 + 5) {
          l = mod < 12 ? 0.98 : 0.72;
        } else if (isEdge) {
          l = mod < 8 ? 0.96 : 0.36;
        } else if (isCoreStreak && mod < 11) {
          l = 0.94;
        } else if (mod < 4) {
          l = 0.95;
        } else if (mod < 9) {
          l = 0.74;
        } else if (mod > 17) {
          l = 0.30;
        } else {
          l = 0.50 + Math.sin(x * 0.5 + fy * 3) * 0.08;
        }
        // Bottom mist brightening where water slams plunge pool
        if (fy > 0.80) l += (fy - 0.80) * 1.9;
        const c = pick(WATER, clamp(l, 0, 1), x, y, 0.25);
        out[y * N + x] = c;
      }
      // Curved foamy crest lip across waterfall top
      out[wfY0 * N + x] = (x + t) % 5 < 3 ? WATER[8] : WATER[6];
      out[(wfY0 + 1) * N + x] = WATER[7];
      out[(wfY0 + 2) * N + x] = (x - t + 96) % 6 < 3 ? WATER[8] : WATER[5];
    }
    // Crisp blue-indigo selective outline along outer waterfall sides
    for (let y = wfY0 + 2; y <= wfY1 - 2; y++) {
      out[y * N + wfX0 - 1] = WATER[1];
      out[y * N + wfX1 + 1] = WATER[1];
    }

    // Expanding crisp white ripple arcs in plunge pool
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48;
      const rx = 18 + p * 34;
      const ry = 5 + p * 12;
      const col = p < 0.45 ? WATER[8] : p < 0.75 ? WATER[6] : WATER[4];
      const steps = 64;
      for (let i = 0; i < steps; i++) {
        const th = i * TAU / steps;
        if (Math.sin(th) < -0.3) continue;
        const sx = Math.round(82 + Math.cos(th) * rx);
        const sy = Math.round(108 + Math.sin(th) * ry);
        const idx = sy * N + sx;
        if (poolMask[idx] && (i % 4 !== 0)) out[idx] = col;
      }
    }

    // Churning multi-puff foam clouds & popping mist bubbles at waterfall base
    const puffs = [
      [62, 107, 8.5, 5.2, 0.0], [72, 109, 10.5, 6.2, 1.3], [82, 110, 11.2, 6.6, 2.6],
      [92, 109, 10.0, 6.0, 3.8], [102, 107, 8.2, 5.0, 5.1], [67, 114, 6.4, 3.8, 1.9],
      [97, 114, 6.8, 4.0, 4.2], [82, 115, 7.6, 4.4, 0.7]
    ];
    for (const [bx, by, rx, ry, ph] of puffs) {
      const grow = 1 + Math.sin(a * 4 + ph) * 0.16;
      const rX = rx * grow, rY = ry * grow;
      for (let y = Math.floor(by - rY); y <= Math.ceil(by + rY); y++) {
        const v = (y - by) / rY;
        if (Math.abs(v) > 1) continue;
        const hw = rX * Math.sqrt(1 - v * v);
        for (let x = Math.floor(bx - hw); x <= Math.ceil(bx + hw); x++) {
          const idx = y * N + x;
          if (y < 94 || y > 136) continue;
          const u = (x - bx) / rX;
          out[idx] = v < -0.15 ? WATER[8] : (u * u + v * v < 0.55 ? WATER[7] : WATER[5]);
        }
      }
    }

    // Energetic splashing spray droplets leaping outward from foam cloud
    for (let i = 0; i < 18; i++) {
      const u = ((t * 2 + i * 5) % 24) / 24;
      const side = i % 2 === 0 ? -1 : 1;
      const sx = Math.round(82 + side * (16 + u * 26 + (i % 4) * 3));
      const sy = Math.round(107 - Math.sin(u * Math.PI) * (10 + (i % 5) * 2.8));
      const c = u < 0.45 ? WATER[8] : WATER[6];
      if (sx > 18 && sx < 146 && sy > 78 && sy < 134) {
        out[sy * N + sx] = c;
        if (i % 3 === 0) out[sy * N + sx + 1] = WATER[7];
      }
    }

    // Foreground mossy boulders framing the pool edges
    for (let i = 0; i < N * N; i++) if (foreRocks[i]) out[i] = foreRocks[i];

    // Swaying riverside ferns along foreground base
    const sway = Math.round(Math.sin(a) * 1.8);
    for (const [fx, fy, dir] of [[49, 133, -1], [53, 136, 1], [112, 133, 1], [116, 130, -1]]) {
      for (let j = 0; j < 11; j++) {
        const f = j / 11;
        const lx = Math.round(fx + dir * j * 0.65 + sway * f);
        const ly = Math.round(fy - j * 0.9);
        out[ly * N + lx] = j > 6 ? MOSS[6] : MOSS[3];
        out[ly * N + lx + dir] = MOSS[2];
        if (j % 3 === 1) out[(ly - 1) * N + lx] = MOSS[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_waterfall_cliff_hi;
},
function(){
const terr_stepping_stones_hi = (() => {
  // 小川の飛び石 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const brookMask = new Uint8Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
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
  function fbm(x, y) {
    return noise(x, y) * 0.58 + noise(x * 2.1 + 3.4, y * 2.1 - 5.1) * 0.28 + noise(x * 4.1 - 1.2, y * 4.1 + 4.3) * 0.14;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.45) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  const DIRT = mkRamp(["#331d19", "#4f2f21", "#6d442b", "#8d5b38", "#ad774a", "#c99460", "#e0b07a"]);
  const GRASS = mkRamp(["#11361c", "#1b5426", "#2a7632", "#429c3e", "#66c04c", "#92de5e", "#c2f27a", "#e4fca4"]);
  const PATH = mkRamp(["#7a5436", "#9c7048", "#bd9060", "#d8b27c", "#ecd09c", "#f8e8c2"]);
  const BROOK = mkRamp(["#0e3c72", "#185ca4", "#2682cc", "#44ace8", "#74cdf8", "#ace8ff", "#d8f8ff", "#ffffff"]);
  const STONE = mkRamp(["#2c2e3e", "#44485c", "#5f647c", "#7e849e", "#a0a8c0", "#c4cce0", "#e2e8f6", "#f6f8ff"]);
  const REED = mkRamp(["#281812", "#4a2818", "#703c20", "#965830"]);

  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (edgeColor) {
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
              dst[i] = edgeColor; break;
            }
          }
        }
      }
    }
  }

  // 1. Cutaway soil diorama block with embedded roots & pebbles
  part(base, () => {
    poly([
      [14, 78], [30, 50], [64, 37], [104, 37], [136, 51], [150, 79],
      [149, 111], [132, 134], [99, 146], [58, 146], [26, 132], [14, 108]
    ], (x, y) => {
      const n = fbm(x * 0.1, y * 0.1);
      const grain = (hash(x, y) - 0.5) * 0.1;
      // Scattered smooth soil pebbles
      if (y > 96 && y < 140 && hash(x >> 2, y >> 2) > 0.91) {
        return pick(STONE, clamp(0.45 + (hash(x, y) - 0.5) * 0.35, 0, 1), x, y, 0.3);
      }
      const l = clamp(0.62 - (x - 20) / 220 - (y - 84) / 90 + (n - 0.5) * 0.22 + grain, 0, 1);
      return pick(DIRT, l, x, y, 0.48);
    });
    // Translucent blue brook cutaway slice on front-left wall
    poly([[26, 104], [54, 115], [70, 117], [70, 133], [50, 131], [26, 120]], (x, y) => {
      const f = (y - 104) / 29;
      return pick(BROOK, clamp(0.68 - f * 0.52 + Math.sin(x * 0.25) * 0.06, 0, 1), x, y, 0.4);
    });
  }, rgb("#22141a"), 2);

  // 2. Lush sunlit meadow grass plateau with dirt footpaths approaching brook
  part(base, () => {
    poly([
      [14, 78], [30, 50], [64, 37], [104, 37], [136, 51], [150, 79],
      [135, 101], [100, 115], [60, 115], [27, 101]
    ], (x, y) => {
      const n = fbm(x * 0.12, y * 0.12);
      const tuft = (hash(x, y) - 0.5) * 0.14;
      const rim = y > 102 ? -0.14 : 0;
      return pick(GRASS, clamp(0.76 - (x - 22) / 240 - (y - 40) / 140 + (n - 0.5) * 0.24 + tuft + rim, 0, 1), x, y, 0.45);
    });
    // Overhanging grass sod lip dangling slightly along front earth wall
    for (let x = 20; x <= 144; x++) {
      const edgeY = x < 60 ? 101 + (x - 27) * 14 / 33 : x > 100 ? 115 - (x - 100) * 14 / 35 : 115;
      if (x < 27 || x > 135) continue;
      const hang = 2 + Math.floor(noise(x * 0.28, 3.1) * 5.2);
      for (let dy = 0; dy < hang; dy++) {
        px(x, Math.round(edgeY + dy), dy === hang - 1 ? GRASS[0] : dy < 2 ? GRASS[4] : GRASS[2]);
      }
    }
    // Warm dirt footpaths leading up to the stepping stones from top-left and bottom-right
    poly([[30, 58], [52, 48], [67, 60], [43, 73]], (x, y) => {
      const grain = (hash(x, y) - 0.5) * 0.14;
      return pick(PATH, clamp(0.72 - (y - 50) / 56 + grain, 0, 1), x, y, 0.4);
    });
    poly([[102, 88], [126, 77], [137, 94], [112, 108]], (x, y) => {
      const grain = (hash(x, y) - 0.5) * 0.14;
      return pick(PATH, clamp(0.68 - (y - 78) / 58 + grain, 0, 1), x, y, 0.4);
    });
  }, GRASS[0], 1);

  // 3. Winding diagonal crystal brook mask
  const brookPts = [
    [88, 37], [124, 45], [114, 66], [96, 89], [77, 114], [38, 107], [46, 87], [63, 64], [74, 48]
  ];
  cur = layer; layer.fill(0);
  poly(brookPts, rgb("#ffffff"));
  for (let i = 0; i < N * N; i++) if (layer[i]) brookMask[i] = 1;

  // Dark wet shoreline earth border rim hugging the brook
  for (let y = 37; y < 118; y++) {
    for (let x = 32; x < 130; x++) {
      const i = y * N + x;
      if (!brookMask[i] && base[i] && (brookMask[i - 1] || brookMask[i + 1] || brookMask[i - N] || brookMask[i + N] || brookMask[i - N * 2] || brookMask[i + N * 2])) {
        base[i] = DIRT[2];
      }
    }
  }

  // Smooth riverbank pebbles along water edges
  const bankPebbles = [
    [43, 83, 5.2, 3.6], [115, 68, 5.8, 4.0], [34, 96, 4.2, 3.0],
    [91, 109, 4.8, 3.2], [72, 46, 4.5, 3.2], [121, 52, 4.0, 2.8]
  ];
  for (const [rx0, ry0, rrx, rry] of bankPebbles) {
    part(base, () => {
      oval(rx0, ry0, rrx, rry, (x, y) => {
        const u = (x - rx0) / rrx, v = (y - ry0) / rry;
        return pick(STONE, clamp(0.68 - u * 0.25 - v * 0.35 + (hash(x, y) - 0.5) * 0.1, 0, 1), x, y, 0.35);
      });
    }, STONE[0], 1);
  }

  // Pre-rendered layer for the 3 iconic flat rounded stepping stones
  const MOSS_DOT = GRASS[4];
  const stonesBuf = new Uint32Array(N * N);
  const stoneSpecs = [
    { cx: 59, cy: 70, rx: 12.6, ry: 8.8, ph: 0 },
    { cx: 81, cy: 80, rx: 13.8, ry: 9.6, ph: 16 },
    { cx: 103, cy: 90, rx: 12.2, ry: 8.5, ph: 32 }
  ];
  for (const st of stoneSpecs) {
    part(stonesBuf, () => {
      // Wet darkened rock base wall submerged slightly in brook
      oval(st.cx, st.cy + 4.5, st.rx, st.ry, STONE[0]);
      oval(st.cx, st.cy + 3.2, st.rx, st.ry * 0.94, (x, y) => pick(STONE.slice(0, 4), clamp(0.55 - (x - st.cx) / 24, 0, 1), x, y, 0.3));
      // Sunlit flat top face with organic stone grain & tiny lichen specks
      oval(st.cx, st.cy, st.rx, st.ry * 0.88, (x, y) => {
        const u = (x - st.cx) / st.rx, v = (y - st.cy) / (st.ry * 0.88);
        const rim = Math.hypot(u, v);
        const n = fbm(x * 0.22 + st.cx, y * 0.22);
        const speck = (hash(x, y) - 0.5) * 0.12;
        if (rim > 0.78 && v > 0.15) return STONE[2];
        // Subtle moss fleck tucked on damp outer edge
        if (u < -0.62 && v > 0.2 && n > 0.56) return MOSS_DOT;
        const l = clamp(0.76 - u * 0.2 - v * 0.28 + (n - 0.5) * 0.18 + speck, 0, 1);
        return pick(STONE.slice(2), l, x, y, 0.35);
      });
      // Crisp bright bevel glint along top-left rim
      for (let k = -4; k <= 3; k++) {
        px(st.cx + k - 2, st.cy - Math.round(st.ry * 0.62), STONE[7]);
      }
    }, rgb("#1c2238"), 1);
  }

  // Underwater pebble coordinates visible through clear brook water
  const subPebbles = [
    [88, 52, 3.2, 2.2], [103, 56, 4.0, 2.6], [70, 92, 3.8, 2.4],
    [56, 98, 4.2, 2.8], [92, 69, 3.0, 2.0], [67, 59, 3.0, 2.0]
  ];

  // Static tiny meadow flowers around the grassy banks
  const FLOWERS = [
    [25, 74, "#ffffff", "#ffe45c", 0], [32, 68, "#ff90b4", "#fff8d4", 1.2],
    [125, 62, "#ffe45c", "#d67a18", 2.4], [122, 100, "#94ccff", "#ffffff", 3.6],
    [29, 88, "#ffffff", "#ffe45c", 4.8], [134, 83, "#ffb0cc", "#fff8d4", 0.6],
    [51, 49, "#ffe45c", "#ffffff", 2.0], [104, 105, "#ffffff", "#ffe45c", 3.1]
  ];

  // Precompute swaying reeds/cattails bank positions
  const REEDS = [[34, 57, 25, 0.0], [40, 52, 20, 0.8], [129, 64, 24, 1.9], [136, 70, 19, 3.0]];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    out.set(base);

    // Animated clear blue brook water flowing diagonally top-right to front-left
    for (let y = 37; y < 115; y++) {
      const sy = y * N;
      for (let x = 36; x < 126; x++) {
        const i = sy + x;
        if (!brookMask[i]) continue;
        // Distance to edges makes shallower banks brighter cyan
        const flowCoord = (x + y * 1.35 - t * 1.7 + 240);
        const streak = Math.sin(flowCoord * 0.36 + Math.sin(x * 0.14 - y * 0.12) * 1.4);
        const caustic = Math.cos((x * 0.25 - y * 0.22 + a) * 1.2) * 0.08;
        const l = 0.56 + (streak > 0.52 ? 0.22 : streak < -0.55 ? -0.14 : 0) + caustic;
        out[i] = pick(BROOK, clamp(l, 0.12, 0.92), x, y, 0.38);
      }
    }

    // Submerged pebbles shimmering softly beneath clear water
    for (const [px0, py0, rx, ry] of subPebbles) {
      for (let y = Math.floor(py0 - ry); y <= Math.ceil(py0 + ry); y++) {
        for (let x = Math.floor(px0 - rx); x <= Math.ceil(px0 + rx); x++) {
          if (((x - px0) / rx) ** 2 + ((y - py0) / ry) ** 2 <= 1 && brookMask[y * N + x]) {
            out[y * N + x] = y < py0 ? BROOK[3] : BROOK[1];
          }
        }
      }
    }

    // Flowing bright white water ribbon lines sweeping past stones
    for (let i = 0; i < 12; i++) {
      const f = ((t + i * 4) % 48) / 48;
      const sy = 40 + f * 69;
      const sx = 106 - f * 52 + Math.sin(i * 2.1) * 11;
      for (let s = 0; s < 9; s++) {
        const rx = Math.round(sx - s * 0.72);
        const ry = Math.round(sy + s * 0.95);
        const idx = ry * N + rx;
        if (brookMask[idx]) {
          out[idx] = s < 4 ? BROOK[7] : BROOK[5];
          if (s < 3 && brookMask[idx + 1]) out[idx + 1] = BROOK[6];
        }
      }
    }

    // Expanding concentric white ripples wrapping around each stepping stone
    for (const st of stoneSpecs) {
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        const p = ((t + st.ph + rIdx * 24) % 48) / 48;
        const grow = p * 7.5;
        const col = p < 0.45 ? BROOK[7] : BROOK[5];
        const steps = 44;
        for (let k = 0; k < steps; k++) {
          const th = k * TAU / steps;
          if (k % 5 === 0) continue;
          const sx = Math.round(st.cx + Math.cos(th) * (st.rx + 1.8 + grow));
          const sy = Math.round(st.cy + 3.0 + Math.sin(th) * (st.ry + 1.2 + grow * 0.65));
          const idx = sy * N + sx;
          if (brookMask[idx]) out[idx] = col;
        }
      }
    }

    // Place the 3 flat beveled stepping stones on top of brook & ripples
    for (let i = 0; i < N * N; i++) if (stonesBuf[i]) out[i] = stonesBuf[i];

    // Tiny swaying wildflowers on meadow banks
    for (const [fx, fy, petal, center, ph] of FLOWERS) {
      const fsw = Math.round(Math.sin(a + ph) * 1.1);
      const pc = rgb(petal), cc = rgb(center);
      out[(fy + 2) * N + fx] = GRASS[1];
      out[(fy + 1) * N + fx + fsw] = GRASS[3];
      out[fy * N + fx + fsw] = cc;
      out[fy * N + fx + fsw - 1] = pc; out[fy * N + fx + fsw + 1] = pc;
      out[(fy - 1) * N + fx + fsw] = pc; out[(fy + 1) * N + fx + fsw] = pc;
    }

    // Swaying riverbank reeds & brown cattail plumes
    for (const [rx, ry, h, ph] of REEDS) {
      for (let j = 0; j < h; j++) {
        const f = j / h;
        const bend = Math.round(Math.sin(a + ph) * f * f * 3.4);
        const cx = rx + bend, cy = ry - j;
        out[cy * N + cx - 1] = GRASS[0];
        out[cy * N + cx] = j > h * 0.6 ? GRASS[5] : GRASS[3];
        out[cy * N + cx + 1] = GRASS[2];
        if (j >= h - 7 && j <= h - 2) {
          for (let dx = -1; dx <= 2; dx++) {
            out[cy * N + cx + dx] = dx < 1 ? REED[3] : REED[1];
          }
        }
      }
    }

    // Crisp sparkles winking across the clear stream
    for (const [sx, sy, at] of [[96, 51, 6], [68, 86, 22], [53, 99, 36]]) {
      const u = (t - at + 48) % 48;
      if (u < 7) {
        const r = [0, 1, 2, 3, 2, 1, 0][u];
        out[sy * N + sx] = BROOK[7];
        for (let k = 1; k <= r; k++) {
          const c = k === r ? BROOK[5] : BROOK[7];
          out[sy * N + sx - k] = c; out[sy * N + sx + k] = c;
          out[(sy - k) * N + sx] = c; out[(sy + k) * N + sx] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_stepping_stones_hi;
},
function(){
const terr_ice_floe_hi = (() => {
  // 浮かぶ流氷 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const seaSide = new Uint32Array(N * N);
  const seaTopMask = new Uint8Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.42) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  const SEA = mkRamp(["#0b1f48", "#102d64", "#174288", "#225eae", "#327ec8", "#4ca0e0", "#76c0f0", "#b2e0fc"]);
  const ICE_TOP = mkRamp(["#b0d6f4", "#cce8fa", "#e2f3ff", "#f2faff", "#ffffff"]);
  const ICE_WALL = mkRamp(["#1b467a", "#26629e", "#3a84c2", "#58aae0", "#82ccf4", "#b8e6fc", "#e4f6ff"]);
  const SUB = mkRamp(["#103468", "#1a5290", "#2c78b8", "#4da2d8"]);

  const layer = new Uint32Array(N * N);
  let cur = seaSide, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, col);
      else {
        for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(x + dx, y + dy, col);
      }
    }
  }
  function part(dst, draw, edgeColor, thick = 1) {
    layer.fill(0);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (layer[i]) dst[i] = layer[i];
        else if (edgeColor) {
          for (let k = 1; k <= thick; k++) {
            if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
              dst[i] = edgeColor; break;
            }
          }
        }
      }
    }
  }

  // Build static cutaway deep arctic sea side wall + outline
  part(seaSide, () => {
    poly([
      [14, 78], [30, 50], [64, 37], [104, 37], [136, 51], [150, 79],
      [149, 111], [132, 134], [99, 146], [58, 146], [26, 132], [14, 108]
    ], (x, y) => {
      const f = clamp((y - 78) / 68, 0, 1);
      const band = Math.sin(x * 0.09 + y * 0.22) * 0.09 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12;
      return pick(SEA, clamp(0.62 - f * 0.42 + band, 0.04, 0.85), x, y, 0.45);
    });
  }, rgb("#0d1c3d"), 2);

  // Top arctic ocean surface footprint
  cur = layer; layer.fill(0);
  poly([
    [15, 78], [31, 51], [64, 38], [104, 38], [135, 52], [149, 79],
    [134, 101], [100, 115], [60, 115], [28, 101]
  ], rgb("#ffffff"));
  for (let i = 0; i < N * N; i++) if (layer[i]) seaTopMask[i] = 1;

  // Helper to pre-render each angular floating ice block into its own trimmed sprite
  function bakeFloe(topPoly, wallLeft, wallRight, facets, cracks, verticalLines, foamBase) {
    const buf = new Uint32Array(N * N);
    const subBuf = new Uint32Array(N * N);
    const subPoly = wallLeft.concat(wallRight.slice().reverse()).map(q => [q[0], q[1] + 6]);
    cur = subBuf;
    poly(subPoly, (x, y) => pick(SUB, clamp(0.76 - (y - 68) / 64, 0, 1), x, y, 0.45));

    part(buf, () => {
      // Sunlit left ice cliff wall
      poly(wallLeft, (x, y) => {
        const cr = (noise(x * 0.2, y * 0.1) - 0.5) * 0.22;
        return pick(ICE_WALL, clamp(0.72 - (y - 66) / 36 + cr, 0.25, 0.96), x, y, 0.38);
      });
      // Cool shaded right ice cliff wall
      poly(wallRight, (x, y) => {
        const cr = (noise(x * 0.2, y * 0.1) - 0.5) * 0.2;
        return pick(ICE_WALL, clamp(0.32 - (y - 68) / 42 + cr, 0.05, 0.62), x, y, 0.38);
      });
      // Crisp snow cap base
      poly(topPoly, (x, y) => {
        const grain = (hash(x, y) - 0.5) * 0.05;
        return pick(ICE_TOP, clamp(0.78 - (y - 44) / 90 - (x - 50) / 260 + grain, 0.2, 1), x, y, 0.35);
      });
      // Sculpted angular snow ridge facet polygons
      for (const [fPoly, col] of facets) {
        poly(fPoly, col);
      }
      // Sharp crystalline fracture lines across snow surface
      for (const [x0, y0, x1, y1, col] of cracks) {
        line(x0, y0, x1, y1, col, 1);
      }
      // Vertical cleavage ridges down the cliff face
      for (const [x0, y0, x1, y1, col] of verticalLines) {
        line(x0, y0, x1, y1, col, 1);
      }
    }, rgb("#1c386c"), 1);

    // Compact sparse pixel lists for super-fast blitting per frame!
    const packSparse = (arr) => {
      const idx = [], col = [];
      for (let i = 0; i < arr.length; i++) if (arr[i]) { idx.push(i); col.push(arr[i]); }
      return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
    };
    return { main: packSparse(buf), sub: packSparse(subBuf), foam: foamBase };
  }

  const miniLeft = bakeFloe(
    [[22, 61], [37, 52], [52, 57], [44, 67], [26, 68]],
    [[22, 61], [26, 68], [44, 67], [44, 77], [26, 78], [22, 70]],
    [[44, 67], [52, 57], [52, 66], [44, 77]],
    [
      [[[25, 61], [37, 53], [46, 58], [38, 64]], ICE_TOP[4]],
      [[[38, 64], [46, 58], [51, 57], [44, 66]], ICE_TOP[1]]
    ],
    [[26, 68, 44, 67, ICE_TOP[4]], [37, 53, 38, 64, ICE_TOP[0]]],
    [[33, 69, 33, 76, ICE_WALL[5]], [44, 68, 44, 76, ICE_WALL[2]]],
    null
  );

  const mainFloe = bakeFloe(
    [[44, 71], [56, 54], [74, 49], [89, 43], [109, 50], [126, 62], [120, 77], [104, 83], [86, 87], [58, 85]],
    [[44, 71], [58, 85], [86, 87], [86, 105], [58, 103], [44, 88]],
    [[86, 87], [104, 83], [120, 77], [126, 62], [126, 80], [120, 93], [104, 100], [86, 105]],
    [
      [[[56, 55], [74, 50], [89, 44], [107, 51], [96, 64], [64, 67]], ICE_TOP[4]],
      [[[46, 71], [64, 67], [96, 64], [86, 85], [58, 83]], ICE_TOP[3]],
      [[[96, 64], [107, 51], [124, 62], [118, 75], [86, 85]], ICE_TOP[1]],
      [[[57, 72], [69, 70], [81, 77], [65, 81]], ICE_TOP[4]],
      [[[98, 70], [113, 63], [118, 73], [103, 77]], ICE_TOP[0]]
    ],
    [
      [58, 85, 86, 87, ICE_TOP[4]],
      [86, 87, 119, 77, ICE_TOP[3]],
      [68, 60, 87, 69, ICE_WALL[4]],
      [87, 69, 103, 61, ICE_WALL[3]],
      [87, 69, 86, 86, ICE_WALL[4]],
      [52, 75, 66, 72, ICE_WALL[5]]
    ],
    [
      [50, 80, 50, 93, ICE_WALL[6]],
      [58, 86, 58, 102, ICE_WALL[5]],
      [71, 87, 71, 103, ICE_WALL[6]],
      [79, 88, 79, 104, ICE_WALL[3]],
      [86, 88, 86, 104, ICE_WALL[2]],
      [104, 84, 104, 99, ICE_WALL[1]],
      [114, 80, 114, 94, ICE_WALL[0]]
    ],
    [[46, 88], [59, 101], [86, 103], [104, 99], [120, 92], [126, 80]]
  );

  const miniRight = bakeFloe(
    [[111, 93], [125, 87], [138, 95], [125, 104], [109, 99]],
    [[109, 99], [125, 104], [125, 112], [109, 107]],
    [[125, 104], [138, 95], [138, 103], [125, 112]],
    [
      [[[112, 93], [125, 88], [132, 93], [123, 98]], ICE_TOP[4]],
      [[[123, 98], [132, 93], [136, 95], [125, 102]], ICE_TOP[1]]
    ],
    [[109, 99, 125, 104, ICE_TOP[4]], [125, 104, 137, 95, ICE_TOP[2]]],
    [[117, 102, 117, 109, ICE_WALL[5]], [125, 104, 125, 111, ICE_WALL[2]]],
    null
  );

  function blit(sparse, dy, maskSub = false) {
    const idx = sparse.idx, col = sparse.col;
    const off = dy * N;
    for (let i = 0; i < idx.length; i++) {
      const dst = idx[i] + off;
      if (dst < 0 || dst >= N * N) continue;
      if (maskSub && !seaTopMask[dst]) continue;
      out[dst] = col[i];
    }
  }

  const SPARKS = [[74, 49, 4], [107, 56, 19], [126, 91, 34], [52, 62, 42]];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    const bobMain = Math.round(Math.sin(a) * 4.2);
    const bobLeft = Math.round(Math.sin(a + 2.1) * 3.0);
    const bobRight = Math.round(Math.sin(a + 4.0) * 2.8);

    out.set(seaSide);

    // Animated cold deep arctic ocean surface waves
    for (let y = 38; y < 116; y++) {
      const sy = y * N;
      for (let x = 15; x < 149; x++) {
        const i = sy + x;
        if (!seaTopMask[i]) continue;
        const w1 = Math.sin(x * 0.14 + y * 0.08 - a * 2);
        const w2 = Math.cos(x * 0.11 - y * 0.15 + a);
        const l = clamp(0.68 - (y - 38) / 145 + (w1 + w2) * 0.14, 0.24, 0.94);
        out[i] = pick(SEA, l, x, y, 0.4);
      }
    }

    // Subtle drifting bright wave crests across the cold sea
    for (let i = 0; i < 10; i++) {
      const wx = 26 + ((i * 23 + Math.round(t * 2.2)) % 108);
      const wy = 46 + (i % 5) * 13;
      const len = 6 + (i % 3) * 3;
      for (let dx = 0; dx < len; dx++) {
        const idx = wy * N + wx + dx;
        if (seaTopMask[idx]) out[idx] = dx > 1 && dx < len - 2 ? SEA[7] : SEA[6];
      }
    }

    // Submerged cyan glacial glow skirts beneath bobbing ice chunks
    blit(miniLeft.sub, bobLeft, true);
    blit(miniLeft.main, bobLeft, false);

    // Dynamic foam ring hugging the main floe waterline
    const ringGrow = bobMain > 0 ? 2 : 0;
    const fPts = mainFloe.foam;
    const fCol = bobMain >= 0 ? ICE_TOP[4] : SEA[7];
    for (let i = 0; i < fPts.length - 1; i++) {
      const p1 = fPts[i], p2 = fPts[i + 1];
      const n = Math.ceil(Math.max(Math.abs(p2[0] - p1[0]), Math.abs(p2[1] - p1[1])));
      for (let k = 0; k <= n; k++) {
        const fx = Math.round(p1[0] + (p2[0] - p1[0]) * k / n + (p1[0] < 82 ? -ringGrow : ringGrow));
        const fy = Math.round(p1[1] + (p2[1] - p1[1]) * k / n + Math.round(bobMain * 0.45) + (k % 3 === 0 ? 1 : 0));
        const idx = fy * N + fx;
        if (seaTopMask[idx]) {
          out[idx] = fCol;
          if (seaTopMask[idx + N]) out[idx + N] = SEA[6];
        }
      }
    }

    // Main angular ice floe block bobbing majestically in arctic sea
    blit(mainFloe.sub, bobMain, true);
    blit(mainFloe.main, bobMain, false);

    // Companion angular floe chunk foreground-right
    blit(miniRight.sub, bobRight, true);
    blit(miniRight.main, bobRight, false);

    // Subtle ocean shimmer bars across cutaway front wall
    for (let x = 28; x <= 136; x += 18) {
      const wy = Math.round(118 + Math.sin(x * 0.14 + a * 2) * 2.5);
      for (let dx = 0; dx < 8; dx++) {
        if (wy > 106 && wy < 138) out[wy * N + x + dx] = SEA[5];
      }
    }

    // Crisp icy star sparkles winking on snow crests
    for (let i = 0; i < SPARKS.length; i++) {
      const [sx, sy, at] = SPARKS[i];
      const u = (t - at + 48) % 48;
      if (u < 8) {
        const r = [0, 1, 2, 4, 3, 2, 1, 0][u];
        const yOff = i === 2 ? bobRight : i === 3 ? bobLeft : bobMain;
        const py = sy + yOff;
        out[py * N + sx] = ICE_TOP[4];
        for (let k = 1; k <= r; k++) {
          const c = k > r * 0.6 ? ICE_WALL[5] : ICE_TOP[4];
          out[py * N + sx - k] = c; out[py * N + sx + k] = c;
          out[(py - k) * N + sx] = c; out[(py + k) * N + sx] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_ice_floe_hi;
},
function(){
const bg_sunny_meadow_hi = (() => {
  // 晴れた草原 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 14, W = 140, H = 136, R = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N * N);
  const border = new Uint8Array(N * N);
  const skyBuf = new Uint32Array(N * N);
  const hillBuf = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.5) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  // Rounded-rect panel clip mask + 2px frame border mask
  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }
  for (let y = Y0 - 2; y <= Y0 + H + 1; y++) {
    for (let x = X0 - 2; x <= X0 + W + 1; x++) {
      const i = y * N + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] ||
          mask[i - 2] || mask[i + 2] || mask[i - N * 2] || mask[i + N * 2]) border[i] = 1;
    }
  }
  const FRAME_COL = rgb("#21263c");

  const SKY = mkRamp(["#1f58bc", "#2e74dc", "#4694f2", "#6ab4fa", "#96ceff", "#c0e4ff", "#e2f4ff"]);
  const MTN = mkRamp(["#5c8cb8", "#74a4ca", "#90bcd8", "#b2d4e8"]);
  const FAR = mkRamp(["#2f7e6e", "#449a7c", "#62b68a", "#8ad09c", "#b2e2b0"]);
  const MID = mkRamp(["#1d6034", "#28803c", "#3ca246", "#5ec052", "#88dc60", "#b6ee78"]);
  const FORE = mkRamp(["#144c26", "#1f6c2e", "#329038", "#4cb442", "#72d252", "#a2e868", "#cef68a"]);
  const WOOD = mkRamp(["#6e4d32", "#9e724b", "#cfa678", "#f0d8b2"]);
  const CLOUD_SHD = rgb("#9cc0e6"), CLOUD_MID = rgb("#d8ebfc"), CLOUD_LT = rgb("#f2f9ff"), CLOUD_HI = rgb("#ffffff");

  function px(dst, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (mask[i]) dst[i] = c;
  }
  function oval(dst, cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(dst, x, y, c);
    }
  }
  function line(dst, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(dst, x, y, c);
      else oval(dst, x, y, w * 0.5, w * 0.5, c);
    }
  }

  // Precompute clear summer blue sky background gradient
  for (let y = Y0; y < Y0 + 92; y++) {
    for (let x = X0; x < X0 + W; x++) {
      const i = y * N + x;
      if (mask[i]) skyBuf[i] = pick(SKY, clamp((y - Y0) / 86, 0, 1), x, y, 0.55);
    }
  }

  // Precompute layered atmospheric hills, distant mountain ridge, white fence, tiny pine tufts
  for (let x = X0; x < X0 + W; x++) {
    // Distant alpine/blue ridge
    const yMtn = Math.round(77 - 7 * Math.sin(x * 0.045 + 0.4) - 4 * Math.cos(x * 0.11));
    for (let y = yMtn; y < Y0 + H; y++) {
      if (mask[y * N + x]) hillBuf[y * N + x] = pick(MTN, clamp((y - yMtn) / 20, 0, 1), x, y, 0.45);
    }
    // Far hazy emerald hills
    const yFar = Math.round(86 + 7 * Math.sin(x * 0.036 + 0.9) - 2.5 * Math.cos(x * 0.09));
    for (let y = yFar; y < Y0 + H; y++) {
      if (mask[y * N + x]) {
        const tex = (noise(x * 0.16, y * 0.16) - 0.5) * 0.14;
        hillBuf[y * N + x] = pick(FAR, clamp(0.84 - (y - yFar) / 34 + tex, 0, 1), x, y, 0.45);
      }
    }
    px(hillBuf, x, yFar, FAR[4]);

    // Midground sunlit rolling hill with tiny soft meadow texture
    const yMid = Math.round(101 - 11 * Math.sin((x - 16) * 0.032) + 2.5 * Math.sin(x * 0.08));
    for (let y = yMid; y < Y0 + H; y++) {
      if (mask[y * N + x]) {
        const tex = (noise(x * 0.14, y * 0.14) - 0.5) * 0.18;
        const slopeShadow = (Math.cos((x - 16) * 0.032) > 0.2 ? -0.10 : 0.06);
        hillBuf[y * N + x] = pick(MID, clamp(0.82 - (y - yMid) / 40 + tex + slopeShadow, 0, 1), x, y, 0.42);
      }
    }
    px(hillBuf, x, yMid, MID[0]);
    px(hillBuf, x, yMid + 1, MID[5]);

    // Distant tiny hedge/shrub puffs along midground slope
    if (x > 106 && x < 142 && Math.sin(x * 0.5) > 0.4 && x % 3 === 0) {
      oval(hillBuf, x, yMid - 2, 3.6, 2.8, MID[1]);
      oval(hillBuf, x - 0.8, yMid - 3.2, 2.8, 2.0, MID[4]);
      px(hillBuf, x - 1, yMid - 4, MID[5]);
    }
  }

  // Rustic white painted wooden fence curving along midground ridge
  for (let fx = 28; fx <= 84; fx += 12) {
    const fy = Math.round(101 - 11 * Math.sin((fx - 16) * 0.032) + 2.5 * Math.sin(fx * 0.08));
    for (let dy = -9; dy <= 1; dy++) {
      px(hillBuf, fx, fy + dy, WOOD[3]);
      px(hillBuf, fx + 1, fy + dy, WOOD[3]);
      px(hillBuf, fx + 2, fy + dy, WOOD[1]);
    }
    px(hillBuf, fx, fy - 10, WOOD[3]); px(hillBuf, fx + 1, fy - 10, WOOD[2]);
    if (fx < 84) {
      const fy2 = Math.round(101 - 11 * Math.sin((fx + 12 - 16) * 0.032) + 2.5 * Math.sin((fx + 12) * 0.08));
      line(hillBuf, fx + 1, fy - 6, fx + 13, fy2 - 6, WOOD[3], 1);
      line(hillBuf, fx + 1, fy - 5, fx + 13, fy2 - 5, WOOD[1], 1);
      line(hillBuf, fx + 1, fy - 2, fx + 13, fy2 - 2, WOOD[3], 1);
      line(hillBuf, fx + 1, fy - 1, fx + 13, fy2 - 1, WOOD[1], 1);
    }
  }

  // Foreground lush sunlit meadow slope
  for (let x = X0; x < X0 + W; x++) {
    const yFore = Math.round(115 + 7 * Math.sin(x * 0.04 + 1.4) + 2 * Math.cos(x * 0.1));
    for (let y = yFore; y < Y0 + H; y++) {
      if (mask[y * N + x]) {
        const tex = (noise(x * 0.15, y * 0.18) - 0.5) * 0.22;
        const blade = (hash(x, y) - 0.5) * 0.09;
        hillBuf[y * N + x] = pick(FORE, clamp(0.84 - (y - yFore) / 38 + tex + blade, 0, 1), x, y, 0.42);
      }
    }
    px(hillBuf, x, yFore, FORE[0]);
    px(hillBuf, x, yFore + 1, FORE[6]);
    px(hillBuf, x, yFore + 2, FORE[5]);
  }

  // Multi-tiered towering billowing cumulus cloud drawer
  function drawCumulus(cx, cy, sc) {
    const puffs = [
      [-24, 9, 10.5], [-13, 1, 13.5], [0, -8, 16.0], [14, -1, 13.2],
      [25, 7, 10.5], [8, 9, 12.0], [-9, 10, 11.5], [-2, -16, 10.0], [11, -11, 8.5]
    ];
    // Cool lavender-blue shadow base
    for (const [dx, dy, r] of puffs) {
      oval(out, cx + dx * sc, cy + (dy + 3.2) * sc, r * sc, r * sc * 0.72, CLOUD_SHD);
    }
    // Mid-tone soft sky white body
    for (const [dx, dy, r] of puffs) {
      oval(out, cx + dx * sc - 0.5, cy + dy * sc, r * sc * 0.96, r * sc * 0.68, CLOUD_MID);
    }
    // Bright sunlit top billow
    for (const [dx, dy, r] of puffs) {
      if (dy < 6) oval(out, cx + dx * sc - 1.4, cy + (dy - 2.2) * sc, r * sc * 0.80, r * sc * 0.54, CLOUD_LT);
    }
    // Crisp pure white crown crests
    for (const [dx, dy, r] of puffs) {
      if (dy < 2) oval(out, cx + dx * sc - 2.2, cy + (dy - 4.0) * sc, r * sc * 0.55, r * sc * 0.36, CLOUD_HI);
    }
    // Soft flat cumulus base shelf
    for (let y = Math.floor(cy + 10 * sc); y <= Math.ceil(cy + 14 * sc); y++) {
      for (let x = Math.floor(cx - 26 * sc); x <= Math.ceil(cx + 28 * sc); x++) {
        px(out, x, y, y < cy + 12 * sc ? CLOUD_MID : CLOUD_SHD);
      }
    }
  }

  // Diverse meadow flowers across foreground hill
  const FLOWERS = [
    [22, 124, "#ffffff", "#ffd838"], [31, 134, "#ff8ca8", "#fff6c0"], [42, 127, "#ffe448", "#c87014"],
    [52, 138, "#ffffff", "#ffd838"], [63, 129, "#96c8ff", "#fff8d0"], [74, 141, "#ff8ca8", "#fff6c0"],
    [85, 131, "#ffe448", "#c87014"], [96, 126, "#ffffff", "#ffd838"], [107, 138, "#96c8ff", "#fff8d0"],
    [118, 129, "#ff8ca8", "#fff6c0"], [129, 136, "#ffe448", "#c87014"], [139, 125, "#ffffff", "#ffd838"],
    [37, 143, "#96c8ff", "#fff8d0"], [60, 144, "#ffe448", "#c87014"], [92, 142, "#ff8ca8", "#fff6c0"],
    [124, 143, "#ffffff", "#ffd838"], [47, 121, "#ff8ca8", "#fff6c0"], [112, 122, "#ffe448", "#c87014"]
  ];

  const sunC1 = rgb("#fff09a"), sunC2 = rgb("#fff7c8"), sunC3 = rgb("#ffffff"), sunGlow = rgb("#ffdf7e");
  const birdCol = rgb("#28487a"), birdColFar = rgb("#466ea4");

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    out.fill(0);
    for (let i = 0; i < N * N; i++) if (skyBuf[i]) out[i] = skyBuf[i];

    // Radiant golden sun with soft breathing atmospheric halo
    const sunX = 36, sunY = 34;
    const haloR = 16 + Math.sin(a) * 1.8;
    for (let y = Math.floor(sunY - haloR); y <= Math.ceil(sunY + haloR); y++) {
      for (let x = Math.floor(sunX - haloR); x <= Math.ceil(sunX + haloR); x++) {
        const d = Math.hypot(x - sunX, y - sunY);
        if (d < haloR && d > 11 && B4[(y & 3) * 4 + (x & 3)] < (haloR - d) * 3.0) {
          px(out, x, y, sunGlow);
        }
      }
    }
    oval(out, sunX, sunY, 11.2, 11.2, sunC1);
    oval(out, sunX, sunY, 8.2, 8.2, sunC2);
    oval(out, sunX, sunY, 5.2, 5.2, sunC3);

    // Drifting billowing clouds looping seamlessly across the summer sky
    const drift = (t * 212 / 48);
    drawCumulus(((110 + drift) % 212) - 30, 56, 0.98);
    drawCumulus(((34 + drift) % 212) - 30, 62, 0.62);
    drawCumulus(((175 + drift * 0.5) % 212) - 30, 42, 0.45);

    // Graceful distant birds flapping smoothly
    const flap = Math.round(Math.sin(a * 4) * 1.6);
    const bx1 = X0 + ((t * 140 / 48 + 40) % 140);
    line(out, bx1 - 4, 34 + flap, bx1, 34, birdCol, 1);
    line(out, bx1, 34, bx1 + 4, 34 + flap, birdCol, 1);
    const bx2 = X0 + ((t * 140 / 48 + 92) % 140);
    line(out, bx2 - 3, 45 - flap, bx2, 45, birdColFar, 1);
    line(out, bx2, 45, bx2 + 3, 45 - flap, birdColFar, 1);

    // Composite static hills, fence & meadow slope
    for (let i = 0; i < N * N; i++) if (hillBuf[i]) out[i] = hillBuf[i];

    // Swaying grass blades rippling in a traveling breeze across the bottom meadow
    for (let gx = 16; gx <= 148; gx += 5) {
      const wave = Math.sin(a * 2 - gx * 0.08);
      const sway = Math.round(wave * 2.2);
      const gy = 148 - (gx % 3) * 3;
      line(out, gx, gy, gx + sway, gy - 7, FORE[1], 1);
      line(out, gx + 1, gy, gx + sway + 1, gy - 5, FORE[5], 1);
      px(out, gx + sway, gy - 8, FORE[6]);
    }

    // Swaying multi-petal meadow wildflowers
    for (const [fx, fy, petal, center] of FLOWERS) {
      const sway = Math.round(Math.sin(a * 2 - fx * 0.07) * 2.0);
      const pc = rgb(petal), cc = rgb(center);
      line(out, fx, fy + 6, fx + sway, fy, FORE[0], 1);
      px(out, fx + sway + 1, fy + 3, FORE[3]);
      px(out, fx + sway - 2, fy + 4, FORE[4]);
      const bx = fx + sway, by = fy;
      oval(out, bx - 2, by, 1.3, 1.3, pc);
      oval(out, bx + 2, by, 1.3, 1.3, pc);
      oval(out, bx, by - 2, 1.3, 1.3, pc);
      oval(out, bx, by + 2, 1.3, 1.3, pc);
      oval(out, bx, by, 1.2, 1.2, cc);
    }

    // Crisp outer panel frame border
    for (let i = 0; i < N * N; i++) if (border[i]) out[i] = FRAME_COL;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_sunny_meadow_hi;
},
function(){
const bg_sunset_beach_hi = (() => {
  // 夕焼けの海辺 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 14, W = 140, H = 136, R = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N * N);
  const border = new Uint8Array(N * N);
  const skyBuf = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.6) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }
  for (let y = Y0 - 2; y <= Y0 + H + 1; y++) {
    for (let x = X0 - 2; x <= X0 + W + 1; x++) {
      const i = y * N + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] ||
          mask[i - 2] || mask[i + 2] || mask[i - N * 2] || mask[i + N * 2]) border[i] = 1;
    }
  }
  const FRAME_COL = rgb("#201228");

  const SKY = mkRamp(["#281448", "#441d5c", "#6e2666", "#a43260", "#d44c4e", "#f07c36", "#ffba48", "#ffe47c", "#fff5be"]);
  const SEA = mkRamp(["#1f123e", "#341b58", "#542668", "#7c326a", "#aa4462", "#d86850", "#f49844"]);
  const SAND = mkRamp(["#3e1e20", "#5f3028", "#884a34", "#b46c42", "#db945a", "#f2be7e"]);
  const HORIZON = 82, SUN_X = 68;

  function px(dst, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (mask[i]) dst[i] = c;
  }
  function oval(dst, cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(dst, x, y, c);
    }
  }
  function line(dst, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(dst, x, y, c);
      else oval(dst, x, y, w * 0.5, w * 0.5, c);
    }
  }

  // Precompute dramatic sunset sky + sun orb + subtle warm atmospheric glow
  for (let y = Y0; y < HORIZON; y++) {
    for (let x = X0; x < X0 + W; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const dSun = Math.hypot((x - SUN_X) * 0.85, (y - (HORIZON - 4)));
      const glow = Math.max(0, 1 - dSun / 56) * 0.34;
      const baseL = clamp((y - Y0) / (HORIZON - Y0) + glow, 0, 1);
      skyBuf[i] = pick(SKY, baseL, x, y, 0.62);
    }
  }
  // Radiant sun disk resting on the horizon line
  oval(skyBuf, SUN_X, HORIZON - 2, 23, 23, rgb("#ffc450"));
  oval(skyBuf, SUN_X, HORIZON - 2, 17, 17, rgb("#ffe074"));
  oval(skyBuf, SUN_X, HORIZON - 2, 11.5, 11.5, rgb("#fff6be"));
  // Crisp flat-clipped glow along ocean horizon line
  for (let y = HORIZON; y < Y0 + H; y++) for (let x = X0; x < X0 + W; x++) skyBuf[y * N + x] = 0;

  function drawRibbonCloud(cx, cy, rw, rh, topC, midC, rimC) {
    oval(out, cx, cy, rw, rh, midC);
    oval(out, cx - rw * 0.35, cy - rh * 0.45, rw * 0.55, rh * 0.72, topC);
    oval(out, cx + rw * 0.25, cy - rh * 0.55, rw * 0.45, rh * 0.78, topC);
    line(out, cx - rw * 0.78, cy + rh * 0.65, cx + rw * 0.78, cy + rh * 0.65, rimC, 2);
  }

  const cTop1 = rgb("#4e205c"), cMid1 = rgb("#7e2c64"), cRim1 = rgb("#f6823c");
  const cTop2 = rgb("#6c2662"), cMid2 = rgb("#aa3a5e"), cRim2 = rgb("#ffc452");
  const cTop3 = rgb("#94345e"), cMid3 = rgb("#cc524e"), cRim3 = rgb("#ffe27c");
  const palmDark = rgb("#1b0e24"), palmMid = rgb("#2b1530"), palmRim = rgb("#8c3852");
  const goldHi = rgb("#fff8c8"), goldMd = rgb("#ffce4e"), goldLo = rgb("#ee7e34");
  const foamHi = rgb("#ffece0"), foamLo = rgb("#eea288"), wetSand = rgb("#4d2526");
  const shellCol = rgb("#f2c8b4"), starCol = rgb("#e85c4a"), birdC = rgb("#32163c");

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    out.fill(0);
    for (let i = 0; i < N * N; i++) if (skyBuf[i]) out[i] = skyBuf[i];

    // Drifting twilight ribbon clouds backlit in fiery gold
    const drift = (t * 190 / 48);
    drawRibbonCloud(((44 + drift) % 190) - 24, 34, 24, 4.5, cTop1, cMid1, cRim1);
    drawRibbonCloud(((112 + drift * 0.8) % 190) - 24, 44, 28, 4.2, cTop2, cMid2, cRim2);
    drawRibbonCloud(((22 + drift * 0.5) % 190) - 24, 59, 19, 3.2, cTop3, cMid3, cRim3);

    // Distant seabirds silhouetted against warm sunset sky
    const flap = Math.round(Math.sin(a * 4) * 1.6);
    const b1 = X0 + 18 + ((t * 116 / 48) % 116);
    line(out, b1 - 4, 48 + flap, b1, 48, birdC, 1);
    line(out, b1, 48, b1 + 4, 48 + flap, birdC, 1);
    line(out, b1 + 14, 55 - flap, b1 + 18, 55, birdC, 1);
    line(out, b1 + 18, 55, b1 + 22, 55 - flap, birdC, 1);

    // Reflective sunset ocean waves beneath horizon
    for (let y = HORIZON; y < 134; y++) {
      const p = (y - HORIZON) / (134 - HORIZON);
      const sy = y * N;
      const wWave = Math.sin(y * 0.52 - a * 2);
      for (let x = X0; x < X0 + W; x++) {
        const i = sy + x;
        if (!mask[i]) continue;
        const ripple = Math.sin(x * 0.08 + y * 0.45 - a * 2) * 0.08 + wWave * 0.05;
        const warm = Math.exp(-(((x - SUN_X) / (18 + p * 34)) ** 2)) * 0.25;
        out[i] = pick(SEA, clamp(0.84 - p * 0.72 + ripple + warm, 0, 1), x, y, 0.5);
      }
    }

    // Distant dark wave crest lines outside golden path
    for (let i = 0; i < 11; i++) {
      const wx = X0 + 6 + ((i * 29 + Math.round(t * 1.4)) % 124);
      const wy = 88 + (i % 6) * 6;
      if (Math.abs(wx - SUN_X) > 22) {
        line(out, wx, wy, wx + 9, wy, SEA[1], 1);
        line(out, wx + 2, wy - 1, wx + 7, wy - 1, SEA[4], 1);
      }
    }

    // Dancing shimmering golden sun-path reflected across the waves
    for (let y = HORIZON; y < 126; y++) {
      const p = (y - HORIZON) / (126 - HORIZON);
      const active = Math.sin(y * 0.85 - a * 3) > -0.58;
      if (!active) continue;
      const spread = 6 + p * 27;
      const sway = Math.sin(y * 0.42 - a * 2) * (2.0 + p * 3.8);
      const hw = Math.max(2, Math.round(spread * (0.58 + 0.42 * Math.sin(y * 0.65 + a * 2))));
      for (let dx = -hw; dx <= hw; dx++) {
        const dist = Math.abs(dx) / (hw + 0.5);
        const col = dist < 0.34 ? goldHi : dist < 0.68 ? goldMd : goldLo;
        px(out, SUN_X + sway + dx, y, col);
      }
    }

    // Sweeping sandy beach curve & rhythmic lapping white sea foam
    const lap = Math.sin(a * 2) * 3.5;
    for (let x = X0; x < X0 + W; x++) {
      const u = (x - X0) / W;
      const shore = 128 - u * 10 + Math.sin(u * 4.6 + 0.5) * 5.2;
      const foamY = Math.round(shore + lap * (0.55 + 0.45 * Math.sin(u * 5.2)));
      // Wet dark glossy mirrored sand strip
      px(out, x, foamY + 1, wetSand);
      px(out, x, foamY + 2, wetSand);
      px(out, x, foamY + 3, SAND[1]);
      // Curling animated white foam crest
      if (Math.sin(x * 0.24 + a * 2) > -0.45) {
        px(out, x, foamY, foamHi);
        px(out, x, foamY - 1, foamLo);
        if (Math.sin(x * 0.19 - a) > 0.2) px(out, x, foamY - 2, foamHi);
      }
      for (let y = foamY + 4; y < Y0 + H; y++) {
        const grain = (hash(x, y) - 0.5) * 0.08;
        const l = clamp(0.28 + u * 0.48 + (shore + 12 - y) * 0.02 + grain, 0, 1);
        px(out, x, y, pick(SAND, l, x, y, 0.45));
      }
    }
    // Starfish & tiny shell resting on warm evening beach
    oval(out, 42, 138, 3.2, 2.0, starCol); px(out, 42, 136, starCol); px(out, 40, 139, starCol); px(out, 44, 139, starCol);
    oval(out, 98, 136, 2.5, 1.8, shellCol); px(out, 97, 135, goldHi);
    // Specular glints flickering on wet sand edge
    for (let x = 28; x < 126; x += 21) {
      if (Math.sin(a * 2 + x * 0.2) > 0.3) px(out, x, 128 + Math.round(lap), goldHi);
    }

    // Foreground silhouetted curving palm tree with warm sunset rim-light
    const baseX = 136, baseY = 148;
    const sway = Math.sin(a) * 4.2;
    let topX = 0, topY = 0;
    for (let k = 0; k <= 40; k++) {
      const f = k / 40;
      const tx = baseX - f * f * 26 + sway * f * 0.35;
      const ty = baseY - f * 78;
      const w = 6.5 - f * 3.8;
      oval(out, tx, ty, w, 2.0, k % 4 === 0 ? palmMid : palmDark);
      px(out, tx - w + 0.5, ty, palmRim);
      if (k === 40) { topX = tx; topY = ty; }
    }
    // Coconuts nestled beneath palm crown
    oval(out, topX - 3, topY + 4, 3.2, 2.8, palmDark);
    oval(out, topX + 2, topY + 5, 2.8, 2.4, palmDark);
    oval(out, topX, topY + 2, 2.8, 2.4, palmMid);
    // Seven sweeping arched serrated palm fronds
    const angles = [-2.95, -2.55, -2.05, -1.35, -0.55, 0.15, -3.22];
    const lens = [34, 36, 30, 28, 32, 28, 26];
    for (let i = 0; i < angles.length; i++) {
      const ang = angles[i] + sway * 0.015;
      const len = lens[i];
      for (let s = 0; s <= len; s++) {
        const f = s / len;
        const fx = topX + Math.cos(ang) * s;
        const fy = topY + Math.sin(ang) * s * 0.68 + f * f * 17;
        px(out, fx, fy, palmDark);
        px(out, fx, fy + 1, palmDark);
        if (s > 3 && s % 2 === 0) {
          const drop = Math.round(4 + f * 6 * Math.sin(f * Math.PI));
          line(out, fx, fy + 1, fx + (Math.cos(ang) < 0 ? -1.5 : 1.5), fy + drop, palmDark, 1);
        }
        if (f > 0.1 && f < 0.72 && Math.cos(ang) < 0.1) px(out, fx, fy - 1, palmRim);
      }
    }

    for (let i = 0; i < N * N; i++) if (border[i]) out[i] = FRAME_COL;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_sunset_beach_hi;
},
function(){
const bg_starry_night_hill_hi = (() => {
  // 星空の丘 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 14, W = 140, H = 136, R = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N * N);
  const border = new Uint8Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.62) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }
  for (let y = Y0 - 2; y <= Y0 + H + 1; y++) {
    for (let x = X0 - 2; x <= X0 + W + 1; x++) {
      const i = y * N + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] ||
          mask[i - 2] || mask[i + 2] || mask[i - N * 2] || mask[i + N * 2]) border[i] = 1;
    }
  }
  const FRAME_COL = rgb("#0d1020");

  const SKY = mkRamp(["#070c1e", "#0c1534", "#14224f", "#1e346e", "#2d4c8e", "#446ab0", "#648cd0"]);
  const HILL_FAR = rgb("#121d42"), HILL_FAR_RIM = rgb("#2e4b88");
  const HILL_NEAR = rgb("#0a1024"), HILL_NEAR_MID = rgb("#121c38"), HILL_RIM = rgb("#6490d2"), HILL_RIM_DIM = rgb("#324e8c");
  const TREE_DARK = rgb("#080c1c"), TREE_RIM = rgb("#527cc0"), TREE_HI = rgb("#8cb8f4");
  const MOON_HI = rgb("#fffbe4"), MOON_MD = rgb("#ffe072"), MOON_LO = rgb("#e6b648"), HALO = rgb("#315092");

  function px(dst, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (mask[i]) dst[i] = c;
  }
  function oval(dst, cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(dst, x, y, c);
    }
  }
  function line(dst, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(dst, x, y, c);
      else oval(dst, x, y, w * 0.5, w * 0.5, c);
    }
  }

  // Deep indigo sky + diagonal Milky Way luminous band
  for (let y = Y0; y < Y0 + H; y++) {
    for (let x = X0; x < X0 + W; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const mwDist = (y - (92 - (x - 24) * 0.44)) / 18;
      const neb = noise(x * 0.08, y * 0.08) * 0.24;
      const mw = Math.exp(-mwDist * mwDist) * (0.28 + neb);
      const l = clamp((y - Y0) / 138 + mw, 0, 1);
      baseBuf[i] = pick(SKY, l, x, y, 0.55);
    }
  }

  // Glowing crescent moon in upper-left sky with soft dithered atmospheric halo
  const mx = 42, my = 42;
  for (let y = my - 26; y <= my + 26; y++) {
    for (let x = mx - 26; x <= mx + 26; x++) {
      const d = Math.hypot(x - mx, y - my);
      if (d < 25 && d > 12 && B4[(y & 3) * 4 + (x & 3)] < (25 - d) * 1.1) {
        px(baseBuf, x, y, HALO);
      }
    }
  }
  for (let y = my - 15; y <= my + 15; y++) {
    for (let x = mx - 15; x <= mx + 15; x++) {
      const outer = Math.hypot(x - mx, y - my) <= 13.8;
      const inner = Math.hypot(x - (mx + 6.4), y - (my - 3.0)) <= 11.8;
      if (outer && !inner) {
        const shade = (x - mx < -3) ? MOON_HI : (x - mx < 3 ? MOON_MD : MOON_LO);
        px(baseBuf, x, y, shade);
      }
    }
  }

  // Static fine background stardust specks inside Milky Way
  for (let i = 0; i < 65; i++) {
    const sx = X0 + 4 + Math.floor(hash(i, 7) * (W - 8));
    const sy = Y0 + 4 + Math.floor(hash(i, 13) * 86);
    if (Math.hypot(sx - mx, sy - my) < 16) continue;
    const c = i % 3 === 0 ? rgb("#4c72b8") : i % 3 === 1 ? rgb("#6e94d4") : rgb("#3b5a9c");
    px(baseBuf, sx, sy, c);
  }

  // Distant twilight ridge + foreground moonlit hill silhouette
  for (let x = X0; x < X0 + W; x++) {
    const yFar = Math.round(112 - 8 * Math.sin(x * 0.038 + 2.1));
    for (let y = yFar; y < Y0 + H; y++) px(baseBuf, x, y, HILL_FAR);
    px(baseBuf, x, yFar, HILL_FAR_RIM);

    const yHill = Math.round(115 - 19 * Math.exp(-(((x - 66) / 48) ** 2)) + 5 * Math.cos(x * 0.055));
    for (let y = yHill; y < Y0 + H; y++) {
      px(baseBuf, x, y, y < yHill + 6 ? HILL_NEAR_MID : HILL_NEAR);
    }
    const rim = x < 84 ? HILL_RIM : HILL_RIM_DIM;
    px(baseBuf, x, yHill, rim);
    px(baseBuf, x, yHill + 1, HILL_RIM_DIM);
    // Tiny grass blade silhouettes poking upward along hill crest
    if (x % 4 === 0) {
      px(baseBuf, x, yHill - 1, HILL_NEAR_MID);
      if (x % 8 === 0) px(baseBuf, x + 1, yHill - 2, x < 84 ? HILL_RIM_DIM : HILL_NEAR);
    }
  }

  // Twinkling stars list (multi-size, warm & cool hues)
  const STARS = [];
  for (let i = 0; i < 40; i++) {
    const sx = X0 + 5 + Math.floor(hash(i, 31) * (W - 10));
    const sy = Y0 + 4 + Math.floor(hash(i, 47) * 78);
    if (Math.hypot(sx - mx, sy - my) < 17) continue;
    const cols = ["#ffffff", "#fff6cc", "#b8e0ff", "#ffe28a", "#cde4ff"];
    STARS.push([sx, sy, i * 1.9, rgb(cols[i % cols.length]), i % 5 === 0 ? 2 : i % 2 === 0 ? 1 : 0]);
  }

  // Gnarled lone tree atop the moonlit hill (trunk static, crown subtly sways!)
  const tx = 65, ty = 98;
  const trunkStatic = new Uint32Array(N * N);
  line(trunkStatic, tx, ty + 3, tx - 1, ty - 18, TREE_DARK, 5.2);
  line(trunkStatic, tx - 1, ty - 17, tx, ty - 26, TREE_DARK, 3.8);
  line(trunkStatic, tx - 2, ty + 3, tx - 10, ty + 7, TREE_DARK, 2.2);
  line(trunkStatic, tx + 2, ty + 3, tx + 11, ty + 6, TREE_DARK, 2.2);
  line(trunkStatic, tx - 1, ty - 12, tx - 12, ty - 21, TREE_DARK, 2.5);
  line(trunkStatic, tx, ty - 15, tx + 13, ty - 23, TREE_DARK, 2.4);
  line(trunkStatic, tx - 2, ty - 2, tx - 2, ty - 18, TREE_RIM, 1);

  const canopyPuffs = [
    [-14, -24, 10.5, 8.2], [12, -26, 9.8, 7.6], [-5, -34, 11.8, 8.8],
    [7, -31, 10.2, 7.8], [0, -24, 11.5, 8.8], [-19, -18, 6.0, 4.6],
    [18, -21, 5.8, 4.4], [-9, -39, 5.4, 4.2], [3, -38, 6.0, 4.2]
  ];

  const starBlue = rgb("#6490d8"), ffGlowA = rgb("#ffe878"), ffGlowB = rgb("#d4ff8e"), ffDim = rgb("#465028");
  const shootW = rgb("#ffffff"), shootY = rgb("#ffe896"), shootB = rgb("#88b8ff"), shootT = rgb("#30529e");

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    out.set(baseBuf);

    // Twinkling stars of varied sizes and flare rhythms
    for (const [sx, sy, ph, col, tier] of STARS) {
      const v = Math.sin(a * 2 + ph);
      if (v > -0.6) px(out, sx, sy, col);
      if (tier >= 1 && v > 0.35) {
        px(out, sx - 1, sy, starBlue); px(out, sx + 1, sy, starBlue);
        px(out, sx, sy - 1, starBlue); px(out, sx, sy + 1, starBlue);
      }
      if (tier === 2 && v > 0.72) {
        px(out, sx, sy, shootW);
        px(out, sx - 1, sy, col); px(out, sx + 1, sy, col);
        px(out, sx, sy - 1, col); px(out, sx, sy + 1, col);
        px(out, sx - 2, sy, starBlue); px(out, sx + 2, sy, starBlue);
        px(out, sx, sy - 2, starBlue); px(out, sx, sy + 2, starBlue);
      }
    }

    // Sweeping dramatic shooting star across upper sky (frames 6..24)
    if (t >= 6 && t <= 24) {
      const p = (t - 6) / 18;
      const hx = 144 - p * 82;
      const hy = 22 + p * 38;
      for (let k = 0; k <= 28; k++) {
        const tx0 = hx + k * 0.92;
        const ty0 = hy - k * 0.42;
        if (k < 3) {
          oval(out, tx0, ty0, 1.4, 1.4, shootW);
        } else if (k < 9) {
          px(out, tx0, ty0, shootY); px(out, tx0, ty0 + 1, shootY);
        } else if (k < 18) {
          px(out, tx0, ty0, shootB);
        } else {
          px(out, tx0, ty0, shootT);
        }
      }
    }
    // Second smaller distant meteor (frames 30..42)
    if (t >= 30 && t <= 42) {
      const p = (t - 30) / 12;
      const hx = 112 - p * 46;
      const hy = 30 + p * 22;
      for (let k = 0; k <= 16; k++) {
        px(out, hx + k * 0.85, hy - k * 0.4, k < 3 ? shootW : k < 9 ? shootB : shootT);
      }
    }

    // Lone gnarled hill tree with cool moonlit canopy rim swaying gently
    for (let i = 0; i < N * N; i++) if (trunkStatic[i]) out[i] = trunkStatic[i];
    const sway = Math.round(Math.sin(a) * 1.6);
    for (const [dx, dy, rx, ry] of canopyPuffs) {
      oval(out, tx + dx + sway - 1.6, ty + dy - 1.6, rx, ry, TREE_RIM);
      if (dx < 2) oval(out, tx + dx + sway - 2.4, ty + dy - 2.2, rx * 0.72, ry * 0.65, TREE_HI);
    }
    for (const [dx, dy, rx, ry] of canopyPuffs) {
      oval(out, tx + dx + sway, ty + dy, rx, ry, TREE_DARK);
    }

    // Gently drifting warm fireflies above the dark hill meadow
    const flies = [
      [104, 118, 0.0, 12, 6, ffGlowA],
      [42, 128, 1.8, 10, 5, ffGlowB],
      [82, 134, 3.2, 11, 5, ffGlowA],
      [126, 130, 4.5, 9, 4, ffGlowB]
    ];
    for (const [bx, by, ph, rx, ry, col] of flies) {
      const fx = Math.round(bx + Math.sin(a + ph) * rx);
      const fy = Math.round(by + Math.cos(a * 2 + ph) * ry);
      const lit = Math.sin(a * 3 + ph) > -0.25;
      if (lit) {
        oval(out, fx, fy, 1.2, 1.2, col);
        px(out, fx, fy, shootW);
      } else {
        px(out, fx, fy, ffDim);
      }
    }

    for (let i = 0; i < N * N; i++) if (border[i]) out[i] = FRAME_COL;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_starry_night_hill_hi;
},
function(){
const bg_cherry_park_hi = (() => {
  // 桜並木の公園 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 14, W = 140, H = 136, R = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N * N);
  const border = new Uint8Array(N * N);
  const staticBuf = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.5) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }
  for (let y = Y0 - 2; y <= Y0 + H + 1; y++) {
    for (let x = X0 - 2; x <= X0 + W + 1; x++) {
      const i = y * N + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] ||
          mask[i - 2] || mask[i + 2] || mask[i - N * 2] || mask[i + N * 2]) border[i] = 1;
    }
  }
  const FRAME_COL = rgb("#2a1626");

  const SKY = mkRamp(["#2f78d6", "#4e98ee", "#78befa", "#a6d8ff", "#d4eeff", "#eef7ff"]);
  const GRASS = mkRamp(["#195026", "#256e32", "#3a943e", "#5cba4c", "#8cde64", "#baf084"]);
  const PATH = mkRamp(["#866a54", "#a88b70", "#cbb090", "#e2ccb0", "#f2e2ca", "#fbf2e2"]);
  const SAKURA = mkRamp(["#6d2246", "#9c3662", "#c85680", "#ea82a8", "#ffb0cc", "#ffd2e2", "#ffebf2", "#ffffff"]);
  const BARK = mkRamp(["#231216", "#3a1f20", "#56302a", "#76463a", "#98604e"]);

  function px(dst, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (mask[i]) dst[i] = c;
  }
  function oval(dst, cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(dst, x, y, c);
    }
  }
  function line(dst, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(dst, x, y, c);
      else oval(dst, x, y, w * 0.5, w * 0.5, c);
    }
  }
  function poly(dst, p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y + 0.01, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(dst, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }

  function blossomCluster(dst, cx, cy, rx, ry) {
    const lobes = [
      [-rx * 0.50, ry * 0.14, rx * 0.56, ry * 0.54],
      [rx * 0.46, ry * 0.18, rx * 0.54, ry * 0.52],
      [-rx * 0.18, -ry * 0.34, rx * 0.58, ry * 0.52],
      [rx * 0.28, -ry * 0.24, rx * 0.50, ry * 0.48],
      [0, ry * 0.06, rx * 0.65, ry * 0.58]
    ];
    for (const [dx, dy, sr, sy] of lobes) oval(dst, cx + dx, cy + dy + 2.0, sr, sy, SAKURA[1]);
    for (const [dx, dy, sr, sy] of lobes) oval(dst, cx + dx, cy + dy + 0.6, sr * 0.94, sy * 0.92, SAKURA[3]);
    for (const [dx, dy, sr, sy] of lobes) oval(dst, cx + dx - 1.0, cy + dy - 1.1, sr * 0.80, sy * 0.78, SAKURA[4]);
    for (const [dx, dy, sr, sy] of lobes) oval(dst, cx + dx - 1.8, cy + dy - 2.4, sr * 0.56, sy * 0.50, SAKURA[5]);
    // Individual blossom floret highlight specks and soft rose interior crevices
    for (let i = 0; i < 24; i++) {
      const fx = cx + (hash(i + Math.round(cx), 11) - 0.5) * rx * 1.75;
      const fy = cy + (hash(i + Math.round(cy), 23) - 0.55) * ry * 1.45;
      px(dst, fx, fy, fy < cy ? SAKURA[6] : SAKURA[2]);
      if (i % 4 === 0 && fy < cy + 2) px(dst, fx + 1, fy, SAKURA[7]);
    }
  }

  // Clear spring blue sky
  for (let y = Y0; y < 96; y++) {
    for (let x = X0; x < X0 + W; x++) {
      px(staticBuf, x, y, pick(SKY, clamp((y - Y0) / 80, 0, 1), x, y, 0.55));
    }
  }
  // Soft spring wispy clouds
  oval(staticBuf, 82, 34, 24, 6.5, rgb("#e8f4ff"));
  oval(staticBuf, 72, 31, 13, 5.5, rgb("#ffffff"));
  oval(staticBuf, 94, 33, 12, 4.5, rgb("#ffffff"));

  // Lush sunlit spring park lawns
  for (let y = 92; y < Y0 + H; y++) {
    for (let x = X0; x < X0 + W; x++) {
      const tex = (noise(x * 0.14, y * 0.16) - 0.5) * 0.2;
      px(staticBuf, x, y, pick(GRASS, clamp(0.28 + (y - 92) / 68 + tex, 0, 1), x, y, 0.45));
    }
  }

  // Perspective park gravel walkway narrowing toward vanishing point
  poly(staticBuf, [[72, 92], [92, 92], [126, 150], [38, 150]], (x, y) => {
    const grain = (hash(x, y) - 0.5) * 0.1;
    const dapple = Math.sin(x * 0.18 + y * 0.22) * 0.08;
    return pick(PATH, clamp(0.76 - (y - 92) / 115 + grain + dapple, 0, 1), x, y, 0.42);
  });
  line(staticBuf, 72, 92, 38, 150, rgb("#84766a"), 3);
  line(staticBuf, 92, 92, 126, 150, rgb("#84766a"), 3);
  line(staticBuf, 72, 92, 38, 150, rgb("#d4ccb8"), 1);
  line(staticBuf, 92, 92, 126, 150, rgb("#d4ccb8"), 1);

  // Distant pink cherry blossom hedge across horizon
  for (let x = 52; x <= 112; x += 13) blossomCluster(staticBuf, x, 79, 13, 10);

  // Classic park lamp post beside walkway
  const lampX = 72, lampY = 78;
  line(staticBuf, lampX, lampY + 24, lampX, lampY + 4, rgb("#262438"), 2.5);
  oval(staticBuf, lampX, lampY + 24, 3.2, 1.4, rgb("#262438"));
  oval(staticBuf, lampX, lampY, 4.2, 4.8, rgb("#2c283e"));
  oval(staticBuf, lampX, lampY, 2.8, 3.4, rgb("#fff2a8"));
  px(staticBuf, lampX, lampY - 1, rgb("#ffffff"));

  // Perspective tree trunks along both sides of the path
  const trees = [
    { bx: 58, by: 108, h: 42, w: 6.5, lean: 0.14, fg: false },
    { bx: 106, by: 108, h: 42, w: 6.5, lean: -0.14, fg: false },
    { bx: 28, by: 136, h: 66, w: 12.0, lean: 0.16, fg: true },
    { bx: 136, by: 136, h: 66, w: 12.0, lean: -0.16, fg: true }
  ];
  for (const tr of trees) {
    // Soft ground shadow oval
    oval(staticBuf, tr.bx, tr.by + 2, tr.w + 7, 3.8, GRASS[0]);
    for (let k = 0; k < tr.h; k++) {
      const f = k / tr.h;
      const cx = tr.bx + k * tr.lean;
      const w = (tr.w * (1 - f * 0.48)) + (f < 0.12 ? (0.12 - f) * 28 : 0);
      for (let dx = -Math.floor(w / 2); dx <= Math.ceil(w / 2); dx++) {
        const barkGrain = (hash(Math.round(cx + dx), tr.by - k) - 0.5) * 0.16;
        const l = clamp(0.45 + dx / w * (tr.bx < 82 ? 0.55 : -0.45) + barkGrain, 0, 1);
        px(staticBuf, cx + dx, tr.by - k, pick(BARK, l, Math.round(cx + dx), tr.by - k, 0.35));
      }
    }
    const dir = tr.bx < 82 ? 1 : -1;
    line(staticBuf, tr.bx + dir * 4, tr.by - tr.h + 12, tr.bx + dir * (tr.fg ? 32 : 18), tr.by - tr.h - (tr.fg ? 10 : 6), BARK[0], tr.fg ? 5 : 3);
    line(staticBuf, tr.bx + dir * 3, tr.by - tr.h + 22, tr.bx + dir * (tr.fg ? 22 : 12), tr.by - tr.h + 8, BARK[1], tr.fg ? 3.5 : 2);
  }

  // Dense fallen sakura petal carpets dusting grass & stone path
  for (let i = 0; i < 80; i++) {
    const px0 = X0 + 4 + Math.floor(hash(i, 71) * (W - 8));
    const py0 = 104 + Math.floor(hash(i, 89) * 44);
    const col = i % 3 === 0 ? SAKURA[6] : i % 3 === 1 ? SAKURA[4] : SAKURA[3];
    px(staticBuf, px0, py0, col);
    if (i % 3 === 0) px(staticBuf, px0 + 1, py0, SAKURA[5]);
  }

  // Back cherry canopies baked into static layer; foreground arch sways slightly!
  const midCanopies = [
    [54, 62, 20, 15], [68, 56, 17, 13], [44, 68, 14, 11],
    [110, 62, 20, 15], [96, 56, 17, 13], [120, 68, 14, 11]
  ];
  for (const [cx, cy, rx, ry] of midCanopies) blossomCluster(staticBuf, cx, cy, rx, ry);

  // Pre-bake foreground swaying arch canopies into compact sparse buffers (left & right)
  function bakeCanopyGroup(list) {
    const buf = new Uint32Array(N * N);
    for (const [cx, cy, rx, ry] of list) blossomCluster(buf, cx, cy, rx, ry);
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i] && mask[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  const archL = bakeCanopyGroup([[24, 48, 25, 19], [48, 36, 20, 15], [30, 26, 24, 17], [56, 22, 16, 12], [17, 30, 16, 14]]);
  const archR = bakeCanopyGroup([[140, 48, 25, 19], [116, 36, 20, 15], [134, 26, 24, 17], [108, 22, 16, 12], [147, 30, 16, 14]]);

  function blitArch(g, dx) {
    const idx = g.idx, col = g.col;
    for (let i = 0; i < idx.length; i++) {
      const p = idx[i];
      const y = (p / N) | 0, x = (p - y * N) + dx;
      if (x >= X0 && x < X0 + W && mask[y * N + x]) out[y * N + x] = col[i];
    }
  }

  // Drifting fluttering sakura petals
  const petals = [];
  for (let i = 0; i < 42; i++) {
    petals.push([
      hash(i, 101) * 140,
      hash(i, 103) * 136,
      1 + (i % 2),
      i % 4 === 0 ? 1 : 0,
      hash(i, 107) * TAU,
      i % 3 === 0 ? SAKURA[7] : i % 3 === 1 ? SAKURA[5] : SAKURA[4]
    ]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    out.set(staticBuf);

    const sway = Math.round(Math.sin(a) * 1.8);
    blitArch(archL, sway);
    blitArch(archR, sway);

    // Countless swirling sakura petals drifting diagonally on spring breeze
    for (const [bx, by, spd, big, ph, col] of petals) {
      const u = ((t * spd + ph * 8) % 48) / 48;
      const fx = X0 + (((bx - u * W + Math.sin(u * TAU * 2 + ph) * 11) % W + W) % W);
      const fy = Y0 + (((by + u * H) % H + H) % H);
      px(out, fx, fy, col);
      if (big) {
        const tilt = Math.sin(a * 4 + ph) > 0 ? 1 : -1;
        px(out, fx + 1, fy, SAKURA[6]);
        px(out, fx + tilt, fy + 1, SAKURA[4]);
      } else if (Math.cos(a * 3 + ph) > 0.2) {
        px(out, fx + 1, fy + 1, SAKURA[6]);
      }
    }

    for (let i = 0; i < N * N; i++) if (border[i]) out[i] = FRAME_COL;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cherry_park_hi;
},
function(){
const bg_cozy_library_hi = (() => {
  // 静かな図書室 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 14, W = 140, H = 136, R = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N * N);
  const border = new Uint8Array(N * N);
  const staticBuf = new Uint32Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(c1, c2, t) {
    const r1 = c1 & 255, g1 = (c1 >>> 8) & 255, b1 = (c1 >>> 16) & 255;
    return pack(
      Math.round(r1 + ((c2 & 255) - r1) * t),
      Math.round(g1 + (((c2 >>> 8) & 255) - g1) * t),
      Math.round(b1 + (((c2 >>> 16) & 255) - b1) * t)
    );
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.5) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }
  for (let y = Y0 - 2; y <= Y0 + H + 1; y++) {
    for (let x = X0 - 2; x <= X0 + W + 1; x++) {
      const i = y * N + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] ||
          mask[i - 2] || mask[i + 2] || mask[i - N * 2] || mask[i + N * 2]) border[i] = 1;
    }
  }
  const FRAME_COL = rgb("#211418");

  const WALL = mkRamp(["#261718", "#3a231d", "#523226", "#6e4430", "#8b593c", "#aa724a"]);
  const WOOD = mkRamp(["#1c0f0c", "#321b14", "#4d2b1c", "#6c3f26", "#8e5834", "#b27446", "#d29660", "#ecc088"]);
  const BRASS = mkRamp(["#6c4212", "#aa7020", "#dfa838", "#ffe47c"]);
  const BOOKS = [
    ["#5a1622", "#9c2838", "#d8505a"],
    ["#143d2c", "#246c48", "#48a46c"],
    ["#172858", "#2b4a94", "#5078cc"],
    ["#6a4212", "#b0741c", "#e4aa38"],
    ["#3e1c52", "#6e348c", "#a460be"],
    ["#7a6850", "#b8a080", "#e4d2b4"],
    ["#164852", "#287c8a", "#4cb0bc"],
    ["#6a2818", "#a84628", "#dc7244"]
  ].map(mkRamp);

  function px(dst, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (mask[i]) dst[i] = c;
  }
  function rect(dst, x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(dst, x + i, y + j, c);
  }
  function oval(dst, cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(dst, x, y, c);
    }
  }
  function line(dst, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(dst, x, y, c);
      else oval(dst, x, y, w * 0.5, w * 0.5, c);
    }
  }

  function drawBookshelf(sx, sw) {
    // Deep recessed cabinet back panel
    rect(staticBuf, sx, Y0, sw, 108, WOOD[0]);
    rect(staticBuf, sx + 2, Y0, sw - 4, 106, WOOD[1]);
    // Five floor-to-ceiling timber shelves packed with rich leather-bound books
    const shelfYs = [16, 36, 56, 76, 96];
    for (let r = 0; r < shelfYs.length; r++) {
      const sy = shelfYs[r];
      const bookBottom = sy + 16;
      let bx = sx + 4;
      let idx = r * 11 + sx;
      while (bx < sx + sw - 6) {
        const bw = 4 + (idx % 3);
        const bh = 11 + ((idx * 5) % 5);
        const pal = BOOKS[idx % BOOKS.length];
        if (bx + bw <= sx + sw - 4) {
          // Leave occasional little space for leaning volume/scroll feel
          if (idx % 13 === 4 && bw >= 5) {
            for (let k = 0; k < bh; k++) {
              const lean = Math.round(k * 0.16);
              rect(staticBuf, bx + lean, bookBottom - k, bw - 1, 1, pal[1]);
              px(staticBuf, bx + lean, bookBottom - k, pal[2]);
              px(staticBuf, bx + lean + bw - 2, bookBottom - k, pal[0]);
            }
          } else {
            rect(staticBuf, bx, bookBottom - bh, bw, bh, pal[1]);
            rect(staticBuf, bx, bookBottom - bh, 1, bh, pal[2]);
            rect(staticBuf, bx + bw - 1, bookBottom - bh, 1, bh, pal[0]);
            rect(staticBuf, bx, bookBottom - bh, bw, 1, pal[0]);
            // Embossed gold spine bands
            if (idx % 2 === 0) rect(staticBuf, bx, bookBottom - bh + 3, bw, 1, BRASS[3]);
            if (idx % 3 !== 1 && bh > 12) rect(staticBuf, bx, bookBottom - 3, bw, 1, BRASS[2]);
          }
        }
        bx += bw + (idx % 7 === 0 ? 1 : 0);
        idx++;
      }
      // Heavy bevelled horizontal shelf plank with woodgrain
      rect(staticBuf, sx, bookBottom, sw, 4, WOOD[3]);
      rect(staticBuf, sx, bookBottom, sw, 1, WOOD[5]);
      rect(staticBuf, sx, bookBottom + 3, sw, 1, WOOD[0]);
      // Soft drop shadow cast just underneath each shelf onto books below
      if (r < shelfYs.length - 1) rect(staticBuf, sx + 2, bookBottom + 4, sw - 4, 2, WOOD[0]);
    }
    // Outer sturdy wooden pilasters flanking shelf unit
    rect(staticBuf, sx, Y0, 3, 108, WOOD[3]);
    rect(staticBuf, sx, Y0, 1, 108, WOOD[5]);
    rect(staticBuf, sx + sw - 3, Y0, 3, 108, WOOD[2]);
    rect(staticBuf, sx + sw - 1, Y0, 1, 108, WOOD[0]);
    // Bottom plinth kickplate
    rect(staticBuf, sx, 114, sw, 7, WOOD[2]);
    rect(staticBuf, sx, 114, sw, 1, WOOD[4]);
    rect(staticBuf, sx, 120, sw, 1, WOOD[0]);
  }

  // Warm cozy plaster back wall
  for (let y = Y0; y < 118; y++) {
    for (let x = X0; x < X0 + W; x++) {
      const grain = (hash(x, y) - 0.5) * 0.05;
      const lit = 0.62 - (y - 54) * 0.006 - Math.abs(x - 82) / 145 + grain;
      px(staticBuf, x, y, pick(WALL, clamp(lit, 0, 1), x, y, 0.5));
    }
  }
  // Ornate wooden baseboard trim
  rect(staticBuf, X0, 116, W, 5, WOOD[3]);
  rect(staticBuf, X0, 116, W, 1, WOOD[6]);
  rect(staticBuf, X0, 120, W, 1, WOOD[0]);

  // Polished varnished oak plank floor
  for (let y = 121; y < Y0 + H; y++) {
    const p = (y - 121) / 29;
    for (let x = X0; x < X0 + W; x++) {
      const seam = ((y - 121) % 6 === 0) || ((x + (y / 6 | 0) * 19) % 34 === 0);
      const grain = Math.sin(y * 1.4 + Math.sin(x * 0.08) * 1.6) * 0.07;
      const sunGlow = Math.max(0, 1 - Math.abs(x - 94) / 34) * 0.34;
      const c = seam ? WOOD[0] : pick(WOOD.slice(1), clamp(0.28 + sunGlow + (1 - p) * 0.16 + grain, 0, 1), x, y, 0.42);
      px(staticBuf, x, y, c);
    }
  }

  // Left and right floor-to-ceiling arched oak bookshelves
  drawBookshelf(12, 46);
  drawBookshelf(106, 46);

  // Brass rolling ladder rail + leaning oak ladder on right bookshelf
  rect(staticBuf, 106, 26, 46, 2, BRASS[2]);
  rect(staticBuf, 106, 26, 46, 1, BRASS[3]);
  line(staticBuf, 116, 27, 110, 125, WOOD[4], 2.5);
  line(staticBuf, 125, 27, 119, 125, WOOD[3], 2.5);
  for (let ly = 36; ly <= 116; ly += 13) {
    const shift = (ly - 27) * 6 / 98;
    line(staticBuf, 116 - shift, ly, 125 - shift, ly, WOOD[5], 2);
    line(staticBuf, 116 - shift, ly + 1, 125 - shift, ly + 1, WOOD[1], 1);
  }
  oval(staticBuf, 116, 27, 2.2, 2.2, BRASS[2]);
  oval(staticBuf, 125, 27, 2.2, 2.2, BRASS[2]);

  // Iconic grand round sunlit timber-framed casement pane in center wall
  const wx = 82, wy = 56, wr = 22.5;
  oval(staticBuf, wx, wy, wr + 5.2, wr + 5.2, WOOD[0]);
  oval(staticBuf, wx, wy, wr + 3.6, wr + 3.6, WOOD[4]);
  oval(staticBuf, wx, wy, wr + 1.8, wr + 1.8, WOOD[6]);
  oval(staticBuf, wx, wy, wr + 0.5, wr + 0.5, WOOD[2]);
  for (let y = Math.floor(wy - wr); y <= Math.ceil(wy + wr); y++) {
    for (let x = Math.floor(wx - wr); x <= Math.ceil(wx + wr); x++) {
      if ((x - wx) ** 2 + (y - wy) ** 2 <= (wr - 0.5) ** 2) {
        const treeY = 67 + Math.sin(x * 0.24) * 3.5 + Math.cos(x * 0.48) * 1.6;
        if (y > treeY) {
          const leafL = y > treeY + 6 ? "#307a3c" : (hash(x, y) > 0.6 ? "#8ee064" : "#56b448");
          px(staticBuf, x, y, rgb(leafL));
        } else if (y > 54 && Math.sin(x * 0.14) > -0.2) {
          px(staticBuf, x, y, rgb("#edf8ff"));
        } else {
          px(staticBuf, x, y, pick(mkRamp(["#6ab4fa", "#98d4ff", "#cdeaff", "#f0f9ff"]), clamp((y - 34) / 36, 0, 1), x, y, 0.4));
        }
      }
    }
  }
  // Ornate round casement cross mullions
  rect(staticBuf, wx - 2, wy - Math.round(wr), 4, Math.round(wr * 2), WOOD[3]);
  rect(staticBuf, wx - 1, wy - Math.round(wr), 1, Math.round(wr * 2), WOOD[5]);
  rect(staticBuf, wx - Math.round(wr), wy - 2, Math.round(wr * 2), 4, WOOD[3]);
  rect(staticBuf, wx - Math.round(wr), wy - 1, Math.round(wr * 2), 1, WOOD[5]);
  // Sunlit curved oak windowsill underneath
  rect(staticBuf, 57, 83, 50, 5, WOOD[5]);
  rect(staticBuf, 57, 83, 50, 1, WOOD[7]);
  rect(staticBuf, 57, 87, 50, 2, WOOD[1]);

  // Cozy wooden reading table centered beneath sill with stacked books & steaming mug
  rect(staticBuf, 65, 108, 34, 4, WOOD[6]);
  rect(staticBuf, 65, 108, 34, 1, WOOD[7]);
  rect(staticBuf, 68, 112, 4, 14, WOOD[2]);
  rect(staticBuf, 92, 112, 4, 14, WOOD[2]);
  rect(staticBuf, 68, 112, 1, 14, WOOD[4]);
  rect(staticBuf, 92, 112, 1, 14, WOOD[4]);
  // Stacked hardcover books on table
  rect(staticBuf, 71, 103, 13, 5, BOOKS[0][1]); rect(staticBuf, 71, 103, 13, 1, BOOKS[0][2]); rect(staticBuf, 72, 105, 11, 2, rgb("#f4ecd6"));
  rect(staticBuf, 73, 99, 10, 4, BOOKS[1][1]); rect(staticBuf, 73, 99, 10, 1, BOOKS[1][2]);
  // Small white ceramic tea mug
  rect(staticBuf, 89, 102, 5, 6, rgb("#e8e4ec"));
  rect(staticBuf, 89, 102, 2, 6, rgb("#ffffff"));
  px(staticBuf, 94, 104, rgb("#d4cedc")); px(staticBuf, 95, 105, rgb("#d4cedc")); px(staticBuf, 94, 106, rgb("#d4cedc"));

  // Warm sunlit pool cast onto wooden oak floorboards
  const poolBase = rgb("#e6b868"), poolCore = rgb("#f6db96");
  for (let y = 123; y <= 145; y++) {
    for (let x = 68; x <= 118; x++) {
      const d = Math.hypot((x - 93) / 24, (y - 134) / 9);
      if (d < 1.0 && mask[y * N + x]) {
        const i = y * N + x;
        staticBuf[i] = mix(staticBuf[i], d < 0.55 ? poolCore : poolBase, d < 0.55 ? 0.52 : 0.3);
      }
    }
  }

  // Precompute diagonal sunbeam mask (soft organic taper emerging from round casement)
  const rayTint = rgb("#fff0b8");
  const rayPixels = [];
  for (let y = 44; y <= 142; y++) {
    const f = (y - 44) / 98;
    const xL = 71 + f * 7;
    const xR = 96 + f * 20;
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      if (y < 78 && (x - wx) ** 2 + (y - wy) ** 2 > (wr - 1) ** 2 && f < 0.25) continue;
      const u = (x - xL) / (xR - xL);
      const mullion = Math.abs(u - 0.5) < 0.08 ? 0 : 1;
      const edgeFade = Math.sin(clamp(u, 0, 1) * Math.PI);
      if (mullion && edgeFade > 0.25 && ((x + y) & 1) === 0) {
        rayPixels.push([i, mix(staticBuf[i], rayTint, 0.22 * edgeFade * (1 - f * 0.35))]);
      }
    }
  }

  // Floating sunlit dust motes inside the diagonal rays
  const motes = [];
  for (let i = 0; i < 28; i++) {
    motes.push([
      68 + hash(i, 17) * 44,
      40 + hash(i, 29) * 96,
      hash(i, 41) * TAU,
      0.5 + (i % 3) * 0.35
    ]);
  }
  const moteBright = rgb("#fffbe4"), moteSoft = rgb("#f0d07c"), steamC = rgb("#f6f2e8");

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    out.set(staticBuf);

    // Subtle sunlit diagonal rays
    for (let k = 0; k < rayPixels.length; k++) {
      const pair = rayPixels[k];
      out[pair[0]] = pair[1];
    }

    // Gentle tea steam curl above table mug
    for (let k = 0; k < 10; k++) {
      const ph = ((t + k * 5) % 24) / 24;
      const sx = 91 + Math.sin(a * 2 + ph * 5) * 1.6;
      const sy = 100 - ph * 10;
      if (ph < 0.85) px(out, sx, sy, steamC);
    }

    // Shimmering dust motes floating gracefully upward through sunbeams
    for (const [bx, by, ph, spd] of motes) {
      const u = ((t * spd + ph * 6) % 48) / 48;
      const mx = bx + Math.sin(a * 2 + ph) * 3.8 + u * 8;
      const my = 40 + (((by - 40 - u * 52) % 96 + 96) % 96);
      const bright = Math.sin(a * 2 + ph) > -0.15;
      px(out, mx, my, bright ? moteBright : moteSoft);
    }

    for (let i = 0; i < N * N; i++) if (border[i]) out[i] = FRAME_COL;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cozy_library_hi;
},
function(){
const bg_dungeon_corridor_hi = (() => {
  // 石造りの迷宮 (hi) 12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const X0 = 12, Y0 = 14, W = 140, H = 136, R = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N * N);
  const border = new Uint8Array(N * N);
  const hexCache = {};

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >>> 16) & 255, (n >>> 8) & 255, n & 255);
    }
    return v;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mkRamp(list) { return list.map(rgb); }
  function pick(ramp, l, x, y, d = 0.45) {
    const idx = Math.floor(l * (ramp.length - 1) + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }

  for (let j = 0; j < H; j++) {
    const d = Math.min(j, H - 1 - j);
    const cut = d < R ? Math.round(R - Math.sqrt(R * R - (R - d - 0.5) * (R - d - 0.5))) : 0;
    for (let i = cut; i < W - cut; i++) mask[(Y0 + j) * N + (X0 + i)] = 1;
  }
  for (let y = Y0 - 2; y <= Y0 + H + 1; y++) {
    for (let x = X0 - 2; x <= X0 + W + 1; x++) {
      const i = y * N + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] ||
          mask[i - 2] || mask[i + 2] || mask[i - N * 2] || mask[i + N * 2]) border[i] = 1;
    }
  }
  const FRAME_COL = rgb("#12101c");

  const COOL = mkRamp(["#11121c", "#1c1f2e", "#2b3044", "#3d445d", "#545d7b", "#707a9c", "#929cbd"]);
  const WARM = mkRamp(["#1f1419", "#362120", "#543226", "#7a472e", "#a66436", "#d2883e", "#f4b458"]);
  const MOSS = mkRamp(["#132b1c", "#214e2a", "#367838", "#58a846", "#86d05e"]);
  const MORTAR = rgb("#0c0c14");
  const DOOR_DARK = rgb("#090912");
  const DOOR_FLOOR = rgb("#181926");
  const ARCH_STONE = mkRamp(["#1d2030", "#30354c", "#474e6c", "#646d8e", "#8892b4"]);

  const cx = 82, cy = 78;
  const torchL = { x: 38, y: 66 }, torchR = { x: 126, y: 66 };

  // Precompute geometry & base stone luminance + mortar flags + torch proximity
  const pixBase = new Float32Array(N * N);
  const pixKind = new Uint8Array(N * N); // 0=none, 1=mortar, 2=doorDark, 3=stone, 4=archStone, 5=moss
  const pixDistL = new Float32Array(N * N);
  const pixDistR = new Float32Array(N * N);

  for (let y = Y0; y < Y0 + H; y++) {
    for (let x = X0; x < X0 + W; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const dx = x - cx, dy = y - cy;
      const ax = Math.abs(dx) / 70, ay = Math.abs(dy) / 68;
      pixDistL[i] = Math.max(0, 1 - Math.hypot(x - torchL.x, y - torchL.y) / 56);
      pixDistR[i] = Math.max(0, 1 - Math.hypot(x - torchR.x, y - torchR.y) / 56);

      // Dark arched vanishing doorway at center
      if (Math.abs(dx) <= 22 && dy >= -20 && dy <= 28) {
        const inArch = dy >= -2 || (dx * dx + (dy + 2) * (dy + 2) <= 484);
        if (inArch) {
          pixKind[i] = 2;
          pixBase[i] = dy > 16 && Math.abs(dx) < 13 ? 1 : 0;
          continue;
        }
      }

      const backWall = ax < 0.48 && ay < 0.54;
      const depth = Math.max(ax, ay);
      if (backWall) {
        const row = (y / 11) | 0;
        const mortar = (y % 11 === 0) || ((x + (row & 1) * 9) % 18 === 0);
        const bevel = (y % 11 === 1) ? 0.14 : (y % 11 === 10) ? -0.14 : 0;
        pixKind[i] = mortar ? 1 : 3;
        pixBase[i] = clamp(0.24 + bevel + (hash(row, (x / 18 | 0)) - 0.5) * 0.14 + (hash(x, y) - 0.5) * 0.08, 0.05, 0.9);
      } else if (ax >= ay) {
        // Left & right perspective brick walls
        const z = 28 / (Math.abs(dx) + 0.2);
        const wy = dy * z;
        const row = Math.floor(wy / 6);
        const col = Math.floor(z * 11 + (row & 1) * 0.5);
        const fz = (z * 11) - Math.floor(z * 11);
        const fw = ((wy / 6) - row + 1) % 1;
        const mortar = fz < 0.12 || fw < 0.14;
        const bevel = fw < 0.26 ? 0.10 : fw > 0.88 ? -0.14 : 0;
        pixKind[i] = mortar ? 1 : 3;
        pixBase[i] = clamp(0.18 + depth * 0.36 + bevel + (hash(row, col) - 0.5) * 0.14 + (hash(x, y) - 0.5) * 0.07, 0.05, 0.92);
      } else if (dy < 0) {
        // Perspective vaulted stone ceiling
        const z = 28 / (Math.abs(dy) + 0.2);
        const u = dx * z * 0.45;
        const row = Math.floor(z * 9);
        const fu = ((u + (row & 1) * 2.2) % 4.4 + 4.4) % 4.4;
        const fz = (z * 9) - row;
        const mortar = fz < 0.14 || fu < 0.25;
        pixKind[i] = mortar ? 1 : 3;
        pixBase[i] = clamp(0.12 + depth * 0.30 + (hash(row, Math.floor(u)) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.06, 0.05, 0.82);
      } else {
        // Perspective wet cobbled floor stones
        const z = 28 / (Math.abs(dy) + 0.2);
        const u = dx * z * 0.42;
        const row = Math.floor(z * 10);
        const fu = ((u + (row & 1) * 2.0) % 4.0 + 4.0) % 4.0;
        const fz = (z * 10) - row;
        const mortar = fz < 0.15 || fu < 0.28;
        const bevel = fz < 0.30 ? 0.12 : fz > 0.88 ? -0.14 : 0;
        pixKind[i] = mortar ? 1 : 3;
        pixBase[i] = clamp(0.20 + depth * 0.36 + bevel + (hash(row, Math.floor(u)) - 0.5) * 0.16 + (hash(x, y) - 0.5) * 0.07, 0.05, 0.9);
      }
    }
  }

  function px(dst, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (mask[i]) dst[i] = c;
  }
  function rect(dst, x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(dst, x + i, y + j, c);
  }
  function oval(dst, cx0, cy0, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy0 - b); y <= Math.ceil(cy0 + b); y++) {
      const v = (y - cy0) / b;
      if (Math.abs(v) > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx0 - hw); x <= Math.ceil(cx0 + hw); x++) px(dst, x, y, c);
    }
  }

  // Carved stone archway blocks framing the dark vanishing hall
  const archBlocks = [];
  for (let s = 0; s <= 18; s++) {
    const th = Math.PI + (s / 18) * Math.PI;
    archBlocks.push([cx + Math.cos(th) * 23.5, cy - 2 + Math.sin(th) * 21.5]);
  }
  // Lush moss tufts clinging to damp dungeon stone crevices
  const mossSpots = [
    [22, 134, 8, 5], [33, 140, 6, 4], [48, 124, 5, 3], [116, 127, 6, 4], [136, 136, 8, 5],
    [21, 114, 5, 3.5], [142, 112, 6, 4], [52, 102, 4, 2.6], [112, 104, 4, 2.6], [30, 36, 6, 3.5], [132, 34, 5, 3]
  ];

  // Cobwebs in upper corners
  const cobC = rgb("#4c546e");
  const ironDk = rgb("#1e1d2b"), ironMd = rgb("#3f445c"), ironHi = rgb("#7e86a4"), woodH = rgb("#5e3620");
  const flRed = rgb("#df3218"), flOrng = rgb("#ff861c"), flYel = rgb("#ffe24c"), flCore = rgb("#fffbe4");
  const puddleC = rgb("#141e32"), puddleSheen = rgb("#426498"), puddleWarm = rgb("#f0a448");

  function drawTorch(tx, ty, t, phase) {
    const pulse = Math.sin((t * TAU / 12) + phase) * 0.5 + 0.5;
    const sway = Math.round(Math.sin((t * TAU / 16) + phase) * 2.0);
    // Heavy wrought-iron bracket & sconce cup
    rect(out, tx - 3, ty + 5, 6, 18, ironDk);
    rect(out, tx - 2, ty + 5, 2, 18, ironMd);
    rect(out, tx - 5, ty + 3, 10, 4, ironMd);
    rect(out, tx - 5, ty + 3, 10, 1, ironHi);
    rect(out, tx - 2, ty + 6, 4, 15, woodH);
    // Blazing multi-layered flickering flame
    const fh = 13 + Math.round(pulse * 5);
    for (let j = 0; j < fh; j++) {
      const f = j / fh;
      const sx = tx + Math.round(sway * f * f);
      const hw = Math.max(0, Math.round((1 - f * 0.88) * 5.2));
      for (let i = -hw; i <= hw; i++) {
        let col = flRed;
        const nrm = Math.abs(i) / (hw + 0.5);
        if (nrm < 0.72 && f < 0.76) col = flOrng;
        if (nrm < 0.44 && f < 0.54) col = flYel;
        if (j >= 1 && j <= 4 && Math.abs(i) <= 1) col = flCore;
        px(out, sx + i, ty + 2 - j, col);
      }
    }
    // Floating bright embers drifting upward
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8 + Math.round(phase * 4)) % 24) / 24;
      const ex = tx + sway + Math.sin(u * TAU * 2 + k) * 3.2;
      const ey = ty - fh - u * 16;
      if (u < 0.88) px(out, ex, ey, u < 0.4 ? flYel : flOrng);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const a = t * TAU / 48;
    const flickL = 0.84 + Math.sin(a * 4) * 0.14 + Math.sin(a * 9) * 0.08;
    const flickR = 0.84 + Math.cos(a * 4 + 1.2) * 0.14 + Math.sin(a * 7) * 0.08;

    // 1. Dynamically lit stone corridor masonry
    for (let y = Y0; y < Y0 + H; y++) {
      const sy = y * N;
      for (let x = X0; x < X0 + W; x++) {
        const i = sy + x;
        const k = pixKind[i];
        if (!k) continue;
        if (k === 1) { out[i] = MORTAR; continue; }
        if (k === 2) { out[i] = pixBase[i] > 0 ? DOOR_FLOOR : DOOR_DARK; continue; }
        const glow = pixDistL[i] * flickL * 0.86 + pixDistR[i] * flickR * 0.86;
        const ramp = glow > 0.22 ? WARM : COOL;
        out[i] = pick(ramp, clamp(pixBase[i] + glow * 0.52, 0, 1), x, y, 0.4);
      }
    }

    // 2. Sculpted stone archway frame blocks around dark entrance
    rect(out, 55, 72, 6, 34, ARCH_STONE[1]);
    rect(out, 55, 72, 2, 34, ARCH_STONE[3]);
    rect(out, 103, 72, 6, 34, ARCH_STONE[1]);
    rect(out, 107, 72, 2, 34, ARCH_STONE[0]);
    for (let s = 0; s < archBlocks.length; s++) {
      const [ax0, ay0] = archBlocks[s];
      oval(out, ax0, ay0, 3.8, 3.8, s % 2 === 0 ? ARCH_STONE[2] : ARCH_STONE[1]);
      oval(out, ax0 - 0.8, ay0 - 1.0, 2.2, 1.8, ARCH_STONE[3]);
      px(out, ax0 - 1, ay0 - 1.5, ARCH_STONE[4]);
    }

    // 3. Delicate cobwebs clinging inside upper corridor corners
    for (let k = 0; k < 14; k++) {
      px(out, 14 + k, 28 - Math.round(k * 0.6), cobC);
      px(out, 150 - k, 28 - Math.round(k * 0.6), cobC);
      if (k % 3 === 0) {
        px(out, 14 + k, 28 + Math.round(k * 0.2), cobC);
        px(out, 150 - k, 28 + Math.round(k * 0.2), cobC);
      }
    }

    // 4. Damp green moss patches along lower brick joints & corners
    for (const [mx, my, rx, ry] of mossSpots) {
      oval(out, mx, my, rx, ry, MOSS[0]);
      oval(out, mx - 1, my - 0.6, rx * 0.8, ry * 0.72, MOSS[2]);
      oval(out, mx - 1.8, my - 1.4, rx * 0.48, ry * 0.42, MOSS[3]);
      px(out, mx - 2, my - 1.8, MOSS[4]);
    }

    // 5. Cold shallow puddle on cobbled floor reflecting both torchlights
    oval(out, 86, 128, 16, 4.6, puddleC);
    oval(out, 78, 127, 5, 1.4, puddleSheen);
    oval(out, 92, 129, 4, 1.2, flickR > 0.86 ? puddleWarm : puddleSheen);
    oval(out, 74, 129, 3, 1.0, flickL > 0.86 ? puddleWarm : puddleSheen);

    // 6. Blazing left and right iron wall torches
    drawTorch(torchL.x, torchL.y, t, 0.0);
    drawTorch(torchR.x, torchR.y, t, 2.5);

    for (let i = 0; i < N * N; i++) if (border[i]) out[i] = FRAME_COL;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_dungeon_corridor_hi;
}
]);
