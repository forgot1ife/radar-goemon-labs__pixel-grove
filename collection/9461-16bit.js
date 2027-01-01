window.pixelBatch("9461-16bit",[
function(){
const mon_mud_slime_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const ov = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#211417"),
    M0: rgb("#301d19"),
    M1: rgb("#452921"),
    M2: rgb("#5d382a"),
    M3: rgb("#784b34"),
    M4: rgb("#966343"),
    M5: rgb("#b58059"),
    M6: rgb("#d4a47a"),
    MS: rgb("#f0cfa8"),
    G0: rgb("#384729"),
    G1: rgb("#566e34"),
    G2: rgb("#7b9647"),
    E0: rgb("#160f12"),
    E1: rgb("#f2dfc2"),
    P0: rgb("#3d221c")
  };
  const RAMP = [C.M0, C.M1, C.M2, C.M3, C.M4, C.M5, C.M6];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 0.5), x1 = Math.ceil(cx + rx + 0.5);
    const y0 = Math.floor(cy - ry - 0.5), y1 = Math.ceil(cy + ry + 0.5);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function drawBubble(cx, cy, r, phase) {
    if (phase < 0 || phase >= 1) return;
    if (phase < 0.72) {
      const rr = Math.max(1.2, r * (0.45 + 0.75 * (phase / 0.72)));
      part(() => {
        ellipse(cx, cy - phase * 2.5, rr, rr * 0.92, (x, y, u, v) => {
          const l = -0.5 * u - 0.65 * v + 0.55 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
          if (l > 0.62) return C.MS;
          if (l > 0.34) return C.M6;
          if (l > 0.05) return C.M4;
          if (l > -0.25) return C.M2;
          return C.M1;
        });
      }, C.K);
      if (rr >= 2.3) {
        const bx = Math.round(cx - rr * 0.35), by = Math.round(cy - phase * 2.5 - rr * 0.35);
        px(bx, by, C.MS);
      }
    } else {
      const p = (phase - 0.72) / 0.28;
      const spread = r + 1.5 + p * 5.2;
      const by = cy - 1.8 - p * 3.5;
      const dr = p < 0.5 ? 1 : 0;
      const angles = [0.2, 1.15, 2.0, 2.95, 4.1, 5.2];
      for (let i = 0; i < angles.length; i++) {
        const dx = Math.round(cx + Math.cos(angles[i]) * spread);
        const dy = Math.round(by + Math.sin(angles[i]) * spread * 0.65);
        if (dr && i % 2 === 0) {
          px(dx, dy, C.M5);
          px(dx + 1, dy, C.K);
          px(dx, dy + 1, C.K);
          px(dx - 1, dy, C.K);
          px(dx, dy - 1, C.K);
        } else {
          px(dx, dy, C.M6);
        }
      }
    }
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const sq = Math.sin(a * 2);
    const rxBase = 24 + sq * 1.8;
    const ryBase = 19.5 - sq * 1.9;
    const cx = 34;
    const baseY = 55;
    const cy = baseY - ryBase + 6;
    const wobblePh = a * 2;

    // Puddle base skirt
    part(() => {
      for (let y = 48; y <= 60; y++) {
        for (let x = 6; x <= 61; x++) {
          const u = (x - cx) / (28.5 + sq * 1.4);
          const v = (y - 54.5) / 5.2;
          const wave = 0.08 * Math.sin(x * 0.42 + a) + 0.06 * Math.cos(x * 0.7 - a * 2);
          if (u * u + v * v + wave <= 1) {
            const d = u * u + v * v;
            let c = d < 0.35 ? C.M2 : d < 0.7 ? C.M1 : C.M0;
            if (y <= 53 && Math.abs(x - cx) > 17 && x < cx) c = C.M4;
            if (y <= 52 && x > 48 && Math.sin(x * 0.5) > 0.2) c = C.M3;
            px(x, y, c);
          }
        }
      }
      // Small side puddle lumps
      ellipse(11 + Math.round(sq), 56, 3.6, 2.2, C.M1);
      ellipse(57 - Math.round(sq * 0.5), 55.5, 4.1, 2.4, C.M0);
      ellipse(57 - Math.round(sq * 0.5), 54.7, 2.2, 1.0, C.M3);
      ellipse(10 + Math.round(sq), 55.2, 1.8, 0.8, C.M4);
    }, C.K);

    // Main oozing slime dome
    part(() => {
      for (let y = 13; y <= 57; y++) {
        for (let x = 7; x <= 61; x++) {
          const dy = (y - (baseY - ryBase * 0.4)) / ryBase;
          const taper = dy < 0 ? 1 + dy * 0.22 : 1 + dy * 0.28;
          const w = 0.055 * Math.sin(y * 0.35 - wobblePh) + 0.04 * Math.sin(x * 0.28 + a);
          const u = (x - cx) / (rxBase * taper);
          const v = (y - cy) / ryBase;
          let inside = false;
          if (v <= 0.68) {
            inside = (u * u + v * v + w) <= 1.0;
          }
          // Cute mud horn droop at crown
          const topU = (x - (cx - 1 + Math.sin(a) * 2.1)) / 9;
          const topV = (y - (cy - ryBase + 3.5 - Math.cos(a * 2) * 1.1)) / 6.8;
          if (topU * topU + topV * topV * 1.15 <= 1) inside = true;
          // Heavy bottom mud flare
          const botU = (x - cx) / (rxBase + 3.8 + sq);
          const botV = (y - 52) / 5.4;
          if (botU * botU + botV * botV <= 1 && y >= 46) inside = true;

          if (!inside) continue;
          const z = Math.sqrt(Math.max(0.02, 1 - Math.min(0.98, u * u * 0.82 + v * v * 0.82)));
          let l = 0.22 + 0.72 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z);
          if (y > 49) l -= (y - 49) * 0.075;
          if (v > 0.32 && u > 0.35) l += 0.08; // faint warm rim
          const idx = Math.floor(l * RAMP.length + (bayer(x, y) - 0.5) * 0.65);
          let col = RAMP[Math.max(0, Math.min(RAMP.length - 1, idx))];
          // Lower rim gloss bounce
          if (y === 51 && x > 14 && x < 24) col = C.M4;
          if (y === 52 && x > 40 && x < 51) col = C.M3;
          px(x, y, col);
        }
      }

      // Glossy mud highlight ribbon upper left
      const hx = Math.round(cx - 10 + Math.sin(a) * 0.8);
      const hy = Math.round(cy - 9 - sq * 0.8);
      ellipse(hx, hy, 5.2, 2.7, (x, y, u, v) => (u * u + v * v < 0.35 ? C.MS : C.M6));
      ellipse(hx - 6, hy + 6, 2.1, 1.5, C.M6);
      ellipse(hx - 5, hy + 11, 1.2, 1.0, C.M5);

      // Dripping oozing lobes running down the front face
      const dripData = [
        [20, 40, 2.6, 8 + Math.sin(a * 2 + 0.5) * 1.4],
        [47, 39, 3.0, 9.5 + Math.cos(a * 2) * 1.5],
        [34, 47, 2.2, 5.5 + Math.sin(a * 2 + 2.1) * 1.0]
      ];
      for (let i = 0; i < dripData.length; i++) {
        const [dx, dy, dr, dh] = dripData[i];
        for (let yy = 0; yy <= dh; yy++) {
          const w = yy > dh - 3 ? dr * 0.95 : dr * (1 - yy / (dh * 1.9));
          for (let xx = Math.floor(-w); xx <= Math.ceil(w); xx++) {
            let c = xx > 0.5 ? C.M1 : xx < -0.5 ? C.M4 : C.M3;
            if (yy > dh - 2) c = xx < 0 ? C.M5 : C.M0;
            px(dx + xx, dy + yy, c);
          }
        }
        px(dx, Math.round(dy + dh + 1), C.M0);
        if (i !== 2) px(dx - 1, Math.round(dy + dh - 2), C.M6);
      }

      // Tiny swamp moss tufts & embedded grit pebbles
      const pebbles = [[19, 49], [42, 48], [51, 45], [27, 23]];
      for (let i = 0; i < pebbles.length; i++) {
        const [gx, gy] = pebbles[i];
        const oy = Math.round(sq * (i % 2 ? 0.6 : -0.4));
        px(gx, gy + oy, C.M0);
        px(gx + 1, gy + oy, C.P0);
        px(gx, gy + oy + 1, C.M0);
      }
      // Swamp moss patch near upper-right edge
      const mx = 46, my = Math.round(28 - sq * 0.9);
      px(mx, my, C.G1); px(mx + 1, my, C.G2); px(mx + 2, my, C.G1);
      px(mx - 1, my + 1, C.G0); px(mx, my + 1, C.G1); px(mx + 1, my + 1, C.G0);
      px(mx + 2, my + 1, C.G0); px(mx + 3, my + 2, C.G0);
      px(17, Math.round(32 - sq * 0.6), C.G1);
      px(16, Math.round(33 - sq * 0.6), C.G0);
      px(17, Math.round(33 - sq * 0.6), C.G0);
    }, C.K);

    // Sleepy half-closed eyes (droopy lids)
    const ey = Math.round(36 - sq * 1.1);
    const blink = (t >= 34 && t <= 36) ? 1 : 0;
    const eyeXs = [25, 43];
    for (let i = 0; i < 2; i++) {
      const ex = eyeXs[i];
      if (blink) {
        for (let dx = -4; dx <= 4; dx++) px(ex + dx, ey + 1, C.K);
        for (let dx = -3; dx <= 3; dx++) px(ex + dx, ey + 2, C.M1);
        px(ex - 2, ey, C.M4);
        px(ex + 2, ey, C.M4);
      } else {
        // Dark lower eye peeking beneath droopy mud lid
        for (let dy = 0; dy <= 4; dy++) {
          const hw = dy === 4 ? 2 : 3;
          for (let dx = -hw; dx <= hw; dx++) {
            px(ex + dx, ey + dy, C.E0);
          }
        }
        // Wet eye sheen
        px(ex - 1, ey + 2, C.E1);
        px(ex - 2, ey + 2, C.E1);
        px(ex + 1, ey + 3, C.M5);
        // Droopy heavy upper eyelid
        const lidSlope = i === 0 ? 1 : -1;
        for (let dx = -4; dx <= 4; dx++) {
          const ly = ey + (dx * lidSlope > 1 ? 1 : 0);
          px(ex + dx, ly - 2, C.M5);
          px(ex + dx, ly - 1, C.M3);
          px(ex + dx, ly, C.K);
          px(ex + dx, ly + 1, C.K);
        }
        // Under-eye mud bag
        for (let dx = -2; dx <= 2; dx++) px(ex + dx, ey + 5, C.M1);
      }
    }

    // Drowsy wavy mouth
    const my = ey + 8;
    const mOpen = Math.sin(a * 2 + 1) > 0.55 ? 1 : 0;
    for (let dx = -5; dx <= 5; dx++) {
      const yy = my + (Math.abs(dx) === 5 ? 1 : Math.abs(dx) < 2 ? -1 : 0);
      px(cx + dx, yy, C.K);
      if (mOpen && Math.abs(dx) <= 2) {
        px(cx + dx, yy + 1, C.M0);
        px(cx + dx, yy + 2, C.K);
      }
    }
    // Cute tiny drool-mud drip on right lip corner
    px(cx + 5, my + 2, C.M5);
    px(cx + 5, my + 3, C.M4);
    px(cx + 5, my + 4, C.K);

    // Animated mud bubbles swelling and popping around crown and sides
    const b1 = ((t + 4) % 24) / 24;
    const b2 = ((t + 16) % 24) / 24;
    const b3 = ((t + 10) % 48) / 48;
    const b4 = ((t + 32) % 48) / 48;
    drawBubble(21, 20 - sq, 4.2, b1);
    drawBubble(45, 22 - sq, 3.6, b2);
    if (b3 < 0.72) drawBubble(14, 41 - sq * 0.5, 2.8, b3 / 0.72);
    if (b4 < 0.72) drawBubble(53, 40 - sq * 0.5, 3.0, b4 / 0.72);

    // Extra tiny perched static-ish bubble with wobble on shoulder
    part(() => {
      ellipse(40, Math.round(18 - sq * 1.4), 2.5, 2.2, (x, y, u, v) => (u < -0.1 && v < -0.1 ? C.M6 : C.M3));
    }, C.K);
    px(39, Math.round(17 - sq * 1.4), C.MS);
  }

  return function(frame = 0) {
    main.fill(0);
    ov.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_mud_slime_16bit;
},
function(){
const mon_armor_ghost_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1d1429"),
    B0: rgb("#202a4a"),
    B1: rgb("#314270"),
    B2: rgb("#476099"),
    B3: rgb("#6886c2"),
    B4: rgb("#95b2e6"),
    B5: rgb("#cadcf7"),
    BW: rgb("#f2f7ff"),
    G0: rgb("#5c3a1a"),
    G1: rgb("#996421"),
    G2: rgb("#d99f2b"),
    G3: rgb("#ffd966"),
    P0: rgb("#2d114d"),
    P1: rgb("#5a1f8f"),
    P2: rgb("#8d3be0"),
    P3: rgb("#c47bff"),
    PW: rgb("#f5dcff"),
    V0: rgb("#0f081c")
  };
  const STEEL = [C.B0, C.B1, C.B2, C.B3, C.B4, C.B5];

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const x0 = pts[i][0], y0 = pts[i][1] - 0.01, x1 = pts[j][0], y1 = pts[j][1] - 0.01;
        if ((y0 > y) !== (y1 > y)) xs.push(x0 + (x1 - x0) * (y - y0) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
    }
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function drawFlame(bx, by, h, w, phase, dir) {
    for (let j = 0; j < h; j++) {
      const p = j / h;
      const hw = w * (1 - p * 0.72) * (0.88 + 0.12 * Math.sin(p * 6 - phase));
      const sx = bx + Math.sin(p * 4.5 - phase) * (2.5 * p + 0.8) * dir;
      for (let xx = Math.floor(-hw); xx <= Math.ceil(hw); xx++) {
        const d = Math.abs(xx) / (hw || 1);
        let c = p > 0.72 ? C.P1 : d < 0.35 ? C.P3 : d < 0.68 ? C.P2 : C.P1;
        if (p < 0.25 && d < 0.28) c = C.PW;
        px(Math.round(sx + xx), Math.round(by + j * dir), c);
      }
    }
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a) * 1.6);
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const swBob = Math.round(Math.sin(a - 0.5) * 1.4);
    const cx = 31;
    const top = 14 + bob;

    // Back ectoplasm aura plumes
    part(() => {
      for (let i = 0; i < 4; i++) {
        const tx = 20 + i * 7.5;
        const th = 7 + (i % 2 ? 3 : 1) + Math.round(Math.sin(a * 2 + i * 1.4) * 1.5);
        drawFlame(tx, top + 40, th, 4.1, a * 2 + i * 1.2, 1);
      }
      // Small aura flames behind shoulders
      drawFlame(cx - 11, top + 14, 9 + Math.round(pulse * 2), 3.2, a * 2 + 0.5, -1);
      drawFlame(cx + 12, top + 14, 8 + Math.round(pulse * 2), 3.0, a * 2 + 2.0, -1);
    }, C.P0);

    // Floating ectoplasm wisps
    const wisps = [
      [11, 24 + Math.round(Math.sin(a + 0.3) * 4), 2.3],
      [60, 42 + Math.round(Math.cos(a * 2) * 3), 2.0],
      [13, 46 + Math.round(Math.sin(a * 2 + 2) * 2), 1.8]
    ];
    for (let i = 0; i < wisps.length; i++) {
      const [wx, wy, wr] = wisps[i];
      part(() => {
        ellipse(wx, wy, wr, wr * 1.1, (x, y, u, v) => (u * u + v * v < 0.28 ? C.PW : C.P3));
        px(wx + (i % 2 ? -1 : 1), wy - Math.ceil(wr) - 1, C.P2);
      }, C.P0);
    }

    // Floating broadsword held on right side (drawn upright-tilted slightly)
    const sx = 55, sy = top + 28 + swBob;
    part(() => {
      // Blade
      poly([[sx - 2, sy - 4], [sx + 3, sy - 4], [sx + 6, sy - 25], [sx + 4, sy - 30], [sx + 1, sy - 25]], (x, y) => {
        const mid = sx + 2 + (sy - 4 - y) * 0.08;
        if (Math.abs(x - mid) < 0.8) return C.B1;
        if (x < mid) return (y < sy - 20) ? C.BW : C.B5;
        return C.B2;
      });
      // Sheen moving up blade
      const sheenY = sy - 5 - ((t * 1.4) % 28);
      if (sheenY > sy - 30 && sheenY < sy - 4) {
        line(sx - 1, sheenY, sx + 5, sheenY - 2, C.PW);
      }
      // Crossguard
      poly([[sx - 6, sy - 4], [sx + 9, sy - 4], [sx + 10, sy - 1], [sx - 7, sy - 1]], (x, y) => y === sy - 4 ? C.G3 : x < sx + 2 ? C.G2 : C.G0);
      // Grip & pommel
      rect(sx - 1, sy - 1, 3, 9, C.P0);
      px(sx, sy + 1, C.P2);
      px(sx, sy + 4, C.P2);
      px(sx, sy + 6, C.P2);
      ellipse(sx + 0.5, sy + 9, 2.6, 2.4, (x, y, u) => u < 0 ? C.G3 : C.G1);
    }, C.K);

    // Floating right gauntlet gripping sword
    part(() => {
      ellipse(sx + 1, sy + 1.5, 4.4, 3.8, (x, y, u, v) => {
        const l = -0.5 * u - 0.6 * v + 0.6;
        return STEEL[Math.max(0, Math.min(5, Math.floor(l * 5.2)))];
      });
      rect(sx - 2, sy + 2, 6, 1, C.B0);
      px(sx - 1, sy, C.BW);
    }, C.K);

    // Dark empty waist/tassets bottom void
    part(() => {
      poly([[cx - 10, top + 34], [cx + 10, top + 34], [cx + 14, top + 44], [cx - 14, top + 44]], C.V0);
      // Purple glowing rim peeking inside hollow skirt
      for (let x = cx - 9; x <= cx + 9; x++) {
        if ((x + Math.floor(t / 3)) % 2 === 0) px(x, top + 38, C.P1);
      }
      ellipse(cx, top + 40, 6.5, 2.6, pulse > 0.5 ? C.P2 : C.P1);
    }, C.K);

    // Tassets (armored hip plates)
    const tas = [
      [[cx - 11, top + 33], [cx - 3, top + 33], [cx - 4, top + 45], [cx - 14, top + 42]],
      [[cx + 3, top + 33], [cx + 11, top + 33], [cx + 14, top + 42], [cx + 4, top + 45]]
    ];
    for (let s = 0; s < 2; s++) {
      part(() => {
        poly(tas[s], (x, y) => {
          const band = (y - (top + 33)) % 4 === 3;
          if (band) return C.B0;
          return s === 0 ? (x < cx - 8 ? C.B4 : C.B2) : (x < cx + 8 ? C.B2 : C.B1);
        });
        const r = s === 0 ? cx - 7 : cx + 7;
        px(r, top + 41, C.G2);
      }, C.K);
    }

    // Hollow armored chestplate / cuirass
    part(() => {
      // Dark neck void
      ellipse(cx, top + 16, 7.2, 4.2, C.V0);
      ellipse(cx, top + 16, 4.0, 2.0, pulse > 0.4 ? C.P2 : C.P1);
      poly([
        [cx - 12, top + 17], [cx + 12, top + 17],
        [cx + 14, top + 27], [cx + 9, top + 35],
        [cx - 9, top + 35], [cx - 14, top + 27]
      ], (x, y) => {
        const dx = x - cx;
        const ridge = Math.abs(dx) < 1;
        const l = 0.62 - dx * 0.032 - (y - (top + 20)) * 0.022 + (dx < 0 ? 0.14 : -0.05);
        if (ridge) return y < top + 28 ? C.B4 : C.B1;
        return STEEL[Math.max(0, Math.min(5, Math.floor(l * 5.8)))];
      });
      // Center vertical bevel highlight
      line(cx - 1, top + 19, cx - 1, top + 30, C.BW);
      line(cx + 1, top + 19, cx + 1, top + 32, C.B0);
      // Gold waist belt & chest chevron trim
      rect(cx - 10, top + 31, 20, 3, C.G1);
      rect(cx - 9, top + 31, 18, 1, C.G3);
      rect(cx - 2, top + 30, 5, 5, C.G2);
      px(cx - 1, top + 31, C.G3);
      px(cx, top + 32, C.P3);
      // Subtle etched cross-sigil on chest
      line(cx - 5, top + 22, cx + 5, top + 22, C.G2);
      line(cx, top + 20, cx, top + 28, C.G2);
      px(cx - 1, top + 21, C.G3);
      // Collar rim
      poly([[cx - 9, top + 17], [cx + 9, top + 17], [cx + 7, top + 20], [cx - 7, top + 20]], (x) => x < cx ? C.B4 : C.B1);
    }, C.K);

    // Floating left pauldron & gauntlet
    part(() => {
      ellipse(cx - 15, top + 20, 7.2, 6.2, (x, y, u, v) => {
        if (v > 0.55) return C.B0;
        const l = -0.5 * u - 0.55 * v + 0.6;
        return STEEL[Math.max(0, Math.min(5, Math.floor(l * 5.8)))];
      });
      px(cx - 18, top + 17, C.BW);
      px(cx - 17, top + 16, C.BW);
      // Gold trim edge
      for (let i = -5; i <= 5; i++) px(cx - 15 + i, top + 23 + (Math.abs(i) < 3 ? 1 : 0), C.G2);
      px(cx - 15, top + 19, C.G3);
    }, C.K);
    // Left hollow sleeve flame + gauntlet
    part(() => {
      drawFlame(cx - 17, top + 29, 7, 2.6, a * 2 + 1.1, 1);
      ellipse(cx - 19, top + 33 + Math.round(Math.sin(a + 1.2)), 4.0, 4.2, (x, y, u, v) => {
        const l = -0.45 * u - 0.5 * v + 0.6;
        return STEEL[Math.max(0, Math.min(5, Math.floor(l * 5.6)))];
      });
      px(cx - 21, top + 31 + Math.round(Math.sin(a + 1.2)), C.BW);
    }, C.K);

    // Right pauldron connecting toward sword arm
    part(() => {
      ellipse(cx + 15, top + 20, 6.8, 5.8, (x, y, u, v) => {
        if (v > 0.55) return C.B0;
        const l = -0.4 * u - 0.5 * v + 0.52;
        return STEEL[Math.max(0, Math.min(5, Math.floor(l * 5.4)))];
      });
      for (let i = -4; i <= 5; i++) px(cx + 15 + i, top + 23 + (Math.abs(i) < 3 ? 1 : 0), C.G1);
      px(cx + 14, top + 18, C.G2);
    }, C.K);

    // Hollow Barbute / Knight Helmet with glowing purple visor slit
    part(() => {
      // Wispy purple crest plume coming out top of helmet
      for (let k = 0; k < 7; k++) {
        const fx = cx - 1 - k * 0.55 + Math.sin(a * 2 + k * 0.4) * 1.2;
        const fy = top + 1 - k * 0.72;
        const w = Math.max(1, 3.0 - k * 0.28);
        for (let dx = -Math.floor(w); dx <= Math.floor(w); dx++) {
          px(Math.round(fx + dx), Math.round(fy), k < 4 ? C.P3 : C.P2);
        }
      }
      // Helmet dome
      ellipse(cx, top + 9, 10.2, 9.8, (x, y, u, v) => {
        const l = -0.5 * u - 0.55 * v + 0.6;
        if (Math.abs(u) < 0.14 && v < 0.05) return C.B5;
        return STEEL[Math.max(0, Math.min(5, Math.floor(l * 6.0)))];
      });
      // Chunky steel chin/cheek guards extending down
      poly([[cx - 10, top + 9], [cx + 10, top + 9], [cx + 8, top + 18], [cx - 8, top + 18]], (x, y) => {
        if (x < cx - 3) return C.B3;
        if (x > cx + 3) return C.B1;
        return C.B2;
      });
      // Dark hollow visor T-opening
      rect(cx - 7, top + 8, 14, 4, C.V0);
      rect(cx - 2, top + 11, 4, 6, C.V0);
      // Glowing violet eyes deep inside visor
      const eyeC = pulse > 0.65 ? C.PW : pulse > 0.25 ? C.P3 : C.P2;
      rect(cx - 5, top + 9, 3, 2, eyeC);
      rect(cx + 2, top + 9, 3, 2, eyeC);
      if (pulse > 0.45) {
        px(cx - 4, top + 9, C.PW);
        px(cx + 3, top + 9, C.PW);
      }
      // Gold brow band & crest fin
      for (let dx = -9; dx <= 9; dx++) px(cx + dx, top + 7, Math.abs(dx) < 3 ? C.G3 : C.G2);
      rect(cx - 1, top - 1, 2, 7, C.G2);
      px(cx - 1, top, C.G3);
      // Bright helmet specular highlight
      ellipse(cx - 4.5, top + 3.5, 2.5, 1.8, C.BW);
      // Breathing air vent dots on cheeks
      px(cx - 6, top + 14, C.K); px(cx - 5, top + 15, C.K);
      px(cx + 5, top + 14, C.K); px(cx + 4, top + 15, C.K);
    }, C.K);
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_armor_ghost_16bit;
},
function(){
const mon_mini_yeti_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#201c33"),
    F0: rgb("#6d82ab"),
    F1: rgb("#93a8cf"),
    F2: rgb("#bdd0ed"),
    F3: rgb("#e0ebfa"),
    FW: rgb("#ffffff"),
    S0: rgb("#3871ad"),
    S1: rgb("#5b9fd9"),
    S2: rgb("#89c4f2"),
    S3: rgb("#b8e1ff"),
    H0: rgb("#7d6448"),
    H1: rgb("#b5986d"),
    H2: rgb("#e0ca9e"),
    HW: rgb("#fff7df"),
    PK: rgb("#ff9cb8"),
    E0: rgb("#161021"),
    M0: rgb("#3b2847"),
    T0: rgb("#ffffff"),
    P0: rgb("#8fb0d4"),
    PW: rgb("#f4f9ff")
  };
  const FUR = [C.F0, C.F1, C.F2, C.F3, C.FW];

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function drawArm(sx, sy, side, lift) {
    part(() => {
      const ex = sx + side * 6;
      const ey = sy - 1 + lift;
      for (let i = 0; i <= 10; i++) {
        const p = i / 10;
        const ax = sx + (ex - sx) * p + side * Math.sin(p * Math.PI) * 1.6;
        const ay = sy + (ey - sy) * p;
        const rr = 4.6 + p * 1.4;
        ellipse(ax, ay, rr, rr * 0.92, (x, y, u, v) => {
          const l = -0.35 * u - 0.55 * v + 0.65;
          return FUR[Math.max(0, Math.min(4, Math.floor(l * 4.7)))];
        });
      }
      // Cute shaggy wrist tufts
      const wy = Math.round(ey + 3);
      for (let dx = -3; dx <= 3; dx += 2) {
        px(Math.round(ex + dx), wy, C.F1);
        px(Math.round(ex + dx), wy + 1, C.F0);
      }
      // Blue chibi hand paw peeking at end
      ellipse(ex + side * 2, ey + (lift < 0 ? -3.5 : 3.5), 3.1, 2.7, (x, y, u, v) => {
        if (v > 0.35) return C.S0;
        return u < 0 ? C.S2 : C.S1;
      });
    }, C.K);
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(a * 2)) * -2.5);
    const armWave = Math.round(Math.sin(a * 2) * 7.5);
    const cx = 33;
    const cy = 36 + bounce;

    // Fluffy stubby blue-soled feet
    const lFootY = 55 + (Math.sin(a * 2) > 0 ? -1 : 0);
    const rFootY = 55 + (Math.sin(a * 2) < 0 ? -1 : 0);
    part(() => {
      ellipse(cx - 10, lFootY, 6.2, 4.4, (x, y, u, v) => v > 0.45 ? C.S0 : C.S1);
      ellipse(cx - 11, lFootY - 1.5, 4.2, 2.5, C.S2);
      px(cx - 14, lFootY + 1, C.K); px(cx - 11, lFootY + 2, C.K);
      ellipse(cx + 10, rFootY, 6.2, 4.4, (x, y, u, v) => v > 0.45 ? C.S0 : C.S1);
      ellipse(cx + 9, rFootY - 1.5, 4.2, 2.5, C.S2);
      px(cx + 14, rFootY + 1, C.K); px(cx + 11, rFootY + 2, C.K);
    }, C.K);

    // Arms raising cheerfully up & down
    drawArm(cx - 17, cy + 2, -1, -armWave);
    drawArm(cx + 17, cy + 2, 1, armWave);

    // Small curved ivory horns on head
    for (const s of [-1, 1]) {
      part(() => {
        for (let k = 0; k <= 10; k++) {
          const p = k / 10;
          const hx = cx + s * (10 + p * 6.5);
          const hy = cy - 15 - p * 9.5 + p * p * 2.2;
          const rr = 3.8 * (1 - p * 0.65);
          ellipse(hx, hy, rr, rr, (x, y, u, v) => {
            if (k % 3 === 1 && v > 0.1) return C.H0;
            if (u * s < -0.1 && v < 0.2) return C.HW;
            return v > 0.3 ? C.H0 : C.H1;
          });
        }
      }, C.K);
    }

    // Plump fluffy shaggy white fur body & head merged (chibi proportions)
    part(() => {
      // Main torso/head cloud
      ellipse(cx, cy + 2, 18.5, 19.2, (x, y, u, v) => {
        const l = -0.35 * u - 0.55 * v + 0.68;
        let idx = Math.floor(l * 4.8);
        if (y > cy + 12) idx -= 1;
        return FUR[Math.max(0, Math.min(4, idx))];
      });
      // Chunky fur tufts around silhouette for unmistakable fluffiness
      const tufts = [
        [0, -18, 6.2, 4.5], [-8, -16, 5.5, 4.2], [8, -16, 5.5, 4.2],
        [-15, -6, 5.0, 5.0], [15, -6, 5.0, 5.0],
        [-16, 7, 5.6, 5.2], [16, 7, 5.6, 5.2],
        [-10, 16, 5.2, 4.6], [10, 16, 5.2, 4.6], [0, 18, 5.8, 4.2]
      ];
      for (let i = 0; i < tufts.length; i++) {
        const [ox, oy, rx, ry] = tufts[i];
        ellipse(cx + ox, cy + oy, rx, ry, (x, y, u, v) => {
          const l = -0.35 * (ox / 18 + u * 0.3) - 0.55 * (oy / 18 + v * 0.3) + 0.65;
          return FUR[Math.max(0, Math.min(4, Math.floor(l * 4.7)))];
        });
      }
      // Head cowlick tuft waving gently
      const tx = cx + Math.round(Math.sin(a * 2) * 1.2);
      ellipse(tx, cy - 22, 3.0, 3.4, C.FW);
      px(tx + 1, cy - 24, C.F3);
      // Soft belly fur scallop crease pixels
      for (let i = -8; i <= 8; i += 4) {
        px(cx + i, cy + 11, C.F1);
        px(cx + i + 1, cy + 12, C.F0);
        px(cx + i + 2, cy + 11, C.F1);
      }
      // Fluffy cheek curls inside face rim
      ellipse(cx - 11, cy - 3, 4, 3, C.FW);
      ellipse(cx + 11, cy - 3, 4, 3, C.F3);
    }, C.K);

    // Cute sky-blue yeti face oval
    const fy = cy - 5;
    part(() => {
      ellipse(cx, fy, 11.2, 8.8, (x, y, u, v) => {
        const l = -0.4 * u - 0.55 * v + 0.62;
        if (l > 0.72) return C.S3;
        if (l > 0.42) return C.S2;
        if (l > 0.14) return C.S1;
        return C.S0;
      });
      // Soft fur bangs draping slightly over forehead
      ellipse(cx - 5, fy - 8, 3.8, 2.5, C.FW);
      ellipse(cx + 1, fy - 8.5, 4.0, 2.6, C.FW);
      ellipse(cx + 6.5, fy - 7.5, 3.2, 2.2, C.F3);
    }, C.K);

    // Rosy cheeks
    ellipse(cx - 7.5, fy + 2, 2.3, 1.4, C.PK);
    ellipse(cx + 7.5, fy + 2, 2.3, 1.4, C.PK);

    // Big cheerful expressive eyes with occasional blink
    const blink = (t >= 20 && t <= 22);
    for (const s of [-1, 1]) {
      const ex = cx + s * 4.5;
      const ey = fy - 1.5;
      if (blink) {
        px(ex - 2, ey + 1, C.E0); px(ex - 1, ey, C.E0); px(ex, ey, C.E0); px(ex + 1, ey, C.E0); px(ex + 2, ey + 1, C.E0);
      } else {
        ellipse(ex, ey, 2.2, 2.6, C.E0);
        px(ex - 1, ey - 1, C.FW);
        px(ex + 1, ey + 1, C.S3);
      }
    }

    // Happy mouth blowing puff breath ("ぷはっ")
    const breathPhase = ((t + 6) % 24) / 24;
    if (breathPhase < 0.58) {
      // Cute 'o' puffing mouth
      ellipse(cx, fy + 4.0, 2.2, 2.0, C.M0);
      px(cx - 1, fy + 3.0, C.T0);
    } else {
      // Cheerful fangy yeti smile
      for (let dx = -3; dx <= 3; dx++) px(cx + dx, fy + 4 + (Math.abs(dx) === 3 ? -1 : 0), C.M0);
      px(cx - 2, fy + 5, C.T0);
      px(cx + 2, fy + 5, C.T0);
    }

    // White frosty breath puff drifting out to the right-front
    if (breathPhase < 0.72) {
      const bp = breathPhase / 0.72;
      const bx = cx + 9 + bp * 19;
      const by = fy + 2 - bp * 6 + Math.sin(bp * 5) * 1.3;
      const br = 2.0 + Math.sin(bp * Math.PI) * 3.8;
      if (br > 1.2) {
        part(() => {
          ellipse(bx, by, br, br * 0.86, (x, y, u, v) => (v > 0.3 ? C.S2 : C.PW));
          if (br > 3.2) {
            ellipse(bx - br * 0.55, by + br * 0.2, br * 0.55, br * 0.5, C.PW);
          }
        }, C.S0);
        if (bp > 0.2 && bp < 0.65) {
          px(Math.round(bx + br + 2), Math.round(by - 2), C.S3);
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_mini_yeti_16bit;
},
function(){
const mon_star_slime_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#16102e"),
    S0: rgb("#1e1d4f"),
    S1: rgb("#2a2f78"),
    S2: rgb("#3b4aa6"),
    S3: rgb("#5570d1"),
    S4: rgb("#7b9ef0"),
    S5: rgb("#b0cdff"),
    SW: rgb("#eef6ff"),
    V0: rgb("#3a2470"),
    V1: rgb("#5f3ba3"),
    C0: rgb("#38a8c7"),
    Y0: rgb("#c98a18"),
    Y1: rgb("#ffcf3b"),
    Y2: rgb("#fff28c"),
    YW: rgb("#fffef0"),
    P0: rgb("#ff99c2")
  };
  const NIGHT = [C.S0, C.S1, C.S2, C.S3, C.S4, C.S5];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function star4(x, y, r, cCore, cTip) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, cCore);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? cTip : cCore;
      px(x + k, y, col); px(x - k, y, col);
      px(x, y + k, col); px(x, y - k, col);
    }
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    // Bouncy boing cycle (2 bounces per 48 frames)
    const ph = ((t % 24) / 24) * Math.PI * 2;
    const hop = Math.max(0, Math.sin(ph));
    const stretch = Math.sin(ph);
    const rx = 22.5 - stretch * 2.2;
    const ry = 18.8 + stretch * 2.4;
    const baseY = 55 - Math.round(hop * 5.0);
    const cx = 34;
    const cy = baseY - ry + 4;

    // Translucent night-sky cosmic slime body
    part(() => {
      for (let y = 9; y <= 59; y++) {
        for (let x = 7; x <= 61; x++) {
          const v = (y - cy) / ry;
          const taper = v < 0 ? 0.96 + v * 0.25 : 1.0 + v * 0.22;
          const u = (x - cx) / (rx * taper);
          let inside = false;
          if (v <= 0.76 && u * u + v * v <= 1.0) inside = true;
          // Cute jelly droplet tip curling slightly at crown
          const tipShift = Math.sin(a * 2) * 1.8;
          const tu = (x - (cx + tipShift)) / (8.5 * Math.max(0.25, 1 - (cy - 10 - y) * 0.08));
          const tv = (y - (cy - ry + 3)) / 8.5;
          if (y < cy - ry + 11 && tu * tu + tv * tv * 1.1 <= 1.0) inside = true;
          // Plump flat cushion base
          const bu = (x - cx) / (rx + 1.8);
          const bv = (y - (baseY - 4.5)) / 5.5;
          if (bu * bu + bv * bv <= 1.0 && y >= baseY - 6) inside = true;
          // Smooth shoulder fillet beneath crown tip so silhouette curves nicely
          const shU = (x - (cx + tipShift * 0.5)) / 14.2;
          const shV = (y - (cy - ry + 8.5)) / 7.5;
          if (shU * shU + shV * shV <= 1.0) inside = true;
          if (!inside) continue;

          // Deep cosmic interior core, luminous translucent cyan-blue rim
          const distEdge = u * u * 0.85 + v * v * 0.85;
          const swirl = Math.sin((x - cx) * 0.17 + (y - cy) * 0.22 + a) * 0.22;
          let lum = 0.26 + distEdge * 0.45 + swirl * 0.15;
          if (distEdge < 0.45 && y < cy + 4) {
            // Subtle violet nebula band inside
            px(x, y, (bayer(x, y) > 0.55) ? C.V1 : (bayer(x, y) > 0.22) ? C.V0 : C.S1);
            continue;
          }
          if (y > baseY - 5 && distEdge > 0.3) {
            px(x, y, (y > baseY - 2) ? C.C0 : (bayer(x, y) > 0.45) ? C.S4 : C.S3);
            continue;
          }
          const idx = Math.floor(lum * NIGHT.length + (bayer(x, y) - 0.5) * 0.7);
          px(x, y, NIGHT[Math.max(0, Math.min(NIGHT.length - 1, idx))]);
        }
      }

      // Soft bottom crescent translucent glow
      for (let x = cx - 15; x <= cx + 15; x++) {
        const arc = Math.round(baseY - 2 - (Math.abs(x - cx) > 10 ? 1 : 0));
        if (Math.abs(x - cx) < 13) px(x, arc, C.S5);
      }

      // Internal golden star specks gently drifting & twinkling inside the jelly
      const stars = [
        [-11, -7, 0], [10, -8, 12], [-14, 4, 24],
        [13, 3, 36], [-4, -13, 8], [4, 9, 18], [1, -4, 30], [-9, 10, 40]
      ];
      for (let i = 0; i < stars.length; i++) {
        const [ox, oy, off] = stars[i];
        const sx = cx + ox + Math.sin(a + i * 1.1) * 1.6;
        const sy = cy + oy + Math.cos(a * 2 + i * 0.9) * 1.4;
        const tw = ((t + off) % 24);
        const r = (tw >= 4 && tw <= 7) ? 2 : (tw >= 2 && tw <= 9) ? 1 : 0;
        if (r > 0) star4(sx, sy, r, C.YW, r === 2 ? C.Y1 : C.Y2);
        else px(Math.round(sx), Math.round(sy), i % 2 ? C.Y1 : C.Y2);
      }

      // Crisp glossy translucent jelly highlight upper-left
      const hx = Math.round(cx - 10);
      const hy = Math.round(cy - 8);
      ellipse(hx, hy, 4.8, 2.5, (x, y, u, v) => (u * u + v * v < 0.45 ? C.SW : C.S5));
      ellipse(hx - 5.5, hy + 5.5, 1.9, 1.5, C.SW);
      ellipse(cx + 12, cy - 3, 1.8, 2.8, C.S4);
    }, C.K);

    // Cute sparkling anime eyes & tiny happy smile
    const ey = Math.round(cy + 2);
    const blink = (t >= 39 && t <= 41);
    for (const s of [-1, 1]) {
      const ex = cx + s * 7.5;
      if (blink) {
        px(ex - 2, ey + 1, C.SW); px(ex - 1, ey, C.SW); px(ex, ey, C.SW); px(ex + 1, ey, C.SW); px(ex + 2, ey + 1, C.SW);
      } else {
        ellipse(ex, ey, 2.4, 3.0, C.K);
        ellipse(ex, ey + 0.5, 1.5, 2.0, C.S0);
        px(ex - 1, ey - 1, C.SW);
        px(ex, ey - 1, C.Y2);
        px(ex + 1, ey + 1, C.C0);
      }
      // Faint rosy shimmer cheeks
      ellipse(cx + s * 12, ey + 2.5, 2.2, 1.1, C.P0);
    }
    // Tiny cute 'w' smile
    px(cx - 2, ey + 3, C.SW); px(cx - 1, ey + 4, C.SW);
    px(cx, ey + 3, C.SW);
    px(cx + 1, ey + 4, C.SW); px(cx + 2, ey + 3, C.SW);

    // Floating tiny golden sparkles orbiting outside body
    const ext = [
      [11, 20 - Math.round(Math.sin(a) * 3), 0],
      [56, 22 - Math.round(Math.cos(a) * 3), 16],
      [55, 44 - Math.round(Math.sin(a * 2) * 2), 32]
    ];
    for (let i = 0; i < ext.length; i++) {
      const [ox, oy, off] = ext[i];
      const tw = (t + off) % 24;
      const r = tw < 6 ? 2 : tw < 14 ? 1 : 0;
      if (r > 0) star4(ox, oy, r, C.YW, C.Y1);
      else px(ox, oy, C.Y2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_star_slime_16bit;
},
function(){
const equip_gold_sword_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#291716"),
    G0: rgb("#633310"),
    G1: rgb("#9c5816"),
    G2: rgb("#cf861d"),
    G3: rgb("#f5ba2d"),
    G4: rgb("#ffe066"),
    GW: rgb("#fffbe0"),
    R0: rgb("#590b1d"),
    R1: rgb("#a61633"),
    R2: rgb("#e6334c"),
    R3: rgb("#ff7a8a"),
    RW: rgb("#ffe0e5"),
    L0: rgb("#3b1721"),
    L1: rgb("#6b2634"),
    L2: rgb("#943c4a"),
    T0: rgb("#1e5b78"),
    T1: rgb("#4db0d9"),
    T2: rgb("#a8ebff"),
    W: rgb("#ffffff")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function star4(x, y, r, cCore, cTip) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, cCore);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? cTip : cCore;
      px(x + k, y, col); px(x - k, y, col);
      px(x, y + k, col); px(x, y - k, col);
    }
  }

  function render(t) {
    // Diagonal axis from pommel (12,56) to blade tip (58,10)
    const ox = 12, oy = 56;
    const inv = 1 / Math.SQRT2;
    const ux = inv, uy = -inv; // along blade toward tip
    const vx = inv, vy = inv;  // perpendicular (positive = lower-right shadow side)

    const sheenPos = -4 + ((t % 36) / 36) * 68;
    const pulse = 0.5 + 0.5 * Math.sin((t / 48) * Math.PI * 2 * 2);

    // Golden double-edged blade (s from 22 to 65)
    part(() => {
      for (let y = 5; y <= 62; y++) {
        for (let x = 5; x <= 62; x++) {
          const dx = x - ox, dy = y - oy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (s < 21 || s > 64.5) continue;
          let halfW = 5.4;
          if (s > 51) halfW = 5.4 * (1 - (s - 51) / 13.8);
          else if (s < 27) halfW = 5.4 + (27 - s) * 0.22;
          if (Math.abs(w) > halfW) continue;

          // Sheen band sweeping along blade
          const ds = Math.abs(s - sheenPos + w * 0.6);
          if (ds < 2.2) {
            px(x, y, ds < 1.0 ? C.W : C.GW);
            continue;
          }

          let c;
          // Engraved central fuller groove
          if (Math.abs(w) < 1.15 && s > 25 && s < 48) {
            c = (w < 0) ? C.G1 : C.G0;
          } else if (w < 0) {
            // Sunlit upper-left bevel
            c = (Math.abs(w) > halfW - 1.3) ? C.GW : (Math.abs(w) > halfW - 2.6) ? C.G4 : C.G3;
          } else {
            // Warm bronze-gold shaded lower-right bevel
            c = (w > halfW - 1.4) ? C.G0 : (w > halfW - 2.7) ? C.G1 : C.G2;
          }
          // Bright central ridge highlight near tip
          if (s >= 48 && Math.abs(w) < 0.7) c = C.GW;
          px(x, y, c);
        }
      }
    }, C.K);

    // Ornate winged golden crossguard (centered around s = 21)
    part(() => {
      for (let y = 26; y <= 60; y++) {
        for (let x = 8; x <= 44; x++) {
          const dx = x - ox, dy = y - oy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          const aw = Math.abs(w);
          if (aw > 14.2) continue;
          const curve = aw * aw * 0.025;
          const halfH = aw < 4.2 ? 3.5 : Math.max(1.2, 2.7 - aw * 0.08);
          if (Math.abs(s - (20.2 + curve)) <= halfH) {
            let c = C.G3;
            if (s - (20.2 + curve) < -0.6) c = aw < 5 ? C.GW : C.G4;
            else if (s - (20.2 + curve) > 0.9) c = C.G1;
            if (aw > 12) c = C.G4;
            if (aw < 2.2 && Math.abs(s - 20.5) < 1.8) c = C.T1;
            if (aw < 1.0 && Math.abs(s - 21.0) < 0.8) c = C.T2;
            px(x, y, c);
          }
        }
      }
    }, C.K);

    // Leather-wrapped burgundy grip with gold bands (s from 4 to 17)
    part(() => {
      for (let y = 36; y <= 61; y++) {
        for (let x = 8; x <= 34; x++) {
          const dx = x - ox, dy = y - oy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (s < 4 || s > 18) continue;
          if (Math.abs(w) > 2.7) continue;
          if (Math.floor(s) % 4 === 0) {
            px(x, y, w < 0 ? C.G4 : C.G1);
          } else {
            px(x, y, w < -0.8 ? C.L2 : w > 0.9 ? C.L0 : C.L1);
          }
        }
      }
    }, C.K);

    // Sculpted gold crown pommel with glowing ruby gem (s ≈ 0)
    part(() => {
      for (let y = 46; y <= 63; y++) {
        for (let x = 4; x <= 22; x++) {
          const dx = x - ox, dy = y - oy;
          const d2 = dx * dx + dy * dy;
          if (d2 <= 25) {
            let c = d2 < 9 ? (pulse > 0.5 ? C.R3 : C.R2) : (dx < 0 && dy < 0 ? C.G4 : C.G1);
            if (d2 < 8.5 && dx > 0 && dy > 0) c = C.R0;
            if (d2 < 3 && dx < 0) c = C.RW;
            if (d2 >= 16 && dx < 1 && dy < 1) c = C.G4;
            px(x, y, c);
          }
        }
      }
      px(ox - 5, oy + 5, C.G3);
      px(ox - 6, oy + 6, C.G1);
    }, C.K);

    // Twinkling golden-white star sparkles flying off blade
    const sparks = [
      [54, 15, 4], [43, 22, 16], [29, 34, 28], [11, 52, 10]
    ];
    for (let i = 0; i < sparks.length; i++) {
      const [sx, sy, off] = sparks[i];
      const ph = (t + off) % 24;
      const r = ph < 2 ? 1 : ph < 4 ? 3 : ph < 6 ? 2 : ph < 8 ? 1 : 0;
      if (r > 0) star4(sx, sy, r, C.W, i === 3 ? C.R3 : C.G4);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_gold_sword_16bit;
},
function(){
const equip_iron_spear_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#211a26"),
    S0: rgb("#2c374f"),
    S1: rgb("#48597d"),
    S2: rgb("#6c82ab"),
    S3: rgb("#9ab0d4"),
    S4: rgb("#ccdcf2"),
    SW: rgb("#f5f9ff"),
    W0: rgb("#382118"),
    W1: rgb("#593724"),
    W2: rgb("#825335"),
    W3: rgb("#ab754d"),
    W4: rgb("#cf9c6f"),
    G0: rgb("#6b4016"),
    G1: rgb("#b57622"),
    G2: rgb("#edb838"),
    G3: rgb("#ffe885"),
    R0: rgb("#4d0d1d"),
    R1: rgb("#85182c"),
    R2: rgb("#bf2a3c"),
    R3: rgb("#eb5254"),
    R4: rgb("#ff8f85")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function star4(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c1;
      px(x + k, y, col); px(x - k, y, col);
      px(x, y + k, col); px(x, y - k, col);
    }
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const ox = 9, oy = 59;
    const inv = 1 / Math.SQRT2;
    const ux = inv, uy = -inv;
    const vx = inv, vy = inv;

    // Animated waving crimson tassel hanging behind/beside socket (s ≈ 44)
    const tx0 = ox + ux * 43;
    const ty0 = oy + uy * 43;
    part(() => {
      const strands = [
        [0, 18, 2.2, 0.0, 1.0],
        [-3, 15, 1.7, 0.9, 0.7],
        [3, 16, 1.8, -0.7, 1.3]
      ];
      for (let k = 0; k < strands.length; k++) {
        const [offX, len, w0, ph, freq] = strands[k];
        for (let j = 0; j < len; j++) {
          const p = j / len;
          const sx = tx0 + offX + 1.5 + Math.sin(p * 4.2 - a * 2 + ph) * (1.2 + p * 4.8) * freq + p * 3.0;
          const sy = ty0 + 3 + j;
          const hw = w0 * (0.72 + p * 0.65);
          for (let dx = Math.floor(-hw); dx <= Math.ceil(hw); dx++) {
            let c = dx < -0.5 ? C.R3 : dx > 0.7 ? C.R0 : C.R2;
            if (p > 0.68 && (Math.floor(dx + sx) % 2 === 0)) c = C.R1;
            if (j === 2 && k === 0) c = C.R4;
            if (dx < -0.8 && j > 2 && j < 8) c = C.R4;
            px(Math.round(sx + dx), Math.round(sy), c);
          }
        }
      }
      // Small crimson wrapped knot ball
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7.5) {
            px(Math.round(tx0 + 1 + dx), Math.round(ty0 + 2 + dy), dy < -1 ? C.R4 : dx > 1 ? C.R0 : C.R2);
          }
        }
      }
    }, C.K);

    // Long wooden ash shaft with brass ferrule butt-cap (s from 0 to 46)
    part(() => {
      for (let y = 16; y <= 63; y++) {
        for (let x = 5; x <= 52; x++) {
          const dx = x - ox, dy = y - oy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (s < 0 || s > 47) continue;
          const hw = s < 5 ? 2.5 - (5 - s) * 0.12 : 2.1;
          if (Math.abs(w) > hw) continue;
          if (s < 5.5) {
            // Steel butt-cap
            px(x, y, w < -0.4 ? C.S4 : w > 0.6 ? C.S0 : C.S2);
          } else if (s < 7.0 || (s > 40.5 && s < 42.2)) {
            // Gold binding bands
            px(x, y, w < 0 ? C.G3 : C.G0);
          } else {
            // Wooden shaft grain
            const grain = Math.sin(s * 0.55 + w * 2.1) > 0.65;
            let c = w < -0.8 ? C.W3 : w > 0.8 ? C.W0 : grain ? C.W1 : C.W2;
            if (w < -1.2 && Math.floor(s) % 5 === 0) c = C.W4;
            px(x, y, c);
          }
        }
      }
    }, C.K);

    // Socket collar with small side lugs + long leaf-shaped iron spearhead (s from 42 to 71)
    const sheenPos = 42 + ((t % 36) / 36) * 32;
    part(() => {
      for (let y = 4; y <= 38; y++) {
        for (let x = 30; x <= 63; x++) {
          const dx = x - ox, dy = y - oy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (s < 42.2 || s > 70.2) continue;

          let hw = 0;
          if (s < 46.8) {
            // Socket base + cross-lugs at s=45
            hw = (s > 43.8 && s < 46.0) ? 7.6 - Math.abs(s - 44.9) * 2.4 : 2.9;
          } else {
            // Broad leaf spear blade tapering to razor tip
            const p = (s - 46.8) / (70.2 - 46.8);
            hw = 5.8 * Math.pow(Math.sin(Math.min(1, p * 0.88 + 0.12) * Math.PI), 0.72);
            if (p > 0.45) hw *= (1 - (p - 0.45) * 0.35);
          }
          if (Math.abs(w) > hw) continue;

          // Gold collar accent on lugs
          if (s >= 43.8 && s <= 46.2 && Math.abs(w) < 3.6) {
            px(x, y, w < 0 ? C.G3 : C.G1);
            continue;
          }

          // Sliding specular sheen across iron head
          if (s > 46.5 && Math.abs(s - sheenPos + w * 0.5) < 1.9) {
            px(x, y, C.SW);
            continue;
          }

          let c;
          if (s < 46.8) {
            c = w < -0.5 ? C.S4 : w > 0.7 ? C.S0 : C.S2;
          } else if (Math.abs(w) < 0.75) {
            c = w < 0 ? C.SW : C.S1;
          } else if (w < 0) {
            c = Math.abs(w) > hw - 1.2 ? C.SW : Math.abs(w) > hw - 2.6 ? C.S4 : C.S3;
          } else {
            c = w > hw - 1.3 ? C.S0 : w > hw - 2.8 ? C.S1 : C.S2;
          }
          px(x, y, c);
        }
      }
    }, C.K);

    // Crisp star glint at spearhead tip
    const sp = t % 24;
    const sr = sp < 3 ? 1 : sp < 6 ? 3 : sp < 9 ? 2 : sp < 11 ? 1 : 0;
    if (sr > 0) star4(58, 10, sr, C.SW, C.S3);
    const sp2 = (t + 12) % 24;
    if (sp2 < 6) star4(48, 22, sp2 < 3 ? 1 : 2, C.SW, C.S4);
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_iron_spear_16bit;
},
function(){
const equip_crystal_wand_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1f1633"),
    W0: rgb("#281a3d"),
    W1: rgb("#422c61"),
    W2: rgb("#63478a"),
    W3: rgb("#896bb0"),
    S0: rgb("#424b6e"),
    S1: rgb("#6c79a6"),
    S2: rgb("#9eadd6"),
    S3: rgb("#d0dbf7"),
    SW: rgb("#ffffff"),
    PR: [
      rgb("#ff75b5"), rgb("#ffa969"), rgb("#ffe97a"),
      rgb("#7df5b7"), rgb("#63d8ff"), rgb("#9a9eff"), rgb("#d98cff")
    ],
    PD: [
      rgb("#b03070"), rgb("#bd5d26"), rgb("#ba9320"),
      rgb("#2ba16a"), rgb("#2078b5"), rgb("#4c49a8"), rgb("#7e39ad")
    ],
    PL: rgb("#fff7ff")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function star4(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c1;
      px(x + k, y, col); px(x - k, y, col);
      px(x, y + k, col); px(x, y - k, col);
    }
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const ox = 11, oy = 57;
    const inv = 1 / Math.SQRT2;
    const ux = inv, uy = -inv;
    const vx = inv, vy = inv;

    // Slender dark-violet wood wand shaft with silver spiral wrap (s from 3 to 48)
    part(() => {
      for (let s = 2; s <= 49; s += 0.45) {
        const p = s / 49;
        const hw = 2.6 - p * 0.5 + (s < 7 ? 1.2 : 0);
        const cx = ox + ux * s, cy = oy + uy * s;
        for (let w = -hw; w <= hw; w += 0.45) {
          const xx = Math.round(cx + vx * w), yy = Math.round(cy + vy * w);
          // Back silver ribbon curve
          if (Math.sin(s * 0.62) < -0.25 && Math.abs(w - Math.cos(s * 0.62) * 2.2) < 1.0) {
            px(xx, yy, w < 0 ? C.S2 : C.S0);
          } else {
            px(xx, yy, w < -0.8 ? C.W3 : w > 0.8 ? C.W0 : C.W1);
          }
        }
      }
      // Sculpted silver finial pommel
      ellipse(ox + ux * 2, oy + uy * 2, 3.8, 3.8, (x, y, u, v) => {
        const l = -0.5 * u - 0.6 * v + 0.5;
        return l > 0.55 ? C.SW : l > 0.25 ? C.S3 : l > 0 ? C.S1 : C.S0;
      });
      // Front silver spiral wrap ribbon crossing over shaft
      for (let s = 6; s <= 44; s += 0.35) {
        const ph = s * 0.58;
        if (Math.cos(ph) >= -0.15) {
          const w = Math.sin(ph) * 2.7;
          const cx = ox + ux * s + vx * w;
          const cy = oy + uy * s + vy * w;
          px(Math.round(cx), Math.round(cy), w < 0.2 ? C.SW : C.S3);
          px(Math.round(cx + vx * 0.8), Math.round(cy + vy * 0.8), C.S1);
        }
      }
      // Silver flared collar below crystal cradle
      for (let w = -5.5; w <= 5.5; w += 0.5) {
        const cx = ox + ux * 46 + vx * w, cy = oy + uy * 46 + vy * w;
        px(Math.round(cx), Math.round(cy), w < 0 ? C.SW : C.S2);
        px(Math.round(cx + ux), Math.round(cy + uy), w < 0 ? C.S3 : C.S1);
      }
    }, C.K);

    // Back silver cradle claws behind crystal orb
    const orbX = ox + ux * 55;
    const orbY = oy + uy * 55;
    part(() => {
      for (const sgn of [-1, 1]) {
        for (let k = 0; k <= 12; k++) {
          const p = k / 12;
          const s = 46 + p * 12;
          const w = sgn * (2.5 + Math.sin(p * Math.PI * 0.72) * 11.2);
          const cx = ox + ux * s + vx * w;
          const cy = oy + uy * s + vy * w;
          ellipse(cx, cy, 2.0 - p * 0.6, 2.0 - p * 0.6, sgn < 0 ? C.S3 : C.S1);
        }
      }
    }, C.K);

    // Transparent rainbow crystal orb with swirling prismatic facets & pulse
    const orbR = 11.2;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    part(() => {
      ellipse(orbX, orbY, orbR, orbR, (x, y, u, v) => {
        const d2 = u * u + v * v;
        const d = Math.sqrt(d2);
        // Rotating prismatic hue index
        const ang = Math.atan2(v, u) + a;
        const swirl = (ang / (Math.PI * 2) + d * 0.55 + 4) % 1;
        const hi = Math.floor(swirl * 7) % 7;

        // Luminous glowing core pulse
        if (d < 0.34 + pulse * 0.08) return d < 0.19 ? C.SW : C.PL;
        // Faceted inner star streaks
        if (d > 0.78) return v < 0 ? C.S3 : C.PD[hi];
        // Swirling pastel rainbow bands
        if (d < 0.62) return C.PR[hi];
        return (v + u < 0.2) ? C.PR[(hi + 1) % 7] : C.PD[hi];
      });
      // Glass crescent specular reflection upper-left
      ellipse(orbX - 4.2, orbY - 4.2, 3.0, 2.0, (x, y, u, v) => (u * u + v * v < 0.55 ? C.SW : C.S3));
      px(Math.round(orbX - 7), Math.round(orbY - 1), C.SW);
      // Lower-right subtle bounce glint
      px(Math.round(orbX + 5), Math.round(orbY + 5), C.PL);
      px(Math.round(orbX + 6), Math.round(orbY + 4), C.SW);
    }, C.K);

    // Front delicate silver claw tips clutching sides of orb
    part(() => {
      for (const sgn of [-1, 1]) {
        for (let k = 0; k <= 7; k++) {
          const p = k / 7;
          const s = 45.5 + p * 8.0;
          const w = sgn * (2.0 + Math.sin(p * Math.PI * 0.65) * 9.5);
          const cx = ox + ux * s + vx * w;
          const cy = oy + uy * s + vy * w;
          px(Math.round(cx), Math.round(cy), sgn < 0 ? C.SW : C.S2);
          px(Math.round(cx + ux * 0.8), Math.round(cy + uy * 0.8), sgn < 0 ? C.S3 : C.S0);
        }
      }
      // Small glowing pearl stud on collar
      px(Math.round(ox + ux * 46), Math.round(oy + uy * 46), C.PL);
    }, C.K);

    // Floating pastel rainbow motes & sparkles orbiting wand crystal
    for (let i = 0; i < 4; i++) {
      const ang = a + (i * Math.PI / 2);
      const mr = 14.5 + Math.sin(a * 2 + i) * 1.4;
      const mx = orbX + Math.cos(ang) * mr;
      const my = orbY + Math.sin(ang) * (mr * 0.88);
      if (mx < 4 || mx > N - 5 || my < 4 || my > N - 5) continue;
      const col = C.PR[(i * 2 + Math.floor(t / 6)) % 7];
      const tw = (t + i * 12) % 24;
      if (tw < 8) star4(mx, my, tw < 4 ? 2 : 1, C.SW, col);
      else px(Math.round(mx), Math.round(my), col);
    }
    // Lower shaft tiny sparkle
    const st = (t + 6) % 24;
    if (st < 6) star4(25, 42, st < 3 ? 1 : 2, C.SW, C.S3);
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_crystal_wand_16bit;
},
function(){
const equip_tower_shield_iron_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#1d1626"),
    S0: rgb("#2a3247"),
    S1: rgb("#424f6e"),
    S2: rgb("#637599"),
    S3: rgb("#8da2c4"),
    S4: rgb("#c2d3eb"),
    SW: rgb("#f5f9ff"),
    B0: rgb("#1e2d4d"),
    B1: rgb("#2d4778"),
    B2: rgb("#3e64a3"),
    G0: rgb("#5c3614"),
    G1: rgb("#9e6320"),
    G2: rgb("#dba22e"),
    G3: rgb("#ffda69"),
    GW: rgb("#fff7c2")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function halfWidthAt(y) {
    if (y < 8 || y > 59) return -1;
    if (y <= 11) return 15 + (y - 8) * 1.9;
    if (y <= 34) return 20.8 - (y - 11) * 0.08;
    const p = (y - 34) / 25;
    return 18.9 * Math.sqrt(Math.max(0, 1 - p * p * 0.96)) * (1 - p * 0.14);
  }

  function drawRivet(x, y, lit) {
    x = Math.round(x); y = Math.round(y);
    px(x - 1, y, C.G1); px(x, y, lit ? C.GW : C.G3); px(x + 1, y, C.G0);
    px(x, y - 1, lit ? C.GW : C.G2); px(x, y + 1, C.G0);
    px(x + 1, y + 1, C.K);
  }

  function render(t) {
    const cx = 32;
    const sheenPos = -10 + ((t % 42) / 42) * 86;

    // Thick forged 3D depth rim behind right & bottom edge
    part(() => {
      for (let y = 9; y <= 60; y++) {
        const hw = halfWidthAt(y - 1);
        if (hw < 0) continue;
        const x1 = Math.round(cx + hw + 3.5);
        for (let x = Math.round(cx - hw + 2); x <= x1; x++) {
          px(x, y, y > 40 ? C.S0 : C.S1);
        }
      }
    }, C.K);

    // Main front steel plate face
    part(() => {
      for (let y = 8; y <= 59; y++) {
        const hw = halfWidthAt(y);
        if (hw < 0) continue;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const dx = x - cx;
          const borderDist = Math.min(hw - Math.abs(dx), y - 8, 59 - y);
          const isRim = borderDist < 4.8 || (y > 46 && hw - Math.abs(dx) < 6.0);
          const isInnerGroove = Math.abs(borderDist - 5.2) < 0.85;
          const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);

          let c;
          if (isRim) {
            if (dx < -hw + 2.5 || y < 10.5) c = C.S4;
            else if (dx > hw - 2.6 || y > 54) c = C.S0;
            else c = dx < 0 ? C.S3 : C.S1;
          } else if (isInnerGroove) {
            c = C.K;
          } else {
            // Vertical reinforced cross-rib & center horizontal band
            const crossV = Math.abs(dx) < 3.6;
            const crossH = Math.abs(y - 29) < 3.6;
            if (crossV || crossH) {
              const ridge = crossV ? dx : (y - 29);
              if (Math.abs(ridge) > 2.8) c = C.S0;
              else c = ridge < 0 ? C.S3 : C.S1;
              if (crossV && dx === -1) c = C.S4;
              if (crossH && y === 27) c = C.S4;
            } else {
              // Recessed gunmetal-steel / deep royal-steel quarters
              const l = 0.62 - dx * 0.025 - (y - 12) * 0.012;
              c = l > 0.58 ? C.S3 : l > 0.36 ? C.S2 : l > 0.16 ? C.S1 : C.S0;
              // Subtle blue-tinted heraldic lower bevel strip
              if (Math.abs(dx) > 6 && y > 15 && y < 44 && Math.abs(y - 29) > 5) {
                c = l > 0.45 ? C.B2 : l > 0.25 ? C.B1 : C.B0;
              }
            }
          }

          // Battle-worn minor nicks on steel
          if ((x === 22 && y === 20) || (x === 23 && y === 21) || (x === 42 && y === 38) || (x === 43 && y === 37)) {
            c = C.S0;
          }
          if ((x === 22 && y === 19) || (x === 42 && y === 37)) c = C.S4;

          // Sharp diagonal silver sheen sliding across shield face
          if (!isInnerGroove && sheen < 4.2) {
            c = sheen < 1.7 ? C.SW : (isRim || Math.abs(dx) < 3.6 || Math.abs(y - 29) < 3.6) ? C.SW : C.S4;
          }
          px(x, y, c);
        }
      }

      // Top center curved crest point
      px(cx - 2, 7, C.S3); px(cx - 1, 7, C.S4); px(cx, 7, C.S4); px(cx + 1, 7, C.S2); px(cx + 2, 7, C.S1);

      // Ornate central raised diamond shield boss
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d <= 6.5) {
            const sheen = Math.abs(((cx + dx) * 0.72 + (29 + dy) * 0.68) - sheenPos);
            let c;
            if (d > 5.0) c = C.G0;
            else if (d > 3.5) c = (dx + dy < 0) ? C.G3 : C.G1;
            else c = (dx < 0 && dy < 0) ? C.SW : (dx + dy < 0) ? C.S4 : C.S1;
            if (sheen < 3.2 && d <= 4.8) c = C.SW;
            px(cx + dx, 29 + dy, c);
          }
        }
      }
      px(cx - 1, 28, C.SW);
      px(cx, 29, C.G3);

      // Chunky gold rivets all around shield border
      const rivets = [
        [15, 11], [23, 10], [32, 10], [41, 10], [49, 11],
        [14, 21], [50, 21],
        [15, 31], [49, 31],
        [17, 41], [47, 41],
        [22, 50], [42, 50],
        [32, 56]
      ];
      for (let i = 0; i < rivets.length; i++) {
        const [rx, ry] = rivets[i];
        const lit = Math.abs((rx * 0.72 + ry * 0.68) - sheenPos) < 5.0;
        drawRivet(rx, ry, lit);
      }
    }, C.K);
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_tower_shield_iron_16bit;
},
function(){
const equip_curved_scimitar_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#241726"),
    S0: rgb("#38435e"),
    S1: rgb("#55668a"),
    S2: rgb("#7d92b8"),
    S3: rgb("#abc0de"),
    S4: rgb("#dce8f7"),
    SW: rgb("#ffffff"),
    G0: rgb("#633712"),
    G1: rgb("#9e5e1c"),
    G2: rgb("#d99826"),
    G3: rgb("#ffd452"),
    GW: rgb("#fff7bf"),
    T0: rgb("#164a52"),
    T1: rgb("#288285"),
    T2: rgb("#4ac2b8"),
    T3: rgb("#9df2e3"),
    C0: rgb("#591826"),
    C1: rgb("#8c2938"),
    C2: rgb("#ba434e")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function star4(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    px(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 : c1;
      px(x + k, y, col); px(x - k, y, col);
      px(x, y + k, col); px(x, y - k, col);
    }
  }

  // Quadratic Bezier spine for crescent scimitar blade
  function bladePt(p) {
    const q = 1 - p;
    const x = q * q * 24 + 2 * q * p * 54 + p * p * 43;
    const y = q * q * 41 + 2 * q * p * 35 + p * p * 9;
    return [x, y];
  }
  function bladeTan(p) {
    const q = 1 - p;
    const dx = 2 * q * (54 - 24) + 2 * p * (43 - 54);
    const dy = 2 * q * (35 - 41) + 2 * p * (9 - 35);
    const L = Math.hypot(dx, dy) || 1;
    return [dx / L, dy / L];
  }

  function render(t) {
    const sheenP = -0.15 + ((t % 38) / 38) * 1.35;

    // Broad sweeping crescent silver blade
    part(() => {
      for (let i = 0; i <= 180; i++) {
        const p = i / 180;
        const [bx, by] = bladePt(p);
        const [tx, ty] = bladeTan(p);
        // Normal pointing outward toward cutting edge (lower-right belly)
        const nx = -ty, ny = tx;
        const belly = 2.6 + Math.sin(p * Math.PI * 0.85) * 6.8;
        const wOut = p > 0.88 ? belly * ((1 - p) / 0.12) : belly;
        const wIn = -2.2 * (1 - p * 0.55);

        for (let w = wIn; w <= wOut; w += 0.42) {
          const xx = Math.round(bx + nx * w);
          const yy = Math.round(by + ny * w);
          if (Math.abs(p - sheenP) < 0.055) {
            px(xx, yy, Math.abs(p - sheenP) < 0.025 ? C.SW : C.S4);
            continue;
          }
          // Inner curved fuller groove hugging spine
          if (w > -0.7 && w < 0.65 && p > 0.08 && p < 0.66) {
            px(xx, yy, C.S0);
            continue;
          }
          let c;
          if (w > wOut - 1.35) c = C.SW; // gleaming razor outer edge
          else if (w > wOut - 2.9) c = C.S4;
          else if (w > 1.2) c = C.S3;
          else if (w > -0.6) c = C.S2;
          else c = C.S1;
          // Crisp dark spine back rim
          if (w < wIn + 0.85) c = C.S0;
          px(xx, yy, c);
        }
      }
    }, C.K);

    // Ornate curved golden S-guard / knuckle bow
    part(() => {
      for (let i = 0; i <= 50; i++) {
        const p = i / 50;
        const gx = 16 + p * 17 + Math.sin(p * Math.PI * 2) * 1.4;
        const gy = 33 + p * 17;
        const r = (i > 18 && i < 32) ? 2.8 : 2.1;
        ellipse(gx, gy, r, r, (x, y, u, v) => {
          if (v < -0.2) return C.G3;
          if (v > 0.35) return C.G0;
          return C.G2;
        });
      }
      // Small curving upper & lower guard quillons
      ellipse(15, 32, 2.2, 2.2, C.G3);
      ellipse(33, 51, 2.4, 2.0, C.G1);
      // Turquoise jewel inset at center of crossguard
      ellipse(24.5, 41.5, 2.4, 2.4, (x, y, u, v) => {
        if (u < -0.2 && v < -0.2) return C.T3;
        if (v > 0.4) return C.T0;
        return C.T2;
      });
    }, C.K);

    // Crimson corded grip with brass wire rings
    part(() => {
      for (let i = 0; i <= 28; i++) {
        const p = i / 28;
        const hx = 23 - p * 10;
        const hy = 43 + p * 10;
        const isRing = (i % 7 === 0);
        ellipse(hx, hy, 2.5, 2.5, (x, y, u, v) => {
          if (isRing) return (u + v < 0) ? C.G3 : C.G0;
          return (u + v < -0.2) ? C.C2 : (u + v > 0.35) ? C.C0 : C.C1;
        });
      }
    }, C.K);

    // Upturned golden falcon-beak crescent pommel
    part(() => {
      ellipse(12, 55, 3.6, 3.4, (x, y, u, v) => {
        if (u < -0.2 && v < -0.1) return C.GW;
        if (v > 0.35) return C.G0;
        return C.G2;
      });
      ellipse(9, 52, 2.2, 2.1, C.G3);
      px(12, 55, C.T2);
    }, C.K);

    // Star flare when sheen hits razor tip & subtle jewel shimmer
    if (sheenP > 0.88 && sheenP < 1.15) {
      const r = sheenP < 1.02 ? 3 : 2;
      star4(43, 9, r, C.SW, C.S4);
    }
    const jt = (t + 16) % 32;
    if (jt < 6) star4(23, 40, jt < 3 ? 1 : 2, C.SW, C.T3);
    const mt = (t + 26) % 36;
    if (mt < 5) star4(53, 30, mt < 3 ? 2 : 1, C.SW, C.S3);
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_curved_scimitar_16bit;
},
function(){
const equip_magic_book_thunder_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: rgb("#141226"),
    N0: rgb("#181d42"),
    N1: rgb("#232d61"),
    N2: rgb("#324285"),
    N3: rgb("#4960b0"),
    N4: rgb("#6a84d6"),
    P0: rgb("#b89e78"),
    P1: rgb("#e0c99d"),
    P2: rgb("#fff2c9"),
    PW: rgb("#fffef0"),
    G0: rgb("#6b4010"),
    G1: rgb("#b0701e"),
    G2: rgb("#ebad28"),
    G3: rgb("#ffe054"),
    GW: rgb("#fffad1"),
    E0: rgb("#1f78c4"),
    E1: rgb("#54cbff"),
    EW: rgb("#e6fcff")
  };

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const x0 = pts[i][0], y0 = pts[i][1] - 0.01, x1 = pts[j][0], y1 = pts[j][1] - 0.01;
        if ((y0 > y) !== (y1 > y)) xs.push(x0 + (x1 - x0) * (y - y0) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
    }
  }

  function drawBolt(pts, cCore, cEdge) {
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], x1 = pts[i][0], y1 = pts[i][1];
      line(x0, y0 - 1, x1, y1 - 1, C.N1);
      line(x0, y0 + 1, x1, y1 + 1, C.N1);
      line(x0 - 1, y0, x1 - 1, y1, C.N1);
      line(x0 + 1, y0, x1 + 1, y1, C.N1);
    }
    for (let i = 1; i < pts.length; i++) {
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], cEdge);
    }
    for (let i = 1; i < pts.length; i++) {
      line(pts[i - 1][0] + (i % 2 === 0 ? 1 : 0), pts[i - 1][1], pts[i][0], pts[i][1], cCore);
    }
  }

  function render(t) {
    const a = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a) * 1.8);
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const flutter = Math.round(Math.sin(a * 3) * 1.0);

    // Back leather cover peeking right/bottom
    part(() => {
      poly([
        [21, 14 + bob], [52, 10 + bob],
        [58, 43 + bob], [28, 56 + bob]
      ], (x, y) => x > 50 ? C.N1 : C.N0);
      // Gold corner clasp on back cover
      poly([[47, 10 + bob], [53, 10 + bob], [54, 15 + bob], [48, 15 + bob]], C.G1);
    }, C.K);

    // Fanned glowing ivory-gold parchment pages peeking out top/right
    part(() => {
      poly([
        [20, 14 + bob], [50, 11 + bob],
        [55, 42 + bob], [26, 52 + bob]
      ], (x, y) => {
        const stripe = ((x + y) % 3 === 0);
        if (y < 16 + bob || x > 51) return pulse > 0.45 ? C.PW : C.P2;
        return stripe ? C.P0 : C.P1;
      });
      // Soft fluttering loose top page glowing with thunder magic
      poly([
        [21, 14 + bob], [48, 11 + bob - flutter],
        [52, 16 + bob], [24, 19 + bob]
      ], (x) => x > 38 ? C.PW : C.P2);
      // Cyan-gold magical page lines along edge
      for (let k = 0; k < 5; k++) {
        line(24 + k * 5, 49 - k * 1.6 + bob, 49 + k * 0.8, 42 - k * 0.4 + bob, k % 2 ? C.P0 : C.P2);
      }
      // Red/gold bookmark ribbon trailing below pages
      poly([[40, 49 + bob], [44, 48 + bob], [46 + flutter, 57 + bob], [42 + flutter, 55 + bob], [39 + flutter, 58 + bob]], C.G2);
      px(41, 51 + bob, C.G3);
    }, C.K);

    // Thick curved navy leather spine on left side
    part(() => {
      poly([
        [10, 21 + bob], [19, 14 + bob],
        [28, 55 + bob], [17, 56 + bob]
      ], (x, y) => {
        const l = (x - 10) / 14;
        return l < 0.3 ? C.N0 : l < 0.65 ? C.N2 : C.N1;
      });
      // Raised gold spine binding ribs
      for (const ry of [24, 34, 44]) {
        line(11, ry + bob, 20, ry - 3 + bob, C.G2);
        line(11, ry + 1 + bob, 20, ry - 2 + bob, C.G0);
        px(15, ry - 1 + bob, C.G3);
      }
    }, C.K);

    // Front rich navy leather cover tilted dynamically in 3/4 view
    part(() => {
      poly([
        [17, 14 + bob], [47, 11 + bob],
        [52, 41 + bob], [24, 52 + bob]
      ], (x, y) => {
        // Subtle leather bevel shading
        const diag = (x - 17) * 0.5 + (y - 14 - bob) * 0.55;
        let c = diag < 9 ? C.N3 : diag < 20 ? C.N2 : diag < 28 ? C.N1 : C.N0;
        if (x < 20 || y < 16 + bob) c = C.N3;
        if (x === 19 && y > 18 + bob && y < 48 + bob) c = C.N4;
        return c;
      });

      // Embossed inner gold filigree border
      line(21, 18 + bob, 44, 15 + bob, C.G1);
      line(44, 15 + bob, 48, 39 + bob, C.G0);
      line(48, 39 + bob, 26, 47 + bob, C.G0);
      line(26, 47 + bob, 21, 18 + bob, C.G2);

      // Ornate gold corner clasps
      poly([[17, 14 + bob], [24, 13 + bob], [21, 20 + bob], [18, 21 + bob]], (x, y) => y < 17 + bob ? C.G3 : C.G1);
      poly([[41, 12 + bob], [47, 11 + bob], [48, 18 + bob], [43, 17 + bob]], (x, y) => y < 14 + bob ? C.G3 : C.G1);
      poly([[22, 46 + bob], [28, 45 + bob], [29, 51 + bob], [24, 52 + bob]], (x, y) => x < 25 ? C.G2 : C.G0);
      poly([[45, 36 + bob], [51, 35 + bob], [52, 41 + bob], [46, 43 + bob]], (x, y) => y < 38 + bob ? C.G2 : C.G0);

      // Center dark rune circle medallion behind lightning bolt
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= 82 && d >= 56) px(35 + dx, 31 + dy + bob, (dx + dy < 0) ? C.G3 : C.G1);
          else if (d < 56) px(35 + dx, 31 + dy + bob, pulse > 0.6 && d < 28 ? C.E0 : C.N0);
        }
      }

      // Bold golden lightning bolt emblem pulsing yellow-white
      const bc = pulse > 0.72 ? C.GW : pulse > 0.3 ? C.G3 : C.G2;
      poly([
        [36, 20 + bob], [41, 20 + bob], [35, 30 + bob],
        [41, 30 + bob], [31, 43 + bob], [34, 33 + bob], [29, 33 + bob]
      ], (x, y) => {
        if (x < 33 || y < 23 + bob) return C.GW;
        return bc;
      });
      // Inner sharp core gleam on bolt
      line(37, 22 + bob, 33, 30 + bob, C.GW);
      line(38, 32 + bob, 33, 40 + bob, pulse > 0.5 ? C.EW : C.G3);

      // Gold edge clasp latch on side
      poly([[49, 26 + bob], [53, 25 + bob], [54, 30 + bob], [50, 31 + bob]], (x, y) => y < 28 + bob ? C.G3 : C.G0);
    }, C.K);

    // Crackle electric sparks darting around grimoire corners
    const phase = Math.floor(t / 4) % 12;
    const zaps = [
      [[[52, 16 + bob], [56, 13 + bob], [55, 9 + bob], [60, 7 + bob]], 0],
      [[[54, 31 + bob], [58, 33 + bob], [57, 37 + bob], [61, 39 + bob]], 3],
      [[[14, 15 + bob], [10, 12 + bob], [11, 8 + bob], [7, 6 + bob]], 6],
      [[[20, 52 + bob], [15, 55 + bob], [13, 59 + bob]], 9]
    ];
    for (let i = 0; i < zaps.length; i++) {
      const [pts, off] = zaps[i];
      const dt = (phase - off + 12) % 12;
      if (dt < 3) {
        drawBolt(pts, dt === 0 ? C.EW : C.G3, C.E1);
      }
    }
    // Floating crackling dot motes
    const dots = [
      [56, 22 + bob, 1], [8, 31 + bob, 5], [44, 52 + bob, 8], [32, 8 + bob, 10]
    ];
    for (const [dx, dy, off] of dots) {
      const dt = (phase - off + 12) % 12;
      if (dt < 4) {
        px(dx + 1, dy, C.N1); px(dx - 1, dy, C.N1); px(dx, dy - 1, C.N1); px(dx, dy + 1, C.N1);
        px(dx, dy, dt < 2 ? C.EW : C.E1);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_magic_book_thunder_16bit;
}
]);
