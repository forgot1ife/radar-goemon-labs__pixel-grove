window.pixelBatch("9111-16bit",[
function(){
const food_old_fashioned_donut_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const sparks = [];
  let cur = base;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    W: pack("#fffefd"),
    // Golden crispy cake donut dough
    D0: pack("#5e280d"),
    D1: pack("#944516"),
    D2: pack("#c96e22"),
    D3: pack("#ee9e3c"),
    D4: pack("#ffca68"),
    D5: pack("#ffeba4"),
    // Dark glossy chocolate dip glaze
    CH0: pack("#1c0d14"),
    CH1: pack("#361a18"),
    CH2: pack("#582b22"),
    CH3: pack("#824432"),
    CH4: pack("#b67056"),
    CH5: pack("#ffe6d0"),
    GL: pack("#fff4be")
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    cur[y * S + x] = c;
  }

  function hash(x, y) {
    return ((x * 43 + y * 71 + (x ^ y) * 29) & 255) / 255;
  }

  function withPart(fn, edge = C.K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && edge) {
          if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) prev[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }

  function glint(x, y, f, at) {
    const t = (f - at + 48) % 48;
    const rads = [0, 1, 2, 3, 2, 1, 0];
    if (t >= rads.length) return;
    const r = rads[t];
    sparks.push([x, y, C.W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.GL : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    base.fill(0);
    sparks.length = 0;

    const ph = (f * Math.PI * 2) / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.2);
    const sway = Math.round(Math.sin(ph) * 0.8);
    const cx = 34 + sway;
    const cy = 34 + bob;
    const shPos = Math.sin(ph) * 0.35;

    // Thick craggy old-fashioned cake donut ring with bottom side thickness
    withPart(() => {
      // Lower 3D ring side wall (tightened cleanly for balanced ring contour)
      for (let y = cy - 16; y <= cy + 22; y++) {
        for (let x = cx - 26; x <= cx + 26; x++) {
          const u = (x - cx) / 24.4;
          const v = (y - (cy + 3.8)) / 18.0;
          const ang = Math.atan2(v, u);
          const crag = 1 + 0.04 * Math.cos(ang * 7) + 0.025 * Math.sin(ang * 13);
          const r = Math.hypot(u, v);
          if (r > crag || r < 0.34) continue;
          const chocoHalf = u + v * 0.14 + Math.sin(v * 5.2) * 0.08 > -0.02;
          if (chocoHalf && y < cy + 15) {
            px(x, y, v > 0.55 ? C.CH0 : C.CH1);
          } else {
            px(x, y, v > 0.62 || hash(x, y) < 0.25 ? C.D0 : C.D1);
          }
        }
      }

      // Inner hole rear curved wall (gives strong donut depth)
      for (let y = cy - 10; y <= cy + 10; y++) {
        for (let x = cx - 10; x <= cx + 10; x++) {
          const u = (x - cx) / 9.2;
          const v = (y - (cy + 3.2)) / 6.2;
          const r = Math.hypot(u, v);
          if (r <= 1.0 && (x - cx) ** 2 / 8.8 ** 2 + (y - (cy - 1)) ** 2 / 6.6 ** 2 > 1.0) {
            px(x, y, C.D0);
          }
        }
      }

      // Top craggy cake ring + diagonal half chocolate glaze!
      for (let y = cy - 22; y <= cy + 21; y++) {
        for (let x = cx - 26; x <= cx + 26; x++) {
          const u = (x - cx) / 24.8;
          const v = (y - cy) / 18.6;
          const ang = Math.atan2(v, u);
          const crag = 1 + 0.048 * Math.cos(ang * 7) + 0.032 * Math.sin(ang * 13);
          const r = Math.hypot(u, v);
          if (r > crag || r < 0.34) continue;

          // Starburst fried crack ridge ring around mid-radius
          const crackWave = Math.abs(Math.sin(ang * 6.5)) < 0.20;
          const ringProfile = 1 - Math.abs((r - 0.67) / 0.35);
          const h = hash(x, y);

          // Scalloped chocolate dip covering right half!
          const dipEdge = -0.02 + Math.sin(v * 6.5) * 0.09 + Math.cos(v * 3.0) * 0.04;
          const isChoco = u + v * 0.14 > dipEdge;

          if (isChoco) {
            const z = Math.sqrt(Math.max(0, 1 - ((r - 0.67) / 0.36) ** 2));
            const l = -0.35 * u - 0.55 * v + 0.62 * z;
            const glossRibbon = Math.abs(r - 0.66) < 0.10 && ang > -1.35 + shPos && ang < -0.25 + shPos;
            const lip = u + v * 0.14 - dipEdge < 0.06;
            if (lip) px(x, y, C.CH0);
            else if (glossRibbon) px(x, y, Math.abs(ang + 0.8 - shPos) < 0.18 ? C.W : C.CH5);
            else if (l > 0.72) px(x, y, C.CH4);
            else if (l > 0.48) px(x, y, C.CH3);
            else if (l > 0.24) px(x, y, C.CH2);
            else if (l > 0.08) px(x, y, C.CH1);
            else px(x, y, C.CH0);
          } else {
            // Iconic crunchy golden cake cracks
            const deepCrack = crackWave && r > 0.46 && r < 0.86;
            const l = -0.32 * u - 0.46 * v + 0.56 * Math.max(0, ringProfile) + (h - 0.5) * 0.20;
            if (deepCrack) {
              px(x, y, r > 0.76 || r < 0.54 ? C.D0 : C.D1);
            } else if (l > 0.76) px(x, y, C.D5);
            else if (l > 0.54) px(x, y, C.D4);
            else if (l > 0.34) px(x, y, C.D3);
            else if (l > 0.16) px(x, y, C.D2);
            else px(x, y, C.D1);
          }
        }
      }
      // Subtle lower crisp highlight lip along left golden half
      for (let x = cx - 22; x < cx - 2; x++) {
        px(x, cy + 12 + Math.round(Math.sqrt(Math.max(0, 1 - ((x - cx) / 23) ** 2)) * 4), C.D2);
      }
    }, C.K);

    // Extra glossy sheen dot on right chocolate glaze belly
    px(cx + 17, cy + 2, C.CH5);
    px(cx + 16, cy + 3, C.CH4);

    // Twinkling sparkles across chocolate glaze
    glint(cx + 13, cy - 8, f, 4);
    glint(cx + 18, cy + 4, f, 28);

    for (const [x, y, c] of sparks) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
    }

    const out = new Uint32Array(img.data.buffer);
    out.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return food_old_fashioned_donut_16bit;
},
function(){
const food_apple_danish_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const sparks = [];
  let cur = base;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    W: pack("#fffefd"),
    // Flaky laminated golden puff pastry
    P0: pack("#632b0d"),
    P1: pack("#9c4d18"),
    P2: pack("#d47e28"),
    P3: pack("#f4b44a"),
    P4: pack("#ffde84"),
    P5: pack("#fff2c2"),
    // Velvety custard cream
    CU0: pack("#bf8424"),
    CU1: pack("#e8b842"),
    CU2: pack("#ffe076"),
    CU3: pack("#fff5b8"),
    // Glazed stewed apple slices
    A0: pack("#7a2a0e"),
    A1: pack("#b84c18"),
    A2: pack("#e6862c"),
    A3: pack("#ffbc58"),
    A4: pack("#ffe89c"),
    // Ruby apple skin rim edge
    AR0: pack("#8f1e24"),
    AR1: pack("#d43a34"),
    AR2: pack("#f76c56"),
    GL: pack("#fff4ba")
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    cur[y * S + x] = c;
  }

  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const q of pts) { minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi - 0.01 <= y) !== (yj - 0.01 <= y)) {
          xs.push(xi + (y - yi + 0.01) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function withPart(fn, edge = C.K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && edge) {
          if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) prev[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }

  function appleSlice(cx, cy, ang, rx, ry, shBand) {
    withPart(() => {
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      for (let v = -ry - 1; v <= ry + 1; v += 0.45) {
        for (let u = -rx - 1; u <= rx + 1; u += 0.45) {
          const nu = u / rx;
          const nv = v / ry;
          if (nv > 0.25) continue;
          const d = nu * nu + nv * nv;
          if (d > 1) continue;
          const gx = cx + u * ca - v * sa;
          const gy = cy + u * sa + v * ca;
          // Distinct ruby apple skin arc along outer top edge
          if (d > 0.72 && nv < 0.05) {
            px(gx, gy, nu < -0.1 ? C.AR2 : nu < 0.45 ? C.AR1 : C.AR0);
          } else {
            const glaze = Math.abs(u - shBand) < 1.3 && nv < -0.15;
            if (glaze) px(gx, gy, C.W);
            else if (nv < -0.45) px(gx, gy, C.A4);
            else if (nu < 0.15) px(gx, gy, C.A3);
            else if (nu < 0.55) px(gx, gy, C.A2);
            else px(gx, gy, C.A1);
          }
        }
      }
    }, C.A0);
  }

  function glint(x, y, f, at) {
    const t = (f - at + 48) % 48;
    const rads = [0, 1, 2, 3, 2, 1, 0];
    if (t >= rads.length) return;
    const r = rads[t];
    sparks.push([x, y, C.W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.GL : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    base.fill(0);
    sparks.length = 0;

    const ph = (f * Math.PI * 2) / 48;
    const bob = Math.round(Math.sin(ph * 2) * 0.9);
    const sh = ((f % 36) / 36) * 26 - 13;

    // 3D diamond-angled laminated square puff pastry corners
    const T = [34, 15 + bob];
    const R = [60, 31 + bob];
    const B = [34, 48 + bob];
    const L = [8, 31 + bob];
    const H = 10;

    // Lower stacked flaky pastry sides
    withPart(() => {
      // Front-left flaky wall
      poly([L, B, [B[0], B[1] + H], [L[0], L[1] + H]], (x, y) => {
        const dy = y - (31 + bob + ((x - 8) / 26) * 17);
        const stripe = Math.floor(dy) % 3;
        if (stripe === 0) return C.P3;
        if (stripe === 1) return C.P2;
        return C.P0;
      });
      // Front-right flaky wall (shaded warmer darker)
      poly([B, R, [R[0], R[1] + H], [B[0], B[1] + H]], (x, y) => {
        const dy = y - (48 + bob - ((x - 34) / 26) * 17);
        const stripe = Math.floor(dy) % 3;
        if (stripe === 0) return C.P2;
        if (stripe === 1) return C.P1;
        return C.P0;
      });
    }, C.K);

    // Top diamond puff pastry folded border
    withPart(() => {
      poly([T, R, B, L], (x, y) => {
        const u = (x - 34) / 26;
        const v = (y - (31 + bob)) / 16.5;
        const rim = Math.max(Math.abs(u) + Math.abs(v));
        const l = -0.35 * u - 0.52 * v + 0.65;
        if (rim > 0.72) {
          if (l > 0.90) return C.P5;
          if (l > 0.66) return C.P4;
          if (l > 0.42) return C.P3;
          return C.P2;
        }
        return C.P1;
      });
      // Puffed triangular corner folds giving unmistakable danish shape
      poly([[22, 23 + bob], [34, 15 + bob], [46, 23 + bob], [34, 21 + bob]], (x, y) => (y < 19 + bob ? C.P5 : C.P4));
      poly([[8, 31 + bob], [20, 24 + bob], [19, 38 + bob]], (x, y) => (x < 14 ? C.P4 : C.P3));
      poly([[60, 31 + bob], [48, 24 + bob], [49, 38 + bob]], (x, y) => (x > 54 ? C.P2 : C.P3));
      poly([[20, 38 + bob], [34, 48 + bob], [48, 38 + bob], [34, 42 + bob]], (x, y) => (y > 44 + bob ? C.P2 : C.P3));
      // Subtle crisp corner fold creases
      px(21, 24 + bob, C.P1); px(47, 24 + bob, C.P1);
      px(21, 38 + bob, C.P1); px(47, 38 + bob, C.P1);
    }, C.K);

    // Center recessed velvety custard pool
    withPart(() => {
      poly([[34, 21 + bob], [49, 31 + bob], [34, 42 + bob], [19, 31 + bob]], (x, y) => {
        const u = (x - 34) / 15;
        const v = (y - (31 + bob)) / 10;
        if (v < -0.4 && Math.abs(u) < 0.7) return C.CU0;
        return u < 0 && v < 0.3 ? C.CU3 : v < 0.35 ? C.CU2 : C.CU1;
      });
    }, C.P0);

    // Fan of 5 overlapping glazed stewed apple slices!
    appleSlice(26, 30 + bob, -0.55, 8.2, 6.2, sh + 6);
    appleSlice(42, 30 + bob, 0.55, 8.2, 6.2, sh - 6);
    appleSlice(29, 34 + bob, -0.28, 8.6, 6.4, sh + 3);
    appleSlice(39, 34 + bob, 0.28, 8.6, 6.4, sh - 3);
    appleSlice(34, 37 + bob, 0.0, 9.0, 6.5, sh);

    // Delicate powdered sugar dust on puffed pastry corners
    const dust = [
      [33, 17], [36, 18], [13, 30], [15, 33], [53, 30], [51, 33], [32, 44], [36, 45], [34, 43]
    ];
    for (const [dx, dy] of dust) px(dx, dy + bob, C.W);

    // Sparkling glaze glints on apple slices
    glint(27, 29 + bob, f, 4);
    glint(35, 33 + bob, f, 20);
    glint(41, 31 + bob, f, 36);

    for (const [x, y, c] of sparks) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
    }

    const out = new Uint32Array(img.data.buffer);
    out.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return food_apple_danish_16bit;
},
function(){
const food_teriyaki_burger_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const sparks = [];
  let cur = base;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const C = {
    K: pack("#251728"),
    W: pack("#fffefd"),
    // Golden sesame bun
    B0: pack("#692e10"),
    B1: pack("#9e4e1a"),
    B2: pack("#d47e2c"),
    B3: pack("#f4b44e"),
    B4: pack("#ffdc86"),
    B5: pack("#fff0c0"),
    SS0: pack("#d9be8c"),
    SS1: pack("#fff5dc"),
    // Glossy glazed teriyaki patty
    T0: pack("#230c0e"),
    T1: pack("#421912"),
    T2: pack("#6c2a1a"),
    T3: pack("#9c4422"),
    T4: pack("#d67432"),
    TS: pack("#ffcf78"),
    // Crisp ruffled green lettuce
    L0: pack("#1a461e"),
    L1: pack("#2e7328"),
    L2: pack("#54ab36"),
    L3: pack("#8ee052"),
    L4: pack("#cef890"),
    // Creamy white mayonnaise
    M0: pack("#bfb29e"),
    M1: pack("#e5dccb"),
    M2: pack("#faf6ed"),
    M3: pack("#ffffff"),
    GL: pack("#fff0b0")
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    cur[y * S + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function withPart(fn, edge = C.K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && edge) {
          if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) prev[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }

  function glint(x, y, f, at) {
    const t = (f - at + 48) % 48;
    const rads = [0, 1, 2, 1, 0];
    if (t >= rads.length) return;
    const r = rads[t];
    sparks.push([x, y, C.W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.GL : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  const seeds = [
    [-12, -8], [-5, -11], [3, -11], [11, -7],
    [-15, -3], [-8, -5], [-1, -7], [6, -6], [14, -2],
    [-4, -2], [4, -1], [10, -3]
  ];

  function render(f) {
    base.fill(0);
    sparks.length = 0;

    // Gentle juicy bounce animation (accordion springiness of fluffy bun!)
    const ph = (f * Math.PI * 2) / 24;
    const bTop = Math.round(Math.max(0, Math.sin(ph)) * 1.9);
    const bMid = Math.round(Math.max(0, Math.sin(ph - 0.5)) * 1.1);
    const bLet = Math.round(Math.max(0, Math.sin(ph - 0.9)) * 0.6);

    // Bottom heel bun
    withPart(() => {
      for (let y = 47; y <= 58; y++) {
        const t = (y - 47) / 11;
        const hw = Math.round(23.5 - Math.pow(t, 2.2) * 3.5);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const u = (x - 34) / hw;
          let col = C.B2;
          if (y >= 55) col = C.B0;
          else if (u < -0.4) col = C.B3;
          else if (u > 0.45) col = C.B1;
          else if (y <= 49) col = C.B1;
          px(x, y, col);
        }
      }
      ell(34, 57, 20, 2.4, C.B0);
    }, C.K);

    // Glossy thick teriyaki glazed beef patty
    const sh = ((f % 36) / 36) * 44 - 22;
    withPart(() => {
      const py = 43 - bLet;
      ell(34, py, 24.8, 7.6, (x, y, u, v, d) => {
        const rib = Math.sin(u * 14 + v * 5) * 0.08;
        const gloss = Math.abs(u * 20 - sh) < 2.2 && v < 0.35;
        if (gloss) return C.TS;
        const l = -0.3 * u - 0.5 * v + 0.52 + rib;
        if (v > 0.45) return C.T0;
        if (l > 0.78) return C.T4;
        if (l > 0.52) return C.T3;
        if (l > 0.28) return C.T2;
        return C.T1;
      });
      // Shiny teriyaki tare glaze drips sliding down patty front!
      for (const [dx, len] of [[-14, 4], [-5, 5], [7, 6], [15, 4]]) {
        ell(34 + dx, py + 3 + len * 0.35, 2.4, len * 0.65, (x, y, u, v) => {
          if (v > 0.55) return C.T0;
          return u < 0 ? C.T4 : C.T2;
        });
        px(33 + dx, py + 3, C.TS);
      }
    }, C.K);

    // Crisp wavy ruffled green lettuce peeking richly out
    withPart(() => {
      const ly = 35 - bMid;
      for (let y = ly - 5; y <= ly + 9; y++) {
        for (let x = 7; x <= 61; x++) {
          const u = (x - 34) / 26.5;
          if (Math.abs(u) > 1.0) continue;
          const wave = Math.sin(u * 10.5) * 2.6 + Math.cos(u * 5.2) * 1.4;
          const topY = ly - 3 + Math.abs(u) * 1.5;
          const botY = ly + 5.2 + wave;
          if (y < topY || y > botY) continue;
          const edgeDist = botY - y;
          let col = C.L2;
          if (edgeDist < 1.3) col = u < 0.2 ? C.L4 : C.L3;
          else if (edgeDist < 3.0) col = Math.sin(u * 10.5) > 0 ? C.L3 : C.L1;
          else if (y > ly + 2) col = C.L0;
          else col = u < -0.15 ? C.L3 : C.L2;
          px(x, y, col);
        }
      }
    }, C.K);

    // Generous creamy white Japanese mayonnaise swirls
    withPart(() => {
      const my = 32 - bMid;
      ell(34, my, 20.5, 4.4, (x, y, u, v) => (v > 0.35 ? C.M0 : u < -0.1 ? C.M3 : C.M2));
      for (const [dx, rx, ry] of [[-13, 3.8, 3.2], [-3, 4.2, 3.8], [8, 4.0, 3.5], [16, 3.0, 2.6]]) {
        ell(34 + dx, my + 2.5, rx, ry, (x, y, u, v) => {
          if (v > 0.6) return C.M0;
          return u < 0 && v < 0.2 ? C.M3 : C.M2;
        });
      }
    }, C.K);

    // Plump golden sesame-seed crown bun
    withPart(() => {
      const by = 27 - bTop;
      ell(34, by, 23.5, 13.5, (x, y, u, v, d) => {
        if (v > 0.38) return 0;
        const z = Math.sqrt(Math.max(0, 1 - d));
        const l = -0.36 * u - 0.58 * v + 0.68 * z;
        const val = l + (dither(x, y) - 0.5) * 0.10;
        if (val > 0.88) return C.B5;
        if (val > 0.68) return C.B4;
        if (val > 0.45) return C.B3;
        if (val > 0.24) return C.B2;
        if (val > 0.12) return C.B1;
        return C.B0;
      });
      // Soft flat crown rim lip
      for (let x = 11; x <= 57; x++) {
        px(x, by + 5, C.B0);
        px(x, by + 4, C.B1);
      }
      // Teardrop ivory sesame seeds
      for (const [sx, sy] of seeds) {
        const x = 34 + sx;
        const y = by + sy + 3;
        px(x, y, C.SS1);
        px(x + 1, y, C.SS0);
        px(x, y + 1, C.SS0);
      }
      // Baker sheen arc
      ell(22, by - 5, 4.5, 1.8, C.B5);
    }, C.K);

    // Sparkling teriyaki tare glints
    glint(29, 44 - bLet, f, 4);
    glint(42, 43 - bLet, f, 24);
    glint(22, 22 - bTop, f, 36);

    for (const [x, y, c] of sparks) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
    }

    const out = new Uint32Array(img.data.buffer);
    out.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return food_teriyaki_burger_16bit;
},
function(){
const food_oyakodon_egg_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const mist = new Uint32Array(S * S);
  const sparks = [];
  let cur = base;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const C = {
    K: pack("#1b1320"),
    W: pack("#fffefd"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f8aa8"),
    // Hammered iron oyakodon skillet + upright handle
    I0: pack("#1a1624"),
    I1: pack("#2e293b"),
    I2: pack("#4a4259"),
    I3: pack("#706782"),
    I4: pack("#9c93ad"),
    // Soft golden runny half-set egg
    E0: pack("#a65a0e"),
    E1: pack("#d98b18"),
    E2: pack("#f7be2c"),
    E3: pack("#ffe05c"),
    E4: pack("#fff5a8"),
    EW: pack("#fffcf0"),
    // Tender braised chicken chunks
    CH0: pack("#69341c"),
    CH1: pack("#9e5832"),
    CH2: pack("#cf8854"),
    CH3: pack("#f0bc88"),
    // Translucent simmered onion slices
    ON0: pack("#c99e62"),
    ON1: pack("#ebd29e"),
    // Fresh bright green mitsuba leaves
    M0: pack("#18421e"),
    M1: pack("#2f7a30"),
    M2: pack("#66bf44"),
    M3: pack("#b6ee78")
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    cur[y * S + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function withPart(fn, edge = C.K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && edge) {
          if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) prev[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }

  function chicken(cx, cy, rx, ry) {
    withPart(() => {
      ell(cx, cy, rx, ry, (x, y, u, v, d) => {
        const chunkEdge = d > 0.80 && Math.sin(Math.atan2(v, u) * 5 + cx) > 0.3;
        if (chunkEdge) return 0;
        const l = -0.35 * u - 0.55 * v + 0.62 * Math.sqrt(Math.max(0, 1 - d));
        const sear = u > 0.15 && v < 0.25 && ((x + y * 2) & 3) === 0;
        if (sear) return C.CH0;
        if (l > 0.72) return C.CH3;
        if (l > 0.45) return C.CH2;
        if (l > 0.22) return C.CH1;
        return C.CH0;
      });
    }, C.K);
  }

  function mitsuba(cx, cy, tilt) {
    withPart(() => {
      // Vivid bright-green three-lobed trefoil sprigs radiating cleanly
      for (let k = -1; k <= 1; k++) {
        const a = tilt + k * 1.02 - Math.PI / 2;
        const lx = cx + Math.cos(a) * 4.8;
        const ly = cy + Math.sin(a) * 4.0;
        const ca = Math.cos(a + Math.PI / 2);
        const sa = Math.sin(a + Math.PI / 2);
        for (let v = -4.0; v <= 4.0; v += 0.45) {
          const t = (v + 4.0) / 8.0;
          const w = Math.sin(t * Math.PI) * 2.9;
          for (let u = -w; u <= w; u += 0.45) {
            const gx = lx + u * ca - v * sa;
            const gy = ly + u * sa + v * ca;
            px(gx, gy, v < -1.0 ? C.M3 : u < 0 ? C.M2 : C.M1);
          }
        }
      }
      px(cx, cy, C.M2);
      px(cx, cy + 1, C.M1);
    }, C.M0);
  }

  function steamWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 6 + 48) % 15 >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.44 - f * Math.PI / 12 + seed * 2.1) * 1.9);
      const sy = Math.round(y - k);
      if (sx > 3 && sy > 3 && sx < S - 4 && sy < S - 4) {
        mist[sy * S + sx] = C.ST;
        if (k < h - 4) mist[sy * S + sx + 1] = C.ST;
      }
    }
  }

  function glint(x, y, f, at) {
    const t = (f - at + 48) % 48;
    const rads = [0, 1, 2, 1, 0];
    if (t >= rads.length) return;
    const r = rads[t];
    sparks.push([x, y, C.W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.E4 : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    const wave = (f * Math.PI * 2) / 24;

    // Upright classic bent iron handle on right-rear
    withPart(() => {
      for (let t = 0; t <= 28; t++) {
        const y = 37 - t;
        const x = 52 + t * 0.25 + (t > 22 ? Math.pow(t - 22, 1.35) * 0.35 : 0);
        const w = t < 6 ? 3.2 : 2.2;
        for (let r = -w; r <= w; r += 0.5) {
          px(x + r, y, r < -0.5 ? C.I3 : r < 1.0 ? C.I2 : C.I1);
        }
      }
      // Small brass/iron rivet base
      px(52, 36, C.I4); px(53, 37, C.I0);
    }, C.K);

    // Shallow rounded iron oyakodon skillet body
    withPart(() => {
      for (let y = 36; y <= 60; y++) {
        const t = (y - 36) / 24;
        const hw = Math.round(26.5 - Math.pow(t, 1.75) * 11.5);
        for (let x = 33 - hw; x <= 33 + hw; x++) {
          const u = (x - 33) / hw;
          let col = C.I1;
          if (y >= 57) col = C.I0;
          else if (u < -0.55 && u > -0.78 && y < 53) col = C.I3;
          else if (u < -0.28 && y < 54) col = dither(x, y) > 0.4 ? C.I2 : C.I1;
          else if (u > 0.4) col = C.I0;
          px(x, y, col);
        }
      }
    }, C.K);

    // Flared skillet lip rim
    withPart(() => {
      ell(33, 36, 26.8, 13.5, (x, y, u, v, d) => {
        if (d > 0.80) {
          const l = -0.35 * u - 0.55 * v + 0.5;
          if (l > 0.72) return C.I4;
          if (l > 0.42) return C.I3;
          if (l > 0.22) return C.I2;
          return C.I1;
        }
        return C.I0;
      });
    }, C.K);

    // Jiggly lush golden half-set runny egg bed!
    ell(33, 36.5, 23.4, 10.8, (x, y, u, v, d) => {
      const wobble = Math.sin(u * 5.2 + v * 3.8 - wave) * 0.14;
      const whiteSwirl = Math.sin(u * 4.5 - v * 6.0 + 0.8) > 0.72 && d < 0.78;
      if (whiteSwirl) return C.EW;
      if (v < -0.64 && d > 0.65) return C.E0;
      const l = -0.25 * u - 0.35 * v + 0.55 + wobble + (dither(x, y) - 0.5) * 0.10;
      if (l > 0.80) return C.E4;
      if (l > 0.56) return C.E3;
      if (l > 0.32) return C.E2;
      if (l > 0.14) return C.E1;
      return C.E0;
    });

    // Translucent simmered sweet onion arcs
    const b1 = Math.round(Math.sin(wave) * 0.55);
    const b2 = Math.round(Math.sin(wave + 2.1) * 0.55);
    ell(21, 34 + b1, 4.8, 1.8, C.ON1);
    ell(45, 39 + b2, 4.5, 1.7, C.ON0);

    // Tender juicy chicken chunks peeking through runny golden egg
    chicken(24, 38 + b1, 5.2, 3.6);
    chicken(40, 32 + b2, 5.0, 3.4);
    chicken(33, 41 + b1, 4.8, 3.3);
    chicken(28, 31 + b2, 4.1, 2.9);

    // Fresh green mitsuba trefoil garnish swaying gently
    const sway = Math.sin(wave) * 0.15;
    mitsuba(34 + Math.round(sway * 2), 34 + b1, sway);

    // Simmering egg bubbles & sheen
    const bt = f % 24;
    if (bt < 8) {
      px(19, 41, C.W);
      if (bt > 2 && bt < 6) { px(18, 41, C.E4); px(20, 41, C.E4); }
    }
    if ((f + 10) % 24 < 7) px(46, 34, C.W);

    // Steam wisps curling gently from hot nabe
    steamWisp(20, 26, 17, f, 0);
    steamWisp(33, 23, 15, f, 1);
    steamWisp(46, 26, 16, f, 2);

    glint(22, 34 + b1, f, 6);
    glint(41, 37 + b2, f, 26);

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mist[i] && !base[i]) {
          for (const o of [-1, 1, -S, S]) {
            if (!base[i + o] && !mist[i + o]) base[i + o] = C.SO;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mist[i]) base[i] = mist[i];
    for (const [x, y, c] of sparks) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
    }

    const out = new Uint32Array(img.data.buffer);
    out.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return food_oyakodon_egg_16bit;
},
function(){
const food_wakame_soup_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const mist = new Uint32Array(S * S);
  const sparks = [];
  let cur = base;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const C = {
    K: pack("#18101c"),
    W: pack("#fffefd"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f8aa8"),
    // Glossy black lacquer Japanese soup bowl
    L0: pack("#140d18"),
    L1: pack("#261b2c"),
    L2: pack("#402f4a"),
    L3: pack("#695275"),
    L4: pack("#9c83a8"),
    // Vermilion lacquer inner lip peek
    R0: pack("#6e1420"),
    R1: pack("#b32a30"),
    R2: pack("#e85042"),
    // Clear golden soup broth
    S0: pack("#614316"),
    S1: pack("#9c7228"),
    S2: pack("#cfa442"),
    S3: pack("#f0d274"),
    S4: pack("#fff0b0"),
    // Deep emerald wakame seaweed ribbons
    W0: pack("#0d261c"),
    W1: pack("#184830"),
    W2: pack("#2b7346"),
    W3: pack("#52a860"),
    W4: pack("#8ad484"),
    // Chopped green scallion rings & sesame seeds
    SC0: pack("#2e7028"),
    SC1: pack("#72c44a"),
    SC2: pack("#ccf298"),
    SE0: pack("#d9c292"),
    SE1: pack("#fff8e0")
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    cur[y * S + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function withPart(fn, edge = C.K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && edge) {
          if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) prev[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }

  function wakameRibbon(cx, cy, len, wid, phase, ang) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let t = -len; t <= len; t += 0.45) {
      const wave = Math.sin(t * 0.48 + phase) * 2.1;
      const w = wid * (0.65 + 0.35 * Math.cos(t * 0.3));
      for (let r = -w; r <= w; r += 0.45) {
        const gx = cx + t * ca - (r + wave) * sa;
        const gy = cy + t * sa + (r + wave) * ca * 0.6;
        // Clamp softly inside soup ellipse
        const su = (gx - 34) / 21.5;
        const sv = (gy - 35.5) / 9.2;
        if (su * su + sv * sv > 0.94) continue;
        let col = C.W2;
        if (Math.abs(r) > w - 0.65) col = C.W0;
        else if (r < -0.5) col = Math.sin(t * 0.6 + phase) > 0.2 ? C.W4 : C.W3;
        else if (r > 0.6) col = C.W1;
        px(gx, gy, col);
      }
    }
  }

  function scallionRing(cx, cy) {
    for (let y = cy - 2; y <= cy + 2; y++) {
      for (let x = cx - 2; x <= cx + 2; x++) {
        const d = Math.hypot((x - cx) / 2.2, (y - cy) / 1.5);
        if (d > 1.05) continue;
        if (d < 0.38) continue;
        px(x, y, y < cy ? C.SC2 : d > 0.78 ? C.SC0 : C.SC1);
      }
    }
  }

  function steamWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 15 >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.44 - f * Math.PI / 12 + seed * 2.0) * 1.9);
      const sy = Math.round(y - k);
      if (sx > 3 && sy > 3 && sx < S - 4 && sy < S - 4) {
        mist[sy * S + sx] = C.ST;
        if (k < h - 4) mist[sy * S + sx + 1] = C.ST;
      }
    }
  }

  function glint(x, y, f, at) {
    const t = (f - at + 48) % 48;
    const rads = [0, 1, 2, 1, 0];
    if (t >= rads.length) return;
    const r = rads[t];
    sparks.push([x, y, C.W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.S4 : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  const sesame = [
    [22, 33], [30, 31], [44, 33], [27, 40], [38, 41],
    [48, 37], [18, 38], [35, 34], [41, 30], [25, 36]
  ];

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    const wave = (f * Math.PI * 2) / 48;

    // Flared traditional lacquer foot ring
    withPart(() => {
      for (let y = 52; y <= 60; y++) {
        const hw = Math.round(11.5 + (y > 57 ? 0.5 : 0));
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const u = (x - 34) / hw;
          px(x, y, y >= 58 ? C.R0 : u < -0.35 ? C.L2 : u > 0.35 ? C.L0 : C.L1);
        }
      }
    }, C.K);

    // Glossy black lacquer bowl belly
    withPart(() => {
      for (let y = 35; y <= 56; y++) {
        const t = (y - 35) / 21;
        const hw = Math.round(27.0 - Math.pow(t, 1.85) * 14.5);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const u = (x - 34) / hw;
          let col = C.L1;
          // Crisp lacquer curved highlight on left belly
          if (u < -0.58 && u > -0.78 && y > 39 && y < 50) col = C.L4;
          else if (u < -0.38 && u > -0.85 && y > 38 && y < 52) col = dither(x, y) > 0.35 ? C.L3 : C.L2;
          else if (u > 0.38) col = C.L0;
          else if (y > 51) col = C.L0;
          // Subtle vermilion accent ring stripe near waist
          if (y === 41 && Math.abs(u) < 0.96) col = u < -0.2 ? C.R2 : C.R1;
          px(x, y, col);
        }
      }
    }, C.K);

    // Lacquer rim ellipse with warm vermilion inner lip
    withPart(() => {
      ell(34, 34.5, 27.2, 12.6, (x, y, u, v, d) => {
        if (d > 0.85) {
          const l = -0.35 * u - 0.55 * v + 0.5;
          return l > 0.65 ? C.L4 : l > 0.35 ? C.L3 : l > 0.18 ? C.L2 : C.L1;
        }
        return v < -0.2 ? C.R1 : C.R0;
      });
    }, C.K);

    // Clear pale golden amber soup broth
    ell(34, 35.5, 23.0, 9.8, (x, y, u, v, d) => {
      const ripple = Math.sin(Math.sqrt(u * u + v * v) * 10 - wave * 2) * 0.09;
      const l = -0.25 * u - 0.35 * v + 0.5 + ripple + (dither(x, y) - 0.5) * 0.12;
      if (v < -0.58 && d > 0.65) return C.S0;
      if (l > 0.72) return C.S3;
      if (l > 0.45) return C.S2;
      if (l > 0.22) return C.S1;
      return C.S0;
    });

    // Undulating dark-emerald wakame seaweed ribbons
    wakameRibbon(27, 34, 11.5, 2.8, wave, 0.22);
    wakameRibbon(40, 38, 11.0, 2.7, -wave + 1.4, -0.32);
    wakameRibbon(36, 32, 9.5, 2.3, wave + 2.8, 0.08);

    // Chopped bright green scallion rings gently drifting
    const dx = Math.round(Math.sin(wave) * 0.8);
    const dy = Math.round(Math.sin(wave * 2) * 0.5);
    scallionRing(25 + dx, 36 + dy);
    scallionRing(39 - dx, 35 - dy);
    scallionRing(32 + dy, 40);
    scallionRing(45, 34 + dy);

    // Toasted white sesame seeds floating gently
    for (let i = 0; i < sesame.length; i++) {
      const [sx, sy] = sesame[i];
      const ox = i % 2 === 0 ? dx : 0;
      px(sx + ox, sy + (i % 3 === 0 ? dy : 0), i % 3 === 0 ? C.SE1 : C.SE0);
    }

    // Floating cozy steam wisps
    steamWisp(21, 25, 16, f, 0);
    steamWisp(34, 22, 15, f, 1);
    steamWisp(47, 25, 16, f, 2);

    glint(22, 33, f, 6);
    glint(44, 38, f, 28);

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mist[i] && !base[i]) {
          for (const o of [-1, 1, -S, S]) {
            if (!base[i + o] && !mist[i + o]) base[i + o] = C.SO;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mist[i]) base[i] = mist[i];
    for (const [x, y, c] of sparks) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
    }

    const out = new Uint32Array(img.data.buffer);
    out.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return food_wakame_soup_16bit;
},
function(){
const drink_barley_tea_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const sparks = [];
  let cur = base;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const C = {
    K: pack("#1d1e2e"),
    W: pack("#ffffff"),
    // Crystal clear glass wall
    GL0: pack("#47647d"),
    GL1: pack("#7ea5be"),
    GL2: pack("#b6dae9"),
    GL3: pack("#e6f6ff"),
    // Amber roasted barley tea (mugicha)
    T0: pack("#3d180a"),
    T1: pack("#703010"),
    T2: pack("#a84d18"),
    T3: pack("#d97a26"),
    T4: pack("#f6b24a"),
    T5: pack("#ffdc86"),
    // Faceted translucent ice cubes
    I0: pack("#7bb2c7"),
    I1: pack("#b0e0f0"),
    I2: pack("#e0f7ff"),
    I3: pack("#ffffff"),
    // Cool condensation droplets
    DR0: pack("#5a8ea8"),
    DR1: pack("#a2d6eb"),
    SP: pack("#d8f6ff")
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    cur[y * S + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function withPart(fn, edge = C.K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && edge) {
          if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) prev[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }

  function iceCube(cx, cy, sz, ang, submerged) {
    withPart(() => {
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      for (let v = -sz; v <= sz; v += 0.45) {
        for (let u = -sz; u <= sz; u += 0.45) {
          const rx = Math.abs(u) / sz;
          const ry = Math.abs(v) / sz;
          if (rx > 1 || ry > 1 || Math.max(0, rx - 0.65) ** 2 + Math.max(0, ry - 0.65) ** 2 > 0.14) continue;
          const gx = cx + u * ca - v * sa;
          const gy = cy + u * sa + v * ca;
          if (submerged) {
            // Amber-tinted translucent cube seen through iced tea
            const top = v < -sz * 0.25;
            const hi = u < -sz * 0.3 && v < 0;
            if (hi) px(gx, gy, C.T5);
            else if (top) px(gx, gy, C.T4);
            else px(gx, gy, dither(Math.round(gx), Math.round(gy)) > 0.45 ? C.I0 : C.T3);
          } else {
            // Crisp frosty ice peeking above surface!
            const l = -0.4 * (u / sz) - 0.55 * (v / sz) + 0.55;
            if (l > 0.85 || (rx > 0.72 && u < 0 && v < 0.2)) px(gx, gy, C.I3);
            else if (l > 0.55) px(gx, gy, C.I2);
            else if (l > 0.28) px(gx, gy, C.I1);
            else px(gx, gy, C.I0);
          }
        }
      }
      // Crisp diagonal facet highlight line
      for (let k = -sz + 2; k <= sz - 2; k += 1) {
        px(cx + k * ca - (-sz + 2) * sa, cy + k * sa + (-sz + 2) * ca, submerged ? C.T5 : C.W);
      }
    }, submerged ? C.T1 : C.GL0);
  }

  function droplet(x, y, tall) {
    px(x, y, C.W);
    px(x + 1, y, C.DR1);
    px(x, y + 1, C.DR1);
    px(x + 1, y + 1, C.DR0);
    if (tall) {
      px(x, y + 2, C.DR0);
      px(x + 1, y + 2, C.DR0);
    }
  }

  function glint(x, y, f, at) {
    const t = (f - at + 48) % 48;
    const rads = [0, 1, 2, 1, 0];
    if (t >= rads.length) return;
    const r = rads[t];
    sparks.push([x, y, C.W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.SP : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    base.fill(0);
    sparks.length = 0;

    const ph = (f * Math.PI * 2) / 48;
    const bob1 = Math.sin(ph) * 1.1;
    const bob2 = Math.sin(ph + 2.1) * 1.0;
    const bob3 = Math.sin(ph + 4.1) * 0.9;

    // Slight flared glass silhouette with smoothly rounded thick crystal base
    withPart(() => {
      for (let y = 10; y <= 60; y++) {
        const t = (y - 10) / 50;
        const roundBottom = y > 56 ? Math.pow((y - 56) / 4, 2) * 2.2 : 0;
        const hw = Math.round(17.5 - t * 3.6 - roundBottom);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const u = (x - 34) / hw;
          // Thick solid refracting crystal base bottom
          if (y >= 54) {
            let col = C.GL2;
            if (y >= 58) col = Math.abs(u) > 0.60 ? C.GL0 : C.GL1;
            else if (y === 55 && Math.abs(u) < 0.72) col = C.T4;
            else if (u < -0.52) col = C.GL3;
            else if (u > 0.52) col = C.GL0;
            px(x, y, col);
          } else if (y < 21) {
            // Empty upper clear glass wall
            let col = C.GL2;
            if (Math.abs(u) > 0.82) col = u < 0 ? C.GL3 : C.GL1;
            else if (u < -0.45 && u > -0.72) col = C.GL3;
            else if (dither(x, y) > 0.68) col = C.GL3;
            px(x, y, col);
          } else {
            // Rich translucent amber mugicha tea filling the glass!
            const teaTop = 21;
            const v = (y - teaTop) / (54 - teaTop);
            const wall = Math.abs(u) > 0.86;
            if (wall) {
              px(x, y, u < 0 ? C.GL2 : C.GL1);
            } else {
              // Deep warm amber top -> luminous golden honey near bottom refraction!
              const light = (1 - Math.abs(u + 0.12)) * 0.52 + v * 0.26 + (dither(x, y) - 0.5) * 0.12;
              let col = C.T2;
              if (light > 0.82) col = C.T4;
              else if (light > 0.54) col = C.T3;
              else if (light > 0.28) col = C.T2;
              else if (light > 0.14) col = C.T1;
              else col = C.T0;
              // Crisp vertical glass sheen stripe through the tea
              if (u > -0.68 && u < -0.52 && y > 22 && y < 51) col = C.T5;
              px(x, y, col);
            }
          }
        }
      }
      // Smooth curved glass bottom base
      ell(34, 59, 11.4, 2.0, (x, y, u, v) => (v > 0 ? C.GL0 : C.GL2));
    }, C.K);

    // Submerged ice cubes visible glowing inside amber tea (clearly separated!)
    iceCube(27, 42 + bob2, 4.3, 0.24 + Math.sin(ph) * 0.05, true);
    iceCube(41, 47 + bob3, 4.1, -0.35 + Math.cos(ph) * 0.05, true);
    iceCube(34, 33 + bob1, 4.4, 0.14 + Math.sin(ph + 1) * 0.05, true);

    // Amber tea meniscus surface ellipse
    ell(34, 21.0, 15.2, 4.2, (x, y, u, v, d) => {
      if (d > 0.80) return C.T1;
      const l = -0.3 * u - 0.4 * v + 0.55;
      return l > 0.65 ? C.T4 : l > 0.35 ? C.T3 : C.T2;
    });

    // Crisp frosty ice cubes bobbing distinctly at the surface with amber gaps!
    iceCube(25.5, 20.5 + bob1, 4.2, -0.30 + Math.sin(ph) * 0.06, false);
    iceCube(41.5, 19.5 + bob2, 4.1, 0.34 + Math.cos(ph) * 0.06, false);
    iceCube(33.5, 15.0 + bob3, 4.0, 0.10 + Math.sin(ph + 1.5) * 0.06, false);

    // Front transparent glass rim arc over ice cubes
    for (let x = 16; x <= 52; x++) {
      const u = (x - 34) / 18;
      if (Math.abs(u) > 1) continue;
      const ry = Math.round(11 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.8);
      px(x, ry, Math.abs(u) < 0.72 ? C.GL3 : C.GL1);
      px(x, ry + 1, C.GL0);
    }

    // Back rim curve behind top cube
    for (let x = 17; x <= 51; x++) {
      const u = (x - 34) / 17.5;
      const ry = Math.round(10 - Math.sqrt(Math.max(0, 1 - u * u)) * 2.2);
      if (!base[ry * S + x]) px(x, ry, C.GL1);
    }

    // Subtle crisp vertical glass reflection bar on left
    for (let y = 16; y <= 50; y++) {
      const x = Math.round(21 + (y - 16) * 0.06);
      if (y % 7 !== 0) px(x, y, y < 22 ? C.W : C.GL3);
    }

    // Fine cool condensation droplets clinging outside glass + 1 sliding slowly
    const slideY = 26 + Math.floor((f % 48) / 4);
    droplet(20, 31, false);
    droplet(22, 43, true);
    droplet(45, 29, false);
    droplet(44, 41, true);
    droplet(36, 48, false);
    droplet(42, slideY, false);

    // Refreshing icy sparkles
    glint(33, 13, f, 4);
    glint(46, 30, f, 22);
    glint(22, 42, f, 36);

    for (const [x, y, c] of sparks) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
    }

    const out = new Uint32Array(img.data.buffer);
    out.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return drink_barley_tea_16bit;
},
function(){
const drink_roasted_tea_cup_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const mist = new Uint32Array(S * S);
  const sparks = [];
  let cur = base;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const C = {
    K: pack("#23141c"),
    W: pack("#fffefd"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f8aa8"),
    // Rustic earthy stoneware clay yunomi cup
    CL0: pack("#362018"),
    CL1: pack("#5c3a2a"),
    CL2: pack("#875c42"),
    CL3: pack("#b58460"),
    CL4: pack("#dcb086"),
    CL5: pack("#f2d4b0"),
    // Dark iron-glaze rim drip band
    IR0: pack("#281c1a"),
    IR1: pack("#4a332b"),
    IR2: pack("#755240"),
    // Warm amber-brown roasted hojicha tea
    H0: pack("#36170a"),
    H1: pack("#612d14"),
    H2: pack("#944d20"),
    H3: pack("#c97934"),
    H4: pack("#f0b25e"),
    H5: pack("#ffe6a8")
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    cur[y * S + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function hash(x, y) {
    return ((x * 53 + y * 97 + (x ^ y) * 13) & 255) / 255;
  }

  function withPart(fn, edge = C.K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && edge) {
          if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) prev[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }

  function steamWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 6 + 48) % 16 >= 10) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2.1) * 2.2);
      const sy = Math.round(y - k);
      if (sx > 3 && sy > 3 && sx < S - 4 && sy < S - 4) {
        mist[sy * S + sx] = C.ST;
        if (k < h - 4) mist[sy * S + sx + 1] = C.ST;
      }
    }
  }

  function glint(x, y, f, at) {
    const t = (f - at + 48) % 48;
    const rads = [0, 1, 2, 1, 0];
    if (t >= rads.length) return;
    const r = rads[t];
    sparks.push([x, y, C.W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.H5 : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    // Thick handmade ceramic foot ring (kodai)
    withPart(() => {
      for (let y = 55; y <= 61; y++) {
        const hw = Math.round(13.2 + (y === 60 ? 0.4 : 0));
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const u = (x - 34) / hw;
          px(x, y, y >= 60 ? C.CL0 : u < -0.3 ? C.CL2 : u > 0.35 ? C.CL0 : C.CL1);
        }
      }
    }, C.K);

    // Organic stoneware yunomi teacup body with wheel-thrown ridges
    withPart(() => {
      for (let y = 29; y <= 57; y++) {
        const t = (y - 29) / 28;
        const wheel = Math.sin(t * Math.PI * 5) * 0.45;
        const hw = Math.round(21.2 - Math.pow(t, 2.1) * 5.8 + wheel);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const u = (x - 34) / hw;
          const speck = hash(x, y);
          // Handmade dark iron-glaze rim band dripping gently downward
          const drip = 33 + Math.round(Math.sin(u * 9.5) * 1.4 + Math.cos(u * 4.2) * 1.0);
          if (y <= drip) {
            px(x, y, u < -0.35 ? C.IR2 : u > 0.35 ? C.IR0 : C.IR1);
            continue;
          }
          // Warm speckled earthenware clay belly
          const light = -0.5 * u + 0.45 + (dither(x, y) - 0.5) * 0.14 + (wheel > 0 ? 0.08 : -0.05);
          if (speck < 0.08) {
            px(x, y, C.CL0);
          } else if (light > 0.78) {
            px(x, y, y > 36 && y < 48 ? C.CL5 : C.CL4);
          } else if (light > 0.54) px(x, y, C.CL3);
          else if (light > 0.32) px(x, y, C.CL2);
          else if (light > 0.16) px(x, y, C.CL1);
          else px(x, y, C.CL0);
          // Subtle rustic bottom unglazed band
          if (y >= 52 && speck > 0.45) px(x, y, u < 0 ? C.CL2 : C.CL1);
        }
      }
    }, C.K);

    // Wide sturdy stoneware lip rim
    withPart(() => {
      ell(34, 29, 21.4, 8.6, (x, y, u, v, d) => {
        if (d > 0.76) {
          const l = -0.35 * u - 0.55 * v + 0.55;
          return l > 0.65 ? C.IR2 : l > 0.3 ? C.IR1 : C.IR0;
        }
        return C.CL1;
      });
    }, C.K);

    // Fragrant amber-brown roasted hojicha tea pool
    const wave = (f * Math.PI * 2) / 48;
    ell(34, 30, 17.8, 6.2, (x, y, u, v, d) => {
      const ripple = Math.sin(Math.sqrt(u * u + v * v) * 8 - wave * 2) * 0.09;
      if (v < -0.52 && d > 0.55) return C.H0;
      // Soft warm curved reflection crescent
      const crescent = Math.abs(Math.hypot(u + 0.18, v + 0.12) - 0.52) < 0.11 && u < 0.2 && v < 0.2;
      if (crescent) return C.H4;
      const l = -0.25 * u - 0.35 * v + 0.52 + ripple;
      if (l > 0.68) return C.H3;
      if (l > 0.40) return C.H2;
      if (l > 0.18) return C.H1;
      return C.H0;
    });

    // Warm rising white steam ribbons from piping hot tea
    steamWisp(24, 23, 18, f, 0);
    steamWisp(34, 21, 16, f, 1);
    steamWisp(44, 23, 18, f, 2);

    // Comforting warm glint across hojicha surface
    glint(27, 29, f, 6);
    glint(41, 31, f, 30);

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mist[i] && !base[i]) {
          for (const o of [-1, 1, -S, S]) {
            if (!base[i + o] && !mist[i + o]) base[i + o] = C.SO;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mist[i]) base[i] = mist[i];
    for (const [x, y, c] of sparks) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
    }

    const out = new Uint32Array(img.data.buffer);
    out.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return drink_roasted_tea_cup_16bit;
},
function(){
const drink_genmaicha_cup_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const mist = new Uint32Array(S * S);
  const sparks = [];
  let cur = base;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const C = {
    K: pack("#201c2e"),
    W: pack("#ffffff"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f8aa8"),
    // Fine white porcelain yunomi teacup
    P0: pack("#8894ab"),
    P1: pack("#b6c1d6"),
    P2: pack("#dde3f0"),
    P3: pack("#f5f8fc"),
    // Indigo brushwork stripe & dot motif
    BL0: pack("#243f7a"),
    BL1: pack("#4870b5"),
    BL2: pack("#84ade6"),
    // Pale golden yellow-green genmaicha tea
    G0: pack("#5a6c1c"),
    G1: pack("#88a42c"),
    G2: pack("#b8d44a"),
    G3: pack("#e0ec80"),
    G4: pack("#f5fab8"),
    // Toasted brown rice & puffed ivory genmai grains
    R0: pack("#613514"),
    R1: pack("#9c5f28"),
    R2: pack("#d99c52"),
    R3: pack("#ffe6b0"),
    PW: pack("#fffaf0")
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    cur[y * S + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function withPart(fn, edge = C.K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && edge) {
          if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) prev[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }

  function grain(cx, cy, popped) {
    if (popped) {
      // Cute puffed popcorn-like toasted genmai!
      ell(cx, cy, 2.3, 1.8, (x, y, u, v) => (v < 0 ? C.PW : C.R3));
      px(cx + 1, cy + 1, C.R1);
      px(cx - 1, cy, C.W);
    } else {
      px(cx - 1, cy, C.R0);
      px(cx, cy, C.R2);
      px(cx + 1, cy, C.R1);
      px(cx, cy - 1, C.R3);
      px(cx, cy + 1, C.R0);
    }
  }

  function steamWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 6 + 48) % 16 >= 10) continue;
      const sx = Math.round(x + Math.sin(k * 0.43 - f * Math.PI / 12 + seed * 2.0) * 2.0);
      const sy = Math.round(y - k);
      if (sx > 3 && sy > 3 && sx < S - 4 && sy < S - 4) {
        mist[sy * S + sx] = C.ST;
        if (k < h - 4) mist[sy * S + sx + 1] = C.ST;
      }
    }
  }

  function glint(x, y, f, at) {
    const t = (f - at + 48) % 48;
    const rads = [0, 1, 2, 1, 0];
    if (t >= rads.length) return;
    const r = rads[t];
    sparks.push([x, y, C.W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.G4 : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    // Refined porcelain foot ring
    withPart(() => {
      for (let y = 55; y <= 61; y++) {
        const hw = Math.round(13.0 + (y === 60 ? 0.5 : 0));
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const u = (x - 34) / hw;
          px(x, y, y >= 60 ? C.P0 : u < -0.35 ? C.P2 : u > 0.35 ? C.P0 : C.P1);
        }
      }
    }, C.K);

    // Tall cylindrical white porcelain yunomi teacup
    withPart(() => {
      for (let y = 27; y <= 57; y++) {
        const t = (y - 27) / 30;
        const hw = Math.round(20.6 - Math.pow(t, 2.2) * 5.0);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const u = (x - 34) / hw;
          let col = C.P2;
          const light = -0.52 * u + 0.5 + (dither(x, y) - 0.5) * 0.14;
          if (light > 0.80) col = C.W;
          else if (light > 0.55) col = C.P3;
          else if (light > 0.30) col = C.P2;
          else if (light > 0.14) col = C.P1;
          else col = C.P0;
          // Crisp indigo brushwork stripes & delicate dots around mid-cup!
          if ((y === 41 || y === 42 || y === 50) && Math.abs(u) < 0.96) {
            col = u < -0.35 ? C.BL2 : u > 0.35 ? C.BL0 : C.BL1;
          }
          if (y >= 45 && y <= 47 && Math.abs(Math.sin(u * 10.5)) > 0.86) {
            col = u < -0.25 ? C.BL2 : u > 0.35 ? C.BL0 : C.BL1;
          }
          px(x, y, col);
        }
      }
    }, C.K);

    // Porcelain rounded rim ellipse
    withPart(() => {
      ell(34, 28, 20.8, 8.2, (x, y, u, v, d) => {
        if (d > 0.80) {
          const l = -0.35 * u - 0.55 * v + 0.55;
          return l > 0.7 ? C.W : l > 0.4 ? C.P3 : C.P1;
        }
        return C.P1;
      });
    }, C.K);

    // Delicate pale yellow-green genmaicha tea pool
    const wave = (f * Math.PI * 2) / 48;
    ell(34, 29, 17.5, 6.2, (x, y, u, v, d) => {
      const ripple = Math.sin(Math.sqrt(u * u + v * v) * 9 - wave * 2) * 0.08;
      if (v < -0.52 && d > 0.55) return C.G0;
      const l = -0.25 * u - 0.35 * v + 0.54 + ripple + (dither(x, y) - 0.5) * 0.1;
      if (l > 0.72) return C.G3;
      if (l > 0.42) return C.G2;
      if (l > 0.20) return C.G1;
      return C.G0;
    });

    // Floating toasted brown rice grains & popped white genmai drifting smoothly
    const dx1 = Math.round(Math.sin(wave) * 0.9);
    const dy1 = Math.round(Math.cos(wave * 2) * 0.4);
    grain(26 + dx1, 28 + dy1, false);
    grain(41 - dx1, 27 - dy1, false);
    grain(34 + dx1, 31, true);
    grain(29 - dx1, 32, false);
    grain(43, 30 + dy1, false);

    // Gentle fragrant white steam
    steamWisp(24, 22, 17, f, 0);
    steamWisp(34, 20, 15, f, 1);
    steamWisp(44, 22, 17, f, 2);

    // Sparkles on delicate pale green tea surface
    glint(24, 29, f, 8);
    glint(38, 28, f, 30);

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mist[i] && !base[i]) {
          for (const o of [-1, 1, -S, S]) {
            if (!base[i + o] && !mist[i + o]) base[i + o] = C.SO;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mist[i]) base[i] = mist[i];
    for (const [x, y, c] of sparks) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
    }

    const out = new Uint32Array(img.data.buffer);
    out.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return drink_genmaicha_cup_16bit;
},
function(){
const drink_jasmine_tea_pot_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const mist = new Uint32Array(S * S);
  const sparks = [];
  let cur = base;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const C = {
    K: pack("#1d1e2e"),
    W: pack("#ffffff"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f8aa8"),
    // Crystal clear glass teacup & handle
    GL0: pack("#48647e"),
    GL1: pack("#80a6c0"),
    GL2: pack("#b8dceb"),
    GL3: pack("#eaf8ff"),
    // Luminous golden honey jasmine tea
    J0: pack("#75460c"),
    J1: pack("#b07414"),
    J2: pack("#e0a622"),
    J3: pack("#ffd24a"),
    J4: pack("#ffec8c"),
    J5: pack("#fff8c8"),
    // Tiny delicate white jasmine flower petals
    F0: pack("#aab8d0"),
    F1: pack("#dce4f5"),
    F2: pack("#ffffff"),
    FC: pack("#ffca3a")
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    cur[y * S + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function withPart(fn, edge = C.K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && edge) {
          if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) prev[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }

  function jasmineFlower(cx, cy, rot, scale) {
    withPart(() => {
      for (let p = 0; p < 5; p++) {
        const a = rot + (p * Math.PI * 2) / 5;
        const px0 = cx + Math.cos(a) * 2.8 * scale;
        const py0 = cy + Math.sin(a) * 1.9 * scale;
        ell(px0, py0, 1.9 * scale, 1.3 * scale, (x, y, u, v) => {
          if (v > 0.35) return C.F0;
          return v < -0.25 ? C.F2 : C.F1;
        });
      }
      px(cx, cy, C.FC);
      px(cx - 1, cy, C.F2);
    }, C.J1);
  }

  function steamWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 6 + 48) % 16 >= 10) continue;
      const sx = Math.round(x + Math.sin(k * 0.44 - f * Math.PI / 12 + seed * 2.1) * 1.9);
      const sy = Math.round(y - k);
      if (sx > 3 && sy > 3 && sx < S - 4 && sy < S - 4) {
        mist[sy * S + sx] = C.ST;
        if (k < h - 4) mist[sy * S + sx + 1] = C.ST;
      }
    }
  }

  function glint(x, y, f, at) {
    const t = (f - at + 48) % 48;
    const rads = [0, 1, 2, 1, 0];
    if (t >= rads.length) return;
    const r = rads[t];
    sparks.push([x, y, C.W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.J5 : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    const ph = (f * Math.PI * 2) / 48;

    // Delicate curved clear glass handle on right
    withPart(() => {
      for (let y = 31; y <= 50; y++) {
        for (let x = 47; x <= 60; x++) {
          const u = (x - 50) / 9.2;
          const v = (y - 40.5) / 8.8;
          const d = u * u + v * v;
          if (u > -0.1 && d <= 1.0 && d >= 0.36) {
            px(x, y, v < -0.35 ? C.GL3 : v > 0.35 ? C.GL0 : C.GL2);
          }
        }
      }
    }, C.K);

    // Clear glass foot ring
    withPart(() => {
      ell(29, 57, 12.2, 3.6, (x, y, u, v) => (v > 0.25 ? C.GL0 : Math.abs(u) < 0.6 ? C.J3 : C.GL2));
    }, C.K);

    // Rounded crystal clear glass teacup filled with radiant golden jasmine tea!
    withPart(() => {
      for (let y = 29; y <= 56; y++) {
        const t = (y - 29) / 27;
        const hw = Math.round(21.5 - Math.pow(t, 1.95) * 9.5);
        for (let x = 29 - hw; x <= 29 + hw; x++) {
          const u = (x - 29) / hw;
          // Thick refracting glass bottom
          if (y >= 52) {
            let col = C.GL2;
            if (u < -0.5) col = C.GL3;
            else if (u > 0.5) col = C.GL0;
            else if (y === 53) col = C.J4;
            px(x, y, col);
          } else if (Math.abs(u) > 0.88) {
            px(x, y, u < 0 ? C.GL3 : C.GL1);
          } else {
            // Smooth glowing golden honey jasmine tea gradient
            const shine = Math.sin(ph) * 0.1;
            const light = (1 - Math.abs(u + 0.18 + shine)) * 0.50 + Math.pow(t, 1.3) * 0.34 + (dither(x, y) - 0.5) * 0.14;
            let col = C.J2;
            if (light > 0.82) col = C.J4;
            else if (light > 0.54) col = C.J3;
            else if (light > 0.28) col = C.J2;
            else if (light > 0.14) col = C.J1;
            else col = C.J0;
            // Crisp vertical glass sheen stripe
            if (u > -0.68 && u < -0.50 && y > 32 && y < 50) col = C.J5;
            px(x, y, col);
          }
        }
      }
    }, C.K);

    // Wide rounded glass lip rim
    withPart(() => {
      ell(29, 29, 21.6, 8.6, (x, y, u, v, d) => {
        if (d > 0.80) {
          const l = -0.35 * u - 0.55 * v + 0.55;
          return l > 0.72 ? C.W : l > 0.40 ? C.GL3 : l > 0.2 ? C.GL2 : C.GL1;
        }
        return C.GL0;
      });
    }, C.K);

    // Radiant golden tea top surface ellipse
    ell(29, 29.8, 18.8, 6.8, (x, y, u, v, d) => {
      const ripple = Math.sin(Math.sqrt(u * u + v * v) * 9 - ph * 2) * 0.08;
      if (v < -0.55 && d > 0.6) return C.J1;
      const l = -0.25 * u - 0.35 * v + 0.55 + ripple;
      if (l > 0.74) return C.J4;
      if (l > 0.45) return C.J3;
      if (l > 0.22) return C.J2;
      return C.J1;
    });

    // Floating tiny white jasmine blossoms spinning & bobbing gracefully!
    const bob1 = Math.sin(ph) * 0.8;
    const bob2 = Math.sin(ph + 2.5) * 0.7;
    jasmineFlower(25 + Math.cos(ph) * 1.4, 29 + bob1, ph, 1.0);
    jasmineFlower(37 - Math.cos(ph) * 1.0, 31 + bob2, -ph * 0.8 + 1.2, 0.82);

    // Delicate vertical glass reflection highlight
    for (let y = 35; y <= 49; y++) px(14 + Math.round((y - 35) * 0.12), y, C.W);

    // Aromatic rising steam ribbons
    steamWisp(19, 23, 15, f, 0);
    steamWisp(29, 21, 14, f, 1);
    steamWisp(39, 23, 15, f, 2);

    glint(16, 40, f, 8);
    glint(38, 29, f, 28);

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mist[i] && !base[i]) {
          for (const o of [-1, 1, -S, S]) {
            if (!base[i + o] && !mist[i + o]) base[i + o] = C.SO;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mist[i]) base[i] = mist[i];
    for (const [x, y, c] of sparks) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
    }

    const out = new Uint32Array(img.data.buffer);
    out.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return drink_jasmine_tea_pot_16bit;
},
function(){
const drink_rooibos_tea_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const mist = new Uint32Array(S * S);
  const sparks = [];
  let cur = base;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const C = {
    K: pack("#211420"),
    W: pack("#ffffff"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f8aa8"),
    // Clear glass mug & handle
    GL0: pack("#4c647d"),
    GL1: pack("#82a7c0"),
    GL2: pack("#b8dceb"),
    GL3: pack("#eaf8ff"),
    // Radiant ruby-red rooibos tea
    R0: pack("#4a0818"),
    R1: pack("#851226"),
    R2: pack("#c22034"),
    R3: pack("#ed4548"),
    R4: pack("#ff8078"),
    R5: pack("#ffc6ba")
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    cur[y * S + x] = c;
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function withPart(fn, edge = C.K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    fn();
    cur = prev;
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (!layer[i] && edge) {
          if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) prev[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }

  function steamWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 6 + 48) % 16 >= 10) continue;
      const sx = Math.round(x + Math.sin(k * 0.43 - f * Math.PI / 12 + seed * 2.0) * 2.0);
      const sy = Math.round(y - k);
      if (sx > 3 && sy > 3 && sx < S - 4 && sy < S - 4) {
        mist[sy * S + sx] = C.ST;
        if (k < h - 4) mist[sy * S + sx + 1] = C.ST;
      }
    }
  }

  function glint(x, y, f, at) {
    const t = (f - at + 48) % 48;
    const rads = [0, 1, 2, 3, 2, 1, 0];
    if (t >= rads.length) return;
    const r = rads[t];
    sparks.push([x, y, C.W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.R5 : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    const ph = (f * Math.PI * 2) / 48;

    // Sturdy rounded clear glass mug loop handle on right
    withPart(() => {
      for (let y = 30; y <= 52; y++) {
        for (let x = 44; x <= 60; x++) {
          const u = (x - 46) / 12.2;
          const v = (y - 41.5) / 10.6;
          const d = u * u + v * v;
          if (u > -0.1 && d <= 1.0 && d >= 0.40) {
            px(x, y, v < -0.45 ? C.GL3 : v > 0.35 ? C.GL0 : C.GL2);
          }
        }
      }
    }, C.K);

    // Tall clear glass mug body glowing with radiant ruby-red rooibos tea!
    withPart(() => {
      for (let y = 25; y <= 60; y++) {
        const t = (y - 25) / 35;
        const hw = Math.round(18.5 - (t > 0.72 ? (t - 0.72) * 14 : 0));
        for (let x = 29 - hw; x <= 29 + hw; x++) {
          const u = (x - 29) / hw;
          // Thick refracting clear glass base bottom
          if (y >= 54) {
            let col = C.GL2;
            if (y >= 58) col = Math.abs(u) > 0.55 ? C.GL0 : C.GL1;
            else if (y === 55 && Math.abs(u) < 0.72) col = C.R4;
            else if (u < -0.5) col = C.GL3;
            else if (u > 0.5) col = C.GL0;
            px(x, y, col);
          } else if (Math.abs(u) > 0.87) {
            px(x, y, u < 0 ? C.GL3 : C.GL1);
          } else if (y < 29) {
            px(x, y, u < -0.5 ? C.GL3 : C.GL2);
          } else {
            // Smooth radiant ruby-red translucent rooibos gradient
            const v = (y - 29) / 25;
            const pulse = Math.sin(ph) * 0.08;
            const light = (1 - Math.abs(u + 0.14)) * 0.48 + Math.pow(v, 1.35) * 0.32 + pulse + (dither(x, y) - 0.5) * 0.14;
            let col = C.R2;
            if (light > 0.80) col = C.R4;
            else if (light > 0.54) col = C.R3;
            else if (light > 0.28) col = C.R2;
            else if (light > 0.14) col = C.R1;
            else col = C.R0;
            // Broad curved vertical glass reflection bar
            if (u > -0.68 && u < -0.48 && y > 31 && y < 52) col = C.R5;
            px(x, y, col);
          }
        }
      }
      ell(29, 59, 14.5, 2.2, (x, y, u, v) => (v > 0 ? C.GL0 : C.GL2));
    }, C.K);

    // Clear rounded glass mug lip rim
    withPart(() => {
      ell(29, 25.5, 18.6, 6.2, (x, y, u, v, d) => {
        if (d > 0.78) {
          const l = -0.35 * u - 0.55 * v + 0.55;
          return l > 0.70 ? C.W : l > 0.40 ? C.GL3 : l > 0.2 ? C.GL2 : C.GL1;
        }
        return C.GL1;
      });
    }, C.K);

    // Glowing ruby rooibos tea surface ellipse
    ell(29, 27.6, 16.0, 4.9, (x, y, u, v, d) => {
      const ripple = Math.sin(Math.sqrt(u * u + v * v) * 8 - ph * 2) * 0.09;
      if (v < -0.52 && d > 0.58) return C.R0;
      const crescent = Math.abs(Math.hypot(u + 0.15, v + 0.12) - 0.52) < 0.11 && u < 0.25 && v < 0.2;
      if (crescent) return C.R5;
      const l = -0.25 * u - 0.35 * v + 0.54 + ripple;
      if (l > 0.72) return C.R4;
      if (l > 0.44) return C.R3;
      if (l > 0.22) return C.R2;
      return C.R1;
    });

    // Crisp outer glass specular bar on left side
    for (let y = 31; y <= 52; y++) {
      if (y % 8 !== 0) px(15, y, C.W);
    }

    // Gentle serene steam ribbons rising from wide glass mug
    steamWisp(20, 21, 16, f, 0);
    steamWisp(29, 19, 15, f, 1);
    steamWisp(38, 21, 16, f, 2);

    // Jewel-like ruby shimmer glints
    glint(23, 27, f, 6);
    glint(34, 41, f, 26);

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (mist[i] && !base[i]) {
          for (const o of [-1, 1, -S, S]) {
            if (!base[i + o] && !mist[i + o]) base[i + o] = C.SO;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (mist[i]) base[i] = mist[i];
    for (const [x, y, c] of sparks) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
    }

    const out = new Uint32Array(img.data.buffer);
    out.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return drink_rooibos_tea_16bit;
}
]);
