window.pixelBatch("8811-mono",[
function(){
const food_shrimp_gratin_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  // Contact shadow
  for (let y = 128; y <= 145; y++) {
    for (let x = 20; x <= 136; x++) {
      const u = (x - 78) / 56, v = (y - 136) / 8;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Left & right ear loop handles of porcelain baking dish
  ell(23, 93, 11.5, 8.2, 0, (x, y, u, v) => {
    if (u * u + v * v < 0.34) return 0;
    return bayer(x, y) < (v < 0 ? 0.04 : 0.35) ? 1 : 2;
  });
  ell(133, 93, 11.5, 8.2, 0, (x, y, u, v) => {
    if (u * u + v * v < 0.34) return 0;
    return bayer(x, y) < (v < 0 ? 0.14 : 0.58) ? 1 : 2;
  });
  stamp(3);

  // Fluted oval white porcelain gratin dish body
  for (let y = 84; y <= 129; y++) {
    const t = (y - 84) / 45;
    const hw = 53 - t * 7.5;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const nx = (x - 78) / hw;
      const flute = Math.sin(x * 0.55);
      let dark = 0.08 + 0.24 * nx + 0.16 * t;
      if (flute > 0.55) dark += 0.32;
      else if (flute < -0.5) dark -= 0.08;
      if (y > 121 && ((x + y) % 3 === 0)) dark += 0.22;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.88) ? 1 : 2;
    }
  }
  ell(78, 123, 45.5, 10, 0, (x, y, u) => (bayer(x, y) < (0.28 + 0.28 * u) ? 1 : 2));

  // Top rim and blistered golden-brown broiled cheese crust
  ell(78, 86, 54, 25.5, 0, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.8) {
      if (h2(x >> 1, y >> 1) > 0.86) return 1;
      return v < -0.05 ? 2 : (bayer(x, y) < 0.18 ? 1 : 2);
    }
    const blister = Math.sin(x * 0.32) * Math.cos(y * 0.38) * 0.24;
    const toast = (h2(Math.floor(x / 4), Math.floor(y / 4)) - 0.5) * 0.42;
    let dark = 0.32 + 0.18 * u + 0.16 * v + blister + toast;
    if (d > 0.63) dark += 0.36; // toasted crispy rim ring
    if (blister < -0.14 && toast < 0) dark = 0.04;
    return bayer(x, y) < clamp(dark, 0, 0.96) ? 1 : 2;
  });
  stamp(3);

  // Peeking curved macaroni tubes
  for (const [mx, my, ang] of [[47, 90, -0.5], [104, 95, 0.4], [76, 102, -0.15]]) {
    ell(mx, my, 10.2, 5.2, ang, (x, y, u, v) => {
      if (Math.abs(v) < 0.22 && Math.abs(u) < 0.42) return 1;
      return bayer(x, y) < (0.04 + 0.2 * v) ? 1 : 2;
    });
  }
  stamp(2);

  // Two plump curled shrimp emerging from cheese crust (iconic striped tails)
  function shrimp(cx, cy, ang) {
    ell(cx, cy, 15, 9.2, ang, (x, y, u, v) => {
      if (u > -0.25 && u < 0.45 && v > 0.28) return 0;
      const band = Math.sin((u + 0.2) * 8) > 0.35;
      if (band) return bayer(x, y) < 0.06 ? 1 : 2;
      let dark = 0.44 + 0.22 * u + 0.26 * v;
      if (v > 0.2 && ((x + y) % 3 === 0)) dark += 0.2;
      return bayer(x, y) < clamp(dark, 0.15, 0.92) ? 1 : 2;
    });
    // Fanned tailfin
    const tx = cx + (ang < 0 ? 13 : -13), ty = cy + 2;
    ell(tx, ty, 5.2, 3.6, ang * -1.4, (x, y, u) => (bayer(x, y) < (0.72 + 0.2 * Math.abs(u)) ? 1 : 2));
  }
  shrimp(62, 78, -0.35);
  shrimp(94, 81, 0.35);
  stamp(3);

  // Parsley sprig centered between shrimp
  for (const [gx, gy, r] of [[78, 86, 4.0], [74, 85, 3.0], [82, 85, 3.0], [78, 82, 3.2]]) {
    ell(gx, gy, r, r * 0.85, 0, () => 1);
  }
  layer[82 * N + 78] = 2;
  layer[85 * N + 75] = 2;
  stamp(1);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function bubble(cx, cy, phase) {
    if (phase === 0) return;
    if (phase === 1) {
      disc(cx, cy, 3.2, 1);
      disc(cx, cy, 1.5, 2);
    } else if (phase === 2) {
      disc(cx, cy, 5.2, 1);
      disc(cx, cy, 3.1, 2);
      plot(cx - 1, cy - 1, 2);
    } else {
      for (const [dx, dy] of [[-4, -3], [4, -3], [-3, 3], [3, 3]]) disc(cx + dx, cy + dy, 1.1, 1);
      disc(cx, cy - 2, 1.2, 2);
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.8;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  const seq = [0, 0, 1, 2, 2, 3, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Simmering bubbling baked cheese blisters
    bubble(46, 77, seq[f % 16]);
    bubble(84, 69, seq[(f + 6) % 16]);
    bubble(110, 86, seq[(f + 11) % 16]);
    bubble(59, 98, seq[(f + 3) % 16]);

    drawSteam(47, 56, 32, f, 0);
    drawSteam(78, 51, 34, f, 2.2);
    drawSteam(109, 57, 30, f, 1.1);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_shrimp_gratin_mono;
},
function(){
const food_beef_stew_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  // Contact shadow
  for (let y = 130; y <= 145; y++) {
    for (let x = 22; x <= 134; x++) {
      const u = (x - 78) / 53, v = (y - 137) / 7;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Cast-iron cocotte ear handles
  ell(26, 89, 10.5, 6.5, 0, (x, y, u, v) => (v < 0 ? (bayer(x, y) < 0.25 ? 1 : 2) : 1));
  ell(130, 89, 10.5, 6.5, 0, (x, y, u, v) => (v < 0 ? (bayer(x, y) < 0.55 ? 1 : 2) : 1));
  stamp(3);

  // Heavy enameled casserole pot body (bold woodcut shading + left glossy streak)
  for (let y = 74; y <= 129; y++) {
    const t = (y - 74) / 55;
    const hw = 50 - Math.pow(t, 2.3) * 7;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const nx = (x - 78) / hw;
      // Sleek curved white enamel reflection strip on left side
      if (nx > -0.68 && nx < -0.45 && t > 0.16 && t < 0.78) {
        layer[y * N + x] = 2;
        continue;
      }
      if (nx > -0.45 && nx < -0.37 && t > 0.24 && t < 0.72) {
        layer[y * N + x] = ((y & 1) === 0) ? 2 : 1;
        continue;
      }
      // Subtle molded horizontal ridge line
      if (y === 89 || y === 90) {
        layer[y * N + x] = nx < 0.25 ? 2 : 1;
        continue;
      }
      if (y === 92 || y === 93) {
        layer[y * N + x] = 1;
        continue;
      }
      let dark = 0.62 + 0.34 * nx + 0.14 * t;
      if (nx > 0.25 && ((x + y) % 3 === 0)) dark += 0.24;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0.38, 0.99) ? 1 : 2;
    }
  }
  ell(78, 127, 42.5, 7.5, 0, (x, y, u) => (bayer(x, y) < (0.76 + 0.22 * u) ? 1 : 2));

  // Crisp bright enameled rim & velvety dark demi-glace surface
  ell(78, 74, 51, 24, 0, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.84) return v < 0 ? 2 : (bayer(x, y) < 0.18 ? 1 : 2);
    if (d > 0.75) return 1;
    // Rich dark demi-glace pool
    const dark = 0.72 + 0.2 * d + 0.08 * u;
    return bayer(x, y) < clamp(dark, 0.66, 0.98) ? 1 : 2;
  });
  stamp(3);

  // Hearty chunks floating in the demi-glace (crisp bright highlights for clear 1-bit readability)
  // Braised beef chunks with subtle pale top rim edge
  ell(62, 72, 14.5, 10.2, -0.2, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.65 && v < -0.15 && u < 0.25) return 2;
    const fib = Math.sin(x * 0.36 - y * 0.24);
    let dark = 0.44 + 0.2 * u + 0.26 * v + (fib > 0.4 ? 0.24 : -0.16);
    if (u < -0.25 && v < -0.2) dark -= 0.24;
    return bayer(x, y) < clamp(dark, 0.14, 0.92) ? 1 : 2;
  });
  ell(97, 77, 12.8, 9.0, 0.25, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.66 && v < -0.15 && u < 0.25) return 2;
    let dark = 0.46 + 0.22 * u + 0.26 * v;
    if (u < -0.2 && v < -0.2) dark -= 0.22;
    return bayer(x, y) < clamp(dark, 0.16, 0.92) ? 1 : 2;
  });
  // Carrot chunks (brighter clean diagonal hatch)
  ell(80, 65, 8.8, 6.8, 0, (x, y, u, v) => (((x + y) % 4 === 0 || bayer(x, y) < 0.1 + 0.18 * v) ? 1 : 2));
  ell(49, 82, 8.4, 6.4, 0, (x, y, u, v) => (((x + y) % 4 === 0 || bayer(x, y) < 0.1 + 0.18 * v) ? 1 : 2));
  // Golden tender potato cube (bright paper white + edge stipple)
  ell(79, 84, 9.8, 6.6, 0, (x, y, u, v) => (bayer(x, y) < (v > 0.2 ? 0.26 : 0.02) ? 1 : 2));
  // Broccoli floret clusters tucked back-right
  for (const [bx, by, br] of [[102, 64, 7.0], [109, 67, 5.8], [97, 69, 5.2], [104, 59, 5.2]]) {
    ell(bx, by, br, br * 0.85, 0, (x, y, u, v) => (bayer(x, y) < (0.34 + 0.28 * v + ((x + y) % 4 === 0 ? 0.2 : 0)) ? 1 : 2));
  }
  stamp(3);

  // Elegant heavy-cream swirl ribbon gracefully draped over stew
  const creamPts = [];
  for (let i = 0; i <= 64; i++) {
    const t = i / 64;
    const ang = t * Math.PI * 2.1 - 0.6;
    const rad = 4.5 + t * 23;
    const cx = Math.round(74 + Math.cos(ang) * rad * 1.16);
    const cy = Math.round(74 + Math.sin(ang) * rad * 0.45);
    if (cx > 38 && cx < 118 && cy > 56 && cy < 94) {
      creamPts.push([cx, cy]);
    }
  }
  for (const [cx, cy] of creamPts) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) base[(cy + dy) * N + (cx + dx)] = 1;
    }
  }
  for (const [cx, cy] of creamPts) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 1) base[(cy + dy) * N + (cx + dx)] = 2;
    }
  }

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function simmer(cx, cy, st) {
    if (st === 0) return;
    if (st === 1) {
      disc(cx, cy, 2.4, 2);
    } else if (st === 2) {
      disc(cx, cy, 4.4, 1);
      disc(cx, cy, 2.7, 2);
    } else {
      for (const [dx, dy] of [[-3, -2], [3, -2], [0, 3]]) disc(cx + dx, cy + dy, 1.1, 2);
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.18 - f * Math.PI / 24 + phase) * 5.0;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  const seq = [0, 0, 1, 2, 2, 1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Gentle sparkle bead gliding along the heavy cream swirl
    const hi = Math.floor((f / 48) * creamPts.length);
    const p = creamPts[hi];
    if (p) {
      disc(p[0], p[1], 3.2, 1);
      disc(p[0], p[1], 2.0, 2);
    }

    simmer(46, 69, seq[f % 16]);
    simmer(92, 89, seq[(f + 8) % 16]);
    simmer(64, 86, seq[(f + 12) % 16]);

    drawSteam(49, 53, 34, f, 0);
    drawSteam(78, 47, 36, f, 2.2);
    drawSteam(107, 52, 31, f, 1.1);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_beef_stew_mono;
},
function(){
const food_minestrone_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  function thickLine(x0, y0, x1, y1, r) {
    const steps = Math.max(10, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const m = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const sx = x0 + (x1 - x0) * i / steps;
      const sy = y0 + (y1 - y0) * i / steps;
      for (let dy = -m; dy <= m; dy++) {
        for (let dx = -m; dx <= m; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const px = Math.round(sx + dx), py = Math.round(sy + dy);
            if (px >= 4 && py >= 4 && px < N - 4 && py < N - 4) {
              const grain = ((px - py) % 4 === 0) || (dx > r * 0.25);
              layer[py * N + px] = grain ? 1 : 2;
            }
          }
        }
      }
    }
  }

  // Ground shadow
  for (let y = 131; y <= 145; y++) {
    for (let x = 34; x <= 122; x++) {
      const u = (x - 78) / 41, v = (y - 137) / 6.5;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Wooden soup spoon leaning out behind bowl right edge
  thickLine(96, 72, 132, 26, 4.8);
  ell(132, 26, 5.2, 4.8, (x, y, u, v) => (bayer(x, y) < (0.18 + 0.35 * u) ? 1 : 2));
  stamp(3);

  // Footed white porcelain soup bowl with cheerful bold stripe
  ell(76, 128, 28, 7.2, (x, y, u) => (bayer(x, y) < (0.14 + 0.28 * u) ? 1 : 2));
  for (let y = 67; y <= 129; y++) {
    const t = (y - 67) / 62;
    const hw = 56 * Math.sqrt(Math.max(0.24, 1 - Math.pow(t, 2.0) * 0.78));
    for (let x = Math.round(76 - hw); x <= Math.round(76 + hw); x++) {
      const nx = (x - 76) / hw;
      if (y >= 94 && y <= 99) {
        layer[y * N + x] = (nx > 0.32 || ((x + y) % 2 === 0)) ? 1 : 2;
        continue;
      }
      if (y === 92 || y === 101) {
        layer[y * N + x] = 1;
        continue;
      }
      let dark = 0.06 + 0.24 * nx + 0.14 * t;
      if (nx > 0.35 && ((x + y) % 4 === 0)) dark += 0.25;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.85) ? 1 : 2;
    }
  }

  // Vibrant textured tomato soup top ellipse
  ell(76, 70, 56, 23, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.84) return v < 0 ? 2 : (bayer(x, y) < 0.16 ? 1 : 2);
    if (d > 0.74) return 1;
    // Rich tomato broth mid-dark tone so white beans & veggies pop cleanly!
    const dens = 0.56 + 0.16 * d + 0.12 * u;
    return bayer(x, y) < clamp(dens, 0.42, 0.88) ? 1 : 2;
  });
  stamp(3);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawBean(cx, cy) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = (dx / 4.8) ** 2 + (dy / 3.4) ** 2;
        if (d <= 1.35 && d > 0.85) plot(cx + dx, cy + dy, 1);
        else if (d <= 0.85) plot(cx + dx, cy + dy, 2);
      }
    }
    plot(cx + 2, cy + 1, 1);
  }

  function drawCarrot(cx, cy) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const edge = Math.abs(dx) === 4 || Math.abs(dy) === 4;
      if (edge) plot(cx + dx, cy + dy, 1);
      else plot(cx + dx, cy + dy, ((dx + dy) % 3 === 0) ? 1 : 2);
    }
  }

  function drawZucc(cx, cy) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const edge = Math.abs(dx) === 4 || Math.abs(dy) === 4;
      if (edge) plot(cx + dx, cy + dy, 1);
      else plot(cx + dx, cy + dy, (dx > 0 || dy > 0) ? 1 : 2);
    }
  }

  function drawPasta(cx, cy) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = (dx / 5.0) ** 2 + (dy / 3.6) ** 2;
      if (d <= 1.3 && d > 0.78) plot(cx + dx, cy + dy, 1);
      else if (d <= 0.78 && d > 0.25) plot(cx + dx, cy + dy, 2);
      else if (d <= 0.25) plot(cx + dx, cy + dy, 1);
    }
  }

  function drawParsley(cx, cy) {
    disc(cx, cy, 2.8, 1);
    disc(cx + 2, cy - 1, 2.1, 1);
    plot(cx, cy - 1, 2);
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.8;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    const b1 = Math.sin(f * Math.PI / 12) > 0.4 ? 2 : 0;
    const b2 = Math.sin(f * Math.PI / 12 + 2.1) > 0.4 ? 2 : 0;
    const b3 = Math.sin(f * Math.PI / 12 + 4.2) > 0.4 ? 2 : 0;

    drawBean(48, 67 + b1);
    drawBean(96, 77 + b2);
    drawBean(64, 80 + b3);
    drawCarrot(66, 58 + b2);
    drawCarrot(107, 68 + b3);
    drawCarrot(42, 77 + b1);
    drawZucc(55, 75 + b3);
    drawZucc(86, 60 + b1);
    drawZucc(103, 76 + b2);
    drawPasta(78, 75 + b2);
    drawPasta(59, 63 + b1);
    drawPasta(94, 65 + b3);
    drawParsley(72, 68 + b1);
    drawParsley(89, 73 + b3);
    drawParsley(76, 56 + b2);

    const p = f % 24;
    if (p < 12) disc(38, 63, 2.2, 2);
    if (p >= 8 && p < 20) disc(71, 83, 2.2, 2);
    if (p >= 14) disc(114, 74, 2.2, 2);

    drawSteam(46, 51, 33, f, 0);
    drawSteam(74, 44, 34, f, 2.2);
    drawSteam(100, 49, 30, f, 1.1);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_minestrone_mono;
},
function(){
const food_anpan_sesame_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // Pre-build ground shadow & tiny bakery crumbs
  const ground = new Uint8Array(N * N);
  for (let y = 127; y <= 144; y++) {
    for (let x = 16; x <= 140; x++) {
      const u = (x - 78) / 59, v = (y - 135) / 8;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) ground[y * N + x] = 1;
    }
  }
  for (const [cx, cy] of [[31, 137], [126, 135]]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) ground[(cy + dy) * N + (cx + dx)] = (dx + dy <= 0) ? 2 : 1;
    }
  }

  function bakeState(squish) {
    const dst = new Uint8Array(ground);
    const layer = new Uint8Array(N * N);
    const rx = 59 + squish * 2.2;
    const ry = 41 - squish * 1.8;
    const cy = 91 + squish * 1.5;

    // Pale baked golden waist skirt around lower rim
    for (let y = Math.floor(cy - 10); y <= Math.ceil(cy + ry + 6); y++) {
      for (let x = Math.floor(78 - rx - 2); x <= Math.ceil(78 + rx + 2); x++) {
        const u = (x - 78) / (rx * 0.98);
        const v = (y - (cy + 12)) / (ry * 0.68);
        if (u * u + v * v <= 1) {
          const dark = Math.max(0, 0.04 + 0.16 * u + 0.18 * v);
          layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.5) ? 1 : 2;
        }
      }
    }

    // Glossy domed chestnut-brown baked upper bun
    for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(78 - rx - 2); x <= Math.ceil(78 + rx + 2); x++) {
        const u = (x - 78) / rx;
        const v = (y - (cy - 2)) / ry;
        if (u * u + v * v > 1 || v > 0.6) continue;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z);
        let dark = 0.78 - 0.68 * lit + (h2(x >> 1, y >> 1) - 0.5) * 0.08;
        // Curved glossy glaze highlight arc upper-left
        if (u > -0.68 && u < -0.2 && v > -0.68 && v < -0.2 && Math.abs(Math.hypot(u, v) - 0.6) < 0.12) {
          dark = 0.0;
        }
        // Subtle woodcut contour shadow along lower curve
        if (v > 0.34 && ((x + y) % 4 === 0)) dark += 0.2;
        // Pressed navel dimple at crown
        const du = (x - 78) / 17.5, dv = (y - (cy - 15)) / 9.8;
        const dd = du * du + dv * dv;
        if (dd < 1.0) dark += (1 - dd) * 0.52;
        if (dd < 0.42) dark = 0.94;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.96) ? 1 : 2;
      }
    }

    // Crisp glossy bakery specular spot
    for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
      if ((dx / 5) ** 2 + (dy / 3) ** 2 <= 1) layer[(Math.round(cy - 19) + dy) * N + (48 + dx)] = 2;
    }

    // Nutty black sesame seeds with crisp white glint dots inside dimple
    const seeds = [
      [-7, -18], [0, -21], [7, -18], [-5, -14], [2, -14], [9, -13],
      [-10, -11], [-2, -9], [5, -11], [0, -16], [7, -9], [-7, -9],
      [-13, -15], [13, -14]
    ];
    for (const [ox, oy] of seeds) {
      const sx = 78 + ox, sy = Math.round(cy + oy);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
        if ((dx / 2.6) ** 2 + (dy / 1.9) ** 2 <= 1) layer[(sy + dy) * N + (sx + dx)] = 1;
      }
      layer[(sy - 1) * N + (sx - 1)] = 2;
    }

    // Stamp bold 3px ink outline
    for (let y = 3; y < N - 3; y++) {
      const row = y * N;
      for (let x = 3; x < N - 3; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= 3 && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) dst[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) dst[i] = layer[i];
    return dst;
  }

  const states = [-1, 0, 1].map(bakeState);
  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.8;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const wave = Math.sin(f * Math.PI / 12);
    const sIdx = wave > 0.55 ? 2 : wave < -0.55 ? 0 : 1;
    grid.set(states[sIdx]);

    const r1 = Math.round(8 * pulse((f + 42) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(48, 67, r1);
    const r2 = Math.round(7 * pulse((f + 18) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(106, 76, r2);

    drawSteam(52, 46, 30, f, 0);
    drawSteam(78, 39, 28, f, 2.1);
    drawSteam(105, 48, 30, f, 1.0);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_anpan_sesame_mono;
},
function(){
const food_salt_butter_roll_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  // Ground shadow + glistening melted butter pool beneath roll
  for (let y = 115; y <= 134; y++) {
    for (let x = 16; x <= 140; x++) {
      const u = (x - 78) / 58, v = (y - 124) / 8.5;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }
  ell(78, 118, 28, 5.5, 0, (x, y, u, v) => (u * u + v * v < 0.55 ? 2 : 1));
  stamp(1);

  // Overlapping crescent rolled dough layers
  function rollBand(cx, cy, rx, ry, ang, isCenter) {
    ell(cx, cy, rx, ry, ang, (x, y, u, v) => {
      // Pale flaky exposed dough seam near bottom
      if (v > 0.62 && !isCenter) return bayer(x, y) < 0.08 ? 1 : 2;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lit = Math.max(0, -0.35 * u - 0.55 * v + 0.72 * z);
      let dark = 0.68 - 0.66 * lit;
      if (isCenter && v < -0.25 && Math.abs(u) < 0.55) dark -= 0.16;
      if (v > 0.35 && ((x + y) % 4 === 0)) dark += 0.2;
      if (v > 0.55 && Math.abs(u) < 0.55) dark = 0.08;
      return bayer(x, y) < clamp(dark, 0, 0.92) ? 1 : 2;
    });
    stamp(3);
  }

  rollBand(28, 111, 17, 12.5, -0.55, false);
  rollBand(128, 111, 17, 12.5, 0.55, false);
  rollBand(42, 102, 22, 18, -0.38, false);
  rollBand(114, 102, 22, 18, 0.38, false);
  rollBand(59, 92, 25, 23, -0.18, false);
  rollBand(97, 92, 25, 23, 0.18, false);
  rollBand(78, 90, 29, 27, 0, true);

  // Cute top rolled flap seam peak
  ell(78, 72, 14.5, 6.5, 0.08, (x, y, u, v) => (bayer(x, y) < (v < 0 ? 0.04 : 0.62) ? 1 : 2));
  stamp(2);

  // Crisp faceted rock salt crystals resting across crust ridge
  const salts = [[55, 80], [67, 73], [81, 79], [93, 75], [105, 85], [72, 90]];
  for (const [sx, sy] of salts) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 3) layer[(sy + dy) * N + (sx + dx)] = 1;
    }
    for (let dy = -2; dy <= 1; dy++) for (let dx = -2; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) layer[(sy + dy) * N + (sx + dx)] = 2;
    }
  }
  stamp(1);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.8;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Sparkling rock salt crystals
    const r1 = Math.round(8 * pulse((f + 44) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(67, 73, r1);
    const r2 = Math.round(7 * pulse((f + 28) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(93, 75, r2);
    const r3 = Math.round(7 * pulse((f + 12) % 48, 0, 3, 5, 9));
    if (r3 >= 2) star(72, 90, r3);

    // Warm butter sheen pulsing near base
    if ((f % 24) < 12) {
      disc(72, 118, 2.2, 2);
      disc(84, 118, 2.0, 2);
    }

    drawSteam(50, 56, 36, f, 0);
    drawSteam(78, 49, 36, f, 2.2);
    drawSteam(106, 56, 34, f, 1.1);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_salt_butter_roll_mono;
},
function(){
const drink_iced_matcha_latte_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);
  const swirlPixels = [];

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  function drawStraw(tMax) {
    for (let t = 0; t <= tMax; t += 0.5) {
      const sx = 86 + t * 1.1;
      const sy = 56 - t * 1.94;
      for (let w = -4; w <= 4; w++) {
        const px = Math.round(sx + w), py = Math.round(sy);
        if (px < 5 || py < 5 || px >= N - 5 || py >= N - 5) continue;
        layer[py * N + px] = (w === -3 || w === -2) ? 2 : (w >= 2 || bayer(px, py) < 0.68 ? 1 : 2);
      }
    }
    ell(109, 15, 5.0, 2.6, (x, y, u, v) => (u * u + v * v < 0.6 ? 1 : 2));
  }

  // Contact shadow
  for (let y = 132; y <= 145; y++) {
    for (let x = 38; x <= 114; x++) {
      const u = (x - 76) / 36, v = (y - 138) / 6;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Diagonal cafe straw rising behind rim
  drawStraw(21);
  stamp(3);

  // Tapered clear plastic iced cafe cup (rich dark matcha top + creamy white milk bottom)
  const topY = 53, botY = 135;
  for (let y = topY; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const hw = 38 - t * 9.0;
    for (let x = Math.round(76 - hw); x <= Math.round(76 + hw); x++) {
      const nx = (x - 76) / hw;
      if (Math.abs(nx) > 0.9) {
        layer[y * N + x] = nx < 0 ? 2 : (bayer(x, y) < 0.42 ? 1 : 2);
        continue;
      }
      if (y > 128) {
        layer[y * N + x] = bayer(x, y) < (0.14 + 0.25 * Math.max(0, nx)) ? 1 : 2;
        continue;
      }
      // Marbled organic wave separating deep matcha and milk
      const wave = Math.sin((x - 44) * 0.15) * 5.2 + Math.cos((x - 36) * 0.085) * 3.4;
      const border = 91 + wave;
      if (y < border - 3.5) {
        let dark = 0.68 + 0.2 * nx + (y - topY) * 0.002;
        if (Math.abs(nx + 0.55) < 0.13) dark = 0.04; // clear glossy cup streak
        if (nx > 0.3 && ((x + y) % 3 === 0)) dark += 0.2;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.96) ? 1 : 2;
      } else if (y < border + 6.5) {
        const m = (y - (border - 3.5)) / 10.0;
        let dark = 0.58 * (1 - m) + 0.12 * nx;
        if (Math.abs(nx + 0.55) < 0.13) dark = 0.0;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.85) ? 1 : 2;
        swirlPixels.push(y * N + x);
      } else {
        let dark = Math.max(0, 0.02 + 0.12 * nx + (y - 100) * 0.002);
        if (Math.abs(nx + 0.55) < 0.13) dark = 0.0;
        if (nx > 0.55 && ((x + y) % 5 === 0)) dark += 0.15;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.45) ? 1 : 2;
      }
    }
  }
  ell(76, 134, 29, 6, (x, y, u) => (bayer(x, y) < (0.18 + 0.3 * u) ? 1 : 2));

  // Top oval liquid surface & crisp snap-on rim
  ell(76, 53, 39, 12.2, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.84) return v < 0 ? 2 : (bayer(x, y) < 0.2 ? 1 : 2);
    if (d > 0.74) return 2;
    return bayer(x, y) < (0.62 + 0.18 * u + 0.14 * v) ? 1 : 2;
  });
  ell(76, 58, 39.2, 11.6, (x, y, u, v) => {
    const d = u * u + v * v;
    return (v > 0.25 && d > 0.76 && d < 1.0) ? 2 : 0;
  });
  drawStraw(18);
  stamp(3);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function drawIce(cx, cy, r) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) === r && Math.abs(dy) === r) continue;
        const border = Math.abs(dx) === r || Math.abs(dy) === r;
        if (border) plot(x0 + dx, y0 + dy, 1);
        else if (dx + dy > r * 0.45) plot(x0 + dx, y0 + dy, bayer(x0 + dx, y0 + dy) < 0.28 ? 1 : 2);
        else plot(x0 + dx, y0 + dy, 2);
      }
    }
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Floating bobbing ice cubes
    const b1 = Math.round(Math.sin(f * Math.PI / 24) * 2.2);
    const b2 = Math.round(Math.sin(f * Math.PI / 24 + 2.2) * 2.2);
    drawIce(61, 67 + b1, 8);
    drawIce(85, 74 + b2, 8);
    drawIce(71, 55 + b2, 6);

    // Shimmer wave crossing the marbled matcha-milk interface
    const sw = (f % 24) * 3.5 - 10;
    for (let i = 0; i < swirlPixels.length; i++) {
      const idx = swirlPixels[i];
      const x = idx % N;
      const d = Math.abs((x - 42) - sw);
      if (d < 3.4) grid[idx] = 2;
    }

    // Crisp vertical cup reflection dashes
    for (let y = 66; y <= 122; y++) {
      if (y % 9 >= 2) {
        const rx = Math.round(48 + (y - 66) * 0.14);
        plot(rx, y, 2);
        plot(rx + 1, y, 2);
      }
    }

    const r1 = Math.round(8 * pulse((f + 42) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(54, 76, r1);
    const r2 = Math.round(7 * pulse((f + 18) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(95, 111, r2);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_matcha_latte_mono;
},
function(){
const drink_hojicha_latte_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);
  const foamPixels = [];

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  // Ground shadow
  for (let y = 128; y <= 144; y++) {
    for (let x = 26; x <= 116; x++) {
      const u = (x - 71) / 43, v = (y - 136) / 7;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Chunky stoneware mug handle on right side
  for (let y = 78; y <= 118; y++) {
    for (let x = 102; x <= 135; x++) {
      const u = (x - 110) / 21, v = (y - 98) / 18;
      const d = u * u + v * v;
      if (d > 1.0 || d < 0.34 || x < 106) continue;
      let dark = 0.14 + 0.36 * u + 0.25 * v;
      if (v > 0.35 && ((x + y) % 3 === 0)) dark += 0.22;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.92) ? 1 : 2;
    }
  }
  stamp(3);

  // Cozy wide rounded ceramic mug with speckled unglazed clay base band
  for (let y = 66; y <= 131; y++) {
    const t = (y - 66) / 65;
    const hw = 45 - Math.pow(Math.max(0, t - 0.55) / 0.45, 1.8) * 9.0;
    for (let x = Math.round(69 - hw); x <= Math.round(69 + hw); x++) {
      const nx = (x - 69) / hw;
      if (y >= 113) {
        // Dark rustic stoneware clay base band
        let dark = 0.54 + 0.28 * nx + (y - 113) * 0.012;
        if (h2(x >> 1, y >> 1) > 0.84) dark += 0.35;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0.32, 0.98) ? 1 : 2;
        continue;
      }
      if (y === 111 + Math.round(Math.sin(x * 0.28) * 1.4)) {
        layer[y * N + x] = 1;
        continue;
      }
      let dark = 0.08 + 0.26 * nx + 0.06 * t;
      if (nx > -0.68 && nx < -0.45 && t > 0.2 && t < 0.82) dark = 0.0;
      if (nx > 0.4 && ((x + y) % 4 === 0)) dark += 0.22;
      if (h2(x >> 1, y >> 1) > 0.95) dark = 0.95; // subtle stoneware speckle
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.95) ? 1 : 2;
    }
  }
  ell(69, 130, 36, 6.5, (x, y, u) => (bayer(x, y) < (0.68 + 0.26 * u) ? 1 : 2));

  // Wide oval mouth showing roasted brown hojicha ring & creamy marbled microfoam
  ell(69, 69, 45, 20.5, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.84) return v < 0 ? 2 : (bayer(x, y) < 0.16 ? 1 : 2);
    if (d > 0.72) return 1;
    if (d > 0.52) return bayer(x, y) < (0.62 + 0.14 * u) ? 1 : 2;
    const swirl = Math.sin(Math.atan2(v, u) * 2 + d * 6) * 0.25;
    if (d < 0.36 && v < 0.16) foamPixels.push(y * N + x);
    return bayer(x, y) < clamp(0.14 + 0.18 * v - swirl * 0.4, 0, 0.65) ? 1 : 2;
  });

  // Delicate roasted hojicha tea leaf dusting specks
  const specks = [
    [57, 67], [64, 62], [74, 64], [81, 69], [67, 72],
    [52, 69], [77, 61], [85, 67], [62, 74], [71, 69]
  ];
  for (const [dx, dy] of specks) {
    layer[dy * N + dx] = 1;
    layer[dy * N + dx + 1] = 1;
    if (h2(dx, dy) > 0.45) layer[(dy + 1) * N + dx] = 1;
  }
  // Tiny latte heart center accent
  for (const [hx, hy] of [[67, 67], [71, 67], [69, 70], [68, 68], [70, 68], [69, 69]]) {
    layer[hy * N + hx] = 1;
  }
  stamp(3);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.18 - f * Math.PI / 24 + phase) * 5.0;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Subtle velvety highlight breathing across microfoam swirl
    const sw = (f % 24) * 3.2 - 12;
    for (let i = 0; i < foamPixels.length; i++) {
      const idx = foamPixels[i];
      const x = idx % N;
      if (Math.abs((x - 52) - sw) < 3.0) grid[idx] = 2;
    }

    drawSteam(47, 50, 35, f, 0);
    drawSteam(69, 43, 33, f, 2.2);
    drawSteam(91, 50, 33, f, 1.1);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_hojicha_latte_mono;
},
function(){
const drink_chai_latte_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  // Ground shadow
  for (let y = 128; y <= 144; y++) {
    for (let x = 42; x <= 124; x++) {
      const u = (x - 83) / 40, v = (y - 136) / 7;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Curved ceramic mug handle on LEFT side
  for (let y = 80; y <= 120; y++) {
    for (let x = 21; x <= 53; x++) {
      const u = (x - 45) / 19, v = (y - 100) / 18;
      const d = u * u + v * v;
      if (d > 1.0 || d < 0.34 || x > 50) continue;
      let dark = 0.48 - 0.25 * u + 0.28 * v;
      if (v > 0.3 && ((x + y) % 3 === 0)) dark += 0.22;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0.14, 0.95) ? 1 : 2;
    }
  }
  stamp(3);

  // Tall rustic dark-glazed ceramic mug (contrasts cleanly with bright white foam)
  for (let y = 68; y <= 131; y++) {
    const t = (y - 68) / 63;
    const hw = 39 - Math.pow(t, 1.8) * 4.5;
    for (let x = Math.round(85 - hw); x <= Math.round(85 + hw); x++) {
      const nx = (x - 85) / hw;
      if (nx > -0.68 && nx < -0.46 && t > 0.16 && t < 0.85) {
        layer[y * N + x] = 2;
        continue;
      }
      if (y >= 74 && y <= 76) {
        layer[y * N + x] = nx < 0.2 ? 2 : 1;
        continue;
      }
      let dark = 0.56 + 0.32 * nx + 0.12 * t;
      if (nx > 0.28 && ((x + y) % 3 === 0)) dark += 0.22;
      layer[y * N + x] = bayer(x, y) < clamp(dark, 0.32, 0.96) ? 1 : 2;
    }
  }
  ell(85, 130, 34.5, 6.2, (x, y, u) => (bayer(x, y) < (0.72 + 0.24 * u) ? 1 : 2));

  // Mug rim revealing warm milk-tea chai ring
  ell(85, 68, 40, 16, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.82) return v < 0 ? 2 : (bayer(x, y) < 0.36 ? 1 : 2);
    return bayer(x, y) < (0.36 + 0.18 * u) ? 1 : 2;
  });
  stamp(3);

  // Fluffy whipped foam dome with aromatic cinnamon powder dusting
  for (const [fx, fy, rx, ry] of [
    [85, 66, 33, 13.8],
    [68, 61, 15.5, 10.5],
    [100, 61, 15.0, 10.0],
    [83, 54, 18.2, 11.4]
  ]) {
    ell(fx, fy, rx, ry, (x, y, u, v) => {
      const dark = Math.max(0, 0.02 + 0.12 * u + 0.2 * v);
      return bayer(x, y) < clamp(dark, 0, 0.45) ? 1 : 2;
    });
  }
  for (let i = 0; i < 42; i++) {
    const dx = Math.round(62 + h2(i, 4) * 44);
    const dy = Math.round(48 + h2(7, i) * 21);
    if (layer[dy * N + dx]) {
      layer[dy * N + dx] = 1;
      if (i % 2 === 0) layer[dy * N + dx + 1] = 1;
    }
  }
  stamp(3);

  // Rolled cinnamon stick emerging diagonally upper-right
  for (let t = 0; t <= 42; t += 0.5) {
    const sx = 95 + t * 0.72;
    const sy = 59 - t * 0.76;
    for (let w = -5; w <= 5; w++) {
      const px = Math.round(sx + w), py = Math.round(sy);
      if (px < 5 || py < 5 || px >= N - 5 || py >= N - 5) continue;
      if (w >= -4 && w <= -2) layer[py * N + px] = 2;
      else if (w === -1) layer[py * N + px] = bayer(px, py) < 0.45 ? 1 : 2;
      else layer[py * N + px] = 1;
    }
  }
  // Hollow rolled spiral cut tip of cinnamon stick
  ell(125, 27, 6.2, 4.8, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d < 0.34) return 1;
    return v < 0 ? 2 : (bayer(x, y) < 0.65 ? 1 : 2);
  });
  stamp(3);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function drawSteam(x0, y0, h, f, phase) {
    const pts = [];
    for (let k = 0; k <= h; k += 1.4) {
      if ((k + f * 1.2 + phase * 11) % 28 >= 17) continue;
      const sx = x0 + Math.sin(k * 0.19 - f * Math.PI / 24 + phase) * 4.8;
      const sy = y0 - k;
      const r = k < h * 0.7 ? 3.2 : 2.1;
      if (sy > 10 && sy < N - 10) pts.push([sx, sy, r]);
    }
    for (const [sx, sy, r] of pts) disc(sx, sy, r + 2.0, 1);
    for (const [sx, sy, r] of pts) disc(sx, sy, r, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    const r1 = Math.round(7 * pulse((f + 40) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(74, 49, r1);
    const r2 = Math.round(7 * pulse((f + 18) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(118, 34, r2);

    drawSteam(62, 43, 30, f, 0);
    drawSteam(86, 40, 29, f, 2.1);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_chai_latte_mono;
},
function(){
const drink_iced_cafe_latte_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  // Contact shadow
  for (let y = 132; y <= 145; y++) {
    for (let x = 35; x <= 121; x++) {
      const u = (x - 78) / 40, v = (y - 138) / 6;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Sturdy straight-sided clear cafe tumbler glass
  const hw = 39;
  for (let y = 29; y <= 133; y++) {
    for (let x = 78 - hw; x <= 78 + hw; x++) {
      const nx = (x - 78) / hw;
      // Heavy transparent glass bottom block
      if (y >= 120) {
        let dark = 0.14 + 0.34 * Math.max(0, nx) + (y - 120) * 0.015;
        if (nx < -0.35 && nx > -0.68 && y > 122 && y < 130) dark = 0.0;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.85) ? 1 : 2;
        continue;
      }
      // Clear glass side walls
      if (Math.abs(nx) > 0.87) {
        layer[y * N + x] = nx < 0 ? 2 : (bayer(x, y) < 0.46 ? 1 : 2);
        continue;
      }
      // Clear empty upper glass band
      if (y < 43) {
        layer[y * N + x] = (Math.abs(nx + 0.5) < 0.15) ? 2 : (bayer(x, y) < (nx > 0.35 ? 0.25 : 0.04) ? 1 : 2);
        continue;
      }
      // Marbled espresso melting smoothly into creamy white milk
      const wave = Math.sin((x - 42) * 0.15) * 6.8 + Math.cos((x - 54) * 0.22) * 3.8;
      const mid = 79 + wave;
      if (y < mid - 4.5) {
        let dark = 0.72 + 0.18 * nx;
        if (Math.abs(nx + 0.54) < 0.13) dark = 0.02;
        if (nx > 0.25 && ((x + y) % 3 === 0)) dark += 0.2;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.98) ? 1 : 2;
      } else if (y < mid + 10.5) {
        const m = (y - (mid - 4.5)) / 15.0;
        let dark = 0.62 * (1 - m) + 0.1 * nx;
        if (Math.abs(nx + 0.54) < 0.13) dark = 0.0;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.85) ? 1 : 2;
      } else {
        let dark = Math.max(0, 0.02 + 0.12 * nx + (y - 95) * 0.002);
        if (Math.abs(nx + 0.54) < 0.13) dark = 0.0;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.42) ? 1 : 2;
      }
    }
  }
  ell(78, 132, 38, 6.8, (x, y, u) => (bayer(x, y) < (0.22 + 0.34 * u) ? 1 : 2));

  // Top rim ellipse (crisp inner ink ring) and dark espresso top meniscus
  ell(78, 29, 39.5, 11.8, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.87) return 1;
    if (d > 0.74) return 2;
    if (d > 0.64) return 1;
    return bayer(x, y) < 0.06 ? 1 : 2;
  });
  ell(78, 43, 35, 10.2, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.85 && v > 0) return 1;
    return bayer(x, y) < (0.64 + 0.16 * u + 0.14 * v) ? 1 : 2;
  });
  // Crisp front outer glass lip line separating upper rim from espresso body
  for (let x = 40; x <= 116; x++) {
    const u = (x - 78) / 39.5;
    if (Math.abs(u) <= 0.99) {
      const yy = Math.round(29 + Math.sqrt(Math.max(0, 1 - u * u)) * 11.8);
      layer[yy * N + x] = 1;
      layer[(yy + 1) * N + x] = 1;
      layer[(yy - 2) * N + x] = 2;
    }
  }

  // Crisp left glass specular strip
  for (let y = 39; y <= 116; y++) {
    if (y % 11 >= 2) {
      layer[y * N + 50] = 2;
      layer[y * N + 51] = 2;
      layer[y * N + 52] = 2;
    }
  }
  stamp(3);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function iceCube(cx, cy, r) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) === r && Math.abs(dy) === r) continue;
        const border = Math.abs(dx) === r || Math.abs(dy) === r;
        if (border) plot(x0 + dx, y0 + dy, 1);
        else if (dx + dy > r * 0.45) plot(x0 + dx, y0 + dy, bayer(x0 + dx, y0 + dy) < 0.28 ? 1 : 2);
        else plot(x0 + dx, y0 + dy, 2);
      }
    }
  }

  function droplet(cx, cy, bright) {
    disc(cx, cy, 3.2, 1);
    disc(cx - 0.5, cy - 0.5, 2.0, 2);
    if (bright) plot(cx - 1, cy - 2, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    const b1 = Math.round(Math.sin(f * Math.PI / 24) * 2.2);
    const b2 = Math.round(Math.sin(f * Math.PI / 24 + 2.4) * 2.2);
    iceCube(61, 56 + b1, 9);
    iceCube(89, 64 + b2, 8);
    iceCube(75, 48 + b2, 7);

    // Subtle shimmer bead gliding along espresso-milk marbled interface
    const sx = 44 + Math.round((f % 24) * 2.8);
    if (sx > 44 && sx < 112) {
      const sy = Math.round(80 + Math.sin((sx - 42) * 0.15) * 6.8 + Math.cos((sx - 54) * 0.22) * 3.8);
      disc(sx, sy, 3.0, 1);
      disc(sx, sy, 1.8, 2);
    }

    // Glistening condensation droplets + 1 slowly sliding droplet
    droplet(43, 73, (f % 24) < 8);
    droplet(106, 84, ((f + 10) % 24) < 8);
    droplet(55, 108, ((f + 18) % 24) < 8);
    const slideY = 58 + Math.floor((f % 48) * 0.38);
    droplet(112, slideY, true);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_cafe_latte_mono;
},
function(){
const drink_caramel_macchiato_mono = (() => {
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;

  const BM = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const base = new Uint8Array(N * N);
  const layer = new Uint8Array(N * N);
  const bandPixels = [];

  function stamp(thick) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (hit) base[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) {
        base[i] = layer[i];
        layer[i] = 0;
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const val = fn(x, y, u, v);
          if (val) layer[y * N + x] = val;
        }
      }
    }
  }

  function latticeLine(x0, y0, x1, y1) {
    const n = Math.max(10, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / n);
      const cy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4) {
            if (layer[(cy + dy) * N + (cx + dx)]) {
              layer[(cy + dy) * N + (cx + dx)] = (dy >= 1 || dx >= 2) ? 1 : bayer(cx + dx, cy + dy) < 0.35 ? 1 : 2;
            }
          }
        }
      }
    }
  }

  // Contact shadow
  for (let y = 132; y <= 145; y++) {
    for (let x = 38; x <= 114; x++) {
      const u = (x - 76) / 36, v = (y - 138) / 6;
      const d = u * u + v * v;
      if (d <= 1 && (y & 1) === 0 && bayer(x, y) < (d < 0.5 ? 0.94 : 0.45)) base[y * N + x] = 1;
    }
  }

  // Slender bent cafe straw rising upper-right
  for (let t = 0; t <= 58; t += 0.5) {
    const sx = 90 + t * 0.48;
    const sy = 52 - t * 0.66;
    for (let w = -3; w <= 3; w++) {
      const px = Math.round(sx + w), py = Math.round(sy);
      if (px < 5 || py < 5 || px >= N - 5 || py >= N - 5) continue;
      layer[py * N + px] = (w <= -1 && w >= -2) ? 2 : 1;
    }
  }
  ell(118, 14, 4.4, 2.8, (x, y, u, v) => (u * u + v * v < 0.55 ? 1 : 2));
  stamp(3);

  // Sleek tall three-layered cafe glass (dark espresso / mid caramel / white milk)
  const topY = 53, botY = 135;
  for (let y = topY; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const hw = 36 - t * 5.2;
    for (let x = Math.round(76 - hw); x <= Math.round(76 + hw); x++) {
      const nx = (x - 76) / hw;
      if (y >= 126) {
        layer[y * N + x] = bayer(x, y) < (0.14 + 0.3 * Math.max(0, nx)) ? 1 : 2;
        continue;
      }
      if (Math.abs(nx) > 0.89) {
        layer[y * N + x] = nx < 0 ? 2 : (bayer(x, y) < 0.44 ? 1 : 2);
        continue;
      }
      const w = Math.round(Math.sin(x * 0.16) * 1.4);
      if (y < 74 + w) {
        // Dark roasted espresso band
        let dark = 0.78 + 0.18 * nx;
        if (Math.abs(nx + 0.54) < 0.14) dark = 0.0;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.98) ? 1 : 2;
        if (y >= 72 + w) bandPixels.push(y * N + x);
      } else if (y < 100 + w) {
        // Warm caramel-coffee mid-tone band
        let dark = 0.36 + 0.2 * nx;
        if (Math.abs(nx + 0.54) < 0.14) dark = 0.0;
        if (nx > 0.25 && ((x + y) % 3 === 0)) dark += 0.2;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.82) ? 1 : 2;
        if (y >= 98 + w) bandPixels.push(y * N + x);
      } else {
        // Velvety creamy white milk bottom layer
        let dark = Math.max(0, 0.02 + 0.1 * nx);
        if (Math.abs(nx + 0.54) < 0.14) dark = 0.0;
        layer[y * N + x] = bayer(x, y) < clamp(dark, 0, 0.35) ? 1 : 2;
      }
    }
  }
  ell(76, 134, 30.8, 6.0, (x, y, u) => (bayer(x, y) < (0.18 + 0.32 * u) ? 1 : 2));
  stamp(3);

  // Fluffy whipped milk foam dome rising above rim with caramel lattice drizzle
  for (const [fx, fy, rx, ry] of [
    [76, 51, 35, 12.2],
    [57, 46, 14.5, 9.8],
    [93, 46, 14.5, 9.8],
    [76, 39, 20.5, 12.5]
  ]) {
    ell(fx, fy, rx, ry, (x, y, u, v) => {
      const dark = Math.max(0, 0.02 + 0.1 * u + 0.18 * v);
      return bayer(x, y) < clamp(dark, 0, 0.42) ? 1 : 2;
    });
  }
  // Crisscrossing caramel sauce lattice over white foam
  const gridLines = [
    [52, 39, 82, 55], [62, 32, 97, 51], [74, 30, 104, 44],
    [52, 51, 82, 32], [64, 55, 100, 34], [78, 55, 107, 44]
  ];
  for (const [x0, y0, x1, y1] of gridLines) latticeLine(x0, y0, x1, y1);
  // Caramel drip teardrops on front rim
  for (const [dx, dy, len] of [[62, 56, 8], [88, 56, 6]]) {
    for (let k = 0; k < len; k++) {
      layer[(dy + k) * N + dx - 1] = 1;
      layer[(dy + k) * N + dx] = k === len - 1 ? 2 : 1;
      layer[(dy + k) * N + dx + 1] = 1;
    }
  }
  stamp(3);

  const grid = new Uint8Array(N * N);

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 5 && xi <= N - 6 && yi >= 5 && yi <= N - 6) grid[yi * N + xi] = c;
  }

  function disc(cx, cy, r, c) {
    const rr = r * r, m = Math.ceil(r);
    for (let dy = -m; dy <= m; dy++) {
      for (let dx = -m; dx <= m; dx++) {
        if (dx * dx + dy * dy <= rr + 0.25) plot(cx + dx, cy + dy, c);
      }
    }
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) plot(cx + dx, cy + dy, 2);
    }
  }

  function pulse(t, a, b, c, d) {
    return clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)), 0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    grid.set(base);

    // Glistening sweep across the 3-layer separation borders
    const sw = (f % 24) * 3.2 - 8;
    for (let i = 0; i < bandPixels.length; i++) {
      const idx = bandPixels[i];
      const x = idx % N;
      if (Math.abs((x - 42) - sw) < 3.5) grid[idx] = 2;
    }

    // Rising delicate micro-bubbles gliding up inside layers & straw
    const b1y = 120 - Math.floor((f % 48) * 1.15);
    if (b1y > 60 && b1y < 122) {
      disc(85, b1y, 3.0, 1);
      disc(85, b1y, 1.8, 2);
    }
    const b2y = 118 - Math.floor(((f + 24) % 48) * 1.15);
    if (b2y > 60 && b2y < 122) {
      disc(66, b2y, 2.4, 1);
      disc(66, b2y, 1.2, 2);
    }
    const st = (f % 24) * 2.1;
    const bsx = Math.round(90 + st * 0.48);
    const bsy = Math.round(52 - st * 0.66);
    if (bsy > 18 && bsy < 52) {
      disc(bsx, bsy, 2.2, 2);
    }

    const r1 = Math.round(8 * pulse((f + 42) % 48, 0, 3, 5, 10));
    if (r1 >= 2) star(71, 39, r1);
    const r2 = Math.round(7 * pulse((f + 20) % 48, 0, 3, 5, 10));
    if (r2 >= 2) star(62, 62, r2);

    for (let i = 0; i < N * N; i++) {
      const v = grid[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_caramel_macchiato_mono;
}
]);
