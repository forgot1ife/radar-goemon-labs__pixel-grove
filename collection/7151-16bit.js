window.pixelBatch("7151-16bit",[
function(){
const automatic_page_turner_16bit = (() => {
  // 楽譜をめくる足踏みペダル機器 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    S0: "#1e1222",
    C0: "#14151f",
    C1: "#212333",
    C2: "#31354a",
    C3: "#484d69",
    C4: "#656b8c",
    P0: "#1b1e2b",
    P1: "#2c3145",
    P2: "#404661",
    P3: "#5c6487",
    P4: "#818bb5",
    A0: "#545d7a",
    A1: "#95a3c7",
    A2: "#dbe5ff",
    B0: "#103d85",
    B1: "#1f78ff",
    B2: "#63ccff",
    B3: "#d4f7ff",
    W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function roundedRect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
        const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
        if (dx * dx + dy * dy <= r * r + 0.6) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pulse(t, start, dur) {
    if (t < start || t >= start + dur) return 0;
    const u = (t - start) / dur;
    return Math.sin(u * Math.PI);
  }

  function art(t) {
    const leftPress = pulse(t, 4, 12);
    const rightPress = pulse(t, 28, 12);
    const lShift = Math.round(leftPress * 2.4);
    const rShift = Math.round(rightPress * 2.4);
    const ledBurst = Math.max(leftPress, rightPress);

    // Subtle ground contact shadow beneath pedal chassis
    part(() => {
      roundedRect(8, 52, 60, 58, 4, C.S0);
    }, 0);

    // Matte-black rounded-corner dual pedal base chassis (3/4 elevated view)
    part(() => {
      // Lower thick rubber base wall (gives sleek height & weight)
      roundedRect(7, 36, 61, 55, 6, (x, y) => {
        if (y >= 52) return C.C0;
        if (x < 18) return C.C2;
        return C.C1;
      });
      // Top rounded bezel deck plate
      roundedRect(7, 25, 61, 48, 6, (x, y) => {
        if (y === 25 || (y === 26 && x < 42)) return C.C4;
        if (y < 29) return C.C3;
        if (y > 45) return C.C1;
        return x < 34 ? C.C2 : C.C1;
      });
      // Subtle grip rubber side bumper notches
      rect(8, 40, 2, 7, C.C0);
      rect(58, 40, 2, 7, C.C0);
      // Recessed mounting wells under left and right pedals
      roundedRect(11, 29, 28, 45, 3, C.C0);
      roundedRect(40, 29, 57, 45, 3, C.C0);
    }, C.K, 1);

    // Left and right rocker foot pedals (alternate clack press down!)
    function drawPedal(x0, x1, pressAmt, shiftY, isLeft) {
      part(() => {
        // Side wall height shrinks cleanly as pedal is stepped on
        const topY = 27 + shiftY;
        const botY = 43 + shiftY;
        roundedRect(x0, topY, x1, botY + 2, 3, C.P0);
        // Sloped top ergonomic rubber tread surface
        roundedRect(x0, topY, x1, botY, 3, (x, y) => {
          const lit = pressAmt > 0.35;
          if (y === topY) return lit ? C.P2 : C.P4;
          if (y === topY + 1) return lit ? C.P2 : C.P3;
          // Raised horizontal anti-slip rubber grip ribs
          if ((y === topY + 3 || y === topY + 12) && x >= x0 + 3 && x <= x1 - 3) {
            return lit ? C.P3 : C.P4;
          }
          if ((y === topY + 4 || y === topY + 13) && x >= x0 + 3 && x <= x1 - 3) {
            return C.P0;
          }
          return x < (x0 + x1) / 2 ? (lit ? C.P1 : C.P2) : PShade(lit);
        });
        function PShade(lit) { return lit ? C.P0 : C.P1; }

        // Crisp left/right chevron page-turn arrows (no text!)
        const mx = Math.round((x0 + x1) / 2);
        const my = Math.round((topY + botY) / 2);
        const dir = isLeft ? -1 : 1;
        const col = pressAmt > 0.35 ? C.A2 : C.A1;
        for (let k = -2; k <= 2; k++) {
          const ax = mx + dir * (2 - Math.abs(k));
          px(ax, my + k, col);
          px(ax - dir, my + k, pressAmt > 0.35 ? C.B2 : C.A0);
        }
      }, C.K, 1);
    }

    drawPedal(11, 28, leftPress, lShift, true);
    drawPedal(40, 57, rightPress, rShift, false);

    // Center glossy indicator lens housing with glowing blue wireless LED lamp
    part(() => {
      roundedRect(30, 31, 38, 43, 2, C.C0);
      rect(31, 32, 6, 1, C.C3);
      // Small glossy LED lens dome
      const lCol = ledBurst > 0.55 ? C.W : ledBurst > 0.15 ? C.B3 : (t % 24 < 12 ? C.B2 : C.B1);
      rect(32, 35, 4, 4, ledBurst > 0.2 ? C.B1 : C.B0);
      rect(33, 35, 2, 3, ledBurst > 0.3 ? C.B2 : C.B1);
      rect(33, 36, 2, 2, lCol);
      // Crisp tiny power/wireless indicator glow halo around bezel
      if (ledBurst > 0.25) {
        px(31, 36, C.B1); px(36, 36, C.B1);
        px(33, 34, C.B2); px(34, 34, C.B2);
      } else {
        px(32, 36, C.B1); px(35, 36, C.B1);
      }
      // Subtle lower metallic mode dot (non-flashing silver stud)
      rect(33, 41, 2, 1, C.A0);
    }, C.K, 1);

    // Animated curved cyan Bluetooth wireless radio-wave arcs radiating upward on click!
    function drawWaveArc(radius, color, bright) {
      const cx = 34, cy = 26;
      const steps = Math.max(10, Math.round(radius * 2.2));
      for (let i = 0; i <= steps; i++) {
        const a = -Math.PI * 0.78 + (i / steps) * (Math.PI * 0.56);
        const wx = Math.round(cx + Math.cos(a) * radius);
        const wy = Math.round(cy + Math.sin(a) * radius);
        if (wx < 6 || wx > N - 7 || wy < 6) continue;
        px(wx, wy, bright && (i % 3 === 0) ? C.W : color);
        if (radius > 9) px(wx, wy - 1, C.B0);
      }
    }

    // Spawn smooth expanding cyan arcs from whichever pedal triggers
    const wavePhaseL = (t >= 5 && t < 20) ? (t - 5) / 15 : -1;
    const wavePhaseR = (t >= 29 && t < 44) ? (t - 29) / 15 : -1;
    const waveP = wavePhaseL >= 0 ? wavePhaseL : wavePhaseR;
    if (waveP >= 0) {
      part(() => {
        const r1 = 5.5 + waveP * 14;
        const r2 = r1 - 5.5;
        if (r1 <= 19) drawWaveArc(r1, waveP < 0.6 ? C.B2 : C.B1, waveP < 0.4);
        if (r2 >= 4.5 && r2 <= 16) drawWaveArc(r2, C.B3, true);
      }, 0);
      // Small bright direction pulse arrow floating gently above active side
      const sideX = wavePhaseL >= 0 ? 19 : 49;
      const liftY = Math.round(21 - waveP * 5);
      if (waveP < 0.8) {
        part(() => {
          const d = wavePhaseL >= 0 ? -1 : 1;
          px(sideX, liftY, C.W);
          px(sideX - d, liftY - 1, C.B2);
          px(sideX - d, liftY + 1, C.B2);
        }, 0);
      }
    } else {
      // Gentle idle standby single tiny dot floating near LED
      const idle = Math.sin(t / P * Math.PI * 4);
      if (idle > 0.25) {
        part(() => {
          drawWaveArc(5.2, C.B1, false);
        }, 0);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return automatic_page_turner_16bit;
},
function(){
const salted_lychee_cooler_16bit = (() => {
  // 白い果肉入りの塩ライチドリンク 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    S0: "#1e1222",
    GL0: "#47698c",
    GL1: "#7da8cc",
    GL2: "#b8dcf2",
    GL3: "#e3f5ff",
    W: "#ffffff",
    J0: "#82a8c9",
    J1: "#aac8e3",
    J2: "#cee2f2",
    J3: "#eaf3fa",
    LY0: "#9c8fb5",
    LY1: "#c7bdd9",
    LY2: "#e8e3f2",
    LY3: "#faf7ff",
    PK0: "#dbb8c7",
    IC0: "#5ca6d4",
    IC1: "#9cd6f5",
    IC2: "#dff5ff",
    M0: "#1a5429",
    M1: "#2e873e",
    M2: "#5ec454",
    M3: "#b2f283",
    SA0: "#cde3f5",
    SA1: "#f5fbff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    px(x, y, c2);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c1 : c2;
      px(x + i, y, col); px(x - i, y, col);
      px(x, y + i, col); px(x, y - i, col);
    }
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const cx = 34;
    const bob1 = Math.sin(ph) * 1.1;
    const bob2 = Math.sin(ph + 2.2) * 1.0;
    const tilt = Math.sin(ph) * 0.65;

    // Ground contact shadow beneath short tumbler glass
    part(() => {
      for (let y = 56; y <= 61; y++) {
        for (let x = 16; x <= 52; x++) {
          const u = (x - cx) / 16.8, v = (y - 58.6) / 2.4;
          if (u * u + v * v <= 1) px(x, y, C.S0);
        }
      }
    }, 0);

    // Tapered short crystal-clear tumbler glass (graceful inward slope toward base)
    function halfW(y) {
      const v = (y - 22) / 35;
      return 18.8 - Math.pow(Math.max(0, v), 0.92) * 4.2;
    }

    part(() => {
      // Back rim ellipse interior wall (gives real 3D clear glass opening depth)
      for (let y = 17; y <= 26; y++) {
        for (let x = 15; x <= 53; x++) {
          const u = (x - cx) / 18.6, v = (y - 21.8) / 4.2;
          const d2 = u * u + v * v;
          if (d2 <= 1) px(x, y, v < -0.2 ? C.GL1 : C.GL2);
        }
      }

      // Liquid body, ice cubes, lychee fruits, and thick crystal glass base
      for (let y = 21; y <= 57; y++) {
        const hw = halfW(y);
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Rounded curved crystal glass bottom
          if (y > 53 && y > 53.8 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.4) continue;
          // Skip outside back oval rim at very top
          const ov = (y - 21.8) / 4.2;
          if (y < 22 && u * u + ov * ov > 1) continue;

          const liquidY = 27.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.2 + u * tilt;
          const isSideGlass = Math.abs(u) > 0.85;
          const isHeavyBase = y >= 50.0 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.2;

          if (isHeavyBase) {
            let col = Math.abs(u) > 0.55 ? C.GL2 : (y > 53.8 ? C.GL0 : C.GL1);
            if (y === 51 && Math.abs(u) < 0.7) col = C.GL3;
            px(x, y, col);
            continue;
          }
          if (isSideGlass) {
            px(x, y, u < 0 ? C.GL2 : C.GL1);
            continue;
          }
          if (y < liquidY) {
            px(x, y, u < -0.5 ? C.GL3 : C.GL2);
          } else {
            // Cool milky pearl-blue-white salted lychee juice!
            const depth = (y - liquidY) / 24;
            let col;
            if (y < liquidY + 1.4) col = C.W;
            else if (depth < 0.28) col = bayer(x, y) > 0.35 ? C.J3 : C.J2;
            else if (depth < 0.68) col = bayer(x, y) > 0.35 ? C.J2 : C.J1;
            else col = bayer(x, y) > 0.35 ? C.J1 : C.J0;
            if (Math.abs(u) > 0.76) col = u < 0 ? C.GL3 : C.J0;
            px(x, y, col);
          }
        }
      }

      // Soft meniscus oval surface visible through the open tumbler top
      for (let y = 24; y <= 32; y++) {
        for (let x = 18; x <= 50; x++) {
          const u = (x - cx) / 15.8, v = (y - (27.4 + u * tilt)) / 3.2;
          if (u * u + v * v <= 1) {
            px(x, y, u * u + v * v > 0.74 ? C.W : C.J3);
          }
        }
      }

      // Crisp pale-aqua translucent ice cubes bobbing at the top
      function iceCube(ix, iy, sz) {
        const x0 = Math.round(ix - sz), y0 = Math.round(iy - sz);
        for (let dy = 0; dy < sz * 2; dy++) {
          for (let dx = 0; dx < sz * 2; dx++) {
            if ((dx === 0 || dx === sz * 2 - 1) && (dy === 0 || dy === sz * 2 - 1)) continue;
            let col = C.IC1;
            if (dx === 0 || dy === 0) col = C.W;
            else if (dx === 1 && dy === 1) col = C.IC2;
            else if (dx >= sz * 2 - 2 || dy >= sz * 2 - 2) col = C.IC0;
            px(x0 + dx, y0 + dy, col);
          }
        }
      }
      iceCube(26, 29 + bob1, 5);
      iceCube(42, 34 + bob2, 4);

      // Two plump pearl-cream peeled lychee fruits (clean dimple, ZERO dark pupil look!)
      function lychee(lx, ly, r) {
        for (let y = Math.floor(ly - r); y <= Math.ceil(ly + r); y++) {
          for (let x = Math.floor(lx - r); x <= Math.ceil(lx + r); x++) {
            const u = (x - lx) / r, v = (y - ly) / r;
            const d2 = u * u + v * v;
            if (d2 > 1) continue;
            const z = Math.sqrt(1 - d2);
            let l = -0.35 * u - 0.50 * v + 0.72 * z;
            let col = l > 0.65 ? C.LY3 : l > 0.35 ? C.LY2 : l > 0.05 ? C.LY1 : C.LY0;
            // Subtle warm translucent blush crescent inside peeled lychee flesh
            if (v > 0.12 && u > -0.15 && d2 < 0.76 && d2 > 0.18) col = C.PK0;
            if (d2 > 0.80) col = C.LY0;
            // Soft shallow stem dimple on side (light lilac-gray, never dark eye dot)
            if (Math.hypot(u - 0.35, v + 0.25) < 0.24) col = C.LY0;
            px(x, y, col);
          }
        }
        px(Math.round(lx - 2), Math.round(ly - 2), C.W);
        px(Math.round(lx - 1), Math.round(ly - 2), C.LY3);
      }
      lychee(33, 39 - bob1 * 0.6, 5.8);
      lychee(39, 46 + bob2 * 0.5, 4.9);

      // Glossy glass front rim arc + frosty sea-salt rim crust!
      for (let x = 15; x <= 53; x++) {
        const u = (x - cx) / 18.8;
        if (Math.abs(u) > 1) continue;
        const drop = Math.sqrt(1 - u * u) * 3.8;
        px(x, 22 + drop, C.GL3);
        px(x, 23 + drop, C.GL1);
        px(x, 22 - drop * 0.9, C.GL2);
        // Sparkling sea-salt rim frosting tucked along the left curve
        if (x >= 16 && x <= 30 && ((x * 5) % 3 !== 0)) {
          px(x, 21 + drop, C.SA1);
          if (x % 2 === 0) px(x, 20 + drop, C.SA0);
        }
      }

      // Tall crisp diagonal-vertical glass reflection stripes
      for (let y = 26; y <= 50; y++) {
        const hx = Math.round(cx - halfW(y) + 2.5);
        px(hx, y, C.W);
        if (y > 29 && y < 46) px(hx + 1, y, C.GL3);
      }
      for (let y = 30; y <= 47; y += 2) {
        const rx = Math.round(cx + halfW(y) - 2.4);
        px(rx, y, C.GL3);
      }
    }, C.K, 1);

    // Graceful separate two-leaf fresh mint sprig perched cleanly on upper-right rim!
    const mintSway = Math.sin(ph + 0.5) * 0.7;
    part(() => {
      // Short green stem anchoring nicely into ice
      px(36, 22, C.M0); px(37, 21, C.M1); px(38, 19, C.M1);
      function mintLeaf(sx, sy, angle, len, wid) {
        const ca = Math.cos(angle), sa = Math.sin(angle);
        for (let i = 0; i <= len; i++) {
          const u = i / len;
          const half = Math.sin(Math.pow(u, 0.78) * Math.PI) * wid;
          for (let j = -Math.ceil(half); j <= Math.ceil(half); j++) {
            const lx = sx + ca * i - sa * j;
            const ly = sy + sa * i + ca * j;
            let col;
            if (Math.abs(j) < 0.45 && u < 0.78) col = C.M3;
            else if (j < 0) col = u < 0.6 ? C.M2 : C.M1;
            else col = u < 0.45 ? C.M1 : C.M0;
            px(lx, ly, col);
          }
        }
      }
      // Distinct arching right leaf + curving upper-left leaf with clean transparent gap!
      mintLeaf(38, 19 + mintSway * 0.4, -0.32 + mintSway * 0.04, 14, 3.8);
      mintLeaf(37, 19 + mintSway * 0.4, -2.18 + mintSway * 0.04, 13, 3.5);
    }, C.K, 1);

    // Chilled condensation droplets rolling & gleaming down outside glass wall
    const d1Y = 32 + ((t / 2) % 15);
    const d2Y = 36 + (((t + 20) / 2.5) % 13);
    const drops = [
      [19, Math.min(48, d1Y)],
      [45, Math.min(49, d2Y)],
      [26, 44],
      [42, 31]
    ];
    for (const [dx, dy] of drops) {
      px(dx, dy, C.W);
      px(dx, dy + 1, C.GL2);
      px(dx + 1, dy + 1, C.GL0);
    }

    // Crisp frosty cool shimmer stars twinkling around glass & ice
    const s1 = Math.sin(ph * 2);
    if (s1 > 0.2) star(14, 29, s1 > 0.65 ? 3 : 2, C.GL2, C.W);
    const s2 = Math.sin(ph * 2 + 2.2);
    if (s2 > 0.25) star(53, 41, s2 > 0.7 ? 2 : 1, C.IC1, C.W);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return salted_lychee_cooler_16bit;
},
function(){
const tram_overhead_catenary_16bit = (() => {
  // 路面電車を支える装飾架線柱 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    S0: "#1e1222",
    G0: "#0f241d",
    G1: "#1a3d31",
    G2: "#295c49",
    G3: "#3f8066",
    G4: "#66a88c",
    BR0: "#7a581c",
    BR1: "#bd8d32",
    BR2: "#f0cb65",
    I0: "#7d8b9e",
    I1: "#bdcce0",
    I2: "#f2f7ff",
    WR0: "#202333",
    WR1: "#454c66",
    SP0: "#146eff",
    SP1: "#57ccff",
    SP2: "#ccf7ff",
    W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w >= 2) { px(x, y + 1, c); }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    px(x, y, c2);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c1 : c2;
      px(x + i, y, col); px(x - i, y, col);
      px(x, y + i, col); px(x, y - i, col);
    }
  }

  function art(t) {
    const cx = 34;

    // Ground contact shadow beneath ornate cast-iron plinth
    part(() => {
      rect(24, 59, 20, 3, C.S0);
    }, 0);

    // Classic taut steel overhead catenary cables (keep ends strictly inside [5, 62]!)
    part(() => {
      // Lower contact wire spanning across left & right arms
      line(5, 29, 62, 29, C.WR0);
      line(5, 28, 62, 28, C.WR1);
      // Gently sagging upper messenger wire anchored atop arm tips & central post
      for (let x = 5; x <= 62; x++) {
        const seg = x < cx ? (x - 10) / (cx - 10) : (x - cx) / (58 - cx);
        const sag = (1 - Math.pow(Math.max(-1.2, Math.min(1.2, seg * 2 - 1)), 2)) * 3.0;
        px(x, Math.round(18 + sag), C.WR0);
      }
      // Vertical dropper hanger clips linking messenger wire to contact wire
      for (const hx of [16, 24, 44, 52]) {
        const seg = hx < cx ? (hx - 10) / (cx - 10) : (hx - cx) / (58 - cx);
        const sag = (1 - Math.pow(seg * 2 - 1, 2)) * 3.0;
        line(hx, Math.round(18 + sag), hx, 28, C.WR1);
      }
    }, 0);

    // Ornate deep-green cast-iron central pole & sweeping symmetrical arch bracket arms
    part(() => {
      // Fluted stepped cast-iron plinth base (classic streetcar pole!)
      rect(26, 56, 16, 4, C.G1);
      rect(26, 56, 5, 4, C.G3);
      rect(27, 56, 1, 4, C.G4);
      rect(38, 56, 4, 4, C.G0);
      rect(28, 51, 12, 5, C.G2);
      rect(28, 51, 3, 5, C.G3);
      rect(37, 51, 3, 5, C.G0);
      rect(29, 46, 10, 5, C.G2);
      rect(30, 46, 2, 5, C.G4);
      rect(36, 46, 3, 5, C.G1);
      // Decorative collar molding rings with tiny bronze bolts
      rect(27, 50, 14, 2, C.G3); px(29, 50, C.BR2); px(38, 50, C.BR1);
      rect(28, 45, 12, 2, C.G3);
      rect(29, 42, 10, 2, C.G3);

      // Tall slender dark-green vertical central shaft
      for (let y = 13; y <= 45; y++) {
        rect(32, y, 5, 1, C.G2);
        px(32, y, C.G4);
        px(33, y, C.G3);
        px(35, y, C.G1);
        px(36, y, C.G0);
      }
      // Mid-shaft collar band & finial spear spire top
      rect(30, 27, 8, 2, C.G3); px(31, 27, C.BR2); px(36, 27, C.BR1);
      rect(31, 13, 7, 2, C.G3); px(32, 13, C.G4);
      rect(32, 10, 5, 3, C.BR1); px(33, 10, C.BR2);
      line(34, 8, 34, 10, C.BR2);
      px(34, 8, C.W);

      // Left and right sweeping ornate iron arch truss bracket arms!
      for (const dir of [-1, 1]) {
        // Horizontal upper straight truss chord stretching out to insulators
        const xEnd = cx + dir * 24;
        line(cx + dir * 2, 18, xEnd, 18, dir < 0 ? C.G4 : C.G3, 2);
        line(cx + dir * 2, 20, xEnd, 20, C.G1);
        // Sweeping graceful concave lower iron arch brace
        for (let i = 0; i <= 24; i++) {
          const u = i / 24;
          const ax = cx + dir * (2 + u * 22);
          const ay = 34 - Math.pow(u, 0.58) * 14.5;
          px(ax, ay, C.G3);
          px(ax, ay + 1, C.G1);
          if (i < 16) px(ax, ay - 1, dir < 0 ? C.G4 : C.G2);
        }
        // Decorative wrought-iron scroll ring tucked inside each arch!
        const rcx = cx + dir * 11, rcy = 23.5, rr = 3.2;
        for (let k = 0; k < 16; k++) {
          const a = k / 16 * Math.PI * 2;
          px(rcx + Math.cos(a) * rr, rcy + Math.sin(a) * rr, C.G3);
        }
        // Small outer diamond scroll tip + vertical tie bar
        const sx = cx + dir * 18;
        px(sx, 22, C.G3); px(sx, 21, C.G4);
        rect(xEnd - (dir > 0 ? 1 : 0), 17, 2, 4, C.G3);
        px(xEnd, 16, C.BR2); // tiny bronze finial knob at tip
      }
    }, C.K, 1);

    // Crisp white ceramic porcelain insulators hanging beneath bracket tips
    for (const ix of [10, 58]) {
      part(() => {
        rect(ix - 1, 21, 3, 6, C.I1);
        rect(ix - 2, 22, 5, 1, C.I2);
        rect(ix - 2, 24, 5, 1, C.I1);
        rect(ix - 1, 26, 3, 2, C.I0);
        // Tiny bronze suspension clamp onto wire
        rect(ix - 1, 27, 3, 2, C.BR1);
        px(ix, 27, C.BR2);
      }, C.K, 1);
    }

    // Re-draw crisp continuous taut contact wire cleanly over the clamps
    line(6, 29, 61, 29, C.WR0);
    line(6, 28, 61, 28, C.WR1);

    // Blue electric discharge spark racing swiftly left-to-right across the taut contact wire!
    const cycle = t % 24;
    const progress = cycle / 22; // 0..1 across wire twice per 48f loop (or let's vary!)
    const boltX = 7 + progress * 53;
    const showBolt = cycle < 22;
    if (showBolt) {
      part(() => {
        // Luminous tapering cyan comet trail along wire
        for (let k = 0; k < 13; k++) {
          const tx = boltX - k;
          if (tx < 6 || tx > 61) continue;
          const col = k < 2 ? C.W : k < 5 ? C.SP2 : k < 9 ? C.SP1 : C.SP0;
          px(tx, 28, col);
          if (k < 6) px(tx, 29, k < 3 ? C.SP2 : C.SP1);
          if (k < 4) px(tx, 27, C.SP1);
        }
        // Crisp jagged electric mini-arc popping off the wire tip!
        const jag = (t & 1) ? 1 : -1;
        px(boltX + 1, 28, C.W);
        px(boltX, 26, C.SP2);
        px(boltX - jag, 25, C.SP1);
        px(boltX + jag, 30, C.SP2);
        px(boltX + jag * 2, 31, C.SP0);
        // Brief flash flare when zipping straight under either ceramic insulator!
        if (Math.abs(boltX - 10) < 4 || Math.abs(boltX - 58) < 4) {
          star(boltX, 28, 4, C.SP1, C.W);
        } else {
          star(boltX, 28, 2, C.SP2, C.W);
        }
      }, 0);
    }
    // Secondary faint lingering spark glint hopping on the opposite insulator during quiet beat
    const quietGlow = Math.sin(t / P * Math.PI * 2);
    if (quietGlow > 0.3) {
      px(10, 27, C.W);
      px(58, 27, quietGlow > 0.6 ? C.W : C.SP2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tram_overhead_catenary_16bit;
},
function(){
const windmill_marsh_sunrise_16bit = (() => {
  // 朝焼けに染まる湿原の風車群 12fps・48コマ（丸角風景フレーム）
  const N = 72;
  const P = 48;
  const PAL = {
    K: "#251728",
    FR0: "#3b2336",
    FR1: "#6b3f4f",
    FR2: "#b06e58",
    FR3: "#f0b978",
    SKY0: "#4d2757",
    SKY1: "#7d3561",
    SKY2: "#b84a6f",
    SKY3: "#e86f76",
    SKY4: "#f79c68",
    SKY5: "#ffc970",
    SKY6: "#fff0a8",
    SUN: "#fffce0",
    CL0: "#d45d75",
    CL1: "#ffa885",
    CL2: "#ffe0a3",
    WT0: "#2e1836",
    WT1: "#4d254a",
    WT2: "#8a3c5c",
    WT3: "#cf6c6e",
    WT4: "#f7aa6d",
    SIL0: "#1e1024",
    SIL1: "#2e1830",
    SIL2: "#4a243b",
    RIM: "#f28e68",
    BLD: "#2b1629",
    BLD1: "#592b40"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const SKY = [C.SKY0, C.SKY1, C.SKY2, C.SKY3, C.SKY4, C.SKY5, C.SKY6];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  // Inner rounded-card viewport bounds (zero edge touch, ~86% occ)
  const X0 = 6, Y0 = 8, X1 = 65, Y1 = 63, R = 6;
  function inCard(x, y, pad = 0) {
    const ix0 = X0 + pad, iy0 = Y0 + pad, ix1 = X1 - pad, iy1 = Y1 - pad;
    if (x < ix0 || x > ix1 || y < iy0 || y > iy1) return false;
    const r = Math.max(1, R - pad);
    const dx = x < ix0 + r ? ix0 + r - x : x > ix1 - r ? x - (ix1 - r) : 0;
    const dy = y < iy0 + r ? iy0 + r - y : y > iy1 - r ? y - (iy1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.5;
  }
  function spx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inCard(x, y, 2)) main[y * N + x] = c;
  }
  function sline(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      spx(x, y, c);
      if (w >= 2) { spx(x + 1, y, c); }
    }
  }

  function drawWindmill(cx, baseY, h, baseW, topW, bladeLen, angle, rimRight) {
    // Tapered silhouette tower
    const topY = baseY - h;
    for (let y = Math.round(topY); y <= Math.round(baseY); y++) {
      const v = (y - topY) / h;
      const hw = topW + (baseW - topW) * v;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        let col = C.SIL1;
        if (x === Math.round(cx + hw) && rimRight) col = C.RIM;
        else if (x < cx - hw + 1.2) col = C.SIL0;
        else if (Math.abs(x - cx) < hw * 0.45 && v > 0.25 && v < 0.85) col = C.SIL2;
        spx(x, y, col);
      }
    }
    // Rounded windmill cap roof
    for (let dy = -3; dy <= 0; dy++) {
      const hw = topW + 0.5 - Math.abs(dy) * 0.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        spx(x, topY + dy, dy === -3 ? C.RIM : C.SIL0);
      }
    }
    // Tiny warm glowing slit opening inside main mill
    if (h >= 14) {
      spx(cx, baseY - Math.round(h * 0.42), C.SKY5);
      spx(cx, baseY - Math.round(h * 0.42) + 1, C.SKY4);
    }

    // Four rotating slatted wooden sails/blades rotating smoothly!
    const hubX = cx, hubY = topY + 1;
    for (let i = 0; i < 4; i++) {
      const a = angle + i * Math.PI * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px0 = -sa, py0 = ca; // perpendicular direction for sail lattice width
      // Solid central spar arm
      sline(hubX, hubY, hubX + ca * bladeLen, hubY + sa * bladeLen, C.BLD, 1);
      // Slatted sail cloth wing flanking one edge of each spar
      const sailW = bladeLen >= 10 ? 2.6 : 1.7;
      for (let k = 2.5; k <= bladeLen; k += 1.0) {
        const bx = hubX + ca * k, by = hubY + sa * k;
        const slatCol = (Math.floor(k) % 2 === 0) ? C.BLD1 : C.BLD;
        spx(bx + px0 * sailW * 0.55, by + py0 * sailW * 0.55, slatCol);
        if (sailW > 2.0) {
          spx(bx + px0 * sailW, by + py0 * sailW, C.RIM);
        }
      }
    }
    spx(hubX, hubY, C.SKY5);
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    const horizonY = 44;
    const sunX = 36, sunY = 41;
    const cloudOff = Math.round(t / P * 20);

    // 1. Draw rounded outer postcard frame border
    for (let y = Y0 - 1; y <= Y1 + 1; y++) {
      for (let x = X0 - 1; x <= X1 + 1; x++) {
        if (inCard(x, y, 0) && !inCard(x, y, 2)) {
          const isOuter = !inCard(x, y, 1);
          main[y * N + x] = isOuter ? C.K : (y < 24 || x < 24 ? C.FR3 : y > 48 ? C.FR0 : C.FR2);
        } else if (inCard(x, y, -1) && !inCard(x, y, 0)) {
          main[y * N + x] = C.K;
        }
      }
    }

    // 2. Rose-pink to warm golden-orange sunrise sky with classic Bayer dithering!
    for (let y = Y0 + 2; y < horizonY; y++) {
      const v = (y - (Y0 + 2)) / (horizonY - (Y0 + 2));
      for (let x = X0 + 2; x <= X1 - 2; x++) {
        if (!inCard(x, y, 2)) continue;
        // Subtle warm glow arching upward near sunrise center
        const dSun = Math.hypot((x - sunX) / 22, (y - sunY) / 14);
        const l = Math.max(0, Math.min(0.99, Math.pow(v, 0.85) + Math.max(0, 1 - dSun) * 0.25));
        const idx = Math.floor(l * 6.4 + (bayer(x, y) - 0.5) * 0.85);
        main[y * N + x] = SKY[Math.max(0, Math.min(SKY.length - 1, idx))];
      }
    }

    // 3. Soft glowing sunrise disc peeking up over the distant marsh ridge
    for (let y = 33; y < horizonY; y++) {
      for (let x = 26; x <= 46; x++) {
        const d = Math.hypot(x - sunX, y - sunY);
        if (d <= 7.2) spx(x, y, d < 4.5 ? C.SUN : C.SKY6);
      }
    }

    // 4. Slowly drifting pink-lit morning horizontal clouds
    const clouds = [
      { bx: 18, y: 20, w: 14 },
      { bx: 48, y: 17, w: 12 },
      { bx: 30, y: 27, w: 18 }
    ];
    for (const cl of clouds) {
      for (let dx = -cl.w; dx <= cl.w; dx++) {
        const cx = X0 + 4 + ((cl.bx + dx + cloudOff) % (X1 - X0 - 6));
        const k = 1 - Math.abs(dx) / cl.w;
        if (k < 0.15) continue;
        spx(cx, cl.y, C.CL0);
        if (k > 0.35) spx(cx, cl.y + 1, k > 0.65 ? C.CL2 : C.CL1);
      }
    }

    // 5. Calm shimmering marsh water below horizon with sunrise reflection bands
    for (let y = horizonY; y <= Y1 - 2; y++) {
      const v = (y - horizonY) / (Y1 - 2 - horizonY);
      for (let x = X0 + 2; x <= X1 - 2; x++) {
        if (!inCard(x, y, 2)) continue;
        const baseIdx = v < 0.35 ? C.WT2 : v < 0.72 ? C.WT1 : C.WT0;
        let col = baseIdx;
        // Organic painterly shimmering sunrise reflection ripples across the marsh pond
        const wave1 = Math.sin(y * 1.15 - ph * 2) * 3.0;
        const wave2 = Math.sin(y * 2.3 + ph * 2) * 1.6;
        const distX = Math.abs(x - (sunX + wave1 * 0.45 + wave2 * 0.35));
        const maxRefW = 2.8 + (1 - v) * 8.5 + Math.sin(y * 1.8 - ph) * 1.8;
        const dash = ((Math.floor(x * 0.35 + y * 0.9 - ph) % 3) !== 0) || distX < 2.4;
        if (distX < maxRefW && dash && (y % 2 === 0 || (bayer(x, y) > 0.42 && distX < maxRefW * 0.55))) {
          col = distX < maxRefW * 0.42 ? C.WT4 : C.WT3;
        }
        main[y * N + x] = col;
      }
    }

    // Distant horizon marsh embankment silhouette line
    for (let x = X0 + 2; x <= X1 - 2; x++) {
      const hBump = Math.round(Math.sin(x * 0.18) * 1.1 + Math.cos(x * 0.35) * 0.7);
      for (let y = horizonY - 1 + hBump; y <= horizonY + 1; y++) spx(x, y, C.SIL0);
    }

    // 6. Three graceful silhouette windmills rotating together!
    const bladeAng = ph; // smooth continuous full revolution per 48 frames
    // Small distant windmill center-left
    drawWindmill(28, horizonY, 10, 3.2, 1.4, 7.2, bladeAng + 0.45, true);
    // Medium windmill left
    drawWindmill(17, horizonY + 2, 15, 4.6, 1.8, 10.2, bladeAng + 0.15, true);
    // Tall hero windmill right-center
    drawWindmill(49, horizonY + 3, 19, 5.6, 2.2, 12.8, bladeAng, false);

    // 7. Two tiny distant gliding birds drifting gently across pink sky
    for (let b = 0; b < 2; b++) {
      const bx = 14 + ((t + b * 24) % 46);
      const by = 16 + b * 5 + Math.round(Math.sin(ph * 2 + b) * 1.2);
      const wing = Math.sin(ph * 4 + b * 1.5) > 0 ? -1 : 1;
      spx(bx, by, C.SIL1);
      spx(bx - 1, by + wing, C.SIL1);
      spx(bx + 1, by + wing, C.SIL1);
    }

    // 8. Foreground gently swaying marsh reeds & cattails framing bottom corners
    const sway = Math.sin(ph) * 1.5;
    const reeds = [
      { x: 10, h: 15, c: false }, { x: 13, h: 19, c: true }, { x: 16, h: 12, c: false },
      { x: 20, h: 11, c: false }, { x: 24, h: 8, c: false },
      { x: 46, h: 9, c: false }, { x: 51, h: 13, c: false },
      { x: 56, h: 18, c: true }, { x: 59, h: 15, c: false }, { x: 62, h: 12, c: false }
    ];
    for (let i = 0; i < reeds.length; i++) {
      const rd = reeds[i];
      const sw = sway * (0.6 + (i % 3) * 0.25);
      for (let k = 0; k <= rd.h; k++) {
        const u = k / rd.h;
        const rx = rd.x + sw * u * u;
        const ry = Y1 - 2 - k;
        spx(rx, ry, C.SIL0);
        if (rd.c && k >= rd.h - 4 && k <= rd.h - 1) {
          spx(rx - 1, ry, C.SIL0);
          spx(rx + 1, ry, C.SIL1);
        }
      }
    }
    // Solid foreground marsh bank strip anchoring reeds at bottom edge
    for (let x = X0 + 2; x <= X1 - 2; x++) {
      spx(x, Y1 - 2, C.SIL0);
      if (x < 26 || x > 44) spx(x, Y1 - 3, C.SIL0);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return windmill_marsh_sunrise_16bit;
},
function(){
const moth_feathery_antennae_16bit = (() => {
  // 羽根状のふわふわ蛾の触角 12fps・48コマ
  const N = 68;
  const P = 48;
  const PAL = {
    K: "#251728",
    B0: "#3d2415",
    B1: "#693e22",
    B2: "#9c6234",
    B3: "#cc8c4c",
    B4: "#f0b975",
    S0: "#6e3b0a",
    S1: "#a86112",
    S2: "#db931d",
    S3: "#f5be36",
    S4: "#ffe26b",
    S5: "#fff7bf",
    W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w >= 2) { px(x, y + 1, c); }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    px(x, y, c2);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? c1 : c2;
      px(x + i, y, col); px(x - i, y, col);
      px(x, y + i, col); px(x, y - i, col);
    }
  }

  // Draw one graceful feathery golden pectinate silk-moth antenna
  function drawAntenna(dir, phase, shimmerU) {
    part(() => {
      const steps = 26;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        // Graceful outward silk-moth flare with scent-searching wave
        const wave = Math.sin(phase - u * 2.9) * (u * u * 3.2);
        const flare = Math.pow(u, 0.78) * 21.0 + Math.sin(u * Math.PI) * 2.6;
        const cx = 34 + dir * (3.2 + flare + wave * 0.55);
        const cy = 51 - Math.sin(u * Math.PI * 0.58) * 34.5 + Math.pow(u, 2.3) * 6.0 + wave * 0.35;
        pts.push([cx, cy]);
      }

      // Draw fine plush comb-like golden barbs fanning from both sides of the central shaft!
      for (let i = 2; i < steps; i++) {
        const u = i / steps;
        const p = pts[i];
        const q = pts[i + 1];
        const tx = q[0] - pts[i - 1][0], ty = q[1] - pts[i - 1][1];
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;

        // Taper smoothly to airy delicate wisps at base and tip
        const env = Math.sin(Math.pow(u, 0.85) * Math.PI) * (1 - Math.pow(u, 3.0) * 0.35);
        const outerLen = 1.6 + env * 8.2;
        const innerLen = 1.4 + env * 6.6;
        const flutter = Math.sin(phase * 2 - u * 5.0) * 0.6;
        const isGlint = Math.abs(u - shimmerU) < 0.14;

        // Alternate slightly spaced barbs so crisp feathery silhouette stays airy & readable!
        if (i % 2 === 0 || i === steps - 1) {
          // Outer feathery barb curving gently upward/forward
          const ox = p[0] + nx * dir * outerLen + tx / tl * (1.2 + flutter);
          const oy = p[1] + ny * dir * outerLen + ty / tl * 1.4 - 0.8;
          line(p[0], p[1], ox, oy, isGlint ? C.S5 : C.S3, 1);
          px(ox, oy, isGlint ? C.W : C.S4);
          // Warm shadow underside near shaft root
          px(p[0] + nx * dir * 1.5, p[1] + ny * dir * 1.5 + 1, C.S1);

          // Inner feathery barb curving gracefully inward
          const ix = p[0] - nx * dir * innerLen + tx / tl * (0.9 - flutter * 0.5);
          const iy = p[1] - ny * dir * innerLen + ty / tl * 1.2 - 0.5;
          line(p[0], p[1], ix, iy, isGlint ? C.S5 : C.S2, 1);
          px(ix, iy, isGlint ? C.W : C.S4);
        }
      }

      // Draw central sculpted curving golden shaft on top of the barb roots
      for (let i = 1; i < pts.length; i++) {
        const u = i / steps;
        const isGlint = Math.abs(u - shimmerU) < 0.16;
        const col = isGlint ? C.W : u < 0.45 ? C.S4 : C.S3;
        line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, u < 0.6 ? 2 : 1);
        if (u < 0.55) {
          px(pts[i][0] + dir * 0.8, pts[i][1] + 0.8, C.S1);
        }
      }
      // Curled tip plume tuft
      const tip = pts[pts.length - 1];
      px(tip[0], tip[1], C.S5);
      px(tip[0] + dir, tip[1] + 1, C.S4);
    }, C.K, 1);
  }

  function art(t) {
    const ph = t / P * Math.PI * 2;
    // Left and right sweep with distinct phase offset like a moth testing the breeze!
    const shL = ((t % 36) / 36);
    const shR = (((t + 18) % 36) / 36);

    drawAntenna(-1, ph, shL);
    drawAntenna(1, ph + 1.9, shR);

    // Sculpted velvety warm-brown tufted forehead collar anchoring the antenna pair
    part(() => {
      for (let y = 48; y <= 60; y++) {
        const v = (y - 48) / 12;
        const hw = 10.5 - Math.pow(Math.abs(v - 0.35), 1.4) * 8.0;
        for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
          const u = (x - 34) / hw;
          // Soft fluffy crown tufts at top & curved collar bottom
          const fluff = Math.sin(u * 9) * 0.7;
          if (v < 0.18 + fluff * 0.06) continue;
          let l = 0.52 - 0.25 * u - 0.45 * v;
          if (Math.abs(u) < 0.35 && v < 0.5) l += 0.22;
          const col = l > 0.62 ? C.B4 : l > 0.42 ? C.B3 : l > 0.22 ? C.B2 : l > 0.05 ? C.B1 : C.B0;
          px(x, y, col);
        }
      }
      // Two round golden antenna socket buds at top left/right corners
      for (const sx of [30, 38]) {
        px(sx, 50, C.S4); px(sx + 1, 50, C.S2);
        px(sx, 51, C.S3); px(sx + 1, 51, C.S0);
      }
    }, C.K, 1);

    // Delicate floating golden pollen/scent sparkle motes drifting past
    const m1 = Math.sin(ph * 2);
    if (m1 > 0.15) star(34 + Math.sin(ph) * 4, 24 - Math.round(m1 * 3), m1 > 0.65 ? 2 : 1, C.S3, C.W);
    const m2 = Math.sin(ph * 2 + 2.2);
    if (m2 > 0.25) star(14, 18 + Math.round(m2 * 2), 2, C.S4, C.W);
    const m3 = Math.sin(ph * 2 + 4.4);
    if (m3 > 0.25) star(54, 19 + Math.round(m3 * 2), 2, C.S4, C.W);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moth_feathery_antennae_16bit;
},
function(){
const brass_botanical_mobile_16bit = (() => {
  // 真鍮の葉が巡る吊り下げ飾り 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const KB = rgb("#3a2010");
  const BRASS = [rgb("#5f3612"), rgb("#8f5818"), rgb("#c28522"), rgb("#e8b642"), rgb("#ffe078"), rgb("#fff5bc")];
  const WIRE = [rgb("#6e4114"), rgb("#b57a20"), rgb("#e6b340"), rgb("#ffe282")];
  const COPPER = [rgb("#682914"), rgb("#a64920"), rgb("#db773a"), rgb("#ffaa68")];
  const W = rgb("#fffef4");
  const GOLD_G = rgb("#fff09a");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0) px(x, y, c);
      else for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + 0.3) px(x + dx, y + dy, c);
    }
  }
  function curve(x0, y0, cx, cy, x1, y1, c) {
    const n = Math.max(12, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    let px0 = x0, py0 = y0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      seg(px0, py0, x, y, c);
      px0 = x; py0 = y;
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function bead(cx, cy, r, ramp) {
    part(() => {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d = dx * dx + dy * dy;
        if (d > r * r + 0.35) continue;
        const l = (-0.5 * dx - 0.65 * dy + 0.7 * Math.sqrt(Math.max(0, r * r - d))) / (r || 1);
        const k = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.55) / 1.45 * ramp.length)));
        px(cx + dx, cy + dy, ramp[k]);
      }
    }, K);
  }
  function star(cx, cy, r) {
    if (r < 0) return;
    const x = Math.round(cx), y = Math.round(cy);
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GOLD_G : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }
  function drawLeaf(cx, cy, w, h, tilt, sheen, dim) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rr = Math.ceil(Math.max(w, h)) + 2;
    part(() => {
      for (let ly = -rr; ly <= rr; ly++) {
        for (let lx = -rr; lx <= rr; lx++) {
          // 葉のローカル座標 (v: -1 根本, +1 先端)
          const u0 = lx * ca + ly * sa;
          const v0 = -lx * sa + ly * ca;
          const v = v0 / h;
          if (v < -1 || v > 1) continue;
          // 細長いボタニカルリーフの輪郭
          const profile = Math.pow(Math.max(0, 1 - v * v), 0.78) * (1 - 0.22 * v);
          const hw = w * profile;
          if (Math.abs(u0) > hw + 0.1) continue;
          const un = hw > 0.01 ? u0 / hw : 0;
          // 打ち出しの凹凸＋左上光＋旋回の光沢スイープ
          const dent = Math.sin(lx * 1.45 + ly * 0.9) * Math.cos(ly * 1.35 - lx * 0.7) * 0.11;
          const sweep = Math.exp(-Math.pow((v - sheen) * 2.7, 2)) * 0.36;
          const rim = (Math.abs(un) > 0.76 && un < 0 && v < 0.3) ? 0.22 : 0;
          const base = 0.48 - 0.28 * un - 0.22 * v + dim * 0.2 + dent + sweep + rim;
          const b = (BAYER[((Math.round(cy + ly) & 3) << 2) + (Math.round(cx + lx) & 3)] + 0.5) / 16 - 0.5;
          let idx = Math.floor(base * BRASS.length + b * 0.55);
          // 葉脈（中央筋＋側脈）
          if (Math.abs(u0) < 0.55 && v > -0.92 && v < 0.85) idx -= 1.6;
          else if (v > -0.5 && v < 0.55 && Math.abs((v * 2.8) - Math.abs(un) * 0.95) < 0.14 && Math.abs(un) < 0.82) idx -= 1;
          idx = Math.max(0, Math.min(BRASS.length - 1, Math.round(idx)));
          px(cx + lx, cy + ly, BRASS[idx]);
        }
      }
      // 根本の丸穴ハイライト
      px(cx + Math.round(-sa * (h - 2)), cy + Math.round(ca * (h - 2)) * -1, KB);
    }, KB);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const sway = Math.sin(a) * 1.8;

    // 天井フックの輪
    part(() => {
      for (let i = 0; i < 16; i++) {
        const ang = i * Math.PI * 2 / 16;
        px(34 + Math.cos(ang) * 2.5, 8 + Math.sin(ang) * 2.5, WIRE[i < 8 ? 2 : 3]);
      }
      seg(34, 10, 34, 15, WIRE[2]);
    }, K);
    bead(34, 15, 2, COPPER);

    // 上段アーム（旋回半径）
    const ax1 = 34 + Math.cos(a + 0.25) * 21;
    const az1 = Math.sin(a + 0.25);
    const ay1 = 20 + az1 * 2.5;
    const ax2 = 34 - Math.cos(a + 0.25) * 17;
    const az2 = -az1;
    const ay2 = 22 - az1 * 2.2;

    // 下段アームの支点
    const mx = 34 + Math.cos(a + 0.25 + Math.PI) * 7 + sway * 0.4;
    const my = 32;
    const bx_1 = mx + Math.cos(a * 1 + 2.1) * 15;
    const bz_1 = Math.sin(a * 1 + 2.1);
    const by_1 = 37 + bz_1 * 2.5;
    const bx_2 = mx + Math.cos(a * 1 + 4.2) * 14;
    const bz_2 = Math.sin(a * 1 + 4.2);
    const by_2 = 39 + bz_2 * 2.2;
    const bx_3 = mx + Math.cos(a * 1 + 0.0) * 9;
    const bz_3 = Math.sin(a * 1 + 0.0);
    const by_3 = 43 + bz_3 * 2.6;

    // 5枚の真鍮リーフを奥行き順に並べる
    const leaves = [
      { id: 0, x: ax1, y: ay1 + 14, z: az1, w: 6.2, h: 10.5, ph: 0.0, topX: ax1, topY: ay1 },
      { id: 1, x: ax2, y: ay2 + 12, z: az2, w: 5.5, h: 9.2, ph: 1.1, topX: ax2, topY: ay2 },
      { id: 2, x: bx_1, y: by_1 + 11, z: bz_1, w: 5.2, h: 9.0, ph: 2.3, topX: bx_1, topY: by_1 },
      { id: 3, x: bx_2, y: by_2 + 11, z: bz_2, w: 4.8, h: 8.6, ph: 3.7, topX: bx_2, topY: by_2 },
      { id: 4, x: bx_3, y: by_3 + 10, z: bz_3, w: 4.4, h: 8.2, ph: 4.9, topX: bx_3, topY: by_3 }
    ];

    function drawWireRig() {
      // 中軸と下段アーム・吊り線
      part(() => {
        curve(ax1, ay1, 34, 13, ax2, ay2, WIRE[2]);
        curve(ax1, ay1 - 1, 34, 12, ax2, ay2 - 1, WIRE[3]);
        seg(34, 16, mx, my, WIRE[2]);
        curve(bx_1, by_1, mx, my - 4, bx_2, by_2, WIRE[1]);
        curve(bx_1, by_1 - 1, mx, my - 5, bx_2, by_2 - 1, WIRE[3]);
        curve(mx, my, (mx + bx_3) * 0.5, my + 2, bx_3, by_3, WIRE[2]);
      }, KB);
      bead(mx, my, 2, BRASS);
      for (const q of [[ax1, ay1], [ax2, ay2], [bx_1, by_1], [bx_2, by_2], [bx_3, by_3]]) {
        bead(q[0], q[1], 1, COPPER);
      }
    }

    // 奥の葉
    const back = leaves.filter(l => l.z < 0).sort((u, v) => u.z - v.z);
    const front = leaves.filter(l => l.z >= 0).sort((u, v) => u.z - v.z);

    for (const lf of back) {
      part(() => seg(lf.topX, lf.topY, lf.x, lf.y - lf.h + 1, WIRE[1]), KB);
      const face = 0.34 + 0.66 * Math.abs(Math.cos(a + lf.ph));
      const tilt = Math.sin(a + lf.ph) * 0.28 + (lf.id % 2 ? 0.14 : -0.14);
      const sheen = Math.sin(a * 2 + lf.ph) * 0.85;
      drawLeaf(lf.x, lf.y, lf.w * face, lf.h, tilt, sheen, lf.z * 0.55);
    }

    drawWireRig();

    // 手前の葉
    for (const lf of front) {
      part(() => seg(lf.topX, lf.topY, lf.x, lf.y - lf.h + 1, WIRE[2]), KB);
      const face = 0.36 + 0.64 * Math.abs(Math.cos(a + lf.ph));
      const tilt = Math.sin(a + lf.ph) * 0.28 + (lf.id % 2 ? 0.14 : -0.14);
      const sheen = Math.sin(a * 2 + lf.ph) * 0.85;
      drawLeaf(lf.x, lf.y, lf.w * face, lf.h, tilt, sheen, lf.z * 0.7);
    }

    // 最前面を向いた瞬間のきらめき
    for (const lf of leaves) {
      const t = (f - Math.round(lf.ph * 7) + P) % P;
      if (t < 8 && lf.z > -0.25) {
        const r = [0, 1, 2, 3, 2, 1, 0, 0][t];
        star(lf.x - 1, lf.y - 3, r);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_botanical_mobile_16bit;
},
function(){
const spice_drying_tower_16bit = (() => {
  // 赤い唐辛子を干す土壁の乾燥塔 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const KR = rgb("#3a0e12");
  const CLAY_L = [rgb("#9b623c"), rgb("#bd7d4e"), rgb("#d69a68"), rgb("#e7b684")];
  const CLAY_R = [rgb("#6d4128"), rgb("#875434"), rgb("#a36942")];
  const BASE = [rgb("#5c4438"), rgb("#7c5f4c"), rgb("#9a7a62")];
  const WOOD = [rgb("#452716"), rgb("#6e3f22"), rgb("#965b32")];
  const DOOR = [rgb("#26120c"), rgb("#3e2014"), rgb("#59311e")];
  const CHILI = [rgb("#6e0d1c"), rgb("#a31420"), rgb("#d62628"), rgb("#f04e32"), rgb("#ff8f60")];
  const STEM = [rgb("#2f4a1c"), rgb("#517c28"), rgb("#78a63c")];
  const DUST = rgb("#f0cfa0");
  const DUST_E = rgb("#a87b52");
  const W = rgb("#fff8e8");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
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
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function adobe(x, y, ramp, bias) {
    const b = (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16 - 0.5;
    // レンガ目地の微細な陰影
    const row = Math.floor(y / 5);
    const off = (row % 2) * 5;
    const mort = (y % 5 === 0 || (x + off) % 9 === 0) ? -0.18 : 0;
    const grit = ((x * 37 + y * 17) % 13 === 0) ? 0.14 : ((x * 19 + y * 29) % 17 === 0 ? -0.12 : 0);
    const v = Math.max(0, Math.min(0.99, bias + b * 0.25 + mort + grit));
    return ramp[Math.floor(v * ramp.length)];
  }
  function drawPod(x, y, dir, bright, len, glint) {
    const sx = Math.round(x), sy = Math.round(y);
    for (let k = 0; k < len; k++) {
      const curve = Math.round(dir * k * k * 0.12);
      const px0 = sx + curve;
      const py0 = sy + k;
      let c = CHILI[Math.min(CHILI.length - 1, Math.max(0, Math.round(bright + (k === 1 ? 0.5 : k > len - 2 ? -1 : 0))))];
      if (glint && k === 2) c = W;
      else if (k === 2 && bright >= 2) c = CHILI[4];
      px(px0, py0, c);
      if (k < len - 2) px(px0 + (dir > 0 ? 1 : -1), py0, CHILI[Math.max(0, Math.min(3, Math.round(bright - 0.7)))]);
    }
    px(sx, sy - 1, STEM[1]);
    px(sx + dir, sy - 1, STEM[0]);
  }
  function chiliBundle(ax, ay, len, sway, phase, glintOn) {
    const dx = Math.round(sway);
    part(() => {
      // 束の掛け紐
      seg(ax, ay, ax, ay + 2, WOOD[2]);
      // 房状の唐辛子を左右交互にぎっしり描く
      const rows = Math.max(2, Math.floor(len / 3.2));
      for (let r = rows - 1; r >= 0; r--) {
        const t = r / rows;
        const ry = ay + 3 + Math.round(r * 3.1);
        const rx = ax + Math.round(sway * (0.25 + t * 0.85));
        const g1 = glintOn && r === 1;
        drawPod(rx - 2, ry, -1, 2.2 - t * 0.5, 5, false);
        drawPod(rx + 2, ry, 1, 1.3 - t * 0.4, 5, g1);
        drawPod(rx, ry + 1, (r + phase) % 2 ? 1 : -1, 2.7 - t * 0.4, 5, false);
      }
      // てっぺんのヘタ束
      rect(ax + Math.round(sway * 0.2) - 1, ay + 2, 3, 2, STEM[2]);
      px(ax + Math.round(sway * 0.2), ay + 1, STEM[1]);
      if (dx !== 0) px(ax + dx, ay + Math.round(len * 0.8), CHILI[0]);
    }, KR);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const wind = Math.sin(a) * 1.4 + Math.sin(a * 2 + 0.7) * 0.45;

    // 土台の石段・日干し基礎
    part(() => {
      poly([[11, 56], [42, 56], [56, 52], [56, 59], [42, 62], [11, 61]], (x, y) =>
        x > 42 ? adobe(x, y, BASE, 0.32) : adobe(x, y, BASE, 0.65 - (y - 56) * 0.06));
      seg(11, 57, 42, 57, BASE[2]);
    }, K);

    // 塔本体（正面：左〜中央、陰面：右）
    part(() => {
      poly([[15, 11], [41, 11], [41, 57], [14, 57]], (x, y) => {
        const light = 0.84 - (x - 14) / 52 - (y - 11) / 145;
        return adobe(x, y, CLAY_L, light);
      });
      // 上端の明るい日当たりハイライト
      seg(15, 12, 40, 12, CLAY_L[3]);
      seg(15, 13, 15, 56, CLAY_L[3]);
      // 右側面（暖かな日陰）
      poly([[41, 11], [53, 14], [53, 53], [41, 57]], (x, y) => {
        const shade = 0.72 - (x - 41) / 28 - (y - 14) / 130;
        return adobe(x, y, CLAY_R, shade);
      });
      // 屋上の胸壁の凹凸（クレネル）
      for (const cx of [14, 24, 34]) rect(cx, 7, 7, 5, CLAY_L[2]);
      for (const cx of [14, 24, 34]) rect(cx, 7, 7, 1, CLAY_L[3]);
      poly([[41, 7], [46, 8], [46, 12], [41, 11]], CLAY_R[2]);
      poly([[49, 9], [53, 10], [53, 14], [49, 13]], CLAY_R[1]);
      // 小さな換気スリット窓（上）
      rect(25, 14, 5, 3, DOOR[0]);
      rect(24, 13, 7, 1, CLAY_L[0]);
      // 正面の低いアーチ扉
      poly([[22, 57], [22, 49], [24, 46], [28, 45], [32, 46], [34, 49], [34, 57]], (x, y) =>
        x < 25 || y < 47 ? DOOR[0] : (x % 3 === 0 ? DOOR[2] : DOOR[1]));
      seg(22, 57, 22, 49, CLAY_L[0]);
      seg(34, 57, 34, 49, CLAY_L[3]);
      // 扉の上の小さな木製リンテル
      rect(21, 43, 14, 2, WOOD[1]);
      seg(21, 43, 34, 43, WOOD[2]);
      // 側面下部の小さな格子窓
      poly([[45, 45], [50, 44], [50, 50], [45, 51]], DOOR[0]);
      seg(47, 45, 47, 50, WOOD[1]);
    }, K);

    // 突き出た木の梁（ビガス）と乾燥用の横棒
    part(() => {
      for (const vx of [17, 23, 30, 36]) {
        rect(vx, 12, 2, 2, WOOD[1]); px(vx, 12, WOOD[2]);
      }
      // 前面の3本の乾燥バー
      for (const py of [17, 29, 41]) {
        rect(13, py, 30, 2, WOOD[1]);
        seg(13, py, 42, py, WOOD[2]);
      }
      // 右側面の2本の乾燥バー
      for (const py of [19, 31]) {
        seg(41, py, 54, py + 2, WOOD[1]);
        seg(41, py - 1, 54, py + 1, WOOD[0]);
      }
    }, K);

    // 唐辛子の壁面影
    for (let i = 0; i < 4; i++) rect(17 + i * 7, 20, 4, 8, CLAY_L[0]);
    for (let i = 0; i < 3; i++) rect(17 + i * 9, 32, 4, 8, CLAY_L[0]);

    // 正面・側面にぎっしり吊るされた真っ赤な唐辛子束（風でわずかに揺らめく）
    const glintIdx = Math.floor(f / 6) % 8;
    const frontTop = [16, 23, 30, 37];
    frontTop.forEach((bx, i) => {
      const s = wind * 0.9 + Math.sin(a + i * 1.1) * 0.7;
      chiliBundle(bx, 18, 9 + (i % 2), s, i, glintIdx === i);
    });
    const frontMid = [17, 26, 35];
    frontMid.forEach((bx, i) => {
      const s = wind * 1.05 + Math.sin(a + i * 1.4 + 0.8) * 0.65;
      chiliBundle(bx, 30, 10 - (i === 1 ? 1 : 0), s, i + 2, glintIdx === i + 4);
    });
    // 両脇の低い段の房
    chiliBundle(16, 42, 9, wind * 1.0 + Math.sin(a + 2.2) * 0.6, 5, false);
    chiliBundle(39, 42, 9, wind * 1.0 + Math.sin(a + 0.4) * 0.6, 6, glintIdx === 7);

    // 右側面の房
    chiliBundle(45, 20, 9, wind * 0.75 + Math.sin(a + 1.9) * 0.5, 3, false);
    chiliBundle(50, 21, 8, wind * 0.7 + Math.sin(a + 2.8) * 0.5, 4, false);
    chiliBundle(46, 32, 9, wind * 0.75 + Math.sin(a + 3.4) * 0.5, 1, false);
    chiliBundle(51, 33, 8, wind * 0.7 + Math.sin(a + 0.9) * 0.5, 2, false);

    // 乾いた風に舞う小さな砂ぼこり粒
    const d1 = (f + 4) % P;
    if (d1 < 22) {
      const x = 44 + d1 * 0.65;
      const y = 11 - Math.sin(d1 * 0.25) * 1.5;
      part(() => { px(x, y, DUST); if (d1 > 4 && d1 < 18) px(x + 1, y, DUST); }, DUST_E);
    }
    const d2 = (f + 26) % P;
    if (d2 < 20) {
      const x = 52 + d2 * 0.45;
      const y = 55 - Math.sin(d2 * 0.25) * 2;
      part(() => { px(x, y, DUST); }, DUST_E);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spice_drying_tower_16bit;
},
function(){
const ribbon_maypole_dance_16bit = (() => {
  // 虹色の紐が編まれる五月柱遊び 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const POLE = [rgb("#b7c2d6"), rgb("#d9e1ef"), rgb("#f2f6fc"), rgb("#ffffff")];
  const GOLD = [rgb("#945f18"), rgb("#cf9526"), rgb("#f7cb52"), rgb("#fff0a2")];
  const GRASS = [rgb("#295c26"), rgb("#458a34"), rgb("#6cb846"), rgb("#a3dc64")];
  const LEAF = [rgb("#1f592e"), rgb("#35873e"), rgb("#5cb550")];
  const FLOWERS = [rgb("#ff6e9c"), rgb("#ffe054"), rgb("#fff8fc"), rgb("#68baff")];
  // 赤・黄・青・緑のリボン各2本（明暗2階調）
  const RIBS = [
    [rgb("#a61d30"), rgb("#e83d4a"), rgb("#ff8a8c")],
    [rgb("#b87b12"), rgb("#f5bd2e"), rgb("#ffe882")],
    [rgb("#1c4ea6"), rgb("#3484e8"), rgb("#86cbff")],
    [rgb("#1e703c"), rgb("#3ab55a"), rgb("#8ef096")]
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawRibbonSlice(points, ramp) {
    part(() => {
      for (let i = 0; i < points.length; i++) {
        const [x, y, w, hi] = points[i];
        const col = hi > 0.45 ? ramp[2] : (hi > -0.2 ? ramp[1] : ramp[0]);
        for (let dx = -w; dx <= w; dx++) {
          const edgeShade = (dx === w && hi < 0.3) ? ramp[0] : (dx === -w && hi > 0.1 ? ramp[2] : col);
          px(x + dx, y, edgeShade);
        }
      }
    }, K);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 34;

    // 地面の小さな芝生マウンド
    part(() => {
      oval(cx, 57, 17, 4.5, (x, y, u, v) => {
        const l = -0.3 * u - 0.65 * v;
        if (v > 0.42) return GRASS[0];
        return GRASS[l > 0.2 ? 3 : (l > -0.15 ? 2 : 1)];
      });
      // 小さな草と花びら
      for (const gx of [20, 26, 42, 48]) { px(gx, 54, GRASS[2]); px(gx - 1, 55, GRASS[1]); }
      px(23, 56, FLOWERS[0]); px(44, 57, FLOWERS[1]); px(29, 58, FLOWERS[2]);
    }, K);

    // 8本のリボンデータを生成（半数は時計回り・半数は反時計回りに編み上がる！）
    const segsBack = [];
    const segsFront = [];
    const steps = 36;
    const wrapBase = 19;
    const totalH = 35;
    for (let r = 0; r < 8; r++) {
      const col = RIBS[r % 4];
      const dir = r % 2 === 0 ? 1 : -1;
      const startAng = r * Math.PI / 4 + dir * a;
      let run = [];
      let prevFront = null;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = wrapBase + t * totalH;
        // 上部は柱にぴったり巻き付き、下に向かって大きく放射状に広がる
        const flare = Math.pow(Math.max(0, (t - 0.14) / 0.86), 1.42) * 23;
        const radius = 3.2 + flare + Math.sin(t * 7 - a * 2 + r) * 1.4 * t;
        const theta = startAng + dir * t * 2.55;
        const x = cx + Math.cos(theta) * radius;
        const z = Math.sin(theta);
        const front = z >= 0;
        const w = t > 0.9 ? 0 : 1;
        const pt = [x, y, w, z];
        if (prevFront === null || prevFront === front) {
          run.push(pt);
        } else {
          if (run.length) (prevFront ? segsFront : segsBack).push({ pts: run, col, z: prevFront ? 1 : -1 });
          run = [pt];
        }
        prevFront = front;
      }
      if (run.length) (prevFront ? segsFront : segsBack).push({ pts: run, col, z: prevFront ? 1 : -1 });
    }

    // 奥側リボン
    for (const s of segsBack) drawRibbonSlice(s.pts, s.col);

    // 白い五月柱本体＋巻き付いた編目リボン模様
    part(() => {
      rect(cx - 2, 12, 5, 45, POLE[1]);
      for (let y = 13; y <= 55; y++) {
        px(cx - 2, y, POLE[2]);
        px(cx - 1, y, POLE[3]);
        px(cx, y, POLE[2]);
        px(cx + 1, y, POLE[1]);
        px(cx + 2, y, POLE[0]);
        // 上部19..36pxに綺麗に編み込まれていく斜め縞パターン
        if (y >= 19 && y <= 36) {
          for (let dx = -2; dx <= 2; dx++) {
            const p1 = (Math.floor((y - f * 0.25 + dx * 1.1) + 40) >> 1) & 3;
            const p2 = (Math.floor((y + f * 0.25 - dx * 1.1) + 40) >> 1) & 3;
            const pick = ((y + dx) & 1) ? p1 : p2;
            const ramp = RIBS[pick];
            px(cx + dx, y, dx < 0 ? ramp[2] : (dx === 2 ? ramp[0] : ramp[1]));
          }
        }
      }
      // 柱の根元の金具リング
      rect(cx - 3, 53, 7, 2, GOLD[1]);
      seg_h(cx - 3, 53, 6, GOLD[3]);
    }, K);

    // 手前側リボン（柱の前で綺麗に交差する）
    for (const s of segsFront) drawRibbonSlice(s.pts, s.col);

    // 頂点の花輪クラウン（葉っぱとカラフルな花）
    part(() => {
      // 黄金の飾り玉フィニアル
      oval(cx, 10, 3.0, 2.8, (x, y, u, v) => GOLD[(-0.4 * u - 0.6 * v) > 0.15 ? 3 : ((-0.4 * u - 0.6 * v) > -0.25 ? 2 : 0)]);
      rect(cx - 2, 12, 5, 2, GOLD[1]);
      px(cx - 1, 9, GOLD[3]);
      // 横広がりの緑のリース輪
      oval(cx, 17, 12, 4.0, (x, y, u, v) => {
        const l = -0.3 * u - 0.6 * v + ((x + y) % 3 === 0 ? 0.25 : 0);
        return LEAF[l > 0.25 ? 2 : (l > -0.25 ? 1 : 0)];
      });
      // リースの花々（回転して少し動く）
      for (let i = 0; i < 8; i++) {
        const fa = i * Math.PI / 4 + a * 0.5;
        const fx = cx + Math.cos(fa) * 10.2;
        const fy = 17 + Math.sin(fa) * 2.6;
        const fc = FLOWERS[i % 4];
        px(fx, fy, fc); px(fx + 1, fy, fc); px(fx, fy + 1, fc);
        px(fx, fy, i % 4 === 2 ? FLOWERS[1] : FLOWERS[2]);
      }
      // 垂れ下がる小さな花ガーランド装飾
      for (let i = 0; i < 6; i++) {
        const fa = i * Math.PI / 3 - a * 0.5;
        if (Math.sin(fa) > -0.2) {
          const fx = cx + Math.cos(fa) * 8.0;
          const fy = 19.5 + Math.sin(fa) * 1.5;
          px(fx, fy, FLOWERS[(i + 1) % 4]);
        }
      }
    }, K);

    // 舞い散る小さな花びら2枚
    const p1 = f % P;
    const fx1 = 15 + Math.sin(a * 1 + 0.5) * 4;
    const fy1 = 22 + (p1 * 0.55) % 28;
    if (fy1 < 50) part(() => px(fx1, fy1, FLOWERS[0]), K);
    const fx2 = 53 - Math.sin(a * 1 + 2.0) * 4;
    const fy2 = 20 + ((p1 + 20) * 0.5) % 28;
    if (fy2 < 48) part(() => px(fx2, fy2, FLOWERS[1]), K);
  }
  function seg_h(x, y, w, c) { for (let i = 0; i < w; i++) px(x + i, y, c); }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ribbon_maypole_dance_16bit;
},
function(){
const stained_glass_solderer_16bit = (() => {
  // 鉛線を組むステンド窓ガラス師 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728");
  const SKIN = [rgb("#d49378"), rgb("#f0baa0"), rgb("#ffd8be"), rgb("#ffebd8")];
  const HAIR = [rgb("#381f18"), rgb("#5c3322"), rgb("#875134")];
  const SHIRT = [rgb("#9aa6ba"), rgb("#c6cfe0"), rgb("#ecf0f8")];
  const APRON = [rgb("#1a3e7a"), rgb("#2960b0"), rgb("#4586db"), rgb("#74b0f5")];
  const BOOT = [rgb("#2e1c16"), rgb("#523124"), rgb("#754834")];
  const BRASS = [rgb("#8a581c"), rgb("#cc902c"), rgb("#f5ca56"), rgb("#fff0a8")];
  const IRON = [rgb("#505c70"), rgb("#8a98b0"), rgb("#cbd6e6")];
  const GLASS_A = [rgb("#15458c"), rgb("#2870cc"), rgb("#54a8f5"), rgb("#a6dcff")];
  const GLASS_B = [rgb("#105b78"), rgb("#2094b8"), rgb("#52d0eb"), rgb("#b8f5ff")];
  const GLASS_G = [rgb("#a86e18"), rgb("#e8a82e"), rgb("#ffde66")];
  const LEAD = rgb("#323a4a");
  const WOOD = [rgb("#4f2d18"), rgb("#784826"), rgb("#a3663a")];
  const SPARK = [rgb("#ff9a2e"), rgb("#ffe052"), rgb("#ffffff")];
  const SMOKE = rgb("#e6ecf8");
  const SMOKE_E = rgb("#8a93b0");
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, edgeCol) {
    if (r < 0) return;
    const x = Math.round(cx), y = Math.round(cy);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? (edgeCol || SPARK[1]) : W;
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
    }, K);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const bob = Math.round(Math.sin(a * 2) * 0.6);
    const tipT = 0.5 + 0.5 * Math.sin(a);
    const tipX = Math.round(17 + tipT * 7);
    const tipY = Math.round(41 - tipT * 4);
    const sweep = (f % 24) * 2 - 14;

    // 左手前の木製作業台と青いステンドグラスパネル
    part(() => {
      // 台脚
      rect(8, 53, 25, 6, WOOD[1]);
      rect(8, 53, 25, 2, WOOD[2]);
      rect(10, 56, 3, 4, WOOD[0]);
      rect(28, 56, 3, 4, WOOD[0]);
      // ステンドグラスの枠
      poly([[9, 30], [28, 28], [30, 52], [11, 54]], (x, y) => {
        // 中央の菱形は金、周囲は青・水色のガラス片
        const dx = x - 19, dy = y - 41;
        const sheen = Math.abs((x - 10) - (y - 30) - sweep) <= 1 ? 1 : 0;
        if (Math.abs(dx) + Math.abs(dy) < 4) return sheen ? W : GLASS_G[dy < 0 ? 2 : 1];
        // 鉛線グリッド
        if (Math.abs(dx) <= 0.5 || Math.abs(dy) <= 0.5 || Math.abs(Math.abs(dx) - Math.abs(dy) * 0.9) < 0.7) return LEAD;
        const ramp = (dx * dy > 0) ? GLASS_A : GLASS_B;
        const k = Math.min(3, Math.max(0, Math.floor(((-dx - dy) + 14) / 28 * 3.5) + sheen));
        return ramp[k];
      });
      // 外周の鉛線枠
      seg(9, 30, 28, 28, LEAD, 2);
      seg(28, 28, 30, 52, LEAD, 2);
      seg(9, 30, 11, 54, LEAD, 2);
      seg(11, 54, 30, 52, LEAD, 2);
    }, K);

    // 職人（右側に立ち、左のガラスへ視線・こてを向ける）
    const cx = 44;

    // ブーツ
    part(() => {
      oval(cx - 5, 57, 4, 2.5, (x, y, u, v) => BOOT[v < -0.1 ? 2 : 1]);
      oval(cx + 5, 57, 4, 2.5, (x, y, u, v) => BOOT[v < -0.1 ? 2 : 1]);
    }, K);

    // 青い作業エプロン＆シャツ胴体
    part(() => {
      // 白いシャツ袖・肩
      poly([[cx - 9, 33 + bob], [cx + 9, 33 + bob], [cx + 11, 45 + bob], [cx - 11, 45 + bob]], (x, y) =>
        x < cx ? SHIRT[2] : (x > cx + 5 ? SHIRT[0] : SHIRT[1]));
      // 青いエプロン（ポケット・バックル付き）
      poly([[cx - 7, 32 + bob], [cx + 6, 32 + bob], [cx + 9, 55 + bob], [cx - 10, 55 + bob]], (x, y) => {
        const fold = (x === cx - 1 || x === cx + 3) && y > 40 ? -0.4 : 0;
        const l = 0.65 - (x - (cx - 8)) / 24 - (y - 32) / 90 + fold;
        return APRON[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      });
      // 肩紐と真鍮バックル
      rect(cx - 6, 32 + bob, 2, 5, APRON[2]);
      rect(cx + 4, 32 + bob, 2, 5, APRON[1]);
      rect(cx - 6, 35 + bob, 2, 2, BRASS[2]);
      rect(cx + 4, 35 + bob, 2, 2, BRASS[2]);
      // 前ポケット＋小さな工具の頭
      rect(cx - 4, 44 + bob, 8, 6, APRON[0]);
      rect(cx - 3, 45 + bob, 6, 4, APRON[2]);
      px(cx + 1, 43 + bob, BRASS[2]);
      px(cx - 1, 43 + bob, IRON[2]);
    }, K);

    // 頭部（丸みのある16bit比率・茶髪・肌・保護眼鏡）
    part(() => {
      // 後ろ髪（外ハネのある自然な16bitヘアシルエット）
      oval(cx + 1, 20 + bob, 11.2, 10.6, (x, y, u, v) => HAIR[v < -0.2 ? 2 : (v > 0.4 ? 0 : 1)]);
      oval(cx + 9, 23 + bob, 3.6, 4.0, HAIR[1]);
      oval(cx + 8, 15 + bob, 4.0, 3.2, HAIR[2]);
      // 顔と小さな首元
      rect(cx - 4, 29 + bob, 7, 3, SKIN[0]);
      oval(cx - 2, 22 + bob, 8.5, 8, (x, y, u, v) => {
        if (u < -0.3 && v < -0.2) return SKIN[3];
        if (v > 0.55 || u > 0.55) return SKIN[0];
        return SKIN[1];
      });
      // 前髪（ふわっとした房分け）
      poly([[cx - 10, 18 + bob], [cx - 7, 11 + bob], [cx + 4, 10 + bob], [cx + 11, 16 + bob], [cx + 9, 20 + bob], [cx + 4, 15 + bob], [cx - 1, 17 + bob], [cx - 5, 15 + bob], [cx - 7, 19 + bob]], (x, y) =>
        y < 14 + bob ? HAIR[2] : HAIR[1]);
      // 優しい頬赤みと口
      px(cx - 7, 25 + bob, rgb("#f59590"));
      px(cx - 1, 25 + bob, rgb("#f59590"));
      rect(cx - 5, 27 + bob, 3, 1, rgb("#b55c58"));
      // 保護眼鏡（真鍮フレーム＋水色クリアレンズ＋白い光沢）
      rect(cx - 11, 19 + bob, 19, 2, BRASS[1]);
      oval(cx - 6, 21 + bob, 3.8, 3.5, BRASS[2]);
      oval(cx - 6, 21 + bob, 2.5, 2.3, (x, y, u, v) =>
        (u < -0.1 && v < -0.1) ? W : GLASS_B[v > 0.25 ? 0 : 2]);
      oval(cx + 2, 21 + bob, 3.8, 3.5, BRASS[2]);
      oval(cx + 2, 21 + bob, 2.5, 2.3, (x, y, u, v) =>
        (u < -0.1 && v < -0.1) ? W : GLASS_B[v > 0.25 ? 0 : 2]);
      // 眼鏡の中の瞳
      px(cx - 6, 22 + bob, K);
      px(cx + 2, 22 + bob, K);
      // こめかみのベルト
      rect(cx + 6, 20 + bob, 5, 2, BOOT[1]);
    }, K);

    // 腕とハンダごて（先端が鉛線上をゆっくり動く）
    const handX = 35, handY = 39 + bob;
    part(() => {
      // 右腕（エプロン脇から前方へ）
      seg(cx + 4, 36 + bob, handX + 1, handY, SHIRT[1], 2);
      oval(handX, handY, 2.5, 2.3, SKIN[2]);
      // ハンダごての木製柄・金属軸・先端チップ
      seg(handX - 1, handY, handX - 6, handY - 1, WOOD[1], 2);
      seg(handX - 7, handY - 1, tipX + 2, tipY + 1, IRON[1], 1);
      seg(tipX + 2, tipY + 1, tipX, tipY, IRON[2], 1);
    }, K);

    // 支える左手
    part(() => {
      oval(28, 46 + bob * 0, 2.3, 2.2, SKIN[2]);
    }, K);

    // ハンダ先端の小さな光・弾ける火花・細い煙
    const glow = (f % 8) < 5;
    if (glow) {
      part(() => {
        px(tipX, tipY, W);
        px(tipX - 1, tipY, SPARK[1]);
        px(tipX, tipY - 1, SPARK[1]);
        px(tipX + 1, tipY, SPARK[0]);
        px(tipX, tipY + 1, SPARK[0]);
      }, K);
    }
    // 飛び散る火花粒
    for (let s = 0; s < 2; s++) {
      const st = (f + s * 10) % 18;
      if (st < 8) {
        const sx = tipX + (s === 0 ? -st * 0.9 : st * 0.5);
        const sy = tipY - st * 1.1 + st * st * 0.14;
        px(sx, sy, st < 4 ? SPARK[2] : SPARK[0]);
      }
    }
    // 細いフラックス煙（半透明なし・薄い輪郭で軽く表現）
    const smokePts = [];
    for (let k = 0; k < 12; k++) {
      if ((k - Math.floor(f / 2) + 48) % 9 >= 6) continue;
      smokePts.push([Math.round(tipX + Math.sin(k * 0.6 - a * 3) * 1.5), Math.round(tipY - 3 - k)]);
    }
    for (const [mx, my] of smokePts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + dx, y = my + dy;
        if (x >= 4 && y >= 4 && x <= N - 5 && y <= N - 5 && !main[y * N + x]) main[y * N + x] = SMOKE_E;
      }
    }
    for (const [mx, my] of smokePts) px(mx, my, SMOKE);

    // ステンドグラス片のきらめき星
    const tw1 = (f - 6 + P) % P;
    if (tw1 < 10) star(15, 34, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][tw1], GLASS_A[3]);
    const tw2 = (f - 28 + P) % P;
    if (tw2 < 10) star(24, 46, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][tw2], GLASS_G[2]);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_solderer_16bit;
},
function(){
const lace_fingerless_gloves_16bit = (() => {
  // 指先が出る白いレース手袋 12fps・48コマ
  const N = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#2b2342");
  const LACE = [rgb("#8a95b8"), rgb("#b8c2db"), rgb("#dde3f2"), rgb("#f4f6fc"), rgb("#ffffff")];
  const RIB = [rgb("#6e84b8"), rgb("#9eb4de"), rgb("#dce8ff")];
  const PEARL = [rgb("#b6c0db"), rgb("#e6ecf8"), rgb("#ffffff")];
  const W = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(2, bx0 - 1), xhi = Math.min(N - 3, bx1 + 1);
    const ylo = Math.max(2, by0 - 1), yhi = Math.min(N - 3, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 0) return;
    const x = Math.round(cx), y = Math.round(cy);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? LACE[2] : W;
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
    }, K);
  }

  function drawGlove(cx, cy, angle, flip, phase, a, sheenPos) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    part(() => {
      // ローカル座標で手袋1枚を描く (u: 横幅, v: -20 指先側〜+18 フリル手首側)
      for (let py = -25; py <= 23; py++) {
        for (let px0 = -16; px0 <= 16; px0++) {
          const u = (px0 * ca + py * sa) * flip;
          const v = -px0 * sa + py * ca;

          let hit = false;
          let tone = 3;
          // 揺れる指先縁の波
          const tipWave = Math.sin(a * 2 + u * 0.45 + phase) * 1.1;
          const cuffWave = Math.sin(a * 2 + u * 0.55 + phase + 1.0) * 1.0;

          // 4本の指先カフ（指が出る短めオープンフィンガー）
          if (v >= -19 + tipWave && v <= -10) {
            const fCenters = [-7.2, -2.5, 2.2, 6.8];
            const fTops = [-16.5, -18.5, -18.0, -15.2];
            for (let fi = 0; fi < 4; fi++) {
              const fu = u - fCenters[fi];
              const fw = fi === 3 ? 1.8 : 2.1;
              const fTop = fTops[fi] + tipWave;
              if (Math.abs(fu) <= fw && v >= fTop) {
                hit = true;
                // ピコレースの縁飾り
                if (v < fTop + 1.4 && Math.abs(Math.sin(fu * 2.5)) > 0.3) tone = 4;
                else tone = 2 + (fu < 0 ? 1 : 0);
              }
            }
          }
          // 親指カフ
          const tu = (u + 10.5) * 0.8 + (v + 3) * 0.6;
          const tv = -(u + 10.5) * 0.6 + (v + 3) * 0.8;
          if (Math.abs(tu) <= 2.9 && tv >= -5.5 + tipWave * 0.5 && tv <= 4) {
            hit = true;
            tone = tv < -4.2 ? 4 : (tu < 0 ? 3 : 2);
          }

          // 手のひら本体（透かしレース模様！）
          if (v >= -11 && v <= 9) {
            const hw = 8.9 + (v > 2 ? (v - 2) * 0.14 : 0) - (v < -8 ? (-8 - v) * 0.12 : 0);
            if (Math.abs(u) <= hw) {
              hit = true;
              const edge = Math.abs(u) > hw - 1.5;
              // ダイヤ透かし網目＋中央の小花メダリオン
              const dm = Math.abs(((u + v) % 4 + 4) % 4 - 2) + Math.abs(((u - v) % 4 + 4) % 4 - 2);
              const flower = Math.hypot(u, v + 2) < 3.6 && Math.hypot(u, v + 2) > 1.2;
              if (!edge && ((dm < 1.35 && Math.abs(v + 2) > 3.2) || (Math.abs(u) > 3.0 && ((Math.round(u + v)) & 3) === 0 && ((Math.round(u - v)) & 3) === 0))) {
                // 小さな透かし穴は濃い薄青影で繊細さを表現
                tone = 0;
              } else if (flower && (Math.round(Math.atan2(v + 2, u) * 3) & 1)) {
                tone = 4;
              } else {
                tone = u < -2.5 ? 3 : (u > 4.0 ? 1 : 2);
              }
            }
          }

          // 手首のスカラップ・フリルカフ
          if (v >= 9 && v <= 18 + cuffWave) {
            const flare = 8.6 + (v - 9) * 0.52;
            const scallop = Math.sin(u * 1.15 + cuffWave * 0.4) * 1.5;
            if (Math.abs(u) <= flare && v <= 16.5 + scallop + cuffWave * 0.6) {
              hit = true;
              const pleat = Math.sin(u * 1.05);
              if (v > 14.2 + scallop * 0.6) tone = 4; // 縁の白いレースフリル
              else tone = pleat > 0.3 ? 4 : (pleat < -0.35 ? 1 : 2);
              // 小さなフリル穴
              if (v > 12.2 && v < 14.0 && Math.abs(pleat) < 0.28) tone = 0;
            }
          }

          if (!hit) continue;
          // 滑る柔らかな白い光沢帯
          const sh = Math.exp(-Math.pow((u * 0.7 + v * 0.9 - sheenPos) * 0.24, 2));
          if (sh > 0.55 && tone >= 1) tone = Math.min(4, tone + 2);
          else if (sh > 0.25 && tone >= 1) tone = Math.min(4, tone + 1);
          px(cx + px0, cy + py, LACE[Math.max(0, Math.min(4, tone))]);
        }
      }

      // 手首のサテンリボン結び＋パール玉
      const rx = cx + Math.round(-sa * 9.5);
      const ry = cy + Math.round(ca * 9.5);
      for (let i = -5; i <= 5; i++) {
        const bx = rx + Math.round(ca * i);
        const by = ry + Math.round(sa * i);
        px(bx, by, RIB[Math.abs(i) < 2 ? 2 : 1]);
        px(bx, by + 1, RIB[0]);
      }
      // 小さなリボンループ
      for (const s of [-1, 1]) {
        const lx = rx + Math.round(ca * s * 3.5);
        const ly = ry + Math.round(sa * s * 3.5);
        px(lx, ly - 1, RIB[2]);
        px(lx + s, ly - 1, RIB[1]);
        px(lx, ly + 2, RIB[0]);
      }
      // 中央パールビーズ
      px(rx, ry, PEARL[2]);
      px(rx + 1, ry, PEARL[1]);
      px(rx, ry + 1, PEARL[0]);
    }, K);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const swayL = Math.sin(a) * 0.08;
    const swayR = Math.sin(a + 1.4) * 0.08;
    const liftL = Math.sin(a + 0.3) * 1.4;
    const liftR = Math.sin(a + 1.8) * 1.4;
    const sheen = -18 + (f % 32) * 1.25;

    // 少し重なり合うペア配置で画面を美しく埋める
    drawGlove(22, 34 + liftL, -0.22 + swayL, 1, 0.0, a, sheen);
    drawGlove(46, 35 + liftR, 0.22 + swayR, -1, 1.8, a, sheen - 7);

    // パールと指先縁のきらめき
    const t1 = (f - 4 + P) % P;
    if (t1 < 10) star(17, 20 + liftL, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][t1]);
    const t2 = (f - 26 + P) % P;
    if (t2 < 10) star(49, 43 + liftR, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][t2]);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lace_fingerless_gloves_16bit;
}
]);
