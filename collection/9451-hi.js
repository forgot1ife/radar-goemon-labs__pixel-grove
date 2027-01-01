window.pixelBatch("9451-hi",[
function(){
const char_swimmer_goggles_hi = (() => {
  // 水泳選手 12fps・36コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.24) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const SUIT = ramp(["#112d66", "#1a4999", "#2869c9", "#428de8", "#75b6ff"]);
  const CAP = ramp(["#1a4285", "#2764b8", "#3e8ce0", "#6eb8ff", "#b3deff"]);
  const GOG = ramp(["#16334a", "#1e5e7d", "#2c92b0", "#5ad1e3", "#b8f7ff", "#ffffff"]);
  const WHITE = ramp(["#9eb0cc", "#c7d6ed", "#e8f0fc", "#ffffff"]);
  const SKIN = ramp(["#9c5947", "#cf8267", "#eba98a", "#fcc9a9", "#ffe3cf"]);
  const DROP = ramp(["#2c82db", "#5cb8ff", "#a6e6ff", "#ffffff"]);
  const OUT_S = hx("#693728");
  const OUT_B = hx("#0e244f");
  const OUT_G = hx("#10293d");

  const lycra = (x, y) => ((x + y) & 1 ? -0.015 : 0.015);
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.78 | 0, ((b >> 8) & 255) * 0.78 | 0, ((b >> 16) & 255) * 0.85 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Barefoot swimmer legs planted firmly for warm-up!
  const legs = capture(() => {
    for (const [lx, dir] of [[68, -1], [96, 1]]) {
      begin();
      fillCap(lx, 114, lx + dir * 2, 138, 8.8, 7.2, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.58 - nx * 0.24 + nz * 0.26, 0.15, 1), x, y, 0.18));
      // Bare feet & cute toes
      fillEll(lx + dir * 5, 141, 11.2, 5.2, (x, y, u, v, nx, ny, nz) => {
        if (y >= 144) return SKIN[0];
        return pick(SKIN, clamp(0.64 - nx * 0.22 - ny * 0.25 + nz * 0.26, 0.18, 1), x, y, 0.16);
      });
      end(OUT_S, hx("#9c5844"));
    }
  });

  // Core swimmer torso in sleek blue competition swimsuit with crisp white side stripes!
  const torso = capture(() => {
    begin();
    // Bare muscular shoulders & upper chest
    fillPoly([[62, 74], [102, 74], [105, 86], [59, 86]], (x, y) => pick(SKIN, clamp(0.62 - (x - 82) * 0.015, 0.2, 1), x, y, 0.18));
    // Competition racing swimsuit (one-piece/jammers blue racing tank with sporty white trim!)
    fillPoly([
      [62, 73], [70, 73], [74, 86], [90, 86], [94, 73], [102, 73],
      [105, 108], [102, 121], [86, 121], [82, 113], [78, 121], [62, 121], [59, 108]
    ], (x, y) => {
      const d = (x - 82) / 24;
      const sideStripe = Math.abs(Math.abs(x - 82) - 18) < 2.2 && y > 88;
      if (sideStripe) return pick(WHITE, clamp(0.8 - d * 0.2, 0.3, 1), x, y, 0.14);
      const wave = y > 96 && y < 103 && Math.abs(x - 82) < 12;
      if (wave) return pick(WHITE, 0.9, x, y, 0.1);
      // Center seam highlight
      return pick(SUIT, clamp(0.56 - d * 0.28 + lycra(x, y), 0.15, 1), x, y, 0.22);
    });
    // Neck collar rim
    drawLine(72, 85, 92, 85, WHITE[3], 2);
    // Waist racing drawstring
    drawLine(64, 105, 100, 105, WHITE[2], 1);
    end(OUT_B, hx("#3672c9"), true);
  });

  // Cheerful swimmer head + tight shiny blue swim cap + glossy cyan goggles pushed up on forehead!
  const head = capture(() => {
    begin();
    fillCap(82, 65, 82, 75, 6, 6.4, (x, y, nx) => pick(SKIN, clamp(0.46 - nx * 0.2, 0.1, 0.8), x, y, 0.1));
    end(OUT_S, null);

    begin();
    fillEll(82, 51, 20.5, 18.5, (x, y, u, v, nx, ny, nz) => {
      const bl = Math.hypot((x - 68) / 4.2, (y - 57) / 2.6);
      const br = Math.hypot((x - 96) / 4.2, (y - 57) / 2.6);
      if (bl < 1 || br < 1) return pick(ramp(["#f09586", "#ffb8aa", "#ffdad0"]), 0.44, x, y, 0.16);
      return pick(SKIN, clamp(0.66 - nx * 0.2 - ny * 0.14 + nz * 0.26, 0.15, 1), x, y, 0.16);
    });
    fillEll(60, 53, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.52 + nz * 0.25, 0.1, 0.85), x, y, 0.14));
    fillEll(104, 53, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.38 + nz * 0.25, 0.1, 0.8), x, y, 0.14));
    end(OUT_S, hx("#9c5844"), true);

    // Bright energetic eyes & big happy grin
    for (const ex of [73, 91]) {
      for (let dy = -3; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dy === -3) pset(ex + dx, 54 + dy, hx("#241b24"));
        else if (Math.abs(dx) <= 1 && dy <= 1) pset(ex + dx, 54 + dy, hx("#1e2336"));
        else pset(ex + dx, 54 + dy, hx("#ffffff"));
      }
      pset(ex - 1, 52, hx("#ffffff"));
    }
    pset(82, 58, SKIN[1]);
    drawLine(76, 62, 88, 62, hx("#8f383b"), 1);
    fillEll(82, 63, 4.6, 2.2, hx("#fff5f5"));

    // Sleek glossy blue swim cap!
    begin();
    fillEll(82, 42, 22.5, 22, (x, y, u, v, nx, ny, nz) => {
      if (y > 46) return 0;
      const stripe = Math.abs(x - 82) <= 3.5;
      const spec = Math.exp(-Math.pow((u + 0.34) * 3.0, 2) - Math.pow((v + 0.44) * 2.4, 2)) * 0.45;
      if (stripe) return pick(WHITE, clamp(0.8 + spec - nx * 0.2, 0.3, 1), x, y, 0.14);
      return pick(CAP, clamp(0.56 - nx * 0.28 - ny * 0.2 + nz * 0.22 + spec, 0.15, 1), x, y, 0.2);
    });
    // Goggle strap around cap sides
    drawLine(59, 39, 105, 39, OUT_G, 4);
    drawLine(59, 38, 105, 38, GOG[2], 1);
    // Iconic twin oval cyan swimming goggles resting on forehead!
    for (const gx of [71, 93]) {
      fillEll(gx, 38, 9.2, 6.4, (x, y, u, v, nx, ny, nz) => {
        const d = Math.hypot(u, v);
        if (d > 0.72) return pick(OUT_G, 0.5, x, y, 0.1);
        const glint = (u < -0.1 && v < -0.15 && d < 0.58) ? 0.45 : 0;
        return pick(GOG, clamp(0.45 - u * 0.25 - v * 0.25 + glint, 0.15, 1), x, y, 0.14);
      });
      drawLine(gx - 5, 35, gx - 2, 34, hx("#ffffff"), 2);
    }
    // Nose bridge connecting goggles
    drawLine(79, 38, 85, 38, OUT_G, 3);
    end(OUT_B, hx("#3f82db"), true);
  });

  // Animated circular warm-up arms!
  const drawWarmupArm = (sx, sy, ang, side) => {
    const ex = sx + Math.cos(ang) * 26;
    const ey = sy + Math.sin(ang) * 18;
    const hx0 = ex + Math.cos(ang + side * 0.35) * 18;
    const hy0 = ey + Math.sin(ang + side * 0.35) * 14;
    begin();
    fillCap(sx, sy, ex, ey, 7.2, 5.8, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.58 - ny * 0.24 + nz * 0.26, 0.15, 1), x, y, 0.18));
    fillCap(ex, ey, hx0, hy0, 5.8, 5.0, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.6 - ny * 0.22 + nz * 0.26, 0.15, 1), x, y, 0.18));
    fillEll(hx0, hy0, 5.5, 5.0, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.64 + nz * 0.26, 0.2, 1), x, y, 0.15));
    end(OUT_S, hx("#9c5844"), true);
  };

  function putDrop(cx, cy, r) {
    cx |= 0; cy |= 0; r = Math.round(r);
    if (r < 1) return;
    const put = (x, y, c) => {
      if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5) out[y * N + x] = c;
    };
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r) put(cx + dx, cy + dy, dx < 0 && dy < 0 ? DROP[3] : dy > 0 ? DROP[0] : DROP[2]);
    }
    if (r >= 2) put(cx, cy - r - 1, DROP[1]);
  }

  return function(frame = 0) {
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    const bounce = Math.round(Math.sin(ph * 2) * 1.8);
    // Warm-up wide arm circles!
    const aL = Math.PI + Math.sin(ph) * 0.65 - 0.1;
    const aR = Math.sin(ph) * 0.65 + 0.1;

    stamp(legs, 0, 0);
    // Capture animated arms into fb then stamp
    fb.fill(0); lay.fill(0); cur = fb;
    drawWarmupArm(60, 81 + bounce, aL, -1);
    drawWarmupArm(104, 81 + bounce, -aR, 1);
    for (let i = 0; i < N * N; i++) if (fb[i]) out[i] = fb[i];

    stamp(torso, 0, bounce);
    stamp(head, 0, bounce);

    // Sparkling water droplets flicking off warm-up motion!
    const dDefs = [
      [26, 48, 0, 3.2], [138, 46, 12, 3.0], [38, 30, 22, 2.4], [126, 28, 6, 2.6],
      [18, 92, 18, 2.4], [146, 94, 28, 2.4]
    ];
    for (const [dx, dy, off, maxR] of dDefs) {
      const t = ((f + off) % 24) / 24;
      const r = Math.round(Math.sin(t * Math.PI) * maxR);
      if (r >= 1) putDrop(dx, dy + Math.round(t * 14), r);
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_swimmer_goggles_hi;
},
function(){
const char_musician_guitar_hi = (() => {
  // ギター弾き 12fps・48コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.25) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const JACKET = ramp(["#3d331d", "#5e4e2a", "#856e3a", "#ab9050", "#cfb572"]);
  const SHIRT = ramp(["#8f94a8", "#bec2d4", "#e3e6f2", "#fffdf7"]);
  const JEANS = ramp(["#1e2e4d", "#2c4673", "#3e6299", "#5c85c2"]);
  const HAT = ramp(["#182933", "#264352", "#3a6478", "#54889e", "#7bb0c4"]);
  const WOOD = ramp(["#592e14", "#8a4a1b", "#bf7228", "#e39d3b", "#ffc96b", "#ffe9ab"]);
  const DARK_W = ramp(["#29150b", "#452312", "#66361c"]);
  const SKIN = ramp(["#9c5b4a", "#cf856c", "#ebb091", "#fcd0b0", "#ffe7d1"]);
  const HAIR = ramp(["#2d1c17", "#4a2e24", "#6e4736", "#94654d"]);
  const OUT_J = hx("#2e2412");
  const OUT_H = hx("#101c24");
  const OUT_W = hx("#3b1c0b");
  const OUT_S = hx("#69392c");
  const OUT_N = hx("#141e36");

  const weave = (x, y) => ((x + y) & 1 ? -0.02 : 0.015);
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.72 | 0, ((b >> 8) & 255) * 0.72 | 0, ((b >> 16) & 255) * 0.76 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Casual cuffed denim jeans & tan suede boots
  const legs = capture(() => {
    for (const [lx, dir] of [[60, -1], [86, 1]]) {
      begin();
      fillCap(lx, 112, lx + dir * 2, 138, 9.2, 8.0, (x, y, nx, ny, nz) => pick(JEANS, clamp(0.45 - nx * 0.28 + nz * 0.26 + weave(x, y), 0, 1), x, y, 0.22));
      drawLine(lx - 7, 134, lx + 7, 134, JEANS[3], 2);
      fillEll(lx + dir * 4, 142, 11.8, 5.6, (x, y, u, v, nx, ny, nz) => {
        if (y >= 145) return DARK_W[0];
        return pick(DARK_W, clamp(0.55 - nx * 0.3 + nz * 0.28, 0.12, 0.96), x, y, 0.16);
      });
      end(OUT_N, hx("#365387"));
    }
  });

  // Casual olive jacket over crisp white tee, scarf/strap, happy fedora head!
  const upper = capture(() => {
    begin();
    fillPoly([[49, 77], [97, 77], [102, 116], [44, 116]], (x, y) => {
      const d = (x - 73) / 30;
      if (Math.abs(x - 73) < 9) return pick(SHIRT, clamp(0.8 - d * 0.25 + weave(x, y), 0.3, 1), x, y, 0.18);
      return pick(JACKET, clamp(0.56 - d * 0.26 + weave(x, y), 0.12, 0.98), x, y, 0.24);
    });
    // Left jacket collar lapel & guitar shoulder strap
    drawLine(59, 77, 67, 102, JACKET[3], 4);
    drawLine(87, 77, 79, 102, JACKET[2], 4);
    drawLine(58, 76, 86, 116, hx("#2e1810"), 4);
    drawLine(58, 75, 86, 115, hx("#693924"), 1);
    end(OUT_J, hx("#786130"), true);

    // Warm cheerful face (eyes happily closed while jamming!)
    begin();
    fillCap(73, 67, 73, 78, 5.8, 6.4, (x, y, nx) => pick(SKIN, clamp(0.46 - nx * 0.2, 0.1, 0.8), x, y, 0.1));
    fillEll(73, 55, 19.5, 17, (x, y, u, v, nx, ny, nz) => {
      const sh = y < 48 ? -0.22 : 0;
      const bl = Math.hypot((x - 60) / 4.2, (y - 60) / 2.6);
      const br = Math.hypot((x - 86) / 4.2, (y - 60) / 2.6);
      if (bl < 1 || br < 1) return pick(ramp(["#ee9584", "#ffb6a6", "#ffd9d0"]), 0.44, x, y, 0.16);
      return pick(SKIN, clamp(0.66 + sh - nx * 0.2 + nz * 0.24, 0.14, 1), x, y, 0.16);
    });
    fillEll(52, 57, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.5 + nz * 0.25, 0.1, 0.85), x, y, 0.14));
    fillEll(94, 57, 3.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.38 + nz * 0.25, 0.1, 0.8), x, y, 0.14));
    end(OUT_S, hx("#9c5844"), true);

    // Warm wavy hair peeking out under fedora
    begin();
    fillPoly([[50, 44], [96, 44], [97, 60], [91, 61], [89, 50], [57, 50], [55, 61], [49, 59]], (x, y) => {
      return pick(HAIR, clamp(0.45 + Math.sin(x * 0.5) * 0.12 - (x - 73) * 0.008, 0.1, 0.92), x, y, 0.2);
    });
    end(OUT_W, null);

    // Joyful happy curved squinting singing/strumming eyes & grin!
    for (const ex of [64, 82]) {
      drawLine(ex - 4, 57, ex, 54, hx("#361d18"), 2);
      drawLine(ex, 54, ex + 4, 57, hx("#361d18"), 2);
    }
    pset(73, 60, SKIN[2]);
    drawLine(68, 65, 78, 65, hx("#8f383b"), 1);
    fillEll(73, 67, 4.0, 2.2, hx("#c9495c"));
    pset(72, 66, hx("#ff99aa"));

    // Stylish slate-teal fedora hat with dark woven ribbon!
    begin();
    fillEll(73, 44, 30, 8.2, (x, y, u, v, nx, ny, nz) => {
      const under = v > 0.15 ? -0.3 : 0.12;
      return pick(HAT, clamp(0.55 + under - u * 0.26 + nz * 0.18 + weave(x, y), 0.1, 1), x, y, 0.22);
    }, -0.06);
    fillPoly([[51, 41], [95, 40], [91, 22], [75, 25], [57, 21]], (x, y) => {
      const d = (x - 73) / 22;
      if (y >= 35 && y <= 40) return pick(DARK_W, clamp(0.45 - d * 0.2, 0.1, 0.85), x, y, 0.18);
      return pick(HAT, clamp(0.58 - d * 0.28 + Math.sin(x * 0.22) * 0.08 + weave(x, y), 0.15, 1), x, y, 0.22);
    });
    end(OUT_H, hx("#43738a"), true);
  });

  // Gorgeous angled honey-amber Acoustic Guitar + fretting hand!
  const guitar = capture(() => {
    // Fretboard neck & wooden headstock angled boldly up-right!
    begin();
    drawLine(76, 100, 130, 62, DARK_W[0], 7);
    drawLine(76, 100, 130, 62, (x, y) => pick(DARK_W, clamp(0.55, 0.2, 0.9), x, y, 0.12), 5);
    // Crisp metallic fret bars along neck
    for (let i = 1; i <= 7; i++) {
      const t = i / 8;
      const fx = 76 + 54 * t, fy = 100 - 38 * t;
      drawLine(fx - 2, fy - 2, fx + 2, fy + 2, hx("#d6d0c4"), 1);
    }
    // Headstock & golden tuning pegs!
    fillPoly([[128, 59], [142, 49], [148, 56], [134, 67]], (x, y) => pick(DARK_W, 0.48 + (138 - x) * 0.03, x, y, 0.12));
    for (const [tx, ty] of [[132, 54], [138, 50], [139, 64], [145, 59]]) {
      pset(tx, ty, hx("#ffd870")); pset(tx + 1, ty, hx("#d9a236"));
    }
    end(OUT_W, hx("#69391f"), true);

    // Acoustic hourglass spruce wood body!
    begin();
    fillEll(58, 114, 21.5, 18.5, (x, y, u, v, nx, ny, nz) => {
      const grain = Math.sin((x + y * 0.5) * 0.38) * 0.09;
      const rim = Math.hypot(u, v) > 0.86 ? -0.25 : 0;
      return pick(WOOD, clamp(0.62 - u * 0.24 - v * 0.2 + nz * 0.22 + grain + rim, 0.1, 1), x, y, 0.22);
    }, -0.62);
    fillEll(79, 98, 14.5, 13.5, (x, y, u, v, nx, ny, nz) => {
      const grain = Math.sin((x + y * 0.5) * 0.38) * 0.09;
      const rim = Math.hypot(u, v) > 0.86 ? -0.24 : 0;
      return pick(WOOD, clamp(0.66 - u * 0.24 - v * 0.2 + nz * 0.22 + grain + rim, 0.1, 1), x, y, 0.22);
    }, -0.62);
    // Sound hole with cream rosette ring + dark bridge + pickguard!
    fillEll(74, 102, 7.6, 7.6, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d > 0.78) return hx("#fff0c2");
      return hx("#1c0d07");
    });
    // Pickguard teardrop below sound hole
    fillEll(76, 111, 6.2, 4.0, DARK_W[1], -0.45);
    // Wooden bridge & ivory saddle
    drawLine(53, 108, 63, 121, DARK_W[0], 4);
    drawLine(55, 109, 63, 119, hx("#fff6de"), 1);
    // Sparkling thin steel strings spanning bridge -> headstock!
    for (const off of [-2, 0, 2]) {
      drawLine(58 + off, 114 - off, 132 + off * 0.5, 61 - off * 0.5, hx("#f5f0e0"), 1);
    }
    end(OUT_W, hx("#9c5f28"), true);

    // Left arm & fretting hand supporting guitar neck
    begin();
    fillCap(96, 82, 113, 82, 6.8, 5.6, (x, y, nx, ny, nz) => pick(JACKET, clamp(0.56 - ny * 0.24 + nz * 0.24 + weave(x, y), 0.12, 0.96), x, y, 0.2));
    fillEll(114, 75, 5.2, 4.8, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.64 + nz * 0.26, 0.2, 0.98), x, y, 0.15));
    end(OUT_J, hx("#786130"), true);
  });

  // Animated strumming right arm & hand!
  const strumFrames = [0, 3, 6, 3].map((dy) => capture(() => {
    begin();
    fillCap(50, 82, 42, 98, 7.0, 5.8, (x, y, nx, ny, nz) => pick(JACKET, clamp(0.62 - ny * 0.24 + nz * 0.25 + weave(x, y), 0.15, 0.98), x, y, 0.2));
    fillCap(42, 98, 69, 99 + dy, 5.6, 5.0, (x, y, nx, ny, nz) => pick(JACKET, clamp(0.6 - ny * 0.24 + nz * 0.24 + weave(x, y), 0.15, 0.98), x, y, 0.2));
    fillEll(72, 100 + dy, 5.4, 4.6, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.66 + nz * 0.26, 0.2, 1), x, y, 0.15));
    // Tiny triangle pick glint!
    pset(76, 102 + dy, hx("#ffe86b")); pset(77, 101 + dy, hx("#ffffff"));
    end(OUT_J, hx("#786130"), true);
  }));

  function putNote(cx, cy, double, col, edge) {
    cx |= 0; cy |= 0;
    const put = (x, y, c) => {
      if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5) out[y * N + x] = c;
    };
    const dot = (ox, oy) => {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 2; dx++) {
        if (dx * dx / 9 + dy * dy / 4 <= 1) put(ox + dx, oy + dy, (dx < 0 && dy < 0) ? hx("#ffffff") : col);
      }
      for (let k = 0; k < 11; k++) { put(ox + 2, oy - k, col); put(ox + 3, oy - k, edge); }
    };
    dot(cx, cy);
    if (double) {
      dot(cx + 9, cy - 2);
      for (let x = 2; x <= 12; x++) { put(cx + x, cy - 11 - Math.floor(x / 5), col); put(cx + x, cy - 10 - Math.floor(x / 5), edge); }
    } else {
      for (let k = 0; k < 5; k++) { put(cx + 3 + k, cy - 11 + k, col); put(cx + 3 + k, cy - 10 + k, edge); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // Groove bounce in rhythm with upbeat acoustic strumming!
    const groove = Math.round(Math.sin(ph * 4) * 1.4);
    const strumIdx = Math.floor((f % 12) / 3);

    stamp(legs, 0, 0);
    stamp(upper, 0, groove);
    stamp(guitar, 0, groove);
    stamp(strumFrames[strumIdx], 0, groove);

    // Floating musical notes drifting playfully upward!
    const t1 = (f % 24) / 24;
    if (t1 > 0.05 && t1 < 0.95) {
      putNote(28 + Math.round(Math.sin(t1 * 6) * 4), 76 - Math.round(t1 * 34), true, hx("#5ce6d8"), hx("#1d6e73"));
    }
    const t2 = ((f + 12) % 24) / 24;
    if (t2 > 0.05 && t2 < 0.95) {
      putNote(122 - Math.round(Math.sin(t2 * 5) * 4), 48 - Math.round(t2 * 26), false, hx("#ffdd59"), hx("#996514"));
    }
    const t3 = ((f + 18) % 24) / 24;
    if (t3 > 0.08 && t3 < 0.9) {
      putNote(18 + Math.round(Math.cos(t3 * 5) * 3), 108 - Math.round(t3 * 22), false, hx("#ff85a8"), hx("#8c2445"));
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return char_musician_guitar_hi;
},
function(){
const mon_pink_slime_hi = (() => {
  // 桃色スライム 12fps・32コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.22) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const SLIME = ramp(["#8c2459", "#bf3d7b", "#e3649e", "#f792c0", "#ffb8da", "#ffdaec", "#fff2f8"]);
  const OUT_P = hx("#5c163a");
  const OUT_L = hx("#8f2c5d");
  const EYE = hx("#2e1129");
  const CHEEK = hx("#ff6699");
  const PETAL = ramp(["#b8bfd9", "#dce0f0", "#f2f4fc", "#ffffff"]);
  const GOLD = ramp(["#b56b16", "#e8a82e", "#ffda5c", "#fff5a8"]);
  const LEAF = ramp(["#1d592c", "#308a42", "#52bd5c", "#8be680"]);
  const OUT_F = hx("#4d5575");
  const OUT_G = hx("#163d1e");
  const WHT = hx("#ffffff");
  const SFT_W = hx("#fff0f7");
  const BUB = hx("#ffecf5");

  const hwArr = new Int16Array(N);

  function drawSlime(cx, baseY, sx, sy, blink, bobF) {
    const rx = 56 * sx;
    const h = 86 * sy;
    const topY = baseY - h;
    const yStart = Math.max(6, Math.ceil(topY));
    const yEnd = Math.min(N - 7, Math.floor(baseY));

    // Smooth pillowy teardrop profile half-width table (zero corner pinching!)
    hwArr.fill(-1);
    for (let y = yStart; y <= yEnd; y++) {
      const v = (y - topY) / h;
      let w;
      if (v < 0.72) {
        const t = v / 0.72;
        w = Math.pow(Math.sin(t * Math.PI * 0.5), 0.78);
      } else {
        const t = (v - 0.72) / 0.28;
        w = Math.sqrt(Math.max(0, 1 - t * t));
      }
      hwArr[y] = Math.max(0, Math.round(rx * w));
    }

    const b1x = cx + 24 * sx, b1y = topY + 46 * sy;
    const b2x = cx - 28 * sx, b2y = topY + 62 * sy;

    // Single-pass scanline fill + crisp selective outline
    for (let y = yStart; y <= yEnd; y++) {
      const hw = hwArr[y];
      if (hw < 0) continue;
      const v = (y - topY) / h;
      const row = y * N;
      const xL = Math.max(6, cx - hw);
      const xR = Math.min(N - 7, cx + hw);
      const ol = y > baseY - 18 ? OUT_P : OUT_L;

      // Left/right border pixels
      out[row + xL - 1] = ol;
      out[row + xR + 1] = ol;

      const prevHw = hwArr[y - 1];
      const nextHw = hwArr[y + 1];

      for (let x = xL; x <= xR; x++) {
        // Fill horizontal outline gaps where profile slopes sharply
        const adx = Math.abs(x - cx);
        if (prevHw < adx) out[(y - 1) * N + x] = OUT_L;
        if (nextHw < adx) out[(y + 1) * N + x] = OUT_P;

        const u = (x - cx) / rx;
        // Soft smooth gelatinous dome lighting + elliptical internal caustic bounce!
        let l = 0.62 - u * 0.22 - (v - 0.44) * 0.46;
        if (v > 0.62 && v < 0.92) {
          const cv = Math.sin(((v - 0.62) / 0.3) * Math.PI);
          l += 0.22 * cv * Math.exp(-u * u * 3.2);
        }
        if (v > 0.89) l -= 0.34 * ((v - 0.89) / 0.11);
        const rr = u * u * 0.9 + (v - 0.56) * (v - 0.56) * 1.32;
        if (rr > 0.7 && u > 0.22) l += 0.16;

        // Glossy candy-jelly specular crescent on upper-left
        const su = (u + 0.34) * 1.5, sv = (v - 0.28) * 2.1;
        const s1 = su * su + sv * sv;
        if (s1 < 0.12) {
          const cu = (u + 0.23) * 1.5, cv2 = (v - 0.32) * 2.0;
          if (cu * cu + cv2 * cv2 >= 0.085) { out[row + x] = WHT; continue; }
        }
        const du = (u + 0.13) * 2.8, dv = (v - 0.15) * 3.8;
        if (du * du + dv * dv < 0.065) { out[row + x] = WHT; continue; }
        const eu = (u - 0.4) * 3.2, ev = (v - 0.34) * 4.2;
        if (eu * eu + ev * ev < 0.05) { out[row + x] = SFT_W; continue; }

        // Internal floating jelly bubbles
        const d1x = x - b1x, d1y = y - b1y;
        const d2x = x - b2x, d2y = y - b2y;
        if (d1x * d1x + d1y * d1y < 9 || d2x * d2x + d2y * d2y < 5) {
          out[row + x] = BUB;
          continue;
        }

        out[row + x] = pick(SLIME, clamp(l, 0.08, 0.98), x, y, 0.22);
      }
    }

    // Sweet rosy cheeks
    const fy = topY + h * 0.62;
    for (const dir of [-1, 1]) {
      const chx = cx + dir * 28 * sx;
      const chy = fy + 6 * sy;
      for (let dy = -4; dy <= 4; dy++) for (let dx = -7; dx <= 7; dx++) {
        if ((dx * dx) * 16 + (dy * dy) * 49 <= 784) {
          out[Math.round(chy + dy) * N + Math.round(chx + dx)] = CHEEK;
        }
      }
    }

    // Expressive glossy dark-plum kawaii eyes
    for (const dir of [-1, 1]) {
      const ex = Math.round(cx + dir * 18 * sx);
      const ey = Math.round(fy);
      if (blink) {
        for (let i = -6; i <= 6; i++) {
          const yy = ey + Math.round(Math.cos(i * 0.28) * -2.2);
          out[yy * N + ex + i] = EYE;
          out[(yy + 1) * N + ex + i] = OUT_P;
        }
      } else {
        for (let dy = -7; dy <= 7; dy++) for (let dx = -5; dx <= 5; dx++) {
          if (dx * dx * 49 + dy * dy * 25 <= 1225) {
            out[(ey + dy) * N + ex + dx] = dy >= 4 ? hx("#8c2463") : EYE;
          }
        }
        for (let dy = -4; dy <= -2; dy++) for (let dx = -2; dx <= 0; dx++) {
          out[(ey + dy) * N + ex + dx] = WHT;
        }
        out[(ey + 3) * N + ex + 2] = hx("#ffcce6");
        out[(ey + 4) * N + ex + 2] = hx("#ffcce6");
      }
    }

    // Happy "w" mouth
    const my = Math.round(fy + 8 * sy);
    for (let dx = -8; dx <= 8; dx++) {
      const dy = Math.round(Math.abs(Math.sin((dx / 8) * Math.PI)) * 2.5);
      out[(my + dy) * N + cx + dx] = EYE;
      out[(my + dy + 1) * N + cx + dx] = hx("#bf3d7b");
    }

    // Cute 5-petal white daisy & emerald leaves resting atop crown
    const flx = Math.round(cx + 2 + bobF * 1.5);
    const fly = Math.round(topY + 2);
    for (const dir of [-1, 1]) {
      for (let dy = -6; dy <= 7; dy++) for (let dx = -14; dx <= 14; dx++) {
        const u = (dx - dir * 13) / 13, v = (dy - 4 + dx * dir * 0.2) / 5.5;
        const d = u * u + v * v;
        if (d <= 1.25) {
          const px = flx + dx, py = fly + dy;
          if (px >= 5 && py >= 5 && px < N - 5 && py < N - 5) {
            out[py * N + px] = d > 1 ? OUT_G : (Math.abs(v) < 0.14 ? LEAF[3] : pick(LEAF, clamp(0.6 - u * 0.2 * dir - v * 0.25, 0.15, 0.98), px, py, 0.2));
          }
        }
      }
    }
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2 + bobF * 0.08;
      const ptx = flx + Math.cos(a) * 11.5;
      const pty = fly - 6 + Math.sin(a) * 8.5;
      for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
        const d = (dx * dx + dy * dy) / 52;
        if (d <= 1.28) {
          const px = Math.round(ptx + dx), py = Math.round(pty + dy);
          if (px >= 5 && py >= 5 && px < N - 5 && py < N - 5) {
            out[py * N + px] = d > 1 ? OUT_F : pick(PETAL, clamp(0.84 - dy * 0.03 - dx * 0.02, 0.25, 1), px, py, 0.18);
          }
        }
      }
    }
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
      const d = (dx * dx + dy * dy) / 36;
      if (d <= 1.3) {
        const px = flx + dx, py = fly - 6 + dy;
        out[py * N + px] = d > 1 ? hx("#8f4b0c") : pick(GOLD, clamp(0.7 - dy * 0.04 - dx * 0.03, 0.25, 1), px, py, 0.18);
      }
    }
    out[(fly - 8) * N + flx - 2] = WHT;
  }

  function putHeart(cx, cy, s) {
    if (s < 0.35) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const R = Math.ceil(9 * s), inv = 1 / (7 * s);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const u = dx * inv, v = -dy * inv + 0.12;
      const a = u * u + v * v - 0.85;
      const val = a * a * a - u * u * v * v * v * 1.4;
      if (val <= 0.18) {
        const px = cx + dx, py = cy + dy;
        if (px >= 5 && py >= 5 && px < N - 5 && py < N - 5) {
          out[py * N + px] = val > 0 ? hx("#8f1e4c") : (u < -0.15 && v > 0.25 ? hx("#ffe0ef") : hx("#ff5e99"));
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 32) + 32) % 32;
    const ph = (f / 32) * Math.PI * 2;
    out.fill(0);

    const hop = Math.max(0, Math.sin(ph));
    const squash = hop < 0.05 ? Math.sin(ph * 2 - Math.PI * 0.5) * 0.08 : 0;
    const sx = hop > 0 ? 1 - hop * 0.12 : 1.08 + Math.abs(squash) * 0.9;
    const sy = hop > 0 ? 1 + hop * 0.15 : 0.9 - Math.abs(squash) * 0.8;
    const baseY = Math.round(142 - Math.pow(hop, 0.8) * 18);
    const blink = f === 19 || f === 20;

    drawSlime(82, baseY, sx, sy, blink, Math.sin(ph));

    const h1 = (f % 32) / 32;
    if (h1 > 0.12 && h1 < 0.88) {
      putHeart(34 + Math.sin(h1 * 6) * 4, 62 - h1 * 32, Math.sin(((h1 - 0.12) / 0.76) * Math.PI) * 1.15);
    }
    const h2 = ((f + 16) % 32) / 32;
    if (h2 > 0.18 && h2 < 0.9) {
      putHeart(130 - Math.sin(h2 * 5) * 4, 70 - h2 * 28, Math.sin(((h2 - 0.18) / 0.72) * Math.PI) * 0.92);
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mon_pink_slime_hi;
},
function(){
const mon_orc_club_hi = (() => {
  // オークの歩兵 12fps・36コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.28) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const ORC = ramp(["#223d1b", "#345e25", "#4c8231", "#6da642", "#94c95c", "#c0e685"]);
  const LEATH = ramp(["#26150e", "#452718", "#6b3e24", "#915832", "#b87646"]);
  const WOOD = ramp(["#2e180c", "#522c14", "#7a441f", "#a3612e", "#cc8546"]);
  const IRON = ramp(["#333845", "#565d70", "#828ca3", "#b8c2d9"]);
  const TUSK = ramp(["#8f826a", "#bfb295", "#e6d8bd", "#fff7e3"]);
  const HAIR = ramp(["#14131c", "#262333", "#3d374f", "#595270"]);
  const OUT_O = hx("#162911");
  const OUT_B = hx("#24120a");
  const OUT_I = hx("#1e212b");
  const OUT_T = hx("#5c503c");

  const skinTx = (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.1;
  const barkTx = (x, y) => Math.sin(x * 0.55 + Math.sin(y * 0.2) * 1.5) * 0.14;
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.7 | 0, ((b >> 8) & 255) * 0.72 | 0, ((b >> 16) & 255) * 0.68 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Stocky bowed orc legs & strapped leather shin boots
  const legs = capture(() => {
    for (const [lx, dir] of [[52, -1], [86, 1]]) {
      begin();
      fillCap(lx, 114, lx + dir * 2, 136, 10.5, 9.2, (x, y, nx, ny, nz) => {
        if (y >= 125) return pick(LEATH, clamp(0.45 - nx * 0.25 + nz * 0.25 + skinTx(x, y), 0, 1), x, y, 0.2);
        return pick(ORC, clamp(0.5 - nx * 0.28 + nz * 0.26 + skinTx(x, y), 0.1, 0.96), x, y, 0.25);
      });
      fillEll(lx + dir * 5, 141, 13.5, 6.2, (x, y, u, v, nx, ny, nz) => {
        if (y >= 144) return LEATH[0];
        return pick(LEATH, clamp(0.42 - nx * 0.3 - ny * 0.28 + nz * 0.25, 0.1, 0.92), x, y, 0.2);
      });
      end(OUT_B, hx("#54331f"));
    }
  });

  // Muscular green torso, studded leather vest, ragged loincloth, fierce tusked orc head!
  const upper = capture(() => {
    // Broad green muscular torso + ragged leather vest + studded belt + loincloth
    begin();
    fillPoly([
      [42, 74], [96, 74], [101, 112], [95, 128], [76, 124], [62, 129], [43, 126], [37, 112]
    ], (x, y) => {
      const d = (x - 69) / 34;
      // Muscular chest center opening showing green pecs
      if (Math.abs(x - 69) < 8 && y >= 74 && y <= 104) {
        return pick(ORC, clamp(0.58 - d * 0.25 + (y < 88 ? 0.12 : -0.1) + skinTx(x, y), 0.12, 1), x, y, 0.24);
      }
      if (y >= 106) {
        return pick(LEATH, clamp(0.42 - d * 0.28 + skinTx(x, y), 0.1, 0.88), x, y, 0.24);
      }
      return pick(LEATH, clamp(0.5 - d * 0.26 + skinTx(x, y), 0.1, 0.92), x, y, 0.24);
    });
    // Heavy iron-buckled belt & brass studs
    fillPoly([[38, 106], [100, 106], [100, 114], [38, 114]], (x, y) => pick(LEATH, clamp(0.32 + (110 - y) * 0.08, 0.1, 0.8), x, y, 0.15));
    fillPoly([[61, 104], [77, 104], [77, 116], [61, 116]], (x, y) => {
      const b = x <= 63 || x >= 75 || y <= 106 || y >= 114;
      return b ? pick(IRON, 0.65, x, y, 0.12) : LEATH[0];
    });
    for (const bx of [48, 56, 82, 90]) pset(bx, 90, IRON[3]);
    end(OUT_B, hx("#694025"), true);

    // Left muscular orc arm with spiked iron bracer!
    begin();
    fillCap(41, 80, 26, 98, 11, 9.5, (x, y, nx, ny, nz) => pick(ORC, clamp(0.56 - nx * 0.24 - ny * 0.2 + nz * 0.28 + skinTx(x, y), 0.1, 1), x, y, 0.24));
    fillCap(26, 98, 30, 116, 9.2, 8.2, (x, y, nx, ny, nz) => {
      if (y >= 103 && y <= 113) return pick(LEATH, clamp(0.42 - nx * 0.28 + nz * 0.26, 0.1, 0.9), x, y, 0.2);
      return pick(ORC, clamp(0.54 + nz * 0.28, 0.1, 0.96), x, y, 0.2);
    });
    fillEll(30, 119, 7.6, 6.8, (x, y, u, v, nx, ny, nz) => pick(ORC, clamp(0.54 + nz * 0.28, 0.1, 0.96), x, y, 0.2));
    // Iron spikes on bracer
    drawLine(20, 106, 15, 104, IRON[3], 2);
    drawLine(21, 111, 16, 112, IRON[2], 2);
    end(OUT_O, hx("#3f6e2b"), true);

    // Iconic pointed orc ears!
    for (const side of [-1, 1]) {
      begin();
      fillPoly([
        [69 + side * 19, 54], [69 + side * 34, 46], [69 + side * 26, 62], [69 + side * 18, 62]
      ], (x, y) => pick(ORC, clamp(0.55 - side * 0.12 - (y - 46) * 0.015, 0.12, 0.96), x, y, 0.22));
      end(OUT_O, hx("#3f6e2b"));
    }

    // Broad fierce green orc head + protruding heavy jaw + topknot hair bun!
    begin();
    fillEll(69, 56, 22, 18.5, (x, y, u, v, nx, ny, nz) => {
      return pick(ORC, clamp(0.56 - nx * 0.22 - ny * 0.18 + nz * 0.28 + skinTx(x, y), 0.1, 0.98), x, y, 0.25);
    });
    // Heavy lower orc jaw bulge
    fillEll(69, 69, 17, 10, (x, y, u, v, nx, ny, nz) => pick(ORC, clamp(0.52 - nx * 0.2 + nz * 0.26 + skinTx(x, y), 0.1, 0.94), x, y, 0.24));
    end(OUT_O, hx("#497d31"), true);

    // Dark samurai-like orc topknot ponytail bun!
    begin();
    fillPoly([[58, 39], [68, 22], [79, 25], [75, 41]], (x, y) => pick(HAIR, clamp(0.45 + (35 - y) * 0.02, 0.1, 0.9), x, y, 0.2));
    fillEll(72, 23, 8.5, 6.2, (x, y, u, v, nx, ny, nz) => pick(HAIR, clamp(0.48 - nx * 0.25 + nz * 0.28, 0.1, 0.92), x, y, 0.2));
    drawLine(63, 35, 76, 35, hx("#bf2b2b"), 3);
    end(hx("#0f0e17"), null);

    // Fierce glaring yellow eyes & heavy brow!
    for (const [ex, dir] of [[60, 1], [78, -1]]) {
      fillEll(ex, 55, 4.4, 3.2, hx("#24151a"));
      fillEll(ex, 55, 2.8, 2.0, hx("#ffd24a"));
      pset(ex, 55, hx("#1c0d0d"));
      drawLine(ex - 5, 50 - dir, ex + 5, 52 + dir, OUT_O, 3);
    }
    // Wide flared orc snout nose
    fillEll(69, 61, 6.2, 4.0, (x, y, u, v, nx, ny, nz) => pick(ORC, clamp(0.66 - ny * 0.2 + nz * 0.25, 0.2, 1), x, y, 0.2));
    pset(66, 62, OUT_O); pset(72, 62, OUT_O);

    // Fierce snarling mouth + HUGE upturned ivory lower tusks!
    drawLine(58, 69, 80, 69, hx("#291012"), 3);
    for (const [tx, side] of [[60, -1], [78, 1]]) {
      begin();
      fillPoly([[tx - 3, 70], [tx + 3, 70], [tx + side * 3, 59]], (x, y) => {
        return pick(TUSK, clamp(0.72 - (y - 59) * 0.03, 0.25, 1), x, y, 0.18);
      });
      end(OUT_T, hx("#9c8c72"));
    }
  });

  // Heavy knotted oak club studded with rusted iron nails tapping shoulder!
  const clubArm = capture(() => {
    // Massive tapering rough-hewn wooden club!
    begin();
    fillCap(98, 102, 128, 30, 6.8, 18.5, (x, y, nx, ny, nz, s) => {
      const band = (s > 0.62 && s < 0.72) || (s > 0.85 && s < 0.92);
      if (band) return pick(IRON, clamp(0.55 - nx * 0.3 + nz * 0.28, 0.15, 0.96), x, y, 0.18);
      return pick(WOOD, clamp(0.52 - nx * 0.3 + nz * 0.28 + barkTx(x, y), 0.08, 0.95), x, y, 0.28);
    });
    // Knotted wood spikes & rusted iron studs!
    for (const [sx, sy, dx, dy] of [[117, 41, -11, -3], [139, 32, 11, -4], [142, 48, 10, 4], [111, 56, -10, 2]]) {
      fillPoly([[sx, sy - 3], [sx + dx, sy + dy], [sx, sy + 3]], (x, y) => pick(IRON, 0.62, x, y, 0.15));
    }
    end(OUT_B, hx("#784824"), true);

    // Thick right muscular forearm & clenched fist holding club grip!
    begin();
    fillCap(96, 82, 104, 96, 10.5, 9.2, (x, y, nx, ny, nz) => pick(ORC, clamp(0.54 - ny * 0.22 + nz * 0.28 + skinTx(x, y), 0.1, 0.98), x, y, 0.24));
    fillEll(102, 92, 8.8, 7.6, (x, y, u, v, nx, ny, nz) => pick(ORC, clamp(0.58 + nz * 0.28, 0.12, 1), x, y, 0.2));
    drawLine(98, 89, 107, 91, OUT_O, 1);
    drawLine(98, 93, 107, 95, OUT_O, 1);
    end(OUT_O, hx("#43732d"), true);
  });

  function putPuff(cx, cy, r) {
    cx |= 0; cy |= 0; r = Math.round(r);
    if (r < 1) return;
    const put = (x, y, c) => {
      if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5) out[y * N + x] = c;
    };
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r) put(cx + dx, cy + dy, dx + dy < 0 ? hx("#f5f5fa") : hx("#cfd4e3"));
    }
  }

  return function(frame = 0) {
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Heavy breathing grunt & club tapping shoulder rhythmically!
    const heave = Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 2.5);
    const clubTap = Math.round(Math.abs(Math.sin(ph * 2)) * 5.0);

    stamp(legs, 0, 0);
    stamp(upper, 0, heave);
    stamp(clubArm, -Math.round(clubTap * 0.35), heave - clubTap);

    // Grunting breath puff beside snout on exhale!
    if (f >= 8 && f <= 20) {
      const t = (f - 8) / 12;
      putPuff(84 + t * 14, 70 - t * 6, Math.round(Math.sin(t * Math.PI) * 3.8));
      putPuff(88 + t * 18, 75 - t * 3, Math.round(Math.sin(t * Math.PI) * 2.4));
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mon_orc_club_hi;
},
function(){
const mon_zombie_walker_hi = (() => {
  // よぼよぼゾンビ 12fps・48コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.28) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const SKIN = ramp(["#3a5452", "#587a73", "#7da196", "#a6c7b9", "#cde3d6"]);
  const BRUISE = ramp(["#3d2e45", "#5c4666", "#7a5e85"]);
  const SUIT = ramp(["#1e212e", "#313647", "#494f66", "#666e8a"]);
  const SHIRT = ramp(["#5b6659", "#7f8c7a", "#a6b39e", "#c9d4be"]);
  const HAIR = ramp(["#181b21", "#2b3038", "#424a54"]);
  const EYE = ramp(["#8f8530", "#d4c244", "#fff078"]);
  const OUT_S = hx("#1e3030");
  const OUT_C = hx("#131520");

  const grunge = (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.14;
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.72 | 0, ((b >> 8) & 255) * 0.72 | 0, ((b >> 16) & 255) * 0.78 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) {
        const col = typeof c === "function" ? c(px + dx - h, py + dy - h, i / n) : c;
        pset(px + dx - h, py + dy - h, col);
      }
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Shuffling tattered legs (stepping awkwardly!)
  const makeLeg = (lx, kneeOff, torn) => capture(() => {
    begin();
    fillCap(lx, 110, lx + kneeOff, 137, 8.2, 7.0, (x, y, nx, ny, nz) => {
      if (torn && y >= 120 && y <= 128) return pick(SKIN, clamp(0.45 - nx * 0.25 + nz * 0.25 + grunge(x, y), 0.1, 0.9), x, y, 0.22);
      return pick(SUIT, clamp(0.44 - nx * 0.26 + nz * 0.24 + grunge(x, y), 0.08, 0.9), x, y, 0.24);
    });
    fillEll(lx + kneeOff + 5, 141, 11.5, 5.2, (x, y, u, v, nx, ny, nz) => pick(HAIR, clamp(0.4 - ny * 0.25 + nz * 0.25, 0.1, 0.85), x, y, 0.16));
    end(OUT_C, hx("#3f455c"));
  });
  const legBack = makeLeg(59, -4, false);
  const legFront = makeLeg(79, 5, true);

  // Far outstretched shambling arm!
  const backArm = capture(() => {
    begin();
    fillCap(80, 81, 116, 75, 6.4, 5.2, (x, y, nx, ny, nz) => {
      if (x > 102) return pick(SKIN, clamp(0.48 - ny * 0.22 + nz * 0.24 + grunge(x, y), 0.1, 0.92), x, y, 0.22);
      return pick(SUIT, clamp(0.38 - ny * 0.24 + nz * 0.24 + grunge(x, y), 0.08, 0.85), x, y, 0.22);
    });
    // Crooked grasping claw fingers!
    fillEll(121, 76, 5.8, 4.4, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.45 + nz * 0.24, 0.1, 0.88), x, y, 0.18));
    drawLine(125, 73, 130, 76, SKIN[1], 2);
    drawLine(126, 77, 130, 81, SKIN[0], 2);
    end(OUT_S, hx("#43665f"));
  });

  // Hunched tattered suit torso & drooping stitched head!
  const bodyHead = capture(() => {
    // Hunched ripped coat & dirty shirt underneath!
    begin();
    fillPoly([
      [48, 70], [88, 70], [95, 108], [86, 118], [76, 111], [65, 119], [52, 114], [42, 118], [40, 102]
    ], (x, y) => {
      const d = (x - 68) / 28;
      if (x >= 68 && x <= 84 && y >= 76 && y <= 108) {
        return pick(SHIRT, clamp(0.55 - d * 0.25 + grunge(x, y), 0.15, 0.92), x, y, 0.24);
      }
      // Patch on left hem
      if (x >= 47 && x <= 57 && y >= 94 && y <= 103) return pick(BRUISE, 0.52, x, y, 0.2);
      return pick(SUIT, clamp(0.44 - d * 0.25 + grunge(x, y), 0.08, 0.92), x, y, 0.26);
    });
    // Exposed crooked ribs peeking through torn chest shirt!
    drawLine(72, 86, 80, 86, hx("#2e3b38"), 2);
    drawLine(72, 91, 80, 91, hx("#2e3b38"), 2);
    drawLine(73, 96, 79, 96, hx("#2e3b38"), 2);
    // Tattered ripped necktie hanging askew
    drawLine(75, 72, 73, 84, hx("#5c2430"), 3);
    drawLine(73, 84, 71, 88, hx("#36131a"), 2);
    end(OUT_C, hx("#49506b"), true);

    // Gaunt asymmetrical pale sage-cyan zombie head angled forward!
    begin();
    fillEll(74, 50, 21.5, 20.5, (x, y, u, v, nx, ny, nz) => {
      // Bruised mottled cheek & forehead patches!
      const br = Math.hypot((x - 59) / 8, (y - 44) / 7);
      if (br < 1) return pick(BRUISE, clamp(0.48 - br * 0.15 + grunge(x, y), 0.1, 0.9), x, y, 0.24);
      // Hollow dark sunken cheek shadows
      const hollow = Math.hypot((x - 63) / 6, (y - 59) / 5) < 1 ? -0.22 : 0;
      return pick(SKIN, clamp(0.58 + hollow - nx * 0.22 - ny * 0.15 + nz * 0.25 + grunge(x, y), 0.1, 0.98), x, y, 0.26);
    });
    // Scraggly wisps of messy dead hair!
    fillPoly([
      [51, 46], [53, 30], [66, 23], [78, 28], [89, 24], [94, 38],
      [88, 36], [82, 31], [71, 35], [62, 32], [56, 44]
    ], (x, y) => pick(HAIR, clamp(0.45 + (34 - y) * 0.02 + grunge(x, y), 0.08, 0.92), x, y, 0.2));
    // Stitched scar line across forehead!
    drawLine(63, 36, 73, 40, hx("#2e3d3a"), 1);
    pset(65, 35, hx("#1e2426")); pset(65, 38, hx("#1e2426"));
    pset(69, 37, hx("#1e2426")); pset(69, 40, hx("#1e2426"));
    end(OUT_S, hx("#54786e"), true);

    // Classic goofy-spooky asymmetric sunken eyes (one huge yellow, one tiny dot)!
    fillEll(67, 50, 6.2, 6.4, hx("#1e1b26"));
    fillEll(67, 50, 4.4, 4.6, (x, y, u, v) => pick(EYE, clamp(0.65 - v * 0.25, 0.2, 1), x, y, 0.14));
    pset(68, 50, hx("#1a1014")); pset(65, 48, hx("#ffffff"));

    fillEll(85, 50, 4.8, 4.4, hx("#1e1b26"));
    fillEll(85, 50, 3.2, 2.8, EYE[1]);
    pset(86, 50, hx("#1a1014"));

    // Gaping groaning mouth with crooked teeth!
    fillEll(77, 63, 7.6, 4.5, hx("#2b1521"));
    pset(73, 60, hx("#e6dec8")); pset(74, 60, hx("#c9bfa6"));
    pset(80, 60, hx("#e6dec8")); pset(76, 66, hx("#d6cbb0"));
    // Drool trickle corner
    pset(72, 67, hx("#a2cf91")); pset(72, 68, hx("#7da66c")); pset(72, 69, hx("#a2cf91"));
  });

  // Near outstretched shambling arm!
  const frontArm = capture(() => {
    begin();
    fillCap(60, 82, 114, 92, 7.2, 5.4, (x, y, nx, ny, nz) => {
      if (x > 96) return pick(SKIN, clamp(0.55 - ny * 0.22 + nz * 0.26 + grunge(x, y), 0.12, 0.96), x, y, 0.22);
      return pick(SUIT, clamp(0.48 - ny * 0.22 + nz * 0.25 + grunge(x, y), 0.1, 0.92), x, y, 0.22);
    });
    // Torn hanging cuff scrap
    fillPoly([[94, 92], [100, 92], [98, 102], [93, 98]], SUIT[1]);
    // Grasping crooked hand reaching forward!
    fillEll(120, 93, 6.2, 4.8, (x, y, u, v, nx, ny, nz) => pick(SKIN, clamp(0.55 + nz * 0.25, 0.15, 0.95), x, y, 0.18));
    drawLine(125, 90, 132, 94, SKIN[2], 2);
    drawLine(125, 94, 131, 99, SKIN[1], 2);
    drawLine(122, 97, 126, 103, SKIN[0], 2);
    end(OUT_S, hx("#54786e"), true);
  });

  // Floating ghostly groan puff specks!
  function putDot(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r && x + dx >= 5 && y + dy >= 5 && x + dx < N - 5 && y + dy < N - 5) {
        out[(y + dy) * N + x + dx] = c;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // Shuffling limping gait + swaying drooping arms!
    const stepA = Math.round(Math.sin(ph) * 4.2);
    const liftA = Math.round(Math.max(0, Math.sin(ph)) * 3.2);
    const stepB = -stepA;
    const liftB = Math.round(Math.max(0, -Math.sin(ph)) * 3.2);
    const lurch = Math.round(Math.abs(Math.sin(ph)) * 2.8);
    const armSway = Math.round(Math.sin(ph * 2 - 0.6) * 3.6);
    const tiltX = Math.round(Math.sin(ph) * 1.8);

    stamp(legBack, stepA, -liftA);
    stamp(legFront, stepB, -liftB);
    stamp(backArm, tiltX, lurch - armSway);
    stamp(bodyHead, tiltX, lurch);
    stamp(frontArm, tiltX, lurch + armSway);

    // Spooky tiny misty spore motes floating around zombie
    const m1 = (f % 48) / 48;
    putDot(34 + Math.sin(m1 * 6) * 4, 90 - m1 * 28, 2, hx("#b2dec0"));
    const m2 = ((f + 24) % 48) / 48;
    putDot(112 + Math.cos(m2 * 5) * 4, 52 - m2 * 20, 1, hx("#cde8d6"));

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mon_zombie_walker_hi;
},
function(){
const mon_mimic_chest_hi = (() => {
  // 牙の宝箱 12fps・36コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.25) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const WOOD = ramp(["#29120a", "#4d2312", "#73381b", "#9c5228", "#c2713a", "#e09555"]);
  const GOLD = ramp(["#59340e", "#8f5916", "#c48422", "#e8b43a", "#ffe06b", "#fff7c2"]);
  const MAW = ramp(["#14070e", "#2b0b18", "#4f1024", "#781832"]);
  const TONGUE = ramp(["#691224", "#9e1c33", "#cf2d45", "#f05466", "#ff8c99", "#ffcbd2"]);
  const FANG = ramp(["#9c9487", "#ccc4b4", "#ebe5d8", "#fffef7"]);
  const OUT_W = hx("#210e07");
  const OUT_G = hx("#472909");
  const OUT_T = hx("#4a0b19");
  const OUT_F = hx("#473d38");

  const plankTx = (x, y) => {
    const seam = (y % 11 === 0) ? -0.3 : 0;
    const grain = Math.sin(x * 0.25 + Math.sin(y * 0.6) * 1.4) * 0.08 + (hash(x >> 2, y) - 0.5) * 0.08;
    return seam + grain;
  };
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.7 | 0, ((b >> 8) & 255) * 0.66 | 0, ((b >> 16) & 255) * 0.7 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) pset(px + dx - h, py + dy - h, c);
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Lower wooden chest base with brass riveted straps, keyhole & lower jagged fangs!
  const chestBase = capture(() => {
    // Deep shadowy interior velvet maw backing
    begin();
    fillPoly([[29, 70], [135, 70], [138, 102], [26, 102]], (x, y) => {
      const d = Math.hypot((x - 82) / 56, (y - 86) / 18);
      return pick(MAW, clamp(0.18 + (1 - d) * 0.35, 0, 0.85), x, y, 0.25);
    });
    // Glowing fierce mimic eyes lurking deep inside shadow maw!
    for (const ex of [64, 100]) {
      fillEll(ex, 82, 7.5, 4.2, hx("#ff9914"));
      fillEll(ex, 82, 4.8, 2.8, hx("#fff26b"));
      drawLine(ex, 79, ex, 85, hx("#21090c"), 2);
    }
    end(hx("#17060d"), null);

    // Lower wooden chest box front face
    begin();
    fillPoly([[28, 98], [136, 98], [132, 138], [32, 138]], (x, y) => {
      const d = (x - 82) / 56;
      // Heavy riveted gold/brass outer corner bands & horizontal rim!
      const isBrass = x <= 42 || x >= 122 || y <= 104 || y >= 132;
      if (isBrass) {
        return pick(GOLD, clamp(0.62 - d * 0.28 + (116 - y) * 0.008, 0.15, 0.98), x, y, 0.2);
      }
      return pick(WOOD, clamp(0.56 - d * 0.25 - (y - 98) * 0.008 + plankTx(x, y), 0.1, 0.96), x, y, 0.25);
    });
    // Rivets along brass corner frame
    for (const [rx, ry] of [[35, 101], [35, 118], [37, 135], [129, 101], [129, 118], [127, 135], [60, 101], [104, 101]]) {
      pset(rx, ry, GOLD[5]); pset(rx + 1, ry + 1, GOLD[0]);
    }
    // Iron side carrying ring handles
    drawLine(28, 114, 24, 120, GOLD[2], 3);
    drawLine(136, 114, 140, 120, GOLD[1], 3);
    // Center ornate gold lock escutcheon plate
    fillPoly([[73, 98], [91, 98], [89, 116], [75, 116]], (x, y) => pick(GOLD, clamp(0.7 - (x - 82) * 0.03 + (107 - y) * 0.02, 0.25, 1), x, y, 0.14));
    fillEll(82, 105, 3.0, 3.0, hx("#1c0d07"));
    fillPoly([[80, 105], [84, 105], [85, 112], [79, 112]], hx("#1c0d07"));
    end(OUT_W, hx("#69371e"), true);

    // Row of gleaming sharp lower ivory fangs poking upward!
    const lowFangs = [[38, 12], [52, 17], [68, 14], [96, 14], [112, 17], [126, 12]];
    for (const [fx, fh] of lowFangs) {
      begin();
      fillPoly([[fx - 6, 98], [fx + 6, 98], [fx, 98 - fh]], (x, y) => {
        return pick(FANG, clamp(0.78 - (x - fx) * 0.05 - (y - (98 - fh)) * 0.02, 0.2, 1), x, y, 0.14);
      });
      end(OUT_F, hx("#b8afa0"));
    }
  });

  // Curved arched wooden chest lid + brass straps + upper sharp ivory fangs (animated chomp!)
  const makeLid = (openAmt) => capture(() => {
    const lidH = 44;
    const baseY = Math.round(70 - openAmt * 18);
    const topY = baseY - lidH + Math.round(openAmt * 6);
    begin();
    // Dark vaulted underside inside lid lip
    fillPoly([[28, baseY - 2], [136, baseY - 2], [134, baseY + 12], [30, baseY + 12]], (x, y) => {
      return pick(MAW, clamp(0.28 - (y - baseY) * 0.02, 0.05, 0.6), x, y, 0.2);
    });
    // Domed oak chest lid with twin gold arch bands!
    fillPoly([
      [25, baseY], [30, topY + 10], [44, topY], [120, topY], [134, topY + 10], [139, baseY]
    ], (x, y) => {
      const d = (x - 82) / 56;
      const isBand = x <= 40 || x >= 124 || Math.abs(x - 82) <= 6 || y >= baseY - 6 || y <= topY + 4;
      if (isBand) {
        return pick(GOLD, clamp(0.68 - d * 0.26 + (baseY - y) * 0.008, 0.2, 1), x, y, 0.18);
      }
      const curve = Math.sin(((y - topY) / Math.max(1, baseY - topY)) * Math.PI) * 0.18;
      return pick(WOOD, clamp(0.58 - d * 0.24 + curve + plankTx(x, y), 0.12, 0.98), x, y, 0.24);
    });
    // Brass rivets on lid arch bands
    for (const rx of [33, 82, 131]) {
      pset(rx, topY + 12, GOLD[5]);
      pset(rx, Math.round((topY + baseY) * 0.52), GOLD[5]);
      pset(rx, baseY - 3, GOLD[4]);
    }
    end(OUT_W, hx("#784021"), true);

    // Jagged upper ivory fangs hanging menacingly downward!
    const upFangs = [[44, 15], [60, 21], [76, 16], [88, 16], [104, 21], [120, 15]];
    for (const [fx, fh] of upFangs) {
      const fLen = Math.round(fh * (0.65 + openAmt * 0.45));
      begin();
      fillPoly([[fx - 6, baseY], [fx + 6, baseY], [fx, baseY + fLen]], (x, y) => {
        return pick(FANG, clamp(0.8 - (x - fx) * 0.05 - (y - baseY) * 0.015, 0.2, 1), x, y, 0.14);
      });
      end(OUT_F, hx("#bdb4a6"));
    }
  });
  const lidStates = [0, 0.25, 0.55, 0.85, 1.0].map(makeLid);

  // Glossy curling crimson mimic tongue wagging out over front lock!
  function drawTongue(sway, drop) {
    fb.fill(0); lay.fill(0); cur = fb;
    begin();
    const pts = [];
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = 82 + sway * t * t * 14;
      const cy = 92 + t * (44 + drop * 6);
      const w = 13.5 * Math.pow(1 - t * 0.35, 0.7);
      pts.push([cx - w, cy]);
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      const cx = 82 + sway * t * t * 14;
      const cy = 92 + t * (44 + drop * 6);
      const w = 13.5 * Math.pow(1 - t * 0.35, 0.7);
      pts.push([cx + w, cy]);
    }
    fillPoly(pts, (x, y) => {
      const t = clamp((y - 92) / 50, 0, 1);
      const cx = 82 + sway * t * t * 14;
      const dx = (x - cx) / 13;
      const groove = Math.exp(-dx * dx * 12) * -0.26;
      const spec = (dx < -0.22 && dx > -0.62 && t > 0.2 && t < 0.78) ? 0.34 : 0;
      const rim = Math.abs(dx) > 0.75 ? -0.2 : 0;
      return pick(TONGUE, clamp(0.62 + groove + spec + rim - t * 0.14, 0.08, 1), x, y, 0.22);
    });
    // Rounded glossy tip of tongue
    const tx = 82 + sway * 14, ty = 136 + drop * 6;
    fillEll(tx, ty, 8.8, 7.2, (x, y, u, v, nx, ny, nz) => pick(TONGUE, clamp(0.58 - u * 0.22 - v * 0.2 + nz * 0.28, 0.15, 0.98), x, y, 0.2));
    end(OUT_T, hx("#b8243c"), true);
    for (let i = 0; i < N * N; i++) if (fb[i]) out[i] = fb[i];
  }

  return function(frame = 0) {
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    // Snappy menacing lid chomping cycle!
    const chomp = 0.5 + 0.5 * Math.sin(ph * 2);
    const lIdx = clamp(Math.round(chomp * 4), 0, 4);
    const bounce = Math.round(Math.pow(chomp, 2) * -2.2);
    const tongueSway = Math.sin(ph);

    stamp(chestBase, 0, bounce);
    stamp(lidStates[lIdx], 0, bounce);
    drawTongue(tongueSway, chomp);

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mon_mimic_chest_hi;
},
function(){
const mon_flame_golem_hi = (() => {
  // 炎のゴーレム 12fps・48コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.28) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const ROCK = ramp(["#14111a", "#211c29", "#342d40", "#4f465e", "#726882"]);
  const LAVA = ramp(["#7a1210", "#bd2b11", "#e85917", "#ff961f", "#ffd84a", "#fff7b8"]);
  const OUT_R = hx("#100d14");
  const OUT_L = hx("#4d0d0a");

  const basalt = (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.16 + ((x + y * 2) % 9 === 0 ? -0.08 : 0);
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.7 | 0, ((b >> 8) & 255) * 0.65 | 0, ((b >> 16) & 255) * 0.7 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) pset(px + dx - h, py + dy - h, c);
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Massive pillar rock legs with glowing molten knee joints
  const legs = capture(() => {
    for (const [lx, side] of [[60, -1], [104, 1]]) {
      begin();
      fillPoly([
        [lx - 13, 108], [lx + 13, 108], [lx + 16, 138], [lx + side * 4 + 14, 143],
        [lx + side * 4 - 14, 143], [lx - 15, 138]
      ], (x, y) => {
        const d = (x - lx) / 16;
        if (Math.abs(y - 124) <= 2 && Math.abs(x - lx) <= 10) {
          return pick(LAVA, clamp(0.75 - Math.abs(y - 124) * 0.25, 0.3, 1), x, y, 0.15);
        }
        return pick(ROCK, clamp(0.5 - d * 0.28 + basalt(x, y), 0.1, 0.96), x, y, 0.28);
      });
      end(OUT_R, hx("#4e455c"));
    }
  });

  // Craggy obsidian torso with blazing volcanic chest core & shoulder vents!
  const torsoHead = capture(() => {
    // Glowing inner magma body core peeking through cracks
    begin();
    fillPoly([[52, 49], [112, 49], [106, 114], [58, 114]], (x, y) => {
      const d = Math.hypot((x - 82) / 30, (y - 76) / 32);
      return pick(LAVA, clamp(0.95 - d * 0.45 + (hash(x, y) - 0.5) * 0.15, 0.2, 1), x, y, 0.22);
    });
    end(OUT_L, null);

    // Cracked dark basalt rock armor plates bolted over glowing magma!
    begin();
    // Upper left chest plate
    fillPoly([[46, 52], [79, 51], [77, 74], [67, 83], [50, 77]], (x, y) => {
      const glow = (y > 70 || x > 70) ? 0.28 : 0;
      const base = pick(ROCK, clamp(0.62 - (x - 46) * 0.012 + basalt(x, y), 0.15, 0.96), x, y, 0.28);
      return glow > 0 && hash(x, y) > 0.68 ? LAVA[1] : base;
    });
    // Upper right chest plate
    fillPoly([[85, 51], [118, 52], [114, 77], [97, 83], [87, 74]], (x, y) => {
      const base = pick(ROCK, clamp(0.46 - (x - 85) * 0.012 + basalt(x, y), 0.1, 0.9), x, y, 0.28);
      return (y > 71 || x < 93) && hash(x, y) > 0.68 ? LAVA[1] : base;
    });
    // Lower segmented waist/ab rock plates
    fillPoly([[54, 87], [78, 92], [79, 112], [58, 112]], (x, y) => pick(ROCK, clamp(0.54 - (x - 54) * 0.015 + basalt(x, y), 0.1, 0.92), x, y, 0.28));
    fillPoly([[86, 92], [110, 87], [106, 112], [85, 112]], (x, y) => pick(ROCK, clamp(0.4 - (x - 86) * 0.015 + basalt(x, y), 0.08, 0.85), x, y, 0.28));
    // Fierce blazing diamond core heart blazing between plates!
    fillPoly([[82, 66], [92, 79], [82, 92], [72, 79]], (x, y) => {
      const d = Math.hypot((x - 82) / 10, (y - 79) / 13);
      return pick(LAVA, clamp(1.05 - d * 0.68, 0.25, 1), x, y, 0.16);
    });
    fillEll(82, 79, 3.6, 5.2, LAVA[5]);
    end(OUT_R, hx("#635875"), true);

    // Massive volcanic spiked basalt head sunk between broad rock shoulders!
    begin();
    fillPoly([
      [62, 34], [72, 23], [82, 29], [94, 24], [102, 35],
      [100, 52], [82, 57], [64, 52]
    ], (x, y) => {
      const d = (x - 82) / 22;
      return pick(ROCK, clamp(0.56 - d * 0.28 + basalt(x, y), 0.12, 0.98), x, y, 0.28);
    });
    // Crown lava crack glow & fierce slanted ember eyes!
    drawLine(72, 26, 75, 34, LAVA[3], 2);
    drawLine(91, 26, 89, 33, LAVA[2], 2);
    fillPoly([[67, 41], [79, 43], [78, 47], [68, 46]], LAVA[4]);
    drawLine(69, 43, 76, 44, LAVA[5], 2);
    fillPoly([[97, 41], [85, 43], [86, 47], [96, 46]], LAVA[4]);
    drawLine(88, 44, 95, 43, LAVA[5], 2);
    end(OUT_R, hx("#695d7d"), true);
  });

  // Colossal boulder pauldrons + lava-cracked heavy pounding fists!
  const makeArm = (side) => capture(() => {
    const sx = side < 0 ? 39 : 125;
    const fx = side < 0 ? 29 : 135;
    // Huge spiky shoulder boulder
    begin();
    fillPoly([
      [sx - 18, 52], [sx - 6, 40], [sx + 12, 43], [sx + 18, 58], [sx + 12, 74], [sx - 14, 71]
    ], (x, y) => {
      const crack = Math.abs((x - sx) * 0.7 + (y - 56) * -0.5) < 2.2;
      if (crack) return pick(LAVA, clamp(0.8 - (y - 44) * 0.015, 0.35, 1), x, y, 0.15);
      return pick(ROCK, clamp(0.55 - (x - sx) * 0.018 * side + basalt(x, y), 0.12, 0.96), x, y, 0.28);
    });
    end(OUT_R, hx("#5d5270"), true);

    // Massive molten-veined forearm & heavy fist!
    begin();
    fillPoly([
      [fx - 14, 76], [fx + 14, 76], [fx + 19, 108], [fx + 12, 121], [fx - 12, 121], [fx - 19, 108]
    ], (x, y) => {
      const d = (x - fx) / 20;
      const vein1 = Math.abs(x - fx - Math.sin(y * 0.24 + side) * 6 - Math.cos(y * 0.11) * 2.5) < 1.9 && y > 81 && y < 115;
      const vein2 = Math.abs((y - 97) + (x - fx) * 0.55 * side + Math.sin(x * 0.35) * 2.8) < 1.8 && Math.abs(x - fx) < 15;
      if (vein1 || vein2) return pick(LAVA, clamp(0.84 - (y - 76) * 0.008, 0.35, 1), x, y, 0.16);
      return pick(ROCK, clamp(0.52 - d * 0.28 + basalt(x, y), 0.1, 0.96), x, y, 0.28);
    });
    // Knuckle glow fissures
    drawLine(fx - 11, 114, fx + 11, 114, LAVA[2], 2);
    end(OUT_R, hx("#695d7d"), true);
  });
  const armL = makeArm(-1);
  const armR = makeArm(1);

  // Flickering stylized pixel shoulder flames & rising ember sparks!
  function drawFlame(cx, cy, h, f, seed) {
    const put = (x, y, c) => {
      const X = Math.round(x), Y = Math.round(y);
      if (X >= 5 && Y >= 5 && X < N - 5 && Y < N - 5) out[Y * N + X] = c;
    };
    const w = h * 0.45;
    for (let dy = 0; dy < h; dy++) {
      const t = dy / h; // 0=base, 1=tip
      const sway = Math.sin(f * 0.4 + dy * 0.3 + seed) * t * 4.5;
      const hw = Math.round(w * Math.pow(1 - t, 0.85));
      for (let dx = -hw; dx <= hw; dx++) {
        const edge = Math.abs(dx) / Math.max(1, hw);
        let col = LAVA[3];
        if (edge > 0.8 || t > 0.85) col = LAVA[1];
        else if (t < 0.3 && edge < 0.45) col = LAVA[5];
        else if (t < 0.6 && edge < 0.65) col = LAVA[4];
        else if (edge > 0.55) col = LAVA[2];
        put(cx + dx + sway, cy - dy, col);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // Heavy rumbling piston breathing & fist heave!
    const heave = Math.round(Math.sin(ph * 2) * 2.0);
    const armLBob = Math.round(Math.sin(ph * 2 - 0.6) * 4.2);
    const armRBob = Math.round(Math.sin(ph * 2 + 0.6) * 4.2);

    stamp(legs, 0, 0);
    // Shoulder crown flames flaring behind rock plates!
    drawFlame(38, 46 + armLBob, 18 + Math.round(Math.sin(ph * 6) * 3), f, 0);
    drawFlame(126, 46 + armRBob, 18 + Math.round(Math.cos(ph * 6) * 3), f, 2);
    drawFlame(82, 28 + heave, 15 + Math.round(Math.sin(ph * 4 + 1) * 3), f, 4);

    stamp(torsoHead, 0, heave);
    stamp(armL, 0, armLBob);
    stamp(armR, 0, armRBob);

    // Rising glowing ember sparks drifting off shoulders!
    const sparks = [
      [26, 42, 0], [48, 36, 10], [116, 38, 22], [138, 44, 34], [74, 24, 16], [96, 26, 40]
    ];
    for (const [sx, sy, off] of sparks) {
      const t = ((f + off) % 24) / 24;
      const px = Math.round(sx + Math.sin(t * 7 + off) * 4);
      const py = Math.round(sy - t * 18);
      if (px >= 5 && py >= 5 && px < N - 5 && py < N - 5) {
        const col = t < 0.35 ? LAVA[5] : t < 0.7 ? LAVA[3] : LAVA[1];
        out[py * N + px] = col;
        if (t < 0.6) out[py * N + px + 1] = col;
      }
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mon_flame_golem_hi;
},
function(){
const mon_forest_sprite_hi = (() => {
  // 森の妖精 12fps・48コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.24) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const LEAF = ramp(["#174727", "#247036", "#3d9c48", "#65c75d", "#9ee67a", "#d4ffa8"]);
  const WING = ramp(["#45997d", "#6ec99e", "#a2ebba", "#d6ffdd", "#f5fff5"]);
  const HAIR = ramp(["#8f541a", "#c47d24", "#e8aa38", "#ffd45e", "#fff09e"]);
  const SKIN = ramp(["#9c5b4a", "#cf856c", "#ebb091", "#fcd0b0", "#ffe7d1"]);
  const PINK = ramp(["#b83e6d", "#e36493", "#ff99bf", "#ffd4e6"]);
  const GOLD = ramp(["#8f5814", "#cc8f24", "#f5c847", "#fff5a8"]);
  const OUT_L = hx("#12361d");
  const OUT_W = hx("#2d6956");
  const OUT_H = hx("#5c3510");
  const OUT_S = hx("#69392c");

  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.78 | 0, ((b >> 8) & 255) * 0.82 | 0, ((b >> 16) & 255) * 0.78 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) pset(px + dx - h, py + dy - h, c);
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Delicate luminous veined leaf-butterfly wings (4 crisp fluttering frames!)
  const makeWings = (spread, lift) => capture(() => {
    for (const side of [-1, 1]) {
      begin();
      const bx = 82 + side * 8;
      // Large graceful upper leaf wing
      const ux = bx + side * Math.round(44 * spread);
      const uy = 54 - lift;
      fillEll((bx + ux) * 0.5, (84 + uy) * 0.5, Math.max(8, 30 * spread), 18, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        // Delicate central midrib & angled lateral leaf veins!
        const vein = Math.abs(v) < 0.08 || Math.abs((u * side * 1.4 - Math.abs(v)) % 0.45) < 0.06;
        if (vein) return WING[4];
        return pick(WING, clamp(0.76 - d * 0.36 + (u < 0 ? 0.1 : 0), 0.25, 1), x, y, 0.2);
      }, side * (-0.52 - lift * 0.02));
      // Smaller rounded lower leaf wing
      const lx = bx + side * Math.round(30 * spread);
      const ly = 108 - Math.round(lift * 0.4);
      fillEll((bx + lx) * 0.5, (94 + ly) * 0.5, Math.max(7, 21 * spread), 12.5, (x, y, u, v) => {
        const vein = Math.abs(v) < 0.09;
        if (vein) return WING[4];
        return pick(WING, clamp(0.68 - Math.hypot(u, v) * 0.34, 0.2, 0.98), x, y, 0.2);
      }, side * 0.46);
      end(OUT_W, hx("#5cb892"));
    }
  });
  const wingFrames = [
    makeWings(1.0, 4), makeWings(0.84, 8), makeWings(0.66, 1), makeWings(0.84, -4)
  ];

  // Fairy sprite body: floating slender legs, scalloped leaf-petal dress, blonde hair, blossom crown, wand!
  const sprite = capture(() => {
    // Graceful pointed dangling legs
    for (const [lx, dx, dy] of [[75, -4, 4], [89, 2, 0]]) {
      begin();
      fillCap(lx, 114, lx + dx, 134 + dy, 4.4, 3.2, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.62 - nx * 0.2 + nz * 0.26, 0.2, 1), x, y, 0.15));
      // Cute green leaf wrap slippers!
      fillEll(lx + dx, 137 + dy, 4.8, 3.2, (x, y, u, v, nx, ny, nz) => pick(LEAF, clamp(0.62 + nz * 0.26, 0.2, 1), x, y, 0.15));
      end(OUT_L, hx("#368a44"));
    }

    // Layered overlapping green leaf-petal dress!
    begin();
    fillPoly([
      [68, 76], [96, 76], [106, 116], [95, 111], [89, 122], [82, 112],
      [75, 123], [69, 111], [58, 116]
    ], (x, y) => {
      const d = (x - 82) / 26;
      const petalRib = Math.sin(d * 10.5) * 0.18;
      if (y > 106) return pick(LEAF, clamp(0.72 - d * 0.2 + petalRib, 0.25, 1), x, y, 0.22);
      return pick(LEAF, clamp(0.58 - d * 0.25 - (y - 76) * 0.008 + petalRib, 0.15, 0.98), x, y, 0.24);
    });
    // Leaf bodice sash waist
    drawLine(67, 92, 97, 92, GOLD[3], 2);
    end(OUT_L, hx("#439c4e"), true);

    // Golden flowing wavy hair behind face
    begin();
    fillPoly([[58, 42], [106, 42], [112, 76], [98, 82], [96, 62], [68, 62], [64, 82], [52, 76]], (x, y) => {
      const wave = Math.sin(y * 0.3 + x * 0.22) * 0.14;
      return pick(HAIR, clamp(0.52 - (x - 82) * 0.008 + wave, 0.12, 0.98), x, y, 0.2);
    });
    end(OUT_H, hx("#a86d20"));

    // Sweet woodland fairy face + tiny pointed elf ears
    begin();
    fillEll(82, 56, 17, 15.5, (x, y, u, v, nx, ny, nz) => {
      const bl = Math.hypot((x - 70) / 3.8, (y - 61) / 2.2);
      const br = Math.hypot((x - 94) / 3.8, (y - 61) / 2.2);
      if (bl < 1 || br < 1) return pick(ramp(["#f2948e", "#ffbab5", "#ffdedc"]), 0.44, x, y, 0.15);
      return pick(SKIN, clamp(0.66 - nx * 0.18 - ny * 0.14 + nz * 0.26, 0.2, 1), x, y, 0.16);
    });
    // Cute pointed elf ears
    fillPoly([[65, 54], [55, 50], [65, 60]], SKIN[3]);
    fillPoly([[99, 54], [109, 50], [99, 60]], SKIN[2]);
    end(OUT_S, hx("#a35e4b"), true);

    // Wavy golden bangs & leafy flower crown!
    begin();
    fillPoly([
      [63, 42], [101, 42], [103, 56], [96, 61], [93, 51], [86, 54], [81, 47], [74, 54], [68, 51], [65, 61], [61, 55]
    ], (x, y) => {
      const band = Math.exp(-Math.pow((y - 47) / 2.4, 2)) * 0.34;
      return pick(HAIR, clamp(0.56 + band + Math.sin(x * 0.55) * 0.1, 0.18, 1), x, y, 0.2);
    });
    // Leaf cap crown with cute pink forest blossom!
    fillPoly([[64, 42], [82, 24], [100, 42], [90, 38], [82, 43], [74, 38]], (x, y) => {
      return pick(LEAF, clamp(0.68 - (x - 82) * 0.014, 0.2, 1), x, y, 0.2);
    });
    fillEll(71, 35, 5.2, 4.4, (x, y, u, v, nx, ny, nz) => pick(PINK, clamp(0.66 + nz * 0.28, 0.2, 1), x, y, 0.15));
    pset(71, 35, GOLD[4]);
    end(OUT_L, hx("#4e9c54"), true);

    // Sparkling bright emerald-green eyes & joyful smile!
    for (const ex of [74, 90]) {
      for (let dy = -3; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dy === -3) pset(ex + dx, 57 + dy, hx("#2e1c14"));
        else if (Math.abs(dx) <= 1 && dy <= 1) pset(ex + dx, 57 + dy, dy === 1 ? LEAF[3] : hx("#183320"));
        else pset(ex + dx, 57 + dy, hx("#ffffff"));
      }
      pset(ex - 1, 55, hx("#ffffff"));
    }
    pset(82, 61, SKIN[2]);
    drawLine(79, 64, 85, 64, hx("#b04a56"), 1);

    // Slender arm holding sparkling magic leaf wand up-right!
    begin();
    fillCap(70, 82, 56, 94, 4.8, 3.8, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.64 + nz * 0.26, 0.2, 1), x, y, 0.15));
    fillCap(95, 81, 112, 74, 4.8, 3.8, (x, y, nx, ny, nz) => pick(SKIN, clamp(0.64 + nz * 0.26, 0.2, 1), x, y, 0.15));
    end(OUT_S, hx("#a35e4b"));

    begin();
    drawLine(111, 76, 128, 48, GOLD[1], 3);
    drawLine(111, 75, 128, 47, GOLD[3], 1);
    fillEll(130, 45, 5.2, 5.2, (x, y, u, v, nx, ny, nz) => pick(ramp(["#ffe675", "#ffffc7", "#ffffff"]), clamp(0.5 + nz * 0.5, 0.25, 1), x, y, 0.12));
    end(OUT_H, hx("#bd8424"));
  });

  function putDust(cx, cy, r, core, edge) {
    cx |= 0; cy |= 0; r = Math.round(r);
    if (r < 1) return;
    const put = (x, y, c) => {
      if (x >= 5 && y >= 5 && x < N - 5 && y < N - 5) out[y * N + x] = c;
    };
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, Math.abs(i) <= Math.max(1, r >> 1) ? hx("#ffffff") : core);
      put(cx, cy + i, Math.abs(i) <= Math.max(1, r >> 1) ? hx("#ffffff") : core);
    }
    if (r >= 3) { put(cx - 1, cy - 1, edge); put(cx + 1, cy + 1, edge); }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // Light airy floating motion & quick fluttering wings!
    const floatY = Math.round(Math.sin(ph * 2) * 5.2);
    const wIdx = Math.floor((f % 8) / 2);

    stamp(wingFrames[wIdx], 0, floatY);
    stamp(sprite, 0, floatY);

    // Shimmering fairy pollen & emerald dust drifting around!
    const dustDefs = [
      [130, 45, 0, 5.0, hx("#fff29e"), hx("#e0c248")],
      [142, 66, 12, 3.8, hx("#b8ffad"), hx("#52c465")],
      [26, 76, 22, 4.0, hx("#fff29e"), hx("#e0c248")],
      [38, 108, 32, 3.2, hx("#b8ffad"), hx("#52c465")],
      [112, 118, 18, 3.6, hx("#ffd1ea"), hx("#e36493")],
      [56, 30, 40, 3.4, hx("#b8ffad"), hx("#52c465")]
    ];
    for (const [dx, dy, off, maxR, c1, c2] of dustDefs) {
      const t = ((f + off) % 24) / 24;
      const r = Math.round(Math.sin(t * Math.PI) * maxR);
      if (r >= 1) putDust(dx + Math.sin(t * 6) * 4, dy + Math.round(t * 10) + floatY, r, c1, c2);
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mon_forest_sprite_hi;
},
function(){
const mon_baby_dragon_green_hi = (() => {
  // 緑の子竜 12fps・36コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.25) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const SCALE = ramp(["#113d25", "#1c6334", "#2d9143", "#4abf58", "#7ce073", "#b8f79c"]);
  const BELLY = ramp(["#8f6b1c", "#c99d2e", "#f0cb4f", "#ffe878", "#fff7bd"]);
  const MEMB = ramp(["#736324", "#ab9638", "#d9c655", "#f5ea89"]);
  const HORN = ramp(["#786c54", "#ab9c7e", "#d6cab0", "#f5eee0"]);
  const WIND = ramp(["#3a9cd4", "#6fd4ff", "#b8f2ff", "#ffffff"]);
  const OUT_G = hx("#0e2e1b");
  const OUT_B = hx("#5c4212");
  const OUT_H = hx("#4d4232");

  const scales = (x, y) => {
    const r = Math.floor(y / 6);
    const u = ((x + (r & 1) * 4) % 8) / 8 - 0.5;
    const v = (y % 6) / 6;
    return (u * u * 3.8 + v * v > 0.92) ? -0.15 : 0.04;
  };
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.72 | 0, ((b >> 8) & 255) * 0.76 | 0, ((b >> 16) & 255) * 0.7 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillCap = (x0, y0, x1, y1, r0, r1, fn) => {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s), w = r0 + (r1 - r0) * s;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, ex / w, ey / w, Math.sqrt(1 - d), s) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) pset(px + dx - h, py + dy - h, c);
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Ribbed flapping dragon wings (4 crisp animated poses!)
  const makeWing = (dyTop) => capture(() => {
    begin();
    // Scalloped golden-olive leather membrane web
    fillPoly([
      [58, 92], [22, 54 + dyTop], [36, 72 + dyTop], [19, 78 + dyTop],
      [35, 92 + dyTop], [28, 102 + dyTop], [52, 102]
    ], (x, y) => {
      return pick(MEMB, clamp(0.68 - (y - 54 - dyTop) * 0.01 - (58 - x) * 0.008, 0.15, 1), x, y, 0.24);
    });
    // Emerald green bone struts & wing arm!
    drawLine(58, 92, 22, 54 + dyTop, SCALE[2], 5);
    drawLine(58, 92, 22, 54 + dyTop, SCALE[4], 2);
    drawLine(45, 78 + dyTop * 0.5, 19, 78 + dyTop, SCALE[2], 3);
    drawLine(45, 86 + dyTop * 0.4, 28, 102 + dyTop, SCALE[1], 3);
    end(OUT_G, hx("#2d8242"), true);
  });
  const wings = [makeWing(-10), makeWing(-2), makeWing(10), makeWing(-2)];

  // Curling emerald tail with dorsal spikes & spade tip
  const tail = capture(() => {
    begin();
    fillCap(64, 126, 34, 134, 11.5, 7.2, (x, y, nx, ny, nz) => pick(SCALE, clamp(0.5 - ny * 0.25 + nz * 0.28 + scales(x, y), 0.1, 0.96), x, y, 0.25));
    fillCap(34, 134, 22, 120, 7.0, 4.4, (x, y, nx, ny, nz) => pick(SCALE, clamp(0.52 - ny * 0.25 + nz * 0.28, 0.1, 0.96), x, y, 0.25));
    // Cute triangular dorsal spikes
    fillPoly([[38, 128], [43, 118], [48, 127]], BELLY[3]);
    fillPoly([[24, 124], [14, 114], [29, 116]], SCALE[4]);
    end(OUT_G, hx("#2d8242"), true);
  });

  // Main dragon body, segmented yellow belly scutes, cute horns, glowing amber eyes & claws!
  const dragon = capture(() => {
    // Plump sitting emerald dragon torso + warm cream-yellow ribbed belly plates!
    begin();
    fillEll(76, 110, 27, 29, (x, y, u, v, nx, ny, nz) => {
      if (x >= 72 && Math.abs(v) < 0.88 && u > -0.15) {
        const rib = (y % 7 === 0) ? -0.22 : 0;
        return pick(BELLY, clamp(0.68 - u * 0.25 - v * 0.15 + rib, 0.18, 1), x, y, 0.2);
      }
      return pick(SCALE, clamp(0.56 - u * 0.28 - v * 0.2 + nz * 0.24 + scales(x, y), 0.1, 1), x, y, 0.25);
    });
    // Back hind leg & clawed foot
    fillEll(66, 134, 14, 11, (x, y, u, v, nx, ny, nz) => pick(SCALE, clamp(0.52 - nx * 0.26 + nz * 0.28 + scales(x, y), 0.1, 0.96), x, y, 0.24));
    fillEll(74, 141, 12, 5.8, (x, y, u, v, nx, ny, nz) => pick(SCALE, clamp(0.56 - ny * 0.26 + nz * 0.28, 0.1, 1), x, y, 0.2));
    // Cute ivory claws!
    for (const cx of [79, 85]) {
      fillPoly([[cx, 139], [cx + 5, 143], [cx, 144]], HORN[3]);
    }
    end(OUT_G, hx("#369e4f"), true);

    // Chubby little front clawed arms!
    begin();
    fillCap(92, 102, 106, 110, 6.2, 4.8, (x, y, nx, ny, nz) => pick(SCALE, clamp(0.58 - ny * 0.25 + nz * 0.26, 0.15, 1), x, y, 0.2));
    fillPoly([[108, 108], [113, 109], [109, 112]], HORN[3]);
    fillPoly([[107, 112], [112, 114], [106, 115]], HORN[2]);
    end(OUT_G, hx("#369e4f"), true);

    // Curved ivory horns sweeping proudly behind head!
    for (const [hx0, hy0, dx, dy] of [[66, 48, -14, -22], [80, 44, -2, -23]]) {
      begin();
      fillCap(hx0, hy0, hx0 + dx, hy0 + dy, 6.2, 2.0, (x, y, nx, ny, nz, s) => {
        const ring = ((s * 6) % 1 < 0.2) ? -0.14 : 0;
        return pick(HORN, clamp(0.68 - ny * 0.28 + nz * 0.26 + ring, 0.18, 1), x, y, 0.18);
      });
      end(OUT_H, hx("#8c7c63"));
    }

    // Adorable proud baby dragon head & snout!
    begin();
    fillEll(82, 66, 25, 22, (x, y, u, v, nx, ny, nz) => {
      return pick(SCALE, clamp(0.58 - nx * 0.22 - ny * 0.2 + nz * 0.28 + scales(x, y), 0.1, 1), x, y, 0.25);
    });
    // Rounded protruding dragon muzzle snout pointing right
    fillEll(104, 70, 15.5, 11.5, (x, y, u, v, nx, ny, nz) => {
      return pick(SCALE, clamp(0.62 - u * 0.22 - v * 0.22 + nz * 0.28 + scales(x, y), 0.12, 1), x, y, 0.24);
    });
    // Nostrils & friendly smiling jaw crease
    pset(112, 65, OUT_G); pset(113, 66, OUT_G);
    drawLine(98, 76, 116, 74, OUT_G, 2);
    pset(111, 75, HORN[3]);
    // Cute dorsal crest ridge spikes down neck
    fillPoly([[58, 59], [48, 63], [58, 69]], BELLY[3]);
    fillPoly([[56, 72], [46, 77], [58, 82]], BELLY[2]);
    // Cute cheek blush & expressive huge golden dragon eye!
    fillEll(84, 73, 4.8, 2.8, hx("#f792a6"));
    fillEll(92, 61, 7.6, 8.2, hx("#142b1c"));
    fillEll(92, 61, 5.8, 6.4, (x, y, u, v) => pick(BELLY, clamp(0.75 - v * 0.25, 0.25, 1), x, y, 0.14));
    fillEll(94, 61, 2.8, 4.6, hx("#141a18"));
    pset(90, 57, hx("#ffffff")); pset(91, 57, hx("#ffffff")); pset(90, 58, hx("#ffffff"));
    pset(95, 65, hx("#ffe885"));
    end(OUT_G, hx("#3fa858"), true);
  });

  // Animated swirling cyan-white wind ring puff!
  function drawWindRing(cx, cy, rx, ry, thickness) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let dy = -Math.ceil(ry + thickness); dy <= Math.ceil(ry + thickness); dy++) {
      for (let dx = -Math.ceil(rx + thickness); dx <= Math.ceil(rx + thickness); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (Math.abs(d - 1) <= thickness / Math.min(rx, ry)) {
          const px = cx + dx, py = cy + dy;
          if (px >= 5 && py >= 5 && px < N - 5 && py < N - 5) {
            out[py * N + px] = d > 1.05 ? WIND[0] : (dy < 0 ? WIND[3] : WIND[2]);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    out.fill(0);

    const bob = Math.round(Math.sin(ph * 2) * 2.2);
    const wIdx = Math.floor((f % 12) / 3);
    const tailSway = Math.round(Math.sin(ph) * 2.2);

    stamp(tail, tailSway, bob);
    stamp(wings[wIdx], 0, bob);
    stamp(dragon, 0, bob);

    // Crisp animated wind rings puffed from snout!
    const t1 = (f % 36) / 36;
    if (t1 > 0.08 && t1 < 0.72) {
      const p = (t1 - 0.08) / 0.64;
      drawWindRing(122 + p * 22, 70 - p * 4 + bob, 4 + p * 4.5, 8 + p * 9.0, 2.2);
    }
    const t2 = ((f + 18) % 36) / 36;
    if (t2 > 0.08 && t2 < 0.62) {
      const p = (t2 - 0.08) / 0.54;
      drawWindRing(122 + p * 18, 72 + bob, 3.5 + p * 3.5, 7 + p * 7.0, 1.8);
    }

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mon_baby_dragon_green_hi;
},
function(){
const mon_eye_bat_hi = (() => {
  // 一つ目コウモリ 12fps・48コマ
  const N = 164;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let cur = fb;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hx = (s) => {
    const v = parseInt(s.slice(1), 16);
    return pack((v >> 16) & 255, (v >> 8) & 255, v & 255);
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (arr) => arr.map(hx);
  const pick = (r, t, x, y, d = 0.24) => {
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d;
    return r[clamp(Math.round(t * (r.length - 1) + b), 0, r.length - 1)];
  };

  const FUR = ramp(["#1e1333", "#362059", "#543285", "#764bb3", "#9d70db", "#c4a3f5"]);
  const MEMB = ramp(["#2c1642", "#4b246b", "#713896", "#9a54bd", "#c27ce0"]);
  const IRIS = ramp(["#85450b", "#c97a12", "#f5b623", "#ffe15c", "#fff5a8"]);
  const SCLERA = ramp(["#b8b0c9", "#dcd6e8", "#f2f0fa", "#ffffff"]);
  const OUT_P = hx("#170d26");
  const OUT_L = hx("#4c2d73");

  const furTx = (x, y) => Math.sin(x * 0.55 + y * 0.35) * 0.14 + (hash(x, y >> 1) - 0.5) * 0.14;
  const pset = (x, y, c) => {
    const X = x | 0, Y = y | 0;
    if (X >= 4 && Y >= 4 && X < N - 4 && Y < N - 4 && c) cur[Y * N + X] = c;
  };
  const begin = () => { lay.fill(0); cur = lay; };
  const end = (edge, edgeLit, drop = false) => {
    cur = fb;
    for (let y = 4; y < N - 4; y++) {
      const row = y * N;
      for (let x = 4; x < N - 4; x++) {
        const i = row + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          fb[i] = (lay[i + 1] || lay[i + N]) && edgeLit ? edgeLit : edge;
        } else if (drop && (lay[i - N * 2] || lay[i - N - 1])) {
          const b = fb[i];
          if (b) fb[i] = pack((b & 255) * 0.7 | 0, ((b >> 8) & 255) * 0.68 | 0, ((b >> 16) & 255) * 0.78 | 0);
        }
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) { fb[i] = lay[i]; lay[i] = 0; }
  };
  const fillPoly = (pts, fn) => {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(4, Math.ceil(xs[k])); x <= Math.min(N - 5, Math.floor(xs[k + 1])); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const fillEll = (cx, cy, rx, ry, fn, ang = 0) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), d) : fn;
          if (c) pset(x, y, c);
        }
      }
    }
  };
  const drawLine = (x0, y0, x1, y1, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) pset(px + dx - h, py + dy - h, c);
    }
  };
  const capture = (fn) => {
    fb.fill(0); lay.fill(0); cur = fb; fn();
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) if (fb[i]) { idx.push(i); col.push(fb[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  };
  const stamp = (buf, dx = 0, dy = 0) => {
    const ix = Math.round(dx), iy = Math.round(dy), id = buf.idx, co = buf.col;
    for (let k = 0; k < id.length; k++) {
      const p = id[k], x = (p % N) + ix, y = ((p / N) | 0) + iy;
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) out[y * N + x] = co[k];
    }
  };

  // Wide scalloped purple flapping bat wings (4 snappy flap frames!)
  const makeWings = (dyTip) => capture(() => {
    for (const side of [-1, 1]) {
      begin();
      const bx = 82 + side * 24;
      const tipX = 82 + side * 68;
      const tipY = 58 + dyTip;
      const midX = 82 + side * 48;
      const midY = 50 + Math.round(dyTip * 0.6);
      const low1X = 82 + side * 60, low1Y = 98 + Math.round(dyTip * 0.7);
      const low2X = 82 + side * 44, low2Y = 104 + Math.round(dyTip * 0.4);
      const low3X = 82 + side * 26, low3Y = 98;
      // Bat membrane scalloped web
      fillPoly([
        [bx, 74], [midX, midY], [tipX, tipY],
        [low1X, low1Y], [82 + side * 52, 86 + Math.round(dyTip * 0.5)],
        [low2X, low2Y], [82 + side * 35, 88 + Math.round(dyTip * 0.25)], [low3X, low3Y]
      ], (x, y) => {
        const d = Math.abs(x - bx) / 48;
        return pick(MEMB, clamp(0.66 - d * 0.28 - (y - 50) * 0.008, 0.12, 0.98), x, y, 0.26);
      });
      // Ribbed bone struts across membrane
      drawLine(bx, 74, midX, midY, FUR[3], 5);
      drawLine(midX, midY, tipX, tipY, FUR[3], 4);
      drawLine(midX, midY, tipX, tipY, FUR[4], 1);
      drawLine(midX, midY, low1X, low1Y, FUR[2], 3);
      drawLine(midX, midY, low2X, low2Y, FUR[2], 3);
      // Tiny claw spur on wing elbow
      pset(midX, midY - 3, hx("#f2ebd9")); pset(midX, midY - 2, hx("#d6cab0"));
      end(OUT_P, OUT_L, true);
    }
  });
  const wings = [makeWings(-18), makeWings(-4), makeWings(18), makeWings(-4)];

  // Fluffy violet orb body, cute ears, tufted fur & sharp little bottom fangs!
  const body = capture(() => {
    // Pointed bat ears atop head!
    for (const side of [-1, 1]) {
      begin();
      fillPoly([
        [82 + side * 14, 52], [82 + side * 26, 26], [82 + side * 30, 58]
      ], (x, y) => pick(FUR, clamp(0.56 - side * 0.12 - (y - 26) * 0.01 + furTx(x, y), 0.12, 0.98), x, y, 0.25));
      fillPoly([
        [82 + side * 18, 49], [82 + side * 24, 34], [82 + side * 26, 54]
      ], hx("#c96b9d"));
      end(OUT_P, OUT_L);
    }

    // Round fuzzy dark-purple orb body with spiky fur crest & tiny bat feet!
    begin();
    fillEll(82, 82, 31, 31, (x, y, u, v, nx, ny, nz) => {
      return pick(FUR, clamp(0.54 - nx * 0.24 - ny * 0.22 + nz * 0.26 + furTx(x, y), 0.1, 0.98), x, y, 0.26);
    });
    // Crown spiky fur tuft & side cheek fluff
    fillPoly([[70, 53], [78, 42], [82, 49], [88, 43], [94, 54]], (x, y) => pick(FUR, clamp(0.62 + furTx(x, y), 0.15, 1), x, y, 0.24));
    // Cute little dangling dark feet
    for (const fx of [72, 92]) {
      fillPoly([[fx - 4, 111], [fx + 4, 111], [fx + 2, 120], [fx - 3, 120]], FUR[1]);
      pset(fx - 2, 121, hx("#e0d6c8")); pset(fx + 1, 121, hx("#e0d6c8"));
    }
    // Cute mischievous smiling mouth with tiny sharp white fangs!
    drawLine(72, 108, 92, 108, hx("#170a1c"), 2);
    fillPoly([[74, 108], [78, 108], [76, 115]], hx("#fffdf7"));
    fillPoly([[86, 108], [90, 108], [88, 115]], hx("#fffdf7"));
    end(OUT_P, OUT_L, true);

    // Outer recessed eyelid rim
    begin();
    fillEll(82, 78, 23.5, 23.5, (x, y, u, v, nx, ny, nz) => {
      return pick(FUR, clamp(0.32 + ny * 0.18, 0.08, 0.72), x, y, 0.2);
    });
    end(OUT_P, null);
  });

  // Dynamic giant spherical glowing eyeball (animated rolling golden iris & pupil!)
  function drawEyeball(pxOff, pyOff, bobY) {
    const cx = 82, cy = 78 + bobY, R = 21.5;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / R, v = (y - cy) / R;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nz = Math.sqrt(1 - d);
        // Subtle tiny crimson capillary veins near outer sclera edges!
        const vein = d > 0.62 && Math.abs(Math.sin(Math.atan2(v, u) * 7 + d * 4)) > 0.94;
        if (vein) { out[y * N + x] = hx("#cf4e6c"); continue; }

        // Iris centered at animated gaze offset
        const iu = (x - (cx + pxOff)) / 12.2;
        const iv = (y - (cy + pyOff)) / 13.5;
        const id = iu * iu + iv * iv;
        if (id <= 1.0) {
          if (id > 0.85) { out[y * N + x] = hx("#4d2208"); continue; }
          // Crisp dark oval pupil looking around mischievously!
          const pu = (x - (cx + pxOff * 1.15)) / 4.8;
          const pv = (y - (cy + pyOff * 1.15)) / 6.8;
          if (pu * pu + pv * pv <= 1.0) {
            out[y * N + x] = hx("#120b17");
          } else {
            const radial = Math.sin(Math.atan2(iv, iu) * 14) * 0.08;
            out[y * N + x] = pick(IRIS, clamp(0.68 - iv * 0.25 + (1 - id) * 0.2 + radial, 0.15, 1), x, y, 0.18);
          }
        } else {
          out[y * N + x] = pick(SCLERA, clamp(0.76 - u * 0.18 - v * 0.2 + nz * 0.2, 0.2, 1), x, y, 0.2);
        }
      }
    }
    // Crisp glossy eye specular catchlights floating over eyeball!
    const gx = Math.round(cx - 7 + pxOff * 0.25), gy = Math.round(cy - 8 + pyOff * 0.25);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (dx * dx + dy * dy <= 14) out[(gy + dy) * N + gx + dx] = hx("#ffffff");
    }
    out[(cy + 6) * N + cx + 8] = hx("#fff6bd");
    out[(cy + 6) * N + cx + 9] = hx("#fff6bd");
    out[(cy + 7) * N + cx + 8] = hx("#fff6bd");
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    out.fill(0);

    // Buoyant bat hovering & quick wing flaps!
    const hover = Math.round(Math.sin(ph * 4) * 4.2);
    const wIdx = Math.floor((f % 8) / 2);
    // Playful darting eye gaze around room!
    const lookX = Math.sin(ph) * 5.2;
    const lookY = Math.sin(ph * 2) * 3.0;

    stamp(wings[wIdx], 0, hover);
    stamp(body, 0, hover);
    drawEyeball(lookX, lookY, hover);

    img.data.set(new Uint8ClampedArray(out.buffer));
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mon_eye_bat_hi;
}
]);
