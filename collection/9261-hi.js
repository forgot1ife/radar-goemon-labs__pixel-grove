window.pixelBatch("9261-hi",[
function(){
const terr_pond_lily_hi = (() => {
  // 睡蓮の池　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const waterFlag = new Uint8Array(N * N);
  const waterDepth = new Float32Array(N * N);
  const waterBase = new Uint32Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function ramp(arr) { return arr.map(hex); }
  function pick(r, v, x, y, d = 0.35) {
    const t = v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d;
    const i = Math.round(t);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  const R_SOIL = ramp(["#2c1814", "#44261c", "#5d3523", "#77462d", "#935a38", "#ab6e44"]);
  const R_GRASS = ramp(["#173822", "#20512a", "#2f6e33", "#488f39", "#69b044", "#8fd055", "#bde678"]);
  const R_WATER = ramp(["#12456e", "#17608f", "#227db0", "#339ecc", "#52bfe0", "#82dbf0", "#b8f1fa", "#e2fcff"]);
  const R_STONE = ramp(["#303542", "#484f5e", "#636b7a", "#838c9b", "#a7b0be", "#ced6e0"]);
  const R_PAD = ramp(["#184227", "#235c32", "#347b3d", "#4c9d48", "#70be57", "#9cd96f"]);
  const R_PETAL = ramp(["#c8b5c8", "#e8dae6", "#f8eff5", "#fff9fd", "#ffffff"]);
  const R_BLUSH = ramp(["#c97592", "#e89ab3", "#f7c1d1", "#fde1e9"]);
  const R_REED = ramp(["#2b140d", "#4f2516", "#733920", "#964f2c", "#ba6e40"]);
  const R_STEM = ramp(["#1c3e20", "#2f612a", "#488435", "#6aa846"]);
  const R_OUT = hex("#1b1926");
  const R_OUT_W = hex("#281a24");
  const R_GOLD_BODY = ramp(["#8a2a12", "#c8431b", "#ef6824", "#ff9638", "#ffc45e"]);
  const R_GOLD_SUB = ramp(["#305e78", "#5d6a6c", "#9c6d4e", "#cc7846", "#ea9250"]);
  const R_CAUSTIC = hex("#ccfaff");
  const R_RIPPLE = hex("#e5feff");
  const R_FLOWER_W = hex("#fff8f4");
  const R_FLOWER_Y = hex("#ffd448");
  const R_FLOWER_C = hex("#ff9ab0");

  const cx = 82, cy = 83;
  const rxOut = 66, ryOut = 42;
  const rxPool = 50, ryPool = 30;
  const skirtH = 22;

  function rimDist(dx, dy, rx, ry) {
    const ang = Math.atan2(dy, dx);
    const wob = 1 + 0.035 * Math.sin(ang * 3 + 0.4) + 0.025 * Math.cos(ang * 5 - 0.8);
    return Math.hypot(dx / (rx * wob), dy / (ry * wob));
  }

  function put(x, y, c, target = base) {
    x = x | 0; y = y | 0;
    if (x > 3 && y > 3 && x < N - 4 && y < N - 4) target[y * N + x] = c;
  }

  // Ground diorama: layered soil cliff, grassy island rim, crystal pond basin
  const occ = new Uint8Array(N * N);
  for (let y = 26; y <= 146; y++) {
    for (let x = 10; x <= 154; x++) {
      const dx = x - cx;
      const dyTop = y - cy;
      const dTop = rimDist(dx, dyTop, rxOut, ryOut);
      if (dTop <= 1) {
        const idx = y * N + x;
        occ[idx] = 1;
        const dPool = rimDist(dx + 1, dyTop - 1, rxPool, ryPool);
        if (dPool <= 1) {
          waterFlag[idx] = 1;
          const depth = clamp(1 - dPool, 0, 1);
          waterDepth[idx] = depth;
          // Pond bed: deeper teal in middle, brighter aqua near bank with pebbles
          const peb = noise(x * 0.24 + 3.1, y * 0.24 - 1.7);
          const peb2 = noise(x * 0.55 - 2, y * 0.55 + 4);
          let v = 0.72 - depth * 0.52 + (dx * -0.002) + (dyTop * -0.003);
          if (dPool > 0.78) {
            v = 0.56 + (dPool - 0.78) * 1.1;
            if (peb > 0.62) v -= 0.14;
            if (peb2 > 0.74) v += 0.1;
          } else if (peb > 0.73 && dPool > 0.42) {
            v += 0.08;
          }
          // Subtle inner bank shadow along north-west edge
          if (dPool > 0.86 && dyTop < 4) v -= 0.34;
          else if (dPool > 0.90) v -= 0.22;
          const c = pick(R_WATER, clamp(v, 0, 1), x, y, 0.35);
          base[idx] = c;
          waterBase[idx] = c;
        } else {
          // Lush mossy grassy bank
          const n1 = noise(x * 0.14, y * 0.14);
          const n2 = noise(x * 0.36 + 7, y * 0.36 - 4);
          let v = 0.55 + (1 - dTop) * 0.18 - dx * 0.0035 - dyTop * 0.004 + (n1 - 0.5) * 0.35 + (n2 - 0.5) * 0.2;
          if (dPool < 1.07 && dyTop < 2) v -= 0.18;
          if (dPool < 1.08 && dyTop > 6) v += 0.14;
          if (dTop > 0.91 && dyTop > 0) v -= 0.22;
          if (hash(x, y) > 0.9 && v > 0.48) v += 0.14;
          base[idx] = pick(R_GRASS, clamp(v, 0, 1), x, y, 0.3);
        }
        continue;
      }
      // Soil cliff / rounded diorama underside
      const dyBase = y - (cy + skirtH * Math.pow(clamp(1 - (dx / (rxOut * 1.03)) ** 2, 0, 1), 0.32));
      const dBot = rimDist(dx, dyBase, rxOut * 0.97, ryOut * 0.95);
      if (dyTop > 0 && dBot <= 1) {
        const yEdge = cy + Math.sqrt(Math.max(0, 1 - (dx / (rxOut * 1.03)) ** 2)) * ryOut;
        const drop = y - yEdge;
        if (drop >= -2 && drop <= skirtH + 8) {
          const idx = y * N + x;
          occ[idx] = 1;
          const nStr = noise(x * 0.18, y * 0.28);
          const wave = Math.sin(x * 0.19) * 2.2 + Math.cos(x * 0.43) * 1.1;
          const turfLine = 6.5 + wave + (nStr - 0.5) * 3;
          if (drop < turfLine) {
            const v = 0.45 + (turfLine - drop) * 0.045 - dx * 0.0025 + (nStr - 0.5) * 0.28;
            base[idx] = pick(R_GRASS, clamp(v, 0.05, 0.92), x, y, 0.3);
          } else if (drop < turfLine + 2.2) {
            base[idx] = R_SOIL[0];
          } else {
            const nRock = noise(x * 0.22 + 5, y * 0.22);
            const strata = Math.sin(y * 0.42 + nRock * 2.8) * 0.14;
            let v = 0.62 - (drop - turfLine) * 0.025 - dx * 0.0025 + strata + (nRock - 0.5) * 0.25;
            if (hash(x, y) > 0.94) v += 0.18;
            if (hash(x, y) < 0.06) v -= 0.18;
            base[idx] = pick(R_SOIL, clamp(v, 0, 1), x, y, 0.35);
          }
        }
      }
    }
  }

  // Helper to paint textured boulders on bank
  function drawBoulder(bx, by, rx, ry, mossy) {
    const tmp = [];
    for (let y = Math.floor(by - ry - 2); y <= Math.ceil(by + ry + 2); y++) {
      for (let x = Math.floor(bx - rx - 2); x <= Math.ceil(bx + rx + 2); x++) {
        const u = (x - bx) / rx, v = (y - by) / ry;
        const wob = 1 + 0.12 * noise(x * 0.35 + bx, y * 0.35 + by);
        const d = (u * u + v * v * (v > 0 ? 1.25 : 0.95)) / wob;
        if (d > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d));
        const facet = noise(x * 0.28 + 11, y * 0.28 - 3);
        let l = 0.28 + 0.68 * (-0.45 * u - 0.55 * v + 0.68 * z) + (facet - 0.5) * 0.22;
        if (v > 0.58) l -= 0.25;
        let c = pick(R_STONE, clamp(l, 0, 1), x, y, 0.3);
        if (mossy && v < -0.25 && noise(x * 0.4, y * 0.4) > 0.42) {
          c = pick(R_GRASS, clamp(0.45 + 0.4 * (-u * 0.4 - v * 0.5) + facet * 0.2, 0.15, 0.92), x, y, 0.25);
        }
        tmp.push([x, y, c]);
      }
    }
    const set = new Set();
    for (const [x, y] of tmp) set.add(y * N + x);
    for (const [x, y] of tmp) {
      if (!set.has(y * N + x - 1)) put(x - 1, y, R_OUT);
      if (!set.has(y * N + x + 1)) put(x + 1, y, R_OUT);
      if (!set.has((y - 1) * N + x)) put(x, y - 1, R_OUT);
      if (!set.has((y + 1) * N + x)) put(x, y + 1, R_OUT);
      if (y > by + ry * 0.3 && !waterFlag[(y + 1) * N + x]) occ[(y + 1) * N + x] = 1;
    }
    for (const [x, y, c] of tmp) { put(x, y, c); occ[y * N + x] = 1; }
  }

  // Contact shadow & rocks on the left/right bank
  drawBoulder(29, 77, 10, 7, true);
  drawBoulder(37, 83, 6, 4.5, false);
  drawBoulder(131, 95, 11, 8, true);
  drawBoulder(123, 101, 6, 4.5, false);
  drawBoulder(98, 46, 6, 4, true);

  // Tiny wild grass blades & wildflowers along bank
  const tufts = [[25, 92], [35, 102], [49, 112], [65, 117], [96, 118], [116, 109], [139, 86], [135, 70], [118, 52], [44, 52], [26, 65], [75, 44]];
  for (const [tx, ty] of tufts) {
    for (let k = -1; k <= 1; k++) {
      const h = 4 + Math.floor(hash(tx + k, ty) * 4);
      for (let j = 0; j < h; j++) {
        const px = tx + k * 2 + Math.round(k * j * 0.25);
        const py = ty - j;
        put(px, py, j === h - 1 ? R_GRASS[6] : j > 1 ? R_GRASS[4] : R_GRASS[2]);
        occ[py * N + px] = 1;
      }
    }
  }
  const flowers = [[48, 113, 0], [56, 116, 1], [107, 115, 0], [113, 111, 1], [29, 98, 0], [136, 75, 1], [54, 48, 0]];
  for (const [fx, fy, t] of flowers) {
    const col = t ? R_FLOWER_C : R_FLOWER_W;
    put(fx - 1, fy, col); put(fx + 1, fy, col); put(fx, fy - 1, col); put(fx, fy + 1, col);
    put(fx, fy, R_FLOWER_Y);
  }

  // Build selective outline around the static island
  const baseOutlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { baseOutlined[i] = base[i]; continue; }
      if (base[i - 1] || base[i + 1] || base[i - N] || base[i + N]) {
        baseOutlined[i] = y > 106 ? R_OUT : R_OUT_W;
      }
    }
  }
  // Thicken bottom rim 1px for solid diorama weight
  for (let y = 100; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!baseOutlined[i] && base[i - N] && !base[i + N]) baseOutlined[i] = R_OUT;
    }
  }
  base.set(baseOutlined);

  // Build lily pad + lotus blossom helper stamps
  function makePad(rx, ry, notchAng, withFlower, flowerScale, blush) {
    const W = rx * 2 + 12, H = ry * 2 + 16;
    const cxp = Math.floor(W / 2), cyp = Math.floor(H / 2) + 2;
    const px = new Uint32Array(W * H);
    const sh = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cxp, dy = y - cyp;
        const ang = Math.atan2(dy, dx);
        let da = ang - notchAng;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1 && Math.abs(da) > 0.24) {
          const i = y * W + x;
          // Radial veins
          const vein = Math.pow(Math.abs(Math.sin(ang * 7.5)), 12);
          const edgeCurl = d > 0.87 ? (d - 0.87) / 0.13 : 0;
          let v = 0.56 - dx * 0.012 - dy * 0.018 + (1 - d) * 0.12 - vein * 0.18 + edgeCurl * 0.22;
          if (Math.abs(da) < 0.34) v -= 0.16;
          if (d < 0.16) v += 0.18;
          px[i] = pick(R_PAD, clamp(v, 0, 1), x, y, 0.3);
          if (y + 2 < H && x + 1 < W) sh[(y + 2) * W + (x + 1)] = 1;
        }
      }
    }
    // Crisp dark-green rim around pad
    const outlined = new Uint32Array(px);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (px[i]) continue;
        if (px[i - 1] || px[i + 1] || px[i - W] || px[i + W]) outlined[i] = R_PAD[0];
      }
    }
    if (withFlower) {
      const fx = cxp - 1, fy = cyp - 3;
      const rings = [
        { n: 7, r: 9.5 * flowerScale, pr: 4.2 * flowerScale, py: 2.3 * flowerScale, off: 0.2, pal: blush ? R_BLUSH : R_PETAL, tilt: 0.35 },
        { n: 6, r: 6.0 * flowerScale, pr: 3.4 * flowerScale, py: 2.6 * flowerScale, off: 0.7, pal: R_PETAL, tilt: 0.55 },
        { n: 5, r: 2.8 * flowerScale, pr: 2.1 * flowerScale, py: 2.0 * flowerScale, off: 0.35, pal: R_PETAL, tilt: 0.85 }
      ];
      for (const ring of rings) {
        for (let k = 0; k < ring.n; k++) {
          const a = ring.off + k * Math.PI * 2 / ring.n;
          const ox = fx + Math.cos(a) * ring.r * 0.75;
          const oy = fy + Math.sin(a) * ring.r * 0.42 - ring.tilt * 2.4;
          const ca = Math.cos(a), sa = Math.sin(a);
          const minX = Math.max(1, Math.floor(ox - 6)), maxX = Math.min(W - 2, Math.ceil(ox + 6));
          const minY = Math.max(1, Math.floor(oy - 6)), maxY = Math.min(H - 2, Math.ceil(oy + 6));
          const ppts = [];
          for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
              const u = ((x - ox) * ca + (y - oy) * sa) / ring.pr;
              const v = ((y - oy) * ca - (x - ox) * sa) / ring.py;
              const rr = u * u + v * v * (1 + 0.35 * Math.max(0, u));
              if (rr <= 1) {
                const l = clamp(0.45 + 0.48 * (1 - rr) + u * 0.16 - (y - fy) * 0.04, 0, 1);
                ppts.push([x, y, pick(ring.pal, l, x, y, 0.25)]);
              }
            }
          }
          const ps = new Set(ppts.map(p => p[1] * W + p[0]));
          for (const [x, y] of ppts) {
            if (!ps.has(y * W + x - 1)) outlined[y * W + x - 1] = blush ? hex("#7c3e55") : hex("#735c6e");
            if (!ps.has(y * W + x + 1)) outlined[y * W + x + 1] = blush ? hex("#7c3e55") : hex("#735c6e");
            if (!ps.has((y - 1) * W + x)) outlined[(y - 1) * W + x] = blush ? hex("#7c3e55") : hex("#735c6e");
            if (!ps.has((y + 1) * W + x)) outlined[(y + 1) * W + x] = blush ? hex("#7c3e55") : hex("#735c6e");
          }
          for (const [x, y, c] of ppts) outlined[y * W + x] = c;
        }
      }
      // Golden lotus stamen center
      for (let y = -2; y <= 2; y++) {
        for (let x = -3; x <= 3; x++) {
          if ((x * x) / 9 + (y * y) / 4 <= 1) {
            const tx = Math.round(fx + x), ty = Math.round(fy - 2 + y);
            outlined[ty * W + tx] = y < 0 ? hex("#fff19c") : x < 0 ? hex("#ffca3a") : hex("#de8518");
          }
        }
      }
    }
    const idx = [], col = [], shIdx = [];
    for (let i = 0; i < W * H; i++) {
      if (outlined[i]) { idx.push(i); col.push(outlined[i]); }
      else if (sh[i]) shIdx.push(i);
    }
    return { W, H, cxp, cyp, idx: Int32Array.from(idx), col: Uint32Array.from(col), shIdx: Int32Array.from(shIdx) };
  }

  const pads = [
    { x: 64, y: 74, ph: 0.0, s: makePad(18, 12, -0.5, true, 1.05, false) },
    { x: 100, y: 89, ph: 1.8, s: makePad(16, 10, 0.7, true, 0.9, true) },
    { x: 85, y: 67, ph: 3.4, s: makePad(12, 8, 2.3, false, 0, false) },
    { x: 56, y: 95, ph: 4.9, s: makePad(9, 6, -2.1, false, 0, false) }
  ];

  // Cattails at back rim (animated gentle sway)
  const reeds = [
    { bx: 53, by: 48, h: 25, lean: -5, ph: 0.3, head: true },
    { bx: 59, by: 46, h: 19, lean: -2, ph: 1.2, head: false },
    { bx: 106, by: 48, h: 27, lean: 4, ph: 2.0, head: true },
    { bx: 112, by: 50, h: 21, lean: 7, ph: 3.1, head: true },
    { bx: 116, by: 52, h: 16, lean: 9, ph: 4.0, head: false }
  ];

  // Precompute active water pixel coordinates for fast ripple/caustic updates
  const waterIdx = [];
  for (let i = 0; i < N * N; i++) if (waterFlag[i]) waterIdx.push(i);

  function drawFish(fx, fy, ang, wag, tint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pal = tint ? R_GOLD_SUB : R_GOLD_BODY;
    // Draw plump fish body + swaying caudal fin
    for (let s = -7; s <= 6; s++) {
      const halfW = s > 0 ? Math.max(0.6, 3.1 * Math.sin(((6 - s) / 6) * Math.PI * 0.55 + 0.2)) : Math.max(0.4, 2.6 * (1 + s / 8));
      const tailOff = s < -2 ? wag * ((-2 - s) / 5) * 1.9 : 0;
      const wMax = s < -4 ? 2.4 * ((-3.5 - s) / 3.5) : halfW;
      for (let w = -Math.ceil(wMax); w <= Math.ceil(wMax); w++) {
        if (s < -4 && Math.abs(w) < 0.7 && s < -5) continue;
        const wx = Math.round(fx + s * ca - (w + tailOff) * sa);
        const wy = Math.round(fy + s * sa + (w + tailOff) * ca);
        if (wx < 0 || wy < 0 || wx >= N || wy >= N) continue;
        const idx = wy * N + wx;
        if (!waterFlag[idx]) continue;
        let v = 0.65 - Math.abs(w) * 0.14 + (s > 1 ? 0.18 : 0) - (s < -3 ? 0.22 : 0);
        if (s > 4 && Math.abs(w) === 1) v = 0.08;
        const c = pick(pal, clamp(v, 0, 1), wx, wy, 0.25);
        out[idx] = tint ? mix(waterBase[idx], c, 0.62) : mix(waterBase[idx], c, 0.84);
      }
    }
  }

  function stampPad(p, ox, oy) {
    const s = p.s;
    const x0 = Math.round(p.x + ox) - s.cxp;
    const y0 = Math.round(p.y + oy) - s.cyp;
    // Soft darkened water contact shadow
    for (let i = 0; i < s.shIdx.length; i++) {
      const k = s.shIdx[i];
      const x = x0 + (k % s.W), y = y0 + ((k / s.W) | 0);
      if (x >= 0 && y >= 0 && x < N && y < N) {
        const ti = y * N + x;
        if (waterFlag[ti]) out[ti] = mix(out[ti], R_WATER[0], 0.36);
      }
    }
    for (let i = 0; i < s.idx.length; i++) {
      const k = s.idx[i];
      const x = x0 + (k % s.W), y = y0 + ((k / s.W) | 0);
      if (x > 2 && y > 2 && x < N - 3 && y < N - 3) out[y * N + x] = s.col[i];
    }
  }

  function drawReed(r, sway) {
    const steps = r.h;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const rx = Math.round(r.bx + (r.lean + sway) * t * t);
      const ry = Math.round(r.by - i);
      if (ry < 6 || rx < 6 || rx > N - 7) continue;
      // Outline
      if (out[ry * N + rx - 1] === 0 || base[ry * N + rx - 1] === 0) out[ry * N + rx - 1] = R_OUT_W;
      out[ry * N + rx + 1] = R_OUT_W;
      out[ry * N + rx] = t > 0.72 ? R_STEM[3] : t > 0.35 ? R_STEM[2] : R_STEM[1];
      // Cattail velvety sausage head
      if (r.head && i >= steps - 10 && i <= steps - 3) {
        for (let dx = -2; dx <= 2; dx++) {
          const isEdge = Math.abs(dx) === 2 || i === steps - 10 || i === steps - 3;
          const idx = ry * N + rx + dx;
          out[idx] = isEdge ? R_REED[0] : dx === -1 ? R_REED[4] : dx === 0 ? R_REED[2] : R_REED[1];
        }
      }
    }
    // Arched thin leaf blade beside reed
    for (let i = 0; i < Math.floor(r.h * 0.72); i++) {
      const t = i / (r.h * 0.72);
      const lx = Math.round(r.bx + (r.lean < 0 ? -1 : 1) * (1 + t * 5.5) + sway * t * 0.8);
      const ly = Math.round(r.by - i * 0.92);
      if (ly > 6 && lx > 6 && lx < N - 7) out[ly * N + lx] = t > 0.55 ? R_STEM[3] : R_STEM[2];
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Subtle animated water ripples & caustic shimmer ribbons
    for (let i = 0; i < waterIdx.length; i++) {
      const idx = waterIdx[i];
      const x = idx % N, y = (idx / N) | 0;
      const d = waterDepth[idx];
      const w1 = Math.sin(x * 0.24 + y * 0.12 - t * 2);
      const w2 = Math.sin(x * 0.17 - y * 0.28 + t);
      const caustic = w1 * w2;
      if (caustic > 0.72 && d > 0.15) {
        out[idx] = caustic > 0.86 ? R_RIPPLE : mix(waterBase[idx], R_CAUSTIC, 0.55);
      } else if (caustic < -0.78 && d > 0.25) {
        out[idx] = mix(waterBase[idx], R_WATER[0], 0.25);
      }
    }

    // Concentric gentle expanding water ripples around lily pads
    const rPhase = (f % 24) / 24;
    const rad = 12 + rPhase * 15;
    if (rPhase < 0.88) {
      for (let a = 0; a < 28; a++) {
        const ang = a * Math.PI * 2 / 28;
        const rx = Math.round(64 + Math.cos(ang) * rad);
        const ry = Math.round(75 + Math.sin(ang) * rad * 0.62);
        const idx = ry * N + rx;
        if (waterFlag[idx] && (a + f) % 3 !== 0) {
          out[idx] = rPhase > 0.5 ? mix(waterBase[idx], R_RIPPLE, 0.45) : R_RIPPLE;
        }
      }
    }
    const rPhase2 = ((f + 12) % 24) / 24;
    const rad2 = 10 + rPhase2 * 13;
    if (rPhase2 < 0.85) {
      for (let a = 0; a < 24; a++) {
        const ang = a * Math.PI * 2 / 24;
        const rx = Math.round(101 + Math.cos(ang) * rad2);
        const ry = Math.round(90 + Math.sin(ang) * rad2 * 0.62);
        const idx = ry * N + rx;
        if (waterFlag[idx] && (a + f) % 2 === 0) out[idx] = mix(waterBase[idx], R_RIPPLE, 0.6);
      }
    }

    // Two vivid red-orange goldfish gliding along smooth figure-8/oval loops
    const a1 = t + 0.4;
    const fx1 = 92 + Math.cos(a1) * 23;
    const fy1 = 81 + Math.sin(a1) * 14;
    const dx1 = -Math.sin(a1) * 23, dy1 = Math.cos(a1) * 14;
    drawFish(fx1, fy1, Math.atan2(dy1, dx1), Math.sin(t * 6), false);

    const a2 = -t + 2.6;
    const fx2 = 76 + Math.cos(a2) * 20;
    const fy2 = 90 + Math.sin(a2) * 11;
    const dx2 = Math.sin(a2) * 20, dy2 = -Math.cos(a2) * 11;
    drawFish(fx2, fy2, Math.atan2(dy2, dx2), Math.sin(t * 6 + 2.1), true);

    // Floating lily pads with gentle bob & drift
    for (const p of pads) {
      const ox = Math.sin(t + p.ph) * 1.6;
      const oy = Math.cos(t * 2 + p.ph) * 0.8;
      stampPad(p, ox, oy);
    }

    // Swaying back-rim cattails
    for (const r of reeds) {
      drawReed(r, Math.sin(t + r.ph) * 2.4);
    }

    // Crisp sunlit water twinkle sparkles
    const sparkles = [[76, 62, 0], [116, 78, 12], [50, 82, 24], [89, 102, 36]];
    for (const [sx, sy, st] of sparkles) {
      const ph = (f - st + 48) % 48;
      if (ph < 9) {
        const len = [0, 1, 2, 3, 2, 1, 0, 0, 0][ph];
        if (len > 0) {
          out[sy * N + sx] = hex("#ffffff");
          for (let k = 1; k <= len; k++) {
            out[sy * N + sx - k] = R_RIPPLE;
            out[sy * N + sx + k] = R_RIPPLE;
            out[(sy - k) * N + sx] = R_RIPPLE;
            out[(sy + k) * N + sx] = R_RIPPLE;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_pond_lily_hi;
},
function(){
const terr_cave_entrance_hi = (() => {
  // 洞窟の入り口　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.35) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_ROCK = ramp(["#26181c", "#3e2521", "#593525", "#76492c", "#945f34", "#b27841", "#cc9554", "#e3b46e"]);
  const R_ARCH = ramp(["#1e141a", "#352222", "#4e332b", "#6b4736", "#895e42", "#a87951", "#c99864"]);
  const R_FLOOR = ramp(["#22161b", "#3a2521", "#543627", "#724b2e", "#936539", "#b58249"]);
  const R_MOSS = ramp(["#15301f", "#214b27", "#32682f", "#4b8937", "#6eab42", "#97cb56"]);
  const R_VOID = ramp(["#0e0c18", "#151225", "#1d1a33", "#272342"]);
  const R_WOOD = ramp(["#2b1512", "#4a2417", "#6d3920", "#91502a", "#b66d37"]);
  const R_IRON = ramp(["#1d1e2b", "#35394a", "#52586c", "#747c91"]);
  const R_WARM = hex("#ffaa3d");
  const R_GOLD = hex("#ffdd78");
  const R_CORE = hex("#fffbe0");
  const R_ORANGE = hex("#ff7722");
  const R_EMBER = hex("#d83c18");
  const R_OUT = hex("#1d131a");

  const occ = new Uint8Array(N * N);
  const matId = new Uint8Array(N * N); // 1=rock, 2=arch, 3=floor, 4=moss, 5=void
  const tx = 123, ty = 78;

  // Rugged domed rocky mountain mound with flat earthy base
  for (let y = 18; y <= 146; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = x - 80;
      const dy = y - 130;
      // Mountain contour tapering steeply toward bumpy rocky brow
      const hNorm = (130 - y) / 106;
      if (y <= 142 && y >= 22) {
        const browWob = (noise(x * 0.14, 1.3) - 0.5) * 14 + (noise(x * 0.31, 4.7) - 0.5) * 6 + Math.sin(x * 0.13) * 3;
        const maxH = 101 * Math.sqrt(Math.max(0, 1 - (dx / 66) ** 2)) + browWob * (1 - Math.abs(dx) / 70);
        const sideWob = (noise(y * 0.11, dx > 0 ? 4.2 : 8.7) - 0.5) * 9;
        const halfW = (64 - Math.max(0, hNorm) * 20) + sideWob;
        const baseCurve = 129 + Math.sqrt(Math.max(0, 1 - (dx / 64) ** 2)) * 13;
        if (y <= baseCurve && 130 - y <= maxH && Math.abs(dx) <= halfW) {
          const idx = y * N + x;
          occ[idx] = 1;
          const n1 = noise(x * 0.11 + 2, y * 0.14 - 1);
          const n2 = noise(x * 0.27 - 3, y * 0.27 + 5);
          const strata = Math.sin(y * 0.19 + n1 * 3.4) * 0.16;
          // Facet shading (lit top-left, deep umber crevices)
          let l = 0.52 - dx * 0.0042 + (hNorm - 0.35) * 0.28 + strata + (n1 - 0.5) * 0.4 + (n2 - 0.5) * 0.22;
          if (y > baseCurve - 5) l -= 0.22;
          if (Math.abs(dx) > halfW - 6) l -= 0.2;
          // Rock crack lines
          if (Math.abs(n1 - 0.5) < 0.025 && n2 > 0.35 && y > 40) l -= 0.32;
          // Moss turf draped across upper crown and ledges
          const mossThresh = hNorm > 0.72 ? 0.25 : (hNorm > 0.56 && n1 > 0.58 ? 0.1 : 1.0);
          if (mossThresh < 1.0 && l > mossThresh - 0.2) {
            matId[idx] = 4;
            const mv = clamp(0.45 + (hNorm - 0.65) * 0.8 + (n2 - 0.5) * 0.35 - dx * 0.004, 0, 1);
            base[idx] = pick(R_MOSS, mv, x, y, 0.3);
          } else {
            matId[idx] = 1;
            base[idx] = pick(R_ROCK, clamp(l, 0, 1), x, y, 0.35);
          }
        }
      }
    }
  }

  // Carved arched cavern mouth & dark receding tunnel
  const caveCx = 78, caveBottom = 128;
  for (let y = 52; y <= 134; y++) {
    for (let x = 38; x <= 118; x++) {
      const dx = x - caveCx;
      const dy = y - 92;
      const archDist = dy < 0 ? Math.hypot(dx / 30, dy / 30) : Math.abs(dx) / (30 + (y - 92) * 0.08);
      const rough = (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
      const d = archDist + rough;
      if (y <= caveBottom + (dx * dx) * 0.004 && d <= 1.0) {
        const idx = y * N + x;
        occ[idx] = 1;
        // Ground receding floor inside cavern entrance
        const floorY = 113 + Math.abs(dx) * 0.18 + Math.sin(x * 0.3) * 1.2;
        if (y >= floorY && Math.abs(dx) < 28) {
          matId[idx] = 3;
          const depth = clamp((floorY + 20 - y) / 22, 0, 1);
          const peb = noise(x * 0.3, y * 0.45);
          let v = 0.52 - depth * 0.42 + (peb - 0.5) * 0.26;
          if (dx > 0) v += 0.12;
          base[idx] = pick(R_FLOOR, clamp(v, 0, 1), x, y, 0.3);
        } else {
          // Dark cavern abyss with faint rock ribs & hanging stalactites
          matId[idx] = 5;
          const stal = (dy < -12 && noise(x * 0.55, 2.0) > 0.62 && y < 68 + (noise(x * 0.55, 2.0) - 0.6) * 32);
          const rib = d > 0.80 ? 0.55 : d > 0.64 ? 0.28 : 0.05;
          base[idx] = stal ? R_ROCK[1] : pick(R_VOID, clamp(rib + (noise(x * 0.2, y * 0.2) - 0.5) * 0.18, 0, 1), x, y, 0.25);
        }
      } else if (y <= caveBottom + 4 && d > 1.0 && d <= 1.33 && occ[y * N + x]) {
        // Chunky bevelled stone arch blocks framing the mouth
        const idx = y * N + x;
        const ang = Math.atan2(dy, dx);
        const blockGap = dy < 0 ? Math.abs(Math.sin(ang * 5.2)) < 0.08 : Math.abs((y % 11) - 5.5) > 4.9;
        if (blockGap || d < 1.06) {
          base[idx] = R_ARCH[0];
          matId[idx] = 2;
        } else {
          const n = noise(x * 0.24, y * 0.24);
          let v = 0.46 + (d - 1.04) * 0.85 - dx * 0.005 + (n - 0.5) * 0.25;
          if (dy < -12 && d > 1.2) v += 0.18;
          matId[idx] = 2;
          base[idx] = pick(R_ARCH, clamp(v, 0, 1), x, y, 0.3);
        }
      }
    }
  }

  // Faint earthy path pebbles in front of mouth
  for (let y = 123; y <= 141; y++) {
    for (let x = 48; x <= 112; x++) {
      const u = (x - 79) / 28, v = (y - 132) / 9;
      if (u * u + v * v <= 1 && occ[y * N + x]) {
        const idx = y * N + x;
        matId[idx] = 3;
        const n = noise(x * 0.28, y * 0.4);
        base[idx] = pick(R_FLOOR, clamp(0.68 - Math.abs(u) * 0.28 - Math.abs(v) * 0.2 + (n - 0.5) * 0.24, 0, 1), x, y, 0.3);
      }
    }
  }

  // Small scattered scree rocks flanking entrance
  function rocklet(rx, ry, w, h) {
    for (let y = ry - h; y <= ry + h; y++) {
      for (let x = rx - w; x <= rx + w; x++) {
        const u = (x - rx) / w, v = (y - ry) / h;
        if (u * u + v * v <= 1) {
          const idx = y * N + x;
          occ[idx] = 1; matId[idx] = 1;
          base[idx] = pick(R_ROCK, clamp(0.58 - u * 0.28 - v * 0.3 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.2, 0, 1), x, y, 0.25);
        }
      }
    }
  }
  rocklet(36, 128, 8, 5);
  rocklet(44, 134, 5, 4);
  rocklet(116, 130, 9, 6);
  rocklet(128, 124, 6, 4);

  // Small hanging emerald vines drifting down left cave arch brow
  const vineXs = [58, 66, 75, 89, 98];
  for (const vx of vineXs) {
    const vLen = 7 + Math.floor(hash(vx, 3) * 11);
    const vy0 = 60 + Math.round((vx - 78) * (vx - 78) * 0.025);
    for (let i = 0; i < vLen; i++) {
      const px = vx + Math.round(Math.sin(i * 0.55 + vx) * 1.3);
      const py = vy0 + i;
      base[py * N + px] = i < 3 ? R_MOSS[4] : i % 3 === 0 ? R_MOSS[3] : R_MOSS[2];
      if (i % 3 === 1 && px + 1 < N) base[py * N + px + 1] = R_MOSS[1];
    }
  }

  // Wooden torch planted in sturdy stone socket at right side of entrance
  for (let y = 84; y <= 127; y++) {
    for (let x = tx - 3; x <= tx + 3; x++) {
      const w = y < 94 ? 3 : 2;
      if (Math.abs(x - tx) <= w) {
        const idx = y * N + x;
        occ[idx] = 1;
        matId[idx] = 0;
        if (y >= 91 && y <= 94) base[idx] = pick(R_IRON, clamp(0.6 - (x - tx) * 0.18, 0.1, 0.9), x, y, 0.2);
        else if (y >= 106 && y <= 108) base[idx] = pick(R_IRON, clamp(0.5 - (x - tx) * 0.18, 0.1, 0.9), x, y, 0.2);
        else base[idx] = pick(R_WOOD, clamp(0.58 - (x - tx) * 0.22 + (hash(x, y) - 0.5) * 0.12, 0.1, 0.95), x, y, 0.2);
      }
    }
  }
  // Small glowing wood char cradle at top of torch
  for (let x = tx - 4; x <= tx + 4; x++) {
    base[84 * N + x] = R_IRON[0];
    base[85 * N + x] = Math.abs(x - tx) < 3 ? R_WOOD[1] : R_IRON[1];
    base[86 * N + x] = Math.abs(x - tx) < 4 ? R_IRON[2] : R_IRON[0];
    occ[84 * N + x] = occ[85 * N + x] = occ[86 * N + x] = 1;
  }

  // Selective dark outline around mountain & props
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { outlined[i] = base[i]; continue; }
      if (base[i - 1] || base[i + 1] || base[i - N] || base[i + N]) outlined[i] = R_OUT;
    }
  }
  // Firm 1px thicker base bottom outline
  for (let y = 128; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!outlined[i] && base[i - N] && !base[i + N]) outlined[i] = R_OUT;
    }
  }
  base.set(outlined);

  // Precompute pixels affected by torchlight flicker (super fast per frame!)
  const litIdx = [], litBase = [], litAmt = [];
  const lightRad = 66;
  for (let y = Math.max(2, ty - lightRad); y <= Math.min(N - 3, ty + lightRad); y++) {
    for (let x = Math.max(2, tx - lightRad); x <= Math.min(N - 3, tx + lightRad); x++) {
      const idx = y * N + x;
      const m = matId[idx];
      if (!m) continue;
      const dist = Math.hypot((x - tx) * 0.92, (y - ty) * 0.85);
      if (dist > lightRad) continue;
      const falloff = Math.pow(1 - dist / lightRad, 1.55);
      const scale = m === 5 ? 0.42 : m === 3 ? 0.85 : m === 2 ? 0.95 : 0.65;
      if (falloff * scale < 0.04) continue;
      litIdx.push(idx);
      litBase.push(base[idx]);
      litAmt.push(falloff * scale);
    }
  }

  // Tiny glint crystal peeking inside left dark cave
  const cryst = [[64, 108], [65, 107], [65, 108], [66, 108], [64, 109], [65, 109]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Organic flickering torchlight factor (smooth multi-harmonic loop)
    const flick = 0.72 + 0.17 * Math.sin(t * 3) + 0.09 * Math.cos(t * 5 + 1.1) + 0.06 * Math.sin(t * 7 + 2.4);
    const warmCol = flick > 0.82 ? R_GOLD : R_WARM;
    for (let i = 0; i < litIdx.length; i++) {
      const amt = clamp(litAmt[i] * flick * 0.74, 0, 0.78);
      if (amt > 0.04) out[litIdx[i]] = mix(litBase[i], warmCol, amt);
    }

    // Distant glint crystal catch-light inside cave shadow
    const gl = 0.5 + 0.5 * Math.sin(t * 2 + 0.7);
    const cCol = gl > 0.8 ? hex("#b8f4ff") : gl > 0.45 ? hex("#54b6d8") : hex("#2c6282");
    for (const [cx, cy] of cryst) out[cy * N + cx] = cCol;

    // Animated layered dancing torch flame
    const swayTop = Math.sin(t * 3) * 2.2 + Math.cos(t * 5) * 0.9;
    const hFlame = 18 + Math.sin(t * 4 + 0.5) * 2.5;
    for (let y = Math.floor(ty - hFlame); y <= 84; y++) {
      const u = clamp((84 - y) / hFlame, 0, 1); // 0=base, 1=tip
      const fxC = tx + swayTop * u * u + Math.sin(t * 6 - u * 4) * 1.1 * u;
      const halfW = (1 - Math.pow(u, 1.15)) * (5.2 + Math.sin(u * 4 + t * 5) * 0.8);
      for (let x = Math.floor(fxC - halfW - 1); x <= Math.ceil(fxC + halfW + 1); x++) {
        if (x < 4 || x >= N - 4 || y < 4) continue;
        const dx = Math.abs(x - fxC);
        if (dx <= halfW) {
          let col;
          if (u < 0.36 && dx < halfW * 0.46) col = R_CORE;
          else if (u < 0.6 && dx < halfW * 0.68) col = R_GOLD;
          else if (u < 0.82 && dx < halfW * 0.88) col = R_ORANGE;
          else col = R_EMBER;
          out[y * N + x] = col;
        }
      }
    }

    // Subtle rising flame sparks & ember motes (strictly inside bounds)
    for (let k = 0; k < 5; k++) {
      const ph = ((f + k * 9.6) % 48) / 48;
      if (ph > 0.72) continue;
      const ep = ph / 0.72;
      const ex = Math.round(tx + Math.sin(ep * 6.5 + k * 2.1) * 4.5 + ep * 3.0);
      const ey = Math.round(70 - ep * 24);
      if (ey > 8 && ex > 8 && ex < N - 8) {
        out[ey * N + ex] = ep < 0.35 ? R_GOLD : ep < 0.68 ? R_ORANGE : R_EMBER;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_cave_entrance_hi;
},
function(){
const terr_wheat_field_hi = (() => {
  // 黄金の麦畑　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.3) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_SOIL = ramp(["#231411", "#3a2117", "#53301f", "#6d4026", "#885230", "#a2673d"]);
  const R_WOOD = ramp(["#2d1712", "#4c2618", "#6f3a21", "#93522d", "#b56f3d", "#d08e54"]);
  const R_GRASS = ramp(["#1e421d", "#2f6224", "#47852b", "#6ba838", "#94c94b"]);
  const R_WHEAT_D = ramp(["#4f250e", "#783a11", "#a25514", "#cb7518", "#e89820", "#f8be3a", "#ffdc6c"]);
  const R_WHEAT_L = ramp(["#6a3210", "#984d13", "#c47016", "#e6961e", "#f9b932", "#ffda5c", "#fff098"]);
  const R_POPPY = ramp(["#7a1822", "#be2830", "#ea4646", "#ff7a68"]);
  const R_OUT = hex("#261515");
  const R_OUT_W = hex("#3f2014");

  const occ = new Uint8Array(N * N);
  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x > 3 && y > 3 && x < N - 4 && y < N - 4) { base[y * N + x] = c; occ[y * N + x] = 1; }
  }

  // Rustic wooden post-and-rail fence behind the field
  const fenceY0 = 28, fenceY1 = 68;
  // Two horizontal cross rails with wood grain
  for (const ry of [38, 52]) {
    for (let x = 22; x <= 142; x++) {
      for (let dy = 0; dy < 7; dy++) {
        const y = ry + dy;
        const g = (noise(x * 0.14, y * 0.65) - 0.5) * 0.28;
        const v = 0.68 - dy * 0.085 + g;
        setPx(x, y, pick(R_WOOD, clamp(v, 0.08, 0.95), x, y, 0.25));
      }
      base[(ry - 1) * N + x] = R_OUT;
      base[(ry + 7) * N + x] = R_OUT;
    }
  }
  // Four beveled fence posts
  const posts = [28, 64, 100, 136];
  for (const px of posts) {
    const top = fenceY0 + Math.round(hash(px, 2) * 3);
    for (let y = top; y <= fenceY1; y++) {
      for (let dx = -5; dx <= 5; dx++) {
        const x = px + dx;
        const edge = Math.abs(dx) === 5 || y === top;
        if (edge) { setPx(x, y, R_OUT); continue; }
        const grain = (noise(x * 0.7, y * 0.16) - 0.5) * 0.22;
        let v = 0.58 - dx * 0.075 + grain;
        if (y < top + 4) v += 0.22;
        // Little nail head dots
        if (Math.abs(dx) < 2 && (y === 41 || y === 55)) { setPx(x, y, hex("#261c24")); continue; }
        setPx(x, y, pick(R_WOOD, clamp(v, 0.1, 0.96), x, y, 0.25));
      }
    }
  }

  // Sculpted 3/4 rectangular soil diorama plinth (tapered rounded lower block)
  for (let y = 64; y <= 142; y++) {
    const t = clamp((y - 64) / 78, 0, 1);
    const halfW = 66 - (y > 112 ? (y - 112) * 0.36 : 0);
    for (let x = Math.round(82 - halfW); x <= Math.round(82 + halfW); x++) {
      const dx = x - 82;
      const side = Math.abs(dx) > halfW - 6;
      if (y < 116) {
        // Dark interior tilled soil & deep shaded wheat base
        const furrow = Math.sin(y * 0.48) * 0.14;
        const n = noise(x * 0.22, y * 0.28);
        const v = clamp(0.28 + furrow + (n - 0.5) * 0.25 - (side ? 0.1 : 0), 0.05, 0.65);
        setPx(x, y, pick(R_SOIL, v, x, y, 0.3));
      } else {
        // Front exposed layered soil block edge
        const drop = y - 116;
        const rimWave = Math.sin(x * 0.22) * 1.4 + noise(x * 0.2, 2.0) * 2.5;
        const n = noise(x * 0.22, y * 0.32);
        let v = 0.56 - drop * 0.02 + (n - 0.5) * 0.32 - (side ? 0.18 : 0);
        if (drop < 3.5 + rimWave * 0.4) v -= 0.16;
        if (drop > 20) v -= 0.2;
        if (hash(x, y) > 0.94) v += 0.18;
        if (hash(x, y) < 0.05) v -= 0.18;
        // Subtle tiny grassy border clumps along front lip
        if (drop <= 3 && noise(x * 0.38, 1.0) > 0.52) {
          setPx(x, y, pick(R_GRASS, clamp(0.4 + n * 0.4, 0.1, 0.9), x, y, 0.2));
        } else {
          setPx(x, y, pick(R_SOIL, clamp(v, 0, 1), x, y, 0.35));
        }
      }
      // Little corner rim highlights
      if (y === 116 && Math.abs(dx) < halfW - 3 && hash(x, y) > 0.72) {
        setPx(x, y, R_SOIL[4]);
      }
    }
  }

  // Tiny wild red poppies & grass shoots along front tilled lip
  const poppies = [34, 58, 92, 122];
  for (const px of poppies) {
    const py = 114;
    for (let j = 0; j < 7; j++) setPx(px, py - j, R_GRASS[2 + (j > 3 ? 1 : 0)]);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy * 1.6 <= 7) {
          const v = 0.55 - dy * 0.16 - dx * 0.06;
          setPx(px + dx, py - 8 + dy, pick(R_POPPY, clamp(v, 0.1, 0.95), px + dx, py - 8 + dy, 0.2));
        }
      }
    }
    setPx(px, py - 8, hex("#2b1514"));
  }

  // Pre-build selective outline on static base (fence + plinth)
  const outlined = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { outlined[i] = base[i]; continue; }
      if (base[i - 1] || base[i + 1] || base[i - N] || base[i + N]) outlined[i] = R_OUT;
    }
  }
  for (let y = 128; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!outlined[i] && base[i - N] && !base[i + N]) outlined[i] = R_OUT;
    }
  }
  base.set(outlined);

  // Pre-generate crisp wheat stalk sprite stamps across 9 smooth bend angles & 2 shade ramps
  const SW = 24, SH = 48;
  const cxS = 12, byS = 44;
  function makeStalk(bend, lightMode, tall) {
    const pal = lightMode ? R_WHEAT_L : R_WHEAT_D;
    const buf = new Uint32Array(SW * SH);
    const height = tall ? 38 : 31;
    // Curved golden stem
    for (let i = 0; i <= height * 0.65; i++) {
      const u = i / height;
      const sx = cxS + bend * u * u;
      const sy = byS - i;
      const x = Math.round(sx), y = Math.round(sy);
      if (x >= 1 && x < SW - 1 && y >= 1 && y < SH - 1) {
        buf[y * SW + x] = pal[1];
        if (x + 1 < SW - 1) buf[y * SW + x + 1] = pal[3];
      }
    }
    // Plump layered chevron wheat ear kernels
    const earStart = Math.floor(height * 0.34);
    for (let k = 0; k < 6; k++) {
      const i = earStart + k * 3.6;
      const u = i / height;
      const mx = cxS + bend * u * u;
      const my = byS - i;
      const scale = 1 - Math.abs(k - 2.3) * 0.14;
      for (const side of [-1, 1]) {
        const kx = mx + side * (2.3 * scale);
        const ky = my - 0.8;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const rx = (dx + dy * side * 0.5) / (2.0 * scale);
            const ry = dy / (2.3 * scale);
            if (rx * rx + ry * ry <= 1.0) {
              const px = Math.round(kx + dx), py = Math.round(ky + dy);
              if (px >= 1 && px < SW - 1 && py >= 1 && py < SH - 1) {
                const lum = clamp(0.68 - dy * 0.18 - dx * 0.14 * side + (lightMode ? 0.1 : -0.05) + (bend * 0.025), 0.1, 0.98);
                buf[py * SW + px] = pick(pal, lum, px, py, 0.2);
              }
            }
          }
        }
      }
      // Fine golden whisker awns sweeping upward
      if (k >= 2) {
        for (const side of [-1, 1]) {
          for (let a = 1; a <= 4 + (k === 5 ? 3 : 0); a++) {
            const ax = Math.round(mx + side * (2 + a * 0.55) + bend * 0.16 * a * 0.22);
            const ay = Math.round(my - 2 - a);
            if (ax >= 0 && ax < SW && ay >= 0 && ay < SH && !buf[ay * SW + ax]) {
              buf[ay * SW + ax] = a > 3 ? pal[6] : pal[5];
            }
          }
        }
      }
    }
    // Thin warm umber outline around kernel mass
    const outS = new Uint32Array(buf);
    for (let y = 1; y < SH - 1; y++) {
      for (let x = 1; x < SW - 1; x++) {
        const i = y * SW + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - SW] || buf[i + SW]) {
          outS[i] = y < 22 ? R_OUT_W : pal[0];
        }
      }
    }
    const idx = [], col = [];
    for (let i = 0; i < SW * SH; i++) {
      if (outS[i]) { idx.push(i); col.push(outS[i]); }
    }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }

  const angles = 9; // bend from -6 to +6
  const stampsL = [], stampsD = [], stampsLT = [], stampsDT = [];
  for (let a = 0; a < angles; a++) {
    const bend = -6 + (a / (angles - 1)) * 12;
    stampsL.push(makeStalk(bend, true, false));
    stampsD.push(makeStalk(bend, false, false));
    stampsLT.push(makeStalk(bend, true, true));
    stampsDT.push(makeStalk(bend, false, true));
  }

  // Build dense staggered rows of golden wheat sorted back-to-front
  const stalks = [];
  const rows = 9;
  for (let r = 0; r < rows; r++) {
    const v = r / (rows - 1);
    const yBase = Math.round(68 + v * 52);
    const count = 18 + (r & 1);
    for (let c = 0; c < count; c++) {
      const u = (c + (r & 1 ? 0.5 : 0.2)) / count;
      const jitterX = (hash(c, r) - 0.5) * 4.5;
      const jitterY = (hash(r + 17, c + 3) - 0.5) * 2.5;
      const xBase = Math.round(21 + u * 122 + jitterX);
      const tall = hash(c * 3, r * 5) > 0.38;
      stalks.push({
        x: xBase,
        y: Math.round(yBase + jitterY),
        row: r,
        phase: xBase * 0.055 + r * 0.35,
        tall,
        brightBias: (hash(c, r + 9) > 0.5 ? 0.1 : -0.1) + (r === 0 ? -0.12 : r >= 7 ? 0.14 : 0)
      });
    }
  }
  stalks.sort((a, b) => a.y - b.y);

  function blit(s, dx, dy) {
    const x0 = dx - cxS, y0 = dy - byS;
    const idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) {
      const k = idx[i];
      const x = x0 + (k % SW), y = y0 + ((k / SW) | 0);
      if (x > 4 && y > 4 && x < N - 5 && y < N - 5) out[y * N + x] = col[i];
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Waving golden wheat field driven by graceful wind crest rolling left-to-right
    for (let i = 0; i < stalks.length; i++) {
      const st = stalks[i];
      const wave = Math.sin(t - st.phase);
      const gust = 0.5 + 0.5 * Math.cos(t - st.phase + 0.3);
      const aIdx = clamp(Math.round((wave * 0.85 + 1) * 0.5 * (angles - 1)), 0, angles - 1);
      const isLit = gust + st.brightBias > 0.52;
      const bank = st.tall ? (isLit ? stampsLT : stampsDT) : (isLit ? stampsL : stampsD);
      blit(bank[aIdx], st.x, st.y);
    }

    // Drifting golden sunlit pollen motes gliding with the breeze
    for (let k = 0; k < 8; k++) {
      const ph = ((f + k * 6) % 48) / 48;
      const mx = Math.round(22 + ph * 118);
      const my = Math.round(38 + (k * 11) % 52 + Math.sin(ph * Math.PI * 2 + k) * 6);
      if (mx > 8 && mx < N - 8 && my > 12 && my < 110) {
        out[my * N + mx] = k % 2 ? R_WHEAT_L[6] : R_WHEAT_L[5];
        if (ph > 0.3 && ph < 0.7 && k % 3 === 0) {
          out[my * N + mx - 1] = R_WHEAT_L[4];
          out[my * N + mx + 1] = R_WHEAT_L[4];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_wheat_field_hi;
},
function(){
const terr_cherry_hill_hi = (() => {
  // 桜の小さな丘　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.35) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_GRASS = ramp(["#193b22", "#265529", "#397631", "#559a3c", "#7bc04a", "#a6de64", "#cff088"]);
  const R_SOIL = ramp(["#2c1716", "#4a271f", "#683827", "#854b32"]);
  const R_BARK = ramp(["#2a181e", "#432626", "#5e362e", "#794a3a", "#96614a", "#b47c60"]);
  const R_SAKURA = ramp(["#8a3052", "#b3486e", "#d66c8e", "#ec92ae", "#f9b6c9", "#ffd4e0", "#ffeaf0", "#fff7fa"]);
  const R_OUT_P = hex("#59233d");
  const R_OUT_G = hex("#1d1e24");
  const R_OUT_B = hex("#26151c");

  // Rounded lush spring hill mound + shadowed earthen underside lip
  const cx = 82, cy = 119;
  const rx = 64, ry = 23;
  for (let y = 92; y <= 148; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const topNorm = Math.hypot(dx / rx, dy / ry);
      if (topNorm <= 1 && dy <= 10) {
        const idx = y * N + x;
        const n1 = noise(x * 0.14, y * 0.18);
        const n2 = noise(x * 0.36 + 5, y * 0.36 - 2);
        // Subtle shade cast right under the sakura tree canopy
        const shadeDist = Math.hypot(dx / 38, (y - 107) / 11);
        const treeShade = shadeDist < 1 ? (1 - shadeDist) * 0.34 : 0;
        let v = 0.62 - dx * 0.003 - (dy + 12) * 0.011 + (n1 - 0.5) * 0.3 + (n2 - 0.5) * 0.18 - treeShade;
        if (hash(x, y) > 0.92 && treeShade < 0.1) v += 0.12;
        base[idx] = pick(R_GRASS, clamp(v, 0, 1), x, y, 0.35);
      } else if (dy > 0 && Math.abs(dx) <= rx) {
        const capY = cy + Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2)) * 9;
        const botY = cy + Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2)) * 24;
        if (y >= capY - 2 && y <= botY) {
          const idx = y * N + x;
          const wave = Math.sin(x * 0.24) * 1.6 + (noise(x * 0.25, 3) - 0.5) * 2.5;
          if (y < capY + 6 + wave) {
            const v = 0.42 - (y - capY) * 0.045 - dx * 0.002 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.22;
            base[idx] = pick(R_GRASS, clamp(v, 0.04, 0.85), x, y, 0.3);
          } else {
            const v = 0.6 - (y - capY - 6) * 0.04 + (noise(x * 0.25, y * 0.35) - 0.5) * 0.26;
            base[idx] = pick(R_SOIL, clamp(v, 0.05, 0.9), x, y, 0.3);
          }
        }
      }
    }
  }

  // Scattered fallen pink sakura petals & tiny clover tufts on the hill
  for (let i = 0; i < 42; i++) {
    const px = Math.round(28 + hash(i, 11) * 108);
    const py = Math.round(101 + hash(17, i) * 25);
    if (base[py * N + px] && py < 126) {
      const col = i % 3 === 0 ? R_SAKURA[6] : i % 3 === 1 ? R_SAKURA[4] : R_SAKURA[3];
      base[py * N + px] = col;
      if (i % 2 === 0 && px + 1 < N) base[py * N + px + 1] = R_SAKURA[5];
    }
  }

  // Graceful gnarled sakura tree trunk with roots gripping the grassy crest
  function paintBranch(x0, y0, x1, y1, r0, r1) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const bx = x0 + (x1 - x0) * u + Math.sin(u * Math.PI) * (r0 > 4 ? 2.2 : 1);
      const by = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const x = Math.round(bx + dx), y = Math.round(by + dy);
            const idx = y * N + x;
            const bark = Math.sin(y * 0.55 + dx * 0.6) * 0.12 + (noise(x * 0.45, y * 0.25) - 0.5) * 0.22;
            const lum = clamp(0.55 - (dx / (r || 1)) * 0.36 + bark - (u > 0.72 ? 0.12 : 0), 0.08, 0.96);
            base[idx] = pick(R_BARK, lum, x, y, 0.25);
          }
        }
      }
    }
  }
  paintBranch(82, 108, 80, 62, 9.5, 5.2);
  paintBranch(79, 106, 61, 112, 4.8, 1.5);
  paintBranch(85, 106, 103, 111, 4.8, 1.5);
  paintBranch(82, 107, 81, 114, 4.2, 1.8);
  paintBranch(81, 78, 56, 61, 4.4, 2.0);
  paintBranch(81, 73, 108, 58, 4.2, 1.8);
  paintBranch(80, 67, 79, 44, 4.0, 1.8);

  // Build selective outline for hill + trunk
  const outlinedBase = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { outlinedBase[i] = base[i]; continue; }
      if (base[i - 1] || base[i + 1] || base[i - N] || base[i + N]) {
        outlinedBase[i] = y < 104 ? R_OUT_B : R_OUT_G;
      }
    }
  }
  for (let y = 128; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!outlinedBase[i] && base[i - N] && !base[i + N]) outlinedBase[i] = R_OUT_G;
    }
  }
  base.set(outlinedBase);

  // Build 3 lush billowing sakura blossom canopy depth layers (back / mid / front)
  function makeCanopyLayer(puffs, lightBias) {
    const buf = new Uint32Array(N * N);
    for (const [px, py, prx, pry] of puffs) {
      for (let y = Math.floor(py - pry - 4); y <= Math.ceil(py + pry + 4); y++) {
        for (let x = Math.floor(px - prx - 4); x <= Math.ceil(px + prx + 4); x++) {
          if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
          const u = (x - px) / prx, v = (y - py) / pry;
          const ang = Math.atan2(v, u);
          const scallop = 1 + 0.1 * Math.sin(ang * 7 + px) + 0.08 * noise(x * 0.25, y * 0.25);
          const d = (u * u + v * v) / (scallop * scallop);
          if (d <= 1) {
            const z = Math.sqrt(Math.max(0, 1 - d));
            const pet = noise(x * 0.42 + px * 0.1, y * 0.42 - py * 0.1);
            const fine = hash(x, y);
            let lum = 0.42 + 0.56 * (-0.36 * u - 0.55 * v + 0.65 * z) + (pet - 0.5) * 0.34 + lightBias;
            if (fine > 0.9 && lum > 0.48) lum += 0.16;
            if (fine < 0.09 && lum < 0.55) lum -= 0.18;
            // Cluster shadow notches inside canopy
            if (pet < 0.24 && v > 0.15) lum -= 0.24;
            buf[y * N + x] = pick(R_SAKURA, clamp(lum, 0, 1), x, y, 0.3);
          }
        }
      }
    }
    const edge = new Uint32Array(buf);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) {
          edge[i] = y > 68 ? R_OUT_P : hex("#8b4062");
        }
      }
    }
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) {
      if (edge[i]) { idx.push(i); col.push(edge[i]); }
    }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }

  const backCanopy = makeCanopyLayer([
    [52, 66, 23, 16], [112, 65, 22, 16], [82, 71, 28, 13], [41, 56, 17, 13], [123, 55, 17, 13]
  ], -0.22);
  const midCanopy = makeCanopyLayer([
    [59, 49, 24, 17], [103, 47, 24, 17], [82, 54, 27, 17], [38, 52, 16, 12], [122, 50, 16, 12]
  ], 0.0);
  const frontCanopy = makeCanopyLayer([
    [82, 33, 27, 17], [58, 39, 19, 13], [105, 38, 18, 13], [73, 46, 18, 11], [94, 48, 16, 10]
  ], 0.16);

  function stamp(layer, ox, oy) {
    const dx = Math.round(ox), dy = Math.round(oy);
    const idx = layer.idx, col = layer.col;
    for (let i = 0; i < idx.length; i++) {
      const k = idx[i];
      const x = (k % N) + dx, y = ((k / N) | 0) + dy;
      if (x > 4 && y > 4 && x < N - 5 && y < N - 5) out[y * N + x] = col[i];
    }
  }

  // Drifting tumbling sakura petal data (seamless loop)
  const petals = [];
  for (let i = 0; i < 16; i++) {
    petals.push({
      x0: 26 + hash(i, 2) * 108,
      y0: 46 + hash(i, 5) * 44,
      y1: 112 + hash(i, 8) * 18,
      ph: i / 16,
      amp: 5 + hash(i, 12) * 7,
      c: i % 3 === 0 ? R_SAKURA[7] : i % 3 === 1 ? R_SAKURA[5] : R_SAKURA[4]
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Multi-layered gentle spring breeze sway
    stamp(backCanopy, Math.sin(t - 0.5) * 1.4, Math.cos(t * 2) * 0.4);
    stamp(midCanopy, Math.sin(t) * 2.0, Math.sin(t * 2 + 0.6) * 0.5);
    stamp(frontCanopy, Math.sin(t + 0.4) * 2.6, Math.cos(t * 2 + 1.0) * 0.6);

    // Delicate drifting cherry petals falling diagonally inside safe area
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const u = (f / 48 + p.ph) % 1;
      const px = Math.round(p.x0 + u * 22 - 8 + Math.sin(u * Math.PI * 2 + i) * p.amp);
      const py = Math.round(p.y0 + u * (p.y1 - p.y0));
      if (px > 12 && px < N - 12 && py > 18 && py < 138) {
        out[py * N + px] = p.c;
        const rot = Math.floor(u * 4 + i) % 3;
        if (rot === 0) out[py * N + px + 1] = R_SAKURA[6];
        else if (rot === 1) out[(py + 1) * N + px + 1] = R_SAKURA[3];
        else out[(py + 1) * N + px] = R_SAKURA[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_cherry_hill_hi;
},
function(){
const bg_blue_sky_clouds_hi = (() => {
  // 青空と入道雲　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const inner = new Uint8Array(N * N);
  const borderMask = new Uint8Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.4) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function cardSDF(x, y) {
    const qx = Math.abs(x - 81.5) - (71.5 - 18);
    const qy = Math.abs(y - 81.5) - (71.5 - 18);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - 18;
  }

  const R_SKY = ramp(["#0d47b0", "#1864cf", "#2b86e6", "#4ea8f5", "#7bc7fa", "#ace2ff", "#d6f3ff"]);
  const R_CLOUD = ramp(["#5b7ab8", "#7e9dd1", "#a3bce6", "#c6d9f5", "#e2ecfc", "#f5f9ff", "#ffffff"]);
  const R_GRASS = ramp(["#153d24", "#215c30", "#347f38", "#53a442", "#79c84e", "#aae368"]);
  const R_SUN = ramp(["#ffb324", "#ffd548", "#fff08e", "#fffce0", "#ffffff"]);
  const R_FRAME = hex("#132854");

  const sunX = 41, sunY = 40;
  for (let y = 8; y < N - 8; y++) {
    for (let x = 8; x < N - 8; x++) {
      const d = cardSDF(x, y);
      const i = y * N + x;
      if (d <= 0 && d > -2.4) {
        borderMask[i] = 1;
        base[i] = R_FRAME;
      } else if (d <= -2.4) {
        inner[i] = 1;
        const v = clamp((y - 12) / 118, 0, 1);
        const sd = Math.hypot(x - sunX, y - sunY);
        const sunGlow = sd < 58 ? Math.pow(1 - sd / 58, 2) * 0.25 : 0;
        let c = pick(R_SKY, clamp(v * 0.92 + sunGlow, 0, 1), x, y, 0.45);
        const cirrus = noise(x * 0.045 + y * 0.01, y * 0.14);
        if (y < 76 && y > 18 && cirrus > 0.72) {
          c = mix(c, R_CLOUD[5], (cirrus - 0.72) * 1.45);
        }
        base[i] = c;
      }
    }
  }

  // Smooth union metaball cumulus tower (eliminates individual sphere seam lines!)
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }
  function makeCumulus(puffs, scale, kSmooth) {
    const W = 152, H = 132;
    const sdf = new Float32Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let d = 999;
        for (let p = 0; p < puffs.length; p++) {
          const [px, py, r] = puffs[p];
          const dp = Math.hypot(x - px, y - py) - r * scale;
          d = p === 0 ? dp : smin(d, dp, kSmooth);
        }
        const wob = (noise(x * 0.11, y * 0.11) - 0.5) * 4.5 + (noise(x * 0.25, y * 0.25) - 0.5) * 1.8;
        sdf[y * W + x] = d + wob;
      }
    }
    const idx = [], col = [];
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        const d = sdf[i];
        if (d > 0) continue;
        // Compute painterly sunlit relief from smooth cloud distance gradient + upper-left bias
        const gx = sdf[i + 2] - sdf[i - 2];
        const gy = sdf[i + W * 2] - sdf[i - W * 2];
        const edgeRim = clamp(-d / 18, 0, 1);
        const lumSlope = clamp(-gx * 0.11 - gy * 0.15, -0.5, 0.5);
        const billow = noise(x * 0.14 + 4, y * 0.14 - 2);
        const shadowWave = Math.sin(y * 0.085 + billow * 2.2) * 0.08;
        let v = 0.64 + lumSlope * 0.85 + (billow - 0.5) * 0.24 + shadowWave - (y > 76 ? (y - 76) * 0.017 : 0);
        // Bright sunlit crisp upper-left crown rim
        if (d > -7.5 && lumSlope > 0.05) v += 0.24;
        // Subtle cool blue interior base occlusion
        if (edgeRim > 0.6 && y > 68) v -= 0.16;
        // Tiny blue shadow pocket lines sculpting big lobes
        if (gy > 2.1 && gx > 0.5) v -= 0.24;
        idx.push(i);
        col.push(pick(R_CLOUD, clamp(v, 0, 1), x, y, 0.34));
      }
    }
    return { W, H, idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }

  const heroCloud = makeCumulus([
    [76, 30, 21], [100, 39, 19], [57, 45, 17], [84, 51, 23],
    [114, 52, 18], [46, 63, 19], [72, 69, 25], [99, 71, 23],
    [122, 72, 16], [38, 82, 20], [64, 86, 22], [89, 87, 23],
    [113, 88, 20], [34, 94, 15], [55, 96, 16], [79, 97, 17], [105, 97, 17], [125, 94, 15]
  ], 1.0, 6.2);

  const farCloud = makeCumulus([
    [22, 22, 10], [34, 18, 13], [48, 23, 10], [33, 27, 11], [44, 27, 10]
  ], 0.9, 6.0);

  function blitCloud(c, x0, y0) {
    const W = c.W, idx = c.idx, col = c.col;
    for (let i = 0; i < idx.length; i++) {
      const k = idx[i];
      const x = x0 + (k % W), y = y0 + ((k / W) | 0);
      if (x >= 10 && y >= 10 && x <= 153 && y <= 153) {
        const ti = y * N + x;
        if (inner[ti]) out[ti] = col[i];
      }
    }
  }

  function drawSun(t) {
    const rayCount = 12;
    for (let y = 12; y <= 84; y++) {
      for (let x = 12; x <= 84; x++) {
        const ti = y * N + x;
        if (!inner[ti]) continue;
        const dx = x - sunX, dy = y - sunY;
        const d = Math.hypot(dx, dy);
        if (d < 10) {
          out[ti] = d < 5.5 ? R_SUN[4] : d < 8.5 ? R_SUN[3] : R_SUN[2];
        } else if (d < 18) {
          const ang = Math.atan2(dy, dx) - t * 0.25;
          const beam = Math.pow(Math.max(0, Math.cos(ang * rayCount * 0.5)), 6);
          if (d < 13 || beam > 0.35) {
            out[ti] = mix(out[ti], d < 14 ? R_SUN[2] : R_SUN[1], beam > 0.35 ? 0.72 : 0.45);
          }
        } else if (d < 34) {
          const ang = Math.atan2(dy, dx) - t * 0.25;
          const pulse = 0.8 + 0.2 * Math.sin(t * 2 + ang * 3);
          const len = (21 + (Math.round(ang * 3) & 1) * 6) * pulse;
          const beam = Math.pow(Math.max(0, Math.cos(ang * rayCount * 0.5)), 18);
          if (beam > 0.45 && d < len) {
            out[ti] = mix(out[ti], R_SUN[2], clamp((1 - d / len) * 0.85, 0, 0.85));
          }
        }
      }
    }
  }

  function drawMeadow(t) {
    for (let x = 12; x <= 151; x++) {
      const hillY = 126 + Math.sin(x * 0.042 + 0.6) * 4.5 + Math.cos(x * 0.095) * 2.2;
      const sway = Math.sin(t + x * 0.12) * 0.7;
      for (let y = Math.floor(hillY - 3); y <= 152; y++) {
        const i = y * N + x;
        if (!inner[i]) continue;
        const grassEdge = hillY + Math.sin(x * 0.65 + sway) * 1.4;
        if (y < grassEdge) continue;
        const depth = clamp((y - grassEdge) / 24, 0, 1);
        const n = noise(x * 0.22 + sway * 0.2, y * 0.28);
        let v = 0.85 - depth * 0.62 + (n - 0.5) * 0.22;
        if (y < grassEdge + 2.5) v += 0.15;
        if (hash(x, y) > 0.92 && depth < 0.5) v += 0.15;
        out[i] = pick(R_GRASS, clamp(v, 0, 1), x, y, 0.35);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    blitCloud(farCloud, Math.round(10 + Math.sin(t) * 14), 24);
    drawSun(t);
    blitCloud(heroCloud, Math.round(14 + Math.sin(t) * 5.0), Math.round(25 + Math.cos(t) * 1.8));

    const sp = [[64, 24, 0], [134, 30, 14], [26, 76, 26], [122, 48, 38]];
    for (const [sx, sy, st] of sp) {
      const ph = (f - st + 48) % 48;
      if (ph < 10) {
        const len = [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][ph];
        if (len > 0 && inner[sy * N + sx]) {
          out[sy * N + sx] = hex("#ffffff");
          for (let k = 1; k <= len; k++) {
            if (inner[sy * N + sx - k]) out[sy * N + sx - k] = R_SUN[3];
            if (inner[sy * N + sx + k]) out[sy * N + sx + k] = R_SUN[3];
            if (inner[(sy - k) * N + sx]) out[(sy - k) * N + sx] = R_SUN[3];
            if (inner[(sy + k) * N + sx]) out[(sy + k) * N + sx] = R_SUN[3];
          }
        }
      }
    }

    drawMeadow(t);
    for (let i = 0; i < N * N; i++) if (borderMask[i]) out[i] = R_FRAME;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_blue_sky_clouds_hi;
},
function(){
const bg_rainy_city_window_hi = (() => {
  // 雨の日の窓辺　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const glassMask = new Uint8Array(N * N);
  const frameMask = new Uint8Array(N * N);
  const borderMask = new Uint8Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.35) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function cardSDF(x, y) {
    const qx = Math.abs(x - 81.5) - (71.5 - 18);
    const qy = Math.abs(y - 81.5) - (71.5 - 18);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - 18;
  }

  const R_SKY = ramp(["#2c384b", "#3c4b62", "#51637b", "#6b7e96", "#899db3", "#a7b9cb"]);
  const R_BLDG_FAR = ramp(["#3c495d", "#4b5a70", "#5d6d82"]);
  const R_BLDG_NEAR = ramp(["#1e2736", "#2a3548", "#39465c", "#4b5a72"]);
  const R_WOOD = ramp(["#261413", "#3d211a", "#583222", "#75452d", "#965d3b", "#b6794d"]);
  const R_POT = ramp(["#4e211b", "#7a3425", "#a94c31", "#cf6a43", "#eb8e60"]);
  const R_LEAF = ramp(["#183c24", "#275d31", "#3e833d", "#63ac4a", "#92cf5e"]);
  const R_WARM = hex("#ffd480");
  const R_DROP_HI = hex("#eef8ff");
  const R_DROP_LO = hex("#223245");
  const R_RAIN = hex("#cfe2f5");
  const R_OUT = hex("#1d1012");

  // City silhouette rooftops behind the misty rainy glass
  const farBldgs = [[18, 66, 26], [42, 54, 24], [64, 62, 22], [84, 50, 28], [110, 60, 24], [130, 68, 22]];
  const nearBldgs = [[14, 88, 24], [36, 72, 20], [58, 92, 28], [88, 76, 24], [116, 84, 30]];

  // Render background overcast sky + rain-veiled layered city skyline
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const d = cardSDF(x, y);
      const i = y * N + x;
      if (d <= 0 && d > -2.4) {
        borderMask[i] = 1;
        base[i] = R_OUT;
      } else if (d <= -2.4) {
        glassMask[i] = 1;
        const v = clamp((y - 14) / 118, 0, 1);
        const cloud = noise(x * 0.055, y * 0.08 + 2.1);
        let c = pick(R_SKY, clamp(0.18 + v * 0.56 + (cloud - 0.5) * 0.28, 0, 1), x, y, 0.4);
        // Far foggy towers
        for (const [bx, by, bw] of farBldgs) {
          if (x >= bx && x < bx + bw && y >= by) {
            const shade = 0.25 + clamp((y - by) / 70, 0, 0.5) - (x === bx + bw - 1 ? 0.15 : 0);
            c = pick(R_BLDG_FAR, clamp(shade, 0, 1), x, y, 0.25);
            // Soft diffused warm lit dots far away
            if ((x - bx) % 5 === 2 && (y - by) % 7 === 3 && hash(x, y) > 0.72) {
              c = mix(c, R_WARM, 0.48);
            }
          }
        }
        // Closer darker buildings with misty rain sheen & cozy amber lit panes
        for (const [bx, by, bw] of nearBldgs) {
          if (x >= bx && x < bx + bw && y >= by) {
            const side = x < bx + 3 ? 0.16 : x > bx + bw - 4 ? -0.14 : 0;
            c = pick(R_BLDG_NEAR, clamp(0.35 + side + (noise(x * 0.2, y * 0.2) - 0.5) * 0.18, 0, 1), x, y, 0.25);
            if ((x - bx) % 6 >= 2 && (x - bx) % 6 <= 4 && (y - by) % 8 >= 2 && (y - by) % 8 <= 5) {
              if (hash((x / 6) | 0, (y / 8) | 0) > 0.64) {
                c = hash(x, y) > 0.4 ? mix(c, R_WARM, 0.8) : hex("#ffeaac");
              }
            }
          }
        }
        // Diagonal subtle glass sheen reflection across panes
        const sheen = Math.abs((x * 0.75 + y * 0.6) - 110);
        if (sheen < 10) c = mix(c, hex("#d6e6f5"), (1 - sheen / 10) * 0.12);
        else if (sheen > 14 && sheen < 18) c = mix(c, hex("#d6e6f5"), 0.08);
        base[i] = c;
      }
    }
  }

  // Wooden casement frame, inner cross mullions, and deep projecting bottom sill
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const d = cardSDF(x, y);
      if (d > -2.4) continue;
      const isOuter = x < 23 || x > 140 || y < 22;
      const isMullionV = x >= 78 && x <= 85;
      const isMullionH = y >= 68 && y <= 75;
      const isSill = y >= 122;
      if (isOuter || isMullionV || isMullionH || isSill) {
        const i = y * N + x;
        frameMask[i] = 1;
        glassMask[i] = 0;
        const grainH = (noise(x * 0.15, y * 0.65) - 0.5) * 0.25;
        const grainV = (noise(x * 0.65, y * 0.15) - 0.5) * 0.25;
        let v = 0.55;
        if (isSill) {
          const sy = y - 122;
          if (sy === 0 || sy === 1 || sy === 10 || sy === 11) v = sy < 2 ? 0.92 : 0.18;
          else if (sy < 10) v = 0.72 - sy * 0.03 + grainH;
          else v = 0.42 - (sy - 12) * 0.015 + grainH;
        } else if (isMullionV) {
          v = (x === 78 || x === 85) ? 0.08 : x === 79 ? 0.8 : x === 84 ? 0.22 : 0.5 + grainV;
        } else if (isMullionH) {
          v = (y === 68 || y === 75) ? 0.08 : y === 69 ? 0.82 : y === 74 ? 0.2 : 0.52 + grainH;
        } else {
          // Outer bevelled casing
          const left = x < 23, right = x > 140;
          if (x === 22 || x === 141 || y === 21) v = 0.1;
          else if (left) v = 0.65 - (x - 10) * 0.025 + grainV;
          else if (right) v = 0.35 + (153 - x) * 0.025 + grainV;
          else v = 0.62 - (y - 10) * 0.028 + grainH;
        }
        base[i] = pick(R_WOOD, clamp(v, 0, 1), x, y, 0.28);
      }
    }
  }

  // Soft dark shadow on sill under the right potted plant
  const potCx = 114, potBot = 128;
  for (let x = potCx - 16; x <= potCx + 18; x++) {
    for (let y = potBot - 3; y <= potBot + 3; y++) {
      if ((x - potCx) ** 2 / 240 + (y - potBot) ** 2 / 12 <= 1) {
        const i = y * N + x;
        base[i] = mix(base[i], R_OUT, 0.42);
      }
    }
  }

  // Ribbed terracotta pot on sill
  for (let y = 104; y <= 128; y++) {
    const isRim = y < 110;
    const hw = isRim ? 13 : 11 - ((y - 110) / 18) * 3.2;
    for (let x = Math.round(potCx - hw - 1); x <= Math.round(potCx + hw + 1); x++) {
      const dx = x - potCx;
      if (Math.abs(dx) > hw + 1) continue;
      const i = y * N + x;
      if (Math.abs(dx) >= hw || y === 128 || y === 104 || y === 110) {
        base[i] = R_OUT;
      } else {
        const u = dx / hw;
        const rib = isRim ? 0.14 : 0;
        const v = clamp(0.56 - u * 0.34 - (y - 104) * 0.01 + rib + (noise(x * 0.4, y * 0.4) - 0.5) * 0.12, 0.06, 0.96);
        base[i] = pick(R_POT, v, x, y, 0.25);
      }
      frameMask[i] = 1;
      glassMask[i] = 0;
    }
  }

  // Small potted houseplant with crisp swaying leafy shoots (baked base stem + animated canopy)
  const leaves = [
    { ox: 0, oy: 0, rx: 8, ry: 5, ang: -0.5, tx: -9, ty: -14 },
    { ox: 0, oy: 0, rx: 8, ry: 5, ang: 0.45, tx: 9, ty: -13 },
    { ox: 0, oy: 0, rx: 7, ry: 5, ang: -0.1, tx: -2, ty: -21 },
    { ox: 0, oy: 0, rx: 6, ry: 4, ang: 0.7, tx: 7, ty: -6 },
    { ox: 0, oy: 0, rx: 6, ry: 4, ang: -0.8, tx: -7, ty: -6 }
  ];

  // Falling rain streaks outside + sliding raindrops down glass pane
  const rainDrops = [];
  for (let i = 0; i < 20; i++) {
    rainDrops.push({
      x: 24 + Math.floor(hash(i, 4) * 114),
      y0: 24 + Math.floor(hash(i, 9) * 90),
      sp: 1 + (i % 3),
      big: i % 3 === 0
    });
  }
  const streaks = [];
  for (let i = 0; i < 26; i++) {
    streaks.push({
      x: 26 + hash(i, 12) * 114,
      y: 22 + hash(i, 15) * 98,
      len: 7 + (i % 5) * 2
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Distant slanting rain streaks outside behind the glass
    for (let i = 0; i < streaks.length; i++) {
      const s = streaks[i];
      const py = 22 + ((s.y - 22 + f * 4) % 100);
      const px = s.x - ((f * 1.2) % 24) + (i % 2 ? 12 : 0);
      for (let k = 0; k < s.len; k++) {
        const x = Math.round(px - k * 0.25);
        const y = Math.round(py + k);
        if (x > 20 && x < 142 && y > 20 && y < 122) {
          const ti = y * N + x;
          if (glassMask[ti]) out[ti] = mix(out[ti], R_RAIN, 0.34);
        }
      }
    }

    // Crisp glistening glass raindrops sliding down panes with wet trails
    for (let i = 0; i < rainDrops.length; i++) {
      const r = rainDrops[i];
      const dy = (f * 2.1 * r.sp + r.y0 - 22) % 98;
      const x = r.x + Math.round(Math.sin(dy * 0.14 + i) * 0.9);
      const y = Math.round(22 + dy);
      // Faint wet sliding trail behind droplet
      for (let k = 1; k <= (r.big ? 16 : 9); k++) {
        const ty = y - k;
        if (ty > 22 && ty < 122 && glassMask[ty * N + x]) {
          out[ty * N + x] = mix(out[ty * N + x], R_DROP_HI, 0.28 * (1 - k / 18));
        }
      }
      if (y > 22 && y < 121 && glassMask[y * N + x]) {
        if (r.big) {
          if (glassMask[(y + 1) * N + x]) out[(y + 1) * N + x] = R_DROP_LO;
          if (glassMask[(y + 1) * N + x + 1]) out[(y + 1) * N + x + 1] = R_DROP_LO;
          if (glassMask[y * N + x - 1]) out[y * N + x - 1] = R_DROP_HI;
          out[y * N + x] = hex("#ffffff");
          if (glassMask[(y - 1) * N + x]) out[(y - 1) * N + x] = mix(out[(y - 1) * N + x], R_DROP_HI, 0.72);
        } else {
          out[y * N + x] = R_DROP_HI;
          if (glassMask[(y + 1) * N + x]) out[(y + 1) * N + x] = R_DROP_LO;
        }
      }
    }

    // Potted green plant stem & gently swaying leaves in front of frame
    const sway = Math.sin(t) * 1.4;
    for (let j = 0; j < 18; j++) {
      const sx = Math.round(potCx + sway * (j / 18));
      const sy = 104 - j;
      out[sy * N + sx] = R_LEAF[1];
      out[sy * N + sx + 1] = R_LEAF[2];
    }
    for (const lf of leaves) {
      const lx = potCx + lf.tx + sway * 0.9;
      const ly = 104 + lf.ty + Math.cos(t + lf.ang) * 0.6;
      const ca = Math.cos(lf.ang), sa = Math.sin(lf.ang);
      const pts = [];
      for (let y = Math.floor(ly - lf.ry - 2); y <= Math.ceil(ly + lf.ry + 2); y++) {
        for (let x = Math.floor(lx - lf.rx - 2); x <= Math.ceil(lx + lf.rx + 2); x++) {
          const u = ((x - lx) * ca + (y - ly) * sa) / lf.rx;
          const v = ((y - ly) * ca - (x - lx) * sa) / lf.ry;
          if (u * u + v * v <= 1) {
            const vein = Math.abs(v) < 0.14 ? -0.14 : 0;
            const lum = clamp(0.62 - u * 0.25 - v * 0.35 + vein, 0.08, 0.98);
            pts.push([x, y, pick(R_LEAF, lum, x, y, 0.25)]);
          }
        }
      }
      const pset = new Set(pts.map(p => p[1] * N + p[0]));
      for (const [x, y] of pts) {
        if (!pset.has(y * N + x - 1)) out[y * N + x - 1] = R_LEAF[0];
        if (!pset.has(y * N + x + 1)) out[y * N + x + 1] = R_LEAF[0];
        if (!pset.has((y - 1) * N + x)) out[(y - 1) * N + x] = R_LEAF[0];
        if (!pset.has((y + 1) * N + x)) out[(y + 1) * N + x] = R_LEAF[0];
      }
      for (const [x, y, c] of pts) out[y * N + x] = c;
    }

    // Re-apply outer crisp frame border
    for (let i = 0; i < N * N; i++) {
      if (borderMask[i]) out[i] = R_OUT;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_rainy_city_window_hi;
},
function(){
const bg_night_city_lights_hi = (() => {
  // 夜の街の夜景　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const inner = new Uint8Array(N * N);
  const borderMask = new Uint8Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.4) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function cardSDF(x, y) {
    const qx = Math.abs(x - 81.5) - (71.5 - 18);
    const qy = Math.abs(y - 81.5) - (71.5 - 18);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - 18;
  }

  const R_SKY = ramp(["#070918", "#0d132b", "#172042", "#24305c", "#343f70", "#4b4f82"]);
  const R_MOON = ramp(["#e0b84c", "#ffe078", "#fff5b8", "#fffef0"]);
  const R_FAR = ramp(["#141933", "#1e2545", "#293259"]);
  const R_MID = ramp(["#101528", "#1a223e", "#283354", "#36446b"]);
  const R_NEAR = ramp(["#0b0d19", "#14182b", "#202740", "#2f3959"]);
  const R_FRAME = hex("#090b17");
  const litColors = [hex("#ffe384"), hex("#ffbe5c"), hex("#96eaff"), hex("#ffffff"), hex("#ff96a8")];

  const litPanes = [];
  const beacons = [];

  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const d = cardSDF(x, y);
      const i = y * N + x;
      if (d <= 0 && d > -2.4) {
        borderMask[i] = 1;
        base[i] = R_FRAME;
      } else if (d <= -2.4) {
        inner[i] = 1;
        const v = clamp((y - 12) / 114, 0, 1);
        const mx = x - 118, my = y - 40;
        const md = Math.hypot(mx, my);
        const halo = md < 34 ? Math.pow(1 - md / 34, 2) * 0.32 : 0;
        base[i] = pick(R_SKY, clamp(v * 0.85 + halo, 0, 1), x, y, 0.45);
      }
    }
  }

  // Far, mid, and foreground skyscraper skyline with stepped roofs & antennas
  const far = [[10, 74, 20], [28, 60, 18], [46, 70, 22], [68, 56, 20], [88, 66, 24], [112, 72, 18], [130, 62, 24]];
  const mid = [[12, 86, 22], [32, 74, 24], [54, 66, 20], [74, 80, 26], [98, 70, 22], [118, 78, 22], [138, 86, 18]];
  const near = [[14, 96, 26], [42, 84, 22], [62, 92, 26], [88, 88, 24], [114, 94, 28], [140, 102, 16]];

  function paintBuildings(list, pal, isNear, seed) {
    for (let bi = 0; bi < list.length; bi++) {
      const [bx, by, bw] = list[bi];
      const topLim = 136;
      for (let y = by; y <= topLim; y++) {
        for (let x = bx; x < bx + bw; x++) {
          const i = y * N + x;
          if (!inner[i]) continue;
          const rim = x === bx ? 0.25 : x === bx + bw - 1 ? -0.22 : y === by ? 0.3 : 0;
          const noiseG = (noise(x * 0.3 + seed, y * 0.2) - 0.5) * 0.14;
          base[i] = pick(pal, clamp(0.45 + rim + noiseG, 0, 1), x, y, 0.25);
        }
      }
      // Rooftop antenna / beacon on selected towers
      if ((bi + seed) % 2 === 0 && by < 82) {
        const ax = bx + Math.floor(bw / 2);
        for (let ay = by - 9; ay < by; ay++) {
          if (inner[ay * N + ax]) base[ay * N + ax] = pal[pal.length - 1];
        }
        beacons.push([ax, by - 10, (bi * 11 + seed * 5) % 48]);
      }
      // Lit glowing panes (some animated twinkling smoothly)
      const stepX = isNear ? 5 : 4;
      const stepY = isNear ? 6 : 5;
      for (let y = by + 4; y < 130; y += stepY) {
        for (let x = bx + 3; x < bx + bw - 3; x += stepX) {
          const h = hash(x + seed * 3, y + bi * 7);
          if (h > (isNear ? 0.42 : 0.58)) {
            const col = litColors[Math.floor(hash(y, x + seed) * litColors.length)];
            const w = isNear ? 3 : 2, ht = isNear ? 3 : 2;
            const twinkle = hash(x * 3, y * 5) > 0.72;
            const ph = Math.floor(hash(x, y * 7) * 48);
            const pxList = [];
            for (let dy = 0; dy < ht; dy++) {
              for (let dx = 0; dx < w; dx++) {
                const ti = (y + dy) * N + (x + dx);
                if (inner[ti]) {
                  base[ti] = twinkle ? mix(pal[1], col, 0.65) : col;
                  pxList.push(ti);
                }
              }
            }
            if (twinkle && pxList.length) litPanes.push({ pxList, col, bg: pal[1], ph });
          }
        }
      }
    }
  }

  paintBuildings(far, R_FAR, false, 1);
  paintBuildings(mid, R_MID, false, 3);
  paintBuildings(near, R_NEAR, true, 7);

  // Dark night avenue strip along bottom with subtle perspective stripes
  for (let y = 132; y < 154; y++) {
    for (let x = 10; x < 154; x++) {
      const i = y * N + x;
      if (!inner[i]) continue;
      base[i] = y < 135 ? hex("#282e4a") : y % 4 === 0 ? hex("#181a30") : hex("#0e101f");
    }
  }

  // Luminous golden crescent moon in upper-right
  for (let y = 20; y <= 58; y++) {
    for (let x = 98; x <= 138; x++) {
      if (!inner[y * N + x]) continue;
      const d1 = Math.hypot(x - 118, y - 40);
      const d2 = Math.hypot(x - 111, y - 36);
      if (d1 <= 14 && d2 > 11.5) {
        const lum = clamp(0.45 + (1 - d1 / 14) * 0.55 - (y - 38) * 0.02, 0.1, 1);
        base[y * N + x] = pick(R_MOON, lum, x, y, 0.25);
      }
    }
  }

  // Static tiny background star specks
  const stars = [];
  for (let i = 0; i < 42; i++) {
    const sx = 18 + Math.floor(hash(i, 2) * 126);
    const sy = 16 + Math.floor(hash(i, 5) * 44);
    if (Math.hypot(sx - 118, sy - 40) < 19) continue;
    const ti = sy * N + sx;
    if (inner[ti] && base[ti] === base[sy * N + sx]) {
      const big = i % 5 === 0;
      const col = i % 4 === 0 ? hex("#fff4b8") : i % 3 === 0 ? hex("#a8e8ff") : hex("#f0f4ff");
      stars.push({ x: sx, y: sy, big, ph: (i * 7) % 48, col });
      if (!big) base[ti] = mix(base[ti], col, 0.6);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Smoothly shimmering lit apartment panes
    for (let i = 0; i < litPanes.length; i++) {
      const p = litPanes[i];
      const glow = 0.5 + 0.5 * Math.sin(t + p.ph * 0.13);
      const col = glow > 0.72 ? p.col : glow > 0.3 ? mix(p.bg, p.col, 0.65) : mix(p.bg, p.col, 0.25);
      for (let j = 0; j < p.pxList.length; j++) out[p.pxList[j]] = col;
    }

    // Softly blinking aviation red beacons atop skyscrapers
    for (const [bx, by, ph] of beacons) {
      const u = ((f + ph) % 24) / 24;
      const bCol = u < 0.22 ? hex("#ff525e") : u < 0.38 ? hex("#9c2432") : hex("#3b1620");
      if (inner[by * N + bx]) out[by * N + bx] = bCol;
      if (u < 0.18) {
        if (inner[by * N + bx - 1]) out[by * N + bx - 1] = hex("#ff999e");
        if (inner[by * N + bx + 1]) out[by * N + bx + 1] = hex("#ff999e");
        if (inner[(by - 1) * N + bx]) out[(by - 1) * N + bx] = hex("#ff999e");
      }
    }

    // Flowing highway/avenue warm headlight & ruby taillight ribbons
    for (let k = 0; k < 10; k++) {
      const x1 = 16 + ((k * 16 + f * 3) % 132);
      const x2 = 148 - ((k * 19 + f * 2) % 132);
      for (let d = 0; d < 6; d++) {
        if (inner[139 * N + x1 + d] && x1 + d < 152) {
          out[139 * N + x1 + d] = d > 3 ? hex("#fff4b8") : hex("#ffbe48");
        }
        if (inner[145 * N + x2 - d] && x2 - d > 12) {
          out[145 * N + x2 - d] = d > 3 ? hex("#ff7280") : hex("#d62844");
        }
      }
    }

    // Twinkling night stars with gentle diamond sparkle flare
    for (const s of stars) {
      const gl = 0.5 + 0.5 * Math.sin(t + s.ph * 0.13);
      if (inner[s.y * N + s.x]) {
        out[s.y * N + s.x] = gl > 0.72 ? hex("#ffffff") : gl > 0.4 ? s.col : mix(hex("#182040"), s.col, 0.45);
      }
      if (s.big && gl > 0.65) {
        const len = gl > 0.88 ? 2 : 1;
        for (let k = 1; k <= len; k++) {
          const c = k === 1 ? s.col : mix(hex("#182040"), s.col, 0.6);
          if (inner[s.y * N + s.x - k]) out[s.y * N + s.x - k] = c;
          if (inner[s.y * N + s.x + k]) out[s.y * N + s.x + k] = c;
          if (inner[(s.y - k) * N + s.x]) out[(s.y - k) * N + s.x] = c;
          if (inner[(s.y + k) * N + s.x]) out[(s.y + k) * N + s.x] = c;
        }
      }
    }

    // Re-apply dark outer border
    for (let i = 0; i < N * N; i++) {
      if (borderMask[i]) out[i] = R_FRAME;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_night_city_lights_hi;
},
function(){
const bg_underwater_sea_hi = (() => {
  // 青い海中世界　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const inner = new Uint8Array(N * N);
  const borderMask = new Uint8Array(N * N);
  const sandMask = new Uint8Array(N * N);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.4) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function cardSDF(x, y) {
    const qx = Math.abs(x - 81.5) - (71.5 - 18);
    const qy = Math.abs(y - 81.5) - (71.5 - 18);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - 18;
  }

  const R_SEA = ramp(["#082f5c", "#0e497c", "#15689e", "#1e8bbc", "#36b4d8", "#6cd7eb", "#b0f2f8"]);
  const R_SAND = ramp(["#4f4438", "#7a664b", "#a98c63", "#cfa977", "#e8c896", "#f7dfb3"]);
  const R_CORAL_P = ramp(["#6e1c30", "#a62b42", "#d8485a", "#f2787e", "#ffb0aa"]);
  const R_CORAL_O = ramp(["#6e3214", "#a8521c", "#d97a26", "#f7a83c", "#ffd670"]);
  const R_KELP = ramp(["#113626", "#1a5634", "#297a41", "#44a64d", "#72cf64"]);
  const R_FISH = ramp(["#8a2a12", "#d64a1c", "#ff7828", "#ffab44", "#fff0c4"]);
  const R_RAY = hex("#d8fcff");
  const R_BUB = hex("#eaffff");
  const R_FRAME = hex("#092242");

  const innerList = [];
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const d = cardSDF(x, y);
      const i = y * N + x;
      if (d <= 0 && d > -2.4) {
        borderMask[i] = 1;
        base[i] = R_FRAME;
      } else if (d <= -2.4) {
        inner[i] = 1;
        innerList.push(i);
        const sandY = 123 + Math.sin(x * 0.055 + 0.5) * 6 + Math.cos(x * 0.12) * 2.5;
        if (y >= sandY) {
          sandMask[i] = 1;
          const depth = clamp((y - sandY) / 28, 0, 1);
          const rip = Math.sin(x * 0.25 + y * 0.65) * 0.1 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.2;
          base[i] = pick(R_SAND, clamp(0.84 - depth * 0.55 + rip, 0, 1), x, y, 0.35);
        } else {
          const v = clamp(1 - (y - 12) / 118, 0, 1);
          base[i] = pick(R_SEA, clamp(v * 0.94, 0, 1), x, y, 0.45);
        }
      }
    }
  }

  // Draw branching coral formations anchored to left and right seabed
  function coralBranch(x0, y0, dx, dy, r, pal, depth) {
    const steps = Math.max(6, Math.ceil(Math.hypot(dx, dy) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + dx * u + Math.sin(u * Math.PI * 1.5) * 2.0;
      const cy = y0 + dy * u;
      const rr = r * (1 - u * 0.38);
      for (let py = Math.floor(cy - rr - 1); py <= Math.ceil(cy + rr + 1); py++) {
        for (let px = Math.floor(cx - rr - 1); px <= Math.ceil(cx + rr + 1); px++) {
          const d2 = (px - cx) ** 2 + (py - cy) ** 2;
          if (d2 <= rr * rr && inner[py * N + px]) {
            const v = clamp(0.55 - (px - cx) * 0.18 - (py - cy) * 0.18 + (hash(px, py) - 0.5) * 0.18, 0.08, 0.98);
            base[py * N + px] = pick(pal, v, px, py, 0.25);
          }
        }
      }
    }
    if (depth > 0) {
      const ex = x0 + dx, ey = y0 + dy;
      coralBranch(ex, ey, dx * 0.55 - 8, dy * 0.65 - 6, r * 0.7, pal, depth - 1);
      coralBranch(ex, ey, dx * 0.55 + 8, dy * 0.6 - 5, r * 0.65, pal, depth - 1);
    }
  }
  coralBranch(42, 131, -4, -22, 4.2, R_CORAL_P, 1);
  coralBranch(54, 134, 6, -16, 3.2, R_CORAL_O, 1);
  coralBranch(112, 133, 2, -20, 3.8, R_CORAL_O, 1);
  coralBranch(124, 130, 8, -14, 3.0, R_CORAL_P, 0);

  // Tiny pebbles & shells on sandy seabed
  for (let i = 0; i < 18; i++) {
    const px = 22 + Math.floor(hash(i, 3) * 118);
    const py = 132 + Math.floor(hash(i, 9) * 14);
    if (inner[py * N + px] && sandMask[py * N + px]) {
      base[py * N + px] = i % 2 ? R_SAND[5] : R_SAND[1];
      if (inner[py * N + px + 1]) base[py * N + px + 1] = R_SAND[4];
    }
  }

  // Animated swaying seagrass / kelp fronds
  const kelps = [
    { x: 24, y: 136, h: 48, ph: 0.0 },
    { x: 31, y: 138, h: 36, ph: 1.3 },
    { x: 131, y: 137, h: 46, ph: 2.5 },
    { x: 139, y: 135, h: 38, ph: 3.9 },
    { x: 76, y: 132, h: 24, ph: 0.9 }
  ];

  // Swimming bright orange-gold tropical fish & distant blue silhouettes
  function drawFish(fx, fy, dir, wag, size, distant) {
    const pts = [];
    for (let s = -Math.round(8 * size); s <= Math.round(6 * size); s++) {
      const tOff = s < -Math.round(3 * size) ? wag * ((-s - 3 * size) / (5 * size)) : 0;
      let half;
      if (s < -Math.round(3.5 * size)) {
        half = Math.max(0.8, 3.6 * size * ((-s - 3.2 * size) / (4.5 * size)));
      } else {
        const u = (s + 3.5 * size) / (9.5 * size);
        half = Math.max(0.6, 4.1 * size * Math.sin(clamp(u, 0, 1) * Math.PI));
      }
      for (let w = -Math.ceil(half); w <= Math.ceil(half); w++) {
        if (s < -Math.round(6 * size) && Math.abs(w) < 1.1 * size) continue;
        const px = Math.round(fx + s * dir);
        const py = Math.round(fy + w + tOff);
        if (px < 12 || px > 151 || py < 22 || py > 128) continue;
        const ti = py * N + px;
        if (!inner[ti]) continue;
        if (distant) {
          out[ti] = mix(out[ti], hex("#0d3c68"), 0.58);
        } else {
          const stripe = Math.abs(s + 0.5 * size) < 1.0 * size || Math.abs(s + 3.0 * size) < 0.7;
          const eye = Math.abs(s - 3.4 * size) < 1.0 && Math.abs(w + 0.8) < 1.0;
          let c = pick(R_FISH, clamp(0.66 - w * 0.14 + s * 0.04, 0, 1), px, py, 0.2);
          if (stripe && s > -3.6 * size) c = hex("#fff6eb");
          if (eye) c = hex("#181020");
          pts.push([px, py, c]);
        }
      }
    }
    if (!distant && pts.length) {
      const pset = new Set(pts.map(p => p[1] * N + p[0]));
      for (const [px, py] of pts) {
        if (!pset.has(py * N + px - 1) && inner[py * N + px - 1]) out[py * N + px - 1] = R_FISH[0];
        if (!pset.has(py * N + px + 1) && inner[py * N + px + 1]) out[py * N + px + 1] = R_FISH[0];
        if (!pset.has((py - 1) * N + px) && inner[(py - 1) * N + px]) out[(py - 1) * N + px] = R_FISH[0];
        if (!pset.has((py + 1) * N + px) && inner[(py + 1) * N + px]) out[(py + 1) * N + px] = R_FISH[0];
      }
      for (const [px, py, c] of pts) out[py * N + px] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Undulating bright sunlit god-ray shafts slanting down from surface
    for (let i = 0; i < innerList.length; i++) {
      const idx = innerList[i];
      const x = idx % N, y = (idx / N) | 0;
      if (sandMask[idx]) {
        // Dancing caustic light ribbons across sand
        const ca = Math.sin(x * 0.18 + t * 2) * Math.sin(y * 0.25 - t);
        if (ca > 0.62) out[idx] = mix(out[idx], R_RAY, 0.48);
        continue;
      }
      const rayCoord = (x - y * 0.44) + Math.sin(t + y * 0.04) * 4;
      const band = Math.sin(rayCoord * 0.145) + Math.cos(rayCoord * 0.08 - t);
      if (band > 0.72) {
        const fade = clamp(1 - (y - 12) / 118, 0.12, 1);
        out[idx] = mix(out[idx], R_RAY, clamp((band - 0.72) * 0.36 * fade, 0, 0.44));
      }
      // Sparkling surface wave band along top edge
      const waveY = 20 + Math.sin(x * 0.16 + t * 2) * 2.2 + Math.cos(x * 0.28 - t) * 1.1;
      if (y < waveY) {
        out[idx] = y < waveY - 3 ? hex("#d6fbff") : mix(out[idx], R_RAY, 0.55);
      }
    }

    // Distant silhouette fish school
    drawFish(24 + ((f * 1.5 + 10) % 116), 54 + Math.sin(t) * 3, 1, Math.sin(t * 6), 0.72, true);
    drawFish(140 - ((f * 1.4 + 40) % 116), 86 + Math.cos(t) * 4, -1, Math.sin(t * 6 + 2), 0.68, true);

    // Gently swaying ribbon kelp/seagrass fronds
    for (const k of kelps) {
      for (let j = 0; j < k.h; j++) {
        const u = j / k.h;
        const kx = Math.round(k.x + Math.sin(t + k.ph + u * 3.0) * 5.2 * u);
        const ky = k.y - j;
        if (ky < 28 || !inner[ky * N + kx]) continue;
        const col = u > 0.65 ? R_KELP[4] : u > 0.3 ? R_KELP[3] : R_KELP[2];
        out[ky * N + kx] = col;
        out[ky * N + kx + 1] = R_KELP[1];
        if (j % 5 === 2) {
          const leafSide = (j & 2) ? 1 : -1;
          if (inner[ky * N + kx + leafSide * 2]) out[ky * N + kx + leafSide * 2] = R_KELP[3];
        }
      }
    }

    // Vivid tropical foreground fish gliding across mid-water
    const fx1 = 30 + ((f * 2.2) % 104);
    const fy1 = 68 + Math.sin(t * 2) * 5;
    drawFish(fx1, fy1, 1, Math.sin(t * 6) * 1.5, 1.05, false);

    const fx2 = 136 - ((f * 2.0 + 36) % 106);
    const fy2 = 96 + Math.cos(t * 2 + 1) * 4;
    drawFish(fx2, fy2, -1, Math.sin(t * 6 + 1.8) * 1.3, 0.88, false);

    // Rising white-aqua shimmering air bubbles
    for (let i = 0; i < 11; i++) {
      const ph = ((f + i * 4.4) % 48) / 48;
      const by = Math.round(128 - ph * 100);
      const bx = Math.round(32 + (i * 11) % 98 + Math.sin(ph * Math.PI * 2 + i) * 4);
      const big = i % 3 === 0;
      if (by < 22 || !inner[by * N + bx]) continue;
      if (big) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= 2.1 && d > 1.2 && inner[(by + dy) * N + bx + dx]) {
              out[(by + dy) * N + bx + dx] = R_BUB;
            }
          }
        }
        if (inner[(by - 1) * N + bx - 1]) out[(by - 1) * N + bx - 1] = hex("#ffffff");
      } else {
        out[by * N + bx] = R_BUB;
        if (inner[(by - 1) * N + bx]) out[(by - 1) * N + bx] = hex("#ffffff");
      }
    }

    for (let i = 0; i < N * N; i++) {
      if (borderMask[i]) out[i] = R_FRAME;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_underwater_sea_hi;
},
function(){
const bg_space_nebula_hi = (() => {
  // 星雲の宇宙空間　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const inner = new Uint8Array(N * N);
  const borderMask = new Uint8Array(N * N);
  const nebMask = [];
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.55) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) {
    return noise(x, y) * 0.55 + noise(x * 2.05 + 3.1, y * 2.05 - 1.7) * 0.3 + noise(x * 4.1 - 5.2, y * 4.1 + 2.4) * 0.15;
  }

  function cardSDF(x, y) {
    const qx = Math.abs(x - 81.5) - (71.5 - 18);
    const qy = Math.abs(y - 81.5) - (71.5 - 18);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - 18;
  }

  const R_SPACE = ramp(["#060412", "#0c0821", "#150e36", "#20144b", "#2d1a60"]);
  const R_NEB_PINK = ramp(["#1e0d3d", "#3d1666", "#6b238c", "#a339a6", "#d95cb8", "#f794d4", "#ffcce9", "#fff4fc"]);
  const R_NEB_CYAN = ramp(["#101540", "#172a6b", "#204c9c", "#2d7ec7", "#58b6e8", "#9ee3ff"]);
  const R_PLANET = ramp(["#28264f", "#484478", "#6d67a1", "#9892c9", "#c2bddf", "#e6e3f5"]);
  const R_RING = ramp(["#473c68", "#76699e", "#aa9fd1", "#d6cff0", "#f3f0fc"]);
  const R_MOON = ramp(["#12344f", "#1e6185", "#3da3c4", "#8ce4f2", "#e2fcff"]);
  const R_FRAME = hex("#080514");

  const planetCx = 114, planetCy = 48, planetR = 16;
  const moonCx = 44, moonCy = 41, moonR = 7;

  // Ethereal multi-layered fBm cosmic gas cloud smoothly blending magenta, orchid, indigo & cyan
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const d = cardSDF(x, y);
      const i = y * N + x;
      if (d <= 0 && d > -2.4) {
        borderMask[i] = 1;
        base[i] = R_FRAME;
      } else if (d <= -2.4) {
        inner[i] = 1;
        const u = (x - 82) * 0.78 - (y - 84) * 0.62;
        const v = (x - 82) * 0.62 + (y - 84) * 0.78;
        const w1 = (fbm(x * 0.036, y * 0.036) - 0.5) * 44;
        const w2 = (fbm(x * 0.075 + 8, y * 0.075 - 3) - 0.5) * 22;
        const bandDist = Math.abs(v + w1 * 0.65);
        const ridge = Math.exp(-(bandDist * bandDist) / 1450 - (u * u) / 5600);
        const halo = Math.exp(-((v + w2) ** 2) / 3600 - (u * u) / 7200);
        const wisps = fbm(x * 0.055 + 4, y * 0.055 - 2);
        const dust = fbm(x * 0.09 - 7, y * 0.09 + 5);

        const pStr = clamp(ridge * (0.45 + wisps * 1.15) - Math.max(0, dust - 0.62) * 0.9, 0, 1);
        const cStr = clamp(halo * (0.42 + (1 - wisps) * 0.95) - Math.max(0, dust - 0.68) * 0.7, 0, 1);

        let col;
        const spC = pick(R_SPACE, clamp(wisps * 0.65, 0, 1), x, y, 0.5);
        if (pStr > 0.14 || cStr > 0.14) {
          const pc = pick(R_NEB_PINK, clamp(pStr * 1.12, 0, 1), x, y, 0.65);
          const cc = pick(R_NEB_CYAN, clamp(cStr * 1.05, 0, 1), x, y, 0.65);
          const blend = clamp(pStr / (pStr + cStr + 0.001), 0, 1);
          const neb = mix(cc, pc, blend);
          const alpha = clamp(Math.max(pStr, cStr) * 1.28, 0, 1);
          // Quantize blend gently through Bayer dither to keep authentic crisp high-bit feel
          const th = bayer[((y & 3) << 2) | (x & 3)] / 16;
          col = alpha > th * 0.45 + 0.08 ? mix(spC, neb, alpha > 0.75 ? 1 : alpha > 0.45 ? 0.72 : 0.42) : spC;
          if (pStr > 0.42) nebMask.push(i, pStr);
        } else {
          col = spC;
        }
        base[i] = col;
      }
    }
  }

  for (let y = moonCy - moonR - 1; y <= moonCy + moonR + 1; y++) {
    for (let x = moonCx - moonR - 1; x <= moonCx + moonR + 1; x++) {
      const dx = x - moonCx, dy = y - moonCy;
      const r2 = dx * dx + dy * dy;
      if (r2 <= moonR * moonR && inner[y * N + x]) {
        const z = Math.sqrt(moonR * moonR - r2) / moonR;
        const l = clamp(-0.52 * (dx / moonR) - 0.48 * (dy / moonR) + 0.7 * z, 0, 1);
        base[y * N + x] = pick(R_MOON, l, x, y, 0.25);
      }
    }
  }

  const ringAng = -0.34;
  const ca = Math.cos(ringAng), sa = Math.sin(ringAng);
  function drawRingHalf(front) {
    for (let y = planetCy - 28; y <= planetCy + 28; y++) {
      for (let x = planetCx - 38; x <= planetCx + 38; x++) {
        if (!inner[y * N + x]) continue;
        const dx = x - planetCx, dy = y - planetCy;
        const rx = dx * ca + dy * sa;
        const ry = (-dx * sa + dy * ca) * 3.1;
        if ((ry > 0) !== front) continue;
        const dist = Math.hypot(rx, ry);
        if (dist >= 21 && dist <= 34) {
          if (dist > 28.2 && dist < 29.8) continue;
          const band = 0.5 + 0.5 * Math.sin(dist * 1.15);
          let v = 0.4 + band * 0.45 - dx * 0.008;
          if (!front && dx > 4 && Math.abs(dy) < 13) v *= 0.22;
          base[y * N + x] = pick(R_RING, clamp(v, 0.05, 0.98), x, y, 0.28);
        }
      }
    }
  }
  drawRingHalf(false);
  for (let y = planetCy - planetR - 1; y <= planetCy + planetR + 1; y++) {
    for (let x = planetCx - planetR - 1; x <= planetCx + planetR + 1; x++) {
      if (!inner[y * N + x]) continue;
      const dx = x - planetCx, dy = y - planetCy;
      const r2 = dx * dx + dy * dy;
      if (r2 <= planetR * planetR) {
        const z = Math.sqrt(planetR * planetR - r2) / planetR;
        const nx = dx / planetR, ny = dy / planetR;
        const light = clamp(-0.56 * nx - 0.45 * ny + 0.72 * z, 0, 1);
        const lat = (ny * ca - nx * sa);
        const stripe = 0.1 * Math.sin(lat * 11 + noise(x * 0.2, y * 0.2) * 1.4);
        base[y * N + x] = pick(R_PLANET, clamp(light * 0.88 + stripe + 0.08, 0, 1), x, y, 0.3);
      }
    }
  }
  drawRingHalf(true);

  const stars = [];
  for (let i = 0; i < 68; i++) {
    const sx = 16 + Math.floor(hash(i, 3) * 130);
    const sy = 16 + Math.floor(hash(i, 7) * 130);
    if (!inner[sy * N + sx]) continue;
    if (Math.hypot(sx - planetCx, sy - planetCy) < planetR + 2) continue;
    if (Math.hypot(sx - moonCx, sy - moonCy) < moonR + 2) continue;
    const big = i % 6 === 0;
    const col = i % 4 === 0 ? hex("#fff6bd") : i % 3 === 0 ? hex("#a8eeff") : i % 5 === 0 ? hex("#ffbae4") : hex("#f5f7ff");
    stars.push({ x: sx, y: sy, big, col, ph: (i * 5) % 48 });
    if (!big) base[sy * N + sx] = mix(base[sy * N + sx], col, 0.65);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    const pulse = 0.5 + 0.5 * Math.sin(t);
    for (let k = 0; k < nebMask.length; k += 2) {
      const idx = nebMask[k];
      const str = nebMask[k + 1];
      const wave = 0.5 + 0.5 * Math.sin(t + (idx % N) * 0.04 + ((idx / N) | 0) * 0.03);
      if (wave * pulse > 0.42) {
        out[idx] = mix(out[idx], hex("#ffe6ff"), (wave * pulse - 0.42) * str * 0.42);
      }
    }

    for (const s of stars) {
      const gl = 0.5 + 0.5 * Math.sin(t + s.ph * 0.13);
      const ti = s.y * N + s.x;
      if (gl > 0.72) out[ti] = hex("#ffffff");
      else if (gl > 0.35) out[ti] = s.col;
      if (s.big && gl > 0.45) {
        const len = gl > 0.85 ? 4 : gl > 0.65 ? 2 : 1;
        for (let k = 1; k <= len; k++) {
          const c = k <= 2 ? s.col : mix(R_SPACE[1], s.col, 0.55);
          if (inner[s.y * N + s.x - k]) out[s.y * N + s.x - k] = c;
          if (inner[s.y * N + s.x + k]) out[s.y * N + s.x + k] = c;
          if (inner[(s.y - k) * N + s.x]) out[(s.y - k) * N + s.x] = c;
          if (inner[(s.y + k) * N + s.x]) out[(s.y + k) * N + s.x] = c;
        }
      }
    }

    if (f >= 10 && f < 30) {
      const u = (f - 10) / 20;
      const hx = 28 + u * 86;
      const hy = 30 + u * 54;
      for (let k = 0; k < 22; k++) {
        const px = Math.round(hx - k * 1.1);
        const py = Math.round(hy - k * 0.68);
        if (px > 12 && px < 151 && py > 12 && py < 151 && inner[py * N + px]) {
          const fade = (1 - k / 22) * Math.sin(u * Math.PI);
          if (fade > 0.08) {
            out[py * N + px] = k < 3 ? hex("#ffffff") : mix(out[py * N + px], hex("#9ef0ff"), clamp(fade * 1.1, 0, 1));
          }
        }
      }
    }

    for (let i = 0; i < N * N; i++) if (borderMask[i]) out[i] = R_FRAME;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_space_nebula_hi;
},
function(){
const bg_bamboo_grove_hi = (() => {
  // 静かな竹林　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const inner = new Uint8Array(N * N);
  const borderMask = new Uint8Array(N * N);
  const innerList = [];
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(bl + (((b >> 16) & 255) - bl) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ramp(a) { return a.map(hex); }
  function pick(r, v, x, y, d = 0.35) {
    const i = Math.round(v * (r.length - 1) + (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function cardSDF(x, y) {
    const qx = Math.abs(x - 81.5) - (71.5 - 18);
    const qy = Math.abs(y - 81.5) - (71.5 - 18);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - 18;
  }

  const R_MIST = ramp(["#122e24", "#1b4432", "#285f40", "#3e7d50", "#61a162", "#91c479", "#cce29d"]);
  const R_BAM_FAR = ramp(["#1a422c", "#29603a", "#3f8248", "#5ea358"]);
  const R_BAM_MID = ramp(["#153924", "#235a30", "#38803c", "#59a84a", "#84c960"]);
  const R_BAM_FG = ramp(["#0f2d1b", "#1c4d26", "#2e7331", "#4b9c3e", "#76c452", "#ace073", "#dcf09c"]);
  const R_LEAF = ramp(["#153822", "#235c2c", "#398537", "#5db044", "#8cd45a", "#c0eb7e"]);
  const R_MOSS = ramp(["#14301f", "#204b27", "#306b2e", "#4a8e38", "#6fb346"]);
  const R_STONE = ramp(["#4e595a", "#6e7a78", "#919c97", "#b5bfb7", "#d3dbd2"]);
  const R_SUN = hex("#f0ffbe");
  const R_FRAME = hex("#0f2419");

  // Misty bamboo sanctuary depth gradient background
  for (let y = 10; y < N - 10; y++) {
    for (let x = 10; x < N - 10; x++) {
      const d = cardSDF(x, y);
      const i = y * N + x;
      if (d <= 0 && d > -2.4) {
        borderMask[i] = 1;
        base[i] = R_FRAME;
      } else if (d <= -2.4) {
        inner[i] = 1;
        innerList.push(i);
        const h = clamp(1 - Math.abs(y - 78) / 80, 0, 1);
        const g = clamp((y - 12) / 140, 0, 1);
        const fog = noise(x * 0.05, y * 0.06);
        base[i] = pick(R_MIST, clamp(0.18 + h * 0.45 + (1 - g) * 0.18 + (fog - 0.5) * 0.18, 0, 1), x, y, 0.4);
      }
    }
  }

  // Mossy bamboo floor & curving stepping stone path
  for (let y = 114; y < 154; y++) {
    for (let x = 10; x < 154; x++) {
      const i = y * N + x;
      if (!inner[i]) continue;
      const t = (y - 114) / 40;
      const pathCx = 82 + Math.sin(t * 2.2) * 8;
      const pathW = 10 + t * 20;
      if (Math.abs(x - pathCx) < pathW) {
        const edge = Math.abs(x - pathCx) > pathW - 2.5;
        if (edge) base[i] = R_MOSS[0];
        else {
          const step = ((y - 114) / 7) % 1;
          const n = noise(x * 0.25, y * 0.35);
          base[i] = pick(R_STONE, clamp(0.62 - (step > 0.85 ? 0.35 : 0) + (n - 0.5) * 0.24 - Math.abs(x - pathCx) / pathW * 0.18, 0, 1), x, y, 0.3);
        }
      } else {
        const n = noise(x * 0.2, y * 0.25);
        base[i] = pick(R_MOSS, clamp(0.42 + (1 - t) * 0.28 + (n - 0.5) * 0.28, 0, 1), x, y, 0.3);
      }
    }
  }

  // Draw bamboo culm helper (cylindrical shading, crisp ivory ringed nodes, slight natural lean)
  function drawCulm(x0, w, lean, nodeGap, pal, outline, botY) {
    for (let y = 10; y <= botY; y++) {
      const u = (botY - y) / botY;
      const cx = x0 + lean * u * u;
      const phase = ((y + Math.round(x0 * 1.7)) % nodeGap);
      const isNode = phase === 0 || phase === 1;
      const isRingHi = phase === 2;
      const hw = w * 0.5 + (isNode ? 0.65 : 0);
      for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
        const ti = y * N + x;
        if (!inner[ti]) continue;
        const dx = (x - cx) / hw;
        if (Math.abs(dx) > 1.05) continue;
        if (outline && Math.abs(dx) > 0.9) {
          base[ti] = pal[0];
          continue;
        }
        // Cylindrical upper-left sunlit specular ridge
        let v = 0.52 + 0.42 * Math.cos((dx + 0.38) * 1.65) + (noise(x * 0.5, y * 0.08) - 0.5) * 0.08;
        if (isNode) v = dx < 0.2 ? 0.25 : 0.08;
        if (isRingHi) v = clamp(v + 0.34, 0, 1);
        base[ti] = pick(pal, clamp(v, 0, 1), x, y, 0.22);
      }
    }
  }

  // Far misty stalks
  for (const [x, w, lean, g] of [[24, 5, -2, 18], [44, 4, 3, 17], [62, 5, -1, 19], [77, 4, 2, 16], [94, 5, -2, 20], [116, 4, 3, 18], [136, 5, -3, 19]]) {
    drawCulm(x, w, lean, g, R_BAM_FAR, false, 118);
  }
  // Mid-ground stalks
  for (const [x, w, lean, g] of [[34, 7, -3, 21], [54, 6, 2, 23], [102, 7, -3, 22], [126, 7, 4, 20]]) {
    drawCulm(x, w, lean, g, R_BAM_MID, true, 128);
  }
  // Bold crisp foreground framing stalks
  for (const [x, w, lean, g] of [[18, 10, -4, 27], [46, 9, 4, 25], [114, 10, -5, 26], [142, 11, 5, 28]]) {
    drawCulm(x, w, lean, g, R_BAM_FG, true, 146);
  }

  // Graceful pointed lance-shaped sasa leaf cluster painter
  function drawLeafCluster(cx, cy, angBase, count, scale, target) {
    for (let k = 0; k < count; k++) {
      const ang = angBase + (k - (count - 1) * 0.5) * 0.34;
      const len = (11 + (k % 2) * 4) * scale;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let s = 0; s <= len; s += 0.5) {
        const u = s / len;
        const hw = Math.sin(u * Math.PI) * 2.1 * scale;
        for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
          const px = Math.round(cx + s * ca - w * sa);
          const py = Math.round(cy + s * sa + w * ca);
          if (px > 10 && px < 153 && py > 10 && py < 153 && inner[py * N + px]) {
            const v = clamp(0.45 + (1 - u) * 0.25 + (w < 0 ? 0.2 : -0.16), 0.1, 0.96);
            target[py * N + px] = pick(R_LEAF, v, px, py, 0.2);
          }
        }
      }
    }
  }

  // Swaying bamboo leaf sprigs attached to stalks
  const sprigs = [
    { x: 24, y: 34, ang: 0.45, n: 4, s: 1.2, ph: 0.0 },
    { x: 52, y: 26, ang: 0.9, n: 5, s: 1.15, ph: 1.1 },
    { x: 108, y: 30, ang: 2.3, n: 5, s: 1.2, ph: 2.2 },
    { x: 136, y: 42, ang: 2.65, n: 4, s: 1.15, ph: 3.1 },
    { x: 42, y: 58, ang: 0.55, n: 3, s: 0.95, ph: 4.0 },
    { x: 118, y: 66, ang: 2.55, n: 3, s: 0.95, ph: 5.0 },
    { x: 76, y: 22, ang: 1.5, n: 4, s: 1.0, ph: 1.7 }
  ];

  // Static tiny fallen bamboo leaves on mossy bank
  for (let i = 0; i < 14; i++) {
    const lx = 18 + Math.floor(hash(i, 4) * 124);
    const ly = 124 + Math.floor(hash(i, 9) * 24);
    if (inner[ly * N + lx]) {
      base[ly * N + lx] = i % 2 ? R_LEAF[4] : R_LEAF[2];
      if (inner[ly * N + lx + 1]) base[ly * N + lx + 1] = R_LEAF[3];
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f * Math.PI * 2 / 48;
    out.set(base);

    // Softly shimmering diagonal sunlit komorebi shafts filtering between stalks
    const beamPulse = 0.72 + 0.28 * Math.sin(t);
    for (let i = 0; i < innerList.length; i++) {
      const idx = innerList[i];
      const x = idx % N, y = (idx / N) | 0;
      const d1 = x - 62 - (y - 10) * 0.34;
      const d2 = x - 98 - (y - 10) * 0.28;
      let str = 0;
      if (Math.abs(d1) < 11) str = Math.max(str, (1 - Math.abs(d1) / 11) * 0.26);
      if (Math.abs(d2) < 9) str = Math.max(str, (1 - Math.abs(d2) / 9) * 0.2);
      if (str > 0) {
        const fade = clamp(1 - (y - 16) / 145, 0.2, 1);
        out[idx] = mix(out[idx], R_SUN, str * fade * beamPulse);
      }
    }

    // Swaying overhead & mid bamboo leaf sprigs
    for (const sp of sprigs) {
      drawLeafCluster(sp.x, sp.y, sp.ang + Math.sin(t + sp.ph) * 0.14, sp.n, sp.s, out);
    }

    // Drifting sunlit falling bamboo leaves & gentle pollen motes
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 8) % 48) / 48;
      const lx = Math.round(30 + (k * 23) % 96 + Math.sin(u * Math.PI * 2 + k) * 9);
      const ly = Math.round(28 + u * 112);
      if (lx > 12 && lx < 151 && ly > 16 && ly < 148 && inner[ly * N + lx]) {
        out[ly * N + lx] = k % 2 ? R_SUN : R_LEAF[5];
        if (inner[ly * N + lx + 1]) out[ly * N + lx + 1] = R_LEAF[4];
      }
    }

    for (let i = 0; i < N * N; i++) {
      if (borderMask[i]) out[i] = R_FRAME;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_bamboo_grove_hi;
}
]);
