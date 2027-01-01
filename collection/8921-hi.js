window.pixelBatch("8921-hi",[
function(){
const fx_fire_ring_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const heatBuf = new Float32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const RAMP = [
    hex("#380e1c"), hex("#5e1422"), hex("#8c1b27"), hex("#bd2626"),
    hex("#df3e20"), hex("#f56218"), hex("#ff881c"), hex("#ffaf26"),
    hex("#ffd03b"), hex("#ffe86b"), hex("#fff6ab"), hex("#ffffe0")
  ];
  const OL_DARK = hex("#260b16");
  const OL_WARM = hex("#45131f");
  const OL_HOT = hex("#611c1e");
  const C_W = RAMP[11], C_Y = RAMP[8], C_O = RAMP[6], C_R = RAMP[4];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }

  const NOISE_W = 64;
  const noiseGrid = new Float32Array(NOISE_W * NOISE_W);
  for (let i = 0; i < noiseGrid.length; i++) noiseGrid[i] = hash2(i % NOISE_W, (i / NOISE_W) | 0);
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) * 64, y1 = ((yi + 1) & 63) * 64;
    const a = noiseGrid[y0 + x0], b = noiseGrid[y0 + x1];
    const c = noiseGrid[y1 + x0], d = noiseGrid[y1 + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Precompute polar lookup table for fast crisp swirling field
  const cx = 82, cy = 84;
  const radLUT = new Float32Array(N * N);
  const angLUT = new Float32Array(N * N);
  const cosLUT = new Float32Array(N * N);
  const sinLUT = new Float32Array(N * N);
  const minB = 12, maxB = 152;
  for (let y = minB; y <= maxB; y++) {
    const dy = (y - cy) / 0.96;
    for (let x = minB; x <= maxB; x++) {
      const dx = (x - cx) / 1.03;
      const idx = y * N + x;
      const r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      radLUT[idx] = r;
      angLUT[idx] = a;
      cosLUT[idx] = Math.cos(a);
      sinLUT[idx] = Math.sin(a);
    }
  }

  function addHeat(x, y, r, val) {
    const x0 = Math.max(4, Math.floor(x - r)), x1 = Math.min(N - 5, Math.ceil(x + r));
    const y0 = Math.max(4, Math.floor(y - r)), y1 = Math.min(N - 5, Math.ceil(y + r));
    const invR = 1 / r;
    for (let py = y0; py <= y1; py++) {
      const dy = py - y, row = py * N;
      for (let px = x0; px <= x1; px++) {
        const dx = px - x;
        const d2 = dx * dx + dy * dy;
        if (d2 >= r * r) continue;
        const fall = 1 - Math.sqrt(d2) * invR;
        const v = val * fall;
        if (v > heatBuf[row + px]) heatBuf[row + px] = v;
      }
    }
  }

  function putPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= N - 6 && iy <= N - 6) buf[iy * N + ix] = c;
  }

  function drawEmber(x, y, vx, vy, len, hotCol, trailCol) {
    const steps = Math.max(1, Math.ceil(len));
    for (let i = steps; i >= 0; i--) {
      const u = i / steps;
      const px = Math.round(x - vx * u * len);
      const py = Math.round(y - vy * u * len);
      if (px < 6 || py < 6 || px > N - 7 || py > N - 7) continue;
      buf[py * N + px] = u < 0.35 ? hotCol : trailCol;
      if (i === 0 && len >= 2.2) {
        putPx(px + 1, py, trailCol);
        putPx(px - 1, py, trailCol);
        putPx(px, py - 1, hotCol);
        putPx(px, py + 1, trailCol);
      }
    }
  }

  const EMBER_SEEDS = [];
  for (let i = 0; i < 20; i++) {
    EMBER_SEEDS.push({
      a: (i / 20) * Math.PI * 2 + (i % 3) * 0.19,
      o: (i * 0.37) % 1,
      d0: i % 5 === 0 ? 15 : 46 + (i % 3) * 4,
      d1: i % 5 === 0 ? 27 : 63 + (i % 4) * 3,
      sz: 1.5 + (i % 3) * 1.1,
      sp: i % 2 === 0 ? 1 : 2
    });
  }

  function render(f) {
    heatBuf.fill(0);
    buf.fill(0);
    const phase = (f / P) * Math.PI * 2;
    const cp = Math.cos(phase) * 0.9, sp = Math.sin(phase) * 0.9;

    // Swirling core fire torus field
    for (let y = 16; y <= 148; y++) {
      const row = y * N;
      for (let x = 14; x <= 150; x++) {
        const idx = row + x;
        const r = radLUT[idx];
        if (r < 20 || r > 66) continue;
        const a = angLUT[idx];
        const sw = a - phase * 2 + r * 0.042;
        const nx = cosLUT[idx] * 1.6 + cp + r * 0.055;
        const ny = sinLUT[idx] * 1.6 + sp + r * 0.055;
        const turb = vnoise(nx * 2.2, ny * 2.2) - 0.5;
        const fine = (x + y) & 1 ? vnoise(nx * 5.0 + 3, ny * 5.0 - 2) - 0.5 : turb * 0.5;

        const w1 = Math.sin(sw * 6 + turb * 2.4);
        const w2 = Math.cos(sw * 10 - phase + r * 0.07 + fine * 1.6);
        const outerR = 54.0 + Math.max(0, w1) * 7.8 + w2 * 3.0 + turb * 6.5;
        const innerR = 26.8 - Math.sin(sw * 6 + 0.9) * 3.6 + Math.cos(a * 4 - phase) * 1.8 + turb * 3.2;

        if (r > outerR || r < innerR) continue;
        const band = (r - innerR) / (outerR - innerR);
        // Incandescent core slightly inside the ring thickness
        const ridge = 1 - Math.abs(band - 0.34) * 1.52;
        const curl = (w1 * 0.24 + w2 * 0.14) * (1 - band * 0.38) + fine * 0.16;
        let h = ridge + curl + (1 - band) * 0.18;
        // Hollow rim scorching so inner donut has crisp depth
        if (band < 0.13) h *= band / 0.13 * 0.85 + 0.15;
        if (h > 0.05) heatBuf[idx] = h > 1.15 ? 1.15 : h;
      }
    }

    // Ten sculpted licking flame tongues wrapping tangentially
    const tongues = 10;
    for (let i = 0; i < tongues; i++) {
      const baseA = (i / tongues) * Math.PI * 2 + phase * 1.0;
      const sway = Math.sin(phase * 2 + i * 1.73) * 0.14;
      const major = i % 2 === 0;
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const ang = baseA + u * (major ? 0.86 : 0.64) + sway * u * u;
        const rad = 40.0 + u * (major ? 22.0 : 16.5) + Math.sin(u * Math.PI * 1.3) * 3.0;
        const px = cx + Math.cos(ang) * rad * 1.03;
        const py = cy + Math.sin(ang) * rad * 0.96;
        const r = (1 - u * 0.82) * (major ? 10.6 : 8.2);
        if (r < 1.2) continue;
        const val = (1 - u * 0.68) * (major ? 1.12 : 0.96);
        addHeat(px, py, r, val);
      }
    }

    // Map heat field into 12-step blackbody ramp with Bayer dithering
    for (let y = 10; y <= 154; y++) {
      const row = y * N;
      const bRow = (y & 3) * 4;
      for (let x = 10; x <= 154; x++) {
        const idx = row + x;
        const h = heatBuf[idx];
        if (h <= 0.06) continue;
        const b = (BAYER[bRow + (x & 3)] - 7.5) * (1 / 16) * 0.085;
        let k = Math.floor((h + b) * (RAMP.length - 1));
        if (k < 0) k = 0;
        if (k >= RAMP.length) k = RAMP.length - 1;
        buf[idx] = RAMP[k];
      }
    }

    // High-speed incandescent motion ribbons racing inside the ring
    for (let k = 0; k < 5; k++) {
      const a0 = k * (Math.PI * 2 / 5) + phase * 1.0;
      for (let j = 0; j < 28; j++) {
        const u = j / 27;
        const a = a0 + u * 0.78;
        const r = 36.0 + u * 6.5 + Math.sin(u * Math.PI) * 1.8;
        const px = cx + Math.cos(a) * r * 1.03;
        const py = cy + Math.sin(a) * r * 0.96;
        putPx(px, py, u > 0.25 && u < 0.75 ? C_W : C_Y);
        if (u > 0.15 && u < 0.85) {
          putPx(px + Math.cos(a) * 1.2, py + Math.sin(a) * 1.2, RAMP[9]);
        }
      }
    }

    // Inner hollow rim ember crescent reinforcing deep ring volume
    for (let y = 50; y <= 118; y++) {
      const row = y * N;
      for (let x = 48; x <= 116; x++) {
        const idx = row + x;
        if (!buf[idx]) continue;
        const r = radLUT[idx];
        if (r >= 22 && r < 27.5) {
          buf[idx] = r < 24.4 ? RAMP[0] : r < 26.0 ? RAMP[1] : RAMP[2];
        }
      }
    }

    // Flying sparks with incandescent heads and cooling orange tails
    for (let i = 0; i < EMBER_SEEDS.length; i++) {
      const e = EMBER_SEEDS[i];
      const u = ((f / P) * e.sp + e.o) % 1;
      const rad = e.d0 + (e.d1 - e.d0) * u;
      const ang = e.a + u * 0.72 + phase * 0.2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const px = cx + ca * rad * 1.02;
      const py = cy + sa * rad * 0.96;
      const tx = -sa * 0.65 + ca * 0.75;
      const ty = ca * 0.65 + sa * 0.75;
      const hot = u < 0.45 ? C_W : C_Y;
      const tail = u < 0.6 ? C_O : C_R;
      drawEmber(px, py, tx, ty, e.sz * (1.2 - u * 0.5), hot, tail);
    }

    // Selective dark crimson-plum outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) {
          const r = radLUT[i];
          out[i] = r < 30 ? OL_DARK : (y < 60 && x < 90 ? OL_HOT : OL_WARM);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_fire_ring_hi;
},
function(){
const fx_ice_shards_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    olD: hex("#132245"),
    olM: hex("#1e3d73"),
    n0: hex("#1b3f82"),
    n1: hex("#265da6"),
    b0: hex("#3280cc"),
    b1: hex("#4aa6e8"),
    c0: hex("#72ccf7"),
    c1: hex("#a6e6ff"),
    p0: hex("#d1f5ff"),
    p1: hex("#ebfcff"),
    w: hex("#ffffff")
  };
  const RAMP = [C.n0, C.n1, C.b0, C.b1, C.c0, C.c1, C.p0, C.p1, C.w];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) buf[iy * N + ix] = c;
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function tri(ax, ay, bx, by, cx, cy, colFn) {
    const minX = Math.max(6, Math.floor(Math.min(ax, bx, cx)));
    const maxX = Math.min(N - 7, Math.ceil(Math.max(ax, bx, cx)));
    const minY = Math.max(6, Math.floor(Math.min(ay, by, cy)));
    const maxY = Math.min(N - 7, Math.ceil(Math.max(ay, by, cy)));
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      const row = y * N;
      const bRow = (y & 3) * 4;
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / den;
        const w2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / den;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.015 && w2 >= -0.015 && w3 >= -0.015) {
          if (typeof colFn === "number") buf[row + x] = colFn;
          else {
            const l = colFn(w1, w2, w3, x, y);
            const b = (BAYER[bRow + (x & 3)] - 7.5) * (1 / 16) * 0.14;
            let k = Math.floor((l + b) * (RAMP.length - 1));
            k = k < 0 ? 0 : k >= RAMP.length ? RAMP.length - 1 : k;
            buf[row + x] = RAMP[k];
          }
        }
      }
    }
  }

  function shadeFacet(baseL, tipBright) {
    return (w1, w2, w3) => baseL + w1 * tipBright - w3 * 0.12;
  }

  // Faceted elongated crystal shard with crisp refractive internal veins
  function drawShard(cx, cy, ang, len, wid, spin) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const ridgeShift = Math.sin(spin) * wid * 0.36;
    const tipX = cx + ca * len, tipY = cy + sa * len;
    const tailX = cx - ca * (len * 0.48), tailY = cy - sa * (len * 0.48);
    const waist = len * 0.14;
    const lx = cx + nx * wid + ca * waist, ly = cy + ny * wid + sa * waist;
    const rx = cx - nx * wid + ca * waist, ry = cy - ny * wid + sa * waist;
    const mx = cx + nx * ridgeShift + ca * (waist * 0.55);
    const my = cy + ny * ridgeShift + sa * (waist * 0.55);

    const nL = -nx * 0.52 - ny * 0.85;
    const baseL = Math.max(0.22, Math.min(0.88, 0.56 + nL * 0.36));
    const baseR = Math.max(0.10, Math.min(0.76, 0.42 - nL * 0.36));

    // Upper bevel facets (brighter toward tip)
    tri(tipX, tipY, lx, ly, mx, my, shadeFacet(baseL + 0.14, 0.28));
    tri(tipX, tipY, mx, my, rx, ry, shadeFacet(baseR + 0.08, 0.22));
    // Tail facets (deeper icy sapphire refraction)
    tri(tailX, tailY, mx, my, lx, ly, shadeFacet(baseL - 0.12, -0.10));
    tri(tailX, tailY, rx, ry, mx, my, shadeFacet(baseR - 0.18, -0.14));

    // Crisp specular ridge lines
    seg(tipX, tipY, mx, my, C.w);
    seg(mx, my, tailX, tailY, nL > 0 ? C.p0 : C.b1);
    seg(lx, ly, tipX, tipY, nL > 0 ? C.w : C.c0);
    seg(rx, ry, tipX, tipY, nL > 0 ? C.b1 : C.w);
    seg(lx, ly, mx, my, nL > 0 ? C.p1 : C.n1);
    seg(rx, ry, mx, my, nL > 0 ? C.n1 : C.p1);
    put(tipX, tipY, C.w);
  }

  // Intricate 6-point central ice crystal rosette with side crystal barbs & hex core
  function drawRosette(cx, cy, rOuter, rot) {
    for (let i = 0; i < 6; i++) {
      const a = rot + i * (Math.PI / 3);
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = -sa, ny = ca;
      const lit = (-nx * 0.55 - ny * 0.83) > -0.05;

      // Lateral crystalline barbs off each primary arm
      const bPos = rOuter * 0.56;
      const bLen = rOuter * 0.36;
      for (const side of [-1, 1]) {
        const ba = a + side * 0.92;
        const bc = Math.cos(ba), bs = Math.sin(ba);
        const ox = cx + ca * bPos, oy = cy + sa * bPos;
        const tx = ox + bc * bLen, ty = oy + bs * bLen;
        const wx = ox + ca * 3.8 + nx * side * 1.4, wy = oy + sa * 3.8 + ny * side * 1.4;
        const vx = ox - ca * 3.8 + nx * side * 1.4, vy = oy - sa * 3.8 + ny * side * 1.4;
        tri(tx, ty, wx, wy, ox, oy, shadeFacet(side < 0 ? (lit ? 0.82 : 0.55) : (lit ? 0.62 : 0.36), 0.2));
        tri(tx, ty, ox, oy, vx, vy, shadeFacet(side < 0 ? 0.45 : 0.28, 0.14));
        seg(ox, oy, tx, ty, C.w);
      }

      // Main sculpted spear arm
      const tipX = cx + ca * rOuter, tipY = cy + sa * rOuter;
      const sh = rOuter * 0.30;
      const sw = rOuter * 0.24;
      const lx = cx + nx * sw + ca * sh, ly = cy + ny * sw + sa * sh;
      const rx = cx - nx * sw + ca * sh, ry = cy - ny * sw + sa * sh;
      tri(tipX, tipY, lx, ly, cx, cy, shadeFacet(lit ? 0.72 : 0.42, 0.28));
      tri(tipX, tipY, cx, cy, rx, ry, shadeFacet(lit ? 0.52 : 0.24, 0.20));
      seg(cx, cy, tipX, tipY, C.w);
      seg(lx, ly, tipX, tipY, lit ? C.p1 : C.c0);
      seg(rx, ry, tipX, tipY, lit ? C.b1 : C.p1);
    }

    // Faceted inner hexagonal prism gem
    const ir = rOuter * 0.44;
    const mr = rOuter * 0.22;
    for (let i = 0; i < 6; i++) {
      const a0 = rot + i * Math.PI / 3;
      const a1 = a0 + Math.PI / 3;
      const am = (a0 + a1) * 0.5;
      const lBase = 0.55 + (-Math.cos(am) * 0.5 - Math.sin(am) * 0.85) * 0.35;
      const p0x = cx + Math.cos(a0) * ir, p0y = cy + Math.sin(a0) * ir;
      const p1x = cx + Math.cos(a1) * ir, p1y = cy + Math.sin(a1) * ir;
      const q0x = cx + Math.cos(a0) * mr, q0y = cy + Math.sin(a0) * mr;
      const q1x = cx + Math.cos(a1) * mr, q1y = cy + Math.sin(a1) * mr;
      tri(p0x, p0y, p1x, p1y, q1x, q1y, shadeFacet(lBase, 0.1));
      tri(p0x, p0y, q1x, q1y, q0x, q0y, shadeFacet(lBase + 0.08, 0.1));
      tri(cx, cy, q0x, q0y, q1x, q1y, shadeFacet(lBase + 0.22, 0.15));
      seg(p0x, p0y, p1x, p1y, C.p1);
      seg(q0x, q0y, q1x, q1y, C.w);
    }
    put(cx, cy, C.w); put(cx - 1, cy - 1, C.w); put(cx + 1, cy, C.p1); put(cx, cy + 1, C.p0);
  }

  function sparkle(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    const rr = Math.round(r);
    if (rr < 1) return;
    put(ix, iy, C.w);
    for (let k = 1; k <= rr; k++) {
      const c = k >= rr - 1 ? C.p0 : C.w;
      put(ix - k, iy, c); put(ix + k, iy, c);
      put(ix, iy - k, c); put(ix, iy + k, c);
    }
    if (rr >= 3) {
      put(ix - 1, iy - 1, C.w); put(ix + 1, iy - 1, C.p1);
      put(ix - 1, iy + 1, C.p1); put(ix + 1, iy + 1, C.c1);
      put(ix - 2, iy - 2, C.c0); put(ix + 2, iy - 2, C.c0);
      put(ix - 2, iy + 2, C.b1); put(ix + 2, iy + 2, C.b1);
    }
  }

  const SHARDS = [];
  for (let i = 0; i < 12; i++) {
    const even = i % 2 === 0;
    SHARDS.push({
      a: (i / 12) * Math.PI * 2,
      phase: (i * 0.17) % 1,
      base: even ? 40 : 48,
      amp: even ? 7.5 : 6.0,
      len: even ? 20.5 : 14.5,
      wid: even ? 7.4 : 5.4,
      spinSp: even ? 1 : -1
    });
  }

  const GLINTS = [
    { a: 0.25, r: 58, at: 0, s: 5 },
    { a: 1.32, r: 62, at: 12, s: 4 },
    { a: 2.38, r: 56, at: 24, s: 5 },
    { a: 3.45, r: 60, at: 36, s: 4 },
    { a: 4.52, r: 57, at: 8, s: 5 },
    { a: 5.58, r: 61, at: 28, s: 4 },
    { a: 0.78, r: 30, at: 18, s: 3 },
    { a: 3.92, r: 31, at: 40, s: 3 }
  ];

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const cx = 82, cy = 82;

    // Broken dotted frost aura ring hinting swirling blizzard air
    const ringR = 40.5 + Math.sin(t) * 2.5;
    for (let i = 0; i < 48; i++) {
      const a = t * 0.5 + (i / 48) * Math.PI * 2;
      if (i % 3 !== 2) {
        const rx = cx + Math.cos(a) * ringR;
        const ry = cy + Math.sin(a) * ringR;
        put(rx, ry, i % 3 === 0 ? C.p0 : C.c1);
        if (i % 6 === 0) {
          put(rx + Math.cos(a) * 2, ry + Math.sin(a) * 2, C.w);
        }
      }
    }
    const ring2 = 52.0 - Math.sin(t) * 2.0;
    for (let i = 0; i < 36; i++) {
      const a = -t * 0.5 + (i / 36) * Math.PI * 2;
      if (i % 4 === 0) put(cx + Math.cos(a) * ring2, cy + Math.sin(a) * ring2, C.c0);
    }

    // 12 orbiting faceted ice shards with crisp spin and radial pulse
    for (let i = 0; i < SHARDS.length; i++) {
      const s = SHARDS[i];
      const u = Math.sin(t + s.phase * Math.PI * 2);
      const dist = s.base + u * s.amp;
      const ang = s.a + t * 0.25;
      const sx = cx + Math.cos(ang) * dist;
      const sy = cy + Math.sin(ang) * dist;
      const sc = 0.90 + 0.14 * Math.cos(t + s.phase * Math.PI * 2);
      drawShard(sx, sy, ang + Math.sin(t + i * 0.9) * 0.16, s.len * sc, s.wid * sc, t * s.spinSp + i);
    }

    // Fine flying frost splinters drifting radially
    for (let i = 0; i < 16; i++) {
      const u = (f / P + i * 0.0625) % 1;
      const a = i * 2.39996 + t * 0.25;
      const dist = 28 + u * 34;
      const px = cx + Math.cos(a) * dist;
      const py = cy + Math.sin(a) * dist;
      put(px, py, u < 0.5 ? C.w : C.c1);
      if (u < 0.6) put(px - Math.cos(a) * 1.4, py - Math.sin(a) * 1.4, C.b1);
    }

    // Central rotating six-branch ice crystal rosette
    const coreR = 29.0 + Math.sin(t * 2) * 2.1;
    drawRosette(cx, cy, coreR, t * 0.5 + Math.PI / 6);

    // Twinkling diamond dust cross-stars
    for (let i = 0; i < GLINTS.length; i++) {
      const g = GLINTS[i];
      const dt = (f - g.at + P) % P;
      if (dt < 12) {
        const k = Math.sin((dt / 12) * Math.PI);
        const rr = Math.round(k * g.s);
        if (rr >= 1) sparkle(cx + Math.cos(g.a + t * 0.25) * g.r, cy + Math.sin(g.a + t * 0.25) * g.r, rr);
      }
    }

    // Selective crisp sapphire-navy outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = (y < 76 && x < 88) ? C.olM : C.olD;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_ice_shards_hi;
},
function(){
const fx_thunder_bolt_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#191233"),
    olC: hex("#22264a"),
    c0: hex("#2c3059"),
    c1: hex("#454b7a"),
    c2: hex("#666fa1"),
    c3: hex("#949ec9"),
    c4: hex("#c5cde8"),
    b0: hex("#2878d9"),
    b1: hex("#57bdff"),
    b2: hex("#b5eaff"),
    o0: hex("#e36b1c"),
    g0: hex("#ffa81f"),
    y0: hex("#ffda38"),
    y1: hex("#fff185"),
    w: hex("#ffffff")
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) buf[iy * N + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const r2 = r * r;
    const x0 = Math.max(6, Math.floor(cx - r)), x1 = Math.min(N - 7, Math.ceil(cx + r));
    const y0 = Math.max(6, Math.floor(cy - r)), y1 = Math.min(N - 7, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) buf[row + x] = c;
      }
    }
  }

  function cloudPuff(cx, cy, r, litBoost) {
    const r2 = r * r;
    const x0 = Math.max(8, Math.floor(cx - r)), x1 = Math.min(N - 9, Math.ceil(cx + r));
    const y0 = Math.max(8, Math.floor(cy - r)), y1 = Math.min(N - 9, Math.ceil(cy + r));
    const ramp = [C.c0, C.c1, C.c2, C.c3, C.c4];
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / r, row = y * N, bRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        let l = 0.25 + (-0.35 * dx - 0.58 * dy + 0.52 * nz) * 0.65 + litBoost;
        // Underbelly rim light from lightning strike directly below
        if (dy > 0.35 && Math.abs(x - 82) < 32) {
          buf[row + x] = Math.abs(x - 82) < 16 && dy > 0.58 ? C.y1 : (Math.abs(x - 82) < 24 && dy > 0.5 ? C.b1 : C.c3);
          continue;
        }
        const b = (BAYER[bRow + (x & 3)] - 7.5) * (1 / 16) * 0.16;
        let k = Math.floor((l + b) * (ramp.length - 1));
        k = k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k;
        buf[row + x] = ramp[k];
      }
    }
  }

  function taperedBolt(pts, r0, r1, c) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const u0 = s / (pts.length - 1), u1 = (s + 1) / (pts.length - 1);
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= steps; i++) {
        const k = i / steps;
        const r = r0 + (r1 - r0) * (u0 + (u1 - u0) * k);
        disc(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, r, c);
      }
    }
  }

  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(6, Math.round(xs[i])), xb = Math.min(N - 7, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) buf[y * N + x] = c;
      }
    }
  }

  const SPARKS = [];
  for (let i = 0; i < 16; i++) {
    SPARKS.push({
      vx: (i % 2 === 0 ? -1 : 1) * (18 + (i % 5) * 9),
      h: 22 + (i % 4) * 11,
      o: (i * 0.19) % 1,
      cyan: i % 3 === 0
    });
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const jA = Math.round(Math.sin(f * 2.1) * 4.5 + Math.cos(f * 1.3) * 1.5);
    const jB = Math.round(Math.cos(f * 2.7) * 4.2 - Math.sin(f * 1.7) * 1.8);
    const pulse = (f % 6 === 0 || f % 8 === 3) ? 1 : 0;

    // 1. Impact ground shockwave burst & concentric electrical rings at y=126
    const ix = 82, iy = 126;
    const ringK = (f % 16) / 16;
    const ringRX = 22 + ringK * 38;
    const ringRY = 6 + ringK * 11;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2 + ringK * 0.4;
      if (i % 3 === 0) continue;
      put(ix + Math.cos(a) * ringRX, iy + Math.sin(a) * ringRY, ringK < 0.45 ? C.y1 : (i % 2 ? C.b1 : C.g0));
    }

    const burst = 29 + Math.sin(t * 4) * 4.5 + pulse * 4;
    const spikes = 12;
    const makeStar = (sx, sy, mO, mI, rot) => {
      const p = [];
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 + rot;
        const r = (i % 2 === 0 ? burst * mO * (i % 4 === 0 ? 1.24 : 0.94) : burst * mI);
        p.push([sx + Math.cos(a) * r * 1.38, sy + Math.sin(a) * r * 0.46]);
      }
      return p;
    };
    poly(makeStar(ix, iy, 1.15, 0.46, (f % 4) * 0.08), pulse ? C.o0 : C.g0);
    poly(makeStar(ix, iy - 1, 0.92, 0.36, (f % 4) * 0.08), C.y0);
    poly(makeStar(ix, iy - 1, 0.65, 0.25, (f % 4) * 0.08 + 0.05), C.y1);

    disc(ix, iy - 3, 12.5 + pulse * 2, C.y1);
    disc(ix, iy - 3, 7.6 + pulse, C.w);

    // 2. Sculpted storm thunderhead cloud at top
    cloudPuff(51, 34, 15, -0.05);
    cloudPuff(113, 34, 15, -0.06);
    cloudPuff(66, 27, 17, 0.06);
    cloudPuff(98, 28, 17, 0.02);
    cloudPuff(82, 23, 19, 0.12);
    cloudPuff(72, 34, 15, -0.04);
    cloudPuff(92, 34, 15, -0.04);
    // Electric discharge pocket glowing underneath the cloud
    disc(82, 39, 13.5 + pulse * 1.8, pulse ? C.b1 : C.g0);
    disc(82, 39, 9.5 + pulse, C.y1);
    disc(82, 39, 5.5, C.w);

    // 3. Main dramatic lightning shaft from cloud to ground impact
    const mainPts = [
      [82, 38],
      [66 + jA, 56],
      [96 + jB, 68],
      [67 - jA, 90],
      [97 + jA, 102],
      [80 + jB, 124]
    ];
    taperedBolt(mainPts, 12.2, 9.0, pulse ? C.b0 : C.o0);
    taperedBolt(mainPts, 9.6, 7.0, pulse ? C.b1 : C.g0);
    taperedBolt(mainPts, 7.2, 5.0, C.y0);
    taperedBolt(mainPts, 4.6, 3.2, C.y1);
    taperedBolt(mainPts, 2.4, 1.8, C.w);

    // Secondary jagged snapping side branches (crisp zigzags)
    const branchL1 = [[69 + jA, 56], [53, 63 + jB], [46, 73 - jA], [32, 79], [23, 90]];
    const branchL2 = [[70 - jA, 89], [52, 97], [45, 108 + jB], [31, 117]];
    const branchR1 = [[94 + jB, 67], [111, 72 + jA], [119, 85], [132, 91], [140, 103]];
    const branchR2 = [[96 + jA, 101], [112, 106], [122, 116 - jB], [135, 121]];

    if (f % 12 < 7) {
      taperedBolt(branchL1, 4.6, 1.4, C.b1);
      taperedBolt(branchL1, 2.2, 0.8, C.w);
    } else {
      taperedBolt(branchL2, 4.2, 1.3, C.g0);
      taperedBolt(branchL2, 2.1, 0.8, C.w);
    }
    if ((f + 6) % 12 < 7) {
      taperedBolt(branchR1, 4.6, 1.4, C.b1);
      taperedBolt(branchR1, 2.2, 0.8, C.w);
    } else {
      taperedBolt(branchR2, 4.2, 1.3, C.g0);
      taperedBolt(branchR2, 2.1, 0.8, C.w);
    }

    // Small crackling discharge arcs floating near shaft edges
    if (f % 4 !== 0) {
      const a1 = [[47 + jA, 48], [39, 55], [43, 61]];
      taperedBolt(a1, 1.8, 1.0, C.b1);
      taperedBolt(a1, 0.9, 0.5, C.w);
    }
    if ((f + 2) % 4 !== 0) {
      const a2 = [[116 + jB, 49], [125, 56], [120, 63]];
      taperedBolt(a2, 1.8, 1.0, C.y0);
      taperedBolt(a2, 0.9, 0.5, C.w);
    }

    // 4. Bouncing electric impact sparks with streaks
    for (let i = 0; i < SPARKS.length; i++) {
      const s = SPARKS[i];
      const u = (f / P + s.o) % 1;
      const sx = ix + s.vx * u;
      const sy = iy - Math.sin(u * Math.PI) * s.h - 4;
      const cA = s.cyan ? C.b1 : C.g0;
      const cB = u < 0.6 ? C.w : C.y1;
      disc(sx, sy, u < 0.7 ? 2.1 : 1.3, cA);
      put(sx, sy, cB);
      put(sx - Math.sign(s.vx) * 2, sy + 1, s.cyan ? C.b2 : C.y0);
      if (u < 0.5) put(sx, sy - 2, C.w);
    }

    // Re-emphasize hot strike entry core
    disc(82, 39, 4.2, C.w);

    // Selective deep indigo outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = y < 44 ? C.olC : C.ol;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_thunder_bolt_hi;
},
function(){
const fx_wind_spiral_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#0e3633"),
    olL: hex("#175247"),
    e0: hex("#14705e"),
    e1: hex("#1f9e7e"),
    e2: hex("#39cc9a"),
    e3: hex("#72ebb8"),
    e4: hex("#b5fcdb"),
    e5: hex("#e8fff4"),
    w: hex("#ffffff"),
    l0: hex("#1f5e24"),
    l1: hex("#349132"),
    l2: hex("#63c442"),
    l3: hex("#a5eb65"),
    l4: hex("#dbffab")
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) buf[iy * N + ix] = c;
  }

  function shadedTube(cx, cy, r, isFront, streakPhase) {
    if (r < 0.7) return;
    const x0 = Math.max(6, Math.floor(cx - r)), x1 = Math.min(N - 7, Math.ceil(cx + r));
    const y0 = Math.max(6, Math.floor(cy - r)), y1 = Math.min(N - 7, Math.ceil(cy + r));
    const ramp = isFront ? [C.e0, C.e1, C.e2, C.e3, C.e4, C.e5, C.w] : [C.e0, C.e1, C.e2, C.e3];
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / r, row = y * N, bRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        // Ribbed wind streak modulation along ribbon thickness
        const rib = Math.sin(dy * 5.2 + streakPhase * 0.4) * 0.14;
        const nz = Math.sqrt(1 - d2);
        let l = 0.34 + (-0.28 * dx - 0.62 * dy + 0.44 * nz) * 0.62 + rib;
        if (!isFront) l *= 0.85;
        const b = (BAYER[bRow + (x & 3)] - 7.5) * (1 / 16) * 0.12;
        let k = Math.floor((l + b) * (ramp.length - 1));
        k = k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k;
        buf[row + x] = ramp[k];
      }
    }
  }

  function drawLeaf(cx, cy, ang, scale, tilt) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const L = 10.5 * scale;
    const W = (2.6 + 2.8 * Math.abs(Math.cos(tilt))) * scale;
    const backSide = Math.cos(tilt) < 0;

    for (let u = -L; u <= L; u += 0.65) {
      const f = u / L;
      const hw = Math.max(0, W * (1 - f * f) * (f > 0.2 ? 0.92 : 1.05));
      for (let v = -hw; v <= hw; v += 0.65) {
        const px = cx + ca * u + nx * v;
        const py = cy + sa * u + ny * v;
        let c;
        const vein = Math.abs(v) < 0.7 || (Math.abs((u + Math.abs(v) * 1.4) % 4.0) < 0.6 && Math.abs(v) > 1.0);
        if (backSide) {
          c = vein ? C.l2 : (v < 0 ? C.l1 : C.l0);
        } else {
          if (Math.abs(v) < 0.65) c = f > 0.3 ? C.l1 : C.l4;
          else if (vein) c = C.l1;
          else if (v < 0) c = f < 0.1 ? C.l4 : C.l3;
          else c = f < 0.2 ? C.l2 : C.l1;
        }
        put(px, py, c);
      }
    }
    // Tiny pointed stem
    put(cx - ca * (L + 1.4), cy - sa * (L + 1.4), C.l0);
    put(cx - ca * (L + 2.4), cy - sa * (L + 2.4) + 0.5, C.l0);
  }

  function drawRibbon(phase, angOff, frontPass, radScale, thickScale, turns) {
    const steps = 260;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const y = 140 - u * 106;
      const sway = Math.sin(u * 4.2 - phase) * 3.8 * u;
      const rad = (11 + Math.pow(u, 0.88) * 40.5) * radScale;
      const ang = u * Math.PI * 2 * turns - phase + angOff;
      const s = Math.sin(ang);
      if ((s >= 0) !== frontPass) continue;

      const x = 82 + sway + Math.cos(ang) * rad;
      const taper = Math.sin(u * Math.PI);
      const r = (1.6 + Math.pow(taper, 0.8) * 4.4) * thickScale;
      shadedTube(x, y, r, frontPass, u * 14 - phase * 2);
    }
  }

  const LEAVES = [
    { o: 0.00, a: 0.20, sc: 1.00, sp: 1 },
    { o: 0.13, a: 1.85, sc: 0.82, sp: 1 },
    { o: 0.26, a: 3.40, sc: 0.96, sp: 1 },
    { o: 0.39, a: 4.95, sc: 0.78, sp: 1 },
    { o: 0.52, a: 0.95, sc: 1.04, sp: 1 },
    { o: 0.65, a: 2.65, sc: 0.84, sp: 1 },
    { o: 0.78, a: 4.25, sc: 0.92, sp: 1 },
    { o: 0.90, a: 5.70, sc: 0.80, sp: 1 }
  ];

  function render(f) {
    buf.fill(0);
    const phase = (f / P) * Math.PI * 2;
    const cx = 82;

    // 1. Back half of helical wind ribbons
    drawRibbon(phase, 0, false, 1.00, 0.95, 2.25);
    drawRibbon(phase, Math.PI, false, 0.84, 0.74, 2.0);
    drawRibbon(phase, Math.PI * 0.55, false, 0.66, 0.48, 2.5);

    // 2. Back fluttering leaves orbiting up funnel
    for (let i = 0; i < LEAVES.length; i++) {
      const lf = LEAVES[i];
      const u = (f / P + lf.o) % 1;
      const ang = u * Math.PI * 4 - phase + lf.a;
      if (Math.sin(ang) >= 0) continue;
      const rad = 14 + u * 41 + 6;
      const lx = cx + Math.cos(ang) * rad;
      const ly = 136 - u * 102;
      drawLeaf(lx, ly, ang * 0.7 + Math.sin(phase + i) * 0.6, lf.sc * (0.8 + u * 0.25), phase * 2 + i * 1.1);
    }

    // 3. Soft swirling vertical breeze core highlights
    for (let k = 0; k < 3; k++) {
      const a0 = k * (Math.PI * 2 / 3) + phase;
      for (let j = 0; j < 26; j++) {
        const u = j / 25;
        const y = 128 - u * 88;
        const rad = 8 + u * 19;
        const a = a0 + u * 4.5;
        if (Math.sin(a) > 0.1) {
          put(cx + Math.cos(a) * rad, y, u > 0.3 && u < 0.75 ? C.e5 : C.e3);
          put(cx + Math.cos(a) * rad + 1, y, C.e4);
        }
      }
    }

    // 4. Crisp front emerald & white sculpted wind ribbons
    drawRibbon(phase, 0, true, 1.00, 1.12, 2.25);
    drawRibbon(phase, Math.PI, true, 0.84, 0.86, 2.0);
    drawRibbon(phase, Math.PI * 0.55, true, 0.68, 0.56, 2.5);

    // 5. Sweeping gust arcs curving gracefully off the upper vortex rim
    for (let k = 0; k < 3; k++) {
      const a0 = phase + k * (Math.PI * 2 / 3) + 0.3;
      for (let j = 0; j < 32; j++) {
        const u = j / 31;
        const a = a0 + u * 1.18;
        const rad = 28 + u * 21;
        const px = cx + Math.cos(a) * rad;
        const py = 41 + Math.sin(a) * 10.5 - u * 4.0;
        const th = Math.sin(u * Math.PI) * 1.8 + 0.5;
        shadedTube(px, py, th, true, u * 10 - phase * 2);
      }
    }

    // 6. Foreground spinning leaves with bright sunlit veins
    for (let i = 0; i < LEAVES.length; i++) {
      const lf = LEAVES[i];
      const u = (f / P + lf.o) % 1;
      const ang = u * Math.PI * 4 - phase + lf.a;
      if (Math.sin(ang) < 0) continue;
      const rad = 14 + u * 41 + 6;
      const lx = cx + Math.cos(ang) * rad;
      const ly = 136 - u * 102;
      drawLeaf(lx, ly, ang * 0.6 + Math.sin(phase + i) * 0.5, lf.sc * (0.85 + u * 0.28), phase * 2 + i * 1.1);
    }

    // 7. Sparkling airy wind motes rising along outer spiral
    for (let i = 0; i < 14; i++) {
      const u = (f / P + i * 0.071) % 1;
      const a = u * Math.PI * 5 - phase + i * 0.9;
      const rad = 18 + u * 46;
      const mx = cx + Math.cos(a) * rad;
      const my = 134 - u * 100;
      put(mx, my, C.w);
      if (i % 2 === 0) put(mx + 1, my, C.e4);
    }

    // Selective dark teal outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = y < 56 ? C.olL : C.ol;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_wind_spiral_hi;
},
function(){
const fx_dust_puff_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const RAMP = [
    hex("#6b6380"), hex("#87809e"), hex("#a49fb8"), hex("#bfc0d4"),
    hex("#d8dae8"), hex("#eceef7"), hex("#f7f9ff"), hex("#ffffff")
  ];
  const OL_D = hex("#31283d");
  const OL_M = hex("#4d445c");
  const C_D = hex("#655d78");
  const C_S = hex("#9994ad");
  const C_PEB = hex("#7e6d68");
  const C_PEBL = hex("#b0a096");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }

  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) buf[iy * N + ix] = c;
  }

  function puff(cx, cy, r, bias) {
    if (r < 1.0) return;
    const r2 = r * r;
    const x0 = Math.max(6, Math.floor(cx - r)), x1 = Math.min(N - 7, Math.ceil(cx + r));
    const y0 = Math.max(6, Math.floor(cy - r)), y1 = Math.min(N - 7, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / r, row = y * N, bRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const grit = (hash2(x >> 1, y >> 1) - 0.5) * 0.08;
        let l = 0.34 + (-0.42 * dx - 0.62 * dy + 0.56 * nz) * 0.60 + (bias || 0) + grit;
        // Soft bounce shadow along underbelly
        if (dy > 0.52) l -= (dy - 0.52) * 0.36;
        const b = (BAYER[bRow + (x & 3)] - 7.5) * (1 / 16) * 0.14;
        let k = Math.floor((l + b) * (RAMP.length - 1));
        k = k < 0 ? 0 : k >= RAMP.length ? RAMP.length - 1 : k;
        buf[row + x] = RAMP[k];
      }
    }
  }

  function swirlCrease(cx, cy, r, a0, dir) {
    const steps = 38;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const rad = r * (0.20 + u * 0.80);
      const a = a0 + dir * u * 3.9;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      put(px, py, u > 0.72 ? C_S : C_D);
      if (u < 0.78) {
        put(px, py + 1, C_S);
        put(px - 1, py - 1, RAMP[7]);
      }
    }
  }

  const MAIN_LOBES = [
    { a: Math.PI * 0.96, d0: 36, d1: 48, r0: 17.5, r1: 21.5, o: 0.05 },
    { a: Math.PI * 0.04, d0: 36, d1: 48, r0: 17.5, r1: 21.5, o: 0.55 },
    { a: Math.PI * 0.72, d0: 25, d1: 35, r0: 20.5, r1: 24.5, o: 0.25 },
    { a: Math.PI * 0.28, d0: 25, d1: 35, r0: 20.5, r1: 24.5, o: 0.75 },
    { a: Math.PI * 1.18, d0: 30, d1: 42, r0: 19.0, r1: 23.0, o: 0.16 },
    { a: Math.PI * -0.18, d0: 30, d1: 42, r0: 19.0, r1: 23.0, o: 0.66 },
    { a: Math.PI * 1.44, d0: 24, d1: 36, r0: 20.0, r1: 24.5, o: 0.38 },
    { a: Math.PI * 1.66, d0: 24, d1: 35, r0: 20.0, r1: 24.0, o: 0.88 }
  ];

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const cx = 82, cy = 86;

    // 1. Drifting outer satellite puff balls expanding and dissipating smoothly
    for (let i = 0; i < 10; i++) {
      const u = (f / P + i * 0.10) % 1;
      const a = i * 0.628 + 0.35;
      const rad = 42 + u * 21;
      const r = Math.sin(u * Math.PI) * 8.2 + 1.8;
      puff(cx + Math.cos(a) * rad * 1.08, cy + Math.sin(a) * rad * 0.76, r, -0.06);
    }

    // 2. Main overlapping billow cloud spheres sorted back-to-front by Y
    const active = MAIN_LOBES.map((p, i) => {
      const k = 0.5 + 0.5 * Math.sin(t + p.o * Math.PI * 2);
      const dist = p.d0 + (p.d1 - p.d0) * k * 0.78;
      const r = p.r0 + (p.r1 - p.r0) * Math.sin(k * Math.PI * 0.85);
      return {
        px: cx + Math.cos(p.a) * dist * 1.06,
        py: cy + Math.sin(p.a) * dist * 0.76,
        r,
        i
      };
    });
    active.sort((a, b) => a.py - b.py);

    // Underside shadow base clouds
    for (const m of active) puff(m.px, m.py + 3.0, m.r * 0.96, -0.22);

    // Full shaded main lobes
    for (const m of active) puff(m.px, m.py, m.r, m.i >= 6 ? 0.08 : -0.02);

    // Plump central core billows
    const heart = 28.5 + Math.sin(t * 2) * 3.0;
    puff(cx, cy - 3, heart, 0.06);
    puff(cx - 12, cy + 5, heart * 0.74, 0.0);
    puff(cx + 12, cy + 5, heart * 0.74, -0.04);

    // Top crown bright fluffy highlights
    for (const m of active) {
      if (m.i >= 6) puff(m.px - 2, m.py - 2, m.r * 0.80, 0.14);
    }

    // 3. Sculpted inner spiral cloud creases curling organically
    swirlCrease(cx - 28, cy - 2, 12.0, -t + 0.4, -1);
    swirlCrease(cx + 28, cy - 1, 12.0, t + 2.3, 1);
    swirlCrease(cx, cy - 21, 11.2, t + 0.8, 1);
    swirlCrease(cx - 2, cy + 16, 10.2, -t + 3.2, -1);

    // 4. Flat grounded dusty shadow skirt along the lower edge
    for (let y = 104; y <= 130; y++) {
      const row = y * N;
      for (let x = 26; x <= 138; x++) {
        const i = row + x;
        if (!buf[i]) continue;
        if (!buf[i + N * 3] || !buf[i + N * 5]) {
          buf[i] = y > 118 ? RAMP[0] : RAMP[1];
        }
      }
    }

    // 5. Little dusty earth specks and pebble motes kicking outward
    for (let i = 0; i < 12; i++) {
      const u = (f / P + i * 0.083) % 1;
      const a = i * 0.523 + 0.25 + (i % 2 ? 0.1 : -0.1);
      const rad = 44 + u * 23;
      const sx = cx + Math.cos(a) * rad * 1.06;
      const sy = cy + Math.sin(a) * rad * 0.78;
      if (u < 0.85) {
        put(sx, sy, i % 3 === 0 ? C_PEB : RAMP[7]);
        if (i % 3 === 0) put(sx - 1, sy - 1, C_PEBL);
      }
    }

    // Selective soft plum-slate outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = y < 74 ? OL_M : OL_D;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_dust_puff_hi;
},
function(){
const fx_hit_star_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#2e1020"),
    olW: hex("#591c22"),
    r0: hex("#991c2b"),
    r1: hex("#cf2d27"),
    r2: hex("#ed4c21"),
    o0: hex("#ff771c"),
    o1: hex("#ffa424"),
    g0: hex("#ffcc33"),
    y0: hex("#ffe857"),
    y1: hex("#fff7ab"),
    w: hex("#ffffff")
  };

  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) buf[iy * N + ix] = c;
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }

  function tri(ax, ay, bx, by, cx, cy, c) {
    const minX = Math.max(6, Math.floor(Math.min(ax, bx, cx)));
    const maxX = Math.min(N - 7, Math.ceil(Math.max(ax, bx, cx)));
    const minY = Math.max(6, Math.floor(Math.min(ay, by, cy)));
    const maxY = Math.min(N - 7, Math.ceil(Math.max(ay, by, cy)));
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      const row = y * N;
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / den;
        const w2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / den;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.015 && w2 >= -0.015 && w3 >= -0.015) buf[row + x] = c;
      }
    }
  }

  // Faceted beveled star burst layer with sharp lit/shadow half-ridges per spike
  function bevelStar(cx, cy, count, rOutArr, rInArr, rot, cLit, cDark, cEdge) {
    for (let i = 0; i < count; i++) {
      const a0 = rot + (i / count) * Math.PI * 2;
      const aL = a0 - Math.PI / count;
      const aR = a0 + Math.PI / count;
      const ro = rOutArr[i % rOutArr.length];
      const riL = rInArr[i % rInArr.length];
      const riR = rInArr[(i + 1) % rInArr.length];
      const tx = cx + Math.cos(a0) * ro, ty = cy + Math.sin(a0) * ro;
      const lx = cx + Math.cos(aL) * riL, ly = cy + Math.sin(aL) * riL;
      const rx = cx + Math.cos(aR) * riR, ry = cy + Math.sin(aR) * riR;
      const lit = (-Math.sin(a0) * -0.5 + Math.cos(a0) * -0.8) > -0.15;
      tri(cx, cy, lx, ly, tx, ty, lit ? cLit : cDark);
      tri(cx, cy, tx, ty, rx, ry, lit ? cDark : cLit);
      if (cEdge) seg(cx, cy, tx, ty, cEdge);
    }
  }

  const SPARK_SEEDS = [];
  for (let i = 0; i < 14; i++) {
    SPARK_SEEDS.push({
      a: (i / 14) * Math.PI * 2 + (i % 3) * 0.14,
      o: (i * 0.31) % 1,
      len: 10 + (i % 3) * 4.5,
      sp: i % 2 === 0 ? 1 : 2
    });
  }

  const OUT_BASE = [66, 46, 62, 50, 68, 44, 60, 48, 65, 45, 58, 49];
  const IN_BASE = [24, 21, 26, 22, 24, 21, 26, 22, 25, 21, 24, 22];

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const cx = 82, cy = 82;
    const pulse = 0.86 + 0.12 * Math.sin(t * 2);
    const rot = Math.sin(t) * 0.12;

    // 1. Speed-line impact streaks flying radially outward
    for (let i = 0; i < SPARK_SEEDS.length; i++) {
      const s = SPARK_SEEDS[i];
      const u = ((f / P) * s.sp + s.o) % 1;
      const d0 = 32 + u * 24;
      const d1 = d0 + s.len * (1.15 - u * 0.5);
      const ca = Math.cos(s.a), sa = Math.sin(s.a);
      const cTrail = i % 2 ? C.r2 : C.o0;
      seg(cx + ca * d0, cy + sa * d0, cx + ca * d1, cy + sa * d1, cTrail, u < 0.5 ? 2 : 1);
      seg(cx + ca * d0, cy + sa * d0, cx + ca * (d0 + (d1 - d0) * 0.45), cy + sa * (d0 + (d1 - d0) * 0.45), C.y0, 1);
      put(cx + ca * d0, cy + sa * d0, C.w);
      if (i % 3 === 0 && u < 0.7) {
        const px = cx + ca * (d1 + 4), py = cy + sa * (d1 + 4);
        tri(px, py - 3, px + 3, py, px - 3, py, C.o1);
        put(px, py - 1, C.w);
      }
    }

    // 2. Multi-tiered beveled explosion burst stars
    bevelStar(cx, cy, 12, OUT_BASE.map(v => v * pulse), IN_BASE.map(v => v * pulse), rot, C.r1, C.r0, null);
    bevelStar(cx, cy, 12, OUT_BASE.map(v => v * 0.87 * pulse), IN_BASE.map(v => v * 0.86 * pulse), rot, C.r2, C.r1, null);
    bevelStar(cx, cy, 12, OUT_BASE.map(v => v * 0.74 * pulse), IN_BASE.map(v => v * 0.76 * pulse), rot + 0.02, C.o1, C.o0, null);
    bevelStar(cx, cy, 12, OUT_BASE.map(v => v * 0.60 * pulse), IN_BASE.map(v => v * 0.62 * pulse), rot + 0.05, C.g0, C.o1, C.y1);

    // 3. Sharp golden 8-point secondary star counter-rotating
    const yPulse = 0.92 + 0.10 * Math.cos(t * 2);
    bevelStar(cx, cy, 8, [39, 26, 38, 25, 40, 26, 37, 25].map(v => v * yPulse), [14, 13, 14, 13, 14, 13, 14, 13], -rot * 0.5, C.y1, C.y0, C.w);

    // 4. Incandescent pure white primary 4-point cross flash
    const wPulse = 0.92 + 0.14 * Math.sin(t * 2 + 0.8);
    bevelStar(cx, cy, 8, [34, 18, 34, 18, 34, 18, 34, 18].map(v => v * wPulse), [9.5, 9.5, 9.5, 9.5, 9.5, 9.5, 9.5, 9.5], -rot * 0.4, C.w, C.y1, C.w);
    bevelStar(cx, cy, 4, [28, 28, 28, 28].map(v => v * wPulse), [8.2, 8.2, 8.2, 8.2], -rot * 0.4, C.w, C.w, null);

    // 5. Crisp broken shockwave ring expanding smoothly outward
    const shockK = (f % 16) / 16;
    const shockR = 26 + shockK * 30;
    if (shockR < 56) {
      for (let i = 0; i < 4; i++) {
        const a0 = i * (Math.PI / 2) + 0.36 + (f / P) * 0.8;
        for (let k = 0; k < 14; k++) {
          const a = a0 + k * 0.042;
          const px = cx + Math.cos(a) * shockR;
          const py = cy + Math.sin(a) * shockR;
          put(px, py, k < 2 || k > 11 ? C.y0 : C.w);
          put(px + Math.cos(a), py + Math.sin(a), C.y1);
        }
      }
    }

    // Selective dark crimson outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = (y < 76 && x < 88) ? C.olW : C.ol;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_hit_star_hi;
},
function(){
const bld_cottage_straw_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#261622"),
    olW: hex("#4d2c1b"),
    // Thatch straw golden ramp
    t0: hex("#472613"), t1: hex("#6e3c1a"), t2: hex("#995821"),
    t3: hex("#c47c2a"), t4: hex("#e3a339"), t5: hex("#f5c856"), t6: hex("#ffe68f"),
    // Plaster wall
    p0: hex("#9c8873"), p1: hex("#bfa992"), p2: hex("#dfd0bc"), p3: hex("#f2e7d6"), p4: hex("#fff9ee"),
    // Timber wood
    w0: hex("#381d12"), w1: hex("#592f1c"), w2: hex("#7d4629"), w3: hex("#a36238"), w4: hex("#c4824f"),
    // Stone masonry
    s0: hex("#423c4d"), s1: hex("#635c70"), s2: hex("#878094"), s3: hex("#adA8ba"), s4: hex("#d4d0e0"),
    // Glass & warm light
    g0: hex("#1f3654"), g1: hex("#386a9e"), g2: hex("#74bae8"), g3: hex("#d9f5ff"),
    l0: hex("#cc721d"), l1: hex("#ffbf3b"), l2: hex("#fff2a6"),
    // Grass & moss & flowers
    v0: hex("#1e4a24"), v1: hex("#337331"), v2: hex("#59a33d"), v3: hex("#91d15a"),
    f1: hex("#f05a78"), f2: hex("#ffe054"),
    // Smoke puffs
    m0: hex("#8f8aa3"), m1: hex("#bdbcd1"), m2: hex("#e1e3f2"), m3: hex("#f8faff"),
    brass: hex("#ffdf59")
  };

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  let target = base;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          const c = typeof fn === "number" ? fn : fn(x, y);
          if (c) target[y * N + x] = c;
        }
      }
    }
  }

  function stoneWall(x0, y0, x1, y1, blockH, blockW) {
    for (let y = y0; y <= y1; y++) {
      const row = Math.floor((y - y0) / blockH);
      const off = (row % 2) * Math.floor(blockW / 2);
      const mortY = (y - y0) % blockH === blockH - 1;
      for (let x = x0; x <= x1; x++) {
        const mortX = (x - x0 + off) % blockW === blockW - 1;
        if (mortY || mortX) { put(x, y, C.s0); continue; }
        const id = hash2(Math.floor((x - x0 + off) / blockW), row);
        const ly = (y - y0) % blockH;
        const lx = (x - x0 + off) % blockW;
        const n = (vnoise(x * 0.25, y * 0.25) - 0.5) * 0.14;
        let l = 0.52 + (id - 0.5) * 0.26 + n;
        if (ly === 0) l += 0.22;
        if (lx === 0) l += 0.12;
        if (ly === blockH - 2) l -= 0.18;
        if (lx === blockW - 2) l -= 0.14;
        const ramp = [C.s0, C.s1, C.s2, C.s3, C.s4];
        let k = Math.floor(l * (ramp.length - 1));
        k = k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k;
        put(x, y, ramp[k]);
      }
    }
  }

  function woodGrain(x0, y0, w, h, vertical, dark) {
    const ramp = dark ? [C.w0, C.w1, C.w2, C.w3] : [C.w1, C.w2, C.w3, C.w4];
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        const g = vertical ? vnoise(x * 0.65, y * 0.12) : vnoise(x * 0.12, y * 0.65);
        const edge = vertical ? (i === 0 ? 0.22 : i === w - 1 ? -0.25 : 0) : (j === 0 ? 0.22 : j === h - 1 ? -0.25 : 0);
        const v = 0.48 + (g - 0.5) * 0.45 + edge;
        let k = Math.floor(v * ramp.length);
        k = k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k;
        put(x, y, ramp[k]);
      }
    }
  }

  function bush(cx, cy, r) {
    const lobes = [[0, 0, r], [-r * 0.65, r * 0.22, r * 0.72], [r * 0.68, r * 0.18, r * 0.7], [-r * 0.3, -r * 0.35, r * 0.68]];
    for (const [ox, oy, rr] of lobes) {
      const mx = cx + ox, my = cy + oy;
      for (let y = Math.floor(my - rr); y <= Math.ceil(my + rr); y++) {
        for (let x = Math.floor(mx - rr); x <= Math.ceil(mx + rr); x++) {
          const dx = (x - mx) / rr, dy = (y - my) / rr;
          if (dx * dx + dy * dy > 1) continue;
          const n = vnoise(x * 0.45, y * 0.45);
          const l = -0.38 * dx - 0.58 * dy + (n - 0.5) * 0.45 + 0.5;
          put(x, y, l > 0.74 ? C.v3 : l > 0.48 ? C.v2 : l > 0.24 ? C.v1 : C.v0);
        }
      }
    }
  }

  // Build static cottage illustration at initialization
  function buildBase() {
    base.fill(0);
    target = base;

    // 1. Stone chimney rising behind left roof slope
    stoneWall(38, 35, 55, 62, 6, 8);
    // Chimney cap stones
    rect(35, 32, 24, 5, C.s2);
    rect(35, 32, 24, 2, C.s4);
    rect(35, 36, 24, 2, C.s0);
    rect(39, 30, 16, 2, C.s1);

    // 2. Left shaded plaster wall (32..69, 86..134)
    poly([[32, 86], [69, 86], [69, 134], [32, 134]], (x, y) => {
      const n = vnoise(x * 0.16, y * 0.16) - 0.5;
      const g = hash2(x, y) > 0.92 ? -0.1 : 0;
      const eave = y < 95 ? -0.25 * (1 - (y - 86) / 9) : 0;
      const corner = x < 37 ? -0.12 : 0;
      const v = 0.55 + n * 0.35 + g + eave + corner;
      return v > 0.65 ? C.p2 : v > 0.36 ? C.p1 : C.p0;
    });

    // 3. Front sunlit cream plaster wall (69..132, 86..134)
    poly([[69, 86], [132, 86], [132, 134], [69, 134]], (x, y) => {
      const n = vnoise(x * 0.14, y * 0.14) - 0.5;
      const spec = hash2(x, y) > 0.94 ? -0.08 : 0;
      const eave = y < 96 ? -0.28 * (1 - (y - 86) / 10) : 0;
      const rightSh = x > 124 ? -0.12 : 0;
      const v = 0.72 + n * 0.30 + spec + eave + rightSh;
      return v > 0.78 ? C.p4 : v > 0.56 ? C.p3 : v > 0.34 ? C.p2 : C.p1;
    });

    // 4. Timber frame posts & horizontal beams
    woodGrain(30, 86, 5, 48, true, true);
    woodGrain(66, 86, 6, 48, true, false);
    woodGrain(128, 86, 6, 48, true, true);
    woodGrain(30, 121, 104, 4, false, true);
    // Diagonal timber braces on front corner & side wall
    seg(34, 120, 49, 104, C.w1, 2);
    seg(35, 120, 50, 104, C.w2, 1);
    seg(127, 120, 114, 106, C.w1, 2);

    // 5. Cobblestone foundation course along base
    stoneWall(28, 128, 136, 139, 6, 11);
    rect(28, 128, 108, 1, C.s4);
    rect(28, 139, 108, 1, C.s0);

    // 6. Side wall cozy round pane (cx=49, cy=105)
    disc(49, 105, 10.5, C.w0);
    disc(49, 105, 9.2, C.w2);
    disc(49, 105, 7.6, C.w3);
    disc(49, 105, 6.4, C.g0);
    disc(48, 104, 5.4, C.g1);
    disc(46.5, 102.5, 2.8, C.g2);
    put(46, 102, C.g3); put(47, 102, C.g3);
    seg(43, 105, 55, 105, C.w1, 2);
    seg(49, 99, 49, 111, C.w1, 2);
    woodGrain(39, 113, 20, 4, false, false);
    rect(39, 116, 20, 1, C.w0);

    // 7. Front arched wooden door (x=80..104, y=95..134)
    rect(80, 105, 24, 30, C.w0);
    disc(92, 105, 12.2, C.w0);
    // Stone arch surround trim
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.28) {
      disc(92 + Math.cos(a) * 12.5, 105 + Math.sin(a) * 12.5, 2.6, a < Math.PI * 1.5 ? C.s3 : C.s2);
    }
    rect(82, 105, 20, 29, C.w2);
    disc(92, 105, 10.0, C.w2);
    // Vertical oak planks with wood grain
    for (let px = 82; px < 102; px += 4) {
      const lit = px < 90;
      for (let py = 96; py < 134; py++) {
        const dy = py - 105, dx = px - 92;
        if (py < 105 && dx * dx + dy * dy > 100) continue;
        const n = vnoise(px * 0.4, py * 0.16);
        put(px, py, C.w0);
        put(px + 1, py, lit ? (n > 0.4 ? C.w4 : C.w3) : (n > 0.5 ? C.w3 : C.w2));
        put(px + 2, py, n > 0.55 ? C.w2 : C.w1);
        put(px + 3, py, C.w1);
      }
    }
    // Wrought-iron hinges & brass knob
    rect(82, 109, 8, 2, C.s0); rect(82, 109, 6, 1, C.s2);
    rect(82, 125, 8, 2, C.s0); rect(82, 125, 6, 1, C.s2);
    disc(98, 118, 2.0, C.brass);
    put(97, 117, C.p4);
    put(98, 120, C.w0);
    // Two rounded stone steps
    stoneWall(75, 134, 109, 139, 5, 12);
    rect(75, 134, 34, 1, C.s4);
    stoneWall(71, 139, 113, 143, 4, 14);
    rect(71, 139, 42, 1, C.s4);

    // 8. Front right cozy round pane (cx=117, cy=106)
    disc(117, 106, 8.6, C.w0);
    disc(117, 106, 7.5, C.w3);
    disc(117, 106, 5.4, C.g0);
    disc(116, 105, 4.4, C.g1);
    put(114, 103, C.g3); put(115, 103, C.g2);
    seg(112, 106, 122, 106, C.w1, 1);
    seg(117, 101, 117, 111, C.w1, 1);
    woodGrain(110, 113, 14, 3, false, false);

    // 9. Thick lush golden thatched roof overhanging walls
    const roofPts = [[44, 44], [112, 44], [144, 87], [139, 95], [22, 95], [17, 86]];
    poly(roofPts, (x, y) => {
      const k = (y - 44) / 51;
      const rightSide = x > 106 + k * 24;
      const topX = 44 + (x - 20) * (68 / 124);
      // Straw bundle streaks converging toward roof ridge
      const dir = (x - topX) * 0.25;
      const flow = vnoise((x - dir * 0.35) * 0.48, y * 0.14);
      const bundle = vnoise(x * 0.18 + Math.sin(y * 0.08), y * 0.38);
      const rib = Math.sin((x - (y - 44) * (rightSide ? 0.5 : -0.25)) * 1.15 + flow * 1.8);
      // Horizontal overlapping straw layer tiers
      const tier = ((y - 44) % 16) / 16;
      const tierShadow = tier > 0.80 ? -0.34 : tier < 0.18 ? 0.16 : 0;
      let l = (rightSide ? 0.36 : 0.62) - k * 0.14 + rib * 0.15 + (bundle - 0.5) * 0.22 + tierShadow;
      // Soft sunlight glow on upper-left roof slope
      if (!rightSide && y < 64) l += 0.18 * (1 - (y - 44) / 20);
      // Subtle mossy patch near lower left thatch
      if (x > 30 && x < 48 && y > 74 && y < 86 && bundle > 0.58) {
        return bundle > 0.72 ? C.v2 : C.v1;
      }
      const ramp = [C.t0, C.t1, C.t2, C.t3, C.t4, C.t5, C.t6];
      let idx = Math.floor(l * (ramp.length - 1));
      idx = idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx;
      return ramp[idx];
    });

    // Scalloped drooping straw eaves along bottom rim
    for (let x = 20; x <= 141; x++) {
      const drop = Math.round(Math.sin(x * 0.55) * 2.2 + vnoise(x * 0.4, 2) * 2.4);
      const ey = 92 + drop;
      const lit = x < 104;
      put(x, ey - 1, lit ? C.t4 : C.t2);
      put(x, ey, lit ? C.t2 : C.t1);
      put(x, ey + 1, C.t1);
      put(x, ey + 2, C.t0);
    }

    // Stepped bundle lip across middle tier for plush thickness
    for (let x = 26; x <= 135; x++) {
      const dip = Math.round(Math.sin(x * 0.48) * 1.4);
      const ty = 70 + dip;
      const lit = x < 106;
      put(x, ty - 2, lit ? C.t5 : C.t3);
      put(x, ty - 1, lit ? C.t3 : C.t2);
      put(x, ty, C.t1);
      put(x, ty + 1, C.t0);
    }

    // Thick thatched ridge roll & crossed wooden ridge bindings
    for (let x = 42; x <= 113; x++) {
      put(x, 40, C.t6);
      put(x, 41, C.t5);
      put(x, 42, C.t4);
      put(x, 43, C.t3);
      put(x, 44, C.t2);
      put(x, 45, C.t0);
    }
    for (const bx of [52, 66, 80, 94, 106]) {
      seg(bx - 4, 38, bx + 4, 46, C.w1, 2);
      seg(bx + 4, 38, bx - 4, 46, C.w2, 2);
      put(bx, 41, C.w4);
    }

    // Cute recessed round attic dormer pane nested into front thatch slope
    disc(82, 70, 10.6, C.t0);
    disc(82, 70, 9.0, C.t2);
    disc(82, 70, 7.6, C.w2);
    disc(82, 70, 5.4, C.g0);
    disc(81, 69, 4.4, C.g1);
    put(79, 67, C.g3);
    seg(77, 70, 87, 70, C.w1, 1);
    seg(82, 65, 82, 75, C.w1, 1);

    // 10. Lush garden shrubs and tiny wildflowers framing foundation
    bush(26, 138, 7.5);
    bush(35, 141, 5.5);
    bush(134, 138, 7.8);
    bush(125, 141, 5.6);
    put(24, 134, C.f1); put(25, 135, C.f2);
    put(136, 134, C.f2); put(132, 137, C.f1);
  }

  buildBase();

  function drawSmokePuff(cx, cy, r) {
    if (r < 1.2) return;
    const x0 = Math.max(8, Math.floor(cx - r)), x1 = Math.min(N - 9, Math.ceil(cx + r));
    const y0 = Math.max(8, Math.floor(cy - r)), y1 = Math.min(N - 9, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / r, row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r;
        if (dx * dx + dy * dy > 1) continue;
        const l = -0.45 * dx - 0.55 * dy + 0.5;
        buf[row + x] = l > 0.72 ? C.m3 : l > 0.45 ? C.m2 : l > 0.2 ? C.m1 : C.m0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.set(base);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    // Soft cozy white chimney smoke puffs rising smoothly in an unbroken curl
    for (let k = 0; k < 8; k++) {
      const u = (f / P + k * 0.125) % 1;
      const sx = 46 + u * 15 + Math.sin(u * Math.PI * 2 + k * 0.5) * 3.0;
      const sy = 32 - u * 18;
      const r = 3.2 + Math.sin(u * Math.PI) * 4.6;
      if (sy > 12) drawSmokePuff(sx, sy, r);
    }

    // Gentle warm candlelight glow pulsing inside windows
    const glow = Math.sin(t * 2) > -0.25;
    if (glow) {
      disc(51, 107, 2.6, C.l0); disc(51, 107, 1.5, C.l1); put(51, 107, C.l2);
      disc(118, 107, 2.0, C.l1); put(118, 107, C.l2);
    }
    if (Math.cos(t * 2) > -0.1) {
      disc(83, 72, 2.0, C.l1); put(83, 72, C.l2);
    }

    // Selective dark warm outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = y < 44 ? C.olW : C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_cottage_straw_hi;
},
function(){
const bld_brick_house_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#231524"),
    olB: hex("#2c2540"),
    // Brick terracotta ramp
    b0: hex("#4d1c1c"), b1: hex("#732924"), b2: hex("#9c3b2c"), b3: hex("#bf5236"), b4: hex("#d96f48"), b5: hex("#eb9165"),
    mort: hex("#bda28b"), mortD: hex("#754b40"),
    // Blue slate gable roof
    r0: hex("#142140"), r1: hex("#1f3563"), r2: hex("#2f518f"), r3: hex("#4874bd"), r4: hex("#70a0e3"), r5: hex("#a8caf5"),
    // Stone quoins & base
    s0: hex("#474254"), s1: hex("#6c667a"), s2: hex("#9690a6"), s3: hex("#c0bbcf"), s4: hex("#e4e1f0"),
    // Oak wood
    w0: hex("#381d14"), w1: hex("#5e3220"), w2: hex("#874a2c"), w3: hex("#b06b3f"), w4: hex("#cf8f5a"),
    // Warm lit pane amber
    l0: hex("#8f4318"), l1: hex("#cc7220"), l2: hex("#f5ab36"), l3: hex("#ffda61"), l4: hex("#fff7b8"),
    // Foliage & blossoms
    g0: hex("#1e4a24"), g1: hex("#337832"), g2: hex("#5eb042"), g3: hex("#9cde62"),
    f1: hex("#f04664"), f2: hex("#ffda47"), f3: hex("#ff8eb5"),
    // Smoke puffs
    m0: hex("#8e8aa3"), m1: hex("#bbbcd1"), m2: hex("#e0e3f2"), m3: hex("#f7faff")
  };

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  let target = base;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          const c = typeof fn === "number" ? fn : fn(x, y);
          if (c) target[y * N + x] = c;
        }
      }
    }
  }

  function brickRect(x0, y0, x1, y1, shaded) {
    const bw = 12, bh = 6;
    const ramp = shaded ? [C.b0, C.b1, C.b2, C.b3] : [C.b1, C.b2, C.b3, C.b4, C.b5];
    for (let y = y0; y <= y1; y++) {
      const row = Math.floor((y - y0) / bh);
      const off = (row % 2) * 6;
      const my = (y - y0) % bh;
      for (let x = x0; x <= x1; x++) {
        const mx = (x - x0 + off) % bw;
        if (my === bh - 1 || mx === bw - 1) {
          put(x, y, shaded ? C.mortD : C.mort);
          continue;
        }
        const id = hash2(Math.floor((x - x0 + off) / bw), row);
        const grit = (vnoise(x * 0.45, y * 0.45) - 0.5) * 0.22;
        let l = 0.5 + (id - 0.5) * 0.36 + grit;
        if (my === 0) l += 0.2;
        if (my === bh - 2) l -= 0.16;
        if (y < y0 + 6) l -= 0.24 * (1 - (y - y0) / 6);
        let k = Math.floor(l * (ramp.length - 1));
        k = k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k;
        put(x, y, ramp[k]);
      }
    }
  }

  function drawWindow(x, y, w, h, warmGlow) {
    // Stone lintel & sill framing
    rect(x - 3, y - 4, w + 6, 4, C.s3); rect(x - 3, y - 4, w + 6, 1, C.s4); rect(x - 3, y - 1, w + 6, 1, C.s0);
    rect(x - 2, y, w + 4, h, C.s2);
    rect(x - 3, y + h, w + 6, 4, C.s2); rect(x - 3, y + h, w + 6, 1, C.s4); rect(x - 3, y + h + 3, w + 6, 1, C.s0);
    // Wooden casement frame
    rect(x, y, w, h, C.w1);
    const lx = x + 2, ly = y + 2, lw = w - 4, lh = h - 4;
    for (let py = ly; py < ly + lh; py++) {
      for (let px = lx; px < lx + lw; px++) {
        const d = Math.hypot((px - (lx + lw * 0.45)) / lw, (py - (ly + lh * 0.55)) / lh);
        const shift = warmGlow ? 0.14 : -0.05;
        const v = 0.85 - d * 0.9 + shift;
        put(px, py, v > 0.72 ? C.l4 : v > 0.52 ? C.l3 : v > 0.30 ? C.l2 : v > 0.14 ? C.l1 : C.l0);
      }
    }
    // Cross muntin bars
    const mx = x + Math.floor(w / 2), my = y + Math.floor(h / 2);
    rect(mx - 1, y + 1, 2, h - 2, C.w1);
    rect(x + 1, my - 1, w - 2, 2, C.w1);
    // Diagonal delicate glass sheen
    seg(lx + 1, ly + 4, lx + 4, ly + 1, C.l4, 1);
  }

  function flowerBox(x, y, w) {
    rect(x, y + 1, w, 7, C.w2);
    rect(x, y + 1, w, 2, C.w4);
    rect(x, y + 6, w, 2, C.w0);
    rect(x + 1, y + 3, w - 2, 1, C.w1);
    // Overflowing foliage tufts
    for (let i = 1; i < w - 1; i += 2) {
      const h = (i % 4 === 1) ? 4 : 3;
      disc(x + i, y - 1, h, i % 6 === 1 ? C.g2 : C.g1);
      if (i % 6 === 3) put(x + i - 1, y - 3, C.g3);
    }
    // Colorful blooms
    const cols = [C.f1, C.f2, C.f3, C.f1, C.f2];
    let ci = 0;
    for (let i = 3; i < w - 2; i += 4) {
      const fc = cols[ci++ % cols.length];
      disc(x + i, y - 3 + (ci % 2), 1.6, fc);
      put(x + i, y - 3 + (ci % 2), fc === C.f2 ? C.f1 : C.f2);
    }
  }

  function buildBase() {
    base.fill(0);
    target = base;

    // 1. Tall brick chimney behind right roof slope
    brickRect(102, 31, 19, 60, true);
    rect(100, 29, 23, 4, C.s3); rect(100, 29, 23, 1, C.s4); rect(100, 32, 23, 2, C.s0);

    // 2. Shaded side brick wall (33..68, 84..134) & sunlit front brick facade (68..130, 84..134)
    brickRect(33, 84, 67, 134, true);
    brickRect(68, 84, 130, 134, false);

    // Front triangular brick gable above wall
    poly([[68, 84], [99, 46], [130, 84]], (x, y) => {
      const row = Math.floor((y - 46) / 6);
      const off = (row % 2) * 6;
      const my = (y - 46) % 6, mx = (x + off) % 12;
      if (my === 5 || mx === 11) return C.mort;
      const id = hash2(Math.floor((x + off) / 12), row);
      return id > 0.65 ? C.b4 : id > 0.25 ? C.b3 : C.b2;
    });

    // Pale carved stone corner quoins on three vertical corners
    for (let y = 84; y < 132; y += 9) {
      const wide = ((y - 84) / 9) % 2 === 0 ? 7 : 5;
      rect(31, y, wide, 7, C.s2); rect(31, y, wide, 1, C.s4); rect(31, y + 6, wide, 1, C.s0);
      rect(65, y, 7, 7, C.s3); rect(65, y, 7, 1, C.s4); rect(65, y + 6, 7, 1, C.s0);
      rect(128 - (wide - 5), y, wide, 7, C.s1); rect(128 - (wide - 5), y, wide, 1, C.s3); rect(128 - (wide - 5), y + 6, wide, 1, C.s0);
    }

    // Solid dressed stone foundation plinth
    for (let y = 132; y <= 141; y++) {
      for (let x = 29; x <= 134; x++) {
        const mort = (x % 14 === 13) || y === 141;
        put(x, y, mort ? C.s0 : y === 132 ? C.s4 : y === 133 ? C.s3 : y > 138 ? C.s1 : C.s2);
      }
    }

    // Front gable small round attic pane
    disc(99, 68, 7.6, C.s3);
    disc(99, 68, 5.4, C.l1);
    disc(99, 68, 3.6, C.l3);
    put(99, 68, C.l4);

    // Side & front wooden door and windows
    rect(78, 99, 22, 34, C.w0);
    rect(80, 101, 18, 32, C.w2);
    rect(82, 103, 14, 11, C.w1); rect(83, 104, 12, 9, C.w3); rect(84, 105, 10, 7, C.w2);
    rect(82, 118, 14, 11, C.w1); rect(83, 119, 12, 9, C.w3); rect(84, 120, 10, 7, C.w2);
    disc(95, 115, 1.8, C.l3); put(94, 114, C.l4);
    // Stone doorstep
    rect(75, 133, 28, 4, C.s3); rect(75, 133, 28, 1, C.s4); rect(75, 136, 28, 1, C.s0);
    rect(72, 137, 34, 4, C.s2); rect(72, 137, 34, 1, C.s4);

    // Static pane frames & flower boxes (lit centers refreshed in anim)
    drawWindow(42, 97, 16, 19, true);
    flowerBox(39, 119, 22);
    drawWindow(108, 99, 16, 18, true);
    flowerBox(105, 120, 22);

    // 3. Steep royal-blue tiled gable roof
    poly([[48, 42], [99, 42], [68, 86], [20, 86]], (x, y) => {
      const th = 7;
      const row = Math.floor((y - 42) / th);
      const off = (row % 2) * 5;
      const ty = (y - 42) % th;
      const tx = (x + off) % 10;
      const scallop = Math.round(Math.sin(tx / 10 * Math.PI) * 1.4);
      const k = (y - 42) / 44;
      let l = 0.68 - k * 0.24 + (vnoise(x * 0.3, y * 0.3) - 0.5) * 0.14;
      if (ty === th - 1 || (ty === th - 2 && scallop < 1)) return C.r0;
      if (tx === 9) l -= 0.26;
      if (ty === 0) l += 0.22;
      if (y < 52) l += 0.12;
      const ramp = [C.r0, C.r1, C.r2, C.r3, C.r4, C.r5];
      let idx = Math.floor(l * (ramp.length - 1));
      idx = idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx;
      return ramp[idx];
    });

    // Ridge beam cap
    rect(46, 39, 55, 5, C.r4);
    rect(46, 39, 55, 2, C.r5);
    rect(46, 43, 55, 2, C.r0);

    // Right facing front gable bargeboard roof edge
    seg(99, 41, 138, 85, C.r0, 4);
    seg(98, 41, 136, 85, C.r2, 3);
    seg(97, 40, 134, 84, C.r4, 2);
    seg(97, 39, 133, 82, C.r5, 1);
    // White fascia tuck shadow
    seg(99, 44, 132, 83, C.r1, 2);
    // Lower eave lip along left slope
    rect(20, 84, 50, 4, C.r0);
    rect(21, 84, 48, 2, C.r2);

    // Corner garden shrubs
    for (const [bx, by, rr] of [[27, 138, 6.5], [135, 138, 6.8], [127, 141, 4.8]]) {
      for (let y = Math.floor(by - rr); y <= Math.ceil(by + rr); y++) {
        for (let x = Math.floor(bx - rr); x <= Math.ceil(bx + rr); x++) {
          const dx = (x - bx) / rr, dy = (y - by) / rr;
          if (dx * dx + dy * dy > 1) continue;
          const n = vnoise(x * 0.45, y * 0.45);
          const l = -0.35 * dx - 0.55 * dy + 0.5 + (n - 0.5) * 0.4;
          put(x, y, l > 0.72 ? C.g3 : l > 0.46 ? C.g2 : l > 0.22 ? C.g1 : C.g0);
        }
      }
    }
  }

  buildBase();

  function drawSmoke(cx, cy, r) {
    const x0 = Math.max(8, Math.floor(cx - r)), x1 = Math.min(N - 9, Math.ceil(cx + r));
    const y0 = Math.max(8, Math.floor(cy - r)), y1 = Math.min(N - 9, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / r, row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r;
        if (dx * dx + dy * dy > 1) continue;
        const l = -0.42 * dx - 0.58 * dy + 0.5;
        buf[row + x] = l > 0.72 ? C.m3 : l > 0.44 ? C.m2 : l > 0.18 ? C.m1 : C.m0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.set(base);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const warm = Math.sin(t * 2) > -0.1;

    // Gentle pane light shimmer
    drawWindow(42, 97, 16, 19, warm);
    drawWindow(108, 99, 16, 18, warm);
    disc(99, 68, 4.0, warm ? C.l3 : C.l2);
    put(99, 68, C.l4);

    // Chimney white smoke puffs curling smoothly rightward
    for (let k = 0; k < 8; k++) {
      const u = (f / P + k * 0.125) % 1;
      const sx = 111 + u * 14 + Math.sin(u * Math.PI * 2 + k * 0.5) * 2.8;
      const sy = 29 - u * 16;
      const r = 3.1 + Math.sin(u * Math.PI) * 4.4;
      if (sy > 12) drawSmoke(sx, sy, r);
    }

    // Selective dark outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = y < 86 && x < 100 ? C.olB : C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_brick_house_hi;
},
function(){
const bld_bakery_shop_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#26151f"),
    // Chocolate slate roof
    r0: hex("#331b1c"), r1: hex("#542d2a"), r2: hex("#7d453b"), r3: hex("#a66350"), r4: hex("#cc896f"),
    // Cream stucco wall
    w0: hex("#ad9279"), w1: hex("#cfB69e"), w2: hex("#ebdac5"), w3: hex("#f7ede0"), w4: hex("#fffaf2"),
    // Red & cream striped awning
    a0: hex("#7a1524"), a1: hex("#b32231"), a2: hex("#de3b3b"), a3: hex("#fa6857"),
    c0: hex("#bfa994"), c1: hex("#e6d8c8"), c2: hex("#fff8ed"),
    // Golden bread crust ramp
    b0: hex("#5c2b10"), b1: hex("#8f4618"), b2: hex("#bf6c21"), b3: hex("#e69732"), b4: hex("#ffc44f"), b5: hex("#ffe78f"),
    // Oak wood & glass
    d0: hex("#381d12"), d1: hex("#5e331f"), d2: hex("#874d2c"), d3: hex("#b37043"),
    g0: hex("#26354f"), g1: hex("#4d3625"), g2: hex("#785234"), g3: hex("#c4edff"), g4: hex("#f5fcff"),
    // Stone base & iron
    s0: hex("#4a4354"), s1: hex("#736b7f"), s2: hex("#9e96ab"), s3: hex("#cdc8d9"),
    iron: hex("#303140"), ironL: hex("#5c6078"),
    // Steam
    m0: hex("#9a94ab"), m1: hex("#c7c4d9"), m2: hex("#e6e6f5"), m3: hex("#fcfcff"),
    brass: hex("#ffdf59"),
    v0: hex("#1f4d27"), v1: hex("#3b8538"), v2: hex("#70c44f")
  };

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  let target = base;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          const c = typeof fn === "number" ? fn : fn(x, y);
          if (c) target[y * N + x] = c;
        }
      }
    }
  }

  function loaf(cx, cy, rx, ry, scored) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy > 1) continue;
        const l = 0.55 - 0.3 * dx - 0.45 * dy + (vnoise(x * 0.6, y * 0.6) - 0.5) * 0.14;
        let c = l > 0.8 ? C.b5 : l > 0.62 ? C.b4 : l > 0.42 ? C.b3 : l > 0.25 ? C.b2 : C.b1;
        if (scored && Math.abs((x - cx) + (y - cy) * 0.6) % 3.2 < 0.7 && dy < 0.3) c = C.b5;
        if (dy > 0.72) c = C.b0;
        put(x, y, c);
      }
    }
  }

  function drawCroissant(cx, cy, sc) {
    for (let dx = -10 * sc; dx <= 10 * sc; dx++) {
      const u = dx / (10 * sc);
      const arch = -(1 - u * u) * 3.8 * sc;
      const th = Math.max(1, (1 - u * u * 0.82) * 4.5 * sc);
      for (let dy = -th; dy <= th; dy++) {
        const v = dy / th;
        const ridge = Math.abs(Math.sin(u * Math.PI * 2.2)) < 0.16;
        let c = v < -0.45 ? C.b5 : v < 0.05 ? C.b4 : v < 0.5 ? C.b3 : C.b1;
        if (ridge) c = C.b0;
        put(cx + dx, cy + arch + dy, c);
      }
    }
  }

  function buildBase() {
    base.fill(0);
    target = base;

    // 1. Oven chimney on left-rear slope
    for (let y = 34; y <= 60; y++) {
      const my = (y - 34) % 5 === 4;
      for (let x = 52; x <= 68; x++) {
        const mx = (x + (Math.floor(y / 5) % 2) * 4) % 8 === 7;
        put(x, y, my || mx ? C.r0 : x < 59 ? C.r3 : C.r1);
      }
    }
    rect(49, 31, 22, 4, C.s3); rect(49, 31, 22, 1, C.s2); rect(49, 34, 22, 2, C.s0);

    // 2. Main warm stucco bakery building body (x=40..136, y=64..136)
    poly([[40, 64], [136, 64], [136, 136], [40, 136]], (x, y) => {
      const n = (vnoise(x * 0.16, y * 0.16) - 0.5) * 0.28;
      const g = hash2(x, y) > 0.94 ? -0.09 : 0;
      const shadeTop = y < 94 ? -0.18 * (1 - (y - 64) / 30) : 0;
      const side = (x < 46 || x > 130) ? -0.16 : 0;
      const v = 0.72 + n + g + shadeTop + side;
      return v > 0.78 ? C.w4 : v > 0.56 ? C.w3 : v > 0.34 ? C.w2 : C.w1;
    });

    // Corner decorative pilasters
    rect(40, 64, 5, 64, C.w1); rect(40, 64, 2, 64, C.w3); rect(44, 64, 1, 64, C.w0);
    rect(131, 64, 5, 64, C.w1); rect(131, 64, 2, 64, C.w2); rect(135, 64, 1, 64, C.w0);

    // Stone wainscot curb base
    for (let y = 127; y <= 139; y++) {
      for (let x = 37; x <= 139; x++) {
        const mort = (y === 133 || y === 139 || ((x + (y > 133 ? 7 : 0)) % 14 === 13));
        put(x, y, mort ? C.s0 : y === 127 ? C.s3 : y < 133 ? C.s2 : C.s1);
      }
    }

    // 3. Chocolate slate tiled pitched roof (y=40..66)
    poly([[44, 40], [132, 40], [146, 66], [30, 66]], (x, y) => {
      const th = 6;
      const row = Math.floor((y - 40) / th);
      const off = (row % 2) * 5;
      const ty = (y - 40) % th;
      const tx = (x + off) % 10;
      const k = (y - 40) / 26;
      let l = 0.65 - k * 0.25 + (vnoise(x * 0.3, y * 0.3) - 0.5) * 0.14;
      if (ty === th - 1 || tx === 9) return C.r0;
      if (ty === 0) l += 0.22;
      if (y < 46) l += 0.14;
      const ramp = [C.r0, C.r1, C.r2, C.r3, C.r4];
      let idx = Math.floor(l * (ramp.length - 1));
      idx = idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx;
      return ramp[idx];
    });
    rect(43, 38, 90, 4, C.r4); rect(43, 41, 90, 2, C.r0);
    rect(29, 64, 118, 4, C.r0); rect(31, 64, 114, 2, C.r1);

    // 4. Big sunlit wooden display glass bursting with golden loaves! (x=51..99, y=92..126)
    rect(50, 91, 50, 36, C.d1);
    rect(51, 92, 48, 34, C.d2);
    rect(53, 94, 44, 28, C.g1);
    rect(53, 94, 44, 10, C.g2);
    // Warm wooden shelves inside
    rect(53, 107, 44, 2, C.d0); rect(53, 107, 44, 1, C.d3);
    rect(53, 119, 44, 2, C.d0); rect(53, 119, 44, 1, C.d3);
    // Top shelf: round boule, sliced country loaf, twin baguettes
    loaf(61, 104, 5.2, 3.6, true);
    loaf(74, 104, 6.2, 3.8, true);
    loaf(88, 105, 6.5, 2.3, true);
    // Bottom shelf: croissants & golden buns
    drawCroissant(60, 117, 0.72);
    loaf(73, 116, 4.6, 3.2, false);
    loaf(84, 116, 4.2, 3.2, false);
    loaf(93, 117, 3.2, 2.8, false);
    // Diagonal delicate glass reflection streaks
    seg(56, 118, 72, 95, C.g3, 2);
    seg(58, 118, 74, 95, C.g4, 1);
    seg(80, 118, 92, 100, C.g3, 1);
    // Wide pane sill ledge
    rect(48, 124, 54, 4, C.d3); rect(48, 124, 54, 1, C.b5); rect(48, 127, 54, 2, C.d0);

    // 5. Paneled wooden shop door with glowing oval pane (x=104..128, y=92..133)
    rect(104, 92, 24, 41, C.d0);
    rect(106, 94, 20, 39, C.d2);
    rect(106, 94, 2, 39, C.d3);
    disc(116, 105, 6.2, C.d0);
    disc(116, 105, 5.0, C.g0);
    disc(116, 105, 4.0, C.b4);
    put(114, 103, C.g4);
    rect(109, 115, 14, 13, C.d1); rect(110, 116, 12, 11, C.d2);
    disc(122, 114, 1.8, C.brass); put(121, 113, C.w4);
    rect(102, 133, 28, 4, C.s3); rect(102, 133, 28, 1, C.w4); rect(102, 136, 28, 2, C.s0);

    // 6. Red & cream striped scalloped awning projecting out (x=34..142, y=67..89)
    for (let x = 34; x <= 142; x++) {
      const stripe = Math.floor((x - 34) / 9) % 2 === 0;
      const woven = ((x % 2) === 0 ? 1 : 0);
      for (let y = 67; y <= 88; y++) {
        const yw = (y % 2) === 0;
        let c;
        if (y < 82) {
          const curve = (y - 67) / 15;
          if (stripe) c = curve < 0.28 ? C.a3 : curve < 0.72 ? (woven && yw ? C.a3 : C.a2) : C.a1;
          else c = curve < 0.35 ? C.c2 : curve < 0.78 ? C.c1 : C.c0;
        } else if (y === 82) {
          c = stripe ? C.a0 : C.c0;
        } else {
          const sx = (x - 34) % 9;
          const sc = Math.round(Math.sin((sx / 9) * Math.PI) * 3.0);
          if (y > 84 + sc) continue;
          c = stripe ? (y === 84 + sc ? C.a0 : C.a1) : (y === 84 + sc ? C.c0 : C.c1);
        }
        put(x, y, c);
      }
    }

    // 7. Wrought-iron bracket mounted on left wall holding swinging sign
    rect(16, 74, 24, 4, C.iron);
    rect(16, 74, 24, 1, C.ironL);
    seg(28, 76, 40, 88, C.iron, 2);
    disc(16, 73, 2.2, C.b4);

    // Small welcoming terracotta pot by door corner
    rect(132, 128, 7, 7, C.r2); rect(131, 126, 9, 3, C.r3); rect(131, 128, 9, 1, C.r0);
    disc(135, 123, 3.6, C.v0); disc(134.5, 122.5, 2.8, C.v1); put(133.5, 121.5, C.v2);
  }

  buildBase();

  function drawSteam(cx, cy, r) {
    const x0 = Math.max(8, Math.floor(cx - r)), x1 = Math.min(N - 9, Math.ceil(cx + r));
    const y0 = Math.max(8, Math.floor(cy - r)), y1 = Math.min(N - 9, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / r, row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r;
        if (dx * dx + dy * dy > 1) continue;
        const l = -0.4 * dx - 0.55 * dy + 0.5;
        buf[row + x] = l > 0.72 ? C.m3 : l > 0.44 ? C.m2 : l > 0.2 ? C.m1 : C.m0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.set(base);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const swing = Math.round(Math.sin(t) * 3.0);

    // Rising sweet baking steam curls from brick oven chimney
    for (let k = 0; k < 8; k++) {
      const u = (f / P + k * 0.125) % 1;
      const sx = 60 + u * 13 + Math.sin(u * Math.PI * 2 + k * 0.5) * 2.8;
      const sy = 31 - u * 17;
      const r = 3.1 + Math.sin(u * Math.PI) * 4.5;
      if (sy > 12) drawSteam(sx, sy, r);
    }

    // Swinging hanging croissant signboard plaque
    const scx = 24 + swing;
    seg(19, 77, scx - 5, 86, C.iron, 1);
    seg(29, 77, scx + 5, 86, C.iron, 1);
    rect(scx - 13, 86, 26, 20, C.d1);
    rect(scx - 12, 87, 24, 18, C.d3);
    rect(scx - 10, 89, 20, 14, C.w4);
    put(scx - 13, 86, C.d0); put(scx + 12, 86, C.d0);
    put(scx - 13, 105, C.d0); put(scx + 12, 105, C.d0);
    drawCroissant(scx, 97, 0.85);

    // Selective dark warm outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_bakery_shop_hi;
},
function(){
const bld_stone_arch_bridge_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#201526"),
    olW: hex("#122e54"),
    // Dressed limestone ramp
    s0: hex("#3b374d"), s1: hex("#5e5a73"), s2: hex("#85829c"), s3: hex("#adb0c7"), s4: hex("#d4d7e8"), s5: hex("#eef0fa"),
    // Warm sandstone coping rail
    a0: hex("#6e5f59"), a1: hex("#998980"), a2: hex("#c4b5ab"), a3: hex("#e6dcd5"),
    // Moss & riverbank grass
    m0: hex("#1d4a26"), m1: hex("#337333"), m2: hex("#5eb045"), m3: hex("#9ad964"),
    f1: hex("#ff7aa4"), f2: hex("#ffe054"),
    // Clear sparkling river water
    w0: hex("#103263"), w1: hex("#195499"), w2: hex("#287ec7"), w3: hex("#4ba8eb"), w4: hex("#8cd6ff"), w5: hex("#d6f6ff"), w6: hex("#ffffff")
  };

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  let target = base;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function mossTuft(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        if (dx * dx + dy * dy > 1) continue;
        const l = -0.35 * dx - 0.55 * dy + 0.5 + (vnoise(x * 0.45, y * 0.45) - 0.5) * 0.36;
        put(x, y, l > 0.72 ? C.m3 : l > 0.48 ? C.m2 : l > 0.22 ? C.m1 : C.m0);
      }
    }
  }

  function isWater(x, y) {
    if (y < 97 || y > 138) return false;
    const k = (y - 97) / 41;
    const hw = 67 - Math.pow(Math.max(0, k - 0.48) / 0.52, 1.8) * 14;
    return Math.abs(x - 82) <= hw;
  }

  function buildBridgeLayer() {
    base.fill(0);
    target = base;

    // 1. Stone humpback arch bridge spanning x=14..150
    for (let x = 14; x <= 150; x++) {
      const u = (x - 82) / 68;
      const topY = Math.round(48 + u * u * 31);
      const botY = 114;
      for (let y = topY; y <= botY; y++) {
        const adx = (x - 82) / 35.5;
        const ady = (y - 109) / 31.5;
        const dist = Math.hypot(adx, ady);

        // Semicircular arch cutout with recessed shadowed inner vault soffit
        if (y <= 109 && dist < 1.0) {
          if (dist > 0.80 && y < 107) {
            const ang = Math.atan2(ady, adx);
            const block = Math.abs(Math.sin(ang * 10.5)) < 0.14;
            put(x, y, block || dist < 0.86 ? C.s0 : C.s1);
          }
          continue;
        }
        if (y > 109 && Math.abs(x - 82) < 34) continue;

        // Parapet rounded capstone rail (top 10px)
        if (y < topY + 10) {
          const joint = (x % 14 === 0);
          const ry = y - topY;
          const n = (vnoise(x * 0.25, y * 0.25) - 0.5) * 0.12;
          let c = ry === 0 ? C.s5 : ry < 3 ? C.a3 : ry < 6 ? C.a2 : ry < 8 ? C.a1 : C.s0;
          if (joint) c = C.s0;
          else if (n < -0.04 && ry >= 3 && ry < 8) c = C.a0;
          put(x, y, c);
          continue;
        }
        // Dark coping shadow lip beneath rail
        if (y < topY + 13) {
          put(x, y, y === topY + 10 ? C.s0 : C.s1);
          continue;
        }

        // Radial voussoir arch ring stones & prominent central keystone
        const isKey = Math.abs(x - 82) <= 5 && y < 80;
        if ((dist >= 1.0 && dist <= 1.29 && y <= 112) || isKey) {
          const ang = Math.atan2(ady, adx);
          const seam = Math.abs(Math.sin(ang * 10.5)) < 0.12 && !isKey;
          const idx = Math.floor((ang + Math.PI) * 10.5 / Math.PI);
          const n = (vnoise(x * 0.3, y * 0.3) - 0.5) * 0.16;
          let l = (idx % 2 === 0 ? 0.68 : 0.52) + n + (isKey ? 0.12 : 0);
          if (y < 92) l += 0.12;
          if (dist > 1.24 || seam || (isKey && (Math.abs(x - 82) === 5 || y === 79))) {
            put(x, y, C.s0);
          } else {
            const ramp = [C.s0, C.s1, C.s2, C.s3, C.s4, C.s5];
            let k = Math.floor(l * (ramp.length - 1));
            k = k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k;
            put(x, y, ramp[k]);
          }
          continue;
        }

        // Rounded ashlar stone masonry on spandrels & abutment piers
        const bh = 9, bw = 16;
        const row = Math.floor((y - 54) / bh);
        const off = (row % 2) * 8;
        const ly = (y - 54) % bh;
        const lx = (x + off) % bw;
        if (ly === bh - 1 || lx === bw - 1) { put(x, y, C.s0); continue; }
        const id = hash2(Math.floor((x + off) / bw), row);
        const grit = (vnoise(x * 0.28, y * 0.28) - 0.5) * 0.18;
        let l = 0.52 + (id - 0.5) * 0.24 + grit;
        if (ly === 0) l += 0.20;
        if (lx === 0) l += 0.10;
        if (ly === bh - 2) l -= 0.16;
        // Damp mossy darkening near waterline
        if (y > 102) l -= (y - 102) * 0.032;
        if (y > 106 && vnoise(x * 0.35, y * 0.35) > 0.6) {
          put(x, y, l > 0.35 ? C.m2 : C.m1);
          continue;
        }
        const ramp = [C.s0, C.s1, C.s2, C.s3, C.s4, C.s5];
        let k = Math.floor(l * (ramp.length - 1));
        k = k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k;
        put(x, y, ramp[k]);
      }
    }

    // 2. Decorative rounded stone bollards at ends & center apex
    for (const bx of [19, 82, 145]) {
      const u = (bx - 82) / 68;
      const by = Math.round(48 + u * u * 31);
      for (let dy = -8; dy <= 4; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          let c = dy < -4 ? C.s5 : dy < -1 ? C.s3 : dy < 2 ? C.s2 : C.s1;
          if (dx > 2) c = C.s1;
          if (dx === 5 || dy === 4) c = C.s0;
          put(bx + dx, by + dy, c);
        }
      }
      disc(bx, by - 9, 3.8, C.s4);
      disc(bx - 1, by - 10, 2.2, C.s5);
    }

    // 3. Soft mossy bank clusters & wildflowers flanking bridge abutments
    mossTuft(20, 106, 6.2); mossTuft(27, 110, 4.8);
    mossTuft(144, 106, 6.2); mossTuft(137, 110, 4.8);
    mossTuft(36, 94, 4.2); mossTuft(127, 92, 4.0);
    disc(19, 103, 1.5, C.f1); put(19, 103, C.f2);
    disc(143, 103, 1.5, C.f1); put(143, 103, C.f2);
    disc(36, 91, 1.2, C.f2);
  }

  buildBridgeLayer();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    const t = (f / P) * Math.PI * 2;
    const shift = (f / P) * 56;
    buf.fill(0);

    // 1. Clear blue flowing river underneath the arch
    for (let y = 97; y <= 138; y++) {
      const k = (y - 97) / 41;
      for (let x = 14; x <= 150; x++) {
        if (!isWater(x, y)) continue;
        const n = vnoise((x - shift) * 0.14, y * 0.25) - 0.5;
        let c = y < 104 ? C.w1 : y < 118 ? C.w2 : y < 129 ? C.w1 : C.w0;
        // Cool sky gleam band across middle water
        if (y > 110 && y < 125 && n > 0.08) c = C.w3;
        // Recessed dark arch water reflection under center vault
        if (y < 114 && Math.abs(x - 82) < 31 - (y - 97) * 0.4) c = y < 106 ? C.w0 : C.w1;
        buf[y * N + x] = c;
      }
    }

    // Smooth flowing current wave ribbons
    target = buf;
    for (let row = 0; row < 6; row++) {
      const wy = 104 + row * 5.8;
      const spd = row % 2 ? 1.0 : 1.45;
      for (let i = 0; i < 5; i++) {
        const wx = 20 + ((i * 28 + shift * spd + row * 11) % 124);
        const len = 10 + (i % 3) * 4;
        for (let dx = 0; dx < len; dx++) {
          const px = Math.round(wx + dx);
          const py = Math.round(wy + Math.sin(dx * 0.5 + t) * 0.6);
          if (isWater(px, py)) {
            const c = (dx > 2 && dx < len - 2) && (row >= 1 && row <= 3) ? C.w4 : C.w3;
            buf[py * N + px] = c;
          }
        }
      }
    }

    // 2. Overlay stone bridge mask cleanly over river
    for (let i = 0; i < N * N; i++) {
      if (base[i]) buf[i] = base[i];
    }

    // 3. Animated white foam lapping around both stone piers
    const foamBob = Math.round(Math.sin(t * 2) * 1.1);
    for (const px0 of [26, 114]) {
      for (let dx = 0; dx < 24; dx++) {
        const fy = 113 + (dx % 4 === 0 ? foamBob : 0);
        const x = px0 + dx;
        if (isWater(x, fy)) buf[fy * N + x] = dx % 3 === 0 ? C.w6 : C.w5;
        if (isWater(x, fy + 1) && dx % 2 === 0) buf[(fy + 1) * N + x] = C.w4;
      }
    }

    // 4. Twinkling diamond sparkles across clear blue current
    const sparks = [[56, 116, 0], [88, 121, 12], [72, 128, 24], [108, 118, 36], [42, 124, 18], [96, 113, 6]];
    for (const [sx, sy, at] of sparks) {
      const dt = (f - at + P) % P;
      if (dt < 12) {
        const r = Math.round(Math.sin((dt / 12) * Math.PI) * 3.2);
        const mx = Math.round(sx + Math.sin(t) * 3);
        if (isWater(mx, sy) && r >= 1) {
          buf[sy * N + mx] = C.w6;
          for (let k = 1; k <= r; k++) {
            const c = k === r ? C.w4 : C.w5;
            if (isWater(mx - k, sy)) buf[sy * N + mx - k] = c;
            if (isWater(mx + k, sy)) buf[sy * N + mx + k] = c;
            if (k <= 2 && isWater(mx, sy - k)) buf[(sy - k) * N + mx] = c;
            if (k <= 2 && isWater(mx, sy + k)) buf[(sy + k) * N + mx] = c;
          }
        }
      }
    }

    // Selective dark stone & water outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = y > 114 ? C.olW : C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_stone_arch_bridge_hi;
}
]);
