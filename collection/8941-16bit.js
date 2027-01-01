window.pixelBatch("8941-16bit",[
function(){
const veh_commuter_train_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    KD: "#1d1424",
    // Stainless steel / silver body
    S0: "#545d78", S1: "#7d89a6", S2: "#aeb9cf", S3: "#dae3f2", S4: "#f4f8ff",
    // Roof dark slate
    R0: "#353c52", R1: "#4d566e", R2: "#6f7b96", R3: "#9aa5bd",
    // Commuter emerald green stripe
    G0: "#0e5a3e", G1: "#188f59", G2: "#2ec474", G3: "#82eba6",
    // Windshield & side panes
    W0: "#1c2842", W1: "#2a456e", W2: "#4d7ea8", W3: "#90c8e8", W4: "#e3f5ff",
    // Headlights & amber glow
    L0: "#d47c18", L1: "#ffbd38", L2: "#fff29c", L3: "#ffffff",
    // Tail lights
    T0: "#851828", T1: "#e63946", T2: "#ff9aa2",
    // Bogie / iron / wheels
    I0: "#282233", I1: "#413d52", I2: "#63627a", I3: "#8e90a8",
    // Rail / track ballast
    B0: "#3b2f38", B1: "#5e4c52", B2: "#8a7674", B3: "#b5a096",
    // Pantograph spark
    E0: "#63caff", E1: "#d8f6ff", E2: "#fff2a6"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let target = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    target[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function poly(pts, col) {
    let lo = S, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.02;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof col === "function" ? col(x, y) : col);
        }
      }
    }
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.3;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) {
          px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
        }
      }
    }
  }
  function outlined(fn, ink = C.K, thick = 1) {
    target = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    target = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - thick), xhi = Math.min(S - 4, bx1 + thick);
    const ylo = Math.max(3, by0 - thick), yhi = Math.min(S - 4, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const idx = y * S + x;
        if (layer[idx]) { buf[idx] = layer[idx]; continue; }
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if ((x >= k && layer[idx - k]) || (x + k < S && layer[idx + k]) ||
              (y >= k && layer[idx - k * S]) || (y + k < S && layer[idx + k * S])) {
            hit = true;
          }
        }
        if (hit) buf[idx] = ink;
      }
    }
    for (let y = bx0 <= bx1 ? by0 : 0; y <= by1; y++) {
      layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
  }
  function star(x, y, r, cOuter, cCore) {
    if (r <= 0) return;
    px(x, y, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cOuter : cCore;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
    if (r >= 3) {
      px(x - 1, y - 1, cOuter); px(x + 1, y - 1, cOuter);
      px(x - 1, y + 1, cOuter); px(x + 1, y + 1, cOuter);
    }
  }

  function render(f) {
    buf.fill(0);
    // Gentle train suspension bob + pantograph sway
    const bob = [0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0][f % 12];
    const pSway = Math.round(Math.sin(f * Math.PI / 12) * 1.4);
    const pLift = Math.round(Math.sin(f * Math.PI / 6) * 0.6);

    // Compact angled rail ties + dual steel rails (grounding shadow under train)
    outlined(() => {
      // Gravel sleeper bed sloping from front-left (8,57) to back-right (64,43)
      poly([[7, 56], [30, 62], [65, 48], [62, 43], [28, 56], [9, 51]], (x, y) => {
        const checker = ((x + y) & 1) ? C.B1 : C.B2;
        return y > 57 ? C.B0 : checker;
      });
      // Wooden ties ticking softly to suggest gentle rolling
      const tieShift = (f % 8) / 8;
      for (let i = 0; i < 9; i++) {
        const t = (i + tieShift) / 9;
        const rx = 14 + t * 48;
        const ry = 55 - t * 10;
        seg(rx - 3, ry - 1, rx + 5, ry + 3, C.B0);
        seg(rx - 2, ry - 1, rx + 4, ry + 2, C.B1);
      }
      // Back steel rail
      seg(11, 52, 62, 44, C.I1);
      seg(11, 51, 62, 43, C.I3);
      // Front steel rail
      seg(9, 57, 64, 47, C.I0);
      seg(9, 56, 64, 46, C.I2);
      seg(10, 56, 63, 46, C.S3);
    }, C.K, 1);

    const oy = bob;

    // Underbody bogies & wheels (drawn before body skirt slightly tucked under)
    outlined(() => {
      // Under chassis skirt frame
      poly([[11, 47 + oy], [31, 52 + oy], [63, 41 + oy], [63, 37 + oy], [31, 48 + oy], [11, 43 + oy]], C.I0);
      // Bogie axle assemblies (front and rear pairs)
      const wheels = [
        [20, 51 + oy, 3.6], [28, 53 + oy, 3.6],
        [44, 48 + oy, 3.2], [53, 45 + oy, 3.1]
      ];
      for (const [wx, wy, wr] of wheels) {
        disk(wx, wy, wr, (x, y, dx, dy) => {
          const d2 = dx * dx + dy * dy;
          if (d2 > (wr - 1) * (wr - 1)) return C.I1;
          return d2 < 2.2 ? C.S2 : C.I2;
        });
        // Spinning wheel notch
        const ang = f * Math.PI / 6;
        px(wx + Math.cos(ang) * 1.9, wy + Math.sin(ang) * 1.9, C.I0);
        px(wx - Math.cos(ang) * 1.9, wy - Math.sin(ang) * 1.9, C.I0);
      }
      // Bogie frame beam over front wheels
      seg(17, 50 + oy, 31, 53 + oy, C.I1);
      seg(18, 49 + oy, 30, 52 + oy, C.I2);
      // Coupler box hanging low under front nose
      poly([[13, 49 + oy], [19, 51 + oy], [19, 54 + oy], [13, 52 + oy]], C.I1);
      rect(14, 51 + oy, 3, 2, C.I3);
    }, C.K, 1);

    // Main train body shell (3/4 perspective: front face on left-bottom, long side on right)
    outlined(() => {
      // Side panel (right receding)
      poly([[31, 21 + oy], [63, 18 + oy], [63, 39 + oy], [31, 48 + oy]], (x, y) => {
        // Horizontal stainless corrugation shading
        const t = (y - (19 + oy)) / 27;
        if (t < 0.14) return C.S4;
        if (t < 0.28) return C.S3;
        if (t < 0.56) return (y % 3 === 0 ? C.S1 : C.S2);
        if (t < 0.80) return C.S2;
        return C.S1;
      });
      // Slight bevel edge shadow separating front face from side
      seg(31, 21 + oy, 31, 48 + oy, C.S0);
      seg(32, 21 + oy, 32, 48 + oy, C.S4);

      // Emerald-green commuter stripe along the side
      poly([[31, 34 + oy], [63, 28 + oy], [63, 33 + oy], [31, 40 + oy]], (x, y) => {
        const yTop = 34 + oy - (x - 31) * (6 / 32);
        const rel = y - yTop;
        if (rel < 1.2) return C.G3;
        if (rel < 3.6) return C.G2;
        if (rel < 5.0) return C.G1;
        return C.G0;
      });
      // Upper thin green pin-stripe above glass
      seg(31, 24 + oy, 63, 20 + oy, C.G2);
      seg(31, 25 + oy, 63, 21 + oy, C.G1);

      // Side sliding doors & recessed passenger panes
      // Door 1
      poly([[35, 25 + oy], [41, 24 + oy], [41, 44 + oy], [35, 46 + oy]], C.S2);
      seg(38, 25 + oy, 38, 45 + oy, C.S0); // center seam
      poly([[36, 27 + oy], [40, 26 + oy], [40, 32 + oy], [36, 33 + oy]], C.W1);
      seg(36, 28 + oy, 39, 27 + oy, C.W3);
      // Small yellow door caution accent
      px(36, 34 + oy, C.L1); px(40, 33 + oy, C.L1);

      // Long passenger side pane between door 1 and door 2
      poly([[43, 24 + oy], [52, 22 + oy], [52, 29 + oy], [43, 31 + oy]], (x, y) => {
        const diag = (x - 43) + (y - (24 + oy)) * 1.1;
        if (diag > 3 && diag < 5.2) return C.W3;
        if (diag >= 5.2 && diag < 6.4) return C.W4;
        return y < 25 + oy ? C.W0 : C.W1;
      });
      seg(47, 23 + oy, 47, 30 + oy, C.W0); // mullion

      // Door 2
      poly([[54, 22 + oy], [59, 21 + oy], [59, 40 + oy], [54, 41 + oy]], C.S2);
      seg(56, 22 + oy, 56, 41 + oy, C.S0);
      poly([[55, 24 + oy], [58, 23 + oy], [58, 28 + oy], [55, 29 + oy]], C.W1);
      px(55, 29 + oy, C.W3); px(58, 28 + oy, C.W3);

      // Trailing end tiny pane
      poly([[61, 21 + oy], [63, 21 + oy], [63, 27 + oy], [61, 27 + oy]], C.W1);

      // Lower side stainless ribs below green stripe
      seg(32, 43 + oy, 62, 36 + oy, C.S1);
      seg(32, 44 + oy, 62, 37 + oy, C.S3);

      // Roof curved shell
      poly([[11, 22 + oy], [31, 21 + oy], [63, 18 + oy], [46, 15 + oy], [17, 17 + oy]], (x, y) => {
        if (y < 18 + oy) return C.R3;
        if (y < 20 + oy) return C.R2;
        return C.R1;
      });
      // Air conditioning units on roof
      poly([[37, 15 + oy], [53, 14 + oy], [56, 16 + oy], [39, 17 + oy]], C.S2);
      poly([[37, 15 + oy], [53, 14 + oy], [53, 15 + oy], [37, 16 + oy]], C.S4);
      for (let rx = 40; rx <= 51; rx += 3) {
        seg(rx, 15 + oy, rx + 1, 16 + oy, C.R0);
      }
      // Roof highlight edge along top right
      seg(13, 21 + oy, 31, 20 + oy, C.S4);
      seg(31, 20 + oy, 62, 18 + oy, C.S3);

      // Front sloped aerodynamic cab mask (facing left-front)
      poly([[10, 23 + oy], [31, 21 + oy], [31, 48 + oy], [10, 44 + oy]], (x, y) => {
        if (x < 13) return C.S3;
        if (x > 28) return C.S1;
        return y < 24 + oy ? C.S4 : C.S2;
      });
      // Front emerald green wrap-around face band
      poly([[10, 35 + oy], [31, 34 + oy], [31, 40 + oy], [10, 39 + oy]], (x, y) => {
        if (y === 35 + oy || y === 34 + oy) return C.G3;
        if (y >= 39 + oy) return C.G0;
        return C.G2;
      });
      // Front bold dark glass frame / black mask surrounding windshield
      poly([[11, 24 + oy], [30, 22 + oy], [30, 35 + oy], [11, 35 + oy]], C.W0);
      // Inner curved windshield glass with bright reflection streaks
      poly([[13, 26 + oy], [28, 24 + oy], [28, 33 + oy], [13, 33 + oy]], (x, y) => {
        const d = (x - 13) + (y - (25 + oy)) * 0.9;
        if (d >= 4 && d < 6) return C.W4;
        if (d >= 6 && d < 9) return C.W3;
        if (d >= 12 && d < 13.5) return C.W2;
        return C.W1;
      });
      // Center cab pillar divider
      seg(21, 25 + oy, 21, 33 + oy, C.W0);
      // Tiny windshield wiper blade
      seg(19, 32 + oy, 15, 29 + oy, C.K);
      seg(27, 32 + oy, 23, 29 + oy, C.K);
      // Glowing destination LED board top center of windshield
      const ledTick = Math.floor(f / 8) % 3;
      rect(16, 23 + oy, 9, 2, C.K);
      px(17 + ledTick, 24 + oy, C.G3);
      px(19 + ((ledTick + 1) % 3), 24 + oy, C.L2);
      px(23, 24 + oy, C.G3);
      // Front silver JR-style emblem bar
      seg(16, 37 + oy, 24, 37 + oy, C.S4);
      // Slight rounded front bumper plate
      poly([[11, 41 + oy], [30, 42 + oy], [30, 47 + oy], [11, 43 + oy]], C.S1);
      seg(12, 42 + oy, 29, 43 + oy, C.S3);

      // Front twin headlights (glowing warm yellow-white)
      const hlPulse = (f % 24 < 6) ? 1 : 0;
      const drawHL = (hx, hy) => {
        rect(hx, hy, 4, 3, C.L0);
        rect(hx + 1, hy, 2, 2, hlPulse ? C.L3 : C.L2);
        px(hx, hy + 1, C.L1); px(hx + 3, hy + 1, C.L1);
      };
      drawHL(12, 40 + oy);
      drawHL(25, 41 + oy);
      // Tiny crimson marker tail lights tucked beside headlights
      px(12, 43 + oy, C.T1); px(13, 43 + oy, C.T0);
      px(28, 44 + oy, C.T1); px(27, 44 + oy, C.T0);
    }, C.K, 1);

    // Overhead diamond pantograph on roof (animated swaying + spark!)
    const pxBase = 26, pyBase = 17 + oy;
    const pTopX = pxBase + pSway;
    const pTopY = 7 + oy + pLift;
    outlined(() => {
      // Insulator base pads
      rect(pxBase - 5, pyBase - 1, 10, 2, C.I1);
      px(pxBase - 4, pyBase - 1, C.S3);
      px(pxBase + 3, pyBase - 1, C.S3);
      // Lower arms fanning outward to elbows
      const elL = [pxBase - 7 + Math.round(pSway * 0.5), 12 + oy + Math.round(pLift * 0.5)];
      const elR = [pxBase + 7 + Math.round(pSway * 0.5), 12 + oy + Math.round(pLift * 0.5)];
      seg(pxBase - 3, pyBase - 1, elL[0], elL[1], C.I2);
      seg(pxBase + 3, pyBase - 1, elR[0], elR[1], C.I2);
      // Upper arms converging to collector pan
      seg(elL[0], elL[1], pTopX - 4, pTopY + 1, C.S3);
      seg(elR[0], elR[1], pTopX + 4, pTopY + 1, C.S3);
      // Cross brace
      seg(elL[0] + 1, elL[1], elR[0] - 1, elR[1], C.I1);
      // Top contact shoe collector bar (copper/silver bow)
      seg(pTopX - 9, pTopY + 1, pTopX + 9, pTopY + 1, C.I2);
      seg(pTopX - 8, pTopY, pTopX + 8, pTopY, C.S4);
      px(pTopX - 9, pTopY + 2, C.I1);
      px(pTopX + 9, pTopY + 2, C.I1);
    }, C.K, 1);

    // Subtle tiny electric spark at pantograph contact strip
    const sp = (f - 18 + 48) % 48;
    if (sp < 5) {
      const r = [1, 2, 3, 2, 1][sp];
      star(pTopX + (sp & 1 ? 3 : -2), pTopY - 1, r, C.E0, C.E1);
    }

    // Crisp headlight twinkle glints (staggered)
    const gl1 = (f - 4 + 48) % 48;
    if (gl1 < 9) {
      const r = [0, 1, 2, 4, 4, 3, 2, 1, 0][gl1];
      star(13, 41 + oy, r, C.L1, C.L3);
    }
    const gl2 = (f - 28 + 48) % 48;
    if (gl2 < 9) {
      const r = [0, 1, 2, 4, 4, 3, 2, 1, 0][gl2];
      star(26, 42 + oy, r, C.L1, C.L3);
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return veh_commuter_train_16bit;
},
function(){
const veh_mountain_bike_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Tire rubber & tread
    T0: "#1c1824", T1: "#302b3d", T2: "#4b455e", T3: "#6b6582",
    // Rim & alloy metallic
    A0: "#475266", A1: "#6f7f99", A2: "#a8b8cf", A3: "#e4eefc",
    // Vivid crimson-red sport frame
    R0: "#591020", R1: "#991b2b", R2: "#de2e38", R3: "#ff6659", R4: "#ffc9bd",
    // Amber fork seal / reflector / accent
    G0: "#9c5214", G1: "#e69c24", G2: "#ffdb63", G3: "#fff7bf",
    // Saddle / grip leather-matte
    D0: "#261f2b", D1: "#423747", D2: "#695b6e",
    // Dust puff speed accent
    P0: "#b8b0cc", P1: "#e6e3f2", P2: "#ffffff"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) {
          px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
        }
      }
    }
  }
  function tube(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const nx = -dy / Math.sqrt(L), ny = dx / Math.sqrt(L);
    const rr = r + 0.4;
    for (let y = Math.floor(Math.min(y0, y1) - rr); y <= Math.ceil(Math.max(y0, y1) + rr); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rr); x <= Math.ceil(Math.max(x0, x1) + rr); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= rr * rr) {
          const lit = (ex * nx + ey * ny) / (rr || 1);
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((0.55 - lit * 0.52) * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function drawWheel(cx, cy, ang) {
    outlined(() => {
      // Chunky knobby outer blocks rotating around wheel
      const knobs = 16;
      for (let i = 0; i < knobs; i++) {
        const a = ang + (i * Math.PI * 2) / knobs;
        const kx = cx + Math.cos(a) * 11.4;
        const ky = cy + Math.sin(a) * 11.4;
        disk(kx, ky, 1.15, Math.sin(a) < -0.2 ? C.T2 : C.T1);
      }
      // Tire rubber ring (r = 8.0..10.8)
      for (let y = Math.floor(cy - 12); y <= Math.ceil(cy + 12); y++) {
        for (let x = Math.floor(cx - 12); x <= Math.ceil(cx + 12); x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d >= 8.0 && d <= 10.8) {
            const topLight = (-0.5 * dx - 0.85 * dy) / (d || 1);
            if (d > 9.9) px(x, y, topLight > 0.25 ? C.T2 : C.T1);
            else if (d >= 8.7) px(x, y, topLight > 0.35 ? C.T3 : (topLight > -0.3 ? C.T1 : C.T0));
            else px(x, y, C.T0);
          } else if (d >= 6.9 && d < 8.0) {
            // Alloy rim ring with bright sheen
            px(x, y, dy < -2 ? C.A3 : (dx < 0 ? C.A2 : C.A1));
          }
        }
      }
      // Subtle red rim accent stripe ticks
      for (let i = 0; i < 4; i++) {
        const a = ang + i * Math.PI / 2;
        px(cx + Math.cos(a) * 7.4, cy + Math.sin(a) * 7.4, C.R2);
        px(cx + Math.cos(a + 0.14) * 7.4, cy + Math.sin(a + 0.14) * 7.4, C.R3);
      }
      // Rotating wire spokes (8 crisp alternating highlights)
      for (let i = 0; i < 8; i++) {
        const a = ang + i * Math.PI / 4;
        const sx = cx + Math.cos(a) * 6.7;
        const sy = cy + Math.sin(a) * 6.7;
        line(cx, cy, sx, sy, i % 2 === 0 ? C.A3 : C.A2);
      }
      // Amber spoke reflector orbiting near rim
      const rx = cx + Math.cos(ang + 0.65) * 5.2;
      const ry = cy + Math.sin(ang + 0.65) * 5.2;
      disk(rx, ry, 0.95, C.G2);
      px(rx, ry, C.G3);
      // Brake disc rotor inside hub
      disk(cx, cy, 2.7, (x, y, dx, dy) => (dx + dy < 0 ? C.A2 : C.A0));
      disk(cx, cy, 1.4, C.D1);
      px(cx - 0.5, cy - 0.5, C.A3);
    }, C.K);
  }

  function render(f) {
    buf.fill(0);
    // Smooth spinning angle (2 full revolutions per 48 frames = 24f/rev)
    const wheelAng = (f * Math.PI * 2) / 16;
    const crankAng = (f * Math.PI * 2) / 24;
    // Slight trail bounce on sprung red frame (wheels stay grounded)
    const bounce = Math.round(Math.sin(f * Math.PI / 6) * 0.65);

    const rear = [20, 46];
    const front = [52, 46];
    const bb = [34, 45 + bounce];       // bottom bracket / crank hub
    const seatTop = [30, 29 + bounce];  // seat cluster
    const headTop = [46, 26 + bounce];  // head tube top
    const headBot = [48, 32 + bounce];  // head tube bottom

    // Kicked-up tiny dust puffs trailing behind rear tire
    const pPhase = f % 24;
    if (pPhase < 16) {
      outlined(() => {
        const px1 = 9 + (pPhase < 8 ? 1 : 0);
        const py1 = 55 - Math.floor(pPhase * 0.35);
        const r1 = pPhase < 5 ? 1.8 : (pPhase < 11 ? 2.3 : 1.3);
        disk(px1, py1, r1, (x, y, dx, dy) => dy < 0 ? C.P2 : C.P1);
        if (pPhase > 5 && pPhase < 14) {
          disk(px1 - 1, py1 - 3, 1.3, C.P1);
        }
      }, C.K);
    }

    // Rear & front knobby wheels
    drawWheel(rear[0], rear[1], wheelAng);
    drawWheel(front[0], front[1], wheelAng);

    // Back-side chain line & rear derailleur sprocket
    outlined(() => {
      line(rear[0], rear[1] - 2, bb[0], bb[1] - 3, C.A0);
      line(rear[0], rear[1] + 2, bb[0], bb[1] + 3, C.A1);
      disk(rear[0], rear[1], 2.2, C.A1);
      // Small derailleur arm hanging below rear axle
      line(rear[0], rear[1] + 1, rear[0] + 1, rear[1] + 4, C.D1);
      px(rear[0] + 1, rear[1] + 4, C.A2);
    }, C.K);

    // Sporty crimson mountain bike frame + suspension fork + handlebars + saddle
    const redRamp = [C.R0, C.R1, C.R2, C.R3, C.R4];
    const forkRamp = [C.A0, C.A1, C.A2, C.A3];
    const darkRamp = [C.D0, C.D1, C.D2];

    outlined(() => {
      // Rear triangle stays (chainstay + seatstay)
      tube(rear[0], rear[1], bb[0], bb[1], 1.15, redRamp);
      tube(rear[0], rear[1], seatTop[0], seatTop[1] + 1, 1.1, redRamp);
      // Main diamond front triangle (crisp sporty hydroformed tubes)
      tube(bb[0], bb[1], seatTop[0], seatTop[1], 1.45, redRamp);
      tube(bb[0], bb[1], headBot[0], headBot[1], 1.65, redRamp);
      tube(seatTop[0], seatTop[1], headTop[0], headTop[1], 1.5, redRamp);
      // Head tube gusset
      tube(headTop[0], headTop[1], headBot[0], headBot[1], 1.75, redRamp);
      // Crisp white specular flash on top tube
      line(seatTop[0] + 2, seatTop[1] - 1, headTop[0] - 2, headTop[1] - 1, C.R4);
      // White sport decal stripe along down tube
      line(bb[0] + 4, bb[1] - 4, headBot[0] - 4, headBot[1] + 4, C.A3);

      // Front suspension fork (lower red leg + gold seal + silver upper stanchion)
      tube(headBot[0], headBot[1], 50, 38 + bounce, 1.3, forkRamp);
      tube(49, 37 + bounce, 51, 39 + bounce, 1.65, [C.G0, C.G1, C.G2]); // amber dust seal
      tube(50, 38 + bounce, front[0], front[1], 1.6, redRamp);
      // Disc caliper hint near front hub
      disk(front[0] - 2, front[1] - 1, 1.2, C.D1);

      // Seatpost & sporty contoured saddle
      tube(seatTop[0], seatTop[1], 28, 22 + bounce, 1.1, forkRamp);
      tube(23, 21 + bounce, 33, 22 + bounce, 1.55, darkRamp);
      line(24, 20 + bounce, 32, 21 + bounce, C.D2); // saddle sheen
      px(33, 21 + bounce, C.R3); // tiny red saddle tail stripe

      // Stem, riser handlebars, dark rubber grips & brake lever
      tube(headTop[0], headTop[1], 45, 21 + bounce, 1.25, forkRamp);
      tube(45, 21 + bounce, 43, 18 + bounce, 1.25, forkRamp); // swept stem
      tube(41, 18 + bounce, 50, 19 + bounce, 1.4, darkRamp); // handlebar grip profile
      px(41, 18 + bounce, C.R2); // red bar-end plug
      line(45, 20 + bounce, 48, 22 + bounce, C.A2); // brake lever
      // Little front curved mudguard lip under head tube
      line(48, 33 + bounce, 54, 32 + bounce, C.D1);
      line(49, 32 + bounce, 53, 31 + bounce, C.D2);
      // Rear fender mini flap
      line(18, 33 + bounce, 25, 31 + bounce, C.D1);
      line(19, 32 + bounce, 24, 30 + bounce, C.D2);
    }, C.K);

    // Spinning crankset, chainring teeth, and pedals
    outlined(() => {
      // Front chainring gear
      disk(bb[0], bb[1], 4.2, (x, y, dx, dy) => {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 3.2) return C.A1;
        return d < 1.6 ? C.D0 : C.A2;
      });
      // Spinning cutout bolts on chainring
      for (let i = 0; i < 4; i++) {
        const a = crankAng + i * Math.PI / 2;
        px(bb[0] + Math.cos(a) * 2.5, bb[1] + Math.sin(a) * 2.5, C.D0);
      }
      // Near & far crank arms + flat pedals (kept level!)
      const farX = bb[0] + Math.cos(crankAng + Math.PI) * 5.6;
      const farY = bb[1] + Math.sin(crankAng + Math.PI) * 5.6;
      const nearX = bb[0] + Math.cos(crankAng) * 5.6;
      const nearY = bb[1] + Math.sin(crankAng) * 5.6;
      // Draw far pedal behind slightly darker
      line(bb[0], bb[1], farX, farY, C.A0);
      line(farX - 2, farY, farX + 2, farY, C.D0);
      // Draw near crank arm brighter
      tube(bb[0], bb[1], nearX, nearY, 1.0, [C.A1, C.A2, C.A3]);
      line(nearX - 2, nearY, nearX + 2, nearY, C.D1);
      px(nearX - 1, nearY, C.G2); px(nearX + 1, nearY, C.G2); // pedal reflector
    }, C.K);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return veh_mountain_bike_16bit;
},
function(){
const veh_fishing_boat_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // White hull / cabin
    W0: "#8d9cb8", W1: "#c5d1e6", W2: "#eaf1fc", W3: "#ffffff",
    // Cobalt fishing boat blue
    B0: "#123266", B1: "#1f569e", B2: "#3382d6", B3: "#75b5f5",
    // Lower hull anti-fouling red-rust
    H0: "#591a24", H1: "#962d36", H2: "#cf4a46",
    // Wood deck & mast
    M0: "#4d2b1c", M1: "#7d4a2d", M2: "#b57444", M3: "#e0a56c",
    // Cabin glass windows
    G0: "#18334d", G1: "#2d6082", G2: "#5fa8c9", G3: "#c9f2ff",
    // Life ring & pennant orange-red
    O0: "#8c2618", O1: "#e04826", O2: "#ff8c42", O3: "#ffd97d",
    // Ocean waves & foam
    S0: "#0d3b66", S1: "#18649e", S2: "#2e96d1", S3: "#6ed0f0", S4: "#f2fbff",
    // Cabin lamp glow
    Y0: "#ffbe3b", Y1: "#fff5b8"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, col) {
    let lo = S, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.02;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof col === "function" ? col(x, y) : col);
        }
      }
    }
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function render(f) {
    buf.fill(0);
    const phase = (f * Math.PI * 2) / 48;
    // Gentle ocean rock & vertical bobbing
    const bob = Math.sin(phase) * 1.9;
    const tilt = Math.sin(phase - 0.7) * 0.055; // subtle pitch angle
    const cx = 36, cy = 44;
    const rp = (x, y) => {
      const dx = x - cx, dy = y - cy;
      return [
        cx + dx * Math.cos(tilt) - dy * Math.sin(tilt),
        cy + dx * Math.sin(tilt) + dy * Math.cos(tilt) + bob
      ];
    };

    // Back wave ridge behind hull
    outlined(() => {
      for (let x = 7; x <= 64; x++) {
        const top = 48 + Math.sin(x * 0.22 + phase * 2) * 2.2 + Math.cos(x * 0.11 - phase) * 1.1;
        for (let y = Math.round(top); y <= 57; y++) {
          px(x, y, y < top + 1.4 ? C.S3 : (y < top + 4 ? C.S2 : C.S1));
        }
      }
    }, C.K);

    // Tall wooden mast, radar dome, stay rigging & waving orange-red flag
    outlined(() => {
      const mBase = rp(39, 32);
      const mTop = rp(39, 10);
      // Support rigging lines
      const rigF = rp(53, 39);
      const rigB = rp(22, 37);
      seg(mTop[0], mTop[1] + 5, rigF[0], rigF[1], C.W0);
      seg(mTop[0], mTop[1] + 4, rigB[0], rigB[1], C.W0);
      // Main mast pole + crossbar
      seg(mBase[0] - 1, mBase[1], mTop[0] - 1, mTop[1], C.M0);
      seg(mBase[0], mBase[1], mTop[0], mTop[1], C.M2);
      seg(mBase[0] + 1, mBase[1], mTop[0] + 1, mTop[1], C.M3);
      const barL = rp(33, 18), barR = rp(45, 18);
      seg(barL[0], barL[1], barR[0], barR[1], C.M2);
      // Small masthead navigation lantern
      const lampOn = (Math.floor(f / 6) % 2 === 0);
      disk(mTop[0], mTop[1] - 1, 1.5, lampOn ? C.Y1 : C.Y0);
      // Fluttering pennant flag trailing left behind mast
      const fLen = 17;
      for (let i = 0; i < fLen; i++) {
        const w = Math.sin(phase * 3 - i * 0.45) * (0.4 + i * 0.14);
        const h = Math.max(0.6, 3.6 * (1 - i / (fLen + 1)));
        const fx = mTop[0] - 1 - i;
        const fy = mTop[1] + 4 + w;
        for (let dy = -Math.floor(h); dy <= Math.floor(h); dy++) {
          const c = (dy < -1) ? C.O2 : (i % 5 === 2 && Math.abs(dy) < 2 ? C.O3 : (dy > 1 ? C.O0 : C.O1));
          px(fx, fy + dy, c);
        }
      }
      // Small white radar pot on crossbar
      const rd = rp(42, 16);
      rect(rd[0] - 2, rd[1] - 1, 5, 2, C.W2);
      px(rd[0] - 1, rd[1] - 1, C.W3);
    }, C.K);

    // Cozy wheelhouse cabin
    outlined(() => {
      const cPts = [rp(26, 25), rp(43, 25), rp(45, 40), rp(25, 40)];
      poly(cPts, (x, y) => {
        const rel = y - (26 + bob);
        if (rel < 2) return C.W3;
        if (x < 29) return C.W1;
        return rel > 10 ? C.W1 : C.W2;
      });
      // Blue cabin roof overhang with bright top edge
      const rPts = [rp(24, 24), rp(45, 24), rp(46, 27), rp(24, 27)];
      poly(rPts, (x, y) => y < 25 + bob ? C.B3 : (y < 26 + bob ? C.B2 : C.B1));
      // Small chimney/exhaust pipe on cabin roof
      const ex0 = rp(30, 19), ex1 = rp(33, 24);
      poly([ex0, [ex0[0] + 3, ex0[1]], ex1, [ex1[0] - 3, ex1[1]]], C.H1);
      seg(ex0[0], ex0[1], ex0[0] + 2, ex0[1], C.H2);
      // Warm little smoke puff rising from exhaust
      const sm = (f % 16);
      if (sm < 12) {
        disk(ex0[0] - sm * 0.45, ex0[1] - 2 - sm * 0.5, sm < 5 ? 1.3 : 1.9, sm < 6 ? C.W3 : C.W1);
      }
      // Front angled cabin bridge windows
      const w1 = [rp(28, 29), rp(34, 29), rp(34, 34), rp(28, 34)];
      const w2 = [rp(36, 29), rp(42, 29), rp(43, 34), rp(36, 34)];
      const winCol = (x, y) => {
        if ((x + y) % 7 === 0) return C.G3;
        return y < 31 + bob ? C.G2 : C.G1;
      };
      poly(w1, winCol);
      poly(w2, winCol);
      // Cabin wooden door + round porthole
      const dPts = [rp(28, 35), rp(32, 35), rp(32, 40), rp(28, 40)];
      poly(dPts, C.M1);
      const hp = rp(30, 37);
      px(hp[0], hp[1], C.Y1);
      // Hanging orange-white life ring on cabin wall
      const lr = rp(38, 37);
      disk(lr[0], lr[1], 2.5, (x, y, dx, dy) => {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 1.0) return C.W1;
        return Math.abs(dx) < 0.7 || Math.abs(dy) < 0.7 ? C.W3 : C.O1;
      });
    }, C.K);

    // Classic fishing boat hull (white upper hull, vivid cobalt stripe, deep red waterline)
    outlined(() => {
      // Deck wooden rail along bow & stern
      const rail = [rp(10, 38), rp(59, 36), rp(57, 40), rp(11, 41)];
      poly(rail, C.M2);
      // Main sculpted hull body
      const hull = [
        rp(11, 39), rp(60, 36), rp(56, 46), rp(51, 52),
        rp(17, 52), rp(13, 47)
      ];
      poly(hull, (x, y) => {
        const localY = y - bob;
        if (localY < 41.5) return x > 50 ? C.W3 : C.W2;
        if (localY < 44.5) return C.B2;
        if (localY < 46.2) return C.B1;
        if (localY < 48.0) return C.H2;
        return C.H1;
      });
      // Bold bow highlight & shadow under sheer curve
      const shear = [rp(11, 39), rp(60, 36)];
      seg(shear[0][0], shear[0][1], shear[1][0], shear[1][1], C.W3);
      const bStripe = [rp(12, 43), rp(58, 41)];
      seg(bStripe[0][0], bStripe[0][1], bStripe[1][0], bStripe[1][1], C.B3);
      // Round hull porthole windows along side
      for (const hx of [21, 29]) {
        const ph = rp(hx, 43);
        disk(ph[0], ph[1], 1.5, C.G0);
        px(ph[0], ph[1] - 1, C.G3);
      }
      // Hanging dark rubber tire fender over hull side
      const fd = rp(45, 45);
      disk(fd[0], fd[1], 2.0, C.K);
      disk(fd[0], fd[1], 1.0, C.W0);
      // Hanging bow anchor tip
      const an = rp(53, 43);
      seg(an[0], an[1], an[0] - 1, an[1] + 4, C.B0);
      px(an[0] - 2, an[1] + 3, C.W1);
      px(an[0], an[1] + 3, C.W1);
    }, C.K);

    // Sculpted layered foreground ocean waves with animated white foam curls
    outlined(() => {
      for (let x = 5; x <= 66; x++) {
        // Taper waves cleanly into rounded crescent hull base
        const edge = Math.abs(x - 36) / 31;
        const bot = 59.5 - edge * edge * 7.5;
        const crest = 50.5 + Math.sin(x * 0.24 - phase * 2) * 2.1 + Math.cos(x * 0.14 + phase) * 1.2;
        if (crest >= bot) continue;
        for (let y = Math.round(crest); y <= Math.round(bot); y++) {
          const d = y - crest;
          if (d < 1.7) px(x, y, ((x + Math.floor(f / 3)) % 7 < 4) ? C.S4 : C.S3);
          else if (d < 3.6) px(x, y, C.S3);
          else if (d < 6.0) px(x, y, C.S2);
          else if (d < 8.4) px(x, y, C.S1);
          else px(x, y, C.S0);
        }
      }
      // Secondary lively front crest curl
      for (let x = 11; x <= 61; x++) {
        const c2 = 54.0 + Math.sin(x * 0.29 + phase * 2 + 1.4) * 1.6;
        if ((x + Math.floor(f / 2)) % 9 < 5) {
          px(x, c2, C.S4);
          px(x, c2 + 1, C.S3);
        }
      }
      // Cheerful bow spray droplets splashing at prow
      const sp = f % 16;
      const bowX = 57 + (sp % 4) * 0.5;
      const bowY = 47 + Math.sin(phase) - (sp < 8 ? sp * 0.45 : (16 - sp) * 0.35);
      disk(bowX, bowY, sp < 10 ? 1.4 : 0.9, C.S4);
      if (sp > 4 && sp < 14) {
        px(bowX + 3, bowY - 2, C.S4);
        px(bowX + 2, bowY + 2, C.S3);
      }
    }, C.K);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return veh_fishing_boat_16bit;
},
function(){
const veh_sail_yacht_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Billowing crisp white sails
    C0: "#8ea8cc", C1: "#bdcfe8", C2: "#e1ecfa", C3: "#ffffff",
    // Sail seam / warm sun highlight tint
    CS: "#fff9e6",
    // Yacht blue & navy hull
    B0: "#0f2e63", B1: "#1a529c", B2: "#2e84d6", B3: "#6ebeff",
    // Keel / accent stripe crimson-coral
    R0: "#9c2230", R1: "#e64845", R2: "#ff8c75",
    // Wooden mast & deck teak
    M0: "#542e1b", M1: "#8f532c", M2: "#c9854a", M3: "#f0b978",
    // Refreshing ocean & sparkles
    S0: "#0c3c6e", S1: "#156cb0", S2: "#2ca6e0", S3: "#75d9f5", S4: "#f2fcff"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, col) {
    let lo = S, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.02;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof col === "function" ? col(x, y) : col);
        }
      }
    }
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y) : col);
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function star(x, y, r) {
    if (r <= 0) return;
    px(x, y, C.C3);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? C.S3 : C.S4;
      px(x - k, y, col); px(x + k, y, col);
      px(x, y - k, col); px(x, y + k, col);
    }
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    const bob = Math.sin(ph) * 1.6;
    const billow = 3.5 + Math.sin(ph * 2) * 1.8; // wind breathing in sail!
    const mastX = 35;

    // Far horizon wave rim behind hull
    outlined(() => {
      for (let x = 9; x <= 62; x++) {
        const edge = Math.abs(x - 36) / 27;
        const w = 50.5 + Math.sin(x * 0.23 + ph * 2) * 1.8;
        if (edge > 0.96) continue;
        for (let y = Math.round(w); y <= 56; y++) {
          px(x, y, y < w + 1.5 ? C.S3 : C.S2);
        }
      }
    }, C.K);

    // Tall billowing jib sail (front right triangle filling briskly with wind)
    outlined(() => {
      const topY = 12 + bob;
      const botY = 44 + bob;
      const tipX = 59;
      const rows = Math.round(botY - topY);
      for (let j = 0; j <= rows; j++) {
        const t = j / rows;
        const y = topY + j;
        const left = mastX + 2 + t * 2.5 - Math.sin(t * Math.PI) * (billow * 0.35);
        const right = mastX + 2 + t * (tipX - mastX - 2) + Math.sin(t * Math.PI) * (billow * 0.65);
        for (let x = Math.round(left); x <= Math.round(right); x++) {
          const u = (x - left) / Math.max(1, right - left);
          // Blue accent stripe near bottom-front corner + curved belly shading
          if (t > 0.80 && t < 0.88) px(x, y, u > 0.5 ? C.B2 : C.B1);
          else if (u < 0.18) px(x, y, C.C0);
          else if (u < 0.38) px(x, y, C.C1);
          else if (u < 0.68) px(x, y, C.C2);
          else px(x, y, C.C3);
        }
      }
      // Subtle stitched panel seams curving across jib
      for (const st of [0.35, 0.62]) {
        const y = topY + rows * st;
        const lx = mastX + 2 + st * 2 - Math.sin(st * Math.PI) * (billow * 0.35);
        const rx = mastX + 2 + st * (tipX - mastX - 2) + Math.sin(st * Math.PI) * (billow * 0.65);
        seg(lx, y, rx, y + 1, C.C1);
      }
    }, C.K);

    // Heroic large curved triangular mainsail (left side behind mast)
    outlined(() => {
      const topY = 10 + bob;
      const botY = 42 + bob;
      const rows = Math.round(botY - topY);
      for (let j = 0; j <= rows; j++) {
        const t = j / rows;
        const y = topY + j;
        const left = mastX - 1 - Math.pow(t, 0.88) * 23 - Math.sin(t * Math.PI) * billow;
        const right = mastX - 1 - Math.sin(t * Math.PI) * (billow * 0.25);
        for (let x = Math.round(left); x <= Math.round(right); x++) {
          const u = (x - left) / Math.max(1, right - left);
          // Crisp crimson racing stripe band on upper sail
          if (t > 0.27 && t < 0.34) px(x, y, u > 0.3 ? C.R1 : C.R0);
          else if (t > 0.72 && t < 0.77) px(x, y, u > 0.3 ? C.B2 : C.B1);
          else if (u > 0.84) px(x, y, C.C0);
          else if (u > 0.64) px(x, y, C.C1);
          else if (u > 0.30) px(x, y, C.C2);
          else px(x, y, C.C3);
        }
      }
      // Subtle stitched horizontal sail seams following curve
      for (const st of [0.50, 0.65]) {
        const y = topY + rows * st;
        const lx = mastX - 1 - Math.pow(st, 0.88) * 23 - Math.sin(st * Math.PI) * billow;
        const rx = mastX - 1 - Math.sin(st * Math.PI) * (billow * 0.25);
        seg(lx, y, rx, y, C.C1);
      }
    }, C.K);

    // Tall wooden mast, horizontal boom & fluttering blue masthead ribbon
    outlined(() => {
      seg(mastX - 1, 9 + bob, mastX - 1, 46 + bob, C.M0);
      seg(mastX, 9 + bob, mastX, 46 + bob, C.M2);
      seg(mastX + 1, 9 + bob, mastX + 1, 46 + bob, C.M3);
      // Horizontal wooden boom under mainsail
      seg(10, 42 + bob, mastX, 42 + bob, C.M1);
      seg(10, 41 + bob, mastX, 41 + bob, C.M3);
      // Masthead fluttering wind pennant (streams left briskly!)
      for (let i = 0; i < 12; i++) {
        const wy = Math.sin(ph * 4 - i * 0.55) * (0.4 + i * 0.12);
        const hh = i < 4 ? 1 : 0;
        px(mastX - 2 - i, 9 + bob + wy, C.B2);
        if (hh) px(mastX - 2 - i, 10 + bob + wy, C.B3);
      }
      // Finial brass knob atop mast
      disk(mastX, 8 + bob, 1.3, C.CS);
    }, C.K);

    // Crisp sleek yacht hull (bright white cabin deck, azure sheer stripe, deep blue lower hull)
    outlined(() => {
      // Cozy streamlined cabin bump on deck
      const cab = [[24, 42 + bob], [42, 42 + bob], [46, 46 + bob], [21, 46 + bob]];
      poly(cab, (x, y) => y < 44 + bob ? C.C3 : C.C2);
      // Small oval yacht cabin windows
      disk(30, 44 + bob, 1.1, C.B0);
      disk(36, 44 + bob, 1.1, C.B0);
      px(30, 43 + bob, C.S3); px(36, 43 + bob, C.S3);
      // Wooden deck trim line
      seg(14, 45 + bob, 61, 43 + bob, C.M2);
      // Sleek curved racing hull
      const hull = [
        [12, 46 + bob], [62, 43 + bob], [55, 51 + bob],
        [47, 54 + bob], [19, 54 + bob], [14, 50 + bob]
      ];
      poly(hull, (x, y) => {
        const ly = y - bob;
        if (ly < 46.5) return C.C3;
        if (ly < 48.2) return C.R1; // crisp red boot stripe
        if (ly < 50.8) return C.B2;
        if (ly < 52.8) return C.B1;
        return C.B0;
      });
      // Specular bow sheen
      seg(55, 44 + bob, 60, 43 + bob, C.C3);
      seg(18, 49 + bob, 54, 47 + bob, C.B3);
    }, C.K);

    // Sparkling foreground blue sea waves & brisk bow spray
    outlined(() => {
      for (let x = 7; x <= 65; x++) {
        const edge = Math.abs(x - 36) / 29;
        const bot = 61 - edge * edge * 7.5;
        const top = 51.5 + Math.sin(x * 0.25 - ph * 2) * 1.9 + Math.cos(x * 0.16 + ph) * 1.1;
        if (top >= bot) continue;
        for (let y = Math.round(top); y <= Math.round(bot); y++) {
          const d = y - top;
          if (d < 1.5) px(x, y, ((x + Math.floor(f / 2)) % 8 < 5) ? C.S4 : C.S3);
          else if (d < 3.4) px(x, y, C.S3);
          else if (d < 5.7) px(x, y, C.S2);
          else if (d < 8.0) px(x, y, C.S1);
          else px(x, y, C.S0);
        }
      }
      // Animated curved foam spray splashing high at right bow
      const sp = f % 12;
      const sx = 59 + sp * 0.25;
      const sy = 48 - Math.sin((sp / 12) * Math.PI) * 5.5;
      disk(sx, sy, sp < 7 ? 1.6 : 1.0, C.S4);
      disk(56 + (sp % 5) * 0.6, 51 - (sp % 4), 1.3, C.S4);
      px(sx + 3, sy - 2, C.S4);
    }, C.K);

    // Twin refreshing sea sparkle glints (bow spray + wave crest)
    const g1 = (f - 6 + 48) % 48;
    if (g1 < 8) star(60, 42, [0, 1, 2, 3, 3, 2, 1, 0][g1]);
    const g2 = (f - 28 + 48) % 48;
    if (g2 < 8) star(22, 54, [0, 1, 2, 3, 2, 1, 0, 0][g2]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return veh_sail_yacht_16bit;
},
function(){
const veh_hot_air_balloon_star_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Sky-blue balloon envelope ramp
    B0: "#193b78", B1: "#2560ab", B2: "#4091e0", B3: "#75c2ff", B4: "#c9e8ff",
    // Alternating deeper royal-cyan gore panel
    A0: "#112f66", A1: "#1d4e99", A2: "#2e76c9", A3: "#5ba6f2",
    // Golden star motifs & scallop trim
    G0: "#9e5c10", G1: "#e69e1c", G2: "#ffd94a", G3: "#fff8c2",
    // Wicker basket warm browns
    W0: "#472716", W1: "#754325", W2: "#a8683a", W3: "#d99d66",
    // Rigging rope & iron burner ring
    R0: "#544759", R1: "#8f8396",
    // Burner flame
    F0: "#d63b1c", F1: "#ff8526", F2: "#ffd945", F3: "#ffffff",
    // Warm glow cast on lower skirt interior
    U0: "#853418", U1: "#cc6621", U2: "#ffb547"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // Hand-crafted crisp 5-point-feel star patch scaled for balloon surface
  function drawPatchStar(cx, cy, size, glint) {
    const cMain = glint ? C.G3 : C.G2;
    const cHi = C.G3;
    const cEdge = C.G1;
    if (size === 3) {
      px(cx, cy - 3, cHi);
      rect(cx - 1, cy - 2, 3, 2, cMain);
      rect(cx - 3, cy - 1, 7, 1, cHi);
      rect(cx - 2, cy, 5, 1, cMain);
      rect(cx - 1, cy + 1, 3, 1, cMain);
      px(cx - 2, cy + 2, cEdge); px(cx + 2, cy + 2, cEdge);
      px(cx - 1, cy - 2, cHi);
      px(cx, cy, C.G3);
    } else if (size === 2) {
      px(cx, cy - 2, cHi);
      rect(cx - 2, cy - 1, 5, 1, cMain);
      rect(cx - 1, cy, 3, 1, cMain);
      px(cx - 1, cy + 1, cEdge); px(cx + 1, cy + 1, cEdge);
      px(cx, cy - 1, cHi);
    } else {
      px(cx, cy - 1, cMain); px(cx, cy + 1, cEdge);
      px(cx - 1, cy, cMain); px(cx + 1, cy, cMain);
      px(cx, cy, cHi);
    }
  }

  function starGlint(x, y, r) {
    if (r <= 0) return;
    px(x, y, C.F3);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.G2 : C.G3;
      px(x - k, y, c); px(x + k, y, c);
      px(x, y - k, c); px(x, y + k, c);
    }
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    const bob = Math.round(Math.sin(ph) * 2.6);
    const cx = 36;
    const topY = 8 + bob;
    const botY = 47 + bob;
    const envH = botY - topY;
    const fPulse = [1, 2, 3, 2, 1, 2, 3, 3, 2, 1, 0, 1][f % 12];

    // Crossed rigging ropes connecting skirt ring to wicker basket
    outlined(() => {
      seg(cx - 7, botY - 1, cx - 6, 54 + bob, C.R0);
      seg(cx + 7, botY - 1, cx + 6, 54 + bob, C.R0);
      seg(cx - 3, botY, cx - 5, 54 + bob, C.R1);
      seg(cx + 3, botY, cx + 5, 54 + bob, C.R1);
    }, C.K);

    // Basket dark interior rim + dancing burner flame right in the throat gap!
    outlined(() => {
      // Burner nozzle iron frame
      rect(cx - 2, 51 + bob, 5, 2, C.R0);
      px(cx, 51 + bob, C.R1);
      // Animated flickering flame jet shooting up into balloon mouth
      const flH = 4 + fPulse;
      const sway = Math.round(Math.sin(f * Math.PI / 3) * 0.8);
      for (let j = 0; j < flH; j++) {
        const t = j / Math.max(1, flH - 1);
        const w = Math.max(0, Math.round((1 - t) * 2.6));
        const fy = 50 + bob - j;
        const fx = cx + Math.round(sway * t);
        for (let i = -w; i <= w; i++) {
          if (Math.abs(i) === w && w >= 2) px(fx + i, fy, C.F0);
          else if (t > 0.65) px(fx + i, fy, C.F0);
          else if (j <= 1 && Math.abs(i) <= 1) px(fx + i, fy, C.F3);
          else px(fx + i, fy, Math.abs(i) <= 1 ? C.F2 : C.F1);
        }
      }
    }, C.K);

    // Woven brown wicker basket
    outlined(() => {
      const bTop = 53 + bob, bBot = 62 + bob;
      for (let y = bTop; y <= bBot; y++) {
        const t = (y - bTop) / (bBot - bTop);
        const hw = Math.round(7.4 - t * 1.3);
        for (let x = cx - hw; x <= cx + hw; x++) {
          const u = (x - (cx - hw)) / (2 * hw);
          if (y <= bTop + 1) {
            // Rolled upper rim cushion
            px(x, y, u < 0.3 ? C.W3 : (u < 0.72 ? C.W2 : C.W1));
          } else if (y === bBot) {
            px(x, y, C.W0);
          } else {
            // Crisp alternating basket weave pattern
            const weave = ((Math.floor((x - cx + 10) / 2) + y) & 1);
            if (u < 0.28) px(x, y, weave ? C.W3 : C.W2);
            else if (u < 0.70) px(x, y, weave ? C.W2 : C.W1);
            else px(x, y, weave ? C.W1 : C.W0);
          }
        }
      }
      // Subtle diagonal cross-strap + sandbag accent on side
      px(cx - 5, bTop + 3, C.R0); px(cx + 5, bTop + 3, C.R0);
      px(cx - 7, bTop + 4, C.W1); px(cx - 7, bTop + 5, C.W0);
      px(cx + 7, bTop + 4, C.W1); px(cx + 7, bTop + 5, C.W0);
    }, C.K);

    // Main teardrop/bulbous sky-blue hot air balloon envelope with curved gores
    outlined(() => {
      const getHW = (t) => {
        if (t < 0.38) {
          const u = t / 0.38;
          return 21.2 * Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
        }
        const u = (t - 0.38) / 0.62;
        return 21.2 * (1 - Math.pow(u, 1.55) * 0.62);
      };

      for (let y = topY; y <= botY; y++) {
        const t = (y - topY) / envH;
        const hw = getHW(t);
        if (hw < 0.8) continue;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw; // -1..+1 across curved sphere width
          if (Math.abs(u) > 1) continue;
          // 5 curved longitudinal gore panels
          const alt = (Math.abs(u) > 0.24 && Math.abs(u) < 0.64);
          const seam = Math.abs(Math.abs(u) - 0.24) < 0.045 || Math.abs(Math.abs(u) - 0.64) < 0.045;
          // Warm glowing mouth interior near bottom skirt rim!
          if (t > 0.90) {
            if (Math.abs(u) < 0.72) {
              px(x, y, fPulse >= 2 ? C.U2 : C.U1);
            } else {
              px(x, y, C.U0);
            }
            continue;
          }
          // Decorative golden scallop band around lower skirt
          if (t > 0.80 && t <= 0.90) {
            const waveBand = Math.sin(u * Math.PI * 3.5);
            if (t > 0.84 + waveBand * 0.025) {
              px(x, y, u < -0.2 ? C.G3 : (u < 0.35 ? C.G2 : C.G0));
            } else {
              px(x, y, u < -0.3 ? C.G2 : C.G1);
            }
            continue;
          }
          // Spherical shading from upper-left sunlight
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          const ny = (t - 0.36) * 1.4;
          const lit = Math.max(0, Math.min(1, -0.45 * u - 0.42 * ny + 0.72 * z));
          if (seam) {
            px(x, y, lit > 0.5 ? C.A1 : C.B0);
          } else if (alt) {
            if (lit > 0.78) px(x, y, C.A3);
            else if (lit > 0.52) px(x, y, C.A2);
            else if (lit > 0.26) px(x, y, C.A1);
            else px(x, y, C.A0);
          } else {
            if (lit > 0.84) px(x, y, C.B4);
            else if (lit > 0.62) px(x, y, C.B3);
            else if (lit > 0.38) px(x, y, C.B2);
            else if (lit > 0.18) px(x, y, C.B1);
            else px(x, y, C.B0);
          }
        }
      }
      // Subtle lower-skirt bounce glow from burner flame
      if (fPulse >= 1) {
        for (let x = cx - 4; x <= cx + 4; x++) {
          px(x, botY - 4, C.G2);
        }
      }
      // Tiny golden crown cap button atop balloon
      rect(cx - 2, topY, 5, 2, C.G2);
      px(cx - 1, topY, C.G3);

      // Scattered golden star motifs wrapped harmoniously across the sphere!
      const glA = (f >= 4 && f <= 9);
      const glB = (f >= 28 && f <= 33);
      drawPatchStar(cx, 23 + bob, 3, glA);        // hero front center star
      drawPatchStar(cx - 11, 20 + bob, 2, false); // upper left
      drawPatchStar(cx + 12, 22 + bob, 2, glB);   // upper right
      drawPatchStar(cx - 10, 32 + bob, 2, false); // mid left
      drawPatchStar(cx + 9, 33 + bob, 2, false);  // mid right
      drawPatchStar(cx - 1, 14 + bob, 1, false);  // high crown star
      drawPatchStar(cx - 16, 26 + bob, 1, false); // edge foreshortened left
      drawPatchStar(cx + 16, 28 + bob, 1, false); // edge foreshortened right
      drawPatchStar(cx + 1, 35 + bob, 1, false);  // lower accent star
    }, C.K);

    // Sparkling air glints drifting around hero stars
    const s1 = (f - 4 + 48) % 48;
    if (s1 < 8) starGlint(cx - 19, 14 + bob, [0, 1, 2, 3, 2, 1, 0, 0][s1]);
    const s2 = (f - 26 + 48) % 48;
    if (s2 < 8) starGlint(cx + 21, 18 + bob, [0, 1, 2, 3, 3, 2, 1, 0][s2]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return veh_hot_air_balloon_star_16bit;
},
function(){
const veh_retro_rocket_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Brushed metallic silver hull
    S0: "#4c5670", S1: "#7582a1", S2: "#a8b6cf", S3: "#d9e4f5", S4: "#f7faff",
    // Classic retro crimson-red nose & fins
    R0: "#5e1121", R1: "#a31e2c", R2: "#e3393c", R3: "#ff7261", R4: "#ffc9bd",
    // Brass porthole bezel
    B0: "#6e4016", B1: "#b87624", B2: "#f0b842", B3: "#fff09c",
    // Space viewport glass
    W0: "#112240", W1: "#1f487a", W2: "#4284bd", W3: "#9bd7ff", W4: "#ffffff",
    // Exhaust iron bell
    I0: "#241e2e", I1: "#454057", I2: "#6f6b85",
    // Roaring jet exhaust flame
    F0: "#b82518", F1: "#ed5b21", F2: "#ff9e2b", F3: "#ffe259", F4: "#ffffff",
    // Tiny exhaust smoke curl
    M0: "#b3abc2", M1: "#e2deed", M2: "#ffffff"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function poly(pts, col) {
    let lo = S, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.02;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof col === "function" ? col(x, y) : col);
        }
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    // Slight energetic thrust vibration & float
    const vib = Math.round(Math.sin(ph * 4) * 1.1);
    const cx = 36;
    const oy = vib;

    // Animated roaring exhaust flame plume + falling ember beads
    outlined(() => {
      const fLen = 15 + [0, 2, 4, 2, 1, 3, 4, 1, 0, 2, 3, 1][f % 12];
      const topY = 47 + oy;
      for (let j = 0; j < fLen; j++) {
        const t = j / Math.max(1, fLen - 1);
        const sway = Math.sin(ph * 8 - j * 0.6) * (0.4 + t * 1.6);
        const hw = Math.max(0.5, (6.0 * (1 - Math.pow(t, 0.92))) + (t < 0.25 ? Math.sin(t * Math.PI * 4) * 1.1 : 0));
        const y = topY + j;
        if (y > 65) break;
        for (let i = Math.round(-hw); i <= Math.round(hw); i++) {
          const u = Math.abs(i) / hw;
          if (t < 0.28 && u < 0.48) px(cx + i + sway, y, C.F4);
          else if (t < 0.56 && u < 0.62) px(cx + i + sway, y, C.F3);
          else if (t < 0.78 && u < 0.76) px(cx + i + sway, y, C.F2);
          else if (u < 0.88 && t < 0.92) px(cx + i + sway, y, C.F1);
          else px(cx + i + sway, y, C.F0);
        }
      }
      // Detached sizzling orange-gold sparks kicking downward
      const sp1 = f % 12;
      const sp2 = (f + 6) % 12;
      if (sp1 < 9) px(cx - 5 - Math.floor(sp1 * 0.5), 51 + sp1 * 1.2 + oy, sp1 < 4 ? C.F3 : C.F1);
      if (sp2 < 9) px(cx + 5 + Math.floor(sp2 * 0.4), 52 + sp2 * 1.1 + oy, sp2 < 4 ? C.F3 : C.F2);
      // Small side billow puffs hugging nozzle exit
      const p1 = f % 16;
      disk(cx - 8 - (p1 % 4) * 0.5, 52 + Math.floor(p1 * 0.5) + oy, p1 < 9 ? 2.0 : 1.2, p1 < 8 ? C.M2 : C.M1);
      const p2 = (f + 8) % 16;
      disk(cx + 8 + (p2 % 4) * 0.5, 52 + Math.floor(p2 * 0.5) + oy, p2 < 9 ? 1.9 : 1.1, p2 < 8 ? C.M2 : C.M1);
    }, C.K);

    // Exhaust nozzle bell
    outlined(() => {
      poly([[cx - 5, 44 + oy], [cx + 5, 44 + oy], [cx + 7, 48 + oy], [cx - 7, 48 + oy]], (x, y) => {
        const u = (x - cx) / 7;
        if (u < -0.3) return C.I2;
        if (u < 0.35) return C.I1;
        return C.I0;
      });
    }, C.K);

    // Left & right swept retro tail fins (drawn behind/flanking body)
    outlined(() => {
      // Left fin (lit warmer)
      poly([
        [cx - 9, 31 + oy], [cx - 19, 41 + oy], [cx - 21, 51 + oy],
        [cx - 15, 48 + oy], [cx - 8, 43 + oy]
      ], (x, y) => {
        const d = (y - (32 + oy)) + (x - (cx - 19)) * -0.45;
        if (y < 36 + oy && x > cx - 14) return C.R4;
        if (d < 8) return C.R3;
        if (d < 15) return C.R2;
        return C.R1;
      });
      // Right fin (cool shadow side)
      poly([
        [cx + 9, 31 + oy], [cx + 19, 41 + oy], [cx + 21, 51 + oy],
        [cx + 15, 48 + oy], [cx + 8, 43 + oy]
      ], (x, y) => {
        const d = (y - (32 + oy));
        if (d < 5) return C.R2;
        if (d < 12) return C.R1;
        return C.R0;
      });
    }, C.K);

    // Main cylindrical retro rocket body & crimson pointed nose cone
    outlined(() => {
      const topY = 7 + oy;
      const botY = 45 + oy;
      const totalH = botY - topY;
      for (let y = topY; y <= botY; y++) {
        const t = (y - topY) / totalH;
        // Classic tapered bullet/torpedo retro silhouette
        let hw;
        if (t < 0.32) {
          hw = 10.6 * Math.pow(t / 0.32, 0.72);
        } else if (t < 0.68) {
          hw = 10.6 + Math.sin(((t - 0.32) / 0.36) * Math.PI) * 1.1;
        } else {
          const u = (t - 0.68) / 0.32;
          hw = 10.6 - u * 3.4;
        }
        if (hw < 0.6) continue;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw; // -1..+1 cylinder coordinate
          if (Math.abs(u) > 1) continue;
          const isNose = t < 0.30;
          const isBand = (t > 0.69 && t < 0.77) || (t > 0.90);
          if (isNose || isBand) {
            if (u < -0.58) px(x, y, C.R1);
            else if (u < -0.22) px(x, y, C.R4);
            else if (u < 0.08) px(x, y, C.R3);
            else if (u < 0.45) px(x, y, C.R2);
            else if (u < 0.76) px(x, y, C.R1);
            else px(x, y, C.R0);
          } else {
            // Gleaming brushed silver fuselage
            if (u < -0.62) px(x, y, C.S1);
            else if (u < -0.26) px(x, y, C.S4);
            else if (u < 0.05) px(x, y, C.S3);
            else if (u < 0.40) px(x, y, C.S2);
            else if (u < 0.72) px(x, y, C.S1);
            else px(x, y, C.S0);
          }
        }
      }
      // Subtle riveted metal panel seam below nose & at mid waist
      const seamY = [19 + oy, 33 + oy];
      for (const sy of seamY) {
        for (let x = cx - 9; x <= cx + 9; x += 3) px(x, sy, C.S0);
      }
    }, C.K);

    // Hero circular brass porthole pane on upper fuselage
    outlined(() => {
      const wy = 26 + oy;
      disk(cx, wy, 5.4, (x, y, dx, dy) => {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > 3.6) {
          if (dx + dy < -2.4) return C.B3;
          if (dx + dy < 1.2) return C.B2;
          if (dx + dy < 3.4) return C.B1;
          return C.B0;
        }
        // Deep blue space glass + diagonal specular highlight
        if (dx + dy < -1.6 && dx < 0.8) return C.W4;
        if (dx + dy < -0.2) return C.W3;
        if (dy > 1.2) return C.W0;
        return C.W1;
      });
      // Four tiny brass bezel bolts
      px(cx, wy - 4.4, C.B0); px(cx, wy + 4.4, C.B0);
      px(cx - 4.4, wy, C.B0); px(cx + 4.4, wy, C.B0);
    }, C.K);

    // Center-front vertical third fin projecting toward viewer!
    outlined(() => {
      poly([
        [cx - 2, 34 + oy], [cx + 2, 34 + oy],
        [cx + 3, 50 + oy], [cx, 52 + oy], [cx - 3, 50 + oy]
      ], (x, y) => {
        if (x < cx - 1) return C.R4;
        if (x <= cx) return C.R3;
        if (x === cx + 1) return C.R2;
        return C.R1;
      });
    }, C.K);

    // Tiny antenna needle spike gleaming on nose tip
    outlined(() => {
      px(cx, 5 + oy, C.S4);
      px(cx, 6 + oy, C.S3);
    }, C.K);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return veh_retro_rocket_16bit;
},
function(){
const nat_oak_tree_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Warm rugged oak bark
    B0: "#381f1a", B1: "#593224", B2: "#855033", B3: "#b3744a",
    // Rich lush oak foliage (cool dark emerald shadows -> sunny lime crowns)
    G0: "#143d2b", G1: "#1f6138", G2: "#388f41", G3: "#6bbf47", G4: "#b5eb67", G5: "#ebffab",
    // Mossy root turf patch
    M0: "#1e4f2d", M1: "#3c853f", M2: "#73bf4d",
    // Tiny sunbeam dapple glint
    Y0: "#fff7ad"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function poly(pts, col) {
    let lo = S, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.02;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof col === "function" ? col(x, y) : col);
        }
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // Organic scalloped oak leaf puff cluster with warm sunlit top and cool shadow base
  function drawPuff(cx, cy, rx, ry, biasLit) {
    const ramp = [C.G0, C.G1, C.G2, C.G3, C.G4];
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const ang = Math.atan2(dy, dx);
        // Subtle lumpy scalloped edge so puffs feel leafy, never geometric!
        const scallop = 1 + 0.08 * Math.sin(ang * 7 + cx * 0.4) + 0.05 * Math.cos(ang * 11);
        const u = dx / (rx * scallop), v = dy / (ry * scallop);
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const leafTex = Math.sin(x * 0.9 + y * 0.5) * Math.cos(x * 0.4 - y * 0.9) * 0.14;
        const lit = biasLit + (-0.36 * u - 0.54 * v + 0.46 * z) * 0.72 + leafTex + (bayer(x, y) - 0.5) * 0.14;
        const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor(lit * ramp.length)));
        px(x, y, ramp[idx]);
      }
    }
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    const swTop = Math.round(Math.sin(ph) * 1.45);
    const swMid = Math.round(Math.sin(ph - 0.6) * 0.85);
    const cx = 36;

    // Compact mossy grass mound anchoring tree roots
    outlined(() => {
      for (let y = 57; y <= 63; y++) {
        const t = (y - 57) / 6;
        const hw = Math.sqrt(Math.max(0, 1 - (t - 0.45) * (t - 0.45) * 2.1)) * 18.5;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          if (y === 57 || y === 58) px(x, y, C.M2);
          else if (y <= 60) px(x, y, C.M1);
          else px(x, y, C.M0);
        }
      }
      // Small grass blades flanking roots
      px(21, 56, C.M2); px(22, 57, C.M1);
      px(50, 56, C.M2); px(49, 57, C.M1);
    }, C.K);

    // Sturdy gnarled oak trunk with flared roots and bough forks
    outlined(() => {
      poly([
        [cx - 12, 60], [cx - 8, 56], [cx - 6, 46], [cx - 7, 36],
        [cx - 14, 30], [cx - 11, 28], [cx - 3, 33], [cx + 3, 33],
        [cx + 12, 28], [cx + 14, 30], [cx + 7, 36], [cx + 6, 46],
        [cx + 9, 56], [cx + 12, 60], [cx + 5, 61], [cx + 1, 59],
        [cx - 3, 61], [cx - 8, 60]
      ], (x, y) => {
        const u = (x - cx) / 7;
        // Vertical gnarled bark ridges
        const groove = Math.abs(Math.sin((x + Math.sin(y * 0.25) * 1.3) * 0.85)) < 0.22;
        if (y < 38) return u < -0.1 ? C.B1 : C.B0; // cast shadow directly beneath crown
        if (groove) return C.B0;
        if (u < -0.45) return C.B3;
        if (u < 0.15) return C.B2;
        if (u < 0.65) return C.B1;
        return C.B0;
      });
      // Cute dark hollow knothole in trunk
      disk(cx + 1, 47, 1.8, (x, y, dx, dy) => dy < -0.5 ? C.B3 : C.B0);
    }, C.K);

    // Layered billowing broad-leaf canopy puffs (bottom-back -> middle -> sunny top crown!)
    // Back deep shadow puffs first
    outlined(() => {
      drawPuff(cx - 15 + swMid, 31, 11.5, 9.5, 0.22);
      drawPuff(cx + 15 + swMid, 31, 12.0, 9.5, 0.14);
      drawPuff(cx + swMid, 33, 14.5, 9.0, 0.20);
    }, C.K);

    // Middle lush emerald foliage lobes
    outlined(() => {
      drawPuff(cx - 17 + swMid, 24, 10.5, 9.5, 0.42);
      drawPuff(cx + 16 + swMid, 24, 10.5, 9.5, 0.30);
      drawPuff(cx - 6 + swTop, 26, 12.5, 10.0, 0.48);
      drawPuff(cx + 7 + swTop, 26, 11.5, 9.5, 0.36);
    }, C.K);

    // Upper sunlit canopy crown
    outlined(() => {
      drawPuff(cx - 9 + swTop, 16, 10.5, 8.5, 0.62);
      drawPuff(cx + 9 + swTop, 17, 10.0, 8.0, 0.48);
      drawPuff(cx + swTop, 13, 11.0, 8.0, 0.68);
      // Hand-placed sunny leaf-tuft highlights on top-left crown
      px(cx - 5 + swTop, 9, C.G5); px(cx - 4 + swTop, 9, C.G5);
      px(cx - 12 + swTop, 13, C.G5); px(cx - 11 + swTop, 14, C.G4);
      px(cx - 19 + swMid, 20, C.G4);
      // Tiny dappled leaf clusters inside mid foliage
      const spots = [
        [cx - 8 + swTop, 20], [cx + 2 + swTop, 18], [cx - 13 + swMid, 26],
        [cx + 10 + swMid, 24], [cx - 3 + swMid, 29]
      ];
      for (const [sx, sy] of spots) {
        px(sx, sy, C.G4); px(sx + 1, sy, C.G3);
      }
    }, C.K);

    // Softly twinkling dappled sunbeam sparkles (木漏れ日) across oak leaves
    const sp1 = (f - 4 + 48) % 48;
    if (sp1 < 10) {
      const x = cx - 9 + swTop, y = 14;
      px(x, y, C.Y0);
      if (sp1 >= 2 && sp1 <= 6) {
        px(x - 1, y, C.G5); px(x + 1, y, C.G5);
        px(x, y - 1, C.G5); px(x, y + 1, C.G5);
      }
    }
    const sp2 = (f - 22 + 48) % 48;
    if (sp2 < 10) {
      const x = cx + 8 + swTop, y = 21;
      px(x, y, C.Y0);
      if (sp2 >= 2 && sp2 <= 6) {
        px(x - 1, y, C.G5); px(x + 1, y, C.G5);
        px(x, y - 1, C.G5); px(x, y + 1, C.G5);
      }
    }
    const sp3 = (f - 36 + 48) % 48;
    if (sp3 < 8) {
      const x = cx - 15 + swMid, y = 27;
      px(x, y, C.G5);
      if (sp3 >= 2 && sp3 <= 5) {
        px(x, y - 1, C.Y0); px(x, y + 1, C.G4);
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return nat_oak_tree_16bit;
},
function(){
const nat_pine_tree_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Deep cool evergreen pine needles
    P0: "#0e2e30", P1: "#174a3e", P2: "#26704e", P3: "#409e60", P4: "#75cc78", P5: "#b7f0a5",
    // Warm bark trunk & pinecones
    B0: "#381e19", B1: "#5e3324", B2: "#8f5133", B3: "#bf794d",
    // Soft pale moss ground cushion
    M0: "#193e33", M1: "#2e6d4d", M2: "#5ea368",
    // Delicate pale twinkling light
    L0: "#d4ffd9", L1: "#fff8c4"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function disk(cx, cy, r, col) {
    const rr = r + 0.35;
    for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
      for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= rr * rr) px(x, y, typeof col === "function" ? col(x, y, dx, dy) : col);
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // Draws one lush serrated evergreen bough tier with drooping needle scallops
  function drawTier(cx, topY, botY, topW, botW, swayTop, swayBot) {
    const h = botY - topY;
    const lobes = 5;
    for (let y = topY; y <= botY + 3; y++) {
      const t = (y - topY) / h;
      const sx = swayTop + (swayBot - swayTop) * Math.min(1, t);
      const halfW = topW + (botW - topW) * Math.pow(Math.min(1, Math.max(0, t)), 0.9);
      for (let x = Math.floor(cx + sx - halfW - 1); x <= Math.ceil(cx + sx + halfW + 1); x++) {
        const u = (x - (cx + sx)) / Math.max(1, halfW);
        if (Math.abs(u) > 1.0) continue;
        // Drooping serrated pine finger fringe along bottom rim
        const fringe = 2.6 * Math.abs(Math.sin(u * Math.PI * lobes * 0.5)) * (1 - 0.15 * Math.abs(u));
        const bottomEdge = botY - 0.6 + fringe + (1 - u * u) * 1.4;
        if (y > bottomEdge) continue;
        const distFromBot = bottomEdge - y;
        // Sunlit top-left side vs deep cool shadow on right and bottom underhang
        const needle = ((Math.round(x * 1.3 + y * 0.7) & 3) === 0) ? 0.08 : 0;
        const shade = 0.55 - u * 0.34 - (1 - t) * -0.10 - (distFromBot < 2.2 ? 0.36 : 0) + needle;
        if (t < 0.12 && u < 0.15) px(x, y, C.P4);
        else if (distFromBot < 1.3) px(x, y, u < -0.2 ? C.P1 : C.P0);
        else if (shade > 0.76 && u < -0.15) px(x, y, C.P5);
        else if (shade > 0.58) px(x, y, C.P4);
        else if (shade > 0.40) px(x, y, C.P3);
        else if (shade > 0.22) px(x, y, C.P2);
        else if (shade > 0.08) px(x, y, C.P1);
        else px(x, y, C.P0);
      }
    }
    // Crisp bright edge flicks along upper-left drooping ridges
    for (let k = 0; k < 4; k++) {
      const f = k / 4;
      const hx = cx + swayTop + (swayBot - swayTop) * f - (topW + (botW - topW) * f) * 0.7;
      const hy = topY + h * f;
      px(hx, hy, C.P5);
    }
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    const sw1 = Math.sin(ph) * 0.6;
    const sw2 = Math.sin(ph - 0.5) * 1.25;
    const sw3 = Math.sin(ph - 0.9) * 2.0;
    const cx = 36;

    // Compact cool mossy base cushion
    outlined(() => {
      for (let y = 59; y <= 63; y++) {
        const hw = y === 59 ? 10 : (y <= 61 ? 13 : 10);
        for (let x = cx - hw; x <= cx + hw; x++) {
          px(x, y, y === 59 ? C.M2 : (y <= 61 ? C.M1 : C.M0));
        }
      }
    }, C.K);

    // Sturdy brown trunk with subtle flared roots
    outlined(() => {
      for (let y = 47; y <= 61; y++) {
        const t = (y - 47) / 14;
        const hw = 3.4 + (t > 0.7 ? (t - 0.7) * 9 : 0);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (y < 51) px(x, y, C.B0);
          else if (u < -0.35) px(x, y, C.B3);
          else if (u < 0.25) px(x, y, C.B2);
          else px(x, y, C.B1);
        }
      }
    }, C.K);

    // Three balanced lush tiered evergreen bough layers (bottom -> mid -> top spire)
    outlined(() => {
      drawTier(cx, 33, 50, 8, 22.5, sw2 * 0.5, sw1);
    }, C.K);
    // Cute little pinecone tucked on bottom-right bough
    outlined(() => {
      disk(cx + 12 + sw1, 49, 2.0, (x, y, dx, dy) => dy < 0 ? C.B3 : C.B1);
      px(cx + 12 + sw1, 50, C.B0);
    }, C.K);

    outlined(() => {
      drawTier(cx, 20, 36, 5.5, 17.5, sw2, sw2 * 0.5);
    }, C.K);
    // Tiny pinecone tucked on mid-left bough
    outlined(() => {
      disk(cx - 10 + sw2 * 0.5, 35, 1.8, (x, y, dx, dy) => dy < 0 ? C.B3 : C.B1);
    }, C.K);

    outlined(() => {
      drawTier(cx, 8, 23, 0.8, 12.2, sw3, sw2);
      // Crisp bright tip highlight at spire peak
      px(cx + sw3, 7, C.P4);
      px(cx + sw3, 8, C.P5);
    }, C.K);

    // Delicate pale lights flickering softly on needle tips
    const tw = (at, x, y, col) => {
      const d = (f - at + 48) % 48;
      if (d < 8) {
        px(x, y, C.L1);
        if (d >= 2 && d <= 5) {
          px(x - 1, y, col); px(x + 1, y, col);
          px(x, y - 1, col); px(x, y + 1, col);
        }
      }
    };
    tw(3, cx - 6 + sw2, 18, C.L0);
    tw(18, cx + 10 + sw2, 31, C.L0);
    tw(31, cx - 14 + sw1, 45, C.L0);
    tw(40, cx + 2 + sw3, 11, C.L0);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return nat_pine_tree_16bit;
},
function(){
const nat_cherry_blossom_tree_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Deep warm cherry bark
    B0: "#301924", B1: "#522a33", B2: "#7a4146", B3: "#a8615d",
    // Full-bloom pastel sakura blossom clouds
    P0: "#9c3e62", P1: "#c95d82", P2: "#f08ab0", P3: "#ffb5cf", P4: "#ffdce8", P5: "#fff5f8",
    // Golden tiny flower center specks
    Y0: "#ffda70",
    // Soft spring moss cushion under roots
    M0: "#244d33", M1: "#4b8c4c", M2: "#83c965"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, col) {
    let lo = S, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.02;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof col === "function" ? col(x, y) : col);
        }
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function blossomCloud(cx, cy, rx, ry, bias) {
    const ramp = [C.P0, C.P1, C.P2, C.P3, C.P4, C.P5];
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const a = Math.atan2(dy, dx);
        const fluff = 1 + 0.09 * Math.sin(a * 8 + cx * 0.5) + 0.05 * Math.cos(a * 5);
        const u = dx / (rx * fluff), v = dy / (ry * fluff);
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const petal = ((x * 7 + y * 13) & 7) === 0 ? 0.14 : 0;
        const lit = bias + (-0.34 * u - 0.52 * v + 0.45 * z) * 0.65 + petal;
        const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor(lit * ramp.length)));
        px(x, y, ramp[idx]);
      }
    }
  }

  function tinyFloret(x, y) {
    px(x, y, C.Y0);
    px(x - 1, y, C.P5); px(x + 1, y, C.P5);
    px(x, y - 1, C.P5); px(x, y + 1, C.P4);
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    const sw1 = Math.round(Math.sin(ph) * 0.9);
    const sw2 = Math.round(Math.sin(ph - 0.5) * 1.5);
    const cx = 36;

    // Soft spring turf cushion dusted with fallen pink petals
    outlined(() => {
      for (let y = 57; y <= 63; y++) {
        const t = (y - 57) / 6;
        const hw = Math.sqrt(Math.max(0, 1 - (t - 0.4) * (t - 0.4) * 2.1)) * 18.0;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          px(x, y, y <= 58 ? C.M2 : (y <= 60 ? C.M1 : C.M0));
        }
      }
      // Fallen blossom petals resting on grass
      px(23, 58, C.P4); px(24, 58, C.P3);
      px(28, 60, C.P5);
      px(44, 59, C.P4); px(49, 58, C.P3);
      px(40, 61, C.P2);
    }, C.K);

    // Graceful spreading dark cherry trunk & exposed branches
    outlined(() => {
      poly([
        [cx - 11, 60], [cx - 7, 56], [cx - 4, 46], [cx - 6, 36],
        [cx - 15, 30], [cx - 13, 27], [cx - 3, 32], [cx + 2, 33],
        [cx + 12, 26], [cx + 15, 29], [cx + 5, 36], [cx + 6, 47],
        [cx + 9, 56], [cx + 12, 60], [cx + 4, 60], [cx, 58],
        [cx - 5, 60]
      ], (x, y) => {
        const u = (x - cx) / 6;
        if (y < 38) return C.B0;
        if (u < -0.4) return C.B3;
        if (u < 0.2) return C.B2;
        if (u < 0.65) return C.B1;
        return C.B0;
      });
      // Horizontal cherry bark lenticel marks
      px(cx - 2, 43, C.B3); px(cx - 1, 43, C.B3);
      px(cx + 1, 49, C.B0); px(cx + 2, 49, C.B0);
      px(cx - 3, 53, C.B3);
    }, C.K);

    // Billowing full-bloom sakura blossom canopy
    outlined(() => {
      blossomCloud(cx - 16 + sw1, 31, 10.5, 8.8, 0.28);
      blossomCloud(cx + 16 + sw1, 31, 11.0, 9.0, 0.18);
      blossomCloud(cx + sw1, 33, 13.0, 8.5, 0.25);
    }, C.K);

    outlined(() => {
      blossomCloud(cx - 17 + sw1, 23, 10.0, 9.0, 0.50);
      blossomCloud(cx + 17 + sw1, 24, 10.0, 8.8, 0.36);
      blossomCloud(cx - 6 + sw2, 25, 12.0, 9.8, 0.56);
      blossomCloud(cx + 8 + sw2, 25, 11.0, 9.2, 0.44);
    }, C.K);

    outlined(() => {
      blossomCloud(cx - 9 + sw2, 16, 10.2, 8.5, 0.68);
      blossomCloud(cx + 9 + sw2, 17, 9.8, 8.0, 0.55);
      blossomCloud(cx + sw2, 13, 10.5, 7.8, 0.76);
      // Crisp tiny golden-hearted blossom florets popping in sunlight
      tinyFloret(cx - 8 + sw2, 15);
      tinyFloret(cx + 3 + sw2, 13);
      tinyFloret(cx - 14 + sw1, 24);
      tinyFloret(cx + 11 + sw2, 22);
      tinyFloret(cx - 1 + sw2, 27);
    }, C.K);

    // Six drifting sakura petals fluttering gracefully down across the loop
    const petals = [
      { ox: 15, oy: 34, dx: -4, dy: 24, off: 0 },
      { ox: 52, oy: 33, dx: 5, dy: 24, off: 9 },
      { ox: 26, oy: 36, dx: -6, dy: 22, off: 17 },
      { ox: 46, oy: 35, dx: 4, dy: 23, off: 26 },
      { ox: 19, oy: 26, dx: -7, dy: 28, off: 34 },
      { ox: 55, oy: 25, dx: 4, dy: 28, off: 41 }
    ];
    for (const p of petals) {
      const t = ((f + p.off) % 48) / 48;
      const flutter = Math.sin(t * Math.PI * 6) * 2.2;
      const pxPos = p.ox + t * p.dx + flutter;
      const pyPos = p.oy + t * p.dy;
      const col = Math.sin(t * Math.PI * 6) > 0 ? C.P5 : C.P3;
      const edge = C.P1;
      px(pxPos, pyPos, col);
      px(pxPos + 1, pyPos, t < 0.75 ? col : edge);
      if (t < 0.85) px(pxPos, pyPos + 1, C.P2);
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return nat_cherry_blossom_tree_16bit;
},
function(){
const nat_autumn_maple_tree_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    // Rich dark mahogany autumn bark
    B0: "#2e1619", B1: "#4d2621", B2: "#783d2c", B3: "#a65d3f",
    // Fiery vermilion / crimson / orange / golden autumn maple foliage
    A0: "#631426", A1: "#9e1f27", A2: "#d63b22", A3: "#f57620", A4: "#ffb829", A5: "#fff078",
    // Dry warm autumn turf & fallen leaf bed
    M0: "#593b21", M1: "#8a6029", M2: "#bd8b37"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  let dst = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    dst[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, col) {
    let lo = S, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.02;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof col === "function" ? col(x, y) : col);
        }
      }
    }
  }
  function outlined(fn, ink = C.K) {
    dst = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    dst = buf;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(S - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(S - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * S + x;
        if (layer[i]) { buf[i] = layer[i]; continue; }
        if ((x > 0 && layer[i - 1]) || (x + 1 < S && layer[i + 1]) ||
            (y > 0 && layer[i - S]) || (y + 1 < S && layer[i + S])) {
          buf[i] = ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // Serrated maple leaf cluster tuft (pointier, crisper autumn silhouette!)
  function maplePuff(cx, cy, rx, ry, bias) {
    const ramp = [C.A0, C.A1, C.A2, C.A3, C.A4, C.A5];
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const dx = x - cx, dy = y - cy;
        const a = Math.atan2(dy, dx);
        const jagged = 1 + 0.12 * Math.abs(Math.sin(a * 4.5 + cx * 0.3)) + 0.06 * Math.cos(a * 9);
        const u = dx / (rx * jagged), v = dy / (ry * jagged);
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const mott = Math.sin(x * 0.8 - y * 0.6) * 0.13;
        const lit = bias + (-0.36 * u - 0.56 * v + 0.42 * z) * 0.68 + mott;
        const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor(lit * ramp.length)));
        px(x, y, ramp[idx]);
      }
    }
  }

  function render(f) {
    buf.fill(0);
    const ph = (f * Math.PI * 2) / 48;
    const sw1 = Math.round(Math.sin(ph) * 0.9);
    const sw2 = Math.round(Math.sin(ph - 0.5) * 1.6);
    const cx = 36;

    // Warm autumn earth patch & scattered fallen leaves
    outlined(() => {
      for (let y = 57; y <= 63; y++) {
        const t = (y - 57) / 6;
        const hw = Math.sqrt(Math.max(0, 1 - (t - 0.42) * (t - 0.42) * 2.1)) * 18.0;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          px(x, y, y <= 58 ? C.M2 : (y <= 60 ? C.M1 : C.M0));
        }
      }
      // Fallen bright vermilion & golden leaves
      px(22, 58, C.A3); px(23, 58, C.A4);
      px(27, 60, C.A2); px(42, 59, C.A4);
      px(48, 58, C.A2); px(49, 59, C.A3);
      px(30, 61, C.A4);
    }, C.K);

    // Gently curving dark mahogany trunk & forked limbs
    outlined(() => {
      poly([
        [cx - 10, 60], [cx - 6, 55], [cx - 4, 46], [cx - 5, 36],
        [cx - 14, 29], [cx - 12, 26], [cx - 2, 32], [cx + 2, 32],
        [cx + 12, 27], [cx + 14, 30], [cx + 5, 36], [cx + 5, 47],
        [cx + 8, 56], [cx + 11, 60], [cx + 4, 60], [cx, 58],
        [cx - 4, 60]
      ], (x, y) => {
        const u = (x - cx) / 5.5;
        if (y < 38) return C.B0;
        if (u < -0.4) return C.B3;
        if (u < 0.25) return C.B2;
        if (u < 0.65) return C.B1;
        return C.B0;
      });
    }, C.K);

    // Vivid fiery red, burnt orange & golden maple tiers
    outlined(() => {
      maplePuff(cx - 15 + sw1, 30, 10.5, 8.2, 0.22);
      maplePuff(cx + 15 + sw1, 31, 10.8, 8.5, 0.14);
      maplePuff(cx + sw1, 33, 12.5, 8.0, 0.24);
    }, C.K);

    outlined(() => {
      maplePuff(cx - 17 + sw1, 23, 10.0, 8.5, 0.45);
      maplePuff(cx + 16 + sw1, 23, 9.8, 8.5, 0.32);
      maplePuff(cx - 6 + sw2, 25, 11.5, 9.0, 0.56);
      maplePuff(cx + 8 + sw2, 25, 10.5, 8.8, 0.40);
    }, C.K);

    outlined(() => {
      maplePuff(cx - 8 + sw2, 16, 10.0, 8.2, 0.68);
      maplePuff(cx + 9 + sw2, 17, 9.6, 7.8, 0.50);
      maplePuff(cx + sw2, 12, 10.2, 7.5, 0.74);
      // Sparkling golden sunlit maple leaf tips
      px(cx - 3 + sw2, 9, C.A5); px(cx - 2 + sw2, 9, C.A5);
      px(cx - 11 + sw2, 14, C.A5); px(cx + 4 + sw2, 12, C.A4);
      px(cx - 18 + sw1, 21, C.A4);
    }, C.K);

    // Five spiraling autumn red & gold leaves drifting in smooth loops
    const drops = [
      { ox: 14, oy: 34, dx: -3, dy: 24, off: 2, gold: true },
      { ox: 53, oy: 34, dx: 4, dy: 23, off: 12, gold: false },
      { ox: 26, oy: 36, dx: -6, dy: 21, off: 21, gold: false },
      { ox: 45, oy: 35, dx: 5, dy: 22, off: 30, gold: true },
      { ox: 18, oy: 24, dx: -7, dy: 30, off: 39, gold: true }
    ];
    for (const d of drops) {
      const t = ((f + d.off) % 48) / 48;
      const lx = d.ox + t * d.dx + Math.sin(t * Math.PI * 6) * 2.5;
      const ly = d.oy + t * d.dy;
      const c1 = d.gold ? C.A4 : C.A2;
      const c2 = d.gold ? C.A3 : C.A1;
      px(lx, ly, c1);
      px(lx + 1, ly, c2);
      px(lx, ly + 1, c2);
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    return render(f);
  };
})();
return nat_autumn_maple_tree_16bit;
}
]);
