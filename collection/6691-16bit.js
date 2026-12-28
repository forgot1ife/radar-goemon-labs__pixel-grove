window.pixelBatch("6691-16bit",[
function(){
const compact_rice_cooker_16bit = (() => {
  // 丸い小型炊飯器　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#241b28"), w0: rgb("#aab2c4"), w1: rgb("#d5dce8"), w2: rgb("#f2f5fb"), w3: rgb("#ffffff"),
    s0: rgb("#4f586c"), s1: rgb("#7d89a0"), s2: rgb("#b4bfd1"),
    r0: rgb("#7d1826"), r1: rgb("#d6323e"), r2: rgb("#ff7872"),
    d0: rgb("#1d2638"), d1: rgb("#4ca4b8"), m0: rgb("#959eb8"), m1: rgb("#f4f6ff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const simmer = (f % 16 < 2) ? -1 : 0; // cute subtle simmering rattle
    const body = new Uint32Array(S * S);
    T = body;

    // Small dark rubber feet under cooker
    rect(20, 56, 6, 3, P.s0); rect(42, 56, 6, 3, P.s0);

    // Chubby rounded white rice cooker body
    ell(34, 42, 21.5, 16.5, (u, v) => {
      let s = 0.58 - 0.34 * u - 0.25 * v;
      if (v > 0.45) s -= 0.2;
      if (u > 0.55) s -= 0.14;
      return s < 0.2 ? P.w0 : s < 0.46 ? P.w1 : s < 0.78 ? P.w2 : P.w3;
    });
    // Bottom brushed metallic base trim
    for (let x = 16; x <= 52; x++) {
      const u = (x - 34) / 18;
      const by = 54 + Math.sqrt(Math.max(0, 1 - u * u)) * 3;
      px(x, by - 1, P.s2); px(x, by, P.s1); px(x, by + 1, P.s0);
    }
    // Glossy left specular highlight patch
    ell(21, 41, 2.8, 6.2, P.w3);

    // Lid seam & rounded domed lid (slightly lifts on simmer rattle!)
    const ly = 33 + simmer;
    for (let x = 14; x <= 54; x++) {
      const u = (x - 34) / 20;
      const sy = ly + Math.sqrt(Math.max(0, 1 - u * u)) * 4.5;
      px(x, sy, P.s1); px(x, sy + 1, P.s0);
    }
    ell(34, ly - 1, 20.2, 10.5, (u, v) => {
      const s = 0.62 - 0.36 * u - 0.34 * v;
      return s < 0.24 ? P.w0 : s < 0.52 ? P.w1 : s < 0.8 ? P.w2 : P.w3;
    });
    // Metallic hinge/latch button on front lid edge
    rect(30, ly + 1, 8, 3, P.s1); rect(31, ly + 1, 6, 1, P.s2);
    // Dark steam vent circle on lid top
    ell(40, ly - 5, 3.6, 2.2, P.s0);
    ell(40, ly - 5, 2.2, 1.2, P.d0);
    // Curved carrying handle rising softly on top-left
    for (let x = 20; x <= 38; x++) {
      const t = (x - 29) / 9;
      const hy = ly - 12 + t * t * 6;
      rect(x, Math.round(hy), 1, 3, P.s1);
      px(x, Math.round(hy), P.s2);
    }

    // Front control panel bezel with red glowing cooking LED & display
    rect(26, 42, 16, 10, P.s1);
    rect(27, 43, 14, 8, P.s2);
    rect(28, 44, 12, 4, P.d0);
    // Tiny warm status line on panel
    rect(30, 45, 5, 2, P.d1);
    // Glowing red cook lamp
    const glow = Math.sin(a * 4) > 0;
    ell(34, 49.5, 2.0, 1.5, glow ? P.r2 : P.r1);
    if (glow) px(33, 49, P.w3);
    // Release latch / side tabs
    rect(12, 34 + simmer, 3, 5, P.s1); rect(53, 34 + simmer, 3, 5, P.s0);

    T = out;
    rim(body, P.K);
    for (let i = 0; i < S * S; i++) if (body[i]) out[i] = body[i];

    // Fluffy round white steam puffs rising continually from steam vent!
    const steamBuf = new Uint32Array(S * S);
    T = steamBuf;
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const sx = 40 + Math.sin(u * Math.PI * 3 + i) * 3.8;
      const sy = 25 - u * 17;
      const r = 2.0 + Math.sin(u * Math.PI) * 3.8;
      if (sy >= 6) {
        ell(sx, sy, r, r * 0.85, P.m1);
        ell(sx - 0.6, sy - 0.6, r * 0.6, r * 0.55, P.w3);
      }
    }
    T = out;
    rim(steamBuf, P.m0);
    for (let i = 0; i < S * S; i++) if (steamBuf[i]) out[i] = steamBuf[i];

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return compact_rice_cooker_16bit;
},
function(){
const colored_marble_jar_16bit = (() => {
  // ビー玉のガラス瓶　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#1d1e2e"), g0: rgb("#5d7da0"), g1: rgb("#9bc2e0"), g2: rgb("#daf0ff"), W: rgb("#ffffff"),
    c0: rgb("#7d4f28"), c1: rgb("#b87b42"), c2: rgb("#e0aa68")
  };
  const mPals = [
    [rgb("#1c3f8c"), rgb("#3c84e0"), rgb("#8fd2ff")], // blue
    [rgb("#1a6638"), rgb("#38b862"), rgb("#9ef5b2")], // green
    [rgb("#8c1e2a"), rgb("#df3d46"), rgb("#ff9c92")], // red
    [rgb("#9e6214"), rgb("#eeaa24"), rgb("#fff08a")], // gold
    [rgb("#52268c"), rgb("#9b52e0"), rgb("#e0b8ff")], // purple
    [rgb("#1a7482"), rgb("#38cad8"), rgb("#b0f8ff")]  // aqua
  ];
  const marbles = [
    [25, 51, 5.2, 0], [34, 52, 5.4, 2], [43, 51, 5.2, 1],
    [22, 43, 5.0, 3], [31, 44, 5.4, 4], [40, 44, 5.2, 5], [47, 43, 4.6, 0],
    [26, 36, 5.2, 2], [35, 36, 5.3, 1], [44, 36, 5.0, 3],
    [29, 29, 4.9, 5], [38, 29, 5.1, 0], [34, 24, 4.6, 4]
  ];
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  // Bake static jar + colorful marbles
  const base = new Uint32Array(S * S);
  T = base;
  // Jar interior glass silhouette
  for (let y = 20; y <= 57; y++) {
    const hw = y < 25 ? 12 + (y - 20) * 1.1 : y > 52 ? 17.5 - (y - 52) * 0.8 : 17.5;
    for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
      px(x, y, Math.abs(x - 34) > hw - 3 ? P.g1 : P.g2);
    }
  }
  // Packed glossy swirling glass marbles inside
  for (let idx = 0; idx < marbles.length; idx++) {
    const [mx, my, mr, palIdx] = marbles[idx];
    const [d, m, h] = mPals[palIdx];
    ell(mx, my, mr, mr, (u, v) => {
      const r2 = u * u + v * v;
      if (r2 > 0.78) return d;
      // Cat's-eye swirl ribbon inside marble
      if (Math.abs(u * 0.8 + v * 0.55 - Math.sin(u * 2.5 + idx) * 0.25) < 0.24) return h;
      return u + v < -0.2 ? m : d;
    });
    ell(mx - mr * 0.35, my - mr * 0.35, 1.4, 1.0, P.W);
  }
  // Glass reflections & curved wall rim over marbles
  for (let y = 22; y <= 55; y++) {
    const hw = y < 25 ? 12 + (y - 20) * 1.1 : y > 52 ? 17.5 - (y - 52) * 0.8 : 17.5;
    const lx = Math.round(34 - hw), rx = Math.round(34 + hw);
    px(lx, y, P.g0); px(lx + 1, y, P.W);
    px(rx - 1, y, P.g1); px(rx, y, P.g0);
    if (y > 27 && y < 49) { px(lx + 3, y, P.W); px(lx + 4, y, P.g2); }
    if (y > 29 && y < 47) px(rx - 3, y, P.g2);
  }
  // Jar neck lip & natural cork stopper
  for (let y = 16; y <= 20; y++) {
    for (let x = 22; x <= 46; x++) {
      const u = (x - 34) / 12;
      px(x, y, y === 17 ? P.W : u < 0.2 ? P.g2 : u < 0.7 ? P.g1 : P.g0);
    }
  }
  for (let y = 9; y <= 16; y++) {
    const hw = 9.5 + (16 - y) * 0.22;
    for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
      const u = (x - 34) / hw;
      const speck = ((x * 7 + y * 13) % 11 === 0);
      px(x, y, speck ? P.c0 : u < -0.25 ? P.c2 : u < 0.45 ? P.c1 : P.c0);
    }
  }
  for (let x = 20; x <= 48; x++) {
    const u = (x - 34) / 14;
    px(x, 56 + (1 - u * u) * 1.4, P.g0);
    px(x, 57 + (1 - u * u) * 1.4, P.g0);
  }
  rim(base, P.K);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    T = out;
    // Sequential crisp starlight glints twinkling from marble to marble
    const seq = [[0, 0], [5, 8], [10, 16], [2, 24], [8, 32], [11, 40]];
    for (const [mIdx, at] of seq) {
      const t = (f - at + 48) % 48;
      if (t < 10) {
        const [mx, my] = marbles[mIdx];
        const r = [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][t];
        if (r > 0) {
          const gx = Math.round(mx - 1.5), gy = Math.round(my - 1.5);
          px(gx, gy, P.W);
          for (let k = 1; k <= r; k++) {
            const c = k === r ? P.g2 : P.W;
            px(gx - k, gy, c); px(gx + k, gy, c); px(gx, gy - k, c); px(gx, gy + k, c);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return colored_marble_jar_16bit;
},
function(){
const brass_fountain_inkwell_16bit = (() => {
  // 万年筆インク壺　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#161424"), g0: rgb("#1c2b56"), g1: rgb("#2d4a8e"), g2: rgb("#4c74c2"),
    g3: rgb("#89b4f2"), g4: rgb("#d0e4ff"), W: rgb("#ffffff"),
    i0: rgb("#0a122e"), i1: rgb("#162c6e"), i2: rgb("#2e66b8"),
    b0: rgb("#634214"), b1: rgb("#a47420"), b2: rgb("#dcb03e"), b3: rgb("#ffe682")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const open = 0.25 + 0.72 * (0.5 - 0.5 * Math.cos(a));
    const buf = new Uint32Array(S * S);
    T = buf;

    // Heavy octagonal faceted deep-navy ink glass bottle body
    // Far facets shoulder
    poly([[16, 31], [52, 31], [56, 38], [56, 52], [49, 58], [19, 58], [12, 52], [12, 38]], P.g0);
    // Left facet (bright lit glass)
    poly([[12, 38], [22, 35], [22, 55], [12, 52]], P.g2);
    poly([[12, 38], [22, 35], [19, 32], [16, 31]], P.g3);
    // Center front facet (deep ink showing inside!)
    poly([[22, 35], [46, 35], [46, 55], [22, 55]], P.i1);
    poly([[22, 48], [46, 48], [46, 55], [22, 55]], P.i0);
    // Upper bevel shoulder catching sky light
    poly([[22, 35], [46, 35], [49, 31], [19, 31]], P.g3);
    // Right facet (cool deep shadow)
    poly([[46, 35], [56, 38], [56, 52], [46, 55]], P.g1);
    poly([[46, 35], [56, 38], [52, 31], [49, 31]], P.g2);
    // Thick glass base bevel
    rect(19, 54, 30, 3, P.g1);
    rect(22, 53, 24, 1, P.g3);
    // Specular facet streaks
    rect(15, 40, 2, 10, P.g4); rect(15, 40, 1, 6, P.W);
    rect(25, 38, 2, 9, P.g2);
    // Ornate cream paper label tucked neatly on front facet
    rect(26, 41, 16, 9, P.g4);
    rect(27, 42, 14, 7, P.W);
    rect(29, 44, 10, 1, P.g0);
    rect(30, 46, 8, 1, P.b1);

    // Brass threaded collar neck at top of bottle
    rect(24, 27, 20, 5, P.b1);
    rect(24, 27, 7, 5, P.b2);
    rect(25, 27, 3, 5, P.b3);
    rect(39, 27, 5, 5, P.b0);
    // Dark ink opening visible when hinged brass lid flips open!
    ell(34, 27, 8.8, 3.2, P.b0);
    ell(34, 27, 7.2, 2.5, P.i0);
    const shimmer = Math.sin(a * 4) * 2.5;
    ell(34 + shimmer * 0.4, 27, 4.2, 1.3, P.i2);
    px(33 + shimmer * 0.6, 26.5, P.g4);

    // Front brass clasp latch
    rect(32, 29, 4, 3, P.b3); px(34, 31, P.b0);

    // Hinged brass lid anchored at back-left (26, 26)
    const ang = -open * 1.18;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivotX = 25, pivotY = 26;
    const pt = (u, v) => [pivotX + u * ca - v * sa, pivotY + u * sa + v * ca];
    // Draw lid cap layers
    const lidPts = [pt(-1, 0), pt(19, 0), pt(19, -5), pt(14, -9), pt(4, -9), pt(-1, -5)];
    poly(lidPts, P.b1);
    poly([pt(0, -1), pt(17, -1), pt(13, -7), pt(4, -7)], P.b2);
    poly([pt(2, -6), pt(10, -8), pt(12, -5), pt(3, -3)], P.b3);
    // Top brass finial button on lid
    const kn = pt(9, -11);
    ell(kn[0], kn[1], 3.2, 2.4, P.b2);
    px(kn[0] - 1, kn[1] - 1, P.b3);
    // Hinge knuckle cylinder
    ell(pivotX, pivotY + 1, 2.4, 2.4, P.b0);
    px(pivotX - 0.5, pivotY + 0.5, P.b2);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Glint twinkle on shimmering blue ink when open
    if (open > 0.35) {
      const sp = f % 16;
      if (sp < 8) {
        const r = [0, 1, 2, 2, 1, 0, 0, 0][sp];
        const gx = 34, gy = 27;
        if (r > 0) {
          px(gx, gy, P.W);
          for (let k = 1; k <= r; k++) {
            px(gx - k, gy, P.g4); px(gx + k, gy, P.g4); px(gx, gy - k, P.g4); px(gx, gy + k, P.g4);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_fountain_inkwell_16bit;
},
function(){
const wooden_blanket_chest_16bit = (() => {
  // 金具付きの木製収納箱　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#201412"), w0: rgb("#422214"), w1: rgb("#6e3b1f"), w2: rgb("#9c5a30"), w3: rgb("#c4824b"),
    i0: rgb("#1d1e28"), i1: rgb("#3c3e4f"), i2: rgb("#6c7288"),
    b0: rgb("#8c2d2e"), b1: rgb("#cc5248"), b2: rgb("#f0e4ce"), b3: rgb("#fff8e8")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const lift = Math.round(Math.pow(0.5 - 0.5 * Math.cos(a), 0.7) * 8);
    const buf = new Uint32Array(S * S);
    T = buf;

    // Cozy chest interior peeking out when lid rises!
    rect(12, 32 - lift + 1, 44, lift + 4, P.w0);
    if (lift >= 2) {
      // Folded warm striped blanket tucked inside
      const by = Math.max(25, 34 - lift);
      rect(14, by, 40, 10, P.b2);
      rect(14, by, 40, 2, P.b3);
      rect(14, by + 3, 40, 2, P.b1);
      rect(14, by + 6, 40, 2, P.b0);
      // Soft blanket fold curve on left edge
      rect(13, by + 1, 3, 7, P.b3);
      rect(14, by + 4, 2, 2, P.b1);
    }

    // Main chestnut wooden chest front body & short feet
    rect(10, 52, 8, 4, P.w0); rect(50, 52, 8, 4, P.w0);
    rect(10, 32, 48, 22, P.w1);
    // Horizontal plank bands with wood grain sheen
    for (let y = 32; y < 54; y++) {
      const seam = (y === 39 || y === 46 || y === 53);
      for (let x = 10; x < 58; x++) {
        let c = seam ? P.w0 : ((x + y * 3) % 13 === 0 ? P.w3 : (y < 39 ? P.w2 : P.w1));
        if (x < 13 || x > 54) c = seam ? P.w0 : P.w2;
        if (x > 52) c = P.w0;
        px(x, y, c);
      }
    }
    // Iron side carrying handles
    rect(8, 39, 3, 6, P.i0); px(9, 41, P.i2);
    rect(57, 39, 3, 6, P.i0); px(58, 41, P.i2);
    // Black forged iron corner brackets & vertical straps
    for (const sx of [10, 21, 44, 55]) {
      rect(sx, 32, 3, 22, P.i1);
      rect(sx + 2, 32, 1, 22, P.i0);
      px(sx + 1, 35, P.i2); px(sx + 1, 49, P.i2);
    }
    rect(10, 51, 48, 3, P.i0);
    rect(10, 51, 48, 1, P.i2);
    // Iron lockplate in center front
    rect(30, 33, 8, 9, P.i0);
    rect(31, 34, 6, 7, P.i1);
    rect(31, 34, 5, 1, P.i2);
    rect(33, 36, 2, 3, P.K);

    // Lid assembly lifting upward smoothly with subtle perspective tilt
    const ly = 21 - lift;
    poly([[8, ly + 11], [60, ly + 11], [56, ly], [12, ly]], P.w2);
    poly([[12, ly], [56, ly], [55, ly + 4], [13, ly + 4]], P.w3);
    rect(8, ly + 8, 52, 4, P.w1);
    rect(8, ly + 11, 52, 1, P.w0);
    // Iron straps continuing over curved lid
    for (const sx of [21, 44]) {
      poly([[sx, ly + 11], [sx + 3, ly + 11], [sx + 2, ly], [sx - 1, ly]], P.i1);
      px(sx, ly + 2, P.i2);
      px(sx + 1, ly + 9, P.i2);
    }
    // Hanging clasp tongue attached to front of lid
    rect(32, ly + 9, 4, 6, P.i1);
    rect(32, ly + 9, 2, 5, P.i2);
    px(33, ly + 13, P.i0);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_blanket_chest_16bit;
},
function(){
const glass_barometer_storm_16bit = (() => {
  // 雫型のストームグラス　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#1d1e2b"), w0: rgb("#422516"), w1: rgb("#704224"), w2: rgb("#a6693a"), w3: rgb("#d19860"),
    g0: rgb("#446c98"), g1: rgb("#82b6df"), g2: rgb("#c2e4fa"), g3: rgb("#e6f6ff"), W: rgb("#ffffff"),
    l0: rgb("#2a5d96"), l1: rgb("#529ad6"), l2: rgb("#9bd4f8")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  // Teardrop half-width at y in [9..50]
  const dropW = y => {
    if (y < 9 || y > 50) return 0;
    const t = (y - 9) / 41;
    return 15.6 * Math.sin(Math.pow(t, 0.78) * Math.PI) * (0.28 + 0.85 * Math.pow(t, 0.55));
  };
  const flakes = [
    [28, 0, 1], [35, 9, 0], [41, 18, 1], [31, 27, 0], [38, 36, 1],
    [26, 14, 0], [34, 22, 1], [42, 30, 0], [29, 39, 1], [36, 44, 0]
  ];
  // Static base + drop shell
  const base = new Uint32Array(S * S);
  T = base;
  // Turned walnut wooden pedestal base
  ell(34, 55, 19.5, 4.5, (u, v) => v > 0.25 ? P.w0 : u < -0.2 ? P.w3 : u < 0.3 ? P.w2 : P.w1);
  for (let y = 49; y <= 55; y++) {
    const hw = 16.5 + (y - 49) * 0.5;
    for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
      const u = (x - 34) / hw;
      px(x, y, y === 49 ? P.w3 : y === 54 ? P.w0 : u < -0.35 ? P.w3 : u < 0.15 ? P.w2 : u < 0.65 ? P.w1 : P.w0);
    }
  }
  // Teardrop clear glass body filled with calm sky fluid
  for (let y = 9; y <= 50; y++) {
    const hw = dropW(y);
    for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
      const u = (x - 34) / Math.max(1, hw);
      const isLiquid = y >= 22;
      if (Math.abs(u) > 0.85) {
        px(x, y, u < 0 ? P.g2 : P.g0);
      } else if (isLiquid) {
        const s = 0.55 - 0.3 * u + (y - 22) / 56;
        px(x, y, y === 22 ? P.W : s > 0.82 ? P.l0 : s > 0.45 ? P.l1 : P.l2);
      } else {
        px(x, y, u < -0.3 ? P.g3 : P.g2);
      }
    }
  }
  // Snow crystal sediment bed pooled at bottom of teardrop
  ell(34, 46.5, 11.5, 3.2, (u, v) => v < -0.1 ? P.W : P.g3);
  rim(base, P.K);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    T = out;
    // Gently drifting white weather crystals tumbling inside liquid
    for (const [fx, ph, big] of flakes) {
      const u = ((f + ph) % 48) / 48;
      const y = 23 + u * 23;
      const hw = Math.max(2, dropW(y) - 3.5);
      const x = 34 + Math.max(-hw, Math.min(hw, (fx - 34) + Math.sin(u * Math.PI * 3 + ph) * 2.4));
      px(x, y, P.W);
      if (big) { px(x - 1, y, P.g3); px(x + 1, y, P.g3); px(x, y - 1, P.g3); px(x, y + 1, P.g3); }
    }
    // Crisp glass specular curve overlay on left flank
    for (let y = 15; y <= 44; y++) {
      const hw = dropW(y);
      if (hw > 4) {
        const sx = Math.round(34 - hw * 0.62);
        px(sx, y, y % 3 === 0 ? P.g3 : P.W);
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return glass_barometer_storm_16bit;
},
function(){
const vintage_film_projector_16bit = (() => {
  // リールが回る小型映写機　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#161522"), m0: rgb("#2a2c3c"), m1: rgb("#464a60"), m2: rgb("#707894"),
    s0: rgb("#636e88"), s1: rgb("#9aa8c4"), s2: rgb("#dbe4f2"), W: rgb("#ffffff"),
    l0: rgb("#d9b448"), l1: rgb("#ffe47c"), l2: rgb("#fff8c8"), r0: rgb("#c83838")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  function drawReel(cx, cy, r, ang) {
    ell(cx, cy, r, r, (u, v) => {
      const d = Math.hypot(u, v);
      if (d > 0.85) return u + v < 0 ? P.s2 : P.s0;
      if (d < 0.28) return P.m1;
      const th = Math.atan2(v, u) - ang;
      const hole = ((Math.cos(th * 4) > 0.25) && d > 0.42 && d < 0.78);
      if (hole) return 0; // transparent spoked cutout!
      return u + v < 0 ? P.s1 : P.s0;
    });
    ell(cx, cy, 2.2, 2.2, P.s2);
    px(cx, cy, P.K);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const flicker = (f % 6 === 0 || f % 11 === 0) ? 1 : 0;

    // Warm flickering projected light cone extending rightward (checker-dithered opaque pixels!)
    for (let x = 44; x <= 62; x++) {
      const t = (x - 44) / 18;
      const hh = 2.6 + t * 9.5;
      for (let y = Math.floor(42 - hh); y <= Math.ceil(42 + hh); y++) {
        const v = Math.abs(y - 42) / hh;
        const checker = ((x + y + f) & 1) === 0;
        if (t < 0.35) px(x, y, v < 0.55 ? P.W : P.l2);
        else if (t < 0.72) px(x, y, (v < 0.5 || flicker) ? (checker ? P.l2 : P.l1) : P.l0);
        else if (checker && v < 0.82) px(x, y, flicker ? P.l1 : P.l0);
      }
    }

    const buf = new Uint32Array(S * S);
    T = buf;
    // Two angled reel support arms
    seg(19, 34, 15, 21, P.s1); seg(20, 34, 16, 21, P.s0);
    seg(29, 34, 34, 21, P.s1); seg(30, 34, 35, 21, P.s0);
    // Film strip ribbon curving gently between reels
    seg(15, 29, 25, 34, P.K); seg(34, 29, 26, 34, P.K);
    // Spinning classic spoked silver reels!
    drawReel(15, 21, 9.2, a * 2);
    drawReel(34, 21, 9.2, a * 2 + 0.4);

    // Matte-black tabletop projector body & base
    rect(12, 51, 29, 4, P.m0);
    rect(12, 51, 29, 1, P.m2);
    rect(14, 33, 25, 19, P.m1);
    rect(14, 33, 25, 2, P.m2);
    rect(34, 33, 5, 19, P.m0);
    // Ventilation grille louvers on side
    for (const gy of [38, 41, 44, 47]) rect(17, gy, 10, 1, P.m0);
    // Red power switch & rotary knob
    rect(31, 45, 3, 3, P.r0);
    ell(21, 49, 2, 2, P.s1);
    // Projecting front lens barrel with bright glowing glass element
    rect(39, 37, 6, 10, P.m0);
    rect(39, 37, 6, 2, P.s1);
    rect(44, 38, 2, 8, P.s2);
    rect(45, 39, 1, 6, flicker ? P.l1 : P.W);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return vintage_film_projector_16bit;
},
function(){
const blue_mail_pillar_box_16bit = (() => {
  // 青いレトロ郵便ポスト　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#16192c"), b0: rgb("#18326e"), b1: rgb("#2652a8"), b2: rgb("#3e7cd6"), b3: rgb("#7cb2f8"),
    s0: rgb("#1c2233"), w0: rgb("#c4cedd"), w1: rgb("#eef3fa"), w2: rgb("#ffffff"),
    r1: rgb("#e04a4a")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Happy subtle bounce right after envelope slips into slot (f=24..34)
    const bounce = f >= 24 && f < 36 ? Math.sin((f - 24) / 12 * Math.PI) * 2.2 : 0;
    const by = Math.round(-bounce);
    const body = new Uint32Array(S * S);
    T = body;

    // Ground stone base & pedestal plinth
    rect(19, 55, 22, 4, P.s0);
    rect(21, 53 + by, 18, 3, P.b0);
    // Cylindrical blue pillar shaft
    for (let y = 21 + by; y <= 53 + by; y++) {
      for (let x = 20; x <= 40; x++) {
        const u = (x - 30) / 10;
        let c = u < -0.55 ? P.b3 : u < -0.05 ? P.b2 : u < 0.55 ? P.b1 : P.b0;
        if (y === 39 + by || y === 40 + by) c = u < 0 ? P.b1 : P.b0;
        px(x, y, c);
      }
    }
    // Rounded domed cap with overhanging rain brim
    ell(30, 19 + by, 11.2, 8.8, (u, v) => {
      const s = 0.56 - 0.35 * u - 0.4 * v;
      return s < 0.25 ? P.b0 : s < 0.5 ? P.b1 : s < 0.78 ? P.b2 : P.b3;
    });
    for (let x = 18; x <= 42; x++) {
      const u = (x - 30) / 12;
      px(x, 20 + by, u < -0.1 ? P.b3 : P.b1);
      px(x, 21 + by, P.b0);
    }
    // Tiny top finial cap
    ell(30, 10 + by, 2.6, 1.8, P.b2);
    px(29, 9 + by, P.b3);

    // Mail posting slot mouth & white envelope emblem
    rect(23, 25 + by, 14, 4, P.b0);
    rect(24, 26 + by, 12, 2, P.s0);
    // White mail icon painted on front cylinder
    rect(25, 32 + by, 10, 6, P.w1);
    rect(25, 32 + by, 10, 1, P.w2);
    px(26, 33 + by, P.b1); px(27, 34 + by, P.b1); px(28, 35 + by, P.b1);
    px(29, 35 + by, P.b1); px(30, 35 + by, P.b1); px(31, 35 + by, P.b1);
    px(32, 34 + by, P.b1); px(33, 33 + by, P.b1);
    // Lower collection door panel seam
    rect(23, 42 + by, 14, 9, P.b1);
    rect(23, 42 + by, 14, 1, P.b0);
    rect(23, 50 + by, 14, 1, P.b0);
    rect(34, 46 + by, 2, 2, P.w0);

    T = out;
    rim(body, P.K);
    for (let i = 0; i < S * S; i++) if (body[i]) out[i] = body[i];

    // Animated white letter gliding into the posting slot (f=0..24)
    if (f < 26) {
      const u = f / 24;
      const ex = Math.round(54 - u * 21);
      const ey = Math.round(16 + u * 10 - Math.sin(u * Math.PI) * 3);
      const env = new Uint32Array(S * S);
      T = env;
      const w = u > 0.72 ? Math.max(3, Math.round(12 * (1 - (u - 0.72) / 0.28))) : 12;
      rect(ex - Math.floor(w / 2), ey, w, 7, P.w2);
      rect(ex - Math.floor(w / 2), ey + 5, w, 2, P.w0);
      if (w >= 6) {
        px(ex, ey + 3, P.r1); // red wax seal dot
        px(ex - 2, ey + 1, P.w0); px(ex + 2, ey + 1, P.w0);
      }
      T = out;
      rim(env, P.K);
      for (let i = 0; i < S * S; i++) if (env[i]) out[i] = env[i];
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return blue_mail_pillar_box_16bit;
},
function(){
const snowy_pine_valley_16bit = (() => {
  // 雪の松林と静かな渓谷（背景）　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#161d34"), s0: rgb("#1c3266"), s1: rgb("#2e5399"), s2: rgb("#4c7fc4"), s3: rgb("#89b8eb"),
    m0: rgb("#6a82ad"), m1: rgb("#a6bee0"), m2: rgb("#e6f0fc"),
    t0: rgb("#173632"), t1: rgb("#25574a"), t2: rgb("#3b7c64"),
    w0: rgb("#b8cee8"), w1: rgb("#dceaff"), W: rgb("#ffffff")
  };
  let T = out;
  const inside = (x, y) => {
    const dx = Math.max(12 - x, x - 55, 0), dy = Math.max(12 - y, y - 55, 0);
    return dx * dx + dy * dy <= 42;
  };
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S && inside(x, y)) T[y * S + x] = c;
  }
  function pine(cx, baseY, h, hw) {
    const tiers = 4;
    for (let t = 0; t < tiers; t++) {
      const y0 = baseY - h + t * (h / tiers) * 0.72;
      const y1 = y0 + (h / tiers) * 1.15;
      const w = hw * (0.4 + t * 0.24);
      for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
        const u = (y - y0) / (y1 - y0);
        const span = w * u;
        for (let x = Math.floor(cx - span); x <= Math.ceil(cx + span); x++) {
          const n = (x - cx) / Math.max(1, span);
          let c = u < 0.32 ? (n < 0.15 ? P.W : P.w1) : (n < -0.2 ? P.t2 : n < 0.3 ? P.t1 : P.t0);
          px(x, y, c);
        }
      }
    }
  }
  // Bake rounded diorama card landscape
  const base = new Uint32Array(S * S);
  T = base;
  for (let y = 5; y <= 62; y++) {
    for (let x = 5; x <= 62; x++) {
      if (!inside(x, y)) continue;
      // Deep blue sky gradient
      const u = (y - 5) / 36;
      const b = ((x & 1) ^ (y & 1)) * 0.08;
      const s = u + b;
      px(x, y, s < 0.32 ? P.s0 : s < 0.62 ? P.s1 : s < 0.88 ? P.s2 : P.s3);
    }
  }
  // Distant crisp crescent moon & stars
  for (let y = 10; y <= 20; y++) for (let x = 42; x <= 52; x++) {
    if (Math.hypot(x - 47, y - 15) <= 4.2 && Math.hypot(x - 49, y - 14) >= 3.6) px(x, y, P.W);
  }
  for (const [sx, sy] of [[16, 13], [27, 11], [35, 16], [53, 21], [22, 19]]) px(sx, sy, P.W);
  // Distant snowy mountain peaks
  for (let x = 5; x <= 62; x++) {
    const pk1 = 38 - Math.max(0, 15 - Math.abs(x - 21) * 0.85);
    const pk2 = 38 - Math.max(0, 18 - Math.abs(x - 43) * 0.82);
    const ridge = Math.min(pk1, pk2);
    for (let y = Math.floor(ridge); y <= 46; y++) {
      const slopeLeft = (x < 21 && pk1 <= pk2) || (x >= 28 && x < 43 && pk2 < pk1);
      px(x, y, y - ridge < 5 ? (slopeLeft ? P.W : P.m2) : slopeLeft ? P.m1 : P.m0);
    }
  }
  // Sweeping snowy valley ground slopes
  for (let y = 39; y <= 62; y++) {
    for (let x = 5; x <= 62; x++) {
      if (!inside(x, y)) continue;
      const hillL = 40 + Math.pow((x - 6) / 30, 1.3) * 8;
      const hillR = 42 + Math.pow((62 - x) / 30, 1.3) * 8;
      if (y >= Math.min(hillL, hillR)) {
        const path = Math.abs(x - (34 + Math.sin(y * 0.14) * 5)) < (y - 38) * 0.28 + 1.5;
        px(x, y, path ? P.w0 : y < 48 ? P.W : y < 55 ? P.w1 : P.m1);
      }
    }
  }
  // Layered snow-laden pine trees framing the quiet valley
  pine(14, 52, 22, 8);
  pine(24, 50, 16, 6);
  pine(53, 52, 24, 8.5);
  pine(44, 49, 15, 5.5);
  pine(10, 58, 17, 7);
  pine(56, 59, 18, 7.2);
  // Crisp outer rounded frame border
  const add = [];
  for (let y = 4; y < S - 4; y++) for (let x = 4; x < S - 4; x++) {
    const i = y * S + x;
    if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) add.push(i);
  }
  for (const i of add) base[i] = P.K;

  const flakes = [];
  for (let i = 0; i < 20; i++) {
    flakes.push([(i * 19 + 7) % 52 + 8, (i * 13) % 48, (i % 3 === 0) ? 1 : 0]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    T = out;
    // Soft diagonal falling powder snow looping seamlessly inside frame
    for (const [bx, ph, big] of flakes) {
      const u = ((f + ph) % 48) / 48;
      const sx = 6 + ((bx - 6 + u * 18 + Math.sin(u * Math.PI * 2 + ph) * 2) % 54);
      const sy = 7 + u * 52;
      px(sx, sy, P.W);
      if (big && u > 0.1 && u < 0.9) px(sx + 1, sy, P.w1);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return snowy_pine_valley_16bit;
},
function(){
const wooden_dock_pier_end_16bit = (() => {
  // 小さな木製桟橋　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#1a1924"), w0: rgb("#422818"), w1: rgb("#704728"), w2: rgb("#a47040"), w3: rgb("#cfa068"),
    r0: rgb("#8a7352"), r1: rgb("#c9b086"), r2: rgb("#f0dfbc"),
    b0: rgb("#144682"), b1: rgb("#2070c8"), b2: rgb("#4ca4f2"), b3: rgb("#9ae0ff"), W: rgb("#f4fbff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;

    // Gentle blue water base pool surrounding pier pilings
    const water = new Uint32Array(S * S);
    T = water;
    for (let y = 41; y <= 57; y++) {
      const u = (y - 49) / 8;
      const hw = 25 * Math.sqrt(Math.max(0.08, 1 - u * u * 0.72));
      for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
        const rip = Math.sin(x * 0.35 + a * 2 + y * 0.4) > 0.45;
        px(x, y, y < 44 ? (rip ? P.b3 : P.b2) : y < 52 ? (rip ? P.b2 : P.b1) : P.b0);
      }
    }
    rim(water, P.K);
    for (let i = 0; i < S * S; i++) if (water[i]) out[i] = water[i];

    // Weathered wooden dock pier planks + timber pilings + rope wraps
    const pier = new Uint32Array(S * S);
    T = pier;
    // Back pilings behind deck
    for (const px0 of [19, 45]) {
      rect(px0, 22, 5, 22, P.w1);
      rect(px0, 22, 2, 22, P.w3);
      rect(px0 + 4, 22, 1, 22, P.w0);
      rect(px0, 21, 5, 2, P.w3);
    }
    // Rope sagging softly between back & front posts
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const lx = 21 + t * -6, ly = 26 + t * 8 + Math.sin(t * Math.PI) * 3 + Math.sin(a * 2) * 0.6;
      const rx = 47 + t * 5, ry = 26 + t * 8 + Math.sin(t * Math.PI) * 3 - Math.sin(a * 2) * 0.6;
      px(lx, ly, P.r1); px(lx, ly + 1, P.r0);
      px(rx, ry, P.r1); px(rx, ry + 1, P.r0);
    }
    // Perspective wooden plank deck projecting toward viewer
    poly([[14, 29], [54, 29], [59, 41], [9, 41]], P.w2);
    for (let k = 0; k < 5; k++) {
      const y = 30 + k * 2.4;
      for (let x = 10; x <= 58; x++) {
        const edgeX = 14 - k * 1.1;
        if (x < edgeX || x > 68 - edgeX) continue;
        px(x, y, k % 2 === 0 ? P.w3 : P.w2);
        px(x, y + 1, P.w0);
      }
    }
    // Deck front beam skirt
    rect(9, 41, 50, 4, P.w1);
    rect(9, 41, 50, 1, P.w3);
    rect(9, 44, 50, 1, P.w0);

    // Three sturdy front wooden pilings descending into blue ripples
    for (const [px0, pyTop] of [[12, 31], [51, 31], [31, 41]]) {
      const ph = pyTop === 41 ? 11 : 21;
      rect(px0, pyTop, 6, ph, P.w1);
      rect(px0, pyTop, 2, ph, P.w3);
      rect(px0 + 4, pyTop, 2, ph, P.w0);
      // Weathered rounded piling crown
      rect(px0 + 1, pyTop - 1, 4, 2, P.w3);
      // Coiled mooring rope wraps
      if (pyTop === 31) {
        for (const ry of [pyTop + 4, pyTop + 6]) {
          rect(px0 - 1, ry, 8, 2, P.r1);
          px(px0, ry, P.r2); px(px0 + 5, ry + 1, P.r0);
        }
      }
    }
    T = out;
    rim(pier, P.K);
    for (let i = 0; i < S * S; i++) if (pier[i]) out[i] = pier[i];

    // Animated white foam rings lapping gently around piling bases!
    const bob = Math.sin(a * 2) * 1.6;
    for (const [cx, cy] of [[15, 51], [34, 51], [54, 51]]) {
      const r = 4.6 + Math.sin(a * 2 + cx * 0.2) * 1.2;
      for (let th = 0; th < 16; th++) {
        const ang = th * Math.PI * 2 / 16;
        const fx = cx + Math.cos(ang) * r;
        const fy = cy + Math.sin(ang) * 1.9;
        if (Math.sin(ang) > -0.2) px(fx, fy, (th + Math.floor(f / 4)) % 3 === 0 ? P.W : P.b3);
      }
    }
    // Floating sparkle reflections on front waves
    px(23 + bob, 47, P.W); px(24 + bob, 47, P.b3);
    px(44 - bob, 49, P.W); px(43 - bob, 49, P.b3);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_dock_pier_end_16bit;
},
function(){
const embroidered_denim_cap_16bit = (() => {
  // 刺繍入りの青い野球帽　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#16192c"), d0: rgb("#193066"), d1: rgb("#284ea0"), d2: rgb("#4272cf"), d3: rgb("#709ee8"),
    s0: rgb("#8a9cc2"), y0: rgb("#b87c18"), y1: rgb("#f0bd30"), y2: rgb("#fff096"),
    sh: rgb("#98a6c0")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  function star(cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const ang = Math.atan2(dy, dx) + Math.PI / 2;
      const spoke = Math.cos(ang * 5);
      const lim = r * (0.48 + 0.52 * Math.max(0, spoke));
      if (Math.hypot(dx, dy) <= lim) px(cx + dx, cy + dy, dy < -1 ? P.y2 : dy < 2 ? P.y1 : P.y0);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const bounce = Math.abs(Math.sin(a * 2));
    const lift = Math.round(bounce * 4.5);

    // Crisp cast brim shadow below cap hovering steadily on ground
    const shR = 20 - bounce * 3;
    ell(34, 54, shR, 3.6, (u, v) => ((Math.round(u * 20) + Math.round(v * 4)) & 1) === 0 ? P.sh : 0);

    const buf = new Uint32Array(S * S);
    T = buf;
    const cy = 36 - lift;

    // Rounded denim crown dome with subtle diagonal twill weave
    for (let y = cy - 19; y <= cy + 6; y++) {
      const v = (y - (cy + 2)) / 21;
      if (v < -1 || v > 0.25) continue;
      const hw = 19.5 * Math.sqrt(Math.max(0, 1 - v * v * 0.94));
      for (let x = Math.floor(32 - hw); x <= Math.ceil(32 + hw); x++) {
        const u = (x - 32) / hw;
        const twill = ((x + y) % 4 === 0);
        let s = 0.58 - 0.36 * u - 0.3 * v + (twill ? -0.1 : 0);
        // Classic panel stitching seams curving from top button
        if (Math.abs(u) < 0.06 || Math.abs(Math.abs(u) - 0.58) < 0.05) {
          px(x, y, y % 2 === 0 ? P.s0 : P.d0);
          continue;
        }
        px(x, y, s < 0.24 ? P.d0 : s < 0.5 ? P.d1 : s < 0.78 ? P.d2 : P.d3);
      }
    }
    // Small covered denim top button
    ell(32, cy - 19, 2.8, 1.8, (u, v) => v < 0 ? P.d3 : P.d0);
    // Cute embroidered yellow star patch centered on front crown
    star(28, cy - 7, 5.2);

    // Sculpted curved denim baseball brim sweeping toward lower-right
    for (let x = 22; x <= 57; x++) {
      const t = (x - 22) / 35;
      const topY = cy + 2 + Math.sin(t * Math.PI * 0.95) * 4.5 + t * 2;
      const thick = 4.2 + Math.sin(t * Math.PI) * 3.8;
      for (let y = Math.floor(topY); y <= Math.ceil(topY + thick); y++) {
        const v = (y - topY) / thick;
        const stitch = (v > 0.65 && v < 0.8 && x % 2 === 0);
        if (stitch) { px(x, y, P.s0); continue; }
        px(x, y, v < 0.22 ? P.d3 : v < 0.6 ? P.d2 : v < 0.85 ? P.d1 : P.d0);
      }
    }
    // Dark underside shadow lip under brim front curve
    for (let x = 24; x <= 56; x++) {
      const t = (x - 24) / 32;
      const by = cy + 6.5 + Math.sin(t * Math.PI * 0.9) * 5.2 + t * 2;
      px(x, by, P.d0); px(x, by + 1, P.d0);
    }
    // Crisp brim back band wrapping left ear edge
    for (let x = 13; x <= 24; x++) {
      px(x, cy + 4, P.d0); px(x, cy + 5, P.d1);
    }

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Glint sparkle on yellow star embroidery when hopping
    const sp = (f + 8) % 24;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][sp];
      const gx = 26, gy = cy - 9;
      if (r > 0) {
        px(gx, gy, P.y2);
        for (let k = 1; k <= r; k++) {
          px(gx - k, gy, P.y2); px(gx + k, gy, P.y2); px(gx, gy - k, P.y2); px(gx, gy + k, P.y2);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return embroidered_denim_cap_16bit;
}
]);
