window.pixelBatch("9541-16bit",[
function(){
const veh_bullet_train_white_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const dst = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let buf = main;

  const HEX = {
    K: "#251728",
    W: "#ffffff",
    WH: "#f4f8ff",
    WM: "#d9e4f5",
    WS: "#b0c3e0",
    WD: "#7f96bd",
    B1: "#6fb3ff",
    B2: "#2c7be5",
    B3: "#144ba8",
    B4: "#0b2e6e",
    G1: "#a6e1ff",
    G2: "#3b82b8",
    G3: "#1c365c",
    G4: "#0d1a30",
    M1: "#c6d0de",
    M2: "#818ea6",
    M3: "#4c5870",
    M4: "#2d3547",
    Y1: "#fff6b3",
    Y2: "#ffd147",
    R1: "#ff6b6b",
    S1: "#e6f4ff",
    S2: "#9ad1ff"
  };
  const C = {};
  for (const k in HEX) {
    const v = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | ((v >> 16) & 255)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function withOutline(drawFn, edge = C.K) {
    layer.fill(0);
    const prev = buf;
    buf = layer;
    drawFn();
    buf = prev;
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = edge;
        }
      }
    }
  }
  function sparkle(x, y, r, col) {
    if (r < 0) return;
    px(x, y, C.W);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? col : C.W;
      px(x - k, y, cc); px(x + k, y, cc); px(x, y - k, cc); px(x, y + k, cc);
    }
  }

  function render(f) {
    // Smooth high-speed micro vibration and diagonal gleam
    const vib = [0, 0, 1, 0, 0, 0, -1, 0, 0, 1, 0, 0][f % 12];
    const bob = vib === -1 && (f % 24 < 12) ? 0 : (vib > 0 ? 1 : 0);
    const sweep = -18 + (f % 24) * 4.5;

    // Speed streaks behind and under the train (background-free)
    const streaks = [
      { y: 20 + bob, x0: 44, len: 14, off: (f * 5) % 24, col: C.S1 },
      { y: 25 + bob, x0: 49, len: 10, off: (f * 6 + 9) % 22, col: C.S2 },
      { y: 49, x0: 10, len: 16, off: (f * 7) % 34, col: C.S1 },
      { y: 52, x0: 26, len: 18, off: (f * 8 + 13) % 36, col: C.S2 },
      { y: 55, x0: 14, len: 13, off: (f * 7 + 5) % 32, col: C.S1 }
    ];
    for (const s of streaks) {
      const sx = s.x0 + ((s.off) % 18) - 6;
      const ex = Math.min(62, sx + s.len);
      if (ex > sx) {
        seg(Math.max(4, sx), s.y, ex, s.y, s.col, 1);
      }
    }

    // Track rail sliver directly under wheels for crisp grounding
    withOutline(() => {
      rect(10, 47, 51, 2, C.M3);
      rect(10, 46, 51, 1, C.M1);
      const tieShift = (f * 4) % 8;
      for (let x = 12 + tieShift; x < 59; x += 8) {
        rect(x, 49, 4, 2, C.M4);
        rect(x, 49, 2, 1, C.M3);
      }
    }, C.K);

    // Pantograph on rear roof
    withOutline(() => {
      seg(45, 22 + bob, 49, 17 + bob, C.M2, 1);
      seg(53, 22 + bob, 49, 17 + bob, C.M3, 1);
      seg(43, 16 + bob, 55, 16 + bob, C.M1, 1);
      seg(44, 15 + bob, 54, 15 + bob, C.M2, 1);
    }, C.K);
    if (f % 16 === 4 || f % 16 === 5) {
      sparkle(49, 15 + bob, f % 16 === 4 ? 2 : 1, C.Y2);
    }

    // Main streamlined Shinkansen body + wheels
    withOutline(() => {
      // Undercarriage dark skirt and bogie wheels
      rect(22, 42 + bob, 37, 4, C.M4);
      rect(22, 42 + bob, 37, 1, C.M3);
      for (const wx of [27, 33, 47, 53]) {
        ell(wx, 45 + bob, 2.5, 2.5, (x, y, u, v) => (u * u + v * v < 0.25 ? C.M1 : C.M3));
      }

      // Main fuselage hull (facing left-down, sleek aerodynamic nose)
      const hull = [
        [6, 39 + bob],
        [7, 36 + bob],
        [11, 32 + bob],
        [18, 28 + bob],
        [25, 24 + bob],
        [33, 22 + bob],
        [59, 22 + bob],
        [60, 24 + bob],
        [60, 40 + bob],
        [58, 42 + bob],
        [12, 43 + bob],
        [7, 41 + bob]
      ];
      poly(hull, (x, y) => {
        const dy = y - bob;
        // Top highlight crest
        if (dy <= 24) return C.W;
        if (dy <= 26) return C.WH;
        if (dy <= 31) return C.WH;
        if (dy <= 34) return C.WM;
        if (dy <= 38) return C.WS;
        return C.WD;
      });

      // Aerodynamic sloped hood & nose contour
      for (let x = 7; x < 31; x++) {
        const topY = Math.round(37 - (x - 7) * 0.62) + bob;
        px(x, topY, C.W);
        px(x, topY + 1, C.W);
      }
      seg(30, 23 + bob, 58, 23 + bob, C.W, 1);
      seg(29, 24 + bob, 58, 24 + bob, C.W, 1);

      // Iconic cobalt-blue Shinkansen stripes curving along hull and nose
      for (let x = 10; x < 60; x++) {
        const yBase = x < 24 ? 39 - (24 - x) * 0.08 : 37;
        const sy = Math.round(yBase) + bob;
        if (x >= 12) {
          px(x, sy - 4, C.B2);
          px(x, sy - 3, C.B3);
        }
        if (x >= 9) {
          px(x, sy, C.B1);
          px(x, sy + 1, C.B2);
          px(x, sy + 2, C.B3);
        }
      }
      // Curved nose stripe sweep
      seg(9, 39 + bob, 20, 34 + bob, C.B2, 1);
      seg(11, 39 + bob, 22, 34 + bob, C.B3, 1);
      seg(10, 41 + bob, 59, 41 + bob, C.B4, 1);

      // Roof AC fairing
      rect(34, 21 + bob, 10, 2, C.WM);
      rect(35, 21 + bob, 8, 1, C.W);

      // Slanted dark blue-glass cockpit canopy
      const cockpit = [
        [18, 28 + bob],
        [24, 25 + bob],
        [29, 25 + bob],
        [28, 29 + bob],
        [20, 30 + bob]
      ];
      poly(cockpit, (x, y) => {
        const dy = y - bob;
        if (x + dy === 48 || x + dy === 49) return C.G1;
        if (dy <= 27) return C.G2;
        return C.G3;
      });
      seg(19, 30 + bob, 28, 29 + bob, C.G4, 1);

      // Neat row of passenger windows
      for (const wx of [34, 39, 44, 49, 54]) {
        rect(wx, 28 + bob, 4, 4, C.G4);
        rect(wx, 28 + bob, 3, 3, C.G3);
        px(wx, 28 + bob, C.G2);
        px(wx + 1, 28 + bob, C.G1);
        px(wx, 29 + bob, C.G1);
        px(wx + 2, 30 + bob, C.G2);
      }

      // Door seam lines
      seg(31, 25 + bob, 31, 41 + bob, C.WS, 1);
      seg(32, 25 + bob, 32, 41 + bob, C.WH, 1);
      seg(58, 24 + bob, 58, 40 + bob, C.WS, 1);

      // Diagonal nose seam & bright headlights
      seg(10, 37 + bob, 14, 35 + bob, C.WD, 1);
      rect(13, 36 + bob, 2, 2, C.Y1);
      px(13, 36 + bob, C.W);
      px(14, 37 + bob, C.Y2);
      px(8, 38 + bob, C.Y2);

      // Nose coupler cap
      rect(7, 39 + bob, 2, 2, C.WS);
      px(7, 40 + bob, C.WD);

      // Animated bright light band sweeping diagonally across white hull
      for (let y = 23 + bob; y <= 40 + bob; y++) {
        for (let dx = 0; dx < 4; dx++) {
          const sx = Math.round(sweep + (y - 23) * 0.55 + dx);
          if (sx >= 14 && sx <= 58) {
            const cur = layer[y * N + sx];
            if (cur === C.WH || cur === C.WM || cur === C.WS) {
              layer[y * N + sx] = dx === 1 || dx === 2 ? C.W : C.WH;
            } else if (cur === C.B2) {
              layer[y * N + sx] = C.B1;
            } else if (cur === C.G3) {
              layer[y * N + sx] = C.G1;
            }
          }
        }
      }
    }, C.K);

    // Subtle headlight twinkle on alternating frames
    if (f % 12 < 6) {
      px(11, 37 + bob, C.Y1);
      px(12, 36 + bob, C.W);
    }
    if (f % 24 >= 8 && f % 24 < 14) {
      sparkle(25, 25 + bob, f % 24 < 11 ? 2 : 1, C.G1);
    }
    // Crisp trailing air glint behind tail
    const trailX = 59 - (f % 12);
    if (trailX >= 52 && trailX <= 61) {
      px(trailX, 23 + bob, C.S1);
      px(trailX + 1, 23 + bob, C.W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    buf = main;
    render(f);
    dst.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_bullet_train_white_16bit;
},
function(){
const veh_cruise_ship_mini_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const dst = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let buf = main;

  const HEX = {
    K: "#251728",
    W: "#ffffff",
    WH: "#f4f8ff",
    WM: "#d9e3f2",
    WS: "#aec0de",
    WD: "#7f95bd",
    R1: "#ff725e",
    R2: "#e03a32",
    R3: "#a31e24",
    Y1: "#ffe87a",
    Y2: "#f5b038",
    O1: "#ff9b54",
    O2: "#d96528",
    N1: "#4f6d9e",
    N2: "#284170",
    N3: "#18284a",
    G1: "#a8e6ff",
    G2: "#4ca6d9",
    G3: "#205582",
    S1: "#7be3ff",
    S2: "#33a1e6",
    S3: "#1e6ec4",
    S4: "#15468f",
    C1: "#eef5ff",
    C2: "#cbd9f0",
    C3: "#9ab0d4"
  };
  const C = {};
  for (const k in HEX) {
    const v = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | ((v >> 16) & 255)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function withOutline(drawFn, edge = C.K) {
    layer.fill(0);
    const prev = buf;
    buf = layer;
    drawFn();
    buf = prev;
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = edge;
        }
      }
    }
  }

  function render(f) {
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 1.1);
    const bob2 = Math.round(Math.sin(t + 0.8) * 1.0);

    // Rising puffy white smoke balls from the red funnel
    withOutline(() => {
      for (let k = 0; k < 4; k++) {
        const p = ((f / 48) + k / 4) % 1;
        const sx = 39 + p * 19;
        const sy = 20 + bob - p * 14 - Math.sin(p * Math.PI) * 2;
        const rad = p < 0.72 ? (2.2 + p * 2.8) : (4.2 * (1 - (p - 0.72) / 0.28) + 1.0);
        if (rad >= 1.2) {
          ell(sx, sy, rad, rad * 0.86, (x, y, u, v) => {
            if (u + v > 0.55) return C.C3;
            if (u + v > 0.05) return C.C2;
            if (u < -0.25 && v < -0.2) return C.W;
            return C.C1;
          });
        }
      }
    }, C.N2);

    // Back ocean ribbon crest behind hull
    withOutline(() => {
      const wavePts = [];
      for (let x = 7; x <= 60; x++) {
        const wy = 44 + Math.sin(x * 0.35 + t * 2) * 1.4;
        wavePts.push([x, wy]);
      }
      wavePts.push([60, 52], [7, 52]);
      poly(wavePts, (x, y) => (y < 46 ? C.S2 : C.S3));
    }, C.K);

    // Cruise ship superstructure & red funnels
    withOutline(() => {
      // Main tall iconic red funnel
      poly([[34, 21 + bob], [41, 21 + bob], [43, 30 + bob], [33, 30 + bob]], (x, y) => {
        if (y <= 22 + bob) return C.N3;
        if (y === 23 + bob) return C.N2;
        if (y === 24 + bob) return C.W;
        if (y === 25 + bob) return C.Y2;
        if (x < 36) return C.R1;
        if (x < 40) return C.R2;
        return C.R3;
      });
      // Small secondary vent funnel
      poly([[46, 25 + bob], [50, 25 + bob], [51, 30 + bob], [45, 30 + bob]], (x, y) => {
        if (y <= 26 + bob) return C.N3;
        return x < 48 ? C.R1 : C.R3;
      });

      // Radar mast at front bridge
      seg(24, 23 + bob, 24, 30 + bob, C.WS);
      seg(21, 26 + bob, 27, 26 + bob, C.WH);
      px(24, 22 + bob, C.R2);

      // Upper bridge deck
      poly([[19, 30 + bob], [49, 30 + bob], [51, 34 + bob], [16, 34 + bob]], (x, y) => {
        if (y === 30 + bob) return C.W;
        if (x < 24) return C.WH;
        return y < 33 + bob ? C.WM : C.WS;
      });
      // Blue bridge glass windows
      for (let x = 20; x <= 31; x += 3) {
        rect(x, 31 + bob, 2, 2, C.G3);
        px(x, 31 + bob, C.G1);
      }
      for (let x = 35; x <= 46; x += 4) {
        rect(x, 31 + bob, 2, 2, C.G2);
        px(x, 31 + bob, C.G1);
      }

      // Middle promenade deck
      poly([[14, 34 + bob], [54, 34 + bob], [56, 39 + bob], [12, 39 + bob]], (x, y) => {
        if (y === 34 + bob) return C.W;
        if (y === 35 + bob) return C.WH;
        if (y <= 37 + bob) return C.WM;
        return C.WS;
      });
      // Tiny cabin windows on mid deck
      for (let x = 16; x <= 51; x += 4) {
        rect(x, 36 + bob, 2, 2, C.N2);
        px(x, 36 + bob, C.G1);
      }
      // Cute orange lifeboat pods
      for (const lx of [28, 39]) {
        rect(lx, 38 + bob, 5, 2, C.O1);
        px(lx, 38 + bob, C.Y1);
        px(lx + 4, 39 + bob, C.O2);
      }

      // Flared luxury white hull
      const hull = [
        [7, 39 + bob],
        [58, 39 + bob],
        [56, 48 + bob],
        [12, 49 + bob],
        [10, 44 + bob]
      ];
      poly(hull, (x, y) => {
        const dy = y - bob;
        if (dy === 39) return C.W;
        if (dy <= 42) return x > 44 ? C.WM : C.WH;
        if (dy <= 44) return x > 40 ? C.WS : C.WM;
        if (dy === 45) return C.N2;
        if (dy === 46) return C.R2;
        return C.R3;
      });
      // Bow highlight edge
      seg(8, 40 + bob, 12, 47 + bob, C.W);
      // Red waterline stripe shading
      seg(12, 47 + bob, 55, 46 + bob, C.R3);
      // Gold bow anchor crest
      px(12, 41 + bob, C.Y1);
      px(13, 42 + bob, C.Y2);

      // Cute rows of round portholes along hull
      for (let x = 17; x <= 51; x += 5) {
        rect(x, 41 + bob, 2, 2, C.N3);
        px(x, 41 + bob, C.G1);
      }
      for (let x = 20; x <= 48; x += 5) {
        px(x, 44 + bob, C.N3);
        px(x + 1, 44 + bob, C.G2);
      }
    }, C.K);

    // Foreground sculpting blue ocean waves with white sliding foam
    withOutline(() => {
      const top = [];
      const bot = [];
      for (let x = 5; x <= 62; x++) {
        const wy = 47 + Math.sin(x * 0.3 + t * 2) * 1.5 + Math.cos(x * 0.14 - t * 2) * 0.8;
        top.push([x, wy]);
      }
      for (let x = 62; x >= 5; x--) {
        const edge = Math.abs(x - 33.5) / 28.5;
        const by = 57 - edge * edge * 5.2 + Math.sin(x * 0.25 + t * 2) * 0.8;
        bot.push([x, by]);
      }
      poly(top.concat(bot), (x, y) => {
        const wy = 47 + Math.sin(x * 0.3 + t * 2) * 1.5 + Math.cos(x * 0.14 - t * 2) * 0.8;
        if (y <= wy + 1.1) return ((x + Math.floor(f / 3)) % 6 < 4) ? C.W : C.S1;
        if (y <= wy + 3.2) return C.S1;
        if (y <= wy + 5.8) return C.S2;
        if (y <= wy + 8.4) return C.S3;
        return C.S4;
      });
      // Sliding crisp wave shine dashes
      for (let k = 0; k < 5; k++) {
        const wx = 10 + ((k * 11 + f * 1.1) % 48);
        const wy = 51 + (k % 2) * 2;
        seg(wx, wy, wx + 4, wy, k % 2 ? C.W : C.S1);
      }
      // Bow splash crest
      const sp = 1 + bob2;
      px(7, 45 + sp, C.W);
      px(8, 44 + sp, C.W);
      px(9, 46 + sp, C.S1);
      px(6, 46, C.W);
    }, C.K);

    // Subtle tiny sea sparkle near front bow
    if (f % 16 < 6) {
      px(10, 52, C.W);
      px(9, 52, C.S1);
      px(11, 52, C.S1);
      px(10, 51, C.S1);
    }
    if (f % 24 >= 12 && f % 24 < 18) {
      px(52, 50, C.W);
      px(51, 50, C.S1);
      px(53, 50, C.S1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    buf = main;
    render(f);
    dst.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_cruise_ship_mini_16bit;
},
function(){
const veh_yellow_submarine_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const dst = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let buf = main;

  const HEX = {
    K: "#251728",
    W: "#ffffff",
    Y1: "#fff6a8",
    Y2: "#ffdf40",
    Y3: "#f5b618",
    Y4: "#cc7f10",
    Y5: "#8c4a0d",
    R1: "#ff6e59",
    R2: "#d93829",
    R3: "#8f1d1f",
    B1: "#a6eaff",
    B2: "#4cb8e8",
    B3: "#1f68a6",
    B4: "#113763",
    M1: "#d6e2f0",
    M2: "#8fa2ba",
    M3: "#53657d",
    M4: "#2f3c4f",
    BR1: "#ffd88a",
    BR2: "#c98b34",
    BR3: "#7d4f16",
    U1: "#eefbff",
    U2: "#9ee5ff"
  };
  const C = {};
  for (const k in HEX) {
    const v = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | ((v >> 16) & 255)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function withOutline(drawFn, edge = C.K) {
    layer.fill(0);
    const prev = buf;
    buf = layer;
    drawFn();
    buf = prev;
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = edge;
        }
      }
    }
  }

  function render(f) {
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 2.1);

    // Rising crisp white & cyan bubbles drifting upward from propeller and hatch
    withOutline(() => {
      for (let k = 0; k < 6; k++) {
        const p = ((f / 48) + k / 6) % 1;
        const bx = 54 + Math.sin(p * Math.PI * 3 + k) * 3.2 + (k % 2 ? 2 : -1);
        const by = 40 + bob - p * 30;
        const br = k % 3 === 0 ? 2.6 : 1.7;
        if (by > 7 && by < 52) {
          ell(bx, by, br, br, (x, y, u, v) => {
            if (u < -0.15 && v < -0.15) return C.W;
            if (u * u + v * v < 0.52) return C.U1;
            return C.U2;
          });
        }
      }
      // Small secondary bubble from tower top
      const p2 = ((f / 48) + 0.35) % 1;
      const b2x = 34 + Math.sin(p2 * 6) * 2.2;
      const b2y = 15 + bob - p2 * 8;
      if (b2y > 6) ell(b2x, b2y, 1.5, 1.5, (x, y, u, v) => (u < 0 && v < 0 ? C.W : C.U2));
    }, C.B3);

    // Spinning stern brass propeller blades behind tail cone
    withOutline(() => {
      const spin = f % 8;
      const h1 = Math.max(1.5, Math.abs(Math.sin((spin / 8) * Math.PI * 2)) * 7.5 + 1.5);
      const h2 = Math.max(1.5, Math.abs(Math.cos((spin / 8) * Math.PI * 2)) * 7.5 + 1.5);
      ell(59, 39 + bob - h1 * 0.85, 2.0, h1 * 0.72, (x, y, u) => (u < -0.2 ? C.BR1 : C.BR2));
      ell(59, 39 + bob + h1 * 0.85, 2.0, h1 * 0.72, (x, y, u) => (u < 0 ? C.BR2 : C.BR3));
      if (h2 > 3) {
        rect(58, Math.round(39 + bob - 1), 3, 2, C.BR1);
      }
      // Propeller shaft hub
      rect(53, 37 + bob, 6, 4, C.M3);
      rect(53, 37 + bob, 5, 1, C.M1);
      ell(59, 39 + bob, 2.2, 2.2, C.BR2);
      px(58, 38 + bob, C.BR1);
    }, C.K);

    // Rear stabilizing vertical & horizontal tail fins
    withOutline(() => {
      poly([[46, 30 + bob], [53, 27 + bob], [55, 36 + bob], [48, 36 + bob]], (x, y) => {
        if (x < 50 && y < 32 + bob) return C.R1;
        return y > 33 + bob ? C.R3 : C.R2;
      });
      poly([[47, 42 + bob], [55, 42 + bob], [53, 49 + bob], [46, 46 + bob]], (x, y) => {
        return y < 44 + bob ? C.R2 : C.R3;
      });
    }, C.K);

    // Conning tower & brass periscope
    withOutline(() => {
      // Periscope curved pipe & lens box
      rect(29, 10 + bob, 3, 12, C.M2);
      rect(29, 10 + bob, 1, 12, C.M1);
      rect(23, 10 + bob, 9, 4, C.M3);
      rect(24, 10 + bob, 7, 1, C.M1);
      // Glowing glass lens on front of periscope
      rect(22, 10 + bob, 2, 4, C.B2);
      px(22, 10 + bob, C.B1);
      px(22, 11 + bob, C.W);

      // Cute dome hatch & snorkel tube
      rect(34, 18 + bob, 3, 4, C.BR2);
      px(34, 18 + bob, C.BR1);

      // Rounded yellow conning tower
      poly([[22, 28 + bob], [24, 21 + bob], [38, 21 + bob], [41, 28 + bob]], (x, y) => {
        if (y <= 22 + bob) return C.Y1;
        if (x < 29) return C.Y2;
        if (x < 35) return C.Y3;
        return C.Y4;
      });
      // Red racing band on tower
      seg(24, 24 + bob, 39, 24 + bob, C.R2);
      seg(24, 25 + bob, 38, 25 + bob, C.R3);
      // Small bridge porthole on tower
      rect(26, 22 + bob, 4, 2, C.B3);
      px(26, 22 + bob, C.B1);
    }, C.K);

    // Main plump yellow submarine hull
    withOutline(() => {
      ell(31, 39 + bob, 24, 12.5, (x, y, u, v) => {
        // Taper rear cone slightly
        const lit = -0.35 * u - 0.68 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Red belly keel band
        if (v > 0.62) return lit > 0.25 ? C.R2 : C.R3;
        if (v > 0.5 && u < 0.7) return C.R1;
        // Metal seam collar stripe
        if (u > 0.52 && u < 0.62) return v < 0 ? C.M1 : C.M3;
        if (lit > 0.85) return C.Y1;
        if (lit > 0.58) return C.Y2;
        if (lit > 0.30) return C.Y3;
        if (lit > 0.08) return C.Y4;
        return C.Y5;
      });

      // Cute bright nose headlamp on far left
      rect(6, 36 + bob, 3, 4, C.M3);
      rect(5, 36 + bob, 2, 4, C.Y1);
      px(5, 37 + bob, C.W);

      // Horizontal steel riveted belt line
      for (let x = 11; x <= 51; x++) {
        px(x, 42 + bob, C.Y4);
        if (x % 4 === 0) px(x, 42 + bob, C.Y5);
        if (x % 4 === 1) px(x, 41 + bob, C.Y1);
      }

      // 3 crisp circular brass-rimmed portholes
      const ports = [
        { cx: 19, cy: 36 + bob, r: 4.1 },
        { cx: 31, cy: 36 + bob, r: 4.1 },
        { cx: 42, cy: 36 + bob, r: 3.3 }
      ];
      for (const p of ports) {
        ell(p.cx, p.cy, p.r + 1.2, p.r + 1.2, (x, y, u, v) => {
          return -u - v > 0.2 ? C.BR1 : (u + v > 0.6 ? C.BR3 : C.BR2);
        });
        ell(p.cx, p.cy, p.r - 0.1, p.r - 0.1, (x, y, u, v) => {
          const gl = ((f / 2) % 22) - 8;
          if (Math.abs((x - p.cx) + (y - p.cy) - gl) < 0.9 && u + v < 0.6) return C.W;
          if (u < -0.15 && v < -0.15) return C.B1;
          if (u + v < 0.35) return C.B2;
          if (u + v < 0.9) return C.B3;
          return C.B4;
        });
        px(p.cx - 1, p.cy - 1, C.W);
      }

      // Side diving fin (foreground)
      poly([[27, 45 + bob], [39, 45 + bob], [36, 49 + bob], [29, 49 + bob]], (x, y) => {
        if (y === 45 + bob) return C.R1;
        return y === 46 + bob ? C.R2 : C.R3;
      });
    }, C.K);

    // Subtle glint twinkle on periscope lens
    if (f % 16 < 5) {
      px(21, 10 + bob, C.W);
      px(22, 9 + bob, C.B1);
      px(22, 11 + bob, C.W);
    }
    // Crisp specular stripe glint on yellow bow
    if (f % 24 < 12) {
      px(17, 29 + bob, C.W);
      px(18, 29 + bob, C.W);
      px(16, 30 + bob, C.Y1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    buf = main;
    render(f);
    dst.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_yellow_submarine_16bit;
},
function(){
const veh_camping_van_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const dst = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let buf = main;

  const HEX = {
    K: "#251728",
    W: "#ffffff",
    C1: "#fff8e8",
    C2: "#f5e3be",
    C3: "#d9be8d",
    C4: "#ad8f61",
    B1: "#9ae3fa",
    B2: "#4ebee6",
    B3: "#288bb8",
    B4: "#1c5a80",
    G1: "#ccefff",
    G2: "#6cbde0",
    G3: "#2b618a",
    G4: "#183754",
    M1: "#e6edf5",
    M2: "#a4b3c4",
    M3: "#5c6c82",
    T1: "#4a4459",
    T2: "#2c2838",
    O1: "#ff8c5a",
    O2: "#d9502e",
    O3: "#8f2c20",
    Y1: "#fff4a3",
    Y2: "#ffca3a",
    BR1: "#d49a6a",
    BR2: "#9e6338",
    BR3: "#63381d",
    GN1: "#8ee089",
    GN2: "#3ca65e"
  };
  const C = {};
  for (const k in HEX) {
    const v = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | ((v >> 16) & 255)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function withOutline(drawFn, edge = C.K) {
    layer.fill(0);
    const prev = buf;
    buf = layer;
    drawFn();
    buf = prev;
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = edge;
        }
      }
    }
  }

  function render(f) {
    // Cheerful toko-toko bounce synchronized to wheel spin
    const bounce = [0, 0, -1, -1, 0, 1][f % 6];
    const lugBounce = [0, 0, 0, -1, -1, 0][(f + 5) % 6];
    const spin = f % 8;

    // Cute exhaust puffs behind right tailpipe
    withOutline(() => {
      for (let k = 0; k < 2; k++) {
        const p = ((f / 24) + k * 0.5) % 1;
        const px0 = 56 + p * 6;
        const py0 = 49 - p * 5;
        const r = p < 0.65 ? (1.4 + p * 2.1) : (2.8 * (1 - (p - 0.65) / 0.35) + 0.8);
        if (r >= 1.1 && px0 < 62) {
          ell(px0, py0, r, r * 0.9, (x, y, u, v) => (u + v > 0.35 ? C.M2 : C.W));
        }
      }
    }, C.M3);

    // Subtle ground shadow bar under van wheels
    ell(33, 55, 22, 2.2, (x, y, u) => (Math.abs(u) < 0.72 ? C.T2 : C.M3));

    // Roof luggage rack & camping gear
    withOutline(() => {
      // Wooden rack rails
      rect(24, 21 + bounce, 26, 2, C.BR2);
      seg(24, 21 + bounce, 50, 21 + bounce, C.BR1);
      for (const rx of [25, 36, 48]) rect(rx, 22 + bounce, 2, 3, C.M3);

      // Tan retro suitcase
      rect(29, 15 + lugBounce, 11, 6, C.BR2);
      rect(29, 15 + lugBounce, 11, 1, C.BR1);
      rect(31, 15 + lugBounce, 1, 6, C.BR3);
      rect(37, 15 + lugBounce, 1, 6, C.BR3);
      rect(33, 13 + lugBounce, 3, 2, C.BR3);
      px(34, 13 + lugBounce, C.BR1);

      // Rolled terracotta sleeping mat
      rect(40, 16 + lugBounce, 9, 5, C.O2);
      rect(40, 16 + lugBounce, 9, 1, C.O1);
      ell(48, 18.5 + lugBounce, 1.8, 2.5, (x, y, u, v) => (u * u + v * v < 0.25 ? C.O3 : C.O1));
      seg(42, 16 + lugBounce, 42, 20 + lugBounce, C.C2);

      // Small mint tarp roll at front
      rect(24, 17 + lugBounce, 5, 4, C.GN2);
      rect(24, 17 + lugBounce, 5, 1, C.GN1);
      px(26, 17 + lugBounce, C.C2);
    }, C.K);

    // Main retro camper van body (facing front-left 3/4 view)
    withOutline(() => {
      const body = [
        [10, 41 + bounce],
        [12, 31 + bounce],
        [16, 25 + bounce],
        [20, 24 + bounce],
        [52, 24 + bounce],
        [56, 26 + bounce],
        [57, 36 + bounce],
        [57, 48 + bounce],
        [54, 50 + bounce],
        [11, 50 + bounce],
        [9, 48 + bounce]
      ];
      poly(body, (x, y) => {
        const dy = y - bounce;
        // Upper cream half
        if (dy <= 26) return x > 45 ? C.C2 : C.C1;
        if (dy <= 36) return x > 48 ? C.C3 : (x < 21 ? C.C1 : C.C2);
        // Chrome belt divider
        if (dy === 37) return C.W;
        if (dy === 38) return C.M2;
        // Lower sky-blue half
        if (dy <= 43) return x < 21 ? C.B1 : (x > 49 ? C.B3 : C.B2);
        if (dy <= 47) return x < 19 ? C.B2 : (x > 46 ? C.B4 : C.B3);
        return C.B4;
      });

      // Retro V-chevron dip on front cream nose
      poly([[9, 37 + bounce], [17, 37 + bounce], [13, 44 + bounce]], C.C1);
      seg(10, 38 + bounce, 13, 43 + bounce, C.C2);
      // Chrome round emblem on nose
      ell(13, 39 + bounce, 2.2, 2.2, C.M1);
      px(13, 39 + bounce, C.B3);

      // Front wide rounded windshield
      const ws = [[11, 29 + bounce], [19, 28 + bounce], [19, 35 + bounce], [11, 35 + bounce]];
      poly(ws, (x, y) => {
        const dy = y - bounce;
        if (x + dy === 45 || x + dy === 46) return C.W;
        if (x + dy === 44) return C.G1;
        return dy < 32 ? C.G2 : C.G3;
      });
      // Center split bar & tiny wipers
      seg(14, 28 + bounce, 14, 35 + bounce, C.M3);
      seg(11, 35 + bounce, 13, 33 + bounce, C.T2);
      seg(16, 35 + bounce, 18, 33 + bounce, C.T2);

      // Side passenger windows with cozy warm curtains peeking inside
      const sideWins = [
        { x: 23, w: 9 },
        { x: 34, w: 9 },
        { x: 45, w: 8 }
      ];
      for (let idx = 0; idx < sideWins.length; idx++) {
        const sw = sideWins[idx];
        rect(sw.x, 28 + bounce, sw.w, 7, C.G4);
        rect(sw.x + 1, 29 + bounce, sw.w - 2, 5, C.G3);
        px(sw.x + 1, 29 + bounce, C.G1);
        px(sw.x + 2, 29 + bounce, C.G2);
        px(sw.x + 1, 30 + bounce, C.G1);
        if (idx === 1 || idx === 2) {
          // Cute orange-cream curtain tucked at edge
          rect(sw.x + sw.w - 3, 29 + bounce, 2, 5, C.O1);
          px(sw.x + sw.w - 3, 30 + bounce, C.C1);
        }
      }

      // Door panel seam & silver handle
      seg(32, 39 + bounce, 32, 48 + bounce, C.B4);
      rect(29, 39 + bounce, 2, 1, C.M1);

      // Rear tail light glint
      rect(55, 43 + bounce, 2, 3, C.O2);
      px(55, 43 + bounce, C.O1);

      // Classic round headlight & amber blinker
      ell(10, 44 + bounce, 2.3, 2.3, (x, y, u, v) => (u + v < -0.1 ? C.W : C.Y1));
      px(10, 45 + bounce, C.Y2);
      rect(16, 42 + bounce, 2, 2, C.O1);
      px(16, 42 + bounce, C.Y1);

      // Front chrome bumper
      rect(8, 47 + bounce, 9, 3, C.M1);
      rect(8, 49 + bounce, 9, 1, C.M3);
      // Rear bumper tip
      rect(55, 47 + bounce, 3, 3, C.M2);
      px(55, 47 + bounce, C.M1);

      // Wheel arch dark cutouts
      ell(23, 49 + bounce, 6.2, 5.2, C.K);
      ell(47, 49 + bounce, 6.2, 5.2, C.K);
    }, C.K);

    // Chunky rotating wheels with shiny silver hubcaps
    for (const wx of [23, 47]) {
      withOutline(() => {
        ell(wx, 50, 4.8, 4.8, (x, y, u, v) => (u + v < -0.2 ? C.T1 : C.T2));
        ell(wx, 50, 2.6, 2.6, (x, y, u, v) => {
          const ang = Math.atan2(v, u) + (spin / 8) * Math.PI * 2;
          if (Math.cos(ang * 2) > 0.55) return C.W;
          return u + v < 0 ? C.M1 : C.M3;
        });
        px(wx, 50, C.M2);
      }, C.K);
    }

    // Small warm headlight sparkle pulse
    if (f % 12 < 5) {
      px(6, 44 + bounce, C.Y1);
      px(7, 43 + bounce, C.W);
      px(7, 45 + bounce, C.Y2);
    }
    // Roof glint
    if (f % 24 >= 4 && f % 24 < 10) {
      px(18, 25 + bounce, C.W);
      px(19, 25 + bounce, C.W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    buf = main;
    render(f);
    dst.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_camping_van_16bit;
},
function(){
const veh_wooden_wagon_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const dst = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let buf = main;

  const HEX = {
    K: "#251728",
    W: "#ffffff",
    CV1: "#fffaf0",
    CV2: "#f0e3cc",
    CV3: "#d4c09e",
    CV4: "#ab9473",
    CV5: "#7a6449",
    WD1: "#d6965c",
    WD2: "#b06e3a",
    WD3: "#824923",
    WD4: "#592f17",
    WD5: "#3b1d0f",
    IR1: "#8b98a8",
    IR2: "#505a6b",
    IR3: "#2f3542",
    Y1: "#fff5a8",
    Y2: "#ffbe3b",
    O1: "#e67e22",
    D1: "#d9c2a3",
    D2: "#ab8f6d"
  };
  const C = {};
  for (const k in HEX) {
    const v = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | ((v >> 16) & 255)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function withOutline(drawFn, edge = C.K) {
    layer.fill(0);
    const prev = buf;
    buf = layer;
    drawFn();
    buf = prev;
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = edge;
        }
      }
    }
  }

  function drawWheel(cx, cy, r, ang) {
    // Wooden rim with outer iron tire ring & rotating spokes
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist <= r && dist >= r - 2.3) {
          if (dist >= r - 0.9) px(x, y, dx + dy < 0 ? C.IR1 : C.IR3);
          else px(x, y, dx + dy < 0 ? C.WD1 : (dx + dy > r * 0.5 ? C.WD4 : C.WD2));
        }
      }
    }
    const spokes = 6;
    for (let s = 0; s < spokes; s++) {
      const a = ang + (s * Math.PI * 2) / spokes;
      seg(cx, cy, cx + Math.cos(a) * (r - 1.5), cy + Math.sin(a) * (r - 1.5), s % 2 ? C.WD2 : C.WD3);
    }
    // Center iron hub
    ell(cx, cy, 2.2, 2.2, (x, y, u, v) => (u + v < -0.1 ? C.WD1 : C.IR2));
    px(cx, cy, C.IR1);
  }

  function render(f) {
    const t = (f / 48) * Math.PI * 2;
    const sway = Math.round(Math.sin(t * 2) * 0.8);
    const clothSway = Math.round(Math.sin(t * 2 - 0.9) * 1.1);
    const ang = -t; // Slow rolling counter-clockwise (moving left)

    // Subtle ground dust puffs trailing behind rear wheel
    withOutline(() => {
      for (let k = 0; k < 2; k++) {
        const p = ((f / 48) + k * 0.5) % 1;
        const dx = 55 + p * 6;
        const dy = 53 - p * 3;
        const dr = p < 0.6 ? (1.2 + p * 1.8) : (2.2 * (1 - (p - 0.6) / 0.4) + 0.6);
        if (dr >= 1.1 && dx < 62) {
          ell(dx, dy, dr, dr * 0.8, (x, y, u, v) => (u + v > 0.2 ? C.D2 : C.D1));
        }
      }
    }, C.WD4);

    // Subtle ground shadow ellipse under wagon
    ell(36, 56, 20, 2.0, C.WD5);

    // Far-side wheels peeking softly behind undercarriage
    withOutline(() => {
      drawWheel(22, 47, 6.2, ang + 0.2);
      drawWheel(46, 47, 7.2, ang + 0.4);
    }, C.K);

    // Wooden pulling shafts extending left-down
    withOutline(() => {
      seg(7, 41 + sway, 19, 39 + sway, C.WD2);
      seg(7, 42 + sway, 19, 40 + sway, C.WD4);
      seg(9, 45 + sway, 21, 43 + sway, C.WD2);
      seg(9, 46 + sway, 21, 44 + sway, C.WD4);
      // Crossbar yoke
      seg(11, 40 + sway, 13, 46 + sway, C.WD3);
    }, C.K);

    // Arched white canvas covered top & oak wagon bed
    withOutline(() => {
      // Dark open front interior showing cargo barrel hint
      ell(21, 27 + sway, 6.0, 9.0, C.WD5);
      // Cargo barrel/crate glimpse inside
      rect(18, 28 + sway, 5, 6, C.WD3);
      seg(18, 30 + sway, 22, 30 + sway, C.IR2);
      px(19, 29 + sway, C.WD1);

      // Plump curved arched canvas canopy
      const top = [];
      for (let x = 18; x <= 57; x++) {
        const u = (x - 37.5) / 19.5;
        const arch = Math.sin(((x - 18) / 39) * Math.PI);
        const rib = Math.sin((x - 19) * 0.62) * 0.7;
        const cy = 14 + clothSway * (1 - Math.abs(u) * 0.5) - arch * 2.5 + (x > 49 ? (x - 49) * 0.6 : 0) + (x < 23 ? (23 - x) * 0.5 : 0) + Math.abs(rib) * 0.6;
        top.push([x, cy]);
      }
      const bot = [[58, 35 + sway], [19, 35 + sway]];
      poly(top.concat(bot), (x, y) => {
        const dy = y - sway;
        // Rib shadow grooves spaced cleanly across the cloth
        const isRib = (x - 21) % 9 === 0 && x > 22 && x < 55;
        const isLit = (x - 23) % 9 === 0 && x > 22 && x < 55;
        if (dy < 16) return C.W;
        if (dy < 20) return isRib ? C.CV3 : (isLit ? C.W : C.CV1);
        if (dy < 26) return isRib ? C.CV4 : C.CV2;
        if (dy < 31) return isRib ? C.CV4 : C.CV3;
        return C.CV4;
      });
      // Canvas arched front rim fold
      for (let y = 16; y <= 34; y++) {
        const rx = 19 + Math.round(Math.pow((y - 25) / 9, 2) * 2.5);
        px(rx, y + sway, C.CV1);
        px(rx + 1, y + sway, C.CV3);
      }
      // Scalloped bottom canvas tie flaps
      for (let x = 21; x <= 55; x += 6) {
        rect(x, 34 + sway, 4, 2, C.CV2);
        px(x + 2, 35 + sway, C.WD4); // Wooden tie button
      }
      // Back flap drawstring ruffle
      poly([[56, 17 + sway], [60, 21 + sway], [60, 33 + sway], [56, 34 + sway]], C.CV3);
      seg(58, 22 + sway, 58, 32 + sway, C.CV5);

      // Sturdy oak wooden wagon box bed
      const bed = [
        [17, 34 + sway],
        [59, 34 + sway],
        [57, 45 + sway],
        [19, 45 + sway]
      ];
      poly(bed, (x, y) => {
        const dy = y - sway;
        // Horizontal wooden planks
        if (dy === 34) return C.WD1;
        if (dy === 38 || dy === 42) return C.WD4;
        if (dy === 39 || dy === 43) return C.WD1;
        if (dy > 43) return C.WD4;
        return x > 49 ? C.WD3 : C.WD2;
      });
      // Vertical iron braces and rivet studs
      for (const bx of [21, 32, 43, 54]) {
        seg(bx, 35 + sway, bx, 44 + sway, C.IR2);
        px(bx, 36 + sway, C.IR1);
        px(bx, 40 + sway, C.IR1);
      }
      // Driver bench board peeking at front
      rect(15, 35 + sway, 5, 2, C.WD1);
      rect(15, 37 + sway, 5, 1, C.WD4);

      // Hanging glowing lantern on front side hook
      const lsw = Math.round(Math.sin(t * 2 + 1.2) * 0.7);
      px(17, 31 + sway, C.IR2);
      rect(15 + lsw, 32 + sway, 3, 4, C.IR3);
      rect(16 + lsw, 33 + sway, 1, 2, f % 8 < 4 ? C.Y1 : C.Y2);
      px(16 + lsw, 33 + sway, C.W);
    }, C.K);

    // TWO big foreground spoked wooden wheels
    withOutline(() => {
      drawWheel(26, 46, 7.6, ang);
      drawWheel(49, 44, 9.6, ang * 0.8 + 0.35);
    }, C.K);

    // Subtle warm lantern sparkle glow
    if (f % 16 < 6) {
      px(14, 33 + sway, C.Y1);
      px(16, 31 + sway, C.Y2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    buf = main;
    render(f);
    dst.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_wooden_wagon_16bit;
},
function(){
const veh_magic_broom_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const dst = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let buf = main;

  const HEX = {
    K: "#251728",
    W: "#ffffff",
    WD1: "#d69458",
    WD2: "#a86632",
    WD3: "#75411c",
    WD4: "#4a2511",
    ST1: "#fff2a8",
    ST2: "#ffd14d",
    ST3: "#e89c23",
    ST4: "#b86b14",
    ST5: "#7d430d",
    R1: "#ff7a8a",
    R2: "#e0364c",
    R3: "#a31830",
    R4: "#660e20",
    G1: "#fff9cc",
    G2: "#ffe066",
    P1: "#ffccf2",
    C1: "#c7f2ff"
  };
  const C = {};
  for (const k in HEX) {
    const v = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | ((v >> 16) & 255)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
  }
  function seg(x0, y0, x1, y1, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const cx = x0 + (x1 - x0) * i / n;
      const cy = y0 + (y1 - y0) * i / n;
      if (r <= 0) px(cx, cy, c);
      else {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
          }
        }
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function withOutline(drawFn, edge = C.K) {
    layer.fill(0);
    const prev = buf;
    buf = layer;
    drawFn();
    buf = prev;
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = edge;
        }
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r < 0) return;
    withOutline(() => {
      px(cx, cy, C.W);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? col : C.W;
        px(cx - k, cy, cc); px(cx + k, cy, cc); px(cx, cy - k, cc); px(cx, cy + k, cc);
      }
    }, C.K);
  }

  function render(f) {
    const t = (f / 48) * Math.PI * 2;
    const hover = Math.round(Math.sin(t) * 2.5);

    // Floating twinkling magic stardust drifting away from bristles
    const motes = [
      { bx: 53, by: 20, ph: 0.0, col: C.G2, maxR: 3 },
      { bx: 57, by: 36, ph: 0.25, col: C.P1, maxR: 2 },
      { bx: 48, by: 48, ph: 0.5, col: C.C1, maxR: 3 },
      { bx: 36, by: 53, ph: 0.72, col: C.G2, maxR: 2 },
      { bx: 18, by: 24, ph: 0.4, col: C.G1, maxR: 2 },
      { bx: 28, by: 16, ph: 0.82, col: C.C1, maxR: 2 }
    ];
    for (const m of motes) {
      const p = ((f / 48) + m.ph) % 1;
      const sx = Math.round(m.bx + p * 6 * (m.bx > 40 ? 1 : -0.4));
      const sy = Math.round(m.by + Math.sin(p * Math.PI * 2) * 2.0 + hover * 0.4);
      const r = [0, 1, m.maxR, m.maxR, 1, 0, -1, -1][Math.floor(p * 8) % 8];
      if (r >= 1 && sx > 4 && sx < 63 && sy > 4 && sy < 63) {
        star(sx, sy, r, m.col);
      } else if (r === 0 && sx > 4 && sx < 63 && sy > 4 && sy < 63) {
        px(sx, sy, m.col);
      }
    }

    // Main curved broom handle (top-left down to binding)
    withOutline(() => {
      // Gently arched gnarled witch handle
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const hx = 10 + u * 27;
        const hy = 15 + u * 22 - Math.sin(u * Math.PI) * 3.2 + hover;
        const rad = u < 0.08 ? 2.4 : (u > 0.7 ? 2.0 : 1.7);
        ell(hx, hy, rad, rad, (x, y, ex, ey) => {
          const grain = Math.sin(i * 0.65) > 0.55;
          if (ex + ey < -0.5) return grain ? C.ST1 : C.WD1;
          if (ex + ey < 0.25) return grain ? C.WD1 : C.WD2;
          if (ex + ey < 0.8) return C.WD3;
          return C.WD4;
        });
      }
      // Cute carved wood twig stub near tip
      seg(15, 16 + hover, 17, 12 + hover, C.WD2, 1);
      px(17, 11 + hover, C.WD1);

      // Little gold collar charm band midway
      seg(27, 25 + hover, 29, 23 + hover, C.ST2, 1);
      px(27, 24 + hover, C.ST1);
    }, C.K);

    // Lush flaring golden straw bristle head (bottom-right)
    withOutline(() => {
      const bristles = [
        [36, 33 + hover],
        [43, 30 + hover],
        [52, 34 + hover],
        [58, 41 + hover],
        [55, 43 + hover],
        [59, 48 + hover],
        [53, 50 + hover],
        [55, 55 + hover],
        [47, 54 + hover],
        [44, 57 + hover],
        [39, 51 + hover],
        [33, 47 + hover],
        [32, 39 + hover]
      ];
      poly(bristles, (x, y) => {
        const dx = x - 35;
        const dy = y - (35 + hover);
        const ray = Math.atan2(dy, dx);
        const strand = Math.sin(ray * 19 + f * 0.08);
        const dist = Math.hypot(dx, dy);
        if (dist < 10 && dy < dx * 0.7) return strand > 0.2 ? C.ST1 : C.ST2;
        if (strand > 0.55 && dist < 21) return C.ST1;
        if (strand > -0.15) return dy < dx * 0.65 ? C.ST2 : C.ST3;
        if (dist > 19) return C.ST5;
        return C.ST4;
      });
      // Crisp bright golden straw accent streaks curving outward
      seg(37, 36 + hover, 52, 38 + hover, C.ST1);
      seg(36, 39 + hover, 51, 45 + hover, C.ST1);
      seg(35, 42 + hover, 47, 51 + hover, C.ST2);
      // Darker layered crevice lines
      seg(40, 44 + hover, 52, 49 + hover, C.ST5);
      seg(38, 34 + hover, 49, 34 + hover, C.ST4);
    }, C.K);

    // Binding twine & vibrant fluttering crimson ribbon bow
    withOutline(() => {
      // Twine collar wrap
      seg(33, 39 + hover, 39, 33 + hover, C.ST4, 2);
      seg(33, 38 + hover, 38, 33 + hover, C.ST2, 1);

      // Crimson silk ribbon band wrapping brush neck
      seg(34, 40 + hover, 40, 34 + hover, C.R2, 2);
      seg(34, 39 + hover, 39, 34 + hover, C.R1, 1);

      // Fluttering ribbon tails streaming backward
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const w1 = Math.sin(t * 2 - u * 3.8) * 1.9 * u;
        const w2 = Math.sin(t * 2 - u * 3.4 + 1.1) * 2.1 * u;
        ell(40 + u * 14, 33 + hover - u * 6 + w1, 1.4, 1.2, u < 0.4 ? C.R1 : C.R2);
        ell(39 + u * 11, 32 + hover - u * 10 + w2, 1.3, 1.1, u < 0.5 ? C.R2 : C.R3);
      }

      // Cute plump bow loops + knot
      ell(33, 34 + hover, 3.2, 2.5, (x, y, u, v) => (u + v < -0.2 ? C.R1 : (u + v > 0.5 ? C.R4 : C.R2)));
      ell(40, 29 + hover, 3.0, 2.4, (x, y, u, v) => (u + v < -0.2 ? C.R1 : (u + v > 0.5 ? C.R4 : C.R2)));
      ell(36.5, 32 + hover, 2.0, 2.0, C.R1);
      px(36, 31 + hover, C.W);
      // Tiny golden bell hanging under bow
      ell(31, 41 + hover, 2.0, 2.0, (x, y, u, v) => (u + v < -0.2 ? C.ST1 : C.ST3));
      px(31, 42 + hover, C.K);
    }, C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    buf = main;
    render(f);
    dst.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_magic_broom_16bit;
},
function(){
const nat_blue_bellflower_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function bez(a, b, c, s) {
    const r = 1 - s;
    return [r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]];
  }
  function curve(a, b, c, color, w = 1) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = bez(a, b, c, i / 14);
      line(p[0], p[1], q[0], q[1], color, w);
      p = q;
    }
  }
  // 左上から光が当たる球面の塗り。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, bias = 0) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - d);
        px(x, y, tone(ramp, 0.12 + 0.86 * Math.max(0, l) + bias, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x + 0.01 < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 根元(x,y)から ang 方向へ伸びる葉・花びら。fn は (根元0〜先端1, 横位置-1〜1, x, y)
  function blade(x, y, ang, len, wid, prof, fn, bend = 0, sq = 1) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = wid + Math.abs(bend) + 1;
    const ex = x + ca * len, ey = y + sa * len * sq;
    for (let j = Math.floor(Math.min(y, ey) - m); j <= Math.ceil(Math.max(y, ey) + m); j++) {
      for (let i = Math.floor(Math.min(x, ex) - m); i <= Math.ceil(Math.max(x, ex) + m); i++) {
        const dx = i - x, dy = (j - y) / sq, u = (dx * ca + dy * sa) / len;
        if (u < 0 || u > 1) continue;
        const b = dy * ca - dx * sa - bend * u * u, w = wid * prof(u);
        if (w <= 0 || Math.abs(b) > w + 0.2) continue;
        px(i, j, fn(u, b / w, i, j));
      }
    }
  }
  function leaf(x, y, ang, len, wid, ramp, edge, bend = 0) {
    const lit = 0.6 * Math.sin(ang) - 0.8 * Math.cos(ang) > 0 ? 1 : -1;
    part(() => blade(x, y, ang, len, wid, u => Math.pow(Math.sin(Math.PI * (u * 0.93 + 0.04)), 0.85), (u, v, i, j) => {
      if (Math.abs(v) < 0.17 && u < 0.86) return ramp[ramp.length - 1];
      let l = 0.48 + lit * v * 0.3 + (u - 0.5) * 0.2;
      const k = u * 4.5 - Math.abs(v) * 1.3;
      if (k - Math.floor(k) < 0.2 && Math.abs(v) < 0.8) l -= 0.22;
      return tone(ramp, l, i, j);
    }, bend), edge);
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 青いキキョウ　12fps・48コマ
  const BLUE = ["#2b1d74", "#3a2fa4", "#4e48ce", "#6b69ea", "#8f93fb", "#bcc2ff"];
  const GREEN = ["#14422d", "#1f6335", "#348c3d", "#5ab347", "#9ad75c"];
  const EDGE = "#1c1146", DARK = "#0f2a22";
  const petal = u => u < 0.5 ? 0.45 + 0.55 * Math.sin(u * Math.PI) : 1 - Math.pow((u - 0.5) / 0.5, 1.7);

  function bloom(cx, cy, len, wid, sq, turn, t) {
    for (let k = 0; k < 5; k++) {
      const a = turn + k * Math.PI * 0.4 + Math.sin(t + k * 1.3) * 0.045;
      const lit = 0.6 * Math.sin(a) - 0.8 * Math.cos(a) > 0 ? 1 : -1;
      const sun = -(0.55 * Math.cos(a) + 0.8 * Math.sin(a)) * 0.13;
      part(() => blade(cx, cy, a, len, wid, petal, (u, v, i, j) => {
        if (u < 0.2) return "#d9d6ff";
        if (u < 0.3) return "#a7a2f6";
        if (Math.abs(v) < 0.1 && u < 0.9) return u < 0.6 ? BLUE[1] : BLUE[2];
        if (Math.abs(Math.abs(v) - 0.52) < 0.11 && u > 0.34 && u < 0.72) return BLUE[2];
        return tone(BLUE, 0.3 + u * 0.38 + lit * v * 0.22 + sun, i, j);
      }, 0, sq), EDGE);
    }
    part(() => {
      ball(cx, cy, len * 0.16, len * 0.14, ["#8b80de", "#c8c0ff", "#f4f1ff"]);
      for (let k = 0; k < 5; k++) {
        const a = turn + Math.PI / 5 + k * Math.PI * 0.4, r = len * 0.24;
        line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r * sq, "#fff5c4");
        px(cx + Math.cos(a) * r, cy + Math.sin(a) * r * sq, "#ffcf3a");
      }
      px(cx, cy, "#f09a1c");
    });
  }

  function scene(f, t) {
    const dx = Math.round(1.7 * Math.sin(t)), dx2 = Math.round(1.7 * Math.sin(t - 1.2)), dx3 = Math.round(2 * Math.sin(t - 2.2));
    part(() => {
      curve([33, 62], [32, 44], [27 + dx, 27], "#3c8a3e", 2);
      curve([34, 62], [46, 52], [46 + dx2, 41], "#2f7638", 2);
      curve([37, 50], [53, 36], [50 + dx3, 21], "#3c8a3e", 2);
    }, DARK);
    leaf(33, 58, -2.8 + Math.sin(t) * 0.04, 23, 6.5, GREEN, DARK, 2);
    leaf(35, 60, -0.28 + Math.sin(t - 1) * 0.04, 22, 6, GREEN, DARK, -2);
    leaf(32, 47, -2.45, 13, 3.5, GREEN, DARK);

    // ふくらんだつぼみ
    const bx = 50 + dx3, by = 16;
    part(() => {
      ball(bx, by, 6.5, 6.5, ["#3a30a6", "#534ed2", "#7b7cf0", "#aab0ff", "#dcdfff"]);
      px(bx, by - 8, "#8f93fb"); px(bx, by - 7, "#aab0ff");
      curve([bx, by - 7], [bx - 5, by - 2], [bx - 1, by + 6], "#4038ae");
      curve([bx, by - 7], [bx + 5, by - 2], [bx + 2, by + 6], "#33289a");
    }, EDGE);
    part(() => {
      poly([[bx - 5, by + 4], [bx - 1, by + 6], [bx, by + 4], [bx + 1, by + 6], [bx + 5, by + 4], [bx + 2, by + 9], [bx - 2, by + 9]], "#4ea247");
      line(bx - 2, by + 7, bx + 1, by + 8, "#9ad75c");
    }, DARK);

    bloom(27 + dx, 25, 19.5, 8.5, 0.92, -Math.PI / 2, t);
    bloom(46 + dx2, 42, 14, 6, 0.76, -Math.PI / 2 + 0.55, t + 2);

    twinkle(f, 2, 15 + dx, 12, "#9da2ff", "#3a2fa4");
    twinkle(f, 18, 34 + dx, 17, "#bcc2ff");
    twinkle(f, 34, 57, 29, "#9da2ff", "#3a2fa4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_blue_bellflower_16bit;
},
function(){
const nat_orange_marigold_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function bez(a, b, c, s) {
    const r = 1 - s;
    return [r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]];
  }
  function curve(a, b, c, color, w = 1) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = bez(a, b, c, i / 14);
      line(p[0], p[1], q[0], q[1], color, w);
      p = q;
    }
  }
  // 左上から光が当たる球面の塗り。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, bias = 0) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - d);
        px(x, y, tone(ramp, 0.12 + 0.86 * Math.max(0, l) + bias, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x + 0.01 < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 根元(x,y)から ang 方向へ伸びる葉・花びら。fn は (根元0〜先端1, 横位置-1〜1, x, y)
  function blade(x, y, ang, len, wid, prof, fn, bend = 0, sq = 1) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = wid + Math.abs(bend) + 1;
    const ex = x + ca * len, ey = y + sa * len * sq;
    for (let j = Math.floor(Math.min(y, ey) - m); j <= Math.ceil(Math.max(y, ey) + m); j++) {
      for (let i = Math.floor(Math.min(x, ex) - m); i <= Math.ceil(Math.max(x, ex) + m); i++) {
        const dx = i - x, dy = (j - y) / sq, u = (dx * ca + dy * sa) / len;
        if (u < 0 || u > 1) continue;
        const b = dy * ca - dx * sa - bend * u * u, w = wid * prof(u);
        if (w <= 0 || Math.abs(b) > w + 0.2) continue;
        px(i, j, fn(u, b / w, i, j));
      }
    }
  }
  function leaf(x, y, ang, len, wid, ramp, edge, bend = 0) {
    const lit = 0.6 * Math.sin(ang) - 0.8 * Math.cos(ang) > 0 ? 1 : -1;
    part(() => blade(x, y, ang, len, wid, u => Math.pow(Math.sin(Math.PI * (u * 0.93 + 0.04)), 0.85), (u, v, i, j) => {
      if (Math.abs(v) < 0.17 && u < 0.86) return ramp[ramp.length - 1];
      let l = 0.48 + lit * v * 0.3 + (u - 0.5) * 0.2;
      const k = u * 4.5 - Math.abs(v) * 1.3;
      if (k - Math.floor(k) < 0.2 && Math.abs(v) < 0.8) l -= 0.22;
      return tone(ramp, l, i, j);
    }, bend), edge);
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 橙のマリーゴールド　12fps・48コマ
  const ORG = ["#a3300a", "#d2500a", "#f0700c", "#ff9416", "#ffb628", "#ffdc58", "#fff2a0"];
  const GREEN = ["#103a2a", "#195533", "#2a753a", "#469a41", "#7cc250"];
  const DARK = "#0d281f";
  const frill = u => u < 0.6 ? 0.45 + 0.55 * Math.sin(u / 0.6 * Math.PI / 2) : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.6) / 0.41, 2)));

  function ring(cx, cy, n, r0, len, wid, level, turn, edge, t) {
    // 奥（上側）から手前へ重ねる
    const list = [];
    for (let k = 0; k < n; k++) list.push(turn + k * Math.PI * 2 / n);
    list.sort((a, b) => Math.sin(a) - Math.sin(b));
    list.forEach((base, k) => {
      const a = base + Math.sin(t + k * 1.7) * 0.045;
      const sun = -(0.45 * Math.cos(a) + 0.6 * Math.sin(a)) * 0.14;
      const x = cx + Math.cos(a) * r0, y = cy + Math.sin(a) * r0 * 0.83;
      part(() => blade(x, y, a, len, wid, frill, (u, v, i, j) => {
        if (u > 0.82 && Math.abs(v) < 0.17) return ORG[1];
        let l = level + (u - 0.5) * 0.55 + sun;
        if (Math.abs(v) < 0.18 && u < 0.62) l -= 0.17;
        if (u > 0.68 && Math.abs(v) > 0.45) l += 0.1;
        return tone(ORG, l, i, j);
      }, 0, 0.83), edge);
    });
  }

  function frond(x0, y0, x1, y1, t) {
    const lift = Math.round(Math.sin(t) * 1.2);
    const ex = x1, ey = y1 + lift, side = x1 < x0 ? -1 : 1;
    const mid = [(x0 + ex) / 2, Math.min(y0, ey) - 1];
    const base = side < 0 ? Math.PI : 0;
    part(() => curve([x0, y0], mid, [ex - side * 4, ey + 1], "#4f9a40", 2), DARK);
    for (const s of [0.4, 0.68]) {
      const p = bez([x0, y0], mid, [ex, ey], s);
      leaf(p[0], p[1], base - side * 1.25, 11 - s * 3, 3.2, GREEN, DARK);
      leaf(p[0], p[1], base + side * 0.65, 10 - s * 3, 3, GREEN, DARK);
    }
    leaf(ex - side * 6, ey + 1, base - side * 0.35, 10, 3.2, GREEN, DARK);
  }

  function scene(f, t) {
    const dx = Math.round(1.8 * Math.sin(t)), cx = 34 + dx, cy = 26;
    part(() => curve([33, 62], [32, 52], [cx, 36], "#3c8a3e", 3), DARK);
    part(() => curve([33, 61], [32, 52], [cx, 38], "#79bd4e"));
    frond(33, 58, 13, 46, t);
    frond(35, 60, 56, 49, t - 1.3);
    part(() => poly([[cx - 8, cy + 14], [cx + 9, cy + 14], [cx + 4, cy + 22], [cx - 3, cy + 22]], (x, y) => (x - cx + 20) % 4 === 0 ? "#1d5c32" : x < cx ? "#5caa46" : "#2f7a3a"), DARK);

    ring(cx, cy + 2, 13, 8, 14.5, 6.2, 0.34, 0.12, "#541611", t);
    ring(cx, cy, 11, 6, 12, 5.6, 0.48, 0.4, "#7c230c", t + 1);
    ring(cx, cy - 2, 9, 3, 10, 5, 0.6, 0.05, "#94300a", t + 2);
    ring(cx, cy - 3, 7, 1, 7.5, 4, 0.72, 0.5, "#ae400a", t + 3);
    part(() => {
      ball(cx, cy - 3, 4, 3.4, ["#c2460a", "#f0700c", "#ff9a1c", "#ffc434", "#ffe56a"]);
      for (const [a, b] of [[-2, -2], [1, -3], [2, 0], [-1, 0], [-3, 1], [0, 2]]) {
        px(cx + a, cy - 3 + b, "#ffe56a"); px(cx + a + 1, cy - 3 + b + 1, "#b23c0a");
      }
    }, "#a83a0a");

    twinkle(f, 3, cx - 14, cy - 12, "#ffdc58", "#a3300a");
    twinkle(f, 19, cx + 6, cy - 10, "#fff2a0");
    twinkle(f, 35, cx + 20, cy - 13, "#ffdc58", "#a3300a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_orange_marigold_16bit;
},
function(){
const nat_white_lily_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function bez(a, b, c, s) {
    const r = 1 - s;
    return [r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]];
  }
  function curve(a, b, c, color, w = 1) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = bez(a, b, c, i / 14);
      line(p[0], p[1], q[0], q[1], color, w);
      p = q;
    }
  }
  // 左上から光が当たる球面の塗り。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, bias = 0) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - d);
        px(x, y, tone(ramp, 0.12 + 0.86 * Math.max(0, l) + bias, x, y));
      }
    }
  }
  // 根元(x,y)から ang 方向へ伸びる葉・花びら。fn は (根元0〜先端1, 横位置-1〜1, x, y)
  function blade(x, y, ang, len, wid, prof, fn, bend = 0, sq = 1) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = wid + Math.abs(bend) + 1;
    const ex = x + ca * len, ey = y + sa * len * sq;
    for (let j = Math.floor(Math.min(y, ey) - m); j <= Math.ceil(Math.max(y, ey) + m); j++) {
      for (let i = Math.floor(Math.min(x, ex) - m); i <= Math.ceil(Math.max(x, ex) + m); i++) {
        const dx = i - x, dy = (j - y) / sq, u = (dx * ca + dy * sa) / len;
        if (u < 0 || u > 1) continue;
        const b = dy * ca - dx * sa - bend * u * u, w = wid * prof(u);
        if (w <= 0 || Math.abs(b) > w + 0.2) continue;
        px(i, j, fn(u, b / w, i, j));
      }
    }
  }
  function leaf(x, y, ang, len, wid, ramp, edge, bend = 0) {
    const lit = 0.6 * Math.sin(ang) - 0.8 * Math.cos(ang) > 0 ? 1 : -1;
    part(() => blade(x, y, ang, len, wid, u => Math.pow(Math.sin(Math.PI * (u * 0.93 + 0.04)), 0.85), (u, v, i, j) => {
      if (Math.abs(v) < 0.17 && u < 0.86) return ramp[ramp.length - 1];
      let l = 0.48 + lit * v * 0.3 + (u - 0.5) * 0.2;
      const k = u * 4.5 - Math.abs(v) * 1.3;
      if (k - Math.floor(k) < 0.2 && Math.abs(v) < 0.8) l -= 0.22;
      return tone(ramp, l, i, j);
    }, bend), edge);
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 白いユリの花　12fps・48コマ
  const WHITE = ["#8b8cba", "#adb2da", "#d0d6f0", "#eaeefc", "#ffffff"];
  const GREEN = ["#123c2c", "#1d5a35", "#2f7e3e", "#4ea447", "#8acb58"];
  const EDGE = "#342a58", DARK = "#0f2a22";
  const petal = u => u < 0.45 ? 0.32 + 0.68 * Math.sin(u / 0.9 * Math.PI) : 1 - Math.pow((u - 0.45) / 0.55, 1.3);

  function tepal(cx, cy, a, len, wid, bend, shade) {
    const lit = 0.6 * Math.sin(a) - 0.8 * Math.cos(a) > 0 ? 1 : -1;
    part(() => blade(cx, cy, a, len, wid, petal, (u, v, i, j) => {
      if (u < 0.16) return "#c4e37a";
      if (u < 0.27 && Math.abs(v) < 0.65) return "#e6f4b0";
      if (Math.abs(v) < 0.12 && u < 0.78) return u < 0.45 ? "#b9dc80" : "#c3cbea";
      if (u < 0.46 && Math.abs(v) < 0.55 && (i * 7 + j * 5) % 13 === 0) return "#d29a4a";
      let l = 0.66 + lit * v * 0.3 + (u - 0.45) * 0.34 + shade;
      if (lit * v < -0.72) l -= 0.18;
      return tone(WHITE, l, i, j);
    }, bend), EDGE);
  }

  function scene(f, t) {
    const s = Math.sin(t), dx = Math.round(1.7 * s), cx = 34 + dx, cy = 30;
    part(() => curve([33, 60], [30, 48], [cx, 34], "#3f8c40", 3), DARK);
    part(() => curve([33, 59], [30, 48], [cx, 35], "#86c654"));
    leaf(32, 56, -2.72 + s * 0.04, 24, 5, GREEN, DARK, 3);
    leaf(33, 58, -0.42 + Math.sin(t - 1) * 0.04, 25, 5, GREEN, DARK, -3);

    // 外側3枚、内側3枚
    [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6].forEach((a, k) =>
      tepal(cx, cy, a + Math.sin(t + k * 2) * 0.035, 24, 6.2, 2.5 + Math.sin(t + k * 2) * 0.9, -0.17));
    [-Math.PI / 6, Math.PI * 7 / 6, Math.PI / 2].forEach((a, k) =>
      tepal(cx, cy, a + Math.sin(t + k * 2 + 1) * 0.035, 22.5, 8.2, -2.5 + Math.sin(t + k * 2 + 1) * 0.9, 0.03));

    // 雄しべと雌しべ
    const tips = [[-10, -5], [-7, -11], [6, -11], [11, -4], [-6, 5], [7, 6]];
    tips.forEach(([a, b], k) => {
      const w = Math.round(Math.sin(t * 2 + k * 1.4) * 0.6);
      const x = cx + a + w, y = cy + b;
      part(() => curve([cx, cy], [cx + a * 0.3, cy + b * 0.85], [x, y], "#9ccc5c"), "#6b7f62");
      const tilt = a < 0 ? -1 : 1;
      part(() => {
        px(x - 1, y - tilt, "#ffe36a"); px(x, y - tilt, "#ffbe1c"); px(x - 1, y, "#ffbe1c"); px(x, y, "#e8930f");
        px(x + 1, y, "#da820c"); px(x, y + tilt, "#da820c"); px(x + 1, y + tilt, "#a4500e");
      }, "#6e300c");
    });
    part(() => curve([cx, cy], [cx - 1, cy - 8], [cx + 1, cy - 15], "#7fb44c"), "#5a7452");
    part(() => ball(cx + 1, cy - 15, 1.6, 1.4, ["#3f6a2a", "#6f9c38", "#a9cf52", "#d8ee8a"], 0.1), "#27431d");
    part(() => ball(cx, cy, 2.6, 2.2, ["#7fae3c", "#b4d654", "#e4f488"]));

    twinkle(f, 4, cx - 19, cy - 15, "#b4bcee", "#5a5890");
    twinkle(f, 20, cx + 17, cy - 9, "#ffe36a");
    twinkle(f, 36, cx + 21, cy - 18, "#b4bcee", "#5a5890");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_white_lily_16bit;
},
function(){
const nat_red_camellia_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S), layer = new Uint32Array(S * S);
  const memo = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、1pxの輪郭を付けて重ねる
  function part(draw, edge) {
    cur = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    cur = main;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = rgb(edge);
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.45);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function bez(a, b, c, s) {
    const r = 1 - s;
    return [r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]];
  }
  function curve(a, b, c, color, w = 1) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = bez(a, b, c, i / 14);
      line(p[0], p[1], q[0], q[1], color, w);
      p = q;
    }
  }
  // 左上から光が当たる球面の塗り。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, bias = 0) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - d);
        px(x, y, tone(ramp, 0.12 + 0.86 * Math.max(0, l) + bias, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = S, b = S, e = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x + 0.01 < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 根元(x,y)から ang 方向へ伸びる葉・花びら。fn は (根元0〜先端1, 横位置-1〜1, x, y)
  function blade(x, y, ang, len, wid, prof, fn, bend = 0, sq = 1) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = wid + Math.abs(bend) + 1;
    const ex = x + ca * len, ey = y + sa * len * sq;
    for (let j = Math.floor(Math.min(y, ey) - m); j <= Math.ceil(Math.max(y, ey) + m); j++) {
      for (let i = Math.floor(Math.min(x, ex) - m); i <= Math.ceil(Math.max(x, ex) + m); i++) {
        const dx = i - x, dy = (j - y) / sq, u = (dx * ca + dy * sa) / len;
        if (u < 0 || u > 1) continue;
        const b = dy * ca - dx * sa - bend * u * u, w = wid * prof(u);
        if (w <= 0 || Math.abs(b) > w + 0.2) continue;
        px(i, j, fn(u, b / w, i, j));
      }
    }
  }
  function twinkle(f, at, x, y, c, edge, max = 3) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = Math.min(max, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]);
    part(() => {
      px(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : "#ffffff";
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge);
  }

  // 赤い椿の花　12fps・48コマ
  const RED = ["#560920", "#860f27", "#b7182a", "#e12f32", "#fc5c4a", "#ff9a7e"];
  const GLOSS = ["#07221f", "#0d382c", "#155338", "#237942", "#43a04f", "#a4de8a"];
  const EDGE = "#360517", DARK = "#061a18";
  const round = u => u < 0.62 ? 0.3 + 0.7 * Math.sin(u / 0.62 * Math.PI / 2) : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.62) / 0.39, 2)));

  function glossy(x, y, a, len, wid) {
    const lit = 0.6 * Math.sin(a) - 0.8 * Math.cos(a) > 0 ? 1 : -1;
    const shape = u => Math.pow(Math.sin(Math.PI * (u * 0.92 + 0.05)), 0.75) * (1 - 0.1 * ((u * 8) % 1));
    part(() => blade(x, y, a, len, wid, shape, (u, v, i, j) => {
      const side = v * lit;
      if (Math.abs(v) < 0.11 && u < 0.86) return GLOSS[4];
      if (side > 0.34 && side < 0.64 && u > 0.34 && u < 0.72) return u > 0.44 && u < 0.62 ? GLOSS[5] : GLOSS[4];
      const k = u * 5 - Math.abs(v) * 1.4;
      let l = 0.42 + side * 0.25 + (u - 0.5) * 0.16;
      if (k - Math.floor(k) < 0.18) l -= 0.18;
      return tone(GLOSS, l, i, j);
    }), DARK);
  }

  function petals(cx, cy, list, len, wid, level, t) {
    list.forEach((base, k) => {
      const a = base + Math.sin(t * 2 + k * 1.9) * 0.035;
      const lit = 0.6 * Math.sin(a) - 0.8 * Math.cos(a) > 0 ? 1 : -1;
      const sun = -(0.5 * Math.cos(a) + 0.7 * Math.sin(a)) * 0.12;
      part(() => blade(cx, cy, a, len, wid, round, (u, v, i, j) => {
        if (u > 0.9 && Math.abs(v) < 0.2) return RED[1];
        let l = level + (u - 0.45) * 0.5 + lit * v * 0.16 + sun;
        if (u < 0.4) l -= 0.16;
        if (u > 0.66 && u < 0.86 && v * lit > 0.3) l += 0.2;
        return tone(RED, l, i, j);
      }, 0, 0.92), EDGE);
    });
  }

  function scene(f, t) {
    const s = Math.sin(t), cx = 33 + Math.round(s), cy = 37;
    part(() => curve([cx + 4, cy - 10], [44, 20], [45 + Math.round(s), 15], "#6a4a2c", 2), DARK);
    glossy(cx, cy - 2, -2.55 + s * 0.035, 30, 10);
    glossy(cx + 2, cy - 2, -0.42 + Math.sin(t - 1) * 0.035, 29, 10);
    glossy(cx, cy + 2, 2.6 - Math.sin(t - 2) * 0.035, 28, 10);
    glossy(cx + 1, cy + 3, 0.55 + Math.sin(t - 3) * 0.035, 29, 10);

    // つぼみ
    const bx = 45 + Math.round(s), by = 13;
    part(() => ball(bx, by, 5.5, 6.5, RED, 0.04), EDGE);
    part(() => {
      curve([bx - 1, by - 6], [bx + 3, by - 3], [bx + 1, by + 2], "#8c1028");
      px(bx - 3, by - 2, "#ffb49a"); px(bx - 3, by - 3, "#ff9a7e");
    });
    part(() => poly([[bx - 6, by + 2], [bx - 2, by + 4], [bx, by + 1], [bx + 2, by + 4], [bx + 6, by + 2], [bx + 3, by + 9], [bx - 3, by + 9]], (x, y) => x < bx ? "#43a04f" : "#237942"), DARK);

    const q = Math.PI * 0.4;
    petals(cx, cy, [-Math.PI / 2 - q / 2, -Math.PI / 2 + q / 2, Math.PI - q * 0.1, q * 0.1, Math.PI / 2], 19, 11.5, 0.48, t);
    petals(cx, cy + 1, [-Math.PI / 2, Math.PI * 0.9, Math.PI * 0.1], 13, 8.5, 0.62, t + 2);
    petals(cx, cy + 2, [Math.PI * 0.68, Math.PI * 0.32], 12.5, 8, 0.66, t + 4);

    // 雄しべの束
    part(() => {
      poly([[cx - 6, cy - 3], [cx + 6, cy - 3], [cx + 4, cy + 5], [cx - 4, cy + 5]], (x, y) => (x - cx + 20) % 3 === 0 ? "#d9b866" : x < cx + 2 ? "#fff0c0" : "#ecd690");
    }, "#6e1a14");
    part(() => {
      ball(cx, cy - 3, 6, 3, ["#7a3a08", "#a86a0c", "#c98a10"], 0.05);
      for (let k = 0; k < 12; k++) {
        const a = k * 2.4, r = 1.5 + (k % 4) * 1.7;
        const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy - 4 + Math.sin(a) * r * 0.55);
        const up = Math.round(Math.max(0, Math.sin(t * 2 + k)));
        px(x, y - up - 1, "#fff6a8"); px(x + 1, y - up - 1, "#ffd622"); px(x, y - up, "#ffc21a"); px(x + 1, y - up, "#e09a10"); px(x, y - up + 1, "#f4e2a0");
      }
    }, "#7a3a08");

    // 葉の朝露
    for (const [x, y, at] of [[14, 24, 6], [52, 49, 22], [15, 50, 38]]) {
      const gx = x + Math.round(s * 0.5);
      part(() => ball(gx, y, 1.6, 1.8, ["#4a9cc4", "#86d0ea", "#c8f2ff", "#ffffff"], 0.1), DARK);
      px(gx - 1, y - 1, "#ffffff");
      twinkle(f, at, gx - 1, y - 1, "#a6e8ff", "#0d382c");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_red_camellia_16bit;
}
]);
