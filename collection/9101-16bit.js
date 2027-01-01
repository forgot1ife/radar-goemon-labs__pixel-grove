window.pixelBatch("9101-16bit",[
function(){
const food_tarako_pasta_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const base = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const steamBuf = new Uint32Array(S * S);
  const post = [];
  let cur = base;

  const pack = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
  };
  const C = {
    K: pack(K),
    W: pack("#fffefd"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f88aa"),
    // Plate ceramic & blue rim
    P0: pack("#8f95ab"),
    P1: pack("#bbc1d4"),
    P2: pack("#dfe3f0"),
    P3: pack("#f6f7fc"),
    B0: pack("#3d629c"),
    B1: pack("#6991cc"),
    // Pasta creamy pink mentaiko
    M0: pack("#9c3e5a"),
    M1: pack("#c85c78"),
    M2: pack("#e8869c"),
    M3: pack("#f7b2be"),
    M4: pack("#ffdce0"),
    M5: pack("#fff2f2"),
    // Roe specks
    R0: pack("#b32c48"),
    R1: pack("#e84e68"),
    R2: pack("#ff8694"),
    // Nori strips
    N0: pack("#18211b"),
    N1: pack("#283b2c"),
    N2: pack("#405e42"),
    // Shiso leaf
    L0: pack("#1b4620"),
    L1: pack("#2f702d"),
    L2: pack("#52a43c"),
    L3: pack("#8ad458"),
    L4: pack("#c6f092"),
    G0: pack("#ffe99a"),
    O0: pack("#542230")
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

  function withPart(drawFn, edge = C.K) {
    const prev = cur;
    layer.fill(0);
    cur = layer;
    drawFn();
    cur = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!layer[i] && edge) {
          if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) {
            prev[i] = edge;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
    }
  }

  function noodleRibbon(pts, w, ramp, shPhase, id) {
    const n = pts.length;
    for (let s = 0; s < n - 1; s++) {
      const [x0, y0] = pts[s];
      const [x1, y1] = pts[s + 1];
      const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const cx = x0 + (x1 - x0) * t;
        const cy = y0 + (y1 - y0) * t;
        const dx = x1 - x0;
        const dy = y1 - y0;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        for (let r = -w - 0.8; r <= w + 0.8; r += 0.5) {
          const rx = Math.round(cx + nx * r);
          const ry = Math.round(cy + ny * r);
          if (Math.abs(r) > w) {
            px(rx, ry, C.O0);
          } else {
            const norm = r / w;
            let l = 0.5 - norm * 0.42 + (1 - Math.abs(s / (n - 1) - 0.42)) * 0.14;
            const wavePos = ((s + t) * 4 + id * 2.1 - shPhase) % 12;
            if (Math.abs(wavePos - 3) < 0.9 && norm < 0.15) l = 0.98;
            const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)));
            px(rx, ry, ramp[idx]);
          }
        }
      }
    }
  }

  function shisoLeaf(cx, cy, tilt) {
    withPart(() => {
      const ca = Math.cos(tilt);
      const sa = Math.sin(tilt);
      for (let v = -12; v <= 10; v += 0.5) {
        const t = (v + 12) / 22;
        const halfW = t < 0.15 ? t * 4 : Math.sin(Math.pow(t, 0.72) * Math.PI) * 7.8;
        const serrate = t > 0.12 && t < 0.92 ? (Math.sin(t * 28) > 0.2 ? 1.15 : -0.35) : 0;
        const w = Math.max(0.8, halfW + serrate);
        for (let u = -w; u <= w; u += 0.5) {
          const gx = cx + u * ca - v * sa;
          const gy = cy + u * sa + v * ca;
          const isMid = Math.abs(u) < 0.65 && t > 0.08 && t < 0.96;
          const isVein = Math.abs(Math.abs(u) * 0.85 - ((v + 13) % 4.5) * 0.9) < 0.45 && Math.abs(u) > 0.8 && t > 0.2 && t < 0.85;
          let col = C.L2;
          if (isMid) col = C.L4;
          else if (isVein) col = C.L3;
          else if (u < -w * 0.28) col = v < -2 ? C.L4 : C.L3;
          else if (u > w * 0.42 || v > 5) col = C.L1;
          if (v > 7 && Math.abs(u) > 1.8) col = C.L0;
          px(gx, gy, col);
        }
      }
      // Stem
      px(cx + Math.round(-11 * sa), cy + Math.round(11 * ca), C.L1);
      px(cx + Math.round(-12 * sa), cy + Math.round(12 * ca), C.L0);
    }, C.L0);
  }

  function addSteam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const cycle = (k - Math.floor(f / 2) + seed * 7 + 48) % 16;
      if (cycle >= 10) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2.1) * 2.0);
      const sy = Math.round(y - k);
      if (sx > 3 && sy > 3 && sx < S - 4 && sy < S - 4) {
        steamBuf[sy * S + sx] = C.ST;
        if (k < h - 4) steamBuf[sy * S + sx + 1] = C.ST;
      }
    }
  }

  function sparkle(x, y, f, offset, col) {
    const t = (f - offset + 48) % 48;
    const sizes = [0, 1, 2, 2, 1, 0];
    if (t >= sizes.length) return;
    const r = sizes[t];
    post.push([x, y, C.W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  const ramp = [C.M0, C.M1, C.M2, C.M3, C.M4, C.M5];
  const strands = [
    [[14, 41], [23, 35], [35, 34], [47, 36], [56, 42]],
    [[15, 44], [25, 48], [39, 49], [53, 44]],
    [[18, 37], [28, 30], [42, 30], [52, 37]],
    [[20, 46], [33, 41], [46, 43], [52, 46]],
    [[17, 42], [29, 37], [43, 37], [51, 41]],
    [[23, 33], [32, 27], [44, 29], [48, 35]],
    [[26, 37], [34, 32], [43, 34], [45, 39]],
    [[24, 42], [35, 45], [46, 40]]
  ];
  const roeCoords = [
    [19, 42], [22, 45], [27, 40], [31, 46], [37, 47], [42, 44], [48, 43],
    [51, 40], [26, 34], [39, 33], [44, 37], [33, 39], [23, 38], [46, 46],
    [35, 43], [29, 43], [40, 41], [17, 44], [52, 44], [31, 31], [38, 36]
  ];
  const noriStrips = [
    [[28, 25], [33, 31], [36, 34]],
    [[34, 23], [35, 30], [37, 35]],
    [[41, 25], [38, 30], [34, 35]],
    [[24, 29], [31, 33], [38, 34]],
    [[45, 29], [39, 33], [33, 36]]
  ];

  function render(f) {
    base.fill(0);
    steamBuf.fill(0);
    post.length = 0;

    // Plate foot
    withPart(() => {
      ell(35, 55, 19, 6, (x, y, u, v) => {
        if (v > 0.35 || Math.abs(u) > 0.72) return C.P0;
        return u < -0.25 ? C.P2 : C.P1;
      });
    }, C.K);

    // Outer wide rim plate
    withPart(() => {
      ell(35, 43, 29, 17, (x, y, u, v, d) => {
        // Bottom rim lip thickness
        if (y > 49 && v > 0.32) {
          return d + dither(x, y) * 0.1 > 0.85 ? C.P0 : C.P1;
        }
        // Blue accent ring near outer border
        if (d > 0.76 && d < 0.88) {
          return u < 0 && v < 0.1 ? C.B1 : C.B0;
        }
        if (d > 0.68) {
          const l = -0.35 * u - 0.55 * v + 0.55;
          if (l > 0.72) return C.P3;
          if (l > 0.38) return C.P2;
          return C.P1;
        }
        // Inner bowl recess well
        const wellL = -0.3 * u - 0.35 * v + 0.45;
        return wellL + dither(x, y) * 0.16 > 0.56 ? C.P2 : C.P0;
      });
    }, C.K);

    // Cream sauce pool base
    withPart(() => {
      ell(35, 42, 21, 11, (x, y, u, v, d) => {
        const l = -0.3 * u - 0.5 * v + (1 - d) * 0.65;
        if (l > 0.75) return C.M4;
        if (l > 0.48) return C.M3;
        if (l > 0.25) return C.M2;
        return C.M1;
      });
    }, C.O0);

    // Layered pasta swirls
    const shPhase = (f % 48) / 4;
    withPart(() => {
      // Base bed silhouette fill so no holes show through
      ell(35, 41, 19, 10, C.M1);
      ell(35, 36, 15, 8, C.M2);
      ell(35, 31, 10, 6, C.M3);
      for (let i = 0; i < strands.length; i++) {
        noodleRibbon(strands[i], i < 4 ? 2.2 : 1.9, ramp, shPhase, i);
      }
      // Extra top twirl arcs
      noodleRibbon([[27, 32], [35, 25], [44, 31], [37, 37]], 1.8, ramp, shPhase + 3, 9);
      // Sauce highlight pools
      px(21, 45, C.M5); px(22, 45, C.M4);
      px(45, 46, C.M5); px(46, 46, C.M4);
      px(33, 47, C.M5); px(34, 47, C.M4);
    }, C.K);

    // Mentaiko roe flecks
    for (let i = 0; i < roeCoords.length; i++) {
      const [rx, ry] = roeCoords[i];
      px(rx, ry, i % 3 === 0 ? C.R0 : i % 3 === 1 ? C.R1 : C.R2);
      if (i % 4 === 0) px(rx + 1, ry, C.R0);
    }

    // Crisp shredded nori strips
    withPart(() => {
      for (let i = 0; i < noriStrips.length; i++) {
        const pts = noriStrips[i];
        for (let s = 0; s < pts.length - 1; s++) {
          const [x0, y0] = pts[s];
          const [x1, y1] = pts[s + 1];
          const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= steps; k++) {
            const t = k / steps;
            const nx = Math.round(x0 + (x1 - x0) * t);
            const ny = Math.round(y0 + (y1 - y0) * t);
            px(nx, ny, k % 3 === 0 ? C.N2 : C.N1);
            px(nx, ny + 1, C.N0);
          }
        }
      }
    }, null);

    // Gently swaying green shiso leaf perched on peak
    const sway = Math.sin(f * Math.PI / 24) * 0.14;
    const leafBob = Math.round(Math.sin(f * Math.PI / 12) * 0.6);
    shisoLeaf(35 + Math.round(sway * 5), 24 + leafBob, -0.35 + sway);

    // Rising steam wisps (strictly inside y >= 4)
    addSteam(22, 27, 16, f, 0);
    addSteam(35, 22, 14, f, 1);
    addSteam(48, 28, 17, f, 2);

    // Subtle sparkles on glossy pink sauce
    sparkle(25, 36, f, 6, C.G0);
    sparkle(46, 39, f, 28, C.G0);

    // Composite steam with soft cool outline behind post sparkles
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (steamBuf[i] && !base[i]) {
          for (const o of [-1, 1, -S, S]) {
            if (!base[i + o] && !steamBuf[i + o]) base[i + o] = C.SO;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (steamBuf[i]) base[i] = steamBuf[i];
    }
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
    }

    const out = new Uint32Array(img.data.buffer);
    out.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return food_tarako_pasta_16bit;
},
function(){
const food_genovese_pasta_16bit = (() => {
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
    K: pack("#251728"),
    W: pack("#fffefd"),
    ST: pack("#f4f6ff"),
    SO: pack("#8c91ad"),
    // Cream warm plate + gold rim
    D0: pack("#a6907c"),
    D1: pack("#ccb8a2"),
    D2: pack("#eadcc8"),
    D3: pack("#fcf4e6"),
    AU0: pack("#9c7026"),
    AU1: pack("#d4a43e"),
    AU2: pack("#f5d476"),
    // Pesto basil pasta
    G0: pack("#183c20"),
    G1: pack("#255e28"),
    G2: pack("#3d8732"),
    G3: pack("#69b842"),
    G4: pack("#a2de64"),
    G5: pack("#d4f59a"),
    GO: pack("#162e18"),
    // Pine nut specks
    PN: pack("#f2dc9f"),
    // Mozzarella balls
    Z0: pack("#a4a8be"),
    Z1: pack("#d2d6e6"),
    Z2: pack("#eef0f8"),
    Z3: pack("#ffffff"),
    // Cherry tomatoes
    T0: pack("#6b1220"),
    T1: pack("#a81e2a"),
    T2: pack("#e03834"),
    T3: pack("#f8684e"),
    T4: pack("#ffb296"),
    TS: pack("#ffcf6e"),
    // Basil leaf
    B0: pack("#143b1e"),
    B1: pack("#226828"),
    B2: pack("#46a234"),
    B3: pack("#7fd64c"),
    B4: pack("#c8f58e"),
    GL: pack("#fff2a8")
  };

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

  function twist(pts, w, ramp, sh) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s];
      const [x1, y1] = pts[s + 1];
      const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const cx = x0 + (x1 - x0) * t;
        const cy = y0 + (y1 - y0) * t;
        const dx = x1 - x0;
        const dy = y1 - y0;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        for (let r = -w - 0.7; r <= w + 0.7; r += 0.5) {
          const rx = Math.round(cx + nx * r);
          const ry = Math.round(cy + ny * r);
          if (Math.abs(r) > w) px(rx, ry, C.GO);
          else {
            const norm = r / w;
            let l = 0.52 - norm * 0.44;
            if (Math.abs(((s + t) * 3.5 - sh + 24) % 10 - 2) < 0.7 && norm < 0.1) l = 0.96;
            const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)));
            px(rx, ry, ramp[idx]);
          }
        }
      }
    }
  }

  function mozzarella(cx, cy, rx, ry) {
    withPart(() => {
      ell(cx, cy, rx, ry, (x, y, u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        const l = -0.45 * u - 0.55 * v + 0.7 * z;
        if (l > 0.85) return C.Z3;
        if (l > 0.58) return C.Z2;
        if (l > 0.25) return C.Z1;
        return C.Z0;
      });
      px(cx - 1, cy - 1, C.W);
    }, C.K);
  }

  function tomato(cx, cy, r, cut) {
    withPart(() => {
      ell(cx, cy, r, r - 0.5, (x, y, u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        if (cut && v > -0.25 && v < 0.55) {
          if (d < 0.55 && Math.abs(u) > 0.12 && Math.abs(u) < 0.65) {
            return Math.abs(v - 0.1) < 0.18 && Math.abs(u) > 0.25 ? C.TS : C.T1;
          }
          if (d > 0.72) return C.T2;
        }
        const l = -0.42 * u - 0.52 * v + 0.74 * z;
        if (l > 0.82) return C.T4;
        if (l > 0.58) return C.T3;
        if (l > 0.30) return C.T2;
        if (l > 0.12) return C.T1;
        return C.T0;
      });
      px(cx - Math.round(r * 0.4), cy - Math.round(r * 0.4), C.W);
    }, C.K);
  }

  function basilLeaf(cx, cy, ang, len, wid) {
    withPart(() => {
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      for (let v = -len; v <= len; v += 0.5) {
        const t = (v + len) / (2 * len);
        const w = Math.sin(Math.pow(t, 0.8) * Math.PI) * wid;
        for (let u = -w; u <= w; u += 0.5) {
          const gx = cx + u * ca - v * sa;
          const gy = cy + u * sa + v * ca;
          const vein = Math.abs(u) < 0.55 && t > 0.1 && t < 0.9;
          let col = C.B2;
          if (vein) col = C.B4;
          else if (u < -w * 0.22 && v < 2) col = C.B3;
          else if (u < -w * 0.45 && v < -1) col = C.B4;
          else if (u > w * 0.45 || v > len * 0.45) col = C.B1;
          px(gx, gy, col);
        }
      }
    }, C.B0);
  }

  function steamWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 6 + 48) % 15 >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.44 - f * Math.PI / 12 + seed * 1.9) * 1.8);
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
      const c = k === r ? C.GL : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  const ramp = [C.G0, C.G1, C.G2, C.G3, C.G4, C.G5];
  const curls = [
    [[14, 42], [24, 35], [35, 34], [46, 36], [56, 42]],
    [[16, 46], [28, 50], [42, 49], [54, 44]],
    [[18, 37], [28, 30], [43, 30], [52, 37]],
    [[21, 46], [35, 42], [49, 45]],
    [[22, 33], [33, 27], [44, 30], [48, 36]],
    [[26, 38], [36, 33], [45, 37]],
    [[20, 41], [31, 46], [43, 41]]
  ];
  const pineNuts = [[24, 37], [38, 45], [46, 38], [31, 31], [41, 33], [28, 44], [35, 40], [48, 43], [19, 44]];

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    // Plate foot
    withPart(() => {
      ell(35, 55, 19, 6, (x, y, u, v) => (v > 0.3 || u > 0.35 ? C.D0 : C.D1));
    }, C.K);

    // Scalloped warm ceramic plate
    withPart(() => {
      for (let y = 24; y <= 60; y++) {
        for (let x = 5; x <= 65; x++) {
          const u = (x - 35) / 29.2;
          const v = (y - 43) / 16.5;
          const ang = Math.atan2(v, u);
          const scallop = 1 + 0.032 * Math.cos(ang * 14);
          const d = (u * u + v * v) / (scallop * scallop);
          if (d > 1) continue;
          let col;
          if (y > 49 && v > 0.36) col = d > 0.85 ? C.D0 : C.D1;
          else if (d > 0.80 && d < 0.88) col = u < -0.1 && v < 0.1 ? C.AU2 : v > 0.35 ? C.AU0 : C.AU1;
          else if (d > 0.68) col = -0.35 * u - 0.55 * v + 0.5 > 0.65 ? C.D3 : -0.35 * u - 0.55 * v + 0.5 > 0.32 ? C.D2 : C.D1;
          else col = -0.25 * u - 0.3 * v + 0.4 > 0.5 ? C.D2 : C.D0;
          px(x, y, col);
        }
      }
    }, C.K);

    // Basil pesto pasta mound
    const sh = (f % 48) / 4.8;
    withPart(() => {
      ell(35, 41, 20, 11, C.G1);
      ell(35, 36, 15, 8.5, C.G2);
      ell(35, 31, 10, 5.5, C.G3);
      for (let i = 0; i < curls.length; i++) twist(curls[i], 2.1, ramp, sh + i * 1.4);
      for (const [nx, ny] of pineNuts) {
        px(nx, ny, C.PN);
        px(nx + 1, ny, C.AU2);
      }
    }, C.K);

    // Plump white mozzarella pearls
    mozzarella(24, 38, 4.3, 3.6);
    mozzarella(43, 42, 4.2, 3.5);
    mozzarella(34, 32, 3.9, 3.2);

    // Bright red cherry tomatoes
    tomato(45, 33, 4.3, false);
    tomato(27, 45, 4.5, true);
    tomato(39, 46, 3.6, false);

    // Pair of lively basil leaves swaying slightly on crown
    const sway = Math.sin(f * Math.PI / 24) * 0.16;
    const bob = Math.round(Math.sin(f * Math.PI / 12) * 0.6);
    basilLeaf(31, 25 + bob, -0.78 + sway, 8, 4.5);
    basilLeaf(39, 25 + bob, 0.72 + sway * 0.9, 7.5, 4.2);

    // Cozy steam wisps
    steamWisp(22, 26, 15, f, 0);
    steamWisp(36, 20, 13, f, 1);
    steamWisp(48, 27, 16, f, 2);

    glint(44, 31, f, 10);
    glint(25, 42, f, 32);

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
return food_genovese_pasta_16bit;
},
function(){
const food_cream_stew_16bit = (() => {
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
    K: pack("#251728"),
    W: pack("#fffefd"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f8aa8"),
    // White ceramic stew bowl with cobalt folk border
    P0: pack("#8993ab"),
    P1: pack("#b6bfd4"),
    P2: pack("#dce2ef"),
    P3: pack("#f5f7fc"),
    BL0: pack("#2d528f"),
    BL1: pack("#5a86c4"),
    // Creamy white stew
    S0: pack("#c4b59e"),
    S1: pack("#dfd4c0"),
    S2: pack("#f2ebde"),
    S3: pack("#fcf9f2"),
    BU0: pack("#f0cf70"),
    BU1: pack("#ffea9c"),
    // Carrot chunks
    CA0: pack("#9c3010"),
    CA1: pack("#d95918"),
    CA2: pack("#f88628"),
    CA3: pack("#ffc05c"),
    // Chicken chunks
    CH0: pack("#9c6844"),
    CH1: pack("#cc9668"),
    CH2: pack("#ecd0a8"),
    CH3: pack("#ffecd0"),
    // Broccoli florets
    BR0: pack("#183c1c"),
    BR1: pack("#2c6b26"),
    BR2: pack("#4fa134"),
    BR3: pack("#8ad456"),
    BR4: pack("#c4f08c"),
    // Potato cubes
    PT0: pack("#ab873a"),
    PT1: pack("#d6b65c"),
    PT2: pack("#f2dc88"),
    PT3: pack("#fff2ba")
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

  function broccoli(cx, cy) {
    withPart(() => {
      // Short green stem
      for (let y = 1; y <= 5; y++) {
        for (let x = -2; x <= 2; x++) {
          px(cx + x, cy + y, x < 0 ? C.BR2 : C.BR1);
        }
      }
      // Tufted emerald puffs
      const puffs = [[0, -2, 3.6, 3.2], [-3.3, 0, 3.0, 2.7], [3.3, 0, 3.0, 2.7], [-1.8, -3.5, 2.4, 2.1], [2.0, -3.2, 2.3, 2.0]];
      for (const [ox, oy, rx, ry] of puffs) {
        ell(cx + ox, cy + oy, rx, ry, (x, y, u, v, d) => {
          const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
          const bump = ((x * 7 + y * 13) & 3) === 0 ? 0.14 : 0;
          if (l + bump > 0.82) return C.BR4;
          if (l + bump > 0.56) return C.BR3;
          if (l + bump > 0.30) return C.BR2;
          if (l > 0.12) return C.BR1;
          return C.BR0;
        });
      }
    }, C.K);
  }

  function carrot(cx, cy, rx, ry) {
    withPart(() => {
      ell(cx, cy, rx, ry, (x, y, u, v, d) => {
        if (v > 0.25) return u < -0.2 ? C.CA1 : C.CA0;
        if (d < 0.28) return C.CA3;
        return u < 0 ? C.CA2 : C.CA1;
      });
      px(cx - 1, cy - 1, C.CA3);
    }, C.K);
  }

  function potato(cx, cy, rx, ry) {
    withPart(() => {
      ell(cx, cy, rx, ry, (x, y, u, v, d) => {
        const l = -0.4 * u - 0.5 * v + 0.65 * Math.sqrt(1 - d);
        if (l > 0.78) return C.PT3;
        if (l > 0.50) return C.PT2;
        if (l > 0.25) return C.PT1;
        return C.PT0;
      });
    }, C.K);
  }

  function chicken(cx, cy, rx, ry) {
    withPart(() => {
      ell(cx, cy, rx, ry, (x, y, u, v, d) => {
        const l = -0.4 * u - 0.55 * v + 0.6 * Math.sqrt(1 - d);
        const sear = d > 0.52 && v < 0.1 && u < 0.35 && ((x + y) & 1) === 0;
        if (sear) return C.CH0;
        if (l > 0.76) return C.CH3;
        if (l > 0.48) return C.CH2;
        if (l > 0.22) return C.CH1;
        return C.CH0;
      });
    }, C.K);
  }

  function steamWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 6 + 48) % 15 >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 2.2) * 1.9);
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
      const c = k === r ? C.BU1 : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    // Bowl lower body + foot ring
    withPart(() => {
      for (let y = 39; y <= 59; y++) {
        const t = (y - 39) / 20;
        const hw = Math.round(27 - Math.pow(t, 1.55) * 13);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const u = (x - 34) / hw;
          let col = C.P1;
          if (y >= 56) col = u < -0.15 ? C.P1 : C.P0;
          else if (u < -0.32) col = C.P2;
          else if (u > 0.35) col = C.P0;
          else if (dither(x, y) > 0.5 && u < 0.05) col = C.P2;
          // Blue decorative belly band
          if (y >= 48 && y <= 50 && Math.abs(u) < 0.96) {
            col = u < -0.2 ? C.BL1 : C.BL0;
          }
          px(x, y, col);
        }
      }
    }, C.K);

    // Wide flared ceramic rim
    withPart(() => {
      ell(34, 37, 28, 15.5, (x, y, u, v, d) => {
        if (d > 0.77 && d < 0.87) {
          const dot = Math.sin(Math.atan2(v, u) * 16) > 0.55;
          if (dot) return u < 0 && v < 0 ? C.BL1 : C.BL0;
        }
        if (d > 0.67) {
          const l = -0.35 * u - 0.55 * v + 0.52;
          if (l > 0.70) return C.P3;
          if (l > 0.36) return C.P2;
          return C.P1;
        }
        // Inside wall lip shadow above stew
        return v < -0.2 ? C.P0 : C.P1;
      });
    }, C.K);

    // Simmering rich white cream stew surface
    const waveA = f * Math.PI / 12;
    ell(34, 37.5, 22, 11.2, (x, y, u, v, d) => {
      const ripple = Math.sin(Math.sqrt(u * u + v * v) * 9 - waveA) * 0.08;
      const l = -0.28 * u - 0.35 * v + 0.52 + ripple + (dither(x, y) - 0.5) * 0.14;
      if (v < -0.62 && d > 0.6) return C.S0;
      if (l > 0.74) return C.S3;
      if (l > 0.42) return C.S2;
      if (l > 0.22) return C.S1;
      return C.S0;
    });

    // Butter shimmer droplets
    const bShift = Math.round(Math.sin(waveA) * 0.7);
    const butters = [[18, 37], [49, 36], [30, 44], [41, 44], [27, 30], [43, 30]];
    for (let i = 0; i < butters.length; i++) {
      const [bx, by] = butters[i];
      const ox = i % 2 === 0 ? bShift : 0;
      px(bx + ox, by, C.BU0);
      px(bx + ox + 1, by, C.BU1);
    }

    // Floating chunky stew ingredients with subtle simmering bob
    const bob1 = Math.round(Math.sin(waveA) * 0.6);
    const bob2 = Math.round(Math.sin(waveA + 2.1) * 0.6);
    const bob3 = Math.round(Math.sin(waveA + 4.2) * 0.6);

    potato(23, 33 + bob2, 4.6, 3.6);
    carrot(44, 33 + bob1, 4.5, 3.4);
    chicken(34, 32 + bob3, 5.2, 3.8);
    broccoli(27, 40 + bob1);
    carrot(41, 41 + bob2, 4.2, 3.2);
    chicken(20, 39 + bob3, 4.0, 3.0);
    broccoli(36, 39 + bob2);
    potato(47, 39 + bob1, 3.8, 3.0);

    // Rising gentle steam
    steamWisp(21, 27, 17, f, 0);
    steamWisp(34, 24, 16, f, 1);
    steamWisp(47, 27, 17, f, 2);

    // Soft bubbling pop ring on left-front cream
    const bt = f % 24;
    if (bt < 6) {
      px(31, 45, C.W);
      if (bt >= 1 && bt <= 3) { px(30, 45, C.S3); px(32, 45, C.S3); }
    }
    glint(24, 31, f, 14);
    glint(45, 32, f, 36);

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
return food_cream_stew_16bit;
},
function(){
const food_pot_au_feu_16bit = (() => {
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
    SO: pack("#8e8aa8"),
    // Matte cast-iron black Dutch oven
    I0: pack("#191522"),
    I1: pack("#2c2638"),
    I2: pack("#463e54"),
    I3: pack("#69607a"),
    I4: pack("#948ca6"),
    // Golden clear consomme soup
    S0: pack("#8c5414"),
    S1: pack("#be7e1e"),
    S2: pack("#e5ac30"),
    S3: pack("#ffd55c"),
    S4: pack("#fff0a8"),
    // Sausage
    SG0: pack("#5e2218"),
    SG1: pack("#983a24"),
    SG2: pack("#c95a38"),
    SG3: pack("#eb865c"),
    SG4: pack("#ffba94"),
    // Cabbage wedge
    CB0: pack("#2f682b"),
    CB1: pack("#5aa240"),
    CB2: pack("#94d464"),
    CB3: pack("#cef2a2"),
    // Carrot
    CA0: pack("#9e3210"),
    CA1: pack("#dc5e1c"),
    CA2: pack("#fa8c2c"),
    CA3: pack("#ffc464"),
    // Potato
    PT0: pack("#a68034"),
    PT1: pack("#d4b256"),
    PT2: pack("#f2dc86"),
    PT3: pack("#fff2bc")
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

  function handle(side) {
    withPart(() => {
      const cx = side < 0 ? 10 : 60;
      for (let y = 34; y <= 46; y++) {
        for (let x = cx - 4; x <= cx + 4; x++) {
          const u = (x - cx) / 4.2;
          const v = (y - 40) / 5.4;
          const d = u * u + v * v;
          if (d <= 1 && d >= 0.25) {
            px(x, y, v < -0.25 ? C.I3 : v < 0.25 ? C.I2 : C.I1);
          }
        }
      }
    }, C.K);
  }

  function sausage(cx, cy, ang) {
    withPart(() => {
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      for (let t = -9; t <= 9; t += 0.4) {
        const curve = Math.sin((t / 9) * 1.4) * 0.4 - (t * t) / 42;
        for (let r = -3.2; r <= 3.2; r += 0.4) {
          const gx = cx + t * ca - (r + curve) * sa;
          const gy = cy + t * sa + (r + curve) * ca;
          const endDist = Math.abs(t) > 6.5 ? (Math.abs(t) - 6.5) / 2.6 : 0;
          if (endDist * endDist + (r / 3.2) * (r / 3.2) > 1.05) continue;
          const score = Math.abs(((t + 12) % 4.5) - 2.2) < 0.45 && r < 1.8 && r > -2.5 && Math.abs(t) < 6;
          let col = C.SG2;
          if (score) col = C.SG0;
          else if (r < -1.5) col = Math.abs(t) < 5 ? C.SG4 : C.SG3;
          else if (r < -0.3) col = C.SG3;
          else if (r > 1.6) col = C.SG0;
          else if (r > 0.6) col = C.SG1;
          px(gx, gy, col);
        }
      }
    }, C.K);
  }

  function cabbage(cx, cy) {
    withPart(() => {
      ell(cx, cy, 8.2, 5.4, (x, y, u, v, d) => {
        const rib = Math.sin(u * 6 + v * 2);
        if (d > 0.80 && v < 0) return C.CB3;
        if (rib > 0.55) return C.CB3;
        if (v > 0.35) return C.CB0;
        return rib > -0.15 ? C.CB2 : C.CB1;
      });
    }, C.K);
  }

  function steamWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 15 >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.44 - f * Math.PI / 12 + seed * 2.0) * 2.0);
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

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    // Cast-iron handles
    handle(-1);
    handle(1);

    // Cast-iron round Dutch oven body
    withPart(() => {
      for (let y = 34; y <= 60; y++) {
        const t = (y - 34) / 26;
        const hw = Math.round(24.5 - Math.pow(Math.max(0, t - 0.55) / 0.45, 2) * 5.2);
        for (let x = 35 - hw; x <= 35 + hw; x++) {
          const u = (x - 35) / hw;
          let col = C.I1;
          if (y >= 57) col = C.I0;
          else if (u < -0.62 && u > -0.82 && y > 39 && y < 54) col = C.I3;
          else if (u < -0.35 && u > -0.88 && y > 37 && y < 55) col = dither(x, y) > 0.35 ? C.I2 : C.I1;
          else if (u > 0.45) col = C.I0;
          // Raised forged rim rib near bottom
          if (y === 55 && Math.abs(u) < 0.92) col = u < -0.2 ? C.I2 : C.I0;
          px(x, y, col);
        }
      }
      // Subtle rivets near handles
      px(13, 40, C.I3); px(14, 41, C.I0);
      px(57, 40, C.I3); px(56, 41, C.I0);
    }, C.K);

    // Heavy pot lip rim
    withPart(() => {
      ell(35, 34, 24.8, 12.2, (x, y, u, v, d) => {
        if (d > 0.80) {
          const l = -0.35 * u - 0.55 * v + 0.5;
          if (l > 0.72) return C.I4;
          if (l > 0.40) return C.I3;
          if (l > 0.22) return C.I2;
          return C.I1;
        }
        return C.I0;
      });
    }, C.K);

    // Golden clear consomme soup pool
    const wave = f * Math.PI / 12;
    ell(35, 34.5, 21.6, 9.8, (x, y, u, v, d) => {
      const ripple = Math.sin(Math.sqrt(u * u + v * v) * 10 - wave) * 0.1;
      const l = -0.25 * u - 0.3 * v + 0.5 + ripple + (dither(x, y) - 0.5) * 0.12;
      if (v < -0.6 && d > 0.65) return C.S0;
      if (l > 0.72) return C.S3;
      if (l > 0.45) return C.S2;
      if (l > 0.22) return C.S1;
      return C.S0;
    });

    // Ingredients bobbing gently in simmering broth
    const b1 = Math.round(Math.sin(wave) * 0.55);
    const b2 = Math.round(Math.sin(wave + 2.2) * 0.55);

    cabbage(26, 30 + b1);
    withPart(() => {
      ell(44, 30 + b2, 5.2, 3.8, (x, y, u, v, d) => {
        const l = -0.4 * u - 0.55 * v + 0.62 * Math.sqrt(1 - d);
        return l > 0.72 ? C.PT3 : l > 0.45 ? C.PT2 : l > 0.22 ? C.PT1 : C.PT0;
      });
    }, C.K);
    withPart(() => {
      ell(48, 36 + b1, 4.4, 3.4, (x, y, u, v) => (v > 0.25 ? C.CA0 : u < 0 ? C.CA3 : C.CA2));
    }, C.K);
    withPart(() => {
      ell(21, 37 + b2, 4.6, 3.4, (x, y, u, v) => (v > 0.2 ? C.CA1 : u < 0 ? C.CA2 : C.CA1));
    }, C.K);
    sausage(34, 36 + b1, -0.22);
    sausage(38, 31 + b2, 0.35);

    // Floating oil sheen drops
    px(17, 34, C.S4); px(18, 34, C.S3);
    px(52, 34, C.S4);
    px(29, 41, C.S4); px(30, 41, C.S3);

    // Rising parsley herb specks + shimmer
    px(31, 33 + b1, C.CB2); px(42, 39 + b2, C.CB2);

    // Rising cozy steam wisps
    steamWisp(23, 25, 16, f, 0);
    steamWisp(35, 22, 15, f, 1);
    steamWisp(48, 25, 17, f, 2);

    // Broth shimmer sparkle
    glint(27, 29, f, 8);
    glint(36, 35, f, 30);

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
return food_pot_au_feu_16bit;
},
function(){
const food_menchi_katsu_16bit = (() => {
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
    K: pack("#251728"),
    W: pack("#fffefd"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f8aa8"),
    // Plate sage-cream ceramic
    P0: pack("#899890"),
    P1: pack("#b6c4bc"),
    P2: pack("#dce6df"),
    P3: pack("#f4f8f5"),
    PR: pack("#527564"),
    // Shredded cabbage
    CB0: pack("#245222"),
    CB1: pack("#478532"),
    CB2: pack("#82c44c"),
    CB3: pack("#c8ed8e"),
    CB4: pack("#e8f8c4"),
    // Crispy golden panko crust
    CR0: pack("#692c0c"),
    CR1: pack("#a64e16"),
    CR2: pack("#d97e24"),
    CR3: pack("#f5b442"),
    CR4: pack("#ffe082"),
    // Juicy meat interior
    M0: pack("#421918"),
    M1: pack("#6e2e24"),
    M2: pack("#9c4836"),
    M3: pack("#c46a4e"),
    ON: pack("#f0dfc8"),
    // Glistening meat juice
    J0: pack("#a84c14"),
    J1: pack("#e68c28"),
    J2: pack("#ffd262"),
    J3: pack("#fff4ba")
  };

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

  function hash(x, y) {
    return ((x * 37 + y * 91 + (x ^ y) * 17) & 255) / 255;
  }

  function crumbColor(x, y, l) {
    const h = hash(x, y);
    const v = l + (h - 0.5) * 0.42;
    if (v > 0.80) return C.CR4;
    if (v > 0.58) return C.CR3;
    if (v > 0.36) return C.CR2;
    if (v > 0.16) return C.CR1;
    return C.CR0;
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
      const c = k === r ? C.J2 : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    // Plate foot
    withPart(() => {
      ell(34, 54, 18, 5, (x, y, u, v) => (v > 0.25 || u > 0.3 ? C.P0 : C.P1));
    }, C.K);

    // Oval diner plate
    withPart(() => {
      ell(34, 44, 28, 13.5, (x, y, u, v, d) => {
        if (y > 49 && v > 0.35) return d > 0.85 ? C.P0 : C.P1;
        if (d > 0.82 && d < 0.90) return C.PR;
        if (d > 0.68) return -0.35 * u - 0.5 * v + 0.5 > 0.65 ? C.P3 : C.P2;
        return -0.25 * u - 0.3 * v + 0.4 > 0.5 ? C.P2 : C.P0;
      });
    }, C.K);

    // Fluffy shredded green cabbage pile on left (delicate lacy ribbons)
    withPart(() => {
      const strands = [
        [10, 39, 25, 31], [11, 35, 26, 28], [13, 42, 27, 34],
        [10, 32, 22, 36], [14, 30, 27, 39], [16, 41, 28, 36],
        [12, 37, 25, 42], [17, 28, 28, 32], [12, 43, 22, 39]
      ];
      ell(19, 37, 10.2, 8.2, (x, y, u, v, d) => {
        const h = hash(x, y);
        if (d > 0.78 && h > 0.45) return 0;
        if (v > 0.4) return C.CB0;
        return h > 0.52 ? C.CB2 : C.CB1;
      });
      for (let i = 0; i < strands.length; i++) {
        const [x0, y0, x1, y1] = strands[i];
        const steps = 14;
        for (let k = 0; k <= steps; k++) {
          const t = k / steps;
          const sx = x0 + (x1 - x0) * t;
          const sy = y0 + (y1 - y0) * t + Math.sin(t * 6.5 + i * 1.4) * 1.8;
          px(sx, sy, k > 3 && k < 12 ? (i % 2 ? C.CB4 : C.CB3) : C.CB2);
          px(sx, sy + 1, C.CB1);
        }
      }
    }, C.K);

    // Back half of menchi katsu
    withPart(() => {
      ell(42, 34, 12.5, 10.5, (x, y, u, v, d) => {
        if (d > 0.80 && hash(x * 2, y) > 0.65) return 0;
        const l = -0.35 * u - 0.55 * v + 0.55 * Math.sqrt(1 - d);
        return crumbColor(x, y, l);
      });
    }, C.K);

    // Front half leaning forward showing juicy cut cross-section!
    withPart(() => {
      // Golden fried outer shell dome
      ell(33, 41, 13.5, 11.5, (x, y, u, v, d) => {
        if (d > 0.84 && hash(x + 5, y * 2) > 0.62) return 0;
        const l = -0.38 * u - 0.58 * v + 0.58 * Math.sqrt(1 - d);
        return crumbColor(x, y, l);
      });
      // Thick crunchy cut-face rim ellipse -> rich juicy meat interior
      ell(31, 42, 10.6, 8.6, (x, y, u, v, d) => {
        if (d > 0.72) {
          return crumbColor(x, y, 0.78 - v * 0.3);
        }
        const h = hash(x, y);
        const l = -0.32 * u - 0.38 * v + 0.58;
        // Onion & savory fat marbling specks inside juicy patty
        if (h > 0.88 && d < 0.62) return C.ON;
        if (h > 0.79 && h <= 0.85 && v < 0.2) return C.J2;
        if (h < 0.19) return C.M0;
        if (l > 0.66) return C.M3;
        if (l > 0.40) return C.M2;
        return C.M1;
      });
    }, C.K);

    // Overflowing savory meat juice pool on plate below front half
    const pulse = (f % 24) / 24;
    const poolRx = 7.5 + Math.sin(pulse * Math.PI * 2) * 0.8;
    ell(31, 50, poolRx, 2.2, (x, y, u, v) => {
      if (v < -0.3 && u < 0.2) return C.J2;
      return u < 0.3 ? C.J1 : C.J0;
    });

    // Animated glistening juice drip sliding down cut face
    const dripY = 41 + Math.floor((f % 24) / 4);
    px(28, dripY, C.J2);
    px(28, dripY + 1, C.J1);
    px(27, Math.max(40, dripY - 1), C.J3);
    const drip2Y = 40 + Math.floor(((f + 12) % 24) / 4);
    px(35, drip2Y, C.J2);
    px(35, drip2Y + 1, C.J1);

    // Steam rising from hot cut menchi katsu
    steamWisp(28, 28, 16, f, 0);
    steamWisp(38, 25, 14, f, 1);
    steamWisp(48, 27, 15, f, 2);

    // Sparkles on juicy cross-section & crisp crust
    glint(32, 41, f, 4);
    glint(44, 30, f, 22);
    glint(29, 50, f, 36);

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
return food_menchi_katsu_16bit;
},
function(){
const food_ham_katsu_16bit = (() => {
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
    K: pack("#251728"),
    W: pack("#fffefd"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f8aa8"),
    // Plate cool porcelain with dark indigo rim
    P0: pack("#8f9ab0"),
    P1: pack("#bbc5d8"),
    P2: pack("#dfe6f2"),
    P3: pack("#f6f8fd"),
    PR: pack("#3d5885"),
    // Shredded cabbage tuft
    CB0: pack("#245222"),
    CB1: pack("#4a8a34"),
    CB2: pack("#84c64c"),
    CB3: pack("#c8ed8e"),
    CB4: pack("#e8f8c8"),
    // Golden crispy panko breading
    CR0: pack("#692a0c"),
    CR1: pack("#a64c16"),
    CR2: pack("#db8026"),
    CR3: pack("#f7b848"),
    CR4: pack("#ffe28c"),
    // Thick juicy pink ham slice interior
    H0: pack("#8c263e"),
    H1: pack("#c4425e"),
    H2: pack("#ec6e84"),
    H3: pack("#ff9db0"),
    H4: pack("#ffc8d2"),
    HF: pack("#ffe6ea"),
    GL: pack("#fff0a8")
  };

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

  function hash(x, y) {
    return ((x * 41 + y * 83 + (x ^ y) * 19) & 255) / 255;
  }

  function panko(x, y, l) {
    const v = l + (hash(x, y) - 0.5) * 0.44;
    if (v > 0.80) return C.CR4;
    if (v > 0.58) return C.CR3;
    if (v > 0.35) return C.CR2;
    if (v > 0.16) return C.CR1;
    return C.CR0;
  }

  function drawSlab(cx, cy, tilt, showCut, shX) {
    withPart(() => {
      const ca = Math.cos(tilt);
      const sa = Math.sin(tilt);
      for (let v = -11; v <= 11; v += 0.5) {
        for (let u = -15; u <= 15; u += 0.5) {
          const rx = Math.abs(u) / 15;
          const ry = Math.abs(v) / 11;
          const corner = Math.max(0, rx - 0.65) ** 2 + Math.max(0, ry - 0.62) ** 2;
          const edgeNoise = (hash(Math.round(u + 30), Math.round(v + 30)) - 0.5) * 0.06;
          if (rx > 1.0 + edgeNoise || ry > 1.0 + edgeNoise || corner > 0.14) continue;
          const gx = cx + u * ca - v * sa;
          const gy = cy + u * sa + v * ca;
          if (showCut) {
            // Thick golden panko frame surrounding a super thick pink ham slab!
            if (Math.abs(v) > 5.8 || Math.abs(u) > 12.2) {
              const l = 0.55 - v / 22 - u / 50;
              px(gx, gy, panko(Math.round(gx), Math.round(gy), l));
            } else {
              // Juicy thick pink ham interior with faint marbling & sweeping sheen
              const distBand = Math.abs(u - shX);
              let col = C.H2;
              if (v < -4.2 || v > 4.2) col = v < 0 ? C.H3 : C.H1;
              if (Math.abs(u) > 10.6) col = u < 0 ? C.H1 : C.H0;
              if (Math.abs(Math.sin(u * 0.55 + v * 0.4) + v * 0.12) < 0.14 && Math.abs(u) < 9) col = C.H4;
              if (distBand < 1.8 && Math.abs(v) < 4.5) col = distBand < 0.9 ? C.HF : C.H4;
              px(gx, gy, col);
            }
          } else {
            const l = 0.56 - v / 20 - u / 42;
            px(gx, gy, panko(Math.round(gx), Math.round(gy), l));
          }
        }
      }
      // Subtle crust seam separating ham core
      if (showCut) {
        for (let u = -12; u <= 12; u += 0.5) {
          for (const v of [-5.8, 5.8]) {
            const gx = cx + u * ca - v * sa;
            const gy = cy + u * sa + v * ca;
            px(gx, gy, v < 0 ? C.CR0 : C.CR1);
          }
        }
      }
    }, C.K);
  }

  function steamWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 6 + 48) % 15 >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 2.1) * 1.9);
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
      const c = k === r ? C.GL : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    // Plate foot
    withPart(() => {
      ell(34, 54, 18, 5, (x, y, u, v) => (v > 0.25 || u > 0.3 ? C.P0 : C.P1));
    }, C.K);

    // Oval white plate with navy border
    withPart(() => {
      ell(34, 44, 28, 13.5, (x, y, u, v, d) => {
        if (y > 49 && v > 0.35) return d > 0.85 ? C.P0 : C.P1;
        if (d > 0.82 && d < 0.90) return C.PR;
        if (d > 0.68) return -0.35 * u - 0.5 * v + 0.5 > 0.65 ? C.P3 : C.P2;
        return -0.25 * u - 0.3 * v + 0.4 > 0.5 ? C.P2 : C.P0;
      });
    }, C.K);

    // Fluffy shredded green cabbage mound tucked at left (airy curly ribbons)
    withPart(() => {
      const ribbons = [
        [9, 39, 24, 31], [10, 35, 25, 28], [12, 42, 26, 35],
        [9, 32, 21, 37], [13, 30, 26, 39], [15, 41, 27, 36],
        [11, 38, 23, 42], [16, 28, 27, 33]
      ];
      ell(18, 37, 9.6, 7.8, (x, y, u, v, d) => {
        const h = hash(x, y);
        if (d > 0.78 && h > 0.44) return 0;
        if (v > 0.4) return C.CB0;
        return h > 0.5 ? C.CB2 : C.CB1;
      });
      for (let i = 0; i < ribbons.length; i++) {
        const [x0, y0, x1, y1] = ribbons[i];
        for (let k = 0; k <= 14; k++) {
          const t = k / 14;
          const sx = x0 + (x1 - x0) * t;
          const sy = y0 + (y1 - y0) * t + Math.sin(t * 6.2 + i * 1.5) * 1.8;
          px(sx, sy, k > 3 && k < 12 ? (i % 2 ? C.CB4 : C.CB3) : C.CB2);
          px(sx, sy + 1, C.CB1);
        }
      }
    }, C.K);

    // Sweeping gloss across thick pink ham slice
    const shX = ((f % 36) / 36) * 34 - 17;

    // Back fried ham katsu piece leaning slightly upright
    drawSlab(41, 34, 0.22, false, shX);
    // Front thick-cut ham katsu piece displaying glorious thick pink cross-section
    drawSlab(36, 42, -0.09, true, shX);

    // Warm freshly fried steam wisps
    steamWisp(28, 28, 16, f, 0);
    steamWisp(39, 24, 15, f, 1);
    steamWisp(49, 27, 16, f, 2);

    // Sparkling crisp crust & juicy ham glints
    glint(30, 41, f, 6);
    glint(45, 32, f, 22);
    glint(40, 46, f, 36);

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
return food_ham_katsu_16bit;
},
function(){
const food_jam_bread_16bit = (() => {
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
    // Golden glazed sweet bun crust
    B0: pack("#692e10"),
    B1: pack("#9c4c1c"),
    B2: pack("#d47e2a"),
    B3: pack("#f2ad48"),
    B4: pack("#ffd87c"),
    B5: pack("#fff0c0"),
    // Soft fluffy pale bread crumb interior
    CR0: pack("#bf915c"),
    CR1: pack("#dec08c"),
    CR2: pack("#f4e2b8"),
    CR3: pack("#fff7de"),
    // Jewel-like ruby strawberry jam
    J0: pack("#52081b"),
    J1: pack("#961230"),
    J2: pack("#d62642"),
    J3: pack("#fa5666"),
    J4: pack("#ff9ca4"),
    JS: pack("#ffe69c"),
    GL: pack("#fff2ba")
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

  function hash(x, y) {
    return ((x * 37 + y * 83 + (x ^ y) * 19) & 255) / 255;
  }

  function bunHalf(cx, cy, side, tilt) {
    // side = -1 (left plump dome faces left, torn pale crumb faces center/right)
    // side = +1 (right plump dome faces right, torn pale crumb faces center/left)
    withPart(() => {
      const ca = Math.cos(tilt);
      const sa = Math.sin(tilt);
      for (let v = -18; v <= 18; v += 0.4) {
        for (let u = -19; u <= 19; u += 0.4) {
          // Local coord where o >= 0 is OUTSIDE golden dome, o < 0 is INNER torn face!
          const o = u * side;
          // Soft fluffy torn edge contour along center
          const tear = Math.sin(v * 0.55) * 1.1;
          if (o < -4.5 + tear) continue;
          // Plump rounded bun dome silhouette extending outward to o = 18.5
          const rx = 18.5;
          const ry = v < 0 ? 17.5 : 14.5;
          const du = (o + 2.5) / rx;
          const dv = v / ry;
          if (du * du + dv * dv > 1.0) continue;

          const gx = cx + u * ca - v * sa;
          const gy = cy + u * sa + v * ca;

          if (o < 2.2 + tear) {
            // Fluffy pale pillowy torn bread face!
            const pore = hash(Math.round(u + 40), Math.round(v + 40)) < 0.14;
            let col = C.CR2;
            if (pore) col = C.CR0;
            else if (v < -6 && o < 0.5) col = C.CR3;
            else if (v > 7 || o < -2.2 + tear) col = C.CR1;
            px(gx, gy, col);
          } else {
            // Warm golden glazed dome crust
            const z = Math.sqrt(Math.max(0, 1 - (du * du + dv * dv) * 0.72));
            const l = -0.35 * (u / 18) - 0.58 * (v / 17) + 0.58 * z + (dither(Math.round(gx), Math.round(gy)) - 0.5) * 0.12;
            let col = C.B2;
            if (v > 9.5) col = C.B0;
            else if (l > 0.90) col = C.B5;
            else if (l > 0.72) col = C.B4;
            else if (l > 0.50) col = C.B3;
            else if (l > 0.28) col = C.B2;
            else col = C.B1;
            // Baker's crisp curved sheen patch on upper outer dome
            if (side < 0 && o > 7 && o < 13 && v < -4 && v > -11) col = C.B5;
            if (side > 0 && o > 4 && o < 9 && v < -5 && v > -11) col = C.B4;
            px(gx, gy, col);
          }
        }
      }
      // Subtle lower toasted crust rim line around outer bottom
      for (let o = 1; o <= 15; o += 0.5) {
        const du = (o + 2.5) / 18.5;
        if (du >= 1) continue;
        const v = Math.sqrt(1 - du * du) * 13.8;
        const u = o * side;
        px(cx + u * ca - v * sa, cy + u * sa + v * ca, C.B0);
      }
    }, C.K);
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
    const open = Math.sin(ph) * 0.05;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const cy = 36 + bob;

    // Back bun base bridging behind jam so halves feel connected & plump
    withPart(() => {
      ell(34, cy - 2, 16, 12, (x, y, u, v) => (v < -0.2 ? C.CR3 : v > 0.3 ? C.CR0 : C.CR1));
    }, C.K);

    // Rich ruby-red strawberry jam mound tucked inside split bun!
    const sh = Math.sin(ph) * 1.4;
    withPart(() => {
      ell(34, cy + 2, 11.8, 10.6, (x, y, u, v, d) => {
        const l = -0.35 * u - 0.55 * v + 0.62 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.80) return C.J4;
        if (l > 0.54) return C.J3;
        if (l > 0.28) return C.J2;
        if (l > 0.14) return C.J1;
        return C.J0;
      });
      // Glossy jam ooze lip spilling gracefully downward between the halves
      ell(34, cy + 11, 5.8, 4.8 + (Math.sin(ph) + 1) * 0.4, (x, y, u, v, d) => {
        if (v > 0.55) return C.J0;
        const l = -0.38 * u - 0.45 * v + 0.55 * Math.sqrt(Math.max(0, 1 - d));
        return l > 0.72 ? C.J3 : l > 0.38 ? C.J2 : C.J1;
      });
    }, C.J0);

    // Two unmistakable plump rounded golden bun halves hugging the jam!
    bunHalf(24, cy, -1, -(0.22 + open));
    bunHalf(44, cy, 1, 0.22 + open);

    // Bring glossy ruby jam center & drip slightly forward overlapping inner torn lips
    withPart(() => {
      ell(34, cy + 3, 9.6, 8.6, (x, y, u, v, d) => {
        const fold = Math.sin(u * 4.5 + v * 3.0) * 0.07;
        const l = -0.35 * u - 0.55 * v + 0.60 * Math.sqrt(Math.max(0, 1 - d)) + fold;
        if (l > 0.82) return C.J4;
        if (l > 0.55) return C.J3;
        if (l > 0.28) return C.J2;
        if (l > 0.12) return C.J1;
        return C.J0;
      });
      ell(34, cy + 11, 4.4, 4.2 + (Math.sin(ph) + 1) * 0.35, (x, y, u, v) => (v > 0.5 ? C.J0 : u < -0.1 ? C.J3 : C.J2));
      // Glossy specular highlight bar moving smoothly on jam
      const hx = Math.round(31 + sh);
      px(hx, cy - 2, C.W); px(hx + 1, cy - 2, C.W);
      px(hx - 1, cy - 1, C.W); px(hx, cy - 1, C.J4);
      px(33, cy + 10, C.W); px(33, cy + 11, C.J4);
      // Tiny golden strawberry seeds
      for (const [sx, sy] of [[30, 3], [38, 1], [35, 7], [29, 7], [39, 5], [35, -2]]) {
        px(sx, cy + sy, C.JS);
      }
    }, C.J0);

    glint(30, cy - 2, f, 4);
    glint(39, cy + 5, f, 26);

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
return food_jam_bread_16bit;
},
function(){
const food_raisin_bread_16bit = (() => {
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
    K: pack("#251728"),
    W: pack("#fffefd"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f8aa8"),
    // Golden fluffy baked roll crust
    B0: pack("#693010"),
    B1: pack("#9e4e1a"),
    B2: pack("#d47e2c"),
    B3: pack("#f2b250"),
    B4: pack("#ffda88"),
    B5: pack("#fff0c0"),
    // Soft pale golden baked skirt
    CR0: pack("#b88042"),
    CR1: pack("#dfb068"),
    CR2: pack("#f5d490"),
    // Plump sweet black-purple raisins
    R0: pack("#1a0e24"),
    R1: pack("#321a42"),
    R2: pack("#542f6a"),
    R3: pack("#85529e"),
    R4: pack("#be8cd4"),
    GL: pack("#fff2bc")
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

  function raisin(cx, cy, rx, ry) {
    // Dimpled baked pocket ring around embedded raisin
    ell(cx, cy + 0.5, rx + 1.2, ry + 1.1, C.B0);
    withPart(() => {
      ell(cx, cy, rx, ry, (x, y, u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        const l = -0.42 * u - 0.55 * v + 0.72 * z;
        // Subtle raisin wrinkle crease
        const crease = Math.abs(u * 0.8 + v * 0.3) < 0.14 && d < 0.5;
        if (crease) return C.R0;
        if (l > 0.85) return C.R4;
        if (l > 0.60) return C.R3;
        if (l > 0.34) return C.R2;
        if (l > 0.14) return C.R1;
        return C.R0;
      });
      px(cx - 1, cy - 1, C.W);
    }, C.R0);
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
      const c = k === r ? C.GL : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  const raisins = [
    [22, 34, 3.1, 2.5],
    [35, 31, 3.3, 2.4],
    [46, 35, 3.0, 2.5],
    [27, 42, 3.4, 2.6],
    [40, 41, 3.3, 2.5],
    [16, 42, 2.5, 2.2],
    [51, 42, 2.6, 2.1],
    [33, 47, 3.0, 2.3],
    [29, 34, 2.6, 2.1],
    [43, 31, 2.4, 2.0]
  ];

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    const bob = Math.round(Math.sin((f * Math.PI * 2) / 48) * 0.7);
    const cy = 41 + bob;

    // Warm plump round raisin roll dome + soft pale lower skirt
    withPart(() => {
      ell(34, cy + 4, 25.5, 13.8, (x, y, u, v, d) => {
        if (v < -0.12) return C.B2;
        if (v > 0.72) return C.B1;
        const l = -0.3 * u + 0.52;
        if (v > 0.22) return l + dither(x, y) * 0.12 > 0.50 ? C.CR2 : C.CR1;
        return l > 0.55 ? C.CR1 : C.CR0;
      });
      // Main tall golden buttered top dome
      ell(34, cy - 3, 24.5, 15.5, (x, y, u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        const swirl = Math.sin(Math.atan2(v, u) * 2 + Math.sqrt(d) * 5.2);
        const l = -0.38 * u - 0.55 * v + 0.65 * z + swirl * 0.04;
        const val = l + (dither(x, y) - 0.5) * 0.12;
        if (val > 0.90) return C.B5;
        if (val > 0.72) return C.B4;
        if (val > 0.50) return C.B3;
        if (val > 0.28) return C.B2;
        if (val > 0.14) return C.B1;
        return C.B0;
      });
      // Soft spiral roll crease line across crown
      for (let i = 0; i < 42; i++) {
        const t = i / 41;
        const ang = t * Math.PI * 1.9 - 0.6;
        const rad = 3.5 + t * 14.5;
        const gx = 34 + Math.cos(ang) * rad * 1.15;
        const gy = cy - 5 + Math.sin(ang) * rad * 0.58;
        px(gx, gy, C.B1);
        px(gx, gy + 1, C.B4);
      }
      // Glossy oval baker sheen
      ell(23, cy - 10, 5.5, 2.2, C.B5);
    }, C.K);

    // Embedded sweet dark-purple raisins
    for (const [rx, ry, rw, rh] of raisins) {
      raisin(rx, ry + bob, rw, rh);
    }

    // Soft steam wisps curling above fresh baked roll
    steamWisp(23, 24, 17, f, 0);
    steamWisp(35, 21, 15, f, 1);
    steamWisp(46, 25, 16, f, 2);

    // Sparkles on glossy raisins and warm golden dome
    glint(21, 33 + bob, f, 8);
    glint(35, 30 + bob, f, 28);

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
return food_raisin_bread_16bit;
},
function(){
const food_cheese_bread_16bit = (() => {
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
    K: pack("#251728"),
    W: pack("#fffefd"),
    ST: pack("#f4f6ff"),
    SO: pack("#8f8aa8"),
    // Fluffy soft white bakery bread
    B0: pack("#a68a6e"),
    B1: pack("#ccbaa0"),
    B2: pack("#eadec9"),
    B3: pack("#f9f3e8"),
    B4: pack("#fffdf7"),
    BT: pack("#c9985a"),
    // Melted & golden-toasted cheddar cheese
    C0: pack("#85300c"),
    C1: pack("#bd5412"),
    C2: pack("#e88418"),
    C3: pack("#ffba2c"),
    C4: pack("#ffe064"),
    C5: pack("#fff6a8"),
    GL: pack("#fff4ba")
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
      if ((k - Math.floor(f / 2) + seed * 6 + 48) % 15 >= 9) continue;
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
      const c = k === r ? C.GL : C.W;
      sparks.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  const blisters = [
    [23, 33, 3.6, 2.2],
    [39, 32, 4.1, 2.4],
    [31, 39, 3.5, 2.1],
    [45, 39, 3.0, 2.0],
    [19, 39, 2.5, 1.8]
  ];

  function render(f) {
    base.fill(0);
    mist.fill(0);
    sparks.length = 0;

    // Soft pillowy white rounded bakery loaf
    withPart(() => {
      // Base rounded rectangle body in 3/4 view
      for (let y = 32; y <= 58; y++) {
        const t = (y - 32) / 26;
        const hw = Math.round(24.5 + Math.sin(t * Math.PI) * 2.2 - (t > 0.72 ? (t - 0.72) * 16 : 0));
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const u = (x - 34) / hw;
          let col = C.B2;
          if (y >= 55) col = u < -0.15 ? C.BT : C.B0;
          else if (u < -0.45 && y < 52) col = C.B3;
          else if (u < -0.78) col = C.B4;
          else if (u > 0.45) col = dither(x, y) > 0.45 ? C.B1 : C.B0;
          else if (dither(x, y) > 0.55 && u < 0.05) col = C.B3;
          // Soft fluffy fold crease shadow near mid-belly
          if (y === 48 && Math.abs(u) < 0.85) col = C.B1;
          px(x, y, col);
        }
      }
      // Pillow top rounded crown
      ell(34, 36, 25, 11.5, (x, y, u, v) => (v < -0.25 && u < 0 ? C.B4 : C.B3));
    }, C.K);

    // Rich melted cheddar blanket dripping organically down sides
    const sh = ((f % 36) / 36) * 44 - 22;
    withPart(() => {
      // Main melted top layer
      ell(34, 35, 24.5, 10.6, (x, y, u, v, d) => {
        const sheen = Math.abs(u * 20 - sh + v * 5) < 2.2;
        if (sheen && d < 0.78) return C.C5;
        const l = -0.35 * u - 0.52 * v + 0.55;
        if (l > 0.74) return C.C4;
        if (l > 0.44) return C.C3;
        if (l > 0.22) return C.C2;
        return C.C1;
      });
      // Thick scalloped cheese drips cascading onto the fluffy white sides
      const drips = [
        [15, 41, 3.2, 5.2],
        [21, 44, 3.5, 6.2],
        [29, 43, 4.1, 4.5],
        [37, 46, 3.8, 6.8],
        [45, 44, 3.6, 5.4],
        [52, 41, 3.0, 4.4]
      ];
      for (const [dx, dy, rx, ry] of drips) {
        ell(dx, dy, rx, ry, (x, y, u, v, d) => {
          if (v > 0.65) return C.C1;
          if (u < -0.2 && d < 0.72) return C.C4;
          return u < 0.35 ? C.C3 : C.C2;
        });
        px(dx - 1, dy + Math.round(ry * 0.4), C.C5);
      }
      // Toasted amber-brown blister spots on melted cheddar
      for (const [bx, by, rx, ry] of blisters) {
        ell(bx, by, rx, ry, (x, y, u, v, d) => {
          if (d < 0.28) return C.C0;
          if (d < 0.62) return C.C1;
          return C.C2;
        });
      }
      // Bright oval cheese specular highlight
      ell(27, 29, 4.5, 1.5, C.C5);
    }, C.C0);

    // Subtle rising steam from freshly baked toasted cheese
    steamWisp(22, 24, 16, f, 0);
    steamWisp(34, 21, 15, f, 1);
    steamWisp(46, 24, 17, f, 2);

    // Crisp glints on glossy melted cheddar
    glint(28, 30, f, 4);
    glint(38, 46, f, 26);
    glint(44, 33, f, 38);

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
return food_cheese_bread_16bit;
},
function(){
const food_choco_chip_cookie_16bit = (() => {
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
    // Baked golden-amber artisanal cookie dough
    D0: pack("#5c2a0f"),
    D1: pack("#944d1e"),
    D2: pack("#cc7e2e"),
    D3: pack("#edb154"),
    D4: pack("#ffda82"),
    D5: pack("#fff0ba"),
    // Chunky glossy dark chocolate chips
    C0: pack("#1a0c12"),
    C1: pack("#331715"),
    C2: pack("#5a291f"),
    C3: pack("#874632"),
    C4: pack("#bf7858"),
    GL: pack("#fff2c0")
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    cur[y * S + x] = c;
  }

  function hash(x, y) {
    return ((x * 37 + y * 79 + (x ^ y) * 23) & 255) / 255;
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

  function chocoChip(cx, cy, rx, ry, ang, glintOn) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    // Warm recessed shadow crater around baked chip
    for (let v = -ry - 1.5; v <= ry + 2; v += 0.5) {
      for (let u = -rx - 1.5; u <= rx + 1.5; u += 0.5) {
        if ((u / (rx + 1.1)) ** 2 + ((v - 0.5) / (ry + 1.1)) ** 2 <= 1) {
          px(cx + u * ca - v * sa, cy + u * sa + v * ca, C.D1);
        }
      }
    }
    withPart(() => {
      for (let v = -ry - 1; v <= ry + 1; v += 0.45) {
        for (let u = -rx - 1; u <= rx + 1; u += 0.45) {
          // Slightly rounded triangular/faceted chunk shape!
          const wScale = 1.0 - Math.max(0, -v / ry) * 0.25;
          const nu = u / (rx * wScale);
          const nv = v / ry;
          if (nu * nu + nv * nv > 1.0) continue;
          const gx = cx + u * ca - v * sa;
          const gy = cy + u * sa + v * ca;
          const l = -0.45 * nu - 0.55 * nv + 0.58;
          let col = C.C1;
          if (l > 0.86) col = glintOn ? C.C4 : C.C3;
          else if (l > 0.56) col = C.C3;
          else if (l > 0.28) col = C.C2;
          else if (l > 0.14) col = C.C1;
          else col = C.C0;
          px(gx, gy, col);
        }
      }
      px(cx - 1, cy - 1, glintOn ? C.W : C.C4);
    }, C.C0);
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

  // Varied chip sizes, organic positions, angles for hand-baked look
  const chips = [
    [-12, -6, 3.8, 2.7, -0.35],
    [1, -10, 3.3, 2.5, 0.25],
    [13, -5, 3.9, 2.8, 0.55],
    [-15, 4, 3.0, 2.3, -0.6],
    [-2, -1, 4.4, 3.1, -0.12],
    [11, 5, 3.6, 2.6, 0.3],
    [-7, 10, 3.7, 2.5, 0.15],
    [4, 10, 2.9, 2.2, -0.4]
  ];

  function render(f) {
    base.fill(0);
    sparks.length = 0;

    const ph = (f * Math.PI * 2) / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const tilt = Math.sin(ph) * 0.07;
    const cx = 34;
    const cy = 32 + bob;

    // Smooth round plump 3/4 tilted golden cookie (never boxy!)
    withPart(() => {
      // Thick baked bottom rim edge (gives real 3D height)
      for (let y = cy - 18; y <= cy + 26; y++) {
        for (let x = cx - 28; x <= cx + 28; x++) {
          const u = (x - cx) / 25.5;
          const v = (y - (cy + 5.5)) / 18.8;
          const ang = Math.atan2(v, u) + tilt;
          const bump = 1 + 0.025 * Math.cos(ang * 6 + 0.4) + 0.018 * Math.sin(ang * 11);
          if (u * u + v * v <= bump * bump) {
            const h = hash(x, y);
            px(x, y, v > 0.55 || h < 0.28 ? C.D0 : C.D1);
          }
        }
      }
      // Golden top surface dome
      for (let y = cy - 22; y <= cy + 22; y++) {
        for (let x = cx - 28; x <= cx + 28; x++) {
          const u = (x - cx) / 25.5;
          const v = (y - cy) / 18.8;
          const ang = Math.atan2(v, u) + tilt;
          const bump = 1 + 0.025 * Math.cos(ang * 6 + 0.4) + 0.018 * Math.sin(ang * 11);
          const d = (u * u + v * v) / (bump * bump);
          if (d > 1) continue;
          const h = hash(x, y);
          const rim = d > 0.72 ? (d - 0.72) * 1.25 : 0;
          const l = -0.32 * u - 0.45 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d)) - rim + (h - 0.5) * 0.19;
          // Crisp radial baked crack fissures
          const crack = Math.abs(Math.sin(ang * 4.0 + Math.sqrt(d) * 3.8)) < 0.055 && d > 0.30 && d < 0.85;
          if (crack) {
            px(x, y, C.D1);
            continue;
          }
          let col = C.D3;
          if (l > 0.80) col = C.D5;
          else if (l > 0.56) col = C.D4;
          else if (l > 0.34) col = C.D3;
          else if (l > 0.15) col = C.D2;
          else col = C.D1;
          px(x, y, col);
        }
      }
    }, C.K);

    // Glossy varied chocolate chunks rotating gently with cookie
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    const shineIdx = Math.floor((f % 48) / 6);
    for (let i = 0; i < chips.length; i++) {
      const [ox, oy, rx, ry, ang] = chips[i];
      const gx = cx + ox * ca - oy * sa;
      const gy = cy + ox * sa + oy * ca * 0.94;
      chocoChip(gx, gy, rx, ry, ang + tilt, i === shineIdx);
    }

    // Playful tiny golden crumbs nestled cleanly below right edge
    withPart(() => {
      px(45, 58, C.D3); px(46, 58, C.D2); px(46, 57, C.D4);
      px(52, 56, C.D2); px(53, 56, C.D1);
      px(19, 57, C.D2); px(20, 57, C.D1);
    }, C.K);

    glint(Math.round(cx - 2), Math.round(cy - 2), f, 8);
    glint(Math.round(cx + 12), Math.round(cy - 6), f, 26);
    glint(Math.round(cx + 10), Math.round(cy + 6), f, 40);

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
return food_choco_chip_cookie_16bit;
}
]);
