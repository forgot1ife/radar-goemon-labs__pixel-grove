window.pixelBatch("6931-hi",[
function(){
const cargo_bike_front_box_hi = (() => {
  // 前荷台に花を積むカーゴ自転車 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const staticBike = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_FRAME = R("#102e25", "#184736", "#246648", "#35875c", "#4dab72", "#72cc8c", "#a3e6b2");
  const R_CEDAR = R("#381f17", "#573222", "#7a4a2e", "#a1663c", "#c4844f", "#de9f66", "#f2c18a");
  const R_TIRE = R("#171826", "#26283b", "#393d54", "#505670", "#6c738f");
  const R_STEEL = R("#3a4054", "#66708a", "#99a5bf", "#cad3e6", "#f2f6ff");
  const R_LEATH = R("#331a18", "#572d22", "#824630", "#ab6240", "#cc8358");
  const R_FOL = R("#143624", "#215434", "#337844", "#4fa052", "#7bc966", "#b2eb88");
  const R_FLW = [
    R("#6e1a3a", "#b32e58", "#e8547a", "#ff8aa6", "#ffc7d6"), // rose
    R("#7d3d12", "#c4711d", "#f0a92e", "#ffd55c", "#fff0a8"), // marigold
    R("#3c1a66", "#692fa3", "#9b56cf", "#c98af2", "#ebd0ff"), // violet
    R("#7a2a1c", "#bf4a2e", "#ed764e", "#ffa982", "#ffd6c2")  // coral
  ];
  const OUT = hex("#181929");

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  function tube(put, ax, ay, bx, by, r, ramp) {
    const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.6));
    const dx = bx - ax, dy = by - ay, dl = Math.hypot(dx, dy) || 1;
    const nx = -dy / dl, ny = dx / dl;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const px = ax + dx * k, py = ay + dy * k;
      for (let d = -Math.ceil(r); d <= Math.ceil(r); d++) {
        const u = d / Math.max(1, r);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        put(px + nx * d, py + ny * d, pick(ramp, 0.25 + 0.65 * z - u * 0.22, Math.round(px + nx * d), Math.round(py + ny * d), 0.35));
      }
    }
  }

  function drawFlower(put, cx, cy, rad, ramp, petals) {
    for (let dy = -Math.ceil(rad + 1); dy <= Math.ceil(rad + 1); dy++) {
      for (let dx = -Math.ceil(rad + 1); dx <= Math.ceil(rad + 1); dx++) {
        const d = Math.hypot(dx, dy);
        if (d < rad * 0.34) {
          put(cx + dx, cy + dy, pick(R_FLW[1], 0.85 - d / (rad * 0.4) * 0.25, cx + dx, cy + dy, 0.2));
          continue;
        }
        const a = Math.atan2(dy, dx);
        const pR = rad * (0.68 + 0.34 * Math.abs(Math.cos(a * petals * 0.5)));
        if (d <= pR) {
          const l = 0.72 - (d / pR) * 0.28 - (dy / rad) * 0.16 - (dx / rad) * 0.10;
          put(cx + dx, cy + dy, pick(ramp, l, cx + dx, cy + dy, 0.30));
        }
      }
    }
  }

  // Ground shadow under tires (drawn before wheels)
  for (let y = 132; y <= 141; y++) {
    for (let x = 22; x <= 142; x++) {
      const d = Math.hypot((x - 82) / 58, (y - 136) / 5);
      if (d < 1 && bd(x, y) > d * 0.85) staticBike[y * N + x] = R_TIRE[0];
    }
  }

  // 1) Lush bouquet foliage peeking behind/above the front cedar crate (left side x=24..72, y=38..74)
  strokePart(staticBike, (put) => {
    for (const [lx, ly, rx, ry] of [
      [34, 62, 11, 8], [46, 54, 13, 10], [58, 56, 12, 9], [66, 62, 10, 8],
      [40, 48, 9, 8], [54, 46, 10, 8], [29, 55, 8, 7]
    ]) {
      for (let y = ly - ry; y <= ly + ry; y++)
        for (let x = lx - rx; x <= lx + rx; x++) {
          const u = (x - lx) / rx, v = (y - ly) / ry;
          if (u * u + v * v <= 1) put(x, y, pick(R_FOL, 0.62 - v * 0.28 - u * 0.14 + (hash2(x, y) - 0.5) * 0.1, x, y, 0.4));
        }
    }
  }, OUT, 2);

  // 2) Vibrant layered flowers tucked inside the crate bouquet
  strokePart(staticBike, (put) => {
    drawFlower(put, 33, 53, 8.2, R_FLW[0], 5);
    drawFlower(put, 47, 42, 8.8, R_FLW[2], 6);
    drawFlower(put, 61, 49, 8.0, R_FLW[1], 5);
    drawFlower(put, 46, 58, 7.6, R_FLW[3], 5);
    drawFlower(put, 36, 64, 6.8, R_FLW[1], 5);
    drawFlower(put, 59, 62, 7.0, R_FLW[0], 5);
  }, OUT, 1);

  // 3) Cedar cargo crate mounted over front wheel axle (x=22..72, y=64..102)
  strokePart(staticBike, (put) => {
    for (let y = 64; y <= 102; y++) {
      const plank = Math.floor((y - 64) / 9);
      const seam = (y - 64) % 9 === 0;
      for (let x = 22; x <= 72; x++) {
        // Side corner perspective slats
        const isEdge = x <= 26 || x >= 68;
        const g = (sn(x * 0.10, y * 0.45) - 0.5) * 0.14;
        let l = 0.66 - (y - 64) / 70 - (x - 22) / 140 + g + (hash2(plank, 3) - 0.5) * 0.10;
        if (seam) l -= 0.28;
        if (y <= 67) l += 0.16; // sunlit crate rim
        if (isEdge) l -= 0.08;
        // Corner vertical steel rivets
        if ((x === 25 || x === 69) && (y - 64) % 9 === 4) { put(x, y, R_STEEL[3]); continue; }
        put(x, y, pick(R_CEDAR, l, x, y, 0.42));
      }
    }
    // Lower dark steel support rack beneath crate
    for (let y = 102; y <= 106; y++)
      for (let x = 26; x <= 70; x++) put(x, y, pick(R_STEEL, 0.42 - (y - 102) * 0.08, x, y, 0.3));
  }, OUT, 2);

  // 4) Sturdy enameled forest-green cargo bicycle frame connecting front crate to rear wheel
  strokePart(staticBike, (put) => {
    // Low heavy cargo backbone boom & curved step-through frame
    tube(put, 46, 108, 86, 108, 3.2, R_FRAME);
    tube(put, 74, 108, 81, 63, 3.1, R_FRAME);   // front head tube
    tube(put, 86, 108, 103, 73, 3.0, R_FRAME);  // seat tube
    tube(put, 80, 74, 100, 79, 2.7, R_FRAME);   // curved middle stay
    tube(put, 86, 108, 122, 114, 2.8, R_FRAME); // chainstay to rear axle
    tube(put, 103, 79, 122, 114, 2.4, R_FRAME); // seatstay to rear axle
    // Front fender arch over front wheel & rear fender arch
    for (let a = Math.PI * 1.1; a <= Math.PI * 1.88; a += 0.05) {
      put(47 + Math.cos(a) * 23, 115 + Math.sin(a) * 23, pick(R_FRAME, 0.65 - Math.cos(a) * 0.25, 0, 0, 0.2));
      put(47 + Math.cos(a) * 24, 115 + Math.sin(a) * 24, pick(R_FRAME, 0.45 - Math.cos(a) * 0.2, 0, 0, 0.2));
    }
    for (let a = Math.PI * 1.05; a <= Math.PI * 1.88; a += 0.05) {
      put(122 + Math.cos(a) * 24, 114 + Math.sin(a) * 24, pick(R_FRAME, 0.68 - Math.cos(a) * 0.25, 0, 0, 0.2));
      put(122 + Math.cos(a) * 25, 114 + Math.sin(a) * 25, pick(R_FRAME, 0.42 - Math.cos(a) * 0.2, 0, 0, 0.2));
    }
    // Steering handlebar stem & leather grips
    tube(put, 81, 63, 77, 54, 2.4, R_STEEL);
    tube(put, 77, 54, 89, 53, 2.6, R_LEATH);
    // Leather saddle seat + steel seatpost
    tube(put, 103, 73, 107, 63, 2.0, R_STEEL);
    for (let dy = -3.5; dy <= 3.5; dy++)
      for (let dx = -10; dx <= 10; dx++) {
        if ((dx / 10) ** 2 + (dy / 3.5) ** 2 <= 1) {
          put(107 + dx, 62 + dy, pick(R_LEATH, 0.72 - dy * 0.14 - dx * 0.03, 107 + dx, 62 + dy, 0.3));
        }
      }
  }, OUT, 2);

  function drawWheel(cx, cy, rOuter, rInner, rotAng) {
    // Rotating rubber tire + metallic rim + crisp thin spokes + gleaming brass/steel hub
    const x0 = Math.floor(cx - rOuter - 2), x1 = Math.ceil(cx + rOuter + 2);
    const y0 = Math.floor(cy - rOuter - 2), y1 = Math.ceil(cy + rOuter + 2);
    // Draw rotating spokes first
    for (let s = 0; s < 8; s++) {
      const a = rotAng + s * (Math.PI / 4);
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let k = 4; k <= rInner - 1; k++) {
        const px = Math.round(cx + ca * k), py = Math.round(cy + sa * k);
        buf[py * N + px] = (s & 1) ? R_STEEL[3] : R_STEEL[2];
      }
    }
    // Rubber tire ring & steel alloy rim
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rOuter + 1.2 || d < rInner - 1.2) continue;
        if (d > rOuter || d < rInner) {
          buf[y * N + x] = OUT;
        } else if (d < rInner + 2.2) {
          buf[y * N + x] = pick(R_STEEL, 0.55 - dy / rOuter * 0.30, x, y, 0.2);
        } else {
          const tread = Math.sin(Math.atan2(dy, dx) * 16 + rotAng * 16) * 0.05;
          buf[y * N + x] = pick(R_TIRE, 0.44 - dy / rOuter * 0.32 - dx / rOuter * 0.14 + tread, x, y, 0.3);
        }
      }
    }
    // Center hub
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++)
        if (dx * dx + dy * dy <= 16) {
          buf[(cy + dy) * N + (cx + dx)] = pick(R_STEEL, 0.78 - dy * 0.08 - dx * 0.06, cx + dx, cy + dy, 0.25);
        }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 4) * 1.0); // gentle lively road vibration bounce

    buf.fill(0);
    // Copy static ground shadow first
    for (let y = 132; y <= 141; y++) {
      const row = y * N;
      for (let x = 22; x <= 142; x++) {
        if (staticBike[row + x]) buf[row + x] = staticBike[row + x];
      }
    }
    // Wheels spin smoothly forward (leftward travel direction matching front box on left!)
    const wheelRot = -ph * 2;
    drawWheel(47, 115, 20, 14.5, wheelRot);
    drawWheel(122, 114, 21, 15.5, wheelRot);

    // Composite static body/crate/flowers with tiny bouncy road hop
    for (let y = 26; y <= 130; y++) {
      const ty = y + bob;
      if (ty < 4 || ty > N - 5) continue;
      const src = y * N, dst = ty * N;
      for (let x = 16; x <= 148; x++) {
        const c = staticBike[src + x];
        if (c) buf[dst + x] = c;
      }
    }

    // Rotating front crank pedal gear near center bottom bracket (x=86, y=108)
    const cx = 86, cy = 108 + bob;
    const px = Math.round(cx + Math.cos(wheelRot) * 9);
    const py = Math.round(cy + Math.sin(wheelRot) * 9);
    for (let k = 0; k <= 9; k++) {
      const ax = Math.round(cx + (px - cx) * k / 9);
      const ay = Math.round(cy + (py - cy) * k / 9);
      buf[ay * N + ax] = R_STEEL[3];
    }
    for (let ox = -3; ox <= 3; ox++) {
      buf[(py - 1) * N + px + ox] = OUT;
      buf[py * N + px + ox] = R_TIRE[3];
    }
    // Re-draw center chainring cap
    for (let dy = -5; dy <= 5; dy++)
      for (let dx = -5; dx <= 5; dx++)
        if (dx * dx + dy * dy <= 25) buf[(cy + dy) * N + cx + dx] = pick(R_STEEL, 0.56 - dy * 0.08, cx + dx, cy + dy, 0.2);

    // Subtle petal sparkle/flutter above the moving bouquet
    if (Math.sin(ph * 2) > 0.2) {
      const sx = Math.round(28 + Math.sin(ph * 2) * 8);
      const sy = Math.round(37 + Math.cos(ph * 2) * 3);
      buf[sy * N + sx] = R_FLW[0][4];
      buf[sy * N + sx + 1] = R_FLW[0][3];
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cargo_bike_front_box_hi;
},
function(){
const drop_leaf_bistro_table_hi = (() => {
  // 天板が畳める小さな折り畳み机 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const basePedestal = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_HONEY = R("#3d1f15", "#5e311d", "#824727", "#a86231", "#cc813e", "#e8a354", "#f7c474", "#ffdf9e", "#fff0c9");
  const R_EDGE = R("#2e1612", "#4a2419", "#693620", "#8c4d29", "#b06735");
  const R_BRASS = R("#4d2c12", "#87501a", "#c48426", "#f0bb43", "#ffe48a", "#fff6cc");
  const OUT = hex("#291412");

  let lastBx0 = 0, lastBy0 = 0, lastBx1 = N - 1, lastBy1 = N - 1;
  function strokePart(dst, drawFn, outCol, thick = 1) {
    if (lastBx1 >= lastBx0) {
      for (let y = lastBy0; y <= lastBy1; y++) {
        const r = y * N;
        tmp.fill(0, r + lastBx0, r + lastBx1 + 1);
        mask.fill(0, r + lastBx0, r + lastBx1 + 1);
      }
    }
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = (x + 0.5) | 0; y = (y + 0.5) | 0;
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) { lastBx0 = 0; lastBx1 = -1; return; }
    lastBx0 = x0; lastBy0 = y0; lastBx1 = x1; lastBy1 = y1;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N] ||
            (thick > 1 && (mask[i - 2] || mask[i + 2] || mask[i - 2 * N] || mask[i + 2 * N]))) {
          dst[i] = outCol;
        }
      }
    }
  }

  // Soft grounding shadow ellipse beneath tripod legs
  for (let y = 136; y <= 148; y++) {
    for (let x = 40; x <= 124; x++) {
      const d = Math.hypot((x - 82) / 40, (y - 142) / 5.5);
      if (d < 1 && bd(x, y) > d * 0.85) basePedestal[y * N + x] = R_EDGE[0];
    }
  }

  // Bake static turned walnut pedestal column + 3 splayed curved bistro legs
  strokePart(basePedestal, (put) => {
    // Center rear leg peeking straight down slightly darkened
    for (let y = 112; y <= 135; y++) {
      const hw = 4.2 - (y - 112) * 0.08;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const u = (x - 82) / hw;
        put(x, y, pick(R_EDGE, 0.45 - Math.abs(u) * 0.25, x, y, 0.35));
      }
    }
    // Left & right sculpted sweeping tripod legs
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 36; s++) {
        const k = s / 36;
        const cx = 82 + side * (6 + Math.pow(k, 0.88) * 29);
        const cy = 112 + k * 31;
        const hw = 5.4 - k * 1.4;
        for (let d = -Math.ceil(hw); d <= Math.ceil(hw); d++) {
          const u = d / hw;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          let l = (side < 0 ? 0.56 : 0.40) + 0.35 * z - u * 0.16 - k * 0.10;
          if (k > 0.88) l -= 0.14;
          put(cx + d, cy, pick(R_HONEY, l, Math.round(cx + d), Math.round(cy), 0.38));
        }
      }
    }
    // Turned pedestal central baluster column
    for (let y = 80; y <= 122; y++) {
      const k = (y - 80) / 42;
      const hw = 7.5 + Math.sin(k * Math.PI * 2.5) * 2.6 + (k > 0.7 ? (k - 0.7) * 14 : 0);
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const u = (x - 82) / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // Strong cool AO shadow near top under tabletop overhang!
        const underAO = y < 94 ? (94 - y) / 14 * 0.38 : 0;
        let l = 0.24 + 0.62 * z - u * 0.22 - underAO;
        put(x, y, pick(R_HONEY, l, x, y, 0.40));
      }
    }
  }, OUT, 2);

  // Precompute tabletop rim and woodgrain surface samples once so frames render quickly
  const RX = 58, RY = 36, CY = 58, CX = 82, SEAM = 17.5;
  const rimPts = [];
  for (let dy = -RY; dy <= RY; dy += 0.7) {
    const v = dy / RY;
    if (v < -0.10) continue;
    const maxDx = RX * Math.sqrt(Math.max(0, 1 - v * v));
    for (let localDx = -maxDx; localDx <= maxDx; localDx += 0.8) {
      if ((localDx / RX) ** 2 + ((dy + 4.5) / RY) ** 2 > 0.89) {
        const u = localDx / RX;
        const leafSide = Math.abs(localDx) > SEAM ? Math.sign(localDx) : 0;
        const over = leafSide ? Math.abs(localDx) - SEAM : 0;
        rimPts.push([localDx, dy, leafSide, over, 0.72 - Math.abs(u) * 0.25]);
      }
    }
  }
  const surfPts = [];
  for (let dy = -RY; dy <= RY; dy += 0.7) {
    const v = dy / RY;
    const maxDx = RX * Math.sqrt(Math.max(0, 1 - v * v));
    for (let localDx = -maxDx; localDx <= maxDx; localDx += 0.75) {
      const u = localDx / RX;
      const leafSide = Math.abs(localDx) > SEAM ? Math.sign(localDx) : 0;
      const over = leafSide ? Math.abs(localDx) - SEAM : 0;
      const warp = sn(localDx * 0.08, (CY + dy) * 0.05);
      const grain = Math.sin((localDx * 0.55 + warp * 4.5) * Math.PI) * 0.075;
      let baseL = 0.70 - v * 0.18 - u * 0.12 + grain + (leafSide === 0 ? 0.04 : 0);
      if (Math.abs(Math.abs(localDx) - SEAM) < 1.0) baseL = 0.16;
      else if (Math.abs(Math.abs(localDx) - (SEAM + 1.5)) < 0.8) baseL += 0.10;
      if (u * u + v * v > 0.90) baseL += (v < 0 ? 0.10 : -0.14);
      surfPts.push([localDx, dy, leafSide, over, baseL, localDx * 0.7 + dy * 0.7]);
    }
  }
  const rLen = R_HONEY.length, eLen = R_EDGE.length;
  function drawTableTop(dropAngle, sheenPos) {
    const cosD = Math.cos(dropAngle), sinD = Math.sin(dropAngle);
    strokePart(buf, (put) => {
      for (let i = 0; i < rimPts.length; i++) {
        const p = rimPts[i];
        const sx = p[2] ? CX + p[2] * (SEAM + p[3] * cosD) : CX + p[0];
        const sy = p[2] ? CY + p[1] + p[3] * sinD * 0.42 : CY + p[1];
        const ix = (sx + 0.5) | 0, baseIy = (sy + 0.5) | 0;
        const b = (bd(ix, baseIy) - 0.5) * 0.35;
        for (let th = 1; th <= 5; th++) {
          const v = p[4] - th * 0.12;
          put(ix, baseIy + th, R_EDGE[clamp((v * eLen + b) | 0, 0, eLen - 1)]);
        }
      }
      for (let i = 0; i < surfPts.length; i++) {
        const p = surfPts[i];
        const ls = p[2];
        const sx = ls ? CX + ls * (SEAM + p[3] * cosD) : CX + p[0];
        const sy = ls ? CY + p[1] + p[3] * sinD * 0.42 : CY + p[1];
        let l = p[4];
        if (ls !== 0) l -= dropAngle * (ls > 0 ? 0.38 : 0.18);
        const dSheen = Math.abs(p[5] - sheenPos);
        if (dSheen < 12) { const q = 1 - dSheen / 12; l += q * Math.sqrt(q) * 0.22; }
        const ix = (sx + 0.5) | 0, iy = (sy + 0.5) | 0;
        put(ix, iy, R_HONEY[clamp(Math.floor(l * rLen + (bd(ix, iy) - 0.5) * 0.42), 0, rLen - 1)]);
      }
      // Twin gleaming brass butterfly hinges along left & right fold seams!
      for (const side of [-1, 1]) {
        const hx = CX + side * SEAM;
        for (const hy of [40, 74]) {
          for (let dy = -5; dy <= 5; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
              const bDist = Math.abs(dx) / 3;
              const l = Math.abs(dx) < 0.8 ? 0.85 : 0.56 - dy * 0.04 - bDist * 0.25;
              put(hx + dx, hy + dy, pick(R_BRASS, l, Math.round(hx + dx), Math.round(hy + dy), 0.22));
            }
          }
          put(hx - 2, hy - 2, OUT); put(hx + 2, hy - 2, OUT);
          put(hx - 2, hy + 2, OUT); put(hx + 2, hy + 2, OUT);
        }
      }
    }, OUT, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.set(basePedestal);

    // Side drop leaves fold slightly down & flap back open gracefully (frame 0 open/flat!)
    const fold = Math.pow(0.5 - 0.5 * Math.cos(ph), 1.3) * 0.44;
    const sheenPos = -65 + (t / 48) * 140;
    drawTableTop(fold, sheenPos);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drop_leaf_bistro_table_hi;
},
function(){
const wooden_cribbage_board_hi = (() => {
  // 木製クリベッジの点挿し盤 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const baseBoard = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_WAL = R("#2d1614", "#47241d", "#633527", "#824933", "#a36142", "#c47d56", "#de9e73", "#f0bf96");
  const R_SIDE = R("#261213", "#3a1b19", "#522820", "#6d3728", "#8a4a33");
  const R_BRASS = R("#613b12", "#a66d1f", "#e3a730", "#ffda66", "#fff4b8");
  const R_RED = R("#4f111f", "#8a1c2e", "#cc2d3d", "#f05456", "#ff9185", "#ffd1c7");
  const R_BLUE = R("#12264d", "#1d4282", "#2d68bd", "#4f94e8", "#8ec4ff", "#d4ecff");
  const HOLE_DARK = hex("#180a0d");
  const HOLE_RIM = hex("#b87c54");
  const OUT = hex("#1f0f12");

  // Angled rounded stadium capsule board (matches 16bit_b2.png orientation!)
  // Local axis u along length [-44..+44], v across width [-28..+28], tilted gently ~22 deg
  const CX = 82, CY = 78, ANG = 0.42;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);

  function toBoardUV(sx, sy) {
    const dx = sx - CX, dy = (sy - CY) * 1.48;
    const u = dx * CA + dy * SA;
    const v = -dx * SA + dy * CA;
    return [u, v];
  }
  function toScreen(u, v) {
    const dx = u * CA - v * SA;
    const dy = (u * SA + v * CA) / 1.48;
    return [CX + dx, CY + dy];
  }
  function boardDist(u, v) {
    const du = Math.max(Math.abs(u) - 31, 0);
    return Math.hypot(du, v) - 29;
  }

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  // Bake thick figured walnut wooden cribbage board with vertical beveled side wall
  const THICK = 18;
  strokePart(baseBoard, (put) => {
    // 1) Side wall extruded downward (deep mahogany/walnut grain)
    for (let th = THICK; th >= 1; th--) {
      for (let y = 26; y <= 146; y++) {
        for (let x = 14; x <= 150; x++) {
          const [u, v] = toBoardUV(x, y - th);
          if (boardDist(u, v) > 0) continue;
          const isFront = y - th > 72 || Math.abs(u) > 20;
          const wg = (sn(x * 0.14, (y - th) * 0.08) - 0.5) * 0.14;
          const l = clamp(0.68 - (th / THICK) * 0.48 - (u / 110) + wg, 0, 1);
          put(x, y, pick(isFront ? R_SIDE : R_SIDE, l, x, y, 0.4));
        }
      }
    }
    // 2) Top polished walnut face with warm chamfered bevel + brass center inlay streak
    for (let y = 24; y <= 128; y++) {
      for (let x = 14; x <= 150; x++) {
        const [u, v] = toBoardUV(x, y);
        const d = boardDist(u, v);
        if (d > 0) continue;
        const warp = sn(u * 0.05 + 1.2, v * 0.12 - 0.5);
        const grain = Math.sin((v * 0.42 + warp * 3.8) * Math.PI) * 0.085;
        let l = 0.64 - (u / 120) - (v / 95) + grain;
        // Polished glossy bevel around rim edge
        if (d > -3.5) l += (v < 0 ? 0.18 : -0.18);
        // Decorative recessed brass skunk-line stripe curving down center
        if (Math.abs(v) < 2.2 && u > -36 && u < 16) {
          put(x, y, pick(R_BRASS, 0.65 - (u / 90), x, y, 0.25));
          continue;
        }
        put(x, y, pick(R_WAL, l, x, y, 0.44));
      }
    }
  }, OUT, 2);

  // Drill crisp rows of curved peg holes along outer & inner tracks
  const redTrack = [];
  const blueTrack = [];
  for (let i = 0; i < 16; i++) {
    const k = i / 15;
    const u = -34 + k * 68;
    const curve = Math.sin(k * Math.PI) * 2.5;
    redTrack.push(toScreen(u, -14.5 + curve));
    blueTrack.push(toScreen(u, 14.5 - curve));
    // Secondary inner parallel lane dots
    const [r2x, r2y] = toScreen(u, -8.5 + curve * 0.8);
    const [b2x, b2y] = toScreen(u, 8.5 - curve * 0.8);
    for (const [hx, hy] of [redTrack[i], blueTrack[i], [r2x, r2y], [b2x, b2y]]) {
      const ix = Math.round(hx), iy = Math.round(hy);
      baseBoard[iy * N + ix] = HOLE_DARK;
      baseBoard[iy * N + ix + 1] = HOLE_DARK;
      baseBoard[(iy + 1) * N + ix] = HOLE_DARK;
      baseBoard[(iy + 1) * N + ix + 1] = HOLE_RIM;
    }
  }
  // Finish hole at left apex
  const [fx, fy] = toScreen(-43, 0);
  baseBoard[Math.round(fy) * N + Math.round(fx)] = R_BRASS[3];
  baseBoard[Math.round(fy) * N + Math.round(fx) + 1] = R_BRASS[4];

  function drawPeg(cx, cy, ramp, heightOff) {
    const px = Math.round(cx), py = Math.round(cy - heightOff);
    // Subtle cast shadow on wooden board when lifted or seated
    const shY = Math.round(cy + 2);
    const shX = Math.round(cx + 2 + heightOff * 0.25);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const i = (shY + dy) * N + shX + dx;
        if (baseBoard[i] && baseBoard[i] !== OUT) buf[i] = R_SIDE[0];
      }
    strokePart(buf, (put) => {
      // Narrow brass/metal pin tip dipping into hole
      for (let k = 0; k <= 6; k++) {
        put(px - 1, py - k, R_BRASS[2]);
        put(px, py - k, R_BRASS[4]);
        put(px + 1, py - k, R_BRASS[1]);
      }
      // Sculpted enameled turned peg shaft & bulbous finial knob head
      for (let dy = -19; dy <= -6; dy++) {
        const k = (dy + 19) / 13;
        const hw = dy < -13 ? 4.4 * Math.sin((dy + 20) / 8 * Math.PI * 0.85) : 3.0;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / Math.max(1, hw);
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          put(px + dx, py + dy, pick(ramp, 0.24 + 0.68 * z - u * 0.22 + (dy < -16 ? 0.14 : 0), px + dx, py + dy, 0.28));
        }
      }
    }, OUT, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48;
    buf.set(baseBoard);

    // Subtle specular sheen band across varnished walnut finish
    const gleam = -20 + ph * 160;
    for (let y = 30; y <= 116; y++) {
      for (let x = 22; x <= 142; x++) {
        const i = y * N + x;
        if (buf[i] === R_WAL[5] || buf[i] === R_WAL[4]) {
          if (Math.abs((x + y * 0.7) - gleam - 40) < 6 && ((x + y) & 1) === 0) {
            buf[i] = R_WAL[7];
          }
        }
      }
    }

    // Seated static pegs spaced wider apart so each peg silhouette pops cleanly!
    drawPeg(blueTrack[7][0], blueTrack[7][1], R_BLUE, 0);
    drawPeg(blueTrack[12][0], blueTrack[12][1], R_BLUE, 0);
    drawPeg(redTrack[4][0], redTrack[4][1], R_RED, 0);

    // Hero front red peg hops gracefully out of hole 9, arcs upward, and seats cleanly into hole 13!
    const hopA = redTrack[9], hopB = redTrack[13];
    let pX = hopA[0], pY = hopA[1], lift = 0;
    if (ph >= 0.18 && ph <= 0.72) {
      const k = (ph - 0.18) / 0.54;
      const ease = k * k * (3 - 2 * k);
      pX = hopA[0] + (hopB[0] - hopA[0]) * ease;
      pY = hopA[1] + (hopB[1] - hopA[1]) * ease;
      lift = Math.sin(k * Math.PI) * 18;
    } else if (ph > 0.72 && ph < 0.85) {
      // Hold seated in destination hole with tiny satisfied pop glint
      pX = hopB[0]; pY = hopB[1];
      lift = 0;
    } else if (ph >= 0.85) {
      // Seamless loop-back glide
      const k = (ph - 0.85) / 0.15;
      pX = hopB[0] + (hopA[0] - hopB[0]) * k;
      pY = hopB[1] + (hopA[1] - hopB[1]) * k;
      lift = Math.sin(k * Math.PI) * 12;
    }
    drawPeg(pX, pY, R_RED, lift);

    // Tiny golden sparkle as the red peg clicks cleanly into the destination hole
    if (ph >= 0.71 && ph <= 0.82) {
      const sx = Math.round(hopB[0]), sy = Math.round(hopB[1] - 2);
      buf[sy * N + sx - 4] = R_BRASS[4]; buf[sy * N + sx + 4] = R_BRASS[4];
      buf[(sy - 4) * N + sx] = R_BRASS[4];
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_cribbage_board_hi;
},
function(){
const lavender_iced_lemonade_hi = (() => {
  // 紫に輝くラベンダーレモネード 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const backStatic = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_LAV = R("#381f5c", "#543285", "#764cb0", "#996ed4", "#ba94ed", "#d6bbf7", "#efe0ff");
  const R_LEM = R("#8c4a12", "#c97d1c", "#ebb234", "#ffdb61", "#fff2a8");
  const R_RIND = R("#944e10", "#d4851c", "#f5be2c", "#ffe36e");
  const R_GLASS = R("#4d5f8c", "#7d92bd", "#b3c5e6", "#dce8fc", "#f7faff");
  const R_ICE = R("#6777ad", "#91a2d4", "#bdc9f0", "#e3e9ff", "#fcfdff");
  const R_HERB = R("#2d194d", "#512b87", "#7d45bd", "#a96fe3", "#d4a6f7");
  const R_STEM = R("#1a3e2c", "#2d6b42", "#4e9c58", "#86cc78");
  const R_STRAW_R = R("#8f2447", "#cc436e", "#f57fa1", "#ffd1de");
  const R_STRAW_W = R("#adb8d4", "#dce3f5", "#fcfdff");
  const OUT = hex("#1f1636");

  // Rounded bulbous tumbler profile half-width at y in [48..140]
  function glassHW(y) {
    if (y < 48 || y > 140) return -1;
    const k = (y - 48) / 92;
    return 29 + Math.sin(Math.pow(k, 0.78) * Math.PI * 0.96) * 16.5;
  }

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  // 1) Bake pink-white striped bendy paper straw peeking above left side of rim (reaching y=18!)
  strokePart(backStatic, (put) => {
    for (let s = 0; s <= 56; s++) {
      let cx, cy;
      if (s < 34) {
        cx = 76 - s * 0.62;
        cy = 56 - s * 0.92;
      } else {
        const k = s - 34;
        cx = 55 - k * 1.05;
        cy = 24.7 + k * 0.12;
      }
      for (let d = -3.6; d <= 3.6; d++) {
        const px = cx + d * 0.85, py = cy - d * 0.45;
        const stripe = Math.floor((s + d * 0.7) / 4.5) & 1;
        const z = Math.sqrt(Math.max(0, 1 - (d / 3.8) ** 2));
        put(px, py, pick(stripe ? R_STRAW_R : R_STRAW_W, 0.25 + 0.72 * z - d * 0.08, Math.round(px), Math.round(py), 0.25));
      }
    }
  }, OUT, 1);

  // 2) Bake fresh purple lavender sprig tucked into upper right of glass
  strokePart(backStatic, (put) => {
    for (let s = 0; s <= 40; s++) {
      const k = s / 40;
      const sx = 92 + k * 14 + Math.sin(k * 3) * 1.5;
      const sy = 56 - k * 34;
      put(sx, sy, pick(R_STEM, 0.62, Math.round(sx), Math.round(sy), 0.2));
      put(sx + 1, sy, pick(R_STEM, 0.45, Math.round(sx + 1), Math.round(sy), 0.2));
      // Clustered lavender flower buds along upper stalk
      if (k > 0.36 && s % 4 === 0) {
        for (const side of [-1, 1]) {
          const bx = sx + side * (2.6 + (1 - k) * 2.5);
          const by = sy - 1;
          for (let dy = -3; dy <= 3; dy++)
            for (let dx = -2.5; dx <= 2.5; dx++)
              if (Math.hypot(dx / 2.5, dy / 3) <= 1) {
                put(bx + dx, by + dy, pick(R_HERB, 0.72 - dy * 0.14 - dx * 0.10, Math.round(bx + dx), Math.round(by + dy), 0.25));
              }
        }
      }
    }
  }, OUT, 1);

  // 3) Vibrant lemon wheel perched right on the upper-right glass rim
  strokePart(backStatic, (put) => {
    const lx = 114, ly = 54, rad = 16;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        if (d > rad - 2.6) {
          put(lx + dx, ly + dy, pick(R_RIND, 0.76 - (dx + dy) / 36, lx + dx, ly + dy, 0.3));
        } else if (d > rad - 4.2) {
          put(lx + dx, ly + dy, R_STRAW_W[2]);
        } else if (d < 2.2) {
          put(lx + dx, ly + dy, R_STRAW_W[2]);
        } else {
          const a = Math.atan2(dy, dx);
          const wedge = Math.abs(Math.sin(a * 4)) < 0.12;
          put(lx + dx, ly + dy, wedge ? R_STRAW_W[1] : pick(R_LEM, 0.72 - d / rad * 0.22 - (dy / rad) * 0.12, lx + dx, ly + dy, 0.3));
        }
      }
    }
  }, OUT, 1);

  // Grounding glass reflection shadow ellipse
  for (let y = 138; y <= 147; y++) {
    for (let x = 50; x <= 114; x++) {
      const d = Math.hypot((x - 82) / 30, (y - 142) / 4.5);
      if (d < 1 && bd(x, y) > d * 0.85) backStatic[y * N + x] = R_LAV[1];
    }
  }

  function drawIceCube(cx, cy, ang, sz) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let v = -sz; v <= sz; v++) {
      for (let u = -sz; u <= sz; u++) {
        const r = Math.max(Math.abs(u), Math.abs(v));
        if (r > sz) continue;
        const px = Math.round(cx + u * ca - v * sa);
        const py = Math.round(cy + u * sa + v * ca);
        if (py < 60 || py > 132 || Math.abs(px - 82) > glassHW(py) - 4) continue;
        let l = 0.56 - (v / sz) * 0.22 - (u / sz) * 0.14;
        // Crystalline crisp white chamfer rim edges
        if (r >= sz - 1.5) l = (u < 0 || v < 0) ? 0.96 : 0.28;
        if (u > -sz * 0.6 && u < -sz * 0.2 && v > -sz * 0.5 && v < sz * 0.4) l += 0.24;
        buf[py * N + px] = pick(R_ICE, l, px, py, 0.28);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.set(backStatic);

    // Draw clear curved glass tumbler body filled with luminous lavender-to-lemon gradient!
    strokePart(buf, (put) => {
      for (let y = 48; y <= 140; y++) {
        const hw = glassHW(y);
        if (hw < 0) continue;
        const wave = Math.sin(ph + ((y - 60) * 0.1)) * 1.2;
        for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
          const u = (x - 82) / hw;
          // Rim opening oval at top of glass
          if (y < 59) {
            const topE = ((x - 82) / 31) ** 2 + ((y - 53) / 6.5) ** 2;
            if (y < 53 && Math.abs(u) < 0.92 && topE > 0.2) {
              put(x, y, pick(R_GLASS, 0.68 - Math.abs(u) * 0.28, x, y, 0.25));
              continue;
            }
          }
          // Thick clear refractive glass side walls & heavy crystal base
          if (Math.abs(u) > 0.90 || y >= 133) {
            const l = 0.72 - Math.abs(u) * 0.25 + (y >= 134 ? 0.18 - (y - 134) * 0.04 : 0);
            put(x, y, pick(R_GLASS, l, x, y, 0.28));
            continue;
          }
          // Subtle submerged liquid surface line wobbling gently
          const surfY = 62 + Math.sin(u * 3.1 + ph) * 1.6;
          if (y < surfY) {
            put(x, y, pick(R_GLASS, 0.52 + (1 - Math.abs(u)) * 0.25, x, y, 0.3));
            continue;
          }
          // Luminous lavender liquid blending gracefully into golden honey-lemon pool at base!
          const liqK = clamp((y - surfY) / (133 - surfY), 0, 1);
          const dCenter = Math.abs(u);
          const split = 0.72 - Math.sin(u * 2.5 + ph * 0.5) * 0.04;
          const blend = clamp((liqK - (split - 0.14)) / 0.24, 0, 1);
          if (blend > bd(x, y)) {
            const lk = clamp((liqK - 0.62) / 0.38, 0, 1);
            const l = 0.80 - dCenter * 0.28 - lk * 0.18;
            put(x, y, pick(R_LEM, l, x, y, 0.45));
          } else {
            const l = 0.84 - liqK * 0.26 - dCenter * 0.30;
            put(x, y, pick(R_LAV, l, x, y, 0.45));
          }
        }
      }
    }, OUT, 2);

    // Subtle straw silhouette seen refracted inside glass liquid
    for (let y = 58; y <= 122; y++) {
      const sx = Math.round(76 + (y - 58) * 0.22);
      for (let d = -2; d <= 2; d++) {
        if ((Math.floor(y / 5) & 1) === 0) buf[y * N + sx + d] = R_LAV[4];
      }
    }

    // Bobbing crystalline ice cubes suspended in the lavender lemonade
    drawIceCube(67, 83 + Math.sin(ph) * 2.2, 0.28 + Math.sin(ph) * 0.08, 10.5);
    drawIceCube(95, 96 + Math.sin(ph + 1.8) * 2.5, -0.32 + Math.cos(ph) * 0.08, 11);
    drawIceCube(78, 111 + Math.sin(ph + 3.6) * 2.0, 0.14 - Math.sin(ph) * 0.06, 9.5);

    // Sparkling rising fizzy bubbles
    for (let i = 0; i < 11; i++) {
      const bp = ((t / 48) + i / 11) % 1;
      const bx = Math.round(58 + ((i * 19) % 48) + Math.sin(bp * Math.PI * 2 + i) * 3.5);
      const by = Math.round(128 - bp * 64);
      if (by > 62 && Math.abs(bx - 82) < glassHW(by) - 6) {
        buf[by * N + bx] = R_ICE[4];
        if (i % 3 === 0) {
          buf[by * N + bx + 1] = R_ICE[3];
          buf[(by + 1) * N + bx] = R_ICE[2];
        }
      }
    }

    // Crisp vertical curved glass specular highlights on left side of tumbler
    for (let y = 60; y <= 128; y++) {
      const hw = glassHW(y);
      const gx = Math.round(82 - hw * 0.68);
      if (y > 68 && y < 118) {
        buf[y * N + gx] = R_GLASS[4];
        buf[y * N + gx + 1] = R_GLASS[3];
      }
      if (y > 76 && y < 104) buf[y * N + gx + 4] = R_GLASS[3];
    }

    // Glass elliptical front lip highlight
    for (let x = 54; x <= 110; x++) {
      const u = (x - 82) / 28;
      const ly = Math.round(53 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.5);
      buf[ly * N + x] = R_GLASS[4];
      buf[(ly + 1) * N + x] = R_GLASS[2];
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lavender_iced_lemonade_hi;
},
function(){
const coastal_salt_terraces_hi = (() => {
  // 海辺に広がる白い塩田の朝景 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const baseScene = new Uint32Array(N * N);
  const clipMask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_SKY = R("#5c79ab", "#7d99c7", "#a6b7db", "#d4cce0", "#f5d4be", "#ffe6ba", "#fff7d9");
  const R_SEA = R("#142f59", "#1e467d", "#2c63a3", "#4082c4", "#66a7de", "#9cd0f2");
  const R_SUN = R("#f2a63d", "#ffc959", "#ffe68a", "#fffad4");
  const R_PAN = R("#899ab8", "#b3c0d9", "#d6dfed", "#edf2fa", "#ffffff");
  const R_BERM = R("#543f35", "#7a5c47", "#a17d60", "#c7a382", "#e3c8ab");
  const R_WOOD = R("#2d1b18", "#4d2f23", "#704632", "#966144", "#bd815c");
  const R_SAIL = R("#8d8b9e", "#c2c1d1", "#e6e6f0", "#ffffff");
  const R_HILL = R("#1e3645", "#2d4e5e", "#426a75");
  const OUT = hex("#182036");

  function rrDist(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r, hh = (y1 - y0) * 0.5 - r;
    const dx = Math.abs(x - cx) - hw, dy = Math.abs(y - cy) - hh;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Rounded panoramic landscape frame (x=18..146, y=18..146 -> 128px = 78%!)
  const X0 = 18, Y0 = 18, X1 = 146, Y1 = 146, RAD = 20;
  const HORIZ = 68;

  for (let y = Y0 - 3; y <= Y1 + 3; y++) {
    for (let x = X0 - 3; x <= X1 + 3; x++) {
      const d = rrDist(x, y, X0, Y0, X1, Y1, RAD);
      const i = y * N + x;
      if (d > 2.2) continue;
      if (d > -2.5) {
        baseScene[i] = d > 0.2 ? OUT : pick(R_PAN, 0.72 - (y - 18) / 200, x, y, 0.25);
        continue;
      }
      clipMask[i] = 1;

      if (y < HORIZ) {
        // Pastel dawn sky radiating warmly from golden rising sun on upper-left
        const ky = (y - Y0) / (HORIZ - Y0);
        const dSun = Math.hypot((x - 54) / 36, (y - 62) / 28);
        let l = ky * 0.76 + Math.max(0, 1 - dSun) * 0.44;
        // Soft sculpted coastal morning cloud wisps (organic layered ellipses, zero hard box edge!)
        const c1 = Math.max(
          1 - Math.hypot((x - 102) / 22, (y - 34) / 7),
          1 - Math.hypot((x - 118) / 18, (y - 37) / 6),
          1 - Math.hypot((x - 86) / 15, (y - 38) / 5)
        );
        const c2 = Math.max(
          1 - Math.hypot((x - 42) / 18, (y - 31) / 5),
          1 - Math.hypot((x - 58) / 14, (y - 33) / 4)
        );
        const cl = Math.max(c1, c2);
        if (cl > 0.05) {
          const soft = clamp(cl * 1.4, 0, 1);
          if (soft > bd(x, y) * 0.65) {
            l = Math.max(l, y > 35 ? 0.88 : 0.72 + soft * 0.16);
          }
        }
        baseScene[i] = pick(R_SKY, l, x, y, 0.48);
        // Rising golden morning sun disc
        if (Math.hypot(x - 54, y - 64) < 14) {
          baseScene[i] = pick(R_SUN, 0.4 + (1 - Math.hypot(x - 54, y - 64) / 14) * 0.65, x, y, 0.25);
        }
      } else if (y < 92) {
        // Sparkling deep morning blue sea + distant misty cape on right
        if (x > 102 && y < 68 + Math.min(8, (x - 102) * 0.22)) {
          baseScene[i] = pick(R_HILL, 0.35 + (y - 64) * 0.05, x, y, 0.3);
          continue;
        }
        const ky = (y - HORIZ) / (92 - HORIZ);
        const wave = Math.sin(x * 0.16 + y * 0.6) * 0.08;
        let l = 0.25 + (1 - ky) * 0.45 + wave;
        baseScene[i] = pick(R_SEA, l, x, y, 0.44);
      } else {
        // Geometric perspective white salt terrace pans separated by sunlit earthen berms!
        const py = (y - 92) / 54; // 0 far .. 1 near
        const persp = 0.36 + py * 0.82;
        const gx = ((x - 82) / persp + 120) / 30;
        const gy = Math.pow(py, 0.68) * 3.2;
        const fx = gx - Math.floor(gx);
        const fy = gy - Math.floor(gy);
        const isBerm = fx < 0.095 || fy < 0.13;
        if (isBerm) {
          const litEdge = fy < 0.055 || fx < 0.04;
          baseScene[i] = pick(R_BERM, litEdge ? 0.82 : 0.42 - py * 0.12, x, y, 0.35);
        } else {
          // Pure bright salt crystal terrace shallow water reflecting blue sky & warm sun!
          const panTint = (hash2(Math.floor(gx), Math.floor(gy)) - 0.5) * 0.14;
          const glint = 0.68 + (1 - Math.abs(x - 58) / 110) * 0.22 + panTint;
          baseScene[i] = pick(R_PAN, glint, x, y, 0.40);
        }
      }
    }
  }

  // Bake static small weathered wooden windmill tower perched on right embankment (x=114..130, y=64..102)
  function putClip(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    if (clipMask[y * N + x]) buf[y * N + x] = c;
  }
  for (let y = 66; y <= 102; y++) {
    const k = (y - 66) / 36;
    const hw = 4.2 + k * 4.5;
    for (let x = Math.round(121 - hw); x <= Math.round(121 + hw); x++) {
      const u = (x - 121) / hw;
      const i = y * N + x;
      if (clipMask[i]) {
        baseScene[i] = pick(R_WOOD, 0.64 - u * 0.26 - k * 0.08 + ((y % 6 === 0) ? -0.14 : 0), x, y, 0.35);
      }
    }
  }
  // Conical dark timber windmill cap
  for (let y = 59; y <= 67; y++) {
    const hw = (y - 58) * 0.72;
    for (let x = Math.round(121 - hw); x <= Math.round(121 + hw); x++) {
      if (clipMask[y * N + x]) baseScene[y * N + x] = pick(R_BERM, 0.22 + (121 - x) * 0.03, x, y, 0.2);
    }
  }
  // Windmill tower outline touch
  for (let y = 58; y <= 102; y++) {
    for (let x = 112; x <= 132; x++) {
      const i = y * N + x;
      if (baseScene[i] === R_WOOD[0] || baseScene[i] === R_BERM[0]) {
        if (!baseScene[i - 1]) baseScene[i - 1] = OUT;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.set(baseScene);

    // 1) Animated horizontal golden sun-reflection wave bars on the morning sea
    for (let y = HORIZ + 1; y < 91; y++) {
      if ((y & 1) === 1 && y > HORIZ + 5) continue;
      const ky = (y - HORIZ) / 23;
      const spread = 8 + ky * 24;
      const sway = Math.sin(ph * 2 + y * 0.62) * 5;
      for (let x = Math.round(54 - spread + sway); x <= Math.round(54 + spread + sway); x++) {
        if (x < X0 || x > X1 || !clipMask[y * N + x]) continue;
        const dx = Math.abs(x - (54 + sway)) / spread;
        const shimmer = Math.sin(x * 0.28 + y * 1.3 + ph * 2) * 0.5 + 0.5;
        if (shimmer > 0.58 + dx * 0.36) {
          buf[y * N + x] = ky < 0.35 ? R_SUN[3] : R_SUN[2];
        }
      }
    }

    // 2) Morning sparkle glints dancing across white salt terrace pans
    for (let i = 0; i < 14; i++) {
      const gx = 28 + ((i * 23) % 92);
      const gy = 98 + ((i * 17) % 40);
      const blink = Math.sin(ph * 2 + i * 1.3);
      if (blink > 0.55 && clipMask[gy * N + gx]) {
        buf[gy * N + gx] = R_SUN[3];
        if (blink > 0.8) {
          putClip(gx - 1, gy, R_SUN[2]); putClip(gx + 1, gy, R_SUN[2]);
          putClip(gx, gy - 1, R_SUN[2]); putClip(gx, gy + 1, R_SUN[2]);
        }
      }
    }

    // 3) Rotating wooden-lattice canvas sails on the coastal windmill (hub x=121, y=68)
    const hubX = 121, hubY = 68;
    const baseAng = ph * 1; // 1 calm complete quarter/full rotation per loop
    for (let b = 0; b < 4; b++) {
      const a = baseAng + b * (Math.PI / 2);
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = -sa, ny = ca;
      for (let s = 3; s <= 24; s++) {
        const px = hubX + ca * s, py = hubY + sa * s;
        putClip(px, py, OUT);
        putClip(px + nx, py + ny, R_WOOD[3]);
        // Lattice canvas sail cloth extending to one side of each spar
        if (s >= 7) {
          for (let w = 2; w <= 6; w++) {
            const sx = px + nx * w, sy = py + ny * w;
            const rib = (s % 5 === 0) || w === 6;
            putClip(sx, sy, rib ? R_WOOD[2] : (s + w < 22 ? R_SAIL[3] : R_SAIL[2]));
          }
        }
      }
    }
    // Windmill hub cap
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++)
        if (dx * dx + dy * dy <= 5) putClip(hubX + dx, hubY + dy, R_WOOD[4]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coastal_salt_terraces_hi;
},
function(){
const hand_grip_dynamometer_hi = (() => {
  // 握力を測る医療用握力計 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const baseBody = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_STEEL = R("#2c3245", "#434c66", "#5e6a87", "#7d8ba8", "#a0afc9", "#c4d0e3", "#e2e9f5", "#f7faff");
  const R_TEAL = R("#163d4a", "#225c6b", "#31808f", "#48a6b3", "#70cbd4", "#aae8ed");
  const R_GRIP = R("#171929", "#282c40", "#3d435c", "#565e7a", "#76809e");
  const R_DIAL = R("#aeb8cc", "#cfd7e8", "#e8edf7", "#f8faff", "#ffffff");
  const R_NEEDLE = R("#5e1323", "#ab2439", "#e03d4d", "#ff6b6e");
  const R_WARN = R("#c93d4a", "#ed823b", "#f0c83c", "#32ad6c");
  const OUT = hex("#181a2b");

  function roundRect(x, y, x0, y0, x1, y1, r) {
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  // Bake static frame: twin side guide posts + upper stationary grip bridge + medical dial housing
  strokePart(baseBody, (put) => {
    // Inner guide rods connecting upper handle to bottom rail
    for (const gx of [46, 118]) {
      for (let y = 96; y <= 140; y++) {
        for (let x = gx - 4; x <= gx + 4; x++) {
          const u = (x - gx) / 4;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          put(x, y, pick(R_STEEL, 0.25 + 0.65 * z - u * 0.20, x, y, 0.3));
        }
      }
    }
    // Lower fixed steel base bar (resting palm rail)
    for (let y = 132; y <= 145; y++) {
      for (let x = 35; x <= 129; x++) {
        if (!roundRect(x, y, 35, 132, 129, 145, 5)) continue;
        const brush = (hash2(x, Math.floor(y / 2)) - 0.5) * 0.05;
        let l = 0.66 - (y - 132) / 14 * 0.44 + brush;
        if (y === 133) l += 0.20;
        put(x, y, pick(R_STEEL, l, x, y, 0.38));
      }
    }
    // Upper stationary grip bridge with clinical teal grip pads
    for (let y = 84; y <= 98; y++) {
      for (let x = 36; x <= 128; x++) {
        if (!roundRect(x, y, 36, 84, 128, 98, 5)) continue;
        const isPad = x >= 49 && x <= 115 && y >= 87 && y <= 95;
        if (isPad) {
          put(x, y, pick(R_TEAL, 0.72 - (y - 87) * 0.05 - ((x % 4 === 0) ? 0.1 : 0), x, y, 0.32));
        } else {
          put(x, y, pick(R_STEEL, 0.70 - (y - 84) * 0.036, x, y, 0.36));
        }
      }
    }
    // Sturdy neck column joining bridge to round dial head
    for (let y = 72; y <= 85; y++) {
      for (let x = 70; x <= 94; x++) {
        const u = (x - 82) / 12;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        put(x, y, pick(R_STEEL, 0.22 + 0.65 * z - u * 0.18, x, y, 0.32));
      }
    }
    // Side rubber corner bumpers on base frame
    for (const bx of [37, 123]) {
      for (let y = 128; y <= 143; y++)
        for (let x = bx - 3; x <= bx + 3; x++)
          put(x, y, pick(R_GRIP, 0.52 - (x - bx) * 0.08 - (y - 128) * 0.02, x, y, 0.3));
    }
  }, OUT, 2);

  // Round medical enameled analog gauge head (cx=82, cy=48, r=31 -> top y=17!)
  const DCX = 82, DCY = 48, DR = 31;
  strokePart(baseBody, (put) => {
    for (let y = DCY - DR; y <= DCY + DR; y++) {
      for (let x = DCX - DR; x <= DCX + DR; x++) {
        const dx = x - DCX, dy = y - DCY;
        const d = Math.hypot(dx, dy);
        if (d > DR) continue;
        if (d > DR - 5.2) {
          // Brushed surgical steel bezel ring catching diagonal sheen
          const ang = Math.atan2(dy, dx);
          const l = 0.52 + 0.36 * Math.cos(ang + 2.3);
          put(x, y, pick(R_STEEL, l, x, y, 0.36));
        } else {
          // Gleaming porcelain-white dial face with subtle inner edge shadow
          const rimAO = d > DR - 8.5 ? (d - (DR - 8.5)) / 3.3 * 0.24 : 0;
          put(x, y, pick(R_DIAL, 0.92 - rimAO - (dy / DR) * 0.08, x, y, 0.25));
        }
      }
    }
  }, OUT, 2);

  // Color-coded gauge arc & crisp tick marks (ZERO text!)
  for (let a = -Math.PI * 1.25; a <= Math.PI * 0.25; a += 0.02) {
    const k = (a + Math.PI * 1.25) / (Math.PI * 1.5);
    const col = k > 0.78 ? R_WARN[0] : k > 0.56 ? R_WARN[1] : k > 0.32 ? R_WARN[2] : R_WARN[3];
    for (let r = 19; r <= 22; r++) {
      const px = Math.round(DCX + Math.cos(a) * r);
      const py = Math.round(DCY + Math.sin(a) * r);
      baseBody[py * N + px] = col;
    }
  }
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI * 1.25 + (i / 10) * Math.PI * 1.5;
    const len = (i % 2 === 0) ? 14 : 16.5;
    for (let r = len; r <= 20; r++) {
      const px = Math.round(DCX + Math.cos(a) * r);
      const py = Math.round(DCY + Math.sin(a) * r);
      baseBody[py * N + px] = OUT;
    }
  }

  function drawSqueezeBar(liftY) {
    const y0 = 115 - liftY, y1 = 128 - liftY;
    strokePart(buf, (put) => {
      // Twin bright steel return springs peeking behind moving bar
      for (const sx of [46, 118]) {
        for (let y = 98; y <= y0; y++) {
          const coil = Math.sin((y - 98) / Math.max(1, y0 - 98) * Math.PI * 6) * 2.5;
          put(sx + coil, y, R_STEEL[6]);
          put(sx + coil + 1, y, R_STEEL[2]);
        }
      }
      // Contoured ergonomic dark grip moving handle squeezing upward!
      for (let y = y0; y <= y1; y++) {
        for (let x = 40; x <= 124; x++) {
          if (!roundRect(x, y, 40, y0, 124, y1, 4)) continue;
          const isGrip = x >= 49 && x <= 115;
          const v = (y - y0) / (y1 - y0);
          if (isGrip) {
            const groove = Math.sin(x * 0.55) * 0.05;
            put(x, y, pick(R_GRIP, 0.72 - v * 0.42 + groove, x, y, 0.35));
          } else {
            put(x, y, pick(R_STEEL, 0.76 - v * 0.44, x, y, 0.32));
          }
        }
      }
    }, OUT, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.set(baseBody);

    // Smooth medical grip squeeze curve: holds momentarily at peak tension!
    const squeezeRaw = 0.5 - 0.5 * Math.cos(ph);
    const squeeze = Math.pow(squeezeRaw, 0.85);
    const liftY = Math.round(squeeze * 11);

    // Moving lower handle & compressing return springs
    drawSqueezeBar(liftY);

    // Bold crimson measurement needle sweeping across dial face in sync with squeeze!
    const ang = -Math.PI * 1.20 + squeeze * Math.PI * 1.32;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let s = -4; s <= 19; s++) {
      const hw = s < 3 ? 2.1 : 1.3 - (s / 24) * 0.7;
      for (let d = -hw; d <= hw; d += 0.6) {
        const px = Math.round(DCX + ca * s + nx * d);
        const py = Math.round(DCY + sa * s + ny * d);
        buf[py * N + px] = d < 0 ? R_NEEDLE[3] : R_NEEDLE[1];
      }
    }
    // Brushed steel center needle cap pin
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++)
        if (dx * dx + dy * dy <= 9) {
          buf[(DCY + dy) * N + DCX + dx] = pick(R_STEEL, 0.72 - dy * 0.14 - dx * 0.10, DCX + dx, DCY + dy, 0.2);
        }

    // Subtle crisp glass lens curved sheen highlight on upper-left of dial
    for (let a = -2.5; a <= -1.25; a += 0.08) {
      const gx = Math.round(DCX + Math.cos(a) * 19);
      const gy = Math.round(DCY + Math.sin(a) * 19);
      buf[gy * N + gx] = R_DIAL[4];
      buf[(gy + 1) * N + gx] = R_DIAL[4];
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hand_grip_dynamometer_hi;
},
function(){
const barometer_mercury_tube_hi = (() => {
  // 大気圧を測るトリチェリの水銀柱 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const baseStand = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_WOOD = R("#2d1614", "#47241d", "#663626", "#874a30", "#ab623c", "#cf8251", "#ebaa73");
  const R_BRASS = R("#4d2c12", "#87501c", "#c48428", "#edbc45", "#ffe48c", "#fff7d4");
  const R_MERC = R("#1e2438", "#35405e", "#56658a", "#7f90b5", "#adbcd9", "#d9e3f5", "#f7faff");
  const R_GLASS = R("#495d8a", "#788fba", "#aec4e6", "#d9e8fc", "#f7fbff");
  const R_VAC = R("#12172b", "#1c2440", "#293557", "#3d4d75");
  const OUT = hex("#181529");

  function roundRect(x, y, x0, y0, x1, y1, r) {
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  // Bake classic Torricelli barometer wooden stand & engraved brass ruler scale (matching 16bit_b2.png!)
  // 1) Heavy polished mahogany base plinth (x=34..130, y=132..145)
  strokePart(baseStand, (put) => {
    for (let y = 132; y <= 145; y++) {
      for (let x = 34; x <= 130; x++) {
        if (!roundRect(x, y, 34, 132, 130, 145, 3)) continue;
        const g = (sn(x * 0.08, y * 0.4) - 0.5) * 0.14;
        let l = 0.68 - (y - 132) / 14 * 0.44 + g;
        if (y === 133) l += 0.20;
        put(x, y, pick(R_WOOD, l, x, y, 0.40));
      }
    }
  }, OUT, 2);

  // 2) Tall vertical engraved brass-and-walnut scale plate behind right side of tube (x=86..121, y=28..132)
  strokePart(baseStand, (put) => {
    for (let y = 28; y <= 132; y++) {
      for (let x = 86; x <= 121; x++) {
        const isFrame = x <= 89 || x >= 118 || y <= 31 || y >= 129;
        if (isFrame) {
          put(x, y, pick(R_WOOD, 0.62 - (x - 86) / 60 - (y - 28) / 220, x, y, 0.35));
        } else {
          // Brushed dark brass plate with engraved vertical millimeter ticks!
          const l = 0.38 - (x - 89) * 0.008 + (sn(x * 0.2, y * 0.05) - 0.5) * 0.06;
          put(x, y, pick(R_BRASS, l, x, y, 0.35));
        }
      }
    }
    // Engraved golden graduation scale ticks along left side facing the mercury tube (no text!)
    for (let y = 36; y <= 102; y += 5) {
      const major = (y - 36) % 10 === 0;
      const w = major ? 13 : 8;
      for (let x = 91; x <= 91 + w; x++) put(x, y, major ? R_BRASS[5] : R_BRASS[4]);
    }
  }, OUT, 2);

  // 3) Clear cylindrical glass mercury cistern dish at bottom left (x=42..106, y=106..132)
  strokePart(baseStand, (put) => {
    for (let y = 107; y <= 132; y++) {
      for (let x = 42; x <= 106; x++) {
        const u = (x - 74) / 32;
        if (y < 114) {
          // Clear upper cistern wall rim
          put(x, y, pick(R_GLASS, 0.65 - Math.abs(u) * 0.22, x, y, 0.3));
        } else {
          // Wide gleaming liquid mercury reservoir inside the cistern dish
          const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85));
          let l = 0.30 + 0.56 * z - u * 0.26;
          if (y === 114 || y === 115) l = 0.88 - Math.abs(u) * 0.3;
          put(x, y, pick(R_MERC, l, x, y, 0.38));
        }
      }
    }
    // Crisp glass outer vertical edge specular bars on cistern
    for (let y = 108; y <= 131; y++) {
      put(45, y, R_GLASS[4]); put(46, y, R_GLASS[3]);
      put(102, y, R_GLASS[2]);
    }
  }, OUT, 2);

  // 4) Brass support clamp straps holding vertical glass tube cleanly to scale board
  const drawBrassCollar = (dst, cy) => {
    strokePart(dst, (put) => {
      for (let y = cy - 4; y <= cy + 4; y++) {
        for (let x = 61; x <= 90; x++) {
          const u = (x - 72) / 14;
          const v = (y - cy) / 4;
          put(x, y, pick(R_BRASS, 0.72 - Math.abs(u) * 0.22 - Math.abs(v) * 0.28 + (x < 72 ? 0.14 : -0.10), x, y, 0.28));
        }
      }
    }, OUT, 1);
  };

  // Pre-build static glass tube interior outline (cx=72, half-width=9, top dome y=24..122)
  strokePart(baseStand, (put) => {
    for (let y = 18; y <= 122; y++) {
      let hw = 9.2;
      if (y < 27) {
        const u = (27 - y) / 9;
        if (u >= 1) continue;
        hw = 9.2 * Math.sqrt(1 - u * u);
      }
      for (let x = Math.round(72 - hw); x <= Math.round(72 + hw); x++) {
        const u = (x - 72) / Math.max(1, hw);
        put(x, y, pick(R_VAC, 0.28 + (1 - Math.abs(u)) * 0.35 - u * 0.16, x, y, 0.25));
      }
    }
  }, OUT, 2);

  // Brass collars drawn cleanly around glass tube later in render loop!

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.set(baseStand);

    // Smooth atmospheric mercury column height undulating gently beside engraved scale!
    const hWave = Math.sin(ph);
    const meniscusY = Math.round(57 - hWave * 14); // moves smoothly between y=43..71!

    // Fill refractive silver liquid mercury column inside vertical tube with curved convex meniscus!
    for (let y = meniscusY - 3; y <= 122; y++) {
      for (let x = 64; x <= 80; x++) {
        const u = (x - 72) / 8;
        if (Math.abs(u) > 0.96) continue;
        // Authentic convex mercury surface meniscus curving downward at glass walls
        const surfY = meniscusY + u * u * 3.8;
        if (y < surfY) continue;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        // Classic liquid mercury metallic reflection band (bright vertical left sheen + crisp dark right rim)
        let l = 0.26 + 0.62 * z - u * 0.28;
        if (u > -0.62 && u < -0.22) l += 0.28;
        if (y < surfY + 2.2) l += 0.22; // glowing bright meniscus dome
        buf[y * N + x] = pick(R_MERC, l, x, y, 0.32);
      }
    }

    // Glass wall specular vertical highlight over BOTH vacuum & mercury column!
    for (let y = 26; y <= 120; y++) {
      buf[y * N + 66] = R_GLASS[4];
      buf[y * N + 67] = R_GLASS[3];
      buf[y * N + 79] = R_GLASS[1];
    }

    // Composite front brass mounting collar rings hugging the glass tube
    drawBrassCollar(buf, 40);
    drawBrassCollar(buf, 88);

    // Animated tiny brass pointer arrow tracking the live mercury meniscus level on the ruler!
    const py = meniscusY;
    for (let d = 0; d <= 5; d++) {
      const x = 86 + d;
      for (let oy = -Math.ceil(d * 0.55); oy <= Math.ceil(d * 0.55); oy++) {
        buf[(py + oy) * N + x] = oy < 0 ? R_BRASS[5] : R_BRASS[3];
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barometer_mercury_tube_hi;
},
function(){
const accordion_receipt_wallet_hi = (() => {
  // じゃばら仕切りの領収書ファイル 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const frontPocket = new Uint32Array(N * N);
  const backCover = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(r, v, x, y, d = 0.42) {
    return r[clamp(Math.floor(v * r.length + (bd(x, y) - 0.5) * d), 0, r.length - 1)];
  }

  const R_OCHRE = R("#4d2a16", "#703f1d", "#965826", "#ba7432", "#d99241", "#f0b25c", "#fad084", "#ffe7b0");
  const R_GUSSET = R("#593e2e", "#876348", "#ba8f6a", "#e0bc96", "#f5dec2");
  const R_PAPER = R("#8e94a8", "#bcc2d4", "#dde2ed", "#f5f7fc", "#ffffff");
  const R_BRASS = R("#613b12", "#a36c1c", "#de9f2e", "#ffd459", "#fff2ad");
  const R_TABS = [
    R("#6b1929", "#b52d3e", "#e8545c", "#ff918d"), // crimson red
    R("#6e3112", "#b8561a", "#eb852e", "#ffbd6b"), // warm orange
    R("#6b5110", "#b58d19", "#edc834", "#ffea82"), // sunlit yellow
    R("#1b4d28", "#2d8541", "#52ba60", "#96e896"), // fresh green
    R("#154759", "#247e99", "#42b8d4", "#8ce4f7"), // sky cyan
    R("#1d2b66", "#314ca8", "#587be0", "#9eb9fa"), // cobalt blue
    R("#411c66", "#7133ab", "#a862e3", "#d5a8fa")  // lavender violet
  ];
  const OUT = hex("#261614");

  function roundRect(x, y, x0, y0, x1, y1, r) {
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }

  function strokePart(dst, drawFn, outCol, thick = 1) {
    tmp.fill(0); mask.fill(0);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    const put = (x, y, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = c; mask[i] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    };
    drawFn(put);
    if (x1 < x0) return;
    const bx0 = Math.max(3, x0 - thick), bx1 = Math.min(N - 4, x1 + thick);
    const by0 = Math.max(3, y0 - thick), by1 = Math.min(N - 4, y1 + thick);
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (mask[i]) { dst[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (mask[i - k] || mask[i + k] || mask[i - k * N] || mask[i + k * N]) { hit = true; break; }
        }
        if (hit) dst[i] = outCol;
      }
    }
  }

  // Ground soft shadow ellipse (compact to keep occupancy ~81-84%)
  for (let y = 136; y <= 143; y++) {
    for (let x = 30; x <= 134; x++) {
      const d = Math.hypot((x - 82) / 50, (y - 139.5) / 3.5);
      if (d < 1 && bd(x, y) > d * 0.85) backCover[y * N + x] = R_OCHRE[0];
    }
  }

  // 1) Stitched dark ochre back wall cover (standing behind accordion dividers)
  strokePart(backCover, (put) => {
    for (let y = 46; y <= 136; y++) {
      for (let x = 26; x <= 138; x++) {
        if (!roundRect(x, y, 26, 46, 138, 136, 7)) continue;
        const peb = (sn(x * 0.4, y * 0.4) - 0.5) * 0.12;
        put(x, y, pick(R_OCHRE, 0.34 + peb - (x - 26) / 280, x, y, 0.38));
      }
    }
  }, OUT, 2);

  // 2) Bake front ochre leatherette pocket cover with stitched seam border, pleated side gussets & brass clasp!
  strokePart(frontPocket, (put) => {
    // Scalloped accordion side gusset folds jutting left & right
    for (const side of [-1, 1]) {
      for (let f = 0; f < 3; f++) {
        const gy = 86 + f * 15;
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = 0; dx <= 8; dx++) {
            const x = side < 0 ? 27 - dx : 137 + dx;
            const y = gy + dy;
            if (Math.hypot(dx / 8, dy / 6) > 1) continue;
            put(x, y, pick(R_GUSSET, 0.72 - dx * 0.06 - dy * 0.04, x, y, 0.35));
          }
        }
      }
    }
    // Front stitched rounded ochre leather cover face (x=27..137, y=76..138)
    for (let y = 76; y <= 138; y++) {
      for (let x = 27; x <= 137; x++) {
        if (!roundRect(x, y, 27, 76, 137, 138, 7)) continue;
        const peb = (sn(x * 0.36, y * 0.36) - 0.5) * 0.10;
        const ux = (x - 82) / 55, uy = (y - 107) / 31;
        let l = 0.68 - uy * 0.24 - ux * 0.14 + peb;
        // Soft curved pocket flap crease shadow across upper-middle
        const flapY = 92 + Math.cos(ux * 1.4) * 5;
        if (Math.abs(y - flapY) < 2.2) l -= 0.22;
        if (y < flapY) l += 0.10;
        // Outer subtle edge darkening
        if (y > 132 || x < 31 || x > 133) l -= 0.18;
        put(x, y, pick(R_OCHRE, l, x, y, 0.42));
      }
    }
    // Crisp cream-gold dashed saddle stitching along front pocket perimeter!
    for (let x = 35; x <= 129; x += 5) {
      put(x, 81, R_OCHRE[7]); put(x + 1, 81, R_OCHRE[7]);
      put(x, 133, R_OCHRE[6]); put(x + 1, 133, R_OCHRE[6]);
    }
    for (let y = 85; y <= 130; y += 5) {
      put(32, y, R_OCHRE[7]); put(32, y + 1, R_OCHRE[7]);
      put(132, y, R_OCHRE[5]); put(132, y + 1, R_OCHRE[5]);
    }
    // Gleaming antique brass diamond/oval turn-lock clasp centered on flap
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if ((dx / 10) ** 2 + (dy / 6) ** 2 <= 1) {
          const z = Math.sqrt(Math.max(0, 1 - (dx / 10) ** 2 - (dy / 6) ** 2));
          put(82 + dx, 95 + dy, pick(R_BRASS, 0.25 + 0.72 * z - dy * 0.06 - dx * 0.04, 82 + dx, 95 + dy, 0.25));
        }
      }
    }
    for (let dx = -3; dx <= 3; dx++) put(82 + dx, 95, OUT);
  }, OUT, 2);

  function drawAccordionDivider(idx, spread, bob) {
    // 7 clearly visible rainbow divider tabs fanned left-to-right across the wallet mouth!
    const norm = idx - 3; // -3..+3
    const yTop = 53 - Math.abs(norm) * -1 - spread * (8 - Math.abs(norm) * 0.4) + bob * 0.6;
    const xBase = 82 + norm * (13.2 + spread * 1.1);
    const rampT = R_TABS[idx];

    strokePart(buf, (put) => {
      // Narrow crisp folded card body beneath each tab so adjacent rainbow tabs stay unobstructed!
      for (let y = Math.round(yTop + 8); y <= 84; y++) {
        const k = (y - (yTop + 8)) / 28;
        const hw = 10;
        for (let x = Math.round(xBase - hw); x <= Math.round(xBase + hw); x++) {
          put(x, y, pick(R_PAPER, 0.88 - k * 0.25, x, y, 0.25));
        }
      }
      // Glossy colored rainbow index tab protruding boldly at top!
      for (let y = Math.round(yTop - 6); y <= Math.round(yTop + 12); y++) {
        for (let x = Math.round(xBase - 6.5); x <= Math.round(xBase + 6.5); x++) {
          if (!roundRect(x, y, Math.round(xBase - 6.5), Math.round(yTop - 6), Math.round(xBase + 6.5), Math.round(yTop + 14), 3)) continue;
          const v = (y - (yTop - 6)) / 18;
          put(x, y, pick(rampT, 0.90 - v * 0.52 - (x - xBase) * 0.02, x, y, 0.22));
        }
      }
    }, OUT, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = t / 48 * Math.PI * 2;
    buf.set(backCover);

    // Gentle fan-opening breath cycle across the 7 rainbow divider tabs
    const spread = 0.5 - 0.5 * Math.cos(ph);
    for (let i = 0; i < 7; i++) {
      const bob = Math.sin(ph * 2 + i * 0.72) * 2.2;
      drawAccordionDivider(i, spread, bob);
    }

    // Small neat zigzag receipt peeking slightly above the front right slot (keeps all 7 rainbow tabs clear!)
    strokePart(buf, (put) => {
      const ry = 63 - Math.round(spread * 4);
      for (let y = ry; y <= 78; y++) {
        for (let x = 72; x <= 92; x++) {
          const zig = y === ry && ((x % 4) < 2);
          if (zig) continue;
          const line = (y > ry + 3 && y % 4 === 0 && x > 75 && x < 89);
          put(x, y, line ? R_PAPER[1] : pick(R_PAPER, 0.90 - (y - ry) * 0.012, x, y, 0.2));
        }
      }
    }, OUT, 1);

    // Composite stitched ochre leatherette front pocket cleanly over lower edges of cards
    for (let y = 72; y <= 142; y++) {
      const row = y * N;
      for (let x = 16; x <= 148; x++) {
        if (frontPocket[row + x]) buf[row + x] = frontPocket[row + x];
      }
    }

    // Warm metallic glint sparkling across brass clasp at peak open moment
    if (spread > 0.65) {
      buf[93 * N + 79] = R_BRASS[4];
      buf[93 * N + 80] = R_BRASS[4];
      buf[92 * N + 79] = R_BRASS[4];
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return accordion_receipt_wallet_hi;
},
function(){
const porcelain_carousel_box_hi = (() => {
  // 木馬が回る白磁のオルゴール飾り　12fps・48コマ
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.55) {
    const v = l * (ramp.length - 1) + (bayer(x, y) - 0.5) * d;
    return ramp[clamp(Math.round(v), 0, ramp.length - 1)];
  }

  const OUT_DARK = hex("#262238");
  const OUT_WARM = hex("#4d321c");
  const OUT_BLUE = hex("#2a3a5c");

  const porcelain = R("#8e9ab8", "#aeb8d1", "#cbd3e6", "#dfe5f2", "#eef2fa", "#f8faff", "#fffefc");
  const porcWarm = R("#9a9cb5", "#babfd1", "#d6dae6", "#eaecf2", "#f6f7fa", "#fffefb");
  const gold = R("#5a3210", "#824c16", "#ae6d1e", "#d49428", "#edb83c", "#ffd65c", "#fff09c", "#fff9d4");
  const royalBlue = R("#253a6e", "#365698", "#4d78be", "#709de0", "#9bc2f2", "#cce3ff");
  const sageGold = R("#615338", "#8b7444", "#b59656", "#d8b86a", "#f2d88c");

  // Pastel horse palettes
  const horsePal = [
    { // Sky blue horse
      body: R("#345d8c", "#4d82ba", "#6da8dc", "#97cbef", "#c4e4fa", "#e8f6ff"),
      mane: R("#1b355c", "#2d568c", "#4b7cb5", "#7ea9d6"),
      saddle: R("#7d2e42", "#b8445c", "#e66e82", "#ffb0bd"),
      out: hex("#1d2b45")
    },
    { // Rose pink horse
      body: R("#8c3556", "#b84f76", "#dc7298", "#f09ab8", "#fac5d8", "#ffe8f0"),
      mane: R("#6e223d", "#9c3558", "#c9537b", "#f084a6"),
      saddle: R("#2d5f90", "#4d8cc4", "#7db8e8", "#bce0fa"),
      out: hex("#421d30")
    },
    { // Buttercream horse
      body: R("#8e6433", "#ba8b4c", "#dbaf6e", "#efd098", "#fae8be", "#fff8de"),
      mane: R("#663b1e", "#945a2e", "#c28048", "#e6ab70"),
      saddle: R("#3c7874", "#5aa19c", "#85c7c2", "#b8e6e2"),
      out: hex("#452b1a")
    }
  ];

  // Buffer helpers
  function createLayer() {
    return { col: new Uint32Array(N * N), occ: new Uint8Array(N * N) };
  }
  function setPx(L, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    L.col[i] = c; L.occ[i] = 1;
  }
  function addOutline(L, edgeFn) {
    const src = L.occ;
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          L.col[i] = typeof edgeFn === "function" ? edgeFn(x, y) : edgeFn;
        }
      }
    }
  }
  function blitLayer(dst, src) {
    for (let i = 0; i < N * N; i++) {
      if (src.col[i]) dst[i] = src.col[i];
    }
  }

  const cx = 82;
  // Base pedestal (static, behind horses if below rim, actually platform top is ellipse at y=114)
  const baseLayer = createLayer();
  // Canopy dome & valance (drawn over poles/rear horses, rear interior behind!)
  const interiorLayer = createLayer();
  const domeLayer = createLayer();

  // --- 1. Base pedestal (y=112..149) ---
  function buildBase() {
    // Draw stepped porcelain cylinder & gold moldings from bottom to top
    const slices = [
      { y: 147, rx: 47, ry: 11, mat: "gold" },
      { y: 144, rx: 48, ry: 11, mat: "gold" },
      { y: 141, rx: 45, ry: 10.5, mat: "blue" },
      { y: 138, rx: 43, ry: 10, mat: "porc" },
      { y: 135, rx: 42, ry: 9.8, mat: "porc" },
      { y: 132, rx: 41.5, ry: 9.6, mat: "porc" },
      { y: 129, rx: 42.5, ry: 9.8, mat: "porc" },
      { y: 126, rx: 45, ry: 10.4, mat: "gold" },
      { y: 123, rx: 48, ry: 11.2, mat: "porc" },
      { y: 120, rx: 50, ry: 11.5, mat: "porc" },
      { y: 117, rx: 51, ry: 11.8, mat: "gold" },
      { y: 114, rx: 50, ry: 11.5, mat: "gold" }
    ];
    for (let y = 113; y <= 149; y++) {
      // Find interpolated radius/mat
      let rx = 44, ry = 10, mat = "porc";
      if (y >= 145) { rx = 46 - (y - 145) * 1.4; ry = 11; mat = "gold"; }
      else if (y >= 141) { rx = 48.5; ry = 11.2; mat = "gold"; }
      else if (y >= 137) { rx = 44.5; ry = 10.5; mat = "porc"; }
      else if (y >= 127) {
        const t = (y - 127) / 10;
        rx = 42.5 - Math.sin(t * Math.PI) * 1.8;
        ry = 10; mat = "porc";
      } else if (y >= 123) { rx = 46 + (127 - y) * 0.7; ry = 10.8; mat = "gold"; }
      else if (y >= 117) { rx = 50.5 - Math.abs(y - 120) * 0.3; ry = 11.5; mat = "porc"; }
      else { rx = 50.5; ry = 11.5; mat = "gold"; }

      const maxDx = Math.ceil(rx);
      for (let dx = -maxDx; dx <= maxDx; dx++) {
        const u = dx / rx;
        const arch = Math.sqrt(Math.max(0, 1 - u * u));
        const sy = Math.round(y + arch * ry * 0.36);
        const ny = Math.round(y + arch * ry);
        const light = clamp(0.18 + 0.64 * Math.cos((u + 0.38) * 1.25) + 0.18 * (1 - arch), 0, 1);
        for (let py = sy - 3; py <= ny; py++) {
          if (py < 111 || py > 151) continue;
          let l = light;
          let ramp = porcelain;
          if (mat === "gold") {
            ramp = gold;
            l = clamp(0.14 + 0.80 * Math.pow(Math.max(0, Math.cos((u + 0.34) * 1.6)), 1.35) + (py % 3 === 0 ? 0.08 : -0.05), 0, 1);
            if (Math.abs(u + 0.38) < 0.08) l = clamp(l + 0.28, 0, 1);
          } else {
            // Porcelain pedestal subtle flute ribs + cobalt floral diamond band
            const bandY = py - (y + arch * ry * 0.6);
            if (y >= 127 && y <= 136 && py >= 128 && py <= 143) {
              const ang = Math.asin(clamp(u, -1, 1));
              const pat = Math.sin(ang * 7.5);
              if (Math.abs(bandY + 2) < 1.3 && pat > 0.6) {
                ramp = royalBlue; l = clamp(l * 0.9 + 0.12, 0, 1);
              } else if (Math.abs(bandY + 0.5) < 1.1 && Math.abs(pat) < 0.22) {
                ramp = gold; l = clamp(l * 0.95 + 0.08, 0, 1);
              }
            }
            if (y >= 117 && y <= 122) {
              const flute = Math.sin(u * 14);
              l = clamp(l + flute * 0.08, 0, 1);
            }
            // Glossy curved ceramic reflection stripe
            if (Math.abs(u + 0.42) < 0.09) l = clamp(l + 0.26, 0, 1);
            if (hash2(cx + dx, py) > 0.92) l = clamp(l - 0.04, 0, 1);
          }
          // AO directly under top lip molding
          if (y >= 124 && y <= 129 && py <= 131 && py >= 127) l *= 0.72;
          setPx(baseLayer, cx + dx, py, pick(ramp, l, cx + dx, py, 0.55));
        }
      }
    }
    // Draw sculpted gold rim edge & blue top platform surface (carousel floor)
    const platY = 114, prx = 49, pry = 11.2;
    for (let y = platY - 12; y <= platY + 13; y++) {
      for (let x = cx - 52; x <= cx + 52; x++) {
        const u = (x - cx) / prx;
        const v = (y - platY) / pry;
        const d = u * u + v * v;
        if (d <= 1.0) {
          const r = Math.sqrt(d);
          let c;
          if (r > 0.87) {
            const l = clamp(0.45 - 0.35 * u - 0.28 * v, 0, 1);
            c = pick(gold, l, x, y, 0.4);
          } else {
            // radial inlaid porcelain & pale blue segments
            const ang = Math.atan2(v, u);
            const seg = Math.floor((ang + Math.PI) / (Math.PI / 4));
            const l = clamp(0.55 - 0.25 * u - 0.20 * v + (r < 0.24 ? -0.18 : 0), 0, 1);
            c = pick((seg & 1) ? royalBlue : porcWarm, l + ((seg & 1) ? 0.15 : 0), x, y, 0.45);
          }
          setPx(baseLayer, x, y, c);
        }
      }
    }
    // Gold beaded pearls around lower pedestal edge
    for (let i = -6; i <= 6; i++) {
      const a = i / 6.8 * Math.PI * 0.48;
      const bx = cx + Math.sin(a) * 44.5;
      const by = 136 + Math.cos(a) * 8.5;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) {
            const l = clamp(0.68 - dx * 0.18 - dy * 0.22, 0, 1);
            setPx(baseLayer, bx + dx, by + dy, pick(gold, l, bx + dx, by + dy, 0.3));
          }
        }
      }
    }
    // Tiny porcelain feet beneath base
    for (const fx of [-33, 0, 33]) {
      const fy = fx === 0 ? 150 : 147;
      for (let dy = -2; dy <= 4; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if ((dx / 5) ** 2 + (dy / 4) ** 2 <= 1) {
            const l = clamp(0.52 - dx * 0.08 - dy * 0.14, 0, 1);
            setPx(baseLayer, cx + fx + dx, fy + dy, pick(gold, l, cx + fx + dx, fy + dy, 0.3));
          }
        }
      }
    }
    addOutline(baseLayer, (x, y) => y > 135 ? OUT_DARK : OUT_WARM);
  }

  // --- 2. Canopy interior rear bowl (under dome edge, behind horses) ---
  function buildInterior() {
    const iy = 66, irx = 50, iry = 11.5;
    for (let y = iy - 12; y <= iy + 13; y++) {
      for (let x = cx - 52; x <= cx + 52; x++) {
        const u = (x - cx) / irx;
        const v = (y - iy) / iry;
        const d = u * u + v * v;
        if (d <= 1.0 && v <= 0.85) {
          const l = clamp(0.22 + 0.18 * (1 - d) - 0.12 * v, 0, 1);
          setPx(interiorLayer, x, y, pick(royalBlue, l, x, y, 0.45));
        }
      }
    }
    // Soft deep gold interior rim strip
    for (let x = cx - 49; x <= cx + 49; x++) {
      const u = (x - cx) / 49;
      if (Math.abs(u) <= 1) {
        const py = Math.round(iy - Math.sqrt(1 - u * u) * 7.5);
        setPx(interiorLayer, x, py, pick(gold, 0.35 - u * 0.18, x, py, 0.3));
      }
    }
  }

  // --- 3. Porcelain domed canopy, scalloped valance & finial ---
  function buildDome() {
    const rimY = 63, rx = 53, domeH = 38;
    // White glazed dome with soft cobalt stripe flutes & gold ribs
    for (let y = rimY - domeH; y <= rimY + 12; y++) {
      for (let x = cx - 56; x <= cx + 56; x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        // Dome top profile: plump bell curve (ogive/hemisphere)
        const vNorm = clamp((rimY - y) / domeH, 0, 1.2);
        const frontDrop = Math.sqrt(Math.max(0, 1 - u * u)) * 11.2;
        const profileW = Math.pow(Math.max(0, 1 - Math.pow(clamp((rimY - y) / domeH, 0, 1), 1.65)), 0.56);
        const maxU = profileW;

        // Scalloped porcelain valance skirt hanging below rimY
        const skirtBottom = rimY + frontDrop;
        const numScallops = 7;
        const ang = Math.asin(clamp(u, -1, 1));
        const scPhase = ((ang / (Math.PI / 2)) * 0.5 + 0.5) * numScallops;
        const scFrac = scPhase - Math.floor(scPhase);
        const scallopDip = Math.sin(scFrac * Math.PI) * 7.5;

        if (y >= rimY - 2 && y <= skirtBottom + scallopDip + 2) {
          const dyFromRim = y - skirtBottom;
          if (dyFromRim >= -12 && dyFromRim <= scallopDip + 1.5 && y > rimY + frontDrop - 12) {
            // Valance face
            if (dyFromRim >= -3) {
              const isGoldBorder = dyFromRim >= scallopDip - 1.2 || dyFromRim <= -0.6;
              const isDot = Math.abs(scFrac - 0.5) < 0.14 && Math.abs(dyFromRim - scallopDip * 0.45) < 1.5;
              const segIdx = Math.floor(scPhase);
              const l = clamp(0.42 + 0.46 * Math.cos((u + 0.36) * 1.2), 0, 1);
              let ramp = (segIdx & 1) ? royalBlue : porcelain;
              if (isGoldBorder || isDot) ramp = gold;
              const c = pick(ramp, isGoldBorder ? clamp(l + 0.12, 0, 1) : l, x, y, 0.45);
              setPx(domeLayer, x, y, c);
            }
          }
        }

        // Main dome body above skirt
        if (y <= rimY + frontDrop - 1 && y >= rimY - domeH && Math.abs(u) <= maxU + 0.008) {
          const nx = u / (maxU || 1);
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
          const ny = clamp((rimY - y) / domeH, 0, 1);
          // 8 panels around front hemisphere
          const panelAng = Math.asin(clamp(nx, -1, 1));
          const panelCoord = (panelAng / (Math.PI / 2)) * 3.5;
          const panelFrac = panelCoord - Math.floor(panelCoord);
          const panelIdx = Math.floor(panelCoord + 10);
          const nearRib = Math.abs(panelFrac) < 0.095 || Math.abs(1 - panelFrac) < 0.095;
          // Crisp gold crown band near top and rim
          const nearBand = ny < 0.12 || ny > 0.87;
          const light = clamp(0.18 + 0.58 * nz + 0.24 * ny - 0.28 * nx, 0, 1);
          let col;
          if (nearRib || nearBand) {
            const gl = clamp(light * 0.92 + (Math.abs(nx + 0.35) < 0.12 ? 0.26 : 0), 0, 1);
            col = pick(gold, gl, x, y, 0.42);
          } else {
            const isBluePanel = (panelIdx & 1) === 1;
            let pl = light;
            // Subtle glossy specular highlight on upper left porcelain curve
            if (nx > -0.62 && nx < -0.22 && ny > 0.28 && ny < 0.72) pl = clamp(pl + 0.24, 0, 1);
            // Tiny golden star/diamond motif in center of white/blue panels
            const pc = Math.abs(panelFrac - 0.5);
            if (!isBluePanel && Math.abs(ny - 0.42) + pc * 0.55 < 0.12) {
              col = pick(gold, clamp(pl + 0.08, 0, 1), x, y, 0.3);
            } else {
              col = pick(isBluePanel ? royalBlue : porcelain, isBluePanel ? pl * 0.95 + 0.04 : pl + 0.06, x, y, 0.45);
            }
          }
          setPx(domeLayer, x, y, col);
        }
      }
    }

    // Gold decorative collar & sculpted finial atop the dome (y=12..29)
    for (let y = 12; y <= 31; y++) {
      let rxF = 0;
      if (y <= 15) rxF = 3.2 - (15 - y) * 0.8;
      else if (y <= 21) rxF = 3.2 + Math.sin(((y - 15) / 6) * Math.PI) * 3.8;
      else if (y <= 24) rxF = 4.2 + (y - 21) * 1.4;
      else rxF = 8.4 + (y - 24) * 1.6;
      const m = Math.ceil(rxF);
      for (let dx = -m; dx <= m; dx++) {
        const u = dx / (rxF || 1);
        const l = clamp(0.18 + 0.76 * Math.cos((u + 0.35) * 1.45) + (y < 19 ? 0.12 : 0), 0, 1);
        setPx(domeLayer, cx + dx, y, pick(gold, l, cx + dx, y, 0.35));
      }
    }
    // Crisp finial jewel specular dot
    setPx(domeLayer, cx - 2, 17, gold[7]);
    setPx(domeLayer, cx - 1, 17, gold[6]);
    setPx(domeLayer, cx - 2, 18, gold[6]);

    // Gold tassel droplets between valance scallops
    for (let s = 0; s <= 7; s++) {
      const ang = (s / 7 * 2 - 1) * Math.PI * 0.48;
      const tx = Math.round(cx + Math.sin(ang) * 51.5);
      const ty = Math.round(rimY + Math.cos(ang) * 11.4 + 2);
      if (Math.abs(tx - cx) < 51) {
        setPx(domeLayer, tx, ty, gold[5]);
        setPx(domeLayer, tx, ty + 1, gold[4]);
        setPx(domeLayer, tx, ty + 2, gold[6]);
        setPx(domeLayer, tx, ty + 3, gold[2]);
      }
    }

    addOutline(domeLayer, (x, y) => y < 30 ? OUT_WARM : y > 68 ? OUT_BLUE : OUT_DARK);
  }

  buildBase();
  buildInterior();
  buildDome();

  // Dynamic drawing helpers for poles, horses, knob, and sparkles
  function pxBuf(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }
  function discBuf(x, y, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.3) pxBuf(x + dx, y + dy, c);
      }
    }
  }
  function drawCenterPole() {
    for (let y = 66; y <= 114; y++) {
      for (let dx = -4; dx <= 4; dx++) {
        const u = dx / 4;
        const l = clamp(0.18 + 0.78 * Math.cos((u + 0.35) * 1.45), 0, 1);
        pxBuf(cx + dx, y, pick(gold, l, cx + dx, y, 0.25));
      }
      pxBuf(cx - 5, y, OUT_WARM);
      pxBuf(cx + 5, y, OUT_WARM);
    }
    // Spiral barber accent on center column
    for (let y = 68; y <= 112; y++) {
      const s = Math.sin(y * 0.45);
      const sx = Math.round(cx + s * 3.5);
      pxBuf(sx, y, gold[6]);
      pxBuf(sx + 1, y, gold[7]);
    }
  }

  // Draw a cute ornate miniature carousel horse with crisp silhouette & hue-shifted outline
  function drawHorse(hx, hy, dir, scaleX, pal) {
    // dir = +1 facing right, -1 facing left; scaleX foreshortens as it turns near sides
    const w = Math.max(0.45, Math.abs(scaleX));
    const facing = scaleX >= 0 ? 1 : -1;
    const hCanvas = new Uint32Array(36 * 36);
    const hOcc = new Uint8Array(36 * 36);
    const ox = 18, oy = 18;
    function hpx(lx, ly, c) {
      const sx = Math.round(ox + lx * facing * w);
      const sy = Math.round(oy + ly);
      if (sx < 1 || sy < 1 || sx > 34 || sy > 34) return;
      hCanvas[sy * 36 + sx] = c;
      hOcc[sy * 36 + sx] = 1;
    }
    function hoval(cx0, cy0, rx0, ry0, ramp) {
      for (let dy = -Math.ceil(ry0); dy <= Math.ceil(ry0); dy++) {
        for (let dx = -Math.ceil(rx0); dx <= Math.ceil(rx0); dx++) {
          const u = dx / (rx0 || 1), v = dy / (ry0 || 1);
          if (u * u + v * v <= 1.0) {
            const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
            const l = clamp(0.18 + 0.62 * z - 0.25 * u * facing - 0.28 * v, 0, 1);
            hpx(cx0 + dx, cy0 + dy, pick(ramp, l, cx0 + dx + hx, cy0 + dy + hy, 0.45));
          }
        }
      }
    }
    // Tail (rear left when facing +1)
    for (let i = 0; i < 8; i++) {
      const tx = -9 - i * 0.45, ty = 1 + Math.sin(i * 0.7) * 1.4 + i * 0.9;
      hoval(tx, ty, 1.8 - i * 0.1, 1.6, pal.mane);
    }
    // Legs (prancing pose!)
    const legs = [
      [-6, 5, -9, 12], [-4, 5, -5, 13], // hind
      [5, 4, 8, 12], [6, 5, 10, 9]      // front lifted
    ];
    for (const [x0, y0, x1, y1] of legs) {
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const lx = x0 + (x1 - x0) * t, ly = y0 + (y1 - y0) * t;
        hoval(lx, ly, 1.5 - t * 0.3, 1.4, pal.body);
      }
      // Gold hoof
      hpx(x1, y1, gold[5]); hpx(x1 + 1, y1, gold[3]);
    }
    // Barrel body
    hoval(0, 2, 8.2, 4.8, pal.body);
    // Neck arching forward-up
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      hoval(5.2 + t * 2.4, 0 - t * 7.2, 3.2 - t * 0.7, 3.0 - t * 0.5, pal.body);
    }
    // Sculpted horse head & muzzle
    hoval(9.2, -7.4, 4.2, 2.8, pal.body);
    hoval(11.6, -6.4, 2.2, 1.7, pal.body);
    // Ear
    hpx(7.4, -10.4, pal.body[4]); hpx(7.4, -11.4, pal.body[3]); hpx(8.0, -10.4, pal.mane[2]);
    // Flowing crest mane
    for (let i = 0; i <= 7; i++) {
      const t = i / 7;
      hoval(4.0 + t * 2.6 - 0.8, -1.5 - t * 7.5, 1.8, 1.6, pal.mane);
    }
    // Cute eye
    hpx(10.0, -7.8, OUT_DARK);
    // Ornate saddle blanket + gold trim
    hoval(-0.5, 0.2, 4.6, 3.4, pal.saddle);
    for (let dx = -4; dx <= 3; dx++) {
      hpx(dx - 0.5, 3.3, gold[5]);
      hpx(dx - 0.5, -1.8, gold[4]);
    }

    // Stamp onto main buffer with 1px colored outline
    for (let sy = 1; sy < 35; sy++) {
      for (let sx = 1; sx < 35; sx++) {
        const i = sy * 36 + sx;
        const gx = Math.round(hx + sx - ox);
        const gy = Math.round(hy + sy - oy);
        if (gx < 4 || gy < 4 || gx > N - 5 || gy > N - 5) continue;
        if (hOcc[i]) {
          out[gy * N + gx] = hCanvas[i];
        } else if (hOcc[i - 1] || hOcc[i + 1] || hOcc[i - 36] || hOcc[i + 36]) {
          out[gy * N + gx] = pal.out;
        }
      }
    }
  }

  function drawHorsePole(px0, yTop, yBot) {
    const x = Math.round(px0);
    for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
      pxBuf(x - 1, y, gold[2]);
      pxBuf(x, y, gold[6]);
      pxBuf(x + 1, y, gold[4]);
    }
  }

  function drawWindupKey(t) {
    // Small protruding brass windup key on lower right side of base
    const kx = 132, ky = 136;
    // Shaft
    for (let x = 123; x <= kx + 4; x++) {
      pxBuf(x, ky - 2, OUT_WARM);
      pxBuf(x, ky - 1, gold[5]);
      pxBuf(x, ky, gold[3]);
      pxBuf(x, ky + 1, OUT_WARM);
    }
    // Rotating bow wing (foreshortens vertically)
    const ang = (t / 48) * Math.PI * 2 * 2;
    const hLoop = 2.5 + Math.abs(Math.cos(ang)) * 7.5;
    for (let dy = -Math.ceil(hLoop) - 1; dy <= Math.ceil(hLoop) + 1; dy++) {
      for (let dx = -4; dx <= 5; dx++) {
        const u = dx / 4.5, v = dy / hLoop;
        const d = u * u + v * v;
        if (d <= 1.25 && d >= 0.12) {
          pxBuf(kx + 6 + dx, ky + dy, OUT_WARM);
        }
      }
    }
    for (let dy = -Math.ceil(hLoop); dy <= Math.ceil(hLoop); dy++) {
      for (let dx = -3; dx <= 4; dx++) {
        const u = dx / 3.8, v = dy / (hLoop - 0.6);
        const d = u * u + v * v;
        if (d <= 1.0 && d >= 0.28) {
          const l = clamp(0.55 - u * 0.28 - v * 0.22 + (Math.sin(ang) * 0.18), 0, 1);
          pxBuf(kx + 6 + dx, ky + dy, pick(gold, l, kx + 6 + dx, ky + dy, 0.3));
        }
      }
    }
  }

  function drawSparkle(sx, sy, size) {
    if (size < 1) return;
    const r = Math.round(size);
    for (let i = -r; i <= r; i++) {
      pxBuf(sx + i, sy, i === 0 ? gold[7] : Math.abs(i) < r ? gold[6] : gold[4]);
      pxBuf(sx, sy + i, i === 0 ? gold[7] : Math.abs(i) < r ? gold[6] : gold[4]);
    }
    if (r >= 3) {
      pxBuf(sx - 1, sy - 1, gold[6]); pxBuf(sx + 1, sy - 1, gold[6]);
      pxBuf(sx - 1, sy + 1, gold[6]); pxBuf(sx + 1, sy + 1, gold[6]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.fill(0);

    // 1. Base pedestal + canopy dark interior behind everything
    blitLayer(out, interiorLayer);
    blitLayer(out, baseLayer);

    // Compute 3 orbiting pastel horses
    const horses = [];
    for (let i = 0; i < 3; i++) {
      const a = phase + (i * Math.PI * 2) / 3;
      const depth = Math.sin(a); // -1 back, +1 front
      const hx = cx + Math.cos(a) * 31;
      const hy = 93 + depth * 6.5 + Math.sin(phase * 2 + i * 2.1) * 5.2;
      const scaleX = Math.sin(a) * 1.15; // tangent direction faces +x at front
      horses.push({ hx, hy, depth, scaleX: scaleX === 0 ? 0.4 : scaleX, pal: horsePal[i] });
    }
    horses.sort((a, b) => a.depth - b.depth);

    // Back horses (depth < 0)
    for (const h of horses) {
      if (h.depth < 0) {
        drawHorsePole(h.hx, 64, 114 + h.depth * 4);
        drawHorse(h.hx, h.hy, 1, h.scaleX, h.pal);
      }
    }

    // Center fluted brass column
    drawCenterPole();

    // Front horses (depth >= 0)
    for (const h of horses) {
      if (h.depth >= 0) {
        drawHorsePole(h.hx, 66, 115 + h.depth * 5.5);
        drawHorse(h.hx, h.hy, 1, h.scaleX, h.pal);
      }
    }

    // Glazed domed canopy roof over the tops of the poles
    blitLayer(out, domeLayer);

    // Rotating brass windup key on right side of base
    drawWindupKey(t);

    // Gentle magic music sparkles around porcelain dome & finial
    const sp1 = Math.max(0, Math.sin(phase * 2 - 0.5)) * 4.2;
    const sp2 = Math.max(0, Math.sin(phase * 2 + 1.8)) * 3.5;
    const sp3 = Math.max(0, Math.sin(phase * 2 + 3.4)) * 3.0;
    drawSparkle(36, 36, sp1);
    drawSparkle(128, 42, sp2);
    drawSparkle(52, 22, sp3);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_carousel_box_hi;
},
function(){
const striped_rugby_jersey_hi = (() => {
  // 白襟の太縞ラガーシャツ　12fps・48コマ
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

  const OUT_GREEN = hex("#11211b");
  const OUT_WARM = hex("#323a35");
  const greenRamp = R("#112921", "#1a3c2f", "#245440", "#306e53", "#408a68", "#59a682", "#7cc29e");
  const creamRamp = R("#8e918a", "#b4b2a4", "#cfcab8", "#e4ded0", "#f2ece0", "#faf6ec", "#fffdf6");
  const whiteRamp = R("#8e9ab0", "#b2bfd4", "#d0d9e8", "#e6ecf5", "#f4f7fc", "#fffefe");
  const goldRamp = R("#6e4814", "#a87020", "#db9e34", "#f7cc58", "#fff09e");
  const innerCollar = R("#182b24", "#234034", "#305747");

  // Bake static jersey silhouette + zone mask + color buffers!
  const baseCol = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const zoneMask = new Uint8Array(N * N); // 1=torso, 2=left sleeve, 3=right sleeve, 4=collar, 5=cuffL, 6=cuffR

  const cx = 82;

  function weave(x, y) {
    // Heavy knit cotton rugby jersey texture: fine vertical wales + subtle diagonal twill
    return ((x + (y & 1)) & 1 ? 0.035 : -0.025) + (hash2(x, y) - 0.5) * 0.03;
  }

  function stripeAt(s) {
    // Wide alternating rugby stripes: deep green (even), warm cream (odd)
    return (Math.floor(s) & 1) === 0 ? greenRamp : creamRamp;
  }

  // 1. Torso & Sleeves base geometry
  for (let y = 26; y <= 141; y++) {
    for (let x = 14; x <= 149; x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      let zone = 0, shade = 0.5, ramp = greenRamp, u = 0, v = 0;

      // Neck back opening (inside collar)
      const neckBack = Math.pow(dx / 19, 2) + Math.pow((y - 31) / 8, 2);

      // Torso envelope
      const torsoTop = 29 + Math.max(0, adx - 16) * 0.24;
      const torsoHalfW = y < 58 ? 35 + (y - 29) * 0.06 : 36.5 + Math.sin((y - 58) / 80 * Math.PI * 0.85) * 2.5 - (y > 125 ? (y - 125) * 0.12 : 0);
      const hemCurve = 136 + Math.cos(clamp(dx / 38, -1, 1) * Math.PI * 0.5) * 3.5;

      // Sleeves angled slightly outward & down
      // Left sleeve center axis starts at (-34, 44) -> (-56, 114)
      const side = dx < 0 ? -1 : 1;
      const sTopX = 33, sTopY = 44;
      const sBotX = 56, sBotY = 112;
      const sDx = sBotX - sTopX, sDy = sBotY - sTopY;
      const sLen2 = sDx * sDx + sDy * sDy;
      const st = ((adx - sTopX) * sDx + (y - sTopY) * sDy) / sLen2;
      const projX = sTopX + st * sDx, projY = sTopY + st * sDy;
      const perp = Math.hypot(adx - projX, y - projY);
      const sleeveR = 16.5 - st * 4.5 + Math.sin(clamp(st, 0, 1) * Math.PI) * 1.4;

      const inTorso = adx <= torsoHalfW && y >= torsoTop && y <= hemCurve;
      const inSleeve = st >= -0.10 && st <= 1.04 && perp <= sleeveR && !(adx < 28 && y > 40);

      if (inTorso) {
        zone = 1;
        u = dx / torsoHalfW;
        v = (y - torsoTop) / (hemCurve - torsoTop);
        // Drapery folds radiating lightly from shoulder & hem
        const fold1 = Math.sin(u * 4.8 + Math.sin(v * 3.5) * 0.45) * 0.085;
        const fold2 = Math.cos(u * 2.2 - v * 2.6) * 0.065;
        const keyLight = 0.56 - u * 0.24 - v * 0.14 + (1 - Math.abs(u)) * 0.16;
        // Ribbed knit hem trim
        const isHem = y > hemCurve - 6;
        if (isHem) {
          ramp = greenRamp;
          const rib = Math.sin(dx * 1.55) * 0.09;
          shade = clamp(keyLight * 0.85 + rib - 0.10, 0, 1);
        } else {
          // Slight curved horizontal stripes matching chest volume
          const sy = (y - 31) + (1 - u * u) * -2.2 + Math.sin(u * 3.1) * 1.0;
          ramp = stripeAt((sy + 6) / 14.5);
          shade = clamp(keyLight + fold1 + fold2 + weave(x, y), 0, 1);
          // Shoulder seam line
          if (adx > 31 && y < 68 && Math.abs(adx - (34 + (y - 40) * 0.08)) < 1.0) shade -= 0.18;
          // Ambient shadow under collar
          if (y < 52 && adx < 25) shade -= (1 - (y - 29) / 23) * 0.24;
          // Subtle inner side seam AO under armpits
          if (adx > torsoHalfW - 4 && y > 54 && y < 86) shade -= 0.18;
        }
        // Subtle green placket strip under collar
        if (y >= 46 && y <= 68 && adx <= 5.5) {
          ramp = whiteRamp;
          shade = clamp(0.62 - dx * 0.05 + (adx > 4.2 ? -0.25 : 0) + weave(x, y) * 0.5, 0, 1);
          if (y > 65) shade -= 0.18;
        }
        // Small rugby shield emblem on wearer's left chest (right side on screen)
        const ex = dx - 17, ey = y - 61;
        const inShield = Math.abs(ex) <= 5.5 && ey >= -5.5 && ey <= 6.5 && (ey < 1.5 || Math.abs(ex) <= 5.5 - (ey - 1.5) * 1.05);
        if (inShield) {
          const border = Math.abs(ex) > 4.2 || ey < -4.2 || (ey >= 1.5 && Math.abs(ex) > 4.2 - (ey - 1.5) * 1.05);
          ramp = border ? goldRamp : greenRamp;
          shade = border ? clamp(0.62 - ex * 0.05 - ey * 0.06, 0, 1) : clamp(0.48 + (ex < 0 ? 0.14 : -0.06), 0, 1);
        }
        // Subtle white stitch lines along hem
        if (y === Math.round(hemCurve - 5) && (x & 1)) shade += 0.07;

        baseCol[y * N + x] = pick(ramp, clamp(shade, 0, 1), x, y, 0.5);
        baseOcc[y * N + x] = 1;
        zoneMask[y * N + x] = 1;
      }

      if (inSleeve && (!inTorso || (adx > 33 && y < 78))) {
        zone = side < 0 ? 2 : 3;
        const sCross = ((adx - projX) * -sDy + (y - projY) * sDx) / Math.sqrt(sLen2);
        const su = sCross / (sleeveR || 1);
        const keyS = 0.52 - side * 0.16 - su * 0.24 - st * 0.12 + (1 - su * su) * 0.14;
        const crease = Math.sin(st * 13.0) * 0.065;
        const isCuff = st >= 0.87;
        if (isCuff) {
          zone = side < 0 ? 5 : 6;
          ramp = greenRamp;
          const rib = Math.sin(sCross * 1.6) * 0.09;
          shade = clamp(keyS * 0.88 + rib - 0.1, 0, 1);
        } else {
          const sBand = (st * 68 + (1 - su * su) * -2.2) / 14.5;
          ramp = stripeAt(sBand + 0.55);
          shade = clamp(keyS + crease + weave(x, y), 0, 1);
        }
        // Shadow crease where sleeve joins torso armhole
        if (st < 0.09 && adx < 39) shade -= (0.09 - st) * 2.1;
        baseCol[y * N + x] = pick(ramp, clamp(shade, 0, 1), x, y, 0.5);
        baseOcc[y * N + x] = 1;
        zoneMask[y * N + x] = zone;
      }

      // Inner dark collar neck hole
      if (neckBack <= 1.0 && y < 38) {
        const l = clamp(0.32 + (y - 24) * 0.04 - dx * 0.01, 0, 1);
        baseCol[y * N + x] = pick(innerCollar, l, x, y, 0.35);
        baseOcc[y * N + x] = 1;
        zoneMask[y * N + x] = 4;
      }
    }
  }

  // 2. Crisp sturdy white twill collar wings folded down over shoulders
  function drawCollarWing(side) {
    for (let y = 26; y <= 55; y++) {
      for (let x = cx - 26; x <= cx + 26; x++) {
        const lx = (x - cx) * side;
        if (lx < -1 || lx > 25) continue;
        // Outer upper edge from neck (15,27) down to shoulder edge (23,37) -> tip (13,52) -> inner (2,46)
        const topY = 27 + (lx - 15) * 0.55;
        const botY = lx < 13 ? 45 + lx * 0.54 : 52 - (lx - 13) * 1.45;
        const leftEdge = lx > 2 ? 0 : 1;
        const rightEdge = 23 - Math.max(0, y - 35) * 0.62;
        if (y >= topY && y <= botY && lx >= leftEdge && lx <= rightEdge && (lx > 1 || y > 40)) {
          // Skip hollow throat center notch
          if (y < 39 && lx < 12 - (y - 27) * 0.85) continue;
          const l = clamp(0.76 - side * 0.08 - (y - 28) * 0.012 + (lx < 5 ? -0.10 : 0) + weave(x, y) * 0.5, 0, 1);
          const nearEdge = y > botY - 1.6 || lx > rightEdge - 1.5;
          baseCol[y * N + x] = pick(whiteRamp, nearEdge ? l - 0.14 : l, x, y, 0.4);
          baseOcc[y * N + x] = 1;
          zoneMask[y * N + x] = 4;
        }
      }
    }
  }
  // White neckband arc behind throat
  for (let y = 23; y <= 35; y++) {
    for (let x = cx - 18; x <= cx + 18; x++) {
      const u = (x - cx) / 16.5;
      if (Math.abs(u) > 1) continue;
      const top = 25 + u * u * 3.5;
      const bot = top + 5.2;
      if (y >= top && y <= bot) {
        const l = clamp(0.68 - u * 0.16 - (y - top) * 0.06, 0, 1);
        baseCol[y * N + x] = pick(whiteRamp, l, x, y, 0.35);
        baseOcc[y * N + x] = 1;
        zoneMask[y * N + x] = 4;
      }
    }
  }
  drawCollarWing(-1);
  drawCollarWing(1);

  // Two crisp white rubber rugby buttons along placket
  for (const by of [51, 59]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) {
          const l = clamp(0.84 - dx * 0.12 - dy * 0.12, 0, 1);
          baseCol[(by + dy) * N + (cx + dx)] = pick(whiteRamp, l, cx + dx, by + dy, 0.25);
        }
      }
    }
  }

  // Selective internal shadow borders separating collar & sleeves cleanly
  for (let y = 24; y < 142; y++) {
    for (let x = 14; x < 150; x++) {
      const i = y * N + x;
      if (!baseOcc[i]) continue;
      const z = zoneMask[i];
      if (z === 1 && (zoneMask[i - N] === 4 || zoneMask[i - 1] === 4 || zoneMask[i + 1] === 4)) {
        baseCol[i] = hex("#182f27");
      }
    }
  }

  // Precompute tight bounds pixel list? Even simpler: dynamic scanline warp in tight bbox!
  const workCol = new Uint32Array(N * N);
  const workOcc = new Uint8Array(N * N);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) * 2.4;

    workCol.fill(0);
    workOcc.fill(0);
    out.fill(0);

    // Smooth breezy bounce & ripple (inverse map keeps zero holes!)
    for (let y = 18; y <= 148; y++) {
      const wy = (y - 26) / 116; // 0 at collar, 1 at hem
      const edgeFade = Math.max(0, wy);
      // Hem ripples gently, sleeves flap merrily outward
      const hemShiftY = Math.round(bounce * (0.35 + edgeFade * 0.65));
      for (let x = 10; x <= 154; x++) {
        const dx = x - cx;
        const side = dx < 0 ? -1 : 1;
        // Sleeves sway outward and bob slightly out of phase with torso
        const sleeveFactor = clamp((Math.abs(dx) - 34) / 28, 0, 1);
        const sxShift = Math.sin(ph + side * 0.8 + wy * 2.4) * (1.8 * edgeFade + 2.8 * sleeveFactor);
        const syShift = hemShiftY + Math.sin(ph * 2 + Math.abs(dx) * 0.08) * (2.6 * sleeveFactor + 1.8 * edgeFade * (1 - sleeveFactor));
        // Gentle ripple wave near bottom hem
        const hemWave = wy > 0.72 ? Math.sin(dx * 0.14 - ph * 2) * 2.4 * ((wy - 0.72) / 0.28) : 0;

        const srcX = Math.round(x - sxShift);
        const srcY = Math.round(y - syShift - hemWave);
        if (srcX < 12 || srcX > 151 || srcY < 20 || srcY > 144) continue;
        const si = srcY * N + srcX;
        if (baseOcc[si]) {
          const di = y * N + x;
          workCol[di] = baseCol[si];
          workOcc[di] = 1;
        }
      }
    }

    // Add clean 1px hue-shifted outline around transformed jersey + bright subtle cloth shimmer
    for (let y = 16; y <= 150; y++) {
      const waveLight = Math.sin(ph * 2 - y * 0.065) * 0.05;
      for (let x = 8; x <= 156; x++) {
        const i = y * N + x;
        if (workOcc[i]) {
          let c = workCol[i];
          // Crisp light breath ripple along cloth highlights
          if (waveLight > 0.036 && ((x + y) & 3) === 0 && x > 45 && x < 118 && y > 45 && y < 125) {
            const r = Math.min(255, (c & 255) + 12);
            const g = Math.min(255, ((c >> 8) & 255) + 14);
            const b = Math.min(255, ((c >> 16) & 255) + 11);
            c = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
          }
          out[i] = c;
        } else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - N] || workOcc[i + N]) {
          out[i] = y < 44 && Math.abs(x - cx) < 28 ? OUT_WARM : OUT_GREEN;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return striped_rugby_jersey_hi;
}
]);
